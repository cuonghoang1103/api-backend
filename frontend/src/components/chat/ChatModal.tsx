'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { dien, laCamOn } from '@/components/cuongmini/giacQuan';
import { motion } from 'framer-motion';
import { X, Loader2, Send, SquarePen, History, GraduationCap, Maximize2, Minimize2, MessageSquare, Paperclip, FileText, MapPin, EyeOff } from 'lucide-react';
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
import ChonModel, { useModelCuongMini } from '@/components/cuongmini/ChonModel';
import { CuongMiniRobot } from '@/components/cuongmini/CuongMiniRobot';
import { HetLuot, MoiDangNhap, TuyetKhung } from '@/components/cuongmini/NoiRieng';
import TinNhanCuongMini from '@/components/cuongmini/TinNhanCuongMini';
import { useCamXucGiaSu } from '@/components/cuongmini/useCamXucGiaSu';
import { docLoiModel, modelGui, tinhTrang, useKhoLuotModel, type LoiModel } from '@/lib/cuongmini/luotModel';
import { docHoanMoi, goiYMoMan, hoanMoi, nenMoi } from '@/lib/cuongmini/goiYMoMan';
import MenuKhung from '@/components/cuongmini/MenuKhung';
import { giuCho } from '@/lib/cuongmini/giuCho';
import GiaSuTrongRobot from './GiaSuTrongRobot';
import { useGiaSuBaiStore } from '@/store/giaSuBaiStore';
import { useHoiCuongMiniStore } from '@/store/hoiCuongMiniStore';
import { layNguCanhHienTai, useNguCanhTrangStore } from '@/store/nguCanhTrangStore';
import { laTrangPanelBen, loaiTheoDuongDan, nhanChip, type NguCanhTrang } from '@/lib/nguCanhTrang';
import '@/components/academy/giaSu/giaSu.css';
import '@/components/cuongmini/khungCuongMini.css';
import { xoaDoanChon } from '@/lib/nguCanhTrangDom';
import { toast } from 'sonner';
import type { ChatMessage, ChatSession } from '@/types';
import { useTranslation } from '@/hooks/useTranslation';

interface ChatModalProps {
  onClose: () => void;
}

/** Model đã chọn không chạy được: hết lượt, cần đăng nhập, cần xác thực email. */
class LoiModelChat extends Error { constructor(readonly loi: LoiModel) { super(loi.message); } }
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
    /* Trang hẹp lại hoặc rộng ra: báo như đổi cỡ cửa sổ để thứ đặt theo toạ độ (tuyết đọng trên thẻ) đo lại chỗ. */
    const baoCo = () => window.dispatchEvent(new Event('resize'));
    giuCho(() => { root.style.setProperty('--cm-ben', rong ? '520px' : '380px'); root.classList.add('cm-ben-mo'); }); baoCo();
    return () => { giuCho(() => { root.style.removeProperty('--cm-ben'); root.classList.remove('cm-ben-mo'); }); baoCo(); };
  }, [benPhai, rong]);
  /* Esc đóng khung cả khi con trỏ đang ở ngoài trang (bấm trong khung đã có onKeyDown của vỏ). Nhường Esc cho hộp thoại khác và video toàn màn hình. */
  useEffect(() => {
    const phim = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing || document.fullscreenElement) return;
      if ((e.target as Element | null)?.closest?.('[data-cm-chat]') || document.querySelector('[role="dialog"]:not([data-cm-chat]), [aria-modal="true"]')) return;
      onClose();
    };
    document.addEventListener('keydown', phim); return () => document.removeEventListener('keydown', phim);
  }, [onClose]);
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
  const { luot, co: coLuotModel } = useModelCuongMini();
  /** Câu chưa gửi được vì model đã chọn hết lượt hoặc cần tài khoản: giữ nguyên câu và tệp để gửi lại bằng model khác. */
  const [biChan, datBiChan] = useState<{ loi: LoiModel; text: string; anh: string[]; taiLieu: Array<{ ten: string; dataUrl: string }> } | null>(null);
  /** Đếm lần hỏi hỏng, để CuongMini đổi mặt. */
  const [soLoi, datSoLoi] = useState(0);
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
    const kho = useKhoLuotModel.getState(); const coLuot = kho.co === true; const t = coLuot ? tinhTrang(kho.luot, 'cuongmini-pro-2') : 'duoc';
    if (coLuot && (t === 'dangNhap' || t === 'xacThuc')) {
      toast.info(t === 'dangNhap' ? L('Đăng nhập để gửi ảnh và tài liệu', 'Sign in to send images and documents') : L('Xác thực email để gửi ảnh và tài liệu', 'Verify your email to send images and documents'), { action: { label: t === 'dangNhap' ? L('Đăng nhập', 'Sign in') : L('Cài đặt', 'Settings'), onClick: () => router.push(t === 'dangNhap' ? '/login' : '/settings') } });
      return false;
    }
    if (!coLuot && !isPro) {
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

  const handleSend = useCallback(async (text: string, lai?: { model: string; anh: string[]; taiLieu: Array<{ ten: string; dataUrl: string }> }) => {
    if (text.length < 120 && laCamOn(text)) dien('ngai');
    // Gửi được khi CHỈ có ảnh: dán ảnh xong bấm gửi là ý định rõ ràng, bắt gõ
    // thêm chữ chỉ để qua cửa này là bắt làm một việc vô nghĩa.
    if ((!text.trim() && !(lai?.anh ?? anh).length && !(lai?.taiLieu ?? taiLieu).length) || isStreaming || dangGoi) return;
    datBiChan(null);

    const sessionId = '__modal__';
    const tempId = Date.now();
    /* Chụp ảnh đang chờ rồi DỌN KHAY NGAY. Dọn sau khi máy chủ trả lời thì
       người dùng gửi câu thứ hai trong lúc câu đầu còn chạy sẽ gửi lại đúng
       mấy tấm ảnh đó lần nữa — và trả tiền hai lần cho chúng. */
    const anhGui = lai?.anh ?? anh;
    setAnh([]);
    const tlGui = lai?.taiLieu ?? taiLieu;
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
          /* Có lượt theo model thì xin máy chủ HỎI LẠI khi hết lượt (hoiKhiHet) thay vì lặng lẽ hạ xuống 3.11. */
          ...((): Record<string, unknown> => { const k = useKhoLuotModel.getState(); const chon = useChatModelStore.getState().modelId; return k.co ? { model: lai?.model ?? modelGui(k.luot, true, chon, isPro), hoiKhiHet: true } : { model: lai?.model ?? chon }; })(),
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
          const lm = docLoiModel(j);
          if (lm) throw new LoiModelChat(lm);
          loi = j?.error?.message || j?.message || (typeof j?.error === 'string' ? j.error : loi);
        } catch (e) { if (e instanceof LoiModelChat) throw e; /* thân không phải JSON */ }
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
              useKhoLuotModel.getState().capNhat(data.luot);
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
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return; // user pressed Stop — partial reply already kept
      }
      if (err instanceof LoiModelChat) {
        // Câu hỏi vẫn nằm trong khung; màn "hết lượt" hiện ngay dưới nó.
        datBiChan({ loi: err.loi, text, anh: anhGui, taiLieu: tlGui });
        void useKhoLuotModel.getState().nap(true);
        return;
      }
      datSoLoi((n) => n + 1);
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
      updateLastAssistantMessage, removePendingMessage, messages, anh, taiLieu, dangGoi, tatNguCanh, pathname, laEn, isPro]);

  /** Gửi lại đúng câu bị chặn bằng model còn lượt. Câu hỏi cũ đã nằm trong khung nên gỡ ra trước, kẻo hiện hai lần. */
  const dungTiep = (model: string) => {
    if (!biChan) return; useChatModelStore.getState().setModelId(model);
    const ds = useChatStore.getState().messages.__modal__ || []; if (ds[ds.length - 1]?.role === 'user') setMessages('__modal__', ds.slice(0, -1));
    void handleSend(biChan.text, { model, anh: biChan.anh, taiLieu: biChan.taiLieu });
  };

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
  /* Lời chào và câu gợi ý theo trang đang xem, theo khách hay người đã đăng nhập. */
  const moMan = goiYMoMan({ duong: pathname ?? '/', loai: ncXem?.loai ?? loaiTheoDuongDan(pathname ?? '/'), khach: !isAuthenticated, en: laEn, ...(luot ? { duLieu: luot.duLieu } : {}) });
  const cuoiCung = modalMessages[modalMessages.length - 1];
  const choChuDau = isStreaming && !(cuoiCung?.role === 'assistant' && cuoiCung.content);
  const mood = useCamXucGiaSu({ dangHoi: isStreaming, coChu: !choChuDau, soLoi, hetLuot: !!biChan });
  /* Mời đăng nhập: sau câu trả lời có ích thứ ba, đóng được, 7 ngày sau mới hỏi lại. */
  const [hoan, datHoan] = useState(0);
  useEffect(() => { datHoan(docHoanMoi()); }, []);
  const moi = mounted && !isStreaming && !biChan && coLuotModel === true && nenMoi(!isAuthenticated, modalMessages.filter((m) => m.role === 'assistant').map((m) => m.content), hoan);

  /*
   * ── CHẾ ĐỘ GIA SƯ: khung riêng, theo chủ đề, KHÔNG phủ tối trang (17/11/2026) ──
   * Bấm mốc "▶ 3:20" trong câu trả lời là tua video của trang học — lớp phủ đen mờ + bấm-ra-ngoài-là-đóng thì người
   * học không thấy video đang chạy tới đâu. Nên ở chế độ này khung là một bảng nổi bên phải, trang vẫn nhìn/bấm được;
   * đầu khung (CuongMini + bài đang học) do `GiaSuTrongRobot` vẽ, ở đây chỉ gửi vào ba nút của khung.
   */
  /* Vỏ khung dùng chung cho gia sư bài và trợ lý chung: cùng cỡ, cùng kiểu. Không phủ mờ trang ở màn rộng, để vẫn xem được thứ đang hỏi. */
  const vo = (nhan: string, ben: boolean, ruot: React.ReactNode) => (
    <>
      <div className="cmk-man" onClick={onClose} aria-hidden />
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 18 }}
        transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
        role="dialog"
        data-cm-chat=""
        data-ben={ben ? '' : undefined}
        data-rong={rong ? '' : undefined}
        aria-label={nhan}
        onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}
        className="cmk"
      >
        {ruot}
      </motion.div>
    </>
  );
  const nutKhung = (
    <>
      <MenuKhung onDong={onClose} />
      <button type="button" className="gsb-nut-tron gsb-nut-rong" onClick={() => datRong((v) => !v)} title={rong ? L('Thu nhỏ khung', 'Shrink panel') : L('Phóng to khung', 'Expand panel')} aria-label={rong ? L('Thu nhỏ khung', 'Shrink panel') : L('Phóng to khung', 'Expand panel')}>
        {rong ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
      </button>
      <button type="button" className="gsb-nut-tron" onClick={onClose} title={L('Đóng (Esc)', 'Close (Esc)')} aria-label={L('Đóng CuongMini', 'Close CuongMini')}><X className="h-4 w-4" /></button>
    </>
  );

  if (cheDoGiaSu && baiDangHoc) {
    return vo(L('Gia sư bài học CuongMini', 'CuongMini lesson tutor'), false, (
      <GiaSuTrongRobot bai={baiDangHoc} rong={rong} nutPhai={(
        <>
          <button type="button" className="gsb-nut-tron" onClick={() => datMuonChung(true)} title={L('Chuyển sang trợ lý chung', 'Switch to the general assistant')} aria-label={L('Chuyển sang trợ lý chung', 'Switch to the general assistant')}><MessageSquare className="h-4 w-4" /></button>
          {nutKhung}
        </>
      )} />
    ));
  }

  const coGi = !!input.trim() || anh.length > 0 || taiLieu.length > 0;
  return vo(L('Trợ lý CuongMini', 'CuongMini assistant'), benPhai, (
    <div className="gsb">
      <div className="gsb-dau">
        <CuongMiniRobot mood={mood} size={42} title="CuongMini" />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="gsb-dau-ten">CuongMini</div>
          <div className="gsb-dau-phu" role="status">{isStreaming ? (choChuDau ? L('Đang nghĩ…', 'Thinking…') : L('Đang trả lời…', 'Answering…')) : L('Trợ lý của CuongThai', 'The CuongThai assistant')}</div>
        </div>
        {baiDangHoc && (
          <button type="button" className="gsb-nut-tron" onClick={() => datMuonChung(false)} disabled={isStreaming} title={L('Quay lại gia sư của bài đang học', 'Back to the tutor for this lesson')} aria-label={L('Quay lại gia sư của bài đang học', 'Back to the tutor for this lesson')}><GraduationCap className="h-4 w-4" /></button>
        )}
        {isAuthenticated && (
          <button type="button" className="gsb-nut-tron" onClick={() => void moLichSu()} disabled={isStreaming} aria-pressed={moSu} title={L('Lịch sử trò chuyện', 'Chat history')} aria-label={L('Lịch sử trò chuyện', 'Chat history')}><History className="h-4 w-4" /></button>
        )}
        {modalMessages.length > 0 && (
          <button type="button" className="gsb-nut-tron" disabled={isStreaming} title={L('Cuộc trò chuyện mới', 'New chat')} aria-label={L('Cuộc trò chuyện mới', 'New chat')}
            onClick={() => { setMessages('__modal__', []); setCurrentSessionId(null); datBiChan(null); }}><SquarePen className="h-4 w-4" /></button>
        )}
        {nutKhung}
      </div>

      {moSu && (
        <div className="cmk-su">
          {dangNapSu && su.length === 0 ? <p>{L('Đang tải…', 'Loading…')}</p> : su.length === 0 ? <p>{L('Chưa có cuộc nào.', 'No conversations yet.')}</p> : su.map((x) => (
            <button key={x.id} type="button" onClick={() => void chonPhien(x.id)} aria-current={x.id === currentSessionId ? 'true' : undefined}><span>{x.ten}</span><small>{L(`${x.so} tin`, `${x.so} messages`)}</small></button>
          ))}
        </div>
      )}

      <div ref={khungTinRef} className="gsb-cuon">
        {modalMessages.length === 0 && (
          <>
            <div className="gsb-chao">
              <CuongMiniRobot size={30} tinh mood="vui" />
              <div className="gsb-chao-the">{L('Chào bạn, mình là ', 'Hi, I am ')}<b>CuongMini</b>. {moMan.chao}</div>
            </div>
            <div className="gsb-the-goi-y">
              {moMan.cau.map((cau) => <button key={cau} type="button" onClick={() => handlePromptSelect(cau)}>{cau}</button>)}
            </div>
          </>
        )}
        <TinNhanCuongMini ds={modalMessages} dangChay={isStreaming} />
        {biChan && <HetLuot loi={biChan.loi} coTep={biChan.anh.length + biChan.taiLieu.length > 0} onDungTiep={dungTiep} />}
        {moi && <MoiDangNhap gioiHan={luot?.model.find((m) => m.id === 'cuongmini-pro')?.gioiHan} onSau={() => { hoanMoi(); datHoan(Date.now()); }} />}
        <div ref={messagesEndRef} />
      </div>
      <TuyetKhung lan={isStreaming ? 0 : modalMessages.length} />

      <div className="gsb-soan"
        onDragOver={(e) => { if (e.dataTransfer?.types?.includes('Files')) { e.preventDefault(); setKeoTha(true); } }}
        onDragLeave={() => setKeoTha(false)}
        onDrop={nhanTha}
      >
        {keoTha && <p className="cmk-tha">{L('Thả folder, .zip, ảnh hoặc tài liệu vào đây', 'Drop a folder, .zip, images or documents here')}</p>}
        {(anh.length > 0 || taiLieu.length > 0 || dangGoi) && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
            {anh.map((u, i) => (
              <span key={i} className="gsb-anh-nho">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={u} alt="" />
                <button type="button" onClick={() => setAnh((c) => c.filter((_, k) => k !== i))} aria-label={L('Bỏ ảnh', 'Remove image')}><X size={11} /></button>
              </span>
            ))}
            {taiLieu.map((t, i) => (
              <span key={t.ten + i} className="gsb-chip"><FileText size={13} /><span className="gsb-chip-chu" style={{ maxWidth: 180 }}>{t.ten}</span><button type="button" onClick={() => setTaiLieu((c) => c.filter((_, k) => k !== i))} aria-label={L('Bỏ tệp', 'Remove file')}><X size={12} /></button></span>
            ))}
            {dangGoi && <span className="gsb-cho"><Loader2 size={14} className="animate-spin" /> {L('Đang xử lý…', 'Processing…')}</span>}
          </div>
        )}
        <div className="gsb-o">
          <input ref={tepRef} type="file" multiple accept={FILE_ACCEPT} hidden onChange={(e) => { const fs = Array.from(e.target.files || []); e.target.value = ''; if (fs.length) void themTep(fs); }} />
          <button type="button" className="gsb-nut-anh" onClick={() => tepRef.current?.click()} disabled={isStreaming || dangGoi} aria-label={L('Đính kèm ảnh, tệp hoặc .zip', 'Attach images, files or a .zip')} title={L('Đính kèm ảnh, tệp hoặc .zip (hoặc kéo thả cả folder, dán ảnh)', 'Attach images, files or a .zip (or drop a folder, paste an image)')}><Paperclip size={17} /></button>
          <textarea ref={inputRef} value={input} rows={1} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown} onPaste={nhanDan} onFocus={lamMoiNguCanh} placeholder={modalMessages.length ? L('Hỏi tiếp…', 'Ask a follow-up…') : L('Hỏi CuongMini…', 'Ask CuongMini…')} aria-label={L('Câu hỏi cho CuongMini', 'Question for CuongMini')} />
          <button type="button" className="gsb-nut-gui" onClick={isStreaming ? stopStreaming : () => void handleSend(input)} disabled={!isStreaming && (!coGi || dangGoi)} aria-label={isStreaming ? L('Dừng trả lời', 'Stop generating') : L('Gửi', 'Send')} title={isStreaming ? L('Dừng trả lời', 'Stop generating') : L('Gửi', 'Send')}>
            {isStreaming ? <span style={{ width: 11, height: 11, borderRadius: 2, background: 'currentColor' }} /> : <Send size={16} />}
          </button>
        </div>
        <div className="cmk-duoi">
          <ChonModel khoa={isStreaming} />
          {/* CuongMini hiểu "phần này", "bước này" theo đúng thứ này. Bấm để KHÔNG gửi cho câu kế tiếp. */}
          {ncXem && (
            <button type="button" className="cmk-xem" onClick={() => datTatNguCanh((v) => !v)} aria-pressed={!tatNguCanh}
              title={tatNguCanh ? L('Câu kế tiếp sẽ không gửi ngữ cảnh trang. Bấm để gửi lại.', 'Your next message will not include page context. Click to include it again.') : ncXem.chan ? L('Đang trong giờ thi: trang không gửi nội dung đề cho CuongMini.', 'Timed exam: the page does not share questions with CuongMini.') : L('CuongMini biết bạn đang xem gì ở đây. Bấm để không gửi cho câu kế tiếp.', 'CuongMini knows what you are viewing. Click to leave it out of your next message.')}>
              {tatNguCanh ? <EyeOff size={13} aria-hidden /> : <MapPin size={13} aria-hidden />}<span>{ncXem.chan ? L('Không gửi đề thi', 'Exam not shared') : nhanChip(ncXem, laEn)}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  ));
}
