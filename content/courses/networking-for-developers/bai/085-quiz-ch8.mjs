/** Chương 8 · Quiz — 10 câu tình huống, đáp án rải đều (A×3 · B×2 · C×3 · D×2), dữ liệu từ output thật của lab CDN. */
const q = (en, vi) => `${en}|||${vi}`;
const o = (pairs) => pairs.map(([en, vi]) => q(en, vi));
const ex = (en, vi) => `EN: ${en}|||VI: ${vi}`;

export default {
  title: 'Quiz — Chapter 8: CDN and caching|||Quiz — Chương 8: CDN và cache',
  slug: 'netdev-8-6-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: edge/origin/PoP, Anycast, HIT/MISS/EXPIRED, khoá cache gồm query, tên tệp có mã băm, stale-while-revalidate, bẫy Set-Cookie, proxy ghi đè Cache-Control, timeout 524/504, giới hạn thân 413, presigned URL.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Quiz</span>
<h2>Quiz — CDN and caching</h2>
<p class="lead">Ten situations from the chapter's miniature CDN. Most can be answered by reading a cache status, a header or a status code the way the lessons taught.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain edge, origin and PoP, and read HIT/MISS/EXPIRED from a header.</li>
<li>I can say why <code>?v=1</code> and <code>?v=2</code> are separate cache entries.</li>
<li>I can use hashed filenames, TTL and stale-while-revalidate correctly.</li>
<li>I know how a proxy can override my cache headers, and how to verify per hop.</li>
<li>I can route long work and big uploads around the edge (202+poll, presigned URL).</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Quiz</span>
<h2>Quiz — CDN và cache</h2>
<p class="lead">Mười tình huống từ CDN thu nhỏ của chương. Phần lớn trả lời được bằng cách đọc một trạng thái cache, một header hay một mã trạng thái theo đúng cách các bài đã dạy.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được edge, origin và PoP, và đọc HIT/MISS/EXPIRED từ một header.</li>
<li>Tôi nói được vì sao <code>?v=1</code> và <code>?v=2</code> là hai mục cache riêng.</li>
<li>Tôi dùng được tên tệp có mã băm, TTL và stale-while-revalidate cho đúng.</li>
<li>Tôi biết một proxy ghi đè header cache của tôi thế nào, và cách kiểm từng chặng.</li>
<li>Tôi đưa được việc dài và upload lớn đi vòng qua biên (202+hỏi-lại, presigned URL).</li>
</ul>
</div>`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'In the lab’s single edge cache, what does X-Cache: HIT mean?|||Trong lab chỉ có một cache ở edge, X-Cache: HIT có nghĩa gì?',
        options: [
          'The edge served a cached response|||Edge trả về phản hồi đã lưu cache',
          'The origin generated a fresh response|||Origin tạo phản hồi mới',
          'The edge skipped caching this response|||Edge bỏ qua lưu cache phản hồi này',
          'The edge stored the response for the first time|||Edge lưu phản hồi lần đầu',
        ],
        correctIndex: 0, points: 1,
        explanation: 'HIT means the edge had a cached copy and served it without touching the origin — the whole point of a CDN. A MISS is the one that reaches the origin. It is unrelated to compression or cache fullness.|||HIT nghĩa là biên có một bản cache và phục vụ nó không chạm origin — đúng mục đích của một CDN. MISS mới là cái chạm origin. Không liên quan nén hay cache đầy.',
      },
      {
        question: 'In the lab each version of /img/logo.txt?v=1 and /img/logo.txt?v=2 gives MISS, then HIT on repetition. Why?|||Trong lab, /img/logo.txt?v=1 và /img/logo.txt?v=2 đều cho MISS lần đầu rồi HIT khi gọi lại. Vì sao?',
        options: [
          'The cache expires each copy after one request|||Cache cho từng bản sao hết hạn sau một request',
          'The cache key includes the query string|||Cache key có cả query string',
          'The cache key excludes the version parameter|||Cache key bỏ qua tham số phiên bản',
          'The cache bypasses all requests containing a query|||Cache bỏ qua mọi request có query',
        ],
        correctIndex: 1, points: 1,
        explanation: 'The cache key is method + host + path + query, so ?v=1 and ?v=2 are different keys and each misses the first time. A cache-busting or tracking query fragments the cache and lowers the hit rate; the fix is hashed immutable filenames, not query edits. It is not TTL, origin health or size.|||Khoá cache là method + host + path + query, nên ?v=1 và ?v=2 là hai khoá khác nhau và mỗi cái trượt lần đầu. Một query phá-cache hay theo dõi phân mảnh cache và hạ tỷ lệ trúng; cách sửa là tên tệp bất biến có mã băm, không phải sửa query. Không phải TTL, sức khoẻ origin hay kích thước.',
      },
      {
        question: 'HTML is refreshed on each deploy. How can browsers reuse an unchanged JS bundle for a year and fetch a changed one immediately?|||HTML được cập nhật sau mỗi lần deploy. Làm sao để trình duyệt dùng lại bundle JS chưa đổi trong một năm và tải ngay bản mới khi nội dung đổi?',
        options: [
          'Keep the filename and set a short max-age on every release|||Giữ tên tệp và đặt max-age ngắn cho mỗi lần phát hành',
          'Append a fresh timestamp to every request and cache for a year|||Thêm timestamp mới vào mỗi request rồi cache một năm',
          'Use a content hash in the filename and a year-long max-age|||Dùng hash nội dung trong tên tệp và max-age một năm',
          'Keep the filename and purge the CDN after each deployment|||Giữ tên tệp và xoá cache CDN sau mỗi lần triển khai',
        ],
        correctIndex: 2, points: 1,
        explanation: 'A content hash in the filename means a changed file gets a new URL the cache has never seen, so you can cache the asset for a year with immutable and still go live instantly on deploy. A short max-age wastes revalidations; a timestamp query fragments the cache; disabling caching defeats the purpose.|||Một mã băm nội dung trong tên tệp nghĩa là một tệp đổi nhận một URL mới cache chưa từng thấy, nên bạn cache tài nguyên cả năm với immutable mà vẫn lên tức thì khi deploy. max-age ngắn phí kiểm lại; một query timestamp phân mảnh cache; tắt cache phá mục đích.',
      },
      {
        question: 'Which Cache-Control value allows a response to stay fresh for 60 seconds, then be served stale during background revalidation for up to 600 more seconds?|||Giá trị Cache-Control nào cho phép phản hồi còn mới 60 giây rồi dùng bản cũ trong lúc kiểm tra lại nền thêm tối đa 600 giây?',
        options: [
          'max-age=60, s-maxage=600, must-revalidate|||max-age=60, s-maxage=600, must-revalidate',
          'max-age=60, stale-if-error=600|||max-age=60, stale-if-error=600',
          'max-age=60, s-maxage=600, proxy-revalidate|||max-age=60, s-maxage=600, proxy-revalidate',
          'max-age=60, stale-while-revalidate=600|||max-age=60, stale-while-revalidate=600',
        ],
        correctIndex: 3, points: 1,
        explanation: 'A short max-age with a long stale-while-revalidate serves the cached copy instantly after expiry while refreshing in the background, so users always get an immediate answer and the origin is hit at most once per window. no-store and max-age=0 prevent caching; private only limits it to the browser.|||Một max-age ngắn với một stale-while-revalidate dài phục vụ bản cache tức thì sau khi hết hạn trong khi làm tươi ở nền, nên người dùng luôn nhận câu trả lời ngay và origin bị chạm nhiều nhất một lần mỗi cửa sổ. no-store và max-age=0 ngăn cache; private chỉ giới hạn ở trình duyệt.',
      },
      {
        question: 'A CDN bypasses responses with Set-Cookie. Analytics was added and every response now shows BYPASS. Which change explains this?|||CDN bỏ qua cache với phản hồi có Set-Cookie. Sau khi thêm analytics, mọi phản hồi đều hiện BYPASS. Thay đổi nào giải thích điều này?',
        options: [
          'The response now has a longer public TTL|||Phản hồi giờ có TTL public dài hơn',
          'The response now carries a new ETag on each deploy|||Phản hồi giờ có ETag mới mỗi lần deploy',
          'The response now sets a user cookie|||Phản hồi giờ đặt cookie cho từng người',
          'The response now uses a different compression format|||Phản hồi giờ dùng định dạng nén khác',
        ],
        correctIndex: 2, points: 1,
        explanation: 'A response that sets a cookie, or a route that varies on Cookie, is treated as per-user and cannot be stored in a shared cache, so every request becomes a BYPASS. One analytics/session cookie on / can disable the whole CDN. Strip cookies on static paths. It is not TTL, Anycast or relative speed.|||Một câu trả lời đặt một cookie, hay một tuyến vary theo Cookie, bị coi là theo-người-dùng và không lưu được trong cache dùng chung, nên mọi yêu cầu thành một BYPASS. Một cookie phân tích/phiên trên / có thể tắt cả CDN. Tước cookie trên các đường tĩnh. Không phải TTL, Anycast hay tốc độ tương đối.',
      },
      {
        question: 'Your app sets `Cache-Control: max-age=3600` but the browser receives `no-store`. Where do you look first?|||App của bạn đặt `Cache-Control: max-age=3600` nhưng trình duyệt nhận `no-store`. Bạn nhìn đâu trước?',
        options: [
          'The proxy’s response header rules|||Quy tắc sửa header phản hồi trên reverse proxy',
          'The browser’s local cache settings|||Cấu hình cache cục bộ của trình duyệt',
          'The application’s database cache policy|||Chính sách cache cơ sở dữ liệu của ứng dụng',
          'The DNS resolver’s TTL for the site|||TTL của site trên DNS resolver',
        ],
        correctIndex: 0, points: 1,
        explanation: 'Compare curl -I at the application and at each proxy. The first hop where the header changes identifies where to inspect the response rules. DNS does not rewrite HTTP headers.|||So sánh curl -I tại ứng dụng và từng proxy. Chặng đầu tiên làm header thay đổi là nơi cần kiểm tra quy tắc phản hồi. DNS không sửa header HTTP.',
      },
      {
        question: 'A report needs ten minutes and the CDN has a fixed response timeout. How do you avoid 524 while keeping the CDN in front of the API?|||Báo cáo cần mười phút và CDN có timeout phản hồi cố định. Làm sao tránh 524 mà vẫn giữ CDN trước API?',
        options: [
          'Return 202 and poll a background job’s status URL|||Trả 202 rồi hỏi trạng thái tác vụ nền qua URL',
          'Raise the origin timeout and keep the request open|||Tăng timeout origin và giữ request mở',
          'Retry the synchronous report with a longer client timeout|||Thử lại báo cáo đồng bộ với timeout client dài hơn',
          'Move the synchronous report to another proxied domain|||Chuyển báo cáo đồng bộ sang tên miền khác cùng proxy',
        ],
        correctIndex: 0, points: 1,
        explanation: '524 means the edge (Cloudflare) gave up waiting (125 s by default). Any single request held longer is doomed, so change the shape: return 202 with a status URL, do the work in a background worker, and let the client poll. Raising the origin timeout cannot help past the edge’s own limit; retrying or moving domains does not change the duration.|||524 nghĩa là biên (Cloudflare) bỏ cuộc chờ (mặc định 125 giây). Bất kỳ yêu cầu đơn nào giữ lâu hơn đều chết, nên đổi dáng: trả 202 với một URL trạng thái, làm việc trong một worker nền, và để client hỏi lại. Tăng timeout origin không giúp được quá giới hạn của chính biên; thử lại hay đổi tên miền không đổi thời lượng.',
      },
      {
        question: 'The CDN rejects a single 2 MB upload with 413. Its limit is fixed. How can the browser send the original file in one request to object storage?|||CDN từ chối lượt tải lên 2 MB với lỗi 413. Giới hạn này cố định. Làm sao để trình duyệt gửi nguyên tệp tới object storage trong một request?',
        options: [
          'Compress each file before sending it through the CDN|||Nén từng tệp trước khi gửi qua CDN',
          'Split the file into chunks and send them to the API|||Chia tệp thành các phần rồi gửi tới API',
          'Upload directly to storage using a presigned URL|||Tải thẳng lên kho lưu trữ bằng URL ký sẵn',
          'Raise client_max_body_size on the origin server|||Tăng client_max_body_size trên máy chủ origin',
        ],
        correctIndex: 2, points: 1,
        explanation: '413 is the edge rejecting an oversized body. Pushing big files through the edge wastes bandwidth and hits a wall; the durable answer is a presigned PUT straight to object storage, so only small JSON touches the origin. Compression/splitting are hacks; raising limits just moves the wall.|||413 là biên từ chối một thân quá lớn. Đẩy tệp lớn qua biên phí băng thông và đụng tường; câu trả lời bền là một PUT presigned thẳng tới kho đối tượng, nên chỉ JSON nhỏ chạm origin. Nén/chia là chắp vá; nâng giới hạn chỉ dời tường.',
      },
      {
        question: 'What does Anycast do for a CDN?|||Anycast làm gì cho một CDN?',
        options: [
          'It assigns a unique IP to each CDN client|||Nó cấp một IP riêng cho từng client CDN',
          'It returns a different DNS record for each PoP|||Nó trả về bản ghi DNS khác nhau cho từng PoP',
          'It forwards all requests through one central PoP|||Nó chuyển mọi request qua một PoP trung tâm',
          'It advertises one IP from multiple PoPs|||Nó quảng bá một IP từ nhiều PoP',
        ],
        correctIndex: 3, points: 1,
        explanation: 'Anycast announces the same IP from many PoPs at once; the internet’s routing delivers each user to the nearest one, which is how a CDN keeps the edge close. It is not encryption, compression, or per-user storage.|||Anycast quảng bá cùng một IP từ nhiều PoP cùng lúc; định tuyến của internet đưa mỗi người dùng tới cái gần nhất, đó là cách một CDN giữ biên ở gần. Không phải mã hoá, nén, hay lưu trữ theo-người-dùng.',
      },
      {
        question: 'On the lab, a file is MISS, then HIT, then after a 31 s wait EXPIRED. What happened on the EXPIRED request?|||Trên lab, một tệp là MISS, rồi HIT, rồi sau một chờ 31 giây là EXPIRED. Chuyện gì xảy ra ở yêu cầu EXPIRED?',
        options: [
          'The entry was evicted before the first hit|||Mục cache bị đẩy ra trước lần HIT đầu tiên',
          'The entry expired and the edge fetched it again|||Mục cache hết hạn và edge lấy lại nội dung từ origin',
          'The origin deleted the file and returned a 404|||Origin xoá tệp rồi trả về 404',
          'The edge used a new cache key for the same URL|||Edge dùng cache key mới cho cùng URL',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EXPIRED means the cached copy was past its TTL (30 s here), so the next request made the edge revalidate with the origin and store the fresh copy again. It is not corruption, deletion or a key change — just the normal end of a freshness window.|||EXPIRED nghĩa là bản cache đã quá TTL (30 giây ở đây), nên yêu cầu kế tiếp làm biên kiểm lại với origin và lưu bản tươi lần nữa. Không phải hỏng, xoá hay đổi khoá — chỉ là kết thúc bình thường của một cửa sổ độ tươi.',
      },
    ],
  },
};
