'use client';

/**
 * Bìa + thẻ video của "Khám phá cùng CuongMini" (làm lại 21/12/2026 — kiểu nền tảng video thật).
 *
 * Bìa có HAI dạng:
 *   • có ảnh (`anhBia` trên R2, hoặc ảnh của chính video YouTube) ⇒ `<img>` 16:9, rê chuột phóng nhẹ.
 *   • chưa có ảnh ⇒ bìa CHỮ: nền tối nhuốm màu danh mục, icon danh mục lớn chìm ở góc, tiêu đề in đậm — kiểu thẻ tựa
 *     phim tài liệu, không còn gradient tím-xanh + emoji 3D (user chê "kiểu AI").
 * 27/12/2026: mọi chủ đề đã có bìa vẽ sẵn (`lib/khamPhaBia.ts`), nên video sắp ra cũng thành thẻ bìa (`TheSapRa`, kèm chuông giữ chỗ).
 * Rê chuột (máy có chuột) lên video mp4 đã ra mắt ⇒ sau 0,6 s phát xem trước không tiếng từ ~15% thời lượng.
 *
 * ⚠️ Không bao giờ dựng URL ảnh bìa đoán trước (vd. `/hoc/kham-pha/bia/<slug>.webp`) rồi GET thử: CDN cache cả 404,
 * tệp lên sau vẫn hỏng. Chỉ dùng `anhBia` khi dữ liệu đã khai (tức tệp đã lên R2).
 */
import { AnhBiaNho } from '@/components/common/AnhBiaNho';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Bell } from '@phosphor-icons/react/dist/csr/Bell';
import { BellRinging } from '@phosphor-icons/react/dist/csr/BellRinging';
import { Play } from '@phosphor-icons/react/dist/csr/Play';
import { YoutubeLogo } from '@phosphor-icons/react/dist/csr/YoutubeLogo';
import { anhBiaCua, daRaMat, dongHo, duongVideo, ngayViet, type DanhMucKP, type TomTatVideoKP } from '@/lib/khamPha';
import { tiLeDaXem, useDaGan, useKhamPhaStore, type TienDoKP } from '@/store/khamPhaStore';
import IconDanhMuc, { iconDanhMuc } from './IconDanhMuc';
import s from './khamPha.module.css';

type VideoBia = Pick<TomTatVideoKP, 'slug' | 'tieuDe' | 'anhBia' | 'thoiLuong' | 'trangThai' | 'danhMuc' | 'videoUrl' | 'youtubeId'>;

/** Bìa chữ cho video chưa có ảnh. */
export function BiaChu({ v, dm, lon = false }: { v: VideoBia; dm?: DanhMucKP | null; lon?: boolean }) {
  const { Icon, mau } = iconDanhMuc(v.danhMuc);
  return (
    <div className={`${s.biaChu} ${lon ? s.biaChuLon : ''}`} style={{ ['--m' as string]: mau }} aria-hidden>
      <span className={s.biaChuNhan}><IconDanhMuc ma={v.danhMuc} size={13} weight="fill" /> {dm?.ten ?? 'Khám phá'}</span>
      <span className={s.biaChuTen}>{v.tieuDe}</span>
      <Icon className={s.biaChuIcon} weight="duotone" color={mau} />
    </div>
  );
}

export function BiaVideo({ v, dm, tienDo, uuTien = false, xemTruoc = true }: {
  v: VideoBia;
  dm?: DanhMucKP | null;
  tienDo?: TienDoKP;
  /** Ảnh ở màn đầu ⇒ không lazy. */
  uuTien?: boolean;
  /** Cho phép phát xem trước khi rê chuột. */
  xemTruoc?: boolean;
}) {
  const anh = anhBiaCua(v);
  const tiLe = tiLeDaXem(tienDo);
  const raMat = daRaMat(v);
  const hen = useRef<number | null>(null);
  const [dangXemTruoc, datDangXemTruoc] = useState(false);
  const coTheXemTruoc = xemTruoc && raMat && !!v.videoUrl;

  useEffect(() => () => { if (hen.current) window.clearTimeout(hen.current); }, []);

  const batDau = () => {
    if (!coTheXemTruoc || typeof window === 'undefined' || !window.matchMedia('(hover: hover)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    hen.current = window.setTimeout(() => datDangXemTruoc(true), 600);
  };
  const dung = () => {
    if (hen.current) { window.clearTimeout(hen.current); hen.current = null; }
    datDangXemTruoc(false);
  };

  return (
    <div className={s.bia} onMouseEnter={batDau} onMouseLeave={dung}>
      {anh ? (
        // eslint-disable-next-line @next/next/no-img-element -- ảnh CDN R2 / i.ytimg.com, đã nén sẵn.
        <AnhBiaNho className={s.biaAnh} src={anh} ngay={uuTien} rong="(min-width: 1024px) 287px, (min-width: 640px) 45vw, 85vw" />
      ) : (
        <BiaChu v={v} dm={dm} />
      )}
      {dangXemTruoc && v.videoUrl && (
        <video
          className={s.biaXemTruoc}
          src={v.videoUrl}
          muted
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => {
            const el = e.currentTarget;
            if (Number.isFinite(el.duration) && el.duration > 30) el.currentTime = Math.floor(el.duration * 0.15);
            void el.play().catch(() => { /* trình duyệt chặn */ });
          }}
        />
      )}
      {raMat && <span className={s.biaNutPhat} aria-hidden><Play size={20} weight="fill" /></span>}
      {raMat && v.youtubeId && !v.videoUrl && <span className={`${s.huyHieu} ${s.huyHieuYt}`}><YoutubeLogo size={13} weight="fill" /> YouTube</span>}
      {raMat
        ? <span className={`${s.huyHieu} ${s.huyHieuGio}`}>{dongHo(v.thoiLuong)}</span>
        : <span className={`${s.huyHieu} ${s.huyHieuGio} ${s.huyHieuSapRa}`}>~{Math.round(v.thoiLuong / 60)} phút</span>}
      {tiLe > 0.01 && (
        <span className={s.thanhTienDo} aria-label={`Đã xem ${Math.round(tiLe * 100)}%`}><i style={{ width: `${tiLe * 100}%` }} /></span>
      )}
    </div>
  );
}

export function dongPhu(v: TomTatVideoKP, dm?: DanhMucKP | null): string {
  const trangThai = daRaMat(v)
    ? (v.ngayRa ? `Ra mắt ${ngayViet(v.ngayRa)}` : 'Đã ra mắt')
    : 'Sắp ra mắt';
  return [dm?.ten, daRaMat(v) ? `${v.soChuong} chương` : null, trangThai].filter(Boolean).join(' · ');
}

export default function TheVideo({ v, dm, tienDo, gon = false, uuTien = false, className }: {
  v: TomTatVideoKP;
  dm?: DanhMucKP | null;
  tienDo?: TienDoKP;
  /** Thẻ ngang nhỏ cho cột đề xuất. */
  gon?: boolean;
  uuTien?: boolean;
  className?: string;
}) {
  const { mau } = iconDanhMuc(v.danhMuc);
  return (
    <Link href={duongVideo(v.slug)} className={`${s.the} ${gon ? s.theGon : ''} ${className ?? ''}`} prefetch={false}>
      <BiaVideo v={v} dm={dm} tienDo={tienDo} uuTien={uuTien} xemTruoc={!gon} />
      {gon ? (
        <div className={s.theChu}>
          <h3 className={s.ten}>{v.tieuDe}</h3>
          <span className={s.phu}>{dm?.ten}</span>
          <span className={s.phu}>{daRaMat(v) ? `${dongHo(v.thoiLuong)} · ${v.soChuong} chương` : 'Sắp ra mắt'}</span>
        </div>
      ) : (
        <div className={s.theDuoi}>
          <span className={s.theAvatar} style={{ ['--m' as string]: mau }} aria-hidden><IconDanhMuc ma={v.danhMuc} size={18} /></span>
          <div className={s.theChu}>
            <h3 className={s.ten}>{v.tieuDe}</h3>
            <span className={s.phu}>{dongPhu(v, dm)}</span>
          </div>
        </div>
      )}
    </Link>
  );
}

/** Thẻ bìa của video chưa ra mắt + chuông giữ chỗ. Chuông nằm NGOÀI thẻ liên kết (nút trong `<a>` là HTML sai, bấm chuông lại mở trang). */
export function TheSapRa({ v, dm, uuTien }: { v: TomTatVideoKP; dm?: DanhMucKP | null; uuTien?: boolean }) {
  const daGan = useDaGan();
  const giu = useKhamPhaStore((st) => !!st.xemSau[v.slug]) && daGan;
  const batXemSau = useKhamPhaStore((st) => st.batXemSau);
  return (
    <div className={s.theSapRa}>
      <TheVideo v={v} dm={dm} uuTien={uuTien} />
      <button
        type="button"
        className={`${s.chuong} ${giu ? s.chuongGiu : ''}`}
        aria-pressed={giu}
        aria-label={giu ? `Bỏ giữ chỗ: ${v.tieuDe}` : `Giữ chỗ: ${v.tieuDe}`}
        title={giu ? 'Đã giữ chỗ, bấm để bỏ' : 'Giữ chỗ: video vào "Xem sau" khi ra mắt'}
        onClick={() => { const bat = batXemSau(v.slug); toast.success(bat ? 'Đã giữ chỗ, video nằm trong "Xem sau"' : 'Đã bỏ giữ chỗ'); }}
      >
        {giu ? <BellRinging size={18} weight="fill" /> : <Bell size={18} />}
      </button>
    </div>
  );
}
