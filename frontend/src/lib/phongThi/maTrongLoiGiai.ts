/**
 * Lời giải của một số đề mang thẻ `<code>` đã bị thoát (`&lt;code&gt;useState&lt;/code&gt;`) hoặc dấu huyền ngược kiểu Markdown,
 * nên trang hiện nguyên chữ thô (EX-13). Đổi thành thẻ <code> thật, chừa phần đã nằm trong <pre>/<code>.
 */
export function maTrongLoiGiai(html: string): string {
  if (!html || !/&lt;code&gt;|`/.test(html)) return html;
  return html
    .split(/(<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>)/i)
    .map((p, i) => (i % 2 ? p : p
      .replace(/&lt;code&gt;([\s\S]*?)&lt;\/code&gt;/gi, (_, m: string) => `<code>${m}</code>`)
      .split(/(<code>[\s\S]*?<\/code>|<[^>]+>)/)
      .map((x, j) => (j % 2 ? x : x.replace(/`([^`\n]{1,200})`/g, '<code>$1</code>')))
      .join('')))
    .join('');
}
