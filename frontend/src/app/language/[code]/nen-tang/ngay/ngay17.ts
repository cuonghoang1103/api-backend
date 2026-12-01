/**
 * Tiếng Anh Nền tảng A0 — Ngày 17. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_17: Lesson[] = [
  {
    "id": "a0d17-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: âm yếu /ə/ (schwa)",
    "goal": "Nhận ra và đọc nhẹ âm yếu /ə/ trong từ và câu tự nhiên, đồng thời thuộc 16 từ vựng về kế hoạch và tương lai.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Hôm nay mình học gì?",
        "items": [
          "Nhận biết **âm yếu /ə/** (gọi là ==schwa==) — âm xuất hiện nhiều nhất trong tiếng Anh.",
          "Đọc nhẹ các **từ chức năng** (a, the, to, for, of, and) để câu nói tự nhiên hơn.",
          "Nhận ra cách nói nhanh ==gonna== (going to) và ==wanna== (want to) khi nghe người bản xứ.",
          "Học **16 từ vựng** về kế hoạch, thực tập và tương lai."
        ]
      },
      {
        "t": "h",
        "text": "1. Âm yếu /ə/ (schwa) là gì?"
      },
      {
        "t": "p",
        "text": "**Âm yếu /ə/** (đọc tên là **schwa**) là âm phổ biến nhất trong tiếng Anh. Khi phát âm, miệng thả lỏng hoàn toàn, lưỡi để tự nhiên và phát ra tiếng gần giống chữ **\"ơ\" rất ngắn, rất nhẹ** (chỉ lướt qua). Âm /ə/ chỉ đứng ở **âm tiết không nhấn** (phần trong từ không đọc mạnh lên)."
      },
      {
        "t": "table",
        "head": [
          "Loại từ",
          "Từ / Cụm",
          "IPA Anh-Anh",
          "Lưu ý đọc"
        ],
        "rows": [
          [
            "Từ có 2–3 âm tiết",
            "teacher",
            "/ˈtiːtʃə/",
            "Nhấn đầu **tiː**, đuôi **tʃə** đọc nhẹ."
          ],
          [
            "Từ có 2–3 âm tiết",
            "computer",
            "/kəmˈpjuːtə/",
            "Cả đầu **kəm** và đuôi **tə** đều là /ə/."
          ],
          [
            "Từ có 2–3 âm tiết",
            "banana",
            "/bəˈnɑːnə/",
            "Chỉ nhấn giữa **nɑː**, hai đầu đọc lướt /ə/."
          ],
          [
            "Từ chức năng",
            "a / the / to",
            "/ə/ · /ðə/ · /tə/",
            "Lướt thật nhanh, không đọc nặng."
          ],
          [
            "Từ chức năng",
            "for / of / and",
            "/fə/ · /əv/ · /ənd/",
            "Nối nhẹ vào từ chính phía sau."
          ]
        ]
      },
      {
        "t": "h",
        "text": "2. Dạng yếu khi nói nhanh: gonna & wanna"
      },
      {
        "t": "p",
        "text": "**Từ chức năng** là những từ nhỏ nối câu (như **a, the, to, for, of, and**), không mang nghĩa chính nên người bản xứ luôn đọc ở **dạng yếu** (ngắn và nhẹ). Khi nói nhanh trong giao tiếp hằng ngày, hai cụm rất quen sau đây cũng thường bị lướt:"
      },
      {
        "t": "table",
        "head": [
          "Viết chuẩn",
          "Khi nghe nhanh",
          "Lưu ý quan trọng"
        ],
        "rows": [
          [
            "I'm going to ...",
            "nghe như ==/aɪm ɡənə/== (gonna)",
            "CHỈ để nhận ra khi nghe; khi viết hay phỏng vấn vẫn viết và nói **going to**."
          ],
          [
            "I want to ...",
            "nghe như ==/aɪ ˈwɒnə/== (wanna)",
            "CHỈ để nhận ra khi nghe; khi viết luôn viết đầy đủ **want to**."
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi người Việt hay nhầm",
        "items": [
          "Đọc rõ và nặng từng từ nhỏ bằng nhau: ~~a /eɪ/ cup /kʌp/ of /ɒv/ tea /tiː/~~ → nghe rất cứng và mệt. Hãy đọc nhẹ từ nhỏ, chỉ nhấn từ chính: ==/ə kʌp əv tiː/== (nhấn **cup** và **tea**).",
          "Đọc nặng từ **to** thành ~~/tuː/~~ ở mọi nơi: ~~I want to /tuː/ get a /eɪ/ job.~~ → Sửa: lướt nhẹ thành ==I want to /tə/ get a /ə/ job.==",
          "Viết ==gonna== hoặc ==wanna== vào email, CV hay bài kiểm tra: ~~I'm gonna start tomorrow.~~ → Luôn viết chuẩn: **I'm going to start tomorrow.**"
        ]
      },
      {
        "t": "h",
        "text": "3. Từ vựng về kế hoạch & tương lai (16 từ)"
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "tomorrow",
            "pos": "adv",
            "ipa": "/təˈmɒrəʊ/",
            "vi": "ngày mai",
            "ex": "I'm going to study tomorrow.",
            "exVi": "Ngày mai tôi sẽ học.",
            "more": "Âm tiết đầu đọc nhẹ /tə/."
          },
          {
            "w": "next week",
            "pos": "phr",
            "ipa": "/nekst wiːk/",
            "vi": "tuần tới, tuần sau",
            "ex": "We have a meeting next week.",
            "exVi": "Tuần tới chúng tôi có một cuộc họp."
          },
          {
            "w": "next month",
            "pos": "phr",
            "ipa": "/nekst mʌnθ/",
            "vi": "tháng tới, tháng sau",
            "ex": "She's going to start next month.",
            "exVi": "Tháng tới cô ấy sẽ bắt đầu."
          },
          {
            "w": "next year",
            "pos": "phr",
            "ipa": "/nekst jɪə/",
            "vi": "năm tới, năm sau",
            "ex": "I want to travel next year.",
            "exVi": "Năm sau tôi muốn đi du lịch."
          },
          {
            "w": "this weekend",
            "pos": "phr",
            "ipa": "/ðɪs ˌwiːkˈend/",
            "vi": "cuối tuần này",
            "ex": "I'm free this weekend.",
            "exVi": "Cuối tuần này tôi rảnh."
          },
          {
            "w": "plan",
            "pos": "n / v",
            "ipa": "/plæn/",
            "vi": "kế hoạch; lên kế hoạch",
            "ex": "What is your plan?",
            "exVi": "Kế hoạch của bạn là gì?"
          },
          {
            "w": "learn",
            "pos": "v",
            "ipa": "/lɜːn/",
            "vi": "học (kỹ năng, ngôn ngữ mới)",
            "ex": "I want to learn Java.",
            "exVi": "Tôi muốn học Java.",
            "more": "Khác với study (học ở trường, học bài), learn thường nhấn mạnh học để biết làm một kỹ năng."
          },
          {
            "w": "work",
            "pos": "v",
            "ipa": "/wɜːk/",
            "vi": "làm việc",
            "ex": "I'd like to work in a software company.",
            "exVi": "Tôi muốn làm việc ở một công ty phần mềm.",
            "more": "Dùng với in/at + nơi làm việc: work in/at a company."
          },
          {
            "w": "visit",
            "pos": "v",
            "ipa": "/ˈvɪzɪt/",
            "vi": "thăm, ghé thăm",
            "ex": "I'm going to visit my parents.",
            "exVi": "Tôi sẽ đi thăm bố mẹ."
          },
          {
            "w": "buy",
            "pos": "v",
            "ipa": "/baɪ/",
            "vi": "mua",
            "ex": "He's going to buy a laptop.",
            "exVi": "Anh ấy sẽ mua một chiếc laptop.",
            "more": "Dạng quá khứ đã học là bought."
          },
          {
            "w": "save money",
            "pos": "phr",
            "ipa": "/seɪv ˈmʌni/",
            "vi": "tiết kiệm tiền",
            "ex": "I want to save money.",
            "exVi": "Tôi muốn tiết kiệm tiền."
          },
          {
            "w": "get a job",
            "pos": "phr",
            "ipa": "/ɡet ə dʒɒb/",
            "vi": "xin được việc, có việc làm",
            "ex": "I'd like to get a job soon.",
            "exVi": "Tôi muốn sớm xin được việc."
          },
          {
            "w": "internship",
            "pos": "n",
            "ipa": "/ˈɪntɜːnʃɪp/",
            "vi": "kỳ thực tập",
            "ex": "I want to get an internship.",
            "exVi": "Tôi muốn có một kỳ thực tập.",
            "more": "Bắt đầu bằng âm nguyên âm /ɪ/ nên dùng **an internship**."
          },
          {
            "w": "project",
            "pos": "n",
            "ipa": "/ˈprɒdʒekt/",
            "vi": "dự án",
            "ex": "This is my new IT project.",
            "exVi": "Đây là dự án CNTT mới của tôi."
          },
          {
            "w": "soon",
            "pos": "adv",
            "ipa": "/suːn/",
            "vi": "sớm, sắp tới",
            "ex": "See you soon!",
            "exVi": "Hẹn sớm gặp lại bạn!"
          },
          {
            "w": "future",
            "pos": "n",
            "ipa": "/ˈfjuːtʃə/",
            "vi": "tương lai",
            "ex": "I'd like to be a developer in the future.",
            "exVi": "Trong tương lai tôi muốn làm lập trình viên.",
            "more": "Cụm cố định: **in the future** (trong tương lai)."
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d17-phat-am",
        "title": "Luyện phát âm: thả lỏng âm yếu /ə/",
        "note": "Đọc nhẹ và ngắn ở các chữ in âm /ə/ (a, of, to, the, and, đuôi -er, -ure), chỉ nhấn vào các từ mang nghĩa chính.",
        "items": [
          {
            "text": "a cup of tea",
            "ipa": "ə kʌp əv tiː",
            "vi": "một tách trà"
          },
          {
            "text": "to the canteen",
            "ipa": "tə ðə kæntiːn",
            "vi": "tới căng-tin"
          },
          {
            "text": "tomorrow and next week",
            "ipa": "təmɒrəʊ ənd nekst wiːk",
            "vi": "ngày mai và tuần tới"
          },
          {
            "text": "a software company",
            "ipa": "ə sɒftweə kʌmpəni",
            "vi": "một công ty phần mềm"
          },
          {
            "text": "in the future",
            "ipa": "ɪn ðə fjuːtʃə",
            "vi": "trong tương lai"
          },
          {
            "text": "I'm going to learn Java.",
            "ipa": "aɪm ɡəʊɪŋ tə lɜːn dʒɑːvə",
            "vi": "Tôi sẽ học Java."
          },
          {
            "text": "I want to get a job.",
            "ipa": "aɪ wɒnt tə ɡet ə dʒɒb",
            "vi": "Tôi muốn xin được việc."
          },
          {
            "text": "I'd like to visit my parents.",
            "ipa": "aɪd laɪk tə vɪzɪt maɪ peərənts",
            "vi": "Tôi muốn đi thăm bố mẹ."
          },
          {
            "text": "She's going to buy a computer.",
            "ipa": "ʃiːz ɡəʊɪŋ tə baɪ ə kəmpjuːtə",
            "vi": "Cô ấy sẽ mua một chiếc máy tính."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d17-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: Kế hoạch & mong muốn",
    "goal": "Nói được kế hoạch đã định bằng be going to, nói mong muốn bằng want to và would like to (I'd like to), và hiểu hội thoại về kế hoạch thực tập.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Trọng tâm bài này",
        "items": [
          "Dùng **be going to + V** để nói kế hoạch đã định sẵn (sẽ làm gì).",
          "Dùng **want to + V** để nói mong muốn thân mật và **would like to + V (I'd like to + V)** để nói lịch sự khi phỏng vấn.",
          "Phân biệt 3 mốc thời gian đã học: **hiện tại đơn** (thói quen) — **quá khứ đơn** (đã làm) — **be going to** (sẽ làm).",
          "Nghe hiểu kế hoạch tuần tới của một thực tập sinh CNTT."
        ]
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "S + am / is / are (+ not) + going to + V",
            "vi": "Nói kế hoạch đã dự định trước (V là động từ nguyên thể — dạng gốc không thêm đuôi)",
            "examples": [
              {
                "en": "I'm going to learn Java next week.",
                "vi": "Tuần tới tôi sẽ học Java."
              },
              {
                "en": "She's going to start an internship next month.",
                "vi": "Tháng tới cô ấy sẽ bắt đầu kỳ thực tập."
              },
              {
                "en": "He isn't going to buy a new laptop.",
                "vi": "Anh ấy sẽ không mua laptop mới đâu."
              }
            ]
          },
          {
            "formula": "Are / Is + S + going to + V? · What + are / is + S + going to + V?",
            "vi": "Hỏi về kế hoạch sắp tới",
            "examples": [
              {
                "en": "Are you going to visit your parents this weekend? — Yes, I am. / No, I'm not.",
                "vi": "Cuối tuần này bạn sẽ đi thăm bố mẹ phải không? — Đúng vậy. / Không."
              },
              {
                "en": "What are you going to do this weekend? — I'm going to study English.",
                "vi": "Cuối tuần này bạn định làm gì? — Tôi sẽ học tiếng Anh."
              },
              {
                "en": "What is he going to buy tomorrow? — He's going to buy a new mouse.",
                "vi": "Ngày mai anh ấy định mua gì? — Anh ấy sẽ mua một con chuột mới."
              }
            ]
          },
          {
            "formula": "S + want / wants + to + V",
            "vi": "Nói điều mình muốn (dùng thoải mái với bạn bè, gia đình)",
            "examples": [
              {
                "en": "I want to get a job soon.",
                "vi": "Tôi muốn sớm xin được việc."
              },
              {
                "en": "She wants to travel next year.",
                "vi": "Năm sau cô ấy muốn đi du lịch."
              },
              {
                "en": "Do you want to learn English? — Yes, I do.",
                "vi": "Bạn có muốn học tiếng Anh không? — Có."
              }
            ]
          },
          {
            "formula": "S + would like + to + V (viết tắt: I'd like to + V)",
            "vi": "Nói điều mình muốn một cách lịch sự (rất hay dùng khi phỏng vấn IT)",
            "examples": [
              {
                "en": "I'd like to work in a software company.",
                "vi": "Tôi muốn làm việc ở một công ty phần mềm."
              },
              {
                "en": "I'd like to get an internship soon.",
                "vi": "Tôi muốn sớm có một kỳ thực tập."
              },
              {
                "en": "She would like to be a developer in the future.",
                "vi": "Trong tương lai cô ấy muốn trở thành lập trình viên."
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "going to / want to / would like to + V (động từ nguyên thể)",
        "vi": "Cả 3 cấu trúc đều có **to** và đi với **động từ nguyên thể** (giữ nguyên gốc: learn, buy, work, be — KHÔNG thêm -s, -ed hay -ing). Với **be going to**, luôn nhớ chia **am / is / are** theo chủ ngữ."
      },
      {
        "t": "table",
        "head": [
          "Mốc thời gian",
          "Cấu trúc",
          "Ví dụ so sánh"
        ],
        "rows": [
          [
            "Thói quen (Hiện tại đơn)",
            "S + V / V-s",
            "I **study** English every day."
          ],
          [
            "Đã làm (Quá khứ đơn)",
            "S + V-ed / bất quy tắc",
            "I **studied** English yesterday."
          ],
          [
            "Sẽ làm (Kế hoạch)",
            "S + am/is/are going to + V",
            "I **am going to study** English tomorrow."
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi ngữ pháp hay nhầm",
        "items": [
          "Quên động từ **to be**: ~~I going to learn Java.~~ → Phải có **am**: ==I'm going to learn Java.==",
          "Thêm **-ing** sau **going to**: ~~I'm going to learning Java.~~ → Dùng động từ nguyên thể: ==I'm going to learn Java.==",
          "Quên **to** sau **want / would like**: ~~I want learn Java.~~ hoặc ~~I would like learn Java.~~ → Luôn có **to**: ==I want to learn Java.== / ==I'd like to learn Java.=="
        ]
      },
      {
        "t": "dialogue",
        "title": "Hội thoại: Hai sinh viên FPT nói về kế hoạch sắp tới",
        "lines": [
          {
            "who": "Minh",
            "role": "a",
            "text": "Hi, Linh! What are you going to do this weekend?",
            "vi": "Chào Linh! Cuối tuần này cậu định làm gì?"
          },
          {
            "who": "Linh",
            "role": "b",
            "text": "Hi, Minh! I'm going to visit my parents in my hometown. What about you?",
            "vi": "Chào Minh! Tớ sẽ về quê thăm bố mẹ. Còn cậu thì sao?"
          },
          {
            "who": "Minh",
            "role": "a",
            "text": "I'm going to start my IT project and learn Java.",
            "vi": "Tớ sẽ bắt đầu dự án CNTT và học Java."
          },
          {
            "who": "Linh",
            "role": "b",
            "text": "Great! Are you going to get an internship next month?",
            "vi": "Tuyệt đấy! Tháng sau cậu định đi thực tập à?"
          },
          {
            "who": "Minh",
            "role": "a",
            "text": "Yes, I am. I want to get an internship at a software company.",
            "vi": "Ừ, đúng rồi. Tớ muốn xin thực tập ở một công ty phần mềm."
          },
          {
            "who": "Linh",
            "role": "b",
            "text": "Nice! What do you want to be in the future?",
            "vi": "Hay quá! Trong tương lai cậu muốn làm nghề gì?"
          },
          {
            "who": "Minh",
            "role": "a",
            "text": "I'd like to be a developer. I want to save money and buy a new laptop, too.",
            "vi": "Tớ muốn làm lập trình viên. Tớ cũng muốn tiết kiệm tiền và mua một chiếc laptop mới."
          },
          {
            "who": "Linh",
            "role": "b",
            "text": "Great plan! I'd like to be a tester. I want to travel next year, too.",
            "vi": "Kế hoạch hay đấy! Tớ muốn làm kiểm thử viên. Năm sau tớ cũng muốn đi du lịch nữa."
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d17-nghe",
        "title": "Bài nghe: Kế hoạch tuần tới của thực tập sinh",
        "note": "Nghe cuộc trò chuyện giữa Anna (đồng nghiệp) và Nam (thực tập sinh CNTT). Nghe 1–2 lần trước khi xem chữ.",
        "lines": [
          {
            "who": "Anna",
            "voice": "uk-nu",
            "text": "Hi, Nam. You fixed a big bug yesterday. Great job!",
            "vi": "Chào Nam. Hôm qua bạn sửa được một lỗi lớn đấy. Làm tốt lắm!"
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "Thank you, Anna. I was very busy yesterday, and I was tired.",
            "vi": "Cảm ơn Anna. Hôm qua mình rất bận và cũng khá mệt."
          },
          {
            "who": "Anna",
            "voice": "uk-nu",
            "text": "Are you going to be free this weekend?",
            "vi": "Cuối tuần này bạn có rảnh không?"
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "Yes, I am. I'm going to sleep and visit my friend on Saturday.",
            "vi": "Có chứ. Thứ Bảy mình sẽ ngủ bù và đi thăm bạn."
          },
          {
            "who": "Anna",
            "voice": "uk-nu",
            "text": "What are you going to do next week?",
            "vi": "Tuần sau bạn sẽ làm gì?"
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "On Monday at nine o'clock, I'm going to start a new project.",
            "vi": "9 giờ sáng thứ Hai, mình sẽ bắt đầu một dự án mới."
          },
          {
            "who": "Anna",
            "voice": "uk-nu",
            "text": "Great! What do you want to do next year?",
            "vi": "Tuyệt! Năm sau bạn muốn làm gì?"
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "I'd like to get a job at this company and learn Python. I want to save money, too.",
            "vi": "Mình muốn xin việc ở công ty này và học Python. Mình cũng muốn tiết kiệm tiền nữa."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d17-nghe-hieu",
        "title": "Kiểm tra nghe hiểu",
        "items": [
          {
            "q": "Hôm qua Nam đã làm gì ở công ty?",
            "options": [
              "Bắt đầu một dự án mới",
              "Sửa một lỗi lớn (fixed a big bug)",
              "Đi thăm một người bạn",
              "Mua một chiếc laptop mới"
            ],
            "correct": 1,
            "why": "Anna nói: \"You fixed a big bug yesterday.\""
          },
          {
            "q": "Cuối tuần này Nam có kế hoạch gì?",
            "options": [
              "Học Python ở nhà",
              "Về quê thăm bố mẹ",
              "Ngủ và đi thăm bạn vào thứ Bảy",
              "Đi làm ở văn phòng"
            ],
            "correct": 2,
            "why": "Nam nói: \"I'm going to sleep and visit my friend on Saturday.\""
          },
          {
            "q": "Nam sẽ bắt đầu dự án mới vào lúc nào?",
            "options": [
              "9 giờ thứ Hai tuần sau",
              "8 giờ thứ Ba tuần sau",
              "9 giờ thứ Bảy tuần này",
              "Tháng sau"
            ],
            "correct": 0,
            "why": "Nam nói: \"On Monday at nine o'clock, I'm going to start a new project.\""
          },
          {
            "q": "Năm sau Nam muốn làm gì?",
            "options": [
              "Đi du lịch nước ngoài",
              "Xin việc ở công ty này và học Python",
              "Học Java và làm giáo viên",
              "Nghỉ thực tập sớm"
            ],
            "correct": 1,
            "why": "Nam nói: \"I'd like to get a job at this company and learn Python.\""
          },
          {
            "q": "Ngoài công việc và học Python, Nam còn muốn làm gì?",
            "options": [
              "Mua điện thoại mới",
              "Chơi thể thao mỗi ngày",
              "Tiết kiệm tiền",
              "Đổi sang công ty khác"
            ],
            "correct": 2,
            "why": "Nam nói ở câu cuối: \"I want to save money, too.\""
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d17-ghep",
        "title": "Ghép câu đúng (chú ý mảnh nhiễu)",
        "items": [
          {
            "vi": "Tuần tới tôi sẽ học Java.",
            "chips": [
              "I'm",
              "going",
              "to",
              "learn",
              "Java",
              "next week.",
              "learning",
              "is"
            ],
            "answer": [
              "I'm",
              "going",
              "to",
              "learn",
              "Java",
              "next week."
            ]
          },
          {
            "vi": "Cuối tuần này bạn định làm gì?",
            "chips": [
              "What",
              "are",
              "you",
              "going",
              "to",
              "do",
              "this weekend?",
              "is",
              "doing"
            ],
            "answer": [
              "What",
              "are",
              "you",
              "going",
              "to",
              "do",
              "this weekend?"
            ]
          },
          {
            "vi": "Tháng tới cô ấy sẽ mua một chiếc laptop mới.",
            "chips": [
              "She's",
              "going",
              "to",
              "buy",
              "a",
              "new",
              "laptop",
              "next month.",
              "buying",
              "are"
            ],
            "answer": [
              "She's",
              "going",
              "to",
              "buy",
              "a",
              "new",
              "laptop",
              "next month."
            ]
          },
          {
            "vi": "Tôi muốn sớm có một kỳ thực tập.",
            "chips": [
              "I",
              "want",
              "to",
              "get",
              "an",
              "internship",
              "soon.",
              "a",
              "wants"
            ],
            "answer": [
              "I",
              "want",
              "to",
              "get",
              "an",
              "internship",
              "soon."
            ]
          },
          {
            "vi": "Tôi muốn làm việc ở một công ty phần mềm. (lịch sự)",
            "chips": [
              "I'd",
              "like",
              "to",
              "work",
              "in",
              "a",
              "software company.",
              "want",
              "working"
            ],
            "answer": [
              "I'd",
              "like",
              "to",
              "work",
              "in",
              "a",
              "software company."
            ]
          },
          {
            "vi": "Ngày mai anh ấy sẽ đi thăm bố mẹ phải không?",
            "chips": [
              "Is",
              "he",
              "going",
              "to",
              "visit",
              "his",
              "parents",
              "tomorrow?",
              "Are",
              "her"
            ],
            "answer": [
              "Is",
              "he",
              "going",
              "to",
              "visit",
              "his",
              "parents",
              "tomorrow?"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d17-dich",
        "title": "Dịch câu Việt → Anh",
        "kind": "translate",
        "grammar": "be going to + V / want to + V / would like to + V",
        "items": [
          {
            "q": "Ngày mai tôi sẽ bắt đầu một dự án mới.",
            "answers": [
              "I'm going to start a new project tomorrow.",
              "I am going to start a new project tomorrow.",
              "Tomorrow, I'm going to start a new project.",
              "Tomorrow, I am going to start a new project.",
              "Tomorrow I'm going to start a new project.",
              "Tomorrow I am going to start a new project."
            ],
            "hint": "Dùng be going to + start"
          },
          {
            "q": "Tôi muốn tiết kiệm tiền. (dùng want to)",
            "answers": [
              "I want to save money."
            ],
            "hint": "tiết kiệm tiền = save money"
          },
          {
            "q": "Tôi muốn làm việc ở một công ty phần mềm. (cách nói lịch sự)",
            "answers": [
              "I'd like to work in a software company.",
              "I would like to work in a software company.",
              "I'd like to work at a software company.",
              "I would like to work at a software company."
            ],
            "hint": "Dùng I'd like to + work"
          },
          {
            "q": "Cuối tuần này bạn sẽ đi thăm bố mẹ phải không?",
            "answers": [
              "Are you going to visit your parents this weekend?",
              "This weekend, are you going to visit your parents?",
              "This weekend are you going to visit your parents?"
            ],
            "hint": "Câu hỏi: Are you going to + V...?"
          },
          {
            "q": "Năm sau tôi sẽ đi du lịch.",
            "answers": [
              "I'm going to travel next year.",
              "I am going to travel next year.",
              "Next year, I'm going to travel.",
              "Next year, I am going to travel.",
              "Next year I'm going to travel.",
              "Next year I am going to travel."
            ],
            "hint": "đi du lịch = travel"
          }
        ]
      }
    ]
  },
  {
    "id": "a0d17-noi",
    "kind": "speaking",
    "title": "Nói: Kế hoạch kỳ tới & tương lai",
    "goal": "Tự tin nói 5–6 câu liên tục về kế hoạch sắp tới, kỳ thực tập và mong muốn nghề nghiệp của bản thân.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Trước khi bấm nút nói",
        "items": [
          "Đọc to **6 câu mẫu** để quen miệng với cụm **I'm going to**, **I want to**, **I'd like to**.",
          "Thả lỏng âm yếu **/ə/** ở các chữ nhỏ (**to, a, the**).",
          "Tự trả lời **6 câu hỏi ngắn** bằng thông tin thật của bạn."
        ]
      },
      {
        "t": "h",
        "text": "Bài nói mẫu: Kế hoạch năm tới & tương lai (6 câu)"
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "This weekend, I'm going to visit my parents in my hometown.",
            "vi": "Cuối tuần này, tôi sẽ về quê thăm bố mẹ."
          },
          {
            "en": "Next month, I'm going to start a new IT project at FPT.",
            "vi": "Tháng tới, tôi sẽ bắt đầu một dự án CNTT mới ở FPT."
          },
          {
            "en": "I'm going to study English and learn Java every day.",
            "vi": "Tôi sẽ học tiếng Anh và học Java mỗi ngày."
          },
          {
            "en": "Next year, I want to get an internship at a software company.",
            "vi": "Năm sau, tôi muốn có một kỳ thực tập ở một công ty phần mềm."
          },
          {
            "en": "I want to save money and buy a new laptop, too.",
            "vi": "Tôi cũng muốn tiết kiệm tiền và mua một chiếc laptop mới."
          },
          {
            "en": "In the future, I'd like to be a software developer and travel.",
            "vi": "Trong tương lai, tôi muốn trở thành lập trình viên phần mềm và đi du lịch."
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói — không bị đứng hình",
        "items": [
          "Chỉ cần nhớ **3 khung mở đầu**: ==I'm going to...== (sẽ làm) → ==I want to...== (muốn làm) → ==I'd like to...== (muốn làm — lịch sự).",
          "Nói **chậm rãi từng cụm**, ngắt hơi nhẹ sau mốc thời gian: **Next year, / I want to get / an internship.**",
          "Đừng sợ sai hay ngại giọng chưa hay — đọc to thành tiếng mỗi ngày sẽ giúp miệng quen phản xạ khi đi phỏng vấn thực tập IT."
        ]
      },
      {
        "t": "speak",
        "id": "a0d17-luyen-noi",
        "part": "1",
        "questions": [
          "What are you going to do tomorrow?",
          "What are you going to do this weekend?",
          "Are you going to start a new project next month?",
          "What do you want to do next year?",
          "What do you want to be in the future?",
          "Where do you want to work in the future?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d17-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 17",
    "goal": "Củng cố chắc be going to, want to, would like to, luyện nghe âm yếu /ə/ và ôn lại quá khứ đơn, was/were, hiện tại đơn.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Gồm 25 câu (có ôn bài cũ)",
        "items": [
          "Điền từ vào chỗ trống (8 câu — kết hợp ôn quá khứ đơn, was/were và hiện tại đơn).",
          "Trắc nghiệm phát âm & ngữ pháp (6 câu).",
          "Nghe chép chính tả 5 câu ngắn có âm yếu /ə/.",
          "Dịch câu Việt → Anh (6 câu — vừa luyện bài mới vừa ôn bài cũ)."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d17-bt-dien",
        "title": "Phần 1: Điền từ đúng vào chỗ trống (8 câu)",
        "kind": "fill",
        "grammar": "be going to / want to / would like to + Ôn quá khứ & hiện tại đơn",
        "items": [
          {
            "q": "I ___ going to learn Java next week.",
            "answers": [
              "am"
            ],
            "hint": "Động từ to be đi với I"
          },
          {
            "q": "She is going to ___ (thăm) her parents this weekend.",
            "answers": [
              "visit"
            ],
            "hint": "Sau going to dùng động từ nguyên thể"
          },
          {
            "q": "Do you want ___ (get) an internship next month?",
            "answers": [
              "to get"
            ],
            "hint": "Sau want dùng to + V nguyên thể"
          },
          {
            "q": "I'd ___ to work in a software company.",
            "answers": [
              "like"
            ],
            "hint": "Mẫu câu nói mong muốn lịch sự"
          },
          {
            "q": "___ they going to start the project tomorrow?",
            "answers": [
              "Are"
            ],
            "hint": "Câu hỏi to be với chủ ngữ they (viết hoa chữ đầu)"
          },
          {
            "q": "(Ôn tập) Yesterday, I ___ very busy and tired.",
            "answers": [
              "was"
            ],
            "hint": "Quá khứ của to be đi với I"
          },
          {
            "q": "(Ôn tập) Last week, I ___ (go) to the office at eight o'clock.",
            "answers": [
              "went"
            ],
            "hint": "Quá khứ bất quy tắc của động từ go"
          },
          {
            "q": "(Ôn tập) Every day, he ___ (study) English in the morning.",
            "answers": [
              "studies"
            ],
            "hint": "Hiện tại đơn ngôi he của động từ study"
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d17-bt-trac-nghiem",
        "title": "Phần 2: Trắc nghiệm (6 câu)",
        "items": [
          {
            "q": "Trong câu \"I'm going to get a job.\", những từ nào thường đọc lướt bằng âm yếu /ə/?",
            "options": [
              "to và a",
              "going và get",
              "job và I'm",
              "get và job"
            ],
            "correct": 0,
            "why": "to (/tə/) và a (/ə/) là các từ chức năng nên thường đọc nhẹ bằng âm yếu /ə/."
          },
          {
            "q": "Chọn câu ĐÚNG ngữ pháp khi nói về kế hoạch:",
            "options": [
              "I going to buy a laptop.",
              "I'm going to buying a laptop.",
              "I'm going to buy a laptop.",
              "I am going buy a laptop."
            ],
            "correct": 2,
            "why": "Cấu trúc đúng là S + am/is/are + going to + V nguyên thể: \"I'm going to buy a laptop.\""
          },
          {
            "q": "Khi phỏng vấn thực tập IT, câu nào lịch sự và ĐÚNG ngữ pháp nhất?",
            "options": [
              "I'd like to work in your company.",
              "I'd like work in your company.",
              "I want working in your company.",
              "I going to work in your company."
            ],
            "correct": 0,
            "why": "Cấu trúc lịch sự là would like to + V nguyên thể (I'd like to work...)."
          },
          {
            "q": "(Ôn tập) Chọn câu hỏi ĐÚNG về ngày hôm qua:",
            "options": [
              "Did you went to class yesterday?",
              "Did you go to class yesterday?",
              "Do you went to class yesterday?",
              "Were you go to class yesterday?"
            ],
            "correct": 1,
            "why": "Câu hỏi quá khứ với động từ thường dùng Did + S + V nguyên thể: \"Did you go...?\""
          },
          {
            "q": "(Ôn tập) Điền từ đúng vào chỗ trống: \"___ you free last Sunday?\"",
            "options": [
              "Was",
              "Did",
              "Were",
              "Are"
            ],
            "correct": 2,
            "why": "free là tính từ, mốc thời gian last Sunday (quá khứ) và chủ ngữ you → dùng Were."
          },
          {
            "q": "(Ôn tập) Chọn câu phủ định ĐÚNG ở hiện tại đơn:",
            "options": [
              "She don't like coffee.",
              "She doesn't likes coffee.",
              "She isn't like coffee.",
              "She doesn't like coffee."
            ],
            "correct": 3,
            "why": "Với chủ ngữ she ở hiện tại đơn, phủ định dùng doesn't + V nguyên thể (like)."
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d17-bt-nghe-chep",
        "title": "Phần 3: Nghe chép chính tả (5 câu ngắn có âm yếu /ə/)",
        "items": [
          {
            "label": "Câu 1 — nghe dạng yếu của a và of",
            "spell": "a cup of tea",
            "answer": "a cup of tea",
            "alt": [
              "A cup of tea."
            ]
          },
          {
            "label": "Câu 2 — nghe dạng yếu của to",
            "spell": "I'm going to learn Java.",
            "answer": "I'm going to learn Java.",
            "alt": [
              "I am going to learn Java.",
              "I'm going to learn Java"
            ]
          },
          {
            "label": "Câu 3 — nghe dạng yếu của to và a",
            "spell": "I want to get a job.",
            "answer": "I want to get a job.",
            "alt": [
              "I want to get a job"
            ]
          },
          {
            "label": "Câu 4 — nghe dạng yếu của the và future",
            "spell": "I'd like to travel in the future.",
            "answer": "I'd like to travel in the future.",
            "alt": [
              "I would like to travel in the future.",
              "I'd like to travel in the future"
            ]
          },
          {
            "label": "Câu 5 — nghe câu hỏi kế hoạch ngày mai",
            "spell": "What are you going to do tomorrow?",
            "answer": "What are you going to do tomorrow?",
            "alt": [
              "What are you going to do tomorrow"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d17-bt-dich",
        "title": "Phần 4: Dịch câu Việt → Anh (6 câu)",
        "kind": "translate",
        "grammar": "Tổng hợp Ngày 17 + Ôn tập quá khứ & hiện tại đơn",
        "items": [
          {
            "q": "Tháng tới tôi sẽ mua một chiếc laptop mới.",
            "answers": [
              "I'm going to buy a new laptop next month.",
              "I am going to buy a new laptop next month.",
              "Next month, I'm going to buy a new laptop.",
              "Next month, I am going to buy a new laptop.",
              "Next month I'm going to buy a new laptop.",
              "Next month I am going to buy a new laptop."
            ],
            "hint": "be going to + buy a new laptop"
          },
          {
            "q": "Trong tương lai tôi muốn làm lập trình viên. (cách nói lịch sự)",
            "answers": [
              "I'd like to be a developer in the future.",
              "I would like to be a developer in the future.",
              "In the future, I'd like to be a developer.",
              "In the future, I would like to be a developer.",
              "I'd like to be a software developer in the future.",
              "I would like to be a software developer in the future.",
              "In the future, I'd like to be a software developer.",
              "In the future, I would like to be a software developer.",
              "In the future I'd like to be a developer.",
              "In the future I would like to be a developer.",
              "In the future I'd like to be a software developer.",
              "In the future I would like to be a software developer."
            ],
            "hint": "Dùng I'd like to be + a developer"
          },
          {
            "q": "Cô ấy muốn học tiếng Anh và tiết kiệm tiền. (dùng want to)",
            "answers": [
              "She wants to learn English and save money.",
              "She wants to study English and save money."
            ],
            "hint": "Chú ý chia wants theo chủ ngữ She"
          },
          {
            "q": "(Ôn tập) Hôm qua tôi đã sửa một lỗi ở văn phòng.",
            "answers": [
              "I fixed a bug at the office yesterday.",
              "Yesterday, I fixed a bug at the office.",
              "Yesterday I fixed a bug at the office.",
              "I fixed a bug in the office yesterday.",
              "Yesterday, I fixed a bug in the office.",
              "Yesterday I fixed a bug in the office."
            ],
            "hint": "Quá khứ đơn: fixed a bug"
          },
          {
            "q": "(Ôn tập) Tuần trước họ không bận.",
            "answers": [
              "They weren't busy last week.",
              "They were not busy last week.",
              "Last week, they weren't busy.",
              "Last week, they were not busy.",
              "Last week they weren't busy.",
              "Last week they were not busy."
            ],
            "hint": "Phủ định quá khứ của to be với they = weren't"
          },
          {
            "q": "(Ôn tập) Mỗi ngày tôi thức dậy lúc 7 giờ.",
            "answers": [
              "I get up at seven o'clock every day.",
              "I get up at 7 o'clock every day.",
              "I get up at 7 a.m. every day.",
              "I get up at seven a.m. every day.",
              "I get up at seven every day.",
              "I get up at 7 every day.",
              "Every day, I get up at seven o'clock.",
              "Every day, I get up at 7 o'clock.",
              "Every day, I get up at 7 a.m.",
              "Every day, I get up at seven a.m.",
              "Every day, I get up at seven.",
              "Every day, I get up at 7.",
              "Every day I get up at seven o'clock.",
              "Every day I get up at 7 o'clock.",
              "Every day I get up at 7 a.m.",
              "Every day I get up at seven a.m.",
              "Every day I get up at seven.",
              "Every day I get up at 7."
            ],
            "hint": "Hiện tại đơn: get up at + giờ"
          }
        ]
      }
    ]
  }
];
