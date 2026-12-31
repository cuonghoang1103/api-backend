import { modun, doc, viet } from './_tk.mjs';

export default modun('stats-ds-9-5-dowhy',
  doc('A test with a fake label|Thử bằng nhãn giả',
    'A library studies whether a staff suggestion changes reading time. The browser lacks DoWhy, so the analyst checks two refutations in Python. A placebo replaces the suggestion with a shuffled label. A random common cause adds an unrelated column to the adjustment.|Thư viện xét ảnh hưởng của lời gợi ý từ thủ thư lên thời gian đọc. Trình duyệt thiếu DoWhy nên người phân tích kiểm hai phép bác bỏ bằng Python. Phép giả dược thay lời gợi ý bằng nhãn đã xáo, còn phép thêm nguyên nhân chung ngẫu nhiên đưa một cột độc lập vào tập điều chỉnh.',
    `effect = 6.0
placebo = 0.4
extra = 5.8
tolerance = 0.5`,
    ['abs(placebo) < tolerance', 'abs(extra-effect) < tolerance', 'abs(placebo-effect) < tolerance'],
    ['True','True','False'],
    [['The placebo should be close to zero.|Hiệu ứng giả dược cần gần 0.',0,'False'],['The extra cause should leave the estimate close to its original value.|Thêm nguyên nhân giả thì ước lượng cần gần giá trị ban đầu.',1,'False']],
    'Use a different reference for each check.|Bạn chọn mốc đối chiếu riêng cho từng phép kiểm.',
    'The placebo gives 0.4 minutes and the extra cause shifts the estimate by 0.2 minutes. The analyst can report that both checks pass this rule. The library still needs a credible account of who gets suggestions.|Giả dược cho 0,4 phút, còn nguyên nhân giả làm ước lượng dịch 0,2 phút. Người phân tích có thể báo cả hai phép kiểm đều đạt theo quy tắc này. Thư viện vẫn cần giải thích thuyết phục cách chọn độc giả nhận gợi ý.'),
  viet('Adjust for the workload|Điều chỉnh theo khối lượng việc',
    'A repair desk offers a checklist more often on busy days. Workload also affects repair time. Without DoWhy, the analyst uses the back-door formula assuming workload is the only common cause and all groups are comparable within each band.|Quầy sửa đồ hay phát bảng kiểm vào ngày đông khách. Khối lượng việc cũng ảnh hưởng thời gian sửa. Máy chấm thiếu DoWhy nên người phân tích dùng công thức cửa sau, giả định khối lượng việc là nguyên nhân chung duy nhất và hai nhóm so được trong từng mức tải.',
    'Bands lists (users n, user mean a, others m, other mean b) per workload band. Counts are nonnegative integers and means are minutes. Return None if empty or any band lacks either group. Otherwise return the float population average effect in minutes, sum of (n+m)·(a−b) divided by total people.|bands liệt kê số người dùng n, trung bình nhóm dùng a, số người còn lại m và trung bình nhóm còn lại b theo từng mức tải. Số đếm nguyên không âm, trung bình tính bằng phút. Trả None nếu rỗng hoặc có mức thiếu một nhóm. Nếu đủ, trả hiệu ứng trung bình toàn bộ theo phút kiểu float, bằng tổng (n+m)·(a−b) chia cho tổng số người.',
    'adjust(bands)', `if not bands or any(not n or not m for n,a,m,b in bands):
    return None
total = sum(n+m for n,a,m,b in bands)
return sum((n+m)*(a-b) for n,a,m,b in bands)/total`,
    [['[(1,5,3,7),(5,11,1,15)]','-3.2'],['[(3,5,1,8)]','-3.0'],['[(0,0,3,7)]','None'],['[]','None']],
    [['Weight each band by its full population.|Bạn gán trọng lượng theo toàn bộ số người trong từng mức.','(n+m)*(a-b)','n*(a-b)'],['Both choices must appear in every band.|Mỗi mức cần đủ hai lựa chọn.','not n or not m','not n and not m']],
    `from statistics import fmean
if not bands or min(min(r[0],r[2]) for r in bands)==0:
    return None
weights = [r[0]+r[2] for r in bands]
return fmean([r[1] for r in bands],weights)-fmean([r[3] for r in bands],weights)`,
    'The target population includes people from both groups.|Tổng thể mục tiêu gồm người ở cả hai nhóm.',
    'The two bands contribute 4 and 6 people with savings of 2 and 4 minutes. The manager can plan around a 3.2-minute saving if the assumptions hold. A hidden difference in repair difficulty could change the estimate.|Hai mức tải có 4 và 6 người, tiết kiệm lần lượt 2 và 4 phút. Quản lý có thể dự tính tiết kiệm 3,2 phút nếu các giả định đúng. Khác biệt chưa đo về độ khó sửa chữa có thể làm đổi ước lượng.'),
  viet('How much bias changes the plan?|Thiên lệch bao nhiêu thì đổi kế hoạch?',
    'A laundry wants to buy a new dryer if it saves enough minutes. The browser lacks DoWhy, so the analyst checks a range of possible biases in an adjusted estimate and compares a placebo result with zero.|Tiệm giặt muốn mua máy sấy mới nếu tiết kiệm đủ thời gian. Trình duyệt thiếu DoWhy nên người phân tích thử một dải thiên lệch có thể có trong ước lượng đã điều chỉnh và đối chiếu kết quả giả dược với 0.',
    'Estimate is the adjusted saving in minutes. Biases lists possible signed overstatements in minutes. True saving under each scenario is estimate minus bias. Return (lowest, highest, approve) with float bounds and a bool. Approve only if the lowest saving exceeds 3 minutes and the absolute placebo saving is below 0.5 minutes. Empty biases gives None.|estimate là số phút tiết kiệm đã điều chỉnh. biases liệt kê các mức ước lượng quá cao có dấu, tính bằng phút. Mức tiết kiệm theo từng kịch bản bằng estimate trừ thiên lệch. Trả tuple cận thấp nhất, cao nhất kiểu float và cờ duyệt bool. Chỉ duyệt nếu mức thấp nhất vượt 3 phút và trị tuyệt đối mức tiết kiệm giả dược placebo dưới 0,5 phút. biases rỗng trả None.',
    'sensitivity(estimate, biases, placebo)', `if not biases:
    return None
values = [float(estimate-b) for b in biases]
lo,hi = min(values),max(values)
return lo,hi,lo>3 and abs(placebo)<0.5`,
    [['5, [-1, 1, 3], 0.2','(2.0, 6.0, False)'],['5, [0, 1], -0.8','(4.0, 5.0, False)'],['6, [1, 2], 0.1','(4.0, 5.0, True)'],['5, [], 0.1','None']],
    [['Check the worst case before buying.|Bạn xét trường hợp xấu nhất trước khi mua.','lo>3','hi>3'],['A negative placebo can also be large.|Giả dược âm cũng có thể lệch nhiều.','abs(placebo)','placebo']],
    `if len(biases)==0:
    return None
floor = float(estimate-max(biases))
ceiling = float(estimate-min(biases))
return floor,ceiling,not (floor<=3 or placebo<=-0.5 or placebo>=0.5)`,
    'The largest overstatement produces the smallest saving.|Mức ước lượng quá cao lớn nhất cho mức tiết kiệm nhỏ nhất.',
    'A bias of 3 minutes leaves only 2 minutes of savings. The owner should hold off under this rule even with a small placebo result. The next question is whether that bias is plausible for the loads being dried.|Nếu báo cao hơn thực tế 3 phút thì thời gian tiết kiệm chỉ còn 2 phút. Theo quy tắc này, chủ tiệm nên hoãn mua dù kết quả giả dược nhỏ. Câu hỏi tiếp theo là mức thiên lệch ấy có hợp lý với các mẻ sấy thực tế hay không.'),
  viet('A trial of priority lanes|Thử làn ưu tiên',
    'A warehouse opens a priority lane for some orders. The lead wants a causal report on packing minutes. Without DoWhy, you will identify common causes in a small DAG, adjust for them and repeat the estimate with a preassigned placebo flag.|Kho hàng mở làn ưu tiên cho một số đơn. Trưởng kho cần báo cáo nhân quả về số phút đóng gói. Máy chấm thiếu DoWhy nên bạn tìm nguyên nhân chung trong đồ thị nhỏ, điều chỉnh theo chúng rồi lặp phép tính với cờ giả dược đã chia sẵn.',
    'Graph maps string nodes to lists of direct children. Every parent of lane also points to time. These common parents are the only back-door causes, all observed. Other nodes can be mediators or colliders. Rows lists dicts with integer background values, flags lane and fake (0/1), and numeric time in minutes. Group by the sorted common parent names. Within each group compute mean time with flag 1 minus mean time with flag 0, then average these differences weighted by group size. Do this separately for lane and fake. Return None for empty rows or if any group lacks either value for either flag. Otherwise return (sorted list of common parents, raw lane gap, adjusted lane gap, adjusted fake gap, pass). Gaps are floats. Raw compares the two lane groups without adjustment. Pass is True if the adjusted lane gap is below −1 minute and the absolute adjusted fake gap is below 0.5 minutes.|graph ánh xạ tên biến kiểu str sang danh sách con trực tiếp. Mọi cha của lane đều trỏ tới time. Các cha chung này là toàn bộ nguyên nhân gây nhiễu qua cửa sau và đều đã đo. Các biến khác có thể là trung gian hoặc biến va chạm. rows gồm các dict chứa giá trị nền kiểu int, cờ lane và fake nhận 0 hoặc 1, cùng time tính bằng phút. Gom nhóm theo các tên cha chung đã xếp tăng dần. Trong từng nhóm lấy thời gian trung bình khi cờ bằng 1 trừ khi bằng 0, rồi tính trung bình các hiệu theo trọng lượng là cỡ nhóm. Làm riêng cho lane và fake. Trả None nếu rows rỗng hoặc có nhóm thiếu một giá trị của một trong hai cờ. Nếu đủ, trả tuple danh sách cha chung đã xếp, hiệu thô của lane, hiệu đã điều chỉnh của lane, hiệu đã điều chỉnh của fake và cờ đạt. Các hiệu kiểu float. Hiệu thô so hai nhóm lane trước điều chỉnh. Cờ True nếu hiệu lane đã điều chỉnh dưới −1 phút và trị tuyệt đối hiệu fake đã điều chỉnh dưới 0,5 phút.',
    'lanes(graph, rows)', `from statistics import fmean
if not rows:
    return None
keys = sorted(k for k,children in graph.items() if 'lane' in children and 'time' in children)
groups = {}
for row in rows:
    key = tuple(row[k] for k in keys)
    groups.setdefault(key,[]).append(row)
def gap(data,flag):
    return fmean(r['time'] for r in data if r[flag])-fmean(r['time'] for r in data if not r[flag])
def adjusted(flag):
    return sum(len(g)*gap(g,flag) for g in groups.values())/len(rows)
if any(len({r[flag] for r in g})<2 for g in groups.values() for flag in ('lane','fake')):
    return None
raw = gap(rows,'lane')
effect = adjusted('lane')
fake = adjusted('fake')
return keys,raw,effect,fake,effect < -1 and abs(fake) < 0.5`,
    [["{'size':['lane','time'],'lane':['scan'],'scan':['time']}, [dict(size=s,lane=a,fake=f,time=t) for s,a,f,t in [(1,0,0,6),(1,0,1,6),(1,1,0,4),(1,1,1,4),(2,0,0,12),(2,0,1,12),(2,1,0,8),(2,1,1,8),(2,1,0,8),(2,1,1,8)]]","(['size'], -2.333333333333333, -3.2, 0.0, True)"],
     ["{}, [dict(lane=1,fake=0,time=4),dict(lane=0,fake=1,time=8)]","([], -4.0, -4.0, 4.0, False)"],
     ["{'size':['lane','time'],'shift':['lane','time'],'scan':['time']}, [dict(size=s,shift=1,lane=a,fake=f,time=t) for s,a,f,t in [(1,0,1,10),(1,1,0,8),(2,0,0,6),(2,1,1,4)]]","(['shift', 'size'], -2.0, -2.0, 0.0, True)"],
     ["{'shift':['lane','time']}, [dict(shift=1,lane=1,fake=0,time=3),dict(shift=2,lane=0,fake=1,time=6)]","None"],
     ["{}, []","None"]],
    [['Adjust for all common parents.|Bạn điều chỉnh theo đủ các cha chung.','if \'lane\' in children and \'time\' in children','if "lane" in children and "time" in children and k == "shift"'],['The placebo must be checked against zero.|Bạn cần đối chiếu giả dược với 0.',' and abs(fake) < 0.5','']],
    `if not rows:
    return None
parents = sorted(set(k for k in graph if 'lane' in graph[k]) & set(k for k in graph if 'time' in graph[k]))
cells = {tuple(r[p] for p in parents) for r in rows}
def compare(data,flag):
    a = [r['time'] for r in data if r[flag]==1]
    b = [r['time'] for r in data if r[flag]==0]
    return sum(a)/len(a)-sum(b)/len(b)
totals = [0,0]
for cell in cells:
    block = [r for r in rows if all(r[p]==v for p,v in zip(parents,cell))]
    for i,flag in enumerate(('lane','fake')):
        if len({r[flag] for r in block})!=2:
            return None
        totals[i] += compare(block,flag)*len(block)
delta,test = [v/len(rows) for v in totals]
return parents,compare(rows,'lane'),delta,test,delta < -1 and -0.5 < test < 0.5`,
    'Compare orders of the same size first, then use their population shares.|Bạn so đơn cùng kích cỡ trước rồi dùng tỷ trọng từng nhóm trong tổng thể.',
    'The two size groups give gaps of −2 and −4 minutes, weighted by 4 and 6 orders. The lead can report a 3.2-minute reduction if the graph is right and comparable orders have no hidden differences. The zero placebo gap passes the check but leaves those assumptions open.|Hai nhóm kích cỡ cho hiệu −2 và −4 phút với trọng lượng 4 và 6 đơn. Trưởng kho có thể báo mức giảm 3,2 phút nếu đồ thị đúng và các đơn cùng nhóm không có khác biệt ẩn gây nhiễu. Hiệu giả dược bằng 0 đạt phép kiểm, còn các giả định ấy vẫn cần xem xét.',
    {long:true})
);
