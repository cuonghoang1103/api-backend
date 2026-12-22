'use client';

import { useState } from 'react';
import {
  BIEU_CAM_GAU,
  DANG_GAU,
  GauCT,
  GauMua,
  GauXeMay,
  HUY_HIEU_GAU,
  HuyHieuGau,
  MUA_GAU,
  PHU_KIEN_GAU,
  SKIN_GAU,
  TEN_BIEU_CAM,
  TEN_DANG,
  TEN_HUY_HIEU,
  TEN_MUA,
  TEN_PHU_KIEN,
  TEN_SKIN,
  TaiGau,
  XeMayChayNgang,
  muaTheoNgay,
  type BieuCamGau,
  type DangGau,
  type PhuKienGau,
  type SkinGau,
} from '@/components/linh-vat';
import { useChu, useTieng } from '@/app/language/chu/chung';
import { CHU, TEN_EN } from './chu';
import s from './linhvat.module.css';

const TEN_VI = { bieuCam: TEN_BIEU_CAM, dang: TEN_DANG, skin: TEN_SKIN, phuKien: TEN_PHU_KIEN, mua: TEN_MUA, huyHieu: TEN_HUY_HIEU };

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
  const tx = useChu(CHU);
  const tieng = useTieng();
  const ten = tieng === 'en' ? TEN_EN : TEN_VI;
  const [bieuCam, setBieuCam] = useState<BieuCamGau>('vui');
  const [dang, setDang] = useState<DangGau>('vayChao');
  const [skin, setSkin] = useState<SkinGau>('khong');
  const [dongDay, setDongDay] = useState(true);
  const [co, setCo] = useState(280);
  const [phuKien, setPhuKien] = useState<PhuKienGau>('khong');
  const [chayNgang, setChayNgang] = useState(false);

  return (
    <main className={s.trang}>
      <header className={s.dau}>
        <h1>{tx.gauCt}</h1>
        <p>
          {tx.moDau(SKIN_GAU.length, PHU_KIEN_GAU.length - 1)}
        </p>
      </header>

      <section className={s.san}>
        <div className={s.sanKhau}>
          <GauCT bieuCam={bieuCam} dang={dang} skin={skin} phuKien={phuKien} kichThuoc={co} dongDay={dongDay} />
        </div>
        <div className={s.bangNut}>
          <HangNut nhan={tx.bieuCam} ds={BIEU_CAM_GAU} ten={ten.bieuCam} chon={bieuCam} doi={setBieuCam} />
          <HangNut nhan={tx.dang} ds={DANG_GAU} ten={ten.dang} chon={dang} doi={setDang} />
          <HangNut nhan="Skin" ds={SKIN_GAU} ten={ten.skin} chon={skin} doi={setSkin} />
          <HangNut nhan={tx.phuKien} ds={PHU_KIEN_GAU} ten={ten.phuKien} chon={phuKien} doi={setPhuKien} />
          <div className={s.hangNut}>
            <span className={s.nhanNut}>{tx.khac}</span>
            <button type="button" className={`${s.nut} ${dongDay ? s.nutChon : ''}`} aria-pressed={dongDay} onClick={() => setDongDay((v) => !v)}>
              {dongDay ? tx.dongDay : tx.dungYen}
            </button>
            <label className={s.truot}>
              {tx.co(co)}
              <input type="range" min={96} max={360} step={4} value={co} onChange={(e) => setCo(Number(e.target.value))} />
            </label>
          </div>
        </div>
      </section>

      <section>
        <h2>{tx.tamBieuCam}</h2>
        <div className={s.luoi}>
          {BIEU_CAM_GAU.map((b) => (
            <button key={b} type="button" className={`${s.o} ${b === bieuCam ? s.oChon : ''}`} onClick={() => setBieuCam(b)}>
              <GauCT bieuCam={b} skin={skin} kichThuoc={132} dongDay={dongDay} nhan="" />
              <span>{ten.bieuCam[b]}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>{tx.sauDang}</h2>
        <div className={s.luoi}>
          {DANG_GAU.map((d) => (
            <button key={d} type="button" className={`${s.o} ${d === dang ? s.oChon : ''}`} onClick={() => setDang(d)}>
              <GauCT bieuCam={d === 'nhay' || d === 'coVu' ? 'anMung' : 'vui'} dang={d} skin={skin} kichThuoc={132} dongDay={dongDay} nhan="" />
              <span>{ten.dang[d]}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>Skin</h2>
        <div className={s.luoi}>
          {SKIN_GAU.map((k) => (
            <button key={k} type="button" className={`${s.o} ${k === skin ? s.oChon : ''}`} onClick={() => setSkin(k)}>
              <GauCT bieuCam="vui" dang={k === 'totNghiep' || k === 'sieuAnhHung' ? 'coVu' : 'vayChao'} skin={k} kichThuoc={150} dongDay={dongDay} nhan="" />
              <span>{ten.skin[k]}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>{tx.phuKienDau}</h2>
        <div className={s.luoi}>
          {PHU_KIEN_GAU.filter((k) => k !== 'khong').map((k) => (
            <button key={k} type="button" className={`${s.o} ${k === phuKien ? s.oChon : ''}`} onClick={() => setPhuKien(k)}>
              <GauCT bieuCam="vui" skin={skin} phuKien={k} kichThuoc={132} dongDay={dongDay} nhan="" />
              <span>{ten.phuKien[k]}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>{tx.xeMay}</h2>
        <div className={s.canhXe}>
          <div className={s.sanKhau}>
            <GauXeMay kichThuoc={Math.min(460, co * 1.5)} dongDay={dongDay} />
          </div>
          <div className={s.cotXe}>
            <div className={s.oTinh}>
              <TaiGau chu={tx.dangNap} />
            </div>
            <div className={s.oTinh}>
              <TaiGau kieu="docSach" chu={tx.soTrong} co={120} />
            </div>
            <button type="button" className={`${s.nut} ${s.nutChon}`} onClick={() => setChayNgang(true)} disabled={chayNgang}>
              {tx.chayNgang}
            </button>
          </div>
        </div>
        {chayNgang && <XeMayChayNgang onXong={() => setChayNgang(false)} />}
      </section>

      <section>
        <h2>{tx.bonMua} <small className={s.ghiChu}>{tx.homNay(ten.mua[muaTheoNgay()])}</small></h2>
        <div className={s.luoiMua}>
          {MUA_GAU.map((m) => (
            <figure key={m} className={s.oMua}>
              <GauMua mua={m} nen kichThuoc={230} dang={m === 'xuan' ? 'coVu' : m === 'he' ? 'dung' : 'vayChao'} bieuCam={m === 'xuan' ? 'cuoi' : 'vui'} dongDay={dongDay} />
              <figcaption>{ten.mua[m]}</figcaption>
            </figure>
          ))}
        </div>
        <h3 className={s.h3}>{tx.khongNen}</h3>
        <div className={s.luoi}>
          {MUA_GAU.map((m, i) => (
            <div key={m} className={s.o}>
              <GauMua mua={m} skin={(['yukata', 'leHoi', 'hocSinh', 'khong'] as const)[i]} kichThuoc={150} dongDay={dongDay} nhan="" />
              <span>{ten.mua[m]} · {ten.skin[(['yukata', 'leHoi', 'hocSinh', 'khong'] as const)[i]]}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>{tx.huyHieu}</h2>
        <div className={s.luoi}>
          {HUY_HIEU_GAU.map((h) => (
            <div key={h} className={s.o}>
              <HuyHieuGau tieng={tieng} loai={h} kichThuoc={136} dongDay={dongDay} />
              <span>{ten.huyHieu[h]}</span>
            </div>
          ))}
        </div>
        <div className={s.coNho}>
          {HUY_HIEU_GAU.map((h, i) => (
            <figure key={h}>
              <HuyHieuGau tieng={tieng} loai={h} kichThuoc={[40, 48, 56, 64, 72, 72][i]} khoa={i >= 4} dongDay={false} />
              <figcaption>{[40, 48, 56, 64, 72, 72][i]}{i >= 4 ? tx.khoa : ''}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section>
        <h2>{tx.coNho}</h2>
        <div className={s.coNho}>
          {[24, 32, 40, 48, 64, 96].map((c) => (
            <figure key={c}>
              <GauCT bieuCam={bieuCam} skin={skin} kichThuoc={c} dongDay={false} bongDat={false} nhan="" />
              <figcaption>{c}</figcaption>
            </figure>
          ))}
        </div>
        <div className={s.coNho}>
          {[20, 24, 28, 32, 40, 48, 64].map((c) => (
            <figure key={c}>
              <span className={s.avatar} style={{ width: c + 8, height: c + 8 }}>
                <GauCT kieu="dau" bieuCam={bieuCam} skin={skin} phuKien={phuKien} kichThuoc={c} dongDay={false} nhan="" />
              </span>
              <figcaption>{tx.dau(c)}</figcaption>
            </figure>
          ))}
          {(['cuoi', 'buon', 'ngacNhien', 'suyNghi'] as const).map((b) => (
            <figure key={b}>
              <span className={s.avatar} style={{ width: 40, height: 40 }}>
                <GauCT kieu="dau" bieuCam={b} kichThuoc={32} dongDay={false} nhan="" />
              </span>
              <figcaption>32 · {ten.bieuCam[b]}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section>
        <h2>{tx.maTran}</h2>
        <div className={s.cuon}>
          <table className={s.maTran}>
            <thead>
              <tr>
                <th />
                {DANG_GAU.map((d) => (
                  <th key={d}>{ten.dang[d]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BIEU_CAM_GAU.map((b) => (
                <tr key={b}>
                  <th>{ten.bieuCam[b]}</th>
                  {DANG_GAU.map((d) => (
                    <td key={d}>
                      <button
                        type="button"
                        className={s.oNho}
                        aria-label={`${ten.bieuCam[b]} · ${ten.dang[d]}`}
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
