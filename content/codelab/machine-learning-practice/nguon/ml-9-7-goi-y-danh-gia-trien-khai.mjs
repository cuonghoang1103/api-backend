import { modun, doc, viet } from './_ml.mjs';

export default modun('ml-9-7-goi-y-danh-gia-trien-khai',
  doc('Three lures on the counter|Ba mồi câu trên quầy',
    'A fishing shop shows a ranked list of lures. For one customer, 1 marks a lure that customer really wanted. The customer wanted four lures in total, and only the first three places are visible.|Tiệm đồ câu bày danh sách mồi đã xếp hạng. Với một khách, số 1 đánh dấu loại mồi khách thật sự cần. Khách cần tổng cộng 4 loại, và quầy chỉ hiện 3 vị trí đầu.',
    `from math import log2
wanted = [1, 0, 1, 0, 1]
total_wanted = 4
top = wanted[:3]
dcg = sum(hit/log2(place + 1) for place, hit in enumerate(top, 1))`,
    ['round(sum(top)/3, 3)','sum(top)/total_wanted','dcg'],['0.667','0.5','1.5'],
    [['Recall divides by everything the customer wanted.|Recall chia cho mọi thứ khách cần.',1,'0.6666666666666666'],['Place 3 is worth 1/log2(4), which is one half.|Vị trí 3 đáng giá 1/log2(4), tức là một nửa.',2,'2.0']],
    'Look only at the three visible places for the hits.|Bạn chỉ đếm số lần trúng trong 3 vị trí hiện ra.',
    'Two of three visible lures are good, yet half of what the customer wanted is missing. The three numbers answer different questions. They also come from old choices, so the shop needs a live comparison before saying that sales went up.|Hai trong ba mồi hiện ra là đúng, vậy mà một nửa thứ khách cần vẫn chưa xuất hiện. Ba con số trả lời ba câu hỏi khác nhau. Chúng cũng tính từ lựa chọn cũ, nên tiệm cần một đợt so trực tiếp rồi mới dám nói doanh số tăng.'),
  viet('A report for every listener|Báo cáo cho từng người nghe',
    'A podcast app scores its ranked lists. A teammate averaged over all users, including people who listened to nothing that week, and the numbers looked strangely poor.|Ứng dụng podcast chấm các danh sách đã xếp hạng. Một đồng đội lấy trung bình trên mọi người, kể cả người tuần đó chẳng nghe gì, nên các con số thấp lạ thường.',
    `shown is a dict from user to a ranked list of different shows. liked is a dict from user to a list of different shows that user really played. k is a positive int.
Skip users in liked whose list is empty and count them. Score every other user in liked, with top = the first k shows of shown for that user, or an empty list when the user is missing from shown.
precision = hits/k, where hits is the number of shows in top that are liked. Always divide by k, even when top is shorter. recall = hits/number of liked shows.
DCG adds 1/log2(place + 1) for each hit, places start at 1. The ideal DCG is the DCG of a list whose first min(k, number of liked shows) places are all hits. ndcg = DCG/ideal DCG.
Return (mean precision, mean recall, mean ndcg, skipped) over the scored users. Return (None, None, None, skipped) when nobody is scored.|shown là dict từ người dùng sang danh sách chương trình khác nhau đã xếp hạng. liked là dict từ người dùng sang danh sách chương trình khác nhau mà họ thật sự nghe. k là số nguyên dương.
Bỏ qua người trong liked có danh sách rỗng và đếm số người này. Chấm mọi người còn lại trong liked, với top là k chương trình đầu trong shown của người đó, chưa có trong shown thì top là danh sách rỗng.
precision = số lần trúng/k, số lần trúng là số chương trình trong top nằm trong liked. Luôn chia cho k, kể cả khi top ngắn hơn. recall = số lần trúng/số chương trình trong liked.
DCG cộng 1/log2(vị trí + 1) cho mỗi lần trúng, vị trí bắt đầu từ 1. DCG lý tưởng là DCG của một danh sách trúng hết ở min(k, số chương trình trong liked) vị trí đầu. ndcg = DCG/DCG lý tưởng.
Trả tuple (precision trung bình, recall trung bình, ndcg trung bình, số người bỏ qua) trên những người được chấm. Chưa chấm được ai thì trả (None, None, None, số người bỏ qua).`,
    'rank_report(shown, liked, k)', `from math import log2
def dcg(places):
    return sum(1/log2(p+1) for p in places)
rows, skipped = [], 0
for user, good in liked.items():
    if not good:
        skipped += 1
        continue
    top = shown.get(user, [])[:k]
    places = [p for p, show in enumerate(top, 1) if show in good]
    ideal = dcg(range(1, min(k, len(good))+1))
    rows.append((len(places)/k, len(places)/len(good), dcg(places)/ideal))
if not rows:
    return None, None, None, skipped
return (*(sum(c)/len(rows) for c in zip(*rows)), skipped)`,
    [["{'An':['a','b','c','d'],'Bo':['b','a'],'Cy':['a']}, {'An':['c','a','z','y'],'Bo':['q'],'Cy':[]}, 3",'(0.3333333333333333, 0.25, 0.35195904451706733, 1)'],["{'u':['x','y']}, {'u':['x']}, 1",'(1.0, 1.0, 1.0, 0)'],["{'u':['x']}, {'u':['x','y']}, 4",'(0.25, 0.5, 0.6131471927654584, 0)'],["{}, {'u':['m'],'w':[]}, 2",'(0.0, 0.0, 0.0, 1)'],["{'u':['x']}, {'u':[]}, 2",'(None, None, None, 1)'],["{'u':['a','b','c']}, {'u':['b','c']}, 2",'(0.5, 0.5, 0.38685280723454163, 0)']],
    [['People without any played show cannot be scored.|Người chưa nghe gì thì không chấm được.',`skipped += 1
        continue`,`skipped += 1
        rows.append((0, 0, 0))
        continue`],['precision divides by k and recall by the liked shows.|precision chia cho k, recall chia cho số chương trình đã thích.','(len(places)/k, len(places)/len(good),','(len(places)/len(good), len(places)/k,'],['The ideal list has at most k places.|Danh sách lý tưởng có nhiều nhất k vị trí.','min(k, len(good))','len(good)']],
    `import numpy as np
discount = 1/np.log2(np.arange(2, k+2))
table = []
empty = [u for u in liked if len(liked[u]) == 0]
for user in liked:
    if user in empty:
        continue
    good = set(liked[user])
    hit = np.zeros(k)
    for i, show in enumerate(shown.get(user, [])[:k]):
        hit[i] = show in good
    best = discount[:len(good)].sum()
    table.append([hit.mean(), hit.sum()/len(good), hit @ discount/best])
if not table:
    return None, None, None, len(empty)
return (*np.mean(table, axis=0).tolist(), len(empty))`,
    'Compute one user completely before averaging.|Bạn tính trọn một người trước khi lấy trung bình.',
    'An gets two good shows out of three places, Bo gets none, and Cy says nothing about quality. Reporting the skipped count keeps the average honest. The app should split by date so that later plays never help the ranking, and then run a live test.|An trúng 2 trong 3 vị trí, Bo chẳng trúng cái nào, còn Cy chưa cho biết điều gì về chất lượng. Ghi rõ số người bỏ qua thì con số trung bình mới trung thực. Ứng dụng nên chia theo ngày để lượt nghe về sau không giúp việc xếp hạng, rồi chạy thử trực tiếp.'),
  viet('Lost before the ranking started|Mất từ trước khi xếp hạng',
    'A second-hand furniture site first collects a pool of candidates, then ranks the pool. The boss wants a better ranking model, but many wanted items never enter the pool at all.|Trang bán đồ gỗ cũ gom một nhóm ứng viên trước rồi mới xếp hạng nhóm đó. Sếp muốn mua mô hình xếp hạng tốt hơn, trong khi nhiều món khách cần còn chưa vào được nhóm.',
    `sessions is a list of (wanted, ranked). wanted is a list of different items the visitor wanted. ranked is the whole candidate pool as a list of different items, best first. The page shows the first k items of ranked, k is a positive int.
Over all sessions together, count: all wanted items, wanted items that are in the pool, and wanted items that are on the page.
Return (pool recall, page recall, lost before ranking, lost by ranking). The two recalls divide by the number of all wanted items. lost before ranking counts wanted items outside the pool. lost by ranking counts wanted items in the pool but not on the page.
Return None when there is no wanted item at all.|sessions là danh sách cặp (món cần, đã xếp). Món cần là danh sách các món khác nhau mà khách muốn. Đã xếp là toàn bộ nhóm ứng viên, danh sách các món khác nhau, tốt nhất đứng đầu. Trang chỉ hiện k món đầu của danh sách đã xếp, k là số nguyên dương.
Gộp mọi phiên lại, bạn đếm: tổng số món cần, số món cần nằm trong nhóm ứng viên, và số món cần được hiện trên trang.
Trả tuple (recall của nhóm, recall của trang, mất trước khi xếp hạng, mất do xếp hạng). Hai recall đều chia cho tổng số món cần. Mất trước khi xếp hạng đếm các món cần nằm ngoài nhóm. Mất do xếp hạng đếm các món cần có trong nhóm mà chưa được hiện.
Tổng số món cần bằng 0 thì trả None.`,
    'where_lost(sessions, k)', `total = pool = page = 0
for wanted, ranked in sessions:
    total += len(wanted)
    pool += len(set(wanted) & set(ranked))
    page += len(set(wanted) & set(ranked[:k]))
if total == 0:
    return None
return pool/total, page/total, total-pool, pool-page`,
    [["[(['desk','lamp','sofa'], ['chair','desk','rug','lamp']),(['bed'], ['chair','rug']),(['rug','oak','tub','bin'], ['rug','tub'])], 2",'(0.5, 0.375, 4, 1)'],["[(['a','b'], ['b','a'])], 1",'(1.0, 0.5, 0, 1)'],["[(['a'], []),([], ['b','c'])], 3",'(0.0, 0.0, 1, 0)'],["[([], ['a'])], 1",'None'],["[(['a'], ['a']),(['b','c','d'], ['x'])], 5",'(0.25, 0.25, 3, 0)'],['[], 2','None']],
    [['The pool is the whole list, not only the page.|Nhóm ứng viên là cả danh sách, không chỉ phần hiện ra.','pool += len(set(wanted) & set(ranked))','pool += len(set(wanted) & set(ranked[:k]))'],['Divide by all wanted items.|Bạn chia cho tổng số món cần.','page/total','page/max(1, pool)'],['Ranking loses only items it was given.|Xếp hạng chỉ làm mất những món nó đã nhận được.','pool-page','total-page']],
    `places = []
for wanted, ranked in sessions:
    for item in wanted:
        places.append(ranked.index(item)+1 if item in ranked else None)
if not places:
    return None
n = len(places)
outside = places.count(None)
low = sum(p is not None and p > k for p in places)
return (n-outside)/n, (n-outside-low)/n, outside, low`,
    'Give each wanted item exactly one fate.|Bạn gán cho mỗi món cần đúng một số phận.',
    'Four items were lost before any ranking and only one because of it. A perfect ranking model could lift the page to 0.5 and no further. Improve the pool first, then measure again on new sessions, including new items that nobody has clicked yet.|Bốn món mất trước khi xếp hạng và chỉ 1 món mất do xếp hạng. Mô hình xếp hạng hoàn hảo cũng chỉ đưa trang lên tới 0,5. Bạn nên cải thiện nhóm ứng viên trước rồi đo lại trên các phiên mới, gồm cả món mới chưa ai bấm.')
);
