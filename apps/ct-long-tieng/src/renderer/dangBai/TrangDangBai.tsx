/**
 * Trang LỊCH ĐĂNG (đợt N): hàng đợi đăng bài, AI viết nháp, xếp lịch, DUYỆT (màn hình hiện đủ video, tiêu đề, mô tả,
 * hashtag, ảnh bìa, giờ đăng, nền tảng cho TỪNG bài), tự đăng ngay, theo dõi trạng thái + link, kết nối nền tảng.
 * Không có nút nào cho agent: duyệt / đăng ngay là cú bấm thật của người (main kiểm sự kiện chuột/phím).
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  GHI_CHU_GIO_VANG, GIO_VANG, NEN_TANG, TEN_NEN_TANG, TEN_TRANG_THAI, chonChienLuoc, chuThich, trangThaiBai,
  type BaiDang, type NenTang, type TrangThaiDang,
} from '../../shared/dangBai';
import type { AnhBiaChon, BanXuatChon, TrangThaiDangBai } from '../../shared/dangBaiIpc';
import { Icon } from '../Hinh';
import { KetNoiNenTang } from './KetNoiNenTang';

const CHIP: Record<TrangThaiDang, string> = { 'cho-duyet': 'cho', 'da-duyet': 'chay', 'da-len-lich': 'chay', 'dang-dang': 'chay', 'da-dang': 'xong', loi: 'loi' };
const gio = (t: number | null) => (t === null ? 'Chưa xếp giờ' : new Date(t).toLocaleString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }));
const choInput = (t: number | null) => { if (t === null) return ''; const d = new Date(t); const p = (n: number) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };

function chienLuocChu(nt: NenTang, b: BaiDang): string {
  if (b.gioDang === null) return '';
  const c = chonChienLuoc(nt, b.gioDang, Date.now());
  if (c === 'lich-nen-tang') return nt === 'youtube' ? 'YouTube tự công khai đúng giờ (Mac tắt cũng được)' : 'Facebook tự đăng đúng giờ (Mac tắt cũng được)';
  if (c === 'dang-ngay') return 'Đăng ngay khi duyệt';
  return `CẦN MAC BẬT lúc ${gio(b.gioDang)}${nt === 'tiktok' ? ' — video vào hộp nháp TikTok, bạn bấm đăng trên điện thoại' : ''}`;
}

export function TrangDangBai({ baoToast }: { baoToast: (m: string) => void }) {
  const [t, datT] = useState<TrangThaiDangBai | null>(null);
  const [chon, datChon] = useState<Set<string>>(new Set());
  const [sua, datSua] = useState<string | null>(null);
  const [duyet, datDuyet] = useState<{ ids: string[]; ngay: boolean } | null>(null);
  const [thuVien, datThuVien] = useState<BanXuatChon[] | null>(null);
  const [dang, datDang] = useState<string | null>(null);
  const [gioLich, datGioLich] = useState('19:30');
  const [cachNgay, datCachNgay] = useState(1);
  const [keo, datKeo] = useState(false);
  const nap = useCallback(async () => datT(await window.ctlt.dangBai.ds()), []);
  useEffect(() => { void nap(); const bo = window.ctlt.dangBai.onDoi(() => void nap()); const h = window.setInterval(() => void nap(), 5000); return () => { bo(); window.clearInterval(h); }; }, [nap]);
  const ds = t?.bai ?? [];
  const dsChon = useMemo(() => ds.filter((b) => chon.has(b.id)).map((b) => b.id), [ds, chon]);
  if (!t) return null;

  const lam = async (nhan: string, f: () => Promise<{ ok: boolean; loi?: string }>, bao?: string) => {
    datDang(nhan);
    try { const r = await f(); baoToast(r.ok ? (bao ?? 'Xong.') : (r.loi ?? 'Không làm được.')); } finally { datDang(null); void nap(); }
  };
  const doiChon = (id: string) => datChon((c) => { const n = new Set(c); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const model = (() => { try { return localStorage.getItem('ctlt-tro-ly-model') || 'haiku'; } catch { return 'haiku'; } })();

  return (
    <div className="cd" onDragOver={(e) => { e.preventDefault(); datKeo(true); }} onDragLeave={() => datKeo(false)}
      onDrop={(e) => { e.preventDefault(); datKeo(false); const f = e.dataTransfer.files; if (f.length) void lam('Đang thêm…', async () => { const r = await window.ctlt.dangBai.themTep(f); return { ...r, loi: r.loi }; }, 'Đã thêm vào hàng đợi.'); }}>
      <div className="cd-noi" style={{ maxWidth: 980 }}>
        <h1>Lịch đăng bài</h1>
        <p className="goi-y" style={{ margin: '-10px 0 0' }}>Không bài nào lên mạng khi bạn CHƯA bấm Duyệt. Sửa sau khi duyệt ⇒ bài về "Chờ duyệt". Agent chỉ chuẩn bị nháp.</p>
        {keo && <div className="loi-thanh">Thả bản xuất (.mp4) hoặc cả thư mục của mục thư viện vào đây.</div>}

        <section className="nhom">
          <h2>Hàng đợi ({ds.length})</h2>
          <div className="dong" style={{ flexWrap: 'wrap', gap: 8 }}>
            <button className="nut nho" onClick={() => void window.ctlt.dangBai.dsThuVien().then(datThuVien)}>{Icon.them(12)} Chọn từ thư viện</button>
            <span className="goi-y">hoặc kéo thả video đã xuất / cả thư mục vào trang này</span>
            <span className="gian" />
            <button className="nut trong nho" disabled={!ds.length} onClick={() => datChon(chon.size === ds.length ? new Set() : new Set(ds.map((b) => b.id)))}>{chon.size === ds.length && ds.length ? 'Bỏ chọn' : 'Chọn hết'}</button>
          </div>
          <div className="dong" style={{ flexWrap: 'wrap', gap: 8 }}>
            <div className="mo-ta"><b>{dsChon.length} bài đã chọn</b><small>AI viết nháp riêng từng nền tảng (giọng thương hiệu, xưng mình) ⇒ xếp lịch ⇒ duyệt.</small></div>
            <button className="nut nho" disabled={!dsChon.length || !!dang} onClick={() => void lam(`AI đang viết nháp (${model})…`, () => window.ctlt.dangBai.vietAi(dsChon, model), 'AI đã viết nháp — xem lại rồi duyệt.')}>{Icon.ai(12)} AI viết nháp</button>
            <input className="o-nhap" type="time" value={gioLich} style={{ width: 100, height: 30 }} aria-label="Giờ đăng mỗi ngày" onChange={(e) => datGioLich(e.target.value)} />
            <select className="o-nhap" value={cachNgay} style={{ width: 130, height: 30 }} aria-label="Nhịp đăng" onChange={(e) => datCachNgay(Number(e.target.value))}>
              <option value={1}>mỗi ngày 1 bài</option><option value={2}>2 ngày 1 bài</option><option value={7}>mỗi tuần 1 bài</option>
            </select>
            <button className="nut nho" disabled={!dsChon.length || !!dang} onClick={() => { const [h, m] = gioLich.split(':').map(Number); void lam('Đang xếp lịch…', () => window.ctlt.dangBai.xepLich(dsChon, { gio: h, phut: m, cachNgay }), 'Đã xếp lịch — bài về Chờ duyệt.'); }}>{Icon.moc(12)} Xếp lịch</button>
            <button className="nut xuat nho" disabled={!dsChon.length || !!dang} onClick={() => datDuyet({ ids: dsChon, ngay: false })}>Duyệt {dsChon.length || ''} bài…</button>
          </div>
          <div className="dong"><small className="goi-y">Giờ vàng: {NEN_TANG.filter((nt) => nt !== 'cuongthai').map((nt) => `${TEN_NEN_TANG[nt]} ${GIO_VANG[nt].gio.join(' · ')}`).join(' — ')}. {GHI_CHU_GIO_VANG}</small></div>
          {dang && <div className="dong"><span className="goi-y">{dang}</span></div>}
          {!ds.length && <div className="dong"><span className="goi-y">Chưa có bài. Chọn bản xuất từ thư viện, kéo thả, hoặc nhờ Trợ lý: "đưa 5 video Docker mới xuất vào hàng đăng".</span></div>}
          {ds.map((b) => (
            <TheBai key={b.id} b={b} url={t.url[b.id]} chon={chon.has(b.id)} doiChon={() => doiChon(b.id)} moSua={() => datSua(sua === b.id ? null : b.id)} dangSua={sua === b.id}
              baoToast={baoToast} napLai={() => void nap()} dangNgay={() => datDuyet({ ids: [b.id], ngay: true })} />
          ))}
        </section>

        {t.canMayBat.length > 0 && (
          <section className="nhom">
            <h2>Cần Mac bật</h2>
            {t.canMayBat.slice(0, 8).map((x) => <div className="dong" key={`${x.id}-${x.nt}`}><span>{TEN_NEN_TANG[x.nt]} — {gio(x.gio)} ({ds.find((b) => b.id === x.id)?.tenHienThi})</span></div>)}
            <div className="dong">
              <div className="mo-ta"><b>Đăng bù khi Mac mở lại</b><small>Cài một LaunchAgent (launchd, ưu tiên thấp) chạy mỗi 10 phút và lúc đăng nhập: bài đã duyệt mà quá giờ (Mac ngủ / tắt) được đăng ngay khi máy thức. Tắt = gỡ hẳn. {t.launchd.bat ? t.launchd.plist : ''}</small></div>
              <button role="switch" aria-checked={t.launchd.bat} aria-label="Đăng bù khi Mac mở lại" className="cong-tac" disabled={!t.launchd.hoTro} onClick={() => void lam('…', () => window.ctlt.dangBai.launchd(!t.launchd.bat), t.launchd.bat ? 'Đã gỡ launchd.' : 'Đã cài launchd đăng bù.')} />
            </div>
          </section>
        )}

        <section className="nhom">
          <h2>Bảo vệ bước duyệt</h2>
          <div className="dong">
            <div className="mo-ta"><b>Hộp thoại xác nhận của hệ thống</b><small>Bấm Duyệt / Đăng ngay ⇒ macOS hiện hộp thoại liệt kê số bài, giờ, nền tảng; mặc định là Huỷ. Script hay công cụ gỡ lỗi không bấm được hộp thoại này. Luôn bật.</small></div>
          </div>
          <div className="dong">
            <div className="mo-ta"><b>Thêm Touch ID khi duyệt</b><small>{t.touchId.coDuoc ? 'Sau hộp thoại, hỏi thêm vân tay.' : 'Máy này không có Touch ID — bỏ qua.'}</small></div>
            <button role="switch" aria-checked={t.touchId.bat} aria-label="Touch ID khi duyệt" className="cong-tac" disabled={!t.touchId.coDuoc} onClick={() => void lam('…', () => window.ctlt.dangBai.datTouchId(!t.touchId.bat), t.touchId.bat ? 'Đã tắt Touch ID khi duyệt.' : 'Đã bật Touch ID khi duyệt.')} />
          </div>
        </section>

        <KetNoiNenTang t={t} baoToast={baoToast} napLai={() => void nap()} />
      </div>
      {thuVien && <HopThuVien ds={thuVien} dong={() => datThuVien(null)} them={(x) => void lam('Đang thêm…', () => window.ctlt.dangBai.themBanXuat(x), `Đã thêm ${x.length} bản xuất.`).then(() => datThuVien(null))} />}
      {duyet && <HopDuyet ids={duyet.ids} ngay={duyet.ngay} t={t} dong={() => { datDuyet(null); void nap(); }} baoToast={baoToast} />}
    </div>
  );
}

function TheBai({ b, url, chon, doiChon, moSua, dangSua, baoToast, napLai, dangNgay }: { b: BaiDang; url: string; chon: boolean; doiChon: () => void; moSua: () => void; dangSua: boolean; baoToast: (m: string) => void; napLai: () => void; dangNgay: () => void }) {
  const tt = trangThaiBai(b);
  return (
    <div className="dong" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }} data-bai={b.id}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <input type="checkbox" checked={chon} onChange={doiChon} aria-label={`Chọn ${b.tenHienThi}`} />
        <video src={url} preload="metadata" muted style={{ width: 96, height: 54, objectFit: 'cover', borderRadius: 'var(--bo-1)', background: 'var(--nen-sau)' }} />
        <div className="mo-ta" style={{ flex: 1 }}>
          <b>{b.tenHienThi}</b>
          <small>{gio(b.gioDang)} · {b.cheDo === 'ngay' ? 'Tự đăng ngay' : 'AI đăng theo lịch'}{b.thoiLuong ? ` · ${Math.round(b.thoiLuong)} s` : ''}{b.rong && b.cao ? ` · ${b.rong}×${b.cao}` : ''}</small>
        </div>
        <span className={`chip ${CHIP[tt]}`}>{TEN_TRANG_THAI[tt]}</span>
        <button className="nut trong nho" onClick={moSua}>{dangSua ? 'Đóng' : 'Sửa'}</button>
        {NEN_TANG.some((nt) => b.nenTang[nt].bat && ['cho-duyet', 'da-duyet', 'loi'].includes(b.nenTang[nt].trangThai)) && <button className="nut nho" onClick={dangNgay} data-goi-y="Xem đủ nội dung rồi xác nhận — cú bấm xác nhận chính là bước duyệt">Tự đăng ngay…</button>}
        <button className="nut trong nho vuong" aria-label="Xoá khỏi hàng" onClick={() => void window.ctlt.dangBai.xoa(b.id).then((r) => { if (!r.ok) baoToast(r.loi ?? 'Không xoá được.'); napLai(); })}>{Icon.xoa(13)}</button>
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', paddingLeft: 26 }}>
        {NEN_TANG.filter((nt) => b.nenTang[nt].bat).map((nt) => {
          const p = b.nenTang[nt];
          return (
            <span key={nt} className={`chip ${CHIP[p.trangThai]}`} data-goi-y={p.loi ?? p.ghiChu ?? chienLuocChu(nt, b)} data-nt={nt} data-tt={p.trangThai}>
              {TEN_NEN_TANG[nt]}: {p.trangThai === 'dang-dang' && p.tienDo !== undefined ? `${Math.round(p.tienDo * 100)} %` : nt === 'tiktok' && p.trangThai === 'da-dang' ? 'đã vào hộp nháp' : TEN_TRANG_THAI[p.trangThai]}
              {p.link && <> · <a href={p.link} target="_blank" rel="noreferrer">link</a></>}
              {p.trangThai === 'loi' && <> · <button className="nut trong nho" style={{ height: 18, padding: '0 4px' }} onClick={() => void window.ctlt.dangBai.thuLai(b.id, nt).then((r) => { baoToast(r.ok ? 'Đang thử lại…' : (r.loi ?? 'Không thử lại được.')); napLai(); })}>Thử lại</button></>}
            </span>
          );
        })}
      </div>
      {NEN_TANG.some((nt) => b.nenTang[nt].loi) && <div className="loi-thanh" style={{ marginLeft: 26 }}>{NEN_TANG.filter((nt) => b.nenTang[nt].loi).map((nt) => `${TEN_NEN_TANG[nt]}: ${b.nenTang[nt].loi}`).join(' · ')}</div>}
      {b.canhBao.length > 0 && <div className="goi-y" style={{ paddingLeft: 26 }}>Giọng thương hiệu: {b.canhBao.join(' · ')}</div>}
      {dangSua && <SuaBai b={b} baoToast={baoToast} napLai={napLai} />}
    </div>
  );
}

function SuaBai({ b, baoToast, napLai }: { b: BaiDang; baoToast: (m: string) => void; napLai: () => void }) {
  const [nt, datNt] = useState<NenTang>('youtube');
  const [anh, datAnh] = useState<AnhBiaChon[]>([]);
  const p = b.nenTang[nt];
  const [nd, datNd] = useState(p.noiDung);
  useEffect(() => { datNd(b.nenTang[nt].noiDung); }, [b, nt]);
  useEffect(() => { void window.ctlt.dangBai.dsAnh(b.id).then(datAnh); }, [b.id]);
  const luu = async (td: Parameters<typeof window.ctlt.dangBai.sua>[1]) => {
    const r = await window.ctlt.dangBai.sua(b.id, td);
    baoToast(r.ok ? (r.veChoDuyet ? 'Đã lưu — bài về Chờ duyệt.' : 'Đã lưu.') : (r.loi ?? 'Không lưu được.'));
    napLai();
  };
  return (
    <div style={{ paddingLeft: 26, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <span className="goi-y">Giờ đăng</span>
        <input className="o-nhap" type="datetime-local" style={{ width: 210, height: 30 }} value={choInput(b.gioDang)} aria-label="Giờ đăng" onChange={(e) => { const v = Date.parse(e.target.value); if (Number.isFinite(v)) void luu({ gioDang: v }); }} />
        <div className="phan-doan">
          <button aria-pressed={b.cheDo === 'lich'} onClick={() => void luu({ cheDo: 'lich' })}>AI đăng theo lịch</button>
          <button aria-pressed={b.cheDo === 'ngay'} onClick={() => void luu({ cheDo: 'ngay' })}>Tự đăng ngay</button>
        </div>
      </div>
      <div className="phan-doan">
        {NEN_TANG.map((x) => <button key={x} aria-pressed={nt === x} onClick={() => datNt(x)}>{TEN_NEN_TANG[x]}{b.nenTang[x].bat ? '' : ' (tắt)'}</button>)}
      </div>
      <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}><input type="checkbox" checked={p.bat} onChange={(e) => void luu({ nenTang: { [nt]: { bat: e.target.checked } } })} /> Đăng lên {TEN_NEN_TANG[nt]}</label>
      {(nt === 'youtube' || nt === 'facebook' || nt === 'cuongthai') && <input className="o-nhap" placeholder="Tiêu đề" value={nd.tieuDe} maxLength={nt === 'youtube' ? 100 : 150} onChange={(e) => datNd({ ...nd, tieuDe: e.target.value })} aria-label="Tiêu đề" />}
      <textarea className="o-nhap" rows={4} placeholder={nt === 'youtube' ? 'Mô tả' : 'Chú thích'} value={nd.moTa} onChange={(e) => datNd({ ...nd, moTa: e.target.value })} aria-label="Mô tả" style={{ height: 'auto', padding: 8 }} />
      <input className="o-nhap" placeholder="#hashtag cách nhau bằng dấu cách" value={nd.hashtag.join(' ')} onChange={(e) => datNd({ ...nd, hashtag: e.target.value.split(/\s+/).filter(Boolean) })} aria-label="Hashtag" />
      <small className="goi-y">{chuThich(nt, nd).length} ký tự sẽ gửi{nt === 'tiktok' ? ' — TikTok hộp nháp: chú thích này để bạn dán khi bấm đăng trên điện thoại.' : ''}</small>
      {anh.length > 0 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {anh.map((a) => (
            <button key={a.ma} className="nut trong" style={{ padding: 2, height: 'auto', outline: nd.anhBia === a.ma ? '2px solid var(--nhan)' : undefined }} onClick={() => datNd({ ...nd, anhBia: a.ma })} data-goi-y={a.nhan}>
              <img src={a.url} alt={a.nhan} style={{ height: 54, aspectRatio: a.doc ? '9 / 16' : '16 / 9', objectFit: 'cover', borderRadius: 'var(--bo-1)' }} />
            </button>
          ))}
        </div>
      )}
      <div><button className="nut nho" onClick={() => void luu({ nenTang: { [nt]: { noiDung: nd } } })}>Lưu {TEN_NEN_TANG[nt]}</button></div>
    </div>
  );
}

function HopThuVien({ ds, dong, them }: { ds: BanXuatChon[]; dong: () => void; them: (x: Array<{ mucId: string; tep: string }>) => void }) {
  const [chon, datChon] = useState<Set<string>>(new Set());
  const k = (x: BanXuatChon) => `${x.mucId}/${x.tep}`;
  return (
    <div className="nen-hop" onMouseDown={(e) => { if (e.target === e.currentTarget) dong(); }}>
      <div className="hop" style={{ width: 'min(720px, calc(100vw - 40px))' }} role="dialog" aria-label="Chọn bản xuất">
        <div className="bang-dau"><h2>Chọn video đã xuất</h2><span className="gian" /><button className="nut trong nho vuong" aria-label="Đóng" onClick={dong}>{Icon.dong(14)}</button></div>
        <div className="ds-tu-dung">
          {!ds.length && <span className="goi-y">Thư viện chưa có bản xuất nào — xuất video trong trình dựng trước.</span>}
          {ds.map((x) => (
            <label key={k(x)} style={{ display: 'flex', gap: 8, alignItems: 'center', opacity: x.daTrongHang ? 0.5 : 1 }}>
              <input type="checkbox" disabled={x.daTrongHang} checked={chon.has(k(x))} onChange={() => datChon((c) => { const n = new Set(c); if (n.has(k(x))) n.delete(k(x)); else n.add(k(x)); return n; })} />
              <span style={{ flex: 1 }}>{x.tieuDe} — <small className="goi-y">{x.tep}</small></span>
              <small className="goi-y">{x.daTrongHang ? 'đã trong hàng' : new Date(x.luc).toLocaleDateString('vi-VN')}</small>
            </label>
          ))}
        </div>
        <div className="chan-hop">
          <button className="nut trong" onClick={() => datChon(new Set(ds.filter((x) => !x.daTrongHang).map(k)))}>Chọn hết</button>
          <button className="nut xuat" disabled={!chon.size} onClick={() => them(ds.filter((x) => chon.has(k(x))).map((x) => ({ mucId: x.mucId, tep: x.tep })))}>Thêm {chon.size} bản</button>
        </div>
      </div>
    </div>
  );
}

/**
 * MÀN DUYỆT: mở phiếu (main ghi băm nội dung đang hiện), hiện ĐỦ từng bài: video xem được, từng nền tảng (tiêu đề, mô
 * tả, hashtag, ảnh bìa), giờ đăng, cách đăng. Nút Duyệt / Đăng ngay chỉ có hiệu lực với cú bấm thật.
 */
function HopDuyet({ ids, ngay, t, dong, baoToast }: { ids: string[]; ngay: boolean; t: TrangThaiDangBai; dong: () => void; baoToast: (m: string) => void }) {
  const [phieu, datPhieu] = useState<string | null>(null);
  const [anh, datAnh] = useState<Record<string, AnhBiaChon[]>>({});
  const [loi, datLoi] = useState<string[]>([]);
  const [dang, datDang] = useState(false);
  const ds = t.bai.filter((b) => ids.includes(b.id));
  useEffect(() => {
    void window.ctlt.dangBai.moPhieu(ids).then((p) => datPhieu(p.ma));
    void Promise.all(ids.map(async (id) => [id, await window.ctlt.dangBai.dsAnh(id)] as const)).then((x) => datAnh(Object.fromEntries(x)));
  }, [ids]);
  const xacNhan = async () => {
    if (!phieu) return;
    datDang(true);
    if (ngay) {
      const r = await window.ctlt.dangBai.dangNgay(phieu, ids[0]);
      datDang(false);
      if (r.ok) { baoToast('Đang đăng ngay…'); dong(); } else datLoi([r.loi ?? 'Không đăng được.']);
      return;
    }
    const r = await window.ctlt.dangBai.duyet(phieu, ids);
    datDang(false);
    if (!r.ok) { datLoi([r.loi ?? 'Không duyệt được.']); return; }
    if (r.tuChoi?.length) datLoi(r.tuChoi.map((x) => `${t.bai.find((b) => b.id === x.id)?.tenHienThi ?? x.id}: ${x.loi}`));
    baoToast(`Đã duyệt ${r.daDuyet?.length ?? 0} bài.`);
    if (!r.tuChoi?.length) dong();
  };
  return (
    <div className="nen-hop" onMouseDown={(e) => { if (e.target === e.currentTarget && !dang) dong(); }}>
      <div className="hop" style={{ width: 'min(900px, calc(100vw - 40px))' }} role="dialog" aria-label={ngay ? 'Tự đăng ngay' : 'Duyệt bài'}>
        <div className="bang-dau"><h2>{ngay ? 'Tự đăng ngay — xem lại lần cuối' : `Duyệt ${ds.length} bài`}</h2><span className="gian" /><button className="nut trong nho vuong" aria-label="Đóng" disabled={dang} onClick={dong}>{Icon.dong(14)}</button></div>
        <div className="ds-tu-dung" style={{ gap: 16 }}>
          {ds.map((b) => (
            <div key={b.id} style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 12, borderBottom: '1px solid var(--vien-nhat)', paddingBottom: 12 }} data-duyet={b.id}>
              <div>
                <video src={t.url[b.id]} controls preload="metadata" style={{ width: '100%', maxHeight: 300, background: '#000', borderRadius: 'var(--bo-1)' }} />
                <b>{b.tenHienThi}</b>
                <div className="goi-y">Giờ đăng: {ngay ? 'NGAY BÂY GIỜ' : gio(b.gioDang)}</div>
                {b.canhBao.map((c) => <div key={c} className="loi-thanh">{c}</div>)}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {NEN_TANG.filter((nt) => b.nenTang[nt].bat).map((nt) => {
                  const nd = b.nenTang[nt].noiDung;
                  const bia = anh[b.id]?.find((a) => a.ma === nd.anhBia);
                  return (
                    <div key={nt} style={{ display: 'flex', gap: 10 }} data-nt={nt}>
                      {bia ? <img src={bia.url} alt="Ảnh bìa" style={{ height: 72, aspectRatio: bia.doc ? '9 / 16' : '16 / 9', objectFit: 'cover', borderRadius: 'var(--bo-1)' }} /> : <span className="goi-y" style={{ width: 72 }}>Không có ảnh bìa</span>}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <b>{TEN_NEN_TANG[nt]}</b> <small className="goi-y">{ngay ? 'Đăng ngay' : chienLuocChu(nt, b)}</small>
                        {nd.tieuDe && <div className="chon-duoc"><b>{nd.tieuDe}</b></div>}
                        <div className="chon-duoc" style={{ whiteSpace: 'pre-wrap', fontSize: 'var(--co-12)' }}>{nd.moTa || <i>(trống)</i>}</div>
                        <div className="goi-y chon-duoc">{nd.hashtag.join(' ')}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          {loi.map((l) => <div key={l} className="loi-thanh">{l}</div>)}
          <span className="goi-y">Bấm nút dưới ⇒ hộp thoại của hệ thống hỏi lại lần cuối (mặc định Huỷ).</span>
          <span className="goi-y">{ngay ? 'Bấm "Đăng ngay" = bạn duyệt bài này và app đăng luôn lên các nền tảng đang bật.' : 'Duyệt xong: YouTube / Facebook được tải lên ngay và nền tảng tự đăng đúng giờ; Instagram / TikTok / cuongthai.com đăng lúc tới giờ (cần Mac bật). Sửa gì sau đó ⇒ phải duyệt lại.'}</span>
        </div>
        <div className="chan-hop">
          <button className="nut trong" disabled={dang} onClick={dong}>Huỷ</button>
          <button className="nut xuat" disabled={dang || !phieu} onClick={() => void xacNhan()} data-nut-duyet="1">{ngay ? 'Đăng ngay' : `Duyệt ${ds.length} bài`}</button>
        </div>
      </div>
    </div>
  );
}
