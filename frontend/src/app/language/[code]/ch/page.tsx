'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import CoursePage, { type TongQuanProps, type VoBai } from '@/components/sach-hoc/CoursePage';
import coDien from '@/components/sach-hoc/coDien.module.css';
import { MucAmThanh } from '@/components/language/vo/MucAmThanh';
import { NutLoa } from '@/components/language/vo/NutLoa';
import { BaoDoiPhongCach, NutPhongCach } from '@/components/language/vo/NutPhongCach';
import { NutVoGiaoDien } from '@/components/language/vo/NutVoGiaoDien';
import { BaoLuiVo, GiuVoMoi, KhungChoVo, khungCho } from '@/components/language/vo/VoMoi';
import type { VoBaiProps } from '@/components/sach-hoc/vo/kieu';
import { useVoGiaoDien } from '@/lib/useVoGiaoDien';
import { CH } from './data';
import { CH_EN } from './tenEn';
import { useNgonNgu } from '@/components/sach-hoc/chu/nen';
import khung from './tu/khung.module.css';

// 🀄 Phong cách "Tủ trăm chữ" (tu/, 22/12/2026): tủ 21 ngăn + sách khâu chỉ. Nạp chậm, ai học kiểu Cổ điển thì không phải tải.
const cho = khungCho('trung');
const TuChu = dynamic(() => import('./tu/TuChu'), { loading: cho });
const BaiTu = dynamic(() => import('./tu/aoTu'), { loading: cho });
const AM = { ma: 'amSoi', ten: { vi: 'Ấm nước sôi', en: 'Simmering kettle' }, mo: { vi: 'Lăn tăn, rất nhỏ, trong lúc bạn học.', en: 'A very quiet simmer while you study.' } } as const;
const SAN = ['nganGo', 'dayNgan', 'khoiGo', 'butLong'] as const;
const veTongQuan = (p: TongQuanProps) => <GiuVoMoi khoa="trung"><TuChu {...p} /></GiuVoMoi>;
const Bai = (p: VoBaiProps) => <GiuVoMoi khoa="trung"><BaiTu {...p} /></GiuVoMoi>;
const VO_BAI: VoBai = { Bai, nhanBuoi: () => true };

/** Khoá CH — tiếng Trung từ 0 đến HSK 6. Nội dung ở data.ts + bai/, bộ khung ở components/sach-hoc. */
export default function ChPage() {
  const code = String(useParams().code);
  const en = useNgonNgu() === 'en';
  const { vo, sanSang } = useVoGiaoDien('trung');
  if (code !== 'zh') {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>
        {en ? 'This course is in the Chinese section.' : 'Khoá CH chỉ có ở mục Tiếng Trung.'} <Link href="/language/zh/ch" style={{ fontWeight: 600 }}>{en ? 'Open the course' : 'Mở khoá'}</Link>
      </div>
    );
  }
  if (!sanSang) return <KhungChoVo />;
  // Hai phong cách là MỘT CoursePage ⇒ đổi qua lại giữ nguyên bài đang mở, tiến độ, lịch, đáp án, hội thoại gia sư.
  const moi = vo === 'moi';
  return (
    <>
    <BaoLuiVo khoa="trung" />
    <BaoDoiPhongCach khoa="trung" />
    <CoursePage
      course={CH}
      en={CH_EN}
      khung={moi ? khung.khung : `${coDien.coDien} ${coDien.trung}`}
      tongQuan={moi ? veTongQuan : undefined}
      tran={moi}
      voBai={moi ? VO_BAI : undefined}
      nutVo={<NutVoGiaoDien khoa="trung" vo={vo} />}
      mucAmThanh={moi && <MucAmThanh thu="nganGo" nen={AM} />}
      nutPhongCach={(lop) => <>{moi && <NutLoa lop={lop} thu="nganGo" san={SAN} nen={AM.ma} />}<NutPhongCach khoa="trung" vo={vo} lop={lop} bieuTuong={!moi} /></>}
    />
    </>
  );
}
