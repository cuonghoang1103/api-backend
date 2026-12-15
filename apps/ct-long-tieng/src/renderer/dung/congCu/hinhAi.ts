/**
 * Công cụ Trợ lý nhóm HÌNH ẢNH AI trên máy (K3): bam_theo (lớp đi theo mặt / vật kèm cỡ + xoay), lam_net (làm nét, khử nhiễu,
 * siêu nét Real-ESRGAN). Đi qua lệnh datVetBam / datNet (shared/hinhAi.ts) — cùng đường với bảng thuộc tính.
 * Schema MCP: resources/mcp/cong-cu/hinh-ai.json.
 */
import { viTriTrongChuoi } from '../../../shared/chuoi';
import { TIEN_TO_LUOT } from '../../../shared/lenh';
import { chayBamTheo, chaySieuNet } from '../BangHinhAi';
import { layLuotGop } from '../troLyCongCu';
import type { XuLyCongCu } from './index';

const so = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const tron = (x: number) => Math.round(x * 1000) / 1000;
const gop = (ten: string) => layLuotGop() ?? `${TIEN_TO_LUOT}hinh-ai-${ten}-${Date.now()}`;

export const CONG_CU_HINH_AI: Record<string, XuLyCongCu> = {
  async bam_theo(o, n) {
    if (typeof o.lop !== 'string') return { loi: 'Cần lop = id lớp chữ / sticker / hình (xem doc_du_an).' };
    const theo = o.theo === 'vat' ? 'vat' : 'mat';
    const r = await chayBamTheo(n.mucId, n.duAn, n.thucHien, {
      lop: o.lop, theo, ...(o.coGian === false ? { coGian: false } : {}), ...(o.xoay === false ? { xoay: false } : {}), ...(so(o.muot) ? { muot: o.muot } : {}), ...(o.ganLop === true ? { ganLop: true } : {}),
    }, gop('bam'));
    if (!r.ok || !r.khoa) return { loi: r.loi ?? 'Không bám được.' };
    const dau = r.khoa[0];
    const cuoi = r.khoa[r.khoa.length - 1];
    return { ketQua: {
      lop: o.lop, theo, soKhoa: r.khoa.length, tuGiay: tron(dau.t), denGiay: tron(cuoi.t),
      dau: { x: tron(dau.x), y: tron(dau.y), tiLe: dau.tiLe, xoay: dau.xoay }, cuoi: { x: tron(cuoi.x), y: tron(cuoi.y), tiLe: cuoi.tiLe, xoay: cuoi.xoay },
      do: r.do, ghiChu: 'Lớp giữ khoảng cách ban đầu với mặt / vật. Sửa một khoá: lệnh datKhoa; bỏ bám: xoaKhoa. Kiểm bằng xem_khung ở vài giây.',
    } };
  },

  async lam_net(o, n) {
    const ids = typeof o.clip === 'string' && o.clip ? [o.clip] : Array.isArray(o.clip) ? o.clip.filter((x): x is string => typeof x === 'string') : o.tatCa === true ? n.duAn.chuoi.map((c) => c.id) : [n.duAn.chuoi[viTriTrongChuoi(n.duAn.chuoi, so(o.t) ? o.t : n.t)?.i ?? 0]?.id].filter(Boolean);
    if (!ids.length) return { loi: 'Bản dựng trống.' };
    const coDat = so(o.khuNhieu) || so(o.lamNet) || typeof o.sieuNet === 'boolean';
    let d = n.duAn;
    if (coDat) {
      const k = n.thucHien({ loai: 'datNet', id: ids, ...(so(o.khuNhieu) ? { khuNhieu: o.khuNhieu } : {}), ...(so(o.lamNet) ? { lamNet: o.lamNet } : {}), ...(typeof o.sieuNet === 'boolean' ? { sieuNet: o.sieuNet } : {}) }, gop('net'));
      if (k.loi) return { loi: k.loi };
      d = k.duAn;
    }
    const tt = () => d.chuoi.filter((c) => ids.includes(c.id)).map((c) => ({ clip: c.id, ...(c.net ?? {}) }));
    if (o.sieuNet !== true) {
      if (!coDat) return { ketQua: { clip: tt(), sieuNet: await window.ctlt.hinhAi(n.mucId, d, 'trang-thai', {}) } };
      return { ketQua: { clip: tt(), ghiChu: 'Đã đặt. xem_khung (khung thật của bản dựng) thể hiện đúng như bản xuất.' } };
    }
    // Siêu nét: dựng tệp cho từng clip (chạy nền, có tiến độ ở app). `cho: false` ⇒ bắt đầu rồi trả về ngay.
    const kq: unknown[] = [];
    for (const id of ids) {
      const viec = chaySieuNet(n.mucId, d, { clip: id }, false);
      if (o.cho === false) { void viec; kq.push({ clip: id, dangDung: true }); continue; }
      const r = await viec;
      if (!r.ok) {
        const thieu = r.thieuMoHinh?.length || r.thieuGoi;
        return { loi: thieu
          ? `${r.loi} App không tự tải: gọi trang_thai_mo_hinh {hoiTai: ["real-esrgan-general-x4v3"]} để mở hộp hỏi cho người dùng bấm Tải (10 MB + thư viện ~0,4 GB nếu chưa có), rồi gọi lại lam_net {sieuNet: true}. Trong lúc chờ, lamNet / khuNhieu vẫn có tác dụng ngay.`
          : `Clip ${id}: ${r.loi}` };
      }
      kq.push({ clip: id, ...(r.daCo ? { daCo: true } : { do: r.do }) });
    }
    return { ketQua: { clip: tt(), sieuNet: kq, ghiChu: o.cho === false ? 'Đang dựng nền — xem tiến độ trong app; gọi lam_net {} để biết đã xong chưa. Chưa xong thì bản xuất vẫn dùng nguồn.' : 'Bản siêu nét đã dựng: xem_khung và bản xuất đều đọc tệp ×2 này.' } };
  },
};
