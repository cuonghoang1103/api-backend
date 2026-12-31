import { modun, doc, viet, de } from './_ml.mjs';

export default modun('ml-2-2-xac-suat-co-ban',
  doc('The alarm and the fire|Chuông reo và đám cháy',
    'A fire station reviews 1,000 nights of a smoke detector. The box says it catches 90 percent of fires. The crew asks a different question: when it rings, how often is there a fire?|Trạm cứu hoả xem lại 1.000 đêm của một máy dò khói. Vỏ hộp ghi máy bắt được 90 phần trăm đám cháy. Đội trực lại hỏi câu khác: khi chuông reo thì bao nhiêu lần có cháy thật?',
    `rang_and_fire = 18
rang_no_fire = 42
silent_and_fire = 2
nights = 1000`,
    ['rang_and_fire/(rang_and_fire + silent_and_fire)','rang_and_fire/(rang_and_fire + rang_no_fire)','(rang_and_fire + silent_and_fire)/nights'],['0.9','0.3','0.02'],
    [['When it rings, divide by all the rings.|Khi chuông reo, bạn chia cho mọi lần reo.',1,'0.9'],['The share of fire nights includes the missed fires.|Tỷ lệ đêm có cháy tính cả đám cháy bị bỏ sót.',2,'0.018']],
    'Ask which nights belong in the denominator.|Bạn tự hỏi những đêm nào nằm ở mẫu số.',
    'The detector finds 90 percent of fires, yet only 30 percent of rings are real. Both numbers are true and answer different questions. The crew should plan for false rings and test another building before trusting either number there.|Máy bắt được 90 phần trăm đám cháy, nhưng chỉ 30 phần trăm lần reo là thật. Cả hai con số đều đúng và trả lời hai câu hỏi khác nhau. Đội trực nên tính trước các lần reo nhầm và thử ở toà nhà khác rồi mới tin số nào ở đó.'),
  viet('The same test in another town|Cùng phép thử ở thị trấn khác',
    'A vet clinic checked a rapid test on local dogs. Other towns want to use it, but the illness is rarer there. The clinic wants to know how much a positive result would mean in each town.|Phòng khám thú y đã kiểm một bộ thử nhanh trên chó ở địa phương. Các thị trấn khác muốn dùng, nhưng bệnh ở đó hiếm hơn. Phòng khám muốn biết kết quả dương tính ở mỗi nơi đáng tin tới đâu.',
    `tp, fn, fp, tn are counts from the local check: sick with a positive result, sick with a negative result, healthy with a positive result, healthy with a negative result.
Let hit = tp/(tp + fn) and wrong = fp/(fp + tn). Assume both stay the same in every town. For a town where a share p of dogs is sick, the share of sick dogs among positive results is p*hit / (p*hit + (1 - p)*wrong).
bases is a list of p values. Return one float per town in the same order, or None for a town where that denominator is 0.
Return None instead of a list when the local check had no sick dogs or no healthy dogs.|tp, fn, fp, tn là số đếm từ đợt kiểm ở địa phương: chó bệnh có kết quả dương, chó bệnh có kết quả âm, chó khoẻ có kết quả dương, chó khoẻ có kết quả âm.
Đặt hit = tp/(tp + fn) và wrong = fp/(fp + tn). Coi như hai số này giữ nguyên ở mọi thị trấn. Ở nơi có tỷ lệ chó bệnh là p, tỷ lệ chó thật sự bệnh trong số kết quả dương bằng p*hit / (p*hit + (1 - p)*wrong).
bases là danh sách các giá trị p. Trả mỗi thị trấn một float theo đúng thứ tự, nơi nào mẫu số đó bằng 0 thì trả None ở vị trí ấy.
Nếu đợt kiểm địa phương không có chó bệnh hoặc không có chó khoẻ thì trả None thay cho cả danh sách.`,
    'other_towns(tp, fn, fp, tn, bases)', `if tp+fn == 0 or fp+tn == 0:
    return None
hit, wrong = tp/(tp+fn), fp/(fp+tn)
answers = []
for p in bases:
    positive = p*hit + (1-p)*wrong
    answers.append(p*hit/positive if positive else None)
return answers`,
    [['45, 5, 10, 90, [0.5,0.1,0.01]','[0.9, 0.5, 0.08333333333333333]'],['9, 1, 0, 20, [0.2,0]','[1.0, None]'],['8, 2, 5, 5, [0,1]','[0.0, 1.0]'],['3, 0, 1, 3, [0.25]','[0.5714285714285714]'],['0, 0, 2, 8, [0.1]','None'],['4, 1, 0, 0, [0.1]','None']],
    [['Use the sick share of the new town.|Bạn dùng tỷ lệ bệnh của thị trấn mới.','p*hit/positive if positive else None','tp/(tp+fp) if positive else None'],['Healthy dogs make up 1 - p of the town.|Chó khoẻ chiếm phần 1 - p.','(1-p)*wrong','wrong'],['wrong is counted among healthy dogs.|wrong tính trên số chó khoẻ.','fp/(fp+tn)','fp/(fp+tp)']],
    `sick, healthy = tp+fn, fp+tn
if not sick or not healthy:
    return None
def town(p):
    a = p*tp*healthy
    b = (1-p)*fp*sick
    return a/(a+b) if a+b else None
return [town(p) for p in bases]`,
    'Imagine 1,000 dogs in the new town and count them.|Bạn hình dung 1.000 con chó ở thị trấn mới rồi đếm.',
    'A positive result means 90 percent in a town where half the dogs are sick, and about 8 percent where one in a hundred is. The test did not change, the population did. Each town should confirm positives with a second test.|Kết quả dương đáng tin 90 phần trăm ở nơi có nửa số chó bị bệnh, và chỉ khoảng 8 phần trăm ở nơi một trăm con mới có một con bệnh. Bộ thử vẫn vậy, chỉ đàn chó khác đi. Mỗi thị trấn nên xác nhận kết quả dương bằng phép thử thứ hai.'),
  viet('Room for three inspections|Chỉ đủ chỗ cho vài lượt giám định',
    'An auction house scores paintings for the risk of being fake. Experts can inspect only a few each month. The threshold must be fixed on last month’s scores before this month’s paintings arrive.|Nhà đấu giá chấm điểm nguy cơ tranh giả. Mỗi tháng chuyên gia chỉ giám định được vài bức. Ngưỡng phải chốt theo điểm tháng trước, trước khi tranh tháng này tới.',
    `old and new are lists of scores. A painting is inspected when its score >= threshold. capacity is an int, 0 or more.
Candidates for the threshold are the distinct scores in old. Choose the lowest candidate that inspects at most capacity paintings in old.
Return (threshold, inspected in old, inspected in new), where the last two are ints. When no candidate fits, return (None, 0, 0).|old và new là danh sách điểm. Một bức được giám định khi điểm >= ngưỡng. capacity là số nguyên, bằng 0 hoặc lớn hơn.
Các ngưỡng để thử là những điểm khác nhau có trong old. Chọn ngưỡng thấp nhất mà số bức phải giám định trong old không vượt capacity.
Trả tuple (ngưỡng, số bức giám định trong old, số bức giám định trong new), hai số sau kiểu int. Không ngưỡng nào vừa sức thì trả (None, 0, 0).`,
    'fix_threshold(old, new, capacity)', `fits = [t for t in set(old) if sum(s >= t for s in old) <= capacity]
if not fits:
    return None, 0, 0
t = min(fits)
return t, sum(s >= t for s in old), sum(s >= t for s in new)`,
    [['[0.9,0.4,0.7,0.7,0.2], [0.8,0.7,0.95,0.71,0.1], 3','(0.7, 3, 4)'],['[0.9,0.4,0.7,0.7,0.2], [0.8,0.9], 2','(0.9, 1, 1)'],['[0.6,0.6,0.6], [0.9], 2','(None, 0, 0)'],['[0.5,0.3], [0.2,0.3], 9','(0.3, 2, 1)'],['[0.5], [0.5], 0','(None, 0, 0)'],['[], [0.4], 3','(None, 0, 0)']],
    [['Do not choose the threshold on this month’s scores.|Bạn không chọn ngưỡng bằng điểm tháng này.','for t in set(old) if sum(s >= t for s in old)','for t in set(old) if sum(s >= t for s in new)'],['A score equal to the threshold is inspected.|Điểm bằng ngưỡng vẫn được giám định.','for s in old), sum(s >= t for s in new)','for s in old), sum(s > t for s in new)'],['Use the lowest threshold that fits.|Bạn lấy ngưỡng thấp nhất còn vừa sức.','t = min(fits)','t = max(fits)']],
    `chosen = None
for t in sorted(set(old), reverse=True):
    load = len([s for s in old if s >= t])
    if load > capacity:
        break
    chosen = (t, load)
if chosen is None:
    return (None, 0, 0)
return (*chosen, len([s for s in new if s >= chosen[0]]))`,
    'Start from the highest score and lower the threshold.|Bạn bắt đầu từ điểm cao nhất rồi hạ dần ngưỡng.',
    'The threshold used three places last month and asks for four this month. A threshold fixed on old data never guarantees the new workload. The house needs a rule for the extra painting, and labels to learn how many flagged paintings are truly fake.|Ngưỡng này dùng 3 suất tháng trước nhưng tháng này đòi 4 suất. Ngưỡng chốt trên dữ liệu cũ không bảo đảm khối lượng việc mới. Nhà đấu giá cần cách xử lý bức dư ra, và cần nhãn thật để biết trong số tranh bị nghi có bao nhiêu bức giả.')
);
