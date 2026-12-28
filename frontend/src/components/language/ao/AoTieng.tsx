'use client';

/**
 * ÁO CHUNG của mọi trang luyện ngoại ngữ ngoài khoá chính (từ vựng, podcast, sổ tay, ngữ pháp, trò chơi…), 22/12/2026.
 * Mỗi tiếng mặc đúng thế giới của khoá mình: Anh là mặt bàn gỗ và giấy của phòng đĩa than, Nhật là tường và vạch ga, Trung là tủ sơn
 * mài và giấy bản. Theo nút "Phong cách học": Cổ điển là giấy ấm, chữ có chân. Trang con không tự khai màu: dùng --lh-*, các biến
 * nền/chữ chung của web, hoặc màu Tailwind `ao-*` (tailwind.config.ts); tất cả đặt lại ở ao.module.css.
 *
 * Hai khung trang có sẵn (SectionShell ở primitives.tsx, KhungCTL ở ctl/chung.tsx) đã bọc áo này; trang tự dựng thì bọc tay.
 */
import type { ReactNode } from 'react';
import Link from 'next/link';
import { useTranslation } from '@/context/LocaleContext';
import { doTrenQuay } from '@/app/language/doNghe';
import { useVoGiaoDien } from '@/lib/useVoGiaoDien';
import { BA_KHOA, type MaTieng } from '@/lib/tienDoBaKhoa';
import { NutDoiKhoa } from '../loi-ra/NutDoiKhoa';
import { NutDoiNgonNgu } from '../loi-ra/NutDoiNgonNgu';
import { BaoDoiPhongCach, NutPhongCach } from '../vo/NutPhongCach';
import s from './ao.module.css';

const VE: Record<MaTieng, { vi: string; en: string }> = {
  en: { vi: 'Về bàn đĩa', en: 'Record desk' }, ja: { vi: 'Về nhà ga', en: 'Station' }, zh: { vi: 'Về tủ chữ', en: 'Cabinet' },
};
const CHU = { vi: { them: 'Luyện thêm', moi: 'Mọi kỹ năng' }, en: { them: 'More practice', moi: 'All skills' } };
const VE_CU = { vi: 'Về khoá học', en: 'Course' };

export type MucThe = { href: string; ten: string; dang?: boolean };

export function AoTieng({ code, the, phai, rong, tran, children }: {
  code: string;
  /** Hàng thẻ (tab) các trang cùng nhóm, vd. Học từ vựng / Podcast / Trò chơi. */
  the?: readonly MucThe[];
  /** Góc phải thanh trên, vd. đèn đồng bộ. */
  phai?: ReactNode;
  /** Trang cần bề ngang lớn. */
  rong?: boolean;
  /** Không có tờ giấy: trang tự dựng cảnh của mình (trò chơi). */
  tran?: boolean;
  children: ReactNode;
}) {
  const nn = useTranslation().locale === 'vi' ? 'vi' : 'en';
  const k = BA_KHOA.find((x) => x.code === code) ?? BA_KHOA[0];
  const { vo } = useVoGiaoDien(k.khoa);
  return (
    <div className={s.ao} data-ao={k.khoa} data-kieu={vo}>
      <BaoDoiPhongCach khoa={k.khoa} />
      <div className={s.thanh}>
        <div className={s.trong}>
          <NutDoiNgonNgu lop={s.nut} />
          <NutDoiKhoa lop={s.nut} tieng={k.code} />
          <Link href={k.href} className={s.nut}>{(vo === 'moi' ? VE[k.code] : VE_CU)[nn]}</Link>
          <span className={s.dan} />
          {phai && <span className={s.phai}>{phai}</span>}
          <NutPhongCach khoa={k.khoa} vo={vo} lop={s.nut} bieuTuong={false} />
        </div>
      </div>
      {the && the.length > 0 && (
        <nav className={s.the} aria-label={k.ten[nn]}>
          {the.map((m) => <Link key={m.href} href={m.href} aria-current={m.dang ? 'page' : undefined}>{m.ten}</Link>)}
        </nav>
      )}
      <div className={s.giay} data-rong={rong || undefined} data-tran={tran || undefined}>{children}</div>
      <nav className={s.chan} aria-label={CHU[nn].them}>
        <h2>{CHU[nn].them}</h2>
        <ul>
          {doTrenQuay(k.code).map((d) => <li key={d.href}><Link href={d.href}>{d.ten[nn]}</Link></li>)}
          <li><Link href={`/language/${k.code}?hub=1`}>{CHU[nn].moi}</Link></li>
        </ul>
      </nav>
    </div>
  );
}
