'use client';

/**
 * 📌 Thi thử cuối kỳ JPD113 theo khuôn cô (slide Slot 30) — khối `thiThuKhuon`, 10/12/2026.
 * Tải chậm 2 đề ở dekiru/bai/thiThuKhuonCo113.ts rồi mở phòng thi DeThi50 với: nghe 2 lượt/câu, đọc hiểu 3 điểm/câu,
 * thời gian 65 phút (nghe + trắc nghiệm) / 50 phút (đúng giờ phần trắc nghiệm) / không giới hạn.
 * Khoá lưu tiền tố `khuon-` ⇒ điểm cao nhất + bài dở không đè lên "Bài 3 · Đề n" của ngân hàng đề.
 */
import { useEffect, useState } from 'react';
import type { Block, CauDeThi } from '../types';
import { THOI_GIAN_KHUON } from './deThiThuan';
import DeThi50 from './DeThi50';
import st from './dethi.module.css';

export default function ThiThuKhuon({ b }: { b: Extract<Block, { t: 'thiThuKhuon' }> }) {
  const [de, setDe] = useState<CauDeThi[][] | null>(null);
  const [loi, setLoi] = useState('');
  useEffect(() => {
    let song = true;
    import('@/app/language/[code]/dekiru/bai/thiThuKhuonCo113')
      .then((m) => { if (song) setDe(m.DE_KHUON_CO); })
      .catch(() => { if (song) setLoi('Chưa tải được đề thi thử — kiểm tra mạng rồi tải lại trang.'); });
    return () => { song = false; };
  }, []);

  if (loi) return <p className={st.note}>{loi}</p>;
  if (!de) return <p className={st.note} aria-busy="true">Đang tải đề thi thử…</p>;
  return (
    <section aria-label={b.title ?? 'Thi thử cuối kỳ theo khuôn cô'}>
      {b.title && <h3>{b.title}</h3>}
      <DeThi50
        de={{ 3: de }}
        bai={[3]}
        thoiGian={THOI_GIAN_KHUON}
        phutMacDinh={65}
        tienToKhoa="khuon-"
        tenDe={(_, i) => `Thi thử khuôn cô · Đề ${i + 1}`}
        gioiThieu={
          <p className={st.intro}>
            Hai đề, mỗi đề <b>12 câu nghe</b> (もんだい1–3, mỗi câu nghe tối đa <b>2 lần</b>) + <b>42 câu trắc nghiệm</b> (1 điểm) +{' '}
            <b>4 câu đọc hiểu</b> (3 điểm) = 66 điểm, quy về thang 10. Đọc câu hỏi và phương án trước rồi mới bấm ▶ nghe.
          </p>
        }
      />
    </section>
  );
}
