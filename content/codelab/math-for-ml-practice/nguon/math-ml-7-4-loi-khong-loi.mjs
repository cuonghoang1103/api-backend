import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-7-4-loi-khong-loi',
  doc({
    ten: 'A rope across two valleys¦Sợi dây căng qua hai thung lũng',
    mo: 'Two climbers stand in two valleys and pull a rope tight between them. If somewhere the ground is higher than the rope, there is a hill in between. A landscape where the ground never rises above such a rope, wherever the climbers stand, is called convex: it has the shape of one bowl.\nThe rope in the middle is as high as the average of its two ends. For ends at heights 2 and 6 the middle of the rope is at 4.¦Hai người leo núi đứng ở hai thung lũng và căng một sợi dây giữa họ. Nếu có chỗ mặt đất cao hơn dây thì ở giữa có đồi. Vùng đất mà dù hai người đứng đâu, mặt đất cũng không bao giờ nhô lên trên dây, được gọi là lồi (convex): nó có dạng một chiếc bát.\nGiữa sợi dây cao bằng trung bình của hai đầu dây. Hai đầu cao 2 và 6 thì giữa dây cao 4.',
    setup: 'def ground(w):\n    return (w * w - 1) ** 2\n\ndef rope_middle(a, b):\n    return (ground(a) + ground(b)) / 2',
    hoi: ['rope_middle(-1, 1)', 'ground(0)', 'ground(2) <= rope_middle(1, 3)'], dap: ['0.0', '1', 'True'],
    sai: [['Both climbers stand at height 0, so the rope lies at 0.¦Cả hai người đều đứng ở độ cao 0 nên dây nằm ở 0.', 0, '1.0'], ['At w = 0 you get (0 - 1)², and a square is not negative.¦Tại w = 0, bạn được (0 - 1)², mà bình phương thì không âm.', 1, '-1'], ['ground(1) = 0, ground(3) = 64, so the rope is at 32. ground(2) = 9.¦ground(1) = 0, ground(3) = 64 nên dây ở 32. ground(2) = 9.', 2, 'False']],
    goiY: 'Work out the height of the ground at each of the two ends, then the average.¦Bạn tính độ cao mặt đất ở từng đầu dây, rồi lấy trung bình.',
    gt: 'Between -1 and 1 the ground rises to 1 while the rope lies at 0. One such rope is enough: this landscape is not convex. Between 1 and 3 it does behave like a bowl, and that proves nothing about the rest.¦Giữa -1 và 1, mặt đất nhô lên 1 trong khi dây nằm ở 0. Chỉ cần một sợi dây như thế là đủ kết luận: vùng đất này không lồi. Từ 1 tới 3 thì nó giống một chiếc bát, nhưng điều đó chẳng chứng minh gì cho phần còn lại.',
    mau: 'the losses of linear and logistic regression are convex, so every valley found is the best one. The loss of a network with hidden layers is not.¦mất mát của hồi quy tuyến tính và hồi quy logistic là hàm lồi, nên thung lũng nào tìm được cũng là tốt nhất. Mất mát của mạng có tầng ẩn thì không như vậy.',
  }),
  viet({
    ten: 'Where does the ground rise above the rope?¦Mặt đất nhô cao hơn dây ở đâu?',
    mo: 'A surveyor measured the height of the ground every 100 metres along a line. You check whether the line is convex, that is, whether it has the shape of one bowl. Take any two measuring points and stretch a rope between them. If the ground in between is higher than the rope, the line is not convex.\nAlso report the worst spot: the largest height of the ground above a rope.¦Người đo đạc ghi độ cao mặt đất cứ mỗi 100 mét dọc một tuyến. Bạn kiểm xem tuyến này có lồi không, tức là có dạng một chiếc bát không. Hãy lấy hai điểm đo bất kỳ và căng một sợi dây giữa chúng. Nếu mặt đất ở giữa cao hơn dây thì tuyến không lồi.\nBạn cũng báo chỗ tệ nhất: mặt đất cao hơn dây nhiều nhất là bao nhiêu.',
    spec: ['`heights` is a list of at least 2 numbers, one per measuring point, evenly spaced.¦`heights` là danh sách có ít nhất 2 số, mỗi điểm đo một số, các điểm cách đều nhau.',
      'For ends i < j and a point k between them, the rope at k has the height heights[i] + (heights[j] - heights[i]) × (k - i) / (j - i). In words: walk the same part of the way from the first height to the second.¦Với hai đầu i < j và điểm k nằm giữa, dây tại k cao heights[i] + (heights[j] - heights[i]) × (k - i) / (j - i). Nói bằng lời: đi được mấy phần đường thì đổi bấy nhiêu phần từ độ cao đầu sang độ cao cuối.',
      'Return `(convex, worst)`. `worst` is the largest value of heights[k] minus rope, over all i, j and k; use 0.0 when it is never above 0.000000001 (this ignores rounding noise). `convex` is True exactly when `worst` is 0.0.¦Bạn trả `(convex, worst)`. `worst` là giá trị lớn nhất của heights[k] trừ độ cao dây, xét mọi i, j và k; ghi 0.0 nếu không bao giờ vượt quá 0,000000001 (để bỏ qua nhiễu làm tròn). `convex` là True đúng khi `worst` bằng 0.0.',
      'By hand: [0, 2, 3, 0] with a rope from the first to the last point lies at 0 everywhere. The ground reaches 3 there, so the answer is (False, 3.0).¦Tính tay: với [0, 2, 3, 0], dây từ điểm đầu tới điểm cuối nằm ở 0 suốt. Mặt đất lên tới 3, nên đáp số là (False, 3.0).'],
    ham: 'rope_test(heights)',
    giai: `
n = len(heights)
worst = 0.0
for i in range(n):
    for j in range(i + 2, n):
        for k in range(i + 1, j):
            rope = heights[i] + (heights[j] - heights[i]) * (k - i) / (j - i)
            worst = max(worst, heights[k] - rope)
if worst <= 1e-9:
    worst = 0.0
return worst == 0.0, float(worst)`,
    ca: [['[0, 2, 3, 0]', '(False, 3.0)'], ['[4, 1, 0, 1, 4]', '(True, 0.0)', 'These are the squares of -2, -1, 0, 1, 2: one bowl.¦Đây là bình phương của -2, -1, 0, 1, 2: một chiếc bát.'], ['[9, 0, 1, 0, 9]', '(False, 1.0)', 'The two outer points see nothing. The rope between the two valleys does.¦Hai điểm ngoài cùng không thấy gì. Dây giữa hai thung lũng mới lộ ra.'],
      ['[0, 0, 0, 3, 3]', '(False, 1.5)'], ['[1, 2, 3, 4, 5, 6, 7]', '(True, 0.0)', 'A straight slope lies exactly on every rope. That still counts as convex.¦Dốc thẳng nằm đúng trên mọi sợi dây. Như vậy vẫn được tính là lồi.'], ['[7, 2]', '(True, 0.0)']],
    sai: [['Try every pair of ends, not only the first and the last point.¦Bạn thử mọi cặp hai đầu, đừng chỉ thử điểm đầu và điểm cuối.', 'for i in range(n):\n    for j in range(i + 2, n):', 'for i in range(1):\n    for j in range(n - 1, n):'],
      ['The rope is a slanted line, not simply the average of both ends.¦Dây là đường nghiêng, không phải lúc nào cũng bằng trung bình hai đầu.', '* (k - i) / (j - i)', '* 0.5'],
      ['Ground above the rope breaks the bowl, not ground below it.¦Mặt đất cao hơn dây mới phá dạng chiếc bát, thấp hơn thì không.', 'heights[k] - rope)', 'rope - heights[k])']],
    khac: `
from itertools import combinations
gaps = [0.0]
for i, k, j in combinations(range(len(heights)), 3):
    left, right = k - i, j - k
    rope = (heights[i] * right + heights[j] * left) / (left + right)
    gaps.append(heights[k] - rope)
top = max(gaps)
return (True, 0.0) if top < 1e-9 else (False, top)`,
    goiY: 'Three loops are fine here: the two ends, and the point in between.¦Ba vòng lặp là ổn: hai đầu dây và điểm ở giữa.',
    gt: 'The line [9, 0, 1, 0, 9] looks like a bowl from far away. Only a rope between the two valleys shows the small hill. A test of a few pairs can prove "not convex", but it can never prove "convex" for all points that were not measured.¦Tuyến [9, 0, 1, 0, 9] nhìn từ xa giống một chiếc bát. Chỉ có sợi dây giữa hai thung lũng mới cho thấy quả đồi nhỏ. Thử vài cặp có thể chứng minh "không lồi", nhưng không bao giờ chứng minh được "lồi" cho những điểm chưa đo.',
    mau: 'researchers draw the loss along a line between two trained networks and look for a hill in the same way. No hill means that the two solutions lie in one connected valley.¦giới nghiên cứu cũng vẽ mất mát dọc một đường nối hai mạng đã huấn luyện rồi tìm đồi theo cách này. Không có đồi nghĩa là hai lời giải nằm chung một thung lũng.',
  }),
  viet({
    ten: 'Fog over two valleys¦Sương mù trên hai thung lũng',
    mo: 'Thick fog lies over a landscape with several valleys. A drone put down somewhere rolls downhill and stops in the nearest valley, which may not be the deepest. So you send several drones from different places and keep the best result.\nThere is a second trap: a drone put down exactly on a hilltop feels no slope and never moves.¦Sương mù dày đặc phủ một vùng có nhiều thung lũng. Một thiết bị thả xuống sẽ lăn xuống dốc và dừng ở thung lũng gần nhất, chưa chắc là chỗ sâu nhất. Vì vậy bạn thả vài thiết bị ở nhiều nơi rồi giữ kết quả tốt nhất.\nCòn một cái bẫy nữa: thiết bị thả đúng đỉnh đồi thì không cảm thấy độ dốc nào và đứng yên mãi.',
    spec: ['`loss` and `slope` are functions of one number: the height of the ground, and how steep it is. `starts` is a non-empty list of start points.¦`loss` và `slope` là hai hàm nhận một con số: độ cao mặt đất và độ dốc ở đó. `starts` là danh sách điểm xuất phát, không rỗng.',
      'From every start make `steps` moves: new w = w - rate × slope(w).¦Từ mỗi điểm xuất phát, bạn đi `steps` bước: w mới = w - rate × slope(w).',
      'Return `(best_w, best_loss, stuck)`. The best run is the one with the smallest loss at its end; on a tie take the earlier start. Both numbers are floats. `stuck` is the list of start points where the slope is exactly 0, in their order.¦Bạn trả `(best_w, best_loss, stuck)`. Lượt tốt nhất là lượt có mất mát cuối nhỏ nhất; bằng nhau thì lấy điểm xuất phát đứng trước. Cả hai con số là số thực. `stuck` là danh sách những điểm xuất phát có độ dốc đúng bằng 0, giữ thứ tự.',
      'By hand: loss w², slope 2w, starts [4, 0], rate = 0.25, one step. 4 goes to 4 - 0.25 × 8 = 2 with loss 4. The start 0 stays at 0 with loss 0. The answer is (0.0, 0.0, [0]).¦Tính tay: loss là w², slope là 2w, starts là [4, 0], rate = 0.25, một bước. 4 về 4 - 0,25 × 8 = 2, mất mát 4. Điểm 0 đứng yên ở 0, mất mát 0. Đáp số là (0.0, 0.0, [0]).'],
    ham: 'search_in_fog(loss, slope, starts, rate, steps)',
    giai: `
best = None
for start in starts:
    w = float(start)
    for _ in range(steps):
        w -= rate * slope(w)
    if best is None or loss(w) < best[1]:
        best = (w, float(loss(w)))
return best[0], best[1], [s for s in starts if slope(s) == 0]`,
    ca: [['lambda w: w**2, lambda w: 2 * w, [4, 0], 0.25, 1', '(0.0, 0.0, [0])', 'A stuck start can still be the best place, if it is the bottom of the bowl.¦Điểm đứng yên vẫn có thể là chỗ tốt nhất, nếu nó là đáy bát.'],
      ['lambda w: (w*w - 1)**2, lambda w: 4*w*(w*w - 1), [0], 0.0625, 3', '(0.0, 1.0, [0])', 'The only drone sits on the hilltop at height 1 and never moves.¦Thiết bị duy nhất nằm trên đỉnh đồi cao 1 và đứng yên mãi.'],
      ['lambda w: (w*w - 1)**2, lambda w: 4*w*(w*w - 1), [0, 2, 0.5], 0.0625, 1', '~(0.59375, 0.4192056656, [0])'],
      ['lambda w: (w*w - 1)**2 + w/4, lambda w: 4*w*(w*w - 1) + 0.25, [0.9], 0.1, 60', '~(0.9671489379, 0.2459633578, [])', 'This drone ends in the shallow valley. It has no way to know.¦Thiết bị này dừng ở thung lũng nông. Nó không có cách nào biết được.'],
      ['lambda w: (w*w - 1)**2 + w/4, lambda w: 4*w*(w*w - 1) + 0.25, [0.9, -0.9, 0.5], 0.1, 60', '~(-1.0298959851, -0.2537912372, [])']],
    sai: [['Keep the smallest loss of all runs.¦Bạn giữ mất mát nhỏ nhất trong mọi lượt.', 'loss(w) < best[1]', 'True'],
      ['Compare the losses, not the positions.¦Bạn so mất mát, đừng so vị trí.', 'or loss(w) < best[1]', 'or abs(w) < abs(best[0])'],
      ['Stuck means slope 0 at the start point.¦Đứng yên là độ dốc bằng 0 ngay tại điểm xuất phát.', 'if slope(s) == 0', 'if loss(s) == 0'],
      ['Go downhill.¦Bạn đi xuống dốc.', 'w -= rate', 'w += rate']],
    khac: `
def run(w):
    for _ in range(steps):
        w = w - rate * slope(w)
    return w
ends = [run(s) for s in starts]
heights = [loss(e) for e in ends]
winner = heights.index(min(heights))
return ends[winner] * 1.0, heights[winner] * 1.0, list(filter(lambda s: not slope(s), starts))`,
    goiY: 'First write the walk for a single start and check it by hand. Then loop over the starts.¦Bạn viết đường đi cho một điểm xuất phát trước và kiểm bằng tay. Sau đó mới lặp qua các điểm.',
    gt: 'From 0.9 the walk ends in a valley of depth 0.25, although a deeper one with -0.25 lies on the other side. More starts raise the chance of finding it, but they give no guarantee.¦Xuất phát từ 0,9, đường đi dừng ở thung lũng có đáy 0,25, dù bên kia có thung lũng sâu hơn với đáy -0,25. Thả ở nhiều điểm hơn thì dễ tìm ra nó hơn, nhưng không có gì bảo đảm.',
    mau: 'people train the same network with several random seeds and report the best or the average. If all weights started at one equal point, hidden units would stay copies of each other, a kind of hilltop.¦người ta huấn luyện cùng một mạng với vài hạt giống ngẫu nhiên rồi báo kết quả tốt nhất hoặc trung bình. Nếu mọi trọng số xuất phát từ cùng một chỗ, các nút ẩn sẽ mãi là bản sao của nhau, cũng là một kiểu đỉnh đồi.',
  }));
