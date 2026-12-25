'use client';

import './chungNhan.css';
import { useRouter } from 'next/navigation';
import NenTran from '@/components/common/NenTran';
import { useState, type FormEvent } from 'react';
import { gonMa, mienTru, type NN } from './chu';
import { useNN } from './dungNN';
import NutNN from './NutNN';

const CHU = {
  vi: {
    h: 'Kiểm tra chứng nhận', p: 'Gõ mã in ở góc dưới bên trái tờ giấy, hoặc dán cả đường dẫn.', nhan: 'Mã chứng nhận', nut: 'Kiểm tra', trong: 'Bạn chưa gõ mã.',
    hKhong: 'Không tìm thấy tờ này', pKhong: (m: string) => `Không có chứng nhận nào của cuongthai.com mang mã ${m}. Kiểm lại từng ký tự rồi gõ lại. Mã mới không dùng số 0, số 1 và chữ O, I, L.`,
    hLoi: 'Chưa kiểm tra được', pLoi: 'Máy chủ chưa trả lời, hoặc bạn vừa tra sai quá nhiều lần. Tờ giấy có thể vẫn đúng, thử lại sau ít phút.',
  },
  en: {
    h: 'Verify a certificate', p: 'Enter the number printed at the bottom left of the certificate, or paste the whole link.', nhan: 'Certificate number', nut: 'Verify', trong: 'Enter a number first.',
    hKhong: 'No certificate found', pKhong: (m: string) => `No cuongthai.com certificate has the number ${m}. Check each character and try again. New numbers never use the digits 0 and 1 or the letters O, I and L.`,
    hLoi: 'Could not check right now', pLoi: 'The server did not answer, or you have entered too many wrong numbers. The certificate may still be valid. Try again in a few minutes.',
  },
};
export default function KiemTra({ ketQua, ma = '', nnDau }: { ketQua?: 'khong-co' | 'loi'; ma?: string; nnDau: NN }) {
  const [nn, doi] = useNN(nnDau); const g = CHU[nn]; const router = useRouter(); const [o, setO] = useState(ma); const [trong, setTrong] = useState(false);
  const gui = (e: FormEvent) => {
    e.preventDefault(); const m = gonMa(o); if (!m) { setTrong(true); return; }
    // Đúng mã đang mở mà bấm lại (thử lại sau lỗi) thì tải lại trang; router.push cùng đường dẫn không làm gì.
    if (ketQua && m === gonMa(ma)) window.location.reload(); else router.push(`/certificates/${encodeURIComponent(m)}?nn=${nn}`);
  };
  return (
    <div className="cn" data-nen-tran="trang" lang={nn}><NenTran /><div className="bao">
      <header className="dau"><span /><NutNN nn={nn} doi={doi} /></header>
      <div className="giua">
        <h1>{ketQua === 'khong-co' ? g.hKhong : ketQua === 'loi' ? g.hLoi : g.h}</h1>
        <p className="phu" role={ketQua ? 'alert' : undefined} style={{ overflowWrap: 'anywhere' }}>{ketQua === 'khong-co' ? g.pKhong(ma) : ketQua === 'loi' ? g.pLoi : g.p}</p>
        {/* action + name: bấm trước khi trang chạy xong mã (mạng chậm) thì trình duyệt tự gửi, app/kiem-tra/page.tsx chuyển tới đúng tờ. */}
        <form className="go" action="/kiem-tra" method="get" onSubmit={gui} noValidate>
          <label>{g.nhan}<input type="text" name="ma" value={o} onChange={(e) => { setO(e.target.value); setTrong(false); }} placeholder="CT-2026-7K3F9A2M" autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-invalid={trong} aria-describedby={trong ? 'cn-trong' : undefined} /></label>
          <button className="nut chinh" type="submit">{g.nut}</button>
        </form>
        {trong && <p id="cn-trong" role="alert" className="loi">{g.trong}</p>}
      </div>
      <p className="luu">{mienTru(true, nn)}</p>
    </div></div>
  );
}
