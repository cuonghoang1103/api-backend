/**
 * K5 — phần "Âm thanh tự động" trong thẻ Âm thanh: SFX tự động (đề xuất ⇒ duyệt ⇒ đặt), ducking nâng cao (keyframe), chọn nhạc
 * theo mood (3 gợi ý ⇒ nghe thử ⇒ đặt). Logic ở `amTuDongDung.ts` + `shared/amTuDong.ts` / `shared/nhacMood.ts`; mỗi nút = một bước ⌘Z.
 */
import { useEffect, useRef, useState } from 'react';
import type { DuAn } from '../../shared/duAn';
import { tongDaiChuoi } from '../../shared/chuoi';
import { DUCKING_MAC_DINH, laSfxTuDong, TEN_LOAI_SFX, type CauHinhDucking, type DeXuatSfx, type MucDoSfx } from '../../shared/amTuDong';
import { laDuckingCu030 } from '../../shared/lenhAmTuDong';
import { DS_MOOD, diemVaoRa, TEN_LOAI_VIDEO, TEN_MOOD, type GoiYNhac, type LoaiVideo, type Mood, type PhanTichVideo } from '../../shared/nhacMood';
import { damBaoTep, deXuatSfxDuAn, doDoanLoi, goiYNhacDuAn, layChiMuc, lenhDatNhac, lenhSfx } from './amTuDongDung';
import { urlKho, useKho } from './KhoLuoi';
import type { ThucHien } from './TrinhDung';

const s2 = (x: number) => (Math.round(x * 100) / 100).toLocaleString('vi-VN');

export function AmThanhTuDong({ duAn, thucHien, mucId, baoToast }: { duAn: DuAn; thucHien: ThucHien; mucId: string; baoToast: (m: string) => void }) {
  const { kho } = useKho();
  const muc = kho?.muc ?? [];
  const [mucDo, datMucDo] = useState<MucDoSfx>(2);
  const [seed, datSeed] = useState(1);
  const [deXuat, datDeXuat] = useState<DeXuatSfx[] | null>(null);
  const [bo, datBo] = useState<Set<number>>(new Set());
  const [ban, datBan] = useState('');
  const [dk, datDk] = useState<CauHinhDucking>(DUCKING_MAC_DINH);
  const [mood, datMood] = useState<Mood | ''>('');
  const [loaiVideo, datLoaiVideo] = useState<LoaiVideo | ''>('');
  const [goiY, datGoiY] = useState<{ video: PhanTichVideo; ds: GoiYNhac[] } | null>(null);
  const nghe = useRef<HTMLAudioElement | null>(null);
  const soTuDong = duAn.amPhu.filter(laSfxTuDong).length;
  const coNhac = duAn.amPhu.some((a) => a.kieu !== 'sfx');
  // Dự án 0.3.0 đã ducking (đường nằm trong kfAm) cũng hiện nút tắt — lệnh tat gỡ được đường cũ đó.
  const coKf = duAn.amPhu.some((a) => a.kieu !== 'sfx' && a.kfTuDong?.length) || laDuckingCu030(duAn);

  useEffect(() => () => { nghe.current?.pause(); }, []);
  useEffect(() => { datDeXuat(null); }, [mucDo, seed]);

  const lam = async (ten: string, f: () => Promise<void>) => {
    if (ban) return;
    datBan(ten);
    try { await f(); } catch (e) { baoToast((e as Error).message); } finally { datBan(''); }
  };
  const deXuatSfx = () => lam('sfx', async () => {
    const ds = await deXuatSfxDuAn(duAn, muc, { mucDo, seed });
    datDeXuat(ds); datBo(new Set());
    if (!ds.length) baoToast('Không thấy chỗ cần SFX (chuyển cảnh whip/zoom/trượt, punch zoom, chữ to, sticker, callout).');
  });
  const datSfx = (chiChon: boolean) => lam('sfx', async () => {
    const ds = (deXuat ?? await deXuatSfxDuAn(duAn, muc, { mucDo, seed })).filter((x) => !chiChon || !bo.has(x.k));
    if (!ds.length) { baoToast('Chưa chọn SFX nào.'); return; }
    await damBaoTep(muc, ds.map((x) => x.khoId));
    const r = thucHien(lenhSfx(ds));
    if (r.loi) baoToast(r.loi); else { baoToast(`Đã đặt ${ds.length} SFX (đỉnh âm trùng điểm cắt) — ⌘Z để bỏ.`); datDeXuat(null); }
  });
  const apDucking = () => lam('ducking', async () => {
    const r = await doDoanLoi(mucId, duAn);
    if (!r.doan.length) { baoToast(r.loi ?? 'Không thấy đoạn có lời.'); return; }
    const k = thucHien({ loai: 'duckingNhac', loi: r.doan, ...dk });
    baoToast(k.loi ?? `Ducking: ${r.doan.length} đoạn có lời — nhạc hạ ${dk.muc} dB, thêm ${dk.sfx} dB dưới SFX lớn.`);
  });
  const goiYNhac = () => lam('nhac', async () => {
    const r = await goiYNhacDuAn(duAn, muc, [], { mood: mood ? [mood] : undefined, loaiVideo: loaiVideo || undefined, seed });
    datGoiY({ video: r.video, ds: r.goiY });
  });
  const ngheThu = async (g: GoiYNhac) => {
    nghe.current?.pause();
    if (nghe.current?.dataset.tep === g.tep) { nghe.current = null; return; }
    const v = diemVaoRa((await layChiMuc('nhac'))[g.tep] ?? null, g.dai, tongDaiChuoi(duAn.chuoi));
    const a = new Audio(urlKho(g.tep));
    a.dataset.tep = g.tep; a.volume = 0.6; a.currentTime = v.a;
    nghe.current = a;
    void a.play().catch(() => undefined);
  };
  const datBai = (g: GoiYNhac) => lam('nhac', async () => {
    nghe.current?.pause(); nghe.current = null;
    if ((await damBaoTep(muc, [g.khoId])).length) { baoToast(`Không tải được "${g.ten}".`); return; }
    const { lenh, ly } = lenhDatNhac(g, muc, await layChiMuc('nhac'), duAn);
    const r = thucHien(lenh);
    baoToast(r.loi ?? `Đã đặt "${g.ten}": ${ly}.`);
  });
  const truot = (ten: string, k: keyof CauHinhDucking, min: number, max: number, buoc: number, donVi: string, goiY: string) => (
    <>
      <label data-goi-y={goiY}>{ten}</label>
      <div className="hang">
        <input type="range" min={min} max={max} step={buoc} value={dk[k]} onChange={(e) => datDk({ ...dk, [k]: Number(e.target.value) })} aria-label={ten} data-k5-ducking={k} />
        <output>{dk[k]}{donVi}</output>
      </div>
    </>
  );

  return (
    <>
      <h3>Âm thanh tự động</h3>
      <div className="thuoc-tinh" data-k5="am-tu-dong">
        <label className="rong" data-goi-y="Whoosh ở chuyển cảnh whip/zoom/trượt, impact ở punch zoom và chữ to, riser trước tiêu đề, pop cho sticker, click cho callout">Hiệu ứng theo chuyển cảnh</label>
        <div className="phan-doan rong" role="group" aria-label="Mức SFX">
          {([1, 2, 3] as MucDoSfx[]).map((m) => <button key={m} aria-pressed={mucDo === m} onClick={() => datMucDo(m)} data-k5-muc={m}>{m === 1 ? 'Ít' : m === 2 ? 'Vừa' : 'Nhiều'}</button>)}
        </div>
        <div className="hang rong" style={{ gap: 6, flexWrap: 'wrap' }}>
          <button className="nut nho" disabled={!!ban} onClick={() => void deXuatSfx()} data-k5-de-xuat>{ban === 'sfx' ? 'Đang quét…' : 'Đề xuất SFX'}</button>
          <button className="nut nho" disabled={!!ban} onClick={() => void datSfx(!!deXuat)} data-k5-dat-sfx>{deXuat ? 'Đặt đã chọn' : 'Đặt luôn'}</button>
          <button className="nut trong nho" disabled={!!ban} onClick={() => datSeed(seed + 1)} data-goi-y="Cùng chỗ, bộ tệp khác (biến thể tất định)">Biến thể khác ({seed})</button>
          {soTuDong > 0 && <button className="nut trong nho" disabled={!!ban} onClick={() => { const r = thucHien({ loai: 'sfxTuDong', dat: [] }); baoToast(r.loi ?? `Đã xoá ${soTuDong} SFX tự động.`); }}>Xoá {soTuDong} SFX tự động</button>}
        </div>
        {deXuat && deXuat.length > 0 && (
          <div className="ds-ban-xuat rong" data-k5-ds-sfx>
            {deXuat.map((x) => (
              <div key={x.k} className="dong-ban" data-goi-y={`${x.ly} · ${x.ten} · ${x.giayPhep}`}>
                <input type="checkbox" checked={!bo.has(x.k)} onChange={(e) => { const b = new Set(bo); if (e.target.checked) b.delete(x.k); else b.add(x.k); datBo(b); }} aria-label={`Chọn SFX ${x.k}`} />
                <span className="ten-am">{TEN_LOAI_SFX[x.loai]}</span>
                <small className="so goi-y">{s2(x.t)} s</small>
                <button className="nut trong nho" onClick={() => { nghe.current?.pause(); const a = new Audio(urlKho(x.tep)); a.volume = Math.min(1, x.amLuong); nghe.current = a; void a.play().catch(() => undefined); }}>Nghe</button>
              </div>
            ))}
          </div>
        )}

        <label data-goi-y="Keyframe trên nhạc nền: hạ khi có lời (đo độ to kênh giọng), hạ thêm dưới SFX lớn. Xem trước = bản xuất.">Ducking</label>
        <span className="goi-y">{!coNhac ? 'Chưa có nhạc nền.' : coKf ? (duAn.amThanh.ducking ? 'Đang ducking — sửa clip / nhạc / SFX là tự dựng lại.' : 'Nhạc đang có keyframe ducking.') : duAn.amThanh.giamNhacKhiNoi ? 'Đang dùng kiểu cũ (sidechain).' : 'Chưa ducking.'}</span>
        {truot('Hạ khi có lời', 'muc', -30, 0, 1, ' dB', 'Nhạc thấp hơn bao nhiêu dB lúc có lời')}
        {truot('Tấn công', 'tanCong', 20, 1000, 10, ' ms', 'Dốc xuống — xong đúng lúc lời bắt đầu')}
        {truot('Nhả', 'nha', 50, 2000, 50, ' ms', 'Dốc trả lên sau khi dứt lời')}
        {truot('Dưới SFX lớn', 'sfx', -12, 0, 1, ' dB', 'Hạ thêm khi có whoosh / impact / riser')}
        <div className="hang rong" style={{ gap: 6 }}>
          <button className="nut nho" disabled={!!ban || !coNhac} onClick={() => void apDucking()} data-k5-ducking-ap>{ban === 'ducking' ? 'Đang đo lời…' : 'Áp ducking'}</button>
          {coKf && <button className="nut trong nho" disabled={!!ban} onClick={() => { const r = thucHien({ loai: 'duckingNhac', tat: true }); if (r.loi) baoToast(r.loi); }}>Bỏ ducking</button>}
        </div>

        <label>Nhạc theo mood</label>
        <div className="hang">
          <select style={{ minWidth: 0, width: '100%' }} value={mood} onChange={(e) => datMood(e.target.value as Mood | '')} aria-label="Mood nhạc" data-k5-mood>
            <option value="">Tự đoán theo video</option>
            {DS_MOOD.map((m) => <option key={m} value={m}>{TEN_MOOD[m]}</option>)}
          </select>
        </div>
        <label>Loại video</label>
        <div className="hang">
          <select style={{ minWidth: 0, width: '100%' }} value={loaiVideo} onChange={(e) => datLoaiVideo(e.target.value as LoaiVideo | '')} aria-label="Loại video">
            <option value="">Tự đoán</option>
            {(Object.keys(TEN_LOAI_VIDEO) as LoaiVideo[]).map((l) => <option key={l} value={l}>{TEN_LOAI_VIDEO[l]}</option>)}
          </select>
        </div>
        <div className="hang rong"><button className="nut nho" disabled={!!ban} onClick={() => void goiYNhac()} data-k5-goi-y-nhac>{ban === 'nhac' ? 'Đang phân tích kho nhạc…' : 'Gợi ý 3 bài'}</button></div>
        {goiY && (
          <>
            <span className="goi-y rong">{TEN_LOAI_VIDEO[goiY.video.loai]}{goiY.video.doanLoai ? ' (đoán)' : ''} · {goiY.video.catMoiPhut} cắt/phút · muốn {goiY.video.mood.map((m) => TEN_MOOD[m]).join(', ')}, năng lượng {Math.round(goiY.video.nangLuong * 100)}%</span>
            <div className="ds-ban-xuat rong" data-k5-ds-nhac>
              {goiY.ds.map((g) => (
                <div key={g.tep} data-goi-y={`${g.ly.join(' · ')} · ${g.giayPhep}${g.ghiNguon ? ` · ghi nguồn: ${g.ghiNguon}` : ''}`}>
                  <div className="dong-ban"><span>{g.ten}</span></div>
                  <div className="dong-ban">
                    <span className="so goi-y">{g.bpm ?? '–'} BPM · {g.giayPhep}</span>
                    <button className="nut trong nho" onClick={() => void ngheThu(g)}>Nghe</button>
                    <button className="nut nho" disabled={!!ban} onClick={() => void datBai(g)} data-k5-dat-nhac>Đặt</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
