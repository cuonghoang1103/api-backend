/**
 * Tiếng Anh Nền tảng A0 — Ngày 14. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_14: Lesson[] = [
  {
    "id": "a0d14-on-am",
    "kind": "vocab",
    "title": "Ôn âm & từ chặng 2",
    "goal": "Ôn lại 6 điểm phát âm trọng tâm của Chặng 2 (Ngày 8–13) và đọc rõ 8 câu thực tế về giờ giấc, công việc và gọi món.",
    "minutes": 10,
    "blocks": [
      {
        "t": "recap",
        "title": "Hôm nay bạn ôn gì?",
        "items": [
          "Tổng hợp 6 nhóm phát âm quan trọng nhất từ Ngày 8 đến Ngày 13: cặp 13/30, đuôi -s động từ, ngữ điệu câu hỏi, /æ/–/e/, /v/–/w/–/f/ và nối âm.",
          "Tránh các lỗi phát âm người Việt hay mắc khiến đồng nghiệp hiểu nhầm giờ họp hoặc giá tiền.",
          "Luyện đọc 8 câu tổng hợp với máy chấm phát âm trước khi làm bài kiểm tra Chặng 2."
        ]
      },
      {
        "t": "h",
        "text": "Bảng tổng hợp 6 nhóm phát âm Chặng 2"
      },
      {
        "t": "p",
        "text": "Trong Chặng 2, bạn đã học cách nói về giờ giấc, công việc hằng ngày, chỉ đường và gọi món. Hãy xem kỹ 6 nhóm phát âm dưới đây, chú ý ==dấu nhấn trọng âm ˈ== (đọc to và rõ hơn ở âm tiết ngay sau dấu ˈ) và ==âm cuối== của từng từ."
      },
      {
        "t": "table",
        "head": [
          "Nhóm âm",
          "Quy tắc nhớ nhanh",
          "Ví dụ 1 (IPA)",
          "Ví dụ 2 (IPA)"
        ],
        "rows": [
          [
            "1. Cặp 13/30 (Ngày 8)",
            "**-teen** nhấn cuối, kéo dài /iː/; **-ty** nhấn đầu, kết thúc ngắn /i/.",
            "thirteen /ˌθɜːˈtiːn/ ↔ thirty /ˈθɜːti/",
            "fourteen /ˌfɔːˈtiːn/ ↔ forty /ˈfɔːti/"
          ],
          [
            "2. Đuôi -s động từ (Ngày 9)",
            "Đọc **/s/** sau /p, t, k, f/; đọc **/ɪz/** sau /s, z, ʃ, tʃ/; còn lại đọc **/z/**.",
            "works /wɜːks/ · goes /ɡəʊz/",
            "watches /ˈwɒtʃɪz/ · finishes /ˈfɪnɪʃɪz/"
          ],
          [
            "3. Ngữ điệu câu hỏi (Ngày 10)",
            "Câu hỏi **Yes/No** lên giọng cuối câu (↗); câu hỏi **Wh-** xuống giọng cuối câu (↘).",
            "Do you work here? ↗ /duː juː wɜːk hɪə/",
            "What time do you get up? ↘ /wɒt taɪm duː juː ɡet ʌp/"
          ],
          [
            "4. Cặp /æ/ – /e/ (Ngày 11)",
            "**/æ/** mở rộng miệng như sắp đọc a-e; **/e/** mở miệng vừa, gọn như e tiếng Việt.",
            "bag /bæɡ/ ↔ bed /bed/",
            "laptop /ˈlæptɒp/ ↔ desk /desk/"
          ],
          [
            "5. Bộ /v/ – /w/ – /f/ (Ngày 12)",
            "**/v/** răng trên chạm môi dưới, rung cổ; **/f/** giống /v/ nhưng thổi hơi; **/w/** chu tròn môi.",
            "very /ˈveri/ ↔ work /wɜːk/",
            "five /faɪv/ ↔ office /ˈɒfɪs/"
          ],
          [
            "6. Nối âm (Ngày 13)",
            "Từ trước kết thúc bằng **phụ âm**, từ sau mở đầu bằng **nguyên âm** → đọc nối liền không ngắt hơi.",
            "a cup of tea /ə kʌp‿əv tiː/",
            "How much is it? /haʊ mʌtʃ‿ɪz‿ɪt/"
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi người Việt hay nhầm ở Chặng 2",
        "items": [
          "Đọc bằng giọng cặp 13/30: đọc ~~thớt-tin~~ và ~~thớt-ti~~ giống nhau khiến đồng nghiệp nhầm giờ họp. Sửa: **thirteen** kéo dài âm cuối /ˌθɜːˈtiːn/, **thirty** nhấn mạnh âm đầu /ˈθɜːti/.",
          "Nuốt mất đuôi **-s/-es** ở ngôi thứ 3 (he/she/it): nói ~~She work at FPT~~. Sửa: bật nhẹ luồng hơi /s/ cuối từ → **She works at FPT.**",
          "Đọc nhầm **/w/** thành **/v/** hoặc **/g/** (như ~~vớt~~ hay ~~guốc~~ cho từ work): Sửa bằng cách chu tròn hai môi trước rồi mới mở ra → **work** /wɜːk/, **water** /ˈwɔːtə/.",
          "Ngắt rời từng chữ khi gọi món (như ~~cúp - ợp - ti~~): Sửa bằng cách nối phụ âm cuối sang nguyên âm đầu từ tiếp theo → **cup of tea** (/kʌp‿əv tiː/)."
        ]
      },
      {
        "t": "phatam",
        "id": "a0d14-phat-am",
        "title": "Luyện đọc 8 câu tổng hợp Chặng 2",
        "note": "Đọc to, chậm và rõ âm cuối. Cố gắng đạt từ 70 điểm trở lên ở mỗi câu.",
        "items": [
          {
            "text": "The meeting starts at eight thirty.",
            "ipa": "ðə miːtɪŋ stɑːts æt eɪt θɜːti",
            "vi": "Cuộc họp bắt đầu lúc 8 giờ 30."
          },
          {
            "text": "There are thirteen laptops on the desk.",
            "ipa": "ðeə ɑː θɜːtiːn læptɒps ɒn ðə desk",
            "vi": "Có 13 chiếc máy tính xách tay trên bàn."
          },
          {
            "text": "She works in a big office.",
            "ipa": "ʃiː wɜːks ɪn ə bɪɡ ɒfɪs",
            "vi": "Cô ấy làm việc trong một văn phòng lớn."
          },
          {
            "text": "He watches films every evening.",
            "ipa": "hiː wɒtʃɪz fɪlmz evri iːvnɪŋ",
            "vi": "Anh ấy xem phim mỗi buổi tối."
          },
          {
            "text": "Do you usually take a bus to work?",
            "ipa": "duː juː juːʒuəli teɪk ə bʌs tuː wɜːk",
            "vi": "Bạn có thường đi xe buýt đi làm không?"
          },
          {
            "text": "This bag is next to the bed.",
            "ipa": "ðɪs bæɡ ɪz nekst tuː ðə bed",
            "vi": "Chiếc túi này ở bên cạnh cái giường."
          },
          {
            "text": "Can I have a cup of tea, please?",
            "ipa": "kæn aɪ hæv ə kʌp əv tiː pliːz",
            "vi": "Cho tôi một tách trà được không ạ?"
          },
          {
            "text": "How much is a bottle of water?",
            "ipa": "haʊ mʌtʃ ɪz ə bɒtl əv wɔːtə",
            "vi": "Một chai nước giá bao nhiêu ạ?"
          }
        ]
      }
    ]
  },
  {
    "id": "a0d14-mau-cau",
    "kind": "conversation",
    "title": "Ghép bài 'My day' 1 phút",
    "goal": "Ghép được bài nói 7 câu dài 1 phút kể về một ngày của bản thân và nghe hiểu lịch sinh hoạt của người khác.",
    "minutes": 12,
    "blocks": [
      {
        "t": "recap",
        "title": "Hôm nay bạn làm được gì?",
        "items": [
          "Nắm chắc khung 7 câu cố định để kể về một ngày (**My day**) trong 1 phút mà không bị bí ý.",
          "Đọc 2 bài mẫu thực tế: một sinh viên CNTT ở trường FPT và một thực tập sinh ở công ty phần mềm.",
          "Nghe bài kể về một ngày của người khác (dùng ngôi thứ 3 **he/she** xen kẽ) và trả lời 5 câu hỏi.",
          "Ghép 6 câu hoàn chỉnh về thói quen hằng ngày."
        ]
      },
      {
        "t": "h",
        "text": "Khung 7 câu kể về một ngày (My day)"
      },
      {
        "t": "p",
        "text": "Để kể trôi chảy về một ngày trong 1 phút, bạn chỉ cần đi theo đúng thứ tự thời gian từ **sáng → trưa → chiều → tối → cuối tuần** bằng 7 mẫu câu ngắn dưới đây. (Lưu ý cụm cố định: **at the weekend** = vào cuối tuần.)"
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "I get up at + [giờ] (+ every day).",
            "vi": "1. Giờ thức dậy (luôn dùng **at** trước giờ)",
            "examples": [
              {
                "en": "I get up at six thirty every day.",
                "vi": "Tôi thức dậy lúc 6 giờ 30 mỗi ngày."
              },
              {
                "en": "I usually get up at seven o'clock.",
                "vi": "Tôi thường thức dậy lúc 7 giờ đúng."
              }
            ]
          },
          {
            "formula": "I go to + [nơi] + at + [giờ]. / I take a bus to + [nơi] + at + [giờ].",
            "vi": "2. Đi học / đi làm lúc mấy giờ (dùng **take a bus** = đi xe buýt)",
            "examples": [
              {
                "en": "I take a bus to university at seven fifteen.",
                "vi": "Tôi đi xe buýt đến trường đại học lúc 7 giờ 15."
              },
              {
                "en": "I go to work at eight o'clock.",
                "vi": "Tôi đi làm lúc 8 giờ đúng."
              },
              {
                "en": "I go to school at seven thirty every day.",
                "vi": "Tôi đến trường lúc 7 giờ 30 mỗi ngày."
              }
            ]
          },
          {
            "formula": "At + [trường / công ty], I + V + O.",
            "vi": "3. Ở trường hoặc công ty bạn làm gì",
            "examples": [
              {
                "en": "At FPT University, I study IT and English.",
                "vi": "Ở Đại học FPT, tôi học CNTT và tiếng Anh."
              },
              {
                "en": "At the office, I code and have meetings.",
                "vi": "Ở văn phòng, tôi viết code và tham gia các cuộc họp."
              }
            ]
          },
          {
            "formula": "I have lunch + [nơi chốn]. I usually have + [món ăn / đồ uống].",
            "vi": "4. Ăn trưa ở đâu và ăn gì",
            "examples": [
              {
                "en": "I have lunch at the canteen. I usually have rice and chicken.",
                "vi": "Tôi ăn trưa ở căng-tin. Tôi thường ăn cơm với gà."
              },
              {
                "en": "I have lunch near my office. I usually have beef noodles and tea.",
                "vi": "Tôi ăn trưa gần văn phòng. Tôi thường ăn phở bò và uống trà."
              }
            ]
          },
          {
            "formula": "I go home at + [giờ] (+ in the afternoon).",
            "vi": "5. Về nhà lúc mấy giờ (lưu ý: **go home**, không nói ~~go to home~~)",
            "examples": [
              {
                "en": "I go home at five o'clock in the afternoon.",
                "vi": "Tôi về nhà lúc 5 giờ chiều."
              },
              {
                "en": "I finish work at five thirty and go home.",
                "vi": "Tôi tan làm lúc 5 giờ 30 và về nhà."
              }
            ]
          },
          {
            "formula": "In the evening, I + always / usually / sometimes + V (+ O).",
            "vi": "6. Buổi tối thường làm gì (trạng từ tần suất đứng **trước** động từ thường)",
            "examples": [
              {
                "en": "In the evening, I always have dinner at home and usually study English.",
                "vi": "Buổi tối, tôi luôn ăn tối ở nhà và thường học tiếng Anh."
              },
              {
                "en": "In the evening, I sometimes play video games or watch a film.",
                "vi": "Buổi tối, tôi thỉnh thoảng chơi trò chơi điện tử hoặc xem một bộ phim."
              }
            ]
          },
          {
            "formula": "At the weekend, I + (usually / sometimes) + V (+ O).",
            "vi": "7. Cuối tuần làm gì (cụm cố định: **at the weekend** = vào cuối tuần)",
            "examples": [
              {
                "en": "At the weekend, I play football and have coffee.",
                "vi": "Vào cuối tuần, tôi đá bóng và uống cà phê."
              },
              {
                "en": "At the weekend, I usually cook at home and read books.",
                "vi": "Vào cuối tuần, tôi thường nấu ăn ở nhà và đọc sách."
              }
            ]
          }
        ]
      },
      {
        "t": "h",
        "text": "2 bài mẫu 'My day' hoàn chỉnh (khoảng 1 phút)"
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "Hello, I'm Tuan. I'm a second-year IT student at FPT University. Every day, I get up at six thirty. I take a bus to university at seven fifteen. At university, I study IT and English. At twelve o'clock, I have lunch at the canteen. I usually have rice, chicken, and a bottle of water. I go home at five o'clock in the afternoon. In the evening, I always have dinner at home, and I usually code or read books. At the weekend, I sometimes play football and have coffee.",
            "vi": "**Bài mẫu 1 — Sinh viên CNTT:** Xin chào, tôi là Tuấn. Tôi là sinh viên CNTT năm hai ở Đại học FPT. Mỗi ngày, tôi thức dậy lúc 6 giờ 30. Tôi đi xe buýt đến trường đại học lúc 7 giờ 15. Ở trường, tôi học CNTT và tiếng Anh. Lúc 12 giờ, tôi ăn trưa ở căng-tin. Tôi thường ăn cơm, thịt gà và uống một chai nước. Tôi về nhà lúc 5 giờ chiều. Buổi tối, tôi luôn ăn tối ở nhà, và tôi thường viết code hoặc đọc sách. Vào cuối tuần, tôi thỉnh thoảng đá bóng và uống cà phê."
          },
          {
            "en": "Hi, I'm Linh. I'm an IT intern at a software company in Hanoi. Every day, I get up at seven o'clock. I go to work at seven forty-five. At the office, I code and have meetings. At twelve thirty, I have lunch near my office. I usually have beef noodles and a glass of tea. I finish work at five thirty and go home. In the evening, I usually cook dinner and study English. Sometimes I watch a film. At the weekend, I never work. I always have lunch at home and have coffee in the afternoon.",
            "vi": "**Bài mẫu 2 — Thực tập sinh IT:** Chào bạn, tôi là Linh. Tôi là thực tập sinh CNTT ở một công ty phần mềm tại Hà Nội. Mỗi ngày, tôi dậy lúc 7 giờ đúng. Tôi đi làm lúc 7 giờ 45. Ở văn phòng, tôi viết code và tham gia các cuộc họp. Lúc 12 giờ 30, tôi ăn trưa gần văn phòng. Tôi thường ăn phở bò và uống một ly trà. Tôi tan làm lúc 5 giờ 30 và về nhà. Buổi tối, tôi thường nấu bữa tối và học tiếng Anh. Thỉnh thoảng tôi xem một bộ phim. Vào cuối tuần, tôi không bao giờ làm việc. Tôi luôn ăn trưa ở nhà và uống cà phê vào buổi chiều."
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d14-nghe",
        "title": "Nghe bài 'My day' của người khác",
        "note": "Nghe Minh kể với đồng nghiệp Anna về một ngày của anh ấy và chị gái tên Lan. Chú ý các động từ chia ở ngôi thứ 3 (**gets up, takes, goes, finishes, watches**).",
        "lines": [
          {
            "who": "Anna",
            "voice": "uk-nu",
            "text": "Hi, Minh! Your sister is Lan, right? What does she do?",
            "vi": "Chào Minh! Chị gái bạn là Lan đúng không? Chị ấy làm nghề gì?"
          },
          {
            "who": "Minh",
            "voice": "uk-nam",
            "text": "Yes, she is. She's a software developer at a big company in Hanoi.",
            "vi": "Đúng rồi. Chị ấy là lập trình viên phần mềm ở một công ty lớn tại Hà Nội."
          },
          {
            "who": "Anna",
            "voice": "uk-nu",
            "text": "What time does she get up every day?",
            "vi": "Chị ấy dậy lúc mấy giờ mỗi ngày?"
          },
          {
            "who": "Minh",
            "voice": "uk-nam",
            "text": "She gets up at six thirty, and I get up at seven.",
            "vi": "Chị ấy dậy lúc 6 giờ 30, còn tôi dậy lúc 7 giờ."
          },
          {
            "who": "Anna",
            "voice": "uk-nu",
            "text": "Does she take a bus to work?",
            "vi": "Chị ấy có đi xe buýt đi làm không?"
          },
          {
            "who": "Minh",
            "voice": "uk-nam",
            "text": "Yes, she does. She takes a bus and goes to work at seven thirty. Her office is near FPT University.",
            "vi": "Có chứ. Chị ấy bắt xe buýt và đi làm lúc 7 giờ 30. Văn phòng chị ấy ở gần Đại học FPT."
          },
          {
            "who": "Anna",
            "voice": "uk-nu",
            "text": "Does she have lunch at home?",
            "vi": "Chị ấy có ăn trưa ở nhà không?"
          },
          {
            "who": "Minh",
            "voice": "uk-nam",
            "text": "No, she has lunch at the company canteen. She finishes work at five thirty, and in the evening she usually watches films or reads books. At the weekend, we always cook dinner at home.",
            "vi": "Không, chị ấy ăn trưa ở căng-tin công ty. Chị ấy tan làm lúc 5 giờ 30, và buổi tối chị ấy thường xem phim hoặc đọc sách. Vào cuối tuần, chúng tôi luôn nấu bữa tối ở nhà."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d14-nghe-hieu",
        "title": "Nghe hiểu bài 'My day'",
        "items": [
          {
            "q": "Chị gái của Minh (Lan) làm nghề gì?",
            "options": [
              "Kiểm thử phần mềm (tester)",
              "Lập trình viên phần mềm (software developer)",
              "Giáo viên tiếng Anh (English teacher)",
              "Thực tập sinh CNTT (IT intern)"
            ],
            "correct": 1,
            "why": "Minh nói: 'She's a software developer at a big company in Hanoi.' (Chị ấy là lập trình viên phần mềm)."
          },
          {
            "q": "Lan thức dậy lúc mấy giờ mỗi ngày?",
            "options": [
              "6:00",
              "7:00",
              "6:30",
              "7:30"
            ],
            "correct": 2,
            "why": "Minh nói: 'She gets up at six thirty, and I get up at seven.' (6:30). Còn 7:00 là giờ Minh dậy, 7:30 là giờ Lan đi làm."
          },
          {
            "q": "Văn phòng của Lan ở gần đâu?",
            "options": [
              "Đại học FPT",
              "Nhà của Minh",
              "Căng-tin công ty",
              "Nhà của Anna"
            ],
            "correct": 0,
            "why": "Minh nói: 'Her office is near FPT University.' (Văn phòng chị ấy ở gần Đại học FPT)."
          },
          {
            "q": "Lan ăn trưa ở đâu?",
            "options": [
              "Ở nhà",
              "Ở gần Đại học FPT",
              "Ở nhà bạn",
              "Ở căng-tin công ty"
            ],
            "correct": 3,
            "why": "Minh nói: 'she has lunch at the company canteen.' (Chị ấy ăn trưa ở căng-tin công ty)."
          },
          {
            "q": "Vào cuối tuần, Minh và Lan luôn làm gì?",
            "options": [
              "Đi làm ở công ty",
              "Nấu bữa tối ở nhà",
              "Đọc sách ở căng-tin",
              "Xem phim ở văn phòng"
            ],
            "correct": 1,
            "why": "Câu cuối Minh nói: 'At the weekend, we always cook dinner at home.' (Vào cuối tuần, chúng tôi luôn nấu bữa tối ở nhà)."
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d14-ghep",
        "title": "Ghép 6 câu kể về một ngày",
        "items": [
          {
            "vi": "Tôi thức dậy lúc 6 giờ 30 mỗi ngày.",
            "chips": [
              "thirty",
              "I",
              "at",
              "every day.",
              "get up",
              "on",
              "six",
              "gets up"
            ],
            "answer": [
              "I",
              "get up",
              "at",
              "six",
              "thirty",
              "every day."
            ]
          },
          {
            "vi": "Tôi đi xe buýt đến trường đại học lúc 7 giờ 15.",
            "chips": [
              "at",
              "to university",
              "seven fifteen.",
              "I",
              "take a bus",
              "in",
              "takes a bus"
            ],
            "answer": [
              "I",
              "take a bus",
              "to university",
              "at",
              "seven fifteen."
            ]
          },
          {
            "vi": "Tôi thường ăn cơm và thịt gà ở căng-tin.",
            "chips": [
              "usually",
              "at",
              "the canteen.",
              "have",
              "rice and chicken",
              "I",
              "has",
              "in"
            ],
            "answer": [
              "I",
              "usually",
              "have",
              "rice and chicken",
              "at",
              "the canteen."
            ]
          },
          {
            "vi": "Cô ấy tan làm lúc 5 giờ 30 và về nhà.",
            "chips": [
              "and",
              "five thirty",
              "goes home.",
              "She",
              "at",
              "finishes work",
              "go home.",
              "finish work"
            ],
            "answer": [
              "She",
              "finishes work",
              "at",
              "five thirty",
              "and",
              "goes home."
            ]
          },
          {
            "vi": "Buổi tối, tôi thường học tiếng Anh.",
            "chips": [
              "English.",
              "usually",
              "study",
              "I",
              "In the evening,",
              "At the evening,",
              "studies"
            ],
            "answer": [
              "In the evening,",
              "I",
              "usually",
              "study",
              "English."
            ]
          },
          {
            "vi": "Vào cuối tuần, tôi thỉnh thoảng đá bóng.",
            "chips": [
              "sometimes",
              "football.",
              "At the weekend,",
              "play",
              "I",
              "plays",
              "In the weekend,"
            ],
            "answer": [
              "At the weekend,",
              "I",
              "sometimes",
              "play",
              "football."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "a0d14-noi",
    "kind": "speaking",
    "title": "My day — 1 phút",
    "goal": "Tự tin nói liền mạch bài 'My day' trong 1 phút và trả lời 3 câu hỏi tiếp nối về giờ giấc, thói quen và địa điểm.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài nói",
        "items": [
          "Hiểu cụm cố định **tell me about…** (= kể cho tôi về…) khi người khác muốn nghe bạn chia sẻ.",
          "Nói trọn vẹn bài **My day** dài khoảng 1 phút theo khung 7 câu từ sáng đến cuối tuần.",
          "Phản xạ nhanh với 3 câu hỏi tiếp nối: **What time…?**, **Do you usually…?** và **Where…?**."
        ]
      },
      {
        "t": "note",
        "title": "Giải thích cụm cố định: tell me about…",
        "items": [
          "**tell me about…** là một cụm cố định nghĩa là **kể cho tôi về…** (học thuộc cả cụm, không dịch tách từng chữ).",
          "**Can you tell me about your day?** = Bạn có thể kể cho tôi về một ngày của bạn không?",
          "Cụm này rất hay dùng khi phỏng vấn thực tập IT (ví dụ: **Can you tell me about yourself?**). Khi nghe câu hỏi này, đừng chỉ đáp ~~Yes, I can~~ rồi dừng lại — hãy mỉm cười nói **Sure!** rồi kể ngay 7 câu về một ngày của bạn."
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói suốt 1 phút không bị bí",
        "items": [
          "**Đếm 5 mốc trên bàn tay:** Dậy → Đi học/làm → Ăn trưa → Chiều tối → Cuối tuần. Nói xong một mốc thì chuyển sang ngón tiếp theo, bạn sẽ không bao giờ quên ý.",
          "**Ưu tiên câu ngắn, rõ âm cuối:** Không cần câu dài phức tạp. Nói rõ từng câu ngắn như **I get up at seven. I take a bus to university.** đã rất tự nhiên và dễ nghe.",
          "**Lỡ sai cứ bình tĩnh sửa nhẹ rồi đi tiếp:** Nếu lỡ nói ~~He work~~, chỉ cần thêm nhanh **sorry, he works** rồi nói tiếp câu sau — người bản xứ không chấm điểm hoàn hảo từng giây.",
          "**Bắt từ đầu câu hỏi tiếp nối:** Nghe **What time** → trả lời giờ (**at …**); nghe **Do you usually…?** → trả lời **Yes, I do** / **No, I don't** rồi nói thêm (**always / usually / sometimes / never**); nghe **Where** → trả lời địa điểm (**at / in / near …**)."
        ]
      },
      {
        "t": "speak",
        "id": "a0d14-luyen-noi",
        "part": "1",
        "questions": [
          "Can you tell me about your day?",
          "What time do you usually go home?",
          "Do you usually study English in the evening?",
          "Where do you usually have lunch?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d14-kiem-tra",
    "kind": "review",
    "title": "Kiểm tra chặng 2 (Ngày 8–13)",
    "goal": "Tự đánh giá toàn diện 7 kỹ năng của Chặng 2 và biết chính xác ngày cần ôn lại nếu có phần chưa đạt 70%.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Tổng quan bài kiểm tra Chặng 2",
        "items": [
          "Bài kiểm tra gồm **7 phần** tổng hợp kiến thức từ Ngày 8 đến Ngày 13: Từ vựng, Ngữ pháp, Nghe hiểu, Nghe chép, Dịch, Phát âm và Nói.",
          "Chuẩn đạt: **≥ 70% ở TỪNG PHẦN** (không lấy điểm phần cao bù cho phần thấp).",
          "Tự làm trung thực trong khoảng 15 phút để biết chính xác điểm mạnh và chỗ cần ôn thêm."
        ]
      },
      {
        "t": "p",
        "text": "Chúc mừng bạn đã hoàn thành Chặng 2! Bài kiểm tra này giúp bạn kiểm chứng xem mình đã thật sự dùng được tiếng Anh về giờ giấc, thói quen, văn phòng, chỉ đường và gọi món chưa trước khi bước vào Chặng 3."
      },
      {
        "t": "note",
        "title": "Cách làm bài",
        "items": [
          "Làm lần lượt từ **Phần 1 đến Phần 7**, không mở lại bài cũ hay dùng từ điển trong lúc làm.",
          "Ở **Phần 3 (Nghe hiểu)**, nghe tối đa **2 lần** và chỉ điền **MỘT TỪ VÀ/HOẶC MỘT SỐ** (ONE WORD AND/OR A NUMBER) vào mỗi chỗ trống.",
          "Ở **Phần 6 (Phát âm)** và **Phần 7 (Nói)**, đọc to, rõ miệng và bật đầy đủ âm cuối.",
          "Làm xong, so điểm từng phần với bảng dưới đây. Phần nào chưa đạt, hãy quay lại ôn đúng ngày được ghi ở cột cuối."
        ]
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
            "Phần 1 — Từ vựng",
            "8 câu",
            "≥ 6/8 câu (75%)",
            "Ngày 8–13 (bài Âm & từ)"
          ],
          [
            "Phần 2 — Ngữ pháp",
            "10 câu",
            "≥ 7/10 câu (70%)",
            "Ngày 8–13 (bài Mẫu câu & hội thoại)"
          ],
          [
            "Phần 3 — Nghe hiểu",
            "6 câu",
            "≥ 5/6 câu (83%)",
            "Ngày 8, 12, 13 (phần Nghe ở bài Mẫu câu)"
          ],
          [
            "Phần 4 — Nghe chép",
            "5 mục",
            "≥ 4/5 mục (80%)",
            "Ngày 8, 12, 13 (phần Nghe chép ở Bài tập)"
          ],
          [
            "Phần 5 — Dịch Việt → Anh",
            "6 câu",
            "≥ 5/6 câu (83%)",
            "Ngày 9, 10, 11, 13 (phần Dịch ở bài Mẫu câu)"
          ],
          [
            "Phần 6 — Phát âm",
            "6 dòng",
            "≥ 70 điểm ở ≥ 5/6 dòng",
            "Ngày 14 (bài Ôn âm & từ chặng 2) và Ngày 8–13 (bài Âm & từ)"
          ],
          [
            "Phần 7 — Nói",
            "5 câu hỏi",
            "Trả lời rõ ≥ 4/5 câu (80%)",
            "Ngày 14 (bài My day — 1 phút) và Ngày 8–13 (bài Nói)"
          ]
        ]
      },
      {
        "t": "h",
        "text": "Phần 1 — Từ vựng"
      },
      {
        "t": "mcq",
        "id": "a0d14-kt-tu-vung",
        "title": "Kiểm tra Từ vựng (8 câu)",
        "items": [
          {
            "q": "Đồng nghiệp nhắn: 'The meeting is at half past nine.' Cuộc họp bắt đầu lúc mấy giờ?",
            "options": [
              "9:30",
              "9:15",
              "8:30",
              "9:45"
            ],
            "correct": 0,
            "why": "**half past nine** = 9 giờ rưỡi (9:30). **half** là một nửa (30 phút), **past** là qua."
          },
          {
            "q": "Trong câu 'I always study English in the evening', từ **always** có nghĩa là gì?",
            "options": [
              "Không bao giờ",
              "Thỉnh thoảng",
              "Luôn luôn",
              "Thường xuyên"
            ],
            "correct": 2,
            "why": "**always** = luôn luôn (100%). Còn **usually** = thường xuyên, **sometimes** = thỉnh thoảng, **never** = không bao giờ."
          },
          {
            "q": "Câu nào dùng đúng từ để nói 'Tôi đi xe buýt đến trường'?",
            "options": [
              "I go a bus to school.",
              "I take a bus to school.",
              "I have a bus to school.",
              "I play a bus to school."
            ],
            "correct": 1,
            "why": "Nói đi xe buýt dùng cụm **take a bus** → **I take a bus to school.** (không dùng ~~go a bus~~ hay ~~have a bus~~)."
          },
          {
            "q": "Vào quán ăn, bạn muốn xem **thực đơn** thì dùng từ nào?",
            "options": [
              "bill",
              "cup",
              "glass",
              "menu"
            ],
            "correct": 3,
            "why": "**menu** /ˈmenjuː/ = thực đơn. Còn **bill** là hóa đơn tính tiền, **cup** là tách, **glass** là ly thủy tinh."
          },
          {
            "q": "Điền từ chỉ đơn vị đựng đúng cho nước lọc: 'a ___ of water' (một chai nước).",
            "options": [
              "bottle",
              "cup",
              "bill",
              "bread"
            ],
            "correct": 0,
            "why": "**a bottle of water** = một chai nước. **cup** thường dùng cho đồ nóng như trà hoặc cà phê."
          },
          {
            "q": "Câu 'The canteen is **next to** the office' nghĩa là căng-tin ở đâu?",
            "options": [
              "Ở phía sau văn phòng",
              "Ở bên trong văn phòng",
              "Ở bên cạnh văn phòng",
              "Ở bên dưới văn phòng"
            ],
            "correct": 2,
            "why": "**next to** = ngay bên cạnh. **behind** là phía sau, **in** là bên trong, **under** là bên dưới."
          },
          {
            "q": "Ăn xong bạn muốn xin **hóa đơn** để thanh toán, bạn cần từ nào?",
            "options": [
              "noodles",
              "bill",
              "menu",
              "dong"
            ],
            "correct": 1,
            "why": "**bill** /bɪl/ = hóa đơn tính tiền (ví dụ: **Can I have the bill, please?**)."
          },
          {
            "q": "Số tiền **45.000 đồng** trong tiếng Anh là gì?",
            "options": [
              "forty-five hundred dong",
              "fourteen thousand dong",
              "fifty-four thousand dong",
              "forty-five thousand dong"
            ],
            "correct": 3,
            "why": "**forty-five** = 45 và **thousand** = nghìn → **forty-five thousand dong** = 45.000 đồng."
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 2 — Ngữ pháp"
      },
      {
        "t": "quiz",
        "id": "a0d14-kt-ngu-phap",
        "title": "Kiểm tra Ngữ pháp (10 câu điền từ)",
        "kind": "fill",
        "grammar": "at/on/in · V-s · do/does/doesn't · this/these · there is/are · giới từ nơi chốn · Can/Could I have · How much is/are",
        "items": [
          {
            "q": "Our IT class starts ___ eight o'clock.",
            "answers": [
              "at"
            ],
            "hint": "Giới từ đứng trước giờ (at / on / in)."
          },
          {
            "q": "We have an English class ___ Monday.",
            "answers": [
              "on"
            ],
            "hint": "Giới từ đứng trước thứ trong tuần (at / on / in)."
          },
          {
            "q": "My brother ___ (work) at a software company.",
            "answers": [
              "works"
            ],
            "hint": "Chia động từ 'work' với chủ ngữ số ít 'My brother'."
          },
          {
            "q": "___ she take a bus to university?",
            "answers": [
              "Does"
            ],
            "hint": "Trợ động từ đầu câu hỏi cho chủ ngữ 'she' (Do / Does)."
          },
          {
            "q": "He ___ like coffee. He likes tea.",
            "answers": [
              "doesn't",
              "does not"
            ],
            "hint": "Dạng phủ định cho chủ ngữ 'He' (don't / doesn't)."
          },
          {
            "q": "___ are my books on the desk.",
            "answers": [
              "These"
            ],
            "hint": "Từ chỉ vật ở gần, số nhiều (This / These)."
          },
          {
            "q": "___ two meeting rooms on the second floor.",
            "answers": [
              "There are"
            ],
            "hint": "Điền 'There is' hoặc 'There are' (chú ý 'two meeting rooms')."
          },
          {
            "q": "My laptop is ___ the desk, next to my bag.",
            "answers": [
              "on"
            ],
            "hint": "Giới từ chỉ vị trí 'ở trên mặt bàn' (in / on / under)."
          },
          {
            "q": "___ I have a cup of tea, please?",
            "answers": [
              "Can",
              "Could"
            ],
            "hint": "Từ mở đầu mẫu câu gọi món lịch sự (Can / Could)."
          },
          {
            "q": "How much ___ these two bottles of water?",
            "answers": [
              "are"
            ],
            "hint": "Điền 'is' hoặc 'are' (chú ý 'these two bottles' là số nhiều)."
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 3 — Nghe hiểu"
      },
      {
        "t": "listen",
        "id": "a0d14-kt-nghe",
        "title": "Bài nghe tổng hợp ở công ty phần mềm",
        "note": "Nghe tối đa 2 lần: chị Hạnh báo lịch họp và chỉ đường tới căng-tin cho thực tập sinh Nam, sau đó Nam gọi bữa trưa ở căng-tin. Chú ý bẫy 13/30!",
        "lines": [
          {
            "who": "Hanh",
            "voice": "uk-nu",
            "text": "Good morning, Nam! Our team meeting is on Wednesday.",
            "vi": "Chào buổi sáng Nam! Cuộc họp nhóm của chúng ta vào thứ Tư."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "Wednesday? What time does it start? Nine thirteen?",
            "vi": "Thứ Tư ạ? Cuộc họp bắt đầu lúc mấy giờ ạ? 9 giờ 13 ạ?"
          },
          {
            "who": "Hanh",
            "voice": "uk-nu",
            "text": "No, not thirteen — nine thirty! And it's in Room fourteen.",
            "vi": "Không, không phải 13 — 9 giờ 30! Và họp ở phòng 14."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "Nine thirty, Room fourteen. Thank you! And where is the canteen?",
            "vi": "9 giờ 30, phòng 14. Em cảm ơn chị! À, căng-tin ở đâu vậy chị?"
          },
          {
            "who": "Hanh",
            "voice": "uk-nu",
            "text": "It's on the second floor. Go straight and turn left. It's next to the meeting room.",
            "vi": "Nó ở tầng hai. Em đi thẳng rồi rẽ trái. Nó nằm ngay cạnh phòng họp."
          },
          {
            "who": "Staff",
            "voice": "us-nu",
            "text": "Good afternoon! Would you like the menu?",
            "vi": "Chào buổi trưa! Bạn có muốn xem thực đơn không?"
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "No, thank you. Could I have chicken rice and a bottle of water, please?",
            "vi": "Dạ không, cảm ơn chị. Cho em cơm gà và một chai nước được không ạ?"
          },
          {
            "who": "Staff",
            "voice": "us-nu",
            "text": "Sure! Here you are.",
            "vi": "Được ngay! Của bạn đây."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "Thank you. How much is it?",
            "vi": "Em cảm ơn. Hết bao nhiêu tiền ạ?"
          },
          {
            "who": "Staff",
            "voice": "us-nu",
            "text": "It's forty-five thousand dong.",
            "vi": "Bốn mươi lăm nghìn đồng nhé."
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d14-kt-nghe-dien",
        "title": "Điền thông tin nghe được — ONE WORD AND/OR A NUMBER (6 câu)",
        "kind": "fill",
        "items": [
          {
            "q": "Team meeting day: ___",
            "answers": [
              "Wednesday"
            ],
            "hint": "Điền 1 từ (thứ trong tuần)."
          },
          {
            "q": "Meeting time: 9:___ (chú ý bẫy 13/30)",
            "answers": [
              "30",
              "thirty"
            ],
            "hint": "Điền 1 số (phút)."
          },
          {
            "q": "Canteen floor: the ___ floor",
            "answers": [
              "second",
              "2nd"
            ],
            "hint": "Điền 1 từ hoặc số thứ tự (số tầng, ví dụ: first hoặc 1st)."
          },
          {
            "q": "Directions: go straight and turn ___",
            "answers": [
              "left"
            ],
            "hint": "Điền 1 từ (hướng rẽ)."
          },
          {
            "q": "Nam's food: ___ rice",
            "answers": [
              "chicken"
            ],
            "hint": "Điền 1 từ (tên món ăn)."
          },
          {
            "q": "Total price: ___ thousand dong",
            "answers": [
              "45",
              "forty-five"
            ],
            "hint": "Điền 1 số (giá tiền)."
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 4 — Nghe chép"
      },
      {
        "t": "dictation",
        "id": "a0d14-kt-chep",
        "title": "Nghe chép chính tả (5 mục)",
        "items": [
          {
            "label": "Mục 1 — Giờ họp (chú ý 13/30)",
            "spell": "The meeting is at ten thirty.",
            "answer": "The meeting is at ten thirty.",
            "alt": [
              "The meeting is at 10:30.",
              "The meeting is at ten thirty",
              "The meeting is at 10:30"
            ]
          },
          {
            "label": "Mục 2 — Thói quen ngôi thứ 3",
            "spell": "He gets up at six fifteen.",
            "answer": "He gets up at six fifteen.",
            "alt": [
              "He gets up at 6:15.",
              "He gets up at six fifteen",
              "He gets up at 6:15"
            ]
          },
          {
            "label": "Mục 3 — Vị trí văn phòng",
            "spell": "The office is next to the canteen.",
            "answer": "The office is next to the canteen.",
            "alt": [
              "The office is next to the canteen"
            ]
          },
          {
            "label": "Mục 4 — Gọi đồ uống",
            "spell": "Can I have a cup of tea, please?",
            "answer": "Can I have a cup of tea, please?",
            "alt": [
              "Can I have a cup of tea please?",
              "Can I have a cup of tea, please"
            ]
          },
          {
            "label": "Mục 5 — Giá tiền",
            "spell": "It is thirty-five thousand dong.",
            "answer": "It is thirty-five thousand dong.",
            "alt": [
              "It's thirty-five thousand dong.",
              "It is 35,000 dong.",
              "It's 35,000 dong.",
              "It is 35000 dong.",
              "It's 35000 dong.",
              "It is thirty-five thousand dong"
            ]
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 5 — Dịch Việt sang Anh"
      },
      {
        "t": "quiz",
        "id": "a0d14-kt-dich",
        "title": "Dịch 6 câu Việt → Anh",
        "kind": "translate",
        "items": [
          {
            "q": "Tôi đi xe buýt đi làm lúc 8 giờ.",
            "answers": [
              "I take a bus to work at eight o'clock.",
              "I take a bus to work at 8 o'clock.",
              "I take a bus to work at 8:00.",
              "I take a bus to work at eight.",
              "I take a bus to work at 8.",
              "I take the bus to work at eight o'clock.",
              "I take the bus to work at 8 o'clock.",
              "I take the bus to work at 8:00.",
              "I take the bus to work at eight.",
              "I take the bus to work at 8."
            ],
            "hint": "Dùng: I take a bus to work + at + giờ."
          },
          {
            "q": "Cô ấy luôn học tiếng Anh vào buổi tối.",
            "answers": [
              "She always studies English in the evening.",
              "In the evening, she always studies English.",
              "She always studies English in the evenings.",
              "In the evenings, she always studies English."
            ],
            "hint": "Chủ ngữ 'She' → 'study' thành 'studies'; 'always' đứng trước động từ."
          },
          {
            "q": "Anh ấy không làm việc vào cuối tuần.",
            "answers": [
              "He doesn't work at the weekend.",
              "He does not work at the weekend.",
              "He doesn't work on the weekend.",
              "He does not work on the weekend.",
              "He doesn't work at weekends.",
              "He does not work at weekends.",
              "He doesn't work on weekends.",
              "He does not work on weekends.",
              "At the weekend, he doesn't work.",
              "At the weekend, he does not work."
            ],
            "hint": "Dùng 'doesn't + động từ nguyên mẫu' và cụm cố định 'at the weekend'."
          },
          {
            "q": "Có một chiếc máy tính xách tay trên bàn.",
            "answers": [
              "There is a laptop on the desk.",
              "There's a laptop on the desk.",
              "There is a laptop on the table.",
              "There's a laptop on the table."
            ],
            "hint": "Dùng 'There is' + a laptop + on the desk."
          },
          {
            "q": "Cho tôi một chai nước được không ạ?",
            "answers": [
              "Can I have a bottle of water, please?",
              "Could I have a bottle of water, please?",
              "Can I have a bottle of water?",
              "Could I have a bottle of water?"
            ],
            "hint": "Dùng 'Can I have…' hoặc 'Could I have…' + a bottle of water, please?"
          },
          {
            "q": "Cái này giá bao nhiêu tiền ạ?",
            "answers": [
              "How much is this?",
              "How much is it?"
            ],
            "hint": "Dùng mẫu hỏi giá 'How much is…?'."
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 6 — Phát âm"
      },
      {
        "t": "phatam",
        "id": "a0d14-kt-phat-am",
        "title": "Kiểm tra Phát âm (6 dòng — đạt ≥ 70 điểm ở ≥ 5/6 dòng)",
        "note": "Đọc rõ trọng âm, âm cuối và nối âm tự nhiên. Bạn đạt phần này khi đạt từ 70 điểm trở lên ở ít nhất 5 trên 6 dòng.",
        "items": [
          {
            "text": "I get up at six thirty.",
            "ipa": "aɪ ɡet ʌp æt sɪks θɜːti",
            "vi": "Tôi thức dậy lúc 6 giờ 30."
          },
          {
            "text": "She finishes work at five.",
            "ipa": "ʃiː fɪnɪʃɪz wɜːk æt faɪv",
            "vi": "Cô ấy tan làm lúc 5 giờ."
          },
          {
            "text": "Where do you usually play football?",
            "ipa": "weə duː juː juːʒuəli pleɪ fʊtbɔːl",
            "vi": "Bạn thường chơi bóng đá ở đâu?"
          },
          {
            "text": "There are ten pens in my bag.",
            "ipa": "ðeə ɑː ten penz ɪn maɪ bæɡ",
            "vi": "Có mười cây bút ở trong túi của tôi."
          },
          {
            "text": "We have five laptops at work.",
            "ipa": "wiː hæv faɪv læptɒps æt wɜːk",
            "vi": "Chúng tôi có năm chiếc máy tính xách tay ở chỗ làm."
          },
          {
            "text": "Could I have a glass of juice?",
            "ipa": "kʊd aɪ hæv ə ɡlɑːs əv dʒuːs",
            "vi": "Cho tôi một ly nước ép được không ạ?"
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 7 — Nói"
      },
      {
        "t": "speak",
        "id": "a0d14-kt-noi",
        "part": "1",
        "questions": [
          "What time do you get up every day?",
          "Do you take a bus to university or work?",
          "What is on your desk?",
          "What do you usually have for lunch?",
          "What do you usually do at the weekend?"
        ],
        "muc": "a0"
      }
    ]
  }
];
