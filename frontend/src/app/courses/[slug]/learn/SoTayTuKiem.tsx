'use client';
/**
 * 📝 Sổ tay 3 dòng + ✅ 3 câu tự kiểm của bài (Bảng học, 03/12/2026) — API /api/v1/bang-hoc/bai/:lessonId.
 *
 * Sổ tay tự lưu 1,2 s sau khi ngừng gõ. Câu tự kiểm do AI ra MỘT lần cho mỗi bài (dùng chung), người học tự viết trả
 * lời rồi bấm chấm — "ý phải có" chỉ hiện sau khi chấm. Chỉ admin (khác ⇒ không vẽ gì); dữ liệu chỉ tải khi khối được cuộn tới.
 */
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Loader2, NotebookPen, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { usePro } from '@/hooks/usePro';
import { bangHocApi, type KetQuaCau, type SoTayBai, type TuKiemBai } from '@/lib/bang-hoc-api';
import { useNoi, type Noi } from '@/lib/noi';

function loiCua(e: unknown, noi: Noi): string {
  const r = (e as { response?: { data?: { message?: string; error?: string | { message?: string } } } })?.response?.data;
  const m = r?.message ?? (typeof r?.error === 'string' ? r.error : r?.error?.message);
  return m || (e instanceof Error ? e.message : noi('Có lỗi xảy ra', 'Something went wrong'));
}

const DONG: Array<{ k: keyof Omit<SoTayBai, 'capNhat'>; nhan: [string, string]; goiY: [string, string]; mono?: boolean }> = [
  { k: 'hieuGi', nhan: ['1 · Hiểu được gì', '1 · What you understood'], goiY: ['Một câu bằng lời của bạn: bài này dạy cái gì, để làm gì.', 'One sentence in your own words: what this lesson teaches and what it is for.'] },
  { k: 'maChot', nhan: ['2 · Code / lệnh mấu chốt', '2 · Key code or command'], goiY: ['Chép đúng một đoạn code hoặc lệnh quan trọng nhất.', 'Copy the single most important snippet or command.'], mono: true },
  { k: 'loiGap', nhan: ['3 · Lỗi đã gặp + cách sửa', '3 · Error you hit and how you fixed it'], goiY: ['Lỗi bạn gặp khi tự gõ lại / phá thử — và bạn đã sửa thế nào.', 'An error you hit while retyping or breaking the code, and how you fixed it.'] },
];

export default function SoTayTuKiem({ lessonId }: { lessonId: number }) {
  const noi = useNoi();
  const noiRef = useRef(noi); noiRef.current = noi; // đổi ngôn ngữ không được tải lại sổ đang gõ dở
  const dangNhap = useAuthStore((s) => s.isAuthenticated);
  // Chỉ admin (chủ web) — cùng luật với /bang-hoc (03/12).
  const laAdmin = usePro().status.isAdmin;
  const isAuthenticated = dangNhap && laAdmin;
  const ref = useRef<HTMLDivElement>(null);
  const [thay, setThay] = useState(false);
  const [soTay, setSoTay] = useState<SoTayBai | null>(null);
  const [tuKiem, setTuKiem] = useState<TuKiemBai | null>(null);
  const [luu, setLuu] = useState<'' | 'dang' | 'xong' | 'loi'>('');
  const [traLoi, setTraLoi] = useState<string[]>(['', '', '']);
  const [ban, setBan] = useState<'' | 'tao' | 'cham'>('');
  const [loi, setLoi] = useState('');
  const hen = useRef<ReturnType<typeof setTimeout> | null>(null);
  const daSua = useRef(false);

  // Tải khi cuộn tới; đổi bài ⇒ tải lại.
  useEffect(() => {
    if (!isAuthenticated || !ref.current) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) setThay(true); }, { rootMargin: '300px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [isAuthenticated]);
  useEffect(() => {
    if (!thay) return;
    let huy = false;
    setSoTay(null); setTuKiem(null); setLoi(''); setLuu(''); setTraLoi(['', '', '']); daSua.current = false;
    bangHocApi.bai(lessonId).then((d) => {
      if (huy) return;
      setSoTay(d.soTay); setTuKiem(d.tuKiem);
      if (d.tuKiem?.ketQua) setTraLoi(d.tuKiem.ketQua.map((k) => k.traLoi));
    }).catch((e) => { if (!huy) setLoi(loiCua(e, noiRef.current)); });
    return () => { huy = true; };
  }, [thay, lessonId]);

  // Tự lưu sổ tay.
  useEffect(() => {
    if (!soTay || !daSua.current) return;
    if (hen.current) clearTimeout(hen.current);
    hen.current = setTimeout(() => {
      setLuu('dang');
      bangHocApi.luuSoTay(lessonId, { hieuGi: soTay.hieuGi, maChot: soTay.maChot, loiGap: soTay.loiGap })
        .then(() => setLuu('xong')).catch(() => setLuu('loi'));
    }, 1200);
    return () => { if (hen.current) clearTimeout(hen.current); };
  }, [soTay, lessonId]);

  if (!isAuthenticated) return null;

  const taoCau = async () => {
    setBan('tao'); setLoi('');
    try { const r = await bangHocApi.taoCauHoi(lessonId); setTuKiem({ cauHoi: r.cauHoi, ketQua: null, datLuc: null }); }
    catch (e) { setLoi(loiCua(e, noi)); }
    finally { setBan(''); }
  };
  const cham = async () => {
    setBan('cham'); setLoi('');
    try { const r = await bangHocApi.cham(lessonId, traLoi); setTuKiem({ cauHoi: r.cauHoi, ketQua: r.ketQua, datLuc: r.datLuc }); }
    catch (e) { setLoi(loiCua(e, noi)); }
    finally { setBan(''); }
  };
  const ketQua: KetQuaCau[] | null = tuKiem?.ketQua ?? null;
  const datHet = !!ketQua && ketQua.every((k) => k.dat);

  return (
    <div ref={ref} className="mt-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <NotebookPen className="h-5 w-5 text-neon-violet" />
          <h3 className="font-semibold text-text-primary">{noi('Sổ tay 3 dòng của bài', 'Three-line notebook')}</h3>
        </div>
        <span className="text-[11px] text-text-muted">
          {luu === 'dang' ? noi('Đang lưu…', 'Saving…') : luu === 'xong' ? noi('Đã lưu', 'Saved') : luu === 'loi' ? noi('Chưa lưu được — gõ tiếp để thử lại', 'Not saved. Keep typing to try again') : noi('Tự lưu khi bạn gõ', 'Saves as you type')}
          {' · '}<Link href="/bang-hoc?tab=so-tay" className="hover:underline">{noi('Xem cả sổ tay', 'Open the whole notebook')}</Link>
        </span>
      </div>
      {!soTay ? (
        <p className="text-sm text-text-muted">{loi || noi('Đang tải…', 'Loading…')}</p>
      ) : (
        <div className="space-y-2">
          {DONG.map((d) => (
            <label key={d.k} className="block">
              <span className="text-xs font-medium text-text-primary">{noi(...d.nhan)}</span>
              <textarea
                value={soTay[d.k]}
                maxLength={4000}
                rows={d.mono ? 3 : 2}
                placeholder={noi(...d.goiY)}
                onChange={(e) => { daSua.current = true; setSoTay({ ...soTay, [d.k]: e.target.value }); }}
                className={`mt-1 w-full resize-y rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-text-primary outline-none focus:border-neon-violet ${d.mono ? 'font-mono text-[13px]' : ''}`}
              />
            </label>
          ))}
        </div>
      )}

      <div className="mt-5 border-t border-[var(--border-color)] pt-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-text-primary">{noi('3 câu tự kiểm', '3 self-check questions')}</h3>
          {tuKiem?.datLuc && <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600"><CheckCircle2 size={14} /> {noi('Đã đạt cả 3 câu', 'All 3 passed')}</span>}
        </div>
        {soTay && !tuKiem && (
          <div>
            <p className="mb-2 text-sm text-text-muted">{noi('Học xong (đã tự gõ lại + phá thử) thì làm 3 câu này. Bài chỉ tính là hiểu khi đạt cả 3.', 'Answer these after you have retyped and tested the code yourself. The lesson counts as understood when all 3 pass.')}</p>
            <button type="button" onClick={taoCau} disabled={ban !== ''}
              className="inline-flex items-center gap-1.5 rounded-lg bg-neon-violet px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60">
              {ban === 'tao' ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              {ban === 'tao' ? noi('AI đang đọc bài và ra câu hỏi…', 'AI is reading the lesson and writing questions…') : noi('Tạo câu tự kiểm', 'Create self-check questions')}
            </button>
          </div>
        )}
        {tuKiem && (
          <div className="space-y-3">
            {tuKiem.cauHoi.map((c, i) => {
              const k = ketQua?.[i];
              return (
                <div key={i} className="rounded-xl bg-[var(--bg-secondary)] p-3">
                  <p className="text-sm font-medium text-text-primary">{i + 1}. {c.cau}</p>
                  <textarea
                    value={traLoi[i] ?? ''}
                    maxLength={3000}
                    rows={3}
                    placeholder={noi('Tự viết bằng lời của bạn — không chép bài.', 'Write in your own words. Do not copy the lesson.')}
                    onChange={(e) => setTraLoi((t) => t.map((x, j) => (j === i ? e.target.value : x)))}
                    className="mt-2 w-full resize-y rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-text-primary outline-none focus:border-neon-violet"
                  />
                  {k && (
                    <div className={`mt-2 flex items-start gap-1.5 text-sm ${k.dat ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {k.dat ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> : <XCircle size={16} className="mt-0.5 shrink-0" />}
                      <span><b>{k.dat ? noi('Đạt.', 'Passed.') : noi('Chưa đạt.', 'Not yet.')}</b> {k.nhanXet}</span>
                    </div>
                  )}
                  {k && c.yChinh && <p className="mt-1 text-xs text-text-muted">{noi('Ý phải có', 'Key points')}: {c.yChinh}</p>}
                </div>
              );
            })}
            <button type="button" onClick={cham} disabled={ban !== '' || traLoi.some((t) => t.trim().length < 10)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-neon-violet px-3 py-1.5 text-sm font-medium text-white disabled:opacity-60">
              {ban === 'cham' ? <Loader2 size={14} className="animate-spin" /> : ketQua ? <RotateCcw size={14} /> : <CheckCircle2 size={14} />}
              {ban === 'cham' ? noi('AI đang chấm…', 'AI is grading…') : ketQua ? (datHet ? noi('Chấm lại', 'Grade again') : noi('Sửa rồi chấm lại', 'Revise and grade again')) : noi('Chấm', 'Grade')}
            </button>
          </div>
        )}
        {loi && soTay && <p className="mt-2 text-sm text-amber-600">{loi}</p>}
      </div>
    </div>
  );
}
