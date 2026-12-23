'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2, Copy, CheckCheck, User, Send, Search, SquarePen, History, ImageIcon, GraduationCap, Maximize2, Minimize2, MessageSquare, Paperclip, FileText, MapPin, EyeOff } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { usePro } from '@/hooks/usePro';
import {
  FILE_ACCEPT, MAX_DOCS, MAX_DOC_BYTES, MAX_IMAGES, compressImage, docMediaType, readAsDataURL,
  buildProjectDoc, filesFromDrop, filesFromZip,
} from './claude/attachments';
import { useChatStore, getContextualPrompts } from '@/store/chatStore';
import { useAuthStore } from '@/store/authStore';
import { useSession } from 'next-auth/react';
import { api, aiApi } from '@/lib/api';
import { findStaticResponse } from '@/lib/ai-static-responses';
import { useChatModelStore, DEFAULT_CHAT_MODEL_ID, getChatModel } from '@/lib/aiChatModels';
import ModelPicker from './ModelPicker';
import ChatMarkdown from './ChatMarkdown';
import GiaSuTrongRobot from './GiaSuTrongRobot';
import { useGiaSuBaiStore } from '@/store/giaSuBaiStore';
import { useHoiCuongMiniStore } from '@/store/hoiCuongMiniStore';
import { layNguCanhHienTai, useNguCanhTrangStore } from '@/store/nguCanhTrangStore';
import { goiYNhanh, laTrangPanelBen, nhanChip, type NguCanhTrang } from '@/lib/nguCanhTrang';
import { xoaDoanChon } from '@/lib/nguCanhTrangDom';
import { toast } from 'sonner';
import type { ChatMessage, ChatSession } from '@/types';
import { useTranslation } from '@/hooks/useTranslation';

const INITIAL_PROMPTS = [
  { id: '1', label: 'About', icon: '1', prompt: 'Tell me about CuongHoang' },
  { id: '2', label: 'Skills', icon: '2', prompt: 'What skills does CuongHoang have?' },
  { id: '3', label: 'Projects', icon: '3', prompt: 'What projects has CuongHoang built?' },
  { id: '4', label: 'Blog', icon: '4', prompt: 'Show me recent blog posts' },
];

// ── Mech typing indicator ─────────────────────────────────────────
const LOADING_MESSAGES = [
  'Đang tìm kiếm thông tin...',
  'Đang phân tích câu hỏi...',
  'Đang truy xuất tài liệu...',
  'Đang suy nghĩ...',
  'Đang chuẩn bị câu trả lời...',
];
const LOADING_MESSAGES_EN = ['Looking things up...', 'Analysing the question...', 'Retrieving documents...', 'Thinking...', 'Preparing the answer...'];

function MechTypingIndicator() {
  const [msgIdx, setMsgIdx] = useState(0);
  const loadingMessages = useTranslation().locale === 'en' ? LOADING_MESSAGES_EN : LOADING_MESSAGES;

  useEffect(() => {
    // Rotate friendly loading messages every 4s
    // so user sees context even when AI providers are slow/failing
    const t = setInterval(() => {
      setMsgIdx((i) => (i + 1) % LOADING_MESSAGES.length);
    }, 4000);
    return () => clearInterval(t);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="flex gap-2"
    >
      <div className="w-8 h-8 rounded-xl bg-[#0d1117] border border-[#22d3ee]/20 flex items-center justify-center overflow-hidden flex-shrink-0">
        <div className="flex flex-col items-center gap-0.5">
          <div className="flex gap-1.5">
            <div className="w-1 h-1 rounded-full bg-[#22d3ee] mech-pulse-dot" />
            <div className="w-1 h-1 rounded-full bg-[#22d3ee] mech-pulse-dot" style={{ animationDelay: '0.25s' }} />
          </div>
          <div className="w-2 h-px bg-[#22d3ee]/30" />
        </div>
      </div>
      <div className="px-3 py-2 rounded-xl rounded-tl-sm bg-[#0d1117]/80 border border-[#22d3ee]/15 data-card-glow-cyan flex items-center gap-2">
        <Search className="w-3 h-3 text-[#22d3ee] animate-pulse" />
        <AnimatePresence mode="wait">
          <motion.span
            key={msgIdx}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.25 }}
            className="text-[11px] text-[#94a3b8] font-mono whitespace-nowrap"
          >
            {loadingMessages[msgIdx % loadingMessages.length]}
          </motion.span>
        </AnimatePresence>
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: i === 1 ? '#22d3ee' : i === 0 ? '#8b5cf6' : '#22d3ee' }}
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ── Data card bubble ─────────────────────────────────────────────
function ChatBubble({ msg, isLastAssistant, isStreaming }: {
  msg: ChatMessage;
  isLastAssistant: boolean;
  isStreaming: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const isUser = msg.role === 'user';

  const handleCopy = async () => {
    await navigator.clipboard.writeText(msg.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3 }}
      data-tin-hoi={isUser ? '' : undefined}
      className={`flex gap-2 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      {/* Avatar */}
      <div className={`flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center ${
        isUser
          ? 'bg-gradient-to-br from-[#ef4444]/80 to-[#dc2626] shadow-[0_0_8px_rgba(239,68,68,0.25)]'
          : 'bg-[#0d1117] border border-[#22d3ee]/20 shadow-[0_0_8px_rgba(34,211,238,0.1)]'
      }`}>
        {isUser ? (
          <User className="w-3.5 h-3.5 text-white" />
        ) : (
          <div className="flex flex-col items-center gap-0.5">
            <div className="flex gap-1.5">
              <div className="w-1 h-1 rounded-full bg-[#22d3ee] led-eye" />
              <div className="w-1 h-1 rounded-full bg-[#22d3ee] led-eye" style={{ animationDelay: '0.4s' }} />
            </div>
            <div className="w-2 h-px bg-[#22d3ee]/40 rounded-full" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className={`flex-1 max-w-[85%] ${isUser ? 'text-right' : ''}`}>
        {/* Terminal path */}
        {!isUser && (
          <div className="flex items-center gap-1 mb-0.5 px-1">
            <span className="text-[9px] font-mono text-[#22d3ee]/50">cuongmini@cuongmini-os:~/inference$</span>
          </div>
        )}

        <div className={`inline-block px-3 py-2 rounded-xl text-xs leading-relaxed font-mono ${
          isUser
            ? 'bg-gradient-to-r from-[#ef4444]/20 to-[#dc2626]/15 text-[#fca5a5] rounded-tr-sm data-card-glow-red border border-[#ef4444]/20'
            : 'bg-[#0d1117]/80 border border-[#22d3ee]/15 text-[#e2e8f0] rounded-tl-sm data-card-glow-cyan'
        }`}>
          {!isUser ? (
            <div className="markdown-content text-xs overflow-hidden">
              <ChatMarkdown content={msg.content} renderMath={!(isLastAssistant && isStreaming)} />
            </div>
          ) : (
            <span className="whitespace-pre-wrap">{msg.content}</span>
          )}
          {/* Cursor */}
          {isLastAssistant && isStreaming && (
            <motion.span
              key="cursor"
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="inline-block w-1.5 h-3 ml-1 bg-[#22d3ee] rounded align-middle"
            />
          )}
        </div>

        {/* Copy + time */}
        {!isUser && (
          <div className="flex items-center gap-1 mt-0.5 px-1">
            <button onClick={handleCopy} aria-label="Copy" className="p-0.5 rounded text-[#64748b] hover:text-[#22d3ee] transition-colors">
              {copied ? <CheckCheck className="w-2.5 h-2.5 text-green-400" /> : <Copy className="w-2.5 h-2.5" />}
            </button>
            <span className="text-[10px] text-[#64748b] font-mono">
              {new Date(msg.createdAt).toLocaleTimeString('vi', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

interface ChatModalProps {
  onClose: () => void;
}

/** Máy chủ trả lỗi có câu giải thích (không phải mất mạng) — hiện nguyên câu, không thay bằng câu trả lời tĩnh. */
class LoiMayChuChat extends Error {}

/*
 * Trang mở CuongMini thành PANEL BÊN PHẢI (≥1024px) thay vì khung nổi + nền mờ (21/12/2026).
 * Người học cần vừa xem bước mô phỏng / slide / dòng code vừa hỏi — khung nổi che nội dung và làm mờ cả trang.
 * Trước chỉ có /algorithms; nay MỌI trang học (`laTrangPanelBen` trong lib/nguCanhTrang.ts — mô phỏng, thuật toán,
 * bài học, roadmap, Code Lab, Academy, ôn đề, ngoại ngữ, bài viết). Panel ghi bề rộng vào biến CSS `--cm-ben` + lớp
 * `cm-ben-mo` trên <html>; `.app-main` tự chừa lề phải bằng biến đó (globals.css) nên trang không bị che.
 */

export default function ChatModal({ onClose }: ChatModalProps) {
  const { isAuthenticated: isBackendAuth } = useAuthStore();
  const { status } = useSession();
  /* Chữ giao diện VI/EN (07/12/2026 — trước đây cứng tiếng Việt cả ở giao diện EN). Câu trả lời của AI không đi qua đây. */
  const laEn = useTranslation().locale === 'en';
  const L = (vi: string, en: string) => (laEn ? en : vi);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  const isAuthenticated = mounted && (isBackendAuth || status === 'authenticated');

  const getToken = () => {
    if (typeof document === 'undefined') return '';
    const match = document.cookie.match(/(?:^|;)\s*backend_token=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : '';
  };

  const {
    currentSessionId, messages, isStreaming,
    setCurrentSessionId, addMessage, updateLastAssistantMessage,
    removePendingMessage, setMessages, setStreaming, setRobotEmotion,
    setSuggestedPrompts, addSession, sessions,
  } = useChatStore();

  const [input, setInput] = useState('');

  /* ── Gia sư bài học ──
     `bai` do chính `CourseTutor` ghi vào khi nó được gắn (xem `giaSuBaiStore`),
     nên robot tự biết trang nào là trang học mà không cần trang đó cắm gì. */
  const baiDangHoc = useGiaSuBaiStore((st) => st.bai);
  /* Đang ở trang học thì MẶC ĐỊNH mở thẳng chế độ gia sư — đó là lý do người
     dùng bấm vào robot lúc đang học. Rời trang thì `baiDangHoc` thành null và
     nhánh dưới tự rơi về trợ lý chung, không cần dọn cờ này. */
  const [muonChung, datMuonChung] = useState(false);
  /* "Hỏi phần này" / "Hỏi slide này" / phím tắt khi khung đang mở ở trợ lý chung ⇒ về lại gia sư bài. */
  const moYeuCau = useGiaSuBaiStore((st) => st.moYeuCau);
  useEffect(() => { if (moYeuCau) datMuonChung(false); }, [moYeuCau]);
  const cheDoGiaSu = !!baiDangHoc && !muonChung;
  /* Phóng to. Bài giảng có bảng, sơ đồ và công thức — 390px là chỗ người dùng
     phải cuộn ngang để đọc, đúng chữ "thô" trong lời than. */
  const [rong, datRong] = useState(false);
  /* Panel bên phải (xem TRANG_PANEL_BEN). Chỉ khi màn đủ rộng; hẹp hơn thì vẫn khung nổi như cũ. */
  const pathname = usePathname();
  const [benPhai, datBenPhai] = useState(false);
  useEffect(() => {
    if (!laTrangPanelBen(pathname ?? '') || typeof window === 'undefined' || !window.matchMedia) { datBenPhai(false); return; }
    const mq = window.matchMedia('(min-width: 1024px)');
    const doi = () => datBenPhai(mq.matches);
    doi();
    mq.addEventListener?.('change', doi);
    return () => mq.removeEventListener?.('change', doi);
  }, [pathname]);
  useEffect(() => {
    if (!benPhai) return;
    const root = document.documentElement;
    root.style.setProperty('--cm-ben', rong ? '520px' : '380px');
    root.classList.add('cm-ben-mo');
    return () => { root.style.removeProperty('--cm-ben'); root.classList.remove('cm-ben-mo'); };
  }, [benPhai, rong]);
  const [showPrompts, setShowPrompts] = useState(true);
  /*
   * ── NGỮ CẢNH TRANG (21/12/2026, CUONGMINITRANG2112) ──
   * `ncXem` chỉ để vẽ chip "📍 Đang xem: …" + gợi ý nhanh; lúc Gửi luôn đọc lại bản MỚI NHẤT (`layNguCanhHienTai`).
   * `tatNguCanh`: người dùng bấm chip để KHÔNG gửi ngữ cảnh cho câu sắp gửi — tự bật lại sau câu đó.
   */
  const phienBanNguCanh = useNguCanhTrangStore((st) => st.phienBan);
  const [ncXem, datNcXem] = useState<NguCanhTrang | null>(null);
  const [tatNguCanh, datTatNguCanh] = useState(false);
  const lamMoiNguCanh = useCallback(() => {
    try { datNcXem(layNguCanhHienTai(pathname ?? '/', laEn)); } catch { datNcXem(null); }
  }, [pathname, laEn]);
  useEffect(() => {
    // Đợi một nhịp: trang vừa đổi bước/đường dẫn thì DOM chưa vẽ xong.
    const t = setTimeout(lamMoiNguCanh, 120);
    return () => clearTimeout(t);
  }, [lamMoiNguCanh, phienBanNguCanh]);
  /* ── Lịch sử phiên ──
     Trước bản này khung nổi không có đường nào mở lại cuộc cũ; muốn xem là
     phải sang trang /chat, tức là rời trang đang đọc — đúng việc mà khung nổi
     sinh ra để khỏi phải làm. */
  const [moSu, setMoSu] = useState(false);
  const [su, setSu] = useState<Array<{ id: string; ten: string; so: number }>>([]);
  const [dangNapSu, setDangNapSu] = useState(false);
  /* ── Ảnh dán vào ──
     `images` là data URL, đúng thứ `/api/v1/ai/chat` nhận. Chỉ bậc Pro/Max
     dùng được; chưa Pro thì máy chủ bỏ qua và hạ bậc, và khung báo lại. */
  const [anh, setAnh] = useState<string[]>([]);
  /* ── Tài liệu + folder/.zip ── cùng luật với ô /chat (CtcComposer): folder hay
     .zip được gói thành MỘT tài liệu markdown (lọc file code/text, trần 55KB). */
  const [taiLieu, setTaiLieu] = useState<Array<{ ten: string; dataUrl: string }>>([]);
  const [dangGoi, setDangGoi] = useState(false);
  const [keoTha, setKeoTha] = useState(false);
  const tepRef = useRef<HTMLInputElement>(null);
  const { isPro } = usePro();
  const router = useRouter();
  const [focused, setFocused] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  // Stop-generation: abort the in-flight stream, keep the partial reply.
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  /* "Hỏi CuongMini" từ trang khác (Từ điển lệnh…, 30/11/2026): câu hỏi ĐIỀN SẴN vào ô nhập ở chế độ trợ lý chung —
     người dùng tự bấm gửi. Chạy lúc khung vừa mở (kho có câu chờ) và mỗi lần hỏi thêm khi khung đang mở. */
  const lanHoiNgoai = useHoiCuongMiniStore((st) => st.yeuCau);
  useEffect(() => {
    const cau = useHoiCuongMiniStore.getState().layCauCho();
    if (!cau) return;
    datMuonChung(true);
    setShowPrompts(false);
    setInput(cau);
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (el) { el.focus(); el.setSelectionRange(cau.length, cau.length); }
    });
  }, [lanHoiNgoai]);

  const modalMessages = messages['__modal__'] || [];

  const moLichSu = async () => {
    const mo = !moSu;
    setMoSu(mo);
    if (!mo || su.length > 0) return;
    setDangNapSu(true);
    try {
      const res = await aiApi.getSessions();
      const ds = (res.data?.data ?? []) as Array<{ id: string; title?: string | null; _count?: { messages?: number } }>;
      setSu(ds.slice(0, 30).map((x) => ({
        id: x.id,
        ten: (x.title ?? '').trim() || L('Cuộc chưa đặt tên', 'Untitled conversation'),
        so: x._count?.messages ?? 0,
      })));
    } catch {
      toast.error(L('Không tải được lịch sử.', 'Could not load your history.'));
    } finally {
      setDangNapSu(false);
    }
  };

  const chonPhien = async (id: string) => {
    setMoSu(false);
    setDangNapSu(true);
    try {
      const res = await aiApi.getChatHistory(id);
      const ds = (res.data?.data ?? []) as Array<{ id?: string | number; role?: string; content?: string }>;
      setMessages('__modal__', ds
        .filter((m) => (m.content ?? '').trim() !== '')
        .map((m, i) => ({
          id: String(m.id ?? `cu-${i}`),
          role: m.role === 'user' ? 'user' : 'assistant',
          content: m.content ?? '',
finished: true,
        })) as never);
      /* Gán phiên đang mở, nếu không thì người dùng thấy lịch sử nhưng câu trả
         lời lại rơi vào một cuộc khác, và lần sau mở lại vẫn không thấy gì. */
      setCurrentSessionId(id);
      setShowPrompts(false);
    } catch {
      toast.error(L('Không mở được cuộc này.', 'Could not open this conversation.'));
    } finally {
      setDangNapSu(false);
    }
  };

  /* Dán ảnh bằng Ctrl/Cmd+V ngay trong ô nhập — cách nhanh nhất: chụp màn hình
     xong dán luôn, không qua bước lưu file. */
  // Tài liệu cần Pro + model đọc được file; đang ở bậc mặc định thì tự lên Pro 2 và nói ra.
  const baoDamDocFile = (): boolean => {
    if (!isPro) {
      toast.info(L('Gửi ảnh và tài liệu cần tài khoản Pro', 'Sending images and documents needs a Pro account'), { action: { label: L('Nâng cấp', 'Upgrade'), onClick: () => router.push('/pro') } });
      return false;
    }
    const st = useChatModelStore.getState();
    // Chỉ bậc pro/max đọc được tệp — bản dự phòng ẩn `cuongmini-groq` (tier 'groq') cũng KHÔNG (máy chủ chạy bậc mặc định).
    const tier = getChatModel(st.modelId).tier;
    if (tier !== 'pro' && tier !== 'max') {
      st.setModelId('cuongmini-pro-2');
      toast.info(L('Đã chuyển sang CuongMini Pro 2 để đọc ảnh/tài liệu', 'Switched to CuongMini Pro 2 to read images/documents'));
    }
    return true;
  };

  const themDuAn = async (ten: string, items: { path: string; file?: File; bytes?: Uint8Array; size: number }[]) => {
    if (!items.length || !baoDamDocFile()) return;
    if (taiLieu.length >= MAX_DOCS) { toast.info(L(`Tối đa ${MAX_DOCS} tài liệu mỗi tin`, `Up to ${MAX_DOCS} documents per message`)); return; }
    setDangGoi(true);
    try {
      const doc = await buildProjectDoc(ten, items);
      if (!doc) { toast.error(L('Không thấy file code/text nào trong đó', 'No code/text files found in it')); return; }
      setTaiLieu((p) => [...p, { ten: doc.name, dataUrl: doc.dataUrl }].slice(0, MAX_DOCS));
      toast.success(L(`Đã gói ${doc.fileCount} file${doc.truncated ? ' (rút gọn theo trần)' : ''}${doc.skipped ? `, bỏ ${doc.skipped}` : ''}`, `Packed ${doc.fileCount} files${doc.truncated ? ' (trimmed to the limit)' : ''}${doc.skipped ? `, skipped ${doc.skipped}` : ''}`));
    } finally { setDangGoi(false); }
  };

  /** Tệp lẻ: .zip ⇒ gói dự án; ảnh ⇒ khay ảnh; PDF/Word/… ⇒ tài liệu. */
  const themTep = async (files: File[]) => {
    const zips = files.filter((f) => /\.zip$/i.test(f.name));
    for (const z of zips) {
      try {
        const ex = await filesFromZip(z);
        await themDuAn(z.name.replace(/\.zip$/i, ''), ex.map((x) => ({ path: x.path, bytes: x.bytes, size: x.bytes.length })));
      } catch { toast.error(L(`Không mở được ${z.name}`, `Could not open ${z.name}`)); }
    }
    const conLai = files.filter((f) => !/\.zip$/i.test(f.name));
    if (!conLai.length) return;
    const imgs = conLai.filter((f) => f.type.startsWith('image/'));
    const ds = conLai.map((f) => ({ f, media: docMediaType(f) })).filter((x): x is { f: File; media: string } => !!x.media);
    if (conLai.length - imgs.length - ds.length > 0) toast.error(L('Chỉ nhận ảnh, .zip, folder, PDF, Word, Excel, PowerPoint hoặc .txt/.md/.csv', 'Only images, .zip, folders, PDF, Word, Excel, PowerPoint or .txt/.md/.csv are accepted'));
    setDangGoi(true);
    try {
      if (imgs.length && baoDamDocFile()) {
        const room = Math.max(0, MAX_IMAGES - anh.length);
        if (imgs.length > room) toast.info(L(`Tối đa ${MAX_IMAGES} ảnh mỗi tin`, `Up to ${MAX_IMAGES} images per message`));
        const out = await Promise.all(imgs.slice(0, room).map(compressImage));
        setAnh((c) => [...c, ...out].slice(0, MAX_IMAGES));
      }
      if (ds.length && baoDamDocFile()) {
        const room = Math.max(0, MAX_DOCS - taiLieu.length);
        if (ds.length > room) toast.info(L(`Tối đa ${MAX_DOCS} tài liệu mỗi tin`, `Up to ${MAX_DOCS} documents per message`));
        const out = await Promise.all(ds.slice(0, room).map(async ({ f, media }) => {
          if (f.size > MAX_DOC_BYTES) { toast.error(L(`"${f.name}" quá lớn (tối đa 6MB)`, `"${f.name}" is too large (max 6MB)`)); return null; }
          const raw = await readAsDataURL(f);
          return { ten: f.name, dataUrl: `data:${media};base64,${raw.slice(raw.indexOf(',') + 1)}` };
        }));
        setTaiLieu((p) => [...p, ...out.filter((x): x is { ten: string; dataUrl: string } => !!x)].slice(0, MAX_DOCS));
      }
    } finally { setDangGoi(false); }
  };

  /** Kéo-thả: folder (đệ quy) và .zip ⇒ một tài liệu dự án; tệp lẻ ⇒ themTep. */
  const nhanTha = (e: React.DragEvent<HTMLDivElement>) => {
    const dt = e.dataTransfer;
    if (!dt || (!dt.items?.length && !dt.files?.length)) return;
    e.preventDefault();
    setKeoTha(false);
    void (async () => {
      const dropped = await filesFromDrop(dt);
      if (!dropped.length) return;
      const laZip = (p: string) => /\.zip$/i.test(p);
      const zips = dropped.filter((d) => laZip(d.path));
      const tepFolder = dropped.filter((d) => d.path.includes('/') && !laZip(d.path));
      const tepLe = dropped.filter((d) => !d.path.includes('/') && !laZip(d.path)).map((d) => d.file);
      if (zips.length || tepFolder.length) {
        const items: { path: string; file?: File; bytes?: Uint8Array; size: number }[] = [];
        for (const z of zips) {
          try { const ex = await filesFromZip(z.file); items.push(...ex.map((x) => ({ path: x.path, bytes: x.bytes, size: x.bytes.length }))); }
          catch { toast.error(L(`Không mở được ${z.file.name}`, `Could not open ${z.file.name}`)); }
        }
        for (const f of tepFolder) items.push({ path: f.path, file: f.file, size: f.file.size });
        const ten = (zips[0] ? zips[0].file.name.replace(/\.zip$/i, '') : '') || tepFolder[0]?.path.split('/')[0] || L('Dự án', 'Project');
        if (items.length) await themDuAn(ten, items);
      }
      if (tepLe.length) await themTep(tepLe);
    })();
  };

  const nhanDan = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    // Dán tệp KHÔNG phải ảnh (PDF, .zip…) ⇒ đi đường tài liệu.
    const tepKhac = [...e.clipboardData.files].filter((f) => !f.type.startsWith('image/'));
    if (tepKhac.length) { e.preventDefault(); void themTep([...e.clipboardData.files]); return; }
    const tep = [...e.clipboardData.items]
      .filter((x) => x.kind === 'file' && x.type.startsWith('image/'))
      .map((x) => x.getAsFile())
      .filter((x): x is File => x !== null);
    if (tep.length === 0) return;
    e.preventDefault();
    if (!baoDamDocFile()) return;
    const con = MAX_IMAGES - anh.length;
    if (con <= 0) { toast.error(L(`Tối đa ${MAX_IMAGES} ảnh một lượt.`, `Up to ${MAX_IMAGES} images at a time.`)); return; }
    /* Nén như đường chọn tệp (cạnh dài ≤1568px, JPEG): ảnh chụp màn hình PNG dán thẳng dễ vượt trần 4MB/ảnh của máy
       chủ ⇒ 400 và cả lượt hỏng. */
    void Promise.all(tep.slice(0, con).map(compressImage)).then((out) => {
      setAnh((c) => [...c, ...out.filter((u) => u.startsWith('data:image/'))].slice(0, MAX_IMAGES));
    });
  };

  // Không tự cuộn trong lúc trả lời đang chảy (người dùng tự điều khiển). Chỉ hai lúc: mở khung có sẵn hội thoại ⇒ xuống
  // tin mới nhất; vừa GỬI câu hỏi ⇒ đưa câu hỏi đó lên đầu khung để thấy câu trả lời bên dưới (22/12/2026).
  const khungTinRef = useRef<HTMLDivElement>(null);
  const soCauHoi = modalMessages.filter((m) => m.role === 'user').length; // đếm, không dùng id: id tạm đổi thành id thật lúc trả lời xong
  const daMoRef = useRef(false);
  useEffect(() => {
    const k = khungTinRef.current;
    if (!k || soCauHoi === 0) return;
    const lanDau = !daMoRef.current;
    daMoRef.current = true;
    const id = requestAnimationFrame(() => {
      const o = [...k.querySelectorAll<HTMLElement>('[data-tin-hoi]')].pop();
      if (lanDau || !o) k.scrollTop = k.scrollHeight;
      else k.scrollTop += o.getBoundingClientRect().top - k.getBoundingClientRect().top - 12;
    });
    return () => cancelAnimationFrame(id);
  }, [soCauHoi]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  /* `html.cm-mo` khi khung đang mở: lớp phủ cố định của trang học (StepPanel Roadmap…) gắn `cm-duoi-chat` tự hạ
     z-index xuống dưới khung chat (globals.css) — không thì "Hỏi CuongMini" từ trong lớp phủ mở khung NẰM DƯỚI nó. */
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('cm-mo');
    return () => root.classList.remove('cm-mo');
  }, []);

  useEffect(() => {
    if (isStreaming) {
      setRobotEmotion('typing');
    } else if (modalMessages.length > 0) {
      const last = modalMessages[modalMessages.length - 1];
      if (last?.role === 'assistant') {
        const content = last.content.toLowerCase();
        if (content.includes('!') || content.includes('great')) {
          setRobotEmotion('excited');
        } else if (content.includes('thanks')) {
          setRobotEmotion('happy');
        } else if (content.includes('sorry')) {
          setRobotEmotion('sad');
        } else {
          setRobotEmotion('idle');
        }
      }
    }
  }, [isStreaming, modalMessages.length]);

  const handleSend = useCallback(async (text: string) => {
    // Gửi được khi CHỈ có ảnh: dán ảnh xong bấm gửi là ý định rõ ràng, bắt gõ
    // thêm chữ chỉ để qua cửa này là bắt làm một việc vô nghĩa.
    if ((!text.trim() && anh.length === 0 && taiLieu.length === 0) || isStreaming || dangGoi) return;

    const sessionId = '__modal__';
    const tempId = Date.now();
    /* Chụp ảnh đang chờ rồi DỌN KHAY NGAY. Dọn sau khi máy chủ trả lời thì
       người dùng gửi câu thứ hai trong lúc câu đầu còn chạy sẽ gửi lại đúng
       mấy tấm ảnh đó lần nữa — và trả tiền hai lần cho chúng. */
    const anhGui = anh;
    setAnh([]);
    const tlGui = taiLieu;
    setTaiLieu([]);
    /* Ngữ cảnh trang MỚI NHẤT lúc bấm Gửi (bước/đoạn/code đang hiện) — trừ khi người dùng vừa tắt chip cho câu này. */
    let ncGui: NguCanhTrang | null = null;
    if (!tatNguCanh) { try { ncGui = layNguCanhHienTai(pathname ?? '/', laEn); } catch { ncGui = null; } }
    datTatNguCanh(false);
    xoaDoanChon();

    const userMsg: ChatMessage = {
      id: tempId,
      sessionId,
      role: 'user',
      content: text.trim() || (tlGui.length ? `(tệp: ${tlGui.map((t) => t.ten).join(', ')})` : '(ảnh)'),
      createdAt: new Date().toISOString(),
    };

    // Capture prior turns for multi-turn memory BEFORE adding the new message.
    const historyPayload = (useChatStore.getState().messages[sessionId] || [])
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && m.content?.trim())
      .slice(-10)
      .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));

    addMessage(sessionId, userMsg);
    setInput('');
    setShowPrompts(false);
    setRobotEmotion('typing');
    setStreaming(true);

    try {
      const controller = new AbortController();
      abortRef.current = controller;
      const res = await fetch(`/api/v1/ai/chat`, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
        },
        body: JSON.stringify({
          message: text.trim(),
          sessionId: currentSessionId || undefined,
          topK: 5,
          model: useChatModelStore.getState().modelId,
          history: historyPayload,
          /* Ảnh dán vào. Máy chủ chỉ nhận ở bậc Pro/Max (tier `claude`); chưa
             Pro thì nó bỏ qua và hạ bậc kèm `reason: 'pro_required'` — nhánh
             đọc SSE bên dưới đã báo lại chuyện đó. */
          ...(anhGui.length > 0 ? { images: anhGui } : {}),
          ...(tlGui.length > 0 ? { documents: tlGui.map((t) => t.dataUrl), documentNames: tlGui.map((t) => t.ten) } : {}),
          /* Trang đang xem — máy chủ kiểm + cắt + bọc thành khối DỮ LIỆU (src/services/troLy/nguCanhTrang.ts). */
          ...(ncGui ? { nguCanhTrang: ncGui } : {}),
        }),
      });

      if (!res.ok) {
        // 429 hết ví chat / 400 ảnh quá lớn…: máy chủ trả JSON có câu tiếng Việt — hiện đúng câu đó.
        let loi = L(`Máy chủ trả lỗi ${res.status}`, `Server error ${res.status}`);
        try {
          const j = await res.json();
          loi = j?.error?.message || j?.message || (typeof j?.error === 'string' ? j.error : loi);
        } catch { /* thân không phải JSON */ }
        throw new LoiMayChuChat(loi);
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error('No reader');

      let assistantContent = '';
      let resolvedSessionId = currentSessionId || '';
      const assistantTempId = tempId + 1;

      const assistantMsg: ChatMessage = {
        id: assistantTempId,
        sessionId: resolvedSessionId,
        role: 'assistant',
        content: '',
        createdAt: new Date().toISOString(),
      };
      addMessage(sessionId, assistantMsg);

      const decoder = new TextDecoder();
      let buffer = '';
      let stallCount = 0; // count of consecutive slow chunks
      let idleTimer: ReturnType<typeof setTimeout> | null = null;

      const resetIdleTimer = () => {
        if (idleTimer) clearTimeout(idleTimer);
        // If no chunk arrives within 20s, abort the stream and let the
        // finally block clean up. Prevents spinner from spinning forever
        // if the server hangs after sending a few frames.
        idleTimer = setTimeout(() => {
          try {
            reader.cancel('idle-timeout');
          } catch {}
        }, 45_000);
      };
      resetIdleTimer();

      while (true) {
        let step: ReadableStreamReadResult<Uint8Array>;
        try {
          step = await reader.read();
        } catch {
          break; // aborted/idle-cancelled mid-read — keep partial reply
        }
        const { done, value } = step;
        if (done) break;
        resetIdleTimer();

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const raw = line.slice(6).trim();
          if (!raw || raw === '[DONE]') continue;

          try {
            const data = JSON.parse(raw);

            // Backend sends: {"type":"connected",...} | {"type":"chunk","text":"..."} | {"type":"done",...} | {"type":"error",...}
            if (data.type === 'connected') {
              if (data.sessionId && !resolvedSessionId) {
                resolvedSessionId = data.sessionId;
                setCurrentSessionId(resolvedSessionId);
              }
              continue;
            }
            if (data.type === 'model') {
              if (data.fellBack) {
                const requested = getChatModel(data.requested);
                const laGroq = data.effective === 'cuongmini-groq' || data.reason === 'groq_fallback';
                if (laGroq) {
                  useChatModelStore.getState().setModelId('cuongmini-groq');
                  toast.warning(L(`${requested.label} không phản hồi — đã trả lời bằng CuongMini Groq (dự phòng, có thể kém hơn)`, `${requested.label} did not respond — answered with CuongMini Groq (fallback, may be weaker)`), { duration: 7000 });
                } else {
                  useChatModelStore.getState().setModelId(DEFAULT_CHAT_MODEL_ID);
                  const macDinh = getChatModel(DEFAULT_CHAT_MODEL_ID).label;
                  const r = String(data.reason ?? '');
                  toast.info(r === 'pro_required' ? L(`${requested.label} dành cho tài khoản Pro — đã trả lời bằng ${macDinh}`, `${requested.label} is for Pro accounts — answered with ${macDinh}`)
                    : r === 'claude_cham_tran' ? L(`${requested.label} đã chạm hạn mức hôm nay — đã trả lời bằng ${macDinh}`, `${requested.label} reached today's limit — answered with ${macDinh}`)
                      : r === 'claude_khach' ? L(`Đăng nhập để dùng ${requested.label} — đã trả lời bằng ${macDinh}`, `Sign in to use ${requested.label} — answered with ${macDinh}`)
                        : L(`${requested.label} không phản hồi — đã chuyển về ${macDinh}`, `${requested.label} did not respond — switched to ${macDinh}`));
                }
              } else if (data.reason === 'nang_bac_tep') {
                // Máy chủ tự chạy bậc đọc được ảnh/tệp (đang ở 3.11) ⇒ đổi nút chọn theo.
                const bac = getChatModel(data.effective);
                if (useChatModelStore.getState().modelId !== bac.id) {
                  useChatModelStore.getState().setModelId(bac.id);
                  toast.info(L(`Đã dùng ${bac.label} để đọc ảnh/tài liệu`, `Used ${bac.label} to read images/documents`));
                }
              }
              continue;
            }
            if (data.type === 'done') {
              if (resolvedSessionId && !currentSessionId) {
                const newSession: ChatSession = {
                  id: Date.now(),
                  sessionId: resolvedSessionId,
                  title: assistantContent.trim().slice(0, 50),
                  createdAt: new Date().toISOString(),
                };
                addSession(newSession);
              }
              continue;
            }
            if (data.type === 'error') {
              // Only surface error if we truly got nothing and it's a real failure.
              // Provider-level errors (quota, rate-limit) — no toast, silent.
              // The outer catch block will try static fallback.
              const isProviderError = /429|rate.limit|quota|404|timeout|connection|refused|unavailable/i.test(data.error || '');
              const hasContent = assistantContent.trim().length > 0;
              if (!hasContent && !isProviderError) {
                removePendingMessage(sessionId, assistantTempId);
                toast.error(data.error || 'AI service is temporarily unavailable.');
              }
              break;
            }
            // chunk or raw text
            const text = data.text || data.content || '';
            if (text) {
              assistantContent += text;
              updateLastAssistantMessage(sessionId, assistantContent);
            }
          } catch {
            // Malformed/split SSE frame — never render raw JSON fragments.
            continue;
          }
        }
      }

      // Clean up idle timer regardless of how we exited the loop
      if (idleTimer) clearTimeout(idleTimer);

      if (!resolvedSessionId) {
        const finalId = Date.now().toString();
        const finalMsg = { ...assistantMsg, id: Date.now() + 1, sessionId: finalId, content: assistantContent };
        setMessages(finalId, [userMsg, finalMsg]);
        setCurrentSessionId(finalId);
        const newSession: ChatSession = {
          id: Date.now(),
          sessionId: finalId,
          title: text.trim().slice(0, 50),
          createdAt: new Date().toISOString(),
        };
        addSession(newSession);
      }

      const ctx = getContextualPrompts(assistantContent);
      if (ctx.length > 0) setSuggestedPrompts(ctx);
      setShowPrompts(true);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return; // user pressed Stop — partial reply already kept
      }
      console.error('Chat error:', err);
      const staticResp = err instanceof LoiMayChuChat ? null : findStaticResponse(text);
      if (err instanceof LoiMayChuChat) {
        toast.error(err.message);
        setRobotEmotion('sad');
      } else if (staticResp) {
        const fallbackMsg: ChatMessage = {
          id: tempId + 2,
          sessionId,
          role: 'assistant',
          content: staticResp.response,
          createdAt: new Date().toISOString(),
        };
        addMessage(sessionId, fallbackMsg);
      } else {
        toast.error(L('Không kết nối được AI — kiểm tra mạng rồi thử lại.', 'Could not reach the AI — check your connection and try again.'));
        setRobotEmotion('sad');
      }
      setMessages(sessionId, (messages[sessionId] || []).filter(m => m.id !== tempId && m.id !== (tempId + 1)));
    } finally {
      abortRef.current = null;
      setStreaming(false);
    }
  }, [isStreaming, currentSessionId, addMessage, setStreaming, setRobotEmotion,
      setSuggestedPrompts, setMessages, setCurrentSessionId, addSession,
      updateLastAssistantMessage, removePendingMessage, messages, anh, taiLieu, dangGoi, tatNguCanh, pathname, laEn]);

  // Stop generation: abort the fetch, keep the partial reply, unlock input.
  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStreaming(false);
  }, [setStreaming]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing) return;   // Enter đang chốt chữ cho bộ gõ CJK
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(input);
    }
  };

  const handlePromptSelect = (prompt: string) => {
    inputRef.current?.focus();
    handleSend(prompt);
  };

  const lastAssistantId = [...modalMessages].reverse().find(m => m.role === 'assistant')?.id ?? null;
  /* Gợi ý câu hỏi theo LOẠI trang đang xem (trang chung "trang" thì giữ lưới portfolio cũ). */
  const goiYTrang = ncXem && !ncXem.chan && ncXem.loai !== 'trang' ? goiYNhanh(ncXem.loai, laEn) : [];

  /*
   * ── CHẾ ĐỘ GIA SƯ: khung riêng, theo chủ đề, KHÔNG phủ tối trang (17/11/2026) ──
   * Bấm mốc "▶ 3:20" trong câu trả lời là tua video của trang học — lớp phủ đen mờ + bấm-ra-ngoài-là-đóng thì người
   * học không thấy video đang chạy tới đâu. Nên ở chế độ này khung là một bảng nổi bên phải, trang vẫn nhìn/bấm được;
   * đầu khung (CuongMini + bài đang học) do `GiaSuTrongRobot` vẽ, ở đây chỉ gửi vào ba nút của khung.
   */
  if (cheDoGiaSu && baiDangHoc) {
    const nut = (
      <>
        <button type="button" className="gsb-nut-tron" onClick={() => datMuonChung(true)}
          title={L('Chuyển sang trợ lý chung', 'Switch to the general assistant')} aria-label={L('Chuyển sang trợ lý chung', 'Switch to the general assistant')}>
          <MessageSquare className="h-4 w-4" />
        </button>
        <button type="button" className="gsb-nut-tron hidden lg:inline-flex" onClick={() => datRong((v) => !v)}
          title={rong ? L('Thu nhỏ khung', 'Shrink panel') : L('Phóng to khung', 'Expand panel')} aria-label={rong ? L('Thu nhỏ khung', 'Shrink panel') : L('Phóng to khung', 'Expand panel')}>
          {rong ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>
        <button type="button" className="gsb-nut-tron" onClick={onClose} title={L('Đóng (Esc)', 'Close (Esc)')} aria-label={L('Đóng gia sư', 'Close the tutor')}>
          <X className="h-4 w-4" />
        </button>
      </>
    );
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
        role="dialog"
        data-cm-chat=""
        aria-label={L('Gia sư bài học CuongMini', 'CuongMini lesson tutor')}
        onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}
        className={`fixed bottom-24 right-6 z-[120] ${rong ? 'w-[760px] h-[720px]' : 'w-[420px] h-[620px]'} max-w-[calc(100vw-24px)] max-h-[calc(100dvh-120px)]
          flex flex-col overflow-hidden rounded-2xl`}
        style={{
          contain: 'layout style',
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          boxShadow: '0 18px 48px rgba(0,0,0,0.28), 0 2px 8px rgba(0,0,0,0.12)',
        }}
      >
        <GiaSuTrongRobot bai={baiDangHoc} rong={rong} nutPhai={nut} />
      </motion.div>
    );
  }

  return (
    <>
      {/* Backdrop — không có ở chế độ panel bên: trang phía sau phải xem được, không mờ. */}
      {!benPhai && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[110]"
      />
      )}

      {/* Modal — Cyber OS Terminal panel */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 30 }}
        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
        /* Bề rộng theo chế độ. `max-w`/`max-h` giữ nguyên nên ở cửa sổ hẹp
           hoặc màn điện thoại nó vẫn co lại như cũ, không tràn ra ngoài. */
        role="dialog"
        data-cm-chat=""
        aria-modal={benPhai ? undefined : true}
        aria-label={L('Trợ lý CuongMini', 'CuongMini assistant')}
        onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}
        className={`${benPhai
            ? `fixed top-16 right-0 bottom-0 z-[120] ${rong ? 'w-[520px]' : 'w-[380px]'} rounded-none border-l`
            : `fixed bottom-24 right-6 z-[120] ${rong ? 'w-[720px] h-[680px]' : 'w-[390px] h-[580px]'} max-w-[calc(100vw-48px)] max-h-[calc(100dvh-140px)] rounded-2xl border`}
          bg-[#0d1117]/95 backdrop-blur-xl
          border-[#22d3ee]/15
          shadow-[0_0_40px_rgba(34,211,238,0.08),0_8px_32px_rgba(0,0,0,0.8)]
          flex flex-col overflow-hidden`}
          style={{ contain: 'layout style' }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-3.5 border-b border-[#22d3ee]/10 bg-[#0d1117]/60 flex-shrink-0">
          {/* Robot LED avatar */}
          <div className="relative w-10 h-10 rounded-xl bg-[#0a0a0f] border border-[#22d3ee]/20 flex items-center justify-center shadow-[0_0_12px_rgba(34,211,238,0.1)]">
            <div className="flex flex-col items-center gap-0.5">
              <div className="flex gap-2">
                <div className={`w-2 h-2 rounded-full bg-[#22d3ee] ${isStreaming ? 'animate-pulse' : 'led-eye'}`} />
                <div className={`w-2 h-2 rounded-full bg-[#22d3ee] ${isStreaming ? 'animate-pulse' : 'led-eye'}`} style={{ animationDelay: '0.5s' }} />
              </div>
              <div className="w-3 h-px bg-[#22d3ee]/40 rounded-full" />
            </div>
          </div>

          <div className="min-w-0 flex-1">
            {/* Tiêu đề đổi theo chế độ: ở chế độ gia sư mà vẫn để "root@CuongMini-OS"
                thì người học không có dấu hiệu nào cho biết robot đã nối vào bài. */}
            {cheDoGiaSu ? (
              <>
                <h2 className="flex items-center gap-1.5 text-sm font-semibold text-[#f8fafc]">
                  <GraduationCap className="h-4 w-4 shrink-0 text-[#22d3ee]" /> {L('Gia sư bài học', 'Lesson tutor')}
                </h2>
                <p className="truncate text-[11px] text-[#64748b]">
                  {isStreaming ? L('Đang soạn câu trả lời…', 'Writing an answer…') : L('Hỏi ngay tại đây, khỏi cuộn xuống cuối bài', 'Ask right here — no need to scroll to the end of the lesson')}
                </p>
              </>
            ) : (
              <>
                {/* Điện thoại: tên đủ dài hơn chỗ còn lại cạnh mấy nút ⇒ xuống hai dòng. Màn hẹp bỏ "root@", và luôn giữ một dòng. */}
                <h2 className="truncate whitespace-nowrap text-sm font-mono font-semibold text-[#f8fafc]">
                  <span className="hidden sm:inline"><span className="text-[#22d3ee]">root</span>
                  <span className="text-[#64748b]">@</span></span>
                  <span className="text-[#22d3ee]">CuongMini-OS</span>
                  <span className="text-[#64748b]">:~#</span>
                </h2>
                <p className="truncate text-[11px] text-[#64748b] font-mono">
                  {isStreaming ? (
                    <><span className="text-[#22d3ee]">[SYS]</span> Processing... {isAuthenticated ? 'AUTH' : 'GUEST'}</>
                  ) : (
                    <><span className="text-green-400">ONLINE</span> {isAuthenticated ? 'AUTH' : 'GUEST'}</>
                  )}
                </p>
              </>
            )}
          </div>

          {/* Chuyển chế độ — chỉ hiện khi đang ở một bài học. Không có bài thì
              nút này là một lời hứa suông, bấm vào chẳng đổi gì. */}
          {baiDangHoc && (
            <button
              onClick={() => datMuonChung((v) => !v)}
              disabled={isStreaming}
              title={cheDoGiaSu ? L('Chuyển sang trợ lý chung', 'Switch to the general assistant') : L('Quay lại gia sư của bài đang học', 'Back to the tutor for this lesson')}
              aria-label={cheDoGiaSu ? L('Chuyển sang trợ lý chung', 'Switch to the general assistant') : L('Quay lại gia sư của bài đang học', 'Back to the tutor for this lesson')}
              className="rounded-xl border border-transparent p-2 text-[#64748b] transition-colors hover:border-[#22d3ee]/20 hover:bg-[#22d3ee]/10 hover:text-[#22d3ee] disabled:opacity-40"
            >
              {cheDoGiaSu ? <MessageSquare className="h-4 w-4" /> : <GraduationCap className="h-4 w-4" />}
            </button>
          )}

          {/* Phóng to. Ẩn ở màn hẹp: khung đã chạm `max-w` nên bấm vào không
              rộng thêm được, chỉ là một cái nút chết. */}
          <button
            onClick={() => datRong((v) => !v)}
            title={rong ? L('Thu nhỏ khung', 'Shrink panel') : L('Phóng to khung', 'Expand panel')}
            aria-label={rong ? L('Thu nhỏ khung', 'Shrink panel') : L('Phóng to khung', 'Expand panel')}
            className="hidden rounded-xl border border-transparent p-2 text-[#64748b] transition-colors hover:border-[#22d3ee]/20 hover:bg-[#22d3ee]/10 hover:text-[#22d3ee] lg:block"
          >
            {rong ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>

          {/* Lịch sử và "chat mới" thuộc về TRỢ LÝ CHUNG. Ở chế độ gia sư chúng
              không có nghĩa: hội thoại gia sư xếp theo bài, không theo phiên chat,
              nên bấm vào chỉ làm người dùng tưởng mình vừa mất bài đang hỏi. */}
          {!cheDoGiaSu && (
          <button
            onClick={() => void moLichSu()}
            disabled={isStreaming}
            title={L('Lịch sử trò chuyện', 'Chat history')}
            aria-label={L('Lịch sử trò chuyện', 'Chat history')}
            className="p-2 rounded-xl hover:bg-[#22d3ee]/10 text-[#64748b] hover:text-[#22d3ee] transition-colors border border-transparent hover:border-[#22d3ee]/20 disabled:opacity-40"
          >
            <History className="w-4 h-4" />
          </button>
          )}

          {!cheDoGiaSu && modalMessages.length > 0 && (
            <button
              onClick={() => {
                if (isStreaming) return;
                setMessages('__modal__', []);
                setCurrentSessionId(null);
                setShowPrompts(true);
              }}
              disabled={isStreaming}
              title={L('Chat mới (xoá hội thoại để đỡ tốn token)', 'New chat (clears the conversation to save tokens)')}
              aria-label={L('Chat mới', 'New chat')}
              className="p-2 rounded-xl hover:bg-[#22d3ee]/10 text-[#64748b] hover:text-[#22d3ee] transition-colors border border-transparent hover:border-[#22d3ee]/20 disabled:opacity-40"
            >
              <SquarePen className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={onClose}
            title={L('Đóng (Esc)', 'Close (Esc)')}
            aria-label={L('Đóng CuongMini', 'Close CuongMini')}
            className="p-2 rounded-xl hover:bg-[#22d3ee]/10 text-[#64748b] hover:text-[#22d3ee] transition-colors border border-transparent hover:border-[#22d3ee]/20"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {cheDoGiaSu && baiDangHoc ? (
          /* Chế độ gia sư: cùng một ruột với mục cuối bài — xem GiaSuTrongRobot. */
          <GiaSuTrongRobot bai={baiDangHoc} rong={rong} />
        ) : (
          <>
          {/* Messages */}
          <div ref={khungTinRef} className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-3 space-y-3">
            {/* Welcome */}
            {modalMessages.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-6"
              >
                {/* Cyber robot avatar */}
                <div className="w-16 h-16 rounded-2xl mx-auto mb-3 bg-[#0d1117] border border-[#22d3ee]/20 flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.15)]">
                  <div className="flex flex-col items-center gap-1">
                    <div className="flex gap-3">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#22d3ee] led-eye" />
                      <div className="w-2.5 h-2.5 rounded-full bg-[#22d3ee] led-eye" style={{ animationDelay: '0.5s' }} />
                    </div>
                    <div className="w-4 h-px bg-[#22d3ee]/40 rounded-full mt-1" />
                  </div>
                </div>
                {goiYTrang.length > 0 ? (
                  /* Trang học / bài đang đọc: mời hỏi đúng thứ đang xem thay vì hỏi về portfolio. */
                  <p className="text-xs text-[#94a3b8] font-mono mb-4 px-2">
                    <span className="text-[#22d3ee]">//</span> {L('Mình thấy bạn đang xem', 'I can see you are viewing')}{' '}
                    <span className="text-[#e2e8f0]">{nhanChip(ncXem, laEn)}</span>. {L('Hỏi gì về phần này cũng được — "phần này", "bước này" là mình hiểu.', 'Ask anything about it — I know what "this part" or "this step" means.')}
                  </p>
                ) : (
                <p className="text-xs text-[#64748b] font-mono mb-4">
                  <span className="text-[#22d3ee]">//</span> Ask about CuongHoang's portfolio, skills &amp; projects.
                </p>
                )}

                {showPrompts && goiYTrang.length > 0 && (
                  <div className="grid grid-cols-2 gap-2" role="group" aria-label={L('Gợi ý câu hỏi về trang đang xem', 'Suggested questions about this page')}>
                    {goiYTrang.map((cau) => (
                      <button
                        key={cau}
                        type="button"
                        onClick={() => handlePromptSelect(cau)}
                        className="px-3 py-2 bg-[#0a0a0f] border border-[#22d3ee]/15 rounded-xl text-left text-xs text-[#cbd5e1] font-mono hover:border-[#22d3ee]/40 hover:bg-[#22d3ee]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#22d3ee] transition-all"
                      >
                        {cau}
                      </button>
                    ))}
                  </div>
                )}

                {/* Prompt grid */}
                {showPrompts && goiYTrang.length === 0 && (
                  <div className="grid grid-cols-2 gap-2">
                    {INITIAL_PROMPTS.map((p, i) => (
                      <motion.button
                        key={p.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                        whileHover={{ scale: 1.03, y: -1 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handlePromptSelect(p.prompt)}
                        className="flex items-center gap-2 px-3 py-2 bg-[#0a0a0f] border border-[#22d3ee]/15 rounded-xl text-left hover:border-[#22d3ee]/40 hover:bg-[#22d3ee]/5 transition-all data-card-glow-cyan"
                      >
                        <span className="text-[10px] font-mono text-[#22d3ee]">{p.icon}.</span>
                        <span className="text-xs text-[#94a3b8] font-mono">{p.label}</span>
                      </motion.button>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {moSu && (
              <div className="mb-3 rounded-xl border border-[#22d3ee]/15 bg-[#0a0a0f]/80 p-1">
                {dangNapSu && su.length === 0 ? (
                  <p className="px-3 py-2 text-xs font-mono text-[#64748b]">{L('Đang tải…', 'Loading…')}</p>
                ) : su.length === 0 ? (
                  <p className="px-3 py-2 text-xs font-mono text-[#64748b]">{L('Chưa có cuộc nào.', 'No conversations yet.')}</p>
                ) : (
                  <div className="max-h-52 overflow-y-auto">
                    {su.map((x) => (
                      <button
                        key={x.id}
                        onClick={() => void chonPhien(x.id)}
                        className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left transition-colors hover:bg-[#22d3ee]/10 ${
                          x.id === currentSessionId ? 'bg-[#22d3ee]/15' : ''
                        }`}
                      >
                        {/* `min-w-0` để tiêu đề dài CẮT chứ không đẩy con số ra
                            khỏi khung — khung này chỉ rộng ~380px. */}
                        <span className="min-w-0 flex-1 truncate font-mono text-xs text-[#cbd5e1]">{x.ten}</span>
                        <span className="shrink-0 font-mono text-[10px] text-[#64748b]">{x.so}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <AnimatePresence mode="popLayout">
              {modalMessages.map((msg) => (
                <ChatBubble
                  key={msg.id}
                  msg={msg}
                  isLastAssistant={msg.id === lastAssistantId}
                  isStreaming={isStreaming}
                />
              ))}
            </AnimatePresence>

            {isStreaming && modalMessages[modalMessages.length - 1]?.role !== 'assistant' && (
              <MechTypingIndicator />
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div
            className={`px-4 py-3 border-t bg-[#0a0a0f]/80 flex-shrink-0 transition-colors ${keoTha ? 'border-[#22d3ee]/60 bg-[#22d3ee]/5' : 'border-[#22d3ee]/10'}`}
            onDragOver={(e) => { if (e.dataTransfer?.types?.includes('Files')) { e.preventDefault(); setKeoTha(true); } }}
            onDragLeave={() => setKeoTha(false)}
            onDrop={nhanTha}
          >
            <div className="mb-2 flex items-center gap-2">
              <ModelPicker disabled={isStreaming} />
              <button
                type="button"
                onClick={() => tepRef.current?.click()}
                disabled={isStreaming || dangGoi}
                aria-label={L('Đính kèm ảnh, tệp hoặc .zip', 'Attach images, files or a .zip')}
                title={L('Đính kèm ảnh, tệp hoặc .zip (hoặc kéo thả cả folder vào đây)', 'Attach images, files or a .zip (or drop a whole folder here)')}
                className="ml-auto flex h-7 w-7 items-center justify-center rounded-lg border border-[#22d3ee]/15 text-[#94a3b8] hover:text-white hover:border-[#22d3ee]/40 disabled:opacity-40"
              >
                <Paperclip className="h-3.5 w-3.5" />
              </button>
              <input
                ref={tepRef}
                type="file"
                multiple
                accept={FILE_ACCEPT}
                className="hidden"
                onChange={(e) => { const fs = Array.from(e.target.files || []); e.target.value = ''; if (fs.length) void themTep(fs); }}
              />
            </div>
            {/* 📍 Đang xem: … — CuongMini hiểu "phần này/bước này" theo đúng thứ này. Bấm để KHÔNG gửi cho câu kế tiếp. */}
            {ncXem && (
              <div className="mb-2 flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => datTatNguCanh((v) => !v)}
                  aria-pressed={!tatNguCanh}
                  title={tatNguCanh
                    ? L('Câu kế tiếp sẽ KHÔNG gửi ngữ cảnh trang. Bấm để gửi lại.', 'Your next message will NOT include page context. Click to include it again.')
                    : (ncXem.chan
                      ? L('Đang trong giờ thi: trang không gửi nội dung đề cho CuongMini.', 'Timed exam: the page does not share questions with CuongMini.')
                      : L('CuongMini đang hiểu bạn xem gì ở đây. Bấm để không gửi ngữ cảnh cho câu kế tiếp.', 'CuongMini knows what you are viewing. Click to leave page context out of your next message.'))}
                  className={`inline-flex max-w-full items-center gap-1.5 rounded-lg border px-2 py-1 text-left text-[11px] font-mono transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#22d3ee] ${tatNguCanh
                    ? 'border-[#64748b]/30 text-[#64748b] line-through'
                    : 'border-[#22d3ee]/30 bg-[#22d3ee]/5 text-[#a5f3fc] hover:border-[#22d3ee]/60'}`}
                >
                  {tatNguCanh ? <EyeOff className="h-3 w-3 shrink-0" aria-hidden /> : <MapPin className="h-3 w-3 shrink-0" aria-hidden />}
                  <span className="truncate">
                    {ncXem.chan ? L('Phòng thi — không gửi đề', 'Exam room — questions not shared') : `${L('Đang xem', 'Viewing')}: ${nhanChip(ncXem, laEn)}`}
                  </span>
                </button>
                {/* Gợi ý nhanh theo trang khi đã có hội thoại (ô trống, không đang trả lời). */}
                {modalMessages.length > 0 && !isStreaming && !input.trim() && !tatNguCanh && goiYTrang.slice(0, 2).map((cau) => (
                  <button
                    key={cau}
                    type="button"
                    onClick={() => handlePromptSelect(cau)}
                    className="rounded-lg border border-[#8b5cf6]/25 px-2 py-1 text-[11px] font-mono text-[#c4b5fd] hover:border-[#8b5cf6]/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8b5cf6]"
                  >
                    {cau}
                  </button>
                ))}
              </div>
            )}
            {keoTha && (
              <div className="mb-2 rounded-lg border border-dashed border-[#22d3ee]/40 px-3 py-2 text-center font-mono text-[11px] text-[#22d3ee]">
                {L('Thả folder, .zip, ảnh hoặc tài liệu vào đây', 'Drop a folder, .zip, images or documents here')}
              </div>
            )}
            {(taiLieu.length > 0 || dangGoi) && (
              <div className="mb-2 flex flex-wrap gap-2">
                {taiLieu.map((t, i) => (
                  <span key={i} className="relative inline-flex max-w-[14rem] items-center gap-1.5 rounded-lg border border-[#22d3ee]/20 bg-[#0a0a0f] py-1.5 pl-2 pr-6 text-[11px] text-[#cbd5e1]">
                    <FileText className="h-3.5 w-3.5 shrink-0 text-[#22d3ee]" />
                    <span className="truncate">{t.ten}</span>
                    <button
                      type="button"
                      onClick={() => setTaiLieu((c) => c.filter((_, k) => k !== i))}
                      aria-label={L('Bỏ tệp', 'Remove file')}
                      className="absolute right-1 top-1/2 flex h-4 w-4 -translate-y-1/2 items-center justify-center rounded-full text-[#94a3b8] hover:text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                {dangGoi && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#22d3ee]/20 px-2 py-1.5 text-[11px] text-[#94a3b8]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> {L('Đang xử lý…', 'Processing…')}
                  </span>
                )}
              </div>
            )}

            {anh.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-2">
                {anh.map((u, i) => (
                  <span key={i} className="relative inline-flex">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={u} alt="" className="h-12 w-12 rounded-lg border border-[#22d3ee]/20 object-cover" />
                    <button
                      onClick={() => setAnh((c) => c.filter((_, k) => k !== i))}
                      aria-label={L('Bỏ ảnh', 'Remove image')}
                      className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-[#22d3ee]/25 bg-[#0a0a0f] text-[#94a3b8] hover:text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="relative">
              {/* Terminal prompt */}
              <div className="absolute left-3 top-2.5 h-5 flex items-center gap-1 pointer-events-none select-none">
                <span className="text-[#22d3ee] font-mono text-xs font-bold">&gt;</span>
              </div>

              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                onPaste={nhanDan}
                onFocus={() => { setFocused(true); lamMoiNguCanh(); }}
                onBlur={() => setFocused(false)}
                placeholder={L('Hỏi CuongMini…', 'Ask CuongMini…')}
                title={L('Dán ảnh hoặc kéo tệp vào đây được', 'You can paste images or drop files here')}
                rows={1}
                className={`
                  block w-full pl-7 pr-12 py-2.5 bg-[#0a0a0f] rounded-xl text-[13px] leading-5 text-[#f8fafc]
                  placeholder:text-[#94a3b8]/70 font-mono focus:outline-none resize-none
                  transition-all disabled:opacity-50
                  ${focused
                    ? 'border border-[#22d3ee]/50 input-circuit-focus'
                    : 'border border-[#22d3ee]/15'
                  }
                `}
                style={{ minHeight: '40px', maxHeight: '100px' }}
              />

              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={isStreaming ? stopStreaming : () => handleSend(input)}
                disabled={!isStreaming && ((!input.trim() && anh.length === 0 && taiLieu.length === 0) || dangGoi)}
                aria-label={isStreaming ? L('Dừng sinh câu trả lời', 'Stop generating') : L('Gửi', 'Send')}
                title={isStreaming ? L('Dừng sinh câu trả lời', 'Stop generating') : L('Gửi', 'Send')}
                className={`
                  absolute right-1 bottom-1 w-8 h-8 rounded-lg flex items-center justify-center
                  transition-all overflow-hidden exec-btn-glitch
                  ${isStreaming
                    ? 'bg-gradient-to-r from-[#ef4444] to-[#dc2626] text-white shadow-[0_0_10px_rgba(239,68,68,0.35)]'
                    : (input.trim() || anh.length > 0 || taiLieu.length > 0) && !dangGoi
                      ? 'bg-gradient-to-r from-[#22d3ee] to-[#8b5cf6] text-white shadow-[0_0_10px_rgba(34,211,238,0.3)]'
                      : 'bg-[#1a1a24] text-[#64748b] cursor-not-allowed'
                  }
                `}
              >
                {isStreaming ? (
                  <span className="block h-2.5 w-2.5 rounded-[2px] bg-white" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
              </motion.button>
            </div>
          </div>
          </>
        )}
      </motion.div>
    </>
  );
}
