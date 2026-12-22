'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import CoursePage, { type TongQuanProps, type VoBai } from '@/components/sach-hoc/CoursePage';
import { NutVoGiaoDien } from '@/components/language/vo/NutVoGiaoDien';
import { useVoGiaoDien } from '@/lib/useVoGiaoDien';
import { CH } from './data';
import khung from './tu/khung.module.css';

// 🀄 Giao diện mới (tu/, 22/12/2026): tủ trăm chữ + sách khâu chỉ. Nạp chậm, bản cũ không phải tải.
const cho = () => <div aria-busy="true" style={{ minHeight: '70vh' }} />;
const TuChu = dynamic(() => import('./tu/TuChu'), { loading: cho });
const BaiTu = dynamic(() => import('./tu/aoTu'), { loading: cho });
const veTongQuan = (p: TongQuanProps) => <TuChu {...p} />;
const VO_BAI: VoBai = { Bai: BaiTu, nhanBuoi: () => true };

/** Khoá CH — tiếng Trung từ 0 đến HSK 6. Nội dung ở data.ts + bai/, bộ khung ở components/sach-hoc. */
export default function ChPage() {
  const code = String(useParams().code);
  const { vo, doi, sanSang } = useVoGiaoDien('trung');
  if (code !== 'zh') {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>
        Khoá CH chỉ có ở mục Tiếng Trung. <Link href="/language/zh/ch" style={{ fontWeight: 600 }}>Mở khoá</Link>
      </div>
    );
  }
  if (!sanSang) return cho();
  // Hai giao diện là MỘT CoursePage ⇒ đổi qua lại giữ nguyên bài đang mở, tiến độ, lịch, đáp án, hội thoại gia sư.
  const moi = vo === 'moi';
  return (
    <CoursePage
      course={CH}
      khung={moi ? khung.khung : undefined}
      tongQuan={moi ? veTongQuan : undefined}
      tran={moi}
      voBai={moi ? VO_BAI : undefined}
      nutVo={<NutVoGiaoDien vo={vo} doi={doi} />}
    />
  );
}
