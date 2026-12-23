# CuongMini Pro, Pro 2, Max: model, độ trễ, chi phí (đo 23–24/12/2026)

Năm câu khó, trong đó một câu bắt đọc mã trong ảnh, prompt thật của khung chat. "$" là đô la của cổng.

| Cổng, model | Đúng | Chữ đầu giữa / lâu nhất | Token vào / ra | $ mỗi câu |
|---|---|---|---|---|
| gwai `claude-haiku-5-5` | 5/5 | 2,8 / 7,3 s | 7.100 / 150 | 0,00005 (ước) |
| gwai `claude-sonnet-5-5` | 5/5 | 4,7 / 6,9 s | 9.700 / 560 | 0,0016 (ước) |
| gwai `claude-opus-5-5` | 5/5 | 5,0 / 6,5 s | 9.300 / 440 | 0,0029 (ước) |
| modelapi `gpt-6-sol` | 5/5 | 8,3 / 16,3 s | 7.000 / 310 | 0,034 |
| modelapi `claude-opus-5-5` | 5/5 | 5,1 / 7,9 s | 9.200 / 400 | 0,090 |
| modelapi `gpt-6.2-astra` | 5/5 | 7,7 / 21,2 s | 5.300 / 410 | 0,053 |
| modelapi `gpt-6.1-terra` | 5/5 | 9,4 / 21,3 s | 5.300 / 440 | 0,014 |
| modelapi `gpt-5.6-sol` | 5/5 | 9,9 / 14,0 s | 6.100 / 510 | 0,041 |

Luật chấm tự động bắt trượt ba câu trả lời về chỉ mục (Haiku, Terra 6.1, 5.6-sol); đọc lại thì nội dung đúng, chỉ dùng chữ khác.
`6.1-sol`, `6.2-sol`, `6.3-astra`, `opus-5-6`, `sonnet-5-6` trên modelapi có giá gấp 15 lần trở lên nên không dùng.

**Chuỗi đã chọn** (`src/services/cuongMini/chuoiBac.ts`)
- Pro: gwai Haiku 5.5 → modelapi Haiku 5.5 → `gpt-6.1-terra`
- Pro 2: gwai Sonnet 5.5 → `gpt-6-sol`
- Max: gwai Opus 5.5 → modelapi Opus 5.5 → `gpt-6.2-astra`
- Hết các lớp trên: chính hãng nếu còn key có tiền, rồi 3.11.

**Khi gwai lỗi.** Trước: Pro 2 và Max rơi về 3.11. Sau: đúng bậc đó trả lời, chữ đầu 2,7 s (Pro 2) và 3,6 s (Max) với câu ngắn; phần mất thêm do thử gwai là 3–6 ms khi cổng trả lỗi ngay. Cổng treo không trả lời thì mất tối đa 40 s (Max 60 s) cho lượt đó, hai lượt liền thì cổng nghỉ 60 s.

**Giá gwai là số ước.** Cổng này không mở sổ cho máy đọc. Bảng dùng 1/16 giá hãng, con số ghi trong mã từ 10/11/2026, chưa đối chiếu được. Thấy lệch trên trang của gwai thì đặt `CUONGMINI_GWAI_HE_SO`.

**Trần theo phút.** gwai: 6 luồng Haiku cùng lúc thì 10 câu đầu được, 14 câu sau bị 429. modelapi nhóm Claude: có lúc 4 câu trong 20 giây đã 429. Nhóm GPT của modelapi chạy 50 câu với 4 luồng không bị.

## Chi phí nếu tài khoản thường dùng hết lượt (20 Pro + 20 Pro 2 + 10 Max một ngày)

| | gwai trả lời hết (ước) | modelapi trả lời hết |
|---|---|---|
| Một người | 0,06 $ | 1,6 $ |
| 10 người | 0,6 $ | 16 $ |
| 100 người | 6 $ | 160 $ |

Ngăn chung `WEB_CHAT_THUONG_USD_NGAY` mặc định 3 $ nên thực tế dừng ở đó: đủ cho khoảng 50 người dùng hết lượt qua gwai, hoặc 2 người nếu cả ngày phải đi modelapi.
