'use client';

/**
 * /settings/notifications — what you get told about, and what it sounds like.
 *
 * Rebuilt 2026-08-08. Changes from the version this replaces:
 *
 *   - Theme-aware. The old page hardcoded `background: '#0a0a14'` and
 *     `rgba(15,23,42,.6)` panels, so it stayed pitch black in light mode.
 *   - Settings follow the ACCOUNT, not the browser (see preferencesStore).
 *   - Adds per-CATEGORY switches. Previously the only thing you could turn
 *     off was the sound; the notification itself always arrived.
 *   - Adds browser (OS) notifications.
 *   - The "default file name" labels were wrong — they listed
 *     `shikabukiste_yatta.mp3` and `tin_nhan_moi_chua_doc.mp3`, but the
 *     files actually served from public/sounds are `default-*.mp3`. They're
 *     now derived from the same map lib/sound.ts plays from, so they can't
 *     drift again.
 */

import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  Bell, MessageCircle, LogIn, Send, Volume2, VolumeX, Upload, RotateCcw,
  Play, Check, AlertCircle, Heart, Crown, AtSign, MessageSquare, UserPlus,
  UserCheck, FolderOpen, Share2, CornerDownRight, Monitor, Music,
} from 'lucide-react';
import {
  usePreferencesStore, SOUND_KINDS, ALL_KINDS, ALL_NOTIFY_TYPES,
  NOTIFY_TYPE_META, type SoundKind, type NotifyType,
} from '@/store/preferencesStore';
import { saveSound, getSound, deleteSound, type SoundRecord } from '@/lib/soundStorage';
import { testSound, invalidateCustomSoundCache, DEFAULT_SOUND_FILES } from '@/lib/sound';
import { DS_TIENG, NHAN_TIENG, NHAN_TIENG_EN, docCaiDat, ghiCaiDat, phat, type CaiDatAmThanh } from '@/lib/amThanhUi';
import {
  SettingsPage, SettingsCard, SettingsRow, Toggle, Button, SyncBadge, SettingsDivider,
} from '@/components/settings/primitives';
import { useDich } from '@/lib/useDich';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Bell, MessageCircle, LogIn, Send, Heart, Crown, AtSign, MessageSquare,
  UserPlus, UserCheck, FolderOpen, Share2, CornerDownRight,
};

const ACCEPTED_EXTS = ['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac'];
const MAX_BYTES = 5 * 1024 * 1024;

/* ─── One sound slot ─────────────────────────────────────────────── */

function SoundRow({ kind }: { kind: SoundKind }) {
  const tr = useDich();
  const meta = SOUND_KINDS[kind];
  const Icon = ICON_MAP[meta.icon] ?? Bell;

  const enabled = usePreferencesStore((s) => s.enabled[kind]);
  const setKindEnabled = usePreferencesStore((s) => s.setKindEnabled);
  const customFileName = usePreferencesStore((s) => s.customFileName[kind]);
  const setCustomFileName = usePreferencesStore((s) => s.setCustomFileName);
  const masterEnabled = usePreferencesStore((s) => s.masterEnabled);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // IndexedDB is per-browser but `customFileName` now syncs across devices,
  // so on a second device the name can claim a file this browser doesn't
  // hold. Reconcile on mount: if the blob isn't here, drop the name so the
  // UI says "default" instead of promising a sound it can't play.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const rec = await getSound(kind);
      if (cancelled) return;
      const current = usePreferencesStore.getState().customFileName[kind];
      if (!rec && current) setCustomFileName(kind, '');
      else if (rec && rec.name !== current) setCustomFileName(kind, rec.name);
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  const handleFile = async (file: File | null) => {
    if (!file) return;
    setError(null);
    const ext = '.' + (file.name.split('.').pop() || '').toLowerCase();
    if (!ACCEPTED_EXTS.includes(ext)) {
      setError(tr(`Định dạng không hỗ trợ. Chỉ nhận: ${ACCEPTED_EXTS.join(', ')}`, `Unsupported format. Accepted: ${ACCEPTED_EXTS.join(', ')}`));
      return;
    }
    if (file.size > MAX_BYTES) {
      setError(tr(`File quá lớn (tối đa ${Math.round(MAX_BYTES / 1024 / 1024)}MB)`, `File too large (${Math.round(MAX_BYTES / 1024 / 1024)}MB at most)`));
      return;
    }
    setUploading(true);
    try {
      const rec: SoundRecord = {
        id: kind, name: file.name, blob: file,
        type: file.type || 'audio/mpeg', updatedAt: Date.now(),
      };
      await saveSound(rec);
      invalidateCustomSoundCache(kind);
      setCustomFileName(kind, file.name);
      toast.success(tr(`Đã đặt "${file.name}" cho ${meta.label.toLowerCase()}.`, `“${file.name}” is now the sound for ${meta.label.toLowerCase()}.`));
    } catch (e) {
      setError(e instanceof Error ? e.message : tr('Lỗi khi lưu file', 'Could not save the file'));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleReset = async () => {
    setError(null);
    try {
      await deleteSound(kind);
      invalidateCustomSoundCache(kind);
      setCustomFileName(kind, '');
      toast.success(tr('Đã trả về âm thanh mặc định.', 'Back to the default sound.'));
    } catch (e) {
      setError(e instanceof Error ? e.message : tr('Lỗi khi xoá', 'Could not delete it'));
    }
  };

  const handleTest = async () => {
    setError(null);
    try {
      // Test plays at the user's real volume so "nghe thử" matches what a
      // real notification will sound like. It deliberately ignores the
      // enabled flags — you need to hear a sound to decide whether to
      // enable it.
      const v = usePreferencesStore.getState().volume;
      const ok = await testSound(kind, v);
      if (!ok) {
        setError(tr('Trình duyệt chặn phát âm thanh. Hãy bấm vào trang một lần rồi thử lại.', 'Your browser blocked the sound. Click anywhere on the page, then try again.'));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : tr('Lỗi khi phát thử', 'Could not play the preview'));
    }
  };

  return (
    <div className="py-4 first:pt-0 last:pb-0">
      <div className="flex items-start gap-3">
        <div
          className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
          style={{ background: 'rgba(139,92,246,0.12)', color: '#8b5cf6' }}
        >
          <Icon className="h-4 w-4" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                {meta.label}
              </p>
              <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                {meta.description}
              </p>
            </div>
            <Toggle
              checked={enabled}
              onChange={(v) => setKindEnabled(kind, v)}
              disabled={!masterEnabled}
              size="sm"
              label={tr(`Âm thanh: ${meta.label}`, `Sound: ${meta.label}`)}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_EXTS.join(',')}
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
            />
            <Button
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
              loading={uploading}
              className="!px-3 !py-1.5 !text-xs"
            >
              <Upload className="h-3.5 w-3.5" />
              {uploading ? tr('Đang lưu…', 'Saving…') : tr('Chọn file', 'Choose file')}
            </Button>
            <Button variant="secondary" onClick={handleTest} className="!px-3 !py-1.5 !text-xs">
              <Play className="h-3.5 w-3.5" /> {tr('Nghe thử', 'Preview')}
            </Button>
            {customFileName && (
              <Button variant="ghost" onClick={handleReset} className="!px-3 !py-1.5 !text-xs">
                <RotateCcw className="h-3.5 w-3.5" /> {tr('Về mặc định', 'Use default')}
              </Button>
            )}
          </div>

          <div className="mt-2 text-[11px]">
            {error ? (
              <span className="inline-flex items-center gap-1 text-rose-500">
                <AlertCircle className="h-3 w-3" /> {error}
              </span>
            ) : customFileName ? (
              <span className="inline-flex items-center gap-1 text-emerald-500">
                <Check className="h-3 w-3" />
                <span className="font-mono">{tr('Đang dùng:', 'In use:')} {customFileName}</span>
              </span>
            ) : (
              <span className="font-mono" style={{ color: 'var(--text-muted)' }}>
                {tr('Mặc định:', 'Default:')} {DEFAULT_SOUND_FILES[kind]}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Page ───────────────────────────────────────────────────────── */

/**
 * Âm thanh giao diện (04/10/2026) — `lib/amThanhUi.ts`: tiếng bấm nút, bật tắt,
 * hộp thoại, lưu/lỗi. Lưu ở trình duyệt này (localStorage), tách khỏi âm thanh
 * thông báo theo tài khoản ở trên. Nút "Nghe" gắn `data-im` để không kêu chồng.
 */
function AmThanhGiaoDien() {
  const tr = useDich();
  const [cd, datCd] = useState<CaiDatAmThanh | null>(null);
  useEffect(() => { datCd(docCaiDat()); }, []);
  if (!cd) return null;
  const doi = (moi: Partial<CaiDatAmThanh>) => datCd(ghiCaiDat(moi));
  return (
    <SettingsCard
      title={tr('Âm thanh giao diện', 'Interface sounds')}
      description={tr('Tiếng nhỏ khi bấm nút, bật tắt, mở hộp thoại, lưu xong hay gặp lỗi — trên toàn trang. Lưu trên trình duyệt này.', 'Small sounds when you press buttons, flip switches, open dialogs, save, or hit an error, across the whole site. Saved in this browser.')}
      icon={<Volume2 className="h-4 w-4" />}
    >
      <div className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
        <SettingsRow label={tr('Bật âm thanh giao diện', 'Turn on interface sounds')}
          control={<Toggle checked={cd.bat} onChange={(v) => { doi({ bat: v }); if (v) phat('bat', { boQuaTat: true }); }} size="sm" label={tr('Bật âm thanh giao diện', 'Turn on interface sounds')} />} />
        <SettingsRow label={tr('Tiếng mỗi lần bấm nút', 'Play a sound on every button press')}
          control={<Toggle checked={cd.bamNut} onChange={(v) => doi({ bamNut: v })} size="sm" label={tr('Tiếng mỗi lần bấm nút', 'Play a sound on every button press')} />} />
        <SettingsRow label={tr(`Âm lượng · ${Math.round(cd.amLuong * 100)}%`, `Volume · ${Math.round(cd.amLuong * 100)}%`)}
          control={<input type="range" min={0} max={100} step={5} value={Math.round(cd.amLuong * 100)} data-im
            className="w-40 accent-[var(--accent-color)]"
            onChange={(e) => doi({ amLuong: Number(e.target.value) / 100 })}
            onPointerUp={() => phat('xong', { boQuaTat: true })} aria-label={tr('Âm lượng', 'Volume')} />} />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {DS_TIENG.map((t) => (
          <button key={t} type="button" data-im onClick={() => phat(t, { boQuaTat: true })}
            className="truncate rounded-lg border px-3 py-2 text-left text-xs transition-colors hover:bg-[var(--bg-surface-hover)]"
            style={{ borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}>
            ▶ {tr(NHAN_TIENG[t], NHAN_TIENG_EN[t])}
          </button>
        ))}
      </div>
    </SettingsCard>
  );
}

export default function NotificationSettingsPage() {
  const tr = useDich();
  const masterEnabled = usePreferencesStore((s) => s.masterEnabled);
  const setMasterEnabled = usePreferencesStore((s) => s.setMasterEnabled);
  const volume = usePreferencesStore((s) => s.volume);
  const setVolume = usePreferencesStore((s) => s.setVolume);
  const notifyTypes = usePreferencesStore((s) => s.notifyTypes);
  const setNotifyType = usePreferencesStore((s) => s.setNotifyType);
  const browserPush = usePreferencesStore((s) => s.browserPush);
  const setBrowserPush = usePreferencesStore((s) => s.setBrowserPush);
  const syncStatus = usePreferencesStore((s) => s.syncStatus);
  const reset = usePreferencesStore((s) => s.reset);

  // The OS permission is per-device and can be revoked in browser settings
  // at any time, so it is NOT part of the synced blob — we read it live.
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>('default');
  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return;
    }
    setPermission(Notification.permission);
  }, []);

  const handleBrowserPush = async (v: boolean) => {
    if (!v) { setBrowserPush(false); return; }
    if (permission === 'unsupported') {
      toast.error(tr('Trình duyệt này không hỗ trợ thông báo hệ thống.', "This browser doesn't support system notifications."));
      return;
    }
    if (permission === 'denied') {
      toast.error(tr('Bạn đã chặn thông báo cho trang này. Hãy mở cài đặt trình duyệt để bật lại.', 'You have blocked notifications for this site. Open your browser settings to allow them again.'));
      return;
    }
    if (permission === 'default') {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result !== 'granted') {
        toast.error(tr('Bạn chưa cấp quyền hiển thị thông báo.', "You haven't allowed notifications yet."));
        return;
      }
    }
    setBrowserPush(true);
    toast.success(tr('Đã bật thông báo trên màn hình.', 'On-screen notifications are on.'));
  };

  return (
    <SettingsPage
      title={tr('Thông báo', 'Notifications')}
      description={tr('Chọn loại thông báo muốn nhận và âm thanh riêng cho từng loại. Cài đặt được lưu theo tài khoản nên sang máy khác vẫn giữ nguyên.', 'Choose which notifications you get and a sound for each type. These settings follow your account, so they stay the same on other devices.')}
      action={<SyncBadge status={syncStatus} />}
    >
      {/* ── Which notifications you receive ─────────────────── */}
      <SettingsCard
        title={tr('Loại thông báo', 'Notification types')}
        description={tr('Tắt một mục nghĩa là không hiện thông báo mới loại đó ở chuông và không phát âm thanh. Thông báo cũ vẫn còn trong trang Thông báo.', 'Turning one off stops new notifications of that type from appearing in the bell and making a sound. Older ones stay on the Notifications page.')}
        icon={<Bell className="h-4 w-4" />}
      >
        <div className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
          {ALL_NOTIFY_TYPES.map((type: NotifyType) => {
            const meta = NOTIFY_TYPE_META[type];
            const Icon = ICON_MAP[meta.icon] ?? Bell;
            return (
              <SettingsRow
                key={type}
                icon={<Icon className="h-4 w-4" />}
                label={meta.label}
                description={meta.description}
                control={
                  <Toggle
                    checked={notifyTypes?.[type] !== false}
                    onChange={(v) => setNotifyType(type, v)}
                    size="sm"
                    label={meta.label}
                  />
                }
              />
            );
          })}
        </div>
      </SettingsCard>

      <AmThanhGiaoDien />

      {/* ── OS notifications ────────────────────────────────── */}
      <SettingsCard title={tr('Thông báo trên màn hình', 'On-screen notifications')} icon={<Monitor className="h-4 w-4" />}>
        <SettingsRow
          label={tr('Hiện thông báo của hệ điều hành', 'Show system notifications')}
          description={
            permission === 'unsupported'
              ? tr('Trình duyệt này không hỗ trợ thông báo hệ thống.', "This browser doesn't support system notifications.")
              : permission === 'denied'
                ? tr('Bạn đã chặn quyền thông báo cho trang này — cần mở cài đặt trình duyệt để bật lại.', 'You have blocked notifications for this site. Open your browser settings to allow them again.')
                : tr('Hiện thông báo ngay cả khi bạn đang ở tab khác. Quyền này áp dụng riêng cho từng trình duyệt.', "Show notifications even when you're in another tab. This permission is separate for each browser.")
          }
          control={
            <Toggle
              checked={browserPush && permission === 'granted'}
              onChange={handleBrowserPush}
              disabled={permission === 'unsupported' || permission === 'denied'}
              label={tr('Thông báo trên màn hình', 'On-screen notifications')}
            />
          }
        />
      </SettingsCard>

      {/* ── Sound master ────────────────────────────────────── */}
      <SettingsCard title={tr('Âm thanh', 'Sounds')} icon={<Music className="h-4 w-4" />}>
        <SettingsRow
          label={tr('Bật âm thanh thông báo', 'Turn on notification sounds')}
          description={tr('Khi tắt, không âm thanh nào phát ra dù từng loại bên dưới đang bật.', 'When this is off, nothing makes a sound, even if a type below is on.')}
          control={
            <Toggle checked={masterEnabled} onChange={setMasterEnabled} label={tr('Bật âm thanh thông báo', 'Turn on notification sounds')} />
          }
        />

        <SettingsDivider />

        <div className="py-3">
          <div className="mb-2 flex items-center gap-3">
            {volume === 0 ? (
              <VolumeX className="h-4 w-4" style={{ color: 'var(--text-muted)' }} />
            ) : (
              <Volume2 className="h-4 w-4" style={{ color: '#8b5cf6' }} />
            )}
            <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{tr('Âm lượng chung', 'Overall volume')}</span>
            <span className="ml-auto font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
              {Math.round(volume * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            aria-label={tr('Âm lượng chung', 'Overall volume')}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-full accent-violet-500"
            disabled={!masterEnabled}
          />
        </div>
      </SettingsCard>

      {/* ── Per-sound ───────────────────────────────────────── */}
      <SettingsCard
        title={tr('Âm thanh từng loại', 'Sound for each type')}
        description={tr('Có thể tải lên file MP3/WAV/OGG/M4A riêng (tối đa 5MB). File nhạc được lưu trong trình duyệt này; các bật/tắt thì đồng bộ theo tài khoản.', 'You can upload your own MP3, WAV, OGG or M4A file (5MB at most). Sound files stay in this browser; the on/off switches sync with your account.')}
        icon={<Volume2 className="h-4 w-4" />}
        footer={
          <div className="flex justify-end">
            <Button
              variant="ghost"
              onClick={() => {
                if (confirm(tr('Khôi phục tất cả cài đặt thông báo về mặc định?', 'Reset all notification settings to default?'))) {
                  reset();
                  toast.success(tr('Đã khôi phục mặc định.', 'Defaults restored.'));
                }
              }}
            >
              {tr('Khôi phục mặc định', 'Restore defaults')}
            </Button>
          </div>
        }
      >
        <div className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
          {ALL_KINDS.map((kind) => (
            <SoundRow key={kind} kind={kind} />
          ))}
        </div>
      </SettingsCard>
    </SettingsPage>
  );
}
