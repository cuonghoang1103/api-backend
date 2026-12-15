/**
 * HỘP QUAY (I1): quay màn hình / cửa sổ + camera + micro ngay trong app — thay ScreenFlow / CapCut cho bài giảng tự
 * quay. Mỗi nguồn một tệp riêng; dừng là có MỤC THƯ VIỆN + dự án dựng (màn hình = chuỗi chính, camera = video phủ
 * tròn góc dưới phải, tiếng mic = tiếng chính). Gắn MỘT lần ở App; mở bằng `moQuay()` / `<NutQuay />`.
 *
 * Bộ ghi nằm ở `boGhi.ts` (không React). Hộp này chỉ chọn nguồn, xem trước, đếm ngược, hiện đồng hồ.
 */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { cau } from '../cauNoi';
import { Icon } from '../Hinh';
import { chuanHoaVung, tenBanQuay, type NguonManHinh, type TrangThaiQuayMay, type VungQuay } from '../../shared/quay';
import * as bo from './boGhi';
import { hinhQuay, SU_KIEN_MO_QUAY } from './moQuay';
import { NutNhacChu } from '../nhacChu/NutNhacChu';
import './quay.css';

const dongHo = (ms: number): string => {
  const s = Math.floor(ms / 1000);
  const p = (n: number) => String(n).padStart(2, '0');
  return s >= 3600 ? `${Math.floor(s / 3600)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}` : `${p(Math.floor(s / 60))}:${p(s % 60)}`;
};
const dungLuong = (b: number): string => (b >= 1024 ** 3 ? `${(b / 1024 ** 3).toFixed(2)} GB` : `${(b / 1024 ** 2).toFixed(b >= 100 * 1024 ** 2 ? 0 : 1)} MB`);
const nho = (k: string, md: string): string => { try { return localStorage.getItem(k) ?? md; } catch { return md; } };
const ghiNho = (k: string, v: string): void => { try { localStorage.setItem(k, v); } catch { /* chế độ riêng tư */ } };

/** Gắn một MediaStream vào <video> (srcObject không đặt được bằng props). */
function XemLuong({ luong, className, guong }: { luong: MediaStream | null; className?: string; guong?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => { const el = ref.current; if (el && el.srcObject !== luong) { el.srcObject = luong; if (luong) void el.play().catch(() => undefined); } }, [luong]);
  return <video ref={ref} className={className} muted playsInline autoPlay style={guong ? { transform: 'scaleX(-1)' } : undefined} />;
}

/** Đồng hồ mức micro: đỉnh theo dBFS (−60..0), xanh / vàng (> −12) / đỏ (> −3). Vẽ thẳng vào DOM, không qua React. */
function MucMic({ luong }: { luong: MediaStream | null }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!luong) { if (ref.current) ref.current.style.width = '0'; return undefined; }
    const ac = new AudioContext();
    const nguon = ac.createMediaStreamSource(luong);
    const pt = ac.createAnalyser();
    pt.fftSize = 1024;
    nguon.connect(pt);
    const du = new Float32Array(pt.fftSize);
    let giu = -60;
    let h = 0;
    const ve = () => {
      pt.getFloatTimeDomainData(du);
      let dinh = 0;
      for (let i = 0; i < du.length; i += 1) dinh = Math.max(dinh, Math.abs(du[i]));
      const db = dinh > 0 ? Math.max(-60, 20 * Math.log10(dinh)) : -60;
      giu = Math.max(db, giu - 1.2);
      const el = ref.current;
      if (el) { el.style.width = `${((giu + 60) / 60) * 100}%`; el.className = giu > -3 ? 'dinh' : giu > -12 ? 'cao' : ''; el.dataset.db = giu.toFixed(1); }
      h = requestAnimationFrame(ve);
    };
    h = requestAnimationFrame(ve);
    return () => { cancelAnimationFrame(h); nguon.disconnect(); void ac.close(); };
  }, [luong]);
  return <div className="muc-mic" role="meter" aria-label="Mức micro"><i ref={ref} /></div>;
}

/** Khung xem trước: màn hình (kéo để chọn VÙNG), camera tròn góc dưới phải như bản dựng, đếm ngược, đèn quay. */
function KhungXem({ t, veVung, datVeVung }: { t: bo.TrangThaiBoGhi; veVung: boolean; datVeVung: (b: boolean) => void }) {
  const man = bo.layLuong('manHinh');
  const cam = bo.layLuong('camera');
  const [tiLe, datTiLe] = useState(16 / 10);
  const [keo, datKeo] = useState<VungQuay | null>(null);
  const goc = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const cd = (man ?? cam)?.getVideoTracks()[0]?.getSettings();
    if (cd?.width && cd.height) datTiLe(cd.width / cd.height);
  }, [man, cam, t.nguon.manHinh, t.nguon.camera]);
  const toaDo = (e: React.PointerEvent): { x: number; y: number } => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) };
  };
  const vung = keo ?? t.vung;
  return (
    <div className="khung-xem-quay" style={{ aspectRatio: String(tiLe) }}>
      {man ? <XemLuong luong={man} className="man" /> : !cam && <div className="trong">Chọn màn hình hoặc cửa sổ ở cột bên phải,<br />hoặc bật camera để quay.</div>}
      {man && (
        <div
          className={`lop-vung${veVung ? ' ve' : ''}`}
          onPointerDown={(e) => { if (!veVung) return; e.currentTarget.setPointerCapture(e.pointerId); goc.current = toaDo(e); datKeo([goc.current.x, goc.current.y, 0, 0]); }}
          onPointerMove={(e) => { if (!goc.current) return; const p = toaDo(e); datKeo([Math.min(goc.current.x, p.x), Math.min(goc.current.y, p.y), Math.abs(p.x - goc.current.x), Math.abs(p.y - goc.current.y)]); }}
          onPointerUp={() => { if (!goc.current) return; goc.current = null; const v = keo ? chuanHoaVung(keo) : null; datKeo(null); bo.datVung(v); datVeVung(false); }}
        >
          {vung && <div className="o-vung" data-vung={vung.join(',')} style={{ left: `${vung[0] * 100}%`, top: `${vung[1] * 100}%`, width: `${vung[2] * 100}%`, height: `${vung[3] * 100}%` }} />}
        </div>
      )}
      {cam && <div className={`cam-tron${man ? '' : ' day'}`}><XemLuong luong={cam} guong /></div>}
      {t.giai === 'dem-nguoc' && <div className="dem-nguoc" aria-live="assertive">{t.demNguoc}</div>}
      {(t.giai === 'dang-quay' || t.giai === 'tam-dung') && (
        <span className={`den-quay ${t.giai === 'dang-quay' ? 'chay' : 'dung'}`}><i />{t.giai === 'dang-quay' ? 'Đang quay' : 'Tạm dừng'} {dongHo(t.daQuay)}</span>
      )}
    </div>
  );
}

const TEN_BUOC = { 'ghep-chinh': 'Đang ghép hình màn hình + tiếng micro', 'ghep-camera': 'Đang ghép rãnh camera', 'du-an': 'Đang tạo dự án dựng', xong: 'Xong', loi: 'Lỗi' } as const;

function Hop({ dong, baoToast }: { dong: () => void; baoToast: (s: string) => void }) {
  const t = useSyncExternalStore(bo.dangKy, bo.layTrangThai);
  const [may, datMay] = useState<TrangThaiQuayMay | null>(null);
  const [dsNguon, datDsNguon] = useState<NguonManHinh[]>([]);
  const [loiNguon, datLoiNguon] = useState<string | null>(null);
  const [nguonId, datNguonId] = useState<string | null>(null);
  const [thietBi, datThietBi] = useState<MediaDeviceInfo[]>([]);
  const [camId, datCamId] = useState<string>(() => nho('ctlt-quay-camera', ''));
  const [micId, datMicId] = useState<string>(() => nho('ctlt-quay-mic', ''));
  const [chatLuong, datChatLuong] = useState<'1080p' | 'goc'>(() => (nho('ctlt-quay-chat-luong', '1080p') === 'goc' ? 'goc' : '1080p'));
  const [dem, datDem] = useState<number>(() => Number(nho('ctlt-quay-dem', '3')) || 0);
  const [ten, datTen] = useState(() => tenBanQuay(new Date()));
  const [veVung, datVeVung] = useState(false);
  const [dangKhoiPhuc, datDangKhoiPhuc] = useState<string | null>(null);
  const san = t.giai === 'san-sang';
  const ban = t.giai === 'dang-quay' || t.giai === 'tam-dung' || t.giai === 'dem-nguoc' || t.giai === 'dang-ghep';

  const taiMay = useCallback(async () => { const m = await cau().quayTrangThai(); datMay(m); return m; }, []);
  const taiNguon = useCallback(async () => {
    const r = await cau().quayNguon();
    datDsNguon(r.ds);
    datLoiNguon(r.ok ? null : r.loi ?? 'Không lấy được danh sách màn hình.');
    void taiMay();
    return r.ds;
  }, [taiMay]);
  const taiThietBi = useCallback(async () => { const ds = await navigator.mediaDevices.enumerateDevices().catch(() => []); datThietBi(ds); return ds; }, []);

  // Mở hộp: hỏi quyền camera / micro (hộp hệ thống, một lần), bật sẵn màn hình chính + camera + micro đã dùng lần trước.
  useEffect(() => {
    bo.moHop();
    let huy = false;
    // Chế độ thử (--mock): phơi bộ ghi để bài thử tự động cắm luồng giả (`datLuongThu`) — bản thật không có móc này.
    void cau().layTrangThai().then((s) => { if (s.mock) (window as unknown as { __ctltQuay?: typeof bo }).__ctltQuay = bo; });
    void (async () => {
      const m = await taiMay();
      if (m.quyen.camera === 'chua-hoi') await cau().quayXinQuyen('camera');
      if (m.quyen.mic === 'chua-hoi') await cau().quayXinQuyen('mic');
      const ds = await taiNguon();
      if (huy) return;
      const dau = ds.find((x) => x.loai === 'man-hinh');
      if (dau) { datNguonId(dau.id); await bo.datManHinh(dau, chatLuong); }
      if (huy) return;
      // Camera trước, micro sau: Chromium xếp hàng các lần xin thiết bị — micro kẹt (chưa cấp quyền) không chặn camera.
      if (nho('ctlt-quay-camera-bat', '1') === '1') await bo.datCamera(camId);
      void taiThietBi();
      if (nho('ctlt-quay-mic-bat', '1') === '1') await bo.datMic(micId);
      await taiThietBi();
      void taiMay();
    })();
    return () => { huy = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { bo.datTieuDe(ten); }, [ten]);

  // Phím trong hộp: Space = quay / dừng, P = tạm dừng, Esc = đóng (khi không quay). Phím toàn máy ⌥⌘R / ⌥⌘P do main giữ.
  useEffect(() => {
    const phim = (e: KeyboardEvent) => {
      const o = e.target as HTMLElement | null;
      if (o && (o.tagName === 'INPUT' || o.tagName === 'SELECT' || o.tagName === 'TEXTAREA')) return;
      const tt = bo.layTrangThai();
      if (e.key === ' ' && !e.metaKey) { e.preventDefault(); e.stopPropagation(); if (tt.giai === 'san-sang') void bo.batDau(ten, dem); else void bo.dung(); }
      else if ((e.key === 'p' || e.key === 'P') && !e.metaKey) { e.preventDefault(); e.stopPropagation(); void bo.tamDung(); }
      else if (e.key === 'Escape') { e.stopPropagation(); if (tt.giai === 'dem-nguoc') void bo.dung(); else dong(); }
    };
    window.addEventListener('keydown', phim, true);
    return () => window.removeEventListener('keydown', phim, true);
  }, [ten, dem, dong]);

  const chonNguon = async (n: NguonManHinh | null) => { datNguonId(n?.id ?? null); datVeVung(false); await bo.datManHinh(n, chatLuong); void taiMay(); };
  const doiChatLuong = async (c: '1080p' | 'goc') => { datChatLuong(c); ghiNho('ctlt-quay-chat-luong', c); const n = dsNguon.find((x) => x.id === nguonId); if (n) await bo.datManHinh(n, c); };
  const doiCam = async (v: string) => {
    ghiNho('ctlt-quay-camera-bat', v === 'tat' ? '0' : '1');
    if (v === 'tat') { await bo.datCamera(null); return; }
    datCamId(v); ghiNho('ctlt-quay-camera', v);
    await bo.datCamera(v);
    void taiThietBi();
  };
  const doiMic = async (v: string) => {
    ghiNho('ctlt-quay-mic-bat', v === 'tat' ? '0' : '1');
    if (v === 'tat') { await bo.datMic(null); return; }
    datMicId(v); ghiNho('ctlt-quay-mic', v);
    await bo.datMic(v);
    void taiThietBi();
  };
  const khoiPhuc = async (phien: string) => {
    datDangKhoiPhuc(phien);
    const r = await cau().quayKhoiPhuc(phien);
    datDangKhoiPhuc(null);
    baoToast(r.ok ? 'Đã khôi phục bản quay dở vào thư viện.' : r.loi ?? 'Không khôi phục được.');
    void taiMay();
  };
  const moDung = () => { const id = t.ketQua?.mucId; if (!id) return; dong(); location.hash = `#/dung/${encodeURIComponent(id)}`; };

  const dsCam = thietBi.filter((d) => d.kind === 'videoinput');
  const dsMic = thietBi.filter((d) => d.kind === 'audioinput');
  const q = may?.quyen;
  const thieuManHinh = q && (q.manHinh === 'tu-choi' || (q.manHinh === 'chua-hoi' && dsNguon.length === 0));
  const tongGhi = Object.values(t.daGhi).reduce((s, n) => s + (n ?? 0), 0);

  return (
    <div className="nen-hop" onPointerDown={(e) => { if (e.target === e.currentTarget && !ban) dong(); }}>
      <div className="hop hop-quay" role="dialog" aria-modal="true" aria-label="Quay">
        <div className="bang-dau">
          <h2>Quay</h2>
          <span className="phu">màn hình + camera + micro, mỗi nguồn một tệp riêng</span>
          <span className="gian" />
          {!ban && <button className="nut trong nho vuong" aria-label="Đóng" onClick={dong}>{Icon.dong(14)}</button>}
        </div>

        {san && (may?.doDang.length ?? 0) > 0 && (
          <div className="do-dang" role="status">
            <b>Có {may!.doDang.length} bản quay dở (app đóng giữa chừng) — phần đã ghi vẫn dùng được.</b>
            {may!.doDang.map((d) => (
              <div className="hang" key={d.phien}>
                <span>{d.tieuDe || 'Bản quay'} · {dungLuong(d.dungLuong)}</span>
                <span className="gian" />
                <button className="nut nho" disabled={dangKhoiPhuc !== null} onClick={() => void khoiPhuc(d.phien)}>{dangKhoiPhuc === d.phien ? 'Đang ghép…' : 'Khôi phục'}</button>
                <button className="nut trong nho" disabled={dangKhoiPhuc !== null} onClick={() => { void cau().quayHuy(d.phien).then(taiMay); }}>Bỏ</button>
              </div>
            ))}
          </div>
        )}

        <div className="than-quay">
          <div className="cot-xem">
            <KhungXem t={t} veVung={veVung && san} datVeVung={datVeVung} />
            {t.giai === 'dang-ghep' && (
              <div className="tien-do-xuat" style={{ padding: 0 }}>
                <b>{t.tienDo ? TEN_BUOC[t.tienDo.buoc] : 'Đang đóng tệp quay'}…</b>
                <div className={`thanh-tien-do${t.tienDo?.phanTram == null ? ' vo-dinh' : ''}`}><i style={{ width: `${t.tienDo?.phanTram ?? 0}%` }} /></div>
              </div>
            )}
            {t.giai === 'xong' && t.ketQua?.ok && (
              <div className="goi-y" role="status" style={{ color: 'var(--viet)' }}>
                Đã lưu vào thư viện: <b className="chon-duoc">{t.ketQua.mucId}</b> ({dongHo(t.daQuay)}). Dự án dựng đã có sẵn: màn hình là chuỗi chính, camera là khung tròn góc dưới phải, tiếng micro là tiếng chính.
                {t.ketQua.canhBao ? ` ${t.ketQua.canhBao}` : ''}
              </div>
            )}
            {t.canhBao && <div className="bao-quyen" role="alert">{t.canhBao}</div>}
            {t.loi && <div className="loi-thanh" role="alert">{t.loi}</div>}
            {(t.giai === 'dang-quay' || t.giai === 'tam-dung') && (
              <span className="goi-y so">
                Đã ghi {dungLuong(tongGhi)}{t.diaTrong !== null ? ` · đĩa còn ${(t.diaTrong / 1024 ** 3).toFixed(0)} GB` : ''}
                {Object.keys(t.lech).length > 1 ? ` · lệch khởi động ${Object.entries(t.lech).map(([k, v]) => `${k === 'manHinh' ? 'màn hình' : k} ${Math.round(v ?? 0)} ms`).join(', ')}` : ''}
              </span>
            )}
          </div>

          <div className="cot-dat">
            <div className="muc-dat">
              <div className="dau">Tên bản quay</div>
              <input className="o-nhap" value={ten} disabled={!san} maxLength={120} onChange={(e) => datTen(e.target.value)} aria-label="Tên bản quay" />
            </div>

            <div className="muc-dat">
              <div className="dau">
                Màn hình / cửa sổ
                <span className="gian" />
                <button className="nut trong nho" disabled={!san} onClick={() => void taiNguon()}>Làm mới</button>
              </div>
              {thieuManHinh && (
                <div className="bao-quyen" role="alert">
                  macOS chưa cho app ghi màn hình. Mở System Settings › Privacy &amp; Security › Screen &amp; System Audio Recording, bật “CT Lồng Tiếng”, rồi thoát và mở lại app.
                  <button className="nut nho" onClick={() => void cau().quayMoCaiDatQuyen('man-hinh')}>{Icon.ngoai(12)} Mở System Settings</button>
                </div>
              )}
              {loiNguon && <span className="goi-y">{loiNguon}</span>}
              <div className="luoi-nguon">
                <button aria-pressed={nguonId === null} disabled={!san} onClick={() => void chonNguon(null)}>
                  <div className="khong-anh" /><span>Không quay màn hình</span>
                </button>
                {dsNguon.map((n) => (
                  <button key={n.id} aria-pressed={nguonId === n.id} disabled={!san} onClick={() => void chonNguon(n)} title={n.ten}>
                    {n.anh ? <img src={n.anh} alt="" /> : <div className="khong-anh" />}
                    <span>{n.loai === 'man-hinh' ? 'Cả màn hình' : n.ten}</span>
                  </button>
                ))}
              </div>
              <div className="hang" style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                <div className="phan-doan" aria-label="Cỡ khung quay">
                  <button aria-pressed={chatLuong === '1080p'} disabled={!san} onClick={() => void doiChatLuong('1080p')} title="Thu về tối đa 1920×1200 — tệp nhẹ, dựng mượt">1080p</button>
                  <button aria-pressed={chatLuong === 'goc'} disabled={!san} onClick={() => void doiChatLuong('goc')} title="Nguyên cỡ điểm ảnh của màn hình (Retina) — tệp nặng">Nguyên cỡ</button>
                </div>
                <button className="nut nho" disabled={!san || !t.nguon.manHinh} aria-pressed={veVung} onClick={() => datVeVung(!veVung)} title="Kéo trên khung xem để chọn vùng. Quay vẫn ghi cả khung; vùng được cắt khi ghép, tệp gốc giữ nguyên.">Chọn vùng</button>
                {t.vung && <button className="nut trong nho" disabled={!san} onClick={() => bo.datVung(null)}>Cả khung</button>}
              </div>
              {t.vung && <span className="goi-y so">Vùng {Math.round(t.vung[2] * 100)}% × {Math.round(t.vung[3] * 100)}% — cắt khi ghép (mã hoá lại một lần), tệp gốc giữ cả khung.</span>}
            </div>

            <div className="muc-dat">
              <div className="dau">Camera</div>
              {q?.camera === 'tu-choi' && (
                <div className="bao-quyen" role="alert">macOS chưa cho app dùng camera.<button className="nut nho" onClick={() => void cau().quayMoCaiDatQuyen('camera')}>{Icon.ngoai(12)} Mở System Settings</button></div>
              )}
              <select className="o-nhap" disabled={!san} value={t.nguon.camera ? (dsCam.some((d) => d.deviceId === camId) ? camId : dsCam[0]?.deviceId ?? '') : 'tat'} onChange={(e) => void doiCam(e.target.value)} aria-label="Camera">
                <option value="tat">Không dùng camera</option>
                {dsCam.length === 0 && t.nguon.camera && <option value="">{t.nguon.camera}</option>}
                {dsCam.map((d, i) => <option key={d.deviceId || i} value={d.deviceId}>{d.label || `Camera ${i + 1}`}</option>)}
              </select>
              <span className="goi-y">Ghi thành tệp riêng; trong dự án là khung tròn góc dưới phải, kéo đổi chỗ / cỡ được.</span>
            </div>

            <div className="muc-dat">
              <div className="dau">Micro</div>
              {q?.mic === 'tu-choi' && (
                <div className="bao-quyen" role="alert">macOS chưa cho app dùng micro.<button className="nut nho" onClick={() => void cau().quayMoCaiDatQuyen('mic')}>{Icon.ngoai(12)} Mở System Settings</button></div>
              )}
              <select className="o-nhap" disabled={!san} value={t.nguon.mic ? (dsMic.some((d) => d.deviceId === micId) ? micId : dsMic[0]?.deviceId ?? '') : 'tat'} onChange={(e) => void doiMic(e.target.value)} aria-label="Micro">
                <option value="tat">Không thu tiếng</option>
                {dsMic.length === 0 && t.nguon.mic && <option value="">{t.nguon.mic}</option>}
                {dsMic.map((d, i) => <option key={d.deviceId || i} value={d.deviceId}>{d.label || `Micro ${i + 1}`}</option>)}
              </select>
              <MucMic luong={t.nguon.mic ? bo.layLuong('mic') : null} />
              <span className="goi-y">Nói thử: vạch nên ở vùng xanh, chạm vàng lúc to nhất; đỏ là vỡ tiếng.</span>
            </div>

            <div className="muc-dat">
              <div className="dau">Đếm ngược</div>
              <div className="phan-doan">
                {[0, 3, 5].map((n) => <button key={n} aria-pressed={dem === n} disabled={!san} onClick={() => { datDem(n); ghiNho('ctlt-quay-dem', String(n)); }}>{n === 0 ? 'Không' : `${n} giây`}</button>)}
              </div>
              <span className="goi-y">Phím: <kbd>Space</kbd> quay / dừng, <kbd>P</kbd> tạm dừng. Khi app bị che: <kbd>⌥⌘R</kbd> quay / dừng, <kbd>⌥⌘P</kbd> tạm dừng.</span>
            </div>
          </div>
        </div>

        <div className="chan-hop">
          <span className="so-quay" data-quay-dong-ho>{dongHo(t.daQuay)}</span>
          <NutNhacChu />
          <span className="gian" />
          {t.giai === 'xong' && (
            <>
              <button className="nut trong" onClick={() => { bo.lamLai(); datTen(tenBanQuay(new Date())); }}>Quay bản khác</button>
              <button className="nut chinh" onClick={moDung}>{Icon.dungPhim(14)} Mở dự án dựng</button>
            </>
          )}
          {t.giai === 'loi' && <button className="nut" onClick={() => { bo.lamLai(); void taiMay(); }}>Thử lại</button>}
          {(t.giai === 'dang-quay' || t.giai === 'tam-dung') && (
            <>
              <button className="nut" onClick={() => void bo.tamDung()}>{t.giai === 'tam-dung' ? <>{Icon.phat(12)} Quay tiếp</> : <>{Icon.dung(13)} Tạm dừng</>}</button>
              <button className="nut do" onClick={() => void bo.dung()}>Dừng và lưu</button>
            </>
          )}
          {t.giai === 'dem-nguoc' && <button className="nut" onClick={() => void bo.dung()}>Huỷ đếm ngược</button>}
          {san && (
            <>
              <button className="nut trong" onClick={dong}>Đóng</button>
              <button className="nut do" disabled={!t.nguon.manHinh && !t.nguon.camera} onClick={() => void bo.batDau(ten, dem)}>{hinhQuay(14)} Quay</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** Gắn MỘT lần ở App: nghe sự kiện mở, giữ hộp sống tới khi đóng (đang quay thì không đóng được). */
export function HopQuay({ baoToast }: { baoToast: (s: string) => void }) {
  const [mo, datMo] = useState(false);
  useEffect(() => {
    const f = () => datMo(true);
    window.addEventListener(SU_KIEN_MO_QUAY, f);
    return () => window.removeEventListener(SU_KIEN_MO_QUAY, f);
  }, []);
  const dong = useCallback(() => {
    const vuaXong = bo.layTrangThai().giai === 'xong';
    if (!bo.dongHop()) return;
    datMo(false);
    // Thư viện / trình dựng đọc lại danh sách mục (bản quay mới).
    if (vuaXong) window.dispatchEvent(new CustomEvent('ctlt-thu-vien-doi'));
  }, []);
  return mo ? <Hop dong={dong} baoToast={baoToast} /> : null;
}
