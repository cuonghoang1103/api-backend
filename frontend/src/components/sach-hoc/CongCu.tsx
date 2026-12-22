'use client';

/**
 * 🧰 Công cụ & tra cứu của khoá (09/11/2026). Người học: "bấm vào ngôn ngữ thì vào thẳng lộ trình từng ngày; các
 * tool và chức năng của bản cũ để ở trong vị trí ngôn ngữ đang học — mặc định ẩn, ấn nút mới hiện ra để dùng,
 * tra cứu, luyện tập… tổng hợp đầy đủ dựa trên all bài đã soạn".
 *
 *  ① Theo kỹ năng — GOM mọi mục của mọi bài trong khoá theo loại (nghe, đọc, ngữ pháp, chữ Hán…): bấm là mở đúng mục.
 *  ② Công cụ — các trang kỹ năng /language/<mã>/… của bản cũ (bảng chữ, kho từ, AI chữa bài…), sổ tay, thống kê.
 */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import {
  X, Type, BookOpen, GraduationCap, Headphones, MessagesSquare, Newspaper, HelpCircle, PenLine, Bot, Languages,
  SpellCheck, PenTool, Route, Dumbbell, NotebookPen, BarChart3, ChevronDown, ChevronRight, LayoutGrid, Search,
} from 'lucide-react';
import { languageApi } from '@/lib/language-api';
import { KHOA_PHU } from '@/lib/khoaChinh';
import { isReady, type Course } from './course';
import type { Kind, Lesson } from './types';
import st from './congCu.module.css';
import { useChu } from './chu/useChu';

const THU_TU_KIND: Kind[] = ['kana', 'vocab', 'grammar', 'kanji', 'conversation', 'listening', 'reading', 'speaking', 'writing', 'homework', 'review'];

const TRANG_KY_NANG = [
  { key: 'alphabet', icon: Type },
  { key: 'vocab', icon: BookOpen },
  { key: 'grammar', icon: GraduationCap },
  { key: 'hanzi', icon: PenTool, cjk: true },
  { key: 'listening', icon: Headphones },
  { key: 'conversation', icon: MessagesSquare },
  { key: 'reading', icon: Newspaper },
  { key: 'qna', icon: HelpCircle },
] as const;

const TRANG_AI = [
  { key: 'writing', icon: PenLine },
  { key: 'roleplay', icon: Bot },
  { key: 'translate', icon: Languages },
  { key: 'grammar-check', icon: SpellCheck },
] as const;

export function CongCu({ course, mo, dong, moBai, dau }: {
  course: Course;
  mo: boolean;
  dong: () => void;
  moBai: (l: Lesson) => void;
  /** Khối thêm ở đầu ngăn (nút đổi giao diện mới / cũ). */
  dau?: ReactNode;
}) {
  const cx = useChu();
  const code = course.lang;
  const [tab, setTab] = useState<'kynang' | 'congcu'>('kynang');
  const [kindMo, setKindMo] = useState<Kind | null>(null);
  const [tim, setTim] = useState('');
  const [dem, setDem] = useState<Record<string, number> | null>(null);

  // Số mục của các trang kỹ năng (máy chủ) — tải khi mở lần đầu.
  useEffect(() => {
    if (!mo || dem) return;
    languageApi.overview(code).then((r) => setDem((r.data.data?.counts ?? {}) as Record<string, number>)).catch(() => setDem({}));
  }, [mo, dem, code]);

  // Esc đóng ngăn.
  useEffect(() => {
    if (!mo) return;
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') dong(); };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [mo, dong]);

  // Mục của MỌI bài trong khoá, gom theo loại; kèm tên buổi để biết mục thuộc bài nào.
  const nhom = useMemo(() => {
    const buoiCua = new Map<string, string>();
    for (const d of course.days) for (const l of d.lessons) buoiCua.set(l.id, course.dayName(d.n));
    const theoKind = new Map<Kind, { l: Lesson; buoi: string }[]>();
    for (const d of course.days) {
      for (const l of d.lessons) {
        if (!isReady(l)) continue;
        const ds = theoKind.get(l.kind) ?? [];
        ds.push({ l, buoi: buoiCua.get(l.id) ?? '' });
        theoKind.set(l.kind, ds);
      }
    }
    return THU_TU_KIND.filter((k) => theoKind.has(k)).map((k) => ({ kind: k, muc: theoKind.get(k)! }));
  }, [course]);

  const q = tim.trim().toLowerCase();
  const locMuc = (ds: { l: Lesson; buoi: string }[]) => (q ? ds.filter(({ l, buoi }) => `${buoi} ${l.title}`.toLowerCase().includes(q)) : ds);

  if (!mo) return null;
  const laCjk = code === 'ja' || code === 'zh';
  const phu = KHOA_PHU[code] ?? [];

  return (
    <div className={st.nen} role="dialog" aria-modal="true" aria-label={cx.congCuTraCuu} onClick={(e) => { if (e.target === e.currentTarget) dong(); }}>
      <aside className={st.ngan}>
        <header className={st.dau}>
          <div>
            <b>{cx.congCuEmo}</b>
            <small>{course.title}</small>
          </div>
          <button type="button" className={st.dongBtn} onClick={dong} aria-label={cx.dong}><X size={18} /></button>
        </header>

        {dau && <div className={st.them}>{dau}</div>}
        <div className={st.tabs} role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'kynang'} className={tab === 'kynang' ? st.tabOn : ''} onClick={() => setTab('kynang')}>
            <LayoutGrid size={15} /> {cx.theoKyNang}
          </button>
          <button type="button" role="tab" aria-selected={tab === 'congcu'} className={tab === 'congcu' ? st.tabOn : ''} onClick={() => setTab('congcu')}>
            <Dumbbell size={15} /> {cx.congCu}
          </button>
        </div>

        {tab === 'kynang' ? (
          <div className={st.than}>
            <p className={st.ghi}>{cx.moiMucMo}</p>
            <label className={st.tim}>
              <Search size={15} aria-hidden />
              <input value={tim} onChange={(e) => setTim(e.target.value)} placeholder={cx.timMuc} />
            </label>
            {nhom.map(({ kind, muc }) => {
              const loc = locMuc(muc);
              if (!loc.length) return null;
              const moK = kindMo === kind || (!!q && loc.length <= 30);
              return (
                <section key={kind} className={st.kind} style={{ ['--k' as string]: course.hue(kind) }}>
                  <button type="button" className={st.kindDau} aria-expanded={moK} onClick={() => setKindMo(moK && !q ? null : kind)}>
                    <span className={st.kindCham} aria-hidden />
                    <span className={st.kindTen}>{course.label(kind)}</span>
                    <span className={st.kindSo}>{cx.soMuc(loc.length)}</span>
                    {moK ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  </button>
                  {moK && (
                    <ul className={st.ds}>
                      {loc.map(({ l, buoi }) => (
                        <li key={l.id}>
                          <button type="button" onClick={() => { moBai(l); dong(); }}>
                            <span className={st.buoi}>{buoi}</span>
                            <span className={st.tenMuc}>{l.title}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>
        ) : (
          <div className={st.than}>
            <div className={st.luoi}>
              <Link href={`/language/${code}/roadmap`} className={st.o}><Route size={18} /><b>{cx.loTrinh}</b><small>{cx.loTrinhMo}</small></Link>
              <Link href={`/language/${code}/practice`} className={st.o}><Dumbbell size={18} /><b>{cx.luyenTap}</b><small>{cx.luyenTapMo}</small></Link>
              <Link href={`/language/notebook?code=${code}`} className={st.o}><NotebookPen size={18} /><b>{cx.soTay}</b><small>{cx.soTayMo}</small></Link>
              <Link href={`/language/${code}/stats`} className={st.o}><BarChart3 size={18} /><b>{cx.thongKe}</b><small>{cx.thongKeMo}</small></Link>
            </div>

            <h4 className={st.h}>{cx.kyNang}</h4>
            <ul className={st.hang}>
              {TRANG_KY_NANG.filter((t) => !('cjk' in t) || laCjk).map((t) => {
                const n = dem?.[t.key] ?? 0;
                const Icon = t.icon;
                return (
                  <li key={t.key}>
                    <Link href={`/language/${code}/${t.key}`}>
                      <Icon size={17} aria-hidden />
                      <span><b>{cx.trangCc[t.key][0]}</b><small>{cx.trangCc[t.key][1]}</small></span>
                      <em>{dem === null ? '…' : n > 0 ? cx.soMucLon(n) : ''}</em>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <h4 className={st.h}>{cx.congCuAi} <span className={st.pro}>PRO</span></h4>
            <ul className={st.hang}>
              {TRANG_AI.map((t) => {
                const Icon = t.icon;
                return (
                  <li key={t.key}>
                    <Link href={`/language/${code}/${t.key}`}>
                      <Icon size={17} aria-hidden />
                      <span><b>{cx.trangCc[t.key][0]}</b><small>{cx.trangCc[t.key][1]}</small></span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            {phu.length > 0 && (
              <>
                <h4 className={st.h}>{cx.khoaKhac}</h4>
                <ul className={st.hang}>
                  {phu.map((k) => (
                    <li key={k.href}><Link href={k.href}><BookOpen size={17} aria-hidden /><span><b>{k.ten}</b></span></Link></li>
                  ))}
                </ul>
              </>
            )}
            <Link href={`/language/${code}?hub=1`} className={st.cu}>{cx.trangCu}</Link>
          </div>
        )}
      </aside>
    </div>
  );
}
