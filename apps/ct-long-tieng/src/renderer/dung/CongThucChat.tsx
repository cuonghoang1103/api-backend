/**
 * Chip CÔNG THỨC trên khung chat Trợ lý AI (M2): 12 công thức dựng sẵn + "Công thức của tôi" (lưu từ tin đã gửi, đặt
 * tên, kéo thả thứ tự, sửa, xoá, xuất / nhập tệp JSON). Lưu bền ở userData qua `window.ctlt.congThuc*`.
 * App đề xuất "Lưu thành công thức?" khi thấy một yêu cầu lặp lại (so khớp mờ ở `shared/congThuc.ts › nenGoiYLuu`).
 * Tình trạng chạy được của chip lấy từ công cụ `danh_sach_cong_thuc` (cùng đường với MCP) ⇒ chip mờ kèm lý do.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CONG_THUC_SAN, doiCho, idMoi, nenGoiYLuu, tenGoiY, type CheDoCongThuc, type CongThucCuaToi, type KetQuaKiem,
} from '../../shared/congThuc';
import { Icon } from '../Hinh';
import { goiCongCu } from './troLyCongCu';

export interface ChipCongThuc extends KetQuaKiem { id: string; ten: string; moTa: string; cuaToi: boolean; cheDo: CheDoCongThuc; prompt: string }
export interface CauGui { cau: string; cheDo: CheDoCongThuc; n: number }

const KHOA_LICH_SU = 'ctlt-tro-ly-lich-su-gui';
const KHOA_DA_BO = 'ctlt-cong-thuc-da-bo';
const docLs = (k: string): string[] => { try { const x = JSON.parse(localStorage.getItem(k) ?? '[]'); return Array.isArray(x) ? x.filter((s) => typeof s === 'string') : []; } catch { return []; } };
const ghiLs = (k: string, ds: string[], max: number) => localStorage.setItem(k, JSON.stringify(ds.slice(-max)));

export function CongThucChat({ ban, coNao, lamMoi, cauVuaGui, yeuCauLuu, onChay }: {
  ban: boolean;
  coNao: boolean;
  /** Đổi số ⇒ tải lại tình trạng chip (sau mỗi lượt / mỗi lần chạy). */
  lamMoi: number;
  /** Câu người dùng vừa gửi (để ghi lịch sử + đề xuất lưu). */
  cauVuaGui: CauGui | null;
  /** Bấm "Lưu thành công thức" trên một tin đã gửi. */
  yeuCauLuu: CauGui | null;
  onChay: (c: ChipCongThuc) => void;
}) {
  const [cuaToi, datCuaToi] = useState<CongThucCuaToi[]>([]);
  const [tinhTrang, datTinhTrang] = useState<Map<string, KetQuaKiem>>(new Map());
  const [lyDo, datLyDo] = useState<{ id: string; chu: string } | null>(null);
  const [goiY, datGoiY] = useState<CauGui | null>(null);
  const [form, datForm] = useState<{ id: string | null; ten: string; prompt: string; cheDo: CheDoCongThuc } | null>(null);
  const [quanLy, datQuanLy] = useState(false);
  const [mo, datMo] = useState(() => localStorage.getItem('ctlt-cong-thuc-mo') !== '0');
  const [bao, datBao] = useState<string | null>(null);
  const keo = useRef<number | null>(null);
  const [keoToi, datKeoToi] = useState<number | null>(null);

  const napCuaToi = useCallback(async () => {
    try { const r = await window.ctlt.congThucDoc(); datCuaToi(r.ds); if (r.canhBao) datBao(r.canhBao); } catch { /* bỏ qua */ }
  }, []);
  const napTinhTrang = useCallback(async () => {
    const r = await goiCongCu('danh_sach_cong_thuc', { coNao });
    const ds = (r.ketQua as { congThuc?: Array<{ id: string } & KetQuaKiem> } | undefined)?.congThuc;
    if (ds) datTinhTrang(new Map(ds.map((c) => [c.id, { chay: c.chay, cach: c.cach ?? null, ...(c.lyDo ? { lyDo: c.lyDo } : {}) }])));
  }, [coNao]);
  useEffect(() => { void napCuaToi(); }, [napCuaToi]);
  useEffect(() => { void napTinhTrang(); }, [napTinhTrang, lamMoi, cuaToi]);

  const luuDs = async (ds: CongThucCuaToi[], thongBao?: string) => {
    datCuaToi(ds);
    const r = await window.ctlt.congThucGhi(ds);
    if (!r.ok) { datBao(`Không lưu được: ${r.loi ?? 'lỗi lạ'}`); void napCuaToi(); return; }
    if (r.ds) datCuaToi(r.ds);
    datBao(thongBao ?? null);
  };

  // Ghi lịch sử câu đã gửi + đề xuất lưu khi lặp lại.
  useEffect(() => {
    if (!cauVuaGui) return;
    const ls = docLs(KHOA_LICH_SU);
    const daCo = [...CONG_THUC_SAN.map((c) => c.ten), ...cuaToi.flatMap((c) => [c.ten, c.prompt])];
    if (nenGoiYLuu(ls, cauVuaGui.cau, daCo, docLs(KHOA_DA_BO))) datGoiY(cauVuaGui);
    ghiLs(KHOA_LICH_SU, [...ls, cauVuaGui.cau], 80);
  }, [cauVuaGui]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (yeuCauLuu) { datForm({ id: null, ten: tenGoiY(yeuCauLuu.cau), prompt: yeuCauLuu.cau, cheDo: yeuCauLuu.cheDo }); datGoiY(null); }
  }, [yeuCauLuu]);

  const chips: ChipCongThuc[] = [
    ...CONG_THUC_SAN.map((c) => ({ id: c.id, ten: c.ten, moTa: c.moTa, cuaToi: false, cheDo: c.cheDo ?? 'sua' as CheDoCongThuc, prompt: c.prompt })),
    ...cuaToi.map((c) => ({ id: c.id, ten: c.ten, moTa: c.prompt, cuaToi: true, cheDo: c.cheDo, prompt: c.prompt })),
  ].map((c) => ({ ...c, ...(tinhTrang.get(c.id) ?? { chay: coNao, cach: coNao ? 'ai' as const : null, lyDo: coNao ? undefined : 'Đang kiểm…' }) }));

  const bam = (c: ChipCongThuc) => {
    if (ban) return;
    if (!c.chay) { datLyDo(lyDo?.id === c.id ? null : { id: c.id, chu: c.lyDo ?? 'Chưa chạy được.' }); return; }
    datLyDo(null);
    onChay(c);
  };

  const luuForm = async () => {
    if (!form) return;
    const ten = form.ten.trim();
    const prompt = form.prompt.trim();
    if (!ten || !prompt) { datBao('Cần tên và nội dung yêu cầu.'); return; }
    const ds = form.id
      ? cuaToi.map((c) => (c.id === form.id ? { ...c, ten, prompt, cheDo: form.cheDo } : c))
      : [...cuaToi, { id: idMoi(), ten, prompt, cheDo: form.cheDo, taoLuc: Date.now() }];
    datForm(null);
    await luuDs(ds, form.id ? `Đã sửa "${ten}".` : `Đã lưu công thức "${ten}" — bấm chip để chạy lại.`);
  };
  const xoa = (c: CongThucCuaToi) => { if (window.confirm(`Xoá công thức "${c.ten}"?`)) void luuDs(cuaToi.filter((x) => x.id !== c.id), `Đã xoá "${c.ten}".`); };
  const tha = (den: number) => {
    const tu = keo.current;
    keo.current = null;
    datKeoToi(null);
    if (tu !== null && tu !== den) void luuDs(doiCho(cuaToi, tu, den));
  };
  const xuat = async () => {
    const r = await window.ctlt.congThucXuat();
    if (r.ok) datBao(`Đã xuất ${r.so} công thức ra ${r.tep}.`); else if (r.loi) datBao(r.loi);
  };
  const nhap = async () => {
    const r = await window.ctlt.congThucNhap();
    if (!r.ok) { if (r.loi) datBao(`Không nhập được: ${r.loi}`); return; }
    if (r.ds) datCuaToi(r.ds);
    datBao(`Đã nhập ${r.them ?? 0} công thức${r.trung ? `, bỏ ${r.trung} trùng` : ''}${r.boQua ? `, bỏ ${r.boQua} mục hỏng` : ''}.`);
  };

  return (
    <div className="cong-thuc-chat" style={{ margin: '0 12px 6px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
        <button className="nut trong nho" aria-expanded={mo} onClick={() => { datMo(!mo); localStorage.setItem('ctlt-cong-thuc-mo', mo ? '0' : '1'); }} data-goi-y="Việc hay dùng — bấm là chạy, cả công thức là một bước ⌘Z">
          {mo ? Icon.xuong(11) : Icon.len(11)} Công thức
        </button>
        <span style={{ flex: 1 }} />
        <button className="nut trong nho" aria-expanded={quanLy} onClick={() => datQuanLy((x) => !x)} data-goi-y="Công thức của tôi: sửa, xoá, kéo thả thứ tự, xuất / nhập tệp">
          Của tôi{cuaToi.length ? ` (${cuaToi.length})` : ''}
        </button>
      </div>
      {mo && (
        <div role="toolbar" aria-label="Công thức bấm nhanh" style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
          {chips.map((c) => (
            <button
              key={c.id} className="nut nho" data-cong-thuc={c.id} aria-disabled={!c.chay || ban || undefined}
              data-goi-y={c.chay ? `${c.moTa}${c.cach === 'truc-tiep' ? ' · chạy thẳng, không cần AI' : ' · Trợ lý AI làm'} · một bước ⌘Z` : c.lyDo}
              style={{ opacity: c.chay && !ban ? 1 : 0.45, ...(c.cuaToi ? { borderStyle: 'dashed' } : {}) }}
              onClick={() => bam(c)}
            >{c.ten}</button>
          ))}
        </div>
      )}
      {lyDo && <div className="goi-y" role="status" style={{ marginTop: 2 }}>{lyDo.chu}</div>}
      {goiY && !form && (
        <div className="goi-y" role="status" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
          <span>Bạn hay gửi yêu cầu này — lưu thành công thức?</span>
          <button className="nut nho" onClick={() => { datForm({ id: null, ten: tenGoiY(goiY.cau), prompt: goiY.cau, cheDo: goiY.cheDo }); datGoiY(null); }}>Lưu</button>
          <button className="nut trong nho" onClick={() => { ghiLs(KHOA_DA_BO, [...docLs(KHOA_DA_BO), goiY.cau], 50); datGoiY(null); }}>Thôi</button>
        </div>
      )}
      {form && (
        <div className="thuoc-tinh" role="group" aria-label={form.id ? 'Sửa công thức' : 'Lưu thành công thức'} style={{ marginTop: 6 }}>
          <input className="o-nhap rong" value={form.ten} maxLength={40} placeholder="Tên công thức" aria-label="Tên công thức" autoFocus
            onChange={(e) => datForm({ ...form, ten: e.target.value })} onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter') void luuForm(); if (e.key === 'Escape') datForm(null); }} />
          <textarea className="o-nhap rong" rows={3} value={form.prompt} maxLength={4000} aria-label="Yêu cầu gửi Trợ lý"
            onChange={(e) => datForm({ ...form, prompt: e.target.value })} onKeyDown={(e) => e.stopPropagation()} style={{ fontSize: 'var(--co-12)' }} />
          <div className="rong hang">
            <button className="nut nho xuat" onClick={() => void luuForm()}>{form.id ? 'Lưu thay đổi' : 'Lưu công thức'}</button>
            <button className="nut trong nho" onClick={() => datForm(null)}>Huỷ</button>
          </div>
        </div>
      )}
      {quanLy && (
        <div className="nhom-tt" style={{ marginTop: 6, padding: '6px 0' }} aria-label="Công thức của tôi">
          {!cuaToi.length && <div className="goi-y" style={{ padding: '2px 0 6px' }}>Chưa có. Gửi một yêu cầu rồi bấm “Lưu thành công thức” dưới tin đó.</div>}
          {cuaToi.map((c, i) => (
            <div
              key={c.id} draggable data-cong-thuc-cua-toi={c.id}
              onDragStart={(e) => { keo.current = i; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', c.id); }}
              onDragOver={(e) => { if (keo.current !== null) { e.preventDefault(); datKeoToi(i); } }}
              onDragLeave={() => datKeoToi((x) => (x === i ? null : x))}
              onDrop={(e) => { e.preventDefault(); tha(i); }}
              onDragEnd={() => { keo.current = null; datKeoToi(null); }}
              style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '3px 0', borderTop: keoToi === i ? '2px solid var(--nhan)' : '2px solid transparent', cursor: 'grab' }}
            >
              <span aria-hidden style={{ color: 'var(--chu-mo)' }}>{Icon.danhSach(12)}</span>
              <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 'var(--co-12)' }} title={c.prompt}>{c.ten}</span>
              <button className="nut trong nho vuong" aria-label={`Lên: ${c.ten}`} disabled={i === 0} onClick={() => void luuDs(doiCho(cuaToi, i, i - 1))}>{Icon.len(11)}</button>
              <button className="nut trong nho vuong" aria-label={`Xuống: ${c.ten}`} disabled={i === cuaToi.length - 1} onClick={() => void luuDs(doiCho(cuaToi, i, i + 1))}>{Icon.xuong(11)}</button>
              <button className="nut trong nho" onClick={() => datForm({ id: c.id, ten: c.ten, prompt: c.prompt, cheDo: c.cheDo })}>Sửa</button>
              <button className="nut trong nho vuong" aria-label={`Xoá: ${c.ten}`} onClick={() => xoa(c)}>{Icon.xoa(11)}</button>
            </div>
          ))}
          <div className="hang" style={{ display: 'flex', gap: 6, marginTop: 6 }}>
            <button className="nut nho" disabled={!cuaToi.length} onClick={() => void xuat()}>{Icon.taiVe(12)} Xuất tệp</button>
            <button className="nut nho" onClick={() => void nhap()}>{Icon.taiLen(12)} Nhập tệp</button>
          </div>
        </div>
      )}
      {bao && <div className="goi-y" role="status" style={{ marginTop: 4 }}>{bao}</div>}
    </div>
  );
}
