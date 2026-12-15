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
                : `${kho.muc.length} mục · kho lõi trong app: ${kho.soMucLoi ? `${kho.soMucLoi} mục` : 'không có'} · kho trên máy: ${kho.thuMuc}.`}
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
      {ds.map((x) => (
        <div className="dong" key={x.id}>
          <div className="mo-ta">
            <b>{x.nguon?.ten ?? x.id}</b>
            <small>
              {x.giayPhep.join(', ') || x.nguon?.giayPhep || 'Không rõ giấy phép'} · {x.soMuc} mục{x.soLoi ? ` (${x.soLoi} trong app)` : ''}
              {' · '}{x.nguon?.yeuCauGhiNguon ? 'BẮT BUỘC ghi nguồn' : 'không cần ghi nguồn'}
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
