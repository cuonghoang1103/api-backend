/**
 * Sổ đăng ký công cụ Trợ lý MỞ RỘNG (đợt G trở đi): mỗi nhóm tính năng một tệp riêng trong thư mục này, xuất
 * `Record<tên, xuLy>`; gộp ở đây. `xuLyCongCuTroLy` (troLyCongCu.ts) tra sổ này trước khi báo "không có công cụ".
 * Schema MCP tương ứng: `resources/mcp/cong-cu/<nhóm>.json` (mảng {name, description, inputSchema, hetGioMs?}) —
 * tro-ly-mcp.cjs tự nạp. Nhiều agent làm song song ⇒ mỗi agent chỉ sửa tệp của nhóm mình + MỘT dòng ở đây.
 */
import type { NguCanhTroLy } from '../troLyCongCu';
import { CONG_CU_BRAND } from './brand';
import { CONG_CU_DONG_BO } from './dongBo';
import { CONG_CU_HANG_DEM } from './hangDem';
import { CONG_CU_KHO } from './kho';
import { CONG_CU_LAM_SACH } from './lamSach';
import { CONG_CU_LOI } from './loi';
import { CONG_CU_G1 } from './g1';
import { CONG_CU_HOC_ANH } from './hocTiengAnh';
import { CONG_CU_SOAT } from './soat';
import { CONG_CU_STOCK } from './stock';
import { CONG_CU_LOOK } from './look';
import { CONG_CU_CONG_THUC } from './congThuc';
import { CONG_CU_QUAY } from './quay';
import { CONG_CU_MULTICAM } from './multicam';
import { CONG_CU_KHOI_VAI } from './khoiVai';
import { CONG_CU_MIXER } from './mixer';
import { CONG_CU_TU_ZOOM } from './tuZoom';
import { CONG_CU_DANG_BAI } from './dangBai';
import { CONG_CU_LENH_NOI } from './lenhNoi';
import { CONG_CU_HINH } from './hinh';
import { CONG_CU_AM_TU_DONG } from './amTuDong';
import { CONG_CU_MAT_NA } from './matNa';
import { CONG_CU_MOTION } from './motion';
import { CONG_CU_MAU_LOP } from './mauLop';
import { CONG_CU_TOC } from './toc';
import { CONG_CU_CREATOR } from './creator';
import { CONG_CU_HINH_AI } from './hinhAi';
import { CONG_CU_MO_HINH } from './moHinh';
import { CONG_CU_VIRAL } from './viral';
import { CONG_CU_HIEU } from './hieu';
import { CONG_CU_THAO_TAC } from './thaoTac';
import { CONG_CU_TIM_DOAN } from './timDoan';
import { CONG_CU_TU_KIEM } from './tuKiem';
import { CONG_CU_PHONG_CACH } from './phongCach';

export type XuLyCongCu = (o: Record<string, unknown>, n: NguCanhTroLy) => Promise<{ ketQua?: unknown; loi?: string }>;

export const CONG_CU_THEM: Record<string, XuLyCongCu> = {
  ...CONG_CU_BRAND,
  ...CONG_CU_DONG_BO,
  ...CONG_CU_HANG_DEM,
  ...CONG_CU_KHO,
  ...CONG_CU_LAM_SACH,
  ...CONG_CU_LOI,
  ...CONG_CU_G1,
  ...CONG_CU_HOC_ANH,
  ...CONG_CU_SOAT,
  ...CONG_CU_STOCK,
  ...CONG_CU_LOOK,
  ...CONG_CU_CONG_THUC,
  ...CONG_CU_QUAY,
  ...CONG_CU_MULTICAM,
  ...CONG_CU_KHOI_VAI,
  ...CONG_CU_MIXER,
  ...CONG_CU_TU_ZOOM,
  ...CONG_CU_DANG_BAI,
  ...CONG_CU_LENH_NOI,
  ...CONG_CU_HINH,
  ...CONG_CU_AM_TU_DONG,
  ...CONG_CU_MAT_NA,
  ...CONG_CU_MOTION,
  ...CONG_CU_MAU_LOP,
  ...CONG_CU_TOC,
  ...CONG_CU_CREATOR,
  ...CONG_CU_HINH_AI,
  ...CONG_CU_MO_HINH,
  ...CONG_CU_VIRAL,
  ...CONG_CU_HIEU,
  ...CONG_CU_THAO_TAC,
  ...CONG_CU_TIM_DOAN,
  ...CONG_CU_TU_KIEM,
  ...CONG_CU_PHONG_CACH,
};
