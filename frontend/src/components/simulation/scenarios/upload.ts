/**
 * Kịch bản 8 — Tải file lên bằng presigned URL (Cloudflare R2 / S3).
 *
 * Kịch bản này dựng lại đúng hai lỗ hổng THẬT đã được vá trong dự án ngày
 * 28/07/2026: URL ký không ràng buộc Content-Type, và ảnh "bom giải nén".
 * Cả hai đều thuộc loại nguy hiểm nhất — code chạy đúng, test xanh, không
 * có exception nào, mà hệ thống vẫn thủng.
 */

import { CloudUpload } from 'lucide-react';
import type { Scenario, SimStep } from '../types';

const nodes = [
  { id: 'client', label: 'Browser', kind: 'client' as const, x: 100, y: 300, sublabel: { vi: 'Chọn ảnh đại diện', en: 'Picks an avatar' } },
  { id: 'api', label: 'API', kind: 'server' as const, x: 360, y: 300, sublabel: { vi: 'Ký URL · không nhận byte', en: 'Signs URLs · handles no bytes' } },
  { id: 'r2', label: 'Cloudflare R2', kind: 'storage' as const, x: 660, y: 130, sublabel: { vi: 'Object storage', en: 'Object storage' } },
  { id: 'worker', label: 'Image Worker', kind: 'worker' as const, x: 900, y: 300, sublabel: { vi: 'sharp · kiểm + resize', en: 'sharp · verify + resize' } },
  { id: 'db', label: 'PostgreSQL', kind: 'db' as const, x: 660, y: 480, sublabel: { vi: 'media · users', en: 'media · users' } },
];

const edges = [
  { id: 'e_client_api', from: 'client', to: 'api' },
  { id: 'e_client_r2', from: 'client', to: 'r2', curve: -150, label: { vi: 'PUT thẳng, không qua API', en: 'PUT direct, bypasses the API' } },
  { id: 'e_api_r2', from: 'api', to: 'r2' },
  { id: 'e_api_db', from: 'api', to: 'db' },
  { id: 'e_r2_worker', from: 'r2', to: 'worker' },
  { id: 'e_worker_db', from: 'worker', to: 'db' },
];

export const uploadScenario: Scenario = {
  id: 'upload',
  name: { vi: 'Tải file lên bằng presigned URL', en: 'Presigned URL file upload' },
  tagline: {
    vi: 'Vì sao file KHÔNG nên đi qua API của bạn — và hai lỗ hổng thật đã vá trong dự án này: Content-Type không được ký, và ảnh bom giải nén.',
    en: 'Why files should never pass through your API — plus two real vulnerabilities patched in this project: an unsigned Content-Type, and a decompression-bomb image.',
  },
  keywords: ['upload', 'tai file', 'presigned url', 'r2', 's3', 'content-type', 'magic bytes', 'xss', 'image bomb', 'sharp', 'owasp'],
  icon: CloudUpload,
  accent: '#f59e0b',
  lesson: {
    course: 'nodejs',
    code: '10.1',
    slug: 'nodejs-10-1-nhan-file-multipart',
    title: { vi: 'Nhận file: multipart, base64, và cái giá phải trả', en: 'Receiving files: multipart, base64 and the cost' },
  },
  // Mượn màu luồng HTTP; đặt tên đúng nghĩa (bản cũ hiện "DELETE" trên gói PUT
  // độc hại và "Error 4xx / 5xx" trên sự cố không phải mã HTTP — rà soát 21/12).
  flowLabels: {
    POST: { vi: 'Request tới API', en: 'Request to the API' },
    PUT: { vi: 'PUT thẳng lên R2', en: 'Direct PUT to R2' },
    DELETE: { vi: 'PUT độc hại (đánh tráo)', en: 'Malicious PUT (spoofed)' },
    TOKEN: { vi: 'URL ký sẵn', en: 'Presigned URL' },
    EVENT: { vi: 'Việc nền', en: 'Background job' },
    ERROR: { vi: 'Sự cố bảo mật / tài nguyên', en: 'Security / resource incident' },
    RESPONSE: { vi: 'Kết quả / cách vá', en: 'Result / fix' },
    INTERNAL: { vi: 'Kiểm tra trong API / worker', en: 'Checks inside API / worker' },
  },
  references: [
    {
      title: 'OWASP — File Upload Cheat Sheet',
      url: 'https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html',
      kind: 'learn',
      note: { vi: 'Nhiều lớp: danh sách trắng, chữ ký file, giới hạn, lưu riêng, nosniff', en: 'Layers: allow-lists, file signatures, limits, separate storage, nosniff' },
    },
    {
      title: 'sharp 0.35 — Constructor: limitInputPixels',
      url: 'https://sharp.pixelplumbing.com/api-constructor/',
      kind: 'official',
      note: { vi: 'Mặc định 268.402.689 px (0x3FFF²); tin vào kích thước khai trong metadata', en: 'Default 268,402,689 px (0x3FFF²); trusts the dimensions in the metadata' },
    },
    {
      title: 'Cloudflare R2 — Limits',
      url: 'https://developers.cloudflare.com/r2/platform/limits/',
      kind: 'official',
      note: { vi: 'Tải đơn tối đa 5 GiB; multipart tới 4,995 TiB', en: 'Single upload up to 5 GiB; multipart up to 4.995 TiB' },
    },
    {
      title: 'Cloudflare R2 — Presigned URLs',
      url: 'https://developers.cloudflare.com/r2/api/s3/presigned-urls/',
      kind: 'official',
      note: { vi: 'Ký ContentType để giới hạn kiểu file được PUT', en: 'Sign ContentType to restrict the uploaded type' },
    },
    {
      title: 'MDN — Set-Cookie (Domain, HttpOnly)',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie',
      kind: 'learn',
    },
    {
      title: 'MDN — Same-origin policy',
      url: 'https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy',
      kind: 'learn',
      note: { vi: 'localStorage tách theo origin', en: 'localStorage is per origin' },
    },
    {
      title: 'MDN — X-Content-Type-Options',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Content-Type-Options',
      kind: 'learn',
    },
    {
      title: 'MDN — Content-Disposition',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Disposition',
      kind: 'learn',
    },
    {
      title: 'Node.js Learn — Don’t Block the Event Loop (or the Worker Pool)',
      url: 'https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop',
      kind: 'official',
      note: { vi: 'Ít luồng phục vụ nhiều client; việc dài trên một luồng mới gây chặn', en: 'Few threads serve many clients; only long work on a thread blocks' },
    },
    {
      title: 'Node.js Learn — Backpressuring in Streams',
      url: 'https://nodejs.org/en/learn/modules/backpressuring-in-streams',
      kind: 'official',
      note: { vi: 'Streaming thay vì đệm cả file', en: 'Streaming instead of buffering whole files' },
    },
  ],
  nodes,
  edges,
  options: [
    {
      id: 'flow',
      label: { vi: 'Kiến trúc', en: 'Architecture' },
      defaultValue: 'presign',
      choices: [
        { value: 'presign', label: 'Presigned URL', color: '#34d399', hint: { vi: 'Byte đi thẳng tới R2', en: 'Bytes go straight to R2' } },
        { value: 'proxy', label: 'Đẩy qua API', color: '#f43f5e', hint: { vi: 'API gánh toàn bộ băng thông', en: 'The API carries every byte' } },
      ],
    },
    {
      id: 'threat',
      label: { vi: 'Tình huống', en: 'Case' },
      defaultValue: 'none',
      choices: [
        { value: 'none', label: 'Bình thường', color: '#34d399', hint: { vi: 'Tình huống chỉ mô phỏng ở nhánh Presigned URL; nhánh Đẩy qua API luôn chạy luồng bình thường', en: 'Cases are simulated only in the Presigned URL branch; the Through-the-API branch always runs the normal flow' } },
        { value: 'mime', label: 'Đánh tráo Content-Type', color: '#f43f5e', hint: { vi: 'Lỗ hổng thật, đã vá 28/07 — chỉ nhánh Presigned URL', en: 'Real vulnerability, patched 2026-07-28 — Presigned URL branch only' } },
        { value: 'bomb', label: 'Ảnh bom giải nén', color: '#fb923c', hint: { vi: 'PNG 758 KB khai 256 MP — chỉ nhánh Presigned URL', en: '758 KB PNG declaring 256 MP — Presigned URL branch only' } },
      ],
    },
  ],

  build({ flow = 'presign', threat = 'none' }) {
    const steps: SimStep[] = [];

    /* ── Nhánh đẩy file qua API (cách sai ở quy mô lớn) ────────── */
    if (flow === 'proxy') {
      steps.push({
        id: 'proxy-post',
        edge: 'e_client_api',
        kind: 'POST',
        duration: 2400,
        latencyMs: 8400,
        packetLabel: 'multipart 24 MB',
        title: { vi: 'Đẩy 24 MB qua API', en: 'Push 24 MB through the API' },
        detail: {
          vi: 'Toàn bộ file chảy qua tiến trình Node. Hãy nhân lên: 50 người cùng tải ảnh 24 MB là 1,2 GB TỔNG DỮ LIỆU phải đi qua máy chủ — đó là lưu lượng mạng, không tự suy ra 1,2 GB RAM. RAM chỉ phình theo cỡ đó nếu code ĐỆM CẢ FILE vào bộ nhớ (vd. multer memoryStorage, đọc hết body rồi mới xử lý); STREAMING (đọc từng khúc, ghi tiếp sang đích, tôn trọng backpressure) chỉ giữ vài khúc nhỏ mỗi kết nối. Còn “8 GB” là dung lượng RAM của VPS, không phải băng thông. Về luồng: I/O mạng của Node là bất đồng bộ — một luồng chính vẫn phục vụ được nhiều kết nối đang tải lên cùng lúc, nên KHÔNG phải “nhận byte của một file thì mọi request khác xếp hàng”. Thứ thật sự chặn là callback chạy lâu trên luồng chính (parse/biến đổi đồng bộ cả file lớn, tính băm đồng bộ…); ngoài ra băng thông, CPU và bộ nhớ của máy có thể nghẽn khi nhiều file lớn cùng đổ về. (Lưu ý: lựa chọn “Tình huống” chỉ áp cho nhánh Presigned URL; nhánh này luôn chạy luồng bình thường — dù rủi ro đánh tráo kiểu file và ảnh bom vẫn tồn tại khi file đi qua API.)',
          en: 'The entire file flows through the Node process. Multiply it: fifty concurrent 24 MB uploads is 1.2 GB of TOTAL DATA crossing the server — that is network traffic, it does not by itself mean 1.2 GB of RAM. RAM grows that much only if the code BUFFERS WHOLE FILES in memory (e.g. multer memoryStorage, reading the full body before processing); STREAMING (read a chunk, forward it, respect backpressure) keeps just a few small chunks per connection. And “8 GB” is the VPS’s RAM capacity, not its bandwidth. On threads: Node’s network I/O is asynchronous — one main thread can serve many concurrent uploads, so it is NOT true that “while receiving one file every other request queues”. What really blocks is a long-running callback on the main thread (synchronously parsing/transforming a large file, synchronous hashing…); beyond that, bandwidth, CPU and memory can saturate when many big files arrive together. (Note: the “Case” option applies only to the Presigned URL branch; this branch always runs the normal flow — although type-spoofing and image-bomb risks still exist when files pass through the API.)',
        },
        nodeStates: { client: 'active', api: 'processing' },
        sfx: 'swoosh',
        teachingNote: {
          vi: 'Hỏi lớp: "API của bạn có nên là đường ống dẫn nước không?" — thường nó nên là bộ điều phối, không phải bộ vận chuyển. Rồi hỏi tiếp: khi nào đẩy qua API vẫn hợp lý? (file nhỏ, cần kiểm/biến đổi trước khi lưu, kho không hỗ trợ URL ký sẵn.)',
          en: 'Ask: "should your API be a water pipe?" — usually it should be a coordinator, not a courier. Then ask: when does proxying still make sense? (small files, content that must be checked/transformed before storing, storage without presigned URLs.)',
        },
      });
      steps.push({
        id: 'proxy-forward',
        edge: 'e_api_r2',
        kind: 'POST',
        duration: 1600,
        latencyMs: 5200,
        packetLabel: 'chuyển tiếp 24 MB',
        title: { vi: 'API lại chuyển tiếp 24 MB sang R2', en: 'The API forwards the same 24 MB to R2' },
        detail: {
          vi: 'Cùng một khối dữ liệu đi qua HAI chặng mạng: trình duyệt → API (băng thông vào của VPS) và API → R2 (băng thông ra của VPS), và đi qua tiến trình của bạn. Thời gian KHÔNG nhất thiết gấp đôi: nếu API stream (chuyển tiếp từng khúc trong lúc còn đang nhận), hai chặng chạy chồng lên nhau và tổng thời gian gần bằng chặng chậm hơn; nếu API đợi nhận xong cả file mới gửi đi thì mới cộng dồn — như con số minh hoạ ở đây (8,4 s + 5,2 s). Chi phí băng thông tuỳ nhà cung cấp VPS tính chiều vào/ra thế nào. Presigned URL bỏ hẳn chặng đi qua API này.',
          en: 'The same payload crosses TWO network hops: browser → API (the VPS’s ingress) and API → R2 (the VPS’s egress), and passes through your process. Time is NOT necessarily doubled: if the API streams (forwarding chunks while still receiving), the hops overlap and the total is close to the slower hop; only if the API waits for the whole file before sending does it add up — as in the illustrative numbers here (8.4 s + 5.2 s). Bandwidth cost depends on how your VPS provider bills ingress/egress. A presigned URL removes this hop through the API entirely.',
        },
        nodeStates: { r2: 'processing' },
        sfx: 'swoosh',
      });
      steps.push({
        id: 'proxy-done',
        edge: 'e_client_api',
        reverse: true,
        kind: 'RESPONSE',
        duration: 1200,
        status: 201,
        packetLabel: '201 Created',
        title: { vi: 'Xong — nhưng đã tốn gấp đôi', en: 'Done — at twice the cost' },
        detail: {
          vi: 'Đây là đánh đổi, không phải luật cứng. Đẩy qua API hợp khi file nhỏ (ngưỡng ~1 MB chỉ là ví dụ — tuỳ băng thông, số người dùng, giới hạn body của proxy/nginx) hoặc khi bạn muốn kiểm/biến đổi nội dung TRƯỚC khi lưu, và nó đơn giản hơn về xác thực. Đổi lại API gánh băng thông và tài nguyên. Presigned URL nhẹ cho API nhưng KHÔNG miễn kiểm tra: vẫn cần ràng buộc chữ ký, giới hạn dung lượng, kiểm nội dung sau khi tải và cách ly trước khi công khai — xem nhánh kia.',
          en: 'This is a trade-off, not a hard rule. Proxying fits small files (the ~1 MB threshold is only an example — it depends on bandwidth, user count, proxy/nginx body limits) or when you want to check/transform content BEFORE storing it, and it keeps auth simpler. The price is that the API carries the bandwidth and resources. Presigned URLs are light on the API but do NOT exempt you from checks: you still need signature constraints, size limits, post-upload content checks and quarantine before publishing — see the other branch.',
        },
        nodeStates: { api: 'success', client: 'success' },
        sfx: 'success',
      });
      return steps;
    }

    /* ── Xin URL ký sẵn ───────────────────────────────────────── */
    steps.push({
      id: 'ask',
      edge: 'e_client_api',
      kind: 'POST',
      duration: 1200,
      latencyMs: 42,
      packetLabel: 'POST /uploads/presign',
      title: { vi: 'Xin một URL ký sẵn', en: 'Ask for a presigned URL' },
      detail: {
        vi: 'Client chưa gửi byte nào của file — nó chỉ KHAI BÁO ý định: tên file, kiểu MIME, kích thước. Đây là lúc server quyết định CÓ CHO TẢI hay không và ràng buộc những gì có thể đưa vào chữ ký (đường dẫn đối tượng, Content-Type, thời hạn). Sau khi ký, server không chặn được từng byte đang đi tới R2 — nhưng VẪN quyết định được ở GIAI ĐOẠN SAU: kiểm đối tượng đã tải (bước HEAD, kiểm nội dung) và chỉ công khai khi đạt. Hai chốt khác nhau: trước khi ký = có được tải không; sau khi tải = có được dùng/công khai không.',
        en: 'The client has sent no file bytes yet — it only DECLARES intent: file name, MIME type, size. This is when the server decides WHETHER to allow the upload and binds what it can into the signature (object key, Content-Type, expiry). After signing, the server cannot stop individual bytes on their way to R2 — but it STILL decides LATER: inspect the uploaded object (HEAD, content checks) and publish only if it passes. Two different gates: before signing = may it be uploaded; after upload = may it be used/published.',
      },
      payload: { filename: 'avatar.png', contentType: 'image/png', sizeBytes: 2_411_302 },
      nodeStates: { client: 'active', api: 'processing' },
      sfx: 'swoosh',
    });

    steps.push({
      id: 'validate',
      at: 'api',
      kind: 'INTERNAL',
      duration: 1400,
      latencyMs: 3,
      title: { vi: 'Kiểm trước khi ký — chốt chặn quan trọng nhất', en: 'Validate before signing — the checkpoint that matters most' },
      detail: {
        vi: 'Bốn việc phải làm: (1) người dùng đã đăng nhập và có quyền tải lên; (2) MIME khai báo nằm trong danh sách TRẮNG; (3) kích thước khai báo dưới trần; (4) TỰ SINH tên đối tượng, không dùng tên client gửi (có thể là “../../index.html”). URL chỉ sống 5 phút. LƯU Ý: MIME và kích thước ở đây là LỜI KHAI của client, chưa chứng minh gì về nội dung — chúng chỉ có tác dụng khi được RÀNG BUỘC vào chữ ký (Content-Type) hoặc được KIỂM LẠI sau khi tải (HEAD, đọc nội dung).',
        en: 'Four musts: (1) the user is signed in and allowed to upload; (2) the declared MIME is on an ALLOW-list; (3) the declared size is under the cap; (4) GENERATE the object key yourself, never use the client’s name (it could be “../../index.html”). The URL lives five minutes. NOTE: MIME and size here are the client’s CLAIMS and prove nothing about the content — they only matter when BOUND into the signature (Content-Type) or RE-CHECKED after upload (HEAD, reading the content).',
      },
      payload: {
        key: 'avatars/2026/07/u1-9f2c1a7e.png',
        allowedMime: ['image/png', 'image/jpeg', 'image/webp'],
        maxBytes: 10_485_760,
        expiresIn: 300,
      },
      nodeStates: { api: 'success' },
      sfx: 'lock',
    });

    steps.push({
      id: 'sign',
      edge: 'e_client_api',
      reverse: true,
      kind: 'TOKEN',
      duration: 1200,
      status: 200,
      packetLabel: 'URL ký sẵn',
      title: {
        vi: threat === 'mime' ? 'Trả URL — nhưng chữ ký THIẾU Content-Type' : 'Trả URL đã ký, có ràng buộc Content-Type',
        en: threat === 'mime' ? 'Return the URL — but the signature OMITS Content-Type' : 'Return the signed URL, with Content-Type bound in',
      },
      detail: {
        vi:
          threat === 'mime'
            ? 'Đây chính là lỗ hổng thật của dự án. Chữ ký chỉ bao gồm đường dẫn và hạn dùng, KHÔNG bao gồm Content-Type. Nghĩa là URL này cho phép tải lên bất cứ thứ gì, không riêng ảnh PNG. Server đã kiểm MIME rất cẩn thận ở bước trước — nhưng kiểm xong rồi không ký vào thì kết quả kiểm chẳng ràng buộc được ai.'
            : 'Chữ ký bao gồm cả Content-Type. Đây là chi tiết một dòng nhưng quyết định: nó biến kết quả kiểm ở bước trước thành một điều kiện mà R2 sẽ tự cưỡng chế. Ký cái gì thì cái đó mới được bảo vệ — kiểm mà không ký bằng thừa.',
        en:
          threat === 'mime'
            ? 'This is the project\'s real vulnerability. The signature covers the path and the expiry but NOT the Content-Type. Meaning this URL accepts anything at all, not just a PNG. The server validated the MIME type very carefully one step ago — but a check that is not folded into the signature binds nobody.'
            : 'The signature covers Content-Type as well. It is a one-line detail that decides everything: it turns the previous step\'s check into a condition R2 itself will enforce. Only what you sign is protected — validating without signing is theatre.',
      },
      headers:
        threat === 'mime'
          ? { 'X-Signed-Headers': 'host' }
          : { 'X-Signed-Headers': 'host;content-type', 'X-Amz-Expires': '300' },
      nodeStates: { client: 'success', api: threat === 'mime' ? 'error' : 'success' },
      sfx: threat === 'mime' ? 'buzz' : 'ping',
      teachingNote:
        threat === 'mime'
          ? {
              vi: 'Điểm dừng đắt nhất kịch bản: "đã kiểm rồi mà vẫn thủng". Nguyên nhân là kết quả kiểm không được đưa vào chữ ký, nên không ai bị ràng buộc bởi nó.',
              en: 'The scenario\'s most valuable pause: "we validated and were still breached." The check never entered the signature, so nothing was bound by it.',
            }
          : undefined,
    });

    /* ── Tải thẳng lên R2 ─────────────────────────────────────── */
    steps.push({
      id: 'put',
      edge: 'e_client_r2',
      kind: threat === 'mime' ? 'DELETE' : 'PUT',
      duration: 1700,
      latencyMs: 1900,
      packetLabel:
        threat === 'mime' ? 'PUT text/html 😈' : threat === 'bomb' ? 'PUT 758 KB (16000×16000)' : 'PUT image/png 2,4 MB',
      title: {
        vi: threat === 'mime' ? 'Kẻ tấn công đổi Content-Type thành text/html' : 'Byte đi THẲNG tới R2 — không chạm API',
        en: threat === 'mime' ? 'The attacker switches Content-Type to text/html' : 'Bytes go STRAIGHT to R2 — the API is untouched',
      },
      detail: {
        vi:
          threat === 'mime'
            ? 'URL ký sẵn vẫn còn hạn, nhưng người tải lên thay Content-Type thành text/html và gửi một trang HTML chứa mã JavaScript. Vì chữ ký không phủ header này nên R2 không có gì để từ chối — nó lưu đúng như được yêu cầu.'
            : 'Hãy nhìn đường cong này: nó nối thẳng trình duyệt tới R2, không đi qua API. Đó là toàn bộ giá trị của presigned URL — API của bạn không nhìn thấy một byte nào của file, không tốn RAM, không tốn băng thông, và có thể phục vụ hàng nghìn lượt tải lên cùng lúc mà vẫn nhàn.',
        en:
          threat === 'mime'
            ? 'The presigned URL is still valid, but the uploader swaps Content-Type to text/html and sends an HTML page containing JavaScript. Because the signature does not cover that header, R2 has nothing to refuse on — it stores exactly what it was asked to.'
            : 'Follow that curve: it connects the browser directly to R2, bypassing the API. That is the whole point of a presigned URL — your API never sees a byte of the file, spends no RAM, no bandwidth, and can sit idle through thousands of concurrent uploads.',
      },
      headers: threat === 'mime' ? { 'Content-Type': 'text/html' } : { 'Content-Type': 'image/png' },
      nodeStates: { r2: threat === 'mime' ? 'error' : 'processing', api: 'idle' },
      sfx: threat === 'mime' ? 'error' : 'swoosh',
    });

    if (threat === 'mime') {
      steps.push({
        id: 'stored-xss',
        at: 'r2',
        kind: 'ERROR',
        duration: 1600,
        title: { vi: 'Trang HTML nằm trên tên miền CDN của bạn', en: 'An HTML page now lives on your CDN domain' },
        detail: {
          vi: 'Nếu file được phục vụ từ media.cuongthai.com với Content-Type text/html (và không có Content-Disposition: attachment), trình duyệt sẽ HIỂN THỊ và THỰC THI script trong đó, dưới origin https://media.cuongthai.com. Script đó đọc được gì tuỳ PHẠM VI: localStorage/sessionStorage tách theo origin nên nó chỉ thấy kho của chính media.cuongthai.com (thường trống), KHÔNG thấy kho của ứng dụng chính; cookie thì nó đọc được những cookie KHÔNG HttpOnly có phạm vi tới host này — cookie đặt `Domain=cuongthai.com` dùng chung cho mọi tên miền con là rủi ro lớn nhất; cookie HttpOnly thì script không đọc được (nhưng vì cùng “site”, trình duyệt vẫn gửi kèm chúng theo một số request tới tên miền chị em — đủ để thử tấn công kiểu CSRF). Thêm nữa: trang lừa đảo nằm trên tên miền thật của bạn rất dễ đánh lừa người dùng. Đây là stored XSS trên tên miền media — nó không cần một dòng code lỗi nào ở backend.',
          en: 'If the file is served from media.cuongthai.com with Content-Type text/html (and no Content-Disposition: attachment), the browser will RENDER it and EXECUTE its script under the origin https://media.cuongthai.com. What that script can read depends on SCOPE: localStorage/sessionStorage are per origin, so it only sees media.cuongthai.com’s own storage (usually empty), NOT the main app’s; for cookies, it can read non-HttpOnly cookies scoped to this host — a cookie set with `Domain=cuongthai.com`, shared by every subdomain, is the biggest risk; HttpOnly cookies cannot be read by script (but being “same-site”, the browser still attaches them to some requests to sibling domains — enough to attempt CSRF-style attacks). On top of that, a phishing page on your real domain fools users easily. That is stored XSS on the media domain — it required no buggy backend code at all.',
        },
        payload: { url: 'https://media.cuongthai.com/avatars/2026/07/u1-9f2c1a7e.png', servedAs: 'text/html', risk: 'stored XSS' },
        nodeStates: { r2: 'error' },
        sfx: 'error',
      });
      steps.push({
        id: 'fix-mime',
        edge: 'e_api_r2',
        kind: 'RESPONSE',
        duration: 1600,
        title: { vi: 'Cách vá: ký cả Content-Type', en: 'The fix: sign the Content-Type too' },
        detail: {
          vi: 'Đưa content-type vào danh sách header được ký. Từ đó, PUT với header Content-Type khác giá trị đã ký sẽ bị R2 từ chối (403, chữ ký không khớp) — riêng ĐIỀU KIỆN NÀY do R2 cưỡng chế. Nhưng chữ ký chỉ ràng buộc HEADER người tải gửi, KHÔNG xác thực byte bên trong: kẻ tấn công vẫn có thể gửi HTML/script với header “image/png”. Vì vậy vẫn giữ các lớp khác: kiểm nội dung sau khi tải (giải mã + mã hoá lại ảnh), để ở vùng CÁCH LY tới khi duyệt, phục vụ với Content-Type do server quyết định + `X-Content-Type-Options: nosniff`, đặt Content-Disposition: attachment cho file không phải ảnh, và phục vụ file người dùng từ một tên miền RIÊNG (khác site) không dùng chung cookie với ứng dụng chính.',
          en: 'Add content-type to the signed-headers list. From then on, a PUT whose Content-Type header differs from the signed value is refused by R2 (403, signature mismatch) — THIS condition is enforced by R2 itself. But the signature binds only the HEADER the uploader sends; it does NOT validate the bytes inside: an attacker can still send HTML/script with an “image/png” header. So keep the other layers: check the content after upload (decode + re-encode images), hold it in QUARANTINE until approved, serve it with a server-chosen Content-Type + `X-Content-Type-Options: nosniff`, set Content-Disposition: attachment for non-image files, and serve user files from a SEPARATE domain (a different site) that shares no cookies with the main app.',
        },
        payload: { signedHeaders: 'host;content-type', onMismatch: '403 SignatureDoesNotMatch' },
        nodeStates: { r2: 'success', api: 'success' },
        sfx: 'lock',
      });
      return steps;
    }

    steps.push({
      id: 'notify',
      edge: 'e_client_api',
      kind: 'POST',
      duration: 1200,
      latencyMs: 38,
      packetLabel: 'POST /uploads/complete',
      title: { vi: 'Client báo "đã tải xong"', en: 'Client reports "upload finished"' },
      detail: {
        vi: 'Vì API không tham gia truyền file, nó cần được báo. Và KHÔNG tin lời báo này: server tự gọi HEAD lên R2 để xác nhận đối tượng có thật, đúng kích thước (PUT ký sẵn không tự giới hạn dung lượng nếu không ký cả độ dài — tuỳ nhà cung cấp hỗ trợ), đúng Content-Type đã ký. Nhưng HEAD chỉ cho biết METADATA; Content-Type vẫn là giá trị client gửi lúc PUT, không chứng minh nội dung bên trong.',
        en: 'Since the API is not in the transfer path, it must be told. And do NOT trust the message: the server issues a HEAD to R2 to confirm the object exists, has the right size (a presigned PUT does not cap size unless the length is signed too — provider-dependent), and carries the signed Content-Type. But HEAD only reports METADATA; Content-Type is still what the client sent with the PUT and proves nothing about the bytes inside.',
      },
      payload: { key: 'avatars/2026/07/u1-9f2c1a7e.png' },
      nodeStates: { api: 'processing', client: 'idle' },
      sfx: 'blip',
    });

    steps.push({
      id: 'enqueue',
      edge: 'e_r2_worker',
      kind: 'EVENT',
      duration: 1300,
      packetLabel: 'job: xử lý ảnh',
      title: { vi: 'Đẩy việc xử lý sang worker', en: 'Hand processing off to a worker' },
      detail: {
        vi: 'Người dùng đã có thể đi tiếp. API (sau khi HEAD xác nhận) đẩy việc vào hàng đợi — hoặc dùng thông báo sự kiện của R2 — và worker đọc ảnh gốc từ R2; hình vẽ mũi tên đi từ R2 vì đó là nơi worker lấy byte. Việc nặng (kiểm ảnh, tạo kích cỡ, chuyển webp) chạy nền — mô hình của kịch bản Microservices. Ảnh gốc nằm ở vùng CÁCH LY (khoá riêng, không công khai) cho tới khi worker duyệt xong; nếu không đạt thì xoá hoặc giữ lại để điều tra, không bao giờ công khai.',
        en: 'The user can move on. The API (after the HEAD check) enqueues a job — or R2 event notifications do — and the worker reads the original from R2; the arrow starts at R2 because that is where the worker gets the bytes. Heavy work (checking, resizing, webp) runs in the background — the Microservices pattern. The original stays in QUARANTINE (a private key, not public) until the worker approves it; if it fails it is deleted or kept for investigation, never published.',
      },
      nodeStates: { worker: 'processing' },
      sfx: 'swoosh',
    });

    if (threat === 'bomb') {
      steps.push({
        id: 'bomb',
        at: 'worker',
        kind: 'ERROR',
        duration: 1800,
        latencyMs: 12000,
        title: { vi: 'Ảnh 758 KB khai 256 triệu điểm ảnh', en: 'A 758 KB image declaring 256 million pixels' },
        detail: {
          vi: 'Một PNG một màu nén cực tốt: file 758 KB nhưng header khai 16.000 × 16.000 = 256 triệu điểm ảnh. Nó lọt qua mọi kiểm tra dung lượng/MIME/magic bytes (trần 10 MB ở bước 2). Và nó lọt cả giới hạn MẶC ĐỊNH của sharp: `limitInputPixels` mặc định 268.402.689 px (0x3FFF²) — lớn hơn 256 triệu. Nếu giải mã toàn bộ thành RGBA 8-bit thì cần cỡ 16000 × 16000 × 4 byte ≈ 1 GB; thực tế libvips (lõi của sharp) xử lý theo luồng nên một lần đo trên máy chủ của dự án này (sharp 0.35, số tuỳ máy): mỗi file ~99 MB RSS và ~208 ms CPU, 8 file cùng lúc (5,9 MB trên đường truyền) đẩy RSS lên thêm 445 MB — trong khi 8 ảnh chụp thật 6,85 MB (gấp 9 lần dung lượng) chỉ tốn 17 MB. Bộ nhớ thật tuỳ định dạng, decoder, thao tác (thao tác cần cả ảnh như xoay tốn hơn nhiều) và mức song song. Không có giới hạn đồng thời, một đợt ảnh như vậy có thể làm worker chạm trần bộ nhớ container và bị hệ điều hành giết (exit 137) — một KHẢ NĂNG, không phải kết cục chắc chắn.',
          en: 'A single-colour PNG compresses absurdly well: the file is 758 KB but its header declares 16,000 × 16,000 = 256 million pixels. It passes every size/MIME/magic-byte check (the 10 MB cap from step 2). It also passes sharp’s DEFAULT limit: `limitInputPixels` defaults to 268,402,689 px (0x3FFF²) — more than 256 million. Fully decoded to 8-bit RGBA it would need about 16000 × 16000 × 4 bytes ≈ 1 GB; in practice libvips (sharp’s engine) streams, and one measurement on this project’s server (sharp 0.35, numbers vary by machine) found ~99 MB RSS and ~208 ms CPU per file, with 8 at once (5.9 MB on the wire) adding 445 MB of RSS — while 8 real 6.85 MB photos (nine times the bytes) cost 17 MB. Real memory depends on format, decoder, operation (whole-image operations such as rotation cost far more) and concurrency. Without a concurrency limit, a burst of such images can push a worker into its container memory limit and get it killed by the OS (exit 137) — a POSSIBILITY, not a certain outcome.',
        },
        payload: { fileBytes: 758_000, declaredPixels: 256_000_000, sharpDefaultLimit: 268_402_689, fullRgbaBytes: 1_024_000_000, measuredRssPerFile: '~99 MB', measured8Concurrent: '+445 MB RSS' },
        nodeStates: { worker: 'error' },
        sfx: 'error',
        log: { vi: 'worker RSS +445 MB khi 8 ảnh bom giải mã cùng lúc (số đo trong dự án)', en: 'worker RSS +445 MB with 8 bomb images decoding at once (project measurement)' },
        teachingNote: {
          vi: 'Bài học chung: giới hạn theo BYTE là chưa đủ, phải giới hạn cả thứ SẼ NỞ RA (số điểm ảnh, số kênh) VÀ tài nguyên dùng để giải mã (số việc chạy đồng thời, bộ nhớ). Cùng nguyên lý với zip bomb và XML billion-laughs.',
          en: 'The general lesson: limiting BYTES is not enough — also limit what they EXPAND INTO (pixels, channels) AND the resources spent decoding (concurrent jobs, memory). Same principle as zip bombs and the XML billion-laughs attack.',
        },
      });
      steps.push({
        id: 'fix-bomb',
        edge: 'e_worker_db',
        kind: 'RESPONSE',
        duration: 1500,
        title: { vi: 'Cách vá: chặn theo SỐ ĐIỂM ẢNH, không theo dung lượng', en: 'The fix: cap PIXELS, not bytes' },
        detail: {
          vi: 'Theo tài liệu sharp 0.35: `limitInputPixels` — “không xử lý ảnh đầu vào có số điểm ảnh (width × height) vượt giới hạn này”, và nó GIẢ ĐỊNH kích thước khai trong metadata là đáng tin. Dự án đặt 100 triệu (~10000 × 10000, trên mọi máy ảnh điện thoại/DSLR phổ thông) thay cho mặc định 268 triệu. Phép so được làm khi đọc header, TRƯỚC khi giải mã dữ liệu điểm ảnh — nhưng không phải “trước khi cấp phát một byte nào”: bộ đệm chứa file đầu vào đã nằm trong RAM rồi. Kèm theo: đọc metadata trước để kiểm width/height và trả lỗi rõ ràng (“quá nhiều điểm ảnh” khác “không phải ảnh”); GIỚI HẠN SỐ ẢNH GIẢI MÃ ĐỒNG THỜI (dự án dùng 4); đặt trần bộ nhớ cho container worker; ghi trạng thái REJECTED vào CSDL và đưa file hỏng vào DLQ với số lần thử hữu hạn thay vì thử lại vô tận.',
          en: 'Per the sharp 0.35 docs: `limitInputPixels` — “do not process input images where the number of pixels (width × height) exceeds this limit”, and it ASSUMES the dimensions in the metadata can be trusted. The project sets 100 million (~10000 × 10000, above every mainstream phone/DSLR) instead of the 268 million default. The comparison happens when the header is read, BEFORE pixel data is decoded — but not “before allocating a single byte”: the input file buffer is already in RAM. Alongside it: read metadata first to check width/height and return a clear error (“too many pixels” differs from “not an image”); LIMIT HOW MANY IMAGES DECODE AT ONCE (the project uses 4); cap the worker container’s memory; record REJECTED in the database and route poisoned files to a DLQ with a bounded number of attempts instead of retrying forever.',
        },
        payload: { limitInputPixels: 100_000_000, sharpDefault: 268_402_689, onExceed: 'reject before decoding pixels', maxConcurrentDecodes: 4, containerMemLimit: '512m (ví dụ / example)', status: 'REJECTED' },
        nodeStates: { worker: 'success', db: 'success' },
        sfx: 'lock',
      });
      return steps;
    }

    steps.push({
      id: 'process',
      at: 'worker',
      kind: 'INTERNAL',
      duration: 1500,
      latencyMs: 3100,
      title: { vi: 'Kiểm thật rồi mới tạo các kích cỡ', en: 'Verify for real, then generate the sizes' },
      detail: {
        vi: 'Ở đây worker kiểm NỘI DUNG: đọc “số phép thuật” (magic bytes) vài byte đầu để biết có đúng PNG/JPEG/WebP không — đuôi .png và Content-Type đều do người tải tự khai. Nhưng magic bytes MỘT MÌNH không đủ an toàn: kẻ tấn công có thể ghép file đa định dạng (polyglot) có đầu PNG hợp lệ. Theo OWASP File Upload Cheat Sheet nên xếp nhiều lớp: danh sách trắng đuôi + kiểu, kiểm chữ ký file, GIẢI MÃ và MÃ HOÁ LẠI ảnh (sharp re-encode bỏ metadata và phần thừa), giới hạn kích thước/điểm ảnh, quét mã độc nếu cần, lưu ngoài web root/tên miền riêng, và phục vụ với Content-Type đã xác định + `X-Content-Type-Options: nosniff`.',
        en: 'Here the worker checks the CONTENT: reads the magic bytes at the start to confirm PNG/JPEG/WebP — the .png extension and Content-Type are self-declared. But magic bytes ALONE are not enough: an attacker can craft a polyglot file with a valid PNG header. The OWASP File Upload Cheat Sheet recommends layers: allow-listed extension + type, file-signature check, DECODE and RE-ENCODE the image (sharp re-encoding drops metadata and trailing junk), size/pixel limits, malware scanning where needed, storage outside the web root / on a separate domain, and serving with a fixed Content-Type + `X-Content-Type-Options: nosniff`.',
      },
      payload: { magic: '89 50 4E 47', format: 'png', width: 1024, height: 1024, variants: ['128w', '256w', '512w', '1024w'] },
      nodeStates: { worker: 'success' },
      sfx: 'ping',
    });

    steps.push({
      id: 'record',
      edge: 'e_worker_db',
      kind: 'POST',
      duration: 1200,
      latencyMs: 11,
      packetLabel: 'INSERT media',
      title: { vi: 'Ghi bản ghi và công khai ảnh', en: 'Record the row and publish the image' },
      detail: {
        vi: 'CSDL chỉ lưu KHOÁ đối tượng, không lưu URL đầy đủ. Đổi tên miền CDN sau này chỉ là đổi một biến môi trường, thay vì phải chạy UPDATE trên hàng triệu dòng.',
        en: 'The database stores the object KEY, never a full URL. Changing CDN domain later becomes an environment-variable edit instead of an UPDATE across millions of rows.',
      },
      payload: { id: 9921, key: 'avatars/2026/07/u1-9f2c1a7e.png', width: 1024, height: 1024, status: 'READY' },
      nodeStates: { db: 'success' },
      sfx: 'click',
    });

    steps.push({
      id: 'done',
      edge: 'e_api_db',
      reverse: true,
      kind: 'RESPONSE',
      duration: 1200,
      status: 200,
      packetLabel: 'ảnh sẵn sàng',
      title: { vi: 'Hoàn tất — API chưa từng chạm vào file', en: 'Done — the API never touched the file' },
      detail: {
        vi: 'Nhìn lại: API chỉ ký một URL và ghi một dòng dữ liệu; 2,4 MB đi thẳng từ trình duyệt tới R2. Nhờ vậy TẢI LÊN API gần như không đổi dù file 5 MB hay 5 GB. Nhưng không phải “mọi thứ giữ nguyên”: thời gian tải của người dùng, băng thông, chi phí lưu trữ và thời gian worker xử lý vẫn tăng theo kích thước; và PUT đơn có trần của nhà cung cấp (R2/S3 cỡ 5 GiB) — file lớn hơn phải dùng multipart upload.',
        en: 'Step back: the API signed one URL and wrote one row; the 2.4 MB went browser-to-R2 directly. So the LOAD ON THE API stays roughly constant whether the file is 5 MB or 5 GB. But not “everything stays the same”: the user’s upload time, bandwidth, storage cost and worker processing time still grow with size; and a single PUT has a provider cap (R2/S3 around 5 GiB) — larger files need multipart upload.',
      },
      nodeStates: { api: 'success', client: 'success' },
      sfx: 'success',
    });

    return steps;
  },
};
