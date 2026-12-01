/**
 * Tiếng Anh Nền tảng A0 — Ngày 24. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_24: Lesson[] = [
  {
    "id": "a0d24-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: Ngữ điệu xuống ↘ ở cuối câu trả lời",
    "goal": "Nói câu trả lời phỏng vấn với ngữ điệu xuống tự tin, bỏ từ đệm tiếng Việt và dùng được 14 từ vựng phỏng vấn cốt lõi.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Hôm nay bạn học gì?",
        "items": [
          "Biết cách hạ giọng (ngữ điệu xuống ↘) ở cuối câu trả lời để nghe chắc chắn và tự tin.",
          "Thay thói quen nói \"ờ, à\" bằng 3 cụm đệm tiếng Anh ngắn gọn khi cần vài giây suy nghĩ.",
          "Học và ôn 14 từ vựng cốt lõi cho các câu hỏi phỏng vấn thực tập IT.",
          "Luyện đọc 8 câu trả lời phỏng vấn ngắn với đúng trọng âm và ngữ điệu xuống ↘."
        ]
      },
      {
        "t": "h",
        "text": "1. Ngữ điệu xuống ↘ = Tự tin khi trả lời"
      },
      {
        "t": "p",
        "text": "==Ngữ điệu== (intonation) là độ cao thấp của giọng nói ở cuối câu. Khi **trả lời phỏng vấn** (câu khẳng định), bạn ==bắt buộc hạ giọng xuống ↘ ở từ cuối cùng== để nhà tuyển dụng cảm nhận sự chắc chắn, dứt khoát. Nếu bạn **lên giọng ↗** ở cuối câu trả lời (thói quen rất dễ mắc khi hồi hộp), câu nói nghe như một câu hỏi — khiến người nghe nghĩ bạn đang không chắc về chính mình."
      },
      {
        "t": "table",
        "head": [
          "Câu trả lời",
          "Cách đọc cuối câu",
          "Cảm giác người nghe"
        ],
        "rows": [
          [
            "I am very motivated. ↘",
            "Hạ giọng ở cuối (-ted ↘)",
            "**Tự tin, chắc chắn** — đúng phong thái ứng viên"
          ],
          [
            "~~I am very motivated? ↗~~",
            "Vút giọng lên ở cuối (-ted ↗)",
            "Nghe như đang hỏi: \"Em có động lực không nhỉ?\""
          ],
          [
            "My strength is coding. ↘",
            "Hạ giọng ở cuối (-ing ↘)",
            "**Rõ ràng, dứt khoát**"
          ],
          [
            "~~My strength is coding? ↗~~",
            "Lên giọng ở cuối (-ing ↗)",
            "Nghe rụt rè, thiếu tự tin"
          ]
        ]
      },
      {
        "t": "h",
        "text": "2. Bỏ \"ờ, à\" — dùng từ đệm tiếng Anh khi cần nghĩ"
      },
      {
        "t": "p",
        "text": "Khi gặp câu hỏi bất ngờ ở buổi phỏng vấn thực tập, đừng im lặng quá lâu và đừng chêm từ đệm tiếng Việt như ~~\"ờ…\"~~, ~~\"à…\"~~. Hãy dùng ==từ đệm tiếng Anh== (filler — cụm ngắn giúp bạn có 2–3 giây suy nghĩ mà vẫn nghe rất tự nhiên):"
      },
      {
        "t": "table",
        "head": [
          "Cụm tiếng Anh",
          "Phiên âm",
          "Nghĩa & cách dùng"
        ],
        "rows": [
          [
            "**Well, …**",
            "/wel/",
            "\"À thì…\" — mở đầu nhẹ nhàng trước khi vào ý chính."
          ],
          [
            "**Let me think…**",
            "/let miː θɪŋk/",
            "\"Để em suy nghĩ một chút…\" — xin 2 giây sắp xếp ý."
          ],
          [
            "**That's a good question.**",
            "/ðæts ə ɡʊd ˈkwestʃən/",
            "\"Đó là một câu hỏi hay.\" — lịch sự, tự tin khi gặp câu hỏi khó."
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi sai người Việt hay gặp khi phỏng vấn",
        "items": [
          "Chêm từ đệm tiếng Việt ~~\"Ờ… à… my strength is coding in Java\"~~ → Nghe rất lúng túng. Hãy sửa thành: **\"Well, my strength is coding in Java. ↘\"** hoặc **\"Let me think… My strength is coding in Java. ↘\"**.",
          "Chú ý trọng âm từ **contribute**: không đọc ngang bằng ~~con-tri-biu~~ → Nên đọc ==/kənˈtrɪbjuːt/== (nhấn âm tiết thứ 2: kơn-TRÍP-biu-t; Anh-Anh cũng chấp nhận /ˈkɒntrɪbjuːt/ nhưng /kənˈtrɪbjuːt/ phổ biến hơn).",
          "Đọc sai từ **culture** thành ~~cun-tơ~~ → Đúng là ==/ˈkʌltʃə/== (âm /ʌ/ ngắn + âm /tʃ/ bật rõ).",
          "Đọc **hire** (tuyển dụng) thành ~~hai-rơ~~ → Tiếng Anh-Anh đọc gọn là ==/ˈhaɪə/== (không cong lưỡi âm r cuối)."
        ]
      },
      {
        "t": "h",
        "text": "3. Từ vựng phỏng vấn (14 từ)"
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "strength",
            "pos": "n",
            "ipa": "/streŋθ/",
            "vi": "điểm mạnh (ôn)",
            "ex": "My strength is coding in Java.",
            "exVi": "Điểm mạnh của em là lập trình Java.",
            "more": "Số nhiều: strengths /streŋθs/ (những điểm mạnh). Nhớ đặt đầu lưỡi giữa hai răng cho âm cuối /θ/."
          },
          {
            "w": "weakness",
            "pos": "n",
            "ipa": "/ˈwiːknəs/",
            "vi": "điểm yếu (ôn)",
            "ex": "My weakness is public speaking.",
            "exVi": "Điểm yếu của em là nói trước đám đông."
          },
          {
            "w": "improve",
            "pos": "v",
            "ipa": "/ɪmˈpruːv/",
            "vi": "cải thiện, nâng cao",
            "ex": "I want to improve my English.",
            "exVi": "Em muốn cải thiện tiếng Anh của mình.",
            "more": "Quá khứ đơn: improved /ɪmˈpruːvd/."
          },
          {
            "w": "choose",
            "pos": "v",
            "ipa": "/tʃuːz/",
            "vi": "chọn, lựa chọn",
            "ex": "Why should we choose you?",
            "exVi": "Tại sao chúng tôi nên chọn bạn?",
            "more": "Âm đầu /tʃ/ bật mạnh, âm cuối /z/ rung cổ họng."
          },
          {
            "w": "hire",
            "pos": "v",
            "ipa": "/ˈhaɪə/",
            "vi": "tuyển dụng, thuê",
            "ex": "Companies hire motivated interns.",
            "exVi": "Các công ty tuyển những thực tập sinh có động lực."
          },
          {
            "w": "motivated",
            "pos": "adj",
            "ipa": "/ˈməʊtɪveɪtɪd/",
            "vi": "có động lực, nhiệt huyết",
            "ex": "I am very motivated.",
            "exVi": "Em rất có động lực.",
            "more": "Nhấn âm tiết đầu tiên: MƠU-ti-vây-tịt."
          },
          {
            "w": "passionate",
            "pos": "adj",
            "ipa": "/ˈpæʃənət/",
            "vi": "đam mê",
            "ex": "I am passionate about coding.",
            "exVi": "Em đam mê lập trình.",
            "more": "Cụm cố định: be passionate about + N / V-ing (đam mê việc gì)."
          },
          {
            "w": "in two years",
            "pos": "phr",
            "ipa": "/ɪn ˌtuː ˈjɪəz/",
            "vi": "trong hai năm tới",
            "ex": "In two years, I want to be a developer.",
            "exVi": "Trong hai năm tới, em muốn trở thành lập trình viên."
          },
          {
            "w": "salary",
            "pos": "n",
            "ipa": "/ˈsæləri/",
            "vi": "tiền lương (từ nhận biết)",
            "ex": "This position has a good salary.",
            "exVi": "Vị trí này có mức lương tốt.",
            "more": "Học để nhận biết khi nhà tuyển dụng nhắc tới; khi phỏng vấn thực tập không nên lấy lương làm lý do chính."
          },
          {
            "w": "culture",
            "pos": "n",
            "ipa": "/ˈkʌltʃə/",
            "vi": "văn hoá (công ty)",
            "ex": "I love your company culture.",
            "exVi": "Em thích văn hoá công ty anh/chị."
          },
          {
            "w": "value",
            "pos": "n",
            "ipa": "/ˈvæljuː/",
            "vi": "giá trị",
            "ex": "I want to create value for your company.",
            "exVi": "Em muốn tạo ra giá trị cho công ty."
          },
          {
            "w": "contribute",
            "pos": "v",
            "ipa": "/kənˈtrɪbjuːt/",
            "vi": "đóng góp",
            "ex": "I can contribute to your team.",
            "exVi": "Em có thể đóng góp cho nhóm anh/chị.",
            "more": "Cụm cố định: contribute to + N (đóng góp cho…). Thường nhấn âm 2 (/kənˈtrɪbjuːt/)!"
          },
          {
            "w": "grow",
            "pos": "v",
            "ipa": "/ɡrəʊ/",
            "vi": "phát triển, trưởng thành",
            "ex": "I want to grow with your company.",
            "exVi": "Em muốn phát triển cùng công ty."
          },
          {
            "w": "learn from",
            "pos": "phr",
            "ipa": "/ˈlɜːn frəm/",
            "vi": "học hỏi từ",
            "ex": "I want to learn from your engineers.",
            "exVi": "Em muốn học hỏi từ các kỹ sư của công ty."
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d24-phat-am",
        "title": "Luyện đọc 8 câu trả lời phỏng vấn ngắn (ngữ điệu xuống ↘)",
        "note": "Đọc rõ từng từ, chú ý trọng âm và ==hạ giọng ↘ ở từ cuối cùng== để nghe thật tự tin.",
        "items": [
          {
            "text": "I am very motivated.",
            "ipa": "aɪ æm veri məʊtɪveɪtɪd",
            "vi": "Em rất có động lực. ↘"
          },
          {
            "text": "I am passionate about coding.",
            "ipa": "aɪ æm pæʃənət əbaʊt kəʊdɪŋ",
            "vi": "Em đam mê lập trình. ↘"
          },
          {
            "text": "I am a quick learner.",
            "ipa": "aɪ æm ə kwɪk lɜːnə",
            "vi": "Em là người học nhanh. ↘"
          },
          {
            "text": "My weakness is public speaking.",
            "ipa": "maɪ wiːknəs ɪz pʌblɪk spiːkɪŋ",
            "vi": "Điểm yếu của em là nói trước đám đông. ↘"
          },
          {
            "text": "I want to improve my English.",
            "ipa": "aɪ wɒnt tuː ɪmpruːv maɪ ɪŋɡlɪʃ",
            "vi": "Em muốn cải thiện tiếng Anh của mình. ↘"
          },
          {
            "text": "I want to contribute to your company.",
            "ipa": "aɪ wɒnt tə kəntrɪbjuːt tə jɔː kʌmpəni",
            "vi": "Em muốn đóng góp cho công ty anh/chị. ↘"
          },
          {
            "text": "I love your company culture.",
            "ipa": "aɪ lʌv jɔː kʌmpəni kʌltʃə",
            "vi": "Em thích văn hoá công ty anh/chị. ↘"
          },
          {
            "text": "I want to learn from your engineers.",
            "ipa": "aɪ wɒnt tə lɜːn frəm jɔː endʒɪnɪəz",
            "vi": "Em muốn học hỏi từ các kỹ sư của công ty. ↘"
          }
        ]
      }
    ]
  },
  {
    "id": "a0d24-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: 6 câu hỏi phỏng vấn thường gặp",
    "goal": "Trả lời tự nhiên 6 câu hỏi phỏng vấn thực tập IT phổ biến nhất theo khung 2–3 câu rõ ràng, đi thẳng vào trọng tâm.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Trong bài này bạn sẽ làm gì?",
        "items": [
          "Học khung trả lời 2–3 câu cho 6 câu hỏi phỏng vấn thực tập IT thường gặp nhất.",
          "Nắm 3 nguyên tắc vàng: trả lời thẳng trước, không nói xấu, không nói \"I don't know\" trống.",
          "Đọc hội thoại phỏng vấn đầy đủ 6 câu và nghe so sánh ứng viên trả lời tốt vs chưa tốt.",
          "Thực hành ghép câu và dịch Việt → Anh các câu trả lời phỏng vấn."
        ]
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "Why do you want this internship? → I want this internship because + S + V. I want to / I'd like to + V.",
            "vi": "Tại sao bạn muốn kỳ thực tập này? (Nêu 1 lý do về đam mê/công ty + 1 điều bạn muốn học hoặc đóng góp)",
            "examples": [
              {
                "en": "I want this internship because I am passionate about software. I want to learn from your engineers and grow with your company.",
                "vi": "Em muốn kỳ thực tập này vì em đam mê phần mềm. Em muốn học hỏi từ các kỹ sư của công ty và phát triển cùng công ty."
              },
              {
                "en": "I want this internship because I love your company culture. I'd like to use my Java skills on new projects.",
                "vi": "Em muốn kỳ thực tập này vì em thích văn hoá công ty anh/chị. Em muốn áp dụng kỹ năng Java của mình vào các dự án mới."
              }
            ]
          },
          {
            "formula": "Why should we choose you? (cụm cố định) → I am + adj. I can + V, and I want to + V.",
            "vi": "Tại sao chúng tôi nên chọn bạn? (Học cụm câu hỏi để nghe hiểu; khi trả lời dùng I am / I can để nêu thái độ + kỹ năng cụ thể)",
            "examples": [
              {
                "en": "I am a quick learner and very motivated. I can code in Python and SQL, and I want to contribute to your team.",
                "vi": "Em là người học nhanh và rất có động lực. Em có thể lập trình Python và SQL, và em muốn đóng góp cho nhóm anh/chị."
              },
              {
                "en": "I am hard-working and a good team player. Last semester, I designed a login feature and fixed bugs for our school app.",
                "vi": "Em chăm chỉ và làm việc nhóm tốt. Học kỳ trước, em đã thiết kế tính năng đăng nhập và sửa lỗi cho ứng dụng ở trường."
              }
            ]
          },
          {
            "formula": "What are your strengths? → My strength is + N / V-ing. I am + adj, so + S + V.",
            "vi": "Điểm mạnh của bạn là gì? (Nêu 1–2 điểm mạnh + 1 ví dụ ngắn chứng minh)",
            "examples": [
              {
                "en": "My strength is coding in Java. I am careful and organised, so I always finish my tasks.",
                "vi": "Điểm mạnh của em là lập trình Java. Em cẩn thận và có tổ chức, nên em luôn hoàn thành công việc."
              },
              {
                "en": "I am good at working in a team. In my last project, I was the team leader and we met the deadline.",
                "vi": "Em giỏi làm việc nhóm. Trong dự án gần nhất, em là trưởng nhóm và chúng em đã hoàn thành đúng hạn."
              }
            ]
          },
          {
            "formula": "What is your weakness? → My weakness is + N / V-ing, but I'm working on it. S + V.",
            "vi": "Điểm yếu của bạn là gì? (Nêu 1 điểm yếu thật không gây hại công việc + hành động cụ thể bạn đang làm để sửa)",
            "examples": [
              {
                "en": "My weakness is public speaking, but I'm working on it. I speak English every day and present my projects in class.",
                "vi": "Điểm yếu của em là nói trước đám đông, nhưng em đang cải thiện. Em nói tiếng Anh mỗi ngày và thuyết trình dự án trên lớp."
              },
              {
                "en": "I am sometimes shy with new people, but I'm working on it. I ask questions in class and work with new team members.",
                "vi": "Đôi khi em hơi ngại với người mới, nhưng em đang cải thiện. Em đặt câu hỏi trên lớp và làm việc với các thành viên mới."
              }
            ]
          },
          {
            "formula": "Where do you see yourself in two years? → In two years, I'd like to be + N. I'm going to + V.",
            "vi": "Bạn thấy mình ở đâu trong hai năm tới? (Dùng I'd like to / I'm going to để nêu mục tiêu nghề nghiệp)",
            "examples": [
              {
                "en": "In two years, I'd like to be a software developer at your company. I'm going to learn new frameworks and create value for your team.",
                "vi": "Trong hai năm tới, em muốn trở thành lập trình viên phần mềm tại công ty anh/chị. Em dự định học các framework mới và tạo giá trị cho nhóm."
              },
              {
                "en": "In two years, I want to be a good back-end developer. I'm going to improve my Python skills and work on big projects.",
                "vi": "Trong hai năm tới, em muốn trở thành lập trình viên back-end giỏi. Em dự định nâng cao kỹ năng Python và làm các dự án lớn."
              }
            ]
          },
          {
            "formula": "What do you know about our company? → I know your company + V. I love your + N.",
            "vi": "Bạn biết gì về công ty chúng tôi? (Nêu 1 thông tin thật về sản phẩm/dự án + 1 điều bạn thích về văn hoá)",
            "examples": [
              {
                "en": "I know your company develops big software projects in Vietnam. I love your friendly culture and great opportunities for interns.",
                "vi": "Em biết công ty anh/chị phát triển các dự án phần mềm lớn ở Việt Nam. Em thích văn hoá thân thiện và cơ hội tuyệt vời cho thực tập sinh."
              },
              {
                "en": "I know your company creates great apps and websites for users. I want to learn from your team and grow with your company.",
                "vi": "Em biết công ty anh/chị tạo ra các ứng dụng và trang web tuyệt vời cho người dùng. Em muốn học hỏi từ nhóm anh/chị và phát triển cùng công ty."
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "Trả lời thẳng (1 câu) + Lý do / Ví dụ (1–2 câu) + Hạ giọng ↘",
        "vi": "3 nguyên tắc vàng khi trả lời phỏng vấn: **(1)** Trả lời thẳng câu hỏi ngay câu đầu tiên rồi thêm 1 lý do hoặc ví dụ ngắn từ dự án ở trường FPT; **(2)** Tuyệt đối không nói xấu trường học, thầy cô hay đồng đội cũ; **(3)** Không nói trống ~~\"I don't know.\"~~ — nếu chưa nghe rõ hãy dùng câu sống sót Ngày 20 (==\"Sorry, could you repeat that, please?\"==) hoặc xin vài giây suy nghĩ (==\"That's a good question. Let me think…\"==)."
      },
      {
        "t": "note",
        "title": "Lưu ý dễ nhầm về từ 'should' và cách trả lời điểm yếu",
        "items": [
          "Trong câu hỏi **\"Why should we choose you?\"**, từ ==should== nghĩa là \"nên\". Bạn chỉ cần nhớ cả cụm câu hỏi này để nghe hiểu, khi trả lời cứ dùng **I am… / I can… / I want to…** (chưa cần tự dùng should).",
          "Đừng trả lời câu hỏi điểm yếu bằng ~~\"I have no weakness.\"~~ (thiếu trung thực) hoặc ~~\"I am always late.\"~~ (lỗi kỷ luật nghiêm trọng). Hãy chọn 1 điểm yếu thật có thể khắc phục và luôn nối thêm ==\"but I'm working on it\"==.",
          "Đừng trả lời cụt ngủn kiểu ~~\"Because I like IT.\"~~ hay ~~\"Good salary.\"~~ — hãy nói đủ 2–3 câu ngắn rõ ràng."
        ]
      },
      {
        "t": "dialogue",
        "title": "Hội thoại mẫu: Buổi phỏng vấn thực tập IT (đủ 6 câu hỏi)",
        "lines": [
          {
            "who": "Ms. Lan (HR)",
            "role": "a",
            "text": "Good morning, Minh. First, why do you want this internship?",
            "vi": "Chào buổi sáng Minh. Đầu tiên, tại sao em muốn kỳ thực tập này?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Good morning, Ms. Lan. I want this internship because I am passionate about software. I want to learn from your engineers and grow with your company.",
            "vi": "Em chào chị Lan. Em muốn kỳ thực tập này vì em đam mê phần mềm. Em muốn học hỏi từ các kỹ sư của công ty và phát triển cùng công ty."
          },
          {
            "who": "Ms. Lan (HR)",
            "role": "a",
            "text": "Great. What do you know about our company?",
            "vi": "Tuyệt. Em biết gì về công ty chị?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "I know your company develops big apps and websites in Vietnam. I love your friendly culture and good opportunities for students.",
            "vi": "Em biết công ty chị phát triển các ứng dụng và trang web lớn ở Việt Nam. Em thích văn hoá thân thiện và những cơ hội tốt cho sinh viên."
          },
          {
            "who": "Ms. Lan (HR)",
            "role": "a",
            "text": "Thank you. What are your strengths?",
            "vi": "Cảm ơn em. Điểm mạnh của em là gì?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "My strength is coding in Java and SQL. I am organised and careful, so I always finish my tasks.",
            "vi": "Điểm mạnh của em là lập trình Java và SQL. Em có tổ chức và cẩn thận, nên em luôn hoàn thành công việc."
          },
          {
            "who": "Ms. Lan (HR)",
            "role": "a",
            "text": "What is your weakness?",
            "vi": "Điểm yếu của em là gì?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Well, my weakness is public speaking, but I'm working on it. I speak English every day and present my projects in class.",
            "vi": "À thì, điểm yếu của em là nói trước đám đông, nhưng em đang cải thiện. Em nói tiếng Anh mỗi ngày và thuyết trình dự án trên lớp."
          },
          {
            "who": "Ms. Lan (HR)",
            "role": "a",
            "text": "Where do you see yourself in two years?",
            "vi": "Em thấy mình ở đâu trong hai năm tới?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "In two years, I'd like to be a software developer at your company. I'm going to learn new frameworks and create value for your team.",
            "vi": "Trong hai năm tới, em muốn trở thành lập trình viên phần mềm tại công ty chị. Em dự định học các framework mới và tạo giá trị cho nhóm."
          },
          {
            "who": "Ms. Lan (HR)",
            "role": "a",
            "text": "Last question: why should we choose you?",
            "vi": "Câu hỏi cuối cùng: tại sao chúng tôi nên chọn em?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "That's a good question. I am very motivated and a quick learner. Last semester, I created a login feature for our school app, and I can contribute to your team.",
            "vi": "Đó là một câu hỏi hay. Em rất có động lực và là người học nhanh. Học kỳ trước, em đã tạo tính năng đăng nhập cho ứng dụng ở trường, và em có thể đóng góp cho nhóm chị."
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d24-nghe",
        "title": "Bài nghe: Ứng viên Nam vs Ứng viên Linh",
        "note": "Nghe nhà tuyển dụng hỏi 3 câu giống nhau cho hai ứng viên Nam và Linh. Chú ý xem câu trả lời nào tốt hơn và vì sao nhé.",
        "lines": [
          {
            "who": "Interviewer",
            "voice": "uk-nu",
            "text": "Question one: Why do you want this internship?",
            "vi": "Câu hỏi một: Tại sao bạn muốn kỳ thực tập này?"
          },
          {
            "who": "Nam",
            "voice": "us-nam",
            "text": "I don't know. I want a good salary.",
            "vi": "Em không biết. Em muốn một mức lương tốt."
          },
          {
            "who": "Linh",
            "voice": "us-nu",
            "text": "I want this internship because I am passionate about coding. I want to learn from your developers and grow with your company.",
            "vi": "Em muốn kỳ thực tập này vì em đam mê lập trình. Em muốn học hỏi từ các lập trình viên của công ty và phát triển cùng công ty."
          },
          {
            "who": "Interviewer",
            "voice": "uk-nu",
            "text": "Question two: What is your weakness?",
            "vi": "Câu hỏi hai: Điểm yếu của bạn là gì?"
          },
          {
            "who": "Nam",
            "voice": "us-nam",
            "text": "I am always late, and my school team was boring.",
            "vi": "Em luôn đi muộn, và nhóm ở trường của em rất chán."
          },
          {
            "who": "Linh",
            "voice": "us-nu",
            "text": "My weakness is public speaking, but I'm working on it. I speak in class every week to improve.",
            "vi": "Điểm yếu của em là nói trước đám đông, nhưng em đang cải thiện. Em phát biểu trên lớp mỗi tuần để tiến bộ."
          },
          {
            "who": "Interviewer",
            "voice": "uk-nu",
            "text": "Question three: What do you know about our company?",
            "vi": "Câu hỏi ba: Bạn biết gì về công ty chúng tôi?"
          },
          {
            "who": "Nam",
            "voice": "us-nam",
            "text": "Sorry, I don't know. I didn't check your website.",
            "vi": "Xin lỗi, em không biết. Em đã không xem trang web của công ty."
          },
          {
            "who": "Linh",
            "voice": "us-nu",
            "text": "I know your company creates great software for users in Vietnam. I love your company culture.",
            "vi": "Em biết công ty anh/chị tạo ra các phần mềm tuyệt vời cho người dùng ở Việt Nam. Em thích văn hoá công ty anh/chị."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d24-nghe-hieu",
        "title": "Nghe hiểu: Chọn câu trả lời tốt hơn và lý do",
        "items": [
          {
            "q": "Ở câu hỏi 1 ('Why do you want this internship?'), vì sao câu trả lời của Linh tốt hơn Nam?",
            "options": [
              "Vì Linh nói rõ đam mê lập trình và mong muốn học hỏi, phát triển cùng công ty.",
              "Vì Linh nói mình muốn mức lương tốt.",
              "Vì Linh mở đầu bằng 'I don't know' rất ngắn gọn.",
              "Vì Linh kể về sở thích xem phim."
            ],
            "correct": 0,
            "why": "Linh đi thẳng vào lý do chuyên môn (passionate about coding, learn from developers, grow with your company), trong khi Nam nói 'I don't know' và chỉ nhắc tiền lương."
          },
          {
            "q": "Trong câu hỏi 2 ('What is your weakness?'), Nam đã mắc lỗi nghiêm trọng nào?",
            "options": [
              "Nam trả lời quá dài.",
              "Nam nêu tật xấu gây hại công việc (luôn đi muộn) và nói xấu nhóm ở trường.",
              "Nam chỉ nói về kỹ năng Java.",
              "Nam dùng câu hỏi ngược lại nhà tuyển dụng."
            ],
            "correct": 1,
            "why": "Hai lỗi cấm kỵ khi phỏng vấn là nêu điểm yếu vi phạm kỷ luật (always late) và nói xấu đồng đội cũ (my school team was boring)."
          },
          {
            "q": "Linh đã xử lý câu hỏi về điểm yếu như thế nào để ghi điểm?",
            "options": [
              "Linh nói mình không có điểm yếu nào.",
              "Linh im lặng và chuyển sang câu tiếp theo.",
              "Linh nêu 1 điểm yếu thật (public speaking) và nói rõ cách đang cải thiện.",
              "Linh đổ lỗi cho trường học."
            ],
            "correct": 2,
            "why": "Linh trung thực chọn điểm yếu không ảnh hưởng trực tiếp tới kỹ năng lập trình và nhấn mạnh tinh thần cầu tiến bằng 'but I'm working on it'."
          },
          {
            "q": "Ở câu hỏi 3 ('What do you know about our company?'), chi tiết nào cho thấy Linh đã chuẩn bị kỹ?",
            "options": [
              "Linh biết công ty tạo phần mềm cho người dùng ở Việt Nam và thích văn hoá công ty.",
              "Linh nói mình chưa kịp xem trang web công ty.",
              "Linh chỉ hỏi về mức lương thực tập.",
              "Linh nói không biết rõ tên công ty."
            ],
            "correct": 0,
            "why": "Linh đã tìm hiểu trước sản phẩm (great software for users in Vietnam) và văn hoá công ty (company culture), còn Nam thú nhận không xem website."
          },
          {
            "q": "Nếu gặp câu hỏi khó và cần 2 giây suy nghĩ, bạn nên dùng câu nào thay cho 'I don't know' trống?",
            "options": [
              "Ờ… à… I don't know.",
              "That's a good question. Let me think…",
              "No, thank you.",
              "Goodbye, see you tomorrow."
            ],
            "correct": 1,
            "why": "'That's a good question. Let me think…' là cụm đệm tiếng Anh lịch sự giúp bạn có vài giây suy nghĩ mà vẫn chuyên nghiệp."
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d24-ghep",
        "title": "Ghép mảnh thành câu phỏng vấn hoàn chỉnh",
        "items": [
          {
            "vi": "Em đam mê lập trình.",
            "chips": [
              "I",
              "am",
              "passionate",
              "about",
              "coding.",
              "in",
              "is"
            ],
            "answer": [
              "I",
              "am",
              "passionate",
              "about",
              "coding."
            ]
          },
          {
            "vi": "Em muốn đóng góp cho nhóm anh/chị.",
            "chips": [
              "I",
              "want to",
              "contribute",
              "to",
              "your",
              "team.",
              "from",
              "wants"
            ],
            "answer": [
              "I",
              "want to",
              "contribute",
              "to",
              "your",
              "team."
            ]
          },
          {
            "vi": "Điểm yếu của em là nói trước đám đông, nhưng em đang cải thiện.",
            "chips": [
              "My weakness",
              "is",
              "public speaking,",
              "but",
              "I'm working on it.",
              "so",
              "are"
            ],
            "answer": [
              "My weakness",
              "is",
              "public speaking,",
              "but",
              "I'm working on it."
            ]
          },
          {
            "vi": "Trong hai năm tới, em muốn trở thành lập trình viên phần mềm.",
            "chips": [
              "In two years,",
              "I'd like to",
              "be",
              "a",
              "software developer.",
              "an",
              "am"
            ],
            "answer": [
              "In two years,",
              "I'd like to",
              "be",
              "a",
              "software developer."
            ]
          },
          {
            "vi": "Em muốn học hỏi từ các kỹ sư của công ty.",
            "chips": [
              "I",
              "want to",
              "learn from",
              "your",
              "engineers.",
              "to",
              "engineer."
            ],
            "answer": [
              "I",
              "want to",
              "learn from",
              "your",
              "engineers."
            ]
          },
          {
            "vi": "Tại sao bạn muốn kỳ thực tập này?",
            "chips": [
              "Why",
              "do",
              "you",
              "want",
              "this",
              "internship?",
              "does",
              "are"
            ],
            "answer": [
              "Why",
              "do",
              "you",
              "want",
              "this",
              "internship?"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d24-dich",
        "title": "Dịch Việt → Anh: Câu trả lời phỏng vấn",
        "kind": "translate",
        "grammar": "Dùng các cụm vừa học: motivated, quick learner, company culture, improve, in two years, I'd like to, That's a good question.",
        "items": [
          {
            "q": "Em rất có động lực và em là người học nhanh.",
            "answers": [
              "I'm very motivated and I'm a quick learner.",
              "I am very motivated and I am a quick learner.",
              "I'm very motivated and I am a quick learner.",
              "I am very motivated and I'm a quick learner.",
              "I'm very motivated and a quick learner.",
              "I am very motivated and a quick learner.",
              "I'm very motivated, and I'm a quick learner.",
              "I am very motivated, and I am a quick learner.",
              "I'm very motivated, and I am a quick learner.",
              "I am very motivated, and I'm a quick learner."
            ],
            "hint": "very motivated / a quick learner"
          },
          {
            "q": "Em thích văn hoá công ty của anh/chị.",
            "answers": [
              "I love your company culture.",
              "I like your company culture."
            ],
            "hint": "your company culture"
          },
          {
            "q": "Em muốn cải thiện tiếng Anh của mình.",
            "answers": [
              "I want to improve my English.",
              "I'd like to improve my English.",
              "I would like to improve my English."
            ],
            "hint": "want to improve"
          },
          {
            "q": "Trong hai năm tới, em muốn trở thành lập trình viên.",
            "answers": [
              "In two years, I'd like to be a developer.",
              "In two years, I would like to be a developer.",
              "In two years, I want to be a developer.",
              "I'd like to be a developer in two years.",
              "I would like to be a developer in two years.",
              "I want to be a developer in two years."
            ],
            "hint": "In two years, I'd like to be..."
          },
          {
            "q": "Đó là một câu hỏi hay. Để em suy nghĩ một chút.",
            "answers": [
              "That's a good question. Let me think.",
              "That is a good question. Let me think."
            ],
            "hint": "That's a good question. Let me think."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d24-noi",
    "kind": "speaking",
    "title": "Nói: Trả lời 5 câu hỏi phỏng vấn tự tin",
    "goal": "Tự tin nói thành tiếng câu trả lời 2–3 câu cho 5 câu hỏi phỏng vấn thường gặp với ngữ điệu xuống ↘.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Chuẩn bị trước khi bấm ghi âm",
        "items": [
          "Đọc nhẩm 5 câu trả lời mẫu ngắn gọn để quen nhịp 2–3 câu.",
          "Nhớ hạ giọng xuống ↘ ở chữ cuối mỗi câu để nghe thật dứt khoát.",
          "Dùng 'Well,' hoặc 'That's a good question. Let me think…' thay cho 'ờ, à'.",
          "Tự trả lời 5 câu hỏi phỏng vấn sát thực tế sinh viên CNTT."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "I want this internship because I am passionate about coding. I want to learn from your developers and grow with your company. ↘",
            "vi": "Em muốn kỳ thực tập này vì em đam mê lập trình. Em muốn học hỏi từ các lập trình viên của công ty và phát triển cùng công ty."
          },
          {
            "en": "My strength is coding in Java. I am careful and a good team player, so I always finish my tasks. ↘",
            "vi": "Điểm mạnh của em là lập trình Java. Em cẩn thận và làm việc nhóm tốt, nên em luôn hoàn thành công việc."
          },
          {
            "en": "Well, my weakness is public speaking, but I'm working on it. I speak English every day and present my projects in class. ↘",
            "vi": "À thì, điểm yếu của em là nói trước đám đông, nhưng em đang cải thiện. Em nói tiếng Anh mỗi ngày và thuyết trình dự án trên lớp."
          },
          {
            "en": "In two years, I'd like to be a software developer at your company. I'm going to improve my skills and create value for your team. ↘",
            "vi": "Trong hai năm tới, em muốn trở thành lập trình viên phần mềm tại công ty anh/chị. Em dự định nâng cao kỹ năng và tạo giá trị cho nhóm."
          },
          {
            "en": "That's a good question. I am very motivated and a quick learner. I can code in Python and SQL, and I want to contribute to your team. ↘",
            "vi": "Đó là một câu hỏi hay. Em rất có động lực và là người học nhanh. Em có thể lập trình Python và SQL, và em muốn đóng góp cho nhóm anh/chị."
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói khi phỏng vấn thực tập",
        "items": [
          "**Hạ giọng ↘ như đặt dấu chấm**: hãy kết thúc mỗi câu bằng giọng trầm xuống một chút — bạn sẽ nghe tự tin hơn hẳn dù câu rất ngắn.",
          "**Bí ý 2 giây? Cấm nói 'ờ, à'**: mỉm cười nhẹ và nói ==\"Well, …\"== hoặc ==\"Let me think…\"== rồi bình tĩnh nói câu đầu tiên.",
          "**Giữ đúng 2–3 câu ngắn**: hai câu ngắn, phát âm rõ ràng luôn hiệu quả hơn một câu dài dễ vấp.",
          "**Thay bằng thông tin thật của bạn**: đổi Java / Python / SQL sang ngôn ngữ bạn đang học ở trường FPT để nói tự nhiên nhất."
        ]
      },
      {
        "t": "speak",
        "id": "a0d24-luyen-noi",
        "part": "1",
        "questions": [
          "Why do you want this internship?",
          "What are your strengths?",
          "What is your weakness?",
          "Where do you see yourself in two years?",
          "Why should we choose you?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d24-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 24",
    "goal": "Củng cố 6 câu hỏi phỏng vấn, từ vựng Ngày 24 và ôn tập khung STAR, quá khứ đơn, can và would like to.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Tổng quan bài tập (25 câu)",
        "items": [
          "8 câu điền từ: từ vựng phỏng vấn Ngày 24 + ôn quá khứ đơn, can, would like to.",
          "6 câu trắc nghiệm: chọn câu trả lời phỏng vấn phù hợp + ôn khung STAR và ngữ pháp cũ.",
          "5 mục nghe chép: 5 câu hỏi phỏng vấn thường gặp nhất.",
          "6 câu dịch Việt → Anh: kết hợp nội dung Ngày 24 và kiến thức dự án quá khứ, kỹ năng, kế hoạch."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d24-bt-dien",
        "title": "Điền từ vào chỗ trống (8 câu)",
        "kind": "fill",
        "grammar": "Kết hợp từ vựng Ngày 24 và ôn quá khứ đơn, can, would like to.",
        "items": [
          {
            "q": "I am passionate ___ coding and software design.",
            "answers": [
              "about"
            ],
            "hint": "Cụm cố định: passionate + giới từ gì?"
          },
          {
            "q": "I want to ___ to your team.",
            "answers": [
              "contribute"
            ],
            "hint": "đóng góp (bắt đầu bằng c)"
          },
          {
            "q": "I want to learn ___ your software engineers.",
            "answers": [
              "from"
            ],
            "hint": "học hỏi từ ai: learn + giới từ gì?"
          },
          {
            "q": "My weakness is public speaking, but I'm ___ on it.",
            "answers": [
              "working"
            ],
            "hint": "Cụm cố định: đang cải thiện điều đó"
          },
          {
            "q": "(Ôn quá khứ đơn) Last semester, I ___ a login feature for our school app. (create)",
            "answers": [
              "created"
            ],
            "hint": "Quá khứ đơn của create"
          },
          {
            "q": "(Ôn quá khứ đơn) Yesterday, I tested the website and ___ three bugs. (fix)",
            "answers": [
              "fixed"
            ],
            "hint": "Quá khứ đơn của fix"
          },
          {
            "q": "(Ôn can) I ___ code in Java and Python quite well.",
            "answers": [
              "can"
            ],
            "hint": "có thể (nói về kỹ năng)"
          },
          {
            "q": "(Ôn tương lai) In two years, I would ___ to be a back-end developer.",
            "answers": [
              "like"
            ],
            "hint": "mẫu câu ước muốn lịch sự: would ___ to"
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d24-bt-chon",
        "title": "Chọn câu trả lời phù hợp & ôn tập (6 câu)",
        "items": [
          {
            "q": "Nhà tuyển dụng hỏi: 'What is your weakness?'. Câu trả lời nào phù hợp nhất?",
            "options": [
              "I have no weakness. I am always right.",
              "My weakness is public speaking, but I'm working on it. I present my projects in class.",
              "I am always late for meetings and I don't like deadlines.",
              "Sorry, I don't know."
            ],
            "correct": 1,
            "why": "Câu đúng nêu 1 điểm yếu thật không gây hại công việc và chỉ rõ hành động đang cải thiện ('but I'm working on it')."
          },
          {
            "q": "Khi trả lời câu hỏi phỏng vấn, cách nói nào tạo cảm giác tự tin và chuyên nghiệp nhất?",
            "options": [
              "Lên giọng ↗ ở cuối câu trả lời và chêm 'ờ… à…' khi nghĩ.",
              "Hạ giọng ↘ ở cuối câu trả lời và dùng 'Well,' hoặc 'Let me think…' khi cần nghĩ.",
              "Nói thật nhanh không nghỉ và không cần hạ giọng.",
              "Chỉ trả lời một từ ngắn như 'Yes' hoặc 'Java'."
            ],
            "correct": 1,
            "why": "Ngữ điệu xuống ↘ ở cuối câu khẳng định thể hiện sự chắc chắn; dùng 'Well,' hoặc 'Let me think…' thay cho 'ờ, à' giúp câu nói tự nhiên."
          },
          {
            "q": "Nhà tuyển dụng hỏi: 'Why do you want this internship?'. Câu trả lời nào ghi điểm nhất?",
            "options": [
              "Because my parents want me to get a job.",
              "Because I want a good salary.",
              "I want this internship because I love your company culture and I want to learn from your engineers.",
              "Because my university class is boring."
            ],
            "correct": 2,
            "why": "Câu đúng trả lời thẳng câu hỏi, nêu tình cảm tích cực với văn hoá công ty và tinh thần học hỏi; không nói xấu trường học hay chỉ nói về lương."
          },
          {
            "q": "(Ôn khung STAR) Trong câu 'Our app had a login bug, so I fixed it and the result was great', phần 'I fixed it' thuộc bước nào của STAR?",
            "options": [
              "S — Situation (Bối cảnh)",
              "T — Task (Nhiệm vụ)",
              "A — Action (Hành động của bạn)",
              "R — Result (Kết quả)"
            ],
            "correct": 2,
            "why": "'I fixed it' mô tả hành động cụ thể bạn đã làm để xử lý vấn đề — đó là bước A (Action) trong khung STAR."
          },
          {
            "q": "(Ôn quá khứ đơn) Chọn câu ĐÚNG khi kể về dự án học kỳ trước:",
            "options": [
              "Last semester, I design and deploy a small website.",
              "Last semester, I designed and deployed a small website.",
              "Last semester, I am design and deploy a small website.",
              "Last semester, I didn't deployed a small website."
            ],
            "correct": 1,
            "why": "Có mốc thời gian quá khứ 'Last semester' nên động từ phải chia ở quá khứ đơn: designed và deployed (thêm -ed)."
          },
          {
            "q": "(Ôn can & would like to) Chọn câu ĐÚNG ngữ pháp để trả lời 'Why should we choose you?':",
            "options": [
              "I can coding in SQL and I'd like learn from your team.",
              "I can to code in SQL and I'd like to learning from your team.",
              "I can code in SQL and I'd like to learn from your team.",
              "I am can code in SQL and I'd like to learn from your team."
            ],
            "correct": 2,
            "why": "Sau 'can' là động từ nguyên thể không to (can code), và sau 'I'd like to' cũng là động từ nguyên thể (I'd like to learn)."
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d24-bt-chep",
        "title": "Nghe chép 5 câu hỏi phỏng vấn thường gặp",
        "items": [
          {
            "label": "Câu hỏi phỏng vấn 1",
            "spell": "Why do you want this internship?",
            "answer": "Why do you want this internship?",
            "alt": [
              "Why do you want this internship"
            ]
          },
          {
            "label": "Câu hỏi phỏng vấn 2",
            "spell": "Why should we choose you?",
            "answer": "Why should we choose you?",
            "alt": [
              "Why should we choose you"
            ]
          },
          {
            "label": "Câu hỏi phỏng vấn 3",
            "spell": "What are your strengths?",
            "answer": "What are your strengths?",
            "alt": [
              "What are your strengths"
            ]
          },
          {
            "label": "Câu hỏi phỏng vấn 4",
            "spell": "Where do you see yourself in two years?",
            "answer": "Where do you see yourself in two years?",
            "alt": [
              "Where do you see yourself in two years",
              "Where do you see yourself in 2 years?",
              "Where do you see yourself in 2 years"
            ]
          },
          {
            "label": "Câu hỏi phỏng vấn 5",
            "spell": "What do you know about our company?",
            "answer": "What do you know about our company?",
            "alt": [
              "What do you know about our company"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d24-bt-dich",
        "title": "Dịch Việt → Anh (6 câu — có ôn tập)",
        "kind": "translate",
        "grammar": "Kết hợp từ vựng Ngày 24 và ôn quá khứ đơn, can, be going to.",
        "items": [
          {
            "q": "Em muốn phát triển cùng công ty của anh/chị.",
            "answers": [
              "I want to grow with your company.",
              "I'd like to grow with your company.",
              "I would like to grow with your company."
            ],
            "hint": "grow with your company"
          },
          {
            "q": "Em muốn tạo ra giá trị cho nhóm của anh/chị.",
            "answers": [
              "I want to create value for your team.",
              "I'd like to create value for your team.",
              "I would like to create value for your team."
            ],
            "hint": "create value for your team"
          },
          {
            "q": "Em đam mê phần mềm và em rất có động lực.",
            "answers": [
              "I am passionate about software and I am very motivated.",
              "I'm passionate about software and I'm very motivated.",
              "I'm passionate about software and I am very motivated.",
              "I am passionate about software and I'm very motivated.",
              "I am passionate about software and very motivated.",
              "I'm passionate about software and very motivated.",
              "I am passionate about software, and I am very motivated.",
              "I'm passionate about software, and I'm very motivated.",
              "I'm passionate about software, and I am very motivated.",
              "I am passionate about software, and I'm very motivated."
            ],
            "hint": "passionate about software / very motivated"
          },
          {
            "q": "(Ôn quá khứ đơn) Học kỳ trước, em đã thiết kế một trang web và sửa một lỗi.",
            "answers": [
              "Last semester, I designed a website and fixed a bug.",
              "Last semester, I designed a website and I fixed a bug.",
              "Last semester, I designed a website, and I fixed a bug.",
              "I designed a website and fixed a bug last semester.",
              "I designed a website and I fixed a bug last semester.",
              "I designed a website, and I fixed a bug last semester."
            ],
            "hint": "Last semester, I designed... and fixed..."
          },
          {
            "q": "(Ôn can) Em có thể sử dụng Java và SQL khá tốt.",
            "answers": [
              "I can use Java and SQL quite well."
            ],
            "hint": "can use ... quite well"
          },
          {
            "q": "(Ôn tương lai) Năm tới, em dự định nộp đơn xin thực tập tại một công ty phần mềm.",
            "answers": [
              "Next year, I'm going to apply for an internship at a software company.",
              "Next year, I am going to apply for an internship at a software company.",
              "I'm going to apply for an internship at a software company next year.",
              "I am going to apply for an internship at a software company next year."
            ],
            "hint": "Next year, I'm going to apply for an internship..."
          }
        ]
      }
    ]
  }
];
