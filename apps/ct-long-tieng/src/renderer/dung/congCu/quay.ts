/**
 * Công cụ Trợ lý nhóm QUAY (I1) — CHỈ ĐỌC. Trợ lý xem được hộp Quay đang ở bước nào, nguồn nào đang bật, quyền máy,
 * đĩa trống, bản quay dở; KHÔNG có công cụ nào để AI tự bật camera / micro / ghi màn hình hay bấm Quay: việc đó chỉ
 * người dùng làm trong hộp Quay. Schema MCP: resources/mcp/cong-cu/quay.json.
 */
import { layTrangThai } from '../../quay/boGhi';
import type { XuLyCongCu } from './index';

const gb = (b: number | null) => (b === null ? null : Math.round((b / 1024 ** 3) * 10) / 10);

export const CONG_CU_QUAY: Record<string, XuLyCongCu> = {
  trang_thai_quay: async () => {
    const t = layTrangThai();
    const may = await window.ctlt.quayTrangThai();
    return {
      ketQua: {
        hopQuayDangMo: t.moHop,
        giai: t.giai,
        daQuayGiay: Math.round(t.daQuay / 100) / 10,
        nguonDangBat: t.nguon,
        vungCat: t.vung,
        daGhiByte: t.daGhi,
        lechKhoiDongMs: t.lech,
        mucThuVienVuaTao: t.ketQua?.ok ? t.ketQua.mucId : null,
        loi: t.loi,
        canhBao: t.canhBao,
        quyenMay: may.quyen,
        diaTrongGB: gb(may.diaTrong),
        banQuayDo: may.doDang.map((d) => ({ tieuDe: d.tieuDe, taoLuc: d.taoLuc, dungLuongMB: Math.round(d.dungLuong / 1024 ** 2), ranh: d.ranh })),
        ghiChu: 'Chỉ đọc. Trợ lý KHÔNG bật được camera / micro / ghi màn hình: người dùng bấm nút Quay (Thư viện hoặc thanh trên của trình dựng), chọn nguồn rồi bấm Quay. Xong quay ⇒ mục thư viện mới có sẵn dự án (màn hình = chuỗi chính, camera = video phủ tròn id "camera"); mở bằng mo_du_an rồi dựng tiếp như mọi dự án.',
      },
    };
  },
};
