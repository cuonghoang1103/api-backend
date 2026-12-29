'use client';

/**
 * /settings/appearance — theme, language, motion.
 *
 * These three controls were scattered: the theme toggle lived in the
 * avatar dropdown, the language switch in the navbar, and reduced motion
 * only honoured the OS-level `prefers-reduced-motion`. This page gathers
 * them without removing the existing shortcuts — both still work and both
 * write through the same providers, so they stay in step with this page.
 */

import { Monitor, Moon, Sun, Languages, Sparkles, Check, Crown } from 'lucide-react';
import { anCuongMini, hienCuongMini } from '@/components/cuongmini/anHien';
import { useNutNoiStore } from '@/components/cuongmini/nutNoiStore';
import { useTheme } from '@/context/ThemeContext';
import { useLocaleContext } from '@/context/LocaleContext';
import { usePreferencesStore } from '@/store/preferencesStore';
import {
  SettingsPage, SettingsCard, SettingsRow, Toggle, SyncBadge,
} from '@/components/settings/primitives';
import { cn } from '@/lib/utils';
import { AnhNguoiDung, TenNguoiDung, mucCuaToi } from '@/components/nguoi-dung';
import { usePro } from '@/hooks/usePro';
import { useAuthStore } from '@/store/authStore';
import CaiDatChuDeMua from '@/components/chuDeMua/CaiDatChuDeMua';
import CaiDatTieng from '@/components/cuongmini/tieng/CaiDatTieng';
import MucCuongMini from '@/components/cuongmini/MucCuongMini';
import { useDich } from '@/lib/useDich';

function OptionCard({
  active,
  onClick,
  icon,
  title,
  subtitle,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'relative flex flex-1 items-start gap-3 rounded-xl border p-4 text-left transition-colors',
      )}
      style={{
        background: active ? 'rgba(139,92,246,0.08)' : 'var(--bg-surface)',
        borderColor: active ? 'rgba(139,92,246,0.5)' : 'var(--border-color)',
      }}
    >
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
        style={{
          background: active ? 'rgba(139,92,246,0.18)' : 'var(--bg-card)',
          color: active ? '#8b5cf6' : 'var(--text-secondary)',
        }}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          {title}
        </p>
        <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
          {subtitle}
        </p>
      </div>
      {active && <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: '#8b5cf6' }} />}
    </button>
  );
}

export default function AppearanceSettingsPage() {
  const tr = useDich();
  const { preference, setTheme } = useTheme();
  const { locale, setLocale } = useLocaleContext();

  const reduceMotion = usePreferencesStore((s) => s.reduceMotion);
  const hieuUngTen = usePreferencesStore((s) => s.hieuUngTen) !== false;
  const setHieuUngTen = usePreferencesStore((s) => s.setHieuUngTen);
  const { status } = usePro();
  const mucToi = mucCuaToi(status);
  const toi = useAuthStore((s) => s.user);
  const tenToi = toi?.displayName || toi?.fullName || toi?.username || '';
  const setReduceMotion = usePreferencesStore((s) => s.setReduceMotion);
  // `!== false` — người dùng cũ chưa có khoá này, mặc định là BẬT.
  const hienTroLy = usePreferencesStore((s) => s.hienTroLy) !== false;
  const loiNhan = usePreferencesStore((s) => s.loiNhan) !== false;
  const setLoiNhan = usePreferencesStore((s) => s.setLoiNhan);
  const tieng = useNutNoiStore((s) => s.tieng);
  const syncStatus = usePreferencesStore((s) => s.syncStatus);

  return (
    <SettingsPage
      title={tr('Giao diện', 'Appearance')}
      description={tr('Chế độ màu, ngôn ngữ hiển thị và mức độ chuyển động của hiệu ứng.', 'Colour mode, display language and how much things move.')}
      action={<SyncBadge status={syncStatus} />}
    >
      <SettingsCard
        title={tr('Chế độ màu', 'Colour mode')}
        description={tr('Áp dụng cho toàn bộ trang web và được lưu theo tài khoản của bạn.', 'Applies to the whole site and is saved with your account.')}
        icon={<Monitor className="h-4 w-4" />}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <OptionCard
            active={preference === 'light'}
            onClick={() => setTheme('light')}
            icon={<Sun className="h-4 w-4" />}
            title={tr('Sáng', 'Light')}
            subtitle={tr('Nền trắng, hợp khi làm việc ban ngày', 'White background, good for daytime work')}
          />
          <OptionCard
            active={preference === 'dark'}
            onClick={() => setTheme('dark')}
            icon={<Moon className="h-4 w-4" />}
            title={tr('Tối', 'Dark')}
            subtitle={tr('Nền tối, dịu mắt khi dùng buổi đêm', 'Dark background, easier on the eyes at night')}
          />
          <OptionCard
            active={preference === 'system'}
            onClick={() => setTheme('system')}
            icon={<Monitor className="h-4 w-4" />}
            title={tr('Tự động', 'Automatic')}
            subtitle={tr('Theo cài đặt sáng/tối của máy (chỉ lưu trên máy này)', "Follows this device's light/dark setting (saved on this device only)")}
          />
        </div>
      </SettingsCard>

      <CaiDatChuDeMua />

      <SettingsCard
        title={tr('Ngôn ngữ', 'Language')}
        description={tr('Ngôn ngữ của giao diện. Nội dung bài viết vẫn giữ nguyên ngôn ngữ gốc của tác giả.', 'The language of the interface. Posts stay in the language their author wrote them in.')}
        icon={<Languages className="h-4 w-4" />}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <OptionCard
            active={locale === 'vi'}
            onClick={() => setLocale('vi')}
            icon={<span className="text-base">🇻🇳</span>}
            title={tr('Tiếng Việt', 'Vietnamese')}
            subtitle={tr('Ngôn ngữ mặc định của trang', "The site's default language")}
          />
          <OptionCard
            active={locale === 'en'}
            onClick={() => setLocale('en')}
            icon={<span className="text-base">🇬🇧</span>}
            title="English"
            subtitle="Interface in English"
          />
        </div>
      </SettingsCard>

      <CaiDatTieng
        dau={
          <SettingsRow
            label={tr('Hiện trợ lý ở góc màn hình', 'Show the assistant in the corner')}
            description={tr('Bong bóng CuongMini nổi ở góc dưới bên phải. Tắt đi thì nó biến mất khỏi mọi trang — bạn vẫn mở được trang AI Chat đầy đủ ở /chat. Cài đặt này đi theo tài khoản nên máy nào bạn đăng nhập cũng giống nhau.', 'The CuongMini bubble in the bottom-right corner. Turn it off and it disappears from every page; the full AI Chat page at /chat still works. This setting follows your account, so it is the same on every device you log in on.')}
            control={
              <Toggle
                checked={hienTroLy}
                onChange={(v) => { if (v) hienCuongMini(); else anCuongMini(locale === 'en'); }}
                label={tr('Hiện trợ lý ở góc màn hình', 'Show the assistant in the corner')}
              />
            }
          />
        }
        giua={hienTroLy && <MucCuongMini />}
        cuoi={<>
          {hienTroLy && <SettingsRow label={tr('Lời nhắn của CuongMini', 'Messages from CuongMini')} description={tr('Lúc bạn nghỉ tay, thỉnh thoảng CuongMini nói một câu ngắn trên đầu: hỏi thăm, mẹo dùng web, lời chúc ngày lễ. Chỉ có chữ, tự tắt sau vài giây. Không hiện khi bạn đang gõ, xem video, đọc bài hay thi.', 'When you pause, CuongMini sometimes shows a short line above its head: a hello, a tip, a holiday wish. Text only, gone in a few seconds. Never while you type, watch a video, read a lesson or take an exam.')} control={<Toggle checked={loiNhan} onChange={setLoiNhan} label={tr('Lời nhắn của CuongMini', 'Messages from CuongMini')} />} />}
          {tieng && <SettingsRow label={tr('Tiếng tuyết rơi', 'Snowfall sounds')} description={tr('Tiếng gió và chuông rất khẽ khi đang ở chủ đề mùa đông. Tự tắt khi có video hoặc nhạc.', 'Very soft wind and bells while the winter theme is on. Stops by itself when a video or music plays.')} control={<Toggle checked={tieng.bat} onChange={tieng.doi} label={tr('Tiếng tuyết rơi', 'Snowfall sounds')} />} />}
        </>}
      />

      {mucToi && (
        <SettingsCard title={tr('Khung ảnh và tên', 'Avatar frame and name')} icon={<Crown className="h-4 w-4" />}>
          <div className="mb-3 flex items-center gap-4 rounded-xl px-4 py-4" style={{ background: 'var(--bg-surface)' }}>
            <AnhNguoiDung src={toi?.avatarUrl} ten={tenToi} co={56} muc={mucToi} tinh={!hieuUngTen} />
            <span className="min-w-0 text-base font-semibold"><TenNguoiDung ten={tenToi} muc={mucToi} tinh={!hieuUngTen} /></span>
          </div>
          <SettingsRow
            label={tr('Hiệu ứng khung và tên của tôi', 'My frame and name effects')}
            description={tr('Mọi người thấy vòng sáng quanh ảnh và ánh kim lướt qua tên bạn ở bình luận, trang cá nhân, bảng xếp hạng. Tắt đi thì khung, màu tên và huy hiệu vẫn còn, chỉ đứng yên.', 'Everyone sees a glow around your avatar and a shine across your name in comments, on your profile and on leaderboards. Turn it off and your frame, name colour and badge stay, they just stand still.')}
            control={<Toggle checked={hieuUngTen} onChange={setHieuUngTen} label={tr('Hiệu ứng khung và tên của tôi', 'My frame and name effects')} />}
          />
        </SettingsCard>
      )}

      <SettingsCard title={tr('Chuyển động', 'Motion')} icon={<Sparkles className="h-4 w-4" />}>
        <SettingsRow
          label={tr('Giảm chuyển động', 'Reduce motion')}
          description={tr("Tắt gần như toàn bộ hiệu ứng chuyển cảnh và animation trên trang. Hữu ích nếu bạn thấy chóng mặt hoặc muốn máy chạy nhẹ hơn. Bật thì tuyết/hạt của chủ đề mùa cũng đứng yên (trang trí vẫn hiện). Cài đặt này lưu theo TÀI KHOẢN nên áp lên mọi máy ngay khi bạn đăng nhập. Nếu hệ điều hành của bạn đã bật 'giảm chuyển động', trang web tự tôn trọng cài đặt đó dù công tắc này đang tắt.", 'Turns off almost all transitions and animations. Useful if motion makes you dizzy or you want the site to run lighter. Snow and particles in seasonal themes stand still too (decorations stay). This is saved with your ACCOUNT, so it applies on every device as soon as you log in. If your operating system already asks for reduced motion, the site follows that even when this switch is off.')}
          control={
            <Toggle
              checked={reduceMotion}
              onChange={setReduceMotion}
              label={tr('Giảm chuyển động', 'Reduce motion')}
            />
          }
        />
      </SettingsCard>
    </SettingsPage>
  );
}
