/**
 * Tiếng Anh Nền tảng A0 — Ngày 28. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_28: Lesson[] = [
  {
    "id": "a0d28-on-am",
    "kind": "vocab",
    "title": "Tổng ôn 18 nhóm âm",
    "goal": "Ôn trọn bộ 18 nhóm phát âm và ngữ điệu của khoá A0 để đọc chuẩn, rõ âm cuối và tự tin trước khi thi cuối khoá.",
    "minutes": 9,
    "blocks": [
      {
        "t": "recap",
        "title": "Hôm nay là ngày về đích!",
        "items": [
          "Nhìn lại đầy đủ **18 nhóm âm và ngữ điệu** bạn đã chinh phục từ Ngày 1 đến Ngày 27.",
          "Soát lại những lỗi phát âm người Việt hay mắc nhất trước khi bước vào bài phỏng vấn và bài thi.",
          "Luyện đọc 10 câu tổng hợp có máy chấm phát âm."
        ]
      },
      {
        "t": "h",
        "text": "Bảng tổng ôn 18 nhóm âm khoá Nền tảng A0"
      },
      {
        "t": "p",
        "text": "Tất cả phiên âm dưới đây theo chuẩn **Anh-Anh** (British RP). Khi ôn, bạn đọc to từng ví dụ, chú ý ==âm cuối== và ==dấu nhấn trọng âm== (**ˈ** đứng trước âm tiết đọc mạnh hơn)."
      },
      {
        "t": "table",
        "head": [
          "STT",
          "Nhóm âm (Ngày)",
          "Ví dụ & IPA",
          "Điểm cần nhớ"
        ],
        "rows": [
          [
            "1",
            "Tên chữ cái (Ngày 1)",
            "Z /zed/, A /eɪ/",
            "Chữ Z đọc /zed/, không đọc ~~dét~~"
          ],
          [
            "2",
            "Âm cuối /t/ /v/ /ks/ /n/ /lv/ (Ngày 2)",
            "five /faɪv/, twelve /twelv/",
            "Bật rõ âm cuối, không nuốt thành ~~phai~~"
          ],
          [
            "3",
            "Âm /θ/ và /ð/ (Ngày 3)",
            "three /θriː/, this /ðɪs/",
            "Đặt đầu lưỡi giữa hai răng, không đọc ~~thờ-ri~~ hay ~~dít~~"
          ],
          [
            "4",
            "Âm /s/ và /ʃ/ (Ngày 4)",
            "software /ˈsɒftweə/, English /ˈɪŋɡlɪʃ/",
            "/ʃ/ chu môi tròn như gọi suỵt"
          ],
          [
            "5",
            "Âm /ɪ/ và /iː/ (Ngày 5)",
            "live /lɪv/, meet /miːt/",
            "/ɪ/ ngắn dứt khoát; /iː/ kéo dài và căng miệng"
          ],
          [
            "6",
            "Âm /r/–/l/ & đuôi -s số nhiều (Ngày 6)",
            "read /riːd/, like /laɪk/, books /bʊks/",
            "Đuôi -s đọc /s/, /z/ hoặc /ɪz/ tuỳ âm cuối"
          ],
          [
            "7",
            "Trọng âm số 13–19 và 30–90 (Ngày 8)",
            "thirteen /ˌθɜːˈtiːn/, thirty /ˈθɜːti/",
            "-teen nhấn âm cuối; -ty nhấn âm đầu"
          ],
          [
            "8",
            "Đuôi -s/-es động từ ngôi 3 (Ngày 9)",
            "goes /ɡəʊz/, watches /ˈwɒtʃɪz/",
            "Nhớ thêm âm đuôi khi chủ ngữ là he / she / it"
          ],
          [
            "9",
            "Ngữ điệu câu hỏi (Ngày 10)",
            "Where do you live? ↘ / Do you like coffee? ↗",
            "Câu hỏi Wh- xuống giọng cuối câu; Yes-No lên giọng"
          ],
          [
            "10",
            "Âm /æ/ và /e/ (Ngày 11)",
            "bag /bæɡ/, desk /desk/",
            "/æ/ giữ miệng mở rộng như khi nói a nhưng phát ra âm e"
          ],
          [
            "11",
            "Âm /f/, /v/ và /w/ (Ngày 12)",
            "floor /flɔː/, visit /ˈvɪzɪt/, work /wɜːk/",
            "/f/, /v/ răng trên chạm môi dưới; /w/ chu tròn môi"
          ],
          [
            "12",
            "Nối âm tự nhiên (Ngày 13)",
            "an intern /ən‿ˈɪntɜːn/",
            "Nối phụ âm cuối từ trước với nguyên âm đầu từ sau"
          ],
          [
            "13",
            "Âm /ɜː/ (Ngày 15)",
            "work /wɜːk/, first /fɜːst/",
            "Kéo dài âm ơ, không đọc thành ~~uốc~~ hay ~~phớt~~"
          ],
          [
            "14",
            "Đuôi -ed quá khứ (Ngày 16)",
            "worked /wɜːkt/, lived /lɪvd/, started /ˈstɑːtɪd/",
            "Chỉ đọc /ɪd/ sau âm /t/ và /d/; không đọc ~~wốc-kịt~~"
          ],
          [
            "15",
            "Âm yếu /ə/ (Ngày 17)",
            "about /əˈbaʊt/, developer /dɪˈveləpə/",
            "Âm không nhấn lướt nhẹ thành /ə/ để nói tự nhiên"
          ],
          [
            "16",
            "Trọng âm từ IT (Ngày 18)",
            "database /ˈdeɪtəbeɪs/, developer /dɪˈveləpə/",
            "Đọc đúng trọng âm để đồng nghiệp nước ngoài hiểu ngay"
          ],
          [
            "17",
            "Ngắt cụm khi nói câu dài (Ngày 22–26)",
            "I study IT / at FPT University / in Hanoi.",
            "Nghỉ nhẹ theo cụm nghĩa, không đọc đều đều từng chữ"
          ],
          [
            "18",
            "Ngữ điệu thái độ lịch sự (Ngày 20, 27)",
            "I see your point, / but I suggest...",
            "Hạ giọng nhẹ nhàng, tránh gắt khi hỏi lại hoặc góp ý"
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi hay nhầm cần tránh khi thi nói và phỏng vấn",
        "items": [
          "Nuốt đuôi **-ed** hoặc đọc sai: ~~worked = wốc-kịt~~ → đúng là **/wɜːkt/**; ~~fixed = phích-sịt~~ → đúng là **/fɪkst/**.",
          "Nhầm trọng âm từ IT: ~~de-ve-LO-per~~ → đúng là **de-VE-lo-per** (/dɪˈveləpə/); ~~da-ta-BASE~~ → đúng là **DA-ta-base** (/ˈdeɪtəbeɪs/).",
          "Đọc ngang phè câu hỏi Yes-No: nhớ **lên giọng** nhẹ ở cuối câu để nghe tự nhiên và thân thiện."
        ]
      },
      {
        "t": "phatam",
        "id": "a0d28-phat-am",
        "title": "Luyện phát âm tổng hợp 18 nhóm âm",
        "note": "Đọc chậm rãi, rõ âm cuối và đúng trọng âm. Nghe lại sau mỗi câu để tự sửa.",
        "items": [
          {
            "text": "Hello, my name starts with Z.",
            "ipa": "hələʊ maɪ neɪm stɑːts wɪð zed",
            "vi": "Xin chào, tên tôi bắt đầu bằng chữ Z."
          },
          {
            "text": "She works as a software engineer.",
            "ipa": "ʃiː wɜːks æz ə sɒftweə endʒɪnɪə",
            "vi": "Cô ấy làm kỹ sư phần mềm."
          },
          {
            "text": "There are thirteen desks in this room.",
            "ipa": "ðeə ɑː θɜːtiːn desks ɪn ðɪs ruːm",
            "vi": "Có mười ba cái bàn trong căn phòng này."
          },
          {
            "text": "The meeting starts at nine thirty.",
            "ipa": "ðə miːtɪŋ stɑːts æt naɪn θɜːti",
            "vi": "Cuộc họp bắt đầu lúc chín giờ ba mươi."
          },
          {
            "text": "I fixed a bug in the database.",
            "ipa": "aɪ fɪkst ə bʌɡ ɪn ðə deɪtəbeɪs",
            "vi": "Tôi đã sửa một lỗi trong cơ sở dữ liệu."
          },
          {
            "text": "I worked with five developers last week.",
            "ipa": "aɪ wɜːkt wɪð faɪv dɪveləpəz lɑːst wiːk",
            "vi": "Tuần trước tôi đã làm việc với năm lập trình viên."
          },
          {
            "text": "I want to speak English very well.",
            "ipa": "aɪ wɒnt tuː spiːk ɪŋɡlɪʃ veri wel",
            "vi": "Tôi muốn nói tiếng Anh thật tốt."
          },
          {
            "text": "My bag is on the desk.",
            "ipa": "maɪ bæɡ ɪz ɒn ðə desk",
            "vi": "Cái cặp của tôi ở trên bàn."
          },
          {
            "text": "Could you repeat that more slowly, please?",
            "ipa": "kʊd juː rɪpiːt ðæt mɔː sləʊli pliːz",
            "vi": "Bạn có thể nhắc lại chậm hơn một chút được không?"
          },
          {
            "text": "I see your point, but I suggest option two.",
            "ipa": "aɪ siː jɔː pɔɪnt bʌt aɪ sədʒest ɒpʃən tuː",
            "vi": "Tôi hiểu ý của bạn, nhưng tôi đề xuất phương án hai."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d28-mau-cau",
    "kind": "conversation",
    "title": "Ghép bài phỏng vấn đầy đủ",
    "goal": "Nắm trọn trình tự 8 bước của một buổi phỏng vấn thực tập IT 10 phút, nghe hiểu và ghép được các câu trả lời hoàn chỉnh.",
    "minutes": 12,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài này",
        "items": [
          "Nắm khung **8 bước** của một buổi phỏng vấn thực tập IT 10 phút.",
          "Đọc và phân tích một buổi phỏng vấn mẫu trọn vẹn từ chào hỏi đến kết thúc.",
          "Nghe một buổi phỏng vấn thực tập khác và làm bài nghe hiểu, ghép câu."
        ]
      },
      {
        "t": "h",
        "text": "Trình tự buổi phỏng vấn thực tập IT (10 phút)"
      },
      {
        "t": "table",
        "head": [
          "Bước",
          "Nội dung",
          "Mẫu câu gợi ý"
        ],
        "rows": [
          [
            "1. Chào hỏi",
            "Tạo thiện cảm đầu buổi",
            "Good morning. Nice to meet you."
          ],
          [
            "2. Tự giới thiệu",
            "Tên, tuổi, quê, ngành học, mục tiêu",
            "My name is... I'm a third-year IT student at..."
          ],
          [
            "3. Dự án & kỹ năng",
            "Ngôn ngữ lập trình và việc đã làm",
            "I can use Java and SQL. Last semester, my team made..."
          ],
          [
            "4. Điểm mạnh / yếu",
            "Thành thật + cho thấy đang cải thiện",
            "My strength is... My weakness is..., but I'm working on it."
          ],
          [
            "5. Vì sao ứng tuyển",
            "Lý do chọn công ty phần mềm này",
            "I like your software projects. I want to learn from real developers."
          ],
          [
            "6. Câu hỏi tình huống",
            "Cách hỏi lại, làm rõ yêu cầu, xử lý việc gấp",
            "First, I message my colleague to clarify the requirements."
          ],
          [
            "7. Hỏi lại nhà tuyển dụng",
            "Thể hiện sự quan tâm nghiêm túc",
            "What programming language does the intern team use?"
          ],
          [
            "8. Kết thúc",
            "Cảm ơn lịch sự và chào tạm biệt",
            "Thank you very much for your time today. Goodbye!"
          ]
        ]
      },
      {
        "t": "dialogue",
        "title": "Hội thoại mẫu: Phỏng vấn thực tập lập trình viên (18 lượt)",
        "lines": [
          {
            "who": "Ms. Lan (HR)",
            "role": "a",
            "text": "Good morning, Minh. Nice to meet you. Welcome to our office.",
            "vi": "Chào buổi sáng, Minh. Rất vui được gặp bạn. Chào mừng bạn đến văn phòng chúng tôi."
          },
          {
            "who": "Minh (Ứng viên)",
            "role": "b",
            "text": "Good morning, Ms. Lan. Nice to meet you, too. Thank you.",
            "vi": "Chào buổi sáng chị Lan. Em cũng rất vui được gặp chị. Em cảm ơn chị."
          },
          {
            "who": "Ms. Lan (HR)",
            "role": "a",
            "text": "First, can you introduce yourself, please?",
            "vi": "Đầu tiên, bạn có thể tự giới thiệu về bản thân được không?"
          },
          {
            "who": "Minh (Ứng viên)",
            "role": "b",
            "text": "Sure. My name is Minh. I'm twenty years old, and I'm from Da Nang. I'm a third-year IT student at FPT University. I want to be a software developer.",
            "vi": "Vâng ạ. Em tên là Minh. Em 20 tuổi, quê ở Đà Nẵng. Em là sinh viên CNTT năm ba tại Đại học FPT. Em muốn trở thành lập trình viên phần mềm."
          },
          {
            "who": "Ms. Lan (HR)",
            "role": "a",
            "text": "Great. What programming languages can you use?",
            "vi": "Tuyệt vời. Bạn có thể sử dụng những ngôn ngữ lập trình nào?"
          },
          {
            "who": "Minh (Ứng viên)",
            "role": "b",
            "text": "I can use Java and SQL quite well, and I can use Python a little. I also use GitHub for my school projects.",
            "vi": "Em có thể dùng Java và SQL khá tốt, và dùng Python một chút. Em cũng dùng GitHub cho các dự án ở trường."
          },
          {
            "who": "Ms. Lan (HR)",
            "role": "a",
            "text": "Can you tell me about a project from last semester?",
            "vi": "Bạn có thể kể cho tôi nghe về một dự án ở học kỳ trước không?"
          },
          {
            "who": "Minh (Ứng viên)",
            "role": "b",
            "text": "Yes. Last semester, my team made a small website for students. First, I designed the database. Then, I wrote the API in Java and fixed bugs with my team.",
            "vi": "Vâng ạ. Học kỳ trước, nhóm em đã làm một trang web nhỏ cho sinh viên. Đầu tiên em thiết kế cơ sở dữ liệu. Sau đó em viết API bằng Java và sửa lỗi cùng nhóm."
          },
          {
            "who": "Ms. Lan (HR)",
            "role": "a",
            "text": "That's great. What is your strength, and what is your weakness?",
            "vi": "Rất tốt. Điểm mạnh và điểm yếu của bạn là gì?"
          },
          {
            "who": "Minh (Ứng viên)",
            "role": "b",
            "text": "My strength is that I'm a quick learner and a team player. My weakness is public speaking because I'm a little shy, but I'm working on it every week.",
            "vi": "Điểm mạnh của em là học nhanh và làm việc nhóm tốt. Điểm yếu của em là nói trước đám đông vì em hơi ngại, nhưng em đang cải thiện mỗi tuần."
          },
          {
            "who": "Ms. Lan (HR)",
            "role": "a",
            "text": "Why do you want to join our company as an intern?",
            "vi": "Tại sao bạn muốn gia nhập công ty chúng tôi với vị trí thực tập sinh?"
          },
          {
            "who": "Minh (Ứng viên)",
            "role": "b",
            "text": "I like your software projects very much. I want to learn from real developers and work on real projects here.",
            "vi": "Em rất thích các dự án phần mềm của công ty mình. Em muốn học hỏi từ các lập trình viên thực tế và làm các dự án thật ở đây."
          },
          {
            "who": "Ms. Lan (HR)",
            "role": "a",
            "text": "What do you do when a task is urgent and the requirements are not clear?",
            "vi": "Bạn làm gì khi một nhiệm vụ rất gấp nhưng yêu cầu chưa rõ ràng?"
          },
          {
            "who": "Minh (Ứng viên)",
            "role": "b",
            "text": "First, I message or call my colleague to clarify the requirements. I ask, 'Just to confirm, this is the top priority and I finish it by Friday, right?' Then I start the work early.",
            "vi": "Đầu tiên em nhắn tin hoặc gọi cho đồng nghiệp để làm rõ yêu cầu. Em hỏi: 'Xác nhận lại một chút, đây là ưu tiên hàng đầu và em hoàn thành trước thứ Sáu đúng không ạ?' Sau đó em bắt tay vào làm sớm."
          },
          {
            "who": "Ms. Lan (HR)",
            "role": "a",
            "text": "Good answer. Do you have any questions for me?",
            "vi": "Câu trả lời rất tốt. Bạn có câu hỏi nào cho tôi không?"
          },
          {
            "who": "Minh (Ứng viên)",
            "role": "b",
            "text": "Yes, I do. What programming language does the intern team use? And when does the internship start?",
            "vi": "Dạ có ạ. Nhóm thực tập sinh dùng ngôn ngữ lập trình nào ạ? Và khi nào kỳ thực tập bắt đầu ạ?"
          },
          {
            "who": "Ms. Lan (HR)",
            "role": "a",
            "text": "The team uses Java and Python, and the internship starts next month. We are going to reply by email next Friday.",
            "vi": "Nhóm dùng Java và Python, và kỳ thực tập bắt đầu vào tháng sau. Chúng tôi sẽ phản hồi qua email vào thứ Sáu tuần tới."
          },
          {
            "who": "Minh (Ứng viên)",
            "role": "b",
            "text": "Thank you very much for your time today, Ms. Lan. Goodbye!",
            "vi": "Em cảm ơn chị Lan rất nhiều vì đã dành thời gian hôm nay. Chào chị ạ!"
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d28-nghe",
        "title": "Bài nghe: Buổi phỏng vấn thực tập kiểm thử phần mềm",
        "note": "Nghe 2 lần không nhìn chữ trước, rồi trả lời 5 câu hỏi bên dưới.",
        "lines": [
          {
            "who": "Mr. Nam",
            "voice": "uk-nam",
            "text": "Good afternoon, Linh. Nice to meet you. Can you introduce yourself?",
            "vi": "Chào buổi chiều, Linh. Rất vui được gặp bạn. Bạn có thể tự giới thiệu bản thân không?"
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "Good afternoon, Mr. Nam. My name is Linh. I'm twenty-one years old, and I live in Ho Chi Minh City. I'm a third-year IT student, and I want to be a software tester.",
            "vi": "Chào buổi chiều anh Nam. Em tên là Linh. Em 21 tuổi và sống ở Thành phố Hồ Chí Minh. Em là sinh viên CNTT năm ba và muốn trở thành người kiểm thử phần mềm."
          },
          {
            "who": "Mr. Nam",
            "voice": "uk-nam",
            "text": "Why do you want to be a tester?",
            "vi": "Tại sao bạn muốn làm kiểm thử phần mềm?"
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "Because I'm very careful and patient. I like to test websites and check for bugs.",
            "vi": "Vì em rất cẩn thận và kiên nhẫn. Em thích kiểm thử các trang web và kiểm tra lỗi."
          },
          {
            "who": "Mr. Nam",
            "voice": "uk-nam",
            "text": "Can you tell me about a project you did last year?",
            "vi": "Bạn có thể kể về một dự án bạn đã làm năm ngoái không?"
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "Last year, I tested a small website with two friends. I checked every page and wrote a list of twelve bugs for the developers.",
            "vi": "Năm ngoái em đã kiểm thử một trang web nhỏ cùng hai người bạn. Em kiểm tra từng trang và viết danh sách 12 lỗi cho các lập trình viên."
          },
          {
            "who": "Mr. Nam",
            "voice": "uk-nam",
            "text": "What is your weakness?",
            "vi": "Điểm yếu của bạn là gì?"
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "My weakness is English communication. Sometimes I speak slowly, so I study English every evening. I'm working on it.",
            "vi": "Điểm yếu của em là giao tiếp tiếng Anh. Đôi khi em nói chậm nên em học tiếng Anh mỗi tối. Em đang cải thiện điều đó."
          },
          {
            "who": "Mr. Nam",
            "voice": "uk-nam",
            "text": "Do you have any questions for us?",
            "vi": "Bạn có câu hỏi nào cho chúng tôi không?"
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "Yes, I do. How many people are there in the team, and what time does work start?",
            "vi": "Dạ có ạ. Nhóm có bao nhiêu người và mấy giờ bắt đầu làm việc ạ?"
          },
          {
            "who": "Mr. Nam",
            "voice": "uk-nam",
            "text": "There are six people in the team. Work starts at eight thirty, from Monday to Friday. Thank you for your time today, Linh.",
            "vi": "Nhóm có sáu người. Công việc bắt đầu lúc 8 giờ 30, từ thứ Hai đến thứ Sáu. Cảm ơn bạn đã dành thời gian hôm nay, Linh."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "Thank you very much, Mr. Nam. Goodbye!",
            "vi": "Em cảm ơn anh Nam rất nhiều. Chào anh ạ!"
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d28-nghe-hieu",
        "title": "Nghe hiểu buổi phỏng vấn của Linh",
        "items": [
          {
            "q": "Linh muốn làm công việc gì?",
            "options": [
              "Software developer",
              "Software tester",
              "English teacher",
              "Project manager"
            ],
            "correct": 1,
            "why": "Linh nói: 'I want to be a software tester' (Tôi muốn làm người kiểm thử phần mềm)."
          },
          {
            "q": "Điểm mạnh nào giúp Linh hợp với vị trí này?",
            "options": [
              "Cẩn thận và kiên nhẫn",
              "Sáng tạo và vui tính",
              "Tự tin và nói nhanh",
              "Thích du lịch và nấu ăn"
            ],
            "correct": 0,
            "why": "Linh nói: 'Because I'm very careful and patient'."
          },
          {
            "q": "Trong dự án năm ngoái, Linh đã viết danh sách bao nhiêu lỗi?",
            "options": [
              "2 lỗi",
              "6 lỗi",
              "12 lỗi",
              "21 lỗi"
            ],
            "correct": 2,
            "why": "Linh nói: 'I checked every page and wrote a list of twelve bugs for the developers'."
          },
          {
            "q": "Điểm yếu của Linh là gì?",
            "options": [
              "Viết code chậm",
              "Đi làm muộn",
              "Làm việc nhóm",
              "Giao tiếp tiếng Anh"
            ],
            "correct": 3,
            "why": "Linh nói: 'My weakness is English communication'."
          },
          {
            "q": "Nhóm có mấy người và bắt đầu làm việc lúc mấy giờ?",
            "options": [
              "5 người, 8:00",
              "6 người, 8:30",
              "6 người, 9:00",
              "8 người, 8:30"
            ],
            "correct": 1,
            "why": "Mr. Nam nói: 'There are six people in the team. Work starts at eight thirty'."
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d28-ghep",
        "title": "Ghép 6 câu trả lời phỏng vấn chuẩn",
        "items": [
          {
            "vi": "Tôi là sinh viên CNTT năm ba tại Đại học FPT.",
            "chips": [
              "student",
              "at",
              "FPT",
              "I'm",
              "IT",
              "University.",
              "a",
              "third-year",
              "an",
              "in"
            ],
            "answer": [
              "I'm",
              "a",
              "third-year",
              "IT",
              "student",
              "at",
              "FPT",
              "University."
            ]
          },
          {
            "vi": "Tôi có thể dùng Java khá tốt.",
            "chips": [
              "Java",
              "use",
              "well.",
              "I",
              "can",
              "quite",
              "to",
              "good"
            ],
            "answer": [
              "I",
              "can",
              "use",
              "Java",
              "quite",
              "well."
            ]
          },
          {
            "vi": "Học kỳ trước, tôi đã thiết kế cơ sở dữ liệu và sửa lỗi.",
            "chips": [
              "database",
              "designed",
              "I",
              "and",
              "Last",
              "bugs.",
              "semester,",
              "the",
              "fixed",
              "design",
              "fix"
            ],
            "answer": [
              "Last",
              "semester,",
              "I",
              "designed",
              "the",
              "database",
              "and",
              "fixed",
              "bugs."
            ]
          },
          {
            "vi": "Điểm yếu của tôi là nói trước đám đông, nhưng tôi đang cải thiện nó.",
            "chips": [
              "weakness",
              "working",
              "but",
              "My",
              "speaking,",
              "is",
              "it.",
              "public",
              "I'm",
              "on",
              "so",
              "at"
            ],
            "answer": [
              "My",
              "weakness",
              "is",
              "public",
              "speaking,",
              "but",
              "I'm",
              "working",
              "on",
              "it."
            ]
          },
          {
            "vi": "Tôi hiểu ý của bạn, nhưng tôi đề xuất phương án hai.",
            "chips": [
              "suggest",
              "your",
              "I",
              "option",
              "see",
              "point,",
              "but",
              "I",
              "two.",
              "agree",
              "for"
            ],
            "answer": [
              "I",
              "see",
              "your",
              "point,",
              "but",
              "I",
              "suggest",
              "option",
              "two."
            ]
          },
          {
            "vi": "Bạn vui lòng làm rõ yêu cầu này được không?",
            "chips": [
              "clarify",
              "you",
              "requirement,",
              "Could",
              "this",
              "please?",
              "do",
              "these"
            ],
            "answer": [
              "Could",
              "you",
              "clarify",
              "this",
              "requirement,",
              "please?"
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "a0d28-noi",
    "kind": "speaking",
    "title": "Phỏng vấn thử 5 phút",
    "goal": "Tự phỏng vấn thử trọn vẹn 8 câu hỏi thực tập IT trong 5 phút bằng cách bấm giờ, ghi âm và tự nghe lại.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Chuẩn bị trước khi bấm giờ",
        "items": [
          "Bạn sẽ trả lời **8 câu hỏi phỏng vấn** theo đúng trình tự một buổi phỏng vấn thực tập IT thật.",
          "Mỗi câu chỉ cần trả lời **2–4 câu ngắn**, rõ ý, đúng thì, không cần dùng từ khó.",
          "Áp dụng quy trình **Hẹn giờ → Ghi âm → Nghe lại** để tự phát hiện lỗi."
        ]
      },
      {
        "t": "note",
        "title": "Mẹo tự luyện phỏng vấn hiệu quả tại nhà",
        "items": [
          "**Bước 1 — Đặt hẹn giờ 5 phút**: Bấm đồng hồ trên điện thoại và trả lời liền mạch cả 8 câu, không dừng giữa chừng để tra từ điển.",
          "**Bước 2 — Ghi âm lại**: Thu âm toàn bộ lượt nói của bạn (điện thoại hoặc micro máy tính). Đừng ngại giọng mình, ai mới luyện cũng vậy!",
          "**Bước 3 — Nghe lại và kiểm tra 3 điểm**: (1) Có bị nuốt âm cuối /t/, /d/, /s/, /z/ (nhất là ở đuôi -s, -ed) không? (2) Có ngắt cụm dễ nghe không? (3) Có bị ậm ừ quá lâu không?",
          "**Khi bị bí câu hỏi**: Cứ dùng ngay câu sống sót như ==Sorry, could you repeat that, please?== hoặc ==Could you speak more slowly, please?== — nhà tuyển dụng rất thích ứng viên bình tĩnh."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "Good morning! My name is... I'm a third-year IT student at FPT University.",
            "vi": "Chào buổi sáng! Tôi tên là... Tôi là sinh viên CNTT năm ba ở Đại học FPT."
          },
          {
            "en": "I can use Java and SQL quite well. Last semester, I made a small website.",
            "vi": "Tôi dùng Java và SQL khá tốt. Học kỳ trước tôi đã làm một trang web nhỏ."
          },
          {
            "en": "My strength is that I'm responsible. My weakness is public speaking, but I'm working on it.",
            "vi": "Điểm mạnh của tôi là có trách nhiệm. Điểm yếu của tôi là nói trước đám đông, nhưng tôi đang cải thiện."
          },
          {
            "en": "Thank you very much for your time today. Goodbye!",
            "vi": "Cảm ơn bạn rất nhiều vì đã dành thời gian hôm nay. Tạm biệt!"
          }
        ]
      },
      {
        "t": "speak",
        "id": "a0d28-luyen-noi",
        "part": "1",
        "questions": [
          "Good morning! Can you introduce yourself, please?",
          "What do you study, and what job do you want to get in the future?",
          "What programming languages or IT tools can you use?",
          "Can you tell me about a project you did at university?",
          "What are your strengths and weaknesses?",
          "Why do you want to join our company as an intern?",
          "When a task is urgent and the requirements are not clear, what do you do?",
          "Do you have any questions for me before we finish?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d28-kiem-tra",
    "kind": "review",
    "title": "Thi cuối khoá (Ngày 1–27)",
    "goal": "Kiểm tra toàn diện 7 phần kỹ năng từ Ngày 1 đến Ngày 27 và đạt ít nhất 70% ở từng phần để tốt nghiệp khoá Nền tảng A0.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Quy định bài thi cuối khoá",
        "items": [
          "Bài thi gồm **7 phần**: Từ vựng, Ngữ pháp, Nghe điền, Nghe chép, Dịch Việt → Anh, Phát âm và Nói phỏng vấn.",
          "Chuẩn đậu: **ĐẠT ≥ 70% ở từng phần** (không lấy phần cao bù phần thấp).",
          "Phần nào chưa đạt 70%, bạn xem ngay cột **Chưa đạt thì ôn lại** trong bảng dưới để củng cố đúng ngày."
        ]
      },
      {
        "t": "h",
        "text": "Cấu trúc bài thi và chuẩn đạt (≥ 70% từng phần)"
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
            "1. Từ vựng (Trắc nghiệm)",
            "10 câu",
            "≥ 7/10",
            "Ngày 1–6, 9, 11–13, 16, 18–20, 27"
          ],
          [
            "2. Ngữ pháp (Điền từ)",
            "12 câu",
            "≥ 9/12",
            "Ngày 3–5, 8–12, 15–18"
          ],
          [
            "3. Nghe điền thông tin",
            "6 câu",
            "≥ 5/6",
            "Ngày 2, 8, 12, 18, 20, 27"
          ],
          [
            "4. Nghe chép chính tả",
            "5 mục",
            "≥ 4/5",
            "Ngày 1, 2, 8, 18"
          ],
          [
            "5. Dịch Việt → Anh",
            "8 câu",
            "≥ 6/8",
            "Ngày 3–6, 9–12, 15–17, 27"
          ],
          [
            "6. Phát âm",
            "8 câu",
            "≥ 6/8",
            "Bài 1 Ngày 28 (Tổng ôn 18 nhóm âm)"
          ],
          [
            "7. Nói phỏng vấn",
            "6 câu",
            "≥ 5/6 câu rõ ý",
            "Ngày 7, 14, 21 và Bài 2–3 Ngày 28"
          ]
        ]
      },
      {
        "t": "p",
        "text": "==Đạt hết ⇒ học tiếp IELTS Tập 1 / Tiếng Anh giao tiếp / Technical English at Work.== Chúc bạn làm bài thật bình tĩnh và tự tin!"
      },
      {
        "t": "h",
        "text": "Phần 1: Từ vựng (10 câu)"
      },
      {
        "t": "mcq",
        "id": "a0d28-kt-tu-vung",
        "title": "Chọn đáp án đúng nhất",
        "items": [
          {
            "q": "Người chuyên kiểm thử phần mềm để tìm lỗi gọi là gì?",
            "options": [
              "developer",
              "teacher",
              "tester",
              "intern"
            ],
            "correct": 2,
            "why": "**tester** là người kiểm thử phần mềm; developer là lập trình viên."
          },
          {
            "q": "Danh từ nào sau đây KHÔNG thêm -s ở dạng số nhiều?",
            "options": [
              "brother",
              "friend",
              "colleague",
              "people"
            ],
            "correct": 3,
            "why": "**people** vốn đã là số nhiều (người / mọi người), không thêm -s (~~peoples~~)."
          },
          {
            "q": "Every day, I ___ up at 6:30 a.m.",
            "options": [
              "get",
              "go",
              "take",
              "have"
            ],
            "correct": 0,
            "why": "Cụm cố định: **get up** = thức dậy."
          },
          {
            "q": "Phòng họp ở đối diện thang máy. Từ tiếng Anh cho 'đối diện' là gì?",
            "options": [
              "behind",
              "opposite",
              "under",
              "between"
            ],
            "correct": 1,
            "why": "**opposite** = đối diện; behind = phía sau; under = ở dưới; between = ở giữa."
          },
          {
            "q": "Phục vụ hỏi: 'Would you like some tea?'. Câu trả lời đồng ý lịch sự nhất là:",
            "options": [
              "Yes, I like.",
              "Yes, please.",
              "No, please.",
              "Here you are."
            ],
            "correct": 1,
            "why": "Với câu mời 'Would you like...?', đồng ý nói **Yes, please.**, từ chối nói **No, thank you.**"
          },
          {
            "q": "Yesterday, I ___ a big bug in my website.",
            "options": [
              "slept",
              "ate",
              "fixed",
              "bought"
            ],
            "correct": 2,
            "why": "Cụm **fix a bug** (sửa lỗi), quá khứ là **fixed**."
          },
          {
            "q": "Từ 'developer' nhấn trọng âm vào âm tiết nào?",
            "options": [
              "Âm tiết 1 (DE-ve-lo-per)",
              "Âm tiết 2 (de-VE-lo-per)",
              "Âm tiết 3 (de-ve-LO-per)",
              "Âm tiết 4 (de-ve-lo-PER)"
            ],
            "correct": 1,
            "why": "Phiên âm chuẩn Anh-Anh là **/dɪˈveləpə/** — nhấn âm tiết thứ 2."
          },
          {
            "q": "I learn new programming languages very fast. I'm a ___.",
            "options": [
              "weakness",
              "shy student",
              "quick learner",
              "public speaking"
            ],
            "correct": 2,
            "why": "**quick learner** = người học nhanh."
          },
          {
            "q": "Khi nghe không rõ câu hỏi phỏng vấn, bạn nên nói câu nào để lịch sự và tự nhiên?",
            "options": [
              "Sorry, slowly, please.",
              "What? Say again!",
              "Could you repeat that, please?",
              "I don't know English."
            ],
            "correct": 2,
            "why": "**Could you repeat that, please?** là câu đề nghị nhắc lại chuẩn và lịch sự. Tránh nói cụt ~~Sorry, slowly, please.~~"
          },
          {
            "q": "Trong cuộc họp online, đồng nghiệp đang nói nhưng quên bật micro. Bạn nói gì?",
            "options": [
              "You're on priority.",
              "I disagree with you.",
              "Could you reply?",
              "Sorry, you're on mute."
            ],
            "correct": 3,
            "why": "**Sorry, you're on mute.** = Xin lỗi, bạn đang tắt tiếng micro."
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 2: Ngữ pháp (12 câu)"
      },
      {
        "t": "quiz",
        "id": "a0d28-kt-ngu-phap",
        "title": "Điền từ hoặc cụm từ đúng vào chỗ trống",
        "kind": "fill",
        "grammar": "Tổng hợp 12 chủ điểm ngữ pháp cốt lõi từ Ngày 1 đến Ngày 27",
        "items": [
          {
            "q": "My brother ___ a software engineer at a big company.",
            "answers": [
              "is"
            ],
            "hint": "Động từ to be với chủ ngữ số ít (he)"
          },
          {
            "q": "I want to be ___ intern here next year.",
            "answers": [
              "an"
            ],
            "hint": "a hay an trước âm nguyên âm /ɪ/ của 'intern'?"
          },
          {
            "q": "Lan is my colleague. ___ laptop is new.",
            "answers": [
              "Her",
              "her"
            ],
            "hint": "Tính từ sở hữu của 'she'"
          },
          {
            "q": "Minh ___ (study) English every evening.",
            "answers": [
              "studies"
            ],
            "hint": "Hiện tại đơn ngôi 3 số ít: phụ âm + y → ies"
          },
          {
            "q": "___ your sister work in an office?",
            "answers": [
              "Does",
              "does"
            ],
            "hint": "Trợ động từ câu hỏi hiện tại đơn với chủ ngữ số ít"
          },
          {
            "q": "There ___ two meeting rooms on the third floor.",
            "answers": [
              "are"
            ],
            "hint": "two meeting rooms là số nhiều"
          },
          {
            "q": "We have a team meeting ___ Monday at 9 a.m.",
            "answers": [
              "on"
            ],
            "hint": "Giới từ đi với thứ trong tuần"
          },
          {
            "q": "I ___ use Java quite well, but I can't use Python yet.",
            "answers": [
              "can"
            ],
            "hint": "Động từ chỉ khả năng (khẳng định)"
          },
          {
            "q": "Yesterday, I ___ very tired after work.",
            "answers": [
              "was"
            ],
            "hint": "Quá khứ của to be với chủ ngữ I"
          },
          {
            "q": "Last weekend, we ___ (go) to my hometown.",
            "answers": [
              "went"
            ],
            "hint": "Quá khứ bất quy tắc của động từ 'go'"
          },
          {
            "q": "Next year, I ___ (be going to) get a job as a developer.",
            "answers": [
              "am going to"
            ],
            "hint": "Cấu trúc dự định tương lai với chủ ngữ I"
          },
          {
            "q": "I ___ (would like) to join your team as an intern.",
            "answers": [
              "would like"
            ],
            "hint": "Cách nói muốn làm gì một cách lịch sự"
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 3: Nghe điền thông tin (6 câu)"
      },
      {
        "t": "listen",
        "id": "a0d28-kt-nghe",
        "title": "Bài nghe thi: Thông báo lịch bắt đầu thực tập",
        "note": "Nghe kỹ thông tin về thứ, giờ, tầng, vị trí, số người và ngôn ngữ lập trình để điền vào 6 ô bên dưới.",
        "lines": [
          {
            "who": "Ms. Anna",
            "voice": "uk-nu",
            "text": "Hello, Tuan. Welcome to our software company. Let me confirm your internship plan.",
            "vi": "Chào Tuấn. Chào mừng bạn đến công ty phần mềm của chúng tôi. Để tôi xác nhận kế hoạch thực tập của bạn nhé."
          },
          {
            "who": "Tuan",
            "voice": "us-nam",
            "text": "Hello, Ms. Anna. Thank you very much.",
            "vi": "Chào chị Anna. Em cảm ơn chị rất nhiều."
          },
          {
            "who": "Ms. Anna",
            "voice": "uk-nu",
            "text": "Your internship starts on Wednesday at nine thirty in the morning.",
            "vi": "Kỳ thực tập của bạn bắt đầu vào thứ Tư lúc 9 giờ 30 sáng."
          },
          {
            "who": "Tuan",
            "voice": "us-nam",
            "text": "Wednesday at nine thirty. Where is our office?",
            "vi": "Thứ Tư lúc 9 giờ 30 ạ. Văn phòng mình ở đâu ạ?"
          },
          {
            "who": "Ms. Anna",
            "voice": "uk-nu",
            "text": "It is on the third floor, opposite the lift. There are eight developers in your team.",
            "vi": "Ở tầng ba, đối diện thang máy. Có tám lập trình viên trong nhóm của bạn."
          },
          {
            "who": "Tuan",
            "voice": "us-nam",
            "text": "Great! What programming language does the team use?",
            "vi": "Tuyệt quá! Nhóm sử dụng ngôn ngữ lập trình nào ạ?"
          },
          {
            "who": "Ms. Anna",
            "voice": "uk-nu",
            "text": "We use Python and SQL. Your first task is to test a small website by Friday.",
            "vi": "Chúng tôi dùng Python và SQL. Nhiệm vụ đầu tiên của bạn là kiểm thử một trang web nhỏ trước thứ Sáu."
          },
          {
            "who": "Tuan",
            "voice": "us-nam",
            "text": "Just to confirm, I finish the task by Friday, right? Thank you, Ms. Anna. See you on Wednesday!",
            "vi": "Xác nhận lại một chút, em hoàn thành nhiệm vụ trước thứ Sáu đúng không ạ? Cảm ơn chị Anna. Hẹn gặp chị vào thứ Tư ạ!"
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d28-kt-nghe-dien",
        "title": "Điền thông tin nghe được (6 câu)",
        "kind": "fill",
        "items": [
          {
            "q": "Kỳ thực tập bắt đầu vào thứ mấy? — On ___.",
            "answers": [
              "Wednesday",
              "wednesday"
            ],
            "hint": "Một thứ trong tuần (tiếng Anh)"
          },
          {
            "q": "Giờ bắt đầu là mấy giờ? — At ___.",
            "answers": [
              "9:30",
              "9.30",
              "nine thirty",
              "nine thirty in the morning",
              "9:30 in the morning",
              "9.30 in the morning",
              "9:30 a.m.",
              "9:30 am",
              "9:30 AM",
              "9:30 A.M.",
              "9.30 a.m.",
              "9.30 am",
              "nine thirty a.m.",
              "nine thirty am",
              "half past nine",
              "half past nine in the morning"
            ],
            "hint": "Gõ dạng số (vd 9:30) hoặc chữ"
          },
          {
            "q": "Văn phòng nằm ở tầng mấy? — On the ___ floor.",
            "answers": [
              "third",
              "3rd"
            ],
            "hint": "Số thứ tự: tầng ba"
          },
          {
            "q": "Văn phòng đối diện chỗ nào? — Opposite the ___.",
            "answers": [
              "lift",
              "Lift"
            ],
            "hint": "Từ Anh-Anh chỉ thang máy"
          },
          {
            "q": "Nhóm có bao nhiêu lập trình viên? — ___ developers.",
            "answers": [
              "eight",
              "Eight",
              "8"
            ],
            "hint": "Gõ số hoặc chữ tiếng Anh"
          },
          {
            "q": "Nhóm dùng ngôn ngữ lập trình nào cùng với SQL? — ___.",
            "answers": [
              "Python",
              "python"
            ],
            "hint": "Tên một ngôn ngữ lập trình"
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 4: Nghe chép chính tả (5 mục)"
      },
      {
        "t": "dictation",
        "id": "a0d28-kt-chep",
        "title": "Nghe và gõ chính xác những gì máy đọc",
        "items": [
          {
            "label": "Đánh vần tên ứng viên",
            "spell": "M, I, N, H",
            "answer": "MINH",
            "alt": [
              "Minh",
              "minh"
            ]
          },
          {
            "label": "Số điện thoại nhà tuyển dụng",
            "spell": "oh nine eight three, double two, one four, seven five",
            "answer": "0983221475",
            "alt": [
              "0983 221 475",
              "0983-221-475"
            ]
          },
          {
            "label": "Mã phòng họp",
            "spell": "B, four, fifteen",
            "answer": "B415",
            "alt": [
              "b415",
              "B 415"
            ]
          },
          {
            "label": "Giờ phỏng vấn",
            "spell": "two thirty p.m.",
            "answer": "2:30 p.m.",
            "alt": [
              "2:30 pm",
              "2:30pm",
              "2:30 PM",
              "two thirty p.m.",
              "two thirty pm"
            ]
          },
          {
            "label": "Đánh vần tên công cụ IT",
            "spell": "G, I, T, H, U, B",
            "answer": "GITHUB",
            "alt": [
              "GitHub",
              "github"
            ]
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 5: Dịch Việt → Anh (8 câu)"
      },
      {
        "t": "quiz",
        "id": "a0d28-kt-dich",
        "title": "Viết lại các câu sau bằng tiếng Anh (nhớ dấu chấm hoặc dấu hỏi cuối câu)",
        "kind": "translate",
        "items": [
          {
            "q": "Tôi là sinh viên năm hai và tôi học CNTT.",
            "answers": [
              "I'm a second-year student and I study IT.",
              "I am a second-year student and I study IT.",
              "I'm a second-year student, and I study IT.",
              "I am a second-year student, and I study IT."
            ],
            "hint": "second-year student / study IT"
          },
          {
            "q": "Nhà tôi có bốn người.",
            "answers": [
              "There are four people in my family.",
              "There are 4 people in my family.",
              "We are a family of four.",
              "We are a family of 4.",
              "We're a family of four.",
              "We're a family of 4."
            ],
            "hint": "There are... in my family."
          },
          {
            "q": "Cô ấy không thích cà phê, nhưng cô ấy thích trà.",
            "answers": [
              "She doesn't like coffee, but she likes tea.",
              "She does not like coffee, but she likes tea.",
              "She doesn't like coffee but she likes tea.",
              "She does not like coffee but she likes tea."
            ],
            "hint": "doesn't like / likes"
          },
          {
            "q": "Xin lỗi, phòng họp ở đâu ạ?",
            "answers": [
              "Excuse me, where is the meeting room?",
              "Excuse me, where's the meeting room?"
            ],
            "hint": "Excuse me, where is...?"
          },
          {
            "q": "Hôm qua tôi rất mệt, nhưng tôi rất vui.",
            "answers": [
              "Yesterday, I was very tired, but I was very happy.",
              "Yesterday, I was very tired but I was very happy.",
              "Yesterday I was very tired, but I was very happy.",
              "Yesterday I was very tired but I was very happy.",
              "I was very tired yesterday, but I was very happy.",
              "I was very tired yesterday but I was very happy.",
              "I was very tired, but I was very happy yesterday.",
              "I was very tired but I was very happy yesterday."
            ],
            "hint": "was very tired / was very happy"
          },
          {
            "q": "Tuần trước, tôi đã sửa một lỗi trong trang web.",
            "answers": [
              "Last week, I fixed a bug in the website.",
              "Last week I fixed a bug in the website.",
              "I fixed a bug in the website last week.",
              "Last week, I fixed a bug on the website.",
              "Last week I fixed a bug on the website.",
              "I fixed a bug on the website last week."
            ],
            "hint": "Last week / fixed a bug"
          },
          {
            "q": "Tháng sau tôi dự định học SQL.",
            "answers": [
              "Next month, I'm going to learn SQL.",
              "Next month I'm going to learn SQL.",
              "Next month, I am going to learn SQL.",
              "Next month I am going to learn SQL.",
              "I'm going to learn SQL next month.",
              "I am going to learn SQL next month."
            ],
            "hint": "be going to learn"
          },
          {
            "q": "Tôi hiểu ý của bạn, nhưng tôi đề xuất phương án một.",
            "answers": [
              "I see your point, but I suggest option one.",
              "I see your point, but I suggest option 1.",
              "I see your point but I suggest option one.",
              "I see your point but I suggest option 1."
            ],
            "hint": "I see your point, but I suggest..."
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 6: Phát âm (8 câu)"
      },
      {
        "t": "phatam",
        "id": "a0d28-kt-phat-am",
        "title": "Kiểm tra phát âm cuối khoá",
        "note": "Đọc to, rõ từng âm cuối và đúng trọng âm. Đạt từ 6/8 câu trở lên là đậu phần này.",
        "items": [
          {
            "text": "Hello, nice to meet you today.",
            "ipa": "hələʊ naɪs tuː miːt juː tədeɪ",
            "vi": "Xin chào, hôm nay rất vui được gặp bạn."
          },
          {
            "text": "I study English at a big university.",
            "ipa": "aɪ stʌdi ɪŋɡlɪʃ æt ə bɪɡ juːnɪvɜːsəti",
            "vi": "Tôi học tiếng Anh ở một trường đại học lớn."
          },
          {
            "text": "There are three chairs behind the table.",
            "ipa": "ðeə ɑː θriː tʃeəz bɪhaɪnd ðə teɪbəl",
            "vi": "Có ba cái ghế ở phía sau cái bàn."
          },
          {
            "text": "She takes a bus to work every day.",
            "ipa": "ʃiː teɪks ə bʌs tə wɜːk evri deɪ",
            "vi": "Cô ấy đi làm bằng xe buýt mỗi ngày."
          },
          {
            "text": "I started my project last Friday.",
            "ipa": "aɪ stɑːtɪd maɪ prɒdʒekt lɑːst fraɪdeɪ",
            "vi": "Tôi đã bắt đầu dự án của mình vào thứ Sáu tuần trước."
          },
          {
            "text": "I can write Java and Python quite well.",
            "ipa": "aɪ kæn raɪt dʒɑːvə ænd paɪθən kwaɪt wel",
            "vi": "Tôi có thể viết Java và Python khá tốt."
          },
          {
            "text": "I am a careful and patient intern.",
            "ipa": "aɪ æm ə keəfəl ænd peɪʃənt ɪntɜːn",
            "vi": "Tôi là một thực tập sinh cẩn thận và kiên nhẫn."
          },
          {
            "text": "Could you clarify this requirement by Friday?",
            "ipa": "kʊd juː klærəfaɪ ðɪs rɪkwaɪəmənt baɪ fraɪdeɪ",
            "vi": "Bạn có thể làm rõ yêu cầu này trước thứ Sáu được không?"
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 7: Nói phỏng vấn (6 câu)"
      },
      {
        "t": "speak",
        "id": "a0d28-kt-noi",
        "part": "1",
        "questions": [
          "Hello! Can you introduce yourself, please?",
          "What programming languages can you use, and what do you want to learn next?",
          "Can you tell me about a project you did last semester?",
          "What is your strength, and what is your weakness?",
          "Why do you want to work as an intern at our company?",
          "Do you have any questions for our team?"
        ],
        "muc": "a0"
      }
    ]
  }
];
