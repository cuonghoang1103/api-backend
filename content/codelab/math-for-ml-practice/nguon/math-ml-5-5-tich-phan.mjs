import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-5-5-tich-phan',
  doc({
    ten: 'Visitors in the glass house, by area¦Đếm khách nhà kính bằng diện tích',
    mo: `A glass house counts how many visitors are inside every hour. The energy bill depends on "visitor-hours": 10 people for 2 hours are 20. On a chart this is the area under the curve, the integral. With a few measurements you can only estimate it.
Between two measurements you may use the left number, the right number, or their average. The last one is called the trapezoid rule.¦Nhà kính trồng cây đếm số khách bên trong sau mỗi giờ. Hoá đơn điện phụ thuộc vào "khách-giờ": 10 người ở lại 2 giờ là 20. Trên biểu đồ, đó là diện tích dưới đường cong, tức tích phân. Chỉ có vài lần đo thì bạn chỉ ước lượng được nó.
Giữa hai lần đo, bạn có thể dùng con số bên trái, con số bên phải, hoặc trung bình của hai số. Cách cuối gọi là quy tắc hình thang.`,
    setup: `
people = [0, 10, 30, 20]      # measured at hour 0, 1, 2, 3
gap = 1                       # hours between two measurements

left = sum(people[:-1]) * gap
right = sum(people[1:]) * gap
trapezoid = (left + right) / 2`,
    hoi: ['left', 'right', 'trapezoid'],
    dap: ['40', '60', '50.0'],
    sai: [['Three gaps, each with its left number: 0, 10, 30.¦Ba khoảng, mỗi khoảng lấy số bên trái: 0, 10, 30.', 0, '60'],
      ['Now the right numbers: 10, 30, 20.¦Giờ là các số bên phải: 10, 30, 20.', 1, '40'],
      ['Four measurements make three gaps, so do not add all four.¦Bốn lần đo tạo thành ba khoảng, nên đừng cộng cả bốn.', 2, '60.0']],
    goiY: 'people[:-1] drops the last number, people[1:] drops the first.¦people[:-1] bỏ số cuối, people[1:] bỏ số đầu.',
    gt: 'The left sum misses the rise at the start, the right sum counts it too early. The trapezoid takes the middle, 50 visitor-hours. The unit helps you check: people times hours.¦Tổng trái bỏ lỡ phần tăng lúc đầu, tổng phải thì tính nó quá sớm. Hình thang lấy ở giữa, được 50 khách-giờ. Đơn vị giúp bạn kiểm tra: người nhân giờ.',
    mau: 'the AUC of a classifier is an area computed with exactly this trapezoid rule under its ROC curve.¦AUC của một bộ phân loại chính là diện tích dưới đường ROC, tính bằng đúng quy tắc hình thang này.',
  }),
  viet({
    ten: 'The rain barrel with a lazy sensor¦Thùng hứng mưa và cảm biến lười',
    mo: `A sensor reports how fast rain flows into a barrel, in litres per minute. It is lazy: sometimes it reports after 1 minute, sometimes after 10. How many litres came in? Add up the areas between the reports. Each one is a trapezoid: the average of the two flows times the minutes between them.
If you forget the uneven gaps and treat every step alike, the long quiet pauses get lost.¦Cảm biến báo nước mưa chảy vào thùng nhanh cỡ nào, tính bằng lít mỗi phút. Nó lười: lúc thì 1 phút báo một lần, lúc thì 10 phút. Tổng cộng đã vào bao nhiêu lít? Bạn cộng diện tích giữa các lần báo. Mỗi mảnh là một hình thang: trung bình của hai tốc độ nhân với số phút ở giữa.
Quên mất các khoảng không đều mà coi bước nào cũng như nhau thì những quãng dài sẽ bị tính sai.`,
    spec: ['`times` is a list of increasing numbers (minutes), `flow` a list of the same length (litres per minute).¦`times` là danh sách số tăng dần (phút), `flow` là danh sách dài bằng nó (lít mỗi phút).',
      'Return a list with the total litres up to every report, as floats. The first entry is 0.0. Entry i is entry i-1 plus (flow[i-1] + flow[i]) / 2 · (times[i] - times[i-1]).¦Bạn trả danh sách tổng số lít tính tới từng lần báo, kiểu số thực. Phần tử đầu là 0.0. Phần tử i bằng phần tử i-1 cộng (flow[i-1] + flow[i]) / 2 · (times[i] - times[i-1]).',
      'An empty input gives `[]`, a single report gives `[0.0]`.¦Dữ liệu rỗng thì trả `[]`, chỉ có một lần báo thì trả `[0.0]`.',
      'By hand: 2 litres per minute at minute 0 and 4 at minute 3 give 3 × 3 = 9 litres.¦Tính tay: phút 0 chảy 2 lít mỗi phút, phút 3 chảy 4 lít mỗi phút, vậy được 3 × 3 = 9 lít.'],
    ham: 'barrel(times, flow)',
    giai: `
total = 0.0
result = []
for i in range(len(times)):
    if i > 0:
        average = (flow[i - 1] + flow[i]) / 2
        total += average * (times[i] - times[i - 1])
    result.append(total)
return result`,
    ca: [['[0, 3], [2, 4]', '[0.0, 9.0]'], ['[0, 1, 11, 12], [0, 6, 6, 0]', '[0.0, 3.0, 63.0, 66.0]', 'Ten of the twelve minutes lie in one gap.¦Mười trong mười hai phút nằm gọn trong một khoảng.'], ['[5, 7, 8], [1, 0, 4]', '[0.0, 1.0, 3.0]', 'The clock does not start at 0.¦Đồng hồ không bắt đầu từ 0.'], ['[4], [9]', '[0.0]'], ['[], []', '[]']],
    sai: [['Multiply by the real minutes between the reports.¦Bạn nhân với số phút thật giữa hai lần báo.', ' * (times[i] - times[i - 1])', ''],
      ['Use the average of both flows, not only the new one.¦Bạn dùng trung bình hai tốc độ, đừng chỉ dùng số mới.', '(flow[i - 1] + flow[i]) / 2', 'flow[i]'],
      ['The width is a difference of times, not the time itself.¦Bề rộng là hiệu của hai thời điểm, đừng lấy chính thời điểm đó.', '(times[i] - times[i - 1])', 'times[i]']],
    khac: `
from itertools import accumulate
pieces = [(b - a) * (p + q) * 0.5 for a, b, p, q in zip(times, times[1:], flow, flow[1:])]
return list(accumulate(pieces, initial=0.0)) if times else []`,
    goiY: 'Compute one piece at a time and keep a running total.¦Bạn tính từng mảnh một rồi cộng dồn.',
    gt: 'A derivative turns litres into litres per minute; the integral goes back and adds the flow up to litres. The second storm brings 60 of its 66 litres in one long gap, so ignoring the gap would be a disaster.¦Đạo hàm biến lít thành lít mỗi phút; tích phân đi ngược lại, cộng dồn tốc độ chảy thành lít. Trận mưa thứ hai có 60 trên 66 lít rơi vào một khoảng dài, nên bỏ qua khoảng đó là hỏng hết.',
    mau: 'measurements in real logs are rarely evenly spaced. np.trapezoid(flow, times) accepts the times for this reason; the plain average of the numbers does not.¦số đo trong nhật ký thật ít khi cách đều. Vì vậy np.trapezoid(flow, times) nhận cả danh sách thời điểm; còn lấy trung bình các con số thì không tính tới điều đó.',
  }),
  viet({
    ten: 'When does the comet watcher fall asleep?¦Người ngắm sao chổi ngủ gật lúc nào?',
    mo: `A camp studies when night watchers fall asleep. The chance is spread over the night: a density. The density at one moment is not a probability; only an area is. The whole area must be 1. The average falling-asleep time is then the integral of \`t · density(t)\`: every time weighted by its chance. This average is called the expected value.
You cut the night into thin slices and use the middle of each slice.¦Một trại quan sát tìm hiểu người gác đêm ngủ gật vào lúc nào. Cơ hội được rải ra suốt đêm: đó là một mật độ. Mật độ tại một thời điểm chưa phải là xác suất; chỉ diện tích mới là xác suất. Toàn bộ diện tích phải bằng 1. Thời điểm ngủ gật trung bình khi đó là tích phân của \`t · density(t)\`: mỗi thời điểm được nhân với cơ hội của nó. Trung bình này gọi là kỳ vọng.
Bạn cắt đêm ra thành những lát mỏng rồi dùng điểm giữa của mỗi lát.`,
    spec: ['`shape` is a function of the time t. It is never negative and not zero everywhere, but its area is usually not 1 yet. `start` < `end` are numbers, `n` is the number of slices.¦`shape` là hàm của thời gian t. Nó không bao giờ âm và không phải chỗ nào cũng bằng 0, nhưng diện tích của nó thường chưa bằng 1. `start` < `end` là hai con số, `n` là số lát.',
      'Cut [start, end] into n slices of equal width. An area is the sum over all slices of (height at the middle of the slice) · width.¦Bạn cắt đoạn [start, end] thành n lát rộng bằng nhau. Diện tích là tổng qua mọi lát của (chiều cao tại điểm giữa lát) · bề rộng.',
      'Return `(area, expected)`, two floats: the area under shape, and the expected time, which is the area under t·shape(t) divided by the area under shape.¦Bạn trả `(area, expected)`, hai số thực: diện tích dưới shape, và thời điểm kỳ vọng, bằng diện tích dưới t·shape(t) chia cho diện tích dưới shape.',
      'By hand: shape 3 on [0, 2] with n = 2: middles 0.5 and 1.5, area 3 + 3 = 6, expected (1.5 + 4.5) / 6 = 1.¦Tính tay: shape bằng 3 trên [0, 2] với n = 2: điểm giữa 0,5 và 1,5, diện tích 3 + 3 = 6, kỳ vọng (1,5 + 4,5) / 6 = 1.'],
    ham: 'sleepy_time(shape, start, end, n)',
    may: ['sleepy_time(lambda t: 3, 0, 2, 2)', '(6.0, 1.0)'],
    giai: `
width = (end - start) / n
area, weighted = 0.0, 0.0
for i in range(n):
    t = start + (i + 0.5) * width
    area += shape(t) * width
    weighted += t * shape(t) * width
return area, weighted / area`,
    ca: [['lambda t: 3, 0, 2, 2', '(6.0, 1.0)'], ['lambda t: t, 0, 6, 3', '~(18.0, 3.8888888889)', 'The middles are 1, 3 and 5.¦Các điểm giữa là 1, 3 và 5.'], ['lambda t: t, 0, 6, 1000', '~(18.0, 3.999999)', 'More slices bring the answer closer to the exact 4.¦Nhiều lát hơn thì đáp số tiến gần con số đúng là 4.'], ['lambda t: 2 if t > 23 else 1, 21, 25, 4', '(6.0, 23.333333333333332)', 'The night starts at 21, not at 0.¦Đêm bắt đầu từ 21, đừng tính từ 0.']],
    sai: [['Divide by the area, because it is not 1 yet.¦Bạn phải chia cho diện tích vì nó chưa bằng 1.', 'weighted / area', 'weighted'],
      ['Use the middle of the slice, not its left edge.¦Bạn dùng điểm giữa của lát, đừng dùng mép trái.', '(i + 0.5) * width', 'i * width'],
      ['Every time must be weighted by the density.¦Mỗi thời điểm phải được nhân với mật độ.', 'weighted += t * shape(t) * width', 'weighted += t * width'],
      ['Start counting at start.¦Bạn tính từ start.', 't = start + (i + 0.5) * width', 't = (i + 0.5) * width']],
    khac: `
w = (end - start) / n
middles = [start + w / 2 + w * i for i in range(n)]
heights = [shape(t) for t in middles]
total = sum(heights)
return float(total * w), sum(t * h for t, h in zip(middles, heights)) / total`,
    goiY: 'Collect two sums in the same loop: one of the heights, one of time times height.¦Bạn gom hai tổng trong cùng một vòng lặp: tổng chiều cao, và tổng thời gian nhân chiều cao.',
    gt: 'Dividing by the area turns any shape into a density. For the rising shape the late hours weigh more, so the expected time is about 4 and not the middle 3. The slices get thinner and the sum walks to the exact value.¦Chia cho diện tích thì hình nào cũng thành mật độ. Với hình tăng dần, giờ muộn nặng ký hơn nên kỳ vọng vào khoảng 4 chứ không phải điểm giữa là 3. Lát càng mỏng, tổng càng tiến về giá trị đúng.',
    mau: 'the expected loss a model tries to lower is such an integral. Nobody knows the true density, so the average over a batch of examples stands in for it.¦mất mát kỳ vọng mà mô hình cố hạ xuống là một tích phân như vậy. Không ai biết mật độ thật nên người ta dùng trung bình trên một lô ví dụ để thay.',
  }),
  viet({
    ten: 'Black box of a test train¦Hộp đen của đoàn tàu chạy thử',
    mo: `A test train runs along a closed track and its black box writes down the time and the speed. From these two lists the engineers want everything this chapter is about: the slope of the speed curve, which is the acceleration; the moment of the highest speed; and the area under the curve, which is the distance.
From the distance follows the average speed. It is not the plain average of the numbers, because the box writes at uneven times.¦Một đoàn tàu chạy thử trên đường ray khép kín, hộp đen ghi lại thời gian và tốc độ. Từ hai danh sách này, các kỹ sư muốn có đủ mọi thứ của chương: độ dốc của đường tốc độ, tức gia tốc; thời điểm tốc độ cao nhất; và diện tích dưới đường cong, tức quãng đường.
Có quãng đường thì suy ra tốc độ trung bình. Đừng lấy trung bình các con số, vì hộp đen ghi vào những lúc không đều nhau.`,
    spec: ['`times` (seconds, increasing) and `speeds` (metres per second) are lists of the same length, at least 2.¦`times` (giây, tăng dần) và `speeds` (mét mỗi giây) là hai danh sách dài bằng nhau, ít nhất 2 phần tử.',
      '`accelerations`: for every two neighbouring entries, the change of the speed divided by the change of the time, as a list of floats.¦`accelerations`: với mỗi hai lần ghi liền nhau, lấy thay đổi tốc độ chia cho thay đổi thời gian, thành danh sách số thực.',
      '`peak`: the time of the highest speed; the first one on a tie.¦`peak`: thời điểm có tốc độ cao nhất; bằng nhau thì lấy lần đầu.',
      '`distance` (float): the area by the trapezoid rule, for every gap the average of the two speeds times the seconds. `average` (float): distance divided by the total time from the first to the last entry. Return `(accelerations, peak, distance, average)`.¦`distance` (số thực): diện tích theo quy tắc hình thang, mỗi khoảng lấy trung bình hai tốc độ nhân số giây. `average` (số thực): quãng đường chia cho tổng thời gian từ lần ghi đầu tới lần ghi cuối. Bạn trả `(accelerations, peak, distance, average)`.'],
    ham: 'black_box(times, speeds)', dai: true,
    giai: `
accelerations, distance = [], 0.0
for i in range(1, len(times)):
    seconds = times[i] - times[i - 1]
    accelerations.append((speeds[i] - speeds[i - 1]) / seconds)
    distance += (speeds[i] + speeds[i - 1]) / 2 * seconds
peak = times[speeds.index(max(speeds))]
average = distance / (times[-1] - times[0])
return accelerations, peak, distance, average`,
    ca: [['[0, 10, 40, 50], [0, 20, 20, 0]', '([2.0, 0.0, -2.0], 10, 800.0, 16.0)', 'The plain average of the four speeds would be 10.¦Trung bình của bốn con số tốc độ sẽ ra 10.'], ['[5, 7], [4, 8]', '([2.0], 7, 12.0, 6.0)', 'The clock starts at 5.¦Đồng hồ bắt đầu từ 5.'], ['[0, 2, 3, 7], [6, 10, 30, 2]', '([2.0, 20.0, -7.0], 3, 100.0, 14.285714285714286)'], ['[0, 1, 2], [3, 3, 3]', '([0.0, 0.0], 0, 6.0, 3.0)']],
    sai: [['The average speed is distance per time, not the mean of the list.¦Tốc độ trung bình là quãng đường chia thời gian, đừng lấy trung bình danh sách.', 'distance / (times[-1] - times[0])', 'sum(speeds) / len(speeds)'],
      ['An acceleration needs the division by the seconds.¦Muốn ra gia tốc thì phải chia cho số giây.', '(speeds[i] - speeds[i - 1]) / seconds', 'float(speeds[i] - speeds[i - 1])'],
      ['peak is a time, not a speed.¦peak là một thời điểm, đừng trả tốc độ.', 'times[speeds.index(max(speeds))]', 'max(speeds)'],
      ['The clock may start later than 0.¦Đồng hồ có thể bắt đầu muộn hơn 0.', '(times[-1] - times[0])', 'times[-1]']],
    khac: `
gaps = [b - a for a, b in zip(times, times[1:])]
pairs = list(zip(speeds, speeds[1:]))
acc = [(q - p) / g for (p, q), g in zip(pairs, gaps)]
metres = sum((p + q) * g for (p, q), g in zip(pairs, gaps)) / 2
best = max(range(len(times)), key=lambda i: (speeds[i], -i))
return acc, times[best], metres, metres / sum(gaps)`,
    goiY: 'One loop over neighbouring entries gives both the slopes and the area.¦Một vòng lặp qua các lần ghi liền nhau cho bạn cả độ dốc lẫn diện tích.',
    gt: 'Slope and area are opposite directions of the same road: differences divided by time, or products with time added up. The first train runs 30 of its 50 seconds at full speed. The plain mean cannot see that, the area can.¦Độ dốc và diện tích là hai chiều của cùng một con đường: lấy hiệu chia thời gian, hoặc nhân với thời gian rồi cộng dồn. Đoàn tàu đầu chạy hết tốc độ 30 trên 50 giây. Trung bình cộng không thấy điều đó, còn diện tích thì thấy.',
    mau: 'features from sensors are made in this way: slopes show sudden events, areas show totals. Dividing by the real time keeps devices with different recording rates comparable.¦người ta làm đặc trưng từ cảm biến theo cách này: độ dốc cho thấy biến cố đột ngột, diện tích cho thấy tổng lượng. Chia cho thời gian thật thì so được các thiết bị ghi với nhịp khác nhau.',
  }));
