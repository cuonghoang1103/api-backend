/**
 * Duyệt kho tài nguyên CT Studio (`~/Documents/ct-studio-kho`) — lưới ảnh (sticker, sticker động, khung) hoặc danh
 * sách âm thanh (nhạc nền, hiệu ứng) có nghe thử. Kho đọc lười một lần mỗi phiên (main giữ bộ đệm theo mtime).
 */
import { KEO_KHO } from './troLyCongCu';
import { useEffect, useMemo, useRef, useState } from 'react';
import { anhXemCua, timKho, type LoaiKho, type MucKho, type TrangThaiKho } from '../../shared/kho';
import { dungDuoc } from '../../shared/khoLoi';
import { Icon } from '../Hinh';
import { tgChinhXac } from './TrinhDung';

export const urlKho = (rel: string): string => `ctlt-media://kho/${rel.split('/').map(encodeURIComponent).join('/')}`;

let hua: Promise<TrangThaiKho> | null = null;
/** Kho dùng chung cho mọi panel; `lamMoi` đọc lại (kho đang được dựng thêm). */
export function useKho(): { kho: TrangThaiKho | null; lamMoi: () => void } {
  const [kho, datKho] = useState<TrangThaiKho | null>(null);
  const nap = (moi: boolean) => {
    if (moi || !hua) hua = window.ctlt.kho();
    void hua.then(datKho, () => datKho({ coKho: false, thuMuc: '', loi: 'Không đọc được kho.', muc: [] }));
  };
  useEffect(() => { nap(false); }, []);
  return { kho, lamMoi: () => nap(true) };
}

const TEN_LOAI: Record<LoaiKho, string> = {
  sticker: 'Sticker', 'sticker-dong': 'Sticker động', khung: 'Khung', 'nhac-nen': 'Nhạc nền', 'hieu-ung-am-thanh': 'Hiệu ứng âm',
  'chuyen-canh': 'Chuyển cảnh', mau: 'Bộ màu', 'lop-phu': 'Lớp phủ', font: 'Font',
  lottie: 'Hoạt hình Lottie', 'mo-hinh-3d': 'Mô hình 3D', 'preset-motion': 'Motion dựng sẵn', 'mau-du-an': 'Mẫu dự án', 'anh-stock': 'Ảnh stock',
};
const MOI_TRANG = 96;

export function KhoLuoi({ loai, dung, nhanDung = 'Thêm' }: { loai: LoaiKho[]; dung: (m: MucKho) => void; nhanDung?: string }) {
  const { kho, lamMoi } = useKho();
  const [loaiChon, datLoaiChon] = useState<LoaiKho>(loai[0]);
  const [nhom, datNhom] = useState('');
  const [q, datQ] = useState('');
  const [soHien, datSoHien] = useState(MOI_TRANG);
  const [dangNghe, datDangNghe] = useState<string | null>(null);
  const nghe = useRef<HTMLAudioElement | null>(null);
  useEffect(() => () => { nghe.current?.pause(); }, []);
  useEffect(() => { datNhom(''); datSoHien(MOI_TRANG); }, [loaiChon]);

  // Mục không có tệp trên máy và không có đường tải ⇒ ẩn (kho ngoài liệt kê nhưng máy này không có).
  const cuaLoai = useMemo(() => (kho?.muc ?? []).filter((m) => m.loai === loaiChon && dungDuoc(m)), [kho, loaiChon]);
  const [dangTai, datDangTai] = useState<string | null>(null);
  const taiVe = async (m: MucKho) => {
    datDangTai(m.id);
    const r = await window.ctlt.khoTai(m.id);
    datDangTai(null);
    if (r.ok) lamMoi(); else window.alert(r.loi ?? 'Không tải được.');
  };
  const dsNhom = useMemo(() => {
    const dem = new Map<string, number>();
    for (const m of cuaLoai) dem.set(m.nhom, (dem.get(m.nhom) ?? 0) + 1);
    return [...dem.entries()].sort((a, b) => b[1] - a[1]);
  }, [cuaLoai]);
  const ds = useMemo(() => timKho(nhom ? cuaLoai.filter((m) => m.nhom === nhom) : cuaLoai, q), [cuaLoai, nhom, q]);

  if (!kho) return <span className="goi-y">Đang đọc kho…</span>;
  if (!kho.coKho) {
    return <span className="goi-y">Chưa có kho tài nguyên: bản cài này không kèm kho lõi và máy chưa có thư mục <code>~/Documents/ct-studio-kho</code> (có <code>kho.json</code>).</span>;
  }
  const amThanh = loaiChon === 'nhac-nen' || loaiChon === 'hieu-ung-am-thanh';
  const ngheThu = (m: MucKho) => {
    if (!m.duongDan || m.coTep === false) return;
    if (dangNghe === m.id) { nghe.current?.pause(); datDangNghe(null); return; }
    nghe.current?.pause();
    const a = new Audio(urlKho(m.duongDan));
    a.volume = 0.7;
    a.onended = () => datDangNghe((x) => (x === m.id ? null : x));
    void a.play();
    nghe.current = a;
    datDangNghe(m.id);
  };

  return (
    <div className="kho">
      {kho.loi && <span className="goi-y" style={{ color: 'var(--vang, #f5b94f)' }}>{kho.loi}</span>}
      {loai.length > 1 && (
        <div className="phan-doan">
          {loai.map((l) => <button key={l} aria-pressed={l === loaiChon} onClick={() => datLoaiChon(l)}>{TEN_LOAI[l]}</button>)}
        </div>
      )}
      <div className="hang-tim">
        <input className="o-nhap" placeholder={`Tìm trong ${cuaLoai.length} ${TEN_LOAI[loaiChon].toLowerCase()}…`} value={q} onChange={(e) => { datQ(e.target.value); datSoHien(MOI_TRANG); }} onKeyDown={(e) => e.stopPropagation()} aria-label="Tìm trong kho" />
        <button className="nut trong nho vuong" onClick={lamMoi} aria-label="Đọc lại kho" data-goi-y="Đọc lại kho (khi kho vừa được thêm)">{Icon.thuLai(12)}</button>
      </div>
      {dsNhom.length > 1 && (
        <select className="o-nhap" value={nhom} onChange={(e) => { datNhom(e.target.value); datSoHien(MOI_TRANG); }} aria-label="Nhóm">
          <option value="">Mọi nhóm ({cuaLoai.length})</option>
          {dsNhom.map(([n, c]) => <option key={n} value={n}>{n} ({c})</option>)}
        </select>
      )}
      {amThanh ? (
        <div className="ds-am-kho">
          {ds.slice(0, soHien).map((m) => (
            <div key={m.id} className="dong-am-kho" draggable onDragStart={(e) => { e.dataTransfer.setData(KEO_KHO, m.id); e.dataTransfer.effectAllowed = 'copy'; }}>
              <button className="nut trong nho vuong" aria-label={dangNghe === m.id ? 'Dừng nghe' : 'Nghe thử'} onClick={() => ngheThu(m)}>{dangNghe === m.id ? Icon.dung(12) : Icon.phat(12)}</button>
              <span className="ten" data-goi-y={`${m.tenVi}${m.bpm ? ` · ${Math.round(m.bpm)} BPM` : ''}${m.yeuCauGhiNguon ? ' · tự ghi nguồn khi xuất' : ''}`}>{m.tenVi}</span>
              <small className="so">{m.thoiLuong ? tgChinhXac(m.thoiLuong) : ''}</small>
              {m.coTep === false
                ? <button className="nut trong nho" disabled={dangTai === m.id} onClick={() => void taiVe(m)} data-goi-y="Chưa có trên máy — tải từ nguồn miễn phí của kho">{dangTai === m.id ? 'Đang tải…' : 'Tải về'}</button>
                : <button className="nut nho" onClick={() => dung(m)}>{nhanDung}</button>}
            </div>
          ))}
        </div>
      ) : (
        <div className="luoi-kho">
          {ds.slice(0, soHien).map((m) => <OKho key={m.id} m={m} dung={(x) => (x.coTep === false ? void taiVe(x) : dung(x))} />)}
        </div>
      )}
      {ds.length > soHien && <button className="nut trong nho" onClick={() => datSoHien((n) => n + MOI_TRANG)}>Xem thêm ({ds.length - soHien})</button>}
      {!ds.length && <span className="goi-y">Không có mục nào khớp.</span>}
    </div>
  );
}

function OKho({ m, dung }: { m: MucKho; dung: (m: MucKho) => void }) {
  const [re, datRe] = useState(false);
  const anh = anhXemCua(m);
  const src = re && m.xemTruoc?.dong ? m.xemTruoc.dong : anh;
  return (
    <button
      className="o-kho"
      draggable
      onDragStart={(e) => { e.dataTransfer.setData(KEO_KHO, m.id); e.dataTransfer.effectAllowed = 'copy'; }}
      onClick={() => dung(m)}
      onMouseEnter={() => datRe(true)}
      onMouseLeave={() => datRe(false)}
      data-goi-y={`${m.tenVi}${m.yeuCauGhiNguon ? ' — tự ghi nguồn khi xuất' : ''}`}
      aria-label={m.tenVi}
    >
      {src ? <img src={urlKho(src)} alt="" loading="lazy" draggable={false} /> : <span>{m.tenVi.slice(0, 2)}</span>}
    </button>
  );
}
