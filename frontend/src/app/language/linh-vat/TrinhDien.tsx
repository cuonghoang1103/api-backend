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
  const [phuKien, setPhuKien] = useState<PhuKienGau>('khong');
  const [chayNgang, setChayNgang] = useState(false);

  return (
    <main className={s.trang}>
      <header className={s.dau}>
        <h1>Gấu CT</h1>
        <p>
          Linh vật của CT Language — SVG tách lớp, 8 biểu cảm × 6 dáng × {SKIN_GAU.length} skin × {PHU_KIEN_GAU.length - 1} phụ kiện đầu, cảnh xe máy, bốn mùa, 6 huy hiệu;
          hoạt hình bằng CSS. Bấm nút để đổi; mọi ô bên
          dưới đều bấm được.
        </p>
      </header>

      <section className={s.san}>
        <div className={s.sanKhau}>
          <GauCT bieuCam={bieuCam} dang={dang} skin={skin} phuKien={phuKien} kichThuoc={co} dongDay={dongDay} />
        </div>
        <div className={s.bangNut}>
          <HangNut nhan="Biểu cảm" ds={BIEU_CAM_GAU} ten={TEN_BIEU_CAM} chon={bieuCam} doi={setBieuCam} />
          <HangNut nhan="Dáng" ds={DANG_GAU} ten={TEN_DANG} chon={dang} doi={setDang} />
          <HangNut nhan="Skin" ds={SKIN_GAU} ten={TEN_SKIN} chon={skin} doi={setSkin} />
          <HangNut nhan="Phụ kiện" ds={PHU_KIEN_GAU} ten={TEN_PHU_KIEN} chon={phuKien} doi={setPhuKien} />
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
              <GauCT bieuCam="vui" dang={k === 'totNghiep' || k === 'sieuAnhHung' ? 'coVu' : 'vayChao'} skin={k} kichThuoc={150} dongDay={dongDay} nhan="" />
              <span>{TEN_SKIN[k]}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>Phụ kiện đầu</h2>
        <div className={s.luoi}>
          {PHU_KIEN_GAU.filter((k) => k !== 'khong').map((k) => (
            <button key={k} type="button" className={`${s.o} ${k === phuKien ? s.oChon : ''}`} onClick={() => setPhuKien(k)}>
              <GauCT bieuCam="vui" skin={skin} phuKien={k} kichThuoc={132} dongDay={dongDay} nhan="" />
              <span>{TEN_PHU_KIEN[k]}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2>Cảnh xe máy</h2>
        <div className={s.canhXe}>
          <div className={s.sanKhau}>
            <GauXeMay kichThuoc={Math.min(460, co * 1.5)} dongDay={dongDay} />
          </div>
          <div className={s.cotXe}>
            <div className={s.oTinh}>
              <TaiGau chu="Đang nạp bộ từ…" />
            </div>
            <div className={s.oTinh}>
              <TaiGau kieu="docSach" chu="Sổ từ còn trống — học bài đầu tiên nhé" co={120} />
            </div>
            <button type="button" className={`${s.nut} ${s.nutChon}`} onClick={() => setChayNgang(true)} disabled={chayNgang}>
              ▶ Chạy ngang màn hình (lên cấp)
            </button>
          </div>
        </div>
        {chayNgang && <XeMayChayNgang onXong={() => setChayNgang(false)} />}
      </section>

      <section>
        <h2>Bốn mùa <small className={s.ghiChu}>— hôm nay tự chọn: {TEN_MUA[muaTheoNgay()]}</small></h2>
        <div className={s.luoiMua}>
          {MUA_GAU.map((m) => (
            <figure key={m} className={s.oMua}>
              <GauMua mua={m} nen kichThuoc={230} dang={m === 'xuan' ? 'coVu' : m === 'he' ? 'dung' : 'vayChao'} bieuCam={m === 'xuan' ? 'cuoi' : 'vui'} dongDay={dongDay} />
              <figcaption>{TEN_MUA[m]}</figcaption>
            </figure>
          ))}
        </div>
        <h3 className={s.h3}>Không nền + skin theo ngôn ngữ (cách gắn ở trang /language/[code])</h3>
        <div className={s.luoi}>
          {MUA_GAU.map((m, i) => (
            <div key={m} className={s.o}>
              <GauMua mua={m} skin={(['yukata', 'leHoi', 'hocSinh', 'khong'] as const)[i]} kichThuoc={150} dongDay={dongDay} nhan="" />
              <span>{TEN_MUA[m]} · {TEN_SKIN[(['yukata', 'leHoi', 'hocSinh', 'khong'] as const)[i]]}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Huy hiệu thành tích</h2>
        <div className={s.luoi}>
          {HUY_HIEU_GAU.map((h) => (
            <div key={h} className={s.o}>
              <HuyHieuGau loai={h} kichThuoc={136} dongDay={dongDay} />
              <span>{TEN_HUY_HIEU[h]}</span>
            </div>
          ))}
        </div>
        <div className={s.coNho}>
          {HUY_HIEU_GAU.map((h, i) => (
            <figure key={h}>
              <HuyHieuGau loai={h} kichThuoc={[40, 48, 56, 64, 72, 72][i]} khoa={i >= 4} dongDay={false} />
              <figcaption>{[40, 48, 56, 64, 72, 72][i]}{i >= 4 ? ' · khoá' : ''}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section>
        <h2>Cỡ nhỏ — toàn thân và biến thể CHỈ ĐẦU (avatar 24–32 px)</h2>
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
              <figcaption>{c} · đầu</figcaption>
            </figure>
          ))}
          {(['cuoi', 'buon', 'ngacNhien', 'suyNghi'] as const).map((b) => (
            <figure key={b}>
              <span className={s.avatar} style={{ width: 40, height: 40 }}>
                <GauCT kieu="dau" bieuCam={b} kichThuoc={32} dongDay={false} nhan="" />
              </span>
              <figcaption>32 · {TEN_BIEU_CAM[b]}</figcaption>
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
