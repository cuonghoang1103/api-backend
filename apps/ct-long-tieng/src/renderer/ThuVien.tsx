/**
 * Thư viện = khay media của bàn dựng: khay bên trái (trạng thái xem, đã chỉnh sửa, video tự quay, bộ sưu tập do
 * người dùng tạo), lưới / danh sách ở giữa (ảnh thu nhỏ do ffmpeg tạo + bộ đệm), bảng thuộc tính bên phải.
 * Gán bộ sưu tập: kéo thẻ video thả vào khay, hoặc chuột phải ⇒ menu, hoặc nút trong bảng thuộc tính.
 * Thả tệp video từ Finder vào trang này ⇒ NHẬP để dựng (không gửi trạm lồng tiếng).
 */
import { NutQuay } from './quay/moQuay';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { MucThuVien, ThaoTacBoSuuTap, TrangThaiApp } from '../shared/ipc';
import { dinhDangDungLuong, dinhDangThoiLuong } from '../shared/tenTep';
import { demKhay, locVaSap, nguoiDungRong, trangThaiXem, type BoLoc, type NguoiDungThuVien, type SapXep } from '../shared/thuVienLoc';
import type { MoPhat } from './App';
import { Icon } from './Hinh';

const NHAN_NG: Record<string, string> = { zh: 'ZH', en: 'EN' };
const TEN_NG: Record<string, string> = { zh: 'Tiếng Trung', en: 'Tiếng Anh' };
const TEN_XEM = { 'chua-xem': 'Chưa xem', 'dang-xem': 'Đang xem dở', 'da-xem': 'Đã xem' } as const;
const SAP_XEP: Array<[SapXep, string]> = [
  ['ngay-moi', 'Mới tải về trước'], ['ngay-cu', 'Cũ trước'], ['ten', 'Tên A → Z'],
  ['thoi-luong', 'Dài nhất trước'], ['dung-luong', 'Nặng nhất trước'], ['xem-gan', 'Vừa xem gần đây'],
];
const MIME_MUC = 'application/x-ctlt-muc';

/** Ảnh thu nhỏ: chỉ xin main tạo khi phần tử cuộn tới gần. */
function useAnhNho(mucId: string, bat = true): [React.RefCallback<HTMLElement>, string | null] {
  const [url, datUrl] = useState<string | null>(null);
  const [el, datEl] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (!el || !bat) return undefined;
    let huy = false;
    const io = new IntersectionObserver((e) => {
      if (e.some((x) => x.isIntersecting)) {
        io.disconnect();
        void window.ctlt.anhNho(mucId).then((u) => { if (!huy) datUrl(u); });
      }
    }, { rootMargin: '300px' });
    io.observe(el);
    return () => { huy = true; io.disconnect(); };
  }, [el, mucId, bat]);
  return [datEl, url];
}

interface Menu { x: number; y: number; m: MucThuVien }

export function ThuVien({ s, baoToast, moPhat, moDung }: {
  s: TrangThaiApp;
  baoToast: (m: string) => void;
  moPhat: (p: MoPhat) => void;
  moDung: (mucId: string) => void;
}) {
  const [ds, datDs] = useState<MucThuVien[] | null>(null);
  const [nd, datNd] = useState<NguoiDungThuVien>(nguoiDungRong());
  const [boLoc, datBoLoc] = useState<BoLoc>(() => {
    try { return { khay: 'tat-ca', ngonNgu: 'tat-ca', sapXep: 'ngay-moi', ...JSON.parse(localStorage.getItem('tv-loc') ?? '{}'), tim: '' }; } catch { return { tim: '', khay: 'tat-ca', ngonNgu: 'tat-ca', sapXep: 'ngay-moi' }; }
  });
  const [kieu, datKieu] = useState<'luoi' | 'danh-sach'>(() => (localStorage.getItem('tv-kieu') === 'danh-sach' ? 'danh-sach' : 'luoi'));
  const [chon, datChon] = useState<string | null>(null);
  const [menu, datMenu] = useState<Menu | null>(null);
  const [keoTep, datKeoTep] = useState(0);
  const [dangNhap, datDangNhap] = useState(false);

  const soDaTai = s.viec.filter((v) => v.daTaiVe).length;
  // Mục B-roll nhập từ video stock của kho (khoId) chỉ là nguồn của video phủ ⇒ không hiện trong lưới thư viện.
  const taiLai = useCallback(() => { void window.ctlt.thuVien().then((x) => datDs(x.filter((m) => !m.khoId))); }, []);
  useEffect(() => { taiLai(); }, [taiLai, soDaTai, s.caiDat.thuMucTai]);
  // Bản quay mới (hộp Quay) ⇒ đọc lại thư viện.
  useEffect(() => { window.addEventListener('ctlt-thu-vien-doi', taiLai); return () => window.removeEventListener('ctlt-thu-vien-doi', taiLai); }, [taiLai]);
  useEffect(() => { void window.ctlt.nguoiDung().then(datNd); }, []);
  useEffect(() => { localStorage.setItem('tv-loc', JSON.stringify({ ...boLoc, tim: '' })); }, [boLoc]);
  useEffect(() => { localStorage.setItem('tv-kieu', kieu); }, [kieu]);

  const loc = useMemo(() => locVaSap(ds ?? [], nd, boLoc), [ds, nd, boLoc]);
  const dem = useMemo(() => demKhay(ds ?? [], nd), [ds, nd]);
  const mChon = (ds ?? []).find((m) => m.id === chon) ?? null;

  const bst = async (t: ThaoTacBoSuuTap) => datNd(await window.ctlt.boSuuTap(t));
  const datXem = async (id: string, da: boolean) => datNd(await window.ctlt.datDaXem(id, da));

  const nhap = async (fn: () => Promise<{ ok: boolean; loi?: string; them: string[] }>) => {
    datDangNhap(true);
    const r = await fn();
    datDangNhap(false);
    if (r.them.length) {
      baoToast(`Đã nhập ${r.them.length} video vào thư viện.`);
      const ds2 = await window.ctlt.thuVien();
      datDs(ds2.filter((m) => !m.khoId));
      datChon(r.them[0]);
    }
    if (r.loi) baoToast(r.loi);
  };

  // Thả tệp video từ Finder ⇒ nhập để dựng.
  useEffect(() => {
    const coTep = (e: DragEvent) => !!e.dataTransfer && Array.from(e.dataTransfer.types).includes('Files');
    const vao = (e: DragEvent) => { if (coTep(e)) { e.preventDefault(); datKeoTep((n) => n + 1); } };
    const ra = (e: DragEvent) => { if (coTep(e)) datKeoTep((n) => Math.max(0, n - 1)); };
    const tren = (e: DragEvent) => { if (coTep(e)) e.preventDefault(); };
    const tha = (e: DragEvent) => {
      if (!coTep(e)) return;
      e.preventDefault();
      datKeoTep(0);
      const f = Array.from(e.dataTransfer?.files ?? []);
      if (f.length) void nhap(() => window.ctlt.nhapTha(f));
    };
    window.addEventListener('dragenter', vao);
    window.addEventListener('dragleave', ra);
    window.addEventListener('dragover', tren);
    window.addEventListener('drop', tha);
    return () => {
      window.removeEventListener('dragenter', vao);
      window.removeEventListener('dragleave', ra);
      window.removeEventListener('dragover', tren);
      window.removeEventListener('drop', tha);
    };
  });

  // Phím: Enter xem, E dựng, mũi tên đổi mục chọn.
  useEffect(() => {
    const phim = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.metaKey || e.ctrlKey) return;
      if (!loc.length) return;
      const i = loc.findIndex((m) => m.id === chon);
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { datChon(loc[Math.min(loc.length - 1, i + 1)].id); e.preventDefault(); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { datChon(loc[Math.max(0, i - 1)].id); e.preventDefault(); }
      else if (e.key === 'Enter' && chon) moPhat({ mucId: chon });
      else if ((e.key === 'e' || e.key === 'E') && chon) moDung(chon);
      else if (e.key === 'Escape') datMenu(null);
    };
    window.addEventListener('keydown', phim);
    return () => window.removeEventListener('keydown', phim);
  });

  const moMenu = (e: React.MouseEvent, m: MucThuVien) => { e.preventDefault(); datChon(m.id); datMenu({ x: e.clientX, y: e.clientY, m }); };

  return (
    <div className={`tv${mChon ? '' : ' khong-chon'}`} onClick={() => datMenu(null)}>
      <aside className="bang" aria-label="Khay">
        <div className="bang-dau"><h2>Khay</h2></div>
        <div className="bang-than">
          <DsKhay nd={nd} dem={dem} khay={boLoc.khay} chonKhay={(k) => datBoLoc({ ...boLoc, khay: k })} bst={bst} baoToast={baoToast} />
        </div>
      </aside>

      <section className="bang" aria-label="Video">
        <div className="cong-cu-tv">
          <div className="o-tim">
            {Icon.tim(15)}
            <input className="o-nhap" placeholder="Tìm theo tên, nguồn, ngày…" value={boLoc.tim} onChange={(e) => datBoLoc({ ...boLoc, tim: e.target.value })} aria-label="Tìm trong thư viện" />
          </div>
          <select className="o-nhap" value={boLoc.ngonNgu} onChange={(e) => datBoLoc({ ...boLoc, ngonNgu: e.target.value as BoLoc['ngonNgu'] })} aria-label="Ngôn ngữ gốc">
            <option value="tat-ca">Mọi ngôn ngữ gốc</option>
            <option value="en">Tiếng Anh</option>
            <option value="zh">Tiếng Trung</option>
            <option value="khac">Khác / tự quay</option>
          </select>
          <select className="o-nhap" value={boLoc.sapXep} onChange={(e) => datBoLoc({ ...boLoc, sapXep: e.target.value as SapXep })} aria-label="Sắp xếp">
            {SAP_XEP.map(([k, t]) => <option key={k} value={k}>{t}</option>)}
          </select>
          <div className="phan-doan" role="group" aria-label="Kiểu xem">
            <button aria-pressed={kieu === 'luoi'} onClick={() => datKieu('luoi')} data-goi-y="Lưới">{Icon.luoi(14)}</button>
            <button aria-pressed={kieu === 'danh-sach'} onClick={() => datKieu('danh-sach')} data-goi-y="Danh sách">{Icon.danhSach(14)}</button>
          </div>
          <span className="dem-ket-qua">{ds ? `${loc.length}/${ds.length} video` : ''}</span>
          <span style={{ flex: 1 }} />
          <NutQuay />
          <button className="nut" disabled={dangNhap} onClick={() => void nhap(() => window.ctlt.nhapChon())} data-goi-y="Nhập video tự quay (iPhone, Pocket 3, quay màn hình…) để dựng">
            {Icon.them(14)} {dangNhap ? 'Đang nhập…' : 'Nhập video'}
          </button>
          <button className="nut trong vuong" data-goi-y="Mở thư mục thư viện" aria-label="Mở thư mục thư viện" onClick={() => void window.ctlt.moThuMucTai()}>{Icon.thuMuc(15)}</button>
        </div>
        <div className="bang-than">
          {ds && ds.length === 0 && (
            <div className="trong-rong">
              {Icon.thuVien(28)}
              <b>Thư viện còn trống</b>
              <span>Video lồng tiếng xong sẽ tự về đây. Muốn dựng video tự quay: thả tệp mp4/mov vào trang này.</span>
              <button className="nut" onClick={() => void nhap(() => window.ctlt.nhapChon())}>{Icon.them(14)} Nhập video</button>
            </div>
          )}
          {ds && ds.length > 0 && loc.length === 0 && (
            <div className="trong-rong">
              <b>Không có video nào khớp</b>
              <button className="nut nho" onClick={() => datBoLoc({ tim: '', khay: 'tat-ca', ngonNgu: 'tat-ca', sapXep: boLoc.sapXep })}>Bỏ lọc</button>
            </div>
          )}
          {kieu === 'luoi' ? (
            <div className="luoi-tv" role="listbox" aria-label="Video">
              {loc.map((m) => (
                <OMedia key={m.id} m={m} nd={nd} chon={chon === m.id} bamChon={() => datChon(m.id)} moPhat={() => moPhat({ mucId: m.id })} moMenu={(e) => moMenu(e, m)} />
              ))}
            </div>
          ) : (
            <BangDanhSach ds={loc} nd={nd} chon={chon} datChon={datChon} moPhat={(id) => moPhat({ mucId: id })} moMenu={moMenu} sapXep={boLoc.sapXep} datSapXep={(x) => datBoLoc({ ...boLoc, sapXep: x })} />
          )}
        </div>
      </section>

      {mChon && <ChiTiet m={mChon} nd={nd} moPhat={moPhat} moDung={moDung} bst={bst} datXem={datXem} />}

      {menu && (
        <MenuMuc menu={menu} nd={nd} dong={() => datMenu(null)} moPhat={moPhat} moDung={moDung} bst={bst} datXem={datXem} />
      )}
      {keoTep > 0 && <div className="phu-toan-trang">Thả để nhập vào thư viện và dựng {Icon.them(20)}</div>}
    </div>
  );
}

function DsKhay({ nd, dem, khay, chonKhay, bst, baoToast }: {
  nd: NguoiDungThuVien;
  dem: Record<string, number>;
  khay: string;
  chonKhay: (k: string) => void;
  bst: (t: ThaoTacBoSuuTap) => Promise<void>;
  baoToast: (m: string) => void;
}) {
  const [dangTao, datDangTao] = useState(false);
  const [ten, datTen] = useState('');
  const [doiTen, datDoiTen] = useState<string | null>(null);
  const [thaVao, datThaVao] = useState<string | null>(null);
  const muc = (k: string, nhan: string, bieu: ReactNode) => (
    <button key={k} className="khay" aria-current={khay === k} onClick={() => chonKhay(k)}>
      {bieu}<span className="ten-khay">{nhan}</span><span className="so-dem">{dem[k] ?? 0}</span>
    </button>
  );
  const tao = async () => {
    if (ten.trim()) await bst({ loai: 'tao', ten: ten.trim() });
    datTen('');
    datDangTao(false);
  };
  return (
    <div className="ds-khay">
      {muc('tat-ca', 'Tất cả video', Icon.thuVien(15))}
      {muc('dang-xem', 'Đang xem dở', Icon.phat(14))}
      {muc('chua-xem', 'Chưa xem', Icon.mat(15))}
      {muc('da-xem', 'Đã xem', Icon.danhDau(15))}
      {muc('da-chinh-sua', 'Đã chỉnh sửa', Icon.dungPhim(15))}
      {muc('tu-quay', 'Video tự quay', Icon.anh(15))}
      <div className="tieu-nhom">
        Bộ sưu tập
        <button className="nut trong nho vuong" data-goi-y="Tạo bộ sưu tập" aria-label="Tạo bộ sưu tập" onClick={() => datDangTao(true)}>{Icon.them(13)}</button>
      </div>
      {dangTao && (
        <form className="khay" onSubmit={(e) => { e.preventDefault(); void tao(); }}>
          <input className="o-nhap" autoFocus placeholder="Tên bộ sưu tập" value={ten} onChange={(e) => datTen(e.target.value)} onBlur={() => void tao()} />
        </form>
      )}
      {nd.boSuuTap.map((b) => {
        const k = `bst:${b.id}`;
        if (doiTen === b.id) {
          return (
            <form key={k} className="khay" onSubmit={(e) => { e.preventDefault(); const v = (e.currentTarget.elements[0] as HTMLInputElement).value; void bst({ loai: 'doi-ten', id: b.id, ten: v }).then(() => datDoiTen(null)); }}>
              <input className="o-nhap" autoFocus defaultValue={b.ten} onBlur={(e) => void bst({ loai: 'doi-ten', id: b.id, ten: e.target.value }).then(() => datDoiTen(null))} />
            </form>
          );
        }
        return (
          <button
            key={k}
            className={`khay${thaVao === b.id ? ' tha-vao' : ''}`}
            aria-current={khay === k}
            onClick={() => chonKhay(k)}
            onDoubleClick={() => datDoiTen(b.id)}
            onContextMenu={(e) => {
              e.preventDefault();
              if (window.confirm(`Xoá bộ sưu tập "${b.ten}"? (Video bên trong vẫn giữ nguyên.)`)) {
                void bst({ loai: 'xoa', id: b.id });
                if (khay === k) chonKhay('tat-ca');
              }
            }}
            onDragOver={(e) => { if (e.dataTransfer.types.includes(MIME_MUC)) { e.preventDefault(); datThaVao(b.id); } }}
            onDragLeave={() => datThaVao(null)}
            onDrop={(e) => {
              const id = e.dataTransfer.getData(MIME_MUC);
              datThaVao(null);
              if (id) { e.preventDefault(); e.stopPropagation(); void bst({ loai: 'gan', id: b.id, mucId: id, bat: true }).then(() => baoToast(`Đã thêm vào "${b.ten}".`)); }
            }}
            data-goi-y="Kéo video vào đây để thêm · nhấp đúp để đổi tên · chuột phải để xoá"
          >
            <i className="cham" style={{ background: b.mau }} /><span className="ten-khay">{b.ten}</span><span className="so-dem">{dem[k] ?? 0}</span>
          </button>
        );
      })}
      {!nd.boSuuTap.length && !dangTao && <div className="goi-y" style={{ padding: '2px 8px' }}>Tạo bộ sưu tập rồi kéo video thả vào để xếp theo môn, chủ đề…</div>}
    </div>
  );
}

function OMedia({ m, nd, chon, bamChon, moPhat, moMenu }: {
  m: MucThuVien; nd: NguoiDungThuVien; chon: boolean; bamChon: () => void; moPhat: () => void; moMenu: (e: React.MouseEvent) => void;
}) {
  const [ref, anh] = useAnhNho(m.id);
  const x = nd.xem[m.id];
  const tien = x && m.thoiLuong ? Math.min(1, x.viTri / m.thoiLuong) : 0;
  const tt = trangThaiXem(x);
  return (
    <div
      ref={ref}
      className="o-media"
      role="option"
      aria-selected={chon}
      tabIndex={0}
      draggable
      onDragStart={(e) => { e.dataTransfer.setData(MIME_MUC, m.id); e.dataTransfer.effectAllowed = 'copy'; }}
      onClick={bamChon}
      onDoubleClick={moPhat}
      onContextMenu={moMenu}
    >
      <div className="anh-nho">
        {anh ? <img src={anh} alt="" draggable={false} /> : Icon.thuVien(26)}
        <span className="ngon">
          {m.loai === 'tu-quay' ? <span className="the-ngon viet">Tự quay</span> : m.ngonNgu && NHAN_NG[m.ngonNgu] && <span className="the-ngon">{NHAN_NG[m.ngonNgu]} → VI</span>}
        </span>
        {m.daChinhSua && <span className="da-sua" data-goi-y="Đã chỉnh sửa">{Icon.dungPhim(13)}</span>}
        {m.thoiLuong ? <span className="tg">{dinhDangThoiLuong(m.thoiLuong)}</span> : null}
        {tt !== 'chua-xem' && <span className="tien-xem"><i style={{ width: `${tt === 'da-xem' ? 100 : tien * 100}%` }} /></span>}
      </div>
      <div className="ten" data-goi-y={m.tieuDe}>{m.tieuDe}</div>
      <div className="phu so"><span>{m.ngay}</span><span>{dinhDangDungLuong(m.tongDungLuong)}</span>{tt !== 'chua-xem' && <span>{TEN_XEM[tt]}</span>}</div>
    </div>
  );
}

function AnhDong({ id }: { id: string }) {
  const [ref, anh] = useAnhNho(id);
  return anh ? <img ref={ref} src={anh} alt="" /> : <span ref={ref} className="anh-trong" />;
}

function BangDanhSach({ ds, nd, chon, datChon, moPhat, moMenu, sapXep, datSapXep }: {
  ds: MucThuVien[]; nd: NguoiDungThuVien; chon: string | null; datChon: (id: string) => void; moPhat: (id: string) => void;
  moMenu: (e: React.MouseEvent, m: MucThuVien) => void; sapXep: SapXep; datSapXep: (s: SapXep) => void;
}) {
  const cot = (k: SapXep, nhan: string) => <button aria-pressed={sapXep === k} onClick={() => datSapXep(k)}>{nhan}</button>;
  return (
    <table className="bang-ds">
      <thead>
        <tr>
          <th>{cot('ten', 'Tên')}</th>
          <th>{cot('ngay-moi', 'Ngày')}</th>
          <th>{cot('thoi-luong', 'Thời lượng')}</th>
          <th>{cot('dung-luong', 'Dung lượng')}</th>
          <th>Ngôn ngữ</th>
          <th>{cot('xem-gan', 'Trạng thái')}</th>
        </tr>
      </thead>
      <tbody>
        {ds.map((m) => (
          <tr
            key={m.id}
            aria-selected={chon === m.id}
            draggable
            onDragStart={(e) => e.dataTransfer.setData(MIME_MUC, m.id)}
            onClick={() => datChon(m.id)}
            onDoubleClick={() => moPhat(m.id)}
            onContextMenu={(e) => moMenu(e, m)}
          >
            <td><div className="o-ten"><AnhDong id={m.id} /><span data-goi-y={m.tieuDe}>{m.tieuDe}</span>{m.daChinhSua && <span data-goi-y="Đã chỉnh sửa" style={{ color: 'var(--nhan)' }}>{Icon.dungPhim(13)}</span>}</div></td>
            <td className="so">{m.ngay}</td>
            <td className="so">{m.thoiLuong ? dinhDangThoiLuong(m.thoiLuong) : '—'}</td>
            <td className="so">{dinhDangDungLuong(m.tongDungLuong)}</td>
            <td>{m.loai === 'tu-quay' ? 'Tự quay' : TEN_NG[m.ngonNgu ?? ''] ?? '—'}</td>
            <td>{TEN_XEM[trangThaiXem(nd.xem[m.id])]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ChiTiet({ m, nd, moPhat, moDung, bst, datXem }: {
  m: MucThuVien; nd: NguoiDungThuVien; moPhat: (p: MoPhat) => void; moDung: (id: string) => void;
  bst: (t: ThaoTacBoSuuTap) => Promise<void>; datXem: (id: string, da: boolean) => Promise<void>;
}) {
  const [ref, anh] = useAnhNho(m.id);
  const x = nd.xem[m.id];
  const tt = trangThaiXem(x);
  const gan = nd.gan[m.id] ?? [];
  return (
    <aside className="bang chi-tiet" aria-label="Thuộc tính video">
      <div className="bang-dau"><h2>Thuộc tính</h2></div>
      <div className="bang-than">
        <div className="anh-lon" ref={ref}>
          {anh && <img src={m.anhBia ?? anh} alt="" />}
          <button onClick={() => moPhat({ mucId: m.id })} aria-label={`Xem ${m.tieuDe}`}>{Icon.phat(36)}</button>
        </div>
        <h3>{m.tieuDe}</h3>
        <div className="nut-hang">
          <button className="nut chinh" onClick={() => moPhat({ mucId: m.id })}>{Icon.phat(13)} {tt === 'dang-xem' ? 'Xem tiếp' : 'Xem'}</button>
          <button className="nut" onClick={() => moDung(m.id)}>{Icon.dungPhim(14)} Dựng</button>
          <button className="nut trong vuong" data-goi-y="Mở thư mục" aria-label="Mở thư mục" onClick={() => void window.ctlt.moThuMucMuc(m.id)}>{Icon.thuMuc(15)}</button>
        </div>
        <dl>
          <dt>Loại</dt><dd>{m.loai === 'tu-quay' ? 'Video tự quay' : `Lồng tiếng${TEN_NG[m.ngonNgu ?? ''] ? ` từ ${TEN_NG[m.ngonNgu ?? '']}` : ''}`}</dd>
          <dt>Ngày</dt><dd className="so">{m.ngay || '—'}</dd>
          <dt>Thời lượng</dt><dd className="so">{m.thoiLuong ? dinhDangThoiLuong(m.thoiLuong) : '—'}</dd>
          <dt>Dung lượng</dt><dd className="so">{dinhDangDungLuong(m.tongDungLuong)}</dd>
          {m.loai !== 'tu-quay' && <><dt>Bản giọng</dt><dd>{[m.vi && 'Chỉ giọng Việt', m.viGoc && 'Việt + giọng gốc'].filter(Boolean).join(', ') || '—'}</dd></>}
          {m.loai !== 'tu-quay' && <><dt>Phụ đề</dt><dd>{[m.coPhuDeVi && 'Việt', m.coPhuDeGoc && 'gốc'].filter(Boolean).join(', ') || 'Không có'}</dd></>}
          <dt>Đã xem</dt>
          <dd>
            {TEN_XEM[tt]}{tt === 'dang-xem' && x ? <span className="so">, tới {dinhDangThoiLuong(x.viTri)}</span> : null}
            <br />
            <button className="nut trong nho" style={{ marginLeft: -8 }} onClick={() => void datXem(m.id, tt !== 'da-xem')}>
              {tt === 'da-xem' ? 'Đánh dấu chưa xem' : 'Đánh dấu đã xem'}
            </button>
          </dd>
          {m.link && <><dt>Nguồn</dt><dd className="chon-duoc">{m.link}</dd></>}
        </dl>
        <div className="nhom-tt" style={{ borderTop: '1px solid var(--vien-nhat)' }}>
          <h3>Bộ sưu tập</h3>
          <div className="ds-bst" style={{ paddingTop: 8 }}>
            {nd.boSuuTap.map((b) => (
              <button key={b.id} className="the-bst" aria-pressed={gan.includes(b.id)} onClick={() => void bst({ loai: 'gan', id: b.id, mucId: m.id, bat: !gan.includes(b.id) })}>
                <i style={{ background: b.mau }} />{b.ten}
              </button>
            ))}
            {!nd.boSuuTap.length && <span className="goi-y">Chưa có bộ sưu tập — bấm + ở cột Khay để tạo.</span>}
          </div>
        </div>
        {m.banXuat.length > 0 && (
          <div className="nhom-tt">
            <h3 style={{ paddingBottom: 6 }}>Bản đã xuất</h3>
            <div className="ds-ban-xuat">
              {m.banXuat.map((b) => (
                <div key={b.ten} className="dong-ban">
                  {Icon.dungPhim(13)}<span data-goi-y={b.ten}>{b.ten}</span><small className="so goi-y">{dinhDangDungLuong(b.dungLuong)}</small>
                  <button className="nut trong nho vuong" data-goi-y="Xem bản này" aria-label="Xem bản này" onClick={() => moPhat({ mucId: m.id, banXuat: b.url })}>{Icon.phat(12)}</button>
                  <button className="nut trong nho vuong" data-goi-y="Hiện trong Finder" aria-label="Hiện trong Finder" onClick={() => void window.ctlt.hienTep(m.id, b.ten)}>{Icon.thuMuc(13)}</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

function MenuMuc({ menu, nd, dong, moPhat, moDung, bst, datXem }: {
  menu: Menu; nd: NguoiDungThuVien; dong: () => void; moPhat: (p: MoPhat) => void; moDung: (id: string) => void;
  bst: (t: ThaoTacBoSuuTap) => Promise<void>; datXem: (id: string, da: boolean) => Promise<void>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [vt, datVt] = useState({ x: menu.x, y: menu.y });
  useEffect(() => {
    const r = ref.current?.getBoundingClientRect();
    if (r) datVt({ x: Math.min(menu.x, window.innerWidth - r.width - 8), y: Math.min(menu.y, window.innerHeight - r.height - 8) });
  }, [menu]);
  const m = menu.m;
  const tt = trangThaiXem(nd.xem[m.id]);
  const gan = nd.gan[m.id] ?? [];
  const lam = (fn: () => void) => () => { fn(); dong(); };
  return (
    <div ref={ref} className="menu" role="menu" style={{ left: vt.x, top: vt.y }} onClick={(e) => e.stopPropagation()}>
      <button role="menuitem" onClick={lam(() => moPhat({ mucId: m.id }))}>{Icon.phat(13)} {tt === 'dang-xem' ? 'Xem tiếp' : 'Xem'}</button>
      <button role="menuitem" onClick={lam(() => moDung(m.id))}>{Icon.dungPhim(14)} Mở trong trình dựng</button>
      <button role="menuitem" onClick={lam(() => void datXem(m.id, tt !== 'da-xem'))}>{Icon.danhDau(14)} {tt === 'da-xem' ? 'Đánh dấu chưa xem' : 'Đánh dấu đã xem'}</button>
      <button role="menuitem" onClick={lam(() => void window.ctlt.moThuMucMuc(m.id))}>{Icon.thuMuc(14)} Mở thư mục</button>
      {nd.boSuuTap.length > 0 && <><div className="duong-ke" /><div className="nhan-menu">Bộ sưu tập</div></>}
      {nd.boSuuTap.map((b) => (
        <button key={b.id} role="menuitemcheckbox" aria-checked={gan.includes(b.id)} onClick={lam(() => void bst({ loai: 'gan', id: b.id, mucId: m.id, bat: !gan.includes(b.id) }))}>
          <span style={{ width: 14, display: 'inline-grid', color: 'var(--nhan)' }}>{gan.includes(b.id) ? Icon.danhDau(13) : null}</span>
          <i className="cham" style={{ width: 8, height: 8, borderRadius: 2, background: b.mau }} />{b.ten}
        </button>
      ))}
    </div>
  );
}
