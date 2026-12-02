import { Fragment } from 'preact';
import { contactTokens, safeLinkHref } from '../markdown.js';

const icons = {
  email: 'M2 4h12v8H2zM2 4l6 5 6-5',
  github: 'M5 4L1.5 8 5 12m6-8 3.5 4-3.5 4m-2-9-2 10',
  blog: 'M6 5H4a3 3 0 000 6h2m4-6h2a3 3 0 010 6h-2M5 8h6',
  weixin: 'M2 4h12v7H7l-4 2v-2H2z',
  phone: 'M5 2H3c-1 0-1 2-1 3 1 4 4 7 8 8h2l2-2-3-2-2 1-3-3 1-2z',
  location: 'M8 14s4-4.5 4-7a4 4 0 00-8 0c0 2.5 4 7 4 7zM8 6v2',
};

function Inline({ tokens, allowContactIcons = false }) {
  const parts = allowContactIcons ? contactTokens(tokens) : tokens;
  return parts.map((token, index) => <Fragment key={index}>{inlineElement(token)}</Fragment>);
}

function inlineElement(token) {
  switch (token.type) {
    case 'strong':
      return (
        <strong>
          <Inline tokens={token.tokens} />
        </strong>
      );
    case 'em':
      return (
        <em>
          <Inline tokens={token.tokens} />
        </em>
      );
    case 'del':
      return (
        <del>
          <Inline tokens={token.tokens} />
        </del>
      );
    case 'codespan':
      return <code>{token.text}</code>;
    case 'br':
      return <br />;
    case 'link': {
      const href = safeLinkHref(token.href);
      return href ? (
        <a href={href} target="_blank" rel="noopener noreferrer">
          <Inline tokens={token.tokens} allowContactIcons />
        </a>
      ) : (
        token.text
      );
    }
    case 'contactIcon':
      return (
        <svg
          class="resume-icon"
          viewBox="0 0 16 16"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          stroke-width="1.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d={Object.hasOwn(icons, token.name) ? icons[token.name] : icons.blog} />
        </svg>
      );
    default:
      return token.text ?? token.raw;
  }
}

function Heading({ token }) {
  const Tag = `h${token.depth}`;
  return (
    <Tag>
      <Inline tokens={token.tokens} />
    </Tag>
  );
}

function TableRow({ cells, header = false }) {
  const Cell = header ? 'th' : 'td';
  return (
    <tr>
      {cells.map((cell, index) => (
        <Cell key={index} class={`cell-${cell.align ?? 'auto'}`}>
          <Inline tokens={cell.tokens} />
        </Cell>
      ))}
    </tr>
  );
}

function Blocks({ tokens, tight = false }) {
  return tokens.map((token, index) => <Block key={index} token={token} tight={tight} />);
}

function Columns({ columns }) {
  return (
    <div class="cv-cols" data-cols={columns.length}>
      {columns.map((column) => (
        <div class={`cv-col ${column.position}`} key={column.position}>
          <Blocks tokens={column.tokens} />
        </div>
      ))}
    </div>
  );
}

function Block({ token, tight }) {
  switch (token.type) {
    case 'heading':
      return <Heading token={token} />;
    case 'paragraph':
    case 'text': {
      const body = token.tokens ? <Inline tokens={token.tokens} allowContactIcons /> : token.text;
      return tight ? body : <p class={token.contact ? 'contact' : undefined}>{body}</p>;
    }
    case 'resumeColumns':
      return <Columns columns={token.columns} />;
    case 'resumeColumn':
      return <Columns columns={[token]} />;
    case 'hr':
      return <hr />;
    case 'code':
      return (
        <pre>
          <code>{token.text}</code>
        </pre>
      );
    case 'blockquote':
      return (
        <blockquote>
          <Blocks tokens={token.tokens} />
        </blockquote>
      );
    case 'list': {
      const Tag = token.ordered ? 'ol' : 'ul';
      return (
        <Tag start={token.ordered && token.start !== 1 ? token.start : undefined}>
          {token.items.map((item, index) => (
            <li key={index}>
              {item.task && <input type="checkbox" checked={item.checked} disabled />}
              <Blocks tokens={item.tokens} tight={!token.loose} />
            </li>
          ))}
        </Tag>
      );
    }
    case 'table':
      return (
        <table>
          <thead>
            <TableRow cells={token.header} header />
          </thead>
          <tbody>
            {token.rows.map((row, index) => (
              <TableRow key={index} cells={row} />
            ))}
          </tbody>
        </table>
      );
    default:
      return null;
  }
}

export function Resume({ document, photo }) {
  return (
    <>
      {(document.header.length > 0 || photo) && (
        <header class={photo ? 'cv-header has-photo' : 'cv-header'}>
          <Blocks tokens={document.header} />
          {photo && <img class="cv-portrait" alt="证件照" src={photo} />}
        </header>
      )}
      <Blocks tokens={document.intro} />
      {document.sections.map(({ heading, blocks }, index) => (
        <section class="cv-section" key={index}>
          <Heading token={heading} />
          <div class="cv-section-body">
            <Blocks tokens={blocks} />
          </div>
        </section>
      ))}
    </>
  );
}
