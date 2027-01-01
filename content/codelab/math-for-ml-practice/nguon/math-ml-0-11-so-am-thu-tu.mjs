import { modun } from './_mml.mjs';
import { doan, dien, sua } from './_goc.mjs';

export default modun('math-ml-0-11-so-am-thu-tu',
  doan({
    ten: 'A short trip below zero¦Qua mốc 0',
    mo: 'A lift starts at floor 2, goes down 3 floors, then rises 1. Floor 0 is the lobby.¦Thang máy từ tầng 2 đi xuống 3 tầng rồi lên 1 tầng. Sảnh ở tầng 0.',
    setup: `start = 2
lower = start - 3
end = lower + 1`,
    hoi: ['start', 'lower', 'end'], dap: ['2', '-1', '0'],
    sai: [['The lift stops one floor too early.¦Thang dừng sớm 1 tầng.', 1, '0'],
      ['The last move goes the wrong way.¦Chặng cuối đi sai chiều.', 2, '-2']],
    goiY: 'Count the lobby as a floor.¦Bạn nhớ tính cả tầng sảnh.',
    gt: 'Two steps down reach 0, and the third reaches −1. Going up gives −1 + 1 = 0.¦Xuống 2 tầng thì tới 0, xuống thêm 1 tầng tới −1. Đi lên được −1 + 1 = 0.',
    mau: 'a signed change records the direction of a step.¦dấu của số thay đổi cho biết chiều của bước đi.',
  }),
  dien({
    ten: 'The same loan each day¦Vay cùng một khoản mỗi ngày',
    mo: 'Each day you borrow the same amount. Track the balance in thousands, starting at zero.¦Mỗi ngày bạn vay cùng một khoản. Số dư ban đầu là 0, đơn vị tính là nghìn đồng.',
    ham: 'balance(days, debt)',
    spec: ['Both inputs are positive integers. Return the balance after all days as an integer.¦Hai đầu vào đều là số nguyên dương. Bạn trả về số dư sau đủ số ngày, kiểu số nguyên.'],
    dau: 'daily = -debt\npass\nreturn total',
    giai: 'daily = -debt\ntotal = daily * days\nreturn total',
    ca: [['2, 3', '-6'], ['1, 7', '-7'], ['4, 2', '-8']],
    sai: [['Adding the count to a balance mixes units.¦Cộng số ngày vào số dư là trộn hai đơn vị.', 'daily * days', 'daily + days'],
      ['The sign of the debt was lost.¦Bạn đã bỏ mất dấu của khoản nợ.', 'daily * days', 'debt * days']],
    khac: 'total = 0\nfor day in range(days):\n    total -= debt\nreturn total',
    goiY: 'What happens to the balance each day?¦Mỗi ngày số dư thay đổi ra sao?',
    gt: 'Each day contributes −3, so the first call gives 2·(−3) = −6.¦Mỗi ngày góp −3 vào số dư, nên lần gọi đầu cho 2·(−3) = −6.',
    mau: 'adding signed changes tracks the total movement of a parameter.¦cộng các thay đổi có dấu giúp theo dõi một tham số đã dịch bao xa.',
  }),
  sua({
    ten: 'The bag on the receipt¦Túi giấy trên hoá đơn',
    mo: 'The fruit stall charges for a bag once per order. Linh’s code charges too much for several kilos.¦Quầy trái cây chỉ tính tiền túi 1 lần mỗi đơn. Mã của Linh thu quá nhiều khi khách mua vài cân.',
    ham: 'bill(bag, kilos, price)',
    spec: ['All inputs are positive integers. Return the total in thousands for one bag and the given weight at the price per kilo.¦Các đầu vào là số nguyên dương. Bạn trả về tổng tiền tính bằng nghìn đồng cho một túi giá bag và kilos cân hàng, mỗi cân giá price.'],
    dau: 'fruit = kilos * price\nreturn (bag + kilos) * price',
    giai: 'fruit = kilos * price\nreturn bag + fruit',
    ca: [['2, 3, 5', '17'], ['1, 4, 2', '9'], ['3, 1, 4', '7']],
    sai: [['A fee is counted more than once.¦Có khoản phí bị tính nhiều lần.', 'bag + fruit', 'bag * kilos + fruit'],
      ['A line on the receipt is missing.¦Hoá đơn thiếu một khoản.', 'bag + fruit', 'fruit']],
    khac: 'total = bag\nfor kilo in range(kilos):\n    total += price\nreturn total',
    goiY: 'Which part changes when you add a kilo?¦Mua thêm 1 cân thì khoản nào đổi?',
    gt: 'The fruit costs 3·5 = 15. Adding the bag once gives 2 + 15 = 17. Linh multiplied the bag fee by the price too.¦Tiền hàng là 3·5 = 15. Cộng tiền túi 1 lần được 2 + 15 = 17. Linh đã nhân cả tiền túi với giá mỗi cân.',
    mau: 'a fixed offset is added once after the weighted terms.¦khoản cố định được cộng 1 lần sau khi tính các phần có trọng số.',
  }),
);
