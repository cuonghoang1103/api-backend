import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-7-5-rang-buoc',
  doc({
    ten: 'A goat on a rope¦Con dê buộc dây',
    mo: 'A goat is tied to a post at (0, 0) with a rope of 2 metres. The best cabbage grows at (3, 4), which is √(9 + 16) = 5 metres away. The goat walks straight towards it until the rope is tight. So it stands at the cabbage position times 2/5.\nIn mathematics this is called a projection onto a disc: shrink the point by the factor `limit / distance`, but only when it is outside. The factor is never larger than 1.¦Con dê bị buộc vào cọc ở (0, 0) bằng sợi dây 2 mét. Cây bắp cải ngon nhất mọc ở (3, 4), cách cọc √(9 + 16) = 5 mét. Dê đi thẳng về phía đó cho tới khi dây căng. Vậy nó đứng ở vị trí bắp cải nhân với 2/5.\nTrong toán, việc này gọi là phép chiếu lên hình tròn: co điểm lại theo hệ số `limit / distance`, nhưng chỉ khi điểm nằm ngoài. Hệ số không bao giờ lớn hơn 1.',
    setup: 'def factor(x, y, limit):\n    distance = (x * x + y * y) ** 0.5\n    return min(1.0, limit / distance)\n\ndef tied(x, y, limit):\n    f = factor(x, y, limit)\n    return (x * f, y * f)',
    hoi: ['factor(6, 8, 5)', 'tied(6, 8, 5)', 'tied(1.5, 2, 5)'], dap: ['0.5', '(3.0, 4.0)', '(1.5, 2.0)'],
    sai: [['The distance is 10 and the rope is 5. Limit divided by distance.¦Khoảng cách là 10, dây dài 5. Lấy giới hạn chia cho khoảng cách.', 0, '2.0'], ['Both coordinates shrink by the same factor, so the direction stays.¦Cả hai toạ độ co theo cùng một hệ số nên hướng giữ nguyên.', 1, '(5.0, 5.0)'], ['This cabbage is only 2.5 metres away. The rope stays loose.¦Cây này chỉ cách 2,5 mét. Dây vẫn chùng.', 2, '(3.0, 4.0)']],
    goiY: 'First the distance: square both numbers, add, take the root.¦Trước hết là khoảng cách: bình phương hai số, cộng lại, lấy căn.',
    gt: 'Inside the circle nothing happens. Outside, the goat stops at the edge in the direction of the cabbage: that is the point of the disc that lies closest to it.¦Bên trong vòng tròn thì không có gì xảy ra. Nếu ở ngoài, dê dừng ở mép vòng theo hướng bắp cải: đó là điểm của hình tròn nằm gần cây bắp cải nhất.',
    mau: '`clip_grad_norm_` does this with the whole gradient of a network: when its length passes a limit, everything is shrunk by one factor.¦`clip_grad_norm_` làm y như vậy với toàn bộ gradient của mạng: khi độ dài vượt giới hạn, mọi thứ bị co theo một hệ số chung.',
  }),
  viet({
    ten: 'The goat takes small steps¦Con dê đi từng bước nhỏ',
    mo: 'A goat is tied to a post at (0, 0) and looks for a cabbage in the dark. It does not know where the cabbage is. In every step it only feels in which direction things get better, moves a little, and is pulled back by the rope if it went too far.\nThis is projected gradient descent: one normal step, then back inside the limit, and again. The loss is the squared distance to the cabbage (a, b), so its slopes are 2 × (x - a) and 2 × (y - b).¦Con dê bị buộc vào cọc ở (0, 0) và đi tìm bắp cải trong bóng tối. Nó không biết bắp cải ở đâu. Ở mỗi bước, nó chỉ cảm được hướng nào tốt hơn, nhích đi một chút, và bị dây kéo lại nếu đi quá xa.\nĐây là gradient descent có chiếu: một bước bình thường, rồi trở vào trong giới hạn, rồi lại tiếp. Mất mát là bình phương khoảng cách tới bắp cải (a, b), nên hai độ dốc là 2 × (x - a) và 2 × (y - b).',
    spec: ['`cabbage` and `start` are pairs of numbers, `rope` is a number above 0. The post is at (0, 0) and the start is not farther than the rope.¦`cabbage` và `start` là hai cặp số, `rope` là số lớn hơn 0. Cọc ở (0, 0) và điểm xuất phát không xa hơn độ dài dây.',
      'One step: x becomes x - rate × 2 × (x - a), y becomes y - rate × 2 × (y - b). Then measure the distance to the post. If it is larger than `rope`, multiply x and y by rope / distance.¦Một bước: x thành x - rate × 2 × (x - a), y thành y - rate × 2 × (y - b). Sau đó đo khoảng cách tới cọc. Nếu nó lớn hơn `rope` thì nhân x và y với rope / khoảng cách.',
      'Make `steps` steps and return the final position `(x, y)` as two floats.¦Bạn đi `steps` bước rồi trả vị trí cuối `(x, y)` gồm hai số thực.',
      'By hand: cabbage (6, 8), rope 5, start (0, 0), rate 0.5. The slopes are -12 and -16, so the step leads to (6, 8). That is 10 away, twice the rope, so the goat ends at (3, 4).¦Tính tay: bắp cải ở (6, 8), dây dài 5, xuất phát (0, 0), rate 0.5. Hai độ dốc là -12 và -16 nên bước này dẫn tới (6, 8). Chỗ đó cách cọc 10, gấp đôi dây, nên dê dừng ở (3, 4).'],
    ham: 'goat_walk(cabbage, rope, start, rate, steps)',
    giai: `
x, y = float(start[0]), float(start[1])
for _ in range(steps):
    x -= rate * 2 * (x - cabbage[0])
    y -= rate * 2 * (y - cabbage[1])
    distance = (x * x + y * y) ** 0.5
    if distance > rope:
        x *= rope / distance
        y *= rope / distance
return x, y`,
    ca: [['(6, 8), 5, (0, 0), 0.5, 1', '(3.0, 4.0)'], ['(3, 4), 2, (0, 2), 0.1, 1', '~(0.4850712501, 1.9402850003)'], ['(3, 4), 2, (0, 2), 0.1, 5', '~(1.1062879736, 1.6661713356)'],
      ['(3, 4), 2, (0, 2), 0.1, 200', '~(1.2, 1.6)', 'After many steps the goat stands where the straight walk would have ended.¦Đi nhiều bước thì dê đứng đúng chỗ mà đường thẳng sẽ dẫn tới.'],
      ['(1, 0), 5, (3, 0), 0.25, 2', '(1.5, 0.0)', 'The cabbage is within reach, so the rope never pulls.¦Bắp cải nằm trong tầm với nên dây không bao giờ kéo.'], ['(3, 4), 2, (0, 2), 0.1, 0', '(0.0, 2.0)']],
    sai: [['Pull back only when the goat is too far away.¦Chỉ kéo lại khi dê đi quá xa.', 'if distance > rope:', 'if distance > 0:'],
      ['Pull back after every step, not only at the end.¦Bạn kéo lại sau từng bước, đừng chỉ kéo ở cuối.', 'if distance > rope:', 'if distance > rope and _ == steps - 1:'],
      ['A rope is round. Do not limit x and y one by one.¦Dây tạo ra vòng tròn. Bạn đừng giới hạn riêng từng số x và y.', 'x *= rope / distance\n        y *= rope / distance', 'x = max(-rope, min(rope, x))\n        y = max(-rope, min(rope, y))']],
    khac: `
from math import hypot
p = [1.0 * c for c in start]
for _ in range(steps):
    p = [c + 2 * rate * (goal - c) for c, goal in zip(p, cabbage)]
    shrink = min(1.0, rope / max(hypot(*p), 1e-300))
    p = [c * shrink for c in p]
return tuple(p)`,
    goiY: 'Print the distance to the post after every step. It must never be larger than the rope.¦Bạn in khoảng cách tới cọc sau từng bước. Nó không bao giờ được lớn hơn độ dài dây.',
    gt: 'Each step wants to leave the circle and the rope brings it back to the edge. Along the edge the goat slides slowly, until the pull towards the cabbage points straight outwards. Then the two cancel and it stands still.¦Bước nào cũng muốn ra khỏi vòng và dây lại kéo về mép. Dê trượt chậm dọc theo mép cho tới khi lực kéo về phía bắp cải chỉ thẳng ra ngoài. Lúc đó hai bên triệt tiêu nhau và nó đứng yên.',
    mau: 'max-norm limits on weights work like this: after each update, weights that became too long are scaled back.¦giới hạn max-norm cho trọng số hoạt động như vậy: sau mỗi lần cập nhật, vector trọng số nào dài quá thì được co lại.',
  }),
  viet({
    ten: 'Fence or fine at the night market¦Hàng rào hay tiền phạt ở chợ đêm',
    mo: 'A stall at the night market wants to set its loudspeakers to certain volumes. The market can limit the noise in two ways. The total strength of a list of volumes is its length: the root of the sum of the squares.\nWith a fence: the total strength may not pass a limit. A list that is too long is shrunk by the factor limit / length.\nWith a fine: any volume is allowed, but it costs. The stall pays c × (total strength)², and it is also unhappy about every loudspeaker that differs from its wish: (volume - wish)² each. It chooses the volumes for which all of this together is smallest. The calculation gives a short answer, which you may simply use: wish / (1 + c) for every loudspeaker.¦Một quầy ở chợ đêm muốn đặt loa ở những mức âm lượng nhất định. Ban quản lý chợ có hai cách giảm ồn. Tổng độ mạnh của một danh sách âm lượng là độ dài của nó: căn của tổng các bình phương.\nCách thứ nhất là hàng rào: tổng độ mạnh không được vượt một giới hạn. Danh sách dài quá thì bị co theo hệ số giới hạn / độ dài.\nCách thứ hai là tiền phạt: mở to bao nhiêu cũng được, nhưng phải trả tiền. Quầy trả c × (tổng độ mạnh)², và còn bực mình với từng chiếc loa khác ý muốn: mỗi chiếc (âm lượng - ý muốn)². Quầy chọn các mức âm lượng sao cho tất cả những khoản này cộng lại nhỏ nhất. Tính ra thì đáp số rất gọn, bạn cứ thế mà dùng: wish / (1 + c) cho từng loa.',
    spec: ['`wish` is a non-empty list of volumes, not all 0. `limit` is above 0, `c` is 0 or more.¦`wish` là danh sách âm lượng không rỗng, không phải toàn số 0. `limit` lớn hơn 0, `c` từ 0 trở lên.',
      '`fenced`: the list after the fence. Leave it unchanged when its length is not above the limit. `fined`: every wish divided by (1 + c). Both are lists of floats.¦`fenced`: danh sách sau khi qua hàng rào. Nếu độ dài không vượt giới hạn thì giữ nguyên. `fined`: mỗi giá trị mong muốn chia cho (1 + c). Cả hai là danh sách số thực.',
      '`price`: the fine that would give the same result as the fence. When the wish is too long this is length / limit - 1, otherwise 0.0. Mathematicians call it λ ("lambda").¦`price`: mức phạt cho ra đúng kết quả của hàng rào. Khi danh sách dài quá, nó bằng độ dài / giới hạn - 1, còn lại là 0.0. Trong toán người ta gọi nó là λ (đọc là "lam-đa").',
      'Return `(fenced, fined, price)`. By hand: wish [3, 4] has length 5. With limit 2 the fence gives [1.2, 1.6]. The price is 5 / 2 - 1 = 1.5. A fine c = 1 gives [1.5, 2].¦Bạn trả `(fenced, fined, price)`. Tính tay: wish là [3, 4], dài 5. Với giới hạn 2, hàng rào cho ra [1,2; 1,6]. Mức phạt tương đương là 5 / 2 - 1 = 1,5. Mức phạt c = 1 cho ra [1,5; 2].'],
    ham: 'fence_or_fine(wish, limit, c)',
    giai: `
length = sum(v * v for v in wish) ** 0.5
if length > limit:
    fenced = [v * limit / length for v in wish]
    price = length / limit - 1
else:
    fenced = [float(v) for v in wish]
    price = 0.0
fined = [v / (1 + c) for v in wish]
return fenced, fined, price`,
    ca: [['[3, 4], 2, 1', '([1.2, 1.6], [1.5, 2.0], 1.5)'], ['[3, 4], 2, 1.5', '([1.2, 1.6], [1.2, 1.6], 1.5)', 'With c equal to the price the fine and the fence agree.¦Khi c đúng bằng mức phạt tương đương thì hai cách cho cùng kết quả.'], ['[3, 4], 8, 1', '([3.0, 4.0], [1.5, 2.0], 0.0)', 'The fence is far away and does nothing. The fine always bites.¦Hàng rào ở xa nên không tác động gì. Tiền phạt thì lúc nào cũng có tác dụng.'],
      ['[2, 3, 6], 3.5, 0', '([1.0, 1.5, 3.0], [2.0, 3.0, 6.0], 1.0)'], ['[-6, 8], 5, 3', '([-3.0, 4.0], [-1.5, 2.0], 1.0)']],
    sai: [['A fence that is not reached changes nothing and costs nothing.¦Hàng rào chưa chạm tới thì không đổi gì và không tốn gì.', 'if length > limit:', 'if True:'],
      ['The length is a root of a sum of squares, not a sum.¦Độ dài là căn của tổng bình phương, không phải tổng thường.', 'sum(v * v for v in wish) ** 0.5', 'sum(abs(v) for v in wish)'],
      ['The fine divides by 1 + c.¦Tiền phạt chia cho 1 + c.', 'v / (1 + c)', 'v * (1 - c)'],
      ['The price is 0 when the wish has exactly the limit, so subtract 1.¦Khi mong muốn vừa đúng giới hạn thì mức phạt bằng 0, vậy phải trừ 1.', 'length / limit - 1', 'length / limit']],
    khac: `
from math import hypot
price = max(0.0, hypot(*wish) / limit - 1)
# the fence is the same as a fine of exactly this size
return [v / (1 + price) for v in wish], [v / (1 + c) for v in wish], price`,
    goiY: 'Compute the length once. It decides between the two cases.¦Bạn tính độ dài một lần. Nó quyết định rơi vào trường hợp nào.',
    gt: 'For every fence that is reached there is a fine with the same effect, and λ is its size. For a fence that is not reached the matching fine is 0. This pair of rules, "either there is room left or there is a price", is the heart of the KKT conditions.¦Mỗi hàng rào bị chạm tới đều có một mức phạt cho kết quả y hệt, và λ là độ lớn của mức phạt đó. Hàng rào chưa chạm tới thì mức phạt tương ứng là 0. Cặp quy tắc "hoặc còn chỗ trống, hoặc phải trả giá" là phần cốt lõi của điều kiện KKT.',
    mau: 'weight decay is the fine, a max-norm rule is the fence. This is why a stronger weight decay acts like a tighter limit on the weights.¦weight decay là tiền phạt, quy tắc max-norm là hàng rào. Vì vậy tăng weight decay có tác dụng như siết chặt giới hạn cho trọng số.',
  }));
