'use client';

/**
 * SƠ ĐỒ HỌC dùng chung (22/12/2026) cho khoá học, môn Academy và lộ trình. Dữ liệu vào: `ChangSoDo[]` (lib/soDoHoc.ts).
 *
 *   • Trục chương ở giữa, bài học bên trái, thực hành và kiểm tra bên phải, cuộn hết trên một mặt.
 *   • Mở ra là đứng ở bài đang học (đặt vị trí cuộn trước lần vẽ đầu), bài đó là thẻ lớn "Bạn đang ở đây".
 *   • Bảng chi tiết do nơi dùng truyền vào (`bang`): khung rộng ⇒ cột phải, sơ đồ thu lại nhường chỗ; khung ≤ 820 px ⇒ tấm trượt.
 *   • `tongQuan` (lộ trình dài): chặng đóng chỉ hiện tên + tiến độ, bấm mới mở bước. Khoá học luôn hiện hết trên máy tính.
 *   • Bàn phím: Tab qua mọi bài, mũi tên đi theo thứ tự học, "/" vào ô tìm, Esc đóng dần (ô tìm → bảng → sơ đồ).
 */
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Check, ChevronDown, Crosshair, Flag, GraduationCap, X, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { canHaiBen, catVua, chiaPhan, gioChu, KT, nguCua, soNhieu, timTrongSoDo, xepChang, type ChangSoDo, type OSoDo } from '@/lib/soDoHoc';
import s from './soDoHoc.module.css';

export type NguSoDo = 'vi' | 'en';
export { s as lopSoDo };

const CHU = {
  vi: {
    daHoc: 'Đã học', dangHoc: 'Đang học', chuaHoc: 'Chưa học', tuyChon: 'Tuỳ chọn', oDay: 'Bạn đang ở đây', xemTruoc: 'Xem trước',
    ve: (d: string) => `Về ${d} đang học`, batDau: 'Bắt đầu', dong: 'Đóng', nho: 'Thu nhỏ', to: 'Phóng to', ve100: 'Về 100%', vua: 'Vừa khung',
    khongCo: (q: string) => `Không có gì nhắc tới "${q}".`, canTruoc: 'cần biết trước', dungLai: 'dùng lại ở đây', chonMot: 'Chọn một', chonMotXong: 'Chọn một, đã xong',
    toiChang: 'Tới từng chương', phan: (a: number, b: number) => `phần ${a}/${b}`, moHet: 'Mở hết', gonHet: 'Gọn lại', soHoc: (n: number) => `${n}\u00a0bước học`, soLam: (n: number) => `${n}\u00a0bước thực hành, kiểm tra`, soTuy: (n: number) => `${n}\u00a0bước tuỳ chọn`, ketThuc: 'Hoàn thành', kq: (n: number) => `${n} kết quả`,
  },
  en: {
    daHoc: 'Done', dangHoc: 'In progress', chuaHoc: 'Not started', tuyChon: 'Optional', oDay: 'You are here', xemTruoc: 'Preview',
    ve: (d: string) => `Back to current ${d}`, batDau: 'Start', dong: 'Close', nho: 'Zoom out', to: 'Zoom in', ve100: 'Reset to 100%', vua: 'Fit',
    khongCo: (q: string) => `Nothing mentions "${q}".`, canTruoc: 'know first', dungLai: 'used again here', chonMot: 'Pick one', chonMotXong: 'Pick one, done',
    toiChang: 'Jump to a chapter', phan: (a: number, b: number) => `part ${a}/${b}`, moHet: 'Open all', gonHet: 'Collapse', soHoc: (n: number) => `${n} learning ${soNhieu(n, 'step')}`, soLam: (n: number) => `${n} practice and check ${soNhieu(n, 'step')}`, soTuy: (n: number) => `${n} optional`, ketThuc: 'Complete', kq: (n: number) => `${n} ${soNhieu(n, 'result')}`,
  },
};

export interface TheDang {
  phanTram: number; con: string; nut: string;
  /** Nút thứ hai; mặc định "Xem trước" (mở bảng chi tiết). */
  phu?: { nut: string; onBam: () => void };
}
export interface LoaiO { nhan: string; icon: LucideIcon }

export interface SoDoHocProps {
  ten: string;
  /** "Bài 52 trên 143, còn 24 giờ" */
  viTri?: string;
  lang: NguSoDo;
  /** Danh từ gọi một ô, theo số lượng: "bài" / "bước" / "lesson" / "steps". Hàm ổn định (khai ngoài component). */
  donVi: (n: number) => string;
  goiYTim: string;
  chang: ChangSoDo[];
  loai: Record<string, LoaiO>;
  dangId: number | null;
  the: TheDang;
  onHocTiep: () => void;
  chonId: number | null;
  onChon: (id: number | null) => void;
  truoc: readonly number[];
  sau: readonly number[];
  bang: ReactNode;
  dauTrai?: ReactNode;
  dauPhai?: ReactNode;
  /** Nút thêm ở hàng đầu (kiểu cũ, đăng nhập…). */
  themDau?: ReactNode;
  /** Ô mà nút "Bắt đầu" mở; mặc định ô đầu tiên. */
  batDauId?: number;
  /** Lộ trình: phần chặng chỉ có một loại bước thì chia hai bên cho cân. */
  dongHaiBen?: boolean;
  tongQuan?: boolean;
  /** Hộp thoại phủ kín màn hình (khoá học). Không có ⇒ nằm trong trang, chiếm trọn chiều cao dưới thanh điều hướng. */
  toanMan?: boolean;
  onDong?: () => void;
  onDoiHep?: (hep: boolean) => void;
  theTen?: 'h1' | 'h2';
}

type CoKhung = 'rong' | 'vua' | 'hep';
const coCuaRong = (w: number): CoKhung => (w <= 820 ? 'hep' : w <= 1380 ? 'vua' : 'rong');
const giamChuyenDong = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('reduce-motion');

/** Đưa một ô ra giữa: cuộn khung sơ đồ nếu khung tự cuộn, không thì cuộn trang (lộ trình trên điện thoại). */
function duaRaGiua(khung: HTMLElement | null, el: HTMLElement | null | undefined, mem: boolean) {
  if (!khung || !el) return;
  const behavior: ScrollBehavior = mem && !giamChuyenDong() ? 'smooth' : 'auto';
  const r = el.getBoundingClientRect();
  if (getComputedStyle(khung).overflowY === 'visible') {
    window.scrollTo({ top: Math.max(0, r.top + window.scrollY - Math.max(130, (window.innerHeight - r.height) / 2)), behavior });
    return;
  }
  const k = khung.getBoundingClientRect();
  khung.scrollTo({
    top: r.top - k.top + khung.scrollTop - Math.max(20, (k.height - r.height) / 2),
    left: r.left - k.left + khung.scrollLeft - (k.width - r.width) / 2,
    behavior,
  });
}

function nutNguoi(c: ChangSoDo, lang: NguSoDo, donVi: SoDoHocProps['donVi']) {
  return [`${c.xong}/${c.tong}\u00a0${donVi(c.tong)}`, gioChu(c.phut, lang)].filter(Boolean).join(', ');
}

// Đo chữ bằng canvas (nhớ kết quả) để cắt tên ở ranh giới từ. Phông về sau lần vẽ đầu ⇒ `useDoChu` cho vẽ lại đúng một lần.
// Phông lấy từ trang đang chạy (ui-v2 là Inter, ui-v3 là Be Vietnam Pro rộng hơn) — không ghi cứng tên phông ở đây.
let hoPhong = '';
const layHoPhong = () => (hoPhong ||= getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif');
let but: CanvasRenderingContext2D | null = null;
const soDo = new Map<string, number>();
const doChu = (phong: string) => (t: string) => {
  const k = `${phong}|${t}`; const cu = soDo.get(k); if (cu !== undefined) return cu;
  but ??= document.createElement('canvas').getContext('2d'); if (!but) return 0;
  but.font = `${phong} ${layHoPhong()}`; const r = but.measureText(t).width;
  if (soDo.size > 8000) soDo.clear();
  soDo.set(k, r); return r;
};
function useDoChu(): number {
  const [luot, setLuot] = useState(0);
  useEffect(() => {
    let song = true;
    hoPhong = '';
    void Promise.all(['600 15px', '700 17px', '400 13px'].map((f) => document.fonts?.load(`${f} ${layHoPhong()}`, 'ếộữ abc'))).then(() => { if (song) { soDo.clear(); setLuot(1); } }).catch(() => { /* giữ bản đo bằng phông hệ thống */ });
    return () => { song = false; };
  }, []);
  return luot;
}

interface KhoiProps {
  /** Bề rộng một ô (350 px trên máy tính, theo khung trên điện thoại) và lượt đo phông — đổi thì vẽ lại. */
  rongO: number; luotDo: number;
  c: ChangSoDo; lang: NguSoDo; donVi: SoDoHocProps['donVi']; loai: Record<string, LoaiO>; dangId: number | null; the: TheDang | null;
  /** "12:tr,15:sa,20:xem" — chuỗi để memo so sánh rẻ. */
  dau: string;
  dong: boolean; bamDuoc: boolean; tomTat: boolean;
  onChon: (id: number) => void; onHocTiep: () => void; onDaoChang: (id: number) => void;
}

const KhoiChang = memo(function KhoiChang({ rongO, luotDo, c, lang, donVi, loai, dangId, the, dau, dong, bamDuoc, tomTat, onChon, onHocTiep, onDaoChang }: KhoiProps) {
  void luotDo; // chỉ để memo vẽ lại sau khi phông về
  const t = CHU[lang];
  const xep = useMemo(() => (tomTat ? null : xepChang(c, dangId)), [c, dangId, tomTat]);
  const cao = xep?.cao ?? KT.chuongCao + 20;
  const giua = cao / 2;
  const danhDau = useMemo(() => new Map(dau.split(',').filter(Boolean).map((x) => { const [i, k] = x.split(':'); return [Number(i), k]; })), [dau]);
  const laDang = c.trangThai === 'dang';
  const rongChuong = rongO === KT.cot ? 196 : rongO - 42;
  const The = bamDuoc ? 'button' : 'div';
  const theTom = useMemo(() => {
    if (!tomTat) return [];
    const loaiGoc = (o: OSoDo) => (o.ben === 'phai') !== Boolean(o.don);
    const hoc = c.o.filter((o) => !loaiGoc(o)); const lam = c.o.filter(loaiGoc);
    const ten = (ds: OSoDo[]) => ds.slice(0, 4).map((o) => o.ten).join(', ') + (ds.length > 4 ? '…' : '');
    // Chỉ có một loại bước ⇒ thẻ thứ hai kể chặng mở đầu bằng gì, không để trống nửa hàng.
    if (!hoc.length || !lam.length) {
      const ds = hoc.length ? hoc : lam; const tuy = ds.filter((o) => o.tuyChon).length;
      return [
        { x: 0, b: (hoc.length ? t.soHoc : t.soLam)(ds.length), n: [gioChu(c.phut, lang), tuy ? t.soTuy(tuy) : ''].filter(Boolean).join(', ') || c.moTa },
        ...(ds.length > 1 ? [{ x: KT.xPhai, b: ds[0].ten, n: ten(ds.slice(1)) }] : []),
      ];
    }
    return [{ x: 0, b: t.soHoc(hoc.length), n: ten(hoc) }, { x: KT.xPhai, b: t.soLam(lam.length), n: ten(lam) }];
  }, [tomTat, c, t, lang]);
  const phanSau = Boolean(c.phan && c.phan.thu > 1);
  const mauDay = (tt: string) => (tt === 'xong' ? 'var(--x)' : tt === 'dang' ? 'var(--nut)' : 'var(--n2)');
  const day = xep?.day ?? [
    ...theTom.map((k) => ({ khoa: String(k.x), d: k.x ? `M617,${giua}H654` : `M387,${giua}H350`, trangThai: c.trangThai })),
  ];
  return (
    <section lang={nguCua(c.ten, lang)} className={cn(s.khoi, dong && s.gap)} style={{ height: cao, containIntrinsicSize: `auto ${cao}px` }} aria-label={`${c.nhan}: ${c.ten}`} data-chang={c.id} data-phan={c.phan?.thu ?? 1}>
      {/* Lớp trong chừa 10 px mỗi bên: content-visibility cắt mọi thứ vẽ ra ngoài mép chương (bóng thẻ, khung nhóm). */}
      <div className={s.trongKhoi}>
      <svg aria-hidden="true">
        {/* Trục: đã tới ⇒ nét liền, chưa tới ⇒ nét chấm */}
        {c.trangThai !== 'xong' && <path d={`M${KT.truc},${laDang ? giua : 0}V${cao}`} stroke="var(--v)" strokeWidth="4" strokeDasharray="0.1 9" strokeLinecap="round" fill="none" />}
        {c.trangThai === 'xong' && <path d={`M${KT.truc},0V${cao}`} stroke="var(--x)" strokeWidth="4" fill="none" />}
        {laDang && <path d={`M${KT.truc},0V${giua}`} stroke="var(--nut)" strokeWidth="4" fill="none" />}
        {day.map((d) => (
          <path key={d.khoa} d={d.d} fill="none" stroke={mauDay(d.trangThai)} strokeWidth={d.trangThai === 'dang' ? 3.5 : 2} strokeDasharray={d.trangThai === 'chua' ? '1 6' : undefined} strokeLinecap="round" />
        ))}
      </svg>
      <The
        {...(bamDuoc ? { type: 'button' as const, onClick: () => onDaoChang(c.id), 'aria-expanded': !dong } : {})}
        className={cn(s.chuong, c.trangThai === 'xong' && s.chuongXong, laDang && s.chuongDang, phanSau && s.phanSau)} style={{ top: giua }} title={[c.phu ? `${c.ten}: ${c.phu}` : c.ten, c.moTa === c.ten || nguCua(c.moTa, lang) ? '' : c.moTa].filter(Boolean).join('\n')} lang={nguCua(c.ten + c.phu, lang)}
      >
        <small>{c.trangThai === 'xong' && <Check size={13} strokeWidth={3} aria-hidden="true" />}{c.nhan}{c.phan ? `, ${t.phan(c.phan.thu, c.phan.tong)}` : ''}</small>
        <b>{catVua(c.ten, rongChuong, 2, doChu('700 17px'))}</b>
        {c.phu && <p>{catVua(c.phu, rongChuong, 2, doChu('400 12.5px'))}</p>}
        <em>{nutNguoi(c, lang, donVi)}</em>
        {bamDuoc && <ChevronDown size={18} aria-hidden="true" className={s.muiTen} style={dong ? undefined : { rotate: '180deg' }} />}
      </The>
      {theTom.map((k) => (
        <button key={k.x} type="button" className={s.tomTat} style={{ left: k.x, top: giua - 41 }} title={`${k.b}\n${k.n}`} lang={nguCua(k.b + k.n, lang)} onClick={() => onDaoChang(c.id)}>
          <b>{catVua(k.b, 314, 1, doChu('600 15px'))}</b><small>{catVua(k.n, 314, 2, doChu('400 12.5px'))}</small>
        </button>
      ))}
      {xep?.coAnh && c.anh && <AnhChang anh={c.anh} top={giua + KT.chuongCao / 2 + 8} />}
      {xep?.o.map(({ id, x, y, h, o }, i) => {
        const nhom = o.nhom ? xep.khung.find((k) => k.nhom === o.nhom) : undefined;
        const dauNhom = nhom && xep.o.findIndex((p) => p.o.nhom === o.nhom) === i;
        return (
          <OVaKhung key={id}>
            {dauNhom && (
              <div className={cn(s.khungNhom, nhom.xong && s.khungNhomXong)} style={{ left: nhom.x, top: nhom.y, width: nhom.w, height: nhom.h }}><span>{nhom.xong ? t.chonMotXong : t.chonMot}</span></div>
            )}
            {id === dangId && the
              ? <TheDangHoc rongO={rongO} o={o} the={the} style={{ left: x, top: y, height: h }} lang={lang} onChon={onChon} onHocTiep={onHocTiep} lop={nhom ? s.trongNhom : undefined} />
              : <OBai rongO={rongO} o={o} dau={danhDau.get(id)} style={{ left: x, top: y }} lang={lang} loai={loai[o.loai]} onChon={onChon} lop={nhom ? s.trongNhom : undefined} />}
          </OVaKhung>
        );
      })}
      </div>
    </section>
  );
});
const OVaKhung = ({ children }: { children: ReactNode }) => <>{children}</>;

function AnhChang({ anh, top }: { anh: NonNullable<ChangSoDo['anh']>; top: number }) {
  const [hong, setHong] = useState(false);
  if (hong) return null;
  return (
    <figure className={s.anhChang} style={{ top }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh R2 đã có sẵn bản 800 px, tải lười */}
      <img src={anh.url800 || anh.url} alt={anh.alt} title={anh.chuThich || undefined} width={anh.rong} height={anh.cao} loading="lazy" decoding="async" onError={() => setHong(true)} />
    </figure>
  );
}

function OBai({ rongO, o, dau, style, lang, loai, onChon, lop }: { rongO: number; o: OSoDo; dau?: string; style: CSSProperties; lang: NguSoDo; loai?: LoaiO; onChon: (id: number) => void; lop?: string }) {
  const t = CHU[lang];
  const xong = o.trangThai === 'xong';
  const Icon = xong ? Check : loai?.icon ?? Check;
  // Tên dài: bước thực hành (tên là một câu hỏi) hoặc tên không có phần phụ ⇒ cho hai dòng, phần phụ còn trong tooltip.
  const phuGoc = [o.tuyChon ? t.tuyChon : '', o.phu || (o.ben === 'phai' && !o.don ? loai?.nhan ?? '' : '')].filter(Boolean).join(' · ');
  const thoiGian = gioChu(o.phut, lang);
  const tenO = `${o.so ? `${o.so} ` : ''}${o.ten}`;
  const rongTen = rongO - 65 - (thoiGian ? doChu('400 12.5px')(thoiGian) + 11 : 10);
  const daiQua = doChu('600 15px')(tenO) > rongTen;
  const haiDong = daiQua && !o.tuyChon && (!phuGoc || (o.ben === 'phai' && !o.don));
  const phu = haiDong ? '' : phuGoc;
  return (
    <button
      type="button" data-o={o.id} data-tt={o.thuTu} title={`${o.so ? `${o.so} ` : ''}${o.tenDu}`} style={style} onClick={() => onChon(o.id)}
      aria-label={[`${o.so ?? ''} ${o.tenDu}`.trim(), loai?.nhan, thoiGian, xong ? t.daHoc : t.chuaHoc, o.tuyChon ? t.tuyChon : '', dau === 'tr' ? t.canTruoc : dau === 'sa' ? t.dungLai : ''].filter(Boolean).join(', ')}
      aria-current={dau === 'xem' ? 'true' : undefined} lang={nguCua(o.tenDu + o.phu, lang)}
      className={cn(s.bai, (o.ben === 'phai') !== Boolean(o.don) && s.phaiO, haiDong && s.haiDong, o.tuyChon && s.tuyChon, xong && s.roiO, dau === 'xem' && s.xem, dau === 'tr' && s.truoc, dau === 'sa' && s.sau, lop)}
    >
      <Icon aria-hidden="true" strokeWidth={xong ? 2.6 : 2} />
      <b>{catVua(tenO, rongTen, haiDong ? 2 : 1, doChu('600 15px'))}</b>
      {thoiGian ? <u>{thoiGian}</u> : <u />}
      {phu && <small>{catVua(phu, rongO - 65, 1, doChu('400 12.5px'))}</small>}
      {(dau === 'tr' || dau === 'sa') && <i className={s.nhan}>{dau === 'tr' ? t.canTruoc : t.dungLai}</i>}
    </button>
  );
}

function TheDangHoc({ rongO, o, the, style, lang, onChon, onHocTiep, lop }: { rongO: number; o: OSoDo; the: TheDang; style: CSSProperties; lang: NguSoDo; onChon: (id: number) => void; onHocTiep: () => void; lop?: string }) {
  const t = CHU[lang];
  return (
    <div className={cn(s.the, lop)} style={style} data-dang="1" lang={nguCua(o.tenDu + o.phu, lang)}>
      <div className={s.o}><span>{t.oDay}</span><span>{the.con}</span></div>
      <button type="button" className={cn(s.t, !o.phu && s.tHaiDong)} data-o={o.id} data-tt={o.thuTu} title={o.tenDu} aria-current="step" onClick={() => onChon(o.id)}>{catVua(`${o.so ? `${o.so} ` : ''}${o.ten}`, rongO - 42, o.phu ? 1 : 2, doChu('700 17px'))}</button>
      {o.phu && <p title={o.tenDu}>{catVua(o.phu, rongO - 42, 1, doChu('400 13px'))}</p>}
      <div className={s.vach} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={the.phanTram} aria-label={o.ten}><div style={{ width: `${the.phanTram}%` }} /></div>
      <div className={s.nh}>
        <button type="button" className={s.chinh} onClick={onHocTiep}>{the.nut}</button>
        <button type="button" className={s.vien} onClick={() => (the.phu ? the.phu.onBam() : onChon(o.id))}>{the.phu?.nut ?? t.xemTruoc}</button>
      </div>
    </div>
  );
}

export default function SoDoHoc({
  ten, viTri, lang, donVi, goiYTim, chang, loai, dangId, the, onHocTiep, chonId, onChon, truoc, sau, bang, dauTrai, dauPhai, themDau, batDauId,
  tongQuan = false, dongHaiBen = false, toanMan = false, onDong, onDoiHep, theTen: TheTen = 'h2',
}: SoDoHocProps) {
  const t = CHU[lang];
  const gocRef = useRef<HTMLDivElement>(null);
  const banRef = useRef<HTMLDivElement>(null);
  const timRef = useRef<HTMLInputElement>(null);
  const [co, setCo] = useState<CoKhung>(() => (typeof window === 'undefined' ? 'rong' : coCuaRong(window.innerWidth)));
  const hep = co === 'hep';
  const [rongGoc, setRongGoc] = useState(() => (typeof window === 'undefined' ? 390 : window.innerWidth));
  const luotDo = useDoChu();
  const [z, setZ] = useState(1);
  const [q, setQ] = useState('');
  const [kqChon, setKqChon] = useState(0);
  const [xaBai, setXaBai] = useState(false);
  const changDang = useMemo(() => chang.find((c) => c.o.some((o) => o.id === dangId))?.id ?? null, [chang, dangId]);
  // Khung hẹp và lộ trình dài: chỉ chặng đang học mở sẵn.
  const [mo, setMo] = useState<ReadonlySet<number>>(() => new Set(changDang != null ? [changDang] : []));
  const gapDuoc = tongQuan || hep;

  const tatCa = useMemo(() => chang.flatMap((c) => c.o), [chang]);
  const changCua = useMemo(() => new Map(chang.flatMap((c) => c.o.map((o) => [o.id, c.id] as const))), [chang]);
  const khoi = useMemo(
    () => chang.flatMap((c) => (tongQuan && !mo.has(c.id) ? [c] : tongQuan ? chiaPhan(c, dangId, 14) : [c])).map((c) => (dongHaiBen ? canHaiBen(c) : c)),
    [chang, tongQuan, dongHaiBen, mo, dangId],
  );

  useLayoutEffect(() => {
    const el = gocRef.current; if (!el) return;
    const do_ = () => { setCo(coCuaRong(el.clientWidth)); setRongGoc(el.clientWidth); };
    do_();
    const ro = new ResizeObserver(do_); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => { onDoiHep?.(hep); }, [hep, onDoiHep]);

  // KH-05: sơ đồ mở ⇒ ẩn nút CuongMini (globals.css). Hỏi CuongMini vẫn có trong bảng chi tiết của lộ trình.
  useEffect(() => {
    document.documentElement.classList.add('so-do-mo');
    return () => document.documentElement.classList.remove('so-do-mo');
  }, []);

  const timO = useCallback((id: number) => banRef.current?.querySelector<HTMLElement>(`[data-o="${id}"]`), []);

  // Mở ra là đứng ở bài đang học. Layout effect ⇒ đặt xong vị trí cuộn trước khi trình duyệt vẽ lần đầu.
  const daDat = useRef(false);
  useLayoutEffect(() => {
    if (daDat.current || dangId == null || co !== coCuaRong(gocRef.current?.clientWidth ?? 0)) return;
    const el = banRef.current?.querySelector<HTMLElement>('[data-dang="1"]');
    if (!el) return;
    daDat.current = true;
    duaRaGiua(banRef.current, el, false);
  }, [dangId, khoi, co]);

  // Đổi cỡ khung (mở/đóng bảng, xoay máy) hoặc chọn ô khác ⇒ ô đang chọn phải còn nằm trọn trong khung.
  const chonTruoc = useRef<number | null>(null); // null ⇒ ô mở sẵn từ đường dẫn (?buoc=) cũng được mở chặng và đưa vào tầm nhìn
  useLayoutEffect(() => {
    const vuaDoi = chonTruoc.current !== chonId; chonTruoc.current = chonId;
    if (chonId == null || !vuaDoi) return;
    const cid = changCua.get(chonId);
    if (gapDuoc && cid != null && !mo.has(cid)) { chonTruoc.current = null; setMo((p) => new Set(p).add(cid)); return; }
    const k = banRef.current; const el = timO(chonId); if (!k || !el) return;
    const r = el.getBoundingClientRect(); const b = getComputedStyle(k).overflowY === 'visible' ? { top: 130, bottom: window.innerHeight * (hep ? 0.2 : 1), left: 0, right: window.innerWidth } : k.getBoundingClientRect();
    if (r.top < b.top + 8 || r.bottom > b.bottom - 8 || r.left < b.left || r.right > b.right) duaRaGiua(k, el, true);
  }, [chonId, changCua, gapDuoc, mo, timO, hep]);

  // Nút "Về bài đang học" khi thẻ lớn ra ngoài tầm nhìn.
  useEffect(() => {
    const k = banRef.current; const el = k?.querySelector('[data-dang="1"]');
    if (!k || dangId == null) { setXaBai(false); return; }
    if (!el) { setXaBai(true); return; }
    const io = new IntersectionObserver(([e]) => setXaBai(!e.isIntersecting), { root: getComputedStyle(k).overflowY === 'visible' ? null : k, rootMargin: '-30px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [dangId, khoi, hep, mo]);

  const [cho, setCho] = useState<{ sel: string; k: number; ngay?: boolean } | null>(null);
  useLayoutEffect(() => { if (cho) duaRaGiua(banRef.current, banRef.current?.querySelector<HTMLElement>(cho.sel), !cho.ngay); }, [cho]);
  const moVaToi = useCallback((cid: number | null, sel: string) => {
    if (cid != null) setMo((p) => (p.has(cid) ? p : new Set(p).add(cid)));
    setCho({ sel, k: Date.now() });
  }, []);
  const veBai = () => moVaToi(changDang, '[data-dang="1"]');

  const chon = useCallback((id: number) => onChon(id), [onChon]);
  const daoChang = useCallback((id: number) => setMo((p) => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; }), []);

  // Dấu trên ô, gộp thành chuỗi theo từng chương để ô không liên quan khỏi vẽ lại.
  const dauTheoChang = useMemo(() => {
    const m = new Map<number, string[]>();
    const them = (id: number, k: string) => { const c = changCua.get(id); if (c != null) m.set(c, [...(m.get(c) ?? []), `${id}:${k}`]); };
    truoc.forEach((i) => them(i, 'tr')); sau.forEach((i) => them(i, 'sa')); if (chonId != null) them(chonId, 'xem');
    return new Map([...m].map(([k, v]) => [k, v.join(',')]));
  }, [truoc, sau, chonId, changCua]);

  const kq = useMemo(() => timTrongSoDo(q, tatCa), [q, tatCa]);
  const coTim = q.trim().length > 1;
  const chonKq = (o: OSoDo) => { setQ(''); setMo((p) => new Set(p).add(changCua.get(o.id)!)); onChon(o.id); setCho({ sel: `[data-o="${o.id}"]`, k: Date.now() }); };

  const dongBang = useCallback(() => { const id = chonId; onChon(null); if (id != null) window.requestAnimationFrame(() => timO(id)?.focus({ preventScroll: true })); }, [chonId, onChon, timO]);

  // Phím: Esc đóng dần từng lớp, "/" vào ô tìm. Phím gõ trong khung CuongMini thì bỏ qua.
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.defaultPrevented || el?.closest?.('[data-cm-chat]')) return;
      const dangGo = el?.tagName === 'INPUT' || el?.tagName === 'TEXTAREA' || el?.isContentEditable;
      if (e.key === 'Escape') {
        if (el === timRef.current && q) { setQ(''); return; }
        if (chonId != null) { e.preventDefault(); dongBang(); } else if (toanMan) { e.preventDefault(); onDong?.(); }
      } else if (e.key === '/' && !dangGo && !e.metaKey && !e.ctrlKey && (toanMan || gocRef.current?.contains(el))) { e.preventDefault(); timRef.current?.focus(); }
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [q, chonId, dongBang, toanMan, onDong]);

  // Hộp thoại phủ kín: khoá cuộn trang, đưa con trỏ vào sơ đồ, giữ Tab ở trong, trả con trỏ về nút đã mở.
  useEffect(() => {
    if (!toanMan) return;
    const cu = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const nutMo = document.activeElement as HTMLElement | null;
    const goc = gocRef.current;
    (goc?.querySelector<HTMLElement>('[aria-current="step"]') ?? goc)?.focus({ preventScroll: true });
    const f = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !goc) return;
      const ds = [...goc.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input')].filter((x) => x.getClientRects().length > 0);
      if (!ds.length) return;
      const [dauTien, cuoi] = [ds[0], ds[ds.length - 1]]; const a = document.activeElement;
      if (e.shiftKey ? a === dauTien || a === goc : a === cuoi) { e.preventDefault(); (e.shiftKey ? cuoi : dauTien).focus(); }
    };
    goc?.addEventListener('keydown', f);
    return () => { goc?.removeEventListener('keydown', f); document.body.style.overflow = cu; if (nutMo?.isConnected) nutMo.focus({ preventScroll: true }); };
  }, [toanMan]);

  // Thu phóng: Ctrl/⌘ + cuộn. Giữ nguyên điểm giữa khung.
  const doiZ = useCallback((f: (v: number) => number) => {
    const k = banRef.current; if (!k) return;
    setZ((v) => {
      const moi = Math.min(1.6, Math.max(0.4, Math.round(f(v) * 100) / 100)); const tl = moi / v;
      const tam = { y: k.scrollTop + k.clientHeight / 2, x: k.scrollLeft + k.clientWidth / 2 };
      window.requestAnimationFrame(() => { k.scrollTop = tam.y * tl - k.clientHeight / 2; k.scrollLeft = tam.x * tl - k.clientWidth / 2; });
      return moi;
    });
  }, []);
  useEffect(() => {
    const k = banRef.current; if (!k || hep) return;
    const f = (e: WheelEvent) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); doiZ((v) => v * (e.deltaY > 0 ? 0.92 : 1.08)); };
    k.addEventListener('wheel', f, { passive: false });
    return () => k.removeEventListener('wheel', f);
  }, [doiZ, hep]);

  const keo = useRef<{ x: number; y: number; l: number; t: number } | null>(null);
  const muiTen = (e: React.KeyboardEvent) => {
    if (!e.key.startsWith('Arrow') || e.altKey || e.metaKey || e.ctrlKey) return;
    const tt = (document.activeElement as HTMLElement | null)?.dataset?.tt; if (tt == null) return;
    e.preventDefault();
    const huong = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
    for (let i = Number(tt) + huong; i >= 0 && i < tatCa.length; i += huong) {
      const el = banRef.current?.querySelector<HTMLElement>(`[data-tt="${i}"]`);
      if (el && el.getClientRects().length) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return; }
    }
  };

  const xongHet = chang.length > 0 && chang.every((c) => c.trangThai === 'xong');
  const coTuyChon = tatCa.some((o) => o.tuyChon);
  const hienBang = chonId != null && bang != null;
  return (
    <div
      ref={gocRef} tabIndex={-1} className={cn(s.sd, co === 'vua' && s.vua, hep && s.hep, toanMan ? s.toanMan : hep && s.cuonTrang)}
      style={toanMan ? undefined : { height: 'calc(100dvh - var(--app-nav-h, 4rem))', minHeight: 560 }}
      {...(toanMan ? { role: 'dialog', 'aria-modal': true } : { role: 'region' })} aria-labelledby="so-do-ten"
    >
      <header className={s.dau}>
        <TheTen id="so-do-ten" className={s.ten} title={ten} lang={nguCua(ten, lang)}>{ten}</TheTen>
        {viTri && <span className={s.viTri}>{viTri}</span>}
        <div className={s.tim} role="search">
          <input
            ref={timRef} type="search" value={q} placeholder={goiYTim} aria-label={goiYTim} role="combobox" aria-expanded={coTim} aria-controls="so-do-ket-qua" autoComplete="off"
            aria-activedescendant={coTim && kq[kqChon] ? `so-do-kq-${kq[kqChon].id}` : undefined}
            onChange={(e) => { setQ(e.target.value); setKqChon(0); }}
            onKeyDown={(e) => {
              if (!kq.length) return;
              if (e.key === 'ArrowDown') { e.preventDefault(); setKqChon((i) => (i + 1) % kq.length); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setKqChon((i) => (i - 1 + kq.length) % kq.length); }
              if (e.key === 'Enter') { e.preventDefault(); chonKq(kq[Math.min(kqChon, kq.length - 1)]); }
            }}
          />
          {coTim && (
            <div className={s.kq} id="so-do-ket-qua" role="listbox" aria-label={t.kq(kq.length)}>
              {kq.map((o, i) => (
                <button key={o.id} lang={nguCua(o.tenDu, lang)} id={`so-do-kq-${o.id}`} type="button" role="option" aria-selected={i === kqChon} tabIndex={-1} onClick={() => chonKq(o)}>
                  <b>{o.so ? `${o.so} ` : ''}{o.ten}</b><small>{[chang.find((c) => c.id === changCua.get(o.id))?.ten, o.phu].filter(Boolean).join(', ')}</small>
                </button>
              ))}
              {!kq.length && <p>{t.khongCo(q.trim())}</p>}
            </div>
          )}
        </div>
        {themDau}
        {onDong && <button type="button" className={s.nutNho} onClick={onDong}><X size={17} aria-hidden="true" />{t.dong}</button>}
      </header>
      <div className={cn(s.than, !hienBang && s.mot)}>
        <div className={s.trai}>
          <nav className={s.dai} aria-label={t.toiChang}>
            {chang.map((c) => (
              <button key={c.id} type="button" lang={nguCua(c.ten, lang)} className={c.id === changDang ? s.doanDang : undefined} title={`${c.nhan}: ${c.ten}, ${c.xong}/${c.tong}`} aria-label={`${c.nhan}: ${c.ten}, ${c.xong}/${c.tong}\u00a0${donVi(c.tong)}`}
                onClick={() => moVaToi(c.id, `[data-chang="${c.id}"] .${CSS.escape(s.chuong)}`)}>
                <i><u style={{ width: `${c.tong ? (100 * c.xong) / c.tong : 0}%` }} /></i>{c.so ?? '–'}
              </button>
            ))}
          </nav>
          <div className={s.chu}>
            <span><i className={s.roi} />{t.daHoc}</span><span><i className={s.nay} />{t.dangHoc}</span><span><i />{t.chuaHoc}</span>
            {coTuyChon && <span><i className={s.chamCham} />{t.tuyChon}</span>}
            <div className={s.zo}>
              {tongQuan && <button type="button" onClick={() => { const gon = mo.size >= chang.length; setMo(gon ? new Set() : new Set(chang.map((c) => c.id))); if (changDang != null) setCho({ sel: gon ? `[data-chang="${changDang}"]` : '[data-dang="1"]', k: Date.now(), ngay: true }); }}>{mo.size >= chang.length ? t.gonHet : t.moHet}</button>}
              <div className={s.thuPhong}>
                <button type="button" aria-label={t.nho} onClick={() => doiZ((v) => v - 0.1)}>–</button>
                <button type="button" aria-label={t.ve100} onClick={() => doiZ(() => 1)}>{Math.round(z * 100)}%</button>
                <button type="button" aria-label={t.to} onClick={() => doiZ((v) => v + 0.1)}>+</button>
                <button type="button" onClick={() => doiZ(() => ((banRef.current?.clientWidth ?? KT.rong) - 24) / KT.rong)}>{t.vua}</button>
              </div>
            </div>
          </div>
          <div className={s.khungBan}>
            <div
              ref={banRef} className={cn(s.ban, s.keoDuoc)} onKeyDown={muiTen}
              onPointerDown={(e) => {
                if (hep || e.pointerType !== 'mouse' || e.button !== 0 || (e.target as HTMLElement).closest('button,a')) return;
                const k = e.currentTarget; keo.current = { x: e.clientX, y: e.clientY, l: k.scrollLeft, t: k.scrollTop }; k.setPointerCapture(e.pointerId); k.style.cursor = 'grabbing';
              }}
              onPointerMove={(e) => { const d = keo.current; if (d) { e.currentTarget.scrollLeft = d.l - (e.clientX - d.x); e.currentTarget.scrollTop = d.t - (e.clientY - d.y); } }}
              onPointerUp={(e) => { keo.current = null; e.currentTarget.style.cursor = ''; }} onPointerCancel={(e) => { keo.current = null; e.currentTarget.style.cursor = ''; }}
            >
              <div className={s.bando} style={hep ? undefined : { zoom: z }}>
                <div className={s.dauBan}>
                  <div>{dauTrai}</div>
                  <button type="button" className={s.batDau} onClick={() => { const o = tatCa.find((x) => x.id === batDauId) ?? tatCa[0]; if (o) chonKq(o); }}><Flag size={17} aria-hidden="true" />{t.batDau}</button>
                  <div>{dauPhai}</div>
                </div>
                {khoi.map((c) => {
                  const dong = gapDuoc && !mo.has(c.id);
                  return (
                    <KhoiChang key={`${c.id}-${c.phan?.thu ?? 1}`} rongO={hep ? rongGoc - 42 : KT.cot} luotDo={luotDo} c={c} lang={lang} donVi={donVi} loai={loai} dangId={c.o.some((o) => o.id === dangId) ? dangId : null} the={c.o.some((o) => o.id === dangId) ? the : null}
                      dau={dauTheoChang.get(c.id) ?? ''} dong={dong} bamDuoc={gapDuoc} tomTat={tongQuan && dong} onChon={chon} onHocTiep={onHocTiep} onDaoChang={daoChang} />
                  );
                })}
                <div className={cn(s.ketThuc, xongHet && s.ketThucXong)}><GraduationCap size={18} aria-hidden="true" />{t.ketThuc}</div>
              </div>
            </div>
            {xaBai && dangId != null && <button type="button" className={s.ve} onClick={veBai}><Crosshair size={17} aria-hidden="true" />{t.ve(donVi(1))}</button>}
          </div>
        </div>
        {hienBang && <>{hep && <div className={s.manChe} onClick={dongBang} aria-hidden="true" />}{bang}</>}
      </div>
    </div>
  );
}

/** Khung chờ cùng dáng sơ đồ (trục giữa, ô hai bên) — hiện ngay trong lúc tải dữ liệu, không để khung trống. */
export function KhungChoSoDo({ nhan }: { nhan: string }) {
  return (
    <div className={s.sd} style={{ height: 'calc(100dvh - var(--app-nav-h, 4rem))', minHeight: 560 }} role="status" aria-busy="true">
      <span className="sr-only">{nhan}</span>
      <div aria-hidden="true" style={{ position: 'relative', flex: 1, maxWidth: KT.rong, width: '100%', margin: '0 auto', overflow: 'hidden' }}>
        {[0, 1, 2].map((i) => (
          <div key={i}>
            <div className={s.cho} style={{ left: '38.5%', width: '23%', top: 110 + i * 270, height: 112 }} />
            {[0, 1, 2].map((j) => <div key={j} className={s.cho} style={{ left: 0, width: '34.8%', top: 60 + i * 270 + j * 78, height: 66 }} />)}
            <div className={s.cho} style={{ right: 0, width: '34.8%', top: 133 + i * 270, height: 66 }} />
          </div>
        ))}
      </div>
    </div>
  );
}
