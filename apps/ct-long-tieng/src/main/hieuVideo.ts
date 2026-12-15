/**
 * L1 — lập CHỈ MỤC HIỂU VIDEO cho một mục thư viện (đo thô ở main; phần thuần / schema ở `shared/hieuVideo.ts`).
 *
 * Mọi thứ chạy TRÊN MÁY, miễn phí: ffmpeg (điểm đổi cảnh, tiếng), Apple Vision qua `ctlt-tach-nguoi --hieu / --luoi`
 * (mặt, người, nhãn, OCR, vùng nổi bật, contact sheet), bắt nhịp JS, Whisper mlx (chỉ khi đã cài — đi qua `taoPhuDe`,
 * model của trình quản lý model, sha256 ghim). Kết quả: `<mục>/hieu-video.json` + `<mục>/hieu-video.jpg`, bộ đệm theo
 * vân tay tệp nguồn + phiên bản bộ phân tích (`conHan`); lời đổi (chạy lại phụ đề) ⇒ chỉ tính lại phần lời + highlight.
 *
 * Chạy nền (một chỉ mục một lúc), tiến độ ở danh sách việc AI (`loai: 'hieu'`), tiến trình con bọc `theoMuc` ⇒ đổi dự
 * án là dừng (CHEO), `kiemHuy` chặn bước ghi.
 */
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  BO_PHAN_TICH_HIEU, catCanh, caoDoKhung, conHan, docDiemCanh, duDoanHighlight, gopCanh, phanTichAm, phanTichLoi, sangDb, SCHEMA_HIEU,
  TEP_HIEU, TEP_LUOI_HIEU, mmss, type ChiMucVideo, type KhungVision,
} from '../shared/hieuVideo';
import { rmsKhung, vungAm } from '../shared/locLoiBia';
import { docSrt } from '../shared/srt';
import { TEN_VIEC_HUY } from '../shared/huyMuc';
import type { ViecAi } from '../shared/congCu';
import { daCai, datViec } from './congCuAi';
import { doTep, layFfmpeg } from './doVideo';
import { cauDung, kiemHuy, theoMuc } from './huyTheoMuc';
import { nhipCuaTep } from './nhip';
import { taoPhuDe } from './phuDeTuDong';
import { layTachNguoi } from './tachNguoi';
import { docMocTu, docPhuDe, duongDanMuc, tepVideoCua } from './thuVien';

const KHUNG = 0.03;
const TRAN_GIAY = 3 * 3600;

/** Vân tay tệp: sha256(kích thước + 4 MB đầu + 4 MB giữa + 4 MB cuối) — nhanh với tệp nhiều GB, đổi nội dung là đổi. */
export async function vanTayTep(p: string): Promise<string> {
  const st = await fsp.stat(p);
  const h = crypto.createHash('sha256').update(String(st.size));
  const fd = await fsp.open(p, 'r');
  try {
    const M = 4 << 20;
    for (const vt of [0, Math.max(0, Math.floor(st.size / 2) - M / 2), Math.max(0, st.size - M)]) {
      const b = Buffer.alloc(Math.min(M, st.size));
      const { bytesRead } = await fd.read(b, 0, b.length, vt);
      h.update(b.subarray(0, bytesRead));
    }
  } finally { await fd.close(); }
  return h.digest('hex').slice(0, 32);
}

function chay(bin: string, args: string[], o: { vao?: NodeJS.ReadableStream; ra?: (c: Buffer) => void } = {}): Promise<{ ma: number | null; loi: string }> {
  return new Promise((res) => {
    const p = theoMuc(spawn(bin, args, { stdio: [o.vao ? 'pipe' : 'ignore', 'pipe', 'pipe'], windowsHide: true }));
    let loi = '';
    p.stderr?.on('data', (c: Buffer) => { loi = (loi + c.toString()).slice(-3000); });
    p.stdout?.on('data', (c: Buffer) => o.ra?.(c));
    if (o.vao && p.stdin) { o.vao.pipe(p.stdin); p.stdin.on('error', () => undefined); }
    p.on('close', (ma) => res({ ma, loi }));
    p.on('error', (e) => res({ ma: -1, loi: e.message }));
  });
}

/** Tiếng mono 16 kHz f32 của tệp (≤ 3 giờ) — null nếu không có tiếng. */
async function docTieng(ff: string, p: string, tam: string): Promise<Float32Array | null> {
  const raw = path.join(tam, 'am.f32');
  const r = await chay(ff, ['-hide_banner', '-nostdin', '-y', '-v', 'error', '-i', p, '-vn', '-ac', '1', '-ar', '16000', '-t', String(TRAN_GIAY), '-f', 'f32le', raw]);
  if (r.ma !== 0 || !fs.existsSync(raw)) return null;
  const b = await fsp.readFile(raw);
  await fsp.rm(raw, { force: true });
  if (b.length < 16000 * 4 * 0.2) return null;
  return new Float32Array(b.buffer, b.byteOffset, Math.floor(b.length / 4));
}

/** Cao độ từng khung 30 ms (chỉ khung đủ to), tính trên bản hạ mẫu 8 kHz cho nhanh. */
function caoDoTungKhung(am: Float32Array, db: Float32Array, nguong: number): Array<number | null> {
  const n8 = Math.floor(am.length / 2);
  const a8 = new Float32Array(n8);
  for (let i = 0; i < n8; i += 1) a8[i] = (am[2 * i] + am[2 * i + 1]) / 2;
  const w = Math.round(8000 * KHUNG);
  const ra: Array<number | null> = new Array(db.length).fill(null);
  for (let k = 0; k < db.length; k += 1) if (db[k] > nguong) ra[k] = caoDoKhung(a8, 8000, k * w, w * 2 > n8 - k * w ? w : w * 2);
  return ra;
}

/** Điểm đổi khung (scene score 0..1) mỗi khung ở 10 fps. */
async function diemCanh(ff: string, p: string): Promise<Array<{ t: number; s: number }>> {
  let van = '';
  const r = await chay(ff, ['-hide_banner', '-nostdin', '-v', 'error', '-hwaccel', 'videotoolbox', '-i', p, '-an', '-t', String(TRAN_GIAY),
    '-vf', "fps=10,scale=320:-2,select='gte(scene,0)',metadata=mode=print:file=-", '-f', 'null', '-'], { ra: (c) => { van += c.toString(); } });
  if (r.ma !== 0 && !van) throw new Error(`Không đo được đổi cảnh: ${r.loi.trim().split('\n').slice(-1)[0] ?? ''}`);
  return docDiemCanh(van);
}

/** Vision mỗi `buoc` giây (cạnh dài 960 px cho OCR đọc được chữ nhỏ). */
async function visionTungKhung(ff: string, vis: string, p: string, rong: number, cao: number, buoc: number, bao: (soKhung: number) => void): Promise<KhungVision[]> {
  const s = 960 / Math.max(rong, cao, 1);
  const w = Math.max(16, Math.round((rong * s) / 2) * 2);
  const h = Math.max(16, Math.round((cao * s) / 2) * 2);
  const giaiMa = theoMuc(spawn(ff, ['-hide_banner', '-nostdin', '-v', 'error', '-i', p, '-an', '-t', String(TRAN_GIAY), '-vf', `fps=1/${buoc},scale=${w}:${h}`, '-f', 'rawvideo', '-pix_fmt', 'bgra', '-'], { stdio: ['ignore', 'pipe', 'ignore'] }));
  const ra: KhungVision[] = [];
  let du = '';
  let docDuoc = 0;
  const r = await chay(vis, ['--hieu', String(w), String(h)], {
    vao: giaiMa.stdout,
    ra: (c) => {
      du += c.toString();
      let i: number;
      while ((i = du.indexOf('\n')) >= 0) {
        const d = du.slice(0, i);
        du = du.slice(i + 1);
        let o: Omit<KhungVision, 't'> = {};
        try { o = JSON.parse(d) as Omit<KhungVision, 't'>; docDuoc += 1; } catch { /* khung lỗi ⇒ rỗng */ }
        ra.push({ ...o, t: Math.round(ra.length * buoc * 100) / 100 });
        bao(ra.length);
      }
    },
  });
  if (r.ma !== 0 && !ra.length) throw new Error(cauDung(TEN_VIEC_HUY.hieu) ?? `Apple Vision không chạy được (${r.loi.trim().split('\n').slice(-1)[0] ?? `mã ${r.ma}`}).`);
  // Công cụ Vision dựng trước L1 không biết `--hieu` (rơi vào chế độ bám mặt, in "x y w h") ⇒ báo rõ thay vì cảnh rỗng.
  if (ra.length && !docDuoc) throw new Error('Công cụ Apple Vision (ctlt-tach-nguoi) là bản cũ chưa có chế độ hiểu khung — dựng lại: node scripts/dung-native.mjs (bản cài: cài bản app mới).');
  return ra;
}

/** Contact sheet: các khung `ts` xếp lưới, nhãn "#cảnh m:ss" — ghi JPEG `ra`. */
async function veLuoi(ff: string, vis: string, p: string, rong: number, cao: number, ts: Array<{ t: number; nhan: string }>, ra: string): Promise<boolean> {
  const doc = cao > rong;
  const w = doc ? 180 : 320;
  const h = Math.max(16, Math.round((w * cao) / Math.max(1, rong) / 2) * 2);
  const cot = doc ? Math.min(8, ts.length) : Math.min(ts.length <= 12 ? 4 : 6, ts.length);
  const { PassThrough } = await import('node:stream');
  const ong = new PassThrough();
  const viec = chay(vis, ['--luoi', String(w), String(h), String(cot), ra, ...ts.map((x) => x.nhan)], { vao: ong });
  for (const x of ts) {
    const bufs: Buffer[] = [];
    await chay(ff, ['-hide_banner', '-nostdin', '-v', 'error', '-ss', String(x.t), '-i', p, '-frames:v', '1', '-vf', `scale=${w}:${h}`, '-f', 'rawvideo', '-pix_fmt', 'bgra', '-'], { ra: (c) => bufs.push(c) });
    const b = Buffer.concat(bufs);
    ong.write(b.length === w * h * 4 ? b : Buffer.alloc(w * h * 4));
  }
  ong.end();
  const r = await viec;
  return r.ma === 0 && fs.existsSync(ra);
}

async function docChiMuc(thuMuc: string): Promise<ChiMucVideo | null> {
  try { return JSON.parse(await fsp.readFile(path.join(thuMuc, TEP_HIEU), 'utf8')) as ChiMucVideo; } catch { return null; }
}

/** Lời sẵn có của mục: mốc từ (.tu.json) + câu (.srt). */
async function docLoi(goc: string, mucId: string): Promise<{ tu: Array<{ a: number; b: number; w: string }>; cau: Array<{ a: number; b: number; chu: string }> | null; khoa: string }> {
  const tu = (await docMocTu(goc, mucId)) ?? [];
  const srt = (await docPhuDe(goc, mucId, 'vi')) ?? (await docPhuDe(goc, mucId, 'goc'));
  const cau = srt ? docSrt(srt).map((c) => ({ a: c.batDau, b: c.ketThuc, chu: c.chu })) : null;
  const khoa = crypto.createHash('sha1').update(JSON.stringify(tu)).update(srt ?? '').digest('hex').slice(0, 16);
  return { tu, cau, khoa };
}

// ── Hàng: một chỉ mục một lúc ──
let hang: Promise<unknown> = Promise.resolve();
const dangLam = new Map<string, Promise<ChiMucVideo>>();
const tienDo = new Map<string, ViecAi>();

export interface TuyChonHieu { chepLoi?: boolean; lamLai?: boolean }

/** Chỉ mục còn hạn của mục (không tính lại). */
export async function chiMucCo(goc: string, mucId: string): Promise<{ cm: ChiMucVideo | null; conHan: boolean; dang: ViecAi | null }> {
  const thuMuc = duongDanMuc(goc, mucId);
  const p = await tepVideoCua(goc, mucId, 'vi') ?? await tepVideoCua(goc, mucId, 'viGoc');
  const v = tienDo.get(mucId) ?? null;
  const dang = v && (v.giai === 'chay' || v.giai === 'cho') ? v : null;
  if (!thuMuc || !p) return { cm: null, conHan: false, dang };
  const cm = await docChiMuc(thuMuc);
  if (!cm) return { cm: null, conHan: false, dang };
  const ok = conHan(cm, await vanTayTep(p)) && cm.khoaLoi === (await docLoi(goc, mucId)).khoa;
  return { cm, conHan: ok, dang };
}

/** Lập (hoặc lấy từ bộ đệm) chỉ mục hiểu video của mục. Gọi trùng khi đang chạy ⇒ chờ chung một việc. */
export function lapChiMuc(goc: string, mucId: string, o: TuyChonHieu = {}): Promise<ChiMucVideo> {
  const cu = dangLam.get(mucId);
  if (cu) return cu;
  const viec = (async () => {
    const thuMuc = duongDanMuc(goc, mucId);
    const p = await tepVideoCua(goc, mucId, 'vi') ?? await tepVideoCua(goc, mucId, 'viGoc');
    if (!thuMuc || !p) throw new Error('Không tìm thấy tệp video của mục.');
    const v: ViecAi = { id: `hieu-${mucId}`, loai: 'hieu', ten: `Hiểu video — ${mucId.replace(/^\d{4}-\d{2}-\d{2} /, '')}`, phanTram: 0, giai: 'cho', mucId };
    const dat = (x: Partial<ViecAi>) => { Object.assign(v, x); tienDo.set(mucId, { ...v }); datViec({ ...v }); };
    dat({});
    try {
      const vanTay = await vanTayTep(p);
      let loi = await docLoi(goc, mucId);
      const cu0 = o.lamLai ? null : await docChiMuc(thuMuc);
      if (cu0 && conHan(cu0, vanTay) && cu0.khoaLoi === loi.khoa) { dat({ giai: 'xong', phanTram: 100, chiTiet: 'Đã có chỉ mục (bộ đệm).' }); return cu0; }
      // Chép lời trước (Whisper đi hàng việc nặng chung — không chạy lồng trong hàng của chỉ mục, tránh tự chờ mình).
      const ghiChu: string[] = [];
      let nguonLoi: 'tu.json' | 'whisper' | null = loi.tu.length || loi.cau?.length ? 'tu.json' : null;
      if (!nguonLoi) {
        if (o.chepLoi === false) ghiChu.push('Chưa chép lời (gọi hieu_video với chepLoi: true, hoặc tao_phu_de).');
        else if (!(await daCai('phu-de'))) ghiChu.push('Chưa cài Whisper (Cài đặt › Model AI) ⇒ chưa có lời; phần hình + âm vẫn đủ.');
        else {
          dat({ giai: 'chay', phanTram: 2, chiTiet: 'Chép lời bằng Whisper (trên máy)…' });
          const xong = await new Promise<boolean>((res) => {
            void taoPhuDe(p, mucId, 'auto', (ok) => res(ok !== false)).then((r) => { if (!r.ok) { ghiChu.push(r.loi ?? 'Whisper không chạy được.'); res(false); } });
          });
          if (xong) { loi = await docLoi(goc, mucId); nguonLoi = loi.tu.length ? 'whisper' : null; }
        }
      }
      const cho = hang;
      let mo!: () => void;
      hang = new Promise<void>((r) => { mo = r; });
      try {
        await cho;
        return await tinh(goc, mucId, thuMuc, p, vanTay, loi, nguonLoi, ghiChu, cu0, dat);
      } finally { mo(); }
    } catch (e) {
      const dung = cauDung(TEN_VIEC_HUY.hieu);
      dat(dung ? { giai: 'dung', chiTiet: dung } : { giai: 'loi', loi: (e as Error).message });
      throw e;
    }
  })();
  dangLam.set(mucId, viec);
  void viec.catch(() => undefined).finally(() => dangLam.delete(mucId));
  return viec;
}

async function tinh(
  goc: string, mucId: string, thuMuc: string, p: string, vanTay: string, loi: Awaited<ReturnType<typeof docLoi>>, nguonLoi: 'tu.json' | 'whisper' | null,
  ghiChu: string[], cu0: ChiMucVideo | null, dat: (x: Partial<ViecAi>) => void,
): Promise<ChiMucVideo> {
  const doMat: Record<string, number> = {};
  const bam = <T>(ten: string, f: () => Promise<T>) => { const t0 = Date.now(); return f().finally(() => { doMat[ten] = Math.round((Date.now() - t0) / 100) / 10; }); };
  const ff = await layFfmpeg();
  if (!ff) throw new Error('Không tìm thấy ffmpeg.');
  const dt = await doTep(p);
  const tong = Math.min(TRAN_GIAY, dt.thoiLuong ?? 0);
  if (!(tong > 0)) throw new Error('Không đọc được thời lượng video.');
  const tam = await fsp.mkdtemp(path.join(os.tmpdir(), 'ctlt-hieu-'));
  try {
    // Phần hình chỉ phụ thuộc tệp ⇒ tái dùng khi chỉ có lời đổi.
    const taiDung = cu0 && conHan(cu0, vanTay) ? cu0 : null;
    dat({ giai: 'chay', phanTram: 5, chiTiet: 'Nghe tiếng (âm lượng, cao độ, lặng, nhạc)…' });
    const am = await bam('tieng', () => docTieng(ff, p, tam));
    const rms = am ? rmsKhung(am, 16000, KHUNG) : new Float64Array(0);
    const db = sangDb(rms);
    const vad = vungAm(rms, { khung: KHUNG });
    const f0 = am ? caoDoTungKhung(am, db, vad.nguongDb) : [];
    const giayNhac = vad.vung.filter((x) => x.loai === 'nhac').reduce((s, x) => s + x.b - x.a, 0);
    let nhip: { bpm: number | null; soNhip: number } | null = null;
    if (am && giayNhac >= 5) {
      try { const n = await bam('nhip', () => nhipCuaTep(p)); nhip = { bpm: n.bpm, soNhip: n.beat.length }; } catch { nhip = null; }
    }
    const loiHieu = phanTichLoi(loi.tu, loi.cau, db, f0, KHUNG, { nguon: nguonLoi, ngonNgu: null, ghiChu });
    const amHieu = phanTichAm(vad.vung, db, KHUNG, loi.tu, nhip, loiHieu.cau.map((c) => ({ a: c.a, chu: c.chu })));
    let canh = taiDung?.canh ?? null;
    let luoi = taiDung?.luoi ?? null;
    if (!canh) {
      // Đổi cảnh (giải mã 10 fps) và Vision (1 khung / bước) chạy SONG SONG — hai tiến trình, hai nhân; đo 16/12 giảm ~40%.
      const vis = await layTachNguoi();
      const coVis = !!(vis.p && dt.rong && dt.cao);
      const buoc = Math.max(1, Math.ceil((tong / 240) * 2) / 2);
      const tongKhung = Math.ceil(tong / buoc);
      if (coVis) dat({ phanTram: 25, chiTiet: `Dò đổi cảnh + Apple Vision: mặt, người, chữ, nhãn (${tongKhung} khung)…` });
      const [diem, khung] = await Promise.all([
        bam('canh', () => diemCanh(ff, p)),
        coVis ? bam('vision', () => visionTungKhung(ff, vis.p!, p, dt.rong!, dt.cao!, buoc, (n) => {
          if (n % 10 === 0) dat({ phanTram: 25 + Math.min(60, (60 * n) / tongKhung), chiTiet: `Apple Vision: ${n}/${tongKhung} khung…` });
        })) : Promise.resolve([] as KhungVision[]),
      ]);
      if (!coVis) ghiChu.push(`Không có Apple Vision (${vis.loi ?? 'thiếu kích thước khung'}) ⇒ cảnh chỉ có đổi cảnh + chuyển động.`);
      const thoCanh = catCanh(diem, tong);
      canh = gopCanh(thoCanh, khung);
      // Contact sheet: khung đại diện mỗi cảnh (≤ 24, rải đều), bù khung rải đều cho đủ 12 khi ít cảnh.
      if (vis.p && dt.rong && dt.cao) {
        dat({ phanTram: 88, chiTiet: 'Dựng contact sheet…' });
        const chon = canh.length > 24 ? canh.filter((_, i) => i % Math.ceil(canh!.length / 24) === 0) : canh;
        const ts = chon.map((c) => ({ t: c.tDaiDien, nhan: `#${c.i} ${mmss(c.tDaiDien)}` }));
        for (let k = 0; ts.length < Math.min(12, Math.floor(tong / 2)) && k < 12; k += 1) {
          const t = Math.round(((k + 0.5) * tong) / 12 * 10) / 10;
          if (ts.every((x) => Math.abs(x.t - t) > tong / 24)) {
            const c = canh.find((x) => t >= x.a && t < x.b);
            ts.push({ t, nhan: `#${c?.i ?? '?'} ${mmss(t)}` });
          }
        }
        ts.sort((x, y) => x.t - y.t);
        const tamAnh = path.join(tam, TEP_LUOI_HIEU);
        if (await bam('luoi', () => veLuoi(ff, vis.p!, p, dt.rong!, dt.cao!, ts, tamAnh))) {
          kiemHuy(TEN_VIEC_HUY.hieu);
          await fsp.copyFile(tamAnh, path.join(thuMuc, TEP_LUOI_HIEU));
          luoi = { tep: TEP_LUOI_HIEU, o: ts.map((x) => x.t) };
        }
      }
    }
    const cm: ChiMucVideo = {
      schema: SCHEMA_HIEU, boPhanTich: BO_PHAN_TICH_HIEU, tao: new Date().toISOString(), vanTay, khoaLoi: loi.khoa,
      tep: path.basename(p), thoiLuong: Math.round(tong * 100) / 100, rong: dt.rong, cao: dt.cao,
      loi: loiHieu, canh, am: amHieu, highlight: duDoanHighlight(loiHieu, canh, amHieu), luoi,
      doMat: { ...(taiDung?.doMat ?? {}), ...doMat },
    };
    kiemHuy(TEN_VIEC_HUY.hieu);
    const tmp = path.join(thuMuc, `${TEP_HIEU}.tam`);
    await fsp.writeFile(tmp, JSON.stringify(cm));
    await fsp.rename(tmp, path.join(thuMuc, TEP_HIEU));
    dat({ giai: 'xong', phanTram: 100, chiTiet: `${canh.length} cảnh, ${loiHieu.cau.length} câu, ${cm.highlight.length} highlight.` });
    void goc; void mucId;
    return cm;
  } finally {
    await fsp.rm(tam, { recursive: true, force: true }).catch(() => undefined);
  }
}

/** Ảnh contact sheet dạng data URL (cho công cụ MCP trả ảnh). */
export async function anhLuoi(goc: string, mucId: string): Promise<string | null> {
  const thuMuc = duongDanMuc(goc, mucId);
  if (!thuMuc) return null;
  try { return `data:image/jpeg;base64,${(await fsp.readFile(path.join(thuMuc, TEP_LUOI_HIEU))).toString('base64')}`; } catch { return null; }
}
