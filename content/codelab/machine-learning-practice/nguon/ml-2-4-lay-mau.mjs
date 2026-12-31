import { modun, doc, viet, pd } from './_ml.mjs';

export default modun('ml-2-4-lay-mau',
  doc('Ten times more of the same|Gấp mười lần vẫn lệch như cũ',
    'A company forecasts power from wind towers. One tower in five stands on a mountain, but the data team collected records almost only from the coast. Someone suggests collecting ten times more in the same way.|Công ty dự báo điện từ các tháp gió. Cứ 5 tháp thì có 1 tháp trên núi, nhưng đội dữ liệu gần như chỉ lấy số ở ven biển. Có người đề nghị lấy thêm gấp 10 lần theo đúng cách cũ.',
    `towers = {'coast': 80, 'mountain': 20}
records = {'coast': 98, 'mountain': 2}
bigger = {place: n*10 for place, n in records.items()}
def share(table, place):
    return table[place]/sum(table.values())`,
    ["share(towers, 'mountain')","share(records, 'mountain')","share(bigger, 'mountain') == share(records, 'mountain')"],['0.2','0.02','True'],
    [['Only 2 of 100 records come from the mountain.|Chỉ 2 trong 100 bản ghi đến từ vùng núi.',1,'0.2'],['Both counts grew by the same factor.|Cả hai số đếm cùng tăng một hệ số.',2,'False']],
    'Divide each place by the total of its own table.|Bạn chia mỗi nơi cho tổng của chính bảng đó.',
    'A bigger sample from the same places keeps the same gap: 2 percent instead of 20. A high score on these records says little about mountain towers. The company should record more mountain days and report that group separately.|Lấy thêm ở đúng những nơi cũ thì khoảng lệch vẫn y như vậy: 2 phần trăm thay vì 20. Điểm cao trên các bản ghi này nói rất ít về tháp trên núi. Công ty nên ghi thêm ngày ở vùng núi và báo điểm riêng cho nhóm đó.'),
  viet('The gym’s loudest members|Những hội viên đi tập nhiều nhất',
    'A gym trains a model on one row per visit. A few members come every day, so their habits fill the table. The coach wants to see the difference between counting visits and counting people.|Phòng gym dạy mô hình trên bảng mỗi lượt tập một dòng. Vài hội viên ngày nào cũng đến nên thói quen của họ lấp đầy bảng. Huấn luyện viên muốn thấy khác biệt giữa đếm lượt và đếm người.',
    `visits is a list of (person, kind). Each person always has the same kind.
Return (people, share by visits, share by people). people is the number of different persons. Each share is a dict from every kind in visits to a float: the fraction of visits with that kind, and the fraction of different persons with that kind.
Empty visits give (0, {}, {}).|visits là danh sách cặp (người, loại). Mỗi người luôn thuộc đúng 1 loại.
Trả tuple (số người, tỷ lệ theo lượt, tỷ lệ theo người). Số người đếm những người khác nhau. Mỗi tỷ lệ là dict từ từng loại có trong visits sang một float: phần lượt tập thuộc loại đó, và phần người thuộc loại đó.
visits rỗng trả (0, {}, {}).`,
    'gym_mix(visits)', `import pandas as pd
df = pd.DataFrame(visits, columns=['person', 'kind'])
people = df.drop_duplicates('person')
def mix(part):
    return part['kind'].value_counts(normalize=True).to_dict()
return len(people), mix(df), mix(people)`,
    [["[('An','lifter'),('An','lifter'),('An','lifter'),('Bo','runner'),('Chi','runner'),('An','lifter')]","(3, {'lifter': 0.6666666666666666, 'runner': 0.3333333333333333}, {'runner': 0.6666666666666666, 'lifter': 0.3333333333333333})"],["[('x','a'),('y','b'),('y','b'),('z','c')]","(3, {'b': 0.5, 'a': 0.25, 'c': 0.25}, {'a': 0.3333333333333333, 'b': 0.3333333333333333, 'c': 0.3333333333333333})"],["[(7,'a'),(7,'a')]","(1, {'a': 1.0}, {'a': 1.0})"],['[]','(0, {}, {})']],
    [['Count each person once.|Mỗi người chỉ được đếm một lần.',"df.drop_duplicates('person')",'df'],['Two people of the same kind are still two people.|Hai người cùng loại vẫn là 2 người.',"df.drop_duplicates('person')","df.drop_duplicates('kind')"]],
    `kinds = dict(visits)
def mix(labels):
    return {k: labels.count(k)/len(labels) for k in set(labels)}
return len(kinds), mix([kind for _, kind in visits]), mix(list(kinds.values()))`,
    'Build a second table with one row per person.|Bạn dựng bảng thứ hai mỗi người một dòng.',
    'Lifters make two thirds of the visits but only one third of the people. A score per row would mostly describe one person. Split train and test by person, and report how the model does for people it has never seen.|Người tập tạ chiếm hai phần ba số lượt nhưng chỉ một phần ba số người. Chấm theo từng dòng thì điểm chủ yếu nói về 1 người. Bạn nên chia tập học và tập kiểm theo người, rồi báo kết quả trên những người mô hình chưa từng gặp.',pd),
  viet('New guests at the hostel|Khách lạ ở nhà trọ',
    'A hostel’s booking model was trained last winter. This summer the guests come from other places. The owner wants a short list of languages whose share has moved too far.|Mô hình đặt phòng của nhà trọ học từ mùa đông trước. Mùa hè này khách tới từ nhiều nơi khác. Chủ nhà muốn danh sách ngắn các ngôn ngữ có tỷ lệ đổi quá nhiều.',
    `train and live are nonempty lists of language names, one per booking. limit is a number of percentage points.
For each language in either list, change = round(100*share in live - 100*share in train, 1), where a language missing from a list has share 0.
Return a list of (language, change) for every language whose absolute change is greater than limit. Sort by absolute change from largest to smallest, then by language name.|train và live là danh sách không rỗng ghi tên ngôn ngữ, mỗi lượt đặt một tên. limit tính bằng điểm phần trăm.
Với mỗi ngôn ngữ có ở ít nhất 1 danh sách, change = round(100*tỷ lệ trong live - 100*tỷ lệ trong train, 1). Ngôn ngữ vắng mặt ở danh sách nào thì tỷ lệ ở đó là 0.
Trả danh sách cặp (ngôn ngữ, change) cho mọi ngôn ngữ có trị tuyệt đối của change lớn hơn limit. Xếp theo trị tuyệt đối từ lớn đến nhỏ, bằng nhau thì theo tên ngôn ngữ.`,
    'moved(train, live, limit)', `import pandas as pd
old = pd.Series(train).value_counts(normalize=True)
now = pd.Series(live).value_counts(normalize=True)
change = (100*now).sub(100*old, fill_value=0).round(1)
kept = [(name, float(c)) for name, c in change.items() if abs(c) > limit]
return sorted(kept, key=lambda p: (-abs(p[1]), p[0]))`,
    [["['vi']*6+['en']*3+['th'], ['vi']*4+['en']*3+['ko']*3, 10","[('ko', 30.0), ('vi', -20.0)]"],["['vi','en'], ['vi','en'], 0",'[]'],["['a']*5+['z']*5, ['a']*4+['z']*2+['k']*4, 5","[('k', 40.0), ('z', -30.0), ('a', -10.0)]"],["['a']*3+['b'], ['b'], 5","[('a', -75.0), ('b', 75.0)]"],["['x','y','z'], ['x','x','z'], 20","[('x', 33.3), ('y', -33.3)]"],["['m']*7+['n'], ['m']*6+['n']*2, 12.5",'[]'],["['m']*7+['n'], ['m']*6+['n']*2, 12.4","[('m', -12.5), ('n', 12.5)]"]],
    [['A language missing from train still counts.|Ngôn ngữ chưa có trong train vẫn phải tính.','.sub(100*old, fill_value=0).round(1)','.sub(100*old).dropna().round(1)'],['A drop matters as much as a rise.|Giảm cũng quan trọng như tăng.','if abs(c) > limit','if c > limit'],['Put the largest move first.|Bạn đặt thay đổi lớn nhất lên đầu.','(-abs(p[1]), p[0])','(p[0], p[1])']],
    `names = set(train) | set(live)
rows = []
for name in names:
    change = round(100*live.count(name)/len(live) - 100*train.count(name)/len(train), 1)
    if change > limit or change < -limit:
        rows.append((name, float(change)))
rows.sort(key=lambda r: r[0])
rows.sort(key=lambda r: abs(r[1]), reverse=True)
return rows`,
    'Compare shares, not raw counts, because the lists have different lengths.|Bạn so tỷ lệ chứ không so số đếm, vì hai danh sách dài khác nhau.',
    'Korean appears for the first time and takes 30 points of the bookings. An old test score says nothing about these guests. The hostel should score the model on recent bookings and wait for enough of them before retraining.|Tiếng Hàn xuất hiện lần đầu và chiếm 30 điểm phần trăm số lượt đặt. Điểm kiểm cũ không nói gì về nhóm khách này. Nhà trọ nên chấm mô hình trên các lượt gần đây và đợi đủ số lượt rồi mới dạy lại.',pd),
  viet('Tents for the festival season|Lều cho mùa lễ hội',
    'A tent rental company tested its damage model on a mix of town and beach events. Next month has a very different mix. The manager wants to know how many inspections to plan and how many damaged tents they should find.|Công ty cho thuê lều đã thử mô hình đoán lều hỏng trên các sự kiện ở phố và ở biển. Tháng tới cơ cấu sự kiện rất khác. Quản lý muốn biết cần chuẩn bị bao nhiêu lượt kiểm và sẽ tìm được bao nhiêu lều hỏng.',
    `valid is a list of (place, score, damaged), damaged is 0 or 1. live is a dict from place to the number of rentals next month. A tent is inspected when score >= threshold.
For each place with rows in valid, compute two shares of its rows: inspected, and inspected with damaged = 1. Assume both shares stay the same next month. A place in live without any row in valid is unknown and takes part in no other number.
planned is the sum over known live places of (live number * inspected share). found is the sum of (live number * inspected and damaged share). precision is found/planned, or None when planned is 0.
naive is the total live number of known places times the inspected share over all rows of valid, as if places did not matter. naive is 0.0 when there is no known place.
Return (planned, found, precision, naive, unknown places in alphabetical order). The first, second and fourth are floats.|valid là danh sách bộ ba (nơi, điểm, hỏng), hỏng là 0 hoặc 1. live là dict từ nơi sang số lượt thuê tháng tới. Lều được kiểm khi điểm >= threshold.
Với mỗi nơi có dòng trong valid, tính 2 tỷ lệ trên số dòng của nơi đó: tỷ lệ được kiểm, và tỷ lệ vừa được kiểm vừa có hỏng = 1. Coi như hai tỷ lệ này giữ nguyên trong tháng tới. Nơi có trong live mà chưa có dòng nào trong valid là nơi chưa biết và không tham gia vào con số nào khác.
planned là tổng của (số lượt trong live * tỷ lệ được kiểm) trên các nơi đã biết của live. found là tổng của (số lượt trong live * tỷ lệ vừa kiểm vừa hỏng). precision là found/planned, planned bằng 0 thì là None.
naive bằng tổng số lượt trong live của các nơi đã biết nhân tỷ lệ được kiểm trên toàn bộ valid, như thể nơi nào cũng như nhau. Chưa có nơi nào đã biết thì naive là 0.0.
Trả tuple (planned, found, precision, naive, danh sách nơi chưa biết theo bảng chữ cái). Số thứ nhất, thứ hai và thứ tư là float.`,
    'plan_tents(valid, live, threshold)', `import pandas as pd
df = pd.DataFrame(valid, columns=['place', 'score', 'damaged'])
df['seen'] = (df['score'] >= threshold).astype(int)
df['hit'] = df['seen']*df['damaged']
shares = df.groupby('place')[['seen', 'hit']].mean()
known = [p for p in live if p in shares.index]
planned = float(sum(live[p]*shares.loc[p, 'seen'] for p in known))
found = float(sum(live[p]*shares.loc[p, 'hit'] for p in known))
naive = float(sum(live[p] for p in known)*df['seen'].mean()) if known else 0.0
unknown = sorted(p for p in live if p not in shares.index)
return planned, found, found/planned if planned else None, naive, unknown`,
    [["[('town',0.9,1),('town',0.2,0),('town',0.1,0),('town',0.3,0),('beach',0.8,1),('beach',0.7,0)], {'town':20,'beach':100,'lake':5}, 0.5","(105.0, 55.0, 0.5238095238095238, 60.0, ['lake'])"],["[('a',0.5,1),('a',0.4,1),('b',0.6,0),('b',0.1,0)], {'a':10,'b':30}, 0.5","(20.0, 5.0, 0.25, 20.0, [])"],["[('a',0.2,1),('b',0.9,1)], {'a':8}, 0.5","(0.0, 0.0, None, 4.0, [])"],["[('a',0.9,1)], {'z':3,'c':4}, 0.5","(0.0, 0.0, None, 0.0, ['c', 'z'])"],["[('a',0.9,1),('a',0.9,1),('a',0.1,0),('a',0.8,0),('c',0.9,0)], {'a':40}, 0.8","(30.0, 20.0, 0.6666666666666666, 32.0, [])"]],
    [['Weigh each place by next month’s rentals.|Bạn nhân mỗi nơi với số lượt thuê tháng tới.',"sum(live[p]*shares.loc[p, 'seen'] for p in known)","sum(live[p] for p in known)*df['seen'].mean()"],['A score equal to the threshold is inspected.|Điểm bằng threshold vẫn được kiểm.',">= threshold","> threshold"],['found counts damaged tents that were inspected.|found chỉ đếm lều hỏng đã được kiểm.',"df['seen']*df['damaged']","df['damaged']"]],
    `cells = {}
for place, score, damaged in valid:
    c = cells.setdefault(place, [0, 0, 0])
    flag = int(score >= threshold)
    c[0] += 1
    c[1] += flag
    c[2] += flag*damaged
planned = found = 0.0
count = 0
unknown = []
for place, n in live.items():
    if place not in cells:
        unknown.append(place)
        continue
    rows, seen, hit = cells[place]
    planned += n*seen/rows
    found += n*hit/rows
    count += n
everywhere = sum(c[1] for c in cells.values())/max(1, len(valid))
return planned, found, (found/planned if planned else None), float(count*everywhere), sorted(unknown)`,
    'Make one small table per place before you use next month’s numbers.|Bạn lập bảng nhỏ cho từng nơi trước khi dùng số của tháng tới.',
    'The beach-heavy month needs 105 inspections, not the 60 suggested by the old mix, and nearly half of them will find nothing. Six test rows make these figures very rough. The company should gather more beach events and has no evidence at all for the lake.|Tháng nhiều sự kiện biển cần 105 lượt kiểm, không phải 60 như tính theo cơ cấu cũ, và gần nửa số lượt sẽ không thấy lều hỏng. Sáu dòng thử khiến các con số này còn rất thô. Công ty nên ghi thêm sự kiện ở biển, còn vùng hồ thì chưa có chút bằng chứng nào.',{...pd,long:true})
);
