'use client';

/**
 * 🗂️ Ngân hàng câu luyện — "Kiểm tra Bài N" khoá Dekiru (07/12/2026).
 *
 * Người học (sinh viên JPD113): "mỗi bài có đủ loại kiểm tra, NHIỀU câu để ôn tới 100%". Một khối gộp được nhiều bài
 * (`bai: [1, 2, 3]` cho trang ôn tổng). Bốn cách làm: xáo 20 câu · làm hết (xáo) · câu chưa thuộc · làm lại câu sai.
 * Mỗi câu có giải thích; trả lời sai ⇒ câu vào hộp "câu sai" tới khi làm lại đúng. Tiến độ lưu trên máy (localStorage).
 *
 * 10/12/2026: Bài 3–10 thêm 3 đề/bài (deThiB310.ts); khối chỉ có đề (Bài 4–10, chưa có ngân hàng) ⇒ hiện thẳng đề.
 * 09/12/2026: thẻ "📝 Đề thi 50 câu" (DeThi50.tsx — phòng thi kiểu Socrative) cho bài có đề (dekiru/bai/deThiB12.ts,
 * tải chậm). Khối gộp nhiều bài ⇒ chọn bài trong phòng thi.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Volume2, RotateCcw, Check, X, ArrowRight } from 'lucide-react';
import type { Block, CauDeThi, CauNH, LoaiNH } from '../types';
import { Inline } from '../Blocks';
import { play } from '../audio';
import { chamCau } from './chamCau';
import {
  TEN_LOAI, THU_TU_LOAI, chuDoc, daThuoc, dangSai, docKho, ghiKho, ghiLuotNH, gonGhep, khoaCauNH, xao,
  type KhoNH, type MucNH,
} from './nganHangThuan';
import DeThi50 from './DeThi50';
import st from './nganhang.module.css';
import { useChuNhat } from '../chu/useChuNhat';

type CheDo = 'xao20' | 'het' | 'chua' | 'sai';
type Phien = { ds: MucNH[]; i: number; kq: (boolean | null)[]; tuyChon: string[][]; manh: number[][] };

export default function NganHang({ b }: { b: Extract<Block, { t: 'nganHang' }> }) {
  const cx = useChuNhat();
  const [kho0, setKho0] = useState<Record<number, CauNH[]> | null>(null);
  const [loi, setLoi] = useState(false);
  useEffect(() => {
    let song = true;
    import('@/app/language/[code]/dekiru/bai/nganHangB13')
      .then((m) => { if (song) setKho0(m.NGAN_HANG); })
      .catch(() => { if (song) setLoi(true); });
    return () => { song = false; };
  }, []);
  // Đề thi 50 câu: tải chậm riêng (chỉ Bài 1–2 có đề); hỏng ⇒ chỉ ẩn thẻ đề thi, ngân hàng vẫn chạy.
  const [deThi, setDeThi] = useState<Record<number, CauDeThi[][]> | null>(null);
  useEffect(() => {
    let song = true;
    // Bài 1–2: 5 đề (deThiB12) · Bài 3–10: 3 đề (deThiB310, 10/12/2026) — chỉ tải tệp của bài khối này cần.
    Promise.all([
      b.bai.some((n) => n <= 2) ? import('@/app/language/[code]/dekiru/bai/deThiB12').then((m) => m.DE_THI) : {},
      b.bai.some((n) => n >= 3 && n <= 10) ? import('@/app/language/[code]/dekiru/bai/deThiB310').then((m) => m.DE_THI) : {},
    ])
      .then(([a, c]) => { if (song) setDeThi({ ...a, ...c }); })
      .catch(() => { /* không có đề thì thôi */ });
    return () => { song = false; };
  }, [b.bai]);
  const baiCoDe = useMemo(() => (deThi ? b.bai.filter((n) => deThi[n]?.length) : []), [deThi, b.bai]);
  const [the, setThe] = useState<'nh' | 'de'>('nh');
  const chiDe = !!kho0 && b.bai.every((n) => !kho0[n]?.length);

  const tatCa: MucNH[] = useMemo(
    () => (kho0 ? b.bai.flatMap((n) => (kho0[n] ?? []).map((c) => ({ khoa: khoaCauNH(n, c), bai: n, c }))) : []),
    [kho0, b.bai],
  );
  const [kho, setKho] = useState<KhoNH>({});
  useEffect(() => { setKho(docKho()); }, []);

  const [chonBai, setChonBai] = useState<number[]>(b.bai);
  const [chonLoai, setChonLoai] = useState<LoaiNH[]>([]);
  const loc = useMemo(
    () => tatCa.filter((m) => chonBai.includes(m.bai) && (!chonLoai.length || chonLoai.includes(m.c.l))),
    [tatCa, chonBai, chonLoai],
  );
  const demLoai = useMemo(() => {
    const d = new Map<LoaiNH, { n: number; thuoc: number }>();
    for (const m of tatCa.filter((x) => chonBai.includes(x.bai))) {
      const o = d.get(m.c.l) ?? { n: 0, thuoc: 0 };
      o.n += 1;
      if (daThuoc(kho, m.khoa)) o.thuoc += 1;
      d.set(m.c.l, o);
    }
    return d;
  }, [tatCa, chonBai, kho]);
  const soThuoc = loc.filter((m) => daThuoc(kho, m.khoa)).length;
  const soSai = loc.filter((m) => dangSai(kho, m.khoa)).length;
  const pt = loc.length ? Math.round((soThuoc / loc.length) * 100) : 0;

  const [phien, setPhien] = useState<Phien | null>(null);

  const batDau = useCallback((cd: CheDo, nguon?: MucNH[]) => {
    let ds = nguon ?? loc;
    if (!nguon) {
      if (cd === 'chua') ds = ds.filter((m) => !daThuoc(kho, m.khoa));
      if (cd === 'sai') ds = ds.filter((m) => dangSai(kho, m.khoa));
    }
    ds = xao(ds);
    if (cd === 'xao20') ds = ds.slice(0, 20);
    if (!ds.length) return;
    setPhien({
      ds,
      i: 0,
      kq: ds.map(() => null),
      tuyChon: ds.map((m) => (m.c.k === 'chon' ? xao([m.c.dung, ...m.c.sai]) : [])),
      manh: ds.map((m) => (m.c.k === 'ghep' ? xao(m.c.chips.map((_, j) => j)) : [])),
    });
  }, [loc, kho]);

  const traLoi = (dung: boolean) => {
    if (!phien || phien.kq[phien.i] !== null) return;
    const kq = [...phien.kq];
    kq[phien.i] = dung;
    const moi = ghiLuotNH(docKho(), phien.ds[phien.i].khoa, dung);
    ghiKho(moi);
    setKho(moi);
    setPhien({ ...phien, kq });
  };

  if (loi) return <div className={st.box}>{cx.loiNganHang}</div>;
  if (!kho0) return <div className={st.box} aria-busy="true">{cx.dangTaiNh}</div>;

  const hetPhien = phien && phien.i >= phien.ds.length;

  return (
    <section className={st.root} aria-label={b.title ?? cx.nganHangTen}>
      <div className={st.head}>
        <div className={st.title}>🗂️ {b.title ?? cx.nganHangTen}</div>
        <div className={st.sub}>{chiDe ? cx.de50Mo : cx.nhMo(tatCa.length)}</div>
      </div>

      {baiCoDe.length > 0 && !phien && !chiDe && (
        <div className={st.tabs} role="tablist" aria-label={cx.kieuLuyen}>
          <button type="button" role="tab" aria-selected={the === 'nh'} className={st.tab} onClick={() => setThe('nh')}>
            🗂️ {cx.nhTab}<small>{cx.nhTabPhu}</small>
          </button>
          <button type="button" role="tab" aria-selected={the === 'de'} className={st.tab} onClick={() => setThe('de')}>
            📝 {cx.deTab}<small>{cx.deTabPhu(baiCoDe.reduce((t, n) => t + (deThi?.[n]?.length ?? 0), 0))}</small>
          </button>
        </div>
      )}

      {(the === 'de' || chiDe) && deThi && baiCoDe.length > 0 ? <DeThi50 de={deThi} bai={baiCoDe} />
        : chiDe ? <div className={st.box} aria-busy="true">{cx.dangTaiDe}</div> : (<>
      <div className={st.stats}>
        <div className={st.statWide}>
          <b>{pt}%</b>
          <small>{cx.thuocChon(soThuoc, loc.length)}</small>
          <div className={st.bar}><i style={{ width: `${pt}%` }} /></div>
        </div>
        <div className={st.stat}><b>{soSai}</b><small>{cx.cauDangSai}</small></div>
        <div className={st.stat}><b>{loc.length - soThuoc}</b><small>{cx.chuaThuocNho}</small></div>
      </div>

      {!phien && (
        <>
          <div className={st.filters}>
            {b.bai.length > 1 && (
              <div className={st.fRow}>
                <span className={st.fLbl}>{cx.baiNhan}</span>
                {b.bai.map((n) => (
                  <button key={n} type="button" className={st.chip} aria-pressed={chonBai.includes(n)}
                    onClick={() => setChonBai((x) => (x.includes(n) ? (x.length > 1 ? x.filter((y) => y !== n) : x) : [...x, n].sort()))}>
                    {cx.bai(n)}
                  </button>
                ))}
              </div>
            )}
            <div className={st.fRow}>
              <span className={st.fLbl}>{cx.loaiCau}</span>
              <button type="button" className={st.chip} aria-pressed={!chonLoai.length} onClick={() => setChonLoai([])}>{cx.tatCa}</button>
              {THU_TU_LOAI.filter((l) => demLoai.has(l)).map((l) => {
                const d = demLoai.get(l)!;
                return (
                  <button key={l} type="button" className={st.chip} aria-pressed={chonLoai.includes(l)}
                    onClick={() => setChonLoai((x) => (x.includes(l) ? x.filter((y) => y !== l) : [...x, l]))}>
                    {TEN_LOAI[l].icon} {cx.loaiNh[l]}<small>{d.thuoc}/{d.n}</small>
                  </button>
                );
              })}
            </div>
          </div>
          <div className={st.modes}>
            <button type="button" className={st.mode} onClick={() => batDau('xao20')} disabled={!loc.length}>
              <span>🎲</span>{cx.xao20}<small>{cx.xao20Phu}</small>
            </button>
            <button type="button" className={st.mode} onClick={() => batDau('het')} disabled={!loc.length}>
              <span>📚</span>{cx.lamHet(loc.length)}<small>{cx.lamHetPhu}</small>
            </button>
            <button type="button" className={st.mode} onClick={() => batDau('chua')} disabled={loc.length === soThuoc}>
              <span>🎯</span>{cx.cauChuaThuoc}<small>{cx.soCau(loc.length - soThuoc)}</small>
            </button>
            <button type="button" className={st.mode} onClick={() => batDau('sai')} disabled={!soSai}>
              <span>🔁</span>{cx.lamLaiCauSai}<small>{cx.soCau(soSai)}</small>
            </button>
          </div>
          {pt === 100 && loc.length > 0 && <div className={`${st.res} ${st.resOk}`}>{cx.thuoc100}</div>}
          <div className={st.footRow}>
            <button type="button" className={st.ghost} onClick={() => {
              if (!window.confirm(cx.xoaChonHoi)) return;
              const moi = { ...docKho() };
              for (const m of loc) delete moi[m.khoa];
              ghiKho(moi);
              setKho(moi);
            }}><RotateCcw size={14} /> {cx.xoaChon}</button>
          </div>
        </>
      )}

      {phien && !hetPhien && (
        <TheCau
          key={`${phien.i}-${phien.ds[phien.i].khoa}`}
          m={phien.ds[phien.i]}
          so={phien.i + 1}
          tong={phien.ds.length}
          kq={phien.kq}
          tuyChon={phien.tuyChon[phien.i]}
          manh={phien.manh[phien.i]}
          daTraLoi={phien.kq[phien.i]}
          onTraLoi={traLoi}
          onTiep={() => setPhien((p) => (p ? { ...p, i: p.i + 1 } : p))}
          onThoat={() => setPhien(null)}
        />
      )}

      {phien && hetPhien && (
        <KetThuc phien={phien} onLai={(ds) => batDau('het', ds)} onVe={() => setPhien(null)} />
      )}
      </>)}
    </section>
  );
}

function TheCau({ m, so, tong, kq, tuyChon, manh, daTraLoi, onTraLoi, onTiep, onThoat }: {
  m: MucNH; so: number; tong: number; kq: (boolean | null)[]; tuyChon: string[]; manh: number[];
  daTraLoi: boolean | null; onTraLoi: (d: boolean) => void; onTiep: () => void; onThoat: () => void;
}) {
  const cx = useChuNhat();
  const c = m.c;
  const nghe = 'nghe' in c ? c.nghe : undefined;
  const [chon, setChon] = useState<string | null>(null);
  const [go, setGo] = useState('');
  const [ghiGo, setGhiGo] = useState('');
  const [xep, setXep] = useState<number[]>([]);
  const xong = daTraLoi !== null;

  useEffect(() => {
    if (nghe) void play({ text: chuDoc(nghe) });
  }, [nghe]);
  useEffect(() => {
    if (!xong) return;
    const f = (e: KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); onTiep(); } };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [xong, onTiep]);

  const kiemGo = () => {
    if (c.k !== 'go' || xong) return;
    const r = chamCau(go, c.dap, c.alt ?? []);
    setGhiGo(r.kq === 'gan' ? (r.ghi ? cx.ghiCham[r.ghi] ?? r.ghi : cx.ganDung) : '');
    onTraLoi(r.kq === 'dung');
  };
  const kiemGhep = () => {
    if (c.k !== 'ghep' || xong) return;
    const cua = gonGhep(xep.map((j) => c.chips[j]));
    onTraLoi([c.dap, ...(c.alt ?? [])].some((d) => gonGhep(d) === cua));
  };

  return (
    <div className={st.card}>
      <div className={st.cardHead}>
        <span className={st.tag}>{TEN_LOAI[c.l].icon} {cx.loaiNh[c.l]}{c.pt ? ` · ポイント ${c.pt}` : ''} · {cx.bai(m.bai)}</span>
        <span>{cx.cauTren(so, tong)}</span>
      </div>
      {tong <= 24 ? (
        <div className={st.dots} aria-hidden>
          {kq.map((x, j) => <i key={j} data-k={j === so - 1 ? 'cur' : x === true ? 'ok' : x === false ? 'no' : ''} />)}
        </div>
      ) : (
        <div className={st.bar} aria-hidden><i style={{ width: `${Math.round(((so - 1) / tong) * 100)}%` }} /></div>
      )}

      <div className={st.q}><Inline text={c.q} /></div>
      {nghe && (
        <div className={st.row}>
          <button type="button" className={st.btn} onClick={() => play({ text: chuDoc(nghe) })}><Volume2 size={16} /> {cx.ngheLai}</button>
          {xong && <span className={st.jp}><Inline text={nghe} /></span>}
        </div>
      )}

      {c.k === 'chon' && (
        <div className={st.opts}>
          {tuyChon.map((o) => {
            const laDung = o === c.dung;
            const cls = !xong ? '' : laDung ? st.optOk : o === chon ? st.optNo : st.optDim;
            return (
              <button key={o} type="button" className={`${st.opt} ${cls}`} disabled={xong}
                onClick={() => { setChon(o); onTraLoi(laDung); }}>
                <Inline text={o} />
                {xong && laDung && <Check size={16} className={st.optIcon} />}
                {xong && !laDung && o === chon && <X size={16} className={st.optIcon} />}
              </button>
            );
          })}
        </div>
      )}

      {c.k === 'go' && (
        <form className={st.goRow} onSubmit={(e) => { e.preventDefault(); kiemGo(); }}>
          <input className={st.input} value={go} onChange={(e) => setGo(e.target.value)} disabled={xong}
            placeholder={cx.goHiraO} lang="ja" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
          <button type="submit" className={st.btn} disabled={xong || !go.trim()}>{cx.kiemTra}</button>
        </form>
      )}

      {c.k === 'ghep' && (
        <div className={st.ghep}>
          <div className={st.ghepKhay} aria-label={cx.cauDangXep}>
            {xep.length ? xep.map((j, k) => (
              <button key={`${j}-${k}`} type="button" className={st.manh} disabled={xong} onClick={() => setXep((x) => x.filter((_, t) => t !== k))}>
                <Inline text={c.chips[j]} />
              </button>
            )) : <span className={st.mo}>{cx.chamManh}</span>}
          </div>
          <div className={st.ghepNguon}>
            {manh.filter((j) => !xep.includes(j)).map((j) => (
              <button key={j} type="button" className={st.manh} disabled={xong} onClick={() => setXep((x) => [...x, j])}>
                <Inline text={c.chips[j]} />
              </button>
            ))}
          </div>
          {!xong && <button type="button" className={st.btn} disabled={xep.length !== c.chips.length} onClick={kiemGhep}>{cx.kiemTra}</button>}
        </div>
      )}

      {xong && (
        <div className={`${st.res} ${daTraLoi ? st.resOk : st.resNo}`}>
          {daTraLoi ? cx.dungEmo : cx.kqSai}
          {ghiGo && <span><Inline text={ghiGo} /></span>}
          {c.k === 'go' && <span>{cx.dapAn} <b className={st.jp}><Inline text={c.dap} /></b></span>}
          {c.k === 'ghep' && <span>{cx.cauDung} <b className={st.jp}><Inline text={c.dap.join('')} /></b></span>}
          <span><Inline text={c.why} /></span>
        </div>
      )}

      <div className={st.row}>
        <button type="button" className={st.ghost} onClick={onThoat}>{cx.dungLai}</button>
        <span className={st.flex} />
        {!xong && c.k !== 'chon' && <button type="button" className={st.ghost} onClick={() => onTraLoi(false)}>{cx.khongBiet}</button>}
        {xong && <button type="button" className={st.btn} onClick={onTiep} autoFocus>{cx.cauTiep} <ArrowRight size={15} /></button>}
      </div>
    </div>
  );
}

function KetThuc({ phien, onLai, onVe }: { phien: Phien; onLai: (ds: MucNH[]) => void; onVe: () => void }) {
  const cx = useChuNhat();
  const dung = phien.kq.filter((x) => x === true).length;
  const sai = phien.ds.filter((_, i) => phien.kq[i] === false);
  const tong = phien.ds.length;
  const diem = tong ? Math.round((dung / tong) * 100) / 10 : 0;
  return (
    <div className={st.card}>
      <div className={st.ketQua}>
        <b>{dung}/{tong}</b>
        <span>{cx.cauDungThang} <b>{cx.thap(diem)}</b></span>
      </div>
      <div className={`${st.res} ${dung === tong ? st.resOk : sai.length > tong / 3 ? st.resNo : st.resGan}`}>
        {dung === tong ? cx.kqNhHet : sai.length > tong / 3 ? cx.kqNhNhieu : cx.kqNhGan}
      </div>
      {sai.length > 0 && (
        <>
          <div className={st.sub}>{cx.saiLuotNay(sai.length)}</div>
          <ol className={st.saiList}>
            {sai.map((m) => (
              <li key={m.khoa}>
                <div><Inline text={m.c.q} />{'nghe' in m.c && m.c.nghe ? <> — <span className={st.jp}><Inline text={m.c.nghe} /></span></> : null}</div>
                <div className={st.saiDap}>
                  ✔ <b className={st.jp}><Inline text={m.c.k === 'chon' ? m.c.dung : m.c.k === 'go' ? m.c.dap : m.c.dap.join('')} /></b>
                </div>
                <div className={st.saiWhy}><Inline text={m.c.why} /></div>
              </li>
            ))}
          </ol>
        </>
      )}
      <div className={st.row}>
        {sai.length > 0 && <button type="button" className={st.btn} onClick={() => onLai(sai)}><RotateCcw size={14} /> {cx.lamLaiSai(sai.length)}</button>}
        <button type="button" className={st.ghost} onClick={onVe}>{cx.veNganHang}</button>
      </div>
    </div>
  );
}
