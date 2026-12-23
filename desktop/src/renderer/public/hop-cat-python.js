/*
 * Worker chấm bài PYTHON của Code Lab trong app (23/12/2026) — module worker, nạp Pyodide đi kèm bản cài (/pyodide/).
 * CSP riêng ở src/main/security.ts: chỉ tải được /pyodide/, không eval, không ra mạng.
 * Phần dưới dòng kẻ là bản sao nguyên văn của XU_LY_WORKER (frontend/src/components/code-lab/cham/chamPython.ts); test so hai bản.
 */
async function napPyodide() {
  const mod = await import('/pyodide/pyodide.mjs');
  return mod.loadPyodide({ indexURL: '/pyodide/' });
}
// ─────────────────────────────────────────────
var py = null;
function khoa() {
  ['fetch', 'XMLHttpRequest', 'WebSocket', 'WebSocketStream', 'WebTransport', 'EventSource', 'indexedDB', 'caches', 'cookieStore', 'importScripts',
    'Worker', 'SharedWorker', 'BroadcastChannel', 'navigator'].forEach(function (ten) {
    for (var o = self; o; o = Object.getPrototypeOf(o)) { try { delete o[ten]; } catch (e) { /* không xoá được thì che ở dưới */ } }
    try { Object.defineProperty(self, ten, { value: undefined, writable: false, configurable: false }); } catch (e) { /* đã khoá */ }
  });
}
self.onmessage = function (ev) {
  var d = ev.data || {};
  (async function () {
    if (d.loai === 'mo') {
      py = await napPyodide(d);
      if (d.goi && d.goi.length) await py.loadPackage(d.goi);
      khoa();
      return { san: true };
    }
    if (d.loai === 'nap') {
      py.runPython(d.harness);
      var f = py.globals.get('__ct_nap');
      try { return { nap: String(f(d.ma)) }; } finally { f.destroy && f.destroy(); }
    }
    if (d.loai === 'chay') {
      var g = py.globals.get('__ct_chay');
      try { return { kq: String(g(d.calls)) }; } finally { g.destroy && g.destroy(); }
    }
    if (d.loai === 'nap-py') { py.runPython(d.harness); return { nap: '' }; }
    if (d.loai === 'chay-py') {
      var h = py.globals.get('__ct_py');
      try { return { kq: String(h(d.du)) }; } finally { h.destroy && h.destroy(); }
    }
    return { loiMay: 'lệnh lạ' };
  })().then(function (r) { r.id = d.id; self.postMessage(r); }, function (e) {
    self.postMessage({ id: d.id, loiMay: String(e && e.message ? e.message : e) });
  });
};
