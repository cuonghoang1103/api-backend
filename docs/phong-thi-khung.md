# Khung phòng thi dùng chung

Từ 23/12/2026 web có MỘT phòng thi: `/exam/phong/<mã lượt>`. Phần giao diện (`KhungThi`) không biết gì về API, nên bài thi
cuối khoá của trang Chứng nhận dùng lại được nguyên khung. Tài liệu này là hợp đồng giữa khung và nơi gọi.

## Giao diện: `frontend/src/components/phongThi/KhungThi.tsx`

```tsx
<KhungThi
  L="vi"                       // 'vi' | 'en'
  tieuDe="Docker, thi cuối khoá"
  tenGon={{ ngan: 'Docker', ky: null }}   // thanh trên ở điện thoại, giữ dưới 12 ký tự
  luot={{ id, cheDo: 'thi', batDau, hetHan, gioMayChu }}   // hetHan null = không đồng hồ
  cau={cau}                    // CauPhong[], xem dưới; KHÔNG kèm đáp án
  dau={{ traLoi, co, viTri }}  // bài đã lưu để làm tiếp
  duongThoat="/certificates"
  luu={async (bai) => {}}      // gọi sau mỗi thay đổi (gộp 0,6 giây); ném lỗi = khung giữ bản trên máy rồi thử lại
  nop={async (bai) => '/certificates/ket-qua/12'}          // trả đường trang kết quả
  // tuỳ chọn
  kiem={async (cauId, chon) => ketQua}   // chỉ truyền khi luyện: có nút "Kiểm tra" từng câu
  khiRoi={(lan) => {}}                   // mỗi lần rời cửa sổ, lan = tổng số lần
  loiNhac="Thi trực tuyến, không có người giám sát."
  on={{ hoi, daHoi, dich, lamLai }}      // CHỈ phòng ôn: đề Anh Việt, tra từ, hiện đáp án, làm lại. Không truyền khi đang thi
  phai={{ mo, rong, noiDung }}           // CHỈ phòng ôn: cột phải (bình luận, CuongMini)
  nutDuoi={<>nút mở cột phải ở điện thoại</>}
  duoiCau={(cau, viTri, daXem) => null}
  nutCau={(cau, viTri) => null}
/>
```

- `bai = { traLoi: { [cauId]: number[] }, maCode: { [cauId]: string }, co: number[], viTri }`; lúc nộp thêm `tinHieu: { blurCount, auto }`.
- `CauPhong` (`frontend/src/lib/phongThi/api.ts`): `{ id, kind: 'MCQ' | 'CODE', prompt, imageUrl, options: [{ text }], selectCount, multiSelect, points, language, starterCode, expectedOutput }`.
  `prompt` và `options[].text` là HTML hoặc "EN|||VI". Câu CODE hiện ô gõ mã.
- `KetQuaCau = { dung: boolean | null, dapAn: number[], giaiThich: string | null, chon: number[] }`; `dung: null` = câu chưa có đáp án.
- Khung tự lo: đồng hồ theo giờ máy chủ, tự nộp đúng một lần khi hết giờ, danh sách câu, đánh dấu, phím tắt, cỡ chữ, nền, ngôn ngữ, toàn
  màn hình, mất mạng, hộp hỏi trước khi nộp, ẩn thanh web, ẩn CuongMini khi `cheDo` là `thi`.
- Máy chủ trả 409 khi nộp (đã nộp ở tab khác, hoặc máy chủ đã tự thu bài) thì khung chuyển tới `/exam/attempt/<luot.id>`. Nơi gọi có trang
  kết quả riêng thì bắt 409 trong `nop` và trả đường của mình.
- Bọc bằng `<NgonNguPhong value={setL}>` (`./ngonNgu`) để nút đổi ngôn ngữ trong phòng có tác dụng.

## Máy chủ: phần thuần dùng lại được

- `src/services/exam/moPhong.ts`: `bocDe` (rút theo nhóm có trọng số), `chiaTheoTrongSo`, `locTraLoi` (lọc câu trả lời gửi lên), `chamPaperFe`
  (chấm một `PaperFe`, `diemDat` do nơi gọi đặt, vd 8 trên thang 10), `thongKe` (theo chương), `tronMang`, `taoRand`.
- `src/services/exam/thoiGianLam.ts`: `thoiGianLamGiay` (máy chủ tự tính thời gian làm).
- Mẫu đầy đủ một nguồn: `src/services/exam/phong.service.ts` (`layPhong`, `kiemPhong`, `nopPhong`).

`de.thamKhao: true` (cũng có ở `exam.thamKhao` của kết quả) nghĩa là đáp án đọc tự động từ ảnh, chưa có người soát: **không dùng lượt đó để
cấp chứng nhận**.

Nơi gọi phải tự giữ ba luật ở máy chủ: không gửi đáp án trước khi nộp; quá `hetHan` + 90 giây thì chỉ nhận bản đã lưu; nộp hai lần
cùng lúc thì lần sau nhận 409. `PaperFe` chụp cả câu lẫn đáp án vào lượt, nên sửa kho câu sau đó không làm hỏng bài đã thi.

## API phòng thi FPTU

| Đường | Việc |
|---|---|
| `GET /exams/subjects` | Mỗi môn một dòng: tên hai ngôn ngữ, kỳ, nhóm, hình, số FE, PE, PT |
| `GET /exams/subjects/mine` | Điểm cao nhất mỗi môn, lượt đang dở, ngày thi đã đặt |
| `GET /exams/subjects/:ma/papers` | Đề của một môn, kỳ mới trước, có điểm và lượt dở của người học |
| `PUT /exams/ngay-thi` | `{ ma, ngay, loai }`, `ngay: null` để bỏ. Lưu trong preferences |
| `GET /exams/attempts/lich-su` | Mọi lượt, mới trước, có lý do khi không có điểm |
| `GET /exams/attempts/:id/phong` | Nạp phòng thi cho mọi kiểu lượt |
| `GET /exams/anh/:ma` | Ảnh trang đề đã xoá đáp án in sẵn, mã có chữ ký; chỉ trả ảnh gốc sau khi nộp |
| `POST /exams/attempts/:id/phong/kiem` | `{ cauId, chon }`, chỉ khi luyện hoặc học cùng CuongMini |
| `POST /exams/attempts/:id/phong/nop` | `{ traLoi, maCode, tinHieu }` |
| `POST /exams/attempts/:id/luu-cau-sai` | Đưa hết câu sai vào sổ tay |
| `PUT /exams/admin/an` | `{ id \| nguon, an }`: ẩn nhanh một đề hoặc mọi đề của một nguồn |

## Đề chỉ có ảnh

`content/exams/_de-anh.json` giữ số phương án, đáp án, chỗ cần xoá (`che`) và chữ phương án của trang phải cắt phương án khỏi ảnh (`chuPa`); dựng lại bằng `scripts/exam-de-anh/dung.mjs`.
Sửa một đáp án sai: thêm vào `content/exams/_de-anh-tay.json` (thắng mọi nguồn khác) rồi chạy lại với `--ghi`.

## Phòng ôn cùng CuongMini (23/12/2026)

Mọi lượt không tính giờ (`luot.cheDo` khác `thi`) là phòng ôn. Lượt thi tính giờ không nhận bản dịch, chữ đọc sẵn, bình luận hay CuongMini.

- **Đề Anh Việt cùng lúc**: `HaiNgu.tsx`, ba mức EN + VI, EN, VI (nhớ theo máy), "Đoán nghĩa trước" ẩn tiếng Việt. Dữ liệu là `EN|||VI` hoặc cặp `.ml-en`, `.ml-vi` có sẵn.
- **Câu chỉ có ảnh** (`src/services/exam/chuDe.ts`), theo thứ tự: (1) câu chữ hai thứ tiếng đã có trong kho đề, ghép sẵn ở
  `content/exams/_de-anh-song-ngu.json` bằng `scripts/exam-de-anh/ghep-song-ngu.mjs --ghi` (chạy lại khi thêm đề chữ hay đề ảnh);
  (2) bản CuongMini đã chép và dịch, lưu ở `app_settings` khoá `exam_dich:<băm đường ảnh>`, dùng chung cho mọi người;
  (3) chữ máy đọc từ ảnh, hiện ngay (tách sẵn đề và phương án bằng `lib/phongThi/docMay.ts`) trong lúc chờ bản dịch.
- **Lịch sử hỏi CuongMini**: bảng `exam_ai_turns`, riêng từng người, theo câu (`lichSuHoi.ts`). Hiện ở cột phải, trang kết quả và thẻ "Đã hỏi" của `/exam`.
- **Khoá khi đang thi**: `khoaDeDangThi.ts`. Có lượt tính giờ chưa nộp (tới 24 giờ sau khi hết giờ) thì câu của chính đề đó không ra ở luyện chương,
  luyện từng câu, phòng CuongMini, ôn lại câu sai, sổ tay, lịch sử hỏi. Lỗi 409 `DE_DANG_THI`. Tắt: `EXAM_KHOA_DANG_THI=0`.
- **Gõ mã tại phòng**: `soanMa/SoanMa.tsx` (Monaco nạp từ gói của web, chỉ khi mở câu code), nhiều tệp, lúc nộp gói thành .zip và đi đúng đường nộp cũ.

| Đường | Việc |
|---|---|
| `POST /exams/attempts/:id/phong/dich` | `{ cauId }`: chép và dịch một câu ảnh. Đã có bản dịch thì ai cũng nhận được, phải gọi AI thì cần Pro |
| `POST /exams/attempts/:id/phong/lai` | `{ cauIds }`: bỏ dấu đã xem đáp án để làm lại |
| `GET /exams/attempts/:id/hoi-ai` | Câu đã hỏi trong lượt này, theo mã câu |
| `GET /exams/hoi-ai?ma=&truoc=` | Mọi câu đã hỏi, gom theo câu, 20 câu mỗi trang |
| `DELETE /exams/hoi-ai/:id`, `DELETE /exams/hoi-ai/cau/:khoa` | Xoá một lượt hỏi, hoặc mọi lượt của một câu |
| `POST /exams/mock/:ma/fe` | thêm `cauIds`: ôn lại đúng các câu đó (chỉ khi `cheDo` là `luyen` hoặc `cuongmini`) |

## Diện mạo và dịch nền (23/12/2026, đợt 3)

- **Bìa môn** = ảnh `Course.thumbnailUrl` qua đúng component `AnhBia` của Academy, thêm nhãn EXAM (`components/phongThi/bia.tsx › BiaMon`). Môn không có ảnh tự
  rơi về `BiaDuPhong`. `GET /exams/subjects` trả `bia` và `hoc` (đường dẫn khoá, null khi khoá chưa mở hoặc chưa có bài). Hình 3D cũ đã gỡ.
- **Ba việc, ba màu, ba biểu tượng** ở mọi trang: `g.thi` (đồng hồ), `g.on` (sách mở), `g.hoc` (mũ tốt nghiệp); `data-nhe` là bản nhạt cho danh sách dài.
  Học kỳ: thuộc tính `data-mua="SP|SU|FA"` đặt biến `--mua`. Mọi cặp màu đạt 4,5 ở sáng và tối; thêm màu mới thì đo lại.
- **Hiện đề chữ** (`useHaiNgu().chu`, nhớ theo máy ở `pt-hai-ngu`): tắt thì câu có ảnh trang đề chỉ còn ảnh và các ô chữ cái, và không gọi dịch.
- **Dịch nền** (`KhungThi › bomDich`): câu đang xem và ba câu kế, nhiều nhất hai lượt cùng lúc (ba nếu người học nhảy câu); gặp 400/403/429 thì nghỉ cho tới khi
  bấm "Thử lại". Chỉ chạy khi `on.tuDich` (tài khoản Pro). Trần hạn mức vẫn kiểm ở máy chủ, kết quả dùng chung như trước.

## Phông, liệt kê, từ khoá (23/12/2026, đợt 4)

- **Phông**: Newsreader (tiêu đề, chữ đề) và Commissioner (giao diện), nạp ở `app/exam/layout.tsx`, 111 KB. App máy tính nạp cùng tệp qua `features/exam/phong-chu.css`.
  Mọi nơi dùng biến `--fn/--fd/--ft/--fde` và độ đậm `--thuong/--vua/--dam/--td` trong `goc.module.css`, không ghi tên phông hay số đậm trực tiếp.
- **Liệt kê** (`lib/phongThi/lietKe.ts`): dãy "i. … ii. …", "(1) … (2) …" dồn một dòng thì hiện mỗi mục một dòng. Chạy sau bộ lọc XSS, không đổi dữ liệu. Bản Anh và bản Việt
  lệch số mục thì không tách bản nào (`capSoMuc`). Thêm kiểu nhãn mới: thêm vào `KIEU`, thêm câu thật vào `lietKe.test.ts`. Không dùng `(?<!…)` ở đây: Safari trước 16.4 không đọc được.
  Chữ thuần (quiz bài học) dùng `lietKeChu`, Markdown của CuongMini dùng `lietKeMarkdown`.
- **Từ khoá trong đề** (`services/exam/tuKhoa.ts`): có sẵn cho mọi câu, không gọi AI. Từ điển dựng sẵn ở `content/exams/_tu-khoa/tu-dien.json`; sửa nghĩa hoặc thêm thuật ngữ ở `bo-sung.txt`
  rồi chạy `npx tsx scripts/exam-tu-khoa/dung.mjs --ghi`. Nghĩa chọn theo môn; từ nhiều nghĩa thì lấy nghĩa có trong chính bản dịch của câu.
  `GET /exams/subjects/:ma/tu` trả từ của cả môn (thẻ "Từ vựng"), `GET|PUT /exams/tu-thuoc` nhớ từ đã thuộc (`userPreferences.phongThi.tuThuoc`, trần 2.000).
- **Trả lời đúng ở phòng ôn**: tia sáng quanh ô chữ cái 0,7 giây và số câu đúng liền nhau. Thi thật không có. Máy đặt giảm chuyển động thì không có tia.
- **Dịch sẵn hàng loạt** (`scripts/exam-dich/dich.mjs`, chưa chạy cho cả kho): dịch trang đề ảnh bằng `claude -p` ngoài giờ, `nhap.mjs --apply` đưa vào `app_settings` khoá `exam_dich:…`.
  Đo 20 trang: 4,1 giây, 1,4k token vào và 1,1k token ra mỗi trang, 20/20 đúng. Trang gốc tiếng Việt thì bỏ qua, cả ở đây lẫn ở dịch nền trong phòng.
