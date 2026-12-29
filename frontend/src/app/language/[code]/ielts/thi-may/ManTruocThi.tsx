'use client';

/**
 * MÀN TRƯỚC KHI THI (12/11/2026) — như máy thi thật: xác nhận thông tin thí sinh → "Instructions to candidates"
 * (EN + giải thích VI gọn) → Listening có KIỂM TAI NGHE (phát câu mẫu + thanh âm lượng) → Start.
 * Toàn màn hình (cùng lớp `.thi` với phòng làm bài) — không còn menu web.
 */
import { useEffect, useRef, useState } from 'react';
import { TEN_KY_NANG } from './de/index';
import { useTenThiSinh } from './ThanhThi';
import { play, stopAudio, getVolume, setVolume } from '@/components/sach-hoc/audio';
import { useHienThi } from '../chung/MenuTren';
import s from '../chung/cdt.module.css';
import { useTranslation } from '@/context/LocaleContext';
import { CHU } from './chu';
import { huongDanThi, type DeCoManTruoc } from './chuHuongDan';
import { nhanDe } from './nhanDe';

type Props = {
  de: DeCoManTruoc;
  cheDo: 'practice' | 'full';
  phanChon: number[];
  /** Phút của lượt này (null = không giới hạn). */
  phut: number | null;
  /** Bước trong bộ đề: "Phần 2/4". */
  buocBo?: string;
  onBatDau: () => void;
  onHuy: () => void;
};

export function ManTruocThi({ de, cheDo, phanChon, phut, buocBo, onBatDau, onHuy }: Props) {
  const lg = useTranslation().locale, tx = CHU[lg];
  const { thuocTinh } = useHienThi();
  const ten = useTenThiSinh();
  const laNghe = de.kyNang === 'nghe';
  const [xacNhan, setXacNhan] = useState(false);
  const [daThu, setDaThu] = useState(false);
  const [dangPhat, setDangPhat] = useState(false);
  const [vol, setVol] = useState(1);
  const henMo = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => { setVol(getVolume()); return () => { if (henMo.current) clearTimeout(henMo.current); stopAudio(); }; }, []);
  const hd = huongDanThi({ de, cheDo, phanChon, phut });
  const kyNangEn = nhanDe(lg, TEN_KY_NANG[de.kyNang]);
  const soPhan = phanChon.length;

  const thuTai = () => {
    setDangPhat(true);
    // Máy chủ giọng chậm/hỏng thì vẫn cho Start sau 6 s — người học tự nghe được hay không là đủ để quyết định.
    if (henMo.current) clearTimeout(henMo.current);
    henMo.current = setTimeout(() => setDaThu(true), 6000);
    play([
      { text: 'This is the IELTS Listening test. If you can hear this clearly, your headphones are working. Adjust the volume now.', voice: 'uk-nu' },
      { text: 'Part one. You will hear a conversation. First you have some time to look at the questions.', voice: 'uk-nam' },
    ], () => { setDangPhat(false); setDaThu(true); });
  };

  return (
    <div className={`${s.goc} ${s.thi}`} {...thuocTinh}>
      <header className={s.thiTren}>
        <div className={s.thiSinh}><span className={s.thiSinhTen}>👤 {ten}</span><span className={s.tenThi}>IELTS {kyNangEn} · {nhanDe(lg, de.ten)}</span><span className={s.cheDoThi}>{cheDo === 'full' ? 'Full test' : 'Practice'}{buocBo ? ` · ${buocBo}` : ''}</span></div>
        <div className={s.dongHoGiua}><span className={s.dongHoChu}>{phut ? `${phut} minutes` : 'No time limit'}</span></div>
        <div className={s.thiDieuKhien}><button type="button" className={s.iconBtn} onClick={onHuy}>{tx.thoat}</button></div>
      </header>
      <div className={s.truocThi}>
        <section className={s.truocKhung}>
          <h1 className={s.truocTieuDe}>IELTS {kyNangEn}{cheDo === 'practice' ? ' — Practice' : ''}</h1>
          <p className={s.mo} style={{ margin: '0 0 16px' }}>{nhanDe(lg, de.boDe)} · {nhanDe(lg, de.capDo)} · {cheDo === 'practice' ? `${soPhan} ${de.kyNang === 'viet' ? 'task' : de.kyNang === 'doc' ? 'passage' : 'part'}` : tx.duDe}{phut ? tx.sauPhut(phut) : ''}</p>

          <h2 className={s.truocH2}>{tx.thongTin}</h2>
          <div className={s.truocThe}>
            <div><span className={s.mo}>Name</span><b>{ten}</b></div>
            <div><span className={s.mo}>Test</span><b>{kyNangEn} {cheDo === 'full' ? 'Full test' : 'Practice'}</b></div>
            <div><span className={s.mo}>Paper</span><b>{nhanDe(lg, de.ten)}</b></div>
            <div><span className={s.mo}>Date</span><b>{new Date().toLocaleDateString(lg === 'en' ? 'en-GB' : 'vi-VN')}</b></div>
          </div>
          <label className={s.truocTick}>
            <input type="checkbox" checked={xacNhan} onChange={(e) => setXacNhan(e.target.checked)} />
            <span>{tx.xacNhan}</span>
          </label>

          <h2 className={s.truocH2}>Instructions to candidates</h2>
          <ol className={s.truocDs}>{hd.en.map((x, i) => <li key={i}>{x}</li>)}</ol>
          {lg === 'vi' && <div className={s.truocVi}>
            <b>{tx.tomTatVi}</b>
            <ul>{hd.vi.map((x, i) => <li key={i}>{x}</li>)}</ul>
          </div>}

          {laNghe && (
            <>
              <h2 className={s.truocH2}>{tx.kiemTai}</h2>
              <div className={s.truocAm}>
                <button type="button" className={s.nutPhu} onClick={thuTai} disabled={dangPhat}>{dangPhat ? tx.dangPhat : daThu ? tx.phatLaiMau : tx.phatMau}</button>
                <label className={s.amLuong}>
                  🔈
                  <input type="range" min={0} max={1} step={0.05} value={vol} aria-label={tx.amLuong} onChange={(e) => { const v = Number(e.target.value); setVol(v); setVolume(v); }} />
                  🔊 <span className={s.mo}>{Math.round(vol * 100)}%</span>
                </label>
                <span className={s.mo}>{daThu ? tx.daNgheThu : tx.deoTai}</span>
              </div>
            </>
          )}

          <div className={s.hangNut} style={{ justifyContent: 'flex-start', marginTop: 22 }}>
            <button type="button" className={s.batDau} disabled={!xacNhan || (laNghe && cheDo === 'full' && !daThu)} onClick={() => { stopAudio(); onBatDau(); }}>Start test</button>
            <button type="button" className={s.nutPhu} onClick={onHuy}>{tx.quayLai}</button>
            {!xacNhan && <span className={s.mo}>{tx.tickXacNhan}</span>}
            {xacNhan && laNghe && cheDo === 'full' && !daThu && <span className={s.mo}>{tx.phaiNgheThu}</span>}
          </div>
        </section>
      </div>
    </div>
  );
}
