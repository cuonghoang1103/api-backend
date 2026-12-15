/**
 * Cài đặt › Hàng đợi dựng đêm (G4): công tắc launchd (bật = nạp LaunchAgent, tắt = gỡ hẳn), giờ chạy, mẫu + preset,
 * "Chạy ngay", và lượt gần nhất. Thả video vào thư mục `vao`, sáng ra có bản nháp + báo cáo trong `ra/<ngày>/`.
 */
import { useCallback, useEffect, useState } from 'react';
import type { TrangThaiHangDemIpc } from '../shared/ipc';
import { MAU_DU_AN, type MaMauDuAn } from '../shared/mauDuAn';
import { PRESET_XUAT, type MaPreset } from '../shared/presetXuat';
import { CongTac } from './dung/BangCongCu';
import { Icon } from './Hinh';

const NHAN_NGAN: Record<MaPreset, string> = { tiktok: 'TikTok', reels: 'Reels', shorts: 'Shorts', youtube: 'YouTube', vuong: 'Vuông' };

export function BangHangDem({ baoToast }: { baoToast: (m: string) => void }) {
  const [t, datT] = useState<TrangThaiHangDemIpc | null>(null);
  const [dang, datDang] = useState(false);
  const nap = useCallback(async () => datT(await window.ctlt.hangDemTrangThai()), []);
  useEffect(() => {
    void nap();
    const h = window.setInterval(() => void nap(), 3000);
    return () => window.clearInterval(h);
  }, [nap]);
  if (!t) return null;
  const dat = async (o: Parameters<typeof window.ctlt.hangDemDat>[0], bao?: string) => {
    datDang(true);
    const r = await window.ctlt.hangDemDat(o);
    datDang(false);
    baoToast(r.ok ? (bao ?? 'Đã lưu.') : (r.loi ?? 'Không đổi được.'));
    void nap();
  };
  const c = t.cauHinh;
  const gio = `${String(c.gio).padStart(2, '0')}:${String(c.phut).padStart(2, '0')}`;
  return (
    <section className="nhom">
      <h2>Hàng đợi dựng đêm</h2>
      <div className="dong">
        <div className="mo-ta">
          <b>Dựng nháp mỗi đêm lúc {gio}</b>
          <small>Thả video vào thư mục "vao" — sáng ra có bản nháp + báo cáo ở "ra/&lt;ngày&gt;". Chạy nền ưu tiên thấp (launchd), không giành máy; tắt là gỡ hẳn khỏi launchd.</small>
        </div>
        <CongTac nhan="Bật hàng đợi dựng đêm" bat={t.bat} doi={(v) => { if (!dang) void dat({ bat: v }, v ? `Đã bật — chạy lúc ${gio} mỗi đêm.` : 'Đã tắt và gỡ khỏi launchd.'); }} />
      </div>
      <div className="dong">
        <div className="mo-ta"><b>Giờ chạy</b></div>
        <input className="o-nhap" type="time" style={{ width: 110, height: 30 }} value={gio} aria-label="Giờ chạy"
          onChange={(e) => { const [h, m] = e.target.value.split(':').map(Number); if (Number.isInteger(h) && Number.isInteger(m)) void dat({ cauHinh: { gio: h, phut: m } }); }} />
      </div>
      <div className="dong">
        <div className="mo-ta"><b>Mẫu và bản xuất</b><small>Mẫu áp cho mỗi video (rồi brand kit), sau đó xuất các preset đã chọn.</small></div>
        <select className="o-nhap" style={{ width: 190, height: 30 }} value={c.mau} aria-label="Mẫu dự án" onChange={(e) => void dat({ cauHinh: { mau: e.target.value as MaMauDuAn | 'theo-brand' } })}>
          <option value="theo-brand">Theo brand kit</option>
          {(Object.keys(MAU_DU_AN) as MaMauDuAn[]).map((k) => <option key={k} value={k}>{MAU_DU_AN[k].ten}</option>)}
        </select>
        <div className="phan-doan">
          {(Object.keys(PRESET_XUAT) as MaPreset[]).map((k) => (
            <button key={k} aria-pressed={c.preset.includes(k)} data-goi-y={PRESET_XUAT[k].ten} onClick={() => { const ds = c.preset.includes(k) ? c.preset.filter((x) => x !== k) : [...c.preset, k]; if (ds.length) void dat({ cauHinh: { preset: ds } }); }}>{NHAN_NGAN[k]}</button>
          ))}
        </div>
      </div>
      <div className="dong">
        <div className="mo-ta">
          <b>{t.dangChay ? 'Đang chạy' : `${t.soVideoCho} video đang chờ`}</b>
          <small className="chon-duoc">{t.dangChay ? t.tienDo || 'Đang chuẩn bị…' : t.lanCuoi ? `Lần cuối ${new Date(t.lanCuoi.luc).toLocaleString('vi-VN')}: ${t.lanCuoi.soVideo} video${t.lanCuoi.soLoi ? `, ${t.lanCuoi.soLoi} lỗi` : ''}. ${t.lanCuoi.ghiChu}` : 'Chưa chạy lần nào.'}</small>
        </div>
        <button className="nut nho" disabled={t.dangChay || dang} onClick={() => void window.ctlt.hangDemChayNgay().then((r) => { baoToast(r.ok ? (r.cach === 'launchd' ? 'Đã gọi tiến trình nền (launchd).' : 'Đang chạy trong app…') : (r.loi ?? 'Không chạy được.')); void nap(); })}>{Icon.phat(12)} Chạy ngay</button>
        <button className="nut trong nho" onClick={() => void window.ctlt.hangDemMo('vao')}>{Icon.thuMuc(15)} vao</button>
        <button className="nut trong nho" onClick={() => void window.ctlt.hangDemMo('ra')}>{Icon.thuMuc(15)} ra</button>
      </div>
    </section>
  );
}
