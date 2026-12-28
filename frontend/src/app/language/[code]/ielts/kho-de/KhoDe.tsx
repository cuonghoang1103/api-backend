'use client';

/**
 * 🗂️ KHO ĐỀ IELTS NÓI + VIẾT — /language/en/ielts/kho-de (29/11/2026)
 * ─────────────────────────────────────────────────────────────────────────
 * Dữ liệu: API tĩnh `/ctlanguage/thi/kho-ielts/*` (JSON `content/ctlanguage/kho-ielts/`, Gemini soạn → máy kiểm → Claude soát).
 *  - Nói: thẻ Part 2 + Part 1 cùng mảng + Part 3, bài mẫu band 7 & 8, vì sao 7 ≠ 8, từ nâng band, lỗi người Việt.
 *    Nút "Luyện với giám khảo AI" mở nguyên phòng thi Speaking của web (`PhongNoi`, chế độ luyện) với thẻ này.
 *  - Viết: Task 1 vẽ bằng FigureView (số liệu, không ảnh) · Task 2; tự viết + AI chấm (`thiChamViet`, cần đăng nhập).
 * Bài mẫu ẩn tới khi người học bấm xem (tự làm trước). Trạng thái chọn nằm trên URL (`?tab=&id=`) để chia sẻ link.
 * Màu: biến theme (`var(--…)`, `text-text-*`) — KHÔNG `dark:` (xem CLAUDE.md, theme-dark).
 */
import { NutDoiKhoa } from '@/components/language/loi-ra/NutDoiKhoa';
import { NutDoiNgonNgu } from '@/components/language/loi-ra/NutDoiNgonNgu';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import FigureView from '@/app/tech-trends/ielts/FigureView';
import { docTruyVan, ghiTruyVan } from '@/components/sach-hoc/moiTruong';
import { ChuDam } from '../thi-may/Nhom';
import PhongNoi from '../thi-may/PhongNoi';
import type { DeNoi } from '../thi-may/de/types';
import type { KetQuaNoi } from '../thi-may/noiTypes';
import { thiChamViet, type KetQuaViet } from '../chung/api';
import {
  layDanhMucNoi, layDanhMucViet, layDeViet, layThe,
  type DanhMucNoi, type DanhMucViet, type DeVietKho, type SoSanh78, type LoiNguoiViet, type TheNoiKho,
} from './khoApi';
import { useTranslation } from '@/context/LocaleContext';
import { CHU } from './chu';
import { chuLuc } from '../../../chuLuc';

type Tab = 'noi' | 't1' | 't2';
const TAB: { id: Tab; ten: string }[] = [{ id: 'noi', ten: '🎙️ Speaking' }, { id: 't1', ten: '📊 Writing Task 1' }, { id: 't2', ten: '✍️ Writing Task 2' }];
const the = 'rounded-xl border border-[var(--border-light)] bg-[var(--bg-surface)] p-4';
const demTu = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

export default function KhoDe() {
  const lg = useTranslation().locale, tx = CHU[lg];
  const [tab, setTab] = useState<Tab>('noi');
  const [id, setId] = useState<string | null>(null);
  const [noi, setNoi] = useState<DanhMucNoi | null>(null);
  const [viet, setViet] = useState<DanhMucViet | null>(null);
  const [loc, setLoc] = useState('');
  const [loi, setLoi] = useState('');

  useEffect(() => {
    const q = docTruyVan();
    const t = q.get('tab');
    if (t === 't1' || t === 't2' || t === 'noi') setTab(t);
    setId(q.get('id'));
    layDanhMucNoi().then(setNoi).catch(() => setLoi(chuLuc(CHU).loiTai));
    layDanhMucViet().then(setViet).catch(() => setLoi(chuLuc(CHU).loiTai));
  }, []);

  const chon = (t: Tab, i: string | null) => {
    setTab(t); setId(i);
    ghiTruyVan((q) => { q.set('tab', t); if (i) q.set('id', i); else q.delete('id'); });
    window.scrollTo({ top: 0 });
  };

  const nhom = useMemo(() => {
    const k = loc.trim().toLowerCase();
    const khop = (s: string) => !k || s.toLowerCase().includes(k);
    if (tab === 'noi') return (noi?.nhom ?? []).map((g) => ({ ...g, items: g.items.filter((x) => khop(`${x.cueCard} ${x.tenVi}`)).map((x) => ({ id: x.id, dau: x.cueCard, phu: lg === 'en' ? x.ten : x.tenVi })) }));
    return ((tab === 't1' ? viet?.task1 : viet?.task2) ?? []).map((g) => ({ ...g, items: g.items.filter((x) => khop(`${x.ten} ${x.cauHoi} ${x.chuDe}`)).map((x) => ({ id: x.id, dau: x.ten, phu: x.cauHoi })) }));
  }, [tab, noi, viet, loc, lg]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 text-text-primary">
      <NutDoiNgonNgu lop="mb-4 inline-flex min-h-[44px] items-center rounded border border-current px-3 text-sm font-semibold" />
      <NutDoiKhoa lop="mb-4 ml-2 inline-flex min-h-[44px] items-center rounded border border-current px-3 text-sm font-semibold" />
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-bold">{tx.tieuDe}</h1>
        <Link href="/language/en/ielts" className="text-sm underline text-text-secondary">{tx.veKhoa}</Link>
      </div>
      <p className="mb-4 text-sm text-text-secondary">{tx.gioiThieu}{lg === 'en' && ` ${tx.giaiThichVi}`}</p>
      <div className="mb-4 flex flex-wrap gap-2">
        {TAB.map((t) => {
          const n = t.id === 'noi' ? noi?.tong : (t.id === 't1' ? viet?.task1 : viet?.task2)?.reduce((a, g) => a + g.items.length, 0);
          return (
            <button key={t.id} type="button" onClick={() => chon(t.id, null)}
              className={`rounded-full border px-4 py-1.5 text-sm ${tab === t.id ? 'border-sky-500 bg-sky-500/15 font-semibold' : 'border-[var(--border-light)]'}`}>
              {t.ten}{n != null ? ` · ${n}` : ''}
            </button>
          );
        })}
      </div>
      {loi && <p className="text-red-500">{loi}</p>}
      {id ? (tab === 'noi' ? <ChiTietNoi id={id} veDs={() => chon(tab, null)} /> : <ChiTietViet id={id} veDs={() => chon(tab, null)} />) : (
        <>
          <input value={loc} onChange={(e) => setLoc(e.target.value)} placeholder={tx.locChuDe}
            className="mb-4 w-full rounded-lg border border-[var(--border-light)] bg-[var(--bg-surface)] px-3 py-2 text-sm" />
          {!noi && !viet && !loi && <p className="text-text-secondary">{tx.dangTai}</p>}
          {nhom.filter((g) => g.items.length).map((g) => (
            <section key={g.id} className="mb-6">
              <h2 className="mb-2 text-lg font-semibold">{tx.nhom[g.id] ?? g.ten} <span className="text-sm font-normal text-text-secondary">({g.items.length})</span></h2>
              <div className="grid gap-2 sm:grid-cols-2">
                {g.items.map((x) => (
                  <button key={x.id} type="button" onClick={() => chon(tab, x.id)} className={`${the} text-left hover:border-sky-500`}>
                    <div className="text-sm font-medium">{x.dau}</div>
                    <div className="mt-1 line-clamp-2 text-xs text-text-secondary">{x.phu}</div>
                  </button>
                ))}
              </div>
            </section>
          ))}
          {(noi || viet) && !nhom.some((g) => g.items.length) && <p className="text-text-secondary">{tx.trong}</p>}
        </>
      )}
    </div>
  );
}

function BangSoSanh({ ds }: { ds: SoSanh78[] }) {
  const tx = CHU[useTranslation().locale];
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead><tr><th className="w-16 border-b border-[var(--border-light)] p-2 text-left">{tx.tieuChi}</th><th className="border-b border-[var(--border-light)] p-2 text-left">Band 7</th><th className="border-b border-[var(--border-light)] p-2 text-left">Band 8</th></tr></thead>
        <tbody>{ds.map((x) => (
          <tr key={x.tieuChi} className="align-top"><td className="border-b border-[var(--border-light)] p-2 font-semibold">{x.tieuChi}</td>
            <td className="border-b border-[var(--border-light)] p-2"><ChuDam t={x.band7} /></td><td className="border-b border-[var(--border-light)] p-2"><ChuDam t={x.band8} /></td></tr>
        ))}</tbody>
      </table>
    </div>
  );
}

function DsLoi({ ds }: { ds: LoiNguoiViet[] }) {
  return (
    <ul className="space-y-2 text-sm">{ds.map((x, i) => (
      <li key={i}><span className="text-red-500 line-through">{x.sai}</span> → <b className="text-emerald-600">{x.dung}</b><div className="text-text-secondary"><ChuDam t={x.viSao} /></div></li>
    ))}</ul>
  );
}

function BaiMau({ band, s, phanTich }: { band: string; s: string; phanTich: string[] }) {
  const tx = CHU[useTranslation().locale];
  return (
    <div className={`${the} mt-2`}>
      <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-sky-600">{tx.bandTu(band, demTu(s))}</div>
      <div className="whitespace-pre-line text-[15px] leading-relaxed">{s}</div>
      <ul className="mt-3 space-y-1.5 border-t border-[var(--border-light)] pt-3 text-sm text-text-secondary">{phanTich.map((p, i) => <li key={i}><ChuDam t={p} /></li>)}</ul>
    </div>
  );
}

function ChonBand({ bands, chon, dat }: { bands: string[]; chon: number; dat: (i: number) => void }) {
  return (
    <div className="flex gap-2">{bands.map((b, i) => (
      <button key={b} type="button" onClick={() => dat(i)} className={`rounded-full border px-3 py-1 text-sm ${chon === i ? 'border-sky-500 bg-sky-500/15 font-semibold' : 'border-[var(--border-light)]'}`}>{b}</button>
    ))}</div>
  );
}

function ChiTietNoi({ id, veDs }: { id: string; veDs: () => void }) {
  const lg = useTranslation().locale, tx = CHU[lg];
  const [t, setT] = useState<TheNoiKho | null>(null);
  const [loi, setLoi] = useState('');
  const [xemMau, setXemMau] = useState(false);
  const [band, setBand] = useState(1);
  const [thi, setThi] = useState(false);
  const [kq, setKq] = useState<KetQuaNoi | null>(null);
  useEffect(() => { layThe(id).then(setT).catch(() => setLoi(chuLuc(CHU).khongThayThe)); }, [id]);
  if (loi) return <p className="text-red-500">{loi} <button type="button" className="underline" onClick={veDs}>{tx.veDs}</button></p>;
  if (!t) return <p className="text-text-secondary">{tx.dangTai}</p>;
  if (thi) {
    const de: DeNoi = { id: t.id, kyNang: 'noi', ten: tx.tenKhoNoi(t.ten), boDe: tx.khoDe, capDo: 'Band 7.0 → 8.0', moTa: t.moTa, phut: 13, part1: t.part1, part2: t.part2, part3: t.part3, mau: t.mau };
    return <PhongNoi de={de} cheDo="luyen" onXong={(k) => { setKq(k); setThi(false); }} />;
  }
  const p2 = t.mau.filter((m) => m.part === 2).sort((a, b) => a.band.localeCompare(b.band));
  const khac = t.mau.filter((m) => m.part !== 2);
  return (
    <div className="space-y-5">
      <button type="button" onClick={veDs} className="text-sm underline text-text-secondary">{tx.dsThe}</button>
      <div className={the}>
        <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary">Part 2 · Cue card · {lg === 'en' ? t.ten : t.tenVi}</div>
        <div className="mt-2 whitespace-pre-line text-[15px] font-medium leading-relaxed">{t.part2.cueCard}</div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => setThi(true)} className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white">{tx.luyenAi}</button>
        </div>
        {kq && <p className="mt-3 text-sm">{tx.lanVuaRoi}{' '}<b>band {kq.band.toFixed(1)}</b> (FC {kq.tieuChi.fc} · LR {kq.tieuChi.lr} · GRA {kq.tieuChi.gra} · P {kq.tieuChi.p}). {kq.nhanXet}</p>}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {[{ ten: 'Part 1', ds: t.part1 }, { ten: 'Part 3', ds: t.part3 }].map((p) => (
          <div key={p.ten} className={the}>
            <h3 className="mb-2 font-semibold">{p.ten}</h3>
            {p.ds.map((c) => (<div key={c.chuDe} className="mb-2"><div className="text-sm font-medium text-text-secondary">{c.chuDe}</div><ol className="ml-5 list-decimal text-sm">{c.cau.map((q) => <li key={q}>{q}</li>)}</ol></div>))}
          </div>
        ))}
      </div>
      <div className={the}>
        <h3 className="mb-2 font-semibold">{tx.meoP2}</h3>
        <ul className="ml-5 list-disc space-y-1 text-sm">{t.part2.goiY.map((g, i) => <li key={i}><ChuDam t={g} /></li>)}</ul>
        <div className="mt-2 text-sm text-text-secondary">{tx.cauChot(t.part2.cauChot.join(' · '))}</div>
      </div>
      {!xemMau ? (
        <button type="button" onClick={() => setXemMau(true)} className="w-full rounded-xl border border-dashed border-sky-500 py-3 text-sm font-semibold text-sky-600">{tx.moMauNoi}</button>
      ) : (
        <>
          <section>
            <div className="mb-1 flex items-center justify-between"><h3 className="font-semibold">{tx.mauP2}</h3><ChonBand bands={p2.map((m) => m.band)} chon={band} dat={setBand} /></div>
            {p2[band] && <BaiMau band={p2[band]!.band} s={p2[band]!.s} phanTich={p2[band]!.phanTich} />}
          </section>
          <section className={the}><h3 className="mb-2 font-semibold">{tx.viSao}</h3><BangSoSanh ds={t.soSanh78} /></section>
          <section>
            <h3 className="font-semibold">{tx.mauP13}</h3>
            {khac.map((m) => (<div key={m.cau} className="mt-3"><div className="text-sm font-medium">Part {m.part}: {m.cau}</div><BaiMau band={m.band} s={m.s} phanTich={m.phanTich} /></div>))}
          </section>
        </>
      )}
      <section className={the}>
        <h3 className="mb-2 font-semibold">{tx.cumTu}</h3>
        <ul className="space-y-1.5 text-sm">{t.tuNangBand.map((x) => <li key={x.en}><b>{x.en}</b> — {x.vi}<div className="italic text-text-secondary">{x.viDu}</div></li>)}</ul>
      </section>
      <section className={the}><h3 className="mb-2 font-semibold">{tx.loiHayMac}</h3><DsLoi ds={t.loiNguoiViet} /></section>
    </div>
  );
}

function ChiTietViet({ id, veDs }: { id: string; veDs: () => void }) {
  const tx = CHU[useTranslation().locale];
  const [d, setD] = useState<DeVietKho | null>(null);
  const [loi, setLoi] = useState('');
  const [xemMau, setXemMau] = useState(false);
  const [xemVi, setXemVi] = useState(false);
  const [band, setBand] = useState(1);
  const [bai, setBai] = useState('');
  const [cham, setCham] = useState<{ dang: boolean; giay: number; kq: KetQuaViet | null; tb: string }>({ dang: false, giay: 0, kq: null, tb: '' });
  useEffect(() => {
    layDeViet(id).then((x) => { setD(x); try { setBai(localStorage.getItem(`kho-ielts-bai-${x.id}`) ?? ''); } catch { /* bỏ qua */ } }).catch(() => setLoi(chuLuc(CHU).khongThayDe));
  }, [id]);
  if (loi) return <p className="text-red-500">{loi} <button type="button" className="underline" onClick={veDs}>{tx.veDs}</button></p>;
  if (!d) return <p className="text-text-secondary">{tx.dangTai}</p>;
  const min = d.task === 1 ? 150 : 250;
  const n = demTu(bai);
  const luu = (v: string) => { setBai(v); try { localStorage.setItem(`kho-ielts-bai-${d.id}`, v); } catch { /* đầy bộ nhớ */ } };
  const goiCham = async () => {
    setCham({ dang: true, giay: 0, kq: null, tb: '' });
    try {
      const r = await thiChamViet({ bai, de: d.de, task: d.task, moTaHinh: d.moTaSo }, (giay) => setCham((c) => ({ ...c, giay })));
      setCham({ dang: false, giay: 0, kq: r.ketQua, tb: r.ketQua ? '' : (r.thongBao || tx.loiCham) });
    } catch (e) {
      const st = (e as { response?: { status?: number } })?.response?.status;
      setCham({ dang: false, giay: 0, kq: null, tb: st === 401 ? tx.canDangNhap : tx.loiCham });
    }
  };
  const mau = [...d.mau].sort((a, b) => a.band.localeCompare(b.band));
  return (
    <div className="space-y-5">
      <button type="button" onClick={veDs} className="text-sm underline text-text-secondary">{tx.dsDe}</button>
      <div className={the}>
        <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary">{tx.dongDe(d.task, d.dang, d.chuDe, d.task === 1 ? '20' : '40')}</div>
        <div className="mt-2 whitespace-pre-line text-[15px] leading-relaxed">{d.de}</div>
        <button type="button" onClick={() => setXemVi((v) => !v)} className="mt-2 text-xs underline text-text-secondary">{xemVi ? tx.an : tx.xem}{' '}{tx.banDich}</button>
        {xemVi && <p className="mt-1 text-sm text-text-secondary">{d.deVi}</p>}
      </div>
      {d.figure && <FigureView figure={d.figure} />}
      {d.figure2 && <FigureView figure={d.figure2} />}
      <div className={the}>
        <h3 className="mb-2 font-semibold">{tx.tuViet}</h3>
        <textarea value={bai} onChange={(e) => luu(e.target.value)} rows={12} spellCheck={false}
          className="w-full rounded-lg border border-[var(--border-light)] bg-[var(--bg-surface)] p-3 text-[15px] leading-relaxed" placeholder={tx.vietItNhat(min)} />
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
          <span className={n < min ? 'text-red-500' : 'text-emerald-600'}>{tx.demTu(n, min)}</span>
          <button type="button" disabled={cham.dang || n < 50} onClick={goiCham} className="rounded-lg bg-sky-600 px-4 py-1.5 font-semibold text-white disabled:opacity-50">
            {cham.dang ? tx.dangCham(cham.giay) : tx.chamAi}
          </button>
          {cham.tb && <span className="text-red-500">{cham.tb}</span>}
        </div>
        {cham.kq && (
          <div className="mt-3 space-y-2 text-sm">
            <div><b>Band {cham.kq.band.toFixed(1)}</b> — {cham.kq.nhanXet}</div>
            <ul className="space-y-1">{cham.kq.tieuChi.map((x) => <li key={x.ma}><b>{x.ten}: {x.band.toFixed(1)}</b> — {x.manh} <span className="text-text-secondary">{tx.sua(x.sua)}</span></li>)}</ul>
          </div>
        )}
      </div>
      <div className={the}>
        <h3 className="mb-2 font-semibold">{tx.danY}</h3>
        <ol className="ml-5 list-decimal space-y-1 text-sm">{d.danY.map((x) => <li key={x.phan}><b>{x.phan}</b>: <ChuDam t={x.y} /></li>)}</ol>
        <h3 className="mb-1 mt-3 font-semibold">{tx.tuVungChuDe}</h3>
        <ul className="grid gap-1 text-sm sm:grid-cols-2">{d.tuVung.map((x) => <li key={x.en}><b>{x.en}</b> — {x.vi}</li>)}</ul>
      </div>
      {!xemMau ? (
        <button type="button" onClick={() => setXemMau(true)} className="w-full rounded-xl border border-dashed border-sky-500 py-3 text-sm font-semibold text-sky-600">{tx.moMauViet}</button>
      ) : (
        <>
          <section>
            <div className="mb-1 flex items-center justify-between"><h3 className="font-semibold">{tx.baiMau}</h3><ChonBand bands={mau.map((m) => m.band)} chon={band} dat={setBand} /></div>
            {mau[band] && <BaiMau band={mau[band]!.band} s={mau[band]!.s} phanTich={mau[band]!.nhanXet} />}
          </section>
          <section className={the}><h3 className="mb-2 font-semibold">{tx.viSao}</h3><BangSoSanh ds={d.soSanh78} /></section>
        </>
      )}
      <section className={the}><h3 className="mb-2 font-semibold">{tx.loiHayMac}</h3><DsLoi ds={d.loiNguoiViet} /></section>
    </div>
  );
}
