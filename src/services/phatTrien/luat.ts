export const XP_VIEC = 10;
export const XP_MUC = 100;
export const TRAN_NGAY = 150;
export const LAN_HOI_LAI = 14;

export const expCanCu = (level: number) => 200 + (level - 1) * 50;
export const xpKhoiDiem = (level: number, exp: number) =>
  (level - 1) * XP_MUC + Math.round(exp / expCanCu(level) * XP_MUC);

export function muc(xp: number) {
  return { xp, level: 1 + Math.floor(xp / XP_MUC), trongMuc: xp % XP_MUC, canMuc: XP_MUC };
}

export function diemCong(loai: string, daCong: number) {
  if (!['TASK', 'LESSON', 'LANGUAGE', 'STUDY'].includes(loai)) return 0;
  return Math.max(0, Math.min(XP_VIEC, TRAN_NGAY - daCong));
}

export function khoaViec(id: number, activityKey: string | null, ngay: string) {
  if (!activityKey) return 'task:' + id;
  return activityKey.startsWith('lang:') ? activityKey + ':' + ngay : activityKey;
}

const DO_VAT = ['den-ban', 'chau-cay', 'ke-sach', 'ghe', 'dong-ho', 'tham', 'co', 'ban-do', 'loa', 'tranh',
  'may-tinh', 'qua-dia-cau', 'lich', 'coc', 'be-ca', 'dan', 'kinh-thien-van', 'goi', 'den-day', 'cua-so'];
export const doVat = (level: number) => DO_VAT.slice(0, Math.max(0, level));

export function tienDo(milestones: { doneAt: Date | null }[], tasks: { done: boolean }[]) {
  const tong = milestones.length || tasks.length;
  const xong = milestones.length ? milestones.filter(m => m.doneAt).length : tasks.filter(t => t.done).length;
  return { xong, tong, phanTram: tong ? Math.round(100 * xong / tong) : 0, theo: milestones.length ? 'COT_MOC' : 'VIEC' };
}

export const CAC_CHANG = [
  { chang: 1, tuMuc: 1, ten: 'Mới nở', cao: 0.74 },
  { chang: 2, tuMuc: 5, ten: 'Tập bước', cao: 0.8 },
  { chang: 3, tuMuc: 12, ten: 'Vững chân', cao: 0.87 },
  { chang: 4, tuMuc: 25, ten: 'Tự tin', cao: 0.935 },
  { chang: 5, tuMuc: 45, ten: 'Toả sáng', cao: 1 },
] as const;

export function vocDang(highestLevel: number) {
  const level = Math.max(highestLevel, 1);
  const i = CAC_CHANG.findIndex(c => c.tuMuc > level);
  if (i < 0) return { chang: 5 as const, cao: CAC_CHANG[4].cao };
  const a = CAC_CHANG[i - 1], b = CAC_CHANG[i];
  const cao = a.cao + (b.cao - a.cao) * (level - a.tuMuc) / (b.tuMuc - a.tuMuc);
  return { chang: a.chang, cao: Number(cao.toFixed(6)) };
}

export function trangThai(gio: string, tapTrung: boolean, vangMat: number, daLam: boolean, energy: number | null) {
  if (tapTrung) return 'TAP_TRUNG';
  if (vangMat >= 2 && !daLam) return 'VUA_VE';
  if (gio >= '22:30' || gio < '05:00') return 'NGU';
  return energy === 1 ? 'MET' : energy === 3 ? 'KHOE' : 'THUONG';
}
