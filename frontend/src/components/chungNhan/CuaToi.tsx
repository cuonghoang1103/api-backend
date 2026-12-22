'use client';

import './chungNhan.css';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { certificatesApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { mienTru, ngay, phan, tenLoai, type NN, type To } from './chu';
import { useNN } from './dungNN';
import NutNN from './NutNN';
import ToGiay from './ToGiay';

const CHU = {
  vi: { h: 'Chứng nhận', dang: 'Đang tải…', trong: 'Bạn chưa có tờ nào. Học đủ bài của một khoá thì tờ đầu tiên nằm ở đây.', hoc: 'Học tiếp', loi: 'Chưa tải được danh sách.', lai: 'Thử lại' },
  en: { h: 'Certificates', dang: 'Loading…', trong: 'No certificates yet. Finish every lesson of a course and your first one appears here.', hoc: 'Continue learning', loi: 'Could not load the list.', lai: 'Try again' },
};
export default function CuaToi({ nnDau }: { nnDau: NN }) {
  const [nn, doi] = useNN(nnDau); const g = CHU[nn]; const router = useRouter();
  const { status } = useSession(); const { isAuthenticated, isLoading } = useAuthStore();
  const [ds, setDs] = useState<To[] | null>(null); const [loi, setLoi] = useState(false); const [lan, setLan] = useState(0);
  const cho = isLoading || status === 'loading'; const vao = isAuthenticated || status === 'authenticated';
  useEffect(() => {
    if (cho) return; if (!vao) { router.push('/login?callbackUrl=/certificates/my'); return; }
    let con = true; setLoi(false);
    certificatesApi.getMyCertificates().then((r) => { if (con) setDs((r.data?.data as To[]) ?? []); }).catch(() => { if (con) setLoi(true); });
    return () => { con = false; };
  }, [cho, vao, router, lan]);
  return (
    <div className="cn" data-nen-tran="trang" lang={nn}><div className="bao">
      <header className="dau"><h1>{g.h}</h1><NutNN nn={nn} doi={doi} /></header>
      {loi ? <div role="alert"><p className="phu">{g.loi}</p><button type="button" className="nut" style={{ marginTop: 16 }} onClick={() => setLan(lan + 1)}>{g.lai}</button></div>
        : !ds ? <p className="phu" role="status">{g.dang}</p>
          : !ds.length ? <div><p className="phu">{g.trong}</p><Link className="nut chinh" style={{ marginTop: 20 }} href="/my-courses">{g.hoc}</Link></div>
            : <div className="luoi">{ds.map((t) => <Link key={t.certificateNumber} className="the" href={`/certificates/${t.certificateNumber}`}><ToGiay to={t} nn={nn} /><h3>{phan(t.courseTitle, nn)}</h3><p className="phu">{tenLoai(t, nn)}, {ngay(t.issuedAt, nn)}</p></Link>)}</div>}
      <p className="luu">{mienTru(true, nn)}</p>
    </div></div>
  );
}
