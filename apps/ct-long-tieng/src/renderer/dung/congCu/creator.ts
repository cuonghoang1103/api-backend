/**
 * Công cụ Trợ lý K2 — hiệu ứng creator: `velocity_theo_nhac` (velocity edit cả timeline theo nhịp nhạc: chọn nhạc → bắt nhịp →
 * ramp tốc độ J7 từng khúc → punch / chớp ở phách mạnh → chuyển cảnh ở chỗ nối có sẵn → motion blur), `hieu_ung_tai` (punch /
 * rung / chớp / tách màu / glitch ở một mốc nói tự nhiên) và `hieu_ung_creator` (motion blur, rò sáng, chuyển cảnh liền mạch,
 * hiệu ứng theo nhịp). Mỗi lần gọi là MỘT bước ⌘Z. Dò nhịp dùng lại `bat_nhip`, nhạc dùng lại `them_tu_kho` / `chon_nhac`,
 * tốc độ dùng lại đường cong J7 (lệnh `tocDo`). Schema MCP: resources/mcp/cong-cu/creator.json.
 */
import { batDauClip, tongDaiChuoi } from '../../../shared/chuoi';
import { khoangNhoe, MUC_VELOCITY, type MucVelocity } from '../../../shared/creator';
import type { DuAn } from '../../../shared/duAn';
import { CHUYEN_SAN, giaiChuyen, KIEU_CU, soKhungNhoe, type KieuCu } from '../../../shared/hieuUng';
import { TIEN_TO_LUOT, type Lenh } from '../../../shared/lenh';
import { giaiMoc, mmss, type NguCanhTg } from '../../../shared/thoiGianNoi';
import { daiDung } from '../../../shared/toc';
import { datLuotGop, layLuotGop, xuLyCongCuTroLy, type NguCanhTroLy } from '../troLyCongCu';
import type { XuLyCongCu } from './index';

const so = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const tron = (x: number) => Math.round(x * 1000) / 1000;
const boDau = (v: string) => v.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').toLowerCase().trim();
const nguCanh = (d: DuAn, t: number): NguCanhTg => ({ tong: tongDaiChuoi(d.chuoi), dauClip: batDauClip(d.chuoi), dauPhat: t });

/** Chạy `viec` trong MỘT lượt gộp (dùng lại lượt của AI nếu đang có) ⇒ cả chuỗi là một bước ⌘Z. */
async function trongMotLuot<T>(viec: (gop: string) => Promise<T>): Promise<T> {
  const cu = layLuotGop();
  const gop = cu ?? `${TIEN_TO_LUOT}k2-${Date.now()}`;
  datLuotGop(gop);
  try { return await viec(gop); } finally { datLuotGop(cu); }
}
/** Dự án mới nhất (ngữ cảnh `n.duAn` là ảnh chụp lúc gọi): một lệnh không đổi gì trả về trạng thái hiện tại. */
const duAnNay = (n: NguCanhTroLy, gop: string): DuAn => n.thucHien({ loai: 'datHieuUngNhip', thayDoi: {} }, gop).duAn ?? n.duAn;

function mucTuChu(v: unknown): MucVelocity {
  if (typeof v !== 'string') return 'vua';
  const s = boDau(v);
  if (s in MUC_VELOCITY) return s as MucVelocity;
  return /manh|strong|hard|gat|nhieu/.test(s) ? 'manh' : /nhe|soft|light|it/.test(s) ? 'nhe' : 'vua';
}

/** Tên chuyển cảnh nói tự nhiên ⇒ kiểu của app. "liền mạch / seamless" ưu tiên GL trong kho, không có kho thì kiểu dựng sẵn. */
const CHUYEN_NOI: Array<[RegExp, string, string]> = [
  [/whip.*(len|up)|lia.*len/, 'whip-len', 'gl:WhipTilt'], [/whip.*(xuong|down)|lia.*xuong/, 'whip-xuong', 'gl:WhipTilt'],
  [/whip.*(phai|right)|lia.*phai/, 'whip-phai', 'gl:WhipPan'], [/whip.*spin/, 'spin', 'gl:WhipSpin'], [/whip|lia/, 'whip-trai', 'gl:WhipPan'],
  [/zoom/, 'zoom', 'gl:CrossZoom'], [/spin|xoay/, 'spin', 'gl:WhipSpin'], [/glitch/, 'glitch', 'gl:GlitchMemories'],
  [/flash|chop/, 'flash', 'flash'], [/blur|nhoe/, 'blur', 'blur'], [/den|black/, 'den', 'den'], [/^mo$|fade|mo cheo/, 'mo', 'mo'],
];
export function chuyenTuChu(v: unknown, coGL: (ten: string) => boolean): string | null | undefined | { loi: string } {
  if (v === undefined) return undefined;
  if (v === null || v === false) return null;
  if (typeof v !== 'string') return undefined;
  if (giaiChuyen(v)) return v;
  const s = boDau(v);
  if (/^(khong|bo|none|tat|cat thang)$/.test(s)) return null;
  const lien = /lien mach|seamless|muot/.test(s);
  for (const [re, san, gl] of CHUYEN_NOI) if (re.test(s)) return lien && gl.startsWith('gl:') && coGL(gl.slice(3)) ? gl : san;
  if (lien) return coGL('CrossZoom') ? 'gl:CrossZoom' : 'zoom';
  return { loi: `Không hiểu chuyển cảnh "${v}". Có: ${Object.keys(CHUYEN_SAN).join(', ')}, gl:<Tên trong kho>, xfade:<tên>; thêm "liền mạch" để lấy bản GL (whip / zoom / spin).` };
}
const coGLTrongKho = (n: NguCanhTroLy) => (ten: string) => n.kho.some((m) => m.loai === 'chuyen-canh' && m.coTep !== false && new RegExp(`/${ten}\\.glsl$`).test(m.duongDan ?? ''));

function kieuCuTuChu(v: unknown): KieuCu | null {
  if (typeof v !== 'string') return null;
  if ((KIEU_CU as string[]).includes(v)) return v as KieuCu;
  const s = boDau(v);
  return /glitch|nhieu/.test(s) ? 'glitch' : /rgb|tach mau|split/.test(s) ? 'rgb' : /flash|chop|loe/.test(s) ? 'chop' : /shake|rung|lac/.test(s) ? 'rung' : /punch|zoom|giat|dap/.test(s) ? 'punch' : null;
}

const velocityTheoNhac: XuLyCongCu = (o, n) => trongMotLuot(async (gop) => {
  if (!n.duAn.chuoi.length) return { loi: 'Bản dựng trống.' };
  const buoc: string[] = [];
  // 1. Nhạc: id âm thanh phụ đang có / id kho / mô tả; chưa có nhạc nào ⇒ để chon_nhac chọn bài hợp video.
  let d = n.duAn;
  let amId = typeof o.nhac === 'string' ? d.amPhu.find((a) => a.id === o.nhac && a.kieu === 'nhac')?.id : undefined;
  if (!amId && typeof o.nhac === 'string' && o.nhac.trim()) {
    const truoc = new Set(d.amPhu.map((a) => a.id));
    const r = await xuLyCongCuTroLy('them_tu_kho', n.kho.some((m) => m.id === o.nhac) ? { id: o.nhac } : { tim: o.nhac, loai: 'nhac' }, n);
    if (r.loi) return { loi: `Nhạc: ${r.loi}` };
    d = duAnNay(n, gop);
    amId = d.amPhu.find((a) => !truoc.has(a.id) && a.kieu === 'nhac')?.id;
    buoc.push(`thêm nhạc "${d.amPhu.find((a) => a.id === amId)?.ten ?? o.nhac}"`);
  }
  if (!amId && !d.amPhu.some((a) => a.kieu === 'nhac') && o.nguon !== 'video') {
    const r = await xuLyCongCuTroLy('chon_nhac', { chon: 1, nangLuong: 'cao' }, { ...n, duAn: d });
    d = duAnNay(n, gop);
    if (r.loi || !d.amPhu.some((a) => a.kieu === 'nhac')) return { loi: `Bản dựng chưa có nhạc nền và không tự chọn được (${r.loi ?? 'kho không có bài hợp'}). Thêm nhạc bằng chon_nhac / them_tu_kho rồi gọi lại, hoặc gửi nguon: "video" để ramp theo nhịp của tiếng video.` };
    buoc.push(`tự chọn nhạc "${d.amPhu.find((a) => a.kieu === 'nhac')?.ten ?? ''}"`);
  }
  // 2. Bắt nhịp (dùng lại bat_nhip): luôn bắt lại khi vừa đổi nhạc / chỉ định nhạc, hoặc khi chưa có mốc nhịp.
  const coMoc = d.danhDau.some((x) => x.loai === 'downbeat' || x.loai === 'beat');
  if (!coMoc || buoc.length || amId || o.batLai === true || o.nguon === 'video') {
    const r = await xuLyCongCuTroLy('bat_nhip', o.nguon === 'video' ? { nguon: 'video' } : amId ? { amPhu: amId } : {}, { ...n, duAn: d });
    if (r.loi) return { loi: `Bắt nhịp: ${r.loi}` };
    buoc.push(String(r.ketQua).split('. Giờ')[0]);
  }
  // 3. Một lệnh velocityNhip: tách theo phách + đường cong J7 + punch / chớp + chuyển cảnh + motion blur.
  const chuyen = chuyenTuChu(o.chuyen, coGLTrongKho(n));
  if (chuyen && typeof chuyen === 'object') return { loi: chuyen.loi };
  const clip = Array.isArray(o.clip) ? o.clip.filter((x): x is string => typeof x === 'string') : typeof o.clip === 'string' ? [o.clip] : undefined;
  const lenh: Lenh = {
    loai: 'velocityNhip', manh: mucTuChu(o.manh ?? o.mucDo), ...(o.theo === 'beat' || o.theo === 'downbeat' ? { theo: o.theo } : {}),
    ...(so(o.moi) ? { moi: o.moi } : {}), ...(clip?.length ? { clip } : {}),
    ...(o.tieng === 'giu' || o.tieng === 'tat' || o.tieng === 'tat-nhanh' ? { tieng: o.tieng } : {}),
    ...(so(o.punch) ? { punch: o.punch } : {}), ...(so(o.chop) ? { chop: o.chop } : so(o.flash) ? { chop: o.flash } : {}),
    ...(so(o.rung) ? { rung: o.rung } : {}), ...(so(o.rgb) ? { rgb: o.rgb } : {}),
    ...(chuyen !== undefined ? { chuyen: chuyen as string | null } : {}), ...(so(o.daiChuyen) ? { daiChuyen: o.daiChuyen } : {}),
    ...(so(o.nhoe) ? { nhoe: o.nhoe } : o.nhoe === false ? { nhoe: 0 } : {}),
  };
  const r = n.thucHien(lenh, gop);
  if (r.loi) return { loi: r.loi };
  const x = r.duAn;
  const dau = batDauClip(x.chuoi);
  const ramp = x.chuoi.map((c, i) => ({ c, tu: dau[i] })).filter(({ c }) => c.diemToc);
  const nh = x.hieuUngNhip;
  return {
    ketQua: {
      ok: true, buoc, muc: MUC_VELOCITY[lenh.manh ?? 'vua'].ten,
      khuc: ramp.length, clip: x.chuoi.length, tong: mmss(tongDaiChuoi(x.chuoi)),
      khucDau: ramp.slice(0, 6).map(({ c, tu }) => ({ id: c.id, tu: tron(tu), den: tron(tu + daiDung(c)) })),
      phachManh: x.danhDau.filter((m) => m.loai === 'downbeat').length,
      hieuUngNhip: { theo: nh.theo, punch: nh.punch, chop: nh.chop, rung: nh.rung, rgb: nh.rgb },
      chuyenCanh: x.chuoi.filter((c) => c.chuyen).map((c) => `${c.id}: ${c.chuyen!.kieu}`),
      motionBlur: nh.nhoe ? `${soKhungNhoe(nh.nhoe)} khung, ${khoangNhoe(x).length} đoạn chuyển động nhanh` : 'tắt',
      ghiChu: 'Mỗi khúc chậm đúng phách rồi vụt nhanh; độ dài từng khúc giữ nguyên nên phách không trôi. Muốn kèm tiếng: sfx_tu_dong (whoosh / impact tự khớp vào chuyển cảnh, punch và chỗ vụt nhanh). Kiểm bằng xem_khung ở một phách mạnh.',
    },
  };
});

const hieuUngTai: XuLyCongCu = async (o, n) => {
  const gop = layLuotGop() ?? `${TIEN_TO_LUOT}k2-${Date.now()}`;
  const ds = Array.isArray(o.moc) ? o.moc : [o.moc ?? o.t];
  const kieu = kieuCuTuChu(o.kieu);
  if (!kieu && o.xoa !== true) return { loi: `kieu phải là: ${KIEU_CU.join(', ')} (flash = chop).` };
  const kq: unknown[] = [];
  let loi = 0;
  for (const v of ds.slice(0, 40)) {
    const m = v === undefined ? { t: n.t, moTa: 'đầu phát' } : giaiMoc(v, nguCanh(n.duAn, n.t));
    if ('loi' in m) { kq.push({ moc: v, loi: m.loi }); loi += 1; continue; }
    const r = n.thucHien({ loai: 'hieuUngTai', t: tron(m.t), ...(kieu ? { kieu } : {}), ...(so(o.manh) ? { manh: o.manh } : {}), ...(o.xoa === true ? { xoa: true } : {}) }, gop);
    if (r.loi) loi += 1;
    kq.push({ moc: m.moTa, t: tron(m.t), ...(r.loi ? { loi: r.loi } : { ok: true }) });
  }
  if (loi === kq.length) return { loi: (kq[0] as { loi: string }).loi };
  return { ketQua: { kieu: kieu ?? 'gỡ', moc: kq, ghiChu: 'Hiệu ứng nằm trên mốc đánh dấu (dời theo khi cắt / đổi tốc độ). Xem bằng xem_khung ngay sau mốc ~0,05 s. Tiếng kèm theo: sfx_tu_dong.' } };
};

const hieuUngCreator: XuLyCongCu = (o, n) => trongMotLuot(async (gop) => {
  const lam: string[] = [];
  const loi: string[] = [];
  const chay = (l: Lenh, ten: string) => { const r = n.thucHien(l, gop); if (r.loi) loi.push(`${ten}: ${r.loi}`); else lam.push(ten); return r; };
  if (so(o.nhoe) || o.nhoe === false || o.nhoe === true) chay({ loai: 'datNhoe', manh: o.nhoe === true ? 0.5 : o.nhoe === false ? 0 : (o.nhoe as number), tatCa: o.nhoeTatCa === true }, 'motion blur');
  const nhip = (typeof o.nhip === 'object' && o.nhip ? o.nhip : {}) as Record<string, unknown>;
  const td = Object.fromEntries(['punch', 'rung', 'chop', 'rgb'].filter((k) => so(nhip[k])).map((k) => [k, nhip[k]]));
  if (so(nhip.flash)) td.chop = nhip.flash;
  if (Object.keys(td).length || nhip.theo) chay({ loai: 'datHieuUngNhip', thayDoi: { ...td, ...(nhip.theo === 'beat' || nhip.theo === 'downbeat' ? { theo: nhip.theo } : {}) } }, 'hiệu ứng theo nhịp');
  if (o.chuyen !== undefined) {
    const ch = chuyenTuChu(o.chuyen, coGLTrongKho(n));
    if (ch && typeof ch === 'object') loi.push(ch.loi);
    else if (ch !== undefined) {
      const dai = so(o.daiChuyen) ? o.daiChuyen : 0.4;
      const ids = Array.isArray(o.clip) ? o.clip.filter((x): x is string => typeof x === 'string') : typeof o.clip === 'string' ? [o.clip] : null;
      if (ids) for (const id of ids) chay({ loai: 'suaClip', id, chuyen: ch === null ? null : { kieu: ch, dai } }, `chuyển cảnh ${ch ?? 'bỏ'} vào ${id}`);
      else chay({ loai: 'chuyenCanhTatCa', kieu: ch, dai }, `chuyển cảnh ${ch ?? 'bỏ'} ở mọi chỗ nối`);
    }
  }
  if (o.roSang !== undefined) {
    // Rò sáng (light leak): lớp phủ CC0 có sẵn trong kho, hoà trộn screen — không thêm tài nguyên mới.
    if (o.roSang === null || o.roSang === false) chay({ loai: 'datMau', thayDoi: { lopPhu: null } }, 'bỏ rò sáng');
    else {
      const tim = typeof o.roSang === 'string' ? boDau(o.roSang) : '';
      const ds = n.kho.filter((m) => m.loai === 'lop-phu' && m.coTep !== false && m.duongDan && /ro-sang/.test(m.id));
      const m = ds.find((x) => tim && (x.id.includes(tim.replace(/\s+/g, '-')) || boDau(x.tenVi).includes(tim))) ?? ds.find((x) => x.id.startsWith('lop-phu/ro-sang/')) ?? ds[0];
      if (!m) loi.push('Kho không có lớp phủ rò sáng (lop-phu/ro-sang/…) trên máy này.');
      else chay({ loai: 'datMau', thayDoi: { lopPhu: { tep: m.duongDan as string, ten: m.tenVi, cheDo: 'screen', doMo: so(o.roSangDoMo) ? Math.max(0.05, Math.min(1, o.roSangDoMo)) : 0.6 } } }, `rò sáng "${m.tenVi}"`);
    }
  }
  if (!lam.length) return { loi: loi[0] ?? 'Không có gì để làm — gửi nhoe / nhip / chuyen / roSang.' };
  const d = duAnNay(n, gop);
  return { ketQua: { ok: true, daLam: lam, ...(loi.length ? { loi } : {}), motionBlur: d.hieuUngNhip.nhoe ? `${soKhungNhoe(d.hieuUngNhip.nhoe)} khung${d.hieuUngNhip.nhoeTatCa ? ' (cả bài)' : `, ${khoangNhoe(d).length} đoạn chuyển động nhanh`}` : 'tắt', ghiChu: 'Motion blur chỉ thấy ở bản xuất (xem trước nhoè nhẹ gần đúng). Tiếng cho chuyển cảnh: sfx_tu_dong.' } };
});

export const CONG_CU_CREATOR: Record<string, XuLyCongCu> = { velocity_theo_nhac: velocityTheoNhac, hieu_ung_tai: hieuUngTai, hieu_ung_creator: hieuUngCreator };
