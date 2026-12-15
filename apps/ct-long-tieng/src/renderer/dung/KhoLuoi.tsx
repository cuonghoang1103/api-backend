/**
 * Duyệt kho tài nguyên CT Studio (`~/Documents/ct-studio-kho`) — lưới ảnh (sticker, sticker động, khung) hoặc danh
 * sách âm thanh (nhạc nền, hiệu ứng) có nghe thử. Kho đọc lười một lần mỗi phiên (main giữ bộ đệm theo mtime).
 */
import { KEO_KHO } from './troLyCongCu';
import { useEffect, useMemo, useRef, useState } from 'react';
import { anhXemCua, laCoSan, timKho, type LoaiKho, type MucKho, type TrangThaiKho } from '../../shared/kho';
import { dungDuoc } from '../../shared/khoLoi';
import { Icon } from '../Hinh';
import { tgChinhXac } from './TrinhDung';

import { urlKho } from '../cauNoi';
import { baoToastChung } from '../toast';

export { urlKho };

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
  lottie: 'Hoạt hình Lottie', 'mo-hinh-3d': 'Mô hình 3D', 'preset-motion': 'Motion dựng sẵn', 'mau-du-an': 'Mẫu dự án', 'anh-stock': 'Ảnh stock', 'video-stock': 'Video stock', hdri: 'HDRI',
};
const MOI_TRANG = 96;

export function KhoLuoi({ loai, dung, nhanDung = 'Thêm' }: { loai: LoaiKho[]; dung: (m: MucKho) => void; nhanDung?: string }) {
  const { kho, lamMoi } = useKho();
  const [loaiChon, datLoaiChon] = useState<LoaiKho>(loai[0]);
  const [nhom, datNhom] = useState('');
  const [q, datQ] = useState('');
  const [soHien, datSoHien] = useState(MOI_TRANG);
  const [dangNghe, datDangNghe] = useState<string | null>(null);
  const [chiCoSan, datChiCoSan] = useState(false);
  const nghe = useRef<HTMLAudioElement | null>(null);
  useEffect(() => () => { nghe.current?.pause(); }, []);
  useEffect(() => { datNhom(''); datSoHien(MOI_TRANG); }, [loaiChon]);

  // Mục không có tệp trên máy và không có đường tải ⇒ ẩn (kho ngoài liệt kê nhưng máy này không có).
  const cuaLoaiDu = useMemo(() => (kho?.muc ?? []).filter((m) => m.loai === loaiChon && dungDuoc(m)), [kho, loaiChon]);
  // "Có sẵn" = mục của kho LÕI đóng gói trong app (chạy không cần kho ngoài / mạng). Lọc chỉ khi loại này có cả hai kiểu.
  const soCoSan = useMemo(() => cuaLoaiDu.filter(laCoSan).length, [cuaLoaiDu]);
  const coLocCoSan = soCoSan > 0 && soCoSan < cuaLoaiDu.length;
  const cuaLoai = useMemo(() => (chiCoSan && coLocCoSan ? cuaLoaiDu.filter(laCoSan) : cuaLoaiDu), [cuaLoaiDu, chiCoSan, coLocCoSan]);
  const [dangTai, datDangTai] = useState<string | null>(null);
  const taiVe = async (m: MucKho) => {
    datDangTai(m.id);
    const r = await window.ctlt.khoTai(m.id);
    datDangTai(null);
    if (r.ok) lamMoi(); else baoToastChung(`Không tải được "${m.ten}": ${r.loi ?? 'lỗi không rõ'}`);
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
        {coLocCoSan && <button className="nut trong nho" aria-pressed={chiCoSan} onClick={() => { datChiCoSan((x) => !x); datSoHien(MOI_TRANG); }} data-goi-y={`Chỉ hiện ${soCoSan} mục có sẵn trong app (không cần kho trên máy, không cần mạng)`}>Có sẵn</button>}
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
              {/* Tên một dòng riêng; sóng + "có sẵn" + thời lượng xuống dòng dưới ⇒ khung hẹp vẫn đọc được tên. */}
              <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <span className="ten" style={{ flex: 'none' }} data-goi-y={`${m.tenVi}${m.bpm ? ` · ${Math.round(m.bpm)} BPM` : ''}${m.yeuCauGhiNguon ? ' · tự ghi nguồn khi xuất' : ''}${m.choPhepPhanPhoiLai ? '' : ' · chỉ dùng trong video xuất, không chép tệp gốc đi'}`}>{m.tenVi}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                  {m.xemTruoc?.anh && <AnhSong rel={m.xemTruoc.anh} />}
                  <small className="so">{m.thoiLuong ? tgChinhXac(m.thoiLuong) : ''}</small>
                  {laCoSan(m) && !chiCoSan && <NhanCoSan />}
                </span>
              </span>
              {m.coTep === false
                ? <button className="nut trong nho" disabled={dangTai === m.id} onClick={() => void taiVe(m)} data-goi-y="Chưa có trên máy — tải từ nguồn miễn phí của kho">{dangTai === m.id ? 'Đang tải…' : 'Tải về'}</button>
                : <button className="nut nho" onClick={() => dung(m)}>{nhanDung}</button>}
            </div>
          ))}
        </div>
      ) : (
        // Ảnh / video stock, HDRI: ô 16:9 to hơn để thấy cảnh (sticker giữ ô vuông nhỏ).
        <div className="luoi-kho" style={loaiChon === 'video-stock' || loaiChon === 'anh-stock' || loaiChon === 'hdri' ? { gridTemplateColumns: 'repeat(auto-fill, minmax(104px, 1fr))', gridAutoRows: 60 } : undefined}>
          {ds.slice(0, soHien).map((m) => <OKho key={m.id} m={m} dung={(x) => (x.coTep === false ? void taiVe(x) : dung(x))} />)}
        </div>
      )}
      {ds.length > soHien && <button className="nut trong nho" onClick={() => datSoHien((n) => n + MOI_TRANG)}>Xem thêm ({ds.length - soHien})</button>}
      {!ds.length && <span className="goi-y">Không có mục nào khớp.</span>}
    </div>
  );
}

/** Ảnh sóng âm của SFX / nhạc (`xemTruoc.anh` của kho) — nhìn là biết tiếng gắt hay êm, dài hay cụt. */
export function AnhSong({ rel }: { rel: string }) {
  return <img src={urlKho(rel)} alt="" loading="lazy" draggable={false} style={{ flex: 'none', width: 56, height: 18, objectFit: 'fill', opacity: 0.85, pointerEvents: 'none' }} />;
}

/** Nhãn nhỏ "có sẵn" — mục nằm trong kho lõi đóng gói vào app. */
export function NhanCoSan({ goc = false }: { goc?: boolean }) {
  return (
    <small
      className="so" data-goi-y="Có sẵn trong app — dùng được không cần kho trên máy, không cần mạng"
      style={{ flex: 'none', fontSize: 'var(--co-11)', color: 'var(--chu-mo)', ...(goc ? { position: 'absolute', left: 2, bottom: 1, padding: '0 3px', borderRadius: 'var(--bo-1)', background: 'var(--nen-sau)', lineHeight: 1.3 } : {}) }}
    >có sẵn</small>
  );
}

function OKho({ m, dung }: { m: MucKho; dung: (m: MucKho) => void }) {
  const [re, datRe] = useState(false);
  const anh = anhXemCua(m);
  const src = re && m.xemTruoc?.dong ? m.xemTruoc.dong : anh;
  // Video stock: rê chuột ⇒ phát thử (tắt tiếng, lặp) ngay trong ô; kéo lên timeline ⇒ video phủ B-roll.
  const phatVideo = re && m.loai === 'video-stock' && m.duongDan && m.coTep !== false;
  return (
    <button
      className="o-kho"
      style={{ position: 'relative' }}
      draggable
      onDragStart={(e) => { e.dataTransfer.setData(KEO_KHO, m.id); e.dataTransfer.effectAllowed = 'copy'; }}
      onClick={() => dung(m)}
      onMouseEnter={() => datRe(true)}
      onMouseLeave={() => datRe(false)}
      data-goi-y={`${m.tenVi}${m.thoiLuong && m.loai === 'video-stock' ? ` · ${Math.round(m.thoiLuong)} s` : ''}${m.yeuCauGhiNguon ? ' — tự ghi nguồn khi xuất' : ''}${m.loai === 'video-stock' ? ' — kéo lên timeline để làm B-roll' : ''}`}
      aria-label={m.tenVi}
    >
      {phatVideo
        ? <video src={urlKho(m.duongDan!)} autoPlay muted loop playsInline style={{ width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }} />
        : src ? <img src={urlKho(src)} alt="" loading="lazy" draggable={false} style={m.loai === 'video-stock' || m.loai === 'anh-stock' || m.loai === 'hdri' ? { objectFit: 'cover' } : undefined} /> : <span>{m.tenVi.slice(0, 2)}</span>}
      {laCoSan(m) && <NhanCoSan goc />}
    </button>
  );
}
