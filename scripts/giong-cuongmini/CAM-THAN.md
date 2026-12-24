# Tiếng cảm thán của CuongMini

Chủ web duyệt ngày 24/12/2026: KHÔNG có tiếng bíp; giọng Nana là mặc định của CuongMini, các giọng khác người dùng tự chọn trong Cài đặt.

- `nana/`: 14 biểu cảm, mỗi biểu cảm hai cách đọc (`tên-1.mp3`, `tên-2.mp3`).
- `nana-viet/`: 4 câu tiếng Việt Nana tập nói, ghép từ âm Nhật nên hơi ngọng.
- Bản gốc chưa thêm chất robot nằm ngoài kho mã, trong kho giọng của chủ web.

| Tệp | Biểu cảm | Lời | Đọc là |
|---|---|---|---|
| chao | Chào | やっほー！ | Yahhō! |
| phanKhich | Vui quá | わーい！ | Wāi! |
| cuoiTit | Cười khúc khích | えへへ | Ehehe |
| hoi | Tò mò | んー？ (cách 1), なになに？ (cách 2) | Nn? / Nani nani? |
| ngacNhien | Ngạc nhiên | わっ！ | Wa! |
| tuHao | Tự hào | えっへん！ | Ehhen! |
| ngai | Ngượng | えへ… | Ehe… |
| ngap | Ngáp | ふわぁ〜 | Fuwaa |
| tiec | Tiếc | あらら… | Arara… |
| coVu | Cố lên | ファイト！ | Faito! |
| dangNghi | Đang nghĩ | うーん… | Ūn… |
| nghiRa | Nghĩ ra rồi | あっ、そっか！ | A, sokka! |
| dung | Đúng rồi | せいかい！ (cách 1), ピンポーン！ (cách 2) | Seikai! / Pinpōn! |
| xongBai | Xong bài | やったー！ | Yattā! |

| Tệp | Câu | Kana đưa cho máy đọc |
|---|---|---|
| viet-chao | xin chào | シンチャオ |
| viet-gioi | giỏi quá | ゾイクア |
| viet-coLen | cố lên | コーレン |
| viet-tamBiet | tạm biệt | タムビエッ |

**Cách tạo.** Chạy VOICEVOX (nhân vật 54), `cam-than-nana.py <thư mục ra>` rồi `robot.lam('nhe', vào, ra, tit=False)` trong `robot.py`. Máy đọc từ cảm thán rất phẳng nên cao độ và độ dài từng âm được đặt tay, nằm trong bảng B của `cam-than-nana.py`.

**Ghi nguồn bắt buộc** ở nơi người dùng xem được: `VOICEVOX:春歌ナナ (CV:春歌ナナ)`. Không để bị hiểu là sản phẩm chính thức của họ. Cho hát để kinh doanh thì phải hỏi trước. Điều khoản đọc lại ngày 24/12/2026: https://nanahira.jp/haruka_nana/guideline.html

## Tiếng Anh, Mochi (`mochi/`, gốc ở `goc-wav-mochi/`)

| Tệp | Lời |
|---|---|
| chao-1 | Hi there! |
| chao-2 | Hello, hello! |
| phanKhich-1 | Yippee! |
| phanKhich-2 | Yay, yay! |
| cuoiTit-1 | Hee hee hee! |
| cuoiTit-2 | Ha ha, hee hee! |
| hoi-1 | Hmm? |
| hoi-2 | Oh? What's this? |
| ngacNhien-1 | Whoa! |
| ngacNhien-2 | Oh, wow! |
| tuHao-1 | Ta-da! |
| tuHao-2 | Pretty cool, huh? |
| ngai-1 | Aww, stop it. |
| ngai-2 | Oh, you're so sweet. |
| ngap-1 | Haaah... so sleepy. |
| ngap-2 | I'm so sleepy... |
| tiec-1 | Oh no... |
| tiec-2 | Aww, so close. |
| coVu-1 | You can do it! |
| coVu-2 | Go, go, go! |
| dangNghi-1 | Hmm, let me think... |
| dangNghi-2 | Let me see... |
| nghiRa-1 | Oh! I got it! |
| nghiRa-2 | Aha! I know it! |
| dung-1 | Yes! That's right! |
| dung-2 | Yes! That's right! |
| xongBai-1 | We did it! |
| xongBai-2 | All done! Yay! |

Cách tạo: Chatterbox (giấy phép MIT), `sinh.py` với `mochi.json`, thu hai tới ba lần rồi chọn theo `mochi-chon.json`; `robot.lam('en', vào, ra, tit=False)`.

## Tiếng Trung, giọng C (`trung/` giọng thường, `trung-robot/` thêm chất robot, gốc ở `goc-wav-trung/`)

| Tệp | Lời | Pinyin |
|---|---|---|
| chao-1 | 嗨！ | Hāi! |
| chao-2 | 你好呀！ | Nǐ hǎo ya! |
| phanKhich-1 | 耶！ | Yē! |
| phanKhich-2 | 好开心呀！ | Hǎo kāixīn ya! |
| cuoiTit-1 | 嘻嘻！ | Xīxī! |
| cuoiTit-2 | 嘿嘿嘿！ | Hēi hēi hēi! |
| hoi-1 | 嗯？ | Ńg? |
| hoi-2 | 这是什么呀？ | Zhè shì shénme ya? |
| ngacNhien-1 | 哇！ | Wā! |
| ngacNhien-2 | 哎呀，真的吗？ | Āiyā, zhēn de ma? |
| tuHao-1 | 当当当！ | Dāng dāng dāng! |
| tuHao-2 | 我厉害吧？ | Wǒ lìhai ba? |
| ngai-1 | 哎呀，不好意思。 | Āiyā, bù hǎoyìsi. |
| ngai-2 | 嘿嘿，谢谢你。 | Hēihēi, xièxie nǐ. |
| ngap-1 | 啊，好困哦。 | Ā, hǎo kùn o. |
| ngap-2 | 有点儿困了。 | Yǒudiǎnr kùn le. |
| tiec-1 | 哎呀！ | Āiyā! |
| tiec-2 | 差一点儿！ | Chà yìdiǎnr! |
| coVu-1 | 加油！ | Jiāyóu! |
| coVu-2 | 你可以的！ | Nǐ kěyǐ de! |
| dangNghi-1 | 嗯，让我想想。 | Ǹg, ràng wǒ xiǎngxiang. |
| dangNghi-2 | 等一下哦。 | Děng yíxià o. |
| nghiRa-1 | 啊，我知道了！ | Ā, wǒ zhīdào le! |
| nghiRa-2 | 有办法了！ | Yǒu bànfǎ le! |
| dung-1 | 答对啦！ | Dáduì la! |
| dung-2 | 没错！ | Méi cuò! |
| xongBai-1 | 做到啦！ | Zuòdào la! |
| xongBai-2 | 太棒了！ | Tài bàng le! |

Cách tạo: Kokoro v1.1-zh, giọng zf_038 (Apache-2.0), sinh từ pinyin; hai bản làm bằng `cam-than-trung.sh`. Ghi nguồn: Kokoro-82M (hexgrad), LongMaoData.

## Lên web
`frontend/public/sounds/cuongmini/cam-than/<giọng>/`: nén lại từ các tệp trên, một kênh; Nana 32 kHz 40 kbps, ba giọng kia 24 kHz 32 kbps. Mỗi giọng dưới 155 KB. Luật kêu: `components/cuongmini/tieng/boTieng.ts`.
