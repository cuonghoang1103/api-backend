import { cleanMermaid } from '@/components/exp-hub/MermaidDiagram';
import { thayBangSoDo } from '@/lib/soDo/soDo';

/**
 * Turn ```mermaid fences inside a server-rendered HTML blob into real SVG.
 *
 * The case-study body arrives as one pre-rendered HTML string and is mounted
 * with `dangerouslySetInnerHTML`. React does not reconcile the children of
 * such a node — it only rewrites the whole subtree when the `__html` string
 * changes — so we are free to mutate those nodes in place. That matters:
 * swapping the fences for React portals would put two owners on the same DOM
 * nodes, and wrapping the chunks in extra elements would break the
 * `.case-study-body > * + *` vertical-rhythm rule that styles the article.
 *
 * The diagram source is read with `textContent`, which decodes the entities
 * remark introduced (`--&gt;` → `-->`). Handing mermaid the raw innerHTML
 * instead breaks every arrow in the diagram.
 *
 * Failures degrade to the original code block: an unparseable diagram is
 * still readable as text, which beats a red error box mid-article.
 */
export async function renderMermaidBlocks(root: HTMLElement): Promise<void> {
  for (const code of root.querySelectorAll<HTMLElement>('code.language-mermaid')) {
    const block = code.parentElement?.tagName === 'PRE' ? code.parentElement : code;
    const nguon = code.textContent ?? '';
    // `data-so-do`: lần gọi trước đã nhận khối này, đang vẽ.
    if (!nguon.trim() || block.dataset.soDo) continue;
    block.dataset.soDo = '1';
    const cho = document.createElement('div');
    cho.className = 'my-6';
    // Vẽ xong mới thay khối mã, nên sơ đồ hỏng thì khối mã vẫn còn nguyên để đọc.
    thayBangSoDo(block, cho, nguon, { va: cleanMermaid });
  }
}
