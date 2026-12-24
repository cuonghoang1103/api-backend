'use client';

/**
 * /settings/account — account facts, data export, and account erasure.
 *
 * Erasure changed on 2026-08-08: it is now a REQUEST that an admin must
 * approve, not an instant self-service wipe. `anonymizeAccount()` is
 * irreversible (it nulls the password, rotates the email/username and
 * bumps roleVersion to kill every session), so a misclick or a hijacked
 * session used to be able to destroy an account with no way back.
 *
 * Export is untouched and still instant — the right to a copy of your data
 * doesn't need anyone's permission.
 */

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  Download, Trash2, Loader2, ShieldAlert, Database, Crown, Mail,
  CalendarDays, AtSign, Clock, CheckCircle2, XCircle, Undo2, KeyRound,
} from 'lucide-react';
import { authApi, type AccountDeletionRequest } from '@/lib/api';
import {
  SettingsPage, SettingsCard, SettingsRow, TextArea, TextInput,
  Button, StatusPill,
} from '@/components/settings/primitives';
import { useDich } from '@/lib/useDich';
import { chuMayChu, dich, vung } from '@/lib/dich';

interface AccountInfo {
  username: string;
  email: string;
  fullName: string | null;
  isPro: boolean;
  proLifetime: boolean;
  proExpiresAt: string | null;
  provider: string | null;
  emailVerified: boolean;
  createdAt: string | null;
  role: string | null;
}

function formatDate(value: string | null): string {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isFinite(d.getTime())
    ? d.toLocaleDateString(vung(), { day: '2-digit', month: '2-digit', year: 'numeric' })
    : '—';
}

function formatDateTime(value: string | null): string {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isFinite(d.getTime())
    ? d.toLocaleString(vung(), { dateStyle: 'medium', timeStyle: 'short' })
    : '—';
}

const STATUS_META: Record<
  AccountDeletionRequest['status'],
  { label: string; color: string; icon: React.ReactNode }
> = {
  PENDING: { get label() { return dich('Đang chờ (tự xoá sau 72 giờ)', 'Pending (deleted automatically after 72 hours)'); }, color: '#f59e0b', icon: <Clock className="h-3 w-3" /> },
  APPROVED: { get label() { return dich('Đã duyệt — tài khoản đã xoá', 'Approved — account deleted'); }, color: '#10b981', icon: <CheckCircle2 className="h-3 w-3" /> },
  REJECTED: { get label() { return dich('Đã từ chối', 'Declined'); }, color: '#f43f5e', icon: <XCircle className="h-3 w-3" /> },
  CANCELLED: { get label() { return dich('Bạn đã huỷ yêu cầu', 'You cancelled this request'); }, color: '#8a8d91', icon: <Undo2 className="h-3 w-3" /> },
};

export default function AccountDataPage() {
  const tr = useDich();
  const [info, setInfo] = useState<AccountInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const [request, setRequest] = useState<AccountDeletionRequest | null>(null);
  const [reason, setReason] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  // Chữ phải gõ để xác nhận, theo ngôn ngữ đang xem. Nhận cả hai để đổi ngôn ngữ giữa chừng không bị kẹt.
  const CHU_XAC_NHAN = tr('XOA', 'DELETE');
  const dungChuXacNhan = ['XOA', 'DELETE'].includes(confirmText.trim().toUpperCase());

  const loadRequest = useCallback(async () => {
    try {
      const res = await authApi.getDeletionRequest();
      setRequest(res.data?.data?.request ?? null);
    } catch {
      setRequest(null);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [profileRes] = await Promise.all([authApi.getProfile(), loadRequest()]);
        const p = ((profileRes.data as any)?.data ?? {}) as Record<string, any>;
        if (cancelled) return;
        setInfo({
          username: p.username ?? '',
          email: p.email ?? '',
          fullName: p.fullName ?? null,
          isPro: !!p.isPro,
          proLifetime: !!p.proLifetime,
          proExpiresAt: p.proExpiresAt ?? null,
          provider: p.provider ?? null,
          emailVerified: !!p.emailVerified,
          createdAt: p.createdAt ?? null,
          role: p.role ?? null,
        });
      } catch {
        if (!cancelled) toast.error(dich('Không tải được thông tin tài khoản.', 'Could not load your account details.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [loadRequest]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await authApi.exportData();
      const data = (res.data as { data?: unknown })?.data ?? res.data;
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cuongthai-du-lieu-cua-toi-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success(tr('Đã tải bản sao dữ liệu của bạn.', 'A copy of your data has been downloaded.'));
    } catch {
      toast.error(tr('Không tải được dữ liệu. Vui lòng thử lại.', 'Could not load your data. Please try again.'));
    } finally {
      setExporting(false);
    }
  };

  const handleSubmitRequest = async () => {
    if (!dungChuXacNhan) return;
    setSubmitting(true);
    try {
      const res = await authApi.requestDeletion(reason.trim() || undefined);
      setRequest(res.data?.data?.request ?? null);
      setConfirmText('');
      setReason('');
      toast.success(tr('Đã gửi yêu cầu xoá tài khoản. Quản trị viên sẽ xem xét.', 'Deletion request sent. An administrator will review it.'));
    } catch (err: any) {
      toast.error(chuMayChu(err?.response?.data?.message) || tr('Gửi yêu cầu thất bại. Vui lòng thử lại.', 'Could not send the request. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelRequest = async () => {
    setCancelling(true);
    try {
      const res = await authApi.cancelDeletionRequest();
      setRequest(res.data?.data?.request ?? null);
      toast.success(tr('Đã huỷ yêu cầu xoá tài khoản.', 'Deletion request cancelled.'));
    } catch (err: any) {
      toast.error(chuMayChu(err?.response?.data?.message) || tr('Huỷ yêu cầu thất bại.', 'Could not cancel the request.'));
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-sm" style={{ color: 'var(--text-secondary)' }}>
        <Loader2 className="h-4 w-4 animate-spin" /> {tr('Đang tải…', 'Loading…')}
      </div>
    );
  }

  const pending = request?.status === 'PENDING';

  return (
    <SettingsPage
      title={tr('Tài khoản & Dữ liệu', 'Account & data')}
      description={
        tr('Thông tin tài khoản và quyền của bạn theo Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 và Nghị định 356/2025/NĐ-CP.', "Your account details and your rights under Vietnam's Personal Data Protection Law 91/2025/QH15 and Decree 356/2025/ND-CP.")
      }
    >
      {/* ── Account facts ────────────────────────────────────── */}
      <SettingsCard title={tr('Thông tin tài khoản', 'Account details')} icon={<Database className="h-4 w-4" />}>
        <div className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
          <SettingsRow
            icon={<AtSign className="h-4 w-4" />}
            label={tr('Tên đăng nhập', 'Username')}
            description={info?.username || '—'}
          />
          <SettingsRow
            icon={<Mail className="h-4 w-4" />}
            label="Email"
            description={info?.email || '—'}
            control={
              info?.emailVerified
                ? <StatusPill color="#10b981">{tr('Đã xác thực', 'Verified')}</StatusPill>
                : <StatusPill color="#f59e0b">{tr('Chưa xác thực', 'Not verified')}</StatusPill>
            }
          />
          <SettingsRow
            icon={<KeyRound className="h-4 w-4" />}
            label={tr('Phương thức đăng nhập', 'Login method')}
            description={
              info?.provider && info.provider !== 'local'
                ? tr(`Đăng nhập qua ${info.provider}`, `Log in with ${info.provider}`)
                : tr('Tên đăng nhập và mật khẩu', 'Username and password')
            }
          />
          <SettingsRow
            icon={<Crown className="h-4 w-4" />}
            label={tr('Gói thành viên', 'Membership')}
            description={
              info?.isPro
                ? info.proLifetime
                  ? tr('PRO — trọn đời', 'PRO — lifetime')
                  : tr(`PRO — đến ${formatDate(info.proExpiresAt)}`, `PRO — until ${formatDate(info.proExpiresAt)}`)
                : tr('Miễn phí', 'Free')
            }
            control={info?.isPro ? <StatusPill color="#fbbf24">PRO</StatusPill> : undefined}
          />
          <SettingsRow
            icon={<CalendarDays className="h-4 w-4" />}
            label={tr('Ngày tham gia', 'Joined')}
            description={formatDate(info?.createdAt ?? null)}
          />
        </div>
      </SettingsCard>

      {/* ── Export ───────────────────────────────────────────── */}
      <SettingsCard
        title={tr('Tải dữ liệu của tôi', 'Download my data')}
        description={tr('Tải về bản sao (JSON) thông tin cá nhân và đơn hàng của bạn. Không cần ai duyệt.', 'Download a copy (JSON) of your personal details and orders. No approval needed.')}
        icon={<Download className="h-4 w-4" />}
      >
        <Button onClick={handleExport} loading={exporting}>
          <Download className="h-4 w-4" /> {tr('Tải xuống (.json)', 'Download (.json)')}
        </Button>
      </SettingsCard>

      {/* ── Current request status ───────────────────────────── */}
      {request && request.status !== 'CANCELLED' && (
        <SettingsCard
          title={tr('Yêu cầu xoá tài khoản', 'Request account deletion')}
          icon={STATUS_META[request.status].icon}
          tone={pending ? 'default' : 'default'}
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill color={STATUS_META[request.status].color}>
                {STATUS_META[request.status].icon}
                {STATUS_META[request.status].label}
              </StatusPill>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {tr('Gửi lúc', 'Sent at')} {formatDateTime(request.createdAt)}
              </span>
            </div>

            {request.reason && (
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                <b>{tr('Lý do bạn ghi:', 'The reason you gave:')}</b> {request.reason}
              </p>
            )}

            {request.status === 'REJECTED' && (
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                <b>{tr('Phản hồi của quản trị viên:', 'Reply from the administrator:')}</b>{' '}
                {request.adminNote || tr('Không có ghi chú.', 'No note.')}{' '}
                <span style={{ color: 'var(--text-muted)' }}>
                  ({formatDateTime(request.reviewedAt)})
                </span>
              </p>
            )}

            {pending && (
              <>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {tr('Tài khoản của bạn', 'Your account')} <b>{tr('vẫn hoạt động bình thường', 'keeps working as usual')}</b> {tr('trong lúc chờ. Nếu bạn không huỷ, yêu cầu', "while you wait. If you don't cancel, the request")}
                  <b> {tr('tự có hiệu lực sau 72 giờ', 'takes effect automatically after 72 hours')}</b> {tr('kể từ lúc gửi (quản trị viên có thể xử lý sớm hơn, nhưng không thể từ chối). Bạn có thể huỷ yêu cầu bất cứ lúc nào trước đó.', 'from when it was sent (an administrator can handle it sooner, but cannot decline it). You can cancel at any time before then.')}
                </p>
                <Button variant="secondary" onClick={handleCancelRequest} loading={cancelling}>
                  <Undo2 className="h-4 w-4" /> {tr('Huỷ yêu cầu xoá', 'Cancel deletion request')}
                </Button>
              </>
            )}
          </div>
        </SettingsCard>
      )}

      {/* ── Request deletion ─────────────────────────────────── */}
      {!pending && request?.status !== 'APPROVED' && (
        <SettingsCard
          title={tr('Yêu cầu xoá tài khoản', 'Request account deletion')}
          icon={<ShieldAlert className="h-4 w-4" />}
          tone="danger"
        >
          <div className="space-y-4">
            <div className="space-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
              <p>
                {tr('Sau khi bạn gửi yêu cầu, tài khoản vẫn hoạt động bình thường trong', 'After you send the request, your account keeps working as usual for')} <b>{tr('72 giờ', '72 hours')}</b> {tr('để bạn đổi ý; hết thời hạn đó yêu cầu', 'in case you change your mind. After that the request')} <b>{tr('tự có hiệu lực', 'takes effect automatically')}</b> {tr('(quản trị viên có thể xử lý sớm hơn, nhưng không thể từ chối). Bạn có thể huỷ yêu cầu bất cứ lúc nào trong 72 giờ đó.', '(an administrator can handle it sooner, but cannot decline it). You can cancel at any time during those 72 hours.')}
              </p>
              <p>
                {tr('Khi có hiệu lực, thao tác này', 'Once it takes effect, this')} <b>{tr('không thể hoàn tác', 'cannot be undone')}</b>{tr(': thông tin cá nhân của bạn (tên, email, số điện thoại, địa chỉ, ảnh) sẽ được', ': your personal details (name, email, phone number, address, photo) are')} <b>{tr('ẩn danh hoá', 'anonymised')}</b>{tr(', tài khoản bị vô hiệu hoá, mọi phiên đăng nhập, thẻ thông báo đẩy và token API bị thu hồi, hội thoại AI riêng của bạn bị xoá. Bản ghi đơn hàng được giữ ở dạng ẩn danh cho mục đích kế toán/pháp lý.', ', the account is disabled, all sessions, push notification tokens and API tokens are revoked, and your private AI conversations are deleted. Order records are kept in anonymous form for accounting and legal purposes.')}
              </p>
              <p style={{ color: 'var(--text-muted)' }}>
                {tr('Gợi ý: hãy bấm', 'Tip: use')} <b>{tr('Tải xuống (.json)', 'Download (.json)')}</b> {tr('ở trên trước khi gửi yêu cầu — sau khi xoá bạn sẽ không lấy lại được dữ liệu.', "above before you send the request. Once the account is deleted you can't get your data back.")}
              </p>
            </div>

            <div className="max-w-lg space-y-3">
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {tr('Lý do (không bắt buộc — giúp quản trị viên xử lý nhanh hơn)', 'Reason (optional, it helps the administrator act faster)')}
                </span>
                <TextArea
                  rows={3}
                  maxLength={500}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. I no longer use the service…"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs" style={{ color: 'var(--text-muted)' }}>
                  {tr('Gõ', 'Type')} <b>{CHU_XAC_NHAN}</b> {tr('để xác nhận', 'to confirm')}
                </span>
                <TextInput
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder={CHU_XAC_NHAN}
                  className="max-w-[200px]"
                />
              </label>

              <Button
                variant="danger"
                onClick={handleSubmitRequest}
                disabled={!dungChuXacNhan}
                loading={submitting}
              >
                <Trash2 className="h-4 w-4" /> {tr('Gửi yêu cầu xoá tài khoản', 'Send deletion request')}
              </Button>
            </div>
          </div>
        </SettingsCard>
      )}
    </SettingsPage>
  );
}
