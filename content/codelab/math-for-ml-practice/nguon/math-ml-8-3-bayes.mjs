import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-8-3-bayes',
  doc({
    ten: 'Pearls in a thousand oysters¦Ngọc trai trong một nghìn con trai',
    mo: 'Of 1000 oysters 40 hold a pearl. A scanner beeps for 36 of these 40. It also beeps by mistake for 144 of the 960 empty ones. The scanner beeps now. How sure are you that there is a pearl?\nBayes needs no magic here: collect all beeps and see how many of them come from pearls.¦Trong 1000 con trai có 40 con mang ngọc. Máy quét kêu bíp với 36 trong 40 con đó. Nó cũng kêu nhầm với 144 trong 960 con rỗng. Giờ máy vừa kêu. Bạn chắc được bao nhiêu là có ngọc?\nBayes ở đây chẳng có phép màu nào: gom mọi lần kêu lại rồi xem bao nhiêu lần đến từ ngọc.',
    setup: 'pearl, empty = 40, 960\nbeep_pearl, beep_empty = 36, 144',
    hoi: ['beep_pearl / pearl', 'beep_pearl + beep_empty', 'beep_pearl / (beep_pearl + beep_empty)'], dap: ['0.9', '180', '0.2'],
    sai: [['36 of the 40 oysters with a pearl.¦36 trong số 40 con có ngọc.', 0, '0.036'], ['Add the right beeps and the wrong beeps.¦Bạn cộng những lần kêu đúng và những lần kêu nhầm.', 1, '36'], ['0.9 is the chance of a beep when there is a pearl. The question is the other way round.¦0,9 là khả năng máy kêu khi có ngọc. Câu hỏi thì ngược lại.', 2, '0.9']],
    goiY: 'Draw two boxes, pearl and empty, and write the beeps into each.¦Bạn vẽ hai ô, có ngọc và rỗng, rồi ghi số lần kêu vào từng ô.',
    gt: 'The scanner finds 90 % of the pearls, yet a beep means a pearl in only 20 % of the cases. There are so many empty oysters that even a small error rate produces a heap of false beeps.¦Máy tìm ra 90 % số ngọc, vậy mà nghe tiếng bíp thì chỉ 20 % là có ngọc. Con rỗng nhiều tới mức tỷ lệ nhầm nhỏ cũng sinh ra cả đống tiếng bíp sai.',
    mau: 'fraud and disease are rare in the same way. Before you trust an alert, ask how common the thing is among all cases.¦gian lận và bệnh hiếm cũng vậy. Trước khi tin một cảnh báo, bạn hãy hỏi chuyện đó phổ biến tới đâu trong mọi trường hợp.',
  }),
  viet({
    ten: 'Scanning the same oyster again¦Quét lại đúng con trai đó',
    mo: 'A scanner checks an oyster for a pearl. It beeps often when there is one, but sometimes it also beeps at an empty oyster. So one beep is no proof, it only raises your belief, for example from 4 % to 20 %. What does a second scan of the same oyster add? The rule stays the same, only the start changes: the belief after the first scan is the starting belief for the second one.\nOne update: weight of "pearl" = belief × chance of this result with a pearl. Weight of "empty" = (1 - belief) × chance of this result without a pearl. New belief = weight of pearl divided by the sum of both weights.¦Máy quét kiểm xem con trai có ngọc không. Có ngọc thì nó hay kêu bíp, nhưng thỉnh thoảng nó cũng kêu với con rỗng. Vậy một tiếng bíp chưa chứng minh được gì, nó chỉ làm niềm tin của bạn tăng lên, ví dụ từ 4 % lên 20 %. Quét lại đúng con trai đó lần nữa thì sao? Quy tắc vẫn thế, chỉ có điểm xuất phát thay đổi: niềm tin sau lần quét đầu là niềm tin ban đầu của lần quét sau.\nMột lần cập nhật: sức nặng của "có ngọc" = niềm tin × khả năng ra kết quả này khi có ngọc. Sức nặng của "rỗng" = (1 - niềm tin) × khả năng ra kết quả này khi rỗng. Niềm tin mới = sức nặng của "có ngọc" chia cho tổng hai sức nặng.',
    spec: ['`prior` is the belief at the start, `hit` the chance of a beep with a pearl, `false_beep` the chance of a beep without one. All are floats strictly between 0 and 1, except that `hit` may be 1.¦`prior` là niềm tin ban đầu, `hit` là khả năng máy kêu khi có ngọc, `false_beep` là khả năng máy kêu khi rỗng. Tất cả là số thực nằm giữa 0 và 1, riêng `hit` có thể bằng 1.',
      '`results` is a list of bools, True for a beep. For a silent scan use the chances of silence: 1 - hit and 1 - false_beep.¦`results` là danh sách bool, True là máy kêu. Với lần quét im lặng, bạn dùng khả năng im lặng: 1 - hit và 1 - false_beep.',
      'Return the list of beliefs after every scan, as floats. No scan gives an empty list.¦Bạn trả danh sách niềm tin sau từng lần quét, kiểu số thực. Không quét lần nào thì trả danh sách rỗng.',
      'By hand: prior 0.5, hit 0.8, false_beep 0.2, one beep: 0.5 × 0.8 = 0.4 against 0.5 × 0.2 = 0.1, so the belief is 0.4 / 0.5 = 0.8.¦Tính tay: prior 0.5, hit 0.8, false_beep 0.2, một tiếng bíp: 0,5 × 0,8 = 0,4 so với 0,5 × 0,2 = 0,1, vậy niềm tin là 0,4 / 0,5 = 0,8.'],
    ham: 'scan_again(prior, hit, false_beep, results)',
    giai: `
belief = prior
history = []
for beep in results:
    pearl = belief * (hit if beep else 1 - hit)
    empty = (1 - belief) * (false_beep if beep else 1 - false_beep)
    belief = pearl / (pearl + empty)
    history.append(belief)
return history`,
    ca: [['0.5, 0.8, 0.2, [True, True, False]', '~[0.8, 0.9411764706, 0.8]', 'A beep and a silence of equal strength cancel each other.¦Một tiếng bíp và một lần im lặng mạnh ngang nhau thì triệt tiêu nhau.'], ['0.04, 0.9, 0.15, [True, True]', '~[0.2, 0.6]'], ['0.04, 0.9, 0.15, [True, False]', '~[0.2, 0.0285714286]'],
      ['0.1, 1, 0.25, [True, False, True]', '~[0.3076923077, 0.0, 0.0]', 'This scanner never misses a pearl. One silence proves that there is none, and later beeps cannot change that.¦Máy này không bao giờ bỏ sót ngọc. Một lần im lặng chứng tỏ là không có, và những tiếng bíp sau không đổi được điều đó.'], ['0.04, 0.9, 0.15, []', '[]']],
    sai: [['The second scan starts from the new belief.¦Lần quét sau xuất phát từ niềm tin mới.', 'pearl = belief *', 'pearl = prior *'],
      ['Silence is information too.¦Im lặng cũng là thông tin.', '(hit if beep else 1 - hit)', 'hit'],
      ['Divide by the sum of both weights.¦Bạn chia cho tổng hai sức nặng.', 'pearl / (pearl + empty)', 'pearl']],
    khac: `
# odds = weight for / weight against. Every scan multiplies the odds.
odds = prior / (1 - prior)
out = []
for beep in results:
    odds *= hit / false_beep if beep else (1 - hit) / (1 - false_beep)
    out.append(odds / (1 + odds))
return out`,
    goiY: 'Write one update as two lines, one weight per possibility. Then divide.¦Bạn viết một lần cập nhật thành hai dòng, mỗi khả năng một sức nặng, rồi mới chia.',
    gt: 'Two beeps lift the belief from 4 % to 20 % and then to 60 %. This is only allowed when the errors of the two scans have nothing to do with each other. A shell that always fools the scanner will fool it twice.¦Hai tiếng bíp nâng niềm tin từ 4 % lên 20 % rồi 60 %. Chỉ được làm vậy khi lỗi của hai lần quét không liên quan tới nhau. Một cái vỏ luôn đánh lừa máy thì quét hai lần cũng lừa cả hai.',
    mau: 'spam filters and position trackers of robots update a belief like this with every new message or measurement.¦bộ lọc thư rác và bộ định vị của robot cập nhật niềm tin theo đúng cách này sau mỗi tin nhắn hay mỗi lần đo mới.',
  }),
  viet({
    ten: 'A bottle letter from which island?¦Thư trong chai từ hòn đảo nào?',
    mo: 'A letter in a bottle is washed ashore. Islanders of the north write "sea" often, those of the south write "goat" often. You know how common each word is on each island and how many bottles usually come from there. Which island is it, and how sure are you?\nNaive Bayes multiplies: usual share of the island × chance of word 1 × chance of word 2 and so on. For a long letter such a product becomes so small that the computer writes 0. So add logarithms instead of multiplying: log(a × b) = log a + log b.¦Một lá thư trong chai dạt vào bờ. Dân đảo bắc hay viết chữ "sea", dân đảo nam hay viết chữ "goat". Bạn biết mỗi từ phổ biến tới đâu trên từng đảo và bình thường bao nhiêu phần chai tới từ đó. Thư này của đảo nào, và bạn chắc tới đâu?\nNaive Bayes nhân dồn: tỷ lệ thường ngày của đảo × khả năng của từ 1 × khả năng của từ 2, cứ thế tiếp. Với lá thư dài, tích này nhỏ tới mức máy ghi thành 0. Vì vậy bạn cộng logarit thay cho nhân: log(a × b) = log a + log b.',
    spec: ['`priors` is a dict island → usual share. `chances[island][word]` is the chance of a word on that island. Every word of the letter is in both tables, and no number is 0.¦`priors` là dict từ đảo tới tỷ lệ thường ngày. `chances[đảo][từ]` là khả năng của một từ trên đảo đó. Mọi từ trong thư đều có trong các bảng, và không số nào bằng 0.',
      'The score of an island is log(prior) plus the sum of log(chance) over all words of the letter. A repeated word counts every time.¦Điểm của một đảo là log(prior) cộng tổng log(chance) của mọi từ trong thư. Từ lặp lại thì lần nào cũng tính.',
      'To turn scores into shares without getting 0: subtract the largest score from all scores, apply exp to each, and divide by the sum.¦Để đổi điểm thành tỷ lệ mà không bị ra 0: lấy mọi điểm trừ đi điểm lớn nhất, áp exp cho từng số, rồi chia cho tổng.',
      'Return `(island, share)` for the island with the largest score; there are no ties. By hand, without logarithms: priors 0.5 and 0.5, the letter is just "sea", and this word has the chance 0.5 in the north and 0.25 in the south. North: 0.5 × 0.5 = 0.25. South: 0.5 × 0.25 = 0.125. Together 0.375, so the share of the north is 0.25 / 0.375 = 2/3.¦Bạn trả `(island, share)` của đảo có điểm lớn nhất; không có trường hợp bằng nhau. Tính tay, chưa cần logarit: priors là 0,5 và 0,5, lá thư chỉ có chữ "sea", chữ này có khả năng 0,5 ở đảo bắc và 0,25 ở đảo nam. Đảo bắc: 0,5 × 0,5 = 0,25. Đảo nam: 0,5 × 0,25 = 0,125. Cộng lại là 0,375, vậy tỷ lệ của đảo bắc là 0,25 / 0,375 = 2/3.'],
    ham: 'which_island(priors, chances, letter)',
    truoc: "\nWORDS = {'north': {'sea': 0.5, 'goat': 0.25, 'rain': 0.25}, 'south': {'sea': 0.25, 'goat': 0.5, 'rain': 0.25}}\n",
    giai: `
from math import exp, log
scores = {}
for island, prior in priors.items():
    scores[island] = log(prior) + sum(log(chances[island][w]) for w in letter)
best = max(scores, key=scores.get)
total = sum(exp(s - scores[best]) for s in scores.values())
return best, 1 / total`,
    ca: [["{'n': 0.5, 's': 0.5}, {'n': {'sea': 0.5}, 's': {'sea': 0.25}}, ['sea']", "~('n', 0.6666666667)"],
      ["=which_island({'north': 0.1, 'south': 0.9}, WORDS, ['sea'])", "~('south', 0.8181818182)", 'One word is not enough to beat a usual share of 90 %.¦Một từ chưa đủ thắng tỷ lệ thường ngày 90 %.'],
      ["=which_island({'north': 0.1, 'south': 0.9}, WORDS, ['sea'] * 4 + ['rain'])", "~('north', 0.64)", 'Four times "sea" weighs 16 to 1, against 9 to 1. The word "rain" says nothing.¦Bốn lần "sea" nặng 16 so với 1, thắng 9 so với 1. Chữ "rain" không nói lên điều gì.'],
      ["=which_island({'north': 0.5, 'south': 0.5}, WORDS, ['rain'] * 900 + ['goat'] * 301 + ['sea'] * 300)", "~('south', 0.6666666667)", 'A plain product of 1501 small numbers becomes 0 on every computer. Add logarithms.¦Nhân thẳng 1501 số nhỏ thì máy nào cũng ra 0. Bạn hãy cộng logarit.'],
      ["=which_island({'north': 0.3, 'south': 0.7}, WORDS, [])", "~('south', 0.7)", 'An empty letter leaves the usual shares unchanged.¦Thư trống thì tỷ lệ thường ngày giữ nguyên.']],
    sai: [['Do not forget the usual share of each island.¦Bạn đừng quên tỷ lệ thường ngày của từng đảo.', 'log(prior) + sum', 'sum'],
      ['The share must be between 0 and 1. Divide by the sum over all islands.¦Tỷ lệ phải nằm giữa 0 và 1. Bạn chia cho tổng của mọi đảo.', 'return best, 1 / total', 'return best, exp(scores[best])'],
      ['A repeated word counts every time.¦Từ lặp lại thì lần nào cũng tính.', 'for w in letter)', 'for w in set(letter))'],
      ['Subtract the largest score before exp, otherwise everything becomes 0.¦Bạn trừ điểm lớn nhất trước khi áp exp, nếu không mọi thứ thành 0.', 'exp(s - scores[best])', '(exp(s) / max(exp(scores[best]), 1e-300))']],
    khac: `
import math
from collections import Counter
counts = Counter(letter)
def score(island):
    table = chances[island]
    return math.log(prior_of(island)) + math.fsum(k * math.log(table[w]) for w, k in counts.items())
def prior_of(island):
    return priors[island]
ranked = sorted(((score(i), i) for i in priors), reverse=True)
top, name = ranked[0]
return name, 1.0 / math.fsum(math.exp(s - top) for s, _ in ranked)`,
    goiY: 'Compute the scores first and print them. They are negative numbers, and the one closest to 0 wins.¦Bạn tính điểm trước rồi in ra. Chúng là số âm, và số gần 0 nhất thắng.',
    gt: 'After subtracting the largest score the winner has exp(0) = 1 and nobody else can overflow or disappear by accident. The shares are the same as with the direct product, only computed on a safe path.¦Trừ điểm lớn nhất xong, bên thắng có exp(0) = 1 và không bên nào bị tràn số hay biến mất oan. Tỷ lệ vẫn y như khi nhân trực tiếp, chỉ là được tính theo đường an toàn.',
    mau: '`MultinomialNB` in scikit-learn works with such log scores. Turning them into shares is the same trick as in softmax.¦`MultinomialNB` trong scikit-learn làm việc với chính các điểm logarit này. Đổi chúng thành tỷ lệ là đúng mẹo của softmax.',
  }));
