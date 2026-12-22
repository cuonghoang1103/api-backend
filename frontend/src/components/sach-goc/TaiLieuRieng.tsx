'use client';

/**
 * 🖼️ Tài liệu gốc JPD113 (bảng chữ cái, Bài 1–3) + JPD123 (Bài 4–7) — slide của cô, bài tập, đề ôn, quiz, hướng dẫn thi nói,
 * bài đọc, Irodori, từ mới (ảnh từng trang). CHỈ tài khoản được phép (cùng cổng với 📷 Sách gốc); người khác không thấy, API trả 403.
 * URL: `?doc=<id>` mở thẳng một tài liệu · `&trang=N` cuộn tới trang N · `?khoa=JPD113` / `&bai=N` lọc sẵn theo môn / bài.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { NutDoiNgonNgu } from '@/components/language/loi-ra/NutDoiNgonNgu';
import cs from '@/components/sach-hoc/course.module.css';
import { KHOA_TAI_LIEU, NHOM_TAI_LIEU, khoaCua, layTaiLieu, urlTaiLieu, useAnhDuong, useQuyenSachRieng, type DanhMucTaiLieu, type KhoaTaiLieu, type TaiLieuGoc } from './useSachRieng';

const tenBai = (n: number) => (n === 0 ? 'Chữ cái' : `Bài ${n}`);

function Trang({ id, p, tong }: { id: string; p: number; tong: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [gan, setGan] = useState(p <= 2);
  useEffect(() => {
    const el = ref.current;
    if (!el || gan) return;
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setGan(true); io.disconnect(); } }, { rootMargin: '1200px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [gan]);
  const src = useAnhDuong(urlTaiLieu(id, p), gan);
  return (
    <div ref={ref} id={`trang-${p}`} style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 12, opacity: 0.6, margin: '0 0 4px' }}>Trang {p} / {tong}</div>
      <div style={{ minHeight: gan ? undefined : 360, background: 'rgba(128,128,128,.08)', borderRadius: 8, overflow: 'hidden' }}>
        {gan && src && src !== 'loi' && (
          // eslint-disable-next-line @next/next/no-img-element -- ảnh riêng tư qua API, không tối ưu được
          <img src={src} alt={`Trang ${p}`} style={{ width: '100%', height: 'auto', display: 'block' }} loading="lazy" />
        )}
        {src === 'loi' && <p style={{ padding: 16 }}>Không tải được trang này.</p>}
      </div>
    </div>
  );
}

function NhomTaiLieu({ ten, mota, ls, mo }: { ten: string; mota: string; ls: TaiLieuGoc[]; mo: (id: string) => void }) {
  return (
    <section style={{ marginBottom: 18 }}>
      <h3 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 2px' }}>{ten}</h3>
      <p style={{ fontSize: 12, opacity: 0.65, margin: '0 0 6px' }}>{mota}</p>
      <div style={{ display: 'grid', gap: 6 }}>
        {ls.map((d) => (
          <button key={d.id} type="button" onClick={() => mo(d.id)} className={cs.btn}
            style={{ display: 'flex', justifyContent: 'space-between', gap: 8, textAlign: 'left' }}>
            <span>{d.ten}</span><small style={{ opacity: 0.6, whiteSpace: 'nowrap' }}>{d.soTrang} trang</small>
          </button>
        ))}
      </div>
    </section>
  );
}

export default function TaiLieuRieng() {
  const co = useQuyenSachRieng();
  const [dm, setDm] = useState<DanhMucTaiLieu | null>(null);
  const [loi, setLoi] = useState(false);
  const [docId, setDocId] = useState<string | null>(null);
  const [tim, setTim] = useState('');
  const [khoa, setKhoa] = useState<KhoaTaiLieu | null>(null);
  const [bai, setBai] = useState<number | null>(null);

  useEffect(() => { if (co) layTaiLieu().then(setDm).catch(() => setLoi(true)); }, [co]);
  useEffect(() => {
    if (!dm) return;
    const q = new URLSearchParams(window.location.search);
    const d = q.get('doc');
    if (d && dm.taiLieu.some((x) => x.id === d)) setDocId(d);
    const k = q.get('khoa');
    if (k === 'JPD113' || k === 'JPD123') setKhoa(k);
    const b = q.get('bai');
    if (b !== null && /^[0-7]$/.test(b)) setBai(Number(b));
  }, [dm]);
  useEffect(() => {
    if (!docId) return;
    const t = Number(new URLSearchParams(window.location.search).get('trang'));
    if (t > 0) setTimeout(() => document.getElementById(`trang-${t}`)?.scrollIntoView(), 300);
  }, [docId]);

  const doc: TaiLieuGoc | undefined = dm?.taiLieu.find((x) => x.id === docId);
  const moTaiLieu = (id: string) => { setDocId(id); window.scrollTo(0, 0); };
  const ds = useMemo(() => (dm?.taiLieu ?? []).filter((d) =>
    (!tim.trim() || d.ten.toLowerCase().includes(tim.trim().toLowerCase())) &&
    (bai === null || d.bai === bai)), [dm, tim, bai]);
  /** Chip bài của môn đang chọn (chỉ bài có tài liệu). */
  const baiCo = useMemo(() => {
    const co = new Set((dm?.taiLieu ?? []).filter((d) => !khoa || khoaCua(d) === khoa).map((d) => d.bai).filter((b): b is number => typeof b === 'number'));
    return [...co].sort((a, b) => a - b);
  }, [dm, khoa]);
  const nhomBiet = new Set(NHOM_TAI_LIEU.map((g) => g.id));
  const khac = ds.filter((d) => !nhomBiet.has(d.nhom) && (!khoa || khoaCua(d) === khoa));

  if (co === null) return <div style={{ padding: 32 }}>Đang kiểm tra quyền…</div>;
  if (!co) {
    return (
      <div style={{ maxWidth: 560, margin: '96px auto', padding: 16, textAlign: 'center' }}>
        Mục này chỉ dành cho tài khoản được phép. <Link href="/language/ja/dekiru" style={{ fontWeight: 600 }}>Về khoá</Link>
      </div>
    );
  }

  return (
    <div className={`${cs.root} ${cs.ja}`} style={{ maxWidth: 980, margin: '0 auto', padding: '16px 16px 80px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <NutDoiNgonNgu lop={`${cs.iconBtn} ${cs.doiNgonNgu}`} />
        {doc
          ? <button type="button" className={cs.iconBtn} onClick={() => setDocId(null)} aria-label="Về danh sách"><ArrowLeft size={18} /></button>
          : <Link href="/language/ja/dekiru/sach-goc" className={cs.iconBtn} aria-label="Về sách gốc"><ArrowLeft size={18} /></Link>}
        <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>🖼️ {doc ? doc.ten : 'Tài liệu gốc JPD113 · JPD123 (riêng)'}</h1>
      </div>

      {!doc && (
        <>
          <p style={{ fontSize: 14, opacity: 0.8, margin: '0 0 12px' }}>
            Slide của cô, bài tập, đề ôn, quiz, hướng dẫn thi nói, bài đọc, Irodori và danh sách từ mới — đúng bản gốc, từng trang. Chỉ mình bạn xem được.
            File nghe CD có nút phát ngay ở <Link href="/language/ja/dekiru/sach-goc/nghe" style={{ fontWeight: 600 }}>🎧 Bản chép nghe</Link>.
          </p>
          <input value={tim} onChange={(e) => setTim(e.target.value)} placeholder="Tìm tài liệu (vd: Slot 12, BT ngữ pháp…)" aria-label="Tìm"
            style={{ width: '100%', maxWidth: 420, padding: '6px 10px', borderRadius: 8, border: '1px solid rgba(128,128,128,.4)', background: 'transparent', color: 'inherit', marginBottom: 12 }} />
          {loi && <p>Không tải được danh mục. Thử tải lại trang.</p>}
          {dm && dm.taiLieu.length === 0 && <p>Chưa có tài liệu nào được tải lên.</p>}
          {!dm && !loi && <p>Đang tải…</p>}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
            {([null, ...KHOA_TAI_LIEU.map((k) => k.id)] as Array<KhoaTaiLieu | null>).map((k) => (
              <button key={k ?? 'tat-ca'} type="button" className={cs.btn} onClick={() => { setKhoa(k); setBai(null); }}
                style={{ fontWeight: khoa === k ? 700 : 400, outline: khoa === k ? '2px solid currentColor' : undefined }}>
                {k ?? 'Cả hai môn'}
              </button>
            ))}
          </div>
          {baiCo.length > 1 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
              {[null, ...baiCo].map((n) => (
                <button key={n ?? 'moi-bai'} type="button" className={cs.btn} onClick={() => setBai(n)}
                  style={{ padding: '2px 10px', fontSize: 13, fontWeight: bai === n ? 700 : 400, outline: bai === n ? '2px solid currentColor' : undefined }}>
                  {n === null ? 'Mọi bài' : tenBai(n)}
                </button>
              ))}
            </div>
          )}
          {KHOA_TAI_LIEU.filter((k) => !khoa || khoa === k.id).map((k) => {
            const nhom = NHOM_TAI_LIEU.filter((g) => g.khoa === k.id).map((g) => ({ g, ls: ds.filter((d) => d.nhom === g.id) })).filter((x) => x.ls.length);
            if (!nhom.length) return null;
            return (
              <div key={k.id} style={{ marginBottom: 8 }}>
                <h2 style={{ fontSize: 17, fontWeight: 700, margin: '8px 0 10px', paddingBottom: 4, borderBottom: '1px solid rgba(128,128,128,.3)' }}>{k.ten}</h2>
                {nhom.map(({ g, ls }) => <NhomTaiLieu key={g.id} ten={g.ten} mota={g.mota} ls={ls} mo={moTaiLieu} />)}
              </div>
            );
          })}
          {NHOM_TAI_LIEU.filter((g) => g.khoa === 'chung').map((g) => {
            const ls = ds.filter((d) => d.nhom === g.id);
            return ls.length ? <NhomTaiLieu key={g.id} ten={g.ten} mota={g.mota} ls={ls} mo={moTaiLieu} /> : null;
          })}
          {!!khac.length && <NhomTaiLieu ten="Tài liệu khác" mota="Chưa xếp nhóm." ls={khac} mo={moTaiLieu} />}
          {dm && dm.taiLieu.length > 0 && bai !== null && !ds.length && <p>Chưa có tài liệu nào cho {tenBai(bai)}.</p>}
          {!!dm?.lienNgoai.length && khoa !== 'JPD113' && (
            <section>
              <h2 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 6px' }}>Link làm thử của cô (JPD123)</h2>
              {dm.lienNgoai.map((l) => <p key={l.url} style={{ margin: '0 0 4px' }}><a href={l.url} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600 }}>{l.ten} ↗</a></p>)}
            </section>
          )}
        </>
      )}

      {doc && (
        <div>
          {Array.from({ length: doc.soTrang }, (_, k) => <Trang key={`${doc.id}-${k + 1}`} id={doc.id} p={k + 1} tong={doc.soTrang} />)}
        </div>
      )}
    </div>
  );
}
