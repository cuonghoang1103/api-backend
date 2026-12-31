import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-8-1-neu-da-hoc-ml-ch2',
  doc({
    ten: 'Umbrellas at the museum door¦Giá ô trước cửa bảo tàng',
    mo: 'A museum watched the weather forecast for 100 days. Rain was announced on 30 days, and on 24 of these it really rained. In total it rained on 40 days.\nThe same 24 days give three different percentages. It depends on what you divide by, so always ask: out of which days?¦Một bảo tàng theo dõi dự báo thời tiết trong 100 ngày. Dự báo nói mưa 30 ngày, và trong số đó có 24 ngày mưa thật. Tổng cộng có 40 ngày mưa.\nCùng 24 ngày ấy lại cho ba tỷ lệ khác nhau, tuỳ bạn chia cho số nào. Vì vậy lúc nào cũng nên hỏi: tính trên những ngày nào?',
    setup: 'days = 100\nannounced = 30\nrained = 40\nboth = 24',
    hoi: ['both / announced', 'both / rained', 'both / days'], dap: ['0.8', '0.6', '0.24'],
    sai: [['Only look at the 30 days with an announcement.¦Bạn chỉ xét 30 ngày có dự báo mưa.', 0, '0.24'], ['Only look at the 40 rainy days.¦Bạn chỉ xét 40 ngày mưa thật.', 1, '0.8'], ['Here all 100 days count.¦Ở đây tính trên cả 100 ngày.', 2, '0.6']],
    goiY: 'Say the question in words before you divide: "of the days with ..., how many ...?"¦Bạn đọc câu hỏi thành lời rồi mới chia: "trong những ngày có…, bao nhiêu ngày…?"',
    gt: 'If the forecast says rain, you should take an umbrella: 80 %. If it rains, the forecast had warned you in only 60 % of the cases. Both sentences are true and they answer different questions.¦Dự báo nói mưa thì bạn nên cầm ô: 80 %. Còn khi trời mưa thật, dự báo chỉ báo trước được 60 % số lần. Cả hai câu đều đúng và trả lời hai câu hỏi khác nhau.',
    mau: 'the first number is called precision, the second recall. A report that prints only "80 %" without saying which one is worthless.¦số đầu gọi là precision, số sau gọi là recall. Báo cáo chỉ ghi "80 %" mà không nói đó là số nào thì chẳng dùng được.',
  }),
  viet({
    ten: 'When the rescue dog barks¦Khi chó cứu hộ sủa',
    mo: 'A rescue dog searches the rubble. For every spot the team noted two things: did the dog bark, and was somebody really there? From this list you compute the three shares that people keep mixing up.¦Chó cứu hộ đánh hơi trong đống đổ nát. Ở mỗi vị trí, đội ghi hai điều: chó có sủa không, và có người ở đó thật không? Từ danh sách này, bạn tính ba tỷ lệ mà mọi người hay lẫn với nhau.',
    spec: ['`spots` is a list of pairs `(barked, person)`, both bools. It may be empty.¦`spots` là danh sách các cặp `(barked, person)`, cả hai là bool. Danh sách có thể rỗng.',
      '`trust`: of the spots where the dog barked, the share with a person. `found`: of the spots with a person, the share where the dog barked. `both`: of all spots, the share with a bark and a person.¦`trust`: trong những chỗ chó sủa, tỷ lệ có người. `found`: trong những chỗ có người, tỷ lệ chó đã sủa. `both`: trong mọi vị trí, tỷ lệ vừa có tiếng sủa vừa có người.',
      'Return `(trust, found, both)` as floats. A share out of 0 spots does not exist: use `None` for it.¦Bạn trả `(trust, found, both)`, kiểu số thực. Tỷ lệ tính trên 0 vị trí thì không tồn tại: ghi `None`.',
      'By hand: 4 spots, 2 with a bark, 1 of these with a person, and nobody anywhere else. trust = 1/2, found = 1/1, both = 1/4.¦Tính tay: 4 vị trí, 2 chỗ chó sủa, 1 trong 2 chỗ đó có người, các chỗ khác không có ai. trust = 1/2, found = 1/1, both = 1/4.'],
    ham: 'dog_report(spots)', de: true,
    giai: `
barks = sum(1 for b, p in spots if b)
people = sum(1 for b, p in spots if p)
both = sum(1 for b, p in spots if b and p)
def share(part, whole):
    return part / whole if whole else None
return share(both, barks), share(both, people), share(both, len(spots))`,
    ca: [['[(True, True), (True, False), (False, False), (False, False)]', '(0.5, 1.0, 0.25)'], ['[(True, True)] * 3 + [(True, False)] + [(False, True)] * 9 + [(False, False)] * 7', '(0.75, 0.25, 0.15)', 'The dog is right three times out of four, but it misses most of the people.¦Chó đúng ba trên bốn lần sủa, nhưng bỏ sót phần lớn số người.'],
      ['[(False, True), (False, False)]', '(None, 0.0, 0.0)', 'The dog never barked, so there is nothing to trust or distrust.¦Chó chưa sủa lần nào nên chưa có gì để tin hay không tin.'], ['[(True, False), (False, False)]', '(0.0, None, 0.0)'], ['[]', '(None, None, None)']],
    sai: [['trust looks only at barks, found only at people. Do not swap them.¦trust chỉ xét những lần sủa, found chỉ xét những chỗ có người. Bạn đừng đổi chỗ.', 'share(both, barks), share(both, people)', 'share(both, people), share(both, barks)'],
      ['0 out of 0 is not 0. It is unknown.¦0 trên 0 không phải là 0. Đó là chưa biết.', 'if whole else None', 'if whole else 0.0'],
      ['Count the spots where both are true.¦Bạn đếm những chỗ cả hai cùng đúng.', 'if b and p', 'if b or p']],
    khac: `
from collections import Counter
c = Counter(spots)
hit, false_alarm, missed = c[True, True], c[True, False], c[False, True]
out = []
for whole in (hit + false_alarm, hit + missed, sum(c.values())):
    out.append(None if whole == 0 else hit / whole)
return tuple(out)`,
    goiY: 'Count three numbers first: barks, people, both. Only then divide.¦Bạn đếm ba con số trước: số lần sủa, số chỗ có người, số chỗ có cả hai. Sau đó mới chia.',
    gt: 'In the second test trust is 0.75 while found is only 0.25. A dog that barks rarely can look excellent in one number and dangerous in the other.¦Ở ca thứ hai, trust là 0,75 còn found chỉ có 0,25. Con chó ít sủa có thể trông xuất sắc ở con số này và nguy hiểm ở con số kia.',
    mau: 'every binary classifier is judged with these shares. The bar "given" in P(person | bark) simply tells you which rows you are allowed to count.¦mọi bộ phân loại hai lớp đều được đánh giá bằng các tỷ lệ này. Dấu gạch đứng "biết rằng" trong P(có người | sủa) chỉ cho bạn biết được đếm những hàng nào.',
  }),
  viet({
    ten: 'Cabins on the night ferry¦Cabin trên chuyến phà đêm',
    mo: 'A ferry line keeps a log. Each line holds a booking number and an action: "book", "change", "pay" or "cancel". The manager asks: how likely is it that a booking is cancelled?\nA booking with many changes has many lines. If you divide by lines, busy bookings make the chance look small. The unit of the question is a booking, so every booking must count once.¦Một hãng phà ghi nhật ký. Mỗi dòng có mã đặt chỗ và một thao tác: "book", "change", "pay" hoặc "cancel". Quản lý hỏi: khả năng một lượt đặt chỗ bị huỷ là bao nhiêu?\nLượt đặt nào đổi nhiều lần thì có nhiều dòng. Nếu chia cho số dòng, những lượt lắm thao tác làm khả năng trông nhỏ đi. Đơn vị của câu hỏi là một lượt đặt, nên mỗi lượt chỉ được đếm một lần.',
    spec: ['`log` is a list of pairs `(booking, action)`; both are strings. It may be empty. One booking may contain "cancel" more than once.¦`log` là danh sách các cặp `(booking, action)`; cả hai là chuỗi. Danh sách có thể rỗng. Một lượt đặt có thể có "cancel" nhiều hơn một lần.',
      '`chance`: the number of different bookings with at least one "cancel", divided by the number of different bookings.¦`chance`: số lượt đặt khác nhau có ít nhất một "cancel", chia cho số lượt đặt khác nhau.',
      '`line_share`: the number of lines with "cancel" divided by the number of lines. This is the number that the old report showed by mistake.¦`line_share`: số dòng có "cancel" chia cho số dòng. Đây là con số mà báo cáo cũ ghi nhầm.',
      'Return `(chance, line_share)` as floats, or `(None, None)` for an empty log. By hand: A books, changes, pays; B books, cancels. chance = 1/2, line_share = 1/5.¦Bạn trả `(chance, line_share)`, kiểu số thực, hoặc `(None, None)` khi nhật ký rỗng. Tính tay: A đặt, đổi, trả tiền; B đặt, huỷ. chance = 1/2, line_share = 1/5.'],
    ham: 'cancel_chance(log)', de: true,
    giai: `
if not log:
    return None, None
bookings = {b for b, _ in log}
cancelled = {b for b, action in log if action == 'cancel'}
lines = sum(1 for _, action in log if action == 'cancel')
return len(cancelled) / len(bookings), lines / len(log)`,
    ca: [["[('A', 'book'), ('A', 'change'), ('A', 'pay'), ('B', 'book'), ('B', 'cancel')]", '(0.5, 0.2)'], ["[('A', 'book'), ('A', 'cancel'), ('A', 'book'), ('A', 'cancel')]", '(1.0, 0.5)', 'One booking, cancelled twice. It is still one cancelled booking.¦Một lượt đặt bị huỷ hai lần. Nó vẫn chỉ là một lượt bị huỷ.'],
      ["[('A', 'book'), ('B', 'book'), ('C', 'book'), ('D', 'book'), ('B', 'pay')]", '(0.0, 0.0)'], ["[('A', 'book')] + [('A', 'change')] * 6 + [('B', 'cancel')]", '(0.5, 0.125)'], ['[]', '(None, None)']],
    sai: [['Count every booking once, however often it was cancelled.¦Mỗi lượt đặt chỉ đếm một lần, dù bị huỷ mấy lần.', 'len(cancelled) / len(bookings)', 'lines / len(bookings)'],
      ['Divide by the number of different bookings.¦Bạn chia cho số lượt đặt khác nhau.', 'len(cancelled) / len(bookings)', 'len(cancelled) / len(log)'],
      ['line_share is about lines.¦line_share tính theo dòng.', 'lines / len(log)', 'len(cancelled) / len(log)']],
    khac: `
history = {}
for booking, action in log:
    history.setdefault(booking, []).append(action)
if not history:
    return (None, None)
hits = [('cancel' in actions) for actions in history.values()]
every = [a for actions in history.values() for a in actions]
return sum(hits) / len(hits), every.count('cancel') / len(every)`,
    goiY: 'A set keeps every booking number only once.¦Tập hợp (set) chỉ giữ mỗi mã đặt chỗ một lần.',
    gt: 'In the fourth test half of the bookings are cancelled, but only one line in eight says so. Both divisions are correct arithmetic; only one of them answers the question of the manager.¦Ở ca thứ tư, một nửa số lượt đặt bị huỷ, nhưng chỉ một trên tám dòng ghi điều đó. Cả hai phép chia đều đúng về số học, nhưng chỉ một phép trả lời câu hỏi của quản lý.',
    mau: 'before you train a model, decide what one row stands for. Mixing up customers, orders and clicks is a very common reason why a good looking score means nothing.¦trước khi huấn luyện, bạn phải chốt một hàng đại diện cho cái gì. Lẫn lộn khách hàng, đơn hàng và lượt bấm là lý do rất hay gặp khiến điểm đẹp mà vô nghĩa.',
  }));
