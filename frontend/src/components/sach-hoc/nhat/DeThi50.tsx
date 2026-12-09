'use client';

/**
 * 📝 Đề thi 50 câu — phòng thi kiểu Socrative / Exam Room trong khối Kiểm tra Dekiru (09/12/2026).
 *
 * Người học (JPD113) vừa thi trắc nghiệm Bài 1–2 trên lớp được 5,2 — muốn luyện như thi thật: chọn Bài → Đề 1–5
 * (50 câu, 5 đề không trùng câu); Thi thật (chấm khi nộp) hoặc Luyện (chấm ngay + giải thích); 15/25/40 phút hoặc
 * không giới hạn, hết giờ tự nộp; từng câu một, đánh dấu ⚑, lưới 50 ô; kết quả /10 + điểm theo chủ đề + câu sai.
 * Logic thuần ở deThiThuan.ts (có test). Điểm cao nhất + bài làm dở lưu trên máy (localStorage).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Flag, RotateCcw, X } from 'lucide-react';
import type { CauDeThi } from '../types';
import {
  NGUONG_DO, THOI_GIAN, cham, chonDapAn, conLai, docKhoDT, dongHo, ghiKhoDT, ghiNop, hetGio, loiNhacNop, luuDang,
  nhanXet, soDaLam, taoLuot, tiepTuc, xoaDang, type CheDoThi, type KetQuaThi, type KhoDT, type LuotThi,
} from './deThiThuan';
import st from './dethi.module.css';

const CHU = 'ABCD';

export default function DeThi50({ de, bai }: { de: Record<number, CauDeThi[][]>; bai: number[] }) {
  const dsBai = useMemo(() => bai.filter((n) => de[n]?.length), [de, bai]);
  const [chonBai, setChonBai] = useState(dsBai[0] ?? 1);
  const [cheDo, setCheDo] = useState<CheDoThi>('thi');
  const [phut, setPhut] = useState<number>(25);
  const [kho, setKho] = useState<KhoDT>({ best: {}, dang: {}, lich: [] });
  useEffect(() => { setKho(docKhoDT()); }, []);

  const [luot, setLuot] = useState<LuotThi | null>(null);
  const [kq, setKq] = useState<{ l: LuotThi; r: KetQuaThi } | null>(null);
  const [xacNhan, setXacNhan] = useState(false);
  const goc = useRef<HTMLDivElement>(null);
  const luotRef = useRef<LuotThi | null>(null);
  luotRef.current = luot;

  const capKho = (f: (k: KhoDT) => KhoDT) => {
    const moi = f(docKhoDT());
    ghiKhoDT(moi);
    setKho(moi);
  };
  const veDau = () => requestAnimationFrame(() => goc.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }));

  const batDau = (l: LuotThi) => {
    setKq(null);
    setXacNhan(false);
    setLuot(l);
    veDau();
  };
  const moDe = (n: number, i: number) => {
    const khoa = `${n}-${i}`;
    const qs = de[n][i];
    const dang = tiepTuc(kho.dang[khoa], qs);
    batDau(dang ? { ...dang, ten: `Bài ${n} · Đề ${i + 1}` } : taoLuot(khoa, `Bài ${n} · Đề ${i + 1}`, qs, cheDo, phut));
  };

  const nop = useCallback(() => {
    const l = luotRef.current;
    if (!l) return;
    const r = cham(l);
    capKho((k) => ghiNop(k, l, r));
    setXacNhan(false);
    setLuot(null);
    setKq({ l, r });
    veDau();
  }, []);

  // Đồng hồ: cộng dồn thời gian thật giữa hai nhịp (tab ẩn vẫn tính — như phòng thi). Hết giờ ⇒ tự nộp.
  const dangThi = !!luot;
  useEffect(() => {
    if (!dangThi) return;
    let truoc = Date.now();
    const id = window.setInterval(() => {
      const bay = Date.now();
      const dt = (bay - truoc) / 1000;
      truoc = bay;
      setLuot((l) => (l ? { ...l, daDung: l.daDung + dt } : l));
    }, 500);
    return () => window.clearInterval(id);
  }, [dangThi]);
  useEffect(() => { if (luot && hetGio(luot)) nop(); }, [luot, nop]);

  // Lưu bài dở: mỗi lần trả lời / đánh dấu / chuyển câu, mỗi ~10 giây, khi rời trang và khi thoát.
  const ghiDang = useCallback(() => {
    const l = luotRef.current;
    if (l?.khoa) capKho((k) => luuDang(k, l));
  }, []);
  const moc = luot ? `${luot.ans.join(',')}|${luot.co.join(',')}|${luot.cur}|${Math.floor(luot.daDung / 10)}` : '';
  useEffect(() => { if (moc) ghiDang(); }, [moc, ghiDang]);
  useEffect(() => {
    window.addEventListener('pagehide', ghiDang);
    return () => { window.removeEventListener('pagehide', ghiDang); ghiDang(); };
  }, [ghiDang]);

  const sang = (i: number) => setLuot((l) => (l ? { ...l, cur: Math.max(0, Math.min(l.qs.length - 1, i)) } : l));
  const tiep = () => {
    if (!luot) return;
    if (luot.cur < luot.qs.length - 1) sang(luot.cur + 1); else setXacNhan(true);
  };
  const traLoi = (j: number) => setLuot((l) => (l ? chonDapAn(l, j) : l));
  const datCo = () => setLuot((l) => (l ? { ...l, co: l.co.map((x, i) => (i === l.cur ? !x : x)) } : l));

  // Phím: 1–4 / A–D chọn · Enter, → câu tiếp · ← câu trước · F đánh dấu · Esc đóng hộp nộp.
  useEffect(() => {
    if (!luot) return;
    const f = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (xacNhan) { if (e.key === 'Escape') setXacNhan(false); return; }
      const k = e.key.toLowerCase();
      const m = ({ '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 } as Record<string, number>)[k];
      if (m != null) { if (m < luot.qs[luot.cur].chon.length) { traLoi(m); e.preventDefault(); } }
      else if (k === 'enter' || k === 'arrowright') {
        // Enter trên nút khác (Đánh dấu, ô số…) ⇒ để nút tự bấm; trên lựa chọn vừa chọn ⇒ sang câu tiếp.
        if (k === 'enter' && t?.tagName === 'BUTTON' && t.getAttribute('role') !== 'radio') return;
        tiep(); e.preventDefault();
      }
      else if (k === 'arrowleft') { sang(luot.cur - 1); e.preventDefault(); }
      else if (k === 'f') { datCo(); e.preventDefault(); }
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  });

  /* ───────── Phòng thi ───────── */
  if (luot) {
    const q = luot.qs[luot.cur];
    const a = luot.ans[luot.cur];
    const n = luot.qs.length;
    const lam = soDaLam(luot);
    const hienDap = luot.cheDo === 'luyen' && a != null;
    const con = conLai(luot);
    const thoat = () => { ghiDang(); setLuot(null); setXacNhan(false); };
    return (
      <div className={st.wrap} ref={goc}>
        <div className={st.bar}>
          <div className={st.barInfo}>
            <b className={st.barTen}>{luot.ten}</b>
            <span className={st.mut}>Câu {luot.cur + 1}/{n} · đã làm {lam}</span>
          </div>
          <span className={`${st.clock} ${con <= NGUONG_DO ? st.clockLow : ''}`} aria-label={luot.han ? `Còn ${dongHo(con)}` : `Đã làm ${dongHo(luot.daDung)}`}>
            {luot.han ? dongHo(con) : dongHo(luot.daDung)}
          </span>
          <button type="button" className={st.btnMain} onClick={() => setXacNhan(true)}>Nộp bài</button>
          <div className={st.prog} aria-hidden><i style={{ width: `${(lam / n) * 100}%` }} /></div>
        </div>

        <div className={st.card}>
          <div className={st.topic}>
            <span>{q.chuDe}</span>
            {q.nguon === 'socrative' && <span className={st.lop}>đề trên lớp</span>}
            <span className={st.flex} />
            <span>{luot.cheDo === 'luyen' ? 'Luyện · chấm ngay' : 'Thi thật · chấm khi nộp'}</span>
          </div>
          <div className={`${st.q} ${q.de.length > 34 ? st.qLong : ''}`} lang="ja">{q.de}</div>
          <div className={st.opts} role="radiogroup" aria-label={`Câu ${luot.cur + 1}`}>
            {q.chon.map((c, j) => {
              const cls = hienDap ? (j === q.dung ? st.optOk : j === a ? st.optNo : st.optDim) : '';
              return (
                <button key={j} type="button" role="radio" aria-checked={a === j} className={`${st.opt} ${cls}`}
                  disabled={hienDap} onClick={() => traLoi(j)}>
                  <span className={st.k}>{hienDap && j === q.dung ? '✓' : hienDap && j === a ? '✗' : CHU[j]}</span>
                  <span lang="ja">{c}</span>
                </button>
              );
            })}
          </div>
          {hienDap && (
            <div className={`${st.giai} ${a === q.dung ? st.giaiOk : st.giaiNo}`}>
              <b>{a === q.dung ? '✓ Đúng!' : `✗ Chưa đúng — đáp án ${CHU[q.dung]}.`}</b> {q.giaiThich}
            </div>
          )}
          <div className={st.nav}>
            <button type="button" className={st.btn} disabled={luot.cur === 0} onClick={() => sang(luot.cur - 1)}><ArrowLeft size={16} /> Câu trước</button>
            <button type="button" className={`${st.btn} ${st.flag}`} aria-pressed={luot.co[luot.cur]} onClick={datCo}><Flag size={15} /> Đánh dấu</button>
            <button type="button" className={st.btnMain} onClick={tiep}>
              {luot.cur === n - 1 ? 'Xem lại / Nộp' : <>Câu tiếp <ArrowRight size={16} /></>}
            </button>
          </div>
        </div>

        <div className={st.cells} role="group" aria-label="Bảng câu hỏi">
          {luot.qs.map((_, j) => (
            <button key={j} type="button" onClick={() => sang(j)} aria-label={`Câu ${j + 1}${luot.ans[j] != null ? ', đã làm' : ''}${luot.co[j] ? ', đánh dấu' : ''}`}
              aria-current={j === luot.cur ? 'true' : undefined}
              className={`${st.cell} ${luot.cheDo === 'luyen' && luot.ans[j] != null ? (luot.ans[j] === luot.qs[j].dung ? st.cellOk : st.cellNo) : luot.ans[j] != null ? st.cellDa : ''} ${luot.co[j] ? st.cellCo : ''} ${j === luot.cur ? st.cellCur : ''}`}>
              {j + 1}
            </button>
          ))}
        </div>
        <div className={st.legend}>
          <span>■ đã làm</span><span className={st.legCo}>● đánh dấu</span><span>khung màu = câu đang xem</span>
          <span className={st.flex} />
          <span className={st.phim}>Phím 1–4 / A–D chọn · Enter câu tiếp · F đánh dấu</span>
          <button type="button" className={st.link} onClick={thoat}>{luot.khoa ? 'Lưu & thoát' : 'Thoát'}</button>
        </div>

        {xacNhan && (
          <div className={st.modal} role="dialog" aria-modal="true" aria-labelledby="dt-nop" onClick={(e) => { if (e.target === e.currentTarget) setXacNhan(false); }}>
            <div className={st.box}>
              <div className={st.boxHead}><b id="dt-nop">Nộp bài?</b><button type="button" className={st.iconBtn} aria-label="Đóng" onClick={() => setXacNhan(false)}><X size={18} /></button></div>
              <p>{loiNhacNop(luot)}</p>
              <div className={st.boxRow}>
                <button type="button" className={st.btn} onClick={() => setXacNhan(false)}>Làm tiếp</button>
                <button type="button" className={st.btnMain} onClick={nop} autoFocus>Nộp</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ───────── Kết quả ───────── */
  if (kq) {
    const { l, r } = kq;
    const lamLai = () => {
      if (l.khoa) capKho((k) => xoaDang(k, l.khoa!));
      batDau(taoLuot(l.khoa, l.ten, l.qs, l.cheDo, l.han / 60));
    };
    return (
      <div className={st.wrap} ref={goc}>
        <div className={st.card}>
          <div className={st.score}>
            <div className={st.hanko} aria-label={`${String(r.diem).replace('.', ',')} trên 10 điểm`}>
              {String(r.diem).replace('.', ',')}<small>/ 10 điểm</small>
            </div>
            <div className={st.scoreTxt}>
              <b className={st.scoreTen}>{l.ten}: đúng {r.dung}/{r.tong} câu</b>
              <span className={st.mut}>Thời gian làm {dongHo(l.daDung)}{l.han && hetGio(l) ? ' (hết giờ, tự nộp)' : ''} · {nhanXet(r.dung, r.tong)}</span>
              {l.khoa && kho.best[l.khoa] != null && <span className={st.mut}>Cao nhất đề này: {kho.best[l.khoa]}/{r.tong}</span>}
              <div className={st.row}>
                <button type="button" className={st.btnMain} onClick={lamLai}><RotateCcw size={15} /> Làm lại đề này</button>
                {r.sai.length > 0 && (
                  <button type="button" className={st.btn} onClick={() => batDau(taoLuot(null, `${l.ten.replace(/ · câu sai$/, '')} · câu sai`, r.sai.map((s) => s.q), l.cheDo, 0))}>
                    Làm lại {r.sai.length} câu sai
                  </button>
                )}
                <button type="button" className={st.btn} onClick={() => setKq(null)}>Về danh sách đề</button>
              </div>
            </div>
          </div>
        </div>

        <div className={st.h}>Điểm theo chủ đề</div>
        <div className={st.tb}>
          {r.theoChuDe.map((c) => {
            const p = (c.dung / c.tong) * 100;
            return (
              <div key={c.chuDe} className={st.tr}>
                <span>{c.chuDe}</span>
                <span className={st.m}><i className={p < 60 ? st.mLo : ''} style={{ width: `${p}%` }} /></span>
                <span className={st.num}>{c.dung}/{c.tong}</span>
              </div>
            );
          })}
        </div>

        <div className={st.h}>{r.sai.length ? `Câu sai và giải thích (${r.sai.length})` : 'Không sai câu nào 🎉'}</div>
        {r.sai.map(({ i, q, chon }) => (
          <div key={i} className={st.wrong}>
            <div className={st.topic}><span>Câu {i + 1} · {q.chuDe}</span>{q.nguon === 'socrative' && <span className={st.lop}>đề trên lớp</span>}</div>
            <div className={st.wq} lang="ja">{q.de}</div>
            <div className={st.wa}>
              Đáp án: <b lang="ja">{CHU[q.dung]}. {q.chon[q.dung]}</b>
              {chon != null ? <> · bạn chọn: <s lang="ja">{CHU[chon]}. {q.chon[chon]}</s></> : <> · <em>bỏ trống</em></>}
            </div>
            <div className={st.giai}>{q.giaiThich}</div>
          </div>
        ))}
      </div>
    );
  }

  /* ───────── Chọn đề ───────── */
  const dsDe = de[chonBai] ?? [];
  return (
    <div className={st.wrap} ref={goc}>
      <p className={st.intro}>
        Năm đề cho mỗi bài, mỗi đề <b>50 câu khác nhau</b>, hiện từng câu một như Socrative. Câu đề thật trên lớp được rải đều vào các đề.
      </p>
      {dsBai.length > 1 && (
        <div className={st.row} role="group" aria-label="Chọn bài">
          <span className={st.lbl}>Bài</span>
          {dsBai.map((n) => (
            <button key={n} type="button" className={st.pill} aria-pressed={chonBai === n} onClick={() => setChonBai(n)}>Bài {n}</button>
          ))}
        </div>
      )}
      <div className={st.row} role="group" aria-label="Chế độ">
        <span className={st.lbl}>Chế độ</span>
        <button type="button" className={st.pill} aria-pressed={cheDo === 'thi'} onClick={() => setCheDo('thi')}>Thi thật · chấm khi nộp</button>
        <button type="button" className={st.pill} aria-pressed={cheDo === 'luyen'} onClick={() => setCheDo('luyen')}>Luyện · chấm ngay từng câu</button>
      </div>
      <div className={st.row} role="group" aria-label="Thời gian">
        <span className={st.lbl}>Thời gian</span>
        {THOI_GIAN.map((p) => (
          <button key={p} type="button" className={st.pill} aria-pressed={phut === p} onClick={() => setPhut(p)}>{p ? `${p} phút` : 'Không giới hạn'}</button>
        ))}
      </div>
      <div className={st.grid}>
        {dsDe.map((d, i) => {
          const khoa = `${chonBai}-${i}`;
          const best = kho.best[khoa];
          const dang = tiepTuc(kho.dang[khoa], d);
          return (
            <button key={khoa} type="button" className={st.de} onClick={() => moDe(chonBai, i)}>
              <b>Đề {i + 1}</b>
              <span className={st.mut}>{d.length} câu · {new Set(d.map((c) => c.chuDe)).size} chủ đề</span>
              {dang && <span className={st.dang}>Đang làm dở: {soDaLam(dang)}/{d.length}</span>}
              <span className={st.stamp}>{best != null ? `Cao nhất: ${best}/${d.length}` : 'Chưa làm'}</span>
            </button>
          );
        })}
      </div>
      <p className={st.note}>
        Mẹo: phím <b>1–4</b> hoặc <b>A–D</b> để chọn, <b>Enter</b> sang câu tiếp, <b>F</b> đánh dấu câu. Đang làm dở mà thoát thì lần sau
        mở lại vẫn tiếp tục được trên máy này (chế độ + thời gian giữ như lúc bắt đầu).
      </p>
    </div>
  );
}
