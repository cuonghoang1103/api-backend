'use client';

/**
 * ⭐ CẦU HÁN VIỆT — "một chữ, ba ngôn ngữ" (29/11/2026). Lợi thế riêng của người Việt học tiếng Nhật + tiếng Trung: mỗi chữ
 * Hán có dạng Nhật (経) · giản thể (经) · phồn thể (經) và một âm Hán Việt (KINH); từ ghép dùng chung cả ba bên
 * (経済 / 经济 = KINH TẾ), kèm cảnh báo "bạn giả" (勉強 / 勉强) đã soát tay.
 *
 * Dữ liệu: `GET /ctlanguage/han-viet` (công khai — `src/routes/ctlanguage.hanViet.routes.ts`). `?c=経` mở thẳng thẻ một chữ
 * (thẻ chữ Hán Dekiru dẫn vào đây), `?tim=` điền sẵn ô tra. Chạm một từ ⇒ tra từ điển + lưu vào sổ (TraNhanh dùng chung).
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AlertTriangle, Search, X } from 'lucide-react';
import { KhungCTL, TraNhanh, css as s } from '@/components/language/ctl/chung';
import { apiHanViet, loiMang, type KetQuaTraHV, type NhomChuHV, type TheChuHV, type TongQuanHV, type TuGhepHV } from '@/lib/ctlanguage/api';
import { docTruyVan, ghiTruyVan } from '@/components/sach-hoc/moiTruong';
import h from './hanViet.module.css';
import { type Tieng, maVung, useChu, useTieng } from '@/app/language/chu/chung';
import { CHU_CHU_CAI } from '@/app/language/chu/chuCai';

type Tx = (typeof CHU_CHU_CAI)['vi'];

type Ben = 'ja' | 'zh';
const NHAN_DC = (tx: Tx): Record<string, string> => ({ 'ban-gia': tx.banGia, 'mot-phan': tx.motPhan, giong: tx.giong, chua: tx.chuaSoat });
const GOI_Y = ['経済', '学', '勉強', 'kinh tế', 'べんきょう', 'jingji', '机', '愛'];
const so = (n: number, nt: Tieng) => n.toLocaleString(maVung(nt));
const capJa = (c?: string) => (c ? `JLPT ${c}` : '');
const capZh = (c?: string) => (c ? `HSK ${c}` : '');

/** Nhãn đối chiếu nghĩa — từ CHƯA soát tay KHÔNG BAO GIỜ được hiện là "giống". */
function NhanDc({ dc }: { dc?: string }) {
  const tx = useChu(CHU_CHU_CAI);
  const k = dc ?? 'chua';
  return <span className={h.dc} data-dc={k} title={k === 'chua' ? tx.chuaSoatMo : undefined}>{NHAN_DC(tx)[k]}</span>;
}

/** Ba cột Nhật · Trung · Hán Việt của MỘT nhóm chữ. Cột của ngôn ngữ đang học đứng đầu. */
function TheNhom({ n, dau }: { n: NhomChuHV; dau: Ben }) {
  const tx = useChu(CHU_CHU_CAI);
  // Phồn thể chỉ hiện khi khác dạng giản thể (經 ≠ 经); 学/學 cũng vậy, còn 社 thì cả hai bên là một.
  const phon = n.zh?.length && !n.zh.includes(n.k) ? n.k : null;
  const cotJa = (
    <div className={h.cot} data-ben="ja" key="ja">
      <div className={h.benNhan}>{tx.cotNhat}</div>
      {n.ja?.length ? (
        <>
          <div className={`${h.chuLon} ${h.ja}`} lang="ja">{n.ja.join(' ')}</div>
          <dl className={h.doc}>
            <dt>On</dt><dd lang="ja">{n.on?.length ? n.on.join('、') : '—'}</dd>
            <dt>Kun</dt><dd lang="ja">{n.kun?.length ? n.kun.join('、') : '—'}</dd>
          </dl>
          <div className={h.nhanHang}>{n.jlpt ? <span className={h.nhan}>{capJa(n.jlpt)}</span> : null}{n.quocTu ? <span className={h.nhan}>{tx.quocTu}</span> : null}</div>
        </>
      ) : <div className={h.trong}>{tx.nhatItDung}</div>}
    </div>
  );
  const cotZh = (
    <div className={h.cot} data-ben="zh" key="zh">
      <div className={h.benNhan}>{tx.cotTrung}</div>
      {n.zh?.length ? (
        <>
          <div className={`${h.chuLon} ${h.zh}`} lang="zh-Hans">{n.zh.join(' ')}{phon ? <small lang="zh-Hant" title={tx.phonThe}>{phon}</small> : null}</div>
          <dl className={h.doc}>
            <dt>Pinyin</dt><dd>{n.py?.length ? n.py.join(', ') : '—'}</dd>
            {phon ? <><dt>{tx.phon}</dt><dd lang="zh-Hant">{tx.phonDai(phon)}</dd></> : null}
          </dl>
          <div className={h.nhanHang}>{n.hsk ? <span className={h.nhan}>{capZh(n.hsk)}</span> : null}</div>
        </>
      ) : <div className={h.trong}>{tx.khongHsk}</div>}
    </div>
  );
  const cotVi = (
    <div className={h.cot} data-ben="vi" key="vi">
      <div className={h.benNhan}>{tx.hanViet}</div>
      {n.hv.length ? (
        <>
          <div className={h.amLon}>{n.hv[0]}</div>
          {n.hv.length > 1 ? <div className={h.amPhu}>{tx.amKhac(n.hv.slice(1).join(', '))}</div> : null}
        </>
      ) : <div className={h.amLon} style={{ fontSize: 22 }}>{n.quocTu ? tx.khongAmGoc : tx.chuaRoAm}</div>}
      {n.nghia ? <div className={h.nghia}>{n.nghia}</div> : null}
      {n.en ? <div className={h.nghiaEn} lang="en">{n.en}</div> : null}
      <div className={h.nhanHang}>
        {n.net ? <span className={h.nhan}>{tx.netSo(n.net)}</span> : null}
        <span className={h.nhan} title={tx.nguonAm}>
          {n.hvNguon === 'unihan' ? tx.amUnihan : n.hvNguon === 'quoc-tu' ? tx.nhatTuTao : tx.amDaSoat}
        </span>
      </div>
    </div>
  );
  return <div className={h.cau}>{dau === 'zh' ? [cotZh, cotJa, cotVi] : [cotJa, cotZh, cotVi]}</div>;
}

function CanhBgChu({ n }: { n: NhomChuHV }) {
  const tx = useChu(CHU_CHU_CAI);
  if (!n.bg) return null;
  return (
    <div className={h.canh} data-loai={n.bg.loai}>
      <div className={h.canhTieuDe}><AlertTriangle size={15} /> {n.bg.loai === 'ban-gia' ? tx.banGiaMo : tx.motPhan}</div>
      <dl className={h.hai}>
        <dt data-ben="ja">{tx.nhat}</dt><dd>{n.bg.ja}</dd>
        <dt data-ben="zh">{tx.trung}</dt><dd>{n.bg.zh}</dd>
        {n.bg.vi ? <><dt>{tx.viet}</dt><dd>{n.bg.vi}</dd></> : null}
      </dl>
    </div>
  );
}

/** Một dòng từ ghép chung. Chạm chữ Nhật/Trung ⇒ tra từ điển ngôn ngữ đó. */
function DongTu({ t, dau, onTra }: { t: TuGhepHV; dau: Ben; onTra: (chu: string, nn: Ben) => void }) {
  const tx = useChu(CHU_CHU_CAI);
  const ja = (
    <button type="button" className={h.tuBen} onClick={() => onTra(t.ja, 'ja')} key="ja" aria-label={tx.traNhat(t.ja)}>
      <span className={`${h.tuChu} ${h.ja}`} lang="ja">{t.ja}</span>
      {t.jaDoc ? <span className={h.tuDoc} lang="ja">{t.jaDoc}</span> : null}
      {t.jlpt ? <span className={h.tuCap}>{capJa(t.jlpt)}</span> : null}
    </button>
  );
  const zh = (
    <button type="button" className={h.tuBen} onClick={() => onTra(t.zh, 'zh')} key="zh" aria-label={tx.traTrung(t.zh)}>
      <span className={`${h.tuChu} ${h.zh}`} lang="zh-Hans">{t.zh}</span>
      {t.py ? <span className={h.tuDoc}>{t.py}</span> : null}
      {t.hsk ? <span className={h.tuCap}>{capZh(t.hsk)}</span> : null}
    </button>
  );
  const khac = t.dc === 'ban-gia' || t.dc === 'mot-phan';
  return (
    <div className={h.tu}>
      {dau === 'zh' ? [zh, ja] : [ja, zh]}
      <div>
        <div className={h.tuHV}>{t.hv} <NhanDc dc={t.dc} /></div>
        {khac || (t.nghiaJa && t.nghiaZh && t.nghiaJa !== t.nghiaZh) ? (
          <div className={h.tuNghia}>
            {t.nghiaJa ? <div><span>{tx.nhatHai}</span> {t.nghiaJa}</div> : null}
            {t.nghiaZh ? <div><span>{tx.trungHai}</span> {t.nghiaZh}</div> : null}
          </div>
        ) : t.nghiaJa || t.nghiaZh ? (
          <div className={h.tuNghia}>{t.dc === 'giong' ? (t.nghiaJa ?? t.nghiaZh) : <><span>{t.nghiaJa ? tx.nhatHai : 'Trung:'}</span> {t.nghiaJa ?? t.nghiaZh}</>}</div>
        ) : <div className={h.tuNghia} style={{ color: 'var(--lh-ink-3)' }}>{tx.chamXemNghia}</div>}
        {t.gc ? <div className={h.tuGhiChu}>{t.gc}</div> : null}
      </div>
    </div>
  );
}

function DanhSachTu({ ds, dau, onTra, tong }: { ds: TuGhepHV[]; dau: Ben; onTra: (chu: string, nn: Ben) => void; tong?: number }) {
  const tx = useChu(CHU_CHU_CAI);
  const nt = useTieng();
  const [het, setHet] = useState(false);
  const hien = het ? ds : ds.slice(0, 20);
  return (
    <>
      <div className={h.dsTu}>
        <div className={h.cotDau}>{dau === 'zh' ? <><span>{tx.tiengTrung}</span><span>{tx.tiengNhat}</span></> : <><span>{tx.tiengNhat}</span><span>{tx.tiengTrung}</span></>}<span>{tx.hanVietNghia}</span></div>
        {hien.map((t) => <DongTu key={`${t.ja}|${t.zh}`} t={t} dau={dau} onTra={onTra} />)}
      </div>
      {ds.length > hien.length ? <button type="button" className={`${s.chip} ${h.xemThem}`} onClick={() => setHet(true)}>{tx.xemThemTu(ds.length - hien.length)}</button> : null}
      {tong && tong > ds.length ? <p className={s.note} style={{ marginTop: 8 }}>{tx.hienTrongSo(ds.length, so(tong, nt))}</p> : null}
    </>
  );
}

function OChu({ n, dau, on, onChon }: { n: NhomChuHV; dau: Ben; on?: boolean; onChon: (c: string) => void }) {
  const chinh = (dau === 'zh' ? n.zh?.[0] ?? n.ja?.[0] : n.ja?.[0] ?? n.zh?.[0]) ?? n.k;
  const phu = [...new Set([...(n.ja ?? []), ...(n.zh ?? []), n.k])].filter((c) => c !== chinh).slice(0, 2);
  return (
    <button type="button" className={h.oChu} data-on={on || undefined} data-bg={n.bg ? '' : undefined} onClick={() => onChon(chinh)}>
      <span className={`${h.oChuHinh} ${dau === 'zh' ? h.zh : h.ja}`} lang={dau === 'zh' ? 'zh-Hans' : 'ja'}>{chinh}{phu.length ? <small>{phu.join(' ')}</small> : null}</span>
      <span className={h.oChuAm}>{n.hv[0] ?? (n.quocTu ? '国字' : '—')}</span>
      <span className={h.oChuCap}>{[n.jlpt, n.hsk ? `HSK ${n.hsk}` : ''].filter(Boolean).join(' · ')}</span>
    </button>
  );
}

export default function CauHanVietPage() {
  const tx = useChu(CHU_CHU_CAI);
  const nt = useTieng();
  const code = String(useParams().code);
  const dau: Ben = code === 'zh' ? 'zh' : 'ja';
  const hopLe = code === 'ja' || code === 'zh';
  const [tq, setTq] = useState<TongQuanHV | null>(null);
  const [q, setQ] = useState('');
  const [kq, setKq] = useState<KetQuaTraHV | null>(null);
  const [chon, setChon] = useState<string | null>(null);
  const [the, setThe] = useState<TheChuHV | null>(null);
  const [loiGoc, setLoi] = useState<unknown>(null);
  const loi = loiGoc ? loiMang(loiGoc, nt) : null;
  const [tra, setTra] = useState<{ chu: string; nn: Ben } | null>(null);

  // Đọc ?c= / ?tim= một lần (web: URL thật; app desktop: kho truy vấn của shim).
  useEffect(() => {
    const tv = docTruyVan();
    const c = tv.get('c');
    const t = tv.get('tim');
    if (c) setChon(c);
    if (t) setQ(t);
  }, []);

  useEffect(() => {
    if (!hopLe) return;
    let song = true;
    apiHanViet.tongQuan().then((d) => song && setTq(d)).catch((e) => song && setLoi(e));
    return () => { song = false; };
  }, [hopLe]);

  // Tra theo ô gõ (chờ 250 ms ngừng gõ).
  useEffect(() => {
    const t = q.trim();
    if (!t) { setKq(null); return; }
    let song = true;
    const hen = setTimeout(() => {
      apiHanViet.tra(t).then((d) => song && setKq(d)).catch((e) => song && setLoi(e));
    }, 250);
    return () => { song = false; clearTimeout(hen); };
  }, [q]);

  useEffect(() => {
    if (!chon) { setThe(null); return; }
    let song = true;
    setThe(null);
    apiHanViet.the(chon).then((d) => song && setThe(d)).catch((e) => { if (song) { setThe({ chu: [], tuGhep: [], tongTuGhep: 0 }); setLoi(e); } });
    return () => { song = false; };
  }, [chon]);

  const chonChu = useCallback((c: string | null) => {
    setLoi(null);
    setChon(c);
    ghiTruyVan((tv) => { if (c) tv.set('c', c); else tv.delete('c'); });
    if (c && typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  const onTra = useCallback((chu: string, nn: Ben) => setTra({ chu, nn }), []);
  const dongTra = useCallback(() => setTra(null), []);

  const kqChu = kq?.chu ?? [];
  const kqTu = kq?.tuGhep ?? [];
  const tieuDeThe = useMemo(() => (the?.chu.length ? the.chu.map((n) => n.ja?.[0] ?? n.zh?.[0] ?? n.k).join(' · ') : chon), [the, chon]);

  if (!hopLe) {
    return (
      <KhungCTL code={code} dangO="hoc-tu-vung" tieuDe={tx.cauHanViet}>
        <div className={s.trong}>{tx.cauHvMo}{' '}<Link href="/language/ja/han-viet" style={{ color: 'var(--lh-accent)' }}>{tx.moChoNhat}</Link> ·{' '}
          <Link href="/language/zh/han-viet" style={{ color: 'var(--lh-accent)' }}>{tx.tiengTrungT}</Link>
        </div>
      </KhungCTL>
    );
  }

  return (
    <KhungCTL code={code} dangO="han-viet" tieuDe={tx.cauHanViet}>
      <div className={h.vung}>
        <p className={s.eyebrow}>{tx.motChuBaTieng}</p>
        <h1 className={s.h1}>{tx.cauHanViet}</h1>
        <p className={s.lede}>{tx.gioiThieu1}{' '}<span className={h.ja} lang="ja">経</span>{tx.gioiThieu2}{' '}<span className={h.zh} lang="zh-Hans">经</span>{tx.gioiThieu3}{' '}<span className={h.zh} lang="zh-Hant">經</span>{tx.gioiThieu4}</p>
        <label className={h.timO}>
          <Search size={18} style={{ color: 'var(--lh-ink-3)', flex: 'none' }} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tx.goiYTra} aria-label={tx.traGi} maxLength={40} />
          {q ? <button type="button" className={s.icoBtn} onClick={() => setQ('')} aria-label={tx.xoaOTra}><X size={16} /></button> : null}
        </label>
        <div className={h.goiY}>
          <span className={s.note}>{tx.thu}</span>
          {GOI_Y.map((g) => <button key={g} type="button" className={h.goiYNut} onClick={() => (/[㐀-鿿]/.test(g) && [...g].length === 1 ? chonChu(g) : setQ(g))}>{g}</button>)}
        </div>
        {tq ? (
          <div className={h.soLieu}>
            <span><b>{so(tq.soChu, nt)}</b> {tx.tkChu}</span>
            <span><b>{so(tq.soChuCaHai, nt)}</b> {tx.tkChung}</span>
            <span><b>{so(tq.soTuGhep, nt)}</b> {tx.tkTuGhep}</span>
            <span><b>{tq.banGia.length + tq.motPhan.length}</b> {tx.tkDeNham}</span>
          </div>
        ) : null}
        {loi ? <div className={s.loi} style={{ marginTop: 16 }}>{loi}</div> : null}

        {chon ? (
          <section className={h.the} aria-label={tx.chuSo(chon)}>
            <div className={h.theDau}>
              <span>{tx.theChu}</span> <b className={dau === 'zh' ? h.zh : h.ja}>{tieuDeThe}</b>
              <button type="button" className={`${s.icoBtn} ${h.dong}`} onClick={() => chonChu(null)} aria-label={tx.dongThe}><X size={16} /></button>
            </div>
            {!the ? <div className={s.trong}>{tx.dangTai}</div> : null}
            {the?.chu.map((n) => (
              <div key={n.k}>
                <TheNhom n={n} dau={dau} />
                <CanhBgChu n={n} />
              </div>
            ))}
            {the && !the.chu.length ? <div className={s.trong}>{tx.chuaCoChu(chon)}</div> : null}
          </section>
        ) : null}
        {the?.tuGhep.length ? (
          <section className={s.section}>
            <div className={s.sectionHead}>
              <h2 className={s.h2}>{tx.tuGhepChu(tieuDeThe ?? '')}</h2>
              <span className={s.note}>{tx.soTuDeKho(so(the.tongTuGhep, nt))}</span>
            </div>
            <DanhSachTu ds={the.tuGhep} dau={dau} onTra={onTra} tong={the.tongTuGhep} />
          </section>
        ) : null}

        {q.trim() && kq ? (
          <section className={s.section}>
            <div className={s.sectionHead}>
              <h2 className={s.h2}>{tx.ketQua(kq.tim)}</h2>
              <span className={s.note}>{tx.kqSo(kqChu.length, so(kq.tongTuGhep, nt))}</span>
            </div>
            {kqChu.length ? <div className={h.luoiChu}>{kqChu.map((n) => <OChu key={n.k} n={n} dau={dau} on={!!chon && [n.k, ...(n.ja ?? []), ...(n.zh ?? [])].includes(chon)} onChon={chonChu} />)}</div> : null}
            {kqTu.length ? <div style={{ marginTop: 16 }}><DanhSachTu key={kq.tim} ds={kqTu} dau={dau} onTra={onTra} tong={kq.tongTuGhep} /></div> : null}
            {!kqChu.length && !kqTu.length ? <div className={s.trong}>{tx.khongThay(kq.tim)}</div> : null}
          </section>
        ) : null}

        {!q.trim() && tq ? (
          <>
            <section className={s.section}>
              <div className={s.sectionHead}>
                <h2 className={s.h2}>{tx.banGiaTieuDe}</h2>
                <span className={s.note}>{tx.capDaSoat(tq.banGia.length)}</span>
              </div>
              <div className={h.luoiBg}>
                {tq.banGia.map((t) => (
                  <button key={`${t.ja}|${t.zh}`} type="button" className={h.theBg} onClick={() => chonChu(dau === 'zh' ? t.zh : t.ja)}>
                    <span className={h.theBgDau}>
                      <span className={`${h.tuChu} ${h.ja}`} lang="ja">{t.ja}</span>
                      {t.zh !== t.ja ? <span className={`${h.tuChu} ${h.zh}`} lang="zh-Hans">{t.zh}</span> : null}
                      <span className={h.theBgHV}>{t.hv}</span>
                    </span>
                    <dl className={h.hai}>
                      <dt data-ben="ja">{tx.nhat}</dt><dd>{t.nghiaJa}{t.jaDoc && !t.nghiaJa?.includes(t.jaDoc) ? ` (${t.jaDoc})` : ''}</dd>
                      <dt data-ben="zh">{tx.trung}</dt><dd>{t.nghiaZh}{t.py ? ` (${t.py})` : ''}</dd>
                    </dl>
                    {t.gc ? <span className={h.tuGhiChu}>{t.gc}</span> : null}
                  </button>
                ))}
              </div>
            </section>
            {tq.chuBanGia.length ? (
              <section className={s.section}>
                <div className={s.sectionHead}><h2 className={s.h2}>{tx.chuDonNham}</h2><span className={s.note}>{tx.motChuHaiNghia}</span></div>
                <div className={h.luoiChu}>{tq.chuBanGia.map((n) => <OChu key={n.k} n={n} dau={dau} onChon={chonChu} />)}</div>
              </section>
            ) : null}
            <section className={s.section}>
              <div className={s.sectionHead}><h2 className={s.h2}>{tx.motPhan}</h2><span className={s.note}>{tx.lechSacThai}</span></div>
              <DanhSachTu ds={tq.motPhan} dau={dau} onTra={onTra} />
            </section>
            <section className={s.section}>
              <div className={s.sectionHead}><h2 className={s.h2}>{tx.hocMotLan}</h2><span className={s.note}>{tx.nghiaGiong}</span></div>
              <div className={h.chipTu}>
                {tq.mau.map((t) => (
                  <button key={t.ja} type="button" className={h.chipTuNut} onClick={() => chonChu(dau === 'zh' ? t.zh : t.ja)}>
                    <b className={dau === 'zh' ? h.zh : h.ja} lang={dau === 'zh' ? 'zh-Hans' : 'ja'}>{dau === 'zh' ? t.zh : t.ja}</b><span>{t.hv}</span>
                  </button>
                ))}
              </div>
            </section>
          </>
        ) : null}
        {!tq && !loi ? <div className={s.trong}>{tx.dangTaiHv}</div> : null}

        <p className={h.nguon}>{tx.nguonHv}</p>
      </div>
      {tra ? <TraNhanh chu={tra.chu} nn={tra.nn} dong={dongTra} /> : null}
    </KhungCTL>
  );
}
