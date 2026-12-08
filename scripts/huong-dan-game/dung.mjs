// node dung.mjs <ma> <nn> — dựng video hướng dẫn: cảnh quay bot + lớp phủ (ve) + giọng cuong8 ⇒ ra/<ma>-<nn>.mp4
//
// DÂY CHUYỀN (08/12/2026, chạy trong thư mục làm việc HD_DIR):
//   1. quay.sh <mã> <nn> 52       — máy ảo iPhone + bản DEBUG: CT_XEM_MAN=game-choi-vuot-chang, CT_GAME_BOT=1 (Canh Trời: CT_GAME_BOT_NHIP=0.34)
//   2. node cau.mjs                — gom câu lời đọc (kichban.mjs) ⇒ cau.json; đẩy sang linux-nha ~/vbg-dp/tmp/hd-game/, chuDocGoc
//      (phienAmBai.ts) ⇒ viec.json {ref-el, nfe 64, toc 0.95, ckpt = giong/MO_HINH (cuong8), nhip 1.0, seed 42+7};
//      ở ~/video-bai-giang: `flock .khoa-gpu ~/f5-train/.venv/bin/python doc.py viec.json lo-hdgame` rồi `flock .khoa-gpu ./nghe.sh lo-hdgame`
//      (doc.py chặn cứng giọng khác cuong8). Không dừng unit nào — chỉ xếp hàng sau khoá GPU.
//   3. kéo lo/*.wav + nghe.json về ⇒ node chon.mjs nghe.json (chọn seed Whisper khớp nhất ⇒ am/<id>.wav, in câu khớp < 0,9)
//   4. node dodai.mjs (tổng độ dài ≤ 35 s?) ⇒ node dung.mjs <mã> <nn>
//   5. node --env-file=.env scripts/huong-dan-game-len-r2.mjs --dir ra --ban vN (KHOÁ MỚI, tải lên TRƯỚC khi mở URL) ⇒ đổi phiên bản ở app + web.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { TRO, kichBan } from './kichban.mjs';

const [ma, nn] = process.argv.slice(2);
const G = process.env.HD_DIR || process.cwd(); // thư mục làm việc: quay/ am/ lo/ ra/ dung/ + tệp ve (swiftc -O ve.swift -o ve)
const sh = (c, a) => execFileSync(c, a, { encoding: 'utf8', maxBuffer: 1 << 26 });
const dai = (f) => Number(sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).trim());

// Vùng nhấn (toạ độ khung quay 1206×2622).
const VUNG = {
  'canh-troi': {
    ja: { banPhim: [[0, 2060, 1206, 540]], oGo: [[30, 1925, 1146, 120]], 'tim+den': [[675, 200, 250, 100], [12, 2378, 140, 130]] },
    zh: { banPhim: [[0, 1912, 1206, 685]], oGo: [[30, 1775, 1146, 120]], 'tim+den': [[675, 200, 250, 100], [14, 2378, 140, 130]] },
    en: { banPhim: [[0, 1942, 1206, 580]], oGo: [[30, 1800, 1146, 115]], 'tim+den': [[675, 200, 250, 100], [20, 2252, 130, 128]] },
  },
  'viet-tay': { oViet: [[110, 1610, 790, 810]], congCu: [[990, 1630, 190, 770]], tim: [[680, 200, 245, 95]] },
  'cau-chu': { de: [[35, 320, 1136, 265]], ho: [[0, 1110, 1206, 1500]] },
  'bep-gau': { khach: [[45, 320, 1116, 320], [430, 770, 360, 480]], the: [[20, 1520, 1166, 640]], khay: [[505, 1200, 620, 135]] },
  'chay-ghep-cau': { de: [[20, 320, 1166, 320]], tim: [[745, 200, 180, 95]], lan: [[0, 2190, 1206, 190]] },
  'tai-thinh': { de: [[45, 455, 1116, 375]], luoi: [[45, 860, 1116, 1095]] },
};
// Vị trí phụ đề (y theo khung 540) khi kịch bản ghi viTri 'giua'/'tren' mà cảnh trò cần chỗ khác.
const Y_PHU_DE = { 'canh-troi': 560, 'viet-tay': 335, 'cau-chu': 270, 'chay-ghep-cau': 290 };
// Giây bắt đầu lấy cảnh trong bản quay (sau màn nạp), + cảnh riêng cho từng đoạn (tu).
const T0 = { 'canh-troi': 2.2, 'viet-tay': 2.2, 'cau-chu': 2.4, 'bep-gau': 2.2, 'chay-ghep-cau': 2.6, 'tai-thinh': 2.6 };
const TU = { 'tai-thinh': { 1: 15.2, 3: 11.2, 4: 27.0 } };

const kb = kichBan(ma, nn);
const tro = TRO[ma];
const thu = `${G}/dung/${ma}-${nn}`; mkdirSync(thu, { recursive: true }); mkdirSync(`${G}/ra`, { recursive: true });
const idCua = (doc) => createHash('sha1').update(doc).digest('hex').slice(0, 12);

// 1) Lớp phủ
const spec = {
  tieuDe: tro.ten, phuDe: kb.phuDe, mau: tro.mau,
  doan: kb.doan.map((d) => ({
    chu: d.chu, viTri: d.viTri === 'duoi' ? 'duoi' : 'giua',
    ...(d.viTri !== 'duoi' && Y_PHU_DE[ma] != null ? { y: d.y ?? Y_PHU_DE[ma] } : d.y != null ? { y: d.y } : {}),
    ...(d.vung ? { khung: (VUNG[ma][nn] ?? VUNG[ma])[d.vung] } : {}), ...(d.viDu ? { viDu: d.viDu } : {}),
  })),
};
writeFileSync(`${thu}/spec.json`, JSON.stringify(spec));
sh(`${G}/ve`, [`${thu}/spec.json`, `${thu}/lop`]);

// 2) Mốc thời gian theo độ dài từng câu giọng đọc
const GAP = 0.32, MO = 0.45, DUOI = 1.0, TIEU_DE = 2.7;
const am = kb.doan.map((d) => { const f = `${G}/am/${idCua(d.doc)}.wav`; if (!existsSync(f)) throw new Error(`thiếu giọng ${f} — "${d.doc}"`); return { f, t: dai(f) }; });
const moc = []; let t = MO;
for (const a of am) { moc.push(t); t += a.t + GAP; }
const tong = +(t - GAP + DUOI).toFixed(2);

// 3) Cảnh: mỗi đoạn lấy từ bản quay (liên tục, trừ đoạn có TU riêng)
const quay = `${G}/quay/${ma}-${nn}.mp4`;
const t0 = T0[ma] ?? 2.5;
const canh = []; // [nguon, dai]
let con = t0;
kb.doan.forEach((_, i) => {
  const bd = i === 0 ? 0 : moc[i];
  const kt = i === kb.doan.length - 1 ? tong : moc[i + 1];
  const tu = TU[ma]?.[i];
  if (tu != null) con = tu;
  canh.push([con, kt - bd]); con += kt - bd;
});

const vao = ['-ss', '0', '-i', quay];
const loc = [];
canh.forEach(([a, d], i) => loc.push(`[0:v]trim=start=${a.toFixed(3)}:duration=${d.toFixed(3)},setpts=PTS-STARTPTS,fps=30,scale=540:1174:flags=lanczos,setsar=1[c${i}]`));
loc.push(`${canh.map((_, i) => `[c${i}]`).join('')}concat=n=${canh.length}:v=1:a=0[nen]`);
// Lớp phủ: tiêu đề 0→TIEU_DE, đoạn i từ moc[i] (đoạn 0 từ TIEU_DE) tới moc[i+1]
const lop = [`${thu}/lop/tieu-de.png`, ...kb.doan.map((_, i) => `${thu}/lop/d${String(i).padStart(2, '0')}.png`)];
lop.forEach((f) => vao.push('-loop', '1', '-t', String(tong), '-i', f));
let truoc = 'nen';
lop.forEach((_, k) => {
  const [a, b] = k === 0 ? [0, TIEU_DE] : [k === 1 ? TIEU_DE : moc[k - 1] - 0.08, k === lop.length - 1 ? tong : moc[k] - 0.08];
  const ra = `v${k}`;
  loc.push(`[${truoc}][${k + 1}:v]overlay=0:0:enable='between(t,${a.toFixed(2)},${b.toFixed(2)})'[${ra}]`);
  truoc = ra;
});
// Lớp làm tối nhẹ sau thẻ tiêu đề cho dễ đọc: đã có hộp tối của phụ đề — không cần.
const nAnh = lop.length + 1;
am.forEach((a) => vao.push('-i', a.f));
am.forEach((a, i) => loc.push(`[${nAnh + i}:a]aresample=48000,adelay=${Math.round(moc[i] * 1000)}:all=1[a${i}]`));
loc.push(`${am.map((_, i) => `[a${i}]`).join('')}amix=inputs=${am.length}:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,apad,atrim=duration=${tong}[am]`);
loc.push(`[${truoc}]fade=t=out:st=${(tong - 0.4).toFixed(2)}:d=0.4[vra]`);

const ra = `${G}/ra/${ma}-${nn}.mp4`;
sh('ffmpeg', ['-v', 'error', '-y', ...vao, '-filter_complex', loc.join(';'), '-map', '[vra]', '-map', '[am]',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', '60',
  '-c:a', 'aac', '-b:a', '80k', '-ac', '1', '-movflags', '+faststart', '-t', String(tong), ra]);
const kb2 = execFileSync('stat', ['-f', '%z', ra], { encoding: 'utf8' }).trim();
console.log(`${ma}-${nn}: ${tong}s · ${(kb2 / 1e6).toFixed(2)} MB · ${am.length} câu`);
