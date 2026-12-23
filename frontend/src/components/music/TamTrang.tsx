'use client';

/** Nghe theo tâm trạng: bài trong thư viện có gắn thẻ + nhạc giấy phép mở cùng kiểu. Bấm một mục là phát được ngay. */
import { SanPixel } from './pixel';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Play } from 'lucide-react';
import { musicApi } from '@/lib/api';
import { normalizeTrack } from '@/hooks/useMusicQueries';
import { useMusicStore } from '@/store/musicStore';
import { phatDanhSach, tuBaiMo } from '@/lib/nhac/baiMo';
import DongNhacMo from './DongNhacMo';

export const TAM_TRANG = [
  ['tap-trung', 'Tập trung'], ['thu-gian', 'Thư giãn'], ['khong-loi', 'Không lời'], ['lofi', 'Lo-fi'],
  ['ngu', 'Dễ ngủ'], ['nang-luong', 'Năng lượng'], ['mua', 'Mưa và sấm'], ['thien-nhien', 'Biển và rừng'],
] as const;

export default function TamTrang() {
  const [khoa, setKhoa] = useState<string | null>(null);
  const [het, setHet] = useState(false);
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: ['music', 'tam-trang', khoa], queryFn: () => musicApi.theoTamTrang(khoa!), enabled: !!khoa, staleTime: 5 * 60_000 });
  const kho = (data?.thuVien ?? []).map((t) => normalizeTrack(t as never));
  const mo = data?.nhacMo ?? [];
  const tatCa = [...kho, ...mo.map(tuBaiMo)];
  const dang = useMusicStore((s) => s.currentTrack?.id);

  return (
    <section aria-labelledby="td-tam-trang" className="mb-6">
      <div className="relative">
      <h2 id="td-tam-trang" className="mb-2.5 text-lg font-bold nhac-c1">Nghe theo tâm trạng</h2>
      <div className="flex flex-wrap gap-1.5">
        {TAM_TRANG.map(([k, ten]) => <button key={k} type="button" aria-pressed={khoa === k} onClick={() => { setKhoa(khoa === k ? null : k); setHet(false); }} className="nhac-lua">{ten}</button>)}
      </div>
      <SanPixel />
      </div>
      {khoa && (
        <div className="mt-3 rounded-2xl p-2 sm:p-3" style={{ background: 'var(--nhac-kinh)', border: '1px solid var(--nhac-vien)' }}>
          {isLoading ? <p className="flex items-center gap-2 px-2 py-6 text-sm nhac-c2"><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Đang chọn bài…</p>
            : isError ? <p className="px-2 py-6 text-sm nhac-c2">Chưa lấy được danh sách. <button type="button" className="underline" onClick={() => void refetch()}>Thử lại</button></p>
            : !tatCa.length ? <p className="px-2 py-6 text-sm nhac-c2">Mục này chưa có bài nào.</p>
            : (
              <>
                <div className="mb-1 flex items-center gap-3 px-2">
                  <button type="button" className="nhac-nut-nho nhac-nut-chinh" onClick={() => phatDanhSach(tatCa)}><Play className="h-3 w-3" fill="currentColor" aria-hidden /> Phát cả mục</button>
                  <span className="text-xs nhac-c2">{tatCa.length} bài</span>
                </div>
                {kho.map((t, i) => (
                  <button key={t.id} type="button" onClick={() => phatDanhSach(tatCa, i)} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left nhac-hover-phu" aria-current={dang === t.id || undefined}>
                    <Play className="h-4 w-4 shrink-0 nhac-c3" aria-hidden />
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold nhac-c1">{t.title}</span><span className="block truncate text-xs nhac-c2">{t.artist}</span></span>
                    <span className="text-xs tabular-nums nhac-c2">{t.duration}</span>
                  </button>
                ))}
                {mo.slice(0, het ? undefined : 6).map((b, i) => <DongNhacMo key={b.ma} bai={b} onPhat={() => phatDanhSach(tatCa, kho.length + i)} />)}
                {!het && mo.length > 6 && <button type="button" className="px-2 py-2 text-sm font-semibold underline nhac-c2" onClick={() => setHet(true)}>Xem thêm {mo.length - 6} bài</button>}
              </>
            )}
        </div>
      )}
    </section>
  );
}
