'use client';

/**
 * ============================================================
 * "Bạn có muốn vào phòng học video cùng AI không?"
 * ============================================================
 *
 * Người dùng 20/09/2026: *"khi user bấm vào video để xem sẽ có 1 thông báo
 * hiện ra … Nếu user ấn có thì chuyển vào phòng đầy đủ chức năng … Còn nếu
 * user ấn không thì sẽ giữ nguyên học video ở tab academy môn học hiện tại."*
 *
 * MỜI Ở MỌI BÀI CÓ VIDEO YOUTUBE (đổi 22/09/2026). Bản đầu chỉ mời khi bài có
 * phụ đề — nhưng đo production thì 2.138 bài có video mà mới 963 bài có phụ đề,
 * nên người học thấy lời mời ở bài đầu khoá rồi biến mất ở mọi bài sau và
 * tưởng là lỗi. Giờ bài chưa có phụ đề vẫn được mời, với lời NÓI THẬT rằng gia
 * sư chỉ đọc được nội dung bài (máy chủ đổi lời dặn tương ứng — xem
 * `THEM_PHONG_VIDEO_KHONG_PHU_DE`). `coPhuDe()` là một phép đếm, không kéo về
 * cả mảng câu.
 *
 * ⚠️ BẤM "KHÔNG" KHÔNG ĐƯỢC LÀM MẤT LỐI VÀO. Bỏ hẳn nút đi thì tính năng nằm
 * ở chỗ không ai tới được nữa, tức là bằng không có — đúng cái bẫy đã mắc hai
 * lần trong ngày 19/09. Nên từ chối chỉ thu hộp mời lại thành một nút nhỏ,
 * vẫn nằm ngay cạnh video.
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, X, ArrowRight } from 'lucide-react';
import { videoHocApi } from '@/lib/api';
import { useNoi } from '@/lib/noi';

/** Nhớ những bài đã từ chối, để không hỏi lại mỗi lần quay về bài đó. */
const KHOA_TU_CHOI = 'phongvideo.tuchoi';

function daTuChoi(lessonId: number): boolean {
  try {
    const ds = JSON.parse(window.localStorage.getItem(KHOA_TU_CHOI) || '[]');
    return Array.isArray(ds) && ds.includes(lessonId);
  } catch { return false; }
}

function ghiTuChoi(lessonId: number) {
  try {
    const ds = JSON.parse(window.localStorage.getItem(KHOA_TU_CHOI) || '[]');
    const moi = Array.isArray(ds) ? ds : [];
    if (!moi.includes(lessonId)) moi.push(lessonId);
    /* Giữ 300 bài gần nhất. Không cắt thì danh sách lớn dần vô hạn trong
       localStorage của mọi người học chăm chỉ. */
    window.localStorage.setItem(KHOA_TU_CHOI, JSON.stringify(moi.slice(-300)));
  } catch { /* chế độ riêng tư chặn ghi — không được làm hỏng trang vì việc này */ }
}

export default function MoiVaoPhongVideo({ lessonId, duongDanVe, track }: {
  lessonId: number;
  /** Đường về ĐÚNG bài này — trang học đọc `?lessonId=`, xem `requestedLessonId`. */
  duongDanVe: string;
  /**
   * Track video trang học ĐANG PHÁT. 'VI'/'EN' = video riêng của khoá (R2) ⇒
   * hỏi phụ đề RIÊNG và mở phòng phát đúng video đó; 'YT'/không có ⇒ như cũ.
   * Phòng phải phát đúng video người học vừa xem — mốc của hai video khác nhau.
   */
  track?: 'VI' | 'EN' | 'YT' | null;
}) {
  const rieng = track === 'VI' || track === 'EN';
  const router = useRouter();
  /** Mở được phòng không (có phụ đề hoặc có video YouTube). */
  const noi = useNoi();
  const [moDuoc, datMoDuoc] = useState(false);
  /** Có phụ đề không — đổi lời mời cho thật, không đổi việc có mời hay không. */
  const [coPd, datCoPd] = useState(false);
  const [hien, datHien] = useState(false);

  useEffect(() => {
    let huy = false;
    /* ⚠️ Hẹn giờ phải nằm ở PHẠM VI EFFECT, không nằm trong `.then()`. Một
       `return () => clearTimeout(...)` viết bên trong `.then()` là giá trị
       trả về của promise — React không bao giờ thấy nó, nên đổi bài nhanh
       tay là hộp mời của bài CŨ bung ra trên bài MỚI. */
    let hen: number | undefined;
    datMoDuoc(false);
    datCoPd(false);
    datHien(false);
    videoHocApi.coPhuDe(lessonId, rieng ? track : null)
      .then((r) => {
        const kq = r.data.data;
        /* Máy chủ cũ chưa có `moDuoc` thì chỉ mời khi có phụ đề, như trước. */
        const mo = kq.moDuoc ?? kq.co;
        if (huy || !mo) return;
        datMoDuoc(true);
        datCoPd(kq.co);
        /* Hoãn một nhịp: bung ra ngay lúc bài vừa mở thì nó chồng lên đúng
           giây người học đang tìm nút Play. */
        if (!daTuChoi(lessonId)) {
          hen = window.setTimeout(() => { if (!huy) datHien(true); }, 1200);
        }
      })
      .catch(() => { /* không đo được thì im lặng, đừng mời bừa */ });
    return () => {
      huy = true;
      if (hen !== undefined) window.clearTimeout(hen);
    };
  }, [lessonId, rieng, track]);

  if (!moDuoc) return null;

  const vao = () => {
    router.push(`/phong-video/${lessonId}?ve=${encodeURIComponent(duongDanVe)}${track ? `&track=${track}` : ''}`);
  };

  if (!hien) {
    return (
      <button
        onClick={vao}
        className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-neon-violet/40 px-3 py-1.5 text-xs font-medium text-tone-violet transition-colors hover:bg-neon-violet/10"
      >
        <Sparkles size={13} /> {noi('Học video cùng AI', 'Study this video with AI')}
        {!coPd && <span className="font-normal opacity-70">{noi('· chưa có phụ đề', '· no subtitles yet')}</span>}
      </button>
    );
  }

  return (
    <div className="relative mt-3 overflow-hidden rounded-2xl border border-neon-violet/30 p-4"
      style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.12), rgba(99,102,241,0.06))' }}>
      <button
        onClick={() => { datHien(false); ghiTuChoi(lessonId); }}
        aria-label={noi('Đóng', 'Close')}
        className="absolute right-2 top-2 rounded-lg p-1.5 text-text-muted transition-colors hover:text-text-primary"
      >
        <X size={15} />
      </button>

      <div className="flex items-start gap-3">
        <span className="mt-0.5 shrink-0 rounded-xl p-2" style={{ background: 'linear-gradient(135deg,#8b5cf6,#6366f1)' }}>
          <Sparkles size={16} color="#fff" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="pr-6 font-semibold text-text-primary">
            {noi('Bạn có muốn vào phòng học video cùng AI không?', 'Open the video study room with AI?')}
          </p>
          {coPd && rieng ? (
            <p className="mt-1 text-sm leading-relaxed text-text-secondary">
              {noi(
                <>Gia sư CuongMini <strong className="text-text-primary">đã đọc lời giảng video này</strong> — ngay ở
                  trang này bạn hỏi được từng phần qua mục lục dưới video. Phòng học thêm phụ đề tiếng Việt chạy theo
                  video (bấm câu nào tua tới đó) và khung hỏi đáp rộng bên cạnh.</>,
                <>Your tutor CuongMini <strong className="text-text-primary">has read this lecture</strong>, so you can already ask about
                  each part from the chapter list under the video. The study room adds Vietnamese subtitles that follow the video
                  (click a line to jump there) and a wider chat panel beside it.</>,
              )}
            </p>
          ) : coPd ? (
            <p className="mt-1 text-sm leading-relaxed text-text-secondary">
              {noi(
                <>Trong phòng: phụ đề song ngữ bấm được để tua, mục lục chia theo mốc thời gian,
                  và gia sư AI <strong className="text-text-primary">đã đọc phụ đề video này</strong> —
                  hỏi về đúng đoạn đang xem, có sơ đồ và công thức.</>,
                <>In the room: bilingual subtitles you can click to jump, a timed chapter list, and an AI tutor that <strong className="text-text-primary">has
                  read this video&apos;s subtitles</strong>. Ask about the part you are watching, with diagrams and formulas.</>,
              )}
            </p>
          ) : (
            <p className="mt-1 text-sm leading-relaxed text-text-secondary">
              {noi(
                <>Video này <strong className="text-text-primary">chưa có phụ đề</strong> (đang được bổ sung).
                  Trong phòng vẫn có video và gia sư AI trả lời theo nội dung bài học —
                  giải thích, vẽ sơ đồ, đố bạn — chỉ là chưa nghe được lời trong video.</>,
                <>This video <strong className="text-text-primary">has no subtitles yet</strong> (they are being added). The room still has the
                  video and an AI tutor that answers from the lesson: it can explain, draw diagrams and quiz you, but it cannot hear the video.</>,
              )}
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={vao}
              className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold text-text-primary transition-opacity hover:opacity-90"
              style={{ background: 'linear-gradient(135deg,#8b5cf6,#6366f1)' }}>
              {noi('Có, vào phòng học', 'Yes, open the room')} <ArrowRight size={15} />
            </button>
            <button onClick={() => { datHien(false); ghiTuChoi(lessonId); }}
              className="rounded-lg border border-[var(--border-light)] px-4 py-2 text-sm text-text-secondary transition-colors hover:border-[var(--border-light-hover)]">
              {noi('Không, học tiếp ở đây', 'No, keep studying here')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
