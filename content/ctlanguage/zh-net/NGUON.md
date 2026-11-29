# ✍️ Luyện viết chữ Hán tiếng Trung — nguồn dữ liệu nét & giấy phép

Dữ liệu nét (thứ tự nét + đường nét SVG + đường tim từng nét) cho **1.200 chữ giản thể HSK 3.0 cấp 1–4**
(danh sách: `content/ctlanguage/chuan/zh/hsk30-chu.json`, GF0025-2021). Phục vụ web `/language/zh/viet-chu`
và API công khai `/api/v1/ctlanguage/zh-net` (hợp đồng iOS: `docs/ctl-parity.md` › "Luyện viết chữ Hán tiếng Trung").
Dựng ngày **29/11/2026**. Không bảng CSDL nào.

| Tệp | Nội dung |
|---|---|
| `hsk-1.json` … `hsk-4.json` | mỗi tệp 300 chữ: `{ _banQuyen, cap, soChu, thieu, chu: { "<chữ>": { strokes, medians, radStrokes } } }` |
| `ARPHICPL.TXT` | **nguyên văn** giấy phép Arphic Public License — KHÔNG được sửa (APL mục 1) |

Dựng lại: `node scripts/zh-net-tach.mjs` · kiểm khớp nguồn + giấy phép: `node scripts/zh-net-tach.mjs --kiem`.
Test: `npx tsx --test src/routes/ctlanguage.zhNet.routes.test.ts`.

## Nguồn: Make Me a Hanzi → hanzi-writer-data 2.0.1

- Dự án **Make Me a Hanzi** (https://github.com/skishore/makemeahanzi, Shaunak Kishore) trích đường nét từ hai phông
  của **Arphic Technology** (AR PL KaitiM GB / AR PL UKai) và soạn thứ tự nét + đường tim (median) từng nét.
- Gói npm **`hanzi-writer-data`** 2.0.1 (https://github.com/chanind/hanzi-writer-data, David Chanin) đóng gói lại dữ
  liệu đó theo từng chữ — gói này **đã là phụ thuộc của backend** (`package.json`, dùng cho `/my-language/hanzi-stroke`),
  nên không tải thêm gì: script **chỉ đọc** các tệp `node_modules/hanzi-writer-data/<chữ>.json`, không chạy mã của gói.
- Đủ 1.200/1.200 chữ HSK 1–4 có nét (cấp 1: 300 · cấp 2: 300 · cấp 3: 300 · cấp 4: 300; `thieu` rỗng ở cả 4 tệp).

## Giấy phép — Arphic Public License (APL)

- Phần **đồ hoạ nét** (graphics) của Make Me a Hanzi theo **Arphic Public License** (Arphic Technology Co., Ltd., 1999).
  Phần **từ điển** (`dictionary.txt`, LGPL) KHÔNG dùng — pinyin / nghĩa / âm Hán Việt lấy từ Cầu Hán Việt
  (`content/ctlanguage/han-viet/`, xem NGUON.md bên đó).
- APL cho phép sao chép, phân phối, sửa đổi, kể cả dùng thương mại, với điều kiện:
  1. kèm **nguyên văn** `ARPHICPL.TXT` (có ở thư mục này);
  2. tệp đã sửa phải ghi **rõ sửa gì, khi nào** (mục 2a) ⇒ trường `_banQuyen` ở đầu mỗi `hsk-*.json`.
     Ta chỉ **lọc bớt chữ** (giữ chữ HSK 1–4) và gộp vào một tệp mỗi cấp — `strokes` / `medians` / `radStrokes` của
     từng chữ giữ **nguyên** (script `--kiem` so từng chữ với gói nguồn);
  3. bản sửa phải **sẵn có tự do** cho mọi bên theo cùng giấy phép (mục 2b) ⇒ API công khai
     `GET /api/v1/ctlanguage/zh-net/cap/<1-4>/net` trả nguyên tệp (kèm `_banQuyen`), không cần đăng nhập.
- **Ghi công hiển thị** (web cuối trang luyện viết; app iOS phải hiện ở màn luyện viết hoặc trang Giới thiệu):
  "Nét chữ: Make Me a Hanzi (hanzi-writer-data) — © Arphic Technology 1999, Arphic Public License."

## Định dạng nét (giống hệt hanzi-writer `CharacterJson`)

- Hệ toạ độ **1024 × 1024**, trục y **hướng LÊN**, gốc lệch: vẽ SVG cần `transform="scale(1,-1) translate(0,-900)"`
  (tức `y_màn_hình = 900 − y`).
- `strokes[i]` — đường **bao** (đa giác kín, tô `fill`) của nét thứ i, đúng thứ tự viết.
- `medians[i]` — đường **tim** của nét i: mảng điểm `[x, y]` theo **chiều viết** (điểm đầu = chỗ đặt bút). Dùng để
  chạy hoạt hình (vạch nét dày theo median, cắt bởi `strokes[i]`) và **chấm nét** (so nét người viết với median).
- `radStrokes` — chỉ số các nét thuộc bộ thủ (có thể rỗng).
