'use client';

/**
 * Global ⌘K palette (lazy chunk). Searches every menu destination plus the
 * account pages, accent-insensitively and in both languages at once — typing
 * "phong thi" or "exam" both find the Exam Room. The last row hands the query
 * to people search (/friends?q=…), which the old top bar did inline.
 *
 * 22/12/2026: also courses, Academy subjects, roadmaps and articles (GET /tim-kiem/nhanh, debounced).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowElbowDownLeft } from '@phosphor-icons/react/dist/csr/ArrowElbowDownLeft';
import { MagnifyingGlass } from '@phosphor-icons/react/dist/csr/MagnifyingGlass';
import { UsersThree } from '@phosphor-icons/react/dist/csr/UsersThree';
import { Article } from '@phosphor-icons/react/dist/csr/Article';
import { BookOpenText } from '@phosphor-icons/react/dist/csr/BookOpenText';
import { GraduationCap } from '@phosphor-icons/react/dist/csr/GraduationCap';
import { MapTrifold } from '@phosphor-icons/react/dist/csr/MapTrifold';
import type { Icon } from '@phosphor-icons/react/dist/lib/types';
import { lockScroll, unlockScroll } from '@/lib/scrollLock';
import { MENU_HUE, MENU_LABEL, MENU_ORDER, uiCopy, type MenuId } from './navLabels';
import { ACCOUNT_LINKS, NAV_TREE, TONE, foldText, isVisible, toneOf, type NavItem, type Viewer } from './navTree';
import { DAI_TOI_THIEU, diemTrang, mucNoiDung, type KetQuaNhanh, type KieuNoiDung, type MucNoiDung } from './paletteSearch';
import s from './nav.module.css';
import { EASE_IOS, EXIT, FADE, SPRING_OPEN } from './navMotion';

interface Entry { item: NavItem; group: MenuId | 'account'; hay: string; title: string; tone: string }

const KIEU: Record<KieuNoiDung, { Icon: Icon; tone: string }> = {
  khoaHoc: { Icon: BookOpenText, tone: MENU_HUE.learn },
  monAcademy: { Icon: GraduationCap, tone: MENU_HUE.learn },
  loTrinh: { Icon: MapTrifold, tone: MENU_HUE.learn },
  baiViet: { Icon: Article, tone: MENU_HUE.community },
};

export interface CommandPaletteProps {
  open: boolean;
  lang: 'en' | 'vi';
  viewer: Viewer;
  onClose: () => void;
}

export default function CommandPalette({ open, lang, viewer, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const t = uiCopy(lang);
  const [q, setQ] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const entries = useMemo<Entry[]>(() => {
    const out: Entry[] = [];
    const seen = new Set<string>();
    const push = (item: NavItem, group: Entry['group'], tone: string) => {
      if (!isVisible(item, viewer) || seen.has(item.href)) return;
      seen.add(item.href);
      out.push({
        item,
        group,
        tone,
        title: foldText(`${item.title.en} ${item.title.vi}`),
        hay: foldText([item.title.en, item.title.vi, item.desc.en, item.desc.vi, item.keywords ?? '', item.href].join(' ')),
      });
    };
    for (const m of NAV_TREE) for (const sec of m.sections) for (const it of sec.items) push(it, m.id, toneOf(it, sec, MENU_HUE[m.id]));
    for (const it of ACCOUNT_LINKS) push(it, 'account', toneOf(it, undefined, TONE.slate));
    return out;
  }, [viewer]);

  const folded = foldText(q);
  const results = useMemo(() => {
    if (!folded) return entries.map((e) => ({ e, score: 0 }));
    return entries
      .map((e) => ({ e, score: diemTrang(e.title, e.hay, folded) }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score);
  }, [entries, folded]);

  // Khoá, môn, lộ trình, bài viết: hỏi máy chủ sau khi ngừng gõ 220 ms; gõ tiếp thì huỷ lượt cũ. Kết quả cũ giữ trên màn
  // hình tới khi có kết quả mới, để danh sách không chớp trống giữa hai phím.
  const [noiDung, setNoiDung] = useState<{ q: string; data: KetQuaNhanh | null; loi: boolean }>({ q: '', data: null, loi: false });
  const canHoi = open && folded.length >= DAI_TOI_THIEU;
  useEffect(() => {
    if (!canHoi) { setNoiDung({ q: '', data: null, loi: false }); return; }
    const ctl = new AbortController();
    const hen = window.setTimeout(() => {
      fetch(`/api/v1/tim-kiem/nhanh?q=${encodeURIComponent(folded)}`, { signal: ctl.signal, headers: { accept: 'application/json' } })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
        .then((j: { data?: KetQuaNhanh }) => setNoiDung({ q: folded, data: j.data ?? null, loi: false }))
        .catch(() => { if (!ctl.signal.aborted) setNoiDung({ q: folded, data: null, loi: true }); });
    }, 220);
    return () => { window.clearTimeout(hen); ctl.abort(); };
  }, [canHoi, folded]);
  const dangHoi = canHoi && noiDung.q !== folded;
  const muc = useMemo(() => mucNoiDung(noiDung.data, lang), [noiDung.data, lang]);
  // Kết quả về sau dòng "Tìm người" ⇒ phải tự đưa lựa chọn lên dòng ĐẦU, không thì Enter mở trang tìm người.
  const [dangChon, setDangChon] = useState('');
  const dau = folded
    ? results.find((r) => r.score > 1)?.e.item.href ?? (muc[0] ? `${muc[0].kieu}:${muc[0].href}` : results[0]?.e.item.href)
    : undefined;
  useEffect(() => { if (dau) setDangChon(dau); }, [dau, noiDung.q]);
  const trong = results.length === 0 && muc.length === 0 && !dangHoi;

  useEffect(() => {
    if (!open) return;
    setQ('');
    lockScroll();
    const id = window.requestAnimationFrame(() => inputRef.current?.focus());
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); onClose(); } };
    window.addEventListener('keydown', onKey);
    return () => { window.cancelAnimationFrame(id); window.removeEventListener('keydown', onKey); unlockScroll(); };
  }, [open, onClose]);

  const go = (href: string) => { onClose(); router.push(href); };

  const renderItem = (e: Entry) => {
    const Icon = e.item.icon;
    const hue = e.group === 'account' ? TONE.slate : MENU_HUE[e.group];
    return (
      <Command.Item
        key={e.item.href}
        value={e.item.href}
        onSelect={() => go(e.item.href)}
        className={s.paletteItem}
        style={{ ['--hue' as string]: hue }}
      >
        <span className={s.tile} style={{ ['--tone' as string]: e.tone }} aria-hidden><Icon weight="duotone" /></span>
        <span style={{ minWidth: 0 }}>
          <div className={s.paletteItemTitle}>{e.item.title[lang]}</div>
          <div className={s.paletteItemDesc}>{e.item.desc[lang]}</div>
        </span>
      </Command.Item>
    );
  };

  const renderNoiDung = (m: MucNoiDung) => {
    const { Icon: I, tone } = KIEU[m.kieu];
    return (
      <Command.Item key={`${m.kieu}:${m.href}`} value={`${m.kieu}:${m.href}`} onSelect={() => go(m.href)} className={s.paletteItem} style={{ ['--hue' as string]: tone }}>
        <span className={s.tile} style={{ ['--tone' as string]: tone }} aria-hidden><I weight="duotone" /></span>
        <span style={{ minWidth: 0 }}>
          <div className={s.paletteItemTitle}>{m.title}</div>
          <div className={s.paletteItemDesc}>{t.paletteKinds[m.kieu]}</div>
        </span>
      </Command.Item>
    );
  };

  const groups: Array<MenuId | 'account'> = [...MENU_ORDER, 'account'];

  return (
    <AnimatePresence>
      {open && (
        <div className={s.scope} key="palette">
          <motion.div
            className={s.paletteBackdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, pointerEvents: 'none', transition: reduce ? FADE : EXIT }}
            transition={reduce ? FADE : { duration: 0.15, ease: EASE_IOS }}
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            className={s.palette}
            role="dialog"
            aria-modal="true"
            aria-label={t.paletteTitle}
            style={{ transformOrigin: '50% 0%' }}
            initial={reduce ? { opacity: 0, x: '-50%' } : { opacity: 0, x: '-50%', y: -6, scale: 0.97 }}
            animate={{ opacity: 1, x: '-50%', y: 0, scale: 1 }}
            exit={reduce
              ? { opacity: 0, x: '-50%', pointerEvents: 'none', transition: FADE }
              : { opacity: 0, x: '-50%', y: -4, scale: 0.98, pointerEvents: 'none', transition: EXIT }}
            transition={reduce ? FADE : SPRING_OPEN}
          >
            <Command shouldFilter={false} value={dangChon} onValueChange={setDangChon} loop label={t.paletteTitle} style={{ display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}>
              <div className={s.paletteInputRow}>
                <MagnifyingGlass weight="bold" aria-hidden />
                <Command.Input
                  ref={inputRef}
                  value={q}
                  onValueChange={setQ}
                  placeholder={t.palettePlaceholder}
                  className={s.paletteInput}
                />
                <kbd className={s.kbd}>Esc</kbd>
              </div>
              <Command.List className={s.paletteList}>
                {folded ? (
                  <>
                    {/* Trang trùng TÊN trước, rồi khoá/bài viết, rồi trang chỉ khớp ở mô tả. */}
                    {results.filter((r) => r.score > 1).slice(0, 12).map((r) => renderItem(r.e))}
                    {muc.map(renderNoiDung)}
                    {results.filter((r) => r.score === 1).slice(0, 18).map((r) => renderItem(r.e))}
                    {dangHoi && muc.length === 0 && <div className={s.paletteNote} role="status">{t.paletteLoading}</div>}
                    {(trong || (noiDung.loi && !dangHoi)) && (
                      <>
                        <div className={s.paletteNote} role="status">{noiDung.loi ? t.paletteError : t.paletteEmpty}</div>
                        <Command.Item value="goi-y:/courses" onSelect={() => go('/courses')} className={s.paletteItem} style={{ ['--hue' as string]: MENU_HUE.learn }}>
                          <span className={s.tile} style={{ ['--tone' as string]: MENU_HUE.learn }} aria-hidden><BookOpenText weight="duotone" /></span>
                          <span className={s.paletteItemTitle}>{t.paletteAllCourses}</span>
                        </Command.Item>
                        <Command.Item value="goi-y:/tech-trends" onSelect={() => go('/tech-trends')} className={s.paletteItem} style={{ ['--hue' as string]: MENU_HUE.community }}>
                          <span className={s.tile} style={{ ['--tone' as string]: MENU_HUE.community }} aria-hidden><Article weight="duotone" /></span>
                          <span className={s.paletteItemTitle}>{t.paletteAllArticles}</span>
                        </Command.Item>
                      </>
                    )}
                    <Command.Item
                      value={`people:${q}`}
                      onSelect={() => go(`/friends?q=${encodeURIComponent(q.trim())}`)}
                      className={s.paletteItem}
                      style={{ ['--hue' as string]: MENU_HUE.community }}
                    >
                      <span className={s.tile} style={{ ['--tone' as string]: TONE.blue }} aria-hidden><UsersThree weight="duotone" /></span>
                      <span className={s.paletteItemTitle}>{t.paletteSearchPeople} “{q.trim()}”</span>
                    </Command.Item>
                  </>
                ) : (
                  groups.map((g) => {
                    const list = entries.filter((e) => e.group === g);
                    if (!list.length) return null;
                    return (
                      <Command.Group
                        key={g}
                        heading={<div className={s.paletteGroupHead}>{g === 'account' ? t.paletteAccount : MENU_LABEL[g][lang]}</div>}
                      >
                        {list.map(renderItem)}
                      </Command.Group>
                    );
                  })
                )}
              </Command.List>
              <div className={s.paletteFoot}>
                <ArrowElbowDownLeft size={13} weight="bold" aria-hidden /> {t.paletteHint}
              </div>
            </Command>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
