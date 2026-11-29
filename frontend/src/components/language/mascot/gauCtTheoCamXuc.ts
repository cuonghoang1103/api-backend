/**
 * Cầu nối 18 cảm xúc của Gấu Bíp cũ (`CamXucGau`, vẫn là kiểu dữ liệu của trangThaiBip / kho thoại) sang
 * biểu cảm + dáng của **Gấu CT** — linh vật chính của CT Language từ 29/11/2026. Gấu pixel chỉ còn là mặt của AI chat.
 */
import type { BieuCamGau, DangGau } from '@/components/linh-vat';
import type { CamXucGau } from './GauBip';

export const GAU_CT_THEO_CAM_XUC: Record<CamXucGau, { bieuCam: BieuCamGau; dang: DangGau }> = {
  happy: { bieuCam: 'vui', dang: 'vayChao' },
  cheer: { bieuCam: 'cuoi', dang: 'coVu' },
  sad: { bieuCam: 'buon', dang: 'dung' },
  think: { bieuCam: 'suyNghi', dang: 'dung' },
  surprised: { bieuCam: 'ngacNhien', dang: 'dung' },
  sleep: { bieuCam: 'buonNgu', dang: 'dung' },
  inspect: { bieuCam: 'suyNghi', dang: 'dung' },
  grade: { bieuCam: 'vui', dang: 'docSach' },
  correct: { bieuCam: 'cuoi', dang: 'coVu' },
  wrong: { bieuCam: 'buon', dang: 'dung' },
  encourage: { bieuCam: 'vui', dang: 'coVu' },
  love: { bieuCam: 'cuoi', dang: 'vayChao' },
  streak: { bieuCam: 'vui', dang: 'chiTay' },
  celebrate: { bieuCam: 'anMung', dang: 'nhay' },
  sleepy: { bieuCam: 'buonNgu', dang: 'dung' },
  miss: { bieuCam: 'buon', dang: 'vayChao' },
  lonely: { bieuCam: 'buon', dang: 'dung' },
  comeback: { bieuCam: 'anMung', dang: 'vayChao' },
};
