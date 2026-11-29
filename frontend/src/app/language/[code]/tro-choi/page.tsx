'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import Gau from './Gau';
import { ChiCoNhat, KhungTrang } from './Chung';
import { GAME_CAU_CHU, GAME_TAI_THINH } from './danhMuc';
import { CanhHoXemThu } from './cau-chu/ManCauChu';
import { CanhLeHoiXemThu } from './tai-thinh/ManTaiThinh';
import { demSoNho, docChuoi, docKyLuc, docSoNho, docXu, taiDeDekiru, TEN_HOP, type MucTroChoi } from './khung';
import s from './trochoi.module.css';

const SAP_CO: Array<{ bieu: string; ten: string; moTa: string; nhan: string; nho: string }> = [
  { bieu: '🏃', ten: 'Gấu Chạy Ghép Câu', moTa: 'Gấu chạy 3 làn, ăn đúng MẢNH tiếp theo của câu — ghép xong nhảy qua cổng torii, đọc to cả câu.', nhan: 'Đã có trên iOS', nho: 'Trật tự câu · trợ từ' },
  { bieu: '🖌️', ten: 'Gấu Thư Pháp', moTa: 'Chữ trôi xuống — VIẾT TAY đúng chữ (Apple Pencil / ngón tay) để Gấu vung bút hạ.', nhan: 'Đã có trên iOS', nho: 'Kana · Kanji theo nét' },
  { bieu: '🍜', ten: 'Bếp Gấu Bận Rộn', moTa: 'Khách gọi món bằng tiếng Nhật kèm số đếm — kéo đúng món, đủ số lượng vào khay trước khi khách hết kiên nhẫn.', nhan: 'Đã có trên iOS', nho: 'Nghe hiểu · số đếm' },
  { bieu: '☄️', ten: 'Gấu Canh Trời', moTa: 'Chữ rơi từ trời — gõ đúng cách đọc để Gấu bắn hạ trước khi chạm đất.', nhan: 'Đã có trên iOS', nho: 'Cách đọc · gõ romaji' },
  { bieu: '💬', ten: 'Gấu Đối Đáp', moTa: 'Bạn Nhật hỏi một câu — 4 giây để chọn (hoặc NÓI) câu đáp hợp lý. Luyện đúng phần thi nói hỏi–đáp.', nhan: 'Trò mới · bản thiết kế', nho: 'Phản xạ hội thoại' },
];

/** 🎮 Sảnh trò chơi CT Language — nguyên mẫu web (29/11/2026). Route chưa gắn vào menu. */
export default function TroChoiPage() {
  const code = String(useParams().code);
  const [de, setDe] = useState<MucTroChoi[] | null>(null);
  const [san, setSan] = useState(false);
  useEffect(() => { void taiDeDekiru().then(setDe); setSan(true); }, []);
  const tk = useMemo(() => (san && de ? demSoNho(de, docSoNho('ja')) : null), [san, de]);
  const chuoi = san ? docChuoi() : { dem: 0, homNay: false };
  const xu = san ? docXu() : 0;

  if (code !== 'ja') return <ChiCoNhat code={code} />;
  const game = [
    { g: GAME_CAU_CHU, canh: <CanhHoXemThu />, duong: 'cau-chu', nho: 'Từ vựng · nghe → chữ', nhan: 'Chung bảng điểm với iOS' },
    { g: GAME_TAI_THINH, canh: <CanhLeHoiXemThu />, duong: 'tai-thinh', nho: 'Nghe → ảnh · tự gọi tên', nhan: 'Trò mới' },
  ];
  return (
    <KhungTrang code={code} tieuDe="Sảnh">
      <header className={s.heroSanh}>
        <div className={s.heroChu}>
          <div className={s.kicker}>CT Language · Tiếng Nhật · Dekiru Bài 1–10</div>
          <h1 className={s.h1}>Vừa chơi, vừa học, <em>vừa nhớ</em>.</h1>
          <p className={s.khauHieu}>Mỗi ván 1–2 phút. Trò nào cũng dùng chung một <b>sổ nhớ</b>: từ sắp quên ra trước, từ vừa sai quay lại ngay trong ván.</p>
          <div className={s.daySo}>
            <div><b>🔥 {chuoi.dem}</b><small>ngày liên tiếp{chuoi.homNay ? ' · hôm nay ✓' : ''}</small></div>
            <div><b>🪙 {xu}</b><small>xu</small></div>
            <div><b>{tk ? tk.thuoc : '—'}<i>/{de?.length ?? 683}</i></b><small>từ đã nhớ khá trở lên</small></div>
            <div><b>{tk ? tk.toiHan : '—'}</b><small>từ tới hạn ôn</small></div>
          </div>
        </div>
        <div className={s.heroGau}><Gau tamTrang="vui" size={150} /></div>
      </header>

      <div className={s.luoiGame}>
        {game.map(({ g, canh, duong, nho, nhan }) => (
          <Link key={g.ma} href={`/language/${code}/tro-choi/${duong}`} className={s.theGame} style={{ ['--c1' as string]: g.mau[0], ['--c2' as string]: g.mau[1] }}>
            <div className={s.theGameCanh}>{canh}</div>
            <div className={s.theGameThan}>
              <div className={s.theGameNhan}><span>{nhan}</span><span className={s.nhanNho}>{nho}</span></div>
              <h2 className={s.h2}>{g.ten}</h2>
              <p className={s.mo}>{g.khauHieu}</p>
              <div className={s.theGameChan}>
                <span className={s.mo}>Kỷ lục 60 giây: <b>{san ? docKyLuc(g.ma, '60-giay', 'ja') || '—' : '—'}</b></span>
                <span className={s.nutChoi}>Chơi ▶</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <h3 className={s.h3} style={{ margin: '28px 4px 12px' }}>Sắp lên web <span className={s.mo}>— cùng khung, cùng bảng điểm với app</span></h3>
      <div className={s.luoiSap}>
        {SAP_CO.map((x) => (
          <div key={x.ten} className={s.theSap}>
            <div className={s.theSapBieu}>{x.bieu}</div>
            <div>
              <div className={s.theGameNhan}><span>{x.nhan}</span><span className={s.nhanNho}>{x.nho}</span></div>
              <b>{x.ten}</b>
              <p className={s.mo}>{x.moTa}</p>
            </div>
          </div>
        ))}
      </div>

      {tk && (
        <section className={s.the} style={{ marginTop: 28 }}>
          <h3 className={s.h3}>Sổ nhớ của bạn <span className={s.mo}>— {de?.length} từ có ảnh của Dekiru Bài 1–10</span></h3>
          <div className={s.soNho}>
            {tk.hop.map((n, i) => (
              <div key={i} className={s.soNhoO}>
                <div className={s.soNhoCot}><i style={{ height: `${Math.max(n ? 6 : 0, (n / (de?.length || 1)) * 100)}%` }} data-h={i} /></div>
                <b>{n}</b><small>{TEN_HOP[i]}</small>
              </div>
            ))}
          </div>
          <p className={s.mo}>Đúng ⇒ từ lên một hộp, hẹn gặp lại sau 10 phút → 1 → 3 → 7 → 16 ngày. Sai ⇒ về hộp “Vừa gặp”. Sổ lưu trên máy này (bản chính thức sẽ đồng bộ tài khoản).</p>
        </section>
      )}
    </KhungTrang>
  );
}
