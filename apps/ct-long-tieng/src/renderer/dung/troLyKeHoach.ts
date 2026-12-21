/**
 * AIDIFF2112 — báo cáo GPT 21/12: Trợ lý (chế độ Sửa) thêm chữ chồng lên lớp chữ có sẵn và không cho biết đã đổi gì.
 * Hàm thuần: (1) bảng thay đổi của một lượt (clip / lớp / âm thanh / video phủ / cài đặt toàn bài, kèm thời gian),
 * (2) cảnh báo chữ mới/đã sửa đè lên chữ khác cùng lúc cùng chỗ. Thẻ kết quả lượt (troLyUi04.tsx › TheKetQua) hiện cả hai
 * cùng nút Giữ / Bỏ (Bỏ = một bước ⌘Z của cả lượt).
 */
import type { DuAn, Lop } from '../../shared/duAn';
import { batDauClip, tongDaiChuoi } from '../../shared/chuoi';

const giong = (x: unknown, y: unknown) => x === y || JSON.stringify(x) === JSON.stringify(y);
const t1 = (s: number) => { const t = Math.max(0, s); const m = Math.floor(t / 60); const g = t - m * 60; return `${m}:${g < 10 ? '0' : ''}${g.toFixed(1)}`; };
const doan = (a: number, b: number) => `${t1(a)}–${t1(b)}`;
const tenLop = (l: Lop) => (l.loai === 'chu' ? `chữ “${(l.noiDung || l.ten).replace(/\s+/g, ' ').slice(0, 40)}”` : l.loai === 'anh' ? `ảnh “${l.ten}”` : l.loai === 'hinh' ? `hình “${l.ten}”` : `lớp “${l.ten}”`);

const NHAN_TRUONG: Record<string, string> = {
  batDau: 'thời gian', ketThuc: 'thời gian', x: 'vị trí', y: 'vị trí', rong: 'cỡ', co: 'cỡ chữ', noiDung: 'nội dung', mau: 'màu',
  font: 'phông', doMo: 'độ mờ', xoay: 'xoay', an: 'ẩn/hiện', hoatHinh: 'hiệu ứng vào/ra', chuDong: 'chữ động', khoa: 'keyframe',
  matNa: 'mặt nạ', vien: 'viền', nen: 'nền chữ', bong: 'bóng', sauNguoi: 'sau người', hoaTron: 'hoà trộn',
};

const NHAN_TOAN_BAI: Record<string, string> = {
  mau: 'màu', look: 'look', mauLop: 'lớp chỉnh màu', amThanh: 'âm thanh chung', phuDe: 'kiểu phụ đề', anhBia: 'ảnh bìa', xuat: 'khung xuất',
  hieuUngNhip: 'hiệu ứng theo nhịp', tiengThay: 'tiếng thay', multicam: 'multicam', danhDau: 'điểm đánh dấu', doanCon: 'đoạn con',
  mocNguon: 'mốc nguồn', khoi: 'khối', vai: 'vai', lienKet: 'liên kết', phienBan: 'phiên bản',
};

export interface DongThayDoi { loai: 'them' | 'sua' | 'xoa'; chu: string }

/** Liệt kê thay đổi giữa hai bản dự án (đã sắp: rãnh chính → lớp → âm thanh → video phủ → toàn bài). Trần 12 dòng. */
export function bangThayDoi(truoc: DuAn | undefined, sau: DuAn | undefined): DongThayDoi[] {
  if (!truoc || !sau || truoc === sau) return [];
  const ra: DongThayDoi[] = [];
  const ct = truoc.chuoi ?? [];
  const cs = sau.chuoi ?? [];
  if (!giong(ct, cs)) {
    let dau = 0;
    while (dau < ct.length && dau < cs.length && giong(ct[dau], cs[dau])) dau++;
    const moc = batDauClip(cs);
    const tu = dau < cs.length ? moc[dau] : tongDaiChuoi(cs);
    const dai = (x: typeof cs) => tongDaiChuoi(x);
    ra.push({ loai: 'sua', chu: `Rãnh chính: ${ct.length} → ${cs.length} clip, đổi từ ${t1(tu)} (dài ${t1(dai(ct))} → ${t1(dai(cs))})` });
  }
  const soDs = <T extends { id: string }>(a: T[], b: T[], ten: (x: T) => string, tg: (x: T) => [number, number], nhom: string) => {
    const m = new Map(a.map((x) => [x.id, x]));
    for (const x of b) {
      const c = m.get(x.id);
      m.delete(x.id);
      if (!c) { ra.push({ loai: 'them', chu: `Thêm ${nhom}${ten(x)} ${doan(...tg(x))}` }); continue; }
      if (giong(c, x)) continue;
      const truong = [...new Set(Object.keys({ ...c, ...x }).filter((k) => !giong((c as Record<string, unknown>)[k], (x as Record<string, unknown>)[k])).map((k) => NHAN_TRUONG[k] ?? k))];
      const [a0, b0] = tg(c);
      const [a1, b1] = tg(x);
      ra.push({ loai: 'sua', chu: `Sửa ${nhom}${ten(x)}: ${truong.slice(0, 4).join(', ')}${truong.length > 4 ? '…' : ''}${a0 !== a1 || b0 !== b1 ? ` (${doan(a0, b0)} → ${doan(a1, b1)})` : ` (${doan(a1, b1)})`}` });
    }
    for (const c of m.values()) ra.push({ loai: 'xoa', chu: `Xoá ${nhom}${ten(c)} ${doan(...tg(c))}` });
  };
  soDs(truoc.lop ?? [], sau.lop ?? [], tenLop, (l) => [l.batDau, l.ketThuc], '');
  soDs(truoc.amPhu ?? [], sau.amPhu ?? [], (x) => `“${x.ten}”`, (x) => [x.batDau, x.ketThuc], 'âm thanh ');
  soDs(truoc.videoPhu ?? [], sau.videoPhu ?? [], (v) => `“${v.ten}”`, (v) => [v.batDau, v.batDau + Math.max(0, v.b - v.a)], 'video phủ ');
  const boQua = new Set(['capNhat', 'chuoi', 'lop', 'amPhu', 'videoPhu']);
  const khac = (Object.keys({ ...truoc, ...sau }) as Array<keyof DuAn>).filter((k) => !boQua.has(k as string) && !giong(truoc[k], sau[k]));
  if (khac.length) ra.push({ loai: 'sua', chu: `Cài đặt toàn bài: ${khac.slice(0, 5).map((k) => NHAN_TOAN_BAI[k as string] ?? k).join(', ')}${khac.length > 5 ? '…' : ''}` });
  return ra.length > 12 ? [...ra.slice(0, 11), { loai: 'sua', chu: `… và ${ra.length - 11} thay đổi khác` }] : ra;
}

/** Hai lớp chữ đè nhau: chung thời gian (> 0,2 s) và tâm gần nhau (khung chuẩn hoá 0..1). */
function de(a: Lop, b: Lop): boolean {
  const chung = Math.min(a.ketThuc, b.ketThuc) - Math.max(a.batDau, b.batDau);
  return chung > 0.2 && Math.abs(a.x - b.x) < 0.2 && Math.abs(a.y - b.y) < 0.08 && !a.an && !b.an;
}

/** Cảnh báo: chữ mới / vừa sửa trong lượt đè lên lớp chữ khác đang hiện cùng lúc cùng chỗ. */
export function canhBaoChuChong(truoc: DuAn | undefined, sau: DuAn | undefined): string[] {
  if (!truoc || !sau || truoc === sau) return [];
  const cu = new Map((truoc.lop ?? []).map((l) => [l.id, l]));
  const chu = (sau.lop ?? []).filter((l) => l.loai === 'chu');
  const moi = chu.filter((l) => !giong(cu.get(l.id), l));
  const ra: string[] = [];
  const daBao = new Set<string>();
  for (const m of moi) {
    for (const k of chu) {
      if (k.id === m.id || !de(m, k)) continue;
      const cap = [m.id, k.id].sort().join('|');
      if (daBao.has(cap)) continue;
      daBao.add(cap);
      const chungA = Math.max(m.batDau, k.batDau);
      const chungB = Math.min(m.ketThuc, k.ketThuc);
      ra.push(`${tenLop(m)} đè lên ${tenLop(k)} trong ${doan(chungA, chungB)} — dời một lớp hoặc bấm Bỏ.`);
    }
  }
  return ra.slice(0, 4);
}
