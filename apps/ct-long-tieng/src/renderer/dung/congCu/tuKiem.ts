/**
 * L3 — công cụ Trợ lý `tu_kiem`: VÒNG TỰ KIỂM sau khi AI sửa bản dựng.
 *
 *  - action "kiem" (mặc định): dựng NHÁP nhanh ở các mốc `chonMocKiem` — khung màu thật cỡ 540 (`khungMau`, cùng chuỗi màu
 *    / look / zoom / hiệu ứng nhịp của bản xuất) + video phủ kín khung (B-roll) + lớp chữ / HÌNH (J4) / ảnh / phụ đề vẽ bằng
 *    CÙNG hàm `veLopPhu` của bản xuất — Apple Vision dò mặt trên khung NỀN, đo tiếng từng kênh (`doAmKenh`, 0,5 s) rồi chạy
 *    luật `shared/tuKiem.ts` + soát dự án sẵn có (`chaySoat` chỉ dự án: vùng an toàn, chồng chữ, chính tả, lệch phụ đề,
 *    im lặng theo từ). Lỗi gộp vào kết quả Soát ⇒ `sua_loi_soat` áp luôn (một bước ⌘Z). Đếm vòng theo lượt AI.
 *  - action "khung": ảnh khung ĐẦY ĐỦ (có chữ, lớp hình, ảnh, phụ đề, B-roll) ở ≤ 6 mốc — thứ `xem_khung` chưa vẽ.
 *
 * KHUNGDU (16/12): mốc nằm GIỮA chuyển cảnh, có video phủ (PiP / khung tròn / phông xanh / mặt nạ / góc máy multicam) hoặc
 * có motion blur ⇒ phần video lấy từ `window.ctlt.khungNhap` (main/khungNhap.ts — xfade + video phủ + tmix + màu + look
 * bằng chính bộ lọc của bản xuất; chuyển cảnh GL vẽ bằng shader như bản xuất). Mốc khác giữ khung màu thật một clip.
 *  - action "bao_cao": câu báo cáo cuối lượt ("Đã kiểm X vòng, còn Y lỗi không tự sửa được vì …").
 *
 * CHƯA vẽ (nói thật): rò sáng / lớp phủ màu động (lấy một khung tĩnh), lớp "sau người" + xoá phông + mặt nạ hiệu ứng của
 * clip (J3 tầng) vẽ như không có, Ken Burns của clip.
 */
import { kichThuocXuat, tiLeKhung, type CauTg, type DuAn, type Lop } from '../../../shared/duAn';
import { canKhungNhap, videoPhuTai } from '../../../shared/khungNhap';
import { hopRotoCua, vungCuaLuong } from '../../../shared/lenhMatNa';
import { khungRoto } from '../../../shared/matNaClip';
import { tongDaiChuoi } from '../../../shared/chuoi';
import { tuTrenTimeline, type Tu } from '../../../shared/phuDeDong';
import { dinhGio, lenhSuaSoat, TEN_LOAI_SOAT, type HopChu, type LoiSoat } from '../../../shared/soatBanXuat';
import {
  baoCaoVong, cauMocTu, chonMocKiem, doSang, doThiAmChu, ketLuanVong, loiCatGiuaTu, loiCheMat, loiImLangAm, loiKhungTrong, loiNhacLanGiong,
  noiMat, phanCheMat, NGUONG_CHE_MAT, vongMoi, type DuLieuAm, type Hop4, type KhungDo, type ThanhVienCum, type TrangThaiVong,
} from '../../../shared/tuKiem';
import { docGiay } from '../../../shared/thoiGianNoi';
import { choFont, hopPhuDe, kichThuocLop, veLopPhu, type KhoAnh } from '../ve';
import { dangKyFontKho } from '../fontKho';
import { napAnhDong } from '../anhDong';
import { napLopDong } from '../lopDong';
import type { NguCanhTroLy } from '../troLyCongCu';
import { docMocTuCacNguon } from '../mocTuNguon';
import { chaySoat, datKetQuaSoat, doHopChu, ketQuaSoat } from './soat';
import type { XuLyCongCu } from './index';

const tron = (x: number, k = 2): number => Math.round(x * 10 ** k) / 10 ** k;
const TRAN_KY_TU = 6000;
/** Cạnh dài khung gửi Vision (đủ thấy mặt ≥ 3 % khung, nhanh). */
const CANH_VISION = 640;
const SONG_SONG = 4;

const napAnh = (url: string): Promise<HTMLImageElement | null> => new Promise((res) => {
  const i = new Image();
  i.onload = () => res(i);
  i.onerror = () => res(null);
  i.src = url;
});

/** Chạy `f` cho từng phần tử, tối đa `k` việc cùng lúc, giữ thứ tự kết quả. */
async function songSong<T, R>(ds: T[], k: number, f: (x: T, i: number) => Promise<R>): Promise<R[]> {
  const ra: R[] = new Array(ds.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(k, ds.length) }, async () => {
    while (i < ds.length) { const j = i++; ra[j] = await f(ds[j], j); }
  }));
  return ra;
}

/** Ảnh lớp (sticker, logo, Lottie, .glb, bản đồ sâu parallax) — như khung xem / bản xuất nạp. */
async function napKhoAnh(n: NguCanhTroLy): Promise<KhoAnh> {
  const kho: KhoAnh = new Map();
  for (const l of n.duAn.lop) {
    if (l.loai !== 'anh' || l.an) continue;
    const u = await window.ctlt.docAnhLop(n.mucId, l.tep);
    if (u && (l.lottie || l.moHinh)) { if (await napLopDong(l.tep, u)) kho.set(l.tep, document.createElement('canvas')); continue; }
    if (!u) continue;
    const img = await napAnh(u);
    if (img) kho.set(l.tep, img);
    await napAnhDong(l.tep, u).catch(() => null);
    if (l.thiSai && !kho.has(l.thiSai.tep)) { const s = await window.ctlt.docAnhLop(n.mucId, l.thiSai.tep); const im = s ? await napAnh(s) : null; if (im) kho.set(l.thiSai.tep, im); }
  }
  return kho;
}

interface KhungNhap { T: number; cv: HTMLCanvasElement; nen: HTMLCanvasElement; W: number; H: number; loi?: string }

/** Mặt nạ J3 của video phủ đang hiện ở T (PNG khung đầy đủ, alpha = vùng giữ) — CÙNG bộ vẽ với bản xuất (`xuatMatNa.ts`). */
async function matNaPhuTai(n: NguCanhTroLy, T: number): Promise<Record<string, Uint8Array> | undefined> {
  const ds = videoPhuTai(n.duAn, T).filter((v) => v.vungMatNa?.some((x) => !x.an));
  if (!ds.length) return undefined;
  const [{ MayMatNa }, { khoRotoCua }] = await Promise.all([import('../veMatNa'), import('../khoRoto')]);
  const md = await window.ctlt.docDuAn(n.mucId);
  const R = tiLeKhung(n.duAn.xuat.khung, md.rong ?? 1920, md.cao ?? 1080);
  const w = R >= 1 ? 960 : Math.round(960 * R);
  const h = Math.round(w / R);
  const may = new MayMatNa();
  const kho = khoRotoCua(n.mucId);
  const ra: Record<string, Uint8Array> = {};
  for (const v of ds) {
    const x = vungCuaLuong(n.duAn, { loai: 'phu', id: v.id }, T);
    if (!x) continue;
    for (const m of x.vung.flatMap((y) => y.matNa)) { if (!m.roto) continue; const k = khungRoto(m.roto, x.tn); if (k >= 0) await kho.nap(m.roto, k, 8); }
    const cv = document.createElement('canvas');
    may.veTang(x.vung, x.tn, w, h, hopRotoCua(n.duAn, null, x.vung, x.tn, R), kho, cv);
    const b = await new Promise<Blob | null>((res) => cv.toBlob(res, 'image/png'));
    if (b) ra[v.id] = new Uint8Array(await b.arrayBuffer());
  }
  return ra;
}

/** Chuyển cảnh GL: vẽ shader trên hai bên chỗ nối main đưa (cùng `VeGL` với bản xuất); lỗi ⇒ null (main vẽ như mờ chéo). */
async function veCanhGL(ds: Array<{ ten: string; p: number; a: string; b: string }>): Promise<Array<Uint8Array | null>> {
  const { VeGL, taiShaderGL } = await import('../glChuyen');
  // data: URL qua <img> (CSP chặn fetch data:); lật dọc ngay lúc tạo vì UNPACK_FLIP_Y_WEBGL không áp cho ImageBitmap.
  const anh = async (u: string) => { const im = await napAnh(u); if (!im) throw new Error('Không giải mã được khung chỗ nối.'); return createImageBitmap(im, { imageOrientation: 'flipY' }); };
  const ra: Array<Uint8Array | null> = [];
  for (const c of ds) {
    let v: InstanceType<typeof VeGL> | null = null;
    try {
      const [a, b] = await Promise.all([anh(c.a), anh(c.b)]);
      v = new VeGL(a.width, a.height);
      v.nap(await taiShaderGL(c.ten));
      v.ve(a, b, c.p);
      a.close();
      b.close();
      ra.push(new Uint8Array(await (await v.png()).arrayBuffer()));
    } catch { ra.push(null); } finally { v?.huy(); }
  }
  return ra;
}

/** Khung nháp đủ phần video ở T (main/khungNhap.ts); chuỗi = lỗi (để lùi về khung một clip). */
async function khungNhapDu(n: NguCanhTroLy, T: number): Promise<{ cv: HTMLCanvasElement; W: number; H: number; ghiChu: string[] } | string> {
  const matNa = await matNaPhuTai(n, T).catch(() => undefined);
  let r = await window.ctlt.khungNhap(n.mucId, n.duAn, T, matNa ? { matNa } : {});
  if (r.ok && r.canhGL?.length) r = await window.ctlt.khungNhap(n.mucId, n.duAn, T, { ...(matNa ? { matNa } : {}), gl: await veCanhGL(r.canhGL) });
  if (!r.ok || !r.url) return r.loi ?? 'Không dựng được khung nháp.';
  const im = await napAnh(r.url);
  if (!im) return 'Không giải mã được khung nháp.';
  const cv = document.createElement('canvas');
  cv.width = im.naturalWidth;
  cv.height = im.naturalHeight;
  cv.getContext('2d')!.drawImage(im, 0, 0);
  return { cv, W: cv.width, H: cv.height, ghiChu: r.ghiChu ?? [] };
}

/** Ghi chú của một lượt gọi (số khung đi đường nháp đủ, phần vẽ gần đúng, lùi đường cũ) — gom để báo trong kết quả. */
interface GhiNhap { so: number; ghi: Set<string> }
const ghiMoi = (): GhiNhap => ({ so: 0, ghi: new Set() });
const cauGhi = (g: GhiNhap): string => (g.so ? ` ${g.so} khung có trộn chuyển cảnh / video phủ / motion blur dựng bằng bộ lọc của bản xuất.` : '') + (g.ghi.size ? ` Gần đúng: ${[...g.ghi].slice(0, 4).join('; ')}.` : '');

/**
 * Khung NỀN ở giây dựng T. Giữa chuyển cảnh / có video phủ / có motion blur ⇒ khung nháp đủ (`khungNhapDu`); còn lại (hoặc
 * đường đó lỗi) ⇒ khung màu thật một clip + B-roll phủ kín như trước.
 */
async function khungNen(n: NguCanhTroLy, T: number, gc: GhiNhap): Promise<{ cv: HTMLCanvasElement; W: number; H: number } | string> {
  if (canKhungNhap(n.duAn, T).length) {
    const x = await khungNhapDu(n, T).catch((e: unknown) => (e as Error).message);
    if (typeof x !== 'string') { gc.so += 1; x.ghiChu.forEach((g) => gc.ghi.add(g)); return x; }
    gc.ghi.add(`khung nháp đủ lỗi ở ${dinhGio(T)} (${x.slice(0, 120)}) ⇒ lùi về khung một clip, thiếu trộn chuyển cảnh / PiP`);
  }
  const r = await window.ctlt.khungMau(n.mucId, n.duAn, T, 'mau');
  if (!r.ok || !r.url) return r.loi ?? 'Không lấy được khung.';
  const im = await napAnh(r.url);
  if (!im) return 'Không giải mã được khung.';
  const cv = document.createElement('canvas');
  cv.width = im.naturalWidth;
  cv.height = im.naturalHeight;
  const c = cv.getContext('2d')!;
  c.drawImage(im, 0, 0);
  for (const vp of n.duAn.videoPhu ?? []) {
    if (vp.an || vp.vua !== 'phu' || T < vp.batDau || T >= vp.batDau + (vp.b - vp.a)) continue;
    const dVp = { ...n.duAn, chuoi: [{ id: 'tk-vp', nguon: vp.nguon, a: vp.a + (T - vp.batDau), b: vp.a + (T - vp.batDau) + 1, amLuong: 1, tat: false }], lop: [], videoPhu: [] } as DuAn;
    const rv = await window.ctlt.khungMau(n.mucId, dVp, 0.05, 'mau').catch(() => null);
    const iv = rv?.ok && rv.url ? await napAnh(rv.url) : null;
    if (iv) c.drawImage(iv, 0, 0, cv.width, cv.height);
  }
  return { cv, W: cv.width, H: cv.height };
}

const cauTai = (ds: CauTg[], T: number): string | null => ds.find((c) => c.batDau <= T && T < c.ketThuc)?.chu ?? null;

/** Khung đầy đủ = nền + lớp phủ (chữ, hình, ảnh, phụ đề) vẽ bằng hàm của bản xuất. */
async function khungDayDu(n: NguCanhTroLy, T: number, kho: KhoAnh, gc: GhiNhap): Promise<KhungNhap> {
  const nen = await khungNen(n, T, gc);
  if (typeof nen === 'string') { const cv = document.createElement('canvas'); return { T, cv, nen: cv, W: 0, H: 0, loi: nen }; }
  const cv = document.createElement('canvas');
  cv.width = nen.W;
  cv.height = nen.H;
  const c = cv.getContext('2d')!;
  c.drawImage(nen.cv, 0, 0);
  const d = n.duAn;
  const lop = d.lop.filter((l) => !l.an && l.batDau <= T && T < l.ketThuc).map((l) => l.id);
  veLopPhu(c, d, { t: T, lop, cauVi: d.phuDe.bat && d.phuDe.nguon !== 'goc' ? cauTai(n.cauVi, T) : null, cauGoc: null }, nen.W, nen.H, kho, (l: Lop) => !l.hoaTron || !!l.sauNguoi);
  return { T, cv, nen: nen.cv, W: nen.W, H: nen.H };
}

/** BGRA cạnh dài CANH_VISION của khung nền (cho Vision). */
function bgra(cv: HTMLCanvasElement, w: number, h: number): Uint8Array {
  const t = document.createElement('canvas');
  t.width = w;
  t.height = h;
  const c = t.getContext('2d', { willReadFrequently: true })!;
  c.drawImage(cv, 0, 0, w, h);
  const p = c.getImageData(0, 0, w, h).data;
  const o = new Uint8Array(p.length);
  for (let i = 0; i < p.length; i += 4) { o[i] = p[i + 2]; o[i + 1] = p[i + 1]; o[i + 2] = p[i]; o[i + 3] = 255; }
  return o;
}

/** Hộp chữ đang hiện ở T (lớp chữ + câu phụ đề đang hiện), phân số khung; kèm hộp phụ đề nếu đổi trên ⇄ dưới. */
function hopTai(d: DuAn, cauVi: CauTg[], T: number, W: number, H: number, tong: number, lopHop: HopChu[]): { hop: HopChu[]; pdKhac: KhungDo['pdKhac'] } {
  const hop = lopHop.filter((h) => h.id !== 'phu-de' && h.a <= T && T < h.b);
  let pdKhac: KhungDo['pdKhac'] = null;
  const chu = d.phuDe.bat && d.phuDe.nguon !== 'goc' ? cauTai(cauVi, T) : null;
  if (chu) {
    const h = hopPhuDe(d.phuDe, chu, null, W, H);
    const k = hopPhuDe({ ...d.phuDe, viTri: d.phuDe.viTri === 'tren' ? 'duoi' : 'tren' }, chu, null, W, H);
    const c = cauVi.find((x) => x.batDau <= T && T < x.ketThuc)!;
    if (h) hop.push({ id: 'phu-de', ten: 'Phụ đề', a: c.batDau, b: Math.min(tong, c.ketThuc), x0: h.x0 / W, x1: h.x1 / W, y0: h.y0 / H, y1: h.y1 / H });
    if (k) pdKhac = { x0: k.x0 / W, x1: k.x1 / W, y0: k.y0 / H, y1: k.y1 / H };
  }
  return { hop, pdKhac };
}

/**
 * Cụm của mỗi lớp chữ: lớp khác (chữ / hình / ảnh) hiện gần cùng lúc (vào lệch ≤ 0,6 s — lower third vào so le, ra lệch ≤ 0,3 s) và nằm sát (cách ≤ 4 % khung, chồng ngang) — tấm
 * lót + vạch + dòng phụ của lower third. Dời chữ khỏi mặt thì dời cả cụm (không thì chữ rời khỏi tấm lót).
 */
function cumLop(d: DuAn, W: number, H: number): Record<string, ThanhVienCum[]> {
  const hop = d.lop.filter((l) => !l.an && (l.loai === 'chu' || l.loai === 'hinh' || l.loai === 'anh')).map((l) => {
    const { w, h } = kichThuocLop(l, W, H);
    const neo = l.loai === 'chu' ? l.neo : undefined;
    const cx = l.x * W + (neo === 'trai' ? w / 2 : neo === 'phai' ? -w / 2 : 0);
    return { l, id: l.id, y: l.y, x0: (cx - w / 2) / W, x1: (cx + w / 2) / W, y0: (l.y * H - h / 2) / H, y1: (l.y * H + h / 2) / H };
  });
  const ra: Record<string, ThanhVienCum[]> = {};
  const sat = (p: (typeof hop)[number], q: (typeof hop)[number]) => q.x0 < p.x1 + 0.06 && p.x0 - 0.06 < q.x1 && q.y0 < p.y1 + 0.04 && p.y0 - 0.04 < q.y1;
  for (const p of hop) {
    if (p.l.loai !== 'chu') continue;
    // Lan truyền: vạch sát tấm lót, tấm lót sát chữ ⇒ cùng cụm.
    const cum = [p];
    for (let i = 0; i < cum.length; i += 1) {
      for (const q of hop) {
        if (cum.includes(q) || Math.abs(q.l.batDau - p.l.batDau) > 0.6 || Math.abs(q.l.ketThuc - p.l.ketThuc) > 0.3 || q.y1 - q.y0 >= 0.5) continue;
        if (sat(cum[i], q)) cum.push(q);
      }
    }
    if (cum.length > 1) ra[p.id] = cum.slice(1).map(({ id, y, x0, y0, x1, y1 }) => ({ id, y, x0, y0, x1, y1 }));
  }
  return ra;
}

/** Mốc từ của từng nguồn trong chuỗi. */
async function tuCacNguon(d: DuAn, mucId: string): Promise<Map<string, Tu[]>> {
  const ra = new Map<string, Tu[]>();
  for (const x of new Set(d.chuoi.map((c) => c.nguon))) { const v = await window.ctlt.docMocTu(x || mucId); if (v?.length) ra.set(x, v); }
  return ra;
}

// ── Vòng ────────────────────────────────────────────────────────────────────────

let vong: TrangThaiVong | null = null;
let loiCuoi: LoiSoat[] = [];
const khoaVong = (n: NguCanhTroLy, luot: string | null): string => luot ?? `ngoai:${n.mucId}`;

/** Contact sheet: lưới khung (timecode, khung đỏ = chữ che mặt, vàng = mặt) + đồ thị giọng / nhạc hiệu dụng. */
function veLuoi(ds: Array<KhungNhap & { mat: Hop4[]; hop: HopChu[] }>, am: DuLieuAm | null, ducking: boolean, tong: number, loi: LoiSoat[]): string | null {
  const ok = ds.filter((k) => k.W > 0);
  if (!ok.length) return null;
  const doc = ok[0].H > ok[0].W;
  const w = doc ? 150 : 256;
  const h = Math.round((w * ok[0].H) / ok[0].W);
  const cot = doc ? Math.min(9, ok.length) : Math.min(6, ok.length);
  const hang = Math.ceil(ok.length / cot);
  const g = 4;
  const doThi = am ? 170 : 0;
  const cv = document.createElement('canvas');
  cv.width = cot * (w + g) + g;
  cv.height = hang * (h + g) + g + doThi;
  const c = cv.getContext('2d')!;
  c.fillStyle = 'rgb(20,20,26)';
  c.fillRect(0, 0, cv.width, cv.height);
  c.font = '600 12px "Be Vietnam Pro", sans-serif';
  ok.forEach((k, i) => {
    const x = g + (i % cot) * (w + g);
    const y = g + Math.floor(i / cot) * (h + g);
    c.drawImage(k.cv, x, y, w, h);
    for (const m of k.mat) {
      const r = noiMat(m);
      c.strokeStyle = 'rgba(255,214,0,0.9)';
      c.lineWidth = 1.5;
      c.strokeRect(x + r.x0 * w, y + r.y0 * h, (r.x1 - r.x0) * w, (r.y1 - r.y0) * h);
    }
    for (const b of k.hop) {
      if (!k.mat.some((m) => phanCheMat(b, m) >= NGUONG_CHE_MAT)) continue;
      c.strokeStyle = 'rgba(255,60,60,0.95)';
      c.lineWidth = 2;
      c.strokeRect(x + b.x0 * w, y + b.y0 * h, (b.x1 - b.x0) * w, (b.y1 - b.y0) * h);
    }
    const nhan = dinhGio(k.T);
    const tw = c.measureText(nhan).width;
    c.fillStyle = 'rgba(0,0,0,0.72)';
    c.fillRect(x, y, tw + 8, 17);
    c.fillStyle = loi.some((l) => l.t !== null && l.t <= k.T && k.T <= (l.den ?? l.t) && l.muc === 'loi') ? 'rgb(255,120,120)' : 'rgb(255,255,255)';
    c.fillText(nhan, x + 4, y + 13);
  });
  if (am) {
    const y0 = hang * (h + g) + g + 26;
    const H2 = doThi - 34;
    const X = (t: number) => g + (t / Math.max(1, tong)) * (cv.width - 2 * g);
    const Y = (db: number) => y0 + ((Math.min(0, Math.max(-60, db)) / -60) * H2);
    // Vùng nhạc lấn giọng (lỗi / cảnh báo của luật âm).
    for (const l of loi) if (l.loai === 'nhac-che' && l.t !== null) { c.fillStyle = 'rgba(255,60,60,0.22)'; c.fillRect(X(l.t), y0, Math.max(2, X(l.den ?? l.t + 1) - X(l.t)), H2); }
    c.strokeStyle = 'rgba(255,255,255,0.15)';
    for (const db of [-12, -24, -36, -48]) { c.beginPath(); c.moveTo(g, Y(db)); c.lineTo(cv.width - g, Y(db)); c.stroke(); }
    const ve = (ds2: Array<number | null>, mau: string, tru: (i: number, v: number) => number) => {
      c.strokeStyle = mau;
      c.lineWidth = 1.6;
      c.beginPath();
      let mo = false;
      ds2.forEach((v, i) => {
        if (v === null || !Number.isFinite(v) || v < -60) { mo = false; return; }
        const t = i * am.buoc;
        const yy = Y(tru(i, v));
        if (!mo) { c.moveTo(X(t), yy); mo = true; } else c.lineTo(X(t), yy);
      });
      c.stroke();
    };
    ve(am.giong, 'rgb(110,200,255)', (_, v) => v);
    ve(am.nhac, 'rgb(255,170,60)', (i, v) => { const gg = am.giong[i]; return ducking && gg !== null && Number.isFinite(gg) ? v - Math.min(24, Math.max(0, (gg + 34) * 0.875)) : v; });
    c.fillStyle = 'rgb(230,230,230)';
    c.fillText(`Giọng (xanh) · nhạc hiệu dụng${ducking ? ' sau ducking ước lượng' : ''} (cam) · LUFS 0…−60 · vùng đỏ = nhạc lấn giọng · 0:00–${dinhGio(tong)}`, g, y0 - 8);
  }
  return cv.toDataURL('image/jpeg', 0.72);
}

const gonLoi = (l: LoiSoat, d: DuAn): string => {
  const luc = l.t === null ? 'cả bài' : `${dinhGio(l.t)}${l.den !== undefined ? `–${dinhGio(l.den)}` : ''}`;
  const lenh = l.sua.length ? lenhSuaSoat([l], d).lenh : [];
  return `- [${l.ma}] ${TEN_LOAI_SOAT[l.loai]} ${luc}: ${l.moTa} → ${l.cachSua}${lenh.length ? ` lenh: ${JSON.stringify(lenh)}` : ' (không tự sửa)'}`;
};

async function kiem(o: Record<string, unknown>, n: NguCanhTroLy): Promise<{ ketQua?: unknown; loi?: string }> {
  const bd = performance.now();
  const d = n.duAn;
  const tong = tongDaiChuoi(d.chuoi);
  if (tong < 0.5) return { loi: 'Bản dựng trống.' };
  const tu = Math.max(0, docGiay(o.tu) ?? 0);
  const den = Math.min(tong, docGiay(o.den) ?? tong);
  const m = await import('../troLyCongCu');
  const tt = vongMoi(vong, khoaVong(n, m.layLuotGop()), typeof o.vongToiDa === 'number' ? o.vongToiDa : undefined, Date.now(), o.lamMoi === true);
  const doMat: Record<string, number> = {};
  const bam = async <T>(ten: string, f: () => Promise<T>): Promise<T> => { const a = performance.now(); try { return await f(); } finally { doMat[ten] = tron((performance.now() - a) / 1000, 1); } };

  // Tiếng (song song với khung): từng kênh mỗi 0,5 s trên đúng chuỗi tiếng của bản xuất.
  const coTieng = d.amThanh.ranh !== 'tat' || d.amPhu.length > 0;
  const viecAm = coTieng ? bam('am', () => window.ctlt.doAmKenh(n.mucId, d, 0.5)) : Promise.resolve(null);
  const md = await window.ctlt.docDuAn(n.mucId);
  const kx = kichThuocXuat(d.xuat.chatLuong, d.xuat.khung, md.rong ?? 1920, md.cao ?? 1080);
  const moc = chonMocKiem(d, tu, den);
  dangKyFontKho((await window.ctlt.kho()).muc);
  await choFont(d);
  const kho = await bam('anhLop', () => napKhoAnh(n));
  const gc = ghiMoi();
  const khung = await bam('khung', () => songSong(moc, SONG_SONG, (T) => khungDayDu(n, T, kho, gc)));
  const ok = khung.filter((k) => k.W > 0);
  // Vision trên khung NỀN (chữ chưa phủ — chữ che kín mặt thì Vision không còn thấy mặt).
  let vis: Array<{ mat: Hop4[]; noiBat: Hop4 | null }> = ok.map(() => ({ mat: [], noiBat: null }));
  let ghiChuVis = '';
  if (ok.length) {
    const s = CANH_VISION / Math.max(ok[0].W, ok[0].H);
    const vw = Math.round((ok[0].W * s) / 2) * 2;
    const vh = Math.round((ok[0].H * s) / 2) * 2;
    const r = await bam('vision', () => window.ctlt.tuKiemVision(ok.map((k) => bgra(k.nen, vw, vh)), vw, vh));
    if (r.ok && r.khung) vis = ok.map((_, i) => ({ mat: r.khung![i]?.mat ?? [], noiBat: r.khung![i]?.noiBat ?? null }));
    else ghiChuVis = `Không dò được mặt (${r.loi ?? 'Vision lỗi'}) ⇒ chưa soát chữ che mặt.`;
  }
  const lopHop = doHopChu(d, n.cauVi, kx.rong, kx.cao, tong);
  const khungDo: Array<KhungDo & KhungNhap> = ok.map((k, i) => {
    const { hop, pdKhac } = hopTai(d, n.cauVi, k.T, k.W, k.H, tong, lopHop);
    const px = k.cv.getContext('2d')!.getImageData(0, 0, k.W, k.H).data;
    return { ...k, ...doSang(px, 11), mat: vis[i].mat, noiBat: vis[i].noiBat, hop, pdKhac };
  });
  const buoc = moc.length > 1 ? (den - tu) / moc.length : 2;

  // Mốc từ + soát dự án sẵn có (vùng an toàn, chồng chữ, chính tả, lệch phụ đề, im lặng theo từ…).
  const tuNguon = await tuCacNguon(d, n.mucId);
  const tuTL = tuNguon.size ? tuTrenTimeline(d.chuoi, (x) => tuNguon.get(x)) : null;
  // Không có mốc thật ⇒ xem nguồn có phụ đề theo câu (mốc ước lượng) để báo đúng, không bảo "chưa có" (TUKIEM047).
  const soUoc = tuTL ? 0 : (await docMocTuCacNguon(n.mucId, d.chuoi.map((c) => c.nguon)).catch(() => ({ uoc: [] as string[] }))).uoc.length;
  const mt = cauMocTu(!!tuTL, soUoc);
  const s = await bam('soatDuAn', () => chaySoat(n, null, true));
  const loiDuAn = typeof s === 'string' ? [] : s.loi;
  const rAm = await viecAm;
  const am: DuLieuAm | null = rAm?.ok && rAm.do ? {
    giong: rAm.do.kenh.giong?.theoGiay ?? [], nhac: rAm.do.kenh.nhac?.theoGiay ?? [], master: rAm.do.kenh.master?.theoGiay ?? [], buoc: rAm.do.kenh.master?.buoc ?? 0.5,
  } : null;
  const moi: LoiSoat[] = [
    ...loiCheMat(khungDo, d, kx, buoc, cumLop(d, kx.rong, kx.cao)),
    ...loiCatGiuaTu(d.chuoi, (x) => tuNguon.get(x)),
    ...(am ? loiNhacLanGiong(am, tuTL, d) : []),
    ...(am && !tuTL ? loiImLangAm(am, tong, mt.imLang) : []),
    ...loiKhungTrong(khungDo, d, buoc),
  ];
  // Bỏ trùng với soát dự án: đã đo được nhạc lấn giọng thì bỏ cảnh báo "ducking đang tắt" chung chung.
  const coNhac = moi.some((x) => x.loai === 'nhac-che');
  const trongKhoang = (l: LoiSoat) => l.t === null || ((l.den ?? l.t) >= tu && l.t <= den);
  const tatCa = [...loiDuAn.filter((l) => !(coNhac && l.ma === 'nhac-ducking')), ...moi].filter(trongKhoang)
    .sort((p, q) => (p.muc === q.muc ? (p.t ?? -1) - (q.t ?? -1) : p.muc === 'loi' ? -1 : 1));
  if (typeof s !== 'string') datKetQuaSoat({ ...s, loi: tatCa });
  else if (ketQuaSoat?.mucId === n.mucId) datKetQuaSoat({ ...ketQuaSoat, loi: tatCa });
  const kl = ketLuanVong(tt, tatCa);
  vong = kl.tt;
  loiCuoi = tatCa;
  doMat.tong = tron((performance.now() - bd) / 1000, 1);

  const soLoi = tatCa.filter((x) => x.muc === 'loi').length;
  const dong: string[] = [
    `Tự kiểm vòng ${tt.vong}/${tt.toiDa} — bản dựng ${tron(tong, 1)} s${tu > 0 || den < tong ? ` (khoảng ${dinhGio(tu)}–${dinhGio(den)})` : ''}, ${ok.length}/${moc.length} khung nháp ${ok[0] ? `${ok[0].W}×${ok[0].H}` : ''}, ${vis.reduce((t, v) => t + (v.mat.length ? 1 : 0), 0)} khung thấy mặt; ${am ? 'tiếng đo từng kênh 0,5 s' : 'không đo được tiếng'}; ${mt.tomTat}. Mất ${doMat.tong} s.${cauGhi(gc)}`,
    `${soLoi} lỗi, ${tatCa.length - soLoi} cảnh báo; ${tatCa.filter((x) => x.sua.length).length} mục sửa tự động được.`,
  ];
  if (ghiChuVis) dong.push(ghiChuVis);
  if (mt.goiY) dong.push(mt.goiY);
  const loiDong = tatCa.map((l) => gonLoi(l, d));
  let dai = dong.join('\n').length;
  let i = 0;
  for (; i < loiDong.length && dai + loiDong[i].length < TRAN_KY_TU - 900; i += 1) { dong.push(loiDong[i]); dai += loiDong[i].length + 1; }
  if (i < loiDong.length) dong.push(`… ${loiDong.length - i} mục nữa (gọi lại với tu / den để thu hẹp).`);
  if (am) dong.push(`Âm (giọng/nhạc hiệu dụng, LUFS, "—" = im): ${doThiAmChu(am, d.amThanh.giamNhacKhiNoi, tong, tu, den)}`.slice(0, 900));
  dong.push(kl.cau);
  const ketQua = dong.join('\n');
  const anh = o.anh === true ? veLuoi(khungDo, am, d.amThanh.giamNhacKhiNoi, tong, tatCa) : null;
  // eslint-disable-next-line no-console
  console.info('[tu_kiem]', JSON.stringify({ vong: tt.vong, moc: moc.length, doMat }));
  return anh ? ({ ketQua: `${ketQua}\n(Ảnh: contact sheet — ô có timecode, khung vàng = mặt, khung đỏ = chữ che mặt; dưới cùng đồ thị giọng/nhạc.)`, anh: [anh] } as { ketQua: unknown }) : { ketQua };
}

async function xemKhung(o: Record<string, unknown>, n: NguCanhTroLy): Promise<{ ketQua?: unknown; loi?: string }> {
  const ds = (Array.isArray(o.t) ? o.t : [o.t]).map((x) => docGiay(x)).filter((x): x is number => x !== null && Number.isFinite(x)).slice(0, 6);
  if (!ds.length) return { loi: 'Cần t: giây dựng hoặc mảng (tối đa 6).' };
  dangKyFontKho((await window.ctlt.kho()).muc);
  await choFont(n.duAn);
  const kho = await napKhoAnh(n);
  const tong = tongDaiChuoi(n.duAn.chuoi);
  const gc = ghiMoi();
  const khung = await songSong(ds.map((t) => Math.min(Math.max(0, t), Math.max(0, tong - 0.05))), SONG_SONG, (T) => khungDayDu(n, T, kho, gc));
  const ok = khung.filter((k) => k.W > 0);
  if (!ok.length) return { loi: khung[0]?.loi ?? 'Không lấy được khung nào.' };
  return {
    ketQua: `${ok.length} khung ĐẦY ĐỦ của bản dựng (giây dựng ${ok.map((k) => tron(k.T)).join(', ')}): màu thật + video phủ (B-roll, PiP, khung tròn, mặt nạ) + trộn chuyển cảnh + motion blur + chữ, lớp hình, ảnh, phụ đề vẽ bằng hàm của bản xuất.${cauGhi(gc)} Chưa có: rò sáng / lớp phủ động (khung tĩnh), lớp sau người / xoá phông, Ken Burns.`,
    anh: ok.map((k) => k.cv.toDataURL('image/jpeg', 0.8)),
  } as { ketQua: unknown };
}

const tuKiem: XuLyCongCu = async (o, n) => {
  const action = typeof o.action === 'string' ? o.action : 'kiem';
  if (action === 'kiem') return kiem(o, n);
  if (action === 'khung') return xemKhung(o, n);
  if (action === 'bao_cao') {
    if (!vong) return { ketQua: 'Chưa tự kiểm lần nào trong lượt này — gọi tu_kiem {} trước.' };
    return { ketQua: baoCaoVong(vong, loiCuoi) };
  }
  return { loi: 'action phải là kiem | khung | bao_cao.' };
};

export const CONG_CU_TU_KIEM: Record<string, XuLyCongCu> = { tu_kiem: tuKiem };
