'use client';

/**
 * Bốc hai khối gỗ thành một chữ, rồi viết lại chữ đó. Chữ, pinyin, nghĩa lấy từ bảng chữ Hán của bài (chuTu.ts); phần viết dùng
 * ô viết hanzi-writer sẵn có của web (cùng dữ liệu nét, cùng cách chấm với khối "Tập viết").
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { keu, useIm } from '@/lib/amThanhHoc';
import { HanziWriterBox, type HanziWriterHandle } from '@/components/language/hanzi/HanziWriterBox';
import { play } from '@/components/sach-hoc/audio';
import type { Lesson } from '@/components/sach-hoc/types';
import { chuBoc, dungKhoi, khayCua, KHOI } from './chuTu';
import s from './luyen.module.css';

type Buoc = 'chon' | 'viet' | 'xong';

export function BocChu({ lessons, xong }: { lessons: Lesson[]; xong: { ten: string; mo: () => void } }) {
  const ds = useMemo(() => chuBoc(lessons), [lessons]);
  const [i, setI] = useState(0);
  const [lay, setLay] = useState<string[]>([]);
  const [buoc, setBuoc] = useState<Buoc>('chon');
  const [sai, setSai] = useState(0);
  const [mau, setMau] = useState(false);
  const [net, setNet] = useState({ xong: 0, tong: 0, sai: 0 });
  const [loi, setLoi] = useState('');
  const [co, setCo] = useState(300);
  const viet = useRef<HanziWriterHandle>(null);
  const o = useRef<HTMLDivElement>(null);
  const hen = useRef<ReturnType<typeof setTimeout>>(undefined);
  const tieuDe = useRef<HTMLHeadingElement>(null);
  useEffect(() => () => clearTimeout(hen.current), []);
  useEffect(() => { if (o.current) setCo(Math.min(340, Math.floor(o.current.clientWidth))); }, []);
  const c = ds[i];
  const khay = useMemo(() => (ds.length ? khayCua(ds, i) : []), [ds, i]);
  const im = useIm();
  if (!c) return null;

  const boc = (k: string) => {
    if (buoc !== 'chon' || lay.length > 1) return;
    const n = [...lay, k];
    setLay(n);
    keu('khoiGo', { truocGiong: true });
    if (n.length < 2) return;
    if (dungKhoi(n, c.khoi)) {
      setLay([...c.khoi]);
      void play({ text: c.chu });
      hen.current = setTimeout(() => { setBuoc('viet'); setNet({ xong: 0, tong: 0, sai: 0 }); }, 750);
    } else hen.current = setTimeout(() => { setLay([]); setSai((x) => x + 1); }, 950);
  };
  const sang = (k: number) => {
    clearTimeout(hen.current);
    setI(k); setLay([]); setBuoc('chon'); setSai(0); setMau(false); setLoi('');
    requestAnimationFrame(() => tieuDe.current?.focus({ preventScroll: true }));
  };
  const vietLai = () => { setMau(false); setNet((x) => ({ ...x, xong: 0, sai: 0 })); setBuoc('viet'); viet.current?.startQuiz(); };
  const truot = lay.length === 2 && !dungKhoi(lay, c.khoi);

  return (
    <div className={s.hai}>
      <div className={s.giay} data-lac={truot || undefined}>
        <p className={s.thu}>Chữ {i + 1} trên {ds.length}{c.on ? ', ôn chữ đã gặp' : ''}</p>
        <h2 ref={tieuDe} tabIndex={-1}>{buoc === 'chon' ? <>Bốc chữ nghĩa là “{c.nghia}”</> : buoc === 'viet' ? 'Giờ cầm bút viết lại' : <><span lang="zh">{c.chu}</span> nghĩa là {c.nghia}</>}</h2>
        <div ref={o} className={s.oViet}>
          {buoc === 'chon' ? (
            <div className={s.oChon}>
              {[0, 1].map((k) => (
                <button key={k} type="button" lang="zh" disabled={lay.length !== 1 || !lay[k]} aria-label={lay[k] ? `Bỏ khối ${lay[k]} ra` : `Ô trống ${k + 1}`} onClick={() => setLay([])}>
                  {lay[k] && <span className={s.khoi}><span>{lay[k]}</span></span>}
                </button>
              ))}
            </div>
          ) : (
            <HanziWriterBox
              key={c.chu} ref={viet} char={c.chu} lang="zh" size={co} kieu="giay" mode={mau ? 'animate' : 'quiz'} showOutline showGrid
              onReady={(n) => setNet((x) => ({ ...x, tong: n }))} onError={setLoi}
              onStrokeRight={(n) => { keu('butLong'); setNet((x) => ({ ...x, xong: n + 1 })); }} onStrokeWrong={() => setNet((x) => ({ ...x, sai: x.sai + 1 }))}
              onQuizComplete={() => { setBuoc('xong'); keu('chuongGio', { truocGiong: true }); void play({ text: c.chu }); }}
            />
          )}
        </div>
        <div className={s.loi} aria-live="polite">
          {buoc !== 'chon' && <b className={s.pin}>{c.pin} </b>}
          <p>
            {buoc === 'chon'
              ? truot ? `Chưa đúng: ${lay[0]} và ${lay[1]} không ra chữ này.`
                : dungKhoi(lay, c.khoi) ? `Đúng rồi: ${c.khoi[0]} và ${c.khoi[1]} thành ${c.chu}.`
                  : lay.length === 1 ? 'Thêm một khối nữa.'
                    : sai ? `Gợi ý: có khối ${c.khoi[0]} (${KHOI[c.khoi[0]]}).` : 'Chọn hai khối trong khay. Một khối có thể lấy hai lần.'
              : loi ? `${loi} Bạn nghe và sang chữ tiếp theo nhé.`
                : mau ? 'Xem thứ tự nét, rồi bấm Tự viết.'
                  : buoc === 'xong' ? `Ghép từ ${c.khoi[0]} (${KHOI[c.khoi[0]]}) và ${c.khoi[1]} (${KHOI[c.khoi[1]]}). ${net.sai ? `Lệch ${net.sai} lần, viết lại cho chắc tay nhé.` : 'Đúng hết các nét.'}`
                    : net.sai > 0 && net.sai % 3 === 0 ? 'Chưa đúng nét. Viết theo nét đang nháy đỏ.' : net.tong ? `Nét ${Math.min(net.xong + 1, net.tong)} trên ${net.tong}. Kéo bút theo nét mờ.` : 'Đang lấy nét chữ…'}
          </p>
        </div>
        <div className={s.viec}>
          {buoc === 'viet' && !loi && <button type="button" className={s.the} onClick={() => { if (mau) vietLai(); else setMau(true); }}>{mau ? 'Tự viết' : 'Xem viết mẫu'}</button>}
          {buoc !== 'chon' && <button type="button" className={s.the} onClick={() => void play({ text: c.chu })}>Nghe lại</button>}
          {buoc === 'xong' && <button type="button" className={s.the} onClick={vietLai}>Viết lại</button>}
          {(buoc === 'xong' || loi) && (i < ds.length - 1
            ? <button type="button" className={`${s.the} ${s.son}`} onClick={() => sang(i + 1)}>Chữ tiếp theo</button>
            : <button type="button" className={`${s.the} ${s.son}`} {...im} onClick={() => { keu('chieng'); xong.mo(); }}>{xong.ten}</button>)}
          {buoc === 'chon' && sai >= 2 && <button type="button" className={s.the} onClick={() => sang((i + 1) % ds.length)}>Bỏ qua chữ này</button>}
        </div>
      </div>
      <div className={s.khay} {...im} role="group" aria-label="Khay khối gỗ">
        {khay.map((k) => (
          <button key={k} type="button" disabled={buoc !== 'chon' || lay.length > 1} data-lay={lay.includes(k) || undefined} aria-label={`Khối ${k}, ${KHOI[k]}`} onClick={() => boc(k)}>
            <span className={s.khoi} lang="zh"><span>{k}</span></span><small>{KHOI[k]}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
