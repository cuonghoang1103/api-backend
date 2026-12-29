# CT Language — đối chiếu web · desktop · iOS (parity) + hợp đồng API cho app iOS

Cập nhật 29/11/2026. Báo cáo đo đầy đủ trước đợt này nằm ở scratchpad phiên đồng bộ (`ctl-dong-bo.md`). Tệp này là
**nguồn duy nhất** trả lời ba câu: (1) tính năng nào có ở đâu, (2) dữ liệu nằm ở đâu, (3) app iOS gọi gì để thấy
đúng thứ web thấy. Thêm hoặc bớt tính năng language ở bất kỳ nền tảng nào thì phải sửa bảng ở mục 2.

## 1. Kiến trúc: ba nơi hiển thị

| Nơi | Cách hiển thị | Nội dung lấy từ |
|---|---|---|
| **Web** (Next.js) | Trang React dưới `frontend/src/app/language/**` | TS tĩnh trong `app/language/[code]/**` + API `/ielts/*`, `/ctlanguage/*`, `/my-language/*` (hệ cũ) |
| **Desktop** (Electron) | **Nhúng nguyên trang web** lúc dựng: alias `@` → `frontend/src`, bảng tuyến `desktop/src/renderer/features/web/dinhTuyenWeb.ts` | Giống web, nhưng **đóng băng tại lúc dựng app** |
| **iOS** (SwiftUI, `~/Downloads/ios-app`) | Màn native | `https://cuongthai.com/sach-hoc/**` (prebuild web `sach-hoc-xuat.mts`) + API `/ctlanguage/*`, `/ielts/*` + dữ liệu đóng gói trong app |

### ⚠️ Luật: sửa language ⇒ phát hành desktop

Desktop KHÔNG tải web lúc chạy. Mọi thay đổi dưới `frontend/src/app/language/**`, `frontend/src/components/sach-hoc/**`,
`frontend/src/components/language/**` và `frontend/src/lib/ctlanguage/**` chỉ tới người dùng desktop khi phát hành bản mới:

```bash
(cd desktop && npm run phat-hanh -- "mô tả ngắn")    # xem CLAUDE.md mục "Phát hành app desktop"
```

Chỉ sửa backend thì deploy là đủ: desktop gọi API thật. Ví dụ `/ielts/chuoi` trả chuỗi chung nên bản desktop cũ cũng
có chuỗi chung mà không cần phát hành.

**Thêm trang mới dưới `frontend/src/app/language`** ⇒ thêm tuyến vào `dinhTuyenWeb.ts` (tĩnh TRƯỚC động; trang dưới
`/language/:code/ielts/*` thì thêm cả bí danh `/ielts/*`). Nếu quên, test này sẽ đỏ:
`cd desktop && npx vitest run src/renderer/features/web/dinhTuyenWeb.test.ts` (ca "CT Language: mọi page.tsx…").
Trang không vẽ được trong app, như server component async của `/language/app/**`, thì trỏ tới `./TrangChiTrenWeb`
để hiện nút mở trên trình duyệt.

## 2. Bảng tính năng × nơi

✅ có · ⚠️ có nhưng khác hoặc thiếu · ❌ không có. Desktop = web tại thời điểm dựng.

| Tính năng | Web | Desktop | iOS | Nguồn dữ liệu | Ghi chú |
|---|---|---|---|---|---|
| Sách học IELTS T1–5, Giao tiếp, Dekiru, CH | ✅ | ✅ | ✅ | TS web → `/sach-hoc/*.json` (prebuild) | iOS ghi cứng danh sách khoá (`HocCTL.KHOA`) |
| Khoá `jp` (JLPT) | ✅ | ✅ | ❌ cố ý ẩn | `/sach-hoc/jp` | |
| 1000 câu nền (EN) | ✅ | ✅ | ✅ | TS web → `content/ctlanguage/cau-nen/en.json` (**tự sinh lúc dựng ảnh backend**) → `GET /ctlanguage/cau-nen` | Tiến độ: mục 3.2 |
| Luyện câu Dekiru (JA) | ✅ (khối `luyenCau` trong sách) | ✅ | ✅ | `dekiru/bai/luyenCau*.ts` → `ja.json` → cùng API | Web: tiến độ CHỈ ở localStorage (`dekiru-luyencau-v1`) — việc còn lại |
| Kho đề IELTS Nói + Viết (29/11) | ✅ `/ielts/kho-de` | ⚠️ tuyến có, cần phát hành bản mới | ❌ chưa có màn (API sẵn — mục 3.4) | JSON `content/ctlanguage/kho-ielts/{noi,viet}/` (Gemini soạn → máy kiểm → Claude soát) → `GET /ctlanguage/thi/kho-ielts/*` | Thẻ Nói = kịch bản giám khảo `ielts-noi-kho-NNN` (cấp `IELTS-NOI-KHO`, không vào `/noi/danh-muc`) |
| Thi máy IELTS L/R/W/S | ✅ 13 bộ | ✅ (+ tuyến `thi-may/noi` từ 29/11) | ✅ **13 bộ** (từ 29/11) | `thi-may/de/*.ts` + `BO_DE` → `content/ctlanguage/de-thi*/ielts-*` (**tự sinh lúc dựng ảnh**) | Lịch sử thi vẫn ở hai sổ (`/ielts/thi-may/luot` ↔ `/ctlanguage/thi/lich-su`) |
| Thi HSK / HSKK / JLPT | ❌ | ❌ | ✅ | `content/ctlanguage/de-thi/{hsk,jlpt}*` | 29/11: thêm cấp HSK5 (`SO_CAU_CHUAN` đã có HSK6 · HSK7-9 · HSKK-TRUNG, cấp chỉ vào `CAP_THEO_NN` khi có đề). Câu có tranh có thể mang `anhTen` + `anhPrompt` (CHƯA vẽ — app bỏ qua; chỉ khi ảnh đã lên R2 mới thêm trường URL, khuôn sẽ khai riêng) |
| Chuỗi ngày học | ✅ chuỗi CHUNG | ✅ chuỗi CHUNG | ⚠️ chưa đọc chuỗi chung | `GET /ctlanguage/chuoi` (mục 3.1) | Đợt này |
| Học từ vựng · podcast · sổ chuyên ngành · phát âm | ✅ | ✅ | ✅ | `/ctlanguage/tu-vung|podcast|so-chuyen-nganh|phat-am` | |
| Sổ từ + thẻ SM-2 + ngày học | ✅ | ✅ | ✅ | `/ctlanguage/so-tu` | SM-2 + giới hạn 200 free cài hai lần (TS ↔ Swift) |
| Ôn thẻ Dekiru (khối `onthe`) | ✅ | ✅ | ✅ | thẻ: `on-the.json`; trạng thái: localStorage ↔ UserDefaults | Tiến độ không đồng bộ |
| Thẻ từ IELTS `/ielts/the-tu` | ✅ | ✅ | ⚠️ | localStorage | |
| Từ điển đầy đủ, dịch AI, ngữ pháp CTL, cộng đồng, khám phá, bài AI, vòng quay, học qua video, chữ nền pinyin/IPA | ⚠️/❌ | ⚠️/❌ | ✅ | `/ctlanguage/*` | Web chỉ tra nhanh |
| Trò chơi (Câu Chữ · Tai Thính · Đối Đáp) + sổ nhớ Leitner | ✅ `/language/<nn>/tro-choi` (ja · zh · en, có menu) | ✅ tuyến (29/11, cần phát hành bản mới) | ⚠️ 5 trò cũ + Tai Thính; chưa sổ nhớ server, chưa Đối Đáp | `/ctlanguage/tro-choi` (mục 3.5) | iOS dựng Đối Đáp + nối sổ nhớ |
| ⭐ Cầu Hán Việt (JA/ZH, 29/11) | ✅ `/language/{ja,zh}/han-viet` + nút trên thẻ chữ Hán Dekiru | ⚠️ tuyến có, cần phát hành bản mới | ❌ chưa có màn (API sẵn — mục 3.6) | `content/ctlanguage/han-viet/` (Unihan + soạn tay, `scripts/ctlanguage-han-viet.mts`) → `GET /ctlanguage/han-viet` | Dữ liệu tĩnh, công khai, không CSDL |
| ✍️ Luyện viết chữ Hán tiếng Trung (ZH, 29/11) | ✅ `/language/zh/viet-chu` (đủ HSK 1–6 và nhóm 7–9, 3.000 chữ, 29/12) | ⚠️ tuyến có, cần phát hành bản mới | ❌ chưa có màn (API sẵn — mục 3.7, iPad + Pencil) | `content/ctlanguage/zh-net/` (Make Me a Hanzi, APL, `scripts/zh-net-tach.mjs`) → `GET /ctlanguage/zh-net` | Dữ liệu tĩnh, công khai; tiến độ web CHỈ ở localStorage |
| Nhận xét tuần CuongMini · Sổ lỗi IELTS · Sách gốc Dekiru · Tài liệu riêng IELTS | ✅ | ✅ | ❌ | `/ctlanguage/nhan-xet-tuan`, `/ielts/so-loi`… | |
| Trang kỹ năng cũ (vocab, grammar, roleplay, reading…) | ✅ | ✅ | ❌ | `/my-language/*` (hệ cũ) | Trùng `/ctlanguage/*`, cần quyết bỏ hay gộp |
| Trang chủ app `/language/app/**` | ✅ | ↗ mở trình duyệt | — | Server component | |
| Hồ sơ học (trình độ, mục tiêu) | ❌ | ❌ | ✅ | `/ctlanguage/me` | |
| Pro | ✅ | ✅ | ✅ IAP | `isProEffective` chung | |

## 3. Hợp đồng API cho app iOS

Mọi tuyến dưới đây cần `Authorization: Bearer <JWT>`. Khuôn trả về là `{ success, data }`.

### 3.1 Chuỗi ngày học CHUNG — `GET /api/v1/ctlanguage/chuoi`

Một ngày được tính là "có học" nếu **bất kỳ** nguồn nào ghi ngày đó (`src/services/ctlanguage/chuoiChungThuan.ts › NGUON_CHUOI`):

| `nguon` | Bảng | Ai ghi |
|---|---|---|
| `khoa` | `hoc_ngay` | web: học bài / bài tập sách học, câu nền (`/ielts/tien-do` kind `bai`/`baitap`), luyện nói ≥ 3 lượt (`/ielts/chuoi/ghi`); **app khi đẩy tiến độ câu nền (mục 3.2)** |
| `soTu` | `ctl_so_tu_muc` loai `ngay` | app: `KhoSoTu.danhDauHomNay` → `/ctlanguage/so-tu`; web: Học từ vựng / podcast / sổ CN; **máy chủ tự thêm khi web học lần đầu trong ngày** |
| `hoatDong` | `ctl_hoat_dong_ngay` | app: phút học ≥ 60 giây, thẻ ôn, gọi, thi |
| `onThe` | `ielts_vocab_reviews` | web: thẻ từ SRS |
| `thiMay` | `ielts_cdt_attempts` | web: thi máy IELTS |
| `thi` | `ctl_luot_thi` (đã nộp) | app: thi thử |

Trả về:

```json
{ "homNay": "2026-11-29", "chuoi": 3, "kyLuc": 12, "tongNgay": 40, "daHocHomNay": true,
  "ngay": [ { "day": "2026-11-16", "viec": 0, "nguon": [] }, …, { "day": "2026-11-29", "viec": 4, "nguon": ["khoa", "soTu"] } ] }
```

- `ngay` luôn có đủ 14 ô, từ cũ tới mới, ô cuối là hôm nay. Ngày tính theo giờ Việt Nam (UTC+7). Máy chủ đọc 400 ngày gần nhất.
- Hôm nay chưa học thì chuỗi vẫn được tính tới hôm qua, tức là chưa mất chuỗi cho tới hết ngày.
- Bản ghi `ngay` của sổ tay chấp nhận ngày tới "ngày mai VN" (máy ở múi giờ đi trước). Ngày xa hơn bị bỏ qua.
- Cache: `no-store`.

**iOS cần làm:**
1. Khi đã đăng nhập, mọi chỗ hiện chuỗi (màn chào, Học, widget, nhắc học, Live Activity) đọc tuyến này. Hiển thị
   `max(server.chuoi, KhoSoTu.chuoiNgay)` để không tụt số lúc chưa kịp đẩy sổ tay. Khách thì giữ số trên máy như cũ.
2. Gọi lại sau mỗi lần đồng bộ sổ tay hoặc đẩy tiến độ, và khi app trở lại tiền cảnh. Không cần gọi dày hơn.
3. Giữ `KhoSoTu.danhDauHomNay` như cũ, vì đó vẫn là một nguồn.

Web, desktop và bản iOS cũ: `GET /api/v1/ielts/chuoi?stage=<khoá>` nay trả **cùng con số chung** ở cấp đầu, kèm
`khoa: { stage, chuoi, kyLuc, tongNgay, daHocHomNay }` là chuỗi riêng của khoá đó.

### 3.2 Tiến độ câu nền lên máy chủ — `GET/POST /api/v1/ielts/tien-do`

Web đã lưu tiến độ "1000 câu nền" ở đây từ 28/11 (`app/language/[code]/cau-nen/useTienDoCauNen.ts`). App dùng **đúng
tuyến và khuôn đó**, thay cho `KhoCauNenCTL.swift` chỉ lưu trên máy (`Application Support/CauNenCTL/tien-do.json`).
Không cần migration: hai khoá dùng chung bảng `ielts_progress`.

| Ngôn ngữ | `stage` | Đơn vị N |
|---|---|---|
| en — 1000 câu nền | `caunen1` | số ngày (1–30) |
| ja — Luyện câu Dekiru | `dekirucau1` (mới 29/11) | số bài (1–10) |

Bản ghi (`kind` · `muc` · trường):

| kind | muc | Nghĩa |
|---|---|---|
| `bai` | `cnN-<bước>` | bước đã xong, `xong: true` |
| `baitap` | `cnN-kiem` | `diem` = % kiểm tra cuối (0–100) |
| `bai` | `cnN-kiem` | đã làm kiểm tra |
| `bai` | `cnN` | **đơn vị đã qua** (kiểm tra ≥ 80 %) |
| `kehoach` | `the-N` | `ghiChu` = thẻ ôn của MỌI câu trong đơn vị N, nén (dưới đây). Trần **6.000 ký tự** cho hai khoá này |

Đổi chặng iOS (`ChangCauNenCTL`) sang bước web:

| iOS | Web |
|---|---|
| `nghe` | `khung` + `nghe` |
| `viet` | `viet` |
| `nguoc` | `hieu` |
| `on` | `on` |
| `kiem-tra` | `kiem` |

Chiều kéo về: có `nghe` ⇒ `.nghe`, có `hieu` ⇒ `.nguoc`.

**Ngưỡng qua đơn vị: 80 %** (web). iOS đang dùng `XPCauNenCTL.diemDat = 0.7`, cần đổi thành 0.8, nếu không thì hai nơi
cho kết quả "đã qua" khác nhau.

**Mã câu ⇒ (N, số trong đơn vị):**
- `en-cn12-07` ⇒ N = 12, `so` = `07`. Web dùng id `cn12-07`, iOS chỉ thêm tiền tố `en-`.
- `ja-b3-1a2b3c4d` ⇒ N = 3, `so` = `1a2b3c4d`.

**Khuôn nén thẻ (`ghiChu`):** các thẻ nối bằng `|`, mỗi thẻ có dạng `so:h,han,d,s[,len]`.
- `h` là hộp Leitner 0–5.
- `han` là ngày đến hạn `yyyyMMdd`.
- `d` / `s` là số lần đúng / sai (cộng dồn).
- `len` là ngày gần nhất được lên hộp `yyyyMMdd`.

Ví dụ: `07:3,20261205,4,1,20261128|08:0,20261130,0,2`. Ngày tính theo **lịch máy người học**. Mã thuật toán là
`cau-nen/onLap.ts` (`ghiLuot`, `nenThe`, `moThe`, `gopThe`):
- **Đúng:** `d += 1`. Nếu `len ≠ hôm nay` thì `h = min(5, h+1)`, `len = hôm nay`, `han = hôm nay + KHOANG[h]`.
- **Sai:** `s += 1`, `h = 0`, bỏ `len`, `han = hôm nay + 1`.
- `KHOANG = [1, 1, 3, 7, 14, 30]`. "Đã thuộc" khi `h ≥ 3`.

iOS đang dùng SM-2 (`LichOn`) cho thẻ câu. Để hai nơi ra cùng một lịch ôn, **đổi thẻ câu nền sang Leitner** theo đúng
`onLap.ts` (khoảng 30 dòng, hàm thuần). Viết test Swift đối chiếu các ca ở `onLap.ts`. Thẻ từ của sổ tay vẫn giữ SM-2.

**Đồng bộ** (giống `useTienDoCauNen.ts`):
1. **Mở mục (đã đăng nhập):** gọi `GET /api/v1/ielts/tien-do?stage=caunen1` (hoặc `dekirucau1`) và gộp với bản trên máy:
   - bước và đơn vị đã qua: lấy hợp;
   - điểm kiểm tra: lấy cao nhất;
   - thẻ: `gopThe`, tức thẻ có nhiều lượt (`d+s`) hơn thắng, bằng nhau thì thẻ có `han` muộn hơn thắng.
2. **Xong một bước:** đẩy ngay `{ stage, kind: 'bai', muc: 'cnN-<bước>', xong: true }`.
3. **Kiểm tra:** đẩy cùng một lô `baitap cnN-kiem` (gửi **điểm cao nhất** máy biết, vì máy chủ ghi đè), `bai cnN-kiem` và,
   nếu ≥ 80, `bai cnN`.
4. **Chấm thẻ:** gom khoảng 1,5 giây rồi đẩy `kehoach the-N` cho **cả đơn vị** vừa đổi. Mỗi lô tối đa 200 mục.
5. **Khách:** lưu trên máy như cũ. Lúc đăng nhập thì làm bước 1 rồi đẩy lại mọi đơn vị có dữ liệu.
6. XP: web tính XP từ dữ liệu, không lưu riêng: `Σ min(d,6)×10 + số bước×20 + số đơn vị qua×100`. iOS nên tính theo
   cùng công thức để web và app khớp. `xpNgay` (XP hôm nay) có thể giữ trên máy.

Ghi `bai` / `baitap` tự động tính "hôm nay có học", nên chuỗi chung (mục 3.1) tăng mà không cần gọi thêm gì.

### 3.3 Đề IELTS — `GET /api/v1/ctlanguage/thi/danh-muc?nn=en` (tuyến sẵn có, không đổi khuôn)

- Từ 29/11, app có **đủ 13 bộ đề web**: mỗi bộ gồm `ielts-de-N` (L+R), `ielts-viet-de-N` (Writing) và `ielts-noi-de-N`
  (Speaking, `/ctlanguage/thi/noi/danh-muc`). Bộ đề mới thêm trên web sẽ tự lên app ở lần deploy backend kế tiếp.
- `N` là **mã ổn định**, không phải số đề web (`thiThuan.ts › soDeIeltsApp`). Lịch sử thi trỏ vào mã này nên không
  được đổi. App **hiện `ten`** (ví dụ "IELTS Academic · Đề 4", "… · Test đầu vào") và **giữ đúng thứ tự máy chủ trả**:
  máy chủ đã xếp theo `thuTu` = số bộ đề web, Test đầu vào đứng đầu. App không tự sắp theo id.
- Trường mới (tuỳ chọn) trong JSON đề: `thuTu?: number`. Codable bỏ qua được.
- Giọng nghe mới trong đề 9–12: `ca-nu`, `ca-nam`, `nz-nu`, `nz-nam`, `ie-nu`, `ie-nam`. App phát qua `/ielts/doc` như
  sách học đang làm. Cần kiểm `ClipSH` / `GiongSachHoc` có chuyển nguyên mã giọng lạ lên máy chủ không. Nếu app
  ánh xạ cứng 6 giọng uk/us/au thì phải thêm các mã này.

### 3.4 Kho đề IELTS Nói + Viết — `GET /api/v1/ctlanguage/thi/kho-ielts/*` (29/11/2026, công khai, không cần JWT)

- `GET /kho-ielts/noi?nhom=` ⇒ `{tong, nhom:[{id, ten, items:[{id, nhom, ten, tenVi, moTa, cueCard, deNoiId}]}]}`.
  `GET /kho-ielts/noi/:id` ⇒ thẻ đầy đủ (`part1`, `part2{cueCard,goiY,cauChot: string[]}`, `part3`, `mau[]` band 7 & 8 + `phanTich`,
  `soSanh78`, `tuNangBand`, `loiNguoiViet`, `deNoiId`). Khuôn: `src/services/ctlanguage/khoIeltsThuan.ts › TheNoiKho`.
- Thi thẻ với giám khảo AI: dùng nguyên luồng mục thi nói — `GET /ctlanguage/thi/noi/de/<deNoiId>`, `POST …/bat-dau`, chấm như đề
  `ielts-noi-de-N`. Cấp `IELTS-NOI-KHO` ⇒ lượt free tính riêng (1 thẻ/tuần), Pro không giới hạn. Kịch bản kho KHÔNG nằm trong
  `/noi/danh-muc` (app giữ nguyên danh sách 13 bộ).
- `GET /kho-ielts/viet?task=1|2` ⇒ `{tong, task1:[{id,ten,items}], task2:[…]}` (gom theo dạng). `GET /kho-ielts/viet/:id` ⇒
  đề đầy đủ: `figure`/`figure2` = số liệu để vẽ (khuôn `Figure` của web: line/bar/pie/table/process/map — không có ảnh),
  `moTaSo`, `danY`, `tuVung`, `mau[]` band 7 & 8 + `nhanXet`, `soSanh78`, `loiNguoiViet`. AI chấm bài tự viết:
  `POST /ielts/thi-may/cham-viet {bai, de, task, moTaHinh: moTaSo}` như phòng thi web.
- Kiểm kho: `npx tsx scripts/ctlanguage-kiem-kho-ielts.mts` + `npx tsx --test src/services/ctlanguage/khoIeltsThuan.test.ts`.

### 3.5 Trò chơi — `/api/v1/ctlanguage/tro-choi/*` (29/11/2026)

Đủ để phiên iOS dựng **Gấu Tai Thính** và **Gấu Đối Đáp** native, chung bảng điểm + sổ nhớ với web. Máy chủ:
`src/routes/ctlanguage.troChoi.routes.ts`; luật thuần `troChoiThuan.ts` (điểm) · `soNhoThuan.ts` (sổ nhớ) · `troChoiDeThuan.ts`
(đề + lọc ảnh). Web: `frontend/src/app/language/[code]/tro-choi/**` (`khung.ts` là bản tham chiếu cho Swift).

**a) Luật điểm (`GAME_CTL`, `GET /danh-muc` trả đúng bảng này).** App gửi `POST /diem` như các trò cũ.

| Mã | Tên | `diemMoiCau` | `thuongChang` | `cauMoiGiay` | Điểm một câu |
|---|---|---|---|---|---|
| `tai-thinh` | Gấu Tai Thính | 25 | 0 | 1,5 | 10 + combo×2 (trần +10) + 5 nếu đáp < 3 s |
| `doi-dap` | Gấu Đối Đáp | 30 | 0 | 1 | 10 + combo×2 (trần +10) + 5 nếu còn > 50% giờ (+5 bậc NÓI — chừa sẵn, chưa dựng) |

- Cả hai nhận đủ 3 chế độ `vuot-chang` · `60-giay` · `thach-dau`. Tai Thính "Ôn 12 từ" gửi `vuot-chang` với `chang: 0`.
- Đối Đáp `vuot-chang`: 3 tim, 5 câu/chặng, cứ 3 chặng +1 tim, KHÔNG thưởng điểm chặng; gửi `chang` = số chặng đã qua.
- Giờ một câu Đối Đáp: `clamp(6 + 0,09 × số ký tự các lựa chọn (bỏ furigana), 7, 14)` s × `max(0,6, 1 − 0,07·(chặng − 1))`
  (60 giây: hệ số 1), +1,5 s nếu câu có giọng đọc. Hết giờ = sai.

**b) Sổ nhớ dùng chung mọi trò — `GET|PUT /so-nho` (cần JWT).** Dùng lại bảng `ctl_so_tu_muc` (`loai = 'nho'`,
`khoa = '<nn>|<k>'`) — **không có migration**. Tuyến `/so-tu` lọc bỏ loại này (sổ tay app cũ không thấy).

- Thẻ: `{k, h, han, s, capNhat}` — `k` khoá thẻ, `h` hộp 0–5, `han` ISO hạn ôn, `s` số lần sai, `capNhat` ISO lúc trả lời.
- **Khoá `k` theo CHỮ, không theo nguồn** (một từ gặp ở Dekiru, chủ đề hay "Từ thông dụng" là MỘT thẻ):
  - từ: `w:<khoá chữ>` — en: chữ thường, gộp khoảng trắng; ja/zh: nguyên chữ (NFC, trim). iOS đang lưu tạm UserDefaults
    `"<nn>:<chữ>"` ⇒ gửi `nn` + `k = "w:" + khoá chữ`. ≤ 90 ký tự, không có `|`.
  - câu Đối Đáp: Dekiru giữ id gốc `q:b1-np-trac-nghiem:0`; thư viện ngữ pháp `q:<id điểm>:<i>` (đúng `id` của `/doi-dap`).
- Luật hộp (`soNhoThuan.ts › traLoi`, vectơ thử ở `soNhoThuan.test.ts`): đúng ⇒ `h = min(5, max(1, h+1))`, hẹn
  `[_, 10 phút, 1, 3, 7, 16 ngày][h]`; sai ⇒ `h = 1`, hẹn 10 phút, `s + 1`. Câu làm lại trong cùng ván sau khi sai KHÔNG ghi
  "đúng". Thách đấu: không xếp theo sổ (giữ seed thuần) nhưng vẫn ghi đúng/sai.
- Xếp đề mọi ván (`xepTheoSoNho`): tới hạn (hộp thấp trước, hạn sớm trước) → trộn mới ~2 ôn : 1 mới → chưa tới hạn.
  Sai ⇒ chèn lại sau 3 câu (tối đa 2 lần/ván).
- `PUT /so-nho {nn, muc:[≤ 500 thẻ]}` (POST cùng nghĩa) ⇒ `{nn, daGhi, boQua, moc, loi[], soLoi}`. **`capNhat` mới hơn
  thắng theo từng thẻ** (bằng ⇒ giữ bản cũ; tương lai > 2 phút bị kéo về giờ máy chủ). Không gộp theo `han`: sai thì hạn
  lùi về 10 phút, gộp "hạn xa nhất" sẽ nuốt mất lần sai mới nhất. Trần 30.000 thẻ/người ⇒ thẻ mới vượt trần vào `loi`
  (`CTL_SO_NHO_DAY`).
- `GET /so-nho?nn=&tu=<mốc>&gioiHan=` ⇒ `{nn, muc:[…], moc, conNua}` (≤ 2.000/lần, mốc là chuỗi số). Lưu `moc` theo
  (tài khoản, nn); `conNua` ⇒ kéo tiếp. `moc` của PUT chỉ để tham khảo — sau khi đẩy thì KÉO lại theo mốc đang giữ.
- Khách: lưu máy; đăng nhập ⇒ đẩy cả sổ khách (giữ `capNhat`), rồi kéo về, rồi xoá sổ khách (web: `khung.ts › dongBoSoNho`).
  Sổ mỗi tài khoản nằm riêng trên máy. Thẻ cũ thiếu `capNhat` ⇒ suy `han − khoảng của hộp`.
- Xoá tài khoản xoá sạch (chung bảng `ctl_so_tu_muc`).

**c) Đề.** Tất cả công khai, nội dung tĩnh, `Cache-Control: public, max-age=3600`.

- `GET /bo-anh/:nn` ⇒ `{nn, phienBan, bo:[{ma, ten, moTa, anh, soTu, soChonAnh}], tu:[{k, chu, doc, nghia, anh, cap, loai,
  chonAnh, bo:[ma]}]}` — mọi từ CÓ ẢNH hiện được của kho chủ đề (`chu-de-tu/`) + bộ bổ sung (`tu-vung/`, mã `bs-*`), đã lọc
  `loai-anh.json`. Ảnh: `https://media.cuongthai.com/hoc/hinh/<anh>.webp`. Đo 29/11: en 62 bộ / 1.589 từ (1.575 chọn-ảnh được),
  zh 49 / 1.187, ja 49 / 1.220. **Trò chọn ảnh chỉ bật bộ có `soChonAnh ≥ 8`**; chỉ lấy từ `chonAnh` làm đề và mồi nhử.
- `GET /tu-dien/:nn/tro-choi?n=&anh=1` (bộ "Từ thông dụng" sẵn có): nay mỗi mục kèm `anh`/`anhUrl` (null nếu không có ảnh
  hợp trò chọn ảnh); `anh=1` ⇒ chỉ bốc từ có ảnh.
- Dekiru Bài 1–10 (ja): web đóng gói sẵn `du-lieu/dekiru-b1-10.json` (683 từ) + `du-lieu/dekiru-doi-dap-b1-10.json`
  (509 câu, 71 câu `hd` hỏi–đáp có `noi`), sinh bằng `node scripts/tro-choi-sinh-de.mjs` từ `public/sach-hoc/dekiru/on-the.json`
  (`--kiem` để soát lệch). iOS lấy từ `on-the.json` mà app đã có, dùng đúng luật lọc trong script (`cauNoi`, `hd`).
- `GET /doi-dap/:nn?cap=A1,A2` ⇒ `{nn, capCo:[{cap, ten, soCau}], cap:[…], cau:[{id, cap, tieuDe, h, lc[3–4], da, gt}]}` —
  câu trắc nghiệm ĐÃ SOẠN của thư viện ngữ pháp (không tự sinh mồi nhử). Bỏ trống `cap` ⇒ cấp đầu. Đo: en 765 câu A1–C1,
  zh 1.087 HSK1–6, ja 1.512 N5–N1. Câu có chỗ trống (`___`/`＿`) ⇒ không đọc đề; sau khi đáp đọc câu đã điền đáp án.
- Gấu Đối Đáp, kiểu "Hỏi – đáp" (chỉ ja): đề là câu `noi` (đọc to giọng `ja-nu`), lựa chọn là câu đáp; kiểu "Ngữ pháp" gồm
  mọi câu. Sai / hết giờ ⇒ hiện câu đúng + `gt` (bỏ `**`), đọc câu đúng (bỏ qua nếu đáp án là tiếng Việt), dừng chờ "Tiếp tục"
  (60 giây: tự sang sau 2,4 s).

**d) Ảnh không dùng được — `GET /loai-anh`** (tệp soát tay `content/ctlanguage/tro-choi/loai-anh.json`).

- `anh[]` (`{anh, ly, ghiChu}`): ảnh vẽ sẵn chữ đáp án / nghĩa (32 ảnh `ai-dk*` Dekiru, soát bằng mắt 29/11) ⇒ **KHÔNG hiện
  ở mọi trò** (Câu Chữ chỉ hiện nghĩa, màn kết hiện ô chữ) và từ đó không vào trò chọn ảnh.
- `tu.<nn>[]` (`{chu}`) + `loaiTu.<nn>[]` (tiền tố loại từ, chữ thường: "từ để hỏi", "phó từ", `pron`, `part`…) ⇒ từ trừu
  tượng: ảnh vẫn hiện, nhưng không làm đề / mồi nhử trò chọn ảnh.
- Luật áp (`hopTroAnh`, vectơ ở `troChoiDe.test.ts`): so chữ sau khi bỏ `（…）`, gộp khoảng trắng, chữ thường. iOS: tải
  `/loai-anh` khi mở sảnh (nhớ đệm), áp cho Dekiru + sổ tay + "Từ thông dụng"; `/bo-anh` đã lọc sẵn.
- Sửa danh sách: thêm dòng vào tệp JSON ⇒ deploy (không cần dựng app). `troChoiDe.test.ts` kiểm khuôn.

**e) Mồi nhử Tai Thính** (`khung.ts › chonMoi`): 3 từ `chonAnh` khác chữ, khác nghĩa (chữ thường), khác ảnh, khác cách
đọc; ưu tiên cùng bộ. Bậc theo hộp của TỪNG từ: hộp 0–1 nghe + thấy chữ → chọn ảnh · hộp 2 chỉ nghe → chọn ảnh · hộp 3+
thấy ảnh → chọn chữ. Từ vừa sai luôn về bậc dễ nhất ("Gặp lại").

### 3.6 ⭐ Cầu Hán Việt — `GET /api/v1/ctlanguage/han-viet` (29/11/2026, công khai, không cần JWT)

Tính năng "một chữ, ba ngôn ngữ" cho người Việt học Nhật + Trung. Dữ liệu tĩnh nằm trong repo, mọi tuyến trả
`Cache-Control: public, max-age=3600`, giới hạn 180 lần/phút/IP. Khuôn dữ liệu: `src/services/ctlanguage/hanVietThuan.ts`.
Nguồn và giấy phép: `content/ctlanguage/han-viet/NGUON.md`.

| Tuyến | Trả về (`data`) |
|---|---|
| `GET /ctlanguage/han-viet` (không tham số) | `{ tongQuan: { phienBan, soChu, soChuCaHai, soTuGhep, banGia: TuGhep[], motPhan: TuGhep[], mau: TuGhep[], chuBanGia: NhomChu[] } }` |
| `GET /ctlanguage/han-viet?tim=…` (≤ 40 ký tự) | `{ tim, kieu: 'chu'\|'kana'\|'hv'\|'latin', chu: NhomChu[] (≤ 12), tuGhep: TuGhep[] (≤ 60), tongTuGhep }` |
| `GET /ctlanguage/han-viet/:chu` (≤ 8 chữ, URL-encode) | `{ chu: NhomChu[], tuGhep: TuGhep[] (≤ 60, dễ → khó), tongTuGhep }` · 400 `CTL_HV_KHONG_CHU` (không có chữ Hán) · 404 (chữ không có trong kho) |

**`?tim=` tra được bốn kiểu.** Cả ba dạng 経 / 经 / 經 đều ra cùng một nhóm.

- Chữ Hán bất kỳ dạng: `経`, `经济`, `經濟`.
- Âm Hán Việt có dấu: `kinh tế`, `hoà bình` (gõ `hòa` cũng được).
- Kana: `けいざい`, `ケイ`.
- Latin không dấu Việt: vừa là pinyin, vừa là âm HV không dấu, ví dụ `jingji`, `jīngjì`, `kinh te`.

**NhomChu (một nhóm chữ)**

```
{ k: "經"                    // khoá = phồn thể
  ja?: ["経"], zh?: ["经"]   // dạng Nhật / giản thể (có thể nhiều: 发 ∈ 發 + 髮)
  hv: ["kinh"]               // chữ thường, âm chính đứng đầu; [] + quocTu = chữ Nhật tự tạo (込)
  hvNguon: "sua"|"dekiru"|"unihan"|"quoc-tu"
  canSoat?: true             // âm chỉ có từ Unihan, chưa soát ⇒ app PHẢI ghi "chưa soát tay"
  nghia?, en?, py?: [], on?: [], kun?: [], jlpt?: "N3", hsk?: "2", net?: 11
  bg?: { loai: "ban-gia"|"mot-phan", ja, zh, vi? } }   // cảnh báo cấp một chữ (机, 走, 娘, 湯, 床…)
```

**TuGhep (một từ ghép chung)**

```
{ ja: "経済", jaDoc?: "けいざい", jlpt?, zh: "经济", py?: "jīng jì", hsk?, hv: "KINH TẾ"
  nghiaJa?, nghiaZh?, gc?
  dc?: "ban-gia"|"mot-phan"|"giong"
  tay?, hvChuaSoat? }
```

- `dc` vắng nghĩa là CHƯA soát nghĩa. App **không được** hiện từ đó là "giống nhau". Web ghi nhãn "Chưa soát nghĩa" và
  hiện nghĩa riêng của từng bên.
- `ban-gia` và `mot-phan` luôn có đủ `nghiaJa` + `nghiaZh` (test chặn).

**Gợi ý màn iOS** (bám màn web `frontend/src/app/language/[code]/han-viet/page.tsx`)

- Ô tra, đợi người dùng ngừng gõ 250 ms rồi mới gọi.
- Thẻ chữ ba cột Nhật · Trung · Hán Việt. Cột của ngôn ngữ đang học đứng đầu.
- Danh sách từ ghép có nhãn đối chiếu. Chạm vào một từ thì gọi tra từ điển `/ctlanguage/tu-dien/:nn/tra` sẵn có.
- Trang mở đầu dùng `tongQuan`, gồm bạn giả, chữ đơn dễ nhầm, khác một phần và nhóm "học một lần dùng hai thứ tiếng".
- Font: Nhật `lang=ja` (Hiragino Mincho), Trung `lang=zh-Hans` (Songti) để nét chữ đúng vùng.
- Liên kết sâu trên web: `/language/ja/han-viet?c=経`. Thẻ chữ Hán của Dekiru dẫn vào đây.

**Kiểm**

- `npx tsx scripts/ctlanguage-han-viet.mts --kiem`
- `npx tsx --test src/services/ctlanguage/hanViet.test.ts src/routes/ctlanguage.hanViet.routes.test.ts`

### 3.7 ✍️ Luyện viết chữ Hán tiếng Trung — `GET /api/v1/ctlanguage/zh-net` (29/11/2026, công khai, không cần JWT)

Luyện viết **theo nét** 3.000 chữ giản thể HSK 3.0 (cấp 1–6, nhóm 7–9 chia 4 phần; cấp 5–9 thêm 29/12/2026): xem thứ tự nét (hoạt hình) → tô theo nét mờ (chấm từng
nét) → viết từ trí nhớ. Dữ liệu nét tĩnh trong repo (`content/ctlanguage/zh-net/hsk-<cấp>.json`), nguồn + giấy phép
ở `content/ctlanguage/zh-net/NGUON.md`: **Make Me a Hanzi / hanzi-writer-data — Arphic Public License**. Pinyin, âm
Hán Việt, nghĩa ghép lúc chạy từ Cầu Hán Việt (mục 3.6). Giới hạn 300 lần/phút/IP. Dịch vụ: `src/services/ctlanguage/zhNet.ts`.

| Tuyến | Cache | Trả về |
|---|---|---|
| `GET /ctlanguage/zh-net` | 1 giờ | `data: { dinhDang: "hanzi-writer", heToaDo: { canh: 1024, yHuongLen: true, bienDoi }, cap: [{ cap: "1", ten: "1", soChu: 300 }, …, { cap: "7-9-4", ten: "7–9 · phần 4/4", soChu: 300 }], ghiCong }` (hiện `ten`, gửi `cap`) |
| `GET /ctlanguage/zh-net/cap/:cap` (`1`–`6`, `7-9-1`–`7-9-4`, nhận cả `hsk2`) | 1 giờ | `data: { cap, chu: [{ c, soNet, py: [], hv: [], nghia, en }], ghiCong }` đúng thứ tự HSK · 400 `CTL_ZH_NET_CAP` |
| `GET /ctlanguage/zh-net/cap/:cap/net` | 1 ngày | **không bọc** `success/data`: nguyên tệp `{ _banQuyen, cap, soChu, thieu: [], chu: { "<chữ>": NetChu } }` (0,6–0,9 MB, gzip 260–370 KB) — app tải MỘT lần mỗi cấp, luyện ngoại tuyến |
| `GET /ctlanguage/zh-net/chu/:chu` (đúng 1 chữ, URL-encode) | 1 ngày | **không bọc**: `NetChu & { cap }` — đúng `CharacterJson` của hanzi-writer · 400 `CTL_ZH_NET_CHU` · 404 (ngoài 3.000 chữ HSK ⇒ lùi `GET /my-language/hanzi-stroke/:chu?lang=zh`, đủ 9.500 chữ, cùng khuôn) |

**NetChu (một chữ)**

```
{ strokes: ["M 350 571 Q 380 593 … Z", …]   // đường BAO từng nét (đa giác kín, tô fill), ĐÚNG thứ tự viết
  medians: [[[x,y], [x,y], …], …]            // đường TIM từng nét, điểm đầu = chỗ đặt bút, theo chiều viết
  radStrokes: [0, 1]                         // chỉ số nét thuộc bộ thủ (tô màu riêng — móc trí nhớ); có thể []
  cap: "1" }                                 // chỉ ở /chu/:chu
```

- Hệ toạ độ **1024 × 1024, trục y HƯỚNG LÊN**: vẽ cần `scale(1,-1) translate(0,-900)`, tức `y_màn = 900 − y`
  (SwiftUI/CoreGraphics: `CGAffineTransform(a:1,b:0,c:0,d:-1,tx:0,ty:900)` rồi co về cạnh ô).
- `strokes.length === medians.length` luôn đúng (script `--kiem` + test chặn).

**Đặc tả màn iOS (iPad + Apple Pencil)** — bám web `frontend/src/app/language/[code]/viet-chu/page.tsx`, dùng chung
logic với hanzi-writer (`HanziWriterBox`):

- **Lưới chọn chữ**: thanh HSK (lấy `cap[].ten` từ `GET /`) + ô tìm (chữ · pinyin không dấu · âm HV · nghĩa). Ô chữ hiện chữ + `py[0] · hv[0]`;
  xanh ✓ = đã nhớ, cam = đã viết. Mở chữ: thẻ trái ô viết (cạnh 320–420 pt trên iPad), phải pinyin + 🔊 (TTS `zh-CN`),
  âm Hán Việt IN HOA, nghĩa (`nghia` ?? `en`), số nét, ≤ 4 từ ghép (`GET /ctlanguage/han-viet/:chu`, lọc `zh` chứa chữ).
- **Chặng 1 · Xem nét**: lần lượt từng nét — vẽ `medians[i]` thành nét dày (~ 128 đơn vị) có `strokeEnd` chạy 0 → 1
  (~ 0,6–1 s/nét, nghỉ 180 ms), CẮT (clip) bởi `strokes[i]` ⇒ ra đúng hình nét bút lông. Nét bộ thủ màu riêng.
- **Chặng 2 · Tô theo**: hiện cả chữ mờ (outline). Người viết một nét ⇒ **chấm ngay** nét đang chờ `i`:
  lấy mẫu lại nét người viết và `medians[i]` thành N điểm cách đều (web dùng hanzi-writer `leniency: 1.35`; tự cài thì
  N = 10, chuẩn hoá về khung 1024), so (a) khoảng cách trung bình điểm-điểm, (b) điểm đầu / điểm cuối (đúng CHIỀU
  viết), (c) độ dài tương đối. Đạt ⇒ tô đặc `strokes[i]`, sang nét `i+1`; không đạt ⇒ nháy đỏ, đếm 1 lần sai; sai 3
  lần cùng nét ⇒ chớp gợi ý nét đúng (`showHintAfterMisses: 3`). Nét đúng hình nhưng SAI THỨ TỰ = sai (đúng thứ tự là
  điều cần học). Hiện "Nét đúng k/n · nét sai m".
- **Chặng 3 · Nhớ & viết**: như chặng 2 nhưng KHÔNG có chữ mờ. Xong chữ với ≤ 1 lần sai ⇒ đánh dấu **đã nhớ**.
- **Pencil**: chỉ nhận `UITouch.type == .pencil` khi người dùng bật "Chỉ dùng bút" (mặc định nhận cả ngón tay); lấy
  `coalescedTouches` cho nét mịn; tắt cuộn trong ô viết; độ dày nét mực theo `force` (không ảnh hưởng chấm).
- **Ngoại tuyến**: tải `/cap/:cap/net` một lần (ETag/`max-age` 1 ngày), lưu đĩa; lưới đọc `/cap/:cap` (nhẹ).
- **Ghi công bắt buộc (APL)**: ở cuối màn hoặc trang Giới thiệu — "Nét chữ: Make Me a Hanzi (hanzi-writer-data) —
  © Arphic Technology 1999, Arphic Public License." (trường `ghiCong`).
- **Tiến độ**: web hiện lưu localStorage `ctl:zh-viet-chu:v1` = `{ "<chữ>": { nho, sai, lan } }` (luật ở
  `frontend/src/lib/ctlanguage/zhNetTienDo.ts`). CHƯA có tuyến đồng bộ máy chủ — xem mục 5.
- Liên kết sâu web: `/language/zh/viet-chu?cap=2&c=爱`.

**Kiểm**

- `node scripts/zh-net-tach.mjs --kiem` (từng chữ khớp gói nguồn, giấy phép nguyên văn)
- `npx tsx --test src/routes/ctlanguage.zhNet.routes.test.ts frontend/src/lib/ctlanguage/zhNetTienDo.test.ts`

## 4. Nguồn dữ liệu tự sinh (không còn chạy tay)

| Dữ liệu app | Sinh từ | Lệnh | Khi nào chạy |
|---|---|---|---|
| `content/ctlanguage/cau-nen/{en,ja}.json` | `cau-nen/du-lieu/ngayN.ts`, `dekiru/bai/luyenCau*.ts` | `npx tsx scripts/xuat-cau-nen.mts` | **Tự chạy** lúc dựng ảnh backend (`Dockerfile.backend`, trước `npm run build`). Nên chạy tay rồi commit để repo khớp |
| `content/ctlanguage/de-thi/ielts-*.json`, `de-thi-noi/ielts-noi-*.json` | `thi-may/de/*.ts` + `BO_DE` | `npx tsx scripts/ctlanguage-ielts-tu-web.mts` | Như trên |
| `/sach-hoc/**` | sách học TS | `frontend/scripts/sach-hoc-xuat.mts` | `prebuild` của frontend |
| `tro-choi/du-lieu/dekiru-*.json` (web) | `public/sach-hoc/dekiru/on-the.json` | `node scripts/tro-choi-sinh-de.mjs` | Chạy TAY sau khi sửa thẻ Dekiru, rồi commit (`--kiem` soát lệch) |

- Kiểm lệch mà không ghi: thêm `--kiem` vào hai lệnh đầu (lệch thì thoát 1).
- `phienBan` của câu nền chỉ đổi khi nội dung đổi.
- Script lỗi ở bước dựng ảnh thì **không chặn deploy**: ảnh giữ bản đã commit (bản này đã qua test), log hiện ⚠.
- `public/sach-hoc/cau-nen/*` (prebuild `cau-nen-kiem --xuat`) **chưa client nào đọc**. Giữ lại để kiểm, hoặc sau này
  cho app đọc thẳng thay cho API.

## 5. Việc còn lại (chưa làm ở đợt 29/11)

- Luyện viết chữ HSK (mục 3.7): màn iOS iPad/Pencil; tuyến đồng bộ tiến độ (`nho/sai/lan`) lên máy chủ + đưa chữ
  hay sai vào ôn tập; desktop phát hành bản có tuyến `viet-chu`.
- iOS: làm theo mục 3.1–3.3 (phiên iOS).
- Web: Luyện câu Dekiru (`components/sach-hoc/nhat/LuyenCau.tsx`) vẫn chỉ lưu localStorage. Cần chuyển sang
  `dekirucau1` theo khuôn mục 3.2. Khó ở chỗ kho hiện khoá theo NỘI DUNG câu (`khoaCau`), cần đổi sang mã `ja-bN-<băm>`.
- Gộp lịch sử thi (`ielts_cdt_attempts` ↔ `ctl_luot_thi`).
- Đồng bộ ôn thẻ Dekiru, thẻ từ IELTS, podcast, và trạng thái "khó / đã biết" của Học từ vựng.
- Web đọc và ghi `/ctlanguage/me`. Quyết hệ `my-language` cũ. Thêm manifest khoá cho iOS (bỏ `HocCTL.KHOA` ghi cứng).
- Desktop: phát hành bản mới để có tuyến `thi-may/noi` và trò chơi (mục 1, nay có thêm `tro-choi/doi-dap`).
- Trò chơi: thách đấu trên web; 4 trò iOS còn lại lên web (Chạy Ghép Câu → Thư Pháp → Bếp Gấu → Canh Trời); bậc NÓI của Đối
  Đáp; soát tay ~800 ảnh Fluent Emoji còn lại (đợt 29/11 mới soát ảnh `ai-*` + ảnh OCR thấy chữ); iOS làm mục 3.5.

## 6. Kiểm

```bash
npx tsx --test src/services/ctlanguage/chuoiChungThuan.test.ts src/services/ctlanguage/thiNoiThuan.test.ts src/services/ctlanguage/thiThuan.test.ts
WORK_DB_TEST=1 npx tsx --test src/services/ctlanguage/chuoiChung.db.test.ts src/services/ctlanguage/thi.db.test.ts
npx tsx scripts/xuat-cau-nen.mts --kiem && npx tsx scripts/ctlanguage-ielts-tu-web.mts --kiem
npx tsx --test src/services/ctlanguage/troChoiThuan.test.ts src/services/ctlanguage/soNhoThuan.test.ts src/services/ctlanguage/troChoiDe.test.ts
WORK_DB_TEST=1 npx tsx --test src/services/ctlanguage/soNho.db.test.ts src/services/ctlanguage/troChoi.db.test.ts src/services/ctlanguage/soTuDongBo.db.test.ts
node scripts/tro-choi-sinh-de.mjs --kiem
(cd desktop && npx vitest run src/renderer/features/web/dinhTuyenWeb.test.ts)
```
