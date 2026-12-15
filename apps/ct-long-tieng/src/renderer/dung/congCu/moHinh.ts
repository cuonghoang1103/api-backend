/**
 * Công cụ Trợ lý nhóm MODEL AI: `trang_thai_mo_hinh {hoiTai?}` — đọc trạng thái trình quản lý model (đã có / thiếu / đang
 * tải, dung lượng, thư viện Python, giấy phép) để Trợ lý báo người dùng cần tải gì. KHÔNG tự tải: `hoiTai` chỉ MỞ hộp hỏi
 * kèm dung lượng trên màn hình — tải khi và chỉ khi người dùng bấm Tải. Schema MCP: resources/mcp/cong-cu/mo-hinh.json.
 */
import { GOI_AI } from '../../../shared/congCu';
import { coDe, DANH_SACH_MO_HINH, moHinhTheoId } from '../../../shared/moHinh';
import { hoiTaiMoHinh } from '../../MoHinhAi';
import type { XuLyCongCu } from './index';

const NHAN = { co: 'da-co', thieu: 'thieu', 'dang-tai': 'dang-tai', loi: 'loi', 'khong-ho-tro': 'khong-ho-tro' } as const;

export const CONG_CU_MO_HINH: Record<string, XuLyCongCu> = {
  async trang_thai_mo_hinh(o) {
    const [mh, cc] = await Promise.all([window.ctlt.moHinh(), window.ctlt.congCu()]);
    const ds = DANH_SACH_MO_HINH.map((m) => {
      const t = mh.ds.find((x) => x.id === m.id)!;
      return {
        id: m.id, ten: m.ten, mucDich: m.mucDich, trangThai: NHAN[t.tinhTrang], dungLuong: coDe(t.tong),
        ...(t.tinhTrang === 'dang-tai' ? { tienDo: `${Math.floor((t.daTai / Math.max(1, t.tong)) * 100)}%` } : {}),
        ...(t.coPhanDo ? { daTaiDo: coDe(t.daTai) } : {}),
        ...(t.loi ? { loi: t.loi } : {}),
        ...(m.goi ? { thuVienPython: { ten: GOI_AI[m.goi].ten, trangThai: cc.goi[m.goi] } } : {}),
        giayPhep: m.giayPhep.ten,
      };
    });
    let hoi: string | undefined;
    const ids = (Array.isArray(o.hoiTai) ? o.hoiTai : typeof o.hoiTai === 'string' ? [o.hoiTai] : []).filter((x): x is string => !!moHinhTheoId(x));
    if (ids.length) {
      void hoiTaiMoHinh(ids);
      hoi = `Đã MỞ hộp hỏi tải ${ids.join(', ')} trên màn hình. App KHÔNG tải cho tới khi người dùng bấm "Tải"; nhắn người dùng bấm, rồi gọi lại trang_thai_mo_hinh để xem tiến độ.`;
    }
    return {
      ketQua: {
        ds, tongTrenDia: coDe(mh.tongTrenDia), thuVienPython: mh.venvByte === null ? 'chưa cài' : coDe(mh.venvByte),
        python: mh.python.duongDan ?? `thiếu — ${mh.python.loi}`,
        ...(hoi ? { hoiTai: hoi } : {}),
        goiY: 'Model thiếu ⇒ báo người dùng tên + dung lượng, gọi lại với hoiTai: ["<id>"] để mở hộp hỏi, hoặc nhờ người dùng mở Cài đặt › Model AI. Không có cách tải mà không có người dùng bấm.',
      },
    };
  },
};
