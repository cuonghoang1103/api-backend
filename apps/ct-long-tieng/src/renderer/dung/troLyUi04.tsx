/**
 * Mảnh giao diện 0.4 của khung Trợ lý AI (UI04-TROLY). Chỉ hiện khi <html> mang class `ui-04` (cờ do khung UI04 bật/tắt,
 * ở đây chỉ ĐỌC class); tắt lớp ⇒ TroLyAi vẽ y như 0.3.1. Style: `src/renderer/ui04-troly.css` (mọi rule dưới html.ui-04).
 */
import { useEffect, useState, type ReactNode } from 'react';
import { Icon } from '../Hinh';
import { chuTienDo, gioPhut, mmss, tienDoLuot, type ChipGoiY, type LuotTroLy, type TtBuoc, type VungSua } from './troLyBuoc';
import type { DongThayDoi } from './troLyKeHoach';
import '../ui04-troly.css';

const laUi04 = (): boolean => typeof document !== 'undefined' && document.documentElement.classList.contains('ui-04');

/** Theo dõi class `ui-04` trên <html> (bật/tắt lúc chạy ⇒ vẽ lại ngay). */
export function useUi04(): boolean {
  const [bat, datBat] = useState(laUi04);
  useEffect(() => {
    const quan = new MutationObserver(() => datBat(laUi04()));
    quan.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    datBat(laUi04());
    return () => quan.disconnect();
  }, []);
  return bat;
}

const nen = (con: ReactNode, s = 14) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{con}</svg>
);
export const IconTl = {
  xong: (s?: number) => nen(<path d="m5 12.5 4.5 4.5L19 7.5" />, s),
  loi: (s?: number) => nen(<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5v5.5M12 16.5v.01" /></>, s),
  dung: (s?: number) => nen(<rect x="6.5" y="6.5" width="11" height="11" rx="1.5" fill="currentColor" stroke="none" />, s),
  xem: (s?: number) => nen(<><rect x="3.5" y="5.5" width="17" height="13" rx="1.5" /><path d="m10.5 9.5 4 2.5-4 2.5z" fill="currentColor" /></>, s),
  thuGon: (s?: number) => nen(<path d="M4 9h16M4 15h10" />, s),
  moRong: (s?: number) => nen(<><path d="M4 6h16M4 12h16M4 18h16" /></>, s),
};

/** Dấu trạng thái một bước: vòng quay (đang) · dấu tích (xong) · chấm than (lỗi) · ô vuông (đã dừng). */
export function DauBuoc({ tt }: { tt: TtBuoc }) {
  const ten = { dang: 'Đang chạy', xong: 'Xong', loi: 'Lỗi', dung: 'Đã dừng' }[tt];
  return (
    <span className={`dau-buoc ${tt}`} role="img" aria-label={ten} title={ten}>
      {tt === 'dang' ? <span className="quay" /> : tt === 'xong' ? IconTl.xong(12) : tt === 'loi' ? IconTl.loi(12) : IconTl.dung(10)}
    </span>
  );
}

/** Dòng thời gian nhỏ dưới tin nhắn. */
export const GioTin = ({ luc }: { luc?: number }) => (luc ? <time className="gio-tin" dateTime={new Date(luc).toISOString()}>{gioPhut(luc)}</time> : null);

/** Khối "Trợ lý đang làm": tiến độ (bước i/n, % nếu biết), việc đang làm, nút Dừng (Esc). */
export function KhoiDangLam({ luot, dung, dangDung }: { luot: LuotTroLy | null; dung: () => void; dangDung: boolean }) {
  const td = luot ? tienDoLuot(luot) : { i: 0 };
  return (
    <div className="khoi-dang-lam" role="status" aria-live="polite" aria-label="Trợ lý đang làm">
      <div className="hang-dau">
        <span className="dau-buoc dang"><span className="quay" /></span>
        <b>{dangDung ? 'Đang dừng…' : 'Đang làm'}</b>
        <span className="tien-do so">{chuTienDo(td)}{td.phanTram !== undefined ? ` · ${td.phanTram}%` : ''}</span>
        <span className="gian" />
        <button className="nut nho nut-dung" onClick={dung} disabled={dangDung} data-goi-y="Dừng trợ lý (Esc)" aria-label="Dừng trợ lý (Esc)">
          {IconTl.dung(10)} Dừng
        </button>
      </div>
      {td.dangLam && <div className="viec-dang">{td.dangLam}</div>}
      <div className={`tl-thanh${td.phanTram === undefined ? ' chay' : ''}`} aria-hidden="true">
        <span style={td.phanTram !== undefined ? { width: `${Math.max(4, td.phanTram)}%` } : undefined} />
      </div>
    </div>
  );
}

/** Thẻ kết quả cuối một lượt: tình trạng + Hoàn tác lượt + Xem chỗ sửa. */
export function TheKetQua({ luot, vung, coDoi, ban, hoanTac, xem, phu, thayDoi = [], canhBao = [] }: {
  luot: LuotTroLy; vung: VungSua | null; coDoi: boolean; ban: boolean; hoanTac: () => void; xem: () => void;
  /** AIDIFF2112: bảng thay đổi của lượt (troLyKeHoach.ts) + cảnh báo chữ chồng. */
  thayDoi?: DongThayDoi[]; canhBao?: string[];
  /** L4b: nút So sánh + khung trước/sau (PhienBanTroLy.tsx) khi lượt đã lưu phiên bản. */
  phu?: ReactNode;
}) {
  const n = luot.buoc.length;
  const giay = luot.ketThuc ? Math.max(1, Math.round((luot.ketThuc - luot.batDau) / 1000)) : 0;
  const soLoi = luot.buoc.filter((b) => b.tt === 'loi').length;
  const dauDung = luot.buoc.findIndex((b) => b.tt === 'dung');
  const chu = luot.ketQua === 'dung'
    ? `Đã dừng${dauDung >= 0 ? ` ở bước ${dauDung + 1}` : n ? ` sau ${n} bước` : ''}`
    : luot.ketQua === 'loi' ? 'Dừng vì lỗi' : 'Xong';
  return (
    <div className={`the-ket-qua ${luot.ketQua ?? ''}${luot.daHoan ? ' da-hoan' : ''}`} role="group" aria-label="Kết quả lượt trợ lý">
      <div className="hang-dau">
        <DauBuoc tt={luot.ketQua === 'dung' ? 'dung' : luot.ketQua === 'loi' ? 'loi' : 'xong'} />
        <b>{chu}</b>
        <span className="meta so">{n ? `${n} bước` : 'không gọi công cụ'}{soLoi ? ` · ${soLoi} lỗi` : ''}{giay ? ` · ${giay} s` : ''}</span>
      </div>
      {luot.daHoan ? (
        <div className="meta">Đã hoàn tác lượt này. ⇧⌘Z để làm lại.</div>
      ) : coDoi ? (
        <>
        {thayDoi.length > 0 && (
          <details className="bang-thay-doi" open={thayDoi.length <= 6}>
            <summary>Đã đổi {thayDoi.length} mục — cả lượt là MỘT bước ⌘Z</summary>
            <ul aria-label="Thay đổi của lượt">
              {thayDoi.map((d, i) => <li key={i} data-loai={d.loai}>{d.chu}</li>)}
            </ul>
          </details>
        )}
        {canhBao.map((c, i) => <div key={i} className="meta canh-bao-chong" role="alert">⚠ {c}</div>)}
        <div className="hang-nut">
          <button className="nut nho" disabled={ban} onClick={hoanTac} data-goi-y="Gỡ toàn bộ thay đổi của lượt này (một bước ⌘Z)" aria-label="Hoàn tác lượt này">
            {Icon.hoanTac(12)} Bỏ thay đổi
          </button>
          {vung && (
            <button className="nut trong nho" onClick={xem} data-goi-y={vung.toanBai ? 'Phát từ đầu' : `Phát từ ngay trước chỗ vừa sửa (${mmss(vung.a)})`} aria-label="Xem chỗ vừa sửa">
              {IconTl.xem(13)} {vung.toanBai ? 'Xem từ đầu' : `Xem ${mmss(vung.a)}`}
            </button>
          )}
        </div>
        </>
      ) : (
        <div className="meta">Bản dựng không đổi.</div>
      )}
      {phu}
    </div>
  );
}

/** Chip gợi ý: bấm là ĐIỀN vào ô nhập (không gửi ngay). */
export function ChipGoiYUi04({ ds, chon, ngang }: { ds: ChipGoiY[]; chon: (c: ChipGoiY) => void; ngang?: boolean }) {
  return (
    <div className={`chip-goi-y${ngang ? ' ngang' : ''}`} role="list" aria-label="Câu lệnh mẫu">
      {ds.map((c) => (
        <button key={c.nhan} role="listitem" className="chip-tl" onClick={() => chon(c)} aria-label={`Điền câu mẫu: ${c.nhan}`}>{c.nhan}</button>
      ))}
    </div>
  );
}
