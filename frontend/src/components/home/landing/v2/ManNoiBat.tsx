'use client';

/**
 * Màn nổi bật của trang chủ (giai đoạn 7b, chủ web dặn 07/12/2026): Sân chơi 3D + làng pixel, đứng cạnh hero.
 *
 * - Ảnh đều là KHUNG HÌNH THẬT, không chữ rác: sân chơi = ảnh xem trước có sẵn trong `public/playground/ui/previews/`
 *   (đã chép + nén vào `public/images/trang-chu/`), làng pixel = khung chụp từ chính component `agentWorld/` (xem hồ sơ
 *   giai đoạn 7b, `cong-cu/chup-khung-lang.cjs`). Không dùng `share-image.png` (có chữ "Bruno's" in sẵn).
 * - MỘT nút chính mỗi màn vẫn là nút của hero: "Vào sân chơi" ở đây là nút viền (phụ), thẻ làng là liên kết.
 * - Bấm "Vào sân chơi" ⇒ hộp thoại lưu ý (GPU, ~35 MB) như trang chủ cũ — `CuaSanChoiV2`.
 * - Âm thanh cute (`amThanhCute.ts`): không kêu khi tải trang; rê chuột chỉ kêu sau lần thao tác đầu; có nút bật/tắt.
 * - Ảnh có `width/height` + khung tỉ lệ cố định ⇒ không xô bố cục (CLS 0). Ảnh sân chơi `fetchPriority="high"` vì nằm
 *   trong màn đầu (có thể là phần tử LCP).
 */
import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUpRight, Box, Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { BoChuTC } from './chuTrangChuV2';
import CuaSanChoiV2 from './CuaSanChoiV2';
import { amThanhDangBat, datAmThanh, ganNgheTuongTac, keuBam, keuHover, ngheDoiAmThanh } from './amThanhCute';

const ANH = '/images/trang-chu';
const VONG_FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ct-focus';

export default function ManNoiBat({ c }: { c: BoChuTC }) {
  const nb = c.noiBat;
  useEffect(() => ganNgheTuongTac(), []);

  return (
    <div className="min-w-0">
      {/* ── Sân chơi 3D */}
      <div className="group/sc relative overflow-hidden rounded-ct-xl border border-ct-border bg-ct-surface shadow-ct-3 transition-[border-color] duration-[120ms] ease-ct hover:border-ct-border-strong ct-anim">
        <CuaSanChoiV2 c={c} nhanAria={nb.sanChoi.aria} className={cn('block rounded-ct-xl', VONG_FOCUS)}>
          <span className="relative block aspect-[16/10] overflow-hidden bg-ct-surface-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${ANH}/san-choi-3d.webp`}
              alt={nb.sanChoi.alt}
              width={600}
              height={600}
              fetchPriority="high"
              decoding="async"
              className="ct-anim absolute inset-0 h-full w-full object-cover object-[50%_58%] transition-transform duration-[600ms] ease-ct group-hover/sc:scale-[1.03]"
            />
            <span className="absolute left-3 top-3 inline-flex h-7 items-center gap-1.5 rounded-full bg-ct-surface px-2.5 text-ct-xs font-semibold text-ct-text shadow-ct-1">
              <Box size={14} aria-hidden="true" className="text-ct-accent-text" />
              {nb.sanChoi.chip}
            </span>
            {/* Ba khung hình thật khác của sân chơi — trang trí, tên đọc qua `title`. */}
            <span aria-hidden="true" className="absolute bottom-3 left-3 flex gap-2">
              {(['duong-dua', 'thanh-tich', 'hau-truong'] as const).map((ten, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={ten}
                  src={`${ANH}/san-choi-${ten}-240.webp`}
                  alt=""
                  title={nb.sanChoi.anhPhu[i]}
                  width={240}
                  height={240}
                  loading="lazy"
                  decoding="async"
                  className="h-11 w-11 rounded-ct-sm border-2 border-ct-surface object-cover shadow-ct-1 sm:h-14 sm:w-14"
                />
              ))}
            </span>
          </span>
          <span className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <span className="min-w-0">
              <span className="block font-ct-heading text-ct-h4 font-semibold text-ct-text">{nb.sanChoi.tieuDe}</span>
              <span className="mt-0.5 block text-ct-sm text-ct-text-2">{nb.sanChoi.moTa}</span>
            </span>
            <span className="ct-anim inline-flex h-10 shrink-0 items-center justify-center gap-1.5 self-start rounded-ct-md border border-ct-border-strong bg-ct-surface px-4 text-ct-sm font-semibold text-ct-text transition-colors duration-[120ms] group-hover/sc:bg-ct-surface-2 sm:self-auto">
              {nb.sanChoi.vao}
              <ArrowUpRight size={16} aria-hidden="true" />
            </span>
          </span>
        </CuaSanChoiV2>
        <NutAmThanh c={c} className="absolute right-3 top-3" />
      </div>

      {/* ── Làng pixel (khung hình thật) ⇒ cuộn xuống làng sống ở #lang-pixel */}
      <a
        href="#lang-pixel"
        data-im=""
        onPointerEnter={() => keuHover('bip')}
        onFocus={() => keuHover('bip')}
        onClick={() => keuBam('pop')}
        className={cn(
          'group/lang ct-anim mt-3 grid grid-cols-[minmax(0,128px)_minmax(0,1fr)] items-center gap-4 overflow-hidden rounded-ct-lg border border-ct-border bg-ct-surface p-2 pr-4 transition-[border-color,box-shadow] duration-[120ms] ease-ct hover:border-ct-border-strong hover:shadow-ct-2 sm:grid-cols-[minmax(0,176px)_minmax(0,1fr)]',
          VONG_FOCUS,
        )}
      >
        <span className="relative block aspect-video overflow-hidden rounded-ct-md bg-ct-surface-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${ANH}/lang-pixel-2412.webp`}
            alt={nb.lang.alt}
            width={352}
            height={198}
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </span>
        <span className="min-w-0">
          <span className="text-ct-caption uppercase text-ct-accent-text">{nb.lang.chip}</span>
          <span className="mt-0.5 block font-ct-heading text-ct-h4 font-semibold text-ct-text">{nb.lang.tieuDe}</span>
          <span className="mt-0.5 block text-ct-sm text-ct-text-2">{nb.lang.moTa}</span>
          <span className="mt-1.5 inline-flex items-center gap-1 text-ct-sm font-semibold text-ct-accent-text">
            {nb.lang.vao}
            <ArrowDown size={15} aria-hidden="true" className="ct-anim transition-transform duration-[120ms] group-hover/lang:translate-y-0.5" />
          </span>
        </span>
      </a>
    </div>
  );
}

/** Nút bật/tắt âm thanh hiệu ứng — nhớ trong localStorage (`ct-am-thanh`). Bật lên thì kêu một tiếng "pop" để xác nhận. */
export function NutAmThanh({ c, className }: { c: BoChuTC; className?: string }) {
  const [bat, setBat] = useState<boolean | null>(null);
  useEffect(() => {
    const doc = () => setBat(amThanhDangBat());
    doc();
    return ngheDoiAmThanh(doc);
  }, []);
  const dangBat = bat !== false;
  const nhan = dangBat ? c.noiBat.amThanh.bat : c.noiBat.amThanh.tat;
  return (
    <button
      type="button"
      data-im=""
      aria-pressed={bat === null ? undefined : dangBat}
      aria-label={nhan}
      title={nhan}
      onClick={() => {
        const moi = !dangBat;
        datAmThanh(moi);
        if (moi) keuBam('pop');
      }}
      className={cn(
        'ct-anim inline-flex h-10 w-10 items-center justify-center rounded-full bg-ct-surface text-ct-text-2 shadow-ct-1 transition-colors duration-[120ms] hover:text-ct-text',
        VONG_FOCUS,
        className,
      )}
    >
      {dangBat ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
    </button>
  );
}
