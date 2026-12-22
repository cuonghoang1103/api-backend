import type { CSSProperties } from 'react';
import { NGUOI_SOAN, TREN_TO, lyDo, ngay, phan, tenLoai, tepCua, type NN, type To } from './chu';
import { coChuTo } from './coChu';

const ANH = '/chung-nhan/anh/';
export function dauCua(t: Pick<To, 'loai' | 'hang'>, nn: NN): { src: string; lop: string } {
  if (t.loai === 'GIAI') return { src: `${ANH}huy-${Math.min(3, Math.max(1, t.hang ?? 1))}.webp`, lop: 'con huy' };
  const ten = t.loai === 'HOAN_THANH' ? 'giay' : t.loai === 'DAT' ? 'vang' : 'xanh';
  return { src: `${ANH}dau-${ten}${nn === 'en' ? '-en' : ''}.webp`, lop: ten === 'giay' ? 'con giay' : 'con' };
}

interface Props {
  to: To; nn: NN;
  /** Tờ đang in dở: phần trăm đã in. Không truyền ⇒ tờ đã cấp. */
  phanTram?: number;
  hoaVan?: string; dap?: 'cho' | 'dap'; lop?: string;
}
/** Tờ giấy 1485 × 1050. Mọi cỡ tính theo bề rộng tờ nên thu nhỏ vẫn đúng bố cục. */
export default function ToGiay({ to, nn, phanTram, hoaVan, dap, lop = '' }: Props) {
  const g = TREN_TO[nn]; const ten = to.userName || g.an; const khoa = phan(to.courseTitle, nn); const loai = tenLoai(to, nn); const ly = lyDo(to, nn);
  const co = coChuTo({ ten, khoa, lyDo: ly, loai }); const dau = dauCua(to, nn); const doDang = phanTram != null;
  const hv = hoaVan ?? tepCua(to.certificateNumber, 'hoa-van.webp', 'vi').split('?')[0];
  const kieu = { '--ten': `${co.ten * co.k}cqw`, '--kh': `${co.kh * co.k}cqw`, '--loai': `${co.loai * co.k}cqw`, '--k': co.k } as CSSProperties;
  const than = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="hv" src={hv} alt="" decoding="async" />
      <div className="chu"><div className="hieu">CuongThai</div><div className="loai">{loai}</div><div className="trao">{g.trao}</div><div className="ten">{ten}</div><div className="vi">{ly}</div><div className="kh">{khoa}</div></div>
      {dap !== 'cho' && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className={dau.lop + (dap === 'dap' ? ' dap' : '')} src={dau.src} alt="" decoding="async" />
      )}
      <div className="chan">
        <div>{doDang ? <><b>{nn === 'vi' ? 'Ngày cấp' : 'Issue date'}</b>{nn === 'vi' ? 'Mã kiểm tra' : 'Certificate number'}</> : <><b>{ngay(to.issuedAt, nn)}</b>{to.certificateNumber}</>}</div>
        <div><b>{NGUOI_SOAN}</b>{g.soan}</div>
      </div>
    </>
  );
  const nhan = doDang ? (nn === 'vi' ? `Tờ ${khoa}, đã in ${phanTram}%` : `${khoa} certificate, ${phanTram}% printed`) : [loai, ten, ly, khoa, ngay(to.issuedAt, nn), to.certificateNumber].join('. ');
  return (
    <div className={`to ${dap === 'dap' ? 'rung' : ''} ${lop}`} role="img" aria-label={nhan} lang={nn} style={kieu}>
      {doDang ? (
        <>
          <div className="lop mo">{than}</div>
          <div className="lop" style={{ clipPath: `inset(0 ${100 - phanTram}% 0 0)` }}>{than}</div>
          <div className="mep" style={{ left: `${phanTram}%` }} />
        </>
      ) : than}
    </div>
  );
}
