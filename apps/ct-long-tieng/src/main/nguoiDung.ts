/**
 * Dữ liệu riêng của người dùng về thư viện (vị trí xem, đã xem, bộ sưu tập) — `<dữ liệu app>/thu-vien-nguoi-dung.json`.
 * Không ghi gì vào thư mục video (thư mục đó có thể nằm trên ổ chung / đồng bộ đám mây).
 */
import type { ThaoTacBoSuuTap } from '../shared/ipc';
import { capNhatViTri, chuanHoaNguoiDung, maBoSuuTap, MAU_BO_SUU_TAP, type NguoiDungThuVien } from '../shared/thuVienLoc';
import { docJson, ghiJson } from './kho';

const TEP = 'thu-vien-nguoi-dung.json';
let nd: NguoiDungThuVien | null = null;

export function layNguoiDung(): NguoiDungThuVien {
  nd ??= chuanHoaNguoiDung(docJson(TEP));
  return nd;
}

function luu(): NguoiDungThuVien {
  void ghiJson(TEP, layNguoiDung());
  return layNguoiDung();
}

export function luuXem(mucId: string, viTri: number, thoiLuong: number): NguoiDungThuVien {
  const n = layNguoiDung();
  if (!Number.isFinite(viTri) || !Number.isFinite(thoiLuong)) return n;
  n.xem[mucId] = capNhatViTri(n.xem[mucId], viTri, thoiLuong, new Date().toISOString());
  return luu();
}

export function datDaXem(mucId: string, daXem: boolean): NguoiDungThuVien {
  const n = layNguoiDung();
  const cu = n.xem[mucId];
  n.xem[mucId] = { viTri: daXem ? cu?.viTri ?? 0 : 0, thoiLuong: cu?.thoiLuong ?? 0, daXem, capNhat: new Date().toISOString() };
  return luu();
}

export function thaoTacBoSuuTap(t: ThaoTacBoSuuTap): NguoiDungThuVien {
  const n = layNguoiDung();
  const ten = 'ten' in t && typeof t.ten === 'string' ? t.ten.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 60) : '';
  if (t.loai === 'tao') {
    if (!ten || n.boSuuTap.length >= 200) return n;
    n.boSuuTap.push({ id: maBoSuuTap(ten, n.boSuuTap.map((b) => b.id)), ten, mau: MAU_BO_SUU_TAP[n.boSuuTap.length % MAU_BO_SUU_TAP.length] });
  } else if (t.loai === 'doi-ten') {
    const b = n.boSuuTap.find((x) => x.id === t.id);
    if (!b || !ten) return n;
    b.ten = ten;
  } else if (t.loai === 'xoa') {
    n.boSuuTap = n.boSuuTap.filter((x) => x.id !== t.id);
    for (const k of Object.keys(n.gan)) {
      n.gan[k] = n.gan[k].filter((x) => x !== t.id);
      if (!n.gan[k].length) delete n.gan[k];
    }
  } else if (t.loai === 'gan') {
    if (!n.boSuuTap.some((x) => x.id === t.id)) return n;
    const ds = new Set(n.gan[t.mucId] ?? []);
    if (t.bat) ds.add(t.id); else ds.delete(t.id);
    if (ds.size) n.gan[t.mucId] = [...ds]; else delete n.gan[t.mucId];
  }
  return luu();
}
