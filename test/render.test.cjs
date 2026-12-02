const { test } = require('node:test');
const assert = require('node:assert/strict');
const { contactTokens, parseResume, safeLinkHref } = require('../src/markdown.js');
const { items, get } = require('../src/themes.js');

test('resume model separates title, contact info, intro, and sections', () => {
  const resume = parseResume('# 姓名\n邮箱\n\n简介\n\n## 工作\n- 项目\n\n## 教育\n学校');
  assert.deepEqual(
    resume.header.map((block) => block.text),
    ['姓名', '邮箱'],
  );
  assert.equal(resume.header[1].contact, true);
  assert.equal(resume.intro[0].text, '简介');
  assert.deepEqual(
    resume.sections.map(({ heading }) => heading.text),
    ['工作', '教育'],
  );
  assert.equal(resume.sections[0].blocks[0].type, 'list');
});

test('MujiCV positions group across blank lines and stop at a section or repeated position', () => {
  const input =
    '::: left\n### 左\n:::\n\n::: center\n中\n:::\n\n::: right\n右\n:::\n' +
    '\n:::\tleft\n下一行\n:::\n\n## 教育\n::: left\n另一个\n:::';
  const { intro, sections } = parseResume(input);
  assert.deepEqual(
    intro.map((block) => block.columns.map((column) => column.position)),
    [['left', 'center', 'right'], ['left']],
  );
  assert.equal(intro[0].columns[0].tokens[0].depth, 3);
  assert.deepEqual(
    sections[0].blocks[0].columns.map((column) => column.position),
    ['left'],
  );
});

test('malformed directives and directives inside fenced code preserve their text', () => {
  const malformed = parseResume('::: left\n内容\n## 教育');
  assert.match(malformed.intro[0].text, /::: left\n内容/);
  assert.equal(malformed.sections[0].heading.text, '教育');
  const fenced = parseResume('```\n::: left\n普通代码\n:::\n```');
  assert.equal(fenced.intro[0].text, '::: left\n普通代码\n:::');
});

test('handles alignment, escaped cell divider and multi-row tables', () => {
  const {
    intro: [table],
  } = parseResume('|左|中|右|\r\n|:---|:---:|---:|\r\n| A\\|B | C | D |\r\n| E | F | G |');
  assert.deepEqual(table.align, ['left', 'center', 'right']);
  assert.equal(table.rows.length, 2);
  assert.equal(table.rows[0][0].text, 'A|B');
});

test('preserves nested lists and inline styles', () => {
  const {
    intro: [bulletList, orderedList],
  } = parseResume('- **父项**\n  - 子项\n- 另一项\n\n3. *编号*');
  const [parent, childList] = bulletList.items[0].tokens;
  assert.equal(parent.tokens[0].type, 'strong');
  assert.equal(childList.items[0].text, '子项');
  assert.equal(orderedList.start, 3);
  assert.equal(orderedList.items[0].tokens[0].tokens[0].type, 'em');
});

test('preserves raw HTML as text and validates link protocols', () => {
  const result = parseResume(
    '## <script>bad</script>\n\n[good](mailto:test@example.com) [bad](javascript:alert) ![photo](https://example.com/1.png)',
  );
  assert.equal(result.sections[0].heading.tokens[0].type, 'text');
  assert.equal(result.sections[0].heading.text, '<script>bad</script>');
  const [good, , bad, , image] = result.sections[0].blocks[0].tokens;
  assert.equal(safeLinkHref(good.href), 'mailto:test@example.com');
  assert.equal(safeLinkHref(bad.href), null);
  assert.equal(safeLinkHref('/relative'), null);
  assert.equal(image.type, 'image');
  assert.equal(image.text, 'photo');
});

test('MujiCV contact icon syntax preserves labels in paragraphs and links', () => {
  const {
    intro: [paragraph],
  } = parseResume('[icon:email hi@example.com](mailto:hi@example.com)\nicon:weixin example');
  const [link, , icon, label] = contactTokens(paragraph.tokens);
  assert.equal(icon.name, 'weixin');
  assert.equal(label.text, 'example');
  const [linkIcon, linkLabel] = contactTokens(link.tokens);
  assert.equal(linkIcon.name, 'email');
  assert.equal(linkLabel.text, 'hi@example.com');
  assert.equal(safeLinkHref(link.href), 'mailto:hi@example.com');
});

test('theme registry preserves v1 identifiers and all 15 presets', () => {
  assert.equal(new Set(items.map((theme) => theme.id)).size, 15);
  assert.equal(get('line').id, 'line');
  assert.equal(get('not-registered').id, 'clean');
  assert.deepEqual(
    items.filter((theme) => theme.photo).map((theme) => theme.id),
    ['portrait', 'grand-photo'],
  );
  assert.deepEqual(
    items.filter((theme) => theme.compact).map((theme) => theme.id),
    ['one', 'one-dark'],
  );
});
