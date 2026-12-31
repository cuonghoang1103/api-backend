import { modun, doc, viet, np, pd } from './_ml.mjs';

export default modun('ml-2-3-tuong-quan',
  doc('The better judge loses|Giám khảo giỏi hơn lại thua',
    'Two programs score jumps at an ice rink. Program A was tested mostly on easy jumps, program B mostly on hard ones. The poster only shows the overall accuracy.|Hai chương trình chấm cú nhảy ở sân trượt băng. Chương trình A được thử chủ yếu trên cú nhảy dễ, chương trình B chủ yếu trên cú nhảy khó. Tấm áp phích chỉ ghi tỷ lệ đúng chung.',
    `right = {'A': {'easy': 90, 'hard': 3}, 'B': {'easy': 19, 'hard': 40}}
total = {'A': {'easy': 100, 'hard': 10}, 'B': {'easy': 20, 'hard': 100}}
def overall(p):
    return round(sum(right[p].values())/sum(total[p].values()), 2)
def rate(p, level):
    return right[p][level]/total[p][level]`,
    ['overall("A")','overall("B")','all(rate("B", v) > rate("A", v) for v in ["easy", "hard"])'],['0.85','0.49','True'],
    [['Add the counts before dividing.|Bạn cộng số lượt rồi mới chia.',1,'0.68'],['Compare the programs level by level.|Bạn so hai chương trình ở từng mức.',2,'False']],
    'Compute the four small rates as well as the two big ones.|Bạn tính cả 4 tỷ lệ nhỏ lẫn 2 tỷ lệ lớn.',
    'B is better on easy jumps and on hard jumps, yet the poster crowns A. The mix of jumps created the reversal. The rink should test both programs on the same set of jumps before buying one.|B chấm tốt hơn ở cả cú nhảy dễ lẫn cú nhảy khó, vậy mà áp phích lại tôn A. Cơ cấu cú nhảy tạo ra cú đảo ngược này. Sân băng nên thử cả hai chương trình trên cùng một bộ cú nhảy rồi mới mua.'),
  viet('One mix for every model|Một tỷ lệ chung cho mọi mô hình',
    'A translation booth compares models on short and long sentences. Each model met a different mix, so the boss asks for a fair number based on the mix that real visitors bring.|Quầy phiên dịch so các mô hình trên câu ngắn và câu dài. Mỗi mô hình gặp một tỷ lệ câu khác nhau, nên sếp xin một con số công bằng theo tỷ lệ câu mà khách thật sự mang tới.',
    `rows is a list of (model, group, right), right is 0 or 1. mix is a dict from group to a positive number of expected sentences.
For each model, compute the share right within each group of mix. Its fair score is the sum of (mix number * share) over the groups in mix, divided by the sum of the mix numbers.
Rows whose group is not in mix are ignored. A model with no rows for some group in mix gets None.
Return a dict from every model in rows to its fair score as a float or None. Empty rows give {}.|rows là danh sách bộ ba (mô hình, nhóm, đúng), đúng là 0 hoặc 1. mix là dict từ nhóm sang số câu dự kiến, là số dương.
Với mỗi mô hình, bạn tính tỷ lệ đúng trong từng nhóm của mix. Điểm công bằng bằng tổng của (số câu dự kiến * tỷ lệ đúng) trên các nhóm trong mix, chia cho tổng số câu dự kiến.
Dòng có nhóm nằm ngoài mix thì bỏ qua. Mô hình thiếu hẳn dòng ở một nhóm nào đó của mix thì nhận None.
Trả dict từ mọi mô hình có trong rows sang điểm công bằng kiểu float hoặc None. rows rỗng trả {}.`,
    'fair_scores(rows, mix)', `import pandas as pd
df = pd.DataFrame(rows, columns=['model', 'group', 'right'])
result = {}
for model, part in df.groupby('model'):
    share = part.groupby('group')['right'].mean()
    if set(mix) <= set(share.index):
        result[model] = float(sum(n*share[g] for g, n in mix.items())/sum(mix.values()))
    else:
        result[model] = None
return result`,
    [["[('A','short',1),('A','short',1),('A','short',0),('A','short',1),('A','long',0),('B','short',1),('B','long',1),('B','long',0)], {'short':1,'long':3}","{'A': 0.1875, 'B': 0.625}"],["[('A','short',1),('A','odd',0),('B','long',1)], {'short':2}","{'A': 1.0, 'B': None}"],["[('C','x',0),('C','y',1),('C','y',1)], {'x':3,'y':1}","{'C': 0.25}"],["[('D','x',1)], {'x':1,'y':1}","{'D': None}"],["[], {'x':1}",'{}']],
    [['Every model must meet the same mix.|Mọi mô hình phải được tính theo cùng một tỷ lệ câu.',`float(sum(n*share[g] for g, n in mix.items())/sum(mix.values()))`,"float(part['right'].mean())"],['Use the mix numbers as weights.|Bạn dùng số câu dự kiến làm trọng số.','n*share[g] for g, n in mix.items())/sum(mix.values())','share[g] for g, n in mix.items())/len(mix)']],
    `counts = {}
for model, group, right in rows:
    cell = counts.setdefault(model, {}).setdefault(group, [0, 0])
    cell[0] += right
    cell[1] += 1
answer = {}
for model, cells in counts.items():
    if any(g not in cells for g in mix):
        answer[model] = None
        continue
    points = [n*cells[g][0]/cells[g][1] for g, n in mix.items()]
    answer[model] = sum(points)/sum(mix.values())
return answer`,
    'Find the share per group first, then apply the weights.|Bạn tìm tỷ lệ theo nhóm trước rồi mới nhân trọng số.',
    'Model A looks good because it met many short sentences. With three long sentences for each short one, B scores 0.625 against 0.1875. Eight rows cannot settle the purchase, so collect more long sentences and keep the visitor mix up to date.|Mô hình A trông đẹp vì gặp nhiều câu ngắn. Khi cứ 1 câu ngắn đi với 3 câu dài, B đạt 0,625 còn A chỉ 0,1875. Tám dòng chưa đủ để quyết định mua, nên quầy cần thêm câu dài và cập nhật tỷ lệ khách thật.',pd),
  viet('Taller trees, less rubber?|Cây càng cao càng ít mủ?',
    'A rubber plantation finds a negative correlation between tree height and daily latex. The owner wants to cut down tall trees. Each plot, though, seems to tell another story.|Đồn điền cao su thấy chiều cao cây và lượng mủ mỗi ngày tương quan âm. Chủ vườn định đốn cây cao. Thế nhưng nhìn riêng từng lô thì câu chuyện có vẻ khác.',
    `rows is a list of (plot, height, latex). The Pearson correlation of two lists is the sum of (x - mean x)*(y - mean y), divided by the square root of (Sx times Sy). Sx is the sum of the squares of (x - mean x), Sy is the sum of the squares of (y - mean y).
A group of rows has no correlation (None) when it has fewer than two rows, or all heights are equal, or all latex values are equal.
Return (correlation over all rows, dict from plot to the correlation inside that plot, reversed). reversed is True only when the overall value is not None, there is at least one plot value that is not None, and every such plot value has the opposite sign to the overall value. A value of 0 has no sign.|rows là danh sách bộ ba (lô, chiều cao, lượng mủ). Hệ số tương quan Pearson của 2 dãy bằng tổng của (x - trung bình x)*(y - trung bình y), chia cho căn bậc hai của (Sx nhân Sy). Sx là tổng bình phương của (x - trung bình x), Sy là tổng bình phương của (y - trung bình y).
Một nhóm dòng không tính được tương quan (None) khi có ít hơn 2 dòng, hoặc mọi chiều cao bằng nhau, hoặc mọi lượng mủ bằng nhau.
Trả tuple (tương quan trên mọi dòng, dict từ lô sang tương quan trong lô đó, đảo chiều). Cờ đảo chiều chỉ là True khi giá trị chung khác None, có ít nhất một lô khác None, và mọi lô khác None đều trái dấu với giá trị chung. Giá trị 0 được coi là không mang dấu.`,
    'plots(rows)', `import numpy as np
def link(part):
    x = np.array([r[1] for r in part], float)
    y = np.array([r[2] for r in part], float)
    if len(set(x)) < 2 or len(set(y)) < 2:
        return None
    return float(np.corrcoef(x, y)[0, 1])
overall = link(rows)
inside = {p: link([r for r in rows if r[0] == p]) for p in dict.fromkeys(r[0] for r in rows)}
known = [v for v in inside.values() if v is not None]
flip = overall is not None and bool(known) and all(v*overall < 0 for v in known)
return overall, inside, flip`,
    [["[('old',10,2),('old',12,3),('old',14,4),('young',4,6),('young',6,7),('young',8,8)]","(-0.6324555320336759, {'old': 1.0, 'young': 1.0}, True)"],["[('a',1,2),('a',2,4),('b',3,5),('b',3,9)]","(0.8278373543847156, {'a': 0.9999999999999999, 'b': None}, False)"],["[('a',1,1),('a',2,0),('b',5,5),('b',6,6)]","(0.9513029883089881, {'a': -0.9999999999999999, 'b': 0.9999999999999999}, False)"],["[('a',4,1),('b',4,2)]","(None, {'a': None, 'b': None}, False)"],["[('a',1,5),('b',2,3)]","(-0.9999999999999999, {'a': None, 'b': None}, False)"],['[]','(None, {}, False)']],
    [['Judge every plot, not only one of them.|Bạn phải xét mọi lô, không chỉ một lô.','all(v*overall < 0 for v in known)','any(v*overall < 0 for v in known)'],['Without any plot value there is no reversal.|Chưa lô nào tính được thì không gọi là đảo chiều.',' and bool(known)',''],['Compute each correlation inside its own plot.|Tương quan của lô chỉ tính trên các dòng của lô đó.','link([r for r in rows if r[0] == p])','link(rows)']],
    `from math import sqrt
def pearson(pairs):
    if len(pairs) < 2:
        return None
    mx = sum(x for x, y in pairs)/len(pairs)
    my = sum(y for x, y in pairs)/len(pairs)
    a = sum((x-mx)**2 for x, y in pairs)
    b = sum((y-my)**2 for x, y in pairs)
    if not a or not b:
        return None
    return sum((x-mx)*(y-my) for x, y in pairs)/sqrt(a*b)
box = {}
for plot, x, y in rows:
    box.setdefault(plot, []).append((x, y))
overall = pearson([r[1:] for r in rows])
inside = {k: pearson(v) for k, v in box.items()}
known = [v for v in inside.values() if v is not None]
if overall is None or not known:
    return overall, inside, False
return overall, inside, (overall > 0 and max(known) < 0) or (overall < 0 and min(known) > 0)`,
    'Draw the two plots with different colours.|Bạn vẽ hai lô bằng 2 màu khác nhau.',
    'Inside each plot, taller trees give more latex. The older plot is simply taller and gives less, which flips the overall sign. Neither number proves a cause, so the owner should not cut anything before checking age and soil with a proper trial.|Trong từng lô, cây cao hơn lại cho nhiều mủ hơn. Lô già vừa cao vừa ít mủ nên dấu chung bị lật ngược. Cả hai con số đều chưa chứng minh nguyên nhân, vì vậy chủ vườn chưa nên đốn cây trước khi xem tuổi cây, đất và làm một đợt thử đàng hoàng.',np)
);
