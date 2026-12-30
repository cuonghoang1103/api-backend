# Git & GitHub · Đợt 1

Phạm vi dừng ở Chương 6. Mỗi bài LESSON có một module cùng slug. Sáu bài EXERCISE là mốc dự án có lab riêng. Slide và quiz dùng nội dung khoá. Mục lục xếp mốc theo số bài trong tên vì slug git-moc-N dùng số mốc.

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
| 4.1 | 1 | 1 | 1 | 1 | 2 | 1 | 7 |
| 4.2 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| 4.3 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| 4.4 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| 4.5 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| git-moc-5 | 0 | 0 | 0 | 1 | 0 | 0 | 1 |
| 5.1 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| 5.2 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| 5.3 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| 5.4 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| git-moc-6 | 0 | 0 | 0 | 1 | 0 | 0 | 1 |
| 6.1 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| 6.2 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| 6.3 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| 6.4 | 1 | 1 | 1 | 1 | 1 | 1 | 6 |
| git-moc-7 | 0 | 0 | 0 | 1 | 0 | 0 | 1 |
| Tổng | 28 | 28 | 28 | 34 | 28 | 28 | 174 |

Đọc, dự đoán và sự cố dùng choice. Sắp lệnh dùng order. Tự làm và phỏng vấn dùng manual. Bài 2.1 mô phỏng lần đẩy bị từ chối bằng tham chiếu cục bộ origin/main. Chương 5 dùng hai kho bare cục bộ hub.git và copy.git. Bài 5.3 ghi nhận lần đẩy thật bị từ chối khi bản sao peer đẩy trước. Chương 6 mô phỏng quy trình duyệt bằng bản vá, mẫu PR và lời phản hồi lưu cục bộ.

## Dựng và kiểm từ gốc repo

Chương 1–3 dùng nguon/_11.mjs đến _35.mjs, _lab.mjs và phần chữ ở _viet1.mjs đến _viet3.mjs, _noi.mjs. Chương 4–6 dùng _bon.mjs, _42.mjs đến _45.mjs, _nam.mjs, _sau.mjs và _moc.mjs. Dữ liệu mẫu ghi bằng Git 2.51.1 trong Bash. Mỗi đề dùng một thư mục tạm mới. Tệp .env của bài chỉ chứa chế độ giả. Bài thực hành dùng phiên Bash mới vì setup.sh đặt biến môi trường cho phiên đó.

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

- 4.1 và 4.4. Cụm “ít nhất 30 ngày” dễ bị hiểu là bảo đảm. Thời hạn phụ thuộc cấu hình và cách dọn reflog. Bài 4.4 giữ lại commit bằng nhánh mới ngay khi tìm được.
- Bản luyện đã bỏ câu đệm, tách lỗi hay gặp khỏi lời giải, thêm thuật ngữ ở đầu bài, bước làm có số và hướng dẫn Git Bash. Mỗi bài phỏng vấn có ba tiêu chí và câu hỏi tiếp.
- 112 câu chọn và sắp lệnh đã được giải lại từ đề. Hai bộ chấm tĩnh đều chấp nhận câu trả lời và đánh trượt bài bỏ trống. Mỗi vị trí đúng xuất hiện 21 lần.
- Không thấy tệp LUAT-SOAN-BAI trong cây làm việc. Đã đối chiếu README Code Lab, EXERCISE-SPEC, hợp đồng khoá Git và hai bộ mẫu. Kiểm máy chấm tĩnh bằng Node, chưa chạy Chromium.
