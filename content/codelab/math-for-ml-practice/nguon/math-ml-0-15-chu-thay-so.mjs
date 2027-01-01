import { modun } from './_mml.mjs';
import { doan, dien, sua } from './_goc.mjs';

export default modun('math-ml-0-15-chu-thay-so',
  doan({
    ten: 'A ride of 2 kilometres¦Chuyến xe 2 km',
    mo: 'A ride costs 10 thousand to start plus 5 thousand per kilometre. Try the formula for 2 km.¦Xe ôm lấy 10 nghìn mở cửa và 5 nghìn mỗi ki-lô-mét. Bạn thử thay quãng đường 2 km vào công thức.',
    setup: `x = 2
distance_fee = 5 * x
fare = 10 + distance_fee`,
    hoi: ['x', 'distance_fee', 'fare'], dap: ['2', '10', '20'],
    sai: [['The rate was copied without using the distance.¦Bạn chép đơn giá mà chưa dùng quãng đường.', 1, '5'],
      ['The opening fee was charged per kilometre.¦Bạn tính phí mở cửa theo từng ki-lô-mét.', 2, '30']],
    goiY: 'Which amount appears just once?¦Khoản nào chỉ tính 1 lần?',
    gt: 'Substituting 2 for x gives 5·2 = 10 for distance and 10 + 10 = 20 in total.¦Thay x bằng 2, tiền đường là 5·2 = 10, tổng cộng 10 + 10 = 20.',
    mau: 'a formula can take a different input for each example.¦cùng một công thức có thể nhận đầu vào khác nhau cho từng mẫu.',
  }),
  dien({
    ten: 'Tokens for the games¦Xu chơi trò chơi',
    mo: 'An arcade gives you 4 tokens at entry and 2 extra tokens per game you finish. You spend none.¦Khu trò chơi tặng bạn 4 xu lúc vào cửa và thêm 2 xu mỗi khi bạn chơi xong một trò. Bạn giữ lại hết số xu.',
    ham: 'tokens(games)',
    spec: ['The game count is a nonnegative integer. Return the total number of tokens as an integer.¦Số trò đã chơi xong là số nguyên từ 0 trở lên. Bạn trả về tổng số xu, kiểu số nguyên.'],
    dau: 'extra = games * 2\npass\nreturn total',
    giai: 'extra = games * 2\ntotal = 4 + extra\nreturn total',
    ca: [['3', '10'], ['0', '4'], ['1', '6'], ['5', '14']],
    sai: [['The entry gift was repeated.¦Quà vào cửa bị tính lặp.', '4 + extra', '4 * games + extra'],
      ['The total leaves out a gift.¦Tổng còn thiếu một khoản tặng.', '4 + extra', 'extra']],
    khac: 'total = 4\nfor game in range(games):\n    total += 2\nreturn total',
    goiY: 'Check the count before you play anything.¦Bạn thử tính số xu lúc chưa chơi trò nào.',
    gt: 'Each game adds 2 to the 4 you already have. For 3 games the formula gives 4 + 2·3 = 10.¦Mỗi trò thêm 2 xu vào 4 xu ban đầu. Với 3 trò, công thức cho 4 + 2·3 = 10.',
    mau: 'a constant term lets a prediction start above zero.¦số hạng cố định cho phép dự đoán bắt đầu ở mức trên 0.',
  }),
  sua({
    ten: 'How far did you ride?¦Bạn đã đi bao xa?',
    mo: 'A ride costs 10 thousand plus 5 thousand per kilometre. Huy divides the whole bill by the rate to recover the distance.¦Xe ôm lấy 10 nghìn mở cửa và 5 nghìn mỗi ki-lô-mét. Huy chia cả hoá đơn cho đơn giá để tìm quãng đường.',
    ham: 'distance(fare)',
    spec: ['The fare in thousands is an integer of at least 10 and a multiple of 5. Return the distance in whole kilometres as an integer.¦Tiền xe tính bằng nghìn đồng là số nguyên từ 10 trở lên và chia hết cho 5. Trả về số ki-lô-mét đã đi, kiểu số nguyên.'],
    dau: 'paid = fare\nreturn paid // 5',
    giai: 'paid = fare - 10\nreturn paid // 5',
    ca: [['45', '7'], ['10', '0'], ['20', '2'], ['60', '10']],
    sai: [['The opening fee is still in the amount.¦Số tiền vẫn gồm cả phí mở cửa.', 'fare - 10', 'fare'],
      ['The operations were undone in the wrong order.¦Bạn đảo phép tính sai thứ tự.', 'paid // 5', 'fare // 5 - 10']],
    khac: 'km = 0\nwhile 10 + 5 * km < fare:\n    km += 1\nreturn km',
    goiY: 'What does the bill say for a trip of 0 km?¦Đi 0 km thì hoá đơn ghi bao nhiêu?',
    gt: 'In 10 + 5x = 45, subtracting 10 on both sides leaves 5x = 35. Divide both sides by 5 to get x = 7. Check 10 + 5·7 = 45.¦Trong 10 + 5x = 45, trừ 10 ở hai vế còn 5x = 35. Chia cả hai vế cho 5 được x = 7. Thay lại thấy 10 + 5·7 = 45.',
    mau: 'undoing a scale and an offset can recover the original measurement.¦đảo phép đổi thang và cộng bù giúp tìm lại số đo ban đầu.',
  }),
);
