/**
 * K3 — AI hình ảnh trên máy: bảng LÀM NÉT / KHỬ NHIỄU / SIÊU NÉT của clip (`NetCuaClip`) và nút BÁM THEO mặt / vật của lớp
 * (`BamTheoLop`). Mọi thay đổi là lệnh (datNet / datVetBam ⇒ ⌘Z được); phần nặng chạy ở main qua `window.ctlt.hinhAi`.
 * Hai hàm `chayBamTheo` / `chaySieuNet` dùng chung với công cụ Trợ lý (congCu/hinhAi.ts) — một đường duy nhất.
 */
import { useEffect, useState } from 'react';
import type { Clip, DuAn, Lop } from '../../shared/duAn';
import type { KetQuaBamTheo, KetQuaSieuNet, ViecHinhAi } from '../../shared/hinhAi';
import { ID_SIEU_NET } from '../../shared/moHinhK3';
import { hoiTaiMoHinh } from '../MoHinhAi';
import { CongTac } from './BangCongCu';
import { ThanhViec, useCongCu, viecCua } from './CongCuAi';
import type { ThucHien } from './TrinhDung';

/** Bám lớp theo mặt / vật rồi ghi vệt khoá (một bước ⌘Z). */
export async function chayBamTheo(mucId: string, duAn: DuAn, thucHien: ThucHien, p: ViecHinhAi['bam-theo']['vao'], khoaGop: string | null = null): Promise<KetQuaBamTheo & { soKhoa?: number }> {
  const r = await window.ctlt.hinhAi(mucId, duAn, 'bam-theo', p);
  if (!r.ok || !r.khoa) return r;
  const k = thucHien({ loai: 'datVetBam', id: p.lop, khoa: r.khoa }, khoaGop);
  if (k.loi) return { ok: false, loi: k.loi };
  return { ...r, soKhoa: r.khoa.length };
}

/**
 * Dựng tệp siêu nét cho clip. Thiếu model / thư viện ⇒ mở hộp hỏi tải của trình quản lý model (người dùng bấm Tải) rồi chạy lại;
 * `hoi: false` (Trợ lý) ⇒ chỉ báo thiếu.
 */
export async function chaySieuNet(mucId: string, duAn: DuAn, p: ViecHinhAi['sieu-net']['vao'], hoi = true): Promise<KetQuaSieuNet> {
  const r = await window.ctlt.hinhAi(mucId, duAn, 'sieu-net', p);
  if (r.ok || !hoi || !(r.thieuMoHinh?.length || r.thieuGoi)) return r;
  if (!(await hoiTaiMoHinh(r.thieuMoHinh?.length ? r.thieuMoHinh : [ID_SIEU_NET]))) return r;
  return window.ctlt.hinhAi(mucId, duAn, 'sieu-net', p);
}

const pt = (x: number) => `${Math.round(x * 100)}%`;

export function NetCuaClip({ clip, duAn, mucId, thucHien }: { clip: Clip; duAn: DuAn; mucId: string; thucHien: ThucHien }) {
  const cc = useCongCu();
  const [daCo, datDaCo] = useState<boolean | null>(null);
  const [mau, datMau] = useState<{ truoc: string; sau: string; giay: number } | null>(null);
  const [ban, datBan] = useState<string | null>(null);
  const [loi, datLoi] = useState<string | null>(null);
  const net = clip.net;
  const viec = viecCua(cc, (v) => v.loai === 'sieu-net' && v.mucId === mucId);
  const dangChay = viec?.giai === 'chay' || viec?.giai === 'cho';
  const khoaTt = `${clip.id}|${clip.a}|${clip.b}|${net?.sieuNet ? 1 : 0}|${net?.khuNhieu ?? 0}|${viec?.giai ?? ''}`;
  useEffect(() => {
    let con = true;
    if (!net?.sieuNet) { datDaCo(null); return; }
    void window.ctlt.hinhAi(mucId, duAn, 'trang-thai', {}).then((ds) => { if (con) datDaCo(ds.find((x) => x.clip === clip.id)?.daCo ?? false); });
    return () => { con = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [khoaTt, mucId]);
  const dat = (p: { khuNhieu?: number; lamNet?: number; sieuNet?: boolean }, khoa: string | null = null) => thucHien({ loai: 'datNet', id: clip.id, ...p }, khoa);
  const lam = async (ten: string, f: () => Promise<{ ok: boolean; loi?: string }>) => {
    datBan(ten); datLoi(null);
    try { const r = await f(); if (!r.ok && r.loi !== 'Đã huỷ.') datLoi(r.loi ?? 'Không chạy được.'); } finally { datBan(null); }
  };
  const xemThu = () => lam('mau', async () => {
    let r = await window.ctlt.hinhAi(mucId, duAn, 'khung-sieu-net', { clip: clip.id });
    if (!r.ok && (r.thieuMoHinh?.length || r.thieuGoi) && (await hoiTaiMoHinh(r.thieuMoHinh?.length ? r.thieuMoHinh : [ID_SIEU_NET]))) r = await window.ctlt.hinhAi(mucId, duAn, 'khung-sieu-net', { clip: clip.id });
    if (r.ok && r.truoc && r.sau) datMau({ truoc: r.truoc, sau: r.sau, giay: r.giay ?? 0 });
    return r;
  });
  const dung = () => lam('dung', () => chaySieuNet(mucId, duAn, { clip: clip.id }));
  return (
    <div className="nhom-tt">
      <h3>Làm nét · khử nhiễu</h3>
      <div className="thuoc-tinh">
        <label>Khử nhiễu</label>
        <div className="hang">
          <input type="range" min={0} max={1} step={0.05} value={net?.khuNhieu ?? 0} aria-label="Khử nhiễu" onChange={(e) => dat({ khuNhieu: Number(e.target.value) }, `net-kn-${clip.id}`)} />
          <output>{pt(net?.khuNhieu ?? 0)}</output>
        </div>
        <label>Làm nét</label>
        <div className="hang">
          <input type="range" min={0} max={1} step={0.05} value={net?.lamNet ?? 0} aria-label="Làm nét" onChange={(e) => dat({ lamNet: Number(e.target.value) }, `net-ln-${clip.id}`)} />
          <output>{pt(net?.lamNet ?? 0)}</output>
        </div>
        <label>Siêu nét AI</label>
        <div className="hang">
          <CongTac bat={!!net?.sieuNet} doi={(b) => dat({ sieuNet: b })} nhan="Siêu nét AI ×2 (Real-ESRGAN)" />
          <span className="goi-y">{!net?.sieuNet ? '×2 bằng Real-ESRGAN, chạy trên máy' : daCo ? 'Đã dựng — bản xuất dùng bản siêu nét' : dangChay ? 'Đang dựng…' : 'Chưa dựng — bản xuất vẫn dùng nguồn'}</span>
        </div>
        {net?.sieuNet && (
          <span className="rong hang" style={{ gap: 6, flexWrap: 'wrap' }}>
            <button className="nut nho" disabled={!!ban || dangChay} onClick={() => void xemThu()}>{ban === 'mau' ? 'Đang thử…' : 'Xem thử một khung'}</button>
            {!daCo && !dangChay && <button className="nut chinh nho" disabled={!!ban} onClick={() => void dung()}>Dựng bản siêu nét</button>}
            {dangChay && viec && <button className="nut nho" onClick={() => void window.ctlt.hinhAi(mucId, duAn, 'huy-sieu-net', { id: viec.id })}>Huỷ</button>}
            {daCo && !dangChay && <button className="nut trong nho" disabled={!!ban} onClick={() => void lam('xoa', async () => { const r = await window.ctlt.hinhAi(mucId, duAn, 'xoa-sieu-net', { clip: clip.id }); datDaCo(false); return r; })}>Xoá bản đã dựng</button>}
          </span>
        )}
        {net?.sieuNet && viec && (dangChay || viec.giai === 'loi') && <div className="rong"><ThanhViec v={viec} /></div>}
        {loi && <small className="rong goi-y" style={{ color: 'var(--do)' }}>{loi}</small>}
        {mau && (
          <div className="rong" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <figure style={{ margin: 0 }}><img src={mau.truoc} alt="Khung gốc phóng thường" style={{ width: '100%', display: 'block' }} /><figcaption className="goi-y">Gốc (phóng thường)</figcaption></figure>
            <figure style={{ margin: 0 }}><img src={mau.sau} alt="Khung siêu nét" style={{ width: '100%', display: 'block' }} /><figcaption className="goi-y">Siêu nét · {mau.giay.toFixed(1).replace('.', ',')} s/khung (gồm nạp mô hình)</figcaption></figure>
          </div>
        )}
      </div>
    </div>
  );
}

export function BamTheoLop({ lop, duAn, mucId, thucHien }: { lop: Lop; duAn: DuAn; mucId: string; thucHien: ThucHien }) {
  const [ban, datBan] = useState<'mat' | 'vat' | null>(null);
  const [tin, datTin] = useState<{ loi?: boolean; chu: string } | null>(null);
  const [coXoay, datCoXoay] = useState(true);
  const chay = async (theo: 'mat' | 'vat') => {
    datBan(theo); datTin(null);
    try {
      const r = await chayBamTheo(mucId, duAn, thucHien, { lop: lop.id, theo, coGian: true, xoay: coXoay });
      datTin(r.ok ? { chu: `Đã bám: ${r.soKhoa} khoá · rung ${r.do?.rungTruoc} ⇒ ${r.do?.rungSau} px${r.do?.mat ? ` · ${r.do.mat} khung mất dấu` : ''}. Sửa tay từng khoá ở mục Keyframe.` } : { loi: true, chu: r.loi ?? 'Không bám được.' });
    } finally { datBan(null); }
  };
  return (
    <div className="nhom-tt">
      <h3>Bám theo</h3>
      <div className="thuoc-tinh">
        <span className="rong hang" style={{ gap: 6, flexWrap: 'wrap' }}>
          <button className="nut nho" disabled={!!ban} onClick={() => void chay('mat')}>{ban === 'mat' ? 'Đang dò mặt…' : 'Bám theo mặt'}</button>
          <button className="nut nho" disabled={!!ban} onClick={() => void chay('vat')}>{ban === 'vat' ? 'Đang bám…' : 'Bám theo vật dưới lớp'}</button>
          {!!lop.khoa?.length && <button className="nut trong nho" disabled={!!ban} onClick={() => { thucHien({ loai: 'xoaKhoa', id: lop.id }); datTin(null); }}>Bỏ bám</button>}
        </span>
        <label>Xoay theo mặt</label>
        <div className="hang"><CongTac bat={coXoay} doi={datCoXoay} nhan="Xoay theo độ nghiêng của mặt" /><span className="goi-y">cỡ + góc đi theo mặt; lớp giữ khoảng cách với mặt</span></div>
        {tin && <small className="rong goi-y" style={tin.loi ? { color: 'var(--do)' } : undefined}>{tin.chu}</small>}
      </div>
    </div>
  );
}
