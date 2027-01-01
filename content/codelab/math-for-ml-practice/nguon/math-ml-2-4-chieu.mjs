import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-2-4-chieu',
  doc({
    ten: 'The shadow of a flag pole¦Bóng của cột cờ',
    mo: `The sun shines straight down on a leaning pole \`q\` that stands next to a wire \`a\` lying on the ground. The shadow of the pole on the wire is its projection.
How many copies of the wire reach the shadow? \`t = (q · a) / (a · a)\`, two dot products and one division. The shadow is \`p = t × a\`. What is left, \`r = q - p\`, stands at a right angle to the wire, so \`r · a\` is 0.¦Mặt trời chiếu thẳng xuống một cột cờ nghiêng \`q\`, cạnh đó có sợi dây \`a\` nằm trên mặt đất. Bóng của cột in lên hướng sợi dây gọi là hình chiếu.
Phải lấy bao nhiêu lần sợi dây thì tới đầu bóng? \`t = (q · a) / (a · a)\`, hai tích vô hướng và một phép chia. Bóng là \`p = t × a\`. Phần còn lại \`r = q - p\` vuông góc với sợi dây, nên \`r · a\` bằng 0.`,
    setup: `
q = [5, 7]
a = [2, 0]

def dot(u, v):
    return sum(x * y for x, y in zip(u, v))

t = dot(q, a) / dot(a, a)
p = [t * x for x in a]
r = [x - y for x, y in zip(q, p)]`,
    hoi: ['t', 'p', 'r'],
    dap: ['2.5', '[5.0, 0.0]', '[0.0, 7.0]'],
    sai: [['Divide by a · a, which is 4, not by the length 2.¦Bạn chia cho a · a, tức là 4, đừng chia cho độ dài 2.', 0, '5.0'],
      ['The shadow lies on the wire, so its second number is 0.¦Bóng nằm trên hướng sợi dây nên số thứ hai bằng 0.', 1, '[5.0, 7.0]'],
      ['What is left is the pole minus the shadow.¦Phần còn lại là cột trừ bóng.', 2, '[0.0, -7.0]']],
    goiY: 'q · a is 5 × 2 + 7 × 0.¦q · a là 5 × 2 + 7 × 0.',
    gt: 't is 10 / 4 = 2.5: the shadow is two and a half wires long. The shadow [5, 0] and the rest [0, 7] add up to the pole, and they meet at a right angle.¦t là 10 / 4 = 2,5: bóng dài bằng hai sợi dây rưỡi. Bóng [5, 0] cộng phần còn lại [0, 7] ra đúng cột cờ, và hai phần đó vuông góc với nhau.',
    mau: 'linear regression projects the target on the columns of the data. The predictions are the shadow and the errors are the part at a right angle.¦hồi quy tuyến tính chiếu cột đích lên các cột dữ liệu. Dự báo là phần bóng, còn sai lệch là phần vuông góc.',
  }),
  viet({
    ten: 'Wind across the runway¦Gió thổi chéo đường băng',
    mo: `Small planes care about two parts of the wind: the part along the runway, which helps or slows them, and the part across it, which pushes them sideways. One projection gives both.
With wind \`q\` and runway direction \`a\`: \`t = (q · a) / (a · a)\`, the part along is \`t × a\`, and the part across is \`q\` minus that. The dot means "multiply matching numbers and add".¦Máy bay nhỏ để ý hai phần của gió: phần dọc đường băng đẩy tới hoặc cản lại, phần ngang thì xô nó sang bên. Một phép chiếu cho ra cả hai.
Với gió \`q\` và hướng đường băng \`a\`: \`t = (q · a) / (a · a)\`, phần dọc là \`t × a\`, phần ngang là \`q\` trừ đi phần dọc. Dấu chấm nghĩa là "nhân các số cùng vị trí rồi cộng".`,
    spec: ['`wind` and `runway` are lists of numbers with the same length.¦`wind` và `runway` là hai danh sách số dài bằng nhau.',
      'Return `(along, across)`, two lists of floats, where along + across = wind.¦Bạn trả về `(along, across)`, hai danh sách số thực sao cho along + across = wind.',
      'The runway vector only gives a direction; its length must not change the answer.¦Vector đường băng chỉ cho biết hướng, dài ngắn thế nào thì kết quả vẫn phải như nhau.',
      'If `runway` is all zeros it has no direction: return `None`.¦Nếu `runway` toàn số 0 thì nó không có hướng: bạn trả `None`.',
      'By hand: wind [3, 1] on runway [1, 1] gives t = 4 / 2 = 2, along [2, 2], across [1, -1].¦Tính tay: gió [3, 1] với đường băng [1, 1] cho t = 4 / 2 = 2, phần dọc [2, 2], phần ngang [1, -1].'],
    ham: 'split_wind(wind, runway)',
    giai: `
bottom = sum(a * a for a in runway)
if bottom == 0:
    return None
t = sum(q * a for q, a in zip(wind, runway)) / bottom
along = [t * a for a in runway]
across = [q - p for q, p in zip(wind, along)]
return along, across`,
    ca: [['[3, 1], [1, 1]', '([2.0, 2.0], [1.0, -1.0])'], ['[3, 1], [4, 4]', '([2.0, 2.0], [1.0, -1.0])', 'The same runway drawn four times longer gives the same answer.¦Cùng đường băng đó vẽ dài gấp bốn thì kết quả vẫn thế.'], ['[3, 6], [-1, -1]', '([4.5, 4.5], [-1.5, 1.5])', 'The runway points the other way, yet the line on the ground is the same.¦Đường băng vẽ theo chiều ngược lại, còn vạch trên mặt đất vẫn là một.'], ['[0, 6], [2, 0]', '([0.0, 0.0], [0.0, 6.0])', 'All of this wind blows across.¦Gió này thổi ngang hết.'], ['[1, 2], [0, 0]', 'None'], ['[4, 0, 2], [1, 0, 1]', '([3.0, 0.0, 3.0], [1.0, 0.0, -1.0])']],
    sai: [['Divide by a · a. Forgetting it works only when the runway has length 1.¦Bạn phải chia cho a · a. Quên chia thì chỉ đúng khi đường băng dài đúng 1.', 'zip(wind, runway)) / bottom', 'zip(wind, runway)) / 1'],
      ['Divide by the squared length, not by the length.¦Bạn chia cho bình phương độ dài, đừng chia cho độ dài.', 'bottom = sum(a * a for a in runway)', 'bottom = sum(a * a for a in runway)**0.5'],
      ['The part across is what the wind has beyond the shadow.¦Phần ngang là phần gió còn lại sau khi bỏ bóng.', 'q - p for', 'q + p for']],
    khac: `
import math
size = math.hypot(*runway)
if not size:
    return None
unit = [a / size for a in runway]
reach = sum(q * u for q, u in zip(wind, unit))
along = [reach * u for u in unit]
return along, [q - reach * u for q, u in zip(wind, unit)]`,
    goiY: 'Find t first. How many runway vectors reach the shadow?¦Bạn tìm t trước. Phải lấy bao nhiêu lần vector đường băng thì tới đầu bóng?',
    gt: 'Dividing by a · a cancels the length of the runway twice: once inside the dot product, once in t × a. That is why [1, 1] and [4, 4] agree. The two parts always form a right angle, which is a quick test of your code.¦Chia cho a · a sẽ khử độ dài của đường băng hai lần: một lần trong tích vô hướng, một lần trong t × a. Vì vậy [1, 1] và [4, 4] cho cùng kết quả. Hai phần luôn vuông góc với nhau, bạn dùng điều đó để thử mã rất nhanh.',
    mau: 'the same split tells how much of an embedding points along a topic and how much is about something else. PCA repeats it with directions it finds by itself.¦phép tách này cho biết một embedding đi theo một chủ đề bao nhiêu, còn bao nhiêu nói về chuyện khác. PCA lặp lại đúng việc đó với những hướng nó tự tìm.',
  }),
  viet({
    ten: 'Cat photos taken at noon¦Ảnh mèo chụp giữa trưa',
    mo: 'A shelter compares photos of cats by three colour numbers. Photos taken at noon are brighter in all three, so the system groups them by the hour, not by the fur. Brightness is a direction, for example [1, 1, 1]. Take that part out of every photo and the rest speaks about colour.¦Trạm cứu hộ so ảnh mèo bằng ba con số màu. Ảnh chụp giữa trưa thì cả ba số đều sáng hơn, nên hệ thống gom ảnh theo giờ chụp thay vì theo màu lông. Độ sáng là một hướng, ví dụ [1, 1, 1]. Bỏ phần đó khỏi mọi tấm ảnh thì phần còn lại mới nói về màu.',
    spec: ['`photos` is a list of vectors. `direction` is one vector of the same length and is not all zeros.¦`photos` là danh sách các vector. `direction` là một vector dài bằng chúng và không phải toàn số 0.',
      'For each photo v compute t = (v · d) / (d · d), where d is `direction`, and replace v by v - t·d. The dot means "multiply matching numbers and add".¦Với mỗi tấm v, bạn tính t = (v · d) / (d · d), trong đó d là `direction`, rồi thay v bằng v - t·d. Dấu chấm nghĩa là "nhân các số cùng vị trí rồi cộng".',
      'Return the new list of vectors, all floats, in the same order. Do not change `photos`. An empty list gives `[]`.¦Bạn trả về danh sách vector mới, toàn số thực, giữ nguyên thứ tự. Đừng sửa `photos`. Danh sách rỗng thì trả `[]`.',
      'By hand: [5, 6, 7] without [1, 1, 1] has t = 18 / 3 = 6, so it becomes [-1, 0, 1].¦Tính tay: bỏ [1, 1, 1] khỏi [5, 6, 7] thì t = 18 / 3 = 6, còn lại [-1, 0, 1].'],
    ham: 'remove_direction(photos, direction)',
    giai: `
bottom = sum(d * d for d in direction)
cleaned = []
for v in photos:
    t = sum(x * d for x, d in zip(v, direction)) / bottom
    cleaned.append([x - t * d for x, d in zip(v, direction)])
return cleaned`,
    ca: [['[[5, 6, 7], [2, 2, 2]], [1, 1, 1]', '[[-1.0, 0.0, 1.0], [0.0, 0.0, 0.0]]'], ['[[8, 9, 10]], [2, 2, 2]', '[[-1.0, 0.0, 1.0]]', 'A brighter photo of the same cat gives the same rest.¦Ảnh sáng hơn của cùng con mèo cho ra cùng phần còn lại.'], ['[[1, 3], [4, 0]], [1, -1]', '[[2.0, 2.0], [2.0, 2.0]]'], ['[], [1, 2]', '[]'],
      ['=(lambda P: (remove_direction(P, [0, 2]), P))([[1, 5]])', '([[1.0, 0.0]], [[1, 5]])', 'The second part is your input after the call. It must stay the same.¦Phần thứ hai là dữ liệu của bạn sau lời gọi. Nó phải còn nguyên.']],
    sai: [['Each photo has its own t.¦Mỗi tấm ảnh có t của riêng nó.', 'zip(v, direction)) / bottom', 'zip(photos[0], direction)) / bottom'],
      ['Subtract t times the direction, not t itself.¦Bạn trừ t nhân với hướng, đừng trừ mỗi t.', 'x - t * d for', 'x - t for'],
      ['Divide by d · d, the squared length of the direction.¦Bạn chia cho d · d, tức bình phương độ dài của hướng.', ') / bottom', ') / len(direction)']],
    khac: `
import math
n = math.sqrt(sum(d * d for d in direction))
unit = [d / n for d in direction]
def rest(v):
    s = math.fsum(x * u for x, u in zip(v, unit))
    return [x - s * u for x, u in zip(v, unit)]
return [rest(v) for v in photos]`,
    goiY: 'Clean one photo first. When it works, put it inside a loop.¦Bạn làm sạch một tấm trước. Chạy đúng rồi mới đưa vào vòng lặp.',
    gt: '[5, 6, 7] and [8, 9, 10] end up equal: they differed only in brightness. Running the function a second time changes nothing, because no brightness is left. That is a handy test: a projection done twice equals a projection done once.¦[5, 6, 7] và [8, 9, 10] trở thành như nhau vì chúng chỉ khác độ sáng. Chạy hàm thêm lần nữa thì không có gì đổi, vì đâu còn độ sáng để bỏ. Đó là một phép thử tiện tay: chiếu hai lần cũng như chiếu một lần.',
    mau: 'the same trick removes an unwanted direction from embeddings, for example the writer or the camera. It removes only what lies on that one line, so always check what is left.¦mẹo này dùng để bỏ một hướng không mong muốn khỏi embedding, ví dụ người viết hay loại máy ảnh. Nó chỉ bỏ được phần nằm trên đúng một đường đó, nên lúc nào cũng phải kiểm phần còn lại.',
  }),
  viet({
    ten: 'Which fabric is this scrap from?¦Mảnh vải vụn này từ cây nào?',
    mo: `A tailor finds a scrap of cloth and measures it: thread count, warmth, shine. She asks three things about the rolls in her shop.
1. Which roll is nearest? Subtract position by position, square, add, take the square root. From [3, 4] to [4, 3] that is √(1 + 1) ≈ 1.41. Small means near.
2. Which roll has the most similar proportions, no matter how large its numbers are? For example, [6, 8] has the same proportions as [3, 4], only doubled. Multiply the numbers in the same positions and add: this is the dot product, written \`q · a\`. Then divide by the length of q and by the length of a. The length is the root of the sum of squares: [3, 4] has length 5. The result is the cosine, and 1 is the best value.
3. How much of the scrap is left over when you subtract the winner of question 2? You may first multiply the numbers of that roll by any number t. The best choice, the one that leaves the least, is \`t = (q · a) / (a · a)\`. What is left is \`r = q - t × a\`, position by position. The answer is the length of r: 0 means that nothing is left.
Example with the scrap q = [3, 4] and the roll a = [6, 8]: q · a = 18 + 32 = 50, the cosine is 50 / (5 × 10) = 1, t = 50 / 100 = 0.5, and r = [3 - 3, 4 - 4] = [0, 0].¦
Chị thợ may nhặt được một mảnh vải vụn rồi đo: mật độ sợi, độ ấm, độ bóng. Chị muốn hỏi ba điều về các cây vải trong tiệm.
1. Cây nào gần nhất? Bạn trừ từng vị trí, bình phương, cộng lại, lấy căn bậc hai. Từ [3, 4] tới [4, 3] là √(1 + 1) ≈ 1,41. Càng nhỏ càng gần.
2. Cây nào có tỷ lệ giống nhất, bất kể các con số của nó lớn hay nhỏ? Chẳng hạn [6, 8] có cùng tỷ lệ với [3, 4], chỉ là gấp đôi. Bạn nhân các số cùng vị trí rồi cộng lại: đó là tích vô hướng, viết là \`q · a\`. Sau đó chia cho độ dài của q và độ dài của a. Độ dài là căn của tổng các bình phương: [3, 4] dài 5. Kết quả gọi là cosine, tốt nhất là 1.
3. Lấy mảnh vụn trừ đi cây thắng ở câu 2 thì còn thừa bao nhiêu? Trước khi trừ, bạn được nhân các số của cây vải với một số t tuỳ ý. Cách chọn tốt nhất, để thừa ít nhất, là \`t = (q · a) / (a · a)\`. Phần còn thừa là \`r = q - t × a\`, trừ theo từng vị trí. Câu trả lời là độ dài của r: bằng 0 nghĩa là chẳng còn thừa gì.
Ví dụ với mảnh vụn q = [3, 4] và cây vải a = [6, 8]: q · a = 18 + 32 = 50, cosine là 50 / (5 × 10) = 1, t = 50 / 100 = 0,5 và r = [3 - 3, 4 - 4] = [0, 0].`,
    spec: ['`scrap` is a list of numbers, the q above. `rolls` is a non-empty dict from a name to a list of the same length. No list is all zeros, and there are no ties in the tests.¦`scrap` là danh sách số, chính là q ở trên. `rolls` là dict không rỗng từ tên cây vải tới một danh sách dài bằng `scrap`. Không có danh sách nào toàn số 0, và bộ chấm không có trường hợp bằng nhau.',
      '`near` is the name that answers question 1, the smallest distance.¦`near` là tên trả lời câu 1, tức khoảng cách nhỏ nhất.',
      '`same_way` is the name that answers question 2, the largest cosine.¦`same_way` là tên trả lời câu 2, tức cosine lớn nhất.',
      '`left` answers question 3: the length of r for the roll `same_way`, a float. Return `(near, same_way, left)`.¦`left` trả lời câu 3: độ dài của r tính với cây vải `same_way`, kiểu số thực. Bạn trả `(near, same_way, left)`.'],
    ham: 'match_scrap(scrap, rolls)', dai: true,
    giai: `
from math import sqrt
def dot(a, b):
    return sum(x * y for x, y in zip(a, b))
def gap(name):
    d = [x - y for x, y in zip(scrap, rolls[name])]
    return dot(d, d)
def cosine(name):
    a = rolls[name]
    return dot(scrap, a) / sqrt(dot(a, a) * dot(scrap, scrap))
near = min(rolls, key=gap)
same_way = max(rolls, key=cosine)
a = rolls[same_way]
t = dot(scrap, a) / dot(a, a)
r = [q - t * x for q, x in zip(scrap, a)]
return near, same_way, sqrt(dot(r, r))`,
    ca: [["[3, 4], {'silk': [6, 8], 'wool': [4, 3]}", "('wool', 'silk', 0.0)", 'Silk is the scrap times 2, so nothing is left after the projection.¦Lụa bằng mảnh vụn nhân 2 nên chiếu xong không còn thừa gì.'],
      ["[2, 2], {'linen': [2, 0], 'jute': [9, 1]}", "~('linen', 'jute', 1.7669044172)"],
      ["[1, 2], {'denim': [9, 1], 'tulle': [2, 4], 'cotton': [1, 1]}", "('cotton', 'tulle', 0.0)", 'Denim has the largest dot product only because it is long.¦Vải bò có tích vô hướng lớn nhất chỉ vì vector của nó dài.'],
      ["[5, 0, 5], {'felt': [1, 0, 0]}", "('felt', 'felt', 5.0)"],
      ["[1, 2, 2], {'x': [2, 2, 1], 'y': [-1, -2, -2], 'z': [10, 20, 16]}", "~('x', 'z', 0.3253000243)"]],
    sai: [['The closest roll has the smallest distance.¦Cây vải gần nhất có khoảng cách nhỏ nhất.', 'min(rolls, key=gap)', 'max(rolls, key=gap)'],
      ['Cosine divides by the length of each roll. The plain dot product prefers long vectors.¦Cosine phải chia cho độ dài từng cây vải. Tích vô hướng để nguyên sẽ thiên vị vector dài.', 'key=cosine', 'key=lambda n: dot(scrap, rolls[n])'],
      ['Project on the winner of the second ruler.¦Bạn chiếu lên món thắng ở thước thứ hai.', 'a = rolls[same_way]', 'a = rolls[near]']],
    khac: `
import math
q = scrap
nq = math.hypot(*q)
table = {}
for name, a in rolls.items():
    cos = sum(x * y for x, y in zip(q, a)) / math.hypot(*a) / nq
    table[name] = (math.dist(q, a), cos)
near = sorted(table, key=lambda n: table[n][0])[0]
way = sorted(table, key=lambda n: table[n][1])[-1]
# the rest has squared length |q|^2 - (q . unit)^2
reach = sum(x * y for x, y in zip(q, rolls[way])) / math.hypot(*rolls[way])
return near, way, math.sqrt(max(0.0, nq * nq - reach * reach))`,
    goiY: 'Write one helper for the dot product. Everything else in this task is built from it.¦Bạn viết một hàm con tính tích vô hướng. Mọi thứ còn lại trong đề đều ghép từ nó.',
    tip: 'Solve the three answers one after another and check each on paper.¦Bạn làm lần lượt ba câu trả lời và thử từng câu trên giấy.',
    gt: 'Wool is the nearest point, silk has exactly the same proportions. Which one she needs depends on the question: a roll of the same weight, or the same recipe woven thicker? The part left over tells how good the second match really is.¦Len là điểm gần nhất, còn lụa có tỷ lệ y hệt. Chị cần cái nào là tuỳ câu hỏi: cây vải cùng độ dày, hay cùng công thức mà dệt dày hơn? Phần còn thừa cho biết kết quả của thước thứ hai khớp tới đâu.',
    mau: 'a vector database asks you to choose between these two rulers when you create an index. If the vectors all have length 1, both give the same order.¦cơ sở dữ liệu vector bắt bạn chọn một trong hai cây thước này lúc tạo chỉ mục. Nếu mọi vector đều dài đúng 1 thì hai thước cho cùng thứ tự.',
  }));
