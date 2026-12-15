/**
 * Bảng công cụ hình: Chuyển cảnh · Bộ lọc (LUT kho) · Điều chỉnh (màu + hạt + tối viền + lớp phủ kho) · Hiệu ứng nhịp.
 * Mọi thay đổi là LỆNH (hoàn tác được, trợ lý AI gọi được). Xem trước gần đúng bằng CSS; LUT xem bằng "Khung màu thật".
 */
import { MauNangCao } from './MauNangCao';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Icon } from '../Hinh';
import { batDauClip } from '../../shared/chuoi';
import type { DuAn } from '../../shared/duAn';
import { CHUYEN_SAN, type CheDoHoaTron, type MauToanBai } from '../../shared/hieuUng';
import { useKho, urlKho } from './KhoLuoi';
import { veChuyenGLPhien } from './glChuyen';
import { timKho } from '../../shared/kho';
import type { ThucHien } from './TrinhDung';

export function Truot({ nhan, gt, min, max, buoc = 0.05, doi, hs = 100, donVi = '' }: { nhan: string; gt: number; min: number; max: number; buoc?: number; doi: (v: number) => void; hs?: number; donVi?: string }) {
  return (
    <>
      <label>{nhan}</label>
      <div className="hang">
        <input type="range" min={min} max={max} step={buoc} value={gt} onChange={(e) => doi(Number(e.target.value))} aria-label={nhan} onDoubleClick={() => doi(0)} />
        <output>{Math.round(gt * hs)}{donVi}</output>
      </div>
    </>
  );
}

/** Chỗ nối đang nhắm: clip đang chọn (không phải clip đầu), nếu không thì chỗ nối gần đầu phát nhất. */
function choNoi(d: DuAn, t: number, chon: string | null): number {
  const i = d.chuoi.findIndex((c) => c.id === chon);
  if (i > 0) return i;
  const dau = batDauClip(d.chuoi);
  let tot = -1;
  for (let k = 1; k < dau.length; k += 1) if (tot < 0 || Math.abs(dau[k] - t) < Math.abs(dau[tot] - t)) tot = k;
  return tot;
}

/**
 * Xem chuyển cảnh THẬT: chạy đúng đường của bản xuất (main lấy khung hai bên chỗ nối bằng ffmpeg, WebGL vẽ shader)
 * rồi phát vòng các khung vừa vẽ — cái thấy ở đây là cái sẽ có trong bản xuất.
 */
function XemGLThat({ mucId, duAn, i }: { mucId: string; duAn: DuAn; i: number }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [tt, datTt] = useState<string | null>(null);
  const [khung, datKhung] = useState<ImageBitmap[] | null>(null);
  useEffect(() => { datKhung(null); datTt(null); }, [duAn.chuoi, i]);
  useEffect(() => {
    if (!khung?.length) return undefined;
    let k = 0;
    const h = window.setInterval(() => {
      const c = cv.current?.getContext('2d');
      const f = khung[Math.min(k, khung.length - 1)];
      if (c && f) { cv.current!.width = f.width; cv.current!.height = f.height; c.drawImage(f, 0, 0); }
      k = (k + 1) % (khung.length + 12); // dừng ~0,4 s ở khung cuối rồi lặp
    }, 1000 / 30);
    return () => window.clearInterval(h);
  }, [khung]);
  const xem = async () => {
    datTt('Đang lấy khung hai bên chỗ nối…');
    // Phiên xuất tạm chỉ chứa đúng hai clip quanh chỗ nối ⇒ nhanh, và không đụng bản xuất nào.
    const hai = { ...duAn, chuoi: [duAn.chuoi[i - 1], duAn.chuoi[i]], lop: [], amPhu: [] };
    const mo = await window.ctlt.xuatMo(mucId, { duAn: hai, soKhung: 0 });
    if (!mo.ok || !mo.phien) { datTt(mo.loi ?? 'Không mở được phiên.'); return; }
    try {
      const r = await veChuyenGLPhien(mo.phien, (da, n) => datTt(`Đang vẽ ${da}/${n}…`), true);
      datKhung(r[0]?.khung ?? []);
      datTt(r[0] ? null : 'Chỗ nối này không có chuyển cảnh GL.');
    } catch (e) {
      datTt((e as Error).message);
    } finally {
      await window.ctlt.xuatHuy(mo.phien);
    }
  };
  return (
    <div className="xem-gl">
      <button className="nut nho" onClick={() => void xem()} disabled={!!tt && tt.startsWith('Đang')}>▶ Xem chuyển cảnh thật</button>
      {tt && <span className="goi-y">{tt}</span>}
      {khung && khung.length > 0 && <canvas ref={cv} aria-label="Chuyển cảnh đã vẽ" />}
    </div>
  );
}

export function TabChuyenCanh({ duAn, t, chon, thucHien, baoToast, mucId }: { duAn: DuAn; t: number; chon: string | null; thucHien: ThucHien; baoToast: (m: string) => void; mucId: string }) {
  const { kho } = useKho();
  const [dai, datDai] = useState(0.5);
  const [timGL, datTimGL] = useState('');
  const [nhieuGL, datNhieuGL] = useState(false);
  const i = choNoi(duAn, t, chon);
  const hien = i > 0 ? duAn.chuoi[i].chuyen?.kieu ?? null : null;
  const dat = (kieu: string | null) => {
    if (i <= 0) { baoToast('Cần ít nhất hai clip — tách clip (S) hoặc chèn thêm ở tab Media.'); return; }
    thucHien({ loai: 'suaClip', id: duAn.chuoi[i].id, chuyen: kieu ? { kieu, dai } : null });
  };
  const xfade = (kho?.muc ?? []).filter((m) => m.loai === 'chuyen-canh' && m.ffmpeg?.transition);
  const tatCaGL = useMemo(() => (kho?.muc ?? []).filter((m) => m.loai === 'chuyen-canh' && m.nhom === 'gl-transitions' && m.duongDan && /\.glsl$/.test(m.duongDan)), [kho]);
  const glLoc = useMemo(() => (timGL.trim() ? timKho(tatCaGL, timGL) : tatCaGL), [tatCaGL, timGL]);
  const tenGL = (duongDan: string) => duongDan.split('/').pop()!.replace(/\.glsl$/, '');
  return (
    <>
      <h3>Chuyển cảnh</h3>
      <span className="goi-y">{i > 0 ? `Đang đặt cho chỗ nối ${i} (trước clip ${i + 1}) — chọn clip trên timeline để đổi chỗ nối.` : 'Chưa có chỗ nối nào.'} Chuyển cảnh lấy thêm khung hai bên chỗ nối nên bản dựng không bị ngắn đi.</span>
      <div className="thuoc-tinh" style={{ padding: 0 }}>
        <label>Độ dài</label>
        <div className="hang"><input type="range" min={0.1} max={2} step={0.05} value={dai} onChange={(e) => datDai(Number(e.target.value))} aria-label="Độ dài chuyển cảnh" /><output>{dai.toFixed(2).replace('.', ',')} s</output></div>
      </div>
      <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
        <button className="nut nho" onClick={() => dat(null)} aria-pressed={!hien}>Cắt thẳng</button>
        <button className="nut trong nho" disabled={duAn.chuoi.length < 2 || !hien} onClick={() => thucHien({ loai: 'chuyenCanhTatCa', kieu: hien, dai })}>Áp cho mọi chỗ nối</button>
        <button className="nut trong nho" disabled={duAn.chuoi.length < 2} onClick={() => thucHien({ loai: 'chuyenCanhTatCa', kieu: null })}>Bỏ hết</button>
      </div>
      <h3 style={{ padding: '6px 0 0' }}>Kiểu dựng sẵn</h3>
      <div className="luoi-hu">
        {Object.entries(CHUYEN_SAN).map(([k, v]) => (
          <button key={k} className="o-hu" aria-pressed={hien === k} onClick={() => dat(k)} title={v.ten}>
            <span className="o-hu-anh">{hinhChuyen(k)}</span>
            <span>{v.ten}</span>
          </button>
        ))}
      </div>
      {hien?.startsWith('gl:') && i > 0 && <XemGLThat mucId={mucId} duAn={duAn} i={i} />}
      {tatCaGL.length > 0 && (
        <>
          <h3 style={{ padding: '6px 0 0' }}>Chuyển cảnh GL ({tatCaGL.length}) — vẽ bằng GPU, có trong bản xuất</h3>
          <input className="o-nhap" placeholder="Tìm: zoom, 3d, glitch, gấp…" value={timGL} onChange={(e) => datTimGL(e.target.value)} aria-label="Tìm chuyển cảnh GL" />
          <div className="luoi-hu">
            {(nhieuGL ? glLoc : glLoc.slice(0, 24)).map((m) => {
              const k = `gl:${tenGL(m.duongDan!)}`;
              const anh = m.xemTruoc?.dong ?? m.xemTruoc?.anh;
              return (
                <button key={m.id} className="o-hu" aria-pressed={hien === k} onClick={() => dat(k)} title={m.tenVi}>
                  {anh ? <img src={urlKho(anh)} alt="" loading="lazy" /> : <span className="o-hu-anh">{Icon.chuyenCanh(18)}</span>}
                  <span>{m.tenVi.replace(/\s*\(.*\)$/, '')}</span>
                </button>
              );
            })}
          </div>
          {glLoc.length > 24 && <button className="nut trong nho" onClick={() => datNhieuGL((x) => !x)}>{nhieuGL ? 'Thu gọn' : `Xem cả ${glLoc.length} kiểu`}</button>}
        </>
      )}
      {xfade.length > 0 && <h3 style={{ padding: '6px 0 0' }}>Kho chuyển cảnh ({xfade.length})</h3>}
      <div className="luoi-hu">
        {xfade.map((m) => {
          const k = `xfade:${m.ffmpeg!.transition}`;
          const anh = m.xemTruoc?.dong ?? m.xemTruoc?.anh;
          return (
            <button key={m.id} className="o-hu" aria-pressed={hien === k} onClick={() => dat(k)} title={m.tenVi}>
              {anh ? <img src={urlKho(anh)} alt="" loading="lazy" /> : <span className="o-hu-anh">◐</span>}
              <span>{m.tenVi}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

export function TabBoLoc({ duAn, thucHien, xemMauThat, xemThu }: { duAn: DuAn; thucHien: ThucHien; xemMauThat: () => Promise<void>; xemThu?: (d: DuAn) => Promise<string | null> }) {
  const { kho } = useKho();
  const m = duAn.mau;
  const lut = (kho?.muc ?? []).filter((x) => x.loai === 'mau' && x.duongDan);
  const nhom = [...new Set(lut.map((x) => x.nhom))];
  const [dang, datDang] = useState(false);
  // Ảnh mẫu từng LUT dựng trên CHÍNH khung đang xem (ffmpeg, khớp bản xuất) — dựng lần lượt, lấp dần.
  const [mauThat, datMauThat] = useState<Record<string, string>>({});
  const [dangMau, datDangMau] = useState(false);
  const dungMauThat = async () => {
    if (!xemThu) return;
    datDangMau(true);
    for (const x of lut) {
      const u = await xemThu({ ...duAn, mau: { ...duAn.mau, lut: x.duongDan, lutTen: x.tenVi, lutManh: 1 } });
      if (u) datMauThat((o) => ({ ...o, [x.id]: u }));
    }
    datDangMau(false);
  };
  return (
    <>
      <h3>Bộ lọc màu (LUT)</h3>
      <div className="thuoc-tinh" style={{ padding: 0 }}>
        <Truot nhan="Độ mạnh" gt={m.lutManh} min={0} max={1} doi={(v) => thucHien({ loai: 'datMau', thayDoi: { lutManh: v } }, 'lut-manh')} donVi="%" />
      </div>
      <div style={{ display: 'grid', gap: 4 }}>
        <button className="nut nho" style={{ justifySelf: 'start' }} disabled={dang} onClick={async () => { datDang(true); await xemMauThat(); datDang(false); }}>{dang ? 'Đang dựng khung…' : 'Xem khung màu thật'}</button>
        <span className="goi-y">LUT chỉ thấy đúng ở khung này và ở bản xuất.</span>
        {xemThu && <button className="nut trong nho" style={{ justifySelf: 'start' }} disabled={dangMau || !lut.length} onClick={() => void dungMauThat()}>{dangMau ? `Đang dựng ảnh mẫu… ${Object.keys(mauThat).length}/${lut.length}` : 'Ảnh mẫu trên video của mình'}</button>}
      </div>
      <div className="luoi-hu">
        <button className="o-hu" aria-pressed={!m.lut} onClick={() => thucHien({ loai: 'datMau', thayDoi: { lut: null, lutTen: '' } })}><span className="o-hu-anh">{Icon.huy(18)}</span><span>Không lọc</span></button>
      </div>
      {nhom.map((n) => (
        <div key={n} style={{ display: 'grid', gap: 6 }}>
          <small className="goi-y">{n}</small>
          <div className="luoi-hu">
            {lut.filter((x) => x.nhom === n).map((x) => (
              <button key={x.id} className="o-hu" aria-pressed={m.lut === x.duongDan} onClick={() => thucHien({ loai: 'datMau', thayDoi: { lut: x.duongDan, lutTen: x.tenVi } })} title={x.tenVi}>
                {mauThat[x.id] ? <img src={mauThat[x.id]} alt="" /> : x.xemTruoc?.canh ? <img src={urlKho(x.xemTruoc.canh)} alt="" loading="lazy" /> : <span className="o-hu-anh">{Icon.anh(18)}</span>}
                <span>{x.tenVi}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
      {!lut.length && <span className="goi-y">Chưa thấy bộ màu nào trong kho CT Studio (~/Documents/ct-studio-kho/mau).</span>}
    </>
  );
}

const MAU_NHANH: Array<{ ten: string; m: Partial<MauToanBai> }> = [
  { ten: 'Phim ấm', m: { nhietDo: 0.45, tuongPhan: 0.15, baoHoa: -0.1, hat: 0.35, toiVien: 0.45 } },
  { ten: 'Lạnh điện ảnh', m: { nhietDo: -0.4, tuongPhan: 0.2, baoHoa: -0.15, hat: 0.2, toiVien: 0.35 } },
  { ten: 'Rực rỡ', m: { baoHoa: 0.35, tuongPhan: 0.15, sang: 0.05, hat: 0, toiVien: 0 } },
  { ten: 'Bạc màu', m: { baoHoa: -0.45, tuongPhan: 0.25, hat: 0.25, toiVien: 0.3, nhietDo: 0.1 } },
  { ten: 'Về mặc định', m: { sang: 0, tuongPhan: 0, baoHoa: 0, nhietDo: 0, hat: 0, toiVien: 0, lopPhu: null } },
];

export function TabDieuChinh({ duAn, thucHien, xemMauThat, layKhung }: { duAn: DuAn; thucHien: ThucHien; xemMauThat: () => Promise<void>; layKhung?: () => Promise<string | null> }) {
  const { kho } = useKho();
  const m = duAn.mau;
  const dat = (x: Partial<MauToanBai>, khoa?: string) => thucHien({ loai: 'datMau', thayDoi: x }, khoa ?? null);
  const lopPhu = (kho?.muc ?? []).filter((x) => x.loai === 'lop-phu' && x.duongDan && /\.(mp4|mov|webm|png|jpe?g)$/i.test(x.duongDan));
  return (
    <>
      <h3>Điều chỉnh màu (cả video)</h3>
      <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
        {MAU_NHANH.map((x) => <button key={x.ten} className="nut trong nho" onClick={() => dat(x.m)}>{x.ten}</button>)}
      </div>
      <div className="thuoc-tinh" style={{ padding: 0 }}>
        <Truot nhan="Độ sáng" gt={m.sang} min={-1} max={1} doi={(v) => dat({ sang: v }, 'mau-sang')} />
        <Truot nhan="Tương phản" gt={m.tuongPhan} min={-1} max={1} doi={(v) => dat({ tuongPhan: v }, 'mau-tp')} />
        <Truot nhan="Bão hoà" gt={m.baoHoa} min={-1} max={1} doi={(v) => dat({ baoHoa: v }, 'mau-bh')} />
        <Truot nhan="Nhiệt độ" gt={m.nhietDo} min={-1} max={1} doi={(v) => dat({ nhietDo: v }, 'mau-nd')} />
        <Truot nhan="Hạt phim" gt={m.hat} min={0} max={1} doi={(v) => dat({ hat: v }, 'mau-hat')} />
        <Truot nhan="Tối viền" gt={m.toiVien} min={0} max={1} doi={(v) => dat({ toiVien: v }, 'mau-tv')} />
      </div>
      <button className="nut nho" onClick={() => void xemMauThat()}>Xem khung màu thật</button>
      {layKhung && <MauNangCao duAn={duAn} thucHien={thucHien} layKhung={layKhung} />}
      <h3 style={{ padding: '6px 0 0' }}>Lớp phủ (hạt phim, rò sáng, VHS…)</h3>
      {m.lopPhu && (
        <div className="thuoc-tinh" style={{ padding: 0 }}>
          <label>Hoà trộn</label>
          <select className="o-nhap" value={m.lopPhu.cheDo} onChange={(e) => dat({ lopPhu: { ...m.lopPhu!, cheDo: e.target.value as CheDoHoaTron } })}>
            {(['overlay', 'softlight', 'screen', 'addition', 'multiply', 'lighten', 'darken', 'normal'] as const).map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
          <Truot nhan="Độ mờ" gt={m.lopPhu.doMo} min={0} max={1} doi={(v) => dat({ lopPhu: { ...m.lopPhu!, doMo: v } }, 'mau-lp')} donVi="%" />
        </div>
      )}
      <div className="luoi-hu">
        <button className="o-hu" aria-pressed={!m.lopPhu} onClick={() => dat({ lopPhu: null })}><span className="o-hu-anh">{Icon.huy(18)}</span><span>Không phủ</span></button>
        {lopPhu.map((x) => (
          <button key={x.id} className="o-hu" aria-pressed={m.lopPhu?.tep === x.duongDan} title={x.tenVi}
            onClick={() => dat({ lopPhu: { tep: x.duongDan!, ten: x.tenVi, cheDo: (x.cheDoHoaTron === 'normal' ? 'normal' : x.cheDoHoaTron ?? 'overlay'), doMo: x.cheDoHoaTron === 'normal' ? 1 : 0.6 } })}>
            {x.xemTruoc?.anh ? <img src={urlKho(x.xemTruoc.anh)} alt="" loading="lazy" /> : <span className="o-hu-anh">{Icon.anh(18)}</span>}
            <span>{x.tenVi}</span>
          </button>
        ))}
      </div>
    </>
  );
}

export function TabHieuUngNhip({ duAn, thucHien }: { duAn: DuAn; thucHien: ThucHien }) {
  const n = duAn.hieuUngNhip;
  const soMoc = duAn.danhDau.filter((x) => (n.theo === 'beat' ? x.loai !== 'tay' : x.loai === 'downbeat')).length;
  const dat = (x: Partial<typeof n>, khoa?: string) => thucHien({ loai: 'datHieuUngNhip', thayDoi: x }, khoa ?? null);
  return (
    <>
      <h3>Hiệu ứng trên nhịp</h3>
      <span className="goi-y">{soMoc ? `Áp trên ${soMoc} mốc ${n.theo === 'beat' ? 'nhịp' : 'phách mạnh'}.` : 'Chưa có mốc nhịp — chọn nhạc nền trên timeline › “Bắt nhịp” (hoặc Cắt › “Bắt nhịp tiếng của video”).'}</span>
      <div className="thuoc-tinh" style={{ padding: 0 }}>
        <label>Theo</label>
        <div className="phan-doan" style={{ flexDirection: 'row' }}>
          <button aria-pressed={n.theo === 'downbeat'} onClick={() => dat({ theo: 'downbeat' })}>Phách mạnh</button>
          <button aria-pressed={n.theo === 'beat'} onClick={() => dat({ theo: 'beat' })}>Mọi nhịp</button>
        </div>
        <Truot nhan="Punch zoom" gt={n.punch} min={0} max={1} doi={(v) => dat({ punch: v }, 'nh-p')} donVi="%" />
        <Truot nhan="Rung máy" gt={n.rung} min={0} max={1} doi={(v) => dat({ rung: v }, 'nh-r')} donVi="%" />
        <Truot nhan="Chớp sáng" gt={n.chop} min={0} max={1} doi={(v) => dat({ chop: v }, 'nh-c')} donVi="%" />
        <Truot nhan="Tách màu RGB" gt={n.rgb} min={0} max={1} doi={(v) => dat({ rgb: v }, 'nh-g')} donVi="%" />
      </div>
      <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
        <button className="nut trong nho" onClick={() => dat({ punch: 0.6, rung: 0, chop: 0.3, rgb: 0 })}>Vlog điện ảnh</button>
        <button className="nut trong nho" onClick={() => dat({ punch: 0.9, rung: 0.6, chop: 0.5, rgb: 0.6 })}>Sôi động</button>
        <button className="nut trong nho" onClick={() => dat({ punch: 0, rung: 0, chop: 0, rgb: 0 })}>Tắt hết</button>
      </div>
      <span className="goi-y">Tách màu RGB xem trước gần đúng; khung đúng như bản xuất: “Xem khung màu thật”.</span>
    </>
  );
}

/** Sơ đồ nhỏ cho chuyển cảnh dựng sẵn: khung A → khung B, nét đơn sắc — thay emoji 💨🔍🌀. */
function hinhChuyen(k: string) {
  const ve = (con: ReactNode) => (
    <svg width="40" height="24" viewBox="0 0 40 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {con}
    </svg>
  );
  if (k.startsWith('whip')) return ve(<><rect x="4" y="5" width="16" height="14" rx="1" /><path d="M23 9h13M25 12h11M23 15h13" /></>);
  if (k === 'zoom') return ve(<><rect x="6" y="3" width="28" height="18" rx="1" /><rect x="14" y="8" width="12" height="8" rx="1" /><path d="M6 3l8 5M34 3l-8 5M6 21l8-5M34 21l-8-5" /></>);
  if (k === 'spin') return ve(<><rect x="12" y="5" width="16" height="14" rx="1" /><path d="M8 12a12 9 0 0 1 21-7" /><path d="M29 2v3.5h-3.5" /></>);
  if (k === 'glitch') return ve(<><path d="M6 6h18M10 10h24M4 14h20M12 18h22" /></>);
  if (k === 'flash') return ve(<><rect x="4" y="5" width="14" height="14" rx="1" /><rect x="22" y="5" width="14" height="14" rx="1" fill="currentColor" /></>);
  if (k === 'den') return ve(<><rect x="4" y="5" width="14" height="14" rx="1" /><rect x="22" y="5" width="14" height="14" rx="1" fill="currentColor" opacity="0.25" /></>);
  if (k === 'blur') return ve(<><rect x="4" y="5" width="14" height="14" rx="1" /><rect x="22" y="5" width="14" height="14" rx="1" strokeDasharray="1.5 2" /></>);
  return ve(<><rect x="4" y="5" width="14" height="14" rx="1" /><path d="M20 12h4M22 10l2 2-2 2" /><rect x="26" y="5" width="10" height="14" rx="1" /></>);
}
