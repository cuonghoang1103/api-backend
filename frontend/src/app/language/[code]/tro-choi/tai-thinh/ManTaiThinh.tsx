'use client';

/**
 * 🏮 GẤU TAI THÍNH — trò MỚI (chưa có bên iOS): nghe một từ → chạm đúng ẢNH. Không có chữ Việt nào trên đề, nên tai phải
 * nối thẳng ÂM → HÌNH (không dịch qua tiếng Việt) — đúng cách trẻ con học tiếng mẹ đẻ.
 *
 * "Bậc thang nhớ" theo hộp Leitner của TỪNG từ (sổ nhớ dùng chung mọi trò):
 *   hộp 0–1 (mới)      : nghe + THẤY chữ Nhật → chọn ảnh           (nhận ra, có đỡ)
 *   hộp 2   (đang nhớ) : CHỈ nghe → chọn ảnh                        (nhận ra bằng tai)
 *   hộp 3+  (nhớ khá)  : thấy ẢNH, không tiếng → chọn chữ Nhật      (tự gọi tên — khó nhất, nhớ lâu nhất)
 * Sai ⇒ từ quay lại sau 3 câu trong chính ván đó (lặp lại ngắt quãng trong ván) và về hộp 1 trong sổ.
 *
 * Điểm một câu: 10 + combo×2 (trần +10) + 5 nếu đáp trong 3 giây ⇒ tối đa 25 (đề xuất `GAME_CTL['tai-thinh']`).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Gau, { type TamTrangGau } from '../Gau';
import { ChuNhat, noi, imTieng, tieng } from '../Chung';
import {
  SinhSo, TEN_CHU, anhTu, chonMoi, docSoNho, ghiTraLoi, maVanMoi, xepTheoSoNho, TEN_HOP,
  type MucTroChoi, type NnGame,
} from '../khung';
import type { ManProps } from '../TrangGame';
import s from './taithinh.module.css';
import { useTranslation } from '@/context/LocaleContext';
import { CHU, type Lg } from '../chu';
import { chuLuc } from '../../../chuLuc';

type Kieu = 'nghe-chu' | 'nghe' | 'anh-chu';
type Cau = { so: number; muc: MucTroChoi; kieu: Kieu; luaChon: MucTroChoi[]; lanHai: boolean; hop: number };
type Den = 'cho' | 'dung' | 'sua' | 'sai';

const SO_TU_VAN = 12;
const nhanKieu = (lg: Lg, k: Kieu, nn: NnGame) => (k === 'nghe-chu' ? CHU[lg].kNgheChu : k === 'nghe' ? CHU[lg].kNghe : CHU[lg].kAnh(TEN_CHU(lg)[nn]));
const HOI_TEN = (lg: Lg): Record<NnGame, string> => ({ ja: CHU[lg].hoiNhat, zh: CHU[lg].hoiTrung, en: 'What is this in English?' });

/** Dây đèn lồng — tiến độ của ván. */
export function DayDen({ den, hienTai }: { den: Den[]; hienTai?: number }) {
  return (
    <div className={s.dayDen} aria-hidden>
      <svg className={s.dayDenDay} viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 1 Q50 12 100 1" /></svg>
      {den.map((d, i) => {
        const x = den.length === 1 ? 0.5 : i / (den.length - 1);
        return (
          <i key={i} className={s.den} data-tt={d} data-nay={i === hienTai ? '1' : '0'}
            style={{ left: `${4 + x * 92}%`, top: `${Math.sin(x * Math.PI) * 26}px`, animationDelay: `${(i % 5) * -0.4}s` }} />
        );
      })}
    </div>
  );
}

/** Ảnh xem thử ở sảnh. */
export function CanhLeHoiXemThu() {
  return (
    <div className={`${s.canh} ${s.canhSanh}`}>
      <DayDen den={['dung', 'dung', 'sua', 'dung', 'dung', 'cho', 'cho', 'cho', 'cho', 'cho']} hienTai={5} />
      <div className={s.gauSanh}><Gau phuKien="tai-nghe" tamTrang="nghe" size={104} /></div>
      <div className={s.songAm} data-chay="1"><i /><i /><i /><i /><i /></div>
    </div>
  );
}

export default function ManTaiThinh({ nn, luaChon, de: deGoc, onXong, onThoat }: ManProps) {
  const lg = useTranslation().locale, tx = CHU[lg];
  const de = deGoc as MucTroChoi[];
  const tinhGio = luaChon.cheDo === '60-giay';
  const R = useRef<{
    rng: SinhSo; hang: MucTroChoi[]; goc: string[]; viTri: number; lanSai: Map<string, number>; so: number; diem: number; combo: number; comboMax: number;
    dung: number; sai: number; tuSai: MucTroChoi[]; tuDung: MucTroChoi[]; batDau: number; batDauCau: number; maVan: string; xong: boolean; hen: number;
  } | null>(null);
  const [cau, setCau] = useState<Cau | null>(null);
  const [chon, setChon] = useState<string | null>(null);
  const [hud, setHud] = useState({ diem: 0, combo: 0, giay: 60 });
  const [den, setDen] = useState<Den[]>([]);
  const [gau, setGau] = useState<TamTrangGau>('nghe');
  const [dangDoc, setDangDoc] = useState(false);
  const [cong, setCong] = useState<{ id: number; chu: string } | null>(null);
  const xongRef = useRef(onXong); xongRef.current = onXong;

  const doc = useCallback((m: MucTroChoi) => { setDangDoc(true); noi(m, () => setDangDoc(false)); }, []);

  const ket = useCallback((ly: string) => {
    const r = R.current; if (!r || r.xong) return;
    r.xong = true; window.clearTimeout(r.hen); imTieng();
    xongRef.current({
      game: 'tai-thinh', nn, cheDo: luaChon.cheDo, diem: r.diem, dung: r.dung, sai: r.sai, chang: 0,
      thoiGianMs: Math.min(tinhGio ? 60_000 : 3 * 3600_000, performance.now() - r.batDau), comboMax: r.comboMax, tuSai: r.tuSai, tuDung: r.tuDung, maVan: r.maVan, ly,
    });
  }, [luaChon.cheDo, nn, tinhGio]);

  const cauKe = useCallback(() => {
    const r = R.current; if (!r || r.xong) return;
    if (r.viTri >= r.hang.length) {
      if (!tinhGio) { ket(chuLuc(CHU).xongVan); return; }
      r.hang = r.hang.concat(xepTheoSoNho(de, docSoNho(nn), r.rng).slice(0, SO_TU_VAN));
    }
    const muc = r.hang[r.viTri++]!;
    const hop = docSoNho(nn)[muc.k]?.h ?? 0;
    const lanHai = (r.lanSai.get(muc.k) ?? 0) > 0;
    const kieu: Kieu = luaChon.cachHien === 'nghe' ? 'nghe' : luaChon.cachHien === 'chu' ? 'anh-chu'
      : lanHai || hop <= 1 ? 'nghe-chu' : hop === 2 ? 'nghe' : 'anh-chu';
    r.so += 1;
    const c: Cau = { so: r.so, muc, kieu, luaChon: r.rng.xao([muc, ...chonMoi(muc, de, 3, r.rng, true)]), lanHai, hop };
    setChon(null); setCau(c); setGau(kieu === 'anh-chu' ? 'cho' : 'nghe');
    r.batDauCau = performance.now();
    if (kieu !== 'anh-chu') doc(muc);
    // Tải trước ảnh của câu sau.
    const sau = r.hang[r.viTri];
    if (sau) { const i = new Image(); i.src = anhTu(sau.anh); }
  }, [de, doc, ket, luaChon.cachHien, nn, tinhGio]);

  useEffect(() => {
    const rng = new SinhSo(SinhSo.seedMoi());
    const hang = xepTheoSoNho(de, docSoNho(nn), rng).slice(0, SO_TU_VAN);
    R.current = { rng, hang, goc: hang.map((m) => m.k), viTri: 0, lanSai: new Map(), so: 0, diem: 0, combo: 0, comboMax: 0, dung: 0, sai: 0, tuSai: [], tuDung: [], batDau: performance.now(), batDauCau: 0, maVan: maVanMoi(), xong: false, hen: 0 };
    setDen(tinhGio ? [] : hang.map(() => 'cho'));
    const t = window.setTimeout(cauKe, 500);
    let dongHo = 0;
    if (tinhGio) {
      dongHo = window.setInterval(() => {
        const r = R.current; if (!r) return;
        const con = Math.max(0, 60 - (performance.now() - r.batDau) / 1000);
        setHud((h) => (h.giay === Math.ceil(con) ? h : { ...h, giay: Math.ceil(con) }));
        if (con <= 0) ket(chuLuc(CHU).hetGio);
      }, 200);
    }
    return () => { window.clearTimeout(t); window.clearInterval(dongHo); if (R.current) { window.clearTimeout(R.current.hen); R.current.xong = true; } imTieng(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const traLoi = useCallback((m: MucTroChoi) => {
    const r = R.current;
    if (!r || r.xong || !cau || chon) return;
    const dung = m.k === cau.muc.k;
    setChon(m.k);
    const viTriDen = r.goc.indexOf(cau.muc.k);
    if (dung) {
      const nhanh = performance.now() - r.batDauCau < 3000;
      const diem = 10 + Math.min(10, r.combo * 2) + (nhanh ? 5 : 0);
      r.combo += 1; r.comboMax = Math.max(r.comboMax, r.combo); r.diem += diem; r.dung += 1; r.tuDung.push(cau.muc);
      // Câu làm lại sau khi sai KHÔNG đẩy từ lên hộp — phải đúng ngay lần đầu ở ván sau mới lên.
      if (!cau.lanHai) ghiTraLoi(nn, cau.muc.k, true);
      tieng.dung(r.combo); setGau(r.combo >= 5 ? 'wow' : 'vui');
      setCong({ id: cau.so, chu: `+${diem}${nhanh ? ' ⚡' : ''}` });
      if (!tinhGio) setDen((d) => d.map((x, i) => (i === viTriDen ? (cau.lanHai ? 'sua' : 'dung') : x)));
      if (cau.kieu === 'anh-chu') doc(cau.muc);
      r.hen = window.setTimeout(cauKe, tinhGio ? 850 : cau.kieu === 'anh-chu' ? 1900 : 1500);
    } else {
      r.combo = 0; r.sai += 1; r.tuSai.push(cau.muc);
      ghiTraLoi(nn, cau.muc.k, false);
      const lan = (r.lanSai.get(cau.muc.k) ?? 0) + 1;
      r.lanSai.set(cau.muc.k, lan);
      if (lan <= 2) r.hang.splice(Math.min(r.hang.length, r.viTri + 3), 0, cau.muc);
      tieng.sai(); setGau('buon');
      if (!tinhGio) setDen((d) => d.map((x, i) => (i === viTriDen ? 'sai' : x)));
      doc(cau.muc);
      if (tinhGio) r.hen = window.setTimeout(cauKe, 1700);
    }
    setHud((h) => ({ ...h, diem: r.diem, combo: r.combo }));
  }, [cau, cauKe, chon, doc, nn, tinhGio]);

  // Bàn phím: 1–4 chọn, Space nghe lại, Enter tiếp.
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (!cau) return;
      if (e.key >= '1' && e.key <= '4') { const m = cau.luaChon[Number(e.key) - 1]; if (m) traLoi(m); }
      else if (e.key === ' ' && (cau.kieu !== 'anh-chu' || chon)) { e.preventDefault(); doc(cau.muc); }
      else if (e.key === 'Enter' && chon && chon !== cau.muc.k && !tinhGio) cauKe();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [cau, cauKe, chon, doc, tinhGio, traLoi]);

  const daDap = !!chon;
  const dapDung = daDap && chon === cau?.muc.k;
  const hienTai = useMemo(() => (cau && R.current ? R.current.goc.indexOf(cau.muc.k) : -1), [cau]);

  return (
    <div className={s.canh}>
      <div className={s.hud}>
        <button type="button" className={s.hudNut} onClick={onThoat} aria-label={tx.thoatSanh}>✕</button>
        <div className={s.hudO}><small>{tx.diem}</small><b>{hud.diem}</b></div>
        {hud.combo >= 2 && <div className={`${s.hudO} ${s.hudCombo}`} key={hud.combo}><small>Combo</small><b>×{hud.combo}</b></div>}
        <div className={s.hudGian} />
        {tinhGio
          ? <div className={`${s.hudO} ${hud.giay <= 10 ? s.hudGap : ''}`}><small>{tx.con}</small><b>{hud.giay}s</b></div>
          : <div className={s.hudO}><small>{tx.daThap}</small><b>{den.filter((d) => d === 'dung' || d === 'sua').length}/{den.length || SO_TU_VAN}</b></div>}
      </div>

      {!tinhGio && <DayDen den={den} hienTai={hienTai} />}

      {cau && (
        <div className={s.san} key={cau.so}>
          <div className={s.de}>
            <div className={s.gauDe}><Gau phuKien="tai-nghe" tamTrang={gau} size={96} /></div>
            <div className={s.deGiua}>
              <div className={s.kieu}>
                {nhanKieu(lg, cau.kieu, nn)}
                <span className={s.hopNhan} data-h={cau.hop}>{cau.lanHai ? tx.gapLai : TEN_HOP(lg)[cau.hop]}</span>
              </div>
              {cau.kieu === 'anh-chu' ? (
                <div className={s.deAnhTo}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={anhTu(cau.muc.anh)} alt="" draggable={false} />
                </div>
              ) : (
                <button type="button" className={s.loa} data-chay={dangDoc ? '1' : '0'} onClick={() => doc(cau.muc)} aria-label={tx.ngheLaiPhim}>
                  <span className={s.loaVong} /><span className={s.loaVong} />
                  <b>🔊</b>
                </button>
              )}
              <div className={s.deChu}>
                {(cau.kieu === 'nghe-chu' || (daDap && cau.kieu === 'nghe')) && <ChuNhat jp={cau.muc.jp} kana={luaChon.kana} className={s.deNhat} />}
                {cau.kieu === 'nghe' && !daDap && <span className={s.deAn}>{tx.ngheKy}</span>}
                {cau.kieu === 'anh-chu' && !daDap && <span className={s.deAn}>{HOI_TEN(lg)[nn]}</span>}
                {daDap && (
                  <span className={s.deGiai}>
                    {cau.kieu === 'anh-chu' && <ChuNhat jp={cau.muc.jp} className={s.deNhat} />}
                    {cau.muc.ro && <><em>{cau.muc.ro}</em> = </>}<b>{cau.muc.nghia}</b>
                  </span>
                )}
              </div>
            </div>
            {cong && dapDung && <div className={s.cong} key={cong.id}>{cong.chu}</div>}
          </div>

          <div className={`${s.luoi} ${cau.kieu === 'anh-chu' ? s.luoiChu : ''}`}>
            {cau.luaChon.map((m, i) => {
              const laDung = m.k === cau.muc.k;
              const tt = !daDap ? 'cho' : laDung ? 'dung' : chon === m.k ? 'sai' : 'mo';
              return (
                <button key={m.k} type="button" className={`${s.o} ${cau.kieu === 'anh-chu' ? '' : s.oAnh}`} data-tt={tt} onClick={() => traLoi(m)} disabled={daDap} style={{ animationDelay: `${i * 0.05}s` }}>
                  <span className={s.oSo}>{i + 1}</span>
                  {cau.kieu === 'anh-chu'
                    ? <ChuNhat jp={m.jp} kana={luaChon.kana} className={s.oChu} />
                    : (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={anhTu(m.anh)} alt="" draggable={false} />
                        {daDap && <span className={s.oNhan}><ChuNhat jp={m.jp} kana={false} /> · {m.nghia}</span>}
                      </>
                    )}
                  {daDap && cau.kieu === 'anh-chu' && <span className={s.oNghia}>{m.nghia}</span>}
                  {tt === 'dung' && <i className={s.oDau}>✓</i>}
                  {tt === 'sai' && <i className={s.oDau}>✕</i>}
                </button>
              );
            })}
          </div>

          <div className={s.chan}>
            {daDap && !dapDung && !tinhGio
              ? (
                <>
                  <span className={s.chanChu}>{tx.quayLai3}{' '}<b>{tx.noiToDam}</b>{' '}{tx.motLan}</span>
                  <button type="button" className={s.nutNghe} onClick={() => doc(cau.muc)}>{tx.ngheLaiLoa}</button>
                  <button type="button" className={s.nutTiep} onClick={cauKe}>{tx.tiepTuc}</button>
                </>
              )
              : <span className={s.chanChu}>{daDap ? (dapDung ? tx.noiTheoNho : tx.ngheDapAn) : tx.phim}</span>}
          </div>
        </div>
      )}
    </div>
  );
}
