/**
 * Phụ đề kiểu mạng xã hội: mẫu kiểu phụ đề đốt, phụ đề động từng từ (karaoke / hiện từng từ / nảy) dựng từ mốc từng
 * từ của Whisper, và sửa chữ phụ đề từng câu (ghi lại .srt + mốc từ). Mọi việc đi qua công cụ chung của Trợ lý.
 */
import { useEffect, useRef, useState } from 'react';
import type { DuAn } from '../../shared/duAn';
import { KIEU_CHU_DONG, KIEU_PHU_DE, type KieuChuDongPD } from '../../shared/phuDeDong';
import { docSrt } from '../../shared/srt';
import { goiCongCu } from './troLyCongCu';
import { cauDoi, datNhap, ghepNhap, layNhap, luuNhap, ngheNhap, soChuaLuu, type CauSua } from './phuDeChuaLuu';

const tg = (x: number) => `${Math.floor(x / 60)}:${(x % 60).toFixed(1).padStart(4, '0')}`;

export function PhuDeNangCao({ duAn, mucId, baoToast }: { duAn: DuAn; mucId: string; baoToast: (m: string) => void }) {
  const [dang, datDang] = useState<string | null>(null);
  const [inHoa, datInHoa] = useState(false);
  const [nen, datNen] = useState(false);
  const chay = async (ten: string, ts: unknown, nhan: string) => {
    datDang(nhan);
    const r = await goiCongCu(ten, ts);
    datDang(null);
    baoToast(r.loi ?? (typeof r.ketQua === 'string' ? r.ketQua : 'Xong.'));
  };
  const soDong = duAn.lop.filter((l) => l.ten.startsWith('Phụ đề động')).length;
  return (
    <>
      <h3>Mẫu kiểu phụ đề</h3>
      <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
        {Object.entries(KIEU_PHU_DE).map(([k, v]) => (
          <button key={k} className="nut trong nho" disabled={!!dang} onClick={() => void chay('kieu_phu_de', { mau: k }, v.ten)}>{v.ten}</button>
        ))}
      </div>
      <h3 style={{ padding: '6px 0 0' }}>Phụ đề động từng từ</h3>
      <span className="goi-y">Dựng từ mốc từng từ của “Tạo phụ đề” — khớp cả khi đã cắt / đổi tốc độ. Mỗi cụm 3–5 từ là một lớp chữ sửa được.{soDong ? ` Đang có ${soDong} cụm (dựng lại sẽ thay).` : ''}</span>
      <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
        {(Object.keys(KIEU_CHU_DONG) as KieuChuDongPD[]).map((k) => (
          <button key={k} className="nut nho" disabled={!!dang} onClick={() => void chay('phu_de_dong', { kieu: k, inHoa, nen }, KIEU_CHU_DONG[k].ten)}>{KIEU_CHU_DONG[k].ten}</button>
        ))}
        <label className="hang" style={{ gap: 4 }}><input type="checkbox" checked={inHoa} onChange={(e) => datInHoa(e.target.checked)} /> IN HOA</label>
        <label className="hang" style={{ gap: 4 }}><input type="checkbox" checked={nen} onChange={(e) => datNen(e.target.checked)} /> Nền tối</label>
      </div>
      {dang && <span className="goi-y">Đang làm: {dang}…</span>}
      <SuaCau mucId={mucId} baoToast={baoToast} />
    </>
  );
}

/** Sửa chữ từng câu phụ đề tiếng Việt của video chính (Whisper nghe nhầm tên riêng, thuật ngữ…). Bản nháp chưa lưu nằm ở
 * `phuDeChuaLuu` (sống qua đóng/mở danh sách; hộp xuất hỏi trước khi xuất). Thanh Lưu dính trên đầu danh sách. */
function SuaCau({ mucId, baoToast }: { mucId: string; baoToast: (m: string) => void }) {
  const [cau, datCauTho] = useState<CauSua[] | null>(null);
  const [mo, datMo] = useState(false);
  const [dangLuu, datDangLuu] = useState(false);
  const datCau = (f: (ds: CauSua[]) => CauSua[]) => datCauTho((ds) => { const m = ds ? f(ds) : ds; if (m) datNhap(mucId, m); return m; });
  const nap = async () => {
    const s = await window.ctlt.docPhuDe(mucId, 'vi');
    const doc = s ? docSrt(s).map((c) => ({ a: c.batDau, b: c.ketThuc, chu: c.chu, moi: c.chu })) : [];
    const ghep = ghepNhap(doc, layNhap(mucId));
    datNhap(mucId, ghep);
    datCauTho(ghep);
  };
  useEffect(() => { if (mo) void nap(); }, [mo, mucId]); // eslint-disable-line react-hooks/exhaustive-deps
  // Còn câu chưa lưu khi mục đổi / chưa mở danh sách: vẫn báo (bản nháp giữ trong kho).
  const [, datNhip] = useState(0);
  // Kho nháp bị xoá ở nơi khác (hộp Xuất "Lưu rồi xuất") trong lúc danh sách đang mở ⇒ đọc lại từ đĩa, kẻo vẫn báo "CHƯA LƯU"
  // theo bản sao cũ trong state (đo 21/12 trên bản d281bb312).
  const napRef = useRef(nap);
  napRef.current = nap;
  useEffect(() => ngheNhap(() => { datNhip((n) => n + 1); if (mo && !layNhap(mucId)) void napRef.current(); }), [mo, mucId]);
  const doi = cau ? cauDoi(cau) : [];
  const soNhap = cau ? doi.length : soChuaLuu(mucId);
  const luu = async () => {
    datDangLuu(true);
    const r = await luuNhap(mucId, async (sua) => goiCongCu('sua_phu_de', { sua }));
    datDangLuu(false);
    baoToast(r.loi ?? `Đã lưu ${r.so} câu phụ đề.`);
    if (r.ok) void nap();
  };
  const boSua = () => { datNhap(mucId, null); void nap(); };
  const thanhLuu = (
    <div className="hang" style={{ gap: 6, position: 'sticky', top: 0, zIndex: 1, background: 'var(--mat)', padding: '4px 0' }}>
      <button className="nut chinh nho" disabled={!doi.length || dangLuu} onClick={() => void luu()}>{dangLuu ? 'Đang lưu…' : `Lưu ${doi.length || ''} câu đã sửa`}</button>
      {doi.length > 0 && <button className="nut trong nho" disabled={dangLuu} onClick={boSua}>Bỏ sửa</button>}
      <span className="goi-y" role="status">{doi.length ? `● ${doi.length} câu CHƯA LƯU — preview và bản xuất vẫn dùng câu cũ tới khi bấm Lưu.` : 'Cùng số từ ⇒ giữ mốc từng từ; khác ⇒ rải đều trong câu. Bản cũ giữ đuôi .bak.'}</span>
    </div>
  );
  return (
    <>
      <h3 style={{ padding: '6px 0 0' }}>Sửa chữ phụ đề{soNhap > 0 ? <span className="goi-y" style={{ color: 'var(--vang)' }}> · {soNhap} câu chưa lưu</span> : null}</h3>
      {!mo ? <button className="nut trong nho" onClick={() => datMo(true)}>{soNhap > 0 ? `Mở danh sách câu (${soNhap} câu chưa lưu)` : 'Mở danh sách câu'}</button> : cau === null ? <span className="goi-y">Đang đọc…</span> : !cau.length ? (
        <span className="goi-y">Video chính chưa có phụ đề tiếng Việt — bấm “Tạo phụ đề” ở trên.</span>
      ) : (
        <div style={{ display: 'grid', gap: 4, maxHeight: 360, overflow: 'auto' }}>
          {thanhLuu}
          {cau.map((c, i) => (
            <div key={i} className="hang" style={{ gap: 6, alignItems: 'start' }}>
              <small className="so goi-y" style={{ minWidth: 42 }}>{c.moi.trim() !== c.chu ? '● ' : ''}{tg(c.a)}</small>
              <textarea className="o-nhap" rows={Math.min(3, Math.ceil(c.moi.length / 38))} value={c.moi} aria-label={`Câu ${i + 1}`}
                onKeyDown={(e) => e.stopPropagation()} onChange={(e) => datCau((ds) => ds.map((x, j) => (j === i ? { ...x, moi: e.target.value } : x)))} style={{ flex: 1, resize: 'vertical' }} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
