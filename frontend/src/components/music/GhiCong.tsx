import type { Track } from '@/types';

/** Dòng ghi công nhạc giấy phép mở (giấy phép CC BY bắt buộc có tác giả, tên giấy phép và link gốc). */
export default function GhiCong({ bai, className = '' }: { bai: Pick<Track, 'artist' | 'giayPhep' | 'linkGiayPhep' | 'linkNguon'>; className?: string }) {
  if (!bai.giayPhep) return null;
  const G = bai.linkGiayPhep?.startsWith('https://') ? 'a' : 'span';
  return (
    <p className={`text-[11px] leading-snug ${className}`}>
      Tác giả {bai.artist}, <G {...(G === 'a' ? { href: bai.linkGiayPhep, target: '_blank', rel: 'noopener noreferrer license' } : {})} className={G === 'a' ? 'underline' : ''}>{bai.giayPhep}</G>
      {bai.linkNguon?.startsWith('https://') && <>, <a className="underline" href={bai.linkNguon} target="_blank" rel="noopener noreferrer">trang gốc</a></>}
    </p>
  );
}
