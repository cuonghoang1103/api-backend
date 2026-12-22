'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import CoursePage, { type TongQuanProps, type VoBai } from '@/components/sach-hoc/CoursePage';
import { NutVoGiaoDien } from '@/components/language/vo/NutVoGiaoDien';
import { TaiLieuIeltsBai } from '@/components/sach-goc/TaiLieuIelts';
import { useVoGiaoDien } from '@/lib/useVoGiaoDien';
import { IELTS } from './data';
import { ngayBanMoi } from './dia/phamVi';
import khung from './dia/khung.module.css';

// 💿 Giao diện mới (dia/, 22/12/2026): bàn đĩa than + trang bài lật từng trang. Nạp chậm, bản cũ không phải tải.
const cho = () => <div aria-busy="true" style={{ minHeight: '70vh' }} />;
const BanDia = dynamic(() => import('./dia/BanDia'), { loading: cho });
const BaiDia = dynamic(() => import('./dia/aoDia'), { loading: cho });
const veTongQuan = (p: TongQuanProps) => <BanDia {...p} />;
const VO_BAI: VoBai = { Bai: BaiDia, nhanBuoi: (n) => ngayBanMoi(IELTS.stage, n) };

/** Khoá IELTS — nội dung ở data.ts + ngay/, bộ khung ở components/sach-hoc. */
export default function IeltsPage() {
  const code = String(useParams().code);
  const { vo, doi, sanSang } = useVoGiaoDien('anh');
  if (code !== 'en') {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>
        IELTS chỉ có ở mục Tiếng Anh. <Link href="/language/en/ielts" style={{ fontWeight: 600 }}>Mở IELTS</Link>
      </div>
    );
  }
  if (!sanSang) return cho();
  // Hai giao diện là MỘT CoursePage ⇒ đổi qua lại giữ nguyên bài đang mở, tiến độ, lịch, đáp án, hội thoại gia sư.
  const moi = vo === 'moi';
  return (
    <CoursePage
      course={IELTS}
      khung={moi ? khung.khung : undefined}
      tongQuan={moi ? veTongQuan : undefined}
      tran={moi}
      voBai={moi ? VO_BAI : undefined}
      nutVo={<NutVoGiaoDien vo={vo} doi={doi} />}
      // 🔒 Tài liệu riêng: chỉ hiện với tài khoản có 'ielts' trong /sach-rieng/quyen (tên tài liệu chỉ đến từ API).
      lessonExtra={(l) => <TaiLieuIeltsBai lessonId={l.id} />}
    />
  );
}
