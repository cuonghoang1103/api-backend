'use client';

/** /admin/music: duyệt mã YouTube cho bài chưa nối, và sửa tên bài bị đảo hoặc còn mã HTML. Không có gì tự ghi, bấm từng bài. */
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { musicApi } from '@/lib/api';

const gio = (g: number | null) => (g ? `${Math.floor(g / 60)}:${String(g % 60).padStart(2, '0')}` : '?');
const loi = (e: unknown) => toast.error((e as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Chưa làm được, thử lại.');
const NUT = 'min-h-9 rounded-lg border border-darkborder px-3 text-xs font-semibold text-text-primary hover:border-neon-violet/50 disabled:opacity-50';

export default function KhoiDuyetNhac() {
  const qc = useQueryClient();
  const [dang, setDang] = useState<string | null>(null);
  const yt = useQuery({ queryKey: ['admin-nhac', 'goi-y'], queryFn: musicApi.goiYYouTube });
  const ten = useQuery({ queryKey: ['admin-nhac', 'ten'], queryFn: musicApi.canSuaTen });
  const lam = async (khoa: string, f: () => Promise<unknown>, chu?: string) => {
    setDang(khoa);
    try { await f(); if (chu) toast.success(chu); await qc.invalidateQueries({ queryKey: ['admin-nhac'] }); } catch (e) { loi(e); } finally { setDang(null); }
  };
  const chuaTim = (yt.data ?? []).filter((t) => !t.goiY.length).length;
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-darkborder bg-darkcard p-4">
        <h2 className="text-sm font-semibold text-text-primary">Nối bài với YouTube</h2>
        <p className="mt-1 text-xs text-text-muted">{yt.data ? `${yt.data.length} bài chưa có mã. Người khác chỉ nghe được bài khi đã nối. Bấm “Đúng bài” để ghi mã vào bài đó.` : 'Đang tải…'}</p>
        <button type="button" className={`${NUT} mt-3`} disabled={dang !== null || !chuaTim} onClick={() => void lam('tim', async () => { const r = await musicApi.timGoiYYouTube(10); if (r.loi) toast.error(r.loi); else toast.success(`Đã tìm cho ${r.daTim} bài`); })}>
          {dang === 'tim' ? 'Đang tìm…' : `Tìm gợi ý cho ${Math.min(10, chuaTim)} bài`}
        </button>
        <ul className="mt-3 divide-y divide-darkborder">
          {(yt.data ?? []).filter((t) => t.goiY.length).map((t) => (
            <li key={t.id} className="py-3">
              <p className="text-sm font-semibold text-text-primary">{t.title} <span className="font-normal text-text-muted">{t.artist}, {gio(t.durationSeconds)}</span></p>
              {t.goiY.map((g) => (
                <div key={g.id} className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <a className="min-w-0 flex-1 basis-60 underline text-text-secondary" href={`https://www.youtube.com/watch?v=${g.videoId}`} target="_blank" rel="noopener noreferrer">{g.tieuDe} ({g.kenh}, {gio(g.giay)})</a>
                  <span className="tabular-nums text-text-muted">khớp {g.diem}%</span>
                  <button type="button" className={NUT} disabled={dang !== null} onClick={() => void lam(`g${g.id}`, () => musicApi.quyetGoiYYouTube(g.id, true), 'Đã nối')}>Đúng bài</button>
                  <button type="button" className={NUT} disabled={dang !== null} onClick={() => void lam(`g${g.id}`, () => musicApi.quyetGoiYYouTube(g.id, false))}>Bỏ</button>
                </div>
              ))}
            </li>
          ))}
        </ul>
      </section>
      {!!ten.data?.length && (
        <section className="rounded-2xl border border-darkborder bg-darkcard p-4">
          <h2 className="text-sm font-semibold text-text-primary">Tên cần sửa ({ten.data.length})</h2>
          <ul className="mt-2 divide-y divide-darkborder">
            {ten.data.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-3 py-3 text-xs">
                <div className="min-w-0 flex-1 basis-72"><p className="text-text-muted">Đang là: {t.title} / {t.artist}</p><p className="mt-0.5 text-sm text-text-primary">Sửa thành: {t.deXuat.title} / {t.deXuat.artist}</p></div>
                <button type="button" className={NUT} disabled={dang !== null} onClick={() => void lam(`t${t.id}`, () => musicApi.suaBai(t.id, t.deXuat), 'Đã sửa')}>Sửa như vậy</button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
