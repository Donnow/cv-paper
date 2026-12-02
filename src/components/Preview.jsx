import { useLayoutEffect, useMemo } from 'preact/hooks';
import { parseResume } from '../markdown.js';
import { usePaperLayout } from '../use-paper-layout.js';
import { Resume } from './Resume.jsx';
import { ThemeOptions } from './ThemeOptions.jsx';

function heroInk(color) {
  const rgb = color
    .slice(1)
    .match(/../g)
    .map((channel) => parseInt(channel, 16) / 255);
  const linear = rgb.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  const luminance = linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  return luminance > 0.179 ? '#121212' : '#fff';
}

export function Preview({ draft, theme, view, onChooseTheme, onDraftChange }) {
  const { value, fit } = draft;
  const photo = theme.photo ? draft.photo : '';
  const accent = draft.palette[theme.id] || theme.accent;
  const resume = useMemo(() => parseResume(value), [value]);
  const { stage, paper, content, layout } = usePaperLayout({
    document: resume,
    theme,
    fit,
    photo,
    view,
  });

  useLayoutEffect(() => {
    const title = content.current.querySelector('h1')?.textContent.trim().slice(0, 80);
    document.title = title || '简历排版室 · Markdown 简历';
  }, [content, resume]);

  let status = '正在计算纸面空间…';
  if (!value.trim()) status = '开始输入后查看排版';
  else if (layout?.overflow) status = '内容超过一页，打印时分页';
  else if (layout && !theme.compact && layout.density !== 'normal')
    status = '已收紧行距与留白 · A4 一页';
  else if (layout) status = '当前内容可放入一页';

  return (
    <section class="preview-pane" aria-labelledby="preview-label">
      <div class="pane-top preview-tools">
        <div>
          <h2 id="preview-label">A4 实时预览</h2>
          <p id="fitStatus" role="status">
            {status}
          </p>
        </div>
        <div class="settings">
          <button id="chooseTheme" type="button" aria-haspopup="dialog" onClick={onChooseTheme}>
            版式：<span id="themeName">{theme.name}</span>
          </button>
          <label class="check">
            <input
              id="fit"
              type="checkbox"
              checked={fit}
              onChange={(event) => onDraftChange({ fit: event.currentTarget.checked })}
            />
            智能一页
          </label>
        </div>
      </div>

      <ThemeOptions draft={draft} theme={theme} accent={accent} onDraftChange={onDraftChange} />

      <div class="stage" id="stage" ref={stage}>
        <div
          class="paper-wrap"
          id="paperWrap"
          style={layout && { width: layout.width, height: layout.height }}
        >
          <article
            id="paper"
            class="paper"
            aria-label="简历排版预览"
            ref={paper}
            data-theme={theme.id}
            data-density={layout?.density ?? (theme.compact ? 'compact' : 'normal')}
            data-overflow={layout?.overflow}
            style={{
              '--theme-accent': accent,
              '--hero-ink': heroInk(accent),
              transform: `scale(${layout?.scale ?? 1})`,
            }}
          >
            <div id="bodyCV" class="cv" ref={content}>
              <Resume document={resume} photo={photo} />
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
