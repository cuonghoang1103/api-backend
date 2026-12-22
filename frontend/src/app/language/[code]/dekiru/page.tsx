'use client';

import type { ComponentProps } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import CoursePage, { type TongQuanProps } from '@/components/sach-hoc/CoursePage';
import { MucAmThanh } from '@/components/language/vo/MucAmThanh';
import { NutLoa } from '@/components/language/vo/NutLoa';
import { BaoDoiPhongCach, NutPhongCach } from '@/components/language/vo/NutPhongCach';
import { NutVoGiaoDien } from '@/components/language/vo/NutVoGiaoDien';
import { BaoLuiVo, GiuVoMoi, KhungChoVo, khungCho } from '@/components/language/vo/VoMoi';
import { NutSachGoc } from '@/components/sach-goc/NutSachGoc';
import { NutTaiLieuGoc } from '@/components/sach-goc/NutTaiLieuGoc';
import { useVoGiaoDien } from '@/lib/useVoGiaoDien';
import { DEKIRU } from './data';
import { DEKIRU_EN } from './tenEn';
import { useNgonNgu } from '@/components/sach-hoc/chu/nen';
import coDien from '@/components/sach-hoc/coDien.module.css';
import khung from './ga/khung.module.css';

// 🚉 Giao diện mới (ga/, 22/12/2026): trang tổng quan kiểu ga tàu, trắc nghiệm kiểu cổng soát vé. Nạp chậm: ai dùng bản cũ
// thì không tải, và bản cũ (KeHoach trong CoursePage) cũng chỉ tải khi cần.
const GaTongQuan = dynamic(() => import('./ga/GaTongQuan'), { loading: khungCho('nhat') });
const CongSoatVe = dynamic(() => import('./ga/CongSoatVe'), { loading: khungCho('nhat', true) });
const TOA = { ma: 'trongToa', ten: { vi: 'Tiếng trong toa', en: 'Inside the train' }, mo: { vi: 'Tàu chạy đều, rất nhỏ, trong lúc bạn học.', en: 'A steady, very quiet ride while you study.' } } as const;
const SAN = ['lenTau', 'doiGa', 'congDung', 'congSai'] as const;
const veTongQuan = (p: TongQuanProps) => <GiuVoMoi khoa="nhat"><GaTongQuan {...p} /></GiuVoMoi>;
const SoatVe = (p: ComponentProps<typeof CongSoatVe>) => <GiuVoMoi khoa="nhat"><CongSoatVe {...p} /></GiuVoMoi>;

/** Khoá tiếng Nhật Dekiru — nội dung ở data.ts + bai/, bộ khung ở components/sach-hoc. */
export default function DekiruPage() {
  const code = String(useParams().code);
  const en = useNgonNgu() === 'en';
  const { vo, sanSang } = useVoGiaoDien('nhat');
  if (code !== 'ja') {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>
        {en ? 'This course is in the Japanese section.' : 'Khoá Dekiru chỉ có ở mục Tiếng Nhật.'} <Link href="/language/ja/dekiru" style={{ fontWeight: 600 }}>{en ? 'Open the course' : 'Mở khoá'}</Link>
      </div>
    );
  }
  if (!sanSang) return <KhungChoVo />;
  // Hai giao diện là MỘT CoursePage với cách vẽ khác nhau ⇒ đổi qua lại giữ nguyên bài đang mở, tiến độ, lịch, đáp án, hội thoại gia sư.
  const moi = vo === 'moi';
  return (
    <>
    <BaoLuiVo khoa="nhat" />
    <BaoDoiPhongCach khoa="nhat" />
    <CoursePage
      course={DEKIRU}
      en={DEKIRU_EN}
      khung={moi ? khung.khung : `${coDien.coDien} ${coDien.nhat}`}
      tongQuan={moi ? veTongQuan : undefined}
      tracNghiem={moi ? SoatVe : null}
      nutVo={<NutVoGiaoDien khoa="nhat" vo={vo} />}
      mucAmThanh={moi && <MucAmThanh thu="lenTau" nen={TOA} />}
      nutPhongCach={(lop) => <>{moi && <NutLoa lop={lop} thu="lenTau" san={SAN} nen={TOA.ma} />}<NutPhongCach khoa="nhat" vo={vo} lop={lop} /></>}
      // 📷 Sách gốc: thẻ đầu mỗi bài, chỉ tài khoản được phép thấy. Buổi n = Bài n − 1.
      lessonExtra={(l, dayN) => (<><NutSachGoc lesson={l} bai={dayN ? dayN - 1 : undefined} /><NutTaiLieuGoc lessonId={l.id} /></>)}
    />
    </>
  );
}
