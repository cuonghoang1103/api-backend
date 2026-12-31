import { modun, doc, viet, de } from './_ml.mjs';

export default modun('ml-1-3-gradient-descent-truc-giac',
  doc('Three hands on the dial|Ba cách vặn núm',
    'A hot spring keeps its dial near the target of 6. Each move goes against the slope, multiplied by a learning rate. The code tries one step from 2 with three rates.|Suối nước nóng giữ núm chỉnh gần mức đích là 6. Mỗi lần vặn đi ngược độ dốc, nhân với tốc độ học. Đoạn mã thử một bước từ mức 2 với ba tốc độ.',
    `def step(t, rate):
    slope = 2*(t - 6)
    return t - rate*slope`,
    ['step(2, 0.25)','step(2, 1.0)','step(2, 1.25)'],['4.0','10.0','12.0'],
    [['Moving against a negative slope raises the dial.|Đi ngược độ dốc âm thì núm tăng lên.',0,'0.0'],['A rate of 1 jumps to the other side.|Tốc độ 1 nhảy hẳn sang phía bên kia.',1,'6.0']],
    'Find the slope at 2 before you move.|Bạn tính độ dốc tại 2 trước khi đi.',
    'The small rate goes halfway to the target. A rate of 1 lands equally far on the other side and 1.25 lands farther away. The spring needs a run of several steps, and a check on another day, before fixing a rate.|Tốc độ nhỏ đi được nửa đường tới đích. Tốc độ 1 rơi sang phía bên kia với khoảng cách y như cũ, còn 1,25 rơi ra xa hơn. Suối nước nóng cần chạy thử nhiều bước và kiểm vào ngày khác rồi mới chốt tốc độ.'),
  viet('Write it down, then move|Ghi xong rồi mới đi',
    'A fruit dryer panel looks for its best setting and keeps a diary. The engineer found that every loss in the diary was written beside the wrong setting.|Bảng điều khiển lò sấy trái cây tự tìm mức tốt nhất và ghi nhật ký. Kỹ sư phát hiện mọi độ sai trong nhật ký đều nằm cạnh nhầm mức chỉnh.',
    `The loss at t is (t - target)**2 and its slope is 2*(t - target). One step replaces t by t - rate*slope.
Run exactly steps steps from start. Before each step, record (t, loss at that t).
Return (records, final t), where records is a list of pairs of floats and final t is the float after the last step. steps is 0 or more.|Độ sai tại t là (t - target)**2, độ dốc là 2*(t - target). Mỗi bước thay t bằng t - rate*độ dốc.
Bạn đi đúng steps bước từ start. Trước mỗi bước, ghi lại cặp (t, độ sai tại chính t đó).
Trả tuple (nhật ký, t cuối), nhật ký là danh sách các cặp float, t cuối là float sau bước cuối cùng. steps bằng 0 hoặc lớn hơn.`,
    'descend(start, target, rate, steps)', `t = float(start)
records = []
for _ in range(steps):
    records.append((t, (t-target)**2))
    t = t - rate*2*(t-target)
return records, t`,
    [['2, 10, 0.25, 3','([(2.0, 64.0), (6.0, 16.0), (8.0, 4.0)], 9.0)'],['9, 1, 0.5, 2','([(9.0, 64.0), (1.0, 0.0)], 1.0)'],['0, 4, 1, 3','([(0.0, 16.0), (8.0, 16.0), (0.0, 16.0)], 8.0)'],['3, 3, 0.125, 1','([(3.0, 0.0)], 3.0)'],['5, 2, 0.25, 0','([], 5.0)']],
    [['Record the setting before moving.|Bạn ghi mức chỉnh trước khi đi.',`records.append((t, (t-target)**2))
    t = t - rate*2*(t-target)`,`t = t - rate*2*(t-target)
    records.append((t, (t-target)**2))`],['Move against the slope.|Bạn đi ngược chiều độ dốc.','t - rate*2*(t-target)','t + rate*2*(t-target)'],['The slope carries a factor of 2.|Độ dốc có hệ số 2.','rate*2*(t-target)','rate*(t-target)']],
    `path = [float(start)]
while len(path) <= steps:
    gap = path[-1]-target
    path.append(path[-1]-2*rate*gap)
return [(t, (t-target)**2) for t in path[:-1]], path[-1]`,
    'The first record belongs to the starting point.|Dòng nhật ký đầu thuộc về điểm xuất phát.',
    'The loss drops 64, 16, 4, a quarter each time. A rate of 1 bounces between 0 and 8 forever. The panel should keep both the setting and its loss in every log line so a later review compares the right pair.|Độ sai giảm 64, 16, 4, mỗi lần còn một phần tư. Tốc độ 1 thì nảy qua lại giữa 0 và 8 mãi. Bảng điều khiển nên ghi cả mức chỉnh lẫn độ sai trong từng dòng để lần xem lại so đúng cặp.',de),
  viet('An unfair race of rates|Cuộc đua tốc độ thiếu công bằng',
    'A kite workshop compares learning rates for its string-length model. A colleague let each rate continue from where the previous one stopped, so the last rate always looked best.|Xưởng làm diều so các tốc độ học cho mô hình tính độ dài dây. Một đồng nghiệp để tốc độ sau chạy tiếp từ chỗ tốc độ trước dừng lại, nên tốc độ cuối lúc nào cũng trông tốt nhất.',
    `For each rate in rates, start again from start and take exactly steps steps, steps >= 1. The loss at t is (t - target)**2 and one step replaces t by t - rate*2*(t - target).
Compare the final loss with the loss at start: 'down' when smaller, 'same' when equal, 'up' when larger. Compare the two numbers directly, with no tolerance.
Return (best rate, statuses). statuses follows the order of rates. best rate has the smallest final loss, and ties go to the earlier rate. An empty rates gives (None, []).|Với mỗi tốc độ trong rates, bạn bắt đầu lại từ start và đi đúng steps bước, steps >= 1. Độ sai tại t là (t - target)**2, mỗi bước thay t bằng t - rate*2*(t - target).
So độ sai cuối với độ sai tại start: nhỏ hơn là 'down', bằng nhau là 'same', lớn hơn là 'up'. So thẳng hai con số, không đặt ngưỡng sai số.
Trả tuple (tốc độ tốt nhất, danh sách trạng thái) theo thứ tự của rates. Tốc độ tốt nhất có độ sai cuối nhỏ nhất, bằng nhau thì lấy tốc độ đứng trước. rates rỗng trả (None, []).`,
    'race(rates, start, target, steps)', `if not rates:
    return None, []
first = (start-target)**2
finals = []
for rate in rates:
    t = start
    for _ in range(steps):
        t = t - rate*2*(t-target)
    finals.append((t-target)**2)
status = ['down' if x < first else 'same' if x == first else 'up' for x in finals]
return rates[finals.index(min(finals))], status`,
    [['[0.125,0.25,1,1.25], 0, 8, 2',"(0.25, ['down', 'down', 'same', 'up'])"],['[1.5,1], 4, 2, 3',"(1, ['up', 'same'])"],['[0.25,0.75], 1, 3, 1',"(0.25, ['down', 'down'])"],['[0.75,0.5,0.25], 6, 2, 1',"(0.5, ['down', 'down', 'down'])"],['[0.25,1], 5, 5, 4',"(0.25, ['same', 'same'])"],['[], 1, 2, 3','(None, [])']],
    [['Every rate starts from the same point.|Mọi tốc độ phải xuất phát từ cùng một chỗ.',`finals = []
for rate in rates:
    t = start`,`finals = []
t = start
for rate in rates:`],['Pick the smallest loss, not the largest rate.|Bạn chọn độ sai nhỏ nhất, không chọn tốc độ lớn nhất.','rates[finals.index(min(finals))]','max(rates)'],['An equal loss is not progress.|Độ sai y như cũ thì chưa tiến bộ.',"'same' if x == first else 'up'","'down' if x == first else 'up'"]],
    `best, words, lowest = None, [], None
start_gap = abs(start-target)
for rate in rates:
    gap = start-target
    for _ in range(steps):
        gap = gap*(1-2*rate)
    gap = abs(gap)
    words.append(['same', 'up', 'down'][(gap > start_gap)-(gap < start_gap)])
    if lowest is None or gap < lowest:
        best, lowest = rate, gap
return best, words`,
    'Put the starting point inside the loop.|Bạn đặt điểm xuất phát bên trong vòng lặp.',
    'From the same start, 0.25 wins and 1.25 moves away. Two steps on one target only rule out bad rates. The workshop should run longer, watch the loss on separate kites, and keep the choice away from the final test.|Xuất phát cùng chỗ thì 0,25 thắng còn 1,25 đi xa dần. Hai bước với 1 mục tiêu chỉ đủ loại các tốc độ tệ. Xưởng nên chạy lâu hơn, theo dõi độ sai trên những con diều để riêng và không dùng tập kiểm cuối để chọn.')
);
