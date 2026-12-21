'use client';

/**
 * ⌨️ Từ điển lệnh — trang chính (/tu-dien-lenh) và trang nhóm (/tu-dien-lenh/nhom/<id>).
 * Tải chỉ mục gọn MỘT lần (SSR truyền `chiMuc`; app desktop tự gọi API) rồi tìm/lọc ngay ở trình duyệt.
 * `?q=` điền sẵn ô tìm (link chia sẻ được). "Đã lưu / đã học / xem gần đây" nằm ở localStorage (`soTay`).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Bookmark, BookmarkCheck, Search, X } from 'lucide-react';
import {
  apiTuDien, chuanHoa, nhacCuaMuc, soTay, TEN_HDH, TEN_MUC, thuocNhom, timLenh,
  type ChiMucTuDien, type DanhMucNhom, type HeDieuHanh, type MucChiMuc, type MucDo, type NhomLenh,
} from '@/lib/tuDienLenh';
import s from './tuDienLenh.module.css';

const GOI_Y = ['xem ip', 'xem cấu hình máy', 'cài thư viện python', 'xem log mới nhất', 'tìm file lớn', 'huỷ commit vừa rồi', 'cổng nào đang mở', 'giải nén file', 'tắt máy hẹn giờ', 'tiến trình ngốn RAM'];
const BUOC = 80;
/** Thứ tự HĐH trong một danh mục con (nhóm `xepTheoHdh`): lệnh chạy mọi nơi → Linux → macOS → Windows. */
const hangHdh = (m: MucChiMuc) => (m.hdh.length === 3 ? 0 : m.hdh.includes('linux') ? 1 : m.hdh.includes('macos') ? 2 : 3);

/**
 * Nhóm / danh mục con khớp câu tìm — "cài thư viện" ⇒ mở thẳng nhóm "Cài thư viện & công cụ", "cài thư viện python" ⇒
 * danh mục Python. Khớp khi MỌI từ (≥ 2 ký tự, bỏ từ đệm) của câu tìm có trong tên + mô tả. Tối đa 4 lối tắt.
 */
const TU_BO = new Set(['toi', 'minh', 'muon', 'cua', 'cho', 'cach', 'lam', 'sao', 'nhu', 'the', 'nao', 'tren', 'trong', 'bang', 'lenh']);
function nhomKhopCau(nhom: NhomLenh[], q: string): Array<{ href: string; icon: string; ten: string; so?: number }> {
  const tu = chuanHoa(q).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter((t) => t.length >= 2 && !TU_BO.has(t));
  if (!tu.length) return [];
  const co = (vb: string) => { const v = ` ${chuanHoa(vb).replace(/[^a-z0-9]+/g, ' ')} `; return tu.every((t) => v.includes(` ${t}`)); };
  const kq: Array<{ href: string; icon: string; ten: string; so?: number }> = [];
  for (const g of nhom) {
    const dms = (g.danhMuc ?? []).filter((dm) => co(`${g.ten} ${dm.ten} ${dm.moTa ?? ''}`));
    if (dms.length) for (const dm of dms) kq.push({ href: `/tu-dien-lenh/nhom/${g.id}#dm-${dm.id}`, icon: dm.icon ?? g.icon, ten: `${g.ten} › ${dm.ten}` });
    else if (co(`${g.ten} ${g.moTa}`)) kq.push({ href: `/tu-dien-lenh/nhom/${g.id}`, icon: g.icon, ten: g.ten, so: g.so });
  }
  return kq.slice(0, 4);
}

/** Chia lệnh của một nhóm hub theo danh mục con (giữ thứ tự danh mục khai ở _nhom.json); lệnh lạc danh mục ⇒ "Khác". */
function chiaDanhMuc(g: NhomLenh, ds: MucChiMuc[]): Array<{ dm: DanhMucNhom; lenh: MucChiMuc[] }> {
  const dms = g.danhMuc ?? [];
  const kq = dms.map((dm) => ({ dm, lenh: ds.filter((m) => m.danhMuc === dm.id) }));
  const khac = ds.filter((m) => !dms.some((dm) => dm.id === m.danhMuc));
  if (khac.length) kq.push({ dm: { id: 'khac', ten: 'Khác', icon: '•' }, lenh: khac });
  if (g.xepTheoHdh) for (const x of kq) x.lenh = x.lenh.map((m, i) => ({ m, i })).sort((a, b) => hangHdh(a.m) - hangHdh(b.m) || a.i - b.i).map((x2) => x2.m);
  return kq.filter((x) => x.lenh.length);
}

function useSoTayDs() {
  const [st, datSt] = useState<{ luu: string[]; hoc: string[]; gan: string[] }>({ luu: [], hoc: [], gan: [] });
  useEffect(() => {
    const doc = () => datSt({ luu: soTay.daLuu(), hoc: soTay.daHoc(), gan: soTay.ganDay() });
    doc();
    window.addEventListener(soTay.SU_KIEN, doc);
    window.addEventListener('storage', doc);
    return () => { window.removeEventListener(soTay.SU_KIEN, doc); window.removeEventListener('storage', doc); };
  }, []);
  return st;
}

function Hang({ m, luu, hoc }: { m: MucChiMuc; luu: boolean; hoc: boolean }) {
  return (
    <li className={s.hang}>
      <Link href={`/tu-dien-lenh/${m.slug}`}>
        <span className={`${s.tenLenh} ${s.mono}`}>{m.ten}</span>
        <span className={s.tomTat}>{m.tomTat}</span>
        <span className={s.nhanHang}>
          <span className={s.huy} data-muc={m.muc}>{TEN_MUC[m.muc]}</span>
          {m.nguyHiem ? <span className={s.huy} data-nguy="">Nguy hiểm</span> : null}
          {hoc ? <span className={s.huy} data-da-hoc="">Đã học</span> : null}
        </span>
        <span className={`${s.viDuDong} ${s.mono}`}>{nhacCuaMuc(m)} {m.viDu}</span>
      </Link>
      <button
        type="button"
        className={s.sao}
        aria-pressed={luu}
        aria-label={luu ? `Bỏ lưu ${m.ten}` : `Lưu ${m.ten}`}
        title={luu ? 'Bỏ lưu' : 'Lưu lệnh'}
        onClick={() => soTay.doiLuu(m.slug)}
      >
        {luu ? <BookmarkCheck size={17} aria-hidden /> : <Bookmark size={17} aria-hidden />}
      </button>
    </li>
  );
}

export default function TrangTuDien({ chiMuc, nhomDau }: { chiMuc?: ChiMucTuDien | null; nhomDau?: string }) {
  const params = useParams<{ nhom?: string }>();
  const nhom = nhomDau ?? params?.nhom ?? '';
  const [d, datD] = useState<ChiMucTuDien | null>(chiMuc ?? null);
  const [loi, datLoi] = useState('');
  useEffect(() => {
    if (chiMuc) return;
    apiTuDien.chiMuc().then(datD).catch(() => datLoi('Không tải được từ điển — kiểm tra mạng rồi tải lại trang.'));
  }, [chiMuc]);

  const [q, datQ] = useState('');
  const [hdh, datHdh] = useState<'' | HeDieuHanh>('');
  const [muc, datMuc] = useState<'' | MucDo>('');
  const [chiLuu, datChiLuu] = useState(false);
  const [soHien, datSoHien] = useState(BUOC);
  const oTim = useRef<HTMLInputElement>(null);
  const sotay = useSoTayDs();

  // ?q= khi vào trang (đọc trực tiếp location — tránh useSearchParams bắt cả trang phải bọc Suspense).
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const v = p.get('q'); if (v) datQ(v.slice(0, 120));
    const h = p.get('hdh'); if (h === 'linux' || h === 'macos' || h === 'windows') datHdh(h);
    // Mức + "Đã lưu" cũng nằm trên URL (21/12/2026) ⇒ mở một lệnh rồi Back vẫn giữ nguyên bộ lọc.
    const m = p.get('muc'); if (m && m in TEN_MUC) datMuc(m as MucDo);
    if (p.get('luu') === '1') datChiLuu(true);
  }, []);
  // Ghi ngược ?q= (không thêm lịch sử).
  useEffect(() => {
    const t = window.setTimeout(() => {
      const u = new URL(window.location.href);
      if (q.trim()) u.searchParams.set('q', q.trim()); else u.searchParams.delete('q');
      if (hdh) u.searchParams.set('hdh', hdh); else u.searchParams.delete('hdh');
      if (muc) u.searchParams.set('muc', muc); else u.searchParams.delete('muc');
      if (chiLuu) u.searchParams.set('luu', '1'); else u.searchParams.delete('luu');
      const moi = `${u.pathname}${u.search}${u.hash}`;
      if (moi !== `${window.location.pathname}${window.location.search}${window.location.hash}`) window.history.replaceState(window.history.state, '', moi);
    }, 300);
    return () => window.clearTimeout(t);
  }, [q, hdh, muc, chiLuu]);
  useEffect(() => { datSoHien(BUOC); }, [q, hdh, muc, chiLuu, nhom]);

  // Phím "/" ⇒ ô tìm (trừ khi đang gõ ở ô khác).
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable))) {
        e.preventDefault(); oTim.current?.focus();
      }
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, []);

  const tapLuu = useMemo(() => new Set(sotay.luu), [sotay.luu]);
  const tapHoc = useMemo(() => new Set(sotay.hoc), [sotay.hoc]);
  const nhomHien = d?.nhom.find((g) => g.id === nhom) ?? null;
  const ketQua = useMemo(
    () => (d ? timLenh(d.lenh, q, { nhom: nhom || undefined, hdh: hdh || undefined, muc: muc || undefined, chiLuu: chiLuu ? tapLuu : null }) : []),
    [d, q, nhom, hdh, muc, chiLuu, tapLuu],
  );
  // Trang nhóm hub (có danh mục con) + chưa gõ tìm ⇒ chia khối theo danh mục, có mục lục nhỏ ở trên.
  const theoDm = useMemo(
    () => (nhomHien?.danhMuc?.length && !q.trim() ? chiaDanhMuc(nhomHien, ketQua) : null),
    [nhomHien, ketQua, q],
  );
  const loiTat = useMemo(() => (d && q.trim() && !nhom ? nhomKhopCau(d.nhom, q) : []), [d, q, nhom]);
  const theoSlug = useMemo(() => new Map((d?.lenh ?? []).map((m) => [m.slug, m])), [d]);
  const ngay = d?.lenhCuaNgay ? theoSlug.get(d.lenhCuaNgay) ?? null : null;
  const dangLoc = !!(q.trim() || hdh || muc || chiLuu || nhom);
  const router = useRouter();
  const diToi = useCallback((slug: string) => { router.push(`/tu-dien-lenh/${slug}`); }, [router]);

  const tongHoc = d ? d.lenh.filter((m) => tapHoc.has(m.slug)).length : 0;
  /**
   * Số ở cột nhóm THEO bộ lọc HĐH/mức (21/12/2026). Trước đó cột luôn ghi tổng (791) trong khi lọc Linux chỉ ra 690 —
   * người xem không biết số nào là số nào. Có lọc ⇒ "khớp / tổng" + dòng ghi chú.
   */
  const coLocDem = !!(hdh || muc);
  const demLoc = useMemo(() => {
    if (!d || !coLocDem) return null;
    const loc = { hdh: hdh || undefined, muc: muc || undefined };
    const theoNhom = new Map(d.nhom.map((g) => [g.id, timLenh(d.lenh, '', { ...loc, nhom: g.id }).length]));
    return { tong: timLenh(d.lenh, '', loc).length, theoNhom };
  }, [d, coLocDem, hdh, muc]);
  const moTaLoc = [hdh ? TEN_HDH[hdh] : '', muc ? TEN_MUC[muc] : ''].filter(Boolean).join(' · ');
  const tieuDe = nhomHien ? `${nhomHien.icon} ${nhomHien.ten}` : 'Từ điển lệnh';

  return (
    <main className={s.trang}>
      <header className={s.dau}>
        <div>
          {nhomHien ? <nav className={s.vet} aria-label="Đường dẫn"><Link href="/tu-dien-lenh">Từ điển lệnh</Link><span aria-hidden>/</span><span>{nhomHien.ten}</span></nav> : null}
          <h1 className={s.tieuDe}>{tieuDe}</h1>
          <p className={s.phuDe}>
            {nhomHien ? nhomHien.moTa : 'Lệnh terminal kỹ sư dùng mỗi ngày — Linux, macOS, Windows, git, docker, kubectl, cloud, database, bảo mật. Mỗi lệnh có ví dụ bấm là chép, output mẫu, lỗi hay gặp và bài học liên quan.'}
          </p>
        </div>
        {d ? (
          <p className={s.soLieu}>
            <b>{nhomHien ? nhomHien.so : d.lenh.length}</b> lệnh{nhomHien ? '' : <> trong <b>{d.nhom.length}</b> nhóm</>}
            {tongHoc ? <> · bạn đã học <b>{tongHoc}</b></> : null}
          </p>
        ) : null}
      </header>

      <form
        role="search"
        onSubmit={(e) => { e.preventDefault(); if (ketQua[0] && q.trim()) diToi(ketQua[0].slug); }}
      >
        <label className={s.oTim}>
          <span className={`${s.nhac} ${s.mono}`} aria-hidden><span>~/tu-dien-lenh</span> $</span>
          <input
            ref={oTim}
            className={s.mono}
            type="search"
            value={q}
            onChange={(e) => datQ(e.target.value)}
            placeholder={nhomHien ? `tìm trong ${nhomHien.ten}…` : 'gõ tên lệnh hoặc "tôi muốn…" (vd: xem log)'}
            aria-label="Tìm lệnh theo tên, mô tả hoặc việc bạn muốn làm"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="go"
          />
          {q ? (
            <button type="button" className={s.xoaTim} onClick={() => { datQ(''); oTim.current?.focus(); }} aria-label="Xoá ô tìm"><X size={18} /></button>
          ) : <kbd className={`${s.phimTat} ${s.mono}`} aria-hidden>/</kbd>}
        </label>
      </form>
      {!q && !nhom ? (
        <div className={s.goiY} aria-label="Gợi ý tìm">
          {GOI_Y.map((g) => <button key={g} type="button" onClick={() => datQ(g)}><Search size={12} aria-hidden /> {g}</button>)}
        </div>
      ) : null}

      <div className={s.hangLoc}>
        <div className={s.phan} role="group" aria-label="Hệ điều hành">
          <button type="button" aria-pressed={!hdh} onClick={() => datHdh('')}>Mọi HĐH</button>
          {(Object.keys(TEN_HDH) as HeDieuHanh[]).map((h) => (
            <button key={h} type="button" aria-pressed={hdh === h} onClick={() => datHdh(hdh === h ? '' : h)}>{TEN_HDH[h]}</button>
          ))}
        </div>
        <div className={s.phan} role="group" aria-label="Mức độ">
          <button type="button" aria-pressed={!muc} onClick={() => datMuc('')}>Mọi mức</button>
          {(Object.keys(TEN_MUC) as MucDo[]).map((m) => (
            <button key={m} type="button" aria-pressed={muc === m} onClick={() => datMuc(muc === m ? '' : m)}>{TEN_MUC[m]}</button>
          ))}
        </div>
        <button type="button" className={s.nutNho} aria-pressed={chiLuu} onClick={() => datChiLuu((v) => !v)}>
          <Bookmark size={15} aria-hidden /> Đã lưu{sotay.luu.length ? ` (${sotay.luu.length})` : ''}
        </button>
      </div>

      {d ? (
        <nav className={s.chipNhom} aria-label="Nhóm lệnh">
          <Link href="/tu-dien-lenh" aria-current={!nhom ? 'page' : undefined}>Tất cả</Link>
          {d.nhom.map((g) => <Link key={g.id} href={`/tu-dien-lenh/nhom/${g.id}`} aria-current={g.id === nhom ? 'page' : undefined}>{g.icon} {g.ten}</Link>)}
        </nav>
      ) : null}

      {!d ? <p className={s.taiLoi}>{loi || 'Đang tải từ điển…'}</p> : (
        <div className={s.luoi}>
          <aside className={s.cotTrai} aria-label="Nhóm lệnh">
            {demLoc ? <p className={s.ghiLoc} style={{ margin: '0 0 8px', fontSize: 13 }}>Số lệnh khớp lọc {moTaLoc} / tổng</p> : null}
            <ul className={s.dsNhom}>
              <li><Link href="/tu-dien-lenh" aria-current={!nhom ? 'page' : undefined}><span className={s.icon} aria-hidden>⌘</span>Tất cả<span className={s.dem}>{demLoc ? `${demLoc.tong}/${d.lenh.length}` : d.lenh.length}</span></Link></li>
              {d.nhom.map((g) => (
                <li key={g.id}>
                  <Link href={`/tu-dien-lenh/nhom/${g.id}`} aria-current={g.id === nhom ? 'page' : undefined}>
                    <span className={s.icon} aria-hidden>{g.icon}</span>{g.ten}<span className={s.dem}>{demLoc ? `${demLoc.theoNhom.get(g.id) ?? 0}/${g.so}` : g.so}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>

          <section aria-live="polite" aria-label="Kết quả">
            {theoDm ? (
              theoDm.length ? (
                <>
                  <nav className={s.mucLucDm} aria-label="Mục lục danh mục">
                    {theoDm.map(({ dm, lenh }) => (
                      <a key={dm.id} href={`#dm-${dm.id}`}>
                        {dm.icon ? <span aria-hidden>{dm.icon}</span> : null}{dm.ten}<span className={s.dem}>{lenh.length}</span>
                      </a>
                    ))}
                  </nav>
                  {hdh || muc || chiLuu ? <p className={s.ghiLoc}>{ketQua.length} lệnh khớp bộ lọc</p> : null}
                  {theoDm.map(({ dm, lenh }) => (
                    <div key={dm.id} className={`${s.khoiNhom} ${s.khoiDm}`} id={`dm-${dm.id}`}>
                      <h2>
                        {dm.icon ? <span aria-hidden>{dm.icon}</span> : null} {dm.ten}
                        <span className={s.demDm}>{lenh.length} lệnh</span>
                      </h2>
                      {dm.moTa ? <p>{dm.moTa}</p> : null}
                      <ul className={s.dsLenh}>
                        {lenh.map((m) => <Hang key={m.slug} m={m} luu={tapLuu.has(m.slug)} hoc={tapHoc.has(m.slug)} />)}
                      </ul>
                    </div>
                  ))}
                </>
              ) : (
                <div className={s.rong}><p>Không có lệnh nào trong nhóm này khớp bộ lọc. Bỏ bớt bộ lọc HĐH / mức để xem lại.</p></div>
              )
            ) : dangLoc ? (
              ketQua.length ? (
                <div className={s.khoiNhom}>
                  {loiTat.length ? (
                    <nav className={s.mucLucDm} aria-label="Nhóm khớp câu tìm">
                      {loiTat.map((x) => (
                        <Link key={x.href} href={x.href}><span aria-hidden>{x.icon}</span>Mở {x.ten}{x.so ? <span className={s.dem}>{x.so}</span> : null}</Link>
                      ))}
                    </nav>
                  ) : null}
                  {q.trim() || hdh || muc || chiLuu ? <p>{ketQua.length} lệnh khớp{q.trim() ? <> với “{q.trim()}”</> : null}</p> : null}
                  <ul className={s.dsLenh}>
                    {ketQua.slice(0, soHien).map((m) => <Hang key={m.slug} m={m} luu={tapLuu.has(m.slug)} hoc={tapHoc.has(m.slug)} />)}
                  </ul>
                  {ketQua.length > soHien ? <button type="button" className={s.xemThem} onClick={() => datSoHien((n) => n + BUOC)}>Xem thêm {Math.min(BUOC, ketQua.length - soHien)} lệnh</button> : null}
                </div>
              ) : (
                <div className={s.rong}>
                  {chiLuu && !sotay.luu.length
                    ? <p>Bạn chưa lưu lệnh nào. Bấm biểu tượng dấu trang ở cuối mỗi dòng để lưu lệnh hay dùng vào đây.</p>
                    : <p>Không có lệnh nào khớp <b>{q.trim() ? `“${q.trim()}”` : 'bộ lọc này'}</b>. Thử từ khác (vd. tên lệnh tiếng Anh như <b>copy</b>, <b>port</b>, <b>log</b>) hoặc bỏ bớt bộ lọc.</p>}
                </div>
              )
            ) : (
              d.nhom.map((g) => {
                const ds = d.lenh.filter((m) => thuocNhom(m, g.id));
                return (
                  <div key={g.id} className={s.khoiNhom}>
                    <h2><Link href={`/tu-dien-lenh/nhom/${g.id}`}><span aria-hidden>{g.icon}</span> {g.ten}</Link></h2>
                    <p>{g.moTa}</p>
                    {g.danhMuc?.length ? (
                      <nav className={s.mucLucDm} aria-label={`Danh mục trong ${g.ten}`}>
                        {chiaDanhMuc(g, ds).map(({ dm, lenh }) => (
                          <Link key={dm.id} href={`/tu-dien-lenh/nhom/${g.id}#dm-${dm.id}`}>
                            {dm.icon ? <span aria-hidden>{dm.icon}</span> : null}{dm.ten}<span className={s.dem}>{lenh.length}</span>
                          </Link>
                        ))}
                      </nav>
                    ) : null}
                    <ul className={s.dsLenh}>
                      {ds.slice(0, 6).map((m) => <Hang key={m.slug} m={m} luu={tapLuu.has(m.slug)} hoc={tapHoc.has(m.slug)} />)}
                    </ul>
                    {ds.length > 6 ? <Link className={s.xemThem} href={`/tu-dien-lenh/nhom/${g.id}`}>Xem cả {ds.length} lệnh {g.ten}</Link> : null}
                  </div>
                );
              })
            )}
          </section>

          <aside className={s.cotPhai} aria-label="Lệnh của ngày và sổ tay">
            {ngay ? (
              <div className={`${s.hop} ${s.ngay}`}>
                <h3>Lệnh của ngày</h3>
                <Link className={`${s.tenNgay} ${s.mono}`} href={`/tu-dien-lenh/${ngay.slug}`}>{ngay.ten}</Link>
                <p>{ngay.tomTat}</p>
                <div className={s.term}><pre className={`${s.termThan} ${s.mono}`}><span className={s.p} aria-hidden>{nhacCuaMuc(ngay)}</span>{ngay.viDu}</pre></div>
              </div>
            ) : null}
            <div className={s.hop}>
              <h3>Đã lưu</h3>
              {sotay.luu.length ? (
                <ul>{sotay.luu.slice(0, 8).map((sl) => theoSlug.get(sl)).filter(Boolean).map((m) => <li key={m!.slug}><Link className={s.mono} href={`/tu-dien-lenh/${m!.slug}`}>{m!.ten}</Link></li>)}</ul>
              ) : <p className={s.ghiNho}>Lệnh bạn lưu sẽ nằm ở đây (lưu trên trình duyệt này).</p>}
            </div>
            {sotay.gan.length ? (
              <div className={s.hop}>
                <h3>Xem gần đây</h3>
                <ul>{sotay.gan.slice(0, 6).map((sl) => theoSlug.get(sl)).filter(Boolean).map((m) => <li key={m!.slug}><Link className={s.mono} href={`/tu-dien-lenh/${m!.slug}`}>{m!.ten}</Link></li>)}</ul>
              </div>
            ) : null}
          </aside>
        </div>
      )}
    </main>
  );
}
