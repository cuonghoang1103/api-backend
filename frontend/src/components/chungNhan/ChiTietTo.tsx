'use client';

import './chungNhan.css';
import Link from 'next/link';
import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { TREN_TO, mienTru, ngay, tepCua, type NN, type To } from './chu';
import { useNN } from './dungNN';
import NutNN from './NutNN';
import ToGiay from './ToGiay';

const CHU = {
  vi: { ve: 'Về Chứng nhận', pdf: 'Tải PDF khổ A4', anh: 'Tải ảnh', chep: 'Chép đường dẫn', daChep: 'Đã chép', that: 'Tờ này là thật', kiem: 'Kiểm tra tờ giấy', kiemPhu: 'Quét mã, hoặc mở', qr: 'Mã QR mở trang kiểm tra tờ này',
    thatPhu: (t: string, n: string) => `Do cuongthai.com cấp cho ${t} ngày ${n} và còn hiệu lực.` },
  en: { ve: 'Back to Certificates', pdf: 'Download A4 PDF', anh: 'Download image', chep: 'Copy link', daChep: 'Copied', that: 'This certificate is genuine', kiem: 'Verify it', kiemPhu: 'Scan the code, or open', qr: 'QR code that opens this verification page',
    thatPhu: (t: string, n: string) => `Issued by cuongthai.com to ${t} on ${n} and still valid.` },
};

export default function ChiTietTo({ to, nnDau }: { to: To; nnDau: NN }) {
  const [nn, doi] = useNN(nnDau); const [chep, setChep] = useState(false); const g = CHU[nn]; const ma = to.certificateNumber;
  const url = `https://cuongthai.com/certificates/${ma}`;
  const chepUrl = async () => { try { await navigator.clipboard.writeText(`${url}?nn=${nn}`); setChep(true); setTimeout(() => setChep(false), 1800); } catch { window.prompt(g.chep, `${url}?nn=${nn}`); } };
  return (
    <div className="cn" data-nen-tran="trang" lang={nn}>
      <div className="bao" style={{ paddingBottom: 0 }}><header className="dau"><Link className="nut" href="/certificates/my">{g.ve}</Link><NutNN nn={nn} doi={doi} /></header></div>
      <section className="san"><ToGiay to={to} nn={nn} /></section>
      <div className="bao">
        <div className="viec">
          <a className="nut chinh" href={tepCua(ma, 'to.pdf', nn, true)} download>{g.pdf}</a>
          <a className="nut" href={tepCua(ma, 'to.png', nn, true)} download>{g.anh}</a>
          <button type="button" className={`nut${chep ? ' xong' : ''}`} onClick={chepUrl} aria-live="polite">{chep ? g.daChep : g.chep}</button>
        </div>
        <div className="hai">
          <div className="that">
            <i><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M4 11.5 9 16.5 18 6" /></svg></i>
            <div><h1 style={{ fontSize: 26 }}>{g.that}</h1><p className="phu">{g.thatPhu(to.userName || TREN_TO[nn].an, ngay(to.issuedAt, nn))}</p></div>
          </div>
          <div className="ben"><section><h2>{g.kiem}</h2><div className="qr"><div className="o" role="img" aria-label={g.qr}><QRCodeSVG value={url} level="M" /></div><div style={{ minWidth: 0 }}><span className="ma">{ma}</span><p className="phu" style={{ marginTop: 4 }}>{g.kiemPhu} <span style={{ overflowWrap: 'anywhere' }}>cuongthai.com/certificates/{ma}</span></p></div></div></section></div>
        </div>
        <p className="luu">{mienTru(to.theoMonFptu, nn)}</p>
      </div>
    </div>
  );
}
