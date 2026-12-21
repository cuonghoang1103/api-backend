import { useEffect, useRef, useState } from 'react';
import type { BaiNhacHienThi, TrangThaiApp, TuyChonViec, ViecHienThi } from '../shared/ipc';
import type { LoaiNhacNen, NgonNgu, Nhip } from '../shared/hopDong';
import { dinhDangThoiLuong } from '../shared/tenTep';
import { giayDaTroi } from '../shared/trangThai';
import { dsGiaiDoan, GIAI_DOAN } from '../shared/tienDoViec';
import { Icon } from './Hinh';
import { NutNhacChu } from './nhacChu/NutNhacChu';

const NGON_NGU: Array<[NgonNgu, string]> = [['auto', 'Tự nhận'], ['zh', 'Tiếng Trung'], ['en', 'Tiếng Anh']];
const NHAC: Array<[LoaiNhacNen, string]> = [['goc', 'Giữ nhạc gốc'], ['thu-vien', 'Từ thư viện'], ['tep', 'Nhạc của tôi'], ['khong', 'Không nhạc']];

function useBayGio(): number {
  const [t, datT] = useState(Date.now());
  useEffect(() => {
    const h = window.setInterval(() => datT(Date.now()), 1000);
    return () => window.clearInterval(h);
  }, []);
  return t;
}

export function TrangChu({ s, baoToast, moPhat }: { s: TrangThaiApp; baoToast: (m: string) => void; moPhat: (id: string) => void }) {
  const [link, datLink] = useState('');
  const [lang, datLang] = useState<NgonNgu>(s.caiDat.ngonNgu);
  const [goc, datGoc] = useState(s.caiDat.goc);
  const [nhip, datNhip] = useState<Nhip>(s.caiDat.nhip);
  const [tenVideo, datTenVideo] = useState('');
  const [dangGui, datDangGui] = useState(false);
  const [loi, datLoi] = useState<string | null>(null);
  const [keo, datKeo] = useState(0);
  const nhacNen = s.caiDat.nhacNen;

  const tuyChon = (): TuyChonViec => ({ lang, goc, nhip, nhacNen, ...(tenVideo.trim() ? { tenVideo: tenVideo.trim() } : {}) });

  const ketQua = (r: { ok: boolean; loi?: string }, thanhCong: string) => {
    if (r.ok) { datLoi(null); datTenVideo(''); baoToast(thanhCong); } else if (r.loi) datLoi(r.loi);
  };

  const guiLink = async () => {
    if (!link.trim()) return;
    datDangGui(true);
    const r = await window.ctlt.taoViecLink(link.trim(), tuyChon());
    datDangGui(false);
    if (r.ok) datLink('');
    ketQua(r, 'Đã gửi link cho trạm lồng tiếng.');
  };

  const chonTep = async () => ketQua(await window.ctlt.chonTep(tuyChon()), 'Đang tải video lên…');

  // Kéo thả: cả cửa sổ là vùng thả (đếm enter/leave vì sự kiện nổi bọt qua phần tử con).
  useEffect(() => {
    const coTep = (e: DragEvent) => !!e.dataTransfer && Array.from(e.dataTransfer.types).includes('Files');
    const vao = (e: DragEvent) => { if (coTep(e)) { e.preventDefault(); datKeo((n) => n + 1); } };
    const ra = (e: DragEvent) => { if (coTep(e)) datKeo((n) => Math.max(0, n - 1)); };
    const tren = (e: DragEvent) => { if (coTep(e)) e.preventDefault(); };
    const tha = (e: DragEvent) => {
      e.preventDefault();
      datKeo(0);
      const ds = Array.from(e.dataTransfer?.files ?? []);
      if (ds.length) void window.ctlt.keoThaTep(ds, tuyChon()).then((r) => ketQua(r, `Đang tải ${ds.length} video lên…`));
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

  const dangChay = s.viec.filter((v) => v.hienThi.dangChay).length;

  return (
    <div className="lt">
      <section className="bang nguon" aria-label="Video cần lồng tiếng">
        <div className="bang-dau"><h2>Video mới</h2><span className="phu">trạm ở nhà tách giọng, dịch, đọc lại bằng giọng Việt</span><span className="gian" /><NutNhacChu nho /></div>
        {s.loiMang && <div className="bao-mang">Mất kết nối máy chủ: {s.loiMang} — app sẽ tự thử lại.</div>}
        <div className="bang-than">
          <form className="o-link" onSubmit={(e) => { e.preventDefault(); void guiLink(); }}>
            <div className="hang-nhap">
              {Icon.link(16)}
              <input
                className="o-nhap"
                placeholder="Dán link video (YouTube, Bilibili…)"
                value={link}
                onChange={(e) => datLink(e.target.value)}
                spellCheck={false}
                aria-label="Link video"
              />
            </div>
            <button className="nut chinh lon" disabled={dangGui || !link.trim()}>{Icon.micro(17)} Lồng tiếng link này</button>
          </form>

          <div className={`vung-tha${keo ? ' dang-keo' : ''}`}>
            <span className="bieu">{Icon.taiLen(22)}</span>
            <b>Hoặc thả tệp video vào cửa sổ</b>
            <span>mp4, mkv, webm, mov… — mỗi tệp thành một việc riêng.</span>
            <button className="nut nho" onClick={() => void chonTep()}>{Icon.tep(14)} Chọn tệp…</button>
          </div>
          {loi && <div className="loi-thanh" role="alert">{loi}<button className="nut trong nho" onClick={() => datLoi(null)}>Đóng</button></div>}

          <div className="duong-ke" />
          <div className="muc-tc">
            <span className="nhan">Ngôn ngữ gốc</span>
            <div className="phan-doan" role="group" aria-label="Ngôn ngữ gốc">
              {NGON_NGU.map(([k, t]) => <button key={k} type="button" aria-pressed={lang === k} onClick={() => datLang(k)}>{t}</button>)}
            </div>
          </div>
          <div className="muc-tc">
            <label className="nhan" htmlFor="goc">Giữ giọng gốc nhỏ (bản thứ hai)</label>
            <div className="thanh-truot">
              <input id="goc" type="range" min={0} max={40} step={5} value={Math.round(goc * 100)} onChange={(e) => datGoc(Number(e.target.value) / 100)} />
              <output>{Math.round(goc * 100)}%</output>
            </div>
          </div>
          <div className="muc-tc">
            <span className="nhan">Nhịp đọc</span>
            <div className="phan-doan" role="group" aria-label="Nhịp đọc">
              <button type="button" aria-pressed={nhip === 'cho-giong'} onClick={() => datNhip('cho-giong')}>Video chờ giọng</button>
              <button type="button" aria-pressed={nhip === 'tang-toc'} onClick={() => datNhip('tang-toc')}>Tăng tốc giọng</button>
            </div>
            <div className="goi-y">
              {nhip === 'cho-giong' ? 'Đọc thong thả, video tự kéo dài chỗ cần (khuyên dùng).' : 'Giữ đúng thời lượng video gốc.'}
            </div>
          </div>
          <NhacNenChon s={s} baoToast={baoToast} />
          <div className="muc-tc">
            <label className="nhan" htmlFor="ten-video">Tên video (tuỳ chọn)</label>
            <input id="ten-video" className="o-nhap" placeholder="Để trống = lấy tên gốc" value={tenVideo} onChange={(e) => datTenVideo(e.target.value)} />
          </div>
        </div>
      </section>

      <section className="bang" aria-label="Hàng việc">
        <div className="bang-dau">
          <h2>Hàng việc</h2>
          <span className="phu">{s.viec.length ? `${s.viec.length} việc${dangChay ? `, ${dangChay} đang chạy` : ''}` : ''}</span>
          <span className="gian" />
          <button className="nut trong nho" onClick={() => void window.ctlt.lamMoi()}>{Icon.thuLai(13)} Làm mới</button>
        </div>
        <div className="bang-than">
          {s.viec.length === 0 ? (
            <div className="trong-rong">
              {Icon.micro(28)}
              <b>Chưa có việc nào</b>
              <span>Dán một link bên trái — video lồng tiếng xong sẽ tự tải về Thư viện.</span>
            </div>
          ) : (
            <div className="hang-viec">
              {s.viec.map((v) => <TheViec key={v.id} v={v} baoToast={baoToast} moPhat={moPhat} />)}
            </div>
          )}
        </div>
      </section>
      {keo > 0 && <div className="phu-toan-trang">Thả để lồng tiếng {Icon.taiLen(22)}</div>}
    </div>
  );
}

function NhacNenChon({ s, baoToast }: { s: TrangThaiApp; baoToast: (m: string) => void }) {
  const n = s.caiDat.nhacNen;
  const [ds, datDs] = useState<BaiNhacHienThi[] | null>(null);
  const [loiDs, datLoiDs] = useState<string | null>(null);
  const [dangNghe, datDangNghe] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [amLuong, datAmLuong] = useState(n.amLuong);

  const luu = (p: Partial<typeof n>) => void window.ctlt.luuCaiDat({ nhacNen: { ...n, ...p } });

  useEffect(() => {
    if (n.loai !== 'thu-vien' || ds) return;
    void window.ctlt.dsNhac().then((r) => { datDs(r.ds); datLoiDs(r.ok ? null : r.loi ?? 'Không tải được thư viện nhạc.'); });
  }, [n.loai, ds]);

  useEffect(() => () => { audio.current?.pause(); }, []);

  const nghe = (b: BaiNhacHienThi) => {
    if (!b.nghiThu) return;
    if (dangNghe === b.id) { audio.current?.pause(); datDangNghe(null); return; }
    audio.current?.pause();
    const a = new Audio(b.nghiThu);
    a.volume = Math.max(0.05, amLuong);
    a.onended = () => datDangNghe(null);
    a.onerror = () => { datDangNghe(null); baoToast('Không phát được bản nghe thử.'); };
    audio.current = a;
    void a.play().then(() => datDangNghe(b.id), () => datDangNghe(null));
  };

  const chonLoai = async (loai: LoaiNhacNen) => {
    if (loai === 'tep' && !s.caiDat.nhacNenTep) {
      const r = await window.ctlt.chonNhacTep();
      if (!r.ok) { if (r.loi) baoToast(r.loi); return; }
      return;
    }
    if (loai === 'thu-vien') { luu({ loai, id: n.id ?? ds?.[0]?.id ?? null }); return; }
    luu({ loai, id: null });
  };

  const tenTep = s.caiDat.nhacNenTep?.split(/[\\/]/).pop() ?? null;

  return (
    <div className="muc-tc">
      <span className="nhan">Nhạc nền</span>
      <div className="phan-doan" role="group" aria-label="Nhạc nền">
        {NHAC.map(([k, t]) => <button key={k} type="button" aria-pressed={n.loai === k} onClick={() => void chonLoai(k)}>{t}</button>)}
      </div>
      {n.loai !== 'khong' && (
        <div className="thanh-truot">
          <span className="goi-y">Âm lượng</span>
          <input type="range" min={0} max={100} step={5} value={Math.round(amLuong * 100)} aria-label="Âm lượng nhạc nền"
            onChange={(e) => { const v = Number(e.target.value) / 100; datAmLuong(v); if (audio.current) audio.current.volume = Math.max(0.05, v); }}
            onPointerUp={() => luu({ amLuong })} onKeyUp={() => luu({ amLuong })} />
          <output>{Math.round(amLuong * 100)}%</output>
        </div>
      )}
      {n.loai === 'tep' && (
        <div className="goi-y" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {Icon.tep(14)} {tenTep ?? 'Chưa chọn tệp'}
          <button type="button" className="nut trong nho" onClick={() => void window.ctlt.chonNhacTep()}>Đổi…</button>
        </div>
      )}
      {n.loai === 'thu-vien' && (
        <div className="ds-nhac" role="listbox" aria-label="Thư viện nhạc nền">
          {loiDs && <div className="goi-y" style={{ padding: 10 }}>{loiDs}</div>}
          {!ds && !loiDs && <div className="goi-y" style={{ padding: 10 }}>Đang tải thư viện nhạc…</div>}
          {ds?.map((b) => (
            <div key={b.id} className="bai-nhac" role="option" aria-selected={n.id === b.id} onClick={() => luu({ loai: 'thu-vien', id: b.id })}>
              <button type="button" className="nut-phat" aria-label={dangNghe === b.id ? 'Dừng nghe thử' : 'Nghe thử'} disabled={!b.nghiThu}
                onClick={(e) => { e.stopPropagation(); nghe(b); }}>
                {dangNghe === b.id ? Icon.dung(14) : Icon.phat(14)}
              </button>
              <div>
                <div className="ten-bai">{b.ten}</div>
                <div className="meta">{[b.tamTrang, b.giay ? dinhDangThoiLuong(b.giay) : null].filter(Boolean).join(' · ')}</div>
              </div>
              <div className="giay-phep">{b.giayPhep ?? 'Chưa rõ giấy phép'}{b.nguon && <><br />{b.nguon}</>}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const TEN_NGON_NGU: Record<string, string> = { auto: 'Tự nhận', zh: 'Trung → Việt', en: 'Anh → Việt' };

/** TIENDO2112: 5 giai đoạn của một việc lồng tiếng — đã xong / đang / chờ / lỗi. */
function tenBuocViec(h: ViecHienThi['hienThi']): string {
  const i = h.giaiDoan ?? 0;
  return i >= GIAI_DOAN.length ? 'Đã xong cả 5 bước' : `Bước ${i + 1}/${GIAI_DOAN.length}: ${GIAI_DOAN[i]}${h.chip === 'loi' ? ' — lỗi' : ''}`;
}

function BuocViec({ h, coNhan }: { h: ViecHienThi['hienThi']; coNhan: boolean }) {
  const ds = dsGiaiDoan(h.giaiDoan ?? null, h.chip === 'loi');
  const ten = tenBuocViec(h);
  return (
    <div className="buoc-viec" aria-label={ten} title={GIAI_DOAN.map((g, k) => `${k + 1}. ${g}`).join(' → ')}>
      <ol>{GIAI_DOAN.map((g, k) => <li key={g} data-tt={ds[k]}><span>{g}</span></li>)}</ol>
      {coNhan && <small>{ten}</small>}
    </div>
  );
}

function TheViec({ v, baoToast, moPhat }: { v: ViecHienThi; baoToast: (m: string) => void; moPhat: (id: string) => void }) {
  const bayGio = useBayGio();
  const h = v.hienThi;
  const [ban, datBan] = useState(false);
  const lam = async (fn: () => Promise<{ ok: boolean; loi?: string }>) => {
    datBan(true);
    const r = await fn();
    datBan(false);
    if (!r.ok && r.loi) baoToast(r.loi);
  };
  const huy = () => {
    const cauHoi = h.dangChay ? `Huỷ việc "${v.tieuDe}"? Tệp trên máy chủ sẽ bị xoá.` : `Xoá "${v.tieuDe}" khỏi hàng việc? (Video đã tải về vẫn giữ.)`;
    if (window.confirm(cauHoi)) void lam(() => window.ctlt.huyViec(v.id));
  };
  const coThanhTienDo = h.dangChay || (h.chip === 'xong' && !v.daTaiVe && h.phanTram !== null);
  return (
    <article className="dong-viec">
      <span className="nguon" title={v.nguon === 'link' ? 'Từ link' : 'Từ tệp'}>{v.nguon === 'link' ? Icon.link(18) : Icon.tep(18)}</span>
      <div className="hang-1">
        <span className="tieu-de chon-duoc" title={v.link ?? v.tieuDe}>{v.tieuDe}</span>
        <span className={`chip ${h.chip}`}>{h.nhan}</span>
      </div>
      <div className="hanh-dong">
        {v.coTheTaiTrenMay && <button className="nut chinh nho" disabled={ban} onClick={() => void lam(() => window.ctlt.taiTrenMay(v.id))}>{Icon.mayTinh(15)} Tải trên máy này</button>}
        {v.coTheTaiVe && <button className="nut chinh nho" disabled={ban} onClick={() => void lam(() => window.ctlt.taiVe(v.id))}>{Icon.taiVe(15)} Tải về</button>}
        {v.coTheThuLai && <button className="nut nho" disabled={ban} onClick={() => void lam(() => window.ctlt.thuLai(v.id))}>{Icon.thuLai(15)} Thử lại</button>}
        {v.mucThuVien && <button className="nut chinh nho" onClick={() => moPhat(v.mucThuVien!)}>{Icon.phat(13)} Xem</button>}
        {v.daTaiVe && <button className="nut trong nho" title="Mở thư mục" aria-label="Mở thư mục" onClick={() => void window.ctlt.moThuMucViec(v.id)}>{Icon.thuMuc(16)}</button>}
        <button className="nut trong nho nguy" disabled={ban} title={h.dangChay ? 'Huỷ' : 'Xoá khỏi hàng'} aria-label={h.dangChay ? 'Huỷ' : 'Xoá'} onClick={huy}>
          {h.dangChay ? Icon.huy(16) : Icon.xoa(16)}
        </button>
      </div>
      <div className="meta">
        <span>{TEN_NGON_NGU[v.lang] ?? v.lang}</span>
        <span>Giọng gốc {Math.round(v.goc * 100)}%</span>
        <span>{v.nhip === 'tang-toc' ? 'Tăng tốc giọng' : 'Video chờ giọng'}</span>
        {/* 14/12: việc lỗi/huỷ không có `xong` ⇒ đồng hồ từng chạy mãi ("631:03:24"). Kết thúc mà không có mốc xong ⇒ ẩn. */}
        {(!h.ketThuc || v.xong) && <span className="so" title="Tính từ lúc gửi việc, GỒM cả thời gian xếp hàng chờ trạm">{h.ketThuc ? 'Xong sau' : 'Đã gửi'} {dinhDangThoiLuong(giayDaTroi(v.tao, h.ketThuc ? v.xong : null, bayGio))}</span>}
        {v.thoiLuong ? <span className="so">Dài {dinhDangThoiLuong(v.thoiLuong)}</span> : null}
      </div>
      {h.giaiDoan != null && h.chip !== 'huy' && <BuocViec h={h} coNhan={!coThanhTienDo} />}
      {coThanhTienDo && (
        <div className="tien-do">
          <div className="buoc"><span>{h.giaiDoan != null ? `${tenBuocViec(h)} · ` : ''}{h.buoc || '…'}</span><span>{h.phanTram !== null ? `${h.phanTram}%` : ''}</span></div>
          <div className={`thanh-tien-do${h.phanTram === null ? ' vo-dinh' : ''}${h.chip === 'xong' ? ' xong' : ''}`}><i style={{ width: `${h.phanTram ?? 0}%` }} /></div>
        </div>
      )}
      {h.chip === 'loi' && (h.loiRo ? (
        <div className="loi-chu" role="alert">
          <b>{h.loiRo.chu}</b> {h.loiRo.goiY}
          {h.buoc && <details className="chi-tiet-loi"><summary>Chi tiết kỹ thuật</summary><span className="chon-duoc">{h.buoc}</span></details>}
        </div>
      ) : h.buoc && <div className="loi-chu">{h.buoc}</div>)}
    </article>
  );
}
