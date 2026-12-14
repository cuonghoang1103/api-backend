/**
 * Hộp Xuất: chọn chất lượng / phụ đề mềm / ảnh bìa ⇒ vẽ mỗi trạng thái lớp phủ khác nhau thành một PNG (cùng hàm
 * vẽ với khung xem) ⇒ main ghép bằng ffmpeg cục bộ. Có tiến độ, nút huỷ; bản xuất là tệp MỚI `… [chỉnh sửa].mp4`.
 */
import { useEffect, useRef, useState } from 'react';
import { chiaKhungPhu, kichThuocXuat, type CauTg, type DuAn, type HoaTron } from '../../shared/duAn';
import type { TienDoXuat } from '../../shared/ipc';
import { dinhDangThoiLuong } from '../../shared/tenTep';
import type { MoPhat } from '../App';
import { Icon } from '../Hinh';
import { ghiNgayXuat } from '../GoiY';
import { CongTac } from './BangCongCu';
import type { ThucHien } from './TrinhDung';
import { choFont, veLopPhu, type KhoAnh } from './ve';
import { dangKyFontKho } from './fontKho';
import { laAnhDong, napAnhDong } from './anhDong';
import { veChuyenGLPhien } from './glChuyen';

const TEN_GIAI: Record<TienDoXuat['giai'], string> = {
  'chuan-bi': 'Đang chuẩn bị…', nen: 'Đang dựng hình nền (lượt 1/2)…', 'tach-nguoi': 'Đang tách người khỏi nền (Apple Vision, trên máy)…', 'ma-hoa': 'Đang mã hoá video…', 'anh-bia': 'Đang nhúng ảnh bìa…', xong: 'Xong', loi: 'Lỗi', huy: 'Đã huỷ',
};

export function HopXuat({ mucId, duAn: duAnVao, tong, vw, vh, cauVi, cauGoc, khoAnh, dong, moPhat, baoToast, thucHien }: {
  mucId: string; duAn: DuAn; tong: number; vw: number; vh: number; cauVi: CauTg[]; cauGoc: CauTg[]; khoAnh: KhoAnh;
  dong: () => void; moPhat: (p: MoPhat) => void; baoToast: (m: string) => void; thucHien: ThucHien;
}) {
  let duAn = duAnVao;
  const [td, datTd] = useState<TienDoXuat | null>(null);
  const [veKhung, datVeKhung] = useState<{ da: number; tong: number; ten?: string } | null>(null);
  const [loi, datLoi] = useState<string | null>(null);
  const phien = useRef<string | null>(null);
  const batDauLuc = useRef(0);
  const [bayGio, datBayGio] = useState(Date.now());

  const { rong, cao } = kichThuocXuat(duAn.xuat.chatLuong, duAn.xuat.khung, vw, vh);
  const dangChay = (veKhung !== null && !td) || (td !== null && (td.giai === 'chuan-bi' || td.giai === 'nen' || td.giai === 'tach-nguoi' || td.giai === 'ma-hoa' || td.giai === 'anh-bia'));

  useEffect(() => window.ctlt.onTienDoXuat((x) => {
    if (x.phien !== phien.current) return;
    datTd(x);
    if (x.giai === 'xong') ghiNgayXuat();
  }), []);
  useEffect(() => {
    if (!dangChay) return undefined;
    const h = window.setInterval(() => datBayGio(Date.now()), 500);
    return () => window.clearInterval(h);
  }, [dangChay]);
  useEffect(() => {
    const phim = (e: KeyboardEvent) => { if (e.key === 'Escape' && !dangChay) dong(); };
    window.addEventListener('keydown', phim);
    return () => window.removeEventListener('keydown', phim);
  }, [dangChay, dong]);

  const xuat = async () => {
    datLoi(null);
    datTd(null);
    if (!duAn.chuoi.length || tong < 0.05) { datLoi('Không còn đoạn nào để xuất.'); return; }
    batDauLuc.current = Date.now();
    // Sticker động: giải mã đủ khung trước, đánh dấu lớp "động" để mỗi khung hình một ảnh phủ.
    for (const l of duAn.lop) {
      if (l.loai !== 'anh' || l.an) continue;
      const u = await window.ctlt.docAnhLop(mucId, l.tep);
      if (u) await napAnhDong(l.tep, u);
    }
    const duAnGoc = duAn;
    duAn = { ...duAnGoc, lop: duAnGoc.lop.map((l) => (l.loai === 'anh' && laAnhDong(l.tep) ? { ...l, dong: true } : l)) };
    // Hai tầng ảnh phủ: thường (trên cùng, kèm phụ đề đốt) và SAU người (lớp đánh dấu "sau người").
    const ds = chiaKhungPhu(duAn, cauVi, cauGoc, 0, tong, 30, (l) => !l.sauNguoi && !l.hoaTron);
    // Mỗi chế độ hoà trộn một tầng riêng (ffmpeg trộn tầng đó với video theo đúng chế độ).
    const cheHoa = [...new Set(duAn.lop.filter((l) => l.hoaTron && !l.sauNguoi && !l.an && l.batDau < tong).map((l) => l.hoaTron!))];
    const dsHoa = cheHoa.map((m) => ({ m, ds: chiaKhungPhu(duAn, cauVi, cauGoc, 0, tong, 30, (l) => l.hoaTron === m && !l.sauNguoi, false) }));
    const coSau = duAn.lop.some((l) => l.sauNguoi && !l.an && l.batDau < tong);
    const dsSau = coSau ? chiaKhungPhu(duAn, cauVi, cauGoc, 0, tong, 30, (l) => !!l.sauNguoi, false) : [];
    const coPhu = ds.some((d) => d.khoa !== '');
    const coPhuSau = dsSau.some((d) => d.khoa !== '');
    const khoa: string[] = [];
    const chiSo = new Map<string, number>();
    const nguon = new Map<string, { d: (typeof ds)[number]; sau: boolean }>();
    const nguonTang = new Map<string, HoaTron>();
    const ghi = (x: typeof ds, sau: boolean) => { for (const d of x) { const k = `${sau ? 's' : 't'}:${d.khoa}`; if (!chiSo.has(k)) { chiSo.set(k, khoa.length); khoa.push(k); nguon.set(k, { d, sau }); } } };
    const ghiTang = (x: typeof ds, m: HoaTron) => { for (const d of x) { const k = `h-${m}:${d.khoa}`; if (!chiSo.has(k)) { chiSo.set(k, khoa.length); khoa.push(k); nguon.set(k, { d, sau: false }); nguonTang.set(k, m); } } };
    if (coPhu) ghi(ds, false);
    if (coPhuSau) ghi(dsSau, true);
    for (const h of dsHoa) ghiTang(h.ds, h.m);
    datVeKhung({ da: 0, tong: khoa.length });
    const mo = await window.ctlt.xuatMo(mucId, { duAn, soKhung: khoa.length });
    if (!mo.ok || !mo.phien) { datVeKhung(null); datLoi(mo.loi ?? 'Không mở được phiên xuất.'); return; }
    phien.current = mo.phien;
    try {
      dangKyFontKho((await window.ctlt.kho()).muc);
      await choFont(duAn);
      const cv = document.createElement('canvas');
      cv.width = rong;
      cv.height = cao;
      const c = cv.getContext('2d')!;
      for (let i = 0; i < khoa.length; i += 1) {
        if (phien.current !== mo.phien) return;
        const { d, sau } = nguon.get(khoa[i])!;
        const m = nguonTang.get(khoa[i]);
        c.clearRect(0, 0, rong, cao);
        veLopPhu(c, duAn, { t: d.t, lop: d.lop, cauVi: d.cauVi >= 0 ? cauVi[d.cauVi].chu : null, cauGoc: d.cauGoc >= 0 ? cauGoc[d.cauGoc].chu : null }, rong, cao, khoAnh,
          m ? (l) => l.hoaTron === m && !l.sauNguoi : (l) => !!l.sauNguoi === sau && (sau || !l.hoaTron), !sau && !m);
        const blob = await new Promise<Blob | null>((res) => cv.toBlob(res, 'image/png'));
        if (!blob) throw new Error('Không vẽ được lớp phủ.');
        const r = await window.ctlt.xuatKhung(mo.phien, i, new Uint8Array(await blob.arrayBuffer()));
        if (!r.ok) throw new Error(r.loi ?? 'Không gửi được khung lớp phủ.');
        datVeKhung({ da: i + 1, tong: khoa.length });
      }
      // Chuyển cảnh GL: main lấy khung hai bên chỗ nối, ở đây vẽ shader (cùng hàm với "Xem chuyển cảnh thật").
      if (duAn.chuoi.some((c) => c.chuyen?.kieu.startsWith('gl:'))) {
        await veChuyenGLPhien(mo.phien, (da, n) => datVeKhung({ da, tong: n, ten: 'chuyển cảnh GL' }));
      }
      const r = await window.ctlt.xuatChay(
        mo.phien,
        coPhu ? ds.map((d) => ({ k: chiSo.get(`t:${d.khoa}`)!, dai: d.b - d.a })) : [],
        coPhuSau ? dsSau.map((d) => ({ k: chiSo.get(`s:${d.khoa}`)!, dai: d.b - d.a })) : [],
        dsHoa.filter((h) => h.ds.some((d) => d.khoa !== '')).map((h) => ({ che: h.m, doan: h.ds.map((d) => ({ k: chiSo.get(`h-${h.m}:${d.khoa}`)!, dai: d.b - d.a })) })),
      );
      if (!r.ok) throw new Error(r.loi ?? 'Không bắt đầu được ffmpeg.');
    } catch (e) {
      await window.ctlt.xuatHuy(mo.phien);
      phien.current = null;
      datVeKhung(null);
      datLoi((e as Error).message);
    }
  };

  const huy = async () => {
    if (phien.current) await window.ctlt.xuatHuy(phien.current);
    datTd((x) => (x ? { ...x, giai: 'huy' } : x));
    datVeKhung(null);
    phien.current = null;
  };

  const xemBan = async () => {
    const ds = await window.ctlt.thuVien();
    const b = ds.find((m) => m.id === mucId)?.banXuat.find((x) => x.ten === td?.tep);
    if (b) { dong(); moPhat({ mucId, banXuat: b.url }); } else baoToast('Không tìm thấy bản xuất trong thư viện.');
  };

  const daChay = Math.max(0, (bayGio - batDauLuc.current) / 1000);
  const pt = td?.phanTram ?? 0;
  const conLai = (td?.giai === 'ma-hoa' || td?.giai === 'nen' || td?.giai === 'tach-nguoi') && pt > 3 ? (daChay / pt) * (100 - pt) : null;

  return (
    <div className="nen-hop" onPointerDown={(e) => { if (e.target === e.currentTarget && !dangChay) dong(); }}>
      <div className="hop" role="dialog" aria-modal="true" aria-label="Xuất video">
        <div className="bang-dau">
          <h2>Xuất video</h2>
          <span className="gian" />
          {!dangChay && <button className="nut trong nho vuong" aria-label="Đóng" onClick={dong}>{Icon.dong(14)}</button>}
        </div>

        {!td && veKhung === null && (
          <div className="thuoc-tinh">
            <label>Chất lượng</label>
            <div className="phan-doan">
              <button aria-pressed={duAn.xuat.chatLuong === '720p'} onClick={() => thucHien({ loai: 'datXuat', chatLuong: '720p' })}>720p</button>
              <button aria-pressed={duAn.xuat.chatLuong === '1080p'} onClick={() => thucHien({ loai: 'datXuat', chatLuong: '1080p' })}>1080p</button>
            </div>
            <span className="nhan">Kích thước</span><span className="so">{rong}×{cao} · mp4 H.264 + AAC</span>
            <span className="nhan">Độ dài</span><span className="so">{dinhDangThoiLuong(tong)}{duAn.chuoi.length > 1 ? ` · ghép ${duAn.chuoi.length} clip` : ''}</span>
            <span className="nhan">Lớp phủ</span><span>{duAn.lop.filter((l) => !l.an).length} lớp{duAn.phuDe.bat ? ' + phụ đề cứng' : ''}</span>
            <label>Phụ đề mềm</label>
            <div className="hang"><CongTac bat={duAn.xuat.kemPhuDeMem} doi={(b) => thucHien({ loai: 'datXuat', kemPhuDeMem: b })} nhan="Kèm phụ đề mềm" /><span className="goi-y">bật/tắt được khi xem</span></div>
            <label>Ảnh bìa</label>
            <div className="hang"><CongTac bat={duAn.anhBia.bat} doi={(b) => thucHien({ loai: 'datAnhBia', bat: b })} nhan="Nhúng ảnh bìa" /><span className="goi-y so">khung {dinhDangThoiLuong(duAn.anhBia.t)}</span></div>
            <span className="goi-y rong">Lưu thành tệp MỚI “… [chỉnh sửa].mp4” cạnh video gốc — video gốc giữ nguyên. Mã hoá trên máy bằng ffmpeg, không gửi đi đâu.</span>
            {loi && <div className="loi-thanh rong">{loi}</div>}
          </div>
        )}

        {(td || veKhung !== null) && (
          <div className="tien-do-xuat">
            <b>{td ? TEN_GIAI[td.giai] : `Đang vẽ ${veKhung!.ten ?? 'lớp phủ'} ${veKhung!.da}/${veKhung!.tong}…`}</b>
            <div className={`thanh-tien-do${!td && veKhung ? '' : ''}`}><i style={{ width: `${td ? (td.giai === 'xong' ? 100 : pt) : veKhung && veKhung.tong ? (veKhung.da / veKhung.tong) * 5 : 0}%` }} /></div>
            <div className="so">
              <span>{td && td.tong ? `${dinhDangThoiLuong(td.daLam)} / ${dinhDangThoiLuong(td.tong)}` : ''}{td?.maHoa ? ` · ${td.maHoa === 'h264_videotoolbox' ? 'mã hoá phần cứng' : 'mã hoá phần mềm'}` : ''}</span>
              <span>{td?.giai === 'xong' ? `Mất ${dinhDangThoiLuong(daChay)}` : dangChay ? `Đã chạy ${dinhDangThoiLuong(daChay)}${conLai !== null ? ` · còn ~${dinhDangThoiLuong(conLai)}` : ''}` : ''}</span>
            </div>
            {td?.giai === 'xong' && <span className="chon-duoc" style={{ overflowWrap: 'anywhere' }}>{td.tep}</span>}
            {td?.giai === 'xong' && td.ghiNguon && (
              <div className="ghi-nguon">
                <div className="hang" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <b style={{ fontSize: 12 }}>Ghi nguồn (dán vào mô tả YouTube / TikTok)</b>
                  <span style={{ flex: 1 }} />
                  <button className="nut trong nho" onClick={() => { void navigator.clipboard.writeText(td.ghiNguon!); baoToast('Đã chép lời ghi nguồn.'); }}>Chép</button>
                </div>
                <pre className="chon-duoc">{td.ghiNguon}</pre>
                <small className="goi-y">Đã lưu cạnh bản xuất: “… — ghi nguồn.txt”.</small>
              </div>
            )}
            {td?.giai === 'loi' && <div className="loi-thanh">{td.loi}</div>}
            {loi && <div className="loi-thanh">{loi}</div>}
          </div>
        )}

        <div className="chan-hop">
          {dangChay && <button className="nut nguy" onClick={() => void huy()}>{Icon.huy(14)} Huỷ xuất</button>}
          {!dangChay && td?.giai === 'xong' && (
            <>
              <button className="nut" onClick={() => td.tep && void window.ctlt.hienTep(mucId, td.tep)}>{Icon.thuMuc(14)} Hiện trong Finder</button>
              <button className="nut chinh" onClick={() => void xemBan()}>{Icon.phat(12)} Xem bản xuất</button>
            </>
          )}
          {!dangChay && td?.giai !== 'xong' && (
            <>
              <button className="nut trong" onClick={dong}>Đóng</button>
              <button className="nut xuat" disabled={!duAn.chuoi.length} onClick={() => void xuat()}>{Icon.xuat(14)} {td || loi ? 'Xuất lại' : 'Xuất'}</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
