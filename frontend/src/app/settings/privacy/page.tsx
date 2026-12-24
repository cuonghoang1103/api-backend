'use client';

/**
 * /settings/privacy — who can reach you, and who you've blocked.
 *
 * Both halves already existed server-side with no UI in front of them:
 *   - `allowMessagesFromStrangers` was writable via PUT /profile and
 *     enforced in messages.service.ts, but nothing let the user set it.
 *   - `/messages/blocks` (list/add/remove) was only reachable from a
 *     per-thread menu, so once a thread was deleted the block became
 *     invisible and impossible to undo.
 */

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Lock, MessageSquare, UserX, Loader2, ShieldOff, Circle } from 'lucide-react';
import { authApi, messagingApi, type MessagingBlockedUser } from '@/lib/api';
import {
  SettingsPage, SettingsCard, SettingsRow, Toggle, Button, EmptyState,
} from '@/components/settings/primitives';
import { useDich } from '@/lib/useDich';
import { dich, vung } from '@/lib/dich';

function formatDate(value: string): string {
  const d = new Date(value);
  return Number.isFinite(d.getTime()) ? d.toLocaleDateString(vung()) : '';
}

export default function PrivacySettingsPage() {
  const tr = useDich();
  const [allowStrangers, setAllowStrangers] = useState(true);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingStrangers, setSavingStrangers] = useState(false);
  // "Hiển thị trạng thái online" (20/12/2026): server có cờ `showActiveStatus` + luật presencePrivacy.ts từ lâu,
  // web chưa có công tắc. Tắt ⇒ không ai thấy chấm "Đang online" của mình, và (luật đối ứng) mình cũng không thấy của ai.
  const [showActive, setShowActive] = useState(true);
  const [savingActive, setSavingActive] = useState(false);

  const [blocked, setBlocked] = useState<MessagingBlockedUser[]>([]);
  const [loadingBlocked, setLoadingBlocked] = useState(true);
  const [unblocking, setUnblocking] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await authApi.getProfile();
        const p = ((res.data as any)?.data ?? {}) as Record<string, any>;
        if (!cancelled) {
          setAllowStrangers(p.allowMessagesFromStrangers !== false);
          setShowActive(p.showActiveStatus !== false);
        }
      } catch {
        if (!cancelled) toast.error(dich('Không tải được cài đặt riêng tư.', 'Could not load your privacy settings.'));
      } finally {
        if (!cancelled) setLoadingProfile(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const loadBlocked = useCallback(async () => {
    setLoadingBlocked(true);
    try {
      const res = await messagingApi.listBlocked();
      const list = (res.data as any)?.data;
      setBlocked(Array.isArray(list) ? list : []);
    } catch {
      setBlocked([]);
    } finally {
      setLoadingBlocked(false);
    }
  }, []);

  useEffect(() => { void loadBlocked(); }, [loadBlocked]);

  const handleToggleStrangers = async (v: boolean) => {
    const previous = allowStrangers;
    setAllowStrangers(v); // optimistic — the switch should feel instant
    setSavingStrangers(true);
    try {
      await authApi.updateProfile({ allowMessagesFromStrangers: v });
      toast.success(v ? tr('Đã cho phép người lạ nhắn tin.', "People you don't know can now message you.") : tr('Đã chặn tin nhắn từ người lạ.', "Messages from people you don't know are now blocked."));
    } catch {
      setAllowStrangers(previous); // roll back so the UI doesn't lie
      toast.error(tr('Không lưu được thay đổi. Vui lòng thử lại.', 'Your change was not saved. Please try again.'));
    } finally {
      setSavingStrangers(false);
    }
  };

  const handleToggleActive = async (v: boolean) => {
    const previous = showActive;
    setShowActive(v);
    setSavingActive(true);
    try {
      await authApi.updateProfile({ showActiveStatus: v });
      toast.success(v ? tr('Đã bật hiển thị trạng thái online.', 'Your online status is now visible.') : tr('Đã ẩn trạng thái online.', 'Your online status is now hidden.'));
    } catch {
      setShowActive(previous);
      toast.error(tr('Không lưu được thay đổi. Vui lòng thử lại.', 'Your change was not saved. Please try again.'));
    } finally {
      setSavingActive(false);
    }
  };

  const handleUnblock = async (user: MessagingBlockedUser) => {
    setUnblocking(user.id);
    try {
      await messagingApi.unblockUser(user.id);
      setBlocked((list) => list.filter((b) => b.id !== user.id));
      toast.success(tr(`Đã bỏ chặn ${user.displayName || user.username}.`, `Unblocked ${user.displayName || user.username}.`));
    } catch {
      toast.error(tr('Bỏ chặn thất bại. Vui lòng thử lại.', 'Could not unblock. Please try again.'));
    } finally {
      setUnblocking(null);
    }
  };

  return (
    <SettingsPage
      title={tr('Riêng tư', 'Privacy')}
      description={tr('Kiểm soát ai có thể liên hệ với bạn và quản lý những người bạn đã chặn.', 'Choose who can contact you and manage the people you have blocked.')}
    >
      <SettingsCard title={tr('Tin nhắn', 'Messages')} icon={<MessageSquare className="h-4 w-4" />}>
        <SettingsRow
          label={tr('Cho phép người lạ nhắn tin', "Let people I don't know message me")}
          description={tr('Khi tắt, chỉ những người đã có cuộc trò chuyện với bạn từ trước mới gửi tin nhắn mới được. Người lạ sẽ nhận thông báo không gửi được.', 'When this is off, only people you already have a conversation with can send you new messages. Anyone else is told the message could not be sent.')}
          control={
            loadingProfile ? (
              <Loader2 className="h-4 w-4 animate-spin" style={{ color: 'var(--text-muted)' }} />
            ) : (
              <Toggle
                checked={allowStrangers}
                onChange={handleToggleStrangers}
                disabled={savingStrangers}
                label={tr('Cho phép người lạ nhắn tin', "Let people I don't know message me")}
              />
            )
          }
        />
      </SettingsCard>

      <SettingsCard title={tr('Trạng thái online', 'Online status')} icon={<Circle className="h-4 w-4" />}>
        <SettingsRow
          label={tr('Hiển thị khi mình đang online', "Show when I'm online")}
          description={tr('Người quen của bạn (bạn bè, người đã nhắn tin, cùng nhóm CT Work) thấy chấm xanh “Đang online” trên ảnh đại diện và thẻ hồ sơ. Không hiện giờ online lần cuối hay bạn đang xem trang nào. Khi tắt, bạn cũng không thấy trạng thái online của người khác.', "People you know (friends, people you have messaged, CT Work teammates) see a green “Online” dot on your avatar and profile card. It never shows when you were last online or which page you are on. When this is off, you can't see other people's online status either.")}
          control={
            loadingProfile ? (
              <Loader2 className="h-4 w-4 animate-spin" style={{ color: 'var(--text-muted)' }} />
            ) : (
              <Toggle
                checked={showActive}
                onChange={handleToggleActive}
                disabled={savingActive}
                label={tr('Hiển thị khi mình đang online', "Show when I'm online")}
              />
            )
          }
        />
      </SettingsCard>

      <SettingsCard
        title={tr('Danh sách đã chặn', 'Blocked people')}
        description={tr('Người bị chặn không thể nhắn tin cho bạn. Bỏ chặn bất cứ lúc nào tại đây — kể cả khi cuộc trò chuyện cũ đã bị xoá.', "Blocked people can't message you. You can unblock them here at any time, even if the old conversation was deleted.")}
        icon={<ShieldOff className="h-4 w-4" />}
        footer={
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {tr('Muốn chặn ai đó? Mở cuộc trò chuyện với họ trong', 'Want to block someone? Open your conversation with them in')}{' '}
            <Link href="/messages" className="text-neon-violet hover:underline">
              {tr('Tin nhắn', 'Messages')}
            </Link>{' '}
            {tr('rồi chọn “Chặn” trong menu.', 'and choose “Block” from the menu.')}
          </p>
        }
      >
        {loadingBlocked ? (
          <div className="flex items-center justify-center gap-2 py-8 text-sm" style={{ color: 'var(--text-secondary)' }}>
            <Loader2 className="h-4 w-4 animate-spin" /> {tr('Đang tải danh sách…', 'Loading the list…')}
          </div>
        ) : blocked.length === 0 ? (
          <EmptyState
            icon={<Lock className="h-8 w-8" />}
            title={tr('Bạn chưa chặn ai', "You haven't blocked anyone")}
            description={tr('Những người bạn chặn sẽ xuất hiện ở đây.', 'People you block will show up here.')}
          />
        ) : (
          <ul className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
            {blocked.map((u) => (
              <li key={u.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                {u.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={u.avatarUrl}
                    alt={u.displayName || u.username}
                    className="h-10 w-10 shrink-0 rounded-full object-cover"
                    style={{ border: '1px solid var(--border-color)' }}
                  />
                ) : (
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                    style={{ background: 'var(--bg-surface)', color: 'var(--text-muted)' }}
                  >
                    <UserX className="h-4 w-4" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    {u.displayName || u.username}
                  </p>
                  <p className="truncate text-xs" style={{ color: 'var(--text-muted)' }}>
                    @{u.username}
                    {u.blockedAt ? tr(` · Chặn ngày ${formatDate(u.blockedAt)}`, ` · Blocked on ${formatDate(u.blockedAt)}`) : ''}
                    {u.reason ? ` · ${u.reason}` : ''}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  onClick={() => handleUnblock(u)}
                  loading={unblocking === u.id}
                  className="shrink-0"
                >
                  {tr('Bỏ chặn', 'Unblock')}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </SettingsCard>
    </SettingsPage>
  );
}
