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

import { Monitor, Moon, Sun, Languages, Sparkles, Check, Bot, Crown } from 'lucide-react';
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
  const tieng = useNutNoiStore((s) => s.tieng);
  const syncStatus = usePreferencesStore((s) => s.syncStatus);

  return (
    <SettingsPage
      title="Giao diện"
      description="Chế độ màu, ngôn ngữ hiển thị và mức độ chuyển động của hiệu ứng."
      action={<SyncBadge status={syncStatus} />}
    >
      <SettingsCard
        title="Chế độ màu"
        description="Áp dụng cho toàn bộ trang web và được lưu theo tài khoản của bạn."
        icon={<Monitor className="h-4 w-4" />}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <OptionCard
            active={preference === 'light'}
            onClick={() => setTheme('light')}
            icon={<Sun className="h-4 w-4" />}
            title="Sáng"
            subtitle="Nền trắng, hợp khi làm việc ban ngày"
          />
          <OptionCard
            active={preference === 'dark'}
            onClick={() => setTheme('dark')}
            icon={<Moon className="h-4 w-4" />}
            title="Tối"
            subtitle="Nền tối, dịu mắt khi dùng buổi đêm"
          />
          <OptionCard
            active={preference === 'system'}
            onClick={() => setTheme('system')}
            icon={<Monitor className="h-4 w-4" />}
            title="Tự động"
            subtitle="Theo cài đặt sáng/tối của máy (chỉ lưu trên máy này)"
          />
        </div>
      </SettingsCard>

      <CaiDatChuDeMua />

      <SettingsCard
        title="Ngôn ngữ"
        description="Ngôn ngữ của giao diện. Nội dung bài viết vẫn giữ nguyên ngôn ngữ gốc của tác giả."
        icon={<Languages className="h-4 w-4" />}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <OptionCard
            active={locale === 'vi'}
            onClick={() => setLocale('vi')}
            icon={<span className="text-base">🇻🇳</span>}
            title="Tiếng Việt"
            subtitle="Ngôn ngữ mặc định của trang"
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

      <SettingsCard title="Trợ lý AI" icon={<Bot className="h-4 w-4" />}>
        <SettingsRow
          label="Hiện trợ lý ở góc màn hình"
          description="Bong bóng CuongMini nổi ở góc dưới bên phải. Tắt đi thì nó biến mất khỏi mọi trang — bạn vẫn mở được trang AI Chat đầy đủ ở /chat. Cài đặt này đi theo tài khoản nên máy nào bạn đăng nhập cũng giống nhau."
          control={
            <Toggle
              checked={hienTroLy}
              onChange={(v) => { if (v) hienCuongMini(); else anCuongMini(locale === 'en'); }}
              label="Hiện trợ lý ở góc màn hình"
            />
          }
        />
        {tieng && <SettingsRow label="Tiếng tuyết rơi" description="Tiếng gió và chuông rất khẽ khi đang ở chủ đề mùa đông. Tự tắt khi có video hoặc nhạc." control={<Toggle checked={tieng.bat} onChange={tieng.doi} label="Tiếng tuyết rơi" />} />}
      </SettingsCard>

      {mucToi && (
        <SettingsCard title="Khung ảnh và tên" icon={<Crown className="h-4 w-4" />}>
          <div className="mb-3 flex items-center gap-4 rounded-xl px-4 py-4" style={{ background: 'var(--bg-surface)' }}>
            <AnhNguoiDung src={toi?.avatarUrl} ten={tenToi} co={56} muc={mucToi} tinh={!hieuUngTen} />
            <span className="min-w-0 text-base font-semibold"><TenNguoiDung ten={tenToi} muc={mucToi} tinh={!hieuUngTen} /></span>
          </div>
          <SettingsRow
            label="Hiệu ứng khung và tên của tôi"
            description="Mọi người thấy vòng sáng quanh ảnh và ánh kim lướt qua tên bạn ở bình luận, trang cá nhân, bảng xếp hạng. Tắt đi thì khung, màu tên và huy hiệu vẫn còn, chỉ đứng yên."
            control={<Toggle checked={hieuUngTen} onChange={setHieuUngTen} label="Hiệu ứng khung và tên của tôi" />}
          />
        </SettingsCard>
      )}

      <SettingsCard title="Chuyển động" icon={<Sparkles className="h-4 w-4" />}>
        <SettingsRow
          label="Giảm chuyển động"
          description="Tắt gần như toàn bộ hiệu ứng chuyển cảnh và animation trên trang. Hữu ích nếu bạn thấy chóng mặt hoặc muốn máy chạy nhẹ hơn. Bật thì tuyết/hạt của chủ đề mùa cũng đứng yên (trang trí vẫn hiện). Cài đặt này lưu theo TÀI KHOẢN nên áp lên mọi máy ngay khi bạn đăng nhập. Nếu hệ điều hành của bạn đã bật 'giảm chuyển động', trang web tự tôn trọng cài đặt đó dù công tắc này đang tắt."
          control={
            <Toggle
              checked={reduceMotion}
              onChange={setReduceMotion}
              label="Giảm chuyển động"
            />
          }
        />
      </SettingsCard>
    </SettingsPage>
  );
}
