/**
 * Cột công cụ bên trái trình dựng: ray biểu tượng + nội dung từng công cụ. Mọi nút chỉ phát LỆNH (`thucHien`).
 */
import { PhuDeNangCao } from './PhuDeNangCao';
import { TuZoomConTro } from './TuZoomConTro';
import { HocTiengAnh } from './HocTiengAnh';
import { TrangThaiHieu } from './TrangThaiHieu';
import { goiCongCu } from './troLyCongCu';
import { MAU_DU_AN, type MaMauDuAn } from '../../shared/mauDuAn';
import { useEffect, useState, type ReactNode } from 'react';
import { FONT_CHU, NHAN_DAN, type DuAn, type KieuHinh, type KhungXuat } from '../../shared/duAn';
import type { MucThuVien } from '../../shared/ipc';
import type { Lenh } from '../../shared/lenh';
import { Icon } from '../Hinh';
import { tepAnhCua, type MucKho } from '../../shared/kho';
import { KhoLuoi } from './KhoLuoi';
import { BangMeme } from './BangMeme';
import { TabBoLoc, TabChuyenCanh, TabDieuChinh, TabHieuUngNhip } from './BangHieuUng';
import { BangCreator } from './BangCreator';
import { daiDung, dungTai } from '../../shared/toc';
import { CanGoi, ThanhViec, useCongCu, viecCua } from './CongCuAi';
import { ChenMotion } from './Bang3d';
import { BangMauMotion } from './BangMauMotion';
import { KhoStock } from './KhoStock';
import { tgChinhXac, type ChonNguon, type ThucHien } from './TrinhDung';
import { NutBrandEx } from './NutBrandEx';
import { NutSoatGoi } from './SoatGoiDangBai';
import { BangLamSach } from './BangLamSach';
import { BangMixer } from './BangMixer';
import { AmThanhTuDong } from './AmThanhTuDong';
import { CongCuVeHinh } from './BangHinh';
import { TabLook } from './TabLook';
import { TabMau } from './TabMau';

export type TabCongCu =
  | 'media' | 'am-thanh' | 'chu' | 'sticker' | 'phu-de' | 'hieu-ung' | 'chuyen-canh' | 'bo-loc' | 'look' | 'mau-lop' | 'dieu-chinh'
  | 'khung' | 'cat' | 'bia' | 'mau' | 'ai';

/** Ray công cụ kiểu CapCut. `sapCo` = chỗ đã chừa cho đợt sau (bấm vào thấy kế hoạch, không phải nút chết). */
const RAY: Array<{ k: TabCongCu; ten: string; ic: (s?: number) => ReactNode; mo: string; sapCo?: boolean }> = [
  { k: 'media', ten: 'Media', ic: Icon.anh, mo: 'Video trong thư viện + đoạn con để chèn vào timeline (phím , chèn · . ghi đè), logo/ảnh' },
  { k: 'am-thanh', ten: 'Âm thanh', ic: Icon.loa, mo: 'Chọn rãnh tiếng và âm lượng' },
  { k: 'chu', ten: 'Chữ', ic: Icon.chu, mo: 'Chèn chữ có sẵn kiểu — phím T' },
  { k: 'sticker', ten: 'Sticker', ic: Icon.nhan, mo: 'Nhãn dán emoji và hình trang trí (khung, mũi tên…)' },
  { k: 'phu-de', ten: 'Phụ đề', ic: Icon.phuDe, mo: 'Đốt phụ đề Việt / gốc / song ngữ vào hình' },
  { k: 'cat', ten: 'Cắt', ic: Icon.keo, mo: 'Tách clip (S), cắt đầu/cuối, cắt bỏ đoạn — phím S, I, O, X, Q, W' },
  { k: 'khung', ten: 'Khung', ic: Icon.khung, mo: 'Khung xuất 16:9 YouTube, 9:16 TikTok/Reels, 1:1' },
  { k: 'bia', ten: 'Ảnh bìa', ic: Icon.bia, mo: 'Chọn khung hình làm ảnh bìa nhúng vào mp4' },
  { k: 'hieu-ung', ten: 'Hiệu ứng', ic: Icon.hieuUng, mo: 'Punch zoom, rung, chớp, tách màu trên nhịp nhạc' },
  { k: 'chuyen-canh', ten: 'Chuyển cảnh', ic: Icon.chuyenCanh, mo: 'Whip, zoom, xoay, glitch + 58 kiểu xfade từ kho' },
  { k: 'bo-loc', ten: 'Bộ lọc', ic: Icon.boLoc, mo: 'Bộ màu LUT từ kho, độ mạnh 0–100 %' },
  { k: 'look', ten: 'Look', ic: Icon.dungPhim, mo: 'Look điện ảnh 1 chạm: Cinematic, Vlog ấm, Tech tối, Phim… — LUT + hạt + halation + khung đen' },
  { k: 'mau-lop', ten: 'Màu', ic: Icon.dieuChinh, mo: 'Chỉnh màu nhiều lớp kiểu DaVinci: bánh xe, đường cong, HSL, mặt nạ, khớp màu, kính đo' },
  { k: 'dieu-chinh', ten: 'Điều chỉnh', ic: Icon.dieuChinh, mo: 'Sáng, tương phản, bão hoà, nhiệt độ, hạt phim, tối viền, lớp phủ' },
  { k: 'mau', ten: 'Mẫu', ic: Icon.mauDung, mo: 'Mẫu intro/outro, mẫu chữ động (đợt sau)', sapCo: true },
  { k: 'ai', ten: 'AI', ic: Icon.ai, mo: 'Tự phụ đề, cắt lặng, khử ồn, xoá phông… (đợt sau)', sapCo: true },
];

const SAP_CO: Partial<Record<TabCongCu, { tieuDe: string; ds: string[]; dot: string }>> = {
  'hieu-ung': { tieuDe: 'Hiệu ứng', dot: 'Đợt 3', ds: ['Glitch, zoom vào, rung máy, flash, làm mờ dần', 'Keyframe vị trí / cỡ / xoay / độ mờ cho mọi lớp', 'Chế độ hoà trộn (blend), mặt nạ hình học'] },
  'chuyen-canh': { tieuDe: 'Chuyển cảnh', dot: 'Đợt 2–3', ds: ['Mờ chéo, trượt, xoá, zoom giữa các đoạn', 'Lấy từ kho GL Transitions miễn phí (ct-studio-kho/chuyen-canh)', 'Kéo thả vào chỗ nối giữa hai đoạn trên timeline'] },
  'bo-loc': { tieuDe: 'Bộ lọc màu', dot: 'Đợt 3', ds: ['Bộ màu LUT .cube từ kho (ct-studio-kho/mau)', 'Áp cho một đoạn hoặc cả video', 'Độ mạnh 0–100 %'] },
  'dieu-chinh': { tieuDe: 'Điều chỉnh màu', dot: 'Đợt 3', ds: ['Phơi sáng, tương phản, vùng sáng / vùng tối', 'Nhiệt độ, tint, bão hoà, vibrance', 'Bánh xe màu, đường cong RGB, HSL theo dải', 'Tự cân màu, khớp màu giữa các clip, vignette, grain'] },
  mau: { tieuDe: 'Mẫu', dot: 'Đợt 2', ds: ['Intro / outro có logo CT dựng sẵn', 'Mẫu chữ động (tiêu đề, tên người, kêu gọi đăng ký)', 'Mẫu dự án: Vlog dọc, Bài giảng EX 16:9, TikTok theo nhạc'] },
  ai: { tieuDe: 'Công cụ AI', dot: 'Đợt 2+', ds: ['Tự phụ đề bằng Whisper (chạy trên Mac)', 'Cắt khoảng lặng, khử ồn giọng, chuẩn hoá −14 LUFS', 'Tách giọng / nhạc (demucs), bắt nhịp nhạc để cắt theo beat', 'Auto-reframe theo khuôn mặt, xoá phông, chống rung', 'Trợ lý chat ra lệnh dựng (panel Trợ lý AI bên phải)'] },
};

type KieuChu = Extract<Lenh, { loai: 'themChu' }>['kieu'];
const MAU_CHU: Array<{ ten: string; noiDung: string; kieu: KieuChu; xem: React.CSSProperties }> = [
  { ten: 'Tiêu đề', noiDung: 'Tiêu đề video', kieu: { co: 96, dam: true, y: 0.42, vien: { bat: true, mau: '#000000', day: 5 } }, xem: { fontWeight: 700, fontSize: 16, WebkitTextStroke: '0.6px #000' } },
  { ten: 'Chú thích dưới', noiDung: 'Chú thích', kieu: { co: 52, dam: false, y: 0.86, nen: { bat: true, mau: '#000000', doMo: 0.6, bo: 10 }, bong: false }, xem: { background: 'rgba(0,0,0,.65)', padding: '2px 6px', borderRadius: 3 } },
  { ten: 'Nhấn mạnh', noiDung: 'QUAN TRỌNG', kieu: { co: 72, dam: true, mau: '#111111', nen: { bat: true, mau: '#f5b94f', doMo: 1, bo: 12 }, bong: false, y: 0.2 }, xem: { background: '#f5b94f', color: '#111', fontWeight: 700, padding: '2px 6px', borderRadius: 3 } },
  { ten: 'Tên người', noiDung: 'Cường Hoàng\nSinh viên SE', kieu: { co: 44, dam: true, x: 0.22, y: 0.8, canh: 'trai', nen: { bat: true, mau: '#12a9bb', doMo: 0.95, bo: 8 }, bong: false }, xem: { background: '#12a9bb', fontWeight: 600, padding: '2px 6px', borderRadius: 3, textAlign: 'left' } },
  { ten: 'Viền đậm', noiDung: 'Wow!', kieu: { co: 110, dam: true, mau: '#ffe14d', vien: { bat: true, mau: '#111111', day: 8 } }, xem: { color: '#ffe14d', fontWeight: 800, fontSize: 17, WebkitTextStroke: '1px #111' } },
  { ten: 'Chữ thường', noiDung: 'Nhập chữ', kieu: { co: 60, dam: false, bong: true }, xem: { textShadow: '0 1px 3px #000' } },
];

/** Mẫu chữ ĐỘNG (kinetic) — font kho Playfair/Anton… nạp từ kho CT Studio; không có kho thì rơi về font máy. */
const MAU_CHU_DONG: Array<{ ten: string; noiDung: string; kieu: KieuChu; xem: React.CSSProperties }> = [
  { ten: 'Điện ảnh từng từ', noiDung: 'Những ngày\nbình yên', kieu: { font: 'Playfair Display', co: 120, dam: true, bong: false, phatSang: 0.55, chuDong: { kieu: 'tung-tu', tu: [], daiTu: 0.45, mauTu: ['#f5e6c8', '#e9b872', '#ffffff'], nhoe: true }, hoatHinh: { vao: 'khong', ra: 'nhoe', daiVao: 0.4, daiRa: 0.5 } }, xem: { fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 700, fontSize: 15, color: '#f5e6c8', textShadow: '0 0 6px #e9b872' } },
  { ten: 'Karaoke', noiDung: 'Hát theo lời bài hát', kieu: { co: 72, dam: true, y: 0.84, vien: { bat: true, mau: '#000000', day: 4 }, chuDong: { kieu: 'karaoke', tu: [], daiTu: 0.3, mauTu: ['#ffd27a'], nhoe: false } }, xem: { fontWeight: 700, background: 'linear-gradient(90deg,#ffd27a 55%,#fff 55%)', WebkitBackgroundClip: 'text', color: 'transparent' } },
  { ten: 'Nảy từng từ', noiDung: 'ĐI THÔI NÀO!', kieu: { font: 'Anton', co: 130, mau: '#ffffff', khoi3d: 0.5, chuDong: { kieu: 'nay-tu', tu: [], daiTu: 0.35, mauTu: ['#ffffff', '#ffe14d'], nhoe: false } }, xem: { fontFamily: 'Anton, Impact, sans-serif', fontSize: 16, color: '#ffe14d', textShadow: '1px 1px 0 #6a5a10' } },
  { ten: 'Gõ chữ', noiDung: 'Một ngày mới bắt đầu…', kieu: { font: 'Menlo', co: 56, dam: false, nen: { bat: true, mau: '#000000', doMo: 0.55, bo: 8 }, chuDong: { kieu: 'go-chu', tu: [], daiTu: 0.1, mauTu: [], nhoe: false } }, xem: { fontFamily: 'Menlo, monospace', background: 'rgba(0,0,0,.6)', padding: '1px 5px' } },
  { ten: 'Neon phát sáng', noiDung: 'NIGHT VIBES', kieu: { font: 'Montserrat', co: 110, dam: true, mau: '#5ef2ff', phatSang: 1, bong: false, hoatHinh: { vao: 'nhoe', ra: 'mo', daiVao: 0.6, daiRa: 0.4 } }, xem: { fontFamily: 'Montserrat, sans-serif', fontWeight: 700, color: '#5ef2ff', textShadow: '0 0 8px #5ef2ff' } },
  { ten: 'Tiêu đề 3D', noiDung: 'HÀNH TRÌNH', kieu: { font: 'Anton', co: 150, mau: '#ffd27a', khoi3d: 1, phoiCanh: 0.45, bong: false, hoatHinh: { vao: 'phong', ra: 'thu', daiVao: 0.5, daiRa: 0.4 } }, xem: { fontFamily: 'Anton, Impact, sans-serif', fontSize: 16, color: '#ffd27a', textShadow: '1px 1px 0 #6b5320, 2px 2px 0 #6b5320', transform: 'perspective(60px) rotateX(18deg)' } },
  { ten: 'Trượt lên', noiDung: 'Chương 1', kieu: { font: 'Lora', co: 84, dam: true, hoatHinh: { vao: 'truot-len', ra: 'truot-len', daiVao: 0.6, daiRa: 0.5 } }, xem: { fontFamily: 'Lora, Georgia, serif', fontWeight: 700 } },
  { ten: 'Nhoè vào', noiDung: 'beautiful moments', kieu: { font: 'Playfair Display', nghieng: true, co: 96, dam: false, phatSang: 0.35, hoatHinh: { vao: 'nhoe', ra: 'nhoe', daiVao: 0.8, daiRa: 0.6 } }, xem: { fontFamily: '"Playfair Display", Georgia, serif', fontStyle: 'italic', filter: 'blur(0.4px)' } },
];

const HINH: Array<[KieuHinh, string, ReactNode]> = [
  ['khung', 'Khung viền', <svg key="k" width="26" height="18" viewBox="0 0 26 18"><rect x="2" y="2" width="22" height="14" rx="3" fill="none" stroke="currentColor" strokeWidth="2" /></svg>],
  ['chu-nhat', 'Khối màu', <svg key="c" width="26" height="18" viewBox="0 0 26 18"><rect x="2" y="2" width="22" height="14" rx="3" fill="currentColor" /></svg>],
  ['tron', 'Hình tròn', <svg key="t" width="26" height="18" viewBox="0 0 26 18"><ellipse cx="13" cy="9" rx="8" ry="7" fill="none" stroke="currentColor" strokeWidth="2" /></svg>],
  ['gach', 'Gạch chân', <svg key="g" width="26" height="18" viewBox="0 0 26 18"><rect x="2" y="12" width="22" height="4" rx="2" fill="currentColor" /></svg>],
  ['mui-ten', 'Mũi tên', <svg key="m" width="26" height="18" viewBox="0 0 26 18"><path d="M2 7h14V3l8 6-8 6v-4H2z" fill="currentColor" /></svg>],
];

const KHUNG: Array<[KhungXuat, string, string]> = [
  ['goc', 'Giữ tỉ lệ gốc', 'như video nguồn'],
  ['16:9', 'YouTube 16:9', '1920×1080'],
  ['9:16', 'TikTok · Reels 9:16', '1080×1920'],
  ['1:1', 'Vuông 1:1', '1080×1080'],
];

export function BangCongCu(p: {
  tab: TabCongCu; datTab: (t: TabCongCu) => void; duAn: DuAn; m: MucThuVien; t: number;
  io: { vao: number | null; ra: number | null }; datIo: (x: { vao: number | null; ra: number | null }) => void;
  tong: number; thoiLuong: number; coPhuDe: boolean;
  mucs: Map<string, MucThuVien>; chonNguon: ChonNguon | null; datChonNguon: (x: ChonNguon | null) => void;
  datNguonVao: (cheDo: 'chen' | 'ghiDe' | 'cuoi' | 'phu', nguon?: ChonNguon | null) => void; lamMoiMucs: () => Promise<void>; coPhuDeVi: boolean; coPhuDeGoc: boolean;
  thucHien: ThucHien; datChon: (id: string | null) => void; mucId: string;
  themAnhVaoKho: (tep: string, img: HTMLImageElement) => void; baoToast: (m: string) => void; xemMauThat: () => Promise<void>; chon: string | null;
}) {
  const { tab, datTab } = p;
  return (
    <aside className="cong-cu" aria-label="Công cụ">
      <nav className="ray-cc" aria-label="Chọn công cụ">
        {RAY.map((r) => (
          <button key={r.k} aria-pressed={tab === r.k} className={r.sapCo ? 'sap-co' : undefined} onClick={() => datTab(r.k)} data-goi-y={`${r.ten} — ${r.mo}`} aria-label={r.ten}>
            {r.ic(18)}<span>{r.ten}</span>
          </button>
        ))}
      </nav>
      <div className="noi-cc">
        {(() => {
          // UI04: nhãn vùng — "Thư viện" khi đang ở Media, còn lại là tên công cụ (chỉ hiện ở giao diện 0.4).
          const r = RAY.find((x) => x.k === tab);
          return (
            <div className="ui04-dau-vung ui04-chi" aria-hidden>
              <span className="ui04-nhan-vung">{tab === 'media' ? 'Thư viện' : 'Công cụ'}</span>
              <b>{tab === 'media' ? 'Media' : r?.ten}</b>
            </div>
          );
        })()}
        <NoiDung {...p} />
      </div>
    </aside>
  );
}

function NoiDung({ tab, duAn, m, t, io, datIo, tong, thoiLuong, mucs, chonNguon, datChonNguon, datNguonVao, lamMoiMucs, coPhuDe, coPhuDeVi, coPhuDeGoc, thucHien, datChon, mucId, themAnhVaoKho, baoToast, xemMauThat, chon: idChon }: Parameters<typeof BangCongCu>[0]) {
  if (tab === 'chuyen-canh') return <TabChuyenCanh duAn={duAn} t={t} chon={idChon} thucHien={thucHien} baoToast={baoToast} mucId={mucId} />;
  if (tab === 'bo-loc') return <TabBoLoc duAn={duAn} thucHien={thucHien} xemMauThat={xemMauThat} xemThu={async (d) => { const r = await window.ctlt.khungMau(mucId, d, t); return r.ok && r.url ? r.url : null; }} />;
  if (tab === 'dieu-chinh') return <TabDieuChinh duAn={duAn} thucHien={thucHien} xemMauThat={xemMauThat} layKhung={async () => { const r = await window.ctlt.khungMau(mucId, duAn, t); return r.ok && r.url ? r.url : null; }} />;
  if (tab === 'look') return <TabLook duAn={duAn} t={t} chon={idChon} thucHien={thucHien} mucId={mucId} />;
  if (tab === 'mau-lop') return <TabMau duAn={duAn} t={t} chon={idChon} thucHien={thucHien} mucId={mucId} />;
  if (tab === 'hieu-ung') return <><TabHieuUngNhip duAn={duAn} thucHien={thucHien} /><BangCreator duAn={duAn} thucHien={thucHien} baoToast={baoToast} /></>;
  const chon = (r: { idMoi?: string }) => { if (r.idMoi) datChon(r.idMoi); };
  const den = Math.min(tong || t + 5, t + 5);

  if (tab === 'chu') {
    return (
      <>
        <h3>Chèn chữ</h3>
        <div className="khoi">
          <span className="goi-y">Chữ chèn ở đầu phát ({tgChinhXac(t)}), hiện 5 giây. Kéo trên khung xem để đặt chỗ, kéo mép khối trên timeline để đổi thời gian.</span>
          <div className="mau-chu">
            {MAU_CHU.map((x) => (
              <button key={x.ten} data-goi-y={x.ten} onClick={() => chon(thucHien({ loai: 'themChu', noiDung: x.noiDung, batDau: t, ketThuc: den, kieu: x.kieu }))}>
                <span style={{ fontSize: 13, whiteSpace: 'pre-line', ...x.xem }}>{x.ten}</span>
              </button>
            ))}
          </div>
          <span className="goi-y">Phím tắt: T chèn chữ thường tại đầu phát.</span>
        </div>
        <h3>Chữ động</h3>
        <div className="khoi">
          <span className="goi-y">Từng từ hiện ra, karaoke, nảy, gõ chữ, neon, chữ 3D. Chỉnh nhịp từ (theo beat nhạc), màu, khung hoá ở bảng thuộc tính bên phải.</span>
          <div className="mau-chu">
            {MAU_CHU_DONG.map((x) => (
              <button key={x.ten} data-goi-y={x.ten} onClick={() => chon(thucHien({ loai: 'themChu', noiDung: x.noiDung, batDau: t, ketThuc: den, kieu: x.kieu }))}>
                <span style={{ fontSize: 13, whiteSpace: 'pre-line', ...x.xem }}>{x.ten}</span>
              </button>
            ))}
          </div>
        </div>
        <ChenMotion t={t} tong={tong} thucHien={thucHien} datChon={datChon} />
        <BangMauMotion duAn={duAn} t={t} mucId={mucId} datChon={datChon} baoToast={baoToast} />
        <h3>Motion dựng sẵn từ kho</h3>
        <div className="khoi">
          <KhoLuoi loai={['preset-motion']} nhanDung="Chèn" dung={(mk) => void goiCongCu('them_tu_kho', { id: mk.id }).then((r) => baoToast(r.loi ?? String(r.ketQua)))} />
          <span className="goi-y">Chèn tại đầu phát, cả bộ lớp là một bước ⌘Z. Kéo thả vào khung xem cũng được.</span>
        </div>
      </>
    );
  }

  if (tab === 'media') {
    const chonAnh = async () => {
      const r = await window.ctlt.chonAnhLop(mucId);
      if (!r.ok || !r.tep || !r.url) { if (r.loi) baoToast(r.loi); return; }
      const img = new Image();
      img.onload = () => {
        themAnhVaoKho(r.tep!, img);
        chon(thucHien({ loai: 'themAnh', tep: r.tep!, tiLe: img.naturalWidth / Math.max(1, img.naturalHeight), batDau: duAn.lop.length ? t : 0, ketThuc: duAn.lop.length ? den : tong || den }));
      };
      img.src = r.url;
    };
    const daCo = duAn.lop.filter((l) => l.loai === 'anh');
    const video = [...mucs.values()].filter((x) => (x.vi || x.viGoc) && x.thoiLuong);
    const la = (x: ChonNguon) => chonNguon?.loai === x.loai && chonNguon.id === x.id;
    return (
      <>
        <h3>Đưa vào timeline</h3>
        <div className="khoi">
          <span className="goi-y">Bấm chọn một mục rồi: <kbd>,</kbd> chèn tại đầu phát (phần sau dồn ra) · <kbd>.</kbd> ghi đè từ đầu phát · hoặc nút “Thêm cuối”.</span>
          {duAn.doanCon.length > 0 && (
            <>
              <h4 className="nhan-nho">Đoạn con của video này</h4>
              <div className="ds-nguon">
                {duAn.doanCon.map((d) => {
                  const x: ChonNguon = { loai: 'doan', id: d.id };
                  return (
                    <div key={d.id} className="dong-nguon" aria-selected={la(x)} onClick={() => datChonNguon(x)} onDoubleClick={() => datNguonVao('cuoi', x)} data-goi-y="Nhấp đúp để thêm vào cuối bản dựng">
                      <span className="sao">{'★'.repeat(d.sao) || '☆'}</span>
                      <span className="ten">{d.ten}</span>
                      <small className="so">{tgChinhXac(d.b - d.a)}</small>
                    </div>
                  );
                })}
              </div>
            </>
          )}
          <h4 className="nhan-nho">Video trong thư viện <button className="nut trong nho" style={{ marginLeft: 'auto' }} onClick={() => void lamMoiMucs()} aria-label="Tải lại danh sách" data-goi-y="Tải lại danh sách">{Icon.thuLai(12)}</button></h4>
          {video.length === 0 && duAn.doanCon.length === 0 && <p className="ui04-trong ui04-chi" role="note">Thư viện trống — kéo tệp video vào cửa sổ để bắt đầu.</p>}
          <div className="ds-nguon">
            {video.map((v) => {
              const x: ChonNguon = { loai: 'muc', id: v.id };
              return (
                <div key={v.id} className="dong-nguon" aria-selected={la(x)} onClick={() => datChonNguon(x)} onDoubleClick={() => datNguonVao('cuoi', x)} data-goi-y={`${v.tieuDe} — nhấp đúp để thêm vào cuối`}>
                  <AnhNho mucId={v.id} />
                  <span className="ten">{v.id === m.id ? `${v.tieuDe} (video này)` : v.tieuDe}</span>
                  <small className="so">{tgChinhXac(v.thoiLuong ?? 0)}</small>
                </div>
              );
            })}
          </div>
          <div className="hang" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button className="nut nho" disabled={!chonNguon} onClick={() => datNguonVao('chen')} data-goi-y="Chèn tại đầu phát (,)">Chèn</button>
            <button className="nut nho" disabled={!chonNguon} onClick={() => datNguonVao('ghiDe')} data-goi-y="Ghi đè từ đầu phát (.)">Ghi đè</button>
            <button className="nut nho" disabled={!chonNguon} onClick={() => datNguonVao('phu')} data-goi-y="Chồng lên trên tại đầu phát — B-roll / khung nhỏ (PiP) / phông xanh; giọng ở rãnh chính vẫn chạy">Video phủ</button>
            <button className="nut chinh nho" disabled={!chonNguon} onClick={() => datNguonVao('cuoi')}>Thêm cuối</button>
          </div>
        </div>
        <KhoStock t={t} baoToast={baoToast} chon={chon} />
        <h3>Logo / ảnh</h3>
        <div className="khoi">
          <button className="nut chinh" onClick={() => void chonAnh()}>{Icon.them(14)} Chọn ảnh từ máy…</button>
          <span className="goi-y">PNG trong suốt hợp làm logo. Ảnh được chép vào thư mục dự án nên video gốc và ảnh gốc không bị đụng tới. Logo đầu tiên mặc định hiện suốt video ở góc trên phải.</span>
          {daCo.length > 0 && <span className="goi-y">Đang dùng {daCo.length} ảnh — bấm trên timeline hoặc khung xem để sửa.</span>}
        </div>
      </>
    );
  }

  if (tab === 'sticker') {
    const dungAnhKho = async (mk: MucKho) => {
      const rel = tepAnhCua(mk);
      if (!rel) return;
      const r = await window.ctlt.khoVaoMuc(mucId, rel);
      if (!r.ok || !r.tep || !r.url) { baoToast(r.loi ?? 'Không lấy được ảnh từ kho.'); return; }
      const img = new Image();
      img.onload = () => {
        themAnhVaoKho(r.tep!, img);
        const tiLe = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1;
        const laKhung = mk.loai === 'khung';
        chon(thucHien({
          loai: 'themAnh', tep: r.tep!, tiLe, khoId: mk.id, batDau: t, ketThuc: Math.min(tong || t + 3, t + (laKhung ? 5 : 3)),
          kieu: laKhung ? { x: 0.5, y: 0.5, rong: 1, ten: mk.tenVi } : { x: 0.5, y: 0.45, rong: 0.16, ten: mk.tenVi },
        }));
      };
      img.src = r.url;
    };
    return (
      <>
        <h3>Từ kho CT Studio</h3>
        <div className="khoi">
          <KhoLuoi
            loai={['sticker', 'sticker-dong', 'khung', 'lottie', 'mo-hinh-3d']}
            dung={(mk) => {
              // Lottie / mô hình 3D đi chung đường với Trợ lý AI và kéo thả (them_tu_kho): cùng lệnh, cùng một bước hoàn tác.
              if (mk.loai === 'lottie' || mk.loai === 'mo-hinh-3d') void goiCongCu('them_tu_kho', { id: mk.id, batDau: t }).then((r) => { if (r.loi) baoToast(r.loi); else chon((r.ketQua ?? {}) as { idMoi?: string }); });
              else void dungAnhKho(mk);
            }}
          />
          <span className="goi-y">Bấm để chèn tại đầu phát. Mục cần ghi nguồn (OpenMoji, Noto…) được tự ghi vào tệp “ghi nguồn” cạnh bản xuất. Sticker động, hoạt hình Lottie và mô hình 3D chuyển động cả trong khung xem lẫn bản xuất.</span>
        </div>
        <h3>Nhãn dán</h3>
        <div className="khoi">
          <div className="luoi-nhan">
            {NHAN_DAN.map((k) => <button key={k} onClick={() => chon(thucHien({ loai: 'themNhan', kyTu: k, batDau: t, ketThuc: Math.min(tong || t + 3, t + 3) }))} aria-label={`Nhãn ${k}`}>{k}</button>)}
          </div>
        </div>
        <h3>Hình trang trí</h3>
        <div className="khoi">
          <div className="luoi-hinh">
            {HINH.map(([k, ten, svg]) => (
              <button key={k} onClick={() => chon(thucHien({ loai: 'themHinh', kieu: k, batDau: t, ketThuc: den, thuocTinh: k === 'gach' ? { rong: 0.3, y: 0.7 } : k === 'mui-ten' ? { rong: 0.18, cao: 0.1 } : {} }))}>
                {svg}<span>{ten}</span>
              </button>
            ))}
          </div>
          <span className="goi-y">Khung viền + mũi tên hợp để khoanh chỗ cần chú ý trong video hướng dẫn.</span>
          <CongCuVeHinh />
        </div>
      </>
    );
  }

  if (tab === 'phu-de') {
    const pd = duAn.phuDe;
    const dat = (x: Partial<typeof pd>, khoa?: string) => thucHien({ loai: 'datPhuDe', thayDoi: x }, khoa);
    return (
      <>
        <PhuDeTuDong mucId={mucId} coPhuDeVi={coPhuDeVi} baoToast={baoToast} />
        <TrangThaiHieu mucId={mucId} />
        <PhuDeNangCao duAn={duAn} mucId={mucId} baoToast={baoToast} />
        <HocTiengAnh duAn={duAn} mucId={mucId} baoToast={baoToast} />
        <h3>Phụ đề đốt vào hình</h3>
        {!coPhuDe ? (
          <div className="khoi"><span className="goi-y">Video này chưa có tệp phụ đề (.srt) — tạo tự động ở trên.</span></div>
        ) : (
          <div className="thuoc-tinh">
            <label>Đốt phụ đề</label>
            <div className="hang"><CongTac bat={pd.bat} doi={(b) => dat({ bat: b })} nhan="Đốt phụ đề cứng" /></div>
            <label>Ngôn ngữ</label>
            <div className="phan-doan">
              <button className="viet" disabled={!coPhuDeVi} aria-pressed={pd.nguon === 'vi'} onClick={() => dat({ nguon: 'vi' })}>Việt</button>
              <button className="goc" disabled={!coPhuDeGoc} aria-pressed={pd.nguon === 'goc'} onClick={() => dat({ nguon: 'goc' })}>Gốc</button>
              <button disabled={!coPhuDeVi || !coPhuDeGoc} aria-pressed={pd.nguon === 'ca-hai'} onClick={() => dat({ nguon: 'ca-hai' })}>Song ngữ</button>
            </div>
            <label>Kiểu</label>
            <div className="phan-doan">
              {([['nen', 'Nền đen'], ['vien', 'Viền'], ['bong', 'Bóng']] as const).map(([k, ten]) => <button key={k} aria-pressed={pd.kieu === k} onClick={() => dat({ kieu: k })}>{ten}</button>)}
            </div>
            <label>Vị trí</label>
            <div className="phan-doan">
              <button aria-pressed={pd.viTri === 'duoi'} onClick={() => dat({ viTri: 'duoi' })}>Dưới</button>
              <button aria-pressed={pd.viTri === 'tren'} onClick={() => dat({ viTri: 'tren' })}>Trên</button>
            </div>
            <label htmlFor="pd-font">Font</label>
            <select id="pd-font" className="o-nhap" value={pd.font} onChange={(e) => dat({ font: e.target.value })}>{FONT_CHU.map((f) => <option key={f}>{f}</option>)}</select>
            <label>Cỡ chữ</label>
            <div className="hang"><input type="range" min={20} max={110} value={pd.co} onChange={(e) => dat({ co: Number(e.target.value) }, 'pd-co')} aria-label="Cỡ phụ đề" /><output>{pd.co}</output></div>
            <label>Màu Việt</label>
            <div className="hang"><input type="color" value={pd.mau} onChange={(e) => dat({ mau: e.target.value }, 'pd-mau')} aria-label="Màu phụ đề Việt" /></div>
            <label>Màu gốc</label>
            <div className="hang"><input type="color" value={pd.mauGoc} onChange={(e) => dat({ mauGoc: e.target.value }, 'pd-maug')} aria-label="Màu phụ đề gốc" /></div>
            <span className="goi-y rong">Ngoài phụ đề cứng, bản xuất còn kèm phụ đề mềm bật/tắt được trong trình phát (chỉnh ở hộp Xuất).</span>
          </div>
        )}
      </>
    );
  }

  if (tab === 'am-thanh') {
    const am = duAn.amThanh;
    const tuQuay = m.loai === 'tu-quay';
    return (
      <>
        <h3>Âm thanh</h3>
        <div className="thuoc-tinh">
          <label>Rãnh</label>
          <div className="phan-doan" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <button className="viet" aria-pressed={am.ranh === 'vi'} disabled={!m.vi} onClick={() => thucHien({ loai: 'datAmThanh', ranh: 'vi' })}>{tuQuay ? 'Âm thanh gốc' : 'Chỉ giọng Việt'}</button>
            {!tuQuay && <button className="goc" aria-pressed={am.ranh === 'viGoc'} disabled={!m.viGoc} onClick={() => thucHien({ loai: 'datAmThanh', ranh: 'viGoc' })}>Việt + giọng gốc</button>}
            <button aria-pressed={am.ranh === 'tat'} onClick={() => thucHien({ loai: 'datAmThanh', ranh: 'tat' })}>Không tiếng</button>
          </div>
          <label>Âm lượng</label>
          <div className="hang">
            <input type="range" min={0} max={200} step={5} value={Math.round(am.amLuong * 100)} disabled={am.ranh === 'tat'} onChange={(e) => thucHien({ loai: 'datAmThanh', amLuong: Number(e.target.value) / 100 }, 'am-luong')} aria-label="Âm lượng" />
            <output>{Math.round(am.amLuong * 100)}%</output>
          </div>
          <span className="goi-y rong">Trên 100% chỉ nghe được ở bản xuất (trình xem trước tối đa 100%).</span>
        </div>
        <BangLamSach duAn={duAn} thucHien={thucHien} mucId={mucId} t={t} baoToast={baoToast} />
        <BangMixer duAn={duAn} thucHien={thucHien} mucId={mucId} baoToast={baoToast} />
        <AmThanhTuDong duAn={duAn} thucHien={thucHien} mucId={mucId} baoToast={baoToast} />
        <LamSachTieng duAn={duAn} thucHien={thucHien} mucId={mucId} baoToast={baoToast} />
        {duAn.amPhu.length > 0 && (
          <>
            <h3>Đang dùng</h3>
            <div className="ds-ban-xuat">
              {duAn.amPhu.map((x) => (
                <div key={x.id} className="dong-ban">
                  <span data-goi-y={x.ten} className="ten-am">{x.kieu === 'nhac' ? Icon.nhac(12) : Icon.loa(12)} {x.ten}</span>
                  <small className="so goi-y">{tgChinhXac(x.batDau)}–{tgChinhXac(x.ketThuc)}</small>
                  <button className="nut trong nho" onClick={() => datChon(x.id)}>Sửa</button>
                </div>
              ))}
            </div>
          </>
        )}
        <h3>Meme &amp; hài</h3>
        <div className="khoi"><BangMeme t={t} baoToast={baoToast} chon={chon} /></div>
        <h3>Nhạc nền &amp; hiệu ứng từ kho</h3>
        <div className="khoi">
          <KhoLuoi
            loai={['nhac-nen', 'hieu-ung-am-thanh']}
            dung={(mk) => {
              if (!mk.duongDan) return;
              const nhac = mk.loai === 'nhac-nen';
              const tl = mk.thoiLuong ?? 0;
              chon(thucHien({
                loai: 'themAmPhu', khoId: mk.id, tep: mk.duongDan, ten: mk.tenVi, kieu: nhac ? 'nhac' : 'sfx',
                batDau: nhac ? 0 : t, ketThuc: nhac ? tong : undefined, thoiLuongTep: tl, lufs: mk.doLonLUFS ?? null, lapLai: nhac && tl > 0 && tl < tong,
              }));
            }}
          />
          <span className="goi-y">Nhạc nền phủ cả bản dựng (tự lặp nếu ngắn hơn), âm lượng 30 % sau khi chuẩn hoá −16 LUFS để không lấn giọng. Hiệu ứng đặt tại đầu phát. Kéo khối trên rãnh âm thanh để dời.</span>
        </div>
      </>
    );
  }

  if (tab === 'cat') {
    const ch = duAn.chuoi;
    const nguyenVen = ch.length === 1 && !ch[0].nguon && ch[0].a === 0 && Math.abs(ch[0].b - thoiLuong) < 0.05;
    return (
      <>
        <h3>Cắt</h3>
        <div className="khoi">
          <div className="thuoc-tinh" style={{ padding: 0 }}>
            <label>Bản dựng dài</label><span className="so">{tgChinhXac(tong)}</span>
            <label>Số clip</label><span className="so">{ch.length}</span>
          </div>
          <div className="hang" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button className="nut nho" data-goi-y="Tách clip tại đầu phát (S hoặc ⌘B)" onClick={() => thucHien({ loai: 'catTai', t })}>{Icon.keo(13)} Tách tại đây</button>
            <button className="nut nho" data-goi-y="Bỏ phần trước đầu phát (Q)" onClick={() => thucHien({ loai: 'tachXoa', t, phia: 'truoc' })}>Bắt đầu từ đây</button>
            <button className="nut nho" data-goi-y="Bỏ phần sau đầu phát (W)" onClick={() => thucHien({ loai: 'tachXoa', t, phia: 'sau' })}>Kết thúc ở đây</button>
          </div>
          <h3 style={{ padding: '6px 0 0' }}>Cắt bỏ một đoạn giữa</h3>
          <div className="hang" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <button className="nut nho" onClick={() => datIo({ ...io, vao: t })} data-goi-y="Điểm vào (I)">Vào {io.vao !== null ? tgChinhXac(io.vao) : '—'}</button>
            <button className="nut nho" onClick={() => datIo({ ...io, ra: t })} data-goi-y="Điểm ra (O)">Ra {io.ra !== null ? tgChinhXac(io.ra) : '—'}</button>
          </div>
          <button className="nut nguy nho" disabled={io.vao === null || io.ra === null} onClick={() => { thucHien({ loai: 'catBoDoan', a: io.vao!, b: io.ra! }); datIo({ vao: null, ra: null }); }}>{Icon.keo(13)} Cắt bỏ đoạn vào–ra (X)</button>
          {duAn.doanCon.length > 0 && (
            <>
              <h3 style={{ padding: '6px 0 0' }}>Đoạn con đã lưu</h3>
              <div className="ds-ban-xuat">
                {duAn.doanCon.map((d) => (
                  <div key={d.id} className="dong-ban">
                    <span data-goi-y={d.ten}>{'★'.repeat(d.sao)}{d.sao ? ' ' : ''}{d.ten}</span>
                    <small className="so goi-y">{tgChinhXac(d.a)}–{tgChinhXac(d.b)}</small>
                    <button className="nut trong nho" data-goi-y="Chèn đoạn này vào đầu phát" onClick={() => thucHien({ loai: 'chenDoanCon', id: d.id, t })}>Chèn</button>
                    <button className="nut trong nho" data-goi-y="Bản dựng = đúng đoạn này" onClick={() => thucHien({ loai: 'dungDoanCon', id: d.id })}>Chỉ dùng</button>
                  </div>
                ))}
              </div>
            </>
          )}
          <DungTheoNhip duAn={duAn} thucHien={thucHien} mucId={mucId} baoToast={baoToast} />
          <button className="nut trong nho" disabled={nguyenVen} onClick={() => thucHien({ loai: 'datLaiCat' })}>{Icon.thuLai(13)} Dùng lại toàn bộ video</button>
          <span className="goi-y">Video gốc không bao giờ bị sửa — cắt chỉ áp vào bản xuất. Trên timeline: kéo mép một clip để cắt, kéo thân để đổi chỗ, ⌫ xoá clip đang chọn (phần sau dồn lên).</span>
        </div>
      </>
    );
  }

  if (tab === 'khung') {
    const x = duAn.xuat;
    return (
      <>
        <h3>Khung hình xuất</h3>
        <div className="khoi">
          <div className="phan-doan" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            {KHUNG.map(([k, ten, phu]) => (
              <button key={k} aria-pressed={x.khung === k} onClick={() => thucHien({ loai: 'datKhung', khung: k })} style={{ justifyContent: 'space-between' }}>
                <span>{ten}</span><small className="so" style={{ opacity: 0.7 }}>{phu}</small>
              </button>
            ))}
          </div>
          {x.khung !== 'goc' && (
            <div className="thuoc-tinh" style={{ padding: 0 }}>
              <label>Cách vừa</label>
              <div className="phan-doan">
                <button aria-pressed={x.cachVua === 'cat'} onClick={() => thucHien({ loai: 'datKhung', cachVua: 'cat' })}>Cắt cho đầy</button>
                <button aria-pressed={x.cachVua === 'nen-mo'} onClick={() => thucHien({ loai: 'datKhung', cachVua: 'nen-mo' })}>Nền mờ</button>
              </div>
              {x.cachVua === 'cat' && (
                <>
                  <label>Trái ↔ phải</label>
                  <div className="hang"><input type="range" min={0} max={100} value={Math.round(x.reX * 100)} onChange={(e) => thucHien({ loai: 'datKhung', reX: Number(e.target.value) / 100 }, 're-x')} aria-label="Vị trí cắt ngang" /><output>{Math.round(x.reX * 100)}%</output></div>
                  <label>Trên ↔ dưới</label>
                  <div className="hang"><input type="range" min={0} max={100} value={Math.round(x.reY * 100)} onChange={(e) => thucHien({ loai: 'datKhung', reY: Number(e.target.value) / 100 }, 're-y')} aria-label="Vị trí cắt dọc" /><output>{Math.round(x.reY * 100)}%</output></div>
                </>
              )}
            </div>
          )}
          <span className="goi-y">Đổi khung không làm lệch chữ/logo: vị trí lớp tính theo khung ra. Giữ người trong khung: bảng thuộc tính của clip → Theo người (reframe).</span>
        </div>
        <TuZoomConTro mucId={mucId} duAn={duAn} thucHien={thucHien} baoToast={baoToast} />
        <MauDuAnBang baoToast={baoToast} />
        <NutBrandEx baoToast={baoToast} />
        <NutSoatGoi />
      </>
    );
  }

  if (tab === 'bia') {
    const b = duAn.anhBia;
    return (
      <>
        <h3>Ảnh bìa</h3>
        <div className="khoi">
          <div className="thuoc-tinh" style={{ padding: 0 }}>
            <label>Nhúng ảnh bìa</label>
            <div className="hang"><CongTac bat={b.bat} doi={(v) => thucHien({ loai: 'datAnhBia', bat: v })} nhan="Nhúng ảnh bìa" /></div>
            <label>Khung hình</label><span className="so">{tgChinhXac(b.t)}</span>
          </div>
          <button className="nut nho" onClick={() => thucHien({ loai: 'datAnhBia', bat: true, t })}>{Icon.bia(13)} Lấy khung tại đầu phát</button>
          <span className="goi-y">Ảnh bìa là khung hình này KÈM chữ/logo đang hiện, được nhúng vào mp4 (Finder, Photos hiện nó) và lưu thêm tệp .jpg cạnh bản xuất để đăng YouTube.</span>
        </div>
      </>
    );
  }

  const sc = SAP_CO[tab];
  return (
    <>
      <h3>{sc?.tieuDe ?? 'Sắp có'} <span className="the-sap-co">{sc?.dot ?? 'Đợt sau'}</span></h3>
      <div className="khoi">
        <span className="goi-y">Chỗ này đã chừa sẵn trong trình dựng. Sẽ có:</span>
        <ul className="ds-sap-co">{sc?.ds.map((x) => <li key={x}>{x}</li>)}</ul>
        <span className="goi-y">Mọi công cụ mới đều là LỆNH của trình dựng — hoàn tác được bằng ⌘Z, và trợ lý AI gọi được.</span>
      </div>
    </>
  );
}

/** Làm sạch tiếng video tự quay: khử ồn, nhạc lùi khi nói, chuẩn hoá −14 LUFS (áp khi xuất) + cắt khoảng lặng. */
function LamSachTieng({ duAn, thucHien, mucId, baoToast }: { duAn: DuAn; thucHien: ThucHien; mucId: string; baoToast: (m: string) => void }) {
  const am = duAn.amThanh;
  const [nguong, datNguong] = useState(-35);
  const [toiThieu, datToiThieu] = useState(0.8);
  const [dang, datDang] = useState(false);
  const catLang = async () => {
    datDang(true);
    const ds = [...new Set(duAn.chuoi.map((c) => c.nguon))];
    const r = await window.ctlt.khoangLang(mucId, am.ranh === 'viGoc' ? 'viGoc' : 'vi', ds, nguong, toiThieu);
    datDang(false);
    if (!r.ok || !r.khoang) { baoToast(r.loi ?? 'Không dò được khoảng lặng.'); return; }
    const truoc = tongDai(duAn);
    const x = thucHien({ loai: 'catKhoangLang', khoang: r.khoang, dem: 0.15 });
    if (!x.loi) baoToast(`Đã cắt ${r.khoang.length} khoảng lặng, bớt ${(truoc - tongDai(x.duAn)).toFixed(1)} giây — ⌘Z để hoàn tác.`);
  };
  const [dangDem, datDangDem] = useState(false);
  const catDem = async () => {
    datDangDem(true);
    const ds = [...new Set(duAn.chuoi.map((c) => c.nguon))];
    const r = await window.ctlt.tuDem(mucId, am.ranh === 'viGoc' ? 'viGoc' : 'vi', ds);
    datDangDem(false);
    if (!r.ok || !r.khoang) { baoToast(r.loi ?? 'Không dò được từ đệm.'); return; }
    if (!r.khoang.length) { baoToast(r.thieu?.length ? 'Chưa có mốc từng từ — chạy "Phụ đề tự động" (Whisper) cho video này trước.' : 'Không thấy từ đệm / chỗ ậm ừ nào.'); return; }
    const truoc = tongDai(duAn);
    const x = thucHien({ loai: 'catKhoangLang', khoang: r.khoang, dem: 0.03 });
    const nTu = r.khoang.filter((k) => k.ly === 'tu').length;
    if (!x.loi) baoToast(`Đã cắt ${nTu} từ đệm + ${r.khoang.length - nTu} chỗ ậm ừ, bớt ${(truoc - tongDai(x.duAn)).toFixed(1)} giây — ⌘Z để hoàn tác.${r.thieu?.length ? ` (${r.thieu.length} nguồn chưa có mốc từ.)` : ''}`);
  };
  return (
    <>
      <h3>Làm sạch tiếng</h3>
      <div className="thuoc-tinh">
        <label>Khử ồn</label>
        <div className="hang"><CongTac bat={am.khuNhieu} doi={(b) => thucHien({ loai: 'datAmThanh', khuNhieu: b })} nhan="Khử ồn tiếng video" /></div>
        <label>Nhạc lùi khi nói</label>
        <div className="hang"><CongTac bat={am.giamNhacKhiNoi} doi={(b) => thucHien({ loai: 'datAmThanh', giamNhacKhiNoi: b })} nhan="Nhạc nền lùi khi có tiếng nói" /></div>
        <label>Làm rõ giọng</label>
        <div className="hang"><CongTac bat={!!am.lamRoGiong} doi={(b) => thucHien({ loai: 'datAmThanh', lamRoGiong: b })} nhan="Làm rõ tiếng nói" /><span className="goi-y">lọc ù, nâng dải giọng, nén, cân câu to nhỏ</span></div>
        <label>Chuẩn −14 LUFS</label>
        <div className="hang"><CongTac bat={am.chuanHoa} doi={(b) => thucHien({ loai: 'datAmThanh', chuanHoa: b })} nhan="Chuẩn hoá độ to −14 LUFS" /></div>
        <span className="goi-y rong">Ba mục trên áp ở bản xuất. −14 LUFS là độ to YouTube / TikTok dùng — video không bị nền tảng vặn nhỏ.</span>
        <label>Ngưỡng im</label>
        <div className="phan-doan">{[-40, -35, -30].map((n) => <button key={n} aria-pressed={nguong === n} onClick={() => datNguong(n)}>{n} dB</button>)}</div>
        <label>Im từ</label>
        <div className="phan-doan">{[0.5, 0.8, 1.2].map((n) => <button key={n} aria-pressed={toiThieu === n} onClick={() => datToiThieu(n)}>{String(n).replace('.', ',')} s</button>)}</div>
      </div>
      <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
        <button className="nut nho" disabled={dang || am.ranh === 'tat'} onClick={() => void catLang()}>{dang ? 'Đang dò khoảng lặng…' : 'Cắt khoảng lặng'}</button>
        <button className="nut nho" disabled={dangDem || am.ranh === 'tat'} onClick={() => void catDem()} data-goi-y="Cắt ờ, à, ừm, um… và chỗ ậm ừ Whisper bỏ qua — cần chạy Phụ đề tự động trước">{dangDem ? 'Đang dò từ đệm…' : 'Cắt từ đệm (ờ, à…)'}</button>
      </div>
    </>
  );
}

const tongDai = (d: DuAn) => d.chuoi.reduce((s, c) => s + daiDung(c), 0);

/** Phụ đề tự động bằng Whisper chạy trên máy (cài lười). */
function PhuDeTuDong({ mucId, coPhuDeVi, baoToast }: { mucId: string; coPhuDeVi: boolean; baoToast: (m: string) => void }) {
  const cc = useCongCu();
  const [nn, datNn] = useState<'auto' | 'vi' | 'en' | 'zh'>('vi');
  const v = viecCua(cc, (x) => x.loai === 'phu-de' && x.mucId === mucId);
  const dang = !!v && (v.giai === 'chay' || v.giai === 'cho');
  return (
    <>
      <h3>Phụ đề tự động</h3>
      <CanGoi goi="phu-de">
        <div style={{ display: 'grid', gap: 8 }}>
        <span className="goi-y">Giọng nói trong video</span>
        <div className="phan-doan" style={{ flexDirection: 'row' }}>{([['vi', 'Việt'], ['en', 'Anh'], ['zh', 'Trung'], ['auto', 'Tự nhận']] as const).map(([k, n]) => <button key={k} aria-pressed={nn === k} onClick={() => datNn(k)}>{n}</button>)}</div>
        {v && <ThanhViec v={v} />}
        <button className="nut chinh nho" disabled={dang} onClick={async () => {
          if (coPhuDeVi && nn !== 'en' && nn !== 'zh' && !window.confirm('Video đã có phụ đề tiếng Việt. Tạo lại sẽ thay tệp đó (bản cũ giữ đuôi .bak). Tiếp tục?')) return;
          const r = await window.ctlt.taoPhuDe(mucId, nn);
          if (!r.ok) baoToast(r.loi ?? 'Không tạo được phụ đề.');
        }}>{dang ? 'Đang tạo phụ đề…' : coPhuDeVi ? 'Tạo lại phụ đề' : 'Tạo phụ đề'}</button>
        <span className="goi-y">Whisper large-v3-turbo chạy trên chip Apple; lần đầu tải mô hình ~1,6 GB.</span>
        </div>
      </CanGoi>
    </>
  );
}

/** Dựng theo nhịp: bắt nhịp (nhạc nền hoặc tiếng video) rồi rải đoạn con có sao lên mỗi N nhịp. */
function DungTheoNhip({ duAn, thucHien, mucId, baoToast }: { duAn: DuAn; thucHien: ThucHien; mucId: string; baoToast: (m: string) => void }) {
  const [N, datN] = useState(4);
  const [sao, datSao] = useState(1);
  const [tat, datTat] = useState(true);
  const [dang, datDang] = useState(false);
  const soNhip = duAn.danhDau.filter((x) => x.loai !== 'tay').length;
  const coNhac = duAn.amPhu.some((x) => x.kieu === 'nhac');
  const batTiengVideo = async () => {
    datDang(true);
    const r = await window.ctlt.nhip({ mucId, ban: duAn.amThanh.ranh === 'viGoc' ? 'viGoc' : 'vi' });
    datDang(false);
    if (!r.ok || !r.beat) { baoToast(r.loi ?? 'Không bắt được nhịp.'); return; }
    // Nhịp theo giây nguồn của video chính ⇒ giây dựng qua từng clip của nó.
    const sangT = (ds: number[]) => {
      const ra: number[] = [];
      let T = 0;
      for (const c of duAn.chuoi) {
        if (!c.nguon) for (const b of ds) if (b >= c.a && b < c.b) ra.push(Math.round((T + dungTai(c, b)) * 1000) / 1000);
        T += daiDung(c);
      }
      return ra;
    };
    thucHien({ loai: 'datMocNhip', beat: sangT(r.beat), downbeat: sangT(r.downbeat ?? []) });
    baoToast(`Tiếng video: ${Math.round(r.bpm ?? 0)} BPM, ${r.beat.length} nhịp.`);
  };
  return (
    <>
      <h3 style={{ padding: '6px 0 0' }}>Dựng theo nhịp nhạc</h3>
      <span className="goi-y">
        {soNhip ? `Đã có ${soNhip} mốc nhịp.` : coNhac ? 'Chọn khối nhạc nền trên timeline › “Bắt nhịp”, hoặc:' : 'Thêm nhạc nền ở tab Âm thanh rồi bắt nhịp, hoặc:'}
      </span>
      <button className="nut trong nho" disabled={dang} onClick={() => void batTiengVideo()}>{dang ? 'Đang bắt nhịp…' : 'Bắt nhịp tiếng của video'}</button>
      <div className="thuoc-tinh" style={{ padding: 0 }}>
        <label>Mỗi clip</label>
        <div className="phan-doan">{[1, 2, 4, 8].map((n) => <button key={n} aria-pressed={N === n} onClick={() => datN(n)}>{n} nhịp</button>)}</div>
        <label>Đoạn con từ</label>
        <div className="phan-doan">{[0, 1, 3].map((n) => <button key={n} aria-pressed={sao === n} onClick={() => datSao(n)}>{n ? `${n}★` : 'mọi đoạn'}</button>)}</div>
        <label>Tắt tiếng video</label>
        <div className="hang"><CongTac bat={tat} doi={datTat} nhan="Tắt tiếng video" /></div>
      </div>
      <button className="nut chinh nho" disabled={!soNhip} onClick={() => { const r = thucHien({ loai: 'catTheoNhip', moiN: N, saoToiThieu: sao, tatTieng: tat }); if (r.loi) baoToast(r.loi); else baoToast(`Đã rải ${r.duAn.chuoi.length} clip theo nhịp — ⌘Z để hoàn tác.`); }}>Tự cắt theo nhịp</button>
    </>
  );
}

function AnhNho({ mucId }: { mucId: string }) {
  const [url, datUrl] = useState<string | null>(null);
  useEffect(() => { let huy = false; void window.ctlt.anhNho(mucId).then((u) => { if (!huy) datUrl(u); }); return () => { huy = true; }; }, [mucId]);
  return url ? <img src={url} alt="" /> : <span className="o-anh" />;
}

export function CongTac({ bat, doi, nhan }: { bat: boolean; doi: (b: boolean) => void; nhan: string }) {
  return <button className="cong-tac" role="switch" aria-checked={bat} aria-label={nhan} onClick={() => doi(!bat)} />;
}

/** Áp mẫu dự án (dựng sẵn + từ kho) cho dự án ĐANG mở — cả mẫu là một bước ⌘Z. */
function MauDuAnBang({ baoToast }: { baoToast: (m: string) => void }) {
  const [dang, datDang] = useState<string | null>(null);
  const chay = async (ten: string, ts: unknown, nhan: string) => {
    datDang(nhan);
    const r = await goiCongCu(ten, ts);
    datDang(null);
    baoToast(r.loi ?? (Array.isArray(r.ketQua) ? r.ketQua.join(' · ') : String(r.ketQua)));
  };
  return (
    <>
      <h3>Mẫu dự án</h3>
      <div className="khoi">
        <span className="goi-y">Áp cả gói: khung, chữ, màu, âm thanh, nhạc kho và việc trên máy (cắt từ đệm, phụ đề động…). Một bước ⌘Z để bỏ.</span>
        <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
          {(Object.keys(MAU_DU_AN) as MaMauDuAn[]).map((k) => (
            <button key={k} className="nut trong nho" disabled={!!dang} data-goi-y={MAU_DU_AN[k].mo} onClick={() => void chay('ap_mau_du_an', { mau: k }, MAU_DU_AN[k].ten)}>{MAU_DU_AN[k].ten}</button>
          ))}
        </div>
        <KhoLuoi loai={['mau-du-an']} nhanDung="Áp" dung={(mk) => void chay('them_tu_kho', { id: mk.id }, mk.tenVi)} />
        {dang && <span className="goi-y">Đang áp: {dang}…</span>}
      </div>
    </>
  );
}
