/**
 * Nút "Nghe như bản xuất" trên thanh phát của trình dựng: bật thì khung xem mô phỏng gần đúng ba xử lý tiếng chỉ có ở bản
 * xuất (nhạc lùi khi có lời · khử ồn · chuẩn hoá −14 LUFS + chặn đỉnh) theo đúng công tắc ở thẻ Âm thanh của dự án. Tắt thì
 * tiếng đi đúng đường cũ. Đồ thị ở `ngheNhuXuat.ts`.
 */
import { useEffect, useState } from 'react';
import type { DuAn } from '../../shared/duAn';
import { khoaTron } from '../../shared/ngheXuat';
import { Icon } from '../Hinh';
import { datCauHinhNghe, datDauPhatNghe, datNgheBat, trangThaiNghe, useNgheBat, type TrangThaiNghe } from './ngheNhuXuat';

const so1 = (x: number) => (Math.round(x * 10) / 10).toFixed(1).replace('.', ',').replace('-', '−');

export function NutNgheNhuXuat({ duAn, mucId, t, dangPhat }: { duAn: DuAn; mucId: string; t: number; dangPhat: boolean }) {
  const bat = useNgheBat();
  const am = duAn.amThanh;
  const khoa = khoaTron(duAn);
  useEffect(() => {
    datCauHinhNghe({ khuNhieu: am.khuNhieu, giamNhac: am.giamNhacKhiNoi, chuanHoa: am.chuanHoa, lamRo: !!am.lamRoGiong, khoa, mucId });
  }, [am.khuNhieu, am.giamNhacKhiNoi, am.chuanHoa, am.lamRoGiong, khoa, mucId]);
  useEffect(() => { datDauPhatNghe(t, dangPhat); }, [t, dangPhat]);

  // Số đo chạy (nhạc đang lùi bao nhiêu, đang bù bao nhiêu) — chỉ đọc khi bật.
  const [tt, datTt] = useState<TrangThaiNghe | null>(null);
  useEffect(() => {
    if (!bat) { datTt(null); return undefined; }
    const h = window.setInterval(() => datTt(trangThaiNghe()), 200);
    return () => window.clearInterval(h);
  }, [bat]);

  const dang = [am.giamNhacKhiNoi && 'nhạc lùi khi có lời', am.khuNhieu && 'khử ồn', am.lamRoGiong && 'làm rõ tiếng nói', am.chuanHoa && 'chuẩn hoá −14 LUFS', 'chặn đỉnh'].filter(Boolean).join(' · ');
  const goiY = bat
    ? `Đang nghe gần đúng như bản xuất: ${dang}. Bấm để về tiếng xem trước thường.`
    : `Nghe gần đúng như bản xuất (${dang}) — bật tắt từng xử lý ở thẻ Âm thanh.`;
  const chiSo: string[] = [];
  if (bat && tt?.chay) {
    if (am.giamNhacKhiNoi && duAn.amPhu.some((m) => m.kieu !== 'sfx') && tt.nhacDb < -0.5) chiSo.push(`nhạc ${so1(tt.nhacDb)} dB`);
    if (am.chuanHoa && Math.abs(tt.buDb) >= 0.1) chiSo.push(`bù ${tt.buDb > 0 ? '+' : ''}${so1(tt.buDb)} dB`);
  }
  return (
    <>
      {chiSo.length > 0 && <span className="ghi-chu so" data-nghe-chi-so>{chiSo.join(' · ')}</span>}
      <button className="nut trong nho" aria-pressed={bat} aria-label="Nghe như bản xuất" data-goi-y={goiY} onClick={() => datNgheBat(!bat)}>
        {Icon.loa(13)} Nghe như bản xuất
      </button>
    </>
  );
}
