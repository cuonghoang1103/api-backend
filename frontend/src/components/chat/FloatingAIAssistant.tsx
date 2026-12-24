'use client';

import { useLopHtml } from '@/hooks/useLopHtml';
import { useState, useEffect, useCallback, useRef } from 'react';
import { usePreferencesStore } from '@/store/preferencesStore';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { datNhac, dien, laKhuya } from '@/components/cuongmini/giacQuan';
import { hienCuongMini, hienLaiMotLan } from '@/components/cuongmini/anHien';
import { useNutNoiStore } from '@/components/cuongmini/nutNoiStore';
import dynamic from 'next/dynamic';
import { CuongMiniRobot, type CamXucCuongMini } from '@/components/cuongmini/CuongMiniRobot';
import { KHACH_GHE_BAT } from '@/components/cuongmini/ban/lichKhach';
import { useChatStore } from '@/store/chatStore';
import { useMusicStore } from '@/store/musicStore';
import { useReduceAnimations } from '@/hooks/useIsTouch';
import { useTranslation } from '@/hooks/useTranslation';
import ChatModal from './ChatModal';
import { useGiaSuBaiStore } from '@/store/giaSuBaiStore';
import { useHoiCuongMiniStore } from '@/store/hoiCuongMiniStore';


/** Bạn ở làng pixel thỉnh thoảng ghé chơi cạnh robot. Công tắc ở ban/lichKhach.ts; tắt thì không tải gì. */
const KhachGhe = dynamic(() => import('@/components/cuongmini/ban/KhachGhe').catch(() => ({ default: () => null })), { ssr: false });

const IDLE_MESSAGES = [
  'Bạn cần hỗ trợ gì không?',
  'Mình có thể giúp gì cho bạn?',
  'Chào bạn! Hỏi mình nhé',
  'Có gì mình có thể giúp?',
];
const IDLE_MESSAGES_EN = ['Need any help?', 'How can I help?', 'Hi! Ask me anything', 'Anything I can help with?'];

/** Chữ của nút nổi (07/12/2026 — trước đây cứng tiếng Việt cả ở giao diện EN). */
const CHU_FAB = {
  vi: {
    moLai: 'Hiện lại CuongMini', khuya: 'Khuya rồi, nghỉ sớm mai học tiếp nhé', ruHoc: 'Mấy hôm chưa học rồi, mình học một bài nhé?',
    moHoc: 'Mở CuongMini — gia sư bài học (phím A)', hoiHoc: 'Hỏi CuongMini về bài này (phím A)',
    mo: 'Mở trợ lý CuongMini', troLy: 'Trợ lý CuongMini',
  },
  en: {
    moLai: 'Show CuongMini again', khuya: 'It is late. Rest now and continue tomorrow.', ruHoc: 'It has been a few days. Shall we do one lesson?',
    moHoc: 'Open CuongMini — lesson tutor (key A)', hoiHoc: 'Ask CuongMini about this lesson (key A)',
    mo: 'Open the CuongMini assistant', troLy: 'CuongMini assistant',
  },
};

/** Trang mà trên màn cảm ứng robot sẽ che ô nhập, trình soạn, bàn chơi hoặc nút chính ở đáy. */
const DT_CHE = /^\/(?:messages|voice|voice-mini|interview|vo|xuong-remix|music|checkout|cart|cv|simulation|(?:maker|net|cpu|os|dev)-lab)(?:\/|$)|^\/games\/.|^\/code-lab\/[^/]+\/[^/]+|\/(?:tro-choi|viet-chu)(?:\/|$)|^\/exam\/(?:phong|mo-phong|attempt)\//;
const NGAY = 86_400_000; const docSo = (k: string) => { try { return Number(localStorage.getItem(k)) || 0; } catch { return Date.now(); } }; const ghiSo = (k: string) => { try { localStorage.setItem(k, String(Date.now())); } catch { /* chế độ riêng tư */ } };

export default function FloatingAIAssistant() {
 // /creator is a full-screen workspace with its own topbar
 // and editor chrome. The floating AI bubble would cover
 // bottom-right of the editor's autosave indicator and
 // the platform-post publish toggles, so hide it there.
 // /admin: the customer-facing AI bubble has no business on admin
 // surfaces, and at z-100 it floated over admin modals' bottom-right
 // action buttons (blocked snippet creation in /admin/exp-hub,
 // 2026-07-06) — hide it there too.
 const pathname = usePathname();
 const isLanding = pathname === '/';
 const { locale } = useTranslation();
 const chu = CHU_FAB[locale === 'en' ? 'en' : 'vi'];
 const idleMessages = locale === 'en' ? IDLE_MESSAGES_EN : IDLE_MESSAGES;
 // On MOBILE, show the AI bubble only on the home feed ('/') — on every other
 // page it covered content/action buttons (user request 2026-07-09). Desktop
 // is unaffected. Uses matchMedia (a plain call, not a hook) so the value is
 // available synchronously during render.
 // ⚠️ NGOẠI LỆ: trang BÀI HỌC vẫn hiện trên điện thoại (15/09/2026). Robot ở
 // đó là lối tắt tới gia sư của chính bài đang học, và màn hình càng nhỏ thì
 // quãng cuộn xuống mục gia sư cuối bài càng dài — tức chỗ nó CẦN nhất lại
 // đang là chỗ duy nhất nó bị ẩn. `dangHocBai` do `CourseTutor` ghi vào kho
 // khi bài được mở, nên ngoại lệ này chỉ mở đúng lúc đang học.
 //
 // ⚠️ 17/11/2026: nhận trang học theo ĐƯỜNG DẪN trước, kho `bai` chỉ là đường phụ. `bai` do `CourseTutor` ghi SAU khi
 // khoá + bài tải xong, nên chỉ dựa vào nó thì trên máy cảm ứng nút bị ẩn suốt lúc tải rồi mới bật ra — một phần của
 // lỗi "icon hiện rồi biến" (docs/so-loi.md).
 const laTrangHoc = /^\/courses\/[^/]+\/learn(?:\/|$)/.test(pathname ?? '');
 const dangHocBai = !!useGiaSuBaiStore((st) => st.bai) || laTrangHoc;
 // 24/12/2026 (chủ web: "xuất hiện ở tất cả mọi trang chứ?"): điện thoại cũng có robot, trừ các trang mà góc dưới phải là ô nhập, bàn phím,
 // trình soạn hay nút của trang (DT_CHE). Đang cuộn xuống đọc thì nó lùi ra ngoài mép, cuộn lên là trở lại (globals.css, `data-dt`).
 const hiddenOnMobile =
   !dangHocBai && DT_CHE.test(pathname ?? '') &&
   typeof window !== 'undefined' &&
   window.matchMedia?.('(pointer: coarse)')?.matches;
 // Whether to hide the bubble on this route. We must NOT `return null` here:
 // this component is mounted in the root layout and persists across
 // client-side navigation, so an early return BEFORE the hooks below would
 // change the hook count between renders (e.g. '/' → '/admin') and throw
 // React error #310 "rendered fewer hooks than expected". Compute the flag
 // now, call every hook unconditionally, then bail out just before the JSX.
 // `/nhung-video`: khung nhung TRAN cho lop phu cua app desktop, chi co dung
 // mot iframe lap kin man hinh. Bong bong tro ly ve de len giua video.
 // Công tắc của người dùng (Cài đặt → Giao diện), đồng bộ theo tài khoản.
 // `!== false` chứ không `!!`: người dùng cũ chưa có khoá này, coi "thiếu" là
 // tắt thì bản cập nhật làm trợ lý biến mất với tất cả họ.
 const nguoiDungBat = usePreferencesStore((st) => st.hienTroLy) !== false;
 const anTheoTrang = Boolean(
   pathname?.startsWith('/creator') || pathname?.startsWith('/admin')
   || pathname?.startsWith('/nhung-video')
   // Studio has its own project CTA; the floating tutor obscures the exhibit.
   || pathname === '/about/studio' || pathname?.startsWith('/about/studio/case/')
   // CT Work có trợ lý AI riêng trong dự án (đợt 4); robot nổi đè lên board.
   || pathname === '/work' || pathname?.startsWith('/work/')
   // Sổ tay có nút "Hỏi ghi chú" riêng ở đúng góc này; robot đè lên nó (26/09).
   || pathname === '/notes' || pathname?.startsWith('/notes/')
   // IELTS có gia sư riêng neo đúng góc phải; robot nổi che nút Gửi của nó.
   || pathname?.endsWith('/ielts') || pathname?.endsWith('/dekiru')
   // Phòng thi máy tính / Flashcards / Sổ lỗi IELTS (07/10/2026): robot che nút ◀ ▶ và ô số câu ở thanh dưới.
   || /\/ielts\/(thi-may|the-tu|so-loi)$/.test(pathname ?? '')
   // 📷 Sách gốc có khung gia sư theo trang ở cột phải — robot che ô gõ câu hỏi.
   || pathname?.endsWith('/dekiru/sach-goc')
   // Chính trang /chat (giao diện kiểu Claude 09/11/2026): robot nổi đè lên nút Gửi/chọn model ở góc phải ô soạn.
   || pathname === '/chat'
   || hiddenOnMobile,
 );
 const hidden = anTheoTrang || !nguoiDungBat;
 useEffect(() => { if (!nguoiDungBat) hienLaiMotLan(); }, [nguoiDungBat]);

 // Selector RIÊNG từng trường: `useChatStore()` trần đăng ký cả kho chat, nên MỖI mẩu chữ AI chảy về ở bất kỳ đâu
 // cũng vẽ lại nút này (và trước 17/11 còn khởi động lại vòng nhún framer của nó — robot giật).
 const isStreaming = useChatStore((s) => s.isStreaming);
 // When a track is loaded the mobile music bar sits above the bottom nav;
 // lift the robot above the bar too so it never overlaps it (mobile only —
 // see `.ai-robot-fab` in globals.css). 84px ≈ the mini-bar's height.
 const musicActive = useMusicStore((s) => !!s.currentTrack);
 // Máy cảm ứng / giảm chuyển động: CuongMini đứng yên (CSS `prefers-reduced-motion` lo phần còn lại).
 const reduceAnim = useReduceAnimations();

  const [isOpen, setIsOpen] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipMessage, setTooltipMessage] = useState('');
  const [hover, setHover] = useState(false);
  /** Vừa bấm ⇒ CuongMini nhảy tưng một nhịp. */
  const [vuaBam, setVuaBam] = useState(false);
  /** Mờ dần khi xuất hiện — CHỈ lần đầu trong một lần tải trang (xem chú thích ở JSX). */
  const [lanDau, setLanDau] = useState(() => { const l = !daHienLanDau; daHienLanDau = true; return l; });
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tooltipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** Câu trả lời đã có chữ chưa: chưa thì nghĩ, có rồi thì viết. Chỉ là một cờ nên chữ chảy về không vẽ lại nút. */
  const coChu = useChatStore((s) => { const ds = s.messages.__modal__; const c = ds?.[ds.length - 1]; return c?.role === 'assistant' && !!c.content; });
  const mood: CamXucCuongMini = isStreaming ? (coChu ? 'noi' : 'nghi') : vuaBam ? 'vui' : 'thuong';

  /*
   * ── Nút nổi CÓ MẶT hay không: báo cho kho gia sư ──
   * "Hỏi phần này" ở mục lục video mở KHUNG ROBOT khi nút này đang hiện; người dùng đã ẩn trợ lý (hoặc trang ẩn nó)
   * thì mục gia sư cuối bài tự cuộn tới thay. Thiếu cờ này thì bấm "Hỏi phần này" lúc trợ lý bị ẩn là không có gì xảy ra.
   */
  const datRobotSan = useGiaSuBaiStore((s) => s.datRobotSan);
  const sanSang = !hidden;
  useEffect(() => {
    datRobotSan(sanSang);
    return () => datRobotSan(false);
  }, [sanSang, datRobotSan]);

  /** Lớp mùa chỉ cho robot trên nút diễn trò khi nút đang rảnh. */
  const datBan = useNutNoiStore((s) => s.datBan);
  useEffect(() => { datBan(isOpen || isStreaming || vuaBam); return () => datBan(false); }, [isOpen, isStreaming, vuaBam, datBan]);

  const nhacChay = useMusicStore((s) => s.isPlaying); useEffect(() => { datNhac(nhacChay); }, [nhacChay]);
  /* Nhắc nhẹ, mỗi loại một lần một ngày: sau 23 giờ thì nhắc nghỉ; từng học mà ba ngày rồi chưa quay lại thì rủ học. Không nhắc giữa bài học. */
  useEffect(() => {
    if (laTrangHoc) { ghiSo('cm.hocCuoi'); return undefined; } if (hidden || isOpen || isLanding) return undefined; let b = 0;
    const a = window.setTimeout(() => {
      const nay = Date.now(); const hoc = docSo('cm.hocCuoi'); const viec = laKhuya() && nay - docSo('cm.nhacKhuya') > NGAY / 2 ? 'khuya' : hoc && nay - hoc > 3 * NGAY && nay - docSo('cm.nhacHoc') > NGAY ? 'ruHoc' : null;
      if (!viec || document.hidden) return; ghiSo(viec === 'khuya' ? 'cm.nhacKhuya' : 'cm.nhacHoc'); dien(viec); setTooltipMessage(chu[viec]); setShowTooltip(true); b = window.setTimeout(() => setShowTooltip(false), 7000);
    }, 25_000);
    return () => { window.clearTimeout(a); window.clearTimeout(b); };
  }, [laTrangHoc, hidden, isOpen, isLanding, chu]);

  const scheduleTooltip = useCallback(() => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    if (tooltipTimerRef.current) clearTimeout(tooltipTimerRef.current);
    setShowTooltip(false);
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('ui-v2')) {
      return;
    }

    idleTimerRef.current = setTimeout(() => {
      const msg = idleMessages[Math.floor(Math.random() * idleMessages.length)];
      setTooltipMessage(msg);
      setShowTooltip(true);
      tooltipTimerRef.current = setTimeout(() => setShowTooltip(false), 5000);
    }, 6000 + Math.random() * 2000);
  }, [idleMessages]);

  useEffect(() => {
    // On routes where the bubble is hidden, don't schedule idle tooltips —
    // otherwise a pending tooltip could flash the instant we navigate back to
    // a visible route. (The hook itself still runs; only its body is gated.)
    // Trang học: KHÔNG hiện câu mời ngẫu nhiên — người học đang xem video, một bong bóng bật lên mỗi 6–8 s là đúng thứ
    // "hiện rồi biến" làm phiền nhất.
    if (hidden || isLanding || isOpen || laTrangHoc) {
      setShowTooltip(false);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      if (tooltipTimerRef.current) clearTimeout(tooltipTimerRef.current);
      return;
    }
    scheduleTooltip();
    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      if (tooltipTimerRef.current) clearTimeout(tooltipTimerRef.current);
    };
  }, [hidden, isLanding, isOpen, laTrangHoc, scheduleTooltip]);

  const handleMouseEnter = () => {
    setHover(true);
    if (!isOpen) {
      setShowTooltip(false);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      if (tooltipTimerRef.current) clearTimeout(tooltipTimerRef.current);
    }
  };

  const handleMouseLeave = () => {
    setHover(false);
    if (!isOpen && !laTrangHoc) scheduleTooltip();
  };

  const handleOpen = () => {
    setIsOpen(true);
    setShowTooltip(false);
    setVuaBam(true);
    window.setTimeout(() => setVuaBam(false), 950);
  };

  /* Bấm robot ở chỗ đứng của trang chủ ⇒ mở khung. */
  const moLan = useNutNoiStore((s) => s.moLan); const daMoLan = useRef(moLan); const choTrang = useNutNoiStore((s) => s.manDay > 0 || s.coCanh || (s.choTrang && !s.coSan && (isLanding || pathname === '/language'))); // cảnh theo mùa thì nhường ở mọi trang
  useEffect(() => { if (moLan === daMoLan.current) return; daMoLan.current = moLan; setIsOpen(true); }, [moLan]);

  /* "Hỏi phần này" / "Hỏi slide này" / phím tắt ⇒ mở khung (ChatModal tự chuyển về chế độ gia sư). */
  const moYeuCau = useGiaSuBaiStore((s) => s.moYeuCau);
  const daThayYeuCau = useRef(moYeuCau);
  useEffect(() => {
    if (moYeuCau === daThayYeuCau.current) return;
    daThayYeuCau.current = moYeuCau;
    if (sanSang) { setIsOpen(true); setShowTooltip(false); }
  }, [moYeuCau, sanSang]);

  /* "Hỏi CuongMini" từ trang khác (Từ điển lệnh…) ⇒ mở khung; ChatModal tự điền câu hỏi vào ô nhập. */
  const lanHoiNgoai = useHoiCuongMiniStore((s) => s.yeuCau);
  const daThayHoiNgoai = useRef(lanHoiNgoai);
  useEffect(() => {
    if (lanHoiNgoai === daThayHoiNgoai.current) return;
    daThayHoiNgoai.current = lanHoiNgoai;
    if (sanSang) { setIsOpen(true); setShowTooltip(false); }
  }, [lanHoiNgoai, sanSang]);

  // Note: the messaging widget sits above the AI robot (bottom-24 vs
  // bottom-6), so they don't overlap and the AI robot stays put.

  const handleClose = () => {
    if (document.activeElement?.closest('[data-cm-chat]')) document.querySelector<HTMLElement>('.cmr-fab')?.focus({ preventScroll: true });
    setIsOpen(false);
    if (!isLanding && !laTrangHoc) scheduleTooltip();
  };

  useLopHtml('co-robot', !hidden);

  // Route-based hide happens HERE — after every hook has run — so the hook
  // order stays identical whether or not the bubble is shown (see `hidden`).
  if (hidden) return !anTheoTrang && !nguoiDungBat ? <button type="button" className="cm-vet" onClick={hienCuongMini} aria-label={chu.moLai} title={chu.moLai} /> : null;

  /*
   * ⚠️⚠️ NÚT NỔI PHẢI ĐỨNG YÊN MỘT CHỖ, MỘT HÌNH (17/11/2026 — "icon hiện rồi biến").
   *
   * Ba thứ từng làm nó chớp tắt, đều đã gỡ:
   *   1. Đổi ẢNH: `robot-avatar.png` → Lottie khi rê chuột / khi AI trả lời. `LottieClient` vẽ một ô `visibility:hidden`
   *      ở lần vẽ đầu rồi `next/dynamic` trả `null` tới khi chunk lottie-web (~300 KB) về ⇒ con robot BIẾN MẤT một
   *      nhịp rồi hiện lại thành hình khác. Nay là SVG CuongMini nội tuyến — không có gì phải tải.
   *   2. Bật vào từ 0: `motion.div initial={{ scale: 0, opacity: 0 }}` + trễ 0,5 s chạy lại MỖI LẦN nút gắn lại
   *      (ẩn/hiện theo trang, máy cảm ứng chờ kho `bai`). Nay chỉ mờ dần MỘT lần mỗi lần tải trang (`daHienLanDau`).
   *   3. Máy cảm ứng: nút trên trang học chỉ hiện SAU khi `CourseTutor` gắn xong và ghi `bai` vào kho — tức là ẩn suốt
   *      lúc tải khoá rồi mới bật ra. Nay nhận trang học theo ĐƯỜNG DẪN (`laTrangHoc`), biết ngay từ lần vẽ đầu.
   */
  return (
    <>
      <div
        className={`ai-robot-fab fixed bottom-6 right-6 z-[100] ${lanDau && !reduceAnim ? 'cmr-fab-vao' : ''}`}
        onAnimationEnd={(e) => { if (e.target === e.currentTarget) setLanDau(false); }}
        data-dt={dangHocBai ? undefined : ''}
        /* Chỗ đứng ở trang chủ đang thấy ⇒ ẩn chứ không gỡ: dựng lại cả robot giữa lúc cuộn làm khựng khung hình. */
        style={{ ['--music-offset' as string]: musicActive ? '84px' : '0px', display: choTrang ? 'none' : undefined } as React.CSSProperties}
      >
        {/* Tooltip bubble */}
        <AnimatePresence>
          {showTooltip && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 10, x: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 10, x: 10 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              // pointer-events-none: the bubble is purely decorative — with
              // default pointer events it silently swallowed clicks meant
              // for UI underneath (e.g. the admin exp-hub modal's Tạo/Lưu
              // buttons, 2026-07-06).
              className="ai-fab-bubble pointer-events-none absolute bottom-full right-0 mb-3 whitespace-nowrap"
            >
              <div className="relative bg-darkcard border border-neon-violet/30 rounded-2xl px-4 py-2.5 shadow-2xl shadow-neon-violet/10">
                <div className="absolute -bottom-2 right-6 w-4 h-4 bg-darkcard border-r border-b border-neon-violet/30 transform rotate-45" />
                <p className="text-sm text-text-secondary relative z-10">{tooltipMessage}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="group/rb relative flex flex-col items-end">
          {/* Không có nút X cạnh robot: bấm nhầm là mất (24/12/2026). Ẩn ở menu "⋯" của khung hoặc Cài đặt → Giao diện. */}
          <button
            type="button"
            onClick={handleOpen}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) setHover(true); }}
            onBlur={() => setHover(false)}
            className="cmr-fab relative flex h-20 w-20 cursor-pointer items-center justify-center rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-neon-violet"
            aria-label={laTrangHoc ? chu.moHoc : chu.mo}
            title={laTrangHoc ? chu.hoiHoc : chu.troLy}
          >
            {/* Khung chat đang mở: đầu khung đã có CuongMini, con trên nút đứng yên. */}
            <CuongMiniRobot mood={isOpen ? 'thuong' : mood} tinh={isOpen && !vuaBam} size={66} hover={hover && !reduceAnim && !isOpen} chopMat={!reduceAnim} />
          </button>

        </div>
      </div>

      {KHACH_GHE_BAT && <KhachGhe duong={pathname || '/'} />}

      {/* Chat Modal */}
      <AnimatePresence>
        {isOpen && <ChatModal onClose={handleClose} />}
      </AnimatePresence>
    </>
  );
}

/** Nút nổi đã hiện ít nhất một lần trong lần tải trang này ⇒ những lần gắn lại sau không mờ dần nữa. */
let daHienLanDau = false;
