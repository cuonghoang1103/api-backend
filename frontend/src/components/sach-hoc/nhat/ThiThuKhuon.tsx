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
import { useChuNhat } from '../chu/useChuNhat';
import { Dam } from '../chu/nen';

export default function ThiThuKhuon({ b }: { b: Extract<Block, { t: 'thiThuKhuon' }> }) {
  const cx = useChuNhat();
  const [de, setDe] = useState<CauDeThi[][] | null>(null);
  const [loi, setLoi] = useState(false);
  useEffect(() => {
    let song = true;
    import('@/app/language/[code]/dekiru/bai/thiThuKhuonCo113')
      .then((m) => { if (song) setDe(m.DE_KHUON_CO); })
      .catch(() => { if (song) setLoi(true); });
    return () => { song = false; };
  }, []);

  if (loi) return <p className={st.note}>{cx.loiDe}</p>;
  if (!de) return <p className={st.note} aria-busy="true">{cx.dangTaiThu}</p>;
  return (
    <section aria-label={b.title ?? cx.khuonTen}>
      {b.title && <h3>{b.title}</h3>}
      <DeThi50
        de={{ 3: de }}
        bai={[3]}
        thoiGian={THOI_GIAN_KHUON}
        phutMacDinh={65}
        tienToKhoa="khuon-"
        tenDe={(_, i) => cx.khuonDe(i + 1)}
        gioiThieu={
          <p className={st.intro}>
            <Dam t={cx.khuonMo} />
          </p>
        }
      />
    </section>
  );
}
