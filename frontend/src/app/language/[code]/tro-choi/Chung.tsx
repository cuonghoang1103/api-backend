'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useTieng } from '@/app/language/chu/chung';
import { play, setDefaultVoice, stopAudio } from '@/components/sach-hoc/audio';
import type { Voice } from '@/components/sach-hoc/types';
import { useLangUser } from '@/components/language/primitives';
import { HuyHieuGau, TaiGau, XeMayChayNgang, skinTheoNgonNgu } from '@/components/linh-vat';
import Gau from './Gau';
import { NutVideoHuongDan } from './VideoHuongDan';
import {
  TEN_HOP, TEN_NN, TEN_PHU, anhTu, congXu, danhDauHomNay, demSoNho, docKyLuc, docLuaChon, docSoNho, dongBoSoNho, ghiKyLuc,
  ghiLuaChon, guiDiem, taiXepHang, tachFuri, xuCuaVan,
  type BoDe, type CachHien, type CheDo, type DongXepHang, type KetQuaVan, type KqGuiDiem, type LuaChon, type MucCoKhoa, type MucTroChoi, type NnGame,
} from './khung';
import { AoTieng } from '@/components/language/ao/AoTieng';
import s from './trochoi.module.css';
import { useTranslation } from '@/context/LocaleContext';
import { CHU, type Lg } from './chu';
import { tenBo } from './tenBo';

// ─── Ngôn ngữ đang chơi + âm thanh ───────────────────────────────────────────────────────────────────────────────

const GIONG: Record<NnGame, Voice> = { ja: 'ja-nu', zh: 'zh-nu', en: 'uk-nu' };
let nnHienTai: NnGame = 'ja';
/** Gọi khi mở trang trò chơi của một ngôn ngữ — mọi `noi()` / `ChuNhat` sau đó đi theo ngôn ngữ này. */
export function datNnTroChoi(nn: NnGame) { nnHienTai = nn; setDefaultVoice(GIONG[nn]); }

/** Đọc to một từ — đúng cơ chế 🔊 của khu sách học (giọng máy chủ `/ctlanguage/doc`, lùi giọng trình duyệt). */
export function noi(m: Pick<MucTroChoi, 'jp' | 'chu'>, onEnd?: () => void) {
  noiChu(nnHienTai === 'ja' ? m.jp : m.chu, onEnd);
}
/** Đọc to một câu (có thể có furigana `{a|b}` — máy chủ đọc theo cách đọc). */
export function noiChu(text: string, onEnd?: () => void) {
  void play({ text, voice: GIONG[nnHienTai], congKhai: true, toc: 0.9 }, onEnd);
}
export const imTieng = () => stopAudio();

let ctx: AudioContext | null = null;
function bip(tanSo: number[], dai = 0.09, kieu: OscillatorType = 'sine', to = 0.08) {
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const c = ctx;
    if (c.state === 'suspended') void c.resume();
    tanSo.forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = kieu; o.frequency.value = f;
      const t0 = c.currentTime + i * dai * 0.85;
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(to, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dai * 1.6);
      o.connect(g); g.connect(c.destination);
      o.start(t0); o.stop(t0 + dai * 1.7);
    });
  } catch { /* máy không có WebAudio — im lặng */ }
}
/** Tiếng hiệu ứng tổng hợp tại chỗ (không tải tệp): đúng · sai · chạm · qua chặng · kết. */
export const tieng = {
  dung: (combo = 0) => bip([660 + Math.min(combo, 8) * 30, 880 + Math.min(combo, 8) * 40], 0.08, 'triangle'),
  sai: () => bip([220, 165], 0.13, 'sawtooth', 0.05),
  cham: () => bip([520], 0.05, 'sine', 0.05),
  nuoc: () => bip([320, 240, 420], 0.05, 'sine', 0.05),
  qua: () => bip([523, 659, 784, 1047], 0.1, 'triangle'),
  ket: () => bip([784, 659, 523], 0.14, 'triangle'),
};

// ─── Chữ có furigana / pinyin ────────────────────────────────────────────────────────────────────────────────────

export function ChuNhat({ jp, kana = true, className }: { jp: string; kana?: boolean; className?: string }) {
  const doan = useMemo(() => tachFuri(jp), [jp]);
  const nn = nnHienTai;
  return (
    <span lang={nn} className={`${nn === 'ja' ? s.jp : nn === 'zh' ? s.zh : ''} ${className ?? ''}`}>
      {doan.map(([c, f], i) => (f && kana ? <ruby key={i}>{c}<rt>{f}</rt></ruby> : <span key={i}>{c}</span>))}
    </span>
  );
}

// ─── Khung trang ─────────────────────────────────────────────────────────────────────────────────────────────────

export function KhungTrang({ code, tieuDe, children, rong }: { code: string; tieuDe: string; children: ReactNode; rong?: boolean }) {
  const lg = useTranslation().locale, tx = CHU[lg];
  const ten = code === 'ja' || code === 'zh' || code === 'en' ? TEN_NN(lg)[code] : code.toUpperCase();
  return (
    <AoTieng code={code} tran>
      <div className={s.root}>
        <div className={`${s.wrap} ${rong ? s.wrapRong : ''}`}>
          <div className={s.duongDan}>
            <Link href={`/language/${code}?hub=1`} className={s.back}>{ten}</Link>
            <span className={s.duongDanSep}>/</span>
            <Link href={`/language/${code}/tro-choi`} className={s.back}>{tx.troChoi}</Link>
            <span className={s.duongDanSep}>/</span>
            <span className={s.duongDanDay}>{tieuDe}</span>
          </div>
          {children}
        </div>
      </div>
    </AoTieng>
  );
}

/** Mã ngôn ngữ chưa có trò chơi (không phải ja / zh / en). */
export function ChuaCoNgonNgu({ code }: { code: string }) {
  const tx = CHU[useTranslation().locale];
  return (
    <AoTieng code={code} tran>
    <div className={s.root}>
      <div className={s.wrap}>
        <div className={s.the} style={{ textAlign: 'center', padding: 40, marginTop: 40 }}>
          <Gau tamTrang="cho" size={110} />
          <h2 className={s.h2}>{tx.coCho}</h2>
          <p className={s.mo}>{tx.dangMo}{' '}<b>{code}</b>.</p>
          <div className={s.hangNut} style={{ justifyContent: 'center' }}>
            <Link href="/language/ja/tro-choi" className={s.nutPhu}>{tx.tiengNhat}</Link>
            <Link href="/language/zh/tro-choi" className={s.nutPhu}>{tx.tiengTrung}</Link>
            <Link href="/language/en/tro-choi" className={s.nutPhu}>{tx.tiengAnh}</Link>
          </div>
        </div>
      </div>
    </div>
    </AoTieng>
  );
}

// ─── Sảnh của một trò ────────────────────────────────────────────────────────────────────────────────────────────

export type MoTaGame = {
  ma: string;
  ten: string;
  khauHieu: string;
  /** Màu chủ đạo của trò (c1 → c2). */
  mau: [string, string];
  huongDan: Array<[string, string]>;
  cheDo: Array<{ ma: CheDo; ten: string; moTa: string }>;
  cachHien: (nn: NnGame) => Array<{ ma: CachHien; ten: string; moTa: string }>;
  soTuToiThieu: number;
  /** Đề là TỪ có ảnh (`taiKhoTu`) hay CÂU Đối Đáp (`taiKhoCau`). */
  loaiDe: 'tu' | 'cau';
  /** Lọc kho theo trò (+ kiểu đề đang chọn). */
  locDe: (de: MucCoKhoa[], nn: NnGame, lc: LuaChon) => MucCoKhoa[];
  macDinh: (nn: NnGame) => LuaChon;
  /** Có ở `GAME_CTL` của máy chủ ⇒ gửi điểm + bảng xếp hạng. */
  coMayChu: boolean;
  donVi: string;
};

const TEN_NHOM_BO = (lg: Lg): Record<BoDe['nhom'], string> => ({ dekiru: CHU[lg].nDekiru, 'chu-de': CHU[lg].nChuDe, 'bo-sung': CHU[lg].nBoSung, cap: CHU[lg].nCap });

export function SanhVan({ game, nn, bo, muc, loi, canh, phien, onBatDau }: {
  game: MoTaGame; nn: NnGame; bo: BoDe[] | null; muc: MucCoKhoa[] | null; loi?: string | null; canh: ReactNode; phien: number;
  onBatDau: (l: LuaChon, deVan: MucCoKhoa[]) => void;
}) {
  const lg = useTranslation().locale, tx = CHU[lg];
  const [lc, setLc] = useState<LuaChon>(() => game.macDinh(nn));
  const [san, setSan] = useState(false);
  useEffect(() => { setLc(docLuaChon(game.ma, nn, game.macDinh(nn))); setSan(true); }, [game.ma, nn]); // eslint-disable-line react-hooks/exhaustive-deps -- đổi ngôn ngữ đổi `game` nhưng không được đổi lựa chọn
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const so = useMemo(() => (san ? docSoNho(nn) : {}), [san, nn, phien]);
  const cachHien = game.cachHien(nn);
  const daLoc = useMemo(() => game.locDe(muc ?? [], nn, lc), [muc, nn, lc, game]);
  // Xếp theo bộ một lượt: lọc lại cả kho cho từng bộ thì vài nghìn từ × gần trăm bộ, mỗi lần bấm đều khựng.
  const mucTheoBo = useMemo(() => {
    const m = new Map<string, MucCoKhoa[]>();
    for (const x of daLoc) for (const b of x.bo) { const d = m.get(b); if (d) d.push(x); else m.set(b, [x]); }
    return m;
  }, [daLoc]);
  const theoBo = useMemo(() => (bo ?? []).map((b) => {
    const tu = mucTheoBo.get(b.ma) ?? [];
    // Kiểu đề đang chọn không đủ câu cho bộ này ⇒ tìm kiểu khác đủ (TROKHONGANH2912): bộ chỉ có câu ngữ pháp vẫn chơi được.
    const khac = tu.length >= 4 || game.loaiDe !== 'cau' ? undefined : cachHien.filter((c) => c.ma !== lc.cachHien)
      .map((c) => ({ ...c, so: game.locDe((muc ?? []).filter((m) => m.bo.includes(b.ma)), nn, { ...lc, cachHien: c.ma }).length })).find((c) => c.so >= game.soTuToiThieu);
    return { ...b, so: tu.length, khac, ...demSoNho(tu, so) };
  }), [bo, mucTheoBo, so, muc, nn, lc.cachHien, game]); // eslint-disable-line react-hooks/exhaustive-deps -- cachHien sinh từ game + nn
  const coBo = new Set(theoBo.filter((b) => b.so >= 4).map((b) => b.ma));
  const boChon = lc.bo.filter((x) => coBo.has(x));
  const deVan = useMemo(() => daLoc.filter((m) => m.bo.some((b) => boChon.includes(b))), [daLoc, boChon.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps
  const tk = useMemo(() => demSoNho(deVan, so), [deVan, so]);
  const kyLuc = san ? docKyLuc(game.ma, lc.cheDo, nn) : 0;
  const sua = (p: Partial<LuaChon>) => setLc((c) => { const m = { ...c, ...p }; ghiLuaChon(game.ma, nn, m); return m; });
  const batBo = (ma: string) => sua({ bo: boChon.includes(ma) ? boChon.filter((x) => x !== ma) : [...boChon, ma] });
  // Chưa chọn bộ nào dùng được (ngôn ngữ mới mở, bộ đã bị bỏ) ⇒ tự chọn 3 bộ đầu đủ đề.
  useEffect(() => {
    if (!san || !bo || boChon.length) return;
    const dau = theoBo.filter((b) => b.so >= game.soTuToiThieu).slice(0, 3).map((b) => b.ma);
    if (dau.length) setLc((c) => ({ ...c, bo: dau }));
  }, [san, bo, theoBo, boChon.length, game.soTuToiThieu]);
  if (!cachHien.some((c) => c.ma === lc.cachHien) && cachHien[0]) lc.cachHien = cachHien[0].ma;
  const du = deVan.length >= game.soTuToiThieu;
  const nhom = (['dekiru', 'chu-de', 'bo-sung', 'cap'] as const).map((n) => ({ n, ds: theoBo.filter((b) => b.nhom === n) })).filter((x) => x.ds.length);

  return (
    <div className={s.sanh} style={{ ['--c1' as string]: game.mau[0], ['--c2' as string]: game.mau[1] }}>
      <div className={s.sanhCanh}>
        {canh}
        <div className={s.sanhTen}>
          <div className={s.kicker}>{tx.duongSanh(TEN_NN(lg)[nn])}</div>
          <h1 className={s.h1}>{game.ten}</h1>
          <p className={s.khauHieu}>{game.khauHieu}</p>
        </div>
      </div>

      <div className={s.sanhLuoi}>
        <NutVideoHuongDan ma={game.ma} ten={game.ten} nn={nn} />
        <section className={s.the}>
          <h3 className={s.h3}>{tx.chonBo(game.donVi)}{' '}<span className={s.mo}>{tx.chamBat}</span></h3>
          {loi && <p className={s.canhBao}>{loi}</p>}
          {!bo && !loi && <TaiGau chu={tx.dangNap(game.donVi)} co={140} />}
          {nhom.map(({ n, ds }) => (
            <div key={n} className={s.nhomBo}>
              <div className={s.nhomBoTen}>{TEN_NHOM_BO(lg)[n]}</div>
              <div className={`${s.dayBai} ${n === 'dekiru' ? '' : s.dayBo}`}>
                {ds.map((b) => {
                  const bat = boChon.includes(b.ma);
                  const pt = b.so ? Math.round((b.thuoc / b.so) * 100) : 0;
                  const it = b.so < 4;
                  return (
                    <button key={b.ma} type="button" onClick={() => (b.khac ? sua({ cachHien: b.khac.ma, bo: [...boChon, b.ma] }) : batBo(b.ma))} disabled={it && !b.khac} title={it && !b.khac ? tx.chuaDuTu(game.donVi) : undefined}
                      className={`${s.chipBai} ${bat ? s.chipBat : ''}`} aria-pressed={bat}>
                      <span className={s.chipVong} style={{ ['--pt' as string]: `${pt}%` }}><b>{n === 'dekiru' ? b.ma.slice(2) : b.khac?.so ?? b.so}</b></span>
                      <span className={s.chipChu}>{tenBo(lg, b)}<small>{b.khac ? tx.coOKieu(b.khac.so, b.khac.ten) : it ? tx.chuaDuAnh : `${b.so} ${game.donVi}${b.toiHan ? tx.canOn(b.toiHan) : ''}`}</small></span>
                    </button>
                  );
                })}
              </div>
              {n === 'dekiru' && (
                <div className={s.hangNut}>
                  <button type="button" className={s.nutPhu} onClick={() => sua({ bo: ['dk1', 'dk2', 'dk3'] })}>{tx.bai13}</button>
                  <button type="button" className={s.nutPhu} onClick={() => sua({ bo: ['dk4', 'dk5', 'dk6', 'dk7'] })}>{tx.bai47}</button>
                  <button type="button" className={s.nutPhu} onClick={() => sua({ bo: ds.map((b) => b.ma) })}>{tx.ca10}</button>
                </div>
              )}
            </div>
          ))}
          <div className={s.soNho} aria-label={tx.soNhoBo}>
            {tk.hop.map((n, i) => (
              <div key={i} className={s.soNhoO} title={`${TEN_HOP(lg)[i]}: ${lg === 'en' && n === 1 ? `1 ${game.donVi.slice(0, -1)}` : `${n} ${game.donVi}`}`}>
                <div className={s.soNhoCot}><i style={{ height: `${deVan.length ? Math.max(n ? 6 : 0, (n / deVan.length) * 100) : 0}%` }} data-h={i} /></div>
                <b>{n}</b><small>{TEN_HOP(lg)[i]}</small>
              </div>
            ))}
          </div>
          <p className={s.mo}>
            <b>{deVan.length}</b>{' '}{tx.trongVan(game.donVi)}{' '}<b>{tk.toiHan}</b>{' '}{tx.giaiThichHop}{' '}<SoNhoDongBo />.
          </p>
        </section>

        <section className={s.the}>
          <h3 className={s.h3}>{tx.cachChoi}</h3>
          <div className={s.luaChonCot}>
            {game.cheDo.map((c) => (
              <button key={c.ma} type="button" onClick={() => sua({ cheDo: c.ma })} className={`${s.luaChon} ${lc.cheDo === c.ma ? s.luaChonBat : ''}`} aria-pressed={lc.cheDo === c.ma}>
                <b>{c.ten}</b><small>{c.moTa}</small>
              </button>
            ))}
          </div>
          {cachHien.length > 1 && (
            <>
              <h3 className={s.h3} style={{ marginTop: 18 }}>{tx.deHien}</h3>
              <div className={s.luaChonCot}>
                {cachHien.map((c) => (
                  <button key={c.ma} type="button" onClick={() => sua({ cachHien: c.ma })} className={`${s.luaChon} ${lc.cachHien === c.ma ? s.luaChonBat : ''}`} aria-pressed={lc.cachHien === c.ma}>
                    <b>{c.ten}</b><small>{c.moTa}</small>
                  </button>
                ))}
              </div>
            </>
          )}
          {nn !== 'en' && (
            <label className={s.congTac}>
              <input type="checkbox" checked={lc.kana} onChange={(e) => sua({ kana: e.target.checked })} />
              <span>{TEN_PHU(lg)[nn]}</span>
            </label>
          )}
        </section>

        <section className={`${s.the} ${s.theHuongDan}`}>
          <h3 className={s.h3}>{tx.luatChoi}</h3>
          <ul className={s.huongDan}>
            {game.huongDan.map(([i, c]) => <li key={c}><span>{i}</span>{c}</li>)}
          </ul>
          {lg === 'en' && <p className={s.mo} style={{ marginTop: 10 }}>{game.loaiDe === 'cau' ? tx.giaiThichVi : tx.nghiaVi}</p>}
          <div className={s.batDau}>
            <div className={s.kyLuc}><small>{tx.kyLucBan}</small><b>{kyLuc || '—'}</b></div>
            <button type="button" className={s.nutChinh} disabled={!du} onClick={() => onBatDau({ ...lc, bo: boChon }, deVan)}>
              {muc ? (du ? tx.batDau : tx.canItNhat(game.soTuToiThieu, game.donVi)) : tx.dangNap(game.donVi)}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

/** Dòng nhỏ: sổ nhớ đang đi theo tài khoản hay chỉ trên máy. */
export function SoNhoDongBo() {
  const lg = useTranslation().locale, tx = CHU[lg];
  const { isAuthenticated } = useLangUser();
  return isAuthenticated
    ? <span>{lg === 'en' ? '' : '— '}<b>{tx.dongBo}</b>{' '}{tx.dongBoMo}</span>
    : <span>{tx.luuMay}{lg === 'en' ? '' : ' '}<Link href="/login" className={s.lienKet}>{tx.dangNhap}</Link>{' '}{tx.gopTaiKhoan}</span>;
}

// ─── Màn kết ─────────────────────────────────────────────────────────────────────────────────────────────────────

export function KetThuc({ game, kq, code, onChoiLai, onVeSanh }: { game: MoTaGame; kq: KetQuaVan; code: string; onChoiLai: () => void; onVeSanh: () => void }) {
  const tx = CHU[useTranslation().locale];
  const { isAuthenticated } = useLangUser();
  const [tt, setTt] = useState<{ kyLucMoi: boolean; xu: number; tongXu: number; chuoi: number } | null>(null);
  const [gui, setGui] = useState<KqGuiDiem | null | 'dang' | 'khach'>('dang');
  const [bang, setBang] = useState<DongXepHang[] | null>(null);
  const [xeChay, setXeChay] = useState(false);

  useEffect(() => {
    const xu = xuCuaVan(kq);
    setTt({ kyLucMoi: ghiKyLuc(kq.game, kq.cheDo, kq.nn, kq.diem), xu, tongXu: congXu(xu), chuoi: kq.dung >= 5 ? danhDauHomNay() : 0 });
    tieng.ket();
    void dongBoSoNho(kq.nn);
    let con = true;
    if (!game.coMayChu) { setGui(null); return; }
    void (async () => {
      const r = isAuthenticated && kq.diem > 0 ? await guiDiem(kq) : null;
      if (!con) return;
      setGui(isAuthenticated ? r : 'khach');
      const b = await taiXepHang(kq.game, kq.cheDo, kq.nn);
      if (con && b?.items?.length) setBang(b.items.slice(0, 5));
    })();
    return () => { con = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kq.maVan]);

  const tong = kq.dung + kq.sai;
  const tiLe = tong ? Math.round((kq.dung / tong) * 100) : 0;
  const sao = tiLe >= 90 && kq.dung >= 8 ? 3 : tiLe >= 70 && kq.dung >= 5 ? 2 : kq.dung >= 1 ? 1 : 0;
  const nnGiaoDien = useTieng();
  const tuyetDoi = kq.sai === 0 && kq.dung >= 8;
  const chuoi7 = (tt?.chuoi ?? 0) >= 7;
  // Kỷ lục mới ⇒ gấu phóng xe máy ngang màn hình một lượt.
  useEffect(() => { if (tt?.kyLucMoi && kq.diem > 0) setXeChay(true); }, [tt?.kyLucMoi, kq.diem]);
  const saiGon = kq.tuSai.filter((m, i, a) => a.findIndex((x) => x.k === m.k) === i);
  const cauSai = (kq.cauSai ?? []).filter((m, i, a) => a.findIndex((x) => x.k === m.k) === i);

  return (
    <div className={s.ket} style={{ ['--c1' as string]: game.mau[0], ['--c2' as string]: game.mau[1] }}>
      {xeChay && <XeMayChayNgang onXong={() => setXeChay(false)} />}
      <div className={s.ketDau}>
        <Gau tamTrang={sao >= 3 ? 'thang' : sao === 2 ? 'vui' : sao === 1 ? 'cho' : 'buon'} size={128} skin={skinTheoNgonNgu(kq.nn)} nhan={sao >= 2 ? tx.gauMung : sao === 1 ? tx.gauCt : tx.gauBuon} />
        <div>
          <div className={s.kicker}>{kq.ly ?? tx.xongVan} · {game.ten}</div>
          <div className={s.ketDiem}>{kq.diem}<small>{' '}{tx.diemSau}</small></div>
          <div className={s.sao} aria-label={tx.saoTren(sao)}>{[1, 2, 3].map((i) => <span key={i} className={i <= sao ? s.saoBat : ''} style={{ animationDelay: `${i * 0.18}s` }}>★</span>)}</div>
          {tt?.kyLucMoi && kq.diem > 0 && <div className={s.kyLucMoi}>{tx.kyLucMoi}</div>}
          {(tuyetDoi || chuoi7) && (
            <div className={s.ketHuyHieu}>
              {tuyetDoi && <span title={tx.khongSai}><HuyHieuGau tieng={nnGiaoDien} loai="diemTuyetDoi" kichThuoc={72} /></span>}
              {chuoi7 && <span title={tx.ngayLien(tt?.chuoi ?? 0)}><HuyHieuGau tieng={nnGiaoDien} loai="chuoi7" kichThuoc={72} /></span>}
            </div>
          )}
        </div>
      </div>
      <div className={s.ketSo}>
        <div><b>{kq.dung}</b><small>{tx.dung}</small></div>
        <div><b>{kq.sai}</b><small>{tx.sai}</small></div>
        <div><b>{tiLe}%</b><small>{tx.chinhXac}</small></div>
        <div><b>×{kq.comboMax}</b><small>{tx.comboDai}</small></div>
        {kq.cheDo === 'vuot-chang' && kq.chang > 0 && <div><b>{kq.chang}</b><small>{tx.changQua}</small></div>}
        <div><b>+{tt?.xu ?? 0}</b><small>{tx.xuCo(tt?.tongXu ?? 0)}</small></div>
        {!!tt?.chuoi && <div><b>🔥 {tt.chuoi}</b><small>{tx.ngayLienTiep}</small></div>}
      </div>

      {game.coMayChu && (
        <div className={s.ketMayChu}>
          {gui === 'dang' ? tx.dangGui
            : gui === 'khach' ? tx.khachBang
              : gui?.daNhan || gui?.trung ? tx.daGhi(gui.kyLuc ? tx.kyLucMayChu : '.')
                : kq.diem > 0 ? tx.chuaGui : tx.van0}
          {bang && (
            <ol className={s.bang}>
              {bang.map((d) => <li key={d.nguoi.id}><span>{d.hang}</span><b>{d.nguoi.ten}</b><i>{d.diem}</i></li>)}
            </ol>
          )}
        </div>
      )}

      {saiGon.length > 0 && (
        <div className={s.onSai}>
          <h3 className={s.h3}>{tx.onTuSai(saiGon.length)}{' '}<span className={s.mo}>{tx.onTuSaiMo}</span></h3>
          <div className={s.onSaiLuoi}>
            {saiGon.map((m) => (
              <button key={m.k} type="button" className={s.theTu} onClick={() => noi(m)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {m.hienAnh ? <img src={anhTu(m.anh)} alt="" loading="lazy" /> : <span className={s.theTuKhongAnh} aria-hidden>🔤</span>}
                <span><ChuNhat jp={m.jp} /><small>{m.ro}</small><em>{m.nghia}</em></span>
                <i aria-hidden>🔊</i>
              </button>
            ))}
          </div>
        </div>
      )}

      {cauSai.length > 0 && (
        <div className={s.onSai}>
          <h3 className={s.h3}>{tx.onCauSai(cauSai.length)}{' '}<span className={s.mo}>{tx.onCauSaiMo}</span></h3>
          <div className={s.onSaiCau}>
            {cauSai.map((c) => (
              <button key={c.k} type="button" className={s.theCau} onClick={() => noiChu(c.dapAn)}>
                <span className={s.theCauDe}><ChuNhat jp={c.de} kana /></span>
                <b>→ <ChuNhat jp={c.dapAn} kana /></b>
                {c.gt && <small>{c.gt}</small>}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className={s.hangNut} style={{ justifyContent: 'center', marginTop: 22 }}>
        <button type="button" className={s.nutChinh} onClick={onChoiLai}>{tx.choiLai}</button>
        <button type="button" className={s.nutPhu} onClick={onVeSanh}>{tx.doiBo}</button>
        <Link href={`/language/${code}/tro-choi`} className={s.nutPhu}>{tx.troKhac}</Link>
      </div>
    </div>
  );
}
