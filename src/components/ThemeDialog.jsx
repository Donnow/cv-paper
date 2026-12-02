import { items } from '../themes.js';

export function ThemeDialog({ dialogRef, selected, onSelect }) {
  return (
    <dialog ref={dialogRef} id="themes" aria-labelledby="themesTitle">
      <form method="dialog">
        <button aria-label="关闭版式库">关闭</button>
      </form>
      <h2 id="themesTitle">选择版式</h2>
      <p>选择只改变排版，不会改写 Markdown 草稿。</p>
      <div id="themeGallery">
        {items.map((theme) => (
          <button
            key={theme.id}
            type="button"
            class="theme-tile"
            data-style={theme.id}
            aria-pressed={theme.id === selected}
            onClick={() => onSelect(theme.id)}
          >
            <span
              class="theme-mini"
              data-mini={theme.id}
              style={{ '--swatch': theme.accent }}
              aria-hidden="true"
            >
              <i />
              <i />
              <i />
              <i />
              {theme.photo && <b />}
            </span>
            <strong>{theme.name}</strong>
            <small>{theme.desc}</small>
          </button>
        ))}
      </div>
    </dialog>
  );
}
