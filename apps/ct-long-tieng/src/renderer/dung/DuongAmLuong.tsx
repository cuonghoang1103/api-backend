/**
 * J5 — đường ÂM LƯỢNG kiểu rubber-band vẽ trên một khối ở timeline (clip rãnh chính ở rãnh tiếng, nhạc nền, hiệu ứng).
 * Khối đang CHỌN: bấm lên đường ⇒ thêm điểm (kéo luôn được), kéo điểm ⇒ đổi mốc / mức (dọc: 0,5 dB mỗi px), bấm đúp hoặc ⌥-bấm điểm ⇒ xoá.
 * Khối không chọn: chỉ vẽ đường (nếu có điểm), không bắt chuột — kéo khối như cũ. Mỗi lần kéo là MỘT bước ⌘Z.
 * Điểm = [giây kể từ đầu khối, dB]; xem trước và bản xuất cùng dùng `shared/mixer.ts` (nội suy tuyến tính theo dB).
 * K5: nhạc có đường ducking tự động (`kfTu` = AmPhu.kfTuDong) ⇒ vẽ thêm ĐƯỜNG HIỆU LỰC (tay + tự động, đúng thứ nghe được) nét đứt
 * mờ + tô nhạt phần ducking lấy đi bên dưới đường tay. Chỉ để xem — không bắt chuột; kéo / thêm điểm vẫn chỉ trên đường tay.
 */
import { useRef, useState } from 'react';
import { congKf, datDiemKf, dbTaiKf, KF_DB_MIN, type DiemAm } from '../../shared/mixer';
import type { ThucHien } from './TrinhDung';

/** Thang dọc: mép trên +6 dB, mép dưới −30 dB; kéo chạm đáy = −60 dB (coi như tắt). */
const DB_TREN = 6;
const DB_DUOI = -30;
const LE = 3;

const soDb = (d: number) => `${d > 0 ? '+' : ''}${(Math.round(d * 10) / 10).toFixed(1).replace('.', ',').replace('-', '−')} dB`;

export function DuongAmLuong({ id, kf, kfTu, dai, chon, thucHien }: { id: string; kf: DiemAm[] | undefined; kfTu?: DiemAm[]; dai: number; chon: boolean; thucHien: ThucHien }) {
  const svg = useRef<SVGSVGElement>(null);
  const [kich, datKich] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [keo, datKeo] = useState<{ t: number; db: number } | null>(null);
  const phien = useRef(0);
  const do_ = () => { const r = svg.current?.getBoundingClientRect(); if (r && (Math.abs(r.width - kich.w) > 0.5 || Math.abs(r.height - kich.h) > 0.5)) datKich({ w: r.width, h: r.height }); };
  if (!kf?.length && !kfTu?.length && !chon) return null;

  const { w, h } = kich;
  const yCua = (db: number) => (db <= DB_DUOI ? h - 1 : LE + ((DB_TREN - Math.min(DB_TREN, db)) / (DB_TREN - DB_DUOI)) * Math.max(1, h - 2 * LE - 1));
  const xCua = (t: number) => (dai > 0 ? (t / dai) * w : 0);
  const tuChuot = (e: { clientX: number; clientY: number }): { t: number; db: number } => {
    const r = svg.current!.getBoundingClientRect();
    const t = Math.max(0, Math.min(dai, ((e.clientX - r.left) / Math.max(1, r.width)) * dai));
    const y = e.clientY - r.top;
    const db = y >= r.height - 2 ? KF_DB_MIN : DB_TREN - ((y - LE) / Math.max(1, r.height - 2 * LE - 1)) * (DB_TREN - DB_DUOI);
    return { t: Math.round(t * 100) / 100, db: Math.round(Math.max(KF_DB_MIN, Math.min(DB_TREN, db)) * 2) / 2 };
  };
  const ghi = (ds: DiemAm[] | null) => thucHien({ loai: 'datKeyframeAm', id, diem: ds && ds.length ? ds : null }, `kf-am-${id}-${phien.current}`);

  /** Kéo điểm đang ở mốc `t0` (điểm mới thì vừa được thêm): trong lúc kéo thay điểm đó bằng vị trí chuột, không vượt qua điểm kề. */
  const batDauKeo = (e: React.PointerEvent, goc: DiemAm[], t0: number) => {
    e.stopPropagation();
    e.preventDefault();
    phien.current += 1;
    const con = goc.filter((p) => Math.abs(p[0] - t0) > 1e-6);
    const truoc = Math.max(0, ...con.filter((p) => p[0] < t0).map((p) => p[0] + 0.02));
    const sau = Math.min(dai, ...con.filter((p) => p[0] > t0).map((p) => p[0] - 0.02));
    // Nhích dưới 3 px chưa tính là kéo: bấm thêm điểm / bấm vào điểm không làm nó nhảy theo vị trí chuột.
    const x0 = e.clientX; const y0 = e.clientY; let daKeo = false;
    const db0 = dbTaiKf(goc, t0);
    const di = (ev: PointerEvent) => {
      if (!daKeo && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 3) return;
      daKeo = true;
      // Mức đổi TƯƠNG ĐỐI theo quãng kéo dọc, tối đa 0,5 dB mỗi px: rãnh tiếng chỉ cao ~20 px, bám tuyệt đối theo chuột thì 1 px = 3 dB.
      const buocDb = Math.min(0.5, (DB_TREN - DB_DUOI) / Math.max(1, kich.h - 2 * LE - 1));
      const db = Math.round(Math.max(KF_DB_MIN, Math.min(DB_TREN, db0 + (y0 - ev.clientY) * buocDb)) * 2) / 2;
      const t = Math.max(truoc, Math.min(sau, tuChuot(ev).t));
      datKeo({ t, db });
      ghi(datDiemKf(con, t, db));
    };
    const tha = () => { window.removeEventListener('pointermove', di); window.removeEventListener('pointerup', tha); datKeo(null); };
    window.addEventListener('pointermove', di);
    window.addEventListener('pointerup', tha);
  };
  const themDiem = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    // Điểm mới nằm ĐÚNG trên đường đang có (bấm không làm đổi âm lượng); muốn đổi mức thì kéo tiếp.
    const goc = kf?.length ? kf : [];
    const c = { t: tuChuot(e).t, db: Math.round(dbTaiKf(goc, tuChuot(e).t) * 2) / 2 };
    const moi = datDiemKf(goc, c.t, c.db);
    phien.current += 1;
    ghi(moi);
    batDauKeo(e, moi, c.t);
  };
  const xoaDiem = (e: React.SyntheticEvent, t: number) => {
    e.stopPropagation();
    e.preventDefault();
    phien.current += 1;
    ghi((kf ?? []).filter((p) => Math.abs(p[0] - t) > 1e-6));
  };

  const ds = kf ?? [];
  const diem = ds.length ? [[0, dbTaiKf(ds, 0)] as DiemAm, ...ds, [dai, dbTaiKf(ds, dai)] as DiemAm] : [[0, 0] as DiemAm, [dai, 0] as DiemAm];
  const duong = diem.map((p, i) => `${i ? 'L' : 'M'}${xCua(p[0]).toFixed(1)} ${yCua(p[1]).toFixed(1)}`).join(' ');
  // Đường hiệu lực = tay + tự động (cộng dB), lấy mẫu ở mọi mốc của cả hai đường (tổng hai đường gấp khúc là gấp khúc ⇒ đúng tuyệt đối).
  const hl = kfTu?.length ? congKf(ds, kfTu) ?? [] : [];
  const mocHl = hl.length ? [...new Set([0, dai, ...ds.map((p) => p[0]), ...hl.map((p) => p[0])].filter((x) => x >= 0 && x <= dai))].sort((a, b) => a - b) : [];
  const xy = (t: number, db: number) => `${xCua(t).toFixed(1)} ${yCua(db).toFixed(1)}`;
  const duongHl = mocHl.map((t, i) => `${i ? 'L' : 'M'}${xy(t, dbTaiKf(hl, t))}`).join(' ');
  const vungHl = mocHl.length ? `${duongHl} ${[...mocHl].reverse().map((t) => `L${xy(t, ds.length ? dbTaiKf(ds, t) : 0)}`).join(' ')} Z` : '';
  return (
    <svg
      ref={(el) => { (svg as React.MutableRefObject<SVGSVGElement | null>).current = el; if (el) do_(); }}
      className="duong-am-luong" data-kf-am={id} data-kf-so={ds.length}
      style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', zIndex: 2, overflow: 'visible', opacity: 1, pointerEvents: 'none' }}
    >
      {w > 0 && (
        <>
          {duongHl && (
            <g className="duong-am-hieu-luc" data-kf-tu-dong={kfTu?.length ?? 0}>
              <path d={vungHl} fill="currentColor" fillOpacity={0.12} stroke="none" />
              <path d={duongHl} fill="none" stroke="currentColor" strokeWidth={1} strokeOpacity={0.55} strokeDasharray="1.5 2.5" strokeLinecap="round" />
            </g>
          )}
          {(ds.length > 0 || chon) && <path d={duong} fill="none" stroke="currentColor" strokeWidth={ds.length ? 1.5 : 1} strokeOpacity={ds.length ? 0.95 : 0.45} strokeDasharray={ds.length ? undefined : '3 3'} />}
          {chon && <path d={duong} fill="none" stroke="transparent" strokeWidth={9} style={{ pointerEvents: 'stroke', cursor: 'copy' }} onPointerDown={themDiem}><title>Bấm để thêm điểm âm lượng · kéo điểm để chỉnh · bấm đúp điểm để xoá</title></path>}
          {ds.map((p) => (
            <circle
              key={p[0]} cx={xCua(p[0])} cy={yCua(p[1])} r={chon ? 3.5 : 2} fill="currentColor" stroke="var(--nen-sau)" strokeWidth={1}
              style={chon ? { pointerEvents: 'all', cursor: 'grab' } : undefined}
              onPointerDown={chon ? (e) => { if (e.altKey || e.button === 2) xoaDiem(e, p[0]); else if (e.button === 0) batDauKeo(e, ds, p[0]); } : undefined}
              onDoubleClick={chon ? (e) => xoaDiem(e, p[0]) : undefined}
              onContextMenu={chon ? (e) => xoaDiem(e, p[0]) : undefined}
            ><title>{soDb(p[1])} tại {p[0].toFixed(2).replace('.', ',')} s</title></circle>
          ))}
          {keo && <text x={Math.min(Math.max(2, xCua(keo.t) + 6), Math.max(2, w - 54))} y={Math.max(9, Math.min(h - 2, yCua(keo.db) - 4))} fontSize={10} fill="currentColor" style={{ fontVariantNumeric: 'tabular-nums' }}>{soDb(keo.db)}</text>}
        </>
      )}
    </svg>
  );
}
