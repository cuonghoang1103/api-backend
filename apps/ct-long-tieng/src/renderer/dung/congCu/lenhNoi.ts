/**
 * M1/M4 (15/12/2026) — công cụ Trợ lý cho LỆNH TỰ NHIÊN kiểu người dùng gõ hằng ngày, nhận thời gian dạng chữ
 * ("23s", "1:05", "1p05", "1 phút 5 giây", "cảnh thứ 3", "từ chỗ mình nói 'Docker' tới hết câu" — shared/thoiGianNoi.ts),
 * mọi mốc là giây TRÊN TIMELINE ĐANG XEM:
 *  - xoa_doan       xoá một khoảng, đóng khoảng trống (nhạc nền chạy liền, lớp dời theo); > 10 s ⇒ cần người dùng xác nhận.
 *  - chuyen_canh    đặt / đổi / bỏ chuyển cảnh ở MỘT chỗ cắt (gần mốc, "đó" = chỗ vừa nhắc / có chuyển cảnh / gần đầu phát) hoặc mọi chỗ.
 *  - cat_theo_nhip  tách clip trên mỗi N nhịp (cần bat_nhip trước) — "cắt cảnh theo nhịp", "mỗi 2 nhịp đổi 1 cảnh".
 *  - tim_moc        chỉ ĐỌC: một câu thời gian ⇒ giây dựng + lời nói trong khoảng (để nhắc lại cho người dùng).
 * Cùng tệp: chặn XOÁ DÀI > 10 s qua thuc_hien_lenh (catBoDoan / catDauCuoi / tachXoa / xoaClip) và đổi tham số thời gian dạng
 * chữ của mọi công cụ sang số (`chuanHoaThoiGianThamSo`). Schema MCP: resources/mcp/cong-cu/lenh-noi.json.
 */
import type { Lenh } from '../../../shared/lenh';
import { TIEN_TO_LUOT } from '../../../shared/lenh';
import { batDauClip, tongDaiChuoi } from '../../../shared/chuoi';
import { tuTrenTimeline } from '../../../shared/phuDeDong';
import { daiDung } from '../../../shared/toc';
import { boDauTg, docGiay, giaiKhoang, giaiMoc, mmss, type NguCanhTg } from '../../../shared/thoiGianNoi';
import type { NguCanhTroLy } from '../troLyCongCu';
import type { XuLyCongCu } from './index';
import { docTuNguon } from './loi';

const tl = () => import('../troLyCongCu');
const tron = (x: number): number => Math.round(x * 1000) / 1000;
/** Xoá một khoảng LIỀN dài hơn ngưỡng này (giây) ⇒ phải nhắc lại + chờ người dùng đồng ý. */
export const NGUONG_XAC_NHAN = 10;

async function nguCanhTg(n: NguCanhTroLy, coTu = true): Promise<NguCanhTg> {
  const d = n.duAn;
  const tu = coTu ? await docTuNguon(n.mucId, d.chuoi).then(({ tu: m }) => tuTrenTimeline(d.chuoi, (x) => m.get(x))).catch(() => []) : [];
  return { tong: tongDaiChuoi(d.chuoi), dauClip: batDauClip(d.chuoi), dauPhat: n.t, tu };
}

/** Lời nói trong [a, b] giây dựng (từng từ nếu có, không thì theo câu phụ đề). */
function loiTrong(n: NguCanhTroLy, c: NguCanhTg, a: number, b: number): string {
  const tu = (c.tu ?? []).filter((x) => (x.a + x.b) / 2 >= a && (x.a + x.b) / 2 <= b).map((x) => x.w);
  const s = tu.length ? tu.join(' ') : n.cauVi.filter((x) => x.ketThuc > a && x.batDau < b).map((x) => x.chu).join(' ');
  return s.length > 320 ? `${s.slice(0, 300)}…` : s || '(không có lời)';
}

// ── Xác nhận xoá dài ──
interface ChoXacNhan { muc: string; a: number; b: number; luot: string | null; luc: number }
const choXacNhan = new Map<string, ChoXacNhan>();
const HET_HAN_MS = 30 * 60_000;
const taoMa = () => Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
const trung = (e: ChoXacNhan, muc: string, a: number, b: number, sai = 0.3) => e.muc === muc && Math.abs(e.a - a) < sai && Math.abs(e.b - b) < sai;

/**
 * null = được xoá; còn lại là kết quả trả cho AI (cần xác nhận / mã sai). Mã chỉ dùng được ở LƯỢT SAU (sau khi người dùng
 * trả lời) — lượt trong app có khoá `luot:ai-…` riêng; Claude Code ngoài app (khoá `luot:mcp-…` gộp theo nhịp) ⇒ ≥ 8 s.
 */
export async function kiemXacNhanXoa(n: NguCanhTroLy, a: number, b: number, xacNhan: unknown, c?: NguCanhTg): Promise<{ ketQua?: unknown; loi?: string } | null> {
  if (b - a <= NGUONG_XAC_NHAN) return null;
  const luot = (await tl()).layLuotGop();
  const bayGio = Date.now();
  for (const [k, e] of choXacNhan) if (bayGio - e.luc > HET_HAN_MS) choXacNhan.delete(k);
  if (typeof xacNhan === 'string' && xacNhan.trim()) {
    const ma = xacNhan.trim().toUpperCase();
    const e = choXacNhan.get(ma);
    if (!e) return { loi: `Mã xác nhận "${xacNhan}" không có hoặc đã hết hạn — gọi lại KHÔNG kèm xacNhan để lấy mã mới rồi hỏi người dùng.` };
    if (!trung(e, n.mucId, a, b, 1.5)) return { loi: `Mã "${ma}" là cho khoảng ${mmss(e.a)}–${mmss(e.b)}, không phải ${mmss(a)}–${mmss(b)}.` };
    const cungLuot = luot !== null && e.luot === luot && !(luot.includes('mcp-') && bayGio - e.luc >= 8000);
    if (cungLuot || (luot === null && e.luot === null && bayGio - e.luc < 8000)) {
      return { loi: 'Chưa được dùng mã: người dùng CHƯA trả lời. Nhắc lại khoảng sẽ xoá (mm:ss–mm:ss + lời trong khoảng), hỏi họ có đồng ý không rồi DỪNG lượt này; chỉ khi họ đồng ý ở tin nhắn sau mới gọi lại kèm xacNhan.' };
    }
    choXacNhan.delete(ma);
    return null;
  }
  const ctx = c ?? await nguCanhTg(n);
  let ma = [...choXacNhan].find(([, e]) => trung(e, n.mucId, a, b))?.[0];
  const cu = !!ma && choXacNhan.get(ma!)!.luot !== luot;
  if (!ma) { ma = taoMa(); choXacNhan.set(ma, { muc: n.mucId, a, b, luot, luc: bayGio }); }
  return {
    ketQua: {
      canXacNhan: true, ma, khoang: `${mmss(a)}–${mmss(b)}`, dai: tron(b - a), loi: loiTrong(n, ctx, a, b),
      huongDan: cu
        ? `Mã ${ma} đã được hỏi ở tin nhắn trước. Nếu người dùng VỪA đồng ý thì gọi lại y nguyên kèm xacNhan: "${ma}"; nếu chưa hỏi rõ thì hỏi lại.`
        : `XOÁ DÀI ${tron(b - a)} s — CHƯA XOÁ. Nhắc lại cho người dùng: sẽ xoá ${mmss(a)}–${mmss(b)} (lời trong khoảng ở trên), hỏi có đồng ý không rồi KẾT THÚC lượt. Khi họ đồng ý (tin nhắn sau), gọi lại y nguyên kèm xacNhan: "${ma}".`,
    },
  };
}

/** Khoảng xoá LIỀN dài nhất của một loạt lệnh (giây dựng, theo dự án hiện tại) — để chặn xoá dài qua thuc_hien_lenh. */
export function khoangXoaDai(ds: Lenh[], d: NguCanhTroLy['duAn']): { a: number; b: number } | null {
  const tong = tongDaiChuoi(d.chuoi);
  const dau = batDauClip(d.chuoi);
  let lon: { a: number; b: number } | null = null;
  const xet = (a: number, b: number) => { if (b - a > NGUONG_XAC_NHAN && (!lon || b - a > lon.b - lon.a)) lon = { a, b }; };
  const so = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
  for (const l of ds) {
    if (l.loai === 'catBoDoan' && so(l.a) && so(l.b)) xet(Math.max(0, Math.min(l.a, l.b)), Math.min(tong, Math.max(l.a, l.b)));
    if (l.loai === 'catDauCuoi') { if (so(l.dau) && l.dau > 0) xet(0, Math.min(tong, l.dau)); if (so(l.cuoi) && l.cuoi < tong) xet(Math.max(0, l.cuoi), tong); }
    if (l.loai === 'tachXoa' && so(l.t)) { if (l.phia === 'truoc') xet(0, Math.min(tong, l.t)); else xet(Math.max(0, l.t), tong); }
    if (l.loai === 'xoaClip') { const i = d.chuoi.findIndex((c) => c.id === l.id); if (i >= 0) xet(dau[i], dau[i] + daiDung(d.chuoi[i])); }
  }
  return lon;
}

/** Gọi từ thuc_hien_lenh: null = chạy được; khác = trả cho AI (cần xác nhận). */
export async function kiemXoaDaiLenh(ds: Lenh[], n: NguCanhTroLy, xacNhan: unknown): Promise<{ ketQua?: unknown; loi?: string } | null> {
  const k = khoangXoaDai(ds, n.duAn);
  return k ? kiemXacNhanXoa(n, k.a, k.b, xacNhan) : null;
}

// ── Tham số thời gian dạng chữ ⇒ số (mọi công cụ) ──
const KHOA_TG = ['batDau', 'ketThuc', 't', 'luc'];
const KHOA_TG_LENH = ['a', 'b', 't', 'batDau', 'ketThuc', 'dau', 'cuoi'];
/** Công cụ tự đọc thời gian dạng chữ (có ngữ cảnh) — không đổi trước. */
export const TU_DOC_THOI_GIAN = new Set(['xoa_doan', 'chuyen_canh', 'cat_theo_nhip', 'tim_moc']);

/**
 * Đổi các tham số thời gian là CHUỖI ("1:05", "1p05", "45s"…) sang giây. Trả `{ o }` đã đổi, hoặc `{ loi }` khi có chuỗi
 * không hiểu (thay vì lệnh lặng lẽ bỏ qua). Không đụng tham số khác (tim, tu của xoa_theo_loi…).
 */
export function chuanHoaThoiGianThamSo(ten: string, o: Record<string, unknown>): { o: Record<string, unknown> } | { loi: string } {
  if (TU_DOC_THOI_GIAN.has(ten)) return { o };
  const doi = (x: Record<string, unknown>, khoa: string[], noi: string): string | null => {
    for (const k of khoa) {
      const v = x[k];
      if (typeof v === 'string') {
        const g = docGiay(v);
        if (g === null) return `Không hiểu mốc thời gian "${v}" ở ${noi}${k}. Dùng số giây hoặc "0:23" · "1:05" · "1p05" · "1 phút 5 giây" · "1m5s".`;
        x[k] = g;
      } else if (Array.isArray(v) && v.some((y) => typeof y === 'string')) {
        const ra = v.map((y) => (typeof y === 'string' ? docGiay(y) : y));
        if (ra.some((y) => y === null)) return `Không hiểu mốc thời gian trong ${noi}${k}.`;
        x[k] = ra;
      }
    }
    return null;
  };
  const x = { ...o };
  const l1 = doi(x, KHOA_TG, '');
  if (l1) return { loi: l1 };
  if (ten === 'thuc_hien_lenh' && x.lenh) {
    const ds = (Array.isArray(x.lenh) ? x.lenh : [x.lenh]).map((l) => (l && typeof l === 'object' ? { ...(l as Record<string, unknown>) } : l));
    for (const l of ds) {
      if (!l || typeof l !== 'object') continue;
      const e = doi(l as Record<string, unknown>, KHOA_TG_LENH, `lệnh ${(l as { loai?: string }).loai}.`);
      if (e) return { loi: e };
      gomKieuChu(l as Record<string, unknown>);
    }
    x.lenh = Array.isArray(x.lenh) ? ds : ds[0];
  }
  return { o: x };
}

// ── themChu: thuộc tính kiểu ghi phẳng / màu bằng tên ⇒ đúng chỗ ──
const KHOA_KIEU_CHU = ['font', 'co', 'mau', 'dam', 'nghieng', 'canh', 'vien', 'nen', 'bong', 'x', 'y', 'doMo'];
const MAU_TEN: Array<[RegExp, string]> = [
  [/^(?:vang|yellow)$/, '#ffe14d'], [/^(?:do|red)$/, '#ff3b30'], [/^(?:trang|white)$/, '#ffffff'], [/^(?:den|black)$/, '#000000'],
  [/^(?:xanh la|xanh luc|green)$/, '#34c759'], [/^(?:xanh|xanh duong|xanh nuoc bien|blue)$/, '#0a84ff'], [/^(?:cam|orange)$/, '#ff9500'],
  [/^(?:hong|pink)$/, '#ff6fae'], [/^(?:tim|purple)$/, '#af52de'], [/^(?:xam|grey|gray)$/, '#8e8e93'],
];
/** Tên màu ("vàng", "yellow") ⇒ #rrggbb; giữ nguyên nếu đã là mã màu / không nhận ra. */
export function mauTuChu(v: unknown): unknown {
  if (typeof v !== 'string' || v.startsWith('#')) return v;
  const s = boDauTg(v);
  for (const [re, h] of MAU_TEN) if (re.test(s)) return h;
  return v;
}
/**
 * Mô hình hay ghi {loai:'themChu', noiDung, mau:'vàng', y:0.5} — thuộc tính kiểu ở cấp đầu bị lớp lệnh BỎ QUA (chữ ra
 * trắng, sai chỗ). Gom chúng vào `kieu` và đổi tên màu sang mã (M1/M2, 15/12).
 */
export function gomKieuChu(l: Record<string, unknown>): void {
  if (l.loai !== 'themChu' && l.loai !== 'themChu3d') return;
  const k = { ...((l.kieu && typeof l.kieu === 'object' ? l.kieu : {}) as Record<string, unknown>) };
  for (const x of KHOA_KIEU_CHU) if (x in l) { if (!(x in k)) k[x] = l[x]; delete l[x]; }
  if ('mau' in k) k.mau = mauTuChu(k.mau);
  if (k.vien && typeof k.vien === 'object') (k.vien as Record<string, unknown>).mau = mauTuChu((k.vien as Record<string, unknown>).mau);
  if (Object.keys(k).length) l.kieu = k;
}

// ── Chuyển cảnh ──
const BI_DANH_CHUYEN: Array<[RegExp, string | null]> = [
  [/^(?:bo|khong|tat|cat thang|none|null|xoa|bo di)$/, null],
  [/whip.*phai|quet.*phai|lia.*phai|phai/, 'whip-phai'],
  [/whip|quet|lia nhanh|vut|swish/, 'whip-trai'],
  [/zoom|phong/, 'zoom'],
  [/glitch|nhieu|loi hinh/, 'glitch'],
  [/flash|chop|trang/, 'flash'],
  [/den|black|toi/, 'den'],
  [/mo|fade|dissolve|hoa tan|cross|mo cheo|mo dan/, 'mo'],
  [/xoay|spin|quay/, 'spin'],
  [/blur|nhoe/, 'blur'],
];
/** Tên chuyển cảnh người dùng gõ ⇒ kiểu của lệnh (undefined = không hiểu, null = bỏ). */
export function kieuChuyenTuChu(v: unknown): string | null | undefined {
  if (v === null) return null;
  if (typeof v !== 'string') return undefined;
  if (/^(?:xfade|gl):/.test(v.trim())) return v.trim();
  const s = boDauTg(v).replace(/\b(?:nhanh|cham|kieu|chuyen canh|hieu ung)\b/g, '').trim();
  if (['whip-trai', 'whip-phai', 'zoom', 'blur', 'spin', 'glitch', 'flash', 'den', 'mo'].includes(s)) return s;
  for (const [re, k] of BI_DANH_CHUYEN) if (re.test(s)) return k;
  return undefined;
}

/** Chỗ cắt "vừa nhắc" theo mục (nhớ trong phiên app) — để hiểu "chuyển cảnh đó". */
const choCatVuaNhac = new Map<string, number>();

const xoaDoan: XuLyCongCu = async (o, n) => {
  const c = await nguCanhTg(n);
  const k = giaiKhoang({ doan: o.doan, tu: o.tu, den: o.den }, c);
  if ('loi' in k) return { loi: k.loi };
  const xn = await kiemXacNhanXoa(n, k.a, k.b, o.xacNhan, c);
  if (xn) return xn;
  const loi = loiTrong(n, c, k.a, k.b);
  const r = n.thucHien({ loai: 'catBoDoan', a: k.a, b: k.b }, (await tl()).layLuotGop() ?? `ai-${Date.now()}`);
  if (r.loi) return { loi: r.loi };
  const nhac = r.duAn.amPhu.filter((x) => x.kieu === 'nhac');
  return {
    ketQua: {
      ok: true, daXoa: `${mmss(k.a)}–${mmss(k.b)}`, moTa: k.moTa, dai: tron(k.b - k.a), loiDaXoa: loi,
      tong: `${mmss(c.tong)} → ${mmss(tongDaiChuoi(r.duAn.chuoi))}`,
      ghiChu: `Phần sau dồn lên (không để khoảng trống)${nhac.length ? '; nhạc nền vẫn chạy liền qua chỗ cắt' : ''}. Mốc sau chỗ xoá đều lùi ${tron(k.b - k.a)} s.`,
    },
  };
};

const chuyenCanh: XuLyCongCu = async (o, n) => {
  const gop = (await tl()).layLuotGop() ?? `ai-${Date.now()}`;
  const kieu = o.kieu === undefined ? undefined : kieuChuyenTuChu(o.kieu);
  if (o.kieu !== undefined && kieu === undefined) return { loi: `Không hiểu kiểu chuyển cảnh "${String(o.kieu)}". Có: whip (whip-trai/whip-phai), zoom, mo (mờ chéo), den (qua đen), flash (chớp trắng), glitch, spin (xoay), blur (nhoè), "bo" = cắt thẳng; hoặc kieuChuyen từ doc_kho {loai: "chuyen-canh"}.` };
  const chu = typeof o.kieu === 'string' ? boDauTg(o.kieu) : '';
  const dai = typeof o.dai === 'number' ? Math.max(0.1, Math.min(2, o.dai)) : /nhanh/.test(chu) ? 0.3 : /cham/.test(chu) ? 0.9 : undefined;
  const d = n.duAn;
  const dau = batDauClip(d.chuoi);
  const cats = dau.slice(1);
  if (!cats.length && o.taoCat !== true) return { loi: 'Bản dựng chỉ có một clip — chưa có chỗ cắt nào để đặt chuyển cảnh. Tách clip trước (catTai) hoặc gọi lại với luc + taoCat: true.' };
  if (o.tatCa === true) {
    if (kieu === undefined) return { loi: 'Cần kieu cho mọi chỗ cắt.' };
    const r = n.thucHien({ loai: 'chuyenCanhTatCa', kieu, dai: dai ?? 0.5 }, gop);
    return r.loi ? { loi: r.loi } : { ketQua: { ok: true, choCat: cats.map(mmss), chuyen: kieu ? { kieu, dai: dai ?? 0.5 } : 'cắt thẳng' } };
  }
  let t: number | null = null;
  const lucChu = typeof o.luc === 'string' ? boDauTg(o.luc) : '';
  const laDo = o.luc === undefined || o.luc === null || /^(?:do|nay|kia|vua roi|vua nhac|vua them|hien tai)$/.test(lucChu);
  if (!laDo) {
    const c = await nguCanhTg(n, false);
    const m = giaiMoc(o.luc, c);
    if ('loi' in m) return { loi: m.loi };
    t = m.t;
  } else {
    const nho = choCatVuaNhac.get(n.mucId);
    const coChuyen = d.chuoi.map((x, i) => (i > 0 && x.chuyen ? dau[i] : null)).filter((x): x is number => x !== null);
    if (nho !== undefined && cats.some((x) => Math.abs(x - nho) < 0.3)) t = nho;
    else if (coChuyen.length === 1) t = coChuyen[0];
    else {
      const gan = cats.reduce((p, x) => (Math.abs(x - n.t) < Math.abs(p - n.t) ? x : p), cats[0]);
      if (cats.length === 1 || Math.abs(gan - n.t) <= 3) t = gan;
      else return { loi: `Chưa rõ chuyển cảnh nào: bản dựng có ${cats.length} chỗ cắt (${cats.map(mmss).join(', ')})${coChuyen.length ? `, đang có chuyển cảnh ở ${coChuyen.map(mmss).join(', ')}` : ''}. Hỏi người dùng chỗ nào, hoặc truyền luc.` };
    }
  }
  let j = cats.findIndex((x) => Math.abs(x - t!) <= 2);
  if (j >= 0) j = cats.reduce((p, x, i) => (Math.abs(x - t!) < Math.abs(cats[p] - t!) ? i : p), j);
  if (j < 0) {
    if (o.taoCat !== true) return { loi: `Không có chỗ cắt nào gần ${mmss(t!)} (các chỗ cắt: ${cats.map(mmss).join(', ') || 'chưa có'}). Muốn tách clip ở ${mmss(t!)} rồi đặt chuyển cảnh ở đó thì gọi lại kèm taoCat: true.` };
    const r = n.thucHien({ loai: 'catTai', t: t! }, gop);
    if (r.loi) return { loi: r.loi };
  }
  const d2 = n.duAn;
  const dau2 = batDauClip(d2.chuoi);
  const i = j >= 0 ? j + 1 : dau2.findIndex((x) => Math.abs(x - t!) < 0.06);
  const clip = d2.chuoi[i];
  if (!clip || i < 1) return { loi: 'Không tìm được clip sau chỗ cắt.' };
  const cu = clip.chuyen;
  const kieuMoi = kieu === undefined ? cu?.kieu : kieu;
  if (kieuMoi === undefined) return { loi: `Chỗ cắt ${mmss(dau2[i])} chưa có chuyển cảnh — cần kieu.` };
  const r = n.thucHien({ loai: 'suaClip', id: clip.id, chuyen: kieuMoi === null ? null : { kieu: kieuMoi, dai: dai ?? cu?.dai ?? 0.5 } }, gop);
  if (r.loi) return { loi: r.loi };
  choCatVuaNhac.set(n.mucId, dau2[i]);
  const sau = n.duAn.chuoi[i];
  return { ketQua: { ok: true, choCat: mmss(dau2[i]), clip: clip.id, truoc: cu ?? 'cắt thẳng', sau: sau.chuyen ?? 'cắt thẳng', moiChoCat: dau2.slice(1).map(mmss) } };
};

const catTheoNhip: XuLyCongCu = async (o, n) => {
  const d = n.duAn;
  const beat = d.danhDau.filter((x) => x.loai === 'beat' || x.loai === 'downbeat').map((x) => x.t).sort((a, b) => a - b);
  const down = new Set(d.danhDau.filter((x) => x.loai === 'downbeat').map((x) => tron(x.t)));
  if (beat.length < 2) return { loi: 'Chưa có mốc nhịp — gọi bat_nhip trước (nhạc nền) rồi gọi lại.' };
  const moiN = typeof o.moiN === 'number' && o.moiN >= 1 ? Math.round(o.moiN) : 4;
  const c = await nguCanhTg(n, false);
  const giai = (v: unknown, md: number) => { if (v === undefined) return md; const m = giaiMoc(v, c); return 'loi' in m ? NaN : m.t; };
  const tu = giai(o.tu, 0);
  const den = giai(o.den, c.tong);
  if (!Number.isFinite(tu) || !Number.isFinite(den)) return { loi: 'Không hiểu tu/den (giây dựng hoặc "1:05").' };
  const trong = beat.filter((t) => t >= tu - 0.01 && t <= den);
  // Bắt đầu từ phách mạnh đầu tiên trong khoảng (nếu có) cho cắt "vào nhịp".
  const k0 = Math.max(0, trong.findIndex((t) => down.has(tron(t))));
  const moc = trong.filter((_t, i) => i >= k0 && (i - k0) % moiN === 0).filter((t) => t > 0.2 && t < c.tong - 0.2).slice(0, 240);
  const gop = (await tl()).layLuotGop() ?? `ai-${Date.now()}`;
  let so = 0;
  for (const t of moc) {
    if (batDauClip(n.duAn.chuoi).some((x) => Math.abs(x - t) < 0.06)) { so += 1; continue; }
    if (!n.thucHien({ loai: 'catTai', t }, gop).loi) so += 1;
  }
  // Một nguồn ⇒ đổi khung nhẹ xen kẽ (zoom vào / ra) để mỗi chỗ cắt thấy được "đổi cảnh".
  let doi = 0;
  if (o.doiCanh !== false && new Set(n.duAn.chuoi.map((x) => x.nguon)).size === 1) {
    const dau = batDauClip(n.duAn.chuoi);
    n.duAn.chuoi.forEach((x, i) => {
      if (dau[i] < tu - 0.01 || dau[i] >= den || x.chuyenDong) return;
      n.thucHien({ loai: 'suaClip', id: x.id, chuyenDong: i % 2 ? 'zoom-ra' : 'zoom-vao' }, gop);
      doi += 1;
    });
  }
  const kc = moc.length > 1 ? (moc[moc.length - 1] - moc[0]) / (moc.length - 1) : 0;
  return { ketQua: { ok: true, choCat: so, moiN, tu: mmss(tu), den: mmss(Math.min(den, c.tong)), cachNhau: `${tron(kc)} s`, dauTien: moc.slice(0, 6).map(mmss), ...(doi ? { ghiChu: `Một nguồn video ⇒ xen kẽ zoom vào / ra trên ${doi} clip để mỗi chỗ cắt đổi khung thấy rõ (bỏ bằng doiCanh: false).` } : {}) } };
};

const timMoc: XuLyCongCu = async (o, n) => {
  const c = await nguCanhTg(n);
  const k = typeof o.cau === 'string' && (/\b(?:tu|den|toi)\b|[-–~→]|canh|clip|dau$|cuoi$|cau/.test(boDauTg(o.cau))) ? giaiKhoang({ doan: o.cau }, c) : null;
  if (k && !('loi' in k)) return { ketQua: { tu: tron(k.a), den: tron(k.b), khoang: `${mmss(k.a)}–${mmss(k.b)}`, dai: tron(k.b - k.a), moTa: k.moTa, loi: loiTrong(n, c, k.a, k.b) } };
  const m = giaiMoc(o.cau, c);
  if ('loi' in m) return { loi: k && 'loi' in k ? k.loi : m.loi };
  return { ketQua: { t: tron(m.t), moc: mmss(m.t), moTa: m.moTa, loiQuanh: loiTrong(n, c, m.t - 2, m.t + 2) } };
};

export const CONG_CU_LENH_NOI: Record<string, XuLyCongCu> = { xoa_doan: xoaDoan, chuyen_canh: chuyenCanh, cat_theo_nhip: catTheoNhip, tim_moc: timMoc };

// Móc thử (CDP, bộ kiểm scripts/kiem-ai): gửi một câu y như ô chat Trợ lý — một khoá ⌘Z cho cả lượt.
if (typeof window !== 'undefined') {
  (window as unknown as Record<string, unknown>).__ctltHoiThu = async (cau: string, phien: string, tiep: boolean, model?: string, nao?: string) => {
    const { datLuotGop } = await tl();
    datLuotGop(`${TIEN_TO_LUOT}ai-${Date.now()}`);
    try {
      return await (nao === 'cuongmini' ? window.ctlt.troLyMayChuHoi(cau, phien, tiep) : window.ctlt.troLyHoi(cau, phien, tiep, model || undefined));
    } finally { datLuotGop(null); }
  };
}
