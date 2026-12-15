/**
 * VIDEO HỌC TIẾNG ANH (đợt I5) — phụ đề SONG NGỮ EN/VI, đánh dấu TỪ VỰNG MỚI, xuất danh sách từ. Phần THUẦN, có test
 * (`songNgu.test.ts`).
 *
 * Dữ liệu học của một mục thư viện nằm cạnh video: `hoc-tieng-anh.json` (TEP_HOC_ANH) — câu tiếng Anh (lấy từ phụ đề
 * Whisper `.en.srt`) kèm bản dịch Việt, danh sách từ vựng, kiểu hiển thị, kết quả chấm phát âm gần nhất. KHÔNG ghi đè
 * `.vi.srt` (tệp đó là lời nói tiếng Việt của video — trợ lý / cắt từ đệm đọc nó).
 *
 * Hiển thị = LỚP CHỮ của dự án (không phải phụ đề đốt), nên xem trước = bản xuất, sửa / hoàn tác được như mọi lớp:
 *   - "Song ngữ EN n": câu tiếng Anh, từ vựng tô màu riêng (chữ động `tung-tu` hiện cả câu ngay, mỗi từ một màu).
 *   - "Song ngữ VI n": bản dịch ngay dưới, font / cỡ / màu riêng.
 *   - "Từ mới n": thẻ "từ /IPA/ — nghĩa" bật lên ĐÚNG lúc từ được nói (mốc từng từ của Whisper).
 */
import { chuanTuEn } from './chamPhatAm';
import type { KetQuaCham } from './chamPhatAm';
import type { Lenh } from './lenh';

export const TEP_HOC_ANH = 'hoc-tieng-anh.json';
export const TEN_LOP_EN = 'Song ngữ EN ';
export const TEN_LOP_VI = 'Song ngữ VI ';
export const TEN_LOP_THE = 'Từ mới ';
/** Báo cho bảng "Học tiếng Anh" đọc lại sau khi công cụ Trợ lý đổi dữ liệu. */
export const SU_KIEN_HOC_ANH = 'ctlt-hoc-anh-doi';

export interface CauSongNgu { a: number; b: number; en: string; vi: string }
export interface TuVung { tu: string; nghia: string; ipa?: string }
export type CheDoThe = 'lan-dau' | 'moi-lan' | 'tat';

export interface KieuSongNgu {
  fontEn: string;
  coEn: number;
  mauEn: string;
  fontVi: string;
  coVi: number;
  mauVi: string;
  /** Màu tô từ vựng trong dòng tiếng Anh + chữ trên thẻ từ. */
  mauTuMoi: string;
  kieu: 'nen' | 'vien' | 'bong';
  viTri: 'duoi' | 'tren';
  /** Thẻ "từ /IPA/ — nghĩa": lần đầu từ được nói / mỗi lần / tắt. */
  the: CheDoThe;
  /** false = chỉ dòng tiếng Anh (luyện nghe). */
  hienVi: boolean;
}

export const KIEU_SONG_NGU_MAC_DINH: KieuSongNgu = {
  fontEn: 'Be Vietnam Pro', coEn: 50, mauEn: '#ffffff', fontVi: 'Be Vietnam Pro', coVi: 38, mauVi: '#f3c26b',
  mauTuMoi: '#ffe14d', kieu: 'nen', viTri: 'duoi', the: 'lan-dau', hienVi: true,
};

export interface KetQuaChamLuu { luc: string; nguon: string; ketQua: KetQuaCham }

export interface HocTiengAnh {
  phienBan: 1;
  cau: CauSongNgu[];
  tuVung: TuVung[];
  kieu: KieuSongNgu;
  /** Kịch bản dùng lần chấm gần nhất (đỡ dán lại). */
  kichBan?: string;
  cham?: KetQuaChamLuu;
}

export const hocAnhMoi = (): HocTiengAnh => ({ phienBan: 1, cau: [], tuVung: [], kieu: { ...KIEU_SONG_NGU_MAC_DINH } });

// ── Chuẩn hoá (main KHÔNG tin dữ liệu renderer gửi) ─────────────────────────

const chu = (v: unknown, md: string, toiDa: number): string => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b-\u001f]/g, '').slice(0, toiDa) : md);
const so = (v: unknown, md: number, a: number, b: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : md);
const mau = (v: unknown, md: string): string => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : md);
const mot = <T extends string>(v: unknown, ds: readonly T[], md: T): T => (ds.includes(v as T) ? (v as T) : md);

export function chuanHoaKieuSongNgu(v: unknown, cu: KieuSongNgu = KIEU_SONG_NGU_MAC_DINH): KieuSongNgu {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  return {
    fontEn: chu(o.fontEn, cu.fontEn, 60).trim() || cu.fontEn, coEn: so(o.coEn, cu.coEn, 16, 140), mauEn: mau(o.mauEn, cu.mauEn),
    fontVi: chu(o.fontVi, cu.fontVi, 60).trim() || cu.fontVi, coVi: so(o.coVi, cu.coVi, 14, 120), mauVi: mau(o.mauVi, cu.mauVi),
    mauTuMoi: mau(o.mauTuMoi, cu.mauTuMoi), kieu: mot(o.kieu, ['nen', 'vien', 'bong'] as const, cu.kieu),
    viTri: mot(o.viTri, ['duoi', 'tren'] as const, cu.viTri), the: mot(o.the, ['lan-dau', 'moi-lan', 'tat'] as const, cu.the),
    hienVi: typeof o.hienVi === 'boolean' ? o.hienVi : cu.hienVi,
  };
}

export function chuanHoaTuVung(v: unknown): TuVung | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const tu = chu(o.tu, '', 80).trim().replace(/\s+/g, ' ');
  if (!tu || !chuanTuEn(tu.split(' ')[0]).length) return null;
  const ipa = chu(o.ipa, '', 80).trim().replace(/^\/+|\/+$/g, '');
  return { tu, nghia: chu(o.nghia, '', 200).trim(), ...(ipa ? { ipa } : {}) };
}

export function chuanHoaHocAnh(v: unknown): HocTiengAnh {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const cau = (Array.isArray(o.cau) ? o.cau : []).slice(0, 5000).flatMap((x) => {
    if (!x || typeof x !== 'object') return [];
    const c = x as Record<string, unknown>;
    const a = so(c.a, -1, 0, 1e6);
    const b = so(c.b, -1, 0, 1e6);
    const en = chu(c.en, '', 600).trim();
    if (a < 0 || b <= a || !en) return [];
    return [{ a, b, en, vi: chu(c.vi, '', 600).trim() }];
  });
  const tuVung: TuVung[] = [];
  for (const x of Array.isArray(o.tuVung) ? o.tuVung.slice(0, 500) : []) {
    const t = chuanHoaTuVung(x);
    if (t && !tuVung.some((y) => y.tu.toLowerCase() === t.tu.toLowerCase())) tuVung.push(t);
  }
  const ch = o.cham as Record<string, unknown> | undefined;
  const coCham = ch && typeof ch === 'object' && typeof ch.luc === 'string' && ch.ketQua && typeof ch.ketQua === 'object'
    && Array.isArray((ch.ketQua as KetQuaCham).tu) && (ch.ketQua as KetQuaCham).tu.length <= 5000;
  const kichBan = chu(o.kichBan, '', 50_000);
  return {
    phienBan: 1, cau, tuVung, kieu: chuanHoaKieuSongNgu(o.kieu),
    ...(kichBan.trim() ? { kichBan } : {}),
    ...(coCham ? { cham: { luc: String(ch.luc).slice(0, 40), nguon: chu(ch.nguon, '', 200), ketQua: ch.ketQua as KetQuaCham } } : {}),
  };
}

/** Thêm / sửa một từ (trùng chữ, không phân biệt hoa thường ⇒ cập nhật nghĩa/IPA). `nghia` rỗng = giữ nghĩa cũ. */
export function themTuVung(ds: TuVung[], t: TuVung): TuVung[] {
  const i = ds.findIndex((x) => x.tu.toLowerCase() === t.tu.toLowerCase());
  if (i < 0) return [...ds, t];
  const cu = ds[i];
  return ds.map((x, k) => (k === i ? { tu: t.tu, nghia: t.nghia || cu.nghia, ...(t.ipa || cu.ipa ? { ipa: t.ipa || cu.ipa } : {}) } : x));
}

/**
 * Câu mới từ phụ đề tiếng Anh (Whisper / sửa tay) ⇒ giữ bản dịch cũ cho câu không đổi (cùng chữ, lệch giờ < 0,5 s;
 * hoặc cùng chữ và chữ đó chỉ có một câu).
 */
export function dongBoCau(cu: CauSongNgu[], moi: Array<{ a: number; b: number; en: string }>): CauSongNgu[] {
  const k = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  return moi.map((m) => {
    const cung = cu.filter((c) => k(c.en) === k(m.en) && c.vi);
    const gan = cung.find((c) => Math.abs(c.a - m.a) < 0.5) ?? (cung.length === 1 ? cung[0] : undefined);
    return { a: m.a, b: m.b, en: m.en, vi: gan?.vi ?? '' };
  });
}

// ── Khớp từ vựng ─────────────────────────────────────────────────────────────

/** Một từ chuẩn `w` có phải dạng của từ gốc `v` không (deploy ~ deploys/deployed/deploying; study ~ studies; make ~ making). */
export function cungGoc(w: string, v: string): boolean {
  if (w === v) return true;
  if (w.startsWith(v) && /^(?:s|es|ed|d|ing|'s|er|ers)$/.test(w.slice(v.length))) return true;
  if (v.endsWith('e') && w === `${v.slice(0, -1)}ing`) return true;
  if (v.endsWith('y') && (w === `${v.slice(0, -1)}ies` || w === `${v.slice(0, -1)}ied`)) return true;
  // Phụ âm cuối gấp đôi: run → running, stop → stopped.
  if (/[bdgklmnprt]$/.test(v) && (w === `${v}${v.slice(-1)}ing` || w === `${v}${v.slice(-1)}ed`)) return true;
  return false;
}

/** Chuỗi từ hiển thị ⇒ chỉ số từ vựng khớp ở mỗi từ (−1 = không). Cụm nhiều từ ("spin up") khớp liền nhau. */
export function khopTuVung(tuHienThi: string[], tuVung: TuVung[]): number[] {
  const chuan = tuHienThi.map((w) => chuanTuEn(w).join(' '));
  const ra = tuHienThi.map(() => -1);
  // Cụm dài khớp trước (để "pull request" thắng "request").
  const thuTu = tuVung.map((t, i) => ({ i, ph: t.tu.split(/\s+/).map((x) => chuanTuEn(x).join(' ')).filter(Boolean) })).sort((x, y) => y.ph.length - x.ph.length);
  for (const { i, ph } of thuTu) {
    if (!ph.length) continue;
    for (let k = 0; k + ph.length <= chuan.length; k += 1) {
      if (ra.slice(k, k + ph.length).some((x) => x >= 0)) continue;
      const ok = ph.every((p, j) => (j === ph.length - 1 ? cungGoc(chuan[k + j], p) : chuan[k + j] === p));
      if (ok) for (let j = 0; j < ph.length; j += 1) ra[k + j] = i;
    }
  }
  return ra;
}

// ── Lớp chữ trên timeline ────────────────────────────────────────────────────

export interface TuTl { a: number; b: number; w: string }

export interface DauVaoSongNgu {
  /** Câu theo GIÂY DỰNG (đã qua cắt / tốc độ). */
  cau: CauSongNgu[];
  /** Mốc từng từ theo giây dựng (rỗng ⇒ thẻ từ hiện ở đầu câu chứa từ). */
  tu: TuTl[];
  tuVung: TuVung[];
  kieu: KieuSongNgu;
  /** Tỉ lệ rộng / cao của khung xuất. */
  tiLe: number;
  /** Lớp khác đang chiếm nửa dưới khung (lower third, logo…): [a, b] giây dựng, `tren` = mép trên (0–1). */
  vatCan?: VatCan[];
}

export interface VatCan { a: number; b: number; tren: number }

/**
 * Vùng chiếm nửa dưới khung của các lớp KHÁC (không phải lớp song ngữ / thẻ từ) để phụ đề né lên trên.
 * Chữ không có `cao` ⇒ ước theo cỡ chữ × số dòng.
 */
export function vatCanDuoi(lop: ReadonlyArray<Record<string, unknown>>, tiLe: number): VatCan[] {
  const caoDv = tiLe >= 1 ? 1080 : 1080 / tiLe;
  const ds: VatCan[] = [];
  for (const l of lop) {
    const ten = typeof l.ten === 'string' ? l.ten : '';
    if (ten.startsWith(TEN_LOP_EN) || ten.startsWith(TEN_LOP_VI) || ten.startsWith(TEN_LOP_THE) || l.an === true) continue;
    if (l.loai !== 'chu' && l.loai !== 'hinh' && l.loai !== 'anh' && l.loai !== 'sticker') continue;
    const y = Number(l.y); const a = Number(l.batDau); const b = Number(l.ketThuc);
    if (!Number.isFinite(y) || !Number.isFinite(a) || !Number.isFinite(b) || y < 0.6) continue;
    const cao = typeof l.cao === 'number' ? l.cao
      : l.loai === 'chu' ? ((Number(l.co) || 48) * 1.32 * String(l.noiDung ?? '').split('\n').length) / caoDv : 0.1;
    if (cao >= 0.8) continue; // lớp phủ toàn khung (nền mờ, khung viền) không phải vật cản
    // Chỉ dải dưới thật sự (lower third, logo góc dưới). Chữ giữa khung (thẻ intro…) né lên sẽ đè lên chính nó.
    if (y - cao / 2 < 0.62) continue;
    ds.push({ a, b, tren: y - cao / 2 });
  }
  return ds;
}

export interface LopSongNgu { ten: string; lenh: Lenh }

/** Số ký tự một dòng vừa bề ngang khung (chữ thường ≈ 0,5 × cỡ mỗi ký tự, chừa lề 6 % mỗi bên). */
export function kyTuMoiDongKhung(co: number, tiLe: number): number {
  const rong = tiLe >= 1 ? 1080 * tiLe : 1080;
  return Math.max(10, Math.floor((rong * 0.88) / (co * 0.5)));
}

/** Ngắt dòng theo từ, tối đa `soDong` dòng (dòng cuối nhận phần còn lại). */
export function ngatDong(s: string, toiDa: number, soDong = 2): string {
  const ds: string[] = [];
  for (const w of s.trim().split(/\s+/).filter(Boolean)) {
    const cuoi = ds[ds.length - 1];
    if (cuoi !== undefined && ([...cuoi].length + 1 + [...w].length <= toiDa || ds.length >= soDong)) ds[ds.length - 1] = `${cuoi} ${w}`;
    else ds.push(w);
  }
  return ds.join('\n');
}

const vien = (k: KieuSongNgu, co: number) => ({
  vien: { bat: k.kieu === 'vien', mau: '#000000', day: Math.max(3, Math.round(co / 9)) },
  nen: { bat: k.kieu === 'nen', mau: '#000000', doMo: 0.55, bo: 10 },
  bong: k.kieu !== 'nen',
});

/**
 * Lệnh dựng phụ đề song ngữ + thẻ từ mới. Chiều cao dòng tính theo khung (cạnh ngắn = 1080 đơn vị cỡ chữ): dòng Việt
 * nằm sát mép (dọc: chừa 20 % dưới cho nút TikTok/Reels), dòng Anh ngay trên. Trả kèm TÊN lớp để dễ thay khi dựng lại.
 */
export function lenhSongNgu(v: DauVaoSongNgu): { lop: LopSongNgu[]; soCau: number; soThe: number; soTuTo: number } {
  const k = v.kieu;
  const doc = v.tiLe < 0.9;
  const caoDv = v.tiLe >= 1 ? 1080 : 1080 / v.tiLe;
  const dongCao = (co: number) => (co * 1.32) / caoDv;
  const le = doc ? 0.2 : 0.07;
  const lop: LopSongNgu[] = [];
  let soTuTo = 0;
  const cau = v.cau.filter((c) => c.b - c.a >= 0.05 && c.en.trim()).sort((x, y) => x.a - y.a);
  cau.forEach((c, i) => {
    const en = ngatDong(c.en, kyTuMoiDongKhung(k.coEn, v.tiLe));
    const vi = k.hienVi && c.vi ? ngatDong(c.vi, kyTuMoiDongKhung(k.coVi, v.tiLe)) : '';
    const nEn = en.split('\n').length;
    const nVi = vi ? vi.split('\n').length : 0;
    const hEn = nEn * dongCao(k.coEn);
    const hVi = nVi * dongCao(k.coVi);
    const khe = 0.012;
    let yEn: number;
    let yVi: number;
    if (k.viTri === 'tren') {
      yEn = (doc ? 0.13 : 0.06) + hEn / 2;
      yVi = yEn + hEn / 2 + khe + hVi / 2;
    } else {
      // Né lớp khác ở nửa dưới (lower third…) trong lúc câu hiện: đáy khối phụ đề đặt trên mép trên của chúng.
      // Chạm nhau dưới 0,3 s (lower third hiện ngay cuối câu) thì thôi — nhảy chỗ cả câu vì một khắc là tệ hơn.
      const can = (v.vatCan ?? []).filter((x) => Math.min(x.b, c.b) - Math.max(x.a, c.a) >= 0.3 && x.tren < 1 - le);
      const day = can.length ? Math.max(0.5, Math.min(...can.map((x) => x.tren)) - 0.015) : 1 - le;
      yVi = day - hVi / 2;
      yEn = (vi ? yVi - hVi / 2 - khe : day) - hEn / 2;
    }
    const tuHt = en.split(/\s+/).filter(Boolean);
    const khop = khopTuVung(tuHt, v.tuVung);
    const coTo = khop.some((x) => x >= 0) && tuHt.length <= 80;
    soTuTo += khop.filter((x) => x >= 0).length;
    // Kết thúc: kéo tới câu sau nếu khoảng nghỉ ngắn (đỡ nháy), tối đa +0,6 s.
    const sau = cau[i + 1]?.a ?? Infinity;
    const ketThuc = Math.max(c.b, Math.min(sau, c.b + 0.6));
    lop.push({
      ten: `${TEN_LOP_EN}${i + 1}`,
      lenh: {
        loai: 'themChu', noiDung: en, batDau: c.a, ketThuc,
        kieu: {
          font: k.fontEn, co: k.coEn, mau: k.mauEn, dam: true, x: 0.5, y: +yEn.toFixed(4), ...vien(k, k.coEn),
          ...(coTo ? { chuDong: { kieu: 'tung-tu', tu: tuHt.map(() => 0), daiTu: 0.04, mauTu: khop.map((x) => (x >= 0 ? k.mauTuMoi : k.mauEn)), nhoe: false } } : {}),
        },
      } as Lenh,
    });
    if (vi) {
      lop.push({
        ten: `${TEN_LOP_VI}${i + 1}`,
        lenh: { loai: 'themChu', noiDung: vi, batDau: c.a, ketThuc, kieu: { font: k.fontVi, co: k.coVi, mau: k.mauVi, dam: false, x: 0.5, y: +yVi.toFixed(4), ...vien(k, k.coVi) } } as Lenh,
      });
    }
  });

  // Thẻ từ mới — đúng lúc từ được nói.
  const the: Array<{ a: number; b: number; i: number }> = [];
  if (k.the !== 'tat' && v.tuVung.length) {
    const daCo = new Set<number>();
    if (v.tu.length) {
      const khop = khopTuVung(v.tu.map((x) => x.w), v.tuVung);
      for (let j = 0; j < khop.length; j += 1) {
        const i = khop[j];
        if (i < 0 || (j > 0 && khop[j - 1] === i)) continue; // cụm nhiều từ: lấy từ đầu
        if (k.the === 'lan-dau' && daCo.has(i)) continue;
        daCo.add(i);
        let cuoi = j;
        while (cuoi + 1 < khop.length && khop[cuoi + 1] === i) cuoi += 1;
        the.push({ a: v.tu[j].a, b: v.tu[cuoi].b, i });
      }
    } else {
      for (const c of cau) {
        const khop = khopTuVung(c.en.split(/\s+/), v.tuVung);
        for (const i of new Set(khop.filter((x) => x >= 0))) {
          if (k.the === 'lan-dau' && daCo.has(i)) continue;
          daCo.add(i);
          the.push({ a: c.a, b: c.a + 0.5, i });
        }
      }
    }
  }
  the.sort((x, y) => x.a - y.a);
  const coThe = Math.round(Math.max(k.coEn * 0.9, 34));
  the.forEach((t, n) => {
    const tv = v.tuVung[t.i];
    const sau = the[n + 1]?.a ?? Infinity;
    const ketThuc = Math.max(t.a + 1.2, Math.min(t.b + 2.5, sau - 0.05));
    const dong1 = `${tv.tu}${tv.ipa ? `  /${tv.ipa}/` : ''}`;
    lop.push({
      ten: `${TEN_LOP_THE}${n + 1}`,
      lenh: {
        loai: 'themChu', noiDung: tv.nghia ? `${dong1}\n${tv.nghia}` : dong1, batDau: +t.a.toFixed(3), ketThuc: +ketThuc.toFixed(3),
        kieu: {
          font: k.fontEn, co: coThe, mau: k.mauTuMoi, dam: true, x: 0.5, y: doc ? 0.24 : 0.14,
          vien: { bat: false, mau: '#000000', day: 4 }, nen: { bat: true, mau: '#000000', doMo: 0.7, bo: 18 }, bong: false,
          hoatHinh: { vao: 'nay', ra: 'mo', daiVao: 0.35, daiRa: 0.25 },
        },
      } as Lenh,
    });
  });
  return { lop, soCau: cau.length, soThe: the.length, soTuTo };
}

// ── Xuất tệp ────────────────────────────────────────────────────────────────

function moc(t: number, vtt: boolean): string {
  const ms = Math.max(0, Math.round(t * 1000));
  const p = (n: number, d = 2) => String(n).padStart(d, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor((ms % 3600000) / 60000))}:${p(Math.floor((ms % 60000) / 1000))}${vtt ? '.' : ','}${p(ms % 1000, 3)}`;
}

export type NgonXuat = 'ca-hai' | 'en' | 'vi';

/** Phụ đề .srt / .vtt — `ca-hai`: dòng Anh rồi dòng Việt trong cùng một mục (trình phát nào cũng hiện được). */
export function xuatPhuDeSongNgu(cau: CauSongNgu[], dinhDang: 'srt' | 'vtt', ngon: NgonXuat = 'ca-hai'): string {
  const ds = cau.filter((c) => (ngon === 'vi' ? c.vi : c.en).trim()).sort((x, y) => x.a - y.a);
  const than = ds.map((c, i) => {
    const dong = ngon === 'en' ? [c.en] : ngon === 'vi' ? [c.vi] : [c.en, c.vi].filter((x) => x.trim());
    const t = `${moc(c.a, dinhDang === 'vtt')} --> ${moc(c.b, dinhDang === 'vtt')}\n${dong.map((x) => x.replace(/\s*\n\s*/g, ' ').trim()).join('\n')}\n`;
    return dinhDang === 'srt' ? `${i + 1}\n${t}` : t;
  });
  return dinhDang === 'vtt' ? `WEBVTT\n\n${than.join('\n')}` : than.join('\n');
}

const tgNgan = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;

export interface DongTuVung { tu: string; ipa: string; nghia: string; viDu: string; viDuVi: string; moc: string }

/** Mỗi từ vựng + câu ví dụ đầu tiên trong video có chứa nó (câu theo giây dựng) + mốc. */
export function bangTuVung(tuVung: TuVung[], cau: CauSongNgu[]): DongTuVung[] {
  const ds = [...cau].sort((x, y) => x.a - y.a);
  return tuVung.map((t) => {
    const c = ds.find((x) => khopTuVung(x.en.split(/\s+/), [t]).some((k) => k === 0));
    return { tu: t.tu, ipa: t.ipa ? `/${t.ipa}/` : '', nghia: t.nghia, viDu: c?.en ?? '', viDuVi: c?.vi ?? '', moc: c ? tgNgan(c.a) : '' };
  });
}

const csv = (s: string) => (/[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
const tsv = (s: string) => s.replace(/[\t\r\n]+/g, ' ').trim();
const html = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Tô đậm từ vựng trong câu ví dụ (HTML cho Anki). */
function toDam(cauEn: string, t: TuVung): string {
  const tu = cauEn.split(/\s+/).filter(Boolean);
  const khop = khopTuVung(tu, [t]);
  return tu.map((w, i) => {
    if (khop[i] !== 0) return html(w);
    const m = /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u.exec(w);
    return m ? `${html(m[1])}<b>${html(m[2])}</b>${html(m[3])}` : `<b>${html(w)}</b>`;
  }).join(' ');
}

/**
 * Danh sách từ: `csv` (Excel/Sheets, có BOM UTF-8, dòng tiêu đề) hoặc `anki` (TSV + dòng chỉ thị `#separator:tab`,
 * `#html:true`, `#columns:` — Anki 2.1.54+ tự nhận cột khi Nhập tệp).
 */
export function xuatTuVung(tuVung: TuVung[], cau: CauSongNgu[], dinhDang: 'csv' | 'anki'): string {
  const bang = bangTuVung(tuVung, cau);
  if (dinhDang === 'csv') {
    const dau = ['Từ', 'IPA', 'Nghĩa', 'Câu ví dụ', 'Câu ví dụ (Việt)', 'Mốc thời gian'];
    return `﻿${[dau, ...bang.map((d) => [d.tu, d.ipa, d.nghia, d.viDu, d.viDuVi, d.moc])].map((r) => r.map(csv).join(',')).join('\r\n')}\r\n`;
  }
  const dong = bang.map((d, i) => [d.tu, d.ipa, d.nghia, d.viDu ? toDam(d.viDu, tuVung[i]) : '', html(d.viDuVi), d.moc].map(tsv).join('\t'));
  return `#separator:tab\n#html:true\n#columns:Tu\tIPA\tNghia\tViDu\tViDuViet\tMoc\n#tags:ct-studio tieng-anh\n${dong.join('\n')}\n`;
}
