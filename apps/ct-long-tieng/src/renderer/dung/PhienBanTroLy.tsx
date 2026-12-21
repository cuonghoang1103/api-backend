/**
 * L4b — giao diện PHIÊN BẢN THEO LƯỢT AI trong khung Trợ lý (CHỈ khi bật ui-04; TroLyAi chỉ gắn các mảnh này ở nhánh
 * ui04 ⇒ tắt lớp là 0.3.1 y nguyên). Style: `src/renderer/ui04-troly.css` (mọi rule dưới html.ui-04).
 *  - NutSoSanh: nút "So sánh" trên thẻ kết quả lượt ⇒ khung trước/sau tại chỗ sửa + danh sách khác biệt.
 *  - DanhSachPhienBan: mọi bản của dự án (mới nhất trước), mỗi bản So sánh / Quay về.
 *  - Quay về: hỏi xác nhận tại chỗ ⇒ MỘT lệnh `quayVePhienBan` (⌘Z được), không xoá phiên bản nào.
 *  - Xoá (16/12): từng bản (nút thùng rác) hoặc "Xoá tất cả" — hỏi xác nhận tại chỗ, KHÔNG đổi dự án, KHÔNG vào ⌘Z
 *    (không hoàn tác được). Xoá bản đang mở So sánh ⇒ đóng khung đó. AI không có đường gọi (chỉ nút này).
 *  - Sửa tay (16/12, PBTAY): nút "Lưu phiên bản" (nhãn tuỳ chọn, ⌥⌘S ở trình dựng) + điểm mốc tự lưu; mỗi bản có chip
 *    LOẠI (Lượt AI / Công thức / Sửa tay / Tự lưu / Claude Code); So sánh / Quay về / Xoá dùng chung. Logic: `phienBanTay.ts`,
 *    chuỗi lệnh ghi của Claude Code ngoài app: `phienBanNgoai.ts`.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '../Hinh';
import { dongHo, dongTomTat, loaiPhienBan, motDong, tieuDePhienBan, type MetaPhienBan, type NguonPhienBan, type PhienBan } from '../../shared/phienBan';
import { cauXacNhanQuayVe, cauXacNhanXoa, gioPhienBan, moTaTrangThai, veKhungSoSanh, xoaPhienBanUi, type BenPb, type KhungSoSanh, type MucXoaPb } from './phienBanDung';
import { cauKetQuaLuuTay, theoDoiCua, type TrangThaiSuaTay } from './phienBanTay';

const laTay = (n: NguonPhienBan) => n === 'sua-tay' || n === 'tu-luu';
/** Chip loại bản: class theo nhóm để CSS tô (ui04-troly.css). */
export function ChipLoai({ nguon }: { nguon: NguonPhienBan }) {
  // Claude Code ngoài app (PBMCP) cũng là một lượt AI: cùng màu chip, nhãn riêng "Claude Code".
  const nhom = nguon === 'cuongmini' || nguon === 'mcp-ngoai' ? 'ai' : nguon;
  return <span className={`pb-loai pb-loai-${nhom}`}>{loaiPhienBan(nguon)}</span>;
}

const nen = (con: ReactNode, s = 14) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{con}</svg>
);
export const IconPb = {
  soSanh: (s?: number) => nen(<><rect x="3.5" y="5.5" width="7.5" height="13" rx="1.2" /><rect x="13" y="5.5" width="7.5" height="13" rx="1.2" /></>, s),
  phienBan: (s?: number) => nen(<><path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4.5v3.8h3.8" /><path d="M12 8v4.3l2.8 1.7" /></>, s),
  /** Dấu trang có dấu cộng: lưu một phiên bản. */
  luu: (s?: number) => nen(<><path d="M6.5 3.5h11v17l-5.5-4-5.5 4z" /><path d="M12 7.5v5M9.5 10h5" /></>, s),
};

/** Quay về: một hàm (TroLyAi) nhận bản đã đọc + bên (TRƯỚC / SAU chuỗi lệnh; thiếu = SAU), trả lỗi nếu có. */
export type QuayVe = (pb: PhienBan, ben?: BenPb) => string | null;

/** Khung so sánh một phiên bản: hai khung hình cùng giây + khác biệt + Quay về (có xác nhận). */
export function KhungSoSanhPb({ mucId, id, quayVe, dong }: { mucId: string; id: string; quayVe: QuayVe; dong?: () => void }) {
  const [pb, datPb] = useState<PhienBan | null | 'loi'>(null);
  const [khung, datKhung] = useState<KhungSoSanh | null>(null);
  const [hoi, datHoi] = useState<BenPb | null>(null);
  const [bao, datBao] = useState<string | null>(null);
  useEffect(() => {
    let con = true;
    void window.ctlt.phienBanDoc(mucId, id).then((x) => {
      if (!con) return;
      datPb(x ?? 'loi');
      if (x) void veKhungSoSanh(mucId, x).then((k) => { if (con) datKhung(k); });
    });
    return () => { con = false; };
  }, [mucId, id]);
  if (pb === 'loi') return <div className="pb-so-sanh"><p className="pb-meta">Không đọc được phiên bản này (tệp đã bị xoá hoặc hỏng).</p></div>;
  if (!pb) return <div className="pb-so-sanh" aria-busy="true"><p className="pb-meta">Đang mở phiên bản…</p></div>;
  const dong1 = dongTomTat(pb.tomTat);
  return (
    <div className="pb-so-sanh" role="group" aria-label={`So sánh trước và sau phiên bản lúc ${gioPhienBan(pb.luc)}`}>
      <div className="pb-hai-khung">
        {(['truoc', 'sau'] as const).map((k) => (
          <figure key={k} className="pb-khung">
            {khung?.[k] ? <img src={khung[k]!} alt={k === 'truoc' ? 'Khung hình trước' : 'Khung hình sau'} /> : <span className="pb-cho">{khung ? 'Không vẽ được' : 'Đang vẽ…'}</span>}
            <figcaption><b>{k === 'truoc' ? 'Trước' : 'Sau'}</b> <span className="so">{dongHo(k === 'truoc' ? pb.tomTat.daiTruoc : pb.tomTat.daiSau)}</span></figcaption>
          </figure>
        ))}
      </div>
      {khung && <p className="pb-meta">{khung.toanBai ? 'Đổi toàn bài — khung' : 'Khung tại chỗ sửa'} ở giây {khung.t.toFixed(1).replace('.', ',')}{khung.loi ? ` · ${khung.loi}` : ''}</p>}
      <ul className="pb-khac" aria-label="Khác biệt">
        {laTay(pb.nguon)
          ? <li>{pb.soLenh > 0 ? `${pb.soLenh} lệnh sửa tay` : 'Lưu tay'} kể từ phiên bản trước</li>
          : pb.soLenh > 0 && <li>{pb.soLenh} lệnh · {pb.soBuoc} bước công cụ</li>}
        {dong1.map((x) => <li key={x}>{x}</li>)}
        {pb.tomTat.chiTiet.map((x) => <li key={`c-${x}`} className="pb-chi-tiet">{x}</li>)}
      </ul>
      {bao && <p className="pb-meta" role="status">{bao}</p>}
      {hoi ? (
        <div className="pb-xac-nhan" role="alertdialog" aria-label="Xác nhận quay về phiên bản">
          <span>{cauXacNhanQuayVe(pb, hoi)}</span>
          <div className="hang-nut">
            <button className="nut nho" autoFocus onClick={() => { const b = hoi; const l = quayVe(pb, b); datHoi(null); datBao(l ?? `Đã quay về bản ${b === 'truoc' ? 'TRƯỚC' : 'SAU'} (${moTaTrangThai(b === 'truoc' ? pb.truoc : pb.sau)}). ⌘Z để trở lại.`); }}>Quay về</button>
            <button className="nut trong nho" onClick={() => datHoi(null)}>Huỷ</button>
          </div>
        </div>
      ) : (
        <div className="hang-nut" style={{ flexWrap: 'wrap' }}>
          {/* PBTRUOC 21/12: hai đích rõ ràng — bản tự lưu có SAU ≈ hiện tại, muốn về trạng thái cũ phải chọn TRƯỚC. */}
          <button className="nut nho" style={{ whiteSpace: 'normal', textAlign: 'left', maxWidth: '100%' }} onClick={() => datHoi('truoc')} data-goi-y={`Về trạng thái TRƯỚC chuỗi lệnh: ${moTaTrangThai(pb.truoc)}`} aria-label={`Quay về bản trước ${gioPhienBan(pb.luc)}, ${moTaTrangThai(pb.truoc)}`}>
            {Icon.quayLai(12)} Về bản TRƯỚC ({moTaTrangThai(pb.truoc)})
          </button>
          <button className="nut nho" style={{ whiteSpace: 'normal', textAlign: 'left', maxWidth: '100%' }} onClick={() => datHoi('sau')} data-goi-y={`Về trạng thái SAU chuỗi lệnh: ${moTaTrangThai(pb.sau)}`} aria-label={`Quay về bản sau ${gioPhienBan(pb.luc)}, ${moTaTrangThai(pb.sau)}`}>
            {Icon.quayLai(12)} Về bản SAU ({moTaTrangThai(pb.sau)})
          </button>
          {dong && <button className="nut trong nho" onClick={dong} aria-label="Đóng so sánh">Đóng</button>}
        </div>
      )}
    </div>
  );
}

/** Nút "So sánh" (thẻ kết quả lượt) + khung so sánh mở ngay dưới. */
export function NutSoSanh({ mucId, id, quayVe }: { mucId: string; id: string; quayVe: QuayVe }) {
  const [mo, datMo] = useState(false);
  return (
    <>
      <div className="hang-nut">
        <button className="nut trong nho" aria-expanded={mo} onClick={() => datMo(!mo)} data-goi-y="Xem trước / sau lượt này" aria-label="So sánh trước và sau lượt này">
          {IconPb.soSanh(13)} {mo ? 'Ẩn so sánh' : 'So sánh'}
        </button>
      </div>
      {mo && <KhungSoSanhPb mucId={mucId} id={id} quayVe={quayVe} />}
    </>
  );
}

/** Hộp xác nhận xoá ngay trong khung (như Quay về). */
function XacNhanXoa({ cau, nhan, ban, xoa, huy }: { cau: string; nhan: string; ban: boolean; xoa: () => void; huy: () => void }) {
  return (
    <div className="pb-xac-nhan pb-xoa" role="alertdialog" aria-label={nhan} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); huy(); } }}>
      <span>{cau}</span>
      <div className="hang-nut">
        <button className="nut nguy nho" autoFocus disabled={ban} onClick={xoa}>{Icon.xoa(12)} {ban ? 'Đang xoá…' : 'Xoá'}</button>
        <button className="nut trong nho" disabled={ban} onClick={huy}>Huỷ</button>
      </div>
    </div>
  );
}

/** Số sửa tay chưa lưu của trình dựng đang mở (cập nhật theo bộ theo dõi). */
function useTrangThaiSuaTay(mucId: string): TrangThaiSuaTay | null {
  const [tt, datTt] = useState<TrangThaiSuaTay | null>(() => theoDoiCua(mucId)?.trangThai() ?? null);
  useEffect(() => {
    const td = theoDoiCua(mucId);
    if (!td) { datTt(null); return; }
    datTt(td.trangThai());
    return td.nghe(() => datTt(td.trangThai()));
  }, [mucId]);
  return tt;
}

/** Hàng "Lưu phiên bản": nhãn tuỳ chọn, Enter lưu, Esc huỷ. */
function LuuTay({ mucId, xong, huy }: { mucId: string; xong: (bao: string, loi: boolean) => void; huy: () => void }) {
  const [nhan, datNhan] = useState('');
  const [ban, datBan] = useState(false);
  const o = useRef<HTMLInputElement>(null);
  useEffect(() => { o.current?.focus(); }, []);
  const luu = async () => {
    const td = theoDoiCua(mucId);
    if (!td) { xong('Mở trình dựng của video này để lưu phiên bản.', true); return; }
    datBan(true);
    const r = await td.luuTay(nhan);
    datBan(false);
    xong(cauKetQuaLuuTay(r, gioPhienBan), !r.ok);
  };
  return (
    <form className="pb-luu-tay" aria-label="Lưu phiên bản hiện tại" onSubmit={(e) => { e.preventDefault(); if (!ban) void luu(); }}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); huy(); } }}>
      <input
        ref={o} className="o-nhap" value={nhan} maxLength={120} disabled={ban} onChange={(e) => datNhan(e.target.value)}
        placeholder="Nhãn (tuỳ chọn), vd. Bản gửi duyệt" aria-label="Nhãn phiên bản (tuỳ chọn)"
      />
      <button type="submit" className="nut nho" disabled={ban}>{ban ? 'Đang lưu…' : 'Lưu'}</button>
      <button type="button" className="nut trong nho" disabled={ban} onClick={huy}>Huỷ</button>
    </form>
  );
}

/** Danh sách phiên bản của dự án (mới nhất trước). `lamMoi` đổi ⇒ đọc lại. `daXoa` báo TroLyAi gỡ nút So sánh của bản đã xoá. */
export function DanhSachPhienBan({ mucId, lamMoi, quayVe, dong, daXoa }: {
  mucId: string; lamMoi: number; quayVe: QuayVe; dong: () => void; daXoa?: (ids: string[], conLai: MetaPhienBan[] | null) => void;
}) {
  const [ds, datDs] = useState<MetaPhienBan[] | null>(null);
  const [tran, datTran] = useState<{ so: number; dungLuong: number } | null>(null);
  const [mo, datMo] = useState<string | null>(null);
  const [hoiXoa, datHoiXoa] = useState<string | null>(null); // id, hoặc '*' = tất cả
  const [dangXoa, datDangXoa] = useState(false);
  const [bao, datBao] = useState<{ chu: string; loi: boolean } | null>(null);
  const [docLai, datDocLai] = useState(0);
  const [moLuu, datMoLuu] = useState(false);
  const suaTay = useTrangThaiSuaTay(mucId);
  // Câu báo thành công tự tắt sau 6 s (không nằm lại gây hiểu nhầm khi có bản mới); câu lỗi giữ tới lần bấm sau.
  useEffect(() => {
    if (!bao || bao.loi) return;
    const h = setTimeout(() => datBao(null), 6000);
    return () => clearTimeout(h);
  }, [bao]);
  useEffect(() => {
    let con = true;
    void window.ctlt.phienBanDs(mucId).then((r) => { if (con) { datDs(r.ds); datTran(r.tran); } }).catch(() => { if (con) datDs([]); });
    return () => { con = false; };
  }, [mucId, lamMoi, docLai]);
  const xoa = async (m: MucXoaPb) => {
    datDangXoa(true);
    const r = await xoaPhienBanUi(mucId, m);
    datDangXoa(false);
    datHoiXoa(null);
    datBao({ chu: r.bao, loi: !r.ok });
    if (r.ds) datDs(r.ds); else datDocLai((x) => x + 1);
    // Bản đang mở So sánh đã mất ⇒ đóng khung đó gọn gàng.
    if (mo && (r.daXoa.includes(mo) || (r.ds && !r.ds.some((x) => x.id === mo)))) datMo(null);
    if (r.daXoa.length || r.ds) daXoa?.(r.daXoa, r.ds);
  };
  return (
    <section className="pb-danh-sach" aria-label="Phiên bản">
      <div className="pb-dau">
        {IconPb.phienBan(14)}
        <b>Phiên bản</b>
        <span className="pb-meta pb-dem" title={tran ? `Tối đa ${tran.so} bản; đầy thì xoá bản cũ nhất` : undefined}>{ds ? `${ds.length}${tran ? `/${tran.so}` : ' bản'}` : ''}</span>
        <span className="gian" />
        <button
          className="nut trong nho pb-nut-luu" aria-expanded={moLuu}
          onClick={() => { datBao(null); datHoiXoa(null); datMoLuu(!moLuu); }}
          aria-label="Lưu phiên bản hiện tại" data-goi-y="Lưu phiên bản hiện tại (⌥⌘S)"
        >{IconPb.luu(12)} Lưu</button>
        {!!ds?.length && (
          <button
            className="nut trong nho pb-xoa-het" aria-expanded={hoiXoa === '*'} disabled={dangXoa}
            onClick={() => { datBao(null); datHoiXoa(hoiXoa === '*' ? null : '*'); }}
            aria-label="Xoá tất cả phiên bản của video này" data-goi-y="Xoá mọi phiên bản (dự án không đổi)"
          >{Icon.xoa(12)} Xoá hết</button>
        )}
        <button className="nut trong nho vuong" onClick={dong} aria-label="Đóng danh sách phiên bản" data-goi-y="Đóng">{Icon.huy(12)}</button>
      </div>
      {!!suaTay?.chuaLuu && !moLuu && (
        <p className="pb-meta pb-chua-luu" role="status">
          {suaTay.chuaLuu} sửa tay chưa lưu — tự lưu khi đủ 5 lệnh và nghỉ 1 phút, hoặc khi đóng dự án.
        </p>
      )}
      {moLuu && <LuuTay mucId={mucId} huy={() => datMoLuu(false)} xong={(chu, loi) => { datMoLuu(false); datBao({ chu, loi }); }} />}
      {hoiXoa === '*' && !!ds?.length && (
        <XacNhanXoa
          cau={cauXacNhanXoa({ tatCa: true, so: ds.length })} nhan="Xác nhận xoá tất cả phiên bản" ban={dangXoa}
          xoa={() => void xoa({ tatCa: true, so: ds.length })} huy={() => datHoiXoa(null)}
        />
      )}
      {bao && <p className={`pb-meta${bao.loi ? ' pb-bao-loi' : ''}`} role={bao.loi ? 'alert' : 'status'}>{bao.chu}</p>}
      {!ds ? <p className="pb-meta">Đang đọc…</p> : !ds.length ? (
        <p className="pb-trong">Lượt trợ lý, công thức và sửa tay đều lưu phiên bản ở đây — bấm Lưu (⌥⌘S) để đánh dấu bản hiện tại.</p>
      ) : (
        <ol className="pb-ds">
          {ds.map((m) => (
            <li key={m.id} className={mo === m.id ? 'mo' : ''}>
              <div className="pb-hang">
                <time className="so" dateTime={new Date(m.luc).toISOString()}>{gioPhienBan(m.luc)}</time>
                <div className="pb-noi">
                  <span className="pb-cau" title={tieuDePhienBan(m)}>{tieuDePhienBan(m)}</span>
                  <span className="pb-meta pb-meta-loai"><ChipLoai nguon={m.nguon} /><span className="pb-cau-chu">{motDong(m)}</span></span>
                </div>
                <button className="nut trong nho" aria-expanded={mo === m.id} onClick={() => datMo(mo === m.id ? null : m.id)} aria-label={`So sánh phiên bản ${gioPhienBan(m.luc)}`} data-goi-y="So sánh trước / sau, quay về">
                  {IconPb.soSanh(13)} {mo === m.id ? 'Ẩn' : 'So sánh'}
                </button>
                <button
                  className="nut trong nho vuong pb-nut-xoa" aria-expanded={hoiXoa === m.id} disabled={dangXoa}
                  onClick={() => { datBao(null); datHoiXoa(hoiXoa === m.id ? null : m.id); }}
                  aria-label={`Xoá phiên bản ${gioPhienBan(m.luc)}`} data-goi-y="Xoá phiên bản này"
                >{Icon.xoa(13)}</button>
              </div>
              {hoiXoa === m.id && (
                <XacNhanXoa
                  cau={cauXacNhanXoa({ id: m.id, luc: m.luc })} nhan={`Xác nhận xoá phiên bản ${gioPhienBan(m.luc)}`} ban={dangXoa}
                  xoa={() => void xoa({ id: m.id, luc: m.luc })} huy={() => datHoiXoa(null)}
                />
              )}
              {mo === m.id && <KhungSoSanhPb mucId={mucId} id={m.id} quayVe={quayVe} dong={() => datMo(null)} />}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
