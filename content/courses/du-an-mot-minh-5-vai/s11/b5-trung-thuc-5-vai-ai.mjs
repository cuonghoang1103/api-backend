/**
 * 11.5 — Nói thật về "một người 5 vai" và phần AI hỗ trợ (dm5-11-5-trung-thuc-5-vai-ai).
 * Nguồn chính: ngu-canh/nho/project_labflow_ct_work_seed.md, ngu-canh/sep490/07-Report7-Final-Project-Report.md §4.5, 10-Thuyet-trinh-va-Bao-ve.md §4.4D.
 * KHÔNG lặp bảng 10 cột Template5 của SWP391 7.1 / 8.2 (tóm 1–2 câu + dẫn link);
 * tập trung vào: nghệ thuật trình bày minh bạch "1 người đóng 5 vai" không giả teamwork, chứng minh code 100% tự viết bằng bằng chứng kỹ thuật,
 * viết đoạn "Use of AI Tools" chuẩn học thuật trong Report 7, tách bạch rạch ròi phần kế thừa SWP391 v1 với đóng góp mới SEP490 v2 bằng Git tag/diff,
 * bài học sự cố thật về AI không kiểm chứng (Mata v. Avianca 2023 · nghiên cứu Stanford Perry et al. ACM CCS 2023 · ACM Code of Ethics 2018),
 * và cách trả lời 4 câu hỏi nhạy cảm nhất của hội đồng.
 */
import { bang, cl, note, phongVan, thuatNgu, tomTat, out, ac, cs, vo, dm, lf, mu, viecLabflow, apDung } from '../_chung.mjs';

const L115 = (en) => {
  const t = (a, b) => (en ? a : b);
  return vo(en, 'Chapter 11 · Lesson 11.5', 'Chương 11 · Bài 11.5', `
<h2>${t('11.5 — Speaking Honestly About "1 Person, 5 Roles" &amp; AI Assistance', '11.5 — Nói thật về "một người 5 vai" và phần AI hỗ trợ')}</h2>
<p class="lead">${t(
    'Two questions make solo builders and modern students sweat more than any SQL query: <strong>"You built this alone — why does your board show five roles C1–C5, and how do we know you really wrote this?"</strong> and <strong>"Did AI write your code and report?"</strong> Trying to hide either fact is the fastest route to failing the <em>"No cheating found"</em> gate — whereas presenting both with surgical transparency, verifiable traces, and live code mastery actually turns them into your <strong>strongest competitive advantage</strong> in front of both university panels and hiring managers.',
    'Có hai câu hỏi khiến người làm đồ án một mình và sinh viên thời nay toát mồ hôi hơn bất kỳ câu SQL nào: <strong>"Em làm một mình — sao trên bảng có đủ 5 vai C1–C5, và lấy gì chứng minh em tự làm?"</strong> và <strong>"Có phải AI viết hộ code và báo cáo không?"</strong> Cố che giấu một trong hai điều này là con đường ngắn nhất dẫn tới trượt cổng <em>"Không gian lận"</em> — ngược lại, nếu trình bày minh bạch sắc bén, kèm dấu vết kiểm chứng được và làm chủ từng dòng code, cả hai câu hỏi đó lại biến thành <strong>điểm cộng cực lớn</strong> trước cả hội đồng lẫn nhà tuyển dụng.')}</p>

<h3>${t('Everyday picture: the courtroom disaster of hiding unverified AI work', 'Liên tưởng đời thường: thảm hoạ phòng xử án khi giấu việc dùng AI không kiểm chứng')}</h3>
<p>${t(
    'In June 2023, in the real U.S. federal case <strong><em>Mata v. Avianca, Inc.</em> (U.S. District Court, Southern District of New York)</strong>, two attorneys submitted a legal brief citing six court cases — all completely hallucinated by ChatGPT — and initially tried to bluff their way through when the judge asked for copies. The court formally sanctioned the two attorneys and their firm jointly ($5,000 fine plus court-ordered notification letters to their client and to the judges falsely cited). The core lesson (paraphrased from the ruling): <em>using a technological tool is not inherently wrong; submitting unverified output and being dishonest with the court is</em>. Pair that with the Stanford University study (<strong>Perry et al., ACM CCS 2023</strong>) showing developers who blindly copy AI code write <em>less secure</em> software while feeling <em>more confident</em>, and the <strong>ACM Code of Ethics and Professional Conduct (2018)</strong> requiring honesty about authorship and limitations — and you see why academic panels care so deeply about transparency.',
    'Tháng 6/2023, trong vụ án liên bang có thật <strong><em>Mata v. Avianca, Inc.</em> (Toà án Quận Nam New York, Mỹ)</strong>, hai luật sư nộp bản bào chữa trích dẫn sáu án lệ — cả sáu đều do ChatGPT tự bịa — và ban đầu còn cố chống chế khi thẩm phán đòi xem bản gốc. Toà đã ra quyết định xử phạt chính thức (phạt 5.000 USD liên đới hai luật sư và công ty luật, đồng thời buộc gửi thư thông báo tới thân chủ và các thẩm phán bị nêu tên giả). Bài học cốt lõi (diễn giải từ phán quyết): <em>dùng công cụ công nghệ không phải cái tội; nộp đầu ra chưa kiểm chứng và thiếu trung thực trước hội đồng mới là sai phạm</em>. Kết hợp điều đó với nghiên cứu của Đại học Stanford (<strong>Perry và cộng sự, ACM CCS 2023</strong>) cho thấy người chép code AI mù quáng viết ra phần mềm <em>kém an toàn hơn</em> nhưng lại <em>tự tin ảo hơn</em>, cùng <strong>Bộ Quy tắc Đạo đức ACM (ACM Code of Ethics, 2018)</strong> đòi hỏi trung thực về quyền tác giả và giới hạn — bạn hiểu ngay vì sao hội đồng coi trọng sự minh bạch đến vậy.')}</p>

<p>${t(
    'Note on avoiding duplication: for the 10-column structure of FPT\'s <code>Template5 — AI Usage Report</code> and the 9-prompt review workflow, review ',
    'Lưu ý không trùng lặp: để xem cấu trúc 10 cột của file <code>Template5 — AI Usage Report</code> và cách duyệt đầu ra AI trong SWP391, hãy xem lại ')}${ac('software-development-project', 'swp391-7-1-teamwork-ethics', t('SWP391 7.1 — Integrity & Template5', 'SWP391 7.1 — Liêm chính & Template5'))}${t(' and ', ' và ')}${ac('software-development-project', 'swp391-8-2-ai-usage-log', t('SWP391 8.2 — The AI Usage Report log', 'SWP391 8.2 — Sổ ghi AI Usage Report'))}${t(
    '. Here we focus specifically on <strong>framing solo 5-role work honestly, separating inherited v1 vs. new v2 contributions, writing the Report 7 "Use of AI Tools" disclosure, and answering the 4 toughest integrity questions</strong>.',
    '. Ở bài này ta đi thẳng vào <strong>cách trình bày minh bạch mô hình 1 người 5 vai, tách bạch phần kế thừa v1 với đóng góp mới v2, viết đoạn công bố "Use of AI Tools" trong Report 7 và đối đáp 4 câu hỏi liêm chính khó nhất</strong>.')}</p>

<h3>${t('1. The 3-Pillar Honesty Protocol — Turning Transparency Into Credibility', '1. Giao thức Trung thực 3 trụ cột — Biến sự minh bạch thành uy tín tuyệt đối')}</h3>
<p>${t('Never let an examiner "discover" you worked solo or used an AI mentor by accident. State all three pillars proactively, calmly, and with hard artifacts:', 'Đừng bao giờ để hội đồng "tình cờ phát hiện" bạn làm một mình hay có dùng AI làm mentor. Hãy chủ động trình bày cả ba trụ cột ngay từ đầu một cách bình tĩnh, kèm dấu vết xác thực:')}</p>

<pre><code>${t(`  THE 3-PILLAR INTEGRITY ARCHITECTURE (Solo 5-Hat + AI Mentor + v1/v2 Boundary)
  =====================================================================================
  PILLAR 1: SOLO 5-ROLE TRANSPARENCY          PILLAR 2: AI SUPPORT AND VERIFICATION
  ----------------------------------          --------------------------------------
  - Cover &amp; R2/R7: Real name &amp; ID ONLY        - Code: 100% hand-written by YOU
  - Never invent 4 fake teammates             - AI Role: Mentor, Socratic critic,
  - CT Work role mode (1 account, C1-C5) =      English polisher, defense mock panel
    hat-switching drill (explicitly noted!)   - Proof: AI Usage Log (Template5) with
  - GitHub: 1 real Git identity; roles          real "Rejected/Fixed" rows + live 3-min
    tagged via branch/commit/CT Work cards      code modification on ANY file!

                         PILLAR 3: INHERITED v1 vs. NEW v2 BOUNDARY
                         ------------------------------------------
                         - Tag v1.0-swp391-reference = Core v1 baseline
                         - Tag v2.0-sep490-reference = New SEP490 IoT + AI
                         - Prove exact delta in 5 seconds via git diff --stat!`, `  [1] Ghi tên và mã sinh viên thật trên bìa và báo cáo.
      CT Work dùng 1 tài khoản chọn vai C1–C5. Git ghi đúng tác giả.
  [2] Ghi mục đích dùng AI, câu hỏi, cách kiểm và lý do chấp nhận hoặc bỏ.
      Tập mở mã và giải thích phần sửa trong 3 phút.
  [3] Đối chiếu bản gốc v1.0-swp391-reference và bản mới v2.0-sep490-reference
      bằng git diff --stat để chỉ ra phần làm thêm.`)}</code></pre>

<h3>${t('2. Ready-to-Use Wording for Report 7 ("Use of AI Tools" &amp; Solo Role Note)', '2. Khuôn câu chữ dùng ngay cho Report 7 (Đoạn "Use of AI Tools" &amp; Ghi chú 1 người 5 vai)')}</h3>
<p>${t('Confirm with your supervisor where to place your AI disclosure (inside <em>Acknowledgement</em>, inside <em>II.2 Management Approach</em>, or as <em>Appendix D — AI Usage Summary</em>). Below is a clean, specific bilingual disclosure template you can adapt for ANY project:', 'Hãy hỏi thầy nên đặt đoạn công bố AI ở vị trí nào (trong <em>Acknowledgement</em>, trong <em>II.2 Management Approach</em> hay ở <em>Appendix D — AI Usage Summary</em>). Dưới đây là khuôn câu chữ trong sáng, chuyên nghiệp dùng lại được cho MỌI đề tài:')}</p>

${out(t(`[REUSABLE DISCLOSURE TEMPLATE — Report 7 (Confirm exact placement with supervisor)]

1) Solo 5-Role Operating Note (Report 7 — Section II.4 Responsibility Assignments, plus Acknowledgement or Appendix D):
   "This project was executed individually by <Full Name> (<Student ID>). To simulate
   cross-role review discipline across PM, BA, Backend Dev, Frontend Dev, and QA, tasks
   and review checklists were separated into five operational role hats on the project
   board (CT Work), while all repository commits and official deliverables remain
   attributed solely to the single author. As noted in Section I.6.2 Limitations, solo
   hat-switching trains review discipline but does NOT replace true multi-person
   Separation of Duties."

2) Use of AI Tools Statement (Report 7 — Acknowledgement or Appendix D):
   "AI assistants (e.g., Claude / Gemini) were used strictly as a technical mentor,
   specification/code reviewer, English proofreading aid, and mock defense panel —
   NEVER to auto-generate unverified production code. All production source code,
   migrations, and test executions were authored, verified, and owned by the student.
   Every significant AI consultation — including outputs modified or rejected — is
   recorded in the AI Usage Log (Appendix D / Template5)."

3) Inherited Baseline vs. New Contribution (Report 7 — Section I.6.2 Limitations & Exclusions or Appendix, when extending SWP391 v1 -> SEP490 v2):
   "The core booking engine (WF0-WF3) was inherited from baseline tag
   v1.0-swp391-reference (documented transparently in Section I.6.2 / Appendix). All
   SEP490 contributions — IoT usage metering, pgvector RAG Lab Assistant, component
   vision with deterministic calculators, safety gating, and the reproducible
   evaluation harness — were designed, built, and evaluated between tags
   v1.0-swp391-reference and v2.0-sep490-reference."`, `[Mẫu khai báo · Hỏi giảng viên vị trí và chỉ ghi việc thực sự đã làm]

1. Trách nhiệm
   Tôi [họ tên, mã sinh viên] tự thực hiện dự án. Tôi dùng 5 vai trên CT Work
   để luyện bàn giao và rà soát. Các commit và hồ sơ do 1 người thực hiện.

2. Dùng AI
   Tôi dùng [công cụ] để [việc thực tế]. Trong nhật ký, tôi ghi câu hỏi,
   kết quả kiểm tra và quyết định giữ, sửa hay bỏ từng gợi ý.

3. Phạm vi kế thừa
   Phần đặt lịch WF0–WF3 kế thừa từ v1.0-swp391-reference.
   Từ tag đó đến v2.0-sep490-reference, tôi bổ sung và kiểm thử [phần mới].
   Minh chứng [đường dẫn và kết quả kiểm].`))}

<h3>${t('3. Answering the 4 Most Sensitive Panel Questions (Weak vs. Strong PREP Responses)', '3. Đối đáp 4 câu hỏi nhạy cảm nhất của hội đồng (Trả lời Yếu vs. Mạnh theo PREP)')}</h3>
${bang(
  [t('Sensitive Panel Question', 'Câu hỏi nhạy cảm của hội đồng'), t('❌ Weak / Fatal Answer (Triggers Red Flag)', '❌ Trả lời Yếu / Nguy hiểm (Bật cờ đỏ)'), t('✅ Strong PREP Answer + Proof Opened (&lt; 10s)', '✅ Trả lời Mạnh theo PREP + Bằng chứng mở ra (&lt; 10 giây)'), t('Hat', 'Mũ')],
  [
    [t('<strong>1. "You worked alone — how can you prove you actually built all of this yourself?"</strong>', '<strong>1. "Em làm một mình — làm sao chứng minh em thật sự tự tay làm hết chỗ này?"</strong>'), t('"I swear I did it all myself! Look at my 5 CT Work accounts, it\'s super detailed."', '"Em thề em tự làm hết ạ! Thầy xem 5 tài khoản CT Work chi tiết lắm."'), t('<strong>Point:</strong> Every line of production code was authored by me under one Git identity.<br><strong>Reason &amp; Evidence:</strong> Open <strong>Tab 6 (GitHub)</strong> showing steady 10–20 week commit cadence + PR reviews, <strong>Tab 2 (TimeLogs + Weekly Reports)</strong>, and offer right away: <em>"Please pick ANY file or service — I am ready to explain every line or make a live modification right now."</em>', '<strong>Khẳng định:</strong> Toàn bộ code sản phẩm do em tự viết dưới một danh tính Git duy nhất.<br><strong>Bằng chứng:</strong> Mở <strong>Tab 6 (GitHub)</strong> cho thấy nhịp commit đều suốt 10–20 tuần + lịch sử PR, mở <strong>Tab 2 (TimeLogs + Weekly Report)</strong>, và chủ động mời: <em>"Thầy/cô chọn BẤT KỲ tệp nào — em sẵn sàng giải thích từng dòng hoặc sửa trực tiếp ngay bây giờ ạ."</em>'), `${mu('C1', en)} + ${mu('C3', en)}`],
    [t('<strong>2. "Why does CT Work show five roles (C1–C5) if you are solo?"</strong>', '<strong>2. "Làm một mình sao trên CT Work lại có đủ 5 vai C1–C5? Có phải giả nhóm không?"</strong>'), t('"Oh, those represent my team members..." (NEVER say this!)', '"À mấy vai đó đại diện các bạn trong nhóm em..." (TUYỆT ĐỐI KHÔNG NÓI THẾ!)'), t('<strong>Point:</strong> Not pretending to be a team — it is explicitly labeled "1 person rotating 5 roles".<br><strong>Reason &amp; Evidence:</strong> Open <strong>Tab 3 (CT Work)</strong> + <strong>Report 7 §II.4</strong>: there is ONE student account; role mode records which role made each change (history reads "Name (role C5 · QA)"), and the server refused my C3 role when it tried to close its own card. separating PM, BA, BE, FE, and QA hats with a cooling-off gap <em>simulates cross-role review</em> to train discipline so my QA hat catches bugs my Dev hat missed, and prepares the workflow for a real 5-person team. <strong>Limit:</strong> I state explicitly in <code>I.6.2 Limitations</code> that one person switching hats does NOT replace true multi-person Separation of Duties.', '<strong>Khẳng định:</strong> Hoàn toàn không giả nhóm — ngay trang đầu đã ghi rõ "1 người luân phiên 5 vai".<br><strong>Bằng chứng:</strong> Mở <strong>Tab 3 (CT Work)</strong> + <strong>Report 7 §II.4</strong>: chỉ có MỘT tài khoản sinh viên; chế độ đóng vai ghi lại vai đã làm mỗi thay đổi (lịch sử ghi "Tên (vai C5 · QA)"), và máy chủ đã chặn vai C3 khi nó tự đóng thẻ của mình. tách 5 mũ kèm khoảng nghỉ làm nguội giúp <em>mô phỏng review chéo để luyện kỷ luật</em>, hỗ trợ mũ QA bắt lỗi mũ Dev bỏ sót và sẵn sàng chuyển giao khi ghép nhóm thật 5 người. <strong>Giới hạn:</strong> em ghi rõ trong <code>I.6.2 Limitations</code> rằng một người đổi mũ KHÔNG thay được Tách biệt nhiệm vụ (Separation of Duties) thật giữa nhiều người.'), `${mu('C1', en)}`],
    [t('<strong>3. "How much of this was generated by AI?"</strong>', '<strong>3. "Có bao nhiêu phần trong này là do AI sinh ra?"</strong>'), t('"Zero! I never touched ChatGPT or Claude at all." (unbelievable &amp; contradicts logs) OR "AI wrote the boilerplate and I fixed errors."', '"Không hề ạ! Em không đụng AI chút nào." (khó tin &amp; mâu thuẫn log) HOẶC "AI viết khung còn em sửa lỗi."'), t('<strong>Point:</strong> Zero unverified AI code — AI acted strictly as mentor, adversarial reviewer, and English editor.<br><strong>Evidence:</strong> Open <strong>Appendix D / Template5 AI Usage Log</strong> and point to <strong>TWO concrete rows</strong>: (1) one helpful review comment AI caught (e.g., missing boundary case), and (2) one AI suggestion you <strong>REJECTED</strong> because it violated your BR or security constraint!', '<strong>Khẳng định:</strong> Không có dòng code chưa kiểm chứng nào từ AI — AI chỉ làm mentor giải thích, phản biện review và soát tiếng Anh.<br><strong>Bằng chứng:</strong> Mở <strong>Phụ lục D / Template5 AI Usage Log</strong> chỉ thẳng <strong>HAI dòng cụ thể</strong>: (1) một lỗi biên AI giúp phát hiện khi review, và (2) một gợi ý của AI mà bạn đã <strong>TỪ CHỐI</strong> vì phá luật BR hoặc làm yếu bảo mật!'), `${mu('C5', en)}`],
    [t('<strong>4. "Which part is inherited from SWP391 and which part is genuinely new in SEP490?"</strong>', '<strong>4. "Phần nào kế thừa từ SWP391, phần nào mới thật sự của SEP490?"</strong>'), t('"Basically everything was rewritten and upgraded for SEP490." (vague — triggers suspicion)', '"Về cơ bản em viết lại và nâng cấp hết cho SEP490 ạ." (mơ hồ — dễ bị nghi thổi phồng)'), t('<strong>Point:</strong> Clean boundary by Git tag — SWP391 delivered v1 core booking (WF0–WF3); SEP490 built IoT usage metering + AI Lab Assistant + eval harness.<br><strong>Evidence:</strong> Open <strong>Tab 6 (GitHub Compare)</strong> between tag <code>v1.0-swp391-reference</code> and <code>v2.0-sep490-reference</code> showing exact new modules, migrations, firmware, and eval datasets.', '<strong>Khẳng định:</strong> Tách rạch ròi bằng Git tag — SWP391 là lõi đặt phòng v1 (WF0–WF3); SEP490 xây mới trụ IoT usage metering + Trợ lý AI + bộ đánh giá eval.<br><strong>Bằng chứng:</strong> Mở <strong>Tab 6 (GitHub Compare)</strong> giữa tag <code>v1.0-swp391-reference</code> và <code>v2.0-sep490-reference</code> chỉ đúng các module, migration, firmware và bộ eval làm mới.'), `${mu('C1', en)} + ${mu('C3', en)}`]
  ]
)}

<h3>🕵️ ${t('The integrity &amp; security angle: 4 Hidden Traps That Accidentally Look Like Cheating', 'Góc liêm chính &amp; bảo mật: 4 sơ suất vô tình bị hiểu nhầm là gian lận')}</h3>
<p>${t('Even completely honest students can trigger suspicion if they leave sloppy artifacts behind. Under hat ', 'Ngay cả sinh viên làm thật 100% vẫn có thể bị nghi ngờ nếu để lại dấu vết cẩu thả. Dưới mũ ')}${mu('C5', en)}${t(', audit these 4 signals before submission:', ', hãy soát sạch 4 tín hiệu nguy hiểm này trước khi nộp:')}</p>
<ul>
<li>${t('<strong>Trap 1 — One giant "Initial commit — final project" on Day 69:</strong> Looks identical to buying or copying a finished repo. <em>Prevention:</em> Commit small, steady increments every day across all 10–20 weeks under your own single Git account.', '<strong>Bẫy 1 — Một cú commit khổng lồ "Initial commit — final project" vào ngày 69:</strong> Trông y hệt đi mua hoặc chép đồ án sẵn. <em>Cách phòng:</em> Commit nhỏ, đều đặn hằng ngày suốt 10–20 tuần bằng đúng một tài khoản Git của chính mình.')}</li>
<li>${t('<strong>Trap 2 — Forged Git author emails or backdated commits:</strong> Anyone running <code>git log --format=fuller</code> sees mismatched Author vs. Committer timestamps immediately — destroying credibility permanently. <em>Rule:</em> NEVER spoof Git authors or fake timestamps.', '<strong>Bẫy 2 — Giả email tác giả Git hoặc chỉnh lùi ngày commit:</strong> Chỉ cần chạy <code>git log --format=fuller</code> là thấy ngay Author Date lệch Committer Date — mất sạch uy tín vĩnh viễn. <em>Luật cứng:</em> TUYỆT ĐỐI không giả danh tính Git hay sửa ngày commit.')}</li>
<li>${t('<strong>Trap 3 — Uncited code snippets or AI-sounding report prose:</strong> Pasting generic AI marketing paragraphs ("In today\'s rapidly evolving digital landscape, our revolutionary platform seamlessly leverages...") screams unedited AI text. <em>Prevention:</em> Rewrite every paragraph in crisp, factual engineering English ("LabFlow enforces single-booking integrity via PostgreSQL exclusion constraints [2].").', '<strong>Bẫy 3 — Văn phong báo cáo sặc mùi AI sáo rỗng:</strong> Dán những câu hoa mỹ kiểu AI ("Trong kỷ nguyên số phát triển vượt bậc, nền tảng đột phá của chúng tôi tận dụng mượt mà...") lộ ngay văn không tự viết. <em>Cách phòng:</em> Tự viết lại bằng tiếng Anh kỹ thuật ngắn gọn, dựa trên dữ kiện ("LabFlow cưỡng chế chống đặt trùng bằng exclusion constraint trên PostgreSQL [2].").')}</li>
<li>${t('<strong>Trap 4 — Pasting private keys, student PII, or proprietary school docs into public AI chats:</strong> Violates data-security hygiene (and enterprise NDAs once you join FPT Software!). <em>Rule:</em> Sanitize all prompts — use synthetic sample schemas and fake emails only.', '<strong>Bẫy 4 — Dán bí mật, thông tin cá nhân sinh viên hay tài liệu nội bộ lên AI công cộng:</strong> Vi phạm vệ sinh an toàn dữ liệu (và vi phạm NDA cực nặng khi đi làm ở FPT Software!). <em>Luật cứng:</em> Luôn ẩn danh dữ liệu trước khi hỏi — chỉ đưa ví dụ giả định sạch.')}</li>
</ul>

${phongVan([
  [t('"During a job interview, how do you talk about using AI coding/review assistants without sounding dependent on them?"', '"Khi đi phỏng vấn xin việc, bạn nói thế nào về việc dùng AI hỗ trợ để nhà tuyển dụng thấy bạn làm chủ chứ không phụ thuộc vào AI?"'), t('I explain my exact workflow with a concrete example: I own architecture, data modeling, and core implementation myself so I understand every trade-off, and I use AI like a tireless second pair of eyes for adversarial code review, edge-case brainstorming, and test-idea generation — then I share a specific real instance where I REJECTED an AI suggestion because it introduced a concurrency or authorization flaw.', 'Em nêu thẳng quy trình làm việc kèm một ví dụ thật: em tự nắm kiến trúc, mô hình dữ liệu và code lõi để hiểu trọn đánh đổi, còn AI đóng vai đôi mắt thứ hai cho review phản biện, gợi ý ca biên và luyện kịch bản — rồi em kể ngay một tình huống cụ thể mà em đã TỪ CHỐI gợi ý của AI vì nó tạo ra lỗ hổng đồng thời hoặc phân quyền.')]
], en)}

${apDung([
  [t('Different topic — Multi-vendor E-commerce Marketplace', 'Đề tài khác — Sàn thương mại điện tử nhiều người bán'), t('If you build a solo 5-role e-commerce capstone, declare the 5 hats identically in Report 7 §II.4, keep 1 real Git author, and log in Template5 a concrete rejected AI suggestion (e.g., "AI suggested checking stock in Java <code>if (stock &gt; 0)</code> before saving — rejected because it causes overselling under concurrency; replaced with atomic SQL <code>UPDATE ... WHERE stock &gt;= qty</code>").', 'Nếu làm solo 5 vai đề tài sàn TMĐT, bạn công bố y hệt ở Report 7 §II.4, giữ 1 tác giả Git thật và ghi trong Template5 một gợi ý AI đã từ chối cụ thể (vd: "AI gợi ý kiểm tồn kho bằng <code>if (stock &gt; 0)</code> ở Java trước khi lưu — từ chối vì gây bán âm khi đồng thời; thay bằng câu SQL nguyên tử <code>UPDATE ... WHERE stock &gt;= qty</code>").')],
  [t('Real 5-person team (SEP490 Capstone)', 'Đồ án nhóm thật 5 người (SEP490)'), t('Transparency applies just as strictly: every member commits ONLY their own screens under their own Git account, NEVER codes secretly for a struggling teammate, and records their own rows in Template5 — so every teammate can survive an individual 3-minute live code edit during defense.', 'Tính trung thực áp dụng nghiêm không kém: từng người chỉ commit màn hình của MÌNH bằng tài khoản Git của MÌNH, tuyệt đối không code chui hộ bạn yếu, và tự ghi dòng dùng AI của mình vào Template5 — để ai cũng qua được bài sửa code sống 3 phút khi hội đồng gọi tên.')],
  [t('Large enterprise / outsourcing company (FPT Software, 20–100 people)', 'Công ty lớn / dự án outsourcing (FPT Software, 20–100 người)'), t('Enterprise clients (especially Japanese, U.S., and European banks) enforce strict <strong>AI Usage Policies &amp; IP Compliance</strong>: developers must ONLY use company-approved enterprise AI tools (never pasting client code into public chats), disclose AI-assisted contributions per policy, and accept 100% personal accountability in PR reviews for every line merged.', 'Khách hàng doanh nghiệp (đặc biệt ngân hàng Nhật, Mỹ, Âu) áp <strong>Chính sách dùng AI &amp; Tuân thủ Bản quyền (IP Compliance)</strong> cực gắt: dev CHỈ được dùng công cụ AI nội bộ công ty cấp (cấm dán code khách lên chat công cộng), khai báo đúng quy định và chịu trách nhiệm cá nhân 100% trên PR cho mọi dòng code merge vào hệ thống.')]
], en)}

${viecLabflow([
  [t('Under hat <strong>C1</strong>, add your honest <strong>Solo 5-Role Operating Note</strong> (Section II.4 Responsibility Assignments, plus noting the non-SoD limit in Section I.6.2 Limitations) and <strong>Use of AI Tools Statement</strong> (Acknowledgement or Appendix D — confirm placement with supervisor) into Report 7, matching your Template5 AI Usage Log 100%.', 'Dưới mũ <strong>C1</strong>, đưa đoạn <strong>Ghi chú vận hành 1 người 5 vai</strong> (Mục II.4 Responsibility Assignments, kèm ghi rõ giới hạn không thay Separation of Duties thật ở Mục I.6.2 Limitations) và <strong>Công bố Use of AI Tools</strong> (Acknowledgement hoặc Phụ lục D — hỏi thầy vị trí đặt) vào Report 7, khớp 100% với sổ Template5 AI Usage Log.'), t('Both statements are clear, non-defensive, free of sample-group leftovers, and match your GitHub history and CT Work board.', 'Cả hai đoạn viết mạch lạc, không vòng vo, sạch dấu vết bài mẫu và khớp tuyệt đối với lịch sử GitHub lẫn bảng CT Work.')],
  [t('Under hat <strong>C5</strong>, verify your <strong>Template5 / AI Usage Log</strong> includes at least 2 specific "Validation / Rejected AI Output" examples you can open in under 10 seconds (in CT Work <strong>School › AI usage</strong>, filter the <em>Decision</em> column for Rejected / Partly — every CuongMini review already created its row, and the export writes the decision at the start of "Student\'s Validation / Modification"), AND prepare your GitHub Compare bookmark (<code>v1.0-swp391-reference..v2.0-sep490-reference</code> if extending v1 → v2).', 'Dưới mũ <strong>C5</strong>, kiểm sổ <strong>Template5 / AI Usage Log</strong> có ít nhất 2 ví dụ cụ thể về "Kiểm chứng / Từ chối gợi ý AI" mở được trong dưới 10 giây (trên CT Work <strong>School › AI usage</strong>, lọc cột <em>Decision</em> lấy Rejected / Partly — mỗi lượt CuongMini review đã tự tạo dòng, và file xuất ghi quyết định ở đầu cột "Student\'s Validation / Modification"), VÀ tạo sẵn bookmark GitHub Compare (<code>v1.0-swp391-reference..v2.0-sep490-reference</code> nếu mở rộng v1 → v2).'), t('You can answer all 4 sensitive integrity questions calmly in ≤ 40 seconds each using PREP + live evidence.', 'Trả lời trôi chảy cả 4 câu hỏi liêm chính nhạy cảm trong ≤ 40 giây/câu theo khuôn PREP kèm bằng chứng mở ngay.')]
], en)}

${thuatNgu([
  [t('Academic Integrity', 'Academic Integrity (Liêm chính học thuật)'), t('Honest attribution of authorship, citations, data sources, and tool assistance — a mandatory pass/fail gate ("No cheating found") independent of grades.', 'Sự trung thực về quyền tác giả, trích dẫn, nguồn số liệu và công cụ hỗ trợ — cổng chặn bắt buộc ("Không gian lận") độc lập với điểm số.')],
  ['AI Usage Log (Template5)', t('Structured weekly record documenting what AI tool was consulted, what output it gave, and — most critically — what you verified, modified, or rejected.', 'Sổ ghi hằng tuần ghi rõ đã hỏi công cụ AI nào, nó trả gì và — quan trọng nhất — bạn đã kiểm chứng, sửa lại hoặc từ chối điều gì.')],
  [t('Baseline vs. Delta', 'Baseline vs. Delta (Kế thừa vs. Đóng góp mới)'), t('Explicit separation via Git tags and diff between previously built core software (v1) and newly engineered capstone contributions (v2).', 'Sự phân tách minh bạch qua Git tag và diff giữa phần lõi đã xây trước đó (v1) và phần đóng góp xây mới của đồ án hiện tại (v2).')],
  [t('IP Compliance', 'IP Compliance (Tuân thủ sở hữu trí tuệ)'), t('Enterprise rules governing licensed tools, NDAs, and prohibiting pasting proprietary client source code or personal data into public AI services.', 'Quy định doanh nghiệp về bản quyền phần mềm, NDA và cấm dán mã nguồn hoặc dữ liệu khách hàng lên dịch vụ AI công cộng.')]
], en)}

${tomTat([
  t('Declare "1 person rotating 5 roles" openly on Cover/Report 7/CT Work, keep ONE real Git identity, and never invent fake teammates or spoof commit dates.', 'Công khai "1 người luân phiên 5 vai" ngay trên Bìa/Report 7/CT Work, giữ ĐÚNG MỘT danh tính Git thật và tuyệt đối không bịa đồng đội hay sửa ngày commit.'),
  t('Remember <em>Mata v. Avianca</em> (2023) &amp; Perry et al. (2023): using AI as a mentor/reviewer is legitimate; hiding unverified AI output is fatal. Always show concrete "Rejected/Modified" rows in Template5.', 'Nhớ bài học <em>Mata v. Avianca</em> (2023) &amp; Perry et al. (2023): dùng AI làm mentor/phản biện là chính đáng; giấu đầu ra AI chưa kiểm chứng là tự sát. Luôn có sẵn dòng "Từ chối/Sửa" cụ thể trong Template5.'),
  t('Separate inherited v1 core from new v2 contributions cleanly with Git tags + diff, and invite the panel to pick ANY file for a live explanation or 3-minute edit.', 'Tách bạch lõi v1 kế thừa với đóng góp mới v2 bằng Git tag + diff, và tự tin mời hội đồng chọn BẤT KỲ file nào để giải thích hoặc sửa sống 3 phút.'),
  t('Never paste real PII, secrets, or proprietary documents into public AI chats — good engineering hygiene starts now and protects you in OJT/enterprise work.', 'Không bao giờ dán PII thật, bí mật hay tài liệu nội bộ lên AI công cộng — kỷ luật bảo vệ dữ liệu rèn từ đồ án sẽ bảo vệ bạn khi đi làm.')
], en)}
<p>${t('Cross-references: ', 'Đọc thêm: ')}${ac('software-development-project', 'swp391-7-1-teamwork-ethics', t('SWP391 7.1 — Integrity & Template5', 'SWP391 7.1 — Liêm chính & Template5'))} · ${ac('software-development-project', 'swp391-8-2-ai-usage-log', t('SWP391 8.2 — The AI Usage Report log', 'SWP391 8.2 — Sổ ghi AI Usage Report'))} · ${cs('agile-teamwork', 'agl-10-3-du-lieu-khach', t('Agile Teamwork 10.3 — Customer data & public AI', 'Agile Teamwork 10.3 — Bảo vệ dữ liệu khách & AI công cộng'))} · ${dm('dm5-0-2-bat-dau-2', t('0.2 — Honesty rules & coding by hand', '0.2 — Luật trung thực & tự code tay'))}. ${t('Next: ', 'Bài tiếp: ')}${dm('dm5-11-lab', t('11.6 — Lab: Full Defense Dress Rehearsal on CT Work (R1–R3 + Self-Scoring)', '11.6 — Lab: Tổng duyệt bảo vệ trọn gói trên CT Work'))}.</p>
`);
};

export default {
  title: '11.5 — Speaking Honestly About "1 Person, 5 Roles" & AI Assistance|||11.5 — Nói thật về "một người 5 vai" và phần AI hỗ trợ',
  slug: 'dm5-11-5-trung-thuc-5-vai-ai',
  type: 'LESSON',
  isFreePreview: true,
  description: 'Nghệ thuật trình bày minh bạch mô hình 1 người 5 vai và vai trò AI mentor/phản biện: giao thức trung thực 3 trụ cột, mẫu đoạn "Use of AI Tools" trong Report 7, tách bạch v1 kế thừa với v2 mới qua Git tag/diff, bài học Mata v. Avianca (2023) & Perry et al. (2023) và đối đáp 4 câu hỏi liêm chính khó nhất.',
  content: L115(true) + L115(false),
};
