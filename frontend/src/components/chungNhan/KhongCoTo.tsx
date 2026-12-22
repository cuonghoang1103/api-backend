'use client';

import './chungNhan.css';
import Link from 'next/link';
import type { NN } from './chu';
import { useNN } from './dungNN';
import NutNN from './NutNN';

const CHU = {
  vi: { h: 'Không tìm thấy tờ này', p: (m: string) => `Không có chứng nhận nào của cuongthai.com mang mã ${m}. Kiểm lại từng ký tự, chữ O và số 0 dễ nhầm nhau.`, hLoi: 'Chưa kiểm tra được', pLoi: 'Máy chủ chưa trả lời, hoặc bạn vừa tra quá nhiều lần. Tờ giấy có thể vẫn đúng, thử lại sau ít phút.', lai: 'Thử lại', khoa: 'Xem các khoá học' },
  en: { h: 'No certificate found', p: (m: string) => `No cuongthai.com certificate has the number ${m}. Check each character: the letter O and the digit 0 are easy to mix up.`, hLoi: 'Could not check right now', pLoi: 'The server did not answer, or you have looked up too many numbers. The certificate may still be valid. Try again in a few minutes.', lai: 'Try again', khoa: 'Browse courses' },
};
export default function KhongCoTo({ loi, ma, nnDau }: { loi: boolean; ma: string; nnDau: NN }) {
  const [nn, doi] = useNN(nnDau); const g = CHU[nn];
  return (
    <div className="cn" data-nen-tran="trang" lang={nn}><div className="bao">
      <header className="dau"><span /><NutNN nn={nn} doi={doi} /></header>
      <div className="giua"><h1>{loi ? g.hLoi : g.h}</h1><p className="phu" style={{ overflowWrap: 'anywhere' }}>{loi ? g.pLoi : g.p(ma)}</p>
        <div className="hangnut">{loi && <button type="button" className="nut chinh" onClick={() => window.location.reload()}>{g.lai}</button>}<Link className="nut" href="/courses">{g.khoa}</Link></div></div>
    </div></div>
  );
}
