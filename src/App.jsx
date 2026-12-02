import { useRef, useState } from 'preact/hooks';
import { Editor } from './components/Editor.jsx';
import { Preview } from './components/Preview.jsx';
import { ThemeDialog } from './components/ThemeDialog.jsx';
import { loadDraft, saveDraft } from './draft.js';
import { sample } from './sample.js';
import { get } from './themes.js';

const savedStatus = '草稿仅保存在当前浏览器';

export function App() {
  const [draft, setDraft] = useState(loadDraft);
  const [saveStatus, setSaveStatus] = useState(savedStatus);
  const [view, setView] = useState('edit');
  const currentDraft = useRef(draft);
  const markdownFile = useRef(null);
  const themeDialog = useRef(null);
  const theme = get(draft.theme);

  function updateDraft(change) {
    const previous = currentDraft.current;
    const patch = typeof change === 'function' ? change(previous) : change;
    const next = { ...previous, ...patch };
    currentDraft.current = next;
    setDraft(next);
    try {
      saveDraft(next);
      setSaveStatus(savedStatus);
    } catch {
      setSaveStatus('本地保存不可用，请下载 Markdown');
    }
  }

  async function importMarkdown(event) {
    const input = event.currentTarget;
    const file = input.files[0];
    input.value = '';
    if (!file) return;
    if (file.size > 1024 * 1024) {
      setSaveStatus('文件超过 1 MB，未导入');
      return;
    }

    try {
      const incoming = (await file.text()).replace(/^\uFEFF/, '');
      const value = currentDraft.current.value;
      if (
        value !== sample &&
        value.trim() &&
        value !== incoming &&
        !window.confirm('导入会替换当前草稿。确定继续？')
      )
        return;
      updateDraft({ value: incoming });
    } catch {
      setSaveStatus('无法读取文件，草稿未改动');
    }
  }

  function downloadMarkdown() {
    const blob = new Blob([draft.value], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = '简历.md';
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  function chooseTheme() {
    const dialog = themeDialog.current;
    dialog.showModal();
    dialog.querySelector('[aria-pressed="true"]')?.focus();
  }

  return (
    <div data-view={view}>
      <header class="bar">
        <div class="brand">
          <span class="mark" aria-hidden="true">
            <svg viewBox="0 0 28 28" fill="none">
              <path
                d="M8 4.5h8.5l5 5v14H8zM16.5 4.5v5h5M11 14h7M11 18h7"
                stroke="currentColor"
                stroke-width="1.4"
                stroke-linejoin="round"
                stroke-linecap="round"
              />
            </svg>
          </span>
          <div>
            <h1>简历排版室</h1>
            <p>MARKDOWN RESUME STUDIO</p>
          </div>
        </div>
        <div class="actions">
          <button id="in" onClick={() => markdownFile.current.click()}>
            导入 Markdown
          </button>
          <input
            ref={markdownFile}
            id="file"
            type="file"
            accept=".md,.markdown,.txt,text/plain,text/markdown"
            onChange={importMarkdown}
            hidden
          />
          <button id="out" onClick={downloadMarkdown}>
            下载 Markdown
          </button>
          <button id="print" class="primary" onClick={() => window.print()}>
            打印 / 保存 PDF
          </button>
        </div>
      </header>

      <nav class="tabs" aria-label="移动端编辑视图">
        <button data-view="edit" aria-pressed={view === 'edit'} onClick={() => setView('edit')}>
          编辑
        </button>
        <button data-view="preview" aria-pressed={view === 'preview'} onClick={() => setView('preview')}>
          预览
        </button>
      </nav>

      <main>
        <Editor value={draft.value} status={saveStatus} onInput={(value) => updateDraft({ value })} />
        <Preview
          draft={draft}
          theme={theme}
          view={view}
          onChooseTheme={chooseTheme}
          onDraftChange={updateDraft}
        />
      </main>

      <ThemeDialog
        dialogRef={themeDialog}
        selected={theme.id}
        onSelect={(id) => {
          updateDraft({ theme: id });
          themeDialog.current.close();
        }}
      />
    </div>
  );
}
