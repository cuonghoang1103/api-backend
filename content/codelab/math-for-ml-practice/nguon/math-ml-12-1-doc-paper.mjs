import { modun, doc, viet } from './_mml.mjs';

export default modun('math-ml-12-1-doc-paper',
  doc({
    ten: 'A paper is a parts list¦Bài báo khoa học là bản kê linh kiện',
    mo: 'You open a famous paper and read: "We use d_model = 512 and h = 8 heads, with d_k = d_model / h. Scores are divided by √d_k. Each position may attend to itself and to all earlier positions."\nDo not be scared. Every symbol is just the name of a number. d_model is the length of the list that describes one word. A head is a part of the model that compares words with each other in its own way, and h is the number of heads. They share the list equally, so each head gets a piece of length d_k.\nThe last sentence can be counted. "Attend to" means "look at", and a position is a place in the sentence. Word 1 looks at 1 word, word 2 looks at 2 words, and so on. The code adds this up for a sentence of n words.¦Bạn mở một bài báo nổi tiếng và đọc: "Chúng tôi dùng d_model = 512 và h = 8 head, với d_k = d_model / h. Điểm được chia cho √d_k. Mỗi vị trí được chú ý tới chính nó và mọi vị trí đứng trước."\nBạn đừng sợ. Mỗi ký hiệu chỉ là tên của một con số. d_model là độ dài của danh sách mô tả một từ. Head là một bộ phận của mô hình, so các từ với nhau theo cách riêng của nó, và h là số head. Chúng chia đều danh sách kia, nên mỗi head nhận một khúc dài d_k.\nCâu cuối thì đếm được. "Chú ý tới" nghĩa là "nhìn vào", còn vị trí là chỗ đứng trong câu. Từ thứ 1 nhìn 1 từ, từ thứ 2 nhìn 2 từ, và cứ thế. Đoạn mã cộng hết lại cho một câu có n từ.',
    setup: 'from math import sqrt\n\nd_model, h = 512, 8\nd_k = d_model // h\nn = 4  # words in the sentence',
    hoi: ['d_k', 'sqrt(d_k)', 'sum(range(1, n + 1))'], dap: ['64', '8.0', '10'],
    sai: [['512 shared among 8 heads.¦512 chia cho 8 head.', 0, '4096'], ['8 × 8 = 64.¦8 × 8 = 64.', 1, '32.0'], ['1 + 2 + 3 + 4 pairs, fewer than the 16 without the rule.¦1 + 2 + 3 + 4 cặp, ít hơn 16 cặp khi không có quy định đó.', 2, '16']],
    goiY: 'Put the numbers from the text into the formulas, nothing more.¦Bạn chỉ cần thay các con số trong đoạn văn vào công thức.',
    gt: 'Three short sentences of a paper, three lines of code. When you read, write a small table: symbol, meaning, size. Half of the difficulty is gone after that.¦Ba câu ngắn trong bài báo, ba dòng mã. Khi đọc, bạn lập một bảng nhỏ: ký hiệu, ý nghĩa, kích thước. Làm xong là hết một nửa cái khó.',
    mau: 'these are the real numbers of the first Transformer. The causal rule belongs to its decoder and to every model of the GPT kind.¦đây là các con số thật của Transformer đầu tiên. Quy định chỉ nhìn về trước thuộc về bộ giải mã của nó và mọi mô hình kiểu GPT.',
  }),
  viet({
    ten: 'One line from a paper, translated¦Dịch một dòng trong bài báo',
    mo: 'In a paper about language models you find this line, and nobody explains it:\n`y_i = γ_i · (x_i - μ) / √(σ² + ε) + β_i`\nTranslate it bit by bit. x is the list for one word, and i is a position in it. μ ("mu") is the average of the list. σ² ("sigma squared") is the average of the squared distances to μ. ε ("epsilon") is a tiny number that prevents a division by 0. γ ("gamma") and β ("beta") are two learned lists: one stretches, one shifts, position by position.\nIn words: bring the list to average 0 and normal spread, then stretch and shift it.¦Trong một bài báo về mô hình ngôn ngữ, bạn gặp dòng này mà chẳng ai giải thích:\n`y_i = γ_i · (x_i - μ) / √(σ² + ε) + β_i`\nBạn dịch từng mẩu. x là danh sách mô tả một từ, i là một vị trí trong đó. μ (đọc là "muy") là trung bình của danh sách. σ² ("xích-ma bình phương") là trung bình của bình phương khoảng cách tới μ. ε ("ép-xi-lon") là số bé tí để khỏi chia cho 0. γ ("gam-ma") và β ("bê-ta") là hai danh sách học được: một cái kéo giãn, một cái dịch chuyển, theo từng vị trí.\nNói bằng lời: đưa danh sách về trung bình 0 và độ trải chuẩn, rồi kéo giãn và dịch nó đi.',
    spec: ['`x`, `gamma` and `beta` are lists of the same length of at least 1. `eps` is 0 or more; σ² + ε is never 0.¦`x`, `gamma` và `beta` là ba danh sách dài bằng nhau, có ít nhất 1 phần tử. `eps` từ 0 trở lên; σ² + ε không bao giờ bằng 0.',
      'σ² divides by the number of values n, not by n - 1. ε is added inside the root.¦σ² chia cho số phần tử n, không phải n - 1. ε được cộng vào bên trong căn.',
      'Return y as a list of floats. By hand: x = [1, 3], gamma = [1, 1], beta = [0, 0], eps = 0: μ = 2, σ² = (1 + 1) / 2 = 1, so y = [-1, 1].¦Bạn trả y dạng danh sách số thực. Tính tay: x = [1, 3], gamma = [1, 1], beta = [0, 0], eps = 0: μ = 2, σ² = (1 + 1) / 2 = 1, nên y = [-1, 1].'],
    ham: 'paper_line(x, gamma, beta, eps)',
    giai: `
from math import sqrt
n = len(x)
mu = sum(x) / n
var = sum((v - mu) ** 2 for v in x) / n
root = sqrt(var + eps)
return [g * (v - mu) / root + b for v, g, b in zip(x, gamma, beta)]`,
    ca: [['[1, 3], [1, 1], [0, 0], 0', '[-1.0, 1.0]'], ['[2, 4, 4, 4, 5, 5, 7, 9], [1, 1, 1, 1, 1, 1, 1, 1], [0, 0, 0, 0, 0, 0, 0, 0], 0', '[-1.5, -0.5, -0.5, -0.5, 0.0, 0.0, 1.0, 2.0]'], ['[1, 2, 3], [2, 1, -1], [0, 10, 0.5], 0.1', '~[-2.2841609629, 10.0, -0.6420804814]', 'Every position has its own stretch and its own shift.¦Mỗi vị trí có mức kéo giãn và mức dịch riêng.'], ['[5, 5], [3, 3], [1, 2], 0.01', '[1.0, 2.0]', 'All values are equal, so only the shift remains. ε saves us from 0 / 0.¦Mọi giá trị bằng nhau nên chỉ còn mức dịch. ε cứu ta khỏi 0 / 0.'], ['[10, 20, 30], [1, 1, 1], [0, 0, 0], 0.00001', '~[-1.2247447795, 0.0, 1.2247447795]']],
    sai: [['Divide the squares by n.¦Bạn chia tổng bình phương cho n.', 'for v in x) / n', 'for v in x) / max(n - 1, 1)'],
      ['ε stands inside the root.¦ε nằm bên trong căn.', 'root = sqrt(var + eps)', 'root = sqrt(var) + eps'],
      ['First stretch, then shift. The shift is not stretched.¦Kéo giãn trước rồi mới dịch. Mức dịch không bị kéo giãn.', 'g * (v - mu) / root + b', 'g * ((v - mu) / root + b)'],
      ['The spread is the root of σ².¦Độ trải là căn của σ².', 'root = sqrt(var + eps)', 'root = var + eps']],
    khac: `
from statistics import fmean
mu = fmean(x)
centred = [v - mu for v in x]
k = (fmean(c * c for c in centred) + eps) ** -0.5
return [b + g * k * c for c, g, b in zip(centred, gamma, beta)]`,
    goiY: 'One line of code per symbol, in this order: mu, var, root, y.¦Mỗi ký hiệu một dòng mã, theo thứ tự này: mu, var, root, y.',
    gt: 'You have just written layer normalisation without anybody explaining it to you. This is how to read a formula: name every symbol, test it with a list of two numbers, and only then write the general version.¦Bạn vừa viết layer normalization mà chẳng cần ai giảng. Đọc công thức là như vậy: gọi tên từng ký hiệu, thử với danh sách hai số, rồi mới viết bản tổng quát.',
    mau: 'this is `nn.LayerNorm`. It stands in front of or behind every attention block and keeps the numbers from drifting apart. Many newer models use a shorter version without μ and β, called RMSNorm.¦đây là `nn.LayerNorm`. Nó đứng trước hoặc sau mỗi khối attention và giữ cho các con số khỏi trôi dạt. Nhiều mô hình mới dùng bản ngắn hơn, bỏ μ và β, gọi là RMSNorm.',
  }));
