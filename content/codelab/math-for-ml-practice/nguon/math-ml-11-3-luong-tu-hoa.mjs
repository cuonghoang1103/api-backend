import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-11-3-luong-tu-hoa',
  doc({
    ten: 'Painting the sky with 16 crayons¦Tô bầu trời bằng 16 cây bút sáp',
    mo: 'A photo of the sky has thousands of blues, but the box holds only 16 crayons, numbered 0 to 15. Spread them evenly from the darkest value `low` to the brightest value `high`. For each point you write down just the number of the nearest crayon.\nThis is quantisation: a long number becomes a short code. The distance between two crayons is called the scale: (high - low) / 15. To paint the picture again, calculate low + code × scale.¦Tấm ảnh bầu trời có hàng nghìn sắc xanh, nhưng hộp chỉ có 16 cây bút sáp, đánh số 0 tới 15. Bạn rải chúng đều từ giá trị tối nhất `low` tới giá trị sáng nhất `high`. Với mỗi điểm ảnh, bạn chỉ ghi số của cây bút gần nhất.\nĐó là lượng tử hoá: một con số dài trở thành mã ngắn. Khoảng cách giữa hai cây bút gọi là scale: (high - low) / 15. Muốn tô lại bức tranh, bạn tính low + mã × scale.',
    setup: 'low, high = -2.5, 5.0\nscale = (high - low) / 15\n\ncode = round((1.2 - low) / scale)\nagain = low + code * scale',
    hoi: ['scale', 'code', 'again'], dap: ['0.5', '7', '1.0'],
    sai: [['7.5 divided by 15 steps.¦7,5 chia cho 15 bước.', 0, '7.5'], ['3.7 / 0.5 = 7.4, and the nearest whole number is 7.¦3,7 / 0,5 = 7,4, số nguyên gần nhất là 7.', 1, '8'], ['-2.5 + 7 × 0.5. The 1.2 is gone for good.¦-2,5 + 7 × 0,5. Con số 1,2 đã mất hẳn.', 2, '1.2']],
    goiY: '16 crayons have 15 gaps between them.¦16 cây bút thì giữa chúng có 15 khoảng.',
    gt: 'We got 1.0 back instead of 1.2. Inside the range the error is never more than half a scale, here 0.25. In return each point needs 4 bits instead of 32.¦Ta nhận lại 1,0 thay vì 1,2. Trong phạm vi đã chọn, sai số không bao giờ quá nửa scale, ở đây là 0,25. Đổi lại, mỗi điểm chỉ cần 4 bit thay vì 32.',
    mau: 'a 4-bit language model stores its weights as such codes, together with one scale for every small group of weights.¦mô hình ngôn ngữ 4 bit lưu trọng số bằng các mã như vậy, kèm một scale cho mỗi nhóm nhỏ trọng số.',
  }),
  viet({
    ten: 'Tide marks on a short ladder¦Mực thủy triều trên chiếc thang ngắn',
    mo: 'A harbour master notes the water level, above or below zero, on a ladder with only a few rungs, numbered 0, 1, 2 and so on. One wish is special: the level 0 must land exactly on a rung, because "calm water" should never turn into "a little water".\nSo first find the number of the rung for level 0. It is called the zero point Z. All other levels are counted from there: divide the level by the distance between two rungs (the scale), round to the nearest whole number, then add Z. The result is the code of the level. Levels beyond the ends of the ladder get the lowest or the highest rung. This is called clipping.¦Trưởng cảng ghi mực nước, cao hoặc thấp hơn mốc 0, trên một chiếc thang chỉ có vài nấc, đánh số 0, 1, 2 và cứ thế. Có một mong muốn đặc biệt: mực 0 phải rơi đúng vào một nấc, vì "nước lặng" không bao giờ được biến thành "có chút nước".\nVậy trước hết bạn tìm số thứ tự của nấc ứng với mực 0. Nó gọi là điểm không (zero point) Z. Mọi mực khác đếm từ đó: lấy mực nước chia cho khoảng cách giữa hai nấc (gọi là scale), làm tròn tới số nguyên gần nhất, rồi cộng Z. Kết quả là mã của mực nước ấy. Mực nào vượt hai đầu thang thì nhận nấc thấp nhất hoặc cao nhất. Việc này gọi là clipping.',
    spec: ['`low` ≤ 0 ≤ `high` with `low` < `high`. `bits` is a whole number of 2 or more. The codes run from 0 to top, and top = `2 ** bits - 1`: 2 bits give 2 × 2 - 1 = 3, 3 bits give 2 × 2 × 2 - 1 = 7.¦`low` ≤ 0 ≤ `high` và `low` < `high`. `bits` là số nguyên từ 2 trở lên. Mã chạy từ 0 tới top, với top = `2 ** bits - 1`: 2 bit cho 2 × 2 - 1 = 3, còn 3 bit cho 2 × 2 × 2 - 1 = 7.',
      'scale = (high - low) / top. Z = `round(-low / scale)`, the nearest whole number. code = `round(level / scale) + Z`, then cut to 0 … top. No rounding lies exactly in the middle.¦scale = (high - low) / top. Z = `round(-low / scale)`, tức số nguyên gần nhất. mã = `round(level / scale) + Z`, rồi cắt vào đoạn 0 … top. Các phép làm tròn đều không rơi đúng giữa.',
      'Back again: value = scale × (code - Z). `worst` is the largest |level - value| over all levels.¦Đổi ngược: value = scale × (mã - Z). `worst` là |level - value| lớn nhất qua mọi mực nước.',
      'Return `(codes, values, worst)` for the non-empty list `levels`. By hand: low = -1, high = 2, bits = 2: top = 3, scale = 1, Z = 1. The level 0.4 gets the code 0 + 1 = 1 and comes back as 0.¦Bạn trả `(codes, values, worst)` cho danh sách không rỗng `levels`. Tính tay: low = -1, high = 2, bits = 2: top = 3, scale = 1, Z = 1. Mực 0,4 nhận mã 0 + 1 = 1 và đổi ngược thành 0.'],
    ham: 'ladder_codes(levels, low, high, bits)',
    giai: `
top = 2 ** bits - 1
scale = (high - low) / top
Z = round(-low / scale)
codes = [min(top, max(0, round(x / scale) + Z)) for x in levels]
values = [scale * (c - Z) for c in codes]
worst = max(abs(x - v) for x, v in zip(levels, values))
return codes, values, float(worst)`,
    ca: [['[-1, 0, 0.4, 2], -1, 2, 2', '~([0, 1, 1, 3], [-1.0, 0.0, 0.0, 2.0], 0.4)'], ['[-2.5, 0, 1.2, 5], -2.5, 5, 4', '~([0, 5, 7, 15], [-2.5, 0.0, 1.0, 5.0], 0.2)'], ['[0, 0.11, 0.33, 1], 0, 1, 8', '~([0, 28, 84, 255], [0.0, 0.1098039216, 0.3294117647, 1.0], 0.0005882353)', 'With 8 bits the ladder has 256 rungs.¦Với 8 bit, thang có 256 nấc.'],
      ['[-3, 0, 7.2, 2.2], -1, 3, 3', '~([0, 2, 7, 6], [-1.1428571429, 0.0, 2.8571428571, 2.2857142857], 4.3428571429)', 'The storm level 7.2 is far above the ladder.¦Mực nước bão 7,2 vượt xa đầu thang.'], ['[0.07, -0.12, 0.31], -0.5, 0.8, 4', '~([7, 5, 10], [0.0866666667, -0.0866666667, 0.3466666667], 0.0366666667)']],
    sai: [['Cut codes that leave the ladder.¦Bạn cắt những mã vượt ra ngoài thang.', 'min(top, max(0, round(x / scale) + Z))', 'round(x / scale) + Z'],
      ['Count the gaps, not the rungs.¦Bạn đếm số khoảng, đừng đếm số nấc.', 'scale = (high - low) / top', 'scale = (high - low) / (top + 1)'],
      ['Take Z away before you multiply.¦Bạn trừ Z trước khi nhân.', 'scale * (c - Z)', 'scale * c + low'],
      ['Round to the nearest rung.¦Bạn làm tròn tới nấc gần nhất.', 'round(x / scale) + Z', 'int(x / scale) + Z']],
    khac: `
from math import floor
steps = (1 << bits) - 1
width = (high - low) / steps
zero = floor(0.5 - low / width)
codes, values, worst = [], [], 0.0
for level in levels:
    rung = floor(level / width + 0.5) + zero
    if rung < 0:
        rung = 0
    elif rung > steps:
        rung = steps
    codes.append(rung)
    values.append((rung - zero) * width)
    worst = max(worst, abs(values[-1] - level))
return codes, values, worst`,
    goiY: 'Compute top, scale and Z by hand for the first test before you write the loop.¦Bạn tính tay top, scale và Z cho ca đầu trước khi viết vòng lặp.',
    gt: 'There are two kinds of error. Rounding costs at most half a scale. Clipping can cost any amount, as the storm shows. A wider ladder clips less but has a larger scale, so the choice of low and high is a trade.¦Có hai loại sai số. Làm tròn tốn nhiều nhất nửa scale. Cắt ở đầu thang thì có thể tốn bao nhiêu cũng được, như ca bão cho thấy. Thang rộng hơn thì ít bị cắt nhưng scale lớn hơn, nên chọn low và high là một sự đánh đổi.',
    mau: 'libraries watch some typical inputs to choose low and high for every layer. This step is called calibration. An exact 0 matters there, because ReLU and padding produce so many zeros.¦thư viện theo dõi vài đầu vào tiêu biểu để chọn low và high cho mỗi tầng. Bước này gọi là hiệu chuẩn. Số 0 chính xác rất quan trọng ở đó, vì ReLU và phần độn sinh ra rất nhiều số 0.',
  }),
  viet({
    ten: 'The dog show judge rounds her notes¦Giám khảo thi chó làm tròn sổ tay',
    mo: 'At a dog show the score of a dog is a weighted sum: weight × points, added over all disciplines. To save paper, the judge replaces her exact weights by small whole numbers q and one common scale. Will the same dog still win?\nThe whole numbers q are called codes. They lie evenly on both sides of 0, from -top to top, with top = `2 ** (bits - 1) - 1`. With 3 bits that is 2 × 2 - 1 = 3, so the codes are -3 to 3. The scale is the largest weight size divided by top.¦Ở cuộc thi chó, điểm của một con chó là tổng có trọng số: trọng số × điểm từng môn, cộng qua mọi môn. Để tiết kiệm giấy, giám khảo thay trọng số chính xác bằng những số nguyên nhỏ q và một scale chung. Con thắng cuộc có còn như cũ không?\nCác số nguyên q gọi là mã. Chúng nằm đều hai bên số 0, từ -top tới top, với top = `2 ** (bits - 1) - 1`. Với 3 bit là 2 × 2 - 1 = 3, nên mã chạy từ -3 tới 3. Scale bằng độ lớn của trọng số lớn nhất chia cho top.',
    spec: ['`weights` is a list with at least one number that is not 0. `dogs` is a non-empty dict from the name to the list of points, one per weight. `bits` is 2 or more.¦`weights` là danh sách có ít nhất một số khác 0. `dogs` là dict không rỗng từ tên tới danh sách điểm, mỗi trọng số một điểm. `bits` từ 2 trở lên.',
      'scale = (largest |weight|) / top. q = `round(weight / scale)`, the nearest whole number; nothing lies exactly in the middle.¦scale = (|trọng số| lớn nhất) / top. q = `round(trọng số / scale)`, tức số nguyên gần nhất; không số nào nằm đúng giữa.',
      'exact score = Σ weight × points. short score = scale × Σ q × points. Σ means "add up". There are no ties for the first place.¦exact score = Σ trọng số × điểm. short score = scale × Σ q × điểm. Σ nghĩa là "cộng dồn". Không có đồng hạng nhất.',
      'Return `(q, exact_winner, short_winner, gap)`; `gap` is the largest |exact score - short score| over all dogs, a float. By hand: weights [1, 0.4] with 2 bits: top = 1, scale = 1, q = [1, 0]. The second discipline disappears.¦Bạn trả `(q, exact_winner, short_winner, gap)`; `gap` là |exact score - short score| lớn nhất qua mọi con chó, kiểu số thực. Tính tay: weights [1, 0.4] với 2 bit: top = 1, scale = 1, q = [1, 0]. Môn thứ hai biến mất.'],
    ham: 'rounded_judge(weights, dogs, bits)',
    giai: `
top = 2 ** (bits - 1) - 1
scale = max(abs(w) for w in weights) / top
q = [round(w / scale) for w in weights]
exact = {d: sum(w * p for w, p in zip(weights, points)) for d, points in dogs.items()}
short = {d: scale * sum(c * p for c, p in zip(q, points)) for d, points in dogs.items()}
gap = max(abs(exact[d] - short[d]) for d in dogs)
return q, max(exact, key=exact.get), max(short, key=short.get), float(gap)`,
    ca: [["[1, 0.4], {'Bo': [1, 0], 'Ina': [0, 3]}, 2", "~([1, 0], 'Ina', 'Bo', 1.2)", 'Two bits are not enough: another dog wins.¦Hai bit là không đủ: con khác thắng.'], ["[1, 0.45], {'Bo': [1, 0], 'Ina': [0, 2]}, 8", "~([127, 57], 'Bo', 'Bo', 0.0023622047)"], ["[3, -1.2, 0.4], {'Bo': [1, 0, 1], 'Ina': [1, 1, 5]}, 3", "~([3, -1, 0], 'Ina', 'Bo', 1.8)"],
      ["[-0.7, 0.28, 0.33], {'Rex': [1, 2, 3], 'Kim': [0, 4, 1], 'Tao': [2, 2, 2]}, 4", "~([-7, 3, 3], 'Kim', 'Kim', 0.05)", 'The largest weight may be negative.¦Trọng số có độ lớn nhất có thể là số âm.']],
    sai: [['Use the size of the weights for the scale.¦Bạn dùng độ lớn của trọng số để tính scale.', 'max(abs(w) for w in weights)', 'max(weights)'],
      ['top leaves one bit for the sign.¦top phải chừa một bit cho dấu.', 'top = 2 ** (bits - 1) - 1', 'top = 2 ** bits - 1'],
      ['Multiply the short score by the scale, otherwise the gap compares different units.¦Bạn nhân short score với scale, nếu không thì gap so hai đơn vị khác nhau.', 'scale * sum(c * p for c, p in zip(q, points))', '1.0 * sum(c * p for c, p in zip(q, points))'],
      ['Round to the nearest whole number.¦Bạn làm tròn tới số nguyên gần nhất.', 'round(w / scale)', 'int(w / scale)']],
    khac: `
levels = (1 << (bits - 1)) - 1
biggest = max(max(weights), -min(weights))
codes = [int(w * levels / biggest + (0.5 if w >= 0 else -0.5)) for w in weights]
unit = biggest / levels
best = {}
worst = 0.0
for name, points in dogs.items():
    a = b = 0.0
    for w, c, p in zip(weights, codes, points):
        a += w * p
        b += c * unit * p
    worst = max(worst, abs(a - b))
    for key, value in (('exact', a), ('short', b)):
        if key not in best or value > best[key][0]:
            best[key] = (value, name)
return codes, best['exact'][1], best['short'][1], worst`,
    goiY: 'Print q first. A weight that turned into 0 no longer plays any role.¦Bạn in q trước. Trọng số nào đã thành 0 thì không còn vai trò gì.',
    gt: 'A small gap in the scores is harmless as long as nobody overtakes. So after shrinking a model you should count changed decisions, not only the size of the errors. A dog with large points in a discipline with a small weight suffers most.¦Điểm lệch chút ít thì vô hại, miễn là không ai vượt ai. Vì vậy sau khi nén mô hình, bạn nên đếm số quyết định bị đổi, đừng chỉ nhìn độ lớn sai số. Con chó có điểm cao ở môn trọng số nhỏ chịu thiệt nhiều nhất.',
    mau: 'weights are usually coded symmetrically like this, activations with a zero point. One outlier among the weights stretches the scale for all others, so libraries use one scale per row.¦trọng số thường được mã đối xứng như thế này, còn giá trị kích hoạt thì dùng zero point. Một trọng số quá lớn kéo giãn scale của mọi số khác, nên thư viện dùng mỗi hàng một scale.',
  }));
