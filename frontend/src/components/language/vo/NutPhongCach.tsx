'use client';

/**
 * Nút "Phong cách học": luôn nằm trên thanh trên cùng của khoá, ở mọi phong cách. Bấm mở bảng chọn có ảnh thu nhỏ, chọn là đổi ngay,
 * bài đang mở giữ nguyên. Danh sách phong cách ở lib/voGiaoDien.ts (PHONG_CACH): thêm phong cách thứ ba thì thêm ở đó và một hình ở HINH.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Palette } from 'lucide-react';
import { useTranslation } from '@/context/LocaleContext';
import { boDoiVo, datVo, useVuaDoiVo } from '@/lib/useVoGiaoDien';
import { PHONG_CACH, tenPhongCach, type KhoaVo, type Vo } from '@/lib/voGiaoDien';
import s from './phongCach.module.css';

const CHU = {
  vi: { nut: 'Phong cách học', ngan: 'Phong cách', dong: 'Đóng', mo: 'Đổi lúc nào cũng được. Bài đang mở, tiến độ, đáp án giữ nguyên.', dang: 'Đang dùng', doi: (t: string) => `Đã đổi sang ${t}. Đổi lại ở nút Phong cách học.`, hoan: 'Hoàn tác' },
  en: { nut: 'Study style', ngan: 'Style', dong: 'Close', mo: 'Switch any time. Your open lesson, progress and answers stay.', dang: 'In use', doi: (t: string) => `Switched to ${t}. Change it again with Study style.`, hoan: 'Undo' },
};
const useChu = () => { const vi = useTranslation().locale === 'vi'; return { c: CHU[vi ? 'vi' : 'en'], nn: (vi ? 'vi' : 'en') as 'vi' | 'en' }; };

/** Ảnh thu nhỏ vẽ bằng SVG: Cổ điển là trang sách có mục lục; mỗi khoá một cảnh riêng. */
export function HinhPhongCach({ khoa, ma }: { khoa: KhoaVo; ma: Vo }) {
  if (ma === 'cu') return (
    <svg viewBox="0 0 120 76" aria-hidden><path fill="#f5f1e8" d="M0 0h120v76H0z" /><path fill="#fffdf8" stroke="#cfc4b1" d="M8 10h26v58H8zM42 10h70v58H42z" /><path stroke="#8b7f6c" strokeWidth="2.5" d="M13 19h16M13 27h12M13 35h15M13 43h11" /><path stroke="#2a241c" strokeWidth="4.5" d="M50 22h34" /><path stroke="#b9ad99" strokeWidth="2.5" d="M50 33h54M50 41h54M50 49h40" /><path stroke={{ nhat: '#4a5d2a', anh: '#96371f', trung: '#a61f24', sanh: '#96371f' }[khoa]} strokeWidth="3" d="M50 59h30" /></svg>
  );
  if (khoa === 'sanh') return (
    <svg viewBox="0 0 120 76" aria-hidden><path fill="#bcd6e2" d="M0 0h120v76H0z" /><path fill="#c23f16" d="M4 22h36v44H4z" /><path fill="#201713" d="M4 26h36v8H4z" /><path fill="#f4e8d4" d="M8 38h17v20H8zM29 38h8v28h-8z" /><circle cx="16.5" cy="48" r="7" fill="#17110f" /><path fill="#eef1ea" d="M42 22h36v44H42z" /><path fill="#3a4744" d="M40 20h40l-5-10H45z" /><path fill="#0e6b45" d="M42 29h36v5H42z" /><path fill="#f4f6f1" stroke="#0e6b45" strokeWidth="2.5" d="M46 42h28v14H46z" /><path fill="#8c1f19" d="M80 22h36v44H80z" /><path fill="#3f4a48" d="M78 22h40l3-9q-23 6-46 0z" /><path fill="#d9a441" d="M86 27h24v8H86z" /><path fill="#7c4522" d="M85 40h26v26H85z" /><path stroke="#f1dfb8" strokeWidth="2" strokeDasharray="4 3" d="M87 46h22M87 53h22M87 60h22" /><path fill="#8a857c" d="M0 66h120v10H0z" /></svg>
  );
  if (khoa === 'nhat') return (
    <svg viewBox="0 0 120 76" aria-hidden><path fill="#d6ddd3" d="M0 0h120v76H0z" /><path fill="#fafcf8" stroke="#0e6b45" strokeWidth="2.5" d="M14 9h92v25H14z" /><path fill="#0e6b45" d="M14 24h92v6H14z" /><path fill="#be2e1c" d="M55 22h10v10H55z" /><path fill="#0e6b45" d="M0 46h84a14 14 0 0 1 13 14H0z" /><path fill="#f4f6f1" d="M8 50h14v7H8zM28 50h14v7H28zM48 50h14v7H48zM68 50h14v7H68z" /><path stroke="#59645c" strokeWidth="2.5" d="M0 65h120M0 71h120" /></svg>
  );
  if (khoa === 'anh') return (
    <svg viewBox="0 0 120 76" aria-hidden><path fill="#dcbd92" d="M0 0h120v76H0z" /><path fill="#e8501c" d="M8 8h64v58H8z" /><circle cx="36" cy="37" r="24" fill="#17110f" /><circle cx="36" cy="37" r="8" fill="#f2bc2e" /><path stroke="#d9d9da" strokeWidth="3" fill="none" d="M64 14l-4 26-8 8" /><path fill="#f2ece8" d="M80 14h32v44H80z" /><path stroke="#1c1310" strokeWidth="2.5" d="M85 23h20M85 32h22M85 41h16" /></svg>
  );
  return (
    <svg viewBox="0 0 120 76" aria-hidden><path fill="#6b3a22" d="M0 0h120v76H0z" />{[0, 1, 2, 3, 4].flatMap((x) => [0, 1, 2].map((y) => <g key={`${x}${y}`}><path fill="#8f5230" stroke="#4a2514" d={`M${6 + x * 22} ${6 + y * 22}h20v20H${6 + x * 22}z`} /><path fill="#f3e4c3" d={`M${11 + x * 22} ${9 + y * 22}h10v8H${11 + x * 22}z`} /><circle cx={16 + x * 22} cy={22 + y * 22} r="1.8" fill="#d9a441" /></g>))}</svg>
  );
}

export function NutPhongCach({ khoa, vo, lop, bieuTuong = true }: { khoa: KhoaVo; vo: Vo; /** Lớp nút của khung đang đứng. */ lop: string; bieuTuong?: boolean }) {
  const { c, nn } = useChu();
  const [cho, setCho] = useState<{ phai: number; tren: number } | null>(null);
  const nut = useRef<HTMLButtonElement>(null);
  const bang = useRef<HTMLDivElement>(null);
  const dong = useCallback(() => { setCho(null); nut.current?.focus({ preventScroll: true }); }, []);
  const mo = () => {
    if (cho) { dong(); return; }
    const r = nut.current!.getBoundingClientRect(), rong = document.documentElement.clientWidth;
    setCho({ phai: Math.max(8, Math.min(rong - r.right, rong - 368)), tren: Math.max(8, Math.min(r.bottom + 8, window.innerHeight - 340)) });
  };
  const dangMo = !!cho;
  useEffect(() => {
    if (!dangMo) return;
    bang.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus({ preventScroll: true });
    const phim = (e: KeyboardEvent) => { if (e.key === 'Escape') dong(); };
    const ngoai = (e: PointerEvent) => { const t = e.target as Node; if (!bang.current?.contains(t) && !nut.current?.contains(t)) setCho(null); };
    window.addEventListener('keydown', phim); window.addEventListener('pointerdown', ngoai);
    return () => { window.removeEventListener('keydown', phim); window.removeEventListener('pointerdown', ngoai); };
  }, [dangMo, dong]);
  const chon = (v: Vo) => { setCho(null); if (v !== vo) datVo(khoa, v, vo); };
  return (
    <>
      <button ref={nut} type="button" className={lop} aria-haspopup="dialog" aria-expanded={dangMo} aria-label={c.nut} title={c.nut} onClick={mo} data-phong-cach>
        {bieuTuong && <Palette size={16} aria-hidden />}<span className={s.du}>{c.nut}</span><span className={s.ngan}>{c.ngan}</span>
      </button>
      {cho && createPortal(
        <div ref={bang} role="dialog" aria-label={c.nut} className={s.bang} style={{ right: cho.phai, top: cho.tren }}>
          <header><h2>{c.nut}</h2><button type="button" onClick={dong}>{c.dong}</button></header>
          <div role="radiogroup" aria-label={c.nut} className={s.luoi}>
            {PHONG_CACH[khoa].map((p) => (
              <button key={p.ma} type="button" role="radio" aria-checked={p.ma === vo} onClick={() => chon(p.ma)}>
                <HinhPhongCach khoa={khoa} ma={p.ma} />
                <span><b>{p.ten[nn]}</b><small>{p.mo[nn]}</small>{p.ma === vo && <em><Check size={15} strokeWidth={3} aria-hidden /> {c.dang}</em>}</span>
              </button>
            ))}
          </div>
          <p>{c.mo}</p>
        </div>, document.body,
      )}
    </>
  );
}

/** Dòng báo vừa đổi, có Hoàn tác. Đặt ở trang khoá, NGOÀI phần đổi giao diện, để không mất khi đổi. */
export function BaoDoiPhongCach({ khoa }: { khoa: KhoaVo }) {
  const { c, nn } = useChu();
  const vua = useVuaDoiVo(khoa);
  useEffect(() => {
    if (!vua) return;
    const t = setTimeout(() => boDoiVo(khoa), 12_000);
    return () => clearTimeout(t);
  }, [vua, khoa]);
  if (!vua) return null;
  return createPortal(
    <div className={s.bao} role="status">
      <span>{c.doi(tenPhongCach(khoa, vua.sang, nn))}</span>
      <button type="button" onClick={() => { datVo(khoa, vua.tu, vua.sang); boDoiVo(khoa); }}>{c.hoan}</button>
      <button type="button" onClick={() => boDoiVo(khoa)} aria-label={c.dong}>×</button>
    </div>, document.body,
  );
}
