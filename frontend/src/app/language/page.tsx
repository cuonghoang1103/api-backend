import { NenVoGiaoDien } from '@/components/language/vo/NenVoGiaoDien';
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
    <NenVoGiaoDien khoa="sanh">
    <LanguageLanding
      daiApp={{
        vi: <DaiQuangBa site={CTLANGUAGE_SITE} loiMoi="Học mọi lúc trên điện thoại: gọi thoại luyện nói với CuongMini, video, podcast, từ điển viết tay và 5 trò chơi. Cùng tài khoản, cùng tiến độ với web." />,
        en: <DaiQuangBa site={CTLANGUAGE_SITE} lang="en" loiMoi="Study anywhere on your phone: speaking calls with CuongMini, videos, podcasts, a handwriting dictionary and 5 games. Same account, same progress as the web." />,
      }}
    />
    </NenVoGiaoDien>
  );
}
