/**
 * UI04 (phần âm thanh của phương án B) — dải kênh trên đầu rãnh tiếng + mixer dock cạnh timeline.
 *
 * Điều khiển đi ĐÚNG lệnh sẵn có của mixer J5: `datKenhAm` (cần gạt `amLuong` dB, tắt tiếng `tat`) — cùng khoá gộp ⌘Z với
 * BangMixer (`mixer-<kênh>-gat`), không có đường lưu thứ hai. Chưa có lệnh ⇒ KHÔNG dựng điều khiển: pan, solo, cần gạt master
 * (master chỉ có trần chặn đỉnh + LUFS mục tiêu, chỉnh ở bảng Mixer đầy đủ). UI04-SUA 16/12 cân nhắc thêm lệnh rồi ẨN tiếp:
 * pan cần tách bus stereo ở cả lenhXuat lẫn đồ thị nghe thử; solo là trạng thái nghe (không thuộc bản xuất); master gain phải
 * đứng TRƯỚC chặn đỉnh + chuẩn hoá LUFS mà dải kênh J5 đặt cần gạt SAU chặn đỉnh ⇒ làm vội là xem trước ≠ bản xuất.
 *
 * Mỗi dải dock chỉ ~60 px ở cửa sổ 1180 px ⇒ nhãn preset dùng tên GỌN (`nhanPresetNgan`), tên đủ ở title + aria-label.
 *
 * Đồng hồ: mức THẬT của đồ thị "Nghe như bản xuất" (dongHoXem.ts) — đỉnh (nhạt) + RMS (đậm) + vạch giữ đỉnh, đỏ từ −3 dBFS,
 * đèn cắt khi chạm 0 dBFS. Đồ thị chưa bật ⇒ dock nói rõ và có nút bật.
 */
import { useEffect, useState } from 'react';
import type { DuAn } from '../../shared/duAn';
import { DAI_MAC_DINH, MASTER_MAC_DINH, PRESET_KENH, type KenhId } from '../../shared/mixer';
import { GHI_CHU_DONG_HO, goiYPreset, nhanPresetNgan, phanTramMuc, soDb, vungMuc, type DongHoKenh } from './dongHoMuc';
import { datLaiDongHo, useDongHo, useDongHoLR } from './dongHoXem';
import { docDongHo } from './mixerDoThi';
import { datNgheBat, useNgheBat, type DiemDo } from './ngheNhuXuat';
import type { ThucHien } from './TrinhDung';

export const TEN_DAI: Record<DiemDo, string> = { giong: 'Giọng', nhac: 'Nhạc nền', sfx: 'Hiệu ứng', master: 'Master' };
const VACH = [0, -6, -12, -24, -48];
const KHOA_GON = 'ctlt-ui04-mixer-gon';

/** Ống đồng hồ: nền dải màu cố định (an / cảnh báo / đỉnh) bị che từ trên xuống: che đặc tới đỉnh, che mờ tới RMS. */
export function OngDo({ d, ngang = false, nhan, onClick }: { d: DongHoKenh; ngang?: boolean; nhan: string; onClick?: () => void }) {
  const pDinh = phanTramMuc(d.dinhDb);
  const pRms = phanTramMuc(d.rmsDb);
  const pGiu = phanTramMuc(d.giuDb);
  const chieu = ngang ? 'width' : 'height';
  const tu = ngang ? 'left' : 'bottom';
  return (
    <span
      className={`ui04-ong${ngang ? ' ngang' : ''}${d.cat ? ' cat' : ''}`}
      role="meter" aria-label={`${nhan}: đỉnh ${soDb(d.dinhDb)} dBFS`} aria-valuemin={-60} aria-valuemax={0}
      aria-valuenow={Number.isFinite(d.dinhDb) ? Math.max(-60, Math.round(d.dinhDb)) : -60}
      data-goi-y={`${nhan} — đỉnh ${soDb(d.dinhDb)} · RMS ${soDb(d.rmsDb)} · giữ ${soDb(d.giuDb)} dBFS${onClick ? ' · bấm để đặt lại' : ''}`}
      onClick={onClick}
      data-ui04-ong
    >
      <i className="che-rms" style={{ [chieu]: `${100 - pRms}%` }} />
      <i className="che-dinh" style={{ [chieu]: `${100 - pDinh}%` }} />
      {pGiu > 0 && <b className={`giu ${vungMuc(d.giuDb)}`} style={{ [tu]: `${pGiu}%` }} />}
    </span>
  );
}

function useDai(duAn: DuAn, kenh: KenhId) {
  const dai = duAn.amThanh.mixer?.kenh[kenh] ?? DAI_MAC_DINH;
  return dai;
}

const datKenh = (thucHien: ThucHien, kenh: KenhId, thayDoi: Record<string, unknown>, khoa?: string) =>
  thucHien({ loai: 'datKenhAm', kenh, thayDoi }, khoa ? `mixer-${kenh}-${khoa}` : null);

/** Cần gạt dB (−60…+12, bước 0,5; nhấp đúp = 0 dB). */
function CanGat({ kenh, gt, thucHien, doc = false }: { kenh: KenhId; gt: number; thucHien: ThucHien; doc?: boolean }) {
  return (
    <input
      className={`ui04-can-gat${doc ? ' doc' : ''}`} type="range" min={-60} max={12} step={0.5} value={gt}
      aria-label={`Cần gạt ${TEN_DAI[kenh]} (dB)`} aria-valuetext={`${soDb(gt)} dB`}
      data-goi-y={`Cần gạt ${TEN_DAI[kenh]}: ${soDb(gt)} dB — nhấp đúp về 0`}
      onChange={(e) => datKenh(thucHien, kenh, { amLuong: Number(e.target.value) }, 'gat')}
      onDoubleClick={() => datKenh(thucHien, kenh, { amLuong: 0 })}
      onPointerDown={(e) => e.stopPropagation()}
    />
  );
}

function NutM({ kenh, tat, thucHien }: { kenh: KenhId; tat: boolean; thucHien: ThucHien }) {
  return (
    <button
      type="button" className="ui04-m" aria-pressed={tat} aria-label={`Tắt tiếng ${TEN_DAI[kenh]}`}
      data-goi-y={tat ? `Đang tắt tiếng ${TEN_DAI[kenh]} — bấm để bật lại` : `Tắt tiếng ${TEN_DAI[kenh]} (M)`}
      onClick={(e) => { e.stopPropagation(); datKenh(thucHien, kenh, { tat: !tat }); }}
      onPointerDown={(e) => e.stopPropagation()}
    >M</button>
  );
}

/** Dải kênh gọn ở đầu rãnh tiếng: M · cần gạt · số dB · đồng hồ dọc. */
export function DaiKenhRanh({ kenh, duAn, thucHien }: { kenh: KenhId; duAn: DuAn; thucHien: ThucHien }) {
  const dai = useDai(duAn, kenh);
  const so = useDongHo();
  return (
    <span className="ui04-dai-ranh" data-ui04-dai={kenh}>
      <NutM kenh={kenh} tat={dai.tat} thucHien={thucHien} />
      <span className="hang-gat">
        <CanGat kenh={kenh} gt={dai.amLuong} thucHien={thucHien} />
        <output className="so">{soDb(dai.amLuong)}</output>
      </span>
      <OngDo d={so[kenh]} nhan={`Mức ${TEN_DAI[kenh]}`} onClick={() => datLaiDongHo(kenh)} />
    </span>
  );
}

function ThuocDb() {
  return (
    <span className="ui04-thuoc-db" aria-hidden>
      {VACH.map((v) => <i key={v} style={{ bottom: `${phanTramMuc(v)}%` }}>{v === 0 ? '0' : `−${-v}`}</i>)}
    </span>
  );
}

function DaiDock({ k, duAn, thucHien }: { k: DiemDo; duAn: DuAn; thucHien: ThucHien }) {
  const so = useDongHo();
  const lr = useDongHoLR();
  const [lufs, datLufs] = useState<number>(-Infinity);
  const laMaster = k === 'master';
  useEffect(() => {
    if (!laMaster) return undefined;
    const h = window.setInterval(() => datLufs(docDongHo('master').sLufs), 400);
    return () => window.clearInterval(h);
  }, [laMaster]);
  if (laMaster) {
    const mt = duAn.amThanh.mixer?.master ?? MASTER_MAC_DINH;
    return (
      <section className="ui04-dai master" aria-label="Kênh Master" data-ui04-dock={k}>
        <h3 title="Master — tổng cả bản">Master</h3>
        <span
          className="phu"
          title={`Trần chặn đỉnh ${soDb(mt.chan.bat ? mt.chan.tran : 0)} dBFS — chỉnh ở Âm thanh › Mixer`}
          aria-label={`Trần chặn đỉnh ${soDb(mt.chan.bat ? mt.chan.tran : 0)} dBFS`}
        >Trần {soDb(mt.chan.bat ? mt.chan.tran : 0)}</span>
        <div className="than">
          <OngDo d={lr.l} nhan="Master trái" onClick={() => datLaiDongHo('master')} />
          <OngDo d={lr.r} nhan="Master phải" onClick={() => datLaiDongHo('master')} />
          <ThuocDb />
        </div>
        <output className="so" data-goi-y="Đỉnh giữ của master (dBFS)">{soDb(so.master.giuDb)}</output>
        <span className="phu so" title="Độ to ngắn hạn 3 s của master (LUFS)">{Number.isFinite(lufs) ? `${soDb(lufs)} LUFS` : 'LUFS —'}</span>
      </section>
    );
  }
  const kenh = k as KenhId;
  const dai = duAn.amThanh.mixer?.kenh[kenh] ?? DAI_MAC_DINH;
  const preset = dai.preset ? PRESET_KENH.find((p) => p.ma === dai.preset)?.ten ?? dai.preset : duAn.amThanh.mixer?.kenh[kenh] ? 'Tuỳ chỉnh' : 'Không xử lý';
  return (
    <section className={`ui04-dai${dai.tat ? ' tat' : ''}`} aria-label={`Kênh ${TEN_DAI[k]}`} data-ui04-dock={k}>
      <h3 title={`Kênh ${TEN_DAI[k]}`}>{TEN_DAI[k]}</h3>
      <span className="phu" title={goiYPreset(TEN_DAI[k], preset)} aria-label={goiYPreset(TEN_DAI[k], preset)}>
        {nhanPresetNgan(preset)}
      </span>
      <div className="than">
        <CanGat kenh={kenh} gt={dai.amLuong} thucHien={thucHien} doc />
        <OngDo d={so[k]} nhan={`Mức ${TEN_DAI[k]}`} onClick={() => datLaiDongHo(k)} />
        <ThuocDb />
      </div>
      <output className="so">{soDb(dai.amLuong)}</output>
      <NutM kenh={kenh} tat={dai.tat} thucHien={thucHien} />
    </section>
  );
}

/** Mixer dock cạnh timeline: 4 dải Giọng / Nhạc nền / Hiệu ứng / Master; thu gọn thành một cột hẹp. */
export function MixerDock({ duAn, thucHien }: { duAn: DuAn; thucHien: ThucHien }) {
  const nghe = useNgheBat();
  const [gon, datGon] = useState(() => { try { return localStorage.getItem(KHOA_GON) === '1'; } catch { return false; } });
  useEffect(() => { try { localStorage.setItem(KHOA_GON, gon ? '1' : '0'); } catch { /* bỏ qua */ } }, [gon]);
  if (gon) {
    return (
      <aside className="ui04-mixer gon" aria-label="Mixer (đang thu gọn)">
        <button type="button" className="nut-mo" aria-expanded={false} aria-label="Mở mixer" data-goi-y="Mở mixer: 4 dải kênh + đồng hồ mức" onClick={() => datGon(false)}>
          <span>Mixer</span>
        </button>
      </aside>
    );
  }
  return (
    <aside className="ui04-mixer" aria-label="Mixer">
      <div className="ui04-mixer-dau">
        <h2>Mixer</h2>
        <span className="phu" title={nghe ? 'Đồng hồ đo đúng tiếng của bản xuất khi đang phát' : GHI_CHU_DONG_HO.viSao}>{nghe ? 'Mức thật khi phát' : 'Đồng hồ đang tắt'}</span>
        <span className="gian" />
        <button type="button" className="nut trong nho vuong" aria-expanded aria-label="Thu gọn mixer" data-goi-y="Thu gọn mixer" onClick={() => datGon(true)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m9 6 6 6-6 6" /></svg>
        </button>
      </div>
      {!nghe && (
        <div className="ui04-mixer-bao" role="note" title={GHI_CHU_DONG_HO.viSao} aria-label={`${GHI_CHU_DONG_HO.ngan} ${GHI_CHU_DONG_HO.viSao}`}>
          <span className="ic-bao" aria-hidden>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5.5M12 7.5v.01" /></svg>
          </span>
          <span className="chu-bao"><b>{GHI_CHU_DONG_HO.ngan}</b></span>
          <button
            type="button" className="nut nho" onClick={() => datNgheBat(true)} data-ui04-bat-nghe
            title="Bật “Nghe như bản xuất” để đồng hồ chạy" aria-label="Bật “Nghe như bản xuất” để đo mức"
          >Bật đo</button>
        </div>
      )}
      <div className="ui04-dai-ds">
        {(['giong', 'nhac', 'sfx', 'master'] as DiemDo[]).map((k) => <DaiDock key={k} k={k} duAn={duAn} thucHien={thucHien} />)}
      </div>
    </aside>
  );
}
