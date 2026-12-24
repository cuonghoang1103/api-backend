'use client';

import './chungNhan.css';
import Link from 'next/link';
import NenTran from '@/components/common/NenTran';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useCallback, useEffect, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { TREN_TO, mienTru, ngay, phan, tenLoai, type NN, type To } from './chu';
import { useNN } from './dungNN';
import { cnApi, type DangIn, type TongQuan } from './goi';
import NgoaiCap from './NgoaiCap';
import NutCv from './NutCv';
import NutNN from './NutNN';
import ToGiay from './ToGiay';

const CHU = {
  vi: {
    h: 'Chứng nhận', dang: 'Đang tải tờ của bạn…', loi: 'Chưa tải được trang này.', lai: 'Thử lại',
    inDuoc: (p: number) => `Tờ này đã in được ${p}%`, inPhu: 'Học tới đâu, tờ giấy in tới đó. In đủ thì được đóng dấu và mang tên bạn.',
    duBai: (n: number) => `Học đủ ${n} bài`, xongBai: (n: number) => `Đã xong ${n} bài`, quiz: (n: number) => `Quiz mỗi chương từ ${n}%`, quizPhu: (d: number, t: number) => `Đạt ${d} trên ${t} chương. Làm lại bao nhiêu lần cũng được`, conQuiz: (t: string) => `Còn thiếu: ${t}`, quizCu: 'Quiz làm trước 22/12/2026 chưa được lưu điểm, làm lại một lượt là được.',
    hocTiep: (t: string) => `Học tiếp ${t}`, lamQuiz: 'Làm quiz còn thiếu', nhan: 'Nhận tờ này', nhanLoi: 'Chưa cấp được, thử lại sau ít phút.',
    moi: (k: string) => k, moiPhu: (n: string) => `Tờ mới nhất của bạn, cấp ngày ${n}. Ai có đường dẫn đều kiểm được.`, moiKin: (n: string) => `Tờ mới nhất của bạn, cấp ngày ${n}. Đang để riêng tư.`, quizTb: (n: number) => `Quiz trung bình ${n}%`, quizTbPhu: 'Mỗi chương từ 80%, lấy lần làm tốt nhất. Câu nâng cao không tính.', boBai: 'Học đủ các bài của khoá', capCu: 'Cấp trước ngày 23/12/2026', mo: 'Mở tờ này', biThu: 'Đã thu hồi', kin: 'Riêng tư',
    batDau: 'Tờ đầu tiên của bạn bắt đầu ở đây', batDauPhu: 'Chọn một khoá. Học xong bài nào, tờ giấy in thêm phần đó. Đủ bài và đạt quiz thì được đóng dấu.', chon: (t: string) => `Bắt đầu ${t}`, khoaKhac: 'Xem mọi khoá', goiY: 'Bắt đầu từ một khoá', goiYPhu: 'Bốn khoá đầu của lộ trình, học miễn phí', soBai: (n: number) => `${n} bài`,
    daNhan: 'Đã nhận', soTo: (n: number) => `${n} tờ`, dangIn: 'Đang in dở', dangInPhu: (n: number) => (n > 1 ? `Lấy từ ${n} khoá bạn đang học, tờ gần xong đứng trước` : 'Khoá bạn đang học'), con: (n: number) => (n > 0 ? `Còn ${n} bài` : 'Còn quiz chưa đạt'),
    bon: 'Bốn loại, khó dần', loai: [['Hoàn thành', 'Học đủ bài và quiz các chương từ 80%. Câu nâng cao không tính.'], ['Đạt', 'Qua bài kiểm tra cuối khoá: đề trộn, có giờ, không hỏi AI. Trên giấy có điểm.'], ['Lộ trình', 'Đạt mọi khoá bắt buộc của một nghề và nộp một dự án.'], ['Giải thưởng', 'Ba hạng đầu mỗi vòng thi tuần.']], sapMo: 'Sắp mở', anh: ['Dấu dập nổi trên giấy', 'Dấu nhũ vàng', 'Dấu nhũ xanh', 'Huy chương'],
    thieuTen: 'Hồ sơ của bạn chưa có họ tên, nên tờ chứng nhận sẽ ghi "Học viên CuongThai". Tên được chụp lại lúc cấp, hãy điền trước khi học xong.', themTen: 'Điền họ tên', kiemKhac: 'Kiểm tra một tờ của người khác',
  },
  en: {
    h: 'Certificates', dang: 'Loading your certificates…', loi: 'Could not load this page.', lai: 'Try again',
    inDuoc: (p: number) => `${p}% of this certificate is printed`, inPhu: 'It prints as you learn. Once complete, it is stamped and carries your name.',
    duBai: (n: number) => `Complete all ${n} lessons`, xongBai: (n: number) => (n === 1 ? '1 lesson done' : `${n} lessons done`), quiz: (n: number) => `At least ${n}% in every chapter quiz`, quizPhu: (d: number, t: number) => `${d} of ${t} chapters passed. Retake as often as you like`, conQuiz: (t: string) => `Still to pass: ${t}`, quizCu: 'Quiz scores from before 22 December 2026 were not saved, so one more attempt is all it takes.',
    hocTiep: (t: string) => `Continue ${t}`, lamQuiz: 'Take the remaining quizzes', nhan: 'Claim this certificate', nhanLoi: 'Could not issue it. Try again in a few minutes.',
    moi: (k: string) => k, moiPhu: (n: string) => `Your newest certificate, issued on ${n}. Anyone with the link can verify it.`, moiKin: (n: string) => `Your newest certificate, issued on ${n}. It is private.`, quizTb: (n: number) => `Average quiz score ${n}%`, quizTbPhu: 'At least 80% in every chapter, best attempt counts. Advanced questions are not counted.', boBai: 'Completed every lesson of the course', capCu: 'Issued before 23 December 2026', mo: 'Open it', biThu: 'Revoked', kin: 'Private',
    batDau: 'Your first certificate starts here', batDauPhu: 'Pick a course. Each lesson you finish prints a little more. Complete the lessons, pass the quizzes and it gets stamped.', chon: (t: string) => `Start ${t}`, khoaKhac: 'Browse all courses', goiY: 'Start with a course', goiYPhu: 'The first four courses of the learning path, free to take', soBai: (n: number) => `${n} lessons`,
    daNhan: 'Earned', soTo: (n: number) => (n === 1 ? '1 certificate' : `${n} certificates`), dangIn: 'In progress', dangInPhu: (n: number) => (n > 1 ? `From the ${n} courses you are taking, closest to done first` : 'The course you are taking'), con: (n: number) => (n > 0 ? (n === 1 ? '1 lesson left' : `${n} lessons left`) : 'Quizzes left to pass'),
    bon: 'Four kinds, each harder', loai: [['Completion', 'Complete the lessons and score at least 80% in every chapter quiz. Advanced questions are not counted.'], ['Achievement', 'Pass the final exam: random questions, timed, no AI help. The score is printed on the certificate.'], ['Learning path', 'Pass every required course for a role and submit a project.'], ['Award', 'The top three of each weekly contest.']], sapMo: 'Coming soon', anh: ['Seal embossed on paper', 'Gold foil seal', 'Blue foil seal', 'Medal'],
    thieuTen: 'Your profile has no full name yet, so certificates will read "CuongThai learner". The name is fixed when a certificate is issued, so add it before you finish.', themTen: 'Add your name', kiemKhac: "Verify someone else's certificate",
  },
};
type G = (typeof CHU)[NN];
const toCua = (d: { title: string; theoMonFptu?: boolean }, ten: string): To => ({ certificateNumber: '', issuedAt: null, courseTitle: d.title, userName: ten, loai: 'HOAN_THANH', soBai: null, diem: null, hang: null, theoMonFptu: d.theoMonFptu === true });
const hvCua = (i: number) => `/chung-nhan/anh/hv-01${(((i % 5) + 5) % 5) + 1}.webp`;
const Tich = () => <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M2 6.5 5 9.2 10 3" /></svg>;
const Dk = ({ r, t, p }: { r: boolean; t: string; p: string }) => <li><i className={r ? 'r' : ''}>{r && <Tich />}</i><div>{t}<small>{p}</small></div></li>;

export default function CuaToi({ nnDau }: { nnDau: NN }) {
  const [nn, doi] = useNN(nnDau); const g = CHU[nn]; const router = useRouter();
  const { status } = useSession(); const { isAuthenticated, isLoading } = useAuthStore();
  const [d, setD] = useState<TongQuan | null>(null); const [loi, setLoi] = useState(false);
  const cho = isLoading || status === 'loading'; const vao = isAuthenticated || status === 'authenticated';
  const tai = useCallback(async () => { setLoi(false); try { setD(await cnApi.tongQuan()); } catch { setLoi(true); } }, []);
  useEffect(() => { if (cho) return; if (!vao) { router.push('/login?callbackUrl=/certificates/my'); return; } void tai(); }, [cho, vao, router, tai]);
  return (
    <div className="cn" data-nen-tran="trang" lang={nn}><NenTran /><div className="bao">
      <header className="dau"><h1>{g.h}</h1><NutNN nn={nn} doi={doi} /></header>
      {d ? <Trang d={d} nn={nn} g={g} tai={tai} /> : loi ? <div className="cho" role="alert"><p>{g.loi}</p><button type="button" className="nut" onClick={() => void tai()}>{g.lai}</button></div> : <div className="cho" role="status"><p className="phu">{g.dang}</p></div>}
      <p className="luu">{mienTru(true, nn)} <Link className="lk" href="/kiem-tra">{g.kiemKhac}</Link></p>
    </div></div>
  );
}

function Trang({ d, nn, g, tai }: { d: TongQuan; nn: NN; g: G; tai: () => Promise<void> }) {
  const con = d.daCo.filter((t) => t.trangThai !== 'THU_HOI'); const moi = con[0]; const dau = moi ? undefined : d.dangIn[0]; const inDo = (moi ? d.dangIn : d.dangIn.slice(1)).slice(0, 4); const kh0 = d.batDau[0];
  return (
    <>
      {!d.ten && <div className="nhac"><p>{g.thieuTen}</p><Link className="nut" href="/settings/profile">{g.themTen}</Link></div>}
      {moi ? <DaCo t={moi} nn={nn} g={g} /> : dau ? <InDo t={dau} ten={d.ten} nguong={d.nguongQuiz} nn={nn} g={g} tai={tai} /> : (
        <section className="ban"><div><ToGiay to={toCua({ title: kh0?.title ?? 'Your first course|||Khoá đầu tiên của bạn' }, d.ten)} nn={nn} phanTram={0} hoaVan={hvCua(0)} /></div>
          <div><h2>{g.batDau}</h2><p className="phu">{g.batDauPhu}</p><div className="hangnut" style={{ marginTop: 26 }}>{kh0 && <Link className="nut chinh" href={`/courses/${kh0.slug}`}>{g.chon(phan(kh0.title, nn))}</Link>}<Link className="nut" href="/courses">{g.khoaKhac}</Link></div></div></section>
      )}
      {d.daCo.length > 0 && <section className="muc"><header><h2>{g.daNhan}</h2><p className="phu">{g.soTo(d.daCo.length)}</p></header><div className="luoi">{d.daCo.map((t) => (
        <Link key={t.certificateNumber} className={`the${t.trangThai === 'THU_HOI' ? ' hong' : ''}`} href={`/certificates/${t.certificateNumber}`}><ToGiay to={t} nn={nn} hoaVan={t.trangThai === 'THU_HOI' ? hvCua(4) : undefined} /><h3>{phan(t.courseTitle, nn)}</h3><p className="phu">{t.trangThai === 'THU_HOI' ? g.biThu : tenLoai(t, nn)}{t.trangThai === 'RIENG_TU' ? `, ${g.kin.toLowerCase()}` : ''}, {ngay(t.issuedAt, nn)}</p></Link>
      ))}</div></section>}
      {inDo.length > 0 && <section className="muc"><header><h2>{g.dangIn}</h2><p className="phu">{g.dangInPhu(d.soKhoaDangHoc)}</p></header><div className="luoi">{inDo.map((t) => (
        <Link key={t.courseId} className="the" href={t.hocTiep}><ToGiay to={toCua(t, d.ten)} nn={nn} phanTram={t.phanTram} hoaVan={hvCua(t.courseId)} /><h3>{phan(t.title, nn)}</h3><p className="phu">{t.phanTram}%. {g.con(t.tongBai - t.xongBai)}</p></Link>
      ))}</div></section>}
      {d.batDau.length > 1 && <section className="muc"><header><h2>{g.goiY}</h2><p className="phu">{g.goiYPhu}</p></header><div className="luoi">{d.batDau.map((k, i) => <Link key={k.slug} className="the" href={`/courses/${k.slug}`}><ToGiay to={toCua(k, d.ten)} nn={nn} phanTram={0} hoaVan={hvCua(i)} /><h3>{phan(k.title, nn)}</h3><p className="phu">{g.soBai(k.soBai)}</p></Link>)}</div></section>}
      <NgoaiCap dau={d.ngoai} onThi={d.onThi} nn={nn} />
      <section className="muc"><header><h2>{g.bon}</h2></header><div className="bon">{g.loai.map(([t, p], i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <div key={t}><img src={`/chung-nhan/anh/${i === 3 ? 'huy-1' : `dau-${['giay', 'vang', 'xanh'][i]}${nn === 'en' ? '-en' : ''}`}.webp`} alt={g.anh[i]} loading="lazy" /><h3>{t}{i > 0 && <span className="sap">{g.sapMo}</span>}</h3><p className="phu">{p}</p></div>
      ))}</div></section>
    </>
  );
}

function DaCo({ t, nn, g }: { t: TongQuan['daCo'][number]; nn: NN; g: G }) {
  const khoa = phan(t.courseTitle, nn); const n = ngay(t.issuedAt, nn); const kin = t.trangThai === 'RIENG_TU';
  return (
    <section className="ban"><div><ToGiay to={t} nn={nn} /></div><div><h2>{khoa}</h2><p className="phu">{kin ? g.moiKin(n) : g.moiPhu(n)}</p>
      <ul className="dk">{t.soBai ? <Dk r t={g.duBai(t.soBai)} p={tenLoai(t, nn)} /> : <Dk r t={g.boBai} p={g.capCu} />}{t.quizTrungBinh != null && <Dk r t={g.quizTb(t.quizTrungBinh)} p={g.quizTbPhu} />}</ul>
      <div className="hangnut"><Link className="nut chinh" href={`/certificates/${t.certificateNumber}`}>{g.mo}</Link><NutCv co={t.trongCv === true} nn={nn} ten={khoa} doi={async (co) => (await cnApi.cv(t.certificateNumber, co, nn)).trongCv} /></div></div></section>
  );
}

function InDo({ t, ten, nguong, nn, g, tai }: { t: DangIn; ten: string; nguong: number; nn: NN; g: G; tai: () => Promise<void> }) {
  const khoa = phan(t.title, nn); const xongBai = t.xongBai >= t.tongBai; const q = t.quiz; const xongQuiz = !q || q.dat >= q.tong; const [loi, setLoi] = useState(false); const [ban, setBan] = useState(false);
  // Đủ điều kiện từ trước mà chưa có tờ: xin cấp ngay tại đây. Máy chủ tự tính lại.
  const nhan = async () => { if (ban) return; setBan(true); setLoi(false); try { await cnApi.xinCap(t.courseId, nn); await tai(); } catch { setLoi(true); setBan(false); } };
  const thieu = q?.conThieu.slice(0, 2).map((c) => phan(c.ten, nn)).join(', ');
  return (
    <section className="ban"><div><ToGiay to={toCua(t, ten || TREN_TO[nn].an)} nn={nn} phanTram={t.phanTram} hoaVan={hvCua(t.courseId)} /></div><div><h2>{g.inDuoc(t.phanTram)}</h2><p className="phu">{xongBai && !xongQuiz ? g.quizCu : g.inPhu}</p>
      <ul className="dk"><Dk r={xongBai} t={g.duBai(t.tongBai)} p={g.xongBai(t.xongBai)} />{q && q.tong > 0 && <Dk r={xongQuiz} t={g.quiz(nguong)} p={xongBai && !xongQuiz && thieu ? g.conQuiz(thieu) : g.quizPhu(q.dat, q.tong)} />}</ul>
      <div className="hangnut">{xongBai && xongQuiz ? <button type="button" className="nut chinh" disabled={ban} onClick={nhan}>{g.nhan}</button> : <Link className="nut chinh" href={t.hocTiep}>{xongBai ? g.lamQuiz : g.hocTiep(khoa)}</Link>}</div>{loi && <p role="alert" className="loi">{g.nhanLoi}</p>}</div></section>
  );
}
