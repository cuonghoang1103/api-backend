/**
 * Chạy THỬ bước "canh giọng + kéo dài hình + trộn" của trạm ngay trên máy này, KHÔNG nhận việc từ web, KHÔNG dùng GPU trạm:
 *   - lời gốc: tệp loi-goc.json (Whisper có mốc từ) soạn sẵn;
 *   - bản dịch: lấy lại câu Việt của một lượt chạy cũ (thong-tin.json), ghép vào câu mới theo thời gian;
 *   - giọng đọc: giọng hệ thống macOS (`say -v Linh`) ĐỨNG THAY giọng cuong8 — chỉ để nghe nhịp + đo nền/giọng gốc.
 * Dùng để so mã cũ ↔ mã mới trên CÙNG đầu vào:
 *   npx tsx thu-cuc-bo.mts --ma <thư mục chứa tram.mts> --lam <thư mục làm> --video goc.mp4 --nen nen.flac --giong-goc vocals.flac \
 *       --loi-goc loi-goc.json --ban-cu thong-tin.json --ten "Docker in 100 Seconds"
 *   --dich <json {cau:[{a,b,vi}]}> thay --ban-cu (bản dịch soạn tay) · --gon <json {i: vi}> bản gọn soạn tay · --toc-giong <âm tiết/giây của giọng thử>
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const thamSo = (k: string, md = '') => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1]! : md; };
const MA = path.resolve(thamSo('ma', import.meta.dirname));
const LAM = path.resolve(thamSo('lam'));
const tt = await import(pathToFileURL(path.join(MA, 'thuatToan.ts')).href);
const tram = await import(pathToFileURL(path.join(MA, 'tram.mts')).href);
mkdirSync(path.join(LAM, 'am'), { recursive: true });

const goc = JSON.parse(readFileSync(thamSo('loi-goc'), 'utf8')) as { lang: string; seg: Array<{ a: number; b: number; t: string }> };
const caus: Array<{ i: number; a: number; b: number; src: string; vi?: string }> = tt.gopCau(goc.seg, goc.lang);

// Câu Việt của lượt cũ ⇒ các CÂU Việt trọn có mốc thời gian nguồn (chia giờ trong mỗi đoạn cũ theo số ký tự).
const cu = (JSON.parse(readFileSync(thamSo('dich') || thamSo('ban-cu'), 'utf8')) as { cau: Array<{ a: number; b: number; vi: string }> }).cau.filter((c) => c.vi);
const manh: Array<{ a: number; b: number; t: string }> = [];
for (const c of cu) {
  const ps = c.vi.split(/(?<=[.!?…])\s+/u).map((x) => x.trim()).filter(Boolean);
  const tong = ps.reduce((n, x) => n + x.length, 0) || 1;
  let a = c.a;
  for (const p of ps) { const b = a + ((c.b - c.a) * p.length) / tong; manh.push({ a, b, t: p }); a = b; }
}
const cauViet: Array<{ a: number; b: number; t: string }> = [];
for (const m of manh) {
  const p = cauViet.at(-1);
  if (p && !/[.!?…]$/u.test(p.t)) { p.b = m.b; p.t = `${p.t} ${m.t}`; } else cauViet.push({ ...m });
}
for (const v of cauViet) {
  // gán vào câu mới chồng thời gian nhiều nhất
  let tot = 0, diem = -1;
  caus.forEach((c, k) => { const d = Math.min(c.b, v.b) - Math.max(c.a, v.a); if (d > diem) { diem = d; tot = k; } });
  caus[tot]!.vi = caus[tot]!.vi ? `${caus[tot]!.vi} ${v.t}` : v.t;
}
const coLoi = caus.filter((c) => c.vi);
coLoi.forEach((c, k) => { c.i = k; });
// (a) "dịch gọn": mã mới liệt kê câu dự đoán đọc không vừa khe; --gon <json {i: "câu gọn hơn"}> đứng thay lượt gọi /dich (soạn tay).
if (tt.canDichGon) {
  const tongDai0 = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.resolve(thamSo('video'))]).toString().trim());
  const toc = Number(thamSo('toc-giong', '3.2'));
  const can = tt.canDichGon(coLoi, tongDai0, toc) as Array<{ i: number; coAmTiet: number; amTiet: number }>;
  console.log(`dự đoán dài hơn khe (cần dịch gọn): ${can.length}/${coLoi.length} câu`);
  for (const x of can) console.log(`  [${x.i}] ${x.coAmTiet} → ≤ ${x.amTiet} âm tiết · ${coLoi[x.i]!.src}\n      ${coLoi[x.i]!.vi}`);
  const fGon = thamSo('gon');
  if (fGon && existsSync(fGon)) {
    const gon = JSON.parse(readFileSync(fGon, 'utf8')) as Record<string, string>;
    let n = 0;
    for (const [i, vi] of Object.entries(gon)) if (can.some((x) => x.i === Number(i)) && coLoi[Number(i)] && tt.demAmTiet(vi) < tt.demAmTiet(coLoi[Number(i)]!.vi)) { coLoi[Number(i)]!.vi = vi; n++; }
    console.log(`đã thay ${n}/${can.length} câu cần gọn bằng bản gọn (soạn tay, đứng thay /dich)`);
  }
}
console.log(`${goc.seg.length} đoạn Whisper ⇒ ${caus.length} câu (${coLoi.length} câu có lời Việt) · cắt giữa câu: gốc ${tt.soCatGiuaCau ? tt.soCatGiuaCau(coLoi.map((c) => c.src)) : coLoi.filter((c) => !/[.!?…]$/u.test(c.src.trim())).length}, Việt ${coLoi.filter((c) => !/[.!?…]$/u.test(c.vi!.trim())).length}`);

// Đọc bằng giọng hệ thống (đứng thay cuong8).
const mau: Array<{ id: string; cau: number; t: string; doc: string; nghi: number }> = [];
const tot: Record<string, unknown> = {};
const lan: Record<string, number> = {};
for (const c of coLoi) {
  (tt.tachCauViet(c.vi!) as Array<{ t: string; nghi: number }>).forEach((m, k) => {
    const id = `c${String(c.i).padStart(4, '0')}-${k}`;
    const f = path.join(LAM, 'am', `${id}.wav`);
    if (!existsSync(f)) {
      execFileSync('say', ['-v', thamSo('giong', 'Linh'), ...(thamSo('toc-say') ? ['-r', thamSo('toc-say')] : []), '-o', `${f}.aiff`, m.t]);
      execFileSync('ffmpeg', ['-nostdin', '-loglevel', 'error', '-y', '-i', `${f}.aiff`, '-ac', '1', '-ar', '24000', f]);
    }
    mau.push({ id, cau: c.i, t: m.t, doc: m.t, nghi: m.nghi });
    tot[id] = { file: f, diem: 1, nghe: m.t, giay: 0 };
    lan[id] = 1;
  });
}
const video = path.resolve(thamSo('video'));
const tongDai = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]).toString().trim());
const job = { id: 'thu-cuc-bo', url: null, tep: null, tenVideo: thamSo('ten', 'thu'), lang: goc.lang, goc: Number(thamSo('goc', '0.15')), nhip: 'cho-giong', nhacNen: { loai: 'goc', amLuong: 0.7 }, banRa: 'ca-hai' };
const ra = await tram._chiDeThu.buocTron(LAM, job, { job }, video, path.resolve(thamSo('nen')), path.resolve(thamSo('giong-goc')), coLoi, { mau, tot, lan }, tongDai, goc.lang, job.tenVideo);
writeFileSync(path.join(LAM, 'ket-qua.json'), JSON.stringify(ra, null, 1));
console.log(JSON.stringify(ra.tep, null, 1));
