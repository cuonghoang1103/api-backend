'use client';

/**
 * Cột "Thông tin đoạn chat" bên phải — như facebook.com/messages:
 *
 *   ảnh lớn · tên · (Đang hoạt động)
 *   [Trang cá nhân] [Tắt thông báo] [Tìm kiếm]
 *   ▸ Tuỳ chỉnh đoạn chat   — chủ đề màu · biểu tượng cảm xúc nhanh · biệt danh
 *   ▸ File phương tiện       — lưới ảnh (bấm mở to)
 *   ▸ File                   — danh sách tệp
 *   ▸ Quyền riêng tư & hỗ trợ — tắt thông báo · lưu trữ · chặn · báo cáo · xoá
 *
 * Chủ đề + cảm xúc nhanh lưu ở máy (localStorage, `lib/tinNhan/chuDe.ts`) vì
 * backend chưa có cột cho nó; biệt danh lưu ở máy chủ (setNickname).
 *
 * Quyền riêng tư: KHÔNG "Ngoại tuyến", KHÔNG "Hoạt động N phút trước".
 */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useMessagingStore } from '@/store/messagingStore';
import type { MessagingThread } from '@/lib/api';
import { cn } from '@/lib/utils';
import {
  CHU_DE, LUA_CHON_CAM_XUC_NHANH, datTuyChinh, useTuyChinhHoiThoai,
} from '@/lib/tinNhan/chuDe';
import { anhCuaTin } from '@/lib/tinNhan/nhom';
import { resolveUrl } from './MessageBubble';
import AnhDaiDienTin from './AnhDaiDienTin';
import AnhLightbox from './AnhLightbox';
import {
  Archive, Bell, BellSlash, CaretDown, DownloadSimple, FileText, Flag, Headset, MagnifyingGlass, NotePencil,
  Prohibit, Trash, UserCircle, X,
} from './bieuTuong';

type Muc = 'tuy-chinh' | 'anh' | 'tep' | 'rieng-tu';
type LoaiBaoCao = 'spam' | 'harassment' | 'hate' | 'impersonation' | 'other';

const LOAI_BAO_CAO: { id: LoaiBaoCao; ten: string }[] = [
  { id: 'spam', ten: 'Spam / lừa đảo' },
  { id: 'harassment', ten: 'Quấy rối' },
  { id: 'hate', ten: 'Ngôn từ thù ghét' },
  { id: 'impersonation', ten: 'Mạo danh' },
  { id: 'other', ten: 'Lý do khác' },
];

export default function ChatInfoPanel({
  thread,
  onClose,
  onTimKiem,
}: {
  thread: MessagingThread;
  onClose?: () => void;
  /** Mở thanh tìm trong cuộc trò chuyện (trang chính truyền vào). */
  onTimKiem?: () => void;
}) {
  const peer = thread.peer;
  const online = useMessagingStore((s) => (peer ? !!s.presence.byUserId[peer.id]?.online : false));
  const messages = useMessagingStore((s) => s.messagesByThread[thread.id]);
  const isBlocked = useMessagingStore((s) => (peer ? s.isBlocked(peer.id) : false));
  const { chuDe, camXuc } = useTuyChinhHoiThoai(thread.id);

  const [mo, setMo] = useState<Record<Muc, boolean>>({ 'tuy-chinh': false, anh: true, tep: false, 'rieng-tu': false });
  const doi = (k: Muc) => setMo((s) => ({ ...s, [k]: !s[k] }));
  const [chon, setChon] = useState<null | 'chu-de' | 'cam-xuc' | 'biet-danh' | 'bao-cao'>(null);
  const [chiSoAnh, datChiSoAnh] = useState<number | null>(null);

  const ten = peer?.alias || peer?.displayName || peer?.username || (thread.type === 'ADMIN' ? 'Hỗ trợ CuongThai' : 'Cuộc trò chuyện');
  const mutedUntil = thread.preferences?.mutedUntil;
  const isMuted = mutedUntil ? new Date(mutedUntil) > new Date() : false;

  const dsAnh = useMemo(
    () => (messages ?? []).filter((m) => !m.deleted && !m.recalled).flatMap((m) => anhCuaTin(m, resolveUrl)).reverse(),
    [messages],
  );
  const dsTep = useMemo(() => {
    const ds: { key: string; url: string; name: string }[] = [];
    for (const m of messages ?? []) {
      if (m.deleted || m.recalled) continue;
      for (const a of m.attachments ?? []) {
        if (a.mimeType?.startsWith('image/')) continue;
        ds.push({ key: `a-${a.id}`, url: resolveUrl(a.url), name: a.fileName });
      }
    }
    return ds.reverse();
  }, [messages]);

  const store = () => useMessagingStore.getState();

  const batTatThongBao = async () => {
    try {
      if (isMuted) { await store().muteFor(thread.id, 0); toast.success('Đã bật thông báo'); }
      else { await store().muteFor(thread.id, null); toast.success('Đã tắt thông báo'); }
    } catch {
      toast.error('Không thể thay đổi cài đặt thông báo');
    }
  };

  const chanBoChan = async () => {
    if (!peer) return;
    if (isBlocked) {
      if (!confirm(`Bỏ chặn ${ten}?`)) return;
      try { await store().unblockUser(peer.id); toast.success('Đã bỏ chặn'); } catch { toast.error('Không thể bỏ chặn'); }
    } else {
      if (!confirm(`Chặn ${ten}? Hai bạn sẽ không nhắn tin hay gọi cho nhau được nữa.`)) return;
      try { await store().blockUser(peer.id); toast.success('Đã chặn'); } catch (e: any) { toast.error(e?.userFriendlyMessage ?? 'Không thể chặn'); }
    }
  };

  const luuTru = async () => {
    try { await store().archiveThread(thread.id); toast.success('Đã lưu trữ đoạn chat'); } catch { toast.error('Không thể lưu trữ'); }
  };

  const xoa = async () => {
    if (!confirm(`Xoá đoạn chat với ${ten}? Bạn có thể khôi phục trong "Đoạn chat đã xoá".`)) return;
    try { await store().deleteChat(thread.id); toast.success('Đã xoá đoạn chat'); } catch { toast.error('Không thể xoá đoạn chat'); }
  };

  const nutTron = (icon: React.ReactNode, nhan: string, onClick?: () => void, href?: string, tat = false) => {
    const noiDung = (
      <>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--ms-fill-2)] text-text-primary">{icon}</span>
        <span className="text-[12.5px] text-text-primary">{nhan}</span>
      </>
    );
    const cls = cn('flex w-[84px] flex-col items-center gap-1.5 rounded-lg py-1.5 transition-colors hover:bg-[var(--ms-fill-1)]', tat && 'pointer-events-none opacity-40');
    return href
      ? <Link href={href} className={cls}>{noiDung}</Link>
      : <button type="button" onClick={onClick} className={cls} disabled={tat}>{noiDung}</button>;
  };

  return (
    <div className="ms-cuon flex h-full w-full flex-col overflow-y-auto" data-testid="chat-info-panel">
      {onClose && (
        <div className="flex justify-end p-2">
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-text-muted transition-colors hover:bg-[var(--ms-fill-2)] hover:text-text-primary"
            aria-label="Đóng thông tin đoạn chat"
          >
            <X size={18} weight="bold" />
          </button>
        </div>
      )}

      <div className={cn('flex flex-col items-center px-4 pb-3 text-center', !onClose && 'pt-6')}>
        <AnhDaiDienTin src={peer?.avatarUrl} ten={ten} size={80} online={online} vien="var(--ms-side)" />
        <p className="mt-3 flex items-center gap-1 text-[17px] font-semibold text-text-primary">
          {ten}
          {thread.type === 'ADMIN' && <Headset size={16} className="text-text-muted" aria-label="Hội thoại hỗ trợ" />}
        </p>
        {peer?.alias && peer.displayName && <p className="text-[12.5px] text-text-muted">{peer.displayName}</p>}
        {online && <p className="text-[12.5px] text-text-muted">Đang hoạt động</p>}
      </div>

      <div className="flex justify-center gap-1 px-4 pb-4">
        {nutTron(<UserCircle size={20} weight="fill" />, 'Trang cá nhân', undefined, peer && peer.id > 0 ? `/profile/${peer.id}` : undefined, !peer)}
        {nutTron(isMuted ? <Bell size={20} weight="fill" /> : <BellSlash size={20} weight="fill" />, isMuted ? 'Bật thông báo' : 'Tắt thông báo', batTatThongBao)}
        {nutTron(<MagnifyingGlass size={20} weight="bold" />, 'Tìm kiếm', onTimKiem, undefined, !onTimKiem)}
      </div>

      <div className="px-2 pb-6">
        <TieuDeMuc nhan="Tuỳ chỉnh đoạn chat" mo={mo['tuy-chinh']} onClick={() => doi('tuy-chinh')} />
        {mo['tuy-chinh'] && (
          <div className="pb-1">
            <DongHanhDong
              icon={<span className="h-5 w-5 rounded-full" style={{ background: chuDe.own }} />}
              nhan="Đổi chủ đề"
              phu={chuDe.ten}
              onClick={() => setChon(chon === 'chu-de' ? null : 'chu-de')}
            />
            {chon === 'chu-de' && (
              <div className="grid grid-cols-5 gap-2 px-2 pb-2 pt-1" role="radiogroup" aria-label="Chủ đề đoạn chat">
                {CHU_DE.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={chuDe.id === c.id}
                    title={c.ten}
                    onClick={() => datTuyChinh(thread.id, { chuDe: c.id })}
                    className={cn(
                      'aspect-square rounded-full ring-offset-2 ring-offset-[var(--ms-side)] transition-transform hover:scale-105',
                      chuDe.id === c.id && 'ring-2 ring-[var(--ms-text)]',
                    )}
                    style={{ background: c.own }}
                  />
                ))}
              </div>
            )}
            <DongHanhDong
              icon={<span className="text-[18px] leading-none">{camXuc}</span>}
              nhan="Thay đổi biểu tượng cảm xúc"
              onClick={() => setChon(chon === 'cam-xuc' ? null : 'cam-xuc')}
            />
            {chon === 'cam-xuc' && (
              <div className="grid grid-cols-8 gap-1 px-2 pb-2 pt-1">
                {LUA_CHON_CAM_XUC_NHANH.map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => { datTuyChinh(thread.id, { camXuc: e }); setChon(null); }}
                    className={cn('flex aspect-square items-center justify-center rounded-lg text-[20px] hover:bg-[var(--ms-fill-2)]', camXuc === e && 'bg-[var(--ms-accent-soft)]')}
                    aria-label={`Dùng ${e}`}
                  >
                    {e}
                  </button>
                ))}
              </div>
            )}
            {peer && (
              <>
                <DongHanhDong
                  icon={<NotePencil size={20} />}
                  nhan="Chỉnh sửa biệt danh"
                  phu={peer.alias ? `Đang đặt: ${peer.alias}` : 'Chỉ mình bạn thấy'}
                  onClick={() => setChon(chon === 'biet-danh' ? null : 'biet-danh')}
                />
                {chon === 'biet-danh' && <SuaBietDanh thread={thread} onXong={() => setChon(null)} />}
              </>
            )}
          </div>
        )}

        <TieuDeMuc nhan="File phương tiện" mo={mo.anh} onClick={() => doi('anh')} />
        {mo.anh && (
          dsAnh.length === 0 ? (
            <p className="px-3 pb-2 text-[13px] text-text-muted">Chưa có ảnh nào trong các tin đã tải.</p>
          ) : (
            <div className="grid grid-cols-3 gap-1 px-2 pb-2">
              {dsAnh.slice(0, 30).map((a, i) => (
                <button key={`${a.url}-${i}`} type="button" onClick={() => datChiSoAnh(i)} className="aspect-square overflow-hidden rounded-md bg-[var(--ms-fill-1)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={a.url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform hover:scale-105" />
                </button>
              ))}
            </div>
          )
        )}

        <TieuDeMuc nhan="File" mo={mo.tep} onClick={() => doi('tep')} />
        {mo.tep && (
          dsTep.length === 0 ? (
            <p className="px-3 pb-2 text-[13px] text-text-muted">Chưa có tệp nào trong các tin đã tải.</p>
          ) : (
            <ul className="pb-2">
              {dsTep.map((f) => (
                <li key={f.key}>
                  <a href={f.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-[var(--ms-fill-1)]">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--ms-fill-2)] text-text-secondary"><FileText size={18} /></span>
                    <span className="min-w-0 flex-1 truncate text-[14px] text-text-primary">{f.name}</span>
                    <DownloadSimple size={16} className="shrink-0 text-text-muted" />
                  </a>
                </li>
              ))}
            </ul>
          )
        )}

        <TieuDeMuc nhan="Quyền riêng tư & hỗ trợ" mo={mo['rieng-tu']} onClick={() => doi('rieng-tu')} />
        {mo['rieng-tu'] && (
          <div className="pb-1">
            <DongHanhDong icon={isMuted ? <Bell size={20} /> : <BellSlash size={20} />} nhan={isMuted ? 'Bật thông báo' : 'Tắt thông báo'} onClick={batTatThongBao} />
            <DongHanhDong icon={<Archive size={20} />} nhan="Lưu trữ đoạn chat" onClick={luuTru} />
            {peer && thread.type !== 'ADMIN' && (
              <DongHanhDong icon={<Prohibit size={20} />} nhan={isBlocked ? 'Bỏ chặn' : 'Chặn'} onClick={chanBoChan} />
            )}
            <DongHanhDong
              icon={<Flag size={20} />}
              nhan="Báo cáo"
              phu="Góp ý và báo cáo cuộc trò chuyện"
              onClick={() => setChon(chon === 'bao-cao' ? null : 'bao-cao')}
            />
            {chon === 'bao-cao' && <BaoCao threadId={thread.id} onXong={() => setChon(null)} />}
            <DongHanhDong icon={<Trash size={20} />} nhan="Xoá đoạn chat" onClick={xoa} nguyHiem />
          </div>
        )}
      </div>

      {chiSoAnh !== null && dsAnh.length > 0 && (
        <AnhLightbox ds={dsAnh} chiSo={Math.min(chiSoAnh, dsAnh.length - 1)} onDoi={datChiSoAnh} onDong={() => datChiSoAnh(null)} />
      )}
    </div>
  );
}

function TieuDeMuc({ nhan, mo, onClick }: { nhan: string; mo: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={mo}
      className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-[15px] font-semibold text-text-primary transition-colors hover:bg-[var(--ms-fill-1)]"
    >
      {nhan}
      <CaretDown size={16} weight="bold" className={cn('text-text-muted transition-transform', mo && 'rotate-180')} />
    </button>
  );
}

function DongHanhDong({
  icon, nhan, phu, onClick, nguyHiem = false,
}: { icon: React.ReactNode; nhan: string; phu?: string; onClick: () => void; nguyHiem?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-[var(--ms-fill-1)]',
        nguyHiem ? 'text-[var(--ms-danger)]' : 'text-text-primary',
      )}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--ms-fill-2)]">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14.5px] font-medium">{nhan}</span>
        {phu && <span className="block truncate text-[12px] text-text-muted">{phu}</span>}
      </span>
    </button>
  );
}

function SuaBietDanh({ thread, onXong }: { thread: MessagingThread; onXong: () => void }) {
  const [v, setV] = useState(thread.peer?.alias ?? '');
  const [dangLuu, setDangLuu] = useState(false);
  const luu = async (giaTri: string) => {
    if (!thread.peer) return;
    setDangLuu(true);
    try {
      await useMessagingStore.getState().setNickname(thread.id, thread.peer.id, giaTri.trim());
      toast.success(giaTri.trim() ? `Đã đặt biệt danh: ${giaTri.trim()}` : 'Đã xoá biệt danh');
      onXong();
    } catch (e: any) {
      toast.error(e?.userFriendlyMessage ?? 'Không thể lưu biệt danh');
    } finally {
      setDangLuu(false);
    }
  };
  return (
    <form className="flex items-center gap-1.5 px-3 pb-2 pt-1" onSubmit={(e) => { e.preventDefault(); void luu(v); }}>
      <input
        autoFocus
        value={v}
        maxLength={60}
        onChange={(e) => setV(e.target.value)}
        placeholder={thread.peer?.displayName ?? 'Biệt danh'}
        aria-label="Biệt danh"
        className="h-9 min-w-0 flex-1 rounded-lg bg-[var(--ms-field)] px-3 text-[14px] text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-[var(--ms-accent)]"
      />
      <button type="submit" disabled={dangLuu} className="h-9 rounded-lg bg-[var(--ms-accent)] px-3 text-[13px] font-semibold text-white disabled:opacity-50">Lưu</button>
      {thread.peer?.alias && (
        <button type="button" disabled={dangLuu} onClick={() => void luu('')} className="h-9 rounded-lg px-2 text-[13px] font-medium text-text-secondary hover:bg-[var(--ms-fill-2)]">Xoá</button>
      )}
    </form>
  );
}

function BaoCao({ threadId, onXong }: { threadId: number; onXong: () => void }) {
  const [loai, setLoai] = useState<LoaiBaoCao>('spam');
  const [lyDo, setLyDo] = useState('');
  const [dangGui, setDangGui] = useState(false);
  const gui = async () => {
    if (loai === 'other' && !lyDo.trim()) { toast.error('Vui lòng nhập lý do báo cáo'); return; }
    setDangGui(true);
    try {
      await useMessagingStore.getState().reportThread(threadId, {
        reason: lyDo.trim() || LOAI_BAO_CAO.find((l) => l.id === loai)!.ten,
        category: loai,
      });
      toast.success('Đã gửi báo cáo tới quản trị viên');
      onXong();
    } catch (e: any) {
      toast.error(e?.userFriendlyMessage ?? 'Không thể gửi báo cáo');
    } finally {
      setDangGui(false);
    }
  };
  return (
    <div className="space-y-2 px-3 pb-2 pt-1">
      <div className="flex flex-wrap gap-1.5">
        {LOAI_BAO_CAO.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => setLoai(l.id)}
            className={cn(
              'rounded-full px-2.5 py-1 text-[12.5px] font-medium transition-colors',
              loai === l.id ? 'bg-[var(--ms-accent-soft)] text-[var(--ms-accent)]' : 'bg-[var(--ms-fill-2)] text-text-primary hover:bg-[var(--ms-fill-3)]',
            )}
          >
            {l.ten}
          </button>
        ))}
      </div>
      <textarea
        value={lyDo}
        onChange={(e) => setLyDo(e.target.value)}
        rows={2}
        maxLength={500}
        placeholder="Mô tả thêm (không bắt buộc)"
        className="w-full resize-none rounded-lg bg-[var(--ms-field)] px-3 py-2 text-[13.5px] text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-[var(--ms-accent)]"
      />
      <div className="flex justify-end gap-1.5">
        <button type="button" onClick={onXong} className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-text-secondary hover:bg-[var(--ms-fill-2)]">Huỷ</button>
        <button type="button" onClick={() => void gui()} disabled={dangGui} className="rounded-lg bg-[var(--ms-danger)] px-3 py-1.5 text-[13px] font-semibold text-white disabled:opacity-50">Gửi báo cáo</button>
      </div>
    </div>
  );
}
