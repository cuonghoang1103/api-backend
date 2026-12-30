# Git & GitHub · Đợt 1

Phạm vi dừng ở Chương 3. Mỗi bài LESSON có một module cùng slug. Ba bài EXERCISE là mốc dự án có lab riêng. Slide và quiz dùng nội dung khoá. Mục lục xếp mốc theo số bài trong tên vì slug git-moc-N dùng số mốc.

| Bài | Đọc | Dự đoán | Sắp | Máy | Sự cố | Phỏng vấn | Tổng |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1.1 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| 1.2 | 1 | 1 | 1 | 1 | 0 | 1 | 5 |
| 1.3 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| 1.4 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| 1.5 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| git-moc-2 | 0 | 0 | 0 | 1 | 0 | 0 | 1 |
| 2.1 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| 2.2 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| 2.3 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| 2.4 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| 2.5 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| git-moc-3 | 0 | 0 | 0 | 1 | 0 | 0 | 1 |
| 3.1 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| 3.2 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| 3.3 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| 3.4 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| 3.5 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| git-moc-4 | 0 | 0 | 0 | 1 | 0 | 0 | 1 |
| Tổng | 15 | 15 | 15 | 18 | 14 | 15 | 92 |

Đọc, dự đoán và sự cố dùng choice. Sắp lệnh dùng order. Tự làm và phỏng vấn dùng manual. Bài 2.1 mô phỏng lần đẩy bị từ chối bằng tham chiếu cục bộ origin/main. Không cần máy chủ.

## Dựng và kiểm từ gốc repo

Nguồn bài nằm ở nguon/_11.mjs đến _35.mjs và _lab.mjs. Dữ liệu mẫu ghi bằng Git 2.51.1 trong Bash. Mỗi đề dùng một thư mục tạm mới. Tệp .env của bài chỉ chứa chế độ giả. Bài thực hành dùng phiên Bash mới vì setup.sh đặt biến môi trường cho phiên đó.

Chỉ dùng --ghi khi thay đổi tình huống hoặc lệnh. Đọc lại phần chênh của nguon/_mau.json trước khi xuất. Bộ xuất hỗ trợ gonTruong để giữ mỗi trường JSON trên một dòng.

```bash
node content/codelab/git-practice/nguon/_thu-git.mjs --ghi
node content/codelab/git-practice/_dung.mjs
node scripts/codelab-xuat-de.mjs --track git-practice
node scripts/codelab-xuat-de.mjs --track git-practice --kho
node scripts/codelab-kiem-noi-dung.mjs --track git-practice --chi git- --chi-tiet
node content/codelab/git-practice/_soat.mjs
node content/codelab/git-practice/nguon/_thu-git.mjs
node content/codelab/git-practice/nguon/_thu-git.mjs
node --import tsx --test frontend/src/lib/codelabToc.test.ts src/services/codeLab.practice.test.ts src/services/codeLab.cham.test.ts
```

## Ghi chú duyệt

- 3.3, quiz cuối chương. Sau git add, git diff --check thường trống. Câu sự cố 3.3 chạy cả hai lệnh và ghi nhận ba dấu còn sót với git diff --cached --check.
- 3.5. Hướng dẫn quay lại bằng reset --hard cần thêm bước kiểm trạng thái và giữ bản dự phòng. Bài luyện tạo nhánh before rồi thử lại trên nhánh riêng.
- Không thấy tệp LUAT-SOAN-BAI trong cây làm việc. Đã đối chiếu README Code Lab, EXERCISE-SPEC, hợp đồng khoá Git và hai bộ mẫu. Kiểm máy chấm tĩnh bằng Node, chưa chạy Chromium.
