# Lời giải tham chiếu · Reference solutions — "Đọc code cũ và refactor" (cuongthai.com)

Mỗi tệp `.patch` là một commit. Tự làm lab trước, rồi mới mở phần này để so.
*Each `.patch` file is one commit. Do the lab yourself first, then open these to compare.*

Đặt cạnh hai repo lab đã giải nén · *Put it next to the two unzipped lab repositories*:

```
lgc/
├── legacy-thu-vien/
├── legacy-express/
└── loi-giai/
```

## Cần nền của một chương mà chưa làm hết lab trước đó · Need a chapter's starting state

```bash
bash loi-giai/dung-nen.sh java ch8    # legacy-thu-vien: ch4 | ch5 | ch6 | ch7 | ch8
bash loi-giai/dung-nen.sh node ch8    # legacy-express : ch3 | ch5 | ch6 | ch7 | ch8
```

Script tạo một nhánh git cho mỗi chương trên bản lab vừa giải nén (Windows: chạy trong Git Bash). Bài 9.1 bắt đầu từ `ch8`.
*The script creates one git branch per chapter on a freshly unzipped lab (Windows: use Git Bash). Lesson 9.1 starts from `ch8`.*

Số test phải xanh · *Tests that must be green*: Java `ch4` 16, `ch5` 33, `ch6` 49 (JDK 8), `ch8` 50 (JDK 17) · Node `ch3` 8, `ch5` 21 (Node 14), `ch8` 24 (Node 24).
Test Java cần MySQL của lab: `docker compose up -d db`, rồi đặt `DB_URL` như bài 3.1.
*The Java tests need the lab's MySQL: `docker compose up -d db`, then set `DB_URL` as in lesson 3.1.*

Máy hoặc CI không đặt múi giờ Việt Nam: thêm `TZ=Asia/Ho_Chi_Minh` trước lệnh test, vì fixture ghi giờ Việt Nam; chạy ở giờ UTC thì ba test phí trễ và test "quá hạn" sẽ đỏ.
*If your machine or CI is not on Vietnam time, put `TZ=Asia/Ho_Chi_Minh` before the test command: the fixtures hold Vietnam times, so on UTC the late-fee and "overdue" tests fail.*

## Trong gói có gì · What is inside

| | |
|---|---|
| `ch3/` … `ch8/` | lời giải từng chương, README riêng ở mỗi thư mục · *per-chapter solutions, each with its own README (Vietnamese)* |
| `ch9/` | lời giải dự án cuối khoá, xem sau khi tự làm xong · *the capstone's solution; open it after you finish* |

Trong bài, đường `lab/loi-giai/…` chính là thư mục này. · *In the lessons, `lab/loi-giai/…` means this folder.*
