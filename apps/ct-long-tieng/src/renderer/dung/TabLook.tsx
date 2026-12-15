/**
 * Thẻ "Look" (K1): preset điện ảnh 1 chạm (Cinematic, Vlog ấm, Tech tối…) cho cả dự án hoặc một clip, rồi chỉnh từng
 * thông số. Mỗi bấm = MỘT lệnh (`apLook` / `datLook`) ⇒ một bước ⌘Z; kéo thanh gộp thành một bước theo khoá.
 * Ảnh mẫu dựng trên CHÍNH khung đang xem bằng chuỗi ffmpeg của bản xuất (`khungMau`), như ảnh mẫu LUT.
 */
import { useMemo, useState } from 'react';
import type { DuAn } from '../../shared/duAn';
import { viTriTrongChuoi } from '../../shared/chuoi';
import { KHUNG_DEN, LOOK_KHONG, lookCoTacDung, lookTuPreset, PRESET_LOOK, type KhungDen, type Look } from '../../shared/look';
import { Icon } from '../Hinh';
import { Truot } from './BangHieuUng';
import { useKho } from './KhoLuoi';
import type { ThucHien } from './TrinhDung';

export function TabLook({ duAn, t, chon, thucHien, mucId }: { duAn: DuAn; t: number; chon: string | null; thucHien: ThucHien; mucId: string }) {
  const { kho } = useKho();
  const [phamVi, datPhamVi] = useState<'du-an' | 'clip'>('du-an');
  const [cuongDo, datCuongDo] = useState(1);
  const [mau, datMau] = useState<Record<string, string>>({});
  const [dangMau, datDangMau] = useState(false);
  const vt = viTriTrongChuoi(duAn.chuoi, t);
  const clip = duAn.chuoi.find((c) => c.id === chon) ?? (vt ? duAn.chuoi[vt.i] : null);
  const iClip = clip ? duAn.chuoi.indexOf(clip) : -1;
  const laClip = phamVi === 'clip' && !!clip;
  const rieng = laClip ? clip!.look : undefined;
  const hien: Look = (laClip ? rieng ?? duAn.look : duAn.look) ?? LOOK_KHONG;
  const theoClip = laClip ? { clip: clip!.id } : {};
  const ap = (preset: string | null) => thucHien({ loai: 'apLook', preset, cuongDo, ...theoClip });
  const dat = (x: Partial<Look>, khoa?: string) => thucHien({ loai: 'datLook', thayDoi: x, ...theoClip }, khoa ? `look-${khoa}-${laClip ? clip!.id : 'da'}` : null);
  const luts = useMemo(() => (kho?.muc ?? []).filter((x) => x.loai === 'mau' && x.duongDan && !(x as { laChuyenDoiLog?: boolean }).laChuyenDoiLog), [kho]);

  /** Dự án thử với look `l` ở phạm vi đang chọn (cho ảnh mẫu). */
  const thu = (l: Look | null): DuAn => {
    if (laClip) return { ...duAn, chuoi: duAn.chuoi.map((c) => (c.id === clip!.id ? { ...c, look: l ?? { ...LOOK_KHONG, preset: 'khong' } } : c)) };
    const z: DuAn = { ...duAn, chuoi: duAn.chuoi.map((c, i) => (i === iClip ? { ...c, look: undefined } : c)) };
    if (l) z.look = l; else delete z.look;
    return z;
  };
  const dungMau = async () => {
    datDangMau(true);
    datMau({});
    for (const ma of ['khong', ...Object.keys(PRESET_LOOK)]) {
      const r = await window.ctlt.khungMau(mucId, thu(ma === 'khong' ? null : lookTuPreset(ma, cuongDo)), t);
      if (r.ok && r.url) datMau((o) => ({ ...o, [ma]: r.url! }));
    }
    datDangMau(false);
  };

  return (
    <>
      <h3>Look điện ảnh</h3>
      <span className="goi-y">Một chạm: LUT + hạt phim + halation/bloom + tối viền + quang sai + khung đen. Xem trước bằng GPU khớp bản xuất; chữ và phụ đề không bị hạt.</span>
      <div className="thuoc-tinh" style={{ padding: 0 }}>
        <label>Áp cho</label>
        <div className="phan-doan" style={{ flexDirection: 'row' }}>
          <button aria-pressed={phamVi === 'du-an'} onClick={() => datPhamVi('du-an')}>Cả dự án</button>
          <button aria-pressed={phamVi === 'clip'} disabled={!clip} onClick={() => datPhamVi('clip')} data-goi-y="Clip đang chọn (không chọn thì clip ở đầu phát)">{clip ? `Clip ${iClip + 1}` : 'Clip'}</button>
        </div>
        <Truot nhan="Cường độ" gt={cuongDo} min={0} max={1} doi={(v) => { datCuongDo(v); if (hien.preset && hien.preset !== 'khong') thucHien({ loai: 'apLook', preset: hien.preset, cuongDo: v, ...theoClip }, `look-cd-${laClip ? clip!.id : 'da'}`); }} donVi="%" />
      </div>
      {laClip && <span className="goi-y">{rieng ? (lookCoTacDung(rieng) ? `Clip ${iClip + 1} có look riêng.` : `Clip ${iClip + 1} cố ý không look.`) : `Clip ${iClip + 1} đang theo look của dự án.`}</span>}
      <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
        <button className="nut trong nho" disabled={dangMau} onClick={() => void dungMau()}>{dangMau ? `Đang dựng ảnh mẫu… ${Object.keys(mau).length}/${Object.keys(PRESET_LOOK).length + 1}` : 'Ảnh mẫu trên video của mình'}</button>
        {laClip && rieng && <button className="nut trong nho" onClick={() => ap(null)}>Bỏ look riêng của clip</button>}
      </div>
      <div className="luoi-hu">
        <button className="o-hu" aria-pressed={!lookCoTacDung(hien)} onClick={() => ap(laClip && duAn.look ? 'khong' : null)} title="Không look">
          {mau.khong ? <img src={mau.khong} alt="" /> : <span className="o-hu-anh">{Icon.huy(18)}</span>}
          <span>Không look</span>
        </button>
        {Object.entries(PRESET_LOOK).map(([ma, p]) => (
          <button key={ma} className="o-hu" aria-pressed={hien.preset === ma} onClick={() => ap(ma)} title={p.moTa}>
            {mau[ma] ? <img src={mau[ma]} alt="" /> : <span className="o-hu-anh">{Icon.boLoc(18)}</span>}
            <span>{p.ten}</span>
          </button>
        ))}
      </div>
      {lookCoTacDung(hien) && (
        <>
          <h3 style={{ padding: '6px 0 0' }}>Chỉnh look{hien.preset && PRESET_LOOK[hien.preset] ? ` · ${PRESET_LOOK[hien.preset].ten}` : ' · tuỳ chỉnh'}</h3>
          <div className="thuoc-tinh" style={{ padding: 0 }}>
            <label>LUT</label>
            <select className="o-nhap" value={hien.lut ?? ''} onChange={(e) => { const x = luts.find((m) => m.duongDan === e.target.value); dat({ lut: x?.duongDan ?? null, lutTen: x?.tenVi ?? '' }); }} aria-label="LUT của look">
              <option value="">Không LUT</option>
              {luts.map((x) => <option key={x.id} value={x.duongDan!}>{x.nhom} · {x.tenVi}</option>)}
            </select>
            <Truot nhan="Độ mạnh LUT" gt={hien.lutManh} min={0} max={1} doi={(v) => dat({ lutManh: v }, 'lut')} donVi="%" />
            <Truot nhan="Hạt phim" gt={hien.hat} min={0} max={1} doi={(v) => dat({ hat: v }, 'hat')} donVi="%" />
            <Truot nhan="Cỡ hạt" gt={hien.hatCo} min={1} max={4} buoc={0.1} hs={10} doi={(v) => dat({ hatCo: v || 1 }, 'hatco')} />
            <Truot nhan="Halation" gt={hien.quang} min={0} max={1} doi={(v) => dat({ quang: v }, 'quang')} donVi="%" />
            <Truot nhan="Bloom" gt={hien.bloom} min={0} max={1} doi={(v) => dat({ bloom: v }, 'bloom')} donVi="%" />
            <Truot nhan="Tối viền" gt={hien.toiVien} min={0} max={1} doi={(v) => dat({ toiVien: v }, 'tv')} donVi="%" />
            <Truot nhan="Quang sai màu" gt={hien.vienMau} min={0} max={1} doi={(v) => dat({ vienMau: v }, 'ca')} donVi="%" />
            <label>Khung đen</label>
            <div className="phan-doan" style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              <button aria-pressed={!hien.khungDen} onClick={() => dat({ khungDen: '' })}>Không</button>
              {(Object.keys(KHUNG_DEN) as Array<Exclude<KhungDen, ''>>).map((k) => (
                <button key={k} aria-pressed={hien.khungDen === k} onClick={() => dat({ khungDen: k })} data-goi-y={KHUNG_DEN[k].ten}>{k}:1</button>
              ))}
            </div>
          </div>
          <span className="goi-y">Khung dọc (TikTok/Reels) mà bật khung đen thì dải đen rất dày — thường nên để "Không".</span>
        </>
      )}
    </>
  );
}
