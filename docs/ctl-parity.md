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
| Thi máy IELTS L/R/W/S | ✅ 13 bộ | ✅ (+ tuyến `thi-may/noi` từ 29/11) | ✅ **13 bộ** (từ 29/11) | `thi-may/de/*.ts` + `BO_DE` → `content/ctlanguage/de-thi*/ielts-*` (**tự sinh lúc dựng ảnh**) | Lịch sử thi vẫn ở hai sổ (`/ielts/thi-may/luot` ↔ `/ctlanguage/thi/lich-su`) |
| Thi HSK / HSKK / JLPT | ❌ | ❌ | ✅ | `content/ctlanguage/de-thi/{hsk,jlpt}*` | |
| Chuỗi ngày học | ✅ chuỗi CHUNG | ✅ chuỗi CHUNG | ⚠️ chưa đọc chuỗi chung | `GET /ctlanguage/chuoi` (mục 3.1) | Đợt này |
| Học từ vựng · podcast · sổ chuyên ngành · phát âm | ✅ | ✅ | ✅ | `/ctlanguage/tu-vung|podcast|so-chuyen-nganh|phat-am` | |
| Sổ từ + thẻ SM-2 + ngày học | ✅ | ✅ | ✅ | `/ctlanguage/so-tu` | SM-2 + giới hạn 200 free cài hai lần (TS ↔ Swift) |
| Ôn thẻ Dekiru (khối `onthe`) | ✅ | ✅ | ✅ | thẻ: `on-the.json`; trạng thái: localStorage ↔ UserDefaults | Tiến độ không đồng bộ |
| Thẻ từ IELTS `/ielts/the-tu` | ✅ | ✅ | ⚠️ | localStorage | |
| Từ điển đầy đủ, dịch AI, ngữ pháp CTL, cộng đồng, khám phá, bài AI, vòng quay, học qua video, chữ nền pinyin/IPA | ⚠️/❌ | ⚠️/❌ | ✅ | `/ctlanguage/*` | Web chỉ tra nhanh |
| Trò chơi | ⚠️ nguyên mẫu `/tro-choi` | ✅ tuyến (29/11) | ✅ | `/ctlanguage/tro-choi` | |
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

## 4. Nguồn dữ liệu tự sinh (không còn chạy tay)

| Dữ liệu app | Sinh từ | Lệnh | Khi nào chạy |
|---|---|---|---|
| `content/ctlanguage/cau-nen/{en,ja}.json` | `cau-nen/du-lieu/ngayN.ts`, `dekiru/bai/luyenCau*.ts` | `npx tsx scripts/xuat-cau-nen.mts` | **Tự chạy** lúc dựng ảnh backend (`Dockerfile.backend`, trước `npm run build`). Nên chạy tay rồi commit để repo khớp |
| `content/ctlanguage/de-thi/ielts-*.json`, `de-thi-noi/ielts-noi-*.json` | `thi-may/de/*.ts` + `BO_DE` | `npx tsx scripts/ctlanguage-ielts-tu-web.mts` | Như trên |
| `/sach-hoc/**` | sách học TS | `frontend/scripts/sach-hoc-xuat.mts` | `prebuild` của frontend |

- Kiểm lệch mà không ghi: thêm `--kiem` vào hai lệnh đầu (lệch thì thoát 1).
- `phienBan` của câu nền chỉ đổi khi nội dung đổi.
- Script lỗi ở bước dựng ảnh thì **không chặn deploy**: ảnh giữ bản đã commit (bản này đã qua test), log hiện ⚠.
- `public/sach-hoc/cau-nen/*` (prebuild `cau-nen-kiem --xuat`) **chưa client nào đọc**. Giữ lại để kiểm, hoặc sau này
  cho app đọc thẳng thay cho API.

## 5. Việc còn lại (chưa làm ở đợt 29/11)

- iOS: làm theo mục 3.1–3.3 (phiên iOS).
- Web: Luyện câu Dekiru (`components/sach-hoc/nhat/LuyenCau.tsx`) vẫn chỉ lưu localStorage. Cần chuyển sang
  `dekirucau1` theo khuôn mục 3.2. Khó ở chỗ kho hiện khoá theo NỘI DUNG câu (`khoaCau`), cần đổi sang mã `ja-bN-<băm>`.
- Gộp lịch sử thi (`ielts_cdt_attempts` ↔ `ctl_luot_thi`).
- Đồng bộ ôn thẻ Dekiru, thẻ từ IELTS, podcast, và trạng thái "khó / đã biết" của Học từ vựng.
- Web đọc và ghi `/ctlanguage/me`. Quyết hệ `my-language` cũ. Thêm manifest khoá cho iOS (bỏ `HocCTL.KHOA` ghi cứng).
- Desktop: phát hành bản mới để có tuyến `thi-may/noi` và trò chơi (mục 1).

## 6. Kiểm

```bash
npx tsx --test src/services/ctlanguage/chuoiChungThuan.test.ts src/services/ctlanguage/thiNoiThuan.test.ts src/services/ctlanguage/thiThuan.test.ts
WORK_DB_TEST=1 npx tsx --test src/services/ctlanguage/chuoiChung.db.test.ts src/services/ctlanguage/thi.db.test.ts
npx tsx scripts/xuat-cau-nen.mts --kiem && npx tsx scripts/ctlanguage-ielts-tu-web.mts --kiem
(cd desktop && npx vitest run src/renderer/features/web/dinhTuyenWeb.test.ts)
```
