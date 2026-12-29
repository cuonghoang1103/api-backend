'use client';

/**
 * Khung + mảnh dùng chung của các trang CT Language trên web (Podcast · Học từ vựng · Sổ chuyên ngành) — 24/11/2026.
 * Tiếng: `components/sach-hoc/audio.ts` qua `phat()` dưới đây — giọng máy chủ ở tuyến CÔNG KHAI `/ctlanguage/doc` (Azure
 * Neural, lưu R2; đúng tuyến app CT Language dùng ⇒ khách chưa đăng nhập cũng nghe giọng chuẩn); lỗi / hết trần ⇒ giọng trình duyệt.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft, BookmarkPlus, Check, Cloud, CloudOff, Loader2, Snail, Volume2, X, Square } from 'lucide-react';
import { play, stopAudio, type Clip, type Voice } from '@/components/sach-hoc/audio';
import { apiTuDien, type MucGon } from '@/lib/ctlanguage/api';
import { luuTu, useSoTu } from '@/lib/ctlanguage/dongBo';
import type { MucTuCTL, NnCTL } from '@/lib/ctlanguage/soTu';
import { usePro } from '@/hooks/usePro';
import { AoTieng } from '../ao/AoTieng';
import s from './ctl.module.css';
import { type Tieng, useChu, useTieng } from '@/app/language/chu/chung';
import { CHU_LUYEN } from '@/app/language/chu/luyen';

/** Âm Hán Việt luôn kèm tên. Trước đây chỉ in "guāi, quai" cạnh pinyin, người mới tưởng "quai" cũng là pinyin (HANVIET2912). */
export function HanViet({ am }: { am?: string | null }) {
  const vi = useTieng() === 'vi';
  return am ? <span className={s.vocabDoc}>{vi ? 'Hán Việt' : 'Sino-Vietnamese'}: {am}</span> : null;
}

export { s as css };

export const GIONG_MAC_DINH: Record<NnCTL, Voice> = { en: 'us-nu', ja: 'ja-nu', zh: 'zh-nu' };

/** Màu theo cấp (app `MauCapPodcast`): dễ = xanh lá → khó = đỏ mận, chung một thang cho ba ngôn ngữ. */
export function mauCap(cap: string): [string, string] {
  const bac = ['A1', 'N5', 'HSK1'].includes(cap) ? 0 : ['A2', 'N4', 'HSK2'].includes(cap) ? 1 : ['B1', 'N3', 'HSK3'].includes(cap) ? 2
    : ['B2', 'N2', 'HSK4'].includes(cap) ? 3 : 4;
  return [['#22c55e', '#15803d'], ['#14b8a6', '#0e7490'], ['#3b82f6', '#1d4ed8'], ['#d97706', '#9a4b00'], ['#be185d', '#8a1446']][bac] as [string, string];
}
export function moTaCap(cap: string, nt: Tieng): string {
  const tx = CHU_LUYEN[nt];
  const m: Record<string, string> = {
    A1: tx.cMoi, A2: tx.cSo, B1: tx.cTrung, B2: tx.cTrungCao, C1: tx.cNang, C2: tx.cThanhThao,
    N5: tx.cNhap, N4: tx.cSo, N3: tx.cTrung, N2: tx.cTrungCao, N1: tx.cCao,
    HSK1: tx.cNhap, HSK2: tx.cSo, HSK3: tx.cTrung, HSK4: tx.cTrungCao, HSK5: tx.cCao, HSK6: tx.cThanhThao,
  };
  return m[cap] ?? '';
}
export const capCss = (cap: string) => { const [a, b] = mauCap(cap); return { '--c1': a, '--c2': b } as CSSProperties; };

// ─── Khung trang ──────────────────────────────────────────────────────────────────────────────────────────────────

const cacMuc = (tx: (typeof CHU_LUYEN)['vi']) => [
  { ma: 'hoc-tu-vung', ten: tx.hocTuVung },
  { ma: 'podcast', ten: 'Podcast' },
  { ma: 'so-chuyen-nganh', ten: tx.kScn },
  // Trò chơi (29/11/2026) — trang riêng /language/<nn>/tro-choi, chung sổ nhớ + bảng điểm với app iOS.
  { ma: 'tro-choi', ten: tx.kTroChoi },
] as const;

export function KhungCTL({ code, dangO, quayVe, tieuDe, children, hep }: {
  code: string; dangO: ReturnType<typeof cacMuc>[number]['ma'] | 'han-viet'; quayVe?: string; tieuDe: string; children: ReactNode; hep?: boolean;
}) {
  const tx = useChu(CHU_LUYEN);
  // ⭐ Cầu Hán Việt (29/11/2026) — chỉ tiếng Nhật / tiếng Trung.
  const muc = code === 'ja' || code === 'zh' ? [...cacMuc(tx), { ma: 'han-viet', ten: tx.kHanViet } as const] : cacMuc(tx);
  return (
    <AoTieng code={code} the={muc.map((m) => ({ href: `/language/${code}/${m.ma}`, ten: m.ten, dang: m.ma === dangO }))} phai={<TrangThaiDongBo />}>
      <div className={s.root} data-ctl-root>
        {quayVe && <Link href={quayVe} className={s.back}><ArrowLeft size={18} aria-hidden /> {tx.tatCaDs(dangO === 'podcast' ? tx.tapPodcast : tx.boTu)}</Link>}
        <div className={hep ? s.wrapHep : undefined}>{children}</div>
      </div>
    </AoTieng>
  );
}

/** Đèn đồng bộ với tài khoản (thẻ ôn lặp + sổ dùng chung với app điện thoại). */
export function TrangThaiDongBo() {
  const tx = useChu(CHU_LUYEN);
  const nt = useTieng();
  const { trang, loi, cho, dangNhap } = useSoTu();
  if (!dangNhap) return <Link href="/login" className={s.dongBo} title={tx.dangNhapDongBo}><CloudOff size={15} /><span className={s.anHep}>{tx.chuaDangNhap}</span></Link>;
  if (trang === 'dangTai') return <span className={s.dongBo}><Loader2 size={15} className={s.spin} /><span className={s.anHep}>{tx.dangDongBo}</span></span>;
  if (loi || trang === 'loi') return <span className={s.dongBo} data-loi title={loi && nt === 'vi' ? loi : tx.chuaDongBo}><CloudOff size={15} /><span className={s.anHep}>{cho ? tx.choGui(cho) : tx.chuaDongBo}</span></span>;
  return <span className={s.dongBo} title={tx.daDongBoMo}><Cloud size={15} /><span className={s.anHep}>{tx.daDongBo}</span></span>;
}

// ─── Nghe ─────────────────────────────────────────────────────────────────────────────────────────────────────────

/** `play()` của sách học, nhưng hỏi giọng qua tuyến công khai `/ctlanguage/doc` (khách cũng có giọng máy chủ). */
export function phat(clips: Clip | Clip[], onEnd?: () => void, opt?: Parameters<typeof play>[2]) {
  const ds = (Array.isArray(clips) ? clips : [clips]).map((c) => ({ ...c, congKhai: true }));
  return play(ds, onEnd, opt);
}

let demNghe = 0;
/** Nút loa nhỏ: bấm lần nữa khi đang đọc ⇒ dừng. */
export function NutNghe({ chu, nn, giong, cham, mau, nhan }: { chu: string; nn: NnCTL; giong?: Voice; cham?: boolean; mau?: string; nhan?: string }) {
  const tx = useChu(CHU_LUYEN);
  const [dang, setDang] = useState(false);
  const toi = useRef(0);
  return (
    <button
      type="button"
      className={s.icoBtn}
      style={mau ? ({ '--c': mau } as CSSProperties) : undefined}
      data-on={dang || undefined}
      aria-label={nhan ?? tx.ngheChu(chu)}
      title={nhan ?? tx.nghe}
      onClick={(e) => {
        e.stopPropagation();
        if (dang) { stopAudio(); return; }
        const my = ++demNghe;
        toi.current = my;
        void phat({ text: chu, voice: giong ?? GIONG_MAC_DINH[nn], toc: cham ? 0.7 : undefined }, () => { if (toi.current === my) setDang(false); });
        setDang(true);
      }}
    >
      {dang ? <Square size={12} fill="currentColor" /> : cham ? <Snail size={15} /> : <Volume2 size={15} />}
    </button>
  );
}

// ─── Chữ bấm được (chạm từ ⇒ tra) ─────────────────────────────────────────────────────────────────────────────────

type Manh = { chu: string; laTu: boolean };
export function tach(chu: string, nn: NnCTL): Manh[] {
  const Seg = (Intl as unknown as { Segmenter?: new (l: string, o: { granularity: 'word' }) => { segment: (s: string) => Iterable<{ segment: string; isWordLike?: boolean }> } }).Segmenter;
  if (Seg) {
    try {
      return [...new Seg(nn === 'en' ? 'en' : nn === 'ja' ? 'ja' : 'zh', { granularity: 'word' }).segment(chu)].map((x) => ({ chu: x.segment, laTu: !!x.isWordLike }));
    } catch { /* lùi xuống dưới */ }
  }
  return chu.split(/(\s+|[.,!?;:"“”()…—–]+)/).filter(Boolean).map((x) => ({ chu: x, laTu: /[\p{L}\p{N}]/u.test(x) }));
}

/** Câu tách thành từ bấm được (en theo dấu cách; ja/zh theo `Intl.Segmenter` của trình duyệt). */
export function CauBamDuoc({ chu, nn, onTu, className }: { chu: string; nn: NnCTL; onTu: (tu: string) => void; className?: string }) {
  const ds = useMemo(() => tach(chu, nn), [chu, nn]);
  return (
    <span className={className}>
      {ds.map((m, i) => (m.laTu ? (
        <span
          key={i}
          role="button"
          tabIndex={0}
          className={s.w}
          onClick={() => onTu(m.chu)}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTu(m.chu); } }}
        >{m.chu}</span>
      ) : <span key={i}>{m.chu}</span>))}
    </span>
  );
}

// ─── Tra nhanh + lưu sổ ───────────────────────────────────────────────────────────────────────────────────────────

/** Mục có sẵn trong nội dung (từ vựng của tập / bài) — hiện trước kết quả từ điển. */
export interface MucSan { chu: string; doc?: string | null; nghia: string; vd?: string | null }

/** Dạng gốc thô cho tiếng Anh (went ⇒ thử thêm "go" không làm được; chỉ bỏ đuôi phổ biến để tra ra mục gần nhất). */
function ungVienEn(w: string): string[] {
  const x = w.toLowerCase().replace(/[’']s$/, '');
  const ds = [x];
  if (x.endsWith('ies')) ds.push(`${x.slice(0, -3)}y`);
  if (x.endsWith('es')) ds.push(x.slice(0, -2));
  if (x.endsWith('s')) ds.push(x.slice(0, -1));
  if (x.endsWith('ied')) ds.push(`${x.slice(0, -3)}y`);
  if (x.endsWith('ed')) ds.push(x.slice(0, -2), x.slice(0, -1));
  if (x.endsWith('ing')) ds.push(x.slice(0, -3), `${x.slice(0, -3)}e`);
  return [...new Set(ds)].filter((v) => v.length >= 2);
}

export function TraNhanh({ chu, nn, san, dong, ngoaiTru }: {
  chu: string; nn: NnCTL; san?: MucSan[]; dong: () => void;
  /** Tên nhân vật trong tập — chạm vào ⇒ thẻ "Tên người", không tra nhầm từ điển. */
  ngoaiTru?: Record<string, string>;
}) {
  const tx = useChu(CHU_LUYEN);
  const [kq, setKq] = useState<MucGon[] | null>(null);
  const [loiTra, setLoiTra] = useState(false);
  const tenNguoi = ngoaiTru?.[chu];
  const coSan = useMemo(() => (san ?? []).filter((m) => m.chu.toLowerCase() === chu.toLowerCase()
    || (nn === 'en' ? ungVienEn(chu).includes(m.chu.toLowerCase())
      // ja/zh: bộ tách từ của trình duyệt có thể cắt khác (お|弁当) ⇒ khớp cả khi từ của bài chứa chữ vừa chạm.
      : [...chu].length >= 2 && m.chu.includes(chu))), [san, chu, nn]);

  useEffect(() => {
    if (tenNguoi) return;
    let song = true;
    (async () => {
      try {
        const thu = nn === 'en' ? ungVienEn(chu) : [chu];
        let ra: MucGon[] = [];
        for (const q of thu) {
          const r = await apiTuDien.tra(nn, q, 5);
          const dung = r.filter((m) => m.chu.toLowerCase() === q.toLowerCase());
          if (dung.length) { ra = [...dung, ...r.filter((m) => !dung.includes(m))].slice(0, 4); break; }
          if (!ra.length) ra = r.slice(0, 3);
        }
        if (song) setKq(ra);
      } catch { if (song) setLoiTra(true); }
    })();
    return () => { song = false; };
  }, [chu, nn, tenNguoi]);

  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') dong(); };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [dong]);

  return (
    <div className={s.mo} onClick={dong} role="dialog" aria-modal="true" aria-label={tx.traChu(chu)}>
      <div className={s.moHop} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 24, fontWeight: 900, flex: 1, minWidth: 0 }}>{chu}</span>
          <NutNghe chu={chu} nn={nn} />
          <button type="button" className={s.icoBtn} style={{ '--c': 'var(--lh-ink-3)' } as CSSProperties} onClick={dong} aria-label={tx.dong}><X size={16} /></button>
        </div>
        {tenNguoi ? (
          <p className={s.note} style={{ marginTop: 10 }}>{tx.tenNguoi(tenNguoi)}</p>
        ) : (
          <div style={{ marginTop: 12 }}>
            {coSan.map((m, i) => (
              <div key={`s${i}`} className={s.mucTra}>
                <div><b>{m.chu}</b>{m.doc ? <span className={s.vocabDoc}>{m.doc}</span> : null} <span className={s.chip + ' ' + s.chipNho} style={{ marginLeft: 6 }}>{tx.trongBai}</span></div>
                <div className={s.vocabNghia}>{m.nghia}</div>
                {m.vd ? <div className={s.vocabVd}>{m.vd}</div> : null}
                <NutLuu nn={nn} muc={{ id: idMucSan(nn, m.chu), chu: m.chu, doc: m.doc ?? null, nghiaVi: m.nghia }} />
              </div>
            ))}
            {kq === null && !loiTra ? <p className={s.note}><Loader2 size={14} className={s.spin} style={{ display: 'inline' }} /> {tx.dangTra}</p> : null}
            {loiTra ? <p className={s.note}>{tx.loiTra}</p> : null}
            {kq?.map((m) => (
              <div key={m.id} className={s.mucTra}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
                  <b style={{ fontSize: 17 }}>{m.chu}</b>
                  {m.doc ? <span className={s.vocabDoc}>{m.doc.replace(/[『』]/g, '')}</span> : null}
                  <HanViet am={m.hanViet} />
                </div>
                <div className={s.vocabNghia}>{m.nghiaVi || m.nghiaEn || '—'}</div>
                <NutLuu nn={nn} muc={m} />
              </div>
            ))}
            {kq && !kq.length && !coSan.length ? <p className={s.note}>{tx.tuDienChua}</p> : null}
          </div>
        )}
      </div>
    </div>
  );
}

/** id ÂM ổn định theo chữ cho từ của tập podcast (đúng công thức app `TapPodcastCTL.mucTu`). */
export function idMucSan(_nn: NnCTL, chu: string): number {
  let h = 5381;
  // Swift Int 64 bit: ((h << 5) &+ h &+ v) & 0x3fffffff — tính bằng số thực (không tràn 32 bit như toán tử << của JS).
  for (const c of chu) h = (h * 33 + c.codePointAt(0)!) % 0x40000000;
  return -(h + 1);
}

/** Lưu một từ vào sổ của tài khoản ("Tất cả từ đã lưu" — app tự hiện, ôn lặp được). */
export function NutLuu({ nn, muc, nho }: { nn: NnCTL; muc: MucTuCTL; nho?: boolean }) {
  const tx = useChu(CHU_LUYEN);
  const so = useSoTu();
  const { isPro } = usePro();
  const [bao, setBao] = useState<string | null>(null);
  const co = useMemo(() => [...so.guong.the.values()].some((t) => t.nn === nn && (t.muc.id === muc.id || t.muc.chu === muc.chu)), [so.guong, nn, muc.id, muc.chu]);
  const bam = useCallback(() => {
    if (!so.dangNhap) { setBao(tx.dangNhapLuu); return; }
    if (so.trang !== 'san') { setBao(tx.soDangDb); return; }
    const kq = luuTu(nn, [{ ...muc, thongDung: muc.thongDung ?? true }], { laPro: isPro, soId: null });
    setBao(kq.chan ? tx.soToiDa : tx.daLuuSo);
  }, [so.dangNhap, so.trang, nn, muc, isPro, tx]);
  return (
    <div style={{ marginTop: nho ? 0 : 8 }}>
      <button type="button" className={`${s.chip} ${s.chipNho}`} onClick={bam} disabled={co} data-on={co || undefined}>
        {co ? <><Check size={13} /> {tx.daCoTrongSo}</> : <><BookmarkPlus size={13} /> {tx.luuVaoSo}</>}
      </button>
      {bao && !co ? <span className={s.note} style={{ marginLeft: 8 }}>{bao}</span> : null}
    </div>
  );
}

// ─── Báo nhanh ────────────────────────────────────────────────────────────────────────────────────────────────────

export function useBao() {
  const [bao, setBao] = useState<string | null>(null);
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hien = useCallback((x: string) => {
    setBao(x);
    if (t.current) clearTimeout(t.current);
    t.current = setTimeout(() => setBao(null), 3500);
  }, []);
  const nut = bao ? <div className={s.toast} role="status">{bao}</div> : null;
  return { hien, nut };
}

/** Vòng tiến độ SVG. */
export function Vong({ tien, co = 96, day = 9, mau = '#fff', nen = 'rgba(255,255,255,0.22)', children, className }: {
  tien: number; co?: number; day?: number; mau?: string; nen?: string; children?: ReactNode; className?: string;
}) {
  const r = (co - day) / 2, cv = 2 * Math.PI * r;
  return (
    <div className={className} style={{ position: 'relative', width: co, height: co }}>
      <svg width={co} height={co} style={{ transform: 'rotate(-90deg)' }} aria-hidden>
        <circle cx={co / 2} cy={co / 2} r={r} fill="none" stroke={nen} strokeWidth={day} />
        <circle cx={co / 2} cy={co / 2} r={r} fill="none" stroke={mau} strokeWidth={day} strokeLinecap="round"
          strokeDasharray={cv} strokeDashoffset={cv * (1 - Math.max(0, Math.min(1, tien)))} style={{ transition: 'stroke-dashoffset 0.5s ease' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
    </div>
  );
}
