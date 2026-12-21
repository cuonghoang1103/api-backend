#!/usr/bin/env node
/**
 * CHỈ ĐỌC — quét thời lượng video của mọi khoá CÔNG KHAI qua API công khai, liệt kê bài bất thường (22/12/2026).
 *
 *   node scripts/quet-thoi-luong-bai.mjs --ra bang.md [--goc https://cuongthai.com] [--nghi 1200] [--ffprobe 30] [--dem quet.json]
 *
 * Không đăng nhập, không ghi gì lên máy chủ: 1 lượt `GET /courses/<slug>?gon=1` mỗi khoá, TUẦN TỰ, nghỉ giữa các lượt.
 * `--dem` = tệp nhớ tạm: chạy lại thì khoá đã quét không bị hỏi lại.
 * Ba nhóm: (A) dài quá NGUONG_DAI; (B) cột 0 giây mà có video; (C) cột lệch thời lượng THẬT của track mặc định, đo bằng
 * ffprobe trên URL phát mà khách cũng nhận được (tối đa `--ffprobe` bài, bài dài nhất trước).
 */
import { execFile } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { promisify } from 'node:util';

const chay = promisify(execFile);
const doi = (ten, mac) => { const i = process.argv.indexOf(`--${ten}`); return i > 0 ? process.argv[i + 1] : mac; };
const GOC = doi('goc', 'https://cuongthai.com').replace(/\/$/, '');
const NGHI = Number(doi('nghi', 1200));
const TOI_DA_PROBE = Number(doi('ffprobe', 30));
const RA = doi('ra', '');
const DEM = doi('dem', '');
const NGUONG_DAI = 2 * 3600;

const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
async function lay(duong) {
  for (let lan = 1; ; lan++) {
    try {
      const r = await fetch(`${GOC}/api/v1${duong}`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(60_000) });
      if (r.ok) return await r.json();
      if (r.status !== 429 && r.status < 500) return { loi: r.status };
      if (lan >= 3) return { loi: r.status };
    } catch (e) { if (lan >= 3) return { loi: String(e?.message ?? e) }; }
    await ngu(NGHI * 5 * lan);
  }
}
const gio = (s) => { const t = Math.round(s); const h = Math.floor(t / 3600); const m = Math.floor((t % 3600) / 60); return `${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${String(t % 60).padStart(2, '0')}`; };
const ten = (x) => String(x ?? '').split('|||').pop().replace(/\|/g, '/').trim();

async function danhSachSlug() {
  const ra = new Set();
  for (const academy of ['', '&academy=1']) {
    for (let trang = 1; ; trang++) {
      const d = await lay(`/courses?gon=1&size=50&page=${trang}${academy}`);
      if (d.loi) throw new Error(`danh sách khoá: ${d.loi}`);
      for (const k of d.data ?? []) ra.add(k.slug);
      await ngu(NGHI);
      if (trang >= (d.pagination?.totalPages ?? 1)) break;
    }
  }
  return [...ra];
}

const nho = DEM && existsSync(DEM) ? JSON.parse(readFileSync(DEM, 'utf8')) : { slug: null, khoa: {}, do: {} };
const luu = () => { if (DEM) writeFileSync(DEM, JSON.stringify(nho)); };
nho.slug ??= await danhSachSlug();
luu();
for (const slug of nho.slug) {
  if (nho.khoa[slug]) continue;
  const d = await lay(`/courses/${encodeURIComponent(slug)}?gon=1`);
  nho.khoa[slug] = d.loi ? { loi: d.loi } : {
    id: d.data.id, isPublished: d.data.isPublished, status: d.data.status, accessType: d.data.accessType,
    bai: (d.data.sections ?? []).flatMap((s) => (s.lessons ?? []).map((l) => ({
      id: l.id, slug: l.slug, ten: ten(l.title), loai: l.lessonType, giay: l.videoDurationSeconds || 0, hocThu: l.isFreePreview,
      mac: l.defaultVideoTrack ?? null, track: (l.videoTracks ?? []).map((t) => ({ t: t.track, u: t.url ?? null })), soBaiTap: (l.assignments ?? []).length,
    }))),
  };
  luu();
  process.stderr.write('.');
  await ngu(NGHI);
}

const tatCa = Object.entries(nho.khoa).flatMap(([slug, k]) => (k.bai ?? []).map((b) => ({ khoa: slug, courseId: k.id, ...b })));
const coVideo = tatCa.filter((b) => b.track.length > 0);
const dai = coVideo.filter((b) => b.giay > NGUONG_DAI).sort((a, b) => b.giay - a.giay);
const khong = coVideo.filter((b) => b.giay === 0);
// Nghi lệch: phát mặc định là video riêng (VI/EN) mà bài còn có video YouTube ⇒ số trong cột rất có thể của YouTube.
const nghi = coVideo.filter((b) => b.giay > 0 && b.mac !== 'YT' && b.track.some((t) => t.t !== 'YT')).sort((a, b) => b.giay - a.giay);

const canDo = nghi.slice(0, TOI_DA_PROBE);
for (const b of canDo) {
  if (nho.do[b.id] !== undefined) continue;
  const d = await lay(`/courses/${b.courseId}/lessons/${b.id}`);
  const tr = d.data?.videoTracks?.find((t) => t.track === (d.data.defaultVideoTrack ?? b.mac));
  let giay = null;
  if (tr?.url && !/youtu/.test(tr.url)) {
    try {
      const { stdout } = await chay('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', tr.url], { timeout: 60_000 });
      giay = Math.round(Number(stdout.trim())) || null;
    } catch { /* không đọc được ⇒ ghi null; không in URL ký sẵn ra log */ }
  }
  nho.do[b.id] = giay;
  luu();
  await ngu(NGHI);
}

const loi = Object.entries(nho.khoa).filter(([, k]) => k.loi);
const theoKhoa = (ds) => Object.entries(ds.reduce((o, b) => ({ ...o, [b.khoa]: (o[b.khoa] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
const daDo = canDo.filter((b) => nho.do[b.id]);
const lech = daDo.filter((b) => Math.abs(nho.do[b.id] - b.giay) > Math.max(10, nho.do[b.id] * 0.05));
const md = [
  '# Thời lượng bài bất thường', '',
  `Quét ${new Date().toISOString().slice(0, 16)}Z từ ${GOC} bằng API công khai (chỉ đọc).`, '',
  `- Khoá quét: ${nho.slug.length} (lỗi ${loi.length}) · bài: ${tatCa.length} · bài có video: ${coVideo.length}`,
  `- A. Dài hơn ${NGUONG_DAI / 3600} giờ: **${dai.length}**`,
  `- B. Có video mà cột = 0 giây: **${khong.length}**`,
  `- C. Nghi lệch (phát mặc định là video riêng, cột > 0): **${nghi.length}**; đã đo ${daDo.length}/${canDo.length}, lệch thật **${lech.length}**`, '',
  `## A. Bài dài hơn ${NGUONG_DAI / 3600} giờ`, '', '| Khoá | ID | Bài | Cột | Mặc định | Track |', '|---|---|---|---|---|---|',
  ...dai.map((b) => `| ${b.khoa} | ${b.id} | ${b.ten} | ${b.giay} (${gio(b.giay)}) | ${b.mac} | ${b.track.map((t) => t.t).join('+')} |`), '',
  '## C. Cột so với thời lượng thật của track mặc định (ffprobe)', '', '| Khoá | ID | Bài | Cột | Thật | Track | Kết luận |', '|---|---|---|---|---|---|---|',
  ...canDo.map((b) => { const t = nho.do[b.id]; return `| ${b.khoa} | ${b.id} | ${b.ten} | ${b.giay} (${gio(b.giay)}) | ${t ? `${t} (${gio(t)})` : 'không đọc được'} | ${b.track.map((x) => x.t).join('+')} | ${!t ? '?' : lech.includes(b) ? 'LỆCH' : 'khớp'} |`; }), '',
  '### Các bài nghi lệch chưa đo (theo khoá)', '', '| Khoá | Số bài |', '|---|---|', ...theoKhoa(nghi.filter((b) => !canDo.includes(b))).map(([k, n]) => `| ${k} | ${n} |`), '',
  '## B. Có video mà 0 giây (theo khoá)', '', '| Khoá | Số bài |', '|---|---|', ...theoKhoa(khong).map(([k, n]) => `| ${k} | ${n} |`), '',
  ...(loi.length ? ['## Khoá không đọc được', '', ...loi.map(([k, v]) => `- ${k}: ${v.loi}`), ''] : []),
].join('\n');
if (RA) writeFileSync(RA, md); else process.stdout.write(md);
process.stderr.write(`\nxong: dài ${dai.length} · 0 giây ${khong.length} · nghi lệch ${nghi.length} · đo ${daDo.length}, lệch ${lech.length}\n`);
