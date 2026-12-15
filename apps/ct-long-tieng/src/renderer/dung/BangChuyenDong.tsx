/**
 * Thuộc tính chuyển động của lớp: vào / ra dựng sẵn, khung hoá (keyframe) có đường cong, chữ động từng từ,
 * phát sáng / chữ khối 3D / nghiêng phối cảnh, đặt sau người. Mọi thay đổi là LỆNH (⌘Z được).
 */
import { HOA_TRON, TEN_MAT_NA, type DuAn, type HinhMatNa, type HoaTron, type Lop } from '../../shared/duAn';
import { TEN_CHU_DONG, TEN_EM, TEN_VAO, tachTu, type Em, type KieuChuDong, type KieuVao } from '../../shared/hoatHinh';
import { useState } from 'react';
import type { ThucHien } from './TrinhDung';

const BANG_MAU: Array<{ ten: string; mau: string[] }> = [
  { ten: 'Một màu', mau: [] },
  { ten: 'Hoàng hôn', mau: ['#ffd27a', '#ff8a5c', '#ffffff'] },
  { ten: 'Điện ảnh', mau: ['#f5e6c8', '#e9b872', '#ffffff'] },
  { ten: 'Neon', mau: ['#5ef2ff', '#ff5ec8', '#c6ff5e'] },
  { ten: 'Pastel', mau: ['#ffd1dc', '#c1e1ff', '#fff4b8'] },
];

export function ChuyenDongLop({ duAn, lop, t, thucHien, mucId }: { duAn: DuAn; lop: Lop; t: number; thucHien: ThucHien; mucId: string }) {
  const [bam, datBam] = useState<string | null>(null);
  /** Bám vật: Vision bám vật dưới điểm neo của lớp (từ giây bắt đầu) ⇒ keyframe vị trí, gộp một bước hoàn tác. */
  const bamVat = async () => {
    datBam('Đang bám vật…');
    const r = await window.ctlt.bamLop(mucId, duAn, lop.id);
    if (!r.ok || !r.khoa) { datBam(r.loi ?? 'Không bám được.'); return; }
    const gop = `bam-${lop.id}-${Date.now()}`;
    thucHien({ loai: 'xoaKhoa', id: lop.id }, gop);
    for (const k of r.khoa) thucHien({ loai: 'datKhoa', id: lop.id, t: k.t, thayDoi: { x: k.x, y: k.y, em: 'tuyen' } }, gop);
    datBam(`Đã bám: ${r.khoa.length} khoá, tới ${(r.khoa[r.khoa.length - 1].t - lop.batDau).toFixed(1)} giây của lớp.`);
  };
  const sua = (thayDoi: Record<string, unknown>, khoa: string | null = null) => thucHien({ loai: 'suaLop', id: lop.id, thayDoi }, khoa);
  const h = lop.hoatHinh ?? { vao: 'khong' as KieuVao, ra: 'khong' as KieuVao, daiVao: 0.5, daiRa: 0.5 };
  const r = t - lop.batDau;
  const khoa = lop.khoa ?? [];
  const khoaTai = khoa.find((k) => Math.abs(k.t - r) < 1 / 60);
  const trong = lop.batDau <= t && t <= lop.ketThuc;
  const cd = lop.loai === 'chu' ? lop.chuDong : undefined;

  const tuTheoNhip = () => {
    if (lop.loai !== 'chu') return;
    const soTu = tachTu(lop.noiDung).length;
    const moc = duAn.danhDau.filter((x) => x.loai !== 'tay' && x.t >= lop.batDau - 1e-3 && x.t < lop.ketThuc).map((x) => x.t - lop.batDau);
    if (!moc.length) return;
    sua({ chuDong: { ...(cd ?? { kieu: 'tung-tu', daiTu: 0.3, mauTu: [], nhoe: true }), tu: moc.slice(0, soTu) } });
  };

  return (
    <div className="nhom-tt" style={{ borderTop: '1px solid var(--vien-nhat)' }}>
      <h3>Chuyển động</h3>
      <div className="thuoc-tinh">
        <label>Vào</label>
        <div className="hang">
          <select className="o-nhap" value={h.vao} aria-label="Hiệu ứng vào" onChange={(e) => sua({ hoatHinh: { ...h, vao: e.target.value } })}>
            {(Object.keys(TEN_VAO) as KieuVao[]).map((k) => <option key={k} value={k}>{TEN_VAO[k]}</option>)}
          </select>
          {h.vao !== 'khong' && <input type="number" className="o-nhap so-nho" min={0.1} max={5} step={0.1} value={h.daiVao} aria-label="Thời gian vào (giây)" onChange={(e) => sua({ hoatHinh: { ...h, daiVao: Number(e.target.value) } }, `dv-${lop.id}`)} />}
        </div>
        <label>Ra</label>
        <div className="hang">
          <select className="o-nhap" value={h.ra} aria-label="Hiệu ứng ra" onChange={(e) => sua({ hoatHinh: { ...h, ra: e.target.value } })}>
            {(Object.keys(TEN_VAO) as KieuVao[]).map((k) => <option key={k} value={k}>{TEN_VAO[k]}</option>)}
          </select>
          {h.ra !== 'khong' && <input type="number" className="o-nhap so-nho" min={0.1} max={5} step={0.1} value={h.daiRa} aria-label="Thời gian ra (giây)" onChange={(e) => sua({ hoatHinh: { ...h, daiRa: Number(e.target.value) } }, `dr-${lop.id}`)} />}
        </div>

        <label>Khung hoá</label>
        <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
          <button className="nut nho" disabled={!trong} aria-pressed={!!khoaTai} onClick={() => (khoaTai ? thucHien({ loai: 'xoaKhoa', id: lop.id, t }) : thucHien({ loai: 'datKhoa', id: lop.id, t }))}>
            ◆ {khoaTai ? 'Bỏ khoá ở đây' : 'Thêm khoá ở đầu phát'}
          </button>
          {khoa.length > 0 && <button className="nut trong nho" onClick={() => thucHien({ loai: 'xoaKhoa', id: lop.id })}>Xoá hết ({khoa.length})</button>}
          <button className="nut nho" disabled={bam === 'Đang bám vật…'} onClick={() => void bamVat()} data-goi-y="Đặt lớp lên vật ở giây bắt đầu lớp rồi bấm — lớp sẽ đi theo vật">⌖ Bám theo vật</button>
        </div>
        {bam && <span className="goi-y rong">{bam}</span>}
        {khoaTai && (
          <>
            <label>Phóng</label>
            <div className="hang">
              <input type="range" min={0.1} max={4} step={0.01} value={khoaTai.tiLe ?? 1} aria-label="Phóng tại khoá" onChange={(e) => thucHien({ loai: 'datKhoa', id: lop.id, t, thayDoi: { tiLe: Number(e.target.value) } }, `kt-${lop.id}`)} />
              <output>{Math.round((khoaTai.tiLe ?? 1) * 100)}%</output>
            </div>
            <label>Xoay</label>
            <div className="hang">
              <input type="range" min={-360} max={360} step={1} value={khoaTai.xoay ?? 0} aria-label="Xoay tại khoá" onChange={(e) => thucHien({ loai: 'datKhoa', id: lop.id, t, thayDoi: { xoay: Number(e.target.value) } }, `kx-${lop.id}`)} />
              <output>{Math.round(khoaTai.xoay ?? 0)}°</output>
            </div>
            <label>Độ đục</label>
            <div className="hang">
              <input type="range" min={0} max={1} step={0.01} value={khoaTai.doMo ?? 1} aria-label="Độ đục tại khoá" onChange={(e) => thucHien({ loai: 'datKhoa', id: lop.id, t, thayDoi: { doMo: Number(e.target.value) } }, `km-${lop.id}`)} />
              <output>{Math.round((khoaTai.doMo ?? 1) * 100)}%</output>
            </div>
            <label>Đường cong</label>
            <select className="o-nhap" value={khoaTai.em} aria-label="Đường cong tới khoá sau" onChange={(e) => thucHien({ loai: 'datKhoa', id: lop.id, t, thayDoi: { em: e.target.value as Em } })}>
              {(Object.keys(TEN_EM) as Em[]).map((k) => <option key={k} value={k}>{TEN_EM[k]}</option>)}
            </select>
          </>
        )}
        {khoa.length > 0 && <span className="rong goi-y">Có khoá: kéo lớp trên khung xem = đặt khoá tại đầu phát. Mốc khoá hiện là ◆ trên khối lớp ở timeline.</span>}

        <label>Sau người</label>
        <div className="hang" style={{ gap: 6 }}>
          <input type="checkbox" checked={!!lop.sauNguoi} aria-label="Đặt lớp sau người" onChange={(e) => sua({ sauNguoi: e.target.checked })} />
          <span className="goi-y">Chữ nằm sau người trong video (tách người trên máy khi xuất).</span>
        </div>

        <label>Hoà trộn</label>
        <select className="o-nhap" value={lop.hoaTron ?? ''} aria-label="Chế độ hoà trộn" onChange={(e) => sua({ hoaTron: (e.target.value || null) as HoaTron | null })}>
          <option value="">Thường</option>
          {(Object.keys(HOA_TRON) as HoaTron[]).map((k) => <option key={k} value={k}>{HOA_TRON[k].ten}</option>)}
        </select>
        <label>Mặt nạ</label>
        <div className="hang" style={{ gap: 6 }}>
          <select className="o-nhap" value={lop.matNa?.hinh ?? ''} aria-label="Hình mặt nạ" onChange={(e) => sua({ matNa: e.target.value ? { hinh: e.target.value as HinhMatNa, mem: lop.matNa?.mem ?? 0.3, dao: lop.matNa?.dao ?? false, co: lop.matNa?.co ?? 1 } : null })}>
            <option value="">Không</option>
            {(Object.keys(TEN_MAT_NA) as HinhMatNa[]).map((k) => <option key={k} value={k}>{TEN_MAT_NA[k]}</option>)}
          </select>
          {lop.matNa && <label className="hang" style={{ gap: 4 }}><input type="checkbox" checked={lop.matNa.dao} aria-label="Đảo mặt nạ" onChange={(e) => sua({ matNa: { dao: e.target.checked } })} />Đảo</label>}
        </div>
        {lop.matNa && (
          <>
            <label>Mềm viền</label>
            <div className="hang">
              <input type="range" min={0} max={1} step={0.01} value={lop.matNa.mem} aria-label="Mềm viền mặt nạ" onChange={(e) => sua({ matNa: { mem: Number(e.target.value) } }, `mnm-${lop.id}`)} />
              <output>{Math.round(lop.matNa.mem * 100)}%</output>
            </div>
            <label>Cỡ mặt nạ</label>
            <div className="hang">
              <input type="range" min={0.1} max={2} step={0.01} value={lop.matNa.co} aria-label="Cỡ mặt nạ" onChange={(e) => sua({ matNa: { co: Number(e.target.value) } }, `mnc-${lop.id}`)} />
              <output>{Math.round(lop.matNa.co * 100)}%</output>
            </div>
          </>
        )}
      </div>

      {lop.loai === 'chu' && (
        <>
          <h3>Chữ động</h3>
          <div className="thuoc-tinh">
            <label>Kiểu</label>
            <select className="o-nhap" value={cd?.kieu ?? ''} aria-label="Kiểu chữ động" onChange={(e) => sua({ chuDong: e.target.value ? { ...(cd ?? { tu: [], daiTu: 0.35, mauTu: [], nhoe: true }), kieu: e.target.value as KieuChuDong } : null })}>
              <option value="">Tắt</option>
              {(Object.keys(TEN_CHU_DONG) as KieuChuDong[]).map((k) => <option key={k} value={k}>{TEN_CHU_DONG[k]}</option>)}
            </select>
            {cd && (
              <>
                <label>Mỗi từ</label>
                <div className="hang">
                  <input type="range" min={0.05} max={1.5} step={0.05} value={cd.daiTu} aria-label="Thời gian hiện mỗi từ" onChange={(e) => sua({ chuDong: { daiTu: Number(e.target.value) } }, `cdt-${lop.id}`)} />
                  <output>{cd.daiTu.toFixed(2).replace('.', ',')} s</output>
                </div>
                <label>Nhoè vào</label>
                <div className="hang"><input type="checkbox" checked={cd.nhoe} aria-label="Từ nhoè rồi nét" onChange={(e) => sua({ chuDong: { nhoe: e.target.checked } })} /></div>
                <label>Màu từng từ</label>
                <div className="hang" style={{ gap: 4, flexWrap: 'wrap' }}>
                  {BANG_MAU.map((b) => (
                    <button key={b.ten} className="nut trong nho" aria-pressed={JSON.stringify(b.mau) === JSON.stringify(cd.mauTu)} onClick={() => sua({ chuDong: { mauTu: b.mau } })}>
                      {b.mau.length ? b.mau.map((m) => <span key={m} style={{ display: 'inline-block', width: 9, height: 9, borderRadius: 9, background: m, marginRight: 2 }} />) : null}{b.ten}
                    </button>
                  ))}
                </div>
                <label>Nhịp từ</label>
                <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
                  <button className="nut nho" disabled={!duAn.danhDau.some((x) => x.loai !== 'tay')} onClick={tuTheoNhip}>Theo nhịp nhạc</button>
                  <button className="nut trong nho" disabled={!cd.tu.length} onClick={() => sua({ chuDong: { tu: [] } })}>Rải đều</button>
                </div>
              </>
            )}
            <label>Phát sáng</label>
            <div className="hang">
              <input type="range" min={0} max={1} step={0.05} value={lop.phatSang ?? 0} aria-label="Phát sáng" onChange={(e) => sua({ phatSang: Number(e.target.value) }, `ps-${lop.id}`)} />
              <output>{Math.round((lop.phatSang ?? 0) * 100)}%</output>
            </div>
            <label>Chữ khối 3D</label>
            <div className="hang">
              <input type="range" min={0} max={1} step={0.05} value={lop.khoi3d ?? 0} aria-label="Chữ khối 3D" onChange={(e) => sua({ khoi3d: Number(e.target.value) }, `k3-${lop.id}`)} />
              <output>{Math.round((lop.khoi3d ?? 0) * 100)}%</output>
            </div>
            <label>Nghiêng 3D</label>
            <div className="hang">
              <input type="range" min={-1} max={1} step={0.05} value={lop.phoiCanh ?? 0} aria-label="Nghiêng phối cảnh" onChange={(e) => sua({ phoiCanh: Number(e.target.value) }, `pc-${lop.id}`)} onDoubleClick={() => sua({ phoiCanh: 0 })} />
              <output>{Math.round((lop.phoiCanh ?? 0) * 100)}</output>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
