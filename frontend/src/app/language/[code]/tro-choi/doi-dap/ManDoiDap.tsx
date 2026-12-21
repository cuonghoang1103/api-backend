'use client';

/**
 * 💬 GẤU ĐỐI ĐÁP — trò MỚI (29/11/2026, iOS dựng native theo docs/ctl-parity.md). Bạn Thỏ ngồi quán trà nói một câu (có giọng)
 * → vài giây để chạm bong bóng đáp đúng. Đề là câu trắc nghiệm ĐÃ SOẠN + ĐÃ SOÁT (Dekiru Bài 1–10 · thư viện ngữ pháp) —
 * không tự sinh mồi nhử, nên không có câu "hai đáp án đều đúng".
 *
 * Giờ mỗi câu: 6 s + 0,09 s × số ký tự các lựa chọn (đọc 4 câu cần thời gian), kẹp 7–14 s, +1,5 s nếu có giọng đọc;
 * vượt chặng nhân (1 − 0,07·(chặng − 1)) ≥ 0,6. Điểm: 10 + combo×2 (trần +10) + 5 nếu đáp khi còn > 50% giờ ⇒ ≤ 25
 * (`GAME_CTL['doi-dap'].diemMoiCau` = 30 chừa +5 cho bậc NÓI câu đáp — chưa dựng).
 * Vượt chặng: 3 tim, mỗi chặng 5 câu, cứ 3 chặng hồi 1 tim (không thưởng điểm chặng — `thuongChang` 0).
 * Sai / hết giờ ⇒ hiện câu đúng + "vì sao", đọc câu đúng; câu đó quay lại sau 3 câu và về hộp 1 của sổ nhớ.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import Gau, { type TamTrangGau } from '../Gau';
import { ChuNhat, imTieng, noiChu, tieng } from '../Chung';
import { SinhSo, boFuri, docSoNho, ghiTraLoi, maVanMoi, xepTheoSoNho, TEN_HOP, type CauDoiDap, type CauSai, type NnGame } from '../khung';
import type { ManProps } from '../TrangGame';
import s from './doidap.module.css';

const CAU_MOI_CHANG = 5;
const TEN_BAN: Record<NnGame, string> = { ja: 'Usagi-san', zh: '小兔 Xiǎotù', en: 'Bunny' };
const CHO_TRONG = /_{2,}|＿+|（\s*）|\(\s*\)/;

/** Thỏ — bạn trò chuyện (SVG thuần, cùng nét với Gấu). */
export function Tho({ size = 110, noi = false, buon = false }: { size?: number; noi?: boolean; buon?: boolean }) {
  return (
    <svg viewBox="0 0 120 130" width={size} height={size * 1.08} className={`${s.tho} ${noi ? s.thoNoi : ''}`} aria-hidden>
      <ellipse cx="42" cy="30" rx="11" ry="30" fill="#f4eee8" stroke="#d9cfc4" strokeWidth="2" transform="rotate(-10 42 30)" />
      <ellipse cx="42" cy="32" rx="5" ry="20" fill="#ffb8c4" transform="rotate(-10 42 32)" />
      <ellipse cx="80" cy="30" rx="11" ry="30" fill="#f4eee8" stroke="#d9cfc4" strokeWidth="2" transform="rotate(12 80 30)" />
      <ellipse cx="80" cy="32" rx="5" ry="20" fill="#ffb8c4" transform="rotate(12 80 32)" />
      <ellipse cx="60" cy="112" rx="30" ry="18" fill="#2bb38a" />
      <path d="M44 100 L60 112 L76 100" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="60" cy="74" rx="36" ry="32" fill="#f8f3ee" stroke="#e3d8cc" strokeWidth="2" />
      <circle cx="38" cy="82" r="6" fill="#ff9fb0" opacity="0.55" /><circle cx="82" cy="82" r="6" fill="#ff9fb0" opacity="0.55" />
      {buon
        ? <g fill="none" stroke="#3a2a22" strokeWidth="3" strokeLinecap="round"><path d="M44 70 q5 4 10 0" /><path d="M66 70 q5 4 10 0" /></g>
        : <g className={s.thoMat}><circle cx="49" cy="70" r="4.4" fill="#3a2a22" /><circle cx="71" cy="70" r="4.4" fill="#3a2a22" /><circle cx="50.4" cy="68.6" r="1.4" fill="#fff" /><circle cx="72.4" cy="68.6" r="1.4" fill="#fff" /></g>}
      <path d="M57 79 L63 79 L60 83 Z" fill="#ff8a9c" />
      {noi ? <ellipse cx="60" cy="89" rx="5" ry="4" fill="#7a2d2d" /> : <path d="M54 87 q6 5 12 0" fill="none" stroke="#3a2a22" strokeWidth="2.4" strokeLinecap="round" />}
    </svg>
  );
}

/** Cảnh quán trà (sảnh + màn chơi). */
function CanhQuan({ children, sanh }: { children?: React.ReactNode; sanh?: boolean }) {
  return (
    <div className={`${s.canh} ${sanh ? s.canhSanh : ''}`}>
      <div className={s.cuaSo} aria-hidden><i className={s.trang} /><i className={s.may} /><i className={s.may2} /></div>
      <div className={s.ke} aria-hidden><i /><i /><i /></div>
      <div className={s.den} aria-hidden />
      {children}
      <div className={s.ban} aria-hidden><i className={s.coc} /><i className={`${s.coc} ${s.coc2}`} /></div>
    </div>
  );
}

/** Mục 82: lời thoại minh hoạ theo ĐÚNG ngôn ngữ của trang (trang tiếng Anh từng hiện câu tiếng Nhật). */
const LOI_SANH: Record<string, [string, string]> = {
  ja: ['お元気ですか。', 'はい、元気です！'],
  en: ['How are you?', "I'm fine, thanks!"],
  zh: ['你好吗？', '我很好！'],
};
export function CanhDoiDapXemThu({ nn }: { nn?: string } = {}) {
  const params = useParams<{ code?: string }>();
  const ma = nn ?? (params?.code === 'ja' || params?.code === 'zh' ? params.code : params?.code === 'en' ? 'en' : 'ja');
  const [hoi, dap] = LOI_SANH[ma] ?? LOI_SANH.ja!;
  return (
    <CanhQuan sanh>
      <div className={s.thoSanh}><Tho size={100} noi /></div>
      <div className={s.bongSanh} lang={ma}>{hoi}</div>
      <div className={s.gauSanh}><Gau tamTrang="vui" size={100} /></div>
      <div className={`${s.bongSanh} ${s.bongSanh2}`} lang={ma}>{dap}</div>
    </CanhQuan>
  );
}

type Cau = { so: number; cau: CauDoiDap; thuTu: number[]; lanHai: boolean; hop: number; tong: number };

export default function ManDoiDap({ nn, luaChon, de: deGoc, onXong, onThoat }: ManProps) {
  const de = deGoc as CauDoiDap[];
  const tinhGio = luaChon.cheDo !== 'vuot-chang';
  const R = useRef<{
    rng: SinhSo; hang: CauDoiDap[]; viTri: number; lanSai: Map<string, number>; so: number; diem: number; combo: number; comboMax: number;
    dung: number; sai: number; cauSai: CauSai[]; batDau: number; batDauCau: number; maVan: string; xong: boolean; hen: number;
    tim: number; chang: number; trongChang: number; changQua: number; conGio: number; dung_gio: boolean;
  } | null>(null);
  const [cau, setCau] = useState<Cau | null>(null);
  const [chon, setChon] = useState<number | null>(null);
  const [hetGio, setHetGio] = useState(false);
  const [hud, setHud] = useState({ diem: 0, combo: 0, giay: 60, tim: 3, chang: 1, trong: 0 });
  const [gau, setGau] = useState<TamTrangGau>('cho');
  const [thoNoi, setThoNoi] = useState(false);
  const [qua, setQua] = useState<number | null>(null);
  const [cong, setCong] = useState<{ id: number; chu: string } | null>(null);
  const vongRef = useRef<SVGCircleElement>(null);
  const xongRef = useRef(onXong); xongRef.current = onXong;
  /**
   * Mục 82 (21/12/2026): "Thong thả" — chỉ ở Vượt chặng: tắt đồng hồ từng câu, không thưởng nhanh, câu đúng cũng chờ
   * người học bấm Tiếp (đủ thời gian đọc, nghe, nói theo). Nhớ trên trình duyệt này.
   */
  const [thongTha, setThongTha] = useState(false);
  const thongThaRef = useRef(false);
  useEffect(() => { try { const v = localStorage.getItem('tro-choi:thong-tha') === '1'; setThongTha(v); thongThaRef.current = v; } catch { /* bỏ qua */ } }, []);
  const doiThongTha = () => {
    const v = !thongTha;
    setThongTha(v); thongThaRef.current = v;
    try { localStorage.setItem('tro-choi:thong-tha', v ? '1' : '0'); } catch { /* bỏ qua */ }
    const r = R.current;
    if (r && !v) { r.batDauCau = performance.now(); r.conGio = 1; } // tắt thong thả giữa câu ⇒ đồng hồ chạy lại từ đầu
  };
  const coThongTha = !tinhGio && thongTha;

  const docDe = useCallback((c: CauDoiDap) => {
    if (!c.noi) return;
    setThoNoi(true);
    noiChu(c.noi, () => setThoNoi(false));
  }, []);
  /** Câu đúng để đọc lại: điền vào chỗ trống nếu đề có chỗ trống; câu đáp tiếng Việt thì không đọc. */
  const docDung = useCallback((c: CauDoiDap) => {
    const dung = c.lc[c.da]!;
    const viet = /[À-ỹ]/.test(boFuri(dung)) || (nn !== 'en' && /[a-z]{3,}/i.test(boFuri(dung)));
    if (viet) return;
    noiChu(CHO_TRONG.test(c.de) && !c.hd ? boFuri(c.de).replace(/^.*?[:：]\s*/, '').replace(CHO_TRONG, boFuri(dung)) : dung);
  }, [nn]);

  const ket = useCallback((ly: string) => {
    const r = R.current; if (!r || r.xong) return;
    r.xong = true; window.clearTimeout(r.hen); imTieng();
    xongRef.current({
      game: 'doi-dap', nn, cheDo: luaChon.cheDo, diem: r.diem, dung: r.dung, sai: r.sai, chang: tinhGio ? 0 : r.changQua,
      thoiGianMs: Math.min(tinhGio ? 60_000 : 3 * 3600_000, performance.now() - r.batDau), comboMax: r.comboMax, tuSai: [], tuDung: [],
      cauSai: r.cauSai, maVan: r.maVan, ly,
    });
  }, [luaChon.cheDo, nn, tinhGio]);

  const cauKe = useCallback(() => {
    const r = R.current; if (!r || r.xong) return;
    if (!tinhGio && r.tim <= 0) { ket('Hết tim rồi!'); return; }
    if (!tinhGio && r.trongChang >= CAU_MOI_CHANG) {
      r.changQua = r.chang; r.chang += 1; r.trongChang = 0;
      if (r.changQua % 3 === 0) r.tim = Math.min(3, r.tim + 1);
      tieng.qua(); setGau('wow'); setQua(r.changQua);
      setHud((h) => ({ ...h, chang: r.chang, trong: 0, tim: r.tim }));
      r.hen = window.setTimeout(() => { setQua(null); cauKe(); }, 1500);
      return;
    }
    if (r.viTri >= r.hang.length) { r.hang = r.hang.concat(xepTheoSoNho(de, docSoNho(nn), r.rng)); }
    const c = r.hang[r.viTri++]!;
    const lanHai = (r.lanSai.get(c.k) ?? 0) > 0;
    const kyTu = c.lc.reduce((a, x) => a + boFuri(x).length, 0);
    const heSo = tinhGio ? 1 : Math.max(0.6, 1 - 0.07 * (r.chang - 1));
    const tong = (Math.min(14, Math.max(7, 6 + 0.09 * kyTu)) * heSo + (c.noi ? 1.5 : 0)) * 1000;
    r.so += 1; r.conGio = 1; r.dung_gio = false;
    setChon(null); setHetGio(false); setGau('cho');
    setCau({ so: r.so, cau: c, thuTu: r.rng.xao(c.lc.map((_, i) => i)), lanHai, hop: docSoNho(nn)[c.k]?.h ?? 0, tong });
    r.batDauCau = performance.now();
    docDe(c);
  }, [de, docDe, ket, nn, tinhGio]);

  useEffect(() => {
    const rng = new SinhSo(SinhSo.seedMoi());
    R.current = {
      rng, hang: xepTheoSoNho(de, docSoNho(nn), rng), viTri: 0, lanSai: new Map(), so: 0, diem: 0, combo: 0, comboMax: 0, dung: 0, sai: 0, cauSai: [],
      batDau: performance.now(), batDauCau: 0, maVan: maVanMoi(), xong: false, hen: 0, tim: 3, chang: 1, trongChang: 0, changQua: 0, conGio: 1, dung_gio: false,
    };
    const t = window.setTimeout(cauKe, 450);
    return () => { window.clearTimeout(t); if (R.current) { window.clearTimeout(R.current.hen); R.current.xong = true; } imTieng(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const traLoi = useCallback((i: number | null) => {
    const r = R.current;
    if (!r || r.xong || !cau || chon !== null || r.dung_gio) return;
    r.dung_gio = true;
    const c = cau.cau;
    const dung = i === c.da;
    setChon(i ?? -1);
    if (i === null) setHetGio(true);
    if (dung) {
      const nhanh = !thongThaRef.current && r.conGio > 0.5;
      const diem = 10 + Math.min(10, r.combo * 2) + (nhanh ? 5 : 0);
      r.combo += 1; r.comboMax = Math.max(r.comboMax, r.combo); r.diem += diem; r.dung += 1; r.trongChang += 1;
      if (!cau.lanHai) ghiTraLoi(nn, c.k, true);
      tieng.dung(r.combo); setGau(r.combo >= 5 ? 'wow' : 'vui');
      setCong({ id: cau.so, chu: `+${diem}${nhanh ? ' ⚡' : ''}` });
      docDung(c);
      if (tinhGio || !thongThaRef.current) r.hen = window.setTimeout(cauKe, tinhGio ? 1100 : 1600);
    } else {
      r.combo = 0; r.sai += 1;
      if (!tinhGio) { r.tim -= 1; r.trongChang += 1; }
      r.cauSai.push({ k: c.k, de: c.de, dapAn: c.lc[c.da]!, gt: c.gt, noi: c.noi });
      ghiTraLoi(nn, c.k, false);
      const lan = (r.lanSai.get(c.k) ?? 0) + 1;
      r.lanSai.set(c.k, lan);
      if (lan <= 2) r.hang.splice(Math.min(r.hang.length, r.viTri + 3), 0, c);
      tieng.sai(); setGau('buon');
      docDung(c);
      if (tinhGio) r.hen = window.setTimeout(cauKe, 2400);
    }
    setHud((h) => ({ ...h, diem: r.diem, combo: r.combo, tim: r.tim, trong: r.trongChang }));
  }, [cau, cauKe, chon, docDung, nn, tinhGio]);

  // Đồng hồ: vòng giờ của câu + giây còn lại của ván 60 giây.
  useEffect(() => {
    let raf = 0;
    const chay = () => {
      raf = requestAnimationFrame(chay);
      const r = R.current; if (!r || r.xong) return;
      if (tinhGio) {
        const con = Math.max(0, 60 - (performance.now() - r.batDau) / 1000);
        setHud((h) => (h.giay === Math.ceil(con) ? h : { ...h, giay: Math.ceil(con) }));
        if (con <= 0) { ket('Hết giờ!'); return; }
      }
      if (!cau || r.dung_gio) return;
      if (!tinhGio && thongThaRef.current) { r.batDauCau = performance.now(); return; } // thong thả: đồng hồ câu đứng yên
      r.conGio = Math.max(0, 1 - (performance.now() - r.batDauCau) / cau.tong);
      const v = vongRef.current;
      if (v) { v.style.strokeDashoffset = String(((1 - r.conGio) * 100).toFixed(2)); v.dataset.gap = r.conGio < 0.3 ? '1' : '0'; }
      if (r.conGio <= 0) traLoi(null);
    };
    raf = requestAnimationFrame(chay);
    return () => cancelAnimationFrame(raf);
  }, [cau, ket, tinhGio, traLoi]);

  // Bàn phím: 1–4 chọn, phím cách nghe lại, Enter tiếp.
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (!cau) return;
      if (e.key >= '1' && e.key <= '4') { const i = cau.thuTu[Number(e.key) - 1]; if (i !== undefined) traLoi(i); }
      else if (e.key === ' ') { e.preventDefault(); if (chon === null) docDe(cau.cau); else docDung(cau.cau); }
      else if (e.key === 'Enter' && chon !== null && !tinhGio && (chon !== cau.cau.da || thongThaRef.current)) cauKe();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [cau, cauKe, chon, docDe, docDung, tinhGio, traLoi]);

  const daDap = chon !== null;
  const dapDung = daDap && chon === cau?.cau.da;
  const deHien = useMemo(() => (cau ? cau.cau.de.replace(/\*\*/g, '') : ''), [cau]);

  return (
    <CanhQuan>
      <div className={s.hud}>
        <button type="button" className={s.hudNut} onClick={onThoat} aria-label="Thoát về sảnh">✕</button>
        <div className={s.hudO}><small>Điểm</small><b>{hud.diem}</b></div>
        {hud.combo >= 2 && <div className={`${s.hudO} ${s.hudCombo}`} key={hud.combo}><small>Combo</small><b>×{hud.combo}</b></div>}
        <div className={s.hudGian} />
        {tinhGio
          ? <div className={`${s.hudO} ${hud.giay <= 10 ? s.hudGap : ''}`}><small>Còn</small><b>{hud.giay}s</b></div>
          : (
            <>
              <button type="button" className={s.hudNut} style={{ width: 'auto', padding: '0 10px', fontSize: 13 }} onClick={doiThongTha} aria-pressed={thongTha}
                title={thongTha ? 'Đang thong thả: không đếm giờ từng câu, bấm Tiếp để sang câu' : 'Bật thong thả: tắt đồng hồ từng câu'}>
                {thongTha ? '🐢 Thong thả: bật' : '⏱ Có giờ'}
              </button>
              <div className={s.hudO}><small>Chặng {hud.chang}</small><div className={s.thanhChang}><i style={{ width: `${(hud.trong / CAU_MOI_CHANG) * 100}%` }} /></div></div>
              <div className={s.hudO} aria-label={`${hud.tim} tim`}><small>Tim</small><b className={s.tim}>{[1, 2, 3].map((i) => <span key={i} data-con={i <= hud.tim ? '1' : '0'}>♥</span>)}</b></div>
            </>
          )}
      </div>

      {cau && (
        <div className={s.san} key={cau.so}>
          <div className={s.hoi}>
            <div className={s.thoCho}>
              <Tho size={96} noi={thoNoi} buon={daDap && !dapDung} />
              <span className={s.ten}>{TEN_BAN[nn]}</span>
            </div>
            <div className={s.bong} data-hd={cau.cau.hd ? '1' : '0'}>
              <div className={s.bongDau}>
                <span className={s.nhom}>{cau.cau.hd ? 'Hỏi – đáp' : cau.cau.nhom || 'Ngữ pháp'}</span>
                <span className={s.hopNhan}>{cau.lanHai ? 'Gặp lại' : TEN_HOP[cau.hop]}</span>
              </div>
              <div className={s.bongChu}><ChuNhat jp={deHien} kana={luaChon.kana} /></div>
              {cau.cau.noi && (
                <button type="button" className={s.loa} data-chay={thoNoi ? '1' : '0'} onClick={() => docDe(cau.cau)} aria-label="Nghe lại (phím cách)">🔊</button>
              )}
              <svg className={s.vong} viewBox="0 0 40 40" aria-hidden style={coThongTha ? { visibility: 'hidden' } : undefined}>
                <circle cx="20" cy="20" r="16" pathLength={100} className={s.vongNen} />
                <circle ref={vongRef} cx="20" cy="20" r="16" pathLength={100} className={s.vongGio} />
              </svg>
            </div>
            {cong && dapDung && <div className={s.cong} key={cong.id}>{cong.chu}</div>}
          </div>

          <div className={s.dap}>
            <div className={s.gauCho}><Gau tamTrang={gau} size={88} /></div>
            <div className={s.luoi}>
              {cau.thuTu.map((i, vt) => {
                const laDung = i === cau.cau.da;
                const tt = !daDap ? 'cho' : laDung ? 'dung' : chon === i ? 'sai' : 'mo';
                return (
                  <button key={i} type="button" className={s.o} data-tt={tt} disabled={daDap} onClick={() => traLoi(i)} style={{ animationDelay: `${vt * 0.06}s` }}>
                    <span className={s.oSo}>{vt + 1}</span>
                    <ChuNhat jp={cau.cau.lc[i]!} kana={luaChon.kana} className={s.oChu} />
                    {tt === 'dung' && <i className={s.oDau}>✓</i>}
                    {tt === 'sai' && <i className={s.oDau}>✕</i>}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={s.chan}>
            {daDap && !dapDung ? (
              <div className={s.giai}>
                <b>{hetGio ? '⏰ Hết giờ!' : 'Chưa đúng.'} Câu đúng: <ChuNhat jp={cau.cau.lc[cau.cau.da]!} kana /></b>
                {cau.cau.gt && <p>{cau.cau.gt.replace(/\*\*/g, '')}</p>}
                {hetGio && !tinhGio && <p><small>Hết giờ chứ chưa phải trả lời sai — cần thêm thời gian đọc thì bật <b>🐢 Thong thả</b> ở thanh trên.</small></p>}
                {!tinhGio && (
                  <div className={s.hangNut}>
                    <button type="button" className={s.nutNghe} onClick={() => docDung(cau.cau)}>🔊 Nghe câu đúng</button>
                    <button type="button" className={s.nutTiep} onClick={cauKe}>Tiếp tục →</button>
                  </div>
                )}
              </div>
            ) : (
              coThongTha && daDap ? (
                <div className={s.giai}>
                  <b>Chính xác! Nói to câu đáp theo Gấu một lần.</b>
                  <div className={s.hangNut}>
                    <button type="button" className={s.nutNghe} onClick={() => docDung(cau.cau)}>🔊 Nghe lại</button>
                    <button type="button" className={s.nutTiep} onClick={cauKe}>Tiếp tục → <small>(Enter)</small></button>
                  </div>
                </div>
              ) : (
                <span className={s.chanChu}>{daDap ? 'Chính xác! Nói to câu đáp theo Gấu một lần.' : coThongTha ? 'Thong thả: không đếm giờ · phím 1–4 để chọn · phím cách để nghe lại' : 'Phím 1–4 để chọn · phím cách để nghe lại'}</span>
              )
            )}
          </div>
        </div>
      )}

      {qua !== null && <div className={s.phu}><div className={s.quaChang}>Qua chặng {qua}! {qua % 3 === 0 && <small>+1 ♥</small>}</div></div>}
    </CanhQuan>
  );
}
