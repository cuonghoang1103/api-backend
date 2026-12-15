import { useCallback, useEffect, useRef, useState } from 'react';
import type { TrangThaiApp } from '../shared/ipc';
import { CaiDatTrang } from './CaiDatTrang';
import { GoiYRe } from './GoiY';
import { DauApp, Icon } from './Hinh';
import { KetNoi } from './KetNoi';
import { ThuVien } from './ThuVien';
import { TrangChu } from './TrangChu';
import { TrinhDung, ChonVideoDung } from './dung/TrinhDung';
import { TrinhPhat } from './TrinhPhat';
import { SU_KIEN_TOAST } from './toast';
import { HopQuay } from './quay/HopQuay';
import { HopTaiMoHinh } from './MoHinhAi';
import { TrangDangBai } from './dangBai/TrangDangBai';

export type Trang = 'trang-chu' | 'thu-vien' | 'dung' | 'dang-bai' | 'cai-dat';

/** `#/dung/<mã mục>` mở thẳng trình dựng cho mục đó. */
function docHash(): { trang: Trang; muc: string | null } {
  const h = location.hash.replace(/^#\/?/, '');
  if (h.startsWith('dung')) {
    const m = h.slice(5);
    return { trang: 'dung', muc: m ? decodeURIComponent(m) : null };
  }
  return { trang: h === 'thu-vien' || h === 'cai-dat' || h === 'dang-bai' ? h : 'trang-chu', muc: null };
}

let henToast: number | undefined;
export function useToast(): [string | null, (s: string) => void] {
  const [chu, datChu] = useState<string | null>(null);
  const bao = useCallback((s: string) => {
    datChu(s);
    window.clearTimeout(henToast);
    henToast = window.setTimeout(() => datChu(null), 4200);
  }, []);
  return [chu, bao];
}

/** Mở trình phát: một mục thư viện, tuỳ chọn một bản xuất cụ thể. */
export interface MoPhat { mucId: string; banXuat?: string }

const TEN_TRANG: Record<Trang, string> = { 'trang-chu': 'Lồng tiếng', 'thu-vien': 'Thư viện', dung: 'Dựng', 'dang-bai': 'Lịch đăng', 'cai-dat': 'Cài đặt' };

export function App() {
  const [s, datS] = useState<TrangThaiApp | null>(null);
  const [vt, datVt] = useState(docHash());
  const [mucDung, datMucDung] = useState<string | null>(vt.muc);
  const [dangPhat, datDangPhat] = useState<MoPhat | null>(null);
  const [toast, baoToast] = useToast();
  useEffect(() => {
    const nghe = (e: Event) => { const chu = (e as CustomEvent<string>).detail; if (chu) baoToast(chu); };
    window.addEventListener(SU_KIEN_TOAST, nghe);
    return () => window.removeEventListener(SU_KIEN_TOAST, nghe);
  }, [baoToast]);

  useEffect(() => {
    void window.ctlt.layTrangThai().then(datS);
    const bo1 = window.ctlt.onCapNhat(datS);
    const bo2 = window.ctlt.onMoTrinhPhat((id) => { location.hash = '#/thu-vien'; datDangPhat({ mucId: id }); });
    const khiHash = () => { const x = docHash(); datVt(x); if (x.muc) datMucDung(x.muc); };
    // Claude Code ngoài app gọi mo_du_an ⇒ mở trình dựng của mục đó.
    const bo3 = window.ctlt.onMoDung((id) => { datDangPhat(null); location.hash = `#/dung/${encodeURIComponent(id)}`; });
    // Việc nặng của dự án cũ bị dừng vì đổi dự án (CHEO) ⇒ toast trung tính "Đã dừng … để chạy lại."
    const bo4 = window.ctlt.onBaoDung((cau) => baoToast(cau));
    window.addEventListener('hashchange', khiHash);
    return () => { bo1(); bo2(); bo3(); bo4(); window.removeEventListener('hashchange', khiHash); };
  }, []);

  // Giao diện: tối là mặc định của bàn dựng; 'he-thong' để @media quyết định.
  const giaoDien = s?.caiDat.giaoDien;
  useEffect(() => {
    if (giaoDien) document.documentElement.dataset.theme = giaoDien;
  }, [giaoDien]);

  useEffect(() => {
    document.documentElement.classList.toggle('mac', s?.heDieuHanh === 'darwin');
  }, [s?.heDieuHanh]);

  const diRef = useRef<(t: Trang) => void>(() => {});
  // ⌘1 / ⌘2 / ⌘3 / ⌘, — chuyển trang như các app dựng (tooltip của dải trang ghi đúng các phím này).
  useEffect(() => {
    const phim = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return;
      const t = ({ '1': 'trang-chu', '2': 'thu-vien', '3': 'dung', ',': 'cai-dat' } as const)[e.key as '1'];
      if (!t) return;
      e.preventDefault();
      diRef.current(t);
    };
    window.addEventListener('keydown', phim);
    return () => window.removeEventListener('keydown', phim);
  }, []);

  const moDung = useCallback((mucId: string) => { location.hash = `#/dung/${encodeURIComponent(mucId)}`; }, []);

  if (!s) return null;
  if (!s.daKetNoi) return <KetNoi s={s} />;

  const dangChay = s.viec.filter((v) => v.hienThi.dangChay).length;
  const di = (t: Trang) => { location.hash = t === 'dung' && mucDung ? `#/dung/${encodeURIComponent(mucDung)}` : `#/${t}`; };
  diRef.current = di;
  const trang = vt.trang;

  return (
    <div className="vo">
      <header className="thanh-tren">
        <div className="dau-app">
          <DauApp />
          <span className="ten-app">CT Lồng Tiếng</span>
          <span className="vi-tri">{TEN_TRANG[trang]}</span>
        </div>
        <nav className="tab-trang" aria-label="Trang">
          <button aria-current={trang === 'trang-chu' ? 'page' : undefined} onClick={() => di('trang-chu')} data-goi-y="Lồng tiếng video (⌘1)">
            {Icon.micro(14)} Lồng tiếng {dangChay > 0 && <span className="dem">{dangChay}</span>}
          </button>
          <button aria-current={trang === 'thu-vien' ? 'page' : undefined} onClick={() => di('thu-vien')} data-goi-y="Thư viện (⌘2)">{Icon.thuVien(14)} Thư viện</button>
          <button aria-current={trang === 'dung' ? 'page' : undefined} onClick={() => di('dung')} data-goi-y="Dựng (⌘3)">{Icon.dungPhim(14)} Dựng</button>
          <button aria-current={trang === 'dang-bai' ? 'page' : undefined} onClick={() => di('dang-bai')} data-goi-y="Lịch đăng bài — duyệt rồi đăng">{Icon.moc(14)} Lịch đăng</button>
          <button aria-current={trang === 'cai-dat' ? 'page' : undefined} onClick={() => di('cai-dat')} data-goi-y="Cài đặt (⌘,)">{Icon.caiDat(14)} Cài đặt</button>
        </nav>
        <div className="phai-tren">
          {s.loiMang ? (
            <span className="den-tram loi" data-goi-y={s.loiMang}><i />Mất kết nối máy chủ — đang thử lại</span>
          ) : dangChay > 0 ? (
            <span className="den-tram chay"><i />{dangChay} việc đang lồng tiếng</span>
          ) : (
            <span className="den-tram"><i />Trạm sẵn sàng</span>
          )}
        </div>
      </header>

      <main className="vung-trang">
        {trang === 'trang-chu' && <TrangChu s={s} baoToast={baoToast} moPhat={(id) => datDangPhat({ mucId: id })} />}
        {trang === 'thu-vien' && <ThuVien s={s} baoToast={baoToast} moPhat={datDangPhat} moDung={moDung} />}
        {trang === 'dung' && (mucDung
          ? <TrinhDung key={mucDung} mucId={mucDung} baoToast={baoToast} moPhat={datDangPhat} dong={() => { datMucDung(null); location.hash = '#/dung'; }} />
          : <ChonVideoDung s={s} moDung={moDung} baoToast={baoToast} />)}
        {trang === 'dang-bai' && <TrangDangBai baoToast={baoToast} />}
        {trang === 'cai-dat' && <CaiDatTrang s={s} baoToast={baoToast} />}
      </main>

      <footer className="thanh-trang">
        <span className="so">CT Lồng Tiếng {s.phienBan}</span>
        {s.mock && <span className="chip cho">Chế độ thử</span>}
        <span className="gian" />
        <span className="phai">Chỉ để tự học trên máy này — đừng đăng lại video của người khác.</span>
      </footer>

      {dangPhat && <TrinhPhat mo={dangPhat} dong={() => datDangPhat(null)} moDung={(id) => { datDangPhat(null); moDung(id); }} />}
      <HopQuay baoToast={baoToast} />
      <HopTaiMoHinh />
      {toast && <div className="toast" role="status">{toast}</div>}
      <GoiYRe />
    </div>
  );
}
