/**
 * Kiểu dữ liệu của một khoá học kiểu "sách" (IELTS, tiếng Nhật Dekiru…).
 * Nội dung mỗi khoá nằm cạnh route của nó (vd. app/language/[code]/ielts/),
 * còn bộ khung hiển thị dùng chung ở thư mục này.
 *
 * Chữ trong `text`/`q`/`vi`… hiểu một cú pháp nhỏ (xem Inline trong Blocks.tsx):
 * `**đậm**` · `==dạ quang==` · `~~câu sai~~` · `{漢字|かんじ}` → chữ có furigana.
 */
/** Câu ví dụ: `en` = câu ngoại ngữ (tiếng Anh HOẶC tiếng Nhật), `ro` = romaji (khoá tiếng Nhật). */
import type { Figure } from '@/app/tech-trends/ielts/data/types';

export type Ex = { en: string; vi: string; ro?: string };

export type Block =
  | { t: 'h'; text: string }
  | { t: 'p'; text: string }
  | { t: 'patterns'; rows: { formula: string; vi: string; examples: Ex[] }[] }
  | { t: 'table'; head: string[]; rows: string[][]; caption?: string }
  | { t: 'note'; title: string; items: string[] }
  | { t: 'examples'; items: Ex[] }
  /** Từ vựng. Khoá tiếng Nhật: `ipa` = romaji của từ, `exRo` = romaji của câu ví dụ. */
  /**
   * `more` (tuỳ chọn): một dòng mở rộng dưới ví dụ — cụm từ hay đi kèm
   * (collocation), họ từ, lỗi hay gặp. Viết gọn, có thể dùng markup Inline.
   * Khối có nút "Che nghĩa / Che từ" để tự kiểm tra (không cần khai gì thêm).
   */
  /** `anh` (tuỳ chọn, 12/11/2026): tên hình Fluent Emoji minh hoạ từ (chỉ khi hình KHỚP nghĩa, đừng ép). */
  | { t: 'vocab'; items: { w: string; pos: string; ipa: string; vi: string; ex: string; exVi: string; exRo?: string; more?: string; anh?: string }[] }
  /**
   * Tóm tắt đầu bài / đầu buổi: 3–6 ý "hôm nay học gì, cần nhớ gì" — khung 🎯
   * nổi bật ở ngay đầu bài. `title` mặc định "Tóm tắt nhanh".
   */
  | { t: 'recap'; title?: string; items: string[] }
  /**
   * "Công thức 1 dòng" — chốt cuối mỗi điểm ngữ pháp: một dòng công thức (tô
   * màu S/V/O… như `patterns`) + một câu tiếng Việt nói nó dùng khi nào.
   */
  | { t: 'rule'; formula: string; vi?: string }
  /** Tra cứu toàn bộ từ vựng của khoá (lấy từ mục lục các buổi): tìm, lọc theo buổi, thẻ nhớ. */
  | { t: 'vocabAll' }
  /** Bảng chữ. `doc` (tuỳ chọn): chữ máy đọc thay cho `l` — khoá CH: ô "bā" đọc 八 (pinyin Latin không đọc trực tiếp được). */
  | { t: 'alphabet'; groups: { sound: string; letters: { l: string; ipa: string; doc?: string }[] }[] }
  /** `alt` (tuỳ chọn): các cách viết khác cũng chấm đúng (vd "7:45" cho "7.45"). */
  | { t: 'dictation'; id: string; title?: string; items: { label: string; spell: string; answer: string; alt?: string[] }[] }
  | {
      t: 'quiz'; id: string; title: string; kind: 'fill' | 'translate';
      /** Cấu trúc ngữ pháp dùng cho cả bài — hiện trong ô 💡 Gợi ý của từng câu. */
      grammar?: string;
      /** `why`: lời giải từng bước — hiện khi đúng hoặc khi bấm Xem đáp án (21/12/2026, mục 93). */
      items: { q: string; answers: string[]; hint?: string; why?: string }[];
    }
  | { t: 'mcq'; id: string; title: string; items: { q: string; options: string[]; correct: number; why: string }[] }
  /* ── Khối cho các kỹ năng (Blocks2.tsx) ── */
  /** Bài đọc: đoạn có nhãn A, B, C… như đề Reading thật. */
  | { t: 'passage'; title: string; intro?: string; paras: { label?: string; text: string }[] }
  /** Bài nghe: file giọng Anh (máy chủ sinh), lời thoại ẩn cho tới khi người học muốn xem. */
  | {
      t: 'listen'; id: string; title: string; note?: string; lines: { who?: string; voice?: Voice; text: string; ro?: string; vi?: string }[];
      /**
       * Lời dẫn kiểu băng đề IELTS (nghe.ts). `so`: nhãn bài, vd "Day 3, Recording 1";
       * `boiCanh`: câu tiếng Anh "a talk about…"; `cau`: [từ, đến] câu hỏi đi kèm.
       * Thiếu `dan` thì bài phát thẳng như cũ.
       */
      dan?: { so: string; boiCanh?: string; cau?: [number, number] };
    }
  /** Hội thoại mẫu có nhân vật (Speaking): mỗi dòng một người, bấm nghe từng câu hoặc cả bài. */
  | { t: 'dialogue'; title?: string; lines: { who: string; role: Role; text: string; vi?: string; ro?: string }[] }
  /** Ô viết bài + AI chấm theo 4 tiêu chí (POST /ielts/ai/cham-viet). */
  | { t: 'essay'; id: string; task: 'Task 1' | 'Task 2'; prompt: string; minWords: number; tips?: string[] }
  /** Biểu đồ cho Writing Task 1 (vẽ SVG, không dùng ảnh). */
  | { t: 'chart'; kind: 'line' | 'bar'; title: string; unit?: string; labels: string[]; series: { name: string; values: number[] }[] }
  /**
   * Luyện nói: nghe câu hỏi → ghi âm → nghe lại → AI chấm (POST /ielts/ai/cham-noi).
   * `muc: 'a0'` (01/12/2026, khoá Nền tảng A0): AI nhận xét theo mức người mới bắt đầu — KHÔNG ra band IELTS, khen chỗ làm
   * được + sửa tối đa 2 lỗi + đưa câu mẫu ngắn. Thiếu `muc` ⇒ chấm 4 tiêu chí IELTS như cũ.
   */
  | { t: 'speak'; id: string; part: '1' | '2' | '3'; questions: string[]; muc?: 'a0' }
  /** Luyện phát âm: đọc câu cho sẵn, Azure chấm từng từ/từng âm. `ipa` mỗi từ một cụm, cách nhau dấu cách. */
  | { t: 'phatam'; id: string; title?: string; note?: string; items: { text: string; ipa: string; vi?: string }[] }
  /**
   * Ghép câu: cho nghĩa tiếng Việt + các mảnh từ đã xáo, người học bấm theo
   * đúng thứ tự để dựng câu. `answer` là thứ tự đúng (có thể nhiều cách đúng
   * qua `alt`); `chips` = các mảnh (đúng + vài mảnh gây nhiễu nếu muốn).
   */
  /**
   * Đọc chữ Hán KHÔNG furigana (như đề thi): câu viết `{漢字|かな}` nhưng hiện
   * chữ trần; người học tự đọc to → bấm hiện cách đọc + nghe → tự chấm.
   */
  | { t: 'readkanji'; id: string; title: string; note?: string; items: { text: string; ro: string; vi: string }[] }
  | { t: 'build'; id: string; title: string; items: { vi: string; chips: string[]; answer: string[]; alt?: string[][]; ro?: string }[] }
  /**
   * Tập viết tay (Apple Pencil / chuột): mỗi mục một hàng — ô mẫu chạy thứ tự
   * nét (KanjiVG) + ô luyện, rồi ✨ AI xem chữ (POST /ielts/ai/xem-chu-viet).
   *
   * Mục `chars` là MỘT chữ (`'あ'`, `'学'`) ⇒ hàng cũ: ô mẫu + ba ô tập cùng chữ.
   * Mục là một TỪ nhiều chữ (`'がくせい'`, `'学生'`) ⇒ hàng từ: mẫu cả từ (chạy
   * nét lần lượt từng chữ) + lưới tập, dòng trên có chữ mờ để tô, dòng dưới tự viết.
   * Trộn được hai loại trong một khối. `goi` (tuỳ chọn): gợi ý theo mục — nghĩa /
   * cách đọc, vd `{ '学生': 'がくせい · học sinh' }`; bật "Che mẫu" thì người học
   * chỉ thấy gợi ý + 🔊 và phải tự nhớ ra từ.
   */
  | { t: 'write'; id: string; title: string; chars: string[]; note?: string; goi?: Record<string, string> }
  /**
   * Thẻ "Chữ Hán của lớp" như slide của cô: chữ to, Hán Việt, On/Kun, cách nhớ,
   * từ đi chung — chữ lấy theo danh sách lớp của bài `bai` (dữ liệu tải chậm qua
   * `course.kanji()`); chạm vào thẻ mở thẻ chi tiết (KanjiSheet).
   */
  | { t: 'hanlop'; bai: number }
  /** Công cụ chia động từ & tính từ tiếng Nhật (bảng quy tắc + ô tra nhanh + bài tập) — nhat/ChiaDongTu.tsx. */
  | { t: 'chia' }
  /** Ôn tập bằng thẻ — 8 cách ôn kiểu Quizlet trên từ vựng/chữ Hán/ngữ pháp cả khoá Dekiru — nhat/OnTapThe.tsx. */
  | { t: 'onthe'; bai?: number[] }
  /** 🎌 Luyện bảng chữ cái hiragana/katakana kiểu Tofugu Kana Quiz / kana.pro — nhat/LuyenKana.tsx. */
  | { t: 'luyenKana' }
  /**
   * 🖼️ Thẻ từ CÓ HÌNH (09/11/2026 — "có hình ảnh con vật, đồ vật… để học từ vựng"). `anh` = TÊN hình trong
   * `scripts/hinh/fluent-catalog.json` (Microsoft Fluent Emoji, MIT — vd. `dog`, `cook`, `bento-box`) hoặc
   * URL https. Ảnh phục vụ từ media.cuongthai.com/hoc/hinh/<tên>.webp — chạy `npx tsx scripts/hinh/len-r2.mts`
   * sau khi thêm hình mới. Chạm thẻ = nghe từ; nút "Che nghĩa" để tự kiểm tra.
   */
  | { t: 'hinh'; title?: string; items: { anh: string; w: string; ro: string; vi: string }[] }
  /** 🎬 Cảnh minh hoạ: vài hình đứng cạnh nhau + lời dẫn (bối cảnh hội thoại, "言ってみよう"). */
  | { t: 'canh'; anh: string[]; caption: string }
  /**
   * 📽️ Bộ slide kiểu bài giảng trên lớp (giống slide của cô): xem từng slide, phím ←/→, toàn màn hình,
   * in cả bộ (mỗi slide một trang). Chữ trong slide theo cú pháp Inline (`{漢字|かな}`, `**đậm**`).
   */
  | { t: 'slides'; id: string; title: string; slides: Slide[] }
  /**
   * 📊 Hình cho Writing Task 1 đủ 6 loại (12/11/2026): bar · line · pie · table · process · map — vẽ bằng
   * FigureView của kho luyện IELTS (SVG, số liệu tự đặt). Dùng thay `chart` khi cần tròn/bảng/quy trình/bản đồ.
   */
  | { t: 'figure'; fig: Figure }
  /**
   * 🔁 Luyện câu 2 chiều (28/11/2026, khoá Dekiru) — nhat/LuyenCau.tsx: Việt→Nhật (viết tay / gõ, chấm kana–kanji),
   * Nhật→Việt (chọn nghĩa), nghe–chép, nói theo (máy chấm phát âm), từ vựng của bài, bản xem gọn / in.
   * `bai` = số bài (để lấy từ vựng của bài + chữ Hán để chấm). Tiến độ lưu theo nội dung câu (localStorage).
   */
  | { t: 'luyenCau'; id: string; bai: number; title?: string; cau: CauLuyen[] }
  /** 🔗 Nút mở một mục KHÁC của cùng khoá (`id` = id bài, như `?bai=`) — để liên kết thay vì chép lại nội dung. */
  | { t: 'moBai'; title?: string; items: { id: string; label: string; vi?: string }[] }
  /**
   * ✍️ Giấy ô vuông (原稿用紙) viết tay — nhat/GiayViet.tsx. `kieu: 'chep'` = mỗi câu mẫu một hàng: dòng trên có chữ
   * mờ để tô, dòng dưới tự viết. `kieu: 'doan'` = đề + gợi ý + giấy trống, bài mẫu ẩn tới khi bấm. Có bản in.
   */
  | { t: 'giayViet'; id: string; kieu: 'chep' | 'doan'; title: string; de?: string; goiY?: string[]; mau: Ex[]; dong?: number }
  /**
   * 🗂️ Ngân hàng câu luyện (07/12/2026, "Kiểm tra Bài N" khoá Dekiru) — nhat/NganHang.tsx: từ vựng 2 chiều, đọc chữ Hán,
   * katakana, số–ngày–giờ, chào hỏi, ngữ pháp từng ポイント, ghép câu, dịch, nghe. Xáo ngẫu nhiên, làm lại câu sai, tiến
   * độ "đã thuộc" lưu trên máy. Câu hỏi tải chậm theo `bai` (dekiru/bai/nganHangB13.ts) — một khối gộp được nhiều bài.
   */
  | { t: 'nganHang'; id: string; bai: number[]; title?: string }
  /**
   * 🤖🎤 Thi nói với AI (07/12/2026) — nhat/ThiNoiAi.tsx: giám khảo đọc câu hỏi (dễ → khó), người học ghi âm hoặc gõ câu
   * trả lời ⇒ POST /ielts/ai/cham-noi-nhat chấm /10, sửa lỗi, đưa câu đúng + câu nâng cao. `kieu: 'tranh'` ⇒ mỗi câu có
   * tranh (`anh`) + thẻ thông tin (`the`) + mô tả cho máy chấm (`moTa`). `bai` = phạm vi ngữ pháp của câu gợi ý.
   */
  | { t: 'thiNoiAi'; id: string; bai: number; kieu: 'ban-than' | 'tranh'; title?: string; cau: CauNoiAi[] }
  /**
   * 📌 Thi thử cuối kỳ JPD113 theo khuôn cô (Slot 30, 10/12/2026) — nhat/ThiThuKhuon.tsx: phòng thi DeThi50 với phần nghe
   * (2 lượt/câu), trắc nghiệm 1 điểm/câu và đọc hiểu 3 điểm/câu. Câu hỏi tải chậm từ dekiru/bai/thiThuKhuonCo113.ts.
   */
  | { t: 'thiThuKhuon'; id: string; title?: string }
  | SoDo;

/** Một câu của "Thi nói với AI". `hoi`/`mau` viết `{漢字|かな}`; `muc` 1 = cơ bản · 2 = vừa · 3 = nâng cao. */
export type CauNoiAi = { hoi: string; vi: string; mau: string[]; muc: 1 | 2 | 3; anh?: string; the?: string[]; moTa?: string };

/**
 * Một câu của "Đề thi 50 câu" (09/12/2026, phòng thi kiểu Socrative trong khối `nganHang` — nhat/DeThi50.tsx). Chữ trần
 * (không furigana/markup). `dung` = vị trí đáp án trong `chon` (2–4 lựa chọn, KHÔNG xáo — giữ A–D như đề trên lớp).
 * `nguon`: `luyen` = từ ngân hàng luyện · `sinh` = sinh theo mẫu · `tay` = soạn tay. (Từ 10/12/2026 không còn `socrative`: câu
 * chép đề của cô không được nằm ở phần công khai — đã viết lại, scripts/dekiru-de-thi.mts từ chối nguồn đó.)
 * Dữ liệu sinh bằng scripts/dekiru-de-thi.mts ⇒ dekiru/bai/deThiB12.ts.
 *
 * Trường tuỳ chọn cho đề thi thử theo khuôn cô (Slot 30 — dekiru/bai/thiThuKhuonCo113.ts, 10/12/2026); đề cũ không có ⇒ chạy y cũ:
 *   `nghe`  = lời máy đọc (nhiều dòng; `女：`/`男：` đầu dòng = giọng nữ/nam, dòng trần = người dẫn). Chế độ Thi nghe tối đa 2 lần;
 *             lời thoại chỉ hiện sau khi nộp (Luyện: sau khi chọn).
 *   `doan`  = đoạn đọc hiểu hiện trên câu hỏi.
 *   `diem`  = trọng số điểm (mặc định 1; đọc hiểu của cô = 3).
 *   `phan`  = tên phần (Nghe / Trắc nghiệm / Đọc hiểu) ⇒ bảng điểm theo phần.
 */
export type CauDeThi = {
  chuDe: string; de: string; chon: string[]; dung: number; giaiThich: string; nguon: 'luyen' | 'sinh' | 'tay';
  nghe?: string; doan?: string; diem?: number; phan?: string;
};

/** Nhóm câu của ngân hàng luyện (lọc + đếm tiến độ). */
export type LoaiNH = 'tu-vn' | 'tu-nv' | 'han' | 'kata' | 'so' | 'chao' | 'np' | 'ghep' | 'dich' | 'nghe';
/**
 * Một câu của ngân hàng luyện. `k`: `chon` (trắc nghiệm — `dung` + các `sai`, trang tự xáo) · `go` (gõ kana/romaji, chấm
 * bằng chamCau) · `ghep` (xếp mảnh). `nghe` = câu máy đọc (khối nghe: chữ chỉ hiện sau khi trả lời). `pt` = số ポイント.
 * Chữ Nhật viết `{漢字|かな}` (câu hỏi đọc chữ Hán thì để chữ trần).
 */
export type CauNH =
  | { k: 'chon'; l: LoaiNH; q: string; dung: string; sai: string[]; why: string; nghe?: string; pt?: number }
  | { k: 'go'; l: LoaiNH; q: string; dap: string; alt?: string[]; why: string; nghe?: string; pt?: number }
  | { k: 'ghep'; l: LoaiNH; q: string; chips: string[]; dap: string[]; why: string; pt?: number; /** Thứ tự khác cũng đúng. */ alt?: string[][] };

/** Một câu của khối `luyenCau`. `ja` có furigana `{漢字|かな}`; `alt` = cách viết khác cũng đúng; `np` = mẫu câu (nhãn lọc). */
export type CauLuyen = { vi: string; ja: string; ro: string; alt?: string[]; np?: string; goi?: string; /** Các từ của câu (theo DSL, có ruby) — app iOS dùng làm mảnh "xếp câu" (28/11). */ tu?: string[] };

/**
 * 🧭 Sơ đồ minh hoạ (12/11/2026 — "bài học có sơ đồ cho dễ học"), vẽ bằng SVG/CSS, theo nền sáng/tối:
 *   - `timeline`: trục thời gian QUÁ KHỨ — BÂY GIỜ — TƯƠNG LAI cho thì động từ. Toạ độ `from`/`to` từ −10 (xa
 *     trong quá khứ) tới +10 (xa trong tương lai), 0 = bây giờ. `kieu`: `diem` (một lần), `doan` (kéo dài từ
 *     from tới to), `lap` (lặp lại nhiều lần trong khoảng from→to). `mau` 1–3 = màu nhóm.
 *   - `flow`: các bước nối bằng mũi tên (cấu trúc bài viết, quy trình, chiến thuật làm bài).
 *   - `mindmap`: một từ/ý ở giữa + các nhánh (họ từ, từ vựng theo chủ đề, ý cho Speaking Part 2).
 *   - `compare`: 2–4 cột đặt cạnh nhau để so sánh (đếm được vs không đếm được, formal vs informal…);
 *     `anh` = tên hình Fluent Emoji (như khối `hinh`).
 * Chữ trong mọi nhãn hiểu cú pháp Inline (`**đậm**`, `==dạ quang==`).
 */
export type SoDo =
  | {
      t: 'sodo'; kind: 'timeline'; title?: string; caption?: string;
      marks: { from: number; to?: number; label: string; kieu?: 'diem' | 'doan' | 'lap'; mau?: 1 | 2 | 3 }[];
    }
  | { t: 'sodo'; kind: 'flow'; title?: string; caption?: string; steps: { label: string; sub?: string }[] }
  | {
      t: 'sodo'; kind: 'mindmap'; title?: string; caption?: string;
      center: string; branches: { label: string; items?: string[]; anh?: string }[];
    }
  | { t: 'sodo'; kind: 'compare'; title?: string; caption?: string; cols: { title: string; anh?: string; items: string[] }[] };

/**
 * Một slide. `tieuDe` = dòng tiêu đề (dải vàng như slide lớp). `anh` = 0–4 hình (tên Fluent Emoji / URL) đặt
 * to ở giữa; `nhan` = chữ dưới từng hình (cùng thứ tự). `dong` = các dòng nội dung; `ro` = romaji ứng với
 * từng dòng (cùng chỉ số, bỏ trống được). `bang` = bảng nhỏ. `hoi`/`dap` = câu hỏi giáo viên + đáp án (ẩn,
 * bấm mới hiện). `ghi` = ghi chú giảng bằng tiếng Việt (hiện dưới slide, không vào bản in slide).
 */
export type Slide = {
  tieuDe: string;
  anh?: string[];
  nhan?: string[];
  dong?: string[];
  ro?: string[];
  bang?: { head: string[]; rows: string[][] };
  hoi?: string;
  dap?: string;
  ghi?: string;
};

/** `dan` = người dẫn bài nghe (giới thiệu, đánh số câu) — giọng riêng, khác mọi nhân vật. */
/** `ja2-*` = giọng THỨ HAI cùng giới (09/11/2026) — trang tự gán cho người thứ hai cùng giới trong một hội thoại/bài nghe. */
export type Voice = 'uk-nu' | 'uk-nam' | 'us-nu' | 'us-nam' | 'au-nu' | 'au-nam' | 'ca-nu' | 'ca-nam' | 'nz-nu' | 'nz-nam' | 'ie-nu' | 'ie-nam' | 'ja-nu' | 'ja-nam' | 'ja2-nu' | 'ja2-nam' | 'zh-nu' | 'zh-nam' | 'dan';
/** Nhân vật trong hội thoại — mỗi vai một hình và một giọng cố định. */
export type Role = 'examiner' | 'candidate' | 'a' | 'b' | 'c';

/**
 * Loại bài. Tám loại đầu dùng chung; `conversation` (hội thoại theo tình huống),
 * `kanji` (chữ Hán), `kana` (bảng chữ cái Nhật) và `review` (ôn tập) cho khoá
 * tiếng Nhật.
 */
export type Kind =
  | 'intro' | 'grammar' | 'vocab' | 'listening' | 'reading' | 'writing' | 'speaking' | 'homework'
  | 'conversation' | 'kanji' | 'kana' | 'review';

export type Lesson = {
  id: string;
  kind: Kind;
  title: string;
  /** Một câu: học xong bài này thì làm được gì. */
  goal: string;
  minutes: number;
  blocks?: Block[];
  /**
   * Chỉ có ở mục lục (manifest.ts sinh tự động): bài đã soạn nhưng nội dung
   * chưa tải. Không có thì "đã soạn" = có blocks. Đọc qua `isReady()`.
   */
  ready?: boolean;
};

/** `title`: tên bài hiện ở thẻ mục lục (vd "ニュース — Tin tức · N3: …"); không có thì lấy tên mục đầu. */
export type Day = { n: number; lessons: Lesson[]; title?: string };

/**
 * Một video bài giảng gắn với một bài (CourseDef.videos). Hai loại:
 * - YouTube: `id` = videoId 11 ký tự (iframe youtube-nocookie / trình phát của app).
 * - mp4 tự làm trên R2: có `src` (https://media.cuongthai.com/...) ⇒ thẻ `<video>`;
 *   `id` lúc đó chỉ là khoá ổn định (vd "jp-b6-p1"), không phải videoId.
 */
export type LessonVideo = {
  /** YouTube: videoId 11 ký tự. Video mp4 (`src`): khoá ổn định bất kỳ. */
  id: string;
  /** mp4 trên R2 — có trường này thì phát bằng `<video>`, KHÔNG đi YouTube. */
  src?: string;
  /** Ảnh bìa của video mp4 (tuỳ chọn). */
  poster?: string;
  /** Đúng `author_name — title` mà oEmbed trả về (scripts/yt-check.mjs). */
  credit: string;
  /** Thời lượng hiển thị, vd "12:30". */
  dur: string;
  lang: 'en' | 'vi';
  /** Một câu tiếng Việt: video nói gì, xem đoạn nào. */
  note: string;
  /** Giây bắt đầu (tuỳ chọn). */
  start?: number;
};

/**
 * Một video gắn vào MỘT MỤC của bài (CourseDef.videoNeo) — video mp4 tự làm.
 * Dữ liệu sinh tự động (vd. dekiru/videos.ts do `xuat/gan-sach.mts` ghi).
 */
export type VideoMuc = {
  /** https://media.cuongthai.com/... (mp4 H.264 faststart). */
  src: string;
  tieuDe: string;
  thoiLuongGiay?: number;
  poster?: string;
  /** Mã video ổn định (vd "jp-b6-p1") — khoá React + nhớ vị trí xem. Thiếu thì dùng `src`. */
  id?: string;
  /** Một câu: video nói gì / xem xong thì làm khối nào. */
  ghiChu?: string;
};

/**
 * Bản đồ video theo MỤC: `{ [lessonId]: { [neo]: VideoMuc[] } }`.
 *
 * `lessonId` = id bài (đúng `?bai=…`, vd `b6-ngu-phap`). `neo`:
 * - `'dau-bai'` — đầu bài (ngay dưới "Mục tiêu").
 * - `'#<đầu tiêu đề>'` — ngay dưới khối `h` đầu tiên có chữ BẮT ĐẦU bằng phần sau `#`
 *   (so sau khi bỏ furigana `{漢字|かな}`→漢字 và dấu `** == ~~`, chuẩn NFKC):
 *   `'#ポイント 48'` khớp "ポイント 48 — V ませんか…" nhưng KHÔNG khớp "ポイント 480";
 *   `'#2. Bảng 46 chữ'`, `'#Thể て'`, `'#F.'`.
 * Neo không khớp tiêu đề nào ⇒ video vẫn hiện ở đầu bài (không bao giờ mất).
 */
export type VideoNeoMap = Record<string, Record<string, VideoMuc[]>>;

