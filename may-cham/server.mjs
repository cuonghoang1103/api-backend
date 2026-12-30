/**
 * ============================================================
 * MÁY CHẤM JAVA cho Code Lab — dịch vụ ở MÁY NHÀ (07/12/2026)
 * ============================================================
 * Chạy: systemd user unit `ct-cham-java.service` (may-cham/cai-dat.sh), nghe 127.0.0.1:8110 (CT_CHAM_CONG).
 * Backend trên VPS gọi tới qua đường hầm ssh ngược (kế hoạch: docs/may-cham-java.md — CHƯA bật).
 *
 *   POST /cham        (ký HMAC) { ngon: 'java', ma, daNgon: { ham, kieu }, kiem: [{ i, an, goi, mongDoi, saiSo, du }], tranMs }
 *                     ⇒ { ok, bienDich: { ok, loi? }, ketQua: [{ i, dat, thay?, mong?, ms?, tle?, loi? }], ms, mayMs }
 *                     { ngon: 'java-vao-ra', … }  nhiều tệp, đọc bàn phím, so chữ in ra (30/12/2026, xem vaoRa.mjs)
 *   GET  /suc-khoe    ⇒ { ok, khe: [...], cho, kieu: ['java', 'java-vao-ra'] }   (`kieu` để web biết máy chấm này làm được gì)
 *
 * Ký: header `x-ct-thoi-gian` (ms) + `x-ct-chu-ky` = hex HMAC-SHA256(khoá, `${thoiGian}.${thân}`); lệch > 60 s hoặc chữ
 * ký đã dùng ⇒ 401. Phản hồi ký y hệt (backend kiểm ⇒ kết quả lưu là kết quả của máy chấm thật). Khoá: CT_CHAM_KHOA
 * hoặc tệp ~/ct-cham/.khoa (600) — KHÔNG in ra log.
 *
 * Tin cậy: `goi` của kiểm hiệu năng là mã JS CỦA ĐỀ (admin soạn, backend lấy từ CSDL, yêu cầu có chữ ký) ⇒ chạy bằng
 * node:vm có trần giờ ngay trong dịch vụ (sinh đầu vào + rút gọn kết quả). Code NGƯỜI HỌC chỉ chạy trong hộp cát (hop.mjs).
 * Tối đa 2 bài song song (2 khe) để không phá hàng render video trên cùng máy; hàng đợi ≤ 12, chờ ≤ 45 s.
 */
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { Ho } from './hop.mjs';
import { NGON as NGON_VAO_RA, chamVaoRa, kiemYeuCau as kiemVaoRa } from './vaoRa.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
// daNgon.mjs: cạnh tệp này khi cài ở máy nhà; trong repo thì lấy bản của frontend
const tepDaNgon = fs.existsSync(path.join(DIR, 'daNgon.mjs')) ? './daNgon.mjs' : '../frontend/src/components/code-lab/cham/daNgon.mjs';
const { docKieu, harnessJava, thamSoKiem, danhGia, chuKyJava } = await import(tepDaNgon);

const CONG = Number(process.env.CT_CHAM_CONG) || 8110;
const SO_KHE = Math.max(1, Math.min(4, Number(process.env.CT_CHAM_SO_KHE) || 2));
const TRAN_HANG = 12;
const CHO_MS = 45000;
const TRAN_THAN = 2 * 1024 * 1024; // yêu cầu (code + đề) ≤ 2 MB
const TRAN_MA = 200 * 1024;

function docKhoa() {
  if (process.env.CT_CHAM_KHOA) return process.env.CT_CHAM_KHOA;
  const tep = path.join(process.env.HOME || '/tmp', 'ct-cham', '.khoa');
  return fs.existsSync(tep) ? fs.readFileSync(tep, 'utf8').trim() : '';
}
const KHOA = docKhoa();
if (KHOA.length < 32) { console.error('[may-cham] thiếu khoá HMAC (≥ 32 ký tự) — CT_CHAM_KHOA hoặc ~/ct-cham/.khoa'); process.exit(1); }

export const ky = (khoa, thoiGian, than) => crypto.createHmac('sha256', khoa).update(`${thoiGian}.${than}`).digest('hex');
const daDung = new Map(); // chữ ký ⇒ hết hạn (chống phát lại)

function kiemChuKy(req, than) {
  const tg = Number(req.headers['x-ct-thoi-gian']);
  const ck = String(req.headers['x-ct-chu-ky'] || '');
  if (!Number.isFinite(tg) || Math.abs(Date.now() - tg) > 60000) return false;
  const dung = ky(KHOA, tg, than);
  if (ck.length !== dung.length || !crypto.timingSafeEqual(Buffer.from(ck), Buffer.from(dung))) return false;
  const now = Date.now();
  for (const [k, h] of daDung) if (h < now) daDung.delete(k);
  if (daDung.has(ck)) return false;
  daDung.set(ck, now + 130000);
  return true;
}

function tra(res, ma, obj) {
  const than = JSON.stringify(obj);
  const tg = Date.now();
  res.writeHead(ma, { 'content-type': 'application/json; charset=utf-8', 'x-ct-thoi-gian': String(tg), 'x-ct-chu-ky': ky(KHOA, tg, than) });
  res.end(than);
}

const chayVm = (ma) => vm.runInNewContext(ma, { console: { log() {}, info() {}, warn() {}, error() {}, debug() {} } }, { timeout: 15000 });

const ho = new Ho(SO_KHE);

/** Dọn thông báo javac: bỏ đường dẫn /in/, dịch lỗi hay gặp. */
function donLoiBienDich(s, spec) {
  let t = s.replace(/\/in\//g, '').replace(/\r/g, '').replace(/^Picked up JAVA_TOOL_OPTIONS.*\n?/m, '').trim();
  if (/__CtMain\.java/.test(t)) {
    t = `Không gọi được Solution theo chữ ký của đề — giữ đúng: class Solution { ${chuKyJava(spec)} }\n` +
      (/duplicate class: (ListNode|TreeNode)/.test(t) ? 'Đừng tự khai báo lại ListNode/TreeNode — máy chấm đã có sẵn.\n' : '') +
      t.split('\n').filter((l) => !/^__CtMain\.java/.test(l)).slice(0, 12).join('\n');
  }
  return t.length > 6000 ? `${t.slice(0, 6000)}\n…` : t;
}

async function chamJava(yc) {
  const t0 = Date.now();
  const spec = docKieu(yc.daNgon.kieu, yc.daNgon.ham);
  const tranMs = Math.max(1000, Math.min(10000, Number(yc.tranMs) || 4000));
  const kiem = yc.kiem;
  // 1. tham số (ngoài hộp cát — mã của đề)
  const vao = [];
  const ketQua = new Array(kiem.length).fill(null);
  for (let k = 0; k < kiem.length; k++) {
    try { vao.push(`[${k},${thamSoKiem(spec, kiem[k], chayVm)}]`); } catch (e) {
      ketQua[k] = { dat: false, thay: `đề lỗi: không sinh được tham số (${String(e.message || e).slice(0, 160)})` };
      vao.push(`[${k},[]]`);
    }
  }
  const tChuanBi = Date.now() - t0;
  // 2. mượn khe
  const khe = await ho.muon(CHO_MS, TRAN_HANG);
  const tCho = Date.now() - t0 - tChuanBi;
  let hong = false;
  const mayMs = { chuanBi: tChuanBi, cho: tCho, bienDich: 0, chay: 0, lanChay: 0 };
  try {
    khe.ghi({ 'Solution.java': yc.ma, '__CtMain.java': harnessJava(spec), 'vao.json': `[${vao.join(',')}]` });
    const tb = Date.now();
    const bd = await khe.exec(['sh', '-c', 'mkdir -p /tmp/r && exec timeout -s KILL 40 javac -J-XX:-UsePerfData -J-XX:TieredStopAtLevel=1 -J-Xmx256m '
      + '-encoding UTF-8 -nowarn -Xmaxerrs 20 -d /tmp/r /in/Solution.java /in/__CtMain.java'], { timeoutMs: 60000 });
    mayMs.bienDich = Date.now() - tb;
    if (bd.ma !== 0) {
      if (bd.ma === 137 || bd.quaGio) return { ok: true, bienDich: { ok: false, loi: 'Biên dịch quá 40 giây hoặc vượt bộ nhớ.' }, ketQua: [], ms: Date.now() - t0, mayMs };
      return { ok: true, bienDich: { ok: false, loi: donLoiBienDich(bd.err || bd.out, spec) }, ketQua: [], ms: Date.now() - t0, mayMs };
    }
    // 3. chạy — quá giờ ở một kiểm ⇒ JVM tự halt, chạy lại từ kiểm sau (tối đa 3 lần quá giờ, rồi bỏ phần còn lại)
    const tho = new Array(kiem.length).fill(null);
    let tu = 0; let soTle = 0; let lan = 0;
    const tc = Date.now();
    while (tu < kiem.length && lan < 6) {
      lan++;
      const conLai = kiem.length - tu;
      const tran = Math.min(90, Math.ceil((conLai * (tranMs + 500) + 4000) / 1000));
      const r = await khe.exec(['timeout', '-s', 'KILL', String(tran), 'java', '-XX:-UsePerfData', '-XX:+UseSerialGC', '-Xms64m', '-Xmx384m', '-Xss16m',
        '-Dfile.encoding=UTF-8', '-cp', '/tmp/r', '__CtMain', '/in/vao.json', String(tu), String(tranMs)], { timeoutMs: (tran + 15) * 1000, tranOut: 3 * 1024 * 1024 });
      let cuoi = tu - 1; let xong = false; let tle = false;
      for (const dong of r.out.split('\n')) {
        if (dong === '@@CT-XONG') { xong = true; continue; }
        if (!dong.startsWith('@@CT {')) continue;
        let o;
        try { o = JSON.parse(dong.slice(5)); } catch { continue; }
        if (!Number.isInteger(o.k) || o.k < tu || o.k >= kiem.length) continue;
        tho[o.k] = o;
        cuoi = o.k;
        if (o.tle) tle = true;
      }
      if (xong) break;
      if (tle) { soTle++; tu = cuoi + 1; if (soTle >= 3) break; continue; }
      // dừng không báo: vượt bộ nhớ container (137), quá trần tổng, System.exit, output quá lớn…
      const k = cuoi + 1;
      if (k < kiem.length) {
        const ly = r.tranOut ? 'in ra quá nhiều (> 3 MB)'
          : r.ma === 137 && !r.quaGio ? 'vượt bộ nhớ (768 MB) hoặc bị dừng'
            : r.ma === 0 ? 'chương trình tự thoát (System.exit?)' : `JVM dừng (mã ${r.ma})${r.err ? `: ${r.err.slice(0, 200)}` : ''}`;
        tho[k] = { loi: ly };
        if (r.ma === 137) hong = true;
      }
      tu = k + 1;
    }
    mayMs.chay = Date.now() - tc;
    mayMs.lanChay = lan;
    // 4. đánh giá (ngoài hộp cát)
    for (let k = 0; k < kiem.length; k++) {
      if (ketQua[k]) continue;
      const o = tho[k];
      if (!o) { ketQua[k] = { dat: false, thay: soTle >= 3 ? 'không chạy — đã quá giờ ở 3 kiểm trước' : 'không chạy' }; continue; }
      const d = danhGia(spec, kiem[k], o, chayVm);
      ketQua[k] = { ...d, ...(o.ok ? { ms: o.ms } : o.tle ? { ms: o.ms } : {}) };
    }
    return {
      ok: true,
      bienDich: { ok: true },
      ketQua: ketQua.map((r, k) => ({ i: kiem[k].i ?? k, ...r })),
      ms: Date.now() - t0,
      mayMs,
    };
  } finally {
    ho.tra(khe, hong);
  }
}

/** Kiểu so chữ in ra: mượn khe, chạy, trả khe. */
async function chamJavaVaoRa(yc) {
  const t0 = Date.now(); const khe = await ho.muon(CHO_MS, TRAN_HANG); const cho = Date.now() - t0; let hong = true;
  try { const { oom, ...kq } = await chamVaoRa(yc, khe); hong = !!oom; return { ...kq, mayMs: { ...kq.mayMs, cho } }; } finally { ho.tra(khe, hong); }
}

function kiemYeuCau(yc) {
  if (!yc || typeof yc !== 'object') return 'yêu cầu rỗng';
  if (yc.ngon === NGON_VAO_RA) return kiemVaoRa(yc);
  if (yc.ngon !== 'java') return 'chỉ chấm java';
  if (typeof yc.ma !== 'string' || !yc.ma.trim()) return 'thiếu code';
  if (yc.ma.length > TRAN_MA) return 'code quá dài';
  if (!yc.daNgon || typeof yc.daNgon.kieu !== 'string' || typeof yc.daNgon.ham !== 'string') return 'thiếu daNgon';
  if (!Array.isArray(yc.kiem) || !yc.kiem.length || yc.kiem.length > 200) return 'kiem sai';
  return null;
}

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/suc-khoe') {
    const tt = ho.tinhTrang();
    return tra(res, 200, { ok: tt.khe.some((k) => k.trangThai === 'san' || k.trangThai === 'ban'), ...tt, kieu: ['java', NGON_VAO_RA] });
  }
  if (req.method !== 'POST' || req.url !== '/cham') return tra(res, 404, { ok: false, loi: 'không có' });
  const manh = []; let dai = 0;
  req.on('data', (d) => { dai += d.length; if (dai <= TRAN_THAN) manh.push(d); });
  req.on('end', async () => {
    if (dai > TRAN_THAN) return tra(res, 413, { ok: false, loi: 'quá lớn' });
    const than = Buffer.concat(manh).toString('utf8');
    if (!kiemChuKy(req, than)) return tra(res, 401, { ok: false, loi: 'chữ ký sai' });
    let yc;
    try { yc = JSON.parse(than); } catch { return tra(res, 400, { ok: false, loi: 'JSON hỏng' }); }
    const sai = kiemYeuCau(yc);
    if (sai) return tra(res, 400, { ok: false, loi: sai });
    try {
      const kq = yc.ngon === NGON_VAO_RA ? await chamJavaVaoRa(yc) : await chamJava(yc);
      console.log(`[cham] ${yc.ngon === NGON_VAO_RA ? `${yc.main} (${Object.keys(yc.tep).length} tệp)` : yc.daNgon.ham} · ${kq.bienDich.ok ? `${kq.ketQua.filter((r) => r.dat).length}/${kq.ketQua.length}` : 'lỗi biên dịch'} · ${kq.ms} ms (chờ ${kq.mayMs.cho}, javac ${kq.mayMs.bienDich}, chạy ${kq.mayMs.chay}×${kq.mayMs.lanChay})`);
      tra(res, 200, kq);
    } catch (e) {
      const ma = e && e.ma;
      console.log(`[cham] lỗi: ${e && e.message}`);
      tra(res, ma === 'BAN' || ma === 'TAT' ? 503 : 500, { ok: false, ma: ma || 'LOI', loi: String(e && e.message ? e.message : e).slice(0, 300) });
    }
  });
});

server.listen(CONG, '127.0.0.1', () => console.log(`[may-cham] nghe 127.0.0.1:${CONG}, ${SO_KHE} khe — đang dựng container…`));
ho.batDau((m) => console.log(m)).catch((e) => console.error('[ho]', e));

for (const sig of ['SIGTERM', 'SIGINT']) {
  process.on(sig, () => { server.close(); process.exit(0); });
}
