'use client';

/**
 * /settings — the hub. This route was a 404 until 2026-08-08; the avatar
 * menu deep-linked straight to /settings/notifications, so the rest of
 * the settings surface had no entry point at all.
 */

import Link from 'next/link';
import { ChevronRight, Crown, Mail, CalendarDays } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { SETTINGS_SECTIONS } from './SettingsNav';
import { SETTINGS_ICON, SETTINGS_ICON_MAC_DINH } from './settingsIcons';
import { useDich } from '@/lib/useDich';
import { vung } from '@/lib/dich';

function formatDate(value?: string | null): string {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isFinite(d.getTime()) ? d.toLocaleDateString(vung()) : '—';
}

export default function SettingsIndexPage() {
  const tr = useDich();
  const user = useAuthStore((s) => s.user) as
    | (Record<string, unknown> & {
        username?: string;
        email?: string;
        displayName?: string | null;
        fullName?: string | null;
        avatarUrl?: string | null;
        isPro?: boolean;
        createdAt?: string;
      })
    | null;

  const displayName = user?.displayName || user?.fullName || user?.username || tr('Người dùng', 'User');

  return (
    <div className="w-full">
      {/* Identity card — answers "which account am I changing?" before the
          user starts flipping switches. */}
      <section
        className="mb-6 flex flex-wrap items-center gap-4 rounded-2xl border p-5"
        style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
      >
        {user?.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.avatarUrl}
            alt={displayName}
            className="h-16 w-16 rounded-full object-cover"
            style={{ border: '1px solid var(--border-color)' }}
          />
        ) : (
          <div
            className="flex h-16 w-16 items-center justify-center rounded-full text-xl font-semibold"
            style={{ background: 'var(--c-accent-soft)', color: 'var(--c-accent-text)' }}
          >
            {displayName.slice(0, 1).toUpperCase()}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              {displayName}
            </h2>
            {user?.isPro && (
              <span
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold"
                style={{ background: 'var(--c-warning-bg)', color: 'var(--c-warning)' }}
              >
                <Crown className="h-3 w-3" /> PRO
              </span>
            )}
          </div>
          <div
            className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs"
            style={{ color: 'var(--text-muted)' }}
          >
            {user?.username && <span>@{user.username}</span>}
            {user?.email && (
              <span className="inline-flex items-center gap-1">
                <Mail className="h-3 w-3" /> {user.email}
              </span>
            )}
            {user?.createdAt && (
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="h-3 w-3" /> {tr('Tham gia', 'Joined')} {formatDate(user.createdAt)}
              </span>
            )}
          </div>
        </div>

        <Link
          href="/settings/profile"
          className="ct-press rounded-lg px-4 py-2 text-sm font-semibold"
          style={{ background: 'var(--c-accent)', color: 'var(--c-on-accent)' }}
        >
          {tr('Sửa hồ sơ', 'Edit profile')}
        </Link>
      </section>

      <h2 className="mb-3 px-1 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
        {tr('Tất cả cài đặt', 'All settings')}
      </h2>

      <div className="grid gap-3 sm:grid-cols-2">
        {SETTINGS_SECTIONS.map((s) => {
          const { icon: Icon, tone } = SETTINGS_ICON[s.icon] ?? SETTINGS_ICON_MAC_DINH;
          return (
            <Link
              key={s.href}
              href={s.href}
              className="ct-lift group flex items-start gap-3 rounded-xl border p-4"
              style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
            >
              <span className="ct-icon-tone h-8 w-8 shrink-0" style={{ ['--tone' as string]: tone }} aria-hidden>
                <Icon size={28} weight="duotone" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {s.label}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {s.description}
                </p>
              </div>
              <ChevronRight
                className="mt-0.5 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                style={{ color: 'var(--text-muted)' }}
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
