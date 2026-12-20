/**
 * Bài mở đầu khoá Machine Learning Fundamentals — soạn 21/12/2026 theo luật mở đầu 6 ý (xem ../mo-dau.mjs).
 * Chỉ dùng mốc lịch sử phổ biến, kiểm được ở nguồn gốc (bài báo/trang chính hãng); không có số đo nào tự đặt ra.
 */
export default {
  'ml-0-8-bat-dau-tai-day': {
    description: 'Machine learning là gì bằng hình ảnh học nấu ăn qua nếm thử, luật cứng if/else khác học từ dữ liệu ra sao, lịch sử từ perceptron tới scikit-learn tới thời LLM, và ba chữ: dữ liệu, mô hình, đánh giá.',
    en: {
      lead: 'Welcome. If you can write Python and have ever wondered how an app "guesses" the price of a house, flags spam or recommends the next video, this course is for you. No maths exam, no magic: in fifteen minutes you will know what machine learning really is, how it differs from ordinary programming, where it came from, and what it can and cannot do.',
      picture: { body: '<p>Imagine two ways to teach someone to judge whether a durian is ripe. The first way: you write a <strong>rule card</strong> — "if the shell is yellow-brown AND the smell is strong AND the stem is dry, it is ripe". It works until you meet a variety the card does not cover, and then you must write more rules by hand.</p><p>The second way: you let the person <strong>taste a thousand durians</strong>, each time telling them "ripe" or "not ripe". After a while they judge new fruit well, even varieties nobody wrote a rule for — but sometimes they are wrong, and you only know how often by testing them on fruit they have never seen.</p><p>Ordinary programming is the rule card. <strong>Machine learning</strong> is the tasting: you give examples with answers, an algorithm finds the pattern, and you measure honestly on new examples.</p>' },
      oneLine: 'machine learning means letting an algorithm learn a pattern from example data instead of writing the rules by hand — and then measuring, on data it has never seen, how often it is right.',
      what: '<p>In 1957–1958 Frank Rosenblatt described the <strong>perceptron</strong>, a machine that adjusted its own weights from examples. In 1959 Arthur Samuel at IBM published a paper on a checkers program that improved by playing, and the term "machine learning" is usually credited to him. Over the following decades statisticians and computer scientists built the methods you will use here: linear and logistic regression (much older, from statistics), decision trees, support vector machines, random forests (Breiman, 2001) and gradient boosting.</p><p>For programmers the big change was tooling. <strong>scikit-learn</strong> began in 2007 as a Google Summer of Code project and had its first public release in 2010; it gave Python one consistent <code>fit</code>/<code>predict</code> interface for dozens of algorithms, and it is the main tool of this course. Today large language models get the headlines, but most ML in companies is still this kind: tables of data, a model like gradient boosting, and careful evaluation.</p><p>ML in three words: <strong>data</strong> (examples with answers), <strong>model</strong> (the pattern-finder), <strong>evaluation</strong> (honest measurement on unseen data). Forget any one of them and the result is wrong, however clever the algorithm.</p>',
      neighbors: [
        { k: 'Ordinary programming', v: 'You write the rules; the computer applies them. In ML you supply examples and answers; the algorithm produces the rules (the model).' },
        { k: 'Statistics', v: 'Shares much of the maths. Statistics often asks "why, and how sure are we?"; ML usually asks "how well does it predict new cases?". The Statistics &amp; Data Science course covers the inference side.' },
        { k: 'Deep learning', v: 'A family of ML using many-layer neural networks, strongest on images, audio and text. This course is the foundation it builds on.' },
        { k: 'LLMs (ChatGPT, Claude)', v: 'Huge pretrained models you call through an API. Great for language tasks; for predicting a number from your own table of data, a small trained model is usually cheaper, faster and easier to check.' },
      ],
      realWorld: [
        { name: 'Uber — Michelangelo', v: 'Uber described its internal ML platform in 2017, used for problems such as estimating delivery time for Uber Eats orders.', src: 'https://www.uber.com/blog/michelangelo-machine-learning-platform/' },
        { name: 'Netflix — recommendations', v: 'Netflix publishes its research on the recommendation systems that choose what each member sees.', src: 'https://research.netflix.com/research-area/recommendations' },
        { name: 'scikit-learn users', v: 'The project’s testimonials page has companies such as Spotify and Booking.com describing how they use scikit-learn.', src: 'https://scikit-learn.org/stable/testimonials/testimonials.html' },
        { name: 'Google — Rules of ML', v: 'Google’s public guide of engineering lessons for production ML; Rule #1 is not to be afraid to launch without ML. Part 2 of this lesson comes back to it.', src: 'https://developers.google.com/machine-learning/guides/rules-of-ml' },
      ],
      outcomes: [
        'Explain, with just enough maths (vectors, derivatives, probability), why the main algorithms work.',
        'Load, clean and reshape data with numpy and pandas.',
        'Use the scikit-learn workflow correctly: train/test split, pipelines, and no data leakage.',
        'Choose and train regression, classification, tree, ensemble, clustering and PCA models for a given problem.',
        'Evaluate with the right metric for the problem — not just accuracy — and fix overfitting with cross-validation and regularization.',
        'Do feature engineering and finish one end-to-end project on a real dataset.',
      ],
      terms: [
        { k: 'Feature / label', v: 'Feature: an input column (area, number of rooms). Label: the answer to predict (price).' },
        { k: 'Model', v: 'The pattern the algorithm learned; it maps features to a prediction.' },
        { k: 'Training / test set', v: 'Data used to learn vs data kept aside to measure honestly.' },
        { k: 'Supervised / unsupervised', v: 'With answers (regression, classification) vs without (clustering, dimensionality reduction).' },
        { k: 'Overfitting', v: 'Memorising the training data so well that the model fails on new data.' },
      ],
      summary: [
        'ML = learning rules from examples instead of writing them by hand, then measuring on unseen data.',
        'Perceptron (1957–58), Samuel’s checkers (1959), random forests, gradient boosting, scikit-learn (2007, public 2010) — and most company ML is still table data.',
        'Typical interview questions: bias vs variance, precision vs recall, what data leakage is, L1 vs L2 regularization, random forest vs gradient boosting.',
      ],
      next: '"Start here" part 2 — when a plain if-statement beats ML, ML vs calling an LLM, and the map of the whole course.',
    },
    vi: {
      lead: 'Chào bạn. Nếu bạn viết được Python và từng thắc mắc một ứng dụng "đoán" giá nhà, lọc thư rác hay gợi ý video tiếp theo bằng cách nào, thì khoá này dành cho bạn. Không thi toán, không phép màu: trong mười lăm phút bạn sẽ biết machine learning thực chất là gì, nó khác lập trình thông thường ra sao, ra đời từ đâu, và làm được gì, không làm được gì.',
      picture: { body: '<p>Hình dung hai cách dạy một người chọn sầu riêng chín. Cách thứ nhất: bạn viết <strong>tấm thẻ luật</strong> — "nếu vỏ vàng nâu VÀ mùi thơm nồng VÀ cuống khô thì chín". Nó chạy tốt cho tới khi gặp giống sầu riêng thẻ không nhắc tới, lúc đó bạn lại phải tự viết thêm luật.</p><p>Cách thứ hai: bạn cho người đó <strong>nếm thử một nghìn quả</strong>, mỗi lần nói "chín" hay "chưa chín". Một thời gian sau họ đoán quả mới khá chuẩn, kể cả giống chưa ai viết luật — nhưng thỉnh thoảng vẫn sai, và bạn chỉ biết sai bao nhiêu khi thử họ trên những quả họ chưa từng thấy.</p><p>Lập trình thông thường là tấm thẻ luật. <strong>Machine learning</strong> là cách nếm thử: bạn đưa ví dụ kèm đáp án, thuật toán tự tìm quy luật, và bạn đo đạc trung thực trên ví dụ mới.</p>' },
      oneLine: 'machine learning là để thuật toán tự học quy luật từ dữ liệu ví dụ thay vì tự tay viết luật — rồi đo, trên dữ liệu nó chưa từng thấy, xem nó đúng bao nhiêu.',
      what: '<p>Năm 1957–1958 Frank Rosenblatt mô tả <strong>perceptron</strong>, một cỗ máy tự chỉnh trọng số từ ví dụ. Năm 1959 Arthur Samuel ở IBM công bố bài báo về chương trình chơi cờ đam tự giỏi lên qua mỗi ván, và cụm từ "machine learning" thường được ghi công cho ông. Các thập kỷ sau, giới thống kê và khoa học máy tính dựng nên những phương pháp bạn sẽ dùng: hồi quy tuyến tính và logistic (vốn có từ thống kê, lâu đời hơn nhiều), cây quyết định, SVM, random forest (Breiman, 2001) và gradient boosting.</p><p>Với lập trình viên, thay đổi lớn nằm ở công cụ. <strong>scikit-learn</strong> bắt đầu năm 2007 như một dự án Google Summer of Code và có bản phát hành công khai đầu tiên năm 2010; nó cho Python một giao diện <code>fit</code>/<code>predict</code> thống nhất cho hàng chục thuật toán, và là công cụ chính của khoá này. Ngày nay mô hình ngôn ngữ lớn chiếm hết tiêu đề báo, nhưng phần lớn ML trong doanh nghiệp vẫn là kiểu này: bảng dữ liệu, một mô hình như gradient boosting, và đánh giá cẩn thận.</p><p>ML trong ba chữ: <strong>dữ liệu</strong> (ví dụ kèm đáp án), <strong>mô hình</strong> (bộ tìm quy luật), <strong>đánh giá</strong> (đo trung thực trên dữ liệu chưa thấy). Quên một trong ba thì kết quả sai, dù thuật toán thông minh tới đâu.</p>',
      neighbors: [
        { k: 'Lập trình thông thường', v: 'Bạn viết luật, máy áp dụng. Trong ML bạn đưa ví dụ và đáp án, thuật toán sinh ra luật (chính là mô hình).' },
        { k: 'Thống kê', v: 'Dùng chung nhiều phần toán. Thống kê hay hỏi "vì sao, và chắc chắn tới đâu?"; ML thường hỏi "đoán trường hợp mới tốt tới đâu?". Khoá Thống kê &amp; Khoa học dữ liệu lo phần suy luận.' },
        { k: 'Deep learning', v: 'Một họ ML dùng mạng nơ-ron nhiều lớp, mạnh nhất với ảnh, âm thanh, văn bản. Khoá này là nền móng để học nó.' },
        { k: 'LLM (ChatGPT, Claude)', v: 'Mô hình khổng lồ huấn luyện sẵn, gọi qua API. Rất giỏi việc ngôn ngữ; còn đoán một con số từ bảng dữ liệu của riêng bạn thì một mô hình nhỏ tự huấn luyện thường rẻ hơn, nhanh hơn và dễ kiểm hơn.' },
      ],
      realWorld: [
        { name: 'Uber — Michelangelo', v: 'Năm 2017 Uber mô tả nền tảng ML nội bộ của họ, dùng cho các bài toán như ước lượng thời gian giao đơn Uber Eats.', src: 'https://www.uber.com/blog/michelangelo-machine-learning-platform/' },
        { name: 'Netflix — gợi ý nội dung', v: 'Netflix công bố các nghiên cứu về hệ gợi ý quyết định mỗi thành viên nhìn thấy phim gì.', src: 'https://research.netflix.com/research-area/recommendations' },
        { name: 'Người dùng scikit-learn', v: 'Trang testimonials của dự án có các công ty như Spotify, Booking.com kể họ dùng scikit-learn thế nào.', src: 'https://scikit-learn.org/stable/testimonials/testimonials.html' },
        { name: 'Google — Rules of ML', v: 'Hướng dẫn công khai của Google gom bài học kỹ thuật khi làm ML trên production; Luật số 1 là đừng ngại ra mắt sản phẩm khi chưa có ML. Phần 2 của bài này quay lại chuyện đó.', src: 'https://developers.google.com/machine-learning/guides/rules-of-ml' },
      ],
      outcomes: [
        'Giải thích, bằng lượng toán vừa đủ (vector, đạo hàm, xác suất), vì sao các thuật toán chính hoạt động.',
        'Đọc, làm sạch và biến đổi dữ liệu bằng numpy và pandas.',
        'Dùng đúng quy trình scikit-learn: chia train/test, pipeline, và không rò rỉ dữ liệu.',
        'Chọn và huấn luyện mô hình hồi quy, phân loại, cây, ensemble, phân cụm và PCA phù hợp bài toán.',
        'Đánh giá bằng đúng chỉ số cho đúng bài toán — không chỉ accuracy — và xử lý overfitting bằng cross-validation và regularization.',
        'Làm feature engineering và hoàn thành một dự án từ đầu tới cuối trên dữ liệu thật.',
      ],
      terms: [
        { k: 'Feature / label', v: 'Feature: một cột đầu vào (diện tích, số phòng). Label: đáp án cần đoán (giá nhà).' },
        { k: 'Mô hình', v: 'Quy luật thuật toán học được; biến feature thành dự đoán.' },
        { k: 'Tập train / test', v: 'Dữ liệu để học so với dữ liệu để riêng ra đo trung thực.' },
        { k: 'Có giám sát / không giám sát', v: 'Có đáp án (hồi quy, phân loại) so với không có (phân cụm, giảm chiều).' },
        { k: 'Overfitting', v: 'Học thuộc dữ liệu huấn luyện quá kỹ nên đoán sai trên dữ liệu mới.' },
      ],
      summary: [
        'ML = học luật từ ví dụ thay vì tự viết, rồi đo trên dữ liệu chưa thấy.',
        'Perceptron (1957–58), chương trình cờ đam của Samuel (1959), random forest, gradient boosting, scikit-learn (2007, công khai 2010) — và phần lớn ML ở doanh nghiệp vẫn là dữ liệu bảng.',
        'Câu hỏi phỏng vấn hay gặp: bias khác variance, precision khác recall, rò rỉ dữ liệu là gì, regularization L1 khác L2, random forest khác gradient boosting.',
      ],
      next: '"Bắt đầu tại đây" phần 2 — khi nào một câu if thắng ML, ML khác gọi LLM chỗ nào, và bản đồ toàn khoá.',
    },
  },
  'ml-0-9-bat-dau-khi-khong-co': {
    description: 'Khi nào luật cứng tốt hơn ML, khi nào nên huấn luyện mô hình riêng thay vì gọi LLM, những lỗi kinh điển khi thiếu nền tảng (rò rỉ dữ liệu, accuracy đánh lừa, overfitting), cần học gì trước, nghề nghiệp, bản đồ khoá và đề tài dự án.',
    en: {
      lead: 'Part 1 showed what ML is. This part is about using it well: the classic mistakes people make without the fundamentals, when a plain rule or an LLM call is the better choice, then the prerequisites, jobs, course map and study plan.',
      withoutIt: [
        { title: 'Data leakage: a model that looks perfect and is useless.', body: 'If information from the test set — or from the future — slips into training (for example, scaling with statistics of the whole dataset, or a column filled in only after the outcome is known), the scores look excellent and collapse in production. Chapter 5 shows how a pipeline prevents this.' },
        { title: 'Accuracy that lies.', body: 'If 1% of transactions are fraud, a model that always answers "not fraud" is 99% accurate and catches nothing. Without precision, recall and a confusion matrix (Chapter 7) you would ship it proudly.' },
        { title: 'Overfitting: memorising instead of learning.', body: 'A deep decision tree can score 100% on training data and poorly on anything new. Cross-validation and regularization (Chapters 6 and 10) are how you notice and fix it before users do.' },
      ],
      whenNot: '<p><strong>Rules first.</strong> If a clear rule solves the problem — "orders over 2 million VND get free shipping", "block passwords shorter than 8 characters" — write the if-statement. An ML model there adds data collection, training, monitoring and wrong answers for no gain. Google’s "Rules of Machine Learning" puts it as Rule #1: do not be afraid to launch a product without ML; start with simple heuristics and bring in ML when you have data and the rules get too complex.</p><p><strong>LLM or your own model?</strong> If the task is about language — summarising, drafting, answering questions from text — calling an LLM API (the LLM Apps course) is often the fastest start. If you must predict a number or a class from your own table of data, at volume, cheaply and with a measurable error rate, a small trained model usually wins: it runs in milliseconds on a CPU, costs nothing per call, and you know exactly how accurate it is.</p>',
      prereq: [
        { href: '/courses/python', title: 'Python', why: 'Functions, lists and dicts — and especially numpy/pandas from its Chapter 10.' },
        { href: '/courses/math-for-ml', title: 'Math for ML', why: 'Optional: Chapters 1–2 here review just enough maths; take Math for ML if you want the deeper version.' },
      ],
      jobs: '<p>These fundamentals are expected of <strong>data scientists</strong>, <strong>ML engineers</strong>, <strong>data analysts</strong> moving into modelling, and <strong>AI engineers</strong> — even those who mainly call LLMs need to evaluate them honestly. Interviews for these roles nearly always include: "explain bias and variance", "precision vs recall — when do you prefer which?", "what is data leakage and how do you prevent it?", "why does cross-validation help?", "L1 vs L2", "how does a random forest differ from gradient boosting?". Chapter 11’s project is the kind of portfolio piece that lets you answer with your own example.</p>',
      roadmap: true,
      studyPlan: [
        'Do the chapters in order; Chapters 3–5 (numpy, pandas, the scikit-learn workflow) are used by everything after.',
        'Type and run every example; change one parameter at a time and write down what happened to the score.',
        'Always keep a test set you do not touch until the end — make it a habit from the first lab.',
        'For every model, write one sentence on which metric you chose and why.',
        'Start looking for your capstone dataset early (public datasets, or data from your own project) and reuse it in each chapter.',
      ],
      related: [
        { href: '/courses/statistics-data-science', title: 'Statistics &amp; Data Science', why: 'Alongside: hypothesis tests, confidence intervals and A/B tests.' },
        { href: '/courses/deep-learning', title: 'Deep Learning with PyTorch', why: 'After: neural networks for images, audio and text — the direct next course.' },
        { href: '/courses/llm-apps', title: 'LLM Apps', why: 'After or alongside: building features on top of large language models.' },
        { href: '/courses/data-engineering', title: 'Data Engineering', why: 'Alongside: where the data comes from and how it is cleaned at scale.' },
        { href: '/courses/mlops-llmops', title: 'MLOps &amp; LLMOps', why: 'Later: running trained models in production.' },
      ],
      projects: [
        'Predict apartment prices in one city from area, district, floor and age, and explain the main drivers.',
        'Predict which customers of a subscription service will cancel, with precision/recall tuned to the business cost.',
        'Segment students by learning behaviour with k-means and describe each group in plain words.',
        'A small recommender for books or films: popularity baseline, then collaborative filtering, compared fairly.',
        'Detect anomalous sensor readings with Isolation Forest and report how many alerts a day it would raise.',
      ],
      summary: [
        'Without the fundamentals you ship leaky, overfitted models judged by the wrong metric.',
        'Use a rule when a rule works; use an LLM for language tasks; train your own model for predictions on your own data.',
        'The course goes just-enough maths → numpy/pandas → scikit-learn workflow → models → evaluation → feature engineering and a capstone.',
      ],
      next: 'Lesson 0.1 — set up uv, numpy, pandas and scikit-learn.',
    },
    vi: {
      lead: 'Phần 1 cho biết ML là gì. Phần này nói chuyện dùng nó cho đúng: những lỗi kinh điển khi thiếu nền tảng, khi nào một luật đơn giản hay một lần gọi LLM là lựa chọn tốt hơn, rồi tới kiến thức cần có trước, nghề nghiệp, bản đồ khoá và cách học.',
      withoutIt: [
        { title: 'Rò rỉ dữ liệu: mô hình trông hoàn hảo mà vô dụng.', body: 'Nếu thông tin của tập test — hoặc của tương lai — lọt vào lúc huấn luyện (ví dụ chuẩn hoá bằng thống kê của toàn bộ dữ liệu, hay dùng một cột chỉ được điền sau khi đã biết kết quả), điểm số trông rất đẹp rồi sụp đổ khi chạy thật. Chương 5 chỉ cách pipeline ngăn chuyện này.' },
        { title: 'Accuracy biết nói dối.', body: 'Nếu 1% giao dịch là gian lận, một mô hình lúc nào cũng trả lời "không gian lận" đạt accuracy 99% mà không bắt được vụ nào. Không có precision, recall và confusion matrix (Chương 7), bạn sẽ tự hào đưa nó lên production.' },
        { title: 'Overfitting: học thuộc thay vì học hiểu.', body: 'Một cây quyết định thật sâu có thể đạt 100% trên dữ liệu huấn luyện mà kém hẳn trên dữ liệu mới. Cross-validation và regularization (Chương 6 và 10) là cách bạn phát hiện và sửa trước khi người dùng phát hiện.' },
      ],
      whenNot: '<p><strong>Luật trước đã.</strong> Nếu một luật rõ ràng giải quyết được bài toán — "đơn trên 2 triệu đồng được miễn phí giao hàng", "chặn mật khẩu ngắn hơn 8 ký tự" — hãy viết câu if. Đặt một mô hình ML vào đó chỉ thêm việc thu dữ liệu, huấn luyện, giám sát và những câu trả lời sai mà chẳng được gì. "Rules of Machine Learning" của Google ghi đây là Luật số 1: đừng ngại ra mắt sản phẩm khi chưa có ML; bắt đầu bằng heuristic đơn giản, khi đã có dữ liệu và luật trở nên quá phức tạp mới đưa ML vào.</p><p><strong>Gọi LLM hay tự huấn luyện?</strong> Nếu bài toán là ngôn ngữ — tóm tắt, soạn thảo, trả lời câu hỏi từ văn bản — gọi API LLM (khoá LLM Apps) thường là cách bắt đầu nhanh nhất. Nếu phải đoán một con số hay một nhãn từ bảng dữ liệu của chính bạn, với số lượng lớn, chi phí thấp và tỉ lệ lỗi đo được, một mô hình nhỏ tự huấn luyện thường thắng: chạy vài mili giây trên CPU, không tốn tiền mỗi lần gọi, và bạn biết chính xác nó đúng bao nhiêu.</p>',
      prereq: [
        { href: '/courses/python', title: 'Python', why: 'Hàm, list, dict — đặc biệt là numpy/pandas ở Chương 10 của khoá đó.' },
        { href: '/courses/math-for-ml', title: 'Toán cho ML', why: 'Không bắt buộc: Chương 1–2 ở đây ôn vừa đủ toán; học Toán cho ML nếu muốn đi sâu.' },
      ],
      jobs: '<p>Nền tảng này là yêu cầu với <strong>data scientist</strong>, <strong>ML engineer</strong>, <strong>data analyst</strong> muốn chuyển sang làm mô hình, và cả <strong>AI engineer</strong> — kể cả người chủ yếu gọi LLM cũng cần đánh giá nó trung thực. Phỏng vấn các vị trí này gần như luôn có: "giải thích bias và variance", "precision với recall — khi nào ưu tiên cái nào?", "rò rỉ dữ liệu là gì, phòng thế nào?", "vì sao cross-validation có ích?", "L1 khác L2", "random forest khác gradient boosting ở đâu?". Dự án ở Chương 11 chính là sản phẩm hồ sơ giúp bạn trả lời bằng ví dụ của chính mình.</p>',
      roadmap: true,
      studyPlan: [
        'Học các chương theo thứ tự; Chương 3–5 (numpy, pandas, quy trình scikit-learn) được dùng ở mọi chương sau.',
        'Tự gõ và chạy mọi ví dụ; mỗi lần đổi một tham số và ghi lại điểm số thay đổi thế nào.',
        'Luôn giữ một tập test không đụng tới cho tới cuối — biến nó thành thói quen ngay từ lab đầu tiên.',
        'Với mỗi mô hình, viết một câu: chọn chỉ số nào và vì sao.',
        'Tìm sớm bộ dữ liệu cho dự án cuối khoá (dữ liệu công khai, hoặc dữ liệu từ dự án của bạn) và dùng lại nó ở từng chương.',
      ],
      related: [
        { href: '/courses/statistics-data-science', title: 'Thống kê &amp; Khoa học dữ liệu', why: 'Học kèm: kiểm định giả thuyết, khoảng tin cậy và A/B test.' },
        { href: '/courses/deep-learning', title: 'Deep Learning with PyTorch', why: 'Học sau: mạng nơ-ron cho ảnh, âm thanh, văn bản — khoá kế tiếp trực tiếp.' },
        { href: '/courses/llm-apps', title: 'LLM Apps', why: 'Học sau hoặc học kèm: làm tính năng dựa trên mô hình ngôn ngữ lớn.' },
        { href: '/courses/data-engineering', title: 'Data Engineering', why: 'Học kèm: dữ liệu đến từ đâu và được làm sạch ở quy mô lớn thế nào.' },
        { href: '/courses/mlops-llmops', title: 'MLOps &amp; LLMOps', why: 'Học sau nữa: vận hành mô hình đã huấn luyện trên production.' },
      ],
      projects: [
        'Dự đoán giá căn hộ ở một thành phố từ diện tích, quận, tầng và tuổi nhà, rồi giải thích yếu tố ảnh hưởng chính.',
        'Dự đoán khách hàng nào của một dịch vụ thuê bao sẽ huỷ, chỉnh precision/recall theo chi phí kinh doanh.',
        'Phân nhóm sinh viên theo hành vi học tập bằng k-means và mô tả từng nhóm bằng lời thường.',
        'Hệ gợi ý sách hoặc phim nhỏ: mốc theo độ phổ biến, rồi lọc cộng tác, so sánh công bằng.',
        'Phát hiện số đo cảm biến bất thường bằng Isolation Forest và báo cáo mỗi ngày nó sẽ phát bao nhiêu cảnh báo.',
      ],
      summary: [
        'Thiếu nền tảng thì bạn sẽ đưa lên những mô hình rò rỉ dữ liệu, overfitting và bị chấm bằng sai chỉ số.',
        'Luật dùng được thì dùng luật; việc ngôn ngữ thì gọi LLM; dự đoán trên dữ liệu của riêng bạn thì tự huấn luyện mô hình.',
        'Khoá đi toán vừa đủ → numpy/pandas → quy trình scikit-learn → mô hình → đánh giá → feature engineering và dự án cuối khoá.',
      ],
      next: 'Bài 0.1 — cài uv, numpy, pandas và scikit-learn.',
    },
  },
};
