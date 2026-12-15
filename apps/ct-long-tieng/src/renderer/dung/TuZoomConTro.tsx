/**
 * Tự zoom theo con trỏ (I6b) — giao diện:
 *  - `TuZoomConTro`: khối trong thẻ Khung (mức zoom + nút Áp / Bỏ), chỉ hiện khi mục có rãnh con trỏ (bản quay của app).
 *  - `GoiYTuZoom`: mở dự án từ một bản quay có `quay/con-tro.json` mà chưa zoom ⇒ gợi ý một lần "Tự zoom theo con trỏ".
 * Logic dùng chung với công cụ Trợ lý `tu_zoom_con_tro` (congCu/tuZoom.ts).
 */
import { useEffect, useState } from 'react';
import type { DuAn } from '../../shared/duAn';
import { ZOOM_MAC_DINH, ZOOM_MAX, ZOOM_MIN } from '../../shared/tuZoom';
import { apTuZoomConTro, luotZoomDung } from './congCu/tuZoom';
import type { ThucHien } from './TrinhDung';

function useCoConTro(mucId: string): boolean {
  const [co, datCo] = useState(false);
  useEffect(() => {
    let huy = false;
    void window.ctlt.docConTro(mucId).then((r) => { if (!huy) datCo(r.ok); }).catch(() => undefined);
    return () => { huy = true; };
  }, [mucId]);
  return co;
}

async function ap(mucId: string, thucHien: ThucHien, mucDo: number, baoToast: (m: string) => void): Promise<void> {
  const r = await apTuZoomConTro({ mucId, thucHien }, { mucDo }, `tu-zoom-${Date.now()}`);
  baoToast(r.loi ?? `Đã tự zoom ${r.ketQua!.soLuot} lượt theo con trỏ (⌘Z để bỏ).`);
}

export function TuZoomConTro({ mucId, duAn, thucHien, baoToast }: { mucId: string; duAn: DuAn; thucHien: ThucHien; baoToast: (m: string) => void }) {
  const co = useCoConTro(mucId);
  const [mucDo, datMucDo] = useState(ZOOM_MAC_DINH);
  const [dangLam, datDangLam] = useState(false);
  if (!co) return null;
  const luot = luotZoomDung(duAn);
  return (
    <>
      <h3>Tự zoom theo con trỏ</h3>
      <div className="khoi">
        <div className="thuoc-tinh" style={{ padding: 0 }}>
          <label>Mức zoom</label>
          <div className="hang">
            <input type="range" min={ZOOM_MIN * 10} max={ZOOM_MAX * 10} value={Math.round(mucDo * 10)} onChange={(e) => datMucDo(Number(e.target.value) / 10)} aria-label="Mức zoom" />
            <output>{mucDo.toFixed(1)}×</output>
          </div>
        </div>
        <div className="hang" style={{ gap: 6 }}>
          <button className="nut chinh" disabled={dangLam} onClick={() => { datDangLam(true); void ap(mucId, thucHien, mucDo, baoToast).finally(() => datDangLam(false)); }}>{luot.length ? 'Áp lại' : 'Tự zoom'}</button>
          {luot.length > 0 && <button className="nut" onClick={() => { const r = thucHien({ loai: 'xoaTuZoom' }); if (r.loi) baoToast(r.loi); }}>Bỏ zoom</button>}
        </div>
        <span className="goi-y">
          {luot.length ? `${luot.length} lượt zoom. ` : ''}Con trỏ dừng từ 1 giây trở lên thì zoom vào chỗ đó, chuyển chỗ gần thì lia theo, đi xa thì zoom ra. Không vẽ lại con trỏ.
        </span>
      </div>
    </>
  );
}

const KHOA_DA_GOI_Y = 'ctlt-goi-y-tu-zoom';

export function GoiYTuZoom({ mucId, duAn, thucHien, baoToast }: { mucId: string; duAn: DuAn; thucHien: ThucHien; baoToast: (m: string) => void }) {
  const co = useCoConTro(mucId);
  const [daDong, datDaDong] = useState(() => (localStorage.getItem(KHOA_DA_GOI_Y) ?? '').split(',').includes(mucId));
  if (!co || daDong || duAn.chuoi.some((c) => c.tuZoom)) return null;
  const dong = () => {
    const ds = (localStorage.getItem(KHOA_DA_GOI_Y) ?? '').split(',').filter(Boolean).slice(-200);
    localStorage.setItem(KHOA_DA_GOI_Y, [...ds, mucId].join(','));
    datDaDong(true);
  };
  return (
    <div className="toast hang" role="status" style={{ gap: 8, alignItems: 'center' }}>
      <span>Bản quay có rãnh con trỏ — tự zoom vào chỗ bạn thao tác?</span>
      <button className="nut chinh" onClick={() => { dong(); void ap(mucId, thucHien, ZOOM_MAC_DINH, baoToast); }}>Tự zoom theo con trỏ</button>
      <button className="nut" onClick={dong}>Để sau</button>
    </div>
  );
}
