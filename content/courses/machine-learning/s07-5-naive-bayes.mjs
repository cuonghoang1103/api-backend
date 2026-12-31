import { bai, h, p, loi, bang, hinh, link, chay } from './_chung.mjs';

export const lesson = bai({
  lead: ["Halfway through the confirmation calls, the LabFlow desk receives a message containing just “win room”. Is it a prize scam or a question about a room? We will take four old messages, count their words and build a filter small enough to check every calculation on paper.",
      "Giữa lúc gọi xác nhận, quầy LabFlow nhận 1 thư chỉ có 2 chữ “win room”. Đây là thư rác dụ nhận thưởng hay một yêu cầu về phòng? Hãy nhặt 4 lá thư cũ, đếm từng chữ rồi tự viết 1 bộ lọc đủ nhỏ để kiểm từng phép tính bằng tay."],
  noiDung: [
    h("Count messages before counting words",
      "Đếm thư trước, đếm từ sau"),
    p("The two ordinary messages read “lab lab” and “lab room”. The two spam messages read “win win” and “win room”. This is an invented inbox for arithmetic practice because our bookings table contains no mail. Before opening a new message we can use the old spam fraction, 2 in 4, as an initial estimate called a <strong>prior probability</strong>.",
      "2 thư thường ghi “lab lab” và “lab room”, 2 thư rác ghi “win win” và “win room”. Đây là hộp thư tự đặt để tập tính, vì bảng đặt phòng không có nội dung thư. Trước khi mở thư mới, nếu lấy tỷ lệ cũ làm căn cứ thì khả năng thư rác là 2 trên 4. Người ta gọi ước lượng ban đầu ấy là <strong>xác suất tiên nghiệm</strong>."),
    p("Now open each message and drop a token into the corresponding word bin every time a word appears. “Lab lab” contributes twice despite being a single message. This representation keeps frequencies and discards order, hence the name <strong>bag of words</strong>. Inspect the middle column before looking at either end.",
      "Giờ mở từng thư, thả mỗi lần xuất hiện của một từ vào một ngăn mang tên từ đó. Thư “lab lab” góp hai lần dù chỉ là 1 thư. Cách biểu diễn chỉ giữ số lần xuất hiện, bỏ thứ tự, gọi là <strong>túi từ</strong>. Hãy nhìn cột giữa trước khi nhìn hai đầu."),
    bang([['Class','Lớp'],'lab','room','win',['Total words','Tổng từ']],[['Ordinary','Thường'],'3','<strong>1</strong>','0','4'],[['Spam','Rác'],'0','<strong>1</strong>','3','4']),
    p("Each class contributes four tokens including one “room”, so hearing that word alone favours neither side. “Win” tells a different story. For each pair of bars below ordinary mail is on the left and spam on the right. Find the two positions where a bar shrinks all the way to the floor.",
      "Mỗi bên có 4 lượt từ và 1 lượt “room”, nên nghe riêng chữ ấy chẳng nghiêng về bên nào. Chữ “win” thì khác. Nhìn cặp cột cho từng từ bên dưới, bên trái mỗi cặp là thư thường, bên phải là thư rác. Đặc biệt để ý hai chỗ cột thấp sát mặt đất."),
    hinh({x:[0,8],y:[0,4],tenX:[[1,'lab'],[4,'room'],[7,'win']],truc:['word','từ','tokens','lượt từ'],ve:[{cot:[[0.6,3],[3.6,1],[6.6,0]],be:0.7},{cot:[[1.4,0],[4.4,1],[7.4,3]],be:0.7,mau:'cam'},{chu:'0',tai:[1.4,0.25]},{chu:'0',tai:[6.6,0.25]}]}, 'Ordinary then spam counts for each word, including two zeros.', 'Mỗi cặp là thường rồi rác, có hai ô bằng 0.'),
    p("No ordinary message contains “win”. Dividing the raw count by four would rule out any ordinary mail containing it. A future “win lab” is worse still. One class has never seen “win” and the other has never seen “lab”, so multiplying the word probabilities gives zero on both sides.",
      "Chưa thư thường nào chứa “win”. Nếu lấy số đếm chia ngay cho 4, máy sẽ bảo thư thường không thể có chữ ấy. Gặp thư “win lab” lại càng khó xử, vì một bên chưa thấy “win”, bên kia chưa thấy “lab”, nên dù chọn hộp nào, khi nhân các xác suất ta cũng được 0."),
    h("Leave room for surprises",
      "Chừa một phần cho điều chưa gặp"),
    p("Put one seed in each bin for each class before counting the messages. Ordinary mail now has four seeds for “lab”, two for “room” and one for “win”, seven in total. Adding one everywhere is called <strong>Laplace smoothing</strong>. Three words in the shared vocabulary mean three extra seeds in each row total.",
      "Thử bỏ trước 1 hạt vào từng ngăn của mỗi lớp. Bên thư thường giờ có 4 hạt “lab”, 2 hạt “room” và 1 hạt “win”, tổng là 7. Cách cộng 1 vào mọi ô gọi là <strong>làm mượt Laplace</strong>. Có ba từ trong vốn từ chung nên mỗi hàng phải cộng thêm 3 vào tổng cũ."),
    p("In the spam box a draw has four chances in seven of producing “win”. Replace that seed and a second draw has two chances in seven of producing “room”. Replacement illustrates <strong>conditional independence</strong>. Once we know the spam box was chosen, seeing “win” leaves the chances of “room” on the next draw unchanged.",
      "Trong thư rác, bốc 1 hạt có 4/7 cơ hội trúng “win”. Trả hạt vào rồi bốc lại thì cơ hội được “room” là 2/7. Việc trả lại hạt diễn tả giả định <strong>độc lập khi đã biết lớp</strong>, tức sau khi chọn hộp rác, thấy “win” không làm thay đổi cơ hội bốc “room” ở lượt kế."),
    p("That is the naive part of <strong>Naive Bayes</strong>. In real correspondence “lab” might make “room” more likely even among ordinary messages. Ignoring such dependencies saves the trouble of learning every rare phrase. When a few words already distinguish the boxes, the ranking can remain useful even if the probabilities are overconfident.",
      "Chữ “ngây thơ” trong <strong>Naive Bayes</strong> đến từ đây. Ngoài đời đọc “phòng” rồi có thể dễ gặp “lab” hơn, dù đã biết đây là thư thường. Mô hình bỏ qua mối nối ấy nên đỡ phải học từng cụm từ hiếm. Khi chỉ vài từ đã phân biệt hai hộp khá rõ, thứ tự ưu tiên vẫn có thể hữu ích dù xác suất quá tự tin."),
    h("Turn two draws into a decision",
      "Từ hai lần bốc tới một quyết định"),
    p("For “win room”, the spam box has a 1/2 chance of being chosen, followed by chances of 4/7 for “win” and 2/7 for “room”. That gives 1/2 · 4/7 · 2/7 = 4/49. Ordinary mail differs only on “win”, giving 1/2 · 1/7 · 2/7 = 1/49. Cancel the common denominator of 49 and compare the bar heights.",
      "Thử tính cho thư “win room”. Bên rác, ta có 1/2 cơ hội chọn đúng hộp, rồi 4/7 cơ hội bốc “win” và 2/7 cơ hội bốc “room”, vậy 1/2 · 4/7 · 2/7 = 4/49. Bên thường chỉ khác ở “win”, nên 1/2 · 1/7 · 2/7 = 1/49. Cùng bỏ mẫu số 49 rồi nhìn xem cột rác cao gấp mấy lần cột thường."),
    hinh({x:[0,3],y:[0,5],tenX:[[1,['ordinary','thường']],[2,['spam','rác']]],truc:['class','lớp','shares','phần'],ve:[{cot:[[1,1]]},{tai:[1,1.35],chu:'1'},{cot:[[2,4]],mau:'cam'},{tai:[2,4.35],chu:'4'}]}, 'Four of 5 shares favour spam.', '4 trong 5 phần nghiêng về thư rác.'),
    p("There are five shares in all and four belong to spam, so the probability after reading the message is 0.8. This reversal is the Bayes step. We start with the likely words given each box, combine them with the chances of choosing each box and work backwards to which box probably produced those words.",
      "Có 5 phần tất cả, thư rác chiếm 4 nên xác suất sau khi đọc thư là 0,8. Đây là bước đảo câu hỏi của Bayes. Ta biết trong từng hộp hay bốc được từ nào, rồi dùng thông tin ấy cùng tỷ lệ chọn hộp để đoán đã bốc từ hộp nào."),
    p("For a compact notation let S be the spam score and H the ordinary mail score. Then <strong>p = S / (S + H)</strong> reads as the spam probability p equal to the spam score divided by the sum of the two scores. Both scores must concern the same message for this comparison to make sense.",
      "Nếu thích viết tắt, gọi điểm hai hộp là S cho rác và H cho thường. Khi ấy <strong>p = S / (S + H)</strong> đọc là xác suất rác p bằng điểm rác chia cho tổng điểm rác và điểm thường. 2 điểm phải cùng tính trên một lá thư thì việc so phần mới có nghĩa."),
    p("Try a different inbox while keeping the two word frequency tables fixed. If there is 1 spam message for every 9 ordinary messages, a fourfold advantage for “win” only changes the ratio from 1 against 9 to 4 against 9. Spam now claims 4 of 13 shares, less than a third. The same sentence can prompt different decisions in different inboxes.",
      "Thử đổi hộp thư mà vẫn giữ nguyên hai bảng tần suất từ. Nếu 9 thư thường mới có 1 thư rác, chữ “win” nghiêng 4 lần về phía rác vẫn chỉ kéo tỷ lệ từ 1/9 lên 4/9. Trong 13 phần, rác chiếm 4, chưa tới 1/3. Cùng một câu có thể nhận hai quyết định khác nhau ở hai hộp thư."),
    p("This is a good reason to ask how the labelled messages were selected. If reviewers deliberately gathered equal piles for convenience, 0.5 in the training sample might bear little resemblance to the traffic reaching the desk. Keep a consecutive stretch of incoming mail to check the resulting estimates.",
      "Đây cũng là lý do phải xem thư dùng để học được chọn thế nào. Nếu người gán nhãn cố lấy hai chồng bằng nhau cho dễ làm, tỷ lệ 1/2 trong bảng học có thể khác xa tỷ lệ thư rác thực sự tới quầy. Hãy giữ một đợt thư đến liên tiếp để kiểm tra con số cuối."),
    h("Make NumPy do the counting",
      "Để NumPy đếm rồi đối chiếu"),
    p("A long chain of small fractions can become too tiny for the computer to distinguish from zero. Logarithms turn products into sums, just as the log of 2 times three equals the log of 2 plus the log of three. We add on that scale and use the exponential function to come back before dividing up the shares.",
      "Với thư dài, nhân liên tiếp những phân số nhỏ có thể khiến máy làm tròn thành 0. Lấy logarit biến phép nhân thành phép cộng, chẳng hạn logarit của 6 bằng logarit của 2 cộng logarit của 3. Ta cộng trên thang ấy rồi dùng hàm mũ để quay về trước khi chia phần."),
    chay(`import numpy as np
from sklearn.naive_bayes import MultinomialNB
from sklearn.feature_extraction.text import CountVectorizer

mail = ["lab lab", "lab room", "win win", "win room"]
y = np.array([0, 0, 1, 1])
v = CountVectorizer()
X = v.fit_transform(mail).toarray()
q = v.transform(["win room", "new"]).toarray()
counts = np.array([X[y == c].sum(axis=0) for c in [0, 1]])
prob = (counts + 1) / (counts.sum(axis=1, keepdims=True) + X.shape[1])
prior = np.bincount(y) / len(y)
score = q @ np.log(prob).T + np.log(prior)
mass = np.exp(score - score.max(axis=1, keepdims=True))
print(v.get_feature_names_out().tolist())
print(counts)
print(mass / mass.sum(axis=1, keepdims=True))
nb = MultinomialNB(alpha=1.0).fit(X, y)
print(nb.predict_proba(q))`,
`['lab', 'room', 'win']
[[3 1 0]
 [0 1 3]]
[[0.2 0.8]
 [0.5 0.5]]
[[0.2 0.8]
 [0.5 0.5]]`, 'python'),
    p("The four training messages have matching labels in y, ordinary mail first and spam second. The vectorizer learns the vocabulary during fitting and reuses it to turn two new messages into q. Both X and q therefore have columns for lab, room and win in that order, even though “new” contains none of them.",
      "4 thư trong <code>mail</code> đi cùng 4 nhãn trong y, theo thứ tự thư thường trước, thư rác sau. Bộ đếm học từ điển ở lượt <code>fit_transform</code> rồi chỉ dùng từ điển ấy khi đổi 2 thư mới thành q. Nhờ vậy cả X và q đều có ba cột theo thứ tự lab, room, win, dù thư “new” chẳng chứa từ nào trong số đó."),
    p("The counts line totals each word within each class. To get probabilities we add 1 to every cell and divide by the class token count plus 3 for the three vocabulary entries. Keeping the totals in a column lets each row use its own denominator. For the prior we count message labels and divide by 4 because we need the chance of choosing each box before reading a word.",
      "Dòng <code>counts</code> cộng số lần gặp từng từ trong mỗi lớp. Đến <code>prob</code>, ta cộng 1 vào mỗi ô rồi chia cho tổng số từ của lớp cộng 3, vì từ điển có ba ngăn. Giữ tổng dưới dạng cột bằng <code>keepdims</code> giúp mỗi hàng được chia đúng cho tổng của nó. Riêng <code>prior</code> đếm nhãn thư rồi chia cho 4 vì ta cần biết cơ hội chọn từng hộp trước khi đọc chữ nào."),
    p("The matrix product multiplies each word count by its log probability and adds the contributions within a class. For instance, “win win” contributes twice the log probability of “win”, equivalent to multiplying that probability by itself. Adding the log prior completes the score on the logarithmic scale.",
      "Dấu @ nhân số lần gặp mỗi từ với logarit xác suất của từ ấy rồi cộng các phần theo lớp. Chẳng hạn “win win” góp hai lần logarit của xác suất “win”, đúng như nhân xác suất ấy hai lần. Cộng thêm logarit của tỷ lệ chọn hộp là ta đã tính xong điểm trên thang logarit."),
    p("If both scores are very negative, exponentiating immediately could round both to 0. Subtract the row maximum first so the largest exponent becomes 0 and its share becomes 1. Both shares have been divided by the same factor, so normalising by their sum preserves the proportions.",
      "Nếu cả hai điểm đều rất âm, lấy hàm mũ ngay có thể lại làm tròn cả hai về 0. Ta trừ điểm lớn nhất trên từng hàng trước, để số mũ lớn nhất là 0 và phần lớn nhất sau khi lấy hàm mũ là 1. Vì hai phần cùng bị chia cho một hệ số, bước chia cho tổng vẫn cho tỷ lệ cũ."),
    p("The last two rows come from <code>MultinomialNB</code>, the count model, with add-one smoothing. The word “new” has no bin and is skipped, leaving only the priors. With thousands of words keep a sparse representation that stores occupied entries instead of expanding the full table as we did for this tiny example.",
      "Hai hàng cuối do <code>MultinomialNB</code>, bản dành cho số đếm, tính lại với mức cộng 1. Từ “new” không có ngăn nào nên bị bỏ qua, chỉ còn tỷ lệ thư ban đầu. Khi làm với hàng nghìn từ, nên giữ dạng thưa chỉ lưu ô có giá trị thay vì trải ra bảng đầy đủ như ví dụ nhỏ này."),
    loi("Feeding device codes 0, 1 and 2 to a word counter makes the last device look like two occurrences. For fields taking one category each, CategoricalNB can count category frequencies by class. For continuous measurements GaussianNB instead fits a bell-shaped distribution to each feature within each class, learning its centre and spread.",
      "Gán mã 0, 1, 2 cho 3 thiết bị rồi đưa vào bộ đếm làm máy tưởng thiết bị cuối xuất hiện hai lần. Với mỗi cột chỉ chọn một loại, có thể dùng CategoricalNB để đếm từng loại theo lớp. Với số đo liên tục, GaussianNB lại giả sử trong mỗi lớp từng cột có dạng chuông và học tâm cùng độ rộng của chuông."),
  ],
  may: true, phut: 30,
  viec: [
    ["Repeat “win” once and predict the odds between boxes before running the code. Explain why repeating a promise might add little independent evidence.",
      "Thử lặp “win” thêm một lần rồi nhẩm tỷ lệ hai hộp trước khi chạy. Giải thích vì sao lặp một lời hứa chưa chắc là thêm bằng chứng độc lập."],
    ["Using bookings.csv from the setup lesson, try GaussianNB on advance notice and group size. Score the final 1,200 rows and identify a weakness of the bell assumption.",
      "Dùng bookings.csv ở bài 0.1, thử GaussianNB trên số ngày đặt trước và cỡ nhóm. Chấm 1.200 dòng cuối rồi nêu điểm yếu của giả định chuông ở đây."],
  ],
  giai: [
    chay(`import pandas as pd
from sklearn.naive_bayes import GaussianNB
from sklearn.metrics import roc_auc_score
d = pd.read_csv("bookings.csv")
A = d[["lead_days", "group_size"]]
g = GaussianNB().fit(A[:4800], d.no_show[:4800])
print(round(roc_auc_score(d.no_show[4800:], g.predict_proba(A[4800:])[:, 1]), 4))
print(nb.predict_proba(v.transform(["win win room"])).round(3))`,
`0.5839
[[0.059 0.941]]`, 'python'),
    p("The first block reads bookings.csv from lesson 0.1, selects advance notice and group size and fits GaussianNB on 4,800 rows. The AUC line compares second-column absence probabilities with outcomes for the remaining 1,200. A score of 0.5839 shows some ranking ability. Both fields are bounded counts that may be skewed, so inspect their distributions within each class before trusting the bell shape.",
      "Phần đầu đọc bookings.csv từ bài 0.1, lấy số ngày và cỡ nhóm rồi cho GaussianNB học trên 4.800 phiếu. Dòng tính AUC lấy xác suất vắng ở cột thứ hai của 1.200 phiếu sau để so với nhãn thật. Mức 0,5839 cho thấy máy xếp được phần nào, nhưng hai cột đều là số đếm có cận dưới và có thể lệch mạnh, nên cần xem phân bố từng lớp trước khi tin dạng chuông."),
    p("The final line returns to the old vocabulary, converts “win win room” to counts and asks the fitted mail model for probabilities. Each “win” multiplies the spam odds by 4. Repetition gives odds of 16 to 1 and a spam probability of 16/17 ≈ 0.941. The sender merely repeated a promise, yet the filter became much more confident because it treated the repetition as fresh evidence.",
      "Dòng cuối quay về bộ đếm thư cũ để đổi “win win room” thành ba số rồi đưa vào mô hình đã học. Mỗi lần gặp “win” làm tỷ lệ rác so với thường tăng gấp 4, nên lặp lại cho tỷ lệ 16/1, tức xác suất rác 16/17 ≈ 0,941. Người gửi chỉ lặp lời hứa cũ mà máy đã tin hơn nhiều, vì nó coi lần gặp sau như thêm bằng chứng riêng."),
  ],
  tuKiem: [
    [["Why is the denominator seven?",
      "Tại sao mẫu số là 7?"],
      ["Four observed tokens gain three seeds. Adding only one to the total would make the probabilities sum to more than one.",
      "4 lượt từ thật nhận thêm 3 hạt. Chỉ cộng 1 vào tổng sẽ làm các tỷ lệ cộng lại vượt 1."]],
    [["What if the words swap places?",
      "Đảo thứ tự 2 chữ thì sao?"],
      ["The count vector stays unchanged. This model cannot detect the order.",
      "Các ô đếm giữ nguyên. Mô hình này không nhận ra thứ tự."]],
    [["Is unfamiliar mail necessarily spam?",
      "Thư toàn từ lạ có chắc là rác?"],
      ["There is no vocabulary evidence to distinguish the classes. The model falls back on its priors.",
      "Máy không có bằng chứng từ vựng để phân biệt. Nó quay lại tỷ lệ lớp ban đầu."]],
    [["Why count messages for the prior?",
      "Vì sao đếm thư khi tính tiên nghiệm?"],
      ["We classify whole messages. Counting tokens would give longer messages extra influence.",
      "Đơn vị cần phân loại là thư. Đếm từ sẽ cho thư dài nhiều tiếng nói hơn."]],
  ],
  phongVan: [
    [["When would you try Naive Bayes?",
      "Khi nào thử Naive Bayes?"],
      ["“I would try it as a reference for an inbox with few labels. I would inspect wrongly held ordinary mail before allowing automatic filtering.”",
      "“Tôi thử làm mốc cho hộp thư có ít nhãn. Tôi xem lại các thư thường bị giữ nhầm trước khi cho phép lọc tự động.”"]],
    [["Would you trust 0.94?",
      "Xác suất 0,94 có đáng tin?"],
      ["“I would check the spam fraction among similarly scored new messages. Repeated words can make the model look much more certain than it should be.”",
      "“Tôi sẽ kiểm tỷ lệ rác thật trong nhóm điểm gần đó trên thư mới. Từ lặp có thể làm máy tưởng mình biết chắc hơn thực tế.”"]],
  ],
  tiep: link("machine-learning", "ml-7-6-svm-kernel", "7.6 — Support vector machines and the kernel trick", "7.6 — Support vector machine và thủ thuật kernel"),
  lien: [
    link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"),
    link("math-for-ml", "math-ml-8-3-bayes", "8.3 — Bayes' theorem and the base-rate trap", "8.3 — Định lý Bayes và cái bẫy tỉ lệ nền"),
  ],
});
