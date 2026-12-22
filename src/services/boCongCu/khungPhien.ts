const thoat = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Phiên gõ lệnh đi qua cùng bộ tô màu với thân bài học ⇒ cùng màu, cùng khung lệnh, cùng nút chép. */
export const khungPhien = (n: { phien: string; ngon?: string }): string =>
  (n.ngon ? `<pre><code class="language-${n.ngon}">${thoat(n.phien)}</code></pre>` : `<div class="out">${thoat(n.phien)}</div>`);
