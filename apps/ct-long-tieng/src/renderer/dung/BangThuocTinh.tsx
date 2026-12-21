/**
 * Bảng thuộc tính bên phải: lớp đang chọn (mọi ô sửa = lệnh `suaLop`, kéo thanh trượt gộp thành một bước hoàn tác),
 * hoặc tóm tắt dự án + phím tắt khi chưa chọn gì.
 */
import { hutMauPhong } from './VideoPhuXem';
import { lamMuotTheo, rutGon } from '../../shared/reframe';
import { CHUYEN_DONG, FONT_CHU, TEN_CHUYEN_DONG, type ChuyenDong, type AmPhu, type VideoPhu, type Clip, type DuAn, type KieuHinh, type Lop } from '../../shared/duAn';
import { dinhDangThoiLuong } from '../../shared/tenTep';
import { Icon } from '../Hinh';
import { useState, type ReactNode } from 'react';
import { noiSuy } from '../../shared/hoatHinh';
import { coDuongCong, daiDung, TEN_DUONG_CONG, type DuongCong } from '../../shared/toc';
import { CHUYEN_SAN, giaiChuyen } from '../../shared/hieuUng';
import { chuyenBiGocChe, chuyenPhuDuocGoc } from '../../shared/multicam';
import { ChuyenDongLop } from './BangChuyenDong';
import { ThuocTinhMotion } from './Bang3d';
import { ThuocTinhHinh } from './BangHinh';
import { KIEU_HINH, TEN_KIEU_HINH } from '../../shared/hinh';
import { dangKyFontKho } from './fontKho';
import { useKho } from './KhoLuoi';
import { nhipTrenTimeline } from '../../shared/nhip';
import { CongTac } from './BangCongCu';
import { CanGoi, ThanhViec, useCongCu, viecCua } from './CongCuAi';
import type { TuLieu } from '../../shared/ipc';
import { tgChinhXac, type ThucHien } from './TrinhDung';
import { BangTocDo } from './BangTocDo';
import { BangMatNa } from './BangMatNa';
import { BamTheoLop, NetCuaClip } from './BangHinhAi';

const TEN_LOAI = { chu: 'Chữ', anh: 'Ảnh / logo', hinh: 'Hình', nhan: 'Nhãn dán' } as const;
const TEN_KHUNG = { goc: 'Tỉ lệ gốc', '16:9': '16:9', '9:16': '9:16 dọc', '1:1': 'Vuông 1:1' } as const;

function Truot({ nhan, gt, min, max, buoc = 1, hs = 1, donVi = '', doi, khoa, phu }: {
  nhan: string; gt: number; min: number; max: number; buoc?: number; hs?: number; donVi?: string; doi: (v: number, khoa: string) => void; khoa: string;
  /** UI04: ô thêm cuối hàng (nút khoá hình). */ phu?: ReactNode;
}) {
  return (
    <>
      <label>{nhan}</label>
      <div className="hang">
        <input type="range" min={min} max={max} step={buoc} value={Math.round((gt * hs) / buoc) * buoc} onChange={(e) => doi(Number(e.target.value) / hs, khoa)} aria-label={nhan} />
        <output>{Math.round(gt * hs)}{donVi}</output>
        {phu}
      </div>
    </>
  );
}

type TruongKhoa = 'x' | 'y' | 'xoay' | 'doMo';
/**
 * UI04 — cột khoá hình: ◇ cạnh từng thuộc tính biến hình. Bấm = đặt khoá tại đầu phát với giá trị đang hiện (lệnh `datKhoa`);
 * đã có khoá ở đây (◆) = bỏ khoá tại đầu phát (`xoaKhoa`). Lớp không hiện ở đầu phát ⇒ không khoá được.
 */
function NutKhoa({ lop, truong, ten, t, thucHien }: { lop: Lop; truong: TruongKhoa; ten: string; t: number; thucHien: ThucHien }) {
  const r = t - lop.batDau;
  const trong = lop.batDau <= t && t < lop.ketThuc;
  const kh = (lop.khoa ?? []).find((k) => Math.abs(k.t - r) < 1 / 60);
  const co = !!kh && kh[truong] !== undefined;
  const coKhac = (lop.khoa ?? []).some((k) => k[truong] !== undefined);
  const hien = (): number => (lop.khoa?.length ? noiSuy(lop, r)[truong] : lop[truong]);
  return (
    <button
      type="button" className={`ui04-kf ui04-chi${coKhac ? ' co-khoa' : ''}`} aria-pressed={co} disabled={!trong}
      aria-label={co ? `Bỏ khoá hình ${ten} tại đầu phát` : `Khoá hình ${ten} tại đầu phát`}
      data-goi-y={!trong ? 'Lớp không hiện ở đầu phát' : co ? `Bỏ khoá ${ten} ở đây` : `Khoá ${ten} ở đầu phát`}
      onClick={() => (co ? thucHien({ loai: 'xoaKhoa', id: lop.id, t }) : thucHien({ loai: 'datKhoa', id: lop.id, t, thayDoi: { [truong]: hien() } }))}
    >
      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden><path d="M5 1 9 5 5 9 1 5z" fill={co ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.2" /></svg>
    </button>
  );
}

/** UI04 — hàng tab của bảng thuộc tính (lọc nhóm bằng CSS dưới html.ui-04; tắt 0.4 ⇒ hàng ẩn, mọi nhóm hiện như cũ). */
type TabTt = 'tat-ca' | 'noi-dung' | 'bien-doi' | 'hoat-hinh';
function TabThuocTinh({ tab, datTab, tenNoiDung }: { tab: TabTt; datTab: (t: TabTt) => void; tenNoiDung: string }) {
  const ds: Array<[TabTt, string]> = [['tat-ca', 'Tất cả'], ['noi-dung', tenNoiDung], ['bien-doi', 'Biến đổi'], ['hoat-hinh', 'Hoạt hình']];
  return (
    <div className="ui04-tab-tt ui04-chi" role="tablist" aria-label="Nhóm thuộc tính">
      {ds.map(([k, ten]) => <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => datTab(k)}>{ten}</button>)}
    </div>
  );
}

/** Tiếng của clip: gốc / chỉ giọng / chỉ nhạc — tách bằng demucs trên máy (cài lười, chạy nền). */
function TiengClip({ clip, tl, nguon, thucHien }: { clip: Clip; tl: TuLieu | undefined; nguon: { muc: string; ban: 'vi' | 'viGoc' }; thucHien: ThucHien }) {
  const cc = useCongCu();
  const v = viecCua(cc, (x) => x.loai === 'tach' && !!tl?.khoa && x.khoa === tl.khoa);
  const [loi, datLoi] = useState<string | null>(null);
  const chon = clip.amNguon ?? 'goc';
  return (
    <>
      <label>Tiếng</label>
      <div style={{ display: 'grid', gap: 6 }}>
        {tl?.tach ? (
          <div className="phan-doan">
            {([['goc', 'Gốc'], ['giong', 'Chỉ giọng'], ['nhac', 'Chỉ nhạc']] as const).map(([k, n]) => (
              <button key={k} aria-pressed={chon === k} onClick={() => thucHien({ loai: 'suaClip', id: clip.id, amNguon: k })}>{n}</button>
            ))}
          </div>
        ) : (
          <CanGoi goi="tach-nhac">
            {v && v.giai !== 'xong' ? <ThanhViec v={v} /> : (
              <button className="nut nho" onClick={async () => { const r = await window.ctlt.tachNhac(nguon.muc, nguon.ban); datLoi(r.ok ? null : r.loi ?? 'Không tách được.'); }}>Tách giọng / nhạc</button>
            )}
          </CanGoi>
        )}
        {loi && <small className="goi-y" style={{ color: 'var(--do)' }}>{loi}</small>}
      </div>
    </>
  );
}

/** Bắt nhịp bài nhạc (thuần JS ở main, BPM kho làm gợi ý) ⇒ mốc beat/downbeat trên timeline. */
function BatNhip({ am, thucHien }: { am: AmPhu; thucHien: ThucHien }) {
  const { kho } = useKho();
  const [dang, datDang] = useState(false);
  const [kq, datKq] = useState<string | null>(null);
  const bat = async () => {
    datDang(true);
    datKq(null);
    const bpm = kho?.muc.find((m) => m.id === am.khoId)?.bpm ?? null;
    const r = await window.ctlt.nhip({ kho: am.tep, bpm });
    datDang(false);
    if (!r.ok || !r.beat) { datKq(r.loi ?? 'Không bắt được nhịp.'); return; }
    const beat = nhipTrenTimeline(r.beat, am);
    const downbeat = nhipTrenTimeline(r.downbeat ?? [], am);
    const x = thucHien({ loai: 'datMocNhip', beat, downbeat });
    datKq(x.loi ?? `${Math.round(r.bpm ?? 0)} BPM · ${beat.length} nhịp, ${downbeat.length} phách mạnh — sang Cắt › “Dựng theo nhịp”.`);
  };
  return (
    <>
      <label>Nhịp</label>
      <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
        <button className="nut nho" disabled={dang} onClick={() => void bat()}>{dang ? 'Đang bắt nhịp…' : 'Bắt nhịp'}</button>
        {kq && <span className="goi-y">{kq}</span>}
      </div>
    </>
  );
}

function OTg({ nhan, gt, doi }: { nhan: string; gt: number; doi: (v: number) => void }) {
  return (
    <>
      <label>{nhan}</label>
      <input
        key={gt}
        className="o-nhap so"
        defaultValue={gt.toFixed(1)}
        inputMode="decimal"
        aria-label={`${nhan} (giây)`}
        onBlur={(e) => { const v = Number(e.target.value.replace(',', '.')); if (Number.isFinite(v)) doi(v); }}
        onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
      />
    </>
  );
}

/** Tự reframe theo người: Vision dò mặt/người trên khúc clip ⇒ vệt tâm mượt ⇒ vùng cắt chạy theo khi xuất (9:16 từ ngang…). */
function NutReframe({ clip, duAn, nguon, thucHien }: { clip: Clip; duAn: DuAn; nguon: { muc: string; ban: 'vi' | 'viGoc' }; thucHien: ThucHien }) {
  const [dang, datDang] = useState(false);
  const [bao, datBao] = useState<string | null>(null);
  const chay = async () => {
    datDang(true);
    datBao(null);
    const r = await window.ctlt.theoDoi(nguon.muc, '', nguon.ban, clip.a, clip.b, 'mat');
    datDang(false);
    if (!r.ok || !r.mau) { datBao(r.loi ?? 'Không dò được.'); return; }
    const theo = lamMuotTheo(r.mau);
    if (!theo.length) { datBao('Không thấy người/khuôn mặt trong clip này.'); return; }
    if (duAn.xuat.cachVua !== 'cat') thucHien({ loai: 'datKhung', cachVua: 'cat' }, null);
    thucHien({ loai: 'suaClip', id: clip.id, theo: rutGon(theo, 240) }, null);
    const thay = r.mau.filter((m) => m.r).length;
    datBao(`Đã bám theo người (${thay}/${r.mau.length} khung thấy).`);
  };
  return (
    <>
      <div className="hang" style={{ gap: 6 }}>
        <button className="nut nho" disabled={dang} onClick={() => void chay()}>{dang ? 'Đang dò người…' : clip.theo ? 'Dò lại' : 'Tự reframe theo người'}</button>
        {clip.theo && <button className="nut nho" onClick={() => thucHien({ loai: 'suaClip', id: clip.id, theo: null })}>Bỏ</button>}
      </div>
      {bao && <span className="goi-y rong">{bao}</span>}
    </>
  );
}

export function BangThuocTinh({ duAn, lop, clip, am, vp, t, thucHien, datChon, tong, thoiLuong, khung, tenNguon, tuLieuCua, banCua }: {
  duAn: DuAn; lop: Lop | null; clip: Clip | null; am: AmPhu | null; vp?: VideoPhu | null; t: number; thucHien: ThucHien; datChon: (id: string | null) => void; tong: number; thoiLuong: number; khung: number;
  tenNguon: (n: string) => string; tuLieuCua: (c: Clip) => TuLieu | undefined; banCua: (n: string) => { muc: string; ban: 'vi' | 'viGoc' };
}) {
  const { kho } = useKho();
  const [tabTt, datTabTt] = useState<TabTt>('tat-ca');
  if (vp) {
    const s = (thayDoi: Partial<VideoPhu>, khoa: string | null = null) => thucHien({ loai: 'suaVideoPhu', id: vp.id, thayDoi }, khoa);
    const goc = (x: number, y: number) => s({ vua: 'khung', x, y });
    return (
      <div>
        <div className="thuoc-tinh">
          <span className="nhan">Video phủ</span><span>{vp.ten || tenNguon(vp.nguon)}</span>
          <label>Kiểu</label>
          <div className="phan-doan">
            <button aria-pressed={vp.vua === 'phu'} onClick={() => s({ vua: 'phu' })}>Phủ kín (B-roll)</button>
            <button aria-pressed={vp.vua === 'khung'} onClick={() => s({ vua: 'khung' })}>Khung nhỏ (PiP)</button>
          </div>
          <OTg nhan="Bắt đầu" gt={vp.batDau} doi={(v) => s({ batDau: Math.max(0, v) })} />
          <OTg nhan="Từ giây nguồn" gt={vp.a} doi={(v) => s({ a: Math.max(0, Math.min(vp.b - 0.1, v)) })} />
          <OTg nhan="Tới giây nguồn" gt={vp.b} doi={(v) => s({ b: Math.max(vp.a + 0.1, v) })} />
          {vp.vua === 'khung' && (
            <>
              <Truot nhan="Cỡ" gt={vp.rong} min={0.1} max={1} buoc={0.01} hs={100} donVi="%" doi={(v, k) => s({ rong: v }, k)} khoa={`vpr-${vp.id}`} />
              <Truot nhan="Bo góc" gt={vp.bo} min={0} max={120} buoc={2} hs={1} doi={(v, k) => s({ bo: v }, k)} khoa={`vpb-${vp.id}`} />
              <label>Góc</label>
              <div className="hang" style={{ gap: 4, flexWrap: 'wrap' }}>
                <button className="nut trong nho" onClick={() => goc(0.27, 0.2)}>↖</button>
                <button className="nut trong nho" onClick={() => goc(0.73, 0.2)}>↗</button>
                <button className="nut trong nho" onClick={() => goc(0.27, 0.8)}>↙</button>
                <button className="nut trong nho" onClick={() => goc(0.73, 0.8)}>↘</button>
                <button className="nut trong nho" onClick={() => goc(0.5, 0.5)}>Giữa</button>
              </div>
            </>
          )}
          <Truot nhan="Âm lượng" gt={vp.amLuong} min={0} max={2} buoc={0.05} hs={100} donVi="%" doi={(v, k) => s({ amLuong: v }, k)} khoa={`vpa-${vp.id}`} />
          <label>Tách phông</label>
          <div className="hang"><CongTac bat={!!vp.khoaMau} doi={(b) => s({ khoaMau: b ? { mau: hutMauPhong(vp.id) ?? '#00ff00', nguong: 0.25, mem: 0.1 } : null })} nhan="Tách phông xanh" /><span className="goi-y">phông xanh / xanh dương</span></div>
          {vp.khoaMau && (
            <>
              <label>Màu phông</label>
              <div className="hang" style={{ gap: 6 }}>
                <input type="color" value={vp.khoaMau.mau} onChange={(e) => s({ khoaMau: { ...vp.khoaMau!, mau: e.target.value } }, `vpm-${vp.id}`)} aria-label="Màu phông" />
                <button className="nut trong nho" onClick={() => { const m = hutMauPhong(vp.id); if (m) s({ khoaMau: { ...vp.khoaMau!, mau: m } }); }} data-goi-y="Lấy màu ở 4 góc khung đang hiện (tua tới lúc video phủ đang chạy)">Hút màu phông</button>
                <button className="nut trong nho" onClick={() => s({ khoaMau: { ...vp.khoaMau!, mau: '#00ff00' } })}>Xanh lá</button>
                <button className="nut trong nho" onClick={() => s({ khoaMau: { ...vp.khoaMau!, mau: '#0047bb' } })}>Xanh dương</button>
              </div>
              <Truot nhan="Độ gần màu" gt={vp.khoaMau.nguong} min={0.01} max={0.5} buoc={0.01} hs={100} doi={(v, k) => s({ khoaMau: { ...vp.khoaMau!, nguong: v } }, k)} khoa={`vpn-${vp.id}`} />
              <Truot nhan="Mềm viền" gt={vp.khoaMau.mem} min={0} max={0.5} buoc={0.01} hs={100} doi={(v, k) => s({ khoaMau: { ...vp.khoaMau!, mem: v } }, k)} khoa={`vpe-${vp.id}`} />
            </>
          )}
          <span className="rong hang" style={{ gap: 6 }}>
            <button className="nut nho" onClick={() => s({ batDau: t })}>Dời tới đầu phát</button>
            <button className="nut trong nho" onClick={() => s({ an: !vp.an })}>{vp.an ? 'Hiện' : 'Ẩn'}</button>
            <button className="nut nguy nho" onClick={() => { thucHien({ loai: 'xoaVideoPhu', id: vp.id }); datChon(null); }}>{Icon.xoa(12)} Xoá</button>
          </span>
        </div>
        <BangMatNa duAn={duAn} doiTuong={vp.id} t={t} thucHien={thucHien} />
        <p className="goi-y" style={{ padding: '0 12px' }}>Video phủ nằm trên video chính, dưới chữ/sticker, và cùng chịu màu toàn bài. Tiếng mặc định tắt — giọng ở rãnh chính vẫn nghe.</p>
      </div>
    );
  }
  if (am) {
    const s = (thayDoi: Partial<AmPhu>, khoa: string | null = null) => thucHien({ loai: 'suaAmPhu', id: am.id, thayDoi }, khoa);
    return (
      <div>
        <div className="thuoc-tinh">
          <span className="nhan">{am.kieu === 'nhac' ? 'Nhạc nền' : 'Hiệu ứng âm'}</span><span>{am.ten}</span>
          <OTg nhan="Bắt đầu" gt={am.batDau} doi={(v) => s({ batDau: Math.max(0, v), ketThuc: Math.max(v + 0.1, am.ketThuc) })} />
          <OTg nhan="Kết thúc" gt={am.ketThuc} doi={(v) => s({ ketThuc: Math.max(am.batDau + 0.1, v) })} />
          <OTg nhan="Từ giây của bài" gt={am.a} doi={(v) => s({ a: Math.max(0, v) })} />
          <Truot nhan="Âm lượng" gt={am.amLuong} min={0} max={200} buoc={5} hs={100} donVi="%" doi={(v, k) => s({ amLuong: v }, k)} khoa={`aml-${am.id}`} />
          <Truot nhan="To dần" gt={am.moVao} min={0} max={10} buoc={0.5} donVi=" s" doi={(v, k) => s({ moVao: v }, k)} khoa={`amv-${am.id}`} />
          <Truot nhan="Nhỏ dần" gt={am.moRa} min={0} max={10} buoc={0.5} donVi=" s" doi={(v, k) => s({ moRa: v }, k)} khoa={`amr-${am.id}`} />
          <label>Lặp lại</label>
          <div className="hang"><CongTac bat={am.lapLai} doi={(b) => s({ lapLai: b })} nhan="Lặp lại" /></div>
          {am.kieu === 'nhac' && <BatNhip am={am} thucHien={thucHien} />}
          <span className="rong hang" style={{ gap: 6 }}>
            <button className="nut nho" onClick={() => s({ batDau: t, ketThuc: t + (am.ketThuc - am.batDau) })}>Dời tới đầu phát</button>
            <button className="nut trong nho" onClick={() => s({ batDau: 0, ketThuc: tong, lapLai: am.lapLai || am.thoiLuongTep < tong })}>Phủ cả video</button>
            <button className="nut nguy nho" onClick={() => { thucHien({ loai: 'xoaAmPhu', id: am.id }); datChon(null); }}>{Icon.xoa(12)} Xoá</button>
          </span>
        </div>
        <p className="goi-y" style={{ padding: '0 12px' }}>Âm lượng tính sau khi đã chuẩn hoá về −16 LUFS{am.lufs !== null ? ` (bài gốc ${am.lufs.toFixed(1)} LUFS)` : ''} — 30 % là mức nền dễ nghe dưới giọng nói.</p>
      </div>
    );
  }
  if (clip) {
    const s = (x: { a?: number; b?: number; amLuong?: number; tat?: boolean }, khoa: string | null = null) => thucHien({ loai: 'suaClip', id: clip.id, ...x }, khoa);
    return (
      <div>
        <div className="thuoc-tinh">
          <span className="nhan">Clip</span><span>{tenNguon(clip.nguon)}</span>
          <span className="nhan">Dài</span><span className="so">{tgChinhXac(daiDung(clip))}{(clip.toc ?? 1) !== 1 || coDuongCong(clip) ? ` (nguồn ${tgChinhXac(clip.b - clip.a)})` : ""}</span>
          <OTg nhan="Từ giây nguồn" gt={clip.a} doi={(v) => s({ a: Math.max(0, v) })} />
          <OTg nhan="Đến giây nguồn" gt={clip.b} doi={(v) => s({ b: Math.max(clip.a + 0.1, v) })} />
          <Truot nhan="Âm lượng clip" gt={clip.amLuong} min={0} max={200} buoc={5} hs={100} donVi="%" doi={(v, k) => s({ amLuong: v }, k)} khoa={`al-${clip.id}`} />
          <label>Tắt tiếng</label>
          <div className="hang"><CongTac bat={clip.tat} doi={(b) => s({ tat: b })} nhan="Tắt tiếng clip" /></div>
          <TiengClip clip={clip} tl={tuLieuCua(clip)} nguon={banCua(clip.nguon)} thucHien={thucHien} />
          <label>Tốc độ</label>
          <div className="hang">
            <input type="range" min={-1} max={3} step={0.01} value={Math.log2(clip.toc ?? 1)} aria-label="Tốc độ clip"
              onChange={(e) => thucHien({ loai: 'suaClip', id: clip.id, toc: Math.round(2 ** Number(e.target.value) * 100) / 100 }, `toc-${clip.id}`)}
              onDoubleClick={() => thucHien({ loai: 'suaClip', id: clip.id, toc: 1 })} />
            <output>{(clip.toc ?? 1).toFixed(2).replace('.', ',')}×</output>
          </div>
          <label>Đường cong</label>
          <select className="o-nhap" value={clip.duongCong ?? 'deu'} aria-label="Đường cong tốc độ" onChange={(e) => thucHien({ loai: 'suaClip', id: clip.id, duongCong: e.target.value as DuongCong })}>
            {(Object.keys(TEN_DUONG_CONG) as DuongCong[]).map((k) => <option key={k} value={k}>{TEN_DUONG_CONG[k]}</option>)}
          </select>
          <label>Ken Burns</label>
          <select className="o-nhap" value={clip.chuyenDong ?? ''} aria-label="Chuyển động máy quay" onChange={(e) => thucHien({ loai: 'suaClip', id: clip.id, chuyenDong: (e.target.value || null) as ChuyenDong | null })}>
            <option value="">Không</option>
            {CHUYEN_DONG.map((k) => <option key={k} value={k}>{TEN_CHUYEN_DONG[k]}</option>)}
          </select>
          <label>Chống rung</label>
          <div className="hang"><CongTac bat={!!clip.onDinh} doi={(b) => thucHien({ loai: 'suaClip', id: clip.id, onDinh: b })} nhan="Chống rung khi xuất" /></div>
          {(clip.toc ?? 1) < 1 || coDuongCong(clip) ? (
            <>
              <label>Slow-mo mượt</label>
              <div className="hang"><CongTac bat={!!clip.noiSuy} doi={(b) => thucHien({ loai: 'suaClip', id: clip.id, noiSuy: b })} nhan="Nội suy khung khi chậm" /><span className="goi-y">nội suy khung, xuất lâu hơn</span></div>
            </>
          ) : null}
          <label>Reframe</label>
          <NutReframe clip={clip} duAn={duAn} nguon={banCua(clip.nguon)} thucHien={thucHien} />
          <label>Xoá phông</label>
          <select className="o-nhap" value={clip.xoaPhong ?? ''} aria-label="Xoá phông sau người" onChange={(e) => thucHien({ loai: 'suaClip', id: clip.id, xoaPhong: (e.target.value || null) as 'mo' | null })}>
            <option value="">Giữ nền</option><option value="mo">Nền mờ</option><option value="den">Nền đen</option><option value="trang">Nền trắng</option><option value="xanh">Phông xanh</option>
          </select>
          {duAn.chuoi[0]?.id !== clip.id && (
            <>
              <label>Chuyển cảnh vào</label>
              <select className="o-nhap" value={clip.chuyen?.kieu ?? ''} aria-label="Chuyển cảnh vào clip" onChange={(e) => thucHien({ loai: 'suaClip', id: clip.id, chuyen: e.target.value ? { kieu: e.target.value, dai: clip.chuyen?.dai ?? 0.5 } : null })}>
                <option value="">Cắt thẳng</option>
                {Object.entries(CHUYEN_SAN).map(([k, v]) => <option key={k} value={k}>{v.ten}</option>)}
                {clip.chuyen && !CHUYEN_SAN[clip.chuyen.kieu] && <option value={clip.chuyen.kieu}>{clip.chuyen.kieu.replace('xfade:', 'Kho: ')}</option>}
              </select>
              {clip.chuyen && !chuyenPhuDuocGoc(giaiChuyen(clip.chuyen.kieu)?.xfade) && chuyenBiGocChe(duAn, duAn.chuoi.findIndex((c) => c.id === clip.id)) && (
                <p className="goi-y rong" role="note" data-canh-bao="chuyen-goc">
                  ⚠ Chỗ nối này đang hiện góc multicam 2–4: bản xuất chỉ phủ được “Qua đen” / “Chớp trắng” lên góc — kiểu này sẽ bị góc che, không thấy trong file xuất.
                </p>
              )}
            </>
          )}
          <span className="rong hang" style={{ gap: 6 }}>
            <button className="nut nho" onClick={() => thucHien({ loai: 'catTai', t })}>{Icon.keo(12)} Tách tại đầu phát</button>
            <button className="nut nguy nho" disabled={duAn.chuoi.length < 2} onClick={() => { thucHien({ loai: 'xoaClip', id: clip.id }); datChon(null); }}>{Icon.xoa(12)} Xoá clip</button>
          </span>
        </div>
        <BangTocDo clip={clip} duAn={duAn} t={t} thucHien={thucHien} />
        <BangMatNa duAn={duAn} doiTuong={clip.id} t={t} thucHien={thucHien} />
        <NetCuaClip clip={clip} duAn={duAn} mucId={banCua('').muc} thucHien={thucHien} />
        <p className="goi-y" style={{ padding: '0 12px' }}>Đổi “từ / đến” là cắt lại khúc dùng của nguồn — các clip sau tự dồn theo, lớp phủ giữ nguyên vị trí.</p>
      </div>
    );
  }
  if (!lop) {
    return (
      <div>
        <p className="ui04-trong ui04-chi" role="note">Chọn một clip để chỉnh — bấm khối trên timeline hoặc lớp trên khung xem.</p>
        <div className="thuoc-tinh">
          <span className="nhan">Bản dựng</span><span className="so">{dinhDangThoiLuong(tong)} / {dinhDangThoiLuong(thoiLuong)} gốc</span>
          <span className="nhan">Khung</span><span>{TEN_KHUNG[duAn.xuat.khung]} · {duAn.xuat.chatLuong}</span>
          <span className="nhan">Lớp phủ</span><span>{duAn.lop.length ? `${duAn.lop.length} lớp` : 'Chưa có'}</span>
          <span className="nhan">Clip</span><span>{duAn.chuoi.length}</span>
          <span className="nhan">Mốc</span><span>{duAn.danhDau.length || 'Không'}</span>
        </div>
        <div className="nhom-tt" style={{ borderTop: '1px solid var(--vien-nhat)' }}>
          <h3>Phím tắt</h3>
          <dl className="phim-tat" style={{ padding: '8px 12px' }}>
            {[
              ['Space', 'Phát / dừng'], ['← →', 'Lùi / tới 1 giây (⇧ 10 giây, ⌥ một khung)'], ['S  ⌘B', 'Tách clip tại đầu phát'],
              [',  .', 'Chèn / ghi đè mục chọn ở Media'], ['I  O', 'Đặt điểm vào / ra'], ['X', 'Cắt bỏ đoạn vào–ra'], ['Q  W', 'Bắt đầu / kết thúc tại đầu phát'],
              ['M', 'Đặt mốc'], ['T', 'Chèn chữ'], ['⌘D', 'Nhân bản lớp'], ['⌫', 'Xoá lớp'], ['⌘Z  ⇧⌘Z', 'Hoàn tác / làm lại'], ['⌥⌘S', 'Lưu phiên bản'],
            ].map(([k, v]) => <div key={k} style={{ display: 'contents' }}><dt><kbd>{k}</kbd></dt><dd>{v}</dd></div>)}
          </dl>
        </div>
      </div>
    );
  }

  const sua = (thayDoi: Record<string, unknown>, khoa: string | null = null) => thucHien({ loai: 'suaLop', id: lop.id, thayDoi }, khoa);
  const doi = (truong: string) => (v: number, khoa: string) => sua({ [truong]: v }, khoa);
  const dangHien = lop.batDau <= t && t < lop.ketThuc;
  const fontKho = kho ? dangKyFontKho(kho.muc) : [];

  return (
    <div className="ui04-tt" data-tab={tabTt}>
      <TabThuocTinh tab={tabTt} datTab={datTabTt} tenNoiDung={lop.loai === 'chu' ? 'Chữ' : lop.loai === 'anh' ? 'Ảnh' : lop.loai === 'hinh' ? 'Hình' : 'Nhãn'} />
      <div className="thuoc-tinh" style={{ paddingBottom: 4 }}>
        <span className="nhan">{lop.loai === 'anh' && lop.lottie ? 'Hoạt hình Lottie' : lop.loai === 'anh' && lop.moHinh ? 'Mô hình 3D' : TEN_LOAI[lop.loai]}</span>
        <div className="hang" style={{ justifyContent: 'flex-end' }}>
          <button className="nut trong nho vuong" data-goi-y={lop.an ? 'Hiện lớp' : 'Ẩn lớp'} aria-label={lop.an ? 'Hiện lớp' : 'Ẩn lớp'} onClick={() => sua({ an: !lop.an })}>{lop.an ? Icon.matTat(14) : Icon.mat(14)}</button>
          <button className="nut trong nho vuong" data-goi-y="Đưa lên trên" aria-label="Đưa lên trên" onClick={() => thucHien({ loai: 'doiThuTuLop', id: lop.id, huong: 'len' })}>{Icon.len(14)}</button>
          <button className="nut trong nho vuong" data-goi-y="Đưa xuống dưới" aria-label="Đưa xuống dưới" onClick={() => thucHien({ loai: 'doiThuTuLop', id: lop.id, huong: 'xuong' })}>{Icon.xuong(14)}</button>
          <button className="nut trong nho vuong" data-goi-y="Nhân bản (⌘D)" aria-label="Nhân bản" onClick={() => { const r = thucHien({ loai: 'nhanBanLop', id: lop.id }); if (r.idMoi) datChon(r.idMoi); }}>{Icon.sao(14)}</button>
          <button className="nut trong nho vuong nguy" data-goi-y="Xoá (⌫)" aria-label="Xoá lớp" onClick={() => { thucHien({ loai: 'xoaLop', id: lop.id }); datChon(null); }}>{Icon.xoa(14)}</button>
        </div>
      </div>

      <div data-tt-nhom="noi-dung">
      {lop.loai === 'chu' && (
        <div className="thuoc-tinh" style={{ paddingTop: 4 }}>
          <textarea
            className="o-nhap rong"
            rows={3}
            value={lop.noiDung}
            onChange={(e) => sua({ noiDung: e.target.value, ten: e.target.value.split('\n')[0].slice(0, 40) }, `nd-${lop.id}`)}
            aria-label="Nội dung chữ"
            style={{ fontFamily: `"${lop.font}"` }}
          />
          <label htmlFor="tt-font">Font</label>
          <select id="tt-font" className="o-nhap" value={lop.font} onChange={(e) => sua({ font: e.target.value })}>
            <optgroup label="Máy này">{FONT_CHU.map((f) => <option key={f} style={{ fontFamily: f }}>{f}</option>)}</optgroup>
            {fontKho.length > 0 && <optgroup label="Kho CT Studio">{fontKho.map((f) => <option key={f} style={{ fontFamily: `"${f}"` }}>{f}</option>)}</optgroup>}
          </select>
          <Truot nhan="Cỡ" gt={lop.co} min={12} max={300} doi={doi('co')} khoa={`co-${lop.id}`} />
          <label>Màu</label>
          <div className="hang">
            <input type="color" value={lop.mau} onChange={(e) => sua({ mau: e.target.value }, `mau-${lop.id}`)} aria-label="Màu chữ" />
            <div className="phan-doan">
              <button aria-pressed={lop.dam} onClick={() => sua({ dam: !lop.dam })} style={{ fontWeight: 700 }} aria-label="Đậm">B</button>
              <button aria-pressed={lop.nghieng} onClick={() => sua({ nghieng: !lop.nghieng })} style={{ fontStyle: 'italic' }} aria-label="Nghiêng">I</button>
            </div>
          </div>
          <label>Canh</label>
          <div className="phan-doan">
            {([['trai', 'Trái'], ['giua', 'Giữa'], ['phai', 'Phải']] as const).map(([k, v]) => <button key={k} aria-pressed={lop.canh === k} onClick={() => sua({ canh: k })}>{v}</button>)}
          </div>
          <label>Viền chữ</label>
          <div className="hang">
            <CongTac bat={lop.vien.bat} doi={(b) => sua({ vien: { bat: b } })} nhan="Viền chữ" />
            {lop.vien.bat && <><input type="color" value={lop.vien.mau} onChange={(e) => sua({ vien: { mau: e.target.value } }, `vm-${lop.id}`)} aria-label="Màu viền" /><input type="range" min={1} max={20} value={lop.vien.day} onChange={(e) => sua({ vien: { day: Number(e.target.value) } }, `vd-${lop.id}`)} aria-label="Độ dày viền" /></>}
          </div>
          <label>Nền chữ</label>
          <div className="hang">
            <CongTac bat={lop.nen.bat} doi={(b) => sua({ nen: { bat: b } })} nhan="Nền chữ" />
            {lop.nen.bat && <><input type="color" value={lop.nen.mau} onChange={(e) => sua({ nen: { mau: e.target.value } }, `nm-${lop.id}`)} aria-label="Màu nền" /><input type="range" min={0} max={100} value={Math.round(lop.nen.doMo * 100)} onChange={(e) => sua({ nen: { doMo: Number(e.target.value) / 100 } }, `nd2-${lop.id}`)} aria-label="Độ đục nền" /></>}
          </div>
          <label>Đổ bóng</label>
          <div className="hang"><CongTac bat={lop.bong} doi={(b) => sua({ bong: b })} nhan="Đổ bóng" /></div>
        </div>
      )}

      {lop.loai === 'anh' && (
        <div className="thuoc-tinh" style={{ paddingTop: 4 }}>
          <Truot nhan="Kích thước" gt={lop.rong} min={2} max={100} hs={100} donVi="%" doi={doi('rong')} khoa={`r-${lop.id}`} />
          {!lop.moHinh && <Truot nhan="Bo góc" gt={lop.bo} min={0} max={200} doi={doi('bo')} khoa={`bo-${lop.id}`} />}
          <label>Vị trí nhanh</label>
          <div className="phan-doan">
            {([['↖', 0.12, 0.12], ['↗', 0.88, 0.12], ['↙', 0.12, 0.88], ['↘', 0.88, 0.88], ['•', 0.5, 0.5]] as const).map(([k, x, y]) => (
              <button key={k} onClick={() => sua({ x: x + (x < 0.5 ? -0.12 + lop.rong / 2 + 0.02 : 0.12 - lop.rong / 2 - 0.02), y })} aria-label={`Đặt ${k}`}>{k}</button>
            ))}
          </div>
        </div>
      )}

      {lop.loai === 'hinh' && (
        <div className="thuoc-tinh" style={{ paddingTop: 4 }}>
          <label>Kiểu</label>
          <select className="o-nhap" value={lop.kieu} onChange={(e) => sua({ kieu: e.target.value as KieuHinh })} aria-label="Kiểu hình">
            {KIEU_HINH.map((k) => <option key={k} value={k}>{TEN_KIEU_HINH[k]}</option>)}
          </select>
          <Truot nhan="Rộng" gt={lop.rong} min={1} max={100} hs={100} donVi="%" doi={doi('rong')} khoa={`r-${lop.id}`} />
          {lop.kieu !== 'gach' && <Truot nhan="Cao" gt={lop.cao} min={1} max={100} hs={100} donVi="%" doi={doi('cao')} khoa={`c-${lop.id}`} />}
          {(lop.kieu === 'chu-nhat' || lop.kieu === 'tron' || lop.kieu === 'gach' || lop.kieu === 'mui-ten') && (
            <><label>Màu</label><div className="hang"><input type="color" value={lop.mau} onChange={(e) => sua({ mau: e.target.value }, `m-${lop.id}`)} aria-label="Màu tô" /></div></>
          )}
          {(lop.kieu === 'chu-nhat' || lop.kieu === 'tron') && <Truot nhan="Độ đục nền" gt={lop.doMoNen} min={0} max={100} hs={100} donVi="%" doi={doi('doMoNen')} khoa={`dn-${lop.id}`} />}
          {(lop.kieu === 'khung' || lop.kieu === 'chu-nhat' || lop.kieu === 'tron') && (
            <><label>Màu viền</label><div className="hang"><input type="color" value={lop.mauVien} onChange={(e) => sua({ mauVien: e.target.value }, `mv-${lop.id}`)} aria-label="Màu viền" /></div></>
          )}
          <Truot nhan={lop.kieu === 'gach' || lop.kieu === 'mui-ten' ? 'Độ dày' : 'Viền dày'} gt={lop.day} min={0} max={60} doi={doi('day')} khoa={`d-${lop.id}`} />
          {(lop.kieu === 'khung' || lop.kieu === 'chu-nhat') && <Truot nhan="Bo góc" gt={lop.bo} min={0} max={200} doi={doi('bo')} khoa={`bo-${lop.id}`} />}
        </div>
      )}

      {lop.loai === 'nhan' && (
        <div className="thuoc-tinh" style={{ paddingTop: 4 }}>
          <label>Ký tự</label>
          <input className="o-nhap" value={lop.kyTu} maxLength={8} onChange={(e) => sua({ kyTu: e.target.value || '⭐' }, `k-${lop.id}`)} aria-label="Ký tự nhãn" />
          <Truot nhan="Cỡ" gt={lop.co} min={20} max={600} doi={doi('co')} khoa={`co-${lop.id}`} />
        </div>
      )}

      </div>

      <div className="nhom-tt" data-tt-nhom="bien-doi" style={{ borderTop: '1px solid var(--vien-nhat)' }}>
        <h3>Vị trí và thời gian</h3>
        <div className="thuoc-tinh">
          <Truot nhan="Ngang" gt={lop.x} min={-20} max={120} hs={100} donVi="%" doi={doi('x')} khoa={`x-${lop.id}`} phu={<NutKhoa lop={lop} truong="x" ten="vị trí ngang" t={t} thucHien={thucHien} />} />
          <Truot nhan="Dọc" gt={lop.y} min={-20} max={120} hs={100} donVi="%" doi={doi('y')} khoa={`y-${lop.id}`} phu={<NutKhoa lop={lop} truong="y" ten="vị trí dọc" t={t} thucHien={thucHien} />} />
          <Truot nhan="Xoay" gt={lop.xoay} min={-180} max={180} donVi="°" doi={doi('xoay')} khoa={`xo-${lop.id}`} phu={<NutKhoa lop={lop} truong="xoay" ten="xoay" t={t} thucHien={thucHien} />} />
          <Truot nhan="Độ đục" gt={lop.doMo} min={0} max={100} hs={100} donVi="%" doi={doi('doMo')} khoa={`dm-${lop.id}`} phu={<NutKhoa lop={lop} truong="doMo" ten="độ đục" t={t} thucHien={thucHien} />} />
          <OTg nhan="Hiện từ" gt={lop.batDau} doi={(v) => sua({ batDau: Math.max(0, v), ketThuc: Math.max(v + 0.1, lop.ketThuc) })} />
          <OTg nhan="Đến" gt={lop.ketThuc} doi={(v) => sua({ ketThuc: Math.max(lop.batDau + 0.1, v) })} />
          <span className="rong hang" style={{ gap: 6 }}>
            <button className="nut nho" onClick={() => sua({ batDau: t, ketThuc: Math.max(t + 0.1, lop.ketThuc) })}>Bắt đầu ở đầu phát</button>
            <button className="nut nho" onClick={() => sua({ ketThuc: Math.max(lop.batDau + 0.1, t) })}>Kết thúc ở đầu phát</button>
          </span>
          <span className="rong hang" style={{ gap: 6 }}>
            <button className="nut trong nho" onClick={() => sua({ batDau: 0, ketThuc: tong || lop.ketThuc })}>Hiện suốt video</button>
            {!dangHien && <span className="goi-y">Lớp không hiện ở {tgChinhXac(t)}.</span>}
          </span>
        </div>
      </div>
      <div data-tt-nhom="hoat-hinh">
      <ThuocTinhHinh lop={lop} t={t} thucHien={thucHien} />
      <ThuocTinhMotion lop={lop} mucId={banCua('').muc} thucHien={thucHien} />
      <ChuyenDongLop duAn={duAn} lop={lop} t={t} thucHien={thucHien} mucId={banCua('').muc} />
      <BamTheoLop lop={lop} duAn={duAn} mucId={banCua('').muc} thucHien={thucHien} />
      </div>
      <p className="goi-y" style={{ padding: '0 12px' }}>Khung ra tỉ lệ {khung.toFixed(2)} — vị trí tính theo khung ra, nên đổi 16:9 ↔ 9:16 lớp vẫn ở đúng chỗ tương đối.</p>
    </div>
  );
}
