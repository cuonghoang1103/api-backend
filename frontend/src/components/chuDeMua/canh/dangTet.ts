/** Dáng CuongMini cho từng việc trong cảnh Tết. Chỗ bàn tay đọc từ bộ xương của robot (components/cuongmini/dang.ts), không chép số. */
import { TAY } from '../../cuongmini/dang';
import type { DangMini } from './lichTet';
import type { DangCanh } from './tayMini';

const giua = (t: { trai: readonly [number, number]; phai: readonly [number, number] }) => [(t.trai[0] + t.phai[0]) / 2, (t.trai[1] + t.phai[1]) / 2] as const;
export function DANG_TET(d: DangMini, k: number): DangCanh {
  if (d === 'nhan') return { dang: 'nhan', khung: k, tay: giua(TAY.nhan[k]) };
  if (d === 'om') return { dang: 'omVat', khung: k ? 2 : 0, tay: giua(TAY.omVat[k ? 2 : 0]) };
  if (d === 'di') return { dang: 'di', khung: k % 4, tay: TAY.di[k % 4].phai };
  if (d === 'xem') return { dang: 'xem', khung: 0, tay: giua(TAY.xem[0]) };
  return { mood: d === 'vay' ? 'vay' : 'mung', tay: [84, 128] };
}
