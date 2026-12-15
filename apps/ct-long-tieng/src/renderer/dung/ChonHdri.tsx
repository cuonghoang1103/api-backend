/**
 * Chọn ánh sáng môi trường HDRI (kho CT Studio, loại `hdri` — ảnh 360° Poly Haven 2k) cho lớp 3D: chữ 3D, logo 3D,
 * mô hình .glb. Gắn vào bảng thuộc tính 3D (Bang3d). Đổi đi qua `suaLop {baChieu: {hdri, hdriSang, hdriXoay}}` ⇒
 * một bước ⌘Z, cùng đường với Trợ lý (`dat_hdri`). Mục chưa có trên máy ⇒ tải từ nguồn miễn phí của kho trước.
 */
import { useMemo, useState } from 'react';
import type { BaChieu } from '../../shared/baChieu';
import type { MucKho } from '../../shared/kho';
import { dungDuoc } from '../../shared/khoLoi';
import { urlKho, useKho } from './KhoLuoi';

export function ChonHdri({ bc, doi }: { bc: BaChieu; doi: (x: Partial<BaChieu>, khoa?: string) => void }) {
  const { kho, lamMoi } = useKho();
  const [dangTai, datDangTai] = useState<string | null>(null);
  const [loi, datLoi] = useState<string | null>(null);
  const ds = useMemo(() => (kho?.muc ?? []).filter((m) => m.loai === 'hdri' && dungDuoc(m)), [kho]);
  if (!kho) return null;
  const chon = async (m: MucKho) => {
    datLoi(null);
    if (m.coTep === false) {
      datDangTai(m.id);
      const r = await window.ctlt.khoTai(m.id);
      datDangTai(null);
      if (!r.ok) { datLoi(r.loi ?? 'Không tải được HDRI.'); return; }
      lamMoi();
    }
    doi({ hdri: m.duongDan ?? undefined, hdriSang: bc.hdriSang ?? 1, hdriXoay: bc.hdriXoay ?? 0 });
  };
  const dangDung = ds.find((m) => m.duongDan === bc.hdri);
  return (
    <>
      <label>Ánh sáng HDRI</label>
      <div className="kho" style={{ minWidth: 0 }}>
        {!ds.length && <span className="goi-y">Kho trên máy chưa có HDRI (thư mục 3d/hdri của kho CT Studio).</span>}
        {ds.length > 0 && (
          <div className="luoi-kho" style={{ maxHeight: 112 }}>
            <button className="o-kho" aria-pressed={!bc.hdri} onClick={() => doi({ hdri: undefined })} data-goi-y="Phòng studio dựng sẵn (mặc định)" aria-label="Không dùng HDRI">
              <span>Mặc định</span>
            </button>
            {ds.map((m) => (
              <button
                key={m.id} className="o-kho" aria-pressed={bc.hdri === m.duongDan} disabled={dangTai === m.id}
                style={bc.hdri === m.duongDan ? { borderColor: 'var(--nhan)' } : undefined}
                onClick={() => void chon(m)} aria-label={m.tenVi}
                data-goi-y={`${m.tenVi}${m.coTep === false ? ' — chưa có trên máy, bấm để tải' : ''}`}
              >
                {m.xemTruoc?.anh ? <img src={urlKho(m.xemTruoc.anh)} alt="" loading="lazy" draggable={false} style={{ objectFit: 'cover' }} /> : <span>{m.ten.slice(0, 6)}</span>}
              </button>
            ))}
          </div>
        )}
        {dangTai && <span className="goi-y">Đang tải HDRI…</span>}
        {loi && <span className="goi-y" style={{ color: 'var(--vang)' }}>{loi}</span>}
        {dangDung && <span className="goi-y">{dangDung.tenVi}</span>}
      </div>
      {bc.hdri && (
        <>
          <label>Độ sáng HDRI</label>
          <div className="hang">
            <input type="range" min={0.1} max={3} step={0.05} value={bc.hdriSang ?? 1} onChange={(e) => doi({ hdriSang: Number(e.target.value) }, 'hds')} aria-label="Độ sáng HDRI" />
            <output>{Math.round((bc.hdriSang ?? 1) * 100)}%</output>
          </div>
          <label>Xoay HDRI</label>
          <div className="hang">
            <input type="range" min={-180} max={180} step={1} value={bc.hdriXoay ?? 0} onChange={(e) => doi({ hdriXoay: Number(e.target.value) }, 'hdx')} aria-label="Xoay HDRI" />
            <output>{Math.round(bc.hdriXoay ?? 0)}°</output>
          </div>
        </>
      )}
    </>
  );
}
