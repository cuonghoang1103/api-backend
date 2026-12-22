'use client';
import Link from 'next/link';
import { Wrench } from 'lucide-react';
import { batBuoc, canCai, dungDuoc, hienO, useBoCongCu, useDaCai, useHdh } from '@/lib/boCongCu';
import { CHU_BCC, type NgonNgu } from './chu';
import s from './boCongCu.module.css';

const hoaDau = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Dải một dòng ở bài ĐẦU khoá: "Cần cài gì trước?" → bài Bộ công cụ. */
export function DaiCongCu({ slug, locale, onMo }: { slug: string; locale: NgonNgu; onMo: () => void }) {
  const { data } = useBoCongCu(slug); const daCai = useDaCai(); const [h] = useHdh(); const c = CHU_BCC[locale];
  const ngay = data ? canCai(data.congCu, h) : [];
  if (!ngay.length) return null;
  const xong = ngay.filter((x) => daCai[x.id]).length;
  return (
    <aside className={`${s.goc} ${s.dai}`} aria-label={c.dauTieuDe}>
      <Wrench size={20} aria-hidden="true" style={{ flex: 'none', color: 'var(--c-text-3)' }} />
      <div><b>{c.dauTieuDe}</b><p>{xong === ngay.length ? c.dauDu : `${ngay.map((x) => x.ten).join(', ')}. ${c.daCaiDem(xong, ngay.length)}.`}</p></div>
      <button type="button" className={s.nut} onClick={onMo}>{c.dauMo}</button>
    </aside>
  );
}

/** Khối trong ngăn "Tài liệu khoá học": link tải + phiên bản từng công cụ. */
export function CongCuTrongTaiLieu({ slug, locale, tim = '' }: { slug: string; locale: NgonNgu; tim?: string }) {
  const { data } = useBoCongCu(slug); const daCai = useDaCai(); const [h] = useHdh(); const c = CHU_BCC[locale];
  if (!data) return null;
  const q = tim.trim().toLowerCase();
  const ds = data.congCu.filter((x) => x.muc !== 'nangcao' && hienO(x, h) && dungDuoc(x, h) && (!q || `${x.ten} ${x.lam[locale]}`.toLowerCase().includes(q)));
  if (!ds.length) return null;
  const ngay = canCai(ds, h);
  return (
    <section className={s.goc} aria-label={c.tlTieuDe}>
      <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{c.tlTieuDe} <span className={s.nho} style={{ fontWeight: 400 }}>{c.tlTong(ngay.filter((x) => daCai[x.id]).length, ngay.length)}</span></h3>
      <ul className={s.gon} style={{ marginTop: '0.5rem' }}>
        {ds.map((x) => {
          const u = x.tai[h] ?? x.tai.chung;
          return (
            <li key={x.id}>
              <b>{x.ten}</b>
              <div><p>{x.lam[locale]}</p>
                <p className={s.nho}>{[hoaDau(x.sanCo ? c.sanCo : x.muc === 'ngay' && !batBuoc(x, h) ? c.tuyChon : c.muc[x.muc]), x.phienBanKhoa ? c.banKhoa(x.phienBanKhoa) : x.phienBan ? c.banMoi(x.phienBan) : ''].filter(Boolean).join(' · ')}{u && <>{' '}<a href={u} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', padding: '0.75rem 0', marginLeft: '0.25rem' }}>{x.loai === 'online' ? c.moWeb : c.tai} ({new URL(u).hostname.replace(/^www\./, '')})</a></>}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
