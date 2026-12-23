'use client';

/**
 * /chat — CuongMini Chat, giao diện kiểu Claude.ai (09/11/2026).
 *
 * Bố cục: thanh bên lịch sử (đổi tên / ghim / thư mục / xoá) · cột hội thoại 768px · ô soạn lớn có đính kèm và
 * chọn model ngay trong ô. Bốn model: CuongMini 3.11 (mặc định) · Pro · Pro 2 · Max — ba bậc sau đi cổng Anthropic
 * chính hãng ở backend (`src/services/aiChatChinhHang.ts`), giao diện CHỈ hiện tên CuongMini.
 *
 * Logic luồng SSE giữ nguyên từ bản terminal cũ (khung `connected/model/reasoning/buoc/nguon/figure_fix/done/error`),
 * thêm: Sửa tin người dùng & Tạo lại câu trả lời — cắt hội thoại ở máy + máy chủ (`POST /ai/chat/sessions/:id/cat`)
 * rồi hỏi lại.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { dien, laCamOn } from '@/components/cuongmini/giacQuan';
import { AnimatePresence } from 'framer-motion';
import {
  ArrowDown, Check, ChevronDown, Code2, Coffee, FolderKanban, GraduationCap, PanelLeftOpen, PenLine, Pencil, Pin,
  SquarePen, Trash2, UserRound, X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from 'next-auth/react';
import { useAuthStore } from '@/store/authStore';
import { useChatStore, getContextualPrompts } from '@/store/chatStore';
import { useHoiCuongMiniStore } from '@/store/hoiCuongMiniStore';
import { api, aiApi } from '@/lib/api';
import type { ChatFolder, ChatMessage, ChatSession, NguonWeb } from '@/types';
import { findStaticResponse, getFallbackResponse } from '@/lib/ai-static-responses';
import { useChatModelStore, DEFAULT_CHAT_MODEL_ID, getChatModel } from '@/lib/aiChatModels';
import { useKeyboardInset } from '@/hooks/useKeyboardInset';
import { usePro } from '@/hooks/usePro';
import QuotaIndicator from '@/components/chat/QuotaIndicator';
import VoiceCallOverlay from '@/components/chat/VoiceCallOverlay';
import { CtcSidebar, type CtcView, type SessionRow } from '@/components/chat/claude/CtcSidebar';
import {
  ArtifactsView, CustomizeView, ProjectView, ProjectsView, RecentsView, SearchDialog,
} from '@/components/chat/claude/CtcViews';
import { CuongMiniPanda, CuongMiniWordmark } from '@/components/chat/claude/CuongMiniPanda';
import { CuongMiniRobot } from '@/components/cuongmini/CuongMiniRobot';
import { useChuDeMua, useDomChuDe } from '@/lib/chuDeMua/useChuDeMua';
import { HetLuot } from '@/components/cuongmini/NoiRieng';
import { docLoiModel, modelGui, useKhoLuotModel, type LoiModel } from '@/lib/cuongmini/luotModel';
import { thanTuyChinh, useCtcPrefs } from '@/components/chat/claude/ctcPrefs';
import { ID_KY_NANG_MAY_CHU, KY_NANG } from '@/components/chat/claude/ctcCatalog';
import { CodeHome, EffortPicker, RepoPicker, type DoKy, type KhoInfo } from '@/components/chat/claude/CtcCode';
import { ScheduledView } from '@/components/chat/claude/CtcTacVu';
import { CtcComposer, type CtcAttach, type CtcComposerHandle } from '@/components/chat/claude/CtcComposer';
import { CtcAssistantMessage, CtcUserMessage } from '@/components/chat/claude/CtcMessage';
// Chữ có chân CÓ tiếng Việt cho câu trả lời + wordmark (xem --ctc-serif trong claudeChat.css).
import '@fontsource-variable/newsreader/opsz.css';
import '@fontsource-variable/newsreader/opsz-italic.css';
import '@/components/chat/claude/claudeChat.css';
import { useL, type HamL } from '@/components/chat/useL';
import { useTranslation } from '@/hooks/useTranslation';

const KHOA_THANH_BEN = 'ctc-sidebar-open';
const NGUONG_HOI = 24_000;
const NGUONG_TU_CAT = 90_000;

/** Lý do máy chủ hạ bậc ⇒ câu nói cho người dùng. */
function cauHaBac(reason: unknown, label: string, L: HamL): string {
  const r = String(reason ?? '');
  if (r === 'pro_required') return L(`${label} dành cho tài khoản Pro — đã trả lời bằng CuongMini 3.11`, `${label} is for Pro accounts — answered with CuongMini 3.11`);
  if (r === 'claude_cham_tran') return L(`${label} đã chạm hạn mức hôm nay — đã trả lời bằng CuongMini 3.11`, `${label} reached today's limit — answered with CuongMini 3.11`);
  if (r === 'claude_khach') return L(`Đăng nhập để dùng ${label} — đã trả lời bằng CuongMini 3.11`, `Log in to use ${label} — answered with CuongMini 3.11`);
  return L(`${label} đang bận — đã trả lời bằng CuongMini 3.11`, `${label} is busy — answered with CuongMini 3.11`);
}

function loiChao(L: HamL, name?: string): string {
  const h = new Date().getHours();
  const buoi = L(h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối');
  return name ? `${buoi}, ${name}` : `${buoi}`;
}

export default function ChatPage() {
  const L = useL();
  const { locale } = useTranslation();
  const { isAuthenticated: isBackendAuth, user } = useAuthStore();
  const { status } = useSession();
  const { isPro } = usePro();
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  const isAuthenticated = mounted && (isBackendAuth || status === 'authenticated');

  const {
    sessions, currentSessionId, messages, isStreaming, suggestedPrompts, limitedMode, contextResetAt,
    setSessions, addSession, removeSession, setCurrentSessionId, addMessage, updateLastAssistantMessage,
    appendAssistantReasoning, datNguonChoLuotCuoi, setContextReset, removePendingMessage, setMessages,
    setStreaming, setRobotEmotion, setSuggestedPrompts, setLimitedMode, clearMessages,
  } = useChatStore();

  // ── Thanh bên: mở sẵn trên màn rộng (nhớ lựa chọn), đóng sẵn trên điện thoại ──
  const [sideOpen, setSideOpen] = useState(false);
  useEffect(() => {
    const hep = window.matchMedia('(max-width: 860px)').matches;
    let nho: string | null = null;
    try { nho = localStorage.getItem(KHOA_THANH_BEN); } catch { /* chế độ riêng tư */ }
    setSideOpen(!hep && nho !== '0');
  }, []);
  const doiThanhBen = useCallback((mo: boolean) => {
    setSideOpen(mo);
    if (!window.matchMedia('(max-width: 860px)').matches) {
      try { localStorage.setItem(KHOA_THANH_BEN, mo ? '1' : '0'); } catch { /* bỏ qua */ }
    }
  }, []);
  const dongNeuHep = useCallback(() => {
    if (window.matchMedia('(max-width: 860px)').matches) setSideOpen(false);
  }, []);

  const keyboardInset = useKeyboardInset();
  const [callOpen, setCallOpen] = useState(false);
  const [buocWeb, datBuocWeb] = useState<Array<{ viec: string; chu: string }>>([]);
  const abortRef = useRef<AbortController | null>(null);
  const composerRef = useRef<CtcComposerHandle>(null);
  /* "Hỏi CuongMini" từ trang khác khi nút nổi bị ẩn (điện thoại…) ⇒ trang khác chuyển sang /chat; điền câu chờ vào ô soạn. */
  useEffect(() => {
    const cau = useHoiCuongMiniStore.getState().layCauCho();
    if (!cau) return;
    let n = 0;
    const thu = () => { if (composerRef.current) composerRef.current.setText(cau); else if (n++ < 60) requestAnimationFrame(thu); };
    requestAnimationFrame(thu);
  }, []);

  const getToken = () => {
    if (typeof document === 'undefined') return '';
    const m = document.cookie.match(/(?:^|;)\s*backend_token=([^;]*)/);
    return m ? decodeURIComponent(m[1]) : '';
  };

  // ─── Thư mục ─────────────────────────────────────────────────
  const [folders, setFolders] = useState<ChatFolder[]>([]);
  const [view, setView] = useState<CtcView>('chat');
  /** Kỹ năng người dùng chọn trong ô soạn (menu ＋ hoặc "Dùng thử" ở Tùy chỉnh) — gửi `kyNang` thay cho tự nhận. */
  const [kyNangEp, setKyNangEp] = useState<string | null>(null);
  const kyNangEpRef = useRef<string | null>(null);
  kyNangEpRef.current = kyNangEp;
  const kyNangBat = useCtcPrefs((st) => st.kyNangBat);
  // ── CuongMini Code: chế độ thanh bên + kho/mức nỗ lực cho phiên Code MỚI ──
  const [cheDo, setCheDo] = useState<'chat' | 'code'>('chat');
  const [codeKho, setCodeKho] = useState<KhoInfo | null>(null);
  const [codeDoKy, setCodeDoKy] = useState<DoKy>('vua');
  const phienCode = useCtcPrefs((st) => st.phienCode);
  const viewRef = useRef<CtcView>('chat');
  viewRef.current = view;
  const codeKhoRef = useRef<KhoInfo | null>(null);
  codeKhoRef.current = codeKho;
  const codeDoKyRef = useRef<DoKy>('vua');
  codeDoKyRef.current = codeDoKy;
  const [searchOpen, setSearchOpen] = useState(false);
  /** Dự án gán cho cuộc trò chuyện MỚI sắp gửi (chọn dưới ô soạn ở màn chào). */
  const [duAnMoi, setDuAnMoi] = useState<string | null>(null);
  const duAnMoiRef = useRef<string | null>(null);
  duAnMoiRef.current = duAnMoi;
  const loadFolders = useCallback(async () => {
    try {
      const res = await aiApi.getChatFolders();
      setFolders((res.data?.data as ChatFolder[]) || []);
    } catch { /* phụ trợ — không chặn trang */ }
  }, []);
  useEffect(() => { if (isAuthenticated) void loadFolders(); }, [isAuthenticated, loadFolders]);
  const foldersRef = useRef<ChatFolder[]>([]);
  foldersRef.current = folders;
  const loadFoldersRef = useRef(loadFolders);
  loadFoldersRef.current = loadFolders;

  const taoThuMuc = async (ten: string) => {
    try {
      const res = await aiApi.createChatFolder(ten);
      const moi = res.data?.data as ChatFolder;
      setFolders((c) => (c.some((f) => f.id === moi.id) ? c : [{ ...moi, _count: { sessions: 0 } }, ...c]));
      setView(`project:${moi.id}`);
    } catch { toast.error(L('Không tạo được thư mục', 'Could not create the project')); }
  };
  const xoaThuMuc = async (id: string) => {
    try {
      await aiApi.deleteChatFolder(id);
      setFolders((c) => c.filter((f) => f.id !== id));
      setView((v) => (v === `project:${id}` ? 'projects' : v));
      if (duAnMoiRef.current === id) setDuAnMoi(null);
      setSessions(useChatStore.getState().sessions.map((s) => (s.folderId === id ? { ...s, folderId: null, folder: null } : s)));
      toast.success(L('Đã xoá thư mục. Các cuộc bên trong vẫn còn.', 'Project deleted. Its chats are still here.'));
    } catch { toast.error(L('Không xoá được thư mục', 'Could not delete the project')); }
  };
  const chuyenVaoThuMuc = async (sessionId: string, folderId: string | null) => {
    try {
      await aiApi.moveSessionToFolder(sessionId, folderId);
      const tm = folderId ? folders.find((f) => f.id === folderId) ?? null : null;
      setSessions(useChatStore.getState().sessions.map((s) => (s.sessionId === sessionId ? { ...s, folderId, folder: tm } : s)));
      void loadFolders();
    } catch { toast.error(L('Không chuyển được cuộc trò chuyện', 'Could not move the chat')); }
  };

  // ─── Nạp danh sách phiên từ máy chủ, gộp với phiên chỉ có ở máy ──────────
  useEffect(() => {
    if (!mounted) return;
    const t = setTimeout(() => {
      if (useChatStore.getState().sessions.length > 0 && !isAuthenticated) return;
      api.get('/ai/chat/sessions').then((res) => {
        // Máy chủ trả `id` (chuỗi sess_…), trang đọc `sessionId` — chuẩn hoá tại cửa vào.
        type PhienTuApi = Omit<ChatSession, 'id'> & { id?: unknown; pinned?: boolean };
        const apiSessions = ((res.data?.data ?? []) as PhienTuApi[])
          .map((s) => ({ ...(s as unknown as ChatSession), sessionId: s.sessionId ?? (typeof s.id === 'string' ? s.id : '') }))
          .filter((s) => !!s.sessionId);
        const persisted = useChatStore.getState().sessions;
        const localOnly = persisted.filter((s) => s.sessionId.startsWith('local_') && !apiSessions.find((a) => a.sessionId === s.sessionId));
        setSessions([...localOnly, ...apiSessions]);
      }).catch(() => {});
    }, 100);
    return () => clearTimeout(t);
  }, [mounted, isAuthenticated, setSessions]);

  const currentMessages = useMemo(
    () => (currentSessionId ? messages[currentSessionId] || [] : []),
    [currentSessionId, messages],
  );
  const currentSession = sessions.find((s) => s.sessionId === currentSessionId) as SessionRow | undefined;

  // ── Cắt mạch khi hội thoại quá dài (đo bằng KÝ TỰ đang gửi lại mỗi lượt) ──
  const [boQuaCatMach, setBoQuaCatMach] = useState(false);
  const mocMach = currentSessionId ? (contextResetAt[currentSessionId] ?? 0) : 0;
  const soKyTu = useMemo(
    () => currentMessages.filter((m) => new Date(m.createdAt).getTime() >= mocMach).reduce((s, m) => s + (m.content?.length ?? 0), 0),
    [currentMessages, mocMach],
  );
  useEffect(() => {
    if (!currentSessionId || isStreaming || soKyTu < NGUONG_TU_CAT) return;
    setContextReset(currentSessionId);
    toast.info(L('Cuộc trò chuyện đã quá dài nên mình tự bắt đầu mạch mới — tin cũ vẫn còn trên màn hình', 'This chat got too long, so I started a fresh thread. Earlier messages are still on screen.'));
  }, [currentSessionId, isStreaming, soKyTu, setContextReset]);
  useEffect(() => { setBoQuaCatMach(false); }, [currentSessionId]);

  // ── Cuộn: chỉ bám đáy khi người đọc đang ở gần đáy ─────────────────
  // Bám theo KÍCH THƯỚC cột tin (ResizeObserver), không theo lần render: khối code / công thức / sơ đồ dựng trễ
  // làm nội dung cao thêm SAU khi effect đã cuộn — bám theo render là dừng giữa chừng.
  const scrollRef = useRef<HTMLDivElement>(null);
  const colRef = useRef<HTMLDivElement>(null);
  const ganDayRef = useRef(true);
  const [nearBottom, setNearBottomState] = useState(true);
  const setNearBottom = useCallback((v: boolean) => { ganDayRef.current = v; setNearBottomState(v); }, []);
  const onScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setNearBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 120);
  }, [setNearBottom]);
  const toBottom = useCallback((smooth = true) => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
  }, []);
  const coTin = currentMessages.length > 0;
  useEffect(() => {
    const col = colRef.current;
    const el = scrollRef.current;
    if (!col || !el) return;
    setNearBottom(true);
    el.scrollTop = el.scrollHeight;
    const ro = new ResizeObserver(() => { if (ganDayRef.current) el.scrollTop = el.scrollHeight; });
    ro.observe(col);
    return () => ro.disconnect();
  }, [mounted, currentSessionId, coTin, setNearBottom]);

  /**
   * Cuộc CHỈ có ở máy (khách, hoặc chưa gửi tin nào lên máy chủ). Không suy từ tiền tố `local_` nữa: trước
   * 10/11/2026 máy chủ lưu cuộc thật dưới chính mã `local_…`, và coi chúng là "chỉ ở máy" làm Xoá/Ghim/Chuyển dự án
   * không tới máy chủ. Cuộc từ máy chủ luôn có `userId`.
   */
  const chiOMay = useCallback((sid: string) => {
    if (!useAuthStore.getState().isAuthenticated) return true; // khách: không có quyền sửa/xoá trên máy chủ
    if (!sid.startsWith('local_')) return false;
    const s = useChatStore.getState().sessions.find((x) => x.sessionId === sid);
    return !s?.userId;
  }, []);

  const fetchHistory = useCallback(async (sessionId: string) => {
    if (chiOMay(sessionId)) return;
    try {
      const res = await api.get(`/ai/chat/history/${sessionId}`);
      setMessages(sessionId, ((res.data.data || []) as ChatMessage[]).map((m) => ({ ...m, content: (m.content ?? '').normalize('NFC') })));
    } catch { /* bỏ qua */ }
  }, [setMessages, chiOMay]);

  const chonPhien = useCallback(async (sessionId: string) => {
    if (isStreaming) abortRef.current?.abort();
    setView('chat');
    setSearchOpen(false);
    setCheDo(useCtcPrefs.getState().phienCode[sessionId] ? 'code' : 'chat');
    setCurrentSessionId(sessionId);
    dongNeuHep();
    await fetchHistory(sessionId);
  }, [isStreaming, setCurrentSessionId, fetchHistory, dongNeuHep]);

  const phienMoi = useCallback((duAn: string | null = null) => {
    if (isStreaming) abortRef.current?.abort();
    setView('chat');
    setSearchOpen(false);
    setDuAnMoi(duAn);
    setKyNangEp(null);
    setCurrentSessionId(null);
    setSuggestedPrompts(getContextualPrompts(''));
    setRobotEmotion('idle');
    setLimitedMode(false, '');
    dongNeuHep();
    requestAnimationFrame(() => composerRef.current?.focus());
  }, [isStreaming, setCurrentSessionId, setSuggestedPrompts, setRobotEmotion, setLimitedMode, dongNeuHep]);

  const xoaPhien = useCallback(async (sessionId: string) => {
    try {
      if (!chiOMay(sessionId)) await api.delete(`/ai/chat/sessions/${sessionId}`);
      removeSession(sessionId);
      clearMessages(sessionId);
      if (useChatStore.getState().currentSessionId === sessionId) setCurrentSessionId(null);
      toast.success(L('Đã xoá cuộc trò chuyện', 'Chat deleted'));
    } catch { toast.error(L('Không xoá được', 'Could not delete')); }
  }, [removeSession, clearMessages, setCurrentSessionId, chiOMay]);

  /** Xoá nhiều cuộc một lần (màn Lịch sử trò chuyện → Chọn). */
  const xoaNhieu = useCallback(async (ids: string[]) => {
    const lenMay = ids.filter((id) => !chiOMay(id));
    try {
      if (lenMay.length) await api.post('/ai/chat/sessions/xoa-nhieu', { ids: lenMay });
      for (const id of ids) { removeSession(id); clearMessages(id); }
      if (ids.includes(useChatStore.getState().currentSessionId ?? '')) setCurrentSessionId(null);
      toast.success(L(`Đã xoá ${ids.length} cuộc trò chuyện`, `Deleted ${ids.length} chats`));
    } catch { toast.error(L('Không xoá được — thử lại sau', 'Could not delete. Try again later.')); }
  }, [chiOMay, removeSession, clearMessages, setCurrentSessionId]);

  /** Dọn các cuộc rỗng (robot desktop / bản cũ tạo sẵn mà chưa từng nhắn). */
  const xoaCuocTrong = useCallback(async () => {
    const rong = useChatStore.getState().sessions.filter((s) => s.sessionId !== useChatStore.getState().currentSessionId
      && !(useChatStore.getState().messages[s.sessionId]?.length) && (s as SessionRow & { _count?: { messages?: number } })._count?.messages === 0);
    let tuMay = 0;
    try {
      if (isAuthenticated) {
        const r = await api.post('/ai/chat/sessions/xoa-trong');
        tuMay = Number(r.data?.data?.soXoa ?? 0);
      }
      for (const s of rong) removeSession(s.sessionId);
      const n = Math.max(tuMay, rong.length);
      toast.success(n > 0 ? L(`Đã dọn ${n} cuộc trò chuyện trống`, `Removed ${n} empty chats`) : L('Không có cuộc trò chuyện trống nào', 'No empty chats'));
    } catch { toast.error(L('Không dọn được — thử lại sau', 'Could not clean up. Try again later.')); }
  }, [isAuthenticated, removeSession]);

  const doiTen = useCallback(async (sessionId: string, title: string) => {
    const cu = useChatStore.getState().sessions;
    setSessions(cu.map((s) => (s.sessionId === sessionId ? { ...s, title } : s)));
    if (chiOMay(sessionId)) return;
    try { await api.patch(`/ai/chat/sessions/${sessionId}`, { title }); }
    catch { setSessions(cu); toast.error(L('Không đổi được tên', 'Could not rename')); }
  }, [setSessions, chiOMay]);

  const ghimPhien = useCallback(async (sessionId: string, pinned: boolean) => {
    const cu = useChatStore.getState().sessions;
    setSessions(cu.map((s) => (s.sessionId === sessionId ? ({ ...s, pinned } as ChatSession) : s)));
    try { await api.patch(`/ai/chat/sessions/${sessionId}`, { pinned }); }
    catch { setSessions(cu); toast.error(L('Không ghim được', 'Could not pin')); }
  }, [setSessions]);

  /** Mùa đông: CuongMini đang chơi tuyết trên mép ô chat (chuDeMua/v2/CuongMiniDong) ⇒ lời chào không vẽ thêm con thứ hai. */
  const { mua, yen: muaYen } = useDomChuDe(); const { hieuUngDong } = useChuDeMua(); const coConChoi = mua === 'dong' && !muaYen && hieuUngDong;
  /** Câu bị chặn vì model đã chọn hết lượt hoặc cần tài khoản (docs/cuongmini-luot-model.md). */
  const [biChan, datBiChan] = useState<{ loi: LoiModel; phien: string; text: string; attach?: CtcAttach } | null>(null);
  /**
   * Gửi một lượt hỏi. TRẢ VỀ câu trả lời đã hoàn tất (chế độ GỌI cần chuỗi đó để đọc lên).
   */
  const sendMessage = useCallback(async (
    text: string,
    forceStatic = false,
    attach?: CtcAttach,
    opts?: { voice?: boolean; model?: string },
  ): Promise<string> => {
    const images = attach?.images;
    const documents = attach?.documents;
    const documentNames = attach?.documentNames;
    const hasAttach = (images?.length ?? 0) > 0 || (documents?.length ?? 0) > 0;
    if ((!text.trim() && !hasAttach) || useChatStore.getState().isStreaming) return '';
    if (text.length < 120 && laCamOn(text)) dien('ngai');
    datBiChan(null);

    let sessionId = useChatStore.getState().currentSessionId;
    let isNewLocalSession = false;
    const tieuDe = (text.trim() || documentNames?.[0] || 'Ảnh').slice(0, 50);
    if (!sessionId) {
      sessionId = `local_${Date.now()}`;
      addSession({ id: Date.now(), sessionId, title: tieuDe, createdAt: new Date().toISOString() });
      setCurrentSessionId(sessionId);
      isNewLocalSession = true;
    }

    // Phiên Code: gửi từ màn Code (phiên mới) hoặc tiếp một phiên đã đánh dấu Code.
    const prefsNow = useCtcPrefs.getState();
    const maCode = viewRef.current === 'code'
      ? { kho: codeKhoRef.current, doKy: codeDoKyRef.current }
      : prefsNow.phienCode[sessionId] ?? null;
    if (viewRef.current === 'code' && maCode) {
      prefsNow.set({ phienCode: { ...prefsNow.phienCode, [sessionId]: maCode } });
      setView('chat');
    }

    const tempId = Date.now();
    const userMsg: ChatMessage = {
      id: tempId,
      sessionId,
      role: 'user',
      content: text.trim(),
      images: images?.length ? images : undefined,
      documentNames: documentNames?.length ? documentNames : undefined,
      createdAt: new Date().toISOString(),
    };

    // Lịch sử nhiều lượt — chụp TRƯỚC khi thêm tin mới; bỏ phần trước mốc "mạch mới".
    const tatCa = useChatStore.getState().messages[sessionId] || [];
    const moc = useChatStore.getState().contextResetAt[sessionId] ?? 0;
    const historyPayload = tatCa
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && m.content?.trim())
      .filter((m) => new Date(m.createdAt).getTime() >= moc)
      .slice(-10)
      .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));

    // Lượt sau không đính gì ⇒ tự kèm lại ảnh của lượt có ảnh gần nhất (model chỉ thấy ảnh ở đúng lượt gửi).
    let anhGui = images;
    if ((!images || images.length === 0) && documents == null) {
      const ganDay = tatCa.filter((m) => new Date(m.createdAt).getTime() >= moc).slice(-6);
      const luotCoAnh = [...ganDay].reverse().find((m) => m.role === 'user' && m.images?.length);
      if (luotCoAnh?.images?.length) anhGui = luotCoAnh.images.slice(0, 2);
    }

    addMessage(sessionId, userMsg);
    setRobotEmotion('typing');
    setStreaming(true);
    setSuggestedPrompts([]);
    setNearBottom(true);

    const doiTieuDeLocal = () => {
      const s = useChatStore.getState().sessions.find((x) => x.sessionId === sessionId);
      if (s && (!s.title || s.title === 'New chat')) {
        setSessions(useChatStore.getState().sessions.map((x) => (x.sessionId === sessionId ? { ...x, title: tieuDe } : x)));
      }
    };

    try {
      if (forceStatic || limitedMode) {
        const staticResp = findStaticResponse(text);
        const responseContent = staticResp?.response || getFallbackResponse(text);
        addMessage(sessionId, { id: tempId + 1, sessionId, role: 'assistant', content: '', createdAt: new Date().toISOString() });
        let acc = '';
        for (const w of responseContent.split(/(\s+)/)) {
          await new Promise((r) => setTimeout(r, 5));
          acc += w;
          updateLastAssistantMessage(sessionId, acc);
        }
        if (isNewLocalSession) doiTieuDeLocal();
        setRobotEmotion('idle');
        setStreaming(false);
        return responseContent;
      }

      const controller = new AbortController();
      abortRef.current = controller;
      const res = await fetch('/api/v1/ai/chat', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
        },
        body: JSON.stringify({
          message: text.trim(),
          sessionId: sessionId || undefined,
          topK: 5,
          ...((): Record<string, unknown> => { const k = useKhoLuotModel.getState(); const chon = useChatModelStore.getState().modelId; return k.co ? { model: opts?.model ?? modelGui(k.luot, true, chon, false), hoiKhiHet: true } : { model: opts?.model ?? chon }; })(),
          history: historyPayload,
          images: anhGui?.length ? anhGui : undefined,
          documents: documents?.length ? documents : undefined,
          documentNames: documentNames?.length ? documentNames : undefined,
          voice: opts?.voice === true,
          ...thanTuyChinh(useCtcPrefs.getState(), kyNangEpRef.current),
          // Phiên Code: luôn kỹ năng "code" + kho (chỉ TÊN — máy chủ tự đọc GitHub) + mức nỗ lực.
          ...(maCode ? { kyNang: 'code', doKy: maCode.doKy, ...(maCode.kho ? { khoMa: maCode.kho.ten } : {}) } : {}),
        }),
      });
      if (!res.ok) {
        // 429 hết lượt / 401 / 5xx: máy chủ trả JSON có câu giải thích — hiện nó ngay trong hội thoại, không im lặng.
        let loi = L(`Máy chủ trả lỗi ${res.status}`, `Server error ${res.status}`);
        try {
          const j = await res.json();
          const lm = docLoiModel(j);
          if (lm) { datBiChan({ loi: lm, phien: sessionId, text, ...(attach ? { attach } : {}) }); void useKhoLuotModel.getState().nap(true); return ''; }
          loi = j?.error?.message || j?.message || (typeof j?.error === 'string' ? j.error : loi);
        } catch { /* thân không phải JSON */ }
        addMessage(sessionId, { id: tempId + 1, sessionId, role: 'assistant', content: `> ⚠️ **${loi}**`, createdAt: new Date().toISOString() });
        toast.error(loi);
        setRobotEmotion('sad');
        return '';
      }
      const reader = res.body?.getReader();
      if (!reader) throw new Error('No reader');

      let assistantContent = '';
      let tieuDeMayChu = '';
      let resolvedSessionId = '';
      let resolvedMessageId: number | undefined;
      const assistantTempId = tempId + 1;
      addMessage(sessionId, { id: assistantTempId, sessionId, role: 'assistant', content: '', createdAt: new Date().toISOString() });

      const decoder = new TextDecoder();
      let buffer = '';
      for (;;) {
        let step: ReadableStreamReadResult<Uint8Array>;
        try { step = await reader.read(); } catch { break; } // bấm Dừng — giữ phần đã chảy
        if (step.done) break;
        buffer += decoder.decode(step.value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const raw = line.slice(6).trim();
          if (!raw || raw === '[DONE]') continue;
          try {
            const data = JSON.parse(raw);
            if (data.type === 'connected') { if (data.sessionId) resolvedSessionId = data.sessionId; continue; }
            if (data.type === 'model') {
              if (!data.fellBack && data.reason === 'nang_bac_tep') {
                // Lượt có ảnh/tệp mà đang ở CuongMini 3.11 (vd. ảnh tự kèm lại từ lượt trước) ⇒ máy chủ đã chạy bậc đọc
                // được tệp. Đổi nút chọn theo, như ô soạn làm khi đính kèm — lượt sau khỏi nâng ngầm lại.
                const bac = getChatModel(data.effective);
                if (useChatModelStore.getState().modelId !== bac.id) {
                  useChatModelStore.getState().setModelId(bac.id);
                  toast.info(L(`Đã dùng ${bac.label} để đọc ảnh/tài liệu`, `Used ${bac.label} to read images/documents`));
                }
              }
              if (data.fellBack) {
                const requested = getChatModel(data.requested);
                const laGroq = data.effective === 'cuongmini-groq' || data.reason === 'groq_fallback';
                if (laGroq) {
                  // Model chính không phản hồi ⇒ lùi Groq (kém hơn). HIỆN RÕ "CuongMini Groq" + cảnh báo, không im lặng.
                  useChatModelStore.getState().setModelId('cuongmini-groq');
                  toast.warning(L(`${requested.label} không phản hồi — đã trả lời bằng CuongMini Groq (dự phòng, có thể kém hơn)`, `${requested.label} did not respond — answered with CuongMini Groq (fallback, may be weaker)`), { duration: 7000 });
                } else {
                  useChatModelStore.getState().setModelId(DEFAULT_CHAT_MODEL_ID);
                  toast.info(cauHaBac(data.reason, requested.label, L));
                }
              }
              continue;
            }
            if (data.type === 'reasoning') { if (data.step) appendAssistantReasoning(sessionId, data.step); continue; }
            if (data.type === 'buoc') { datBuocWeb((c) => [...c, { viec: String(data.viec ?? ''), chu: String(data.chu ?? '') }]); continue; }
            if (data.type === 'nguon') {
              if (Array.isArray(data.nguon)) {
                datNguonChoLuotCuoi(sessionId, (data.nguon as NguonWeb[]).map((n) => ({ ...n, tieuDe: String(n.tieuDe ?? '').normalize('NFC') })));
              }
              continue;
            }
            // Máy chủ đặt tiêu đề cho cuộc sau lượt đầu (chatTieuDe.ts) — áp sau khi đã chuyển sang mã phiên thật.
            if (data.type === 'title') { if (typeof data.title === 'string' && data.title.trim()) tieuDeMayChu = data.title.normalize('NFC'); continue; }
            if (data.type === 'figure_fix') {
              if (typeof data.index === 'number' && data.svg) {
                let n = 0;
                assistantContent = assistantContent.replace(/```svg\s*\n[\s\S]*?```/g, (khoi: string) => {
                  const doi = n === data.index;
                  n++;
                  return doi ? '```svg\n' + String(data.svg).trim() + '\n```' : khoi;
                });
                updateLastAssistantMessage(sessionId, assistantContent);
              }
              continue;
            }
            if (data.type === 'done') { useKhoLuotModel.getState().capNhat(data.luot); if (typeof data.messageId === 'number') resolvedMessageId = data.messageId; continue; }
            if (data.type === 'error') {
              const loi = typeof data.error === 'string' ? data.error : L('Không lấy được câu trả lời', 'Could not get an answer');
              if (!assistantContent.trim()) {
                assistantContent = L(`> ⚠️ **${loi}**\n>\n> Thử nhắn lại, hoặc hỏi ngắn hơn / tách nhỏ đề bài.`, `> ⚠️ **${loi}**\n>\n> Try sending it again, ask something shorter, or split the problem up.`);
                updateLastAssistantMessage(sessionId, assistantContent);
              }
              toast.error(loi);
              continue;
            }
            // Bước/kỹ năng không có `text` — chỉ khung chữ mới cộng vào câu trả lời.
            if (data.type && data.type !== 'chunk') continue;
            const chunk = data.text ?? data.content ?? '';
            // NFC cả chuỗi mỗi lần: dấu tổ hợp có thể tới ở mẩu SAU chữ gốc.
            if (chunk) { assistantContent = (assistantContent + chunk).normalize('NFC'); updateLastAssistantMessage(sessionId, assistantContent); }
          } catch { continue; } // khung SSE vỡ — không bao giờ in JSON thô ra màn hình
        }
      }

      if (resolvedMessageId) {
        useChatStore.setState((state) => {
          const msgs = state.messages[sessionId!];
          if (!msgs) return state;
          return { messages: { ...state.messages, [sessionId!]: msgs.map((m) => (m.id === assistantTempId ? { ...m, dbId: resolvedMessageId } : m)) } };
        });
      }

      // Phiên máy (local_) ⇒ chuyển sang phiên thật của máy chủ.
      if (resolvedSessionId && resolvedSessionId !== sessionId) {
        const localMessages = useChatStore.getState().messages[sessionId] || [];
        const cu = useChatStore.getState().sessions.find((s) => s.sessionId === sessionId);
        if (sessionId.startsWith('local_')) removeSession(sessionId);
        const existing = useChatStore.getState().messages[resolvedSessionId] || [];
        if (!useChatStore.getState().sessions.some((s) => s.sessionId === resolvedSessionId)) {
          addSession({ id: Date.now(), sessionId: resolvedSessionId, userId: useAuthStore.getState().user?.id, title: cu?.title && cu.title !== 'New chat' ? cu.title : tieuDe, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
        }
        setCurrentSessionId(resolvedSessionId);
        setMessages(resolvedSessionId, [...existing, ...localMessages]);
        // Dấu "phiên Code" đi theo mã phiên thật.
        const pcs = useCtcPrefs.getState().phienCode;
        if (pcs[sessionId]) {
          const { [sessionId]: dauCode, ...conLai } = pcs;
          useCtcPrefs.getState().set({ phienCode: { ...conLai, [resolvedSessionId]: dauCode } });
        }
        // Cuộc mới bắt đầu trong một dự án ⇒ xếp nó vào dự án đó ngay khi máy chủ cấp mã phiên.
        const duAn = duAnMoiRef.current;
        if (duAn) {
          setDuAnMoi(null);
          void aiApi.moveSessionToFolder(resolvedSessionId, duAn).then(() => {
            const tm = foldersRef.current.find((f) => f.id === duAn) ?? null;
            setSessions(useChatStore.getState().sessions.map((x) => (x.sessionId === resolvedSessionId ? { ...x, folderId: duAn, folder: tm } : x)));
            void loadFoldersRef.current();
          }).catch(() => toast.error(L('Không xếp được cuộc trò chuyện vào dự án', 'Could not add the chat to the project')));
        }
        useChatStore.setState((state) => {
          const { [sessionId!]: _bo, ...rest } = state.messages;
          return { messages: rest };
        });
      } else {
        doiTieuDeLocal();
        setSessions(useChatStore.getState().sessions.map((x) => (x.sessionId === sessionId ? { ...x, updatedAt: new Date().toISOString() } : x)));
      }

      if (tieuDeMayChu) {
        const sid = useChatStore.getState().currentSessionId;
        if (sid) setSessions(useChatStore.getState().sessions.map((x) => (x.sessionId === sid ? { ...x, title: tieuDeMayChu } : x)));
      }

      const ctx = getContextualPrompts(assistantContent);
      if (ctx.length > 0) setSuggestedPrompts(ctx);
      setRobotEmotion('idle');
      return assistantContent;
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return '';
      console.error('Chat error:', err);
      const staticResp = findStaticResponse(text);
      if (staticResp) {
        addMessage(sessionId, { id: tempId + 1, sessionId, role: 'assistant', content: staticResp.response, createdAt: new Date().toISOString() });
        setLimitedMode(true, 'AI unavailable - Using cached answers');
        toast.info(L('AI tạm thời không phản hồi — đang dùng câu trả lời có sẵn', 'The AI is not responding right now — using a saved answer'));
      } else {
        toast.error(L('Không kết nối được tới CuongMini. Thử lại sau giây lát.', 'Could not reach CuongMini. Try again in a moment.'));
        setRobotEmotion('sad');
        removePendingMessage(sessionId, tempId);
      }
      return '';
    } finally {
      abortRef.current = null;
      setStreaming(false);
      datBuocWeb([]);
    }
  }, [
    addMessage, addSession, appendAssistantReasoning, datNguonChoLuotCuoi, limitedMode, removePendingMessage,
    removeSession, setCurrentSessionId, setLimitedMode, setMessages, setRobotEmotion, setSessions, setStreaming,
    setSuggestedPrompts, updateLastAssistantMessage,
  ]);

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStreaming(false);
  }, [setStreaming]);

  /** Cắt hội thoại từ tin thứ `idx` (cả ở máy chủ) — dùng cho Sửa & Tạo lại. */
  const catTu = useCallback(async (sid: string, idx: number) => {
    const msgs = useChatStore.getState().messages[sid] || [];
    setMessages(sid, msgs.slice(0, idx));
    if (!chiOMay(sid)) {
      try { await api.post(`/ai/chat/sessions/${sid}/cat`, { tuChiSo: idx }); } catch { /* máy chủ lỗi: lượt mới vẫn gửi được */ }
    }
  }, [setMessages, chiOMay]);

  /** Hết lượt: gửi lại đúng câu đó bằng model còn hỏi được. */
  const dungTiep = (model: string) => {
    const c = biChan; if (!c) return; useChatModelStore.getState().setModelId(model);
    const ds = useChatStore.getState().messages[c.phien] || []; if (ds[ds.length - 1]?.role === 'user') setMessages(c.phien, ds.slice(0, -1));
    void sendMessage(c.text, false, c.attach, { model });
  };

  const suaTin = useCallback(async (idx: number, text: string) => {
    const sid = useChatStore.getState().currentSessionId;
    if (!sid || isStreaming) return;
    const goc = (useChatStore.getState().messages[sid] || [])[idx];
    await catTu(sid, idx);
    void sendMessage(text, false, goc?.images?.length ? { images: goc.images } : undefined);
  }, [catTu, isStreaming, sendMessage]);

  const taoLai = useCallback(async (idx: number) => {
    const sid = useChatStore.getState().currentSessionId;
    if (!sid || isStreaming) return;
    const msgs = useChatStore.getState().messages[sid] || [];
    let u = idx - 1;
    while (u >= 0 && msgs[u].role !== 'user') u--;
    if (u < 0) return;
    const goc = msgs[u];
    await catTu(sid, u);
    void sendMessage(goc.content, false, goc.images?.length ? { images: goc.images } : undefined);
  }, [catTu, isStreaming, sendMessage]);

  // ── Menu tiêu đề (đổi tên / ghim / xoá) ───────────────────────────
  const [titleMenu, setTitleMenu] = useState(false);
  const [titleEdit, setTitleEdit] = useState<string | null>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!titleMenu) return;
    const close = (e: MouseEvent) => { if (titleRef.current && !titleRef.current.contains(e.target as Node)) setTitleMenu(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [titleMenu]);

  const userInfo = isAuthenticated && user
    ? { name: user.displayName || user.username || L('Bạn', 'You'), avatarUrl: user.avatarUrl, isPro }
    : null;
  const tenTuyChinh = useCtcPrefs((st) => st.tenGoi);
  const tenGoi = tenTuyChinh || user?.displayName?.split(' ').slice(-1)[0] || user?.username;
  const empty = currentMessages.length === 0;
  const lastAiIdx = (() => { for (let i = currentMessages.length - 1; i >= 0; i--) if (currentMessages[i].role === 'assistant') return i; return -1; })();

  // ── Màn chào: chip chủ đề ⇒ mở danh sách gợi ý, bấm gợi ý ⇒ điền vào ô soạn (như claude.ai) ──
  const [chuDe, setChuDe] = useState<string | null>(null);
  const CHU_DE = useMemo(() => [
    { id: 'viet', label: L('Viết', 'Write'), icon: PenLine, goiY: [
      L('Viết email xin nghỉ học gửi thầy cô, lịch sự và ngắn gọn', 'Write a short, polite email asking my teacher for a day off'),
      L('Viết phần giới thiệu bản thân cho CV thực tập IT', 'Write the summary section of a CV for an IT internship'),
      L('Viết lại đoạn văn sau cho mạch lạc và tự nhiên hơn:\n\n', 'Rewrite this passage so it reads clearly and naturally:\n\n'),
      L('Soạn bài đăng LinkedIn chia sẻ dự án mình vừa làm xong', 'Draft a LinkedIn post about a project I just finished'),
    ] },
    { id: 'hoc', label: L('Học', 'Learn'), icon: GraduationCap, goiY: [
      L('Giải thích độ phức tạp Big-O bằng ví dụ đời thường', 'Explain Big-O complexity with everyday examples'),
      L('Lập kế hoạch ôn thi 7 ngày cho môn ', 'Make a 7-day revision plan for '),
      L('Tạo 10 câu trắc nghiệm ôn tập về SQL JOIN, kèm đáp án', 'Write 10 multiple-choice questions on SQL JOIN, with answers'),
      L('So sánh TCP và UDP thật dễ hiểu', 'Compare TCP and UDP in simple terms'),
    ] },
    { id: 'code', label: 'Code', icon: Code2, goiY: [
      L('Review đoạn code này và chỉ ra lỗi:\n\n', 'Review this code and point out the bugs:\n\n'),
      L('Viết API REST CRUD bằng Express + Prisma cho bảng Student', 'Write a CRUD REST API with Express + Prisma for a Student table'),
      L('Giải thích khi nào useEffect chạy trong React', 'Explain when useEffect runs in React'),
      L('Viết câu SQL lấy top 3 sinh viên điểm cao nhất mỗi lớp', 'Write a SQL query for the top 3 students in each class'),
    ] },
    { id: 'song', label: L('Đời sống', 'Life'), icon: Coffee, goiY: [
      L('Gợi ý thực đơn 3 ngày cho sinh viên, tiết kiệm mà đủ chất', 'Suggest a cheap, balanced 3-day meal plan for a student'),
      L('Lên lịch học và làm thêm hợp lý cho một tuần', 'Plan a week that balances studying and a part-time job'),
      L('Cách chuẩn bị cho buổi phỏng vấn thực tập đầu tiên', 'How to prepare for my first internship interview'),
      L('Gợi ý quà sinh nhật dưới 300 nghìn', 'Birthday gift ideas under 300,000 VND'),
    ] },
    { id: 'cuong', label: L('Về CuongHoang', 'About CuongHoang'), icon: UserRound, goiY: suggestedPrompts.slice(0, 4).map((x) => x.prompt) },
  // eslint-disable-next-line react-hooks/exhaustive-deps -- L giữ nguyên danh tính nên phải kèm locale
  ], [suggestedPrompts, locale]);
  const chuDeMo = CHU_DE.find((c) => c.id === chuDe);

  // Chọn dự án cho cuộc mới (dưới ô soạn ở màn chào)
  const [duAnMenu, setDuAnMenu] = useState(false);
  const duAnRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!duAnMenu) return;
    const close = (e: MouseEvent) => { if (duAnRef.current && !duAnRef.current.contains(e.target as Node)) setDuAnMenu(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [duAnMenu]);
  const duAnDangChon = folders.find((f) => f.id === duAnMoi);
  const chonDuAn = isAuthenticated ? (
    <div ref={duAnRef} style={{ position: 'relative' }}>
      <button type="button" className="ctc-below-btn" onClick={() => setDuAnMenu((v) => !v)} data-on={!!duAnDangChon} aria-haspopup="menu" aria-expanded={duAnMenu}>
        <FolderKanban size={15} />
        <span>{duAnDangChon ? duAnDangChon.ten : L('Dự án', 'Projects')}</span>
        <ChevronDown size={13} />
      </button>
      {duAnMenu && (
        <div className="ctc-menu" style={{ left: 0, top: 'calc(100% + 6px)', minWidth: 230 }} role="menu">
          <div className="ctc-menu-label">{L('Bắt đầu trong dự án', 'Start in a project')}</div>
          <button type="button" className="ctc-menu-item" onClick={() => { setDuAnMoi(null); setDuAnMenu(false); }}>
            {L('Không thuộc dự án ', 'No project ')}{!duAnMoi && <Check size={14} style={{ marginLeft: 'auto' }} />}
          </button>
          {folders.map((f) => (
            <button key={f.id} type="button" className="ctc-menu-item" onClick={() => { setDuAnMoi(f.id); setDuAnMenu(false); }}>
              <FolderKanban size={14} style={f.mau ? { color: f.mau } : undefined} /> {f.ten}
              {duAnMoi === f.id && <Check size={14} style={{ marginLeft: 'auto' }} />}
            </button>
          ))}
          <div className="ctc-menu-sep" />
          <button type="button" className="ctc-menu-item" onClick={() => { setDuAnMenu(false); setView('projects'); }}>
            <FolderKanban size={14} />{L(' Quản lý dự án…', ' Manage projects…')}
          </button>
        </div>
      )}
    </div>
  ) : null;

  /** "Dùng thử" một kỹ năng ở Tùy chỉnh ⇒ cuộc mới, chọn sẵn kỹ năng, điền câu mẫu. */
  const dungThuKyNang = (id: string, viDu: string) => {
    if (id === 'goi-thoai') { setCallOpen(true); return; }
    phienMoi();
    setKyNangEp(ID_KY_NANG_MAY_CHU.has(id) ? id : null);
    if (viDu) requestAnimationFrame(() => composerRef.current?.setText(viDu));
  };

  const phienCodeHienTai = currentSessionId ? phienCode[currentSessionId] : undefined;
  const laCode = view === 'code' || (view === 'chat' && !!phienCodeHienTai);

  const composer = (
    <CtcComposer
      ref={composerRef}
      onSend={(t, a) => { setChuDe(null); void sendMessage(t, false, a); }}
      onStop={stopStreaming}
      onVoice={() => setCallOpen(true)}
      isStreaming={isStreaming}
      isPro={isPro}
      autoFocus
      menuPlacement={empty || view === 'code' ? 'down' : 'up'}
      skill={!laCode && kyNangEp ? { id: kyNangEp, ten: KY_NANG.find((k) => k.id === kyNangEp)?.ten ?? kyNangEp } : null}
      skills={laCode ? [] : KY_NANG.filter((k) => k.loai === 'ky-nang' && kyNangBat.includes(k.id)).map((k) => ({ id: k.id, ten: k.ten }))}
      onPickSkill={setKyNangEp}
      belowLeft={laCode ? (
        <span style={{ display: 'inline-flex', gap: 2, minWidth: 0 }}>
          <RepoPicker
            kho={view === 'code' ? codeKho : phienCodeHienTai?.kho ?? null}
            onChange={(k) => {
              if (view === 'code' || !currentSessionId) { setCodeKho(k); return; }
              const pc = useCtcPrefs.getState().phienCode;
              useCtcPrefs.getState().set({ phienCode: { ...pc, [currentSessionId]: { ...(pc[currentSessionId] ?? { doKy: 'vua' }), kho: k } } });
            }}
            signedIn={isAuthenticated}
            placement={view === 'code' ? 'down' : 'up'}
          />
          <EffortPicker
            value={view === 'code' ? codeDoKy : phienCodeHienTai?.doKy ?? 'vua'}
            onChange={(d) => {
              if (view === 'code' || !currentSessionId) { setCodeDoKy(d); return; }
              const pc = useCtcPrefs.getState().phienCode;
              useCtcPrefs.getState().set({ phienCode: { ...pc, [currentSessionId]: { ...(pc[currentSessionId] ?? { kho: null }), doKy: d } } });
            }}
            placement={view === 'code' ? 'down' : 'up'}
          />
        </span>
      ) : empty ? chonDuAn : <span className="ctc-disclaimer">{L('CuongMini có thể nhầm. Hãy kiểm tra lại thông tin quan trọng.', 'CuongMini can make mistakes. Double-check important information.')}</span>}
      placeholder={view === 'code' ? L('Mô tả việc cần làm với mã của bạn…', 'Describe what you need done with your code…') : empty ? L('Hôm nay mình giúp gì được cho bạn?', 'How can I help you today?') : L('Trả lời CuongMini…', 'Reply to CuongMini…')}
    />
  );

  if (!mounted) {
    return <div className="ctc" aria-busy="true" />;
  }

  const duAnId = view.startsWith('project:') ? view.slice('project:'.length) : null;
  const trangPhu = view !== 'chat';

  return (
    <div className="ctc" style={keyboardInset > 0 ? { height: `calc(100dvh - ${keyboardInset}px)` } : undefined}>
      <CtcSidebar
        open={sideOpen}
        view={view}
        mode={cheDo}
        onMode={(m) => { setCheDo(m); if (m === 'code') { phienMoi(); setView('code'); } else phienMoi(); }}
        codeSessions={Object.fromEntries(Object.entries(phienCode).map(([k, v]) => [k, { coKho: !!v.kho }]))}
        sessions={sessions as SessionRow[]}
        currentId={currentSessionId}
        folders={folders}
        onMoveToFolder={(s, f) => void chuyenVaoThuMuc(s, f)}
        onClose={() => doiThanhBen(false)}
        onNew={() => phienMoi()}
        onSearch={() => { setSearchOpen(true); dongNeuHep(); }}
        onView={(v) => { if (v === 'code') { phienMoi(); setCheDo('code'); } setView(v); dongNeuHep(); }}
        onSelect={(id) => void chonPhien(id)}
        onRename={(id, t) => void doiTen(id, t)}
        onDelete={(id) => void xoaPhien(id)}
        onPin={(id, p) => void ghimPhien(id, p)}
        chiOMay={chiOMay}
        user={userInfo}
      />
      {sideOpen && <div className="ctc-scrim" onClick={() => setSideOpen(false)} aria-hidden />}

      <main className="ctc-main">
        <header className="ctc-top">
          {!sideOpen && (
            <>
              <button type="button" className="ctc-icon-btn" onClick={() => doiThanhBen(true)} aria-label={L('Mở thanh bên', 'Open sidebar')} title={L('Mở thanh bên', 'Open sidebar')} data-testid="ctc-open-side">
                <PanelLeftOpen size={18} />
              </button>
              <button type="button" className="ctc-icon-btn" onClick={() => phienMoi()} aria-label={L('Cuộc trò chuyện mới', 'New chat')} title={L('Cuộc trò chuyện mới', 'New chat')}>
                <SquarePen size={17} />
              </button>
            </>
          )}

          {!trangPhu && !empty && currentSession && (
            <div ref={titleRef} style={{ position: 'relative', minWidth: 0 }}>
              {titleEdit !== null ? (
                <input
                  autoFocus
                  className="ctc-row-edit"
                  style={{ minWidth: 240 }}
                  value={titleEdit}
                  maxLength={255}
                  onChange={(e) => setTitleEdit(e.target.value)}
                  onFocus={(e) => e.currentTarget.select()}
                  onKeyDown={(e) => {
                    if (e.nativeEvent.isComposing) return;
                    if (e.key === 'Enter') { const t = titleEdit.trim(); setTitleEdit(null); if (t) void doiTen(currentSession.sessionId, t); }
                    if (e.key === 'Escape') setTitleEdit(null);
                  }}
                  onBlur={() => { const t = (titleEdit ?? '').trim(); setTitleEdit(null); if (t && t !== currentSession.title) void doiTen(currentSession.sessionId, t); }}
                  aria-label={L('Tên cuộc trò chuyện', 'Chat name')}
                />
              ) : (
                <div className="ctc-title-wrap">
                  {currentSession.folder?.ten && <span className="ctc-title-proj">{currentSession.folder.ten} /</span>}
                  <button type="button" className="ctc-title-btn" onClick={() => setTitleEdit(currentSession.title || '')} title={L('Bấm để đổi tên', 'Click to rename')}>
                    <span>{currentSession.title || L('Cuộc trò chuyện mới', 'New chat')}</span>
                  </button>
                  <button type="button" className="ctc-icon-btn" data-sm onClick={() => setTitleMenu((v) => !v)} aria-label={L('Tuỳ chọn cuộc trò chuyện', 'Chat options')} title={L('Tuỳ chọn', 'Options')}>
                    <ChevronDown size={14} />
                  </button>
                </div>
              )}
              {titleMenu && (
                <div className="ctc-menu" style={{ left: 0, top: 'calc(100% + 4px)' }} role="menu">
                  <button type="button" className="ctc-menu-item" disabled={chiOMay(currentSession.sessionId)} onClick={() => { setTitleMenu(false); void ghimPhien(currentSession.sessionId, !currentSession.pinned); }}>
                    <Pin size={15} /> {currentSession.pinned ? L('Bỏ ghim', 'Unpin') : 'Ghim'}
                  </button>
                  <button type="button" className="ctc-menu-item" onClick={() => { setTitleMenu(false); setTitleEdit(currentSession.title || ''); }}>
                    <Pencil size={15} />{L(' Đổi tên', ' Rename')}
                  </button>
                  <div className="ctc-menu-sep" />
                  <button
                    type="button"
                    className="ctc-menu-item"
                    data-danger
                    onClick={() => {
                      setTitleMenu(false);
                      if (window.confirm(L(`Xoá "${currentSession.title || 'cuộc trò chuyện này'}"? Không khôi phục được.`, `Delete "${currentSession.title || 'this chat'}"? This cannot be undone.`))) void xoaPhien(currentSession.sessionId);
                    }}
                  >
                    <Trash2 size={15} />{L(' Xoá', ' Delete')}
                  </button>
                </div>
              )}
            </div>
          )}

          {!trangPhu && phienCodeHienTai && (
            <span className="ctc-badge" title={L('Phiên CuongMini Code', 'CuongMini Code session')}>Code{phienCodeHienTai.kho ? ` · ${phienCodeHienTai.kho.ten}` : ''}</span>
          )}
          <span className="ctc-top-spacer" />
          {limitedMode && (
            <button type="button" className="ctc-badge" style={{ border: 0, cursor: 'pointer' }} onClick={() => setLimitedMode(false, '')} title={L('Thử lại AI', 'Retry the AI')}>
              {L('Chế độ tiết kiệm · thử lại', 'Saver mode · retry')}
            </button>
          )}
          <QuotaIndicator />
        </header>

        {view === 'recents' ? (
          <div className="ctc-scroll"><RecentsView sessions={sessions as SessionRow[]} onOpen={(id) => void chonPhien(id)} onNew={() => phienMoi()} onDeleteMany={xoaNhieu} onCleanEmpty={xoaCuocTrong} signedIn={isAuthenticated} /></div>
        ) : view === 'projects' ? (
          <div className="ctc-scroll"><ProjectsView folders={folders} signedIn={isAuthenticated} onOpen={(id) => setView(`project:${id}`)} onCreate={(t) => void taoThuMuc(t)} /></div>
        ) : duAnId ? (
          <div className="ctc-scroll">
            <ProjectView
              folder={folders.find((f) => f.id === duAnId)}
              sessions={sessions as SessionRow[]}
              onBack={() => setView('projects')}
              onOpen={(id) => void chonPhien(id)}
              onStart={() => phienMoi(duAnId)}
              onDelete={() => void xoaThuMuc(duAnId)}
            />
          </div>
        ) : view === 'artifacts' ? (
          <div className="ctc-scroll"><ArtifactsView messages={messages} sessions={sessions as SessionRow[]} onOpenChat={(id) => void chonPhien(id)} /></div>
        ) : view === 'scheduled' ? (
          <div className="ctc-scroll"><ScheduledView signedIn={isAuthenticated} onOpenChat={(id) => void chonPhien(id)} /></div>
        ) : view === 'code' ? (
          <CodeHome composer={composer} kho={codeKho} onKho={setCodeKho} signedIn={isAuthenticated} />
        ) : view === 'customize' ? (
          <div className="ctc-scroll"><CustomizeView isPro={isPro} onTry={dungThuKyNang} onOpenCode={() => { phienMoi(); setCheDo('code'); setView('code'); }} /></div>
        ) : empty ? (
          <div className="ctc-home">
            <div className="ctc-home-hello">
              {!coConChoi && <CuongMiniRobot size={72} className="ctc-home-panda" title="CuongMini" />}
              <h1>{loiChao(L, tenGoi)}</h1>
            </div>
            <div className="ctc-dock-inner">{composer}</div>
            <div className="ctc-suggest">
              {CHU_DE.filter((c) => c.goiY.length > 0).map((c) => (
                <button key={c.id} type="button" data-on={chuDe === c.id} onClick={() => setChuDe((v) => (v === c.id ? null : c.id))}>
                  <c.icon size={15} /> {c.label}
                </button>
              ))}
            </div>
            {chuDeMo && (
              <div className="ctc-suggest-list" role="list">
                <div className="ctc-suggest-head">
                  <chuDeMo.icon size={15} /> <span>{chuDeMo.label}</span>
                  <button type="button" className="ctc-icon-btn" data-sm aria-label={L('Đóng gợi ý', 'Close suggestions')} onClick={() => setChuDe(null)}><X size={14} /></button>
                </div>
                {chuDeMo.goiY.map((g) => (
                  <button key={g} type="button" role="listitem" onClick={() => { composerRef.current?.setText(g); setChuDe(null); }}>
                    {g.trim()}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="ctc-scroll" ref={scrollRef} onScroll={onScroll}>
              <div className="ctc-col" ref={colRef} data-testid="ctc-messages">
                {currentMessages.map((m, i) => (m.role === 'user' ? (
                  <CtcUserMessage key={`${m.id}-${i}`} msg={m} locked={isStreaming} onEdit={(t) => void suaTin(i, t)} />
                ) : (
                  <CtcAssistantMessage
                    key={`${m.id}-${i}`}
                    msg={m}
                    streaming={isStreaming && i === currentMessages.length - 1}
                    isLast={i === lastAiIdx}
                    locked={isStreaming}
                    steps={isStreaming && i === currentMessages.length - 1 ? buocWeb : undefined}
                    onRegenerate={() => void taoLai(i)}
                  />
                )))}
                {biChan && biChan.phien === currentSessionId && !isStreaming && <HetLuot loi={biChan.loi} coTep={!!(biChan.attach?.images?.length || biChan.attach?.documents?.length)} onDungTiep={dungTiep} />}
                {!isStreaming && !boQuaCatMach && soKyTu >= NGUONG_HOI && currentSessionId && (
                  <div className="ctc-notice" data-tone="warn">
                    <span style={{ flex: 1 }}>{L('Cuộc này đã dài — mỗi câu hỏi đang gửi lại ~', 'This chat is long: every question resends ~')}{Math.round(soKyTu / 1000)}{L('k ký tự. Bắt đầu mạch mới để trả lời nhanh và gọn hơn.', 'k characters. Start a fresh thread for faster, tighter answers.')}</span>
                    <button type="button" className="ctc-btn" onClick={() => { setContextReset(currentSessionId); toast.success(L('Đã bắt đầu mạch mới', 'Started a fresh thread')); }}>{L('Mạch mới', 'Fresh thread')}</button>
                    <button type="button" className="ctc-icon-btn" data-sm aria-label={L('Để sau', 'Later')} onClick={() => setBoQuaCatMach(true)}><X size={14} /></button>
                  </div>
                )}
              </div>
            </div>
            <div className="ctc-dock">
              <div className="ctc-dock-inner">
                {!nearBottom && (
                  <button type="button" className="ctc-to-bottom" onClick={() => { setNearBottom(true); toBottom(); }} aria-label={L('Cuộn xuống cuối', 'Scroll to bottom')}>
                    <ArrowDown size={16} />
                  </button>
                )}
                {composer}
              </div>
            </div>
          </>
        )}
      </main>

      {searchOpen && (
        <SearchDialog
          sessions={sessions as SessionRow[]}
          messages={messages}
          onClose={() => setSearchOpen(false)}
          onOpen={(id) => void chonPhien(id)}
          onNew={() => phienMoi()}
        />
      )}

      <AnimatePresence>
        {callOpen && (
          <VoiceCallOverlay
            open={callOpen}
            onClose={() => setCallOpen(false)}
            skin="studio"
            brand={<><CuongMiniPanda size={26} /><CuongMiniWordmark size={18} /></>}
            renderMascot={({ dangNghi, dangNoi }) => <CuongMiniRobot size={132} mood={dangNghi ? 'nghi' : dangNoi ? 'noi' : 'nghe'} title="CuongMini" />}
            onAsk={(text) => sendMessage(text, false, undefined, { voice: true })}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
