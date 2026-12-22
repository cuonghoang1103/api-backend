'use client';

/**
 * Bốn kiểu khối dùng chung của trang giáo trình: `buoc` (việc theo thứ tự), `lenh` (chạy lệnh, so sai/đúng),
 * `mo-xe` (đọc từng phần của một dòng), `dem` (so số lượng). Dữ liệu là JSON; KHÔNG viết mã riêng cho bài nào.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { demKhop, diemGoi, duongNoi, soDaToi, xepNut } from './buocLogic';
import type { KhoiBuocRa, KhoiDemRa, KhoiLenhRa, KhoiMoXeRa, KhoiRa, TruongRa } from './kieu';
import s from './giaoTrinh.module.css';

/** Tên mã dài (BufferedInputStream) xuống dòng ở ranh giới từ, không bẻ giữa chữ. */
const ngat = (t: string) => t.replace(/([a-z0-9])(?=[A-Z])|([.(\[_])(?=\w)/g, '$&\u200b');

export type Ngon = 'vi' | 'en';
const CHU = {
  vi: { chay: 'Chạy', chayLai: 'Chạy lại', dung: 'Dừng', tungBuoc: 'Từng bước', lamLai: 'Làm lại', trong: 'Bấm Chạy để kết quả hiện ra ở đây.', chep: 'Chép', daChep: 'Đã chép', chonDong: 'Chọn dòng', lan: 'lần', ketQua: 'Kết quả mô phỏng' },
  en: { chay: 'Run', chayLai: 'Run again', dung: 'Pause', tungBuoc: 'Step', lamLai: 'Reset', trong: 'Press Run and the output appears here.', chep: 'Copy', daChep: 'Copied', chonDong: 'Pick a line', lan: 'times', ketQua: 'Simulation output' },
};
/** Máy chủ đã thoát mọi ký tự và chỉ thêm thẻ màu (`chuHtml`, `toHtml`). */
export const H = ({ h, the: The = 'span', className }: { h: string; the?: 'span' | 'p' | 'code' | 'dd' | 'dt' | 'b' | 'li' | 'figcaption' | 'div'; className?: string }) => <The className={className} dangerouslySetInnerHTML={{ __html: h }} />;

const itChuyenDong = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export async function chepVao(chu: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(chu); return true; } catch {
    const ta = document.createElement('textarea');
    ta.value = chu; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { /* trình duyệt chặn cả hai đường */ }
    ta.remove();
    return ok;
  }
}

/** Tiếng Anh: "1 time", "7 times". */
export const donVi = (d: string, n: number, ngon: Ngon) => (ngon === 'en' && n === 1 ? d.replace(/s$/, '') : d);

function MoPhongBuoc({ k, ngon }: { k: KhoiBuocRa; ngon: Ngon }) {
  const c = CHU[ngon];
  const n = k.buoc.length;
  const [st, setSt] = useState({ b: 0, di: true });
  const [chay, setChay] = useState(false);
  const h1 = useRef<ReturnType<typeof setTimeout>>();
  const h2 = useRef<ReturnType<typeof setTimeout>>();
  const vt = useMemo(() => xepNut(k.nut), [k.nut]);
  const noi = useMemo(() => duongNoi(k.buoc), [k.buoc]);
  const bRef = useRef(0);
  bRef.current = st.b;

  const motBuoc = useCallback(() => {
    if (bRef.current >= n) return false;
    bRef.current += 1;
    const b = bRef.current;
    if (itChuyenDong()) { setSt({ b, di: true }); return true; }
    setSt({ b, di: false });
    clearTimeout(h2.current);
    h2.current = setTimeout(() => setSt((x) => ({ ...x, di: true })), 40);
    return true;
  }, [n]);
  useEffect(() => () => { clearTimeout(h1.current); clearTimeout(h2.current); }, []);

  const bamChay = () => {
    clearTimeout(h1.current);
    if (chay) { setChay(false); return; }
    // Máy đặt giảm chuyển động: hiện ngay kết quả của mọi bước.
    if (itChuyenDong()) { clearTimeout(h2.current); setSt({ b: n, di: true }); return; }
    if (bRef.current >= n) { bRef.current = 0; setSt({ b: 0, di: true }); }
    setChay(true);
    const nhip = () => { if (motBuoc() && bRef.current < n) h1.current = setTimeout(nhip, 1050); else setChay(false); };
    h1.current = setTimeout(nhip, 60);
  };
  const buocTay = () => { clearTimeout(h1.current); setChay(false); motBuoc(); };
  const lai = () => { clearTimeout(h1.current); clearTimeout(h2.current); setChay(false); bRef.current = 0; setSt({ b: 0, di: true }); };

  const cho = soDaToi(st.b, !st.di);
  const ev = st.b ? k.buoc[st.b - 1] : undefined;
  const goi = diemGoi(ev, vt, st.di);
  const xong = cho >= n;
  return (
    <>
      <div className={s.san}>
        <svg className={s.dayNoi} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {noi.map(([a, b]) => { const p = vt.get(a); const q = vt.get(b); return p && q ? <path key={`${a}-${b}`} d={`M${p.x},${p.y}L${q.x},${q.y}`} stroke="var(--v)" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeDasharray="2 7" strokeLinecap="round" fill="none" /> : null; })}
        </svg>
        {k.nut.slice(0, 4).map((x) => (
          <div key={x.id} className={cn(s.may, s[vt.get(x.id)?.lop ?? ''], ev && st.di && ev.den === x.id && (ev.ketQua === 'duoc' ? s.duoc : ev.ketQua === 'hong' ? s.hong : ''))}>
            {ngat(x.ten)}{x.phu && <small>{ngat(x.phu)}</small>}
          </div>
        ))}
        {goi && ev && <div className={cn(s.goi, st.di && s.goiDi)} style={{ left: `${goi.x}%`, top: `${goi.y}%` }} aria-hidden="true">{ev.nhan}</div>}
      </div>
      <div className={s.dk}>
        <button type="button" className={s.chinh} onClick={bamChay}>{chay ? c.dung : st.b >= n ? c.chayLai : c.chay}</button>
        <button type="button" className={s.phu} onClick={buocTay} disabled={st.b >= n}>{c.tungBuoc}</button>
        <button type="button" className={s.phu} onClick={lai}>{c.lamLai}</button>
        {k.dem && <span className={s.demSo}>{k.dem.nhan} <span className={k.dem.ketQua === 'duoc' ? 'mau-duoc' : 'mau-loi'} data-dem>{demKhop(k.buoc, cho, k.dem)}</span> {donVi(k.dem.donVi ?? c.lan, demKhop(k.buoc, cho, k.dem), ngon)}</span>}
      </div>
      <pre className={cn(s.nhatKy, 'mau-nen-toi')} aria-live="polite" aria-label={c.ketQua}>
        {!cho && <span className="mau-phu">{k.trong ?? c.trong}</span>}
        {k.buoc.slice(0, cho).map((b, i) => <div key={i} className={b.nhanManh ? s.dongDo : undefined} dangerouslySetInnerHTML={{ __html: b.dong }} />)}
      </pre>
      {/* Có dòng cần chú ý thì kết luận là lời báo động; không thì chỉ là lời chốt. */}
      {xong && k.ketLuan && <H the="p" className={k.buoc.some((b) => b.nhanManh) ? s.bao : s.ket} h={k.ketLuan} />}
    </>
  );
}

function KhoiLenh({ k, ngon }: { k: KhoiLenhRa; ngon: Ngon }) {
  const c = CHU[ngon];
  const [lan, setLan] = useState(1);
  const [chep, setChep] = useState(false);
  const h = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(h.current), []);
  const chayDuoc = !k.tinh && k.ketQua.length > 1;
  const hien = k.tinh ? k.ketQua.flat() : k.ketQua.slice(0, lan).flat();
  return (
    <>
      <div className={s.lenh}>
        {k.nhan && <span className={cn(s.ten, 'mau-nen-toi')}><span className={k.sac === 'xa' ? 'mau-loi' : k.sac === 'ok' ? 'mau-duoc' : undefined}>{k.nhan}</span></span>}
        <button type="button" className={s.cop} onClick={async () => { if (await chepVao(k.chep)) { setChep(true); clearTimeout(h.current); h.current = setTimeout(() => setChep(false), 1500); } }}>{chep ? c.daChep : c.chep}</button>
        {chayDuoc && <button type="button" className={s.cop} onClick={() => setLan((x) => (x >= k.ketQua.length ? 1 : x + 1))}>{c.chay}</button>}
        <pre className="mau-nen-toi" aria-live={chayDuoc ? 'polite' : undefined}>
          {k.nhac && <span className="mau-phu">$ </span>}<H h={k.hien} />{'\n'}
          {hien.map((d, i) => <span key={i}><H h={d} />{i < hien.length - 1 ? '\n' : ''}</span>)}
        </pre>
      </div>
      {k.giaiThich && (k.tinh || !chayDuoc || lan > 1) && <H the="p" className={k.sac === 'xa' ? s.bao : s.loiGiai} h={k.giaiThich} />}
    </>
  );
}

export function BangTruong({ muc }: { muc: TruongRa[] }) {
  if (!muc.length) return null;
  return <dl className={s.truong}>{muc.map((f, i) => <div key={i}><H the="dt" h={f.ten} /><H the="dd" h={f.nghia} /></div>)}</dl>;
}

function MoXe({ k, ngon }: { k: KhoiMoXeRa; ngon: Ngon }) {
  const [l, setL] = useState(0);
  const m = k.muc[Math.min(l, k.muc.length - 1)];
  if (!m) return null;
  return (
    <>
      {k.muc.length > 1 && (
        <div className={s.loc} role="group" aria-label={CHU[ngon].chonDong}>
          {k.muc.map((x, i) => <button key={x.ten} type="button" aria-pressed={i === l} onClick={() => setL(i)}>{x.ten}</button>)}
        </div>
      )}
      {m.danhSo
        ? <pre className={cn(s.danhSo, 'mau-nen-toi')}>{m.mau.split('\n').map((d, i) => <H key={i} h={d} />)}</pre>
        : <pre className="mau-nen-toi" dangerouslySetInnerHTML={{ __html: m.mau }} />}
      {m.chuGiai && <H the="p" className={s.chuGiai} h={m.chuGiai} />}
      <BangTruong muc={m.truong} />
    </>
  );
}

function Dem({ k, ngon }: { k: KhoiDemRa; ngon: Ngon }) {
  const lon = Math.max(...k.nhom.map((x) => x.so), 1);
  // Số nhỏ và nguyên thì đếm bằng chấm (nhìn là thấy); số lớn thì thanh dài ngắn kèm con số.
  const cham = lon <= 8 && k.nhom.every((x) => Number.isInteger(x.so));
  return (
    <>
      {k.tieuDe && <h4>{k.tieuDe}</h4>}
      {k.moTa && <H the="p" h={k.moTa} />}
      <div className={s.o4}>
        {k.nhom.map((x) => (
          <div key={x.ten}><b>{ngat(x.ten)}</b>{x.ghiChu && <small>{x.ghiChu}</small>}
            {cham ? <span role="img" aria-label={String(x.so)}>{Array.from({ length: x.so }, (_, i) => <i key={i} />)}</span>
              : <><span className="mau-giatri" style={{ fontWeight: 600 }}>{x.so.toLocaleString(ngon === 'en' ? 'en-GB' : 'vi-VN')}</span>{x.so > 0 && <span className={s.thanh} style={{ width: `${(x.so / lon) * 100}%` }} />}</>}
          </div>
        ))}
      </div>
    </>
  );
}

export default function KhoiGiaoTrinh({ k, ngon }: { k: KhoiRa; ngon: Ngon }) {
  switch (k.kieu) {
    case 'buoc': return <MoPhongBuoc k={k} ngon={ngon} />;
    case 'lenh': return <KhoiLenh k={k} ngon={ngon} />;
    case 'mo-xe': return <MoXe k={k} ngon={ngon} />;
    case 'truong': return <BangTruong muc={k.muc} />;
    case 'dem': return <Dem k={k} ngon={ngon} />;
    case 'chu': return <>{k.tieuDe && <h4>{k.tieuDe}</h4>}{k.chu && <H the="p" h={k.chu} />}</>;
    default: return null;
  }
}
