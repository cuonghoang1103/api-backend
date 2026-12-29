'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { KHOA_CHINH } from '@/lib/khoaChinh';
import { VaoTieng } from '@/app/language/muc-tieu/VaoTieng';
import type { MaTieng } from '@/lib/tienDoBaKhoa';
import { SO_CHU_ZH_NET } from '@/lib/ctlanguage/capZhNet';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Type,
  BookOpen,
  GraduationCap,
  Headphones,
  MessagesSquare,
  Newspaper,
  HelpCircle,
  BarChart3,
  PenLine,
  Bot,
  NotebookPen,
  Route,
  Dumbbell,
  Languages,
  SpellCheck,
  PenTool,
  ChevronRight,
  Flame,
  Zap,
  Heart,
  Target,
  Layers,
  Podcast,
  Briefcase,
  Gamepad2,
  ClipboardCheck,
} from 'lucide-react';
import { languageApi } from '@/lib/language-api';
import type { LanguageOverview } from '@/types/language';
import type { PracticeStateDto } from '@/lib/language-api';
import { EmptyState, useLangUser } from '@/components/language/primitives';
import { useMotion, useCountUp } from '@/lib/motion';
import CuongMiniRobot from '@/components/cuongmini/CuongMiniRobot';
import { AoTieng } from '@/components/language/ao/AoTieng';
import s from './hub.module.css';
import { maVung, tenTieng, useChu, useTieng } from '@/app/language/chu/chung';
import { CHU_LOP } from '@/app/language/chu/lop';
import { moiDoNghe } from '@/app/language/doNghe';

type Tx = (typeof CHU_LOP)['vi'];

/**
 * The skills, in learning order.
 *
 * No per-skill colour: the old hub gave every family its own tinted tile and
 * the page read as confetti. Hierarchy now comes from type, not hue — see
 * hub.module.css.
 *
 * The old `n: 1..12` is gone. It was the tile's own position rendered into its
 * corner: a number that answered a question nobody asked.
 */
const kyNang = (tx: Tx, code: string) => [
  { key: 'alphabet', label: tx.bangChuCai, desc: tx.bangChuCaiMo, icon: Type },
  // Tiếng Trung có HAI trang chữ Hán: `hanzi` (kho trong CSDL: nghĩa, từ ghép, ôn chữ hay sai, lưu tài khoản) và
  // `viet-chu` (danh sách chuẩn HSK, chấm nét, khách luyện được) ⇒ tên phải nói rõ khác nhau ở đâu.
  { key: 'hanzi', label: code === 'zh' ? tx.vietHanZh : tx.vietHanJa, desc: code === 'zh' ? tx.vietHanZhMo : tx.vietHanJaMo, icon: PenTool },
  // ✍️ 29/11/2026 — chỉ tiếng Trung: đủ 3.000 chữ HSK 1–9 theo nét (dữ liệu tĩnh, khách luyện được).
  { key: 'viet-chu', label: tx.vietHsk, desc: tx.vietHskMo, icon: PenTool },
  { key: 'vocab', label: tx.tuVung, desc: tx.tuVungMo, icon: BookOpen },
  { key: 'grammar', label: tx.nguPhap, desc: tx.nguPhapMo, icon: GraduationCap },
  { key: 'listening', label: tx.nghe, desc: tx.ngheMo, icon: Headphones },
  { key: 'conversation', label: tx.giaoTiep, desc: tx.giaoTiepMo, icon: MessagesSquare },
  { key: 'reading', label: tx.doc, desc: tx.docMo, icon: Newspaper },
  { key: 'qna', label: 'Q&A', desc: tx.hoiDapMo, icon: HelpCircle },
  { key: 'writing', label: tx.luyenViet, desc: tx.luyenVietMo, icon: PenLine },
  { key: 'roleplay', label: tx.hoiThoaiAi, desc: tx.hoiThoaiAiMo, icon: Bot },
  { key: 'translate', label: tx.dich, desc: tx.dichMo, icon: Languages },
  { key: 'grammar-check', label: tx.kiemTraNp, desc: tx.kiemTraNpMo, icon: SpellCheck },
] as const;

// Kanji/hanzi only exist in Japanese and Chinese — showing the tile on English
// would promise a page with nothing in it.
const CJK_ONLY = new Set(['hanzi']);
const CJK_CODES = new Set(['ja', 'zh']);
/** Mục chỉ tiếng Trung + số mục cố định (không nằm trong `counts` của CSDL — tránh hiện "Sắp có"). */
const ZH_ONLY: Record<string, number> = { 'viet-chu': SO_CHU_ZH_NET };

const AI_SECTIONS = new Set(['writing', 'roleplay', 'translate', 'grammar-check']);

/** Ngôn ngữ có các mục của app CT Language (Học từ vựng · Podcast · Sổ chuyên ngành). */
const CTL_CODES = new Set(['en', 'ja', 'zh']);

/** One stat, counted up on mount. Plain numbers — no emoji bubbles. */
function Stat({ value, label, icon }: { value: number; label: string; icon: React.ReactNode }) {
  const n = useCountUp(value);
  return (
    <div className={s.stat}>
      <div className={s.statValue}><span className={s.statIcon}>{icon}</span>{n}</div>
      <div className={s.statLabel}>{label}</div>
    </div>
  );
}

/** Roadmap / Practice — the two primary entries. */
function StartCard({ href, icon, title, desc }: {
  href: string; icon: React.ReactNode; title: string; desc: string;
}) {
  return (
    <Link href={href} className={s.card}>
      <span className={s.cardIcon}>{icon}</span>
      <div className="min-w-0">
        <h3 className={s.cardTitle}>{title}</h3>
        <p className={s.cardDesc}>{desc}</p>
      </div>
      <ChevronRight size={18} className={s.chev} />
    </Link>
  );
}

/** A labelled group of skills, laid out as a table of contents. */
function SkillSection({ title, note, items, code, counts, loading, m, isAi }: {
  title: string;
  note?: string;
  items: ReadonlyArray<ReturnType<typeof kyNang>[number]>;
  code: string;
  counts: Record<string, number> | undefined;
  loading: boolean;
  m: ReturnType<typeof useMotion>;
  isAi?: boolean;
}) {
  const tx = useChu(CHU_LOP);
  const nt = useTieng();
  if (!items.length) return null;
  return (
    <motion.section variants={m.childEnter} className={s.section}>
      <div className={s.sectionHead}>
        <h2 className={s.h2}>{title}</h2>
        {note && <span className={s.sectionNote}>{note}</span>}
      </div>
      <div className={s.list}>
        {items.map((sec) => {
          const Icon = sec.icon;
          const count = counts?.[sec.key];
          // Kỹ năng chưa có nội dung: vẫn bấm vào được (trang con tự giải thích),
          // nhưng mờ đi và ghi "Sắp có" thay cho "0 mục" — một hàng "0 mục" trông
          // như trang hỏng, còn "Sắp có" nói đúng sự thật.
          // Máy chủ KHÔNG gửi số của mục (chữ Hán) thì để trống, đừng đoán là chưa có: trang kanji 2.212 chữ từng bị
          // ghi "Sắp có" vì chỗ này coi thiếu số là 0.
          const trong = !isAi && !loading && count === 0;
          return (
            <Link
              key={sec.key}
              href={`/language/${code}/${sec.key}`}
              className={s.row}
              data-trong={trong || undefined}
            >
              <span className={s.rowIcon}>
                <Icon size={19} strokeWidth={1.75} />
              </span>
              <div className={s.rowBody}>
                <h3 className={s.rowTitle}>{sec.label}</h3>
                <p className={s.rowDesc}>{sec.desc}</p>
              </div>
              {isAi ? (
                <span className={s.proTag}>PRO</span>
              ) : (
                <span className={s.rowMeta}>{loading ? '…' : trong ? tx.sapCo : count === undefined ? null : tx.soMuc(count.toLocaleString(maVung(nt)))}</span>
              )}
              <ChevronRight size={16} className={s.chev} />
            </Link>
          );
        })}
      </div>
    </motion.section>
  );
}

/** Ngôn ngữ có khoá ⇒ vào khoá đang học, chưa học gì thì hỏi (VaoTieng). Trang kỹ năng chỉ còn khi `?hub=1` (nút trong Công cụ của khoá). */
export default function LanguagePage() {
  const code = String(useParams().code);
  const [hub, setHub] = useState<boolean | null>(null); // null = chưa đọc địa chỉ
  useEffect(() => { setHub(!KHOA_CHINH[code] || new URLSearchParams(window.location.search).has('hub')); }, [code]);
  if (hub === null) return <div className={s.root} aria-busy="true" />;
  return hub ? <LanguageHub /> : <VaoTieng tieng={code as MaTieng} />;
}

function LanguageHub() {
  const tx = useChu(CHU_LOP);
  const nt = useTieng();
  const params = useParams();
  const code = String(params.code);
  const { isAuthenticated } = useLangUser();
  const [lang, setLang] = useState<LanguageOverview | null>(null);
  const [due, setDue] = useState(0);
  const [st, setSt] = useState<PracticeStateDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    languageApi
      .overview(code)
      .then((res) => alive && setLang(res.data.data ?? null))
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [code]);

  useEffect(() => {
    if (!isAuthenticated) return;
    languageApi
      .reviewQueue(code)
      .then((res) => setDue(res.data.data?.count ?? 0))
      .catch(() => {});
    // Streak/XP/hearts for the hero chips. This reuses the Practice endpoint
    // rather than adding one for three numbers — it over-fetches the lesson
    // tree, but it is the same call the learner triggers one tap later, and a
    // second endpoint returning a subset of an existing one is a second thing
    // to keep in sync. Non-blocking: the chips appear when it lands.
    languageApi
      .practice(code)
      .then((res) => setSt(res.data.data?.state ?? null))
      .catch(() => {});
  }, [code, isAuthenticated]);

  /** Thi thử (Nhật, Trung) hoặc bài xếp lớp (Anh): tên và mô tả dùng chung với quầy ở /language. */
  const thiThu = CTL_CODES.has(code) ? moiDoNghe(code as MaTieng).find((d) => d.href === `/language/${code}/de-thi`) : undefined;
  const m = useMotion();
  const counts = useMemo(
    () => {
      if (!lang?.counts) return undefined;
      const { listening: _bo, ...con } = lang.counts as Record<string, number>;
      // Bỏ số của mục Nghe: trang đó dẫn cả kho Podcast theo cấp, bảng riêng bằng 0 không có nghĩa là "Sắp có".
      return { ...con, ...(code === 'zh' ? ZH_ONLY : {}) };
    },
    [lang, code],
  );

  // Hanzi only exists in Japanese and Chinese — showing the tile on English
  // would promise a page with nothing in it.
  const visible = useMemo(
    () => kyNang(tx, code).filter((sec) => (!CJK_ONLY.has(sec.key) || CJK_CODES.has(code)) && (!(sec.key in ZH_ONLY) || code === 'zh')),
    [code, tx],
  );
  const learnSections = useMemo(() => visible.filter((sec) => !AI_SECTIONS.has(sec.key)), [visible]);
  const aiSections = useMemo(() => visible.filter((sec) => AI_SECTIONS.has(sec.key)), [visible]);

  if (!loading && !lang) {
    return (
      <div className={s.root}>
        <div className={s.notFound}>
          <EmptyState title={tx.khongThayNn} hint={tx.khongThayNnMo} />
          <div className="mt-6">
            <Link href="/language" className={s.notFoundLink}>{tx.veDanhSachNn}</Link>
          </div>
        </div>
      </div>
    );
  }

  const name = tenTieng(code, nt, lang?.name ?? code.toUpperCase());
  const heading = st && st.streak > 0 ? tx.ngayLienTiep(st.streak) : tx.homNayHocGi;
  const lede = due > 0
    ? tx.coTheDenHan(due)
    : tx.theoLoTrinh;

  return (
    <AoTieng
      code={code}
      phai={isAuthenticated && (
        <span className={s.barLinks}>
          <Link href={`/language/notebook?code=${code}`} className={s.barLink}><NotebookPen size={16} aria-hidden /> {tx.soTay}</Link>
          <Link href={`/language/${code}/stats`} className={s.barLink}><BarChart3 size={16} aria-hidden /> {tx.thongKe}</Link>
        </span>
      )}
    >
    <div className={s.root}>
      <motion.div variants={m.pageEnter} initial="hidden" animate="show">
        {/* ── Đầu trang: tiến độ của mình trước, rồi mới đến việc phải làm. ── */}
        <motion.header variants={m.childEnter} className={s.head}>
          <div className={s.chao}>
            {/* CuongMini vẫy chào, đội đồ theo mùa như mọi nơi. */}
            <div className={s.chaoMini}>
              <CuongMiniRobot size={132} mood={st && st.streak > 0 ? 'vui' : 'vay'} title={tx.miniChao(name)} />
            </div>
            <div className="min-w-0">
              <p className={s.eyebrow}>{tx.khoaCuaBan(name)}</p>
              <h1 className={s.h1}>{heading}</h1>
              <p className={s.lede}>{lede}</p>
            </div>
          </div>
          {isAuthenticated && st && (
            <div className={s.stats}>
              <Stat value={st.streak} label={tx.ngayLien} icon={<Flame size={18} />} />
              <Stat value={st.xp} label={tx.diemXp} icon={<Zap size={18} />} />
              <Stat value={st.hearts} label={tx.timCon} icon={<Heart size={17} />} />
            </div>
          )}
        </motion.header>

        {/* Ôn tập + Lộ trình + Luyện tập — the ways IN. Bigger than the skill
            rows on purpose: a hub with fourteen equal entries has no entry point. */}
        <motion.section variants={m.childEnter} className={s.section}>
          <div className={s.sectionHead}>
            <h2 className={s.h2}>{tx.batDau}</h2>
          </div>
          {isAuthenticated && due > 0 && (
            <div className={s.review}>
              <span className={s.reviewFlame} aria-hidden><Flame size={24} /></span>
              <div className="min-w-0 flex-1">
                <p className={s.reviewTitle}>{tx.theDenHan(due)}</p>
                <p className={s.reviewDesc}>{tx.onNgatQuang}</p>
              </div>
              <Link href={`/language/${code}/vocab?mode=review`} className={s.primaryBtn}>{tx.onNgay}{' '}<ChevronRight size={16} />
              </Link>
            </div>
          )}
          <div className={s.startGrid}>
            {/* 01/12/2026: cửa vào cho người chưa biết gì — đứng ĐẦU, trước mọi khoá tiếng Anh khác. */}
            {code === 'en' && (
              <StartCard
                href="/language/en/nen-tang"
                icon={<GraduationCap size={22} strokeWidth={1.75} />}
                title={tx.nenTang}
                desc={tx.nenTangMo}
              />
            )}
            <StartCard
              href={`/language/${code}/roadmap`}
              icon={<Route size={22} strokeWidth={1.75} />}
              title={tx.loTrinhHoc}
              desc={tx.loTrinhHocMo}
            />
            <StartCard
              href={`/language/${code}/practice`}
              icon={<Dumbbell size={22} strokeWidth={1.75} />}
              title={tx.luyenTap}
              desc={tx.luyenTapMo}
            />
            {thiThu && <StartCard href={thiThu.href} icon={<ClipboardCheck size={22} strokeWidth={1.75} />} title={thiThu.ten[nt]} desc={thiThu.mo[nt]} />}
            {/* IELTS sống ở đây, không ở /tech-trends nữa: một chỗ học tiếng Anh. */}
            {/* Khoá theo giáo trình của trường: Dekiru Nihongo (JPD113/JPD123). */}
            {/* 05/10/2026: khoá JP tự học 0 → N1 và CH 0 → HSK 6 (cùng khung với IELTS). */}
            {code === 'ja' && (
              <StartCard
                href="/language/ja/jp"
                icon={<Target size={22} strokeWidth={1.75} />}
                title={tx.jpTen}
                desc={tx.jpMo}
              />
            )}
            {code === 'zh' && (
              <StartCard
                href="/language/zh/ch"
                icon={<Target size={22} strokeWidth={1.75} />}
                title={tx.chTen}
                desc={tx.chMo}
              />
            )}
            {code === 'ja' && (
              <StartCard
                href="/language/ja/dekiru"
                icon={<BookOpen size={22} strokeWidth={1.75} />}
                title={tx.dekiruTen}
                desc={tx.dekiruMo}
              />
            )}
            {code === 'en' && (
              <StartCard
                href="/language/en/ielts"
                icon={<Target size={22} strokeWidth={1.75} />}
                title={tx.ieltsTen}
                desc={tx.ieltsMo}
              />
            )}
            {code === 'en' && (
              <StartCard
                href="/language/en/cau-nen"
                icon={<Languages size={22} strokeWidth={1.75} />}
                title={tx.cauNenTen}
                desc={tx.cauNenMo}
              />
            )}
            {code === 'en' && (
              <StartCard
                href="/language/en/giao-tiep"
                icon={<MessagesSquare size={22} strokeWidth={1.75} />}
                title={tx.giaoTiepAnh}
                desc={tx.giaoTiepAnhMo}
              />
            )}
            {code === 'en' && (
              <StartCard
                href="/language/en/nhan-xet-tuan"
                icon={<BarChart3 size={22} strokeWidth={1.75} />}
                title={tx.nhanXetTuan}
                desc={tx.nhanXetTuanMo}
              />
            )}
          </div>
        </motion.section>

        {/* 24/11/2026: ba mục học của app CT Language có bản web — tiến độ đi theo tài khoản (sổ "Học từ vựng", ôn lặp,
            chuỗi ngày), chán học trên điện thoại thì lên máy tính học tiếp. */}
        {CTL_CODES.has(code) && (
          <motion.section variants={m.childEnter} className={s.section}>
            <div className={s.sectionHead}>
              <h2 className={s.h2}>{tx.nhuApp}</h2>
              <span className={s.sectionNote}>{tx.chungTienDo}</span>
            </div>
            <div className={s.startGrid}>
              <StartCard
                href={`/language/${code}/hoc-tu-vung`}
                icon={<Layers size={22} strokeWidth={1.75} />}
                title={tx.hocTuVung}
                desc={code === 'en' ? tx.hocTuVungAnhMo : tx.hocTuVungMo}
              />
              <StartCard
                href={`/language/${code}/podcast`}
                icon={<Podcast size={22} strokeWidth={1.75} />}
                title={tx.podcast}
                desc={tx.podcastMo}
              />
              <StartCard
                href={`/language/${code}/so-chuyen-nganh`}
                icon={<Briefcase size={22} strokeWidth={1.75} />}
                title={tx.soChuyenNganh}
                desc={code === 'en' ? tx.soChuyenNganhAnhMo : tx.soChuyenNganhMo}
              />
              <StartCard
                href={`/language/${code}/tro-choi`}
                icon={<Gamepad2 size={22} strokeWidth={1.75} />}
                title={tx.troChoi}
                desc={code === 'ja' ? tx.troChoiNhatMo : tx.troChoiMo}
              />
            </div>
          </motion.section>
        )}

        {/* Two sections, because a lesson and an AI tool are different promises:
            one has content waiting, the other needs Pro and writes something new. */}
        <SkillSection
          title={tx.kyNang}
          note={tx.soPhan(learnSections.length)}
          items={learnSections}
          code={code}
          counts={counts}
          loading={loading}
          m={m}
        />
        <SkillSection
          title={tx.congCuAi}
          note={tx.choPro}
          items={aiSections}
          code={code}
          counts={counts}
          loading={loading}
          m={m}
          isAi
        />
      </motion.div>
    </div>
    </AoTieng>
  );
}
