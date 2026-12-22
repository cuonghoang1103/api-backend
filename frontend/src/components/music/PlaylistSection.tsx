'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ListMusic, Plus, X, Upload, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { usePlaylists, useCreatePlaylist, usePlaylistDetail } from '@/hooks/useMusicQueries';
import type { PlaylistSummary } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { LoginRequired } from '@/components/LoginRequired';
import { toast } from 'sonner';
import PlaylistCard from './PlaylistCard';

const C = {
  primary: '#8B5CF6',
  text: 'var(--nhac-chu)',
  muted: 'var(--nhac-chu-2)',
  border: 'rgba(139,92,246,0.15)',
};

interface PlaylistSectionProps {
  onPlaylistClick: (playlist: PlaylistSummary) => void;
}

export default function PlaylistSection({ onPlaylistClick }: PlaylistSectionProps) {
  const router = useRouter();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuthStore();
  const { data, isLoading } = usePlaylists();
  const createPlaylist = useCreatePlaylist();

  const [showForm, setShowForm] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const playlists: PlaylistSummary[] = data?.data ?? [];

  const handleCreateClick = () => {
    if (isAuthLoading) return;
    if (!isAuthenticated) {
      setShowLoginPrompt(true);
      return;
    }
    setShowForm(true);
  };

  const handleLoginClick = () => {
    setShowLoginPrompt(false);
    router.push(`/login?callbackUrl=${encodeURIComponent('/music')}`);
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Chỉ nhận tệp ảnh');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Ảnh quá lớn (tối đa 5 MB)');
      return;
    }
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
    setError('');
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      setError('Vui lòng nhập tên playlist');
      return;
    }
    setCreating(true);
    setError('');
    try {
      let coverUrl = '';
      if (coverFile) {
        const formData = new FormData();
        formData.append('file', coverFile);
        formData.append('category', 'playlist-covers');
        const res = await fetch('/api/v1/files/upload', {
          method: 'POST',
          credentials: 'include',
          body: formData,
        });
        const json = await res.json() as { success: boolean; data?: { url?: string }; message?: string };
        if (json.success && json.data?.url) {
          coverUrl = json.data.url;
        } else {
          throw new Error(json.message || 'Upload failed');
        }
      }
      const result = await createPlaylist.mutateAsync({
        name: name.trim(),
        description: description.trim() || undefined,
        coverUrl: coverUrl || undefined,
      });
      if (result.success) {
        setShowForm(false);
        setName('');
        setDescription('');
        setCoverFile(null);
        setCoverPreview('');
        toast.success('Đã tạo playlist!');
      }
    } catch (err: unknown) {
      const e = err as { message?: string; status?: number };
      const msg = e?.message || 'Chưa tạo được playlist';
      setError(msg);
      // If 401 → re-prompt login
      if (e?.status === 401) {
        setShowForm(false);
        setShowLoginPrompt(true);
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      {/* Section header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <ListMusic className="w-5 h-5 text-neon-violet" />
          <h2 className="text-lg font-bold nhac-c1">Playlist</h2>
          {playlists.length > 0 && (
            <span className="text-xs nhac-c2 nhac-bg-phu px-2 py-0.5 rounded-full">
              {playlists.length}
            </span>
          )}
        </div>
        <button
          onClick={handleCreateClick}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-neon-violet/30 border border-neon-violet/50 text-neon-violet text-xs font-semibold rounded-lg hover:bg-neon-violet/40 transition-colors whitespace-nowrap shrink-0 shadow-sm shadow-neon-violet/20"
        >
          <Plus className="w-3.5 h-3.5 shrink-0" />
          <span className="whitespace-nowrap">Tạo playlist</span>
        </button>
      </div>

      {/* Playlist grid */}
      {isLoading ? (
        <div className="flex items-center justify-center h-32">
          <Loader2 className="w-6 h-6 text-neon-violet animate-spin" />
        </div>
      ) : playlists.length === 0 ? (
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-dashed nhac-vien px-4 py-5 text-left nhac-c2 sm:py-6">
          <ListMusic className="w-8 h-8 shrink-0 opacity-40" />
          <div>
            <p className="text-sm">Chưa có playlist nào</p>
            <p className="text-xs mt-0.5 nhac-c3">Bấm “Tạo playlist” để gom những bài bạn thích</p>
          </div>
        </div>
      ) : (
        // 1 tới 3 playlist: thẻ nằm ngang, thấp. Thẻ vuông lớn chỉ khi có từ 4 cái, không thì một playlist chiếm nửa màn hình đầu.
        <div className={playlists.length <= 3 ? 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3' : 'grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6'}>
          {playlists.map((pl) => (
            <PlaylistCard key={pl.id} playlist={pl} onClick={onPlaylistClick} ngang={playlists.length <= 3} />
          ))}
        </div>
      )}

      {/* Login required modal */}
      <AnimatePresence>
        {showLoginPrompt && (
          <LoginRequired
            variant="modal"
            message="Vui lòng đăng nhập để tạo playlist. Playlist sẽ được gắn với tài khoản của bạn."
            onClose={() => setShowLoginPrompt(false)}
          />
        )}
      </AnimatePresence>

      {/* Create modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            style={{ background: 'var(--nhac-man)', backdropFilter: 'blur(8px)' }}
            onClick={(e) => { if (e.target === e.currentTarget) setShowForm(false); }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md nhac-the-dac border nhac-vien rounded-2xl p-6 shadow-2xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-bold nhac-c1 flex items-center gap-2">
                  <ListMusic className="w-5 h-5 text-neon-violet" />
                  Tạo playlist mới
                </h3>
                <button
                  onClick={() => setShowForm(false)}
                  className="p-1 nhac-c2 nhac-hover-c1 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Cover preview */}
              <div className="flex justify-center mb-4">
                <label className="relative cursor-pointer group">
                  <div
                    className="w-32 h-32 rounded-xl overflow-hidden border-2 border-dashed nhac-vien group-hover:border-neon-violet/50 transition-colors flex items-center justify-center"
                    style={{
                      background: coverPreview ? 'transparent' : 'var(--nhac-phu)',
                    }}
                  >
                    {coverPreview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={coverPreview} alt="Cover preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center gap-1 nhac-c3">
                        <Upload className="w-8 h-8" />
                        <span className="text-xs">Chọn ảnh bìa</span>
                      </div>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleCoverChange}
                  />
                </label>
              </div>

              {/* Name */}
              <div className="mb-3">
                <label className="block text-xs nhac-c2 mb-1.5">Tên playlist *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => { setName(e.target.value); setError(''); }}
                  onKeyDown={(e) => e.key === 'Enter' && void handleCreate()}
                  placeholder="VD: Nhạc học bài"
                  maxLength={100}
                  className="w-full px-4 py-2.5 nhac-o-nhap rounded-xl text-sm focus:outline-none focus:border-neon-violet/60"
                />
              </div>

              {/* Description */}
              <div className="mb-4">
                <label className="block text-xs nhac-c2 mb-1.5">Mô tả (không bắt buộc)</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Mô tả playlist…"
                  rows={2}
                  maxLength={500}
                  className="w-full px-4 py-2.5 nhac-o-nhap rounded-xl text-sm focus:outline-none focus:border-neon-violet/60 resize-none"
                />
              </div>

              {/* Error */}
              {error && (
                <p className="text-xs text-red-400 mb-3">{error}</p>
              )}

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowForm(false)}
                  className="flex-1 px-4 py-2.5 border nhac-vien rounded-xl text-sm nhac-c2 nhac-hover-c1 nhac-hover-vien transition-colors"
                >
                  Huỷ
                </button>
                <button
                  onClick={() => void handleCreate()}
                  disabled={creating}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-neon-indigo to-neon-violet text-white text-sm font-medium rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  Tạo playlist
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
