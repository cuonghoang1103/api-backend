/**
 * Tiếng Anh Nền tảng A0 — Ngày 21. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_21: Lesson[] = [
  {
    "id": "a0d21-on-am",
    "kind": "vocab",
    "title": "Ôn âm & từ chặng 3",
    "goal": "Hệ thống lại 6 nhóm phát âm trọng tâm của chặng 3 (Ngày 15–20) và đọc trôi chảy 8 câu ngắn về việc học CNTT và kỹ năng hỏi lại khi không nghe rõ.",
    "minutes": 10,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài ôn này",
        "items": [
          "Ôn tổng hợp 6 nhóm âm và trọng âm của chặng 3 (Ngày 15–20).",
          "Nhớ nhanh 3 cách đọc đuôi **-ed** (/t/, /d/, /ɪd/) và tránh đọc sai âm dài **/ɜː/**, âm yếu **/ə/**.",
          "Luyện nhấn đúng trọng âm từ vựng CNTT và giữ ngữ điệu lịch sự khi nhờ nhắc lại.",
          "Đọc và chấm điểm 8 câu thực tế chuẩn bị cho bài nói và bài kiểm tra chặng 3."
        ]
      },
      {
        "t": "h",
        "text": "Bảng tổng hợp 6 nhóm âm & ngữ điệu chặng 3"
      },
      {
        "t": "p",
        "text": "Trong chặng 3, bạn không chỉ học thêm âm đơn mà còn học ==trọng âm từ dài==, ==âm yếu /ə/== và ==ngữ điệu lịch sự== để nói tự nhiên như khi phỏng vấn thực tập. Hãy nhìn lại nhanh 6 nhóm dưới đây và đọc to từng ví dụ một lượt."
      },
      {
        "t": "table",
        "head": [
          "Nhóm âm",
          "Cách đọc nhanh",
          "Từ tiêu biểu (Anh-Anh)",
          "Nghĩa"
        ],
        "rows": [
          [
            "1. Âm dài **/ɜː/**",
            "Miệng hơi mở, giữ âm **ơ** dài và đều (tiếng Anh-Anh không bật /r/ ở cuối).",
            "work /wɜːk/, learn /lɜːn/, term /tɜːm/, first /fɜːst/",
            "làm việc, học, học kỳ, đầu tiên"
          ],
          [
            "2. Đuôi **-ed** (quá khứ)",
            "Đọc **/t/** sau âm vô thanh (/k, p, f, s, ʃ, tʃ/); **/ɪd/** sau **/t, d/**; **/d/** sau các âm còn lại.",
            "worked /wɜːkt/, learned /lɜːnd/, started /ˈstɑːtɪd/",
            "đã làm việc, đã học, đã bắt đầu"
          ],
          [
            "3. Âm yếu **/ə/** (schwa)",
            "Âm **ơ** rất ngắn, nhẹ, thả lỏng miệng ở các âm tiết **không** nhận dấu nhấn.",
            "about /əˈbaʊt/, confirm /kənˈfɜːm/, computer /kəmˈpjuːtə/",
            "về, xác nhận, máy tính"
          ],
          [
            "4. Trọng âm từ IT",
            "Đọc **to, cao và dài hơn** ở âm tiết ngay sau dấu nhấn **ˈ**.",
            "project /ˈprɒdʒekt/, database /ˈdeɪtəbeɪs/, software /ˈsɒftweə/, server /ˈsɜːvə/",
            "dự án, cơ sở dữ liệu, phần mềm, máy chủ"
          ],
          [
            "5. Trọng âm từ dài",
            "Không đọc đều đều mọi âm tiết; nhấn rõ đúng một âm tiết chính, các âm còn lại lướt nhẹ.",
            "university /ˌjuːnɪˈvɜːsəti/, experience /ɪkˈspɪəriəns/, clarify /ˈklærəfaɪ/, confident /ˈkɒnfɪdənt/",
            "đại học, kinh nghiệm, làm rõ, tự tin"
          ],
          [
            "6. Ngữ điệu lịch sự",
            "Dùng **Sorry / Could you… / please** và **lên giọng ↗** nhẹ ở cuối câu hỏi nhờ giúp hoặc xác nhận.",
            "Could you repeat that, please? ↗ · Just to confirm, Monday, right? ↗",
            "Bạn nhắc lại giúp mình nhé? · Xác nhận lại, thứ Hai đúng không?"
          ]
        ]
      },
      {
        "t": "note",
        "title": "4 lỗi hay sai nhất ở chặng 3",
        "items": [
          "Đọc mọi đuôi **-ed** thành **/ɪd/**: ~~worked /wɜːkɪd/~~ → đúng là **worked /wɜːkt/** (chỉ sau âm /t/ và /d/ như **started, needed** mới đọc /ɪd/).",
          "Đọc từ có **/ɜː/** thành âm /o/ hoặc /e/: ~~work /wɒk/~~, ~~term /tem/~~ → kéo dài âm **ơ**: **work /wɜːk/**, **term /tɜːm/**.",
          "Nhấn sai trọng âm từ IT quen thuộc: ~~pro-JECT /prəˈdʒekt/~~ (khi là danh từ) → danh từ nhấn âm 1: **PRO-ject /ˈprɒdʒekt/**; ~~da-ta-BASE~~ → nhấn âm 1: **DA-ta-base /ˈdeɪtəbeɪs/**.",
          "Hỏi lại bằng giọng cộc lốc khi không nghe rõ: ~~What?~~ hay ~~Say again!~~ → đổi sang câu lịch sự của Ngày 20: **Sorry, could you repeat that, please?**"
        ]
      },
      {
        "t": "note",
        "title": "Mẹo đọc để máy chấm phát âm lên điểm nhanh",
        "items": [
          "Đọc chậm hơn bình thường một chút, nhưng **không dừng ngắt từng từ rời rạc**.",
          "Chú ý bật nhẹ âm cuối **/t/**, **/d/** ở các động từ quá khứ (**learned, worked, started**).",
          "Các từ chức năng ngắn như **a /ə/**, **an /ən/**, **can /kən/** đọc lướt nhẹ, đừng gằn giọng quá mạnh."
        ]
      },
      {
        "t": "phatam",
        "id": "a0d21-phat-am",
        "title": "Luyện phát âm tổng hợp chặng 3 (8 câu)",
        "note": "Nghe mẫu trước, chú ý âm /ɜː/, đuôi -ed, âm yếu /ə/ và trọng âm từ IT, rồi bấm mic đọc lại.",
        "items": [
          {
            "text": "I learned Python last term.",
            "ipa": "aɪ lɜːnd paɪθən lɑːst tɜːm",
            "vi": "Kỳ trước tôi đã học Python."
          },
          {
            "text": "We worked on a web project.",
            "ipa": "wiː wɜːkt ɒn ə web prɒdʒekt",
            "vi": "Chúng tôi đã làm một dự án web."
          },
          {
            "text": "I started a new database yesterday.",
            "ipa": "aɪ stɑːtɪd ə njuː deɪtəbeɪs jestədeɪ",
            "vi": "Hôm qua tôi đã bắt đầu một cơ sở dữ liệu mới."
          },
          {
            "text": "I can build a small website.",
            "ipa": "aɪ kən bɪld ə smɔːl websaɪt",
            "vi": "Tôi có thể xây dựng một trang web nhỏ."
          },
          {
            "text": "I'm good at teamwork and coding.",
            "ipa": "aɪm ɡʊd æt tiːmwɜːk ænd kəʊdɪŋ",
            "vi": "Tôi giỏi làm việc nhóm và viết code."
          },
          {
            "text": "I want to improve my confidence.",
            "ipa": "aɪ wɒnt tuː ɪmpruːv maɪ kɒnfɪdəns",
            "vi": "Tôi muốn cải thiện sự tự tin của mình."
          },
          {
            "text": "Sorry, could you repeat that, please?",
            "ipa": "sɒri kʊd juː rɪpiːt ðæt pliːz",
            "vi": "Xin lỗi, bạn có thể nhắc lại điều đó không?"
          },
          {
            "text": "Could you give me an example?",
            "ipa": "kʊd juː ɡɪv miː ən ɪɡzɑːmpəl",
            "vi": "Bạn có thể cho tôi một ví dụ không?"
          }
        ]
      }
    ]
  },
  {
    "id": "a0d21-mau-cau",
    "kind": "conversation",
    "title": "Ghép bài 'My IT studies' 1,5 phút",
    "goal": "Biết cách ghép 7 ý thành bài nói 1,5 phút hoàn chỉnh về việc học CNTT để dùng ngay khi phỏng vấn thực tập.",
    "minutes": 12,
    "blocks": [
      {
        "t": "recap",
        "title": "Nội dung bài học",
        "items": [
          "Nắm khung **7 câu** chuẩn cho bài nói **My IT studies** (1,5 phút).",
          "Đọc 2 bài mẫu thực tế của sinh viên CNTT theo hai hướng: lập trình web và kiểm thử phần mềm (tester).",
          "Nghe một đoạn phỏng vấn thực tập mẫu và làm 5 câu trắc nghiệm nghe hiểu.",
          "Luyện ghép 6 câu cốt lõi bằng các mảnh từ."
        ]
      },
      {
        "t": "h",
        "text": "Khung 7 câu cho bài 'My IT studies' (1,5 phút)"
      },
      {
        "t": "p",
        "text": "Khi nhà tuyển dụng hỏi ==Can you tell me about your IT studies?== (Bạn kể về việc học CNTT của mình nhé?), bạn không cần nói dài dòng. Chỉ cần đi đúng **7 bước** dưới đây, mỗi bước 1–2 câu ngắn, là đủ tròn 1,5 phút rõ ý và có đủ quá khứ, hiện tại lẫn kế hoạch tương lai."
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "1. Ngành & năm học: I'm a + [năm học] + IT student at + [trường].",
            "vi": "Giới thiệu ngắn bạn là sinh viên CNTT năm mấy, học ở đâu.",
            "examples": [
              {
                "en": "I'm a second-year IT student at FPT University.",
                "vi": "Tôi là sinh viên CNTT năm hai tại Đại học FPT."
              },
              {
                "en": "I'm a third-year software engineering student at FPT University.",
                "vi": "Tôi là sinh viên năm ba ngành kỹ thuật phần mềm tại Đại học FPT."
              }
            ]
          },
          {
            "formula": "2. Đã học kỳ trước (quá khứ): Last term, I studied / learned + N.",
            "vi": "Kể 2–3 môn hoặc kỹ năng đã học ở học kỳ trước (nhớ chia quá khứ đơn).",
            "examples": [
              {
                "en": "Last term, I studied Java, databases, and web design.",
                "vi": "Kỳ trước tôi đã học Java, cơ sở dữ liệu và thiết kế web."
              },
              {
                "en": "Last term, I learned software testing and SQL, and the classes were very useful.",
                "vi": "Kỳ trước tôi đã học kiểm thử phần mềm và SQL, các buổi học rất hữu ích."
              }
            ]
          },
          {
            "formula": "3. Dự án đã làm (quá khứ): I worked on / built + N + with + [nhóm].",
            "vi": "Nêu một dự án môn học hoặc dự án nhỏ bạn đã thực sự làm.",
            "examples": [
              {
                "en": "I worked on a small student website with three classmates.",
                "vi": "Tôi đã làm một trang web nhỏ cho sinh viên cùng ba bạn cùng lớp."
              },
              {
                "en": "I did a testing project for a mobile app, and I found twenty bugs.",
                "vi": "Tôi đã làm một dự án kiểm thử cho ứng dụng di động và tìm thấy hai mươi lỗi."
              }
            ]
          },
          {
            "formula": "4. Kỹ năng (can / can't): I can + V, but I can't + V + yet.",
            "vi": "Nói thẳng một việc bạn làm được và một việc bạn chưa làm thạo (dùng yet = chưa ở cuối câu phủ định).",
            "examples": [
              {
                "en": "I can write basic Java and HTML, but I can't design complex screens well yet.",
                "vi": "Tôi có thể viết Java và HTML cơ bản, nhưng chưa thể thiết kế giao diện phức tạp tốt."
              },
              {
                "en": "I can use basic SQL, but I can't write automated tests yet.",
                "vi": "Tôi có thể dùng SQL cơ bản, nhưng chưa thể viết kiểm thử tự động."
              }
            ]
          },
          {
            "formula": "5. Điểm mạnh + ví dụ: I'm good at + N / V-ing. For example, S + V.",
            "vi": "Nêu một điểm mạnh rồi kèm ngay một ví dụ cụ thể để câu trả lời có sức thuyết phục.",
            "examples": [
              {
                "en": "I'm good at teamwork. For example, I fixed five bugs with my team before the deadline.",
                "vi": "Tôi giỏi làm việc nhóm. Ví dụ, tôi đã sửa năm lỗi cùng nhóm trước hạn chót."
              },
              {
                "en": "My strength is checking details. For example, I always check my work twice.",
                "vi": "Điểm mạnh của tôi là kiểm tra chi tiết. Ví dụ, tôi luôn kiểm tra bài làm hai lần."
              }
            ]
          },
          {
            "formula": "6. Điểm yếu + cách cải thiện: My weakness is + N / V-ing, so I + V.",
            "vi": "Nêu một điểm yếu thật nhưng đi kèm ngay hành động bạn đang làm để cải thiện.",
            "examples": [
              {
                "en": "My weakness is speaking English because I feel nervous, so I practise every day.",
                "vi": "Điểm yếu của tôi là nói tiếng Anh vì tôi thấy hồi hộp, vì vậy tôi luyện tập mỗi ngày."
              },
              {
                "en": "My weakness is time management, so I make a daily list every morning.",
                "vi": "Điểm yếu của tôi là quản lý thời gian, vì vậy tôi lập danh sách công việc mỗi sáng."
              }
            ]
          },
          {
            "formula": "7. Kế hoạch: Next term, I'm going to + V, and I'd like to + V.",
            "vi": "Chốt bài bằng mục tiêu học tập gần và mong muốn thực tập (dùng be going to / would like to).",
            "examples": [
              {
                "en": "Next term, I'm going to build a full web project, and I'd like to do an internship.",
                "vi": "Kỳ sau tôi dự định xây dựng một dự án web hoàn chỉnh và muốn đi thực tập."
              },
              {
                "en": "This summer, I'm going to learn test automation, and I'd like to join a software team.",
                "vi": "Mùa hè này tôi dự định học kiểm thử tự động và muốn tham gia một đội phần mềm."
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "1. Năm học → 2. Kỳ trước (V-ed) → 3. Dự án (V-ed) → 4. Kỹ năng (can / can't) → 5. Điểm mạnh + For example → 6. Điểm yếu + so → 7. Kế hoạch (going to / would like to)",
        "vi": "Dùng từ nối ngắn (**and, but, because, so, For example**) để 7 câu dính với nhau thành một bài nói mượt mà thay vì đọc rời từng ý."
      },
      {
        "t": "h",
        "text": "2 bài mẫu 'My IT studies' hoàn chỉnh"
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "Hello, my name is Minh, and I'm a second-year IT student at FPT University. Last term, I studied Java, databases, and web design, and the classes were very interesting. I worked on a small student website with three classmates, and I built the login page. Now I can write basic Java and HTML, but I can't design complex screens well yet. I'm good at teamwork. For example, I fixed five bugs with my team before the deadline. My weakness is speaking English because I feel nervous, so I practise for thirty minutes every day. Next term, I'm going to build a full web project, and I'd like to do an internship at a software company.",
            "vi": "Xin chào, tôi tên là Minh và tôi là sinh viên CNTT năm hai tại Đại học FPT. Kỳ trước tôi đã học Java, cơ sở dữ liệu và thiết kế web, các buổi học rất thú vị. Tôi đã làm một trang web nhỏ cho sinh viên cùng ba bạn cùng lớp và tôi đã xây dựng trang đăng nhập. Hiện tại tôi có thể viết Java và HTML cơ bản, nhưng chưa thể thiết kế màn hình phức tạp tốt. Tôi giỏi làm việc nhóm. Ví dụ, tôi đã sửa năm lỗi cùng nhóm trước hạn chót. Điểm yếu của tôi là nói tiếng Anh vì tôi thấy hồi hộp, vì vậy tôi luyện tập ba mươi phút mỗi ngày. Kỳ sau tôi dự định xây dựng một dự án web hoàn chỉnh và tôi muốn đi thực tập tại một công ty phần mềm."
          },
          {
            "en": "Hi, I'm Lan, and I'm a third-year IT student at FPT University. Last term, I learned software testing and SQL, and I really liked the practical lessons. I did a testing project for a mobile shop app, and I found twenty bugs in two weeks. I can write clear test cases and use basic SQL, but I can't write automated tests yet. My strength is checking details carefully. For example, I always check my work twice before I send it. My weakness is time management, so I make a daily list every morning to improve it. This summer, I'm going to learn test automation, and I'd like to join a software team as a tester intern.",
            "vi": "Chào bạn, tôi là Lan và tôi là sinh viên CNTT năm ba tại Đại học FPT. Kỳ trước tôi đã học kiểm thử phần mềm và SQL, tôi rất thích các tiết thực hành. Tôi đã làm một dự án kiểm thử cho ứng dụng mua sắm trên điện thoại và tìm thấy hai mươi lỗi trong hai tuần. Tôi có thể viết kịch bản kiểm thử rõ ràng và dùng SQL cơ bản, nhưng chưa thể viết kiểm thử tự động. Điểm mạnh của tôi là kiểm tra chi tiết cẩn thận. Ví dụ, tôi luôn kiểm tra lại bài làm hai lần trước khi gửi. Điểm yếu của tôi là quản lý thời gian, vì vậy tôi lập danh sách việc cần làm mỗi sáng để cải thiện. Mùa hè này tôi dự định học kiểm thử tự động và tôi muốn gia nhập một đội phần mềm với vị trí thực tập sinh kiểm thử."
          }
        ]
      },
      {
        "t": "note",
        "title": "Lỗi ngữ pháp hay sai khi ghép bài",
        "items": [
          "Quên đổi động từ sang quá khứ khi có **Last term**: ~~Last term, I study Java.~~ → **Last term, I studied Java.**",
          "Thêm **to** sau **can / can't**: ~~I can to code in Java.~~ → **I can code in Java.**",
          "Dùng động từ nguyên thể sau **good at**: ~~I'm good at code.~~ → **I'm good at coding.** (sau **good at** là danh từ hoặc V-ing).",
          "Quên **am / is / are** trước **going to**: ~~I going to learn SQL.~~ → **I'm going to learn SQL.**"
        ]
      },
      {
        "t": "listen",
        "id": "a0d21-nghe",
        "title": "Bài nghe: Phỏng vấn thực tập với Huy",
        "note": "Nghe đoạn trao đổi giữa nhà tuyển dụng (HR) và Huy, một sinh viên CNTT đi phỏng vấn thực tập. Chú ý cách Huy kể về việc học và dùng câu hỏi lại khi không nghe rõ.",
        "lines": [
          {
            "who": "HR",
            "voice": "uk-nu",
            "text": "Good morning, Huy! Can you tell me about your IT studies?",
            "vi": "Chào buổi sáng, Huy! Em có thể kể về việc học CNTT của mình được không?"
          },
          {
            "who": "Huy",
            "voice": "us-nam",
            "text": "Good morning! I'm a second-year IT student at FPT University.",
            "vi": "Chào buổi sáng chị! Em là sinh viên CNTT năm hai tại Đại học FPT."
          },
          {
            "who": "Huy",
            "voice": "us-nam",
            "text": "Last term, I studied Python and databases. The classes weren't easy, so I studied with my friends every evening.",
            "vi": "Kỳ trước em đã học Python và cơ sở dữ liệu. Các môn đó không dễ, nên em học cùng bạn mỗi buổi tối."
          },
          {
            "who": "HR",
            "voice": "uk-nu",
            "text": "That's great. Did you work on any projects?",
            "vi": "Tuyệt lắm. Em có làm dự án nào không?"
          },
          {
            "who": "Huy",
            "voice": "us-nam",
            "text": "Yes, I did. I worked on a library app with four classmates, and I built the search feature.",
            "vi": "Có ạ. Em đã làm một ứng dụng thư viện cùng bốn bạn cùng lớp và em xây dựng tính năng tìm kiếm."
          },
          {
            "who": "HR",
            "voice": "uk-nu",
            "text": "Nice! What are your strengths and weaknesses?",
            "vi": "Tốt quá! Điểm mạnh và điểm yếu của em là gì?"
          },
          {
            "who": "Huy",
            "voice": "us-nam",
            "text": "Sorry, I didn't catch the last word. Could you repeat that, please?",
            "vi": "Xin lỗi chị, em chưa nghe rõ từ cuối. Chị có thể nhắc lại giúp em không ạ?"
          },
          {
            "who": "HR",
            "voice": "uk-nu",
            "text": "Of course! What are your strengths and weaknesses?",
            "vi": "Tất nhiên rồi! Điểm mạnh và điểm yếu của em là gì?"
          },
          {
            "who": "Huy",
            "voice": "us-nam",
            "text": "Thank you! I can write Python well, and I'm good at solving problems. For example, I fixed a big database bug in one day. My weakness is speaking English, so I practise with my friends every week.",
            "vi": "Cảm ơn chị! Em có thể viết Python tốt và em giỏi giải quyết vấn đề. Ví dụ, em đã sửa một lỗi cơ sở dữ liệu lớn trong một ngày. Điểm yếu của em là nói tiếng Anh, nên em luyện nói với bạn mỗi tuần."
          },
          {
            "who": "Huy",
            "voice": "us-nam",
            "text": "Next term, I'm going to learn web backend, and I'd like to become a backend intern at your company.",
            "vi": "Kỳ sau em dự định học lập trình web backend và em muốn trở thành thực tập sinh backend tại công ty chị."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d21-nghe-hieu",
        "title": "Nghe hiểu bài phỏng vấn của Huy (5 câu)",
        "items": [
          {
            "q": "Kỳ trước Huy đã học hai môn nào?",
            "options": [
              "Java và thiết kế web",
              "Python và cơ sở dữ liệu (databases)",
              "Kiểm thử phần mềm và SQL",
              "Tiếng Anh và lập trình di động"
            ],
            "correct": 1,
            "why": "Huy nói: 'Last term, I studied Python and databases.'"
          },
          {
            "q": "Trong dự án ứng dụng thư viện (library app), Huy đã phụ trách phần nào?",
            "options": [
              "Trang đăng nhập",
              "Kiểm thử toàn bộ ứng dụng",
              "Tính năng tìm kiếm (the search feature)",
              "Thiết kế giao diện trang chủ"
            ],
            "correct": 2,
            "why": "Huy nói: 'I worked on a library app with four classmates, and I built the search feature.'"
          },
          {
            "q": "Khi không nghe rõ từ cuối của HR, Huy đã nói gì?",
            "options": [
              "What does that mean?",
              "Could you spell that, please?",
              "Sorry, I didn't catch the last word. Could you repeat that, please?",
              "Just to confirm, right?"
            ],
            "correct": 2,
            "why": "Huy dùng đúng mẫu câu lịch sự Ngày 20 để xin nhắc lại khi lỡ nghe sót từ cuối."
          },
          {
            "q": "Huy đã làm gì để cải thiện điểm yếu nói tiếng Anh?",
            "options": [
              "Xem phim tiếng Anh mỗi tối",
              "Luyện tập cùng bạn mỗi tuần",
              "Ghi chép danh sách công việc mỗi sáng",
              "Học thêm một lớp ngữ pháp"
            ],
            "correct": 1,
            "why": "Huy nói: 'so I practise with my friends every week.'"
          },
          {
            "q": "Kế hoạch kỳ sau của Huy là gì?",
            "options": [
              "Học kiểm thử tự động",
              "Học thiết kế ứng dụng di động",
              "Học web backend và mong muốn thực tập backend",
              "Làm lại ứng dụng thư viện"
            ],
            "correct": 2,
            "why": "Huy nói: 'Next term, I'm going to learn web backend, and I'd like to become a backend intern at your company.'"
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d21-ghep",
        "title": "Ghép 6 câu khung 'My IT studies'",
        "items": [
          {
            "vi": "Kỳ trước tôi đã học thiết kế web.",
            "chips": [
              "Last term,",
              "I",
              "studied",
              "web",
              "design.",
              "study",
              "tomorrow"
            ],
            "answer": [
              "Last term,",
              "I",
              "studied",
              "web",
              "design."
            ]
          },
          {
            "vi": "Chúng tôi đã làm một dự án nhỏ cùng nhau.",
            "chips": [
              "We",
              "worked",
              "on",
              "a",
              "small",
              "project",
              "together.",
              "work",
              "in"
            ],
            "answer": [
              "We",
              "worked",
              "on",
              "a",
              "small",
              "project",
              "together."
            ]
          },
          {
            "vi": "Bạn tôi có thể thiết kế ứng dụng, nhưng tôi thì không.",
            "chips": [
              "My friend",
              "can",
              "design",
              "apps,",
              "but",
              "I",
              "can't.",
              "to",
              "doesn't"
            ],
            "answer": [
              "My friend",
              "can",
              "design",
              "apps,",
              "but",
              "I",
              "can't."
            ]
          },
          {
            "vi": "Tôi giỏi làm việc nhóm và giải quyết vấn đề.",
            "chips": [
              "I'm",
              "good",
              "at",
              "teamwork",
              "and",
              "solving",
              "problems.",
              "in",
              "solve"
            ],
            "answer": [
              "I'm",
              "good",
              "at",
              "teamwork",
              "and",
              "solving",
              "problems."
            ]
          },
          {
            "vi": "Tôi cảm thấy hồi hộp, vì vậy tôi luyện nói mỗi ngày.",
            "chips": [
              "I",
              "feel",
              "nervous,",
              "so",
              "I practise",
              "speaking",
              "every day.",
              "because",
              "practised"
            ],
            "answer": [
              "I",
              "feel",
              "nervous,",
              "so",
              "I practise",
              "speaking",
              "every day."
            ]
          },
          {
            "vi": "Kỳ sau tôi dự định xây dựng một trang web mới.",
            "chips": [
              "Next term,",
              "I'm",
              "going",
              "to",
              "build",
              "a",
              "new",
              "website.",
              "go",
              "built"
            ],
            "answer": [
              "Next term,",
              "I'm",
              "going",
              "to",
              "build",
              "a",
              "new",
              "website."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "a0d21-noi",
    "kind": "speaking",
    "title": "My IT studies — 1,5 phút",
    "goal": "Tự tin nói liền mạch bài 'My IT studies' khoảng 1,5 phút theo đúng 7 ý và trả lời được 3 câu hỏi tiếp nối của nhà tuyển dụng.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Chuẩn bị trước khi nói",
        "items": [
          "Tự điền nhanh 7 gạch đầu dòng bằng thông tin thật của chính bạn.",
          "Xem trước 5 câu trả lời mẫu cho các câu hỏi tiếp nối thường gặp.",
          "Nói trọn bài **My IT studies** (1,5 phút) và trả lời 3 câu hỏi tiếp nối ở phần ghi âm."
        ]
      },
      {
        "t": "h",
        "text": "Câu trả lời mẫu cho các câu hỏi tiếp nối"
      },
      {
        "t": "p",
        "text": "Sau khi nghe bài nói 1,5 phút, người phỏng vấn thường hỏi thêm 2–3 câu ngắn. Bạn chỉ cần trả lời **1–2 câu rõ ý**, và nhớ luôn có sẵn câu sống sót Ngày 20 nếu nghe chưa kịp."
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "Last term, I worked on a small shop website with three classmates, and I built the product page.",
            "vi": "Kỳ trước tôi đã làm một trang web bán hàng nhỏ cùng ba bạn cùng lớp và tôi xây dựng trang sản phẩm."
          },
          {
            "en": "I'm good at learning new tools quickly. For example, I learned basic Git in one weekend.",
            "vi": "Tôi giỏi học công cụ mới nhanh. Ví dụ, tôi đã học Git cơ bản trong một cuối tuần."
          },
          {
            "en": "My weakness is speaking English in front of many people, so I practise aloud every evening.",
            "vi": "Điểm yếu của tôi là nói tiếng Anh trước nhiều người, vì vậy tôi luyện đọc to mỗi tối."
          },
          {
            "en": "Next term, I'm going to study web backend and build a small database project.",
            "vi": "Kỳ sau tôi dự định học web backend và xây dựng một dự án cơ sở dữ liệu nhỏ."
          },
          {
            "en": "Sorry, I didn't catch that. Could you repeat the question, please?",
            "vi": "Xin lỗi, tôi chưa nghe rõ. Bạn có thể nhắc lại câu hỏi được không?"
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói trọn 1,5 phút không bị đứng hình",
        "items": [
          "Đặt trước mặt tờ giấy ghi đúng **7 từ khóa** (không chép nguyên câu): ==1. Year → 2. Last term → 3. Project → 4. Can / Can't → 5. Strength + example → 6. Weakness + so → 7. Plan==.",
          "Nếu lỡ nói sai một từ (ví dụ lỡ nói *study* thay vì *studied*), **đừng dừng hẳn lại** — cứ tự sửa nhẹ bằng *Sorry, studied* rồi nói tiếp.",
          "Nói với tốc độ **vừa phải, rõ âm cuối**, đừng cố nói nhanh. Ở trình độ A0, nói chậm mà rõ ý luôn ghi điểm cao hơn nói nhanh mà nuốt chữ."
        ]
      },
      {
        "t": "speak",
        "id": "a0d21-luyen-noi",
        "part": "1",
        "questions": [
          "Can you tell me about your IT studies?",
          "What project did you work on last term?",
          "What are your strengths and weaknesses?",
          "What are you going to learn next term?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d21-kiem-tra",
    "kind": "review",
    "title": "Kiểm tra chặng 3 (Ngày 15–20)",
    "goal": "Tự kiểm tra đủ 7 kỹ năng của chặng 3; đạt từ 70% ở từng phần để chắc nền tảng trước khi sang chặng 4.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Cách làm bài kiểm tra chặng 3",
        "items": [
          "Bài kiểm tra gồm **7 phần** bao trọn từ vựng, ngữ pháp, nghe điền, nghe chép, dịch câu, phát âm và nói.",
          "Mức **ĐẠT** của từng phần là **≥ 70%**.",
          "Hãy tự làm nghiêm túc, không mở lại bài cũ trong lúc làm để biết đúng lỗ hổng cần vá."
        ]
      },
      {
        "t": "h",
        "text": "Bảng tiêu chí chấm đạt (≥ 70% từng phần)"
      },
      {
        "t": "table",
        "head": [
          "Phần",
          "Số câu",
          "Đạt khi",
          "Chưa đạt thì ôn lại"
        ],
        "rows": [
          [
            "1. Từ vựng & câu sống sót",
            "8 câu",
            "≥ 6/8 câu đúng",
            "Từ vựng chặng 3 & 10 câu sống sót (Ngày 20)"
          ],
          [
            "2. Ngữ pháp chặng 3",
            "10 câu",
            "≥ 7/10 câu đúng",
            "Quá khứ đơn, can/can't, good at, because/so/but, going to, would like to"
          ],
          [
            "3. Nghe điền thông tin",
            "6 câu",
            "≥ 5/6 câu đúng",
            "Luyện nghe lại hội thoại chặng 3 & Bài 2 Ngày 21"
          ],
          [
            "4. Nghe chép chính tả",
            "5 mục",
            "≥ 4/5 mục đúng",
            "Đánh vần chữ cái (Ngày 1) & viết đúng chính tả từ IT chặng 3"
          ],
          [
            "5. Dịch Việt → Anh",
            "6 câu",
            "≥ 5/6 câu đúng",
            "Khung 7 câu ở Bài 2 Ngày 21 & mẫu câu Ngày 20"
          ],
          [
            "6. Phát âm",
            "6 câu",
            "≥ 70% (≥ 5/6 câu đạt)",
            "Bảng 6 nhóm âm ở Bài 1 Ngày 21 (/ɜː/, -ed, /ə/, trọng âm)"
          ],
          [
            "7. Nói phỏng vấn ngắn",
            "5 câu",
            "Trả lời đủ ≥ 4/5 câu rõ ý",
            "Bài 3 Ngày 21 (My IT studies & 3 câu hỏi tiếp nối)"
          ]
        ]
      },
      {
        "t": "h",
        "text": "Phần 1: Từ vựng & câu sống sót (8 câu)"
      },
      {
        "t": "mcq",
        "id": "a0d21-kt-tu-vung",
        "title": "Kiểm tra từ vựng & phát âm chặng 3 (8 câu)",
        "items": [
          {
            "q": "Bạn không nghe rõ câu hỏi trong buổi phỏng vấn và muốn nhà tuyển dụng nhắc lại. Câu nào lịch sự nhất?",
            "options": [
              "What?",
              "Could you repeat that, please?",
              "You say again.",
              "I don't listen."
            ],
            "correct": 1,
            "why": "'Could you repeat that, please?' là cách nhờ nhắc lại lịch sự và tự nhiên nhất (Ngày 20)."
          },
          {
            "q": "Trong câu 'Sorry, I didn't catch that.', từ **catch** có nghĩa là gì?",
            "options": [
              "nghe rõ / bắt kịp điều người kia vừa nói",
              "ghi chép lại toàn bộ",
              "dịch sang tiếng Việt",
              "đánh vần từng chữ cái"
            ],
            "correct": 0,
            "why": "Cụm 'I didn't catch that' có nghĩa là 'Tôi chưa nghe rõ / chưa bắt kịp ý vừa rồi'."
          },
          {
            "q": "Bạn nghe một từ mới và muốn hỏi nghĩa của nó. Bạn nói câu nào?",
            "options": [
              "How do you spell that?",
              "What does this word mean?",
              "Could you speak more slowly?",
              "Just to confirm, right?"
            ],
            "correct": 1,
            "why": "'What does X mean?' dùng để hỏi nghĩa của một từ hoặc cụm từ."
          },
          {
            "q": "Bạn muốn xác nhận lại lịch họp vào thứ Hai lúc 9 giờ sáng. Câu nào đúng?",
            "options": [
              "Could you give me an example?",
              "How do you say Monday in English?",
              "Just to confirm, the meeting is on Monday at 9 a.m., right?",
              "What does confirm mean?"
            ],
            "correct": 2,
            "why": "Mẫu 'Just to confirm, ..., right?' dùng để xác nhận lại thông tin cho chắc chắn (Ngày 20)."
          },
          {
            "q": "Từ nào có nghĩa là **làm rõ lại (cho dễ hiểu)**?",
            "options": [
              "clarify",
              "finish",
              "travel",
              "sleep"
            ],
            "correct": 0,
            "why": "**clarify** /ˈklærəfaɪ/ có nghĩa là làm rõ lại thông tin."
          },
          {
            "q": "Từ nào có nghĩa là **cải thiện** (thường dùng khi nói cách khắc phục điểm yếu)?",
            "options": [
              "confirm",
              "improve",
              "repeat",
              "check"
            ],
            "correct": 1,
            "why": "**improve** /ɪmˈpruːv/ nghĩa là cải thiện, nâng cao (ví dụ: improve my English)."
          },
          {
            "q": "Động từ nào dưới đây có đuôi **-ed** đọc là **/ɪd/**?",
            "options": [
              "worked",
              "played",
              "started",
              "watched"
            ],
            "correct": 2,
            "why": "**started** /ˈstɑːtɪd/ kết thúc bằng âm /t/ nên đuôi -ed đọc là /ɪd/. Còn worked /wɜːkt/, watched /wɒtʃt/, played /pleɪd/."
          },
          {
            "q": "Từ nào dưới đây có chứa nguyên âm dài **/ɜː/**?",
            "options": [
              "desk",
              "term",
              "test",
              "check"
            ],
            "correct": 1,
            "why": "**term** đọc là /tɜːm/ (âm /ɜː/). Ba từ còn lại đều chứa âm /e/: desk /desk/, test /test/, check /tʃek/."
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 2: Ngữ pháp chặng 3 (10 câu)"
      },
      {
        "t": "quiz",
        "id": "a0d21-kt-ngu-phap",
        "title": "Điền từ đúng ngữ pháp chặng 3 (10 câu)",
        "kind": "fill",
        "grammar": "was/were · V-ed · did/didn't · going to · would like to · can/can't · because/so/but · good at",
        "items": [
          {
            "q": "Last term, my Python classes ___ very interesting. (be)",
            "answers": [
              "were"
            ],
            "hint": "Chủ ngữ số nhiều 'classes' + quá khứ 'Last term'."
          },
          {
            "q": "Yesterday, the interview ___ at 9 a.m. (be)",
            "answers": [
              "was"
            ],
            "hint": "Chủ ngữ số ít 'the interview' + quá khứ 'Yesterday'."
          },
          {
            "q": "Last month, we ___ on a web project together. (work)",
            "answers": [
              "worked"
            ],
            "hint": "Chia động từ có quy tắc ở quá khứ đơn."
          },
          {
            "q": "Sorry, I ___ catch the last word. (phủ định quá khứ đơn)",
            "answers": [
              "didn't",
              "did not"
            ],
            "hint": "Phủ định quá khứ đơn với động từ thường: didn't + V."
          },
          {
            "q": "___ you finish the database task yesterday? (trợ động từ quá khứ)",
            "answers": [
              "Did",
              "did"
            ],
            "hint": "Câu hỏi quá khứ đơn với động từ thường bắt đầu bằng Did."
          },
          {
            "q": "Next term, I ___ learn mobile development. (be going to)",
            "answers": [
              "am going to"
            ],
            "hint": "Cấu trúc dự định: I am going to / I'm going to + V."
          },
          {
            "q": "I ___ become a software intern at your company. (would like to)",
            "answers": [
              "would like to"
            ],
            "hint": "Nói mong muốn lịch sự: would like to / 'd like to + V."
          },
          {
            "q": "I can read English, but I ___ speak fast yet. (không thể)",
            "answers": [
              "can't",
              "cannot"
            ],
            "hint": "Dạng phủ định của can."
          },
          {
            "q": "He is ___ solving logic problems. (giỏi về, 2 từ)",
            "answers": [
              "good at"
            ],
            "hint": "Cụm 'giỏi về việc gì': good at + N / V-ing."
          },
          {
            "q": "I feel nervous when I speak English, ___ I practise every day. (vì vậy)",
            "answers": [
              "so"
            ],
            "hint": "Chọn giữa because (vì), so (vì vậy), but (nhưng)."
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 3: Nghe điền thông tin (6 câu)"
      },
      {
        "t": "listen",
        "id": "a0d21-kt-nghe",
        "title": "Bài nghe kiểm tra: Ngày đầu thực tập của Mai",
        "note": "Nghe cuộc trò chuyện giữa anh David (mentor) và bạn Mai (thực tập sinh mới). Bạn có thể nghe tối đa 2 lần rồi điền 6 chỗ trống bên dưới.",
        "lines": [
          {
            "who": "David",
            "voice": "uk-nam",
            "text": "Hi, Mai! Welcome to our software team. Can you tell me a little about your IT studies?",
            "vi": "Chào Mai! Chào mừng em đến với đội phần mềm của anh. Em kể một chút về việc học CNTT của mình nhé?"
          },
          {
            "who": "Mai",
            "voice": "us-nu",
            "text": "Thank you, David. I'm a third-year IT student at FPT University.",
            "vi": "Cảm ơn anh David. Em là sinh viên CNTT năm ba tại Đại học FPT."
          },
          {
            "who": "David",
            "voice": "uk-nam",
            "text": "Nice! What did you study last term?",
            "vi": "Tốt quá! Kỳ trước em đã học gì?"
          },
          {
            "who": "Mai",
            "voice": "us-nu",
            "text": "Last term, I studied Java and databases. I also worked on a food delivery website with three friends.",
            "vi": "Kỳ trước em đã học Java và cơ sở dữ liệu. Em cũng đã làm một trang web giao đồ ăn cùng ba người bạn."
          },
          {
            "who": "David",
            "voice": "uk-nam",
            "text": "Sounds great! What can you do well, and what would you like to improve?",
            "vi": "Nghe tuyệt đấy! Em làm tốt việc gì và em muốn cải thiện điều gì?"
          },
          {
            "who": "Mai",
            "voice": "us-nu",
            "text": "I can write Java and SQL, and I'm good at testing apps. My weakness is speaking English in meetings, so I'm going to practise every morning.",
            "vi": "Em có thể viết Java và SQL, và em giỏi kiểm thử ứng dụng. Điểm yếu của em là nói tiếng Anh trong cuộc họp, nên em dự định luyện tập mỗi buổi sáng."
          },
          {
            "who": "David",
            "voice": "uk-nam",
            "text": "Don't worry! Sometimes I speak fast, so please ask me to repeat or clarify. Our team meeting is on Tuesday at ten o'clock.",
            "vi": "Đừng lo! Đôi khi anh nói hơi nhanh, nên em cứ bảo anh nhắc lại hoặc làm rõ nhé. Cuộc họp nhóm của chúng ta vào thứ Ba lúc mười giờ."
          },
          {
            "who": "Mai",
            "voice": "us-nu",
            "text": "Got it! Just to confirm, the team meeting is on Tuesday at ten o'clock, right? Thank you very much!",
            "vi": "Em hiểu rồi ạ! Xác nhận lại, cuộc họp nhóm vào thứ Ba lúc mười giờ đúng không ạ? Cảm ơn anh rất nhiều!"
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d21-kt-nghe-dien",
        "title": "Điền từ còn thiếu theo bài nghe (6 câu)",
        "kind": "fill",
        "items": [
          {
            "q": "Mai is a ___ IT student at FPT University.",
            "answers": [
              "third-year",
              "third year",
              "3rd-year",
              "3rd year"
            ],
            "hint": "Sinh viên năm mấy?"
          },
          {
            "q": "Last term, she studied ___ and databases.",
            "answers": [
              "Java",
              "java"
            ],
            "hint": "Tên một ngôn ngữ lập trình."
          },
          {
            "q": "She worked on a food delivery ___ with three friends.",
            "answers": [
              "website"
            ],
            "hint": "Một từ tiếng Anh chỉ trang web."
          },
          {
            "q": "She is good at ___ apps.",
            "answers": [
              "testing"
            ],
            "hint": "Dạng V-ing của động từ kiểm thử."
          },
          {
            "q": "She is going to practise speaking English every ___.",
            "answers": [
              "morning"
            ],
            "hint": "Buổi nào trong ngày?"
          },
          {
            "q": "The team meeting is on ___ at ten o'clock.",
            "answers": [
              "Tuesday",
              "tuesday"
            ],
            "hint": "Thứ mấy trong tuần?"
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 4: Nghe chép chính tả (5 mục)"
      },
      {
        "t": "dictation",
        "id": "a0d21-kt-chep",
        "title": "Nghe và gõ lại chính xác (5 mục)",
        "items": [
          {
            "label": "Mục 1 — Đánh vần từ IT",
            "spell": "D, A, T, A, B, A, S, E",
            "answer": "DATABASE",
            "alt": [
              "database",
              "Database"
            ]
          },
          {
            "label": "Mục 2 — Đánh vần từ Ngày 20",
            "spell": "C, L, A, R, I, F, Y",
            "answer": "CLARIFY",
            "alt": [
              "clarify",
              "Clarify"
            ]
          },
          {
            "label": "Mục 3 — Câu quá khứ đơn",
            "spell": "I worked on a web project.",
            "answer": "I worked on a web project.",
            "alt": [
              "I worked on a web project"
            ]
          },
          {
            "label": "Mục 4 — Câu kế hoạch (going to)",
            "spell": "I am going to learn Python.",
            "answer": "I am going to learn Python.",
            "alt": [
              "I am going to learn Python",
              "I'm going to learn Python.",
              "I'm going to learn Python"
            ]
          },
          {
            "label": "Mục 5 — Câu sống sót Ngày 20",
            "spell": "Could you repeat that, please?",
            "answer": "Could you repeat that, please?",
            "alt": [
              "Could you repeat that, please",
              "Could you repeat that please?",
              "Could you repeat that please"
            ]
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 5: Dịch Việt → Anh (6 câu)"
      },
      {
        "t": "quiz",
        "id": "a0d21-kt-dich",
        "title": "Dịch sang tiếng Anh đúng ngữ pháp (6 câu)",
        "kind": "translate",
        "items": [
          {
            "q": "Kỳ trước tôi đã học Java.",
            "answers": [
              "Last term, I studied Java.",
              "Last term I studied Java.",
              "I studied Java last term.",
              "Last term, I learned Java.",
              "Last term I learned Java.",
              "I learned Java last term.",
              "Last term, I learnt Java.",
              "Last term I learnt Java.",
              "I learnt Java last term."
            ],
            "hint": "Dùng 'Last term' + quá khứ đơn của study / learn."
          },
          {
            "q": "Tôi có thể viết code, nhưng tôi không thể thiết kế website.",
            "answers": [
              "I can write code, but I can't design websites.",
              "I can write code, but I cannot design websites.",
              "I can code, but I can't design websites.",
              "I can code, but I cannot design websites.",
              "I can write code, but I can't design a website.",
              "I can write code, but I cannot design a website.",
              "I can code, but I can't design a website.",
              "I can code, but I cannot design a website."
            ],
            "hint": "Dùng can ... , but ... can't ..."
          },
          {
            "q": "Tôi giỏi làm việc nhóm.",
            "answers": [
              "I'm good at teamwork.",
              "I am good at teamwork."
            ],
            "hint": "Dùng cấu trúc 'be good at + N'."
          },
          {
            "q": "Kỳ sau tôi dự định học SQL.",
            "answers": [
              "Next term, I'm going to learn SQL.",
              "Next term I'm going to learn SQL.",
              "Next term, I am going to learn SQL.",
              "Next term I am going to learn SQL.",
              "I'm going to learn SQL next term.",
              "I am going to learn SQL next term.",
              "Next term, I'm going to study SQL.",
              "Next term I'm going to study SQL.",
              "Next term, I am going to study SQL.",
              "Next term I am going to study SQL.",
              "I'm going to study SQL next term.",
              "I am going to study SQL next term."
            ],
            "hint": "Dùng 'Next term' + 'be going to + V'."
          },
          {
            "q": "Tôi muốn trở thành một lập trình viên.",
            "answers": [
              "I'd like to be a developer.",
              "I would like to be a developer.",
              "I'd like to become a developer.",
              "I would like to become a developer.",
              "I want to be a developer.",
              "I want to become a developer."
            ],
            "hint": "Dùng 'I would like to / I'd like to + be / become + a developer.'"
          },
          {
            "q": "Xin lỗi, bạn có thể nhắc lại điều đó được không?",
            "answers": [
              "Sorry, could you repeat that?",
              "Sorry, could you repeat that, please?",
              "Sorry, could you repeat that please?",
              "Sorry, can you repeat that?",
              "Sorry, can you repeat that, please?",
              "Sorry, can you repeat that please?",
              "Sorry, could you say that again?",
              "Sorry, could you say that again, please?",
              "Sorry, could you say that again please?",
              "Sorry, can you say that again?",
              "Sorry, can you say that again, please?",
              "Sorry, can you say that again please?"
            ],
            "hint": "Câu sống sót Ngày 20: Sorry, could you ...?"
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 6: Kiểm tra phát âm (6 câu)"
      },
      {
        "t": "phatam",
        "id": "a0d21-kt-phat-am",
        "title": "Đọc chuẩn 6 câu tổng hợp chặng 3",
        "note": "Đọc rõ từng câu để máy chấm. Đạt từ 70% trở lên (ít nhất 5/6 câu xanh) là vượt qua phần này.",
        "items": [
          {
            "text": "Last term I studied software testing.",
            "ipa": "lɑːst tɜːm aɪ stʌdid sɒftweə testɪŋ",
            "vi": "Kỳ trước tôi đã học kiểm thử phần mềm."
          },
          {
            "text": "We finished our project on Friday.",
            "ipa": "wiː fɪnɪʃt aʊə prɒdʒekt ɒn fraɪdeɪ",
            "vi": "Chúng tôi đã hoàn thành dự án vào thứ Sáu."
          },
          {
            "text": "I can write basic Python code.",
            "ipa": "aɪ kən raɪt beɪsɪk paɪθən kəʊd",
            "vi": "Tôi có thể viết code Python cơ bản."
          },
          {
            "text": "I'm going to improve my English.",
            "ipa": "aɪm ɡəʊɪŋ tuː ɪmpruːv maɪ ɪŋɡlɪʃ",
            "vi": "Tôi dự định cải thiện tiếng Anh của mình."
          },
          {
            "text": "Sorry, I didn't catch that.",
            "ipa": "sɒri aɪ dɪdnt kætʃ ðæt",
            "vi": "Xin lỗi, tôi chưa nghe rõ điều đó."
          },
          {
            "text": "What does this word mean?",
            "ipa": "wɒt dʌz ðɪs wɜːd miːn",
            "vi": "Từ này có nghĩa là gì?"
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 7: Kiểm tra nói phỏng vấn ngắn (5 câu)"
      },
      {
        "t": "speak",
        "id": "a0d21-kt-noi",
        "part": "1",
        "questions": [
          "What did you study last term?",
          "What project did you work on at university?",
          "What skills can you use well in IT?",
          "What is your weakness, and what do you do to improve?",
          "What would you like to learn this year?"
        ],
        "muc": "a0"
      },
      {
        "t": "note",
        "title": "Mẹo tự đánh giá sau khi hoàn thành kiểm tra",
        "items": [
          "Nếu cả 7 phần đều đạt **≥ 70%**, chúc mừng bạn đã hoàn thành trọn vẹn chặng 3 và đã biết kể về việc học CNTT, dự án, kỹ năng, điểm mạnh/yếu và kế hoạch bằng tiếng Anh!",
          "Nếu có phần nào dưới 70%, chỉ cần mở lại đúng phần ghi ở cột **Chưa đạt thì ôn lại** phía trên, làm lại thêm một lượt là vững ngay."
        ]
      }
    ]
  }
];
