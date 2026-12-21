/**
 * Hộp "Multicam" (J1): chọn 2–4 góc máy + nguồn tiếng chính ⇒ khớp giờ theo SÓNG ÂM (dùng lại I4 — `window.ctlt.dongBoNguon`)
 * ⇒ báo độ tin cậy từng góc, chỉnh tay ±1 khung ⇒ "Tạo multicam" (lệnh taoMulticam, một bước ⌘Z). Sau đó cắt góc bằng phím
 * 1–4 khi phát (lưới góc trên khung xem) và sửa trên rãnh Multicam của timeline.
 * Gắn vào thanh công cụ trình dựng bằng MỘT dòng `<NutMulticam … />`.
 */
import { useState } from 'react';
import type { DuAn } from '../../shared/duAn';
import type { MucThuVien } from '../../shared/ipc';
import type { KetQuaLenh, Lenh } from '../../shared/lenh';
import { moTaLech } from '../../shared/dongBo';
import { SO_GOC_TOI_DA } from '../../shared/multicam';
import { Icon } from '../Hinh';
import { MAU_GOC } from './Multicam';

const KHUNG = 1 / 30;
const laTiengRieng = (x: MucThuVien | undefined) => !!x && /\.(m4a|mp3|wav|aac|flac|ogg|opus)$/i.test(decodeURIComponent(x.vi ?? x.viGoc ?? ''));
const fmt = (s: number) => `${s >= 0 ? '+' : '−'}${Math.abs(s).toFixed(3).replace('.', ',')} s`;

type Khop = { lech: number; toc: number; tinCay: number; muc: 'cao' | 'vua' | 'thap'; dai?: number; ghiChu?: string };
type Dong = { b: string; dang?: boolean; loi?: string; kq?: Khop; chinh: number };

interface Props {
  mucId: string;
  duAn: DuAn;
  m: MucThuVien;
  mucs: Map<string, MucThuVien>;
  tenNguon: (n: string) => string;
  thucHien: (lenh: Lenh, khoaGop?: string | null) => KetQuaLenh;
  baoToast: (s: string) => void;
  dungPhat: () => void;
}

export function NutMulticam(p: Props) {
  const [mo, datMo] = useState(false);
  return (
    <>
      <button className="nut nho" aria-pressed={!!p.duAn.multicam} onClick={() => { p.dungPhat(); datMo(true); }}
        data-goi-y="Multicam: 2–4 góc máy quay cùng lúc — tự khớp giờ theo sóng âm, phím 1–4 để cắt góc khi đang phát, tiếng luôn lấy từ nguồn tiếng chính">
        {Icon.dungPhim(13)} Multicam{p.duAn.multicam ? ` · ${p.duAn.multicam.goc.length}` : ''}
      </button>
      {mo && <HopMulticam {...p} dong={() => datMo(false)} />}
    </>
  );
}

function HopMulticam({ mucId, duAn, m, mucs, tenNguon, thucHien, baoToast, dong }: Props & { dong: () => void }) {
  const mc = duAn.multicam;
  const nguonChuoi = [...new Set(duAn.chuoi.map((c) => c.nguon))];
  const [a, datA] = useState(mc?.goc[0].nguon ?? nguonChuoi[0] ?? '');
  const [dong2, datDong] = useState<Dong[]>(() => (mc ? mc.goc.slice(1).map((g) => ({
    b: g.nguon, chinh: 0, kq: { lech: g.lech, toc: g.toc, tinCay: g.tinCay ?? 0, muc: (g.tinCay ?? 0) >= 0.65 ? 'cao' : (g.tinCay ?? 0) >= 0.35 ? 'vua' : 'thap', dai: g.dai },
  })) : []));
  const tiengDau = mc?.tieng ?? (duAn.tiengThay?.find((x) => x.nguon === a)?.muc ?? '');
  const [tieng, datTieng] = useState<string>(tiengDau);
  const [khopTieng, datKhopTieng] = useState<Dong | null>(() => {
    const tt = duAn.tiengThay?.find((x) => x.nguon === a);
    return tt ? { b: tt.muc, chinh: 0, kq: { lech: tt.lech, toc: tt.toc, tinCay: 1, muc: 'cao' } } : null;
  });
  const ds = [...mucs.values()].filter((x) => x.id !== m.id).sort((x, y) => y.taoLuc - x.taoLuc).slice(0, 80);
  const video = ds.filter((x) => !laTiengRieng(x) && x.id !== a);
  const tiengRieng = ds.filter((x) => laTiengRieng(x));
  const dangChay = dong2.some((x) => x.dang) || !!khopTieng?.dang;

  const batGoc = (id: string, bat: boolean) => {
    datDong((d) => (bat ? (d.length >= SO_GOC_TOI_DA - 1 ? d : [...d, { b: id, chinh: 0 }]) : d.filter((x) => x.b !== id)));
    if (!bat && tieng === id) datTieng('');
  };
  const khop1 = async (b: string): Promise<Dong> => {
    const r = await window.ctlt.dongBoNguon(mucId, a, b);
    if (!r.ok || !r.kq) return { b, chinh: 0, loi: r.loi ?? 'Không khớp được.' };
    const k = r.kq;
    return { b, chinh: 0, kq: { lech: k.lech, toc: k.toc, tinCay: k.tinCay, muc: k.muc, dai: k.thoiLuongB, ghiChu: `${k.soKhop}/${k.soCua} đoạn khớp, sai lệch ≤ ${k.saiSoMs} ms${k.coTroi ? `, trôi nhịp ${k.troiPpm} ppm (đã bù)` : ''}` } };
  };
  const khopHet = async () => {
    if (!dong2.length) { baoToast('Chọn ít nhất một góc máy nữa.'); return; }
    datDong((d) => d.map((x) => ({ b: x.b, chinh: 0, dang: true })));
    for (const x of dong2) {
      const r = await khop1(x.b);
      datDong((d) => d.map((y) => (y.b === x.b ? r : y)));
    }
    if (tieng && !dong2.some((x) => x.b === tieng)) {
      datKhopTieng({ b: tieng, chinh: 0, dang: true });
      datKhopTieng(await khop1(tieng));
    }
  };
  const chinh = (b: string, d: number) => datDong((ds2) => ds2.map((x) => (x.b === b ? { ...x, chinh: x.chinh + d } : x)));

  const san = dong2.length > 0 && dong2.every((x) => x.kq);
  const tao = () => {
    if (!san) return;
    const goc: Array<{ nguon: string; lech?: number; toc?: number; tinCay?: number; dai?: number }> = [{ nguon: a }, ...dong2.map((x) => ({ nguon: x.b, lech: x.kq!.lech + x.chinh, toc: x.kq!.toc, tinCay: x.kq!.tinCay, ...(x.kq!.dai ? { dai: x.kq!.dai } : {}) }))];
    let t: { muc: string; lech?: number; toc?: number } | null = null;
    if (tieng) {
      const g = goc.find((y) => y.nguon === tieng);
      if (g) t = { muc: tieng, lech: g.lech, toc: g.toc };
      else if (khopTieng?.b === tieng && khopTieng.kq) t = { muc: tieng, lech: khopTieng.kq.lech + khopTieng.chinh, toc: khopTieng.kq.toc };
      else { baoToast('Nguồn tiếng chính chưa khớp giờ — bấm "Khớp sóng âm" trước.'); return; }
    }
    const giuCat = !!mc && mc.goc.length === goc.length && mc.goc.every((g, i) => g.nguon === goc[i].nguon);
    const r = thucHien({ loai: 'taoMulticam', goc, tieng: t, giuCat });
    if (r.loi) return;
    const thap = dong2.filter((x) => x.kq!.muc === 'thap').map((x) => tenNguon(x.b));
    baoToast(`${mc ? 'Đã cập nhật' : 'Đã tạo'} multicam ${goc.length} góc — phát rồi bấm 1–${goc.length} để cắt góc. ⌘Z để bỏ.${thap.length ? ` Lưu ý: ${thap.join(', ')} đồng bộ tin cậy thấp.` : ''}`);
    dong();
  };

  return (
    <div className="nen-hop" onPointerDown={(e) => { if (e.target === e.currentTarget) dong(); }}>
      <div className="hop" role="dialog" aria-modal="true" aria-label="Multicam" style={{ width: 640, maxWidth: '94vw' }}>
        <div className="bang-dau">
          <h2>Multicam — nhiều góc máy</h2>
          <span className="gian" />
          <button className="nut trong nho vuong" aria-label="Đóng" onClick={dong}>{Icon.dong(14)}</button>
        </div>
        <div className="thuoc-tinh">
          <span className="goi-y rong">Quay cùng lúc bằng 2–4 máy (điện thoại, camera, Mac)? Góc 1 là nguồn đang trên rãnh chính; chọn thêm các góc khác — app khớp giờ bằng tiếng, rồi khi phát bấm phím 1–4 để cắt sang góc đó như Final Cut. Tiếng cả bài lấy từ MỘT nguồn tiếng chính nên đổi góc không nhảy tiếng.</span>
          <label htmlFor="mc-a">Góc 1</label>
          <select id="mc-a" className="o-nhap" value={a} onChange={(e) => { datA(e.target.value); datDong([]); datKhopTieng(null); }}>
            {nguonChuoi.map((n) => <option key={n || '__chinh'} value={n}>{tenNguon(n)}{n === '' ? ' (video chính)' : ''}</option>)}
          </select>
          <span className="nhan">Góc 2–4</span>
          <div className="hang" style={{ flexWrap: 'wrap', gap: '4px 12px', maxHeight: 120, overflowY: 'auto' }}>
            {a !== '' && <label className="hang"><input type="checkbox" checked={dong2.some((x) => x.b === '')} onChange={(e) => batGoc('', e.target.checked)} />{tenNguon('')} (video chính)</label>}
            {video.map((x) => (
              <label key={x.id} className="hang">
                <input type="checkbox" checked={dong2.some((y) => y.b === x.id)} disabled={!dong2.some((y) => y.b === x.id) && dong2.length >= SO_GOC_TOI_DA - 1} onChange={(e) => batGoc(x.id, e.target.checked)} />{x.tieuDe}
              </label>
            ))}
            {!video.length && <span className="goi-y">Thư viện chưa có video nào khác — nhập video góc máy kia ở Thư viện trước.</span>}
          </div>
          <label htmlFor="mc-tieng">Tiếng chính</label>
          <select id="mc-tieng" className="o-nhap" value={tieng} onChange={(e) => { datTieng(e.target.value); datKhopTieng(null); }}>
            <option value="">Tiếng camera góc 1</option>
            {dong2.map((x, i) => <option key={`g${x.b}`} value={x.b}>Tiếng góc {i + 2} · {tenNguon(x.b)}</option>)}
            {tiengRieng.map((x) => <option key={x.id} value={x.id}>Mic rời · {x.tieuDe}</option>)}
          </select>
        </div>

        {dong2.length > 0 && (
          <div className="thuoc-tinh">
            {dong2.map((d, i) => (
              <div key={d.b || '__chinh'} className="rong" style={{ borderTop: '1px solid var(--vien-nhat)', paddingTop: 6 }}>
                <div className="hang">
                  <span className="so" style={{ padding: '0 5px', borderRadius: 3, color: 'var(--tren-nhan)', background: MAU_GOC[i + 1] }}>{i + 2}</span>
                  <b className="chon-duoc">{tenNguon(d.b)}</b>
                  <span className="gian" />
                  {d.dang && <span className="chip chay">đang nghe hai tiếng…</span>}
                  {d.kq && <span className={`chip ${d.kq.muc === 'cao' ? 'xong' : d.kq.muc === 'vua' ? 'cho' : 'loi'}`}>tin cậy {Math.round(d.kq.tinCay * 100)} %</span>}
                </div>
                {d.loi && <div className="loi-thanh">{d.loi}</div>}
                {d.kq && (
                  <div className="hang" style={{ flexWrap: 'wrap' }}>
                    <span className="goi-y chon-duoc">Lệch <b className="so">{fmt(d.kq.lech + d.chinh)}</b>{d.chinh ? ` (chỉnh tay ${d.chinh > 0 ? '+' : '−'}${Math.round(Math.abs(d.chinh) / KHUNG)} khung)` : ''} — {moTaLech(d.kq.lech + d.chinh)} so với góc 1.{d.kq.ghiChu ? ` ${d.kq.ghiChu}.` : ''}</span>
                    <span className="gian" />
                    <button className="nut trong nho" aria-label={`Góc ${i + 2} sớm hơn 1 khung`} data-goi-y="Chỉnh tay: góc này sớm hơn 1 khung (1/30 s)" onClick={() => chinh(d.b, -KHUNG)}>−1 khung</button>
                    <button className="nut trong nho" aria-label={`Góc ${i + 2} muộn hơn 1 khung`} data-goi-y="Chỉnh tay: góc này muộn hơn 1 khung (1/30 s)" onClick={() => chinh(d.b, KHUNG)}>+1 khung</button>
                  </div>
                )}
                {d.kq?.muc === 'thap' && <div className="goi-y">Tin cậy thấp: hai máy có thể không quay cùng cảnh, hoặc một máy gần như không thu tiếng.</div>}
              </div>
            ))}
            {khopTieng && khopTieng.b === tieng && !dong2.some((x) => x.b === tieng) && (
              <div className="rong goi-y" style={{ borderTop: '1px solid var(--vien-nhat)', paddingTop: 6 }}>
                Mic rời “{tenNguon(khopTieng.b)}”: {khopTieng.dang ? 'đang khớp…' : khopTieng.loi ?? (khopTieng.kq ? `lệch ${fmt(khopTieng.kq.lech)}, tin cậy ${Math.round(khopTieng.kq.tinCay * 100)} %` : '')}
              </div>
            )}
          </div>
        )}
        {mc && (
          <div className="hang" style={{ padding: '6px 12px', gap: 8 }}>
            <label htmlFor="mc-vua-goc">Góc phụ</label>
            <select id="mc-vua-goc" className="o-nhap" aria-label="Cách vừa khung của góc 2–4" value={mc.vuaGoc ?? 'cat-phu'}
              onChange={(e) => thucHien({ loai: 'datVuaGocMulticam', vua: e.target.value as 'cat-phu' | 'giong-goc-1' })}>
              <option value="cat-phu">Cắt phủ (mặc định)</option>
              <option value="giong-goc-1">Giống góc 1</option>
            </select>
            <span className="goi-y">Khi tỉ lệ góc khác khung xuất: cắt phủ giữa khung, hoặc theo cách vừa của góc 1 (cắt theo reframe / nền mờ).</span>
          </div>
        )}
        <div className="chan-hop">
          {mc && <button className="nut trong nho" onClick={() => { const r = thucHien({ loai: 'xoaMulticam' }); if (!r.loi) { baoToast('Đã gỡ multicam — ⌘Z để lấy lại.'); dong(); } }}>Gỡ multicam</button>}
          <span className="goi-y">Khớp trên máy, không gửi tệp đi đâu.</span>
          <span className="gian" />
          <button className="nut trong" disabled={!dong2.length || dangChay} onClick={() => void khopHet()}>Khớp sóng âm</button>
          <button className="nut xuat" disabled={!san || dangChay} onClick={tao}>{mc ? 'Cập nhật multicam' : 'Tạo multicam'}</button>
        </div>
      </div>
    </div>
  );
}
