import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-7-3-momentum-adam',
  doc({
    ten: 'The sledge that keeps gliding¦Chiếc xe trượt tuyết vẫn trôi',
    mo: 'You give a sledge one push and then stop pushing. It still glides for a while. Momentum gives gradient descent the same memory: instead of the newest slope alone, it uses m, a mix of the old m and the new slope.\nHere the mix is half and half: new m = 0.5 × old m + 0.5 × slope, and m starts at 0.\nBecause of this start at 0, the first values of m are too small. The repair is to divide by `1 - 0.5 ** t`, where t is the number of slopes seen so far. After 2 slopes that is 1 - 0.25 = 0.75.¦Bạn đẩy xe trượt tuyết một cái rồi thôi. Nó vẫn trôi thêm một đoạn. Momentum cho gradient descent trí nhớ giống vậy: thay vì chỉ dùng độ dốc mới nhất, nó dùng m, một hỗn hợp của m cũ và độ dốc mới.\nỞ đây pha theo tỷ lệ một nửa, một nửa: m mới = 0,5 × m cũ + 0,5 × độ dốc, và m bắt đầu từ 0.\nVì xuất phát từ 0 nên mấy giá trị m đầu tiên bị nhỏ quá. Cách chữa là chia cho `1 - 0.5 ** t`, với t là số độ dốc đã thấy. Sau 2 độ dốc, số chia là 1 - 0,25 = 0,75.',
    setup: 'def memory(slopes):\n    m = 0.0\n    for s in slopes:\n        m = 0.5 * m + 0.5 * s\n    return m',
    hoi: ['memory([8, 0])', 'memory([8]) / (1 - 0.5 ** 1)', 'memory([8, 0, 0]) > 0'], dap: ['2.0', '8.0', 'True'],
    sai: [['After the first slope m is 4. The second slope is 0, so half of 4 is left.¦Sau độ dốc đầu, m là 4. Độ dốc sau bằng 0 nên còn lại một nửa của 4.', 0, '0.0'], ['m is 4 after one slope. Dividing by 0.5 doubles it.¦Sau một độ dốc, m là 4. Chia cho 0,5 tức là gấp đôi.', 1, '4.0'], ['Half of a positive number is still positive.¦Một nửa của số dương vẫn là số dương.', 2, 'False']],
    goiY: 'Make a small table: one row per slope, with the old m and the new m.¦Bạn kẻ bảng nhỏ: mỗi độ dốc một hàng, ghi m cũ và m mới.',
    gt: 'With momentum a slope of 0 does not mean standing still: the memory still pushes. The repaired value after one slope is 8, exactly the slope that was seen, so the first step is not timid any more.¦Khi có momentum, độ dốc bằng 0 chưa có nghĩa là đứng yên: trí nhớ vẫn đẩy. Giá trị đã chữa sau một độ dốc là 8, đúng bằng độ dốc vừa thấy, nên bước đầu không còn rụt rè.',
    mau: 'the setting `momentum=0.9` of the SGD optimiser keeps nine tenths of the old memory. It helps the weights to roll through flat places.¦tham số `momentum=0.9` của bộ tối ưu SGD giữ lại chín phần mười trí nhớ cũ. Nhờ đó trọng số trôi qua được những chỗ phẳng.',
  }),
  viet({
    ten: 'The mule on the mountain path¦Con la trên đường núi',
    mo: 'An experienced mule keeps two things in mind on a mountain path. One is the usual direction. The other is how rough the ground usually is. On rough ground it takes short steps, on gentle ground longer ones. This is the idea of the optimiser Adam.\nm remembers the average slope, v remembers the average squared slope. Both start at 0, so both are repaired by a division. The move is then: rate × m / (√v + tiny), where tiny = 0.00000001 only protects against a division by 0.¦Con la già dặn trên đường núi luôn nhớ hai điều. Một là hướng đi quen thuộc. Hai là mặt đất thường gồ ghề cỡ nào. Đất gồ ghề thì nó bước ngắn, đất thoai thoải thì bước dài hơn. Đó là ý tưởng của bộ tối ưu Adam.\nm nhớ độ dốc trung bình, v nhớ trung bình của độ dốc bình phương. Cả hai bắt đầu từ 0 nên cả hai đều được chữa bằng một phép chia. Bước đi khi đó là: rate × m / (√v + tiny), trong đó tiny = 0,00000001 chỉ để tránh chia cho 0.',
    spec: ['For slope number t (t = 1, 2, 3…), in this order: m = b1 × m + (1 - b1) × slope, then v = b2 × v + (1 - b2) × slope².¦Với độ dốc thứ t (t = 1, 2, 3…), bạn làm theo thứ tự: m = b1 × m + (1 - b1) × độ dốc, rồi v = b2 × v + (1 - b2) × độ dốc².',
      'Repair both: M = m / (1 - b1 to the power t) and V = v / (1 - b2 to the power t). Keep the unrepaired m and v for the next round.¦Chữa cả hai: M = m / (1 - b1 mũ t) và V = v / (1 - b2 mũ t). Vòng sau vẫn dùng m và v chưa chữa.',
      'The move is rate × M / (√V + 1e-8). Return the list of all moves, one float per slope. An empty list of slopes gives an empty list.¦Bước đi là rate × M / (√V + 1e-8). Bạn trả danh sách mọi bước đi, mỗi độ dốc một số thực. Danh sách độ dốc rỗng thì trả danh sách rỗng.',
      'By hand: one slope 3, rate = 0.1, b1 = 0.9, b2 = 0.999. m = 0.3 and M = 0.3 / 0.1 = 3. v = 0.009 and V = 0.009 / 0.001 = 9. The move is 0.1 × 3 / 3 = 0.1.¦Tính tay: một độ dốc 3, rate = 0.1, b1 = 0.9, b2 = 0.999. m = 0,3 và M = 0,3 / 0,1 = 3. v = 0,009 và V = 0,009 / 0,001 = 9. Bước đi là 0,1 × 3 / 3 = 0,1.'],
    ham: 'mule_moves(slopes, rate, b1, b2)', dai: true,
    giai: `
m = v = 0.0
moves = []
for t, slope in enumerate(slopes, start=1):
    m = b1 * m + (1 - b1) * slope
    v = b2 * v + (1 - b2) * slope * slope
    M = m / (1 - b1 ** t)
    V = v / (1 - b2 ** t)
    moves.append(rate * M / (V ** 0.5 + 1e-8))
return moves`,
    ca: [['[3], 0.1, 0.9, 0.999', '~[0.0999999997]'], ['[4, 4, -4, -4], 0.2, 0.9, 0.999', '~[0.1999999995, 0.1999999995, 0.0523985239, -0.0209944751]', 'At the third slope the direction flips, but the memory still pushes the old way.¦Tới độ dốc thứ ba, hướng đã đảo, nhưng trí nhớ vẫn đẩy theo hướng cũ.'],
      ['[0.002, 1], 0.1, 0.9, 0.999', '~[0.0999995, 0.074547477]', 'A tiny slope gives almost the same first move as a large one.¦Độ dốc bé tí vẫn cho bước đầu gần bằng bước của độ dốc lớn.'],
      ['[0, 5], 0.1, 0.5, 0.5', '~[0.0, 0.0816496579]'], ['[-7], 0.01, 0.9, 0.999', '~[-0.01]'], ['[], 0.1, 0.9, 0.999', '[]']],
    sai: [['Repair m and v before you use them.¦Bạn chữa m và v trước khi dùng.', 'm / (1 - b1 ** t)', 'm'],
      ['v remembers squared slopes.¦v nhớ độ dốc bình phương.', '(1 - b2) * slope * slope', '(1 - b2) * abs(slope)'],
      ['Take the square root of V.¦Bạn lấy căn bậc hai của V.', 'V ** 0.5 + 1e-8', 'V + 1e-8'],
      ['The power is the number of the slope, and it starts at 1.¦Số mũ là thứ tự của độ dốc, bắt đầu từ 1.', '(1 - b2 ** t)', '(1 - b2)']],
    khac: `
from math import sqrt
def mean_so_far(values, b):
    # the repaired memory is a weighted average: newer values weigh more
    n = len(values)
    weights = [b ** (n - 1 - i) for i in range(n)]
    return sum(w * x for w, x in zip(weights, values)) / sum(weights)
out = []
for k in range(len(slopes)):
    seen = slopes[:k + 1]
    out.append(rate * mean_so_far(seen, b1) / (sqrt(mean_so_far([s * s for s in seen], b2)) + 1e-8))
return out`,
    goiY: 'Compare the first move with the example. If it is too small or too large by a fixed factor, the repair is missing in one of the two.¦Bạn so bước đầu với ví dụ. Nếu nó nhỏ hay lớn hơn theo một tỷ lệ cố định thì một trong hai chỗ đang thiếu phép chữa.',
    gt: 'The first move is always about as long as the rate, for a slope of 3, of -7 or of 0.002. Only the sign of the slope matters there. That is why one rate can serve weights whose slopes have very different sizes.¦Bước đầu luôn dài cỡ bằng rate, dù độ dốc là 3, là -7 hay là 0,002. Lúc ấy chỉ có dấu của độ dốc là quan trọng. Nhờ vậy, một tốc độ phục vụ được những trọng số có độ dốc rất khác nhau.',
    mau: '`torch.optim.Adam` runs these lines for every single weight, with b1 = 0.9 and b2 = 0.999 as default. So it stores two extra numbers per weight.¦`torch.optim.Adam` chạy đúng mấy dòng này cho từng trọng số, mặc định b1 = 0.9 và b2 = 0.999. Vì vậy nó phải lưu thêm hai con số cho mỗi trọng số.',
  }),
  viet({
    ten: 'Power cut at the observatory¦Mất điện ở đài thiên văn',
    mo: 'The observatory trains a model all night. At some moment the power fails. In the morning somebody loads the saved weights and continues, but nobody saved the memory of the optimiser. You want to show how much this matters.\nThe memory is m: it starts at 0 and with every slope becomes b × m + (1 - b) × slope. The direction is m divided by `1 - b ** t`, where t is the number of slopes that this memory has seen.¦Đài thiên văn huấn luyện mô hình suốt đêm. Giữa chừng thì mất điện. Sáng ra có người nạp lại trọng số đã lưu rồi chạy tiếp, nhưng chẳng ai lưu trí nhớ của bộ tối ưu. Bạn muốn cho thấy chuyện này ảnh hưởng tới đâu.\nTrí nhớ là m: nó bắt đầu từ 0, và cứ gặp một độ dốc thì thành b × m + (1 - b) × độ dốc. Hướng đi là m chia cho `1 - b ** t`, với t là số độ dốc mà trí nhớ này đã thấy.',
    spec: ['`slopes` is the list of all slopes of the night. The power failed after the first `cut` slopes. At least one slope comes after the cut, and `cut` may be 0.¦`slopes` là danh sách mọi độ dốc trong đêm. Mất điện xảy ra sau `cut` độ dốc đầu tiên. Sau lúc đó còn ít nhất một độ dốc, và `cut` có thể bằng 0.',
      '`kept` is the direction at the end when the memory was saved: it has seen all slopes. `lost` is the direction at the end when the memory starts from 0 after the cut: it has seen only the later slopes, and its t also starts again.¦`kept` là hướng đi ở cuối khi trí nhớ được lưu: nó đã thấy mọi độ dốc. `lost` là hướng đi ở cuối khi trí nhớ bắt đầu lại từ 0 sau lúc mất điện: nó chỉ thấy các độ dốc về sau, và t của nó cũng đếm lại.',
      'Return `(kept, lost, opposite)`: two floats and a bool that is True when one direction is above 0 and the other below 0.¦Bạn trả `(kept, lost, opposite)`: hai số thực và một bool, bool là True khi một hướng lớn hơn 0 còn hướng kia nhỏ hơn 0.',
      'By hand: slopes [6, 0], cut = 1, b = 0.5. With memory m goes 3, 1.5, and 1.5 / 0.75 = 2. Without memory only the slope 0 was seen, so the direction is 0.¦Tính tay: slopes là [6, 0], cut = 1, b = 0.5. Còn trí nhớ thì m đi 3 rồi 1,5, và 1,5 / 0,75 = 2. Mất trí nhớ thì chỉ thấy độ dốc 0 nên hướng đi là 0.'],
    ham: 'after_power_cut(slopes, cut, b)',
    giai: `
def direction(seen):
    m = 0.0
    for slope in seen:
        m = b * m + (1 - b) * slope
    return m / (1 - b ** len(seen))
kept = direction(slopes)
lost = direction(slopes[cut:])
return kept, lost, kept * lost < 0`,
    ca: [['[6, 0], 1, 0.5', '(2.0, 0.0, False)'], ['[4, 4, -4, -4], 2, 0.5', '~(-2.4, -4.0, False)'], ['[8, 4, 2], 2, 0.5', '~(3.4285714286, 2.0, False)'],
      ['[1, 2, 3], 0, 0.5', '~(2.4285714286, 2.4285714286, False)', 'The power failed before the first slope, so nothing was lost.¦Mất điện trước độ dốc đầu tiên nên chẳng mất gì.'],
      ['[4, 4, 4, -2], 3, 0.5', '~(0.8, -2.0, True)', 'With memory the training still walks one way, without memory it turns around.¦Còn trí nhớ thì huấn luyện vẫn đi hướng cũ, mất trí nhớ thì nó quay đầu.']],
    sai: [['The count t also starts again after the cut.¦Sau lúc mất điện, số đếm t cũng bắt đầu lại.', 'return m / (1 - b ** len(seen))', 'return m / (1 - b ** len(slopes))'],
      ['The lost memory sees only the slopes after the cut.¦Trí nhớ bị mất chỉ thấy các độ dốc sau lúc mất điện.', 'slopes[cut:]', 'slopes[:cut] or slopes'],
      ['Opposite means different signs, not different sizes.¦Ngược hướng là khác dấu, không phải khác độ lớn.', 'kept * lost < 0', 'kept != lost']],
    khac: `
def direction(seen):
    weight = 1 - b
    top = bottom = 0.0
    for slope in reversed(seen):
        top += weight * slope
        bottom += weight
        weight *= b
    return top / bottom
kept, lost = direction(slopes), direction(slopes[cut:])
return kept, lost, (kept > 0 > lost) or (kept < 0 < lost)`,
    goiY: 'Write one helper that takes a list of slopes and returns the direction. Call it twice.¦Bạn viết một hàm con nhận danh sách độ dốc và trả hướng đi, rồi gọi nó hai lần.',
    gt: 'In the last example three slopes pointed one way before the cut. The saved memory still leans that way after one contrary slope, 0.8. The empty memory believes the single slope it knows and turns to -2.¦Ở ví dụ cuối, trước lúc mất điện có ba độ dốc cùng chỉ một hướng. Trí nhớ được lưu vẫn nghiêng về hướng ấy sau một độ dốc trái chiều, ra 0,8. Trí nhớ trống thì tin luôn độ dốc duy nhất nó biết và quay sang -2.',
    mau: 'a proper checkpoint stores `optimizer.state_dict()` next to `model.state_dict()`. Without it the loss often jumps right after a restart.¦một checkpoint đúng cách lưu `optimizer.state_dict()` bên cạnh `model.state_dict()`. Thiếu nó, mất mát hay nhảy vọt ngay sau khi chạy lại.',
  }));
