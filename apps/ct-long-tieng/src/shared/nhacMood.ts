/**
 * K5 — NHẠC THEO MOOD (phần thuần, có test `nhacMood.test.ts`):
 *   • `phanTichNhac(pcm)`  — đo một bài từ PCM mono 22050 Hz: BPM bằng `nhip.ts` (đo thật, không mượn BPM kho), phách mạnh, độ to
 *                            theo giây, tâm phổ (độ sáng), "đoạn hay" (khúc năng lượng cao nhất) ⇒ CHỈ MỤC PHỤ của app (userData),
 *                            không sửa kho.json.
 *   • `moodCua(muc, cm)`   — thẻ mood + năng lượng 0..1 + nhịp chậm/vừa/nhanh + độ sáng 0..1 (từ thẻ kho + số đo).
 *   • `phanTichVideo(d)`   — nhịp lời, tỉ lệ có lời, độ dài, mật độ cắt, đoán loại video ⇒ mood + năng lượng + BPM nên dùng.
 *   • `goiYNhac(...)`      — chấm điểm cả kho, trả 3 bài (khác tệp, tối đa 2 bài một nhóm), kèm lý do + giấy phép.
 *   • `diemVaoRa(...)`     — điểm vào (một PHÁCH MẠNH) sao cho video phủ khúc hay nhất; fade cuối bắt đầu đúng phách và hết đúng lúc
 *                            video hết; bài ngắn hơn video ⇒ lặp.
 */
import type { CauTg, DuAn } from './duAn';
import type { MucKho } from './kho';
import { tongDaiChuoi } from './chuoi';
import { duongBaoKhoiAm, NHIP_TAN_SO, phatHienNhip, uocTempo } from './nhip';
import { tamPho, taoNgauNhien } from './amTuDong';

export interface ChiMucNhac {
  dai: number;
  /** BPM đo bằng nhip.ts (tự tương quan, không gợi ý). */
  bpm: number;
  /** BPM ghi trong kho (librosa) để đối chiếu, nếu có. */
  bpmKho?: number;
  /** Phách mạnh (giây trong tệp), lưới bám theo BPM đã đo. */
  downbeat: number[];
  /** Độ to RMS (dBFS) từng giây. */
  nl: number[];
  /** Tâm phổ trung bình (Hz). */
  sang: number;
  /** Khúc hay nhất [a, b] (giây trong tệp). */
  doanHay: [number, number];
}

const kep = (x: number, lo = 0, hi = 1): number => Math.max(lo, Math.min(hi, x));
const r2 = (x: number): number => Math.round(x * 100) / 100;

/** Gấp BPM về cùng quãng tám với `chuan` (×2 / ÷2) — so BPM đo với BPM kho. */
export function gapQuangTam(bpm: number, chuan: number): number {
  let b = bpm;
  while (b < chuan / Math.SQRT2) b *= 2;
  while (b > chuan * Math.SQRT2) b /= 2;
  return b;
}

export function phanTichNhac(pcm: Float32Array, bpmKho?: number | null): ChiMucNhac {
  const sr = NHIP_TAN_SO;
  const dai = pcm.length / sr;
  const { toan } = duongBaoKhoiAm(pcm);
  const bpm = toan.length >= 8 ? uocTempo(toan) : 0;
  const nhip = bpm > 0 ? phatHienNhip(pcm, bpm) : { bpm: 0, beat: [], downbeat: [] };
  const nl: number[] = [];
  for (let s = 0; s + 1 <= dai + 1e-6; s += 1) {
    let e = 0; const o = Math.round(s * sr); const n = Math.min(sr, pcm.length - o);
    for (let i = 0; i < n; i += 1) e += pcm[o + i] * pcm[o + i];
    nl.push(Math.round(10 * Math.log10(Math.max(1e-10, e / Math.max(1, n))) * 10) / 10);
  }
  return {
    dai: r2(dai), bpm: Math.round(bpm * 10) / 10, ...(bpmKho && bpmKho > 30 ? { bpmKho } : {}),
    downbeat: nhip.downbeat.map((x) => Math.round(x * 1000) / 1000), nl, sang: Math.round(tamPho(pcm, sr)), doanHay: doanHay(nl, dai),
  };
}

/** Khúc năng lượng trung bình cao nhất, dài min(30 s, 40 % bài) (≥ 8 s). */
export function doanHay(nl: number[], dai: number): [number, number] {
  const w = Math.max(1, Math.min(nl.length, Math.round(Math.max(8, Math.min(30, dai * 0.4)))));
  let tot = -Infinity; let a = 0;
  for (let i = 0; i + w <= nl.length; i += 1) {
    let s = 0; for (let k = i; k < i + w; k += 1) s += nl[k];
    if (s > tot) { tot = s; a = i; }
  }
  return [a, Math.min(dai, a + w)];
}

// ── Mood ─────────────────────────────────────────────────────────────────────────────────────────────────────────

export type Mood = 'vui-tuoi' | 'thu-gian' | 'hung-khoi' | 'hoi-hop' | 'manh-me' | 'dien-anh' | 'cong-nghe' | 'hai-huoc' | 'buon' | 'bi-an';
export const TEN_MOOD: Record<Mood, string> = {
  'vui-tuoi': 'Vui tươi', 'thu-gian': 'Thư giãn', 'hung-khoi': 'Hứng khởi', 'hoi-hop': 'Hồi hộp', 'manh-me': 'Mạnh mẽ',
  'dien-anh': 'Điện ảnh', 'cong-nghe': 'Công nghệ', 'hai-huoc': 'Hài hước', buon: 'Buồn / lắng', 'bi-an': 'Bí ẩn',
};
export const DS_MOOD = Object.keys(TEN_MOOD) as Mood[];

const MOOD_NHOM: Record<string, Mood[]> = {
  'lofi-hoc-tap': ['thu-gian'], 'vlog-du-lich': ['vui-tuoi'], 'soi-dong': ['manh-me', 'vui-tuoi'], 'hoi-hop': ['hoi-hop'], 'dien-anh': ['dien-anh'],
  'doanh-nghiep': ['cong-nghe', 'hung-khoi'], 'cong-nghe-dien-tu': ['cong-nghe'], 'hai-huoc': ['hai-huoc'], 'truyen-cam-hung': ['hung-khoi'], 'nhe-nhang': ['thu-gian'],
};
const MOOD_THE: Array<[RegExp, Mood]> = [
  [/^(bright|bouncy|grooving|happy|cheerful)$/, 'vui-tuoi'], [/^(uplifting|inspir|hopeful)/, 'hung-khoi'], [/^(relaxed|calming|calm|chill|lofi)/, 'thu-gian'],
  [/^(intense|driving|action|aggressive|energetic)/, 'manh-me'], [/^(dark|suspenseful|unnerving|eerie|tense)/, 'hoi-hop'], [/^(mysterious|mystical)/, 'bi-an'],
  [/^epic/, 'dien-anh'], [/^humorous|funny|quirky/, 'hai-huoc'], [/^(somber|sad|melanchol)/, 'buon'],
];

export interface MoodBai {
  mood: Mood[];
  /** 0..1: độ to (RMS các giây to) + BPM + độ sáng phổ. */
  nangLuong: number;
  nhip: 'cham' | 'vua' | 'nhanh';
  /** 0..1 theo tâm phổ. */
  sang: number;
  bpm: number | null;
}

/** RMS trung bình của nửa to hơn (dB). */
const nlTo = (nl: number[]): number => { const s = [...nl].sort((a, b) => b - a).slice(0, Math.max(1, Math.ceil(nl.length / 2))); return s.reduce((x, y) => x + y, 0) / s.length; };

export function moodCua(m: MucKho, cm: ChiMucNhac | null | undefined): MoodBai {
  const mood = new Set<Mood>(MOOD_NHOM[m.nhom] ?? []);
  for (const t of m.the) for (const [re, md] of MOOD_THE) if (re.test(t.toLowerCase())) mood.add(md);
  const bpm0 = cm?.bpm ? (cm.bpmKho ? gapQuangTam(cm.bpm, cm.bpmKho) : cm.bpm) : (m.bpm ?? null);
  // Đưa về khoảng nghe được 60–180 (kho có bài ghi 291 BPM = gấp đôi nhịp thật).
  const bpm = bpm0 ? (bpm0 >= 180 ? bpm0 / 2 : bpm0 < 60 ? bpm0 * 2 : bpm0) : null;
  const to = cm?.nl.length ? kep((nlTo(cm.nl) + 30) / 20) : kep(((m.doLonLUFS ?? -16) + 26) / 16);
  const nhanh = bpm ? kep((bpm - 70) / 80) : 0.5;
  const sang = cm ? kep((cm.sang - 700) / 2800) : 0.5;
  // Thẻ mạnh / dịu kéo năng lượng — số đo của bản master to vẫn có thể là một bài lofi.
  const keo = mood.has('manh-me') ? 0.12 : mood.has('thu-gian') || mood.has('buon') ? -0.12 : 0;
  const nangLuong = kep(0.45 * to + 0.3 * nhanh + 0.25 * sang + keo);
  return { mood: [...mood], nangLuong: r2(nangLuong), nhip: !bpm ? 'vua' : bpm < 90 ? 'cham' : bpm > 125 ? 'nhanh' : 'vua', sang: r2(sang), bpm: bpm ? Math.round(bpm) : null };
}

// ── Phân tích video ──────────────────────────────────────────────────────────────────────────────────────────────

export type LoaiVideo = 'bai-giang' | 'vlog' | 'reel' | 'review' | 'podcast' | 'hai' | 'dien-anh' | 'truyen-cam-hung';
export const TEN_LOAI_VIDEO: Record<LoaiVideo, string> = {
  'bai-giang': 'Bài giảng / hướng dẫn', vlog: 'Vlog', reel: 'Reels / TikTok / Shorts', review: 'Review / công nghệ', podcast: 'Podcast / nói chuyện',
  hai: 'Hài / meme', 'dien-anh': 'Điện ảnh / trailer', 'truyen-cam-hung': 'Truyền cảm hứng',
};
const MOOD_LOAI: Record<LoaiVideo, { mood: Mood[]; nl: number }> = {
  'bai-giang': { mood: ['thu-gian', 'cong-nghe', 'hung-khoi'], nl: 0.35 }, vlog: { mood: ['vui-tuoi', 'thu-gian'], nl: 0.5 },
  reel: { mood: ['vui-tuoi', 'manh-me', 'hai-huoc'], nl: 0.72 }, review: { mood: ['cong-nghe', 'vui-tuoi'], nl: 0.5 },
  podcast: { mood: ['thu-gian'], nl: 0.25 }, hai: { mood: ['hai-huoc', 'vui-tuoi'], nl: 0.6 },
  'dien-anh': { mood: ['dien-anh', 'hoi-hop'], nl: 0.65 }, 'truyen-cam-hung': { mood: ['hung-khoi', 'dien-anh'], nl: 0.55 },
};

export interface PhanTichVideo {
  tong: number;
  soCat: number;
  catMoiPhut: number;
  /** Tỉ lệ thời gian có lời 0..1 (theo câu phụ đề); null = chưa có phụ đề. */
  tiLeLoi: number | null;
  /** Từ / phút trong lúc nói. */
  tuMoiPhut: number | null;
  loai: LoaiVideo;
  doanLoai: boolean;
  mood: Mood[];
  nangLuong: number;
  bpm: number;
}

/** `cau` = câu phụ đề theo giây dựng (nếu có). `loai` người dùng nói rõ thì thắng phần đoán. */
export function phanTichVideo(d: DuAn, cau: CauTg[] = [], loai?: LoaiVideo | null): PhanTichVideo {
  const tong = tongDaiChuoi(d.chuoi);
  const soCat = Math.max(0, d.chuoi.length - 1);
  const catMoiPhut = tong > 0 ? (soCat * 60) / tong : 0;
  // Câu không chữ (đoạn có lời đo bằng độ to) vẫn tính tỉ lệ có lời, chỉ không tính được từ / phút.
  const coLoi = cau.filter((c) => c.ketThuc > c.batDau);
  const giayLoi = coLoi.reduce((s, c) => s + Math.max(0, Math.min(tong, c.ketThuc) - Math.max(0, c.batDau)), 0);
  const tiLeLoi = coLoi.length && tong > 0 ? kep(giayLoi / tong) : null;
  const coChu = coLoi.filter((c) => c.chu.trim());
  const giayChu = coChu.reduce((s, c) => s + Math.max(0, c.ketThuc - c.batDau), 0);
  const tu = coChu.reduce((s, c) => s + c.chu.trim().split(/\s+/).length, 0);
  const tuMoiPhut = giayChu > 1 ? Math.round((tu * 60) / giayChu) : null;
  const doan: LoaiVideo = (tiLeLoi ?? 0) > 0.6 && (catMoiPhut < 6 || (tiLeLoi ?? 0) > 0.85) ? (tong > 600 ? 'podcast' : 'bai-giang') : tong <= 75 && (catMoiPhut >= 8 || d.xuat.khung === '9:16') ? 'reel' : 'vlog';
  const l = loai && loai in MOOD_LOAI ? loai : doan;
  let nl = MOOD_LOAI[l].nl + kep((catMoiPhut - 8) / 40, -0.1, 0.15) - ((tiLeLoi ?? 0) > 0.7 ? 0.08 : 0);
  if ((tuMoiPhut ?? 0) > 170) nl += 0.05;
  const bpm = Math.round(kep(85 + catMoiPhut * 2.2 + (l === 'reel' ? 15 : 0), 70, 140));
  return { tong: r2(tong), soCat, catMoiPhut: Math.round(catMoiPhut * 10) / 10, tiLeLoi: tiLeLoi === null ? null : r2(tiLeLoi), tuMoiPhut, loai: l, doanLoai: !(loai && loai in MOOD_LOAI), mood: MOOD_LOAI[l].mood, nangLuong: r2(kep(nl)), bpm };
}

// ── Gợi ý + đặt bài ──────────────────────────────────────────────────────────────────────────────────────────────

export interface GoiYNhac {
  khoId: string;
  tep: string;
  ten: string;
  nhom: string;
  diem: number;
  ly: string[];
  mood: Mood[];
  nangLuong: number;
  bpm: number | null;
  dai: number;
  giayPhep: string;
  ghiNguon: string | null;
}

export interface YeuCauNhac {
  mood?: Mood[];
  /** 0..1 (thắng ước lượng từ video). */
  nangLuong?: number;
  loaiVideo?: LoaiVideo;
  seed?: number;
  /** Bỏ qua những bài này (vd đã gợi ý lần trước). */
  boQua?: string[];
}

export function goiYNhac(kho: MucKho[], chiMuc: Record<string, ChiMucNhac>, v: PhanTichVideo, yc: YeuCauNhac = {}, soLuong = 3): GoiYNhac[] {
  const muonMood = yc.mood?.length ? yc.mood : v.mood;
  const muonNl = typeof yc.nangLuong === 'number' ? kep(yc.nangLuong) : v.nangLuong;
  const rng = taoNgauNhien(yc.seed ?? 1);
  const ds: GoiYNhac[] = [];
  for (const m of kho) {
    if (m.loai !== 'nhac-nen' || !m.duongDan || (m.coTep === false && !m.taiVe) || yc.boQua?.includes(m.duongDan)) continue;
    const cm = chiMuc[m.duongDan] ?? null;
    const md = moodCua(m, cm);
    const dai = cm?.dai ?? m.thoiLuong ?? 0;
    if (dai < 8) continue;
    const trung = muonMood.filter((x) => md.mood.includes(x));
    const dMood = muonMood.length ? trung.reduce((s, x) => s + (x === muonMood[0] ? 1.4 : 1), 0) / (muonMood.length + 0.4) : 0.5;
    const dNl = 1 - Math.abs(md.nangLuong - muonNl) * 1.6;
    const dBpm = md.bpm ? 1 - Math.min(1, Math.abs(Math.log2(gapQuangTam(md.bpm, v.bpm) / v.bpm)) * 3) : 0.5;
    const dDai = dai >= v.tong ? 1 : 0.55;
    const loiNhieu = (v.tiLeLoi ?? 0) > 0.6 && md.sang > 0.7 ? -0.08 : 0;
    const diem = 0.45 * dMood + 0.3 * dNl + 0.1 * dBpm + 0.1 * dDai + loiNhieu + 0.03 * rng();
    const ly: string[] = [];
    if (trung.length) ly.push(`mood ${trung.map((x) => TEN_MOOD[x]).join(' + ')}`);
    ly.push(`năng lượng ${Math.round(md.nangLuong * 100)}% (muốn ${Math.round(muonNl * 100)}%)`);
    if (md.bpm) ly.push(`${md.bpm} BPM`);
    ly.push(dai >= v.tong ? `dài ${Math.round(dai)} s ≥ video` : `ngắn hơn video ⇒ lặp`);
    ds.push({ khoId: m.id, tep: m.duongDan, ten: m.tenVi || m.ten, nhom: m.nhom, diem: Math.round(diem * 1000) / 1000, ly, mood: md.mood, nangLuong: md.nangLuong, bpm: md.bpm, dai: r2(dai), giayPhep: m.giayPhep, ghiNguon: m.yeuCauGhiNguon ? m.cauGhiNguon : null });
  }
  ds.sort((a, b) => b.diem - a.diem || a.tep.localeCompare(b.tep));
  const ra: GoiYNhac[] = [];
  for (const x of ds) {
    if (ra.length >= soLuong) break;
    if (ra.filter((y) => y.nhom === x.nhom).length >= 2) continue;
    ra.push(x);
  }
  return ra;
}

export interface DatBai {
  /** Giây trong tệp bắt đầu phát (một phách mạnh). */
  a: number;
  batDau: number;
  ketThuc: number;
  lapLai: boolean;
  moVao: number;
  moRa: number;
  ly: string;
}

/**
 * Điểm vào/ra: bài dài hơn video ⇒ thử mọi phách mạnh làm điểm vào, chấm = năng lượng TB của khúc phủ + phần khúc hay nằm trong khúc
 * phủ + thưởng nếu kết thúc tự nhiên (hết bài ≤ 1 s sau video); fade cuối bắt đầu đúng một phách mạnh, dài 1,5–4,5 s, hết đúng lúc
 * video hết. Bài ngắn hơn ⇒ lặp từ đầu.
 */
export function diemVaoRa(cm: ChiMucNhac | null, daiTep: number, tong: number): DatBai {
  const dai = cm?.dai ?? daiTep;
  const mo = (x: number) => Math.round(x * 100) / 100;
  if (!cm || dai < tong + 0.5) return { a: 0, batDau: 0, ketThuc: mo(tong), lapLai: dai < tong, moVao: 0, moRa: mo(Math.min(3, tong / 4)), ly: dai < tong ? 'bài ngắn hơn video ⇒ lặp từ đầu, mờ dần cuối video' : 'phát từ đầu bài' };
  const nl = cm.nl; const nlMin = Math.min(...nl); const nlMax = Math.max(...nl);
  const chuan = (x: number) => (nlMax > nlMin ? (x - nlMin) / (nlMax - nlMin) : 0.5);
  const tb = (a: number, b: number) => { let s = 0; let n = 0; for (let i = Math.floor(a); i < Math.min(nl.length, Math.ceil(b)); i += 1) { s += chuan(nl[i]); n += 1; } return n ? s / n : 0; };
  const [ha, hb] = cm.doanHay;
  const ung = [0, ...cm.downbeat].filter((x) => x + tong <= dai + 1e-6);
  let tot = { a: 0, diem: -Infinity, tuNhien: false };
  for (const a of ung) {
    const b = a + tong;
    const phu = Math.max(0, Math.min(b, hb) - Math.max(a, ha)) / Math.max(1, hb - ha);
    const tuNhien = dai - b <= 1;
    const diem = tb(a, b) + 0.35 * phu + (tuNhien ? 0.12 : 0) - (a > 0 && a < 1 ? 0.05 : 0);
    if (diem > tot.diem + 1e-9) tot = { a, diem, tuNhien };
  }
  const a = tot.a;
  let moRa = Math.min(3, tong / 4);
  if (tot.tuNhien) moRa = Math.min(moRa, Math.max(0.5, dai - (a + tong) + 0.5));
  else {
    const db = cm.downbeat.map((x) => x - a).filter((x) => tong - x >= 1.5 && tong - x <= 4.5);
    if (db.length) moRa = tong - db[db.length - 1];
  }
  return {
    a: mo(a), batDau: 0, ketThuc: mo(tong), lapLai: false, moVao: a > 0.05 ? 0.3 : 0, moRa: mo(moRa),
    ly: `vào ở ${mo(a)} s (phách mạnh)${tot.tuNhien ? ', kết thúc theo đúng đoạn kết của bài' : ''}; khúc hay ${Math.round(ha)}–${Math.round(hb)} s ${a <= ha + 0.5 && a + tong >= hb - 0.5 ? 'nằm trọn trong video' : a >= ha - 0.5 && a + tong <= hb + 0.5 ? 'phủ trọn video' : 'được phủ một phần'}; mờ dần ${mo(moRa)} s cuối`,
  };
}
