/** Dáng CuongMini cho từng việc trong cảnh Tết. */
import type { DangMini } from './lichTet';
import type { DangCanh } from './tayMini';

export function DANG_TET(d: DangMini, k: number): DangCanh {
  if (d === 'nhan') return { dang: 'dapTuyet', khung: k ? 3 : 0, tay: [22, 118] };
  if (d === 'om') return { dang: 'ngoi', khung: 0, tay: [84, 134] };
  if (d === 'khen') return { dang: 'dapTuyet', khung: 3, tay: [84, 90] };
  return { mood: d === 'vay' ? 'vay' : 'thuong', tay: [84, 128] };
}
