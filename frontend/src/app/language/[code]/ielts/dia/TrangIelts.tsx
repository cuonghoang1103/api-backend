'use client';

/** Trang một tập IELTS — năm tập chung một khung, chỉ khác `course`. Hai giao diện (bàn đĩa than / bản cũ) chung dữ liệu. */
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import CoursePage, { type TongQuanProps, type VoBai } from '@/components/sach-hoc/CoursePage';
import type { Course } from '@/components/sach-hoc/course';
import { NutVoGiaoDien } from '@/components/language/vo/NutVoGiaoDien';
import { BaoLuiVo, GiuVoMoi, KhungChoVo, khungCho } from '@/components/language/vo/VoMoi';
import type { VoBaiProps } from '@/components/sach-hoc/vo/kieu';
import { TaiLieuIeltsBai } from '@/components/sach-goc/TaiLieuIelts';
import { useVoGiaoDien } from '@/lib/useVoGiaoDien';
import khung from './khung.module.css';

// 💿 Giao diện mới (22/12/2026): bàn đĩa than + trang bài lật từng trang. Nạp chậm, bản cũ không phải tải.
const cho = khungCho('anh');
const BanDia = dynamic(() => import('./BanDia'), { loading: cho });
const BaiDia = dynamic(() => import('./aoDia'), { loading: cho });
const veTongQuan = (p: TongQuanProps) => <GiuVoMoi khoa="anh"><BanDia {...p} /></GiuVoMoi>;
const Bai = (p: VoBaiProps) => <GiuVoMoi khoa="anh"><BaiDia {...p} /></GiuVoMoi>;
const VO_BAI: VoBai = { Bai, nhanBuoi: () => true };

export function TrangIelts({ course, href, ten }: { course: Course; href: string; ten: string }) {
  const code = String(useParams().code);
  const { vo, doi, sanSang } = useVoGiaoDien('anh');
  if (code !== 'en') {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>
        IELTS chỉ có ở mục Tiếng Anh. <Link href={href} style={{ fontWeight: 600 }}>Mở {ten}</Link>
      </div>
    );
  }
  if (!sanSang) return <KhungChoVo />;
  // Hai giao diện là MỘT CoursePage ⇒ đổi qua lại giữ nguyên bài đang mở, tiến độ, lịch, đáp án, hội thoại gia sư.
  const moi = vo === 'moi';
  return (
    <>
    <BaoLuiVo khoa="anh" />
    <CoursePage
      course={course}
      khung={moi ? khung.khung : undefined}
      tongQuan={moi ? veTongQuan : undefined}
      tran={moi}
      voBai={moi ? VO_BAI : undefined}
      nutVo={<NutVoGiaoDien vo={vo} doi={doi} />}
      // 🔒 Tài liệu riêng: chỉ hiện với tài khoản có 'ielts' trong /sach-rieng/quyen (tên tài liệu chỉ đến từ API).
      lessonExtra={(l) => <TaiLieuIeltsBai lessonId={l.id} />}
    />
    </>
  );
}
