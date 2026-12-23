// Sinh 12/12/2026 (scripts/ite302c-gom-khong-trung.mjs): câu của ITE302c-FE1…FE12 KHÔNG nằm trong ITE302c-TRUNG-LAP (khớp đề bài tiếng Anh), mỗi câu một lần.
export default {
  "course": {
    "courseCode": "ITE302c"
  },
  "exams": [
    {
      "kind": "FE",
      "code": "KHONG-TRUNG",
      "title": "ITE302c — Non-duplicate questions from 12 papers (123 questions)|||ITE302c — Đề câu KHÔNG TRÙNG gom từ 12 đề (123 câu)",
      "description": "Every question that appears in only ONE of the 12 FE papers (the complement of the duplicate set). Practise these after the duplicate set: together they cover all 12 papers.|||Mọi câu chỉ xuất hiện ở ĐÚNG MỘT trong 12 đề FE (phần bù của bộ câu trùng). Luyện sau bộ câu trùng — hai bộ cộng lại phủ trọn 12 đề.",
      "durationMinutes": 123,
      "totalPoints": 10,
      "passMark": 4,
      "source": "REAL",
      "shuffleQuestions": false,
      "shuffleOptions": false,
      "instructions": "<div class=\"ml-en\"><p>This is a real FPTU <b>Final Exam</b> paper for <b>IT &amp; Data Ethics</b>. Every question is <b>multiple choice</b> and auto-graded.</p><ul><li>Some questions say \"choose TWO\" — they are only correct when both right answers are selected.</li><li>Read code, tables and diagrams carefully; several questions turn on a subtle detail.</li><li>The original scanned question is available under <b>\"Show original image\"</b> on each question.</li></ul><p>You can flag a question and come back. The timer auto-submits at the end. After you submit, every question shows a bilingual explanation.</p></div><div class=\"ml-vi\"><p>Đây là đề <b>thi cuối kỳ (Final Exam)</b> thật của FPTU môn <b>IT &amp; Data Ethics</b>. Mọi câu đều là <b>trắc nghiệm</b>, chấm tự động.</p><ul><li>Một số câu ghi \"chọn HAI\" — chỉ đúng khi chọn đủ cả hai đáp án đúng.</li><li>Đọc kỹ code, bảng và sơ đồ; nhiều câu ăn thua ở một chi tiết nhỏ.</li><li>Ảnh đề gốc đã quét nằm ở nút <b>\"Xem ảnh đề gốc\"</b> trên mỗi câu.</li></ul><p>Bạn có thể đánh dấu câu để quay lại sau. Hết giờ hệ thống tự nộp. Nộp xong, mỗi câu đều có lời giải song ngữ.</p></div>",
      "isPublished": true,
      "questions": [
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE1</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE1</b></p></div><div class=\"ml-en\"><p>A _____ model can still be unfair even though it won&#39;t explicitly know which groups are being inputted into the system.</p></div><div class=\"ml-vi\"><p>Một mô hình _____ vẫn có thể không công bằng dù nó không biết rõ nhóm nào đang được đưa vào hệ thống.</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE1-v3/q10.png",
          "options": [
            {
              "text": "blind attribute|||mù thuộc tính (blind attribute)"
            },
            {
              "text": "single attribute|||thuộc tính đơn"
            },
            {
              "text": "false-negative optimized|||tối ưu theo âm tính giả"
            },
            {
              "text": "biased training|||huấn luyện thiên vị"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>This describes &quot;fairness through unawareness&quot;: a model blind to protected attributes (e.g. race, gender) can still be unfair because other correlated (proxy) features leak the same information.</p></div><div class=\"ml-vi\"><p>Đây là hiện tượng &quot;công bằng nhờ không biết&quot; (fairness through unawareness): một mô hình bị che (blind) khỏi các thuộc tính được bảo vệ (như chủng tộc, giới tính) vẫn có thể không công bằng vì các đặc trưng khác có tương quan (thuộc tính đại diện) vẫn tiết lộ thông tin tương tự.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE1</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE1</b></p></div><div class=\"ml-en\"><p>You want to solicit feedback from users who are seeking explanations about your AI products and services. So, you decide to place a form on your marketing website that users can fill out. Which of the following is the best way to structure that form for the purpose of collecting useful feedback?</p></div><div class=\"ml-vi\"><p>Bạn muốn thu thập phản hồi từ người dùng đang tìm kiếm lời giải thích về sản phẩm và dịch vụ AI của bạn. Vì vậy bạn quyết định đặt một biểu mẫu trên trang web marketing để người dùng điền vào. Cách nào sau đây là tốt nhất để thiết kế biểu mẫu đó nhằm thu thập phản hồi hữu ích?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE1-v3/q12.png",
          "options": [
            {
              "text": "Provide a series of open questions with a single-line entry field where users can provide short answers.|||Đưa ra một loạt câu hỏi mở với ô nhập một dòng để người dùng trả lời ngắn gọn."
            },
            {
              "text": "Provide a drop-down menu of feedback categories that users can select from, with a promise that you&#39;ll follow up via email.|||Đưa ra menu thả xuống các danh mục phản hồi để người dùng chọn, kèm lời hứa sẽ theo dõi qua email."
            },
            {
              "text": "Provide a series of yes or no questions with radio buttons where users select their respective answers.|||Đưa ra một loạt câu hỏi có/không với nút radio để người dùng chọn câu trả lời."
            },
            {
              "text": "Provide a large, unrestricted text box where users can enter their thoughts at length.|||Đưa ra một ô văn bản lớn, không giới hạn để người dùng viết suy nghĩ dài."
            }
          ],
          "correctIndexes": [3],
          "explanation": "<div class=\"ml-en\"><p>Same question as one in the duplicate set (seen in 3 papers, all keyed the same): for nuanced, explanation-seeking feedback about AI products, a <b>large, unrestricted text box</b> captures the most detailed, useful input. Key: <b>D</b>.</p></div><div class=\"ml-vi\"><p>Câu này giống hệt một câu trong bộ câu trùng (xuất hiện ở 3 đề, cùng một đáp án): muốn thu phản hồi chi tiết về lời giải thích của AI thì <b>ô văn bản lớn, không giới hạn</b> thu được nhiều thông tin hữu ích nhất. Đáp án: <b>D</b>.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE1</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE1</b></p></div><div class=\"ml-en\"><p>Which of the following is one explanation for why cognitive biases exist?</p></div><div class=\"ml-vi\"><p>Lời giải thích nào sau đây lý giải vì sao thiên kiến nhận thức (cognitive bias) tồn tại?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE1-v3/q18.png",
          "options": [
            {
              "text": "They are taught to us in school.|||Chúng được dạy cho ta ở trường."
            },
            {
              "text": "We use them to help remember things.|||Ta dùng chúng để giúp ghi nhớ."
            },
            {
              "text": "We receive too much information and are overloaded.|||Ta nhận quá nhiều thông tin và bị quá tải."
            },
            {
              "text": "They help us think logically instead of emotionally.|||Chúng giúp ta suy nghĩ logic thay vì cảm tính."
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>Cognitive biases largely arise as mental shortcuts (heuristics) the brain uses to cope with information overload — too much information to process, so the brain filters and simplifies, sometimes introducing systematic bias.</p></div><div class=\"ml-vi\"><p>Thiên kiến nhận thức phần lớn phát sinh như những lối tắt tư duy (heuristic) mà não bộ dùng để đối phó với tình trạng quá tải thông tin — quá nhiều thông tin để xử lý nên não lọc và đơn giản hóa, đôi khi tạo ra thiên kiến có hệ thống.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE1</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE1</b></p></div><div class=\"ml-en\"><p>Which of the following are typically true when comparing the LIME tool with the SHAP tool? (Select two.)</p></div><div class=\"ml-vi\"><p>Điều nào sau đây thường đúng khi so sánh công cụ LIME với công cụ SHAP? (Chọn hai.)</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE1-v3/q20.png",
          "options": [
            {
              "text": "LIME supports more programming languages than SHAP.|||LIME hỗ trợ nhiều ngôn ngữ lập trình hơn SHAP."
            },
            {
              "text": "LIME outputs results faster than SHAP.|||LIME cho kết quả nhanh hơn SHAP."
            },
            {
              "text": "LIME supports fewer types of models than SHAP.|||LIME hỗ trợ ít loại mô hình hơn SHAP."
            },
            {
              "text": "LIME is less accurate than SHAP.|||LIME kém chính xác hơn SHAP."
            }
          ],
          "correctIndexes": [
            1,
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>LIME&#39;s local linear approximations are computationally lighter and faster than SHAP&#39;s game-theoretic Shapley value calculations, but SHAP&#39;s theoretically grounded approach is generally considered more accurate and consistent than LIME&#39;s local approximations.</p></div><div class=\"ml-vi\"><p>Các xấp xỉ tuyến tính cục bộ của LIME nhẹ và nhanh hơn về mặt tính toán so với các phép tính giá trị Shapley dựa trên lý thuyết trò chơi của SHAP, nhưng cách tiếp cận có nền tảng lý thuyết của SHAP thường được xem là chính xác và nhất quán hơn các xấp xỉ cục bộ của LIME.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE1</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE1</b></p></div><div class=\"ml-en\"><p>How could a board of ethics be an example of ethics washing?</p></div><div class=\"ml-vi\"><p>Một hội đồng đạo đức có thể là ví dụ của &quot;tẩy trắng đạo đức&quot; (ethics washing) trong trường hợp nào?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE1-v3/q24.png",
          "options": [
            {
              "text": "If it has no power to institute change.|||Nếu nó không có quyền lực để tạo ra thay đổi."
            },
            {
              "text": "If it has a large number of stakeholders.|||Nếu nó có số lượng lớn các bên liên quan."
            },
            {
              "text": "If it has a wide variety of stakeholders.|||Nếu nó có nhiều loại bên liên quan đa dạng."
            },
            {
              "text": "If it has a narrow list of values to guide its decisions.|||Nếu nó có danh sách giá trị hẹp để định hướng quyết định."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>&quot;Ethics washing&quot; describes superficial ethics bodies created for appearance&#39;s sake that lack real authority to institute change — a board with no power is purely symbolic rather than substantive.</p></div><div class=\"ml-vi\"><p>&quot;Tẩy trắng đạo đức&quot; mô tả các cơ quan đạo đức hình thức, được lập ra chỉ để tạo hình ảnh nhưng không có quyền lực thực sự để tạo thay đổi — một hội đồng không có quyền lực chỉ mang tính biểu tượng chứ không thực chất.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE1</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE1</b></p></div><div class=\"ml-en\"><p>A major downside to k-anonymity is that re-identification is possible with ______.</p></div><div class=\"ml-vi\"><p>Một nhược điểm lớn của k-ẩn danh (k-anonymity) là việc tái định danh có thể xảy ra với ______.</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE1-v3/q33.png",
          "options": [
            {
              "text": "expanding k values|||mở rộng giá trị k"
            },
            {
              "text": "database leaks|||rò rỉ cơ sở dữ liệu"
            },
            {
              "text": "sensitive columns|||cột dữ liệu nhạy cảm"
            },
            {
              "text": "multiple datasets|||nhiều tập dữ liệu"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>A well-known critique of k-anonymity is that even a properly anonymized dataset can be re-identified by cross-referencing it with other (multiple) external datasets — the famous Netflix Prize re-identification via IMDb is a classic example.</p></div><div class=\"ml-vi\"><p>Một chỉ trích nổi tiếng đối với k-ẩn danh là ngay cả một tập dữ liệu đã ẩn danh đúng cách vẫn có thể bị tái định danh khi đối chiếu chéo với các tập dữ liệu bên ngoài khác (nhiều tập dữ liệu) — ví dụ kinh điển là vụ tái định danh giải Netflix Prize thông qua IMDb.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE1</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE1</b></p></div><div class=\"ml-en\"><p>In machine learning, what do we plot on the X,Y axis to determine a pareto curve?</p></div><div class=\"ml-vi\"><p>Trong học máy, ta vẽ gì trên trục X, Y để xác định đường cong Pareto?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE1-v3/q42.png",
          "options": [
            {
              "text": "Rejection rate, false-positive rate|||Tỷ lệ từ chối, tỷ lệ dương tính giả"
            },
            {
              "text": "Rejection rate, subgroup fairness rate|||Tỷ lệ từ chối, tỷ lệ công bằng theo nhóm con"
            },
            {
              "text": "Error rate, true positive rate|||Tỷ lệ lỗi, tỷ lệ dương tính thật"
            },
            {
              "text": "Error rate, rejection rate|||Tỷ lệ lỗi, tỷ lệ từ chối"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>Fairness-performance Pareto curves plot a performance metric (e.g. rejection rate) against a fairness metric (subgroup fairness) to visualize the trade-off frontier between the two objectives.</p></div><div class=\"ml-vi\"><p>Đường cong Pareto giữa công bằng và hiệu suất vẽ một chỉ số hiệu suất (ví dụ tỷ lệ từ chối) đối chiếu với một chỉ số công bằng (công bằng theo nhóm con) để hình dung đường biên đánh đổi giữa hai mục tiêu.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE1</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE1</b></p></div><div class=\"ml-en\"><p>&quot;Companies have an obligation to their shareholders&quot; is part of a view that sees artificial intelligence as ______.</p></div><div class=\"ml-vi\"><p>&quot;Doanh nghiệp có nghĩa vụ với cổ đông của mình&quot; là một phần của quan điểm xem trí tuệ nhân tạo là ______.</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE1-v3/q46.png",
          "options": [
            {
              "text": "a gimmick for enterprises, unless general intelligence is achieved|||một chiêu trò cho doanh nghiệp, trừ khi đạt được trí tuệ tổng quát"
            },
            {
              "text": "just another tool that accelerates research, like online advertising|||chỉ là một công cụ khác giúp tăng tốc nghiên cứu, giống như quảng cáo trực tuyến"
            },
            {
              "text": "a harmful tool that will bring about the end of capitalism|||một công cụ có hại sẽ dẫn tới sự sụp đổ của chủ nghĩa tư bản"
            },
            {
              "text": "an overall good for humanity, no matter the consequences|||một điều tốt cho nhân loại nói chung, bất kể hậu quả"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>The &quot;obligation to shareholders&quot; framing reflects a profit-driven, business-as-usual mindset that treats AI as just another business tool for accelerating results — not as something requiring exceptional ethical treatment beyond ordinary technology.</p></div><div class=\"ml-vi\"><p>Cách đóng khung &quot;nghĩa vụ với cổ đông&quot; phản ánh tư duy vì lợi nhuận, kinh doanh như thường lệ, xem AI chỉ là một công cụ kinh doanh khác để tăng tốc kết quả — chứ không phải thứ cần được đối xử đạo đức đặc biệt vượt ngoài công nghệ thông thường.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE1</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE1</b></p></div><div class=\"ml-en\"><p>Which of the following is often in opposition to moral relativism?</p></div><div class=\"ml-vi\"><p>Điều nào sau đây thường đối lập với thuyết tương đối đạo đức (moral relativism)?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE1-v3/q48.png",
          "options": [
            {
              "text": "Customs and conventions|||Phong tục và quy ước"
            },
            {
              "text": "Cultural mores|||Chuẩn mực văn hóa"
            },
            {
              "text": "Evidence-based policy|||Chính sách dựa trên bằng chứng"
            },
            {
              "text": "Subjective perspectives|||Góc nhìn chủ quan"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>Customs, cultural mores, and subjective perspectives are all things that SUPPORT a relativist view (morality varies by culture/context); evidence-based policy instead relies on objective, universal facts and standards, putting it in opposition to relativism.</p></div><div class=\"ml-vi\"><p>Phong tục, chuẩn mực văn hóa và góc nhìn chủ quan đều là những thứ ỦNG HỘ quan điểm tương đối (đạo đức thay đổi theo văn hóa/bối cảnh); trong khi chính sách dựa trên bằng chứng lại dựa vào sự thật và tiêu chuẩn khách quan, phổ quát, khiến nó đối lập với thuyết tương đối.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE1</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE1</b></p></div><div class=\"ml-en\"><p>Which of the following are important ethical elements to safeguard within ethical AI systems? (Select two.)</p></div><div class=\"ml-vi\"><p>Yếu tố đạo đức nào sau đây quan trọng cần được bảo vệ trong các hệ thống AI có đạo đức? (Chọn hai.)</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE1-v3/q51.png",
          "options": [
            {
              "text": "Transparency and explainability, balanced with privacy.|||Minh bạch và khả năng giải thích, cân bằng với quyền riêng tư."
            },
            {
              "text": "Performance and optimization.|||Hiệu suất và tối ưu hóa."
            },
            {
              "text": "The number of layers, tensors, or parameters used in a model.|||Số lớp, tensor, hoặc tham số dùng trong mô hình."
            },
            {
              "text": "Accountability and management of bias.|||Trách nhiệm giải trình và quản lý thiên kiến."
            }
          ],
          "correctIndexes": [
            0,
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>Ethical AI safeguards focus on transparency/explainability balanced with privacy, and accountability/bias management — genuine ethical dimensions, as opposed to purely technical metrics like performance/optimization or model architecture size, which are engineering concerns rather than ethical ones.</p></div><div class=\"ml-vi\"><p>Các biện pháp bảo vệ đạo đức AI tập trung vào minh bạch/khả năng giải thích cân bằng với quyền riêng tư, và trách nhiệm giải trình/quản lý thiên kiến — những khía cạnh đạo đức thực sự, khác với các chỉ số kỹ thuật thuần túy như hiệu suất/tối ưu hóa hay kích thước kiến trúc mô hình, vốn là mối quan tâm kỹ thuật chứ không phải đạo đức.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE1</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE1</b></p></div><div class=\"ml-en\"><p>When conducting a business impact assessment (BIA), why is it important to interview or survey personnel at the ground level, not just managers and other higher-ups?</p></div><div class=\"ml-vi\"><p>Khi thực hiện đánh giá tác động kinh doanh (BIA), tại sao việc phỏng vấn hoặc khảo sát nhân sự ở cấp thực thi (không chỉ quản lý và cấp cao hơn) lại quan trọng?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE1-v3/q55.png",
          "options": [
            {
              "text": "They are more likely to find the time to complete an interview or survey.|||Họ thường có nhiều thời gian hơn để hoàn thành phỏng vấn hoặc khảo sát."
            },
            {
              "text": "They have a greater obligation to answer questions.|||Họ có nghĩa vụ lớn hơn trong việc trả lời câu hỏi."
            },
            {
              "text": "They are more likely to be candid and give forthright responses.|||Họ thường thẳng thắn hơn và đưa ra câu trả lời bộc trực hơn."
            },
            {
              "text": "They may have more institutional knowledge about a subject than managers.|||Họ có thể có nhiều kiến thức nội bộ về một vấn đề hơn quản lý."
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>Ground-level staff, being less concerned with political/managerial implications of their answers, tend to give more candid, forthright responses than managers who may filter their answers — a key rationale in BIA best practice.</p></div><div class=\"ml-vi\"><p>Nhân sự ở cấp thực thi, ít bận tâm hơn về hệ quả chính trị/quản lý của câu trả lời, có xu hướng đưa ra phản hồi thẳng thắn, bộc trực hơn so với quản lý — người có thể lọc bớt câu trả lời của mình — đây là lý do then chốt trong thực hành BIA tốt.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE1</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE1</b></p></div><div class=\"ml-en\"><p>A state where resources cannot be reallocated to make one individual better off without making at least one individual worse off is known as a ______.</p></div><div class=\"ml-vi\"><p>Một trạng thái mà nguồn lực không thể được phân bổ lại để làm một cá nhân tốt hơn mà không làm ít nhất một cá nhân khác tệ hơn được gọi là ______.</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE1-v3/q57.png",
          "options": [
            {
              "text": "prisoner&#39;s dilemma|||thế lưỡng nan của tù nhân"
            },
            {
              "text": "boron letter|||boron letter"
            },
            {
              "text": "pareto efficiency|||hiệu quả Pareto (pareto efficiency)"
            },
            {
              "text": "aggregate curve|||đường cong tổng hợp"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>This is the textbook definition of Pareto efficiency (or Pareto optimality): a resource allocation state where no individual can be made better off without making another worse off.</p></div><div class=\"ml-vi\"><p>Đây là định nghĩa kinh điển của hiệu quả Pareto (Pareto optimality): trạng thái phân bổ nguồn lực mà không ai có thể được lợi hơn mà không làm người khác thiệt hơn.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE2</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE2</b></p></div><div class=\"ml-en\"><p>In reverse-engineering a double coin flip differential model, what would be the amount of truthful &quot;yes/no&quot; responses in our dataset?</p></div><div class=\"ml-vi\"><p>Khi đảo ngược kỹ thuật mô hình vi sai kiểu tung đồng xu hai lần, tỷ lệ câu trả lời &quot;có/không&quot; trung thực trong tập dữ liệu của ta là bao nhiêu?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE2-v3/q6.png",
          "options": [
            {
              "text": "75%|||75%"
            },
            {
              "text": "25%|||25%"
            },
            {
              "text": "100%|||100%"
            },
            {
              "text": "50%|||50%"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>In the classic double coin-flip randomized-response scheme, the first flip determines (with 50% probability) whether the respondent answers truthfully or is forced to answer based on a second random coin flip — so on average, 50% of recorded responses are truthful.</p></div><div class=\"ml-vi\"><p>Trong kỹ thuật phản hồi ngẫu nhiên hóa kiểu tung đồng xu hai lần kinh điển, lượt tung đầu tiên quyết định (với xác suất 50%) người trả lời có trả lời trung thực hay bị buộc trả lời theo kết quả tung đồng xu thứ hai — nên trung bình 50% câu trả lời được ghi nhận là trung thực.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE2</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE2</b></p></div><div class=\"ml-en\"><p>A &quot;purposefully biased&quot; algorithm used to identify unfair attributes is known as ______.</p></div><div class=\"ml-vi\"><p>Một thuật toán &quot;cố tình thiên vị&quot; được dùng để xác định các thuộc tính không công bằng được gọi là ______.</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE2-v3/q22.png",
          "options": [
            {
              "text": "an aggregate algorithm|||thuật toán tổng hợp"
            },
            {
              "text": "a predictive model|||mô hình dự đoán"
            },
            {
              "text": "an adversarial algorithm|||thuật toán đối kháng (adversarial)"
            },
            {
              "text": "a discriminatory algorithm|||thuật toán phân biệt đối xử"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>Adversarial algorithms are deliberately designed to probe for and expose unfair/biased attributes in a model — a bias-detection technique, distinct from a &quot;discriminatory&quot; algorithm which is itself unfair rather than a tool for finding unfairness.</p></div><div class=\"ml-vi\"><p>Thuật toán đối kháng được thiết kế có chủ đích để dò tìm và phơi bày các thuộc tính không công bằng/thiên vị trong một mô hình — đây là kỹ thuật phát hiện thiên kiến, khác với thuật toán &quot;phân biệt đối xử&quot; vốn tự nó là bất công chứ không phải công cụ để tìm ra sự bất công.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE2</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE2</b></p></div><div class=\"ml-en\"><p>A _________ is when a model is validated by it&#39;s own influence on predictions.</p></div><div class=\"ml-vi\"><p>Một _________ xảy ra khi một mô hình được xác thực bởi chính ảnh hưởng của nó lên các dự đoán.</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE2-v3/q30.png",
          "options": [
            {
              "text": "self-fulfilling prediction|||dự đoán tự-hiện-thực (self-fulfilling prediction)"
            },
            {
              "text": "false prediction set|||tập dự đoán sai"
            },
            {
              "text": "training set error|||lỗi tập huấn luyện"
            },
            {
              "text": "dataset scrub|||dọn dẹp tập dữ liệu"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>A self-fulfilling prediction is when a model&#39;s own output influences real-world behavior in a way that makes the prediction come true, circularly &quot;validating&quot; the model based on its own influence rather than genuine accuracy.</p></div><div class=\"ml-vi\"><p>Dự đoán tự-hiện-thực xảy ra khi chính đầu ra của mô hình ảnh hưởng đến hành vi thực tế theo cách khiến dự đoán trở thành sự thật, &quot;xác thực&quot; mô hình một cách vòng tròn dựa trên ảnh hưởng của chính nó chứ không phải độ chính xác thực sự.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE2</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE2</b></p></div><div class=\"ml-en\"><p>Fairness in machine learning can protect groups from bias, but can still harm ______.</p></div><div class=\"ml-vi\"><p>Công bằng trong học máy có thể bảo vệ nhóm khỏi thiên kiến, nhưng vẫn có thể gây hại cho ______.</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE2-v3/q33.png",
          "options": [
            {
              "text": "training datasets|||tập dữ liệu huấn luyện"
            },
            {
              "text": "researchers|||nhà nghiên cứu"
            },
            {
              "text": "future models|||mô hình tương lai"
            },
            {
              "text": "individuals within those groups|||các cá nhân trong những nhóm đó"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>Group-level fairness metrics ensure equity across demographic groups on average but don&#39;t guarantee fair treatment for every individual within a group — a well-known critique that group fairness ≠ individual fairness.</p></div><div class=\"ml-vi\"><p>Chỉ số công bằng theo nhóm đảm bảo sự công bằng bình quân giữa các nhóm nhân khẩu học nhưng không đảm bảo đối xử công bằng cho từng cá nhân trong nhóm — một chỉ trích nổi tiếng rằng công bằng theo nhóm không đồng nghĩa với công bằng cá nhân.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE2</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE2</b></p></div><div class=\"ml-en\"><p>What can be learned from a predictive model should not change if the __________ is either included or excluded in the training set</p></div><div class=\"ml-vi\"><p>Điều học được từ một mô hình dự đoán không nên thay đổi dù __________ được đưa vào hay loại khỏi tập huấn luyện</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE2-v3/q46.png",
          "options": [
            {
              "text": "dataset filter|||bộ lọc tập dữ liệu"
            },
            {
              "text": "biased dataset|||tập dữ liệu thiên vị"
            },
            {
              "text": "model fairness score|||điểm công bằng của mô hình"
            },
            {
              "text": "individual&#39;s data|||dữ liệu của một cá nhân"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>This describes the differential-privacy notion of individual indistinguishability: the model&#39;s learned output/predictions should not meaningfully change based on whether any single individual&#39;s data was included or excluded from training.</p></div><div class=\"ml-vi\"><p>Đây mô tả khái niệm &quot;không thể phân biệt cá nhân&quot; trong quyền riêng tư vi sai: đầu ra/dự đoán học được của mô hình không nên thay đổi đáng kể dù dữ liệu của bất kỳ cá nhân nào được đưa vào hay loại khỏi quá trình huấn luyện.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE2</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE2</b></p></div><div class=\"ml-en\"><p>An example of a public dataset at risk of an algorithmic privacy violation is the ______.</p></div><div class=\"ml-vi\"><p>Một ví dụ về tập dữ liệu công khai có nguy cơ vi phạm quyền riêng tư do thuật toán là ______.</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE2-v3/q47.png",
          "options": [
            {
              "text": "Google Maps satellite view dataset|||Tập dữ liệu ảnh vệ tinh Google Maps"
            },
            {
              "text": "Google search view dataset|||Tập dữ liệu kết quả tìm kiếm Google"
            },
            {
              "text": "Stanford hospital dataset|||Tập dữ liệu bệnh viện Stanford"
            },
            {
              "text": "Fidelity Bank lending dataset|||Tập dữ liệu cho vay của Fidelity Bank"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>A public hospital dataset contains highly sensitive personal health information, making it a classic example of data at high risk of algorithmic re-identification/privacy violation — unlike satellite imagery or generic search-view data.</p></div><div class=\"ml-vi\"><p>Tập dữ liệu bệnh viện công khai chứa thông tin sức khỏe cá nhân rất nhạy cảm, khiến nó trở thành ví dụ kinh điển về dữ liệu có nguy cơ cao bị tái định danh/vi phạm quyền riêng tư qua thuật toán — khác với ảnh vệ tinh hay dữ liệu tìm kiếm chung chung.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE2</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE2</b></p></div><div class=\"ml-en\"><p>Which of the following software development principles is essential in the real-world deployment of AI-enabled software applications in critical scenarios like self-driving cars?</p></div><div class=\"ml-vi\"><p>Nguyên tắc phát triển phần mềm nào sau đây là thiết yếu trong triển khai thực tế các ứng dụng phần mềm tích hợp AI ở tình huống trọng yếu như xe tự lái?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE2-v3/q53.png",
          "options": [
            {
              "text": "Robustness to adversarial examples|||Tính kháng lỗi trước các mẫu đối kháng (adversarial examples)"
            },
            {
              "text": "Architectural design analysis|||Phân tích thiết kế kiến trúc"
            },
            {
              "text": "Continuous integration and deployment of patch updates|||Tích hợp và triển khai liên tục các bản vá"
            },
            {
              "text": "Version control of the AI models deployed|||Quản lý phiên bản của các mô hình AI được triển khai"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>For safety-critical AI systems like self-driving cars, robustness to adversarial examples (inputs deliberately crafted to fool the model) is essential, since a single manipulated input could cause a life-threatening failure.</p></div><div class=\"ml-vi\"><p>Đối với hệ thống AI trọng yếu về an toàn như xe tự lái, tính kháng lỗi trước các mẫu đối kháng (đầu vào cố tình tạo ra để đánh lừa mô hình) là thiết yếu, vì chỉ một đầu vào bị thao túng cũng có thể gây ra lỗi đe dọa tính mạng.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE3</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE3</b></p></div><div class=\"ml-en\"><p>During cross-validation, which of the following dataset splits is used to tune the performance of a model?</p></div><div class=\"ml-vi\"><p>Trong quá trình cross-validation, tập dữ liệu nào sau đây được dùng để tinh chỉnh hiệu suất của mô hình?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE3-v3/q3.png",
          "options": [
            {
              "text": "Training set|||Tập huấn luyện"
            },
            {
              "text": "Test set|||Tập kiểm thử"
            },
            {
              "text": "Validation test|||Tập xác thực (validation)"
            },
            {
              "text": "Unit test|||Kiểm thử đơn vị"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>The validation set is used specifically to tune hyperparameters and model performance during training, distinct from the training set (used to fit the model) and the test set (used for final, unbiased evaluation).</p></div><div class=\"ml-vi\"><p>Tập xác thực (validation) được dùng cụ thể để tinh chỉnh siêu tham số và hiệu suất mô hình trong quá trình huấn luyện, khác với tập huấn luyện (dùng để khớp mô hình) và tập kiểm thử (dùng để đánh giá cuối cùng, không thiên lệch).</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE3</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE3</b></p></div><div class=\"ml-en\"><p>Why is it important to take a proactive approach to addressing liability issues?</p></div><div class=\"ml-vi\"><p>Tại sao việc chủ động xử lý vấn đề trách nhiệm pháp lý (liability) lại quan trọng?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE3-v3/q14.png",
          "options": [
            {
              "text": "The law often lags behind innovation.|||Luật thường đi sau đổi mới công nghệ."
            },
            {
              "text": "The law is not always applied consistently.|||Luật không phải lúc nào cũng được áp dụng nhất quán."
            },
            {
              "text": "The law is not always clear.|||Luật không phải lúc nào cũng rõ ràng."
            },
            {
              "text": "The law often difficult to understand.|||Luật thường khó hiểu."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>Because legislation typically lags behind fast-moving technological innovation, organizations must proactively address liability issues themselves rather than waiting for the law to catch up.</p></div><div class=\"ml-vi\"><p>Vì pháp luật thường đi sau sự đổi mới công nghệ nhanh chóng, tổ chức phải chủ động xử lý vấn đề trách nhiệm pháp lý thay vì chờ luật pháp bắt kịp.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE3</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE3</b></p></div><div class=\"ml-en\"><p>Which of the following are important steps to document during an auditing process? (Select two.)</p></div><div class=\"ml-vi\"><p>Bước nào sau đây quan trọng cần ghi lại trong quá trình kiểm toán (auditing)? (Chọn hai.)</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE3-v3/q18.png",
          "options": [
            {
              "text": "Provide significant advance notice before an audit.|||Thông báo trước đáng kể trước khi kiểm toán."
            },
            {
              "text": "Specify and document what precisely is being audited.|||Nêu và ghi rõ chính xác điều gì đang được kiểm toán."
            },
            {
              "text": "Specify a purpose for the audit or an agenda to be covered.|||Nêu mục đích của cuộc kiểm toán hoặc chương trình nghị sự sẽ được thực hiện."
            },
            {
              "text": "Document the audit procedures to be followed.|||Ghi lại các quy trình kiểm toán sẽ được tuân theo."
            }
          ],
          "correctIndexes": [
            1,
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>Sound audit documentation requires clearly specifying the exact scope being audited and documenting the procedures followed — advance notice and stating a purpose/agenda relate more to audit planning/communication than to the documentation record itself.</p></div><div class=\"ml-vi\"><p>Tài liệu kiểm toán tốt cần nêu rõ chính xác phạm vi được kiểm toán và ghi lại các quy trình đã tuân theo — thông báo trước và nêu mục đích/chương trình nghị sự liên quan nhiều hơn tới việc lập kế hoạch/truyền thông kiểm toán, không phải bản thân hồ sơ tài liệu.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE3</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE3</b></p></div><div class=\"ml-en\"><p>Which of the following is a misuse of intellectual property (IP) when it comes to ethical accountability for an organization?</p></div><div class=\"ml-vi\"><p>Điều nào sau đây là lạm dụng sở hữu trí tuệ (IP) xét về trách nhiệm giải trình đạo đức của tổ chức?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE3-v3/q21.png",
          "options": [
            {
              "text": "Collecting returns on investments made in research and development.|||Thu lợi nhuận từ khoản đầu tư nghiên cứu và phát triển."
            },
            {
              "text": "Filing a patent for the IP that makes non-obvious information known to the public.|||Nộp bằng sáng chế cho IP giúp công khai thông tin không hiển nhiên tới công chúng."
            },
            {
              "text": "Enhancing the security posture of a product or service.|||Tăng cường tư thế bảo mật của sản phẩm hoặc dịch vụ."
            },
            {
              "text": "Using IP as a defensive mechanism to eschew transparency requirements.|||Dùng IP như một cơ chế phòng thủ để né tránh yêu cầu minh bạch."
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>A well-known critique is that companies hide behind IP/trade-secret protections to avoid transparency, audits, or accountability over their algorithms — a genuine misuse, unlike legitimately collecting R&amp;D returns, filing patents, or improving security.</p></div><div class=\"ml-vi\"><p>Một chỉ trích nổi tiếng là các công ty núp bóng bảo vệ IP/bí mật thương mại để né tránh minh bạch, kiểm toán, hay trách nhiệm giải trình đối với thuật toán của họ — đây là sự lạm dụng thực sự, khác với việc thu lợi nhuận R&amp;D hợp pháp, nộp bằng sáng chế, hay cải thiện bảo mật.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE3</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE3</b></p></div><div class=\"ml-en\"><p>In a complex learning function, we will understand the _____, but not the _____</p></div><div class=\"ml-vi\"><p>Trong một hàm học phức tạp, ta sẽ hiểu được _____, nhưng không hiểu _____</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE3-v3/q24.png",
          "options": [
            {
              "text": "causal link, correlation|||mối liên hệ nhân quả, tương quan"
            },
            {
              "text": "algorithm, cause and effect|||thuật toán, nhân quả"
            },
            {
              "text": "inputs/outputs, algorithm|||đầu vào/đầu ra, thuật toán"
            },
            {
              "text": "input data, output data|||dữ liệu đầu vào, dữ liệu đầu ra"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>This is the classic &quot;black box&quot; description of complex ML models: we can observe the inputs and outputs, but the internal algorithm/mechanism producing that mapping remains opaque.</p></div><div class=\"ml-vi\"><p>Đây là mô tả &quot;hộp đen&quot; kinh điển về mô hình học máy phức tạp: ta có thể quan sát đầu vào và đầu ra, nhưng thuật toán/cơ chế nội tại tạo ra ánh xạ đó vẫn mờ đục.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE3</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE3</b></p></div><div class=\"ml-en\"><p>A fact of learning algorithms is that</p></div><div class=\"ml-vi\"><p>Một sự thật về thuật toán học máy là</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE3-v3/q26.png",
          "options": [
            {
              "text": "even if you haven&#39;t shared a direct datapoint about yourself, with enough related datapoints the algorithm can make an educated guess with alarming accuracy|||dù bạn chưa từng chia sẻ trực tiếp một điểm dữ liệu về bản thân, với đủ điểm dữ liệu liên quan, thuật toán vẫn có thể đoán được với độ chính xác đáng báo động"
            },
            {
              "text": "just because they are capable of improving outputs, they don&#39;t need more inputs|||chỉ vì chúng có khả năng cải thiện đầu ra không có nghĩa chúng không cần thêm đầu vào"
            },
            {
              "text": "they only learn when given small amounts of data, and without the proper training sample, the results can be wildly inaccurate|||chúng chỉ học khi được cấp lượng dữ liệu nhỏ, và nếu không có mẫu huấn luyện phù hợp, kết quả có thể sai lệch nghiêm trọng"
            },
            {
              "text": "they cannot make predictions with current technology|||chúng không thể đưa ra dự đoán với công nghệ hiện tại"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>A well-known privacy risk of learning algorithms is inference: even without sharing a direct data point, sufficiently related data can let the algorithm infer sensitive information about an individual with surprising accuracy.</p></div><div class=\"ml-vi\"><p>Một rủi ro riêng tư nổi tiếng của thuật toán học máy là suy luận: dù không chia sẻ trực tiếp một điểm dữ liệu, dữ liệu liên quan đủ nhiều có thể giúp thuật toán suy luận ra thông tin nhạy cảm về một cá nhân với độ chính xác đáng ngạc nhiên.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE3</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE3</b></p></div><div class=\"ml-en\"><p>The Netflix prize privacy scandal is an example of reidentification through</p></div><div class=\"ml-vi\"><p>Vụ bê bối riêng tư giải thưởng Netflix là ví dụ của tái định danh thông qua</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE3-v3/q34.png",
          "options": [
            {
              "text": "k-anonymity|||k-ẩn danh"
            },
            {
              "text": "database leaks|||rò rỉ cơ sở dữ liệu"
            },
            {
              "text": "multiple datasets|||nhiều tập dữ liệu"
            },
            {
              "text": "sensitive columns|||cột dữ liệu nhạy cảm"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>The famous Netflix Prize case re-identified anonymized Netflix viewers by cross-referencing their movie ratings with public IMDb reviews — a classic case of re-identification via combining multiple datasets.</p></div><div class=\"ml-vi\"><p>Vụ giải thưởng Netflix nổi tiếng đã tái định danh người xem Netflix đã ẩn danh bằng cách đối chiếu chéo xếp hạng phim của họ với đánh giá công khai trên IMDb — một trường hợp kinh điển tái định danh qua việc kết hợp nhiều tập dữ liệu.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE3</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE3</b></p></div><div class=\"ml-en\"><p>A type of artificial intelligence that outperforms humans in some defined task is known as</p></div><div class=\"ml-vi\"><p>Loại trí tuệ nhân tạo vượt trội hơn con người trong một tác vụ được định nghĩa cụ thể được gọi là</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE3-v3/q36.png",
          "options": [
            {
              "text": "General AI|||AI tổng quát"
            },
            {
              "text": "Narrow AI|||AI hẹp (Narrow AI)"
            },
            {
              "text": "AEI|||AEI"
            },
            {
              "text": "Special AI|||AI đặc biệt"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>Narrow AI is designed to excel at a specific, defined task and can outperform humans within that narrow scope (e.g. chess, image recognition), unlike General AI which aims for broad, human-level intelligence across domains.</p></div><div class=\"ml-vi\"><p>AI hẹp được thiết kế để xuất sắc trong một tác vụ cụ thể, được định nghĩa rõ, và có thể vượt trội hơn con người trong phạm vi hẹp đó (ví dụ cờ vua, nhận diện ảnh), khác với AI tổng quát vốn hướng tới trí tuệ rộng, ngang tầm con người trên nhiều lĩnh vực.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE3</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE3</b></p></div><div class=\"ml-en\"><p>Delete unused data __________ is a method of data minimization</p></div><div class=\"ml-vi\"><p>Xóa dữ liệu không dùng đến __________ là một phương pháp tối thiểu hóa dữ liệu</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE3-v3/q50.png",
          "options": [
            {
              "text": "early and often|||sớm và thường xuyên"
            },
            {
              "text": "before threat modeling|||trước khi mô hình hóa mối đe dọa"
            },
            {
              "text": "after fairness preparations|||sau khi chuẩn bị công bằng"
            },
            {
              "text": "before modeling|||trước khi mô hình hóa"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>&quot;Delete unused data early and often&quot; is a well-known concise phrasing of the data minimization best practice — proactively and repeatedly removing data no longer needed, rather than tying deletion to a single specific stage like threat modeling or fairness prep.</p></div><div class=\"ml-vi\"><p>&quot;Xóa dữ liệu không dùng đến sớm và thường xuyên&quot; là cách diễn đạt ngắn gọn, nổi tiếng của thực hành tối thiểu hóa dữ liệu — chủ động và lặp lại việc loại bỏ dữ liệu không còn cần thiết, thay vì gắn việc xóa vào một giai đoạn cụ thể duy nhất như mô hình hóa mối đe dọa hay chuẩn bị công bằng.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE4</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE4</b></p></div><div class=\"ml-en\"><p>If a coin is flipped, which of the following would ensure &quot;yes/no&quot; data is private while still remaining useful?</p></div><div class=\"ml-vi\"><p>Nếu tung một đồng xu, cách nào sau đây đảm bảo dữ liệu &quot;có/không&quot; riêng tư trong khi vẫn hữu ích?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE4-v3/q7.png",
          "options": [
            {
              "text": "heads for yes, tails for no|||ngửa cho có, sấp cho không"
            },
            {
              "text": "heads for fake answer, tails for true answer|||ngửa cho câu trả lời giả, sấp cho câu trả lời thật"
            },
            {
              "text": "heads for true answer, tails for random answer|||ngửa cho câu trả lời thật, sấp cho câu trả lời ngẫu nhiên"
            },
            {
              "text": "heads for random answer, tails for yes|||ngửa cho câu trả lời ngẫu nhiên, sấp cho có"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>This is the classic randomized-response technique: heads means answer truthfully, tails means answer randomly — giving each respondent plausible deniability while the aggregate data remains statistically useful.</p></div><div class=\"ml-vi\"><p>Đây là kỹ thuật phản hồi ngẫu nhiên hóa kinh điển: ngửa nghĩa là trả lời trung thực, sấp nghĩa là trả lời ngẫu nhiên — mang lại khả năng chối bỏ hợp lý cho mỗi người trả lời trong khi dữ liệu tổng hợp vẫn hữu ích về mặt thống kê.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE4</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE4</b></p></div><div class=\"ml-en\"><p>A major limitation of using explainable, adjustable algorithms is that users tend to make _____ decisions</p></div><div class=\"ml-vi\"><p>Một hạn chế lớn của việc dùng thuật toán có thể giải thích, có thể điều chỉnh là người dùng có xu hướng đưa ra quyết định _____</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE4-v3/q8.png",
          "options": [
            {
              "text": "selfish|||ích kỷ"
            },
            {
              "text": "socially conscious|||có ý thức xã hội"
            },
            {
              "text": "malicious|||ác ý"
            },
            {
              "text": "private|||riêng tư"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>When users can adjust explainable algorithms themselves, they tend to game the system for personal benefit rather than fair, socially conscious outcomes — a known critique of interactive/adjustable ML systems.</p></div><div class=\"ml-vi\"><p>Khi người dùng có thể tự điều chỉnh thuật toán có thể giải thích, họ có xu hướng lợi dụng hệ thống vì lợi ích cá nhân thay vì kết quả công bằng, có ý thức xã hội — một chỉ trích nổi tiếng đối với hệ thống học máy tương tác/có thể điều chỉnh.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE4</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE4</b></p></div><div class=\"ml-en\"><p>Which of the following describes the purpose of a business impact assessment (BIA)?</p></div><div class=\"ml-vi\"><p>Điều nào sau đây mô tả mục đích của đánh giá tác động kinh doanh (BIA)?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE4-v3/q22.png",
          "options": [
            {
              "text": "It helps you predict business interruptions and develop recovery strategies.|||Nó giúp dự đoán gián đoạn kinh doanh và xây dựng chiến lược khôi phục."
            },
            {
              "text": "It helps you identify what risks you can accept or transfer to third party.|||Nó giúp xác định rủi ro nào có thể chấp nhận hoặc chuyển giao cho bên thứ ba."
            },
            {
              "text": "It help you evaluate how a product or service could fail to apply ethical values to a society.|||Nó giúp đánh giá sản phẩm/dịch vụ có thể thất bại trong việc áp dụng giá trị đạo đức cho xã hội như thế nào."
            },
            {
              "text": "It helps you identify what risks you can accept or transfer to your customers.|||Nó giúp xác định rủi ro nào có thể chấp nhận hoặc chuyển giao cho khách hàng."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>A BIA&#39;s core purpose is predicting the impact of business interruptions and informing recovery strategy development.</p></div><div class=\"ml-vi\"><p>Mục đích cốt lõi của BIA là dự đoán tác động của gián đoạn kinh doanh và định hướng xây dựng chiến lược khôi phục.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE4</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE4</b></p></div><div class=\"ml-en\"><p>The pessimist view of general AI references a scenario in which advancement is _____</p></div><div class=\"ml-vi\"><p>Quan điểm bi quan về AI tổng quát đề cập đến kịch bản mà sự tiến bộ là _____</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE4-v3/q35.png",
          "options": [
            {
              "text": "winner take all|||kẻ thắng lấy tất cả"
            },
            {
              "text": "a potential extinction event|||một sự kiện tuyệt chủng tiềm tàng"
            },
            {
              "text": "creating AI for all governments|||tạo AI cho mọi chính phủ"
            },
            {
              "text": "impossible|||bất khả thi"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>The pessimistic view of general AI, contrasting the optimistic &quot;AI as utility&quot; framing, centers on existential risk — advancement potentially leading to human extinction.</p></div><div class=\"ml-vi\"><p>Quan điểm bi quan về AI tổng quát, đối lập với cách nhìn lạc quan &quot;AI như tiện ích&quot;, tập trung vào rủi ro sinh tồn — sự tiến bộ có thể dẫn tới tuyệt chủng loài người.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE4</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE4</b></p></div><div class=\"ml-en\"><p>What is non-maleficence?</p></div><div class=\"ml-vi\"><p>Nguyên tắc không gây hại (non-maleficence) là gì?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE4-v3/q44.png",
          "options": [
            {
              "text": "The principle of doing no harm.|||Nguyên tắc không gây hại."
            },
            {
              "text": "The principle of having no bias.|||Nguyên tắc không có thiên kiến."
            },
            {
              "text": "The principle of having no security risk.|||Nguyên tắc không có rủi ro bảo mật."
            },
            {
              "text": "The principle of having security risk.|||Nguyên tắc có rủi ro bảo mật."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>Non-maleficence is the classic bioethics/ethics principle of &quot;do no harm.&quot;</p></div><div class=\"ml-vi\"><p>Non-maleficence là nguyên tắc đạo đức/y đức kinh điển &quot;không gây hại.&quot;</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE4</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE4</b></p></div><div class=\"ml-en\"><p>Which school of philosophical thought primarily advocates for a global moral code?</p></div><div class=\"ml-vi\"><p>Trường phái triết học nào chủ trương một bộ quy tắc đạo đức toàn cầu?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE4-v3/q46.png",
          "options": [
            {
              "text": "Utilitarianism|||Thuyết vị lợi"
            },
            {
              "text": "Deontology|||Nghĩa vụ luận (Deontology)"
            },
            {
              "text": "Virtue ethics|||Đạo đức đức hạnh"
            },
            {
              "text": "Virtual ethics|||Virtual ethics"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>Kantian deontology&#39;s categorical imperative explicitly calls for universal moral rules that apply to everyone — &quot;act only according to that maxim whereby you can at the same time will that it should become a universal law&quot; — making it the school most associated with a global, universal moral code.</p></div><div class=\"ml-vi\"><p>Định luật phổ quát (categorical imperative) trong nghĩa vụ luận Kant kêu gọi rõ ràng các quy tắc đạo đức phổ quát áp dụng cho mọi người — &quot;chỉ hành động theo nguyên tắc mà bạn đồng thời có thể muốn nó trở thành luật phổ quát&quot; — khiến nó là trường phái gắn liền nhất với một bộ quy tắc đạo đức toàn cầu, phổ quát.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE4</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE4</b></p></div><div class=\"ml-en\"><p>Fairness is best defined as just treatment without __________</p></div><div class=\"ml-vi\"><p>Công bằng được định nghĩa tốt nhất là đối xử đúng đắn mà không có __________</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE4-v3/q47.png",
          "options": [
            {
              "text": "prejudice and favoritism|||định kiến và thiên vị"
            },
            {
              "text": "discrimination and prejudice|||phân biệt đối xử và định kiến"
            },
            {
              "text": "bias and contempt|||thiên kiến và khinh miệt"
            },
            {
              "text": "favoritism or discrimination|||thiên vị hoặc phân biệt đối xử"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>The standard definition of fairness is just treatment free of favoritism or discrimination.</p></div><div class=\"ml-vi\"><p>Định nghĩa chuẩn của công bằng là đối xử đúng đắn, không có thiên vị hoặc phân biệt đối xử.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE5</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE5</b></p></div><div class=\"ml-en\"><p>Which of the following accurately describes the measures of central tendency in a normal distribution?</p></div><div class=\"ml-vi\"><p>Điều nào sau đây mô tả chính xác các thước đo xu hướng trung tâm trong phân phối chuẩn?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE5-v3/q11.png",
          "options": [
            {
              "text": "The mean is higher than both the median and mode.|||Trung bình cao hơn cả trung vị và mốt."
            },
            {
              "text": "The median is equal to the mode, and both are higher than the mean.|||Trung vị bằng mốt, và cả hai cao hơn trung bình."
            },
            {
              "text": "The mode is higher than the mean, but lower than the median.|||Mốt cao hơn trung bình, nhưng thấp hơn trung vị."
            },
            {
              "text": "The mean, mode and median are the same.|||Trung bình, mốt và trung vị bằng nhau."
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>In a perfectly symmetric normal distribution, mean, median, and mode all coincide at the center.</p></div><div class=\"ml-vi\"><p>Trong phân phối chuẩn đối xứng hoàn hảo, trung bình, trung vị và mốt đều trùng nhau tại tâm.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE5</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE5</b></p></div><div class=\"ml-en\"><p>What are the attributes of an error function when training a predictive model</p></div><div class=\"ml-vi\"><p>Thuộc tính của hàm lỗi (error function) khi huấn luyện một mô hình dự đoán là gì</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE5-v3/q33.png",
          "options": [
            {
              "text": "the percentage of data that is formatted properly|||tỷ lệ phần trăm dữ liệu được định dạng đúng"
            },
            {
              "text": "the percentage of predictions that don&#39;t match actual outcomes|||tỷ lệ phần trăm dự đoán không khớp với kết quả thực tế"
            },
            {
              "text": "the ratio of algorithm to curve in a predictive model|||tỷ lệ giữa thuật toán và đường cong trong một mô hình dự đoán"
            },
            {
              "text": "the ratio of training data to actual data the model has consumed|||tỷ lệ giữa dữ liệu huấn luyện và dữ liệu thực tế mô hình đã tiêu thụ"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>An error function measures the percentage of predictions that don&#39;t match the actual outcomes.</p></div><div class=\"ml-vi\"><p>Hàm lỗi đo tỷ lệ phần trăm các dự đoán không khớp với kết quả thực tế.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE5</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE5</b></p></div><div class=\"ml-en\"><p>Which of the following goals should be considered when building an ethical predictive model?</p></div><div class=\"ml-vi\"><p>Mục tiêu nào sau đây nên được cân nhắc khi xây dựng một mô hình dự đoán có đạo đức?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE5-v3/q36.png",
          "options": [
            {
              "text": "Fast, cheap and scalable.|||Nhanh, rẻ và có khả năng mở rộng."
            },
            {
              "text": "Complex, powerful and proprietary.|||Phức tạp, mạnh mẽ và độc quyền."
            },
            {
              "text": "Popular, marketable and profitable.|||Phổ biến, dễ tiếp thị và có lợi nhuận."
            },
            {
              "text": "Accurate, fair and explainable.|||Chính xác, công bằng và có thể giải thích."
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>An ethical predictive model should be accurate, fair, and explainable to stakeholders.</p></div><div class=\"ml-vi\"><p>Một mô hình dự đoán có đạo đức cần chính xác, công bằng và có thể giải thích được cho các bên liên quan.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE5</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE5</b></p></div><div class=\"ml-en\"><p>What is a side effect of learning algorithms that creates an ethical dilemma for users?</p></div><div class=\"ml-vi\"><p>Điều gì là tác dụng phụ của các thuật toán học máy tạo ra một tình huống khó xử về đạo đức đối với người dùng?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE5-v3/q37.png",
          "options": [
            {
              "text": "They run faster than basic algorithms.|||Chúng chạy nhanh hơn các thuật toán cơ bản."
            },
            {
              "text": "They are more expensive to maintain than basic algorithms.|||Chúng tốn kém hơn để duy trì so với các thuật toán cơ bản."
            },
            {
              "text": "They require large datasets, storing identifying information about users.|||Chúng cần các tập dữ liệu lớn, lưu trữ thông tin định danh về người dùng."
            },
            {
              "text": "They cannot be explained to non-technical stakeholders.|||Chúng không thể giải thích được cho các bên liên quan không chuyên về kỹ thuật."
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>Learning algorithms typically require large datasets that include identifying user information, raising privacy dilemmas.</p></div><div class=\"ml-vi\"><p>Các thuật toán học máy thường cần các tập dữ liệu lớn có chứa thông tin định danh người dùng, gây ra các tình huống khó xử về quyền riêng tư.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE5</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE5</b></p></div><div class=\"ml-en\"><p>What is the difference between a basic and a learning algorithm?</p></div><div class=\"ml-vi\"><p>Sự khác biệt giữa thuật toán cơ bản và thuật toán học máy là gì?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE5-v3/q39.png",
          "options": [
            {
              "text": "A basic algorithm is always more accurate than a learning algorithm.|||Thuật toán cơ bản luôn chính xác hơn thuật toán học máy."
            },
            {
              "text": "A learning algorithm cannot process numerical data.|||Thuật toán học máy không thể xử lý dữ liệu số."
            },
            {
              "text": "A basic algorithm requires labeled data, while a learning algorithm does not.|||Thuật toán cơ bản cần dữ liệu đã gán nhãn, còn thuật toán học máy thì không."
            },
            {
              "text": "A basic algorithm takes an input and gets an output, while a learning algorithm uses the output on the next input.|||Thuật toán cơ bản nhận đầu vào và cho ra đầu ra, còn thuật toán học máy dùng đầu ra đó cho đầu vào tiếp theo."
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>Learning algorithms improve over time by feeding prior outputs back into future processing, unlike static basic algorithms.</p></div><div class=\"ml-vi\"><p>Thuật toán học máy cải thiện theo thời gian bằng cách đưa đầu ra trước đó trở lại vào quá trình xử lý sau, khác với thuật toán cơ bản tĩnh.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE5</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE5</b></p></div><div class=\"ml-en\"><p>Game theory states that outcomes that are best for _____ can be obscured by outcomes best for ______</p></div><div class=\"ml-vi\"><p>Lý thuyết trò chơi phát biểu rằng các kết quả tốt nhất cho _____ có thể bị che khuất bởi các kết quả tốt nhất cho ______</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE5-v3/q43.png",
          "options": [
            {
              "text": "the dataset, the model|||tập dữ liệu, mô hình"
            },
            {
              "text": "the group, the dataset|||nhóm, tập dữ liệu"
            },
            {
              "text": "the group, the individual|||nhóm, cá nhân"
            },
            {
              "text": "the model, the individual|||mô hình, cá nhân"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>This reflects the tension between collective/group optimal outcomes and individually optimal outcomes.</p></div><div class=\"ml-vi\"><p>Điều này phản ánh sự căng thẳng giữa kết quả tối ưu cho tập thể/nhóm và kết quả tối ưu cho cá nhân.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE5</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE5</b></p></div><div class=\"ml-en\"><p>An auditing model is an example of a ______ bias mitigation method</p></div><div class=\"ml-vi\"><p>Một mô hình kiểm toán (auditing) là ví dụ của phương pháp giảm thiểu thiên lệch loại ______</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE5-v3/q44.png",
          "options": [
            {
              "text": "sub-processing|||sub-processing"
            },
            {
              "text": "in-processing|||in-processing"
            },
            {
              "text": "post-processing|||post-processing (hậu xử lý)"
            },
            {
              "text": "pre-processing|||pre-processing (tiền xử lý)"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>Auditing examines model outputs after the model has already produced results, making it a post-processing method.</p></div><div class=\"ml-vi\"><p>Kiểm toán xem xét đầu ra của mô hình sau khi mô hình đã tạo ra kết quả, nên đây là phương pháp hậu xử lý.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE5</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE5</b></p></div><div class=\"ml-en\"><p>The __________ theorem states that all models have the same error rate when averaged over all possible data generating distributions.</p></div><div class=\"ml-vi\"><p>Định lý __________ phát biểu rằng mọi mô hình đều có cùng tỷ lệ lỗi khi được lấy trung bình trên tất cả các phân phối sinh dữ liệu có thể có.</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE5-v3/q47.png",
          "options": [
            {
              "text": "biased aggregate|||biased aggregate"
            },
            {
              "text": "pareto efficiency|||pareto efficiency"
            },
            {
              "text": "zero handouts|||zero handouts"
            },
            {
              "text": "no free lunch|||no free lunch (không có bữa trưa miễn phí)"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>This describes the No Free Lunch theorem in machine learning.</p></div><div class=\"ml-vi\"><p>Đây là mô tả của định lý &quot;No Free Lunch&quot; trong học máy.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE5</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE5</b></p></div><div class=\"ml-en\"><p>As a cognitive bias, humans see lack of context/meaning around a piece of information and tend to</p></div><div class=\"ml-vi\"><p>Là một thiên kiến nhận thức, khi con người thấy thiếu bối cảnh/ý nghĩa xung quanh một thông tin, họ có xu hướng</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE5-v3/q50.png",
          "options": [
            {
              "text": "fill in gaps with existing knowledge|||lấp đầy khoảng trống bằng kiến thức sẵn có"
            },
            {
              "text": "use biased sources of research|||dùng các nguồn nghiên cứu thiên lệch"
            },
            {
              "text": "seek authority figures|||tìm đến các nhân vật có thẩm quyền"
            },
            {
              "text": "disagree with their previous beliefs|||bất đồng với niềm tin trước đây của họ"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>This describes a common cognitive bias where people fill informational gaps using their own existing knowledge and assumptions.</p></div><div class=\"ml-vi\"><p>Đây là một thiên kiến nhận thức phổ biến, khi con người lấp đầy các khoảng trống thông tin bằng kiến thức và giả định sẵn có của chính họ.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE6</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE6</b></p></div><div class=\"ml-en\"><p>Which of the following elements are important aspects of ethical integrity with regards to data?</p></div><div class=\"ml-vi\"><p>Yếu tố nào sau đây là khía cạnh quan trọng của tính toàn vẹn đạo đức liên quan đến dữ liệu?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE6-v3/q8.png",
          "options": [
            {
              "text": "What type of data (audio, visual, etc.) is being collected and/or utilized.|||Loại dữ liệu nào (âm thanh, hình ảnh, v.v.) đang được thu thập và/hoặc sử dụng."
            },
            {
              "text": "Whether the data was gathered in an ethical manner.|||Liệu dữ liệu có được thu thập theo cách đạo đức hay không."
            },
            {
              "text": "If the holders of data are trustworthy entities.|||Liệu các bên nắm giữ dữ liệu có phải là thực thể đáng tin cậy hay không."
            },
            {
              "text": "If the data is commercially viable or monetarily valuable.|||Liệu dữ liệu có khả thi về mặt thương mại hay có giá trị tiền tệ hay không."
            }
          ],
          "correctIndexes": [
            0,
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>Ethical integrity of data centers on what kind of data is collected and whether it was gathered ethically, not on custodianship or commercial value.</p></div><div class=\"ml-vi\"><p>Tính toàn vẹn đạo đức của dữ liệu tập trung vào loại dữ liệu được thu thập và việc nó có được thu thập theo cách đạo đức hay không, không phải vào việc ai nắm giữ hay giá trị thương mại.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE6</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE6</b></p></div><div class=\"ml-en\"><p>Which of the following elements should be communicated with end users when negotiating end user&#39;s data? (Select two.)</p></div><div class=\"ml-vi\"><p>Yếu tố nào sau đây cần được truyền đạt với người dùng cuối khi thương lượng về dữ liệu của người dùng cuối? (Chọn hai.)</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE6-v3/q12.png",
          "options": [
            {
              "text": "The monetary value of that data|||Giá trị tiền tệ của dữ liệu đó"
            },
            {
              "text": "An offer of money or other incentives to relinquish user&#39;s rights|||Đề nghị tiền hoặc ưu đãi khác để người dùng từ bỏ quyền lợi"
            },
            {
              "text": "A request for consent to perform an action|||Yêu cầu sự đồng ý để thực hiện một hành động"
            },
            {
              "text": "The intention behind a certain activity or request|||Ý định đằng sau một hoạt động hoặc yêu cầu cụ thể"
            }
          ],
          "correctIndexes": [
            2,
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>Transparent data negotiation requires clearly requesting consent and disclosing the intention behind the activity — not offering incentives to give up rights.</p></div><div class=\"ml-vi\"><p>Thương lượng dữ liệu minh bạch cần yêu cầu sự đồng ý rõ ràng và tiết lộ ý định đằng sau hoạt động — không phải đưa ra ưu đãi để người dùng từ bỏ quyền lợi.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE6</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE6</b></p></div><div class=\"ml-en\"><p>You have collected social media posts with a specific hashtag for an analysis of the words used. What kind of data is that?</p></div><div class=\"ml-vi\"><p>Bạn đã thu thập các bài đăng mạng xã hội có một hashtag cụ thể để phân tích các từ được sử dụng. Đó là loại dữ liệu gì?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE6-v3/q15.png",
          "options": [
            {
              "text": "Semi-Structured|||Bán cấu trúc"
            },
            {
              "text": "Data Structured|||Có cấu trúc dữ liệu"
            },
            {
              "text": "Structured|||Có cấu trúc"
            },
            {
              "text": "Unstructured|||Phi cấu trúc"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>Free-text social media posts are unstructured data, since they lack a predefined, fixed format.</p></div><div class=\"ml-vi\"><p>Bài đăng mạng xã hội dạng văn bản tự do là dữ liệu phi cấu trúc, vì chúng không có định dạng cố định, xác định trước.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE6</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE6</b></p></div><div class=\"ml-en\"><p>A disruptive user on a social media site is subjected to a shadow ban. Which of the following is an indication of that shadow ban?</p></div><div class=\"ml-vi\"><p>Một người dùng gây rối trên mạng xã hội bị áp dụng lệnh cấm ngầm (shadow ban). Điều nào sau đây là dấu hiệu của lệnh cấm ngầm đó?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE6-v3/q16.png",
          "options": [
            {
              "text": "A user logs in one day to find a message from a site administrator saying that the user has been banned.|||Người dùng đăng nhập một ngày và thấy thông báo từ quản trị viên trang cho biết họ đã bị cấm."
            },
            {
              "text": "A user logs in one day to find that their posting privileges have been revoked.|||Người dùng đăng nhập một ngày và thấy quyền đăng bài của họ đã bị thu hồi."
            },
            {
              "text": "A user logs in one day to find that they have been asked to discontinue their disruptive behavior, or they will be banned.|||Người dùng đăng nhập một ngày và thấy họ được yêu cầu ngừng hành vi gây rối, nếu không sẽ bị cấm."
            },
            {
              "text": "A user logs in one day to find that they are able to post, but receive no direct responses.|||Người dùng đăng nhập một ngày và thấy họ vẫn đăng bài được, nhưng không nhận được phản hồi trực tiếp nào."
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>A shadow ban silently suppresses a user&#39;s content from others while letting them keep posting, unaware their visibility has been cut.</p></div><div class=\"ml-vi\"><p>Lệnh cấm ngầm âm thầm ngăn nội dung của người dùng hiển thị với người khác trong khi vẫn cho họ đăng bài, mà họ không biết khả năng hiển thị của mình đã bị cắt.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE6</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE6</b></p></div><div class=\"ml-en\"><p>Which of the following might be a risk of not having an ethical organizational culture?</p></div><div class=\"ml-vi\"><p>Điều nào sau đây có thể là một rủi ro của việc không có văn hoá tổ chức có đạo đức?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE6-v3/q19.png",
          "options": [
            {
              "text": "Employees will experience a faster approval process to get a product launched.|||Nhân viên sẽ trải nghiệm quy trình phê duyệt nhanh hơn để ra mắt sản phẩm."
            },
            {
              "text": "Employees are more likely to express their opinions about the company.|||Nhân viên có xu hướng bày tỏ ý kiến của họ về công ty nhiều hơn."
            },
            {
              "text": "Employees might be less interested in their careers.|||Nhân viên có thể ít quan tâm đến sự nghiệp của họ hơn."
            },
            {
              "text": "Employees might face cognitive dissonance.|||Nhân viên có thể gặp phải sự bất hoà nhận thức (cognitive dissonance)."
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>Without an ethical culture, employees experience internal conflict between their personal values and the company&#39;s actions — cognitive dissonance.</p></div><div class=\"ml-vi\"><p>Không có văn hoá đạo đức, nhân viên trải qua xung đột nội tâm giữa giá trị cá nhân và hành động của công ty — đó là sự bất hoà nhận thức.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE6</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE6</b></p></div><div class=\"ml-en\"><p>Which of the following is NOT a common consideration when looking at the major ethical frameworks for AI?</p></div><div class=\"ml-vi\"><p>Điều nào sau đây KHÔNG phải là một cân nhắc phổ biến khi xem xét các khung đạo đức lớn cho AI?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE6-v3/q23.png",
          "options": [
            {
              "text": "Humanity|||Nhân tính (Humanity)"
            },
            {
              "text": "Privacy|||Quyền riêng tư"
            },
            {
              "text": "Security|||Bảo mật"
            },
            {
              "text": "Transparency|||Minh bạch"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>&quot;Humanity&quot; is too vague to be a standard named principle category, unlike privacy, security, and transparency which are consistently cited.</p></div><div class=\"ml-vi\"><p>&quot;Nhân tính&quot; quá mơ hồ để là một danh mục nguyên tắc chuẩn có tên gọi, không như quyền riêng tư, bảo mật và minh bạch vốn được trích dẫn nhất quán.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE6</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE6</b></p></div><div class=\"ml-en\"><p>Management asks someone to do a data-related task. Which of the following would likely be problematic? (Select two.)</p></div><div class=\"ml-vi\"><p>Cấp quản lý yêu cầu ai đó thực hiện một công việc liên quan đến dữ liệu. Điều nào sau đây có khả năng gây vấn đề? (Chọn hai.)</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE6-v3/q25.png",
          "options": [
            {
              "text": "Delete any erroneous data.|||Xoá bất kỳ dữ liệu sai sót nào."
            },
            {
              "text": "Change data to another format.|||Chuyển dữ liệu sang định dạng khác."
            },
            {
              "text": "Manipulate data or alter its interpretation.|||Thao túng dữ liệu hoặc làm sai lệch cách diễn giải nó."
            },
            {
              "text": "Aggregate data together.|||Gộp dữ liệu lại với nhau."
            }
          ],
          "correctIndexes": [
            2,
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>Manipulating data&#39;s interpretation is directly unethical, and aggregating datasets can problematically re-identify individuals who were otherwise anonymous.</p></div><div class=\"ml-vi\"><p>Thao túng cách diễn giải dữ liệu là trực tiếp phi đạo đức, và việc gộp các tập dữ liệu có thể gây vấn đề khi làm lộ danh tính những cá nhân vốn ẩn danh.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE6</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE6</b></p></div><div class=\"ml-en\"><p>Why is the question of robot rights and emancipation one that isn&#39;t as important as addressing privacy, transparency, and other principles discussed in the various ethical frameworks?</p></div><div class=\"ml-vi\"><p>Tại sao câu hỏi về quyền của robot và sự giải phóng robot lại không quan trọng bằng việc giải quyết quyền riêng tư, minh bạch và các nguyên tắc khác được thảo luận trong các khung đạo đức khác nhau?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE6-v3/q27.png",
          "options": [
            {
              "text": "These rights necessitate that robots become sentient entities, which is currently not feasible.|||Những quyền này đòi hỏi robot phải trở thành thực thể có tri giác, điều hiện chưa khả thi."
            },
            {
              "text": "Robots are mechanical instruments and therefore don&#39;t deserve to have rights.|||Robot là công cụ cơ khí nên không xứng đáng có quyền."
            },
            {
              "text": "Humans are anthropocentric and don&#39;t want to extend rights to other sentient entities.|||Con người mang tính vị nhân (anthropocentric) và không muốn mở rộng quyền cho các thực thể có tri giác khác."
            },
            {
              "text": "There is no legal precedent for granting rights to entities that are not humans.|||Không có tiền lệ pháp lý cho việc trao quyền cho các thực thể không phải con người."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>Since current AI/robots are not sentient, granting them rights is currently infeasible, making the question less urgent than concrete, applicable issues like privacy and transparency.</p></div><div class=\"ml-vi\"><p>Vì AI/robot hiện tại không có tri giác, việc trao quyền cho chúng hiện chưa khả thi, khiến câu hỏi này ít cấp bách hơn các vấn đề cụ thể, áp dụng được ngay như quyền riêng tư và minh bạch.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE6</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE6</b></p></div><div class=\"ml-en\"><p>Which of the following types of bias emerges when the same data is sampled over and over, reinforcing the model&#39;s perspective?</p></div><div class=\"ml-vi\"><p>Loại thiên kiến nào sau đây xuất hiện khi cùng một dữ liệu được lấy mẫu lặp đi lặp lại, củng cố góc nhìn của mô hình?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE6-v3/q42.png",
          "options": [
            {
              "text": "Confirmation bias|||Thiên kiến xác nhận"
            },
            {
              "text": "Temporal bias|||Thiên kiến thời gian"
            },
            {
              "text": "Reinforcement bias|||Thiên kiến củng cố (Reinforcement bias)"
            },
            {
              "text": "Implicit bias|||Thiên kiến ngầm"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>This directly describes reinforcement bias, where repeated sampling of the same data reinforces the model&#39;s existing perspective.</p></div><div class=\"ml-vi\"><p>Đây mô tả trực tiếp thiên kiến củng cố, khi việc lấy mẫu lặp lại cùng một dữ liệu củng cố góc nhìn hiện có của mô hình.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE6</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE6</b></p></div><div class=\"ml-en\"><p>Which of the following describes the purpose of SIEM?</p></div><div class=\"ml-vi\"><p>Điều nào sau đây mô tả mục đích của SIEM?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE6-v3/q45.png",
          "options": [
            {
              "text": "To access and assign severity scores to flaws in software or hardware.|||Để đánh giá và gán điểm mức độ nghiêm trọng cho các lỗ hổng trong phần mềm hoặc phần cứng."
            },
            {
              "text": "To protect the confidentiality and integrity of data as it is transmitted over a network.|||Để bảo vệ tính bảo mật và toàn vẹn của dữ liệu khi được truyền qua mạng."
            },
            {
              "text": "To aggregate alerts from disparate sources into a single analysis platform.|||Để tổng hợp các cảnh báo từ nhiều nguồn khác nhau vào một nền tảng phân tích duy nhất."
            },
            {
              "text": "To launch simulated attacks on systems and networks.|||Để khởi chạy các cuộc tấn công mô phỏng vào hệ thống và mạng."
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>SIEM&#39;s purpose is to aggregate security alerts and logs from disparate sources into a single analysis platform.</p></div><div class=\"ml-vi\"><p>Mục đích của SIEM là tổng hợp các cảnh báo và nhật ký bảo mật từ nhiều nguồn khác nhau vào một nền tảng phân tích duy nhất.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE6</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE6</b></p></div><div class=\"ml-en\"><p>Which of the following ethical domains does the IEEE 7000 series explore? (Select two.)</p></div><div class=\"ml-vi\"><p>Miền đạo đức nào sau đây thuộc phạm vi khám phá của bộ tiêu chuẩn IEEE 7000? (Chọn hai.)</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE6-v3/q51.png",
          "options": [
            {
              "text": "Emulated empathy|||Sự đồng cảm mô phỏng (Emulated empathy)"
            },
            {
              "text": "Personnel safety|||An toàn nhân sự"
            },
            {
              "text": "Fair competition|||Cạnh tranh công bằng"
            },
            {
              "text": "Machine-readable privacy terms|||Điều khoản riêng tư dạng máy đọc được"
            }
          ],
          "correctIndexes": [
            0,
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>The IEEE 7000 series includes specific standards like P7014 (Emulated Empathy in Autonomous and Intelligent Systems) and privacy-process standards touching on machine-readable privacy terms, unlike the more generic &quot;personnel safety&quot; and &quot;fair competition&quot; topics.</p></div><div class=\"ml-vi\"><p>Bộ tiêu chuẩn IEEE 7000 bao gồm các tiêu chuẩn cụ thể như P7014 (Sự đồng cảm mô phỏng trong Hệ thống Tự chủ và Thông minh) và các tiêu chuẩn quy trình riêng tư liên quan đến điều khoản riêng tư dạng máy đọc được, khác với các chủ đề chung chung hơn như &quot;an toàn nhân sự&quot; và &quot;cạnh tranh công bằng&quot;.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE6</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE6</b></p></div><div class=\"ml-en\"><p>Which of the following principle sets are important for the creation of open data that is widely usable?</p></div><div class=\"ml-vi\"><p>Bộ nguyên tắc nào sau đây quan trọng cho việc tạo ra dữ liệu mở có thể sử dụng rộng rãi?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE6-v3/q52.png",
          "options": [
            {
              "text": "FAIR|||FAIR"
            },
            {
              "text": "ISO 27001|||ISO 27001"
            },
            {
              "text": "FATE|||FATE"
            },
            {
              "text": "ISO 27017|||ISO 27017"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>The FAIR principles (Findable, Accessible, Interoperable, Reusable) specifically define how to create widely usable open data.</p></div><div class=\"ml-vi\"><p>Nguyên tắc FAIR (Có thể tìm thấy, Có thể truy cập, Có thể tương tác, Có thể tái sử dụng) định nghĩa cụ thể cách tạo ra dữ liệu mở có thể sử dụng rộng rãi.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE6</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE6</b></p></div><div class=\"ml-en\"><p>The Children&#39;s Online Privacy Protection Act (COPPA) safeguards the privacy of which age information?</p></div><div class=\"ml-vi\"><p>Đạo luật Bảo vệ Quyền riêng tư Trực tuyến của Trẻ em (COPPA) bảo vệ quyền riêng tư của thông tin thuộc độ tuổi nào?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE6-v3/q54.png",
          "options": [
            {
              "text": "Anyone under 13 years old|||Bất kỳ ai dưới 13 tuổi"
            },
            {
              "text": "Anyone under 18 years old|||Bất kỳ ai dưới 18 tuổi"
            },
            {
              "text": "Anyone between 13 and 18 years old|||Bất kỳ ai từ 13 đến 18 tuổi"
            },
            {
              "text": "Anyone between 5 and 13 years old|||Bất kỳ ai từ 5 đến 13 tuổi"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>COPPA specifically protects the online privacy of children under 13 years old.</p></div><div class=\"ml-vi\"><p>COPPA bảo vệ cụ thể quyền riêng tư trực tuyến của trẻ em dưới 13 tuổi.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE7</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE7</b></p></div><div class=\"ml-en\"><p>What are the duties of an ethics board for data-driven technology organizations?</p></div><div class=\"ml-vi\"><p>Nhiệm vụ của một hội đồng đạo đức (ethics board) đối với các tổ chức công nghệ dựa trên dữ liệu là gì?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE7-v3/q3.png",
          "options": [
            {
              "text": "Develop resources to be used in ethical decision-making processes.|||Phát triển các nguồn lực để dùng trong quy trình ra quyết định đạo đức."
            },
            {
              "text": "All of the others|||Tất cả các đáp án còn lại"
            },
            {
              "text": "Response to rapid changes in the field, investigating the ethical implications.|||Ứng phó với các thay đổi nhanh chóng trong lĩnh vực, điều tra các tác động đạo đức."
            },
            {
              "text": "Build a repository of institutional knowledge around ethical practices.|||Xây dựng kho kiến thức thể chế xung quanh các thực hành đạo đức."
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>An ethics board&#39;s duties are broad and typically encompass all of these activities together, not just one.</p></div><div class=\"ml-vi\"><p>Nhiệm vụ của hội đồng đạo đức rất rộng và thường bao gồm tất cả các hoạt động này cùng lúc, không chỉ một.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE7</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE7</b></p></div><div class=\"ml-en\"><p>Which of the following types of malware monitors a user&#39;s behavior without their knowledge or permission?</p></div><div class=\"ml-vi\"><p>Loại phần mềm độc hại nào sau đây theo dõi hành vi người dùng mà họ không biết hoặc không cho phép?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE7-v3/q10.png",
          "options": [
            {
              "text": "Trojan horse|||Trojan horse"
            },
            {
              "text": "Ransomware|||Ransomware"
            },
            {
              "text": "Virus|||Virus"
            },
            {
              "text": "Spyware|||Spyware (phần mềm gián điệp)"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>Spyware is malware specifically designed to covertly monitor a user&#39;s behavior.</p></div><div class=\"ml-vi\"><p>Spyware là phần mềm độc hại được thiết kế đặc biệt để bí mật theo dõi hành vi người dùng.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE7</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE7</b></p></div><div class=\"ml-en\"><p>Which of the following is a formative ethics theory that states that maximizing happiness is the primary standard for determining what is right or wrong?</p></div><div class=\"ml-vi\"><p>Lý thuyết đạo đức nền tảng nào sau đây phát biểu rằng tối đa hoá hạnh phúc là tiêu chuẩn chính để xác định điều gì đúng hay sai?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE7-v3/q12.png",
          "options": [
            {
              "text": "Utilitarianism|||Chủ nghĩa vị lợi (Utilitarianism)"
            },
            {
              "text": "Virtue ethics|||Đạo đức học đức hạnh"
            },
            {
              "text": "Categorical imperative|||Mệnh lệnh tuyệt đối"
            },
            {
              "text": "Deontology|||Đạo đức học nghĩa vụ (Deontology)"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>Utilitarianism defines right and wrong by whether an action maximizes overall happiness/well-being.</p></div><div class=\"ml-vi\"><p>Chủ nghĩa vị lợi định nghĩa đúng sai dựa trên việc hành động có tối đa hoá hạnh phúc/phúc lợi tổng thể hay không.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE7</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE7</b></p></div><div class=\"ml-en\"><p>Which of the following describes the purpose of having an Ethics Board for a data-driven organization?</p></div><div class=\"ml-vi\"><p>Điều nào sau đây mô tả mục đích của việc có một Hội đồng Đạo đức cho một tổ chức dựa trên dữ liệu?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE7-v3/q15.png",
          "options": [
            {
              "text": "An Ethics Board can help maintain an organization&#39;s values-based intentions and increase transparency into how they use data-driven technologies.|||Hội đồng Đạo đức có thể giúp duy trì các ý định dựa trên giá trị của tổ chức và tăng tính minh bạch về cách họ sử dụng công nghệ dựa trên dữ liệu."
            },
            {
              "text": "An Ethics Board can help maintain an organization&#39;s values-based intentions and decrease the inherent dangers of autonomous technologies.|||Hội đồng Đạo đức có thể giúp duy trì các ý định dựa trên giá trị của tổ chức và giảm các nguy cơ vốn có của công nghệ tự động."
            },
            {
              "text": "An Ethics Board can help maintain an organization&#39;s profit margins and increase transparency into how they increase their profits.|||Hội đồng Đạo đức có thể giúp duy trì tỷ suất lợi nhuận của tổ chức và tăng tính minh bạch về cách họ tăng lợi nhuận."
            },
            {
              "text": "An Ethics Board can increase transparency into how the organization uses AI or autonomous technologies.|||Hội đồng Đạo đức có thể tăng tính minh bạch về cách tổ chức sử dụng AI hoặc công nghệ tự động."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>The broadest and most complete purpose combines maintaining values-based intentions with transparency across all data-driven technologies, not just autonomous ones.</p></div><div class=\"ml-vi\"><p>Mục đích rộng và đầy đủ nhất kết hợp việc duy trì ý định dựa trên giá trị với tính minh bạch trên mọi công nghệ dựa trên dữ liệu, không chỉ công nghệ tự động.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE7</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE7</b></p></div><div class=\"ml-en\"><p>In AI, the principle of privacy is most commonly referred to in the context of which of the following concepts?</p></div><div class=\"ml-vi\"><p>Trong AI, nguyên tắc quyền riêng tư thường được đề cập nhất trong bối cảnh khái niệm nào sau đây?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE7-v3/q18.png",
          "options": [
            {
              "text": "Data protection|||Bảo vệ dữ liệu"
            },
            {
              "text": "Personal protection|||Bảo vệ cá nhân"
            },
            {
              "text": "Transparency|||Minh bạch"
            },
            {
              "text": "Human control|||Kiểm soát của con người"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>Privacy in AI ethics discussions is most commonly framed in terms of data protection.</p></div><div class=\"ml-vi\"><p>Quyền riêng tư trong các thảo luận đạo đức AI thường được đóng khung trong bối cảnh bảo vệ dữ liệu.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE7</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE7</b></p></div><div class=\"ml-en\"><p>Which of the following constitute external stakeholders in the context of a code of ethics?</p></div><div class=\"ml-vi\"><p>Điều nào sau đây cấu thành các bên liên quan bên ngoài trong bối cảnh của một bộ quy tắc đạo đức?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE7-v3/q21.png",
          "options": [
            {
              "text": "Developers|||Nhà phát triển"
            },
            {
              "text": "Regulators|||Cơ quan quản lý"
            },
            {
              "text": "Business managers|||Quản lý kinh doanh"
            },
            {
              "text": "Designers|||Nhà thiết kế"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>Regulators sit outside the organization, unlike developers, business managers, and designers who are internal roles.</p></div><div class=\"ml-vi\"><p>Cơ quan quản lý nằm bên ngoài tổ chức, không giống như nhà phát triển, quản lý kinh doanh và nhà thiết kế vốn là các vai trò nội bộ.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE7</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE7</b></p></div><div class=\"ml-en\"><p>Which of the following are important aspects of resolving complex and confounding business pressures? (Select two.)</p></div><div class=\"ml-vi\"><p>Khía cạnh nào sau đây quan trọng để giải quyết các áp lực kinh doanh phức tạp và gây rối? (Chọn hai.)</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE7-v3/q22.png",
          "options": [
            {
              "text": "Managing expectations that not everyone can get what they want, when they want it|||Quản lý kỳ vọng rằng không phải ai cũng có thể có được điều mình muốn, khi họ muốn"
            },
            {
              "text": "Prioritizing ethical and safety concerns over business desires in all cases and situations|||Ưu tiên các mối lo ngại về đạo đức và an toàn hơn mong muốn kinh doanh trong MỌI trường hợp và tình huống"
            },
            {
              "text": "Assuring everyone that their desires can be accommodated without compromise|||Đảm bảo với mọi người rằng mong muốn của họ có thể được đáp ứng mà không cần thoả hiệp"
            },
            {
              "text": "Engaging with multiple stakeholders to understand their particular needs|||Tương tác với nhiều bên liên quan để hiểu nhu cầu cụ thể của họ"
            }
          ],
          "correctIndexes": [
            0,
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>Realistic resolution requires managing expectations and engaging stakeholders — the other two options are absolutist and unrealistic promises.</p></div><div class=\"ml-vi\"><p>Việc giải quyết thực tế đòi hỏi quản lý kỳ vọng và tương tác với các bên liên quan — hai lựa chọn còn lại mang tính tuyệt đối và là những lời hứa không thực tế.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE7</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE7</b></p></div><div class=\"ml-en\"><p>Which of the following is a platform that includes hundreds of security exploit tools?</p></div><div class=\"ml-vi\"><p>Nền tảng nào sau đây bao gồm hàng trăm công cụ khai thác bảo mật?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE7-v3/q25.png",
          "options": [
            {
              "text": "Wireshark|||Wireshark"
            },
            {
              "text": "Nmap|||Nmap"
            },
            {
              "text": "Zenmap|||Zenmap"
            },
            {
              "text": "Kali Linux|||Kali Linux"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>Kali Linux is the well-known penetration testing operating system bundling hundreds of security exploit tools.</p></div><div class=\"ml-vi\"><p>Kali Linux là hệ điều hành kiểm tra xâm nhập nổi tiếng, đóng gói hàng trăm công cụ khai thác bảo mật.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE7</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE7</b></p></div><div class=\"ml-en\"><p>Which team typically oversees penetration test operations and adherence to the rules of engagement (RoE)?</p></div><div class=\"ml-vi\"><p>Đội nào thường giám sát các hoạt động kiểm tra xâm nhập và việc tuân thủ bộ quy tắc giao ước (RoE)?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE7-v3/q28.png",
          "options": [
            {
              "text": "Purple team|||Đội tím (Purple team)"
            },
            {
              "text": "Blue team|||Đội xanh dương (Blue team)"
            },
            {
              "text": "White team|||Đội trắng (White team)"
            },
            {
              "text": "Red team|||Đội đỏ (Red team)"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>The white team is the neutral overseeing/refereeing team that ensures adherence to the rules of engagement during a pentest.</p></div><div class=\"ml-vi\"><p>Đội trắng là đội trung lập giám sát/trọng tài, đảm bảo việc tuân thủ bộ quy tắc giao ước trong một bài kiểm tra xâm nhập.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE7</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE7</b></p></div><div class=\"ml-en\"><p>What is the Turing test used for?</p></div><div class=\"ml-vi\"><p>Phép thử Turing (Turing test) được dùng để làm gì?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE7-v3/q42.png",
          "options": [
            {
              "text": "To test whether an AI system is availability.|||Để kiểm tra một hệ thống AI có sẵn sàng hay không."
            },
            {
              "text": "To test whether an AI system is trustworthy.|||Để kiểm tra một hệ thống AI có đáng tin cậy hay không."
            },
            {
              "text": "To test whether an AI system is capable of tricking a person into thinking it&#39;s another person.|||Để kiểm tra một hệ thống AI có khả năng đánh lừa một người khiến họ nghĩ đó là người khác hay không."
            },
            {
              "text": "To test whether an AI system is capable of thinking like a human being.|||Để kiểm tra một hệ thống AI có khả năng suy nghĩ như con người hay không."
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>The Turing test specifically measures whether a machine&#39;s responses can be indistinguishable from a human&#39;s to an evaluator, i.e. deceiving them.</p></div><div class=\"ml-vi\"><p>Phép thử Turing đo lường cụ thể việc liệu phản hồi của máy có thể không phân biệt được với phản hồi của con người đối với người đánh giá hay không, tức là đánh lừa họ.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE8</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE8</b></p></div><div class=\"ml-en\"><p>What does the acronym CSIRT stand for in a security context?</p></div><div class=\"ml-vi\"><p>Trong bối cảnh bảo mật, từ viết tắt CSIRT có nghĩa là gì?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE8-v3/q20.png",
          "options": [
            {
              "text": "Computer security immediate readiness tools|||Công cụ sẵn sàng tức thời cho an ninh máy tính"
            },
            {
              "text": "Cybersecurity incident response team|||Cybersecurity incident response team (Đội ứng phó sự cố an ninh mạng)"
            },
            {
              "text": "Conformance strategy, immutability, reliability, trustworthiness|||Chiến lược tuân thủ, tính bất biến, độ tin cậy, sự đáng tin"
            },
            {
              "text": "Computer science, Internet, real-time interaction, technology|||Khoa học máy tính, Internet, tương tác thời gian thực, công nghệ"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>CSIRT stands for Cybersecurity Incident Response Team.</p></div><div class=\"ml-vi\"><p>CSIRT là viết tắt của Cybersecurity Incident Response Team.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE8</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE8</b></p></div><div class=\"ml-en\"><p>Which of the following describes an opt-out policy in regards to the collection of private data?</p></div><div class=\"ml-vi\"><p>Điều nào sau đây mô tả chính sách opt-out liên quan đến việc thu thập dữ liệu riêng tư?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE8-v3/q23.png",
          "options": [
            {
              "text": "Data about that user isn&#39;t collected until that user explicitly states you are allowed to.|||Dữ liệu về người dùng không được thu thập cho đến khi người dùng đó nói rõ bạn được phép."
            },
            {
              "text": "Data about the user is always collected, regardless of the user&#39;s consent.|||Dữ liệu về người dùng luôn được thu thập, bất kể sự đồng ý của người dùng."
            },
            {
              "text": "Data about the user is automatically collected unless that user explicitly states that you should not do so.|||Dữ liệu về người dùng được tự động thu thập trừ khi người dùng đó nói rõ rằng bạn không nên làm vậy."
            },
            {
              "text": "Data about the user is never collected, regardless of the user&#39;s consent.|||Dữ liệu về người dùng không bao giờ được thu thập, bất kể sự đồng ý của người dùng."
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>Opt-out means data is collected by default unless the user actively declines — the opposite of opt-in.</p></div><div class=\"ml-vi\"><p>Opt-out nghĩa là dữ liệu được thu thập mặc định trừ khi người dùng chủ động từ chối — ngược lại với opt-in.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE8</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE8</b></p></div><div class=\"ml-en\"><p>Your business handles the personal data of California residents. Which of the following regulations would enable a resident to request that their data be deleted from your company&#39;s files?</p></div><div class=\"ml-vi\"><p>Doanh nghiệp của bạn xử lý dữ liệu cá nhân của cư dân California. Quy định nào sau đây cho phép cư dân yêu cầu xoá dữ liệu của họ khỏi hồ sơ công ty bạn?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE8-v3/q29.png",
          "options": [
            {
              "text": "PCI DSS|||PCI DSS"
            },
            {
              "text": "OECD Privacy Guidelines|||OECD Privacy Guidelines"
            },
            {
              "text": "COPPA|||COPPA"
            },
            {
              "text": "CCPA|||CCPA"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>The California Consumer Privacy Act (CCPA) grants California residents the right to request deletion of their personal data.</p></div><div class=\"ml-vi\"><p>Đạo luật Quyền riêng tư Người tiêu dùng California (CCPA) trao cho cư dân California quyền yêu cầu xoá dữ liệu cá nhân của họ.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE8</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE8</b></p></div><div class=\"ml-en\"><p>Which of the following describes the technique of homomorphic encryption?</p></div><div class=\"ml-vi\"><p>Điều nào sau đây mô tả kỹ thuật mã hoá đồng cấu (homomorphic encryption)?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE8-v3/q34.png",
          "options": [
            {
              "text": "A method of swapping public and private keys between hosts.|||Một phương pháp hoán đổi khoá công khai và khoá riêng giữa các máy chủ."
            },
            {
              "text": "A method of cryptography that hides data inside other data.|||Một phương pháp mật mã học giấu dữ liệu bên trong dữ liệu khác."
            },
            {
              "text": "A method of performing operations on encrypted data.|||Một phương pháp thực hiện các phép toán trên dữ liệu đã mã hoá."
            },
            {
              "text": "A method of mitigating biased algorithms through enhanced secrecy.|||Một phương pháp giảm thiểu thuật toán thiên lệch thông qua tăng cường bí mật."
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>Homomorphic encryption specifically allows computations to be performed directly on encrypted data without decrypting it first.</p></div><div class=\"ml-vi\"><p>Mã hoá đồng cấu cho phép thực hiện các phép tính trực tiếp trên dữ liệu đã mã hoá mà không cần giải mã trước.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE8</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE8</b></p></div><div class=\"ml-en\"><p>Which of the following negative consequences is the direct result of failing to be truthful in communicating about a crisis?</p></div><div class=\"ml-vi\"><p>Hậu quả tiêu cực nào sau đây là kết quả trực tiếp của việc không trung thực khi truyền đạt về một cuộc khủng hoảng?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE8-v3/q48.png",
          "options": [
            {
              "text": "Discrimination|||Phân biệt đối xử"
            },
            {
              "text": "Security risk|||Rủi ro bảo mật"
            },
            {
              "text": "Reputational damage|||Tổn hại danh tiếng"
            },
            {
              "text": "Financial loss|||Tổn thất tài chính"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>Dishonesty in crisis communication most directly damages an organization&#39;s reputation and public trust.</p></div><div class=\"ml-vi\"><p>Sự thiếu trung thực trong truyền thông khủng hoảng gây tổn hại trực tiếp nhất đến danh tiếng và niềm tin công chúng của tổ chức.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE9</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE9</b></p></div><div class=\"ml-en\"><p>Which of the following describes the AI Fairness 360 project?</p></div><div class=\"ml-vi\"><p>Điều nào sau đây mô tả dự án AI Fairness 360?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE9-v3/q1.png",
          "options": [
            {
              "text": "A global initiative that promotes fairness in AI through seminars, conferences, and other community-driven activities.|||Một sáng kiến toàn cầu thúc đẩy sự công bằng trong AI thông qua hội thảo, hội nghị và các hoạt động cộng đồng khác."
            },
            {
              "text": "A checklist for machine learning practitioners to follow when training fair AI models.|||Một danh sách kiểm tra cho các chuyên gia học máy tuân theo khi huấn luyện mô hình AI công bằng."
            },
            {
              "text": "An open source library that evaluates models for bias and provides mitigation tactics to reduce that bias.|||Một thư viện mã nguồn mở đánh giá mô hình về thiên lệch và cung cấp các chiến thuật giảm thiểu thiên lệch đó."
            },
            {
              "text": "An AI product that represents a completely fair model for AI practitioners to use as a benchmark.|||Một sản phẩm AI đại diện cho một mô hình hoàn toàn công bằng để các chuyên gia AI dùng làm chuẩn mực."
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>AI Fairness 360 (AIF360) is IBM&#39;s actual open source toolkit containing metrics to detect bias and algorithms to mitigate it.</p></div><div class=\"ml-vi\"><p>AI Fairness 360 (AIF360) là bộ công cụ mã nguồn mở thực tế của IBM, chứa các chỉ số phát hiện thiên lệch và thuật toán để giảm thiểu nó.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE9</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE9</b></p></div><div class=\"ml-en\"><p>The endorsement of which of the following types of stakeholder is most critical when developing vision statements?</p></div><div class=\"ml-vi\"><p>Sự tán thành của loại bên liên quan nào sau đây là quan trọng nhất khi xây dựng các tuyên bố tầm nhìn (vision statement)?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE9-v3/q7.png",
          "options": [
            {
              "text": "Customers|||Khách hàng"
            },
            {
              "text": "Employees|||Nhân viên"
            },
            {
              "text": "Department heads|||Trưởng phòng ban"
            },
            {
              "text": "C-suite executives|||Lãnh đạo cấp cao (C-suite)"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>Vision statements need buy-in from top leadership to carry real organizational authority and be effectively implemented.</p></div><div class=\"ml-vi\"><p>Tuyên bố tầm nhìn cần sự ủng hộ của lãnh đạo cấp cao để có thẩm quyền tổ chức thực sự và được thực hiện hiệu quả.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE9</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE9</b></p></div><div class=\"ml-en\"><p>When it comes to protecting private data, which of the following could be the root cause of a problem?</p></div><div class=\"ml-vi\"><p>Khi nói đến việc bảo vệ dữ liệu riêng tư, điều nào sau đây có thể là nguyên nhân gốc rễ của một vấn đề?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE9-v3/q20.png",
          "options": [
            {
              "text": "The data was leaked online.|||Dữ liệu bị rò rỉ trực tuyến."
            },
            {
              "text": "The data was deleted from storage.|||Dữ liệu bị xoá khỏi kho lưu trữ."
            },
            {
              "text": "The data was stored insecurely.|||Dữ liệu được lưu trữ không an toàn."
            },
            {
              "text": "The data was broken.|||Dữ liệu bị hỏng."
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>Insecure storage is the root cause; a leak is typically a downstream symptom/consequence of that root cause, not the cause itself.</p></div><div class=\"ml-vi\"><p>Lưu trữ không an toàn là nguyên nhân gốc rễ; rò rỉ thường chỉ là triệu chứng/hậu quả của nguyên nhân gốc đó, không phải bản thân nguyên nhân.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE9</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE9</b></p></div><div class=\"ml-en\"><p>In which of the following could STRIDE or VAST classifications be applied?</p></div><div class=\"ml-vi\"><p>Phân loại STRIDE hoặc VAST có thể được áp dụng trong lĩnh vực nào sau đây?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE9-v3/q24.png",
          "options": [
            {
              "text": "Bias mitigation techniques|||Kỹ thuật giảm thiểu thiên lệch"
            },
            {
              "text": "Black box mitigation methods|||Phương pháp giảm thiểu hộp đen"
            },
            {
              "text": "Threat modeling or analysis tools|||Công cụ mô hình hoá hoặc phân tích mối đe doạ"
            },
            {
              "text": "Network optimization tools|||Công cụ tối ưu hoá mạng"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>STRIDE and VAST are well-known threat modeling methodologies used in security analysis.</p></div><div class=\"ml-vi\"><p>STRIDE và VAST là các phương pháp mô hình hoá mối đe doạ nổi tiếng được dùng trong phân tích bảo mật.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE9</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE9</b></p></div><div class=\"ml-en\"><p>How does increasing AI performance often conflict with the desire for explainability?</p></div><div class=\"ml-vi\"><p>Việc tăng hiệu năng AI thường xung đột với mong muốn về khả năng giải thích như thế nào?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE9-v3/q33.png",
          "options": [
            {
              "text": "Increasing AI performance sometimes leads to greater model complexity, making it more difficult to explain decision-making processes.|||Tăng hiệu năng AI đôi khi dẫn đến độ phức tạp mô hình cao hơn, khiến việc giải thích quy trình ra quyết định khó khăn hơn."
            },
            {
              "text": "Increasing AI performance sometimes reduces the transparency of input data used in training, making it more difficult to explain decision-making processes.|||Tăng hiệu năng AI đôi khi làm giảm tính minh bạch của dữ liệu đầu vào dùng để huấn luyện, khiến việc giải thích quy trình ra quyết định khó khăn hơn."
            },
            {
              "text": "Increasing AI performance sometimes leads to certain evaluation metrics no longer being useful, making it more difficult to explain decision-making processes.|||Tăng hiệu năng AI đôi khi khiến một số chỉ số đánh giá không còn hữu ích, khiến việc giải thích quy trình ra quyết định khó khăn hơn."
            },
            {
              "text": "Increasing AI performance sometimes removes human-in-the-loop (HITL) methods, making it more difficult to explain decision-making processes.|||Tăng hiệu năng AI đôi khi loại bỏ các phương pháp con người-trong-vòng-lặp (HITL), khiến việc giải thích quy trình ra quyết định khó khăn hơn."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>This describes the classic accuracy-interpretability tradeoff: more complex, higher-performing models are harder to explain.</p></div><div class=\"ml-vi\"><p>Đây mô tả sự đánh đổi kinh điển giữa độ chính xác và khả năng diễn giải: mô hình phức tạp hơn, hiệu năng cao hơn thì khó giải thích hơn.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE9</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE9</b></p></div><div class=\"ml-en\"><p>What percentage of frameworks include privacy as a core tenet?</p></div><div class=\"ml-vi\"><p>Bao nhiêu phần trăm các khung (frameworks) có quyền riêng tư là nguyên tắc cốt lõi?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE9-v3/q37.png",
          "options": [
            {
              "text": "85%|||85%"
            },
            {
              "text": "25%|||25%"
            },
            {
              "text": "50%|||50%"
            },
            {
              "text": "99%|||99%"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>Surveys of AI ethics frameworks commonly find privacy to be one of the most nearly universally cited core tenets.</p></div><div class=\"ml-vi\"><p>Các khảo sát về khung đạo đức AI thường cho thấy quyền riêng tư là một trong những nguyên tắc cốt lõi được trích dẫn gần như phổ quát nhất.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE9</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE9</b></p></div><div class=\"ml-en\"><p>Your Vice President of Sales decides to add more sales representatives for the summer based on analyses of sales trends over the last five years. What level of information is she acting on?</p></div><div class=\"ml-vi\"><p>Phó Chủ tịch Kinh doanh của bạn quyết định bổ sung thêm nhân viên bán hàng cho mùa hè dựa trên các phân tích xu hướng bán hàng trong năm năm qua. Bà ấy đang hành động dựa trên cấp độ thông tin nào?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE9-v3/q41.png",
          "options": [
            {
              "text": "Knowledge|||Kiến thức (Knowledge)"
            },
            {
              "text": "Data|||Dữ liệu (Data)"
            },
            {
              "text": "Wisdom|||Trí tuệ (Wisdom)"
            },
            {
              "text": "Information|||Thông tin (Information)"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>In the DIKW hierarchy, understanding patterns from analyzed trends to make a decision represents knowledge — one level above raw data or organized information.</p></div><div class=\"ml-vi\"><p>Trong hệ thống phân cấp DIKW, việc hiểu các khuôn mẫu từ xu hướng đã phân tích để ra quyết định thể hiện cấp độ kiến thức — cao hơn một bậc so với dữ liệu thô hay thông tin đã tổ chức.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE9</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE9</b></p></div><div class=\"ml-en\"><p>Why is suspicion a pitfall in communicating ethical risks to society?</p></div><div class=\"ml-vi\"><p>Tại sao sự nghi ngờ (suspicion) lại là một cạm bẫy trong việc truyền đạt rủi ro đạo đức tới xã hội?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE9-v3/q43.png",
          "options": [
            {
              "text": "Suspicion leads to use technologies ineffective.|||Nghi ngờ dẫn đến việc sử dụng công nghệ không hiệu quả."
            },
            {
              "text": "Suspicion involves fear of some technology that is not completely known.|||Nghi ngờ liên quan đến nỗi sợ về một công nghệ chưa được biết đến hoàn toàn."
            },
            {
              "text": "Suspicion makes it impossible to convince people of the benefits of technology.|||Nghi ngờ khiến việc thuyết phục mọi người về lợi ích của công nghệ trở nên bất khả thi."
            },
            {
              "text": "Suspicion leads to aggressive rejection of a technology.|||Nghi ngờ dẫn đến sự từ chối gay gắt đối với một công nghệ."
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>Suspicion&#39;s core pitfall in risk communication is that it directly undermines the ability to convince people of a technology&#39;s benefits.</p></div><div class=\"ml-vi\"><p>Cạm bẫy cốt lõi của sự nghi ngờ trong truyền thông rủi ro là nó trực tiếp làm suy yếu khả năng thuyết phục mọi người về lợi ích của công nghệ.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE9</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE9</b></p></div><div class=\"ml-en\"><p>You plan on streamlining your company&#39;s product experience, but you also want to uphold the agency and autonomy of your users. Which of the following actions would uphold these principles? (Select two.)</p></div><div class=\"ml-vi\"><p>Bạn có kế hoạch tinh gọn trải nghiệm sản phẩm của công ty, nhưng cũng muốn duy trì quyền tự quyết và quyền tự chủ của người dùng. Hành động nào sau đây sẽ duy trì các nguyên tắc này? (Chọn hai.)</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE9-v3/q44.png",
          "options": [
            {
              "text": "Refraining from guiding users into something they didn&#39;t wish for or intend|||Kiềm chế việc hướng dẫn người dùng vào điều họ không mong muốn hoặc không có ý định"
            },
            {
              "text": "Enabling government agencies to have a personalized interface with software|||Cho phép các cơ quan chính phủ có giao diện cá nhân hoá với phần mềm"
            },
            {
              "text": "Respecting the right of the user to choose and customize their experiences|||Tôn trọng quyền của người dùng được chọn và tuỳ chỉnh trải nghiệm của họ"
            },
            {
              "text": "Applying machine intelligence to simulate customer behavior|||Áp dụng trí tuệ máy để mô phỏng hành vi khách hàng"
            }
          ],
          "correctIndexes": [
            0,
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>Refraining from unwanted guidance and respecting the user&#39;s right to choose both directly uphold user agency and autonomy.</p></div><div class=\"ml-vi\"><p>Việc kiềm chế hướng dẫn không mong muốn và tôn trọng quyền lựa chọn của người dùng đều trực tiếp duy trì quyền tự quyết và tự chủ của người dùng.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE9</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE9</b></p></div><div class=\"ml-en\"><p>How do you create an ethical organizational culture?</p></div><div class=\"ml-vi\"><p>Bạn tạo ra văn hoá tổ chức có đạo đức bằng cách nào?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE9-v3/q46.png",
          "options": [
            {
              "text": "Bottom-up communication about company values.|||Truyền thông từ dưới lên về giá trị công ty."
            },
            {
              "text": "Transparency about company values.|||Minh bạch về giá trị công ty."
            },
            {
              "text": "Having documents that describe the company&#39;s values.|||Có tài liệu mô tả giá trị công ty."
            },
            {
              "text": "Top-down communication about company values.|||Truyền thông từ trên xuống về giá trị công ty."
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>Genuine transparency about company values is more substantive than one-directional communication or merely having documents.</p></div><div class=\"ml-vi\"><p>Sự minh bạch thực sự về giá trị công ty có thực chất hơn so với truyền thông một chiều hay chỉ đơn thuần có tài liệu.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE9</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE9</b></p></div><div class=\"ml-en\"><p>What makes ethics training effective? (Select all that apply.)</p></div><div class=\"ml-vi\"><p>Điều gì làm cho đào tạo đạo đức hiệu quả? (Chọn tất cả các đáp án đúng.)</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE9-v3/q51.png",
          "options": [
            {
              "text": "Keep sessions interactive.|||Giữ các buổi đào tạo mang tính tương tác."
            },
            {
              "text": "Keep the content simple and direct.|||Giữ nội dung đơn giản và trực tiếp."
            },
            {
              "text": "Keep sessions short and focused.|||Giữ các buổi đào tạo ngắn gọn và tập trung."
            }
          ],
          "correctIndexes": [
            0,
            1,
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>All three are recognized best practices for effective ethics training: interactivity, simplicity, and focus.</p></div><div class=\"ml-vi\"><p>Cả ba đều là thực hành tốt được công nhận cho đào tạo đạo đức hiệu quả: tính tương tác, sự đơn giản và sự tập trung.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE10</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE10</b></p></div><div class=\"ml-en\"><p>Why are environmental concerns important to consider in the ethical development of data-driven technologies?</p></div><div class=\"ml-vi\"><p>Tại sao các mối lo ngại về môi trường lại quan trọng cần cân nhắc trong việc phát triển có đạo đức công nghệ dựa trên dữ liệu?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE10-v3/q6.png",
          "options": [
            {
              "text": "Data-driven technologies can cause secondary, indirect, or cumulative effects on the environment that might impact people in the long term.|||Công nghệ dựa trên dữ liệu có thể gây ra tác động thứ cấp, gián tiếp, hoặc tích luỹ lên môi trường, có thể ảnh hưởng đến con người về lâu dài."
            },
            {
              "text": "Data-driven technologies directly impact the environment through the invasive mining of resources to create the technologies.|||Công nghệ dựa trên dữ liệu tác động trực tiếp đến môi trường thông qua việc khai thác tài nguyên xâm lấn để tạo ra công nghệ."
            },
            {
              "text": "Data-driven technologies directly impact the environment through pollution.|||Công nghệ dựa trên dữ liệu tác động trực tiếp đến môi trường thông qua ô nhiễm."
            },
            {
              "text": "Data-driven technologies directly impact living things via displacement.|||Công nghệ dựa trên dữ liệu tác động trực tiếp đến các sinh vật sống thông qua việc di dời."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>The broadest and most encompassing concern is that these technologies cause secondary, indirect, or cumulative long-term effects, subsuming the more specific direct impacts.</p></div><div class=\"ml-vi\"><p>Mối lo ngại rộng và bao trùm nhất là các công nghệ này gây ra tác động thứ cấp, gián tiếp, hoặc tích luỹ dài hạn, bao hàm cả các tác động trực tiếp cụ thể hơn.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE10</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE10</b></p></div><div class=\"ml-en\"><p>K-anonymity in a dataset is achieved when each individual cannot be</p></div><div class=\"ml-vi\"><p>K-ẩn danh (K-anonymity) trong một tập dữ liệu đạt được khi mỗi cá nhân không thể bị</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE10-v3/q16.png",
          "options": [
            {
              "text": "distinguished from at least K individuals who are also in the dataset|||phân biệt với ít nhất K cá nhân khác cũng có trong tập dữ liệu"
            },
            {
              "text": "reidentified in K datasets|||tái định danh trong K tập dữ liệu"
            },
            {
              "text": "hidden from a quasi-identifier column as long as K individuals belong|||ẩn khỏi một cột bán định danh miễn là có K cá nhân thuộc về"
            },
            {
              "text": "harmed from datasets with K individuals belonging to the sensitive class|||gây hại từ các tập dữ liệu có K cá nhân thuộc lớp nhạy cảm"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>This is the standard definition of K-anonymity: each record is indistinguishable from at least K-1 other records in the dataset.</p></div><div class=\"ml-vi\"><p>Đây là định nghĩa chuẩn của K-ẩn danh: mỗi bản ghi không thể phân biệt được với ít nhất K-1 bản ghi khác trong tập dữ liệu.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE10</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE10</b></p></div><div class=\"ml-en\"><p>What shared principle from ethical frameworks is intellectual property often at odds with?</p></div><div class=\"ml-vi\"><p>Sở hữu trí tuệ thường xung đột với nguyên tắc chung nào từ các khung đạo đức?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE10-v3/q19.png",
          "options": [
            {
              "text": "Privacy|||Quyền riêng tư"
            },
            {
              "text": "Safety|||An toàn"
            },
            {
              "text": "Security|||Bảo mật"
            },
            {
              "text": "Transparency/explainability|||Minh bạch/khả năng giải thích"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>Protecting intellectual property (e.g. proprietary algorithms as trade secrets) often directly conflicts with the demand for transparency and explainability.</p></div><div class=\"ml-vi\"><p>Việc bảo vệ sở hữu trí tuệ (ví dụ thuật toán độc quyền dưới dạng bí mật thương mại) thường xung đột trực tiếp với yêu cầu về minh bạch và khả năng giải thích.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE10</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE10</b></p></div><div class=\"ml-en\"><p>What is the function of a red team in a penetration testing exercise?</p></div><div class=\"ml-vi\"><p>Chức năng của đội đỏ (red team) trong một bài tập kiểm tra xâm nhập là gì?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE10-v3/q22.png",
          "options": [
            {
              "text": "To conduct the simulated attacks.|||Để thực hiện các cuộc tấn công mô phỏng."
            },
            {
              "text": "To defend against the simulated attacks.|||Để phòng thủ trước các cuộc tấn công mô phỏng."
            },
            {
              "text": "To officiate the simulated attacks.|||Để làm trọng tài cho các cuộc tấn công mô phỏng."
            },
            {
              "text": "To disable the attacks.|||Để vô hiệu hoá các cuộc tấn công."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>The red team&#39;s role is to conduct the simulated attacks, while the blue team defends and the white team officiates.</p></div><div class=\"ml-vi\"><p>Vai trò của đội đỏ là thực hiện các cuộc tấn công mô phỏng, trong khi đội xanh phòng thủ và đội trắng làm trọng tài.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE10</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE10</b></p></div><div class=\"ml-en\"><p>In presenting an audit report, a researcher would</p></div><div class=\"ml-vi\"><p>Khi trình bày một báo cáo kiểm toán, nhà nghiên cứu sẽ</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE10-v3/q25.png",
          "options": [
            {
              "text": "prevent the model from launching|||ngăn mô hình được ra mắt"
            },
            {
              "text": "score the weight of input attributes on output|||chấm điểm trọng số của các thuộc tính đầu vào lên đầu ra"
            },
            {
              "text": "de-bias the results|||khử thiên lệch kết quả"
            },
            {
              "text": "re-train the model|||huấn luyện lại mô hình"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>An audit report presents findings — such as scoring the weight/importance of input attributes on the output — rather than taking corrective actions like retraining or de-biasing.</p></div><div class=\"ml-vi\"><p>Một báo cáo kiểm toán trình bày các phát hiện — như chấm điểm trọng số/mức độ quan trọng của các thuộc tính đầu vào lên đầu ra — chứ không thực hiện các hành động khắc phục như huấn luyện lại hay khử thiên lệch.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE10</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE10</b></p></div><div class=\"ml-en\"><p>Which of the following best describes what an algorithm is?</p></div><div class=\"ml-vi\"><p>Điều nào sau đây mô tả tốt nhất một thuật toán là gì?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE10-v3/q30.png",
          "options": [
            {
              "text": "a recipe that a computer uses to solve problems|||một công thức mà máy tính dùng để giải quyết vấn đề"
            },
            {
              "text": "a type of process a human uses to write down what steps need to happen to get a problem solved|||một dạng quy trình con người dùng để viết ra các bước cần thực hiện để giải quyết một vấn đề"
            },
            {
              "text": "a type of computer that calculates problem-solving methods|||một loại máy tính tính toán các phương pháp giải quyết vấn đề"
            },
            {
              "text": "a list of ingredients a computer uses to generate problems to solve|||một danh sách nguyên liệu mà máy tính dùng để tạo ra các vấn đề cần giải quyết"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>An algorithm is fundamentally a written, step-by-step procedure for solving a problem, not exclusively tied to computer execution.</p></div><div class=\"ml-vi\"><p>Về bản chất, thuật toán là một quy trình từng bước được viết ra để giải quyết một vấn đề, không chỉ gắn riêng với việc thực thi trên máy tính.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE10</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE10</b></p></div><div class=\"ml-en\"><p>What make ethics training effective? (Select all that apply.)</p></div><div class=\"ml-vi\"><p>Điều gì làm cho đào tạo đạo đức hiệu quả? (Chọn tất cả các đáp án đúng.)</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE10-v3/q32.png",
          "options": [
            {
              "text": "Keep sessions short and focused.|||Giữ các buổi đào tạo ngắn gọn và tập trung."
            },
            {
              "text": "Keep sessions interactive.|||Giữ các buổi đào tạo mang tính tương tác."
            },
            {
              "text": "Keep the content simple and direct.|||Giữ nội dung đơn giản và trực tiếp."
            }
          ],
          "correctIndexes": [
            0,
            1,
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>All three are recognized best practices for effective ethics training: focus, interactivity, and simplicity.</p></div><div class=\"ml-vi\"><p>Cả ba đều là thực hành tốt được công nhận cho đào tạo đạo đức hiệu quả: sự tập trung, tính tương tác và sự đơn giản.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE10</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE10</b></p></div><div class=\"ml-en\"><p>The Strava dataset example illustrates that while differential privacy can protect individuals, it can still harm ________</p></div><div class=\"ml-vi\"><p>Ví dụ về tập dữ liệu Strava minh hoạ rằng dù quyền riêng tư khác biệt có thể bảo vệ cá nhân, nó vẫn có thể gây hại cho ________</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE10-v3/q41.png",
          "options": [
            {
              "text": "Researchers|||Nhà nghiên cứu"
            },
            {
              "text": "those outside the dataset|||những người ngoài tập dữ liệu"
            },
            {
              "text": "certain individuals|||một số cá nhân cụ thể"
            },
            {
              "text": "groups|||các nhóm"
            }
          ],
          "correctIndexes": [3],
          "explanation": "<div class=\"ml-en\"><p>The Strava heatmap showed that even when each individual is protected, aggregate data can reveal information about a <b>group</b> — e.g. the locations and routines of soldiers at secret military bases. Differential privacy protects individuals, not groups. Key: <b>D. groups</b>.</p></div><div class=\"ml-vi\"><p>Bản đồ nhiệt Strava cho thấy dù từng cá nhân được bảo vệ, dữ liệu tổng hợp vẫn lộ thông tin về cả một <b>nhóm</b> — ví dụ vị trí và lịch sinh hoạt của lính ở căn cứ quân sự bí mật. Differential privacy bảo vệ cá nhân, không bảo vệ nhóm. Đáp án: <b>D. groups</b>.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE10</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE10</b></p></div><div class=\"ml-en\"><p>Why is it important to consider Goodhart&#39;s law?</p></div><div class=\"ml-vi\"><p>Tại sao việc cân nhắc định luật Goodhart lại quan trọng?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE10-v3/q42.png",
          "options": [
            {
              "text": "A model might optimize one metric at the expense of others.|||Một mô hình có thể tối ưu một chỉ số với cái giá phải trả là các chỉ số khác."
            },
            {
              "text": "A model might be ineffective in its application domain.|||Một mô hình có thể không hiệu quả trong lĩnh vực ứng dụng của nó."
            },
            {
              "text": "A model might change its task from classification to regression, or vice versa.|||Một mô hình có thể đổi tác vụ từ phân loại sang hồi quy, hoặc ngược lại."
            },
            {
              "text": "A model very famous and can be apply to all domain.|||Một mô hình rất nổi tiếng và có thể áp dụng cho mọi lĩnh vực."
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>Goodhart&#39;s Law states that when a measure becomes a target, it ceases to be a good measure — a model can over-optimize one metric at the expense of others.</p></div><div class=\"ml-vi\"><p>Định luật Goodhart phát biểu rằng khi một thước đo trở thành mục tiêu, nó không còn là thước đo tốt nữa — một mô hình có thể tối ưu quá mức một chỉ số với cái giá phải trả là các chỉ số khác.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE10</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE10</b></p></div><div class=\"ml-en\"><p>Which of the following describes the purpose of a STEEPV analysis?</p></div><div class=\"ml-vi\"><p>Điều nào sau đây mô tả mục đích của một phân tích STEEPV?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE10-v3/q47.png",
          "options": [
            {
              "text": "To perform a strategic analysis of user needs and behaviors.|||Để thực hiện phân tích chiến lược về nhu cầu và hành vi người dùng."
            },
            {
              "text": "To perform a strategic analysis of how external environments impact business operations.|||Để thực hiện phân tích chiến lược về cách môi trường bên ngoài tác động đến hoạt động kinh doanh."
            },
            {
              "text": "To perform a strategic analysis of how internal office politics impact business operations.|||Để thực hiện phân tích chiến lược về cách chính trị nội bộ văn phòng tác động đến hoạt động kinh doanh."
            },
            {
              "text": "To perform a strategic analysis of how bias can manifest in AI products.|||Để thực hiện phân tích chiến lược về cách thiên lệch có thể biểu hiện trong sản phẩm AI."
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>STEEPV (Social, Technological, Economic, Environmental, Political, Values) is an external-environment scanning framework for strategic analysis.</p></div><div class=\"ml-vi\"><p>STEEPV (Xã hội, Công nghệ, Kinh tế, Môi trường, Chính trị, Giá trị) là một khung quét môi trường bên ngoài dùng cho phân tích chiến lược.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE10</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE10</b></p></div><div class=\"ml-en\"><p>Once a dataset has been cleaned, which accuracy guideline ensures your model is looking at the problem correctly?</p></div><div class=\"ml-vi\"><p>Sau khi tập dữ liệu đã được làm sạch, nguyên tắc chính xác nào đảm bảo mô hình của bạn đang xem xét đúng vấn đề?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE10-v3/q51.png",
          "options": [
            {
              "text": "Objective summarization|||Tóm tắt khách quan"
            },
            {
              "text": "Domain expertise|||Kiến thức chuyên môn lĩnh vực (domain expertise)"
            },
            {
              "text": "Dataset verification|||Xác minh tập dữ liệu"
            },
            {
              "text": "First principles|||Nguyên lý cơ bản"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>Domain expertise ensures the model captures the real-world problem correctly, going beyond mere data cleanliness.</p></div><div class=\"ml-vi\"><p>Kiến thức chuyên môn lĩnh vực đảm bảo mô hình nắm bắt đúng vấn đề thực tế, vượt ra ngoài việc chỉ làm sạch dữ liệu.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE10</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE10</b></p></div><div class=\"ml-en\"><p>What&#39;s the difference between a basic and learning algorithm?</p></div><div class=\"ml-vi\"><p>Sự khác biệt giữa thuật toán cơ bản và thuật toán học máy là gì?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE10-v3/q53.png",
          "options": [
            {
              "text": "A basic algorithm takes an input, while a learning algorithm takes an input and gets an output|||Thuật toán cơ bản nhận một đầu vào, còn thuật toán học máy nhận một đầu vào và cho ra một đầu ra"
            },
            {
              "text": "A basic algorithm takes an input and gets an output, while a learning algorithm takes multiple inputs and gets multiple outputs|||Thuật toán cơ bản nhận một đầu vào và cho ra một đầu ra, còn thuật toán học máy nhận nhiều đầu vào và cho ra nhiều đầu ra"
            },
            {
              "text": "A basic algorithm takes an input, gets an output, while a learning algorithm takes multiple inputs and gets multiple outputs|||Thuật toán cơ bản nhận một đầu vào, cho ra một đầu ra, còn thuật toán học máy nhận nhiều đầu vào và cho ra nhiều đầu ra"
            },
            {
              "text": "A basic algorithm takes an input and gets an output, while a learning algorithm uses the output on the next input|||Thuật toán cơ bản nhận một đầu vào và cho ra một đầu ra, còn thuật toán học máy dùng đầu ra đó cho đầu vào tiếp theo"
            }
          ],
          "correctIndexes": [
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>Learning algorithms improve over time by feeding prior outputs back into future processing, unlike static basic algorithms.</p></div><div class=\"ml-vi\"><p>Thuật toán học máy cải thiện theo thời gian bằng cách đưa đầu ra trước đó trở lại vào quá trình xử lý sau, khác với thuật toán cơ bản tĩnh.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE11</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE11</b></p></div><div class=\"ml-en\"><p>One way to counter a potential adversarial algorithm is by</p></div><div class=\"ml-vi\"><p>Một cách để chống lại một thuật toán đối kháng tiềm ẩn là</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE11-v3/q3.png",
          "options": [
            {
              "text": "improving model transparency|||cải thiện tính minh bạch của mô hình"
            },
            {
              "text": "banning model updates|||cấm cập nhật mô hình"
            },
            {
              "text": "changing the datasets|||thay đổi tập dữ liệu"
            },
            {
              "text": "limiting precise outputs|||giới hạn đầu ra chính xác"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>Improving model transparency helps detect and counter adversarial manipulation by making the model&#39;s reasoning inspectable.</p></div><div class=\"ml-vi\"><p>Cải thiện tính minh bạch của mô hình giúp phát hiện và chống lại sự thao túng đối kháng bằng cách làm cho lý luận của mô hình có thể kiểm tra được.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE11</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE11</b></p></div><div class=\"ml-en\"><p>Which of these steps follows the most logical order for a low-to-high sorting algorithm?</p></div><div class=\"ml-vi\"><p>Bước nào sau đây tuân theo thứ tự logic nhất cho một thuật toán sắp xếp từ thấp đến cao?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE11-v3/q4.png",
          "options": [
            {
              "text": "1. Scan to find the smallest number 2. Set to 0 in the index in the output array 3. Remove that number from the input array 4. Repeat steps 1-3, but add 1 to the index number for each loop|||1. Quét tìm số nhỏ nhất 2. Đặt vào chỉ số 0 của mảng đầu ra 3. Loại số đó khỏi mảng đầu vào 4. Lặp lại bước 1-3, nhưng thêm 1 vào chỉ số mỗi vòng lặp"
            },
            {
              "text": "1. Scan to find the smallest number 2. Set to 0 in the index in the output array 3. Remove that number from the input array|||1. Quét tìm số nhỏ nhất 2. Đặt vào chỉ số 0 của mảng đầu ra 3. Loại số đó khỏi mảng đầu vào"
            },
            {
              "text": "1. Scan to find the smallest number 2. Set the length of the array in the index in the output array 3. Remove that number from the input 4. Repeat steps 1-3, but add 1 to the index number for each loop|||1. Quét tìm số nhỏ nhất 2. Đặt độ dài mảng vào chỉ số của mảng đầu ra 3. Loại số đó khỏi đầu vào 4. Lặp lại bước 1-3, nhưng thêm 1 vào chỉ số mỗi vòng lặp"
            },
            {
              "text": "1. Scan to find the largest number 2. Set to 0 in the index in the output array|||1. Quét tìm số lớn nhất 2. Đặt vào chỉ số 0 của mảng đầu ra"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>This is the correct, complete selection-sort logic: find smallest, place it, remove it, and repeat with an incrementing index for each subsequent position.</p></div><div class=\"ml-vi\"><p>Đây là logic sắp xếp chọn (selection sort) đúng và đầy đủ: tìm số nhỏ nhất, đặt vào vị trí, loại bỏ nó, và lặp lại với chỉ số tăng dần cho mỗi vị trí tiếp theo.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE11</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE11</b></p></div><div class=\"ml-en\"><p>What is a likely outcome for a weather app using a learning algorithm to figure out where to put their future weather stations?</p></div><div class=\"ml-vi\"><p>Kết quả có khả năng xảy ra là gì đối với một ứng dụng thời tiết dùng thuật toán học máy để xác định nơi đặt các trạm thời tiết tương lai?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE11-v3/q12.png",
          "options": [
            {
              "text": "Collecting location data every time the app is opened, potentially learning where a user lives, works, etc.|||Thu thập dữ liệu vị trí mỗi khi ứng dụng được mở, có khả năng học được nơi người dùng sống, làm việc, v.v."
            },
            {
              "text": "Accessing weather forecasts from local broadcasts|||Truy cập dự báo thời tiết từ đài phát thanh địa phương"
            },
            {
              "text": "Collecting weather data every time the app is opened, knowing the temperature where the app is being used|||Thu thập dữ liệu thời tiết mỗi khi ứng dụng được mở, biết nhiệt độ nơi ứng dụng đang được sử dụng"
            },
            {
              "text": "Storing data in an AWS instance with all weather stations in the country|||Lưu trữ dữ liệu trong một instance AWS với tất cả trạm thời tiết trong nước"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>This describes an unintended privacy consequence: the learning algorithm&#39;s location data collection can inadvertently profile where users live and work, beyond its original weather-station-placement purpose.</p></div><div class=\"ml-vi\"><p>Đây mô tả một hậu quả ngoài ý muốn về quyền riêng tư: việc thu thập dữ liệu vị trí của thuật toán học máy có thể vô tình lập hồ sơ nơi người dùng sống và làm việc, vượt ra ngoài mục đích ban đầu là xác định vị trí trạm thời tiết.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE11</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE11</b></p></div><div class=\"ml-en\"><p>Which of the following are advantages to adopting standards frameworks like ISO 27000? (Select two.)</p></div><div class=\"ml-vi\"><p>Điều nào sau đây là lợi thế của việc áp dụng các khung tiêu chuẩn như ISO 27000? (Chọn hai.)</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE11-v3/q15.png",
          "options": [
            {
              "text": "Formal certification processes that provide competitive advantage|||Quy trình chứng nhận chính thức mang lại lợi thế cạnh tranh"
            },
            {
              "text": "Technology-specific focus and precise implementation instructions|||Trọng tâm dành riêng cho công nghệ và hướng dẫn triển khai chính xác"
            },
            {
              "text": "Regulatory weight and legal enforcement|||Trọng lượng quy định và thực thi pháp lý"
            },
            {
              "text": "International support, recognition, and involvement|||Sự hỗ trợ, công nhận và tham gia quốc tế"
            }
          ],
          "correctIndexes": [
            0,
            3
          ],
          "explanation": "<div class=\"ml-en\"><p>ISO standards are voluntary, general (not technology-specific), and not legally enforced — their real advantages are formal certification for competitive advantage and broad international recognition.</p></div><div class=\"ml-vi\"><p>Tiêu chuẩn ISO mang tính tự nguyện, chung chung (không dành riêng cho công nghệ), và không được thực thi pháp lý — lợi thế thực sự của chúng là quy trình chứng nhận chính thức mang lại lợi thế cạnh tranh và sự công nhận quốc tế rộng rãi.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE11</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE11</b></p></div><div class=\"ml-en\"><p>Why do smart toys raise additional ethical concerns over those that are raised in the course of other products and services that use AI?</p></div><div class=\"ml-vi\"><p>Tại sao đồ chơi thông minh lại đặt ra thêm những lo ngại đạo đức so với những lo ngại được đặt ra trong quá trình sử dụng các sản phẩm và dịch vụ khác dùng AI?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE11-v3/q28.png",
          "options": [
            {
              "text": "They are used in the privacy of homes rather than public settings, like other products or services.|||Chúng được sử dụng trong sự riêng tư của gia đình thay vì trong bối cảnh công cộng, như các sản phẩm hoặc dịch vụ khác."
            },
            {
              "text": "It is difficult to obtain informed consent for the use of the smart toy.|||Khó có được sự đồng ý có hiểu biết (informed consent) cho việc sử dụng đồ chơi thông minh."
            },
            {
              "text": "Children are more susceptible to manipulation and therefore need extra protective measures.|||Trẻ em dễ bị thao túng hơn nên cần thêm các biện pháp bảo vệ."
            },
            {
              "text": "The smart toys store personal data on the device, which can be stolen.|||Đồ chơi thông minh lưu trữ dữ liệu cá nhân trên thiết bị, có thể bị đánh cắp."
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>The most distinctive ethical issue for smart toys specifically is that children legally and practically cannot give informed consent for their use.</p></div><div class=\"ml-vi\"><p>Vấn đề đạo đức đặc trưng nhất riêng cho đồ chơi thông minh là trẻ em về mặt pháp lý và thực tế không thể đưa ra sự đồng ý có hiểu biết cho việc sử dụng chúng.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE11</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE11</b></p></div><div class=\"ml-en\"><p>An algorithm that takes an input, tries 10 different sorting techniques, and uses the best fit on the next 100 inputs is best described as a</p></div><div class=\"ml-vi\"><p>Một thuật toán nhận một đầu vào, thử 10 kỹ thuật sắp xếp khác nhau, và dùng kỹ thuật phù hợp nhất cho 100 đầu vào tiếp theo được mô tả tốt nhất là một</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE11-v3/q38.png",
          "options": [
            {
              "text": "learning algorithm|||thuật toán học máy (learning algorithm)"
            },
            {
              "text": "explicit algorithm|||thuật toán tường minh"
            },
            {
              "text": "implicit algorithm|||thuật toán ngầm định"
            },
            {
              "text": "data algorithm|||thuật toán dữ liệu"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>An algorithm that adapts its method based on observed performance and applies that learning to future inputs is a learning algorithm.</p></div><div class=\"ml-vi\"><p>Một thuật toán điều chỉnh phương pháp của mình dựa trên hiệu suất quan sát được và áp dụng việc học đó cho các đầu vào tương lai là một thuật toán học máy.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE11</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE11</b></p></div><div class=\"ml-en\"><p>Which type of kurtosis is most likely to indicate the strong presence of outliers?</p></div><div class=\"ml-vi\"><p>Loại độ nhọn (kurtosis) nào có khả năng cao nhất cho thấy sự hiện diện mạnh mẽ của các giá trị ngoại lai?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE11-v3/q41.png",
          "options": [
            {
              "text": "Mesokurtic|||Mesokurtic"
            },
            {
              "text": "Repokurtic|||Repokurtic"
            },
            {
              "text": "Leptokurtic|||Leptokurtic"
            },
            {
              "text": "Platykurtic|||Platykurtic"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>Leptokurtic distributions have heavy tails and high kurtosis, indicating a strong presence of outliers.</p></div><div class=\"ml-vi\"><p>Phân phối Leptokurtic có đuôi dày và độ nhọn cao, cho thấy sự hiện diện mạnh mẽ của các giá trị ngoại lai.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE11</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE11</b></p></div><div class=\"ml-en\"><p>A benefit of glass-box models is that if an attribute is skewing the fairness of a decision, a human agent may choose to</p></div><div class=\"ml-vi\"><p>Một lợi ích của mô hình hộp kính (glass-box) là nếu một thuộc tính đang làm lệch tính công bằng của một quyết định, một tác nhân con người có thể chọn</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE11-v3/q45.png",
          "options": [
            {
              "text": "alert the team|||cảnh báo đội ngũ"
            },
            {
              "text": "trust it|||tin tưởng nó"
            },
            {
              "text": "re-run the algorithm without it|||chạy lại thuật toán mà không có nó"
            },
            {
              "text": "ignore it|||bỏ qua nó"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>Glass-box transparency lets a human directly identify a problematic attribute and re-run the model without it — a direct corrective action unavailable with opaque models.</p></div><div class=\"ml-vi\"><p>Tính minh bạch của mô hình hộp kính cho phép con người trực tiếp xác định thuộc tính gây vấn đề và chạy lại mô hình mà không có nó — một hành động khắc phục trực tiếp không có được với mô hình mờ đục.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE11</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE11</b></p></div><div class=\"ml-en\"><p>In a classification model that determines whether or not a customer qualifies for a coupon, a significantly lower percentage of males qualified than females. Which of the following types of discrimination does this outcome potentially represent?</p></div><div class=\"ml-vi\"><p>Trong một mô hình phân loại xác định liệu khách hàng có đủ điều kiện nhận phiếu giảm giá hay không, tỷ lệ phần trăm nam giới đủ điều kiện thấp hơn đáng kể so với nữ giới. Loại phân biệt đối xử nào sau đây có khả năng đại diện cho kết quả này?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE11-v3/q47.png",
          "options": [
            {
              "text": "Disparate treatment|||Đối xử khác biệt (Disparate treatment)"
            },
            {
              "text": "Disparate impact|||Tác động khác biệt (Disparate impact)"
            },
            {
              "text": "Disparate non-impact|||Không tác động khác biệt"
            },
            {
              "text": "Disparate mistreatment|||Ngược đãi khác biệt"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>An outcome that differs across a protected class without evidence of explicit discriminatory intent represents disparate impact.</p></div><div class=\"ml-vi\"><p>Một kết quả khác biệt giữa các nhóm được bảo vệ mà không có bằng chứng về ý định phân biệt đối xử rõ ràng thể hiện tác động khác biệt (disparate impact).</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE12</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE12</b></p></div><div class=\"ml-en\"><p>What is a key safety consideration for AI systems?</p></div><div class=\"ml-vi\"><p>Đâu là yếu tố an toàn then chốt cho hệ thống AI?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE12/q6.png",
          "options": [
            {
              "text": "Maximum automation|||Tự động hoá tối đa"
            },
            {
              "text": "Fail-safe mechanisms and human oversight|||Cơ chế an toàn khi lỗi (fail-safe) và sự giám sát của con người"
            },
            {
              "text": "Fastest response times|||Thời gian phản hồi nhanh nhất"
            },
            {
              "text": "Lowest operational costs|||Chi phí vận hành thấp nhất"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>Safe AI fails gracefully and keeps a human in/over the loop to catch and correct harmful outputs. Speed, cost and automation are performance goals, not safety.</p></div><div class=\"ml-vi\"><p>AI an toàn phải hỏng một cách an toàn và có con người giám sát để phát hiện, sửa kết quả gây hại. Tốc độ, chi phí, tự động hoá là mục tiêu hiệu năng, không phải an toàn.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE12</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE12</b></p></div><div class=\"ml-en\"><p>What is the first step in ethical risk analysis?</p></div><div class=\"ml-vi\"><p>Bước đầu tiên của phân tích rủi ro đạo đức là gì?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE12/q12.png",
          "options": [
            {
              "text": "Implementing solutions immediately|||Triển khai giải pháp ngay"
            },
            {
              "text": "Identifying potential ethical risks|||Nhận diện các rủi ro đạo đức tiềm ẩn"
            },
            {
              "text": "Consulting legal counsel|||Hỏi ý kiến luật sư"
            },
            {
              "text": "Measuring financial impact|||Đo tác động tài chính"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>Every risk process starts with identification — you cannot analyse, prioritise or mitigate risks you have not identified.</p></div><div class=\"ml-vi\"><p>Mọi quy trình rủi ro đều bắt đầu từ nhận diện — chưa nhận diện thì không phân tích, ưu tiên hay giảm thiểu được.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE12</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE12</b></p></div><div class=\"ml-en\"><p>What does the term &quot;explainability&quot; refer to in ethical AI?</p></div><div class=\"ml-vi\"><p>Thuật ngữ &quot;explainability&quot; (tính giải thích được) trong AI có đạo đức nghĩa là gì?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE12/q16.png",
          "options": [
            {
              "text": "How companies report their earnings|||Cách công ty báo cáo lợi nhuận"
            },
            {
              "text": "How users understand and interpret AI decisions|||Cách người dùng hiểu và diễn giải quyết định của AI"
            },
            {
              "text": "The programming language used|||Ngôn ngữ lập trình được dùng"
            },
            {
              "text": "The data storage method|||Phương thức lưu trữ dữ liệu"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>Explainability = the ability of people to understand why/how an AI system reached a decision.</p></div><div class=\"ml-vi\"><p>Explainability = khả năng con người hiểu được vì sao/bằng cách nào hệ thống AI đưa ra quyết định.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE12</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE12</b></p></div><div class=\"ml-en\"><p>Which of the following communication tactics help uphold transparency and explainability from the customer perspective? (Select two.)</p></div><div class=\"ml-vi\"><p>Chiến thuật giao tiếp nào giúp duy trì minh bạch và tính giải thích được từ góc nhìn khách hàng? (Chọn hai.)</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE12/q18.png",
          "options": [
            {
              "text": "Providing prompt responses to customer questions about the decisions made by data-driven systems.|||Trả lời nhanh câu hỏi của khách về quyết định của hệ thống dựa trên dữ liệu."
            },
            {
              "text": "Providing information about data-driven systems in simple, easy-to-understand terms.|||Cung cấp thông tin về hệ thống bằng ngôn từ đơn giản, dễ hiểu."
            },
            {
              "text": "Providing in-depth white papers on the algorithms that underlie data-driven systems.|||Cung cấp tài liệu kỹ thuật chuyên sâu về thuật toán."
            },
            {
              "text": "Providing guidelines for how customers can keep their private data secure when using data-driven systems.|||Hướng dẫn khách tự bảo vệ dữ liệu riêng tư."
            }
          ],
          "correctIndexes": [
            0,
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>For customers, transparency means plain-language explanations and prompt answers about decisions that affect them. In-depth white papers are not understandable to most customers; data-security tips concern privacy, not explainability.</p></div><div class=\"ml-vi\"><p>Với khách hàng, minh bạch nghĩa là giải thích bằng lời dễ hiểu và trả lời kịp thời về quyết định ảnh hưởng tới họ. Tài liệu kỹ thuật sâu thì đa số khách không hiểu; mẹo bảo mật dữ liệu là chuyện quyền riêng tư, không phải tính giải thích.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE12</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE12</b></p></div><div class=\"ml-en\"><p>Which approach promotes inclusive communication?</p></div><div class=\"ml-vi\"><p>Cách nào thúc đẩy giao tiếp hoà nhập (inclusive)?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE12/q22.png",
          "options": [
            {
              "text": "Using a single communication channel|||Dùng một kênh giao tiếp duy nhất"
            },
            {
              "text": "Considering diverse cultural and accessibility needs|||Cân nhắc nhu cầu đa dạng về văn hoá và khả năng tiếp cận"
            },
            {
              "text": "Focusing only on majority perspectives|||Chỉ tập trung góc nhìn số đông"
            },
            {
              "text": "Standardizing all messages|||Chuẩn hoá mọi thông điệp"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>Inclusive communication adapts to different cultures, languages and accessibility needs so nobody is left out.</p></div><div class=\"ml-vi\"><p>Giao tiếp hoà nhập điều chỉnh theo văn hoá, ngôn ngữ, nhu cầu tiếp cận khác nhau để không ai bị bỏ lại.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE12</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE12</b></p></div><div class=\"ml-en\"><p>Which skill is most valuable for ethics professionals in technology?</p></div><div class=\"ml-vi\"><p>Kỹ năng nào giá trị nhất với người làm đạo đức trong công nghệ?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE12/q23.png",
          "options": [
            {
              "text": "Pure technical expertise|||Chỉ chuyên môn kỹ thuật thuần tuý"
            },
            {
              "text": "Ability to translate between technical and ethical domains|||Khả năng &#39;phiên dịch&#39; giữa lĩnh vực kỹ thuật và đạo đức"
            },
            {
              "text": "Legal knowledge only|||Chỉ kiến thức pháp lý"
            },
            {
              "text": "Financial analysis skills|||Kỹ năng phân tích tài chính"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>Tech ethics work bridges engineers and stakeholders: explaining technical risks in ethical terms and turning ethical principles into technical requirements.</p></div><div class=\"ml-vi\"><p>Công việc đạo đức công nghệ là cầu nối giữa kỹ sư và các bên: diễn giải rủi ro kỹ thuật theo góc đạo đức và biến nguyên tắc đạo đức thành yêu cầu kỹ thuật.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE12</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE12</b></p></div><div class=\"ml-en\"><p>Which algorithm is typically used for finding patterns in large datasets without pre-assigned labels?</p></div><div class=\"ml-vi\"><p>Thuật toán nào thường dùng để tìm mẫu trong tập dữ liệu lớn không có nhãn sẵn?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE12/q25.png",
          "options": [
            {
              "text": "K-means clustering|||K-means clustering"
            },
            {
              "text": "Linear Regression|||Linear Regression"
            },
            {
              "text": "Support Vector Machine|||Support Vector Machine"
            },
            {
              "text": "Decision Tree|||Decision Tree"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>No labels = unsupervised learning; k-means clustering groups similar points. Regression, SVM and decision trees are supervised (need labels).</p></div><div class=\"ml-vi\"><p>Không có nhãn = học không giám sát; k-means gom cụm các điểm giống nhau. Hồi quy, SVM, cây quyết định là học có giám sát (cần nhãn).</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE12</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE12</b></p></div><div class=\"ml-en\"><p>Unknown Unknowns refer to</p></div><div class=\"ml-vi\"><p>&quot;Unknown Unknowns&quot; (những điều không biết mà ta không biết) chỉ</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE12/q32.png",
          "options": [
            {
              "text": "being unsure about the morals of the research team|||không chắc về đạo đức của nhóm nghiên cứu"
            },
            {
              "text": "lack of explainability and what a model is actually looking at to make it&#39;s prediction|||thiếu khả năng giải thích và không biết mô hình thực sự nhìn vào đâu để dự đoán"
            },
            {
              "text": "facing unknown empirical data with an incomplete dataset|||gặp dữ liệu thực nghiệm chưa biết với tập dữ liệu chưa đầy đủ"
            },
            {
              "text": "an uncertainty of how the data is gathered|||không chắc dữ liệu được thu thập ra sao"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>In the course&#39;s black-box discussion, &#39;unknown unknowns&#39; are what we don&#39;t even know we don&#39;t know about a model — e.g. a wolf/husky classifier that secretly looks at snow in the background. That is the lack-of-explainability option. ⚠ New question with no key in older papers; C (incomplete data) is a tempting distractor — B is our best reading of the course material.</p></div><div class=\"ml-vi\"><p>Trong phần hộp đen của môn, &#39;unknown unknowns&#39; là những điều về mô hình mà ta còn không biết là mình không biết — ví dụ mô hình phân biệt sói/husky thực ra nhìn vào tuyết ở nền ảnh. Đó là phương án thiếu khả năng giải thích. ⚠ Câu mới, đề cũ chưa có đáp án; C (dữ liệu thiếu) là phương án gây nhiễu dễ nhầm — B là cách hiểu hợp lý nhất theo giáo trình.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE12</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE12</b></p></div><div class=\"ml-en\"><p>Which emerging technology area requires the most immediate ethical attention?</p></div><div class=\"ml-vi\"><p>Lĩnh vực công nghệ mới nổi nào cần được quan tâm về đạo đức cấp bách nhất?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE12/q33.png",
          "options": [
            {
              "text": "All emerging technologies require ethical consideration|||Mọi công nghệ mới nổi đều cần cân nhắc đạo đức"
            },
            {
              "text": "Only artificial intelligence|||Chỉ trí tuệ nhân tạo"
            },
            {
              "text": "Only biotechnology|||Chỉ công nghệ sinh học"
            },
            {
              "text": "Only robotics|||Chỉ robot"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>The &#39;only X&#39; options are absolute and wrong — every emerging technology carries ethical risks that must be considered.</p></div><div class=\"ml-vi\"><p>Các phương án &#39;chỉ X&#39; mang tính tuyệt đối nên sai — công nghệ mới nào cũng có rủi ro đạo đức cần cân nhắc.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE12</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE12</b></p></div><div class=\"ml-en\"><p>When building a predictive model, what is the goal of the training phase?</p></div><div class=\"ml-vi\"><p>Khi xây mô hình dự đoán, mục tiêu của giai đoạn huấn luyện là gì?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE12/q36.png",
          "options": [
            {
              "text": "To specify the type of algorithm the model should use and make sure the data is cleaned/formatted|||Chọn loại thuật toán và bảo đảm dữ liệu đã làm sạch/định dạng"
            },
            {
              "text": "To adjust the model based on a subset of data, optimizing for a lower error rate|||Điều chỉnh mô hình dựa trên một tập con dữ liệu, tối ưu để giảm tỉ lệ lỗi"
            },
            {
              "text": "To use the model in real-world scenarios, monitoring performance|||Dùng mô hình trong thực tế, theo dõi hiệu năng"
            },
            {
              "text": "To adjust training methods from backpropagation to supervised learning to see how that affects outputs|||Đổi phương pháp huấn luyện từ lan truyền ngược sang học có giám sát để xem đầu ra thay đổi"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>Training fits the model&#39;s parameters on the training subset to minimise error. A is preparation, C is deployment/monitoring, D mixes unrelated concepts.</p></div><div class=\"ml-vi\"><p>Huấn luyện là khớp tham số mô hình trên tập huấn luyện để giảm lỗi. A là chuẩn bị, C là triển khai/giám sát, D trộn các khái niệm không liên quan.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE12</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE12</b></p></div><div class=\"ml-en\"><p>What are the benefits of using visual contracts in contract understanding and implementation?</p></div><div class=\"ml-vi\"><p>Lợi ích của hợp đồng trực quan (visual contract) trong việc hiểu và thực hiện hợp đồng là gì?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE12/q38.png",
          "options": [
            {
              "text": "Visual contracts enhance clarity and ensure mutual understanding by using diagrams and visual aids|||Hợp đồng trực quan tăng sự rõ ràng, bảo đảm hai bên hiểu như nhau nhờ sơ đồ và hình ảnh"
            },
            {
              "text": "Visual contracts decrease legal enforceability but simplify the drafting process|||Giảm hiệu lực pháp lý nhưng dễ soạn"
            },
            {
              "text": "Visual contracts eliminate the need for written agreements|||Bỏ hẳn nhu cầu thoả thuận bằng văn bản"
            },
            {
              "text": "Visual contracts increase complexity, making them suitable only for advanced negotiations|||Tăng độ phức tạp, chỉ hợp cho đàm phán nâng cao"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>Visual contracts add diagrams/timelines to make terms clear and shared; they complement, not replace, the legal text.</p></div><div class=\"ml-vi\"><p>Hợp đồng trực quan thêm sơ đồ/dòng thời gian để điều khoản rõ ràng, hai bên hiểu chung; chúng bổ sung chứ không thay thế văn bản pháp lý.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE12</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE12</b></p></div><div class=\"ml-en\"><p>What is a defining feature of utilitarianism in ethics?</p></div><div class=\"ml-vi\"><p>Đặc điểm định nghĩa của chủ nghĩa vị lợi (utilitarianism) là gì?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE12/q42.png",
          "options": [
            {
              "text": "Focus on cultural values only|||Chỉ tập trung vào giá trị văn hoá"
            },
            {
              "text": "Maximizing overall happiness|||Maximizing overall happiness"
            },
            {
              "text": "Punishing immoral actions|||Punishing immoral actions"
            },
            {
              "text": "Avoiding all risks|||Avoiding all risks"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>Utilitarianism judges actions by their consequences: the right act produces the greatest happiness/good for the greatest number.</p></div><div class=\"ml-vi\"><p>Vị lợi đánh giá hành động theo hệ quả: hành động đúng là hành động tạo ra nhiều hạnh phúc/lợi ích nhất cho nhiều người nhất.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE12</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE12</b></p></div><div class=\"ml-en\"><p>Which framework emphasizes inclusive and responsible development of AI?</p></div><div class=\"ml-vi\"><p>Khung nào nhấn mạnh việc phát triển AI có trách nhiệm và hoà nhập?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE12/q45.png",
          "options": [
            {
              "text": "Montreal Declaration|||Montreal Declaration"
            },
            {
              "text": "GDPR|||GDPR"
            },
            {
              "text": "ISO 9001|||ISO 9001"
            },
            {
              "text": "HIPAA|||HIPAA"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>The Montréal Declaration for a Responsible Development of AI (2018) sets principles including well-being, autonomy, equity, diversity inclusion and responsibility. GDPR = EU data protection, ISO 9001 = quality management, HIPAA = US health data.</p></div><div class=\"ml-vi\"><p>Tuyên bố Montréal về phát triển AI có trách nhiệm (2018) đưa ra các nguyên tắc như phúc lợi, tự chủ, công bằng, hoà nhập đa dạng, trách nhiệm. GDPR = bảo vệ dữ liệu EU, ISO 9001 = quản lý chất lượng, HIPAA = dữ liệu y tế Mỹ.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE12</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE12</b></p></div><div class=\"ml-en\"><p>What is the impact of biased algorithms on decision-making?</p></div><div class=\"ml-vi\"><p>Thuật toán thiên lệch tác động thế nào tới việc ra quyết định?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE12/q46.png",
          "options": [
            {
              "text": "They can lead to unfair and discriminatory outcomes|||Có thể dẫn tới kết quả bất công, phân biệt đối xử"
            },
            {
              "text": "They enhance the precision and accuracy of decisions|||Tăng độ chính xác của quyết định"
            },
            {
              "text": "They ensure all stakeholders are considered equally|||Bảo đảm mọi bên được xét như nhau"
            },
            {
              "text": "They guarantee privacy and security in all data processes|||Bảo đảm quyền riêng tư và an ninh"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>Bias systematically disadvantages some groups, producing unfair, discriminatory decisions.</p></div><div class=\"ml-vi\"><p>Thiên lệch làm một số nhóm bị thiệt một cách có hệ thống, dẫn tới quyết định bất công, phân biệt đối xử.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE12</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE12</b></p></div><div class=\"ml-en\"><p>What is the purpose of ethics-by-design in technology?</p></div><div class=\"ml-vi\"><p>Mục đích của &#39;ethics-by-design&#39; (đạo đức ngay từ thiết kế) là gì?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE12/q49.png",
          "options": [
            {
              "text": "To promote marketing goals|||Để thúc đẩy mục tiêu tiếp thị"
            },
            {
              "text": "To embed ethical principles from the start|||Để đưa nguyên tắc đạo đức vào ngay từ đầu"
            },
            {
              "text": "To allow faster deployment|||Để triển khai được nhanh hơn"
            },
            {
              "text": "To bypass legal requirements|||Để né các yêu cầu pháp lý"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>Ethics-by-design (like privacy-by-design) builds ethical principles into a system from the beginning instead of patching them in later.</p></div><div class=\"ml-vi\"><p>Ethics-by-design (giống privacy-by-design) đưa nguyên tắc đạo đức vào hệ thống ngay từ đầu thay vì vá về sau.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE12</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE12</b></p></div><div class=\"ml-en\"><p>What is a key step in monitoring ethical organizational policies?</p></div><div class=\"ml-vi\"><p>Đâu là bước then chốt trong giám sát các chính sách đạo đức của tổ chức?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE12/q54.png",
          "options": [
            {
              "text": "Establishing a policy committee|||Lập uỷ ban chính sách"
            },
            {
              "text": "Regular compliance checks|||Kiểm tra tuân thủ định kỳ"
            },
            {
              "text": "Creating a rewards system|||Xây hệ thống khen thưởng"
            },
            {
              "text": "Hosting annual policy workshops|||Tổ chức hội thảo chính sách hằng năm"
            }
          ],
          "correctIndexes": [
            1
          ],
          "explanation": "<div class=\"ml-en\"><p>Monitoring means checking, regularly, whether the policies are actually followed — compliance checks/audits.</p></div><div class=\"ml-vi\"><p>Giám sát nghĩa là kiểm tra thường xuyên xem chính sách có được tuân thủ thật không — kiểm tra/kiểm toán tuân thủ.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE12</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE12</b></p></div><div class=\"ml-en\"><p>What is the significance of an ethics board in a data-driven organization?</p></div><div class=\"ml-vi\"><p>Vai trò của hội đồng đạo đức (ethics board) trong tổ chức dựa trên dữ liệu là gì?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE12/q58.png",
          "options": [
            {
              "text": "To oversee ethical guidelines and ensure accountability|||Giám sát các hướng dẫn đạo đức và bảo đảm trách nhiệm giải trình"
            },
            {
              "text": "To maximize data usage for profit|||Tối đa hoá dùng dữ liệu để kiếm lời"
            },
            {
              "text": "To eliminate personal biases in decision-making|||Loại bỏ hoàn toàn thiên kiến cá nhân"
            },
            {
              "text": "To streamline organizational processes|||Tinh gọn quy trình tổ chức"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>An ethics board oversees ethical guidelines and holds the organisation accountable. It cannot &#39;eliminate&#39; all bias, and profit/efficiency are not its purpose.</p></div><div class=\"ml-vi\"><p>Hội đồng đạo đức giám sát hướng dẫn đạo đức và buộc tổ chức chịu trách nhiệm. Nó không thể &#39;loại bỏ&#39; mọi thiên kiến, còn lợi nhuận/hiệu quả không phải mục đích của nó.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE12</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE12</b></p></div><div class=\"ml-en\"><p>Which strategy is key to building and maintaining an ethical organizational culture?</p></div><div class=\"ml-vi\"><p>Chiến lược nào là then chốt để xây và duy trì văn hoá tổ chức có đạo đức?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE12/q59.png",
          "options": [
            {
              "text": "Implementing ethics training and effective sessions|||Triển khai đào tạo đạo đức và các buổi sinh hoạt hiệu quả"
            },
            {
              "text": "Focusing solely on financial performance|||Chỉ tập trung kết quả tài chính"
            },
            {
              "text": "Ignoring regional and diversity differences|||Bỏ qua khác biệt vùng miền, đa dạng"
            },
            {
              "text": "Minimizing leadership roles|||Giảm vai trò lãnh đạo"
            }
          ],
          "correctIndexes": [
            0
          ],
          "explanation": "<div class=\"ml-en\"><p>Ongoing ethics training keeps values understood and practised; the other options undermine an ethical culture.</p></div><div class=\"ml-vi\"><p>Đào tạo đạo đức thường xuyên giúp các giá trị được hiểu và thực hành; các phương án còn lại làm suy yếu văn hoá đạo đức.</p></div>"
        },
        {
          "kind": "MCQ",
          "points": 0.081,
          "prompt": "<div class=\"ml-vi\"><p>📄 <b>Chỉ có ở đề FE12</b></p></div><div class=\"ml-en\"><p>📄 <b>Only in paper FE12</b></p></div><div class=\"ml-en\"><p>How can leaders encourage ethical decision-making in teams?</p></div><div class=\"ml-vi\"><p>Lãnh đạo có thể khuyến khích nhóm ra quyết định có đạo đức bằng cách nào?</p></div>",
          "imageUrl": "https://media.cuongthai.com/images/exam-questions/ITE302c/FE12/q60.png",
          "options": [
            {
              "text": "Withhold information|||Giữ kín thông tin"
            },
            {
              "text": "Reward blind obedience|||Thưởng cho sự phục tùng mù quáng"
            },
            {
              "text": "Provide clear ethical guidance and discussion forums|||Đưa ra hướng dẫn đạo đức rõ ràng và diễn đàn thảo luận"
            },
            {
              "text": "Focus only on financial KPIs|||Chỉ tập trung vào KPI tài chính"
            }
          ],
          "correctIndexes": [
            2
          ],
          "explanation": "<div class=\"ml-en\"><p>Clear guidance plus safe forums to discuss dilemmas let teams reason about ethics; secrecy, blind obedience and money-only KPIs do the opposite.</p></div><div class=\"ml-vi\"><p>Hướng dẫn rõ ràng cùng diễn đàn an toàn để bàn tình huống khó giúp nhóm suy xét đạo đức; giữ kín thông tin, phục tùng mù quáng, chỉ KPI tiền thì ngược lại.</p></div>"
        }
      ]
    }
  ]
};
