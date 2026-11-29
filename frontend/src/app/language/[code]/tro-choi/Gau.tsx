'use client';

import { GauMua, type BieuCamGau, type DangGau, type PhuKienGau, type SkinGau } from '@/components/linh-vat';

export type TamTrangGau = 'cho' | 'vui' | 'buon' | 'nghe' | 'wow' | 'thang';

/** Tâm trạng trong trò chơi ⇒ biểu cảm + dáng của Gấu CT (đặc tả mục 7: đúng = cười/cổ vũ · sai = buồn · thắng = ăn mừng). */
const BANG: Record<TamTrangGau, { bieuCam: BieuCamGau; dang: DangGau; mieng?: 'mim' }> = {
  cho: { bieuCam: 'vui', dang: 'dung', mieng: 'mim' },
  vui: { bieuCam: 'cuoi', dang: 'coVu' },
  buon: { bieuCam: 'buon', dang: 'dung' },
  nghe: { bieuCam: 'vui', dang: 'dung', mieng: 'mim' },
  wow: { bieuCam: 'anMung', dang: 'coVu' },
  thang: { bieuCam: 'anMung', dang: 'nhay' },
};
const PHU_KIEN: Record<'non' | 'tai-nghe', PhuKienGau> = { non: 'nonLa', 'tai-nghe': 'taiNghe' };

/**
 * 🐻 Gấu của mọi trò — từ 29/11/2026 là **Gấu CT** (`components/linh-vat`, SVG tách lớp) thay bản gấu nâu vẽ tay cũ.
 * Giữ nguyên API (`tamTrang`, `phuKien`, `size`) nên ba trò không phải đổi cách gọi. `phuKien` theo trò (nón lá ngồi câu,
 * tai nghe); trò không có phụ kiện riêng thì gấu đội đồ theo MÙA hiện tại. `dangSanh` = dáng đứng chào ở sảnh.
 */
export default function Gau({ tamTrang = 'cho', phuKien, size = 120, className, skin, dangSanh, nhan = '' }: {
  tamTrang?: TamTrangGau; phuKien?: 'non' | 'tai-nghe'; size?: number; className?: string; skin?: SkinGau; dangSanh?: boolean; nhan?: string;
}) {
  const b = BANG[tamTrang];
  return (
    <GauMua
      bieuCam={dangSanh ? 'vui' : b.bieuCam}
      dang={dangSanh ? 'vayChao' : b.dang}
      mieng={dangSanh ? undefined : b.mieng}
      phuKien={phuKien ? PHU_KIEN[phuKien] : undefined}
      skin={skin}
      hatRoi={false}
      kichThuoc={size}
      className={className}
      nhan={nhan}
    />
  );
}
