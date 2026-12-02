import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

const draftKey = 'cv-paper.draft.v1';

test('restores a v1 draft, updates the live preview, and saves edits', async ({ page }) => {
  const value = '# 旧草稿\n邮件 · [联系](mailto:test@example.com)\n\n## 经历\n- 旧内容';
  await page.goto('/');
  await page.evaluate(([key, draft]) => localStorage.setItem(key, JSON.stringify(draft)), [
    draftKey,
    { value, theme: 'split', fit: false, palette: { split: '#005599' }, photo: '' },
  ]);
  await page.reload();

  const source = page.getByRole('textbox', { name: '简历 Markdown' });
  const paper = page.getByRole('article', { name: '简历排版预览' });
  await expect(source).toHaveValue(value);
  await expect(paper.getByRole('heading', { level: 1 })).toHaveText('旧草稿');
  await expect(paper.getByRole('link', { name: '联系' })).toHaveAttribute('href', 'mailto:test@example.com');
  await expect(paper).toHaveAttribute('data-theme', 'split');
  await expect(page.getByLabel('强调色')).toHaveValue('#005599');
  await expect(page.getByRole('checkbox', { name: '智能一页' })).not.toBeChecked();

  await source.fill('# 新草稿\n\n## 工作\n');
  await page.getByRole('button', { name: '＋ 左右栏' }).click();
  await expect(paper.getByRole('heading', { level: 1 })).toHaveText('新草稿');
  await expect(paper.getByText('2025.01 – 至今')).toBeVisible();

  const updated = await source.inputValue();
  await page.reload();
  await expect(source).toHaveValue(updated);
  await expect(paper.getByRole('heading', { level: 1 })).toHaveText('新草稿');
});

test('persists a portrait and custom theme color across reload', async ({ page }) => {
  await page.goto('/');
  const paper = page.getByRole('article', { name: '简历排版预览' });
  await page.getByRole('button', { name: '版式：留白' }).click();
  const gallery = page.getByRole('dialog', { name: '选择版式' });
  await expect(gallery.locator('.theme-tile')).toHaveCount(15);
  await gallery.getByRole('button', { name: /通用 · 证件照/ }).click();

  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j4+0AAAAASUVORK5CYII=',
    'base64',
  );
  await page.locator('#photoFile').setInputFiles({ name: 'portrait.png', mimeType: 'image/png', buffer: png });
  const portrait = paper.getByRole('img', { name: '证件照' });
  await expect(portrait).toHaveJSProperty('naturalWidth', 260);
  await expect(portrait).toHaveJSProperty('naturalHeight', 340);

  const accent = page.getByLabel('强调色');
  await accent.fill('#123456');
  await expect(paper).toHaveCSS('--theme-accent', '#123456');
  await page.reload();
  await expect(accent).toHaveValue('#123456');
  await expect(portrait).toBeVisible();
  await page.getByRole('button', { name: '移除', exact: true }).click();
  await expect(portrait).toHaveCount(0);
  await page.getByRole('button', { name: '恢复默认色' }).click();
  await expect(accent).toHaveValue('#5974d4');
});

test('confirms replacement on import and downloads the same Markdown', async ({ page }) => {
  await page.goto('/');
  const editor = page.getByRole('textbox', { name: '简历 Markdown' });
  await editor.fill('# 原有草稿');

  const markdown = '# 导入的草稿\n\n## 工作经历\n- 示例';
  const file = { name: 'resume.md', mimeType: 'text/markdown', buffer: Buffer.from('\uFEFF' + markdown) };
  const input = page.locator('#file');

  await Promise.all([
    page.waitForEvent('dialog').then(dialog => dialog.dismiss()),
    input.setInputFiles(file),
  ]);
  await expect(editor).toHaveValue('# 原有草稿');

  await Promise.all([
    page.waitForEvent('dialog').then(dialog => dialog.accept()),
    input.setInputFiles(file),
  ]);
  await expect(editor).toHaveValue(markdown);
  await expect(page.getByRole('heading', { name: '导入的草稿' })).toBeVisible();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: '下载 Markdown' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('简历.md');
  expect(await readFile(await download.path(), 'utf8')).toBe(markdown);
});

test('reports A4 overflow and prints the preview from the mobile editor', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const editor = page.getByRole('textbox', { name: '简历 Markdown' });
  const paper = page.getByRole('article', { name: '简历排版预览' });
  const preview = page.getByRole('region', { name: 'A4 实时预览' });
  const edit = page.getByRole('button', { name: '编辑', exact: true });

  const lines = Array.from({ length: 140 }, (_, index) => `- 任务 ${index}`);
  await editor.fill(['# 长简历', '', '## 工作经历', ...lines].join('\n'));
  await expect(preview).toBeHidden();
  await page.getByRole('button', { name: '预览', exact: true }).click();
  await expect(paper).toBeVisible();
  await expect(editor).toBeHidden();
  await expect(preview.getByRole('status').first()).toHaveText('内容超过一页，打印时分页');

  await edit.click();
  await editor.fill('# 一页简历\n\n## 工作经历\n- 一个项目');
  await page.evaluate(() => {
    window.print = () => document.body.setAttribute('data-test-printed', 'true');
  });
  await page.getByRole('button', { name: '打印 / 保存 PDF' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-test-printed', 'true');

  await page.emulateMedia({ media: 'print' });
  await expect(editor).toBeHidden();
  await expect(paper.getByRole('heading', { name: '一页简历' })).toBeVisible();
  await expect(paper).toHaveCSS('transform', 'none');
  const pdf = await page.pdf({ preferCSSPageSize: true });
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
});
