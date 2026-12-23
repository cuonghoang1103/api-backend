/**
 * Dựng thử hai trang Code Lab bằng ĐÚNG component thật (esbuild + renderToString), không cần `next build` (24/12/2026).
 * Chỉ thay ba thứ thuộc về Next (link, navigation, dynamic) và lớp gọi mạng. `goiMayChu()` trả hàm vẽ HTML; `goiTrinhDuyet()`
 * trả mã chạy trong jsdom để thử hydrate.
 */
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const GOC = fileURLToPath(new URL('../..', import.meta.url));
const FE = path.join(GOC, 'frontend');
const canGoc = createRequire(path.join(GOC, 'package.json'));
export const canFe = createRequire(path.join(FE, 'package.json'));

const GIA = {
  // Cho server component: cookie, tiêu đề và notFound() lấy từ `globalThis.__yeuCau`; `cache` của React chỉ có trong bản RSC.
  'react-may-chu': `export const cache = (f) => f;`,
  'next/headers': `export const cookies = () => ({ toString: () => globalThis.__yeuCau.cookie }); export const headers = () => new Headers(globalThis.__yeuCau.headers);`,
  'next/link': `import React from 'react'; export default function Link({ href, prefetch, replace, scroll, children, ...p }) { return React.createElement('a', { ...p, href: String(href) }, children); }`,
  'next/navigation': `const g = globalThis.__duong; export const useParams = () => g.params; export const usePathname = () => g.pathname;
    let nho, chuoi; export const useSearchParams = () => (chuoi === g.search ? nho : (chuoi = g.search, nho = new URLSearchParams(g.search)));
    export const notFound = () => { throw new Error('NEXT_NOT_FOUND'); };
    const r = { push() {}, replace() {}, prefetch() {} }; export const useRouter = () => r;`,
  // ssr:false ⇒ máy chủ không vẽ gì, như Next
  'next/dynamic': `import React from 'react'; export default function dynamic(nap, o = {}) { return function D(p) { const [C, setC] = React.useState(null);
    React.useEffect(() => { let s = true; Promise.resolve(nap()).then((m) => s && setC(() => m.default ?? m), () => {}); return () => { s = false; }; }, []);
    return C ? React.createElement(C, p) : (o.loading ? React.createElement(o.loading) : null); }; }`,
  '@/lib/api': `const goi = (pt) => (u, ...a) => globalThis.__api(pt, u, ...a); const api = { get: goi('get'), post: goi('post'), put: goi('put'), patch: goi('patch'), delete: goi('delete') };
    module.exports = { api, default: api };`, // CJS: tên khác (proApi, messagingApi…) là undefined, trang Code Lab không gọi tới
};

function phanGiai() {
  return {
    name: 'codelab-dung-thu',
    setup(b) {
      b.onResolve({ filter: /.*/ }, (a) => {
        const ten = a.path === './api' && a.importer.startsWith(path.join(FE, 'src/lib')) ? '@/lib/api' : a.path;
        if (a.path === 'react' && /_mayChu\.ts$/.test(a.importer)) return { path: 'react-may-chu', namespace: 'gia' };
        if (GIA[ten]) return { path: ten, namespace: 'gia' };
        if (a.path.startsWith('@/')) return b.resolve(path.join(FE, 'src', a.path.slice(2)), { resolveDir: FE, kind: a.kind });
        return undefined;
      });
      b.onLoad({ filter: /.*/, namespace: 'gia' }, (a) => ({ contents: GIA[a.path], loader: 'js', resolveDir: FE }));
      b.onLoad({ filter: /\.css$/ }, () => ({ contents: '', loader: 'js' }));
    },
  };
}

const NHAP = `import React from 'react';
import Bai from '@/app/code-lab/[trackSlug]/[exerciseSlug]/TrangBaiClient';
import Mon from '@/app/code-lab/[trackSlug]/TrangMonClient';
const cay = (loai, banDau) => React.createElement(loai === 'bai' ? Bai : Mon, { banDau });
`;

async function goi(ma, them) {
  const esbuild = canGoc('esbuild');
  const r = await esbuild.build({
    stdin: { contents: NHAP + ma, resolveDir: FE, loader: 'jsx' }, bundle: true, write: false, jsx: 'automatic', logLevel: 'error',
    absWorkingDir: FE, nodePaths: [path.join(FE, 'node_modules')], plugins: [phanGiai()], tsconfig: path.join(FE, 'tsconfig.json'),
    define: { 'process.env.NODE_ENV': '"development"' }, ...them,
  });
  return r.outputFiles[0].text;
}

/** ⇒ ve(loai, banDau, { params, search }) = HTML. */
export async function goiMayChu() {
  const ma = await goi(`import { renderToString } from 'react-dom/server'; export const ve = (l, b) => renderToString(cay(l, b));
export { rutDe, rutMon, deCungBaiHoc } from '@/lib/codelabCongKhai'; export { coDaNgon } from '@/components/code-lab/cham/daNgon.mjs';`, {
    platform: 'node', format: 'cjs', external: ['isomorphic-dompurify', 'jsdom'],
  });
  const m = { exports: {} };
  datDuong({ params: {} });
  new Function('module', 'exports', 'require', ma)(m, m.exports, canFe);
  return { ...m.exports, ve: (loai, banDau, duong) => { datDuong(duong); return m.exports.ve(loai, banDau); } };
}

/** Hai page.tsx + hai layout (metadata) phía máy chủ. */
export async function goiTrang() {
  const T = '@/app/code-lab/[trackSlug]';
  const ma = await goi(`export { default as TrangMon } from '${T}/page'; export { default as TrangBai } from '${T}/[exerciseSlug]/page';
export { generateMetadata as theMon } from '${T}/layout'; export { generateMetadata as theBai } from '${T}/[exerciseSlug]/layout';`, {
    platform: 'node', format: 'cjs', external: ['isomorphic-dompurify', 'jsdom'],
  });
  const m = { exports: {} };
  datDuong({ params: {} });
  new Function('module', 'exports', 'require', ma)(m, m.exports, canFe);
  return m.exports;
}

export function datDuong({ params, search = '' }, noi = globalThis) {
  noi.__duong = Object.assign(noi.__duong ?? {}, { params, search, pathname: `/code-lab/${Object.values(params).join('/')}` });
}

/** Mã IIFE cho jsdom: `window.__gan(loai, banDau, loiHydrate)` gắn vào #goc. */
export const goiTrinhDuyet = () => goi(`import { hydrateRoot } from 'react-dom/client';
window.__gan = (l, b, loi) => hydrateRoot(document.getElementById('goc'), cay(l, b), { onRecoverableError: (e) => loi.push(String(e?.message ?? e)) });`, {
  platform: 'browser', format: 'iife',
});
