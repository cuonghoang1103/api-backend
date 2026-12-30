'use client';
/**
 * MỘT LẦN NHẢY RA. Nạp muộn (SanPhanUng.tsx). Con nhỏ ở góc ẩn đi, con lớn nở ra từ đúng chỗ đó, diễn, rắc hạt, nói một câu, rồi thu về. Không nhận chuột (trừ nút tắt tiếng trên bong bóng), không cướp con trỏ,
 * không đẩy bố cục. Người dùng bấm hay gõ tiếp là thu về ngay. Chỗ đứng tránh nút, ô nhập, đáp án; kín chỗ thì diễn cỡ nhỏ tại chỗ, không bong bóng.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Volume2 } from 'lucide-react';
import { CuongMiniRobot } from '../CuongMiniRobot';
import { docNac } from '../mucMay';
import { chonLoiHoc } from '../gan/chuoiHoc';
import type { ThemChuyen } from '../gan/tinhHuong';
import { keuKemCau, ngheTieng } from '../tieng/cauTieng';
import { chonDong, DAI_DONG } from '../gan/khoDien';
import { datTiengTat, useTiengRobot } from '../tieng/useTiengRobot';
import { BANG, DIEM_CAO, dongCua, XONG_NHE, type CauNoi, type Chuyen } from './bang';
import { chonCho, type O } from './cho';
import { taoHat, type Hat } from './hat';
import { PhaoGiay } from './PhaoGiay';
import { useDo } from '../doDoi';
import { usePhuDe } from './usePhuDe';
import LOI from './loi.json';
import css from './phanUng.module.css';

/** câu vừa dùng của từng chuyện: đi hết lượt mới lặp */ const ganCau = new Map<Chuyen, number[]>(); /** nói dài mấy thì cũng về trong chừng này (ms) */ const TOI_DA = 6_400; /** có dòng chỉ dẫn thì đứng đủ lâu để đọc (ms) */ const DOC_KEO = 5_200;
const CHAN = 'a, button, input, textarea, select, label, video, iframe, [contenteditable="true"], [role="button"], [role="option"], [role="radio"], [role="checkbox"], [role="tab"], [role="slider"], .monaco-editor, .cm-editor, [data-cm-tranh]'; const CUA_MINH = '.ai-robot-fab, .cm-cho-nut, [data-cm-lon]';
const giao = (a: O, b: { left: number; top: number; right: number; bottom: number }) => a.x < b.right + 4 && a.x + a.w > b.left - 4 && a.y < b.bottom + 2 && a.y + a.h > b.top - 2;
/** Thanh đáp án dài: khung có chạm vào chữ, dấu tích hay hình bên trong không. Phần trống bên phải thì đứng nhờ được, vì con lớn không nhận bấm. */
function chamRuot(c: Element, o: O): boolean {
  if (c.matches('input, textarea, select, [contenteditable="true"], .cm-editor, .monaco-editor')) return true; for (const x of c.querySelectorAll('svg, img, input, textarea, select, canvas')) if (giao(o, x.getBoundingClientRect())) return true;
  const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); const v = document.createRange(); while (w.nextNode()) { if (!w.currentNode.nodeValue?.trim()) continue; v.selectNodeContents(w.currentNode); for (const r of v.getClientRects()) if (giao(o, r)) return true; } return false;
}
/** Khung này có đè lên thứ bấm được, gõ được không. Dò theo lưới, bỏ qua chính con ở góc. `quaChu`: cho qua đường dẫn chỉ là chữ trơn (hàng "Luyện thêm", chân trang), dùng cho bong bóng khi hết chỗ khác; `dungNho`: cho đứng lên phần trống của thanh đáp án dài. */
function vuong(o: O, quaChu = false, dungNho = false): boolean {
  const ruot = new Map<Element, boolean>();
  const n = Math.max(3, Math.ceil(o.w / 26)); const m = Math.max(3, Math.ceil(o.h / 22)); if (o.x < 0 || o.y < 0 || o.x + o.w > window.innerWidth || o.y + o.h > window.innerHeight) return true;
  for (let i = 0; i <= n; i += 1) for (let j = 0; j <= m; j += 1) for (const e of document.elementsFromPoint(o.x + 2 + ((o.w - 4) * i) / n, o.y + 2 + ((o.h - 4) * j) / m)) { if (e.closest(CUA_MINH)) continue; const c = e.closest(CHAN); if (c) { const r = c.getBoundingClientRect(); /* cả thẻ lớn là một đường dẫn (thẻ khoá học, thẻ bài viết) thì không tính là nút */ const the = c.tagName === 'A' && r.height >= 110 && r.width >= 200; const chu = quaChu && c.tagName === 'A' && r.height < 52 && !c.querySelector('img, button') && /^(?:transparent|rgba\(.*, 0\))$/.test(getComputedStyle(c).backgroundColor); const nho = dungNho && r.width >= 240 && r.height < 130 && !(ruot.get(c) ?? ruot.set(c, chamRuot(c, o)).get(c)); if (!the && !chu && !nho && r.width * r.height < window.innerWidth * window.innerHeight * 0.35) return true; } const nen = getComputedStyle(e); if (nen.position === 'fixed' || nen.backgroundImage !== 'none') break; }
  return false;
}
/** Đè lên khung đang soạn, hay chỗ trang xin chừa ra (dòng lệch trong bảng so). */
const deSoan = (o: O) => [...document.querySelectorAll('textarea, [contenteditable="true"], .cm-editor, .monaco-editor, [data-cm-tranh]')].some((e) => giao(o, e.getBoundingClientRect()));
function oNho(): O { const e = document.querySelector('.ai-robot-fab .cmr-fab .cmr'); const r = e?.getBoundingClientRect(); if (r && r.width > 20 && r.left < window.innerWidth - 20 && r.top < window.innerHeight - 20 && r.top > 0) return { x: r.left, y: r.top, w: r.width, h: r.height }; const c = 66; return { x: window.innerWidth - c - (window.innerWidth < 1024 ? 19 : 31), y: window.innerHeight - c - (window.innerWidth < 1024 ? 80 : 31), w: c, h: c }; }
const HINH = { sao: 'M12 1.6l3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.2l-6.4 3.7 1.6-7.1L1.8 9l7.2-.8z', tim: 'M12 21C5 15.6 2 12 2 8.2A5.2 5.2 0 0 1 12 6a5.2 5.2 0 0 1 10 2.2C22 12 19 15.6 12 21z', not: 'M9.2 3.6 20 1.6v14.2a3.6 3.2 0 1 1-2.4-3V6.3l-6 1.1v11.2a3.6 3.2 0 1 1-2.4-3z' } as const;
const MotHat = ({ h, k }: { h: Hat; k: number }) => { const st = { ['--c' as string]: `${Math.round(h.co * Math.max(0.8, k * 0.62))}px`, ['--x1' as string]: `${h.x1 * k}px`, ['--y1' as string]: `${h.y1 * k}px`, ['--x2' as string]: `${h.x2 * k}px`, ['--y2' as string]: `${h.y2 * k}px`, ['--r' as string]: `${h.xoay}deg`, ['--t' as string]: `${h.tre}s`, ['--d' as string]: `${h.dai}s`, color: h.mau } as React.CSSProperties;
  return h.hinh !== 'khoi' ? <svg viewBox="0 0 24 24" aria-hidden className={css.hat} data-h={h.hinh} style={st}><path d={HINH[h.hinh]} fill="currentColor" /></svg> : <i aria-hidden className={css.hat} data-h={h.hinh} style={st} />; };

export interface LanNhay { lan: number; chuyen: Chuyen; them: ThemChuyen }
export default function PhanUngLon({ nhay, nn, xong }: { nhay: LanNhay; /** tiếng của giao diện: chỉ dùng cho nhãn nút khi phụ đề tắt */ nn: 'vi' | 'en'; xong: () => void }) {
  const { chuyen, them } = nhay; const b = BANG[chuyen]; const [san, datSan] = useState<{ cho: { x: number; y: number; co: number }; nut: O; chat: boolean } | null>(null); const [thu, datThu] = useState(false); const [bong, datBong] = useState<{ duoi: 'day' | 'phai'; st: React.CSSProperties; khongNut?: boolean } | null>(null); const oBong = useRef<HTMLDivElement>(null); const oNut = useRef<HTMLButtonElement>(null); const lucDau = useRef(performance.now()); const xongRef = useRef(xong); xongRef.current = xong;
  const coMu = !!useDo(undefined); const phuDe = usePhuDe(); const { bat: coLoa } = useTiengRobot(); const [vuaTat, datVuaTat] = useState(false); const en = phuDe === 'tat' ? nn === 'en' : phuDe === 'en';
  const vua = useMemo(() => { const n = LOI[chuyen].length; const gan = ganCau.get(chuyen) ?? []; const i = chonLoiHoc(n, gan, Math.random(), chuyen === 'xongBai' && them.diem !== undefined && them.diem < DIEM_CAO ? XONG_NHE : undefined); ganCau.set(chuyen, [...gan, i].slice(-(n - 1)));
    return { i, cau: Math.random() < b.noi ? ([chuyen, i] as CauNoi) : null, dong: chonDong(chuyen, dongCua(chuyen)), nhe: them.diem !== undefined && them.diem < DIEM_CAO }; }, [chuyen, nhay.lan]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => { const nut = oNho(); const man = { w: window.innerWidth, h: window.innerHeight }; const c = chonCho(nut, man, (o) => vuong(o)) ?? chonCho(nut, man, (o) => vuong(o, false, true)); datSan({ nut, chat: !c, cho: c ?? { x: nut.x, y: nut.y, co: Math.round(nut.w) } }); }, []);
  /* câu nói là tiếng Nhật: phụ đề không còn chỗ đứng thì chỉ kêu cảm thán, đừng nói câu người ta không hiểu */ const duocNoi = useRef(false); duocNoi.current = phuDe === 'tat' || !!bong;
  /* con nhỏ nhường chỗ */ useEffect(() => { const f = document.querySelector('.ai-robot-fab'); f?.setAttribute('data-cm-nhuong', ''); return () => { f?.setAttribute('data-cm-nhuong', 've'); window.setTimeout(() => { if (f?.getAttribute('data-cm-nhuong') === 've') f.removeAttribute('data-cm-nhuong'); }, 80); }; }, []);
  /* Kêu: chỗ đã có tiếng riêng thì câu đúng sai thường im hẳn, mốc lớn nói sau khi tiếng kia xong. Đang nói dở thì đứng lại tới khi dứt câu. */
  const dai = useRef(Math.max(1700, Math.min(b.dai, (DAI_DONG[vua.dong] ?? b.dai) - 250), them.keo && phuDe !== 'tat' ? DOC_KEO : 0)); const henVe = useRef<(ms: number) => void>(() => undefined);
  useEffect(() => { const h = them.im && (chuyen === 'dung' || chuyen === 'sai') ? 0 : window.setTimeout(() => keuKemCau(them.im ? null : b.tieng, duocNoi.current ? vua.cau : null, 0), them.im ? 950 : 120);
    const bo = ngheTieng((t) => { if (!t.cau) return; const m = t.mau(); const da = performance.now() - lucDau.current; const het = Math.min(TOI_DA, da + (t.tre + m.data.length / m.nhip) * 1000 + 450); if (het > dai.current) { dai.current = het; henVe.current(het - da); } });
    return () => { bo(); window.clearTimeout(h); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { let h2 = 0; const ve = (e?: Event) => { /* bấm nút tắt tiếng (ở đây hay ở con nhỏ), hay dùng phím Tab đi tới nó, thì đứng lại: im tiếng nhưng chữ còn để đọc */ if (e && ((e.target instanceof Element && (oNut.current?.contains(e.target) || e.target.closest('.cm-loa'))) || (e as KeyboardEvent).key === 'Tab')) return; datThu(true); window.clearTimeout(h); h2 = window.setTimeout(() => xongRef.current(), 220); go(); }; let h = window.setTimeout(() => ve(), dai.current + 460); henVe.current = (ms) => { window.clearTimeout(h); h = window.setTimeout(() => ve(), ms + 460); };
    const DS = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const; const P = { passive: true, capture: true } as const; const go = () => DS.forEach((t) => window.removeEventListener(t, ve, P)); /* chính cú bấm vừa gây ra chuyện này không tính */ const g = window.setTimeout(() => DS.forEach((t) => window.addEventListener(t, ve, P)), 60);
    return () => { window.clearTimeout(h); window.clearTimeout(h2); window.clearTimeout(g); go(); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  /* bong bóng: trên đầu, không thì bên trái; vẫn vướng thì thôi, đã có mặt mũi và tiếng */
  useLayoutEffect(() => { const e = oBong.current; if (!san || (san.chat && !them.keo) || !e) return; const { x, y, co } = san.cho; const w = e.offsetWidth; const h = e.offsetHeight; const W = window.innerWidth;
    const tx = Math.max(8, Math.min(W - 8, x + co) - w); /* đội mũ theo mùa thì chóp mũ cao hơn khung: đừng để bong bóng đè lên */ const ty = y - h - 6 - (coMu ? co * 0.15 : 0); const DAY = [{ x: tx, y: ty }, { x: tx, y: ty - 22 }]; const giua = y + co * 0.3 - h / 2; /* ngang mặt; vướng khung code ngay phía trên thì hạ xuống sát đáy màn hình */ const TRAI = [{ x: x - w - 6, y: giua }, { x: x - w - 6, y: Math.max(giua, window.innerHeight - h - 8) }]; /* phải đứng nhờ lên một dòng đường dẫn thì chữ cho bấm xuyên qua, còn nút tắt tiếng thì không được chặn: ẩn nó */ const nut = oNut.current; const chanNut = (c: { x: number; y: number }, q: boolean) => q && !!nut && vuong({ x: c.x + nut.offsetLeft, y: c.y + nut.offsetTop, w: nut.offsetWidth, h: nut.offsetHeight }); const lenDau = (c: { x: number; y: number }, q: boolean) => datBong({ khongNut: chanNut(c, q), duoi: 'day', st: { left: c.x - x, top: c.y - y, ['--dx' as string]: `${Math.max(16, c.x + w - (x + co * 0.5) - 5)}px` } });
    for (const q of [false, true]) { const c = DAY.find((d) => !vuong({ ...d, w, h }, q, q)); if (c) { lenDau(c, q); return; } const trai = TRAI.find((d) => d.x > 8 && !vuong({ ...d, w, h }, q, q)); if (trai) { datBong({ khongNut: chanNut(trai, q), duoi: 'phai', st: { left: trai.x - x, top: trai.y - y } }); return; } } /* trên đầu là khung đang soạn mà bên trái không đè chữ nào thì sang trái */ const ne = them.keo && phuDe !== 'tat' && deSoan({ x: tx, y: Math.max(8, ty), w, h }) ? TRAI.find((d) => d.x > 8 && !deSoan({ ...d, w, h })) : undefined; if (ne) { datBong({ khongNut: true, duoi: 'phai', st: { left: ne.x - x, top: ne.y - y } }); return; }
    /* có lời dẫn thì phải đọc được: đứng ngay trên đầu, bấm xuyên qua, chạm hay cuộn là thu về */ datBong(them.keo && phuDe !== 'tat' ? { khongNut: true, duoi: 'day', st: { left: tx - x, top: Math.max(8, ty) - y, ['--dx' as string]: `${Math.max(16, tx + w - (x + co * 0.5) - 5)}px` } } : null); }, [san, vuaTat, phuDe]); // eslint-disable-line react-hooks/exhaustive-deps
  const phao = (b.hat === 'phao' || b.hat === 'phaoLon') && !vua.nhe; const thua = [1, 0.8, 0.55, 0.35][docNac()]; const hat = useMemo(() => (phao ? [] : taoHat(vua.nhe && b.hat !== 'timNhe' ? 'sao' : b.hat === 'khoi' && vua.dong !== 'caCao' ? null : b.hat, nhay.lan * 37 + 11, thua)), [b.hat, nhay.lan, vua.nhe, phao, thua]);
  const tatTieng = () => { datTiengTat(true); datVuaTat(true); const da = performance.now() - lucDau.current; dai.current = da + 3400; henVe.current(3400); }; const chuNoi = vuaTat ? (en ? 'Muted. Turn it back on in Settings, CuongMini.' : 'Mình im rồi. Bật lại ở Cài đặt, mục CuongMini.') : phuDe === 'tat' ? '' : LOI[chuyen][vua.i][en ? 1 : 0]; /* phụ đề tắt là không hiện chữ nào, kể cả lời dẫn */ const keo = vuaTat || phuDe === 'tat' ? '' : them.keo?.[en ? 1 : 0] ?? ''; const coNut = coLoa && !vuaTat; const nhanNut = en ? 'Mute CuongMini' : 'Tắt tiếng CuongMini';
  if (!san) return null; const { cho, nut, chat } = san; const k = Math.max(cho.co, 84) / 100;
  return createPortal(
    <div className={css.lop} data-cm-lon data-chuyen={chuyen} data-thu={thu || undefined}>
      <div className={css.cho} style={{ left: cho.x, top: cho.y, width: cho.co, height: cho.co, ['--co' as string]: cho.co, ['--s0' as string]: chat ? 1 : nut.w / cho.co, ['--gx' as string]: `${nut.x + nut.w / 2 - cho.x}px`, ['--gy' as string]: `${nut.y + nut.h - cho.y}px` } as React.CSSProperties}>
        {b.hat && <span aria-hidden className={css.quang} data-nhe={b.hat === 'timNhe' || undefined} />}
        <div className={css.than} aria-hidden><div className={css.dem}><CuongMiniRobot size={cho.co} dongTacEp={vua.dong} viecEp={b.cu} /></div></div>
        {phao && <PhaoGiay co={Math.max(cho.co, 90)} lon={b.hat === 'phaoLon'} goc={nhay.lan * 37 + 11} giam={thua} tre={280} />}
        {hat.map((h, i) => <MotHat key={i} h={h} k={k} />)}
        {b.huy && !chat && <span className={css.huy} aria-hidden><svg viewBox="0 0 24 24"><path d={HINH.sao} fill="#ff9d1c" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" /></svg><b>{b.huy}</b></span>}
        {(!chat || keo) && (chuNoi || coNut) && <div ref={oBong} className={css.bong} data-duoi={bong?.duoi ?? 'day'} data-tron={!chuNoi || undefined} style={{ maxWidth: Math.min(340, window.innerWidth - 24), ...(bong?.st ?? { visibility: 'hidden' }) }}>
          {chuNoi && <span role={vuaTat ? 'status' : undefined} aria-hidden={vuaTat ? undefined : true}>{chuNoi}{keo && <em className={css.keo}>{keo}</em>}</span>}
          {coNut && <button ref={oNut} type="button" className={css.nutIm} data-im style={bong?.khongNut ? { visibility: 'hidden' } : undefined} onMouseDown={(e) => e.preventDefault()} onClick={tatTieng} aria-label={nhanNut} title={nhanNut}><Volume2 size={16} aria-hidden /></button>}
        </div>}
      </div>
    </div>, document.body);
}
