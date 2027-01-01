import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-11-2-tran-so',
  doc({
    ten: 'The counter that only knows "very many"¦Bộ đếm chỉ biết nói "rất nhiều"',
    mo: 'An old turnstile counter gives up at some point and shows "very many". Computers have the same emergency word: `inf`, infinity. It appears when a result is too large to be stored.\nYou can still calculate with it, as with "very many": one more is still very many, and 1 divided by very many is nothing.\nBut "very many minus very many" has no answer. The computer then writes `nan`, "not a number". And nan is strange: it is not even equal to itself.¦Bộ đếm cũ ở cổng xoay tới một lúc thì chịu thua và hiện chữ "rất nhiều". Máy tính cũng có một từ cấp cứu như thế: `inf`, nghĩa là vô cực. Nó xuất hiện khi kết quả quá lớn để lưu.\nBạn vẫn tính tiếp với nó được, như với "rất nhiều": thêm một vẫn là rất nhiều, và 1 chia cho rất nhiều thì chẳng còn gì.\nNhưng "rất nhiều trừ rất nhiều" thì không có câu trả lời. Máy khi đó ghi `nan`, tức "không phải số". Và nan rất lạ: nó còn không bằng chính nó.',
    setup: "inf = float('inf')\nnan = inf - inf",
    hoi: ['inf + 1 == inf', '1 / inf', 'nan == nan'], dap: ['True', '0.0', 'False'],
    sai: [['Very many plus one is still very many.¦Rất nhiều cộng một vẫn là rất nhiều.', 0, 'False'], ['The share gets smaller and smaller, down to 0.¦Phần chia nhỏ dần, tới 0.', 1, '1.0'], ['nan equals nothing, not even another nan.¦nan không bằng thứ gì, kể cả một nan khác.', 2, 'True']],
    goiY: 'Read inf as "very many" and decide with common sense.¦Bạn đọc inf là "rất nhiều" rồi suy luận theo lẽ thường.',
    gt: 'The last line is useful: `x != x` is True only for nan. It also explains why a search with == never finds the broken values in a table.¦Dòng cuối rất có ích: `x != x` chỉ đúng với nan. Nó cũng giải thích vì sao tìm bằng == không bao giờ thấy các giá trị hỏng trong bảng.',
    mau: 'one nan in a loss infects every weight at the next step, because every calculation with nan gives nan again. After that the whole model is lost.¦một nan trong mất mát sẽ lây sang mọi trọng số ở bước kế tiếp, vì phép tính nào có nan cũng lại ra nan. Sau đó cả mô hình coi như bỏ.',
  }),
  viet({
    ten: 'Weighing feathers on a kitchen scale¦Cân lông vũ bằng cân nhà bếp',
    mo: 'A kitchen scale has two limits. One feather is too light: the scale shows 0. A heavy stone is too much: the scale gives up. For the feather there is a trick. Weigh 1024 equal feathers at once and divide the reading by 1024. But make everything 1024 times heavier, and something that used to fit may now be too much.\nThe short number format float16 has the same two limits. A number disappears (becomes 0) when its size is at most 2⁻²⁵, about 0.00000003. It overflows (becomes infinity) when its size is 65520 or more.\nTraining uses the same trick. Before slopes are stored in float16, all of them are multiplied by one common factor S. After each step S is adjusted: down when something overflowed, up when something disappeared.¦Cân nhà bếp có hai giới hạn. Một sợi lông vũ thì nhẹ quá: cân hiện 0. Một hòn đá to thì nặng quá: cân chịu thua. Với lông vũ có một mẹo: cân một lúc 1024 sợi như nhau rồi chia số đọc được cho 1024. Nhưng nếu thứ gì cũng nặng lên 1024 lần thì món trước đây còn vừa cân nay có thể thành quá nặng.\nĐịnh dạng số ngắn float16 cũng có đúng hai giới hạn ấy. Một con số biến mất (thành 0) khi độ lớn của nó không quá 2⁻²⁵, khoảng 0,00000003. Nó tràn (thành vô cực) khi độ lớn từ 65520 trở lên.\nKhi huấn luyện, người ta dùng đúng mẹo đó. Trước khi lưu các độ dốc vào float16, tất cả được nhân với một hệ số chung S. Sau mỗi bước, S được chỉnh: giảm khi có số bị tràn, tăng khi có số biến mất.',
    spec: ['`slopes` is a list of numbers, perhaps empty, with any sign. `S` is a number above 0. Multiply each slope by S first; the limits apply to the product, without its sign.¦`slopes` là danh sách số, có thể rỗng, dấu bất kỳ. `S` là số lớn hơn 0. Bạn nhân mỗi độ dốc với S trước; hai giới hạn áp cho tích, bỏ dấu.',
      '`lost`: how many products disappear although the slope itself is not 0. `overflow`: True when at least one product overflows.¦`lost`: số tích bị biến mất dù bản thân độ dốc khác 0. `overflow`: True khi có ít nhất một tích bị tràn.',
      '`next_S`: S / 2 after an overflow; otherwise 2 × S if something was lost; otherwise S. As a float.¦`next_S`: S / 2 nếu có tràn; nếu không tràn mà có số bị mất thì 2 × S; còn lại giữ S. Kiểu số thực.',
      'Return `(lost, overflow, next_S)`. By hand: the slope 0.00000001 with S = 1 is smaller than 0.00000003, so it is lost. With S = 1024 the product is 0.00001024, large enough to be kept.¦Bạn trả `(lost, overflow, next_S)`. Tính tay: độ dốc 0,00000001 với S = 1 nhỏ hơn 0,00000003 nên bị mất. Với S = 1024, tích là 0,00001024, đủ lớn để giữ lại.'],
    ham: 'check_scale(slopes, S)',
    giai: `
products = [abs(g * S) for g in slopes]
lost = sum(1 for g, p in zip(slopes, products) if g != 0 and p <= 2 ** -25)
overflow = any(p >= 65520 for p in products)
if overflow:
    next_S = S / 2
elif lost:
    next_S = S * 2
else:
    next_S = S
return lost, overflow, float(next_S)`,
    ca: [['[0.00000001, 0.001, 0], 1', '(1, False, 2.0)', 'The slope 0 is not lost, it was 0 before.¦Độ dốc 0 không phải bị mất, nó vốn đã là 0.'], ['[0.00000001, 0.001, 0], 1024', '(0, False, 1024.0)'], ['[100, 0.00000001], 1024', '(0, True, 512.0)'], ['[-70, 2], 1024', '(0, True, 512.0)', 'A large negative number overflows as well.¦Số âm có độ lớn quá mức cũng bị tràn.'],
      ['[60], 1024', '(0, False, 1024.0)'], ['[200, 0.00000000000001], 512', '(1, True, 256.0)', 'Both troubles at once: the overflow decides.¦Hai rắc rối cùng lúc: tràn được ưu tiên.'], ['[], 64', '(0, False, 64.0)']],
    sai: [['Look at the size, without the sign.¦Bạn xét độ lớn, bỏ dấu.', 'abs(g * S)', 'g * S'],
      ['A slope that was 0 before is not lost.¦Độ dốc vốn đã bằng 0 thì không tính là bị mất.', 'if g != 0 and p <= 2 ** -25', 'if p <= 2 ** -25'],
      ['An overflow comes first.¦Tràn phải được xét trước.', 'if overflow:\n    next_S = S / 2\nelif lost:\n    next_S = S * 2', 'if lost:\n    next_S = S * 2\nelif overflow:\n    next_S = S / 2'],
      ['The limits apply to the product, not to the slope.¦Hai giới hạn áp cho tích, không áp cho độ dốc.', 'overflow = any(p >= 65520 for p in products)', 'overflow = any(abs(g) >= 65520 for g in slopes)']],
    khac: `
smallest, largest = 0.5 ** 25, 65520
gone, full = 0, False
for g in slopes:
    size = abs(g) * S
    full = full or size >= largest
    gone += 0 < abs(g) and size <= smallest
factor = 0.5 if full else (2.0 if gone else 1.0)
return int(gone), full, S * factor`,
    goiY: 'Make the list of products first. Then the two questions are simple loops.¦Bạn lập danh sách tích trước. Sau đó hai câu hỏi chỉ là hai vòng lặp đơn giản.',
    gt: 'Multiplying the loss by S multiplies every slope by S, by the chain rule. After storing, all slopes are divided by S again, so the training itself does not change. Only the rounding trouble disappears.¦Nhân mất mát với S thì mọi độ dốc cũng được nhân S, theo quy tắc chuỗi. Lưu xong, mọi độ dốc được chia lại cho S, nên việc huấn luyện không thay đổi. Chỉ rắc rối do làm tròn là biến mất.',
    mau: 'this is `GradScaler` in PyTorch. When it meets an overflow it skips the step and halves the factor, so a few skipped steps at the start are normal.¦đây là `GradScaler` trong PyTorch. Gặp tràn số, nó bỏ qua bước đó và giảm một nửa hệ số, nên vài bước bị bỏ lúc đầu là chuyện bình thường.',
  }),
  viet({
    ten: 'Which cog broke first?¦Bánh răng nào gãy trước?',
    mo: 'A village clock has stopped, and every wheel is now damaged. To repair it you must know which cog broke first; all the others only followed.\nTraining that ends in nan is the same. The diary of the training holds a few values per step. Find the very first value that is infinite or nan. Reminder: nan is the only value with x != x.¦Đồng hồ làng ngừng chạy, và giờ bánh nào cũng hỏng. Muốn sửa phải biết bánh răng nào gãy đầu tiên; những cái khác chỉ hỏng theo.\nHuấn luyện kết thúc bằng nan cũng vậy. Nhật ký huấn luyện ghi vài giá trị ở mỗi bước. Bạn tìm giá trị đầu tiên bị vô cực hoặc nan. Nhắc lại: nan là giá trị duy nhất có x != x.',
    spec: ['`diary` is a list of steps, perhaps empty. Each step is a list of pairs `(name, value)` in the order in which they were calculated.¦`diary` là danh sách các bước, có thể rỗng. Mỗi bước là danh sách các cặp `(name, value)` theo đúng thứ tự tính toán.',
      "Go through the steps in order, and inside a step from left to right. Return `(step, name, kind)` for the first broken value: step counted from 0, kind is 'inf' for plus or minus infinity and 'nan' for nan.¦Bạn đi qua các bước theo thứ tự, trong một bước thì từ trái sang phải. Trả `(step, name, kind)` của giá trị hỏng đầu tiên: step đếm từ 0, kind là 'inf' với dương hoặc âm vô cực và 'nan' với nan.",
      'Return `None` if nothing is broken. Large ordinary numbers are not broken.¦Bạn trả `None` nếu không có gì hỏng. Số lớn bình thường không phải là hỏng.',
      "By hand: step 0 is fine, step 1 is score = infinity, loss = nan. The answer is (1, 'score', 'inf'): the loss only suffered from the score.¦Tính tay: bước 0 ổn, bước 1 có score = vô cực, loss = nan. Câu trả lời là (1, 'score', 'inf'): loss chỉ chịu lây từ score."],
    ham: 'first_broken(diary)', truoc: "\ninf = float('inf')\nnan = float('nan')\n",
    giai: `
for step, values in enumerate(diary):
    for name, x in values:
        if x != x:
            return step, name, 'nan'
        if abs(x) == float('inf'):
            return step, name, 'inf'
return None`,
    ca: [["=first_broken([[('score', 3.0), ('loss', 0.2)], [('score', inf), ('loss', nan)]])", "(1, 'score', 'inf')"], ["=first_broken([[('loss', 0.5), ('slope', -inf)], [('loss', nan), ('slope', nan)]])", "(0, 'slope', 'inf')", 'Minus infinity is broken too.¦Âm vô cực cũng là hỏng.'], ["=first_broken([[('loss', 0.5)], [('loss', 0.4)], [('loss', nan)]])", "(2, 'loss', 'nan')"],
      ["[[('score', 1e300), ('loss', 0.0)]]", 'None', 'Huge, but still an ordinary number.¦Khổng lồ nhưng vẫn là số bình thường.'], ['[]', 'None'], ["=first_broken([[], [('a', 1), ('b', nan), ('c', inf)]])", "(1, 'b', 'nan')"]],
    sai: [['nan == nan is False. Test x != x.¦nan == nan là False. Bạn thử x != x.', 'if x != x:', "if x == float('nan'):"],
      ['Minus infinity counts as well.¦Âm vô cực cũng tính.', "abs(x) == float('inf')", "x == float('inf')"],
      ['Large is not broken.¦Lớn không có nghĩa là hỏng.', "abs(x) == float('inf')", 'abs(x) > 1e100'],
      ['Stop at the first one, not at the last.¦Bạn dừng ở giá trị đầu tiên, đừng lấy cái cuối.', 'enumerate(diary)', 'reversed(list(enumerate(diary)))']],
    khac: `
from math import isfinite, isnan
broken = ((s, name, 'nan' if isnan(x) else 'inf')
          for s, values in enumerate(diary) for name, x in values if not isfinite(x))
return next(broken, None)`,
    goiY: 'Two loops inside each other, and return as soon as you find something.¦Hai vòng lặp lồng nhau, và trả về ngay khi tìm thấy.',
    gt: 'The first broken value points to the cause: an infinite score hints at a too large rate or at e^x without protection, a nan out of nowhere hints at 0 / 0, log of a negative number, or a gap in the data.¦Giá trị hỏng đầu tiên chỉ ra nguyên nhân: điểm vô cực gợi ý tốc độ học quá lớn hoặc e^x không được bảo vệ, còn nan tự dưng xuất hiện gợi ý 0 / 0, logarit của số âm, hoặc dữ liệu bị thiếu.',
    mau: '`torch.autograd.set_detect_anomaly(True)` searches in this way during the backward pass. It is slow, so people switch it on only to hunt for a mistake.¦`torch.autograd.set_detect_anomaly(True)` tìm theo cách này ở lượt ngược. Nó chậm nên người ta chỉ bật khi đi săn lỗi.',
  }));
