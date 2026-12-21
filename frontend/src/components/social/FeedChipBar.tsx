'use client';

/**
 * FeedChipBar — MỘT hàng chip cuộn ngang thay cho 4 hàng lọc cũ của /feed (21/12/2026, user giao quyết: gộp).
 *
 * Trước: FeedTypeTabs (Tất cả/Bài viết/Video/File) + NewsCategoryTabs (chủ đề bot) + FeedFilterTabs (Tất cả/Đang theo
 * dõi/Phổ biến) + hàng danh mục video ⇒ bốn hàng chip chồng nhau trước bài đầu tiên. Giờ một hàng, chia nhóm bằng vạch
 * mảnh, kiểu chip của Facebook/YouTube:
 *
 *   [Dành cho bạn] [Đang theo dõi] [Phổ biến] │ [Bài viết] [Video] [File] │ [Học mỗi ngày] [Claude] … │ [IT] [Java] …
 *
 * Mỗi nhóm vẫn là MỘT chiều lọc độc lập (giữ nguyên ?f= / ?tab= / ?news= / ?vc= trên URL như trước) — chip trong nhóm
 * bấm lần nữa là bỏ chọn. "Dành cho bạn" = xoá mọi lọc. Nhóm chủ đề bot chỉ hiện ở feed bài viết (như cũ); nhóm danh mục
 * video chỉ hiện ở Tất cả/Video khi admin đã tạo danh mục.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { CaretLeft } from '@phosphor-icons/react/dist/csr/CaretLeft';
import { CaretRight } from '@phosphor-icons/react/dist/csr/CaretRight';
import { House } from '@phosphor-icons/react/dist/csr/House';
import { UsersThree } from '@phosphor-icons/react/dist/csr/UsersThree';
import { Fire } from '@phosphor-icons/react/dist/csr/Fire';
import { Article } from '@phosphor-icons/react/dist/csr/Article';
import { FilmStrip } from '@phosphor-icons/react/dist/csr/FilmStrip';
import { Paperclip } from '@phosphor-icons/react/dist/csr/Paperclip';
import type { FeedFilter } from '@/components/social/FeedFilterTabs';
import type { FeedType } from '@/components/social/FeedTypeTabs';
import type { FeedCounts } from '@/hooks/useSocialQueries';
import { NEWS_CATEGORIES, type NewsCategory } from '@/lib/botRegistry';
import './xaHoi.css';

interface Props {
  feedFilter: FeedFilter;
  onFeedFilterChange: (f: FeedFilter) => void;
  feedType: FeedType;
  onFeedTypeChange: (t: FeedType) => void;
  counts?: FeedCounts;
  newsCategory: NewsCategory | null;
  onNewsCategoryChange: (c: NewsCategory | null) => void;
  videoCategories: Array<{ id: number; name: string }>;
  videoCategoryId: number | null;
  onVideoCategoryChange: (id: number | null) => void;
}

function Chip({ chon, onClick, children, title }: { chon: boolean; onClick: () => void; children: ReactNode; title?: string }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={chon}
      title={title}
      onClick={onClick}
      className={`ct-chip-feed inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13.5px] font-medium transition-colors ${
        chon ? 'ct-chip-feed--chon' : ''
      }`}
    >
      {children}
    </button>
  );
}

const Vach = () => <span aria-hidden className="mx-1 h-5 w-px shrink-0" style={{ background: 'var(--border-color)' }} />;

const soGon = (n?: number) => (n == null ? null : n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n));

export default function FeedChipBar(p: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [mep, datMep] = useState({ trai: false, phai: false });
  const doMep = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const trai = el.scrollLeft > 4;
    const phai = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    datMep((c) => (c.trai === trai && c.phai === phai ? c : { trai, phai }));
  }, []);
  useEffect(() => {
    doMep();
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(doMep);
    ro.observe(el);
    return () => ro.disconnect();
  }, [doMep]);

  const macDinh = p.feedFilter === 'all' && p.feedType === 'all' && p.newsCategory == null && p.videoCategoryId == null;
  const veMacDinh = () => {
    if (p.feedFilter !== 'all') p.onFeedFilterChange('all');
    if (p.feedType !== 'all') p.onFeedTypeChange('all');
    if (p.newsCategory != null) p.onNewsCategoryChange(null);
    if (p.videoCategoryId != null) p.onVideoCategoryChange(null);
  };
  const hienChuDe = p.feedType === 'all' || p.feedType === 'post';
  const hienDanhMucVideo = (p.feedType === 'video' || p.feedType === 'all') && p.videoCategories.length > 0;
  const cuon = (h: 1 | -1) => ref.current?.scrollBy({ left: h * 260, behavior: 'smooth' });

  const TYPES: Array<{ v: Exclude<FeedType, 'all'>; nhan: string; Icon: typeof Article; k: keyof FeedCounts }> = [
    { v: 'post', nhan: 'Bài viết', Icon: Article, k: 'post' },
    { v: 'video', nhan: 'Video', Icon: FilmStrip, k: 'video' },
    { v: 'file', nhan: 'File', Icon: Paperclip, k: 'file' },
  ];

  return (
    <div className="ct-chip-bar relative">
      {mep.trai && (
        <button type="button" onClick={() => cuon(-1)} aria-label="Cuộn bộ lọc sang trái"
          className="ct-chip-bar__nut absolute left-0 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full sm:flex">
          <CaretLeft size={16} weight="bold" />
        </button>
      )}
      <div
        ref={ref}
        onScroll={doMep}
        role="tablist"
        aria-label="Lọc bảng tin"
        className="flex items-center gap-2 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{
          maskImage: `linear-gradient(90deg, ${mep.trai ? 'transparent 0, #000 40px' : '#000 0'}, #000 calc(100% - 40px), ${mep.phai ? 'transparent 100%' : '#000 100%'})`,
        }}
      >
        <Chip chon={macDinh} onClick={veMacDinh} title="Bỏ mọi bộ lọc — mọi bài mới nhất"><House size={16} weight={macDinh ? 'fill' : 'regular'} /> Dành cho bạn</Chip>
        <Chip chon={p.feedFilter === 'following'} onClick={() => p.onFeedFilterChange(p.feedFilter === 'following' ? 'all' : 'following')}
          title="Chỉ bài của người bạn theo dõi — kết hợp được với Bài viết/Video/File">
          <UsersThree size={16} weight={p.feedFilter === 'following' ? 'fill' : 'regular'} /> Đang theo dõi
        </Chip>
        <Chip chon={p.feedFilter === 'popular'} onClick={() => p.onFeedFilterChange(p.feedFilter === 'popular' ? 'all' : 'popular')}
          title="Bài 7 ngày gần đây, xếp theo lượt thích + bình luận + lượt lưu">
          <Fire size={16} weight={p.feedFilter === 'popular' ? 'fill' : 'regular'} /> Phổ biến
        </Chip>
        <Vach />
        {TYPES.map(({ v, nhan, Icon, k }) => {
          const chon = p.feedType === v;
          const so = soGon(p.counts?.[k]);
          return (
            <Chip key={v} chon={chon} onClick={() => p.onFeedTypeChange(chon ? 'all' : v)}
              title={so ? `${nhan} — tổng ${p.counts?.[k]} trên toàn Bảng tin (số này không đổi theo bộ lọc khác)` : nhan}>
              <Icon size={16} weight={chon ? 'fill' : 'regular'} /> {nhan}
              {so && so !== '0' && <span className="ct-chip-feed__so tabular-nums">{so}</span>}
            </Chip>
          );
        })}
        {hienChuDe && (
          <>
            <Vach />
            {NEWS_CATEGORIES.map((c) => {
              const chon = p.newsCategory === c.key;
              return (
                <Chip key={c.key} chon={chon} onClick={() => p.onNewsCategoryChange(chon ? null : c.key)} title={`Chủ đề ${c.label}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.avatar} alt="" width={18} height={18} className="h-[18px] w-[18px] rounded-full object-cover" loading="lazy" decoding="async" />
                  {c.label}
                </Chip>
              );
            })}
          </>
        )}
        {hienDanhMucVideo && (
          <>
            <Vach />
            {p.videoCategories.map((c) => {
              const chon = p.videoCategoryId === c.id;
              return (
                <Chip key={c.id} chon={chon} onClick={() => p.onVideoCategoryChange(chon ? null : c.id)} title={`Danh mục video ${c.name}`}>
                  {c.name}
                </Chip>
              );
            })}
          </>
        )}
      </div>
      {mep.phai && (
        <button type="button" onClick={() => cuon(1)} aria-label="Cuộn bộ lọc sang phải"
          className="ct-chip-bar__nut absolute right-0 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full sm:flex">
          <CaretRight size={16} weight="bold" />
        </button>
      )}
    </div>
  );
}
