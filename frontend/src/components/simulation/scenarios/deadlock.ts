/**
 * Hệ điều hành · OSG202 — deadlock: hai bên cùng chờ nhau mãi mãi.
 *
 * Deadlock đáng sợ không phải vì khó hiểu, mà vì nó KHÔNG BÁO LỖI. Không có
 * ngoại lệ nào được ném ra, không có dòng log nào đỏ lên. Hai luồng chỉ đơn
 * giản là đứng im, mãi mãi, trong khi CPU rảnh rỗi và mọi thứ trông vẫn "đang
 * chạy". Đó là lý do nó thường được phát hiện bởi người dùng chứ không phải
 * bởi hệ thống giám sát.
 *
 * Bốn điều kiện Coffman phải thoả ĐỒNG THỜI thì deadlock mới xảy ra:
 *   1. Loại trừ tương hỗ  — tài nguyên chỉ một người giữ được.
 *   2. Giữ và chờ         — đang giữ cái này mà vẫn đòi cái kia.
 *   3. Không giành lại được — không ai cướp được tài nguyên từ tay người khác.
 *   4. Chờ vòng tròn      — A chờ B, B chờ A.
 *
 * Ý nghĩa thực tiễn của "đồng thời": phá được MỘT điều kiện là hết deadlock.
 * Trong mã ứng dụng, cách phổ biến nhất là phá điều kiện thứ tư.
 *
 * Rà soát 21/12/2026: "không báo lỗi" chỉ đúng với khoá chờ VÔ HẠN trong ứng
 * dụng, không có bộ phát hiện. CSDL (PostgreSQL §13.3.4) tự dò vòng sau
 * `deadlock_timeout` (mặc định 1s) và huỷ một giao dịch; deadlock CSDL xảy ra
 * cả khi không viết lệnh khoá nào (UPDATE khoá hàng). Bước 2 cũ nói "giữ và
 * chờ đã thoả" khi chưa ai chờ — đã dời sang bước 3. Mỗi bước có dấu đứng yên
 * "A GIỮ khoá 1 / A CHỜ khoá 2" để người mới thấy trạng thái, không chỉ màu.
 */

import { Split } from 'lucide-react';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

const nodes = [
  { id: 't1', label: 'Luồng A', kind: 'worker' as const, x: 200, y: 170, sublabel: { vi: 'chuyển tiền 1 → 2', en: 'transfer 1 → 2' } },
  { id: 't2', label: 'Luồng B', kind: 'worker' as const, x: 200, y: 430, sublabel: { vi: 'chuyển tiền 2 → 1', en: 'transfer 2 → 1' } },
  { id: 'r1', label: 'Khoá tài khoản 1', kind: 'db' as const, x: 700, y: 170, sublabel: { vi: 'chỉ 1 người giữ được', en: 'exclusive' } },
  { id: 'r2', label: 'Khoá tài khoản 2', kind: 'db' as const, x: 700, y: 430, sublabel: { vi: 'chỉ 1 người giữ được', en: 'exclusive' } },
];

const edges = [
  { id: 'e_t1_r1', from: 't1', to: 'r1' },
  { id: 'e_t1_r2', from: 't1', to: 'r2' },
  { id: 'e_t2_r2', from: 't2', to: 'r2' },
  { id: 'e_t2_r1', from: 't2', to: 'r1' },
];

type Push = (step: Partial<SimStep> & { id: string; title: I18nText; detail: I18nText; duration: number }) => void;

function collector(): { steps: SimStep[]; push: Push } {
  const steps: SimStep[] = [];
  const push: Push = (s) => {
    steps.push({ kind: 'INTERNAL', ...s } as SimStep);
  };
  return { steps, push };
}

/* ── Dấu "đang giữ / đang chờ" đứng yên trên dây ─────────────────
   Sơ đồ chỉ có MỘT gói tin chuyển động mỗi bước. Người mới cần thấy ở MỌI
   bước ai đang giữ khoá nào và ai đang chờ ai (rà soát 21/12/2026: "nhìn
   chưa hiểu"). Các dấu dưới đây đứng sát ổ khoá, nhịp thở nhẹ = trạng thái
   đang kéo dài, không phải một gói đang đi. */
const HOLD_A1 = { edge: 'e_t1_r1', at: 0.86, label: 'A GIỮ khoá 1', kind: 'TOKEN' as const };
const HOLD_B2 = { edge: 'e_t2_r2', at: 0.86, label: 'B GIỮ khoá 2', kind: 'TOKEN' as const };
const WAIT_A2 = { edge: 'e_t1_r2', at: 0.62, label: 'A CHỜ khoá 2', kind: 'QUERY' as const };

/* ── A — DEADLOCK XẢY RA ─────────────────────────────────────── */

function buildDeadlock(): SimStep[] {
  const { steps, push } = collector();

  push({
    id: 'setup',
    title: { vi: 'Hai luồng, hai ổ khoá, hai lệnh chuyển tiền ngược chiều', en: 'Two threads, two locks, two transfers in opposite directions' },
    detail: {
      vi: 'LUỒNG (thread) = một dòng lệnh chạy song song với dòng khác trong cùng chương trình. KHOÁ (lock) = tấm thẻ "đang dùng" gắn vào một tài nguyên: chỉ một luồng cầm được, luồng tới sau phải CHỜ tới khi thẻ được trả. Luồng A chuyển tiền 1 → 2, luồng B chuyển 2 → 1; mỗi luồng khoá CẢ HAI tài khoản trước khi sửa số dư để không ai đọc phải số dư dở dang. Xét riêng, mã của từng luồng đều đúng. Giả định của mô hình: khoá chờ VÔ HẠN, không có hạn chờ (timeout), không có bộ phát hiện deadlock.',
      en: 'A THREAD is a line of execution running alongside others in the same program. A LOCK is an "in use" token on a resource: only one thread may hold it; a later thread must WAIT until it is returned. Thread A transfers 1 → 2, thread B transfers 2 → 1; each locks BOTH accounts before changing balances so nobody reads a half-updated balance. Taken alone, each thread’s code is correct. Model assumptions: locks wait FOREVER, no timeout, no deadlock detector.',
    },
    duration: 3000,
    at: 't1',
    nodeStates: { t1: 'active', t2: 'active' },
    sfx: 'click',
    log: { vi: 'A: khoá(1) rồi khoá(2) · B: khoá(2) rồi khoá(1)', en: 'A: lock(1) then lock(2) · B: lock(2) then lock(1)' },
  });

  push({
    id: 'grab1',
    title: { vi: 'A lấy được khoá 1, B lấy được khoá 2', en: 'A takes lock 1, B takes lock 2' },
    detail: {
      vi: 'Hai luồng chạy song song nên mỗi luồng lấy được khoá ĐẦU TIÊN của mình. Chưa có gì sai: mỗi khoá đúng một chủ, chưa ai phải chờ ai. Điều kiện Coffman 1 — loại trừ tương hỗ (một khoá chỉ một người giữ) — đã hiện diện. "Giữ và chờ" thì CHƯA: chưa luồng nào vừa giữ vừa phải chờ.',
      en: 'Running in parallel, each thread acquires its FIRST lock. Nothing is wrong yet: each lock has exactly one owner and nobody waits for anybody. Coffman condition 1 — mutual exclusion (one holder per lock) — is present. "Hold and wait" is NOT yet: no thread is both holding and waiting.',
    },
    duration: 3000,
    edge: 'e_t1_r1',
    kind: 'TOKEN',
    nodeStates: { r1: 'processing', r2: 'processing' },
    packetLabel: 'A lấy khoá 1',
    alsoInFlight: [{ ...HOLD_B2 }],
    sfx: 'lock',
    log: { vi: 'GIỮ: A→khoá 1, B→khoá 2 · CHỜ: (không ai)', en: 'HOLD: A→lock 1, B→lock 2 · WAIT: (nobody)' },
  });

  push({
    id: 'wait',
    title: { vi: 'A đòi khoá 2 — B đang giữ, nên A CHỜ mà không nhả khoá 1', en: 'A asks for lock 2 — B holds it, so A WAITS without releasing lock 1' },
    detail: {
      vi: 'A không lấy được khoá 2 nên đứng chờ, và trong lúc chờ vẫn cầm khoá 1: đây mới là lúc điều kiện 2 — GIỮ VÀ CHỜ — thật sự xảy ra. Chờ như vậy vẫn là chờ BÌNH THƯỜNG: nếu B làm xong và trả khoá 2 thì A chạy tiếp. Nguy hiểm chỉ đến khi chuỗi chờ quay vòng về chính A.',
      en: 'A cannot get lock 2, so it waits — still holding lock 1. Only now does condition 2 — HOLD AND WAIT — actually occur. This is still an ORDINARY wait: if B finishes and returns lock 2, A carries on. The danger comes only if the chain of waiting loops back to A.',
    },
    duration: 3200,
    edge: 'e_t1_r2',
    kind: 'QUERY',
    nodeStates: { t1: 'waiting' },
    packetLabel: 'A đòi khoá 2',
    alsoInFlight: [{ ...HOLD_A1 }, { ...HOLD_B2 }],
    sfx: 'blip',
    log: { vi: 'GIỮ: A→1, B→2 · CHỜ: A chờ khoá 2 (B đang giữ)', en: 'HOLD: A→1, B→2 · WAIT: A waits for lock 2 (held by B)' },
  });

  push({
    id: 'cycle',
    title: { vi: 'Và B đòi khoá 1 — vòng chờ khép lại: DEADLOCK', en: 'And B asks for lock 1 — the wait cycle closes: DEADLOCK' },
    detail: {
      vi: 'B cũng vừa giữ (khoá 2) vừa chờ (khoá 1, A đang giữ). Giờ A chờ B, B chờ A: điều kiện 4 — CHỜ VÒNG TRÒN. Điều kiện 3 — không giành lại được — cũng đúng: khoá thông thường không bị ai tước khỏi tay người giữ. Đủ cả bốn điều kiện Coffman ⇒ trong mô hình này (chờ vô hạn, không phát hiện) hai luồng đứng im mãi mãi. Khác với bước trước ở chỗ: không còn ai có thể trả khoá cho ai.',
      en: 'B also holds (lock 2) and waits (lock 1, held by A). Now A waits for B and B waits for A: condition 4 — CIRCULAR WAIT. Condition 3 — no preemption — holds too: an ordinary lock is never taken away from its holder. All four Coffman conditions hold ⇒ in this model (infinite wait, no detection) both threads stand still forever. The difference from the previous step: nobody can return a lock to anybody any more.',
    },
    duration: 3400,
    edge: 'e_t2_r1',
    kind: 'ERROR',
    nodeStates: { t1: 'error', t2: 'error', r1: 'error', r2: 'error' },
    packetLabel: 'B đòi khoá 1',
    alsoInFlight: [{ ...HOLD_A1 }, { ...HOLD_B2 }, { ...WAIT_A2 }],
    sfx: 'error',
    log: { vi: 'GIỮ: A→1, B→2 · CHỜ: A chờ 2, B chờ 1 → VÒNG TRÒN', en: 'HOLD: A→1, B→2 · WAIT: A waits 2, B waits 1 → CYCLE' },
    teachingNote: {
      vi: 'Chỉ vào vòng A → khoá 2 → B → khoá 1 → A. Chờ thì không sao; chờ VÒNG TRÒN trong khi ai cũng đang giữ mới là deadlock.',
      en: 'Trace the loop A → lock 2 → B → lock 1 → A. Waiting is fine; a CIRCULAR wait where everyone is holding something is the deadlock.',
    },
  });

  push({
    id: 'silent',
    title: { vi: 'Với khoá chờ vô hạn trong ứng dụng: thường không có lỗi nào báo ra', en: 'With unbounded locks inside an application: usually no error is raised' },
    detail: {
      vi: 'Nếu ứng dụng dùng khoá chờ vô hạn (vd. `synchronized` hay `lock()` của Java) và không bật cơ chế phát hiện, thì không có ngoại lệ hay dòng log nào tự sinh ra; CPU có thể rảnh vì hai luồng đang ngủ chờ khoá. Triệu chứng là request treo, và nếu luồng lấy từ một bể (thread pool) thì mỗi lần deadlock lại ăn mất luồng tới khi dịch vụ không còn luồng rảnh. Khi CÓ hạn chờ (`tryLock(timeout)`, `lock_timeout`, timeout của request) thì bạn sẽ thấy lỗi quá hạn thay vì treo im — đó là lý do nên luôn đặt hạn chờ.',
      en: 'If the application uses unbounded locks (e.g. Java `synchronized` or `lock()`) and no detection is enabled, no exception or log line is produced; the CPU may sit idle because both threads sleep on locks. The symptom is hanging requests, and if the threads come from a pool, each deadlock eats threads until the service has none left. When there IS a timeout (`tryLock(timeout)`, `lock_timeout`, a request timeout) you get a timeout error instead of a silent hang — which is why you should always set one.',
    },
    duration: 3300,
    at: 't1',
    kind: 'ERROR',
    nodeStates: { t1: 'error', t2: 'error' },
    alsoInFlight: [{ ...HOLD_A1 }, { ...HOLD_B2 }, { ...WAIT_A2 }, { edge: 'e_t2_r1', at: 0.62, label: 'B CHỜ khoá 1', kind: 'QUERY' as const }],
    sfx: 'buzz',
    log: { vi: 'khoá chờ vô hạn: không ngoại lệ · CPU thấp · 2 request treo', en: 'unbounded locks: no exception · low CPU · 2 hung requests' },
  });

  push({
    id: 'detect',
    title: { vi: 'Phát hiện: dump luồng (ứng dụng) — CSDL thì tự dò và huỷ một giao dịch', en: 'Detection: a thread dump (application) — databases detect and abort one transaction' },
    detail: {
      vi: 'Trong ứng dụng Java, `jstack` in ra mỗi luồng đang giữ gì, chờ gì, và JVM tự nhận ra vòng tròn của khoá Java: "Found one Java-level deadlock". CSDL thì khác hẳn: PostgreSQL chờ `deadlock_timeout` (mặc định 1 giây) rồi dò vòng, huỷ MỘT giao dịch với lỗi "deadlock detected" để giao dịch kia chạy tiếp — ứng dụng phải bắt lỗi đó và thử lại. Lưu ý: deadlock trong CSDL xảy ra cả khi bạn KHÔNG viết lệnh khoá nào, vì UPDATE tự khoá hàng nó sửa. (Nguồn: PostgreSQL docs §13.3.4 và `deadlock_timeout`.)',
      en: 'In a Java application, `jstack` prints what each thread holds and waits for, and the JVM itself spots cycles among Java locks: "Found one Java-level deadlock". Databases are different: PostgreSQL waits `deadlock_timeout` (1 second by default), then looks for a cycle and aborts ONE transaction with "deadlock detected" so the other proceeds — the application must catch that error and retry. Note: database deadlocks happen even if you never write a lock statement, because UPDATE locks the rows it changes. (Source: PostgreSQL docs §13.3.4 and `deadlock_timeout`.)',
    },
    duration: 3300,
    at: 't2',
    nodeStates: { t2: 'active' },
    sfx: 'blip',
    log: { vi: 'jstack → "Found one Java-level deadlock" · Postgres → ERROR: deadlock detected', en: 'jstack → "Found one Java-level deadlock" · Postgres → ERROR: deadlock detected' },
  });

  return steps;
}

/* ── B — PHÁ VÒNG TRÒN ───────────────────────────────────────── */

function buildFix(): SimStep[] {
  const { steps, push } = collector();

  push({
    id: 'idea',
    title: { vi: 'Phá một trong bốn điều kiện là đủ', en: 'Breaking any one of the four suffices' },
    detail: {
      vi: 'Bốn điều kiện Coffman (loại trừ tương hỗ · giữ và chờ · không giành lại · chờ vòng tròn) phải thoả ĐỒNG THỜI, nên làm hỏng một cái là deadlock không thể xảy ra. Bỏ loại trừ tương hỗ thì mất tính đúng; cho tước khoá thì phải có cơ chế quay lui; cấm giữ-và-chờ thì phải xin mọi khoá một lần — đều có chỗ dùng nhưng khó. Cách phổ biến nhất trong mã ứng dụng là phá điều kiện thứ tư.',
      en: 'The four Coffman conditions (mutual exclusion · hold and wait · no preemption · circular wait) must hold SIMULTANEOUSLY, so breaking one makes deadlock impossible. Dropping mutual exclusion sacrifices correctness; allowing preemption needs rollback; forbidding hold-and-wait means requesting every lock at once — all have their uses but are hard. The most common fix in application code is breaking the fourth.',
    },
    duration: 3000,
    at: 't1',
    nodeStates: { t1: 'active', t2: 'active' },
    sfx: 'click',
    log: { vi: '4 điều kiện phải thoả CÙNG LÚC → phá 1 là đủ', en: 'all four must hold AT ONCE → break one and you are done' },
  });

  push({
    id: 'order',
    title: { vi: 'Cách chuẩn: mọi luồng lấy khoá theo cùng một THỨ TỰ', en: 'The standard fix: every thread takes locks in the same ORDER' },
    detail: {
      vi: 'Quy ước: ai cũng khoá tài khoản có số NHỎ trước. Luồng B chuyển 2 → 1 vẫn phải khoá 1 trước rồi mới khoá 2, dù ngược chiều chuyển tiền. Khi mọi luồng đi theo cùng một thứ tự, chuỗi chờ chỉ có thể đi "lên" theo số khoá, không thể quay vòng — với ĐIỀU KIỆN quy ước được áp nhất quán ở MỌI chỗ lấy các khoá này.',
      en: 'The convention: everyone locks the LOWER-numbered account first. Thread B, transferring 2 → 1, must still lock 1 before 2, even though that is against the money flow. When every thread follows the same order, a wait chain can only climb the lock numbers and never loop — PROVIDED the convention is applied consistently everywhere these locks are taken.',
    },
    duration: 3200,
    edge: 'e_t1_r1',
    kind: 'TOKEN',
    nodeStates: { r1: 'processing' },
    packetLabel: 'A lấy khoá 1 trước',
    sfx: 'lock',
    log: { vi: 'quy ước: luôn khoá theo id tăng dần (1 rồi 2)', en: 'convention: always lock in ascending id order (1 then 2)' },
  });

  push({
    id: 'race',
    title: { vi: 'B cũng xin khoá 1 trước — và phải chờ, nhưng TAY TRẮNG', en: 'B also asks for lock 1 first — and waits, but EMPTY-HANDED' },
    detail: {
      vi: 'A đã giữ khoá 1 nên B chờ. Khác hẳn nhánh deadlock: B chờ mà KHÔNG giữ khoá nào, nên không chặn được ai và không thể là một mắt xích của vòng tròn. Mấu chốt không phải "không ai phải chờ", mà là "người đang chờ không cầm gì cả".',
      en: 'A already holds lock 1, so B waits. Unlike the deadlock branch, B waits while holding NOTHING, so it blocks nobody and cannot be a link in a cycle. The crux is not "nobody waits" but "whoever waits holds nothing".',
    },
    duration: 3200,
    edge: 'e_t2_r1',
    kind: 'QUERY',
    nodeStates: { t2: 'waiting', r1: 'success' },
    packetLabel: 'B đòi khoá 1',
    alsoInFlight: [{ ...HOLD_A1 }],
    sfx: 'blip',
    log: { vi: 'GIỮ: A→1 · CHỜ: B chờ khoá 1, không giữ gì → không thể thành vòng', en: 'HOLD: A→1 · WAIT: B waits for lock 1, holding nothing → no cycle possible' },
    teachingNote: {
      vi: 'Câu chốt: chờ không nguy hiểm. Chờ TRONG KHI ĐANG GIỮ, theo thứ tự lộn xộn, mới nguy hiểm.',
      en: 'The key line: waiting is not dangerous. Waiting WHILE HOLDING, in inconsistent order, is.',
    },
  });

  push({
    id: 'flow',
    title: { vi: 'A lấy khoá 2, làm xong, trả cả hai — B mới chạy', en: 'A takes lock 2, finishes, returns both — then B runs' },
    detail: {
      vi: 'A lấy tiếp khoá 2 (không ai giữ), chuyển tiền, rồi trả khoá 2 và khoá 1. B nhận khoá 1, rồi khoá 2, rồi làm phần của mình. Hai giao dịch nối đuôi nhau thay vì song song — chậm hơn một chút — nhưng cả hai đều XONG. Mất ít thông lượng để loại bỏ một loại lỗi có thể treo dịch vụ thường là đáng.',
      en: 'A goes on to take lock 2 (free), transfers, then returns lock 2 and lock 1. B gets lock 1, then lock 2, then does its work. The two transactions run back to back instead of in parallel — a little slower — but both COMPLETE. Trading a little throughput to remove a bug class that can hang the service is usually worth it.',
    },
    duration: 3200,
    edge: 'e_t2_r1',
    kind: 'ACK',
    nodeStates: { t1: 'success', t2: 'success', r1: 'success', r2: 'success' },
    packetLabel: 'B nhận khoá 1',
    sfx: 'success',
    log: { vi: 'A: khoá 2 → chuyển → trả 2, 1 · B: khoá 1 → khoá 2 → xong', en: 'A: lock 2 → transfer → release 2, 1 · B: lock 1 → lock 2 → done' },
  });

  push({
    id: 'timeout',
    title: { vi: 'Lưới an toàn thứ hai: đặt hạn chờ rồi thử lại', en: 'The second safety net: bound the wait, then retry' },
    detail: {
      vi: 'Thứ tự khoá chỉ đúng khi mọi đoạn mã đều tuân thủ — khó bảo đảm trong dự án lớn. Nên dùng `tryLock(timeout)` thay vì chờ vô hạn: quá hạn thì nhả hết khoá đang giữ, lùi lại một khoảng (có ngẫu nhiên để hai bên không thử lại cùng nhịp), rồi thử lại. Cách này không ngăn vòng chờ chớm hình thành, nhưng biến "treo vĩnh viễn" thành "một lần thử thất bại, có lỗi để ghi log"; thao tác thử lại phải an toàn khi chạy lại.',
      en: 'Lock ordering only works if every code path obeys it — hard to guarantee in a large codebase. Prefer `tryLock(timeout)` over waiting forever: on timeout, release everything held, back off (with jitter so both sides do not retry in lockstep), then retry. This does not stop a wait cycle from forming, but turns "hung forever" into "one failed attempt with an error to log"; the retried operation must be safe to repeat.',
    },
    duration: 3200,
    at: 't1',
    nodeStates: { t1: 'active' },
    sfx: 'ping',
    log: { vi: 'tryLock(200ms) → thất bại thì nhả hết + lùi ngẫu nhiên + thử lại', en: 'tryLock(200ms) → on failure release all + random back-off + retry' },
  });

  push({
    id: 'less',
    title: { vi: 'Và cách hiệu quả: giữ ít khoá hơn, trong thời gian ngắn hơn', en: 'And the effective fix: hold fewer locks, for less time' },
    detail: {
      vi: 'Càng ít khoá lồng nhau, càng ít cơ hội tạo vòng. Một lệnh cập nhật nguyên tử duy nhất (`UPDATE … SET balance = balance - 100 WHERE id = 1 AND balance >= 100`) thay được cặp "khoá – đọc – ghi" trong ứng dụng; hàng đợi có thể tuần tự hoá các thao tác trên cùng tài khoản. NHƯNG đừng hiểu "dùng giao dịch CSDL" là "không có khoá": CSDL vẫn khoá các hàng bị sửa, nên hai giao dịch sửa hai hàng theo thứ tự ngược nhau vẫn có thể deadlock — PostgreSQL sẽ huỷ một bên. Vì vậy vẫn cần thứ tự nhất quán (vd. sửa hàng có id nhỏ trước) và xử lý thử lại.',
      en: 'Fewer nested locks mean fewer chances of a cycle. A single atomic update (`UPDATE … SET balance = balance - 100 WHERE id = 1 AND balance >= 100`) can replace a "lock – read – write" pair in the application; a queue can serialise operations on the same account. BUT do not read "use a database transaction" as "no locks": the database still locks the rows it modifies, so two transactions updating two rows in opposite orders can still deadlock — PostgreSQL will abort one. You still need a consistent order (e.g. update the lower id first) and retry handling.',
    },
    duration: 3400,
    at: 't2',
    nodeStates: { t2: 'active' },
    sfx: 'lock',
    log: { vi: 'ít khoá lồng nhau + thứ tự nhất quán + thử lại khi CSDL báo deadlock', en: 'fewer nested locks + consistent order + retry on database deadlock errors' },
  });

  return steps;
}

export const deadlockScenario: Scenario = {
  id: 'deadlock',
  name: { vi: 'Deadlock — hai bên cùng chờ nhau mãi mãi', en: 'Deadlock — both sides waiting forever' },
  tagline: {
    vi: 'Hai luồng đều viết đúng, mỗi luồng xét riêng không có lỗi nào — nhưng lấy khoá theo thứ tự ngược nhau thì có thể chờ nhau mãi. Với khoá chờ vô hạn trong ứng dụng thường không có ngoại lệ hay log; CSDL như PostgreSQL thì tự phát hiện và huỷ một giao dịch.',
    en: 'Two threads, both correct in isolation — but taking locks in opposite orders they can wait on each other forever. With unbounded application locks there is usually no exception or log; databases like PostgreSQL detect it and abort one transaction.',
  },
  icon: Split,
  accent: '#f43f5e',
  group: 'os',
  keywords: ['deadlock', 'khoa chet', 'coffman', 'lock', 'mutex', 'thread', 'luong', 'tryLock', 'postgres'],
  // Kịch bản mượn màu của luồng HTTP — phải tự đặt tên đúng nghĩa (xem types.ts).
  flowLabels: {
    TOKEN: { vi: 'Giữ / lấy khoá', en: 'Hold / take lock' },
    QUERY: { vi: 'Xin khoá · đang chờ', en: 'Request lock · waiting' },
    ERROR: { vi: 'Vòng chờ (deadlock)', en: 'Wait cycle (deadlock)' },
    ACK: { vi: 'Nhận khoá sau khi được trả', en: 'Lock handed over' },
    INTERNAL: { vi: 'Trạng thái', en: 'State' },
  },
  lesson: {
    course: 'operating-systems',
    subject: 'OSG202',
    code: '6.1',
    slug: 'osg202-6-1-deadlock',
    title: { vi: 'Deadlock: điều kiện, phát hiện & phòng tránh', en: 'Deadlock: conditions, detection & prevention' },
  },
  nodes,
  edges,
  options: [
    {
      id: 'view',
      label: { vi: 'Tình huống', en: 'Situation' },
      defaultValue: 'lock',
      choices: [
        {
          value: 'lock',
          label: 'Deadlock xảy ra',
          fullLabel: 'Bốn điều kiện Coffman khép lại',
          color: '#f43f5e',
          hint: { vi: 'khoá chờ vô hạn: thường không lỗi, không log', en: 'unbounded locks: usually no error, no log' },
        },
        {
          value: 'fix',
          label: 'Phá vòng tròn',
          fullLabel: 'Thứ tự khoá, hạn chờ, bớt khoá',
          color: '#34d399',
          hint: { vi: 'chờ mà tay trắng thì vô hại', en: 'waiting while holding nothing is harmless' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] => (opts.view === 'fix' ? buildFix() : buildDeadlock()),
};
