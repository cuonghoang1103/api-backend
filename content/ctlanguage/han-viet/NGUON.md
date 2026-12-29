# ⭐ Cầu Hán Việt — nguồn dữ liệu & giấy phép

Dữ liệu tĩnh cho tính năng "một chữ, ba ngôn ngữ" (web `/language/[code]/han-viet`, API `/api/v1/ctlanguage/han-viet`).
Dựng bằng `npx tsx scripts/ctlanguage-han-viet.mts --unihan <thư mục Unihan đã giải nén>`, kiểm bằng `--kiem`.
Dựng ngày **29/11/2026**, dựng lại **29/12/2026** (bỏ âm Nôm lẫn). Không bảng CSDL nào.

| Tệp | Loại | Nội dung |
|---|---|---|
| `chu.json` | sinh | 3.479 nhóm chữ (dạng Nhật + giản thể + phồn thể, âm HV, On/Kun, pinyin, cấp JLPT/HSK) |
| `tu-ghep.json` | sinh | 2.178 từ ghép chung Nhật ↔ Trung, âm HV cả từ, nghĩa từng bên nếu kho có |
| `bao-cao.json` | sinh | độ phủ âm HV theo cấp + danh sách chữ còn cần soát |
| `sua-am.json` | **soạn tay** | âm HV cho 2.209 chữ (thắng mọi nguồn khác) + âm cả từ khi luật chọn âm sai |
| `ban-gia.json` | **soạn tay** | 84 cặp từ (41 bạn giả · 23 khác một phần · 20 đã soát giống) + 7 chữ đơn dễ nhầm |

## 1. Unicode Unihan 18.0.0 — Unicode License v3

- Tải trần (không đăng nhập) từ https://www.unicode.org/Public/UCD/latest/ucd/Unihan.zip, ngày 29/11/2026.
  sha256 `4c93ea9c1f636451…`. Giải nén vào một thư mục rỗng riêng; script **chỉ đọc** ba tệp `.txt`, không chạy gì kèm theo.
- Trường dùng: `kVietnamese` (âm Việt), `kMandarin` + `kHanyuPinyin` (pinyin), `kDefinition` (nghĩa tiếng Anh),
  `kJapanese` (On/Kun dạng kana), `kSimplifiedVariant` / `kTraditionalVariant` (giản ↔ phồn),
  `kJapaneseOldVariant` (shinjitai ↔ phồn thể: 経 ↔ 經), `kTotalStrokes`.
- **Giấy phép:** Unicode License v3 (https://www.unicode.org/license.txt) — cho phép dùng, sửa, phân phối lại dữ liệu
  miễn kèm thông báo bản quyền. **Ghi công:** "Unicode® Character Database — Unihan, © 1991–2026 Unicode, Inc."
- ⚠️ `kVietnamese` **trộn âm Nôm với âm Hán Việt** (強 "càng", 校 "chò giâu hiệu", 吶 "nói", 燕 "én") và thiếu âm của
  nhiều chữ hay gặp (做, 很, 她, 们…). Vì vậy Unihan chỉ là nguồn **cuối cùng**: âm sắp theo tương ứng thanh điệu
  Phổ thông ↔ Hán Việt (`tuDienChuan.sapHanViet`), và nhóm nào chỉ có âm Unihan mang cờ `canSoat` (giao diện ghi
  "Âm theo Unihan — chưa soát tay"). Hiện còn 79 nhóm không có âm
  soạn tay, đều mang cờ `canSoat`; 77 nhóm để trống âm (chủ yếu chữ khẩu ngữ/động tác tay như 掰 揍 蹭), hai nhóm giữ âm Unihan đã soát là
  dùng được (姥 mụ, 惦 điếm).
- **29/12/2026 — bỏ âm Nôm lẫn vào ô Hán Việt:** 11 chữ giữ đúng một âm Hán Việt vốn có trong nguồn (磋 tha, 瓷 từ, 炖 đôn, 棍 côn, 痕 ngân,
  澆 kiêu, 瀾 lan, 屍 thi, 燭 chúc, 樸 phác, 禦 ngự); 14 chữ ghi `?` trong `sua-am.json` = để trống vì nguồn chỉ có âm Nôm hoặc
  các nguồn không khớp (搓 扒 扳 攙 哆 杠 扛 垮 潦 咧 捅 嶄 拽 繳); 枠 là 国字 nên bỏ âm "khung" (đó là nghĩa). Trang luyện viết
  (`../zh-net/am-doc.json`) theo cùng quy tắc.

## 2. Âm Hán Việt SOẠN TAY — `sua-am.json` (Claude Opus soạn + soát, 29/11/2026)

- 2.193 chữ (29/11: +677 chữ HSK 7–9 soát tay, thay ~130 âm Nôm của Unihan như 燕 "én"→YẾN, 薑 "gừng"→KHƯƠNG, 斧 "búa"→PHỦ): mọi chữ JLPT N5–N1 và HSK 1–6 mà Dekiru chưa có âm, cộng các chữ nhiều âm (行 HÀNH/HÀNG, 楽 LẠC/NHẠC,
  重 TRỌNG/TRÙNG…), để chọn đúng âm theo từng từ. Soạn theo âm Hán Việt thông dụng trong từ điển Hán Việt. Không
  chép nguyên một từ điển có bản quyền nào.
- Chữ chưa chắc âm thì **để trống, không đoán** (`CHU_CHUA_RO` trong script: 亘 偲 傻 冴 槙).
- 9 chữ Nhật tự tạo (国字: 込 凪 匁 塀 峠 枠 柾 笹 麿) ghi `-`, nghĩa là không có âm Hán Việt gốc.
- `?` nghĩa là cố ý để trống âm, xem mục 1.

## 3. Thẻ chữ Hán khoá できる日本語 (repo, soạn tay — CHỈ ĐỌC)

- `frontend/src/app/language/[code]/dekiru/bai/hanTu*.ts` (âm HV, nghĩa Việt, On/Kun) và chỉ mục
  `kanjiIndex.ts` (bảng chữ Hán từng bài + từ vựng có nghĩa Việt). Đây là nguồn âm của 1.190 nhóm.
- Chỉ nhận phần IN HOA làm âm. Chữ thường trong ngoặc là nghĩa (`NHAN (mặt)`), không phải âm.

## 4. Danh sách chữ/từ (đã có trong repo — xem `content/ctlanguage/chuan/NGUON.md`)

- **JLPT** kanji + từ: danh sách cộng đồng của Jonathan Waller (tanos.co.uk, **CC BY**), qua davidluzgouveia/kanji-data
  (MIT) và jamsinclair/open-anki-jlpt-decks (MIT). **Ghi công:** "JLPT lists by Jonathan Waller, tanos.co.uk, CC BY".
- **HSK 3.0** chữ + từ (GF0025-2021): elkmovie/hsk30 (**MIT**, © 2021 Pleco Inc.). Pinyin lấy từ CC-CEDICT, giấy phép
  **CC BY-SA 4.0**, nên trường `py` của `tu-ghep.json` cũng theo CC BY-SA 4.0. Pinyin OCR có chỗ sai: 便宜 ghi là
  "biàn yi". Với các từ có trong `ban-gia.json`, pinyin soạn tay thắng.
- **Nghĩa Việt** của từ ghép lấy từ kho soạn tay của CT Language trong repo: `chu-de-tu/`, `so-chuyen-nganh/`,
  `tu-vung/zh/` và từ vựng Dekiru. Từ không có trong các kho này thì để trống nghĩa. Trên web, chạm vào từ để tra
  từ điển.

## 5. Bạn giả — `ban-gia.json` (soạn tay, Claude Opus soát)

- `dc: ban-gia`: cùng chữ nhưng nghĩa khác hẳn (勉強 / 勉强, 手紙 / 手纸, 大丈夫, 汽車 / 汽车, 愛人 / 爱人…).
- `dc: mot-phan`: trùng một phần hoặc lệch sắc thái (学生, 先生, 家族, 医院, 主人, 分数…).
- `dc: giong`: đã soát, nghĩa thường gặp giống nhau (経済, 銀行, 音楽…).
- **Từ ghép không có trong tệp này hiện là "chưa soát nghĩa".** Giao diện và API không được khẳng định hai bên giống
  nhau khi chưa soát.

## 6. Luật ghép từ (script)

- Một từ Nhật chỉ gồm chữ Hán, dài 2–4 chữ, được quy đổi sang giản thể như sau:
  shinjitai → phồn thể (`kJapaneseOldVariant`) → giản thể (`kSimplifiedVariant`).
  Nếu kết quả có trong kho từ Trung thì cặp đó là một từ ghép chung.
- Bỏ "chữ tương thích" U+F900–FAFF. Unihan ghi 社 → 社 (U+FA4C), nhưng đó chỉ là bản sao mã hoá.
- Âm HV của từ được chọn theo từng âm tiết pinyin: thanh điệu, phụ âm đầu và vần
  (銀行 yínháng ⇒ HÀNG; 行動 xíngdòng ⇒ HÀNH).
