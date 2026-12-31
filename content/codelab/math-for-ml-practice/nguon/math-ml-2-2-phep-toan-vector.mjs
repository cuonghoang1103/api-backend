import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-2-2-phep-toan-vector',
  doc({
    ten: 'Two buckets of paint¦Hai xô sơn',
    mo: `A painter writes each bucket as a vector: litres of red, litres of blue. Pouring two buckets together is vector addition: red with red, blue with blue. Using half a bucket is multiplying the vector by a number: every part gets the same factor.
Python lists do something else with +. They join end to end, and nobody warns you.¦Bác thợ sơn viết mỗi xô thành một vector: số lít đỏ, số lít xanh. Đổ hai xô vào nhau là cộng vector: đỏ với đỏ, xanh với xanh. Lấy nửa xô là nhân vector với một con số: phần nào cũng nhân cùng số đó.
Danh sách của Python lại hiểu dấu + theo kiểu khác. Nó nối đuôi hai danh sách, và không ai báo cho bạn biết.`,
    setup: `
a = [2, 6]
b = [1, 3]

joined = a + b
mixed = [x + y for x, y in zip(a, b)]
half = [0.5 * x for x in a]`,
    hoi: ['joined', 'mixed', 'half == [float(x) for x in b]'],
    dap: ['[2, 6, 1, 3]', '[3, 9]', 'True'],
    sai: [['Between two lists, + joins them.¦Giữa hai danh sách, dấu + là nối đuôi.', 0, '[3, 9]'],
      ['Half of [2, 6] is [1.0, 3.0], the same as b.¦Một nửa của [2, 6] là [1.0, 3.0], đúng bằng b.', 2, 'False']],
    goiY: 'Ask what each line builds: a longer list, or a new number at each position?¦Bạn hỏi mỗi dòng tạo ra gì: một danh sách dài hơn, hay một con số mới ở từng vị trí?',
    gt: 'joined has 4 numbers, which makes no sense as paint. mixed adds red to red and blue to blue. Half of a equals b, so the two buckets have the same shade: mixing them can never give a new colour.¦joined có 4 con số, xét về sơn thì vô nghĩa. mixed cộng đỏ với đỏ, xanh với xanh. Một nửa của a bằng đúng b, nên hai xô cùng một sắc: trộn thế nào cũng không ra màu mới.',
    mau: 'numpy arrays add position by position, lists join. A list that slips into the code where an array was expected gives a vector of the wrong length.¦mảng numpy cộng theo từng vị trí, còn danh sách thì nối đuôi. Một danh sách lọt vào chỗ đáng lẽ là mảng sẽ cho ra vector sai độ dài.',
  }),
  viet({
    ten: 'Mixing glaze for a tea set¦Pha men cho bộ ấm trà',
    mo: 'A potter mixes a new glaze from base glazes. Each base is a vector of minerals per kilogram. Taking 2 kg of the first and 0.5 kg of the second gives \`2·v₁ + 0.5·v₂\`. This "multiply each vector by its own number, then add" is called a linear combination, and it is the most common sentence in linear algebra.¦Người thợ gốm pha men mới từ các men gốc. Mỗi men gốc là một vector ghi lượng khoáng trong một ki-lô-gam. Lấy 2 kg men thứ nhất và 0,5 kg men thứ hai thì được \`2·v₁ + 0.5·v₂\`. Kiểu "nhân mỗi vector với con số của riêng nó rồi cộng lại" gọi là tổ hợp tuyến tính, câu nói hay gặp nhất của đại số tuyến tính.',
    spec: ['`amounts` is a list of k numbers. `bases` is a list of k vectors, all with the same length. k is at least 1.¦`amounts` là danh sách k con số. `bases` là danh sách k vector dài bằng nhau. k ít nhất bằng 1.',
      'Return amounts[0]·bases[0] + amounts[1]·bases[1] + … as a list of floats, one number per position.¦Bạn trả về amounts[0]·bases[0] + amounts[1]·bases[1] + … dưới dạng danh sách số thực, mỗi vị trí một con số.',
      'Do not change `amounts` or `bases`.¦Bạn giữ nguyên `amounts` và `bases`, đừng sửa gì trong đó.',
      'By hand: 2·[1, 0] + 0.5·[4, 6] = [4, 3].¦Tính tay: 2·[1, 0] + 0,5·[4, 6] = [4, 3].'],
    ham: 'combine(amounts, bases)', de: true,
    giai: `
result = [0.0] * len(bases[0])
for c, base in zip(amounts, bases):
    for j in range(len(base)):
        result[j] += c * base[j]
return result`,
    ca: [['[2, 0.5], [[1, 0], [4, 6]]', '[4.0, 3.0]'], ['[1, -1, 2], [[5, 5, 1], [2, 0, 1], [0, 1, 1]]', '[3.0, 7.0, 2.0]', 'Every base has 3 numbers, so the result has 3 as well.¦Men gốc nào cũng có 3 con số nên kết quả cũng có 3.'], ['[0, 0], [[9, 9], [1, 2]]', '[0.0, 0.0]'],
      ['=(lambda B: (combine([3, 1], B), B))([[1, 2], [10, 20]])', '([13.0, 26.0], [[1, 2], [10, 20]])', 'The second part shows your input after the call. It must look the same as before.¦Phần thứ hai là dữ liệu của bạn sau lời gọi. Nó phải y như lúc đầu.']],
    sai: [['Each vector is multiplied by its own number.¦Mỗi vector nhân với con số của riêng nó.', 'c * base[j]', 'amounts[0] * base[j]'],
      ['Start from a new list of zeros. Otherwise you write into the first base.¦Bạn bắt đầu từ một danh sách số 0 mới, nếu không sẽ ghi đè lên men gốc đầu tiên.', 'result = [0.0] * len(bases[0])', 'result = bases[0]'],
      ['Add over the vectors, not only the last one.¦Bạn cộng dồn qua các vector, đừng chỉ giữ cái cuối.', 'result[j] += c', 'result[j] = c']],
    khac: `
answer = []
for column in zip(*bases):
    answer.append(float(sum(c * x for c, x in zip(amounts, column))))
return answer`,
    goiY: 'Take one position, for example the first mineral, and add its share from every base.¦Bạn xét một vị trí, ví dụ khoáng thứ nhất, rồi cộng phần góp của từng men gốc.',
    gt: 'Every glaze you can reach is a linear combination of the bases. All the points you can reach are called their span. If no base contains cobalt, no amounts will ever produce a blue one.¦Màu men nào bạn pha được cũng là một tổ hợp tuyến tính của các men gốc. Toàn bộ những gì pha được gọi là span của chúng. Nếu không men gốc nào có cô-ban thì pha kiểu gì cũng không ra men xanh.',
    mau: 'a matrix times a vector is exactly this: the vector holds the amounts and the columns are the bases. One layer of a network mixes its columns for you.¦ma trận nhân vector chính là việc này: vector chứa liều lượng, còn các cột là men gốc. Một tầng của mạng pha trộn các cột hộ bạn.',
  }),
  viet({
    ten: 'Puppy is to dog as kitten is to…¦Chó con với chó, mèo con với gì?',
    mo: `A picture book app turns words into vectors, and words with a similar meaning sit close together. Vector arithmetic then answers riddles: "dog is to puppy as cat is to what?" Take \`puppy - dog + cat\`: remove "dog", keep the idea of "young", add "cat". The answer is the word closest to that point.
There is a trap. The closest word is very often one of the three words you typed, so the app must skip them.¦Một ứng dụng truyện tranh đổi từ ngữ thành vector, từ nào nghĩa gần nhau thì nằm gần nhau. Phép tính vector giải được câu đố: "chó đi với chó con thì mèo đi với gì?" Bạn lấy \`puppy - dog + cat\`: bỏ phần "chó", giữ lại ý "còn nhỏ", thêm phần "mèo". Đáp án là từ nằm gần điểm đó nhất.
Có một cái bẫy. Từ gần nhất rất hay là một trong ba từ bạn vừa gõ, nên ứng dụng phải bỏ qua chúng.`,
    spec: ['`words` is a dict from a word to its vector, a list of ints. All vectors have the same length, and the dict has at least 4 words.¦`words` là dict từ một từ tới vector của nó, là danh sách số nguyên. Các vector dài bằng nhau, và dict có ít nhất 4 từ.',
      '`a`, `b`, `c` are three different words in the dict. The target is words[b] - words[a] + words[c], position by position.¦`a`, `b`, `c` là ba từ khác nhau trong dict. Điểm đích là words[b] - words[a] + words[c], tính theo từng vị trí.',
      'Return the word closest to the target, without considering a, b and c. Closeness is the sum of the squared differences, smaller is closer.¦Bạn trả về từ nằm gần đích nhất, không xét a, b và c. Độ gần là tổng bình phương các hiệu, càng nhỏ càng gần.',
      'On a tie take the word that comes first in alphabetical order.¦Bằng nhau thì lấy từ đứng trước theo thứ tự chữ cái.'],
    ham: 'riddle(words, a, b, c)',
    giai: `
target = [y - x + z for x, y, z in zip(words[a], words[b], words[c])]
def distance(word):
    return sum((p - q)**2 for p, q in zip(words[word], target))
rest = [w for w in words if w not in (a, b, c)]
return min(sorted(rest), key=distance)`,
    ca: [["{'dog': [5, 0], 'puppy': [5, 4], 'cat': [1, 0], 'kitten': [1, 6], 'car': [9, 9]}, 'dog', 'puppy', 'cat'", "'kitten'", 'The target is [1, 4]. Which remaining word is closest?¦Đích là [1, 4]. Từ nào còn lại nằm gần nhất?'],
      ["{'hot': [0, 0], 'warm': [1, 0], 'cold': [0, 8], 'cool': [4, 8], 'ice': [0, 12]}, 'hot', 'warm', 'cold'", "'cool'", 'The word cold itself is close to the target, and it must be skipped.¦Chính từ cold cũng nằm gần đích, và bạn phải bỏ qua nó.'],
      ["{'a': [0], 'b': [1], 'c': [5], 'z': [7], 'm': [5]}, 'a', 'b', 'c'", "'m'", 'z and m are equally far from 6.¦z và m cách 6 một khoảng bằng nhau.'],
      ["{'q': [2, 2, 2], 'r': [3, 0, 2], 's': [0, 0, 1], 't': [1, -2, 1], 'u': [0, 0, 0]}, 'q', 'r', 's'", "'t'"]],
    sai: [['Leave out the three words of the riddle.¦Bạn bỏ ba từ có trong câu đố ra ngoài.', '[w for w in words if w not in (a, b, c)]', 'list(words)'],
      ['The target is b minus a plus c.¦Đích là b trừ a cộng c.', 'y - x + z', 'x - y + z'],
      ['The smallest distance wins.¦Khoảng cách nhỏ nhất mới thắng.', 'min(sorted(rest)', 'max(sorted(rest)']],
    khac: `
best = None
for word in words:
    if word == a or word == b or word == c:
        continue
    gap = 0
    for i in range(len(words[word])):
        d = words[word][i] - (words[b][i] - words[a][i] + words[c][i])
        gap += d * d
    if best is None or (gap, word) < best:
        best = (gap, word)
return best[1]`,
    goiY: 'Compute the target on paper first, then the squared distance of each allowed word.¦Bạn tính đích ra giấy trước, rồi tính tổng bình phương khoảng cách của từng từ được phép.',
    gt: 'puppy - dog is [0, 4], a direction that means "young". Adding it to cat gives [1, 4], and kitten at [1, 6] is the nearest free word. In the second call cold is the nearest word of all, which shows why the three inputs are skipped.¦puppy - dog là [0, 4], một hướng mang nghĩa "còn nhỏ". Cộng nó vào cat được [1, 4], và kitten ở [1, 6] là từ gần nhất còn được chọn. Ở lời gọi thứ hai, cold mới là từ gần nhất trong tất cả, vì thế phải bỏ ba từ đầu vào ra.',
    mau: 'word and image embeddings are searched in this way, with hundreds of numbers per vector. The direction learned from a few pairs can also show a bias in the training text.¦người ta tìm kiếm trên embedding của từ và ảnh theo đúng cách này, mỗi vector có hàng trăm con số. Hướng rút ra từ vài cặp từ cũng có thể để lộ thành kiến trong dữ liệu huấn luyện.',
  }));
