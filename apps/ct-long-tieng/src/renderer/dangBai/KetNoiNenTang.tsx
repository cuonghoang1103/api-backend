/**
 * Kết nối nền tảng (đợt N): dán Client ID / secret của app developer (vào Keychain, không bao giờ hiện lại), bấm
 * Kết nối ⇒ trình duyệt hệ thống mở trang đăng nhập CHÍNH THỨC — người dùng tự đăng nhập. Kèm hướng dẫn từng bước.
 */
import { useState } from 'react';
import type { NhomKetNoi, TrangThaiDangBai } from '../../shared/dangBaiIpc';
import { GHI_CHU_CUONG_THAI, HUONG_DAN } from './huongDan';

export function KetNoiNenTang({ t, baoToast, napLai }: { t: TrangThaiDangBai; baoToast: (m: string) => void; napLai: () => void }) {
  return (
    <section className="nhom">
      <h2>Kết nối nền tảng</h2>
      {(['google', 'meta', 'tiktok'] as NhomKetNoi[]).map((n) => <MotNenTang key={n} n={n} t={t} baoToast={baoToast} napLai={napLai} />)}
      <div className="dong" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
        <div className="mo-ta"><b>cuongthai.com</b><small>{t.cuongThai.ketNoi ? 'Đã kết nối (mã ctlt_ của app).' : 'Chưa có mã kết nối — dán mã ở màn hình kết nối của app.'}</small></div>
        {GHI_CHU_CUONG_THAI.map((g) => <small key={g} className="goi-y">{g}</small>)}
      </div>
    </section>
  );
}

function MotNenTang({ n, t, baoToast, napLai }: { n: NhomKetNoi; t: TrangThaiDangBai; baoToast: (m: string) => void; napLai: () => void }) {
  const hd = HUONG_DAN[n];
  const k = t.ketNoi[n];
  const [id, datId] = useState('');
  const [secret, datSecret] = useState('');
  const [cong, datCong] = useState(String(k.cong ?? 8765));
  const [mo, datMo] = useState(false);
  const [dang, datDang] = useState(false);
  const luu = async () => {
    const r = await window.ctlt.dangBai.datUngDung(n, { ...(id.trim() ? { clientId: id.trim() } : {}), ...(secret.trim() ? { clientSecret: secret.trim() } : {}), ...(hd.canCong ? { cong: Number(cong) } : {}) });
    datId(''); datSecret('');
    baoToast(r.ok ? 'Đã cất vào Keychain.' : (r.loi ?? 'Không lưu được.'));
    napLai();
  };
  return (
    <div className="dong" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }} data-ket-noi={n}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <div className="mo-ta" style={{ flex: 1 }}>
          <b>{hd.ten}</b>
          <small>{k.ketNoi ? `Đã kết nối: ${k.ten ?? ''}${k.phu ? ` · ${k.phu}` : ''}` : k.coUngDung ? 'Đã có app developer — bấm Kết nối.' : 'Chưa có app developer — xem hướng dẫn.'}{k.luuDuoc ? '' : ' (máy không có kho khoá: chỉ giữ tới khi tắt app)'}</small>
        </div>
        <button className="nut trong nho" onClick={() => datMo(!mo)}>{mo ? 'Ẩn hướng dẫn' : 'Hướng dẫn'}</button>
        {k.ketNoi
          ? <button className="nut trong nho" onClick={() => void window.ctlt.dangBai.ngat(n).then(() => { baoToast('Đã ngắt kết nối.'); napLai(); })}>Ngắt</button>
          : <button className="nut nho" disabled={!k.coUngDung || dang} onClick={() => { datDang(true); void window.ctlt.dangBai.ketNoi(n).then((r) => { datDang(false); baoToast(r.ok ? `Đã kết nối ${r.ten ?? ''}.` : (r.loi ?? 'Không kết nối được.')); napLai(); }); }}>{dang ? 'Đang chờ bạn đăng nhập…' : 'Kết nối'}</button>}
      </div>
      {mo && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <ol style={{ margin: 0, paddingLeft: 18 }}>{hd.buoc.map((b) => <li key={b} className="goi-y" style={{ marginBottom: 4 }}>{b}</li>)}</ol>
          <a href={hd.trang} target="_blank" rel="noreferrer">{hd.trang}</a>
          <b style={{ fontSize: 'var(--co-12)' }}>Giới hạn</b>
          <ul style={{ margin: 0, paddingLeft: 18 }}>{hd.gioiHan.map((g) => <li key={g} className="goi-y">{g}</li>)}</ul>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <input className="o-nhap" style={{ flex: 1, minWidth: 200 }} placeholder={k.coUngDung ? 'Client ID (đã có — dán để thay)' : 'Client ID'} value={id} onChange={(e) => datId(e.target.value)} aria-label="Client ID" autoComplete="off" />
            {hd.canSecret && <input className="o-nhap" style={{ flex: 1, minWidth: 200 }} type="password" placeholder="Client secret" value={secret} onChange={(e) => datSecret(e.target.value)} aria-label="Client secret" autoComplete="off" />}
            {hd.canCong && <input className="o-nhap" style={{ width: 90 }} placeholder="Cổng" value={cong} onChange={(e) => datCong(e.target.value)} aria-label="Cổng loopback" />}
            <button className="nut nho" disabled={!id.trim() && !secret.trim() && !hd.canCong} onClick={() => void luu()}>Lưu vào Keychain</button>
          </div>
          {hd.canCong && <small className="goi-y">Redirect URI cần khai: http://127.0.0.1:{cong}/callback</small>}
        </div>
      )}
    </div>
  );
}
