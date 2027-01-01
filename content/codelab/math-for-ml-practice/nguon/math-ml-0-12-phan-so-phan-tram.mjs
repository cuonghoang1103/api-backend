import { modun } from './_mml.mjs';
import { doan, dien, sua } from './_goc.mjs';

export default modun('math-ml-0-12-phan-so-phan-tram',
  doan({
    ten: 'A quarter of the tray¦Một phần tư khay bánh',
    mo: 'A tray holds 4 equal cakes. You eat 1. Read the share as a decimal and as a percentage.¦Khay có 4 chiếc bánh bằng nhau, bạn ăn 1 chiếc. Hãy đọc phần đã ăn dưới dạng số thập phân và phần trăm.',
    setup: `eaten = 1
share = eaten / 4
percent = share * 100`,
    hoi: ['eaten', 'share', 'percent'], dap: ['1', '0.25', '25.0'],
    sai: [['The share uses the remaining cakes.¦Bạn tính phần bánh còn lại.', 1, '0.75'],
      ['The decimal was copied as a percentage.¦Bạn chép nguyên số thập phân sang ô phần trăm.', 2, '0.25']],
    goiY: 'How many parts are in the whole tray?¦Cả khay có bao nhiêu phần?',
    gt: 'One out of four gives 1/4 = 0.25. On a scale of 100 that is 0.25·100 = 25.¦Ăn 1 trong 4 chiếc nên phần ăn là 1/4 = 0,25. Đổi sang phần trăm được 0,25·100 = 25.',
    mau: 'a fraction of correct guesses becomes a percentage on a report.¦tỉ lệ dự đoán đúng có thể hiện dưới dạng phần trăm trên báo cáo.',
  }),
  dien({
    ten: 'Seats by the window¦Chỗ ngồi cạnh cửa sổ',
    mo: 'A bus has two kinds of seats, window and aisle. Find the share by the window.¦Xe buýt có ghế cạnh cửa sổ và ghế cạnh lối đi. Bạn tính phần ghế cạnh cửa sổ trong cả xe.',
    ham: 'share(window, aisle)',
    spec: ['Both counts are positive integers. Return the fraction of all seats by the window as a float from 0 to 1.¦Cả hai số ghế đều là số nguyên dương. Bạn trả về tỉ lệ ghế cửa sổ trên tổng số ghế, kiểu số thực từ 0 đến 1.'],
    dau: 'seats = window + aisle\npass\nreturn fraction',
    giai: 'seats = window + aisle\nfraction = window / seats\nreturn fraction',
    ca: [['3, 1', '0.75'], ['2, 2', '0.5'], ['1, 4', '0.2']],
    sai: [['Only one group was used as the whole.¦Bạn chỉ lấy một nhóm làm tổng.', 'window / seats', 'window / aisle'],
      ['The seats counted belong to the other group.¦Bạn đếm ghế thuộc nhóm kia.', 'window / seats', 'aisle / seats']],
    khac: 'return 1 - aisle / (aisle + window)',
    goiY: 'Which seats belong in the denominator?¦Những ghế nào phải tính vào mẫu số?',
    gt: 'The first bus has 3 + 1 = 4 seats in this example. The window share is 3/4 = 0.75.¦Ở ví dụ đầu, xe có 3 + 1 = 4 ghế, nên phần ghế cửa sổ là 3/4 = 0,75.',
    mau: 'the share of examples in a class uses the total across all classes.¦tỉ lệ mẫu của một lớp dùng tổng số mẫu của mọi lớp.',
  }),
  sua({
    ten: 'An average for the whole week¦Trung bình cả tuần',
    mo: 'A shop records the number of customers each day, including days with zero customers. An counts only days with customers when dividing.¦Quán ghi số khách từng ngày, kể cả ngày có 0 khách. Khi chia, An chỉ đếm những ngày có khách.',
    ham: 'average(counts)',
    spec: ['The input is a nonempty list of nonnegative integers. Return the daily mean as a float.¦Đầu vào là danh sách có ít nhất 1 số nguyên từ 0 trở lên. Bạn trả về số khách trung bình mỗi ngày, kiểu số thực.'],
    dau: 'total = sum(counts)\ndays = sum(n > 0 for n in counts)\nreturn total / days',
    giai: 'total = sum(counts)\ndays = len(counts)\nreturn total / days',
    ca: [['[0, 3, 6]', '3.0'], ['[0, 0]', '0.0'], ['[1, 2]', '1.5'], ['[7]', '7.0']],
    sai: [['A day with no visitors went missing.¦Bạn bỏ sót ngày vắng khách.', 'len(counts)', 'sum(n > 0 for n in counts)'],
      ['Part of the average was discarded.¦Bạn bỏ mất phần lẻ của số trung bình.', 'total / days', 'total // days']],
    khac: 'total = 0\nfor n in counts:\n    total += n\nreturn total / len(counts)',
    goiY: 'Does a day with 0 customers count as a day?¦Ngày có 0 khách có được tính vào số ngày không?',
    gt: 'All 3 days count, so (0 + 3 + 6)/3 = 3. A quiet day adds 0 to the sum but 1 to the day count.¦Cả 3 ngày đều được tính nên (0 + 3 + 6)/3 = 3. Ngày vắng khách góp 0 vào tổng nhưng vẫn thêm 1 vào số ngày.',
    mau: 'an example with zero error still counts in the mean error.¦mẫu có sai số bằng 0 vẫn được tính khi lấy sai số trung bình.',
  }),
);
