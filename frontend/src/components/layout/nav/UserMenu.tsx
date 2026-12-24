'use client';

/** Avatar dropdown (lazy chunk). Arrow keys move between rows; Esc is handled by SiteNav. */
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Crown } from '@phosphor-icons/react/dist/csr/Crown';
import { FlowerTulip } from '@phosphor-icons/react/dist/csr/FlowerTulip';
import { Key } from '@phosphor-icons/react/dist/csr/Key';
import { SignOut } from '@phosphor-icons/react/dist/csr/SignOut';
import { Moon } from '@phosphor-icons/react/dist/csr/Moon';
import { Sun } from '@phosphor-icons/react/dist/csr/Sun';
import { UserAvatar } from '@/components/common/UserAvatar';
import { AnhNguoiDung, TenNguoiDung, type MucHoSo } from '@/components/nguoi-dung';
import { ACCOUNT_LINKS, isVisible, type Viewer } from './navTree';
import { uiCopy } from './navLabels';
import { logoutEverywhere } from './navActions';
import { moBangChon } from '@/lib/chuDeMua/useChuDeMua';
import s from './nav.module.css';
import { EXIT, FADE, SPRING_OPEN } from './navMotion';

export interface UserMenuProps {
  lang: 'en' | 'vi';
  user: { displayName?: string; name?: string; username?: string; email?: string } | null;
  viewer: Viewer;
  isPro: boolean;
  /** Mức hiển thị của mình; `tinh` = mình đã tắt hiệu ứng. */
  muc?: MucHoSo | null;
  tinh?: boolean;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onChangePassword: () => void;
  onClose: () => void;
}

/** Stays mounted after the first open so the close can animate (AnimatePresence lives here,
 *  not in SiteNav, to keep framer-motion out of the always-loaded nav chunk). */
export default function UserMenu({ open, ...props }: UserMenuProps & { open: boolean }) {
  return <AnimatePresence>{open && <UserMenuBody key="user-menu" {...props} />}</AnimatePresence>;
}

function UserMenuBody({ lang, user, viewer, isPro, muc, tinh, theme, onToggleTheme, onChangePassword, onClose }: UserMenuProps) {
  const reduce = useReducedMotion();
  const t = uiCopy(lang);
  const ref = useRef<HTMLDivElement | null>(null);
  const links = ACCOUNT_LINKS.filter((it) => isVisible(it, viewer));
  const name = user?.displayName || user?.name || user?.username || 'User';

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus({ preventScroll: true });
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const rows = Array.from(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    const i = rows.indexOf(document.activeElement as HTMLElement);
    e.preventDefault();
    const n = e.key === 'ArrowDown' ? (i + 1) % rows.length : (i <= 0 ? rows.length - 1 : i - 1);
    rows[n]?.focus();
  };

  return (
    <motion.div
      ref={ref}
      role="menu"
      aria-label={t.account}
      className={s.userMenu}
      // Grows out of the avatar button (top-right corner) on the shared spring.
      style={{ transformOrigin: 'calc(100% - 1.25rem) 0px' }}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduce
        ? { opacity: 0, pointerEvents: 'none', transition: FADE }
        : { opacity: 0, y: -4, scale: 0.98, pointerEvents: 'none', transition: EXIT }}
      transition={reduce ? FADE : SPRING_OPEN}
      onKeyDown={onKeyDown}
    >
      <div className={s.userHead}>
        {muc ? <AnhNguoiDung ten={name} co={38} muc={muc} tinh={tinh}><UserAvatar size={38} /></AnhNguoiDung> : <UserAvatar size={38} className="rounded-xl shrink-0" />}
        <div style={{ minWidth: 0 }}>
          <div className={s.userName} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}><TenNguoiDung ten={name} muc={muc} tinh={tinh} /></div>
          {user?.email && <div className={s.userMail} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</div>}
        </div>
      </div>
      <Link href="/pro" prefetch={false} role="menuitem" className={`${s.menuRow} ${s.menuRowPro}`} onClick={onClose}>
        <Crown weight="fill" aria-hidden /> {isPro ? `${t.pro} ✓` : t.getPro}
      </Link>
      {links.map((it) => {
        const Icon = it.icon;
        return (
          <Link key={it.href} href={it.href} prefetch={false} role="menuitem" className={s.menuRow} onClick={onClose}>
            <Icon aria-hidden /> {it.title[lang]}
          </Link>
        );
      })}
      <div className={s.menuSep} />
      <button type="button" role="menuitem" className={s.menuRow} onClick={() => { onToggleTheme(); onClose(); }}>
        {theme === 'dark' ? <Sun aria-hidden /> : <Moon aria-hidden />}
        {theme === 'dark' ? t.theme.light : t.theme.dark}
      </button>
      <button type="button" role="menuitem" className={s.menuRow} onClick={() => { onClose(); setTimeout(moBangChon, 0); }}>
        <FlowerTulip aria-hidden /> {t.season}
      </button>
      <button type="button" role="menuitem" className={s.menuRow} onClick={() => { onClose(); onChangePassword(); }}>
        <Key aria-hidden /> {t.changePassword}
      </button>
      <button
        type="button"
        role="menuitem"
        className={`${s.menuRow} ${s.menuRowDanger}`}
        onClick={() => { onClose(); void logoutEverywhere(t.loggedOut); }}
      >
        <SignOut aria-hidden /> {t.logout}
      </button>
    </motion.div>
  );
}
