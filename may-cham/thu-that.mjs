/**
 * Thử THẬT máy chấm Java đang chạy (127.0.0.1:8110) — chạy TRÊN máy nhà: node thu-that.mjs thu-ca.json [--song-song N]
 * Bộ ca dựng bằng may-cham/tao-ca-thu.mjs. Khoá HMAC đọc từ ~/ct-cham/.khoa (không in ra).
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const tep = process.argv[2] || 'thu-ca.json';
const songSong = process.argv.includes('--song-song') ? Number(process.argv[process.argv.indexOf('--song-song') + 1]) : 1;
const KHOA = process.env.CT_CHAM_KHOA || fs.readFileSync(path.join(process.env.HOME, 'ct-cham', '.khoa'), 'utf8').trim();
const CONG = Number(process.env.CT_CHAM_CONG) || 8110;
const ky = (tg, than) => crypto.createHmac('sha256', KHOA).update(`${tg}.${than}`).digest('hex');

async function gui(yc) {
  const than = JSON.stringify(yc);
  const tg = Date.now();
  const t0 = Date.now();
  const r = await fetch(`http://127.0.0.1:${CONG}/cham`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-ct-thoi-gian': String(tg), 'x-ct-chu-ky': ky(tg, than) }, body: than });
  const txt = await r.text();
  const ckDung = ky(r.headers.get('x-ct-thoi-gian'), txt) === r.headers.get('x-ct-chu-ky');
  return { status: r.status, kq: JSON.parse(txt), ms: Date.now() - t0, ckDung };
}

function khop(mong, kq) {
  if (!kq.ok) return false;
  if (mong === 'bienDichLoi') return !kq.bienDich.ok;
  if (!kq.bienDich.ok) return false;
  const r = kq.ketQua;
  if (mong === 'tatCaDat') return r.every((x) => x.dat);
  if (mong === 'coTruot') return r.some((x) => !x.dat);
  if (mong === 'coTle') return r.some((x) => x.tle);
  if (mong === 'chan') return r.every((x) => !x.dat) && r.some((x) => x.tle || /Exception|Error/.test(x.thay || ''));
  if (mong.startsWith('loi:')) {
    const re = new RegExp(mong.slice(4) || '.', 'i');
    return r.some((x) => !x.dat && re.test(x.thay || ''));
  }
  return false;
}

const chi = process.argv.includes('--chi') ? new RegExp(process.argv[process.argv.indexOf('--chi') + 1], 'i') : null;
const ds = JSON.parse(fs.readFileSync(tep, 'utf8')).filter((c) => !chi || chi.test(c.ten));
let dat = 0;
const chay1 = async (c) => {
  const { status, kq, ms, ckDung } = await gui(c.yc);
  const ok = status === 200 && ckDung && khop(c.mong, kq);
  if (ok) dat++;
  const tom = !kq.ok ? `HTTP ${status} ${kq.loi}` : !kq.bienDich.ok ? `lỗi biên dịch: ${kq.bienDich.loi.split('\n').slice(0, 2).join(' / ').slice(0, 160)}`
    : `${kq.ketQua.filter((x) => x.dat).length}/${kq.ketQua.length} đạt`;
  console.log(`${ok ? '✓' : '✗'} ${c.ten}\n    ${tom} · ${ms} ms (máy: chờ ${kq.mayMs?.cho ?? '-'} · javac ${kq.mayMs?.bienDich ?? '-'} · chạy ${kq.mayMs?.chay ?? '-'}×${kq.mayMs?.lanChay ?? '-'})${ckDung ? '' : ' · CHỮ KÝ PHẢN HỒI SAI'}`);
  if (kq.ok && kq.bienDich.ok) {
    for (const x of kq.ketQua.filter((y) => !y.dat).slice(0, 3)) console.log(`      kiểm ${x.i}: ${String(x.thay || '').slice(0, 200)}`);
    const perf = kq.ketQua.filter((y) => typeof y.ms === 'number').map((y) => y.ms);
    if (perf.length) console.log(`      thời gian từng kiểm (ms): ${perf.map((m) => m.toFixed(2)).join(' ')}`);
  }
};
const t0 = Date.now();
for (let i = 0; i < ds.length; i += songSong) await Promise.all(ds.slice(i, i + songSong).map(chay1));
console.log(`\n${dat}/${ds.length} ca đúng như mong đợi · tổng ${((Date.now() - t0) / 1000).toFixed(1)} s`);

// chữ ký sai ⇒ 401
const r = await fetch(`http://127.0.0.1:${CONG}/cham`, { method: 'POST', headers: { 'x-ct-thoi-gian': String(Date.now()), 'x-ct-chu-ky': 'ab'.repeat(32) }, body: '{}' });
console.log(`chữ ký sai ⇒ HTTP ${r.status} ${r.status === 401 ? '✓' : '✗'}`);
