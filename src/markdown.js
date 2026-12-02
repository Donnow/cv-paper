import { Marked } from 'marked';

const columnOpening = /^[ \t]*:::[ \t]*(left|center|right)[ \t]*\n/i;
const columnBoundary = /^[ \t]*:::[ \t]*(left|center|right)?[ \t]*$/im;
const markdown = new Marked({
  gfm: true,
  breaks: true,
  tokenizer: {
    // Keep HTML as text and links explicit.
    html() {},
    tag() {},
    url() {},
  },
  extensions: [
    {
      name: 'resumeColumn',
      level: 'block',
      start(source) {
        return /^[ \t]*:::[ \t]*(?:left|center|right)[ \t]*$/im.exec(source)?.index;
      },
      tokenizer(source) {
        const opening = columnOpening.exec(source);
        if (!opening) return;
        const remainder = source.slice(opening[0].length);
        const boundary = columnBoundary.exec(remainder);
        if (!boundary || boundary[1]) return;

        return {
          type: 'resumeColumn',
          raw: source.slice(0, opening[0].length + boundary.index + boundary[0].length),
          position: opening[1].toLowerCase(),
          tokens: this.lexer.blockTokens(remainder.slice(0, boundary.index)),
        };
      },
    },
  ],
});

function resumeBlocks(tokens) {
  const blocks = [];
  let afterTitle = false;

  for (const token of tokens) {
    if (token.type === 'space') continue;
    if (token.type === 'resumeColumn') {
      const previous = blocks.at(-1);
      if (
        previous?.type === 'resumeColumns' &&
        !previous.columns.some((column) => column.position === token.position)
      ) {
        previous.columns.push(token);
      } else {
        blocks.push({ type: 'resumeColumns', columns: [token] });
      }
      continue;
    }
    if (token.type === 'heading' && token.depth === 1) afterTitle = true;
    if (token.type === 'paragraph' && afterTitle) {
      blocks.push({ ...token, contact: true });
      afterTitle = false;
    } else {
      blocks.push(token);
    }
  }
  return blocks;
}

export function parseResume(source) {
  const blocks = resumeBlocks(markdown.lexer(source.replace(/^\uFEFF/, '')));
  const first = blocks[0];
  const hasTitle = first?.type === 'heading' && first.depth === 1;
  const header = hasTitle ? [first] : [];
  const intro = [];
  const sections = [];
  let body = intro;

  for (const block of hasTitle ? blocks.slice(1) : blocks) {
    if (block.type === 'heading' && block.depth === 2) {
      const section = { heading: block, blocks: [] };
      sections.push(section);
      body = section.blocks;
    } else if (
      hasTitle &&
      body === intro &&
      intro.length === 0 &&
      (block.contact || block.type === 'resumeColumns')
    ) {
      header.push(block);
    } else {
      body.push(block);
    }
  }
  return { header, intro, sections };
}

export function contactTokens(tokens) {
  return tokens.flatMap((token, index) => {
    const lineStart = index === 0 || tokens[index - 1].type === 'br';
    if (!lineStart || token.type !== 'text') return [token];
    const prefix = /^icon:([a-z][a-z0-9-]{0,19})\s+/i.exec(token.text);
    if (!prefix) return [token];
    return [
      { type: 'contactIcon', name: prefix[1].toLowerCase() },
      { ...token, text: token.text.slice(prefix[0].length) },
    ];
  });
}

export function safeLinkHref(href) {
  try {
    return ['https:', 'http:', 'mailto:', 'tel:'].includes(new URL(href).protocol) ? href : null;
  } catch {
    return null;
  }
}
