'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { GauMua, skinTheoNgonNgu } from '@/components/linh-vat';
import { ChuaCoNgonNgu, KhungTrang, SoNhoDongBo, datNnTroChoi } from './Chung';
import { GAME_CAU_CHU, GAME_DOI_DAP, GAME_TAI_THINH } from './danhMuc';
import { CanhHoXemThu } from './cau-chu/ManCauChu';
import { CanhLeHoiXemThu } from './tai-thinh/ManTaiThinh';
import { CanhDoiDapXemThu } from './doi-dap/ManDoiDap';
import { HOP_CAO_NHAT, TEN_HOP, TEN_NN, docChuoi, docKyLuc, docSoNho, docXu, laNnGame, useSoNho, type NnGame } from './khung';
import s from './trochoi.module.css';

const NGUON: Record<NnGame, string> = {
  ja: 'Dekiru Bài 1–10 · 49 chủ đề có ảnh · trắc nghiệm ngữ pháp đã soát',
  zh: '~1.200 từ có ảnh theo 49 chủ đề · ngữ pháp HSK 1–6',
  en: '~1.600 từ có ảnh theo chủ đề + tiếng Anh IT · ngữ pháp A1–C1',
};

const SAP_CO: Array<{ bieu: string; ten: string; moTa: string; nhan: string; nho: string }> = [
  { bieu: '🏃', ten: 'Gấu Chạy Ghép Câu', moTa: 'Gấu chạy 3 làn, ăn đúng MẢNH tiếp theo của câu — ghép xong nhảy qua cổng, đọc to cả câu.', nhan: 'Đã có trên iOS', nho: 'Trật tự câu · trợ từ' },
  { bieu: '🖌️', ten: 'Gấu Thư Pháp', moTa: 'Chữ trôi xuống — VIẾT TAY đúng chữ (Apple Pencil / ngón tay) để Gấu vung bút hạ.', nhan: 'Đã có trên iOS', nho: 'Kana · chữ Hán theo nét' },
  { bieu: '🍜', ten: 'Bếp Gấu Bận Rộn', moTa: 'Khách gọi món kèm số đếm — kéo đúng món, đủ số lượng vào khay trước khi khách hết kiên nhẫn.', nhan: 'Đã có trên iOS', nho: 'Nghe hiểu · số đếm' },
  { bieu: '☄️', ten: 'Gấu Canh Trời', moTa: 'Chữ rơi từ trời — gõ đúng cách đọc để Gấu bắn hạ trước khi chạm đất.', nhan: 'Đã có trên iOS', nho: 'Cách đọc · gõ' },
];

/** 🎮 Sảnh trò chơi CT Language — /language/<ja|zh|en>/tro-choi (29/11/2026). */
export default function TroChoiPage() {
  const code = String(useParams().code);
  const nn = laNnGame(code) ? code : null;
  const [san, setSan] = useState(false);
  const { phien } = useSoNho(nn);
  useEffect(() => { if (nn) datNnTroChoi(nn); setSan(true); }, [nn]);
  const tk = useMemo(() => {
    if (!san || !nn) return null;
    const ds = Object.values(docSoNho(nn));
    const hop = new Array<number>(HOP_CAO_NHAT + 1).fill(0);
    const nay = Date.now();
    let toiHan = 0;
    for (const o of ds) { hop[o.h]! += 1; if (o.h > 0 && o.d <= nay) toiHan += 1; }
    return { hop, tong: ds.length, toiHan, thuoc: hop.slice(3).reduce((a, b) => a + b, 0) };
  }, [san, nn, phien]); // eslint-disable-line react-hooks/exhaustive-deps
  const chuoi = san ? docChuoi() : { dem: 0, homNay: false };
  const xu = san ? docXu() : 0;

  if (!nn) return <ChuaCoNgonNgu code={code} />;
  const game = [
    { g: GAME_CAU_CHU, canh: <CanhHoXemThu nn={nn} />, duong: 'cau-chu', nho: 'Từ vựng · nghe → chữ', nhan: 'Chung bảng điểm với iOS' },
    { g: GAME_TAI_THINH, canh: <CanhLeHoiXemThu />, duong: 'tai-thinh', nho: 'Nghe → ảnh · tự gọi tên', nhan: 'Chung bảng điểm với iOS' },
    { g: GAME_DOI_DAP, canh: <CanhDoiDapXemThu />, duong: 'doi-dap', nho: 'Phản xạ hỏi – đáp · ngữ pháp', nhan: 'Trò mới' },
  ];
  return (
    <KhungTrang code={code} tieuDe="Sảnh">
      <header className={s.heroSanh}>
        <div className={s.heroChu}>
          <div className={s.kicker}>CT Language · {TEN_NN[nn]} · {NGUON[nn]}</div>
          <h1 className={s.h1}>Vừa chơi, vừa học, <em>vừa nhớ</em>.</h1>
          <p className={s.khauHieu}>Mỗi ván 1–2 phút. Trò nào cũng dùng chung một <b>sổ nhớ</b>: từ sắp quên ra trước, từ vừa sai quay lại ngay trong ván.</p>
          <div className={s.daySo}>
            <div><b>🔥 {chuoi.dem}</b><small>ngày liên tiếp{chuoi.homNay ? ' · hôm nay ✓' : ''}</small></div>
            <div><b>🪙 {xu}</b><small>xu</small></div>
            <div><b>{tk ? tk.thuoc : '—'}<i>/{tk?.tong ?? 0}</i></b><small>đã nhớ khá trở lên</small></div>
            <div><b>{tk ? tk.toiHan : '—'}</b><small>tới hạn ôn</small></div>
          </div>
        </div>
        <div className={s.heroGau}><GauMua bieuCam="vui" dang="vayChao" skin={skinTheoNgonNgu(nn)} kichThuoc={176} nhan="Gấu CT vẫy chào" /></div>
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
                <span className={s.mo}>Kỷ lục: <b>{san ? Math.max(docKyLuc(g.ma, '60-giay', nn), docKyLuc(g.ma, 'vuot-chang', nn)) || '—' : '—'}</b></span>
                <span className={s.nutChoi}>Chơi ▶</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {tk && (
        <section className={s.the} style={{ marginTop: 28 }}>
          <h3 className={s.h3}>Sổ nhớ {TEN_NN[nn]} <span className={s.mo}>— {tk.tong} từ / câu đã gặp trong trò chơi</span></h3>
          <div className={s.soNho}>
            {tk.hop.map((n, i) => (
              <div key={i} className={s.soNhoO}>
                <div className={s.soNhoCot}><i style={{ height: `${tk.tong ? Math.max(n ? 6 : 0, (n / tk.tong) * 100) : 0}%` }} data-h={i} /></div>
                <b>{n}</b><small>{TEN_HOP[i]}</small>
              </div>
            ))}
          </div>
          <p className={s.mo}>Đúng ⇒ lên một hộp, hẹn gặp lại sau 10 phút → 1 → 3 → 7 → 16 ngày. Sai ⇒ về hộp “Vừa gặp”. <SoNhoDongBo />.</p>
        </section>
      )}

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
    </KhungTrang>
  );
}
