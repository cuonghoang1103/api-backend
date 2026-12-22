import localFont from 'next/font/local';
import { NenVoGiaoDien } from '@/components/language/vo/NenVoGiaoDien';

/** Archivo của phòng đĩa than, dùng lại cho biển hiệu và tiêu đề của con phố. Không nạp trước: phong cách Cổ điển không cần. */
const archivo = localFont({ src: './[code]/ielts/dia/phong/archivo.woff2', weight: '100 900', variable: '--phong-dia', display: 'swap', preload: false, adjustFontFallback: false, declarations: [{ prop: 'font-stretch', value: '62% 125%' }] });

/**
 * /language — vỏ MÁY CHỦ (17/11/2026): dựng dải tải app CT Language (hỏi App Store ở máy chủ, đệm 1 giờ) rồi trao
 * cho phần client `LanguageLanding` (danh sách khoá, học tiếp, Gấu…). Trang trước đây là client thuần.
 */
import DaiQuangBa from '@/components/appsite/DaiQuangBa';
import LanguageLanding from './LanguageLanding';
import { CTLANGUAGE_SITE } from './app/site';

export const revalidate = 3600;

export default function LanguagePage() {
  return (
    <div className={archivo.variable}>
    <NenVoGiaoDien khoa="sanh">
    <LanguageLanding
      daiApp={
        <DaiQuangBa
          site={CTLANGUAGE_SITE}
          loiMoi="Học mọi lúc trên điện thoại: gọi thoại luyện nói với CuongMini, học qua video, podcast, từ điển viết tay và 5 trò chơi — cùng tài khoản, cùng tiến độ với web."
        />
      }
    />
    </NenVoGiaoDien>
    </div>
  );
}
