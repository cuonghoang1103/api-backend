'use client';

/**
 * Bìa + thẻ video của "Khám phá cùng CuongMini".
 *
 * Bìa có HAI dạng:
 *   • `anhBia` (ảnh Gemini đã nằm trên R2) ⇒ `<img>` thường, `loading="lazy"`.
 *   • chưa có ảnh ⇒ bìa DỰNG SẴN: gradient theo màu danh mục + emoji chủ đề + lưới mờ. Video "Sắp ra mắt" nào cũng
 *     có bìa riêng, đẹp, đồng bộ — trang không trơ trọi khi mới có ít video.
 * ⚠️ Không bao giờ dựng URL ảnh bìa đoán trước (vd. `/hoc/kham-pha/bia/<slug>.webp`) rồi GET thử: CDN cache cả 404,
 * tệp lên sau vẫn hỏng. Chỉ dùng `anhBia` khi dữ liệu đã khai (tức tệp đã lên R2).
 */
import Link from 'next/link';
import { Clock3 } from 'lucide-react';
import { duongVideo, nhanThoiLuong, ngayViet, type DanhMucKP, type TomTatVideoKP } from '@/lib/khamPha';
import { tiLeDaXem, type TienDoKP } from '@/store/khamPhaStore';
import s from './khamPha.module.css';

const MAU_MAC_DINH: [string, string] = ['#0f766e', '#1e1b4b'];

export function BiaVideo({ v, dm, tienDo, coTieuDe = true, uuTien = false }: {
  v: Pick<TomTatVideoKP, 'slug' | 'tieuDe' | 'bieuTuong' | 'anhBia' | 'thoiLuong' | 'trangThai'>;
  dm?: DanhMucKP | null;
  tienDo?: TienDoKP;
  /** Chữ tiêu đề in mờ trên bìa dựng sẵn (thẻ lưới có, thẻ gọn không). */
  coTieuDe?: boolean;
  /** Ảnh ở màn đầu ⇒ không lazy. */
  uuTien?: boolean;
}) {
  const [a, b] = dm?.mau ?? MAU_MAC_DINH;
  const tiLe = tiLeDaXem(tienDo);
  return (
    <div className={s.bia}>
      {v.anhBia ? (
        // eslint-disable-next-line @next/next/no-img-element -- ảnh CDN R2, đã nén sẵn; next/image không thêm gì ở đây.
        <img className={s.biaAnh} src={v.anhBia} alt="" loading={uuTien ? 'eager' : 'lazy'} decoding="async" />
      ) : (
        <div className={s.biaDung} style={{ background: `radial-gradient(120% 90% at 78% 22%, ${a}cc 0%, transparent 55%), linear-gradient(135deg, ${a} 0%, ${b} 100%)` }} aria-hidden>
          <span className={s.biaLuoi} />
          <span className={s.biaVong} />
          <span className={s.biaEmoji}>{v.bieuTuong}</span>
          {coTieuDe && <span className={s.biaTieuDe}>{v.tieuDe}</span>}
        </div>
      )}
      {v.trangThai === 'sap-ra' && (
        <span className={`${s.huyHieu} ${s.huyHieuSapRa}`}><Clock3 size={11} strokeWidth={2.6} /> Sắp ra mắt</span>
      )}
      <span className={`${s.huyHieu} ${s.huyHieuGio}`}>{nhanThoiLuong(v)}</span>
      {tiLe > 0.01 && (
        <span className={s.thanhTienDo} aria-label={`Đã xem ${Math.round(tiLe * 100)}%`}><i style={{ width: `${tiLe * 100}%` }} /></span>
      )}
    </div>
  );
}

export function dongPhu(v: TomTatVideoKP, dm?: DanhMucKP | null): string {
  const trangThai = v.trangThai === 'co-video'
    ? (v.ngayRa ? `Ra mắt ${ngayViet(v.ngayRa)}` : 'Đã ra mắt')
    : 'Đang sản xuất';
  return [dm?.ten, `${v.soChuong} chương`, trangThai].filter(Boolean).join(' · ');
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
  return (
    <Link href={duongVideo(v.slug)} className={`${s.the} ${gon ? s.theGon : ''} ${className ?? ''}`} prefetch={false}>
      <BiaVideo v={v} dm={dm} tienDo={tienDo} coTieuDe={!gon} uuTien={uuTien} />
      {gon ? (
        <div className={s.theChu}>
          <h3 className={s.ten}>{v.tieuDe}</h3>
          <span className={s.phu}>{dm?.ten}</span>
          <span className={s.phu}>{v.trangThai === 'co-video' ? `${v.soChuong} chương` : 'Sắp ra mắt'}</span>
        </div>
      ) : (
        <div className={s.theDuoi}>
          <span className={s.theAvatar} aria-hidden>{dm?.bieuTuong ?? '✨'}</span>
          <div className={s.theChu}>
            <h3 className={s.ten}>{v.tieuDe}</h3>
            <span className={s.phu}>{dongPhu(v, dm)}</span>
          </div>
        </div>
      )}
    </Link>
  );
}
