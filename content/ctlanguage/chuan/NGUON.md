# Danh sách chuẩn để ĐO nội dung CT Language — nguồn & giấy phép

Thư mục này chỉ dùng để **đo** độ phủ và soát cấp (`scripts/ctlanguage-do-phu.mts`). Không hiện cho người học.
Tải ngày **29/11/2026**, tải trần (không đăng nhập). Chỉ lấy tệp dữ liệu, không chạy mã nào đi kèm nguồn.
Chuẩn hoá bằng `_chuan-hoa.py` (chỉ đọc tệp đã tải, chạy `python3 -I`), giữ các trường cần: từ, cách đọc/pinyin, cấp.
Mã băm (sha256, 16 ký tự đầu) ghi cạnh từng tệp gốc để kiểm lại.

## zh/hsk30-tu.json · zh/hsk30-chu.json — HSK 3.0 (GF0025-2021)

- **Chuẩn gốc:** 《国际中文教育中文水平等级标准》 GF0025-2021, Bộ Giáo dục Trung Quốc công bố công khai
  (http://www.moe.gov.cn/jyb_xwfb/gzdt_gzdt/s5987/202103/t20210329_523304.html).
- **Danh sách từ + chữ:** https://github.com/elkmovie/hsk30, commit `7f3d4fdcfcb6e826001df062747c943d1fa8160e`.
  Tệp `wordlist.txt` (`4a8cfdc3a8fa85ce`) và `charlist.txt` (`63dc1900d81ab76f`).
  **Giấy phép MIT**, © 2021 Pleco Inc. Dữ liệu OCR từ PDF chính thức; chính nhóm làm ghi là "chưa soát kỹ".
- Số mục khớp chuẩn: từ 500 / 772 / 973 / 1.000 / 1.071 / 1.140 / 5.636 (tổng **11.092**); chữ 300 × 6 + 1.200 (tổng **3.000**).
  Bỏ phần 手写字表 (chữ cần viết tay).
- **Pinyin:** tra từ https://github.com/drkameleon/complete-hsk-vocabulary, commit `7ac65bf1a6387d35f1ade478906172a19311c7f9`,
  tệp `wordlists/exclusive/new/1–7.min.json`. Repo dùng **giấy phép MIT**, © drkameleon.
  Pinyin của repo đó lấy từ CC-CEDICT (**CC BY-SA 4.0**, MDBG), nên trường `py` cũng mang CC BY-SA 4.0.
  4 từ không tra được pinyin, để trống.
- Cách chuẩn hoá: `A｜B` tách thành `w` và `alt`. Bỏ chú thích từ loại `（名、动）` và số ¹². Phần tuỳ chọn như `有（一）些` sinh cả hai dạng.
  Ví dụ minh hoạ như `子（桌子）` thì bỏ.

## ja/jlpt-tu.json — JLPT N5–N1 từ vựng (danh sách CỘNG ĐỒNG)

- ⚠️ **JLPT không công bố danh sách từ chính thức từ năm 2010.** Đây là danh sách cộng đồng, chỉ dùng làm thước đo gần đúng.
- **Nguồn:** https://github.com/jamsinclair/open-anki-jlpt-decks, commit `1ad66734417aca9dbcca6b2d5ee440cb13ab3ba0`.
  Tệp `src/n1–n5.csv` (n1 `120911636c019899`, n2 `2d0f1ddd6222881c`, n3 `ba071571d344e60b`, n4 `0e835f40a8d2a1f1`, n5 `f89abc86b391c4f2`).
  **Giấy phép MIT**, © 2020 Jamie Sinclair.
- **Dữ liệu gốc:** danh sách JLPT của Jonathan Waller (tanos.co.uk/jlpt), **CC BY**, đi qua chyyran/jlpt-anki-decks.
  Trang tanos hiện không truy cập được (DNS lỗi, 29/11/2026). Giấy phép CC BY được xác nhận qua các dự án dùng lại:
  yomitan-jlpt-vocab (stephenmk) và tanos-japanese-word-books (NTNU).
  **Ghi công:** "JLPT vocabulary lists by Jonathan Waller, tanos.co.uk, CC BY".
- 8.034 cặp (từ, cách đọc): N5 718 · N4 668 · N3 2.140 · N2 1.809 · N1 2.699. Trường: `w`, `r`, `cap`, cùng `alt`/`ralt` nếu có nhiều cách viết/đọc.

## ja/jlpt-kanji.json — kanji theo cấp JLPT (danh sách CỘNG ĐỒNG)

- **Nguồn:** https://github.com/davidluzgouveia/kanji-data, commit `00fd7079c3890f430759536f91aa5e854ec0ca4f`,
  tệp `kanji.json` (`561b72ea9df703c5`). **Giấy phép MIT**, © 2019 David Gouveia.
- Chỉ lấy trường `jlpt_new`. Cấp này lấy từ danh sách của Jonathan Waller (tanos.co.uk, **CC BY**, ghi công như trên).
  **Không** lấy trường KANJIDIC (CC BY-SA 4.0) hay WaniKani (`wk_*`, nội dung độc quyền).
- N5 79 · N4 166 · N3 367 · N2 367 · N1 1.232 (tổng 2.211).
- Danh sách này sót chữ 分 (có trong mọi giáo trình sơ cấp). Trang `/language/ja/hanzi` giữ 分 ở N5; tệp ở đây để nguyên như nguồn.
  Cấp sai trong CSDL sửa bằng `scripts/sua-cap-chu-han.mjs` (29/12/2026).

## en/ngsl.json — New General Service List 1.2

- **Nguồn:** https://www.newgeneralservicelist.com/new-general-service-list.
  Tệp `/s/NGSL_12_stats.csv` (`2098bab8955a120a`) và `/s/NGSL_12_lemmatized_for_teaching.csv` (`b54e297244988237`).
- **Giấy phép CC BY-SA 4.0.** Nguyên văn trên trang: "New General Service List by Browne, C., Culligan, B., and Phillips, J. is
  licensed under a Creative Commons Attribution-ShareAlike 4.0 International License."
  ⇒ Tệp JSON phái sinh này cũng là **CC BY-SA 4.0**. **Ghi công:** Browne, C., Culligan, B., & Phillips, J. — NGSL 1.2.
- 2.809 lemma. Cấp là bậc tần suất: `1k` (hạng 1–1000), `2k`, `3k` (2001–2809). `forms` lấy từ bản cho giảng dạy.
  NGSL **không gắn CEFR**.

## en/nawl.json — New Academic Word List 1.2

- **Nguồn:** https://www.newgeneralservicelist.com/new-academic-word-list.
  Tệp `/s/NAWL_12_stats.csv` (`4c99a9512730496f`) và `/s/NAWL_12_lemmatized_for_teaching.csv` (`1790b0fa22c5815e`).
- **Giấy phép CC BY-SA 4.0** (cùng câu ghi trên trang). **Ghi công:** Browne, C., Culligan, B., & Phillips, J. — NAWL 1.2.
- 957 lemma, trường `rank`, `forms`.

## KHÔNG lấy

- **AWL (Coxhead 2000):** không tìm thấy giấy phép công bố cho bản thân danh sách. Trang Victoria University of Wellington chỉ
  cho dùng tự do *các bài kiểm tra* AWL (phi thương mại). Các tài liệu in lại đều ghi "xin phép tác giả" ⇒ bỏ; NAWL thay vào chỗ này.
- **Oxford 3000/5000, English Vocabulary Profile:** có bản quyền, theo yêu cầu không dùng.
- **krmanik/HSK-3.0:** giấy phép trộn nhiều nguồn (NOASSERTION). Không cần, vì elkmovie/hsk30 (MIT) đã đủ từ + chữ.
- **Bản "newest" (HSK sửa 2025) của drkameleon:** không phải GF0025-2021 ⇒ không dùng làm thước đo.

## Tệp khác

- `bao-cao-phu.json` — kết quả do `npx tsx scripts/ctlanguage-do-phu.mts` sinh ra: % phủ theo cấp, danh sách THIẾU theo cấp, mục lệch cấp ≥ 2.
- `_chuan-hoa.py` — `python3 -I _chuan-hoa.py <thư-mục-tải> content/ctlanguage/chuan`. Cấu trúc thư mục tải:
  `hsk30-elkmovie/`, `hsk-drkameleon/new-N.min.json`, `jlpt-open-anki/nN.csv`, `kanji-data/kanji.json`, `ngsl/`, `nawl/`.
