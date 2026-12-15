/**
 * Cài đặt › "Giấy phép & ghi nguồn": mọi nguồn tài nguyên của kho (lõi đóng gói trong app + kho trên máy), giấy phép,
 * có phải ghi nguồn không, câu ghi nguồn; văn bản GIAY-PHEP.md đầy đủ. Khi xuất, mục CC-BY được tự ghi nguồn
 * (tệp "— ghi nguồn.txt" cạnh bản xuất + gói đăng bài — shared/khoLoi.ts › ghiNguonChoDuAn).
 */
import { useEffect, useMemo, useState } from 'react';
import type { TrangThaiKho } from '../shared/kho';
import { thongKeNguon } from '../shared/khoLoi';

export function GiayPhepKho() {
  const [kho, datKho] = useState<TrangThaiKho | null>(null);
  const [vanBan, datVanBan] = useState<string | null | undefined>(undefined);
  const [moVanBan, datMoVanBan] = useState(false);
  useEffect(() => { void window.ctlt.kho().then(datKho, () => datKho(null)); }, []);
  const ds = useMemo(() => (kho ? thongKeNguon(kho.muc, kho.nguon ?? {}) : []), [kho]);
  // Mục giấy phép KHÔNG cho mang tệp gốc đi (choPhepPhanPhoiLai: false — Mixkit): dùng trong video xuất được, chép đi thì không.
  const khongPP = useMemo(() => (kho?.muc ?? []).filter((m) => !m.choPhepPhanPhoiLai), [kho]);
  const [moKhongPP, datMoKhongPP] = useState(false);
  const xemVanBan = async () => {
    if (!moVanBan && vanBan === undefined) datVanBan(await window.ctlt.khoGiayPhep());
    datMoVanBan((x) => !x);
  };

  return (
    <section className="nhom">
      <h2>Giấy phép &amp; ghi nguồn</h2>
      <div className="dong">
        <div className="mo-ta">
          <b>Kho tài nguyên</b>
          <small>
            {!kho ? 'Đang đọc kho…'
              : !kho.coKho ? 'Chưa có kho tài nguyên.'
                : `${kho.muc.length} mục · kho lõi trong app: ${kho.soMucLoi ? `${kho.soMucLoi} mục${kho.laKhoLoi ? ' (bộ lõi chuẩn)' : ''}` : 'không có'} · kho trên máy: ${kho.thuMuc}.`}
            {' '}Âm thanh, nhạc, font, sticker, LUT đều miễn phí và hợp pháp. Mục cần ghi nguồn (CC-BY…) được tự ghi khi xuất: tệp “— ghi nguồn.txt” cạnh bản xuất và đoạn ghi nguồn trong gói đăng bài.
          </small>
        </div>
        <button className="nut trong nho" onClick={() => void xemVanBan()}>{moVanBan ? 'Ẩn văn bản' : 'Văn bản giấy phép'}</button>
      </div>
      {moVanBan && (
        <pre className="goi-y" style={{ whiteSpace: 'pre-wrap', maxHeight: 320, overflow: 'auto', margin: 0, padding: '4px 32px 12px', fontSize: 'var(--co-11)' }}>
          {vanBan ?? 'Không tìm thấy GIAY-PHEP.md trong kho.'}
        </pre>
      )}
      {khongPP.length > 0 && (
        <div className="dong">
          <div className="mo-ta">
            <b>Không được phân phối lại: {khongPP.length} mục</b>
            <small>
              Các mục này ({[...new Set(khongPP.map((m) => m.giayPhep || m.nguonId || 'không rõ'))].join(', ')}) chỉ được dùng TRONG video xuất ra. Giấy phép không cho chép tệp gốc đi nơi khác: không gửi kèm khi chia sẻ thư mục dự án, không đưa vào gói, không đăng lại riêng tệp âm thanh. App cảnh báo khi một dự án dùng chúng (Soát / gói đăng bài). Các mục còn lại (CC0, CC BY, OFL, MIT…) mang đi được, kèm ghi nguồn nếu giấy phép yêu cầu.
            </small>
            {moKhongPP && <small style={{ whiteSpace: 'pre-wrap' }}>{khongPP.slice(0, 300).map((m) => `• ${m.tenVi} — ${m.nhomVi ?? m.nhom} (${m.giayPhep || 'không rõ'})`).join('\n')}</small>}
          </div>
          <button className="nut trong nho" onClick={() => datMoKhongPP((x) => !x)}>{moKhongPP ? 'Ẩn danh sách' : 'Xem danh sách'}</button>
        </div>
      )}
      {ds.map((x) => (
        <div className="dong" key={x.id}>
          <div className="mo-ta">
            <b>{x.nguon?.ten ?? x.id}</b>
            <small>
              {x.giayPhep.join(', ') || x.nguon?.giayPhep || 'Không rõ giấy phép'} · {x.soMuc} mục{x.soLoi ? ` (${x.soLoi} trong app)` : ''}
              {' · '}{x.nguon?.yeuCauGhiNguon ? 'BẮT BUỘC ghi nguồn' : 'không cần ghi nguồn'}
              {x.soKhongPhanPhoi ? ` · KHÔNG được phân phối lại${x.soKhongPhanPhoi < x.soMuc ? ` (${x.soKhongPhanPhoi} mục)` : ''} — chỉ dùng trong video xuất` : ''}
              {x.nguon?.url ? ` · ${x.nguon.url}` : ''}
            </small>
            {x.nguon?.ghiChu && <small>{x.nguon.ghiChu}</small>}
            {x.nguon?.cauGhiNguon && <small style={{ whiteSpace: 'pre-wrap' }}>Câu ghi nguồn: {x.nguon.cauGhiNguon}</small>}
          </div>
        </div>
      ))}
    </section>
  );
}
