/**
 * Công cụ AI chạy trên máy (Python riêng của app, cài lười): trạng thái dùng chung + thẻ "cài lần đầu" có tiến độ.
 */
import { useEffect, useState } from 'react';
import { GOI_AI, type GoiAi, type TrangThaiCongCu, type ViecAi } from '../../shared/congCu';
import { coDe, DANH_SACH_MO_HINH, tongByte } from '../../shared/moHinh';
import { hoiTaiMoHinh, useMoHinh } from '../MoHinhAi';

let cuoi: TrangThaiCongCu | null = null;
const nghe = new Set<(t: TrangThaiCongCu) => void>();
let daNoi = false;

export function useCongCu(): TrangThaiCongCu | null {
  const [t, datT] = useState<TrangThaiCongCu | null>(cuoi);
  useEffect(() => {
    nghe.add(datT);
    if (!daNoi) {
      daNoi = true;
      window.ctlt.onCongCuDoi((x) => { cuoi = x; for (const f of nghe) f(x); });
    }
    void window.ctlt.congCu().then((x) => { cuoi = x; for (const f of nghe) f(x); });
    return () => { nghe.delete(datT); };
  }, []);
  return t;
}

/** Việc AI mới nhất khớp điều kiện (đang chạy trước). */
export function viecCua(t: TrangThaiCongCu | null, f: (v: ViecAi) => boolean): ViecAi | null {
  const ds = (t?.viec ?? []).filter(f);
  return ds.find((v) => v.giai === 'chay' || v.giai === 'cho') ?? ds[ds.length - 1] ?? null;
}

export function ThanhViec({ v }: { v: ViecAi }) {
  return (
    <div className="viec-ai">
      <div className="hang" style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
        <span>{v.ten}</span>
        <small className="so">{v.giai === 'loi' ? 'Lỗi' : v.giai === 'dung' ? 'Đã dừng' : v.giai === 'xong' ? 'Xong' : v.giai === 'cho' ? 'Đang chờ' : `${Math.round(v.phanTram)}%`}</small>
      </div>
      {(v.giai === 'chay' || v.giai === 'cho') && <div className="thanh-tien-do"><i style={{ width: `${Math.max(2, v.phanTram)}%` }} /></div>}
      {v.chiTiet && v.giai !== 'loi' && <small className="goi-y">{v.chiTiet}</small>}
      {v.loi && <small className="goi-y" style={{ color: 'var(--do)' }}>{v.loi}</small>}
    </div>
  );
}

/**
 * Gói chưa cài HOẶC model mặc định của gói chưa tải (trình quản lý model) ⇒ thẻ giải thích + nút Tải (mở hộp hỏi kèm
 * dung lượng, tải cả thư viện lẫn model). Đủ cả hai ⇒ `children`.
 */
export function CanGoi({ goi, children }: { goi: GoiAi; children: React.ReactNode }) {
  const t = useCongCu();
  const mh = useMoHinh();
  const [loi, datLoi] = useState<string | null>(null);
  const moHinh = DANH_SACH_MO_HINH.find((m) => m.goi === goi && m.macDinh);
  const ttMh = moHinh ? mh?.ds.find((x) => x.id === moHinh.id) : null;
  if (!t || (moHinh && !mh)) return <span className="goi-y">Đang kiểm tra công cụ AI…</span>;
  const thieuMh = !!moHinh && ttMh?.tinhTrang !== 'co';
  if (t.goi[goi] === 'xong' && !thieuMh) return <>{children}</>;
  const g = GOI_AI[goi];
  const v = viecCua(t, (x) => x.id === `cai-${goi}`);
  if (moHinh) {
    return (
      <div className="the-cai-ai">
        <b>{g.ten}</b>
        <span className="goi-y">{g.moTa} Chạy hoàn toàn trên máy, miễn phí. Lần đầu cần tải {t.goi[goi] === 'xong' ? '' : `thư viện Python (${g.dungLuong.replace(/ \+ .*$/, '')}) + `}model {moHinh.ten} ({coDe(tongByte(moHinh))}).</span>
        {t.goi[goi] === 'dang-cai' && v ? <ThanhViec v={v} /> : (
          <button className="nut chinh nho" disabled={ttMh?.tinhTrang === 'khong-ho-tro'} onClick={() => void hoiTaiMoHinh([moHinh.id])}>
            {ttMh?.tinhTrang === 'dang-tai' ? 'Đang tải…' : 'Tải công cụ'}
          </button>
        )}
        {ttMh?.tinhTrang === 'khong-ho-tro' && <small className="goi-y">{ttMh.chiTiet}</small>}
        {t.loiGoi[goi] && t.goi[goi] !== 'dang-cai' && <small className="goi-y" style={{ color: 'var(--do)' }}>{t.loiGoi[goi]}</small>}
      </div>
    );
  }
  return (
    <div className="the-cai-ai">
      <b>{g.ten}</b>
      <span className="goi-y">{g.moTa} Chạy hoàn toàn trên máy, miễn phí. Lần đầu cần tải {g.dungLuong} vào môi trường Python riêng của app.</span>
      {!t.python && <span className="goi-y" style={{ color: 'var(--vang, #f5b94f)' }}>{t.pythonLoi}</span>}
      {t.goi[goi] === 'dang-cai' && v ? <ThanhViec v={v} /> : (
        <button className="nut chinh nho" disabled={!t.python} onClick={async () => { const r = await window.ctlt.congCuCai(goi); datLoi(r.ok ? null : r.loi ?? 'Không cài được.'); }}>
          {t.goi[goi] === 'loi' ? 'Cài lại' : 'Cài công cụ'}
        </button>
      )}
      {(loi || t.loiGoi[goi]) && t.goi[goi] !== 'dang-cai' && <small className="goi-y" style={{ color: 'var(--do)' }}>{loi ?? t.loiGoi[goi]}</small>}
    </div>
  );
}
