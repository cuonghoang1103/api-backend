# CuongMini: chọn model và lượt theo ngày — hợp đồng API

Máy chủ: `src/services/cuongMini/luotModel.ts`. Bảng số nằm trong mã, đổi bằng env `CUONGMINI_LUOT_PRO` (20), `CUONGMINI_LUOT_PRO2` (20), `CUONGMINI_LUOT_MAX` (10).

| Người dùng | `cuongmini-3.11` | `cuongmini-pro` | `cuongmini-pro-2` | `cuongmini-max` |
|---|---|---|---|---|
| Khách | có (khung chat), chỉ chống spam | mời đăng nhập | mời đăng nhập | mời đăng nhập |
| Tài khoản thường, email đã xác thực | có | 20 câu/ngày | 20 câu/ngày | 10 câu/ngày |
| Pro, admin | có | không giới hạn | không giới hạn | không giới hạn |

Ngày tính theo giờ Việt Nam. Khung chat và gia sư bài học dùng chung một sổ cho mỗi model. Khung bài học luôn cần đăng nhập, kể cả 3.11.

## 1. Gửi câu hỏi
`POST /api/v1/ai/chat`, `POST /api/v1/courses/lessons/:id/ai/ask-stream`, `POST /api/v1/courses/lessons/:id/ai/ask`

- `model`: một trong bốn mã trên. Mã lạ được coi như thiếu.
- `hoiKhiHet: true`: client có màn "hết lượt". Có cờ này thì máy chủ trả lỗi ở mục 3; không có (app cũ đã cài) thì lượt đó tự chạy 3.11 và báo qua khung `model`, như trước nay.
- Thiếu `model`: khung chat dùng 3.11. Gia sư bài học: tài khoản thường dùng 3.11, Pro giữ mức chất lượng cũ (app cũ không bị tụt).

**Ảnh và tệp.** 3.11 chỉ nhận chữ. Lượt có ảnh hoặc tệp mà chọn 3.11 thì máy chủ tự chạy ở `cuongmini-pro-2` và trừ một câu của Pro 2 (Pro không trừ), khung `model` báo `reason: "nang_bac_tep"`. Hết lượt Pro 2 thì trả `HET_LUOT_MODEL` với `data.model = "cuongmini-pro-2"`; khách nhận `MODEL_CAN_DANG_NHAP`. Khung chat và gia sư bài học cùng luật. Client đổi sang Pro 2 trước khi gửi cũng được, kết quả như nhau.

**Câu trả lời có sẵn.** Chip gợi ý trong bài trả từ kho chung (`cached: true`) thì KHÔNG trừ lượt, kể cả khi model đó đã hết lượt. Khung `done` vẫn có `luot` để cập nhật số.

## 2. Xem lượt còn lại
`GET /api/v1/ai/luot-model` (không bắt đăng nhập)

```json
{ "success": true, "data": {
  "khach": false, "voHan": false, "canXacThucEmail": false, "tinhLaiLuc": "2026-12-23T17:00:00.000Z",
  "model": [ { "id": "cuongmini-3.11", "gioiHan": null, "con": null, "canDangNhap": false },
             { "id": "cuongmini-max", "gioiHan": 10, "con": 7, "canDangNhap": false } ],
  "duLieu": { "tienDo": false, "lichSuThi": false } } }
```
`null` là không giới hạn. `duLieu`: CuongMini chưa đọc tiến độ học và lịch sử thi, nên hai cờ là `false`.

## 3. Không chạy được model đã chọn
Trả JSON trước khi mở SSE, chỉ khi có `hoiKhiHet: true`. Dạng `{ success: false, message, code, data }`.

| HTTP | `code` | Khi nào |
|---|---|---|
| 401 | `MODEL_CAN_DANG_NHAP` | khách chọn Pro, Pro 2, Max |
| 403 | `MODEL_CAN_XAC_THUC_EMAIL` | tài khoản chưa xác thực email |
| 429 | `HET_LUOT_MODEL` | hết số câu của model đó |
| 429 | `HET_NGAN_DUNG_THU` | lượt dùng thử hôm nay của cả web đã hết; không phải người này dùng hết 20 câu |

`data`: `{ model, gioiHan, con, tinhLaiLuc, conDung: ["cuongmini-3.11", …] }`. `conDung` là các model người này còn hỏi được ngay.
App iOS: `message` không nhắc nâng cấp; giao diện cũng không hiện nút nâng cấp.

## 4. Khung SSE
- Khung `model` (đã có): `{ type:'model', requested, effective, fellBack, reason }`. Cổng AI hỏng giữa chừng thì `effective` là `cuongmini-3.11` và lượt không bị trừ.
- Khung `done` có thêm `model` (mã đã thật sự trả lời) và `luot: { model, con, gioiHan }` của model người dùng chọn. Tuyến `/ai/ask` trả cùng hai trường trong `data`.

## 5. Link trong câu trả lời
Máy chủ không gửi danh sách thẻ. Câu trả lời là Markdown với link đã kiểm: khung chat dùng `https://cuongthai.com/courses/<slug>`, `…/learn?lessonId=<id>`, `/code-lab/<track>/<bài>`, `/exam/<id>`, `/roadmap/<slug>`, `/dev-lab?sim=…`, `/simulation?scenario=…`; gia sư bài học dùng đường tương đối cùng dạng. Muốn vẽ thẻ thì nhận link nội bộ trong chữ.

## 6. Khách đăng nhập giữa chừng
Cuộc trò chuyện của khách KHÔNG chuyển sang tài khoản.
