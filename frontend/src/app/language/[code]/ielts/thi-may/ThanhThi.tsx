'use client';

/**
 * KHUNG CHUNG của phòng làm bài kiểu thi trên máy tính (12/11/2026) — dùng cho Reading / Listening / Writing.
 * ─────────────────────────────────────────────────────────────────────────
 *  Thanh trên: 👤 thí sinh (tên tài khoản / "Candidate") · đồng hồ ở GIỮA "34 minutes left" (≤ 5′ đổi màu, ≤ 1′ nhấp nháy nhẹ)
 *              · Settings (cỡ chữ Standard/Large/Extra large · bảng màu Black on white / White on black / Yellow on black)
 *              · Help (hướng dẫn thao tác) · Hide (ẩn đồng hồ) · Thoát (có xác nhận) · Submit.
 *  Hộp thoại: Settings · Help · Xác nhận nộp (liệt kê câu chưa trả lời + câu cắm cờ, bấm số là nhảy tới) · Xác nhận thoát.
 *  Màn làm bài phủ TOÀN màn hình (cdt.module.css `.thi` inset 0, z-index trên thanh menu web) — không còn menu web/MenuTren.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLangUser } from '@/components/language/primitives';
import { CO_CHU, type MauThi, type TuyChon } from '../chung/MenuTren';
import { conChu, dinhDangGio } from './cham';
import s from '../chung/cdt.module.css';
import { useTranslation } from '@/context/LocaleContext';
import { CHU, type Lg } from './chu';

/** Tên thí sinh hiện trên thanh trên: displayName → fullName → username → "Candidate". */
export function useTenThiSinh(): string {
  const { user } = useLangUser();
  const u = user as { displayName?: string; fullName?: string; username?: string } | null;
  return u?.displayName || u?.fullName || u?.username || 'Candidate';
}

/** Đồng hồ: `con` giây còn lại (null = không giới hạn), `daQua` giây đã làm; hết giờ gọi `onHetGio` đúng một lần. */
export function useDongHo(batDau: number, hetLuc: number | null, dung: boolean, onHetGio?: () => void) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { if (dung) return; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [dung]);
  const con = hetLuc ? Math.max(0, Math.round((hetLuc - now) / 1000)) : null;
  const daQua = Math.round((now - batDau) / 1000);
  const ref = useRef(onHetGio);
  ref.current = onHetGio;
  const daBao = useRef(false);
  useEffect(() => {
    if (dung || con == null) return;
    if (con === 0 && !daBao.current) { daBao.current = true; ref.current?.(); }
  }, [con, dung]);
  return { con, daQua, now };
}

type Props = {
  tenBai: string;
  kyNang: 'Listening' | 'Reading' | 'Writing' | 'Screening';
  cheDo: string;
  con: number | null;
  daQua: number;
  xem?: boolean;
  tc: TuyChon;
  doi: (p: Partial<TuyChon>) => void;
  onThoat: () => void;
  /** Thoát và xoá bản nháp; không có thì hộp thoát chỉ còn một nút. */
  onBoNhap?: () => void;
  onNop?: () => void;
  /** Nút thêm (📝 ghi chú, 🔊 âm lượng…). */
  them?: ReactNode;
  /** Dòng phụ cạnh đồng hồ ("đang phát Part 2"). */
  phu?: ReactNode;
  help: ReactNode;
};

export function ThanhThi({ tenBai, kyNang, cheDo, con, daQua, xem, tc, doi, onThoat, onBoNhap, onNop, them, phu, help }: Props) {
  const tx = CHU[useTranslation().locale];
  const ten = useTenThiSinh();
  const [anGio, setAnGio] = useState(false);
  const [hop, setHop] = useState<null | 'caiDat' | 'help' | 'thoat'>(null);
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') setHop(null); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);
  const gap = con != null && con <= 300;
  const gapLam = con != null && con <= 60;
  return (
    <>
      <header className={s.thiTren}>
        <div className={s.thiSinh}>
          <span className={s.thiSinhTen} title={tx.thiSinh}>👤 {ten}</span>
          <span className={s.tenThi}>IELTS {kyNang} · {tenBai}</span>
          <span className={s.cheDoThi}>{cheDo}</span>
        </div>
        <div className={`${s.dongHoGiua} ${anGio ? s.dongHoAn : ''} ${gap && !anGio ? s.dongHoGap : ''} ${gapLam && !anGio ? s.dongHoNhay : ''}`} role="timer" aria-live="off" aria-label={tx.conLai}>
          <span className={s.dongHoChu}>
            {xem ? `Reviewed · ${dinhDangGio(daQua)}` : anGio ? 'Timer hidden' : con != null ? conChu(con) : `${dinhDangGio(daQua)} elapsed`}
          </span>
          {phu && <span className={s.dongHoPhu}>{phu}</span>}
        </div>
        <div className={s.thiDieuKhien}>
          {them}
          <button type="button" className={s.iconBtn} onClick={() => setHop((h) => (h === 'caiDat' ? null : 'caiDat'))} aria-expanded={hop === 'caiDat'} title={tx.coMau}>⚙ Settings</button>
          <button type="button" className={s.iconBtn} onClick={() => setHop((h) => (h === 'help' ? null : 'help'))} aria-expanded={hop === 'help'} title={tx.huongDan}>? Help</button>
          {!xem && <button type="button" className={s.iconBtn} onClick={() => setAnGio((v) => !v)} aria-pressed={anGio} title={anGio ? tx.hienDongHo : tx.anDongHo}>{anGio ? 'Show' : 'Hide'}</button>}
          {xem ? (
            <button type="button" className={s.nop} onClick={onThoat}>{tx.dongXemLai}</button>
          ) : (
            <>
              <button type="button" className={s.iconBtn} onClick={() => setHop('thoat')} title={tx.thoatLuu}>{tx.thoat}</button>
              {onNop && <button type="button" className={s.nop} onClick={onNop}>Submit</button>}
            </>
          )}
        </div>
      </header>
      {hop === 'caiDat' && <BangCaiDat tc={tc} doi={doi} dong={() => setHop(null)} />}
      {hop === 'help' && <HopThoai tieuDe={tx.helpTen} dong={() => setHop(null)} rong>{help}</HopThoai>}
      {hop === 'thoat' && (
        <HopThoai tieuDe={tx.hoiThoat} dong={() => setHop(null)}>
          <p className={s.mo} style={{ margin: '0 0 12px' }}>{tx.dangLam}{' '}<b>{tx.tuLuu}</b>{tx.moLai}</p>
          <div className={s.hangNut}>
            <button type="button" className={s.nutPhu} onClick={() => setHop(null)}>{tx.lamTiep}</button>
            {onBoNhap && <button type="button" className={s.nutPhu} onClick={() => { setHop(null); onBoNhap(); }}>{tx.thoatBoNhap}</button>}
            <button type="button" className={s.nop} onClick={() => { setHop(null); onThoat(); }}>{onBoNhap ? tx.thoatGiuNhap : tx.thoat}</button>
          </div>
        </HopThoai>
      )}
    </>
  );
}

/** Hộp thoại giữa màn (nền mờ, Esc đóng). */
export function HopThoai({ tieuDe, children, dong, rong }: { tieuDe: string; children: ReactNode; dong: () => void; rong?: boolean }) {
  const tx = CHU[useTranslation().locale];
  return (
    <div className={s.phuMo} onMouseDown={(e) => { if (e.target === e.currentTarget) dong(); }}>
      <div className={`${s.hopThoai} ${rong ? s.hopThoaiRong : ''}`} role="dialog" aria-modal="true" aria-label={tieuDe}>
        <div className={s.hopThoaiDau}>
          <b>{tieuDe}</b>
          <button type="button" className={s.iconBtn} onClick={dong} aria-label={tx.dong}>✕</button>
        </div>
        <div className={s.hopThoaiThan}>{children}</div>
      </div>
    </div>
  );
}

const MAU = (lg: Lg): { id: MauThi; ten: string; mo: string }[] => ([
  { id: 'bw', ten: 'Black on white', mo: CHU[lg].mauChuan },
  { id: 'wb', ten: 'White on black', mo: CHU[lg].mauDiu },
  { id: 'yb', ten: 'Yellow on black', mo: CHU[lg].mauTuongPhan },
]);

export function BangCaiDat({ tc, doi, dong }: { tc: TuyChon; doi: (p: Partial<TuyChon>) => void; dong: () => void }) {
  const lg = useTranslation().locale, tx = CHU[lg];
  return (
    <HopThoai tieuDe="Settings" dong={dong}>
      <p className={s.caiDatNhan}>{tx.coChuBai}</p>
      <div className={s.caiDatHang} role="radiogroup" aria-label={tx.coChu}>
        {CO_CHU.map((c) => (
          <button key={c.id} type="button" role="radio" aria-checked={tc.co === c.co} className={`${s.caiDatNut} ${tc.co === c.co ? s.caiDatOn : ''}`} onClick={() => doi({ co: c.co })} style={{ fontSize: Math.min(18, c.co) }}>{c.ten}</button>
        ))}
      </div>
      <p className={s.caiDatNhan}>{tx.bangMau}</p>
      <div className={s.caiDatHang} role="radiogroup" aria-label={tx.bangMau2}>
        {MAU(lg).map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={tc.mau === m.id} className={`${s.caiDatNut} ${s[`mau_${m.id}`]} ${tc.mau === m.id ? s.caiDatOn : ''}`} onClick={() => doi({ mau: m.id })}>
            <b>{m.ten}</b><span>{m.mo}</span>
          </button>
        ))}
      </div>
      <div className={s.caiDatHang} style={{ marginTop: 6 }}>
        <button type="button" className={`${s.caiDatNut} ${tc.mau === 'auto' ? s.caiDatOn : ''}`} onClick={() => doi({ mau: 'auto', toi: null })}>{tx.theoWeb}</button>
        <button type="button" className={`${s.caiDatNut} ${tc.serif ? s.caiDatOn : ''}`} onClick={() => doi({ serif: !tc.serif })} style={{ fontFamily: tc.serif ? 'Georgia, serif' : undefined }}>{tx.chuChan}</button>
      </div>
      <p className={s.mo} style={{ margin: '12px 0 0' }}>{tx.caiDatNho}{' '}<kbd className={s.phim}>Esc</kbd>{' '}{tx.escDong}</p>
    </HopThoai>
  );
}

/** Xác nhận nộp: liệt kê câu chưa trả lời + câu cắm cờ; bấm số để nhảy tới. */
export function HoiNop({ chuaLam, co, tong, toiCau, dong, nop, dongThem }: {
  chuaLam: number[]; co: number[]; tong: number; toiCau?: (n: number) => void; dong: () => void; nop: () => void; dongThem?: ReactNode;
}) {
  const tx = CHU[useTranslation().locale];
  const So = ({ n, lop }: { n: number; lop?: string }) => (
    <button type="button" className={`${s.oSo} ${lop ?? ''}`} style={{ display: 'inline-grid', placeItems: 'center' }} onClick={() => { dong(); toiCau?.(n); }} aria-label={tx.toiCau(n)}>{n}</button>
  );
  return (
    <HopThoai tieuDe={tx.hoiNop} dong={dong}>
      {dongThem}
      <p style={{ margin: '0 0 8px', fontSize: 14.5 }}>
        {chuaLam.length === 0 ? <>{tx.traLoiDu}{' '}<b>{tong}</b>{' '}{tx.cauCham}</> : <>{tx.con}{' '}<b style={{ color: 'var(--c-red)' }}>{chuaLam.length}</b>{tx.chuaTraLoiSo(tong)}</>}
      </p>
      {chuaLam.length > 0 && <div className={s.dsSo}>{chuaLam.map((n) => <So key={n} n={n} />)}</div>}
      {co.length > 0 && (
        <>
          <p style={{ margin: '10px 0 8px', fontSize: 14.5 }}>{tx.coDang}{' '}<b>Review</b> ({co.length}):</p>
          <div className={s.dsSo}>{co.map((n) => <So key={n} n={n} lop={s.oSoCo} />)}</div>
        </>
      )}
      <p className={s.mo} style={{ margin: '12px 0 12px' }}>{tx.nopRoi}</p>
      <div className={s.hangNut}>
        <button type="button" className={s.nutPhu} onClick={dong}>{tx.lamTiep}</button>
        <button type="button" className={s.nop} onClick={nop}>Submit</button>
      </div>
    </HopThoai>
  );
}

/** Nội dung Help cho từng kỹ năng (EN ngắn + VI). */
export function HelpNoiDung({ kyNang }: { kyNang: 'doc' | 'nghe' | 'viet' }) {
  const tx = CHU[useTranslation().locale];
  return (
    <div className={s.help}>
      <h3>{tx.dieuHuong}</h3>
      <ul>
        <li>{tx.h1}{' '}<b>Part / Passage</b>{' '}{tx.h2}{' '}<i>{tx.xam}</i>{' '}{tx.h3}{' '}<i>{tx.vienDam}</i>{' '}{tx.h4}{' '}<i>{tx.gocCam}</i>{' '}{tx.h5}</li>
        <li>{tx.phim}{' '}<kbd className={s.phim}>←</kbd> <kbd className={s.phim}>→</kbd>{' '}{tx.hoac}{' '}<kbd className={s.phim}>Alt</kbd>{tx.h6}{' '}<kbd className={s.phim}>Tab</kbd>{' '}{tx.h7}{' '}<kbd className={s.phim}>Alt</kbd>+<kbd className={s.phim}>F</kbd>{' '}{tx.h8}{' '}<kbd className={s.phim}>Esc</kbd>{' '}{tx.h9}</li>
      </ul>
      {kyNang !== 'viet' && (
        <>
          <h3>{tx.toGhiH}</h3>
          <ul>
            <li>{tx.g1}{' '}<b>{tx.chuotPhai}</b>{' '}{tx.g2}{' '}<b>Highlight</b> / <b>Note</b>{tx.g3}{' '}<b>Clear</b>.</li>
            <li>{tx.g4}{' '}<b>Clear all</b>{' '}{tx.g5}</li>
          </ul>
        </>
      )}
      {kyNang === 'nghe' && (
        <>
          <h3>Listening</h3>
          <ul>
            <li>{tx.n1}{' '}<b>{tx.motLanDam}</b>{tx.n2}</li>
            <li>{tx.n3}{' '}<b>{tx.haiPhut}</b>{' '}{tx.n4}</li>
          </ul>
        </>
      )}
      {kyNang === 'doc' && (
        <>
          <h3>Reading</h3>
          <ul>
            <li>{tx.d1}</li>
            <li>{tx.d2}</li>
          </ul>
        </>
      )}
      {kyNang === 'viet' && (
        <>
          <h3>Writing</h3>
          <ul>
            <li>{tx.v1}</li>
            <li>{tx.v2}{' '}<b>Cut / Copy / Paste</b>{' '}{tx.v3}</li>
          </ul>
        </>
      )}
      <h3>Settings · Hide · Submit</h3>
      <ul>
        <li><b>Settings</b>{tx.c1}</li>
        <li><b>Hide</b>{' '}{tx.c2}{' '}<b>Submit</b>{' '}{tx.c3}</li>
        <li><b>{tx.thoat}</b>{tx.c4}</li>
      </ul>
    </div>
  );
}
