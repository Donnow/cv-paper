import { useCallback, useLayoutEffect, useRef, useState } from 'preact/hooks';

function measure(stage, paper, content, compact, fit) {
  const pageWidth = paper.offsetWidth;
  if (!pageWidth || !stage.clientWidth || window.matchMedia('print').matches) return;

  const maxContentHeight = pageWidth * (297 / 210) - 4;
  const candidates = compact ? ['compact'] : fit ? ['normal', 'snug', 'compact'] : ['normal'];
  const previousDensity = paper.dataset.density;
  let density;
  let overflow;
  let pageHeight;
  // Measure in CSS layout pixels before applying the preview transform.
  for (density of candidates) {
    paper.dataset.density = density;
    const { paddingTop, paddingBottom } = getComputedStyle(paper);
    overflow =
      content.offsetHeight + parseFloat(paddingTop) + parseFloat(paddingBottom) > maxContentHeight;
    pageHeight = paper.offsetHeight;
    if (!overflow) break;
  }
  paper.dataset.density = previousDensity;

  const { paddingLeft, paddingRight } = getComputedStyle(stage);
  const availableWidth = stage.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
  const scale = Math.max(0.1, Math.min(1, availableWidth / pageWidth));
  return { density, overflow, scale, width: pageWidth * scale, height: pageHeight * scale };
}

export function usePaperLayout({ document, theme, fit, photo, view }) {
  const stage = useRef(null);
  const paper = useRef(null);
  const content = useRef(null);
  const [layout, setLayout] = useState(null);
  const { compact } = theme;

  const update = useCallback(() => {
    const next = measure(stage.current, paper.current, content.current, compact, fit);
    if (!next) return;
    setLayout((previous) =>
      previous && Object.keys(next).every((key) => previous[key] === next[key]) ? previous : next,
    );
  }, [compact, fit]);

  useLayoutEffect(update, [update, document, theme, photo, view]);

  useLayoutEffect(() => {
    const observer = new ResizeObserver(update);
    observer.observe(stage.current);
    observer.observe(content.current);
    return () => observer.disconnect();
  }, [update]);

  return { stage, paper, content, layout };
}
