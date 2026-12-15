/**
 * Nhóm "Meme & hài" ở thẻ Âm thanh: tiếng cười, boom, kèn buồn, gameshow, troll… từ kho (lõi đóng gói trong app +
 * kho ngoài). Rê chuột ⇒ nghe thử; kéo thả lên timeline ⇒ đặt đúng giây chỗ thả (ngoài timeline ⇒ tại đầu phát);
 * tìm theo tên Việt + thẻ (bỏ dấu); đánh dấu Yêu thích (localStorage) + lọc "Yêu thích".
 * Thêm đi qua `them_tu_kho` — cùng đường với Trợ lý AI và kéo thả, một bước ⌘Z, tự tải mục cần tải.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { timKho, type MucKho } from '../../shared/kho';
import { dungDuoc, laMucMeme, tenNhomMeme } from '../../shared/khoLoi';
import { Icon } from '../Hinh';
import { tgChinhXac } from './TrinhDung';
import { goiCongCu, KEO_KHO } from './troLyCongCu';
import { AnhSong, urlKho, useKho } from './KhoLuoi';

const KHOA_YEU_THICH = 'ctlt-kho-yeu-thich';

function docYeuThich(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KHOA_YEU_THICH) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, 2000) : [];
  } catch { return []; }
}

/** Danh sách id mục kho yêu thích (chung mọi dự án, lưu trên máy). */
export function useYeuThich(): { co: (id: string) => boolean; doi: (id: string) => void; so: number; ds: Set<string> } {
  const [ds, datDs] = useState<Set<string>>(() => new Set(docYeuThich()));
  useEffect(() => {
    const nghe = (e: StorageEvent) => { if (e.key === KHOA_YEU_THICH) datDs(new Set(docYeuThich())); };
    window.addEventListener('storage', nghe);
    return () => window.removeEventListener('storage', nghe);
  }, []);
  const doi = (id: string) => datDs((cu) => {
    const moi = new Set(cu);
    if (moi.has(id)) moi.delete(id); else moi.add(id);
    try { localStorage.setItem(KHOA_YEU_THICH, JSON.stringify([...moi])); } catch { /* đầy bộ nhớ ⇒ chỉ giữ trong phiên */ }
    return moi;
  });
  return { co: (id) => ds.has(id), doi, so: ds.size, ds };
}

/** Giây trên timeline dưới điểm thả (null = không thả trên timeline). DongThoiGian ghi `data-pps` lên vùng cuộn. */
export function giayTaiChoTha(e: DragEvent): number | null {
  const el = (e.target as Element | null)?.closest?.('.cuon-tl') as HTMLElement | null;
  const pps = Number(el?.dataset.pps);
  if (!el || !(pps > 0)) return null;
  const r = el.getBoundingClientRect();
  return Math.max(0, Math.round(((e.clientX - r.left + el.scrollLeft) / pps) * 100) / 100);
}

const sao = (bat: boolean) => (
  <svg width={13} height={13} viewBox="0 0 24 24" fill={bat ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" aria-hidden>
    <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />
  </svg>
);

const MOI_TRANG = 60;

export function BangMeme({ t, baoToast, chon }: { t: number; baoToast: (m: string) => void; chon: (r: { idMoi?: string }) => void }) {
  const { kho, lamMoi } = useKho();
  const yt = useYeuThich();
  const [q, datQ] = useState('');
  const [loc, datLoc] = useState<'' | 'yeu-thich' | string>('');
  const [soHien, datSoHien] = useState(MOI_TRANG);
  const [dangNghe, datDangNghe] = useState<string | null>(null);
  const [dangTai, datDangTai] = useState<string | null>(null);
  const nghe = useRef<HTMLAudioElement | null>(null);
  const hen = useRef<number | null>(null);
  useEffect(() => () => { nghe.current?.pause(); if (hen.current) window.clearTimeout(hen.current); }, []);

  const meme = useMemo(() => (kho?.muc ?? []).filter((m) => laMucMeme(m) && dungDuoc(m)), [kho]);
  const nhom = useMemo(() => {
    const dem = new Map<string, number>();
    const ten = new Map<string, string>();
    for (const m of meme) { dem.set(m.nhom, (dem.get(m.nhom) ?? 0) + 1); if (m.nhomVi) ten.set(m.nhom, m.nhomVi); }
    return [...dem.entries()].sort((a, b) => b[1] - a[1]).map(([k, c]) => [k, c, tenNhomMeme(k, ten.get(k))] as const);
  }, [meme]);
  const ds = useMemo(() => {
    const goc = loc === 'yeu-thich' ? meme.filter((m) => yt.ds.has(m.id)) : loc ? meme.filter((m) => m.nhom === loc) : meme;
    return timKho(goc, q);
  }, [meme, loc, q, yt.ds]);

  if (!kho) return <span className="goi-y">Đang đọc kho…</span>;
  if (!meme.length) return <span className="goi-y">Chưa có bộ Meme &amp; hài (kho lõi của bản cài này chưa có, hoặc kho trên máy chưa cập nhật).</span>;

  const dungNghe = () => {
    if (hen.current) { window.clearTimeout(hen.current); hen.current = null; }
    nghe.current?.pause();
    nghe.current = null;
    datDangNghe(null);
  };
  /** Rê chuột ⇒ nghe thử sau 180 ms (lướt qua danh sách không ồn). */
  const reVao = (m: MucKho) => {
    if (!m.duongDan || m.coTep === false) return;
    dungNghe();
    hen.current = window.setTimeout(() => {
      const a = new Audio(urlKho(m.duongDan!));
      a.volume = 0.6;
      a.onended = () => datDangNghe((x) => (x === m.id ? null : x));
      void a.play().catch(() => undefined);
      nghe.current = a;
      datDangNghe(m.id);
    }, 180);
  };
  const them = async (m: MucKho) => {
    if (m.coTep === false) datDangTai(m.id);
    const r = await goiCongCu('them_tu_kho', { id: m.id, batDau: t });
    datDangTai(null);
    if (r.loi) { baoToast(r.loi); return; }
    if (m.coTep === false) lamMoi();
    chon((r.ketQua ?? {}) as { idMoi?: string });
  };

  return (
    <div className="kho">
      <div className="hang-tim">
        <input
          className="o-nhap" placeholder={`Tìm trong ${meme.length} âm thanh meme (cười, boom, troll…)`} value={q}
          onChange={(e) => { datQ(e.target.value); datSoHien(MOI_TRANG); }} onKeyDown={(e) => e.stopPropagation()} aria-label="Tìm âm thanh meme"
        />
        <button className="nut trong nho vuong" onClick={lamMoi} aria-label="Đọc lại kho" data-goi-y="Đọc lại kho">{Icon.thuLai(12)}</button>
      </div>
      <div className="phan-doan">
        <button aria-pressed={loc === ''} onClick={() => { datLoc(''); datSoHien(MOI_TRANG); }}>Tất cả</button>
        <button aria-pressed={loc === 'yeu-thich'} onClick={() => { datLoc('yeu-thich'); datSoHien(MOI_TRANG); }}>{sao(true)} Yêu thích ({meme.filter((m) => yt.ds.has(m.id)).length})</button>
        {nhom.map(([k, c, ten]) => <button key={k} aria-pressed={loc === k} onClick={() => { datLoc(k); datSoHien(MOI_TRANG); }} data-goi-y={`${c} âm thanh`}>{ten}</button>)}
      </div>
      <div className="ds-am-kho" onMouseLeave={dungNghe}>
        {ds.slice(0, soHien).map((m) => (
          <div
            key={m.id} className="dong-am-kho" draggable
            onDragStart={(e) => { dungNghe(); e.dataTransfer.setData(KEO_KHO, m.id); e.dataTransfer.effectAllowed = 'copy'; }}
            onMouseEnter={() => reVao(m)}
            data-goi-y={`${m.tenVi}${m.the.length ? ` · ${m.the.join(', ')}` : ''}${m.coTep === false ? ' · tải về khi thêm' : ''} — rê chuột để nghe, kéo lên timeline để đặt đúng chỗ`}
          >
            <span className="so" aria-hidden style={{ width: 12, display: 'inline-flex' }}>{dangNghe === m.id ? Icon.loa(12) : m.coTep === false ? Icon.taiVe(12) : Icon.phat(12)}</span>
            {/* Tên một dòng; ảnh sóng + thời lượng dòng dưới ⇒ khung hẹp vẫn đọc được tên. */}
            <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
              <span className="ten" style={{ flex: 'none' }}>{m.tenVi}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {m.xemTruoc?.anh && <AnhSong rel={m.xemTruoc.anh} />}
                <small className="so">{m.thoiLuong ? tgChinhXac(m.thoiLuong) : ''}</small>
              </span>
            </span>
            <button
              className="nut trong nho vuong" aria-pressed={yt.co(m.id)} aria-label={yt.co(m.id) ? 'Bỏ yêu thích' : 'Yêu thích'}
              style={yt.co(m.id) ? { color: 'var(--vang)' } : undefined} onClick={() => yt.doi(m.id)}
            >{sao(yt.co(m.id))}</button>
            <button className="nut nho" disabled={dangTai === m.id} onClick={() => void them(m)}>{dangTai === m.id ? 'Đang tải…' : 'Thêm'}</button>
          </div>
        ))}
      </div>
      {ds.length > soHien && <button className="nut trong nho" onClick={() => datSoHien((n) => n + MOI_TRANG)}>Xem thêm ({ds.length - soHien})</button>}
      {!ds.length && <span className="goi-y">{loc === 'yeu-thich' ? 'Chưa có mục yêu thích — bấm ngôi sao cạnh âm thanh.' : 'Không có mục nào khớp.'}</span>}
      <span className="goi-y">Rê chuột để nghe thử. Kéo lên timeline để đặt đúng giây chỗ thả; bấm Thêm để đặt tại đầu phát. Nhờ Trợ lý: “chèn tiếng cười chỗ mình vấp”.</span>
    </div>
  );
}
