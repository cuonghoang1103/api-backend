# Bot Messenger fanpage "Cuong Hoang Tech" (11/12/2026)

Bot AI trả lời tự động tin nhắn Messenger của fanpage https://facebook.com/cuonghoangtech, chạy trong backend
cuongthai.com. Người nhắn hỏi về cuongthai.com / CT Work / CT Language ⇒ AI trả lời ngắn gọn (≤ ~6 câu), đúng dữ kiện;
không chắc hoặc ngoài phạm vi ⇒ chuyển cho admin. **Mặc định TẮT** (`FB_BOT_ENABLED`).

## Kiến trúc

```
Meta ──POST /api/v1/fb/webhook──▶ express.raw (index.ts, TRƯỚC express.json)
                                   └▶ routes/fbBot.routes.ts: kiểm X-Hub-Signature-256 (HMAC-SHA256 FB_APP_SECRET trên THÂN GỐC,
                                      timing-safe) ⇒ 200 NGAY ⇒ setImmediate(xuLyWebhook)
services/fbBot/
  xuLy.ts       quyết định cho từng sự kiện (xếp hàng THEO NGƯỜI, không đọc-ghi chồng)
  thuan.ts      hàm thuần: chữ ký, chuẩn hoá chữ, khớp FAQ, ý "gặp người thật", đoán vi/en, câu soạn sẵn, tách tin, gỡ Markdown
  traLoiAi.ts   prompt RIÊNG kênh Messenger + gọi llmComplete({ purpose: 'fb_page_bot' })
  graph.ts      Send API v21.0 (typing_on + RESPONSE), token ở header Authorization, timeout 10 s, log lỗi gọn
  kho.ts        trạng thái cuộc trò chuyện (bảng fb_bot_threads) + đếm tin/ngày cả trang (fb_bot_daily_usage)
services/kienThucCuongThai/   KIẾN THỨC DÙNG CHUNG (bot này + CuongMini web sau này)
  tomTatCot()      bản cốt lõi ~2.300 ký tự, tĩnh
  kienThucDayDu()  cốt lõi + chi tiết + phần ĐỘNG từ DB (khoá học đã xuất bản ⇒ https://cuongthai.com/courses/<slug>,
                   bảng giá gói Pro trong pro_plans), cache 1 giờ; DB hỏng ⇒ vẫn trả phần tĩnh
```

Thứ tự quyết định cho một tin của người nhắn (`xuLy.ts`):

1. `delivery` / `read` / `reaction`, tin của chính trang ⇒ bỏ.
2. **Echo** (`is_echo`): của chính bot (metadata `cuongthai_fb_bot`, mid bot đã gửi, hoặc `app_id` = `FB_APP_ID`) ⇒ bỏ ·
   app trong `FB_BOT_IGNORE_ECHO_APP_IDS` ⇒ bỏ · đến trong **15 s** (`FB_BOT_ECHO_GRACE_SEC`) sau tin người nhắn / tin bot
   ⇒ coi là trả lời TỰ ĐỘNG của Meta (câu FAQ, tin chào) ⇒ bỏ · còn lại = **admin trả lời tay ⇒ bot im 12 giờ** cho cuộc đó
   (mỗi tin admin gia hạn lại).
3. Trùng `mid` (Meta gửi lại) ⇒ bỏ.
4. Khớp **ĐÚNG** một trong 4 câu FAQ của trang (sau khi bỏ dấu/dấu câu/hoa thường) ⇒ **im** (Meta đã trả lời):
   "CT Work là gì?", "CT Language học được gì?", "cuongthai.com có những gì?", "Mình cần hỗ trợ / báo lỗi". Thêm câu:
   `FB_BOT_FAQ_EXTRA="Câu 1|Câu 2"`. Câu dài hơn có chứa FAQ ⇒ vẫn trả lời.
5. Đang tạm im ⇒ im.
6. Ý **"gặp admin / người thật / talk to a human"** ⇒ xác nhận MỘT lần (kèm kênh hỗ trợ) rồi **im 24 giờ**.
   "Ad ơi cho mình hỏi…" KHÔNG bị coi là xin gặp người (cần động từ "gặp / nói chuyện / liên hệ…").
7. Trần: **20 tin bot/giờ/người**, **400 tin bot/ngày cả trang** (giờ VN). Vượt ⇒ câu "admin sẽ trả lời" MỘT lần/giờ rồi im.
8. Chỉ có tệp (ảnh, file…) ⇒ câu "admin sẽ xem" (không gọi AI). Nhãn dán / nút like ⇒ im.
9. Còn lại ⇒ `typing_on` ⇒ hỏi AI với kiến thức + 10 tin gần nhất ⇒ gỡ Markdown ⇒ tách tin > 1900 ký tự ⇒ gửi.
   AI lỗi / chạm trần tiền / trả rỗng / lộ prompt ⇒ **câu dự phòng "admin sẽ trả lời sớm"** — không bao giờ im lặng.
   Model đánh dấu `[[ADMIN]]` (hoàn tiền, lỗi tài khoản, hợp tác, giá đặc biệt…) ⇒ gỡ dấu, gửi câu, log `fb-bot: câu hỏi cần admin`.

Câu soạn sẵn có bản tiếng Việt / tiếng Anh (đoán theo dấu tiếng Việt + từ thường gặp). Câu AI theo ngôn ngữ người hỏi.

## Model: `fb_page_bot` = `gpt-6-luna`, effort `low`

Câu trả lời ngắn, chỉ dựa trên kiến thức soạn sẵn, không ảnh, không cần suy luận sâu — nhưng phải viết tiếng Việt tự nhiên
và không bịa. `gpt-6-luna` là model "nhẹ" đang chạy thật ở các việc cùng hạng (`work_digest`, `study_plan`, `du_an_duyet`):
sổ cổng ~0,85× `gpt-6-sol`, đúng ngang bài thử. Là GPT ⇒ đi modelapi, không qua gwai/rambo ⇒ giá đoán được; qua trần tiền
`budget.ts` như việc tương tác (cắt ở trần cứng). Không chọn `gpt-5.6-luna` (rẻ hơn nhiều) vì đo 18/10 nó chậm 177–299 s.
Ước ~3–4k token vào + ~250 ra ≈ 0,005 $/tin ⇒ trần 400 tin/ngày ≈ ≤ 2 $/ngày. Đổi không cần deploy:
`LLM_MODEL_FB_PAGE_BOT=…`, `LLM_EFFORT_FB_PAGE_BOT=…`. Mỗi lượt ghi sổ `interview_llm_call_log` (feature `chat`, không user).

⚠️ Công tắc tổng "bảo trì CuongMini" cũng chặn việc này ⇒ bot gửi câu dự phòng.

## Biến môi trường (`/opt/cuonghoangdev/.env` trên VPS — compose nạp bằng `env_file`)

| Biến | Bắt buộc | Ý nghĩa |
|---|---|---|
| `FB_BOT_ENABLED` | — | `1`/`true` mới trả lời. Mặc định tắt. |
| `FB_PAGE_ACCESS_TOKEN` | ✅ để trả lời | Page access token. |
| `FB_APP_SECRET` | ✅ | Kiểm chữ ký. Thiếu ⇒ `POST` trả 503. |
| `FB_VERIFY_TOKEN` | ✅ | Chuỗi tự đặt cho bước xác minh webhook. Thiếu ⇒ `GET` trả 503. |
| `FB_APP_ID` | tuỳ chọn | App ID — nhận ra echo của chính bot chắc chắn hơn. |
| `FB_BOT_MAX_PER_HOUR` / `FB_BOT_MAX_PER_DAY` | tuỳ chọn | Trần 20 / 400. |
| `FB_BOT_FAQ_EXTRA` | tuỳ chọn | Câu FAQ thêm, ngăn bằng `|`. |
| `FB_BOT_IGNORE_ECHO_APP_IDS` | tuỳ chọn | `app_id` của công cụ tự động khác (ngăn bằng `,`) — echo của chúng không làm bot im. |
| `FB_BOT_ECHO_GRACE_SEC` | tuỳ chọn | Mặc định 15. |

Thêm/sửa biến ⇒ tạo lại container backend (`docker compose -p cuonghoangdev up -d --no-build backend` với env đã nạp) hoặc deploy.

## Chủ trang tự làm (Claude không làm thay được)

1. https://developers.facebook.com → **My Apps → Create App** → loại **Business** → đặt tên (vd "Cuong Hoang Tech Bot").
2. Trong app: **Add product → Messenger** → **Messenger API Settings**.
3. **Access tokens → Add or remove Pages** → chọn trang Cuong Hoang Tech → **Generate token** ⇒ chép vào `FB_PAGE_ACCESS_TOKEN`.
4. **App settings → Basic**: chép **App Secret** ⇒ `FB_APP_SECRET`; App ID ⇒ `FB_APP_ID`.
5. Tự đặt một chuỗi ngẫu nhiên dài ⇒ `FB_VERIFY_TOKEN`. Đặt cả 4 biến (chưa bật `FB_BOT_ENABLED`) vào `/opt/cuonghoangdev/.env`, deploy
   (hoặc tạo lại container backend).
6. **Webhooks → Configure**: Callback URL `https://cuongthai.com/api/v1/fb/webhook`, Verify token = `FB_VERIFY_TOKEN` ⇒
   **Verify and save** (backend trả `hub.challenge`).
7. Đăng ký các trường (subscribe) cho trang: **`messages`**, **`messaging_postbacks`**, **`message_echoes`**.
8. **App Review → xin quyền `pages_messaging`** (kèm mô tả + video quay bot trả lời). ⚠️ Trước khi được duyệt, bot CHỈ
   nhận/trả lời tin của người có vai trò trong app (Admin/Developer/Tester) — người lạ nhắn sẽ không tới webhook.
9. Bật: `FB_BOT_ENABLED=1` ⇒ tạo lại container backend.

Giữ nguyên 4 câu hỏi gợi ý đã bật trong Meta Business Suite — bot tự im khi người nhắn bấm đúng các câu đó.
Nếu bật thêm **tin chào tự động / tin vắng mặt** trong Business Suite: echo của chúng thường đến trong vài giây nên rơi vào
khoảng grace. Nếu thấy bot tự im sau tin tự động, xem log `fb-bot: admin trả lời tay` để lấy `app_id` rồi đưa vào
`FB_BOT_IGNORE_ECHO_APP_IDS`.

## Bật / tắt / cho bot nói lại sớm

- Tắt khẩn: `FB_BOT_ENABLED=0` + tạo lại container. Webhook vẫn trả 200 (Meta không gỡ webhook), không ai được trả lời.
- Bot đang im một cuộc vì admin trả lời: tự nói lại sau 12 giờ kể từ tin admin cuối. Muốn sớm hơn (trên VPS, cẩn thận):
  `UPDATE fb_bot_threads SET paused_until = NULL WHERE psid = '<psid>';`

## Thử

```bash
npx tsx --test src/services/fbBot/fbBot.test.ts          # 23 phép: chữ ký, verify GET, echo, handoff, FAQ, trần, tách tin, AI lỗi…
WORK_DB_TEST=1 DATABASE_URL=postgresql://…localhost…/csdl_test npx tsx --test src/services/fbBot/kho.db.test.ts
curl -s -o /dev/null -w "%{http_code}" https://cuongthai.com/api/v1/fb/webhook   # 403 (hoặc 503 nếu chưa đặt FB_VERIFY_TOKEN) — KHÔNG 404
```

Thử thật trước khi App Review: dùng tài khoản Facebook có vai trò trong app, nhắn trang ⇒ log backend có `fb-bot: …`.
Smoke-test deploy có `fb/webhook` trong danh sách của `deploy.sh` (deploy-nha.sh đọc danh sách từ đó).

## Riêng tư

Log chỉ ghi 4 ký tự cuối PSID, không ghi nội dung tin, không ghi token. Lịch sử 10 tin gần nhất mỗi cuộc nằm ở
`fb_bot_threads.history` (để AI hiểu ngữ cảnh).

**Xoá dữ liệu (12/12/2026, cho App Review):** người nhắn gõ "xoá dữ liệu của tôi" / "delete my data" (`thuan.ts › muonXoaDuLieu`)
⇒ `kho.xoa(psid)` xoá HẲN bản ghi rồi mới xác nhận, không lưu lại gì (echo mang `METADATA_BOT` nên không tạo bản ghi mới).
Cuộc không hoạt động `NGAY_GIU_DU_LIEU` = 90 ngày bị xoá tự động (`xuLy.ts › donDinhKy`, chạy kèm sự kiện, tối đa 6 giờ/lần).
Chính sách công khai: https://cuongthai.com/chinh-sach-bao-mat#facebook-messenger — URL này dùng làm **Privacy Policy URL** và
**User data deletion → Data deletion instructions URL** (`#xoa-du-lieu-messenger`) trong App settings › Basic. Đổi hành vi ⇒ sửa cả trang đó.
