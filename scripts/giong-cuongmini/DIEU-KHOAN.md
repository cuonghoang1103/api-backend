# Điều khoản giọng đọc của CuongMini (tra ngày 24/12/2026)

## Tiếng Anh: Chatterbox, giọng mặc định đi kèm
Giấy phép MIT (https://github.com/resemble-ai/chatterbox). Không nhân bản giọng ai.

## Tiếng Nhật: VOICEVOX
- Phần mềm: https://voicevox.hiroshiba.jp/term/ . "商用・非商用問わず利用することができます"; phải ghi nguồn VOICEVOX; tiếng tạo ra theo thêm quy ước của từng nhân vật.
- Cách ghi khi chỉ dùng tiếng: https://voicevox.hiroshiba.jp/qa/ . Ghi "VOICEVOX:tên nhân vật" ở chỗ người dùng tìm là thấy.

| Nhân vật | Quy ước | Web có thu phí | Làm tiếng cho nhân vật khác | Ghi nguồn |
|---|---|---|---|---|
| 春歌ナナ (mã 54) | https://nanahira.jp/haruka_nana/guideline.html (bản 30/03/2023) | được | nói rõ là được ("問題ありません") | VOICEVOX:春歌ナナ, mong ghi thêm CV |
| ずんだもん (mã 3) | https://zunko.jp/con_ongen_kiyaku.html | được | không nhắc tới | VOICEVOX:ずんだもん |
| 東北きりたん (mã 108) | cùng trang với ずんだもん | được | không nhắc tới | VOICEVOX:東北きりたん |

Cấm ở cả ba: nội dung trái thuần phong mỹ tục, chính trị, tôn giáo; trang ずんだもん cấm thêm dùng cho "情報商材" (gói dạy làm giàu) và tin giả.
Đã loại ナースロボ＿タイプＴ (https://www.krnr.top/rules): hợp vai robot nhưng cấm ghép tiếng vào hình do AI tạo và cấm đổi giọng bằng công cụ khác.
Không quy ước nào ở trên nhắc tới việc chỉnh tiếng; ở đây chỉ thêm hai tiếng tít và chút vang, きりたん dời đều hai nửa cung.

Đang dùng: 春歌ナナ (chủ web chọn 24/12/2026). Dòng ghi nguồn: `linh-vat-sanh/NguonGiong.tsx`, có ở sảnh (hai phong cách) và trang khoá Dekiru; test giữ.

## Tiếng Trung
Máy nhà chưa có bộ đọc nào dùng được: F5-TTS có trong máy nhưng trọng số chỉ cho phi thương mại (CC BY-NC) và phải nhân bản giọng mẫu; espeak-ng đọc được nhưng tiếng rất máy.
Dự định dùng Azure (scripts/cuongmini/thu-giong.mjs).
