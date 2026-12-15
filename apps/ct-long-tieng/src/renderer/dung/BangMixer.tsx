/**
 * J5 — bảng MIXER (thẻ Âm thanh): đồng hồ đỉnh + LUFS momentary / short-term của ba kênh và master, dải kênh của kênh đang
 * chọn (preset · cần gạt · EQ 4 băng có đường đáp tuyến · nén · cổng ồn · de-esser · chặn đỉnh), master (trần chặn đỉnh, LUFS
 * mục tiêu) và nút đo bản xuất bằng ebur128. Mọi thay đổi đi qua lớp lệnh (`datKenhAm` / `apPresetKenh`) ⇒ ⌘Z như thường.
 * Dải kênh + đồng hồ chạy trong đồ thị "Nghe như bản xuất" (mở bảng thì bật) — cùng thuật toán với bộ lọc ffmpeg của bản xuất.
 */
import { useEffect, useState } from 'react';
import type { DuAn } from '../../shared/duAn';
import { DAI_MAC_DINH, KENH, MASTER_MAC_DINH, PRESET_KENH, TEN_KENH, type DaiKenh, type KenhId } from '../../shared/mixer';
import { dapTuyenEq } from '../../shared/mixerDsp';
import type { DoKenh, KetQuaDoAm } from '../../shared/mixerDo';
import type { ThucHien } from './TrinhDung';
import { datLaiDinh, docDongHo, KENH_DO, type KenhDo, type SoDongHo } from './mixerDoThi';
import { datNgheBat, useNgheBat } from './ngheNhuXuat';
import './mixerDoiChieu';

const KHOA_MO = 'ctlt-mixer-mo';
const s1 = (x: number | null | undefined) => (x === null || x === undefined || !Number.isFinite(x) ? '—' : (Math.round(x * 10) / 10).toFixed(1).replace('.', ',').replace('-', '−'));
const TEN_NGAN: Record<KenhDo, string> = { giong: 'Giọng', nhac: 'Nhạc', sfx: 'Hiệu ứng', master: 'Master' };
const TEN_BANG = ['Thấp', 'Trung thấp', 'Trung cao', 'Cao'];

/** Thanh đỉnh: −48…0 dBFS, vạch giữ đỉnh; trên −3 dB đổi màu cảnh báo. */
function ThanhDo({ id, so }: { id: KenhDo; so: SoDongHo }) {
  const pt = (d: number) => `${Math.max(0, Math.min(100, ((d + 48) / 48) * 100))}%`;
  const nong = so.dinhGiuDb > -1;
  // Bảng công cụ hẹp ⇒ tên + số một dòng, thanh đỉnh một dòng riêng chiếm hết bề ngang.
  return (
    <div className="rong" data-mixer-do={id} data-goi-y="Đỉnh giữ (dBFS) · LUFS tức thời 400 ms (M) · ngắn hạn 3 s (S)">
      <div className="hang" style={{ justifyContent: 'space-between' }}>
        <span className="nhan" style={{ color: 'var(--chu-phu)', fontSize: 'var(--co-11)' }}>{TEN_NGAN[id]}</span>
        <output style={{ minWidth: 0, whiteSpace: 'nowrap' }}>{s1(so.dinhGiuDb)} · M {s1(so.mLufs)} · S {s1(so.sLufs)}</output>
      </div>
      <span style={{ position: 'relative', display: 'block', height: 5, marginTop: 2, borderRadius: 2, background: 'var(--nen-sau)', border: '1px solid var(--vien-nhat)', overflow: 'hidden' }}>
        <i style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: pt(so.dinhDb), background: so.dinhDb > -3 ? 'var(--goc)' : 'var(--viet)' }} />
        {Number.isFinite(so.dinhGiuDb) && <i style={{ position: 'absolute', top: 0, bottom: 0, left: pt(so.dinhGiuDb), width: 1, background: nong ? 'var(--goc)' : 'var(--chu)' }} />}
      </span>
    </div>
  );
}

/** Đường đáp tuyến EQ 20 Hz – 20 kHz, ±18 dB. */
function DuongEq({ dai }: { dai: DaiKenh }) {
  const W = 220; const H = 54;
  const diem: string[] = [];
  for (let i = 0; i <= 60; i += 1) {
    const f = 20 * Math.pow(1000, i / 60);
    const g = dai.eq.bat ? dapTuyenEq(dai.eq.bang, f) : 0;
    diem.push(`${i ? 'L' : 'M'}${((i / 60) * W).toFixed(1)} ${(H / 2 - (Math.max(-18, Math.min(18, g)) / 18) * (H / 2 - 2)).toFixed(1)}`);
  }
  return (
    <svg className="rong" viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: H, background: 'var(--nen-sau)', border: '1px solid var(--vien-nhat)', borderRadius: 2 }} data-mixer-eq>
      <line x1={0} x2={W} y1={H / 2} y2={H / 2} stroke="var(--vien)" strokeWidth={1} />
      {[100, 1000, 10000].map((f) => <line key={f} x1={(Math.log(f / 20) / Math.log(1000)) * W} x2={(Math.log(f / 20) / Math.log(1000)) * W} y1={0} y2={H} stroke="var(--vien-nhat)" strokeWidth={1} />)}
      <path d={diem.join(' ')} fill="none" stroke={dai.eq.bat ? 'var(--viet)' : 'var(--chu-mo)'} strokeWidth={1.5} />
    </svg>
  );
}

function Truot({ ten, gt, min, max, buoc, donVi, doi, tat, goiY }: { ten: string; gt: number; min: number; max: number; buoc: number; donVi: string; doi: (v: number) => void; tat?: boolean; goiY?: string }) {
  return (
    <>
      <label data-goi-y={goiY}>{ten}</label>
      <div className="hang">
        <input type="range" min={min} max={max} step={buoc} value={gt} disabled={tat} onChange={(e) => doi(Number(e.target.value))} aria-label={ten} />
        <output>{s1(gt)}{donVi}</output>
      </div>
    </>
  );
}

function Khoi({ ten, bat, doi, goiY }: { ten: string; bat: boolean; doi: (b: boolean) => void; goiY: string }) {
  return (
    <label className="rong" style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--chu)', fontWeight: 500, marginTop: 4 }} data-goi-y={goiY}>
      <input type="checkbox" checked={bat} onChange={(e) => doi(e.target.checked)} aria-label={`Bật ${ten}`} /> {ten}
    </label>
  );
}

export function BangMixer({ duAn, thucHien, mucId, baoToast }: { duAn: DuAn; thucHien: ThucHien; mucId: string; baoToast: (m: string) => void }) {
  const [mo, datMo] = useState(() => { try { return localStorage.getItem(KHOA_MO) === '1'; } catch { return false; } });
  const [kenh, datKenh] = useState<KenhDo>('giong');
  const [so, datSo] = useState<Record<KenhDo, SoDongHo> | null>(null);
  const [doXuat, datDoXuat] = useState<KetQuaDoAm | null>(null);
  const [dangDo, datDangDo] = useState(false);
  const nghe = useNgheBat();
  const mx = duAn.amThanh.mixer;

  useEffect(() => { try { localStorage.setItem(KHOA_MO, mo ? '1' : '0'); } catch { /* bỏ qua */ } }, [mo]);
  // Đồng hồ: đọc sổ 10 lần/giây khi bảng mở.
  useEffect(() => {
    if (!mo) { datSo(null); return undefined; }
    const doc = () => datSo(Object.fromEntries(KENH_DO.map((id) => [id, docDongHo(id)])) as Record<KenhDo, SoDongHo>);
    doc();
    const h = window.setInterval(doc, 100);
    return () => window.clearInterval(h);
  }, [mo]);

  const moBang = () => { datMo(true); if (!nghe) { datNgheBat(true); baoToast('Đã bật "Nghe như bản xuất" — dải kênh và đồng hồ của mixer chạy trong chế độ này.'); } };
  const dat = (k: KenhDo, thayDoi: Record<string, unknown>, khoa?: string) => thucHien({ loai: 'datKenhAm', kenh: k, thayDoi }, khoa ? `mixer-${k}-${khoa}` : null);
  const doBanXuat = async () => {
    datDangDo(true);
    const r = await window.ctlt.doAmKenh(mucId, duAn, 0);
    datDangDo(false);
    if (!r.ok || !r.do) { baoToast(r.loi ?? 'Không đo được.'); return; }
    datDoXuat(r.do);
  };

  if (!mo) {
    return (
      <>
        <h3>Mixer</h3>
        <div className="thuoc-tinh" data-mixer="dong">
          <span className="goi-y rong">Dải kênh cho giọng, nhạc, hiệu ứng (EQ, nén, cổng ồn, de-esser, chặn đỉnh) + đồng hồ LUFS. {mx ? 'Dự án này đang có thiết lập mixer.' : ''}</span>
          <div className="hang rong"><button className="nut nho" onClick={moBang} data-mixer-mo>Mở mixer</button></div>
        </div>
      </>
    );
  }

  const laMaster = kenh === 'master';
  const dai: DaiKenh = !laMaster ? mx?.kenh[kenh as KenhId] ?? DAI_MAC_DINH : DAI_MAC_DINH;
  const mt = mx?.master ?? MASTER_MAC_DINH;
  const dongDo = (ten: string, d: DoKenh | undefined) => (d ? `${ten} ${s1(d.lufs)} LUFS · đỉnh ${s1(d.dinhThat)} dBTP` : null);

  return (
    <>
      <h3>Mixer</h3>
      <div className="thuoc-tinh" data-mixer="mo">
        {so && KENH_DO.map((id) => <ThanhDo key={id} id={id} so={so[id]} />)}
        <div className="hang rong" style={{ gap: 6, flexWrap: 'wrap' }}>
          <button className="nut nho" onClick={datLaiDinh} data-goi-y="Đặt lại vạch giữ đỉnh">Đặt lại đỉnh</button>
          {!nghe && <button className="nut nho" onClick={() => datNgheBat(true)} data-goi-y="Dải kênh và đồng hồ chỉ chạy khi nghe như bản xuất">Bật nghe như bản xuất</button>}
          <button className="nut nho" onClick={() => datMo(false)}>Thu gọn</button>
        </div>
        <div className="phan-doan rong" role="tablist" aria-label="Kênh mixer">
          {KENH_DO.map((id) => <button key={id} role="tab" aria-pressed={kenh === id} onClick={() => datKenh(id)} data-mixer-kenh={id} data-goi-y={TEN_KENH[id]}>{TEN_NGAN[id]}</button>)}
        </div>

        {!laMaster && (
          <>
            <label>Preset</label>
            <div className="hang">
              <select style={{ minWidth: 0, width: '100%' }} value={dai.preset ?? ''} aria-label="Preset kênh" data-mixer-preset onChange={(e) => { const r = thucHien({ loai: 'apPresetKenh', kenh: kenh as KenhId, preset: e.target.value || null }); if (r.loi) baoToast(r.loi); }}>
                <option value="">{mx?.kenh[kenh as KenhId] && !dai.preset ? 'Tuỳ chỉnh (chọn để đặt lại)' : 'Không'}</option>
                {PRESET_KENH.map((p) => <option key={p.ma} value={p.ma}>{p.ten}{p.hopVoi.includes(kenh as KenhId) ? '' : ' (kênh khác)'}</option>)}
              </select>
            </div>
            <Truot ten="Cần gạt" gt={dai.amLuong} min={-60} max={12} buoc={0.5} donVi=" dB" doi={(v) => dat(kenh, { amLuong: v }, 'gat')} goiY="Mức ra của kênh, sau mọi khối xử lý" />
            <label>Tắt tiếng</label>
            <div className="hang"><input type="checkbox" checked={dai.tat} onChange={(e) => dat(kenh, { tat: e.target.checked })} aria-label="Tắt tiếng kênh" /></div>

            <Khoi ten="EQ 4 băng" bat={dai.eq.bat} doi={(b) => dat(kenh, { eq: { bat: b } })} goiY="Kệ thấp · hai chuông · kệ cao — bản xuất: lowshelf / equalizer / highshelf" />
            <DuongEq dai={dai} />
            {dai.eq.bang.map((b, i) => {
              const sua = (td: Record<string, number>, khoa: string) => dat(kenh, { eq: { bat: true, bang: dai.eq.bang.map((_, j) => (j === i ? td : null)) } }, `eq${i}${khoa}`);
              return (
                <div key={i} className="rong" data-mixer-bang={i}>
                  <div className="hang" style={{ gap: 4 }}>
                    <span className="nhan" style={{ width: 62, flex: 'none', color: 'var(--chu-phu)', fontSize: 'var(--co-11)' }}>{TEN_BANG[i]}</span>
                    <input type="range" min={-18} max={18} step={0.5} value={b.g} disabled={!dai.eq.bat} onChange={(e) => sua({ g: Number(e.target.value) }, 'g')} aria-label={`Băng ${TEN_BANG[i]} — độ lợi`} />
                    <output>{s1(b.g)} dB</output>
                  </div>
                  <div className="hang" style={{ gap: 4, justifyContent: 'flex-end' }}>
                    <input className="o-so" style={{ width: 58 }} type="number" min={20} max={20000} step={10} value={b.f} disabled={!dai.eq.bat} onChange={(e) => sua({ f: Number(e.target.value) }, 'f')} aria-label={`Băng ${TEN_BANG[i]} — tần số Hz`} data-goi-y="Tần số (Hz)" />
                    <span className="goi-y">Hz · Q</span>
                    <input className="o-so" style={{ width: 52 }} type="number" min={0.1} max={10} step={0.1} value={b.q} disabled={!dai.eq.bat} onChange={(e) => sua({ q: Number(e.target.value) }, 'q')} aria-label={`Băng ${TEN_BANG[i]} — Q`} data-goi-y="Q (độ hẹp)" />
                  </div>
                </div>
              );
            })}

            <Khoi ten="Máy nén" bat={dai.nen.bat} doi={(b) => dat(kenh, { nen: { bat: b } })} goiY="Trên ngưỡng thì hạ theo tỉ lệ — bản xuất: acompressor" />
            <Truot ten="Ngưỡng" gt={dai.nen.nguong} min={-60} max={0} buoc={0.5} donVi=" dB" tat={!dai.nen.bat} doi={(v) => dat(kenh, { nen: { nguong: v } }, 'nn')} />
            <Truot ten="Tỉ lệ" gt={dai.nen.tiLe} min={1} max={20} buoc={0.1} donVi=":1" tat={!dai.nen.bat} doi={(v) => dat(kenh, { nen: { tiLe: v } }, 'nt')} />
            <Truot ten="Tấn công" gt={dai.nen.tanCong} min={0.5} max={200} buoc={0.5} donVi=" ms" tat={!dai.nen.bat} doi={(v) => dat(kenh, { nen: { tanCong: v } }, 'na')} />
            <Truot ten="Nhả" gt={dai.nen.nha} min={10} max={1000} buoc={10} donVi=" ms" tat={!dai.nen.bat} doi={(v) => dat(kenh, { nen: { nha: v } }, 'nr')} />
            <Truot ten="Bù" gt={dai.nen.bu} min={0} max={24} buoc={0.5} donVi=" dB" tat={!dai.nen.bat} doi={(v) => dat(kenh, { nen: { bu: v } }, 'nb')} />

            <Khoi ten="Cổng ồn" bat={dai.cong.bat} doi={(b) => dat(kenh, { cong: { bat: b } })} goiY="Dưới ngưỡng thì hạ xuống — bản xuất: agate" />
            <Truot ten="Ngưỡng" gt={dai.cong.nguong} min={-90} max={-10} buoc={1} donVi=" dB" tat={!dai.cong.bat} doi={(v) => dat(kenh, { cong: { nguong: v } }, 'cn')} />
            <Truot ten="Hạ tối đa" gt={dai.cong.giam} min={-60} max={0} buoc={1} donVi=" dB" tat={!dai.cong.bat} doi={(v) => dat(kenh, { cong: { giam: v } }, 'cg')} />

            <Khoi ten="De-esser" bat={dai.deEss.bat} doi={(b) => dat(kenh, { deEss: { bat: b } })} goiY="Bớt tiếng xì (s, x, ch) — bản xuất: deesser" />
            <Truot ten="Mức" gt={Math.round(dai.deEss.manh * 100)} min={0} max={100} buoc={5} donVi=" %" tat={!dai.deEss.bat} doi={(v) => dat(kenh, { deEss: { manh: v / 100 } }, 'de')} />

            <Khoi ten="Chặn đỉnh cuối kênh" bat={dai.chan.bat} doi={(b) => dat(kenh, { chan: { bat: b } })} goiY="Không cho kênh vượt trần — bản xuất: alimiter" />
            <Truot ten="Trần" gt={dai.chan.tran} min={-24} max={0} buoc={0.5} donVi=" dB" tat={!dai.chan.bat} doi={(v) => dat(kenh, { chan: { tran: v } }, 'ch')} />
          </>
        )}

        {laMaster && (
          <>
            <Khoi ten="Chặn đỉnh master" bat={mt.chan.bat} doi={(b) => dat('master', { chan: { bat: b } })} goiY="Bộ chặn cuối cả bản — tắt thì bản xuất có thể vỡ tiếng khi vượt 0 dBFS" />
            <Truot ten="Trần" gt={mt.chan.tran} min={-12} max={0} buoc={0.5} donVi=" dB" tat={!mt.chan.bat} doi={(v) => dat('master', { chan: { tran: v } }, 'mt')} />
            <Khoi ten="Chuẩn hoá độ to" bat={duAn.amThanh.chuanHoa} doi={(b) => thucHien({ loai: 'datAmThanh', chuanHoa: b })} goiY="Đưa cả bản về LUFS mục tiêu (loudnorm)" />
            <Truot ten="LUFS mục tiêu" gt={mt.lufs} min={-24} max={-9} buoc={0.5} donVi="" tat={!duAn.amThanh.chuanHoa} doi={(v) => dat('master', { lufs: v }, 'ml')} goiY="−14: YouTube / TikTok / Reels · −16: podcast" />
            <div className="hang rong"><button className="nut nho" disabled={dangDo} onClick={() => void doBanXuat()} data-mixer-do-xuat data-goi-y="Dựng riêng phần tiếng như bản xuất rồi đo bằng ffmpeg ebur128 (từng kênh sau dải kênh + bản trộn cuối)">{dangDo ? 'Đang đo…' : 'Đo như bản xuất (ebur128)'}</button></div>
            {doXuat && (
              <span className="goi-y rong so" data-mixer-ket-qua>
                {[dongDo('Giọng', doXuat.kenh.giong), dongDo('Nhạc', doXuat.kenh.nhac), dongDo('Hiệu ứng', doXuat.kenh.sfx), dongDo('Master', doXuat.kenh.master)].filter(Boolean).join(' · ')}
                {doXuat.mucTieu !== null ? ` · mục tiêu ${s1(doXuat.mucTieu)} LUFS` : ''}
              </span>
            )}
          </>
        )}
        <span className="goi-y rong">{KENH.includes(kenh as KenhId) ? 'Thứ tự: EQ → nén → cổng ồn → de-esser → chặn đỉnh → cần gạt. ' : ''}Keyframe âm lượng: chọn khối trên timeline rồi bấm lên đường âm lượng để thêm điểm.</span>
      </div>
    </>
  );
}
