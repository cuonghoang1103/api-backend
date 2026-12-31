import { modun, doc, viet } from './_ml.mjs';

export default modun('ml-9-5-goi-y-co-ban',
  doc('An empty cell is not a zero|Ô trống không phải điểm kém',
    'A cooking app stores ratings from 1 to 5, and None when a person never tried the dish. A quick script replaced None with 0 before taking the mean.|Ứng dụng nấu ăn lưu điểm từ 1 tới 5, còn None khi người đó chưa thử món. Một đoạn mã viết vội đã thay None bằng 0 rồi mới lấy trung bình.',
    `noodles = [5, None, 4, None]
rice = [4, 4, 3, 4]
def mean_known(r):
    known = [x for x in r if x is not None]
    return sum(known)/len(known)
def mean_zero(r):
    return sum(x or 0 for x in r)/len(r)`,
    ['(mean_known(noodles), mean_known(rice))','mean_zero(noodles)','sum(x is not None for x in noodles)'],['(4.5, 3.75)','2.25','2'],
    [['Only two people rated the noodles.|Chỉ có 2 người chấm món mì.',0,'(2.25, 3.75)'],['Count people who gave a rating.|Bạn đếm người đã chấm điểm.',2,'4']],
    'Leave the empty cells out of both the sum and the count.|Bạn bỏ ô trống khỏi cả tổng lẫn số người.',
    'The noodles lead with 4.5 when empty cells are ignored, and lose badly when they are read as zeros. Yet 4.5 comes from two people only. Show the number of ratings beside the mean, and require a minimum before a dish reaches the front page.|Bỏ qua ô trống thì món mì dẫn đầu với 4,5, còn đọc ô trống thành số 0 thì mì thua đậm. Dù vậy 4,5 chỉ đến từ 2 người. Ứng dụng nên ghi số lượt chấm cạnh điểm trung bình và đặt mức tối thiểu trước khi đưa món lên trang đầu.'),
  viet('Trails that share a taste|Đường mòn hợp gu',
    'A hiking app recommends trails from tags. A guest in a wheelchair received a steep trail, because the program treated the wheelchair tag as just another point.|Ứng dụng đi bộ gợi ý đường mòn theo nhãn. Một khách dùng xe lăn lại nhận được đường dốc, vì chương trình coi nhãn xe lăn chỉ như một điểm cộng bình thường.',
    `liked is a list of different tags. trails is a list of (name, tags), names are different and tags is a list of different tags. must is a tag or None. k is a positive int.
When must is not None, drop every trail that does not have that tag. The score of a trail is the number of its tags that are in liked. Drop trails with score 0.
Return the names of the k trails with the highest score. Ties go to the name that comes first alphabetically. Return fewer names when fewer trails remain.|liked là danh sách các nhãn khác nhau. trails là danh sách cặp (tên, nhãn), tên không trùng, nhãn là danh sách các nhãn khác nhau. must là một nhãn hoặc None. k là số nguyên dương.
Khi must khác None, bạn bỏ mọi đường mòn chưa mang nhãn đó. Điểm của một đường mòn là số nhãn của nó nằm trong liked. Bỏ các đường có điểm 0.
Trả tên của k đường mòn điểm cao nhất. Bằng điểm thì tên đứng trước theo bảng chữ cái được chọn trước. Còn lại ít hơn k đường thì trả bấy nhiêu tên.`,
    'suggest_trails(liked, trails, must, k)', `scored = []
for name, tags in trails:
    if must is not None and must not in tags:
        continue
    score = len(set(tags) & set(liked))
    if score:
        scored.append((-score, name))
return [name for _, name in sorted(scored)[:k]]`,
    [["['lake','forest','birds'], [('Mist',['lake','forest','birds','steep']),('Fern',['lake','wheelchair']),('Oak',['forest','birds','wheelchair']),('Dune',['sand','wheelchair'])], 'wheelchair', 3","['Oak', 'Fern']"],["['lake','forest'], [('Mist',['lake']),('Ash',['forest']),('Bay',['lake','forest'])], None, 2","['Bay', 'Ash']"],["['cave'], [('Mist',['lake'])], None, 5",'[]'],["['lake'], [('A',['lake'])], 'dog', 1",'[]'],["['x','dog'], [('B',['dog']),('A',['dog','y'])], 'dog', 1","['A']"]],
    [['A required tag filters, it does not add points.|Nhãn bắt buộc dùng để lọc, không dùng để cộng điểm.','if must is not None and must not in tags:','if False:'],['A trail with nothing in common is not a suggestion.|Đường mòn chẳng có điểm chung thì không gợi ý.','if score:','if True:'],['The highest score comes first.|Điểm cao nhất đứng trước.','(-score, name)','(score, name)']],
    `pool = [(n, t) for n, t in trails if must is None or must in t]
points = {n: sum(tag in liked for tag in t) for n, t in pool}
names = sorted(n for n in points if points[n] > 0)
names.sort(key=points.get, reverse=True)
return names[:k]`,
    'Filter first, score second, sort last.|Bạn lọc trước, chấm điểm sau, xếp hạng cuối cùng.',
    'Mist shares the most tags but is steep, so it never enters the list for this guest. Tag overlap knows nothing about weather or whether the last walk was enjoyed. Watch which suggestions guests open, and keep the safety filter outside any learned model.|Mist trùng nhiều nhãn nhất nhưng dốc nên không vào danh sách của vị khách này. Số nhãn trùng chẳng biết gì về thời tiết hay chuyến đi trước có vui không. Ứng dụng nên theo dõi khách mở gợi ý nào, và giữ bộ lọc an toàn nằm ngoài mọi mô hình học được.'),
  viet('Puzzle friends|Bạn cùng sở thích xếp hình',
    'A jigsaw club guesses how much a member will enjoy a puzzle from people with similar ratings. The first program trusted anyone who shared a single puzzle.|Câu lạc bộ xếp hình đoán một thành viên sẽ thích bộ nào nhờ những người chấm điểm giống họ. Chương trình đầu tiên tin luôn cả người chỉ có chung đúng 1 bộ.',
    `ratings is a dict from member to a dict from puzzle to a number. person is a member who has not rated puzzle.
Another member is a neighbour when all three hold: they rated puzzle; they share at least two rated puzzles with person; and on every shared puzzle the two ratings differ by at most 1.
Return (guess, neighbours). neighbours lists the neighbours in alphabetical order. guess is the mean of their ratings for puzzle as a float, or None when there is no neighbour.|ratings là dict từ thành viên sang một dict từ bộ xếp hình sang điểm số. person là thành viên chưa chấm bộ puzzle.
Một thành viên khác là hàng xóm khi đủ cả 3 điều: đã chấm bộ puzzle; có chung với person ít nhất 2 bộ đã chấm; và ở mọi bộ chung, hai điểm lệch nhau không quá 1.
Trả tuple (điểm đoán, hàng xóm). Danh sách hàng xóm xếp theo bảng chữ cái. Điểm đoán là trung bình điểm họ chấm cho bộ puzzle, kiểu float, chưa có hàng xóm nào thì là None.`,
    'puzzle_guess(ratings, person, puzzle)', `mine = ratings[person]
friends = []
for other, theirs in ratings.items():
    if other == person or puzzle not in theirs:
        continue
    shared = set(mine) & set(theirs)
    if len(shared) >= 2 and all(abs(mine[p]-theirs[p]) <= 1 for p in shared):
        friends.append(other)
friends.sort()
if not friends:
    return None, []
return sum(ratings[f][puzzle] for f in friends)/len(friends), friends`,
    [["{'Ha':{'sea':5,'cat':3},'Bo':{'sea':4,'cat':3,'map':5},'An':{'sea':5,'cat':2,'map':4},'Vu':{'sea':5,'map':1},'Ky':{'sea':5,'cat':5,'map':1}}, 'Ha', 'map'","(4.5, ['An', 'Bo'])"],["{'a':{'x':1,'y':2},'b':{'x':1,'y':2}}, 'a', 'z'",'(None, [])'],["{'a':{'x':1,'y':2,'w':5},'b':{'x':2,'y':2,'w':3,'z':4},'c':{'x':1,'y':1,'w':4,'z':2}}, 'a', 'z'","(2.0, ['c'])"],["{'a':{'x':3},'b':{'x':3,'z':5}}, 'a', 'z'",'(None, [])']],
    [['One shared puzzle is too little evidence.|Chung 1 bộ là quá ít bằng chứng.','len(shared) >= 2','len(shared) >= 1'],['Every shared puzzle must agree.|Mọi bộ chung đều phải hợp nhau.','all(abs(mine[p]-theirs[p]) <= 1','any(abs(mine[p]-theirs[p]) <= 1'],['Average only the neighbours.|Bạn chỉ lấy trung bình trên hàng xóm.','for f in friends)/len(friends)','for f in friends)/max(2, len(friends))']],
    `def close(other):
    pairs = [(ratings[person][p], r) for p, r in ratings[other].items() if p in ratings[person]]
    return len(pairs) > 1 and max(abs(a-b) for a, b in pairs) <= 1
near = sorted(m for m in ratings if m != person and puzzle in ratings[m] and close(m))
values = [ratings[m][puzzle] for m in near]
return (sum(values)/len(values) if values else None), near`,
    'Check the three conditions one by one for each member.|Bạn kiểm lần lượt 3 điều kiện cho từng thành viên.',
    'An and Bo agree with Ha on two puzzles, so the guess is 4.5. Vu shares one puzzle only and Ky disagrees about the cat. Two neighbours make a weak guess. Hide some known ratings, predict them, and compare the error with the plain mean of each puzzle.|An và Bo hợp với Ha ở 2 bộ nên điểm đoán là 4,5. Vu chỉ có chung 1 bộ, còn Ky lệch hẳn ở bộ con mèo. Hai hàng xóm cho một phỏng đoán còn yếu. Câu lạc bộ nên giấu vài điểm đã biết, đoán lại rồi so sai số với điểm trung bình của từng bộ.')
);
