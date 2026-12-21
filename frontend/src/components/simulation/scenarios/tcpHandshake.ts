/**
 * Mạng · NWC203c — bắt tay ba bước và bốn bước chia tay.
 *
 * TCP hứa hẹn một thứ mà IP không có: dữ liệu tới nơi ĐÚNG THỨ TỰ, KHÔNG THIẾU,
 * KHÔNG TRÙNG. IP bên dưới chỉ cố gắng chuyển gói đi và có thể làm mất, làm
 * trùng, hoặc giao lộn thứ tự. Toàn bộ độ tin cậy là do TCP dựng lên.
 *
 * Nền của lời hứa đó là SỐ THỨ TỰ, và bắt tay ba bước tồn tại chính là để hai
 * bên thống nhất số thứ tự khởi đầu của nhau trước khi gửi byte dữ liệu nào.
 * Ba bước không phải nghi thức xã giao — nó là số bước TỐI THIỂU để cả hai
 * cùng biết chắc rằng bên kia đã nhận được số của mình.
 *
 * Phần đóng kết nối cần bốn bước vì TCP là song công: mỗi chiều đóng riêng.
 * Đó cũng là nguồn gốc của trạng thái TIME_WAIT — thứ khiến máy chủ bận rộn có
 * hàng chục nghìn kết nối "đã đóng" mà vẫn chiếm cổng.
 *
 * Rà soát 21/12/2026 theo RFC 9293 (TCP, 08/2022): ACK=1001 xác nhận CHÍNH
 * cái SYN (SYN chiếm một số thứ tự — §3.4), không phải "đã nhận byte 1000";
 * close() khi còn dữ liệu CHƯA GỬI vẫn là đóng thuận (§3.6), RST là chuyện
 * của dữ liệu đã nhận mà chưa đọc (§3.6.1, SHLD-3) hoặc SO_LINGER=0; TIME-WAIT
 * = 2×MSL ở bên ĐÓNG CHỦ ĐỘNG (MUST-13), 60 giây là giá trị của Linux.
 * QUIC (RFC 9000/9001) chạy trên UDP và tích hợp TLS 1.3, không "gộp TCP".
 *
 * Đợt 2 (21/12/2026, mục 43): bước RTT ghi rõ giả định (kết nối mới, không
 * mất gói, chưa tính DNS) + hai ngoại lệ (dùng lại kết nối, TCP Fast Open —
 * RFC 7413); RST khi close() còn dữ liệu chưa đọc chỉ xảy ra nếu hệ thống cài
 * kiểu đóng "half-duplex" (MAY-1, RFC 9293 §3.6.1 / RFC 1122 §4.2.2.13);
 * thêm `references`.
 */

import { Waypoints } from 'lucide-react';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

const nodes = [
  { id: 'c', label: 'Client', kind: 'client' as const, x: 200, y: 300, sublabel: { vi: 'trình duyệt', en: 'the browser' } },
  { id: 's', label: 'Server', kind: 'server' as const, x: 800, y: 300, sublabel: { vi: 'cổng 443', en: 'port 443' } },
];

const edges = [
  { id: 'e_cs', from: 'c', to: 's', curve: 60 },
  { id: 'e_sc', from: 's', to: 'c', curve: 60 },
];

type Push = (step: Partial<SimStep> & { id: string; title: I18nText; detail: I18nText; duration: number }) => void;

function collector(): { steps: SimStep[]; push: Push } {
  const steps: SimStep[] = [];
  const push: Push = (s) => {
    steps.push({ kind: 'INTERNAL', ...s } as SimStep);
  };
  return { steps, push };
}

/* ── A — MỞ KẾT NỐI ──────────────────────────────────────────── */

function buildOpen(): SimStep[] {
  const { steps, push } = collector();

  push({
    id: 'syn',
    title: { vi: 'Bước 1 — SYN: "tôi bắt đầu đếm từ 1000"', en: 'Step 1 — SYN: "I will start counting at 1000"' },
    detail: {
      vi: 'TCP đánh số từng BYTE dữ liệu; "số thứ tự" (seq) là số của byte đầu tiên trong gói. Client gửi gói có cờ SYN kèm số thứ tự khởi đầu (ISN), ở đây là 1000 cho dễ đọc. ISN thật được sinh sao cho KHÓ ĐOÁN (RFC 9293 §3.4.1, RFC 6528) chứ không luôn bằng 0 — đoán được thì kẻ ngoài đường truyền có thể chèn gói giả vào kết nối của người khác. Gói này không mang byte dữ liệu nào, nhưng bản thân cờ SYN CHIẾM một số thứ tự: số 1000.',
      en: 'TCP numbers every data BYTE; the "sequence number" (seq) is the number of the first byte in a segment. The client sends a segment with the SYN flag and its initial sequence number (ISN), 1000 here for readability. A real ISN is generated to be HARD TO GUESS (RFC 9293 §3.4.1, RFC 6528) rather than always 0 — a guessable one lets an off-path attacker inject forged segments. This segment carries no data bytes, but the SYN flag itself OCCUPIES one sequence number: 1000.',
    },
    duration: 2800,
    edge: 'e_cs',
    kind: 'POST',
    nodeStates: { c: 'active', s: 'processing' },
    packetLabel: 'SYN seq=1000',
    latencyMs: 30,
    sfx: 'swoosh',
    log: { vi: 'client: SYN, seq=1000 · trạng thái SYN_SENT', en: 'client: SYN, seq=1000 · state SYN_SENT' },
  });

  push({
    id: 'synack',
    title: { vi: 'Bước 2 — SYN-ACK: xác nhận, và nói số của mình', en: 'Step 2 — SYN-ACK: acknowledge, and state its own number' },
    detail: {
      vi: 'Một gói làm hai việc. `ack=1001` nghĩa là "tôi đã nhận mọi thứ tới số 1000 — ở đây chính là cái SYN chiếm số 1000 — và chờ số 1001 tiếp theo". Chưa có byte dữ liệu nào được nhận cả. ACK luôn trỏ tới số KẾ TIẾP mong đợi, không phải số cuối đã nhận. Đồng thời server gửi ISN của riêng nó (5000), vì hai chiều đếm độc lập. Byte dữ liệu đầu tiên client gửi sau bắt tay sẽ mang seq = 1001. (RFC 9293 §3.4: "SEG.SEQ là số thứ tự của SYN"; ví dụ §3.5 ACK 101 xác nhận SYN chiếm số 100.)',
      en: 'One packet doing two jobs. `ack=1001` means "I have everything up to number 1000 — here that is the SYN occupying 1000 — send 1001 next". No data byte has been received yet. An ACK always names the NEXT expected number, not the last one received. The server also announces its own ISN (5000), because the two directions count independently. The first data byte the client sends after the handshake will carry seq = 1001. (RFC 9293 §3.4: "SEG.SEQ is the sequence number of the SYN"; the §3.5 example has ACK 101 acknowledging a SYN that occupied 100.)',
    },
    duration: 3000,
    edge: 'e_sc',
    kind: 'ACK',
    nodeStates: { s: 'active', c: 'processing' },
    packetLabel: 'SYN-ACK seq=5000 ack=1001',
    latencyMs: 30,
    sfx: 'ping',
    log: { vi: 'server: SYN-ACK, seq=5000, ack=1001', en: 'server: SYN-ACK, seq=5000, ack=1001' },
    teachingNote: {
      vi: 'Nhấn: SYN (và FIN) chiếm một số thứ tự dù không mang dữ liệu, nên ack = ISN + 1. ACK trỏ tới số KẾ TIẾP mong đợi.',
      en: 'Stress: SYN (and FIN) occupy one sequence number though they carry no data, hence ack = ISN + 1. An ACK names the NEXT expected number.',
    },
  });

  push({
    id: 'ack',
    title: { vi: 'Bước 3 — ACK: và vì sao phải có bước thứ ba', en: 'Step 3 — ACK: and why a third step is necessary' },
    detail: {
      vi: 'Sau bước 2, client đã biết server nhận được ISN của mình. Nhưng SERVER chưa biết client có nhận được số 5000 hay không. Bước ba (`ack=5001`, xác nhận cái SYN của server) giải quyết đúng chỗ đó. Với hai bước thì luôn có một bên không chắc bên kia đã nghe thấy số của mình; bước ba còn giúp server loại một SYN cũ, lạc đường tới muộn.',
      en: 'After step 2 the client knows the server received its ISN. But the SERVER does not yet know whether the client received 5000. Step three (`ack=5001`, acknowledging the server’s SYN) settles exactly that. With two steps one side always remains unsure the other heard its number; the third step also lets the server reject an old, delayed duplicate SYN.',
    },
    duration: 3000,
    edge: 'e_cs',
    kind: 'ACK',
    nodeStates: { c: 'success', s: 'success' },
    packetLabel: 'ACK ack=5001',
    latencyMs: 30,
    sfx: 'success',
    log: { vi: 'client: ACK, ack=5001 · cả hai vào ESTABLISHED', en: 'client: ACK, ack=5001 · both ESTABLISHED' },
  });

  push({
    id: 'rtt',
    title: { vi: 'Cái giá: một vòng khứ hồi trước khi gửi được byte đầu tiên', en: 'The price: a full round trip before the first byte of data' },
    detail: {
      vi: 'RTT (round-trip time) = thời gian một gói đi rồi câu trả lời quay về. Mô hình GIẢN LƯỢC — giả định: kết nối MỚI, không mất gói, chưa tính tra DNS. Khi đó client chỉ gửi được request sau khi nhận SYN-ACK, tức mất khoảng MỘT RTT (ACK của bước 3 có thể đi chung với byte dữ liệu đầu). RTT 200ms ⇒ ~200ms trước khi request HTTP rời máy. Nếu là HTTPS, bắt tay TLS thêm khoảng 1 RTT (TLS 1.3, RFC 8446) hoặc 2 RTT (TLS 1.2 bắt tay đầy đủ; nối lại phiên thì ít hơn). Hai trường hợp KHÔNG tốn vòng bắt tay TCP này: DÙNG LẠI một kết nối đang mở (keep-alive, bể kết nối), và TCP Fast Open (RFC 7413, đặc tả thử nghiệm) — client đã có cookie từ lần nối trước thì gửi dữ liệu ngay trong gói SYN. Vì vậy máy chủ ở xa cảm giác chậm dù băng thông lớn: cái đau là ĐỘ TRỄ.',
      en: 'RTT (round-trip time) is the time for a packet to go and the reply to come back. SIMPLIFIED model — assumptions: a NEW connection, no loss, DNS lookup not counted. Then the client can send its request only after the SYN-ACK arrives — about ONE RTT (the step-3 ACK may travel with the first data byte). A 200ms RTT ⇒ ~200ms before the HTTP request leaves. For HTTPS the TLS handshake adds about 1 RTT (TLS 1.3, RFC 8446) or 2 RTT (a full TLS 1.2 handshake; less when resuming a session). Two cases skip this TCP handshake round trip: REUSING an open connection (keep-alive, connection pools), and TCP Fast Open (RFC 7413, an experimental spec) — a client holding a cookie from an earlier connection sends data inside the SYN itself. That is why distant servers feel slow despite big bandwidth: the pain is LATENCY.',
    },
    duration: 3000,
    at: 'c',
    nodeStates: { c: 'waiting' },
    sfx: 'blip',
    log: { vi: 'kết nối mới: TCP ~1 RTT + TLS ~1–2 RTT trước HTTP (mô hình) · dùng lại kết nối: 0', en: 'new connection: TCP ~1 RTT + TLS ~1–2 RTT before HTTP (model) · reused connection: 0' },
  });

  push({
    id: 'reuse',
    title: { vi: 'Nên mọi thứ hiện đại đều xoay quanh việc tránh bắt tay', en: 'So everything modern is about avoiding the handshake' },
    detail: {
      vi: 'HTTP keep-alive / bể kết nối giữ kết nối để nhiều request dùng chung một lần bắt tay. TLS 1.3 rút bắt tay TLS còn khoảng một vòng; khi nối lại với khoá đã chia sẻ trước, `0-RTT` cho gửi dữ liệu sớm — nhưng dữ liệu 0-RTT có thể bị PHÁT LẠI nên chỉ dùng cho request an toàn khi lặp (RFC 8446 §8). TCP Fast Open (RFC 7413) cho dữ liệu đi trong SYN ở những lần nối sau — nhưng gói SYN mang dữ liệu có thể bị NHÂN ĐÔI nên ứng dụng phải chịu được việc nhận lặp (RFC 7413 §2.1), và một số thiết bị giữa đường chặn nó, nên trên web ít được bật. QUIC (HTTP/3) KHÔNG dùng TCP: nó chạy trên UDP và tích hợp bắt tay TLS 1.3 vào bắt tay của chính nó (RFC 9000, RFC 9001). Tất cả cùng nhắm vào số vòng khứ hồi trước khi byte đầu tiên đi được.',
      en: 'HTTP keep-alive / connection pools let many requests share one handshake. TLS 1.3 cuts the TLS handshake to about one round trip; when resuming with a pre-shared key, `0-RTT` lets data go early — but 0-RTT data can be REPLAYED, so use it only for requests that are safe to repeat (RFC 8446 §8). TCP Fast Open (RFC 7413) lets data ride in the SYN on later connections — but a SYN carrying data can be DUPLICATED, so the application must tolerate receiving it twice (RFC 7413 §2.1), and some middleboxes block it, so it is rarely enabled on the web. QUIC (HTTP/3) does NOT use TCP: it runs over UDP and integrates the TLS 1.3 handshake into its own (RFC 9000, RFC 9001). All of them target the round trips before the first byte moves.',
    },
    duration: 3100,
    at: 's',
    nodeStates: { s: 'active' },
    sfx: 'lock',
    log: { vi: 'keep-alive · TLS 1.3 · 0-RTT (cẩn thận phát lại) · TFO (SYN có thể lặp) · QUIC trên UDP', en: 'keep-alive · TLS 1.3 · 0-RTT (replay risk) · TFO (SYN may repeat) · QUIC over UDP' },
  });

  return steps;
}

/* ── B — ĐÓNG KẾT NỐI ────────────────────────────────────────── */

function buildClose(): SimStep[] {
  const { steps, push } = collector();

  push({
    id: 'fin1',
    title: { vi: 'Client gửi FIN — "tôi hết chuyện để nói"', en: 'The client sends FIN — "I have nothing more to say"' },
    detail: {
      vi: 'FIN nghĩa là "tôi không còn dữ liệu để GỬI" (RFC 9293 §3.6), chứ không phải kết nối đã đóng: client vẫn NHẬN được. TCP song công, hai chiều độc lập, nên mỗi chiều đóng riêng. Nhánh này vẽ trường hợp ĐÓNG THUẬN, client đóng trước, thành bốn gói. Thực tế có thể ít hơn (server gộp ACK với FIN của nó thành một gói), có thể hai bên đóng ĐỒNG THỜI, hoặc kết nối bị huỷ bằng RST.',
      en: 'FIN means "I have no more data to SEND" (RFC 9293 §3.6), not that the connection is closed: the client can still RECEIVE. TCP is full duplex, so each direction closes separately. This branch draws an ORDERLY close initiated by the client, as four segments. In practice it can be fewer (the server folds its ACK into its own FIN), both sides may close SIMULTANEOUSLY, or the connection may be aborted with an RST.',
    },
    duration: 2900,
    edge: 'e_cs',
    kind: 'DELETE',
    nodeStates: { c: 'waiting', s: 'processing' },
    packetLabel: 'FIN',
    sfx: 'swoosh',
    log: { vi: 'client: FIN · chiều client→server đóng', en: 'client: FIN · client→server direction closed' },
  });

  push({
    id: 'ack1',
    title: { vi: 'Server xác nhận — nhưng chưa đóng chiều của mình', en: 'The server acknowledges — but does not yet close its own direction' },
    detail: {
      vi: 'Server ACK ngay, rồi vẫn tiếp tục gửi nốt dữ liệu còn dở. Đây gọi là trạng thái đóng một nửa, và nó có ích thật: client báo "hết yêu cầu rồi", server cứ thong thả gửi nốt phần trả lời rồi mới đóng.',
      en: 'The server ACKs immediately, then keeps sending whatever data it still has. This is the half-closed state, and it is genuinely useful: the client says "no more requests", and the server finishes streaming its response at its own pace before closing.',
    },
    duration: 2900,
    edge: 'e_sc',
    kind: 'ACK',
    nodeStates: { s: 'active' },
    packetLabel: 'ACK',
    sfx: 'ping',
    log: { vi: 'server: ACK · vẫn còn gửi được dữ liệu', en: 'server: ACK · still able to send data' },
  });

  push({
    id: 'fin2',
    title: { vi: 'Xong việc, server mới gửi FIN của nó', en: 'Only when done does the server send its own FIN' },
    detail: {
      vi: 'Gửi hết dữ liệu rồi server mới đóng chiều còn lại. Gọi `close()` khi bộ đệm GỬI còn dữ liệu vẫn là đóng thuận: TCP giao nốt dữ liệu đã gửi rồi mới xếp FIN (RFC 9293 §3.6). RST — đóng kiểu huỷ ngang (abortive), bỏ luôn trạng thái kết nối — chỉ xuất hiện trong những điều kiện cụ thể: (1) hệ thống cài kiểu đóng “half-duplex” (được phép chứ không bắt buộc — RFC 9293 §3.6.1 MAY-1, RFC 1122 §4.2.2.13) VÀ ứng dụng `close()` khi dữ liệu ĐÃ NHẬN còn chưa đọc, hoặc có dữ liệu mới tới sau `close()` ⇒ khi đó NÊN gửi RST để báo dữ liệu bị mất (SHLD-3); Linux làm theo cách này; (2) bật SO_LINGER với thời gian chờ 0; (3) ứng dụng gọi ABORT. Bên kia khi đó gặp "connection reset by peer". Chi tiết tuỳ hệ điều hành.',
      en: 'Having sent everything, the server closes the remaining direction. Calling `close()` with data still in the SEND buffer is still an orderly close: TCP delivers what was sent, then queues the FIN (RFC 9293 §3.6). An RST — an abortive close that discards the connection state — appears only under specific conditions: (1) the host implements a “half-duplex” close (permitted, not required — RFC 9293 §3.6.1 MAY-1, RFC 1122 §4.2.2.13) AND the application calls `close()` while RECEIVED data is still unread, or new data arrives after `close()` ⇒ it SHOULD then send an RST to signal lost data (SHLD-3); Linux behaves this way; (2) SO_LINGER is enabled with a zero timeout; (3) the application issues ABORT. The peer then sees "connection reset by peer". Details vary by OS.',
    },
    duration: 3000,
    edge: 'e_sc',
    kind: 'DELETE',
    nodeStates: { s: 'waiting' },
    packetLabel: 'FIN',
    sfx: 'swoosh',
    log: { vi: 'server: FIN · đóng nốt chiều còn lại', en: 'server: FIN · closing the other direction' },
  });

  push({
    id: 'timewait',
    title: { vi: 'ACK cuối, rồi bên đóng CHỦ ĐỘNG nằm TIME_WAIT', en: 'A final ACK, then the ACTIVE closer sits in TIME_WAIT' },
    detail: {
      vi: 'Kết nối đã xong về mặt logic, nhưng bên đóng chủ động (ở đây là client) giữ bộ bốn (IP nguồn, cổng nguồn, IP đích, cổng đích) thêm 2×MSL. RFC 9293 đặt MSL = 2 phút (§3.4.2), TIME-WAIT = 2×MSL = 4 phút (§3.6.1, MUST-13); Linux dùng cố định 60 giây — con số "60s" là của Linux, không phải chuẩn chung. Hai lý do: nếu ACK cuối bị mất, server gửi lại FIN và phải còn ai trả lời; và gói lạc của kết nối cũ không lọt vào một kết nối mới cùng bộ bốn.',
      en: 'The connection is logically finished, but the active closer (the client here) keeps the four-tuple (source IP, source port, destination IP, destination port) for 2×MSL. RFC 9293 sets MSL = 2 minutes (§3.4.2), TIME-WAIT = 2×MSL = 4 minutes (§3.6.1, MUST-13); Linux uses a fixed 60 seconds — "60s" is Linux’s value, not the standard’s. Two reasons: if the last ACK is lost the server retransmits its FIN and someone must answer; and stray segments of the old connection cannot slip into a new one with the same four-tuple.',
    },
    duration: 3100,
    edge: 'e_cs',
    kind: 'ACK',
    nodeStates: { c: 'waiting', s: 'success' },
    packetLabel: 'ACK cuối',
    sfx: 'blip',
    log: { vi: 'client: TIME_WAIT 2×MSL (Linux: 60s) · giữ bộ 4 địa chỉ/cổng', en: 'client: TIME_WAIT 2×MSL (Linux: 60s) · four-tuple reserved' },
  });

  push({
    id: 'exhaust',
    title: { vi: 'Và đây là lý do máy chủ bận hết cổng dù CPU rảnh', en: 'And this is why a busy server runs out of ports with a free CPU' },
    detail: {
      vi: 'TIME_WAIT nằm ở bên ĐÓNG CHỦ ĐỘNG (bên nhận FIN trước thì không; hai bên đóng đồng thời thì cả hai có thể vào). Một máy mở rất nhiều kết nối NGẮN ra ngoài tới CÙNG một đích (cùng IP + cổng) và tự đóng trước — gọi API, gọi CSDL không có bể kết nối — có thể tích luỹ hàng chục nghìn TIME_WAIT và cạn dải cổng tạm cho đích đó, dù CPU và RAM còn thừa. Triệu chứng trên Linux: `connect: cannot assign requested address`. Hướng chữa chính là DÙNG LẠI kết nối (bể kết nối, keep-alive); các lựa chọn khác như mở rộng dải cổng, thêm IP nguồn hay `tcp_tw_reuse` tuỳ hệ điều hành và cần hiểu rõ trước khi đổi.',
      en: 'TIME_WAIT sits on the ACTIVE closer (the side that receives the first FIN does not; a simultaneous close can put both there). A host opening very many SHORT outbound connections to the SAME destination (same IP + port) and closing them first — API calls, database calls without a pool — can pile up tens of thousands of TIME_WAITs and exhaust the ephemeral ports for that destination while CPU and RAM sit idle. The Linux symptom: `connect: cannot assign requested address`. The main fix is to REUSE connections (pools, keep-alive); other options such as a wider port range, extra source IPs or `tcp_tw_reuse` are OS-specific and need understanding before you change them.',
    },
    duration: 3200,
    at: 'c',
    kind: 'ERROR',
    nodeStates: { c: 'error' },
    sfx: 'error',
    log: { vi: 'ví dụ: 28.000 TIME_WAIT tới cùng một đích · cannot assign requested address', en: 'example: 28,000 TIME_WAIT to one destination · cannot assign requested address' },
    teachingNote: {
      vi: 'Nhấn: ưu tiên dùng lại kết nối (pool, keep-alive) trước khi nghĩ tới chỉnh tham số kernel.',
      en: 'Stress: reuse connections (pool, keep-alive) before reaching for kernel parameters.',
    },
  });

  return steps;
}

export const tcpHandshakeScenario: Scenario = {
  id: 'tcp-handshake',
  name: { vi: 'TCP — bắt tay ba bước và bốn bước chia tay', en: 'TCP — the three-way handshake and four-way close' },
  tagline: {
    vi: 'Ba bước là số TỐI THIỂU để cả hai bên cùng chắc rằng bên kia đã nghe thấy số thứ tự của mình. Đóng thuận thường thấy bốn gói, vì TCP song công — mỗi chiều đóng riêng (có thể gộp còn ba).',
    en: 'Three steps is the MINIMUM for both sides to be certain the other received their sequence number. An orderly close usually shows four segments, because TCP is full duplex — each direction closes on its own (it can fold into three).',
  },
  icon: Waypoints,
  accent: '#38bdf8',
  group: 'network',
  keywords: ['tcp', 'syn', 'ack', 'fin', 'rst', 'handshake', 'bat tay', 'bắt tay', 'bat tay ba buoc', 'bắt tay ba bước', 'dong ket noi', 'đóng kết nối', 'time_wait', 'rtt', 'rfc 9293', 'quic', 'tcp fast open', 'tfo', 'tls', '0-rtt', 'keep-alive'],
  // Mượn MÀU của luồng HTTP; tên phải nói đúng chuyện TCP (không có HTTP ở đây).
  flowLabels: {
    POST: { vi: 'SYN — mở kết nối', en: 'SYN — open' },
    ACK: { vi: 'ACK — xác nhận', en: 'ACK — acknowledge' },
    DELETE: { vi: 'FIN — đóng một chiều', en: 'FIN — close one direction' },
    ERROR: { vi: 'Sự cố: cạn cổng', en: 'Problem: port exhaustion' },
    INTERNAL: { vi: 'Ghi chú / trạng thái', en: 'Note / state' },
  },
  lesson: {
    course: 'computer-networking',
    subject: 'NWC203c',
    code: '6.1',
    slug: 'nwc203c-6-1-tcp',
    title: { vi: 'Bắt tay TCP & điều khiển luồng', en: 'TCP handshake & flow control' },
  },
  references: [
    {
      title: 'RFC 9293 — Transmission Control Protocol (TCP), 08/2022',
      url: 'https://www.rfc-editor.org/rfc/rfc9293.html',
      kind: 'official',
      note: {
        vi: '§3.4 số thứ tự (SYN/FIN chiếm một số), §3.4.1 chọn ISN, §3.4.2 MSL = 2 phút, §3.5 bắt tay ba bước, §3.6 đóng kết nối (hình 12 đóng thuận, hình 13 đóng đồng thời), §3.6.1 half-duplex close (MAY-1, SHLD-3) và TIME-WAIT (MUST-13).',
        en: '§3.4 sequence numbers (SYN/FIN occupy one), §3.4.1 ISN selection, §3.4.2 MSL = 2 minutes, §3.5 three-way handshake, §3.6 closing (figure 12 normal close, figure 13 simultaneous close), §3.6.1 half-duplex close (MAY-1, SHLD-3) and TIME-WAIT (MUST-13).',
      },
    },
    {
      title: 'RFC 1122 — Requirements for Internet Hosts: Communication Layers, 10/1989',
      url: 'https://www.rfc-editor.org/rfc/rfc1122.html#section-4.2.2.13',
      kind: 'official',
      note: {
        vi: '§4.2.2.13 Closing a Connection — half-duplex close là tuỳ chọn, RST báo mất dữ liệu, TIME-WAIT 2×MSL.',
        en: '§4.2.2.13 Closing a Connection — half-duplex close is optional, RST signals lost data, TIME-WAIT 2×MSL.',
      },
    },
    {
      title: 'RFC 7413 — TCP Fast Open (Experimental), 12/2014',
      url: 'https://www.rfc-editor.org/rfc/rfc7413.html',
      kind: 'official',
      note: {
        vi: 'Dữ liệu trong SYN nhờ cookie; §2.1 SYN mang dữ liệu có thể bị nhân đôi; §7.1 ảnh hưởng của middlebox/NAT.',
        en: 'Data in the SYN via a cookie; §2.1 a data-carrying SYN may be duplicated; §7.1 middlebox/NAT impact.',
      },
    },
    {
      title: 'RFC 8446 — TLS 1.3, 08/2018',
      url: 'https://www.rfc-editor.org/rfc/rfc8446.html#section-8',
      kind: 'official',
      note: {
        vi: '§2 bắt tay 1-RTT, §2.3 0-RTT; §8 nguy cơ phát lại của dữ liệu 0-RTT.',
        en: '§2 the 1-RTT handshake, §2.3 0-RTT; §8 replay risk of 0-RTT data.',
      },
    },
    {
      title: 'RFC 9000 — QUIC: A UDP-Based Multiplexed and Secure Transport, 05/2021',
      url: 'https://www.rfc-editor.org/rfc/rfc9000.html',
      kind: 'official',
      note: {
        vi: 'QUIC chạy trên UDP; bắt tay kết hợp TLS 1.3 (chi tiết ở RFC 9001).',
        en: 'QUIC runs over UDP; its handshake combines TLS 1.3 (details in RFC 9001).',
      },
    },
    {
      title: 'Linux man-pages — tcp(7)',
      url: 'https://man7.org/linux/man-pages/man7/tcp.7.html',
      kind: 'official',
      note: {
        vi: 'Hành vi riêng của Linux: tcp_fastopen, tcp_tw_reuse, SO_LINGER/close — tham số tuỳ phiên bản kernel.',
        en: 'Linux-specific behaviour: tcp_fastopen, tcp_tw_reuse, SO_LINGER/close — parameters vary by kernel version.',
      },
    },
    {
      title: 'High Performance Browser Networking (I. Grigorik, O’Reilly) — ch. 2 Building Blocks of TCP',
      url: 'https://hpbn.co/building-blocks-of-tcp/',
      kind: 'learn',
      note: {
        vi: 'Bản đọc tự do: bắt tay ba bước, chi phí RTT, TCP Fast Open — có hình minh hoạ, dễ đọc cho người mới.',
        en: 'Free online edition: three-way handshake, RTT cost, TCP Fast Open — illustrated and beginner-friendly.',
      },
    },
  ],
  nodes,
  edges,
  options: [
    {
      id: 'view',
      label: { vi: 'Giai đoạn', en: 'Phase' },
      defaultValue: 'open',
      choices: [
        {
          value: 'open',
          label: 'Mở kết nối',
          fullLabel: 'SYN · SYN-ACK · ACK',
          color: '#34d399',
          hint: { vi: 'vì sao phải đúng ba bước', en: 'why exactly three steps' },
        },
        {
          value: 'close',
          label: 'Đóng kết nối',
          fullLabel: 'FIN · ACK · FIN · ACK và TIME_WAIT',
          color: '#f59e0b',
          hint: { vi: 'đóng thuận, TIME_WAIT, cạn cổng', en: 'orderly close, TIME_WAIT, port exhaustion' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] => (opts.view === 'close' ? buildClose() : buildOpen()),
};
