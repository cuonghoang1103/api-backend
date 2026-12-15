/**
 * J6 — nướng chuỗi lớp chỉnh màu của từng clip thành tệp .cube (tạm, theo khoá nội dung) cho bản xuất / khung màu thật.
 * Cùng hàm nướng với xem trước (shared/mauLop.ts › baLutMau); tệp cho ffmpeg cộng BU_FFMPEG (lut3d cắt, GPU làm tròn).
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { Clip, DuAn } from '../shared/duAn';
import { BU_FFMPEG, baLutMau, chuoiLopMau, CO_LUT, cubeText, docCubeRgb, keHoachMau, khoaKhau, lutCanNap, type CubeDoc, type MatNaMau } from '../shared/mauLop';
import { tepTrongKho } from './khoStudio';

const THU_MUC = path.join(os.tmpdir(), 'ctlt-mau-lop');

export type KhauXuat = { cube: string; matNa: MatNaMau | null };

/** Khâu màu của từng clip (null = clip không có lớp nào có tác dụng); chuỗi = lỗi (thiếu LUT kho). */
export async function khauMauCuaClip(d: Pick<DuAn, 'mauLop'>, chuoi: Array<Pick<Clip, 'mauLop'>>): Promise<Array<KhauXuat[] | null> | string> {
  const cubes = new Map<string, CubeDoc>();
  const ra: Array<KhauXuat[] | null> = [];
  for (const c of chuoi) {
    const lops = chuoiLopMau(c.mauLop, d.mauLop);
    if (!lops.length) { ra.push(null); continue; }
    for (const rel of lutCanNap(lops)) {
      if (cubes.has(rel)) continue;
      const tep = await tepTrongKho(rel);
      if (!tep) return `Không tìm thấy LUT "${rel}" của lớp chỉnh màu trong kho CT Studio.`;
      cubes.set(rel, docCubeRgb(await fsp.readFile(tep, 'utf8')));
    }
    const ks: KhauXuat[] = [];
    for (const k of keHoachMau(lops)) {
      const tep = path.join(THU_MUC, `${khoaKhau(k.lops)}-${CO_LUT}.cube`);
      if (!fs.existsSync(tep)) {
        await fsp.mkdir(THU_MUC, { recursive: true });
        const tam = `${tep}.${process.pid}.tmp`;
        await fsp.writeFile(tam, cubeText(baLutMau(k.lops, cubes), CO_LUT, 'CT Studio J6', BU_FFMPEG));
        await fsp.rename(tam, tep);
      }
      ks.push({ cube: tep, matNa: k.matNa });
    }
    ra.push(ks.length ? ks : null);
  }
  return ra;
}
