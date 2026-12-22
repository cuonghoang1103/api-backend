'use client';

/**
 * Ruột của một bài kiểu giáo trình (mục 4b). Dùng y nguyên ở bảng chi tiết 400 px, bảng mở rộng 860 px, trang riêng và
 * điện thoại. Phần nào không có dữ liệu thì ẩn cả phần lẫn mục của nó — không bao giờ hiện "đang được soạn".
 */
import { useId, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import KhoiGiaoTrinh, { H, type Ngon } from './KhoiGiaoTrinh';
import type { GiaoTrinhBai, PhanRa } from './kieu';
import s from './giaoTrinh.module.css';

const CHU = {
  vi: {
    phan: 'Các phần', hinh: 'Hình dung', moXe: 'Đọc từng phần', moPhong: 'Mô phỏng', lenh: 'Lệnh', that: 'Chuyện thật', nho: 'Ghi nhớ', thu: 'Tự kiểm tra', nguon: 'Nguồn',
    tThat: 'Chuyện đã xảy ra thật', tDiLam: 'Khi đi làm', tNho: (n: number) => `Nhớ ${n} điều`, tThuatNgu: 'Thuật ngữ', tThu: 'Tự kiểm tra', tNguon: 'Nguồn học', thucHanh: 'Thực hành',
    phut: (n: number) => `Thực hành ${n}\u00a0phút`, dat: 'Đạt khi', cau: (i: number, n: number) => `Câu ${i} trên ${n}`, sau: 'Câu tiếp', xem: 'Xem kết quả', lamLai: 'Làm lại',
    het: (d: number, n: number, bai: string | null) => (d === n ? `Đúng cả ${n} câu.${bai ? ` Sang bài ${bai} được rồi.` : ''}` : `Đúng ${d} trên ${n} câu. Xem lại các phần ở trên rồi thử lần nữa.`),
    khoa: 'Đăng nhập để chạy mô phỏng và các lệnh của bài này.', khoaTra: 'Mô phỏng và các lệnh mở khi bạn đã ghi danh khoá học.', dangNhap: 'Đăng nhập', hinhDung: 'Hình dung bằng chuyện thường ngày', tiengViet: 'Nội dung tiếng Việt', dung: 'Đúng.', sai: 'Chưa đúng.',
  },
  en: {
    phan: 'Sections', hinh: 'Picture it', moXe: 'Read it piece by piece', moPhong: 'Simulation', lenh: 'Commands', that: 'Real cases', nho: 'Remember', thu: 'Check yourself', nguon: 'Sources',
    tThat: 'What really happened', tDiLam: 'At work', tNho: (n: number) => `${n} things to remember`, tThuatNgu: 'Key terms', tThu: 'Check yourself', tNguon: 'Where to read more', thucHanh: 'Practice',
    phut: (n: number) => `${n}\u00a0${n === 1 ? 'minute' : 'minutes'} of practice`, dat: 'You are done when', cau: (i: number, n: number) => `Question ${i} of ${n}`, sau: 'Next question', xem: 'See the result', lamLai: 'Try again',
    het: (d: number, n: number, bai: string | null) => (d === n ? `All ${n} correct.${bai ? ` You are ready for lesson ${bai}.` : ''}` : `${d} of ${n} correct. Go back over the sections above and try again.`),
    khoa: 'Sign in to run this lesson’s simulation and commands.', khoaTra: 'The simulation and commands open once you enrol in the course.', dangNhap: 'Sign in', hinhDung: 'An everyday picture', tiengViet: 'This lesson is only available in Vietnamese for now.', dung: 'Correct.', sai: 'Not quite.',
  },
};

function TuKiemTra({ cau, ngon, baiSau }: { cau: NonNullable<GiaoTrinhBai['cauHoi3']>; ngon: Ngon; baiSau: string | null }) {
  const c = CHU[ngon];
  const [st, setSt] = useState({ i: 0, chon: -1, dung: 0 });
  const h = cau[st.i];
  if (!h) return <><p><b>{c.het(st.dung, cau.length, baiSau)}</b></p><div className={s.dk}><button type="button" className={s.phu} onClick={() => setSt({ i: 0, chon: -1, dung: 0 })}>{c.lamLai}</button></div></>;
  const daChon = st.chon >= 0;
  return (
    <>
      <p className={s.mo}>{c.cau(st.i + 1, cau.length)}</p>
      <p><H the="b" h={h.hoi} /></p>
      {h.dapAn.map((d, i) => (
        <button key={i} type="button" disabled={daChon} className={cn(s.da, daChon && (i === h.dung ? s.dung : i === st.chon ? s.sai : ''))}
          onClick={() => setSt((x) => ({ ...x, chon: i, dung: x.dung + (i === h.dung ? 1 : 0) }))} dangerouslySetInnerHTML={{ __html: d }} />
      ))}
      <div aria-live="polite">
        {daChon && <>
          <span className="sr-only">{st.chon === h.dung ? c.dung : c.sai}</span>
          {h.vi && <p style={{ marginTop: 12 }} dangerouslySetInnerHTML={{ __html: h.vi }} />}
          <div className={s.dk}><button type="button" className={s.chinh} onClick={() => setSt((x) => ({ ...x, i: x.i + 1, chon: -1 }))}>{st.i === cau.length - 1 ? c.xem : c.sau}</button></div>
        </>}
      </div>
    </>
  );
}

export interface GiaoTrinhProps {
  bai: GiaoTrinhBai;
  /** Ngôn ngữ giao diện; nội dung theo `bai.ngonNgu`. */
  ngon?: Ngon;
  /** Đường dẫn quay lại sau khi đăng nhập (người chưa có quyền xem phần mô phỏng, lệnh). */
  duongVe?: string;
  daDangNhap?: boolean;
  className?: string;
}

export default function GiaoTrinh({ bai: b, ngon = 'vi', duongVe, daDangNhap = false, className }: GiaoTrinhProps) {
  const c = CHU[ngon];
  const goc = useRef<HTMLDivElement>(null);
  const muc = useRef<HTMLElement>(null);
  const ma = useId().replace(/:/g, '');
  const hacker = (b.chuyenThat ?? []).filter((x) => x.loai === 'hacker');
  const diLam = (b.chuyenThat ?? []).filter((x) => x.loai !== 'hacker');
  const coHinh = !!(b.hinh || b.lienTuong || b.moDau || b.noiLienTuong);
  // Tên mục viết riêng cho bài chỉ dùng khi nó cùng thứ tiếng với giao diện.
  const nhan = (p: PhanRa | undefined) => (b.ngonNgu === ngon ? p?.nhan : undefined);
  const ds = useMemo(() => ([
    ['hinh', c.hinh, coHinh], ['dong', nhan(b.moXe) ?? c.moXe, b.moXe], ['mo', nhan(b.moPhong) ?? c.moPhong, b.moPhong], ['lenh', nhan(b.lenh) ?? c.lenh, b.lenh], ['that', hacker.length ? c.that : c.tDiLam, b.chuyenThat?.length],
    ['nho', c.nho, b.namDuoc?.length || b.khaiNiem?.length], ['thu', b.cauHoi3?.length ? c.thu : c.thucHanh, b.cauHoi3?.length || b.thucHanh], ['nguon', c.nguon, b.nguon?.length],
  ] as [string, string, unknown][]).filter((x) => x[2]), [b, c, coHinh, hacker.length, ngon]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Cuộn khung chứa gần nhất sao cho tiêu đề nằm ngay dưới hàng mục lục (hàng này dính ở đầu, cao thấp tuỳ chỗ đặt). */
  const toi = (id: string) => {
    const q = goc.current?.querySelector<HTMLElement>(`#${ma}-${id}`);
    if (!q || !muc.current) return;
    let k: HTMLElement | null = q.parentElement;
    while (k && !(/auto|scroll/.test(getComputedStyle(k).overflowY) && k.scrollHeight > k.clientHeight + 1)) k = k.parentElement;
    const kh = k && k !== document.body ? k : (document.scrollingElement as HTMLElement);
    const tren = (kh === document.scrollingElement ? 0 : kh.getBoundingClientRect().top) + (parseFloat(getComputedStyle(muc.current).top) || 0) + muc.current.offsetHeight + 14;
    kh.scrollTo({ top: kh.scrollTop + q.getBoundingClientRect().top - tren, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    q.focus({ preventScroll: true });
  };
  const id = (x: string) => ({ id: `${ma}-${x}`, tabIndex: -1 });
  const phan = (ten: string, p: PhanRa | undefined) => p && (
    <>
      <h3 {...id(ten)}>{p.tieuDe}</h3>
      {p.gioiThieu && <H the="p" h={p.gioiThieu} />}
      {p.khoi.map((k, i) => <KhoiGiaoTrinh key={`${b.id}-${ten}-${i}`} k={k} ngon={ngon} />)}
    </>
  );
  const chuyen = (ds2: typeof hacker) => ds2.map((x, i) => <p key={i}><H the="b" h={/[.!?]$/.test(x.ten.replace(/<[^>]+>/g, '')) ? x.ten : `${x.ten}.`} /> <H h={x.chu} /></p>);

  return (
    <div ref={goc} className={cn(s.goc, className)} lang={b.ngonNgu}>
      <nav ref={muc} className={s.muc} aria-label={c.phan}>
        {ds.map(([i, t]) => <a key={i} href={`#${ma}-${i}`} onClick={(e) => { e.preventDefault(); toi(i); }}>{t}</a>)}
      </nav>
      {ngon === 'en' && b.ngonNgu === 'vi' && <p className={cn(s.mo, s.nho145)}>{c.tiengViet}</p>}

      <div {...id('hinh')}>
        {b.hinh ? (
          <figure className={s.anh}>
            {/* eslint-disable-next-line @next/next/no-img-element -- ảnh R2 đã nén webp hai cỡ, có sẵn rộng/cao nên trang không nhảy */}
            <img src={b.hinh.url} srcSet={b.hinh.url800 ? `${b.hinh.url800} 800w, ${b.hinh.url} ${b.hinh.rong}w` : undefined} sizes="(max-width: 860px) 100vw, 800px" width={b.hinh.rong} height={b.hinh.cao} alt={b.hinh.alt} loading="lazy" decoding="async" />
            {(b.hinh.chuThich || b.lienTuong) && <H the="figcaption" h={b.hinh.chuThich || b.lienTuong!.chu} />}
          </figure>
        ) : b.lienTuong && <H the="p" className={s.mo} h={b.lienTuong.chu} />}
        {b.moDau && <H the="p" className={s.mo1} h={b.moDau} />}
        {b.noiLienTuong && (
          <>
            <ul className={s.cap}>{b.noiLienTuong.cau.map((x, i) => <li key={i}><b>{x.cau}</b><H the="code" h={x.mau} /></li>)}</ul>
            {b.noiLienTuong.chuGiai && <p className={cn(s.mo, s.nho145)}>{ngon === 'en' ? 'Colours keep one meaning through the lesson: ' : 'Màu giữ một nghĩa trong cả bài: '}<H h={b.noiLienTuong.chuGiai} />.</p>}
          </>
        )}
      </div>

      {phan('dong', b.moXe)}
      {phan('mo', b.moPhong)}
      {phan('lenh', b.lenh)}
      {!!b.khoaPhan?.length && (
        <div className={s.khoaLai}><p>{daDangNhap ? c.khoaTra : c.khoa}</p>
          {!daDangNhap && <div className={s.dk}><a className={s.chinh} href={`/login${duongVe ? `?callbackUrl=${encodeURIComponent(duongVe)}` : ''}`}>{c.dangNhap}</a></div>}
        </div>
      )}

      {!!b.chuyenThat?.length && (
        <>
          <h3 {...id('that')}>{hacker.length ? c.tThat : c.tDiLam}</h3>
          {chuyen(hacker.length ? hacker : diLam)}
          {hacker.length > 0 && diLam.length > 0 && <><h4>{c.tDiLam}</h4>{chuyen(diLam)}</>}
        </>
      )}

      {!!(b.namDuoc?.length || b.khaiNiem?.length) && (
        <>
          <h3 {...id('nho')}>{b.namDuoc?.length ? (b.namDuoc.length > 1 ? c.tNho(b.namDuoc.length) : c.nho) : c.tThuatNgu}</h3>
          {!!b.namDuoc?.length && <ul className={s.nho}>{b.namDuoc.map((x, i) => <H key={i} the="li" h={x} />)}</ul>}
          {!!b.khaiNiem?.length && <>
            {!!b.namDuoc?.length && <h4>{c.tThuatNgu}</h4>}
            <dl className={s.ngu}>{b.khaiNiem.map((k, i) => <div key={i}><H the="dt" h={k.ten} /><H the="dd" h={k.nghia} /></div>)}</dl>
          </>}
        </>
      )}

      {!!(b.cauHoi3?.length || b.thucHanh) && (
        <>
          <h3 {...id('thu')}>{b.cauHoi3?.length ? c.tThu : c.thucHanh}</h3>
          {!!b.cauHoi3?.length && <TuKiemTra key={`${b.id}-${b.ngonNgu}`} cau={b.cauHoi3} ngon={ngon} baiSau={b.baiSau?.so ?? null} />}
          {b.thucHanh && <>
            {(!!b.cauHoi3?.length || b.thucHanh.phut) && <h4>{b.thucHanh.ten ?? (b.thucHanh.phut ? c.phut(b.thucHanh.phut) : c.thucHanh)}</h4>}
            {!!b.thucHanh.de.length && <ol className={s.so}>{b.thucHanh.de.map((x, i) => <H key={i} the="li" h={x} />)}</ol>}
            {b.thucHanh.dat && <p className={s.mo} style={{ marginTop: 8 }}>{c.dat} <H h={b.thucHanh.dat} /></p>}
          </>}
        </>
      )}

      {!!b.nguon?.length && (
        <>
          <h3 {...id('nguon')}>{c.tNguon}</h3>
          <ul className={s.ng}>{b.nguon.map((n) => <li key={n.url}><a href={n.url} {...(n.trong ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>{n.ten}</a>{n.deLam && <span>{n.deLam}</span>}</li>)}</ul>
        </>
      )}
    </div>
  );
}
