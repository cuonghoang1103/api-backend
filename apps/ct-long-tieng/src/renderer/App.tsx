import { useCallback, useEffect, useState } from 'react';
import type { TrangThaiApp } from '../shared/ipc';
import { CaiDatTrang } from './CaiDatTrang';
import { GoiYRe } from './GoiY';
import { Icon, Robot } from './Hinh';
import { KetNoi } from './KetNoi';
import { ThuVien } from './ThuVien';
import { TrangChu } from './TrangChu';
import { TrinhDung, ChonVideoDung } from './dung/TrinhDung';
import { TrinhPhat } from './TrinhPhat';

export type Trang = 'trang-chu' | 'thu-vien' | 'dung' | 'cai-dat';

/** `#/dung/<mã mục>` mở thẳng trình dựng cho mục đó. */
function docHash(): { trang: Trang; muc: string | null } {
  const h = location.hash.replace(/^#\/?/, '');
  if (h.startsWith('dung')) {
    const m = h.slice(5);
    return { trang: 'dung', muc: m ? decodeURIComponent(m) : null };
  }
  return { trang: h === 'thu-vien' || h === 'cai-dat' ? h : 'trang-chu', muc: null };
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

const TEN_TRANG: Record<Trang, string> = { 'trang-chu': 'Lồng tiếng', 'thu-vien': 'Thư viện', dung: 'Dựng', 'cai-dat': 'Cài đặt' };

export function App() {
  const [s, datS] = useState<TrangThaiApp | null>(null);
  const [vt, datVt] = useState(docHash());
  const [mucDung, datMucDung] = useState<string | null>(vt.muc);
  const [dangPhat, datDangPhat] = useState<MoPhat | null>(null);
  const [toast, baoToast] = useToast();

  useEffect(() => {
    void window.ctlt.layTrangThai().then(datS);
    const bo1 = window.ctlt.onCapNhat(datS);
    const bo2 = window.ctlt.onMoTrinhPhat((id) => { location.hash = '#/thu-vien'; datDangPhat({ mucId: id }); });
    const khiHash = () => { const x = docHash(); datVt(x); if (x.muc) datMucDung(x.muc); };
    window.addEventListener('hashchange', khiHash);
    return () => { bo1(); bo2(); window.removeEventListener('hashchange', khiHash); };
  }, []);

  // Giao diện: tối là mặc định của bàn dựng; 'he-thong' để @media quyết định.
  const giaoDien = s?.caiDat.giaoDien;
  useEffect(() => {
    if (giaoDien) document.documentElement.dataset.theme = giaoDien;
  }, [giaoDien]);

  useEffect(() => {
    document.documentElement.classList.toggle('mac', s?.heDieuHanh === 'darwin');
  }, [s?.heDieuHanh]);

  const moDung = useCallback((mucId: string) => { location.hash = `#/dung/${encodeURIComponent(mucId)}`; }, []);

  if (!s) return null;
  if (!s.daKetNoi) return <KetNoi s={s} />;

  const dangChay = s.viec.filter((v) => v.hienThi.dangChay).length;
  const di = (t: Trang) => { location.hash = t === 'dung' && mucDung ? `#/dung/${encodeURIComponent(mucDung)}` : `#/${t}`; };
  const trang = vt.trang;

  return (
    <div className="vo">
      <header className="thanh-tren">
        <Robot size={22} />
        <span className="ten-app">CT Lồng Tiếng</span>
        <span className="vi-tri">{TEN_TRANG[trang]}</span>
        <span className="gian" />
        {s.loiMang ? (
          <span className="den-tram loi" title={s.loiMang}><i />Mất kết nối máy chủ — đang thử lại</span>
        ) : dangChay > 0 ? (
          <span className="den-tram chay"><i />{dangChay} việc đang lồng tiếng</span>
        ) : (
          <span className="den-tram"><i />Trạm sẵn sàng</span>
        )}
      </header>

      <main className="vung-trang">
        {trang === 'trang-chu' && <TrangChu s={s} baoToast={baoToast} moPhat={(id) => datDangPhat({ mucId: id })} />}
        {trang === 'thu-vien' && <ThuVien s={s} baoToast={baoToast} moPhat={datDangPhat} moDung={moDung} />}
        {trang === 'dung' && (mucDung
          ? <TrinhDung key={mucDung} mucId={mucDung} baoToast={baoToast} moPhat={datDangPhat} dong={() => { datMucDung(null); location.hash = '#/dung'; }} />
          : <ChonVideoDung s={s} moDung={moDung} baoToast={baoToast} />)}
        {trang === 'cai-dat' && <CaiDatTrang s={s} baoToast={baoToast} />}
      </main>

      <nav className="thanh-trang" aria-label="Trang">
        <div className="trai">
          Phiên bản {s.phienBan}
          {s.mock && <span className="chip cho">Chế độ thử</span>}
        </div>
        <div className="tab-trang">
          <button aria-current={trang === 'trang-chu' ? 'page' : undefined} onClick={() => di('trang-chu')}>
            {Icon.micro(17)} Lồng tiếng {dangChay > 0 && <span className="dem">{dangChay}</span>}
          </button>
          <button aria-current={trang === 'thu-vien' ? 'page' : undefined} onClick={() => di('thu-vien')}>{Icon.thuVien(17)} Thư viện</button>
          <button aria-current={trang === 'dung' ? 'page' : undefined} onClick={() => di('dung')}>{Icon.dungPhim(17)} Dựng</button>
          <button aria-current={trang === 'cai-dat' ? 'page' : undefined} onClick={() => di('cai-dat')}>{Icon.caiDat(17)} Cài đặt</button>
        </div>
        <div className="phai">Chỉ để tự học trên máy này — đừng đăng lại video của người khác.</div>
      </nav>

      {dangPhat && <TrinhPhat mo={dangPhat} dong={() => datDangPhat(null)} moDung={(id) => { datDangPhat(null); moDung(id); }} />}
      {toast && <div className="toast" role="status">{toast}</div>}
      <GoiYRe />
    </div>
  );
}
