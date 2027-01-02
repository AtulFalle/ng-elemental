/** `el-rich-text` documents written out as sanitised HTML or markdown. */
import {
  type ElRichTextBlock,
  type ElRichTextBlockType,
  type ElRichTextDoc,
  type ElRichTextRun,
  isDocEmpty,
} from './rich-text-model';
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function runsToHtml(runs: readonly ElRichTextRun[]): string {
  return runs
    .map((item) => {
      let html = escapeHtml(item.text.replace(/\u00a0/g, ' '));
      if (item.italic) {
        html = `<em>${html}</em>`;
      }
      if (item.bold) {
        html = `<strong>${html}</strong>`;
      }
      if (item.mention !== undefined) {
        html = `<span data-mention="${escapeHtml(item.mention)}">${html}</span>`;
      }
      if (item.link) {
        html = `<a href="${escapeHtml(item.link)}">${html}</a>`;
      }
      return html;
    })
    .join('');
}

/** Groups neighbouring list items of one kind into lists. */
export function groupBlocks(
  doc: ElRichTextDoc,
): { type: ElRichTextBlockType; blocks: ElRichTextBlock[] }[] {
  const groups: { type: ElRichTextBlockType; blocks: ElRichTextBlock[] }[] = [];
  for (const block of doc) {
    const last = groups[groups.length - 1];
    if (last && block.type !== 'paragraph' && last.type === block.type) {
      last.blocks.push(block);
    } else {
      groups.push({ type: block.type, blocks: [block] });
    }
  }
  return groups;
}

/** The document as HTML with `<p>`, `<ul>`, `<ol>`, `<li>`, `<strong>`, `<em>`, `<a href>` and `<span data-mention>` only. */
export function docToHtml(doc: ElRichTextDoc): string {
  if (isDocEmpty(doc)) {
    return '';
  }
  return groupBlocks(doc)
    .map((group) => {
      if (group.type === 'paragraph') {
        return group.blocks
          .map((block) => `<p>${runsToHtml(block.runs)}</p>`)
          .join('');
      }
      const tag = group.type === 'bullet' ? 'ul' : 'ol';
      const items = group.blocks
        .map((block) => `<li>${runsToHtml(block.runs)}</li>`)
        .join('');
      return `<${tag}>${items}</${tag}>`;
    })
    .join('');
}

/* ------------------------------------------------------------------ */
/* Markdown out and in                                                 */
/* ------------------------------------------------------------------ */

function escapeMarkdown(text: string): string {
  return text.replace(/([\\`*_[\]<>#])/g, '\\$1');
}

function runsToMarkdown(runs: readonly ElRichTextRun[]): string {
  return runs
    .map((item) => {
      // Emphasis markers cannot wrap leading or trailing spaces, so they stay outside.
      const text = item.text.replace(/\u00a0/g, ' ');
      const match = /^(\s*)([\s\S]*?)(\s*)$/.exec(text) ?? ['', '', text, ''];
      let core = escapeMarkdown(match[2]);
      if (core) {
        if (item.italic) {
          core = `_${core}_`;
        }
        if (item.bold) {
          core = `**${core}**`;
        }
        if (item.mention !== undefined) {
          core = `[${core}](#mention:${encodeURIComponent(item.mention)})`;
        } else if (item.link) {
          core = `[${core}](${item.link.replace(/[()\s]/g, encodeURIComponent)})`;
        }
      }
      return match[1] + core + match[3];
    })
    .join('');
}

/** The document as markdown: paragraphs, `-` and `1.` lists, `**bold**`, `_italic_`, links and mentions as `[@Ada](#mention:id)`. */
export function docToMarkdown(doc: ElRichTextDoc): string {
  if (isDocEmpty(doc)) {
    return '';
  }
  return groupBlocks(doc)
    .map((group) => {
      if (group.type === 'paragraph') {
        return group.blocks
          .map((block) => runsToMarkdown(block.runs))
          .join('\n\n');
      }
      return group.blocks
        .map(
          (block, index) =>
            `${group.type === 'bullet' ? '-' : `${index + 1}.`} ${runsToMarkdown(block.runs)}`,
        )
        .join('\n');
    })
    .join('\n\n');
}
