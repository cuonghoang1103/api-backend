'use client';

/** Một dòng nhạc giấy phép mở: "Phát" nghe ngay, "Phát + tải" vừa nghe vừa lưu vào thư viện và vào máy này để nghe khi mất mạng. */
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Check, Download, Loader2, Play } from 'lucide-react';
import { toast } from 'sonner';
import { musicApi, type BaiNhacMo } from '@/lib/api';
import { musicKeys, normalizeTrack } from '@/hooks/useMusicQueries';
import { useAuthStore } from '@/store/authStore';
import { coBanMay } from '@/lib/nhac/khoMay';
import { taiVeMay } from '@/lib/nhac/taiVeMay';
import GhiCong from './GhiCong';

export default function DongNhacMo({ bai, onPhat }: { bai: BaiNhacMo; onPhat: () => void }) {
  const [viec, setViec] = useState<'nghi' | 'dang' | 'xong'>(bai.trackId && coBanMay(String(bai.trackId)) ? 'xong' : 'nghi');
  const daDangNhap = useAuthStore((s) => s.isAuthenticated);
  const qc = useQueryClient();
  const tai = async () => {
    onPhat();
    if (!daDangNhap) { toast('Đăng nhập để lưu bài vào thư viện của bạn.'); return; }
    setViec('dang');
    try {
      const t = normalizeTrack((await musicApi.luuNhacMo(bai.ma)) as never);
      void qc.invalidateQueries({ queryKey: musicKeys.all });
      const ok = await taiVeMay({ ...t, coverImage: t.coverImage || bai.coverImage || '' });
      setViec('xong');
      toast.success(ok ? `Đã lưu “${bai.title}”, nghe được cả khi mất mạng.` : `Đã lưu “${bai.title}” vào mục Đã thích. Máy này hết chỗ nên chưa giữ bản nghe ngoại tuyến.`);
    } catch (e) {
      setViec('nghi');
      toast.error((e as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Chưa tải được bài này, thử lại sau.');
    }
  };
  const g = bai.durationSeconds;
  return (
    <div className="flex items-center gap-3 rounded-xl px-2 py-2 nhac-hover-phu">
      <div className="min-w-0 flex-1">
        <p className="nhac-ten-2-dong text-sm font-semibold leading-snug nhac-c1">{bai.title}{g ? <span className="ml-2 text-xs font-normal tabular-nums nhac-c2">{Math.floor(g / 60)}:{String(g % 60).padStart(2, '0')}</span> : null}</p>
        <GhiCong bai={bai} className="nhac-c2" />
      </div>
      <button type="button" className="nhac-nut-nho nhac-nut-chinh" onClick={(e) => { e.stopPropagation(); onPhat(); }} aria-label={`Phát ${bai.title}`}><Play className="h-3 w-3" fill="currentColor" aria-hidden /> Phát</button>
      <button type="button" className="nhac-nut-nho" disabled={viec !== 'nghi'} onClick={(e) => { e.stopPropagation(); void tai(); }} aria-label={viec === 'xong' ? `Đã tải ${bai.title}` : `Phát và tải ${bai.title}`}>
        {viec === 'dang' ? <Loader2 className="h-3 w-3 animate-spin" aria-hidden /> : viec === 'xong' ? <Check className="h-3 w-3" aria-hidden /> : <Download className="h-3 w-3" aria-hidden />}
        <span className="hidden sm:inline">{viec === 'dang' ? 'Đang tải' : viec === 'xong' ? 'Đã tải' : 'Phát + tải'}</span>
      </button>
    </div>
  );
}
