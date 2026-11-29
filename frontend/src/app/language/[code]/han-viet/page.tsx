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

type Ben = 'ja' | 'zh';
const NHAN_DC: Record<string, string> = { 'ban-gia': 'Bạn giả', 'mot-phan': 'Khác một phần', giong: 'Đã soát: giống', chua: 'Chưa soát nghĩa' };
const GOI_Y = ['経済', '学', '勉強', 'kinh tế', 'べんきょう', 'jingji', '机', '愛'];
const so = (n: number) => n.toLocaleString('vi-VN');
const capJa = (c?: string) => (c ? `JLPT ${c}` : '');
const capZh = (c?: string) => (c ? `HSK ${c}` : '');

/** Nhãn đối chiếu nghĩa — từ CHƯA soát tay KHÔNG BAO GIỜ được hiện là "giống". */
function NhanDc({ dc }: { dc?: string }) {
  const k = dc ?? 'chua';
  return <span className={h.dc} data-dc={k} title={k === 'chua' ? 'Âm Hán Việt khớp, nhưng nghĩa hai bên chưa có người soát — xem nghĩa từng bên.' : undefined}>{NHAN_DC[k]}</span>;
}

/** Ba cột Nhật · Trung · Hán Việt của MỘT nhóm chữ. Cột của ngôn ngữ đang học đứng đầu. */
function TheNhom({ n, dau }: { n: NhomChuHV; dau: Ben }) {
  // Phồn thể chỉ hiện khi khác dạng giản thể (經 ≠ 经); 学/學 cũng vậy, còn 社 thì cả hai bên là một.
  const phon = n.zh?.length && !n.zh.includes(n.k) ? n.k : null;
  const cotJa = (
    <div className={h.cot} data-ben="ja" key="ja">
      <div className={h.benNhan}>日本語 · Tiếng Nhật</div>
      {n.ja?.length ? (
        <>
          <div className={`${h.chuLon} ${h.ja}`} lang="ja">{n.ja.join(' ')}</div>
          <dl className={h.doc}>
            <dt>On</dt><dd lang="ja">{n.on?.length ? n.on.join('、') : '—'}</dd>
            <dt>Kun</dt><dd lang="ja">{n.kun?.length ? n.kun.join('、') : '—'}</dd>
          </dl>
          <div className={h.nhanHang}>{n.jlpt ? <span className={h.nhan}>{capJa(n.jlpt)}</span> : null}{n.quocTu ? <span className={h.nhan}>国字 · chữ Nhật tự tạo</span> : null}</div>
        </>
      ) : <div className={h.trong}>Tiếng Nhật hiện đại ít dùng chữ này.</div>}
    </div>
  );
  const cotZh = (
    <div className={h.cot} data-ben="zh" key="zh">
      <div className={h.benNhan}>中文 · Tiếng Trung</div>
      {n.zh?.length ? (
        <>
          <div className={`${h.chuLon} ${h.zh}`} lang="zh-Hans">{n.zh.join(' ')}{phon ? <small lang="zh-Hant" title="Phồn thể">{phon}</small> : null}</div>
          <dl className={h.doc}>
            <dt>Pinyin</dt><dd>{n.py?.length ? n.py.join(', ') : '—'}</dd>
            {phon ? <><dt>Phồn</dt><dd lang="zh-Hant">{phon} (Đài Loan, Hồng Kông, sách cổ)</dd></> : null}
          </dl>
          <div className={h.nhanHang}>{n.hsk ? <span className={h.nhan}>{capZh(n.hsk)}</span> : null}</div>
        </>
      ) : <div className={h.trong}>Không có trong danh sách HSK 3.0.</div>}
    </div>
  );
  const cotVi = (
    <div className={h.cot} data-ben="vi" key="vi">
      <div className={h.benNhan}>Hán Việt</div>
      {n.hv.length ? (
        <>
          <div className={h.amLon}>{n.hv[0]}</div>
          {n.hv.length > 1 ? <div className={h.amPhu}>Âm khác: {n.hv.slice(1).join(', ')}</div> : null}
        </>
      ) : <div className={h.amLon} style={{ fontSize: 22 }}>{n.quocTu ? 'Không có âm gốc' : 'Chưa rõ âm'}</div>}
      {n.nghia ? <div className={h.nghia}>{n.nghia}</div> : null}
      {n.en ? <div className={h.nghiaEn} lang="en">{n.en}</div> : null}
      <div className={h.nhanHang}>
        {n.net ? <span className={h.nhan}>{n.net} nét</span> : null}
        <span className={h.nhan} title="Nguồn của âm Hán Việt">
          {n.hvNguon === 'unihan' ? 'Âm theo Unihan — chưa soát tay' : n.hvNguon === 'quoc-tu' ? 'Chữ Nhật tự tạo' : 'Âm đã soát tay'}
        </span>
      </div>
    </div>
  );
  return <div className={h.cau}>{dau === 'zh' ? [cotZh, cotJa, cotVi] : [cotJa, cotZh, cotVi]}</div>;
}

function CanhBgChu({ n }: { n: NhomChuHV }) {
  if (!n.bg) return null;
  return (
    <div className={h.canh} data-loai={n.bg.loai}>
      <div className={h.canhTieuDe}><AlertTriangle size={15} /> {n.bg.loai === 'ban-gia' ? 'Bạn giả — cùng chữ, nghĩa khác' : 'Khác một phần'}</div>
      <dl className={h.hai}>
        <dt data-ben="ja">Nhật</dt><dd>{n.bg.ja}</dd>
        <dt data-ben="zh">Trung</dt><dd>{n.bg.zh}</dd>
        {n.bg.vi ? <><dt>Việt</dt><dd>{n.bg.vi}</dd></> : null}
      </dl>
    </div>
  );
}

/** Một dòng từ ghép chung. Chạm chữ Nhật/Trung ⇒ tra từ điển ngôn ngữ đó. */
function DongTu({ t, dau, onTra }: { t: TuGhepHV; dau: Ben; onTra: (chu: string, nn: Ben) => void }) {
  const ja = (
    <button type="button" className={h.tuBen} onClick={() => onTra(t.ja, 'ja')} key="ja" aria-label={`Tra tiếng Nhật: ${t.ja}`}>
      <span className={`${h.tuChu} ${h.ja}`} lang="ja">{t.ja}</span>
      {t.jaDoc ? <span className={h.tuDoc} lang="ja">{t.jaDoc}</span> : null}
      {t.jlpt ? <span className={h.tuCap}>{capJa(t.jlpt)}</span> : null}
    </button>
  );
  const zh = (
    <button type="button" className={h.tuBen} onClick={() => onTra(t.zh, 'zh')} key="zh" aria-label={`Tra tiếng Trung: ${t.zh}`}>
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
            {t.nghiaJa ? <div><span>Nhật:</span> {t.nghiaJa}</div> : null}
            {t.nghiaZh ? <div><span>Trung:</span> {t.nghiaZh}</div> : null}
          </div>
        ) : t.nghiaJa || t.nghiaZh ? (
          <div className={h.tuNghia}>{t.dc === 'giong' ? (t.nghiaJa ?? t.nghiaZh) : <><span>{t.nghiaJa ? 'Nhật:' : 'Trung:'}</span> {t.nghiaJa ?? t.nghiaZh}</>}</div>
        ) : <div className={h.tuNghia} style={{ color: 'var(--lh-ink-3)' }}>Chạm chữ bên trái để xem nghĩa trong từ điển.</div>}
        {t.gc ? <div className={h.tuGhiChu}>{t.gc}</div> : null}
      </div>
    </div>
  );
}

function DanhSachTu({ ds, dau, onTra, tong }: { ds: TuGhepHV[]; dau: Ben; onTra: (chu: string, nn: Ben) => void; tong?: number }) {
  const [het, setHet] = useState(false);
  const hien = het ? ds : ds.slice(0, 20);
  return (
    <>
      <div className={h.dsTu}>
        <div className={h.cotDau}>{dau === 'zh' ? <><span>Tiếng Trung</span><span>Tiếng Nhật</span></> : <><span>Tiếng Nhật</span><span>Tiếng Trung</span></>}<span>Hán Việt · nghĩa</span></div>
        {hien.map((t) => <DongTu key={`${t.ja}|${t.zh}`} t={t} dau={dau} onTra={onTra} />)}
      </div>
      {ds.length > hien.length ? <button type="button" className={`${s.chip} ${h.xemThem}`} onClick={() => setHet(true)}>Xem thêm {ds.length - hien.length} từ</button> : null}
      {tong && tong > ds.length ? <p className={s.note} style={{ marginTop: 8 }}>Hiện {ds.length}/{so(tong)} từ — gõ cụ thể hơn để thu hẹp.</p> : null}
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
  const code = String(useParams().code);
  const dau: Ben = code === 'zh' ? 'zh' : 'ja';
  const hopLe = code === 'ja' || code === 'zh';
  const [tq, setTq] = useState<TongQuanHV | null>(null);
  const [q, setQ] = useState('');
  const [kq, setKq] = useState<KetQuaTraHV | null>(null);
  const [chon, setChon] = useState<string | null>(null);
  const [the, setThe] = useState<TheChuHV | null>(null);
  const [loi, setLoi] = useState<string | null>(null);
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
    apiHanViet.tongQuan().then((d) => song && setTq(d)).catch((e) => song && setLoi(loiMang(e)));
    return () => { song = false; };
  }, [hopLe]);

  // Tra theo ô gõ (chờ 250 ms ngừng gõ).
  useEffect(() => {
    const t = q.trim();
    if (!t) { setKq(null); return; }
    let song = true;
    const hen = setTimeout(() => {
      apiHanViet.tra(t).then((d) => song && setKq(d)).catch((e) => song && setLoi(loiMang(e)));
    }, 250);
    return () => { song = false; clearTimeout(hen); };
  }, [q]);

  useEffect(() => {
    if (!chon) { setThe(null); return; }
    let song = true;
    setThe(null);
    apiHanViet.the(chon).then((d) => song && setThe(d)).catch((e) => { if (song) { setThe({ chu: [], tuGhep: [], tongTuGhep: 0 }); setLoi(loiMang(e)); } });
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
      <KhungCTL code={code} dangO="hoc-tu-vung" tieuDe="Cầu Hán Việt">
        <div className={s.trong}>
          Cầu Hán Việt nối chữ Hán của tiếng Nhật và tiếng Trung với âm Hán Việt.{' '}
          <Link href="/language/ja/han-viet" style={{ color: 'var(--lh-accent)' }}>Mở cho tiếng Nhật</Link> ·{' '}
          <Link href="/language/zh/han-viet" style={{ color: 'var(--lh-accent)' }}>tiếng Trung</Link>
        </div>
      </KhungCTL>
    );
  }

  return (
    <KhungCTL code={code} dangO="han-viet" tieuDe="Cầu Hán Việt">
      <div className={h.vung}>
        <p className={s.eyebrow}>Một chữ · ba ngôn ngữ</p>
        <h1 className={s.h1}>Cầu Hán Việt</h1>
        <p className={s.lede}>
          Người Việt đã biết sẵn hàng nghìn âm Hán Việt. Gõ một chữ Hán ở bất kỳ dạng nào (Nhật <span className={h.ja} lang="ja">経</span>,
          giản thể <span className={h.zh} lang="zh-Hans">经</span>, phồn thể <span className={h.zh} lang="zh-Hant">經</span>), một âm Hán Việt,
          kana hay pinyin — xem chữ đó ở cả hai ngôn ngữ và các từ ghép dùng chung, kèm cảnh báo những cặp &quot;bạn giả&quot; cùng chữ khác nghĩa.
        </p>
        <label className={h.timO}>
          <Search size={18} style={{ color: 'var(--lh-ink-3)', flex: 'none' }} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="経済 · 经济 · kinh tế · けいざい · jingji" aria-label="Tra chữ Hán, âm Hán Việt, kana hoặc pinyin" maxLength={40} />
          {q ? <button type="button" className={s.icoBtn} onClick={() => setQ('')} aria-label="Xoá ô tra"><X size={16} /></button> : null}
        </label>
        <div className={h.goiY}>
          <span className={s.note}>Thử:</span>
          {GOI_Y.map((g) => <button key={g} type="button" className={h.goiYNut} onClick={() => (/[㐀-鿿]/.test(g) && [...g].length === 1 ? chonChu(g) : setQ(g))}>{g}</button>)}
        </div>
        {tq ? (
          <div className={h.soLieu}>
            <span><b>{so(tq.soChu)}</b> chữ có âm Hán Việt</span>
            <span><b>{so(tq.soChuCaHai)}</b> chữ dùng ở cả Nhật lẫn Trung</span>
            <span><b>{so(tq.soTuGhep)}</b> từ ghép chung</span>
            <span><b>{tq.banGia.length + tq.motPhan.length}</b> cặp dễ hiểu nhầm đã soát</span>
          </div>
        ) : null}
        {loi ? <div className={s.loi} style={{ marginTop: 16 }}>{loi}</div> : null}

        {chon ? (
          <section className={h.the} aria-label={`Chữ ${chon}`}>
            <div className={h.theDau}>
              <span>Thẻ chữ</span> <b className={dau === 'zh' ? h.zh : h.ja}>{tieuDeThe}</b>
              <button type="button" className={`${s.icoBtn} ${h.dong}`} onClick={() => chonChu(null)} aria-label="Đóng thẻ chữ"><X size={16} /></button>
            </div>
            {!the ? <div className={s.trong}>Đang tải…</div> : null}
            {the?.chu.map((n) => (
              <div key={n.k}>
                <TheNhom n={n} dau={dau} />
                <CanhBgChu n={n} />
              </div>
            ))}
            {the && !the.chu.length ? <div className={s.trong}>Chưa có chữ “{chon}” trong Cầu Hán Việt.</div> : null}
          </section>
        ) : null}
        {the?.tuGhep.length ? (
          <section className={s.section}>
            <div className={s.sectionHead}>
              <h2 className={s.h2}>Từ ghép chung có chữ {tieuDeThe}</h2>
              <span className={s.note}>{so(the.tongTuGhep)} từ · dễ → khó</span>
            </div>
            <DanhSachTu ds={the.tuGhep} dau={dau} onTra={onTra} tong={the.tongTuGhep} />
          </section>
        ) : null}

        {q.trim() && kq ? (
          <section className={s.section}>
            <div className={s.sectionHead}>
              <h2 className={s.h2}>Kết quả cho “{kq.tim}”</h2>
              <span className={s.note}>{kqChu.length} chữ · {so(kq.tongTuGhep)} từ ghép</span>
            </div>
            {kqChu.length ? <div className={h.luoiChu}>{kqChu.map((n) => <OChu key={n.k} n={n} dau={dau} on={!!chon && [n.k, ...(n.ja ?? []), ...(n.zh ?? [])].includes(chon)} onChon={chonChu} />)}</div> : null}
            {kqTu.length ? <div style={{ marginTop: 16 }}><DanhSachTu key={kq.tim} ds={kqTu} dau={dau} onTra={onTra} tong={kq.tongTuGhep} /></div> : null}
            {!kqChu.length && !kqTu.length ? <div className={s.trong}>Không thấy chữ hay từ ghép chung nào khớp “{kq.tim}”.</div> : null}
          </section>
        ) : null}

        {!q.trim() && tq ? (
          <>
            <section className={s.section}>
              <div className={s.sectionHead}>
                <h2 className={s.h2}>Bạn giả — cùng chữ, khác nghĩa</h2>
                <span className={s.note}>{tq.banGia.length} cặp đã soát tay · bấm để xem thẻ chữ</span>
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
                      <dt data-ben="ja">Nhật</dt><dd>{t.nghiaJa}{t.jaDoc && !t.nghiaJa?.includes(t.jaDoc) ? ` (${t.jaDoc})` : ''}</dd>
                      <dt data-ben="zh">Trung</dt><dd>{t.nghiaZh}{t.py ? ` (${t.py})` : ''}</dd>
                    </dl>
                    {t.gc ? <span className={h.tuGhiChu}>{t.gc}</span> : null}
                  </button>
                ))}
              </div>
            </section>
            {tq.chuBanGia.length ? (
              <section className={s.section}>
                <div className={s.sectionHead}><h2 className={s.h2}>Chữ đơn dễ nhầm</h2><span className={s.note}>một chữ, hai nghĩa</span></div>
                <div className={h.luoiChu}>{tq.chuBanGia.map((n) => <OChu key={n.k} n={n} dau={dau} onChon={chonChu} />)}</div>
              </section>
            ) : null}
            <section className={s.section}>
              <div className={s.sectionHead}><h2 className={s.h2}>Khác một phần</h2><span className={s.note}>trùng nghĩa chính, lệch sắc thái hoặc phạm vi</span></div>
              <DanhSachTu ds={tq.motPhan} dau={dau} onTra={onTra} />
            </section>
            <section className={s.section}>
              <div className={s.sectionHead}><h2 className={s.h2}>Học một lần, dùng hai thứ tiếng</h2><span className={s.note}>đã soát: nghĩa thường gặp giống nhau</span></div>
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
        {!tq && !loi ? <div className={s.trong}>Đang tải Cầu Hán Việt…</div> : null}

        <p className={h.nguon}>
          Nguồn: âm Hán Việt + biến thể chữ từ Unicode Unihan (Unicode License v3), phần lớn chữ thường gặp đã soát/soạn tay
          (kèm thẻ chữ Hán khoá できる日本語); danh sách JLPT của Jonathan Waller (tanos.co.uk, CC BY); HSK 3.0 GF0025-2021
          (danh sách MIT, pinyin CC-CEDICT CC BY-SA 4.0). Từ chưa soát nghĩa được ghi rõ — đừng mặc định hai bên giống nhau.
        </p>
      </div>
      {tra ? <TraNhanh chu={tra.chu} nn={tra.nn} dong={dongTra} /> : null}
    </KhungCTL>
  );
}
