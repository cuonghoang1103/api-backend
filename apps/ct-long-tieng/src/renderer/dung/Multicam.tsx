/**
 * MULTICAM (J1) trên khung xem:
 *   • `MulticamXem` — mỗi góc 2..4 MỘT <video> (proxy nếu có) chạy theo đầu phát, luôn sẵn đúng giờ; đoạn nào dùng góc
 *     nào lấy từ `videoPhuMulticam` — đúng danh sách bản xuất dùng ⇒ xem trước = bản xuất. Không tạo <video> theo từng đoạn
 *     (60 điểm chuyển vẫn chỉ 3 bộ giải mã), đổi góc = đổi độ mờ, không tua, không giật.
 *   • `LuoiGoc` — lưới 2×2 các góc cạnh khung xem (vẽ canvas từ chính các <video> trên, không giải mã thêm), bấm ô hoặc phím
 *     1–4: đang PHÁT ⇒ cắt sang góc đó tại đầu phát (không dừng; cả lượt phát gộp MỘT bước ⌘Z nhờ khoá `luot:`); đang DỪNG
 *     ⇒ đổi góc của cả đoạn đang đứng.
 * Tiếng không bao giờ lấy từ các <video> này (luôn tắt) — tiếng chính chạy theo rãnh chính / tiếng thay.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { hetVideoPhu, type DuAn } from '../../shared/duAn';
import { TIEN_TO_LUOT, type KetQuaLenh, type Lenh } from '../../shared/lenh';
import { doanMulticam, nguonGoc1Tai, videoPhuMulticam } from '../../shared/multicam';
import { DAN_PHAT } from '../../shared/bamAm';
import { apBam, datSan } from './amXemTruoc';
import { kieuVuaGocXem } from './xemHieuUng';

/** Màu nhận diện từng góc (token sẵn có). */
export const MAU_GOC = ['var(--clip-video)', 'var(--clip-phu)', 'var(--clip-chu)', 'var(--clip-hinh)'];

type KieuVuaGoc = ReturnType<typeof kieuVuaGocXem>;

function GocVideo({ k, src, muon, hien, dangPhat, toc, vua, t }: { k: number; src: string; muon: number | null; hien: boolean; dangPhat: boolean; toc: number; vua: KieuVuaGoc; t: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  const nen = useRef<HTMLCanvasElement>(null);
  // MCVUA — "giống góc 1" + nền mờ: vẽ khung hiện tại của chính góc này phóng đầy + mờ (như nền mờ của góc 1 trong TrinhDung).
  useEffect(() => {
    const cv = nen.current;
    const v = ref.current;
    if (!vua.nenMo || !hien || !cv || !v || !v.videoWidth) return;
    const W = Math.max(2, Math.round(cv.clientWidth / 2));
    const H = Math.max(2, Math.round(cv.clientHeight / 2));
    cv.width = W;
    cv.height = H;
    const c = cv.getContext('2d');
    if (!c) return;
    const s = Math.max(W / v.videoWidth, H / v.videoHeight);
    c.filter = 'blur(10px) brightness(0.9)';
    c.drawImage(v, (W - v.videoWidth * s) / 2, (H - v.videoHeight * s) / 2, v.videoWidth * s, v.videoHeight * s);
  }, [vua.nenMo, hien, t]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (muon === null || muon < 0) { if (!el.paused) el.pause(); return; }
    if (!dangPhat) { datSan(el, muon); return; }
    if (el.paused) {
      const dau = muon + DAN_PHAT;
      if (Math.abs(el.currentTime - dau) > 0.03) el.currentTime = dau;
      el.playbackRate = toc;
      void el.play().catch(() => undefined);
    } else apBam(el, muon, toc, 0, hien);
  }, [muon, dangPhat, hien, toc]);
  return (
    <>
      {vua.nenMo && <canvas ref={nen} data-mc-nen={k} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: hien ? 1 : 0, pointerEvents: 'none' }} />}
      <video ref={ref} data-mc={k} src={src} muted playsInline preload="auto"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: vua.objectFit, objectPosition: vua.objectPosition, opacity: hien ? 1 : 0, pointerEvents: 'none' }} />
    </>
  );
}

export function MulticamXem({ duAn, srcCua, t, dangPhat }: { duAn: DuAn; srcCua: (n: string) => string | null; t: number; dangPhat: boolean }) {
  const m = duAn.multicam;
  const doan = useMemo(() => videoPhuMulticam(duAn), [duAn.chuoi, duAn.multicam]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!m) return null;
  const vua = kieuVuaGocXem(duAn);
  const hien = doan.find((v) => v.batDau <= t + 1e-6 && t < hetVideoPhu(v) - 1e-6) ?? null;
  const s = nguonGoc1Tai(duAn, t);
  return (
    <>
      {m.goc.slice(1).map((g, j) => {
        const src = srcCua(g.nguon);
        if (!src) return null;
        const laHien = hien?.nguon === g.nguon;
        const muon = laHien && hien ? hien.a + (t - hien.batDau) : s === null ? null : g.lech + g.toc * s;
        return <GocVideo key={g.nguon} k={j + 2} src={src} muon={muon !== null && g.dai !== undefined && muon > g.dai ? null : muon} hien={laHien} dangPhat={dangPhat} toc={g.toc} vua={vua} t={t} />;
      })}
    </>
  );
}

const KHOA_LUOI = 'ctlt-mc-luoi';

export function LuoiGoc({ duAn, video, t, dangPhat, thucHien, tenNguon }: {
  duAn: DuAn;
  video: React.RefObject<HTMLVideoElement>;
  t: number;
  dangPhat: boolean;
  thucHien: (lenh: Lenh, khoaGop?: string | null) => KetQuaLenh;
  tenNguon: (n: string) => string;
}) {
  const m = duAn.multicam;
  const [mo, datMo] = useState(() => localStorage.getItem(KHOA_LUOI) !== '0');
  const cv = useRef<Array<HTMLCanvasElement | null>>([]);
  const doan = useMemo(() => doanMulticam(duAn), [duAn.chuoi, duAn.multicam]); // eslint-disable-line react-hooks/exhaustive-deps
  const gocHien = doan.find((x) => x.T0 <= t + 1e-6 && t < x.T1 - 1e-6)?.goc ?? null;
  // Khoá gộp cho cả lượt phát: mỗi lần bấm phát là một lượt mới ⇒ mọi lần chuyển góc trong lượt = MỘT bước ⌘Z.
  const luot = useRef<string>('');
  useEffect(() => { if (dangPhat) luot.current = `${TIEN_TO_LUOT}mc-phat-${Date.now()}`; }, [dangPhat]);
  const S = useRef({ t, dangPhat, thucHien });
  S.current = { t, dangPhat, thucHien };

  const chon = (g: number) => {
    const s = S.current;
    if (s.dangPhat) s.thucHien({ loai: 'chuyenGoc', t: s.t, goc: g }, luot.current);
    else s.thucHien({ loai: 'chuyenGoc', t: s.t, goc: g, caDoan: true });
  };
  const chonRef = useRef(chon);
  chonRef.current = chon;
  const soGoc = m?.goc.length ?? 0;
  useEffect(() => {
    if (!soGoc) return undefined;
    const phim = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement || el.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (document.querySelector('.nen-hop')) return; // đang mở hộp thoại
      const g = Number(e.key);
      if (!(g >= 1 && g <= soGoc)) return;
      e.preventDefault();
      chonRef.current(g);
    };
    window.addEventListener('keydown', phim);
    return () => window.removeEventListener('keydown', phim);
  }, [soGoc]);

  // Vẽ ô lưới từ các <video> đang chạy (góc 1 = <video> của rãnh chính) ~15 khung/giây, bỏ qua khi khung không đổi.
  useEffect(() => {
    if (!mo || !soGoc) return undefined;
    let h = 0;
    let truoc = 0;
    const daVe: number[] = [];
    const ve = (now: number) => {
      h = requestAnimationFrame(ve);
      if (now - truoc < 66) return;
      truoc = now;
      for (let k = 1; k <= soGoc; k += 1) {
        const c = cv.current[k - 1];
        if (!c) continue;
        const el = k === 1 ? video.current : document.querySelector<HTMLVideoElement>(`.khung-ra video[data-mc="${k}"]`);
        const g = c.getContext('2d');
        if (!g) continue;
        if (!el || el.readyState < 2 || !el.videoWidth) { if (daVe[k] !== -1) { g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); daVe[k] = -1; } continue; }
        if (daVe[k] === el.currentTime) continue;
        daVe[k] = el.currentTime;
        const s = Math.min(c.width / el.videoWidth, c.height / el.videoHeight);
        const w = el.videoWidth * s;
        const hh = el.videoHeight * s;
        g.fillStyle = '#000';
        g.fillRect(0, 0, c.width, c.height);
        g.drawImage(el, (c.width - w) / 2, (c.height - hh) / 2, w, hh);
      }
    };
    h = requestAnimationFrame(ve);
    return () => cancelAnimationFrame(h);
  }, [mo, soGoc, video]);

  if (!m) return null;
  const doiMo = () => { const v = !mo; datMo(v); localStorage.setItem(KHOA_LUOI, v ? '1' : '0'); };
  return (
    <div className="luoi-goc" aria-label="Lưới góc máy"
      style={{ position: 'absolute', top: 8, right: 8, zIndex: 3, background: 'color-mix(in srgb, var(--mat) 88%, transparent)', boxShadow: 'var(--bong-noi)', borderRadius: 6, padding: 6, display: 'grid', gap: 4 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <b style={{ fontSize: 'var(--co-11)' }}>Multicam</b>
        <span className="goi-y" style={{ fontSize: 'var(--co-10)' }}>{dangPhat ? 'phím 1–' : 'phím 1–'}{soGoc}{dangPhat ? ' cắt góc' : ' đổi góc đoạn'}</span>
        <span className="gian" />
        <button className="nut trong nho" onClick={doiMo} data-goi-y={mo ? 'Ẩn lưới góc' : 'Hiện lưới góc'}>{mo ? 'Ẩn' : 'Lưới'}</button>
      </div>
      {mo && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 120px)', gap: 4 }}>
          {m.goc.map((g, i) => (
            <button key={g.nguon || '__chinh'} type="button" onClick={() => chon(i + 1)} aria-pressed={gocHien === i + 1}
              data-goi-y={`Góc ${i + 1}: ${tenNguon(g.nguon)}${g.tinCay !== undefined ? ` · đồng bộ tin cậy ${Math.round(g.tinCay * 100)} %` : ''} — phím ${i + 1}`}
              style={{ position: 'relative', padding: 0, width: 120, height: 68, background: '#000', cursor: 'pointer', borderRadius: 3,
                border: `2px solid ${gocHien === i + 1 ? 'var(--nhan)' : 'var(--vien-nhat)'}` }}>
              <canvas ref={(el) => { cv.current[i] = el; }} width={236} height={132} style={{ width: '100%', height: '100%', display: 'block' }} />
              <span className="so" style={{ position: 'absolute', left: 3, top: 3, minWidth: 16, padding: '0 4px', borderRadius: 3, fontSize: 'var(--co-10)', color: '#fff', background: MAU_GOC[i] }}>{i + 1}</span>
              <span style={{ position: 'absolute', left: 3, right: 3, bottom: 2, fontSize: 'var(--co-10)', color: '#fff', textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textShadow: '0 1px 2px #000' }}>{tenNguon(g.nguon)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
