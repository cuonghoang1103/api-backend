/**
 * Luật của bộ điều tiết hiệu ứng (25/12/2026). Thuần, không đụng trình duyệt, có test (luatMuot.test.ts). Phần đo và báo ở mucMay.ts.
 *
 * Bốn nấc, hạ theo thứ tự ít ai nhận ra. Nấc nào cũng còn CuongMini, tuyết và quà Noel:
 *   0 đủ hết · 1 bỏ lớp mờ của thanh trên (thứ tốn nhất ở máy không card đồ hoạ, layout/nav/nav.module.css), robot và tuyết thưa nhịp hơn · 2 bớt số bông · 3 tuyết đọng nằm yên, chỉ vài bông rơi, robot bày trò êm.
 * Hạ nhanh, nâng chậm. Nâng lên mà giật lại thì coi như máy này chỉ hợp nấc dưới, giữ tới hết phiên: không nhấp nháy giữa hai nấc.
 */
export type Nac = 0 | 1 | 2 | 3;
export const NAC_CUOI = 3;
/** Êm chừng này rồi mới thử nâng một nấc. */
export const EM_BAO_LAU = 60_000;
/** Vừa nâng mà giật lại trong khoảng này thì khoá trần. */
export const THU_NANG = 90_000;

export interface Doan { /** phần khung bị chậm, 0 tới 1 */ giat: number; /** khung dài nhất, ms */ max: number; so: number }
/** Một đoạn cuộn. Màn 30 Hz (điện thoại tiết kiệm pin) khung nào cũng 33 ms và đều nhau: đó là nhịp của màn, không phải giật. */
export function doDoan(ds: readonly number[]): Doan | null {
  if (ds.length < 12) return null; const x = [...ds].sort((a, b) => a - b), p = (q: number) => x[Math.min(x.length - 1, Math.floor(q * x.length))]; const giua = p(0.5), deu = p(0.9) / Math.max(1, p(0.1)) < 1.3, nguong = deu && giua > 25 && giua < 36 ? giua * 1.5 : 25;
  return { giat: ds.filter((v) => v > nguong).length / ds.length, max: x[x.length - 1], so: ds.length };
}
export type Hang = 'em' | 'hoi' | 'giat' | 'nang';
/** em: gần như không ai thấy · hoi: có vài khung, chưa làm gì · giat: thấy được · nang: phải hạ ngay */
export const xepHang = (d: Doan): Hang => (d.giat >= 0.34 ? 'nang' : d.giat >= 0.1 ? 'giat' : d.giat >= 0.03 ? 'hoi' : 'em');

export interface TrangThai {
  nac: Nac; /** nấc nhẹ nhất từng bị trả về sau khi thử nâng: không nâng lên trên nữa */ san: Nac; /** số đoạn giật liền nhau */ lien: number; /** êm từ lúc nào, null = chưa êm */ emTu: number | null; /** lần cuối nâng nấc */ lucNang: number | null;
  /** đoạn giật ngay trước lần hạ gần nhất, để biết hạ có đỡ không */ truocHa: number | null; /** hạ rồi mà không đỡ bao nhiêu lần: lỗi không ở hiệu ứng (máy đang bận, hoặc chính trang nặng) */ khongDo: number;
}
export const BAT_DAU = (nac: Nac = 0, san: Nac = 0): TrangThai => ({ nac, san, lien: 0, emTu: null, lucNang: null, truocHa: null, khongDo: 0 });
/** Nấc đã học được thì nhớ cho lần mở sau, viết gọn "nấc,sàn,lúc nào". Quá hạn này thì bỏ sàn, để máy đã khoẻ lại có đường lên. */
export const HAN_NHO = 7 * 86_400_000;
export const vietNho = (t: TrangThai, luc: number): string => `${t.nac},${t.san},${Math.round(luc)}`;
/**
 * Bắt đầu một lần mở trang. `mem`: máy vẽ trang bằng phần mềm (không dùng card đồ hoạ), thì vào nấc 1 ngay và không thử lên nấc 0: thứ nấc 1 bỏ là lớp mờ,
 * máy loại này không kham nổi (đo web thật: 5 tới 35% khung giật vì nó).
 */
export function moDau(tho: string | null, mem: boolean, nay: number): TrangThai {
  const m = /^([0-3]),([0-3]),(\d{1,15})$/.exec(tho ?? ''); const nen: Nac = mem ? 1 : 0; const lon = (a: number): Nac => Math.max(a, nen) as Nac; if (!m) return BAT_DAU(nen, nen);
  const cu = nay - Number(m[3]); return BAT_DAU(lon(Number(m[1])), lon(cu >= 0 && cu < HAN_NHO ? Number(m[2]) : 0));
}
/** Tên bộ vẽ WebGL cho biết đang vẽ bằng phần mềm. Không có WebGL cũng coi là vậy. */
export const veBangPhanMem = (ten: string | null): boolean => ten === null || /swiftshader|llvmpipe|softpipe|software|basic render/i.test(ten);

const ha = (t: TrangThai, giat: number, nay: number): TrangThai => {
  if (t.nac >= NAC_CUOI) return { ...t, lien: 0, emTu: null }; const nac = (t.nac + 1) as Nac; const vuaNang = t.lucNang !== null && nay - t.lucNang < THU_NANG;
  return { ...t, nac, san: vuaNang ? nac : t.san, lien: 0, emTu: null, lucNang: null, truocHa: giat };
};
/** Thêm một đoạn đo vào, ra trạng thái mới. */
export function buoc(t: TrangThai, d: Doan, nay: number): TrangThai {
  const h = xepHang(d);
  if (h === 'em' || h === 'hoi') {
    const emTu = h === 'em' ? t.emTu ?? nay : t.emTu === null ? null : t.emTu; const s: TrangThai = { ...t, lien: 0, emTu, ...(h === 'em' && { truocHa: null, khongDo: 0 }) };
    if (h === 'em' && s.nac > s.san && emTu !== null && nay - emTu >= EM_BAO_LAU) return { ...s, nac: (s.nac - 1) as Nac, emTu: nay, lucNang: nay };
    return s;
  }
  /* Vừa hạ mà vẫn giật y như cũ hai lần: hiệu ứng không phải thủ phạm. Đứng ở nấc này, đừng gọt thêm của người dùng; êm lại thì nâng như thường. */
  let k = t; if (t.truocHa !== null) { const do2 = d.giat < t.truocHa * 0.75; k = { ...t, truocHa: null, khongDo: do2 ? 0 : t.khongDo + 1 }; }
  if (k.khongDo >= 2 && k.nac >= 2) return { ...k, lien: 0, emTu: null };
  if (h === 'nang') return ha(k, d.giat, nay); const lien = k.lien + 1; return lien >= 2 ? ha({ ...k, lien }, d.giat, nay) : { ...k, lien, emTu: null };
}
/** Hiệu ứng tự báo lúc đứng yên: gom đủ chừng này khung mới tính là một đoạn. Trễ quá 28 ms hoặc vẽ quá 6 ms là một khung chậm. */
export const GOM = 40;
export const khungCham = (tre: number, ve: number): boolean => tre > 28 || ve > 6;

// ── Mỗi nấc làm gì ──
/** Khoảng cách giữa hai khung của robot, xe, sao nhân với số này. */
export const NHIP_NAC = [1, 1.35, 1.8, 2.4] as const;
/** Phần số bông tuyết rơi còn lại. */
export const TUYET_NAC = [1, 1, 0.6, 0.3] as const;
/** Bao nhiêu bông còn rơi trong lúc trang đang cuộn. */
export const CUON_NAC = [24, 14, 8, 5] as const;
