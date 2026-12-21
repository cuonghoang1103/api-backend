/**
 * Kịch bản 6 — Microservices và hàng đợi tin nhắn.
 *
 * Ý tưởng trung tâm cần truyền đạt: hàng đợi không làm việc nặng biến mất,
 * nó chỉ DỜI việc nặng ra khỏi thời gian chờ của người dùng. Người xem thấy
 * gói tin 202 quay về client trong khi các worker vẫn đang cặm cụi chạy —
 * hình ảnh đó giải thích "bất đồng bộ" tốt hơn bất kỳ định nghĩa nào.
 *
 * Rà soát 21/12/2026: nhánh retry/DLQ và tăng tải TÁCH theo broker (Kafka
 * không có ack/requeue từng tin như RabbitMQ — retry/DLQ là mẫu ứng dụng);
 * bước báo lỗi và báo xong vẽ đúng đường: worker phát sự kiện VÀO broker,
 * broker định tuyến tới Email Worker và tới dịch vụ realtime (gộp trong API
 * Gateway), client nhận qua WebSocket hoặc hỏi lại pollUrl.
 */

import { Boxes } from 'lucide-react';
import type { Scenario, SimStep } from '../types';

const nodes = [
  { id: 'client', label: 'Client', kind: 'client' as const, x: 95, y: 300, sublabel: { vi: 'Tải ảnh lên', en: 'Uploads an image' } },
  { id: 'gw', label: 'API Gateway', kind: 'gateway' as const, x: 315, y: 300, sublabel: { vi: 'Xác thực · định tuyến · realtime', en: 'Auth · routing · realtime' } },
  { id: 'broker', label: 'Message Broker', kind: 'queue' as const, x: 560, y: 300, sublabel: { vi: 'Hàng đợi / nhật ký bền', en: 'Durable queue / log' } },
  { id: 'w1', label: 'Image Worker', kind: 'worker' as const, x: 820, y: 130, sublabel: { vi: 'sharp · tạo ảnh nhỏ', en: 'sharp · thumbnails' } },
  { id: 'w2', label: 'Email Worker', kind: 'worker' as const, x: 820, y: 310, sublabel: { vi: 'Gửi thư thông báo', en: 'Notification mail' } },
  { id: 'dlq', label: 'Dead Letter', kind: 'queue' as const, x: 820, y: 480, sublabel: { vi: 'Việc hỏng chờ xử lý', en: 'Failed jobs awaiting action' } },
];

const edges = [
  { id: 'e_client_gw', from: 'client', to: 'gw' },
  { id: 'e_gw_broker', from: 'gw', to: 'broker' },
  { id: 'e_broker_w1', from: 'broker', to: 'w1' },
  { id: 'e_broker_w2', from: 'broker', to: 'w2' },
  { id: 'e_broker_dlq', from: 'broker', to: 'dlq' },
];

export const microservicesScenario: Scenario = {
  id: 'microservices',
  name: { vi: 'Microservices & Hàng đợi', en: 'Microservices & Message Queue' },
  tagline: {
    vi: 'Vì sao trả 202 ngay lại tốt hơn bắt người dùng chờ 8 giây — kèm retry, DLQ và tính bất biến khi lặp.',
    en: 'Why answering 202 immediately beats making the user wait eight seconds — with retries, DLQ and idempotency.',
  },
  keywords: ['microservices', 'queue', 'hang doi', 'rabbitmq', 'kafka', 'broker', 'worker', 'dlq', 'dlx', 'retry', 'backoff', 'idempotent', 'ack', 'offset', 'consumer group', 'partition', 'lag', 'outbox', '202'],
  flowLabels: {
    POST: { vi: 'Gửi request · đẩy / giao việc', en: 'Request · publish / deliver job' },
    PUT: { vi: 'Việc dồn / đưa lại để thử lại', en: 'Jobs pile up / re-sent for retry' },
    DELETE: { vi: 'Chuyển vào DLQ', en: 'Move to DLQ' },
    RESPONSE: { vi: '202 Accepted / kết quả', en: '202 Accepted / result' },
    EVENT: { vi: 'Sự kiện', en: 'Event' },
    ACK: { vi: 'Ack / commit offset', en: 'Ack / commit offset' },
    ERROR: { vi: 'Worker thất bại', en: 'Worker failure' },
    INTERNAL: { vi: 'Xử lý trong broker / worker', en: 'Work inside broker / worker' },
  },
  icon: Boxes,
  accent: '#fb923c',
  lesson: {
    course: 'nodejs',
    code: '18.4',
    slug: 'nodejs-18-4-monolith-hay-tach',
    title: { vi: 'Khối nguyên hay tách dịch vụ: quyết định bằng số', en: 'Monolith or services: deciding with numbers' },
  },
  references: [
    {
      title: 'RFC 9110 — HTTP Semantics, §15.3.3 202 Accepted',
      url: 'https://www.rfc-editor.org/rfc/rfc9110.html#name-202-accepted',
      kind: 'official',
      note: { vi: '“Đã nhận để xử lý, chưa xong” — cố ý không cam kết sẽ thành công', en: '“Accepted for processing, not completed” — intentionally noncommittal' },
    },
    {
      title: 'RabbitMQ 4.4 — Consumer Acknowledgements and Publisher Confirms',
      url: 'https://www.rabbitmq.com/docs/confirms#automatic-requeueing',
      kind: 'official',
      note: { vi: 'Tin chưa ack tự requeue khi channel/kết nối đóng; confirm ≠ consumer ack', en: 'Unacked deliveries requeue when the channel/connection closes; confirms ≠ consumer acks' },
    },
    {
      title: 'RabbitMQ 4.4 — Consumers: Delivery Acknowledgement Timeout',
      url: 'https://www.rabbitmq.com/docs/consumers#acknowledgement-timeout',
      kind: 'official',
      note: { vi: 'Từ 4.3 chỉ quorum queue; mặc định 30 phút', en: 'Quorum queues only since 4.3; default 30 minutes' },
    },
    {
      title: 'RabbitMQ 4.4 — Dead Letter Exchanges',
      url: 'https://www.rabbitmq.com/docs/dlx',
      kind: 'official',
      note: { vi: '4 điều kiện dead-letter; dead-lettering cũng có thể thất bại', en: 'The four dead-letter triggers; dead-lettering itself can fail' },
    },
    {
      title: 'RabbitMQ 4.4 — Quorum Queues: delayed retry, poison message handling',
      url: 'https://www.rabbitmq.com/docs/quorum-queues#delayed-retry',
      kind: 'official',
      note: { vi: 'Delayed retry (từ 4.3, lùi tuyến tính); delivery-limit mặc định 20', en: 'Delayed retry (since 4.3, linear back-off); delivery-limit defaults to 20' },
    },
    {
      title: 'RabbitMQ 4.4 — Queues: Durability',
      url: 'https://www.rabbitmq.com/docs/queues#durability',
      kind: 'official',
    },
    {
      title: 'RabbitMQ 4.4 — Publishers: Unroutable Message Handling',
      url: 'https://www.rabbitmq.com/docs/publishers#unroutable',
      kind: 'official',
    },
    {
      title: 'RabbitMQ 4.4 — Consumer Prefetch',
      url: 'https://www.rabbitmq.com/docs/consumer-prefetch',
      kind: 'official',
    },
    {
      title: 'RabbitMQ 4.4 — Memory and Disk Alarms',
      url: 'https://www.rabbitmq.com/docs/alarms',
      kind: 'official',
      note: { vi: 'Broker chặn publisher khi chạm ngưỡng — hàng đợi không vô hạn', en: 'The broker blocks publishers at the threshold — queues are not infinite' },
    },
    {
      title: 'RabbitMQ 4.4 — Streams',
      url: 'https://www.rabbitmq.com/docs/streams',
      kind: 'official',
      note: { vi: 'Log đọc lại được tới khi hết hạn lưu giữ', en: 'A log that can be re-read until retention expires' },
    },
    {
      title: 'Apache Kafka 4.4 — KafkaConsumer (offsets, consumer groups)',
      url: 'https://kafka.apache.org/44/javadoc/org/apache/kafka/clients/consumer/KafkaConsumer.html',
      kind: 'official',
      note: { vi: 'Position vs committed position; mỗi partition giao cho đúng một consumer trong nhóm', en: 'Position vs committed position; each partition goes to exactly one consumer in the group' },
    },
    {
      title: 'Apache Kafka 4.4 — Consumer Configs: max.poll.records',
      url: 'https://kafka.apache.org/44/configuration/consumer-configs/#consumerconfigs_max.poll.records',
      kind: 'official',
    },
    {
      title: 'Apache Kafka 4.4 — Introduction (retention)',
      url: 'https://kafka.apache.org/44/getting-started/introduction/',
      kind: 'official',
    },
    {
      title: 'Apache Kafka 4.4 — Design: consumer position, share groups',
      url: 'https://kafka.apache.org/44/design/design/',
      kind: 'official',
    },
    {
      title: 'Apache Kafka 4.4 — Kafka Connect: errors.deadletterqueue.topic.name',
      url: 'https://kafka.apache.org/44/configuration/kafka-connect-configs/#sinkconnectorconfigs_errors.deadletterqueue.topic.name',
      kind: 'official',
      note: { vi: 'DLQ có sẵn chỉ cho sink connector; consumer tự viết phải tự làm', en: 'Built-in DLQ only for sink connectors; hand-written consumers must build their own' },
    },
    {
      title: 'microservices.io — Pattern: Transactional outbox',
      url: 'https://microservices.io/patterns/data/transactional-outbox.html',
      kind: 'learn',
    },
    {
      title: 'AWS Architecture Blog — Exponential Backoff And Jitter',
      url: 'https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/',
      kind: 'learn',
    },
  ],
  nodes,
  edges,
  options: [
    {
      id: 'broker',
      label: { vi: 'Message broker', en: 'Message broker' },
      defaultValue: 'rabbitmq',
      choices: [
        { value: 'rabbitmq', label: 'RabbitMQ', color: '#fb923c', hint: { vi: 'Hàng đợi · ack từng việc', en: 'Queue · per-job ack' } },
        { value: 'kafka', label: 'Kafka', color: '#a855f7', hint: { vi: 'Nhật ký · giữ lại theo retention, đọc lại được', en: 'Log · kept for the retention window, replayable' } },
      ],
    },
    {
      id: 'outcome',
      label: { vi: 'Diễn biến worker', en: 'Worker outcome' },
      defaultValue: 'ok',
      choices: [
        { value: 'ok', label: 'Xử lý thành công', color: '#4ade80' },
        { value: 'retry', label: 'Lỗi → thử lại → DLQ', color: '#f43f5e', hint: { vi: 'Cơ chế khác nhau theo broker đã chọn', en: 'The mechanism differs per broker' } },
        { value: 'burst', label: 'Tăng tải đột biến', color: '#f59e0b', hint: { vi: 'Hàng đợi làm bộ giảm chấn', en: 'The queue as a shock absorber' } },
      ],
    },
  ],

  build({ broker = 'rabbitmq', outcome = 'ok' }) {
    const isKafka = broker === 'kafka';
    const steps: SimStep[] = [];

    steps.push({
      id: 'upload',
      edge: 'e_client_gw',
      kind: 'POST',
      duration: 1200,
      latencyMs: 180,
      packetLabel: 'POST /uploads (4,2 MB)',
      title: { vi: 'Người dùng tải ảnh lên', en: 'User uploads an image' },
      detail: {
        vi: 'Ảnh gốc 4,2 MB được lưu vào R2 (kho đối tượng — không vẽ trên sơ đồ cho gọn) rồi thôi. Cách làm ĐỒNG BỘ sẽ là: tạo 4 kích thước ảnh, quét virus, gửi email ngay trong request — người dùng ngồi nhìn vòng quay ~8 giây và có thể bỏ đi giữa chừng. Chúng ta sẽ không làm thế. (Mọi con số thời gian, dung lượng trong kịch bản là minh hoạ, không phải cam kết hay số đo.)',
        en: 'The 4.2 MB original is stored in R2 (object storage — left off the diagram for clarity) and that is all. The SYNCHRONOUS approach would be: generate four sizes, virus-scan, send an email inside the request — leaving the user staring at a spinner for ~8 seconds, quite possibly abandoning it. We are not doing that. (Every timing and size in this scenario is illustrative, not a promise or a measurement.)',
      },
      payload: { filename: 'bai-giang-13.png', size: 4404019, mime: 'image/png', storedAt: 'r2://media/uploads/u1/bai-giang-13.png' },
      nodeStates: { client: 'active', gw: 'processing' },
      sfx: 'swoosh',
    });

    steps.push({
      id: 'enqueue',
      edge: 'e_gw_broker',
      kind: 'POST',
      duration: 1100,
      latencyMs: 4,
      packetLabel: isKafka ? 'produce → topic' : 'publish → exchange',
      title: {
        vi: isKafka ? 'Ghi sự kiện vào topic Kafka' : 'Đẩy việc vào hàng đợi RabbitMQ',
        en: isKafka ? 'Append the event to a Kafka topic' : 'Publish the job to a RabbitMQ queue',
      },
      detail: {
        vi: isKafka
          ? 'Kafka là NHẬT KÝ, không phải hàng đợi kiểu cổ điển. Sự kiện (chỉ chứa THAM CHIẾU tới ảnh trên R2, không chứa ảnh) được ghi nối tiếp vào một partition và ở lại đó theo chính sách lưu giữ của topic — theo thời gian (mặc định của broker là 7 ngày), theo dung lượng, hoặc compaction (chỉ giữ bản mới nhất mỗi khoá) — kể cả sau khi đã được xử lý. Nhờ vậy một dịch vụ mới thêm hôm nay đọc lại được những sự kiện CÒN nằm trong cửa sổ lưu giữ; cũ hơn thì đã bị xoá, không phải “toàn bộ lịch sử”. So sánh đúng phạm vi: hàng đợi classic/quorum của RabbitMQ xoá tin sau khi ack nên không đọc lại được, còn RabbitMQ STREAMS cũng là log đọc lại được tới khi hết hạn.'
          : 'RabbitMQ là HÀNG ĐỢI: mỗi lần giao, một tin nhắn đến một consumer; xử lý xong thì ack và tin rời khỏi hàng. Publisher gửi vào EXCHANGE, exchange ĐỊNH TUYẾN theo binding tới hàng đợi; tin không khớp binding nào thì bị bỏ (hoặc chuyển alternate exchange), trừ khi đặt cờ `mandatory` để nhận lại. Muốn việc sống sót khi broker khởi động lại cần CẢ HAI: hàng đợi khai `durable` VÀ tin nhắn gửi `persistent` (delivery_mode = 2) — thiếu một là mất. Muốn biết broker đã thật sự nhận và lưu tin thì dùng PUBLISHER CONFIRMS (và hàng đợi quorum cho sao lưu nhiều máy). Confirm chỉ nói về chặng publisher → broker; nó KHÔNG phải consumer ack và không biết gì về việc xử lý phía worker.',
        en: isKafka
          ? 'Kafka is a LOG, not a classic queue. The event (holding a REFERENCE to the image in R2, not the image) is appended to a partition and stays there per the topic’s retention policy — by time (the broker default is seven days), by size, or by compaction (keep the latest record per key) — even after being processed. So a new service added today can replay events STILL inside the retention window; older ones are gone, it is not “the entire history”. A fair comparison: RabbitMQ classic/quorum queues delete a message once acked, so it cannot be re-read, while RabbitMQ STREAMS are also a log you can re-read until retention expires.'
          : 'RabbitMQ is a QUEUE: each delivery sends a message to one consumer, which acks on success and the message leaves the queue. Publishers send to an EXCHANGE, which ROUTES by binding to queues; a message matching no binding is dropped (or sent to an alternate exchange) unless the `mandatory` flag asks for it back. Surviving a broker restart needs BOTH: the queue declared `durable` AND the message published `persistent` (delivery_mode = 2) — miss one and it is lost. To know the broker really received and stored a message, use PUBLISHER CONFIRMS (and quorum queues for replication). A confirm covers only the publisher → broker hop; it is NOT a consumer ack and knows nothing about the worker’s processing.',
      },
      payload: isKafka
        ? { topic: 'media.uploaded', partition: 2, offset: 884213, key: 'user:1', value: { mediaKey: 'uploads/u1/bai-giang-13.png' } }
        : { exchange: 'media', routingKey: 'image.process', persistent: true, jobId: 'job_44a1', publisherConfirm: 'ack từ broker / broker ack' },
      nodeStates: { broker: 'processing' },
      sfx: 'click',
      teachingNote: isKafka
        ? {
            vi: 'Từ vựng cho người mới: TOPIC = tên một luồng sự kiện; PARTITION = một nhật ký con có thứ tự của topic; OFFSET = số thứ tự của bản ghi trong partition; CONSUMER GROUP = nhóm consumer chia nhau các partition; LAG = khoảng cách giữa offset mới nhất và offset nhóm đã commit (việc còn tồn).',
            en: 'Vocabulary for beginners: TOPIC = the name of an event stream; PARTITION = one ordered sub-log of a topic; OFFSET = a record’s position in a partition; CONSUMER GROUP = consumers sharing a topic’s partitions; LAG = the gap between the newest offset and the group’s committed offset (outstanding work).',
          }
        : {
            vi: 'Từ vựng cho người mới: EXCHANGE = “bưu cục” nhận tin và định tuyến; QUEUE = hàng đợi lưu tin; BINDING = luật nối exchange với queue; ACK = consumer báo “xử lý xong, xoá được”; CONFIRM = broker báo publisher “đã nhận”.',
            en: 'Vocabulary for beginners: EXCHANGE = the “post office” that receives and routes; QUEUE = where messages wait; BINDING = the rule linking an exchange to a queue; ACK = the consumer saying “processed, delete it”; CONFIRM = the broker telling the publisher “received”.',
          },
    });

    steps.push({
      id: 'accepted',
      edge: 'e_client_gw',
      reverse: true,
      kind: 'RESPONSE',
      duration: 1200,
      status: 202,
      latencyMs: 190,
      packetLabel: '202 Accepted',
      title: { vi: '202 Accepted — người dùng được trả tự do', en: '202 Accepted — the user is released' },
      detail: {
        vi: 'Đây là khoảnh khắc quan trọng nhất của cả kịch bản. Theo RFC 9110 §15.3.3, 202 nghĩa là “request đã được NHẬN để xử lý, nhưng việc xử lý CHƯA xong” — và cố ý KHÔNG hứa sẽ thành công: việc có thể bị từ chối khi thật sự chạy. Khác hẳn 200/201 (“đã xong”). Vì HTTP không có cách gửi lại mã trạng thái sau đó, server trả kèm cách theo dõi (ở đây `pollUrl`). Người dùng đi tiếp sau 190ms trong khi công việc thật còn nguyên phía trước — 190ms là lúc ĐƯỢC NHẬN, không phải lúc ảnh SẴN SÀNG.',
        en: 'This is the pivotal moment of the whole scenario. Per RFC 9110 §15.3.3, 202 means “the request has been ACCEPTED for processing, but processing has NOT completed” — and it deliberately does NOT promise success: the work may be refused when it actually runs. Quite different from 200/201 (“done”). Since HTTP cannot re-send a status code later, the server returns a way to track it (here `pollUrl`). The user moves on after 190ms while the real work is still ahead — 190ms is when it was ACCEPTED, not when the image is READY.',
      },
      payload: { jobId: 'job_44a1', status: 'queued', pollUrl: '/api/v1/uploads/job_44a1' },
      nodeStates: { gw: 'success', client: 'success' },
      sfx: 'success',
      teachingNote: {
        vi: 'Dừng ở đây. Hỏi lớp: "202 khác 200 chỗ nào?" Đây là đường ranh giới giữa tư duy đồng bộ và bất đồng bộ.',
        en: 'Pause here. Ask the room: "how does 202 differ from 200?" This is the dividing line between synchronous and asynchronous thinking.',
      },
    });

    /* ── Nhánh tăng tải đột biến ───────────────────────────────── */
    if (outcome === 'burst') {
      steps.push({
        id: 'burst',
        at: 'broker',
        kind: 'PUT',
        duration: 1500,
        title: { vi: '2.000 lượt tải lên trong 30 giây (minh hoạ)', en: '2,000 uploads in 30 seconds (illustrative)' },
        detail: {
          vi: 'Một bài viết lên xu hướng. Nếu mỗi request tự xử lý ảnh đồng bộ và KHÔNG có giới hạn đồng thời, hàng trăm lần giải mã sharp có thể chạy cùng lúc và dồn RAM của chiếc VPS 8 GB (8 GB là dung lượng RAM) tới cạn — mức nào thì cạn tuỳ kích thước ảnh, số luồng và giới hạn của server. Với hàng đợi, 2.000 việc nằm xếp hàng; mỗi tin chỉ mang THAM CHIẾU tới ảnh trên R2 nên cỡ vài trăm byte tới vài KB, không phải 4,2 MB. Nhưng hàng đợi KHÔNG vô hạn: RabbitMQ chặn publisher khi chạm ngưỡng bộ nhớ/đĩa, giới hạn độ dài hàng đợi sẽ bỏ/từ chối/dead-letter tin; Kafka xoá dữ liệu theo retention dù consumer chưa đọc kịp (lag vượt retention = mất việc). Giới hạn đó phải được giám sát.',
          en: 'A post goes viral. If every request processed its image synchronously with NO concurrency limit, hundreds of sharp decodes could run at once and drain the RAM of the 8 GB VPS (8 GB is RAM capacity) — how fast depends on image size, threads and server limits. With a queue, 2,000 jobs line up; each message carries only a REFERENCE to the image in R2, a few hundred bytes to a few KB, not 4.2 MB. But queues are NOT infinite: RabbitMQ blocks publishers at its memory/disk alarms, a queue length limit drops/rejects/dead-letters messages; Kafka deletes data by retention even if consumers have not read it (lag beyond retention = lost work). Those limits must be monitored.',
        },
        payload: isKafka
          ? { topicLag: 2000, partitions: 12, consumers: 4, assumedSecondsPerJob: 1.12, estimatedDrainTime: '≈ 2000 × 1,12 s ÷ 4 ≈ 9m20s', retention: '7d (ví dụ / example)' }
          : { queueDepth: 2000, consumers: 4, prefetch: 2, assumedSecondsPerJob: 1.12, estimatedDrainTime: '≈ 2000 × 1,12 s ÷ 4 ≈ 9m20s', maxLength: 'policy (ví dụ / example)' },
        nodeStates: { broker: 'waiting' },
        sfx: 'buzz',
      });
      steps.push({
        id: 'backpressure',
        edge: 'e_broker_w1',
        kind: 'INTERNAL',
        duration: 1300,
        packetLabel: isKafka ? 'poll · max.poll.records = 2' : 'prefetch = 2',
        title: { vi: 'Hàng đợi làm bộ giảm chấn', en: 'The queue acts as a shock absorber' },
        detail: {
          vi: isKafka
            ? 'Kafka dùng mô hình KÉO (pull): worker gọi poll() khi sẵn sàng nên không bị đẩy quá sức. `max.poll.records = 2` chỉ giới hạn số bản ghi MỘT LẦN poll() trả về (mặc định 500) — nó không đổi cách fetch bên dưới và không phải “prefetch” của RabbitMQ; mức đồng thời thật do số partition được giao và số luồng xử lý trong ứng dụng quyết định. Worker phải gọi poll() lại trong `max.poll.interval.ms` (mặc định 5 phút), không thì bị coi là chết và nhóm chia lại partition. Tải cao làm LAG tăng thay vì làm worker sập — đó là backpressure: chậm lại có kiểm soát, trong giới hạn lưu giữ của topic.'
            : '`prefetch = 2` (basic.qos) nghĩa là mỗi consumer chỉ giữ tối đa 2 tin CHƯA ACK một lúc; broker không đẩy thêm cho tới khi nó ack bớt. Tải cao làm hàng đợi dài ra thay vì làm worker sập — đó là backpressure: thay vì gãy, hệ thống chậm lại có kiểm soát, trong giới hạn bộ nhớ/đĩa của broker và độ dài hàng đợi đã đặt.',
          en: isKafka
            ? 'Kafka is PULL-based: a worker calls poll() when ready, so it is never pushed beyond capacity. `max.poll.records = 2` only caps how many records ONE poll() returns (default 500) — it does not change the underlying fetching and is not RabbitMQ’s “prefetch”; real concurrency comes from the partitions assigned and the app’s processing threads. A worker must call poll() again within `max.poll.interval.ms` (5 minutes by default) or it is considered dead and the group rebalances its partitions. High load grows the LAG instead of crashing workers — that is backpressure: controlled slowing, within the topic’s retention limits.'
            : '`prefetch = 2` (basic.qos) means each consumer holds at most two UNACKED messages at a time; the broker sends no more until it acks some. High load lengthens the queue instead of crashing workers — that is backpressure: instead of snapping, the system slows in a controlled way, within the broker’s memory/disk limits and the configured queue length.',
        },
        nodeStates: { w1: 'processing', w2: 'processing' },
        sfx: 'blip',
        teachingNote: {
          vi: 'Giá trị thật của hàng đợi không phải là "nhanh hơn" mà là "không sập vì quá tải xử lý". Nhưng nó không tự bảo đảm không sập: broker đầy, retention xoá mất, hay worker hỏng hàng loạt vẫn xảy ra được — phải có giới hạn, cảnh báo và kế hoạch xả hàng.',
          en: 'The real value of a queue is not "faster", it is "does not fall over from processing overload". It does not guarantee that by itself: a full broker, retention deleting data or mass worker failure can still happen — you need limits, alerts and a drain plan.',
        },
      });
      steps.push({
        id: 'autoscale',
        at: 'broker',
        kind: 'RESPONSE',
        duration: 1300,
        title: { vi: isKafka ? 'Đo lag để tự động mở rộng' : 'Đo độ sâu hàng đợi để tự động mở rộng', en: isKafka ? 'Scale on consumer lag' : 'Scale on queue depth' },
        detail: {
          vi: (isKafka
            ? 'Consumer lag là tín hiệu mở rộng tốt hơn phần trăm CPU: nó phản ánh CÔNG VIỆC CÒN TỒN, không phải mức bận nhất thời. Nhưng trong một consumer group, mỗi partition chỉ giao cho MỘT consumer — topic 12 partition thì quá 12 consumer là thừa, ngồi chơi (Kafka 4.x có thêm share group cho phép nhiều consumer chung partition và ack từng bản ghi, kịch bản này dùng consumer group truyền thống). '
            : 'Độ sâu hàng đợi là tín hiệu mở rộng tốt hơn phần trăm CPU: nó phản ánh CÔNG VIỆC CÒN TỒN, không phải mức bận nhất thời. Thêm consumer vào cùng một hàng đợi thì broker chia đều tin cho họ. ') +
            'Với giả định ~1,12 s/việc, tăng từ 4 lên 12 worker thì thời gian xả ≈ 2000 × 1,12 ÷ 12 ≈ 3 phút; hàng rỗng thì thu về 4. Ngưỡng 500 và các con số là minh hoạ. Mở rộng còn bị chặn bởi tài nguyên (CPU/RAM của máy) và bởi hệ phía sau: 12 worker cùng kéo ảnh từ R2 và ghi CSDL có thể làm chính chỗ đó quá tải.',
          en: (isKafka
            ? 'Consumer lag is a far better scaling signal than CPU percentage: it reflects OUTSTANDING WORK rather than momentary busyness. But within a consumer group each partition goes to exactly ONE consumer — with 12 partitions, consumers beyond 12 sit idle (Kafka 4.x adds share groups, which let several consumers share a partition with per-record acks; this scenario uses classic consumer groups). '
            : 'Queue depth is a far better scaling signal than CPU percentage: it reflects OUTSTANDING WORK rather than momentary busyness. Adding consumers to the same queue makes the broker spread messages across them. ') +
            'Assuming ~1.12 s per job, going from 4 to 12 workers drains in ≈ 2000 × 1.12 ÷ 12 ≈ 3 minutes; when it empties, scale back to 4. The threshold of 500 and all numbers are illustrative. Scaling is also capped by resources (machine CPU/RAM) and downstream systems: 12 workers pulling images from R2 and writing the database at once can overload those instead.',
        },
        payload: isKafka
          ? { metric: 'consumer_lag', threshold: 500, action: 'scale consumers 4 → 12', maxUsefulConsumers: 12 }
          : { metric: 'queue_depth', threshold: 500, action: 'scale workers 4 → 12' },
        nodeStates: { broker: 'success', w1: 'success', w2: 'success' },
        sfx: 'success',
      });
      return steps;
    }

    /* ── Nhánh lỗi → thử lại → DLQ ─────────────────────────────── */
    if (outcome === 'retry') {
      steps.push({
        id: 'consume-fail',
        edge: 'e_broker_w1',
        kind: 'POST',
        duration: 1100,
        packetLabel: isKafka ? 'poll → offset 884213' : 'job_44a1 (lần 1)',
        title: { vi: 'Worker nhận việc — lần thử 1', en: 'Worker picks the job up — attempt 1' },
        detail: {
          vi: isKafka
            ? 'Consumer trong nhóm `image-workers` được giao partition 2, gọi poll() và nhận bản ghi offset 884213. Vị trí đọc (position) trong bộ nhớ đã tiến lên, nhưng offset ĐÃ COMMIT vẫn là chỗ cũ cho tới khi worker commit. Worker bắt đầu tải ảnh gốc từ R2.'
            : 'Broker giao tin job_44a1 cho Image Worker ở chế độ MANUAL ACK: tin chuyển sang trạng thái “đã giao, chưa ack” và nằm chờ worker quyết định. Worker bắt đầu tải ảnh gốc từ R2.',
          en: isKafka
            ? 'A consumer in group `image-workers` is assigned partition 2, calls poll() and gets the record at offset 884213. Its in-memory position moves forward, but the COMMITTED offset stays where it was until the worker commits. The worker starts pulling the original from R2.'
            : 'The broker delivers job_44a1 to Image Worker in MANUAL ACK mode: the message becomes “delivered, unacked” and waits for the worker’s decision. The worker starts pulling the original from R2.',
        },
        nodeStates: { broker: 'active', w1: 'processing' },
        sfx: 'swoosh',
      });
      steps.push({
        id: 'fail-1',
        at: 'w1',
        kind: 'ERROR',
        duration: 1200,
        latencyMs: 5000,
        title: { vi: 'Lần 1 thất bại — R2 hết thời gian chờ', en: 'Attempt 1 fails — R2 times out' },
        detail: {
          vi: isKafka
            ? 'Kafka (consumer group truyền thống) KHÔNG có ack/nack từng tin và KHÔNG tự giao lại một bản ghi hỏng. Broker chỉ biết offset nhóm đã commit. Lựa chọn thuộc về ỨNG DỤNG: (a) thử lại ngay trong worker — đơn giản nhưng chặn mọi bản ghi sau nó trong partition; (b) seek() về offset cũ để đọc lại; (c) đẩy bản ghi sang một topic thử lại rồi commit để đi tiếp (bước sau). Nếu worker CHẾT trước khi commit, nhóm chia lại partition và consumer kế tiếp đọc lại từ offset đã commit — đó là “ít nhất một lần” (at-least-once): khó mất việc, nhưng một việc có thể chạy nhiều lần.'
            : 'Worker bắt được lỗi TimeoutError và CHƯA ack. Nhưng “không ack” KHÔNG tự làm RabbitMQ giao lại: tin vẫn nằm ở trạng thái chưa ack với consumer đó. Nó chỉ được trả về hàng (requeue) khi: worker chủ động nack/reject với requeue=true (giao lại NGAY, không có độ trễ); hoặc channel/kết nối của worker đóng (tiến trình chết, mất mạng — cần một khoảng thời gian để phát hiện); hoặc hết thời hạn ack của consumer (từ RabbitMQ 4.3 chỉ áp cho quorum queue, mặc định 30 phút). Khi được giao lại, tin mang cờ `redelivered` và có thể tới CHÍNH worker đó hoặc worker KHÁC — ngữ nghĩa “ít nhất một lần” (at-least-once). Ở đây worker phân loại TimeoutError là lỗi TẠM THỜI nên chọn thử lại có độ trễ (bước sau).',
          en: isKafka
            ? 'Kafka (classic consumer groups) has NO per-message ack/nack and does NOT redeliver a failed record by itself. The broker only knows the group’s committed offset. The choice belongs to the APPLICATION: (a) retry inside the worker — simple, but blocks every later record in the partition; (b) seek() back to re-read; (c) send the record to a retry topic and commit to move on (next step). If the worker DIES before committing, the group rebalances and the next consumer resumes from the committed offset — “at-least-once”: hard to lose a job, but one job may run more than once.'
            : 'The worker catches a TimeoutError and has NOT acked. But “not acking” does NOT by itself make RabbitMQ redeliver: the message stays unacked with that consumer. It is returned to the queue only when: the worker explicitly nacks/rejects with requeue=true (redelivered IMMEDIATELY, no delay); or the worker’s channel/connection closes (process crash, network loss — detection takes a while); or the consumer acknowledgement timeout expires (quorum queues only since RabbitMQ 4.3, default 30 minutes). A redelivered message carries the `redelivered` flag and may reach the SAME worker or ANOTHER — “at-least-once” semantics. Here the worker classifies TimeoutError as TRANSIENT and chooses a delayed retry (next step).',
        },
        payload: { error: 'TimeoutError', attempt: 1, maxAttempts: 3, classified: 'transient', acked: false },
        nodeStates: { w1: 'error' },
        sfx: 'error',
      });
      steps.push({
        id: 'retry-2',
        edge: 'e_broker_w1',
        reverse: true,
        kind: 'PUT',
        duration: 1100,
        latencyMs: 2000,
        packetLabel: isKafka ? 'produce → media.retry-2s' : 'trả về, chờ 2s',
        title: { vi: 'Lần 2 sau khoảng lùi 2s — vẫn hỏng', en: 'Attempt 2 after a 2s backoff — fails again' },
        detail: {
          vi: (isKafka
            ? 'Mẫu “thử lại không chặn” (do ỨNG DỤNG hoặc thư viện dựng, không phải tính năng tự động của Kafka): worker ghi bản ghi sang topic `media.retry-2s` kèm header số lần thử, rồi commit offset gốc để partition chính đi tiếp. Consumer của topic thử lại chờ tới hạn rồi chạy lần 2. Thứ tự giữa các việc vì vậy không còn được giữ. '
            : 'Độ trễ do ỨNG DỤNG/CẤU HÌNH thiết kế, không suy ra từ việc chưa ack. Hai cách phổ biến: quorum queue có sẵn DELAYED RETRY (từ RabbitMQ 4.3, lùi tuyến tính theo số lần giao) khi worker nack/reject; hoặc cách cổ điển — worker đăng lại tin vào một hàng chờ có TTL 2s, hết hạn thì DLX của hàng chờ đưa nó về hàng chính, rồi ack bản gốc. ') +
            'Thử lại NGAY lập tức thường là sai: nếu R2 đang quá tải, lao vào lần nữa chỉ làm tệ hơn. Khoảng lùi tăng dần (ví dụ 2s, 8s, 32s) cộng JITTER (ngẫu nhiên hoá) để hàng nghìn việc không cùng thử lại một lúc, và PHẢI có trần số lần. Các con số là ví dụ, chọn theo bên bị gọi. Kết quả lần 2 (sau 2s): vẫn TimeoutError.',
          en: (isKafka
            ? 'The “non-blocking retry” pattern (built by the APPLICATION or a library, not an automatic Kafka feature): the worker writes the record to topic `media.retry-2s` with an attempt-count header, then commits the original offset so the main partition moves on. The retry topic’s consumer waits until due and runs attempt 2. Ordering between jobs is therefore no longer preserved. '
            : 'The delay is designed by the APPLICATION/CONFIGURATION, not implied by the missing ack. Two common ways: quorum queues have built-in DELAYED RETRY (since RabbitMQ 4.3, linear back-off by delivery count) when the worker nacks/rejects; or the classic approach — the worker republishes into a wait queue with a 2s TTL whose DLX routes it back to the main queue on expiry, then acks the original. ') +
            'Retrying immediately is usually wrong: if R2 is overloaded, slamming it again makes things worse. An increasing backoff (e.g. 2s, 8s, 32s) plus JITTER (randomisation) keeps thousands of jobs from retrying in lockstep, and there MUST be an attempt cap. The numbers are examples, tuned to the downstream service. Result of attempt 2 (after 2s): TimeoutError again.',
        },
        payload: { attempt: 2, delayMs: 2000, result: 'TimeoutError', nextDelayMs: 8000, jitter: '±20% (ví dụ / example)' },
        nodeStates: { w1: 'waiting', broker: 'processing' },
        sfx: 'blip',
        teachingNote: {
          vi: 'Ở đây phải nói về tính bất biến khi lặp (idempotency): lần chạy thứ 2, thứ 3 KHÔNG được tạo thêm bản ghi hay gửi thêm email. Dùng jobId làm khoá duy nhất là điểm khởi đầu, nhưng một mình nó chưa đủ khi việc có tác dụng phụ ra ngoài hoặc hỏng GIỮA CHỪNG: cần ghi “đã làm bước nào” cùng giao dịch với kết quả (ràng buộc UNIQUE, bảng trạng thái), và dịch vụ bên ngoài phải nhận idempotency key.',
          en: 'This is where idempotency belongs: runs 2 and 3 must NOT create a duplicate row or send another email. A jobId uniqueness key is the starting point, but alone it is not enough when the job has external side effects or fails PART-WAY: record “which step is done” in the same transaction as the result (UNIQUE constraint, a status table), and external services must accept an idempotency key.',
        },
      });
      steps.push({
        id: 'fail-3',
        at: 'w1',
        kind: 'ERROR',
        duration: 1200,
        title: { vi: 'Lần 3 (sau 8s) hỏng với lỗi KHÁC — ảnh không giải mã được', en: 'Attempt 3 (after 8s) fails differently — the image cannot be decoded' },
        detail: {
          vi: 'Lần này R2 trả file bình thường, nhưng sharp báo “Input buffer contains unsupported image format”. Bằng chứng ở đây là LOẠI LỖI, không phải con số ba: lỗi giải mã là TẤT ĐỊNH — cùng dữ liệu, chạy bao nhiêu lần cũng hỏng — nên nó là lỗi VĨNH VIỄN; đáng lẽ gặp lần đầu là đưa thẳng vào DLQ, khỏi phí lượt thử. Ngược lại, ba lần timeout liên tiếp KHÔNG chứng minh lỗi vĩnh viễn: một dịch vụ quá tải có thể mất lâu mới hồi phục. Vì vậy phân loại theo nguyên nhân (mã lỗi, loại exception, kết quả kiểm tra dữ liệu) và đặt trần số lần cho lỗi tạm thời; hết lượt thì cũng đưa vào DLQ chứ không quay vòng mãi.',
          en: 'This time R2 returns the file fine, but sharp reports “Input buffer contains unsupported image format”. The evidence is the KIND of error, not the number three: a decode failure is DETERMINISTIC — same data, fails every time — so it is PERMANENT; ideally it goes straight to the DLQ on first sight, without wasting attempts. Conversely, three timeouts in a row do NOT prove a permanent fault: an overloaded service may take a long time to recover. So classify by cause (error code, exception type, data validation result) and cap attempts for transient errors; when they run out, those go to the DLQ too instead of looping forever.',
        },
        payload: { error: 'Input buffer contains unsupported image format', attempt: 3, maxAttempts: 3, classified: 'permanent (decode error)' },
        nodeStates: { w1: 'error' },
        sfx: 'error',
      });
      steps.push({
        id: 'dlq',
        edge: 'e_broker_dlq',
        kind: 'DELETE',
        duration: 1300,
        packetLabel: isKafka ? 'produce → media.uploaded.DLT' : 'reject(requeue=false) → DLX → DLQ',
        title: { vi: 'Chuyển sang hàng đợi chết (DLQ)', en: 'Move to the dead letter queue' },
        detail: {
          vi: (isKafka
            ? 'Consumer tự viết phải TỰ ghi bản ghi sang một topic “dead letter” (ví dụ `media.uploaded.DLT`) kèm nguyên nhân, số lần thử và offset gốc, rồi mới commit — Kafka không làm việc này tự động (DLQ có sẵn chỉ cho sink connector của Kafka Connect qua `errors.deadletterqueue.topic.name`; share group của Kafka 4.x có đếm số lần giao). DLT cũng là một topic trong cụm Kafka — hình tách riêng cho dễ thấy — nên nó cũng chịu RETENTION: không ai xử lý trước khi hết hạn là bản ghi bị xoá. '
            : 'Điều kiện thật của RabbitMQ (docs 4.4): một tin bị dead-letter khi bị nack/reject với requeue=false, hết TTL, bị bỏ vì hàng vượt giới hạn độ dài, hoặc bị trả về quorum queue quá `delivery-limit` (mặc định 20). Ở đây worker gọi basic.reject(requeue=false); hàng chính phải được cấu hình `dead-letter-exchange` (policy hoặc tham số x-dead-letter-exchange), và DLX phải có binding tới hàng DLQ — thiếu binding thì tin bị bỏ. Tin mang header `x-death` ghi lý do. Dead-lettering cũng là một lần publish nên có thể thất bại; mặc định là at-most-once, quorum queue có tuỳ chọn at-least-once. ') +
            'DLQ không phải “nằm im mãi an toàn”: nó cần giám sát + cảnh báo khi có phần tử mới, thời hạn lưu (TTL/độ dài/retention), quyền truy cập và một quy trình xem xét — sửa rồi ĐẨY LẠI (replay) hay huỷ. Không có DLQ thì việc hỏng hoặc quay vòng vô tận (nghẽn hàng) hoặc biến mất lặng lẽ.',
          en: (isKafka
            ? 'A hand-written consumer must ITSELF write the record to a “dead letter” topic (e.g. `media.uploaded.DLT`) with the cause, attempt count and original offset, and only then commit — Kafka does not do this automatically (a built-in DLQ exists only for Kafka Connect sink connectors via `errors.deadletterqueue.topic.name`; Kafka 4.x share groups do count delivery attempts). The DLT is also a topic in the Kafka cluster — drawn apart for clarity — so it is subject to RETENTION too: if nobody handles it before expiry, the record is deleted. '
            : 'The real RabbitMQ conditions (docs 4.4): a message is dead-lettered when nacked/rejected with requeue=false, when its TTL expires, when dropped because the queue exceeded a length limit, or when returned to a quorum queue more than `delivery-limit` times (default 20). Here the worker calls basic.reject(requeue=false); the main queue must be configured with a `dead-letter-exchange` (policy or x-dead-letter-exchange argument), and the DLX needs a binding to the DLQ — without one the message is dropped. The message carries an `x-death` header with the reason. Dead-lettering is itself a publish and can fail; it is at-most-once by default, quorum queues offer at-least-once. ') +
            'A DLQ is not “safe forever”: it needs monitoring + an alert on new items, a retention limit (TTL/length/retention), access control and a review process — fix and REPLAY, or discard. Without a DLQ a poisoned job either loops forever (clogging the queue) or vanishes silently.',
        },
        payload: isKafka
          ? { topic: 'media.uploaded.DLT', key: 'user:1', headers: { reason: 'unsupported image format', attempts: 3, originalOffset: 884213 } }
          : { jobId: 'job_44a1', reason: 'rejected', 'x-death': [{ reason: 'rejected', queue: 'image.process', count: 1 }], attempts: 3, firstFailedAt: '2026-07-28T09:40:02.000Z' },
        nodeStates: { w1: 'idle', dlq: 'error', broker: 'active' },
        sfx: 'buzz',
      });
      steps.push({
        id: 'alert',
        edge: 'e_broker_w2',
        kind: 'EVENT',
        duration: 1150,
        packetLabel: 'media.failed → Email Worker',
        title: { vi: 'Sự kiện “xử lý thất bại” tới Email Worker', en: 'The “processing failed” event reaches Email Worker' },
        detail: {
          vi: 'Thất bại âm thầm là kiểu hỏng tệ nhất: người dùng tưởng đã xong. Worker phát sự kiện `media.failed` vào broker; broker định tuyến tới MỌI bên đăng ký. Mũi tên trên hình là một bên trong số đó: Email Worker — nó GỬI THƯ báo người dùng. Thư là một kênh; cập nhật GIAO DIỆN là kênh khác, ở bước sau. Song song, hệ giám sát nên cảnh báo đội vận hành khi DLQ có phần tử mới.',
          en: 'Silent failure is the worst failure mode: the user believes it worked. The worker emits `media.failed` into the broker, which routes it to EVERY subscriber. The arrow shows one of them: Email Worker — it SENDS AN EMAIL to the user. Email is one channel; updating the UI is a separate one, in the next step. In parallel, monitoring should alert on-call whenever the DLQ gains an item.',
        },
        payload: { event: 'media.failed', jobId: 'job_44a1', userId: 1, reason: 'unsupported image format' },
        nodeStates: { w2: 'processing', dlq: 'active' },
        sfx: 'ping',
      });
      steps.push({
        id: 'alert-ui',
        edge: 'e_client_gw',
        reverse: true,
        kind: 'RESPONSE',
        duration: 1150,
        status: 200,
        packetLabel: 'GET pollUrl → failed',
        title: { vi: 'Giao diện đổi sang “xử lý thất bại”', en: 'The UI flips to “processing failed”' },
        detail: {
          vi: 'Giao diện biết kết quả qua MỘT trong hai đường: (1) HỎI LẠI — client gọi `pollUrl` nhận được lúc 202 (`GET /api/v1/uploads/job_44a1`), server đọc trạng thái việc (do worker ghi) và trả `failed`; hoặc (2) ĐẨY — dịch vụ realtime (WebSocket hub, gộp trong API Gateway trên hình) cũng đăng ký sự kiện `media.failed` và đẩy xuống trình duyệt đang mở. Hình vẽ đường (1) vì nó vẫn chạy khi kết nối WebSocket rớt. Người dùng thấy “xử lý thất bại — tải lại ảnh khác”.',
          en: 'The UI learns the outcome through ONE of two paths: (1) POLL — the client calls the `pollUrl` it got with the 202 (`GET /api/v1/uploads/job_44a1`), the server reads the job status (written by the worker) and returns `failed`; or (2) PUSH — the realtime service (a WebSocket hub, merged into API Gateway in the diagram) also subscribes to `media.failed` and pushes it to the open browser. The diagram shows path (1) because it still works when the WebSocket drops. The user sees “processing failed — upload another file”.',
        },
        payload: { jobId: 'job_44a1', status: 'failed', reason: 'unsupported image format', retryable: false },
        nodeStates: { gw: 'active', client: 'error' },
        sfx: 'error',
      });
      return steps;
    }

    /* ── Nhánh thành công ──────────────────────────────────────── */
    steps.push({
      id: 'consume-1',
      edge: 'e_broker_w1',
      kind: 'POST',
      duration: 1100,
      latencyMs: 3,
      packetLabel: isKafka ? 'offset 884213' : 'job_44a1',
      title: { vi: 'Image Worker nhận việc', en: 'Image Worker consumes the job' },
      detail: {
        vi: isKafka
          ? 'Mỗi partition của topic được giao cho ĐÚNG MỘT consumer trong nhóm `image-workers`; consumer này kéo (poll) partition 2 và đọc theo offset của nhóm mình. Một nhóm consumer KHÁC (ví dụ dịch vụ thống kê) đọc cùng sự kiện độc lập với offset riêng — thêm dịch vụ mới không ảnh hưởng dịch vụ cũ. Giao nhận vẫn là “ít nhất một lần”: consumer chết trước khi commit thì bản ghi được đọc lại, nên xử lý phải IDEMPOTENT.'
          : 'Mỗi lần giao, broker đưa tin cho MỘT consumer (theo prefetch). Nhưng “không bao giờ trùng” là SAI: nếu worker A đã xử lý xong (ảnh đã tạo, email đã gửi) mà ack chưa tới broker vì mất kết nối, tin sẽ được giao lại — có thể cho worker B — và việc chạy lần hai. Vì vậy xử lý phải IDEMPOTENT (chạy lại không gây tác dụng kép): khoá duy nhất theo jobId, ràng buộc UNIQUE trong CSDL, hoặc kiểm “đã làm chưa” trước khi làm. Có cần khoá phân tán hay không tuỳ tác dụng phụ của việc.',
        en: isKafka
          ? 'Each partition of the topic is assigned to EXACTLY ONE consumer in group `image-workers`; this one polls partition 2 and reads at its group’s offset. A DIFFERENT consumer group (say an analytics service) reads the same event independently with its own offset — adding a service disturbs nothing existing. Delivery is still “at-least-once”: if the consumer dies before committing, the record is read again, so processing must be IDEMPOTENT.'
          : 'Each delivery goes to ONE consumer (subject to prefetch). But “never twice” is WRONG: if worker A finished (thumbnails made, email sent) but its ack never reached the broker because the connection dropped, the message is redelivered — possibly to worker B — and the job runs again. So processing must be IDEMPOTENT (re-running causes no double effect): a unique key on jobId, a UNIQUE constraint in the database, or a “done already?” check first. Whether you need a distributed lock depends on the job’s side effects.',
      },
      nodeStates: { broker: 'active', w1: 'processing' },
      sfx: 'swoosh',
    });

    steps.push({
      id: 'process',
      at: 'w1',
      kind: 'INTERNAL',
      duration: 1600,
      latencyMs: 6400,
      title: { vi: 'Tạo 4 kích thước ảnh — 6,4 giây (minh hoạ)', en: 'Generate four sizes — 6.4 seconds (illustrative)' },
      detail: {
        vi: 'Đây chính là 6,4 giây mà người dùng ĐÃ KHÔNG phải chờ. Việc nặng vẫn nặng y như cũ — hàng đợi không làm nó nhẹ đi. Điều thay đổi là nó không còn nằm trên đường đi của người dùng nữa. Đó là toàn bộ ý nghĩa của xử lý bất đồng bộ. (6,4 s, dung lượng ra và tỉ lệ tiết kiệm là ví dụ — tuỳ ảnh, định dạng và máy.)',
        en: 'These are the 6.4 seconds the user did NOT wait for. The heavy work is exactly as heavy as before — a queue does not make it lighter. What changed is that it no longer sits on the user\'s path. That is the whole point of asynchronous processing. (6.4 s, output size and savings are examples — they depend on the image, format and machine.)',
      },
      payload: { sizes: ['320w', '640w', '1280w', '1920w'], format: 'webp', totalBytes: 812443, saved: '81% (ví dụ / example)' },
      nodeStates: { w1: 'processing' },
      sfx: 'blip',
      log: { vi: 'sharp: 4 variants · webp q80 · 6.4s · -81% dung lượng', en: 'sharp: 4 variants · webp q80 · 6.4s · -81% size' },
    });

    steps.push({
      id: 'ack',
      edge: 'e_broker_w1',
      reverse: true,
      kind: 'ACK',
      duration: 1000,
      packetLabel: isKafka ? 'commit offset' : 'ack',
      title: {
        vi: isKafka ? 'Commit offset đã xử lý' : 'Ack — việc rời khỏi hàng đợi',
        en: isKafka ? 'Commit the processed offset' : 'Ack — the job leaves the queue',
      },
      detail: {
        vi: isKafka
          ? 'Consumer commit offset kế tiếp (884214) — tức “đã xử lý xong tới 884213”. Commit SAU khi xử lý xong ⇒ at-least-once: chết trước commit thì đọc lại từ offset cũ, nên việc xử lý phải bất biến khi lặp. Commit TRƯỚC khi xử lý ⇒ at-most-once: chết giữa chừng là mất việc. Chế độ auto-commit (mặc định `enable.auto.commit=true`) commit định kỳ những gì poll() đã trả — an toàn khi xử lý xong trước lần poll kế tiếp, dễ mất việc nếu đẩy xử lý sang luồng khác.'
          : 'Ack SAU KHI hoàn tất (manual ack), không ack ngay lúc nhận. Ack sớm mà tiến trình chết giữa chừng thì việc mất — không ai thử lại. Ngược lại, ack muộn nghĩa là có khe “đã làm xong nhưng ack chưa tới” ⇒ có thể chạy lặp, nên vẫn cần idempotency ở bước trước.',
        en: isKafka
          ? 'The consumer commits the next offset (884214) — meaning “processed up to 884213”. Committing AFTER processing ⇒ at-least-once: die before the commit and it re-reads from the old offset, so the handler must be idempotent. Committing BEFORE processing ⇒ at-most-once: crash mid-way and the job is lost. Auto-commit (default `enable.auto.commit=true`) periodically commits what poll() returned — safe if processing finishes before the next poll, prone to loss if processing is handed to another thread.'
          : 'Ack AFTER completing (manual ack), not on receipt. Ack early and crash mid-way and the job is lost — nobody retries. Acking late, in turn, leaves a “done but ack not delivered” window ⇒ possible re-runs, hence the idempotency from the previous step.',
      },
      payload: isKafka ? { group: 'image-workers', partition: 2, committedOffset: 884214 } : { deliveryTag: 1, multiple: false },
      nodeStates: { w1: 'success', broker: 'success' },
      sfx: 'ping',
    });

    steps.push({
      id: 'publish-event',
      edge: 'e_broker_w1',
      reverse: true,
      kind: 'EVENT',
      duration: 1100,
      packetLabel: isKafka ? 'produce media.processed' : 'publish media.processed',
      title: { vi: 'Image Worker phát sự kiện “đã xử lý xong” vào broker', en: 'Image Worker publishes “processed” into the broker' },
      detail: {
        vi: 'Image Worker không tự gọi Email Worker — nó chỉ phát sự kiện vào broker và không cần biết ai đang nghe. Lưu ý thứ tự trên hình: ack/commit TRƯỚC rồi mới phát sự kiện. Nếu worker chết đúng giữa hai việc đó, việc đã “xong” nhưng sự kiện mất — không ai được báo. Phương án đáng tin hơn: phát sự kiện (chờ publisher confirm / producer ack) RỒI mới ack/commit — chấp nhận khả năng phát TRÙNG nên bên nhận phải idempotent; hoặc nếu trạng thái được lưu vào CSDL thì dùng TRANSACTIONAL OUTBOX: ghi kết quả + sự kiện vào cùng một giao dịch, một tiến trình khác đọc bảng outbox và phát đi. ' +
          (isKafka ? 'Kafka có giao dịch (transactional producer) cho chuỗi đọc–xử lý–ghi NẰM TRONG Kafka, nhưng tác dụng ra ngoài (ghi R2, gửi email) không nằm trong giao dịch đó. ' : '') +
          'Không phương án nào là “exactly-once” cho mọi tác dụng phụ.',
        en: 'Image Worker never calls Email Worker — it only publishes an event into the broker and has no idea who listens. Note the order drawn: ack/commit FIRST, then publish. If the worker dies right between the two, the job is “done” but the event is lost — nobody is told. More reliable options: publish (wait for the publisher confirm / producer ack) THEN ack/commit — accepting possible DUPLICATE events, so receivers must be idempotent; or, if the state is stored in a database, use a TRANSACTIONAL OUTBOX: write the result and the event in one transaction and let a separate process read the outbox table and publish. ' +
          (isKafka ? 'Kafka has transactions (transactional producer) for read–process–write chains INSIDE Kafka, but external side effects (writing R2, sending email) are not covered by them. ' : '') +
          'None of these is “exactly-once” for every side effect.',
      },
      payload: { event: 'media.processed', mediaId: 9921, userId: 1, variants: 4 },
      nodeStates: { w1: 'active', broker: 'processing' },
      sfx: 'blip',
    });

    steps.push({
      id: 'fanout',
      edge: 'e_broker_w2',
      kind: 'EVENT',
      duration: 1150,
      packetLabel: 'media.processed → Email',
      title: { vi: 'Broker định tuyến sự kiện tới các bên đăng ký', en: 'The broker routes the event to its subscribers' },
      detail: {
        vi: (isKafka
          ? 'Email Worker là một CONSUMER GROUP khác đọc topic `media.processed` với offset riêng. '
          : 'Email Worker có hàng đợi riêng được bind vào exchange `media`; broker chép sự kiện vào mọi hàng đợi khớp binding. ') +
          'Email Worker GỬI THƯ báo ảnh đã sẵn sàng. Đó là kiến trúc hướng sự kiện: thêm dịch vụ tìm kiếm, thống kê hay kiểm duyệt sau này chỉ là thêm một bên đăng ký, KHÔNG phải sửa Image Worker.',
        en: (isKafka
          ? 'Email Worker is another CONSUMER GROUP reading topic `media.processed` with its own offset. '
          : 'Email Worker has its own queue bound to the `media` exchange; the broker copies the event into every queue whose binding matches. ') +
          'Email Worker SENDS AN EMAIL saying the image is ready. That is event-driven architecture: adding a search indexer, analytics or moderation later is just one more subscriber, with NO change to Image Worker.',
      },
      payload: { event: 'media.processed', mediaId: 9921, userId: 1, variants: 4, subscriber: isKafka ? 'group: email-notifier' : 'queue: email.media' },
      nodeStates: { w2: 'processing', broker: 'active' },
      sfx: 'blip',
      teachingNote: {
        vi: 'Đây là điểm mạnh thật sự của microservices: không phải "chia nhỏ cho oai" mà là ghép nối lỏng — dịch vụ mới cắm vào không đụng tới dịch vụ cũ.',
        en: 'This is the genuine strength of microservices: not "splitting things up for the sake of it" but loose coupling — a new service plugs in without touching the old ones.',
      },
    });

    steps.push({
      id: 'route-realtime',
      edge: 'e_gw_broker',
      reverse: true,
      kind: 'EVENT',
      duration: 1100,
      packetLabel: 'media.processed → realtime',
      title: { vi: 'Dịch vụ realtime cũng nhận sự kiện', en: 'The realtime service receives the event too' },
      detail: {
        vi: 'Một bên đăng ký khác là dịch vụ realtime (WebSocket hub — trên hình gộp vào API Gateway). Nó nhận cùng sự kiện `media.processed` và tìm kết nối WebSocket đang mở của user 1. Sự kiện trong broker là chuyện giữa các DỊCH VỤ; tin nhắn WebSocket tới trình duyệt là chặng khác, ở bước sau.',
        en: 'Another subscriber is the realtime service (a WebSocket hub — merged into API Gateway in the diagram). It receives the same `media.processed` event and looks up user 1’s open WebSocket connections. Events in the broker are between SERVICES; the WebSocket message to the browser is a separate hop, next.',
      },
      payload: { event: 'media.processed', mediaId: 9921, userId: 1, subscriber: 'realtime-hub' },
      nodeStates: { gw: 'processing' },
      sfx: 'blip',
    });

    steps.push({
      id: 'notify',
      edge: 'e_client_gw',
      reverse: true,
      kind: 'EVENT',
      duration: 1200,
      packetLabel: 'socket: media.ready',
      title: { vi: 'Người dùng được báo qua realtime', en: 'The user is notified over realtime' },
      detail: {
        vi: 'Toàn bộ 6,4 giây xử lý diễn ra khi người dùng đang xem trang khác. Khi xong, hub đẩy một tin WebSocket chứa đường dẫn ảnh nhỏ và giao diện tự cập nhật; nếu trình duyệt không có kết nối mở, client vẫn hỏi lại `pollUrl` được (email là kênh riêng của Email Worker). Người dùng cảm nhận hệ thống phản hồi trong 190ms, còn máy chủ vẫn làm đủ 6,4 giây công việc — hai con số không mâu thuẫn, chúng nằm ở hai trục thời gian: lúc ĐƯỢC NHẬN và lúc SẴN SÀNG.',
        en: 'All 6.4 seconds of work happened while the user was on another page. When done, the hub pushes a WebSocket message with the thumbnail URLs and the UI updates itself; if the browser has no open connection, the client can still poll `pollUrl` (email is Email Worker’s separate channel). The user experiences a 190ms response while the server did the full 6.4 seconds — the numbers do not contradict each other, they live on two timelines: when ACCEPTED and when READY.',
      },
      payload: { event: 'media.ready', mediaId: 9921, thumbnails: ['…320.webp', '…640.webp', '…1280.webp', '…1920.webp'] },
      nodeStates: { w2: 'success', client: 'success', gw: 'active' },
      sfx: 'success',
    });

    return steps;
  },
};
