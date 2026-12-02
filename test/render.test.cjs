const {test}=require('node:test');
const assert=require('node:assert/strict');
const {render}=require('../dist/render.js');
test('MujiCV positions pair across blank lines but never across headings',()=>{
 const input=['::: left','### 左',':::','','::: center','中',':::','','::: right','右',':::','','## 教育','::: left','另一个',':::'].join('\n');
 const out=render(input);
 assert.match(out, /data-cols="3".*class="cv-col left".*class="cv-col center".*class="cv-col right".*<h2>教育<\/h2>.*data-cols="1"/);
});
test('columns and malformed directives preserve text',()=>{
 assert.match(render('::: left\n内容\n## 教育'),/内容.*教育/);
 assert.match(render('::: left\n右侧文本\n:::\n\n- 尾行'),/右侧文本.*尾行/);
});
test('handles alignment, escaped cell divider and multi-row tables',()=>{
 const t=render('|左|中|右|\r\n|:---|:---:|---:|\r\n| A\\|B | C | D |');
 assert.match(t, /<thead>.*cell-left.*cell-center.*cell-right.*<tbody>.*A\|B/);
});
test('nested lists and inline styles',()=>{
 assert.match(render('- **父项**\n  - 子项\n- 另一项\n\n3. *编号*'), /<ul><li><strong>父项<\/strong><ul><li>子项<\/li><\/ul><\/li><li>另一项<\/li><\/ul><ol start="3"><li><em>编号/);
});
test('only safe link protocols and no raw HTML or remotely loaded image',()=>{
 const out=render('## <script>bad</script>\n\n[good](mailto:test@example.com) [bad](javascript:alert) ![photo](https://example.com/1.png)');
 assert.match(out, /&lt;script&gt;.*href="mailto:test@example.com".*photo/);
 assert.doesNotMatch(out,/<script|href="javascript|<img|example\.com\/1/);
});
test('MujiCV contact icon syntax keeps readable labels and safe links',()=>{
 const t=render('[icon:email hi@example.com](mailto:hi@example.com)\nicon:weixin example');
 assert.match(t,/href="mailto:hi@example.com".*<svg.*hi@example.com.*<svg.*example/);
 assert.doesNotMatch(t,/icon:weixin|icon:email/);
});
test('theme registry preserves v1 identifiers and covers all 12 gallery presets',()=>{
 const {items,get}=require('../dist/themes.js');
 assert.equal(new Set(items.map(t=>t.id)).size,15);
 assert.equal(get('line').id,'line'); assert.equal(get('not-registered').id,'clean');
 assert.deepEqual(items.filter(t=>t.photo).map(t=>t.id),['portrait','grand-photo']);
 assert.deepEqual(items.filter(t=>t.compact).map(t=>t.id),['one','one-dark']);
});
