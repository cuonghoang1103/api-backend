# ✍️ Luyện viết chữ Hán tiếng Trung — nguồn dữ liệu nét & giấy phép

Dữ liệu nét (thứ tự nét + đường nét SVG + đường tim từng nét) cho **3.000 chữ giản thể HSK 3.0, đủ cấp 1–6 và nhóm 7–9**
(danh sách: `content/ctlanguage/chuan/zh/hsk30-chu.json`, GF0025-2021). Phục vụ web `/language/zh/viet-chu`
và API công khai `/api/v1/ctlanguage/zh-net` (hợp đồng iOS: `docs/ctl-parity.md` › "Luyện viết chữ Hán tiếng Trung").
Cấp 1–4 dựng ngày **29/11/2026**; cấp 5, 6 và nhóm 7–9 dựng ngày **29/12/2026**. Không bảng CSDL nào.

| Tệp | Nội dung |
|---|---|
| `hsk-1.json` … `hsk-4.json` | mỗi tệp 300 chữ: `{ _banQuyen, cap, soChu, thieu, chu: { "<chữ>": { strokes, medians, radStrokes } } }` |
| `hsk-5.json`, `hsk-6.json` | cấp 5 và 6, mỗi tệp 300 chữ, cùng khuôn |
| `hsk-7-9-1.json` … `hsk-7-9-4.json` | nhóm 7–9: 1.200 chữ, cắt đều 4 **phần** 300 chữ theo thứ tự pinyin của danh sách. Chuẩn gộp chung cấp 7–9, nên phần 1–4 KHÔNG phải cấp 7, 8, 9 |
| `muc-luc.json` | sinh cùng lúc: chữ + số nét + chữ thiếu nét của từng tệp (không có nét). Máy chủ trả danh sách từ đây, chỉ mở tệp nét khi cần |
| `am-doc.json` | **soạn tay** 29/12/2026: âm đọc cho 322 chữ nhiều âm hoặc gộp nhiều chữ phồn thể, kèm âm Hán Việt và nghĩa khi Cầu Hán Việt chọn nhầm nhóm (xem dưới) |
| `nghia.json` | **soạn tay** 29/12/2026: nghĩa Việt ngắn theo cách dùng tiếng Trung. Thắng nghĩa trong `am-doc.json` và `../han-viet/chu.json`, vì nghĩa ở `chu.json` lấy từ thẻ chữ của khoá tiếng Nhật |
| `ARPHICPL.TXT` | **nguyên văn** giấy phép Arphic Public License — KHÔNG được sửa (APL mục 1) |

Dựng lại: `node scripts/zh-net-tach.mjs` · kiểm khớp nguồn + giấy phép: `node scripts/zh-net-tach.mjs --kiem`.
Test: `npx tsx --test src/routes/ctlanguage.zhNet.routes.test.ts`.

## Nguồn: Make Me a Hanzi → hanzi-writer-data 2.0.1

- Dự án **Make Me a Hanzi** (https://github.com/skishore/makemeahanzi, Shaunak Kishore) trích đường nét từ hai phông
  của **Arphic Technology** (AR PL KaitiM GB / AR PL UKai) và soạn thứ tự nét + đường tim (median) từng nét.
- Gói npm **`hanzi-writer-data`** 2.0.1 (https://github.com/chanind/hanzi-writer-data, David Chanin) đóng gói lại dữ
  liệu đó theo từng chữ — gói này **đã là phụ thuộc của backend** (`package.json`, dùng cho `/my-language/hanzi-stroke`),
  nên không tải thêm gì: script **chỉ đọc** các tệp `node_modules/hanzi-writer-data/<chữ>.json`, không chạy mã của gói.
- Đủ 3.000/3.000 chữ có nét (6 cấp × 300 + nhóm 7–9: 1.200; `thieu` rỗng ở cả 10 tệp). Khớp số chữ của chuẩn GF0025-2021
  (300 × 6 + 1.200) ghi ở `content/ctlanguage/chuan/NGUON.md`.
- **Đối chiếu số nét** (29/12/2026, cả 3.000 chữ) với `kTotalStrokes` của Unihan: 2.825 chữ khớp; 175 chữ lệch đều vì Unihan
  đếm theo dạng phồn thể (艹 4 nét, 辶 4, 阝 3, 衤 6, 及 4, 骨 10…). Dữ liệu ở đây theo cách đếm của Trung Quốc đại lục, đúng
  với chữ giản thể (边 5, 花 7, 及 3, 骨 9).

## Giấy phép — Arphic Public License (APL)

- Phần **đồ hoạ nét** (graphics) của Make Me a Hanzi theo **Arphic Public License** (Arphic Technology Co., Ltd., 1999).
  Phần **từ điển** (`dictionary.txt`, LGPL) KHÔNG dùng — pinyin / nghĩa / âm Hán Việt lấy từ Cầu Hán Việt
  (`content/ctlanguage/han-viet/`, xem NGUON.md bên đó).
- APL cho phép sao chép, phân phối, sửa đổi, kể cả dùng thương mại, với điều kiện:
  1. kèm **nguyên văn** `ARPHICPL.TXT` (có ở thư mục này);
  2. tệp đã sửa phải ghi **rõ sửa gì, khi nào** (mục 2a) ⇒ trường `_banQuyen` ở đầu mỗi `hsk-*.json`.
     Ta chỉ **lọc bớt chữ** (giữ 3.000 chữ HSK) và gộp vào một tệp mỗi cấp (nhóm 7–9: bốn tệp) — `strokes` / `medians` / `radStrokes` của
     từng chữ giữ **nguyên** (script `--kiem` so từng chữ với gói nguồn);
  3. bản sửa phải **sẵn có tự do** cho mọi bên theo cùng giấy phép (mục 2b) ⇒ API công khai
     `GET /api/v1/ctlanguage/zh-net/cap/<1-6 hoặc 7-9-1…7-9-4>/net` trả nguyên tệp (kèm `_banQuyen`), không cần đăng nhập.
- **Ghi công hiển thị** (web cuối trang luyện viết; app iOS phải hiện ở màn luyện viết hoặc trang Giới thiệu):
  "Nét chữ: Make Me a Hanzi (hanzi-writer-data) — © Arphic Technology 1999, Arphic Public License."

## Âm đọc soạn tay — `am-doc.json`

Pinyin, âm Hán Việt và nghĩa lấy từ Cầu Hán Việt. Bên đó mỗi nhóm là một chữ PHỒN thể và âm lấy từ Unihan, nên chữ giản thể
gộp nhiều chữ phồn (钟 = 鐘 + 鍾, 药 = 藥 + 葯) có lúc rơi vào nhóm hiếm: 当 hiện nghĩa "tiếng chuông", 脏 hiện "nội tạng" zàng,
茄 ghi jiā, 佛 ghi fú, 卷 và 税 không có pinyin. Bảng này ghi lại âm thường dùng (âm hay gặp nhất đứng đầu) và thắng Cầu Hán Việt.
Cách soát: gom mọi âm của từng chữ trong 11.092 từ HSK 3.0 theo CC-CEDICT, soạn tay những chữ lệch, rồi kiểm lại rằng mọi âm
trong bảng đều có thật trong CC-CEDICT. Chữ khẩu ngữ chưa chắc âm Hán Việt (掰, 揍, 耍… 71 chữ nhóm 7–9 và 傻) để trống, không đoán.

Trường `kVietnamese` của Unihan trộn âm Nôm với âm Hán Việt (扒 "bắt", 垮 "khoai", 磋 "gây, tha, xay, xây, xoay"). Ngày 29/12/2026
đã soát mọi chữ trong bộ 3.000 còn lấy âm từ nguồn đó: 9 chữ có sẵn âm Hán Việt trong danh sách thì giữ đúng âm đó (磋 tha, 棍 côn,
烛 chúc…), 13 chữ chỉ có âm Nôm hoặc âm của nghĩa khác (搓 "sai") thì để trống. 缴 cũng để trống: Unihan ghi hai phiên thiết 古了 (jiǎo,
nộp) và 之若 (zhuó), "chước" là âm của phiên thiết sau, còn âm Hán Việt cho nghĩa "nộp" thì nguồn trong máy không ghi.

## Định dạng nét (giống hệt hanzi-writer `CharacterJson`)

- Hệ toạ độ **1024 × 1024**, trục y **hướng LÊN**, gốc lệch: vẽ SVG cần `transform="scale(1,-1) translate(0,-900)"`
  (tức `y_màn_hình = 900 − y`).
- `strokes[i]` — đường **bao** (đa giác kín, tô `fill`) của nét thứ i, đúng thứ tự viết.
- `medians[i]` — đường **tim** của nét i: mảng điểm `[x, y]` theo **chiều viết** (điểm đầu = chỗ đặt bút). Dùng để
  chạy hoạt hình (vạch nét dày theo median, cắt bởi `strokes[i]`) và **chấm nét** (so nét người viết với median).
- `radStrokes` — chỉ số các nét thuộc bộ thủ (có thể rỗng).
