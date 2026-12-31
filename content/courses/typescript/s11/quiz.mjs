/**
 * TypeScript · Chương 11 · Quiz Chương 11 (10 câu tình huống về gõ kiểu backend Node/Express). Slug giữ: typescript-11-5-quiz (→ 10 câu, 04/11/2026).
 * Dữ kiện đã chạy thật (Node 22.23.3, tsc 7.0.2) trong demo11. Đáp án rải: A ×3 (1,5,9) · B ×3 (2,6,10) · C ×2 (3,7) · D ×2 (4,8).
 */
export default {
  title: 'Chapter 11 check — 10 scenario questions|||Kiểm tra Chương 11 — 10 câu tình huống',
  slug: 'typescript-11-5-quiz',
  type: 'QUIZ',
  isFreePreview: false,
  description: 'Mười câu tình huống về Chương 11: gõ kiểu backend Node/Express — handler (params/query/body), response có kiểu, envelope kết quả API + lỗi, và tầng config/service. Đo thật tsc 7.0.2 + Node 22.23.3.',
  content: `
<div class="ml-en"><span class="eyebrow">Chapter 11 · Check</span><h2>Chapter 11 check</h2>
<p class="lead">Ten scenarios on typing a Node/Express backend — handlers, typed responses, the API envelope, and the config/service layers. Every message comes from a real run (Node 22.23.3, tsc 7.0.2).</p></div>
<div class="ml-vi"><span class="eyebrow">Chương 11 · Kiểm tra</span><h2>Kiểm tra Chương 11</h2>
<p class="lead">Mười tình huống về gõ kiểu một backend Node/Express — handler, response có kiểu, envelope API, và tầng config/service. Mọi thông báo từ lần chạy thật (Node 22.23.3, tsc 7.0.2).</p></div>
`,
  quiz: {
    timeLimitSeconds: 900,
    passingScore: 70,
    questions: [
      {
        question: 'A handler is typed Handler<{ id: string }>, and its body reads req.params.labId. What does tsc say?|||Một handler kiểu Handler<{ id: string }>, và thân nó đọc req.params.labId. tsc nói gì?',
        options: [
          'TS2339 because labId is absent from params|||TS2339 vì params thiếu labId',
          'No error because params has type any|||Không lỗi vì params có kiểu any',
          'TS2322 because id is a string|||TS2322 vì id là chuỗi',
          'TS18048 because params may be undefined|||TS18048 vì params có thể là undefined',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured (demo11/ts-11-1/wrongparam): TS2339. A typed request is a contract — the handler can only read the params the route declares, so a typo becomes a compile error instead of a run-time undefined.|||VI: Đo thật (demo11/ts-11-1/wrongparam): TS2339. Một request có kiểu là một hợp đồng — handler chỉ đọc được các param route khai, nên một lỗi gõ thành một lỗi biên dịch thay vì một undefined lúc chạy.',
      },
      {
        question: 'What does Handler<P, Q, B, T> carry?|||Handler<P, Q, B, T> mang gì?',
        options: [
          'Path, method, headers and body|||Đường dẫn, method, header và body',
          'Params, query, body and response|||Params, query, body và response',
          'Query, cookies, body and status|||Query, cookie, body và mã trạng thái',
          'Params, headers, status and response|||Params, header, mã trạng thái và response',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo11/ts-11-1): the handler is a plain function; its four generics carry the params, query, body and response type so the compiler checks the body against the route. The real @types/express is the same shape with more overloads.|||VI: Đo thật (demo11/ts-11-1): handler là một hàm thường; bốn generic của nó mang params, query, body và kiểu response để trình biên dịch kiểm thân với route. @types/express thật cùng dáng với nhiều overload hơn.',
      },
      {
        question: 'A handler’s response type is Booking (with seats: number). res.json sends seats as a string. What does tsc say?|||Kiểu response của một handler là Booking (seats: number). res.json gửi seats là một string. tsc nói gì?',
        options: [
          'No error because json accepts any value|||Không lỗi vì json nhận mọi giá trị',
          'TS2339 because seats is missing|||TS2339 vì thiếu seats',
          'TS2322 because seats must be numeric|||TS2322 vì seats phải là số',
          'TS2741 because seats is required|||TS2741 vì seats là bắt buộc',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Measured (demo11/ts-11-2/wrongbody): TS2322. When the response type is part of the handler, res.json checks the shape — the server cannot send a value the route did not declare, so the response and its client stay in step.|||VI: Đo thật (demo11/ts-11-2/wrongbody): TS2322. Khi kiểu response là một phần của handler, res.json kiểm dáng — máy chủ không gửi được một giá trị route không khai, nên response và client của nó bám nhau.',
      },
      {
        question: 'In the lesson model, Lab requires code and seats. What does tsc say for const reply: Lab = { code } before res.json(reply)?|||Trong mô hình của bài, Lab bắt buộc có code và seats. tsc báo gì với const reply: Lab = { code } trước khi gọi res.json(reply)?',
        options: [
          'No error because seats is optional|||Không lỗi vì seats là tuỳ chọn',
          'TS2339 because code is missing|||TS2339 vì thiếu code',
          'TS2353 because code is an extra field|||TS2353 vì code là trường thừa',
          'TS2741 because seats is missing|||TS2741 vì thiếu seats',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: Measured (demo11/ts-11-2/practice): TS2741. Together with the wrong-type check (TS2322), the typed response guarantees every field the route promises is present and correct.|||VI: Đo thật (demo11/ts-11-2/practice): TS2741. Cùng với phép kiểm sai-kiểu (TS2322), response có kiểu bảo đảm mọi trường route hứa đều có và đúng.',
      },
      {
        question: 'How is ApiResult<T> typed?|||ApiResult<T> được gõ kiểu thế nào?',
        options: [
          'A discriminated union with ok as the tag|||Union phân biệt bằng trường ok',
          'An object with both data and error|||Object chứa cả data và error',
          'A value of T with exceptions for errors|||Giá trị kiểu T, lỗi thì ném exception',
          'A promise resolving to data or error|||Promise trả về data hoặc error',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured (demo11/ts-11-3): ApiResult<T> is { ok: true; data: T } | { ok: false; error }. It is the Chapter 5 discriminated union applied to a whole API — one shape, tagged by ok, that the client narrows.|||VI: Đo thật (demo11/ts-11-3): ApiResult<T> là { ok: true; data: T } | { ok: false; error }. Nó là discriminated union của Chương 5 áp cho cả một API — một dáng, gắn nhãn theo ok, mà client thu hẹp.',
      },
      {
        question: 'A function reads r.data on an ApiResult<Booking> without checking r.ok. What does tsc say?|||Một hàm đọc r.data trên một ApiResult<Booking> mà không kiểm r.ok. tsc nói gì?',
        options: [
          'No error because data is optional|||Không lỗi vì data là tuỳ chọn',
          'TS2339 because the error branch lacks data|||TS2339 vì nhánh lỗi thiếu data',
          'TS2322 because data may be null|||TS2322 vì data có thể là null',
          'TS18048 because r may be undefined|||TS18048 vì r có thể là undefined',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Measured (demo11/ts-11-3/wrongbranch): TS2339. The discriminant forces the narrowing — you must handle the failure before you touch the success, so a client cannot silently ignore an endpoint’s errors.|||VI: Đo thật (demo11/ts-11-3/wrongbranch): TS2339. Nhãn ép phép thu hẹp — bạn phải xử lý thất bại trước khi chạm thành công, nên một client không âm thầm bỏ qua lỗi của một endpoint.',
      },
      {
        question: 'What does a typed error branch in ApiResult give you?|||Một nhánh error có kiểu trong ApiResult cho bạn gì?',
        options: [
          'A string message shared by every error|||Thông báo dạng chuỗi chung cho mọi lỗi',
          'A status code inferred from the request|||Mã trạng thái suy ra từ request',
          'A checked code and message on r.error|||Mã và thông báo được kiểm kiểu trên r.error',
          'An exception thrown by the response parser|||Exception do bộ phân tích response ném ra',
        ],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: The error branch has its own typed shape (a code and a message), so a client can switch on the code and show the message, and the compiler checks every error carries both — no stringly-typed errors, no guessing.|||VI: Nhánh error có dáng có kiểu riêng (một code và một message), nên một client switch theo code và hiện message, và trình biên dịch kiểm mọi lỗi mang cả hai — không lỗi kiểu-chuỗi, không đoán.',
      },
      {
        question: 'A Config has readonly fields. A module writes cfg.port = 3000. What does tsc say?|||Một Config có các trường readonly. Một module viết cfg.port = 3000. tsc nói gì?',
        options: [
          'No error because cfg is mutable|||Không lỗi vì cfg có thể sửa',
          'TS2339 because port is missing|||TS2339 vì thiếu port',
          'TS2322 because port must be a string|||TS2322 vì port phải là chuỗi',
          'TS2540 because port is readonly|||TS2540 vì port là readonly',
        ],
        correctIndex: 3,
        points: 1,
        explanation: 'The readonly modifier prevents assignment through cfg, producing TS2540. Type annotations are erased at runtime. Runtime immutability requires separate measures such as Object.freeze.|||Modifier readonly chặn phép gán qua cfg và gây TS2540. Chú thích kiểu bị xoá lúc chạy. Muốn bất biến lúc chạy cần cơ chế riêng như Object.freeze.',
      },
      {
        question: 'A service returns store.find(...) from a Booking[] but declares its return as Booking. With strictNullChecks on, what does tsc report?|||Dịch vụ trả store.find(...) từ Booking[] nhưng khai báo kiểu trả về Booking. Khi bật strictNullChecks, tsc báo gì?',
        options: [
          'TS2322 because find can return undefined|||TS2322 vì find có thể trả undefined',
          'No error because find returns a Booking|||Không lỗi vì find trả về Booking',
          'TS2339 because store lacks find|||TS2339 vì store thiếu find',
          'TS18047 because find returns null|||TS18047 vì find trả null',
        ],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Measured (demo11/ts-11-4/practice): TS2322. A service’s signature must match reality — Array.find may return undefined, so promising a plain Booking is a lie the compiler catches. The honest type is Booking | undefined, and the caller guards the miss.|||VI: Đo thật (demo11/ts-11-4/practice): TS2322. Chữ ký của một service phải khớp thực tế — Array.find có thể trả undefined, nên hứa một Booking thuần là một lời nói dối trình biên dịch bắt. Kiểu trung thực là Booking | undefined, và người gọi chặn trường hợp trượt.',
      },
      {
        question: 'In this chapter, how is the Express surface modelled so the examples run with tsc and Node?|||Trong chương này, bề mặt Express được mô hình hoá thế nào để ví dụ chạy với tsc và Node?',
        options: [
          'With @types/express in each demo project|||Dùng @types/express trong từng dự án demo',
          'With local Req, Res and Handler types|||Dùng các kiểu Req, Res và Handler cục bộ',
          'With an Express server running in each test|||Dùng server Express chạy trong từng phép thử',
          'With untyped request and response objects|||Dùng object request và response không định kiểu',
        ],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: The chapter uses a tiny typed model — Req, Res, Handler — that mirrors @types/express exactly, so every example type-checks with tsc 7.0.2 and runs with Node, while teaching the real handler/response/envelope patterns.|||VI: Chương dùng một mô hình kiểu nhỏ — Req, Res, Handler — phản chiếu @types/express đúng dáng, nên mọi ví dụ kiểu-kiểm với tsc 7.0.2 và chạy với Node, trong khi dạy đúng các mẫu handler/response/envelope thật.',
      },
    ],
  },
};
