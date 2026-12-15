/**
 * Cài đặt › Brand kit của kênh (G2): chỉnh tệp brand.json bằng tay (font, bảng màu, logo, intro, outro, lower third,
 * kiểu phụ đề, mẫu mặc định, tự áp cho dự án mới). Mọi thay đổi ghi ngay vào tệp; áp cho dự án đang mở ở thẻ Khung
 * của trình dựng (một bước ⌘Z) hoặc nhờ Trợ lý (ap_brand).
 */
import { useCallback, useEffect, useState } from 'react';
import { moTaBrand, suaBrand, TEP_BRAND, type BrandKit } from '../shared/brand';
import { MAU_DU_AN, type MaMauDuAn } from '../shared/mauDuAn';
import { KIEU_CHU_DONG, KIEU_PHU_DE, type KieuChuDongPD } from '../shared/phuDeDong';
import { CongTac } from './dung/BangCongCu';
import { Icon } from './Hinh';

const GOC: Array<[BrandKit['logo']['viTri'], string]> = [['tren-phai', 'Trên phải'], ['tren-trai', 'Trên trái'], ['duoi-phai', 'Dưới phải'], ['duoi-trai', 'Dưới trái']];
const MAU: Array<[keyof BrandKit['mau'], string]> = [['chinh', 'Chính'], ['phu', 'Phụ'], ['nhan', 'Nhấn'], ['chu', 'Chữ'], ['nen', 'Nền']];

export function BangBrand({ baoToast }: { baoToast: (m: string) => void }) {
  const [b, datB] = useState<BrandKit | null>(null);
  const [thuMuc, datThuMuc] = useState('');
  const nap = useCallback(async () => {
    const r = await window.ctlt.brandDoc();
    datB(r.brand);
    datThuMuc(r.thuMuc);
    if (r.canhBao) baoToast(r.canhBao);
  }, [baoToast]);
  useEffect(() => {
    void nap();
    const f = () => void nap();
    window.addEventListener('ctlt-brand-doi', f);
    return () => window.removeEventListener('ctlt-brand-doi', f);
  }, [nap]);
  if (!b) return null;
  const sua = async (p: unknown) => {
    const moi = suaBrand(b, p);
    datB(moi);
    const r = await window.ctlt.brandGhi(moi);
    if (!r.ok) baoToast(r.loi ?? 'Không lưu được brand.');
  };
  const chu = (gt: string, doi: (v: string) => void, nhan: string, rong = 220) => (
    <input key={`${nhan}-${gt}`} className="o-nhap" style={{ width: rong, height: 30 }} defaultValue={gt} aria-label={nhan} spellCheck={false} onBlur={(e) => { if (e.target.value !== gt) doi(e.target.value); }} />
  );

  return (
    <section className="nhom">
      <h2>Brand kit của kênh</h2>
      <div className="dong">
        <div className="mo-ta">
          <b>{b.ten}</b>
          <small className="chon-duoc">{moTaBrand(b)} Tệp: {thuMuc}/{TEP_BRAND}</small>
        </div>
        <button className="nut nho" onClick={() => void window.ctlt.brandMoThuMuc()}>{Icon.thuMuc(15)} Mở</button>
      </div>
      <div className="dong">
        <div className="mo-ta"><b>Tự áp cho dự án mới</b><small>Mở một video lần đầu trong trình dựng là có sẵn intro, lower third, outro, logo và kiểu phụ đề của kênh.</small></div>
        <CongTac nhan="Tự áp brand cho dự án mới" bat={b.tuApDuAnMoi} doi={(v) => void sua({ tuApDuAnMoi: v })} />
      </div>
      <div className="dong">
        <div className="mo-ta"><b>Tên kênh</b></div>
        {chu(b.ten, (v) => void sua({ ten: v }), 'Tên kênh', 260)}
      </div>
      <div className="dong">
        <div className="mo-ta"><b>Bảng màu</b><small>Chính = màu nhấn của motion; Nền = tấm lót; Nhấn = từ đang nói ở phụ đề động.</small></div>
        <div className="hang" style={{ gap: 8 }}>
          {MAU.map(([k, t]) => (
            <label key={k} className="hang" style={{ gap: 6 }} data-goi-y={t}>
              <input type="color" value={b.mau[k]} aria-label={`Màu ${t}`} onChange={(e) => void sua({ mau: { [k]: e.target.value } })} />
              <small>{t}</small>
            </label>
          ))}
        </div>
      </div>
      <div className="dong">
        <div className="mo-ta"><b>Font</b><small>Tên họ font (font máy hoặc font kho CT Studio, vd "Be Vietnam Pro").</small></div>
        {chu(b.font.tieuDe, (v) => void sua({ font: { tieuDe: v } }), 'Font tiêu đề', 160)}
        {chu(b.font.noiDung, (v) => void sua({ font: { noiDung: v } }), 'Font nội dung', 160)}
      </div>
      <div className="dong">
        <div className="mo-ta"><b>Logo</b><small>{b.logo.tep ? `Ảnh ${b.logo.tep}` : `Logo chữ "${b.logo.chu}"`}</small></div>
        {!b.logo.tep && chu(b.logo.chu, (v) => void sua({ logo: { chu: v } }), 'Logo chữ', 150)}
        <select className="o-nhap" style={{ width: 110, height: 30 }} value={b.logo.viTri} aria-label="Góc logo" onChange={(e) => void sua({ logo: { viTri: e.target.value } })}>
          {GOC.map(([k, t]) => <option key={k} value={k}>{t}</option>)}
        </select>
        <button className="nut trong nho" onClick={() => void window.ctlt.brandChonLogo().then((r) => { if (r.brand) datB(r.brand); else if (r.loi) baoToast(r.loi); })}>Chọn ảnh…</button>
        {b.logo.tep && <button className="nut trong nho" onClick={() => void sua({ logo: { tep: null } })}>Dùng chữ</button>}
        <CongTac nhan="Bật logo" bat={b.logo.bat} doi={(v) => void sua({ logo: { bat: v } })} />
      </div>
      <div className="dong">
        <div className="mo-ta"><b>Intro</b><small>{'{tieuDe}'} = tên video. Video dọc 9:16 mặc định bỏ intro (cần móc câu 3 giây đầu).</small></div>
        {chu(b.intro.tieuDe, (v) => void sua({ intro: { tieuDe: v } }), 'Tiêu đề intro', 130)}
        {chu(b.intro.phu, (v) => void sua({ intro: { phu: v } }), 'Dòng phụ intro', 190)}
        <CongTac nhan="Bật intro" bat={b.intro.bat} doi={(v) => void sua({ intro: { bat: v } })} />
      </div>
      <div className="dong">
        <div className="mo-ta"><b>Lower third</b><small>Bảng tên từ giây {b.lowerThird.batDau}, dài {b.lowerThird.dai} giây.</small></div>
        {chu(b.lowerThird.ten, (v) => void sua({ lowerThird: { ten: v } }), 'Tên lower third', 130)}
        {chu(b.lowerThird.phu, (v) => void sua({ lowerThird: { phu: v } }), 'Chức danh lower third', 190)}
        <CongTac nhan="Bật lower third" bat={b.lowerThird.bat} doi={(v) => void sua({ lowerThird: { bat: v } })} />
      </div>
      <div className="dong">
        <div className="mo-ta"><b>Outro</b><small>{b.outro.dai} giây cuối video.</small></div>
        {chu(b.outro.loi, (v) => void sua({ outro: { loi: v } }), 'Lời chào outro', 150)}
        {chu(b.outro.nut, (v) => void sua({ outro: { nut: v } }), 'Nút outro', 120)}
        <CongTac nhan="Bật outro" bat={b.outro.bat} doi={(v) => void sua({ outro: { bat: v } })} />
      </div>
      <div className="dong">
        <div className="mo-ta"><b>Kiểu phụ đề</b><small>Phụ đề đốt + phụ đề động từng từ.</small></div>
        <select className="o-nhap" style={{ width: 170, height: 30 }} value={b.phuDe.kieu} aria-label="Kiểu phụ đề đốt" onChange={(e) => void sua({ phuDe: { kieu: e.target.value } })}>
          {Object.entries(KIEU_PHU_DE).map(([k, v]) => <option key={k} value={k}>{v.ten}</option>)}
        </select>
        <select className="o-nhap" style={{ width: 170, height: 30 }} value={b.phuDe.chuDong} aria-label="Kiểu phụ đề động" onChange={(e) => void sua({ phuDe: { chuDong: e.target.value as KieuChuDongPD } })}>
          {Object.entries(KIEU_CHU_DONG).map(([k, v]) => <option key={k} value={k}>{v.ten}</option>)}
        </select>
      </div>
      <div className="dong">
        <div className="mo-ta"><b>Mẫu dự án của kênh</b><small>Hàng đợi dựng đêm và EX hằng ngày dùng mẫu này.</small></div>
        <select className="o-nhap" style={{ width: 200, height: 30 }} value={b.mauDuAn} aria-label="Mẫu dự án mặc định" onChange={(e) => void sua({ mauDuAn: e.target.value as MaMauDuAn })}>
          {(Object.keys(MAU_DU_AN) as MaMauDuAn[]).map((k) => <option key={k} value={k}>{MAU_DU_AN[k].ten}</option>)}
        </select>
      </div>
    </section>
  );
}
