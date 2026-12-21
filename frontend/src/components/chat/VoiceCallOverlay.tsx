'use client';

/**
 * "Gọi cho CuongMini" — nói chuyện bằng giọng thay vì gõ chữ.
 *
 * Vòng lặp: NGHE → NGHĨ → NÓI → nghe tiếp. Mỗi lượt vẫn đi qua đúng đường
 * `sendMessage` của khung chat, nên cuộc gọi được lưu vào chính phiên trò
 * chuyện đó — gọi xong đóng lại là thấy toàn bộ nội dung dạng chữ.
 *
 * Ba quyết định đáng ghi lại:
 *
 * 1. **Nghe bằng trình duyệt trước, máy chủ sau.** `SpeechRecognition` có sẵn
 *    trong Chrome/Cốc Cốc/Edge: miễn phí, độ trễ gần bằng không, không gửi
 *    tiếng nói đi đâu cả. Safari/Firefox không có nó → lùi về thu âm rồi gửi
 *    `POST /ai/stt` (Whisper của Groq, dùng lại khoá sẵn có). Đường lùi là chỗ
 *    lỗi hay nấp, nên nó có nút bấm riêng ("Giữ để nói") chứ không tự chạy ngầm.
 *
 * 2. **Cắt lời được.** Chạm vào vòng tròn lúc máy đang nói là nó im ngay và
 *    chuyển sang nghe. Trợ lý giọng nói mà không cắt lời được thì mỗi lần nó
 *    hiểu sai là người dùng phải ngồi nghe hết.
 *
 * 3. **Im lặng KHÔNG phải lỗi.** Nghe hụt vài lần đầu là chuyện thường (mic
 *    chưa sẵn, người dùng còn nghĩ). Ba lần liên tiếp không nghe thấy gì thì
 *    dừng vòng lặp và chờ người dùng chạm — vòng lặp tự quay mãi vừa tốn pin
 *    vừa làm đèn mic nhấp nháy không dứt.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Mic, MicOff, PhoneOff, Volume2, VolumeX, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useSpeech } from '@/hooks/useSpeech';
import { dangPhatEl } from '@/lib/giongEl';
import { useMicLevel } from '@/hooks/useMicLevel';
import type { ChatSkin } from '@/store/chatSkinStore';
import { useL } from '@/components/chat/useL';

type Phase = 'idle' | 'listening' | 'thinking' | 'speaking' | 'blocked';
type Lang = 'VI' | 'EN';

const PHASE_LABEL: Record<Phase, { vi: string; hint: string }> = {
  idle: { vi: 'Chạm để nói', hint: 'Chạm vào vòng tròn rồi nói' },
  listening: { vi: 'Đang nghe…', hint: 'Nói xong cứ im, mình tự hiểu là hết câu' },
  thinking: { vi: 'Đang nghĩ…', hint: '' },
  speaking: { vi: 'CuongMini đang nói…', hint: 'Chạm để cắt lời' },  // đổi động bên dưới khi bật chen giọng
  blocked: { vi: 'Không dùng được mic', hint: 'Cho phép micro trong trình duyệt rồi thử lại' },
};

/** Số lần nghe hụt liên tiếp trước khi dừng vòng lặp và chờ người dùng chạm. */
const MAX_SILENT_ROUNDS = 3;

export default function VoiceCallOverlay({
  open,
  onClose,
  onAsk,
  skin = 'terminal',
  renderMascot,
  brand,
}: {
  open: boolean;
  onClose: () => void;
  /** Gửi câu vừa nghe được vào đúng luồng chat; trả về câu trả lời đã hoàn tất. */
  onAsk: (text: string) => Promise<string>;
  skin?: ChatSkin;
  /** Linh vật thay cho logo tròn giữa màn (trang /chat dùng gấu trúc CuongMini). Nhận trạng thái hiện tại. */
  renderMascot?: (o: { dangNghi: boolean; dangNoi: boolean }) => React.ReactNode;
  /** Chữ ở góc trên trái (mặc định "cuongthai.com"). */
  brand?: React.ReactNode;
}) {
  const L = useL();
  const isStudio = skin === 'studio';
  const reduceMotion = useReducedMotion();
  const {
    speak, stopSpeak, speaking, ttsSupported,
    listen, stopListen, sttSupported,
    startRecording, stopRecording, recording, recordSupported,
  } = useSpeech();

  const [phase, setPhase] = useState<Phase>('idle');
  const [lang, setLang] = useState<Lang>('VI');
  const [muted, setMuted] = useState(false);       // tắt tiếng CuongMini
  const [micOff, setMicOff] = useState(false);     // tạm dừng nghe
  const [heard, setHeard] = useState('');          // câu người dùng vừa nói
  const [reply, setReply] = useState('');          // câu trả lời đang/đã đọc
  const [uploading, setUploading] = useState(false);

  const silentRounds = useRef(0);
  const wasSpeaking = useRef(false);
  const closedRef = useRef(false);
  /*
   * 10/11/2026 — "CuongMini chỉ nói được một chữ rồi im". Ngoài tiếng loa lọt vào bộ ngắt lời (xem NGẮT LỜI BẰNG GIỌNG),
   * còn một đường thứ hai: hẹn giờ "thử nghe lại" của một lượt nghe CŨ (báo no-speech) bắn ra GIỮA LÚC trợ lý đang
   * nói ⇒ mở nhận dạng giọng ⇒ nó nghe chính cái loa ⇒ gửi câu đó thành câu hỏi mới ⇒ `speak()` mới gọi
   * `speechSynthesis.cancel()` ⇒ câu đang đọc bị cắt. Đo bằng bộ thử headless: pha về "đang nghe" sau ~600ms đọc.
   * Chặn bằng: số thứ tự lượt nghe (kết quả/lỗi của lượt cũ bị bỏ qua), huỷ hẹn giờ khi bắt đầu hỏi, và KHÔNG mở
   * nghe khi đang nghĩ hoặc loa còn đang đọc.
   */
  const phaseRef = useRef<Phase>('idle');
  phaseRef.current = phase;
  const luotNghe = useRef(0);
  const henNgheLai = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // ── Dừng mọi thứ khi đóng ─────────────────────────────────────
  const hangUp = useCallback(() => {
    closedRef.current = true;
    clearTimeout(henNgheLai.current);
    luotNghe.current += 1;
    stopListen();
    stopSpeak();
    setPhase('idle');
    onClose();
  }, [onClose, stopListen, stopSpeak]);

  useEffect(() => {
    if (open) { closedRef.current = false; return; }
    // Đóng bằng bất cứ đường nào (Esc, nút, đổi trang) cũng phải tắt mic + loa.
    closedRef.current = true;
    stopListen();
    stopSpeak();
  }, [open, stopListen, stopSpeak]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') hangUp(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, hangUp]);

  // ── Một lượt: nghe → hỏi → đọc câu trả lời ────────────────────
  const ask = useCallback(async (text: string) => {
    // Từ đây tới khi đọc xong: không lượt nghe nào (cũ hay hẹn giờ) được chen vào.
    clearTimeout(henNgheLai.current);
    luotNghe.current += 1;
    stopListen();
    phaseRef.current = 'thinking';
    setHeard(text);
    setReply('');
    setPhase('thinking');
    try {
      const answer = await onAsk(text);
      if (closedRef.current) return;
      setReply(answer);
      if (!answer.trim()) { setPhase('idle'); return; }
      if (muted || !ttsSupported) { setPhase('idle'); return; }
      setPhase('speaking');
      speak(answer, lang);
    } catch {
      if (closedRef.current) return;
      toast.error(L('Không gửi được câu hỏi', 'Could not send the question'));
      setPhase('idle');
    }
  }, [onAsk, muted, ttsSupported, speak, lang, stopListen]);

  const beginListening = useCallback(() => {
    if (closedRef.current || micOff) return;
    if (!sttSupported) { setPhase('idle'); return; } // đường lùi: nút "Giữ để nói"
    // Đang nghĩ, hoặc loa còn đang đọc ⇒ KHÔNG mở nghe (nó sẽ nghe chính câu trả lời). Đọc xong, effect bên dưới tự gọi lại.
    if (phaseRef.current === 'thinking') return;
    if (typeof window !== 'undefined' && (window.speechSynthesis?.speaking || dangPhatEl())) return;
    clearTimeout(henNgheLai.current);
    stopListen();   // lượt nhận dạng đang chạy (nếu có) phải dừng trước — không để hai lượt cùng nghe
    const toi = ++luotNghe.current;
    phaseRef.current = 'listening';
    setPhase('listening');
    listen(
      lang,
      (text) => { if (toi !== luotNghe.current) return; silentRounds.current = 0; void ask(text); },
      (code) => {
        if (closedRef.current || toi !== luotNghe.current) return;
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          setPhase('blocked');
          return;
        }
        // 'no-speech' / 'aborted': im lặng là chuyện thường, thử lại vài lần.
        silentRounds.current += 1;
        if (silentRounds.current >= MAX_SILENT_ROUNDS) { setPhase('idle'); return; }
        henNgheLai.current = setTimeout(() => { if (!closedRef.current && toi === luotNghe.current) beginListening(); }, 600);
      },
    );
  }, [ask, lang, listen, stopListen, micOff, sttSupported]);

  // Mở cuộc gọi → nghe ngay (nếu trình duyệt nghe được).
  useEffect(() => {
    if (!open) return;
    silentRounds.current = 0;
    setHeard(''); setReply('');
    if (sttSupported) beginListening();
    else setPhase('idle');
    // chỉ chạy khi mở
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Đọc xong → nghe tiếp. Bám vào lượt CHUYỂN true→false của `speaking`:
  // `speak()` có thể phải chờ nạp danh sách giọng nên cờ chưa bật ngay,
  // đọc thẳng `!speaking` sẽ quay về nghe khi máy còn chưa kịp mở miệng.
  useEffect(() => {
    if (wasSpeaking.current && !speaking && phase === 'speaking' && !closedRef.current) {
      beginListening();
    }
    wasSpeaking.current = speaking;
  }, [speaking, phase, beginListening]);

  // ── Chạm vòng tròn: cắt lời / bắt đầu nghe ────────────────────
  /*
   * ĐO BIÊN ĐỘ GIỌNG THẬT để vòng sáng nở theo tiếng nói.
   *
   * ⚠️ Phải mở một luồng micro RIÊNG chỉ để đo. Đường chính dùng
   * `SpeechRecognition` của trình duyệt, và nó KHÔNG nhả luồng âm thanh ra
   * cho ai — không có cách nào đọc biên độ từ đó.
   *
   * Luồng này đóng ngay khi thôi nghe: để nó sống thì đèn micro của máy vẫn
   * sáng sau khi người dùng đã ngừng nói, và họ có mọi lý do để nghĩ app
   * đang nghe lén.
   */
  const { level: mucGiong, batDau: doGiong, dungLai: thoiDo } = useMicLevel();
  const [chenBangGiong, datChenBangGiong] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.localStorage.getItem('ct-chen-giong') !== 'tat';
  });

  useEffect(() => {
    // Mở cả khi ĐANG NÓI: đó là lúc cần nghe xem người dùng có chen lời không.
    if (phase !== 'listening' && phase !== 'speaking') { thoiDo(); return; }
    let song = true;
    let luong: MediaStream | null = null;
    /* Khai RÕ ràng buộc: khử vọng âm + lọc ồn BẬT, tự khuếch đại TẮT — AGC kéo tiếng loa vọng (nhỏ) lên gần bằng giọng
       người, đúng thứ làm bộ ngắt lời bằng giọng tưởng người dùng đang nói (10/11/2026). */
    void navigator.mediaDevices?.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false } })
      .then((s) => {
        if (!song) { s.getTracks().forEach((t) => t.stop()); return; }
        luong = s;
        doGiong(s);
      })
      .catch(() => { /* không đo được thì thôi — hoạt hình lùi về nhịp đều */ });
    return () => {
      song = false;
      thoiDo();
      luong?.getTracks().forEach((t) => t.stop());
    };
  }, [phase, doGiong, thoiDo]);

  /**
   * NGẮT LỜI BẰNG GIỌNG — nói chen vào là trợ lý im ngay, không phải chạm.
   *
   * ⚠️ MICRO NGHE THẤY CHÍNH CÁI LOA. Giọng đọc là `speechSynthesis` của HỆ ĐIỀU HÀNH — nó phát thẳng ra loa, KHÔNG
   * đi qua đường âm thanh WebRTC của trình duyệt, nên `echoCancellation` gần như không khử được nó. Bản cũ dùng ngưỡng
   * CỐ ĐỊNH 0.05 giữ 250ms ⇒ tiếng loa lọt vào micro vượt ngưỡng ngay từ đầu ⇒ trợ lý tự cắt lời sau đúng một từ rồi
   * chuyển sang nghe trong im lặng (người dùng báo 10/11/2026: "chỉ nói được một chữ rồi tắt").
   *
   * Nay — chỉ coi là CHEN LỜI khi tiếng vượt hẳn "nền vọng" của chính lúc trợ lý đang nói:
   *   1. Micro được mở LẠI mỗi lần bắt đầu nói; ~0,3 s đầu khử vọng/lọc ồn chưa hội tụ nên tiếng loa lọt vào to
   *      (đo bằng micro giả: 0.045 ⇒ 0.015 sau khi hội tụ) — đó chính là lúc bản cũ cắt lời. Bỏ qua 300ms đầu.
   *   2. 300–900ms: đo NỀN = trung bình mức tiếng (không lấy max — max dính đợt vọt lúc mở micro).
   *   3. Sau đó: nền trôi chậm theo các mẫu DƯỚI ngưỡng (giọng người chen vào không bị nuốt vào nền).
   *   4. Ngưỡng = max(0.06, nền × 2.5 + 0.02). Bộ tích luỹ RÒ: trên ngưỡng ⇒ cộng thời gian, dưới ⇒ trừ một nửa; đủ
   *      350ms ⇒ chen lời. Giọng thật có quãng nghỉ giữa âm tiết — đòi "liên tục" thì không bao giờ bắt được.
   * Vẫn có công tắc tắt: một trợ lý tự ngắt lời mình còn khó dùng hơn một trợ lý không ngắt được.
   */
  const NGUONG_TOI_THIEU = 0.06;
  const HE_SO_NEN = 2.5;
  const BO_QUA_MS = 300;
  const DO_NEN_MS = 900;
  const DU_MS = 350;
  const noiTu = useRef(0);
  const nenVong = useRef({ tong: 0, so: 0, gt: 0 });
  const tichLuy = useRef({ ms: 0, luc: 0 });

  // Mốc = lúc giọng đọc THẬT SỰ bắt đầu (`speaking` bật), không phải lúc chuyển pha: `speak()` có thể còn chờ nạp
  // danh sách giọng — đo nền trong khoảng im đó thì nền ≈ 0 và tiếng loa ngay sau lại vượt ngưỡng.
  useEffect(() => {
    if (phase === 'speaking' && speaking) {
      noiTu.current = Date.now();
      nenVong.current = { tong: 0, so: 0, gt: 0 };
      tichLuy.current = { ms: 0, luc: Date.now() };
    }
  }, [phase, speaking]);

  useEffect(() => {
    if (phase !== 'speaking' || !speaking || !chenBangGiong) return;
    const bay = Date.now();
    const tuLuc = bay - noiTu.current;
    const nen = nenVong.current;
    if (tuLuc < BO_QUA_MS) return;
    // Trần nền 0,05: người dùng nói NGAY khi máy vừa cất tiếng thì giọng họ lọt vào khoảng đo nền — không chặn trần thì
    // ngưỡng vọt lên và không cắt được (cùng luật với app desktop, useGiongSong.ts › NHAN_CHEN.nenToiDa).
    if (tuLuc < DO_NEN_MS) { nen.tong += mucGiong; nen.so += 1; nen.gt = Math.min(0.05, nen.tong / nen.so); tichLuy.current.luc = bay; return; }
    const dt = Math.min(100, bay - tichLuy.current.luc);
    tichLuy.current.luc = bay;
    const nguong = Math.max(NGUONG_TOI_THIEU, nen.gt * HE_SO_NEN + 0.02);
    if (mucGiong > nguong) {
      tichLuy.current.ms += dt;
      if (tichLuy.current.ms >= DU_MS) {
        tichLuy.current.ms = 0;
        stopSpeak();          // im NGAY; effect sẵn có sẽ chuyển sang nghe
      }
    } else {
      tichLuy.current.ms = Math.max(0, tichLuy.current.ms - dt / 2);
      nen.gt = Math.min(0.05, nen.gt * 0.97 + mucGiong * 0.03);
    }
  }, [mucGiong, phase, speaking, chenBangGiong, stopSpeak]);

  const tapOrb = useCallback(() => {
    if (phase === 'speaking') { stopSpeak(); return; }  // cắt lời → effect trên sẽ nghe tiếp
    if (phase === 'listening') { stopListen(); setPhase('idle'); return; }
    if (phase === 'thinking') return;
    silentRounds.current = 0;
    beginListening();
  }, [phase, stopSpeak, stopListen, beginListening]);

  // ── Đường lùi cho Safari/Firefox: giữ để nói, thả ra thì gửi ──
  const pushToTalk = useCallback(() => {
    if (recording) { stopRecording(); return; }
    setPhase('listening');
    void startRecording(async (blob) => {
      setPhase('idle');
      if (!blob) { toast.error(L('Không mở được micro', 'Could not open the microphone')); return; }
      setUploading(true);
      try {
        const fd = new FormData();
        fd.append('audio', blob, 'cau-hoi.webm');
        fd.append('language', lang === 'VI' ? 'vi' : 'en');
        const res = await fetch('/api/v1/ai/stt', { method: 'POST', body: fd });
        const json = await res.json();
        const text = json?.data?.text as string | undefined;
        if (!res.ok || !json?.success) { toast.error(json?.message || L('Không nghe được', 'Could not hear you')); return; }
        if (!text?.trim()) { toast.info(L('Chưa nghe rõ, thử nói lại gần mic hơn', 'Didn\'t catch that. Try again closer to the mic.')); return; }
        void ask(text);
      } catch {
        toast.error(L('Không gửi được đoạn ghi âm', 'Could not send the recording'));
      } finally {
        setUploading(false);
      }
    });
  }, [recording, startRecording, stopRecording, lang, ask]);

  if (!open) return null;

  const label = PHASE_LABEL[phase];
  const active = phase === 'listening' || phase === 'speaking';

  // Bảng màu: bản studio đi theo theme sáng/tối của web; bản terminal giữ tông cyan.
  const surface = isStudio ? 'bg-[var(--studio-bg)]' : 'bg-[#0a0a0f]';
  const textMain = isStudio ? 'text-[color:var(--studio-text)]' : 'text-[#f8fafc]';
  const textSoft = isStudio ? 'text-[color:var(--studio-text-soft)]' : 'text-[#94a3b8]';
  const textFaint = isStudio ? 'text-[color:var(--studio-text-faint)]' : 'text-[#64748b]';
  const chip = isStudio
    ? 'border-[color:var(--studio-border)] bg-[var(--studio-panel)] hover:bg-[var(--studio-panel-soft)]'
    : 'border-[#22d3ee]/25 bg-[#0d1117] hover:bg-[#22d3ee]/10';

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={L('Cuộc gọi với CuongMini', 'Call with CuongMini')}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className={`fixed inset-0 z-[200] flex flex-col ${surface}`}
    >
      {/* Đầu: ngôn ngữ nghe + trạng thái phụ */}
      <div className="flex items-center justify-between px-4 pt-4 sm:px-6">
        <div className={brand ? `flex items-center gap-2 ${textMain}` : `text-[11px] uppercase tracking-[0.18em] ${textFaint}`}>{brand ?? 'cuongthai.com'}</div>
        <div role="group" aria-label={L('Ngôn ngữ nghe', 'Listening language')} className={`flex items-center gap-0.5 rounded-full border p-0.5 ${chip}`}>
          {(['VI', 'EN'] as Lang[]).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              aria-pressed={lang === l}
              className={`h-7 rounded-full px-3 text-[11px] font-medium transition-colors ${
                lang === l ? (isStudio ? 'bg-[var(--studio-accent)] text-white' : 'bg-[#22d3ee]/20 text-[#22d3ee]') : textFaint
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Giữa: vòng tròn + trạng thái + lời thoại gần nhất */}
      <div className="flex flex-1 flex-col items-center justify-center gap-7 px-6 text-center">
        <button
          type="button"
          onClick={tapOrb}
          aria-label={phase === 'speaking' ? L('Cắt lời', 'Interrupt') : L('Bắt đầu nói', 'Start talking')}
          className="relative flex h-40 w-40 items-center justify-center rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-[#6366f1]/40 sm:h-48 sm:w-48"
        >
          {/* Sóng lan — chỉ khi đang nghe/nói, và tắt hẳn nếu người dùng xin giảm chuyển động */}
          {active && !reduceMotion && (
            <>
              <motion.span
                className="absolute inset-0 rounded-full"
                style={{ background: phase === 'listening' ? 'rgba(99,102,241,0.16)' : 'rgba(139,92,246,0.16)' }}
                animate={{ scale: [1, 1.35], opacity: [0.5, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
              />
              <motion.span
                className="absolute inset-0 rounded-full"
                style={{ background: phase === 'listening' ? 'rgba(99,102,241,0.12)' : 'rgba(139,92,246,0.12)' }}
                animate={{ scale: [1, 1.6], opacity: [0.35, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeOut', delay: 0.6 }}
              />
            </>
          )}
          {/* Quầng nở theo GIỌNG THẬT — chỉ khi đang nghe. Đây là thứ phân
              biệt "micro đang nghe thấy tôi" với "hoạt hình đang chạy". */}
          {phase === 'listening' && (
            <span
              className="pointer-events-none absolute inset-0 rounded-full bg-[#6366f1]"
              style={{
                opacity: Math.min(0.4, mucGiong * 3.2),
                transform: `scale(${1 + Math.min(0.45, mucGiong * 4)})`,
                transition: 'opacity 110ms linear, transform 110ms linear',
              }}
            />
          )}
          {renderMascot ? (
            <motion.span
              className="relative flex h-32 w-32 items-center justify-center rounded-full sm:h-36 sm:w-36"
              style={{
                background: 'radial-gradient(circle at 50% 40%, color-mix(in srgb, var(--studio-accent) 22%, var(--studio-panel)) 0%, var(--studio-panel) 70%)',
                boxShadow: '0 12px 40px color-mix(in srgb, var(--studio-accent) 28%, transparent), 0 0 0 1px var(--studio-border)',
                ...(phase === 'listening' ? { scale: 1 + Math.min(0.1, mucGiong * 1.2) } : {}),
              }}
            >
              {renderMascot({ dangNghi: phase === 'thinking' || uploading, dangNoi: phase === 'speaking' })}
            </motion.span>
          ) : (
          <motion.span
            className="relative flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] text-2xl font-bold text-white shadow-[0_10px_40px_rgba(99,102,241,0.35)] sm:h-32 sm:w-32"
            animate={reduceMotion ? undefined : { scale: active ? [1, 1.04, 1] : 1 }}
            transition={{ duration: 2.4, repeat: active ? Infinity : 0, ease: 'easeInOut' }}
            /* Nở theo giọng chồng lên nhịp thở — nhịp thở cho biết "đang bật",
               còn phần nở này cho biết "đang nghe thấy bạn". */
            style={phase === 'listening'
              ? { scale: 1 + Math.min(0.14, mucGiong * 1.6) }
              : undefined}
          >
            {phase === 'thinking' || uploading
              ? <Loader2 className="h-7 w-7 animate-spin" />
              : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src="/favicon.png" alt="" className="h-3/5 w-3/5 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]" />
              )}
          </motion.span>
          )}
        </button>

        <div className="min-h-[3.5rem]">
          <p className={`text-lg font-medium ${textMain}`} aria-live="polite">{L(label.vi)}</p>
          {(() => {
            // Khi bật chen giọng thì câu gợi ý lúc máy nói phải nói ĐÚNG cách
            // dùng — bảo "chạm để cắt lời" trong khi nói chen cũng được là
            // giấu mất tính năng vừa làm.
            const goiY = phase === 'speaking' && chenBangGiong
              ? L('Cứ nói chen vào — mình sẽ im ngay', 'Just talk over me and I\'ll stop right away')
              : L(label.hint);
            return goiY ? <p className={`mt-1 text-[13px] ${textFaint}`}>{goiY}</p> : null;
          })()}

        </div>

        {/* Lời thoại gần nhất — mỗi bên tối đa 2 dòng, đủ để biết máy nghe đúng chưa */}
        <div className="w-full max-w-md space-y-2">
          <AnimatePresence mode="popLayout">
            {heard && (
              <motion.p
                key={`h-${heard}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`line-clamp-2 text-[13px] ${textSoft}`}
              >
                <span className={textFaint}>{L('Bạn: ', 'You: ')}</span>{heard}
              </motion.p>
            )}
          </AnimatePresence>
          <AnimatePresence mode="popLayout">
            {reply && (
              <motion.p
                key={`r-${reply.slice(0, 24)}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`line-clamp-3 text-[15px] leading-6 ${textMain}`}
              >
                {reply}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Đường lùi: trình duyệt không nghe trực tiếp được */}
        {!sttSupported && (
          <div className="space-y-2">
            <p className={`text-[13px] ${textFaint}`}>
              {L('Trình duyệt này không nghe trực tiếp được — giữ nút rồi nói.', 'This browser can\'t listen live. Hold the button and talk.')}
            </p>
            <button
              type="button"
              onClick={pushToTalk}
              disabled={!recordSupported || uploading}
              className={`inline-flex h-12 items-center gap-2 rounded-full border px-6 text-sm font-medium transition-colors disabled:opacity-50 ${chip} ${textMain}`}
            >
              <Mic className="h-4 w-4" />
              {recording ? L('Đang thu — bấm để gửi', 'Recording — tap to send') : L('Bấm để nói', 'Tap to talk')}
            </button>
          </div>
        )}
      </div>

      {/* Cuối: ba nút, mỗi nút ≥56px cho ngón tay */}
      <div className="flex items-center justify-center gap-5 px-6 pb-10 pt-4 sm:gap-8">
        <button
          type="button"
          onClick={() => { setMicOff((v) => { if (!v) stopListen(); else setTimeout(beginListening, 0); return !v; }); }}
          aria-pressed={micOff}
          aria-label={micOff ? L('Bật micro', 'Unmute microphone') : L('Tắt micro', 'Mute microphone')}
          className={`flex h-14 w-14 items-center justify-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6366f1]/50 ${chip} ${micOff ? 'text-rose-500' : textMain}`}
        >
          {micOff ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
        </button>

        <button
          type="button"
          onClick={hangUp}
          aria-label={L('Kết thúc cuộc gọi', 'End call')}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-600 text-white shadow-[0_8px_28px_rgba(225,29,72,0.4)] transition-transform hover:scale-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-rose-500/40 active:scale-95"
        >
          <PhoneOff className="h-6 w-6" />
        </button>

        <button
          type="button"
          onClick={() => { setMuted((v) => { if (!v) stopSpeak(); return !v; }); }}
          aria-pressed={muted}
          aria-label={muted ? L('Bật tiếng CuongMini', 'Turn CuongMini\'s voice on') : L('Tắt tiếng CuongMini', 'Turn CuongMini\'s voice off')}
          className={`flex h-14 w-14 items-center justify-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6366f1]/50 ${chip} ${muted ? 'text-rose-500' : textMain}`}
        >
          {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
      </div>

      <div className="flex justify-center pb-3">
          {/* Công tắc chen lời. Đặt ngay đây chứ không giấu trong cài đặt:
              người cần tắt nó là người vừa bị nó ngắt lời nhầm, và họ đang ở
              đúng màn hình này. */}
          <button
            type="button"
            onClick={() => {
              const moi = !chenBangGiong;
              datChenBangGiong(moi);
              window.localStorage.setItem('ct-chen-giong', moi ? 'bat' : 'tat');
            }}
            className={`rounded-full border px-3 py-1 text-[11.5px] transition-colors ${textFaint}`}
            style={{ borderColor: 'currentColor', opacity: 0.75 }}
            title={chenBangGiong
              ? L('Đang bật. Loa ngoài mở to có thể rò tiếng vào micro làm nó tự ngắt lời — khi đó hãy tắt.', 'On. Loud speakers can leak into the mic and make it interrupt itself; turn this off if that happens.')
              : L('Đang tắt. Muốn cắt lời thì chạm vào vòng tròn.', 'Off. Tap the circle to interrupt.')}
          >
            {L('Ngắt lời bằng giọng: ', 'Interrupt by voice: ')}{chenBangGiong ? 'BẬT' : 'TẮT'}
          </button>
      </div>
      <p className={`pb-6 text-center text-[11px] ${textFaint}`}>
        {L('Cuộc gọi được lưu vào khung chat · Esc để kết thúc', 'The call is saved to the chat · Esc to end')}
      </p>
    </motion.div>
  );
}
