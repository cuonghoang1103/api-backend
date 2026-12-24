'use client';

/**
 * Khu "Nổi bật · Đang hot · Nâng cao" kiểu trang khuyến mãi — dùng chung cho /courses và /academy (giai đoạn 7b).
 *
 * Chủ web muốn trình bày như đang SALE dù mọi khoá đều miễn phí ⇒ huy hiệu Hot/Mới/Nổi bật/Nâng cao, vé "Miễn phí" trên
 * ảnh và giá "0đ · Miễn phí trọn đời". KHÔNG có giá gốc gạch ngang, KHÔNG "−100%", KHÔNG đồng hồ đếm ngược — không bịa
 * thứ gây hiểu lầm. Danh sách + huy hiệu do `chonNoiBat.ts` tính từ dữ liệu thật.
 *
 * Bố cục: thẻ to hơn thẻ thường (3 thẻ/hàng ở desktop thay vì 4), hàng ngang cuộn ngang có điểm dừng (scroll-snap),
 * nút ‹ › ở desktop, điện thoại vuốt (thẻ 85% bề ngang để lộ mép thẻ sau). Tab đổi danh sách bằng `Tabs` chung.
 * Ảnh bìa hỏng/thiếu (vd. nestjs, mongodb đang 404) ⇒ ô màu token + mã/tên ngắn, không ô vỡ.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { LinkThe } from '@/components/common/LinkThe';
import { ArrowRight, ChevronLeft, ChevronRight, Flame, Gift, GraduationCap, Sparkles, Star, type LucideIcon } from 'lucide-react';
import { Tabs } from '@/components/ui/Tabs';
import { BiaDuPhong } from '@/components/ui/BiaDuPhong';
import { cn } from '@/lib/utils';
import type { LoaiHuyHieu, MucNoiBat, TabNoiBat } from './chonNoiBat';

export interface ChuNoiBat {
  nhan: string;
  tieuDe: string;
  moTa: string;
  dai: string;
  tab: Record<TabNoiBat, string>;
  huyHieu: Record<LoaiHuyHieu, string>;
  gia: string;
  mienPhi: string;
  ve: string;
  hocNgay: string;
  truoc: string;
  sau: string;
  nhanDs: (tab: string) => string;
}

export const CHU_NOI_BAT: Record<'vi' | 'en', Omit<ChuNoiBat, 'tieuDe' | 'moTa' | 'tab'>> = {
  vi: {
    nhan: 'Miễn phí 100%',
    dai: 'Mọi khoá học trên CuongThai đều miễn phí — học trọn, không giới hạn thời gian.',
    huyHieu: { hot: 'Hot', moi: 'Mới', noiBat: 'Nổi bật', nangCao: 'Nâng cao' },
    gia: '0đ',
    mienPhi: 'Miễn phí trọn đời',
    ve: 'Miễn phí',
    hocNgay: 'Học ngay',
    truoc: 'Xem các thẻ trước',
    sau: 'Xem các thẻ tiếp',
    nhanDs: (tab) => `Danh sách ${tab.toLowerCase()}`,
  },
  en: {
    nhan: '100% free',
    dai: 'Every course on CuongThai is free — the whole course, with no time limit.',
    huyHieu: { hot: 'Hot', moi: 'New', noiBat: 'Featured', nangCao: 'Advanced' },
    gia: '₫0',
    mienPhi: 'Free forever',
    ve: 'Free',
    hocNgay: 'Start now',
    truoc: 'Previous cards',
    sau: 'Next cards',
    nhanDs: (tab) => `${tab} list`,
  },
};

const ICON_HH: Record<LoaiHuyHieu, LucideIcon> = { hot: Flame, moi: Sparkles, noiBat: Star, nangCao: GraduationCap };
const MAU_HH: Record<LoaiHuyHieu, string> = {
  hot: 'text-ct-danger',
  moi: 'text-ct-success',
  noiBat: 'text-ct-accent-text',
  nangCao: 'text-ct-text',
};

const VONG = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus';

export default function KhuNoiBat({
  id,
  chu,
  nhom,
  className,
}: {
  id: string;
  chu: ChuNoiBat;
  nhom: Record<TabNoiBat, MucNoiBat[]>;
  className?: string;
}) {
  const cacTab = (['noiBat', 'hot', 'nangCao'] as const).filter((t) => nhom[t].length > 0);
  const [tab, setTab] = useState<TabNoiBat>(cacTab[0] ?? 'noiBat');
  const dsId = useId();
  const hang = useRef<HTMLUListElement>(null);
  const [mep, setMep] = useState<{ dau: boolean; cuoi: boolean }>({ dau: true, cuoi: false });

  const ds = nhom[tab] ?? [];

  useEffect(() => {
    const el = hang.current;
    if (!el) return;
    el.scrollTo({ left: 0 });
    const doMep = () =>
      setMep({ dau: el.scrollLeft <= 4, cuoi: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
    doMep();
    el.addEventListener('scroll', doMep, { passive: true });
    window.addEventListener('resize', doMep);
    return () => {
      el.removeEventListener('scroll', doMep);
      window.removeEventListener('resize', doMep);
    };
  }, [tab]);

  if (cacTab.length === 0) return null;

  const cuon = (huong: 1 | -1) => {
    const el = hang.current;
    if (!el) return;
    const giam = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: huong * el.clientWidth * 0.9, behavior: giam ? 'auto' : 'smooth' });
  };

  return (
    <section aria-labelledby={id} className={className}>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-ct-success-bg px-2.5 py-1 text-ct-caption uppercase text-ct-success">
            <Gift size={14} aria-hidden="true" />
            {chu.nhan}
          </p>
          <h2 id={id} className="mt-3 font-ct-heading text-ct-h2 font-semibold text-ct-text">
            {chu.tieuDe}
          </h2>
          <p className="mt-1.5 max-w-[68ch] text-ct-body text-ct-text-2">{chu.moTa}</p>
        </div>
        <div className="flex items-center gap-2">
          {cacTab.length > 1 && (
            <Tabs
              items={cacTab.map((t) => ({ id: t, label: chu.tab[t], count: undefined }))}
              value={tab}
              onChange={setTab}
              size="md"
              ariaLabel={chu.tieuDe}
              className="max-sm:w-full max-sm:[&>[role=tab]]:h-10 max-sm:[&>[role=tab]]:flex-1"
            />
          )}
          <div className="hidden items-center gap-1 lg:flex">
            <NutCuon nhan={chu.truoc} tat={mep.dau} onClick={() => cuon(-1)}>
              <ChevronLeft size={18} aria-hidden="true" />
            </NutCuon>
            <NutCuon nhan={chu.sau} tat={mep.cuoi} onClick={() => cuon(1)}>
              <ChevronRight size={18} aria-hidden="true" />
            </NutCuon>
          </div>
        </div>
      </div>

      <ul
        ref={hang}
        id={dsId}
        aria-label={chu.nhanDs(chu.tab[tab])}
        className="ct-cuon-an -mx-4 mt-5 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-3 pt-1 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:scroll-px-0 lg:px-0"
      >
        {ds.map((m) => (
          <TheNoiBat key={`${tab}-${m.khoa}`} m={m} chu={chu} />
        ))}
      </ul>
      <p className="mt-2 text-ct-xs text-ct-text-3">{chu.dai}</p>
    </section>
  );
}

function NutCuon({ nhan, tat, onClick, children }: { nhan: string; tat: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={nhan}
      disabled={tat}
      onClick={onClick}
      className={cn(
        'ct-anim inline-flex h-10 w-10 items-center justify-center rounded-full border border-ct-border-strong bg-ct-surface text-ct-text transition-colors duration-[120ms] hover:bg-ct-surface-2 disabled:pointer-events-none disabled:opacity-40',
        VONG,
      )}
    >
      {children}
    </button>
  );
}

function TheNoiBat({ m, chu }: { m: MucNoiBat; chu: ChuNoiBat }) {
  return (
    <li className="w-[85%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]">
      <LinkThe
        href={m.href}
        title={m.lyDo}
        className={cn(
          'group ct-anim flex h-full flex-col overflow-hidden rounded-ct-xl border border-ct-border bg-ct-surface transition-[border-color,box-shadow] duration-[120ms] ease-ct hover:border-ct-border-strong hover:shadow-ct-2',
          VONG,
        )}
      >
        <div className="relative aspect-video overflow-hidden border-b border-ct-border bg-ct-surface-2">
          <AnhNoiBat m={m} />
          {m.huyHieu.length > 0 && (
            <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
              {m.huyHieu.map((h) => {
                const Icon = ICON_HH[h];
                return (
                  <span
                    key={h}
                    className={cn(
                      'inline-flex h-6 items-center gap-1 rounded-full border border-ct-border bg-ct-surface px-2 text-ct-caption shadow-ct-1',
                      MAU_HH[h],
                    )}
                  >
                    <Icon size={13} aria-hidden="true" />
                    {chu.huyHieu[h]}
                  </span>
                );
              })}
            </div>
          )}
          {/* Vé "Miễn phí" kiểu nhãn khuyến mãi — góc phải trên ảnh. */}
          <span className="absolute right-0 top-3 inline-flex h-7 items-center gap-1 rounded-l-full bg-ct-accent pl-2.5 pr-3 text-ct-caption uppercase text-ct-on-accent shadow-ct-1">
            <Gift size={13} aria-hidden="true" />
            {chu.ve}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-4 sm:p-5">
          {m.tren && <p className="text-ct-xs tabular-nums text-ct-text-3">{m.tren}</p>}
          <h3
            title={m.ten}
            className="ct-anim mt-1 line-clamp-2 font-ct-heading text-ct-h3 font-semibold text-ct-text transition-colors duration-[120ms] group-hover:text-ct-accent-text"
          >
            {m.ten}
          </h3>
          {m.moTa && <p className="mt-1.5 line-clamp-2 text-ct-sm text-ct-text-2">{m.moTa}</p>}
          {m.duoi.length > 0 && (
            <p className="mt-2.5 text-ct-xs tabular-nums text-ct-text-3">{m.duoi.join(' · ')}</p>
          )}

          <div aria-hidden="true" className="min-h-4 flex-1" />
          <div className="flex items-end justify-between gap-3 border-t border-dashed border-ct-border-strong pt-3.5">
            <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="font-ct-heading text-ct-h2 font-bold leading-none text-ct-accent-text">{chu.gia}</span>
              <span className="rounded-ct-xs bg-ct-success-bg px-1.5 py-0.5 text-ct-caption uppercase text-ct-success">
                {chu.mienPhi}
              </span>
            </p>
            <span className="inline-flex shrink-0 items-center gap-1 text-ct-sm font-semibold text-ct-accent-text">
              {chu.hocNgay}
              <ArrowRight size={16} aria-hidden="true" className="ct-anim transition-transform duration-[120ms] group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </LinkThe>
    </li>
  );
}

/** Ảnh bìa; thiếu hoặc lỗi (404) ⇒ `BiaDuPhong` mang mã + tên ngắn — không bao giờ ô vỡ. */
function AnhNoiBat({ m }: { m: MucNoiBat }) {
  const [hong, setHong] = useState(false);
  const anh = useRef<HTMLImageElement>(null);
  // Ảnh lỗi TRƯỚC khi React gắn onError (HTML dựng sẵn) ⇒ kiểm lại sau khi gắn.
  useEffect(() => {
    const el = anh.current;
    if (el && el.complete && el.naturalWidth === 0) setHong(true);
  }, []);
  if (!m.anh || hong) {
    // Bìa dựng bằng CSS cùng kiểu ảnh bìa thật (ANHWEB2012) thay ô màu trơn.
    const tenNgan = m.ten.split('|||')[0]!.split(/[:—(]/)[0]!.trim() || m.chuThay;
    return <BiaDuPhong ten={tenNgan} nhan={m.chuThay !== tenNgan ? m.chuThay : null} className="absolute inset-0" />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={anh}
      src={m.anh}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setHong(true)}
      className="ct-anim absolute inset-0 h-full w-full object-cover transition-transform duration-[400ms] ease-ct group-hover:scale-[1.03]"
    />
  );
}
