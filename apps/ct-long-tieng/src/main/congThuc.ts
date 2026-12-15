/**
 * "Công thức của tôi" — phía main: lưu bền ở `<userData>/cong-thuc.json` (cùng định dạng tệp xuất, xem
 * `shared/congThuc.ts`), xuất / nhập tệp JSON qua hộp thoại, và công cụ MCP cấp app `danh_sach_cong_thuc` khi chưa mở
 * trình dựng (mở rồi thì renderer trả kèm tình trạng chạy được của từng chip).
 */
import { app, dialog, type BrowserWindow } from 'electron';
import fsp from 'node:fs/promises';
import path from 'node:path';
import {
  CONG_THUC_SAN, chuanHoaDsCongThuc, docGoiCongThuc, gopCongThuc, taoGoiCongThuc, type CongThucCuaToi,
} from '../shared/congThuc';

const tep = (): string => path.join(app.getPath('userData'), 'cong-thuc.json');

async function ghiNguyenTu(p: string, s: string): Promise<void> {
  await fsp.mkdir(path.dirname(p), { recursive: true });
  const tam = `${p}.tam`;
  await fsp.writeFile(tam, s, 'utf8');
  await fsp.rename(tam, p);
}

export async function docCongThuc(): Promise<{ ds: CongThucCuaToi[]; tep: string; canhBao?: string }> {
  let tho: string;
  try { tho = await fsp.readFile(tep(), 'utf8'); } catch { return { ds: [], tep: tep() }; }
  const r = docGoiCongThuc(tho);
  // Tệp hỏng ⇒ không ghi đè cho tới khi người dùng lưu (tránh mất công thức vì một lần sửa tay dở).
  return r.ok ? { ds: r.ds, tep: tep() } : { ds: [], tep: tep(), canhBao: `${tep()}: ${r.loi}` };
}

export async function ghiCongThuc(v: unknown): Promise<CongThucCuaToi[]> {
  const ds = chuanHoaDsCongThuc(v);
  await ghiNguyenTu(tep(), `${JSON.stringify(taoGoiCongThuc(ds), null, 2)}\n`);
  return ds;
}

export async function xuatCongThuc(cuaSo: BrowserWindow | null, duongDan?: string): Promise<{ ok: boolean; tep?: string; loi?: string; so?: number }> {
  const { ds } = await docCongThuc();
  if (!ds.length) return { ok: false, loi: 'Chưa có công thức nào để xuất.' };
  if (duongDan) {
    await ghiNguyenTu(duongDan, `${JSON.stringify(taoGoiCongThuc(ds), null, 2)}\n`);
    return { ok: true, tep: duongDan, so: ds.length };
  }
  const tuyChon = { title: 'Xuất công thức', defaultPath: path.join(app.getPath('documents'), 'cong-thuc-ct-studio.json'), filters: [{ name: 'JSON', extensions: ['json'] }] };
  const r = cuaSo ? await dialog.showSaveDialog(cuaSo, tuyChon) : await dialog.showSaveDialog(tuyChon);
  if (r.canceled || !r.filePath) return { ok: false };
  try {
    await ghiNguyenTu(r.filePath, `${JSON.stringify(taoGoiCongThuc(ds), null, 2)}\n`);
    return { ok: true, tep: r.filePath, so: ds.length };
  } catch (e) { return { ok: false, loi: (e as Error).message }; }
}

/** Nhập: đường dẫn cho sẵn (thử tự động) hoặc hộp thoại chọn tệp. Gộp vào danh sách đang có rồi lưu. */
export async function nhapCongThuc(cuaSo: BrowserWindow | null, duongDan?: string): Promise<{ ok: boolean; loi?: string; ds?: CongThucCuaToi[]; them?: number; trung?: number; boQua?: number }> {
  let p = duongDan;
  if (!p) {
    const tuyChon = { title: 'Nhập công thức', properties: ['openFile' as const], filters: [{ name: 'JSON', extensions: ['json'] }] };
    const r = cuaSo ? await dialog.showOpenDialog(cuaSo, tuyChon) : await dialog.showOpenDialog(tuyChon);
    if (r.canceled || !r.filePaths[0]) return { ok: false };
    p = r.filePaths[0];
  }
  try {
    const st = await fsp.stat(p);
    if (st.size > 2 * 1024 * 1024) return { ok: false, loi: 'Tệp lớn quá 2 MB — không phải tệp công thức.' };
    const g = docGoiCongThuc(await fsp.readFile(p, 'utf8'));
    if (!g.ok) return { ok: false, loi: g.loi };
    const { ds: cu } = await docCongThuc();
    const gop = gopCongThuc(cu, g.ds);
    return { ok: true, ds: await ghiCongThuc(gop.ds), them: gop.them, trung: gop.trung, boQua: g.boQua };
  } catch (e) { return { ok: false, loi: (e as Error).message }; }
}

/** MCP cấp app: danh sách công thức khi CHƯA mở trình dựng (mở rồi ⇒ trả null để renderer trả bản có tình trạng). */
export async function xuLyCongCuCongThuc(ten: string, coTrinhDung: boolean): Promise<{ ketQua?: unknown; loi?: string } | null> {
  if (ten !== 'danh_sach_cong_thuc' || coTrinhDung) return null;
  const { ds } = await docCongThuc();
  return { ketQua: {
    goiY: 'Chưa mở dự án — tình trạng chạy được của từng công thức chỉ biết khi đã mở (mo_du_an). Chạy bằng chay_cong_thuc { ten }.',
    congThuc: [
      ...CONG_THUC_SAN.map((c) => ({ id: c.id, ten: c.ten, moTa: c.moTa, loai: 'dung-san', chayThang: !!c.buoc?.length })),
      ...ds.map((c) => ({ id: c.id, ten: c.ten, moTa: c.prompt.slice(0, 160), loai: 'cua-toi', chayThang: false })),
    ],
  } };
}
