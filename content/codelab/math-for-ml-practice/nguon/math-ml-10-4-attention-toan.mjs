import { modun, doc, viet, np } from './_mml.mjs';

export default modun('math-ml-10-4-attention-toan',
  doc({
    ten: 'Asking the crowd at the market¦Hỏi thăm đám đông ngoài chợ',
    mo: 'You ask a market crowd one question. Every seller carries a sign saying what he knows about (his key) and has something to tell (his value). The better a sign fits your question (your query), the more you listen.\nThe fit is a dot product: multiply the numbers position by position and add. With long lists these sums become large by pure chance, about as large as the square root of the length. That is why attention divides the fit by √d, where d is the number of positions in a key.\nA seller who may not be heard gets the score minus infinity. Then e^(-infinity) = 0, and his share is really 0.¦Bạn hỏi đám đông ngoài chợ một câu. Mỗi người bán đeo tấm biển ghi mình rành chuyện gì (key) và có điều để kể (value). Biển càng khớp với câu hỏi của bạn (query) thì bạn càng lắng nghe người đó.\nĐộ khớp là tích vô hướng: nhân từng vị trí rồi cộng lại. Với danh sách dài, tổng này tự nhiên lớn lên chỉ do ngẫu nhiên, cỡ bằng căn bậc hai của độ dài. Vì vậy attention chia độ khớp cho √d, với d là số vị trí trong một key.\nNgười bán không được phép nghe thì nhận điểm âm vô cực. Khi đó e^(-vô cực) = 0, và phần của người đó đúng bằng 0.',
    setup: "from math import exp, sqrt\n\nquery = [1, 0, 2, 0]\nsigns = [[2, 5, 1, 5], [0, 9, 3, 9]]\n\ndef fit(sign):\n    return sum(q * k for q, k in zip(query, sign)) / sqrt(len(sign))",
    hoi: ['fit(signs[0])', 'fit(signs[1])', "exp(float('-inf'))"], dap: ['2.0', '3.0', '0.0'],
    sai: [['(2 + 0 + 2 + 0) / √4. Divide by 2, not by 4.¦(2 + 0 + 2 + 0) / √4. Bạn chia cho 2, đừng chia cho 4.', 0, '1.0'], ['Where the query has 0, large numbers in the sign do not count.¦Chỗ query là 0 thì số lớn trên biển không được tính.', 1, '6.0'], ['A score of 0 would give e^0 = 1. Minus infinity gives 0.¦Điểm 0 thì cho e^0 = 1. Âm vô cực mới cho 0.', 2, '1.0']],
    goiY: 'The query looks only at the first and the third position.¦Query chỉ nhìn vị trí thứ nhất và thứ ba.',
    gt: 'The nines in the second sign are impressive and useless, because the question does not ask for them. And note the last line: to silence somebody, a score of 0 is not enough.¦Những số 9 trên tấm biển thứ hai trông oai mà vô dụng, vì câu hỏi không hỏi tới chúng. Và để ý dòng cuối: muốn ai đó im lặng thì điểm 0 là chưa đủ.',
    mau: 'a language model asks such a question for every word, in many heads at once. The lists are then 64 numbers long or more.¦mô hình ngôn ngữ đặt câu hỏi như vậy cho từng từ, ở nhiều head cùng lúc. Khi đó mỗi danh sách dài 64 số hoặc hơn.',
  }),
  viet({
    ten: 'The librarian mixes the answers¦Cô thủ thư trộn các câu trả lời', goi: np,
    mo: 'A librarian receives several questions at once. On every book hangs a small card, the key, that says what the book is about. She compares each question with every key, turns the fits into shares, and mixes the contents of the books by these shares. The whole trick is one line:\n`softmax(Q @ Kᵀ / √d) @ V`\nQ holds the questions, one per row. K holds the keys and V the contents, one row per book. d is the number of columns of K. Softmax works on each row by itself: subtract the largest score of the row, apply e^x, divide by the sum of the row.¦Cô thủ thư nhận nhiều câu hỏi cùng lúc. Mỗi cuốn sách có treo một tấm thẻ nhỏ, gọi là key, ghi cuốn đó nói về gì. Cô so mỗi câu hỏi với từng key, đổi độ khớp thành tỷ lệ, rồi trộn nội dung các cuốn theo tỷ lệ đó. Cả mẹo gói trong một dòng:\n`softmax(Q @ Kᵀ / √d) @ V`\nQ chứa các câu hỏi, mỗi câu một hàng. K chứa các key và V chứa nội dung, mỗi cuốn sách một hàng. d là số cột của K. Softmax làm riêng trên từng hàng: trừ điểm lớn nhất của hàng, áp e^x, chia cho tổng của hàng.',
    spec: ['`Q` (questions × d), `K` (books × d) and `V` (books × m) are nested lists. Scores may be as large as 1000.¦`Q` (câu hỏi × d), `K` (sách × d) và `V` (sách × m) là danh sách lồng nhau. Điểm có thể lớn tới 1000.',
      'Return `(shares, answers)` as nested lists of floats: `shares` has one row per question and one column per book, `answers` has one row per question and m columns.¦Bạn trả `(shares, answers)` dạng danh sách lồng nhau gồm số thực: `shares` có mỗi câu hỏi một hàng, mỗi cuốn sách một cột; `answers` có mỗi câu hỏi một hàng và m cột.',
      'By hand: Q = [[2]], K = [[1], [1]], V = [[4], [8]]. Both scores are 2, so both shares are 0.5 and the answer is 0.5 × 4 + 0.5 × 8 = 6.¦Tính tay: Q = [[2]], K = [[1], [1]], V = [[4], [8]]. Cả hai điểm đều là 2 nên hai tỷ lệ là 0,5 và câu trả lời là 0,5 × 4 + 0,5 × 8 = 6.'],
    ham: 'mix_answers(Q, K, V)',
    giai: `
import numpy as np
Q, K, V = (np.array(a, dtype=float) for a in (Q, K, V))
scores = Q @ K.T / np.sqrt(K.shape[1])
shares = np.exp(scores - scores.max(axis=1, keepdims=True))
shares /= shares.sum(axis=1, keepdims=True)
return shares.tolist(), (shares @ V).tolist()`,
    ca: [['[[2]], [[1], [1]], [[4], [8]]', '([[0.5, 0.5]], [[6.0]])'], ['[[1, 0]], [[0, 1], [2, 0]], [[10], [20]]', '~([[0.1955703175, 0.8044296825]], [[18.0442968251]])', 'Scores 0 and 2/√2.¦Hai điểm là 0 và 2/√2.'],
      ['[[1, 1, 0, 0], [0, 0, 0, 0]], [[1, 1, 0, 0], [1, -1, 3, 0], [-1, -1, 0, 2]], [[3, 0], [6, 3], [0, 9]]', '~([[0.6652409558, 0.2447284711, 0.0900305732], [0.3333333333, 0.3333333333, 0.3333333333]], [[3.4640936937, 1.5444605717], [3.0, 4.0]])', 'A question of zeros asks for nothing and gets the plain average.¦Câu hỏi toàn số 0 chẳng hỏi gì nên nhận trung bình thường.'], ['[[1000, 0]], [[1, 0], [0, 1]], [[7, 1], [2, 2]]', '~([[1.0, 0.0]], [[7.0, 1.0]])']],
    sai: [['Divide by √d before softmax.¦Bạn chia cho √d trước softmax.', ' / np.sqrt(K.shape[1])', ''],
      ['d is the number of columns of K, not the number of books.¦d là số cột của K, không phải số cuốn sách.', 'np.sqrt(K.shape[1])', 'np.sqrt(K.shape[0])'],
      ['Every question shares out 1 among the books: sum over the row.¦Mỗi câu hỏi chia 1 phần cho các cuốn sách: cộng theo hàng.', 'shares.sum(axis=1, keepdims=True)', 'shares.sum(axis=0, keepdims=True)'],
      ['The shares mix V, not K.¦Các tỷ lệ trộn V, không trộn K.', '(shares @ V)', '(shares @ (K @ np.ones((K.shape[1], V.shape[1]))))']],
    khac: `
import math
import numpy as np
root = math.sqrt(len(K[0]))
all_shares, answers = [], []
for q in Q:
    fits = [sum(a * b for a, b in zip(q, k)) / root for k in K]
    # share of book i = 1 / (sum over books of e^(their score - my score))
    row = [1 / math.fsum(math.exp(min(o - f, 700)) for o in fits) for f in fits]
    all_shares.append(row)
    answers.append([math.fsum(s * book[j] for s, book in zip(row, V)) for j in range(len(V[0]))])
return all_shares, answers`,
    goiY: 'Follow the shapes: (questions × d) @ (d × books) gives questions × books.¦Bạn lần theo shape: (câu hỏi × d) @ (d × sách) cho ra câu hỏi × sách.',
    gt: 'The number of books does not have to match the number of questions, only the widths of Q and K must agree. The answers live in the width of V, which may be something else entirely.¦Số cuốn sách không cần bằng số câu hỏi, chỉ bề rộng của Q và K phải khớp nhau. Câu trả lời mang bề rộng của V, có thể khác hẳn.',
    mau: 'this is `scaled_dot_product_attention` in PyTorch. When Q, K and V come from the same text, it is called self-attention.¦đây là `scaled_dot_product_attention` trong PyTorch. Khi Q, K và V đến từ cùng một văn bản thì gọi là self-attention.',
  }),
  viet({
    ten: 'The storyteller must not peek¦Người kể chuyện không được nhìn trước', goi: np,
    mo: 'A storyteller learns to continue stories. For every word she may use this word and all earlier ones, but never a later one, otherwise she would simply copy the ending.\nHere every word is a list of d numbers, one row of X. Each word asks all allowed words: "how well do you fit me?" The answers are scores: multiply the two rows position by position, add up, divide by √d. Softmax turns the scores of a word into shares that add up to 1 (apply e^x to each, divide by the sum). With these shares the rows of the allowed words are mixed.\nFor all words at once, the scores are `X @ Xᵀ / √d`, where d is the number of columns of X. Before softmax, every score of a later word is set to minus infinity. That is the causal mask.\nSetting such a score to 0 would be a mistake: e^0 is 1, and the later word would still get a share.¦Người kể chuyện tập kể tiếp những câu chuyện. Ở mỗi từ, chị được dùng chính từ đó và mọi từ đứng trước, không bao giờ được dùng từ đứng sau, nếu không thì chỉ là chép lại phần kết.\nỞ đây mỗi từ là một danh sách d con số, tức một hàng của X. Mỗi từ hỏi mọi từ được phép: "bạn hợp với tôi tới đâu?" Câu trả lời là điểm: nhân hai hàng theo từng vị trí, cộng lại, chia cho √d. Softmax đổi các điểm của một từ thành những tỷ lệ cộng lại bằng 1 (áp e^x cho từng điểm, chia cho tổng). Theo các tỷ lệ đó, ta trộn những hàng của các từ được phép.\nTính cho mọi từ cùng lúc thì bảng điểm là `X @ Xᵀ / √d`, với d là số cột của X. Trước softmax, mọi điểm của từ đứng sau bị đặt thành âm vô cực. Đó là mặt nạ nhân quả (causal mask).\nĐặt điểm đó bằng 0 là sai: e^0 bằng 1, nên từ đứng sau vẫn được chia phần.',
    spec: ['`X` is a nested list (words × d) with at least one word.¦`X` là danh sách lồng nhau (từ × d), có ít nhất một từ.',
      'In row i of the scores only the columns 0 to i are allowed. All later columns become minus infinity. Then apply softmax to each row and multiply by X.¦Ở hàng i của bảng điểm, chỉ các cột từ 0 tới i được phép. Mọi cột sau thành âm vô cực. Rồi áp softmax cho từng hàng và nhân với X.',
      'Return the results as a nested list of floats with the shape of X. The first row is always equal to the first word, because it may only listen to itself.¦Bạn trả kết quả dạng danh sách lồng nhau gồm số thực, cùng shape với X. Hàng đầu luôn bằng đúng từ đầu tiên, vì nó chỉ được nghe chính nó.',
      'By hand: X = [[1, 0], [0, 1]]. Row 0 stays [1, 0]. Row 1 has the scores 0 and 1/√2 ≈ 0.7071. e^0 = 1 and e^0.7071 ≈ 2.0281, so the shares are 0.3302 and 0.6698.¦Tính tay: X = [[1, 0], [0, 1]]. Hàng 0 giữ nguyên [1, 0]. Hàng 1 có điểm 0 và 1/√2 ≈ 0,7071. e^0 = 1 và e^0,7071 ≈ 2,0281, nên hai tỷ lệ là 0,3302 và 0,6698.'],
    ham: 'no_peeking(X)',
    giai: `
import numpy as np
X = np.array(X, dtype=float)
scores = X @ X.T / np.sqrt(X.shape[1])
later = np.triu(np.ones(scores.shape, dtype=bool), k=1)
scores[later] = -np.inf
shares = np.exp(scores - scores.max(axis=1, keepdims=True))
shares /= shares.sum(axis=1, keepdims=True)
return (shares @ X).tolist()`,
    ca: [['[[1, 0], [0, 1]]', '~[[1.0, 0.0], [0.3302384507, 0.6697615493]]'], ['[[1, 0], [0, 2], [3, 1]]', '~[[1.0, 0.0], [0.0558072192, 1.8883855616], [2.9756071803, 0.9964458892]]'],
      ['[[1, 0], [0, 2], [-5, 9]]', '~[[1.0, 0.0], [0.0558072192, 1.8883855616], [-5.0, 9.0]]', 'Only the last word differs from the test before. The first two rows must stay the same, otherwise you peeked.¦So với ca trước chỉ có từ cuối khác. Hai hàng đầu phải y nguyên, nếu không là đã nhìn trước.'], ['[[4, 4]]', '[[4.0, 4.0]]']],
    sai: [['0 is not silence. Use minus infinity before softmax.¦Số 0 chưa phải là im lặng. Bạn dùng âm vô cực trước softmax.', 'scores[later] = -np.inf', 'scores[later] = 0'],
      ['A word may listen to itself.¦Một từ được nghe chính nó.', 'k=1)\nscores[later] = -np.inf', 'k=0)\nlater[0, 0] = False\nscores[later] = -np.inf'],
      ['Block the later words, not the earlier ones.¦Bạn chặn các từ đứng sau, đừng chặn các từ đứng trước.', 'np.triu(np.ones(scores.shape, dtype=bool), k=1)', 'np.tril(np.ones(scores.shape, dtype=bool), k=-1)'],
      ['Without a mask every word sees the ending.¦Không có mặt nạ thì từ nào cũng thấy phần kết.', 'scores[later] = -np.inf\n', '']],
    khac: `
import numpy as np
X = np.asarray(X, float)
out = []
for i in range(len(X)):
    seen = X[:i + 1]  # cut the future off instead of masking it
    z = seen @ X[i] / X.shape[1] ** 0.5
    w = np.exp(z - z.max())
    out.append((w @ seen / w.sum()).tolist())
return out`,
    goiY: 'Print the table of shares. Everything above the diagonal must be 0, and every row must add up to 1.¦Bạn in bảng tỷ lệ. Mọi ô phía trên đường chéo phải bằng 0, và mỗi hàng phải cộng lại bằng 1.',
    gt: 'The test with a changed last word is the best leak detector: if an earlier row moves, the future got in. Looking only at the row sums does not help, they are 1 even with a wrong mask.¦Ca đổi từ cuối là cách dò rò rỉ tốt nhất: hàng đứng trước mà nhúc nhích thì tương lai đã lọt vào. Chỉ nhìn tổng hàng thì vô ích, vì mặt nạ sai chúng vẫn bằng 1.',
    mau: 'this mask is what makes a model of the GPT kind trainable on whole texts at once: every position learns to predict its next word without seeing it.¦nhờ mặt nạ này, mô hình kiểu GPT được huấn luyện trên cả đoạn văn cùng lúc: vị trí nào cũng học đoán từ kế tiếp mà không nhìn thấy nó.',
  }),
  viet({
    ten: 'Is this diary page happy or sad?¦Trang nhật ký này vui hay buồn?', goi: np, dai: true,
    mo: 'A diary app guesses whether a page is happy (1) or sad (0). It puts this chapter together in one row: attention gathers the page into one list, a weighted sum turns the list into a score, the sigmoid makes a chance, and `p - y` says how to learn.\nPages have different lengths, so short ones are filled up with empty words. The list `real` says which positions are real words. Empty positions must get the share 0: give them the score minus infinity before softmax.¦Một ứng dụng nhật ký đoán trang viết vui (1) hay buồn (0). Nó ghép cả chương vào một mạch: attention gom trang viết thành một danh sách, tổng có trọng số biến danh sách thành điểm, sigmoid đổi thành khả năng, và `p - y` cho biết phải học thế nào.\nCác trang dài ngắn khác nhau nên trang ngắn được độn thêm từ rỗng. Danh sách `real` cho biết vị trí nào là từ thật. Vị trí rỗng phải nhận tỷ lệ 0: bạn cho chúng điểm âm vô cực trước softmax.',
    spec: ['`q` is one question (list of d numbers). `K` (words × d) and `V` (words × m) belong to the words of the page. `real` is a list of bools, at least one is True. `v` has m numbers, `y` is 1 or 0.¦`q` là một câu hỏi (danh sách d số). `K` (từ × d) và `V` (từ × m) thuộc về các từ trên trang. `real` là danh sách bool, có ít nhất một True. `v` có m số, `y` là 1 hoặc 0.',
      'shares = softmax of the scores (K @ q) / √d, with minus infinity at the empty positions. page = shares @ V, a list of m numbers.¦shares = softmax của các điểm (K @ q) / √d, đặt âm vô cực ở vị trí rỗng. page = shares @ V, một danh sách m số.',
      's = page · v (dot product), p = 1 / (1 + e^(-s)). The loss is -log(p) for y = 1 and -log(1 - p) for y = 0. The slope of the loss for v is (p - y) × page.¦s = page · v (tích vô hướng), p = 1 / (1 + e^(-s)). Mất mát là -log(p) khi y = 1 và -log(1 - p) khi y = 0. Độ dốc của mất mát theo v là (p - y) × page.',
      'Return `(shares, p, loss, slope)`: list, float, float, list. All scores s lie between -30 and 30. By hand: q = [0, 0] gives equal shares to the real words. With two of them and V = [[2, 0], [4, 2]] the page is [3, 1].¦Bạn trả `(shares, p, loss, slope)`: danh sách, số thực, số thực, danh sách. Mọi điểm s nằm giữa -30 và 30. Tính tay: q = [0, 0] cho các từ thật tỷ lệ bằng nhau. Có hai từ thật và V = [[2, 0], [4, 2]] thì page là [3, 1].'],
    ham: 'read_page(q, K, V, real, v, y)',
    giai: `
import numpy as np
q, K, V, v = (np.array(a, dtype=float) for a in (q, K, V, v))
scores = K @ q / np.sqrt(len(q))
scores = np.where(np.array(real, dtype=bool), scores, -np.inf)
shares = np.exp(scores - scores.max())
shares /= shares.sum()
page = shares @ V
s = page @ v
p = 1 / (1 + np.exp(-s))
loss = -np.log(p if y == 1 else 1 - p)
return shares.tolist(), float(p), float(loss), ((p - y) * page).tolist()`,
    ca: [['[0, 0], [[1, 0], [0, 1], [5, 5]], [[2, 0], [4, 2], [9, 9]], [True, True, False], [1, 0], 1', '~([0.5, 0.5, 0.0], 0.9525741268, 0.0485873516, [-0.1422776195, -0.0474258732])', 'The third position is empty. Its large numbers must not leak in.¦Vị trí thứ ba rỗng. Các số lớn ở đó không được lọt vào.'],
      ['[1, 0], [[0, 1], [2, 0], [1, 1]], [[1, 0], [0, 1], [1, 1]], [True, True, True], [1, -1], 0', '~([0.140029245, 0.5759753452, 0.2839954097], 0.3927073552, 0.4987444875, [0.1665176007, 0.3377168408])'],
      ['[3, 1, 0, 0], [[1, 0, 0, 0], [0, 1, 0, 0]], [[2], [-2]], [False, True], [1], 1', '~([0.0, 1.0], 0.119202922, 2.126928011, [1.761594156])', 'Here d = 4, and only one real word is left.¦Ở đây d = 4 và chỉ còn một từ thật.']],
    sai: [['Empty positions must be silenced before softmax.¦Vị trí rỗng phải bị chặn trước softmax.', 'np.where(np.array(real, dtype=bool), scores, -np.inf)', 'np.where(np.array(real, dtype=bool), scores, 0.0)'],
      ['True means real word: keep it.¦True nghĩa là từ thật: phải giữ lại.', 'np.array(real, dtype=bool), scores, -np.inf', '~np.array(real, dtype=bool) | np.all(real), scores, -np.inf'],
      ['The slope is (p - y) × page, so the label takes part.¦Độ dốc là (p - y) × page, nên nhãn có góp mặt.', '(p - y) * page', 'p * page'],
      ['Divide by the root of d.¦Bạn chia cho căn của d.', 'K @ q / np.sqrt(len(q))', 'K @ q']],
    khac: `
import math
root = math.sqrt(len(q))
kept = [i for i, ok in enumerate(real) if ok]
fits = {i: sum(a * b for a, b in zip(K[i], q)) / root for i in kept}
top = max(fits.values())
weights = [math.exp(fits[i] - top) if i in fits else 0.0 for i in range(len(K))]
total = math.fsum(weights)
shares = [w / total for w in weights]
page = [math.fsum(s * row[j] for s, row in zip(shares, V)) for j in range(len(v))]
s = math.fsum(a * b for a, b in zip(page, v))
sign = 1 if y else -1
loss = math.log1p(math.exp(-sign * s))
p = 1 / (1 + math.exp(-s))
return shares, p, loss, [(p - y) * g for g in page]`,
    goiY: 'Work through the first test by hand: shares [0.5, 0.5, 0], page [3, 1], s = 3.¦Bạn làm tay ca đầu: shares [0,5; 0,5; 0], page [3, 1], s = 3.',
    tip: 'Check the shares first. If they are right, the rest is the logistic regression of lesson 10.2.¦Bạn kiểm shares trước. Nếu chúng đúng thì phần còn lại là hồi quy logistic của bài 10.2.',
    gt: 'Nothing here is new: a dot product, a softmax, a weighted average, a sigmoid, p - y. Large models consist of the same few parts, repeated many times and with more numbers.¦Ở đây không có gì mới: tích vô hướng, softmax, trung bình có trọng số, sigmoid, p - y. Mô hình lớn cũng gồm đúng vài mảnh này, lặp lại nhiều lần và nhiều con số hơn.',
    mau: 'text classifiers pool words in this way before the last layer. Some libraries use True for "allowed" and others for "blocked", so read the documentation of the mask twice.¦bộ phân loại văn bản gom các từ theo cách này trước tầng cuối. Có thư viện dùng True cho "được phép", có thư viện dùng True cho "bị chặn", nên bạn hãy đọc kỹ tài liệu về mặt nạ.',
  }));
