'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import CoursePage, { type TongQuanProps } from '@/components/sach-hoc/CoursePage';
import { NutVoGiaoDien } from '@/components/language/vo/NutVoGiaoDien';
import { NutSachGoc } from '@/components/sach-goc/NutSachGoc';
import { NutTaiLieuGoc } from '@/components/sach-goc/NutTaiLieuGoc';
import { useVoGiaoDien } from '@/lib/useVoGiaoDien';
import { DEKIRU } from './data';
import khung from './ga/khung.module.css';

// 🚉 Giao diện mới (ga/, 22/12/2026): trang tổng quan kiểu ga tàu, trắc nghiệm kiểu cổng soát vé. Nạp chậm: ai dùng bản cũ
// thì không tải, và bản cũ (KeHoach trong CoursePage) cũng chỉ tải khi cần.
const cho = () => <div aria-busy="true" style={{ minHeight: '70vh' }} />;
const GaTongQuan = dynamic(() => import('./ga/GaTongQuan'), { loading: cho });
const CongSoatVe = dynamic(() => import('./ga/CongSoatVe'), { loading: () => <div aria-busy="true" style={{ minHeight: 240 }} /> });
const veTongQuan = (p: TongQuanProps) => <GaTongQuan {...p} />;

/** Khoá tiếng Nhật Dekiru — nội dung ở data.ts + bai/, bộ khung ở components/sach-hoc. */
export default function DekiruPage() {
  const code = String(useParams().code);
  const { vo, doi, sanSang } = useVoGiaoDien('nhat');
  if (code !== 'ja') {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>
        Khoá Dekiru chỉ có ở mục Tiếng Nhật. <Link href="/language/ja/dekiru" style={{ fontWeight: 600 }}>Mở khoá</Link>
      </div>
    );
  }
  if (!sanSang) return cho();
  // Hai giao diện là MỘT CoursePage với cách vẽ khác nhau ⇒ đổi qua lại giữ nguyên bài đang mở, tiến độ, lịch, đáp án, hội thoại gia sư.
  const moi = vo === 'moi';
  return (
    <CoursePage
      course={DEKIRU}
      khung={moi ? khung.khung : undefined}
      tongQuan={moi ? veTongQuan : undefined}
      tracNghiem={moi ? CongSoatVe : null}
      nutVo={<NutVoGiaoDien vo={vo} doi={doi} />}
      // 📷 Sách gốc: thẻ đầu mỗi bài, chỉ tài khoản được phép thấy. Buổi n = Bài n − 1.
      lessonExtra={(l, dayN) => (<><NutSachGoc lesson={l} bai={dayN ? dayN - 1 : undefined} /><NutTaiLieuGoc lessonId={l.id} /></>)}
    />
  );
}
