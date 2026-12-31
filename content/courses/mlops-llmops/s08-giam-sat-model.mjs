/**
 * mlops-llmops — Chương 8 — Giám sát model: các bài ĐÃ SOẠN (21/12/2026, đợt rà soát khoá học theo ghi chú
 * ~/Documents/Skydive/Ghi-chu-ra-soat-khoa-hoc.rtf — nhóm "AI và dữ liệu": drift, giám sát sản xuất).
 *
 * Soạn: Claude (phiên rà soát khoá học, nhánh courses/ra-soat-2112). Mọi con số trong ví dụ là TÍNH TAY từ dữ liệu
 * nhỏ ghi ngay trong bài (không phải output máy chạy) — bài ghi rõ "kết quả tính tay"; người học chạy code để đối chiếu.
 * Nguồn đã kiểm bằng curl ngày 21/12/2026 (HTTP 200):
 *   • Evidently docs — explainer_drift + customize_data_drift (bản thư viện 0.7.x; PyPI mới nhất lúc kiểm 0.7.23):
 *     mặc định ≤1000 dòng tham chiếu: KS (số), chi-squared (phân loại), z-test (nhị phân), ngưỡng p 0,05;
 *     >1000 dòng: Wasserstein chuẩn hoá (số), Jensen–Shannon (phân loại), ngưỡng 0,1; PSI có sẵn, ngưỡng mặc định 0,1.
 *     Mã nguồn wasserstein_distance_norm.py: chia cho max(std(reference), 0.001).
 *   • SciPy docs — scipy.stats.ks_2samp, scipy.stats.wasserstein_distance (PyPI mới nhất lúc kiểm 1.18.1).
 *   • MIT Technology Review 11/05/2020 — model AI hỏng vì hành vi mua sắm đổi trong đại dịch.
 *   • Sculley et al., "Hidden Technical Debt in Machine Learning Systems", NeurIPS 2015.
 * Ranh giới (theo đầu tệp mlops-llmops.mjs): kiểm định thống kê NỀN thuộc statistics-data-science Ch5 (đang soạn) — ở
 * đây dạy đủ phần cần dùng ngay tại chỗ để bài tự đứng được; chỉ số/cảnh báo chung thuộc observability-monitoring Ch4, Ch9.
 * Bài 8.3–8.5 được gắn qua _bai-b.mjs. GIỮ slug bài (seeder neo chương bằng slug bài đầu).
 */

const NGUON_EN = `
<a class="link-card dl" href="https://docs.evidentlyai.com/metrics/explainer_drift" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Evidently docs — Data drift explainer</span><span class="lc-sub">Default tests and thresholds per column type (library 0.7.x, checked 21/12/2026).</span></span>
</a>
<a class="link-card dl" href="https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.ks_2samp.html" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">SciPy — scipy.stats.ks_2samp</span><span class="lc-sub">Two-sample Kolmogorov–Smirnov test: statistic and p-value.</span></span>
</a>`;
const NGUON_VI = `
<a class="link-card dl" href="https://docs.evidentlyai.com/metrics/explainer_drift" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Evidently — giải thích data drift</span><span class="lc-sub">Phép kiểm và ngưỡng mặc định theo kiểu cột (thư viện 0.7.x, kiểm 21/12/2026).</span></span>
</a>
<a class="link-card dl" href="https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.ks_2samp.html" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">SciPy — scipy.stats.ks_2samp</span><span class="lc-sub">Kiểm định Kolmogorov–Smirnov hai mẫu: thống kê và p-value.</span></span>
</a>`;

/* ───────────────────────────── 8.1 ───────────────────────────── */
const B81 = {
  title: '8.1 — Kinds of drift: data drift, concept drift, label shift|||8.1 — Các kiểu trôi dạt: data drift, concept drift, label shift',
  slug: 'mlops-8-1-loai-drift',
  type: 'LESSON',
  isFreePreview: true,
  description: 'Vì sao model không báo lỗi mà vẫn sai dần; ba kiểu trôi dạt theo xác suất có điều kiện; phân biệt drift thật với mùa vụ và lỗi dữ liệu; khi nào drift không đáng lo.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.1 · Monitoring models</span>
<h2>A model never throws an exception when it starts being wrong — the world just moves away from its training data</h2>
<p class="lead">A web server that breaks returns a 500 and an alert fires. A model that breaks keeps returning answers with full confidence: the HTTP status is 200, latency is fine, and the predictions are quietly worse every week. This lesson gives you the vocabulary to say <em>what</em> changed — the inputs, the answers, or the relationship between them — because each kind needs a different fix.</p>

<h3>1. Start from zero: what "the distribution" of data means</h3>
<p>Take one input of LabFlow's anomaly model: the temperature a lab sensor reports every minute. If you collect a month of readings and draw a histogram (how many readings fell between 20–21 °C, 21–22 °C, …), the shape you see is the <strong>distribution</strong> of that feature. A model learns from the distributions it saw during training. Statisticians write <code>P(X)</code> for the distribution of inputs X, <code>P(Y)</code> for the distribution of the answer Y ("anomaly" / "normal"), and <code>P(Y | X)</code> — read "Y given X" — for the rule the model is trying to learn: <em>given these readings, how likely is an anomaly?</em></p>
<div class="callout ok"><p><strong>Everyday picture.</strong> A street-food seller learned "on rainy days I sell more hot noodles". Rainy days becoming more frequent is a change in P(X). People suddenly preferring bubble tea even when it rains is a change in P(Y | X): the old rule itself is no longer true.</p></div>

<h3>2. The three kinds, precisely</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Data drift (covariate shift)</span><span class="v">P(X) changes, P(Y | X) stays. <small>Three new labs open on a hotter top floor. The sensors are accurate and the rule still holds, but the model now sees temperatures it rarely saw in training.</small></span></div>
  <div class="kv"><span class="k">Label shift (prior shift)</span><span class="v">P(Y) changes, P(X | Y) stays. <small>Anomalies used to be 1% of readings; during an aircon failure week they are 8%. Each anomaly still "looks" the same.</small></span></div>
  <div class="kv"><span class="k">Concept drift</span><span class="v">P(Y | X) changes. <small>The lab installs a cryogenic freezer: −80 °C next to it is now <em>normal</em>. Same input, different correct answer. Only fresh labels reveal this.</small></span></div>
</div>
<p>These are the definitions used in Chip Huyen, <em>Designing Machine Learning Systems</em> (O'Reilly, 2022), chapter 8, and they follow from one identity: <code>P(X, Y) = P(Y | X) · P(X) = P(X | Y) · P(Y)</code>. Any change in the joint distribution must show up in at least one factor.</p>

<h3>3. Things that look like drift but are not (and are often worse)</h3>
<ul>
<li><strong>Seasonality.</strong> Lab temperature is higher in June than in January every year. If your reference window is "last January", every summer looks like drift. Compare against the same season, or include several seasons in the reference.</li>
<li><strong>Training–serving skew.</strong> The feature is computed differently in production than in training (°F vs °C, a missing value filled with 0 instead of the mean, a timezone shift). The world did not change — your pipeline did. This is a bug, not drift; fix the code, do not retrain.</li>
<li><strong>Upstream data incidents.</strong> A sensor dies and sends a constant 0; a schema change renames a column so it arrives empty. Drift detectors catch these loudly, which is one of their most useful jobs. Sculley et al. (NeurIPS 2015) list such "data dependencies" as a main source of hidden technical debt.</li>
</ul>

<h3>4. Real situations</h3>
<ul>
<li><strong>2020, the pandemic.</strong> MIT Technology Review (11 May 2020) described a sauce seller whose inventory forecasts broke when unusually large orders arrived. Featurespace’s fraud detection system was much less affected, so the lesson for an operator is to check the traffic each model actually sees before deciding to retrain it.</li>
<li><strong>Fraud is adversarial concept drift.</strong> 🕵️ Attackers change their behaviour precisely <em>because</em> the model catches the old pattern. The fraud still happens, it just no longer looks like your training examples. Defence: monitor, keep a human review queue, retrain on recent labelled cases, and never assume last quarter's rule still holds.</li>
<li><strong>Data poisoning.</strong> 🕵️ If you retrain automatically on user feedback, someone can feed you bad labels on purpose so the next model learns their pattern as "normal". This is why lesson 8.5 insists that retraining may be automatic but promotion to production has a human gate.</li>
</ul>

<h3>5. When drift does not matter</h3>
<p>Drift on a feature the model barely uses, or drift that stays inside the range the model handled well during validation, may cost nothing. Drift is a <em>reason to look</em>, not an automatic incident. What you ultimately care about is model quality (lesson 8.3 covers measuring it when labels are late) and the business outcome. A sound habit: alert on drift of the few most important features, and only page a human when drift coincides with a drop in a quality or business signal.</p>

<div class="callout warn"><p><strong>"What if" thinking.</strong> What if every feature drifts at the same minute? That is almost never the world — it is almost always a pipeline incident (a deploy, a schema change, a dead upstream). Check what changed in your data path first, exactly like the incident habit "what changed?" in /courses/incident-response.</p></div>

<div class="practice"><h3>🧪 Practice (10–15 min)</h3>
<p>Classify each scenario as data drift, label shift, concept drift, seasonality, or training–serving skew. Write one sentence of reasoning for each before opening the answers.</p>
<ol>
<li>A firmware update makes humidity sensors report percent as 0–1 instead of 0–100.</li>
<li>Exam season: the booking model sees three times more evening bookings, and students still behave the same way per hour.</li>
<li>The lab changes its policy: equipment idle for 30 minutes is now automatically switched off, so a sudden temperature drop is normal.</li>
<li>December readings differ from the July reference window, exactly as they did last December.</li>
<li>A lightning storm week: the share of genuine power-cut anomalies jumps from 1% to 6%.</li>
</ol>
<details><summary>Answers</summary>
<p>1 — training–serving skew (a unit/pipeline bug, fix the code). 2 — data drift (P(X) moved; the rule per input did not). 3 — concept drift (same reading, different correct label). 4 — seasonality (compare like with like). 5 — label shift (more anomalies, each still looks like an anomaly).</p></details>
<p><strong>Done when:</strong> you got at least 4 of 5 and can explain scenario 1 vs 3 without the words "the data changed".</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Distribution</span><span class="v">How often each value (or range) of a variable occurs.</span></div>
  <div class="kv"><span class="k">P(Y | X)</span><span class="v">Probability of the answer given the inputs — the rule a model learns.</span></div>
  <div class="kv"><span class="k">Reference window</span><span class="v">The data you compare against (often training or validation data).</span></div>
  <div class="kv"><span class="k">Training–serving skew</span><span class="v">Same feature computed differently in training and in production.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Models fail silently; you must measure inputs, outputs and, when possible, quality.</li><li>Data drift = P(X) moves; label shift = P(Y) moves; concept drift = P(Y | X) moves.</li><li>Seasonality, skew and upstream incidents imitate drift — rule them out first.</li><li>Drift is a reason to investigate, not automatically an outage.</li></ul>
<a class="link-card dl" href="https://www.technologyreview.com/2020/05/11/1001563/covid-pandemic-broken-ai-machine-learning-amazon-retail-fraud-humans-in-the-loop/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">MIT Technology Review (11/05/2020) — pandemic behaviour broke AI models</span><span class="lc-sub">The real-world case referenced in section 4.</span></span>
</a>
<a class="link-card dl" href="https://papers.nips.cc/paper_files/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Sculley et al. — Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)</span><span class="lc-sub">Data dependencies and why ML systems decay.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.1 · Giám sát model</span>
<h2>Model không bao giờ ném lỗi khi nó bắt đầu sai — chỉ là thế giới đã trôi xa khỏi dữ liệu huấn luyện</h2>
<p class="lead">Một web server hỏng thì trả 500 và cảnh báo nổ. Một model hỏng thì vẫn trả lời đầy tự tin: mã HTTP vẫn 200, độ trễ vẫn đẹp, còn dự đoán thì tệ dần mỗi tuần mà không ai hay. Bài này cho bạn bộ từ vựng để nói <em>cái gì</em> đã đổi — đầu vào, đáp án, hay quan hệ giữa hai thứ — vì mỗi kiểu cần một cách xử lý khác nhau.</p>

<h3>1. Từ số 0: "phân phối" của dữ liệu là gì</h3>
<p>Lấy một đầu vào của model phát hiện bất thường trong LabFlow: nhiệt độ cảm biến phòng lab gửi về mỗi phút. Gom một tháng số đo rồi vẽ biểu đồ cột (bao nhiêu lần đo rơi vào 20–21 °C, 21–22 °C, …) — hình dạng đó là <strong>phân phối</strong> (distribution) của đặc trưng ấy. Model học từ những phân phối nó thấy lúc huấn luyện. Người làm thống kê viết <code>P(X)</code> cho phân phối của đầu vào X, <code>P(Y)</code> cho phân phối của đáp án Y ("bất thường" / "bình thường"), và <code>P(Y | X)</code> — đọc là "Y khi biết X" — cho quy luật model đang cố học: <em>với các số đo này, khả năng bất thường là bao nhiêu?</em></p>
<div class="callout ok"><p><strong>Liên tưởng đời thường.</strong> Cô bán hàng rong rút ra "trời mưa thì bán được nhiều mì nóng". Số ngày mưa tăng lên là P(X) đổi. Còn khách bỗng chuộng trà sữa kể cả khi mưa là P(Y | X) đổi: chính quy luật cũ không còn đúng.</p></div>

<h3>2. Ba kiểu trôi dạt, nói cho chính xác</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Data drift (dịch chuyển đầu vào)</span><span class="v">P(X) đổi, P(Y | X) giữ nguyên. <small>Trường mở thêm ba phòng lab ở tầng áp mái nóng hơn. Cảm biến vẫn đo đúng, quy luật cũ vẫn đúng, nhưng model gặp nhiều nhiệt độ cao hơn lúc huấn luyện.</small></span></div>
  <div class="kv"><span class="k">Label shift (dịch chuyển nhãn)</span><span class="v">P(Y) đổi, P(X | Y) giữ nguyên. <small>Bất thường thường chiếm 1% số đo; tuần điều hoà hỏng thì lên 8%. Mỗi ca bất thường vẫn "trông" như trước.</small></span></div>
  <div class="kv"><span class="k">Concept drift (trôi khái niệm)</span><span class="v">P(Y | X) đổi. <small>Lab lắp tủ âm sâu: −80 °C cạnh nó giờ là <em>bình thường</em>. Cùng đầu vào, đáp án đúng đã khác. Chỉ nhãn mới mới lộ ra điều này.</small></span></div>
</div>
<p>Đây là định nghĩa trong sách của Chip Huyen, <em>Designing Machine Learning Systems</em> (O'Reilly, 2022), chương 8, và chúng suy ra từ một đẳng thức: <code>P(X, Y) = P(Y | X) · P(X) = P(X | Y) · P(Y)</code>. Phân phối chung đổi thì ít nhất một thừa số phải đổi.</p>

<h3>3. Những thứ trông giống drift nhưng không phải (và thường tệ hơn)</h3>
<ul>
<li><strong>Mùa vụ.</strong> Nhiệt độ phòng lab tháng 6 năm nào cũng cao hơn tháng 1. Nếu cửa sổ tham chiếu là "tháng 1 năm ngoái" thì mùa hè nào cũng thành drift. Hãy so cùng mùa, hoặc cho cửa sổ tham chiếu trải nhiều mùa.</li>
<li><strong>Lệch huấn luyện–phục vụ (training–serving skew).</strong> Đặc trưng được tính khác nhau giữa lúc huấn luyện và trên production (°F với °C, giá trị thiếu điền 0 thay vì trung bình, lệch múi giờ). Thế giới không đổi — pipeline của bạn đổi. Đây là lỗi, không phải drift; sửa code, đừng huấn luyện lại.</li>
<li><strong>Sự cố dữ liệu phía trên.</strong> Một cảm biến chết và gửi số 0 mãi; đổi schema làm một cột đổi tên nên tới nơi thì rỗng. Bộ dò drift bắt những thứ này rất to — và đó là một trong những việc có ích nhất của nó. Sculley và cộng sự (NeurIPS 2015) xếp loại "phụ thuộc dữ liệu" này vào nguồn chính của nợ kỹ thuật ẩn.</li>
</ul>

<h3>4. Tình huống thật</h3>
<ul>
<li><strong>2020, đại dịch.</strong> MIT Technology Review (11/05/2020) kể chuyện một công ty bán nước xốt gặp lỗi dự báo tồn kho khi nhận đơn hàng lớn bất thường. Hệ thống phát hiện gian lận của Featurespace lại ít bị ảnh hưởng, nên trước khi huấn luyện lại bạn cần xem từng model thực sự gặp loại dữ liệu nào.</li>
<li><strong>Gian lận là concept drift có chủ đích.</strong> 🕵️ Kẻ gian đổi cách làm chính <em>vì</em> model đã bắt được cách cũ. Gian lận vẫn xảy ra, chỉ là không còn giống ví dụ huấn luyện. Cách phòng: giám sát, giữ hàng đợi để người duyệt, huấn luyện lại bằng ca có nhãn gần đây, và đừng bao giờ coi quy luật quý trước là còn đúng.</li>
<li><strong>Đầu độc dữ liệu (data poisoning).</strong> 🕵️ Nếu bạn tự huấn luyện lại bằng phản hồi người dùng, ai đó có thể cố ý đưa nhãn sai để model sau học mẫu của họ thành "bình thường". Vì vậy bài 8.5 nhấn mạnh: huấn luyện lại có thể tự động, nhưng đưa lên production phải có người duyệt.</li>
</ul>

<h3>5. Khi nào drift không đáng lo</h3>
<p>Drift ở một đặc trưng model gần như không dùng, hoặc drift vẫn nằm trong vùng model đã chạy tốt lúc kiểm định, có thể chẳng tốn gì. Drift là <em>lý do để nhìn kỹ</em>, không tự động là sự cố. Thứ bạn thật sự quan tâm là chất lượng model (bài 8.3 dạy đo khi nhãn đến muộn) và kết quả kinh doanh. Thói quen tốt: cảnh báo drift cho vài đặc trưng quan trọng nhất, và chỉ gọi người khi drift trùng với một tín hiệu chất lượng hoặc kinh doanh đi xuống.</p>

<div class="callout warn"><p><strong>Thử nghĩ "nếu… thì sao".</strong> Nếu mọi đặc trưng cùng drift trong một phút? Gần như không bao giờ là thế giới đổi — gần như luôn là sự cố pipeline (một lần deploy, đổi schema, nguồn phía trên chết). Hãy kiểm "cái gì vừa thay đổi" trên đường đi của dữ liệu trước, đúng thói quen ứng phó sự cố ở /courses/incident-response.</p></div>

<div class="practice"><h3>🧪 Thực hành (10–15 phút)</h3>
<p>Xếp mỗi tình huống vào: data drift, label shift, concept drift, mùa vụ, hoặc lệch huấn luyện–phục vụ. Viết một câu lý do cho từng cái rồi mới mở đáp án.</p>
<ol>
<li>Bản cập nhật firmware làm cảm biến độ ẩm gửi phần trăm dạng 0–1 thay vì 0–100.</li>
<li>Mùa thi: model đặt phòng thấy lượt đặt buổi tối gấp ba, còn hành vi của sinh viên theo từng giờ vẫn như cũ.</li>
<li>Lab đổi quy định: thiết bị rảnh 30 phút sẽ tự tắt, nên nhiệt độ tụt đột ngột giờ là bình thường.</li>
<li>Số đo tháng 12 khác cửa sổ tham chiếu tháng 7, y hệt tháng 12 năm ngoái.</li>
<li>Tuần giông bão: tỉ lệ bất thường do mất điện thật tăng từ 1% lên 6%.</li>
</ol>
<details><summary>Đáp án</summary>
<p>1 — lệch huấn luyện–phục vụ (lỗi đơn vị trong pipeline, sửa code). 2 — data drift (P(X) dịch; quy luật theo từng đầu vào không đổi). 3 — concept drift (cùng số đo, nhãn đúng đã khác). 4 — mùa vụ (so cùng kỳ). 5 — label shift (nhiều bất thường hơn, mỗi ca vẫn trông như bất thường).</p></details>
<p><strong>Đạt khi:</strong> đúng ít nhất 4/5 và giải thích được khác nhau giữa tình huống 1 và 3 mà không dùng câu "dữ liệu đổi".</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Phân phối</span><span class="v">Mỗi giá trị (hay khoảng giá trị) của một biến xuất hiện thường tới đâu.</span></div>
  <div class="kv"><span class="k">P(Y | X)</span><span class="v">Xác suất của đáp án khi biết đầu vào — quy luật model học.</span></div>
  <div class="kv"><span class="k">Cửa sổ tham chiếu</span><span class="v">Dữ liệu dùng làm mốc so sánh (thường là dữ liệu huấn luyện hoặc kiểm định).</span></div>
  <div class="kv"><span class="k">Lệch huấn luyện–phục vụ</span><span class="v">Cùng một đặc trưng nhưng tính khác nhau lúc huấn luyện và trên production.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Model hỏng trong im lặng; phải đo đầu vào, đầu ra và — khi được — chất lượng.</li><li>Data drift = P(X) dịch; label shift = P(Y) dịch; concept drift = P(Y | X) dịch.</li><li>Mùa vụ, lệch pipeline và sự cố nguồn dữ liệu giả dạng drift — loại trừ chúng trước.</li><li>Drift là lý do để điều tra, không tự động là sự cố.</li></ul>
<a class="link-card dl" href="https://www.technologyreview.com/2020/05/11/1001563/covid-pandemic-broken-ai-machine-learning-amazon-retail-fraud-humans-in-the-loop/" target="_blank" rel="noopener">
  <span class="lc-ico">📰</span>
  <span class="lc-body"><span class="lc-title">MIT Technology Review (11/05/2020) — hành vi thời đại dịch làm hỏng model AI</span><span class="lc-sub">Ca thật được nhắc ở mục 4.</span></span>
</a>
<a class="link-card dl" href="https://papers.nips.cc/paper_files/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Sculley và cộng sự — Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)</span><span class="lc-sub">Phụ thuộc dữ liệu và vì sao hệ thống ML mục dần.</span></span>
</a>
</div>
`,
};

/* ───────────────────────────── 8.2 ───────────────────────────── */
const B82 = {
  title: '8.2 — Measuring drift: PSI, KS test, Wasserstein — with Evidently|||8.2 — Đo trôi dạt: PSI, kiểm định KS, Wasserstein — bằng Evidently',
  slug: 'mlops-8-2-do-drift',
  type: 'LESSON',
  isFreePreview: true,
  description: 'Tính tay PSI, thống kê KS và khoảng cách Wasserstein trên dữ liệu nhỏ, rồi làm lại bằng numpy/scipy và Evidently 0.7; chọn cửa sổ, ngưỡng, và các bẫy khi dữ liệu lớn.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.2 · Monitoring models</span>
<h2>Three ways to put a number on "these two histograms look different" — computed by hand first, then by a library</h2>
<p class="lead">Lesson 8.1 named the kinds of drift. To alert on drift you need one number per feature and a threshold. Here you will compute the three most common scores on data small enough to do with a pencil — the Population Stability Index (PSI), the Kolmogorov–Smirnov (KS) statistic and the Wasserstein distance — then see the same scores in numpy/scipy and in Evidently, and learn where each one lies to you.</p>

<h3>1. Two windows: reference vs current</h3>
<p>Every drift score compares two samples of the same feature. The <strong>reference</strong> window is what "normal" looked like — usually the validation set the model was approved on, or a recent stable month. The <strong>current</strong> window is what production sees now — e.g. the last 24 hours. Choosing these windows is half the job: too short a current window is noisy, a reference from another season creates false alarms (lesson 8.1, section 3).</p>

<h3>2. PSI — Population Stability Index (binned)</h3>
<p>Split the feature into bins (ranges) using the reference data, then compare the share of rows per bin. With <code>e<sub>i</sub></code> the reference share and <code>a<sub>i</sub></code> the current share of bin i:</p>
<pre><code class="language-text">PSI = Σ (a_i − e_i) × ln(a_i / e_i)</code></pre>
<p><code>ln</code> is the natural logarithm. Each term is never negative (if a<sub>i</sub> &gt; e<sub>i</sub> both factors are positive; if smaller, both are negative), so PSI is 0 only when the shares are identical.</p>
<p><strong>Worked example (computed by hand).</strong> LabFlow temperature, 4 bins built so that the reference has 25% in each. Today's shares are 10%, 20%, 30%, 40% (readings moved up):</p>
<table><thead><tr><th>Bin</th><th>e (ref)</th><th>a (now)</th><th>(a − e) × ln(a/e)</th></tr></thead><tbody>
<tr><td>1</td><td>0.25</td><td>0.10</td><td>(−0.15) × ln 0.4 = 0.1374</td></tr>
<tr><td>2</td><td>0.25</td><td>0.20</td><td>(−0.05) × ln 0.8 = 0.0112</td></tr>
<tr><td>3</td><td>0.25</td><td>0.30</td><td>0.05 × ln 1.2 = 0.0091</td></tr>
<tr><td>4</td><td>0.25</td><td>0.40</td><td>0.15 × ln 1.6 = 0.0705</td></tr>
<tr><td><strong>PSI</strong></td><td>1.00</td><td>1.00</td><td><strong>0.2282</strong></td></tr>
</tbody></table>
<p>A widely used rule of thumb from credit-risk scorecards reads PSI &lt; 0.1 as "stable", 0.1–0.25 as "some shift, investigate", &gt; 0.25 as "major shift". Treat these as conventions, not laws; Evidently's default PSI threshold is 0.1. A shift from 25/25/25/25 to 24/26/25/25 gives PSI ≈ 0.0008 — tiny, as it should be.</p>
<div class="callout warn"><p><strong>Trap: an empty bin.</strong> If a bin has 0 rows in either window, ln(a/e) is infinite. Libraries replace 0 with a tiny value (an "epsilon"); hand-written code must do the same, or one missing category turns PSI into <code>inf</code> and your alert fires forever.</p></div>

<h3>3. KS — the largest gap between two cumulative curves</h3>
<p>The <strong>empirical cumulative distribution function</strong> (ECDF) answers "what share of values is ≤ x?". Draw it for both windows; the KS statistic D is the biggest vertical gap between the two curves (0 = identical, 1 = no overlap at all).</p>
<p><strong>Worked example.</strong> Reference = [1, 2, 3, 4, 5], current = [3, 4, 5, 6, 7]. At x = 2 the reference ECDF is 2/5 = 0.4 and the current is 0/5 = 0, a gap of 0.4. Check other points: at x = 3 it is 0.6 vs 0.2 (gap 0.4), at x = 5 it is 1.0 vs 0.6 (gap 0.4). So <strong>D = 0.4</strong>.</p>
<p>scipy's <code>ks_2samp</code> also returns a p-value: the probability of seeing a gap at least this large if both samples came from the same distribution. With 5 values per side even D = 0.4 is not significant — run it and see. Evidently uses the KS test by default for numeric columns when the reference has ≤ 1000 rows and flags drift when p ≤ 0.05.</p>
<div class="callout warn"><p><strong>Trap: big data makes everything "significant".</strong> With a million rows a p-value is tiny for a shift nobody cares about. That is why Evidently switches, above 1000 reference rows, from p-value tests to <em>distances</em> with a fixed threshold. Always ask "how big is the change?", not only "is it non-zero?".</p></div>

<h3>4. Wasserstein — how far you must move the dirt</h3>
<p>Imagine each histogram as a pile of sand. The (first) Wasserstein distance is the least average distance you must move sand to turn one pile into the other — also called the earth mover's distance. Unlike KS it is in the feature's own units (°C here).</p>
<p><strong>Worked example.</strong> Same two samples. For equal-size samples, sort both and average the absolute differences: |1−3|, |2−4|, |3−5|, |4−6|, |5−7| are all 2, so <strong>W = 2 °C</strong>. Evidently "normalises" it by the reference standard deviation so one threshold works for every feature: std([1..5]) = √2 ≈ 1.414 (population std, as <code>np.std</code> computes by default), so the normed score is 2 / 1.414 ≈ <strong>1.41</strong>, far above the default threshold 0.1.</p>

<h3>5. The same numbers in code</h3>
<p>Below is the code to reproduce every number above. The numbers in the comments are the hand calculations; run the code yourself and compare — that comparison is the point of the exercise.</p>
<pre><code class="language-python">import numpy as np
from scipy.stats import ks_2samp, wasserstein_distance

def psi(expected_share, actual_share, eps=1e-6):
    e = np.clip(np.asarray(expected_share, float), eps, None)
    a = np.clip(np.asarray(actual_share, float), eps, None)
    return float(np.sum((a - e) * np.log(a / e)))

print(round(psi([.25, .25, .25, .25], [.10, .20, .30, .40]), 4))  # hand: 0.2282

ref = np.array([1, 2, 3, 4, 5]); cur = np.array([3, 4, 5, 6, 7])
res = ks_2samp(ref, cur)
print(res.statistic)                                   # hand: 0.4
w = wasserstein_distance(ref, cur)
print(w, w / max(np.std(ref), 0.001))                  # hand: 2.0 and about 1.414</code></pre>
<p>And with Evidently 0.7 (API checked against the official quickstart and the <code>Report.run</code> source on 21/12/2026: <code>report.run(current, reference)</code>; plain pandas DataFrames are accepted and column types are inferred — to fix types yourself, wrap each frame with <code>Dataset.from_pandas(df, data_definition=DataDefinition(...))</code> as the quickstart does):</p>
<p>In a separate environment use <code>pip install "evidently==0.7.23" "pandas&lt;3.1"</code>. With pandas 3.1.2 the import fails because Evidently still expects <code>infer_dtype_from_object</code>. The reviewer verified this combination with pandas 3.0.6.</p>
<pre><code class="language-python">import pandas as pd
from evidently import Report
from evidently.presets import DataDriftPreset

reference = pd.read_parquet("sensor_reference.parquet")   # e.g. validation month
current   = pd.read_parquet("sensor_last_24h.parquet")

report = Report([DataDriftPreset()])
snapshot = report.run(current, reference)    # first argument = current, second = reference
snapshot.save_html("drift_report.html")</code></pre>
<div class="callout ok"><p><strong>Evidently defaults (docs, library 0.7.x).</strong> Reference ≤ 1000 rows: KS for numeric, chi-squared for categorical, z-test for binary, drift if p ≤ 0.05. Reference &gt; 1000 rows: normed Wasserstein for numeric, Jensen–Shannon for categorical, drift if score ≥ 0.1. Dataset-level drift: you choose the share of drifted columns (e.g. 50%). You can switch any column to PSI with <code>method="psi"</code>.</p></div>
<p>For a concrete comparison the reviewer ran the preset on LabFlow bookings, with July and August as reference and all rows from October 1 as current. Of three columns only <code>lead_hours</code> exceeded the 0.1 threshold, with a normalized Wasserstein score of 5.68. The same measure gave 0.0425 for <code>start_hour</code>, while Jensen–Shannon gave 0.0127 for <code>minutes</code>.</p>

<h3>6. Choosing which score to alert on</h3>
<ul>
<li><strong>PSI</strong> — easy to explain to non-engineers, works for categories, but depends on how you bin.</li>
<li><strong>KS</strong> — no binning, but on large samples the p-value cries wolf; use the statistic D with a threshold instead.</li>
<li><strong>Wasserstein</strong> — in real units ("readings moved up by 2 °C"), sensitive to how far values moved, not only whether they moved.</li>
<li><strong>Many features ⇒ false alarms.</strong> Test 50 features at p &lt; 0.05 every hour and about 2–3 will "drift" by pure chance each time. Alert on a handful of important features, require drift to persist for several windows, or use a dataset-level share.</li>
</ul>

<div class="practice"><h3>🧪 Practice (15–20 min)</h3>
<ol>
<li>By hand: PSI for reference 40/30/20/10 % and current 25/25/25/25 %. Then run <code>psi()</code> and compare.</li>
<li>By hand: KS statistic D and Wasserstein W for reference [10, 20, 30] and current [10, 20, 60].</li>
<li>Explain in two sentences why a KS p-value of 0.0000001 on 2 million rows does not by itself justify waking someone up.</li>
</ol>
<details><summary>Answers</summary>
<p>1 — terms: (0.25−0.40)·ln(0.625) = 0.0705; (0.25−0.30)·ln(0.8333) = 0.0091; (0.25−0.20)·ln(1.25) = 0.0112; (0.25−0.10)·ln(2.5) = 0.1374; PSI ≈ 0.2282 (the same terms as the worked example, in a different order).<br>
2 — ECDFs agree up to 20; at x = 30 reference is 1.0 and current is 2/3, so D = 1/3 ≈ 0.333. Sorted differences |10−10|, |20−20|, |30−60| = 0, 0, 30 ⇒ W = 30/3 = 10.<br>
3 — with huge samples the test detects even negligible differences, so p tells you "not identical", not "big enough to matter"; look at the size of the shift (D, W, PSI) and at quality/business signals.</p></details>
<p><strong>Done when:</strong> your hand results match the code to 3 decimals and you can say which score you would alert on for a temperature feature and why.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">PSI</span><span class="v">Binned score Σ (a − e)·ln(a/e); 0 means identical shares.</span></div>
  <div class="kv"><span class="k">ECDF</span><span class="v">Share of values ≤ x, for every x.</span></div>
  <div class="kv"><span class="k">KS statistic D</span><span class="v">Largest gap between two ECDFs (0 to 1).</span></div>
  <div class="kv"><span class="k">Wasserstein distance</span><span class="v">Least average "moving distance" between two distributions, in feature units.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Drift scores compare a reference window with a current window — choose both deliberately.</li><li>PSI (binned), KS (largest ECDF gap) and Wasserstein (moving distance) each answer a slightly different question.</li><li>On large data, prefer effect sizes with thresholds over p-values.</li><li>Evidently 0.7 picks tests by column type and size; you can override with PSI or custom thresholds.</li></ul>
${NGUON_EN}
<a class="link-card dl" href="https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.wasserstein_distance.html" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">SciPy — scipy.stats.wasserstein_distance</span><span class="lc-sub">First Wasserstein distance between two 1-D distributions.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.2 · Giám sát model</span>
<h2>Ba cách biến câu "hai biểu đồ này trông khác nhau" thành một con số — tính tay trước, rồi mới dùng thư viện</h2>
<p class="lead">Bài 8.1 đặt tên cho các kiểu drift. Muốn cảnh báo drift, bạn cần một con số cho mỗi đặc trưng và một ngưỡng. Bài này cho bạn tính ba điểm số hay dùng nhất trên dữ liệu đủ nhỏ để làm bằng bút chì — chỉ số ổn định quần thể PSI, thống kê Kolmogorov–Smirnov (KS) và khoảng cách Wasserstein — rồi xem cùng các số đó trong numpy/scipy và Evidently, và biết mỗi cái "nói dối" ở đâu.</p>

<h3>1. Hai cửa sổ: tham chiếu và hiện tại</h3>
<p>Mọi điểm drift đều so hai mẫu của cùng một đặc trưng. Cửa sổ <strong>tham chiếu</strong> (reference) là "bình thường" trông thế nào — thường là tập kiểm định mà model đã được duyệt, hoặc một tháng ổn định gần đây. Cửa sổ <strong>hiện tại</strong> (current) là thứ production đang thấy — ví dụ 24 giờ qua. Chọn hai cửa sổ này là một nửa công việc: cửa sổ hiện tại quá ngắn thì nhiễu, tham chiếu lấy từ mùa khác thì báo động giả (bài 8.1, mục 3).</p>

<h3>2. PSI — chỉ số ổn định quần thể (chia khoảng)</h3>
<p>Chia đặc trưng thành các khoảng (bin) dựa trên dữ liệu tham chiếu, rồi so tỉ lệ số dòng trong từng khoảng. Với <code>e<sub>i</sub></code> là tỉ lệ ở tham chiếu và <code>a<sub>i</sub></code> là tỉ lệ hiện tại của khoảng i:</p>
<pre><code class="language-text">PSI = Σ (a_i − e_i) × ln(a_i / e_i)</code></pre>
<p><code>ln</code> là logarit tự nhiên. Mỗi số hạng không bao giờ âm (a<sub>i</sub> &gt; e<sub>i</sub> thì hai thừa số cùng dương; nhỏ hơn thì cùng âm), nên PSI chỉ bằng 0 khi các tỉ lệ y hệt nhau.</p>
<p><strong>Ví dụ (kết quả tính tay).</strong> Nhiệt độ LabFlow, 4 khoảng dựng sao cho tham chiếu có 25% mỗi khoảng. Hôm nay tỉ lệ là 10%, 20%, 30%, 40% (số đo dịch lên):</p>
<table><thead><tr><th>Khoảng</th><th>e (tham chiếu)</th><th>a (hiện tại)</th><th>(a − e) × ln(a/e)</th></tr></thead><tbody>
<tr><td>1</td><td>0,25</td><td>0,10</td><td>(−0,15) × ln 0,4 = 0,1374</td></tr>
<tr><td>2</td><td>0,25</td><td>0,20</td><td>(−0,05) × ln 0,8 = 0,0112</td></tr>
<tr><td>3</td><td>0,25</td><td>0,30</td><td>0,05 × ln 1,2 = 0,0091</td></tr>
<tr><td>4</td><td>0,25</td><td>0,40</td><td>0,15 × ln 1,6 = 0,0705</td></tr>
<tr><td><strong>PSI</strong></td><td>1,00</td><td>1,00</td><td><strong>0,2282</strong></td></tr>
</tbody></table>
<p>Quy ước kinh nghiệm hay dùng, xuất phát từ thẻ điểm tín dụng: PSI &lt; 0,1 là "ổn định", 0,1–0,25 là "có dịch chuyển, cần xem", &gt; 0,25 là "dịch chuyển lớn". Đó là quy ước, không phải định luật; ngưỡng PSI mặc định của Evidently là 0,1. Dịch từ 25/25/25/25 sang 24/26/25/25 cho PSI ≈ 0,0008 — rất nhỏ, đúng như mong đợi.</p>
<div class="callout warn"><p><strong>Bẫy: khoảng rỗng.</strong> Khoảng nào có 0 dòng ở một trong hai cửa sổ thì ln(a/e) thành vô cực. Thư viện thay 0 bằng một số rất nhỏ ("epsilon"); code tự viết cũng phải làm vậy, không thì chỉ một nhóm vắng mặt cũng biến PSI thành <code>inf</code> và cảnh báo nổ mãi.</p></div>

<h3>3. KS — khoảng hở lớn nhất giữa hai đường tích luỹ</h3>
<p><strong>Hàm phân phối tích luỹ thực nghiệm</strong> (ECDF) trả lời "bao nhiêu phần giá trị ≤ x?". Vẽ nó cho cả hai cửa sổ; thống kê KS là D = khoảng hở theo chiều dọc lớn nhất giữa hai đường (0 = trùng khít, 1 = không chồng lên nhau chút nào).</p>
<p><strong>Ví dụ.</strong> Tham chiếu = [1, 2, 3, 4, 5], hiện tại = [3, 4, 5, 6, 7]. Tại x = 2, ECDF tham chiếu là 2/5 = 0,4, hiện tại là 0/5 = 0, hở 0,4. Kiểm các điểm khác: x = 3 là 0,6 với 0,2 (hở 0,4), x = 5 là 1,0 với 0,6 (hở 0,4). Vậy <strong>D = 0,4</strong>.</p>
<p><code>ks_2samp</code> của scipy còn trả p-value: xác suất thấy khoảng hở lớn ít nhất cỡ này nếu hai mẫu đến từ cùng một phân phối. Mỗi bên chỉ 5 giá trị thì D = 0,4 vẫn chưa có ý nghĩa thống kê — hãy chạy để tự thấy. Evidently mặc định dùng kiểm định KS cho cột số khi tham chiếu ≤ 1000 dòng và báo drift khi p ≤ 0,05.</p>
<div class="callout warn"><p><strong>Bẫy: dữ liệu lớn làm mọi thứ "có ý nghĩa".</strong> Với một triệu dòng, p-value rất nhỏ ngay cả khi độ dịch chẳng ai quan tâm. Vì thế trên 1000 dòng tham chiếu, Evidently chuyển từ kiểm định p-value sang <em>khoảng cách</em> với ngưỡng cố định. Luôn hỏi "đổi bao nhiêu?", không chỉ "có khác 0 không?".</p></div>

<h3>4. Wasserstein — phải xúc cát đi bao xa</h3>
<p>Hình dung mỗi biểu đồ là một đống cát. Khoảng cách Wasserstein (bậc 1) là quãng đường trung bình ít nhất phải xúc cát để biến đống này thành đống kia — còn gọi là earth mover's distance. Khác KS, nó mang đơn vị của chính đặc trưng (ở đây là °C).</p>
<p><strong>Ví dụ.</strong> Cùng hai mẫu trên. Với hai mẫu cùng cỡ, sắp xếp cả hai rồi lấy trung bình hiệu tuyệt đối: |1−3|, |2−4|, |3−5|, |4−6|, |5−7| đều bằng 2, nên <strong>W = 2 °C</strong>. Evidently "chuẩn hoá" bằng độ lệch chuẩn của tham chiếu để một ngưỡng dùng được cho mọi đặc trưng: std([1..5]) = √2 ≈ 1,414 (độ lệch chuẩn tổng thể, đúng mặc định của <code>np.std</code>), nên điểm chuẩn hoá là 2 / 1,414 ≈ <strong>1,41</strong>, vượt xa ngưỡng mặc định 0,1.</p>

<h3>5. Cùng các con số đó bằng code</h3>
<p>Dưới đây là code tái hiện mọi con số ở trên. Số trong chú thích là kết quả tính tay; hãy tự chạy và đối chiếu — chính bước đối chiếu đó là mục đích của bài tập.</p>
<pre><code class="language-python">import numpy as np
from scipy.stats import ks_2samp, wasserstein_distance

def psi(expected_share, actual_share, eps=1e-6):
    e = np.clip(np.asarray(expected_share, float), eps, None)
    a = np.clip(np.asarray(actual_share, float), eps, None)
    return float(np.sum((a - e) * np.log(a / e)))

print(round(psi([.25, .25, .25, .25], [.10, .20, .30, .40]), 4))  # tính tay: 0.2282

ref = np.array([1, 2, 3, 4, 5]); cur = np.array([3, 4, 5, 6, 7])
res = ks_2samp(ref, cur)
print(res.statistic)                                   # tính tay: 0.4
w = wasserstein_distance(ref, cur)
print(w, w / max(np.std(ref), 0.001))                  # tính tay: 2.0 và khoảng 1.414</code></pre>
<p>Và bằng Evidently 0.7 (API đối chiếu với quickstart chính thức và mã nguồn <code>Report.run</code> ngày 21/12/2026: <code>report.run(current, reference)</code>; nhận thẳng DataFrame của pandas và tự suy kiểu cột — muốn tự định kiểu thì bọc từng bảng bằng <code>Dataset.from_pandas(df, data_definition=DataDefinition(...))</code> như quickstart):</p>
<p>Trong môi trường riêng, bạn dùng <code>pip install "evidently==0.7.23" "pandas&lt;3.1"</code>. Với pandas 3.1.2, lệnh import báo lỗi vì Evidently vẫn cần <code>infer_dtype_from_object</code>. Người duyệt đã chạy được với pandas 3.0.6.</p>
<pre><code class="language-python">import pandas as pd
from evidently import Report
from evidently.presets import DataDriftPreset

reference = pd.read_parquet("sensor_reference.parquet")   # vd: tháng dùng để kiểm định
current   = pd.read_parquet("sensor_last_24h.parquet")

report = Report([DataDriftPreset()])
snapshot = report.run(current, reference)    # tham số đầu = hiện tại, tham số sau = tham chiếu
snapshot.save_html("drift_report.html")</code></pre>
<div class="callout ok"><p><strong>Mặc định của Evidently (tài liệu, thư viện 0.7.x).</strong> Tham chiếu ≤ 1000 dòng: KS cho cột số, chi-squared cho cột phân loại, z-test cho cột nhị phân, drift khi p ≤ 0,05. Tham chiếu &gt; 1000 dòng: Wasserstein chuẩn hoá cho cột số, Jensen–Shannon cho cột phân loại, drift khi điểm ≥ 0,1. Drift cả bộ dữ liệu: bạn tự chọn tỉ lệ cột drift (vd 50%). Đổi bất kỳ cột nào sang PSI bằng <code>method="psi"</code>.</p></div>
<p>Để đối chiếu, người duyệt chạy bộ kiểm này trên lượt đặt LabFlow, lấy tháng 7–8 làm mốc và mọi dòng từ 01/10 làm dữ liệu mới. Trong ba cột chỉ <code>lead_hours</code> vượt ngưỡng 0,1 với Wasserstein chuẩn hoá 5,68. Cùng phép đo cho <code>start_hour</code> là 0,0425, còn Jensen–Shannon của <code>minutes</code> là 0,0127.</p>

<h3>6. Chọn điểm số nào để cảnh báo</h3>
<ul>
<li><strong>PSI</strong> — dễ giải thích cho người không làm kỹ thuật, dùng được cho cột phân loại, nhưng phụ thuộc cách chia khoảng.</li>
<li><strong>KS</strong> — không cần chia khoảng, nhưng trên mẫu lớn p-value hay "kêu sói"; hãy dùng chính D với một ngưỡng.</li>
<li><strong>Wasserstein</strong> — theo đơn vị thật ("số đo dịch lên 2 °C"), nhạy với việc giá trị dịch xa bao nhiêu chứ không chỉ có dịch hay không.</li>
<li><strong>Nhiều đặc trưng ⇒ báo động giả.</strong> Kiểm 50 đặc trưng ở mức p &lt; 0,05 mỗi giờ thì mỗi lần sẽ có chừng 2–3 cái "drift" chỉ do ngẫu nhiên. Hãy cảnh báo cho vài đặc trưng quan trọng, đòi drift kéo dài qua nhiều cửa sổ, hoặc dùng tỉ lệ cột drift của cả bộ.</li>
</ul>

<div class="practice"><h3>🧪 Thực hành (15–20 phút)</h3>
<ol>
<li>Tính tay: PSI cho tham chiếu 40/30/20/10 % và hiện tại 25/25/25/25 %. Rồi chạy <code>psi()</code> để đối chiếu.</li>
<li>Tính tay: thống kê KS D và Wasserstein W cho tham chiếu [10, 20, 30] và hiện tại [10, 20, 60].</li>
<li>Giải thích trong hai câu vì sao p-value KS 0,0000001 trên 2 triệu dòng tự nó chưa đủ lý do để đánh thức ai đó.</li>
</ol>
<details><summary>Đáp án</summary>
<p>1 — các số hạng: (0,25−0,40)·ln(0,625) = 0,0705; (0,25−0,30)·ln(0,8333) = 0,0091; (0,25−0,20)·ln(1,25) = 0,0112; (0,25−0,10)·ln(2,5) = 0,1374; PSI ≈ 0,2282 (cùng các số hạng của ví dụ, chỉ khác thứ tự).<br>
2 — hai ECDF trùng nhau tới 20; tại x = 30 tham chiếu là 1,0 còn hiện tại là 2/3, nên D = 1/3 ≈ 0,333. Hiệu sau khi sắp xếp |10−10|, |20−20|, |30−60| = 0, 0, 30 ⇒ W = 30/3 = 10.<br>
3 — mẫu càng lớn thì phép kiểm càng bắt được cả khác biệt không đáng kể, nên p chỉ nói "không giống hệt", không nói "đủ lớn để quan trọng"; hãy nhìn độ lớn của dịch chuyển (D, W, PSI) và tín hiệu chất lượng/kinh doanh.</p></details>
<p><strong>Đạt khi:</strong> kết quả tính tay khớp code tới 3 chữ số thập phân và bạn nói được sẽ cảnh báo bằng điểm nào cho đặc trưng nhiệt độ, vì sao.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">PSI</span><span class="v">Điểm theo khoảng Σ (a − e)·ln(a/e); 0 nghĩa là tỉ lệ y hệt.</span></div>
  <div class="kv"><span class="k">ECDF</span><span class="v">Tỉ lệ giá trị ≤ x, với mọi x.</span></div>
  <div class="kv"><span class="k">Thống kê KS (D)</span><span class="v">Khoảng hở lớn nhất giữa hai ECDF (từ 0 tới 1).</span></div>
  <div class="kv"><span class="k">Khoảng cách Wasserstein</span><span class="v">Quãng "xúc cát" trung bình ít nhất giữa hai phân phối, theo đơn vị đặc trưng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Điểm drift so cửa sổ tham chiếu với cửa sổ hiện tại — chọn cả hai có chủ đích.</li><li>PSI (chia khoảng), KS (khoảng hở ECDF lớn nhất) và Wasserstein (quãng xúc cát) trả lời những câu hỏi hơi khác nhau.</li><li>Dữ liệu lớn: ưu tiên độ lớn hiệu ứng có ngưỡng hơn p-value.</li><li>Evidently 0.7 chọn phép kiểm theo kiểu và cỡ cột; bạn đổi được sang PSI hoặc ngưỡng riêng.</li></ul>
${NGUON_VI}
<a class="link-card dl" href="https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.wasserstein_distance.html" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">SciPy — scipy.stats.wasserstein_distance</span><span class="lc-sub">Khoảng cách Wasserstein bậc 1 giữa hai phân phối một chiều.</span></span>
</a>
</div>
`,
};

/* ───────────────────────────── 8.6 Lab ───────────────────────────── */
const LAB = {
  title: '8.6 — 🧪 Lab 8: A drift report and alert decision for LabFlow sensor data|||8.6 — 🧪 Lab chương 8: Báo cáo drift và quyết định cảnh báo cho dữ liệu cảm biến LabFlow',
  slug: 'mlops-8-6-lab',
  type: 'EXERCISE',
  isFreePreview: true,
  description: 'Sinh dữ liệu cảm biến có seed, tạo ba kịch bản (lệch đơn vị, mùa vụ, drift thật), tính PSI/KS/Wasserstein + báo cáo Evidently, viết quyết định cảnh báo; có rubric 10 điểm, gợi ý ba bậc và đáp án.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lab 8</span>
<h2>Lab 8: tell a unit bug, a season and real drift apart — with numbers, then decide who gets paged</h2>
<p class="lead">You are on LabFlow's ML on-call. The anomaly model reads <code>temperature_c</code>, <code>humidity_pct</code> and <code>power_w</code> from lab sensors. You will build a reproducible reference window, inject three realistic changes, measure them with the scores from lesson 8.2, and write the alert decision an on-call engineer could act on at 3 a.m.</p>

<h3>1. Setup (starter code)</h3>
<p>Python 3.11+ with <code>numpy</code>, <code>pandas</code>, <code>scipy</code>, <code>evidently</code> (0.7.x; check with <code>pip show evidently</code>). Everything uses a fixed seed so your numbers are repeatable.</p>
<p>In a separate environment use <code>pip install "evidently==0.7.23" "pandas&lt;3.1"</code>. With pandas 3.1.2 the import fails because Evidently still expects <code>infer_dtype_from_object</code>. The reviewer verified this combination with pandas 3.0.6.</p>
<pre><code class="language-python">import numpy as np, pandas as pd
rng = np.random.default_rng(42)
N = 5000
reference = pd.DataFrame({
    "temperature_c": rng.normal(22.0, 1.2, N),
    "humidity_pct":  rng.normal(55.0, 6.0, N),
    "power_w":       rng.gamma(4.0, 30.0, N),
})
def scenario_A(df):  # firmware bug: humidity sent as 0–1
    out = df.copy(); out["humidity_pct"] = out["humidity_pct"] / 100; return out
def scenario_B(df, rng):  # summer: +2.5 °C, same physics
    out = df.copy(); out["temperature_c"] += 2.5 + rng.normal(0, 0.3, len(df)); return out
def scenario_C(df, rng):  # new freezer row: 10% of readings near −80 °C, more power
    out = df.copy(); m = rng.random(len(df)) &lt; 0.10
    out.loc[m, "temperature_c"] = rng.normal(-80, 2, m.sum()); out.loc[m, "power_w"] *= 3; return out
current_A = scenario_A(reference.sample(2000, random_state=1))
current_B = scenario_B(reference.sample(2000, random_state=2), rng)
current_C = scenario_C(reference.sample(2000, random_state=3), rng)</code></pre>

<h3>2. Requirements</h3>
<ol>
<li>Write <code>drift_table(reference, current)</code> returning, per column: PSI (10 quantile bins from the reference, epsilon for empty bins), KS statistic D and p-value, Wasserstein distance and normed Wasserstein (÷ max(std(reference), 0.001)).</li>
<li>Run it for scenarios A, B, C and for a control: a fresh sample of the reference itself. Save the four tables as CSV.</li>
<li>Generate one Evidently <code>DataDriftPreset</code> HTML report per scenario (<code>report.run(current, reference)</code>) and note which columns Evidently flags and with which method.</li>
<li>For each scenario write a 5-line decision: <em>what changed · kind (lesson 8.1) · evidence (numbers) · action · who is paged (nobody / data pipeline owner / ML owner)</em>.</li>
<li>Propose one alert rule you would actually deploy (feature, score, threshold, number of consecutive windows) and show it stays silent on the control.</li>
</ol>

<h3>3. Hints (open one level at a time)</h3>
<details><summary>Hint 1 — bins</summary><p>Build bin edges with <code>np.quantile(reference[col], np.linspace(0, 1, 11))</code>, then count both windows with <code>np.histogram(..., bins=edges)</code>. Values outside the reference range fall off the ends: widen the first and last edge to −inf and +inf.</p></details>
<details><summary>Hint 2 — reading scenario A</summary><p>Humidity collapses from about 55 to about 0.55: every score explodes on one column only, at the exact time of a firmware rollout. Which lesson 8.1 category is "the world did not change, the pipeline did"?</p></details>
<details><summary>Hint 3 — B vs C</summary><p>Both move temperature. B moves the whole distribution a little (the rule "very hot ⇒ anomaly" still holds once you compare with last summer). C creates a new cluster that is <em>normal</em> but would look extremely anomalous to the old model — that is concept drift; only new labels or a domain decision confirm it.</p></details>

<h3>4. Rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Pass requirement (verifiable)</th></tr></thead><tbody>
<tr><td>Correct scores</td><td>3</td><td><code>drift_table</code> reproduces lesson 8.2's hand examples (PSI 0.2282, D 0.4, W 2.0) in a unit test; empty bins do not produce inf.</td></tr>
<tr><td>Control stays quiet</td><td>1</td><td>The reference-vs-reference control is below your alert threshold on every column.</td></tr>
<tr><td>Scenario diagnosis</td><td>3</td><td>A = training–serving skew (fix pipeline, no retrain); B = seasonality / data drift (compare with same season, watch quality); C = concept drift (domain review, relabel, retrain with a human gate). One point each, with numbers as evidence.</td></tr>
<tr><td>Evidently cross-check</td><td>1</td><td>Report lists which method Evidently used per column (reference has 5000 rows ⇒ normed Wasserstein for numeric) and agrees or explains disagreement with your table.</td></tr>
<tr><td>Alert rule</td><td>2</td><td>Rule names feature, score, threshold and persistence; explains why it would not page on scenario B alone at night; links to a runbook step.</td></tr>
</tbody></table>

<h3>5. Answer outline</h3>
<details><summary>Open after you have submitted your own</summary>
<ul>
<li>A: only <code>humidity_pct</code> drifts, normed Wasserstein ≫ 1, PSI very large; action: roll back firmware or fix the unit conversion, add a schema/range check (0–100) before the model; page the data pipeline owner, not the ML owner.</li>
<li>B: only <code>temperature_c</code>; Wasserstein ≈ 2.5 °C (normed ≈ 2.5 / 1.2 ≈ 2.1); PSI large against a winter reference. Action: re-run against last summer's window, check quality proxies (lesson 8.3); no page at night unless quality also drops.</li>
<li>C: <code>temperature_c</code> and <code>power_w</code> drift together, a new cluster near −80 °C; action: confirm with the lab that the freezer row is expected, collect labels, retrain and promote through the registry with review (lessons 4.x, 8.5); page the ML owner during working hours.</li>
<li>Good alert rule example: normed Wasserstein on <code>temperature_c</code> ≥ 0.5 for 3 consecutive hourly windows <em>and</em> anomaly-rate proxy outside its 7-day band ⇒ ticket; range/schema violations ⇒ immediate page to pipeline owner.</li>
</ul></details>

<h3>6. Extra challenge</h3>
<p>Turn <code>drift_table</code> into a Prometheus gauge per feature (lesson 8.4) and an Alertmanager rule with <code>for: 3h</code>. Measure how many false alerts per week the rule would have raised on 8 weeks of synthetic seasonal data.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Lab 8</span>
<h2>Lab 8: phân biệt lỗi đơn vị, mùa vụ và drift thật — bằng con số, rồi quyết định gọi ai</h2>
<p class="lead">Bạn đang trực ML cho LabFlow. Model phát hiện bất thường đọc <code>temperature_c</code>, <code>humidity_pct</code> và <code>power_w</code> từ cảm biến phòng lab. Bạn sẽ dựng một cửa sổ tham chiếu tái lập được, tiêm ba thay đổi sát thực tế, đo chúng bằng các điểm số ở bài 8.2, và viết quyết định cảnh báo mà người trực lúc 3 giờ sáng làm theo được.</p>

<h3>1. Chuẩn bị (code khởi đầu)</h3>
<p>Python 3.11+ với <code>numpy</code>, <code>pandas</code>, <code>scipy</code>, <code>evidently</code> (0.7.x; kiểm bằng <code>pip show evidently</code>). Mọi thứ dùng seed cố định nên số của bạn lặp lại được.</p>
<p>Trong môi trường riêng, bạn dùng <code>pip install "evidently==0.7.23" "pandas&lt;3.1"</code>. Với pandas 3.1.2, lệnh import báo lỗi vì Evidently vẫn cần <code>infer_dtype_from_object</code>. Người duyệt đã chạy được với pandas 3.0.6.</p>
<pre><code class="language-python">import numpy as np, pandas as pd
rng = np.random.default_rng(42)
N = 5000
reference = pd.DataFrame({
    "temperature_c": rng.normal(22.0, 1.2, N),
    "humidity_pct":  rng.normal(55.0, 6.0, N),
    "power_w":       rng.gamma(4.0, 30.0, N),
})
def scenario_A(df):  # lỗi firmware: độ ẩm gửi dạng 0–1
    out = df.copy(); out["humidity_pct"] = out["humidity_pct"] / 100; return out
def scenario_B(df, rng):  # mùa hè: +2,5 °C, vật lý không đổi
    out = df.copy(); out["temperature_c"] += 2.5 + rng.normal(0, 0.3, len(df)); return out
def scenario_C(df, rng):  # dãy tủ âm sâu mới: 10% số đo quanh −80 °C, tốn điện hơn
    out = df.copy(); m = rng.random(len(df)) &lt; 0.10
    out.loc[m, "temperature_c"] = rng.normal(-80, 2, m.sum()); out.loc[m, "power_w"] *= 3; return out
current_A = scenario_A(reference.sample(2000, random_state=1))
current_B = scenario_B(reference.sample(2000, random_state=2), rng)
current_C = scenario_C(reference.sample(2000, random_state=3), rng)</code></pre>

<h3>2. Yêu cầu</h3>
<ol>
<li>Viết <code>drift_table(reference, current)</code> trả về cho từng cột: PSI (10 khoảng theo phân vị của tham chiếu, epsilon cho khoảng rỗng), thống kê KS D và p-value, khoảng cách Wasserstein và Wasserstein chuẩn hoá (÷ max(std(tham chiếu), 0.001)).</li>
<li>Chạy cho kịch bản A, B, C và một nhóm đối chứng: một mẫu mới lấy từ chính tham chiếu. Lưu bốn bảng ra CSV.</li>
<li>Sinh một báo cáo HTML Evidently <code>DataDriftPreset</code> cho mỗi kịch bản (<code>report.run(current, reference)</code>) và ghi lại Evidently gắn cờ cột nào, bằng phương pháp nào.</li>
<li>Với mỗi kịch bản viết quyết định 5 dòng: <em>cái gì đổi · kiểu gì (bài 8.1) · bằng chứng (con số) · hành động · gọi ai (không ai / chủ pipeline dữ liệu / chủ model)</em>.</li>
<li>Đề xuất một luật cảnh báo bạn thật sự sẽ triển khai (đặc trưng, điểm số, ngưỡng, số cửa sổ liên tiếp) và chứng minh nó im lặng với nhóm đối chứng.</li>
</ol>

<h3>3. Gợi ý (mở từng bậc)</h3>
<details><summary>Gợi ý 1 — chia khoảng</summary><p>Dựng mép khoảng bằng <code>np.quantile(reference[col], np.linspace(0, 1, 11))</code>, rồi đếm cả hai cửa sổ bằng <code>np.histogram(..., bins=edges)</code>. Giá trị nằm ngoài miền tham chiếu sẽ rơi khỏi hai đầu: nới mép đầu và mép cuối thành −inf và +inf.</p></details>
<details><summary>Gợi ý 2 — đọc kịch bản A</summary><p>Độ ẩm sụp từ khoảng 55 xuống khoảng 0,55: mọi điểm số nổ tung ở đúng một cột, đúng lúc cập nhật firmware. Bài 8.1 gọi "thế giới không đổi, pipeline đổi" là loại nào?</p></details>
<details><summary>Gợi ý 3 — B khác C</summary><p>Cả hai đều dịch nhiệt độ. B dịch cả phân phối một chút (quy luật "rất nóng ⇒ bất thường" vẫn đúng khi so với mùa hè năm ngoái). C tạo một cụm mới là <em>bình thường</em> nhưng với model cũ thì trông cực kỳ bất thường — đó là concept drift; chỉ nhãn mới hoặc quyết định của người hiểu nghiệp vụ mới xác nhận được.</p></details>

<h3>4. Tiêu chí chấm (10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Yêu cầu đạt (kiểm được)</th></tr></thead><tbody>
<tr><td>Điểm số đúng</td><td>3</td><td><code>drift_table</code> tái hiện ví dụ tính tay của bài 8.2 (PSI 0,2282, D 0,4, W 2,0) trong một unit test; khoảng rỗng không sinh inf.</td></tr>
<tr><td>Đối chứng im lặng</td><td>1</td><td>Tham chiếu so với chính nó nằm dưới ngưỡng cảnh báo của bạn ở mọi cột.</td></tr>
<tr><td>Chẩn đoán kịch bản</td><td>3</td><td>A = lệch huấn luyện–phục vụ (sửa pipeline, không huấn luyện lại); B = mùa vụ / data drift (so cùng mùa, theo dõi chất lượng); C = concept drift (người nghiệp vụ duyệt, gán nhãn lại, huấn luyện lại có người duyệt). Mỗi ý một điểm, có số liệu làm bằng chứng.</td></tr>
<tr><td>Đối chiếu Evidently</td><td>1</td><td>Báo cáo ghi phương pháp Evidently dùng cho từng cột (tham chiếu 5000 dòng ⇒ Wasserstein chuẩn hoá cho cột số) và khớp hoặc giải thích chỗ lệch với bảng của bạn.</td></tr>
<tr><td>Luật cảnh báo</td><td>2</td><td>Luật nêu đặc trưng, điểm số, ngưỡng và độ kéo dài; giải thích vì sao nó không gọi người ban đêm chỉ vì kịch bản B; trỏ tới một bước trong runbook.</td></tr>
</tbody></table>

<h3>5. Dàn ý đáp án</h3>
<details><summary>Mở sau khi đã nộp bài của mình</summary>
<ul>
<li>A: chỉ <code>humidity_pct</code> drift, Wasserstein chuẩn hoá ≫ 1, PSI rất lớn; hành động: lùi firmware hoặc sửa phép đổi đơn vị, thêm kiểm schema/miền giá trị (0–100) trước model; gọi chủ pipeline dữ liệu, không gọi chủ model.</li>
<li>B: chỉ <code>temperature_c</code>; Wasserstein ≈ 2,5 °C (chuẩn hoá ≈ 2,5 / 1,2 ≈ 2,1); PSI lớn nếu tham chiếu là mùa đông. Hành động: chạy lại với cửa sổ mùa hè năm ngoái, xem chỉ số chất lượng thay thế (bài 8.3); không gọi ban đêm trừ khi chất lượng cũng giảm.</li>
<li>C: <code>temperature_c</code> và <code>power_w</code> cùng drift, xuất hiện cụm mới quanh −80 °C; hành động: xác nhận với phòng lab rằng dãy tủ âm sâu là dự kiến, thu nhãn, huấn luyện lại và đưa lên qua registry có duyệt (bài 4.x, 8.5); gọi chủ model trong giờ hành chính.</li>
<li>Ví dụ luật tốt: Wasserstein chuẩn hoá của <code>temperature_c</code> ≥ 0,5 trong 3 cửa sổ giờ liên tiếp <em>và</em> tỉ lệ bất thường (chỉ số thay thế) ra ngoài dải 7 ngày ⇒ tạo phiếu; vi phạm miền giá trị/schema ⇒ gọi ngay chủ pipeline.</li>
</ul></details>

<h3>6. Thử thách thêm</h3>
<p>Biến <code>drift_table</code> thành một gauge Prometheus cho mỗi đặc trưng (bài 8.4) và một luật Alertmanager có <code>for: 3h</code>. Đo xem luật đó lẽ ra đã báo động giả bao nhiêu lần mỗi tuần trên 8 tuần dữ liệu tổng hợp có mùa vụ.</p>
</div>
`,
};

/** Thay bài khung cùng slug bằng bài đã soạn; nối Lab 8 vào cuối Chương 8 (chỉ số chương 8 trong mảng sections). */
export function daSoanChuong8(sections) {
  const DA = { [B81.slug]: B81, [B82.slug]: B82 };
  return sections.map((s, i) => {
    if (i !== 8) return s;
    const lessons = s.lessons.map((l) => DA[l.slug] ?? l);
    if (!lessons.some((l) => l.slug === LAB.slug)) lessons.push(LAB);
    return { ...s, lessons };
  });
}
