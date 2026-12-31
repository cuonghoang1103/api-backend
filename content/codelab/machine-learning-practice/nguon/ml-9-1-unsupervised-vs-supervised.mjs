import { modun, doc, viet, pd, sk } from './_ml.mjs';

export default modun('ml-9-1-unsupervised-vs-supervised',
  doc('Which stone is a twin?|Viên đá nào là cặp đôi?',
    'A stone carver records hardness and colour depth of three stones and has no labels. Two assistants look for the closest pair and disagree, because each uses different columns.|Thợ khắc đá ghi độ cứng và độ đậm màu của ba viên, chưa viên nào có nhãn. Hai người phụ tìm viên giống nhất mà cãi nhau, vì mỗi người dùng cột khác.',
    `stones = {"a": (1, 50), "b": (2, 10), "c": (9, 48)}
def closest(name, columns):
    here = stones[name]
    def gap(other):
        return sum(abs(here[j] - stones[other][j]) for j in columns)
    return min((s for s in stones if s != name), key=gap)`,
    ['closest("a", [0])','closest("a", [1])','closest("a", [0, 1])'],["'b'","'c'","'c'"],
    [['Only hardness is used in the first call.|Lệnh đầu chỉ dùng độ cứng.',0,"'c'"],['With both columns, the colour gap is much larger.|Khi dùng cả hai cột, khoảng lệch màu lớn hơn hẳn.',2,"'b'"]],
    'Compute the gap to b and to c for each choice of columns.|Bạn tính khoảng lệch tới b và tới c cho từng cách chọn cột.',
    'Nobody is wrong here, because there is no label to say which pair is right. The columns decide the answer. Before grouping stones, the carver must say what the groups are for, and then check them with someone who handles the stones.|Ở đây chẳng ai sai, vì chưa có nhãn nào cho biết cặp nào đúng. Cột được chọn quyết định câu trả lời. Trước khi chia nhóm, thợ phải nói rõ chia để làm gì, rồi nhờ người cầm đá hằng ngày xem lại.'),
  viet('Are these groups useful?|Nhóm này có ích gì không?',
    'A floating market grouped its boats by size without using any label. Months later it learns which boats arrived late. The manager asks whether the groups say anything about being late.|Chợ nổi chia thuyền thành nhóm theo kích cỡ mà chưa dùng nhãn nào. Vài tháng sau mới biết thuyền nào tới trễ. Quản lý hỏi các nhóm có nói được gì về chuyện trễ không.',
    `rows is a list of (group, late), late is 0 or 1. least is a positive int.
Return (table, spread). table lists (group, number of rows, late share) sorted by group name, with the share as a float.
spread is the highest late share minus the lowest one, using only groups with at least least rows. spread is None when fewer than two groups are large enough.|rows là danh sách cặp (nhóm, trễ), trễ là 0 hoặc 1. least là số nguyên dương.
Trả tuple (bảng, độ chênh). Bảng gồm các bộ ba (nhóm, số dòng, tỷ lệ trễ) xếp theo tên nhóm, tỷ lệ kiểu float.
Độ chênh bằng tỷ lệ trễ cao nhất trừ tỷ lệ thấp nhất, chỉ tính các nhóm có từ least dòng trở lên. Có ít hơn 2 nhóm đủ lớn thì độ chênh là None.`,
    'group_value(rows, least)', `import pandas as pd
df = pd.DataFrame(rows, columns=['group', 'late'])
g = df.groupby('group')['late'].agg(['size', 'mean'])
table = [(name, int(n), float(m)) for name, n, m in g.itertuples()]
big = [m for name, n, m in table if n >= least]
return table, max(big)-min(big) if len(big) >= 2 else None`,
    [["[('big',1),('big',0),('small',0),('small',0),('small',1),('small',0),('tiny',1)], 2","([('big', 2, 0.5), ('small', 4, 0.25), ('tiny', 1, 1.0)], 0.25)"],["[('b',1),('a',0),('b',1)], 1","([('a', 1, 0.0), ('b', 2, 1.0)], 1.0)"],["[('b',1),('a',0),('b',1)], 2","([('a', 1, 0.0), ('b', 2, 1.0)], None)"],["[('m',0),('n',0),('m',0),('n',0)], 2","([('m', 2, 0.0), ('n', 2, 0.0)], 0.0)"],['[], 1','([], None)']],
    [['One boat alone must not create a large spread.|Một chiếc thuyền lẻ không được tạo ra độ chênh lớn.','if n >= least','if n >= 1'],['Small groups still belong in the table.|Nhóm nhỏ vẫn phải có trong bảng.','return table, max','return [r for r in table if r[1] >= least], max'],['A group with exactly least rows is large enough.|Nhóm có đúng least dòng là đủ lớn.','if n >= least','if n > least']],
    `counts = {}
for group, late in rows:
    n, k = counts.get(group, (0, 0))
    counts[group] = (n+1, k+late)
table = [(g, counts[g][0], counts[g][1]/counts[g][0]) for g in sorted(counts)]
shares = sorted(share for _, n, share in table if n >= least)
if len(shares) < 2:
    return table, None
return table, shares[-1]-shares[0]`,
    'Build the full table first, then choose the groups for spread.|Bạn dựng bảng đầy đủ trước, rồi mới chọn nhóm để tính độ chênh.',
    'Large boats are late twice as often as small ones, while the single tiny boat proves nothing. The late label was not used to form the groups, so this is an honest check. The market should repeat it next season before it changes any berth.|Thuyền lớn trễ gấp đôi thuyền nhỏ, còn chiếc tí hon duy nhất chưa chứng minh được gì. Nhãn trễ chưa hề tham gia lúc chia nhóm nên phép kiểm này công bằng. Chợ nên làm lại vào mùa sau rồi mới đổi chỗ neo.',pd),
  viet('Boards for one violin|Hai tấm gỗ cho một cây vĩ cầm',
    'A violin maker looks for the board most similar to a given one. Weight is in grams and stiffness is a small number, so the raw distance only sees the weight.|Thợ làm vĩ cầm tìm tấm gỗ giống nhất với một tấm cho trước. Khối lượng tính bằng gam còn độ cứng là một số nhỏ, nên khoảng cách thô chỉ nhìn thấy khối lượng.',
    `boards is a list of (weight, stiffness) with at least two boards, and neither column is constant. i is the position of the given board.
Return (closest by raw numbers, closest after scaling) as two positions. Use the ordinary straight-line distance between two boards, over both columns.
For the second answer, fit StandardScaler on all boards and measure between the scaled rows.
A board is never its own answer. Equal distances go to the smaller position.|boards là danh sách các cặp (khối lượng, độ cứng), có ít nhất 2 tấm và chẳng cột nào giống hệt nhau từ đầu tới cuối. i là vị trí của tấm cho trước.
Trả tuple (tấm gần nhất theo số thô, tấm gần nhất sau khi chuẩn hoá) gồm 2 vị trí. Khoảng cách là khoảng cách đường thẳng thông thường giữa hai tấm, tính trên cả hai cột.
Với đáp án thứ hai, bạn cho StandardScaler học trên mọi tấm rồi đo giữa các hàng đã chuẩn hoá.
Một tấm không bao giờ là đáp án của chính nó. Khoảng cách bằng nhau thì lấy vị trí nhỏ hơn.`,
    'violin_match(boards, i)', `from math import dist
from sklearn.preprocessing import StandardScaler
def closest(rows):
    others = [j for j in range(len(rows)) if j != i]
    return min(others, key=lambda j: dist(rows[i], rows[j]))
return closest(boards), closest(StandardScaler().fit_transform(boards).tolist())`,
    [['[(400,1.0),(403,3.0),(420,1.1),(480,2.9)], 0','(1, 2)'],['[(400,1.0),(403,3.0),(420,1.1),(480,2.9)], 3','(2, 1)'],['[(10,1),(20,2)], 1','(0, 0)'],['[(300,5),(310,5.2),(340,5),(305,9)], 0','(3, 1)']],
    [['Measure the second answer on scaled rows.|Đáp án thứ hai phải đo trên hàng đã chuẩn hoá.','closest(StandardScaler().fit_transform(boards).tolist())','closest(boards)'],['A board cannot match itself.|Tấm gỗ không thể tự ghép với chính nó.','if j != i','if True'],['Use both columns for the raw distance.|Khoảng cách thô cũng dùng cả hai cột.','return closest(boards),','return closest([(0, b) for a, b in boards]),']],
    `import numpy as np
from sklearn.preprocessing import StandardScaler
raw = np.array(boards, float)
answers = []
for table in (raw, StandardScaler().fit(raw).transform(raw)):
    gap = ((table-table[i])**2).sum(axis=1)
    gap[i] = np.inf
    answers.append(int(gap.argmin()))
return tuple(answers)`,
    'Compare the two gaps in each column with the usual spread of that column.|Bạn so khoảng lệch ở mỗi cột với độ trải thường gặp của cột đó.',
    'By raw numbers board 1 wins because 3 grams looks tiny, although its stiffness is three times higher. After scaling, board 2 wins. Scaling is also a decision, so the maker should tap both boards and listen before trusting either answer.|Theo số thô thì tấm 1 thắng vì lệch 3 gam trông rất nhỏ, dù độ cứng gấp ba. Sau khi chuẩn hoá thì tấm 2 thắng. Chuẩn hoá cũng là một lựa chọn, nên thợ hãy gõ thử cả hai tấm và lắng nghe rồi mới tin đáp án nào.',sk)
);
