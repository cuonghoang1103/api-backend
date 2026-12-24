'use client';
/**
 * Bảng chọn chủ đề mùa và lễ (24/12/2026). Dùng ở hai chỗ: Cài đặt → Giao diện (nằm trong thẻ) và bảng nổi mở nhanh từ thanh trên. Bấm là đổi ngay
 * trên chính trang đang mở, nhớ theo máy; "Tắt" là về giao diện thường.
 */
import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from '@/context/LocaleContext';
import { CAC_LUA_CHON, TEN_LUA_CHON, laLe, type LuaChon } from '@/lib/chuDeMua/leHoi';
import { datLuaChon, useChuDeMua, useDomChuDe, useLuaChon, useMucHieuUng, useTrangThaiNut } from '@/lib/chuDeMua/useChuDeMua';
import type { MucHieuUng } from '@/lib/chuDeMua/mucHieuUng';
import AnhChuDe from './AnhChuDe';
import s from './bangChon.module.css';

const CHU = {
  vi: { ten: 'Chủ đề mùa và lễ', dong: 'Đóng', mua: 'Mùa', le: 'Lễ', muc: 'Hiệu ứng', day: 'Đầy đủ', nhe: 'Nhẹ', tat: 'Tắt', ep: 'Quản trị viên đang đặt chủ đề này cho cả web. Lựa chọn của bạn có hiệu lực lại khi họ bỏ đặt.', yen: 'Trang này để tập trung nên không có hiệu ứng. Sang trang khác là thấy.', nho: 'Chỉ lưu trên máy này.' },
  en: { ten: 'Seasons and holidays', dong: 'Close', mua: 'Seasons', le: 'Holidays', muc: 'Effects', day: 'Full', nhe: 'Light', tat: 'Off', ep: 'The site owner has set this theme for everyone. Your choice returns when they lift it.', yen: 'This is a focus page, so effects are hidden here. You will see them on other pages.', nho: 'Saved on this device only.' },
} as const;

function The({ l, chon, toi, en, khoa }: { l: LuaChon; chon: boolean; toi: boolean; en: 'vi' | 'en'; khoa: boolean }) {
  const t = TEN_LUA_CHON[l];
  return <button type="button" role="radio" aria-checked={chon} disabled={khoa} className={s.the} title={t.moTa[en]} onClick={() => datLuaChon(l)}><span className={s.anh}><AnhChuDe chon={l} toi={toi} /></span><span className={s.ten}>{t.ten[en]}</span><span className={s.mo}>{t.moTa[en]}</span></button>;
}
export function LuoiChuDe() {
  const en = useTranslation().locale === 'vi' ? 'vi' : 'en', t = CHU[en], dang = useLuaChon(), { toi, yen } = useDomChuDe(), { epBoiAdmin } = useChuDeMua(), { muc: mucChon, datMuc } = useMucHieuUng(), /* web vừa tự hạ thì bảng cũng hiện Nhẹ, đúng như đang chạy */ muc = useTrangThaiNut() === 'nheTuDong' ? 'nhe' : mucChon;
  const chung = CAC_LUA_CHON.slice(0, 2), mua = CAC_LUA_CHON.slice(2).filter((l) => !laLe(l)), le = CAC_LUA_CHON.filter(laLe);
  const nhom = (ten: string | null, ds: readonly LuaChon[]) => <>{ten && <h3 className={s.nhom}>{ten}</h3>}<div className={s.luoi}>{ds.map((l) => <The key={l} l={l} chon={dang === l} toi={toi} en={en} khoa={epBoiAdmin} />)}</div></>;
  return (
    <div role="radiogroup" aria-label={t.ten}>
      {nhom(null, chung)}{nhom(t.mua, mua)}{nhom(t.le, le)}
      <div className={s.muc} role="group" aria-label={t.muc}><span>{t.muc}</span>{(['day', 'nhe', 'tat'] as MucHieuUng[]).map((m) => <button key={m} type="button" aria-pressed={muc === m} disabled={dang === 'tat'} onClick={() => datMuc(m)}>{t[m]}</button>)}</div>
      <p className={s.ghi}>{epBoiAdmin ? t.ep : yen ? t.yen : t.nho}</p>
    </div>
  );
}
/** Bảng nổi: dưới thanh trên ở máy tính, trượt lên từ đáy ở điện thoại. Không phủ mờ trang để thấy ngay chủ đề vừa chọn. */
export default function BangChonChuDe({ onDong }: { onDong: () => void }) {
  const en = useTranslation().locale === 'vi' ? 'vi' : 'en', t = CHU[en], hop = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const truoc = document.activeElement as HTMLElement | null; hop.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus({ preventScroll: true });
    const phim = (e: KeyboardEvent) => { if (e.key === 'Escape') onDong(); }, ngoai = (e: PointerEvent) => { if (hop.current && !hop.current.contains(e.target as Node)) onDong(); };
    window.addEventListener('keydown', phim); const h = setTimeout(() => window.addEventListener('pointerdown', ngoai), 0); return () => { clearTimeout(h); window.removeEventListener('keydown', phim); window.removeEventListener('pointerdown', ngoai); truoc?.focus?.({ preventScroll: true }); };
  }, [onDong]);
  return <div ref={hop} className={s.bang} role="dialog" aria-label={t.ten}><div className={s.dau}><h2>{t.ten}</h2><button type="button" onClick={onDong} aria-label={t.dong}><X size={17} aria-hidden /></button></div><div className={s.than}><LuoiChuDe /></div></div>;
}
