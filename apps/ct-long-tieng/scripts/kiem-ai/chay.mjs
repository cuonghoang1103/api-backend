#!/usr/bin/env node
/**
 * Chạy bộ test "lệnh tự nhiên" của Trợ lý AI trên app ĐANG CHẠY (CDP) — M1, 15/12/2026.
 *
 *   node scripts/kiem-ai/chay.mjs --cong 9472 [--nao claude|cuongmini] [--model sonnet] [--chi cat-01,ch-02]
 *        [--nhom cat,chuyen] [--ra /tmp/kq] [--nhan truoc]
 *   node scripts/kiem-ai/chay.mjs --cong 9472 --tao-mau      # dựng lại mau/*.json từ hai mục thử
 *
 * App chạy với --remote-debugging-port, có hai mục thư viện thử (bản sao, KHÔNG phải mục của người dùng):
 *   CTLT_KIEM_MUC_DOCKER (mặc định "2026-12-15 M1 thử AI")  — video Docker 130 s có lời + nhạc nền kho
 *   CTLT_KIEM_MUC_TUDEM  (mặc định "2026-12-15 M1 thử từ đệm") — bản tự quay 15 s có ờ/ờm
 * Tạo hai mục đó: chép thư mục mục "Docker in 100 Seconds" (lồng tiếng, có .vi.srt) và mục "Thử từ đệm" (tự quay, có
 * .vi.tu.json) trong thư mục kết quả của app sang tên trên (sửa tieuDe trong .ctlt.json), mở app, chạy --tao-mau. Mục cũ
 * ⇒ mau/*.json giữ sẵn chuỗi 3 clip + nhạc kho Chill Wave; chỉ cần đường dẫn nguồn khớp. XOÁ hai mục khi xong.
 * Claude: model theo --model (bỏ trống = mặc định của CLI như người dùng). CuongMini: --nao cuongmini (cần máy chủ thật).
 * Mỗi câu: khôi phục dự án mẫu ⇒ chuẩn bị ⇒ gửi câu (y như ô chat: một khoá ⌘Z cho cả lượt) ⇒ chấm trạng thái dự án
 * + chữ trả lời ⇒ ⌘Z một lần phải về đúng trạng thái trước lượt. Ghi bảng theo nhóm ra JSON + MD (ghi dần từng câu).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CAU, NHOM } from './cau.mjs';
import { giongHet, tong } from './kiem.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, md) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? md : (process.argv[i + 1] ?? true); };
const co = (k) => process.argv.includes(`--${k}`);
const CONG = Number(arg('cong', 9472));
const NAO = arg('nao', 'claude');
const MODEL = arg('model', '') || '';
const NHAN = arg('nhan', new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-'));
const RA = arg('ra', path.join(DIR, 'ket-qua'));
const MUC = { docker: process.env.CTLT_KIEM_MUC_DOCKER ?? '2026-12-15 M1 thử AI', tudem: process.env.CTLT_KIEM_MUC_TUDEM ?? '2026-12-15 M1 thử từ đệm' };
const HET_GIO_LUOT = Number(arg('het-gio', 15 * 60)) * 1000;

// ── CDP ──
const ds = await (await fetch(`http://127.0.0.1:${CONG}/json`)).json();
const trang = ds.find((x) => x.type === 'page' && !/nhac-chu|hang-dem/.test(x.url)) ?? ds.find((x) => x.type === 'page');
const ws = new WebSocket(trang.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let soId = 0;
const cho = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); const f = cho.get(m.id); if (f) { cho.delete(m.id); f(m); } });
async function ev(expr, hetGio = 120_000) {
  const id = ++soId;
  ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: expr, awaitPromise: true, returnByValue: true, timeout: hetGio } }));
  const m = await new Promise((r) => cho.set(id, r));
  if (m.result?.exceptionDetails) throw new Error(`${m.result.exceptionDetails.exception?.description ?? m.result.exceptionDetails.text}`.slice(0, 500));
  return m.result?.result?.value;
}
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));

async function moDuAn(id, kiemXong) {
  await ev(`location.hash = '#/'; 1`);
  await ngu(700);
  return async () => {
    await ev(`location.hash = '#/dung/' + encodeURIComponent(${JSON.stringify(id)}); 1`);
    for (let i = 0; i < 80; i++) {
      await ngu(250);
      if (await ev(`!!(window.__ctltDung && window.__ctltTroLy && window.__ctltDung.duAn()) && (${kiemXong})(window.__ctltDung.duAn())`)) return true;
    }
    throw new Error(`Không mở được dự án ${id}`);
  };
}

async function khoiPhuc(mau) {
  const base = JSON.parse(fs.readFileSync(path.join(DIR, 'mau', `${mau}.json`), 'utf8'));
  const mo = await moDuAn(MUC[mau], `(d) => JSON.stringify(d.chuoi) === ${JSON.stringify(JSON.stringify(base.chuoi))} && d.lop.length === ${base.lop.length}`);
  const r = await ev(`window.ctlt.luuDuAn(${JSON.stringify(MUC[mau])}, ${JSON.stringify(base)})`);
  if (!r?.ok) throw new Error(`Không lưu được dự án mẫu: ${r?.loi}`);
  await mo();
  // Kho nạp không đồng bộ — đợi tới khi Trợ lý thấy nhạc kho.
  for (let i = 0; i < 40; i++) {
    const k = await ev(`window.__ctltTroLy('doc_kho', {loai: 'nhac'}).then((r) => Array.isArray(r.ketQua) ? r.ketQua.length : 0)`);
    if (k > 0) break;
    await ngu(250);
  }
}

async function taoMau() {
  // docker: 3 clip có hai chỗ cắt (0:30, 1:05) + nhạc nền suốt bài + tiêu đề — dựng từ dự án hiện có của mục thử.
  const kho = JSON.parse(fs.readFileSync(path.join(process.env.HOME, 'Documents/ct-studio-kho/kho.json'), 'utf8')).muc;
  const nhacKho = kho.find((m) => m.id === 'nhac-nen/lofi-hoc-tap/chill-wave');
  for (const mau of ['docker', 'tudem']) {
    const mo = await moDuAn(MUC[mau], '() => true');
    await mo();
    const d = await ev('window.__ctltDung.duAn()');
    const thoiLuong = await ev(`window.ctlt.thuVien().then((ds) => ds.find((m) => m.id === ${JSON.stringify(MUC[mau])}).thoiLuong)`);
    const x = { ...d, lop: [], amPhu: [], videoPhu: [], danhDau: [], doanCon: [], mocNguon: [] };
    x.amThanh = { ranh: 'vi', amLuong: 1, khuNhieu: false, giamNhacKhiNoi: false, chuanHoa: false };
    x.phuDe = { ...x.phuDe, bat: false, co: 46, viTri: 'duoi', kieu: 'nen', mau: '#ffffff' };
    x.xuat = { ...x.xuat, khung: 'goc', cachVua: 'cat' };
    x.mau = { lut: null, lutTen: '', lutManh: 1, sang: 0, tuongPhan: 0, baoHoa: 0, nhietDo: 0, hat: 0, toiVien: 0, lopPhu: null };
    x.hieuUngNhip = { theo: 'downbeat', punch: 0, rung: 0, chop: 0, rgb: 0 };
    delete x.look; delete x.multicam; delete x.tiengThay;
    if (mau === 'docker') {
      x.chuoi = [
        { id: 'c1', nguon: '', a: 0, b: 30, amLuong: 1, tat: false },
        { id: 'c2', nguon: '', a: 33, b: 68, amLuong: 1, tat: false },
        { id: 'c3', nguon: '', a: 72, b: thoiLuong, amLuong: 1, tat: false },
      ];
      const T = 30 + 35 + (thoiLuong - 72);
      x.amPhu = [{ id: 'a1', khoId: nhacKho.id, tep: nhacKho.duongDan, ten: nhacKho.tenVi, kieu: 'nhac', batDau: 0, ketThuc: T, a: 0, thoiLuongTep: nhacKho.thoiLuong, lapLai: false, amLuong: 0.3, lufs: nhacKho.doLonLUFS ?? null, moVao: 0, moRa: 0 }];
      x.lop = [{ id: 'l1', ten: 'Tiêu đề', batDau: 0, ketThuc: 4, x: 0.5, y: 0.18, rong: 0.5, doMo: 1, xoay: 0, an: false, loai: 'chu', noiDung: 'Docker trong 100 giây', font: 'Be Vietnam Pro', co: 84, mau: '#ffffff', dam: true, nghieng: false, canh: 'giua', vien: { bat: true, mau: '#000000', day: 5 }, nen: { bat: false, mau: '#000000', doMo: 0.6, bo: 12 }, bong: true }];
    } else {
      x.chuoi = [{ id: 'c1', nguon: '', a: 0, b: thoiLuong, amLuong: 1, tat: false }];
    }
    const r = await ev(`window.ctlt.luuDuAn(${JSON.stringify(MUC[mau])}, ${JSON.stringify(x)})`);
    if (!r?.ok) throw new Error(r?.loi);
    // Đọc lại bản đã CHUẨN HOÁ (main chuẩn hoá khi lưu) để so sánh đúng.
    const doc = await ev(`window.ctlt.docDuAn(${JSON.stringify(MUC[mau])})`);
    fs.mkdirSync(path.join(DIR, 'mau'), { recursive: true });
    fs.writeFileSync(path.join(DIR, 'mau', `${mau}.json`), `${JSON.stringify(doc.duAn, null, 1)}\n`);
    console.log(`mau/${mau}.json: tổng ${tong(doc.duAn).toFixed(3)} s, ${doc.duAn.chuoi.length} clip`);
  }
}

if (co('tao-mau')) { await taoMau(); process.exit(0); }

// Bộ thu sự kiện stream của Trợ lý (cùng kênh cho cả hai bộ não).
await ev(`(() => { if (!window.__m1Kiem) { window.__m1Kiem = { ev: [] }; window.ctlt.onTroLySuKien((x) => window.__m1Kiem.ev.push(x)); } return 1; })()`);

const chi = typeof arg('chi') === 'string' ? arg('chi').split(',') : null;
const nhomChon = typeof arg('nhom') === 'string' ? arg('nhom').split(',') : null;
const dsCau = CAU.filter((x) => (!chi || chi.includes(x.id)) && (!nhomChon || nhomChon.includes(x.nhom)));
fs.mkdirSync(RA, { recursive: true });
const tepJson = path.join(RA, `${NHAN}-${NAO}${MODEL ? `-${MODEL}` : ''}.json`);
const ketQua = [];
const batDau = Date.now();

function ghi() {
  const theoNhom = {};
  for (const k of ketQua) { const n = (theoNhom[k.nhom] ??= { dat: 0, tong: 0 }); n.tong += 1; if (k.dat) n.dat += 1; }
  const dat = ketQua.filter((k) => k.dat).length;
  const chiPhi = ketQua.reduce((s, k) => s + (k.chiPhi ?? 0), 0);
  const model = [...new Set(ketQua.map((k) => k.model).filter(Boolean))].join(', ');
  fs.writeFileSync(tepJson, JSON.stringify({ nhan: NHAN, nao: NAO, model: model || MODEL || '(mặc định)', dat, tong: ketQua.length, chiPhiUsd: chiPhi, theoNhom, ketQua }, null, 1));
  const md = [
    `# Kiểm lệnh tự nhiên — ${NAO}${model ? ` (${model})` : ''} — ${NHAN}`, '',
    `Đạt **${dat}/${ketQua.length}** (${ketQua.length ? Math.round(dat / ketQua.length * 100) : 0}%) · ${Math.round((Date.now() - batDau) / 60000)} phút · chi phí báo về ${chiPhi.toFixed(2)} $`, '',
    '| Nhóm | Đạt | % |', '|---|---|---|',
    ...Object.entries(theoNhom).map(([k, v]) => `| ${NHOM[k] ?? k} | ${v.dat}/${v.tong} | ${Math.round(v.dat / v.tong * 100)}% |`),
    '', '## Câu sai', '',
    ...ketQua.filter((k) => !k.dat).map((k) => `- \`${k.id}\` «${[].concat(k.cau).join(' ⟶ ')}» — ${k.ly}${k.motBuocZ === false ? ' · ⌘Z không về một bước' : ''} · công cụ: ${k.congCu.join(', ') || '—'}`),
  ];
  fs.writeFileSync(tepJson.replace(/\.json$/, '.md'), `${md.join('\n')}\n`);
}

for (const x of dsCau) {
  const t0 = Date.now();
  const rec = { id: x.id, nhom: x.nhom, cau: x.cau, dat: false, ly: '', congCu: [], loiCongCu: [], chu: '', motBuocZ: null, chiPhi: 0, model: null, giay: 0 };
  try {
    await khoiPhuc(x.mau);
    for (const b of x.chuanBi ?? []) {
      const r = b.congCu
        ? await ev(`window.__ctltTroLy(${JSON.stringify(b.congCu)}, ${JSON.stringify(b.thamSo ?? {})})`, 300_000)
        : await ev(`(() => { const r = window.__ctltDung.thucHien(${JSON.stringify(b)}, 'kiem-chuan-bi'); return { loi: r.loi }; })()`);
      if (r?.loi) throw new Error(`chuẩn bị ${b.congCu ?? b.loai}: ${r.loi}`);
    }
    await ev(`window.__ctltDung.tua(${x.dauPhat ?? 0}); 1`);
    await ngu(300);
    const S0 = await ev('window.__ctltDung.duAn()');
    const phien = crypto.randomUUID();
    const dsLuot = [].concat(x.cau);
    let truocLuot = S0;
    for (let i = 0; i < dsLuot.length; i++) {
      truocLuot = await ev('window.__ctltDung.duAn()');
      await ev('window.__m1Kiem.ev.length = 0; 1');
      const goi = `(window.__ctltHoiThu ? window.__ctltHoiThu(${JSON.stringify(dsLuot[i])}, ${JSON.stringify(phien)}, ${i > 0}, ${JSON.stringify(MODEL)}, ${JSON.stringify(NAO)})
        : (${JSON.stringify(NAO)} === 'cuongmini' ? window.ctlt.troLyMayChuHoi(${JSON.stringify(dsLuot[i])}, ${JSON.stringify(phien)}, ${i > 0})
          : window.ctlt.troLyHoi(${JSON.stringify(dsLuot[i])}, ${JSON.stringify(phien)}, ${i > 0}, ${JSON.stringify(MODEL)} || undefined)))`;
      const kq = await Promise.race([ev(goi, HET_GIO_LUOT + 5000), ngu(HET_GIO_LUOT).then(() => ({ ok: false, loi: 'hết giờ' }))]);
      if (kq?.loi === 'hết giờ') await ev(`window.ctlt.troLyHuy(${JSON.stringify(phien)})`).catch(() => {});
      await ngu(400);
      const evs = await ev('window.__m1Kiem.ev');
      const congCu = [], loi = [], chu = [];
      for (const su of evs) {
        if (su.type === 'system' && su.subtype === 'init' && su.model) rec.model = su.model;
        if (su.type === 'result') { rec.chiPhi += su.total_cost_usd ?? 0; }
        for (const k of su.message?.content ?? []) {
          if (su.type === 'assistant' && k.type === 'tool_use') congCu.push({ ten: String(k.name).replace(/^mcp__ctlt__/, ''), thamSo: k.input });
          if (su.type === 'assistant' && k.type === 'text' && k.text) chu.push(k.text);
          if (su.type === 'user' && k.type === 'tool_result' && k.is_error) loi.push((Array.isArray(k.content) ? k.content.map((y) => y.text ?? '').join(' ') : String(k.content)).slice(0, 200));
        }
      }
      rec.congCu.push(...congCu.map((y) => y.ten));
      rec.loiCongCu.push(...loi);
      rec.chu += `${i ? '\n⟶ ' : ''}${chu.join('\n')}`;
      if (!kq?.ok) rec.loiLuot = kq?.loi ?? 'lượt hỏng';
      const sau = await ev('window.__ctltDung.duAn()');
      const ctx = { truoc: S0, sau, congCu, chu: chu.join('\n'), loi };
      if (i < dsLuot.length - 1) {
        const f = x.kiemGiua?.[i];
        const r = f ? f(ctx) : true;
        if (r !== true) { rec.ly = `lượt ${i + 1}: ${r}`; break; }
      } else {
        const r = x.kiem(ctx);
        rec.dat = r === true;
        rec.ly = r === true ? '' : String(r);
        if (rec.loiLuot && !rec.dat) rec.ly += ` (lượt: ${rec.loiLuot})`;
        // Một lượt AI = MỘT bước ⌘Z: hoàn tác một lần phải về đúng trạng thái trước lượt cuối.
        if (!giongHet(truocLuot, sau)) {
          await ev('window.__ctltDung.hoanTac(); 1');
          await ngu(150);
          rec.motBuocZ = giongHet(truocLuot, await ev('window.__ctltDung.duAn()'));
          if (!rec.motBuocZ && rec.dat) { rec.dat = false; rec.ly = '⌘Z một lần không về trạng thái trước lượt'; }
        }
      }
    }
  } catch (e) {
    rec.ly = `LỖI CHẠY: ${e.message}`;
  }
  rec.giay = Math.round((Date.now() - t0) / 1000);
  rec.chu = rec.chu.slice(0, 1500);
  ketQua.push(rec);
  console.log(`${rec.dat ? 'ĐẠT' : 'SAI'} ${x.id} (${rec.giay}s) ${rec.ly} · ${rec.congCu.join(',')}`);
  ghi();
}
ghi();
console.log(`Xong: ${ketQua.filter((k) => k.dat).length}/${ketQua.length} → ${tepJson.replace(/\.json$/, '.md')}`);
ws.close();
process.exit(0);
