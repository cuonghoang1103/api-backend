/**
 * Bài mở đầu khoá Statistics & Data Science — soạn 21/12/2026 theo luật mở đầu 6 ý (xem ../mo-dau.mjs).
 * Phủ đề cương khung: thống kê = học từ dữ liệu có nhiễu · mốc Fisher 1925, Tukey 1962/1977, "data scientist" ~2008, HBR 2012 ·
 * Literary Digest 1936, Google Flu Trends 2012–2013, Reinhart–Rogoff 2010 (phát hiện lỗi năm 2013), Open Science Collaboration 2015 · kết luận sai nguy
 * hiểm hơn không có dữ liệu | các nghề dữ liệu · lộ trình · chuỗi LabFlow · cách học mô phỏng trước công thức sau.
 * Chỉ dùng sự kiện kiểm được ở nguồn chính thống; không có số đo nào tự đặt ra.
 */
export default {
  'stats-ds-0-8-bat-dau-tai-day': {
    description: 'Khoa học dữ liệu bằng hình ảnh nếm canh, thống kê là học từ dữ liệu có nhiễu, các mốc Fisher–Tukey–"data scientist", và bốn lần suy luận sai nổi tiếng (Literary Digest 1936, Google Flu Trends, Reinhart–Rogoff, khủng hoảng lặp lại).',
    en: {
      lead: 'Welcome. You can already load a CSV into pandas and draw a chart. This course is about the next step: deciding what the chart actually <em>proves</em>. This first lesson has no code — just the idea, its history, and four famous times when smart people reached the wrong conclusion from data.',
      picture: { body: '<p>When you cook soup, you do not drink the whole pot to know if it is salty — you <strong>taste one spoon</strong>. That works only if you stirred first. If the salt sits at the bottom and you taste from the top, one spoon tells you a confident lie.</p><p>That is statistics in one picture. We almost never see all the data (every customer, every future day); we see a <em>sample</em>, and the sample is noisy. Statistics is the discipline of learning from that spoon: how sure can we be, how big must the spoon be, and how do we know the pot was stirred?</p>' },
      oneLine: 'statistics is learning from data when there is noise and you only see part of the picture; data science adds programming, data handling and communication so those conclusions reach real decisions.',
      what: '<p>Modern statistics took shape in the early 20th century. <strong>Ronald Fisher</strong>’s book <em>Statistical Methods for Research Workers</em> (1925) gave scientists practical tools for experiments and significance testing. <strong>John Tukey</strong> argued in "The Future of Data Analysis" (1962) that analysing data was a science of its own, and his book <em>Exploratory Data Analysis</em> (1977) taught people to look at data before testing it. The job title <strong>"data scientist"</strong> is usually credited to <strong>DJ Patil and Jeff Hammerbacher</strong>, who were building data teams at LinkedIn and Facebook around 2008; in 2012 <em>Harvard Business Review</em> called it "the sexiest job of the 21st century".</p><p><strong>Four famous failures</strong> this course returns to:</p><ul><li><strong>Literary Digest, 1936.</strong> The magazine polled millions of people and predicted Alf Landon would beat Franklin Roosevelt. Roosevelt won in a landslide. The sample came largely from lists such as phone directories and car registrations — skewed towards wealthier voters — and many people never replied. A huge biased sample is still biased.</li><li><strong>Google Flu Trends, 2012–2013.</strong> Estimating flu from search queries worked for a while, then overestimated the 2012–2013 peak by a wide margin compared with official CDC data. Big data does not remove the need for careful modelling.</li><li><strong>Reinhart–Rogoff, 2010 (error found in 2013).</strong> An influential economics paper on public debt and growth was re-examined by a graduate student, Thomas Herndon, and colleagues, who found among other issues a spreadsheet error that left out some countries.</li><li><strong>The replication crisis.</strong> In 2015 the Open Science Collaboration repeated 100 published psychology studies; only about a third produced a significant result again.</li></ul><p>The lesson: a wrong conclusion backed by data is <strong>more dangerous than no data</strong>, because it looks certain and people act on it.</p>',
      neighbors: [
        { k: 'Machine learning', v: 'Predicts well (will this user churn?). Statistics explains and quantifies uncertainty (does this feature <em>cause</em> churn, and how sure are we?). Both use the same maths; the questions differ.' },
        { k: 'Data engineering', v: 'Builds the pipelines and warehouses that deliver clean data. Data science asks questions of that data.' },
        { k: 'BI / dashboards', v: 'Shows what happened (sales went up). Statistics tells you whether the change is real or noise, and what likely caused it.' },
        { k: 'Mathematics for ML', v: 'Probability and maximum likelihood as theory. This course applies them to messy, real data and decisions.' },
      ],
      realWorld: [
        { name: 'Microsoft Bing — online experiments', v: 'Bing runs large numbers of A/B tests; Kohavi and Thomke describe how a small, tested change to ad headlines became one of its most valuable revenue ideas.', src: 'https://hbr.org/2017/09/the-surprising-power-of-online-experiments' },
        { name: 'Netflix — experimentation culture', v: 'Netflix’s tech blog publishes many articles on how A/B tests and causal inference drive product decisions.', src: 'https://netflixtechblog.com/' },
        { name: 'Google Flu Trends — a cautionary tale', v: 'The analysis in <em>Science</em> (2014) of why the system overestimated flu became a classic warning about "big data hubris".', src: 'https://www.science.org/doi/10.1126/science.1248506' },
        { name: 'Replication in psychology', v: 'The Open Science Collaboration paper (2015) that measured how many published findings replicate.', src: 'https://www.science.org/doi/10.1126/science.aac4716' },
        { name: 'statsmodels and PyMC', v: 'The open-source Python libraries this course uses for regression tables and Bayesian models.', src: 'https://www.statsmodels.org/' },
      ],
      outcomes: [
        'Turn a vague request ("is the new feature good?") into a measurable analytical question.',
        'Do EDA with pandas, Polars, DuckDB and SQL, and pick charts that do not mislead.',
        'Compute confidence intervals by formula and by bootstrap, choose the right test and interpret a p-value correctly.',
        'Read a statsmodels regression table, build a simple Bayesian model, and design and read an A/B test.',
        'Estimate causal effects from observational data, forecast a time series, and write a reproducible report for non-experts.',
      ],
      terms: [
        { k: 'Population / sample', v: 'Everything you care about vs the part you actually observed.' },
        { k: 'Bias', v: 'A systematic error: the spoon always comes from the top of the pot.' },
        { k: 'Noise / variance', v: 'Random variation: two spoons from a stirred pot still taste slightly different.' },
        { k: 'p-value', v: 'The probability of a result at least this extreme if there were no real effect and the model’s assumptions held. It is not the probability that the hypothesis is true.' },
        { k: 'Reproducibility', v: 'Someone else, with the same data and code, gets the same result.' },
        { k: 'Replication', v: 'Repeating the study with new data and finding a similar result.' },
      ],
      summary: [
        'Statistics = learning from a noisy sample; data science adds code, data handling and communication.',
        'Milestones: Fisher 1925, Tukey 1962/1977, "data scientist" ~2008, HBR 2012.',
        'Literary Digest, Google Flu Trends, Reinhart–Rogoff and the replication crisis all show that confident wrong conclusions are worse than none.',
      ],
      next: '"Start here" part 2 — the data jobs, the Data Scientist roadmap, and how to study this course.',
    },
    vi: {
      lead: 'Chào bạn. Bạn đã đọc được file CSV bằng pandas và vẽ được biểu đồ. Khoá này là bước tiếp theo: quyết định biểu đồ đó thật sự <em>chứng minh</em> được gì. Bài đầu chưa có code — chỉ có ý tưởng, lịch sử, và bốn lần những người rất giỏi rút ra kết luận sai từ dữ liệu.',
      picture: { body: '<p>Khi nấu canh, bạn không uống hết cả nồi để biết mặn hay nhạt — bạn <strong>nếm một thìa</strong>. Cách đó chỉ đúng nếu bạn đã khuấy đều. Nếu muối đọng dưới đáy mà bạn múc trên mặt, một thìa sẽ nói dối bạn một cách rất tự tin.</p><p>Đó là thống kê trong một hình ảnh. Ta gần như không bao giờ thấy toàn bộ dữ liệu (mọi khách hàng, mọi ngày trong tương lai); ta chỉ thấy một <em>mẫu</em>, và mẫu thì có nhiễu. Thống kê là môn học cách rút ra điều đúng từ cái thìa đó: chắc chắn được bao nhiêu, thìa phải to cỡ nào, và làm sao biết nồi đã được khuấy đều?</p>' },
      oneLine: 'thống kê là học từ dữ liệu khi có nhiễu và bạn chỉ thấy một phần bức tranh; khoa học dữ liệu thêm lập trình, xử lý dữ liệu và truyền đạt để kết luận đó đi tới quyết định thật.',
      what: '<p>Thống kê hiện đại thành hình đầu thế kỷ 20. Cuốn <em>Statistical Methods for Research Workers</em> (1925) của <strong>Ronald Fisher</strong> trao cho nhà khoa học công cụ thực hành để làm thí nghiệm và kiểm định ý nghĩa. <strong>John Tukey</strong> lập luận trong "The Future of Data Analysis" (1962) rằng phân tích dữ liệu là một ngành khoa học riêng, và cuốn <em>Exploratory Data Analysis</em> (1977) dạy người ta nhìn dữ liệu trước khi kiểm định. Chức danh <strong>"data scientist"</strong> thường được ghi công cho <strong>DJ Patil và Jeff Hammerbacher</strong>, khi họ dựng đội dữ liệu ở LinkedIn và Facebook khoảng năm 2008; năm 2012 tạp chí <em>Harvard Business Review</em> gọi đây là "nghề hấp dẫn nhất thế kỷ 21".</p><p><strong>Bốn thất bại nổi tiếng</strong> mà khoá này sẽ quay lại nhiều lần:</p><ul><li><strong>Literary Digest, 1936.</strong> Tạp chí thăm dò hàng triệu người và dự đoán Alf Landon thắng Franklin Roosevelt. Roosevelt thắng áp đảo. Mẫu lấy phần lớn từ các danh sách như danh bạ điện thoại và đăng ký xe hơi — nghiêng về người khá giả — và rất nhiều người không trả lời. Mẫu khổng lồ mà lệch thì vẫn lệch.</li><li><strong>Google Flu Trends, 2012–2013.</strong> Ước lượng dịch cúm từ truy vấn tìm kiếm chạy tốt một thời gian, rồi đoán đỉnh mùa cúm 2012–2013 cao hơn rất nhiều so với số liệu chính thức của CDC. Dữ liệu lớn không xoá được nhu cầu mô hình hoá cẩn thận.</li><li><strong>Reinhart–Rogoff, 2010 (phát hiện lỗi năm 2013).</strong> Một bài báo kinh tế có ảnh hưởng lớn về nợ công và tăng trưởng được nghiên cứu sinh Thomas Herndon cùng cộng sự kiểm lại, và phát hiện, bên cạnh các vấn đề khác, một lỗi bảng tính Excel bỏ sót một số quốc gia.</li><li><strong>Khủng hoảng lặp lại (replication crisis).</strong> Năm 2015 nhóm Open Science Collaboration làm lại 100 nghiên cứu tâm lý học đã công bố; chỉ khoảng một phần ba cho lại kết quả có ý nghĩa.</li></ul><p>Bài học: một kết luận sai có dữ liệu chống lưng <strong>nguy hiểm hơn không có dữ liệu</strong>, vì nó trông rất chắc chắn và người ta hành động theo nó.</p>',
      neighbors: [
        { k: 'Machine learning', v: 'Dự đoán giỏi (người dùng này có rời bỏ không?). Thống kê giải thích và đo độ bất định (tính năng này có <em>gây ra</em> việc rời bỏ không, và chắc tới đâu?). Cùng nền toán; khác câu hỏi.' },
        { k: 'Data engineering', v: 'Dựng pipeline và kho dữ liệu để có dữ liệu sạch. Khoa học dữ liệu đặt câu hỏi cho dữ liệu đó.' },
        { k: 'BI / dashboard', v: 'Cho thấy chuyện gì đã xảy ra (doanh số tăng). Thống kê cho biết thay đổi đó là thật hay nhiễu, và nguyên nhân khả dĩ là gì.' },
        { k: 'Toán cho ML', v: 'Xác suất và ước lượng hợp lý cực đại ở dạng lý thuyết. Khoá này áp chúng vào dữ liệu lộn xộn và quyết định thật.' },
      ],
      realWorld: [
        { name: 'Microsoft Bing — thí nghiệm trực tuyến', v: 'Bing chạy rất nhiều A/B test; Kohavi và Thomke kể một thay đổi nhỏ về cách hiển thị tiêu đề quảng cáo, được kiểm bằng thí nghiệm, đã thành một trong những ý tưởng tăng doanh thu giá trị nhất của họ.', src: 'https://hbr.org/2017/09/the-surprising-power-of-online-experiments' },
        { name: 'Netflix — văn hoá thí nghiệm', v: 'Blog kỹ thuật của Netflix có nhiều bài về cách A/B test và suy luận nhân quả quyết định sản phẩm.', src: 'https://netflixtechblog.com/' },
        { name: 'Google Flu Trends — bài học cảnh báo', v: 'Bài phân tích trên tạp chí <em>Science</em> (2014) về vì sao hệ thống đoán quá tay đã thành lời cảnh báo kinh điển về sự "kiêu ngạo của dữ liệu lớn".', src: 'https://www.science.org/doi/10.1126/science.1248506' },
        { name: 'Lặp lại nghiên cứu trong tâm lý học', v: 'Bài báo của Open Science Collaboration (2015) đo bao nhiêu phát hiện đã công bố lặp lại được.', src: 'https://www.science.org/doi/10.1126/science.aac4716' },
        { name: 'statsmodels và PyMC', v: 'Thư viện Python mã nguồn mở mà khoá dùng cho bảng hồi quy và mô hình Bayes.', src: 'https://www.statsmodels.org/' },
      ],
      outcomes: [
        'Biến một yêu cầu mơ hồ ("tính năng mới có tốt không?") thành câu hỏi phân tích đo được.',
        'Làm EDA bằng pandas, Polars, DuckDB và SQL, và chọn biểu đồ không đánh lừa người xem.',
        'Tính khoảng tin cậy bằng công thức lẫn bootstrap, chọn đúng kiểm định và hiểu đúng p-value.',
        'Đọc bảng hồi quy statsmodels, dựng một mô hình Bayes đơn giản, thiết kế và đọc một A/B test.',
        'Ước lượng hiệu ứng nhân quả từ dữ liệu quan sát, dự báo chuỗi thời gian, và viết báo cáo tái lập được cho người không chuyên.',
      ],
      terms: [
        { k: 'Tổng thể / mẫu', v: 'Toàn bộ thứ bạn quan tâm, so với phần bạn thật sự quan sát được.' },
        { k: 'Thiên lệch (bias)', v: 'Sai lệch có hệ thống: lần nào cũng múc thìa trên mặt nồi.' },
        { k: 'Nhiễu / phương sai', v: 'Dao động ngẫu nhiên: hai thìa từ nồi đã khuấy vẫn hơi khác vị nhau.' },
        { k: 'p-value', v: 'Xác suất gặp kết quả ít nhất cũng cực đoan như vậy nếu không có hiệu ứng thật và các giả định của mô hình đúng. Đó không phải xác suất giả thuyết đúng.' },
        { k: 'Tái lập (reproducibility)', v: 'Người khác, với cùng dữ liệu và code, ra đúng kết quả của bạn.' },
        { k: 'Lặp lại (replication)', v: 'Làm lại nghiên cứu với dữ liệu mới và thấy kết quả tương tự.' },
      ],
      summary: [
        'Thống kê = học từ một mẫu có nhiễu; khoa học dữ liệu thêm code, xử lý dữ liệu và truyền đạt.',
        'Các mốc: Fisher 1925, Tukey 1962/1977, "data scientist" khoảng 2008, HBR 2012.',
        'Literary Digest, Google Flu Trends, Reinhart–Rogoff và khủng hoảng lặp lại đều cho thấy kết luận sai mà tự tin còn tệ hơn không có kết luận.',
      ],
      next: '"Bắt đầu tại đây" phần 2 — các nghề dữ liệu, lộ trình Data Scientist, và cách học khoá này.',
    },
  },
  'stats-ds-0-9-bat-dau-hoc-xong': {
    description: 'Học xong làm được gì, data analyst/data scientist/product analyst/analytics engineer khác nhau ở đâu, lộ trình python–postgresql–math-for-ml → khoá này → machine-learning, vị trí trong chuỗi LabFlow, và cách học mô phỏng trước công thức sau.',
    en: {
      lead: 'Part 1 explained what statistics protects you from. This part is practical: which jobs use it, where this course sits in the path to Data Scientist, what goes wrong in real teams without it, and how to study so the formulas finally make sense.',
      withoutIt: [
        { title: 'Peeking at an A/B test.', body: 'A team checks the dashboard every morning and stops the test the first day it shows "significant". Repeated peeking inflates false positives — they ship changes that do nothing, then wonder why revenue never moved. Chapter 8 covers peeking, sample ratio mismatch (SRM) and CUPED.' },
        { title: 'Testing twenty things and reporting one.', body: 'Slice the data by enough segments and something will look significant by chance. Without correcting for multiple comparisons (Chapter 5), "the feature works for users in Đà Nẵng on Tuesdays" becomes a decision.' },
        { title: 'Correlation sold as cause.', body: 'Users who open the app more buy more — so push more notifications? Maybe the buyers simply open the app more. Chapter 9 (DAGs, matching, difference-in-differences, regression discontinuity, instrumental variables) is about telling the two apart.' },
      ],
      whenNot: '<p>You do not need formal inference for everything. If you have the <strong>whole population</strong> (every order in your own shop last month) and just want a total, count it. If a decision is cheap and easy to reverse, try it. Statistics earns its keep when data is a <strong>sample</strong>, when noise could fool you, and when a decision is expensive — a product launch, a pricing change, a medical or policy choice.</p>',
      prereq: [
        { href: '/courses/python', title: 'Python for Backend & AI', why: 'Python and pandas basics, up to Chapter 10.' },
        { href: '/courses/postgresql', title: 'PostgreSQL', why: 'Basic SQL — half of real analysis starts as a query.' },
        { href: '/courses/math-for-ml', title: 'Math for Machine Learning', why: 'Recommended: at least the probability (Ch 8) and maximum likelihood (Ch 9) chapters.' },
      ],
      jobs: '<p>Four titles overlap but differ in focus. A <strong>data analyst</strong> answers business questions with SQL, dashboards and clear reports. A <strong>data scientist</strong> adds inference, experiments and models. A <strong>product analyst</strong> lives inside a product team, running A/B tests and funnel analyses. An <strong>analytics engineer</strong> builds the clean, tested data models (often with dbt) that everyone else queries — the full comparison table is in the Data Engineering course, lesson 11.1. Interviews for these roles routinely ask you to explain a p-value in plain words, design an A/B test, spot the flaw in a chart, and write a SQL query on the spot.</p><p><strong>Where you sit in the LabFlow chain:</strong> a Data Engineer builds the lakehouse (Spark & Lakehouse course), <em>you</em> analyse lab-usage and sensor data and decide what is real, then an AI Engineer puts models into production (MLOps & LLMOps course). The capstone of this course is exactly that middle step.</p>',
      roadmap: true,
      studyPlan: [
        'Path: Python + PostgreSQL + Mathematics for ML → this course → Machine Learning → (MLOps & LLMOps).',
        'Every lesson starts from one real question ("did the new booking page reduce no-shows?"), not from a formula.',
        'Simulate first, formula later: draw thousands of random samples in Python and watch the distribution appear before you read the equation for it.',
        'After each chapter, write a three-sentence finding for a non-expert — the communication skill of Chapter 11 is practised from day one.',
        'Keep every analysis reproducible (one notebook or Quarto file that runs top to bottom) — that habit alone sets you apart in interviews.',
      ],
      related: [
        { href: '/courses/data-engineering', title: 'Data Engineering', why: 'Alongside: where clean data comes from, and the job comparison in lesson 11.1.' },
        { href: '/courses/machine-learning', title: 'Machine Learning Fundamentals', why: 'After: from explaining to predicting, with scikit-learn.' },
        { href: '/courses/spark-lakehouse', title: 'Apache Spark & Lakehouse', why: 'After or alongside: the platform the LabFlow data lives on.' },
        { href: '/courses/mlops-llmops', title: 'MLOps & LLMOps', why: 'Later: taking models to production and monitoring them.' },
      ],
      projects: [
        'Analyse LabFlow lab-usage and sensor data: peak hours, no-show rates, and whether a reminder policy really helped (the capstone).',
        'Re-run a public A/B test dataset end to end: power calculation, SRM check, result, and a one-page decision memo.',
        'Estimate the effect of a policy change with difference-in-differences on public Vietnamese or open government data.',
        'Forecast daily demand for a small shop or canteen and report the uncertainty, not just one number.',
        'A "charts that lie" gallery: take misleading real-world charts and redraw them honestly with seaborn.',
      ],
      summary: [
        'Statistics matters when data is a sample, noise can fool you and decisions are costly.',
        'Analyst, data scientist, product analyst and analytics engineer share the tools but differ in focus.',
        'Study by real questions and simulation first; keep every analysis reproducible.',
      ],
      next: 'Lesson 0.1 — your analysis lab: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC and Quarto.',
    },
    vi: {
      lead: 'Phần 1 cho biết thống kê bảo vệ bạn khỏi điều gì. Phần này thực tế hơn: nghề nào dùng nó, khoá này nằm ở đâu trên đường thành Data Scientist, đội thật hỏng gì khi thiếu nó, và học thế nào để công thức cuối cùng cũng có nghĩa.',
      withoutIt: [
        { title: 'Nhìn trộm A/B test.', body: 'Một đội mở dashboard mỗi sáng và dừng thí nghiệm ngay ngày đầu tiên thấy chữ "có ý nghĩa". Nhìn trộm lặp lại làm tăng dương tính giả — họ tung ra những thay đổi chẳng có tác dụng gì, rồi thắc mắc vì sao doanh thu không nhúc nhích. Chương 8 bàn về peeking, lệch tỉ lệ mẫu (SRM) và CUPED.' },
        { title: 'Thử hai mươi thứ, báo cáo một.', body: 'Chia dữ liệu theo đủ nhiều nhóm thì kiểu gì cũng có nhóm trông "có ý nghĩa" do may rủi. Không hiệu chỉnh kiểm định bội (Chương 5) thì "tính năng hiệu quả với người dùng ở Đà Nẵng vào thứ Ba" sẽ thành một quyết định.' },
        { title: 'Tương quan bị bán như nhân quả.', body: 'Người mở app nhiều thì mua nhiều — vậy gửi thêm thông báo? Có khi chỉ là người hay mua thì hay mở app. Chương 9 (DAG, matching, difference-in-differences, hồi quy gián đoạn, biến công cụ) là để phân biệt hai chuyện đó.' },
      ],
      whenNot: '<p>Không phải việc gì cũng cần suy luận thống kê. Nếu bạn có <strong>toàn bộ tổng thể</strong> (mọi đơn hàng của chính cửa hàng mình tháng trước) và chỉ cần một con số tổng, cứ đếm. Nếu quyết định rẻ và dễ quay lui, cứ thử. Thống kê đáng giá khi dữ liệu là <strong>mẫu</strong>, khi nhiễu có thể đánh lừa bạn, và khi quyết định tốn kém — ra mắt sản phẩm, đổi giá, một lựa chọn y tế hay chính sách.</p>',
      prereq: [
        { href: '/courses/python', title: 'Python for Backend & AI', why: 'Python và pandas cơ bản, tới hết Chương 10.' },
        { href: '/courses/postgresql', title: 'PostgreSQL', why: 'SQL cơ bản — một nửa phân tích thật bắt đầu bằng một câu truy vấn.' },
        { href: '/courses/math-for-ml', title: 'Math for Machine Learning', why: 'Nên học: ít nhất chương xác suất (Ch 8) và ước lượng hợp lý cực đại (Ch 9).' },
      ],
      jobs: '<p>Bốn chức danh chồng lên nhau nhưng khác trọng tâm. <strong>Data analyst</strong> trả lời câu hỏi kinh doanh bằng SQL, dashboard và báo cáo rõ ràng. <strong>Data scientist</strong> thêm suy luận, thí nghiệm và mô hình. <strong>Product analyst</strong> ngồi trong đội sản phẩm, chạy A/B test và phân tích phễu. <strong>Analytics engineer</strong> dựng các mô hình dữ liệu sạch, có test (thường bằng dbt) để mọi người khác truy vấn — bảng so sánh đầy đủ nằm ở khoá Data Engineering, bài 11.1. Phỏng vấn các vị trí này thường bắt bạn giải thích p-value bằng lời thường, thiết kế một A/B test, chỉ ra lỗi của một biểu đồ, và viết SQL tại chỗ.</p><p><strong>Bạn đứng ở đâu trong chuỗi LabFlow:</strong> Data Engineer dựng lakehouse (khoá Spark & Lakehouse), <em>bạn</em> phân tích dữ liệu sử dụng phòng lab và cảm biến rồi quyết định điều gì là thật, sau đó AI Engineer đưa mô hình lên production (khoá MLOps & LLMOps). Dự án cuối khoá này chính là khâu ở giữa đó.</p>',
      roadmap: true,
      studyPlan: [
        'Lộ trình: Python + PostgreSQL + Toán cho ML → khoá này → Machine Learning → (MLOps & LLMOps).',
        'Mỗi bài bắt đầu từ một câu hỏi thật ("trang đặt lịch mới có làm giảm số lần đặt rồi không đến không?"), không bắt đầu từ công thức.',
        'Mô phỏng trước, công thức sau: rút hàng nghìn mẫu ngẫu nhiên bằng Python và nhìn phân phối hiện ra, rồi mới đọc phương trình của nó.',
        'Học xong mỗi chương, viết một kết luận ba câu cho người không chuyên — kỹ năng truyền đạt của Chương 11 được luyện từ ngày đầu.',
        'Giữ mọi phân tích tái lập được (một notebook hoặc file Quarto chạy từ trên xuống dưới) — riêng thói quen này đã giúp bạn nổi bật khi phỏng vấn.',
      ],
      related: [
        { href: '/courses/data-engineering', title: 'Data Engineering', why: 'Học kèm: dữ liệu sạch từ đâu ra, và bảng so sánh nghề ở bài 11.1.' },
        { href: '/courses/machine-learning', title: 'Machine Learning Fundamentals', why: 'Học sau: từ giải thích sang dự đoán, bằng scikit-learn.' },
        { href: '/courses/spark-lakehouse', title: 'Apache Spark & Lakehouse', why: 'Học sau hoặc học kèm: nền tảng chứa dữ liệu LabFlow.' },
        { href: '/courses/mlops-llmops', title: 'MLOps & LLMOps', why: 'Học sau nữa: đưa mô hình lên production và giám sát nó.' },
      ],
      projects: [
        'Phân tích dữ liệu sử dụng phòng lab và cảm biến của LabFlow: giờ cao điểm, tỉ lệ đặt rồi không đến, và chính sách nhắc lịch có thật sự hiệu quả (dự án cuối khoá).',
        'Làm lại trọn vẹn một bộ dữ liệu A/B test công khai: tính cỡ mẫu, kiểm SRM, kết quả, và một bản ghi nhớ quyết định một trang.',
        'Ước lượng tác động của một thay đổi chính sách bằng difference-in-differences trên dữ liệu công khai của Việt Nam hoặc dữ liệu mở của chính phủ.',
        'Dự báo nhu cầu theo ngày cho một cửa hàng nhỏ hoặc căng-tin và báo cáo cả độ bất định, không chỉ một con số.',
        'Bộ sưu tập "biểu đồ nói dối": lấy các biểu đồ gây hiểu lầm ngoài đời và vẽ lại trung thực bằng seaborn.',
      ],
      summary: [
        'Thống kê quan trọng khi dữ liệu là mẫu, nhiễu có thể đánh lừa bạn và quyết định tốn kém.',
        'Analyst, data scientist, product analyst và analytics engineer dùng chung công cụ nhưng khác trọng tâm.',
        'Học bằng câu hỏi thật và mô phỏng trước; giữ mọi phân tích tái lập được.',
      ],
      next: 'Bài 0.1 — phòng lab phân tích: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC và Quarto.',
    },
  },
};
