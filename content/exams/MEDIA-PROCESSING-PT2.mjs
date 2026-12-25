/**
 * Media Processing — Progress Test 2 (chương s04–s07).
 *
 * 30 câu trắc nghiệm + 2 câu lập trình làm ngay trong phòng thi. Đề giữa kỳ,
 * dễ hơn FE một bậc: hỏi CƠ CHẾ và những con số ỔN ĐỊNH (số byte, số segment,
 * nguyên văn thông báo lỗi, nội dung playlist), không hỏi số đo thời gian.
 *
 * ⚠️ MỌI con số, mọi đoạn terminal và mọi thông báo lỗi dưới đây đều CHẠY THẬT
 * trên đúng bộ công cụ mà đề FE đã dùng:
 *
 *   sharp 0.35.4 · libvips 8.18.6 (aom 3.15.0, webp 1.6.0, heif 1.23.2,
 *   mozjpeg 0826579) · ffmpeg 8.1.2 / ffprobe 8.1.2 (Homebrew, libx264 +
 *   libx265 + libvpx-vp9 + libopus + libmp3lame) · Node v22.21.0 ·
 *   darwin-arm64 · sharp.concurrency() = 8.
 *
 * File mẫu là file TỰ SINH trong một thư mục nháp NGOÀI repo — không đụng
 * `uploads/`, không đụng R2/CDN:
 *   • `clip-720p-10s.mp4` — 3.645.357 B, H.264 High + AAC LC, yuv420p, 30 fps;
 *   • `tone-16k-mono-5s.wav` (160.078 B) và `tone-44k-stereo-5s.wav` (882.078 B);
 *   • `tone-192k.mp3` (121.670 B) và `quiet.mp3` — một tone bị hạ 24 dB;
 *   • `voice.wav` — 8 giây tone có tremolo, 16 kHz mono (256.078 B);
 *   • `dyn.mp3` — một nguồn có dải động thật (LRA đo được 21,60 LU);
 *   • một bậc thang HLS ba bản dựng thật từ clip 10 giây, và một bản VOD
 *     22 giây ở `-hls_time 6`.
 *
 * ⚠️ HAI CHỖ GIÁO TRÌNH KHÁC MÁY — đã đo lại, ĐỀ THEO MÁY. Cả hai đều KHÔNG
 * nằm trong bảy chỗ mà `MEDIA-PROCESSING-FE.mjs` đã ghi:
 *
 *   • **Bài 4.2 đưa ra một luật chẩn đoán: `Normalization Type` phải đọc là
 *     `linear` khi có truyền các giá trị đo, và thấy `dynamic` trong một lượt
 *     hai pass nghĩa là "các giá trị đo vẫn chưa tới được bộ lọc".** Đo thật
 *     trên ffmpeg 8.1.2 thì luật đó SAI theo chiều báo động giả. Trên `dyn.mp3`
 *     (đo được `input_lra = 21.60`), pass 2 có ĐỦ bốn giá trị `measured_*` vẫn
 *     báo **`Normalization Type: Dynamic`** khi mục tiêu là `LRA=11`; đổi đúng
 *     một thứ — mục tiêu `LRA=25`, tức là lớn hơn dải động đo được — thì cùng
 *     lệnh ấy báo **`Linear`**. Nói cách khác `dynamic` cũng xuất hiện khi dải
 *     động của NGUỒN vượt `LRA` mục tiêu, và một nguồn tone phẳng
 *     (`input_lra = 0.00`) thì báo `Dynamic` trong mọi cấu hình đã thử. Phép
 *     kiểm đáng tin vẫn là đo lại độ to của BẢN RA. Câu 8 hỏi đúng chỗ này.
 *
 *   • **Bài 4.1 nói một MP4 có `moov` ở cuối đọc từ `pipe:0` sẽ báo
 *     `Invalid data found when processing input`.** Đo thật trên ffmpeg 8.1.2
 *     thì thông báo là **`stream 0, offset 0x30: partial file`** (rồi
 *     `Last message repeated 1 times`). Kết luận của bài không đổi — cùng file
 *     ấy với `moov` ở ĐẦU thì đọc qua `pipe:0` chạy ngon và trả về một JPEG
 *     62.372 B — nhưng chuỗi để `grep` trong log thì khác. Câu 5 dùng nguyên
 *     văn của máy.
 *
 * ⚠️ NHỮNG SỐ ĐO ĐÃ TRÁNH RA ĐỀ (không ổn định hoặc không tái hiện được):
 *   • **Mọi phép đo THỜI GIAN.** Máy này đang chạy nhiều agent khác. Không có
 *     một con số mili-giây nào trong đề; chỗ nào giáo trình nói bằng thời gian
 *     (81 s so với 19 s của preset, 4,3× thông lượng, 2,7× CPU của HLS) thì câu
 *     hỏi chuyển sang hỏi CƠ CHẾ hoặc hỏi số byte và số object.
 *   • **Tỉ lệ byte của một lượt encode có mất dữ liệu so với công thức.** Đo
 *     thật 8 giây tiếng nói ở `-b:a 24k` bằng libopus: công thức
 *     `bitrate ÷ 8 × giây` cho 24.000 B còn file ra 28.768 B (VBR cộng phần bọc
 *     container Ogg). Vì thế câu 31 gọi thẳng con số ấy là ƯỚC LƯỢNG, và không
 *     câu trắc nghiệm nào bắt đối chiếu byte của một file đã nén với công thức
 *     — chỉ phần PCM, thứ khớp chính xác tới từng byte, mới được đem ra hỏi.
 *   • **`-tune zerolatency` "tốn thêm 10–15% byte"**: trên nguồn tổng hợp của
 *     tôi nó tốn thêm 80% (613.144 B so với 340.248 B). Nguồn tổng hợp chuyển
 *     động mạnh không đại diện ⇒ không ra đề theo con số ấy.
 *   • **`EXT-X-ENDLIST` khi bỏ `-hls_playlist_type vod`**: FE đã ghi nhận rằng
 *     ffmpeg 8.1.2 vẫn ghi `ENDLIST` trong cả hai trường hợp. Đề PT2 không ra
 *     câu nào dựa vào việc thiếu `ENDLIST`; hệ quả THẬT của việc bỏ cờ đó được
 *     đo trên một nguồn dài hơn và để dành cho PT3.
 *   • Dữ kiện phía trình duyệt và giá dịch vụ (hls.js, thuộc tính `<video>`,
 *     giá R2/S3, mốc LUFS của Spotify) là dữ kiện TRÍCH DẪN, không đo được ở
 *     đây — những câu chạm tới chúng đều hỏi cơ chế hoặc hỏi nửa đo được.
 *
 * Phân bố câu theo chương:
 *   s04 âm thanh .................. 8   (q1–q8)
 *   s05 đường ống upload .......... 8   (q9–q16)
 *   s06 chi phí ................... 7   (q17–q23)
 *   s07 streaming ................. 7   (q24–q30)
 *   2 câu lập trình ............... q31 (ngân sách âm thanh) · q32 (số học HLS)
 *
 * Phân bố vị trí đáp án — 28 câu một đáp án + 2 câu "chọn HAI" = 32 lượt chọn,
 * chia A 8 · B 8 · C 8 · D 8. Kiểm bằng:
 *   node -e "import('./content/exams/MEDIA-PROCESSING-PT2.mjs').then(m=>{const d={};m.default.exams[0].questions.filter(q=>q.kind==='MCQ').forEach(q=>q.correctIndexes.forEach(c=>d[c]=(d[c]||0)+1));console.log(d)})"
 *
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/MEDIA-PROCESSING-PT2.mjs --apply
 */
import { B, EX, code, c, RUBRIC_CODE, ptInstructions, mcq, codeQ } from './_lib/media-exam-kit.mjs';

export default {
  course: { slug: 'media-processing' },
  exams: [
    {
      kind: 'FE',
      code: 'PT2',
      source: 'SAMPLE',
      sortOrder: 2,
      title: B(
        'Progress Test 2 — Chapters 4–7 (audio, the upload pipeline, cost, streaming)',
        'Kiểm tra tiến độ 2 — Chương 4–7 (âm thanh, đường ống upload, chi phí, streaming)',
      ),
      description: B(
        'Second third of the Media Processing course: piping instead of temp files, loudness normalization and the bug that made it do nothing, one door for every upload, key design, what CPU actually costs on a fixed VPS, and when a plain MP4 beats HLS. 30 multiple-choice questions plus 2 coding questions you write here in the exam room.',
        'Một phần ba giữa của khoá Media Processing: chảy dòng qua pipe thay vì file tạm, chuẩn hoá độ to và con bug khiến nó không làm gì, một cửa vào duy nhất cho mọi upload, thiết kế key, CPU thật sự tốn bao nhiêu trên một VPS cố định, và khi nào một file MP4 thường thắng HLS. 30 câu trắc nghiệm và 2 câu lập trình viết ngay trong phòng thi.',
      ),
      durationMinutes: 75,
      totalPoints: 10,
      passMark: 4,
      shuffleQuestions: false,
      shuffleOptions: false,
      isPublished: true,
      instructions: ptInstructions(2, '4–7'),
      questions: [
        // ── Chương 4 — Âm thanh ─────────────────────────────────────────
        mcq({
          prompt: B(
            'Five 5-second PCM files written by ffmpeg and measured on disk:' + code(
              ' 8 kHz mono     →  80,078 B\n' +
              '16 kHz mono     → 160,078 B\n' +
              '24 kHz mono     → 240,078 B\n' +
              '44.1 kHz stereo → 882,078 B\n' +
              '48 kHz stereo   → 960,078 B',
            ) + 'A voice-note feature currently records at 44.1 kHz stereo. A reviewer proposes 16 kHz mono. What is the argument, and what is the honest limit of it?',
            'Năm file PCM 5 giây do ffmpeg ghi ra và đo trên đĩa:' + code(
              ' 8 kHz mono     →  80.078 B\n' +
              '16 kHz mono     → 160.078 B\n' +
              '24 kHz mono     → 240.078 B\n' +
              '44,1 kHz stereo → 882.078 B\n' +
              '48 kHz stereo   → 960.078 B',
            ) + 'Một tính năng ghi âm giọng nói đang thu ở 44,1 kHz stereo. Một người review đề xuất 16 kHz mono. Lập luận là gì, và giới hạn thật thà của lập luận ấy nằm ở đâu?',
          ),
          options: [
            B(
              'The table shows the constant 78-byte WAV header overhead dominates at low sample rates, so the actual disk saving is much smaller than the ratio looks and only pays off above 30 seconds',
              'Bảng này cho thấy phần dôi 78 byte cố định của header WAV chi phối ở tần số lấy mẫu thấp, nên phần tiết kiệm thật nhỏ hơn tỉ lệ trông thấy và chỉ đáng kể với đoạn thu dài trên 30 giây',
            ),
            B(
              'Halving the sample rate cuts both bytes and bandwidth in half, so the reviewer is making two cuts at once — the riskier half is dropping stereo to mono because human ears notice it first',
              'Giảm một nửa tần số lấy mẫu giúp giảm một nửa số byte và băng thông, nên người review đang cắt hai thứ cùng lúc — nửa rủi ro hơn là bỏ stereo sang mono vì tai người dễ nhận ra nhất',
            ),
            B(
              'By Nyquist, 16 kHz captures frequencies up to 8 kHz — almost all human speech — at 5.5× fewer bytes than 44.1 kHz stereo; the limit is that it applies only to voice and cuts half the audible band of music',
              'Theo định lý Nyquist, 16 kHz thu được tần số tới 8 kHz — gần trọn tiếng nói — với số byte ít hơn 5,5 lần so với 44,1 kHz stereo; giới hạn là chỉ đúng cho giọng nói, còn với nhạc sẽ mất nửa dải nghe được',
            ),
            B(
              '16 kHz is simply what speech-recognition models require, so the gain is strictly about compatibility — storage bytes stay roughly the same because encoders raise bitrate at lower sample rates',
              '16 kHz chỉ là mức các mô hình nhận dạng giọng nói yêu cầu, nên lợi ích thuần túy là tính tương thích — dung lượng lưu trữ gần như giữ nguyên vì bộ mã hóa sẽ tăng bitrate ở tần số mẫu thấp hơn',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Nyquist is the whole argument and the numbers line up with it exactly: every row is <code>rate × 2 × channels × 5</code> plus a fixed 78-byte header, so the ratio is a property of the three knobs and nothing else. The repo pins 16 kHz for its robot voice for a second reason worth knowing — the speech model on the way in and the speaker on the way out both want that rate, so nothing has to be resampled — and the corresponding trap is the reverse direction: upsampling a 16 kHz recording to 44.1 kHz invents nothing while multiplying the bytes by 2.75, exactly like upscaling an image.',
            'Nyquist là toàn bộ lập luận và các con số khớp với nó chính xác: dòng nào cũng bằng <code>tần số × 2 × số kênh × 5</code> cộng một header cố định 78 byte, nên tỉ lệ là thuộc tính của ba cái núm vặn chứ không của gì khác. Kho này ghim 16 kHz cho giọng robot vì một lý do thứ hai đáng biết — mô hình tiếng nói ở đầu vào và cái loa ở đầu ra đều muốn đúng tần số ấy, nên chẳng có gì phải lấy mẫu lại — và cái bẫy tương ứng nằm ở chiều ngược lại: nâng một bản thu 16 kHz lên 44,1 kHz chẳng tạo ra thông tin nào mà lại nhân số byte lên 2,75 lần, y hệt việc phóng to một tấm ảnh.',
          ),
        }),

        mcq({
          prompt: B(
            'The repo tries two MP3 decoders in a fixed order, alongside the Docker image sizes it deploys with:' + code(
              'const DECODERS = [\n' +
              "  { bin: 'mpg123', args: (r) => ['-q','--mono','-r',String(r),'-s','-'] },\n" +
              "  { bin: 'ffmpeg', args: (r) => ['-i','pipe:0','-f','s16le','-ac','1','-ar',String(r),'pipe:1'] },\n" +
              ']\n' +
              '\n' +
              'node:22-alpine        ~140 MB\n' +
              '  + ffmpeg (full)     ~220 MB   (+80 MB)\n' +
              '  + mpg123 only     ~141.5 MB   (+1.5 MB)',
            ) + 'What does this fallback setup buy, and what does it cost?',
            'Kho này thử hai bộ giải mã MP3 theo một thứ tự cố định, kèm kích thước ảnh Docker khi triển khai:' + code(
              'const DECODERS = [\n' +
              "  { bin: 'mpg123', args: (r) => ['-q','--mono','-r',String(r),'-s','-'] },\n" +
              "  { bin: 'ffmpeg', args: (r) => ['-i','pipe:0','-f','s16le','-ac','1','-ar',String(r),'pipe:1'] },\n" +
              ']\n' +
              '\n' +
              'node:22-alpine        ~140 MB\n' +
              '  + ffmpeg (đầy đủ)   ~220 MB   (+80 MB)\n' +
              '  + chỉ mpg123      ~141,5 MB   (+1,5 MB)',
            ) + 'Cách dự phòng theo thứ tự này mua về cái gì, và tốn cái gì?',
          ),
          options: [
            B(
              'It buys raw speed because mpg123 decodes MP3 several times faster than ffmpeg — and it costs reliability on unusual bitrates, which is why ffmpeg stays in the list as a runtime fallback when mpg123 rejects a file',
              'Nó mua về tốc độ thuần vì mpg123 giải mã MP3 nhanh hơn ffmpeg vài lần — và cái giá là kém tin cậy với bitrate lạ, nên ffmpeg vẫn nằm trong danh sách để dự phòng lúc chạy khi mpg123 từ chối một file',
            ),
            B(
              'It lets production ship only mpg123 (saving 78.5 MB per pull) while preferring mpg123 when both exist and falling back to ffmpeg on dev laptops — costing decoder parity between prod and dev, which needs a test',
              'Giúp production chỉ cài mpg123 (tiết kiệm 78,5 MB mỗi lượt kéo ảnh), ưu tiên mpg123 khi có cả hai và lùi về ffmpeg trên máy dev — đổi lại prod và dev chạy hai bộ giải mã khác nhau nên cần test',
            ),
            B(
              'It buys a smaller attack surface because mpg123 parses only MP3 while ffmpeg exposes dozens of demuxers to untrusted bytes — and it costs nothing measurable, since Docker layer caching amortizes the image difference away',
              'Nó mua về bề mặt tấn công nhỏ hơn vì mpg123 chỉ đọc MP3 còn ffmpeg phơi hàng chục demuxer trước dữ liệu không tin cậy — và chẳng tốn gì đo được vì cache tầng Docker đã bù hết phần chênh lệch kích thước ảnh',
            ),
            B(
              'It buys nothing operationally because the order only affects the first call before the working binary is memoized — and its only cost is one wasted ENOENT spawn per process start, which is why memoization exists',
              'Nó không mang lại lợi ích vận hành nào vì thứ tự chỉ ảnh hưởng lần gọi đầu trước khi tệp chạy được ghi nhớ — và cái giá duy nhất là một lượt spawn ENOENT thừa mỗi lần khởi động, đó là lý do phải ghi nhớ',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Keeping <code>mpg123</code> first with <code>ffmpeg</code> as fallback lets production images install only <code>mpg123</code> (~1.5 MB instead of ~80 MB, saving 78.5 MB on every fresh pull) while still working seamlessly on developer machines that already have <code>ffmpeg</code> and rarely install <code>mpg123</code>. Preferring <code>mpg123</code> first also ensures any environment with both binaries stays aligned with production. Option D describes a real mechanism (memoizing the chosen decoder after the first call) rather than the architectural trade-off. Option C names a real secondary security benefit, but its second half is false: 78.5 MB still matters on fresh pulls and cold nodes. The real cost is running two different decoders across dev and prod—assuming comparable s16le PCM output should be backed by a test.',
            'Đặt <code>mpg123</code> trước và dự phòng bằng <code>ffmpeg</code> cho phép ảnh production chỉ cài <code>mpg123</code> (~1,5 MB thay vì ~80 MB, tiết kiệm 78,5 MB trên mỗi lần kéo ảnh mới) mà vẫn chạy trơn trên máy dev vốn thường sẵn <code>ffmpeg</code> nhưng ít khi cài <code>mpg123</code>. Ưu tiên <code>mpg123</code> trước cũng đảm bảo môi trường nào cài cả hai sẽ dùng đúng bộ giải mã như production. Lựa chọn D chỉ mô tả cơ chế ghi nhớ sau lần gọi đầu chứ không phải lý do kiến trúc. Lựa chọn C nêu một lợi ích bảo mật phụ có thật, nhưng nửa sau sai: 78,5 MB vẫn tốn trên mọi lần kéo ảnh mới. Cái giá thật là dev và prod chạy hai bộ giải mã khác nhau — giả định rằng đầu ra PCM 16 bit có dấu giống nhau cần được kiểm bằng test.',
          ),
        }),

        mcq({
          prompt: B(
            'Decoding MP3 to PCM and re-encoding to Opus, with no intermediate file and no intermediate Buffer:' + code(
              "const decoder = spawn('mpg123', ['-q','--mono','-r','48000','-s','-'])\n" +
              "const encoder = spawn('ffmpeg', ['-f','s16le','-ar','48000','-ac','1','-i','pipe:0',\n" +
              "                                 '-c:a','libopus','-b:a','24k','-f','ogg','pipe:1'])\n" +
              '\n' +
              'decoder.stdout.pipe(encoder.stdin)\n' +
              'decoder.stdin.end(mp3Buffer)\n' +
              "encoder.stdout.on('data', (c) => chunks.push(c))\n" +
              'decoder.stderr.resume()\n' +
              'encoder.stderr.resume()',
            ) + 'Why are the last two lines there, and what does the <code>.pipe()</code> change about memory?',
            'Giải mã MP3 thành PCM rồi encode lại sang Opus, không file trung gian và không Buffer trung gian:' + code(
              "const decoder = spawn('mpg123', ['-q','--mono','-r','48000','-s','-'])\n" +
              "const encoder = spawn('ffmpeg', ['-f','s16le','-ar','48000','-ac','1','-i','pipe:0',\n" +
              "                                 '-c:a','libopus','-b:a','24k','-f','ogg','pipe:1'])\n" +
              '\n' +
              'decoder.stdout.pipe(encoder.stdin)\n' +
              'decoder.stdin.end(mp3Buffer)\n' +
              "encoder.stdout.on('data', (c) => chunks.push(c))\n" +
              'decoder.stderr.resume()\n' +
              'encoder.stderr.resume()',
            ) + 'Hai dòng cuối để làm gì, và <code>.pipe()</code> thay đổi điều gì về bộ nhớ?',
          ),
          options: [
            B(
              'Either child can deadlock if its own unread stderr pipe fills up — and <code>.pipe()</code> streams PCM in chunks so the full decoded audio never sits in RAM, dropping peak memory to the in-flight buffers',
              'Cả hai tiến trình con đều có thể treo nếu ống stderr không ai đọc bị đầy — và <code>.pipe()</code> đẩy PCM theo từng mẩu nên âm thanh giải mã không nằm nguyên khối trong RAM, giữ bộ nhớ đỉnh thấp',
            ),
            B(
              'They flush both stderr streams so log lines arrive in strict order — and <code>.pipe()</code> does not save memory because Node still buffers the whole PCM stream between processes to keep the chain reliable',
              'Chúng xả cả hai luồng stderr để các dòng lỗi tới đúng thứ tự — còn <code>.pipe()</code> không tiết kiệm bộ nhớ vì Node vẫn gom trọn luồng PCM giữa hai tiến trình để giữ chuỗi chạy ổn định',
            ),
            B(
              'They stop both children from inheriting the parent stderr and interleaving output — and <code>.pipe()</code> halves memory because only one of the two processes holds a full decoded PCM buffer at a time',
              'Chúng ngăn hai tiến trình con thừa hưởng stderr của cha và trộn lẫn đầu ra — còn <code>.pipe()</code> giảm một nửa bộ nhớ vì tại một thời điểm chỉ một trong hai tiến trình giữ trọn bộ đệm PCM đã giải mã',
            ),
            B(
              'Only the encoder\'s <code>resume()</code> is actually needed: <code>.pipe()</code> already drains everything the decoder writes, so the decoder\'s <code>resume()</code> is purely defensive and has no effect on deadlocks',
              'Chỉ <code>resume()</code> của bộ encode mới thật sự cần: <code>.pipe()</code> đã rút cạn mọi thứ bộ giải mã ghi ra, nên <code>resume()</code> của bộ giải mã chỉ để phòng thủ và không ảnh hưởng tới bế tắc',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Option D is the tempting one and it confuses two different pipes: <code>.pipe()</code> drains <code>stdout</code>, and each child has its own <code>stderr</code> with its own kernel buffer — leave either unread and that child blocks on a write nobody is reading, halfway through a chain. The memory claim is the reason to build it this way at all: the course measured the same 5-minute MP3 three ways, and the streamed chain held only the in-flight chunks while the buffered version held the whole decoded PCM. Option B has the mechanism backwards: <code>.pipe()</code> exists precisely so Node does NOT hold the data.',
            'Lựa chọn D là cái hấp dẫn và nó nhầm lẫn hai cái pipe khác nhau: <code>.pipe()</code> rút cạn <code>stdout</code>, còn mỗi tiến trình con có <code>stderr</code> riêng với bộ đệm nhân riêng — để một trong hai không ai đọc thì tiến trình ấy chặn ở một lệnh ghi không ai đọc, ngay giữa chuỗi. Còn phần khẳng định về bộ nhớ mới là lý do người ta dựng chuỗi kiểu này: giáo trình đã đo cùng một file MP3 dài 5 phút theo ba cách, và chuỗi chảy dòng chỉ giữ những mẩu đang trên đường trong khi bản gom buffer giữ trọn đám PCM đã giải mã. Lựa chọn B hiểu ngược cơ chế: <code>.pipe()</code> tồn tại chính là để Node KHÔNG phải giữ dữ liệu.',
          ),
        }),

        mcq({
          prompt: B(
            'Two details in the repo\'s decoder wrapper:' + code(
              'let settled = false\n' +
              'const done = (e, buf) => {\n' +
              '  if (settled) return; settled = true\n' +
              '  clearTimeout(timer); releaseSlot()\n' +
              '  e ? reject(e) : resolve(buf)\n' +
              '}\n' +
              '…\n' +
              'const timer = setTimeout(() => {\n' +
              "  ff.kill('SIGKILL')\n" +
              "  done(new Error(`${dec.bin} quá hạn 15s`))\n" +
              '}, 15_000)',
            ) + 'Why <code>settled</code>, and why SIGKILL rather than SIGTERM?',
            'Hai chi tiết trong lớp bọc bộ giải mã của kho:' + code(
              'let settled = false\n' +
              'const done = (e, buf) => {\n' +
              '  if (settled) return; settled = true\n' +
              '  clearTimeout(timer); releaseSlot()\n' +
              '  e ? reject(e) : resolve(buf)\n' +
              '}\n' +
              '…\n' +
              'const timer = setTimeout(() => {\n' +
              "  ff.kill('SIGKILL')\n" +
              "  done(new Error(`${dec.bin} quá hạn 15s`))\n" +
              '}, 15_000)',
            ) + 'Vì sao cần <code>settled</code>, và vì sao dùng SIGKILL chứ không phải SIGTERM?',
          ),
          options: [
            B(
              '<code>settled</code> prevents Node from throwing an unhandled error when a Promise resolves twice; SIGKILL is needed because <code>spawn</code> without a shell blocks SIGTERM delivery to child processes',
              '<code>settled</code> ngăn Node ném lỗi chưa được bắt khi một Promise bị resolve hai lần; cần SIGKILL vì <code>spawn</code> không qua shell sẽ chặn không cho gửi SIGTERM tới tiến trình con',
            ),
            B(
              '<code>settled</code> makes the wrapper safe when two callers share one child process; SIGKILL prevents the child from running exit cleanup handlers that might delete the decoded output file on disk',
              '<code>settled</code> giúp lớp bọc an toàn khi hai bên gọi dùng chung một tiến trình con; SIGKILL ngăn tiến trình con chạy hàm dọn dẹp lúc thoát rồi lỡ tay xóa mất file đầu ra trên đĩa',
            ),
            B(
              '<code>settled</code> stops <code>releaseSlot()</code> running twice when <code>error</code>, <code>close</code>, and timeout overlap; SIGKILL cannot be ignored by a wedged native process, unlike SIGTERM',
              '<code>settled</code> ngăn <code>releaseSlot()</code> chạy hai lần khi <code>error</code>, <code>close</code> và timeout chồng lên nhau; SIGKILL không thể bị một tiến trình gốc đang treo phớt lờ như SIGTERM',
            ),
            B(
              'Neither is needed on modern Node: since v18, <code>close</code> subsumes <code>error</code> so only one event fires, and <code>child.kill()</code> escalates from SIGTERM to SIGKILL automatically after a short grace period',
              'Cả hai đều không cần trên Node hiện đại: từ v18, <code>close</code> bao luôn <code>error</code> nên chỉ một sự kiện nổ, và <code>child.kill()</code> tự động leo thang từ SIGTERM lên SIGKILL sau một khoảng ân hạn ngắn',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Calling <code>resolve</code> or <code>reject</code> a second time on a Promise is itself a silent no-op — the real danger is running side effects inside <code>done()</code> twice (such as <code>releaseSlot()</code>, freeing a semaphore slot twice, or double-counting metrics) when both <code>error</code> and <code>close</code> fire, or when a timeout triggers right before <code>close</code>. And SIGTERM is a polite request that a child wedged in a native loop can ignore; SIGKILL is enforced by the kernel. Use SIGTERM when you want clean shutdown, and SIGKILL when a timeout exists precisely because the process stopped responding.',
            'Gọi <code>resolve</code> hay <code>reject</code> lần thứ hai trên một Promise bản thân nó là lệnh rỗng im lặng — rủi ro thật nằm ở các tác dụng phụ bên trong <code>done()</code> (như <code>releaseSlot()</code> nhả suất semaphore hai lần, hay đếm chỉ số hai lượt) khi cả <code>error</code> và <code>close</code> đều nổ, hoặc khi timeout kích hoạt ngay trước <code>close</code>. Còn SIGTERM là một lời đề nghị mà tiến trình con kẹt trong vòng lặp mã gốc có thể phớt lờ; SIGKILL do nhân hệ điều hành cưỡng chế. Dùng SIGTERM khi muốn thoát sạch sẽ, và dùng SIGKILL khi timeout tồn tại chính vì tiến trình đã ngừng phản hồi.',
          ),
        }),

        mcq({
          prompt: B(
            'Two complete MP4 files — identical except <code>front.mp4</code> has its <code>moov</code> index at the start and <code>end.mp4</code> has it at the end — are piped into ffmpeg 8.1.2:' + code(
              'cat front.mp4 | ffmpeg -i pipe:0 -frames:v 1 …  → exit 0, 62,372 B JPEG\n' +
              'cat end.mp4   | ffmpeg -i pipe:0 -frames:v 1 …  → exit 183, 0 B\n' +
              '  [in#0/mov,mp4,…] stream 0, offset 0x30: partial file\n' +
              '  [in#0/mov,mp4,…] Error during demuxing: Invalid data found when processing input\n' +
              '\n' +
              'both files: complete on disk, 3,645,357 B each',
            ) + 'Choose <b>TWO</b> statements this measurement supports.',
            'Hai file MP4 nguyên vẹn — giống hệt nhau trừ việc <code>front.mp4</code> đặt chỉ mục <code>moov</code> ở đầu còn <code>end.mp4</code> đặt ở cuối — được đẩy qua pipe vào ffmpeg 8.1.2:' + code(
              'cat front.mp4 | ffmpeg -i pipe:0 -frames:v 1 …  → exit 0, JPEG 62.372 B\n' +
              'cat end.mp4   | ffmpeg -i pipe:0 -frames:v 1 …  → exit 183, 0 B\n' +
              '  [in#0/mov,mp4,…] stream 0, offset 0x30: partial file\n' +
              '  [in#0/mov,mp4,…] Error during demuxing: Invalid data found when processing input\n' +
              '\n' +
              'cả hai file: nguyên vẹn trên đĩa, mỗi file 3.645.357 B',
            ) + 'Chọn <b>HAI</b> phát biểu mà phép đo này chứng minh.',
          ),
          options: [
            B(
              'Piping arbitrary user MP4s through <code>pipe:0</code> fails when <code>moov</code> is at the end since FFmpeg cannot seek back to frames; reliable handling needs a seekable file',
              'Đẩy MP4 tùy ý qua <code>pipe:0</code> hỏng khi <code>moov</code> ở cuối vì FFmpeg không tua ngược về khung hình được; xử lý tin cậy cần một file tua được trên đĩa',
            ),
            B(
              'The <code>partial file</code> log reflects what FFmpeg can reach in a one-way pipe, not disk truncation — treating it as a cut-off upload sends you chasing the wrong bug',
              'Dòng <code>partial file</code> chỉ phản ánh thứ FFmpeg với tới trong pipe một chiều chứ không phải file bị cụt trên đĩa — coi đó là lỗi cắt upload sẽ tìm sai hướng',
            ),
            B(
              'The gap between the two runs is just the default lookahead limit: <code>end.mp4</code> needs more than 64 KB to discover its streams, so raising <code>-probesize</code> makes both piped commands succeed',
              'Khác biệt giữa hai lượt chạy chỉ là giới hạn nhìn trước mặc định: <code>end.mp4</code> cần quá 64 KB để dò ra luồng video, nên tăng <code>-probesize</code> lên sẽ giúp cả hai câu lệnh qua pipe đều thành công',
            ),
            B(
              'Adding <code>-movflags +faststart</code> before <code>-i pipe:0</code> fixes the second run by instructing the MP4 demuxer to buffer incoming bytes in memory until the trailing <code>moov</code> atom arrives',
              'Thêm <code>-movflags +faststart</code> trước <code>-i pipe:0</code> sẽ sửa được lượt chạy thứ hai vì nó bảo demuxer MP4 giữ sẵn dữ liệu đầu vào trong bộ nhớ cho tới khi nguyên tử <code>moov</code> ở cuối tới nơi',
            ),
          ],
          correct: [0, 1],
          explanation: EX(
            'When <code>moov</code> sits at the end of a non-seekable pipe, FFmpeg skips forward past the media payload to read the index, sees that frame 0 starts back at offset <code>0x30</code>, and fails when it tries to seek backward on <code>pipe:0</code>—logging <code>partial file</code> followed by <code>Invalid data found when processing input</code> (exit 183). That means you cannot rely on <code>pipe:0</code> for arbitrary user MP4 uploads (write to a seekable temp file first), and <code>partial file</code> here reflects non-seekability rather than a truncated file on disk. <code>-probesize</code> cannot enable backward seeks on a pipe, and <code>-movflags +faststart</code> is an output muxer option that does nothing when reading input.',
            'Khi <code>moov</code> nằm ở cuối một pipe không tua được, FFmpeg nhảy qua phần dữ liệu media để đọc chỉ mục, thấy khung hình đầu nằm ngược lại ở vị trí <code>0x30</code>, rồi hỏng khi cố tua ngược trên <code>pipe:0</code> — in ra <code>partial file</code> kèm <code>Invalid data found when processing input</code> (exit 183). Điều đó có nghĩa là bạn không thể dựa vào <code>pipe:0</code> cho file MP4 tùy ý của người dùng (hãy ghi ra file tạm tua được trước), và <code>partial file</code> ở đây phản ánh việc không tua được chứ không phải file trên đĩa bị cụt. <code>-probesize</code> không tạo ra khả năng tua ngược trên pipe, còn <code>-movflags +faststart</code> là cờ của muxer đầu ra nên vô tác dụng lúc đọc đầu vào.',
          ),
        }),

        mcq({
          prompt: B(
            'Writing, rather than reading, an MP4 over a pipe:' + code(
              'ffmpeg -i clip.mp4 -c copy -f mp4 pipe:1 > out.mp4\n' +
              '  exit 234 · 0 bytes written\n' +
              '  [mp4 @ 0x…] muxer does not support non seekable output\n' +
              '\n' +
              'ffmpeg -i clip.mp4 -c copy -f mp4 -movflags frag_keyframe+empty_moov pipe:1 > out.mp4\n' +
              '  exit 0 · 3,641,059 bytes written',
            ) + 'What did the second flag change?',
            'Việc GHI — chứ không phải đọc — một file MP4 qua pipe:' + code(
              'ffmpeg -i clip.mp4 -c copy -f mp4 pipe:1 > out.mp4\n' +
              '  exit 234 · ghi ra 0 byte\n' +
              '  [mp4 @ 0x…] muxer does not support non seekable output\n' +
              '\n' +
              'ffmpeg -i clip.mp4 -c copy -f mp4 -movflags frag_keyframe+empty_moov pipe:1 > out.mp4\n' +
              '  exit 0 · ghi ra 3.641.059 byte',
            ) + 'Cờ thứ hai đã thay đổi điều gì?',
          ),
          options: [
            B(
              'It disabled the MP4 index completely, writing a headerless elementary video stream that browsers cannot seek and only FFmpeg can demux back',
              'Nó tắt hẳn chỉ mục MP4, ghi ra một luồng video thô không header mà trình duyệt không tua được và chỉ FFmpeg mới tách đọc lại được',
            ),
            B(
              'It buffered the entire output in RAM so the muxer could seek inside memory instead of the pipe, which is why the final byte count shrank slightly',
              'Nó gom toàn bộ đầu ra vào RAM để muxer tua ngay trong bộ nhớ thay vì trong pipe, đó là lý do tổng số byte cuối cùng giảm nhẹ',
            ),
            B(
              'It wrote a fragmented MP4 — self-describing fragments starting at keyframes — so the muxer only writes forward without seeking back',
              'Nó ghi ra MP4 phân mảnh — chuỗi mảnh tự mô tả bắt đầu ở mỗi frame khóa — để muxer chỉ ghi tiến về trước mà không phải tua ngược lại',
            ),
            B(
              'It caused FFmpeg to silently switch to the Matroska muxer, which accepts non-seekable pipes; the <code>.mp4</code> filename on the redirect target is now wrong',
              'Nó khiến FFmpeg âm thầm đổi sang muxer Matroska vốn hỗ trợ đầu ra không tua được; phần đuôi <code>.mp4</code> trên file nhận chuyển hướng lúc này là sai định dạng',
            ),
          ],
          correct: 2,
          explanation: EX(
            'A plain MP4 muxer writes the payload, then computes the <code>moov</code> index, then seeks back to place it — which a pipe forbids, hence exit 234 and zero bytes. Fragmented MP4 removes the need to seek by making every fragment carry its own small index. The cost is a little size and a format some older players handle poorly; the gain is that the output becomes a stream, which is also what makes MP4 usable for live delivery. Note that a genuine muxer swap would change the byte count far more than 4,298 B.',
            'Một muxer MP4 thường ghi phần tải trọng, rồi tính chỉ mục <code>moov</code>, rồi TUA NGƯỢC về để đặt nó vào — điều mà một pipe cấm, nên mới có exit 234 và 0 byte. MP4 phân mảnh bỏ được nhu cầu tua bằng cách cho mỗi mảnh mang chỉ mục nhỏ của riêng nó. Cái giá là dôi ra một chút kích thước và một số player cũ xử lý kém; cái được là bản ra trở thành một luồng chảy, và đó cũng chính là thứ khiến MP4 dùng được cho phát trực tiếp. Để ý thêm rằng một lần đổi muxer thật sự sẽ làm số byte lệch nhiều hơn 4.298 B rất nhiều.',
          ),
        }),

        mcq({
          prompt: B(
            'The repo targets <code>I=-14 LUFS</code>, <code>TP=-1.5 dBTP</code>, <code>LRA=11 LU</code>, all overridable by env. Two of those three numbers are worth being able to defend. Which explanation is right?',
            'Kho này đặt mục tiêu <code>I=-14 LUFS</code>, <code>TP=-1,5 dBTP</code>, <code>LRA=11 LU</code>, cả ba đều đổi được bằng biến môi trường. Hai trong ba con số ấy đáng để bạn bảo vệ được. Cách giải thích nào đúng?',
          ),
          options: [
            B(
              '-14 LUFS aligns with major streaming platforms so tracks play at a familiar loudness; -1.5 dBTP leaves true-peak headroom so lossy codecs do not clip inter-sample peaks on playback',
              '-14 LUFS khớp chuẩn các nền tảng streaming lớn để âm lượng đồng đều với thư viện khác; -1,5 dBTP chừa dự trữ true peak để codec có mất dữ liệu không xén đỉnh liên-mẫu khi phát',
            ),
            B(
              '-14 LUFS is the loudest level at which 16-bit PCM stays clear of quantization noise, and -1.5 dBTP is the standard analog headroom that broadcast desks reserve for the transmitter chain',
              '-14 LUFS là mức to nhất mà âm thanh PCM 16 bit còn sạch nhiễu lượng tử hóa, còn -1,5 dBTP là khoảng dự trữ tương tự tiêu chuẩn mà bàn phát sóng chừa sẵn cho chuỗi máy phát',
            ),
            B(
              '-14 LUFS is a per-track average that the filter enforces sample by sample, and -1.5 dBTP is the ceiling that stops gain adjustments from ever exceeding 1.5 dB in either direction',
              '-14 LUFS là mức trung bình theo bài mà bộ lọc ép chặt trên từng mẫu, còn -1,5 dBTP là mức trần ngăn hệ số gain vượt quá 1,5 dB theo bất kỳ chiều nào trên từng mẫu đơn lẻ',
            ),
            B(
              'Both values come straight from EBU R128 unchanged: the broadcast standard specifies -14 LUFS for streaming and -1.5 dBTP as its true-peak ceiling, which is why platforms share the pair',
              'Cả hai con số đều lấy nguyên từ chuẩn EBU R128: chuẩn phát sóng này quy định -14 LUFS cho streaming và -1,5 dBTP làm trần true peak, đó là lý do các nền tảng dùng chung một cặp',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Option D is the plausible-sounding history and it is wrong in a way worth knowing: EBU R128 is a BROADCAST standard and its target is -23 LUFS, much quieter; -14 LUFS is where Spotify, YouTube, and Amazon Music independently landed, while Apple Music sits at -16. The -1.5 dBTP true-peak headroom protects against a real physical effect: a lossy decoder reconstructs a continuous waveform between samples, and that waveform can overshoot the highest PCM sample (an inter-sample peak), so a file measuring 0 dBFS in PCM can still clip audibly as an MP3. Keeping all three values in env vars makes them product settings rather than hardcoded constants.',
            'Lựa chọn D là phần lịch sử nghe hợp lý mà sai theo một kiểu đáng biết: EBU R128 là chuẩn PHÁT SÓNG và mục tiêu của nó là -23 LUFS, nhỏ hơn nhiều; -14 LUFS là chỗ Spotify, YouTube và Amazon Music độc lập cùng hội tụ, còn Apple Music ở mức -16. Khoảng dự trữ true peak -1,5 dBTP tránh một hiệu ứng vật lý có thật: bộ giải mã tái tạo dạng sóng liên tục giữa các mẫu và dạng sóng ấy có thể vọt quá mẫu PCM cao nhất (đỉnh liên-mẫu), nên file đo 0 dBFS ở PCM vẫn có thể xén đỉnh nghe thấy khi chuyển sang MP3. Để cả ba tham số trong biến môi trường giúp chúng là quyết định sản phẩm thay vì hằng số cứng.',
          ),
        }),

        mcq({
          prompt: B(
            'The course gives a diagnostic: "<code>Normalization Type</code> should read <code>linear</code> when measured values are supplied … seeing <code>dynamic</code> on a two-pass run means the measured values are still not reaching the filter." Measured on ffmpeg 8.1.2 on a dynamic source (<code>input_lra = 21.90</code>), with all four <code>measured_*</code> values supplied in pass 2:' + code(
              'target I=-14, TP=-1.5, LRA=11  → Output Integrated -14.8 LUFS · Normalization Type: Dynamic\n' +
              'target I=-14, TP=-1.5, LRA=25  → Output Integrated -14.6 LUFS · Normalization Type: Linear',
            ) + 'What follows?',
            'Giáo trình đưa ra một luật chẩn đoán: "<code>Normalization Type</code> phải đọc là <code>linear</code> khi có truyền các giá trị đo … thấy <code>dynamic</code> trong một lượt hai pass nghĩa là các giá trị đo vẫn chưa tới được bộ lọc." Đo thật trên ffmpeg 8.1.2 với một nguồn có dải động lớn (<code>input_lra = 21,90</code>), pass 2 có ĐỦ bốn giá trị <code>measured_*</code>:' + code(
              'mục tiêu I=-14, TP=-1,5, LRA=11  → Output Integrated -14,8 LUFS · Normalization Type: Dynamic\n' +
              'mục tiêu I=-14, TP=-1,5, LRA=25  → Output Integrated -14,6 LUFS · Normalization Type: Linear',
            ) + 'Kéo theo điều gì?',
          ),
          options: [
            B(
              'Only the <code>LRA=25</code> run actually passed the measured values; the <code>LRA=11</code> run must have had a typo in one parameter, which is the exact bug this diagnostic is built to catch',
              'Chỉ lượt <code>LRA=25</code> mới thật sự truyền được các giá trị đo; lượt <code>LRA=11</code> chắc chắn gõ sai một tham số nào đó, và đó đúng là lỗi mà luật chẩn đoán này sinh ra để bắt',
            ),
            B(
              'The diagnostic gives false alarms: <code>Dynamic</code> also appears when source LRA exceeds target LRA so one constant gain cannot meet both targets — only the LRA target changed here',
              'Luật chẩn đoán này gây báo động giả: <code>Dynamic</code> cũng xuất hiện khi dải động nguồn vượt mục tiêu LRA và một mức gain cố định không thỏa cả hai — chỉ LRA thay đổi',
            ),
            B(
              'The diagnostic holds and the test is invalid: <code>LRA=25</code> exceeds the filter\'s allowed range, so FFmpeg silently disabled loudness-range control and printed <code>Linear</code> as a fallback label',
              'Luật chẩn đoán vẫn đúng còn phép thử mới sai: <code>LRA=25</code> vượt quá dải hợp lệ của bộ lọc nên FFmpeg đã âm thầm tắt kiểm soát dải động và in chữ <code>Linear</code> làm nhãn dự phòng',
            ),
            B(
              'Nothing follows for a real pipeline: both runs land close to -14 LUFS, so <code>Dynamic</code> and <code>Linear</code> apply the same constant gain and the label is purely cosmetic',
              'Không kéo theo gì với pipeline thật: cả hai lượt đều gần -14 LUFS, nên <code>Dynamic</code> và <code>Linear</code> đều áp cùng một mức gain hằng số và nhãn đó chỉ mang tính trang trí',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Two runs, one variable changed. The <code>measured_*</code> parameters were identical in both runs, so <code>Normalization Type</code> cannot tell you whether they reached the filter. It reports which strategy <code>loudnorm</code> chose: linear mode is only possible when a single constant gain can hit target <code>I</code> without violating the true-peak ceiling or the <code>LRA</code> target—with <code>input_lra = 21.90</code> against <code>LRA=11</code>, no constant gain can shrink the loudness range, so FFmpeg switches to dynamic processing (altering dynamics rather than applying uniform gain). A flat tone (<code>input_lra = 0.00</code>) also reports <code>Dynamic</code>. Don\'t alert on that label; re-measure the output loudness to verify it landed near target (e.g., -14.2 LUFS normalized vs -46.4 LUFS on an unnormalized fallback).',
            'Hai lượt chạy, chỉ một biến thay đổi. Các tham số <code>measured_*</code> giống hệt nhau ở cả hai lượt, nên <code>Normalization Type</code> không thể cho biết chúng có tới bộ lọc hay không. Nó báo chiến lược mà <code>loudnorm</code> đã chọn: chế độ linear chỉ dùng được khi một mức gain hằng số duy nhất chạm được mục tiêu <code>I</code> mà không phá trần true peak lẫn mục tiêu <code>LRA</code> — với <code>input_lra = 21,90</code> đối đầu <code>LRA=11</code> thì không mức gain hằng số nào thu hẹp được dải động, nên FFmpeg chuyển sang xử lý dynamic (làm biến đổi dải động chứ không còn tăng giảm đều). Một tone phẳng (<code>input_lra = 0,00</code>) cũng báo <code>Dynamic</code>. Đừng dựng cảnh báo trên nhãn đó; hãy đo lại độ to của file đầu ra để xác nhận nó về gần mục tiêu (ví dụ -14,2 LUFS khi chuẩn hóa đúng so với -46,4 LUFS ở nhánh dự phòng chưa chuẩn hóa).',
          ),
        }),

        // ── Chương 5 — Đường ống upload ─────────────────────────────────
        mcq({
          prompt: B(
            'The course enforces the one-door rule with two greps in CI:' + code(
              "rg -n --type ts \"from 'sharp'|require\\('sharp'\\)\" src/ | rg -v '^src/storage/'\n" +
              "rg -n --type ts 'getStorageProvider\\(\\)\\.put' src/ | rg -v '^src/storage/uploadService\\.ts'",
            ) + 'A background worker legitimately needs to write a derived file. What is the right move?',
            'Giáo trình ép luật một-cửa-vào bằng hai lệnh grep trong CI:' + code(
              "rg -n --type ts \"from 'sharp'|require\\('sharp'\\)\" src/ | rg -v '^src/storage/'\n" +
              "rg -n --type ts 'getStorageProvider\\(\\)\\.put' src/ | rg -v '^src/storage/uploadService\\.ts'",
            ) + 'Một worker chạy nền có nhu cầu chính đáng phải ghi ra một file dẫn xuất. Nước đi đúng là gì?',
          ),
          options: [
            B(
              'Add the worker\'s path to the <code>rg -v</code> exclusion list, since the grep is just a rough convention and internal workers are trusted first-party code',
              'Thêm đường dẫn của worker vào danh sách loại trừ <code>rg -v</code>, vì lệnh grep chỉ là quy ước mềm và worker nội bộ là mã đáng tin do chính nhóm viết',
            ),
            B(
              'Replace both greps with a code-review checklist item, because a text search cannot tell a legitimate internal writer apart from a route bypassing validation',
              'Thay cả hai lệnh grep bằng một mục trong danh sách review mã, vì lệnh tìm chuỗi không phân biệt được bên ghi nội bộ hợp lệ với route bỏ qua xác thực',
            ),
            B(
              'Move the worker outside <code>src/</code> so the grep does not scan it, keeping the check active on request handlers without blocking background jobs',
              'Chuyển worker ra ngoài <code>src/</code> để lệnh grep không quét tới, vừa giữ phép kiểm cho mã xử lý request vừa không cản trở các tác vụ chạy nền',
            ),
            B(
              'Add a function in the upload module for what the worker needs and call it, keeping every guard in one visible place instead of poking an unnamed hole in CI',
              'Thêm một hàm trong module upload đáp ứng đúng nhu cầu của worker rồi gọi nó, giữ mọi chốt chặn ở một chỗ thay vì đục lỗ vô danh trong CI',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The repo already has the model: the video thumbnail path does not write its JPEG straight to storage — it hands it to <code>uploadImage()</code> like any user file, so a generated artefact still gets the pixel budget, the WebP re-encode and the ownership segment. "We generated it" is not the same as "we control its dimensions", and the input to FFmpeg was a user file, so the output inherits that taint. Option B gives up the strongest property a grep has, which is that it does not erode: two lines in CI are cheaper than a convention that survives exactly as long as the person who introduced it.',
            'Kho này vốn đã có sẵn hình mẫu: đường sinh thumbnail video không ghi thẳng file JPEG của nó vào kho lưu trữ — nó đưa file ấy cho <code>uploadImage()</code> như mọi file của người dùng, nên một hiện vật do máy sinh ra vẫn nhận đủ ngân sách pixel, lượt encode lại sang WebP và đoạn quyền sở hữu. "Do bọn tôi tạo ra" không đồng nghĩa với "bọn tôi kiểm soát được kích thước của nó", và đầu vào của FFmpeg vốn là file của người dùng nên bản ra thừa hưởng luôn vết nhiễm ấy. Lựa chọn B vứt bỏ đúng tính chất mạnh nhất mà một lệnh grep có, là nó không bị bào mòn: hai dòng trong CI rẻ hơn một quy ước sống đúng bằng thời gian người đặt ra nó còn ở lại.',
          ),
        }),

        mcq({
          prompt: B(
            '<code>uploadImage()</code> checks in this order: empty file → byte size → (inside <code>optimizeImage</code>) pixel budget → decode. Why does the order matter?',
            '<code>uploadImage()</code> kiểm theo thứ tự này: file rỗng → kích thước byte → (bên trong <code>optimizeImage</code>) ngân sách pixel → giải mã. Vì sao thứ tự lại quan trọng?',
          ),
          options: [
            B(
              'Because each later check only sees what earlier ones allowed, so reversing them lets corrupt files hit the decoder first and throw a less specific error message',
              'Vì mỗi phép kiểm sau chỉ thấy thứ phép trước cho qua, nên đảo ngược sẽ khiến file hỏng chạm tới bộ giải mã trước và ném ra thông báo lỗi kém cụ thể hơn',
            ),
            B(
              'Because the guards run from cheapest to costliest — length check, header parse, then full decode — rejecting junk floods almost for free instead of wasting RAM',
              'Vì các chốt chặn xếp từ rẻ đến đắt — kiểm tra độ dài, đọc header rồi mới giải mã — giúp từ chối lũ request rác gần như miễn phí thay vì tốn nhiều RAM',
            ),
            B(
              'Because Express runs middleware in registration order, so multer enforces the byte-size cap automatically before the upload handler body even begins executing',
              'Vì Express chạy middleware theo thứ tự đăng ký, nên multer tự động áp giới hạn kích thước byte trước cả khi thân hàm xử lý upload bắt đầu thực thi',
            ),
            B(
              'Because the pixel-budget check calls <code>metadata()</code>, which requires a non-empty buffer, making the empty-file check a strict prerequisite rather than a cost choice',
              'Vì bước kiểm tra ngân sách pixel gọi <code>metadata()</code> vốn cần một buffer không rỗng, khiến bước kiểm tra file rỗng là điều kiện bắt buộc chứ không phải tối ưu chi phí',
            ),
          ],
          correct: 1,
          explanation: EX(
            'The other three are all true statements that miss the point. Under load, the ordering is the difference between refusing junk for the price of a property read and refusing it for the price of 50 MB of RSS. Note the second half of the same boundary: the handler translates <code>ImageOptimizationError</code> into a 400 and anything else into a 500, which is the line that decides whether a corrupt upload wakes someone at 3am.',
            'Ba lựa chọn còn lại đều là những phát biểu đúng mà trượt mất trọng tâm. Dưới tải, thứ tự này là khác biệt giữa việc từ chối rác với giá của một phép đọc thuộc tính và từ chối nó với giá 50 MB RSS. Để ý thêm nửa sau của cùng cái ranh giới ấy: handler dịch <code>ImageOptimizationError</code> thành 400 và mọi thứ khác thành 500, và chính dòng đó quyết định một file upload hỏng có đánh thức ai lúc 3 giờ sáng hay không.',
          ),
        }),

        mcq({
          prompt: B(
            '<code>uploadImage()</code> translates errors at its own boundary:' + code(
              'try {\n' +
              '  optimized = await optimizeImage(input.buffer, input.mimetype)\n' +
              '} catch (err) {\n' +
              '  if (err instanceof ImageOptimizationError) throw new UploadError(err.message, err.code, 400)\n' +
              '  throw new UploadError(`Image optimization failed: ${err.message}`, "OPTIMIZATION_FAILED", 500)\n' +
              '}',
            ) + 'What does getting this <code>instanceof</code> check backwards actually cost?',
            '<code>uploadImage()</code> dịch lỗi ngay tại ranh giới của chính nó:' + code(
              'try {\n' +
              '  optimized = await optimizeImage(input.buffer, input.mimetype)\n' +
              '} catch (err) {\n' +
              '  if (err instanceof ImageOptimizationError) throw new UploadError(err.message, err.code, 400)\n' +
              '  throw new UploadError(`Image optimization failed: ${err.message}`, "OPTIMIZATION_FAILED", 500)\n' +
              '}',
            ) + 'Làm ngược phép kiểm <code>instanceof</code> này thì thật ra tốn cái gì?',
          ),
          options: [
            B(
              'You either page on-call at 3am for corrupt user uploads (500s) or blame users for a real server fault (400s) while hiding it from your 5xx error budget',
              'Hoặc người trực bị dựng dậy lúc 3 giờ sáng vì file hỏng của người dùng (500), hoặc sự cố thật của máy chủ bị đổ cho người dùng (400) và biến mất khỏi ngân sách lỗi 5xx',
            ),
            B(
              'Nothing operationally: both branches throw an <code>UploadError</code>, and Express maps every thrown error to 500 unless the route reads the status field, which this handler skips',
              'Chẳng tốn gì về vận hành: cả hai nhánh đều ném <code>UploadError</code>, và Express mặc định biến mọi lỗi thành 500 trừ khi route tự đọc trường trạng thái, mà handler này thì bỏ qua',
            ),
            B(
              'HTTP caching and retries invert: browsers and CDNs automatically retry 400 responses in the background while caching 500 responses permanently, locking users out after any transient fault',
              'Cache và thử lại HTTP bị đảo ngược: trình duyệt và CDN tự động thử lại mã 400 ở nền trong khi lưu cache vĩnh viễn mã 500, khiến người dùng bị khóa sau mỗi sự cố tạm thời',
            ),
            B(
              'The catch block crashes with a <code>TypeError</code> at runtime: reading <code>err.code</code> on a generic <code>Error</code> throws in strict mode and kills the Node process before replying',
              'Khối catch sẽ văng <code>TypeError</code> lúc chạy: đọc <code>err.code</code> trên một <code>Error</code> thường sẽ ném lỗi ở chế độ strict và làm sập tiến trình Node trước khi kịp phản hồi',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The 4xx/5xx boundary separates "the caller sent bad input" from "our service broke", and your alerting, SLOs, and on-call paging sit directly on top of it. Reversing the check turns corrupt uploads into 500 alerts (alert fatigue) and masks real server failures as 400s (blind outages). Translating at the service boundary also keeps <code>optimizeImage()</code> HTTP-agnostic: it throws a typed domain error, and one boundary decides the HTTP status. Option C is backwards (browsers and CDNs do not auto-retry 400s or permanently cache 500s), and Option D is false in JavaScript (reading a missing property on an <code>Error</code> evaluates to <code>undefined</code> rather than throwing).',
            'Ranh giới 4xx/5xx tách bạch "người dùng gửi đầu vào sai" khỏi "dịch vụ của mình đang hỏng", và toàn bộ cảnh báo, SLO lẫn trực sự cố đều dựa trên ranh giới đó. Đảo ngược phép kiểm biến file hỏng thành cảnh báo 500 (gây nhờn cảnh báo) và giấu lỗi máy chủ thật dưới mã 400 (mù sự cố). Dịch lỗi ngay tại ranh giới cũng giúp <code>optimizeImage()</code> không phụ thuộc HTTP: nó chỉ ném lỗi nghiệp vụ có kiểu, còn đúng một nơi quyết định mã HTTP. Lựa chọn C nói ngược cơ chế HTTP (trình duyệt và CDN không tự thử lại 400 hay cache vĩnh viễn 500), còn lựa chọn D sai về JavaScript (đọc thuộc tính không có trên <code>Error</code> chỉ trả <code>undefined</code> chứ không ném ngoại lệ).',
          ),
        }),

        mcq({
          prompt: B(
            'The key format is <code>&lt;category&gt;/&lt;u+id&gt;/&lt;timestamp&gt;-&lt;12 hex&gt;&lt;ext&gt;</code>. A reviewer proposes dropping the <code>u42</code> segment because "the database already knows who owns each file". What breaks?',
            'Khuôn key là <code>&lt;danh-mục&gt;/&lt;u+id&gt;/&lt;dấu-thời-gian&gt;-&lt;12 hex&gt;&lt;đuôi&gt;</code>. Một người review đề xuất bỏ đoạn <code>u42</code> vì "cơ sở dữ liệu vốn đã biết ai sở hữu file nào". Cái gì hỏng?',
          ),
          options: [
            B(
              'Bucket lifecycle rules stop working altogether, because they only match on key prefixes and the owner segment is what groups each user\'s objects for expiration',
              'Các quy tắc vòng đời bucket hết tác dụng hoàn toàn, vì chúng chỉ khớp theo tiền tố key và đoạn chủ sở hữu mới là thứ gom object từng người dùng để hết hạn',
            ),
            B(
              'Key collisions become likely under moderate traffic, since the owner segment provided essential uniqueness that 12 random hex characters alone cannot match',
              'Đụng key trở nên dễ xảy ra dưới lưu lượng vừa phải, vì đoạn chủ sở hữu đóng góp phần duy nhất thiết yếu mà riêng 12 ký tự hex ngẫu nhiên không bù nổi',
            ),
            B(
              'Objects stop sorting chronologically across the bucket, because the timestamp is no longer the leading variable segment when <code>ListObjectsV2</code> sorts keys',
              'Object thôi sắp theo thứ tự thời gian trong bucket, vì dấu thời gian không còn là đoạn biến đổi đứng đầu khi <code>ListObjectsV2</code> liệt kê sắp xếp các key',
            ),
            B(
              'Ownership can no longer be checked from the key alone, turning every delete into a DB lookup — and one missed lookup opens an IDOR to delete anyone\'s object',
              'Quyền sở hữu không còn kiểm được ngay từ key mà phải hỏi cơ sở dữ liệu ở mỗi lần xóa — chỉ cần quên một chỗ là mở lỗ hổng IDOR cho xóa file người khác',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The reviewer is right that the database knows — the point of the path segment is that you no longer have to ASK it. Ownership becomes a string comparison, which is cheap enough to put in front of every operation and hard to forget because it needs no plumbing. The comment in <code>keys.ts</code> names the use case exactly: an orphan-cleanup endpoint that must only delete the caller\'s keys. Option B is arithmetically wrong: 12 hex characters is 2⁴⁸, and the timestamp is already in the name.',
            'Người review đúng ở chỗ cơ sở dữ liệu có biết — ý nghĩa của đoạn đường dẫn ấy là bạn không còn phải HỎI nó nữa. Quyền sở hữu trở thành một phép so chuỗi, rẻ đủ để đặt trước mọi thao tác và khó quên vì nó chẳng cần đấu nối gì. Comment trong <code>keys.ts</code> gọi tên đúng tình huống: một endpoint dọn file mồ côi chỉ được phép xoá key của chính người gọi. Lựa chọn B sai về số học: 12 ký tự hex là 2⁴⁸, và dấu thời gian thì vốn đã nằm trong tên.',
          ),
        }),

        mcq({
          prompt: B(
            'The uploader\'s original filename is thrown away entirely and stored in a database column instead. On download the service signs a URL with:' + code(
              "ResponseContentDisposition: `attachment; filename*=UTF-8''${encodeRFC5987(row.originalName)}`",
            ) + 'Why the <code>filename*=UTF-8\'\'</code> form rather than plain <code>filename=</code>?',
            'Tên file gốc của người upload bị vứt bỏ hoàn toàn và được lưu vào một cột cơ sở dữ liệu. Lúc tải xuống, dịch vụ ký một URL với:' + code(
              "ResponseContentDisposition: `attachment; filename*=UTF-8''${encodeRFC5987(row.originalName)}`",
            ) + 'Vì sao lại dùng dạng <code>filename*=UTF-8\'\'</code> chứ không phải <code>filename=</code> thường?',
          ),
          options: [
            B(
              'Because plain <code>filename=</code> is capped at 64 bytes by HTTP/1.1 proxies, and Vietnamese filenames routinely exceed that limit once percent-encoded',
              'Vì <code>filename=</code> thường bị các proxy HTTP/1.1 giới hạn ở 64 byte, mà tên file tiếng Việt thì thường xuyên vượt ngưỡng đó ngay sau khi mã hóa phần trăm',
            ),
            B(
              'Because plain <code>filename=</code> is only honored together with <code>inline</code>, whereas <code>attachment</code> downloads require the starred parameter',
              'Vì <code>filename=</code> thường chỉ có tác dụng khi đi kèm <code>inline</code>, trong khi phản hồi tải xuống <code>attachment</code> bắt buộc dùng tham số có dấu sao',
            ),
            B(
              'Because RFC 5987 explicitly declares UTF-8 so non-ASCII filenames — like Vietnamese — stay intact instead of turning into mojibake',
              'Vì chuẩn RFC 5987 khai báo rõ bộ ký tự UTF-8 để tên file phi-ASCII — như tiếng Việt — giữ nguyên vẹn thay vì biến thành chữ rác',
            ),
            B(
              'Because only the starred form is included in the SigV4 canonical query string, so a plain <code>filename=</code> parameter can be altered by anyone holding the link',
              'Vì chỉ dạng có dấu sao mới được đưa vào chuỗi ký chuẩn SigV4, nên tham số <code>filename=</code> thường có thể bị bất kỳ ai giữ đường dẫn tự ý sửa đổi',
            ),
          ],
          correct: 2,
          explanation: EX(
            'HTTP headers do not assume UTF-8 for plain <code>filename=</code>; RFC 5987 (updated by RFC 8187) declares the character set explicitly with <code>UTF-8\'\'</code> so non-ASCII filenames survive download across browsers. Note also why the snippet uses an RFC 5987 encoder rather than raw <code>encodeURIComponent</code>: <code>encodeURIComponent</code> leaves <code>\' ( ) *</code> unencoded, even though RFC 5987 requires them to be percent-encoded. This pairs with the ASCII-only storage key rule: keep object paths plain ASCII and attach the human filename only at serve time.',
            'Header HTTP không mặc định UTF-8 cho <code>filename=</code> thường; chuẩn RFC 5987 (cập nhật bởi RFC 8187) khai báo tường minh bộ ký tự qua <code>UTF-8\'\'</code> để tên file phi-ASCII sống sót khi tải về trên mọi trình duyệt. Cũng lưu ý vì sao đoạn mã dùng hàm mã hóa chuẩn RFC 5987 thay vì <code>encodeURIComponent</code> trần: <code>encodeURIComponent</code> bỏ sót các ký tự <code>\' ( ) *</code> vốn cần mã hóa phần trăm theo RFC 5987. Cách này đi cặp với luật giữ key lưu trữ thuần ASCII và chỉ gắn tên gốc thân thiện lúc phục vụ tải xuống.',
          ),
        }),

        mcq({
          prompt: B(
            'A worker spawns FFmpeg and reports encode progress to the UI:' + code(
              "const proc = spawn('ffmpeg', ['-i', inPath, '-progress', 'pipe:2', outPath])\n" +
              "proc.stderr.on('data', (chunk) => {\n" +
              '  const m = String(chunk).match(/out_time_ms=(\\d+)/)\n' +
              '  if (!m) return\n' +
              '  const pct = Math.min(100, (Number(m[1]) / 1e6 / totalSeconds) * 100)\n' +
              '  if (pct - lastReported >= 5) {\n' +
              '    lastReported = pct\n' +
              '    void prisma.attachment.update({ where: { id }, data: { progress: Math.round(pct) } })\n' +
              '  }\n' +
              '})',
            ) + 'Two details here are load-bearing. Which pair?',
            'Một worker gọi FFmpeg và báo tiến độ encode lên giao diện:' + code(
              "const proc = spawn('ffmpeg', ['-i', inPath, '-progress', 'pipe:2', outPath])\n" +
              "proc.stderr.on('data', (chunk) => {\n" +
              '  const m = String(chunk).match(/out_time_ms=(\\d+)/)\n' +
              '  if (!m) return\n' +
              '  const pct = Math.min(100, (Number(m[1]) / 1e6 / totalSeconds) * 100)\n' +
              '  if (pct - lastReported >= 5) {\n' +
              '    lastReported = pct\n' +
              '    void prisma.attachment.update({ where: { id }, data: { progress: Math.round(pct) } })\n' +
              '  }\n' +
              '})',
            ) + 'Có hai chi tiết ở đây chịu lực. Cặp nào?',
          ),
          options: [
            B(
              'The <code>void</code> operator before Prisma, which catches unhandled rejections so the worker never crashes; and updating <code>lastReported</code> before the call so overlapping chunks cannot both pass',
              'Toán tử <code>void</code> trước lệnh gọi Prisma giúp bắt các promise bị từ chối để worker không sập; và cập nhật <code>lastReported</code> trước khi gọi để hai mẩu trùng lúc không cùng vượt ngưỡng',
            ),
            B(
              'Dividing <code>out_time_ms</code> by <code>1e6</code> to convert milliseconds into minutes; and <code>Math.min(100, …)</code> to clamp negative timestamps whenever FFmpeg emits out-of-order B-frames',
              'Chia <code>out_time_ms</code> cho <code>1e6</code> để đổi từ mili giây sang phút; và dùng <code>Math.min(100, …)</code> để chặn mốc thời gian âm mỗi khi FFmpeg xuất các B-frame lệch thứ tự',
            ),
            B(
              'Listening on <code>stderr</code> reads <code>-progress pipe:2</code> while draining the pipe to prevent deadlocks; and the 5% throttle stops rapid emits from flooding the DB connection pool',
              'Lắng nghe <code>stderr</code> vừa đọc <code>-progress pipe:2</code> vừa rút cạn ống để tránh treo; và ngưỡng 5% ngăn các sự kiện tiến độ dồn dập làm nghẽn pool kết nối cơ sở dữ liệu',
            ),
            B(
              'Running the regex per chunk rather than buffering lines, which guarantees a match even if FFmpeg splits one progress block across two writes; and the 5% step matching standard UI bars',
              'Chạy regex trên từng mẩu thay vì gom dòng giúp đảm bảo vẫn khớp dù FFmpeg cắt khối tiến độ qua hai lượt ghi; và bước nhảy 5% để khớp đúng độ mịn của thanh tiến độ giao diện',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Two lessons meet here. Using <code>spawn</code> with <code>-progress pipe:2</code> streams machine-readable <code>key=value</code> lines on <code>stderr</code> (unlike <code>execFile</code>, which buffers until exit), and attaching the <code>data</code> listener drains <code>stderr</code> so FFmpeg never blocks on a full pipe. The 5% throttle keeps FFmpeg\'s frequent progress ticks from turning one encode into hundreds of DB writes. Note the real FFmpeg quirk in the formula: despite its name, <code>out_time_ms</code> is emitted in <em>microseconds</em> (so dividing by <code>1e6</code> converts to seconds, not minutes), and <code>Math.min(100, …)</code> caps overshoots above 100%, not negatives. Also, <code>void</code> does <em>not</em> suppress unhandled Promise rejections in Node—real production code should attach <code>.catch(...)</code>.',
            'Hai bài học gặp nhau ở đây. Dùng <code>spawn</code> kèm <code>-progress pipe:2</code> cho dòng chảy <code>khóa=giá trị</code> trên <code>stderr</code> (khác với <code>execFile</code> gom tới lúc thoát), và chính listener <code>data</code> đó rút cạn <code>stderr</code> để FFmpeg không bị treo vì đầy ống. Ngưỡng 5% ngăn nhịp báo tiến độ dày đặc của FFmpeg biến một lượt encode thành hàng trăm lượt ghi DB. Lưu ý thêm chi tiết thật của FFmpeg: dù tên là <code>out_time_ms</code>, FFmpeg phát ra đơn vị <em>micro giây</em> (nên chia <code>1e6</code> là đổi sang giây, không phải phút), còn <code>Math.min(100, …)</code> chặn mức vượt quá 100% chứ không chặn số âm. Ngoài ra <code>void</code> KHÔNG ngăn được unhandled Promise rejection trong Node — mã production cần gắn <code>.catch(...)</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'The upload service persists through an interface rather than an SDK call:' + code(
              'const stored = await getStorageProvider().put(key, buffer, contentType)\n' +
              '// not: await s3.send(new PutObjectCommand({ … }))\n' +
              '\n' +
              'interface StorageProvider { put · get · delete · readStream · keyFromUrl }',
            ) + 'What does that one indirection buy, and what does it cost?',
            'Dịch vụ upload lưu trữ qua một interface chứ không gọi thẳng SDK:' + code(
              'const stored = await getStorageProvider().put(key, buffer, contentType)\n' +
              '// không phải: await s3.send(new PutObjectCommand({ … }))\n' +
              '\n' +
              'interface StorageProvider { put · get · delete · readStream · keyFromUrl }',
            ) + 'Một tầng gián tiếp ấy mua về cái gì, và tốn cái gì?',
          ),
          options: [
            B(
              'It centralizes automatic retry and exponential backoff for every storage write — the cost is that callers lose access to per-request SDK options like custom metadata or timeouts',
              'Nó gom tập trung việc thử lại tự động và giãn cách mũ cho mọi lượt ghi — cái giá là bên gọi mất quyền truyền các tùy chọn theo từng request của SDK như metadata hay timeout riêng',
            ),
            B(
              'It buys nothing structural because R2 is already S3-compatible so one SDK talks to both — and it costs an extra layer that hides which operations are Class A versus Class B',
              'Nó chẳng mua về lợi ích cấu trúc nào vì R2 vốn tương thích S3 nên một SDK gọi được cả hai — và tốn thêm một tầng che khuất thao tác nào là Class A và thao tác nào là Class B',
            ),
            B(
              'It creates a security boundary: because callers cannot build an S3 command directly, they cannot attach a public-read ACL, preventing the most common cloud bucket misconfiguration',
              'Nó tạo ra một ranh giới an ninh: vì bên gọi không tự dựng lệnh S3 trực tiếp, họ không thể gắn ACL công khai, ngăn chặn lỗi cấu hình bucket phổ biến nhất trên đám mây',
            ),
            B(
              'It lets the app run with no cloud account (filesystem locally, memory in tests) and makes storage migration a provider swap plus backfill; the cost is keeping one small interface consistent',
              'Nó giúp ứng dụng chạy không cần tài khoản đám mây (hệ thống file ở máy dev, bộ nhớ trong test) và biến việc đổi kho thành thay provider kèm bù dữ liệu; cái giá là giữ một interface nhỏ đồng nhất',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The strongest benefit is also the least glamorous: a new developer clones the repo and runs uploads locally with zero cloud credentials, and tests run hermetically in memory with no network or cleanup. Later, switching storage providers means writing one new implementation plus a backfill rather than rewriting every call site. Option B is right that R2 speaks S3 but misses the point: local filesystem and in-memory providers do not speak S3 at all. Option C is not what the interface guarantees—ACL defaults live inside the cloud provider implementation either way.',
            'Lợi ích mạnh nhất lại kém hào nhoáng nhất: lập trình viên mới clone kho về là chạy được upload ngay mà không cần khóa đám mây nào, còn bài test chạy kín trong bộ nhớ không cần mạng hay dọn dẹp. Sau này đổi nhà cung cấp lưu trữ chỉ cần viết thêm một bản cài đặt kèm bước bù dữ liệu thay vì sửa khắp mọi nơi gọi. Lựa chọn B đúng ở chỗ R2 nói giao thức S3 nhưng bỏ qua trọng tâm: provider hệ thống file cục bộ và provider bộ nhớ không nói S3. Lựa chọn C không phải thứ interface đảm bảo — cấu hình ACL nằm trong bản cài đặt của provider đám mây dù thế nào.',
          ),
        }),

        mcq({
          prompt: B(
            'A job classifier decides which failures deserve a retry:' + code(
              'function isRetryable(err) {\n' +
              '  const msg = String(err?.message ?? "")\n' +
              '  if (/Invalid data found|moov atom not found|Unknown format/i.test(msg)) return false\n' +
              '  if (/ECONNRESET|ETIMEDOUT|503|500|SlowDown/i.test(msg)) return true\n' +
              '  return false\n' +
              '}',
            ) + 'The final <code>return false</code> covers everything unrecognized. Why default to NOT retrying?',
            'Một bộ phân loại job quyết định lỗi nào đáng thử lại:' + code(
              'function isRetryable(err) {\n' +
              '  const msg = String(err?.message ?? "")\n' +
              '  if (/Invalid data found|moov atom not found|Unknown format/i.test(msg)) return false\n' +
              '  if (/ECONNRESET|ETIMEDOUT|503|500|SlowDown/i.test(msg)) return true\n' +
              '  return false\n' +
              '}',
            ) + 'Dòng <code>return false</code> cuối cùng bao trọn mọi thứ chưa nhận ra. Vì sao mặc định là KHÔNG thử lại?',
          ),
          options: [
            B(
              'Retrying an unrecognized bug multiplies compute cost and log noise without fixing it; failing once puts the unknown error in front of you immediately',
              'Thử lại một lỗi chưa nhận diện chỉ nhân chi phí tính toán và làm nhiễu log mà không tự khỏi; để hỏng ngay một lần sẽ đưa lỗi đó ra trước mắt bạn',
            ),
            B(
              'Because the job queue already retries automatically at the transport layer, so adding an application retry would multiply the two layers and flood workers',
              'Vì hàng đợi vốn đã tự động thử lại ở tầng vận chuyển, nên thêm lượt thử lại ở tầng ứng dụng sẽ nhân chồng hai tầng lên và làm ngập các worker',
            ),
            B(
              'Because retrying is only safe for strictly idempotent jobs, and a string-based classifier has no way to verify whether this job is idempotent',
              'Vì thử lại chỉ an toàn với những job hoàn toàn bất biến, mà một bộ phân loại dựa trên chuỗi lỗi thì không có cách nào kiểm tra tính bất biến của job',
            ),
            B(
              'Because most unrecognized errors in a media pipeline are corrupt user uploads, so defaulting to false simply matches the most common failure category',
              'Vì phần lớn lỗi chưa nhận ra trong đường ống media đều là file upload hỏng của người dùng, nên mặc định false chỉ là đi theo nhóm lỗi phổ biến nhất',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Retrying only makes sense for transient failures, and an unrecognized error has an unknown root cause by definition. Defaulting to <code>false</code> makes unknown bugs loud and cheap to spot instead of quietly burning retries and burying logs. Corrupt inputs will stay just as corrupt on subsequent attempts, so they fail immediately with the stderr tail attached; known transient infrastructure errors back off and retry. Timeouts sit in the ambiguous middle and typically warrant at most one retry.',
            'Thử lại chỉ có ý nghĩa với lỗi tạm thời, mà một lỗi chưa phân loại theo định nghĩa là lỗi chưa rõ nguyên nhân gốc. Mặc định <code>false</code> giúp lỗi lạ hiện ra rõ ràng và ít tốn kém thay vì âm thầm đốt lượt thử lại và làm ngập log. Đầu vào hỏng thì ở các lần thử sau vẫn hỏng y nguyên, nên cần hỏng ngay kèm phần đuôi stderr; còn lỗi hạ tầng tạm thời đã nhận diện thì giãn cách rồi thử lại. Lỗi quá hạn nằm ở vùng lưng chừng và thường chỉ đáng thử lại tối đa một lần.',
          ),
        }),

        // ── Chương 6 — Chi phí ──────────────────────────────────────────
        mcq({
          prompt: B(
            'The same workload — 100,000 images and 2,000 short videos a month — priced two ways:' + code(
              'A) fixed VPS, 6 vCPU / 6 GB     ~$48/month flat\n' +
              'B) serverless, per GB-second    ~$2/month at this volume,\n' +
              '   but execution is capped (commonly 15 minutes) and RAM is capped (2–10 GB)',
            ) + 'What decides between them?',
            'Cùng một khối lượng công việc — 100.000 ảnh và 2.000 video ngắn mỗi tháng — được định giá theo hai cách:' + code(
              'A) VPS cố định, 6 vCPU / 6 GB   ~48 $/tháng, phẳng\n' +
              'B) serverless, tính theo GB-giây ~2 $/tháng ở khối lượng này,\n' +
              '   nhưng thời gian chạy bị trần (thường 15 phút) và RAM bị trần (2–10 GB)',
            ) + 'Điều gì quyết định chọn bên nào?',
          ),
          options: [
            B(
              'Raw monthly volume: below a few hundred thousand operations a month serverless always wins on price, and the crossover is simply where a fixed VPS becomes cheaper per job',
              'Tổng khối lượng hàng tháng: dưới vài trăm nghìn thao tác mỗi tháng thì serverless luôn thắng về giá, và điểm giao chỉ đơn giản là lúc VPS cố định rẻ hơn theo từng job',
            ),
            B(
              'Whether your users can tolerate a cold start, since that is the only real operational gap — the serverless time and RAM caps are high enough that media jobs rarely hit them',
              'Người dùng có chịu được khởi động lạnh hay không, vì đó là khác biệt vận hành duy nhất — mức trần thời gian và RAM của serverless đủ lớn nên job media hiếm khi chạm tới',
            ),
            B(
              'The object-storage bill, since the two compute models differ mainly in outbound egress pricing and the compute gap disappears next to a rapidly growing media bucket',
              'Hóa đơn lưu trữ object, vì hai mô hình tính toán chủ yếu khác nhau ở giá lưu lượng ra còn chênh lệch chi phí tính toán sẽ nhỏ đi bên cạnh một bucket media phình to',
            ),
            B(
              'Whether load is bursty or steady — serverless wins on spiky low traffic while steady 24/7 work favors a flat VPS — plus whether any single job exceeds the time or RAM caps',
              'Tải là dồn dập hay đều đặn — serverless thắng khi tải thấp và giật cục còn tải đều 24/7 nghiêng về VPS phẳng — kèm việc có job đơn lẻ nào vượt trần thời gian hay RAM không',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The question is never "which is cheaper" — it is "is my load bursty or steady", because a metered model prices idle time at zero and a fixed one has already paid for it. And the caps are a real second axis rather than a footnote: a 210-frame screencast fits comfortably, and a 40-minute 4K transcode does not fit inside a 15-minute execution limit at all, which turns a pricing question into an architecture one. Option A gets the shape backwards by making it about volume alone.',
            'Câu hỏi không bao giờ là "cái nào rẻ hơn" — mà là "tải của tôi dồn dập hay đều đặn", vì mô hình tính theo mức dùng định giá thời gian rảnh bằng không còn mô hình cố định thì đã trả tiền cho nó rồi. Và các mức trần là một trục thứ hai có thật chứ không phải một dòng chú thích: một ảnh chụp màn hình 210 frame thì lọt thoải mái, còn một lượt transcode 4K dài 40 phút thì hoàn toàn không lọt vào giới hạn chạy 15 phút, và điều đó biến một câu hỏi về giá thành một câu hỏi về kiến trúc. Lựa chọn A hiểu ngược hình dạng vấn đề khi quy tất cả về khối lượng.',
          ),
        }),

        mcq({
          prompt: B(
            'A six-core VPS runs four transcode workers, each spawning FFmpeg with default settings. Encodes take four times longer than they did with one worker, and nothing finishes sooner. What is the fix?',
            'Một VPS sáu nhân chạy bốn worker transcode, mỗi worker spawn FFmpeg với cấu hình mặc định. Mỗi lượt encode lâu gấp bốn lần so với khi chỉ có một worker, và chẳng có gì xong sớm hơn. Cách sửa là gì?',
          ),
          options: [
            B(
              'Raise the worker count from four to six so each CPU core owns one dedicated worker, removing thread contention by matching the pool size to the core count',
              'Nâng số worker từ bốn lên sáu để mỗi nhân CPU phụ trách đúng một worker riêng, khử tranh chấp luồng bằng cách khớp kích thước pool với số nhân phần cứng',
            ),
            B(
              'Pass <code>-threads</code> explicitly (cores ÷ workers, e.g., two workers at <code>-threads 3</code>); default libx264 spawns a full thread pool (~1.5× cores) per worker and thrashes the box',
              'Truyền <code>-threads</code> tường minh (số nhân ÷ số worker, ví dụ hai worker ở <code>-threads 3</code>); mặc định libx264 mở ~1,5× số nhân luồng cho mỗi worker gây giẫm chân nhau',
            ),
            B(
              'Switch the entire pool to <code>-preset ultrafast</code>, since CPU contention is just a symptom of slow per-video encodes and preset speed is the direct fix for scheduling thrash',
              'Chuyển cả pool sang <code>-preset ultrafast</code>, vì tranh chấp CPU chỉ là hệ quả của việc từng video encode chậm và tăng tốc preset là cách sửa trực tiếp lỗi tranh chấp lập lịch',
            ),
            B(
              'Set <code>sharp.concurrency(1)</code> across the process so libvips stops competing with FFmpeg for the same six CPU cores, which is the shared bottleneck behind the slowdown',
              'Đặt <code>sharp.concurrency(1)</code> trong tiến trình để libvips thôi tranh sáu nhân CPU với FFmpeg, vốn là nút thắt tài nguyên chung gây ra tình trạng chậm lại này',
            ),
          ],
          correct: 1,
          explanation: EX(
            'This is the Chapter 1 concurrency lesson one level up. Inside one process, <code>sharp.concurrency()</code> × your semaphore sets CPU demand; across a worker pool, workers × FFmpeg threads does. By default, FFmpeg/libx264 allocates a full thread pool per process (around 1.5× the core count — roughly 9 threads per worker on a 6-core box), which is great for one interactive encode and terrible in a pool: four workers heavily oversubscribe six cores, leaving total throughput flat while multiplying per-job latency. Passing <code>-threads</code> explicitly (e.g., two workers at <code>-threads 3</code>) keeps six threads busy with predictable latency. Option A makes oversubscription even worse, and Option C trades compression efficiency instead of fixing thread contention.',
            'Đây là bài học đồng thời của chương 1 nâng lên một tầng. Trong một tiến trình, <code>sharp.concurrency()</code> nhân semaphore quyết định nhu cầu CPU; trên cả pool worker, số worker nhân số luồng FFmpeg quyết định điều đó. Mặc định FFmpeg/libx264 mở cả một thread pool cho mỗi tiến trình (khoảng 1,5× số nhân — chừng 9 luồng mỗi worker trên máy 6 nhân), phù hợp cho một lượt encode đơn lẻ nhưng rất tệ trong pool: bốn worker tạo quá nhiều luồng trên sáu nhân khiến tổng thông lượng đứng yên còn độ trễ từng job tăng vọt. Truyền <code>-threads</code> tường minh (ví dụ hai worker ở <code>-threads 3</code>) giữ đủ sáu luồng chạy đều với độ trễ dự đoán được. Lựa chọn A làm tình trạng quá tải luồng tệ thêm, còn lựa chọn C đánh đổi tỉ lệ nén chứ không sửa gốc tranh chấp luồng.',
          ),
        }),

        mcq({
          prompt: B(
            'On a fixed VPS with spare CPU headroom and growing monthly uploads, two savings are proposed: (a) switch the video preset so each encode is several times faster, (b) stop generating two of the five image variants nobody requests. Which is worth more over a year, and why?',
            'Trên một VPS cố định còn dư CPU và lượng upload tăng dần mỗi tháng, có hai đề xuất tiết kiệm: (a) đổi preset video để mỗi lượt encode nhanh hơn vài lần, (b) thôi sinh hai trong năm variant ảnh mà không ai yêu cầu. Cái nào giá trị hơn xét trên một năm, và vì sao?',
          ),
          options: [
            B(
              'Neither option can be ranked until compression ratios are measured, since storage savings cannot be compared without knowing the exact sizes of the dropped variants',
              'Không thể xếp hạng cái nào trước khi đo tỉ lệ nén, vì không thể so sánh mức tiết kiệm lưu trữ khi chưa biết kích thước chính xác của hai variant định bỏ',
            ),
            B(
              'Switching the video preset, because encode speed is always the primary recurring bill on a fixed VPS while object storage remains negligible at typical upload volumes',
              'Đổi preset video, vì tốc độ encode luôn là khoản chi định kỳ chính trên một VPS cố định còn dung lượng lưu trữ object luôn không đáng kể ở quy mô upload thường gặp',
            ),
            B(
              'Both options are equivalent over a year: each removes the same amount of pipeline work, so CPU savings and storage savings are simply two views of one cost',
              'Hai phương án tương đương nhau trong một năm: cả hai đều cắt giảm cùng một phần việc trong đường ống, nên tiết kiệm CPU và tiết kiệm lưu trữ chỉ là hai cách nhìn một chi phí',
            ),
            B(
              'Dropping the two unused variants: each upload pays encode CPU once (and faster encodes do not shrink a flat VPS bill), while unused files accumulate and bill every month',
              'Thôi sinh hai variant thừa: mỗi upload chỉ tốn CPU một lần (và encode nhanh hơn không giảm tiền thuê VPS cố định), còn file thừa tích lũy và tính phí lưu trữ mỗi tháng',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The asymmetry is the whole point of Chapter 6. For any given upload, encode CPU is a one-time cost — and on a fixed VPS with spare headroom, finishing an encode faster saves $0 on the monthly server bill. By contrast, unused variants accumulate month after month and are billed continuously for storage (while dropping them also eliminates their encode work altogether). Option B only makes sense when CPU throughput is currently saturated and forcing you to upgrade servers right now, which this VPS is not.',
            'Tính bất đối xứng là trọng tâm của chương 6. Với mỗi file upload, CPU cho việc encode chỉ tốn một lần — và trên một VPS cố định còn dư tải, encode xong sớm hơn không bớt được đồng nào tiền thuê máy chủ hàng tháng. Ngược lại, các variant không ai dùng sẽ tích lũy qua từng tháng và bị tính phí lưu trữ liên tục (chưa kể bỏ chúng còn tiết kiệm luôn công encode chúng). Lựa chọn B chỉ có lý khi CPU đang nghẽn buộc phải nâng cấp máy chủ ngay, điều không xảy ra ở đây.',
          ),
        }),

        mcq({
          prompt: B(
            'Chapter 6 proposes one log line per media operation:' + code(
              "logger.info('[media] op', { kind, op, ms, bytesIn, bytesOut })",
            ) + 'Which capacity question can you answer from these five fields WITHOUT adding any further instrumentation?',
            'Chương 6 đề xuất một dòng log cho mỗi thao tác media:' + code(
              "logger.info('[media] op', { kind, op, ms, bytesIn, bytesOut })",
            ) + 'Câu hỏi năng lực nào bạn trả lời được từ năm trường này mà KHÔNG cần thêm bất kỳ thiết bị đo nào?',
          ),
          options: [
            B(
              'How many concurrent decodes were in flight at the exact moment of the p99 spike, which is what sizes the concurrency semaphore',
              'Có bao nhiêu lượt giải mã đang chạy đồng thời đúng vào thời điểm chạm đỉnh p99, đó là số liệu dùng để đặt giới hạn cho semaphore',
            ),
            B(
              'The peak RAM (RSS) used by each image operation, because <code>bytesIn</code> on the wire reliably predicts the decoded pixel buffer size',
              'Mức RAM (RSS) đỉnh của từng thao tác xử lý ảnh, vì <code>bytesIn</code> đầu vào dự báo đáng tin cậy kích thước bộ đệm pixel sau giải mã',
            ),
            B(
              'Whether a generated output variant ever gets viewed by users, which is what decides between upload-time and on-demand processing',
              'Một bản ra đã sinh có từng được người dùng xem hay không, vốn là dữ liệu quyết định giữa xử lý lúc upload và xử lý theo yêu cầu',
            ),
            B(
              'Share of one worker\'s wall-clock day consumed — <code>sum(ms) ÷ 86,400,000 × 100</code> — showing how close you are to saturation',
              'Tỉ lệ thời gian trong ngày của một worker đã dùng — <code>sum(ms) ÷ 86.400.000 × 100</code> — cho thấy độ gần ngưỡng nghẽn',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Those five fields yield several practical signals: <code>sum(ms)</code> over a day divided by <code>86,400,000</code> (milliseconds in 24 hours) × 100 gives the percentage of one worker\'s wall-clock day spent processing media (note that <code>ms</code> is wall-clock time rather than single-core CPU time, since libvips and FFmpeg use multiple threads). You also get storage growth from <code>sum(bytesOut)</code>, compression regressions from <code>avg(bytesOut ÷ bytesIn)</code>, and tail owners from <code>p99(ms)</code> grouped by <code>op</code>. Option B repeats the classic trap the course warns against: compressed <code>bytesIn</code> does not predict decoded pixel memory.',
            'Năm trường đó cho ra nhiều chỉ số thực dụng: <code>sum(ms)</code> trong một ngày chia cho <code>86.400.000</code> (số mili giây trong 24 giờ) × 100 cho biết phần trăm thời gian đồng hồ trong ngày của một worker dành cho xử lý media (lưu ý <code>ms</code> là thời gian đồng hồ chứ không phải thời gian CPU một nhân vì libvips và FFmpeg chạy đa luồng). Bạn còn có tốc độ tăng lưu trữ từ <code>sum(bytesOut)</code>, tín hiệu suy giảm nén từ <code>avg(bytesOut ÷ bytesIn)</code> và tác nhân kéo đuôi từ <code>p99(ms)</code> theo <code>op</code>. Lựa chọn B lặp lại đúng cái bẫy giáo trình cảnh báo: số byte nén <code>bytesIn</code> không dự báo được bộ nhớ pixel giải mã.',
          ),
        }),

        mcq({
          prompt: B(
            'The course\'s Chapter 6 table records "phone portrait, WebP q80, 1200 px wide → 412 KB". The same settings on the synthetic photo used to build these exams measured <b>49,246 B</b>. Same encoder, same version, same quality, same output width. What is the correct conclusion?',
            'Bảng ở chương 6 của giáo trình ghi "ảnh chân dung điện thoại, WebP q80, rộng 1200 px → 412 KB". Cũng những cài đặt ấy trên tấm ảnh tổng hợp dùng để dựng bộ đề này đo được <b>49.246 B</b>. Cùng encoder, cùng phiên bản, cùng quality, cùng chiều rộng đầu ra. Kết luận đúng là gì?',
          ),
          options: [
            B(
              'One of the two runs must be misconfigured, because an 8× size gap cannot come from image content alone when quality and output width are identical',
              'Một trong hai lượt chạy chắc chắn cấu hình sai, vì chênh lệch gấp 8 lần không thể chỉ đến từ nội dung ảnh khi chất lượng và chiều rộng đầu ra đều giống hệt nhau',
            ),
            B(
              'Image content dominates lossy file size, so a published ratio reflects someone else\'s corpus and a storage projection built on it can be far off either way',
              'Nội dung ảnh chi phối mạnh kích thước file nén có mất dữ liệu, nên tỉ lệ công bố chỉ phản ánh kho ảnh khác và dự báo dung lượng theo đó dễ lệch rất xa',
            ),
            B(
              'The synthetic test image is an invalid benchmark input in every respect, so no engineering conclusion can be drawn until the test is repeated on real photos',
              'Ảnh thử nghiệm tổng hợp là đầu vào benchmark không hợp lệ về mọi mặt, nên không thể rút ra bất kỳ kết luận kỹ thuật nào cho tới khi đo lại trên ảnh chụp thật',
            ),
            B(
              'The gap comes from the mozjpeg encoder: the course table enabled mozjpeg trellis quantization while the local measurement omitted it, explaining most of the drop',
              'Khoảng cách đến từ bộ mã hóa mozjpeg: bảng trong giáo trình có bật lượng tử hóa trellis của mozjpeg còn phép đo cục bộ thì bỏ qua, giải thích phần lớn mức chênh',
            ),
          ],
          correct: 1,
          explanation: EX(
            'The course itself measured a 4.4× spread across a camera photo, a product shot on white, and a code screenshot at identical settings — flat regions compress to almost nothing, while fine texture and noise need far more bytes. Option C overstates a half-truth: synthetic inputs are fine for verifying a MECHANISM (such as flags and frame counts), just not for forecasting YOUR storage bill — which is why Chapter 6 gives you a benchmark harness instead of a fixed lookup table. Option D is a category error: mozjpeg is a JPEG encoder and does not apply to WebP.',
            'Chính giáo trình đã đo được khoảng chênh 4,4 lần giữa ảnh chụp thường, ảnh sản phẩm trên nền trắng và ảnh chụp màn hình mã nguồn ở cùng cài đặt — vùng phẳng nén còn rất nhỏ, còn vùng nhiều chi tiết và nhiễu cần nhiều byte hơn hẳn. Lựa chọn C nói quá một nửa sự thật: ảnh tổng hợp vẫn dùng tốt để kiểm chứng CƠ CHẾ (cờ lệnh, số khung hình), chỉ không dùng để dự báo hóa đơn lưu trữ của riêng bạn — đó là lý do chương 6 đưa bộ khung benchmark thay vì một bảng cố định. Lựa chọn D nhầm phạm trù: mozjpeg là encoder JPEG và chẳng liên quan tới WebP.',
          ),
        }),

        mcq({
          prompt: B(
            'The benchmark harness in Chapter 6 runs each configuration three times and keeps the MEDIAN, explicitly not the mean. Why?',
            'Bộ đo trong chương 6 chạy mỗi cấu hình ba lượt rồi giữ TRUNG VỊ, và nói rõ là không lấy trung bình cộng. Vì sao?',
          ),
          options: [
            B(
              'Because the mean of three runs is undefined whenever one run throws an error, whereas taking the median automatically ignores the failed sample',
              'Vì trung bình cộng của ba lượt không xác định được khi có một lượt văng lỗi, trong khi lấy trung vị sẽ tự động bỏ qua mẫu bị hỏng đó',
            ),
            B(
              'Because libvips caches its internal thread pool across runs, making runs two and three systematically faster so averaging all three hides the cache effect',
              'Vì libvips giữ cache thread pool nội bộ qua các lượt chạy, khiến lượt hai và ba nhanh hơn có hệ thống nên lấy trung bình sẽ che mất hiệu ứng cache đó',
            ),
            B(
              'Because the median is the only statistic that converges under multi-threaded concurrency, whereas a mean needs at least thirty samples to be valid',
              'Vì trung vị là thống kê duy nhất hội tụ dưới chạy đa luồng đồng thời, trong khi trung bình cộng cần ít nhất ba mươi mẫu mới có giá trị sử dụng',
            ),
            B(
              'Because the median discards both cold-start warm-up on run one and a random background spike, whereas one outlier drags a mean to a time no run hit',
              'Vì trung vị bỏ được cả độ trễ nguội ở lượt đầu lẫn cú nhiễu nền bất ngờ, còn một ngoại lai kéo trung bình cộng tới mức không lượt nào đạt',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Run one pays for lazy module loading and a cold thread pool, and any run can collide with background activity on the host. Keeping the median of three trims both a slow cold start and an unlucky spike, whereas a mean lets a single outlier skew the central estimate. If you want to understand tail latency rather than typical latency, report p99 separately instead of letting outliers distort the center.',
            'Lượt đầu phải trả chi phí nạp module chậm và khởi tạo thread pool nguội, còn lượt bất kỳ đều có thể đụng tác vụ nền trên máy. Giữ trung vị của ba lượt giúp loại bỏ cả khởi động nguội lẫn một mẫu nhiễu bất thường, trong khi trung bình cộng dễ bị một điểm ngoại lai kéo lệch. Nếu muốn biết độ trễ đuôi thay vì mức điển hình, hãy báo cáo p99 riêng thay vì để ngoại lai làm méo giá trị trung tâm.',
          ),
        }),

        mcq({
          prompt: B(
            'A pipeline\'s median image encode is fast and its p99 is many times slower. A developer proposes shaving 20 ms off the median path. What does Chapter 6 say about that priority?',
            'Trung vị thời gian encode ảnh của một đường ống thì nhanh còn p99 thì chậm gấp nhiều lần. Một lập trình viên đề xuất cắt 20 ms khỏi đường trung vị. Chương 6 nói gì về ưu tiên đó?',
          ),
          options: [
            B(
              'Correct: the median represents what the vast majority of users actually feel, so shaving 20 ms there delivers the biggest overall latency gain',
              'Đúng: trung vị đại diện cho thứ mà đại đa số người dùng thật sự cảm nhận, nên cắt 20 ms ở đường đó mang lại cải thiện độ trễ tổng thể lớn nhất',
            ),
            B(
              'Wrong, because an image pipeline\'s p99 is almost always dominated by network round trips to object storage rather than encoding, so neither metric helps',
              'Sai, vì p99 của đường ống ảnh gần như luôn bị chi phối bởi thời gian mạng tới kho object chứ không phải việc encode, nên chẳng số đo nào hành động được',
            ),
            B(
              'Wrong: the p99 tail — such as rare 200-frame GIFs — ties up workers and caps real queue capacity, while 20 ms off an already-fast median is invisible',
              'Sai: phần đuôi p99 — như các file GIF 200 frame hiếm gặp — mới giữ chặt worker và chặn năng lực hàng đợi, còn cắt 20 ms ở đường vốn nhanh thì vô hình',
            ),
            B(
              'Correct but incomplete: optimize the median first for quick wins, because reducing p99 almost always requires rewriting the entire storage architecture',
              'Đúng nhưng chưa đủ: nên tối ưu trung vị trước để lấy kết quả nhanh, vì giảm p99 gần như luôn đòi hỏi phải viết lại toàn bộ kiến trúc lưu trữ',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Sort your operation log by <code>ms</code> descending and fix the top of that list. A worker tied up by one pathological upload (like a legitimate 210-frame animated screencast) is a worker not draining the queue, so the tail governs throughput while the median only reflects how healthy requests feel. That is why per-request pixel and frame budgets matter far more than micro-optimizing the fast path.',
            'Hãy sắp log thao tác theo <code>ms</code> giảm dần rồi xử lý từ đầu danh sách. Một worker bị kẹt bởi một đầu vào quá nặng (như file quay màn hình 210 frame hoàn toàn hợp lệ) là một worker ngừng rút hàng đợi, nên phần đuôi quyết định thông lượng còn trung vị chỉ phản ánh cảm giác của request bình thường. Vì thế ngân sách pixel và số khung hình cho mỗi request quan trọng hơn nhiều so với tối ưu vặt đường nhanh.',
          ),
        }),

        // ── Chương 7 — Streaming ────────────────────────────────────────
        mcq({
          prompt: B(
            'Progressive video is stored with a year-long immutable cache:' + code(
              "await provider.put(key, buffer, 'video/mp4', {\n" +
              "  cacheControl: 'public, max-age=31536000, immutable',\n" +
              '})\n' +
              '\n' +
              'key = video/u42/1735689600000-a3f9c2b17e4d.mp4',
            ) + 'What makes a one-year <code>immutable</code> safe here, given that a user may later replace the video on that post?',
            'Video dạng tuần tự được lưu kèm một chỉ thị cache bất biến dài một năm:' + code(
              "await provider.put(key, buffer, 'video/mp4', {\n" +
              "  cacheControl: 'public, max-age=31536000, immutable',\n" +
              '})\n' +
              '\n' +
              'key = video/u42/1735689600000-a3f9c2b17e4d.mp4',
            ) + 'Điều gì làm cho một chỉ thị <code>immutable</code> dài một năm ở đây là an toàn, khi mà người dùng về sau vẫn có thể thay video của bài viết đó?',
          ),
          options: [
            B(
              'The timestamp and 12 random hex characters give every replacement a new key and URL, so old URLs safely keep serving old bytes with no cache purge needed',
              'Dấu thời gian và 12 ký tự hex ngẫu nhiên cấp cho mỗi bản thay thế một key và URL mới, nên URL cũ cứ phục vụ đúng byte cũ mà không cần xóa cache',
            ),
            B(
              'The <code>immutable</code> directive only applies to conditional revalidation, so browsers still check <code>If-None-Match</code> on reload and fetch the replacement in one round trip',
              'Chỉ thị <code>immutable</code> chỉ áp cho việc kiểm lại có điều kiện, nên trình duyệt vẫn gửi <code>If-None-Match</code> khi tải lại trang và lấy bản mới sau một lượt đi về',
            ),
            B(
              'Object stores automatically strip <code>immutable</code> on overwrite, so the moment a user replaces the file the edge treats it as stale while untouched files stay cached',
              'Kho object tự động gỡ <code>immutable</code> khi có ghi đè, nên ngay lúc người dùng thay file thì edge coi nó là cũ còn các file chưa đụng tới vẫn giữ cache',
            ),
            B(
              'Video is a special case: because playback uses HTTP Range requests, every fetch returns a partial response and CDNs never store partial responses under a long TTL',
              'Video là trường hợp đặc biệt: vì lúc phát dùng HTTP Range request, mỗi lượt lấy trả về phản hồi từng phần mà CDN không bao giờ lưu phản hồi từng phần theo TTL dài',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Cache immutability and key design are two halves of the same decision. A year-long <code>immutable</code> header is only safe when a URL never changes content, and building keys with a millisecond timestamp plus <code>crypto.randomBytes(6)</code> guarantees every replacement lands at a brand-new URL. Reusing a fixed path like <code>u42/avatar.jpg</code> with the same header would trap users on stale bytes until a manual purge. Live HLS manifests are the opposite case — their URL stays fixed while segments rotate — so they use a short <code>max-age</code> instead.',
            'Tính bất biến của cache và thiết kế key là hai mặt của cùng một quyết định. Header <code>immutable</code> dài một năm chỉ an toàn khi nội dung tại một URL không bao giờ đổi, và dựng key bằng dấu thời gian mili giây cộng <code>crypto.randomBytes(6)</code> đảm bảo mỗi bản thay thế luôn có URL hoàn toàn mới. Dùng lại tên cố định kiểu <code>u42/avatar.jpg</code> với cùng header sẽ nhốt người dùng ở dữ liệu cũ trừ khi xóa cache thủ công. Manifest HLS trực tiếp thì ngược lại — URL giữ nguyên khi segment xoay vòng — nên chỉ dùng <code>max-age</code> ngắn.',
          ),
        }),

        mcq({
          prompt: B(
            'A three-rendition HLS ladder built from a 10-second clip produced 19 objects; the same content as one progressive MP4 is 1. Choose <b>TWO</b> operational consequences of that difference.',
            'Một bậc thang HLS ba bản dựng từ một clip 10 giây cho ra 19 object; cùng nội dung ấy ở dạng một file MP4 tuần tự là 1 object. Chọn <b>HAI</b> hệ quả vận hành của khác biệt đó.',
          ),
          options: [
            B(
              'Failure modes change shape: one missing segment stalls playback mid-way only for viewers who reach that timestamp, while the manifest and other segments still return 200',
              'Kiểu hỏng đổi hình dạng: thiếu một segment chỉ làm khựng phát giữa chừng với người xem tới đúng mốc đó, trong khi manifest và các segment khác vẫn trả mã 200',
            ),
            B(
              'Deleting a video becomes deleting a whole prefix, and orphan cleanup must scan prefixes rather than single keys — one-key-per-video reconciliation stops working',
              'Xóa một video trở thành xóa cả một tiền tố, và dọn file mồ côi phải quét theo tiền tố thay vì từng key lẻ — công cụ đối soát kiểu mỗi video một key sẽ mất tác dụng',
            ),
            B(
              'Every viewer must download all 19 objects instead of 1, multiplying per-viewer request counts across all renditions so even a short clip costs more to serve than to store',
              'Mỗi người xem phải tải đủ cả 19 object thay vì 1, nhân vọt số request mỗi lượt xem qua mọi bản dựng khiến ngay cả clip ngắn cũng tốn phí phục vụ hơn phí lưu trữ',
            ),
            B(
              'Players must revalidate the VOD manifest before fetching each segment in case the ladder changed mid-stream, giving HLS origins roughly double the request rate of MP4',
              'Player phải kiểm lại manifest VOD trước mỗi lượt tải segment phòng trường hợp bậc thang đổi giữa chừng, khiến origin HLS chịu lượng request cao gấp đôi so với MP4',
            ),
          ],
          correct: [0, 1],
          explanation: EX(
            'Option C is wrong on basic arithmetic: a viewer fetches ONE rendition at a time (5 segments plus 2 playlists for a 10-second clip at 2 s segments), not all 19 objects — 19 is what you STORE and WRITE (Class A cost). Option D describes live-playlist polling rather than VOD: a VOD manifest is marked complete, so a player fetches it once. The two real operational shifts are partial-upload failures (playback works until a specific timestamp, then stalls silently) and prefix-based deletion/orphan reconciliation.',
            'Lựa chọn C sai về số học: mỗi người xem chỉ tải MỘT bản dựng tại một thời điểm (5 segment cộng 2 playlist cho clip 10 giây cắt 2 giây), không phải cả 19 object — 19 là số object bạn LƯU và GHI (chi phí Class A). Lựa chọn D mô tả hành vi playlist trực tiếp chứ không phải VOD: manifest VOD đã đánh dấu hoàn tất nên player chỉ tải một lần. Hai thay đổi vận hành thật sự là lỗi upload dở dang (phát bình thường rồi khựng đúng một mốc thời gian) và quản lý xóa/dọn file mồ côi theo tiền tố.',
          ),
        }),

        mcq({
          prompt: B(
            'The player-side code for an HLS stream:' + code(
              "if (video.canPlayType('application/vnd.apple.mpegurl')) {\n" +
              '  video.src = src\n' +
              '} else {\n' +
              "  const { default: Hls } = await import('hls.js')     // ~150 KB\n" +
              '  if (Hls.isSupported()) { const hls = new Hls({ maxBufferLength: 30 })\n' +
              '    hls.loadSource(src); hls.attachMedia(video) }\n' +
              '}',
            ) + 'Why is the <code>import()</code> dynamic rather than a top-level import?',
            'Đoạn mã phía player cho một luồng HLS:' + code(
              "if (video.canPlayType('application/vnd.apple.mpegurl')) {\n" +
              '  video.src = src\n' +
              '} else {\n' +
              "  const { default: Hls } = await import('hls.js')     // ~150 KB\n" +
              '  if (Hls.isSupported()) { const hls = new Hls({ maxBufferLength: 30 })\n' +
              '    hls.loadSource(src); hls.attachMedia(video) }\n' +
              '}',
            ) + 'Vì sao lại là <code>import()</code> động thay vì một lệnh import ở cấp cao nhất?',
          ),
          options: [
            B(
              'Because hls.js must not be evaluated before <code>canPlayType</code> runs — importing it eagerly registers global MSE hooks that hijack native HLS playback in Safari',
              'Vì hls.js không được nạp trước khi <code>canPlayType</code> chạy — import sẵn ở đầu file sẽ tự đăng ký hook MSE toàn cục và cướp quyền phát HLS gốc trên Safari',
            ),
            B(
              'Because Media Source Extensions only work inside a secure context, so dynamic import defers loading until the page confirms HTTPS is active on the connection',
              'Vì Media Source Extensions chỉ hoạt động trong ngữ cảnh bảo mật, nên import động dùng để trì hoãn việc nạp thư viện tới sau khi trang xác nhận đã chạy HTTPS',
            ),
            B(
              'Because hls.js requires the <code>&lt;video&gt;</code> element to exist before the module is evaluated, whereas a top-level import always executes before DOM parsing finishes',
              'Vì hls.js đòi hỏi phần tử <code>&lt;video&gt;</code> phải tồn tại trước khi module được chạy, trong khi lệnh import ở đầu file luôn thực thi trước khi phân tích xong DOM',
            ),
            B(
              'Browsers with native HLS (such as Safari on iOS/macOS) never need hls.js, so dynamic import skips ~150 KB of JS for those users',
              'Trình duyệt có HLS gốc (như Safari trên iOS/macOS) không cần hls.js, nên import động giúp họ khỏi tải ~150 KB JavaScript',
            ),
          ],
          correct: 3,
          explanation: EX(
            'This is a bundle-size decision. Browsers that return truthy from <code>canPlayType(\'application/vnd.apple.mpegurl\')</code> — notably Safari on iOS and macOS, plus mobile browsers with native HLS — play the stream directly from <code>video.src</code> with zero extra JavaScript. Only browsers that lack native HLS and rely on Media Source Extensions need <code>hls.js</code>. A top-level import would ship ~150 KB to everyone regardless. Option A is false (importing <code>hls.js</code> does not hijack native playback), and Options B and C invent constraints that do not exist.',
            'Đây là quyết định về kích thước gói JavaScript. Các trình duyệt trả về kết quả hỗ trợ từ <code>canPlayType(\'application/vnd.apple.mpegurl\')</code> — nổi bật là Safari trên iOS/macOS và một số trình duyệt di động có HLS gốc — phát thẳng từ <code>video.src</code> mà không cần thêm thư viện. Chỉ các trình duyệt thiếu HLS gốc và phải dùng Media Source Extensions mới cần <code>hls.js</code>. Import ở đầu file sẽ đẩy ~150 KB tới mọi người dùng một cách lãng phí. Lựa chọn A sai (import <code>hls.js</code> không tự chiếm quyền phát gốc), còn B và C bịa ra ràng buộc không tồn tại.',
          ),
        }),

        mcq({
          prompt: B(
            'A 22-second source is segmented at <code>-hls_time 6</code>. The playlist ffmpeg wrote:' + code(
              '#EXT-X-TARGETDURATION:6\n' +
              '#EXTINF:6.000000,  seg-00000.ts\n' +
              '#EXTINF:6.000000,  seg-00001.ts\n' +
              '#EXTINF:6.000000,  seg-00002.ts\n' +
              '#EXTINF:4.000000,  seg-00003.ts',
            ) + 'Which statement about <code>EXT-X-TARGETDURATION</code> is right?',
            'Một nguồn 22 giây được cắt segment ở <code>-hls_time 6</code>. Playlist mà ffmpeg ghi ra:' + code(
              '#EXT-X-TARGETDURATION:6\n' +
              '#EXTINF:6.000000,  seg-00000.ts\n' +
              '#EXTINF:6.000000,  seg-00001.ts\n' +
              '#EXTINF:6.000000,  seg-00002.ts\n' +
              '#EXTINF:4.000000,  seg-00003.ts',
            ) + 'Phát biểu nào về <code>EXT-X-TARGETDURATION</code> là ĐÚNG?',
          ),
          options: [
            B(
              'It is the average <code>EXTINF</code> duration across the playlist rounded to the nearest integer, which is why 22 ÷ 4 = 5.5 became 6 here',
              'Đó là thời lượng trung bình của các <code>EXTINF</code> trong playlist làm tròn tới số nguyên gần nhất, đó là lý do 22 ÷ 4 = 5,5 ra thành 6',
            ),
            B(
              'It is simply the requested <code>-hls_time</code> value copied verbatim, so a segment that stretches past 6 s for a late keyframe never changes it',
              'Đó chỉ là giá trị <code>-hls_time</code> chép nguyên xi, nên một segment kéo dài quá 6 giây vì khung hình khóa đến muộn sẽ không làm thay đổi nó',
            ),
            B(
              'It is the longest segment duration rounded to the nearest whole second (per RFC 8216); players size startup buffers from it, so 6 s targets start slower than 2 s',
              'Đó là thời lượng segment dài nhất làm tròn tới số giây nguyên gần nhất (theo RFC 8216); player dựa vào nó định cỡ đệm khởi động, nên mục tiêu 6 giây khởi động chậm hơn 2 giây',
            ),
            B(
              'It sets the exact number of segments a player must buffer before starting playback, which RFC 8216 defaults to three while ffmpeg lets you raise it',
              'Đó là số lượng segment chính xác mà player phải đệm xong trước khi bắt đầu phát, giá trị mà RFC 8216 mặc định là ba còn ffmpeg cho phép chỉnh tăng lên',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Per RFC 8216 Section 4.3.3.1, each segment\'s <code>EXTINF</code> duration, rounded to the nearest integer, must be less than or equal to <code>EXT-X-TARGETDURATION</code> — verified on ffmpeg 8.1.2, where a 6.400 s segment gives <code>TARGETDURATION:6</code> while a 6.680 s segment bumps it to <code>7</code>. It is neither an average (which would drop to 5 if the last segment were shorter) nor a verbatim copy of <code>-hls_time</code> (a late keyframe can push a segment longer). Practically, players commonly buffer ~3 target durations before playback, so 6 s targets (~18 s buffer) trade slower startup for fewer objects and lower Class A write costs than 2 s targets.',
            'Theo RFC 8216 mục 4.3.3.1, thời lượng <code>EXTINF</code> của mỗi segment khi làm tròn tới số nguyên gần nhất phải nhỏ hơn hoặc bằng <code>EXT-X-TARGETDURATION</code> — kiểm chứng trên ffmpeg 8.1.2 cho thấy segment dài 6,400 giây cho <code>TARGETDURATION:6</code> còn segment 6,680 giây đẩy lên <code>7</code>. Nó không phải trung bình cộng (sẽ tụt xuống 5 nếu segment cuối ngắn hơn) và cũng không chép nguyên xi <code>-hls_time</code> (frame khóa rơi muộn sẽ làm tăng nó). Về vận hành, player thường đệm khoảng 3 lần target duration trước khi phát, nên mục tiêu 6 giây (~18 giây đệm) đánh đổi khởi động chậm hơn để giảm số object và chi phí ghi Class A so với 2 giây.',
          ),
        }),

        mcq({
          prompt: B(
            'A team is choosing between a plain <code>&lt;video src="clip.mp4"&gt;</code> and an HLS ladder for 90-second clips. Which list correctly names what the plain tag gives them that HLS gives up or makes them wire up?',
            'Một nhóm đang chọn giữa một thẻ <code>&lt;video src="clip.mp4"&gt;</code> thuần và một bậc thang HLS cho các clip 90 giây. Danh sách nào gọi tên ĐÚNG những thứ mà thẻ thuần cho sẵn còn HLS làm mất đi hoặc bắt họ tự đấu nối thêm?',
          ),
          options: [
            B(
              'Adaptive bitrate switching, CDN edge caching, and random seeking — all three are built into plain <code>&lt;video&gt;</code> and must be rebuilt by a JS player for HLS',
              'Chuyển đổi bitrate thích ứng, cache ở biên CDN và tua ngẫu nhiên — cả ba đều có sẵn trên thẻ <code>&lt;video&gt;</code> thuần và phải viết lại bằng player JS khi dùng HLS',
            ),
            B(
              'Zero-JavaScript playback everywhere — including RSS readers, email previews, and scrapers — plus a single direct URL without MSE player setup, quality menus, or recovery code',
              'Phát không cần JavaScript ở mọi nơi — kể cả trình đọc RSS, xem trước email và bot thu thập — cùng một URL trực tiếp không cần cài đặt MSE, menu chất lượng hay mã xử lý lỗi luồng',
            ),
            B(
              'HTTP byte-range seeking and long-term immutable caching, because HLS segments cannot carry a one-year <code>Cache-Control</code> and every seek must re-fetch the manifest',
              'Tua theo khoảng byte HTTP và cache bất biến dài hạn, vì segment HLS không mang được <code>Cache-Control</code> một năm và mọi thao tác tua đều phải tải lại manifest',
            ),
            B(
              'Nothing meaningful: HLS plays natively without JavaScript in every browser, RSS reader, and embed, so switching from a plain MP4 adds no client-side wiring at all',
              'Chẳng có gì đáng kể: HLS phát gốc không cần JavaScript trên mọi trình duyệt, trình đọc RSS và khung nhúng, nên đổi từ MP4 thuần không làm tăng bất kỳ phần đấu nối phía client nào',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Option A puts adaptive bitrate on the wrong side — that is the one capability a single MP4 lacks and the whole reason HLS exists. Option C is wrong twice: HLS segments ARE immutable (and deserve a one-year cache), and a VOD manifest is fetched once. While attaching <code>hls.js</code> to <code>&lt;video controls&gt;</code> still preserves basic browser controls like fullscreen, PiP, and playback speed, HLS still gives up zero-JS playback (RSS readers, email previews, scrapers, JS-disabled views) and requires you to ship and wire up an MSE player, quality picker, and error/recovery handling — which is why Option D is false.',
            'Lựa chọn A đặt thích ứng bitrate nhầm phía — đó chính là năng lực mà một file MP4 đơn không có và là lý do HLS tồn tại. Lựa chọn C sai hai chỗ: segment HLS ĐÚNG LÀ bất biến (xứng đáng cache một năm) và manifest VOD chỉ tải một lần. Dù gắn <code>hls.js</code> vào <code>&lt;video controls&gt;</code> vẫn giữ được các nút cơ bản của trình duyệt như toàn màn hình, PiP hay tốc độ phát, HLS vẫn mất khả năng phát không cần JS (RSS, xem trước email, bot thu thập, trình duyệt tắt JS) và buộc bạn tự nhúng, đấu nối player MSE, menu chọn chất lượng cùng cơ chế phục hồi lỗi — nên lựa chọn D sai.',
          ),
        }),

        mcq({
          prompt: B(
            'Object counts for the same segment length, at two content lengths:' + code(
              '2-minute clip,  3 renditions, 6 s segments   ~ 20 × 3 + 4  =  64 objects\n' +
              '90-minute film, 3 renditions, 6 s segments   ~900 × 3 + 4  = 2,704 objects',
            ) + 'The course calls the first number a cost and the second one fine. Why is the same arithmetic a problem in one case and not the other?',
            'Số object với cùng độ dài segment, ở hai độ dài nội dung:' + code(
              'clip 2 phút,  3 bản, segment 6 s   ~ 20 × 3 + 4  =  64 object\n' +
              'phim 90 phút, 3 bản, segment 6 s   ~900 × 3 + 4  = 2.704 object',
            ) + 'Giáo trình gọi con số đầu là một cái giá và con số sau là bình thường. Vì sao cùng một phép tính lại là vấn đề ở ca này và không phải vấn đề ở ca kia?',
          ),
          options: [
            B(
              'A 2-minute clip rarely benefits from mid-playback switching so 64 objects pay off poorly, while a 90-minute film needs ABR over shifting networks',
              'Clip 2 phút hiếm khi cần đổi bản giữa chừng nên 64 object tốn kém ít lợi ích, còn phim 90 phút thật sự cần ABR khi mạng biến động',
            ),
            B(
              'Object-storage billing imposes a minimum billable size per object, so small segments get penalized on a 2-minute clip while a 90-minute film has segments large enough to clear it',
              'Cách tính tiền kho object áp đặt kích thước tối thiểu cho từng object, nên segment nhỏ bị phạt ở clip 2 phút còn phim 90 phút có segment đủ lớn để vượt qua mức sàn đó',
            ),
            B(
              'Cloud storage bills a flat fee per object per month regardless of size, and a 90-minute film gets far more watch minutes to amortize that monthly per-object fee than a short clip',
              'Lưu trữ đám mây thu phí cố định theo từng object mỗi tháng không kể dung lượng, và phim 90 phút có nhiều phút xem hơn hẳn để phân bổ khoản phí theo object hàng tháng đó',
            ),
            B(
              'A 90-minute film exceeds the maximum file size allowed for a single progressive MP4 stream in browsers, making HLS mandatory there so its object count is not an optional trade-off',
              'Một bộ phim 90 phút vượt quá kích thước tối đa mà trình duyệt cho phép phát bằng một file MP4 tuần tự, khiến HLS là lựa chọn bắt buộc nên số object ở đó không phải sự đánh đổi',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Object count is a price, and a price is only wasteful when you rarely use what it buys. A 2-minute feed clip can technically switch renditions across its ~20 segments, but viewers usually finish or scroll away within seconds so adaptive switching rarely pays for the extra encoding, 64× write operations, and prefix management. Over a 90-minute film on a moving train, bandwidth shifts are guaranteed and ABR genuinely saves playback. That is why the course suggests progressive under two minutes, HLS over ten, and judgment in between. Option D is false — progressive MP4 has no browser size ceiling thanks to HTTP Range requests.',
            'Số lượng object là một mức giá, và mức giá chỉ lãng phí khi thứ nó mua về hiếm khi được dùng tới. Một clip feed 2 phút về kỹ thuật vẫn có thể đổi bản qua khoảng 20 segment, nhưng người xem thường xem xong hoặc lướt qua rất nhanh nên khả năng thích ứng bitrate hiếm khi bù được công encode, số thao tác ghi gấp 64 lần và quản lý tiền tố. Với phim 90 phút trên đường truyền di động thay đổi liên tục, ABR thật sự cứu trải nghiệm xem. Vì vậy giáo trình khuyến nghị tuần tự dưới hai phút, HLS trên mười phút và cân nhắc ở khoảng giữa. Lựa chọn D sai — MP4 tuần tự không bị trình duyệt giới hạn kích thước nhờ HTTP Range request.',
          ),
        }),

        mcq({
          prompt: B(
            'A feed shows twenty short videos per screen. The markup is:' + code(
              '<video src="…mp4" poster="…webp" preload="metadata" controls playsinline></video>',
            ) + 'Which claim about these attributes is correct?',
            'Một feed hiển thị hai mươi video ngắn mỗi màn hình. Đoạn mã là:' + code(
              '<video src="…mp4" poster="…webp" preload="metadata" controls playsinline></video>',
            ) + 'Khẳng định nào về những thuộc tính này là ĐÚNG?',
          ),
          options: [
            B(
              '<code>preload="metadata"</code> forces every browser to download all twenty complete video files on page load, immediately saturating the viewer\'s bandwidth on a feed',
              '<code>preload="metadata"</code> buộc mọi trình duyệt tải toàn bộ hai mươi file video ngay khi mở trang, làm nghẽn băng thông người xem ngay lập tức trên feed',
            ),
            B(
              '<code>playsinline</code> is redundant on this feed, because browsers only consult it for muted autoplaying videos and ignore it whenever <code>controls</code> is present',
              '<code>playsinline</code> là thừa trên feed này, vì trình duyệt chỉ xét nó cho video tự phát có tắt tiếng và bỏ qua hoàn toàn mỗi khi thẻ có thuộc tính <code>controls</code>',
            ),
            B(
              '<code>poster</code> delivers huge perceived-performance value: <code>preload="metadata"</code> does not guarantee a painted first frame (especially on iOS), so without a poster videos can appear blank until played',
              '<code>poster</code> mang lại cảm giác nhanh rõ rệt: <code>preload="metadata"</code> không đảm bảo trình duyệt (nhất là iOS) vẽ frame đầu, nên thiếu poster nhiều ô video dễ trống cho tới khi bấm phát',
            ),
            B(
              '<code>controls</code> forces every browser to fetch the first media segment in full so the scrub bar can render, overriding any <code>preload</code> hint you set on the element',
              '<code>controls</code> buộc mọi trình duyệt tải trọn segment đầu tiên để vẽ được thanh tua, qua đó ghi đè hoàn toàn mọi gợi ý <code>preload</code> mà bạn đặt trên thẻ',
            ),
          ],
          correct: 2,
          explanation: EX(
            '<code>preload="metadata"</code> is a hint asking the browser to fetch only enough header data for duration and dimensions rather than downloading whole videos (unlike <code>preload="auto"</code>, which Option A confuses it with). Because browsers handle that hint differently — some desktop browsers paint frame 1 while mobile Safari/iOS frequently leaves the box blank until play — supplying a lightweight WebP <code>poster</code> guarantees instant visual thumbnails across every device. <code>playsinline</code> is not redundant either: without it, iOS Safari forces videos into fullscreen on tap.',
            '<code>preload="metadata"</code> là gợi ý bảo trình duyệt chỉ tải phần header đủ để biết thời lượng và kích thước thay vì tải cả video (khác với <code>preload="auto"</code> mà lựa chọn A đang nhầm lẫn). Vì các trình duyệt xử lý gợi ý này khác nhau — vài trình duyệt máy bàn vẫn vẽ frame đầu còn Safari trên iOS thường để ô trống cho tới khi bấm phát — gắn ảnh <code>poster</code> WebP nhẹ đảm bảo mọi thiết bị đều hiện thumbnail tức thì. <code>playsinline</code> cũng không thừa: thiếu nó, iOS Safari sẽ bung toàn màn hình mỗi khi người dùng bấm phát.',
          ),
        }),

        // ── 2 câu lập trình ─────────────────────────────────────────────
        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q31 — The three numbers that decide an audio file (chapter 4).</b> Implement two functions.</p>' +
            '<p><code>byteWav(rate, ch, giay)</code> returns <code>{ tai, file }</code> — the raw 16-bit PCM payload, and the payload plus <code>WAV_HEADER</code>. The 78-byte constant was measured: every <code>pcm_s16le</code> WAV ffmpeg 8.1.2 wrote came out at exactly <code>rate × 2 × channels × seconds + 78</code>, across five different rate/channel combinations.</p>' +
            '<p><code>keHoach(v)</code> picks a target for one job and returns <code>{ codec, rate, ch, bitrate, byte, viec, lyDo }</code>. Start from <code>DICH[v.loai]</code> and then apply, in this order, the three "never upward" rules from Lesson 4.3 — each one that fires pushes a tag onto <code>lyDo</code>:</p>' +
            '<ul>' +
            '<li>Never resample UP: if <code>nguon.rate</code> is below the target rate, use the source rate and push <code>rate-nguon-thap-hon</code>.</li>' +
            '<li>Never invent channels: take <code>min(target, source)</code>, and push <code>nguon-mono</code> when that lowers it.</li>' +
            '<li>Never re-encode UP: if the source has a bitrate at all and it is below the target, use the source bitrate and push <code>bitrate-nguon-thap-hon</code>.</li>' +
            '</ul>' +
            '<p>Then decide the work. If the source is already compressed, already in the target codec, and needs no reduction (<code>bitrate ≤</code> target and <code>rate ≤</code> target), the answer is <code>GIU-NGUYEN</code> — push <code>nguon-da-dat-dich</code>, and report the SOURCE codec, rate, channels and bitrate rather than the target. Otherwise it is <code>ENCODE</code>. Either way <code>byte</code> is <code>Math.round(bitrate ÷ 8 × giay)</code> using whichever bitrate you reported.</p>' +
            '<p>Keep the given data and the printing loops exactly as they are.</p>',

            '<p><b>Câu 31 — Ba con số quyết định một file âm thanh (chương 4).</b> Hãy cài đặt hai hàm.</p>' +
            '<p><code>byteWav(rate, ch, giay)</code> trả về <code>{ tai, file }</code> — phần tải trọng PCM 16 bit thô, và tải trọng cộng <code>WAV_HEADER</code>. Hằng số 78 byte là đo thật: mọi file WAV <code>pcm_s16le</code> mà ffmpeg 8.1.2 ghi ra đều đúng bằng <code>rate × 2 × số kênh × số giây + 78</code>, trên năm tổ hợp tần số/kênh khác nhau.</p>' +
            '<p><code>keHoach(v)</code> chọn đích cho một công việc và trả về <code>{ codec, rate, ch, bitrate, byte, viec, lyDo }</code>. Hãy bắt đầu từ <code>DICH[v.loai]</code> rồi áp, theo đúng thứ tự này, ba luật "không bao giờ đi lên" của bài 4.3 — mỗi luật nổ thì đẩy một nhãn vào <code>lyDo</code>:</p>' +
            '<ul>' +
            '<li>Không bao giờ lấy mẫu LÊN: nếu <code>nguon.rate</code> thấp hơn tần số đích thì dùng tần số nguồn và đẩy <code>rate-nguon-thap-hon</code>.</li>' +
            '<li>Không bao giờ bịa ra kênh: lấy <code>min(đích, nguồn)</code>, và đẩy <code>nguon-mono</code> khi phép đó làm giảm số kênh.</li>' +
            '<li>Không bao giờ encode LÊN: nếu nguồn có bitrate và bitrate ấy thấp hơn đích thì dùng bitrate nguồn và đẩy <code>bitrate-nguon-thap-hon</code>.</li>' +
            '</ul>' +
            '<p>Rồi quyết định phần việc. Nếu nguồn đã nén sẵn, đã đúng codec đích, và không cần hạ gì nữa (<code>bitrate ≤</code> đích và <code>rate ≤</code> đích) thì kết quả là <code>GIU-NGUYEN</code> — đẩy <code>nguon-da-dat-dich</code>, và báo codec, tần số, số kênh, bitrate CỦA NGUỒN chứ không phải của đích. Ngược lại là <code>ENCODE</code>. Dù đường nào thì <code>byte</code> cũng là <code>Math.round(bitrate ÷ 8 × giay)</code> tính theo đúng bitrate mà bạn đã báo.</p>' +
            '<p>Giữ nguyên phần dữ liệu cho sẵn và hai vòng lặp in kết quả.</p>',
          ),
          language: 'javascript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const WAV_HEADER = 78;                 // đo thật trên ffmpeg 8.1.2, pcm_s16le\n' +
            "const DICH = { thoai: { codec: 'libopus', rate: 16000, ch: 1, bitrate: 24000 },\n" +
            "               nhac:  { codec: 'libmp3lame', rate: 44100, ch: 2, bitrate: 192000 } };\n\n" +
            'const VIEC = [\n' +
            "  { ten: 'ghi-am-dien-thoai.wav', loai: 'thoai', giay: 8,\n" +
            "    nguon: { codec: 'pcm_s16le', rate: 16000, ch: 1, bitrate: null } },\n" +
            "  { ten: 'ghi-am-studio.wav',     loai: 'thoai', giay: 8,\n" +
            "    nguon: { codec: 'pcm_s16le', rate: 48000, ch: 2, bitrate: null } },\n" +
            "  { ten: 'thoai-8k.opus',         loai: 'thoai', giay: 30,\n" +
            "    nguon: { codec: 'libopus', rate: 8000, ch: 1, bitrate: 12000 } },\n" +
            "  { ten: 'thoai-32k.opus',        loai: 'thoai', giay: 30,\n" +
            "    nguon: { codec: 'libopus', rate: 24000, ch: 1, bitrate: 32000 } },\n" +
            "  { ten: 'bai-hat-320.mp3',       loai: 'nhac',  giay: 213,\n" +
            "    nguon: { codec: 'libmp3lame', rate: 44100, ch: 2, bitrate: 320000 } },\n" +
            "  { ten: 'bai-hat-128.mp3',       loai: 'nhac',  giay: 213,\n" +
            "    nguon: { codec: 'libmp3lame', rate: 44100, ch: 2, bitrate: 128000 } },\n" +
            '];\n\n' +
            'const PCM = [\n' +
            '  { rate: 16000, ch: 1, giay: 5 },\n' +
            '  { rate: 44100, ch: 2, giay: 5 },\n' +
            '  { rate: 48000, ch: 2, giay: 5 },\n' +
            '  { rate: 8000,  ch: 1, giay: 5 },\n' +
            '  { rate: 24000, ch: 1, giay: 5 },\n' +
            '];\n\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            'function byteWav(rate, ch, giay) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function keHoach(v) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'for (const p of PCM) {\n' +
            '  const b = byteWav(p.rate, p.ch, p.giay);\n' +
            '  console.log(`PCM ${p.rate} Hz ${p.ch}ch ${p.giay}s -> tai ${b.tai} B, file ${b.file} B`);\n' +
            '}\n' +
            'for (const v of VIEC) {\n' +
            '  const k = keHoach(v);\n' +
            '  console.log(\n' +
            "    `${v.ten} | ${k.codec} ${k.rate} ${k.ch}ch ${k.bitrate ?? '-'} | uoc ${k.byte} B | ${k.viec}` +\n" +
            "    (k.lyDo.length ? ' <- ' + k.lyDo.join(',') : ''),\n" +
            '  );\n' +
            '}\n',
          expectedOutput:
            'PCM 16000 Hz 1ch 5s -> tai 160000 B, file 160078 B\n' +
            'PCM 44100 Hz 2ch 5s -> tai 882000 B, file 882078 B\n' +
            'PCM 48000 Hz 2ch 5s -> tai 960000 B, file 960078 B\n' +
            'PCM 8000 Hz 1ch 5s -> tai 80000 B, file 80078 B\n' +
            'PCM 24000 Hz 1ch 5s -> tai 240000 B, file 240078 B\n' +
            'ghi-am-dien-thoai.wav | libopus 16000 1ch 24000 | uoc 24000 B | ENCODE\n' +
            'ghi-am-studio.wav | libopus 16000 1ch 24000 | uoc 24000 B | ENCODE\n' +
            'thoai-8k.opus | libopus 8000 1ch 12000 | uoc 45000 B | GIU-NGUYEN <- rate-nguon-thap-hon,bitrate-nguon-thap-hon,nguon-da-dat-dich\n' +
            'thoai-32k.opus | libopus 16000 1ch 24000 | uoc 90000 B | ENCODE\n' +
            'bai-hat-320.mp3 | libmp3lame 44100 2ch 192000 | uoc 5112000 B | ENCODE\n' +
            'bai-hat-128.mp3 | libmp3lame 44100 2ch 128000 | uoc 3408000 B | GIU-NGUYEN <- bitrate-nguon-thap-hon,nguon-da-dat-dich',
          sampleSolution:
            'function byteWav(rate, ch, giay) {\n' +
            '  const tai = rate * 2 * ch * giay;      // 16 bit = 2 byte mỗi mẫu mỗi kênh\n' +
            '  return { tai, file: tai + WAV_HEADER };\n' +
            '}\n\n' +
            'function keHoach(v) {\n' +
            '  const dich = DICH[v.loai];\n' +
            '  const n = v.nguon;\n' +
            '  const lyDo = [];\n\n' +
            '  // Không bao giờ lấy mẫu LÊN: nâng tần số không tạo ra thông tin nào\n' +
            '  // mà chỉ nhân số byte lên.\n' +
            '  let rate = dich.rate;\n' +
            "  if (n.rate < rate) { rate = n.rate; lyDo.push('rate-nguon-thap-hon'); }\n\n" +
            '  // Không bao giờ tách một nguồn mono thành stereo.\n' +
            '  let ch = Math.min(dich.ch, n.ch);\n' +
            "  if (ch < dich.ch) lyDo.push('nguon-mono');\n\n" +
            '  // Không bao giờ encode LÊN bitrate cao hơn nguồn đã nén: encoder thứ hai\n' +
            '  // tái tạo trung thành vết nén của encoder thứ nhất rồi thêm vết của mình.\n' +
            '  let bitrate = dich.bitrate;\n' +
            "  if (n.bitrate !== null && n.bitrate < bitrate) { bitrate = n.bitrate; lyDo.push('bitrate-nguon-thap-hon'); }\n\n" +
            '  // Nguồn đã nén, đã đúng codec, và không cần hạ gì nữa thì đừng đụng vào.\n' +
            '  const daDat = n.bitrate !== null && n.codec === dich.codec &&\n' +
            '                n.bitrate <= dich.bitrate && n.rate <= dich.rate;\n' +
            "  const viec = daDat ? 'GIU-NGUYEN' : 'ENCODE';\n" +
            "  if (daDat) lyDo.push('nguon-da-dat-dich');\n\n" +
            '  const codec = daDat ? n.codec : dich.codec;\n' +
            '  const byte = daDat\n' +
            '    ? Math.round(n.bitrate / 8 * v.giay)\n' +
            '    : Math.round(bitrate / 8 * v.giay);\n\n' +
            '  return { codec, rate: daDat ? n.rate : rate, ch: daDat ? n.ch : ch,\n' +
            '           bitrate: daDat ? n.bitrate : bitrate, byte, viec, lyDo };\n' +
            '}\n',
        }),

        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q32 — The arithmetic behind an HLS ladder (chapter 7).</b> Implement three functions. Every rule was checked against playlists ffmpeg 8.1.2 actually wrote.</p>' +
            '<p><code>bacThangCho(caoNguon)</code> — the rungs of <code>BAC_THANG</code> that are at or below the source height. Never produce a rendition taller than its source; that is the same rule as <code>withoutEnlargement</code> in chapter 1.</p>' +
            '<p><code>hls(nguon)</code> returns <code>{ bac, soSegment, extinfCuoi, targetDuration, soObject, header }</code>:</p>' +
            '<ul>' +
            '<li><code>bac</code> — the kept rung NAMES, in order.</li>' +
            '<li><code>soSegment</code> — <code>Math.ceil(giay / hlsTime)</code>.</li>' +
            '<li><code>extinfCuoi</code> — the duration of the LAST segment: the remainder, or a full <code>hlsTime</code> when the split is exact.</li>' +
            '<li><code>targetDuration</code> — an INTEGER, the longest segment rounded UP.</li>' +
            '<li><code>soObject</code> — every rendition contributes its <code>.ts</code> files plus one media playlist, and the whole ladder adds one master playlist. Verified: a 10-second source at <code>hls_time 2</code> with three renditions produced exactly 19 files on disk.</li>' +
            '<li><code>header</code> — the first six lines of a VOD media playlist, in the exact order ffmpeg emits them: <code>#EXTM3U</code>, the version 6 line, the target-duration line, <code>#EXT-X-MEDIA-SEQUENCE:0</code>, <code>#EXT-X-PLAYLIST-TYPE:VOD</code>, <code>#EXT-X-INDEPENDENT-SEGMENTS</code>.</li>' +
            '</ul>' +
            '<p><code>khuyenNghi(giay)</code> — <code>PROGRESSIVE</code> up to and including 120 s, <code>HLS</code> from 600 s, <code>TUY-XET</code> in between.</p>' +
            '<p>Keep the given data and the printing block exactly as they are.</p>',

            '<p><b>Câu 32 — Phần số học đằng sau một bậc thang HLS (chương 7).</b> Hãy cài đặt ba hàm. Mọi luật đều đã đối chiếu với playlist mà ffmpeg 8.1.2 thật sự ghi ra.</p>' +
            '<p><code>bacThangCho(caoNguon)</code> — những bậc trong <code>BAC_THANG</code> có chiều cao bằng hoặc thấp hơn nguồn. Đừng bao giờ sinh một bản cao hơn nguồn của nó; đó cũng chính là luật <code>withoutEnlargement</code> của chương 1.</p>' +
            '<p><code>hls(nguon)</code> trả về <code>{ bac, soSegment, extinfCuoi, targetDuration, soObject, header }</code>:</p>' +
            '<ul>' +
            '<li><code>bac</code> — TÊN các bậc được giữ, theo thứ tự.</li>' +
            '<li><code>soSegment</code> — <code>Math.ceil(giay / hlsTime)</code>.</li>' +
            '<li><code>extinfCuoi</code> — thời lượng của segment CUỐI: phần dư, hoặc trọn một <code>hlsTime</code> khi chia hết.</li>' +
            '<li><code>targetDuration</code> — một số NGUYÊN, là segment dài nhất làm tròn LÊN.</li>' +
            '<li><code>soObject</code> — mỗi bản đóng góp các file <code>.ts</code> của nó cộng một media playlist, và cả bậc thang thêm một master playlist. Đã kiểm: một nguồn 10 giây ở <code>hls_time 2</code> với ba bản cho ra đúng 19 file trên đĩa.</li>' +
            '<li><code>header</code> — sáu dòng đầu của một media playlist VOD, đúng thứ tự ffmpeg phát ra: <code>#EXTM3U</code>, dòng version 6, dòng target-duration, <code>#EXT-X-MEDIA-SEQUENCE:0</code>, <code>#EXT-X-PLAYLIST-TYPE:VOD</code>, <code>#EXT-X-INDEPENDENT-SEGMENTS</code>.</li>' +
            '</ul>' +
            '<p><code>khuyenNghi(giay)</code> — <code>PROGRESSIVE</code> cho tới và bao gồm 120 s, <code>HLS</code> từ 600 s trở lên, <code>TUY-XET</code> ở khoảng giữa.</p>' +
            '<p>Giữ nguyên phần dữ liệu cho sẵn và khối in kết quả.</p>',
          ),
          language: 'javascript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const BAC_THANG = [\n' +
            "  { ten: '360p',  cao: 360,  crf: 26, banthong: 520000  },\n" +
            "  { ten: '480p',  cao: 480,  crf: 24, banthong: 883000  },\n" +
            "  { ten: '720p',  cao: 720,  crf: 23, banthong: 2774000 },\n" +
            "  { ten: '1080p', cao: 1080, crf: 22, banthong: 5200000 },\n" +
            '];\n\n' +
            'const NGUON = [\n' +
            "  { ten: 'clip-720p-10s.mp4',  giay: 10,   cao: 720,  hlsTime: 2 },\n" +
            "  { ten: 'testsrc-22s.mp4',    giay: 22,   cao: 360,  hlsTime: 6 },\n" +
            "  { ten: 'feed-clip-15s.mp4',  giay: 15,   cao: 1080, hlsTime: 6 },\n" +
            "  { ten: 'bai-giang-42p.mp4',  giay: 2520, cao: 1080, hlsTime: 6 },\n" +
            "  { ten: 'phim-90p.mp4',       giay: 5400, cao: 720,  hlsTime: 6 },\n" +
            '];\n\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            'function bacThangCho(caoNguon) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function hls(nguon) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            'function khuyenNghi(giay) {\n' +
            '  // TODO\n' +
            '}\n\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'for (const n of NGUON) {\n' +
            '  const h = hls(n);\n' +
            '  console.log(\n' +
            "    `${n.ten} ${n.giay}s ${n.cao}p hls_time=${n.hlsTime} | bac ${h.bac.join('+') || '(khong)'} | ` +\n" +
            '    `${h.soSegment} segment, EXTINF cuoi ${h.extinfCuoi.toFixed(3)} | TARGETDURATION ${h.targetDuration} | ` +\n' +
            '    `${h.soObject} object | ${khuyenNghi(n.giay)}`,\n' +
            '  );\n' +
            '}\n' +
            "console.log('--- media playlist header cua clip-720p-10s.mp4');\n" +
            'for (const dong of hls(NGUON[0]).header) console.log(dong);\n',
          expectedOutput:
            'clip-720p-10s.mp4 10s 720p hls_time=2 | bac 360p+480p+720p | 5 segment, EXTINF cuoi 2.000 | TARGETDURATION 2 | 19 object | PROGRESSIVE\n' +
            'testsrc-22s.mp4 22s 360p hls_time=6 | bac 360p | 4 segment, EXTINF cuoi 4.000 | TARGETDURATION 6 | 6 object | PROGRESSIVE\n' +
            'feed-clip-15s.mp4 15s 1080p hls_time=6 | bac 360p+480p+720p+1080p | 3 segment, EXTINF cuoi 3.000 | TARGETDURATION 6 | 17 object | PROGRESSIVE\n' +
            'bai-giang-42p.mp4 2520s 1080p hls_time=6 | bac 360p+480p+720p+1080p | 420 segment, EXTINF cuoi 6.000 | TARGETDURATION 6 | 1685 object | HLS\n' +
            'phim-90p.mp4 5400s 720p hls_time=6 | bac 360p+480p+720p | 900 segment, EXTINF cuoi 6.000 | TARGETDURATION 6 | 2704 object | HLS\n' +
            '--- media playlist header cua clip-720p-10s.mp4\n' +
            '#EXTM3U\n' +
            '#EXT-X-VERSION:6\n' +
            '#EXT-X-TARGETDURATION:2\n' +
            '#EXT-X-MEDIA-SEQUENCE:0\n' +
            '#EXT-X-PLAYLIST-TYPE:VOD\n' +
            '#EXT-X-INDEPENDENT-SEGMENTS',
          sampleSolution:
            'function bacThangCho(caoNguon) {\n' +
            '  // Không bao giờ sinh một bậc CAO HƠN nguồn: phóng to không thêm thông tin,\n' +
            '  // chỉ thêm byte. Cùng luật với withoutEnlargement của chương 1.\n' +
            '  return BAC_THANG.filter((b) => b.cao <= caoNguon);\n' +
            '}\n\n' +
            'function hls(nguon) {\n' +
            '  const bac = bacThangCho(nguon.cao);\n' +
            '  const soSegment = Math.ceil(nguon.giay / nguon.hlsTime);\n' +
            '  const du = nguon.giay - (soSegment - 1) * nguon.hlsTime;\n' +
            '  const extinfCuoi = du > 0 ? du : nguon.hlsTime;\n' +
            '  // TARGETDURATION là số NGUYÊN, làm tròn LÊN của segment dài nhất.\n' +
            '  const targetDuration = Math.ceil(Math.max(nguon.hlsTime, extinfCuoi));\n' +
            '  // Mỗi bậc: soSegment file .ts + 1 playlist; cộng 1 master playlist.\n' +
            '  const soObject = bac.length * (soSegment + 1) + 1;\n\n' +
            '  // Sáu dòng đầu của một media playlist VOD, đúng thứ tự ffmpeg 8.1.2 ghi ra.\n' +
            '  const header = [\n' +
            "    '#EXTM3U',\n" +
            "    '#EXT-X-VERSION:6',\n" +
            '    `#EXT-X-TARGETDURATION:${targetDuration}`,\n' +
            "    '#EXT-X-MEDIA-SEQUENCE:0',\n" +
            "    '#EXT-X-PLAYLIST-TYPE:VOD',\n" +
            "    '#EXT-X-INDEPENDENT-SEGMENTS',\n" +
            '  ];\n\n' +
            '  return { bac: bac.map((b) => b.ten), soSegment, extinfCuoi, targetDuration, soObject, header };\n' +
            '}\n\n' +
            'function khuyenNghi(giay) {\n' +
            "  if (giay <= 120) return 'PROGRESSIVE';\n" +
            "  if (giay >= 600) return 'HLS';\n" +
            "  return 'TUY-XET';\n" +
            '}\n',
        }),
      ],
    },
  ],
};
