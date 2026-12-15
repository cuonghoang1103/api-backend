/**
 * J3 — vẽ chuỗi PNG mặt nạ cho bản xuất (cùng bộ vẽ với khung xem — `veMatNa.ts`). Khung mặt nạ đi chung kho khung
 * của phiên xuất, đánh số nối tiếp sau các khung ảnh phủ.
 */
import type { DuAn } from '../../shared/duAn';
import { tiLeKhung } from '../../shared/duAn';
import { hopRotoCua, luongMatNaXuat, sauNguoiCanVision, vungCuaLuong, type LuongMatNa } from '../../shared/lenhMatNa';
import { khungRoto } from '../../shared/matNaClip';
import type { MatNaXuatVao } from '../../shared/matNaXuat';
import { khoRotoCua } from './khoRoto';
import { MayMatNa } from './veMatNa';

export interface MatNaXuat {
  soKhung: number;
  /** Vẽ + gửi mọi khung mặt nạ vào phiên xuất, bắt đầu ở chỉ số `tu`. */
  gui(phien: string, tu: number, rong: number, cao: number, bao: (da: number, tong: number) => void, conChay: () => boolean): Promise<void>;
  /** Tham số cho `xuatChay` (undefined = dự án không có mặt nạ). */
  thamSo(tu: number): MatNaXuatVao | undefined;
}

export function chuanBiMatNaXuat(duAn: DuAn, tong: number, mucId: string, vw: number, vh: number): MatNaXuat {
  const R = tiLeKhung(duAn.xuat.khung, vw, vh);
  const luong = luongMatNaXuat(duAn, tong, R);
  const khung: Array<{ l: LuongMatNa | null; T: number }> = [];
  const chiSo = new Map<string, number>();
  const cua = (li: number, khoa: string, T: number): number => {
    const k = khoa === '' ? 'trong' : `${li}:${khoa}`;
    let i = chiSo.get(k);
    if (i === undefined) { i = khung.length; chiSo.set(k, i); khung.push({ l: khoa === '' ? null : luong[li], T }); }
    return i;
  };
  const doan = luong.map((l, li) => l.doan.map((d) => ({ k: cua(li, d.khoa, d.T), dai: d.b - d.a })));
  return {
    soKhung: khung.length,
    async gui(phien, tu, rong, cao, bao, conChay) {
      if (!khung.length) return;
      const may = new MayMatNa();
      const kho = khoRotoCua(mucId);
      const cv = document.createElement('canvas');
      for (let i = 0; i < khung.length; i += 1) {
        if (!conChay()) throw new Error('Đã huỷ.');
        const { l, T } = khung[i];
        const x = l ? vungCuaLuong(duAn, l, T) : null;
        if (x) {
          for (const m of x.vung.flatMap((v) => v.matNa)) {
            if (!m.roto) continue;
            const k = khungRoto(m.roto, x.tn);
            if (k >= 0) await kho.nap(m.roto, k, 8);
          }
          may.veTang(x.vung, x.tn, rong, cao, hopRotoCua(duAn, x.clip, x.vung, x.tn, R), kho, cv);
        } else { cv.width = rong; cv.height = cao; cv.getContext('2d')!.clearRect(0, 0, rong, cao); }
        const blob = await new Promise<Blob | null>((res) => cv.toBlob(res, 'image/png'));
        if (!blob) throw new Error('Không vẽ được mặt nạ.');
        const r = await window.ctlt.xuatKhung(phien, tu + i, new Uint8Array(await blob.arrayBuffer()));
        if (!r.ok) throw new Error(r.loi ?? 'Không gửi được khung mặt nạ.');
        bao(i + 1, khung.length);
      }
    },
    thamSo(tu) {
      if (!luong.length) return undefined;
      const dich = (li: number) => doan[li].map((d) => ({ k: d.k + tu, dai: d.dai }));
      const iTruoc = luong.findIndex((l) => l.loai === 'truoc');
      return {
        tang: luong.flatMap((l, li) => (l.loai === 'tang' && l.hu ? [{ hu: l.hu, doan: dich(li) }] : [])),
        phu: luong.flatMap((l, li) => (l.loai === 'phu' && l.id ? [{ id: l.id, doan: dich(li) }] : [])),
        ...(iTruoc >= 0 ? { truoc: { doan: dich(iTruoc), khoang: luong[iTruoc].khoang ?? [], canVision: sauNguoiCanVision(duAn, tong) } } : {}),
      };
    },
  };
}
