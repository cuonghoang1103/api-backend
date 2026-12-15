/**
 * J5 — công cụ Trợ lý cho MIXER.
 *  - mixer  {hanhDong: xem | dat | preset}  đọc / chỉnh dải kênh (giong | nhac | sfx | master) qua lớp lệnh (một bước ⌘Z, gộp trong lượt).
 *  - do_am  dựng riêng phần tiếng như bản xuất rồi đo bằng ffmpeg ebur128: LUFS + đỉnh của TỪNG kênh (sau dải kênh, trước trộn)
 *           và của bản trộn cuối; `buoc` > 0 ⇒ kèm độ to tức thời theo thời gian; kèm số đang hiện trên đồng hồ xem trước.
 */
import { TIEN_TO_LUOT } from '../../../shared/lenh';
import { coSolo, DAI_MAC_DINH, KENH, MASTER_MAC_DINH, PRESET_KENH, TEN_KENH, type DaiKenh, type KenhId, type Mixer } from '../../../shared/mixer';
import { dapTuyenEq } from '../../../shared/mixerDsp';
import { layLuotGop } from '../troLyCongCu';
import { docDongHo, KENH_DO, type KenhDo } from '../mixerDoThi';
import { ngheBat as ngheDangBat } from '../ngheNhuXuat';
import type { XuLyCongCu } from './index';

const GHI_CHU = 'Kênh: giong = tiếng rãnh chính sau làm sạch (video / lồng tiếng / mic rời), nhac = mọi nhạc nền (trước ducking), sfx = hiệu ứng + tiếng video phủ. Thứ tự: EQ → nén → cổng ồn → de-esser → chặn đỉnh → cần gạt → pan (−100 trái … +100 phải, kiểu cân bằng). Solo: có kênh solo ⇒ kênh không solo im (imViSolo: true). Master: cần gạt amLuong đứng trước chuẩn hoá LUFS + chặn đỉnh. Xem trước (bật "Nghe như bản xuất") chạy cùng thuật toán với bộ lọc ffmpeg của bản xuất.';
const r1 = (x: number | null | undefined) => (x === null || x === undefined || !Number.isFinite(x) ? null : Math.round(x * 10) / 10);
const laKenh = (x: unknown): x is KenhId | 'master' => x === 'master' || KENH.includes(x as KenhId);

function tomTatDai(d: DaiKenh) {
  return {
    preset: d.preset ?? null, amLuong: d.amLuong, tat: d.tat, pan: d.pan ?? 0, solo: !!d.solo,
    eq: d.eq.bat ? { bang: d.eq.bang, dapTuyenDb: Object.fromEntries([100, 250, 1000, 3500, 8000].map((f) => [f, r1(dapTuyenEq(d.eq.bang, f))])) } : false,
    nen: d.nen.bat ? d.nen : false, cong: d.cong.bat ? d.cong : false, deEss: d.deEss.bat ? d.deEss : false, chan: d.chan.bat ? d.chan : false,
  };
}
function xem(n: { duAn: { amThanh: { mixer?: Mixer; chuanHoa: boolean } } }) {
  const mx = n.duAn.amThanh.mixer;
  const solo = coSolo(mx);
  return {
    coMixer: !!mx,
    kenh: Object.fromEntries(KENH.map((k) => [k, { ten: TEN_KENH[k], ...tomTatDai(mx?.kenh[k] ?? DAI_MAC_DINH), macDinh: !mx?.kenh[k], ...(solo && !mx?.kenh[k]?.solo ? { imViSolo: true } : {}) }])),
    master: { amLuong: 0, ...(mx?.master ?? MASTER_MAC_DINH), chuanHoa: n.duAn.amThanh.chuanHoa },
    preset: PRESET_KENH.map((p) => ({ ma: p.ma, ten: p.ten, hopVoi: p.hopVoi, moTa: p.moTa })),
    ghiChu: GHI_CHU,
  };
}

const mixer: XuLyCongCu = async (o, n) => {
  const hd = typeof o.hanhDong === 'string' ? o.hanhDong : 'xem';
  if (hd === 'xem') return { ketQua: xem(n) };
  const gop = layLuotGop() ?? `${TIEN_TO_LUOT}mixer-${Date.now()}`;
  if (hd === 'preset') {
    if (!KENH.includes(o.kenh as KenhId)) return { loi: 'kenh phải là giong | nhac | sfx.' };
    const k = n.thucHien({ loai: 'apPresetKenh', kenh: o.kenh as KenhId, preset: typeof o.preset === 'string' && o.preset ? o.preset : null }, gop);
    return k.loi ? { loi: k.loi } : { ketQua: { daAp: true, ...xem({ duAn: k.duAn ?? n.duAn }) } };
  }
  if (hd === 'dat') {
    if (!laKenh(o.kenh)) return { loi: 'kenh phải là giong | nhac | sfx | master.' };
    if (!o.thayDoi || typeof o.thayDoi !== 'object') return { loi: 'Thiếu thayDoi (vd {amLuong: -3}, {pan: -100}, {solo: true} hoặc {nen: {bat: true, nguong: -20, tiLe: 3}}; master: {amLuong: -6}).' };
    const k = n.thucHien({ loai: 'datKenhAm', kenh: o.kenh, thayDoi: o.thayDoi as Record<string, unknown> }, gop);
    return k.loi ? { loi: k.loi } : { ketQua: { daAp: true, ...xem({ duAn: k.duAn ?? n.duAn }) } };
  }
  return { loi: 'hanhDong phải là xem | dat | preset.' };
};

const doAm: XuLyCongCu = async (o, n) => {
  if (n.duAn.amThanh.ranh === 'tat' && !n.duAn.amPhu.length) return { loi: 'Dự án không có tiếng nào để đo.' };
  const buoc = typeof o.buoc === 'number' && o.buoc > 0 ? Math.max(0.1, Math.min(10, o.buoc)) : 0;
  const r = await window.ctlt.doAmKenh(n.mucId, n.duAn, buoc);
  if (!r.ok || !r.do) return { loi: r.loi ?? 'Không đo được.' };
  const tu = typeof o.tu === 'number' ? o.tu : -Infinity;
  const den = typeof o.den === 'number' ? o.den : Infinity;
  const kenh = Object.fromEntries(Object.entries(r.do.kenh).map(([k, d]) => [k, d ? {
    lufs: r1(d.lufs), dinhThat: r1(d.dinhThat), dinhMau: r1(d.dinh), lra: r1(d.lra), tucThoiMax: r1(d.mMax),
    ...(d.theoGiay && d.buoc ? { theoGio: d.theoGiay.map((v, i) => [Math.round(i * d.buoc! * 10) / 10, r1(v)] as [number, number | null]).filter((p) => p[0] >= tu && p[0] <= den) } : {}),
  } : null]));
  const dongHo = ngheDangBat() ? Object.fromEntries(KENH_DO.map((id: KenhDo) => { const s = docDongHo(id); return [id, { dinhGiu: r1(s.dinhGiuDb), M: r1(s.mLufs), S: r1(s.sLufs) }]; })) : null;
  return {
    ketQua: {
      tong: r.tong, mucTieuLufs: r.do.mucTieu, kenh,
      banXuatGanNhat: r.banXuat ? { tep: r.banXuat.tep ?? null, luc: r.banXuat.luc, master: r.banXuat.kenh.master ? { lufs: r1(r.banXuat.kenh.master.lufs), dinhThat: r1(r.banXuat.kenh.master.dinhThat) } : null } : null,
      dongHoXemTruoc: dongHo,
      ghiChu: 'Đo bằng ffmpeg ebur128 trên đúng chuỗi tiếng của bản xuất: từng kênh đo SAU dải kênh (trước ducking / trộn), master = bản trộn cuối sau chuẩn hoá + chặn đỉnh. theoGio = [giây dựng, LUFS tức thời 400 ms].',
    },
  };
};

export const CONG_CU_MIXER: Record<string, XuLyCongCu> = { mixer, do_am: doAm };
