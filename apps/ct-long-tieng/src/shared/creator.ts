/**
 * K2 — HIỆU ỨNG CREATOR (hàm thuần, có test `creator.test.ts`). `lenh.ts` chỉ chuyển tiếp sang đây.
 *
 *  1. VELOCITY EDIT THEO NHỊP (`velocityNhip`): tách clip tại các mốc nhịp rồi đặt cho mỗi khúc MỘT đường cong tốc độ J7
 *     (`tocDo` + `diem` + `giuDai`) — chậm đúng phách, vụt nhanh giữa hai phách. KHÔNG có đường tốc độ thứ hai: điểm sinh ra
 *     đi thẳng vào `diemToc` của J7 nên xem trước (playbackRate) và bản xuất (setpts) dùng chung bảng `buocToc`.
 *     `giuDai` giữ nguyên độ dài từng khúc ⇒ phách nhạc không trôi; mốc nhịp được giữ nguyên chỗ (nhạc không đổi tốc độ).
 *     Cùng lệnh đặt luôn punch / chớp ở phách mạnh, chuyển cảnh ở các chỗ nối CÓ SẴN (không phải chỗ vừa tách) và motion blur.
 *  2. HIỆU ỨNG TẠI MỐC (`hieuUngTai`): punch / rung / chớp / tách màu / glitch tại một giây bất kỳ — lưu trên mốc đánh dấu
 *     (`DanhDau.hu`) nên cắt / đổi tốc độ thì mốc dời theo như mọi mốc khác.
 *  3. MOTION BLUR (`datNhoe` + `khoangNhoe`): trộn khung (tmix) chỉ ở đoạn chuyển động nhanh.
 */
import type { Clip, DanhDau, DuAn } from './duAn';
import { batDauClip, tongDaiChuoi } from './chuoi';
import { DAI_XUNG, giaiChuyen, KIEU_CU, type KieuCu, type MocHu } from './hieuUng';
import { buocToc, cuoiPhat, daiDung, dauPhat, type DiemToc, type TiengToc } from './toc';

const so = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const tron = (x: number) => Math.round(x * 1000) / 1000;
const kep = (x: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));

export type MucVelocity = 'nhe' | 'vua' | 'manh';
/** Tốc độ chậm nhất (đúng phách) và nhanh nhất (giữa hai phách) của từng mức. */
export const MUC_VELOCITY: Record<MucVelocity, { ten: string; cham: number; nhanh: number }> = {
  nhe: { ten: 'Nhẹ', cham: 0.7, nhanh: 1.6 },
  vua: { ten: 'Vừa', cham: 0.5, nhanh: 2.6 },
  manh: { ten: 'Mạnh', cham: 0.35, nhanh: 4 },
};

/**
 * Đường cong tốc độ của MỘT khúc giữa hai phách, khai theo THỜI GIAN rồi đổi sang toạ độ u của J7 (vị trí trong nguồn):
 * chậm ngay sau phách (cú "đập" được giữ lại), tăng vọt, hãm về chậm đúng phách kế. u = quãng nguồn đã đi / tổng quãng.
 */
export function diemVelocity(cham: number, nhanh: number): DiemToc[] {
  const moc: Array<[number, number]> = [[0, cham], [0.2, cham], [0.42, (cham + nhanh) / 2], [0.64, nhanh], [0.82, (cham + nhanh) / 2], [0.93, cham * 1.15], [1, cham]];
  // Tích phân tuyến tính từng đoạn theo thời gian ⇒ quãng nguồn tại mỗi mốc.
  const p: number[] = [0];
  for (let i = 1; i < moc.length; i += 1) p.push(p[i - 1] + ((moc[i][1] + moc[i - 1][1]) / 2) * (moc[i][0] - moc[i - 1][0]));
  const tong = p[p.length - 1];
  return moc.map(([, v], i) => [tron(p[i] / tong), tron(v)] as DiemToc);
}

export interface LenhVelocity {
  loai: 'velocityNhip';
  /** nhe | vua | manh (mặc định vua). */
  manh?: MucVelocity;
  /** Ramp theo mốc nào: phách mạnh (mặc định) hay mọi nhịp. */
  theo?: 'downbeat' | 'beat';
  /** Lấy mỗi mốc thứ `moi` (1 = mọi mốc). Thiếu ⇒ tự chọn sao cho khúc dài ≥ 0,8 s. */
  moi?: number;
  /** Chỉ các clip này (thiếu = mọi clip). */
  clip?: string[];
  tieng?: TiengToc;
  /** Punch zoom / chớp sáng / rung / tách màu ở phách mạnh, 0..1 (mặc định punch 0,6, chop 0,35; 0 = tắt). */
  punch?: number;
  chop?: number;
  rung?: number;
  rgb?: number;
  /** Chuyển cảnh cho các chỗ nối CÓ SẴN giữa các clip (không đặt lên chỗ vừa tách theo nhịp); null = bỏ, thiếu = giữ nguyên. */
  chuyen?: string | null;
  daiChuyen?: number;
  /** Motion blur 0..1 (mặc định 0,5; 0 = tắt). */
  nhoe?: number;
}
export interface LenhHieuUngTai { loai: 'hieuUngTai'; t: number; kieu?: KieuCu; manh?: number; xoa?: boolean }
export interface LenhDatNhoe { loai: 'datNhoe'; manh: number; tatCa?: boolean }
export type LenhCreator = LenhVelocity | LenhHieuUngTai | LenhDatNhoe;

export const MO_TA_LENH_CREATOR: Record<LenhCreator['loai'], string> = {
  velocityNhip: 'VELOCITY EDIT theo nhịp nhạc cho cả timeline (một bước ⌘Z): tách clip tại mốc nhịp, mỗi khúc chậm đúng phách rồi vụt nhanh giữa hai phách (đường cong tốc độ J7, giữ nguyên độ dài nên phách không trôi). manh nhe | vua | manh; theo downbeat (mặc định) | beat; moi = lấy mỗi mốc thứ n; clip [id…] = chỉ các clip đó; tieng giu | tat-nhanh (mặc định) | tat; punch / chop / rung / rgb 0..1 = hiệu ứng ở phách mạnh (mặc định punch 0,6 + chop 0,35); chuyen = chuyển cảnh cho các chỗ nối có sẵn (vd whip-trai, zoom, spin, gl:WhipPan; null = bỏ); nhoe 0..1 = motion blur (mặc định 0,5). Cần mốc nhịp (bat_nhip trước).',
  hieuUngTai: 'Hiệu ứng nổ tại MỘT mốc t (giây dựng): kieu punch (zoom giật) | rung | chop (chớp sáng) | rgb (tách màu) | glitch; manh 0..1 (mặc định 0,7). Lưu trên mốc đánh dấu nên cắt / đổi tốc độ thì dời theo. xoa true = gỡ hiệu ứng ở mốc gần t (thiếu kieu = gỡ mọi loại).',
  datNhoe: 'Motion blur kiểu trộn khung khi xuất: manh 0..1 (0 = tắt); tatCa true = nhoè cả bài (xuất chậm hơn), mặc định chỉ đoạn chuyển động nhanh (tốc độ ≥ 1,5×, punch / rung, chuyển cảnh).',
};

type KQ = { duAn: DuAn; loi?: string; idMoi?: string };
type ApDung = (d: DuAn, l: never) => KQ;

/** Khúc ngắn nhất được ramp (giây dựng) và số clip tối đa sau khi tách. */
export const KHUC_MIN = 0.4;
/** Số khung/giây của bản xuất (trinhDung xuất cố định 30). */
const KHUNG_GIAY = 30;
const CLIP_MAX = 240;

/** Mốc nhịp dùng cho velocity: theo loại, thưa bớt theo `moi` (tự chọn để hai mốc cách nhau ≥ 0,8 s). */
export function mocVelocity(danhDau: DanhDau[], theo: 'downbeat' | 'beat', moi?: number): number[] {
  let ds = danhDau.filter((x) => (theo === 'beat' ? x.loai === 'beat' || x.loai === 'downbeat' : x.loai === 'downbeat')).map((x) => x.t).sort((a, b) => a - b);
  if (theo === 'downbeat' && ds.length < 2) ds = danhDau.filter((x) => x.loai === 'beat').map((x) => x.t).sort((a, b) => a - b).filter((_, i) => i % 4 === 0);
  if (ds.length < 2) return ds;
  const cach = (ds[ds.length - 1] - ds[0]) / (ds.length - 1);
  const k = so(moi) && moi >= 1 ? Math.round(moi) : Math.max(1, Math.ceil(0.8 / Math.max(0.05, cach)));
  return ds.filter((_, i) => i % k === 0);
}

/** Chỗ nối giữa `truoc` và `c` có phải chỗ TÁCH THEO NHỊP của velocity không: liền nguồn và cả hai khúc đều mang đường cong tự chỉnh. */
export function laChoTachNhip(truoc: Clip, c: Clip): boolean {
  return !!truoc.diemToc && !!c.diemToc && !truoc.dongBang && !c.dongBang && truoc.nguon === c.nguon && Math.abs(dauPhat(c) - cuoiPhat(truoc)) <= 0.05;
}

export function apVelocity(d0: DuAn, L: LenhVelocity, apDung: ApDung): KQ {
  const muc = MUC_VELOCITY[L.manh && L.manh in MUC_VELOCITY ? L.manh : 'vua'];
  // Không chỉ định: phách mạnh; nhạc chậm (hai phách mạnh cách nhau > 2,4 s) thì theo từng nhịp cho đủ dày.
  const pm = mocVelocity(d0.danhDau, 'downbeat', 1);
  const thua = pm.length >= 2 && (pm[pm.length - 1] - pm[0]) / (pm.length - 1) > 2.4;
  const theo = L.theo === 'beat' || (L.theo === undefined && !so(L.moi) && thua) ? 'beat' : 'downbeat';
  const moc = mocVelocity(d0.danhDau, theo, L.moi);
  if (moc.length < 2) return { duAn: d0, loi: 'Chưa có mốc nhịp — bắt nhịp nhạc nền trước (công cụ bat_nhip), rồi gọi lại.' };
  const chon = Array.isArray(L.clip) && L.clip.length ? new Set(L.clip.filter((x) => d0.chuoi.some((c) => c.id === x))) : null;
  if (chon && !chon.size) return { duAn: d0, loi: 'Không có clip nào trong danh sách clip.' };
  // Chỗ nối THẬT = hai clip không liền nguồn (khác nguồn hoặc nhảy cóc). Chỗ tách liền mạch (tách theo nhịp lần trước) không tính.
  const goc = new Set(d0.chuoi.filter((c, i) => i > 0 && (c.nguon !== d0.chuoi[i - 1].nguon || !!c.dongBang || !!d0.chuoi[i - 1].dongBang || Math.abs(dauPhat(c) - cuoiPhat(d0.chuoi[i - 1])) > 0.05)).map((c) => c.id));
  // 1. Tách tại mốc nhịp: mỗi clip gốc thành một NHÓM khúc (khúc đầu giữ id gốc).
  let d = d0;
  const nhom = new Map<string, string>(d0.chuoi.map((c) => [c.id, c.id]));
  for (const t0 of moc) {
    if (d.chuoi.length >= CLIP_MAX) break;
    // Chỗ tách nằm đúng lưới khung của bản xuất (30 khung/giây): khúc dài số khung NGUYÊN ⇒ ghép nhiều khúc ngắn không dồn sai số.
    const t = Math.round(t0 * KHUNG_GIAY) / KHUNG_GIAY;
    const dau = batDauClip(d.chuoi);
    const i = d.chuoi.findIndex((c, k) => t > dau[k] + KHUC_MIN && t < dau[k] + daiDung(c) - KHUC_MIN);
    if (i < 0) continue;
    const c = d.chuoi[i];
    const g = nhom.get(c.id)!;
    if (c.dongBang || (chon && !chon.has(g))) continue;
    const r = apDung(d, { loai: 'catTai', t } as never);
    if (r.loi) continue;
    for (const x of r.duAn.chuoi) if (!nhom.has(x.id)) nhom.set(x.id, g);
    d = r.duAn;
  }
  // 2. Đường cong cho từng khúc — cùng một hình, `giuDai` ⇒ độ dài khúc không đổi (phách không trôi).
  const diem = diemVelocity(muc.cham, muc.nhanh);
  const tieng: TiengToc = L.tieng === 'giu' || L.tieng === 'tat' ? L.tieng : 'tat-nhanh';
  let soKhuc = 0;
  for (const id of d.chuoi.map((c) => c.id)) {
    const c = d.chuoi.find((x) => x.id === id)!;
    if (c.dongBang || (chon && !chon.has(nhom.get(id)!)) || daiDung(c) < KHUC_MIN) continue;
    const r = apDung(d, { loai: 'tocDo', id, diem, giuDai: true, tieng } as never);
    if (!r.loi) { d = r.duAn; soKhuc += 1; }
  }
  if (!soKhuc) return { duAn: d0, loi: 'Không có khúc nào đủ dài để ramp.' };
  // Mốc nhịp thuộc về NHẠC (nhạc không đổi tốc độ): trả về đúng chỗ cũ; mốc tay / chữ đã dời theo nội dung như J7.
  d = { ...d, danhDau: [...d.danhDau.filter((x) => x.loai === 'tay'), ...d0.danhDau.filter((x) => x.loai !== 'tay')].sort((a, b) => a.t - b.t) };
  // 3. Hiệu ứng ở phách mạnh + motion blur.
  const nhip = {
    ...d.hieuUngNhip, theo: 'downbeat' as const,
    punch: so(L.punch) ? kep(L.punch) : 0.6, chop: so(L.chop) ? kep(L.chop) : 0.35,
    ...(so(L.rung) ? { rung: kep(L.rung) } : {}), ...(so(L.rgb) ? { rgb: kep(L.rgb) } : {}),
    nhoe: so(L.nhoe) ? kep(L.nhoe) : 0.5,
  };
  const rn = apDung(d, { loai: 'datHieuUngNhip', thayDoi: nhip } as never);
  if (!rn.loi) d = rn.duAn;
  // 4. Chuyển cảnh chỉ ở chỗ nối có sẵn (đầu của các clip gốc), không phải chỗ vừa tách theo nhịp.
  if (L.chuyen !== undefined) {
    if (L.chuyen !== null && !giaiChuyen(L.chuyen)) return { duAn: d0, loi: `Kiểu chuyển cảnh "${String(L.chuyen)}" không hợp lệ.` };
    for (const c of d.chuoi.slice(1)) {
      if (!goc.has(c.id)) { if (c.chuyen) { const r = apDung(d, { loai: 'suaClip', id: c.id, chuyen: null } as never); if (!r.loi) d = r.duAn; } continue; }
      const r = apDung(d, { loai: 'suaClip', id: c.id, chuyen: L.chuyen === null ? null : { kieu: L.chuyen, dai: so(L.daiChuyen) ? L.daiChuyen : 0.4 } } as never);
      if (!r.loi) d = r.duAn;
    }
  }
  return { duAn: d };
}

/** Mốc đánh dấu có hiệu ứng ⇒ danh sách cú cho bộ lọc. */
export const cuCuaDuAn = (d: Pick<DuAn, 'danhDau'>): MocHu[] => d.danhDau.flatMap((x) => (x.hu ? [{ t: x.t, kieu: x.hu.kieu, manh: x.hu.manh }] : []));

export function apHieuUngTai(d: DuAn, L: LenhHieuUngTai): KQ {
  if (!so(L.t) || L.t < 0) return { duAn: d, loi: 'Thiếu mốc t (giây dựng).' };
  if (L.xoa) {
    const gan = d.danhDau.filter((x) => x.hu && Math.abs(x.t - L.t) <= 0.3 && (!L.kieu || x.hu.kieu === L.kieu));
    if (!gan.length) return { duAn: d, loi: 'Không có hiệu ứng nào quanh mốc này.' };
    const bo = new Set(gan);
    // Mốc tay chỉ để mang hiệu ứng (không tên) thì xoá cả mốc; mốc nhịp / mốc có tên chỉ gỡ hiệu ứng.
    return { duAn: { ...d, danhDau: d.danhDau.flatMap((x) => { if (!bo.has(x)) return [x]; if (x.loai === 'tay' && !x.ten) return []; const { hu: _hu, ...con } = x; return [con]; }) } };
  }
  if (!L.kieu || !KIEU_CU.includes(L.kieu)) return { duAn: d, loi: `kieu phải là một trong: ${KIEU_CU.join(', ')}.` };
  if (d.danhDau.length >= 5000) return { duAn: d, loi: 'Quá nhiều mốc.' };
  const hu = { kieu: L.kieu, manh: so(L.manh) ? kep(L.manh, 0.05, 1) : 0.7 };
  const trung = (t: number) => d.danhDau.find((x) => Math.round(x.t * 100) === Math.round(t * 100));
  // Mốc cùng loại hiệu ứng ngay đó ⇒ sửa cường độ; mốc chưa có hiệu ứng ⇒ gắn vào; còn lại lùi 0,02 s tìm chỗ trống.
  for (let k = 0; k < 6; k += 1) {
    const t = tron(L.t + 0.02 * k);
    const x = trung(t);
    if (!x) return { duAn: { ...d, danhDau: [...d.danhDau, { t, loai: 'tay' as const, ten: '', hu }].sort((a, b) => a.t - b.t) } };
    if (!x.hu || x.hu.kieu === hu.kieu) return { duAn: { ...d, danhDau: d.danhDau.map((y) => (y === x ? { ...y, hu } : y)) } };
  }
  return { duAn: d, loi: 'Mốc này đã dày hiệu ứng — chọn mốc khác.' };
}

export function apDatNhoe(d: DuAn, L: LenhDatNhoe, apDung: ApDung): KQ {
  if (!so(L.manh)) return { duAn: d, loi: 'Thiếu manh (0..1).' };
  return apDung(d, { loai: 'datHieuUngNhip', thayDoi: { nhoe: kep(L.manh), nhoeTatCa: L.tatCa === true } } as never);
}

/** Mốc nhịp đang dùng cho hiệu ứng nhịp (giây dựng, trong bài). */
export function mocNhipCua(d: Pick<DuAn, 'danhDau' | 'hieuUngNhip'>, tong: number): number[] {
  return d.danhDau.filter((x) => (d.hieuUngNhip.theo === 'beat' ? x.loai === 'beat' || x.loai === 'downbeat' : x.loai === 'downbeat')).map((x) => x.t).filter((x) => x < tong).sort((a, b) => a - b);
}

/**
 * Các khoảng (giây dựng) được motion blur khi KHÔNG nhoè cả bài: bước tốc độ ≥ 1,5× của mọi clip, xung punch / rung
 * (nhịp + mốc tay), cửa sổ chuyển cảnh. Gộp khoảng sát nhau (< 0,12 s); quá 150 khoảng thì gộp tiếp khe nhỏ nhất.
 */
export function khoangNhoe(d: Pick<DuAn, 'chuoi' | 'danhDau' | 'hieuUngNhip'>): Array<[number, number]> {
  const ds: Array<[number, number]> = [];
  const dau = batDauClip(d.chuoi);
  const tong = tongDaiChuoi(d.chuoi);
  d.chuoi.forEach((c: Clip, i) => {
    if (i > 0 && c.chuyen) ds.push([dau[i] - c.chuyen.dai / 2, dau[i] + c.chuyen.dai / 2]);
    if (c.dongBang) return;
    let T = dau[i];
    for (const b of buocToc(c)) {
      const dai = Math.abs(b.b - b.a) / b.v;
      if (b.v >= 1.5) ds.push([T, T + dai]);
      T += dai;
    }
  });
  const n = d.hieuUngNhip;
  const nhip = n.punch > 0 || n.rung > 0 ? mocNhipCua(d, tong) : [];
  for (const m of nhip) ds.push([m, m + Math.max(n.punch > 0 ? DAI_XUNG.punch : 0, n.rung > 0 ? DAI_XUNG.rung : 0)]);
  for (const c of cuCuaDuAn(d)) if (c.kieu === 'punch' || c.kieu === 'rung') ds.push([c.t, c.t + DAI_XUNG[c.kieu]]);
  const sap = ds.map(([a, b]) => [Math.max(0, a), Math.min(tong, b)] as [number, number]).filter(([a, b]) => b - a > 0.01).sort((x, y) => x[0] - y[0]);
  const ra: Array<[number, number]> = [];
  for (const k of sap) {
    const cuoi = ra[ra.length - 1];
    if (cuoi && k[0] - cuoi[1] < 0.12) cuoi[1] = Math.max(cuoi[1], k[1]); else ra.push([k[0], k[1]]);
  }
  while (ra.length > 150) {
    let j = 1;
    for (let i = 2; i < ra.length; i += 1) if (ra[i][0] - ra[i - 1][1] < ra[j][0] - ra[j - 1][1]) j = i;
    ra[j - 1][1] = ra[j][1];
    ra.splice(j, 1);
  }
  return ra.map(([a, b]) => [tron(a), tron(b)]);
}
