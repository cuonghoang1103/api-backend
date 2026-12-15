/**
 * "Đồng bộ nguồn" (I4): quay hình bằng điện thoại + thu tiếng bằng mic rời (hoặc nhiều góc máy) ⇒ khớp giờ theo SÓNG ÂM.
 * Chọn nguồn hình (A) + một hay nhiều nguồn khác (B) ⇒ main tính độ lệch / trôi nhịp / độ tin cậy (`window.ctlt.dongBoNguon`)
 * ⇒ nghe kiểm (phát cả hai cùng lúc: khớp thì nghe như một, lệch thì nghe dội), chỉnh tay ±1 khung, rồi
 *   • "Thay tiếng camera bằng tiếng này" — lệnh dongBoTieng (một bước ⌘Z), xem trước = bản xuất;
 *   • "Thêm làm góc máy" — lệnh themGocMay (video phủ đúng giờ, một bước ⌘Z).
 * Gắn vào thanh công cụ trình dựng bằng MỘT dòng `<NutDongBo … />`.
 */
import { useEffect, useRef, useState } from 'react';
import type { DuAn } from '../../shared/duAn';
import type { KetQuaDongBoNguon, MucThuVien } from '../../shared/ipc';
import type { Lenh } from '../../shared/lenh';
import { moTaLech } from '../../shared/dongBo';
import { Icon } from '../Hinh';

const KHUNG = 1 / 30;

type ThucHien = (lenh: Lenh, khoaGop?: string | null) => { loi?: string };
type DongKq = { b: string; dang: boolean; loi?: string; kq?: KetQuaDongBoNguon; chinh: number };

interface Props {
  mucId: string;
  duAn: DuAn;
  m: MucThuVien;
  mucs: Map<string, MucThuVien>;
  tenNguon: (n: string) => string;
  thucHien: ThucHien;
  baoToast: (s: string) => void;
  /** Nguồn + giây nguồn đang ở đầu phát (để nghe kiểm đúng chỗ). */
  viTriNguon: () => { nguon: string; t: number } | null;
  dungPhat: () => void;
}

/** Mục chỉ có tiếng (tệp mic nhập vào thư viện) — không thêm làm góc máy được. */
const laTiengRieng = (x: MucThuVien | undefined) => !!x && /\.(m4a|mp3|wav|aac|flac|ogg|opus)$/i.test(decodeURIComponent(x.vi ?? x.viGoc ?? ''));
const fmtMs = (s: number) => `${s >= 0 ? '+' : '−'}${Math.abs(s).toFixed(3).replace('.', ',')} s`;

export function NutDongBo(p: Props) {
  const [mo, datMo] = useState(false);
  return (
    <>
      <button className="nut nho" onClick={() => { p.dungPhat(); datMo(true); }} data-goi-y="Đồng bộ theo sóng âm: điện thoại quay hình + mic rời thu tiếng, hoặc nhiều góc máy — tự khớp giờ, thay tiếng camera bằng tiếng mic">
        {Icon.loa(13)} Đồng bộ nguồn
      </button>
      {mo && <HopDongBo {...p} dong={() => datMo(false)} />}
    </>
  );
}

function HopDongBo({ mucId, duAn, m, mucs, tenNguon, thucHien, baoToast, viTriNguon, dong }: Props & { dong: () => void }) {
  const nguonChuoi = [...new Set(duAn.chuoi.map((c) => c.nguon))];
  const [a, datA] = useState(viTriNguon()?.nguon ?? nguonChuoi[0] ?? '');
  const [chonB, datChonB] = useState<string[]>(() => (duAn.tiengThay ?? []).filter((x) => x.nguon === a).map((x) => x.muc));
  const [kq, datKq] = useState<DongKq[]>([]);
  const [nghe, datNghe] = useState<string | null>(null);
  const the = useRef<HTMLAudioElement[]>([]);
  // Ứng viên B: mọi mục thư viện khác nguồn A (video tự quay, tệp tiếng mic…), mới nhất trước.
  const ungVien = [...mucs.values()].filter((x) => x.id !== (a || m.id) && x.id !== m.id).sort((x, y) => y.taoLuc - x.taoLuc).slice(0, 60);
  const coChinh = a !== '';
  const urlCua = (n: string) => (n ? mucs.get(n) : m)?.vi ?? (n ? mucs.get(n) : m)?.viGoc ?? null;
  const thay = duAn.tiengThay?.find((x) => x.nguon === a);

  const dungNghe = () => { for (const x of the.current) { x.pause(); x.src = ''; } the.current = []; datNghe(null); };
  useEffect(() => () => dungNghe(), []); // eslint-disable-line react-hooks/exhaustive-deps

  const tinh = async () => {
    if (!chonB.length) { baoToast('Chọn ít nhất một nguồn để khớp.'); return; }
    dungNghe();
    datKq(chonB.map((b) => ({ b, dang: true, chinh: 0 })));
    for (const b of chonB) {
      const r = await window.ctlt.dongBoNguon(mucId, a, b);
      datKq((ds) => ds.map((x) => (x.b === b ? { ...x, dang: false, ...(r.ok && r.kq ? { kq: r.kq } : { loi: r.loi ?? 'Không khớp được.' }) } : x)));
    }
  };

  /** Phát A và B cùng lúc 8 s từ đầu phát (giây nguồn A) — khớp thì nghe như một, lệch thì nghe dội / lặp tiếng. */
  const ngheKiem = async (d: DongKq) => {
    if (!d.kq) return;
    dungNghe();
    const uA = urlCua(a); const uB = urlCua(d.b);
    if (!uA || !uB) { baoToast('Không có tệp để nghe.'); return; }
    const vt = viTriNguon();
    const lech = d.kq.lech + d.chinh;
    let tA = vt && vt.nguon === a ? vt.t : Math.max(d.kq.chong[0], 0) + 1;
    if (lech + d.kq.toc * tA < 0) tA = -lech / d.kq.toc + 0.5;
    const tB = lech + d.kq.toc * tA;
    const xA = new Audio(uA); const xB = new Audio(uB);
    the.current = [xA, xB];
    xB.playbackRate = d.kq.toc;
    datNghe(d.b);
    const san = (x: HTMLAudioElement, t: number) => new Promise<void>((res) => {
      const xong = () => { x.removeEventListener('seeked', xong); res(); };
      x.addEventListener('seeked', xong);
      x.addEventListener('loadedmetadata', () => { x.currentTime = t; }, { once: true });
      if (x.readyState >= 1) x.currentTime = t;
      window.setTimeout(res, 3000);
    });
    await Promise.all([san(xA, tA), san(xB, tB)]);
    if (the.current[0] !== xA) return;
    await Promise.all([xA.play(), xB.play()]).catch(() => undefined);
    window.setTimeout(() => { if (the.current[0] === xA) dungNghe(); }, 8000);
  };

  const apThay = (d: DongKq) => {
    if (!d.kq) return;
    const r = thucHien({ loai: 'dongBoTieng', nguon: a, muc: d.b, lech: d.kq.lech + d.chinh, toc: d.kq.toc });
    if (!r.loi) baoToast(`Đã thay tiếng "${tenNguon(a)}" bằng tiếng "${tenNguon(d.b)}" — ⌘Z để bỏ.`);
  };
  const apGoc = (d: DongKq, vua: 'phu' | 'khung') => {
    if (!d.kq) return;
    const r = thucHien({ loai: 'themGocMay', nguon: a, muc: d.b, lech: d.kq.lech + d.chinh, toc: d.kq.toc, vua, thoiLuongMuc: d.kq.thoiLuongB });
    if (!r.loi) baoToast(`Đã thêm góc máy "${tenNguon(d.b)}" thành video phủ đúng giờ — cắt bớt video phủ để chỉ đổi góc ở đoạn muốn. ⌘Z để bỏ.`);
  };

  return (
    <div className="nen-hop" onPointerDown={(e) => { if (e.target === e.currentTarget) { dungNghe(); dong(); } }}>
      <div className="hop" role="dialog" aria-modal="true" aria-label="Đồng bộ nguồn theo sóng âm" style={{ width: 620, maxWidth: '94vw' }}>
        <div className="bang-dau">
          <h2>Đồng bộ nguồn theo sóng âm</h2>
          <span className="gian" />
          <button className="nut trong nho vuong" aria-label="Đóng" onClick={() => { dungNghe(); dong(); }}>{Icon.dong(14)}</button>
        </div>
        <div className="thuoc-tinh">
          <span className="goi-y rong">Quay hình bằng điện thoại, thu tiếng bằng Mac/mic rời (hoặc quay nhiều góc máy cùng lúc)? Nhập tệp tiếng/video kia vào Thư viện, chọn ở đây — app nghe hai tiếng và tự tìm độ lệch (tới ±10 phút, chính xác dưới 1 khung), kể cả hai máy chạy lệch đồng hồ.</span>
          <label htmlFor="db-a">Nguồn hình</label>
          <select id="db-a" className="o-nhap" value={a} onChange={(e) => { datA(e.target.value); datKq([]); }}>
            {nguonChuoi.map((n) => <option key={n || '__chinh'} value={n}>{tenNguon(n)}{n === '' ? ' (video chính)' : ''}</option>)}
          </select>
          <span className="nhan">Khớp với</span>
          <div className="hang" style={{ flexWrap: 'wrap', gap: '4px 12px', maxHeight: 132, overflowY: 'auto' }}>
            {coChinh && (
              <label className="hang"><input type="checkbox" checked={chonB.includes('')} onChange={(e) => datChonB((x) => (e.target.checked ? [...x, ''] : x.filter((y) => y !== '')))} />{tenNguon('')} (video chính)</label>
            )}
            {ungVien.map((x) => (
              <label key={x.id} className="hang"><input type="checkbox" checked={chonB.includes(x.id)} onChange={(e) => datChonB((ds) => (e.target.checked ? [...ds, x.id] : ds.filter((y) => y !== x.id)))} />{x.tieuDe}</label>
            ))}
            {!ungVien.length && !coChinh && <span className="goi-y">Thư viện chưa có mục nào khác — bấm “Nhập video” ở Thư viện để nhập tệp mic (m4a, wav, mp3…) hoặc video góc máy 2.</span>}
          </div>
          {thay && <span className="goi-y rong">Đang dùng tiếng của “{tenNguon(thay.muc)}” cho nguồn này (lệch {fmtMs(thay.lech)}{thay.toc !== 1 ? `, bù trôi ${((thay.toc - 1) * 1e6).toFixed(0)} ppm` : ''}). <button className="nut trong nho" onClick={() => thucHien({ loai: 'dongBoTieng', nguon: a, muc: null })}>Trả lại tiếng camera</button></span>}
        </div>

        {kq.length > 0 && (
          <div className="thuoc-tinh">
            {kq.map((d) => (
              <div key={d.b || '__chinh'} className="rong" style={{ borderTop: '1px solid var(--vien-nhat)', paddingTop: 6 }}>
                <div className="hang">
                  <b className="chon-duoc">{tenNguon(d.b)}</b>
                  <span className="gian" />
                  {d.dang && <span className="chip chay">đang nghe hai tiếng…</span>}
                  {d.kq && <span className={`chip ${d.kq.muc === 'cao' ? 'xong' : d.kq.muc === 'vua' ? 'cho' : 'loi'}`}>tin cậy {Math.round(d.kq.tinCay * 100)} %</span>}
                </div>
                {d.loi && <div className="loi-thanh">{d.loi}</div>}
                {d.kq && (
                  <>
                    <div className="goi-y chon-duoc">
                      Lệch <b className="so">{fmtMs(d.kq.lech + d.chinh)}</b>{d.chinh ? ` (đã chỉnh tay ${d.chinh > 0 ? '+' : '−'}${Math.round(Math.abs(d.chinh) / KHUNG)} khung)` : ''} — “{tenNguon(d.b)}” {moTaLech(d.kq.lech + d.chinh)} so với “{tenNguon(a)}”.
                      {' '}{d.kq.coTroi ? `Hai máy trôi nhịp ${d.kq.troiPpm} ppm (${(d.kq.troiPpm / 1e4).toFixed(3)} %) — đã bù tốc độ.` : 'Không trôi nhịp đáng kể.'}
                      {' '}{d.kq.soKhop}/{d.kq.soCua} đoạn khớp, sai lệch ≤ {d.kq.saiSoMs} ms.
                      {d.kq.ghiChu.filter((g) => !g.startsWith('Hai máy trôi')).map((g) => <span key={g}> {g}</span>)}
                    </div>
                    {d.kq.muc === 'thap' && <div className="goi-y">Độ tin cậy thấp: hai tệp có thể không cùng một cảnh, hoặc một bên gần như không có tiếng. Nghe kiểm trước khi dùng.</div>}
                    <div className="hang" style={{ marginTop: 4, flexWrap: 'wrap' }}>
                      <button className="nut trong nho" onClick={() => (nghe === d.b ? dungNghe() : void ngheKiem(d))} data-goi-y="Phát cả hai tiếng cùng lúc 8 giây: khớp thì nghe như một tiếng, lệch thì nghe dội">{nghe === d.b ? Icon.dung(11) : Icon.phat(11)} Nghe kiểm</button>
                      <button className="nut trong nho" aria-label="Lùi 1 khung" data-goi-y="Chỉnh tay: B sớm hơn 1 khung (1/30 s)" onClick={() => datKq((ds) => ds.map((x) => (x.b === d.b ? { ...x, chinh: x.chinh - KHUNG } : x)))}>−1 khung</button>
                      <button className="nut trong nho" aria-label="Tới 1 khung" data-goi-y="Chỉnh tay: B muộn hơn 1 khung (1/30 s)" onClick={() => datKq((ds) => ds.map((x) => (x.b === d.b ? { ...x, chinh: x.chinh + KHUNG } : x)))}>+1 khung</button>
                      <span className="gian" />
                      <button className="nut nho" onClick={() => apThay(d)} data-goi-y="Hình của nguồn này + tiếng của tệp kia (đúng độ lệch), tiếng camera tắt — một bước ⌘Z">Thay tiếng camera bằng tiếng này</button>
                      {(d.b === '' || (mucs.get(d.b) && !laTiengRieng(mucs.get(d.b)))) && (
                        <>
                          <button className="nut trong nho" onClick={() => apGoc(d, 'phu')} data-goi-y="Chèn video của nguồn kia thành video phủ đúng giờ (đổi góc máy) — cắt/xoá bớt video phủ ở đoạn muốn giữ góc 1">Thêm làm góc máy</button>
                          <button className="nut trong nho" onClick={() => apGoc(d, 'khung')} data-goi-y="Góc máy 2 trong khung nhỏ (PiP) đúng giờ">PiP</button>
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
        <div className="chan-hop">
          <span className="goi-y">Tính trên máy, không gửi tệp đi đâu.</span>
          <span className="gian" />
          <button className="nut xuat" disabled={!chonB.length || kq.some((x) => x.dang)} onClick={() => void tinh()}>{kq.length ? 'Khớp lại' : 'Khớp theo sóng âm'}</button>
        </div>
      </div>
    </div>
  );
}
