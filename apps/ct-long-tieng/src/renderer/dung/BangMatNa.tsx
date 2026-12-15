/**
 * J3 — giao diện mặt nạ clip / video phủ:
 *  - `BangMatNa`: khối trong bảng thuộc tính (thêm hình, hiệu ứng trong vùng, mềm viền / mở rộng / đảo / độ mờ, khoá,
 *    bám theo vật, roto AI).
 *  - `LopMatNa`: lớp trên khung xem — kéo để vẽ chữ nhật / elip, bấm từng điểm để vẽ đường, bấm điểm cho roto, và tay nắm
 *    (dời, co, xoay, từng điểm) của hình đang sửa. Hình có khoá ⇒ kéo là đặt khoá tại đầu phát (auto-key).
 */
import { useEffect, useRef, useState } from 'react';
import type { DuAn } from '../../shared/duAn';
import { doiTuongMatNa, giayNguonCua } from '../../shared/lenhMatNa';
import {
  daGiacMatNa, hinhTai, HIEU_UNG_CLIP, TEN_HIEU_UNG_VUNG, TEN_KIEU_MAT_NA, TEN_PHEP,
  type Diem, type HieuUngVung, type KieuHieuUngVung, type MatNaHinh, type PhepMatNa, type VungMatNa,
} from '../../shared/matNaClip';
import { GOI_AI } from '../../shared/congCu';
import { Truot } from './BangHieuUng';
import { CongTac } from './BangCongCu';
import { ThanhViec, useCongCu, viecCua } from './CongCuAi';
import { hoiTaiMoHinh, useMoHinh } from '../MoHinhAi';
import { datMatNa, useMatNa, type CongCuMatNa } from './matNaStore';
import type { ThucHien } from './TrinhDung';

let mucHienTai = '';

const MAC_DINH_HU: Record<KieuHieuUngVung, HieuUngVung> = {
  mo: { kieu: 'mo', manh: 24 }, 'o-vuong': { kieu: 'o-vuong', co: 36 }, mau: { kieu: 'mau', mau: '#000000' },
  chinh: { kieu: 'chinh', sang: 1.15, tuongPhan: 1, baoHoa: 1.2 }, truoc: { kieu: 'truoc' }, cat: { kieu: 'cat' },
};

/** Chạy roto cho các điểm đã bấm rồi gắn thành hình mặt nạ (vùng mới = "vật nằm trước chữ"). Dùng chung cho nút bấm + công cụ Trợ lý. */
export async function chayRoto(mucId: string, duAn: DuAn, thucHien: ThucHien, p: { clip: string; t: number; diem: number[][]; moHinh?: 'tiny' | 'small'; vung?: string; hieuUng?: HieuUngVung; khoaGop?: string | null }) {
  const r = await window.ctlt.rotoChay(mucId, duAn, { clip: p.clip, t: p.t, diem: p.diem, ...(p.moHinh ? { moHinh: p.moHinh } : {}) });
  if (!r.ok || !r.roto) return { ok: false as const, loi: r.loi ?? 'Roto lỗi.', chuaCai: !!r.chuaCai, thieuMoHinh: r.thieuMoHinh };
  const k = thucHien({ loai: 'themMatNa', doiTuong: p.clip, ...(p.vung ? { vung: p.vung } : { hieuUng: p.hieuUng ?? { kieu: 'truoc' }, ten: 'Roto' }), hinh: { kieu: 'roto', roto: r.roto, x: 0.5, y: 0.5, rong: 1, cao: 1 } }, p.khoaGop ?? null);
  if (k.loi) { void window.ctlt.rotoXoa(mucId, r.roto.id); return { ok: false as const, loi: k.loi, chuaCai: false }; }
  return { ok: true as const, id: k.idMoi!, roto: r.roto, do: r.do, thieuMoHinh: undefined };
}

/** Bám một hình mặt nạ theo vật từ giây dựng t ⇒ ghi vệt khoá vị trí. */
export async function bamHinh(mucId: string, duAn: DuAn, thucHien: ThucHien, p: { clip: string; vung: string; hinh: string; t: number; khoaGop?: string | null }) {
  const m = doiTuongMatNa(duAn, p.clip)?.vung.find((v) => v.id === p.vung)?.matNa.find((x) => x.id === p.hinh);
  const tn = giayNguonCua(duAn, p.clip, p.t);
  if (!m || tn === null) return { ok: false as const, loi: 'Không thấy hình mặt nạ ở giây này.' };
  if (m.kieu === 'roto') return { ok: false as const, loi: 'Mặt nạ roto đã bám vật sẵn.' };
  const h = hinhTai(m, tn);
  const r = await window.ctlt.bamMatNa(mucId, duAn, { clip: p.clip, t: p.t, x: h.x, y: h.y, rong: h.rong, cao: h.cao });
  if (!r.ok || !r.khoa) return { ok: false as const, loi: r.loi ?? 'Không bám được.' };
  const khoa = r.khoa.map((q) => ({ t: q.t, x: h.x + q.dx, y: h.y + q.dy, rong: h.rong, cao: h.cao, xoay: h.xoay, ...(h.diem && m.khoa?.some((z) => z.diem) ? { diem: h.diem } : {}) }));
  // Khoá cũ TRƯỚC điểm bắt đầu bám giữ lại; từ đó về sau thay bằng vệt mới.
  const giu = (m.khoa ?? []).filter((q) => q.t < tn - 0.02);
  const k = thucHien({ loai: 'suaMatNa', doiTuong: p.clip, vung: p.vung, hinh: p.hinh, thayDoi: { khoa: [...giu, ...khoa] } }, p.khoaGop ?? null);
  return k.loi ? { ok: false as const, loi: k.loi } : { ok: true as const, soKhoa: khoa.length, den: khoa[khoa.length - 1].t };
}

export function BangMatNa({ duAn, doiTuong, t, thucHien }: { duAn: DuAn; doiTuong: string; t: number; thucHien: ThucHien }) {
  const tt = useMatNa();
  const cc = useCongCu();
  const [loi, datLoi] = useState<string | null>(null);
  const [ban, datBan] = useState(false);
  const dt = doiTuongMatNa(duAn, doiTuong);
  if (!dt) return null;
  const phu = dt.phu;
  const tn = giayNguonCua(duAn, doiTuong, t);
  const dangVe = tt.congCu?.doiTuong === doiTuong ? tt.congCu : null;
  const chonCongCu = (kieu: CongCuMatNa, vung?: string) => { datLoi(null); datMatNa({ congCu: dangVe?.kieu === kieu && dangVe.vung === vung ? null : { kieu, doiTuong, ...(vung ? { vung } : {}) }, diemRoto: [] }); };
  const suaVung = (v: VungMatNa, p: { hieuUng?: Record<string, unknown>; an?: boolean }, khoa: string | null = null) => thucHien({ loai: 'suaMatNa', doiTuong, vung: v.id, ...p }, khoa);
  const suaHinh = (v: VungMatNa, m: MatNaHinh, thayDoi: Record<string, unknown>, khoa: string | null = null) => thucHien({ loai: 'suaMatNa', doiTuong, vung: v.id, hinh: m.id, thayDoi }, khoa);
  const mh = useMoHinh();
  // Roto chạy được khi có cả thư viện SAM 2 lẫn model SAM 2.1 tiny (trình quản lý model).
  const coRoto = cc?.goi.roto === 'xong' && mh?.ds.find((x) => x.id === 'sam2.1-tiny')?.tinhTrang === 'co';
  const viecCai = viecCua(cc, (x) => x.id === 'cai-roto' && x.giai === 'chay');
  const viecRoto = viecCua(cc, (x) => x.loai === 'roto' && (x.giai === 'chay' || x.giai === 'cho'));
  const roto = async () => {
    if (!dangVe || tn === null) return;
    datBan(true);
    datMatNa({ dangRoto: true });
    const p = { clip: doiTuong, t, diem: tt.diemRoto, ...(dangVe.vung ? { vung: dangVe.vung } : {}) };
    let r = await chayRoto(mucHienTai, duAn, thucHien, p);
    // Thiếu model / thư viện ⇒ hỏi tải (kèm dung lượng); người dùng đồng ý và tải xong thì chạy lại.
    if (!r.ok && r.thieuMoHinh?.length && await hoiTaiMoHinh(r.thieuMoHinh)) r = await chayRoto(mucHienTai, duAn, thucHien, p);
    datBan(false);
    datMatNa({ dangRoto: false, ...(r.ok ? { congCu: null, diemRoto: [] } : {}) });
    datLoi(r.ok ? null : r.loi);
  };
  const bam = async (v: VungMatNa, m: MatNaHinh) => {
    datBan(true);
    const r = await bamHinh(mucHienTai, duAn, thucHien, { clip: doiTuong, vung: v.id, hinh: m.id, t });
    datBan(false);
    datLoi(r.ok ? null : r.loi);
  };
  return (
    <div className="nhom-thuoc-tinh" aria-label="Mặt nạ">
      <div className="thuoc-tinh" style={{ paddingTop: 4 }}>
        <label>Mặt nạ</label>
        <div className="hang" style={{ flexWrap: 'wrap', gap: 6 }}>
          {(['chu-nhat', 'elip', 'duong'] as const).map((k) => (
            <button key={k} className="nut nho" aria-pressed={dangVe?.kieu === k && !dangVe.vung} disabled={tn === null} onClick={() => chonCongCu(k)} data-goi-y={k === 'duong' ? 'Bấm từng điểm trên khung xem, bấm đúp hoặc Enter để khép kín' : 'Kéo trên khung xem để vẽ'}>{TEN_KIEU_MAT_NA[k]}</button>
          ))}
          {!phu && <button className="nut nho" aria-pressed={dangVe?.kieu === 'roto' && !dangVe.vung} disabled={tn === null} onClick={() => chonCongCu('roto')} data-goi-y="Bấm 1–3 điểm vào vật trên khung xem — SAM 2 chạy trên máy, miễn phí">Roto AI</button>}
        </div>
        {tn === null && <span className="rong goi-y">Đưa đầu phát vào {phu ? 'video phủ' : 'clip'} này để vẽ mặt nạ.</span>}
        {dangVe?.kieu === 'roto' && (
          <div className="rong" style={{ display: 'grid', gap: 6 }}>
            {!coRoto ? (
              <>
                <span className="goi-y">Chưa cài Roto AI — vẫn dùng được mặt nạ vẽ tay. {GOI_AI.roto.moTa} ({GOI_AI.roto.dungLuong})</span>
                <span className="hang"><button className="nut nho" disabled={cc?.goi.roto === 'dang-cai'} onClick={() => void hoiTaiMoHinh(['sam2.1-tiny'])}>Tải Roto AI (SAM 2)</button></span>
                {viecCai && <ThanhViec v={viecCai} />}
                {cc?.loiGoi.roto && <span className="goi-y">{cc.loiGoi.roto}</span>}
              </>
            ) : (
              <>
                <span className="goi-y">Bấm vào vật trên khung xem (giữ ⌥ khi bấm = điểm KHÔNG thuộc vật). Đã bấm {tt.diemRoto.length} điểm.</span>
                <span className="hang" style={{ gap: 6 }}>
                  <button className="nut nho" disabled={ban || !tt.diemRoto.some((p) => p[2] !== 0)} onClick={() => void roto()}>{ban ? 'Đang roto…' : 'Chạy roto'}</button>
                  <button className="nut nho trong" disabled={ban || !tt.diemRoto.length} onClick={() => datMatNa({ diemRoto: [] })}>Bấm lại</button>
                </span>
                {viecRoto && <ThanhViec v={viecRoto} />}
              </>
            )}
          </div>
        )}
        {loi && <span className="rong goi-y" role="alert">{loi}</span>}
      </div>
      {dt.vung.map((v, i) => (
        <div key={v.id} className="thuoc-tinh" style={{ paddingTop: 2 }} aria-label={`Vùng mặt nạ ${v.id}`}>
          <label>{v.ten || `Vùng ${i + 1}`}</label>
          <div className="hang" style={{ gap: 6 }}>
            {phu ? <span className="goi-y">Chỉ giữ phần trong vùng</span> : (
              <select className="o-nhap" value={v.hieuUng.kieu} aria-label="Hiệu ứng trong vùng" onChange={(e) => suaVung(v, { hieuUng: MAC_DINH_HU[e.target.value as KieuHieuUngVung] })}>
                {HIEU_UNG_CLIP.map((k) => <option key={k} value={k}>{TEN_HIEU_UNG_VUNG[k]}</option>)}
              </select>
            )}
            <CongTac bat={!v.an} doi={(b) => suaVung(v, { an: !b })} nhan="Bật vùng mặt nạ" />
            <button className="nut nguy nho" aria-label="Xoá vùng mặt nạ" onClick={() => { thucHien({ loai: 'xoaMatNa', doiTuong, vung: v.id }); if (tt.sua?.vung === v.id) datMatNa({ sua: null }); }}>Xoá</button>
          </div>
          {v.hieuUng.kieu === 'mo' && <Truot nhan="Độ mờ nhoè" gt={v.hieuUng.manh} min={1} max={120} buoc={1} hs={1} doi={(x) => suaVung(v, { hieuUng: { manh: Math.max(1, x) } }, `mn-hu-${v.id}`)} />}
          {v.hieuUng.kieu === 'o-vuong' && <Truot nhan="Cỡ ô" gt={v.hieuUng.co} min={4} max={120} buoc={1} hs={1} doi={(x) => suaVung(v, { hieuUng: { co: Math.max(4, x) } }, `mn-hu-${v.id}`)} />}
          {v.hieuUng.kieu === 'mau' && (
            <>
              <label>Màu tô</label>
              <div className="hang"><input type="color" value={v.hieuUng.mau} aria-label="Màu tô vùng" onChange={(e) => suaVung(v, { hieuUng: { mau: e.target.value } }, `mn-hu-${v.id}`)} /></div>
            </>
          )}
          {v.hieuUng.kieu === 'chinh' && (['sang', 'tuongPhan', 'baoHoa'] as const).map((f) => (
            <Truot key={f} nhan={f === 'sang' ? 'Sáng' : f === 'tuongPhan' ? 'Tương phản' : 'Bão hoà'} gt={(v.hieuUng as { sang: number; tuongPhan: number; baoHoa: number })[f]} min={0} max={2} buoc={0.01} doi={(x) => suaVung(v, { hieuUng: { [f]: x } }, `mn-hu-${v.id}`)} />
          ))}
          {v.matNa.map((m) => {
            const dangSua = tt.sua?.doiTuong === doiTuong && tt.sua.vung === v.id && tt.sua.hinh === m.id;
            const coKhoaTai = tn !== null && !!m.khoa?.some((k) => Math.abs(k.t - tn) < 0.02);
            return (
              <div key={m.id} className="rong" style={{ display: 'grid', gap: 4 }} aria-label={`Hình mặt nạ ${m.id}`}>
                <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
                  <button className="nut nho" aria-pressed={dangSua} onClick={() => datMatNa({ sua: dangSua ? null : { doiTuong, vung: v.id, hinh: m.id }, congCu: null })} data-goi-y="Hiện tay nắm trên khung xem để dời / co / xoay">{TEN_KIEU_MAT_NA[m.kieu]}</button>
                  <select className="o-nhap" style={{ width: 'auto' }} value={m.phep} aria-label="Phép ghép hình" onChange={(e) => suaHinh(v, m, { phep: e.target.value as PhepMatNa })}>
                    {(Object.keys(TEN_PHEP) as PhepMatNa[]).map((k) => <option key={k} value={k}>{TEN_PHEP[k]}</option>)}
                  </select>
                  <CongTac bat={m.dao} doi={(b) => suaHinh(v, m, { dao: b })} nhan="Đảo mặt nạ" /><span className="goi-y">Đảo</span>
                  <button className="nut nho trong" aria-label="Xoá hình mặt nạ" onClick={() => thucHien({ loai: 'xoaMatNa', doiTuong, vung: v.id, hinh: m.id })}>Xoá</button>
                </div>
                {dangSua && (
                  <div className="thuoc-tinh" style={{ padding: 0 }}>
                    <Truot nhan="Mềm viền" gt={m.mem} min={0} max={200} buoc={1} hs={1} doi={(x) => suaHinh(v, m, { mem: x }, `mn-mem-${m.id}`)} />
                    <Truot nhan="Mở / thu" gt={m.no} min={-80} max={80} buoc={1} hs={1} doi={(x) => suaHinh(v, m, { no: x }, `mn-no-${m.id}`)} />
                    <Truot nhan="Độ đậm" gt={m.doMo} min={0} max={1} buoc={0.01} doi={(x) => suaHinh(v, m, { doMo: x }, `mn-dm-${m.id}`)} />
                    {m.kieu === 'chu-nhat' && <Truot nhan="Bo góc" gt={m.bo} min={0} max={1} buoc={0.01} doi={(x) => suaHinh(v, m, { bo: x }, `mn-bo-${m.id}`)} />}
                    {m.kieu !== 'roto' && (
                      <>
                        <label>Khoá</label>
                        <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
                          <button className="nut nho" disabled={tn === null} onClick={() => thucHien({ loai: 'datKhoaMatNa', doiTuong, vung: v.id, hinh: m.id, t, ...(coKhoaTai ? { xoa: true } : {}) })}>{coKhoaTai ? 'Bỏ khoá tại đây' : 'Đặt khoá tại đây'}</button>
                          {!!m.khoa?.length && <button className="nut nho trong" onClick={() => thucHien({ loai: 'datKhoaMatNa', doiTuong, vung: v.id, hinh: m.id, t, xoa: 'tat-ca' })}>Bỏ {m.khoa.length} khoá</button>}
                          {!phu && <button className="nut nho" disabled={ban || tn === null} onClick={() => void bam(v, m)} data-goi-y="Bám vật dưới tâm mặt nạ từ đầu phát tới hết clip (trên máy)">{ban ? 'Đang bám…' : 'Bám theo vật'}</button>}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          <span className="rong hang" style={{ gap: 6, flexWrap: 'wrap' }}>
            <span className="goi-y">Thêm hình:</span>
            {(['chu-nhat', 'elip', 'duong'] as const).map((k) => <button key={k} className="nut nho trong" aria-pressed={dangVe?.kieu === k && dangVe.vung === v.id} disabled={tn === null} onClick={() => chonCongCu(k, v.id)}>{TEN_KIEU_MAT_NA[k]}</button>)}
          </span>
        </div>
      ))}
    </div>
  );
}

// ── Lớp vẽ / tay nắm trên khung xem ──────────────────────────────────────────────────────────────────────────

export function LopMatNa({ duAn, t, fw, fh, chon, thucHien, mucId }: { duAn: DuAn; t: number; fw: number; fh: number; chon: string | null; thucHien: ThucHien; mucId: string }) {
  mucHienTai = mucId;
  const tt = useMatNa();
  const goc = useRef<HTMLDivElement>(null);
  const [nhap, datNhap] = useState<Diem[] | null>(null);
  const c = tt.congCu;
  const nhapRef = useRef(nhap);
  nhapRef.current = nhap;

  const diemTu = (e: { clientX: number; clientY: number }): Diem => {
    const r = goc.current!.getBoundingClientRect();
    return [(e.clientX - r.left) / fw, (e.clientY - r.top) / fh];
  };
  const them = (hinh: Record<string, unknown>, diemKhung?: Diem[]) => {
    if (!c) return;
    const r = thucHien({ loai: 'themMatNa', doiTuong: c.doiTuong, ...(c.vung ? { vung: c.vung } : {}), hinh, ...(diemKhung ? { diemKhung } : {}) });
    datNhap(null);
    if (r.idMoi) { const [vung, h] = r.idMoi.split('/'); datMatNa({ congCu: null, sua: { doiTuong: c.doiTuong, vung, hinh: h } }); } else datMatNa({ congCu: null });
  };
  const khepDuong = () => { const ds = nhapRef.current; if (ds && ds.length >= 3) them({ kieu: 'duong', cong: false }, ds); else datNhap(null); };

  useEffect(() => {
    if (!c && !tt.sua) return undefined;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { datMatNa({ congCu: null, sua: null, diemRoto: [] }); datNhap(null); }
      if (e.key === 'Enter' && c?.kieu === 'duong') khepDuong();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [c, tt.sua]); // eslint-disable-line react-hooks/exhaustive-deps
  // Đổi chọn sang thứ khác ⇒ thôi sửa.
  useEffect(() => { if (tt.sua && chon !== tt.sua.doiTuong) datMatNa({ sua: null }); if (tt.congCu && chon !== tt.congCu.doiTuong) datMatNa({ congCu: null }); }, [chon]); // eslint-disable-line react-hooks/exhaustive-deps

  const nhan = (e: React.PointerEvent) => {
    if (!c) return;
    e.stopPropagation();
    e.preventDefault();
    const p = diemTu(e);
    if (c.kieu === 'roto') { if (!tt.dangRoto) datMatNa({ diemRoto: [...tt.diemRoto, [Math.round(p[0] * 1e4) / 1e4, Math.round(p[1] * 1e4) / 1e4, e.altKey ? 0 : 1]].slice(-8) }); return; }
    if (c.kieu === 'duong') {
      const ds = nhapRef.current ?? [];
      if (ds.length >= 3 && Math.hypot((p[0] - ds[0][0]) * fw, (p[1] - ds[0][1]) * fh) < 10) { khepDuong(); return; }
      if (e.detail >= 2) { khepDuong(); return; }
      datNhap([...ds, p]);
      return;
    }
    let ds: Diem[] = [p, p];
    datNhap(ds);
    const di = (ev: PointerEvent) => { ds = [p, diemTu(ev)]; datNhap(ds); };
    const tha = () => {
      window.removeEventListener('pointermove', di);
      window.removeEventListener('pointerup', tha);
      const q = ds[1];
      const nho = Math.hypot((q[0] - p[0]) * fw, (q[1] - p[1]) * fh) < 6;
      them(nho ? { kieu: c.kieu, x: p[0], y: p[1], rong: 0.2, cao: (0.2 * fw) / fh } : { kieu: c.kieu, x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2, rong: Math.abs(q[0] - p[0]), cao: Math.abs(q[1] - p[1]) });
    };
    window.addEventListener('pointermove', di);
    window.addEventListener('pointerup', tha);
  };

  // Hình đang sửa + viền mọi hình của đối tượng đang chọn.
  const dt = chon ? doiTuongMatNa(duAn, chon) : null;
  const tn = chon ? giayNguonCua(duAn, chon, t) : null;
  const sua = tt.sua && dt && tn !== null ? dt.vung.find((v) => v.id === tt.sua!.vung)?.matNa.find((m) => m.id === tt.sua!.hinh) ?? null : null;
  const vien = dt && tn !== null && (tt.sua || c) ? dt.vung.flatMap((v) => v.matNa.map((m) => ({ v, m, ds: daGiacMatNa(m, tn, fw, fh) }))).filter((x) => x.ds) : [];

  const keo = (e: React.PointerEvent, kieu: 'doi' | 'co' | 'xoay' | number) => {
    if (!sua || !tt.sua || tn === null) return;
    e.stopPropagation();
    e.preventDefault();
    const { doiTuong, vung, hinh } = tt.sua;
    const h0 = hinhTai(sua, tn);
    const p0 = diemTu(e);
    const khoa = `mn-keo-${hinh}-${String(kieu)}-${Date.now()}`;
    const coKhoa = !!sua.khoa?.length;
    const ghi = (td: Record<string, unknown>) => (coKhoa ? thucHien({ loai: 'datKhoaMatNa', doiTuong, vung, hinh, t, thayDoi: td }, khoa) : thucHien({ loai: 'suaMatNa', doiTuong, vung, hinh, thayDoi: td }, khoa));
    const a = (h0.xoay * Math.PI) / 180;
    // Điểm khung ⇒ toạ độ cục bộ của hộp (px, đã bỏ xoay).
    const cucBo = (p: Diem): Diem => { const dx = (p[0] - h0.x) * fw; const dy = (p[1] - h0.y) * fh; return [dx * Math.cos(-a) - dy * Math.sin(-a), dx * Math.sin(-a) + dy * Math.cos(-a)]; };
    const di = (ev: PointerEvent) => {
      const p = diemTu(ev);
      if (kieu === 'doi') ghi({ x: h0.x + p[0] - p0[0], y: h0.y + p[1] - p0[1] });
      else if (kieu === 'co') { const l = cucBo(p); ghi({ rong: Math.max(0.01, (Math.abs(l[0]) * 2) / fw), cao: Math.max(0.01, (Math.abs(l[1]) * 2) / fh) }); }
      else if (kieu === 'xoay') ghi({ xoay: Math.round((Math.atan2((p[1] - h0.y) * fh, (p[0] - h0.x) * fw) * 180) / Math.PI + 90) });
      else { const l = cucBo(p); ghi({ diem: (h0.diem ?? []).map((d, j): Diem => (j === kieu ? [l[0] / (h0.rong * fw) + 0.5, l[1] / (h0.cao * fh) + 0.5] : d)) }); }
    };
    const tha = () => { window.removeEventListener('pointermove', di); window.removeEventListener('pointerup', tha); };
    window.addEventListener('pointermove', di);
    window.addEventListener('pointerup', tha);
  };

  if (!c && !vien.length) return null;
  const hs = sua && tn !== null && sua.kieu !== 'roto' ? hinhTai(sua, tn) : null;
  const a = hs ? (hs.xoay * Math.PI) / 180 : 0;
  const ra = (lx: number, ly: number): Diem => (hs ? [hs.x * fw + lx * Math.cos(a) - ly * Math.sin(a), hs.y * fh + lx * Math.sin(a) + ly * Math.cos(a)] : [0, 0]);
  const gocHop = hs ? ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([sx, sy]) => ra((sx * hs.rong * fw) / 2, (sy * hs.cao * fh) / 2)) : [];
  const tayXoay = hs ? ra(0, (-hs.cao * fh) / 2 - 22) : null;
  const diemTay = hs && sua?.kieu === 'duong' && (hs.diem?.length ?? 99) <= 24 ? (hs.diem ?? []).map((d) => ra((d[0] - 0.5) * hs.rong * fw, (d[1] - 0.5) * hs.cao * fh)) : [];
  return (
    <div ref={goc} style={{ position: 'absolute', inset: 0, pointerEvents: c ? 'auto' : 'none', cursor: c ? 'crosshair' : undefined }} onPointerDown={nhan} aria-label={c ? 'Vùng vẽ mặt nạ' : 'Mặt nạ'}>
      <svg width={fw} height={fh} style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}>
        {vien.map(({ v, m, ds }) => {
          const dang = sua === m;
          return (
            <polygon key={`${v.id}/${m.id}`} points={ds!.map((p) => `${p[0]},${p[1]}`).join(' ')} fill="transparent" stroke="var(--nhan)" strokeWidth={dang ? 2 : 1} strokeDasharray={dang ? undefined : '5 4'}
              style={{ pointerEvents: c ? 'none' : 'all', cursor: dang ? 'move' : 'pointer' }}
              onPointerDown={(e) => { if (dang) keo(e, 'doi'); else { e.stopPropagation(); datMatNa({ sua: { doiTuong: chon!, vung: v.id, hinh: m.id } }); } }} />
          );
        })}
        {hs && !c && (
          <>
            {tayXoay && <line x1={ra(0, (-hs.cao * fh) / 2)[0]} y1={ra(0, (-hs.cao * fh) / 2)[1]} x2={tayXoay[0]} y2={tayXoay[1]} stroke="var(--nhan)" strokeWidth={1} />}
            {tayXoay && <circle cx={tayXoay[0]} cy={tayXoay[1]} r={5} fill="var(--nhan)" style={{ pointerEvents: 'all', cursor: 'grab' }} onPointerDown={(e) => keo(e, 'xoay')}><title>Xoay</title></circle>}
            {gocHop.map((p, i) => <rect key={i} x={p[0] - 4} y={p[1] - 4} width={8} height={8} fill="var(--nhan)" style={{ pointerEvents: 'all', cursor: 'nwse-resize' }} onPointerDown={(e) => keo(e, 'co')} />)}
            {diemTay.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={4} fill="var(--nen-1, var(--nhan))" stroke="var(--nhan)" strokeWidth={2} style={{ pointerEvents: 'all', cursor: 'crosshair' }} onPointerDown={(e) => keo(e, i)} />)}
          </>
        )}
        {nhap && c?.kieu === 'duong' && <polyline points={nhap.map((p) => `${p[0] * fw},${p[1] * fh}`).join(' ')} fill="none" stroke="var(--nhan)" strokeWidth={2} strokeDasharray="5 4" />}
        {nhap && c?.kieu === 'duong' && nhap.map((p, i) => <circle key={i} cx={p[0] * fw} cy={p[1] * fh} r={i === 0 ? 5 : 3} fill="var(--nhan)" />)}
        {nhap && c && c.kieu !== 'duong' && c.kieu !== 'roto' && (() => {
          const [p, q] = nhap;
          const x = Math.min(p[0], q[0]) * fw, y = Math.min(p[1], q[1]) * fh, w = Math.abs(q[0] - p[0]) * fw, h = Math.abs(q[1] - p[1]) * fh;
          return c.kieu === 'elip' ? <ellipse cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} fill="none" stroke="var(--nhan)" strokeWidth={2} strokeDasharray="5 4" /> : <rect x={x} y={y} width={w} height={h} fill="none" stroke="var(--nhan)" strokeWidth={2} strokeDasharray="5 4" />;
        })()}
        {c?.kieu === 'roto' && tt.diemRoto.map((p, i) => (
          <g key={i}>
            <circle cx={p[0] * fw} cy={p[1] * fh} r={6} fill={p[2] === 0 ? 'transparent' : 'var(--nhan)'} stroke="var(--nhan)" strokeWidth={2} />
            {p[2] === 0 && <line x1={p[0] * fw - 4} y1={p[1] * fh} x2={p[0] * fw + 4} y2={p[1] * fh} stroke="var(--nhan)" strokeWidth={2} />}
          </g>
        ))}
      </svg>
    </div>
  );
}
