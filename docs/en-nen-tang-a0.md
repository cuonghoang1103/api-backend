# Chặng "Nền tảng A0" — tiếng Anh từ số 0 (đặt TRƯỚC IELTS Tập 1)

> Soạn 01/12/2026 — đã duyệt và soạn đủ 28 ngày (mục 8). Nội dung thật ở `frontend/src/app/language/[code]/nen-tang/ngay/`.
> Không có gì đã commit/deploy.

## 0. Vì sao cần chặng này (kết quả soát 01/12)

- IELTS Tập 1 Ngày 1 vào thẳng câu S-V-O/C/A + khung Writing Task 2 + 27 từ chủ đề mạng xã hội (influencer, engage…);
  bảng chữ cái là bài thứ 3; IPA dùng ngay mà nguyên âm ngắn/dài tới Ngày 4 mới giảng; **không có bài nào dạy số đếm**;
  to be chỉ là một bảng "sách chưa có"; Ngày 2 đã bắt viết bài luận 250 từ. Người bằng 0 không theo được.
- Khoá Giao tiếp 30 ngày bắt đầu ở **A2** ("bạn đọc hiểu được câu đơn giản…"). Khoá `tieng-anh-ky-thuat-di-lam`
  và `interview-prep` chương tiếng Anh giả định đã đọc được tiếng Anh. ⇒ Không có cửa vào cho người A0.
- Chặng A0 là cửa vào chung: xong A0 → (a) Giao tiếp 30 ngày, (b) IELTS Tập 1, (c) Technical English at Work + interview-prep.

## 1. Đích cuối chặng (đo được)

1. Đọc được phiên âm IPA của từ mới (44 âm, biết 10 âm người Việt hay sai) và tự tra từ điển.
2. Nói **1,5–2 phút tự giới thiệu kiểu phỏng vấn** (tên · trường/năm · kỹ năng IT · một dự án · mục tiêu), phát âm đủ âm cuối,
   Azure chấm ≥ 70 điểm phát âm trung bình.
3. Trả lời được 10 câu hỏi phỏng vấn thực tập cơ bản bằng câu ngắn đúng ngữ pháp; biết 8 câu "sống sót" (xin nhắc lại, nói chậm…).
4. Nghe hiểu hội thoại chậm (~110 từ/phút) về chủ đề đã học: ≥ 70 % câu nghe hiểu.
5. Ngữ pháp dùng đúng: to be, a/an, đại từ + sở hữu, hiện tại đơn (+ do/does), there is/are, this/that, can, giới từ in/on/at
   cơ bản, was/were + quá khứ đơn, be going to, would like ⇒ đúng tiền đề của IELTS Tập 1 Ngày 1 và Giao tiếp Ngày 1.
6. ~500 từ chủ động (đời sống + văn phòng + IT).

## 2. Đặt ở đâu, dùng khuôn gì

| Mục | Đề xuất |
|---|---|
| Đường dẫn | `/language/en/nen-tang` (thư mục `frontend/src/app/language/[code]/nen-tang/`, chép khung `giao-tiep/`) |
| Khoá | `defineCourse({ stage: 'nentang1', storageKey: 'en-nen-tang', unit: 'Ngày', badgeWord: 'Day', voice: 'uk-nu', ngonNgu: 'en' })` |
| id | mọi id bài + bài tập `a0dN-…` (thêm spec vào `frontend/scripts/course-manifest.mts`, `idPrefix: n => 'a0d'+n+'-'`) |
| Máy chủ | thêm `'nentang1'` vào `CAC_SACH` (`src/services/ielts/ielts.service.ts:43`) — không có thì tiến độ không lưu được |
| Khuôn dữ liệu | **y hệt các ngày IELTS** (`components/sach-hoc/types.ts`): `Lesson[]` mỗi ngày trong `ngay/ngayN.ts`, `ngay/index.ts`, `manifest.ts` sinh tự động |
| Liên kết | IELTS Tập 1 `links` + trang `/language/en` + Giao tiếp Mở đầu thêm "🌱 Chưa biết gì? Học Nền tảng A0 trước" |

### Khuôn một ngày (30–45 phút)

| # | kind | Tên | Khối | Phút |
|---|---|---|---|---|
| 1 | `vocab` | Âm & từ | `recap` → giảng 1 âm/nhóm âm (`h`,`p`,`table` cặp tối thiểu, `note` lỗi người Việt) → `vocab` 12–16 từ (ipa Anh-Anh, ví dụ cực ngắn) → **`phatam`** (Azure chấm) | 12–15 |
| 2 | `conversation` | Mẫu câu & hội thoại | `recap` → `patterns` 3–5 mẫu → `rule` → `dialogue` (a/b, có `vi`) → `listen` bài nghe khác → `mcq` nghe hiểu → `build` ghép câu → `quiz translate` | 12–15 |
| 3 | `speaking` | Nói | `recap` → `examples` câu trả lời mẫu → `note` mẹo dám nói → `speak` (part 1, câu hỏi chỉ dùng thứ đã học) | 6–8 |
| 4 | `homework` | Bài tập | `quiz fill` + `mcq` + `dictation` (nghe chép chữ/số) + `quiz translate`, **≥ 25 câu, ≥ 1/3 ôn ngày trước** | 7–10 |
| (7/14/21/28) | `review` | Kiểm tra chặng | đủ 5 phần (từ · ngữ pháp · nghe · nói · phát âm), ngưỡng ≥ 70 % từng phần, chỉ rõ Ngày cần ôn | 20–25 |

Khác IELTS (cố ý): homework ≥ 25 câu (không phải 30) vì 30–45 phút/ngày; kind `conversation` (đã có trong `Kind`) thay cặp
listening/speaking; cần khai `kindEn.conversation = 'Phrases & Dialogue'` và `kindEn.vocab = 'Sounds & Words'`.

### Âm thanh (cơ chế có sẵn, không cần làm mới)

- Mọi nút 🔊 (vocab, examples, dialogue, listen, build, dictation) đi `frontend/src/components/sach-hoc/audio.ts`:
  `POST /ielts/doc` (đã đăng nhập) hoặc `POST /ctlanguage/doc` (khách, ≤ 600 ký tự) → `src/services/ielts/docTo.service.ts › docTo`
  → Azure Neural (`uk-nu` = en-GB-SoniaNeural, `uk-nam` = en-GB-RyanNeural, `us-nu` = en-US-AvaNeural, `us-nam` = en-US-AndrewNeural,
  `dan` = en-GB-LibbyNeural), mp3 lưu R2 theo nội dung (sinh một lần, lần sau tải lại). Hỏng ⇒ lùi giọng máy trình duyệt.
- `dictation` có `kieu: 'danhvan'` (SSML đọc từng tên chữ cái) — đúng cái A0 cần cho đánh vần tên.
- Chấm phát âm: khối `phatam` → `/ielts/ai/cham-phat-am` (Azure Pronunciation Assessment, từng âm). Nói: `speak` → `/ielts/ai/cham-noi`.

### Khuôn còn thiếu (cần thêm nếu muốn đủ "phát âm gốc")

1. **Phát MỘT âm đơn lẻ** (/θ/, /ʃ/, /æ/…): `docTo` chỉ nhận chữ, không có SSML `<phoneme>` ⇒ hiện chỉ phát được TỪ chứa âm.
   Đề xuất: thêm `kieu: 'am'` cho `docTo` (SSML `<phoneme alphabet="ipa" ph="θ">th</phoneme>`) hoặc 44 tệp mp3 thu sẵn trên R2;
   khối mới `{ t: 'bangIpa' }` (bảng 44 âm bấm nghe âm + 2 từ ví dụ). Tạm thời: bảng `table` + cặp tối thiểu trong `phatam`.
2. **Bài nghe phân biệt cặp tối thiểu** (nghe 1 từ, chọn think/sink): làm được bằng `mcq` nhưng câu hỏi không tự phát âm thanh.
   Đề xuất: `mcq` item thêm `nghe?: string` (nút 🔊 đọc chuỗi đó, không hiện chữ). Tạm thời: dùng `dictation` (spell = từ, answer = từ).
3. **Thang chấm nói cho A0**: `speak` chấm theo 4 tiêu chí IELTS ⇒ người A0 sẽ luôn thấy band 2–3, dễ nản. Đề xuất cờ `muc: 'a0'`
   để prompt chấm khen phần làm được + sửa 1–2 lỗi, không ra band.
4. Ảnh minh hoạ (`hinh`/`canh`/`vocab.anh`) dùng được ngay (Fluent Emoji) — nên có cho từ cụ thể (số, đồ vật, nghề).

## 3. Khung 28 ngày (4 chặng × 7 ngày)

Mỗi ngày: **Âm trọng tâm** (bài 1 + `phatam`) · **Mẫu câu / ngữ pháp** (bài 2) · **Nói** (bài 3). Ngày 7/14/21/28 thêm `review`.

### Chặng 1 — Dám mở miệng: nói 30 giây về mình (Ngày 1–7)

| Ngày | Tên | Âm trọng tâm | Mẫu câu / ngữ pháp | Nói (bài 3) |
|---|---|---|---|---|
| 1 | Hello! Chào hỏi, nói tên & đánh vần | IPA là gì; 26 tên chữ cái theo 7 nhóm âm | Hello, I'm… · My name is… · What's your name? · Nice to meet you · How do you spell…? | chào + tên + đánh vần |
| 2 | Số 0–20, tuổi & số điện thoại | **Âm cuối** /t/ /v/ /ks/ /n/ /lv/; -teen nhấn cuối | How old are you? I'm 20 · phone number (oh, double) · Can you say that again, please? | tuổi + số điện thoại |
| 3 | Bạn đến từ đâu? | **/θ/ /ð/** (th) | **to be** đủ: am/is/are, phủ định, Yes/No · Where are you from? I live in… | 4–5 câu về quê |
| 4 | Tôi là sinh viên IT | **/s/ – /ʃ/** (student, she, show) | **a/an** + nghề · I study… at… · I'm a … -year student · I want to be a developer | học gì, ở đâu, muốn làm gì |
| 5 | Gia đình & người quanh tôi | **/ɪ/ – /iː/** (live/leave, ship/sheep) | **my/your/his/her/our/their** · have / has · This is my… | giới thiệu gia đình |
| 6 | Sở thích | **/r/ – /l/**; đuôi -s /s/ /z/ /ɪz/ | **hiện tại đơn** I like / I don't like + N / V-ing · Do you like…? | 3 sở thích + lý do "because" |
| 7 | 🔁 Kiểm tra chặng 1 + "Introduce yourself — 30 seconds" | ôn 6 nhóm âm | ôn to be · a/an · sở hữu · like | quay bài 30 giây, AI nhận xét |

### Chặng 2 — Một ngày của tôi & hỏi–đáp (Ngày 8–14)

| Ngày | Tên | Âm trọng tâm | Mẫu câu / ngữ pháp | Nói |
|---|---|---|---|---|
| 8 | Giờ, thứ, tháng & lịch hẹn | **13 vs 30** (thirTEEN / THIRty); số tới 100 | What time is it? · at 9 a.m. · on Monday · in December · ngày tháng | lịch học/làm tuần này |
| 9 | Thói quen hằng ngày | **đuôi -s/-es** 3 cách (works /s/, plays /z/, watches /ɪz/) | **he/she + V-s** · always/usually/sometimes/never | "My day" 45 giây |
| 10 | Hỏi & trả lời | **ngữ điệu**: Wh- xuống ↘, Yes/No lên ↗ | **do/does**, Wh- (what/where/when/who/why/how) | hỏi lại bạn 5 câu |
| 11 | Văn phòng & máy tính | **/æ/ – /e/** (bad/bed, laptop, desk) | **this/that/these/those** · **there is/are** · đồ vật IT (laptop, monitor, keyboard, meeting room) | tả chỗ làm/học |
| 12 | Ở đâu? Đi lại & chỉ đường | **/v/ – /w/ – /f/** (very, west, five, office) | **in/on/at/next to/between** · Where is…? · Go straight, turn left | chỉ đường tới phòng họp |
| 13 | Ăn uống & mua đồ | **nối âm** phụ âm + nguyên âm (Can_I, a cup_of) | **can / could I have…?** · How much is…? · would like | gọi món ở canteen |
| 14 | 🔁 Kiểm tra chặng 2 + "My day" 1 phút | ôn | ôn hiện tại đơn, do/does, there is | quay bài 1 phút |

### Chặng 3 — Quá khứ, kế hoạch & việc học IT (Ngày 15–21)

| Ngày | Tên | Âm trọng tâm | Mẫu câu / ngữ pháp | Nói |
|---|---|---|---|---|
| 15 | Hôm qua & cuối tuần | **/ɜː/** (work, learn, first, Thursday) | **was / were**; yesterday, last week | cuối tuần trước |
| 16 | Tôi đã làm gì | **đuôi -ed** /t/ /d/ /ɪd/ | **quá khứ đơn** có quy tắc + 20 bất quy tắc hay dùng (go/went, do/did, make/made…), did/didn't | kể một ngày đã qua |
| 17 | Kế hoạch & mong muốn | **âm yếu /ə/** (to, a, for — nghe "gonna/wanna" nhận diện) | **be going to** · want to · would like to | kế hoạch kỳ tới |
| 18 | Từ vựng IT đọc cho đúng | **trọng âm từ**: DAta-base, deVELoper, comPUter, Java /ˈdʒɑːvə/, SQL (S-Q-L / sequel), Linux, cache /kæʃ/, API, GitHub | **can / can't** cho kỹ năng: I can use Java. I can't… yet | 5 kỹ năng mình có |
| 19 | Tính cách, điểm mạnh, điểm yếu | trọng âm 3–4 âm tiết (reSPONsible, ORganised) | **because / so / but** · I'm good at + V-ing | 2 điểm mạnh + 1 điểm yếu có ví dụ |
| 20 | Câu "sống sót" khi không hiểu | **ngữ điệu lịch sự** (Could you…? ↗) | Sorry, could you repeat that? · Could you speak more slowly? · What does … mean? · How do you say … in English? · Do you mean…? | đóng vai khi nghe không kịp |
| 21 | 🔁 Kiểm tra chặng 3 + "My IT studies" 1,5 phút | ôn | ôn quá khứ, going to, can | quay bài 1,5 phút |

### Chặng 4 — Phỏng vấn & nơi làm việc (Ngày 22–28)

| Ngày | Tên | Âm trọng tâm | Mẫu câu / ngữ pháp | Nói |
|---|---|---|---|---|
| 22 | "Tell me about yourself" | **ngắt cụm** (chunking) + nhấn từ khoá | khung 4 phần: Present (ai, trường, năm) → Past (học gì, dự án) → Skills → Future (vì sao ứng tuyển) | tự giới thiệu 60–90 giây |
| 23 | Kể về một dự án | ôn -ed + trọng âm từ IT | I built… · I used… · I was responsible for… · The result was… (khung STAR rút gọn) | kể 1 dự án môn học |
| 24 | Câu hỏi phỏng vấn thường gặp | **ngữ điệu xuống ↘ = tự tin** | Why do you want this internship? · strengths/weakness · Where do you see yourself in 2 years? · Why should we choose you? | trả lời 5 câu |
| 25 | Hỏi lại & kết thúc phỏng vấn; email ngắn | câu hỏi lịch sự | Do you have any questions? → What does a typical day look like? · email xác nhận lịch + email cảm ơn (khung 5 dòng) | hỏi 2 câu cho nhà tuyển dụng |
| 26 | Daily stand-up | **nối âm + rút gọn** (I'm_working_on_it) | Yesterday I… · Today I'm going to… · I'm blocked by… · I need help with… | stand-up 30 giây |
| 27 | Họp & nhắn công việc | **ngữ điệu thái độ** (đồng ý/không đồng ý mềm) | I agree. · I see your point, but… · Just to confirm, … · Could you clarify…? · tin nhắn Slack/Teams ngắn | xin làm rõ yêu cầu |
| 28 | 🏁 Thi cuối chặng: phỏng vấn thử 5 phút | tổng ôn 10 âm | đủ mẫu câu | 6 câu hỏi `speak` + nghe + ghép câu + phát âm; đạt ≥ 70 % từng phần ⇒ mở IELTS Tập 1 / Giao tiếp |

Phủ âm (để không sót): tên chữ cái · âm cuối · /θ ð/ · /s ʃ/ · /ɪ iː/ · /r l/ · -s/-es · 13/30 · ngữ điệu câu hỏi · /æ e/ ·
/v w f/ · nối âm · /ɜː/ · -ed · /ə/ âm yếu · trọng âm từ · ngắt cụm · ngữ điệu thái độ. Chưa phủ (để Tập 1 + bảng IPA tra cứu):
/ʊ uː/, /ɒ ɔː/, /ʌ ɑː/, nguyên âm đôi, /dʒ tʃ ʒ/, /ŋ/ — đề xuất mục tra cứu `a0-bang-ipa` (44 âm) đặt trong `extras`.

## 4. Web + app iOS + desktop phải sửa gì để chặng mới hiện

App iOS (`~/Downloads/ios-app/CuongThaiApp`) đọc khoá kiểu sách qua JSON tĩnh `https://cuongthai.com/sach-hoc/<khoa>/index.json`
+ `bai-N.json` (sinh bởi `frontend/scripts/sach-hoc-xuat.mts` lúc `prebuild`), tiến độ qua `GET/POST /ielts/tien-do?stage=…`.
**Nội dung trong một khoá đã có thì tự hiện; một KHOÁ mới thì không** — danh sách khoá ghi cứng ở `HocCTL.swift:36 KHOA`.

1. Web: thư mục `nen-tang/` (data.ts, ngay/, manifest) + spec trong `frontend/scripts/course-manifest.mts`.
2. Xuất JSON cho app: thêm `{ khoa: 'en-nen-tang', data: …, ten: 'Nền tảng A0' }` vào spec `frontend/scripts/sach-hoc-xuat.mts` (~dòng 97–103).
3. Máy chủ: `'nentang1'` vào `CAC_SACH` (`src/services/ielts/ielts.service.ts:43`, cột VARCHAR(12) ⇒ không cần migration).
4. iOS: thêm bộ `("en-nen-tang", …)` vào `HocCTL.KHOA` **trước** `"ielts"` trong nhóm `.en` + một `case` màu bìa ở `bia()`
   → build + gửi duyệt App Store. Mọi khối dùng ở mục 2 app đã dựng được (`Shared/SachHoc/MoHinhSachHoc.swift:524–570`,
   kể cả `build`, `phatam`, `speak`, `dictation`). Khối MỚI (vd `bangIpa`) app sẽ hiện "chưa biết" ⇒ phải sửa app trước.
   (Việc dài hạn đã ghi ở `docs/ctl-parity.md` §2/§5: thay `HocCTL.KHOA` ghi cứng bằng manifest khoá từ máy chủ.)
5. Desktop: đóng gói sẵn giao diện `language/**` ⇒ trang mới cần phát hành bản desktop (`npm run phat-hanh`).
6. Bản đồ nội dung trùng: iOS đã có bảng 44 âm IPA offline (`CTLanguageApp/Modules/ChuNen/DuLieuChuNenCTL.swift:294+`) mà web
   không có — nên đưa ngược bảng này lên web làm mục tra cứu `a0-bang-ipa` (cùng dữ liệu, không soạn lại).

## 5. Quy trình soạn nốt (theo luật dự án)

1. Gemini soạn qua `agy -p … --model gemini-4-neon-high --output-format json` — brief chung + brief từng ngày
   (mẫu: `docs/en-nen-tang-a0-mau/brief-chung.md`, `brief-changK.md`), bắt trả MỘT mảng JSON `Lesson[]`.
2. Máy kiểm (`a0-kiem.mjs` trong thư mục mẫu): JSON hợp lệ, đúng khuôn khối, id `a0dN-` duy nhất, mcq `correct` trong phạm vi,
   quiz có `answers`, `build.answer` ⊂ `chips`, số cụm IPA `phatam` = số từ, không dấu nhấn trong `phatam`.
3. Claude soát từng câu (IPA đối chiếu Cambridge/Oxford Anh-Anh, nghĩa, ngữ pháp, đáp án, "chỉ dùng thứ đã dạy").
4. Chuyển JSON → `ngay/ngayN.ts` (`export const NGAY_N: Lesson[] = <json>`), `course:manifest`, `tsc`, mở trang kiểm.

## 6. Ba ngày mẫu (01/12/2026)

(nay đã thay bằng bản cuối trong `nen-tang/ngay/ngay1..3.ts`) — mỗi ngày 4 bài (Âm & từ · Mẫu câu & hội thoại · Nói ·
Bài tập 25 câu), Gemini `gemini-4-neon-high` soạn (~3,5 phút/ngày, ~30k token/ngày), Claude soát từng câu.
Máy kiểm `a0-kiem.mjs`: 0 lỗi khuôn; `tsc --strict` gán vào `Lesson[]` (types.ts thật): 0 lỗi.

**17 chỗ đã sửa khi soát** (IPA của 3 ngày đối chiếu Cambridge Anh-Anh: không sai chỗ nào; lỗi tập trung ở câu không
tự nhiên, ghi chú sai, đáp án chấm thiếu/thừa):
- N1: R "không uốn lưỡi mạnh" → Anh-Anh không uốn lưỡi · `nice` nghĩa · "Yes, please" dịch sai ngữ dụng ·
  **thiếu dạy `too` và `see you tomorrow`** dù hội thoại + bài điền dùng (đã thêm vào vocab, 16 → 18 từ) · IPA tên Nam/Lan.
- N2: gạch ngang nhầm từ đúng (~~five~~, ~~three~~) · ghi "/θ/ đã học Ngày 1" (sai — Ngày 3) · "-teen luôn nhấn cuối"
  (thêm ngoại lệ trước danh từ) · ví dụ "Sorry, again, please?" · **câu "Sorry, slowly, please." không tự nhiên — lỗi do
  chính brief, sửa 7 chỗ thành "Sorry, more slowly, please."** · trộn zero/oh trong một số · câu hỏi nói.
- N3: dấu ` không hiển thị · "Hello Jack!" thiếu phẩy · đáp án "'m/'s/'re" chấm đúng chuỗi sai · nhãn "số nội bộ 6 số" ·
  dịch "Mình 20 tuổi" thiếu 4 đáp án đúng có "years old".
- Brief đã vá theo các lỗi trên (`brief-chung.md` thêm 4 luật) để các ngày sau không lặp.

Việc còn lại trước khi lên web (chưa làm, chờ duyệt khung): dựng thư mục `nen-tang/` + spec manifest + `CAC_SACH`;
`videos.ts` (video YouTube cho từng bài); ảnh minh hoạ (`vocab.anh`); nghe thử TTS các câu đánh vần/số điện thoại trong trang thật.

## 7. Ước lượng soạn nốt 25 ngày (đã xong cùng ngày — xem mục 8)

| Việc | Ước lượng |
|---|---|
| Gemini soạn 25 ngày (chạy song song 3 ngày/lượt, ~3,5 phút/lượt) | ~30–45 phút máy, ~0,8 triệu token Gemini |
| Viết brief từng ngày (Claude, theo bảng mục 3) | ~1,5–2 giờ |
| Claude soát từng câu (~25–35 phút/ngày như 3 ngày mẫu, ~6 lỗi/ngày) | ~12–15 giờ, chia 4 chặng |
| 4 bài `review` (7/14/21/28) + mục tra cứu `a0-bang-ipa` | ~3 giờ |
| Dựng khoá trên web + manifest + backend + nghe thử + tsc/build | ~3–4 giờ |
| iOS (thêm khoá vào `HocCTL.KHOA`, bìa, build, gửi duyệt) + desktop phát hành | ~1–2 giờ + thời gian duyệt |
| **Tổng** | **~3–4 ngày làm việc**, chặng 1 (Ngày 4–7) có thể lên web trước sau ~1 ngày |

## 8. Trạng thái (01/12/2026 đêm) — ĐỦ 28 ngày + khoá trên web

- **Nội dung:** `frontend/src/app/language/[code]/nen-tang/ngay/ngay1..28.ts` (28 ngày, 112 bài; ngày 7/14/21/28 là ôn + `review`).
  Bài tập 25–41 câu/ngày, mỗi ngày 1 khối `phatam` (ngày kiểm tra 2), khối `speak` có `muc: 'a0'`.
- **Quy trình thật mỗi ngày:** Gemini Neon soạn (brief chung + "đã học tới ngày N") → Gemini Carbon soát vòng 1 (danh sách lỗi JSON) →
  Neon sửa theo danh sách → Claude duyệt diff + tự soát thêm (IPA, đáp án máy chấm, từ chưa dạy, câu tự nhiên) và sửa tay chỗ còn sai.
  Tổng **306 lỗi được sửa qua danh sách** (Carbon 275 + Claude 31), chưa tính ~25 chỗ Claude sửa tay sau Neon. Theo loại: đáp án máy
  chấm thiếu/thừa 116 · câu không tự nhiên 47 · giảng sai 46 · từ/ngữ pháp chưa dạy 46 · nghĩa 17 · IPA 16 · ngữ pháp 6.
  Lỗi lặp nhiều nhất của bản nháp Gemini: chấp nhận "My family has four people" (dịch từng chữ — đã thay khắp khoá bằng
  "There are four people in my family / We are a family of four"), đáp án dạng `'m going to` sau chỗ trống, ví dụ dùng từ chưa dạy
  (by bus, weekend, walk…), gạch ngang nhầm chính từ đúng, dấu ` không hiển thị, thiếu dấu phẩy khi gọi tên ("Hi Minh!").
- **Đã dựng (chưa commit):** khoá `nen-tang/` (data, page, layout, videos trống, loader, manifest); spec `course-manifest.mts` +
  `sach-hoc-xuat.mts` (`/sach-hoc/en-nen-tang/`); `'nentang1'` trong `CAC_SACH`; thẻ "Bắt đầu từ số 0" đầu `/language/en`; link ở IELTS
  Tập 1 + Giao tiếp; tuyến desktop (+1 số đếm test); tra học liệu `en-nen-tang`; `ielts-kiem-ngay.mts` chế độ `a0`.
- **Thang chấm nói A0:** `speak.muc = 'a0'` ⇒ `Blocks2.tsx` gửi `muc` ⇒ `POST /ielts/ai/cham-noi` ⇒ `chamNoi.service.ts` prompt A0
  (khen 1–2 điều, sửa ≤ 2 lỗi, câu mẫu A1, không band; ngưỡng "không nghe thấy" 8 → 3 ký tự). App iOS chưa gửi `muc`.
- **Kiểm:** `a0-kiem.mjs` 28/28 · `ielts-kiem-ngay.mts a0` 28/28 (+ 3/4/5/gt vẫn xanh) · `course-manifest --check` · tsc FE + BE ·
  `npm run build` · `dinhTuyenWeb.test.ts`.
- **Chưa làm:** video YouTube từng bài; ảnh `vocab.anh`; nghe thử TTS trong trang thật (đặc biệt câu đánh vần, số điện thoại, tiền);
  `nentang1` vào Nhận xét tuần (`KHOA_EN` + `content/ielts/muc-luc-khoa.json` + test); mục tra cứu bảng 44 âm IPA (lấy từ dữ liệu iOS);
  app iOS (`HocCTL.KHOA` + bìa + gửi `muc`).
- **Tài liệu quy trình** (để soạn lại/soạn thêm): `docs/en-nen-tang-a0-mau/` — `brief-chung.md`, `brief-chang1..4.md`, `da-hoc-1-21.md`,
  `soat-dau.md` (prompt Carbon), `sua-dau.md` (prompt Neon sửa), `a0-kiem.mjs` (máy kiểm khuôn JSON).
