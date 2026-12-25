'use client';

import './chungNhan.css';
import Link from 'next/link';
import NenTran from '@/components/common/NenTran';
import { useCallback, useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useSession } from 'next-auth/react';
import { useAuthStore } from '@/store/authStore';
import { TREN_TO, coNoiDung, mienTru, ngay, phan, tepCua, tieuDeChiaSe, type NN, type ToDu, type ToTra } from './chu';
import { useNN } from './dungNN';
import { cnApi } from './goi';
import NutCv from './NutCv';
import NutNN from './NutNN';
import ToGiay from './ToGiay';

const CHU = {
  vi: {
    ve: 'Về Chứng nhận', veKhach: 'Kiểm tra tờ khác', pdf: 'Tải PDF khổ A4', anh: 'Tải ảnh', chep: 'Chép đường dẫn', daChep: 'Đã chép', linkedin: 'Thêm vào LinkedIn', dau: 'Xem lại lúc đóng dấu',
    that: 'Tờ này là thật', thatPhu: (t: string, n: string) => `Do cuongthai.com cấp cho ${t} ngày ${n} và còn hiệu lực.`, diem: 'Điểm dưới đây lấy thẳng từ bài làm.', diemH: 'Điểm quiz từng chương', them: (n: number) => `Xem đủ ${n} chương`,
    cach: 'Tờ này có được thế nào', cachMoi: (b: number) => `Học đủ ${b} bài và đạt quiz của mọi chương từ 80%. Câu nâng cao không tính. Quiz làm lại được, lấy lần tốt nhất. Đây là quiz trực tuyến, không có người giám sát.`,
    cachCu: 'Tờ cấp trước ngày 23/12/2026, theo số bài đã đánh dấu học xong. Lúc đó web chưa tính điểm quiz.',
    kiem: 'Kiểm tra tờ giấy', qr: 'Mã QR mở trang kiểm tra tờ này', kiemPhu: 'Quét mã, hoặc gõ số này tại', gui: 'Khi gửi đường dẫn', guiPhu: 'Facebook, Zalo, LinkedIn hiện đúng tờ này.',
    ai: 'Ai xem được', kin: 'Để riêng tư', kinPhu: 'Người có đường dẫn chỉ thấy là tờ này đang riêng tư.', tim: 'Cho máy tìm kiếm thấy', timPhu: 'Google có thể hiện tờ này khi người ta tìm tên bạn.', loiLuu: 'Chưa lưu được, thử lại.',
    khoa: (t: string) => `Khoá ${t}`, khoaPhu: (b: number) => `${b} bài.`, xemKhoa: 'Xem khoá học',
    hThu: 'Tờ này đã bị thu hồi', pThu: (t: string, k: string, a: string, b: string) => `Tờ ${k} cấp cho ${t} ngày ${a} không còn hiệu lực từ ngày ${b}.`, lyDo: 'Lý do',
    hKin: 'Tờ này đang để riêng tư', pKin: (m: string) => `Mã ${m} có thật, nhưng chủ tờ chưa cho người khác xem. Hãy hỏi họ mở công khai.`, kinChu: 'Đang riêng tư, chỉ bạn xem được', kinChuPhu: 'Muốn người khác kiểm được thì tắt "Để riêng tư" ở mục Ai xem được.',
  },
  en: {
    ve: 'Back to Certificates', veKhach: 'Verify another', pdf: 'Download A4 PDF', anh: 'Download image', chep: 'Copy link', daChep: 'Copied', linkedin: 'Add to LinkedIn', dau: 'Replay the stamp',
    that: 'This certificate is genuine', thatPhu: (t: string, n: string) => `Issued by cuongthai.com to ${t} on ${n} and still valid.`, diem: 'The scores below come straight from the quizzes.', diemH: 'Quiz score by chapter', them: (n: number) => `Show all ${n} chapters`,
    cach: 'How it was earned', cachMoi: (b: number) => `Completed all ${b} lessons and scored at least 80% in every chapter quiz. Advanced questions are not counted. Quizzes can be retaken and the best attempt counts. They are taken online without a proctor.`,
    cachCu: 'Issued before 23 December 2026, based on lessons marked as completed. Quiz scores were not counted at that time.',
    kiem: 'Verify it', qr: 'QR code that opens this verification page', kiemPhu: 'Scan the code, or enter this number at', gui: 'When you share the link', guiPhu: 'Facebook, Zalo and LinkedIn show this certificate.',
    ai: 'Who can see it', kin: 'Keep it private', kinPhu: 'People with the link only see that this certificate is private.', tim: 'Let search engines find it', timPhu: 'Google may show this certificate when people search for your name.', loiLuu: 'Not saved. Try again.',
    khoa: (t: string) => `The ${t} course`, khoaPhu: (b: number) => `${b} lessons.`, xemKhoa: 'View the course',
    hThu: 'This certificate was revoked', pThu: (t: string, k: string, a: string, b: string) => `The ${k} certificate issued to ${t} on ${a} is no longer valid as of ${b}.`, lyDo: 'Reason',
    hKin: 'This certificate is private', pKin: (m: string) => `Number ${m} exists, but its owner has not made it public. Ask them to share it.`, kinChu: 'Private, only you can see this', kinChuPhu: 'To let others verify it, turn off "Keep it private" under Who can see it.',
  },
};
const Tich = () => <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M4 11.5 9 16.5 18 6" /></svg>;
const Khoa = () => <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><rect x="3.5" y="9" width="13" height="8.5" rx="2" /><path d="M6.5 9V6a3.5 3.5 0 0 1 7 0v3" /></svg>;
const Cheo = () => <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M5 5 15 15M15 5 5 15" /></svg>;

function CongTac({ bat, doi, ten, phu, tat }: { bat: boolean; doi: (b: boolean) => void; ten: string; phu: string; tat?: boolean }) {
  return <button type="button" role="switch" aria-checked={bat} disabled={tat} className="ct" onClick={() => doi(!bat)}><span><b>{ten}</b><small>{phu}</small></span><i aria-hidden="true" /></button>;
}

export default function ChiTietTo({ dau, nnDau }: { dau: ToTra; nnDau: NN }) {
  const [nn, doi] = useNN(nnDau); const g = CHU[nn]; const [t, setT] = useState<ToTra>(dau); const ma = dau.certificateNumber;
  const { isAuthenticated } = useAuthStore(); const { status } = useSession(); const vao = isAuthenticated || status === 'authenticated';
  const [dap, setDap] = useState<'cho' | 'dap' | undefined>(); const hen = useRef<ReturnType<typeof setTimeout>>(); const [loi, setLoi] = useState(false); const [ban, setBan] = useState(false);
  const dongDau = useCallback((sau: number) => { clearTimeout(hen.current); setDap('cho'); hen.current = setTimeout(() => setDap('dap'), sau); }, []);
  useEffect(() => () => clearTimeout(hen.current), []);
  // Máy chủ dựng bản cho người lạ. Nếu người đang mở là chủ thì thêm phần của chủ sau khi trang chạy.
  useEffect(() => {
    if (!vao) return; let con = true;
    cnApi.cuaToi(ma).then((c) => { if (!con) return; setT(c); if (!c.daXem && c.trangThai !== 'THU_HOI') { dongDau(350); cnApi.sua(ma, { daXem: true }).catch(() => {}); } }).catch(() => { /* không phải tờ của mình */ });
    return () => { con = false; };
  }, [vao, ma, dongDau]);
  const chu = coNoiDung(t) && t.laChu === true;
  const luu = async (d: Parameters<typeof cnApi.sua>[1]) => { if (ban) return; setBan(true); setLoi(false); try { setT(await cnApi.sua(ma, d)); } catch { setLoi(true); } finally { setBan(false); } };
  const khung = (than: React.ReactNode, giay?: React.ReactNode) => (
    <div className="cn" data-nen-tran="trang" lang={nn}><NenTran />
      <div className="bao" style={{ paddingBottom: 0 }}><header className="dau"><Link className="nut" href={chu ? '/certificates/my' : '/kiem-tra'}>{chu ? g.ve : g.veKhach}</Link><NutNN nn={nn} doi={doi} /></header></div>
      {giay}<div className="bao">{than}</div>
    </div>
  );
  if (!coNoiDung(t)) return khung(<div className="giua that kin"><i><Khoa /></i><div><h1>{g.hKin}</h1><p className="phu" style={{ overflowWrap: 'anywhere' }}>{g.pKin(ma)}</p></div></div>);
  const ten = t.userName || TREN_TO[nn].an; const khoa = phan(t.courseTitle, nn);
  if (t.trangThai === 'THU_HOI') return khung(
    <><div className="giua that hong"><i><Cheo /></i><div><h1>{g.hThu}</h1><p className="phu">{g.pThu(ten, khoa, ngay(t.issuedAt, nn), ngay(t.thuHoiLuc, nn))}</p><p style={{ marginTop: 14 }}><b>{g.lyDo}:</b> {phan(t.thuHoiLyDo, nn)}</p><p className="phu ma" style={{ marginTop: 14 }}>{ma}</p></div></div><p className="luu">{mienTru(t.theoMonFptu, nn)}</p></>,
  );
  return <CoTo t={t} {...{ nn, g, chu, ten, khoa, dap, dongDau, luu, loi, ban, khung, setT }} />;
}

function CoTo({ t, nn, g, chu, ten, khoa, dap, dongDau, luu, loi, ban, khung, setT }: { t: ToDu; nn: NN; g: (typeof CHU)[NN]; chu: boolean; ten: string; khoa: string; dap?: 'cho' | 'dap'; dongDau: (n: number) => void; luu: (d: Parameters<typeof cnApi.sua>[1]) => void; loi: boolean; ban: boolean; khung: (a: React.ReactNode, b?: React.ReactNode) => JSX.Element; setT: (t: ToDu) => void }) {
  const ma = t.certificateNumber; const url = `https://cuongthai.com/certificates/${ma}`; const kin = t.trangThai === 'RIENG_TU';
  const [chep, setChep] = useState(false); const [het, setHet] = useState(false); const p = t.diemPhan ?? [];
  const chepUrl = async () => { try { await navigator.clipboard.writeText(`${url}?nn=${nn}`); setChep(true); setTimeout(() => setChep(false), 1800); } catch { window.prompt(g.chep, `${url}?nn=${nn}`); } };
  const d = t.issuedAt ? new Date(new Date(t.issuedAt).getTime() + 7 * 3600_000) : null;
  const linkedin = `https://www.linkedin.com/profile/add?${new URLSearchParams({ startTask: 'CERTIFICATION_NAME', name: khoa, organizationName: 'CuongThai', ...(d ? { issueYear: String(d.getUTCFullYear()), issueMonth: String(d.getUTCMonth() + 1) } : {}), certUrl: `${url}?nn=${nn}`, certId: ma })}`;
  return khung(
    <>
      <div className="viec">
        <a className="nut chinh" href={tepCua(ma, 'to.pdf', nn, true)} download>{g.pdf}</a>
        <a className="nut" href={tepCua(ma, 'to.png', nn, true)} download>{g.anh}</a>
        {!kin && <button type="button" className={`nut${chep ? ' xong' : ''}`} onClick={chepUrl}><span aria-live="polite">{chep ? g.daChep : g.chep}</span></button>}
        {chu && <>
          {!kin && <a className="nut" href={linkedin} target="_blank" rel="noopener noreferrer">{g.linkedin}</a>}
          <NutCv co={t.trongCv === true} nn={nn} ten={khoa} doi={async (co) => { const r = await cnApi.cv(ma, co, nn); setT({ ...t, trongCv: r.trongCv }); return r.trongCv; }} />
          <button type="button" className="nut day" onClick={() => dongDau(500)}>{g.dau}</button>
        </>}
      </div>
      <div className="hai">
        <div>
          <div className={`that${kin ? ' kin' : ''}`}><i>{kin ? <Khoa /> : <Tich />}</i><div><h1 className="nho">{kin ? g.kinChu : g.that}</h1><p className="phu">{kin ? g.kinChuPhu : `${g.thatPhu(ten, ngay(t.issuedAt, nn))}${p.length ? ` ${g.diem}` : ''}`}</p></div></div>
          {p.length > 0 && <>
            <dl className="kn" aria-label={g.diemH}>{(het ? p : p.slice(0, 8)).map((k, i) => <div key={i}><dt>{phan(k.ten, nn)}</dt><dd className="thanh" aria-hidden="true"><b style={{ width: `${k.phanTram}%` }} /></dd><dd>{k.phanTram}%</dd></div>)}</dl>
            {p.length > 8 && !het && <button type="button" className="nut" style={{ marginTop: 16 }} onClick={() => setHet(true)}>{g.them(p.length)}</button>}
          </>}
          <section className="muc"><h2>{g.cach}</h2><p className="phu">{t.soBai ? g.cachMoi(t.soBai) : g.cachCu}</p></section>
        </div>
        <div className="ben">
          <section><h2>{g.kiem}</h2><div className="qr"><div className="o" role="img" aria-label={g.qr}><QRCodeSVG value={url} level="M" /></div><div style={{ minWidth: 0 }}><span className="ma">{ma}</span><p className="phu" style={{ marginTop: 4 }}>{g.kiemPhu} <a className="lk" href="/kiem-tra">cuongthai.com/<wbr /><span style={{ whiteSpace: 'nowrap' }}>kiem-tra</span></a></p></div></div></section>
          {chu && <section><h2>{g.ai}</h2><CongTac bat={kin} tat={ban} ten={g.kin} phu={g.kinPhu} doi={(b) => luu({ hienThi: b ? 'RIENG_TU' : 'CONG_KHAI' })} />{!kin && <CongTac bat={t.choTimKiem === true} tat={ban} ten={g.tim} phu={g.timPhu} doi={(b) => luu({ choTimKiem: b })} />}{loi && <p role="alert" className="loi">{g.loiLuu}</p>}</section>}
          {chu && !kin && <section><h2>{g.gui}</h2><p className="phu" style={{ marginTop: 6 }}>{g.guiPhu}</p><div className="xem"><div className="khung"><ToGiay to={t} nn={nn} /></div><div className="chuw"><span className="phu">cuongthai.com</span><h3>{tieuDeChiaSe(t, nn)}</h3></div></div></section>}
          {!chu && t.khoaSlug && <section><h2>{g.khoa(khoa)}</h2>{t.soBai ? <p className="phu" style={{ marginTop: 6 }}>{g.khoaPhu(t.soBai)}</p> : null}<Link className="nut" style={{ marginTop: 16 }} href={`/courses/${t.khoaSlug}`}>{g.xemKhoa}</Link></section>}
        </div>
      </div>
      <p className="luu">{mienTru(t.theoMonFptu, nn)}</p>
    </>,
    <section className="san"><ToGiay to={t} nn={nn} dap={dap} /></section>,
  );
}
