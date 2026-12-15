/**
 * KHỐI (compound clip) + VAI (roles) trên timeline — J2. Lõi: `shared/khoi.ts`, `shared/vai.ts`.
 *
 *   • `useXemTimeline(duAn)` — dự án mà TIMELINE vẽ: thành viên phủ (lớp / video phủ / âm phụ) của khối đang ĐÓNG bị gom vào
 *     khối (ẩn khỏi rãnh riêng); khi MỞ một khối chỉ còn thành viên của nó (+ mục rời trong khoảng của nó). Mục thuộc vai
 *     đang thu gọn gom vào làn màu của vai; lớp / video phủ của vai đang TẮT hiện mờ. Rãnh chính giữ nguyên.
 *     Dự án gốc lấy lại bằng `gocCua(view)`.
 *   • `TenRanhKhoi` + `HangKhoi` — rãnh "Khối": mỗi khối một khối màu (màu vai chính của nó) phủ từ mục sớm nhất tới muộn
 *     nhất. Bấm = chọn (⌫ xoá, S / ⌘B cắt tại đầu phát), nhấp đúp = mở, kéo = dời. Làn vai thu gọn nằm ngay dưới.
 *   • `ThanhKhoi` — trên thanh công cụ timeline: breadcrumb khối đang mở, Gộp khối (⇧-bấm nhiều mục, hoặc khoảng I–O),
 *     Mở, Tách khối.
 * Gắn vào DongThoiGian bằng ba dòng.
 */
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { AmPhu, DuAn, Lop, VideoPhu } from '../../shared/duAn';
import type { KetQuaLenh, Lenh } from '../../shared/lenh';
import { hetVideoPhu } from '../../shared/duAn';
import { khoiCon, khungKhoi, locTimeline, thanhVien, toTien } from '../../shared/khoi';
import { mauCuaVai, timVai, vaiAmPhu, vaiClip, vaiLop, vaiVideoPhu } from '../../shared/vai';

type ThucHien = (lenh: Lenh, khoaGop?: string | null) => KetQuaLenh;

// ── Khối đang mở (đường dẫn từ ngoài vào trong) — chung cho timeline + thanh công cụ ──
let duongMo: string[] = [];
const nghe = new Set<() => void>();
function datDuongMo(d: string[]) { duongMo = d; nghe.forEach((f) => f()); }
const useDuongMo = () => useSyncExternalStore((f) => { nghe.add(f); return () => { nghe.delete(f); }; }, () => duongMo);
export const khoiDangMo = () => duongMo[duongMo.length - 1] ?? null;

// ── Dự án của timeline ──
const goc = new WeakMap<DuAn, DuAn>();
/** Dự án gốc của một bản xem timeline (chính nó nếu không phải bản xem). */
export const gocCua = (d: DuAn): DuAn => goc.get(d) ?? d;

export function useXemTimeline(duAn: DuAn | null): DuAn | null {
  const duong = useDuongMo();
  // Khối đã bị xoá / tách (hoàn tác…) ⇒ cắt đường dẫn về chỗ còn hợp lệ.
  useEffect(() => {
    if (!duAn) return;
    const co = new Set((duAn.khoi ?? []).map((k) => k.id));
    const i = duong.findIndex((id) => !co.has(id));
    if (i >= 0) datDuongMo(duong.slice(0, i));
  }, [duAn, duong]);
  return useMemo(() => {
    if (!duAn) return null;
    const mo = duong.filter((id) => duAn.khoi?.some((k) => k.id === id)).pop() ?? null;
    const thuGon = new Set(duAn.vai?.thuGon ?? []);
    const tat = new Set(duAn.vai?.tat ?? []);
    if (!duAn.khoi?.length && !thuGon.size && !tat.size) return duAn;
    const vaiCua = (x: Lop | VideoPhu | AmPhu, loai: 'lop' | 'videoPhu' | 'amPhu') => (loai === 'lop' ? vaiLop(duAn, x as Lop) : loai === 'videoPhu' ? vaiVideoPhu(duAn, x as VideoPhu) : vaiAmPhu(duAn, x as AmPhu));
    const v = locTimeline(duAn, mo, thuGon.size ? (x, loai) => thuGon.has(vaiCua(x, loai)) : undefined);
    const xem: DuAn = tat.size ? {
      ...v,
      lop: v.lop.map((l) => (!l.an && tat.has(vaiLop(duAn, l)) ? { ...l, an: true } : l)),
      videoPhu: v.videoPhu.map((x) => (!x.an && tat.has(vaiVideoPhu(duAn, x)) ? { ...x, an: true } : x)),
    } : v;
    goc.set(xem, duAn);
    return xem;
  }, [duAn, duong]);
}

/** Vai chiếm nhiều thời lượng nhất trong khối (để tô màu khối). */
function vaiChinh(d: DuAn, id: string): string | null {
  const tv = thanhVien(d, id);
  const dem = new Map<string, number>();
  const cong = (v: string, s: number) => dem.set(v, (dem.get(v) ?? 0) + s);
  for (const c of d.chuoi) if (tv.clip.includes(c.id)) cong(vaiClip(d, c), c.b - c.a);
  for (const l of d.lop) if (tv.lop.includes(l.id)) cong(vaiLop(d, l), l.ketThuc - l.batDau);
  for (const x of d.videoPhu) if (tv.videoPhu.includes(x.id)) cong(vaiVideoPhu(d, x), x.b - x.a);
  for (const m of d.amPhu) if (tv.amPhu.includes(m.id)) cong(vaiAmPhu(d, m), m.ketThuc - m.batDau);
  return [...dem.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

/** Mục của một vai thu gọn (chưa bị gom vào khối đóng) — vẽ trên làn của vai. */
function mucVai(d: DuAn, vai: string): Array<{ id: string; a: number; b: number; ten: string; an: boolean }> {
  const mo = khoiDangMo();
  const trongMo = (k?: string) => (mo ? !k || toTien(d, k)[0] === mo : !k);
  const ra: Array<{ id: string; a: number; b: number; ten: string; an: boolean }> = [];
  for (const l of d.lop) if (trongMo(l.khoi) && vaiLop(d, l) === vai) ra.push({ id: l.id, a: l.batDau, b: l.ketThuc, ten: l.loai === 'chu' ? l.noiDung : l.loai, an: l.an });
  for (const x of d.videoPhu) if (trongMo(x.khoi) && vaiVideoPhu(d, x) === vai) ra.push({ id: x.id, a: x.batDau, b: hetVideoPhu(x), ten: x.ten || 'Video phủ', an: x.an });
  for (const m of d.amPhu) if (trongMo(m.khoi) && vaiAmPhu(d, m) === vai) ra.push({ id: m.id, a: m.batDau, b: m.ketThuc, ten: m.ten, an: false });
  return ra;
}

export function TenRanhKhoi({ duAn }: { duAn: DuAn }) {
  const d = gocCua(duAn);
  const duong = useDuongMo();
  const coKhoi = khoiCon(d, khoiDangMo() ?? undefined).length > 0;
  const thuGon = (d.vai?.thuGon ?? []).filter((v) => timVai(d, v));
  if (!coKhoi && !thuGon.length && !duong.length) return null;
  return (
    <>
      {(coKhoi || duong.length > 0) && (
        <div className="ten-ranh phu" data-goi-y="Khối (compound clip): nhấp đúp để mở, kéo để dời, ⌫ xoá, S cắt tại đầu phát">
          <i style={{ background: 'var(--vang)' }} /><span>Khối</span>
        </div>
      )}
      {thuGon.map((v) => (
        <div key={v} className="ten-ranh phu" data-goi-y={`Vai "${timVai(d, v)!.ten}" đang thu gọn — mở trong hộp Vai`}>
          <i style={{ background: mauCuaVai(timVai(d, v)) }} /><span>{timVai(d, v)!.ten}</span>
        </div>
      ))}
    </>
  );
}

export function HangKhoi({ duAn, pps, chon, datChon, tua, thucHien }: {
  duAn: DuAn; pps: number; chon: string | null; datChon: (id: string | null) => void; tua: (t: number) => void; thucHien: ThucHien;
}) {
  const d = gocCua(duAn);
  const duong = useDuongMo();
  const mo = khoiDangMo();
  const khoi = useMemo(() => khoiCon(d, mo ?? undefined).flatMap((k) => {
    const kh = khungKhoi(d, k.id);
    return kh ? [{ k, kh, vai: vaiChinh(d, k.id) }] : [];
  }), [d, mo, duong]); // eslint-disable-line react-hooks/exhaustive-deps
  const thuGon = (d.vai?.thuGon ?? []).filter((v) => timVai(d, v));
  if (!khoi.length && !thuGon.length && !duong.length) return null;
  const tuaTheoChuot = (e: React.PointerEvent) => {
    const r = (e.currentTarget as HTMLElement).closest('.ranh')!.getBoundingClientRect();
    tua(Math.max(0, (e.clientX - r.left) / pps));
  };
  const keo = (e: React.PointerEvent, id: string, a0: number, coClip: boolean) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    datChon(id);
    const x0 = e.clientX;
    const khoa = `keo-khoi-${id}-${Date.now()}`;
    let daKeo = false;
    let cuoi = a0;
    const di = (ev: PointerEvent) => {
      if (!daKeo && Math.abs(ev.clientX - x0) < 4) return;
      daKeo = true;
      cuoi = Math.max(0, a0 + (ev.clientX - x0) / pps);
      // Khối chỉ có lớp phủ: dời trực tiếp; khối có clip rãnh chính: đổi chỗ khi thả (tránh xáo chuỗi liên tục).
      if (!coClip) thucHien({ loai: 'suaKhoi', id, batDau: cuoi }, khoa);
    };
    const tha = () => {
      window.removeEventListener('pointermove', di);
      window.removeEventListener('pointerup', tha);
      if (daKeo && coClip) thucHien({ loai: 'suaKhoi', id, batDau: cuoi }, khoa);
    };
    window.addEventListener('pointermove', di);
    window.addEventListener('pointerup', tha);
  };
  return (
    <>
      {(khoi.length > 0 || duong.length > 0) && (
        <div className="ranh ranh-phu ranh-khoi" onPointerDown={(e) => { if (e.target === e.currentTarget) { datChon(null); tuaTheoChuot(e); } }}>
          {khoi.map(({ k, kh, vai }) => (
            <div
              key={k.id}
              className="khoi-tl"
              aria-selected={k.id === chon}
              style={{ left: kh.a * pps, width: Math.max(4, (kh.b - kh.a) * pps), ['--mau-khoi' as string]: vai ? mauCuaVai(timVai(d, vai)) : 'var(--vang)' }}
              onPointerDown={(e) => keo(e, k.id, kh.a, kh.coClip)}
              onDoubleClick={() => { datDuongMo([...toTien(d, k.id)].reverse()); datChon(null); }}
              data-goi-y={`${k.ten} · ${kh.so} mục · ${kh.a.toFixed(2)} – ${kh.b.toFixed(2)} s${vai ? ` · ${timVai(d, vai)?.ten ?? vai}` : ''} — nhấp đúp để mở, kéo để dời, ⌫ xoá, S cắt`}
            >
              <span>{k.ten}</span>
            </div>
          ))}
        </div>
      )}
      {thuGon.map((v) => (
        <div key={v} className="ranh ranh-phu" onPointerDown={(e) => { if (e.target === e.currentTarget) { datChon(null); tuaTheoChuot(e); } }}>
          {mucVai(d, v).map((m) => (
            <div
              key={m.id}
              className={`khoi-tl${m.an ? ' an' : ''}`}
              aria-selected={m.id === chon}
              style={{ left: m.a * pps, width: Math.max(4, (m.b - m.a) * pps), ['--mau-khoi' as string]: mauCuaVai(timVai(d, v)) }}
              onPointerDown={(e) => { e.stopPropagation(); datChon(m.id); }}
              data-goi-y={`${m.ten} · ${m.a.toFixed(2)} – ${m.b.toFixed(2)} s`}
            >
              <span>{m.ten}</span>
            </div>
          ))}
        </div>
      ))}
    </>
  );
}

/** Thanh khối: breadcrumb + Gộp / Mở / Tách. Theo dõi ⇧-bấm để chọn nhiều mục; phím tắt khi đang chọn một khối. */
export function ThanhKhoi({ duAn, chon, datChon, thucHien, io, t }: {
  duAn: DuAn; chon: string | null; datChon: (id: string | null) => void; thucHien: ThucHien; io: { vao: number | null; ra: number | null }; t: number;
}) {
  const d = gocCua(duAn);
  const duong = useDuongMo();
  const mo = khoiDangMo();
  const [nhieu, datNhieu] = useState<string[]>([]);
  const shift = useRef(false);
  useEffect(() => {
    const ghi = (e: PointerEvent) => { shift.current = e.shiftKey; };
    window.addEventListener('pointerdown', ghi, true);
    return () => window.removeEventListener('pointerdown', ghi, true);
  }, []);
  useEffect(() => {
    if (!chon) { datNhieu([]); return; }
    datNhieu((cu) => (shift.current ? (cu.includes(chon) ? cu : [...cu, chon]) : [chon]));
  }, [chon]);
  const laKhoi = (id: string | null) => !!id && !!d.khoi?.some((k) => k.id === id);
  // Phím tắt khi chọn khối: ⌫ xoá khối, S / ⌘B cắt khối tại đầu phát, Enter mở; Esc đóng khối đang mở.
  const S = useRef({ d, chon, t, mo, duong, thucHien, datChon });
  S.current = { d, chon, t, mo, duong, thucHien, datChon };
  useEffect(() => {
    const phim = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement || el.isContentEditable) return;
      if (document.querySelector('.nen-hop')) return;
      const s = S.current;
      const cmd = e.metaKey || e.ctrlKey;
      const khoi = s.chon && s.d.khoi?.some((k) => k.id === s.chon) ? s.chon : null;
      let xong = true;
      if (khoi && (e.key === 'Backspace' || e.key === 'Delete')) { const r = s.thucHien({ loai: 'xoaKhoi', id: khoi }); if (!r.loi) s.datChon(null); }
      else if (khoi && ((!cmd && (e.key === 's' || e.key === 'S')) || (cmd && (e.key === 'b' || e.key === 'B')))) { const r = s.thucHien({ loai: 'catKhoi', id: khoi, t: s.t }); if (r.idMoi) s.datChon(r.idMoi); }
      else if (khoi && e.key === 'Enter') { datDuongMo([...toTien(s.d, khoi)].reverse()); s.datChon(null); }
      else if (!khoi && e.key === 'Escape' && s.duong.length && !s.chon) datDuongMo(s.duong.slice(0, -1));
      else xong = false;
      if (xong) { e.preventDefault(); e.stopImmediatePropagation(); }
    };
    window.addEventListener('keydown', phim, true);
    return () => window.removeEventListener('keydown', phim, true);
  }, []);

  const coIo = io.vao !== null && io.ra !== null && Math.abs(io.ra - io.vao) >= 0.1;
  const ids = nhieu.filter((id) => id === chon || nhieu.length > 1);
  const gop = () => {
    const r = ids.length > 1 || (ids.length === 1 && !coIo)
      ? thucHien({ loai: 'gopKhoi', ids, ...(mo ? { trong: mo } : {}) })
      : coIo ? thucHien({ loai: 'gopKhoi', tu: Math.min(io.vao!, io.ra!), den: Math.max(io.vao!, io.ra!), ...(mo ? { trong: mo } : {}) }) : null;
    if (r?.idMoi) { datChon(r.idMoi); datNhieu([r.idMoi]); }
  };
  const tenKhoi = (id: string) => d.khoi?.find((k) => k.id === id)?.ten ?? id;
  return (
    <>
      <span className="duong-ke" style={{ width: 1, height: 16 }} />
      {duong.length > 0 && (
        <span className="goi-y" style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <button className="nut trong nho" onClick={() => datDuongMo([])} data-goi-y="Về timeline gốc (Esc lùi một bậc)">Gốc</button>
          {duong.map((id, i) => (
            <span key={id} style={{ display: 'contents' }}>
              ›<button className="nut trong nho" aria-pressed={i === duong.length - 1} onClick={() => datDuongMo(duong.slice(0, i + 1))}>{tenKhoi(id)}</button>
            </span>
          ))}
        </span>
      )}
      <button className="nut trong nho" disabled={!ids.length && !coIo}
        data-goi-y={ids.length > 1 ? `Gộp ${ids.length} mục đã chọn thành một khối` : coIo ? 'Gộp mọi mục trong khoảng Vào–Ra thành một khối (tách mục cắt ngang mép)' : 'Gộp thành khối: ⇧-bấm để chọn nhiều mục, hoặc đặt Vào (I) – Ra (O)'}
        onClick={gop}>Gộp khối{ids.length > 1 ? ` · ${ids.length}` : ''}</button>
      {laKhoi(chon) && <button className="nut trong nho" data-goi-y="Mở khối để sửa bên trong (Enter)" onClick={() => { datDuongMo([...toTien(d, chon!)].reverse()); datChon(null); }}>Mở</button>}
      {(laKhoi(chon) || mo) && (
        <button className="nut trong nho" data-goi-y="Tách khối: các mục trở về như cũ, đúng thời điểm" onClick={() => {
          const id = laKhoi(chon) ? chon! : mo!;
          const r = thucHien({ loai: 'tachKhoi', id });
          if (!r.loi) { datChon(null); if (id === mo) datDuongMo(duong.slice(0, -1)); }
        }}>Tách khối</button>
      )}
    </>
  );
}
