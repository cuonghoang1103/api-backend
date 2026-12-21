/**
 * Trình quản lý model AI — phía giao diện (dữ liệu: shared/moHinh.ts, máy: main/moHinh.ts qua `window.ctlt`).
 *
 *  - `useMoHinh()`: trạng thái mọi model (đẩy về khi đổi).
 *  - `hoiTaiMoHinh(ids)`: hộp hỏi kèm dung lượng ⇒ người dùng bấm Tải ⇒ tải Python độc lập (nếu máy thiếu), model, thư viện
 *    Python của tính năng ⇒ trả true khi đã sẵn sàng. Tính năng gặp `thieuMoHinh` thì gọi hàm này rồi chạy lại.
 *    Không có gì tải khi người dùng chưa bấm.
 *  - `TrangMoHinh`: mục "Model AI" trong Cài đặt — danh sách, trạng thái, dung lượng, tải / tải tiếp / huỷ / xoá, giấy phép.
 *  - `HopTaiMoHinh`: gắn MỘT lần ở App. Xếp hàng sau tour / hộp khác đang mở (renderer/hangHop.ts).
 */
import { useEffect, useRef, useState } from 'react';
import { GOI_AI, type GoiAi, type TrangThaiCongCu } from '../shared/congCu';
import { coDe, DANH_SACH_MO_HINH, moHinhTheoId, tongByte, type TrangThaiMoHinh, type TrangThaiMotMoHinh } from '../shared/moHinh';
import { useCongCu } from './dung/CongCuAi';
import { NGUON_PIP, nguonTuUrl } from '../shared/canCai';
import { useToiLuot } from './hangHop';

let cuoi: TrangThaiMoHinh | null = null;
const nghe = new Set<(t: TrangThaiMoHinh) => void>();
let daNoi = false;
const phat = (t: TrangThaiMoHinh) => { cuoi = t; for (const f of nghe) f(t); };

export function useMoHinh(doVenv = false): TrangThaiMoHinh | null {
  const [t, datT] = useState<TrangThaiMoHinh | null>(cuoi);
  useEffect(() => {
    nghe.add(datT);
    if (!daNoi) { daNoi = true; window.ctlt.onMoHinhDoi(phat); }
    void window.ctlt.moHinh(doVenv).then(phat);
    return () => { nghe.delete(datT); };
  }, [doVenv]);
  return t;
}

// ── Hộp hỏi tải ──────────────────────────────────────────────────────────────

interface YeuCau { ids: string[]; xong: (ok: boolean) => void }
let yeuCau: YeuCau | null = null;
const ngheHop = new Set<(y: YeuCau | null) => void>();

/** Mở hộp hỏi tải `ids` (model + thư viện + Python còn thiếu). true = đã sẵn sàng chạy. */
export function hoiTaiMoHinh(ids: string[]): Promise<boolean> {
  const hop = ids.filter((id) => moHinhTheoId(id));
  if (!hop.length) return Promise.resolve(false);
  yeuCau?.xong(false);
  return new Promise((res) => {
    yeuCau = { ids: hop, xong: (ok) => { yeuCau = null; for (const f of ngheHop) f(null); res(ok); } };
    for (const f of ngheHop) f(yeuCau);
  });
}

/** Việc cần làm cho `ids`: Python độc lập (máy thiếu Python + chưa có môi trường), model thiếu, thư viện chưa cài. */
function canLam(ids: string[], mh: TrangThaiMoHinh, cc: TrangThaiCongCu | null) {
  const tt = (id: string) => mh.ds.find((x) => x.id === id);
  const moHinh = ids.filter((id) => tt(id)?.tinhTrang !== 'co');
  const goi = [...new Set(ids.map((id) => moHinhTheoId(id)?.goi).filter((g): g is GoiAi => !!g))].filter((g) => cc?.goi[g] !== 'xong');
  const canPython = goi.length > 0 && !mh.python.duongDan && mh.venvByte === null;
  if (canPython && tt('python-3.13')?.tinhTrang !== 'co') moHinh.unshift('python-3.13');
  const khongHoTro = ids.map((id) => tt(id)).filter((x): x is TrangThaiMotMoHinh => x?.tinhTrang === 'khong-ho-tro');
  const byte = moHinh.reduce((s, id) => s + Math.max(0, (tt(id)?.tong ?? 0) - (tt(id)?.daTai ?? 0)), 0);
  return { moHinh, goi, byte, khongHoTro, pythonThieu: !mh.python.duongDan && mh.venvByte === null && tt('python-3.13')?.tinhTrang === 'khong-ho-tro' };
}

function ThanhTai({ t }: { t: TrangThaiMotMoHinh }) {
  const pt = t.tong ? Math.min(100, (t.daTai / t.tong) * 100) : 0;
  return (
    <div className="viec-ai">
      <div className="thanh-tien-do"><i style={{ width: `${Math.max(2, pt)}%` }} /></div>
      <small className="goi-y">{t.chiTiet ?? `${coDe(t.daTai)} / ${coDe(t.tong)}`} · {Math.floor(pt)}%</small>
    </div>
  );
}

export function HopTaiMoHinh() {
  const [y, datY] = useState<YeuCau | null>(yeuCau);
  const [buoc, datBuoc] = useState<'hoi' | 'dang' | 'loi'>('hoi');
  const [loi, datLoi] = useState<string | null>(null);
  const mh = useMoHinh();
  const cc = useCongCu();
  useEffect(() => { const f = (x: YeuCau | null) => { datY(x); datBuoc('hoi'); datLoi(null); }; ngheHop.add(f); return () => { ngheHop.delete(f); }; }, []);
  // Nhường tour lần đầu và mọi hộp đang mở: chờ tới lượt, ẩn đi khi hộp khác bật lên (việc tải vẫn chạy).
  const goc = useRef<HTMLDivElement>(null);
  const toiLuot = useToiLuot(!!y, goc);
  if (!y || !mh || !toiLuot) return null;
  const viec = canLam(y.ids, mh, cc);
  const chinh = moHinhTheoId(y.ids[0])!;
  const tt = (id: string) => mh.ds.find((x) => x.id === id);
  const xongHet = !viec.moHinh.length && !viec.goi.length;

  const chay = async () => {
    datBuoc('dang');
    datLoi(null);
    for (const id of viec.moHinh) {
      const r = await window.ctlt.moHinhTai(id);
      if (!r.ok) { datLoi(r.loi ?? 'Không tải được.'); datBuoc('loi'); return; }
    }
    for (const g of viec.goi) {
      const r = await window.ctlt.congCuCai(g);
      if (!r.ok) { datLoi(r.loi ?? 'Không cài được thư viện.'); datBuoc('loi'); return; }
      // Cài chạy nền ⇒ chờ trạng thái gói.
      for (;;) {
        await new Promise((res) => setTimeout(res, 1000));
        const t = await window.ctlt.congCu();
        if (t.goi[g] === 'xong') break;
        if (t.goi[g] === 'loi') { datLoi(t.loiGoi[g] ?? 'Cài thư viện lỗi.'); datBuoc('loi'); return; }
      }
    }
    y.xong(true);
  };
  const huy = () => {
    for (const id of viec.moHinh) if (tt(id)?.tinhTrang === 'dang-tai') void window.ctlt.moHinhHuy(id);
    y.xong(false);
  };

  return (
    <div ref={goc} className="nen-hop" onMouseDown={(e) => { if (e.target === e.currentTarget && buoc !== 'dang') y.xong(false); }}>
      <div className="hop" role="dialog" aria-modal="true" aria-label="Tải model AI">
        <div className="bang-dau"><h2>Cần tải để dùng {chinh.ten}</h2></div>
        <div className="ds-tu-dung">
          <span className="goi-y">{chinh.mucDich} Tải một lần, sau đó chạy hoàn toàn trên máy, miễn phí, không gửi dữ liệu đi đâu.</span>
          {viec.khongHoTro.map((x) => <span key={x.id} className="goi-y" role="alert">{moHinhTheoId(x.id)?.ten}: {x.chiTiet}</span>)}
          {viec.pythonThieu && <span className="goi-y" role="alert">{mh.python.loi}</span>}
          {viec.moHinh.map((id) => {
            const m = moHinhTheoId(id)!;
            const t = tt(id);
            return (
              <div key={id} className="viec-ai">
                <div className="hang"><span className="ten">{m.ten}</span><span className="gian" /><small className="so">{t?.tinhTrang === 'co' ? 'Đã có' : coDe(tongByte(m))}</small></div>
                <small className="goi-y">{m.giayPhep.ten} · {m.tacGia}{t?.coPhanDo ? ` · đã tải dở ${coDe(t.daTai)}, sẽ tải tiếp` : ''}</small>
                <small className="goi-y">Nguồn tải: {[...new Set(m.tep.map((x) => nguonTuUrl(x.url)))].join(', ')} · kiểm sha256 sau khi tải</small>
                {t?.tinhTrang === 'dang-tai' && <ThanhTai t={t} />}
              </div>
            );
          })}
          {viec.goi.map((g) => (
            <div key={g} className="viec-ai">
              <div className="hang"><span className="ten">Thư viện Python: {GOI_AI[g].ten}</span><span className="gian" /><small className="so">{cc?.goi[g] === 'xong' ? 'Đã cài' : GOI_AI[g].dungLuong.replace(/ \+ .*$/, '')}</small></div>
              <small className="goi-y">Cài một lần vào môi trường Python riêng của app: {GOI_AI[g].pip.join(', ')}. Nguồn: {NGUON_PIP}. Lần đầu có torch thì mất vài phút.</small>
              {cc?.goi[g] === 'dang-cai' && (() => { const v = cc.viec.find((x) => x.id === `cai-${g}`); return v ? <div className="viec-ai"><div className="thanh-tien-do"><i style={{ width: `${Math.max(2, v.phanTram)}%` }} /></div><small className="goi-y">{v.chiTiet}</small></div> : null; })()}
            </div>
          ))}
          {xongHet && buoc === 'hoi' && <span className="goi-y">Đã có đủ — có thể chạy ngay.</span>}
          {loi && <span className="goi-y" role="alert" style={{ color: 'var(--do)' }}>{loi}</span>}
        </div>
        <div className="chan-hop">
          {buoc === 'dang'
            ? <button className="nut trong" onClick={huy}>Huỷ</button>
            : <button className="nut trong" onClick={() => y.xong(xongHet)}>{xongHet ? 'Đóng' : 'Để sau'}</button>}
          {buoc !== 'dang' && !xongHet && (
            <button className="nut chinh" disabled={viec.khongHoTro.length > 0 || viec.pythonThieu} onClick={() => void chay()}>
              {buoc === 'loi' ? 'Tải tiếp' : `Tải ${coDe(viec.byte)}${viec.goi.length ? ' + thư viện' : ''}`}
            </button>
          )}
          {xongHet && buoc !== 'dang' && <button className="nut chinh" onClick={() => y.xong(true)}>Dùng ngay</button>}
        </div>
      </div>
    </div>
  );
}

// ── Cài đặt › Model AI ───────────────────────────────────────────────────────

const NHAN_TINH_TRANG: Record<TrangThaiMotMoHinh['tinhTrang'], string> = {
  co: 'Đã tải', thieu: 'Chưa tải', 'dang-tai': 'Đang tải', loi: 'Lỗi', 'khong-ho-tro': 'Không hỗ trợ máy này',
};

export function TrangMoHinh({ baoToast }: { baoToast: (m: string) => void }) {
  const mh = useMoHinh(true);
  const cc = useCongCu();
  const [moGp, datMoGp] = useState<string | null>(null);
  if (!mh) return null;
  const xoa = async (id: string) => {
    const m = moHinhTheoId(id)!;
    if (!window.confirm(`Xoá ${m.ten} khỏi máy (${coDe(mh.ds.find((x) => x.id === id)?.trenDia ?? 0)})? Lần dùng sau sẽ hỏi tải lại.`)) return;
    const r = await window.ctlt.moHinhXoa(id);
    baoToast(r.ok ? `Đã xoá ${m.ten}.` : r.loi ?? 'Không xoá được.');
  };
  const tai = async (id: string) => {
    const r = await window.ctlt.moHinhTai(id);
    if (!r.ok && !r.huy) baoToast(r.loi ?? 'Không tải được.');
  };
  return (
    <section className="nhom" aria-label="Model AI">
      <h2>Model AI</h2>
      <div className="dong">
        <div className="mo-ta">
          <b>Dung lượng</b>
          <small>
            Model: {coDe(mh.tongTrenDia)} · thư viện Python (torch, mlx…): {mh.venvByte === null ? 'chưa cài' : coDe(mh.venvByte)}.
            {' '}Model chạy hoàn toàn trên máy; chỉ tải khi bạn bấm, kiểm sha256 sau khi tải. Thư mục: <span className="chon-duoc">{mh.thuMuc}</span>
          </small>
        </div>
      </div>
      <div className="dong">
        <div className="mo-ta">
          <b>Python</b>
          <small>{mh.python.duongDan ? `${mh.python.nguon === 'doc-lap' ? 'Python độc lập của app' : 'Python của máy'}: ${mh.python.duongDan}` : mh.python.loi ?? 'Chưa tìm thấy Python.'}</small>
        </div>
      </div>
      {DANH_SACH_MO_HINH.map((m) => {
        const t = mh.ds.find((x) => x.id === m.id);
        if (!t) return null;
        const goi = t.goi && cc ? cc.goi[t.goi.id] : null;
        return (
          <div key={m.id} className="dong" aria-label={`Model ${m.ten}`} style={{ flexWrap: 'wrap' }}>
            <div className="mo-ta">
              <b>{m.ten}</b>
              <small>{m.mucDich}</small>
              <small>
                {t.choCu ? `Dùng bản có sẵn ở ${t.choCu}` : `${NHAN_TINH_TRANG[t.tinhTrang]} · ${t.tinhTrang === 'co' ? coDe(t.trenDia) : coDe(t.tong)}`}
                {t.coPhanDo && t.tinhTrang !== 'dang-tai' ? ` · đã tải dở ${coDe(t.daTai)}` : ''}
                {t.goi ? ` · thư viện Python: ${goi === 'xong' ? 'đã cài' : goi === 'dang-cai' ? 'đang cài' : 'chưa cài'}` : ''}
                {' · '}{m.giayPhep.ten}
              </small>
              {t.tinhTrang === 'dang-tai' && <ThanhTai t={t} />}
              {t.loi && t.tinhTrang !== 'dang-tai' && <small role="alert" style={{ color: 'var(--do)' }}>{t.loi}</small>}
              {t.tinhTrang === 'khong-ho-tro' && <small>{t.chiTiet}</small>}
              {moGp === m.id && (
                <small style={{ whiteSpace: 'pre-wrap' }}>
                  {`${m.tacGia} — ${m.trangNguon}\nGiấy phép ${m.giayPhep.ten}: ${m.giayPhep.url}\n\n${m.giayPhep.vanBan}`}
                </small>
              )}
            </div>
            <button className="nut trong nho" onClick={() => datMoGp(moGp === m.id ? null : m.id)}>{moGp === m.id ? 'Ẩn giấy phép' : 'Giấy phép'}</button>
            {t.tinhTrang === 'dang-tai' && <button className="nut nho" onClick={() => void window.ctlt.moHinhHuy(m.id)}>Huỷ</button>}
            {(t.tinhTrang === 'thieu' || t.tinhTrang === 'loi') && (
              <button className="nut nho" onClick={() => void tai(m.id)}>{t.coPhanDo ? 'Tải tiếp' : `Tải ${coDe(t.tong)}`}</button>
            )}
            {t.goi && goi !== 'xong' && goi !== 'dang-cai' && t.tinhTrang === 'co' && (
              <button className="nut nho" disabled={!mh.python.duongDan} onClick={() => void window.ctlt.congCuCai(t.goi!.id)}>Cài thư viện</button>
            )}
            {((t.tinhTrang === 'co' && !t.choCu) || (t.coPhanDo && t.tinhTrang !== 'dang-tai')) && (
              <button className="nut nho nguy" onClick={() => void xoa(m.id)}>Xoá</button>
            )}
          </div>
        );
      })}
    </section>
  );
}
