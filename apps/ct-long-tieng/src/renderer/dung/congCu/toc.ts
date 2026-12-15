/**
 * Công cụ Trợ lý J7 — tốc độ: `toc_do` (speed ramp preset / đường tự chỉnh, cả clip hoặc một đoạn), `dong_bang`
 * (freeze frame), `chay_nguoc` (reverse). Mốc thời gian hiểu cách nói tự nhiên qua `shared/thoiGianNoi.ts` (M4):
 * "giây 3", "0:05", "1p05", "cảnh thứ 2", "2 giây cuối", "từ 3 tới 5"… Mỗi lần gọi là MỘT bước ⌘Z. Clip ngược / đóng
 * băng: chờ main dựng xong tệp (xem trước = bản xuất) rồi mới báo. Schema MCP: resources/mcp/cong-cu/toc.json.
 */
import { batDauClip, tongDaiChuoi, viTriTrongChuoi } from '../../../shared/chuoi';
import type { DuAn } from '../../../shared/duAn';
import { TIEN_TO_LUOT } from '../../../shared/lenh';
import { yeuCauJ7 } from '../../../shared/tepJ7';
import { giaiKhoang, giaiMoc, mmss, type NguCanhTg } from '../../../shared/thoiGianNoi';
import { daiDung, TEN_DUONG_CONG, type DuongCong } from '../../../shared/toc';
import { layLuotGop, type NguCanhTroLy } from '../troLyCongCu';
import { dungTepJ7 } from '../tocXem';
import type { XuLyCongCu } from './index';

const tron = (x: number) => Math.round(x * 1000) / 1000;
const so = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const gopMoi = () => layLuotGop() ?? `${TIEN_TO_LUOT}j7-${Date.now()}`;
const nguCanh = (d: DuAn, t: number): NguCanhTg => ({ tong: tongDaiChuoi(d.chuoi), dauClip: batDauClip(d.chuoi), dauPhat: t });

const BI_DANH: Array<[RegExp, DuongCong | 'deu']> = [
  [/^(?:deu|bo|khong|none|binh thuong|normal)$/, 'deu'], [/montage/, 'montage'], [/hero/, 'hero'], [/bullet/, 'bullet'],
  [/jump/, 'jump-cut'], [/flash.*(?:ra|out)/, 'flash-ra'], [/flash/, 'flash-vao'], [/^tang|cham.*nhanh/, 'tang'], [/^giam|nhanh.*cham/, 'giam'],
];
function presetTuChu(v: unknown): DuongCong | 'deu' | null | undefined {
  if (v === undefined) return undefined;
  if (v === null) return null;
  if (typeof v !== 'string') return undefined;
  if (v in TEN_DUONG_CONG) return v as DuongCong;
  const s = v.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').toLowerCase().trim();
  for (const [re, k] of BI_DANH) if (re.test(s)) return k;
  return undefined;
}

/** Bảng clip theo giây dựng (để AI kiểm kết quả). */
function bangClip(d: DuAn) {
  const dau = batDauClip(d.chuoi);
  return d.chuoi.map((c, i) => ({
    id: c.id, tu: tron(dau[i]), den: tron(dau[i] + daiDung(c)),
    ...(c.dongBang ? { dongBang: c.dongBang } : {}), ...(c.nguoc ? { nguoc: true } : {}),
    ...(c.duongCong ? { preset: c.duongCong } : {}), ...(c.diemToc ? { diem: c.diemToc } : {}), ...(c.cuaSo ? { khucCuaDuongCong: c.cuaSo.map(tron) } : {}),
    ...(c.toc && c.toc !== 1 ? { toc: c.toc } : {}), ...(c.tiengToc ? { tieng: c.tiengToc } : {}),
  }));
}

/** Chờ main dựng tệp ngược / khung đứng cho mọi clip J7 (xem trước + bản xuất dùng chung). */
async function choTepJ7(n: NguCanhTroLy, d: DuAn): Promise<string[]> {
  const loi: string[] = [];
  for (const c of d.chuoi) {
    const y = yeuCauJ7(c, c.nguon === '' && d.amThanh.ranh === 'viGoc' ? 'viGoc' : 'vi');
    if (!y) continue;
    const r = await dungTepJ7(n.mucId, y);
    if (r.loi) loi.push(`${c.id}: ${r.loi}`);
  }
  return loi;
}

/** Khoảng [a, b] giây dựng từ tham số tu/den/doan (chuỗi tự nhiên) — null = không có. */
function khoangTu(o: Record<string, unknown>, d: DuAn, t: number): { a: number; b: number; moTa: string } | { loi: string } | null {
  if (o.doan === undefined && o.tu === undefined && o.den === undefined) return null;
  const k = giaiKhoang({ doan: o.doan, tu: o.tu, den: o.den }, nguCanh(d, t));
  return k;
}

/** Tách tại a và b, trả id các clip nằm trọn trong [a, b]. */
function tachKhoang(n: NguCanhTroLy, gop: string, a: number, b: number): { d: DuAn; ids: string[] } {
  let d = n.duAn;
  for (const x of [a, b]) { const r = n.thucHien({ loai: 'catTai', t: x }, gop); if (!r.loi && r.duAn) d = r.duAn; }
  const dau = batDauClip(d.chuoi);
  return { d, ids: d.chuoi.filter((c, i) => dau[i] >= a - 0.06 && dau[i] + daiDung(c) <= b + 0.06).map((c) => c.id) };
}

const tocDo: XuLyCongCu = async (o, n) => {
  const gop = gopMoi();
  const tong0 = tongDaiChuoi(n.duAn.chuoi);
  const preset = presetTuChu(o.preset);
  if (o.preset !== undefined && preset === undefined) return { loi: `Không hiểu preset "${String(o.preset)}". Có: montage, hero, bullet, jump-cut, flash-vao (flash in), flash-ra (flash out), tang, giam, nhay-vao, nhay-ra, deu.` };
  let d = n.duAn;
  let ids: string[];
  let moTa = '';
  if (typeof o.clip === 'string' && d.chuoi.some((c) => c.id === o.clip)) ids = [o.clip];
  else {
    let k = khoangTu(o, d, n.t);
    if (!k && (o.moc !== undefined || o.t !== undefined || typeof o.clip === 'string')) {
      // "ở giây 3" ⇒ đoạn dai giây (mặc định 2) quanh mốc; "cảnh thứ 2" ⇒ cả cảnh.
      const v = o.moc ?? o.t ?? o.clip;
      if (typeof v === 'string' && /canh|clip|cảnh|shot/i.test(v)) k = giaiKhoang({ doan: v }, nguCanh(d, n.t));
      else {
        const m = giaiMoc(v, nguCanh(d, n.t));
        if ('loi' in m) return { loi: m.loi };
        const dai = so(o.dai) ? Math.max(0.3, o.dai) : 2;
        const tong = tongDaiChuoi(d.chuoi);
        k = { a: Math.max(0, m.t - dai / 2), b: Math.min(tong, m.t + dai / 2), moTa: `${dai} s quanh ${m.moTa}` };
      }
    }
    if (k && 'loi' in k) return { loi: k.loi };
    if (!k) {
      const vt = viTriTrongChuoi(d.chuoi, n.t);
      if (!vt) return { loi: 'Bản dựng trống.' };
      ids = [d.chuoi[vt.i].id];
      moTa = 'clip ở đầu phát';
    } else {
      const r = tachKhoang(n, gop, k.a, k.b);
      d = r.d; ids = r.ids; moTa = k.moTa;
      if (!ids.length) return { loi: `Khoảng ${moTa} quá ngắn.` };
    }
  }
  // diem [[t, tốc độ]]: t ≤ 1 ở mọi điểm ⇒ vị trí 0..1; có t > 1 ⇒ giây tính từ đầu đoạn (theo độ dài trước khi đổi).
  let diem: Array<[number, number]> | null | undefined;
  if (Array.isArray(o.diem)) {
    const ds = (o.diem as unknown[]).filter((p): p is [number, number] => Array.isArray(p) && so(p[0]) && so(p[1]));
    if (ds.length < 2) return { loi: 'diem cần ≥ 2 điểm [t, tốc độ].' };
    const tongDai = ids.reduce((s, id) => s + daiDung(d.chuoi.find((c) => c.id === id)!), 0);
    const laGiay = ds.some((p) => p[0] > 1);
    diem = ds.map(([t, v]) => [laGiay ? t / Math.max(0.05, tongDai) : t, v]);
  } else if (o.diem === null) diem = null;
  const loiDs: string[] = [];
  for (const id of ids) {
    const r = n.thucHien({
      loai: 'tocDo', id,
      ...(preset !== undefined ? { preset: preset === 'deu' ? null : preset } : {}),
      ...(diem !== undefined ? { diem } : {}),
      ...(so(o.toc) ? { toc: o.toc } : {}), ...(o.giuDai === true ? { giuDai: true } : {}),
      ...(o.tieng === 'giu' || o.tieng === 'tat-nhanh' || o.tieng === 'tat' ? { tieng: o.tieng } : {}),
      ...(typeof o.noiSuy === 'boolean' ? { noiSuy: o.noiSuy } : {}),
    }, gop);
    if (r.loi) loiDs.push(r.loi); else d = r.duAn;
  }
  if (loiDs.length === ids.length) return { loi: loiDs[0] };
  const bang = bangClip(d).filter((x) => ids.includes(x.id));
  return { ketQua: { ok: true, ...(moTa ? { doan: moTa } : {}), clip: bang, tong: `${mmss(tong0)} → ${mmss(tongDaiChuoi(d.chuoi))}`, ghiChu: 'tu/den = giây DỰNG. Chữ/mốc trong đoạn dời theo nội dung, phần sau dồn theo. Kiểm bằng xem_khung ở giữa đoạn.' } };
};

const dongBang: XuLyCongCu = async (o, n) => {
  const gop = gopMoi();
  const v = o.moc ?? o.t ?? o.luc;
  let T = n.t;
  let moTa = 'đầu phát';
  if (v !== undefined) {
    const m = giaiMoc(v, nguCanh(n.duAn, n.t));
    if ('loi' in m) return { loi: m.loi };
    T = m.t; moTa = m.moTa;
  }
  const r = n.thucHien({
    loai: 'dongBang', t: T, ...(so(o.dai) ? { dai: o.dai } : {}), ...(o.zoom === true ? { zoom: true } : {}),
    ...(typeof o.chu === 'string' && o.chu.trim() ? { chu: o.chu } : {}), ...(o.tatNhac === true ? { tatNhac: true } : {}),
  }, gop);
  if (r.loi) return { loi: r.loi };
  const loi = await choTepJ7(n, r.duAn);
  const kh = bangClip(r.duAn).find((x) => x.id === r.idMoi);
  return { ketQua: { ok: !loi.length, moc: moTa, khungDung: kh, tong: mmss(tongDaiChuoi(r.duAn.chuoi)), ...(loi.length ? { loiDungTep: loi } : {}), ghiChu: 'Phần sau lùi đúng độ dài đóng băng; lớp đang hiện ở mốc đó kéo dài qua đoạn đứng hình. Sửa: thuc_hien_lenh {loai:"dongBang", id, dai}.' } };
};

const chayNguoc: XuLyCongCu = async (o, n) => {
  const gop = gopMoi();
  let lenh: { loai: 'chayNguoc'; id?: string; tu?: number; den?: number; tieng?: 'giu' | 'tat'; bo?: boolean };
  let moTa = '';
  const tieng = o.tieng === 'tat' || o.tieng === 'giu' ? o.tieng : undefined;
  if (typeof o.clip === 'string' && n.duAn.chuoi.some((c) => c.id === o.clip)) { lenh = { loai: 'chayNguoc', id: o.clip }; moTa = `clip ${o.clip}`; }
  else {
    const k = khoangTu(o, n.duAn, n.t) ?? (typeof o.clip === 'string' ? giaiKhoang({ doan: o.clip }, nguCanh(n.duAn, n.t)) : null);
    if (k && 'loi' in k) return { loi: k.loi };
    if (k) { lenh = { loai: 'chayNguoc', tu: k.a, den: k.b }; moTa = k.moTa; }
    else {
      const vt = viTriTrongChuoi(n.duAn.chuoi, n.t);
      if (!vt) return { loi: 'Bản dựng trống.' };
      lenh = { loai: 'chayNguoc', id: n.duAn.chuoi[vt.i].id }; moTa = 'clip ở đầu phát';
    }
  }
  const r = n.thucHien({ ...lenh, ...(tieng ? { tieng } : {}), ...(o.bo === true ? { bo: true } : {}) }, gop);
  if (r.loi) return { loi: r.loi };
  const loi = await choTepJ7(n, r.duAn);
  const bang = bangClip(r.duAn).filter((x) => x.nguoc);
  return { ketQua: { ok: !loi.length, doan: moTa, clipNguoc: bang, ...(loi.length ? { loiDungTep: loi } : {}), ghiChu: 'Thời lượng không đổi. Tệp ngược đã dựng xong (chia đoạn, không tràn RAM) — xem trước = bản xuất.' } };
};

export const CONG_CU_TOC: Record<string, XuLyCongCu> = { toc_do: tocDo, dong_bang: dongBang, chay_nguoc: chayNguoc };
