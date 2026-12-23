/**
 * Chỉ dùng trong test: chạy một đoạn mã React bằng React + jsdom thật, trả console và chữ trên màn hình.
 * jsdom và esbuild nạp bằng require: ảnh Docker của frontend không có hai gói này, `import` thẳng là tsc của ảnh đó đỏ.
 */
import { createRequire } from 'node:module';

const nap = createRequire(import.meta.url);
type R = typeof import('react');
export interface TheGioi { React: R; act: (f: () => void) => void; goc: HTMLElement; ve: (x: unknown) => void; go: () => void; out: string[]; hen: (() => void)[]; Ten: (ten: string) => unknown }
/** `viec` nhận thế giới đã dựng sẵn; mã nguồn thấy React, các hook, console.log và setTimeout giả (gom vào `hen`). */
export function chayReactThat<T>(src: string, ten: string[], viec: (w: TheGioi) => T): T {
  const { JSDOM } = nap('jsdom'); const { transformSync } = nap('esbuild'); const dom = new JSDOM('<div id="goc"></div>'); const g = globalThis as Record<string, unknown>; const cu = { window: g.window, document: g.document, IS_REACT_ACT_ENVIRONMENT: g.IS_REACT_ACT_ENVIRONMENT };
  Object.assign(g, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true });
  try {
    const React = nap('react') as R; const act = (React as unknown as { act: (f: () => void) => void }).act; const { createRoot } = nap('react-dom/client'); const out: string[] = []; const hen: (() => void)[] = [];
    const { code } = transformSync(src, { loader: 'jsx', jsxFactory: 'React.createElement' });
    const kq = new Function('React', 'useState', 'useEffect', 'console', 'setTimeout', `${code}\nreturn { ${ten.join(', ')} };`)(React, React.useState, React.useEffect, { log: (...a: unknown[]) => out.push(a.join(' ')) }, (f: () => void) => hen.push(f));
    const goc = dom.window.document.getElementById('goc')!; const r = createRoot(goc);
    return viec({ React, act: (f) => act(() => { f(); }), goc, ve: (x) => act(() => { r.render(x); }), go: () => act(() => { r.unmount(); }), out, hen, Ten: (t) => kq[t] });
  } finally { Object.assign(g, cu); }
}
