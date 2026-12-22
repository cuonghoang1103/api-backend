'use client';

/**
 * Trang tổng quan khoá tiếng Trung kiểu tủ thuốc bắc (22/12/2026): 21 ngăn là 21 bài, kéo ngăn ra thấy tám ô là các phần của bài.
 * Chỉ VẼ và gọi lại hàm của CoursePage — tiến độ, lịch, danh sách bài, gia sư vẫn là một với giao diện cũ. Chưa biết tiến độ
 * (`sanSang` = false) thì không hiện hạt đồng hay con số nào.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useTheme } from '@/context/ThemeContext';
import { play, stopAudio } from '@/components/sach-hoc/audio';
import type { TongQuanProps } from '@/components/sach-hoc/CoursePage';
import { isReady } from '@/components/sach-hoc/course';
import { ghiTruyVan } from '@/components/sach-hoc/moiTruong';
import { NenKhungCanh } from '@/components/sach-hoc/vo/khung-canh/NenKhungCanh';
import { NutDoiNgonNgu } from '@/components/language/loi-ra/NutDoiNgonNgu';
import { NutKhungCanh } from '@/components/sach-hoc/vo/khung-canh/NutKhungCanh';
import { useKhungCanh } from '@/components/sach-hoc/vo/khung-canh/useKhungCanh';
import { keu, useIm } from '@/lib/amThanhHoc';
import { ANH } from './anh';
import { AmOn } from './AmOn';
import { hanPhan, nganCua, tenPhan } from './chuTu';
import { LichThuoc } from './LichThuoc';
import s from './tu.module.css';

/** Vị trí ngăn trên ảnh, phần trăm: máy tính 7 cột, điện thoại 3 cột. */
const TOA = {
  pc: { x0: 9.77, bx: 11.494, y0: 48.077, by: 14.123, ny: 2.05, nh: 7.375, nw: 6.092, cot: 7 },
  dt: { x0: 9.677, bx: 26.882, y0: 41.277, by: 7.632, ny: 1.108, nh: 3.985, nw: 14.247, cot: 3 },
};
const NGHIENG = [-9, 7, -5, 8, -7];
const itChuyenDong = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const coO = (t: string) => ([...t].length > 2 ? 'min(19cqh, 21cqw)' : [...t].length > 1 ? 'min(25cqh, 28cqw)' : 'min(41cqh, 46cqw)');

export default function TuChu(p: TongQuanProps) {
  const { course, done, plan, savePlan, loggedIn, sanSang, furi, onFuri, onOpen, onOpenDay, onMucLuc, onCongCu, onHoi, nutVo, nutPhongCach } = p;
  const DAYS = course.days;
  const kc = useKhungCanh();
  const { theme, toggleTheme } = useTheme();
  const [toi, setToi] = useState(false); // theme chỉ biết ở trình duyệt ⇒ đọc sau khi gắn, tránh lệch hydration
  useEffect(() => setToi(theme === 'dark'), [theme]);

  const ngan = useMemo(() => DAYS.map((d) => ({ d, ...nganCua(course, d), co: d.lessons.filter(isReady) })), [DAYS, course]);
  const xong = useMemo(() => ngan.map((n) => n.co.length > 0 && n.co.every((l) => done.includes(l.id))), [ngan, done]);
  const coBai = ngan.filter((n) => n.co.length > 0).length;
  const tiepI = ngan.findIndex((n, i) => n.co.length > 0 && !xong[i]);
  const tiep = sanSang && tiepI >= 0 ? tiepI : 0;

  /* ── Kéo ngăn: máy quay tiến lại gần rồi ngăn trượt ra ── */
  const [zoom, setZoom] = useState<number | null>(null);
  const [mo, setMo] = useState<number | null>(null);
  const phong = useRef<HTMLElement>(null);
  const tieuDe = useRef<HTMLHeadingElement>(null);
  const nut = useRef<(HTMLButtonElement | null)[]>([]);
  const hen = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => { clearTimeout(hen.current); stopAudio(); }, []);
  const im = useIm();
  const keo = (i: number) => {
    clearTimeout(hen.current);
    setZoom(i);
    const it = itChuyenDong();
    keu('nganGo', { sau: 0.2 }); // lại gần tủ trước, ngăn mở ở giây 0,43
    hen.current = setTimeout(() => {
      setMo(i);
      phong.current?.scrollIntoView({ block: 'start', behavior: it ? 'auto' : 'smooth' });
      requestAnimationFrame(() => tieuDe.current?.focus({ preventScroll: true }));
    }, it ? 0 : 430);
  };
  const day = useCallback(() => {
    clearTimeout(hen.current); stopAudio();
    keu('dayNgan');
    const i = mo;
    setMo(null); setZoom(null);
    if (i !== null) requestAnimationFrame(() => nut.current[i]?.focus({ preventScroll: true }));
  }, [mo]);
  useEffect(() => {
    if (mo === null) return;
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') day(); };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [mo, day]);

  const luyen = (i: number) => { ghiTruyVan((q) => q.set('luyen', 'boc')); onOpenDay(ngan[i].d.n); };
  const cur = mo === null ? null : ngan[mo];

  return (
    <div className={s.tu} data-tu-chu data-nen-tran="trang" data-canh={kc.canh ?? undefined} data-buoi={kc.buoi}>
      <div className={s.xa}>
        <div>
          <NutDoiNgonNgu lop={s.the} />
          <button type="button" className={s.the} onClick={onMucLuc}>Danh sách bài</button>
          <button type="button" className={s.the} onClick={onHoi}>Hỏi CuongMini</button>
          <button type="button" className={s.the} onClick={onCongCu}>Công cụ</button>
        </div>
        <div>
          <button type="button" className={s.the} onClick={onFuri}>{furi ? 'Ẩn pinyin' : 'Hiện pinyin'}</button>
          {nutPhongCach?.(s.the)}
          <NutKhungCanh kc={kc} lop={s.the} />
          <button type="button" className={s.the} onClick={toggleTheme}>{toi ? 'Trời sáng' : 'Trời tối'}</button>
        </div>
      </div>

      <section ref={phong} className={s.phong} aria-label="Tủ ngăn kéo, mỗi ngăn một bài">
        <div className={s.may} data-gan={zoom !== null || undefined} data-mo={mo !== null || undefined} {...(mo !== null ? ({ inert: '' } as object) : null)} style={zoom === null ? undefined : tamNgan(zoom)}>
          <picture>
            <source media="(max-width: 760px)" srcSet={ANH.tuDt} width={880} height={2463} />
            <img className={s.anhTu} src={ANH.tu} alt="Tủ gỗ hai mươi mốt ngăn, treo biển 百字柜" width={1840} height={1190} />
          </picture>
          {/* Cửa sổ trên tường: nhìn ra đúng khung cảnh người học đang chọn. */}
          <div className={s.cuaSo} aria-hidden><div className={s.ngoaiTroi}><NenKhungCanh kc={kc} kieu="bai" /></div></div>
          <ol className={s.cacNgan} {...im}>
            {ngan.map((n, i) => {
              const dan = !n.co.length, day0 = sanSang && xong[i];
              return (
                <li key={n.d.n} className={s.ngan} data-tiep={(sanSang && i === tiep && !xong[i]) || undefined} style={viTri(i)}>
                  <button
                    ref={(e) => { nut.current[i] = e; }} type="button" title={`Bài ${n.so}: ${n.ten}`} onClick={() => keo(i)}
                    aria-label={`Bài ${n.so}, ${n.chu}, ${n.ten}${dan ? ', sắp có' : day0 ? ', đã học xong' : ''}`}
                  />
                  <i aria-hidden className={s.soNgan}>{n.so}</i>
                  <span aria-hidden className={s.nhanNgan} data-mo={dan || undefined}>
                    {furi && <span className={s.pinNgan}>{n.pin}</span>}
                    <span className={s.chuNgan} data-to={!furi || undefined}>{n.chu}</span>
                    {dan && <em style={{ transform: `rotate(${NGHIENG[i % 5]}deg)` }}>sắp có</em>}
                    {day0 && <b className={s.hat} />}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        {zoom === null && (
          <div className={s.loi}>
            <h1>Tủ trăm chữ</h1>
            <p className={s.giay}>Mỗi ngăn là một bài. Kéo ra học, học xong thì ngăn đầy chữ.</p>
            <button type="button" className={`${s.the} ${s.son} ${s.to}`} {...im} onClick={() => keo(tiep)}>
              <span>{sanSang && xong.some(Boolean) ? 'Học tiếp' : 'Bắt đầu'}: Bài {ngan[tiep].so}, {ngan[tiep].ten.split(/[,—]/)[0].trim()}</span>
            </button>
          </div>
        )}

        {cur && mo !== null && (
          <div className={s.mo} role="dialog" aria-label={`Bài ${cur.so}: ${cur.ten}`}>
            <div className={s.moDau}>
              <button type="button" className={s.the} {...im} onClick={day}>Đẩy ngăn vào</button>
              <h2 ref={tieuDe} tabIndex={-1}>Bài {cur.so}: {cur.ten}</h2>
              {cur.cau && <button type="button" lang="zh" className={s.cau} aria-label={`Nghe: ${cur.cau}`} onClick={() => void play({ text: cur.cau })}>{cur.cau}</button>}
              {cur.co.length > 0 && <button type="button" className={`${s.the} ${s.son}`} onClick={() => onOpenDay(cur.d.n)}>Mở sách bài này</button>}
            </div>
            <div className={s.khe}>
              <div className={s.hoc} key={cur.so}>
                <picture>
                  <source media="(max-width: 760px)" srcSet={ANH.nganDt} width={820} height={1304} />
                  <img src={ANH.ngan} alt="" width={1500} height={970} />
                </picture>
                {cur.co.length ? (
                  <ol className={s.cacO}>
                    {cur.co.slice(0, 8).map((l, k) => (
                      <li key={l.id} style={viO(k)}>
                        <button type="button" data-day={(sanSang && done.includes(l.id)) || undefined} onClick={() => onOpen(l)}>
                          <span className={s.khoi} aria-hidden><span lang="zh" style={{ fontSize: coO(hanPhan(course, l)) }}>{hanPhan(course, l)}</span></span>
                          <span className={s.tenO}>{tenPhan(course, l)}<small>{sanSang && done.includes(l.id) ? 'đã đầy' : `${l.minutes} phút`}</small></span>
                        </button>
                      </li>
                    ))}
                    {cur.co.length < 8 && (
                      <li style={viO(cur.co.length)}>
                        <button type="button" onClick={() => luyen(mo)}>
                          <span className={s.khoi} aria-hidden><span lang="zh" style={{ fontSize: coO('写') }}>写</span></span>
                          <span className={s.tenO}>Luyện viết<small>bốc chữ</small></span>
                        </button>
                      </li>
                    )}
                  </ol>
                ) : <p className={s.niem}>Bài đang soạn, sắp mở niêm</p>}
                <span aria-hidden lang="zh" className={s.bien}>{cur.chu} {furi ? cur.pin : ''}</span>
              </div>
            </div>
            <p className={s.moLoi}>
              {!cur.co.length ? 'Ngăn này mở khi bài soạn xong.' : sanSang && xong[mo] ? 'Ngăn này đã đầy. Mở lại ô nào cũng được.' : 'Mỗi ô là một phần của bài. Học lần lượt từ trái sang.'}
              {cur.co.length >= 8 && <button type="button" className={s.the} onClick={() => luyen(mo)}>Luyện viết: bốc chữ</button>}
            </p>
          </div>
        )}
      </section>

      <section className={s.bep}>
        <NenKhungCanh kc={kc} kieu="ban" />
        <div className={s.hai}>
          <LichThuoc course={course} done={done} plan={plan} savePlan={savePlan} sanSang={sanSang} xongNgay={xong} loggedIn={loggedIn} onOpenDay={(n) => (ngan[n - 1].co.length ? onOpenDay(n) : keo(n - 1))} />
          <div>
            <AmOn course={course} done={done} sanSang={sanSang} furi={furi} />
            <div className={`${s.giay} ${s.them}`}>
              <h2>Bắt đầu từ đâu?</h2>
              {sanSang && <p>Đã đầy {xong.filter(Boolean).length} trên {coBai} ngăn đang có bài, {ngan.reduce((a, n) => a + n.co.filter((l) => done.includes(l.id)).length, 0)} trên {ngan.reduce((a, n) => a + n.co.length, 0)} phần.</p>}
              <ul>
                <li><button type="button" onClick={() => onOpen(course.intro)}>{course.intro.title}</button></li>
                <li><button type="button" onClick={onMucLuc}>Danh sách bài dạng chữ</button></li>
                {(course.extras ?? []).filter(isReady).map((l) => <li key={l.id}><button type="button" onClick={() => onOpen(l)}>{l.title}</button></li>)}
              </ul>
            </div>
          </div>
        </div>
        <footer className={s.chan}>
          {nutVo}
          <p>
            Giọng người bản xứ ở phần Cân thanh điệu: bộ thu âm Audio-CMN (Chen Wang, Yue Tan, Hugo Lopez), CC BY-SA 4.0. Nét chữ: hanzi-writer-data (Arphic).
            Vân gỗ, tường, bình, ấm trà: Poly Haven (CC0). Phông Ma Shan Zheng, Noto Serif CJK (OFL).
          </p>
        </footer>
      </section>
      <div className={s.toi} aria-hidden />
    </div>
  );
}

const o = (T: typeof TOA.pc, i: number) => ({ x: T.x0 + (i % T.cot) * T.bx, y: T.y0 + Math.floor(i / T.cot) * T.by });
/** Toạ độ của ngăn ở hai ảnh, đưa xuống CSS (CSS chọn theo bề rộng màn hình ⇒ máy chủ vẽ sẵn được, không lệch hydration). */
function viTri(i: number): CSSProperties {
  const a = o(TOA.pc, i), b = o(TOA.dt, i);
  return { '--x': `${a.x}%`, '--y': `${a.y}%`, '--xd': `${b.x}%`, '--yd': `${b.y}%` } as CSSProperties;
}
function tamNgan(i: number): CSSProperties {
  const a = o(TOA.pc, i), b = o(TOA.dt, i);
  return { '--g': `${a.x + TOA.pc.bx / 2}% ${a.y + TOA.pc.by / 2}%`, '--gd': `${b.x + TOA.dt.bx / 2}% ${b.y + TOA.dt.by / 2}%` } as CSSProperties;
}
/** Ô thứ k trong ngăn kéo: 4 cột ở máy tính, 2 cột ở điện thoại. */
function viO(k: number): CSSProperties {
  return { '--x': `${9.51 + (k % 4) * 20.24}%`, '--y': `${8 + Math.floor(k / 4) * 31.2}%`, '--xd': `${15.99 + (k % 2) * 34.01}%`, '--yd': `${5.4 + Math.floor(k / 2) * 18.5}%` } as CSSProperties;
}
