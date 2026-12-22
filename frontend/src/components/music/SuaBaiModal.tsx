'use client';

/** Quản trị sửa một bài: tên, ca sĩ (có nút đảo), bìa, tâm trạng, quyền phát, mở cho mọi người lúc học. */
import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeftRight } from 'lucide-react';
import { toast } from 'sonner';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { musicApi, type SuaBaiNhac } from '@/lib/api';
import { musicKeys, normalizeTrack } from '@/hooks/useMusicQueries';
import { useMusicStore } from '@/store/musicStore';
import type { Track } from '@/types';
import { TAM_TRANG } from './TamTrang';

export const useSuaBai = create<{ bai: Track | null; mo: (t: Track) => void; dong: () => void }>()((set) => ({ bai: null, mo: (bai) => set({ bai }), dong: () => set({ bai: null }) }));

const O = 'mt-1 w-full rounded-ct-md border border-ct-border bg-ct-surface-2 px-3 py-2 text-ct-body text-ct-text outline-none focus:border-ct-accent';

export default function SuaBaiModal() {
  const { bai, dong } = useSuaBai();
  const qc = useQueryClient();
  const [f, setF] = useState<Required<Omit<SuaBaiNhac, 'coverImage'>> & { coverImage: string }>({ title: '', artist: '', coverImage: '', tamTrang: [], coQuyenPhat: false, nguonQuyen: '', hocBai: false });
  const [dang, setDang] = useState(false);
  useEffect(() => {
    if (bai) setF({ title: bai.title, artist: bai.artist, coverImage: bai.coverImage ?? '', tamTrang: bai.tamTrang?.split(',').filter(Boolean) ?? [], coQuyenPhat: !!bai.coQuyenPhat, nguonQuyen: bai.nguonQuyen ?? '', hocBai: !!bai.hocBai });
  }, [bai]);
  const luu = async () => {
    if (!bai) return;
    setDang(true);
    try {
      const moi = normalizeTrack((await musicApi.suaBai(bai.id, f)) as never);
      const va = (t: Track) => (t.id === bai.id ? { ...t, ...moi, audioUrl: t.audioUrl } : t);
      useMusicStore.setState((s) => ({ tracks: s.tracks.map(va), allTracks: s.allTracks.map(va), savedAllTracks: s.savedAllTracks.map(va), queue: s.queue.map(va), manualQueue: s.manualQueue.map(va), currentTrack: s.currentTrack ? va(s.currentTrack) : null }));
      void qc.invalidateQueries({ queryKey: musicKeys.all });
      toast.success('Đã lưu'); dong();
    } catch (e) { toast.error((e as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Chưa lưu được'); } finally { setDang(false); }
  };
  return (
    <Modal open={!!bai} onClose={dong} size="md" title="Sửa thông tin bài" footer={<><Button variant="secondary" size="sm" onClick={dong}>Huỷ</Button><Button size="sm" loading={dang} onClick={() => void luu()}>Lưu</Button></>}>
      <div className="space-y-4 text-ct-sm text-ct-text">
        <label className="block">Tên bài<input className={O} value={f.title} maxLength={255} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
        <button type="button" className="inline-flex items-center gap-1.5 text-ct-sm font-semibold text-ct-accent-text" onClick={() => setF({ ...f, title: f.artist, artist: f.title })}><ArrowLeftRight className="h-4 w-4" aria-hidden /> Đảo tên và ca sĩ</button>
        <label className="block">Ca sĩ<input className={O} value={f.artist} maxLength={255} onChange={(e) => setF({ ...f, artist: e.target.value })} /></label>
        <label className="block">Link ảnh bìa<input className={O} value={f.coverImage} placeholder="https://" onChange={(e) => setF({ ...f, coverImage: e.target.value })} /></label>
        <fieldset><legend>Tâm trạng</legend><div className="mt-1.5 flex flex-wrap gap-1.5">{TAM_TRANG.map(([k, ten]) => <button key={k} type="button" className="nhac-lua" aria-pressed={f.tamTrang.includes(k)} onClick={() => setF({ ...f, tamTrang: f.tamTrang.includes(k) ? f.tamTrang.filter((x) => x !== k) : [...f.tamTrang, k] })}>{ten}</button>)}</div></fieldset>
        <label className="flex items-start gap-2.5"><input type="checkbox" className="mt-1" checked={f.coQuyenPhat} onChange={(e) => setF({ ...f, coQuyenPhat: e.target.checked, hocBai: e.target.checked && f.hocBai })} /><span><b className="font-semibold">Mình có quyền phát bài này</b><br /><span className="text-ct-text-2">Bật thì người khác nghe bằng tệp trên máy chủ. Tắt thì họ nghe qua trình phát YouTube.</span></span></label>
        {f.coQuyenPhat && (
          <>
            <label className="block">Vì sao có quyền<input className={O} value={f.nguonQuyen} maxLength={300} placeholder="Tự làm, đã mua, được cho phép ngày…" onChange={(e) => setF({ ...f, nguonQuyen: e.target.value })} /></label>
            <label className="flex items-start gap-2.5"><input type="checkbox" className="mt-1" checked={f.hocBai} onChange={(e) => setF({ ...f, hocBai: e.target.checked })} /><span><b className="font-semibold">Mở cho mọi người lúc học</b><br /><span className="text-ct-text-2">Kể cả khách chưa đăng nhập, ở mọi mức của trang nhạc.</span></span></label>
          </>
        )}
      </div>
    </Modal>
  );
}
