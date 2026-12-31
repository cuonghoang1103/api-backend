import { modun, doc, viet, dai } from './_tk.mjs';

export default modun('stats-ds-1-5-khao-sat',
doc('A quiet middle|Điểm giữa che hai ý kiến',
    'A library asks readers to rate lighting from 1 to 5. The central choice is 3. The two branches send every answer to the manager.|Thư viện mời độc giả chấm ánh sáng từ 1 đến 5, với 3 là mức giữa. Hai chi nhánh gửi đủ phiếu cho quản lý.',
    'a = [3, 3, 3, 3]\nb = [1, 1, 5, 5]',
    ['sum(a) == sum(b)','a.count(3)','b.count(3)'],['True','4','0'],
    [['Different distributions can have equal sums.|Hai phân bố khác nhau vẫn có thể cùng tổng.',0,'False'],['A mean need not appear in the answers.|Trung bình có thể vắng khỏi các câu trả lời.',2,'4']],
    'Separate the score from its frequency.|Bạn tách điểm số khỏi số lần xuất hiện.',
    'Both means are 3, yet nobody in B picked 3. The manager can look for uneven lighting in B. A single mean would hide that split.|Cả hai trung bình đều là 3 nhưng ở B chẳng ai chọn 3. Quản lý có thể kiểm tra xem ánh sáng ở B có chỗ quá tối hoặc quá sáng không. Chỉ nhìn trung bình sẽ bỏ qua sự phân cực này.'),
  viet('A skipped question|Câu hỏi được bỏ qua',
    'A canoe rental survey asks about the life jacket only if the customer wore one. The owner wants to distinguish a skipped question from silence after seeing it.|Phiếu thuê xuồng chỉ hỏi về áo phao nếu khách đã mặc. Chủ bến muốn tách trường hợp bỏ qua theo hướng dẫn khỏi trường hợp thấy câu hỏi mà không trả lời.',
    'Each tuple has (wore as bool, score as int 1 to 5 or None). Ignore scores for nonwearers. Return (eligible, unanswered among eligible, counts for scores 1 to 5) with two ints and a list of five ints. Empty gives zeros.|Mỗi bộ trong `forms` gồm cờ đã mặc áo kiểu bool và điểm nguyên từ 1 đến 5 hoặc None. Bỏ qua điểm của người chưa mặc. Trả tuple số người đủ điều kiện, số người trong nhóm đó bỏ trống và danh sách số phiếu ở từng mức từ 1 đến 5, tất cả là int. Rỗng cho các số đếm 0.',
    'tally(forms)', 'scores = [s for wore, s in forms if wore]\nreturn len(scores), scores.count(None), [scores.count(i) for i in range(1, 6)]',
    [['[(False, None), (True, None), (True, 3)]','(2, 1, [0, 0, 1, 0, 0])'],['[(True, 5), (True, 5)]','(2, 0, [0, 0, 0, 0, 2])'],['[]','(0, 0, [0, 0, 0, 0, 0])']],
    [['Including everyone adds ineligible blanks.|Tính mọi người sẽ thêm ô trống do bỏ qua đúng hướng dẫn.','if wore','if True'],['Filling blanks with 3 adds neutral votes.|Điền 3 vào ô trống sẽ thêm phiếu trung lập.','[s for wore','[s or 3 for wore']],
    'n = blank = 0\ncounts = [0] * 5\nfor wore, score in forms:\n    if wore:\n        n += 1\n        if score is None:\n            blank += 1\n        else:\n            counts[score - 1] += 1\nreturn n, blank, counts',
    'Apply the skip rule before counting blanks.|Bạn áp dụng quy tắc bỏ qua trước khi đếm ô trống.',
    'Only one of two eligible customers answered. The owner can report a 50% item response rate. She should check why the other wearer left the item blank.|Chỉ 1/2 khách đủ điều kiện trả lời. Chủ bến có thể báo tỷ lệ trả lời câu này là 50 %. Chị cần hỏi vì sao người còn lại bỏ trống.'),
  viet('A glowing question|Câu hỏi khen sẵn',
    'A gym asks “How good were our excellent towels and showers?” A pilot splits the question into two neutral items about the last visit. The manager wants separate results.|Phòng tập hỏi “Bạn thấy khăn và vòi tắm tuyệt vời của chúng tôi tốt đến đâu?” Khi thử phiếu, nhân viên tách thành hai câu trung tính về lần đến gần nhất. Quản lý muốn xem riêng từng kết quả.',
    'Each tuple is (towel, shower), with 1 for good, 0 for poor and None for no reply. Return a tuple of two float shares of good answers among replies to each item. Use None for an item with no replies, including empty input.|Mỗi bộ trong `forms` gồm đánh giá khăn rồi vòi tắm, với 1 là tốt, 0 là kém và None là chưa trả lời. Trả tuple hai tỷ lệ tốt kiểu float trên số người trả lời từng câu. Câu vắng trả lời nhận None, kể cả khi đầu vào rỗng.',
    'rates(forms)', 'def share(i):\n    replies = [f[i] for f in forms if f[i] is not None]\n    return sum(replies) / len(replies) if replies else None\nreturn share(0), share(1)',
    [['[(1, 0), (None, 1)]','(1.0, 0.5)'],['[(0, None)]','(0.0, None)'],['[]','(None, None)']],
    [['All forms include unanswered items.|Đếm mọi phiếu sẽ tính cả câu bỏ trống.','len(replies)','len(forms)'],['A truth test drops poor ratings.|Kiểm đúng sai sẽ bỏ đánh giá kém.','if f[i] is not None','if f[i]']],
    'out = []\nfor col in (0, 1):\n    values = [row[col] for row in forms]\n    n = values.count(0) + values.count(1)\n    out.append(values.count(1) / n if n else None)\nreturn tuple(out)',
    'Keep a denominator for each item.|Bạn giữ mẫu số riêng cho từng câu.',
    'One towel reply is positive, while only half the shower replies are. The manager can inspect showers first. The towel figure rests on a single answer.|Phiếu duy nhất về khăn đánh giá tốt, còn vòi tắm chỉ đạt 50 %. Quản lý có thể kiểm tra vòi tắm trước. Chị cần thêm phản hồi về khăn để có cơ sở quyết định.'),
  viet('The silent audience|Khán giả chưa trả lời',
    'A puppet theatre wants to know whether first-time visitors found the entrance. The ticket list includes everyone, but a survey reached only people who stayed for the show.|Nhà hát múa rối muốn biết khách lần đầu có tìm được lối vào không. Danh sách vé có đủ mọi người, còn phiếu khảo sát chỉ tới tay khách ở lại xem.',
    'The roster is a list of unique text IDs. Forms are (ID, answer) pairs, at most one per ID, with 1 for easy, 0 for hard and None for skipped. Ignore outside IDs. Return (missing IDs in roster order as a list, reply share, easy share among replies, lowest and highest possible easy shares for the roster). The four shares are floats. Use None when a denominator is zero.|`roster` là danh sách mã chuỗi duy nhất. `forms` gồm các cặp mã và câu trả lời, tối đa một phiếu mỗi mã, với 1 là dễ, 0 là khó và None là bỏ trống. Bỏ qua mã ngoài danh sách. Trả tuple gồm danh sách mã thiếu câu trả lời theo thứ tự gốc, tỷ lệ trả lời, tỷ lệ dễ trong số trả lời, cận dưới và cận trên có thể có của tỷ lệ dễ trên toàn danh sách. Bốn tỷ lệ là float, dùng None khi mẫu số bằng 0.',
    'entrance(roster, forms)', `answers = dict(forms)
missing = [k for k in roster if answers.get(k) is None]
n = len(roster)
if not n:
    return [], None, None, None, None
replied = n - len(missing)
yes = sum(answers.get(k) == 1 for k in roster)
return missing, replied / n, yes / replied if replied else None, yes / n, (yes + len(missing)) / n`,
    [["['B', 'A', 'C', 'D'], [('A', 1), ('C', 0), ('B', None), ('X', 1)]","(['B', 'D'], 0.5, 0.5, 0.25, 0.75)"],["['A'], []","(['A'], 0.0, None, 0.0, 1.0)"],['[], []','([], None, None, None, None)'],["['X'], [('X', 0)]","([], 1.0, 0.0, 0.0, 0.0)"]],
    [['Counting only absent forms loses skipped items.|Chỉ đếm phiếu vắng sẽ bỏ sót câu trống.','answers.get(k) is None','k not in answers'],['Using replies as the lower-bound denominator ignores silent visitors.|Chia cho số trả lời ở cận dưới sẽ bỏ qua người im lặng.','yes / n,','yes / (replied or 1),']],
    `valid = {k: x for k, x in forms if x is not None and k in roster}
missing = [k for k in roster if k not in valid]
if not roster:
    return missing, None, None, None, None
n = len(roster)
good = sum(valid.values())
return (missing, len(valid) / n, good / len(valid) if valid else None,
        good / n, 1 - (len(valid) - good) / n)`,
    'Try assigning all unknown answers first to hard and then to easy.|Bạn thử xếp toàn bộ câu chưa biết vào mức khó rồi chuyển hết sang mức dễ.',
    'One of four visitors said easy and two answers are missing. The theatre can only bound the full share between 25% and 75%. A follow-up with B and D could narrow the range.|Có 1/4 khách chọn dễ và 2 người chưa trả lời. Nhà hát chỉ có thể khoanh tỷ lệ toàn nhóm từ 25 % đến 75 %. Liên hệ lại B và D sẽ giúp thu hẹp khoảng này.', dai)
);
