/**
 * Bảng MẪU MOTION CREATOR (K4) — gắn vào thẻ Chữ của BangCongCu bằng MỘT dòng. Ảnh xem trước của từng mẫu vẽ THẬT
 * bằng `ve.ts` (cùng hàm của khung xem + bản xuất) theo brand kit và tỉ lệ khung của dự án. Mọi thao tác đi qua công
 * cụ chung của Trợ lý (mau_motion / chu_dong_tu_loi / kieu_caption) ⇒ nút bấm và AI ra cùng một kết quả, một ⌘Z.
 */
import { useEffect, useState } from 'react';
import { duAnMoi, type DuAn } from '../../shared/duAn';
import { apDung } from '../../shared/lenh';
import { NHOM_MAU_MOTION, THU_VIEN_MOTION, type BrandMotion, type MauThuVien, type NhomMauMotion } from '../../shared/thuVienMotion';
import { KIEU_KINETIC, type KieuKinetic } from '../../shared/chuDongLoi';
import { choFont, trangThaiTai, veLopPhu } from './ve';
import { goiCongCu } from './troLyCongCu';
import { brandMotion, tiLeXuat, tuCuaDuAn } from './motionDung';

const anhXem = new Map<string, string>();

/** Vẽ ảnh xem trước của một mẫu (PNG data URL) ở tỉ lệ R, giây đại diện = lúc các hiệu ứng vào đã xong. */
async function veXemTruoc(m: MauThuVien, R: number, brand: BrandMotion): Promise<string> {
  const khoa = `${m.ma}|${R.toFixed(3)}|${JSON.stringify(brand)}`;
  const co = anhXem.get(khoa);
  if (co) return co;
  const d0 = duAnMoi(20);
  const d: DuAn = apDung(d0, { loai: 'themMotion', mau: m.ma, batDau: 0, tiLe: R, brand, ...(m.canDiem ? { diem: [0.55, 0.45] } : {}), ...(m.ma === 'dn-tien-do' ? { den: 60 } : {}) } as never).duAn;
  await choFont(d);
  const W = R >= 1 ? 320 : 180;
  const H = Math.round(W / R);
  const cv = new OffscreenCanvas(W * 2, H * 2);
  const c = cv.getContext('2d')!;
  // Nền giả "khung video" theo token giao diện (không thêm màu mới).
  const css = getComputedStyle(document.documentElement);
  const g = c.createLinearGradient(0, 0, cv.width, cv.height);
  g.addColorStop(0, css.getPropertyValue('--mat-3').trim() || 'gray');
  g.addColorStop(1, css.getPropertyValue('--nen').trim() || 'black');
  c.fillStyle = g;
  c.fillRect(0, 0, cv.width, cv.height);
  const t = m.nhom === 'dem-nguoc' && m.ma === 'dn-3-2-1' ? 0.6 : Math.min(m.dai * 0.6, 2.4);
  veLopPhu(c, d, trangThaiTai(d, t, [], []), cv.width, cv.height, new Map(), () => true, false);
  const blob = await cv.convertToBlob({ type: 'image/png' });
  const url = await new Promise<string>((res) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.readAsDataURL(blob); });
  anhXem.set(khoa, url);
  return url;
}

export function BangMauMotion({ duAn, t, mucId, datChon, baoToast }: { duAn: DuAn; t: number; mucId: string; datChon: (id: string | null) => void; baoToast: (m: string) => void }) {
  const [nhom, datNhom] = useState<NhomMauMotion>('tieu-de');
  const [chon, datChonMau] = useState<string>('td-dap-tu');
  const [chu, datChu] = useState<Record<string, string>>({});
  const [diem, datDiem] = useState<[number, number]>([0.6, 0.45]);
  const [anh, datAnh] = useState<Record<string, string>>({});
  const [R, datR] = useState(16 / 9);
  const [dang, datDang] = useState<string | null>(null);
  const [tuG, datTuG] = useState<number | null>(null);
  const [denG, datDenG] = useState<number | null>(null);
  const [kieuK, datKieuK] = useState<KieuKinetic>('nhay');

  const dsNhom = THU_VIEN_MOTION.filter((m) => m.nhom === nhom);
  const mau = THU_VIEN_MOTION.find((m) => m.ma === chon) ?? dsNhom[0];

  useEffect(() => { void tiLeXuat(mucId, duAn).then(datR); }, [mucId, duAn.xuat.khung]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let huy = false;
    void (async () => {
      const brand = await brandMotion();
      for (const m of dsNhom) {
        if (huy) return;
        const url = await veXemTruoc(m, R, brand).catch(() => '');
        if (!huy && url) datAnh((a) => ({ ...a, [m.ma]: url }));
      }
    })();
    return () => { huy = true; };
  }, [nhom, R]); // eslint-disable-line react-hooks/exhaustive-deps

  const chay = async (ten: string, ts: Record<string, unknown>, nhan: string) => {
    datDang(nhan);
    const r = await goiCongCu(ten, ts);
    datDang(null);
    const kq = r.ketQua as { lop?: string[] } | string | undefined;
    if (kq && typeof kq === 'object' && kq.lop?.[0]) datChon(kq.lop[0]);
    baoToast(r.loi ?? (typeof kq === 'string' ? kq : `Đã chèn ${nhan}.`));
  };
  const chen = () => {
    if (!mau) return;
    const ds = (chu[mau.ma] ?? '').split('\n').map((x) => x.trim()).filter(Boolean);
    void chay('mau_motion', { ten: mau.ma, t, ...(ds.length ? { chu: ds } : {}), ...(mau.canDiem ? { diem } : {}) }, mau.ten);
  };
  /** Câu đang nói quanh đầu phát (theo mốc từng từ: ngắt ở dấu câu / khoảng nghỉ > 0,6 s). */
  const layCau = async () => {
    const { tu } = await tuCuaDuAn(mucId, duAn);
    if (!tu.length) { baoToast('Chưa có mốc từng từ — bấm Tạo phụ đề trước.'); return; }
    let i = tu.findIndex((x) => x.b > t);
    if (i < 0) i = tu.length - 1;
    let a = i;
    while (a > 0 && tu[a].a - tu[a - 1].b < 0.6 && !/[.!?…]$/.test(tu[a - 1].w.trim())) a -= 1;
    let b = i;
    while (b < tu.length - 1 && tu[b + 1].a - tu[b].b < 0.6 && !/[.!?…]$/.test(tu[b].w.trim())) b += 1;
    datTuG(+tu[a].a.toFixed(2));
    datDenG(+(tu[b].b + 0.01).toFixed(2));
  };
  const tu0 = tuG ?? +t.toFixed(2);
  const den0 = denG ?? +(t + 3).toFixed(2);

  return (
    <>
      <h3>Thư viện mẫu creator</h3>
      <div className="khoi">
        <div className="phan-doan" style={{ flexWrap: 'wrap' }}>
          {NHOM_MAU_MOTION.map((g) => <button key={g.ma} aria-pressed={nhom === g.ma} onClick={() => { datNhom(g.ma); datChonMau(THU_VIEN_MOTION.find((m) => m.nhom === g.ma)!.ma); }}>{g.ten}</button>)}
        </div>
        <div className="mau-chu" style={R < 1 ? { gridTemplateColumns: '1fr 1fr 1fr' } : undefined}>
          {dsNhom.map((m) => (
            <button key={m.ma} data-goi-y={m.moTa} aria-pressed={mau?.ma === m.ma} onClick={() => datChonMau(m.ma)}
              style={{ height: 'auto', display: 'flex', flexDirection: 'column', gap: 3, padding: 3, borderColor: mau?.ma === m.ma ? 'var(--nhan)' : undefined }}>
              {anh[m.ma] ? <img src={anh[m.ma]} alt="" style={{ width: '100%', aspectRatio: String(R), borderRadius: 2, display: 'block' }} /> : <span style={{ width: '100%', aspectRatio: String(R) }} />}
              <span style={{ fontSize: 11 }}>{m.ten}</span>
            </button>
          ))}
        </div>
        {mau && (
          <>
            <textarea className="o-nhap rong" rows={Math.max(2, mau.chu.length)} value={chu[mau.ma] ?? ''} placeholder={mau.chu.join('\n')} onChange={(e) => datChu({ ...chu, [mau.ma]: e.target.value })} aria-label="Chữ của mẫu (mỗi dòng một ô chữ)" />
            <div className="hang" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {mau.canDiem && (
                <>
                  <span className="goi-y">Chỉ vào</span>
                  <input className="o-nhap" type="number" step={0.01} min={0} max={1} value={diem[0]} onChange={(e) => datDiem([Number(e.target.value) || 0, diem[1]])} aria-label="Điểm chỉ: ngang (0..1)" style={{ width: 64 }} />
                  <input className="o-nhap" type="number" step={0.01} min={0} max={1} value={diem[1]} onChange={(e) => datDiem([diem[0], Number(e.target.value) || 0])} aria-label="Điểm chỉ: dọc (0..1)" style={{ width: 64 }} />
                </>
              )}
              <span style={{ flex: 1 }} />
              <button className="nut nho" disabled={!!dang} onClick={chen}>Chèn {mau.ten}</button>
            </div>
            <span className="goi-y">{mau.moTa}. Màu + font lấy từ brand kit, tự vừa vùng an toàn {R < 1 ? '9:16' : '16:9'}. Một lần ⌘Z gỡ cả mẫu.</span>
          </>
        )}
      </div>
      <h3>Chữ động từ lời</h3>
      <div className="khoi">
        <span className="goi-y">Chọn một đoạn lời (giây trên timeline) rồi biến thành chữ to nhảy theo đúng nhịp nói — cần “Tạo phụ đề” có mốc từng từ.</span>
        <div className="hang" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <input className="o-nhap" type="number" step={0.1} min={0} value={tu0} onChange={(e) => datTuG(Number(e.target.value) || 0)} aria-label="Từ giây" style={{ width: 72 }} />
          <input className="o-nhap" type="number" step={0.1} min={0} value={den0} onChange={(e) => datDenG(Number(e.target.value) || 0)} aria-label="Đến giây" style={{ width: 72 }} />
          <button className="nut trong nho" onClick={() => void layCau()}>Lấy câu đang phát</button>
        </div>
        <div className="hang" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <div className="phan-doan">
            {(Object.keys(KIEU_KINETIC) as KieuKinetic[]).map((k) => <button key={k} aria-pressed={kieuK === k} onClick={() => datKieuK(k)}>{KIEU_KINETIC[k].ten}</button>)}
          </div>
          <span style={{ flex: 1 }} />
          <button className="nut nho" disabled={!!dang || den0 <= tu0} onClick={() => void chay('chu_dong_tu_loi', { tu: tu0, den: den0, kieu: kieuK }, 'chữ động')}>Biến thành chữ động</button>
        </div>
        <div className="hang" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span className="goi-y">Caption cả video:</span>
          <button className="nut trong nho" disabled={!!dang} onClick={() => void chay('kieu_caption', { kieu: 'hormozi' }, 'caption Hormozi')}>Hormozi</button>
          <button className="nut trong nho" disabled={!!dang} onClick={() => void chay('kieu_caption', { kieu: 'mrbeast' }, 'caption MrBeast')}>MrBeast</button>
        </div>
        {dang && <span className="goi-y">Đang làm: {dang}…</span>}
      </div>
    </>
  );
}
