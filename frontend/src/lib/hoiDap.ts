/**
 * Câu hỏi đáp soạn theo hai mức (câu ngắn, câu đầy đủ), do scripts/ctlanguage/hoiDapGoi.mjs đóng gói vào hai cột có sẵn:
 * `answer` = câu ngắn, dòng trống, câu đầy đủ; `meaningVi` = nghĩa câu hỏi, câu ngắn, câu đầy đủ, "Mẹo: …", cách nhau dòng trống.
 * Dòng không đủ khuôn (câu cũ, câu đã sửa tay) ⇒ null, trang hiện như trước. Câu cũ cũng có dòng trống trong `answer`, nên phải xét cả
 * phần nghĩa. Tệp thuần, có test ở scripts/ctlanguage/hoiDapGoi.test.mts.
 */
import type { QnaItem } from '@/types/language';
import { HOI_DAP_CHU_DE } from './hoiDapChuDe.gen';

export interface HoiDapMo { nghiaHoi: string; ngan: string; nghiaNgan: string; day: string; nghiaDay: string; meo: string }

const DAU_MEO = 'Mẹo: ';
const tach = (s: string | null | undefined) => (s ?? '').split('\n\n').map((x) => x.trim());

export function moHoiDap(item: Pick<QnaItem, 'answer' | 'meaningVi'>): HoiDapMo | null {
  const dap = tach(item.answer), nghia = tach(item.meaningVi);
  if (dap.length !== 2 || nghia.length !== 4 || [...dap, ...nghia].some((x) => !x) || !nghia[3]!.startsWith(DAU_MEO)) return null;
  return { nghiaHoi: nghia[0]!, ngan: dap[0]!, nghiaNgan: nghia[1]!, day: dap[1]!, nghiaDay: nghia[2]!, meo: nghia[3]!.slice(DAU_MEO.length) };
}

export type ChuDeHoiDap = keyof typeof HOI_DAP_CHU_DE;
export const CAC_CHU_DE_HOI_DAP = Object.keys(HOI_DAP_CHU_DE) as ChuDeHoiDap[];
const THUOC = new Map<string, ChuDeHoiDap>(CAC_CHU_DE_HOI_DAP.flatMap((k) => HOI_DAP_CHU_DE[k].map((q): [string, ChuDeHoiDap] => [q, k])));
/** Chủ đề của một câu hỏi; câu cũ hoặc câu tiếng khác ⇒ null. */
export const chuDeHoiDap = (question: string): ChuDeHoiDap | null => THUOC.get(question) ?? null;
