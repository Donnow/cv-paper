import { useRef } from 'preact/hooks';

const snippets = [
  ['section', '＋ 章节', '\n## 章节标题\n\n'],
  ['columns', '＋ 左右栏', '\n::: left\n### 公司 / 项目\n:::\n\n::: right\n2025.01 – 至今\n:::\n\n'],
  [
    'table',
    '＋ 表格',
    '\n| 公司 / 项目 | 岗位 / 技术栈 | 时间 |\n| :--- | :---: | ---: |\n| 示例科技 | Go 后端 | 2025.01 – 至今 |\n\n',
  ],
];

export function Editor({ value, status, onInput }) {
  const source = useRef(null);
  const guide = useRef(null);

  function insert(snippet) {
    const textarea = source.current;
    textarea.focus();
    // Keep the insertion in the browser's undo history when supported.
    if (!document.execCommand('insertText', false, snippet)) {
      textarea.setRangeText(snippet, textarea.selectionStart, textarea.selectionEnd, 'end');
      onInput(textarea.value);
    }
  }

  return (
    <section class="edit-pane" aria-labelledby="editor-label">
      <div class="pane-top">
        <div>
          <h2 id="editor-label">Markdown 编辑器</h2>
          <p>写内容，版式交给右边。</p>
        </div>
        <button id="help" class="quiet" onClick={() => guide.current.showModal()}>
          语法提示
        </button>
      </div>
      <div class="snippets" aria-label="插入语法">
        {snippets.map(([id, label, snippet]) => (
          <button key={id} data-insert={id} onClick={() => insert(snippet)}>
            {label}
          </button>
        ))}
      </div>
      <textarea
        ref={source}
        id="source"
        aria-label="简历 Markdown"
        spellcheck={false}
        autocapitalize="off"
        autocorrect="off"
        wrap="soft"
        value={value}
        onInput={(event) => onInput(event.currentTarget.value)}
      />
      <div class="editor-foot">
        <span id="save" role="status">
          {status}
        </span>
        <span id="length">{value.length} 字符</span>
      </div>

      <dialog ref={guide} id="guide" aria-labelledby="guide-title">
        <form method="dialog">
          <button aria-label="关闭语法提示">关闭</button>
        </form>
        <h2 id="guide-title">排版语法</h2>
        <p>
          <code># 姓名 · 岗位</code> 是抬头，<code>## 工作经历</code> 是章节，
          <code>### 公司 · 岗位</code> 是条目标题。
        </p>
        <p>
          要左边写公司、右边写时间，在编辑器点「＋ 左右栏」插入一组 <code>::: left</code>、
          <code>::: right</code>；也可加 <code>::: center</code>。
        </p>
        <p>
          支持粗体、列表、外链和 Markdown 表格。为保护草稿，原始 HTML
          不执行，远程图片不加载。证件照版式可选择本地照片，照片不会写入 Markdown。
        </p>
        <p>打印时选择 A4、默认缩放，并关闭浏览器页眉和页脚；目的地选「保存为 PDF」。</p>
      </dialog>
    </section>
  );
}
