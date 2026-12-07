'use client';

/**
 * ⌨️ Từ điển lệnh — trang MỘT lệnh (/tu-dien-lenh/<slug>). Web: server component truyền `duLieu` (SSR cho SEO). App
 * desktop: nạp thẳng thành phần này (không có `duLieu`) ⇒ tự gọi API theo `useParams().slug`.
 */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AlertTriangle, BookOpen, Bookmark, BookmarkCheck, CircleCheck, Circle, ShieldAlert } from 'lucide-react';
import {
  apiTuDien, cauHoiCuongMini, nhacCuaMuc, soTay, TEN_HDH, TEN_MUC, type ChiTietLenh,
} from '@/lib/tuDienLenh';
import KhoiLenh, { ChuCoMa, NutChep } from './KhoiLenh';
import NutHoiCuongMini, { useMoCuongMini } from './NutHoiCuongMini';
import s from './tuDienLenh.module.css';


function useSoTay(slug: string) {
  const [luu, datLuu] = useState(false);
  const [hoc, datHoc] = useState(false);
  useEffect(() => {
    const doc = () => { datLuu(soTay.daLuu().includes(slug)); datHoc(soTay.daHoc().includes(slug)); };
    doc();
    window.addEventListener(soTay.SU_KIEN, doc);
    window.addEventListener('storage', doc);
    return () => { window.removeEventListener(soTay.SU_KIEN, doc); window.removeEventListener('storage', doc); };
  }, [slug]);
  return { luu, hoc };
}

export default function TrangLenh({ duLieu }: { duLieu?: ChiTietLenh | null }) {
  const params = useParams<{ slug: string }>();
  const slug = duLieu?.lenh.slug ?? params?.slug ?? '';
  const [d, datD] = useState<ChiTietLenh | null>(duLieu ?? null);
  const [loi, datLoi] = useState('');
  useEffect(() => {
    if (duLieu || !slug) return;
    apiTuDien.lenh(slug).then(datD).catch((e: Error) => datLoi(e.message === 'KHONG_CO' ? 'Không có lệnh này trong từ điển.' : 'Không tải được — kiểm tra mạng rồi thử lại.'));
  }, [duLieu, slug]);
  useEffect(() => { if (d?.lenh.slug) soTay.daXem(d.lenh.slug); }, [d?.lenh.slug]);
  const { luu, hoc } = useSoTay(slug);
  const { mo, khung } = useMoCuongMini();

  if (!d) {
    return (
      <main className={s.trang}>
        <p className={s.taiLoi}>{loi || 'Đang tải…'}</p>
        {loi ? <p style={{ textAlign: 'center' }}><Link href="/tu-dien-lenh" className={s.xemThem}>Về Từ điển lệnh</Link></p> : null}
      </main>
    );
  }
  const l = d.lenh;
  const nhac = nhacCuaMuc(l);
  const phuKhac = (d.nhomPhu ?? []).filter((g) => g.id !== d.danhMuc?.nhom);
  const tenHub = [d.nhom, ...(d.nhomPhu ?? [])].find((g) => g?.id === d.danhMuc?.nhom)?.ten ?? '';
  const nguyHiem = l.canhBao.filter((c) => c.muc === 'nguy-hiem');
  const canThan = l.canhBao.filter((c) => c.muc === 'can-than');
  const muc: Array<[string, string, boolean]> = [
    ['cu-phap', 'Cú pháp', true],
    ['hieu-nhanh', 'Hiểu nhanh', true],
    ['vi-du', `Ví dụ (${l.viDu.length})`, l.viDu.length > 0],
    ['tuy-chon', 'Tuỳ chọn hay dùng', l.tuyChon.length > 0],
    ['loi-hay-gap', 'Lỗi hay gặp', l.loiHayGap.length > 0],
    ['khac-biet', 'Khác nhau giữa các HĐH', !!l.khacBiet],
    ['meo', 'Mẹo', !!l.meo?.length],
    ['bai-hoc', 'Học sâu hơn', d.baiHoc.length > 0],
    ['lien-quan', 'Lệnh liên quan', d.lienQuan.length > 0],
  ];

  return (
    <main className={s.trang}>
      <nav className={s.vet} aria-label="Đường dẫn">
        <Link href="/tu-dien-lenh">Từ điển lệnh</Link><span aria-hidden>/</span>
        {d.nhom ? <><Link href={`/tu-dien-lenh/nhom/${d.nhom.id}`}>{d.nhom.ten}</Link><span aria-hidden>/</span></> : null}
        <span className={s.mono}>{l.ten}</span>
      </nav>

      <header className={s.dauLenh}>
        <h1 className={`${s.tenLon} ${s.mono}`}>{l.ten}</h1>
        <div className={s.nhanHang}>
          <span className={s.huy} data-muc={l.muc}>{TEN_MUC[l.muc]}</span>
          {l.hdh.map((h) => <span key={h} className={s.huy}>{TEN_HDH[h]}</span>)}
          {nguyHiem.length ? <span className={s.huy} data-nguy="">Có thể mất dữ liệu</span> : null}
          {hoc ? <span className={s.huy} data-da-hoc="">Đã học</span> : null}
        </div>
        <p className={s.chiDan}><ChuCoMa chu={l.tomTat} /></p>
        {d.danhMuc || phuKhac.length ? (
          <p className={s.cungCo}>
            {d.danhMuc ? (
              <Link data-dm="" href={`/tu-dien-lenh/nhom/${d.danhMuc.nhom}#dm-${d.danhMuc.id}`}>
                {d.danhMuc.icon ? <span aria-hidden>{d.danhMuc.icon}</span> : null} {tenHub} › {d.danhMuc.ten}
              </Link>
            ) : null}
            {phuKhac.length ? <span className={s.cungCoNhan}>Cũng có trong</span> : null}
            {phuKhac.map((g) => <Link key={g.id} href={`/tu-dien-lenh/nhom/${g.id}`}><span aria-hidden>{g.icon}</span> {g.ten}</Link>)}
          </p>
        ) : null}
        <div className={s.hangNut}>
          <NutHoiCuongMini lenh={l} mo={mo} />
          <button type="button" className={s.nutNho} aria-pressed={luu} onClick={() => soTay.doiLuu(l.slug)}>
            {luu ? <BookmarkCheck size={16} aria-hidden /> : <Bookmark size={16} aria-hidden />} {luu ? 'Đã lưu' : 'Lưu lệnh'}
          </button>
          <button type="button" className={s.nutNho} aria-pressed={hoc} onClick={() => soTay.doiHoc(l.slug)}>
            {hoc ? <CircleCheck size={16} aria-hidden /> : <Circle size={16} aria-hidden />} {hoc ? 'Đã học' : 'Đánh dấu đã học'}
          </button>
          <NutChep chu={l.cuPhap[0] ?? l.ten} nhan="Chép cú pháp" className={s.nutNho} />
        </div>
      </header>

      {nguyHiem.map((c, i) => (
        <div key={`n${i}`} className={s.canhBao} data-muc="nguy-hiem" role="note">
          <strong><ShieldAlert size={17} aria-hidden /> Lệnh nguy hiểm — đọc trước khi chạy</strong>
          <p><ChuCoMa chu={c.noiDung} /></p>
        </div>
      ))}

      <div className={s.luoiCt}>
        <div className={s.than}>
          <section className={s.muc} id="cu-phap">
            <h2>Cú pháp</h2>
            <KhoiLenh lenh={l.cuPhap.join('\n')} nhan="cú pháp" nhacLenh={nhac} />
          </section>

          <section className={s.muc} id="hieu-nhanh">
            <h2>Hiểu nhanh</h2>
            <p><ChuCoMa chu={l.moTa} /></p>
            {l.lienTuong ? <p className={s.vonVe}><ChuCoMa chu={l.lienTuong} /></p> : null}
            {canThan.map((c, i) => (
              <div key={`c${i}`} className={s.canhBao} data-muc="can-than" role="note" style={{ marginTop: 14 }}>
                <strong><AlertTriangle size={16} aria-hidden /> Cẩn thận</strong>
                <p><ChuCoMa chu={c.noiDung} /></p>
              </div>
            ))}
          </section>

          {l.viDu.length ? (
            <section className={s.muc} id="vi-du">
              <h2>Ví dụ</h2>
              {l.viDu.map((v, i) => (
                <div key={i} className={s.viDu}>
                  <h3><span className={s.stt}>{i + 1}.</span> <span><ChuCoMa chu={v.tieuDe} /></span></h3>
                  <KhoiLenh
                    lenh={v.lenh}
                    ketQua={v.ketQua}
                    nhacLenh={nhac}
                    nhan={v.ketQua ? 'có output mẫu' : ''}
                    onHoi={() => mo(cauHoiCuongMini(l, 'tu-do', `Giải thích từng phần của lệnh này và khi nào mình cần dùng nó:\n\`${v.lenh}\``))}
                  />
                  <p><ChuCoMa chu={v.giai} /></p>
                </div>
              ))}
            </section>
          ) : null}

          {l.tuyChon.length ? (
            <section className={s.muc} id="tuy-chon">
              <h2>Tuỳ chọn hay dùng</h2>
              <table className={s.bangCo}>
                <thead><tr><th scope="col">Tuỳ chọn</th><th scope="col">Ý nghĩa</th></tr></thead>
                <tbody>
                  {l.tuyChon.map((t, i) => (
                    <tr key={i}><td className={s.mono}>{t.co}</td><td><ChuCoMa chu={t.giai} /></td></tr>
                  ))}
                </tbody>
              </table>
            </section>
          ) : null}

          {l.loiHayGap.length ? (
            <section className={s.muc} id="loi-hay-gap">
              <h2>Lỗi hay gặp</h2>
              {l.loiHayGap.map((e, i) => (
                <div key={i} className={s.loi}>
                  <pre className={s.mono}>{e.loi}</pre>
                  {e.nguyenNhan ? <p><b>Vì sao: </b><ChuCoMa chu={e.nguyenNhan} /></p> : null}
                  <p><b>Cách sửa: </b><ChuCoMa chu={e.sua} /></p>
                </div>
              ))}
            </section>
          ) : null}

          {l.khacBiet ? (
            <section className={s.muc} id="khac-biet">
              <h2>Khác nhau giữa các hệ điều hành</h2>
              <p><ChuCoMa chu={l.khacBiet} /></p>
            </section>
          ) : null}

          {l.meo?.length ? (
            <section className={s.muc} id="meo">
              <h2>Mẹo</h2>
              <ul className={s.dsMeo}>{l.meo.map((m, i) => <li key={i}><ChuCoMa chu={m} /></li>)}</ul>
            </section>
          ) : null}

          {d.baiHoc.length ? (
            <section className={s.muc} id="bai-hoc">
              <h2>Học sâu hơn trên CuongThai</h2>
              <ul className={s.baiHoc}>
                {d.baiHoc.map((b) => (
                  <li key={b.url}>
                    <Link href={b.url}>
                      <span className={s.khoa}><BookOpen size={13} aria-hidden style={{ verticalAlign: '-2px' }} /> {b.tenKhoa}</span>
                      <span className={s.bai}>{b.tenBai ?? b.tenKhoa}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {d.lienQuan.length ? (
            <section className={s.muc} id="lien-quan">
              <h2>Lệnh liên quan</h2>
              <div className={s.chipLq}>
                {d.lienQuan.map((m) => (
                  <Link key={m.slug} href={`/tu-dien-lenh/${m.slug}`} className={s.mono} title={m.tomTat}>{m.ten}</Link>
                ))}
              </div>
            </section>
          ) : null}

          {(d.truoc || d.sau) ? (
            <nav className={s.truocSau} aria-label="Lệnh trước và sau trong nhóm">
              {d.truoc ? <Link href={`/tu-dien-lenh/${d.truoc.slug}`}><small>Lệnh trước</small><span className={s.mono}>{d.truoc.ten}</span></Link> : <span />}
              {d.sau ? <Link href={`/tu-dien-lenh/${d.sau.slug}`}><small>Lệnh sau</small><span className={s.mono}>{d.sau.ten}</span></Link> : <span />}
            </nav>
          ) : null}
        </div>

        <aside className={s.mucLuc}>
          <nav aria-label="Mục lục">
            <ul>{muc.filter((m) => m[2]).map(([id, ten]) => <li key={id}><a href={`#${id}`}>{ten}</a></li>)}</ul>
          </nav>
          {d.nhom ? (
            <div className={s.hop}>
              <h3>{d.nhom.icon} {d.nhom.ten}</h3>
              <p className={s.ghiNho}>{d.nhom.moTa}</p>
              <p style={{ margin: '8px 0 0' }}><Link className={s.xemThem} href={`/tu-dien-lenh/nhom/${d.nhom.id}`}>Cả nhóm ({d.nhom.so} lệnh)</Link></p>
            </div>
          ) : null}
        </aside>
      </div>
      {khung}
    </main>
  );
}
