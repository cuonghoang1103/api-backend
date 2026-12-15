/**
 * L2 — HỌC THEO MẪU, phía main: đo một video / ảnh / link tham khảo TRÊN MÁY (miễn phí) ⇒ preset "phong cách"
 * (`shared/phongCach.ts`), lưu ở `<userData>/phong-cach.json` (cạnh `cong-thuc.json`).
 *
 * Đo: ffmpeg (điểm đổi khung + độ sáng 10 fps; tiếng mono 16 kHz) · Apple Vision `ctlt-tach-nguoi --hieu` (hộp chữ OCR)
 * · thống kê Lab + kiểu chữ trên chính khung đã giải mã · bắt nhịp JS (`nhipCuaTep`) · lời/tốc độ nói từ chỉ mục L1 nếu
 * mẫu là mục thư viện đã lập chỉ mục. Hàm gom số đo là của L1 (`catCanh`, `vungAm`, `rmsKhung`, `sangDb`).
 *
 * KHÔNG GIỮ NỘI DUNG MẪU: khung hình chỉ nằm trong RAM lúc đo; chữ OCR biến ngay thành số (số từ, tỉ lệ hoa, băm 8 ký tự
 * để biết chữ có đổi); link tải về thư mục tạm và XOÁ sau khi đo. Preset chỉ có số đo.
 */
import { app } from 'electron';
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  chuanHoaPhongCach, docGoiPhongCach, doKhung, doKieuChu, phongCachTuMoTa, SCHEMA_PHONG_CACH, taoGoiPhongCach, taoPhongCach, TEP_PHONG_CACH,
  tenKhongTrung, timPhongCach, TRAN_PRESET, type DiemDoi, type DongChuDo, type DoThoPhongCach, type Hop4, type KhungDoPC, type PhongCach,
} from '../shared/phongCach';
import { rmsKhung, vungAm } from '../shared/locLoiBia';
import { sangDb } from '../shared/hieuVideo';
import { doTep, layFfmpeg } from './doVideo';
import { nhipCuaTep } from './nhip';
import { layTachNguoi } from './tachNguoi';
import { chiMucCo } from './hieuVideo';
import { duongDanMuc, tepVideoCua } from './thuVien';
import { taiBangYtDlp } from './ytdlp';

const tep = (): string => path.join(app.getPath('userData'), TEP_PHONG_CACH);
const DUOI_VIDEO = /\.(mp4|mov|m4v|mkv|webm|avi|mts|m2ts|3gp)$/i;
const DUOI_ANH = /\.(png|jpe?g|webp|heic|bmp|tiff?)$/i;
const TRAN_GIAY = 20 * 60;
/** Số ảnh mẫu tối đa một lần học (mỗi ảnh một khung đo). */
export const TRAN_ANH = 8;
/** "~/…" (người dùng hay gõ) ⇒ đường dẫn tuyệt đối trong thư mục nhà. */
export const moRongNha = (p: string, nha: string = os.homedir()): string => (/^~(?=\/|$)/.test(p) ? path.join(nha, p.slice(1)) : p);
const KHUNG_AM = 0.03;
/**
 * Lời kêu gọi (đối chiếu xong là bỏ chữ — chỉ giữ cờ có/không). Chỉ CỤM từ: một chữ "SHARE" / "LIKE" của phụ đề nảy
 * từng từ không phải lời kêu gọi (đo 16/12: "TikTok thử" bị nhận nhầm vì chữ phụ đề "SHARE").
 */
export const CTA = /\b(follow (me|us|for|now)|subscribe|like and subscribe|link in (bio|description)|comment (below|down))\b|theo dõi (kênh|mình|ngay)|đăng ký|đăng kí|thả tim|bình luận (bên dưới|ngay)|nhấn chuông|ủng hộ kênh|chia sẻ video/i;

async function ghiNguyenTu(p: string, s: string): Promise<void> {
  await fsp.mkdir(path.dirname(p), { recursive: true });
  const tam = `${p}.tam`;
  await fsp.writeFile(tam, s, 'utf8');
  await fsp.rename(tam, p);
}

/** Tên preset mặc định từ mô tả: "Mô tả · <đầu câu>", ≤ 60 ký tự, cắt ở ranh giới từ + "…". */
export function tenTuMoTa(moTa: string): string {
  const day = `Mô tả · ${moTa.replace(/\s+/g, ' ').trim()}`;
  if (day.length <= 60) return day;
  const cat = day.slice(0, 59);
  const k = cat.lastIndexOf(' ');
  return `${(k > 20 ? cat.slice(0, k) : cat).replace(/[\s,.;:·-]+$/u, '')}…`;
}

export async function docPhongCach(): Promise<{ ds: PhongCach[]; tep: string; canhBao?: string }> {
  let tho: string;
  try { tho = await fsp.readFile(tep(), 'utf8'); } catch { return { ds: [], tep: tep() }; }
  const r = docGoiPhongCach(tho);
  return r.ok ? { ds: r.ds, tep: tep() } : { ds: [], tep: tep(), canhBao: `${tep()}: ${r.loi} (tệp giữ nguyên tới lần lưu sau)` };
}

async function ghiDs(ds: PhongCach[]): Promise<void> {
  await ghiNguyenTu(tep(), `${JSON.stringify(taoGoiPhongCach(ds), null, 2)}\n`);
}

/** Thêm / thay (cùng id) một preset. */
export async function luuPhongCach(v: unknown): Promise<PhongCach> {
  const pc = chuanHoaPhongCach(v);
  if (!pc) throw new Error(`Preset không hợp lệ (cần schema ${SCHEMA_PHONG_CACH}).`);
  const { ds } = await docPhongCach();
  pc.ten = tenKhongTrung(pc.ten, ds, pc.id);
  const moi = [pc, ...ds.filter((x) => x.id !== pc.id)].slice(0, TRAN_PRESET);
  await ghiDs(moi);
  return pc;
}

export async function suaPhongCach(hanhDong: unknown, khoa: unknown, ten: unknown): Promise<{ ok: boolean; loi?: string; pc?: PhongCach }> {
  if (typeof khoa !== 'string' || !khoa.trim()) return { ok: false, loi: 'Thiếu id / tên preset.' };
  const { ds, canhBao } = await docPhongCach();
  if (canhBao) return { ok: false, loi: canhBao };
  const pc = timPhongCach(ds, khoa);
  if (!pc) return { ok: false, loi: `Không có preset "${khoa}".` };
  if (hanhDong === 'xoa') { await ghiDs(ds.filter((x) => x.id !== pc.id)); return { ok: true, pc }; }
  if (hanhDong === 'doi-ten') {
    if (typeof ten !== 'string' || !ten.trim()) return { ok: false, loi: 'Thiếu tên mới.' };
    const moi = chuanHoaPhongCach({ ...pc, ten: tenKhongTrung(ten, ds, pc.id), suaLuc: new Date().toISOString() })!;
    await ghiDs(ds.map((x) => (x.id === pc.id ? moi : x)));
    return { ok: true, pc: moi };
  }
  return { ok: false, loi: `Hành động "${String(hanhDong)}" không có (xoa | doi-ten).` };
}

// ── Đo ────────────────────────────────────────────────────────────────────────

function chayLay(bin: string, args: string[], ra: (c: Buffer) => void): Promise<{ ma: number | null; loi: string }> {
  return new Promise((res) => {
    const p = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    let loi = '';
    p.stderr.on('data', (c: Buffer) => { loi = (loi + c.toString()).slice(-2000); });
    p.stdout.on('data', ra);
    p.on('close', (ma) => res({ ma, loi }));
    p.on('error', (e) => res({ ma: -1, loi: e.message }));
  });
}

/** Điểm đổi khung (scene score) + độ sáng trung bình mỗi khung, 10 fps cạnh 320. */
async function diemDoi(ff: string, p: string): Promise<DiemDoi[]> {
  let van = '';
  await chayLay(ff, ['-hide_banner', '-nostdin', '-v', 'error', '-i', p, '-an', '-t', String(TRAN_GIAY),
    '-vf', "fps=10,scale=320:-2,signalstats,select='gte(scene,0)',metadata=mode=print:file=-", '-f', 'null', '-'], (c) => { van += c.toString(); });
  const ra: DiemDoi[] = [];
  let cur: Partial<DiemDoi> | null = null;
  for (const d of van.split('\n')) {
    const m = /pts_time:([\d.]+)/.exec(d);
    if (m) { if (cur && cur.t !== undefined && cur.s !== undefined) ra.push({ t: cur.t, s: cur.s, y: cur.y ?? 0 }); cur = { t: Number(m[1]) }; continue; }
    if (!cur) continue;
    const s = /lavfi\.scene_score=([\d.]+)/.exec(d);
    if (s) cur.s = Number(s[1]);
    const y = /lavfi\.signalstats\.YAVG=([\d.]+)/.exec(d);
    if (y) cur.y = Number(y[1]);
  }
  if (cur && cur.t !== undefined && cur.s !== undefined) ra.push({ t: cur.t, s: cur.s, y: cur.y ?? 0 });
  return ra;
}

const dongChu = (o: unknown, rgba: Buffer, w: number, h: number): DongChuDo | null => {
  if (!Array.isArray(o) || typeof o[0] !== 'string' || !Array.isArray(o[2]) || o[2].length !== 4) return null;
  const chu = o[0].trim();
  const hop = (o[2] as number[]).map(Number) as Hop4;
  const chuCai = [...chu].filter((c) => /\p{L}/u.test(c));
  const giua = Math.abs(hop[0] + hop[2] / 2 - 0.5) <= 0.15;
  return {
    hop, tin: Number(o[1]) || 0,
    soTu: chu.split(/\s+/).filter(Boolean).length,
    soChuCai: chuCai.length,
    soHoa: chuCai.filter((c) => c !== c.toLowerCase() && c === c.toUpperCase()).length,
    khoa: crypto.createHash('sha1').update(chu.toLowerCase().normalize('NFC')).digest('hex').slice(0, 8),
    // Kiểu chữ chỉ đo ở dòng ứng viên phụ đề (giữa khung) — đỡ tốn CPU.
    kieu: giua ? doKieuChu(rgba, w, h, hop) : null,
  };
};

/**
 * Khung mẫu (≤ 180 khung, cạnh dài 960 cho OCR) — một lần giải mã: màu đo trong JS, cùng khung chuyển BGRA vào Vision;
 * kết quả Vision về theo thứ tự ⇒ đo kiểu chữ trên đúng khung đó rồi BỎ khung (giữ ≤ 4 khung chờ, ffmpeg tạm dừng).
 */
async function doKhungMau(ff: string, vis: string | null, p: string, rong: number, cao: number, tong: number, laAnh: boolean): Promise<KhungDoPC[]> {
  const s = 960 / Math.max(rong, cao, 1);
  const w = Math.max(16, Math.round((rong * s) / 2) * 2);
  const h = Math.max(16, Math.round((cao * s) / 2) * 2);
  const buoc = laAnh ? 1 : Math.max(0.5, Math.ceil((tong / 180) * 2) / 2);
  const co = w * h * 4;
  const giaiMa = spawn(ff, ['-hide_banner', '-nostdin', '-v', 'error', '-i', p, '-an', ...(laAnh ? ['-frames:v', '1'] : ['-t', String(TRAN_GIAY)]),
    '-vf', `${laAnh ? '' : `fps=1/${buoc},`}scale=${w}:${h}`, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { stdio: ['ignore', 'pipe', 'ignore'] });
  const visP = vis ? spawn(vis, ['--hieu', String(w), String(h)], { stdio: ['pipe', 'pipe', 'ignore'] }) : null;
  visP?.stdin.on('error', () => undefined);
  const ra: KhungDoPC[] = [];
  const cho: Array<{ i: number; rgba: Buffer }> = [];
  let du: Buffer = Buffer.alloc(0);
  let soKhung = 0;
  const xongKhung = (i: number, rgba: Buffer, o: Array<unknown>) => {
    const chu = o.map((x) => dongChu(x, rgba, w, h)).filter((x): x is DongChuDo => !!x);
    ra[i] = { ...ra[i], chu, cta: o.some((x) => Array.isArray(x) && typeof x[0] === 'string' && CTA.test(x[0])) };
  };
  await new Promise<void>((res) => {
    let ffXong = false;
    let visXong = !visP;
    const ket = () => { if (ffXong && visXong) res(); };
    giaiMa.stdout.on('data', (c: Buffer) => {
      du = du.length ? Buffer.concat([du, c]) : c;
      while (du.length >= co) {
        const rgba = Buffer.from(du.subarray(0, co));
        du = du.subarray(co);
        const i = soKhung;
        soKhung += 1;
        ra[i] = { t: Math.round(i * buoc * 100) / 100, mau: doKhung(rgba, w, h), chu: [], cta: false };
        if (visP) {
          const bgra = Buffer.from(rgba);
          for (let k = 0; k < bgra.length; k += 4) { const r = bgra[k]; bgra[k] = bgra[k + 2]; bgra[k + 2] = r; }
          cho.push({ i, rgba });
          visP.stdin.write(bgra);
          if (cho.length >= 4) giaiMa.stdout.pause();
        }
      }
    });
    giaiMa.on('close', () => { ffXong = true; visP?.stdin.end(); ket(); });
    giaiMa.on('error', () => { ffXong = true; visP?.stdin.end(); ket(); });
    if (visP) {
      let dong = '';
      visP.stdout.on('data', (c: Buffer) => {
        dong += c.toString();
        let k: number;
        while ((k = dong.indexOf('\n')) >= 0) {
          const d = dong.slice(0, k);
          dong = dong.slice(k + 1);
          const f = cho.shift();
          if (!f) continue;
          let o: { o?: unknown[] } = {};
          try { o = JSON.parse(d) as { o?: unknown[] }; } catch { /* khung lỗi ⇒ không chữ */ }
          xongKhung(f.i, f.rgba, Array.isArray(o.o) ? o.o : []);
          if (cho.length < 2) giaiMa.stdout.resume();
        }
      });
      visP.on('close', () => { visXong = true; ket(); });
      visP.on('error', () => { visXong = true; ket(); });
    }
  });
  return ra.filter(Boolean);
}

async function doTieng(ff: string, p: string): Promise<DoThoPhongCach['am']> {
  const phan: Buffer[] = [];
  const r = await chayLay(ff, ['-hide_banner', '-nostdin', '-v', 'error', '-i', p, '-vn', '-ac', '1', '-ar', '16000', '-t', String(TRAN_GIAY), '-f', 'f32le', '-'], (c) => phan.push(c));
  const b = Buffer.concat(phan);
  if (b.length < 16000 * 4 * 0.5) { void r; return null; }
  const ab = new ArrayBuffer(b.length - (b.length % 4));
  new Uint8Array(ab).set(b.subarray(0, ab.byteLength));
  const am = new Float32Array(ab);
  const rms = rmsKhung(am, 16000, KHUNG_AM);
  const db = sangDb(rms);
  if (Math.max(...Array.from(db)) < -60) return null;
  const v = vungAm(rms, { khung: KHUNG_AM });
  const giayNhac = v.vung.filter((x) => x.loai === 'nhac').reduce((s, x) => s + x.b - x.a, 0);
  let bpm: number | null = null;
  // Nhạc riêng ≥ 5 s, hoặc nền đều dưới giọng (đáy giữa âm tiết cao) ⇒ bắt nhịp.
  const dbs = Array.from(db).sort((x, y) => x - y);
  const day = dbs[Math.floor(dbs.length * 0.1)];
  if (giayNhac >= 5 || day > -45) { try { bpm = (await nhipCuaTep(p)).bpm; } catch { bpm = null; } }
  return { db, khung: KHUNG_AM, vung: v.vung, bpm };
}

/**
 * Nhiều ảnh mẫu: mỗi ảnh một khung đo (t = thứ tự ảnh), gộp lại như các khung của một video ⇒ màu = thống kê chung mọi
 * ảnh, kiểu chữ = trung vị. Cỡ chữ tương đối tính theo kích thước ảnh ĐẦU ⇒ ảnh khác tỉ lệ được ghi chú.
 */
async function doNhieuAnh(ff: string, vis: string | null, ds: string[], rong0: number, cao0: number, ghiChu: string[]): Promise<KhungDoPC[]> {
  const ra: KhungDoPC[] = [];
  let lechTiLe = 0;
  for (const [i, a] of ds.entries()) {
    const dt = i === 0 ? { rong: rong0, cao: cao0 } : await doTep(a);
    if (!dt.rong || !dt.cao) { ghiChu.push('Bỏ qua một ảnh không đọc được kích thước.'); continue; }
    if (Math.abs(dt.rong / dt.cao - rong0 / cao0) > 0.1 * (rong0 / cao0)) lechTiLe += 1;
    const k = await doKhungMau(ff, vis, a, dt.rong, dt.cao, 0, true);
    for (const x of k) ra.push({ ...x, t: i });
  }
  if (lechTiLe) ghiChu.push(`Ảnh khác tỉ lệ ảnh đầu: ${lechTiLe} — cỡ chữ tương đối có thể lệch.`);
  return ra;
}

export interface YeuCauHoc { mucId?: string; tep?: string; link?: string; anh?: string[]; moTa?: string; ten?: string; luu?: boolean }

/** Học phong cách ⇒ preset (lưu nếu `luu !== false`). */
export async function hocPhongCach(goc: string, y: YeuCauHoc, bao: (s: string) => void = () => undefined): Promise<{ ok: boolean; loi?: string; pc?: PhongCach; doMat?: Record<string, number> }> {
  const doMat: Record<string, number> = {};
  const bam = async <T>(ten: string, f: () => Promise<T>): Promise<T> => { const t0 = Date.now(); try { return await f(); } finally { doMat[ten] = Math.round((Date.now() - t0) / 100) / 10; } };
  let tam: string | null = null;
  try {
    // Chỉ mô tả bằng chữ.
    if (!y.mucId && !y.tep && !y.link && !y.anh?.length) {
      const moTa = (y.moTa ?? '').trim();
      if (!moTa) return { ok: false, loi: 'Cần một nguồn: mucId (mục thư viện), tep (đường dẫn video/ảnh trên máy), link, anh [đường dẫn ảnh] hoặc moTa (mô tả bằng chữ).' };
      const phan = phongCachTuMoTa(moTa);
      if (!Object.keys(phan).length) return { ok: false, loi: 'Mô tả chưa có từ khoá nhận ra được (nhịp nhanh/chậm, phụ đề vàng/trắng in hoa giữa/dưới, màu ấm/lạnh/điện ảnh, mờ dần/cắt cứng…).' };
      const now = new Date().toISOString();
      // Tên mặc định = đầu câu mô tả (trước đây mọi preset chữ cùng tên "Từ mô tả" ⇒ tìm theo tên lấy nhầm cái đầu).
      const tenMd = tenTuMoTa(moTa);
      const pc = chuanHoaPhongCach({ schema: SCHEMA_PHONG_CACH, ten: y.ten || tenMd, taoLuc: now, suaLuc: now, nguon: { loai: 'chu', ten: '', thoiLuong: null, tiLe: null }, nhip: null, chuyenCanh: null, phuDe: null, mau: null, am: null, cauTruc: null, ...phan, ghiChu: ['Học từ mô tả bằng chữ (từ khoá) — số đo là mức gợi ý, không đo từ video.'] })!;
      return { ok: true, pc: y.luu === false ? pc : await luuPhongCach(pc), doMat };
    }
    const ff = await layFfmpeg();
    if (!ff) return { ok: false, loi: 'Không tìm thấy ffmpeg.' };
    let p: string | null = null;
    let loai: PhongCach['nguon']['loai'] = 'video';
    let tenNguon = '';
    let loiL1: DoThoPhongCach['loi'] = null;
    /** Học từ ảnh: MỌI ảnh hợp lệ (trước đây chỉ ảnh đầu được đo, các ảnh sau bị bỏ im lặng). */
    let dsAnh: string[] = [];
    const ghiChuThem: string[] = [];
    if (y.mucId) {
      if (!duongDanMuc(goc, y.mucId)) return { ok: false, loi: `Không có mục "${y.mucId}" trong thư viện.` };
      p = await tepVideoCua(goc, y.mucId, 'vi') ?? await tepVideoCua(goc, y.mucId, 'viGoc');
      tenNguon = y.mucId.replace(/^\d{4}-\d{2}-\d{2} /, '');
      // Lời từ chỉ mục L1 (nếu đã lập + còn hạn): chỉ lấy SỐ (tốc độ nói) + cờ kêu gọi cuối — không giữ câu chữ.
      try {
        const cm = await chiMucCo(goc, y.mucId);
        if (cm.cm && cm.conHan) {
          const cuoi = cm.cm.loi.cau.filter((c) => c.a >= cm.cm!.thoiLuong * 0.82);
          loiL1 = { tocDo: cm.cm.loi.tocDoTB, ctaCuoi: cuoi.some((c) => CTA.test(c.chu)) };
        }
      } catch { loiL1 = null; }
    } else if (y.tep) {
      const t = moRongNha(y.tep);
      if (!path.isAbsolute(t) || !fs.existsSync(t)) return { ok: false, loi: `Không thấy tệp ${y.tep} (cần đường dẫn tuyệt đối).` };
      if (!DUOI_VIDEO.test(t) && !DUOI_ANH.test(t)) return { ok: false, loi: 'Chỉ nhận tệp video (mp4/mov/mkv/webm…) hoặc ảnh (png/jpg/webp…).' };
      p = t;
      loai = DUOI_ANH.test(t) ? 'anh' : 'video';
      if (loai === 'anh') dsAnh = [t];
      tenNguon = path.basename(t);
    } else if (y.anh?.length) {
      const ung = y.anh.map((x) => moRongNha(x));
      const hop = ung.filter((x) => path.isAbsolute(x) && fs.existsSync(x) && DUOI_ANH.test(x));
      if (!hop.length) return { ok: false, loi: 'anh: cần đường dẫn tuyệt đối tới ảnh png/jpg/webp có thật.' };
      dsAnh = hop.slice(0, TRAN_ANH);
      if (hop.length < ung.length) ghiChuThem.push(`Bỏ qua ${ung.length - hop.length} ảnh không đọc được (không tồn tại / không phải png-jpg-webp).`);
      if (hop.length > TRAN_ANH) ghiChuThem.push(`Bỏ qua ảnh thứ ${TRAN_ANH + 1} trở đi (tối đa ${TRAN_ANH} ảnh).`);
      p = dsAnh[0]; loai = 'anh'; tenNguon = dsAnh.length > 1 ? `${dsAnh.length} ảnh` : path.basename(dsAnh[0]);
    } else if (y.link) {
      if (!/^https?:\/\//i.test(y.link)) return { ok: false, loi: 'link phải bắt đầu bằng http(s)://' };
      tam = await fsp.mkdtemp(path.join(os.tmpdir(), 'ctlt-phong-cach-'));
      bao(`Tải link bằng yt-dlp (chỉ ${TRAN_GIAY / 60} phút đầu, để đo, xoá ngay sau khi đo)…`);
      const dk = new AbortController();
      const hen = setTimeout(() => dk.abort(), 10 * 60_000);
      try {
        // Chỉ đo TRAN_GIAY giây đầu ⇒ chỉ tải chừng đó (video dài 2 giờ không phải tải trọn chỉ để đo).
        const kq = await bam('tai', () => taiBangYtDlp(y.link!, tam!, () => undefined, dk.signal, { toiDaGiay: TRAN_GIAY }));
        p = kq.duongDan; loai = 'link';
        try { tenNguon = new URL(y.link).hostname; } catch { tenNguon = 'link'; }
      } catch (e) {
        return { ok: false, loi: `Không tải được link (${(e as Error).message.slice(0, 200)}). Nền tảng chặn tải ⇒ tải video về máy rồi kéo vào thư viện (hoặc gửi tep = đường dẫn).` };
      } finally { clearTimeout(hen); }
    }
    if (!p) return { ok: false, loi: 'Không tìm thấy tệp video của nguồn.' };
    const laAnh = loai === 'anh';
    const dt = await doTep(p);
    if (!dt.rong || !dt.cao) return { ok: false, loi: 'Không đọc được kích thước hình của nguồn.' };
    const tong = laAnh ? 0 : Math.min(TRAN_GIAY, dt.thoiLuong ?? 0);
    if (!laAnh && !(tong > 1)) return { ok: false, loi: 'Video quá ngắn hoặc không đọc được thời lượng.' };
    const vis = await layTachNguoi();
    bao(laAnh ? 'Đo màu + kiểu chữ trên ảnh…' : 'Đo nhịp cắt, màu, phụ đề, âm…');
    const [diem, khung, am] = await Promise.all([
      laAnh ? Promise.resolve([] as DiemDoi[]) : bam('doi-canh', () => diemDoi(ff, p!)),
      bam('khung', () => (dsAnh.length > 1 ? doNhieuAnh(ff, vis.p, dsAnh, dt.rong!, dt.cao!, ghiChuThem) : doKhungMau(ff, vis.p, p!, dt.rong!, dt.cao!, tong, laAnh))),
      laAnh ? Promise.resolve(null) : bam('tieng', () => doTieng(ff, p!)),
    ]);
    const tho: DoThoPhongCach = { laAnh, thoiLuong: tong, rong: dt.rong, cao: dt.cao, diem, khung, am, loi: loiL1 };
    const pc = taoPhongCach(tho, { ten: (y.ten ?? '').trim() || `Mẫu · ${tenNguon || 'không tên'}`.slice(0, 60), nguon: loai, tenNguon });
    if (!vis.p) pc.ghiChu.push('Không có Apple Vision ⇒ chưa đo phụ đề (chỉ màu / nhịp / âm).');
    if (laAnh) pc.ghiChu.push(dsAnh.length > 1 ? `Học từ ảnh (${dsAnh.length} ảnh, gộp) — chỉ có màu + kiểu chữ.` : 'Học từ ảnh — chỉ có màu + kiểu chữ.');
    pc.ghiChu.push(...ghiChuThem);
    return { ok: true, pc: y.luu === false ? pc : await luuPhongCach(pc), doMat };
  } catch (e) {
    return { ok: false, loi: (e as Error).message };
  } finally {
    if (tam) await fsp.rm(tam, { recursive: true, force: true }).catch(() => undefined);
  }
}
