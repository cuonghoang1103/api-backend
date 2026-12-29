'use client';

/**
 * 📝 Đề thi 50 câu — phòng thi kiểu Socrative / Exam Room trong khối Kiểm tra Dekiru (09/12/2026).
 *
 * Người học (JPD113) vừa thi trắc nghiệm Bài 1–2 trên lớp được 5,2 — muốn luyện như thi thật: chọn Bài → Đề 1–5
 * (50 câu, 5 đề không trùng câu); Thi thật (chấm khi nộp) hoặc Luyện (chấm ngay + giải thích); 15/25/40 phút hoặc
 * không giới hạn, hết giờ tự nộp; từng câu một, đánh dấu ⚑, lưới 50 ô; kết quả /10 + điểm theo chủ đề + câu sai.
 * Logic thuần ở deThiThuan.ts (có test). Điểm cao nhất + bài làm dở lưu trên máy (localStorage).
 *
 * 10/12/2026 — dùng lại cho "Thi thử cuối kỳ theo khuôn cô" (ThiThuKhuon.tsx): câu có `nghe` ⇒ nút ▶ (Thi: tối đa 2 lần,
 * lời thoại hiện sau khi nộp), `doan` ⇒ đoạn đọc hiểu, `diem` ⇒ chấm theo trọng số, `phan` ⇒ bảng điểm theo phần. Đề cũ
 * không có các trường đó ⇒ giao diện y như trước. Prop tuỳ chọn: thời gian, tên đề, tiền tố khoá lưu, lời giới thiệu.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Flag, RotateCcw, Volume2, X } from 'lucide-react';
import type { CauDeThi } from '../types';
import { play, stopAudio, type Clip } from '../audio';
import {
  NGUONG_DO, SO_LAN_NGHE, THOI_GIAN, cham, chonDapAn, conLai, conLuotNghe, diemCau, docKhoDT, dongHo, ghiKhoDT, ghiNghe, ghiNop,
  hetGio, luuDang, soDaLam, tachNghe, taoLuot, tiepTuc, tongDiem, xoaDang,
  type CheDoThi, type KetQuaThi, type KhoDT, type LuotThi,
} from './deThiThuan';
import { useImKhiThi } from '@/lib/amThanhHoc';
import { baoHoc } from '@/components/cuongmini/gan/baoHoc';
import { useNutNoiStore } from '@/components/cuongmini/nutNoiStore';
import st from './dethi.module.css';
import { useChuNhat } from '../chu/useChuNhat';
import { Dam } from '../chu/nen';

const CHU = 'ABCD';
// Người dẫn (đọc số câu + câu hỏi) dùng giọng Nhật thứ hai — giọng `dan` của khoá là người dẫn TIẾNG ANH (IELTS).
const GIONG = { nu: 'ja-nu', nam: 'ja-nam', dan: 'ja2-nu' } as const;
const NHAN_VAI = { nu: '女', nam: '男', dan: '' } as const;

/** Phát lời nghe của một câu: mỗi dòng một đoạn, đúng giọng vai, nghỉ ngắn giữa các dòng (như băng đề thi). */
function phatNghe(nghe: string, onEnd: () => void) {
  const clips: Clip[] = tachNghe(nghe).map((d) => ({ text: d.text, voice: GIONG[d.vai], toc: 0.9, congKhai: true }));
  void play(clips, onEnd, { gapMs: 450 });
}

/** Lời thoại (hiện sau khi nộp / sau khi chọn ở chế độ Luyện). */
function LoiNghe({ nghe }: { nghe: string }) {
  return (
    <div className={st.loiNghe} lang="ja">
      {tachNghe(nghe).map((d, k) => (
        <div key={k}>{NHAN_VAI[d.vai] ? <b>{NHAN_VAI[d.vai]}：</b> : null}{d.text}</div>
      ))}
    </div>
  );
}

export default function DeThi50({
  de, bai, thoiGian = THOI_GIAN, phutMacDinh = 25, tienToKhoa = '', tenDe, gioiThieu,
}: {
  de: Record<number, CauDeThi[][]>;
  bai: number[];
  /** Các mức thời gian (phút, 0 = không giới hạn). */
  thoiGian?: readonly number[];
  phutMacDinh?: number;
  /** Tiền tố khoá lưu (điểm cao nhất, bài dở) — bộ đề khác dùng tiền tố riêng để không đè lên "Bài n · Đề i". */
  tienToKhoa?: string;
  tenDe?: (bai: number, i: number) => string;
  gioiThieu?: ReactNode;
}) {
  const cx = useChuNhat();
  const dsBai = useMemo(() => bai.filter((n) => de[n]?.length), [de, bai]);
  const [chonBai, setChonBai] = useState(dsBai[0] ?? 1);
  const [cheDo, setCheDo] = useState<CheDoThi>('thi');
  const [phut, setPhut] = useState<number>(phutMacDinh);
  const [dangNghe, setDangNghe] = useState(false);
  const ten = (n: number, i: number) => (tenDe ? tenDe(n, i) : cx.deTen(n, i + 1));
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
    const khoa = `${tienToKhoa}${n}-${i}`;
    const qs = de[n][i];
    const dang = tiepTuc(kho.dang[khoa], qs);
    batDau(dang ? { ...dang, ten: ten(n, i) } : taoLuot(khoa, ten(n, i), qs, cheDo, phut));
  };

  const nop = useCallback(() => {
    const l = luotRef.current;
    if (!l) return;
    const r = cham(l);
    stopAudio();
    capKho((k) => ghiNop(k, l, r));
    setXacNhan(false);
    setLuot(null);
    setKq({ l, r });
    if (l.cheDo === 'luyen') baoHoc('xong', { diem: r.tong ? r.dung / r.tong : 0 });
    veDau();
  }, []);

  // Đồng hồ: cộng dồn thời gian thật giữa hai nhịp (tab ẩn vẫn tính — như phòng thi). Hết giờ ⇒ tự nộp.
  const dangThi = !!luot;
  useImKhiThi(dangThi);
  /* Thi thật: CuongMini lui đi và im hẳn tới khi nộp. */
  const thiThat = luot?.cheDo === 'thi'; const doiManDay = useNutNoiStore((s) => s.doiManDay);
  useEffect(() => { if (!thiThat) return; doiManDay(1); return () => doiManDay(-1); }, [thiThat, doiManDay]);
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
  const moc = luot ? `${luot.ans.join(',')}|${luot.co.join(',')}|${luot.cur}|${luot.nghe?.join(',') ?? ''}|${Math.floor(luot.daDung / 10)}` : '';
  useEffect(() => { if (moc) ghiDang(); }, [moc, ghiDang]);
  useEffect(() => {
    window.addEventListener('pagehide', ghiDang);
    return () => { window.removeEventListener('pagehide', ghiDang); ghiDang(); };
  }, [ghiDang]);

  // Sang câu khác ⇒ tắt tiếng câu đang nghe (như đề thật: mỗi câu một đoạn băng).
  const sang = (i: number) => {
    if (dangNghe) stopAudio();
    setLuot((l) => (l ? { ...l, cur: Math.max(0, Math.min(l.qs.length - 1, i)) } : l));
  };
  const nghe = () => {
    const l = luotRef.current;
    const q = l?.qs[l.cur];
    if (!l || !q?.nghe || conLuotNghe(l, l.cur) <= 0) return;
    setLuot(ghiNghe(l, l.cur));
    phatNghe(q.nghe, () => setDangNghe(false));
    setDangNghe(true);
  };
  useEffect(() => () => stopAudio(), []);
  const tiep = () => {
    if (!luot) return;
    if (luot.cur < luot.qs.length - 1) sang(luot.cur + 1); else setXacNhan(true);
  };
  const traLoi = (j: number) => {
    /* Chế độ luyện báo đúng sai ngay từng câu thì CuongMini cũng vui theo; thi thật thì im. */
    if (luot?.cheDo === 'luyen' && luot.ans[luot.cur] == null) baoHoc(j === luot.qs[luot.cur].dung ? 'dung' : 'sai', { cau: `de50-${luot.ten}-${luot.cur}` });
    setLuot((l) => (l ? chonDapAn(l, j) : l));
  };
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
    const conNghe = conLuotNghe(luot, luot.cur);
    const thoat = () => { stopAudio(); ghiDang(); setLuot(null); setXacNhan(false); };
    return (
      <div className={st.wrap} ref={goc}>
        <div className={st.bar}>
          <div className={st.barInfo}>
            <b className={st.barTen}>{luot.ten}</b>
            <span className={st.mut}>{cx.cauDaLam(luot.cur + 1, n, lam)}</span>
          </div>
          <span className={`${st.clock} ${con <= NGUONG_DO ? st.clockLow : ''}`} aria-label={luot.han ? cx.conGio(dongHo(con)) : cx.daGio(dongHo(luot.daDung))}>
            {luot.han ? dongHo(con) : dongHo(luot.daDung)}
          </span>
          <button type="button" className={st.btnMain} onClick={() => setXacNhan(true)}>{cx.nopBai}</button>
          <div className={st.prog} aria-hidden><i style={{ width: `${(lam / n) * 100}%` }} /></div>
        </div>

        <div className={st.card}>
          <div className={st.topic}>
            <span>{q.chuDe}</span>
            {diemCau(q) !== 1 && <span className={st.lop}>{cx.diem(diemCau(q))}</span>}
            <span className={st.flex} />
            <span>{luot.cheDo === 'luyen' ? cx.luyenChamNgay : cx.thiChamNop}</span>
          </div>
          {q.doan && <div className={st.doan} lang="ja">{q.doan}</div>}
          {q.nghe && (
            <div className={st.ngheRow}>
              <button type="button" className={st.btn} onClick={nghe} disabled={dangNghe || conNghe <= 0}>
                <Volume2 size={16} /> {dangNghe ? cx.dangPhat : conNghe === Infinity ? cx.ngheNut : conNghe > 0 ? cx.ngheCon(conNghe, SO_LAN_NGHE) : cx.ngheDu}
              </button>
              <span className={st.mut}>{cx.docTruocNghe}{luot.cheDo === 'thi' ? ` ${cx.loiThoaiSau}` : ''}</span>
            </div>
          )}
          <div className={`${st.q} ${q.de.length > 34 || q.doan ? st.qLong : ''}`} lang="ja">{q.de}</div>
          <div className={st.opts} role="radiogroup" aria-label={cx.cauSo(luot.cur + 1)}>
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
              <b>{a === q.dung ? cx.dungCham : cx.saiDapAn(CHU[q.dung])}</b> {q.giaiThich}
              {q.nghe && <LoiNghe nghe={q.nghe} />}
            </div>
          )}
          <div className={st.nav}>
            <button type="button" className={st.btn} disabled={luot.cur === 0} onClick={() => sang(luot.cur - 1)}><ArrowLeft size={16} /> {cx.cauTruoc}</button>
            <button type="button" className={`${st.btn} ${st.flag}`} aria-pressed={luot.co[luot.cur]} onClick={datCo}><Flag size={15} /> {cx.danhDau}</button>
            <button type="button" className={st.btnMain} onClick={tiep}>
              {luot.cur === n - 1 ? cx.xemLaiNop : <>{cx.cauTiep} <ArrowRight size={16} /></>}
            </button>
          </div>
        </div>

        <div className={st.cells} role="group" aria-label={cx.bangCau}>
          {luot.qs.map((_, j) => (
            <button key={j} type="button" onClick={() => sang(j)} aria-label={cx.oCau(j + 1, luot.ans[j] != null, !!luot.co[j])}
              aria-current={j === luot.cur ? 'true' : undefined}
              className={`${st.cell} ${luot.cheDo === 'luyen' && luot.ans[j] != null ? (luot.ans[j] === luot.qs[j].dung ? st.cellOk : st.cellNo) : luot.ans[j] != null ? st.cellDa : ''} ${luot.co[j] ? st.cellCo : ''} ${j === luot.cur ? st.cellCur : ''}`}>
              {j + 1}
            </button>
          ))}
        </div>
        <div className={st.legend}>
          <span>{cx.chuDaLam}</span><span className={st.legCo}>{cx.chuDanhDau}</span><span>{cx.chuDangXem}</span>
          <span className={st.flex} />
          <span className={st.phim}>{cx.phimTat}</span>
          <button type="button" className={st.link} onClick={thoat}>{luot.khoa ? cx.luuThoat : cx.thoat}</button>
        </div>

        {xacNhan && (
          <div className={st.modal} role="dialog" aria-modal="true" aria-labelledby="dt-nop" onClick={(e) => { if (e.target === e.currentTarget) setXacNhan(false); }}>
            <div className={st.box}>
              <div className={st.boxHead}><b id="dt-nop">{cx.nopHoi}</b><button type="button" className={st.iconBtn} aria-label={cx.dong} onClick={() => setXacNhan(false)}><X size={18} /></button></div>
              <p>{cx.nhacNop(luot)}</p>
              <div className={st.boxRow}>
                <button type="button" className={st.btn} onClick={() => setXacNhan(false)}>{cx.lamTiep}</button>
                <button type="button" className={st.btnMain} onClick={nop} autoFocus>{cx.nop}</button>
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
            <div className={st.hanko} aria-label={cx.diemMuoi(r.diem)}>
              {cx.thap(r.diem)}<small>{cx.tren10}</small>
            </div>
            <div className={st.scoreTxt}>
              <b className={st.scoreTen}>{l.ten}: {cx.kqCau(r.dung, r.tong)}{r.diemToi !== r.tong ? ` · ${cx.diemTren(r.diemDat, r.diemToi)}` : ''}</b>
              <span className={st.mut}>{cx.thoiGianLam(dongHo(l.daDung), !!l.han && hetGio(l))} · {cx.nhanXet(r.dung, r.tong)}</span>
              {l.khoa && kho.best[l.khoa] != null && <span className={st.mut}>{cx.caoNhatDe(`${kho.best[l.khoa]}/${r.diemToi}`, r.diemToi !== r.tong)}</span>}
              <div className={st.row}>
                <button type="button" className={st.btnMain} onClick={lamLai}><RotateCcw size={15} /> {cx.lamLaiDe}</button>
                {r.sai.length > 0 && (
                  <button type="button" className={st.btn} onClick={() => batDau(taoLuot(null, `${l.ten.replace(/ · (?:câu sai|missed questions)$/, '')} · ${cx.cauSaiDuoi}`, r.sai.map((s) => s.q), l.cheDo, 0))}>
                    {cx.lamLaiSai(r.sai.length)}
                  </button>
                )}
                <button type="button" className={st.btn} onClick={() => setKq(null)}>{cx.veDsDe}</button>
              </div>
            </div>
          </div>
        </div>

        {r.theoPhan.length > 0 && (<>
          <div className={st.h}>{cx.diemPhan}</div>
          <div className={st.tb}>
            {r.theoPhan.map((p) => {
              const pt = p.diemToi ? (p.diemDat / p.diemToi) * 100 : 0;
              return (
                <div key={p.phan} className={st.tr}>
                  <span>{p.phan} <span className={st.mut}>({p.dung}/{p.tong})</span></span>
                  <span className={st.m}><i className={pt < 60 ? st.mLo : ''} style={{ width: `${pt}%` }} /></span>
                  <span className={st.num}>{p.diemDat}/{p.diemToi}</span>
                </div>
              );
            })}
          </div>
        </>)}

        <div className={st.h}>{cx.diemChuDe}</div>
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

        {l.qs.some((q) => q.nghe) && (
          <details className={`${st.note} ${st.tatCaNghe}`}>
            <summary>🎧 {cx.xemLoiThoai(l.qs.filter((q) => q.nghe).length)}</summary>
            {l.qs.map((q, i) => q.nghe ? (
              <div key={i}>
                <b>{cx.cauSo(i + 1)}</b> · {q.de} — {cx.dapAnNho} <b lang="ja">{CHU[q.dung]}. {q.chon[q.dung]}</b>
                <LoiNghe nghe={q.nghe} />
              </div>
            ) : null)}
          </details>
        )}

        <div className={st.h}>{r.sai.length ? cx.cauSaiGiai(r.sai.length) : cx.khongSai}</div>
        {r.sai.map(({ i, q, chon }) => (
          <div key={i} className={st.wrong}>
            <div className={st.topic}><span>{cx.cauSo(i + 1)} · {q.chuDe}</span>{diemCau(q) !== 1 && <span className={st.lop}>{cx.diem(diemCau(q))}</span>}</div>
            {q.doan && <div className={st.doan} lang="ja">{q.doan}</div>}
            <div className={st.wq} lang="ja">{q.de}</div>
            {q.nghe && <LoiNghe nghe={q.nghe} />}
            <div className={st.wa}>
               {cx.dapAn} <b lang="ja">{CHU[q.dung]}. {q.chon[q.dung]}</b>
              {chon != null ? <> · {cx.banChon} <s lang="ja">{CHU[chon]}. {q.chon[chon]}</s></> : <> · <em>{cx.boTrong}</em></>}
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
      {gioiThieu ?? (
        <p className={st.intro}>
          <Dam t={cx.deMo} />
        </p>
      )}
      {dsBai.length > 1 && (
        <div className={st.row} role="group" aria-label={cx.chonBai}>
          <span className={st.lbl}>{cx.baiNhan}</span>
          {dsBai.map((n) => (
            <button key={n} type="button" className={st.pill} aria-pressed={chonBai === n} onClick={() => setChonBai(n)}>{cx.bai(n)}</button>
          ))}
        </div>
      )}
      <div className={st.row} role="group" aria-label={cx.cheDo}>
        <span className={st.lbl}>{cx.cheDo}</span>
        <button type="button" className={st.pill} aria-pressed={cheDo === 'thi'} onClick={() => setCheDo('thi')}>{cx.thiChamNop}</button>
        <button type="button" className={st.pill} aria-pressed={cheDo === 'luyen'} onClick={() => setCheDo('luyen')}>{cx.luyenTungCau}</button>
      </div>
      <div className={st.row} role="group" aria-label={cx.thoiGian}>
        <span className={st.lbl}>{cx.thoiGian}</span>
        {thoiGian.map((p) => (
          <button key={p} type="button" className={st.pill} aria-pressed={phut === p} onClick={() => setPhut(p)}>{p ? cx.phut(p) : cx.khongGioiHan}</button>
        ))}
      </div>
      <div className={st.grid}>
        {dsDe.map((d, i) => {
          const khoa = `${tienToKhoa}${chonBai}-${i}`;
          const best = kho.best[khoa];
          const dang = tiepTuc(kho.dang[khoa], d);
          const toi = tongDiem(d);
          return (
            <button key={khoa} type="button" className={st.de} onClick={() => moDe(chonBai, i)}>
              <b>{cx.de(i + 1)}</b>
              <span className={st.mut}>{cx.soCau(d.length)}{toi !== d.length ? ` · ${cx.diem(toi)}` : ''} · {cx.soChuDe(new Set(d.map((c) => c.chuDe)).size)}</span>
              {dang && <span className={st.dang}>{cx.dangDo(soDaLam(dang), d.length)}</span>}
              <span className={st.stamp}>{best != null ? cx.caoNhat(best, toi) : cx.chuaLam}</span>
            </button>
          );
        })}
      </div>
      <p className={st.note}>
        <Dam t={cx.deMeo} />
      </p>
    </div>
  );
}
