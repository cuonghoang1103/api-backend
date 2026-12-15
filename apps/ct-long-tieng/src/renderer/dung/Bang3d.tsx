/**
 * Bảng "3D / motion": thuộc tính chữ / logo 3D, parallax 2.5D, đếm số (gắn vào BangThuocTinh) và lưới chèn chữ 3D +
 * mẫu motion (gắn vào thẻ Chữ của BangCongCu). Mọi thay đổi đi qua lớp lệnh (`suaLop`, `themChu3d`, `themMotion`).
 */
import { useState } from 'react';
import { BA_CHIEU_MAC_DINH, CHAT_LIEU, DONG_3D, KIEU_THI_SAI, TEN_CHAT_LIEU, TEN_DONG_3D, TEN_THI_SAI, type BaChieu, type ChatLieu3d } from '../../shared/baChieu';
import type { Lop, LopAnh, LopChu } from '../../shared/duAn';
import { MAU_MOTION, TEN_MOTION, type MauMotion } from '../../shared/motion';
import { CongTac } from './BangCongCu';
import { ChonHdri } from './ChonHdri';
import { ChonClipMoHinh } from './ChonClipMoHinh';
import { ThanhViec, useCongCu, viecCua } from './CongCuAi';
import { hoiTaiMoHinh, useMoHinh } from '../MoHinhAi';
import type { ThucHien } from './TrinhDung';

type Sua = (thayDoi: Record<string, unknown>, khoa?: string | null) => void;

function Truot({ nhan, gt, min, max, buoc = 1, donVi = '', doi }: { nhan: string; gt: number; min: number; max: number; buoc?: number; donVi?: string; doi: (v: number) => void }) {
  return (
    <>
      <label>{nhan}</label>
      <div className="hang">
        <input type="range" min={min} max={max} step={buoc} value={gt} onChange={(e) => doi(Number(e.target.value))} aria-label={nhan} />
        <output>{Math.round(gt * 100) / 100}{donVi}</output>
      </div>
    </>
  );
}

/** Khối 3D thật (three.js) của lớp chữ hoặc lớp ảnh/logo. */
export function ThuocTinh3d({ lop, sua }: { lop: LopChu | LopAnh; sua: Sua }) {
  const bc = lop.baChieu;
  const doi = (x: Partial<BaChieu>, khoa?: string) => sua({ baChieu: x }, khoa ? `${khoa}-${lop.id}` : null);
  if (lop.loai === 'anh' && (lop.thiSai || lop.lottie || lop.moHinh)) return null;
  return (
    <div className="thuoc-tinh" style={{ paddingTop: 4 }}>
      <label>{lop.loai === 'chu' ? 'Chữ 3D' : 'Logo 3D'}</label>
      <div className="hang">
        <CongTac bat={!!bc} doi={(b) => sua({ baChieu: b ? { ...BA_CHIEU_MAC_DINH } : null })} nhan="Khối 3D thật" />
        <span className="goi-y">{lop.loai === 'chu' ? 'khối đùn có ánh sáng' : 'đùn khối từ viền ảnh / SVG'}</span>
      </div>
      {bc && (
        <>
          <label>Chất liệu</label>
          <div className="phan-doan">
            {CHAT_LIEU.map((k) => <button key={k} aria-pressed={bc.chatLieu === k} onClick={() => doi({ chatLieu: k })}>{TEN_CHAT_LIEU[k]}</button>)}
          </div>
          <label htmlFor="tt-dong3d">Chuyển động</label>
          <select id="tt-dong3d" className="o-nhap" value={bc.dong} onChange={(e) => doi({ dong: e.target.value as BaChieu['dong'] })}>
            {DONG_3D.map((k) => <option key={k} value={k}>{TEN_DONG_3D[k]}</option>)}
          </select>
          {bc.dong !== 'khong' && <Truot nhan="Tốc độ" gt={bc.tocDo} min={0.2} max={3} buoc={0.1} donVi="×" doi={(v) => doi({ tocDo: v }, 'b3t')} />}
          <Truot nhan="Độ dày" gt={Math.round(bc.day * 100)} min={2} max={100} donVi="%" doi={(v) => doi({ day: v / 100 }, 'b3d')} />
          <Truot nhan="Ngả dọc" gt={bc.nghiengX} min={-70} max={70} donVi="°" doi={(v) => doi({ nghiengX: v }, 'b3x')} />
          <Truot nhan="Quay ngang" gt={bc.nghiengY} min={-70} max={70} donVi="°" doi={(v) => doi({ nghiengY: v }, 'b3y')} />
          <label>Màu mặt bên</label>
          <div className="hang">
            <CongTac bat={!!bc.mauCanh} doi={(b) => doi({ mauCanh: b ? (lop.loai === 'chu' ? lop.mau : '#8a93a6') : undefined })} nhan="Màu mặt bên riêng" />
            {bc.mauCanh && <input type="color" value={bc.mauCanh} onChange={(e) => doi({ mauCanh: e.target.value }, 'b3m')} aria-label="Màu mặt bên" />}
          </div>
          <ChonHdri bc={bc} doi={doi} />
          {lop.loai === 'chu' && <span className="goi-y rong">Font kho CT Studio giữ đúng dáng chữ; font của máy (Arial, Georgia…) dựng bằng Be Vietnam Pro. Viền / nền / chữ động không áp cho chữ 3D.</span>}
        </>
      )}
    </div>
  );
}

/** Parallax 2.5D của lớp ảnh: tạo bản đồ chiều sâu trên máy rồi chọn kiểu máy quay. */
export function ThuocTinhThiSai({ lop, mucId, sua }: { lop: LopAnh; mucId: string; sua: Sua }) {
  const ts = lop.thiSai;
  const cc = useCongCu();
  const [ban, datBan] = useState(false);
  const [bao, datBao] = useState<string | null>(null);
  const mh = useMoHinh();
  const coAi = cc?.goi['do-sau'] === 'xong' && mh?.ds.find((x) => x.id === 'depth-anything-v2-small')?.tinhTrang === 'co';
  const viecCai = cc ? viecCua(cc, (x) => x.id === 'cai-do-sau') : undefined;
  const viecChay = cc ? viecCua(cc, (x) => x.loai === 'do-sau' && x.giai === 'chay') : undefined;
  if (/\.svg$/i.test(lop.tep)) return null;
  const tao = async (cach: 'ai' | 'nhanh') => {
    datBan(true);
    datBao(null);
    let r = await window.ctlt.taoDoSau(mucId, lop.tep, cach);
    if (!r.ok && r.thieuMoHinh?.length && await hoiTaiMoHinh(r.thieuMoHinh)) r = await window.ctlt.taoDoSau(mucId, lop.tep, cach);
    datBan(false);
    if (!r.ok || !r.tep) { datBao(r.loi ?? 'Không tạo được bản đồ chiều sâu.'); return; }
    datBao(r.cach === 'ai' ? 'Chiều sâu từ mô hình Depth Anything V2 (trên máy).' : r.cach === 'tach-nguoi' ? 'Chiều sâu ước nhanh: người nổi trước nền.' : 'Chiều sâu ước nhanh: dưới gần, trên xa (không thấy người).');
    sua({ baChieu: null, thiSai: { tep: r.tep, kieu: ts?.kieu ?? 'zoom', manh: ts?.manh ?? 0.6, tocDo: ts?.tocDo ?? 1 } });
  };
  return (
    <div className="thuoc-tinh" style={{ paddingTop: 4 }}>
      <label>Parallax 2.5D</label>
      <div className="hang" style={{ flexWrap: 'wrap', gap: 6 }}>
        {coAi
          ? <button className="nut nho" disabled={ban} onClick={() => void tao('ai')}>{ts ? 'Tạo lại chiều sâu (AI)' : 'Tạo chiều sâu (AI)'}</button>
          : <button className="nut nho" disabled={cc?.goi['do-sau'] === 'dang-cai'} onClick={() => void hoiTaiMoHinh(['depth-anything-v2-small'])}>Tải mô hình chiều sâu (~160 MB)</button>}
        <button className="nut nho trong" disabled={ban} onClick={() => void tao('nhanh')}>Ước nhanh</button>
        {ts && <button className="nut nho trong" onClick={() => sua({ thiSai: null })}>Tắt</button>}
      </div>
      {viecCai && cc?.goi['do-sau'] === 'dang-cai' && <div className="rong"><ThanhViec v={viecCai} /></div>}
      {viecChay && <div className="rong"><ThanhViec v={viecChay} /></div>}
      {bao && <span className="goi-y rong">{bao}</span>}
      {!ts && <span className="goi-y rong">Ảnh tĩnh thành cảnh có chiều sâu: máy quay ảo lia / tiến, vật gần trôi nhanh hơn nền. Chạy trên máy — “Ước nhanh” không cần cài gì.</span>}
      {ts && (
        <>
          <label htmlFor="tt-thisai">Máy quay</label>
          <select id="tt-thisai" className="o-nhap" value={ts.kieu} onChange={(e) => sua({ thiSai: { kieu: e.target.value } })}>
            {KIEU_THI_SAI.map((k) => <option key={k} value={k}>{TEN_THI_SAI[k]}</option>)}
          </select>
          <Truot nhan="Độ mạnh" gt={Math.round(ts.manh * 100)} min={0} max={100} donVi="%" doi={(v) => sua({ thiSai: { manh: v / 100 } }, `tsm-${lop.id}`)} />
          <Truot nhan="Tốc độ" gt={ts.tocDo} min={0.2} max={3} buoc={0.1} donVi="×" doi={(v) => sua({ thiSai: { tocDo: v } }, `tst-${lop.id}`)} />
        </>
      )}
    </div>
  );
}

/** Đếm số của lớp chữ (chỉ hiện khi lớp là lớp đếm số). */
export function ThuocTinhDemSo({ lop, sua }: { lop: LopChu; sua: Sua }) {
  const ds = lop.demSo;
  if (!ds) return null;
  const o = (nhan: string, k: 'tu' | 'den' | 'dai') => (
    <>
      <label>{nhan}</label>
      <input className="o-nhap" type="number" value={ds[k]} step={k === 'dai' ? 0.1 : 1} onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v)) sua({ demSo: { [k]: v } }, `ds-${k}-${lop.id}`); }} aria-label={nhan} />
    </>
  );
  return (
    <div className="thuoc-tinh" style={{ paddingTop: 4 }}>
      <label>Đếm số</label>
      <div className="hang"><button className="nut nho trong" onClick={() => sua({ demSo: null })}>Về chữ thường</button></div>
      {o('Từ', 'tu')}
      {o('Tới', 'den')}
      {o('Chạy (giây)', 'dai')}
      <label>Trước / sau số</label>
      <div className="hang">
        <input className="o-nhap" value={ds.truoc} placeholder="+" maxLength={16} onChange={(e) => sua({ demSo: { truoc: e.target.value } }, `ds-tr-${lop.id}`)} aria-label="Ký hiệu trước số" style={{ width: 64 }} />
        <input className="o-nhap" value={ds.sau} placeholder="%" maxLength={16} onChange={(e) => sua({ demSo: { sau: e.target.value } }, `ds-sa-${lop.id}`)} aria-label="Ký hiệu sau số" style={{ width: 64 }} />
      </div>
    </div>
  );
}

/** Lớp hoạt hình Lottie: tốc độ + lặp. */
export function ThuocTinhLottie({ lop, sua }: { lop: LopAnh; sua: Sua }) {
  const lt = lop.lottie;
  if (!lt) return null;
  return (
    <div className="thuoc-tinh" style={{ paddingTop: 4 }}>
      <label>Hoạt hình Lottie</label>
      <div className="hang">
        <CongTac bat={lt.lap} doi={(b) => sua({ lottie: { lap: b } })} nhan="Lặp lại" />
        <span className="goi-y">{lt.lap ? 'lặp suốt thời gian lớp hiện' : 'chạy một lần rồi đứng ở khung cuối'}</span>
      </div>
      <Truot nhan="Tốc độ" gt={lt.tocDo} min={0.1} max={4} buoc={0.1} donVi="×" doi={(v) => sua({ lottie: { tocDo: v } }, `ltt-${lop.id}`)} />
      {lt.dai > 0 && <span className="goi-y rong">Một vòng dài {Math.round((lt.dai / lt.tocDo) * 100) / 100} giây. Khung xem và bản xuất vẽ cùng một khung ở cùng một giây.</span>}
    </div>
  );
}

/** Lớp mô hình 3D (.glb): xoay / lắc theo thời gian + hoạt hoạ glTF của tệp. */
export function ThuocTinhMoHinh({ lop, sua }: { lop: LopAnh; sua: Sua }) {
  const mh = lop.moHinh;
  const bc = lop.baChieu;
  if (!mh || !bc) return null;
  const doi = (x: Partial<BaChieu>, khoa?: string) => sua({ baChieu: x }, khoa ? `${khoa}-${lop.id}` : null);
  return (
    <div className="thuoc-tinh" style={{ paddingTop: 4 }}>
      <label htmlFor="tt-dongmh">Xoay 3D</label>
      <select id="tt-dongmh" className="o-nhap" value={bc.dong} onChange={(e) => doi({ dong: e.target.value as BaChieu['dong'] })}>
        {DONG_3D.map((k) => <option key={k} value={k}>{TEN_DONG_3D[k]}</option>)}
      </select>
      {bc.dong !== 'khong' && <Truot nhan="Tốc độ xoay" gt={bc.tocDo} min={0.2} max={3} buoc={0.1} donVi="×" doi={(v) => doi({ tocDo: v }, 'm3t')} />}
      <Truot nhan="Ngả dọc" gt={bc.nghiengX} min={-70} max={70} donVi="°" doi={(v) => doi({ nghiengX: v }, 'm3x')} />
      <Truot nhan="Quay ngang" gt={bc.nghiengY} min={-70} max={70} donVi="°" doi={(v) => doi({ nghiengY: v }, 'm3y')} />
      <ChonClipMoHinh lop={lop} sua={sua} />
      {mh.dai > 0 ? (
        <>
          <label>Hoạt hoạ của mô hình</label>
          <div className="hang">
            <CongTac bat={mh.coHoatHinh} doi={(b) => sua({ moHinh: { coHoatHinh: b } })} nhan="Chạy hoạt hoạ" />
            <span className="goi-y">{mh.coHoatHinh ? 'đang chạy theo thời gian của lớp' : 'đứng ở tư thế đầu'}</span>
          </div>
          {mh.coHoatHinh && (
            <>
              <label>Lặp hoạt hoạ</label>
              <div className="hang">
                <CongTac bat={mh.lap} doi={(b) => sua({ moHinh: { lap: b } })} nhan="Lặp hoạt hoạ" />
                <span className="goi-y">{mh.lap ? 'lặp suốt thời gian lớp hiện' : 'chạy một lần rồi đứng ở tư thế cuối'}</span>
              </div>
            </>
          )}
          {mh.coHoatHinh && <Truot nhan="Tốc độ hoạt hoạ" gt={mh.tocDo} min={0} max={4} buoc={0.1} donVi="×" doi={(v) => sua({ moHinh: { tocDo: v } }, `mht-${lop.id}`)} />}
        </>
      ) : <span className="goi-y rong">Mô hình này không có hoạt hoạ riêng — chỉ xoay / lắc theo thời gian.</span>}
      <ChonHdri bc={bc} doi={doi} />
      <span className="goi-y rong">Ánh sáng dùng chung với chữ 3D. Kích thước là cạnh ô vuông chứa mô hình.</span>
    </div>
  );
}

/** Phần 3D / parallax / đếm số của một lớp — một dòng gắn vào BangThuocTinh. */
export function ThuocTinhMotion({ lop, mucId, thucHien }: { lop: Lop; mucId: string; thucHien: ThucHien }) {
  if (lop.loai !== 'chu' && lop.loai !== 'anh') return null;
  const sua: Sua = (thayDoi, khoa = null) => { thucHien({ loai: 'suaLop', id: lop.id, thayDoi }, khoa); };
  return (
    <>
      {lop.loai === 'chu' && <ThuocTinhDemSo lop={lop} sua={sua} />}
      <ThuocTinh3d lop={lop} sua={sua} />
      {lop.loai === 'anh' && lop.lottie && <ThuocTinhLottie lop={lop} sua={sua} />}
      {lop.loai === 'anh' && lop.moHinh && <ThuocTinhMoHinh lop={lop} sua={sua} />}
      {lop.loai === 'anh' && !lop.lottie && !lop.moHinh && <ThuocTinhThiSai lop={lop} mucId={mucId} sua={sua} />}
    </>
  );
}

const MAU_3D: Array<{ ten: string; chatLieu: ChatLieu3d; mau: string; dong: BaChieu['dong'] }> = [
  { ten: 'Vàng kim', chatLieu: 'kim-loai', mau: '#f3c26b', dong: 'lac' },
  { ten: 'Thép xoay', chatLieu: 'kim-loai', mau: '#c9d3e0', dong: 'xoay' },
  { ten: 'Bóng đỏ', chatLieu: 'bong', mau: '#ff3b5c', dong: 'bay-vao' },
  { ten: 'Neon', chatLieu: 'neon', mau: '#22d3e6', dong: 'troi' },
];

/** Lưới chèn chữ 3D + mẫu motion — gắn vào thẻ Chữ. */
export function ChenMotion({ t, tong, thucHien, datChon }: { t: number; tong: number; thucHien: ThucHien; datChon: (id: string | null) => void }) {
  const [mau1, datMau1] = useState('#22d3e6');
  const [mau2, datMau2] = useState('#0b1220');
  const [chu, datChu] = useState<Partial<Record<MauMotion, string>>>({});
  const [den, datDen] = useState(1000);
  const [mo, datMo] = useState<MauMotion>('lower-third');
  const chon = (r: { idMoi?: string }) => { if (r.idMoi) datChon(r.idMoi); };
  const ket = Math.min(tong || t + 5, t + 5);
  const chen = (m: MauMotion) => {
    const el = document.querySelector('.khung-ra');
    const tiLe = el && el.clientHeight > 0 ? el.clientWidth / el.clientHeight : undefined;
    const ds = (chu[m] ?? '').split('\n').map((x) => x.trim()).filter(Boolean);
    chon(thucHien({ loai: 'themMotion', mau: m, batDau: t, chu: ds.length ? ds : undefined, mau1, mau2, tiLe, ...(m === 'dem-so' ? { tu: 0, den } : {}) }));
  };
  return (
    <>
      <h3>Chữ 3D</h3>
      <div className="khoi">
        <span className="goi-y">Khối 3D thật (three.js): có độ dày, ánh sáng, xoay được — xuất ra video giống hệt khung xem. Đổi chất liệu / chuyển động ở bảng thuộc tính.</span>
        <div className="mau-chu">
          {MAU_3D.map((x) => (
            <button key={x.ten} data-goi-y={`Chữ 3D · ${x.ten}`} onClick={() => chon(thucHien({ loai: 'themChu3d', noiDung: 'CHỮ 3D', batDau: t, ketThuc: ket, kieu: { mau: x.mau }, baChieu: { chatLieu: x.chatLieu, dong: x.dong } }))}>
              <span style={{ fontSize: 13, fontWeight: 800, color: x.mau, textShadow: '1px 1px 0 rgba(0,0,0,.6), 2px 2px 0 rgba(0,0,0,.45)' }}>{x.ten}</span>
            </button>
          ))}
        </div>
      </div>
      <h3>Mẫu motion</h3>
      <div className="khoi">
        <div className="phan-doan" style={{ flexWrap: 'wrap' }}>
          {MAU_MOTION.map((m) => <button key={m} aria-pressed={mo === m} data-goi-y={TEN_MOTION[m].moTa} onClick={() => datMo(m)}>{TEN_MOTION[m].ten}</button>)}
        </div>
        <textarea className="o-nhap rong" rows={mo === 'gach-dau-dong' ? 4 : 3} value={chu[mo] ?? ''} placeholder={TEN_MOTION[mo].chu.join('\n')} onChange={(e) => datChu({ ...chu, [mo]: e.target.value })} aria-label="Chữ của mẫu (mỗi dòng một ô chữ)" />
        <div className="hang" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <input type="color" value={mau1} onChange={(e) => datMau1(e.target.value)} aria-label="Màu nhấn" data-goi-y="Màu nhấn" />
          <input type="color" value={mau2} onChange={(e) => datMau2(e.target.value)} aria-label="Màu nền" data-goi-y="Màu nền / tấm lót" />
          {mo === 'dem-so' && <input className="o-nhap" type="number" value={den} onChange={(e) => datDen(Number(e.target.value) || 0)} aria-label="Đếm tới" style={{ width: 96 }} />}
          <span style={{ flex: 1 }} />
          <button className="nut nho" onClick={() => chen(mo)}>Chèn {TEN_MOTION[mo].ten}</button>
        </div>
        <span className="goi-y">{TEN_MOTION[mo].moTa}. Mỗi dòng là một ô chữ; chèn xong sửa từng lớp như lớp thường. Một lần ⌘Z gỡ cả mẫu.</span>
      </div>
    </>
  );
}
