/**
 * Đợt I6a — bảng "SỬA THEO LỜI" (kiểu Descript): toàn bộ lời của BẢN DỰNG (timeline sau cắt) thành đoạn văn từng từ.
 *  - từ đang phát được tô; bấm từ ⇒ tua tới đó (và chọn từ đó); kéo / Shift-bấm ⇒ chọn một đoạn;
 *  - Delete / Backspace ⇒ cắt đúng đoạn video của chữ đã chọn (nới theo khoảng lặng, khớp khung) — một bước ⌘Z;
 *  - khúc đã cắt hiện gạch ngang mờ (⌘Z khôi phục);
 *  - Tìm & xoá theo chữ; Câu nói lại (retake) — đề xuất giữ lần cuối / lần khớp kịch bản nhất, duyệt từng cái hoặc áp hết.
 * Logic thuần ở `shared/suaTheoLoi.ts`; đọc mốc từ + xoá dùng chung với công cụ Trợ lý ở `congCu/loi.ts`.
 * Dự án dài (30 phút ≈ 4–5 nghìn từ): đoạn văn là component memo (chỉ đoạn chứa từ đang phát vẽ lại) + content-visibility.
 */
import { memo, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { DuAn } from '../../shared/duAn';
import type { Tu } from '../../shared/phuDeDong';
import { banLoi, doanXoaQuayLai, nangTheoChuoi, timCum, timQuayLai, type DeXuatQuayLai, type KhucCat, type TuLoi } from '../../shared/suaTheoLoi';
import { dinhDangThoiLuong } from '../../shared/tenTep';
import { docKichBanLuu, docSongNguon, docTuNguon, khoaKichBan, LECH_MOC_UOC, xoaDoanTu } from './congCu/loi';
import type { ThucHien } from './TrinhDung';

const KET_CAU = /[.!?…]["'”’)]*$/;
/** Dấu trên từng từ: 1 = trúng ô tìm, 2 = sẽ bị xoá theo đề xuất câu nói lại. */
type DauTu = Uint8Array;

interface Doan { dau: number; cuoi: number; cat: KhucCat[] }

/** Chia lời thành đoạn văn: hết câu sau ≥ 15 từ, nghỉ ≥ 1,2 s, hoặc ≥ 70 từ. Khúc cắt gắn vào đoạn chứa từ đứng sau nó. */
function chiaDoan(tu: TuLoi[], cat: KhucCat[]): Doan[] {
  const ra: Doan[] = [];
  let dau = 0;
  for (let i = 0; i < tu.length; i += 1) {
    const dem = i - dau + 1;
    const nghi = i + 1 < tu.length ? tu[i + 1].a - tu[i].b : Infinity;
    if (i === tu.length - 1 || nghi >= 1.2 || dem >= 70 || (dem >= 15 && KET_CAU.test(tu[i].w))) { ra.push({ dau, cuoi: i, cat: [] }); dau = i + 1; }
  }
  if (!ra.length) ra.push({ dau: 0, cuoi: -1, cat: [] });
  let k = 0;
  for (const c of cat) {
    while (k < ra.length - 1 && c.truoc > ra[k].cuoi) k += 1;
    ra[k].cat.push(c);
  }
  return ra;
}

const S_TU: CSSProperties = { cursor: 'pointer', borderRadius: 2, padding: '0 1px' };
const S_CAT: CSSProperties = { textDecoration: 'line-through', color: 'var(--chu-mo)', opacity: 0.75, padding: '0 2px' };

function KhoiCat({ c }: { c: KhucCat }) {
  const chu = c.tu.length <= 14 ? c.tu.map((x) => x.w).join(' ') : `${c.tu.slice(0, 6).map((x) => x.w).join(' ')} … ${c.tu.slice(-5).map((x) => x.w).join(' ')} (+${c.tu.length - 11} từ)`;
  return <span style={S_CAT} data-goi-y={`Đã cắt (${c.tu.length} từ) — ⌘Z để khôi phục`}>{chu}</span>;
}

const DoanVan = memo(function DoanVan({ tu, d, dang, lo, hi, dau }: { tu: TuLoi[]; d: Doan; dang: number; lo: number; hi: number; dau: DauTu | null }) {
  const ra: Array<JSX.Element | string> = [];
  let k = 0;
  for (let i = d.dau; i <= d.cuoi; i += 1) {
    while (k < d.cat.length && d.cat[k].truoc <= i) { ra.push(<KhoiCat key={`c${k}`} c={d.cat[k]} />, ' '); k += 1; }
    const chon = i >= lo && i <= hi;
    const m = dau?.[i] ?? 0;
    const s: CSSProperties = chon ? { ...S_TU, background: 'var(--nhan)', color: 'var(--tren-nhan)' }
      : i === dang ? { ...S_TU, background: 'var(--nhan-nen)', color: 'var(--chu)', boxShadow: 'inset 0 -2px 0 var(--nhan)' }
        : m === 2 ? { ...S_TU, background: 'var(--do-nen)', textDecoration: 'line-through' }
          : m === 1 ? { ...S_TU, background: 'var(--goc-nen)' } : S_TU;
    if (tu[i].dinh && ra[ra.length - 1] === ' ') ra.pop();
    ra.push(<span key={i} data-i={i} style={s}>{tu[i].w}</span>, ' ');
  }
  while (k < d.cat.length) { ra.push(<KhoiCat key={`c${k}`} c={d.cat[k]} />, ' '); k += 1; }
  return <p style={{ margin: '0 0 10px', lineHeight: 1.75, contentVisibility: 'auto', containIntrinsicSize: 'auto 80px' }}>{ra}</p>;
});

const khoaDeXuat = (d: DeXuatQuayLai) => `${d.lan[0].chu}|${d.lan[d.lan.length - 1].chu}`;

export function SuaTheoLoi({ mucId, duAn, t, tua, thucHien, baoToast }: {
  mucId: string; duAn: DuAn; t: number; tua: (T: number) => void; thucHien: ThucHien; baoToast: (m: string) => void;
}) {
  // ── Mốc từ của các nguồn ──
  const [tuNguon, datTuNguon] = useState<{ tu: Map<string, Tu[]>; thieu: string[]; uoc: string[] } | null>(null);
  const khoaNguon = useMemo(() => [...new Set(duAn.chuoi.map((c) => c.nguon))].sort().join('|'), [duAn.chuoi]);
  const chuoiRef = useRef(duAn.chuoi);
  chuoiRef.current = duAn.chuoi;
  const [lanNap, datLanNap] = useState(0);
  useEffect(() => {
    let huy = false;
    void docTuNguon(mucId, chuoiRef.current).then((r) => { if (!huy) datTuNguon(r); });
    return () => { huy = true; };
  }, [mucId, khoaNguon, lanNap]);
  useEffect(() => {
    const f = () => datLanNap((x) => x + 1);
    window.addEventListener('ctlt-phu-de-doi', f);
    const bo = window.ctlt.onCongCuDoi?.(f);
    return () => { window.removeEventListener('ctlt-phu-de-doi', f); bo?.(); };
  }, []);

  // Sóng âm các nguồn (mép cắt theo lặng thật) — nạp lại khi bộ nguồn đổi / tư liệu vừa tạo xong.
  const songRef = useRef<Map<string, { tocDo: number; du: Uint8Array }>>(new Map());
  const duAnRef = useRef(duAn);
  duAnRef.current = duAn;
  useEffect(() => {
    let huy = false;
    const nap = () => { void docSongNguon(mucId, duAnRef.current).then((m) => { if (!huy) songRef.current = m; }); };
    nap();
    const bo = window.ctlt.onTuLieuDoi?.(nap);
    return () => { huy = true; bo?.(); };
  }, [mucId, khoaNguon]);

  const b = useMemo(() => (tuNguon ? banLoi(duAn.chuoi, (x) => tuNguon.tu.get(x)) : { tu: [], cat: [] }), [duAn.chuoi, tuNguon]);
  const doan = useMemo(() => chiaDoan(b.tu, b.cat), [b]);

  // ── Từ đang phát ──
  const dang = useMemo(() => {
    const ds = b.tu;
    let lo = 0;
    let hi = ds.length - 1;
    let r = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (ds[m].a <= t + 0.02) { r = m; lo = m + 1; } else hi = m - 1; }
    return r >= 0 && t <= (ds[r + 1]?.a ?? ds[r].b + 0.3) ? r : -1;
  }, [b.tu, t]);

  // ── Chọn ──
  const [chon, datChon] = useState<{ neo: number; dau: number } | null>(null);
  useEffect(() => { datChon(null); }, [b.tu]);
  const keo = useRef<{ i: number; da: boolean } | null>(null);
  const lo = chon ? Math.min(chon.neo, chon.dau) : -1;
  const hi = chon ? Math.max(chon.neo, chon.dau) : -1;
  const iCua = (e: { target: EventTarget }): number | null => {
    const v = (e.target as HTMLElement).closest?.('[data-i]')?.getAttribute('data-i');
    return v == null ? null : Number(v);
  };
  const vung = useRef<HTMLDivElement>(null);
  const cuonTay = useRef(0);

  const xoa = useCallback((ds: Array<[number, number]>, ten: string) => {
    if (!ds.length) return;
    const song = songRef.current;
    const r = xoaDoanTu(duAn, b.tu, ds, thucHien, null, song.size ? nangTheoChuoi(duAn.chuoi, (x) => song.get(x)) : undefined, tuNguon?.uoc.length ? LECH_MOC_UOC : undefined);
    if (r.loi) baoToast(r.loi);
    else baoToast(`${ten}: đã cắt ${r.soCho} chỗ (${r.giay.toFixed(2)} s) — ⌘Z để hoàn tác`);
    datChon(null);
  }, [duAn, b.tu, thucHien, baoToast, tuNguon]);

  useEffect(() => {
    const len = () => { keo.current = null; };
    window.addEventListener('mouseup', len);
    return () => window.removeEventListener('mouseup', len);
  }, []);

  // Cuộn theo từ đang phát (trừ khi người dùng vừa cuộn tay).
  useEffect(() => {
    if (dang < 0 || !vung.current || performance.now() - cuonTay.current < 2500) return;
    const el = vung.current.querySelector(`[data-i="${dang}"]`) as HTMLElement | null;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const v = vung.current.getBoundingClientRect();
    if (r.top < v.top + 8 || r.bottom > v.bottom - 8) el.scrollIntoView({ block: 'center' });
  }, [dang]);

  // ── Tìm ──
  const [q, datQ] = useState('');
  const trung = useMemo(() => (q.trim() ? timCum(b.tu, q) : []), [b.tu, q]);
  const [iTrung, datITrung] = useState(0);
  const toiTrung = (k: number) => {
    if (!trung.length) return;
    const x = ((k % trung.length) + trung.length) % trung.length;
    datITrung(x);
    const [i, j] = trung[x];
    datChon({ neo: i, dau: j });
    tua(b.tu[i].a);
    cuonTay.current = 0;
    requestAnimationFrame(() => (vung.current?.querySelector(`[data-i="${i}"]`) as HTMLElement | null)?.scrollIntoView({ block: 'center' }));
  };

  // ── Câu nói lại ──
  const [moQL, datMoQL] = useState(false);
  const [kichBan, datKichBan] = useState(() => docKichBanLuu(mucId));
  const [moKB, datMoKB] = useState(false);
  useEffect(() => { try { if (kichBan.trim()) localStorage.setItem(khoaKichBan(mucId), kichBan); else localStorage.removeItem(khoaKichBan(mucId)); } catch { /* đầy */ } }, [kichBan, mucId]);
  const [boQua, datBoQua] = useState<Set<string>>(() => new Set());
  const [giuTay, datGiuTay] = useState<Record<string, number>>({});
  const deXuat = useMemo(() => {
    if (!moQL) return [];
    return timQuayLai(b.tu, { kichBan }).filter((d) => !boQua.has(khoaDeXuat(d))).map((d) => {
      const g = giuTay[khoaDeXuat(d)];
      if (g === undefined || g === d.giu || g >= d.lan.length) return d;
      return { ...d, giu: g, xoa: d.lan.filter((_, k) => k !== g).map((l) => [l.i, l.j] as [number, number]) };
    });
  }, [moQL, b.tu, kichBan, boQua, giuTay]);

  // ── Dấu từ (tìm + sẽ xoá) — đổi tham chiếu chỉ khi kết quả đổi ⇒ đoạn văn không vẽ lại theo nhịp phát ──
  const dau = useMemo(() => {
    if (!trung.length && !deXuat.length) return null;
    const m = new Uint8Array(b.tu.length);
    for (const [i, j] of trung) for (let k = i; k <= j; k += 1) m[k] = 1;
    for (const [i, j] of doanXoaQuayLai(deXuat)) for (let k = i; k <= j; k += 1) m[k] = 2;
    return m;
  }, [b.tu, trung, deXuat]);

  if (!tuNguon) return <div className="goi-y" style={{ padding: 'var(--k3)' }}>Đang đọc lời…</div>;
  if (!b.tu.length) {
    return (
      <div style={{ padding: 'var(--k3)', display: 'flex', flexDirection: 'column', gap: 'var(--k2)' }}>
        <span className="goi-y">Chưa có mốc từng từ cho {tuNguon.thieu.join(', ') || 'bản dựng'}. Chạy “Tự phụ đề” (Whisper trên máy) ở thẻ Phụ đề hoặc nhờ Trợ lý: “tạo phụ đề”, rồi quay lại đây.</span>
        <button className="nut trong nho" onClick={() => datLanNap((x) => x + 1)}>Đọc lại</button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <div style={{ padding: 'var(--k2) var(--k3)', display: 'flex', flexDirection: 'column', gap: 6, borderBottom: '1px solid var(--vien-nhat)' }}>
        <div className="hang" style={{ gap: 6 }}>
          <input className="o-nhap" style={{ flex: 1, minWidth: 0 }} placeholder="Tìm từ / cụm để xoá…" value={q} aria-label="Tìm trong lời"
            onChange={(e) => { datQ(e.target.value); datITrung(0); }}
            onKeyDown={(e) => { if (e.key === 'Enter') toiTrung(e.shiftKey ? iTrung - 1 : iTrung + (chon ? 1 : 0)); }} />
          {q.trim() && <span className="goi-y so" style={{ whiteSpace: 'nowrap' }}>{trung.length ? `${iTrung + 1}/${trung.length}` : '0 chỗ'}</span>}
        </div>
        {trung.length > 0 && (
          <div className="hang" style={{ gap: 6 }}>
            <button className="nut trong nho vuong" aria-label="Chỗ trước" onClick={() => toiTrung(iTrung - 1)}>‹</button>
            <button className="nut trong nho vuong" aria-label="Chỗ sau" onClick={() => toiTrung(iTrung + 1)}>›</button>
            <span className="gian" style={{ flex: 1 }} />
            <button className="nut nguy nho" onClick={() => xoa(trung, `Xoá "${q.trim()}"`)}>Xoá tất cả ({trung.length})</button>
          </div>
        )}
        <div className="hang" style={{ gap: 6 }}>
          <button className="nut trong nho" aria-pressed={moQL} onClick={() => datMoQL((x) => !x)}>Câu nói lại{moQL && deXuat.length ? ` (${deXuat.length})` : ''}</button>
          <button className="nut trong nho" aria-pressed={moKB} onClick={() => datMoKB((x) => !x)}>{kichBan.trim() ? 'Kịch bản (đã dán)' : 'Kịch bản'}</button>
          <span style={{ flex: 1 }} />
          {chon && <button className="nut nguy nho" onClick={() => xoa([[lo, hi]], 'Xoá đoạn chọn')}>Xoá {hi - lo + 1} từ</button>}
        </div>
        {tuNguon.uoc.length > 0 && <span className="goi-y">Mốc từng từ là ước lượng từ phụ đề theo câu — cắt có thể lệch vài trăm ms. Cần chính xác: chạy “Tự phụ đề” (Whisper) cho video này.</span>}
        {moKB && (
          <textarea className="o-nhap" rows={4} style={{ resize: 'vertical', width: '100%' }} value={kichBan} onChange={(e) => datKichBan(e.target.value)}
            placeholder="Dán kịch bản (từ máy nhắc chữ) — dùng để căn câu nói lại và chọn lần đọc khớp nhất." aria-label="Kịch bản" />
        )}
        {moQL && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 200, overflowY: 'auto' }}>
            {!deXuat.length && <span className="goi-y">Không thấy câu nói lại nào{kichBan.trim() ? ' (đã căn theo kịch bản)' : ''}.</span>}
            {deXuat.length > 0 && (
              <div className="hang" style={{ gap: 6 }}>
                <span className="goi-y" style={{ flex: 1 }}>Bấm một lần đọc để đổi lần giữ.</span>
                <button className="nut nho" onClick={() => xoa(doanXoaQuayLai(deXuat), 'Bỏ câu nói lại')}>Áp tất cả</button>
              </div>
            )}
            {deXuat.map((d) => (
              <div key={d.id} style={{ border: '1px solid var(--vien-nhat)', borderRadius: 'var(--bo-2)', padding: 6, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
                  <button className="nut trong nho" onClick={() => { tua(d.t); cuonTay.current = 0; }}>{dinhDangThoiLuong(d.t)}</button>
                  <span className="goi-y" style={{ flex: 1, minWidth: 0 }}>{d.lyDo} · tin {Math.round(d.doTin * 100)}%</span>
                  <button className="nut nho" onClick={() => xoa(d.xoa, 'Bỏ câu nói lại')}>Áp</button>
                  <button className="nut trong nho" onClick={() => datBoQua((s) => new Set(s).add(khoaDeXuat(d)))}>Bỏ qua</button>
                </div>
                {d.lan.map((l, k) => (
                  <button key={k} className="nut trong nho" style={{ height: 'auto', whiteSpace: 'normal', textAlign: 'left', justifyContent: 'flex-start', padding: '3px 6px', ...(k === d.giu ? {} : { textDecoration: 'line-through', color: 'var(--chu-mo)' }) }}
                    aria-pressed={k === d.giu} onClick={() => datGiuTay((g) => ({ ...g, [khoaDeXuat(d)]: k }))}
                    data-goi-y={k === d.giu ? 'Lần giữ lại' : 'Bấm để giữ lần này thay'}>
                    {k === d.giu ? 'Giữ · ' : `Lần ${k + 1} · `}{l.chu}{l.khopKichBan !== undefined ? ` (khớp ${Math.round(l.khopKichBan * 100)}%)` : ''}
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
      <div
        ref={vung} tabIndex={0} aria-label="Lời bản dựng — bấm từ để tua, kéo để chọn, Delete để cắt"
        style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: 'var(--k3)', fontSize: 'var(--co-13)', userSelect: 'none', outline: 'none' }}
        onWheel={() => { cuonTay.current = performance.now(); }}
        onMouseDown={(e) => {
          const i = iCua(e);
          if (i === null) return;
          e.preventDefault();
          vung.current?.focus();
          if (e.shiftKey && chon) { datChon({ neo: chon.neo, dau: i }); return; }
          keo.current = { i, da: false };
          datChon({ neo: i, dau: i });
        }}
        onMouseOver={(e) => {
          if (!keo.current) return;
          const i = iCua(e);
          if (i === null || i === keo.current.i && !keo.current.da) return;
          keo.current.da = true;
          datChon((c) => (c ? { neo: c.neo, dau: i } : c));
        }}
        onMouseUp={(e) => {
          const k = keo.current;
          keo.current = null;
          const i = iCua(e);
          if (k && !k.da && i !== null && b.tu[i]) { tua(b.tu[i].a); cuonTay.current = performance.now(); }
        }}
        onKeyDown={(e) => {
          if ((e.key === 'Delete' || e.key === 'Backspace') && chon) { e.preventDefault(); e.stopPropagation(); xoa([[lo, hi]], 'Xoá đoạn chọn'); }
          else if (e.key === 'Escape' && chon) { e.stopPropagation(); datChon(null); }
          else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && chon) {
            e.preventDefault(); e.stopPropagation();
            const d = e.key === 'ArrowLeft' ? -1 : 1;
            const moi = Math.max(0, Math.min(b.tu.length - 1, chon.dau + d));
            datChon(e.shiftKey ? { neo: chon.neo, dau: moi } : { neo: moi, dau: moi });
            if (!e.shiftKey) tua(b.tu[moi].a);
          }
        }}
      >
        {doan.map((d, k) => (
          <DoanVan key={k} tu={b.tu} d={d} dang={dang >= d.dau && dang <= d.cuoi ? dang : -1}
            lo={hi >= d.dau && lo <= d.cuoi ? lo : -1} hi={hi >= d.dau && lo <= d.cuoi ? hi : -1} dau={dau} />
        ))}
      </div>
      <div className="goi-y" style={{ padding: '6px var(--k3)', borderTop: '1px solid var(--vien-nhat)' }}>
        {b.tu.length} từ · bấm từ để tua · kéo / Shift-bấm để chọn · Delete cắt video theo chữ · ⌘Z hoàn tác
      </div>
    </div>
  );
}
