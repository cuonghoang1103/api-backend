import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-8-7-xac-suat-chuoi',
  doc({
    ten: 'A music box with four tones¦Chiếc hộp nhạc bốn nốt',
    mo: 'Somebody listened to an old music box and counted which tone follows which. After "do" came "re" 3 times and "mi" once.\nThe chance of a tone after a given tone is its count divided by the sum of that row. The chance of a whole tune is a chain: chance of the second tone after the first, times chance of the third after the second, and so on. Here the first tone is given, so it costs nothing.¦Có người nghe chiếc hộp nhạc cũ rồi đếm xem nốt nào theo sau nốt nào. Sau "do" có "re" 3 lần và "mi" một lần.\nKhả năng của một nốt đứng sau nốt cho trước là số đếm chia cho tổng của hàng đó. Khả năng của cả giai điệu là một chuỗi: khả năng nốt thứ hai sau nốt thứ nhất, nhân khả năng nốt thứ ba sau nốt thứ hai, cứ thế tiếp. Ở đây nốt đầu đã cho sẵn nên không tính.',
    setup: "after = {\n    'do': {'re': 3, 'mi': 1},\n    're': {'do': 2, 'mi': 2},\n}\n\ndef chance(first, second):\n    row = after[first]\n    return row[second] / sum(row.values())",
    hoi: ["chance('do', 're')", "chance('do', 're') * chance('re', 'mi')", "sum(chance('re', t) for t in after['re'])"], dap: ['0.75', '0.375', '1.0'],
    sai: [['Divide by the 4 tones that came after "do".¦Bạn chia cho 4 nốt đã đứng sau "do".', 0, '0.375'], ['Multiply the two steps: 0.75 × 0.5.¦Bạn nhân hai bước: 0,75 × 0,5.', 1, '1.25'], ['Some tone always follows, so a full row adds up to 1.¦Lúc nào cũng có một nốt theo sau nên cả hàng cộng lại bằng 1.', 2, '0.5']],
    goiY: 'Write the row sums next to the table: 4 for "do" and 4 for "re".¦Bạn ghi tổng hàng cạnh bảng: 4 cho "do" và 4 cho "re".',
    gt: 'Every further step multiplies by a number of at most 1, so long tunes always have tiny chances. That does not make them wrong or ugly. Only compare tunes of the same length, or use an average per tone.¦Mỗi bước thêm vào là nhân với một số không quá 1, nên giai điệu dài luôn có khả năng bé tí. Như vậy không có nghĩa là nó sai hay dở. Bạn chỉ nên so những giai điệu dài bằng nhau, hoặc dùng trung bình trên mỗi nốt.',
    mau: 'a language model does the same with words. It only looks at more than one word before it chooses the next.¦mô hình ngôn ngữ làm y như vậy với các từ. Nó chỉ khác ở chỗ nhìn lại nhiều hơn một từ trước khi chọn từ kế tiếp.',
  }),
  viet({
    ten: 'The parrot that heard only a few songs¦Con vẹt mới nghe vài bài hát',
    mo: 'A parrot learns which sound follows which by listening to songs. If it never heard "c" after "a", the plain count gives this step the chance 0, and then every song that contains it becomes impossible. After so few songs that is too harsh.\nAdd-one smoothing helps: pretend that every possible next sound was heard one extra time. Chance = (count + 1) / (row sum + number of sounds).¦Con vẹt nghe các bài hát để học xem âm nào theo sau âm nào. Nếu nó chưa từng nghe "c" sau "a" thì đếm thẳng cho bước này khả năng 0, và mọi bài hát có bước đó thành ra không thể xảy ra. Mới nghe vài bài mà kết luận vậy thì khắt khe quá.\nLàm trơn cộng một sẽ giúp: coi như mỗi âm kế tiếp có thể có đều đã được nghe thêm một lần. Khả năng = (số đếm + 1) / (tổng hàng + số loại âm).',
    spec: ['`songs` is a list of strings, `sounds` a non-empty string with all possible sounds, each once. The songs contain no other sounds.¦`songs` là danh sách chuỗi, `sounds` là chuỗi không rỗng chứa mọi âm có thể có, mỗi âm một lần. Các bài hát không có âm nào khác.',
      'Count neighbours inside each song. The end of one song and the beginning of the next are no neighbours.¦Bạn đếm các âm đứng cạnh nhau trong từng bài. Cuối bài này và đầu bài sau không phải là hai âm cạnh nhau.',
      'Return a nested list: row i belongs to sounds[i], and entry j is the smoothed chance that sounds[j] follows. The row sum in the formula is the number of neighbours that start with sounds[i].¦Bạn trả danh sách lồng nhau: hàng i ứng với sounds[i], phần tử j là khả năng đã làm trơn để sounds[j] theo sau. Tổng hàng trong công thức là số cặp cạnh nhau bắt đầu bằng sounds[i].',
      'By hand: the song "aba" with sounds "ab". After a comes b once: [(0 + 1) / (1 + 2), (1 + 1) / (1 + 2)] = [1/3, 2/3].¦Tính tay: bài "aba" với sounds là "ab". Sau a có b một lần: [(0 + 1) / (1 + 2), (1 + 1) / (1 + 2)] = [1/3, 2/3].'],
    ham: 'parrot_table(songs, sounds)',
    giai: `
index = {s: i for i, s in enumerate(sounds)}
size = len(sounds)
counts = [[0] * size for _ in range(size)]
for song in songs:
    for a, b in zip(song, song[1:]):
        counts[index[a]][index[b]] += 1
return [[(c + 1) / (sum(row) + size) for c in row] for row in counts]`,
    ca: [["['aba'], 'ab'", '~[[0.3333333333, 0.6666666667], [0.6666666667, 0.3333333333]]'], ["['abab', 'bb'], 'ab'", '[[0.25, 0.75], [0.5, 0.5]]'], ["['a', 'aac'], 'abc'", '~[[0.4, 0.2, 0.4], [0.3333333333, 0.3333333333, 0.3333333333], [0.3333333333, 0.3333333333, 0.3333333333]]', 'The parrot never heard anything after b. Then all sounds are equally likely.¦Con vẹt chưa nghe gì sau b bao giờ. Khi đó mọi âm có khả năng như nhau.'],
      ["[], 'ab'", '[[0.5, 0.5], [0.5, 0.5]]'], ["['ab', 'ab'], 'ab'", '[[0.25, 0.75], [0.5, 0.5]]', 'The b at the end of the first song and the a at the start of the second are no neighbours.¦Âm b cuối bài đầu và âm a đầu bài sau không đứng cạnh nhau.']],
    sai: [['Add the number of sounds below, not 1.¦Ở mẫu số, bạn cộng số loại âm chứ không cộng 1.', '(sum(row) + size)', '(sum(row) + 1)'],
      ['The row is the first sound, the column the sound that follows.¦Hàng là âm đứng trước, cột là âm theo sau.', 'counts[index[a]][index[b]] += 1', 'counts[index[b]][index[a]] += 1'],
      ['Songs are separate.¦Các bài hát tách rời nhau.', 'for song in songs:', "for song in [''.join(songs)]:"]],
    khac: `
from collections import Counter
pairs = Counter(song[i:i + 2] for song in songs for i in range(len(song) - 1))
table = []
for a in sounds:
    row = [pairs[a + b] + 1 for b in sounds]
    table.append([v / sum(row) for v in row])
return table`,
    goiY: 'First print the plain counts. Then add 1 to every cell and divide each row by its new sum.¦Bạn in số đếm thô trước. Sau đó cộng 1 vào mỗi ô rồi chia từng hàng cho tổng mới của nó.',
    gt: 'Adding 1 to each cell raises the row sum by the number of sounds, so every row still adds up to 1. With much data the extra 1 hardly matters, with little data it keeps the parrot modest.¦Cộng 1 vào mỗi ô thì tổng hàng tăng thêm đúng bằng số loại âm, nên hàng nào cộng lại cũng vẫn bằng 1. Dữ liệu nhiều thì con số 1 thêm vào chẳng đáng kể, dữ liệu ít thì nó giữ cho con vẹt khiêm tốn.',
    mau: 'count-based language models and Naive Bayes both use this trick, where it is called alpha = 1. Neural models avoid the zero in another way: softmax never gives exactly 0 in theory.¦mô hình ngôn ngữ đếm cặp và Naive Bayes đều dùng mẹo này, ở đó nó mang tên alpha = 1. Mô hình nơ-ron tránh số 0 bằng cách khác: về lý thuyết, softmax không bao giờ cho đúng 0.',
  }),
  viet({
    ten: 'How surprised is the night radio?¦Đài phát thanh đêm ngạc nhiên cỡ nào?',
    mo: 'A radio program guesses the next word of a speaker. For each word that was really spoken you know the chance the program had given it. Good programs give high chances to what really happens.\nPerplexity sums this up in one number: between how many equally likely words did the program hesitate on average? If it always gave 1/8, the perplexity is 8. The formula: take the average of log(chance) over all words, turn the sign around, and apply exp.¦Một chương trình của đài đoán từ kế tiếp của người nói. Với mỗi từ được nói ra thật, bạn biết chương trình đã cho nó khả năng bao nhiêu. Chương trình giỏi cho khả năng cao với những gì thật sự xảy ra.\nPerplexity gom lại thành một con số: trung bình chương trình phân vân giữa bao nhiêu từ có khả năng như nhau? Nếu lúc nào nó cũng cho 1/8 thì perplexity là 8. Công thức: lấy trung bình của log(khả năng) trên mọi từ, đổi dấu, rồi áp exp.',
    spec: ['`speeches` is a list of speeches. Each is a list of chances between 0 and 1, one per spoken word. A speech may be empty, but there is at least one word in total.¦`speeches` là danh sách bài nói. Mỗi bài là danh sách khả năng từ 0 tới 1, mỗi từ đã nói một số. Có thể có bài rỗng, nhưng tổng cộng có ít nhất một từ.',
      'Every word counts the same, whichever speech it belongs to: pool all words before you average.¦Từ nào cũng nặng như nhau, dù thuộc bài nào: bạn gom hết các từ lại rồi mới lấy trung bình.',
      'If any chance is 0, the program had called something impossible that really happened, and no finite number describes that. Return `None` then.¦Nếu có khả năng bằng 0, tức là chương trình đã cho rằng một chuyện không thể xảy ra mà nó lại xảy ra. Không số hữu hạn nào tả được điều đó, nên bạn trả `None`.',
      'Return the perplexity as a float. By hand: chances 1/2 and 1/8. The logs average to log(1/4), because 1/2 × 1/8 = 1/16 and the square root of 1/16 is 1/4. So the perplexity is 4.¦Bạn trả perplexity, kiểu số thực. Tính tay: khả năng 1/2 và 1/8. Trung bình logarit là log(1/4), vì 1/2 × 1/8 = 1/16 và căn bậc hai của 1/16 là 1/4. Vậy perplexity bằng 4.'],
    ham: 'perplexity(speeches)',
    giai: `
from math import exp, log
words = [p for speech in speeches for p in speech]
if 0 in words:
    return None
return exp(-sum(log(p) for p in words) / len(words))`,
    ca: [['[[0.5, 0.125]]', '~4.0'], ['[[0.5], [0.125, 0.125, 0.125]]', '~5.6568542495', 'Three of the four words are hard. Averaging one result per speech would give 4 and hide that.¦Ba trong bốn từ là khó. Lấy trung bình mỗi bài một kết quả thì ra 4 và che mất điều đó.'], ['[[1.0], [], [0.25, 0.25]]', '~2.5198420998'],
      ['[[0.9, 0.0], [0.5]]', 'None', 'One impossible word that happened ruins everything.¦Chỉ một từ "không thể" mà lại xảy ra là hỏng tất cả.'], ['[[0.1] * 400]', '~10.0', 'Do not multiply 400 small numbers. The product becomes 0.¦Bạn đừng nhân 400 số nhỏ. Tích sẽ thành 0.']],
    sai: [['Pool the words first.¦Bạn gom các từ lại trước.', 'return exp(-sum(log(p) for p in words) / len(words))', 'full = [s for s in speeches if s]\nreturn exp(-sum(sum(log(p) for p in s) / len(s) for s in full) / len(full))'],
      ['Turn the sign around before exp.¦Bạn đổi dấu trước khi áp exp.', 'exp(-sum', 'exp(sum'],
      ['Divide by the number of words.¦Bạn chia cho số từ.', ' / len(words))', ')']],
    khac: `
import math
from itertools import chain
flat = list(chain.from_iterable(speeches))
if min(flat) == 0:
    return None
# the same in bits: 2 to the power of the average surprise
bits = math.fsum(-math.log2(p) for p in flat) / len(flat)
return 2.0 ** bits`,
    goiY: 'Put all chances into one flat list, then use the formula once.¦Bạn dồn mọi khả năng vào một danh sách phẳng rồi dùng công thức một lần.',
    gt: 'exp and log belong together: with the natural logarithm use exp, with base 2 use a power of 2. Mixing them gives a number that looks reasonable and is wrong.¦exp và log phải đi thành cặp: logarit tự nhiên thì dùng exp, cơ số 2 thì dùng luỹ thừa của 2. Trộn lẫn hai loại sẽ ra con số trông hợp lý mà sai.',
    mau: 'language models are compared with this number, on the same text and with the same way of cutting words. A perplexity of 10 is only good or bad next to another model.¦người ta so các mô hình ngôn ngữ bằng con số này, trên cùng một văn bản và cùng cách cắt từ. Perplexity 10 là tốt hay xấu thì phải đặt cạnh một mô hình khác mới biết.',
  }),
  viet({
    ten: 'Whose recipe card is this?¦Tấm thẻ công thức này của ai?',
    mo: 'A recipe card without a name lies in the kitchen of two bakers. You know older cards of both. One baker always bakes right after mixing, the other lets the dough rest. The order of the steps gives them away.\nYou combine the whole chapter: count which step follows which for each baker, smooth the counts, chain the chances of the unknown card, and let Bayes weigh the bakers.¦Trong bếp của hai người thợ có một tấm thẻ công thức không ghi tên. Bạn có những thẻ cũ của cả hai. Người này trộn xong là nướng ngay, người kia để bột nghỉ. Thứ tự các bước làm lộ chủ nhân.\nBạn ghép cả chương lại: với mỗi người, đếm bước nào theo sau bước nào, làm trơn số đếm, nối các khả năng của tấm thẻ lạ thành chuỗi, rồi để Bayes cân hai người.',
    spec: ['`cards[baker]` is a list of cards, and a card is a list of steps (strings). `priors[baker]` is the usual share of cards from this baker, above 0. `size` is the number of different steps that exist in this kitchen.¦`cards[baker]` là danh sách thẻ, mỗi thẻ là danh sách các bước (chuỗi). `priors[baker]` là tỷ lệ thẻ thường ngày của người đó, lớn hơn 0. `size` là số loại bước khác nhau có trong căn bếp này.',
      'For one baker, the chance that step b follows step a is (number of times b follows a on his cards + 1) / (number of times any step follows a on his cards + size).¦Với một người, khả năng bước b theo sau bước a là (số lần b theo sau a trên các thẻ của người đó + 1) / (số lần có bước bất kỳ theo sau a trên các thẻ của người đó + size).',
      'The score of a baker is log(prior) plus the logs of these chances for all neighbouring steps of the unknown card `note`. The first step has no step before it and adds nothing.¦Điểm của một người là log(prior) cộng logarit của các khả năng này cho mọi cặp bước cạnh nhau trên thẻ lạ `note`. Bước đầu không có bước nào đứng trước nên không cộng gì.',
      'Return a dict baker → share. The shares are above or equal to 0 and add up to 1: subtract the largest score, apply exp, divide by the sum. By hand: Mai has the card [mix, bake], Tom has [mix, rest, bake], both priors are 0.5, size 3, note [mix, bake]. Mai: (1 + 1) / (1 + 3) = 0.5. Tom: (0 + 1) / (1 + 3) = 0.25. Shares: 2/3 and 1/3.¦Bạn trả dict từ tên người tới tỷ lệ. Các tỷ lệ không âm và cộng lại bằng 1: trừ điểm lớn nhất, áp exp, chia cho tổng. Tính tay: Mai có thẻ [mix, bake], Tom có [mix, rest, bake], hai prior đều 0,5, size 3, note là [mix, bake]. Mai: (1 + 1) / (1 + 3) = 0,5. Tom: (0 + 1) / (1 + 3) = 0,25. Tỷ lệ: 2/3 và 1/3.'],
    ham: 'who_wrote(cards, priors, note, size)', dai: true,
    truoc: "\nCARDS = {'Mai': [['mix', 'bake']], 'Tom': [['mix', 'rest', 'bake']]}\ndef ask(mai, tom, note):\n    r = who_wrote(CARDS, {'Mai': mai, 'Tom': tom}, note, 3)\n    return [r['Mai'], r['Tom']]\n",
    may: ["who_wrote({'Mai': [['mix', 'bake']], 'Tom': [['mix', 'rest', 'bake']]}, {'Mai': 0.5, 'Tom': 0.5}, ['mix', 'bake'], 3)['Mai']", '~0.6666666667'],
    giai: `
from math import exp, log
scores = {}
for baker, old in cards.items():
    pairs = [(a, b) for card in old for a, b in zip(card, card[1:])]
    score = log(priors[baker])
    for a, b in zip(note, note[1:]):
        row = sum(1 for x, _ in pairs if x == a)
        score += log((pairs.count((a, b)) + 1) / (row + size))
    scores[baker] = score
top = max(scores.values())
weights = {k: exp(s - top) for k, s in scores.items()}
total = sum(weights.values())
return {k: w / total for k, w in weights.items()}`,
    ca: [["=ask(0.5, 0.5, ['mix', 'bake'])", '~[0.6666666667, 0.3333333333]'], ["=ask(0.5, 0.5, ['mix', 'rest', 'bake'])", '~[0.25, 0.75]', 'After "rest" Tom has one example, Mai has none: 2/4 against 1/3.¦Sau "rest", Tom có một ví dụ, Mai không có: 2/4 so với 1/3.'],
      ["=ask(0.9, 0.1, ['mix', 'rest'])", '~[0.8181818182, 0.1818181818]', 'The step points to Tom, but nearly all cards come from Mai.¦Bước này chỉ về phía Tom, nhưng gần như mọi thẻ đều của Mai.'],
      ["=ask(0.2, 0.8, ['mix'])", '~[0.2, 0.8]', 'A single step has no neighbours, so only the usual shares speak.¦Chỉ có một bước thì không có cặp nào, nên chỉ còn tỷ lệ thường ngày lên tiếng.'], ["=ask(0.5, 0.5, ['mix', 'bake'] * 900)", '~[1.0, 0.0]', 'A long card. Use logs, otherwise you divide 0 by 0.¦Thẻ rất dài. Bạn dùng logarit, nếu không sẽ phải chia 0 cho 0.']],
    sai: [['Include the usual share of each baker.¦Bạn tính cả tỷ lệ thường ngày của từng người.', 'score = log(priors[baker])', 'score = 0.0'],
      ['Smooth the counts: + 1 above, + size below.¦Bạn làm trơn số đếm: + 1 ở trên, + size ở dưới.', '(row + size)', '(row + 1)'],
      ['The row sum counts the steps that follow a, not all pairs.¦Tổng hàng chỉ đếm các bước đứng sau a, không phải mọi cặp.', 'sum(1 for x, _ in pairs if x == a)', 'len(pairs)'],
      ['The shares must add up to 1.¦Các tỷ lệ phải cộng lại bằng 1.', 'k: w / total', 'k: w']],
    khac: `
import math
from collections import Counter
def learn(old):
    follow, start = Counter(), Counter()
    for card in old:
        for i in range(1, len(card)):
            follow[card[i - 1], card[i]] += 1
            start[card[i - 1]] += 1
    return lambda a, b: math.log(follow[a, b] + 1) - math.log(start[a] + size)
names = list(cards)
logs = []
for name in names:
    step = learn(cards[name])
    logs.append(math.log(priors[name]) + math.fsum(step(note[i], note[i + 1]) for i in range(len(note) - 1)))
return {n: 1 / math.fsum(math.exp(min(other - mine, 700)) for other in logs) for n, mine in zip(names, logs)}`,
    goiY: 'Solve it for one baker and one pair of steps first: you should get 0.5 for Mai in the example.¦Bạn làm trước cho một người và một cặp bước: với Mai trong ví dụ, bạn phải ra 0,5.',
    tip: 'Print the scores before exp. They are negative; the difference between them decides.¦Bạn in các điểm trước khi áp exp. Chúng là số âm; chênh lệch giữa chúng mới quyết định.',
    gt: 'Counting, smoothing, a chain of chances and Bayes: four small tools, one detective. The third test shows how a strong usual share can beat a clue, exactly as with the oysters.¦Đếm, làm trơn, chuỗi khả năng và Bayes: bốn công cụ nhỏ ghép thành một thám tử. Ca thứ ba cho thấy tỷ lệ thường ngày mạnh có thể thắng cả manh mối, y như chuyện ngọc trai.',
    mau: 'before neural networks, spelling correction, speech recognition and language detection were built from precisely these parts. They still serve as a quick baseline.¦trước thời mạng nơ-ron, sửa chính tả, nhận dạng giọng nói và đoán ngôn ngữ đều được ghép từ đúng các phần này. Ngày nay chúng vẫn là mốc so sánh nhanh gọn.',
  }));
