'use client';

import { useState } from 'react';
import {
  BIEU_CAM_GAU,
  DANG_GAU,
  GauCT,
  SKIN_GAU,
  TEN_BIEU_CAM,
  TEN_DANG,
  TEN_SKIN,
  type BieuCamGau,
  type DangGau,
  type SkinGau,
} from '@/components/linh-vat';
import s from './linhvat.module.css';

function HangNut<T extends string>({
  nhan,
  ds,
  ten,
  chon,
  doi,
}: {
  nhan: string;
  ds: readonly T[];
  ten: Record<T, string>;
  chon: T;
  doi: (v: T) => void;
}) {
  return (
    <div className={s.hangNut} role="group" aria-label={nhan}>
      <span className={s.nhanNut}>{nhan}</span>
      {ds.map((v) => (
        <button key={v} type="button" className={`${s.nut} ${v === chon ? s.nutChon : ''}`} aria-pressed={v === chon} onClick={() => doi(v)}>
          {ten[v]}
        </button>
      ))}
    </div>
  );
}

export default function TrinhDien() {
  const [bieuCam, setBieuCam] = useState<BieuCamGau>('vui');
  const [dang, setDang] = useState<DangGau>('vayChao');
  const [skin, setSkin] = useState<SkinGau>('khong');
  const [dongDay, setDongDay] = useState(true);
  const [co, setCo] = useState(280);

  return (
    <main className={s.trang}>
      <header className={s.dau}>
        <h1>Gấu CT</h1>
        <p>
          Linh vật của CT Language — SVG tách lớp, 8 biểu cảm × 6 dáng × {SKIN_GAU.length} skin, hoạt hình bằng CSS. Bấm nút để đổi; mọi ô bên
          dưới đều bấm được.
        </p>
      </header>

      <section className={s.san}>
        <div className={s.sanKhau}>
          <GauCT bieuCam={bieuCam} dang={dang} skin={skin} kichThuoc={co} dongDay={dongDay} />
        </div>
        <div className={s.bangNut}>
          <HangNut nhan="Biểu cảm" ds={BIEU_CAM_GAU} ten={TEN_BIEU_CAM} chon={bieuCam} doi={setBieuCam} />
          <HangNut nhan="Dáng" ds={DANG_GAU} ten={TEN_DANG} chon={dang} doi={setDang} />
          <HangNut nhan="Skin" ds={SKIN_GAU} ten={TEN_SKIN} chon={skin} doi={setSkin} />
          <div className={s.hangNut}>
            <span className={s.nhanNut}>Khác</span>
            <button type="button" className={`${s.nut} ${dongDay ? s.nutChon : ''}`} aria-pressed={dongDay} onClick={() => setDongDay((v) => !v)}>
              {dongDay ? 'Đang chuyển động' : 'Đứng yên'}
            </button>
            <label className={s.truot}>
              Cỡ {co}px
              <input type="range" min={96} max={360} step={4} value={co} onChange={(e) => setCo(Number(e.target.value))} />
            </label>
          </div>
        </div>
      </section>

      <section>
        <h2>8 biểu cảm</h2>
        <div className={s.luoi}>
          {BIEU_CAM_GAU.map((b) => (
            <button key={b} type="button" className={`${s.o} ${b === bieuCam ? s.oChon : ''}`} onClick={() => setBieuCam(b)}>
              <GauCT bieuCam={b} skin={skin} kichThuoc={132} dongDay={dongDay} nhan="" />
              <span>{TEN_BIEU_CAM[b]}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>6 dáng</h2>
        <div className={s.luoi}>
          {DANG_GAU.map((d) => (
            <button key={d} type="button" className={`${s.o} ${d === dang ? s.oChon : ''}`} onClick={() => setDang(d)}>
              <GauCT bieuCam={d === 'nhay' || d === 'coVu' ? 'anMung' : 'vui'} dang={d} skin={skin} kichThuoc={132} dongDay={dongDay} nhan="" />
              <span>{TEN_DANG[d]}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>Skin</h2>
        <div className={s.luoi}>
          {SKIN_GAU.map((k) => (
            <button key={k} type="button" className={`${s.o} ${k === skin ? s.oChon : ''}`} onClick={() => setSkin(k)}>
              <GauCT bieuCam="vui" dang={k === 'totNghiep' ? 'coVu' : 'vayChao'} skin={k} kichThuoc={150} dongDay={dongDay} nhan="" />
              <span>{TEN_SKIN[k]}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>Cỡ nhỏ (đọc được ở 24–64 px?)</h2>
        <div className={s.coNho}>
          {[24, 32, 40, 48, 64, 96].map((c) => (
            <figure key={c}>
              <GauCT bieuCam={bieuCam} skin={skin} kichThuoc={c} dongDay={false} bongDat={false} nhan="" />
              <figcaption>{c}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section>
        <h2>Ma trận biểu cảm × dáng</h2>
        <div className={s.cuon}>
          <table className={s.maTran}>
            <thead>
              <tr>
                <th />
                {DANG_GAU.map((d) => (
                  <th key={d}>{TEN_DANG[d]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BIEU_CAM_GAU.map((b) => (
                <tr key={b}>
                  <th>{TEN_BIEU_CAM[b]}</th>
                  {DANG_GAU.map((d) => (
                    <td key={d}>
                      <button
                        type="button"
                        className={s.oNho}
                        aria-label={`${TEN_BIEU_CAM[b]} · ${TEN_DANG[d]}`}
                        onClick={() => {
                          setBieuCam(b);
                          setDang(d);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        <GauCT bieuCam={b} dang={d} skin={skin} kichThuoc={92} dongDay={dongDay} nhan="" />
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
