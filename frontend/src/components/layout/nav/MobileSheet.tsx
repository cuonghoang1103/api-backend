'use client';

/**
 * Below 1024px the mega menus become one full-screen sheet (a right-hand
 * drawer from 640px): the same tree, the same icon tiles and descriptions,
 * grouped as an accordion. Lazy chunk.
 *
 * Focus is trapped while it is open (Tab cycles inside, Esc closes and returns
 * focus to the ☰ button); the page behind does not scroll.
 */
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CaretDown } from '@phosphor-icons/react/dist/csr/CaretDown';
import { Crown } from '@phosphor-icons/react/dist/csr/Crown';
import { FlowerTulip } from '@phosphor-icons/react/dist/csr/FlowerTulip';
import { Key } from '@phosphor-icons/react/dist/csr/Key';
import { SignOut } from '@phosphor-icons/react/dist/csr/SignOut';
import { EnvelopeSimple } from '@phosphor-icons/react/dist/csr/EnvelopeSimple';
import { Moon } from '@phosphor-icons/react/dist/csr/Moon';
import { Phone } from '@phosphor-icons/react/dist/csr/Phone';
import { MagnifyingGlass } from '@phosphor-icons/react/dist/csr/MagnifyingGlass';
import { Sun } from '@phosphor-icons/react/dist/csr/Sun';
import { X } from '@phosphor-icons/react/dist/csr/X';
import { Translate } from '@phosphor-icons/react/dist/csr/Translate';
import { lockScroll, unlockScroll } from '@/lib/scrollLock';
import { UserAvatar } from '@/components/common/UserAvatar';
import { TenNguoiDung, mucCuaToi } from '@/components/nguoi-dung';
import { usePro } from '@/hooks/usePro';
import { usePreferencesStore } from '@/store/preferencesStore';
import { MENU_HUE, MENU_LABEL, MENU_ORDER, CONTACT, menuForPath, uiCopy, type MenuId } from './navLabels';
import { ACCOUNT_LINKS, NAV_TREE, TONE, isActivePath, isVisible, toneOf, visibleMenu, type NavItem, type Viewer } from './navTree';
import { logoutEverywhere } from './navActions';
import { moBangChon } from '@/lib/chuDeMua/useChuDeMua';
import s from './nav.module.css';
import { EXIT, FADE, SPRING_SHEET, stagger } from './navMotion';

const EASE = [0.22, 1, 0.36, 1] as const;

export interface MobileSheetProps {
  open: boolean;
  lang: 'en' | 'vi';
  viewer: Viewer;
  pathname: string | null;
  user: { displayName?: string; name?: string; username?: string; email?: string } | null;
  isPro: boolean;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onToggleLocale: () => void;
  onOpenSearch: () => void;
  onChangePassword: () => void;
  onClose: () => void;
}

function Row({ it, hue, tone, lang, pathname, onClose }: { it: NavItem; hue: string; tone: string; lang: 'en' | 'vi'; pathname: string | null; onClose: () => void }) {
  const Icon = it.icon;
  return (
    <li>
      <Link
        href={it.href}
        prefetch={false}
        className={s.item}
        style={{ ['--hue' as string]: hue }}
        aria-current={isActivePath(pathname, it.href) ? 'page' : undefined}
        onClick={onClose}
      >
        <span className={s.tile} style={{ ['--tone' as string]: tone }} aria-hidden><Icon weight="duotone" /></span>
        <span className={s.itemText}>
          <span className={s.itemTitle}>{it.title[lang]}</span>
          <span className={s.itemDesc}>{it.desc[lang]}</span>
        </span>
      </Link>
    </li>
  );
}

export default function MobileSheet(props: MobileSheetProps) {
  const { open, lang, viewer, pathname, user, isPro, theme, onClose } = props;
  const reduce = useReducedMotion();
  const mucToi = mucCuaToi(usePro().status);
  const tinhToi = usePreferencesStore((p) => p.hieuUngTen) === false;
  const t = uiCopy(lang);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const [expanded, setExpanded] = useState<MenuId | 'account' | null>(() => menuForPath(pathname) ?? 'learn');

  useEffect(() => {
    if (!open) return;
    setExpanded(menuForPath(pathname) ?? 'learn');
    lockScroll();
    document.documentElement.classList.add('nav-sheet-open');
    const id = window.requestAnimationFrame(() => closeRef.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
      if (e.key !== 'Tab' || !sheetRef.current) return;
      const f = Array.from(sheetRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'))
        .filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.cancelAnimationFrame(id);
      window.removeEventListener('keydown', onKey);
      unlockScroll();
      document.documentElement.classList.remove('nav-sheet-open');
      document.querySelector<HTMLElement>('[data-mobile-menu-trigger]')?.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const name = user?.displayName || user?.name || user?.username || '';
  // Each block of the sheet rises in after the sheet itself (iOS cascade).
  const rise = (i: number) => (reduce
    ? {}
    : {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        transition: { type: 'spring' as const, stiffness: 460, damping: 34, mass: 0.8, delay: stagger(i, 0.08, 0.035, 0.4) },
      });
  const accountLinks = ACCOUNT_LINKS.filter((it) => isVisible(it, viewer));

  return (
    <AnimatePresence>
      {open && (
        <div className={s.scope} key="sheet">
          <motion.div
            className={s.sheetBackdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, pointerEvents: 'none', transition: reduce ? FADE : { ...EXIT, duration: 0.22 } }}
            transition={reduce ? FADE : { duration: 0.26, ease: EASE }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            ref={sheetRef}
            className={s.sheet}
            role="dialog"
            aria-modal="true"
            aria-label={t.menuTitle}
            // Grows out of the ☰ button (top-right) on a soft spring, like an
            // iOS sheet presented from its source; shrinks back into it on close.
            style={{ transformOrigin: 'calc(100% - 1.75rem) 2rem' }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce
              ? { opacity: 0, pointerEvents: 'none', transition: FADE }
              : { opacity: 0, scale: 0.94, y: -8, pointerEvents: 'none', transition: { ...EXIT, duration: 0.2 } }}
            transition={reduce ? FADE : { ...SPRING_SHEET, opacity: { duration: 0.2 } }}
          >
            <div className={s.sheetHead}>
              <Link href="/" className={s.brand} onClick={onClose} aria-label={t.home}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/logo-avatar-v2.jpg" alt="" width={32} height={32} className={s.brandMark} data-pro={isPro ? 'true' : 'false'} />
                <span className={s.brandWord}>Cuong<b>Thai</b></span>
              </Link>
              <span className={s.spacer} />
              <button ref={closeRef} type="button" className={s.iconBtn} onClick={onClose} aria-label={t.closeMenu}>
                <X weight="bold" />
              </button>
            </div>

            <div className={s.sheetScroll}>
              <motion.button type="button" className={s.sheetSearch} onClick={props.onOpenSearch} {...rise(0)}>
                <MagnifyingGlass weight="bold" aria-hidden />
                <span>{t.palettePlaceholder}</span>
              </motion.button>

              {viewer.isAuthenticated ? (
                <motion.div className={s.sheetAccount} {...rise(1)}>
                  <UserAvatar size={40} className="rounded-xl shrink-0" />
                  <div style={{ minWidth: 0 }}>
                    <div className={s.userName} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}><TenNguoiDung ten={name} muc={mucToi} tinh={tinhToi} /></div>
                    {user?.email && <div className={s.userMail} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</div>}
                  </div>
                </motion.div>
              ) : (
                <motion.div className={s.sheetAccount} style={{ display: 'block' }} {...rise(1)}>
                  <div className={s.userMail} style={{ fontSize: '0.875rem' }}>{t.signedOutHint}</div>
                  <div className={s.sheetAccountActions}>
                    <Link href="/login" prefetch={false} className={s.chipBtn} onClick={onClose}>{t.login}</Link>
                    <Link href="/register" prefetch={false} className={s.signupLink} onClick={onClose}>{t.signup}</Link>
                  </div>
                </motion.div>
              )}

              {MENU_ORDER.map((id, gi) => {
                const menu = visibleMenu(NAV_TREE.find((m) => m.id === id)!, viewer);
                const isOpen = expanded === id;
                const hue = MENU_HUE[id];
                return (
                  <motion.div key={id} className={s.sheetGroup} style={{ ['--hue' as string]: hue }} {...rise(2 + gi)}>
                    <button
                      type="button"
                      className={s.sheetGroupBtn}
                      aria-expanded={isOpen}
                      aria-controls={`sheet-${id}`}
                      data-mobile-group={id}
                      onClick={() => setExpanded(isOpen ? null : id)}
                    >
                      <span className={s.sheetDot} aria-hidden />
                      {MENU_LABEL[id][lang]}
                      <CaretDown weight="bold" className={s.chev} aria-hidden />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`sheet-${id}`}
                          className={s.sheetPanel}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: reduce ? 0 : 0.32, ease: [0.32, 0.72, 0, 1] }}
                        >
                          <div className={s.sheetPanelInner}>
                            {menu.sections.map((sec) => (
                              <div key={sec.id}>
                                <div className={s.sheetSectionHead}>{sec.heading[lang]}</div>
                                <ul className={s.items}>
                                  {sec.items.map((it) => (
                                    <Row key={it.href} it={it} hue={hue} tone={toneOf(it, sec, hue)} lang={lang} pathname={pathname} onClose={onClose} />
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}

              {viewer.isAuthenticated && (
                <motion.div className={s.sheetGroup} style={{ ['--hue' as string]: TONE.slate }} {...rise(2 + MENU_ORDER.length)}>
                  <button
                    type="button"
                    className={s.sheetGroupBtn}
                    aria-expanded={expanded === 'account'}
                    onClick={() => setExpanded(expanded === 'account' ? null : 'account')}
                  >
                    <span className={s.sheetDot} aria-hidden />
                    {t.account}
                    <CaretDown weight="bold" className={s.chev} aria-hidden />
                  </button>
                  <AnimatePresence initial={false}>
                    {expanded === 'account' && (
                      <motion.div
                        className={s.sheetPanel}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
                      >
                        <div className={s.sheetPanelInner}>
                          <ul className={s.items}>
                            {accountLinks.map((it) => (
                              <Row key={it.href} it={it} hue={TONE.slate} tone={toneOf(it, undefined, TONE.slate)} lang={lang} pathname={pathname} onClose={onClose} />
                            ))}
                          </ul>
                          <button type="button" className={s.menuRow} onClick={props.onChangePassword}>
                            <Key aria-hidden /> {t.changePassword}
                          </button>
                          <button
                            type="button"
                            className={`${s.menuRow} ${s.menuRowDanger}`}
                            onClick={() => { onClose(); void logoutEverywhere(t.loggedOut); }}
                          >
                            <SignOut aria-hidden /> {t.logout}
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </div>

            <div className={s.sheetFoot}>
              <button type="button" className={s.chipBtn} onClick={props.onToggleLocale} aria-label={t.languageAria}>
                <Translate aria-hidden /> {t.language}
              </button>
              <button
                type="button"
                className={s.chipBtn}
                onClick={props.onToggleTheme}
                aria-label={theme === 'dark' ? t.theme.light : t.theme.dark}
              >
                {theme === 'dark' ? <Sun aria-hidden /> : <Moon aria-hidden />}
                {theme === 'dark' ? t.themeShort.light : t.themeShort.dark}
              </button>
              <button type="button" className={s.chipBtn} onClick={() => { onClose(); setTimeout(moBangChon, 260); }} aria-label={t.season}>
                <FlowerTulip aria-hidden /> {t.seasonShort}
              </button>
              {!isPro && (
                <Link href="/pro" className={s.chipBtn} onClick={onClose}>
                  <Crown weight="fill" aria-hidden style={{ color: '#D97706' }} /> {t.getPro}
                </Link>
              )}
              {/* Hai nút liên hệ là MỘT khối: thiếu chỗ thì cả cặp xuống dòng, không để nút email rớt một mình. */}
              <span className={s.sheetContact}>
                <a href={`tel:${CONTACT.phone}`} className={s.iconBtn} aria-label={lang === 'vi' ? 'Gọi điện' : 'Call'}><Phone /></a>
                <a href={`mailto:${CONTACT.email}`} className={s.iconBtn} aria-label="Email"><EnvelopeSimple /></a>
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
