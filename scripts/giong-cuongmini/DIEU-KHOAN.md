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

## Tiếng Trung: Kokoro v1.1-zh, giọng zf_038
Mô hình ghi Apache-2.0 (https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh), dữ liệu giọng Trung do LongMaoData góp. Ghi nguồn "Kokoro-82M (hexgrad), LongMaoData". Mô hình nền có dữ liệu Koniwa (CC BY 3.0) và SIWIS (CC BY 4.0).
45 câu ở sảnh ngoại ngữ: giọng thường, sinh từ pinyin soạn tay, nén 32 kHz 48 kbps. Bản gốc ở kho giọng của chủ web, tieng-trung-C/cau-o-sanh.

## Tiếng cảm thán dùng ở mọi trang (đọc lại 24/12/2026)
- 春歌ナナ: dùng cho web có thu phí, app, và làm giọng cho nhân vật khác đều được; phải ghi nguồn ở nơi người dùng xem được. Có ở Cài đặt → Giao diện, trang Giới thiệu, sảnh ngoại ngữ, khoá Dekiru.
- Không để bị hiểu là sản phẩm chính thức của họ. Cho hát để kinh doanh thì phải liên hệ trước.

## Tiếng Việt: CuongMiniVer8
Làm từ giọng của chính chủ web, đọc bằng F5-TTS. Không nhân bản giọng người khác. Điều khoản chi tiết để ở kho giọng của chủ web.
Cách tạo: `cam-than-viet.py` thu câu ngắn trong câu dài rồi cắt, `cam-than-viet-chat.py` kiểu a.

## Bảng chào mỗi ngày của khoá ngoại ngữ (29/12/2026)
69 câu mỗi tiếng (đủ ba tiếng, bật ở `DA_THU` trong `chaoCau.ts`), ở `frontend/public/sounds/cuongmini/chao-khoa/<ja|en|zh>/`: Nana, Mochi, zf_038. Chữ ở `sach-hoc/chaoCau.ts`; `npx tsx scripts/giong-cuongmini/chao-khoa.ts <thư mục>` xuất danh sách cho xưởng giọng (`./noi <tiếng> <tệp> --tung-cau`), cách đọc tiếng Nhật ở `chao-khoa-kana.ts`. Thu xong thì chạy lại với `--ghi` để cập nhật `chao-khoa.json`. Nén -17 LUFS, một kênh 32 kHz, 40 kbps.
Dòng ghi nguồn có ngay trên bảng (Nhật, Trung). 86 câu phản ứng tiếng Trung ở `song/zh/`: lời ở `song-zh.json`, đánh số trùng `phanUng/loi.json`.
Câu Trung nào máy đo thanh điệu không qua sau ba vòng thì đổi lời: tránh 今天再…, câu kết bằng 真棒, hai thanh 3 liền nhau, 啦 và 哦 ở cuối.
