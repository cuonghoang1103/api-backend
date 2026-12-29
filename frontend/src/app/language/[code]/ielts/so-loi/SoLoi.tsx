'use client';

/**
 * 📒 SỔ LỖI IELTS tự động — /language/en/ielts/so-loi · app desktop: /ielts/so-loi (07/10/2026)
 * ─────────────────────────────────────────────────────────────────────────
 * Thay Google Sheet ghi lỗi bằng tay: câu sai ở phòng thi / Gõ lại / lỗi Writing AI chỉ ra
 * TỰ vào đây. Người học chọn lý do sai, tự viết "công thức rút ra" (AI gợi ý được, có trần).
 * Lọc theo kỹ năng/dạng/lý do; thống kê dạng hay sai nhất; xuất CSV.
 * "Ôn sổ lỗi" = làm lại câu sai có giãn cách: chỉ câu đã qua ≥ 2 ngày (rồi 7 ngày) — máy chủ chặn làm sớm.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { baoHoc } from '@/components/cuongmini/gan/baoHoc';
import Link from 'next/link';
import { MenuTren, useHienThi } from '../chung/MenuTren';
import { loiDs, loiSua, loiXoa, loiLamLai, loiGoiY, loiMang, LY_DO_NHAN, TEN_KY_NANG_LOI, type DsLoi, type MucLoi, type KyNangLoi } from '../chung/api';
import { taiDe } from '../thi-may/de/index';
import type { DeDoc, DeNghe, Nhom } from '../thi-may/de/types';
import { chamNhom } from '../thi-may/cham';
import { NhomCau } from '../thi-may/Nhom';
import { play } from '@/components/sach-hoc/audio';
import { useLangUser } from '@/components/language/primitives';
import { hienMuc } from './hienMuc';
import { nhanDe } from '../thi-may/nhanDe';
import s from '../chung/cdt.module.css';
import { useTranslation } from '@/context/LocaleContext';
import { CHU, type Lg } from './chu';
import { chuLuc } from '../../../chuLuc';

const ngayGon = (lg: Lg, iso: string) => new Date(iso).toLocaleDateString(lg === 'en' ? 'en-GB' : 'vi-VN', { day: '2-digit', month: lg === 'en' ? 'short' : '2-digit' });

function trangThai(lg: Lg, m: MucLoi): { nhan: string; lop: string } {
  if (m.daXong) return { nhan: CHU[lg].daVungDau, lop: s.nhanXanh };
  if (new Date(m.hanOn).getTime() <= Date.now()) return { nhan: CHU[lg].denHanLan(m.buoc + 1), lop: s.nhanDo };
  return { nhan: CHU[lg].onTu(ngayGon(lg, m.hanOn)), lop: '' };
}

function xuatCsv(lg: Lg, items: MucLoi[]) {
  const cot = [CHU[lg].cNgayGhi, CHU[lg].cKyNang, CHU[lg].cDang, CHU[lg].cCauHoi, CHU[lg].cBanChon, CHU[lg].cDapAn, CHU[lg].giaiThich, CHU[lg].lyDoSai, CHU[lg].congThuc, CHU[lg].cLanSai, CHU[lg].cHanOn, CHU[lg].cTrangThai];
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const dong = items.map((m) => [
    new Date(m.createdAt).toLocaleDateString(lg === 'en' ? 'en-GB' : 'vi-VN'), TEN_KY_NANG_LOI(lg)[m.kyNang] ?? m.kyNang, hienMuc(lg, m.dang), hienMuc(lg, m.cauHoi), hienMuc(lg, m.daChon), m.dapAn, m.giaiThich ?? '',
    m.lyDo ? LY_DO_NHAN(lg)[m.lyDo] ?? m.lyDo : '', m.congThuc ?? '', m.lanSai, new Date(m.hanOn).toLocaleDateString(lg === 'en' ? 'en-GB' : 'vi-VN'), trangThai(lg, m).nhan,
  ].map(esc).join(','));
  const blob = new Blob([`\uFEFF${[cot.map(esc).join(','), ...dong].join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `so-loi-ielts-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

export default function SoLoi() {
  const lg = useTranslation().locale, tx = CHU[lg];
  const { isAuthenticated } = useLangUser();
  const { thuocTinh } = useHienThi();
  const [ky, setKy] = useState<KyNangLoi | ''>('');
  const [dang, setDang] = useState('');
  const [lyDo, setLyDo] = useState('');
  const [tt, setTt] = useState('');
  const [ds, setDs] = useState<DsLoi | null>(null);
  const [loi, setLoi] = useState('');
  const [onTap, setOnTap] = useState<MucLoi[] | null>(null);

  const tai = useCallback(async () => {
    if (!isAuthenticated) return;
    try { setDs(await loiDs({ kyNang: ky || undefined, dang: dang || undefined, lyDo: lyDo || undefined, trangThai: tt || undefined })); setLoi(''); }
    catch (e) { setLoi(loiMang(e).message ?? chuLuc(CHU).loiTai); }
  }, [isAuthenticated, ky, dang, lyDo, tt]);
  useEffect(() => { void tai(); }, [tai]);

  const capNhat = (m: MucLoi) => setDs((d) => (d ? { ...d, items: d.items.map((x) => (x.id === m.id ? m : x)) } : d));
  const cacDang = useMemo(() => (ds?.thongKe.theoDang ?? []).map((d) => d.dang).sort(), [ds]);

  const batDauOn = async () => {
    try {
      const r = await loiDs({ trangThai: 'den-han' });
      setOnTap(r.items.sort((a, b) => a.hanOn.localeCompare(b.hanOn)));
    } catch (e) { setLoi(loiMang(e).message ?? tx.loiTaiHan); }
  };

  return (
    <div className={s.goc} {...thuocTinh}>
      <MenuTren dang="so-loi" />
      <div className={s.khung}>
        <div className={s.dauTrang}>
          <h1 className={s.duongDan} style={{ margin: 0 }}>{tx.duong}</h1>
          {ds && !onTap && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className={s.batDau} onClick={batDauOn} disabled={!ds.thongKe.denHan}>{tx.onSo(ds.thongKe.denHan)}</button>
              <button type="button" className={s.nutPhu} onClick={() => xuatCsv(lg, ds.items)} disabled={!ds.items.length}>{tx.xuat}</button>
            </div>
          )}
        </div>
        {!isAuthenticated && <p className={s.mo}>{tx.dangNhap1}{' '}<Link href="/language/en/ielts/thi-may" style={{ textDecoration: 'underline' }}>{tx.phongThi}</Link>{' '}{tx.dangNhap2}</p>}
        {loi && <p className={s.loi}>{loi}</p>}

        {onTap ? (
          <OnTap ds={onTap} xong={() => { setOnTap(null); void tai(); }} capNhat={capNhat} />
        ) : ds && (
          <>
            <p className={s.mo} style={{ margin: '0 0 14px', maxWidth: 780 }}>{tx.hd1}{' '}<b>{tx.hdLyDo}</b>{' '}{tx.hd2}{' '}<b>{tx.hdCongThuc}</b>{' '}{tx.hd3}{' '}<b>{tx.hd2Ngay}</b>{tx.hd4}{' '}<b>{tx.hd7Ngay}</b>{tx.hd5}{lg === 'en' && ` ${tx.giaiThichVi}`}</p>
            <ThongKeLoi ds={ds} />
            <div className={s.loc}>
              <div className={s.locKy} style={{ margin: 0 }} role="tablist">
                <button type="button" className={`${s.tab} ${ky === '' ? s.tabOn : ''}`} onClick={() => setKy('')}>{tx.tatCa(ds.thongKe.tong)}</button>
                {(Object.keys(TEN_KY_NANG_LOI(lg)) as KyNangLoi[]).map((k) => {
                  const n = ds.thongKe.theoKyNang.find((x) => x.kyNang === k)?.so ?? 0;
                  return <button key={k} type="button" className={`${s.tab} ${ky === k ? s.tabOn : ''}`} onClick={() => setKy(k)}>{TEN_KY_NANG_LOI(lg)[k]} ({n})</button>;
                })}
              </div>
              <select value={dang} onChange={(e) => setDang(e.target.value)} aria-label={tx.locDang}>
                <option value="">{tx.moiDang}</option>
                {cacDang.map((d) => <option key={d} value={d}>{hienMuc(lg, d)}</option>)}
              </select>
              <select value={lyDo} onChange={(e) => setLyDo(e.target.value)} aria-label={tx.locLyDo}>
                <option value="">{tx.moiLyDo}</option>
                <option value="chua">{tx.chuaChonLyDo}</option>
                {Object.entries(LY_DO_NHAN(lg)).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <select value={tt} onChange={(e) => setTt(e.target.value)} aria-label={tx.locTrangThai}>
                <option value="">{tx.moiTrangThai}</option>
                <option value="den-han">{tx.denHan}</option>
                <option value="dang-on">{tx.dangOn}</option>
                <option value="vung">{tx.daVung}</option>
              </select>
            </div>
            {ds.items.length === 0 && <p className={s.mo}>{tx.chuaCo}{ky || dang || lyDo || tt ? tx.khopLoc : ''}{tx.lamDe}{' '}<Link href="/language/en/ielts/thi-may" style={{ textDecoration: 'underline' }}>Online Test</Link>{' '}{tx.tuVao}</p>}
            {ds.items.map((m) => <TheLoi key={m.id} m={m} capNhat={capNhat} xoa={() => setDs((d) => (d ? { ...d, items: d.items.filter((x) => x.id !== m.id) } : d))} />)}
          </>
        )}
      </div>
    </div>
  );
}

function ThongKeLoi({ ds }: { ds: DsLoi }) {
  const lg = useTranslation().locale, tx = CHU[lg];
  const top = ds.thongKe.theoDang.slice(0, 6);
  const max = Math.max(1, ...top.map((d) => d.lanSai));
  if (!top.length) return null;
  return (
    <section style={{ margin: '0 0 18px' }} aria-label={tx.dangHaySai}>
      <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>{tx.dangHaySaiTong}</div>
      {top.map((d) => (
        <div key={d.dang} className={s.thanhNgang}>
          <span>{hienMuc(lg, d.dang)}</span>
          <i style={{ width: `${(d.lanSai / max) * 100}%` }} />
          <b>{d.lanSai}</b>
        </div>
      ))}
      {ds.thongKe.theoLyDo.length > 0 && (
        <div className={s.mo} style={{ marginTop: 8 }}>{tx.lyDoLa}{' '}{ds.thongKe.theoLyDo.map((x) => `${x.lyDo ? LY_DO_NHAN(lg)[x.lyDo] ?? x.lyDo : tx.chuaChon} (${x.so})`).join(' · ')}
        </div>
      )}
    </section>
  );
}

function TheLoi({ m, capNhat, xoa }: { m: MucLoi; capNhat: (m: MucLoi) => void; xoa: () => void }) {
  const lg = useTranslation().locale, tx = CHU[lg];
  const [ct, setCt] = useState(m.congThuc ?? '');
  const [ban, setBan] = useState('');
  const t = trangThai(lg, m);
  const luu = async (b: { lyDo?: string | null; congThuc?: string | null }) => {
    setBan(tx.dangLuu);
    try { capNhat(await loiSua(m.id, b)); setBan(tx.daLuu); setTimeout(() => setBan(''), 1500); }
    catch (e) { setBan(loiMang(e).message ?? tx.loiLuu); }
  };
  const goiY = async () => {
    setBan(tx.aiNghi);
    try {
      const r = await loiGoiY(m.id);
      if (!r.goiY) { setBan(r.lyDo === 'ai_unavailable' ? tx.aiTat : tx.aiLoi); return; }
      if (r.goiY.congThuc && !ct.trim()) setCt(r.goiY.congThuc);
      await luu({ ...(r.goiY.lyDo && !m.lyDo ? { lyDo: r.goiY.lyDo } : {}), ...(r.goiY.congThuc && !ct.trim() ? { congThuc: r.goiY.congThuc } : {}) });
      if (ct.trim() && r.goiY.congThuc) setBan(tx.aiGoiY(r.goiY.congThuc));
    } catch (e) { setBan(loiMang(e).message ?? tx.aiLoi); }
  };
  return (
    <article className={s.theLoi}>
      <div className={s.theLoiDau}>
        <span className={s.nhan}>{TEN_KY_NANG_LOI(lg)[m.kyNang] ?? m.kyNang}</span>
        <span className={s.nhan}>{hienMuc(lg, m.dang)}</span>
        <span className={`${s.nhan} ${t.lop}`}>{t.nhan}</span>
        {m.lanSai > 1 && <span className={`${s.nhan} ${s.nhanDo}`}>{tx.saiLan(m.lanSai)}</span>}
        <span>{tx.ghiNgay(ngayGon(lg, m.createdAt))}</span>
        <button type="button" className={s.nutNho} style={{ marginLeft: 'auto' }} onClick={async () => { if (window.confirm(tx.hoiXoa)) { try { await loiXoa(m.id); xoa(); } catch { /* bỏ qua */ } } }}>{tx.xoa}</button>
      </div>
      <div style={{ whiteSpace: 'pre-wrap' }}>{hienMuc(lg, m.cauHoi)}</div>
      <div style={{ margin: '6px 0' }}>
        <span style={{ color: 'var(--c-red)' }}>{tx.ban}{' '}<s>{hienMuc(lg, m.daChon)}</s></span>{'  ·  '}
        <span style={{ color: 'var(--c-ok)', fontWeight: 600 }}>{tx.dapAnLa(m.dapAn)}</span>
      </div>
      {m.giaiThich && <details><summary style={{ cursor: 'pointer', fontSize: 13 }}>{tx.giaiThich}</summary><div className={s.mo} style={{ fontSize: 14, marginTop: 4 }}>{m.giaiThich}</div></details>}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 260px) 1fr', gap: 8, marginTop: 8, alignItems: 'start' }}>
        <select value={m.lyDo ?? ''} onChange={(e) => void luu({ lyDo: e.target.value || null })} aria-label={tx.lyDoSai} style={{ height: 32 }}>
          <option value="">{tx.chonLyDo}</option>
          {Object.entries(LY_DO_NHAN(lg)).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <textarea className={s.congThuc} value={ct} onChange={(e) => setCt(e.target.value)} onBlur={() => { if ((m.congThuc ?? '') !== ct) void luu({ congThuc: ct.trim() || null }); }}
          placeholder={tx.congThucGoiY} aria-label={tx.congThuc} />
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 6 }}>
        <button type="button" className={s.nutNho} onClick={goiY}>{tx.nutAi}</button>
        {ban && <span className={s.mo}>{ban}</span>}
      </div>
    </article>
  );
}

/* ── Ôn sổ lỗi: làm lại từng câu đến hạn ── */
function OnTap({ ds, xong, capNhat }: { ds: MucLoi[]; xong: () => void; capNhat: (m: MucLoi) => void }) {
  const lg = useTranslation().locale, tx = CHU[lg];
  const [i, setI] = useState(0);
  const m = ds[i];
  if (!m) {
    return (
      <div className={s.mat} style={{ position: 'relative', minHeight: 200 }}>
        <div className={s.nghiaLon}>{tx.xongOn(ds.length)}</div>
        <div className={s.viDu}>{tx.xongOnMo}</div>
        <button type="button" className={s.nutXanh} onClick={xong}>{tx.veSo}</button>
      </div>
    );
  }
  return (
    <section>
      <div style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 12px', gap: 8, flexWrap: 'wrap' }}>
        <b>{tx.onCau(i + 1, ds.length)}</b>
        <button type="button" className={s.nutPhu} onClick={xong}>{tx.dungOn}</button>
      </div>
      <MotCauOn key={m.id} m={m} tiep={(mm) => { if (mm) capNhat(mm); setI((x) => x + 1); }} />
    </section>
  );
}

function MotCauOn({ m, tiep }: { m: MucLoi; tiep: (m?: MucLoi) => void }) {
  const lg = useTranslation().locale, tx = CHU[lg];
  const [de, setDe] = useState<DeDoc | DeNghe | null>(null);
  const [ans, setAns] = useState<Record<number, string>>({});
  const [go, setGo] = useState('');
  const [kq, setKq] = useState<null | boolean>(null);
  const [loi, setLoi] = useState('');
  const tiepRef = useRef<MucLoi | undefined>(undefined);
  const dl = (m.duLieu ?? {}) as { deId?: string; n?: number; loai?: string; tu?: string; goc?: string };

  useEffect(() => {
    if (dl.deId) void taiDe(dl.deId)?.then((d) => { if (d.kyNang === 'doc' || d.kyNang === 'nghe') setDe(d); });
    if (dl.loai === 'tu' && dl.tu) void play({ text: dl.tu, voice: 'uk-nu', toc: 0.9 });
  }, [dl.deId, dl.loai, dl.tu]);

  const nhom: Nhom | null = useMemo(() => {
    if (!de || dl.n == null) return null;
    for (const p of de.phan as { nhom: Nhom[] }[]) for (const g of p.nhom) if (dl.n >= g.tu && dl.n <= g.den) return g;
    return null;
  }, [de, dl.n]);
  const chiCau = nhom?.nhieu ? nhom.nhieu.ns : dl.n != null ? [dl.n] : [];

  const gui = async (dung: boolean, traLoi: string) => {
    setKq(dung); baoHoc(dung ? 'dung' : 'sai', { cau: m.id });
    try { tiepRef.current = await loiLamLai(m.id, dung, traLoi); } catch (e) { setLoi(loiMang(e).message ?? tx.loiKetQua); }
  };

  const kiem = () => {
    if (nhom && de) {
      const r = chamNhom([nhom], de.dapAn, ans).filter((k) => chiCau.includes(k.n));
      void gui(r.every((k) => k.dung), chiCau.map((n) => ans[n] ?? '').join(' + '));
    } else if (dl.loai === 'tu') {
      void gui(go.trim().toLowerCase() === m.dapAn.trim().toLowerCase(), go.trim());
    }
  };

  return (
    <div className={s.theLoi} style={{ fontSize: 15 }}>
      <div className={s.theLoiDau}><span className={s.nhan}>{TEN_KY_NANG_LOI(lg)[m.kyNang]}</span><span className={s.nhan}>{hienMuc(lg, m.dang)}</span><span>{tx.saiOn(m.lanSai, m.buoc + 1)}</span></div>
      {nhom && de ? (
        <>
          <p className={s.mo} style={{ margin: '0 0 6px' }}>{tx.deCau(nhanDe(lg, de.ten), chiCau.join('–'))}</p>
          {de.kyNang === 'nghe' && (() => {
            // Bài nghe: phát lại đoạn thoại chứa đáp án (+ câu trước nó làm ngữ cảnh) — chỉ nghe, không hiện chữ trước khi trả lời.
            const ev = de.dapAn[chiCau[0]]?.ev;
            const loi = (de as DeNghe).phan.flatMap((p) => p.loi);
            const i = ev ? loi.findIndex((l) => l.s.includes(ev)) : -1;
            if (i < 0) return null;
            const doan = loi.slice(Math.max(0, i - 1), i + 2);
            return (
              <div style={{ margin: '0 0 8px' }}>
                <button type="button" className={s.nutPhu} onClick={() => void play(doan.map((l) => ({ text: l.s, voice: l.giong })))}>{tx.ngheDoan}</button>
                {kq !== null && <div className={s.giai} style={{ marginLeft: 0, marginTop: 8 }}>{doan.map((l, j) => <div key={j}><b>{l.ai}:</b> {l.s}</div>)}</div>}
              </div>
            );
          })()}
          <NhomCau g={nhom} dapAn={de.dapAn} ans={ans} set={(n, v) => setAns((a) => ({ ...a, [n]: v }))} xem={kq !== null}
            kq={kq !== null ? new Map(chamNhom([nhom], de.dapAn, ans).map((k) => [k.n, k])) : undefined}
            co={new Set()} datCo={() => {}} dang={null} onFocus={() => {}} chiCau={chiCau} />
        </>
      ) : dl.loai === 'tu' ? (
        <>
          <p>{hienMuc(lg, m.cauHoi)}</p>
          <button type="button" className={s.nutPhu} onClick={() => void play({ text: dl.tu ?? m.dapAn, voice: 'uk-nu', toc: 0.9 })}>{tx.ngheLai}</button>{' '}
          <input className={s.goO} style={{ marginTop: 8 }} value={go} onChange={(e) => setGo(e.target.value)} readOnly={kq !== null} onKeyDown={(e) => { if (e.key === 'Enter' && kq === null) kiem(); }} autoComplete="off" spellCheck={false} aria-label={tx.goTu} />
        </>
      ) : (
        <>
          <p style={{ whiteSpace: 'pre-wrap' }}>{hienMuc(lg, m.cauHoi)}</p>
          {m.kyNang === 'viet' && kq === null && <textarea className={s.congThuc} value={go} onChange={(e) => setGo(e.target.value)} placeholder={tx.vietLaiCau} aria-label={tx.vietLai} />}
        </>
      )}
      {kq === null ? (
        <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
          {(nhom || dl.loai === 'tu') ? (
            <button type="button" className={s.batDau} onClick={kiem}>{tx.kiemTra}</button>
          ) : (
            <>
              <button type="button" className={s.nutPhu} onClick={() => void gui(true, go)}>{tx.minhDung}</button>
              <button type="button" className={s.nutPhu} onClick={() => void gui(false, go)}>{tx.minhSai}</button>
              <span className={s.mo}>{tx.tuCham}</span>
            </>
          )}
        </div>
      ) : (
        <div style={{ marginTop: 10 }}>
          <div style={{ fontWeight: 700, color: kq ? 'var(--c-ok)' : 'var(--c-red)' }}>{kq ? tx.kqDung : tx.kqSai}</div>
          {!nhom && <div style={{ margin: '6px 0' }}>{tx.dapAnNhan}{' '}<b style={{ color: 'var(--c-ok)' }}>{m.dapAn}</b></div>}
          {m.congThuc && <div className={s.giai} style={{ marginLeft: 0 }}>{tx.congThucBan(m.congThuc)}</div>}
          {loi && <p className={s.loi}>{loi}</p>}
          <button type="button" className={s.nutXanh} style={{ marginTop: 10 }} onClick={() => tiep(tiepRef.current)}>{tx.cauTiep}</button>
        </div>
      )}
    </div>
  );
}
