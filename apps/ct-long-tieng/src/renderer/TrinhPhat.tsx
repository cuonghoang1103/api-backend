/**
 * Trình phát: thanh tua tự làm (kéo bằng chuột, rê thấy thời gian, vạch câu phụ đề, phần đã đệm), đổi bản
 * (giọng Việt ↔ Việt + giọng gốc ↔ các bản đã xuất) GIỮ NGUYÊN vị trí + trạng thái phát, phụ đề Việt + gốc vẽ thành
 * lớp phủ, tốc độ, âm lượng, toàn màn hình, phím tắt; nhớ vị trí xem để lần sau xem tiếp.
 *
 * Tua được là nhờ `ctlt-media://` trả 206 + Content-Range đúng chuẩn (xem `main/giaoThuc.ts`).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { duAnMoi, type DoanCon, type DuAn } from '../shared/duAn';
import type { MucThuVien } from '../shared/ipc';
import type { Lenh } from '../shared/lenh';
import { chayLenhNguon, napDuAnNguon } from './duAnDangMo';
import { cauTaiThoiDiem, docSrt, type CauPhuDe } from '../shared/srt';
import { dinhDangThoiLuong } from '../shared/tenTep';
import type { MoPhat } from './App';
import { Icon } from './Hinh';

const TOC_DO = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

interface Ban { k: string; ten: string; url: string }

export function TrinhPhat({ mo, dong, moDung }: { mo: MoPhat; dong: () => void; moDung: (id: string) => void }) {
  const { mucId } = mo;
  const [m, datM] = useState<MucThuVien | null | undefined>(undefined);
  const [ban, datBan] = useState<string | null>(null);
  const [pdVi, datPdVi] = useState<CauPhuDe[]>([]);
  const [pdGoc, datPdGoc] = useState<CauPhuDe[]>([]);
  const [batVi, datBatVi] = useState(true);
  const [batGoc, datBatGoc] = useState(false);
  const [toc, datToc] = useState(1);
  const [amLuong, datAmLuong] = useState(() => { const v = Number(localStorage.getItem('tp-am-luong')); return Number.isFinite(v) && v > 0 ? Math.min(1, v) : 1; });
  const [tatTieng, datTatTieng] = useState(false);
  const [t, datT] = useState(0);
  const [dai, datDai] = useState(0);
  const [dangPhat, datDangPhat] = useState(false);
  const [dem, datDem] = useState<Array<[number, number]>>([]);
  const [tiep, datTiep] = useState<number | null>(null);
  const [loiVideo, datLoiVideo] = useState<string | null>(null);
  // Màn xem nguồn: điểm vào/ra (I/O), mốc (M), đoạn con lưu vào dự án chỉnh sửa của mục.
  const [duAn, datDuAn] = useState<DuAn | null>(null);
  const [io, datIo] = useState<{ vao: number | null; ra: number | null }>({ vao: null, ra: null });
  const [moNguon, datMoNguon] = useState(() => localStorage.getItem('tp-mo-nguon') === '1');
  const [loiNguon, datLoiNguon] = useState<string | null>(null);
  const [baoNguon, datBaoNguon] = useState<string | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const goc = useRef<HTMLDivElement>(null);
  const viTriCho = useRef<{ t: number; phat: boolean } | null>(null);
  const luuLanCuoi = useRef(0);

  useEffect(() => {
    let huy = false;
    void (async () => {
      const [ds, nd] = await Promise.all([window.ctlt.thuVien(), window.ctlt.nguoiDung()]);
      if (huy) return;
      const x = ds.find((d) => d.id === mucId) ?? null;
      datM(x);
      if (!x) return;
      const bx = mo.banXuat ? x.banXuat.find((b) => b.url === mo.banXuat) : null;
      datBan(bx ? `bx:${bx.ten}` : x.vi ? 'vi' : x.viGoc ? 'viGoc' : x.banXuat[0] ? `bx:${x.banXuat[0].ten}` : null);
      // Xem tiếp từ chỗ dừng lần trước (chỉ với bản chính; còn > 10 s mới đáng hỏi).
      const xem = nd.xem[mucId];
      if (!bx && xem && !xem.daXem && xem.viTri > 5 && (!x.thoiLuong || xem.viTri < x.thoiLuong - 10)) {
        viTriCho.current = { t: xem.viTri, phat: true };
        datTiep(xem.viTri);
      }
    })();
    // P0 21/12: mục đang mở trong trình dựng ⇒ dùng CHÍNH bản đó (không đọc đĩa — bản đĩa có thể cũ / bị trình dựng ghi đè).
    void napDuAnNguon(mucId, (id) => window.ctlt.docDuAn(id)).then((d) => { if (!huy) datDuAn(d); });
    void window.ctlt.docPhuDe(mucId, 'vi').then((s) => { if (!huy) datPdVi(s ? docSrt(s) : []); });
    void window.ctlt.docPhuDe(mucId, 'goc').then((s) => { if (!huy) datPdGoc(s ? docSrt(s) : []); });
    return () => { huy = true; };
  }, [mucId, mo.banXuat]);

  const dsBan: Ban[] = useMemo(() => {
    if (!m) return [];
    const ra: Ban[] = [];
    const tuQuay = m.loai === 'tu-quay';
    if (m.vi) ra.push({ k: 'vi', ten: tuQuay ? 'Video gốc' : 'Chỉ giọng Việt', url: m.vi });
    if (m.viGoc) ra.push({ k: 'viGoc', ten: 'Việt + giọng gốc', url: m.viGoc });
    for (const b of m.banXuat) ra.push({ k: `bx:${b.ten}`, ten: b.ten.replace(/\.mp4$/i, ''), url: b.url });
    return ra;
  }, [m]);
  const banHienTai = dsBan.find((b) => b.k === ban) ?? null;
  const laBanXuat = !!ban?.startsWith('bx:');

  // Lưu vị trí xem: mỗi 5 s khi đang phát, khi dừng, khi đóng.
  const luu = useCallback((ep = false) => {
    const v = video.current;
    if (!v || !v.duration || laBanXuat) return;
    const now = Date.now();
    if (!ep && now - luuLanCuoi.current < 5000) return;
    luuLanCuoi.current = now;
    void window.ctlt.luuXem(mucId, v.currentTime, v.duration);
  }, [mucId, laBanXuat]);
  useEffect(() => () => { luu(true); }, [luu]);

  const doiBan = useCallback((k: string) => {
    const v = video.current;
    if (k === ban || !dsBan.some((b) => b.k === k)) return;
    if (v) viTriCho.current = { t: v.currentTime, phat: !v.paused };
    datBan(k);
  }, [ban, dsBan]);

  const khiNapXong = () => {
    const v = video.current;
    if (!v) return;
    v.playbackRate = toc;
    v.volume = amLuong;
    v.muted = tatTieng;
    datDai(v.duration || 0);
    const cho = viTriCho.current;
    viTriCho.current = null;
    if (cho) {
      v.currentTime = Math.min(cho.t, Math.max(0, (v.duration || cho.t) - 0.1));
      if (cho.phat) void v.play().catch(() => undefined);
    } else void v.play().catch(() => undefined);
  };

  useEffect(() => { if (video.current) video.current.playbackRate = toc; }, [toc]);
  useEffect(() => {
    if (video.current) { video.current.volume = amLuong; video.current.muted = tatTieng; }
    localStorage.setItem('tp-am-luong', String(amLuong));
  }, [amLuong, tatTieng]);
  useEffect(() => {
    if (tiep === null) return undefined;
    const h = window.setTimeout(() => datTiep(null), 9000);
    return () => window.clearTimeout(h);
  }, [tiep]);

  const datViTri = (giay: number) => {
    const v = video.current;
    if (!v) return;
    const d = v.duration || dai;
    v.currentTime = Math.max(0, Math.min(d ? d - 0.05 : giay, giay));
    datT(v.currentTime);
  };
  const tua = (giay: number) => datViTri((video.current?.currentTime ?? 0) + giay);
  const phatDung = () => { const v = video.current; if (v) { if (v.paused) void v.play(); else v.pause(); } };
  const doiToc = (huong: 1 | -1) => {
    const i = TOC_DO.indexOf(toc);
    datToc(TOC_DO[Math.max(0, Math.min(TOC_DO.length - 1, (i < 0 ? 2 : i) + huong))]);
  };
  const toanManHinh = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void goc.current?.requestFullscreen();
  };
  useEffect(() => { localStorage.setItem('tp-mo-nguon', moNguon ? '1' : '0'); }, [moNguon]);
  /** Chạy một lệnh của lớp lệnh trên dự án của mục rồi lưu ngay (cùng lệnh với trình dựng / trợ lý AI). */
  //  Mục đang mở trong trình dựng ⇒ lệnh đi QUA trình dựng (cùng lịch sử ⌘Z + tự lưu) — xem `duAnDangMo.ts`.
  const chay = async (lenh: Lenh | Lenh[]) => {
    const r = await chayLenhNguon(mucId, lenh, duAn ?? duAnMoi(dai), dai, (id, d) => window.ctlt.luuDuAn(id, d));
    datDuAn(r.duAn);
    if (r.loi) { datLoiNguon(r.loi); return null; }
    datLoiNguon(null);
    return r;
  };
  /** `,` — đưa khúc vào–ra xuống cuối bản dựng. Bản dựng còn nguyên cả video ⇒ khúc này THAY nó (bắt đầu dựng từ khúc chọn). */
  const themVaoBanDung = () => {
    if (io.vao === null || io.ra === null) { datLoiNguon('Đặt điểm vào (I) và ra (O) trước khi thêm vào bản dựng.'); return; }
    const a = Math.min(io.vao, io.ra);
    const b = Math.max(io.vao, io.ra);
    const ch = (duAn ?? duAnMoi(dai)).chuoi;
    const nguyenVen = ch.length === 1 && !ch[0].nguon && ch[0].a < 0.05 && ch[0].b >= dai - 0.05;
    const tong = ch.reduce((s, c) => s + c.b - c.a, 0);
    void chay(nguyenVen ? [{ loai: 'chenDoan', a, b, t: tong }, { loai: 'xoaClip', id: ch[0].id }] : { loai: 'chenDoan', a, b, t: tong }).then((r) => {
      if (r) { datLoiNguon(null); datBaoNguon(`Đã thêm ${dinhDangThoiLuong(b - a)} vào cuối bản dựng (${r.duAn.chuoi.length} clip).`); }
    });
    datIo({ vao: null, ra: null });
  };
  const luuDoan = () => {
    if (io.vao === null || io.ra === null) return;
    void chay({ loai: 'themDoanCon', a: io.vao, b: io.ra });
    datIo({ vao: null, ra: null });
  };
  const dungDoan = async (d: DoanCon) => {
    const r = await chay({ loai: 'dungDoanCon', id: d.id });
    if (r) { luu(true); moDung(mucId); }
  };
  const xemTuDau = () => { datTiep(null); datViTri(0); void video.current?.play(); };

  useEffect(() => {
    const phim = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.metaKey || e.ctrlKey || e.altKey) return;
      const v = video.current;
      const k = e.key;
      let xong = true;
      if (k === ' ' || k === 'k' || k === 'K') phatDung();
      else if (k === 'ArrowLeft' || k === 'j' || k === 'J') tua(e.shiftKey ? -30 : -10);
      else if (k === 'ArrowRight' || k === 'l' || k === 'L') tua(e.shiftKey ? 30 : 10);
      else if (k === 'ArrowUp') datAmLuong((a) => Math.min(1, Math.round((a + 0.1) * 10) / 10));
      else if (k === 'ArrowDown') datAmLuong((a) => Math.max(0, Math.round((a - 0.1) * 10) / 10));
      else if ((k === 'm' || k === 'M') && e.shiftKey) datTatTieng((x) => !x);
      else if (k === 'm' || k === 'M') { if (v) void chay({ loai: 'datMocNguon', t: v.currentTime, bat: !(duAn?.mocNguon ?? []).some((x) => Math.abs(x - v.currentTime) <= 0.25) }); }
      else if (k === ',') themVaoBanDung();
      else if (k === 'i' || k === 'I') { if (v) { datIo((x) => ({ ...x, vao: v.currentTime })); datMoNguon(true); } }
      else if (k === 'o' || k === 'O') { if (v) { datIo((x) => ({ ...x, ra: v.currentTime })); datMoNguon(true); } }
      else if ((k === 'Enter') && io.vao !== null && io.ra !== null) luuDoan();
      else if (k === 'v' || k === 'V') { const i = dsBan.findIndex((b) => b.k === ban); if (dsBan.length > 1) doiBan(dsBan[(i + 1) % dsBan.length].k); }
      else if (k === 'c' || k === 'C') datBatVi((x) => !x);
      else if (k === 'g' || k === 'G') datBatGoc((x) => !x);
      else if (k === '[' || k === '<' || k === ',') doiToc(-1);
      else if (k === ']' || k === '>' || k === '.') doiToc(1);
      else if (k === 'f' || k === 'F') toanManHinh();
      else if (k === 'Home') datViTri(0);
      else if (k === 'End') datViTri(v?.duration ?? 0);
      else if (/^[0-9]$/.test(k) && v?.duration) datViTri((Number(k) / 10) * v.duration);
      else if (k === 'Escape') { if (!document.fullscreenElement) dong(); }
      else xong = false;
      if (xong) e.preventDefault();
    };
    window.addEventListener('keydown', phim);
    return () => window.removeEventListener('keydown', phim);
  });

  const cauVi = batVi ? cauTaiThoiDiem(pdVi, t) : null;
  const cauGoc = batGoc ? cauTaiThoiDiem(pdGoc, t) : null;
  const coPhuDe = !laBanXuat; // bản xuất đã có phụ đề riêng (cứng / mềm) — không chồng thêm lớp phủ

  return (
    <div className={`tp${moNguon ? ' co-nguon' : ''}`} ref={goc} role="dialog" aria-modal="true" aria-label="Trình phát">
      <div className="dau">
        <button className="nut trong nho" onClick={dong}>{Icon.quayLai(14)} Thư viện</button>
        <b data-goi-y={m?.tieuDe}>{m?.tieuDe ?? '…'}</b>
        <span className="gian" />
        {m && (
          <button className="nut trong nho" aria-pressed={moNguon} onClick={() => datMoNguon(!moNguon)} data-goi-y="Màn xem nguồn — đặt điểm vào/ra (I, O), lưu đoạn con hay để dựng">
            {Icon.keo(14)} Đoạn con{duAn?.doanCon.length ? ` (${duAn.doanCon.length})` : ''}
          </button>
        )}
        {m && <button className="nut nho" onClick={() => { luu(true); moDung(mucId); }}>{Icon.dungPhim(14)} Dựng video này</button>}
        <button className="nut trong nho vuong" onClick={dong} aria-label="Đóng trình phát" data-goi-y="Đóng (Esc)">{Icon.dong(15)}</button>
      </div>

      <div className="khung-xem" onDoubleClick={toanManHinh}>
        {banHienTai && (
          <video
            ref={video}
            key={banHienTai.url}
            src={banHienTai.url}
            preload="auto"
            playsInline
            onClick={phatDung}
            onLoadedMetadata={khiNapXong}
            onDurationChange={(e) => datDai(e.currentTarget.duration || 0)}
            onTimeUpdate={(e) => { datT(e.currentTarget.currentTime); if (!e.currentTarget.paused) luu(); }}
            onSeeked={(e) => datT(e.currentTarget.currentTime)}
            onPlay={() => { datDangPhat(true); datLoiVideo(null); }}
            onPause={() => { datDangPhat(false); luu(true); }}
            onEnded={() => { datDangPhat(false); void window.ctlt.datDaXem(mucId, true); }}
            onProgress={(e) => {
              const b = e.currentTarget.buffered;
              const ra: Array<[number, number]> = [];
              for (let i = 0; i < b.length; i += 1) ra.push([b.start(i), b.end(i)]);
              datDem(ra);
            }}
            onError={() => datLoiVideo('Không phát được tệp này (có thể đã bị xoá hoặc định dạng không hỗ trợ).')}
          />
        )}
        {m === null && <div className="goi-y">Không tìm thấy video này trong thư viện.</div>}
        {m && !banHienTai && <div className="goi-y">Không tìm thấy tệp video trong thư mục này.</div>}
        {loiVideo && <div className="loi-thanh" style={{ position: 'absolute', top: 16 }}>{loiVideo}</div>}
        {coPhuDe && (
          <div className="phu-de" aria-live="off">
            {cauGoc && <span className="goc">{cauGoc.chu}</span>}
            {cauVi && <span>{cauVi.chu}</span>}
          </div>
        )}
        {tiep !== null && (
          <div className="bao-tiep" role="status">
            Đang xem tiếp từ <b className="so">{dinhDangThoiLuong(tiep)}</b>
            <button className="nut nho" onClick={xemTuDau}>{Icon.thuLai(13)} Xem từ đầu</button>
            <button className="nut trong nho vuong" aria-label="Ẩn" onClick={() => datTiep(null)}>{Icon.dong(12)}</button>
          </div>
        )}
      </div>

      {moNguon && (
        <aside className="bang-nguon" aria-label="Đoạn con">
          <div className="dau-nguon">
            <b>Đoạn con</b>
            <span className="goi-y">Đặt điểm vào <kbd>I</kbd>, điểm ra <kbd>O</kbd>, rồi <kbd>↵</kbd> để lưu, hoặc <kbd>,</kbd> để thêm thẳng vào cuối bản dựng.</span>
          </div>
          <div className="io-nguon so">
            <button className="nut nho" onClick={() => { const v = video.current; if (v) datIo({ ...io, vao: v.currentTime }); }}>Vào {io.vao !== null ? dinhDangThoiLuong(io.vao) : '—'}</button>
            <button className="nut nho" onClick={() => { const v = video.current; if (v) datIo({ ...io, ra: v.currentTime }); }}>Ra {io.ra !== null ? dinhDangThoiLuong(io.ra) : '—'}</button>
            <button className="nut chinh nho" disabled={io.vao === null || io.ra === null} onClick={luuDoan}>{Icon.them(13)} Lưu đoạn</button>
          </div>
          {loiNguon && <div className="loi-thanh">{loiNguon}</div>}
          <div className="ds-doan">
            {!duAn?.doanCon.length && <p className="goi-y">Xem clip dài, gặp khúc hay thì đánh dấu lại. Các đoạn lưu vào dự án của video này; bấm "Dựng" để mở đúng đoạn đó trong trình dựng.</p>}
            {duAn?.doanCon.map((d) => (
              <div key={d.id} className="the-doan">
                <button className="tg-doan so" onClick={() => { datViTri(d.a); void video.current?.play(); }} data-goi-y="Phát từ đầu đoạn">
                  {Icon.phat(11)} {dinhDangThoiLuong(d.a)} – {dinhDangThoiLuong(d.b)} <small>({Math.round(d.b - d.a)} s)</small>
                </button>
                <input className="o-nhap" defaultValue={d.ten} aria-label="Tên đoạn" onBlur={(e) => { if (e.target.value !== d.ten) void chay({ loai: 'suaDoanCon', id: d.id, ten: e.target.value }); }} onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); e.stopPropagation(); }} />
                <div className="hang-doan">
                  <span className="sao" role="group" aria-label="Số sao">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} aria-pressed={d.sao >= n} aria-label={`${n} sao`} onClick={() => void chay({ loai: 'suaDoanCon', id: d.id, sao: d.sao === n ? n - 1 : n })}>★</button>
                    ))}
                  </span>
                  <span style={{ flex: 1 }} />
                  <button className="nut trong nho vuong" aria-label="Xoá đoạn" data-goi-y="Xoá đoạn con" onClick={() => void chay({ loai: 'xoaDoanCon', id: d.id })}>{Icon.xoa(13)}</button>
                  <button className="nut nho" onClick={() => void dungDoan(d)} data-goi-y="Mở trình dựng với bản dựng = đúng đoạn này">{Icon.dungPhim(13)} Dựng</button>
                </div>
              </div>
            ))}
          </div>
          {!!duAn?.mocNguon.length && <p className="goi-y" style={{ padding: '0 12px' }}>{duAn.mocNguon.length} mốc (M) — hiện trên thanh tua. Nhấn M gần mốc cũ để bỏ.</p>}
          {baoNguon && <p className="goi-y" style={{ padding: '0 12px', color: 'var(--nhan)' }}>{baoNguon}</p>}
        </aside>
      )}

      <div className="dieu-khien-tp">
        <ThanhTua t={t} dai={dai} dem={dem} cau={coPhuDe ? pdVi : []} datViTri={datViTri} io={io} moc={duAn?.mocNguon ?? []} doan={duAn?.doanCon ?? []} />
        <div className="hang-nut">
          <button className="nut nho vuong" onClick={phatDung} aria-label={dangPhat ? 'Dừng' : 'Phát'} data-goi-y="Phát / dừng (Space)">{dangPhat ? Icon.dung(15) : Icon.phat(15)}</button>
          <button className="nut trong nho vuong" onClick={() => tua(-10)} aria-label="Lùi 10 giây" data-goi-y="Lùi 10 s (←)">{Icon.lui10(18)}</button>
          <button className="nut trong nho vuong" onClick={() => tua(10)} aria-label="Tới 10 giây" data-goi-y="Tới 10 s (→)">{Icon.toi10(18)}</button>
          <div className="am-luong">
            <button className="nut trong nho vuong" onClick={() => datTatTieng(!tatTieng)} aria-label={tatTieng ? 'Bật tiếng' : 'Tắt tiếng'} data-goi-y="Tắt / bật tiếng (⇧M)">{tatTieng || amLuong === 0 ? Icon.im(16) : Icon.loa(16)}</button>
            <input type="range" min={0} max={100} value={tatTieng ? 0 : Math.round(amLuong * 100)} onChange={(e) => { datAmLuong(Number(e.target.value) / 100); datTatTieng(false); }} aria-label="Âm lượng" />
          </div>
          <span className="tg">{dinhDangThoiLuong(t)} / {dinhDangThoiLuong(dai)}</span>
          <span className="gian" />
          {dsBan.length > 1 && dsBan.length <= 2 && (
            <div className="phan-doan" role="group" aria-label="Bản tiếng">
              {dsBan.map((b) => <button key={b.k} className={b.k === 'vi' ? 'viet' : b.k === 'viGoc' ? 'goc' : ''} aria-pressed={ban === b.k} onClick={() => doiBan(b.k)}>{b.ten}</button>)}
            </div>
          )}
          {dsBan.length > 2 && (
            <select value={ban ?? ''} onChange={(e) => doiBan(e.target.value)} aria-label="Chọn bản" data-goi-y="Đổi bản (V) — giữ nguyên vị trí">
              {dsBan.map((b) => <option key={b.k} value={b.k}>{b.ten}</option>)}
            </select>
          )}
          {coPhuDe && (pdVi.length > 0 || pdGoc.length > 0) && (
            <div className="phan-doan" role="group" aria-label="Phụ đề">
              <button className="viet" aria-pressed={batVi} disabled={!pdVi.length} onClick={() => datBatVi(!batVi)} data-goi-y="Phụ đề Việt (C)">{Icon.phuDe(14)} Việt</button>
              <button className="goc" aria-pressed={batGoc} disabled={!pdGoc.length} onClick={() => datBatGoc(!batGoc)} data-goi-y="Phụ đề gốc (G)">Gốc</button>
            </div>
          )}
          <select value={toc} onChange={(e) => datToc(Number(e.target.value))} aria-label="Tốc độ" data-goi-y="Tốc độ ([ ])">
            {TOC_DO.map((x) => <option key={x} value={x}>{String(x).replace('.', ',')}×</option>)}
          </select>
          <button className="nut trong nho vuong" onClick={toanManHinh} aria-label="Toàn màn hình" data-goi-y="Toàn màn hình (F)">{Icon.toanManHinh(16)}</button>
        </div>
        <div className="phim-tat">
          <kbd>Space</kbd> phát/dừng · <kbd>←</kbd><kbd>→</kbd> ±10 s (⇧ ±30 s) · <kbd>0</kbd>–<kbd>9</kbd> nhảy 0–90% · <kbd>V</kbd> đổi bản · <kbd>C</kbd>/<kbd>G</kbd> phụ đề · <kbd>I</kbd><kbd>O</kbd> điểm vào/ra · <kbd>↵</kbd> lưu đoạn · <kbd>,</kbd> thêm vào bản dựng · <kbd>M</kbd> mốc · <kbd>⇧M</kbd> tắt tiếng · <kbd>[</kbd><kbd>]</kbd> tốc độ · <kbd>F</kbd> toàn màn hình
        </div>
      </div>
    </div>
  );
}

function ThanhTua({ t, dai, dem, cau, datViTri, io, moc, doan }: {
  t: number; dai: number; dem: Array<[number, number]>; cau: CauPhuDe[]; datViTri: (t: number) => void;
  io: { vao: number | null; ra: number | null }; moc: number[]; doan: DoanCon[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [re, datRe] = useState<number | null>(null);
  const [keo, datKeoState] = useState<number | null>(null);
  const keoRef = useRef<number | null>(null);
  const datKeo = (x: number | null) => { keoRef.current = x; datKeoState(x); };
  const tg = (cx: number) => {
    const r = ref.current!.getBoundingClientRect();
    return Math.max(0, Math.min(1, (cx - r.left) / r.width)) * dai;
  };
  const xuong = (e: React.PointerEvent) => {
    if (!dai) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* sự kiện tổng hợp không có con trỏ thật */ }
    const x = tg(e.clientX);
    datKeo(x);
    datViTri(x);
  };
  const hienT = keo ?? t;
  const pct = (s: number) => `${dai ? (s / dai) * 100 : 0}%`;
  return (
    <div
      ref={ref}
      className={`thanh-tua${keo !== null ? ' dang-keo' : ''}`}
      role="slider"
      aria-label="Vị trí phát"
      aria-valuemin={0}
      aria-valuemax={Math.round(dai)}
      aria-valuenow={Math.round(hienT)}
      aria-valuetext={dinhDangThoiLuong(hienT)}
      tabIndex={0}
      onPointerDown={xuong}
      onPointerMove={(e) => { const x = tg(e.clientX); datRe(x); if (keoRef.current !== null) { datKeo(x); datViTri(x); } }}
      onPointerUp={() => datKeo(null)}
      onPointerCancel={() => datKeo(null)}
      onPointerLeave={() => datRe(null)}
    >
      <div className="ray">
        {dem.map(([a, b]) => <div key={a} className="dem-dem" style={{ left: pct(a), width: pct(b - a) }} />)}
        {dai > 0 && cau.length < 2000 && cau.map((c, i) => <div key={i} className="cau" style={{ left: pct(c.batDau) }} />)}
        <div className="da-xem" style={{ width: pct(hienT) }} />
      </div>
      {doan.map((d) => <div key={d.id} className="doan-tua" style={{ left: pct(d.a), width: pct(d.b - d.a) }} />)}
      {io.vao !== null && <div className="io-tua" style={{ left: pct(io.ra !== null ? Math.min(io.vao, io.ra) : io.vao), width: io.ra !== null ? pct(Math.abs(io.ra - io.vao)) : 2 }} />}
      {moc.map((x) => <div key={x} className="moc-tua" style={{ left: pct(x) }} />)}
      <div className="num" style={{ left: pct(hienT) }} />
      {re !== null && <div className="goi-y-tg" style={{ left: pct(re) }}>{dinhDangThoiLuong(re)}</div>}
    </div>
  );
}
