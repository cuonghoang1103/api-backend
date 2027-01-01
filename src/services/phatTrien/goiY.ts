import { cachNgay, ngayDiaPhuong } from './ngay.js';

type UngVien = {
  id: number; done: boolean; priority: number; estimateMinutes: number | null;
  focusStartedAt: Date | null; postponedCount: number; dueAt: Date | null; goalId: number | null;
};
type Ma = 'QUA_HAN' | 'HAN_HOM_NAY' | 'HAN_GAN' | 'DOI_NHIEU' | 'UU_TIEN' | 'MUC_TIEU' | 'NHE_TRUOC' | 'TIEP_TUC';
export type LyDo = { ma: Ma; bien: Record<string, string | number> };

export function goiY<T extends UngVien>(ds: T[], energy: number | null, now: Date, timezone: string) {
  const ngay = ngayDiaPhuong(now, timezone);
  function xep(viec: T) {
    const { dueAt, postponedCount, estimateMinutes } = viec;
    const con = dueAt ? cachNgay(ngay, ngayDiaPhuong(dueAt, timezone)) : Infinity;
    const hang = (bac: number, ma: Ma, bien: LyDo['bien'] = {}) => ({ viec, bac, lyDo: { ma, bien } });
    if (viec.focusStartedAt) return hang(0, 'TIEP_TUC');
    if (energy === 1 && estimateMinutes && estimateMinutes <= 15) return hang(1, 'NHE_TRUOC', { phut: estimateMinutes });
    if (dueAt && dueAt < now) return hang(2, 'QUA_HAN', { con });
    if (con === 0) return hang(3, 'HAN_HOM_NAY');
    if (con <= 7) return hang(4, 'HAN_GAN', { con });
    if (postponedCount >= 3) return hang(5, 'DOI_NHIEU', { lan: postponedCount });
    if (viec.priority) return hang(6, 'UU_TIEN', { priority: viec.priority });
    if (viec.goalId) return hang(7, 'MUC_TIEU');
    return hang(8, 'TIEP_TUC');
  }
  return ds.filter(v => !v.done).map(xep).sort((a, b) =>
    a.bac - b.bac || (a.bac === 1 ? a.viec.estimateMinutes! - b.viec.estimateMinutes! : 0)
    || (a.viec.dueAt?.getTime() ?? Infinity) - (b.viec.dueAt?.getTime() ?? Infinity)
    || b.viec.priority - a.viec.priority) // bằng nhau thì giữ thứ tự danh sách đưa vào
    .slice(0, energy === 1 ? 1 : energy === 3 ? 5 : 3)
    .map(({ viec, lyDo }) => ({ viec, lyDo }));
}
