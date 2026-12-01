/**
 * Tiếng Anh Nền tảng A0 — Ngày 7. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_7: Lesson[] = [
  {
    "id": "a0d7-on-am",
    "kind": "vocab",
    "title": "Ôn âm & từ chặng 1",
    "goal": "Ôn lại 6 nhóm phát âm cốt lõi từ Ngày 1 đến Ngày 6 và đọc trôi chảy các câu ngắn đúng âm cuối, đúng nguyên âm và phụ âm dễ nhầm.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài ôn âm",
        "items": [
          "Nhìn lại toàn bộ **6 nhóm âm** đã học trong Chặng 1 (Ngày 1–6).",
          "Tránh các lỗi người Việt hay mắc nhất: nuốt âm cuối, nhầm **/θ/ – /ð/**, **/s/ – /ʃ/**, **/ɪ/ – /iː/**, **/r/ – /l/**.",
          "Luyện đọc thành tiếng 8 câu ngắn qua máy chấm phát âm để làm nóng miệng trước khi tự giới thiệu."
        ]
      },
      {
        "t": "h",
        "text": "Tổng hợp 6 nhóm âm Chặng 1"
      },
      {
        "t": "p",
        "text": "Trước khi làm bài kiểm tra, bạn hãy xem nhanh bảng dưới đây và đọc to từng từ ví dụ. Chú ý dấu nhấn **ˈ** đặt trước âm tiết đọc mạnh hơn và nhớ ==bật rõ âm cuối==."
      },
      {
        "t": "table",
        "head": [
          "Nhóm âm",
          "Cách đọc ngắn gọn",
          "Ví dụ (IPA Anh-Anh)"
        ],
        "rows": [
          [
            "1. Tên chữ cái (Ngày 1)",
            "Phân biệt rõ **G** và **J**, **Z** đọc kiểu Anh-Anh là **/zed/**",
            "**name** /neɪm/, **Z** /zed/"
          ],
          [
            "2. Âm cuối & -teen (Ngày 2)",
            "Không nuốt âm cuối **/t/ /v/ /ks/ /n/ /lv/**; đuôi **-teen** nhấn cuối",
            "**five** /faɪv/, **twelve** /twelv/"
          ],
          [
            "3. Cặp /θ/ và /ð/ (Ngày 3)",
            "Đặt đầu lưỡi giữa hai hàm răng: **/θ/** thổi hơi nhẹ, **/ð/** rung cổ họng",
            "**three** /θriː/, **this** /ðɪs/"
          ],
          [
            "4. Cặp /s/ và /ʃ/ (Ngày 4)",
            "**/s/** cười nhẹ hai hàm răng khép; **/ʃ/** chu môi tròn như ra hiệu giữ im lặng",
            "**student** /ˈstjuːdnt/, **she** /ʃiː/"
          ],
          [
            "5. Cặp /ɪ/ và /iː/ (Ngày 5)",
            "**/ɪ/** ngắn, thả lỏng miệng; **/iː/** kéo dài, khóe miệng kéo sang hai bên",
            "**live** /lɪv/, **meet** /miːt/"
          ],
          [
            "6. /r/ – /l/ & đuôi -s (Ngày 6)",
            "**/r/** cong lưỡi không chạm vòm miệng; **/l/** chạm đầu lưỡi sau răng trên; đuôi **-s** có 3 cách đọc **/s/ /z/ /ɪz/**",
            "**read** /riːd/, **like** /laɪk/; **books** /bʊks/, **games** /ɡeɪmz/, **ages** /ˈeɪdʒɪz/"
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi hay nhầm ở Chặng 1",
        "items": [
          "Đọc chữ **Z** thành ~~di~~ → theo chuẩn Anh-Anh đọc rõ là ==/zed/==.",
          "Nuốt âm cuối khiến **five** thành ~~phai~~, **six** thành ~~xích~~ → bật nhẹ **/v/** và **/ks/**: ==/faɪv/==, ==/sɪks/==.",
          "Đọc **three** thành ~~tri~~ hoặc ~~sờ-ri~~ → đặt đầu lưỡi giữa hai răng thổi nhẹ ==/θriː/==.",
          "Đọc **she** thành ~~xi~~ (giống **see**) → phải chu môi tròn cho âm ==/ʃ/==: ==/ʃiː/==.",
          "Đọc **live** (sống) kéo dài như **leave** → **live** dùng âm **/ɪ/** ngắn gọn ==/lɪv/==.",
          "Quên đọc đuôi **-s** ở danh từ số nhiều: ~~three book~~ → phải nói ==three books== /θriː bʊks/."
        ]
      },
      {
        "t": "phatam",
        "id": "a0d7-phat-am",
        "title": "Luyện đọc 6 nhóm âm (8 dòng)",
        "note": "Đọc chậm, rõ từng từ và giữ đúng âm cuối. Mỗi nhóm âm đều xuất hiện ít nhất 1 dòng.",
        "items": [
          {
            "text": "G J V Z",
            "ipa": "dʒiː dʒeɪ viː zed",
            "vi": "Chữ G, J, V, Z (nhóm tên chữ cái)"
          },
          {
            "text": "Five six eight twelve",
            "ipa": "faɪv sɪks eɪt twelv",
            "vi": "Năm, sáu, tám, mười hai (nhóm âm cuối)"
          },
          {
            "text": "I am nineteen years old.",
            "ipa": "aɪ æm naɪntiːn jɪəz əʊld",
            "vi": "Tôi mười chín tuổi. (nhóm -teen và âm cuối)"
          },
          {
            "text": "This is my brother. He is thirteen.",
            "ipa": "ðɪs ɪz maɪ brʌðə hiː ɪz θɜːtiːn",
            "vi": "Đây là anh/em trai tôi. Cậu ấy mười ba tuổi. (nhóm /θ/ và /ð/)"
          },
          {
            "text": "She is a software tester.",
            "ipa": "ʃiː ɪz ə sɒftweə testə",
            "vi": "Cô ấy là kiểm thử viên phần mềm. (nhóm /s/ và /ʃ/)"
          },
          {
            "text": "Six people live in this city.",
            "ipa": "sɪks piːpəl lɪv ɪn ðɪs sɪti",
            "vi": "Sáu người sống ở thành phố này. (nhóm /ɪ/ và /iː/)"
          },
          {
            "text": "I like reading and playing football.",
            "ipa": "aɪ laɪk riːdɪŋ ænd pleɪɪŋ fʊtbɔːl",
            "vi": "Tôi thích đọc sách và chơi bóng đá. (nhóm /r/ và /l/)"
          },
          {
            "text": "Students, names and ages",
            "ipa": "stjuːdnts neɪmz ænd eɪdʒɪz",
            "vi": "Sinh viên, tên và tuổi (nhóm đuôi -s /s/ /z/ /ɪz/)"
          }
        ]
      }
    ]
  },
  {
    "id": "a0d7-mau-cau",
    "kind": "conversation",
    "title": "Ghép bài tự giới thiệu 30 giây",
    "goal": "Ghép được bài tự giới thiệu bản thân hoàn chỉnh trong 30 giây theo khung 6 câu từ kiến thức Ngày 1–6.",
    "minutes": 10,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài ghép mẫu câu",
        "items": [
          "Nắm chắc **khung 6 câu** tự giới thiệu chuẩn cho lớp học ở trường FPT hoặc buổi đầu thực tập IT.",
          "Đọc 2 bài mẫu hoàn chỉnh (sinh viên năm hai và thực tập sinh IT).",
          "Nghe hiểu 1 bài tự giới thiệu mới và luyện ghép lại 6 câu đúng ngữ pháp."
        ]
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "1. Chào: Hello! / Good morning! / Good afternoon!",
            "vi": "Mở đầu lịch sự bằng lời chào phù hợp thời điểm trong ngày.",
            "examples": [
              {
                "en": "Hello! Nice to meet you.",
                "vi": "Xin chào! Rất vui được gặp bạn."
              },
              {
                "en": "Good afternoon! Nice to meet you.",
                "vi": "Chào buổi chiều! Rất vui được gặp bạn."
              }
            ]
          },
          {
            "formula": "2. Tên: My name is + N. / I'm + N.",
            "vi": "Giới thiệu tên của mình (có thể đánh vần thêm nếu người nghe chưa rõ).",
            "examples": [
              {
                "en": "My name is Minh.",
                "vi": "Tên tôi là Minh."
              },
              {
                "en": "I'm Linh. It's L-I-N-H.",
                "vi": "Tôi là Linh. Đánh vần là L-I-N-H."
              }
            ]
          },
          {
            "formula": "3. Tuổi: I'm + [số] + years old.",
            "vi": "Nói tuổi bằng động từ **to be** (không dùng ~~I have 20 years old~~).",
            "examples": [
              {
                "en": "I'm nineteen years old.",
                "vi": "Tôi mười chín tuổi."
              },
              {
                "en": "I'm twenty.",
                "vi": "Tôi hai mươi tuổi."
              }
            ]
          },
          {
            "formula": "4. Quê & nơi sống: I'm from + N, and I live in + N.",
            "vi": "Nói quê quán (**from**) và thành phố hiện đang sống (**live in**).",
            "examples": [
              {
                "en": "I'm from Hai Phong, and I live in Hanoi.",
                "vi": "Tôi đến từ Hải Phòng và tôi sống ở Hà Nội."
              },
              {
                "en": "I'm from Da Nang, and I live in Ho Chi Minh City.",
                "vi": "Tôi đến từ Đà Nẵng và tôi sống ở Thành phố Hồ Chí Minh."
              }
            ]
          },
          {
            "formula": "5. Học / nghề & mục tiêu: I'm a/an + N. I want to be a/an + N.",
            "vi": "Giới thiệu việc học hoặc vị trí thực tập, kèm nghề nghiệp mơ ước (**an** trước âm nguyên âm như **IT**, **intern**, **engineer**).",
            "examples": [
              {
                "en": "I'm an IT student at FPT University. I want to be a software developer.",
                "vi": "Tôi là sinh viên CNTT ở Đại học FPT. Tôi muốn trở thành lập trình viên phần mềm."
              },
              {
                "en": "I'm an IT intern at a software company. I want to be a software engineer.",
                "vi": "Tôi là thực tập sinh CNTT ở một công ty phần mềm. Tôi muốn trở thành kỹ sư phần mềm."
              }
            ]
          },
          {
            "formula": "6. Gia đình hoặc sở thích: We are a family of + [số]. / There are + [số] + people in my family. / I like + N / V-ing.",
            "vi": "Chốt bài bằng 1–2 câu về gia đình hoặc sở thích rồi nói **Thank you!** hoặc **Nice to meet you!**",
            "examples": [
              {
                "en": "We are a family of four. I have one sister.",
                "vi": "Gia đình tôi có bốn người. Tôi có một chị/em gái."
              },
              {
                "en": "I like coding and playing football because they're fun.",
                "vi": "Tôi thích lập trình và chơi bóng đá vì chúng rất vui."
              }
            ]
          }
        ]
      },
      {
        "t": "h",
        "text": "Hai bài tự giới thiệu mẫu (30 giây)"
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "Hello! My name is Minh. I'm nineteen years old. I'm from Hai Phong, and I live in Hanoi. I'm an IT student at FPT University, and I want to be a software developer. I like coding and playing football because they are fun. Nice to meet you!",
            "vi": "Mẫu 1 (Sinh viên năm hai): Xin chào! Tên tôi là Minh. Tôi mười chín tuổi. Tôi đến từ Hải Phòng và tôi sống ở Hà Nội. Tôi là sinh viên CNTT tại Đại học FPT, và tôi muốn trở thành lập trình viên phần mềm. Tôi thích lập trình và chơi bóng đá vì chúng rất vui. Rất vui được gặp bạn!"
          },
          {
            "en": "Good morning! I'm Linh. I'm twenty years old. I'm from Da Nang, and I live in Ho Chi Minh City. I'm an IT intern at a software company, and I want to be a software engineer. We are a family of four. I have one brother. I love music and watching movies. Thank you!",
            "vi": "Mẫu 2 (Thực tập sinh IT): Chào buổi sáng! Tôi là Linh. Tôi hai mươi tuổi. Tôi đến từ Đà Nẵng và tôi sống ở Thành phố Hồ Chí Minh. Tôi là thực tập sinh CNTT ở một công ty phần mềm, và tôi muốn trở thành kỹ sư phần mềm. Gia đình tôi có bốn người. Tôi có một anh/em trai. Tôi rất thích âm nhạc và xem phim. Cảm ơn bạn!"
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d7-nghe",
        "title": "Nghe bài tự giới thiệu của Nam",
        "note": "Nghe 2 lần không nhìn chữ trước, sau đó kiểm tra lại lời dịch và làm 5 câu hỏi trắc nghiệm bên dưới.",
        "lines": [
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "Good afternoon! My name is Nam.",
            "vi": "Chào buổi chiều! Tên tôi là Nam."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "I'm nineteen years old.",
            "vi": "Tôi mười chín tuổi."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "I'm from Hue, a beautiful city in Vietnam, and I live in Da Nang.",
            "vi": "Tôi đến từ Huế, một thành phố đẹp ở Việt Nam, và tôi sống ở Đà Nẵng."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "I'm an IT student at FPT University.",
            "vi": "Tôi là sinh viên CNTT tại Đại học FPT."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "I want to be a software developer.",
            "vi": "Tôi muốn trở thành một lập trình viên phần mềm."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "We are a family of four. I have one sister.",
            "vi": "Gia đình tôi có bốn người. Tôi có một chị/em gái."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "I like reading books and coding, because coding is interesting. I don't like cooking.",
            "vi": "Tôi thích đọc sách và lập trình, vì lập trình thú vị. Tôi không thích nấu ăn."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "Nice to meet you!",
            "vi": "Rất vui được gặp bạn!"
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d7-nghe-hieu",
        "title": "Nghe hiểu bài giới thiệu của Nam",
        "items": [
          {
            "q": "Nam bao nhiêu tuổi?",
            "options": [
              "17 tuổi",
              "18 tuổi",
              "19 tuổi",
              "20 tuổi"
            ],
            "correct": 2,
            "why": "Nam nói: **I'm nineteen years old.** (nineteen = 19)."
          },
          {
            "q": "Nam hiện đang sống ở thành phố nào?",
            "options": [
              "Hue",
              "Da Nang",
              "Hanoi",
              "Ho Chi Minh City"
            ],
            "correct": 1,
            "why": "Nam đến từ Huế (**I'm from Hue**), nhưng hiện đang sống ở Đà Nẵng (**and I live in Da Nang**)."
          },
          {
            "q": "Nam muốn trở thành nghề gì?",
            "options": [
              "A software developer",
              "A teacher",
              "A software tester",
              "An IT intern"
            ],
            "correct": 0,
            "why": "Nam nói rõ: **I want to be a software developer.** (lập trình viên phần mềm)."
          },
          {
            "q": "Gia đình Nam có mấy người?",
            "options": [
              "3 người",
              "5 người",
              "2 người",
              "4 người"
            ],
            "correct": 3,
            "why": "Nam nói: **We are a family of four. I have one sister.** (Gia đình có 4 người)."
          },
          {
            "q": "Nam KHÔNG thích làm việc nào sau đây?",
            "options": [
              "Reading books",
              "Coding",
              "Cooking",
              "Music"
            ],
            "correct": 2,
            "why": "Nam nói: **I don't like cooking.** (Tôi không thích nấu ăn)."
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d7-ghep",
        "title": "Ghép 6 câu tự giới thiệu hoàn chỉnh",
        "items": [
          {
            "vi": "Chào buổi sáng! Tên tôi là Hùng.",
            "chips": [
              "Good morning!",
              "My",
              "name",
              "is",
              "Hung.",
              "am",
              "Your"
            ],
            "answer": [
              "Good morning!",
              "My",
              "name",
              "is",
              "Hung."
            ]
          },
          {
            "vi": "Tôi mười chín tuổi.",
            "chips": [
              "I'm",
              "nineteen",
              "years",
              "old.",
              "have",
              "year"
            ],
            "answer": [
              "I'm",
              "nineteen",
              "years",
              "old."
            ]
          },
          {
            "vi": "Tôi đến từ Huế và tôi sống ở Đà Nẵng.",
            "chips": [
              "I'm",
              "from",
              "Hue,",
              "and",
              "I",
              "live",
              "in",
              "Da Nang.",
              "lives",
              "are"
            ],
            "answer": [
              "I'm",
              "from",
              "Hue,",
              "and",
              "I",
              "live",
              "in",
              "Da Nang."
            ]
          },
          {
            "vi": "Tôi là một sinh viên CNTT.",
            "chips": [
              "I'm",
              "an",
              "IT",
              "student.",
              "a",
              "are"
            ],
            "answer": [
              "I'm",
              "an",
              "IT",
              "student."
            ]
          },
          {
            "vi": "Tôi muốn trở thành một lập trình viên phần mềm.",
            "chips": [
              "I",
              "want",
              "to",
              "be",
              "a",
              "software",
              "developer.",
              "an",
              "is"
            ],
            "answer": [
              "I",
              "want",
              "to",
              "be",
              "a",
              "software",
              "developer."
            ]
          },
          {
            "vi": "Tôi thích lập trình và nghe nhạc.",
            "chips": [
              "I",
              "like",
              "coding",
              "and",
              "music.",
              "code",
              "am"
            ],
            "answer": [
              "I",
              "like",
              "coding",
              "and",
              "music."
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "a0d7-noi",
    "kind": "speaking",
    "title": "Introduce yourself — 30 giây",
    "goal": "Tự tin nói liền mạch bài tự giới thiệu bản thân trong 30 giây và trả lời được 3 câu hỏi tiếp nối cơ bản.",
    "minutes": 5,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài nói",
        "items": [
          "Tự giới thiệu bản thân bằng tiếng Anh trong khoảng **30 giây** không cần đọc giấy.",
          "Áp dụng đúng nhịp nói chậm, rõ âm cuối và không hoảng nếu lỡ vấp.",
          "Trả lời phản xạ 3 câu hỏi tiếp nối thường gặp khi mới quen ở lớp học hoặc công ty."
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói trọn 30 giây",
        "items": [
          "**Hiểu hiệu lệnh mở đầu**: **\"Can you introduce yourself, please?\"** (Bạn có thể tự giới thiệu bản thân được không?) là cụm cố định quen thuộc dùng để mời bạn bắt đầu bài tự giới thiệu.",
          "**Viết đúng 6 ý ngắn ra giấy nháp** (chỉ ghi từ khóa, không viết cả câu dài): ==1. Chào → 2. Tên → 3. Tuổi → 4. Quê & nơi sống → 5. Học/nghề → 6. Gia đình hoặc sở thích==.",
          "**Nói theo ý, không đọc thuộc lòng**: nhìn từ khóa rồi tự ghép câu như đang kể chuyện với bạn cùng lớp ở trường FPT.",
          "**Nói chậm hơn tiếng Việt một nhịp** để miệng kịp bật rõ âm cuối **/t/ /v/ /s/ /z/** và không bị hụt hơi.",
          "**Lỡ vấp một từ cứ nói tiếp**: người nghe chỉ cần hiểu ý bạn; đừng dừng lại xin lỗi nhiều lần hay tắt mic giữa chừng."
        ]
      },
      {
        "t": "speak",
        "id": "a0d7-luyen-noi",
        "part": "1",
        "questions": [
          "Can you introduce yourself, please?",
          "How do you spell your name?",
          "Where are you from, and where do you live?",
          "Do you like coding and playing games?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d7-kiem-tra",
    "kind": "review",
    "title": "Kiểm tra chặng 1 (Ngày 1–6)",
    "goal": "Đánh giá toàn diện 7 kỹ năng của Chặng 1 (từ vựng, ngữ pháp, nghe, nghe chép, dịch, phát âm, nói) và biết rõ cần ôn lại ngày nào nếu chưa đạt.",
    "minutes": 20,
    "blocks": [
      {
        "t": "recap",
        "title": "Tổng quan bài kiểm tra Chặng 1",
        "items": [
          "Kiểm tra đủ toàn bộ kiến thức từ **Ngày 1 đến Ngày 6** qua 7 phần thi ngắn.",
          "Mức **ĐẠT**: đạt từ **70% trở lên ở TỪNG phần** (không bù điểm phần này sang phần khác).",
          "Phần nào chưa đạt, xem ngay cột **Chưa đạt thì ôn lại** trong bảng bên dưới để học lại đúng bài."
        ]
      },
      {
        "t": "p",
        "text": "Đây là bài kiểm tra đầu tiên của bạn sau 6 ngày học. Hãy coi đây là một buổi tự soi gương để biết mình đã chắc phần nào và còn yếu ở đâu trước khi bước sang Chặng 2."
      },
      {
        "t": "note",
        "title": "Cách làm bài",
        "items": [
          "Làm lần lượt từ **Phần 1 đến Phần 7**, không mở lại ghi chú khi đang làm.",
          "Ở phần **Nghe**, chỉ nghe tối đa **2 lần** trước khi chốt đáp án.",
          "Với phần **Nghe điền**, chú ý yêu cầu điền đúng **MỘT TỪ VÀ/HOẶC MỘT SỐ**.",
          "Nếu có phần dưới **70%**, bạn hãy quay lại ôn đúng Ngày và bài được ghi trong bảng rồi làm lại phần đó."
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
            "≥ 6/8 câu (≥ 70%)",
            "Ngày 1–6 (bài Âm & từ)"
          ],
          [
            "Phần 2 — Ngữ pháp",
            "10 câu",
            "≥ 7/10 câu (≥ 70%)",
            "Ngày 3, 4, 5, 6 (bài Mẫu câu & hội thoại)"
          ],
          [
            "Phần 3 — Nghe",
            "6 câu",
            "≥ 5/6 câu (≥ 70%)",
            "Ngày 1, 2, 3, 6 (bài Mẫu câu & hội thoại — phần Nghe)"
          ],
          [
            "Phần 4 — Nghe chép",
            "5 mục",
            "≥ 4/5 mục (≥ 70%)",
            "Ngày 1, 2 (bài Âm & từ và Bài tập — phần Nghe chép)"
          ],
          [
            "Phần 5 — Dịch",
            "6 câu",
            "≥ 5/6 câu (≥ 70%)",
            "Ngày 1–6 (bài Mẫu câu & hội thoại và Bài tập — phần Dịch)"
          ],
          [
            "Phần 6 — Phát âm",
            "6 dòng",
            "≥ 70 điểm ở ≥ 5/6 dòng",
            "Ngày 1–6 (bài Âm & từ) & Ngày 7 (Ôn âm & từ)"
          ],
          [
            "Phần 7 — Nói",
            "5 câu hỏi",
            "Trả lời rõ ý ≥ 4/5 câu (≥ 70%)",
            "Ngày 1–6 (bài Nói) & Ngày 7 (Introduce yourself)"
          ]
        ]
      },
      {
        "t": "h",
        "text": "Phần 1 — Từ vựng"
      },
      {
        "t": "mcq",
        "id": "a0d7-kt-tu-vung",
        "title": "Kiểm tra từ vựng (8 câu)",
        "items": [
          {
            "q": "Từ **spell** có nghĩa là gì?",
            "options": [
              "nói chậm",
              "đánh vần",
              "gặp gỡ",
              "cảm ơn"
            ],
            "correct": 1,
            "why": "**spell** /spel/ nghĩa là **đánh vần**, dùng trong câu **How do you spell that?**"
          },
          {
            "q": "Chọn từ đúng để điền vào chỗ trống: **\"Can you say that ___, please?\"** (Bạn có thể nói lại điều đó được không?)",
            "options": [
              "again",
              "tomorrow",
              "number",
              "old"
            ],
            "correct": 0,
            "why": "**say that again** nghĩa là **nói lại điều đó**."
          },
          {
            "q": "Từ **hometown** có nghĩa là gì?",
            "options": [
              "thủ đô",
              "đất nước",
              "quê quán",
              "thành phố lớn"
            ],
            "correct": 2,
            "why": "**hometown** nghĩa là **quê quán** (nơi bạn sinh ra và lớn lên)."
          },
          {
            "q": "Chọn từ đúng để hoàn thành câu: **\"Hanoi is the ___ of Vietnam.\"**",
            "options": [
              "country",
              "south",
              "north",
              "capital"
            ],
            "correct": 3,
            "why": "**capital** nghĩa là **thủ đô** — Hà Nội là thủ đô của Việt Nam."
          },
          {
            "q": "Sinh viên CNTT đi làm thực tập tại công ty phần mềm được gọi là gì?",
            "options": [
              "teacher",
              "intern",
              "brother",
              "capital"
            ],
            "correct": 1,
            "why": "**intern** nghĩa là **thực tập sinh** (vd: **an IT intern**)."
          },
          {
            "q": "Chọn từ đúng để điền vào chỗ trống: **\"My father and my mother are my ___.\"**",
            "options": [
              "parents",
              "sisters",
              "brothers",
              "students"
            ],
            "correct": 0,
            "why": "**parents** nghĩa là **bố mẹ** (gồm cả bố và mẹ)."
          },
          {
            "q": "Từ **boring** (nhàm chán) trái nghĩa với từ nào dưới đây?",
            "options": [
              "small",
              "slowly",
              "interesting",
              "sorry"
            ],
            "correct": 2,
            "why": "**interesting** nghĩa là **thú vị**, trái nghĩa với **boring** (nhàm chán)."
          },
          {
            "q": "Chọn từ đúng để điền vào chỗ trống: **\"My ___ is playing football.\"**",
            "options": [
              "coffee",
              "movie",
              "country",
              "hobby"
            ],
            "correct": 3,
            "why": "**hobby** nghĩa là **sở thích** — Sở thích của tôi là chơi bóng đá."
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 2 — Ngữ pháp"
      },
      {
        "t": "quiz",
        "id": "a0d7-kt-ngu-phap",
        "title": "Điền từ đúng ngữ pháp (10 câu)",
        "kind": "fill",
        "grammar": "to be, a/an, his/her, have/has, like + V-ing, don't, Yes I am / Yes I do",
        "items": [
          {
            "q": "They ___ from Ho Chi Minh City.",
            "answers": [
              "are",
              "aren't",
              "are not"
            ],
            "hint": "Động từ **to be** đi với **they**"
          },
          {
            "q": "He ___ a teacher. He is a student.",
            "answers": [
              "isn't",
              "is not"
            ],
            "hint": "Phủ định của **is**"
          },
          {
            "q": "I am ___ IT intern.",
            "answers": [
              "an"
            ],
            "hint": "**IT** đọc bắt đầu bằng âm nguyên âm /aɪ/"
          },
          {
            "q": "She is ___ software developer.",
            "answers": [
              "a"
            ],
            "hint": "**software** bắt đầu bằng phụ âm /s/"
          },
          {
            "q": "This is my sister. ___ name is Lan.",
            "answers": [
              "Her"
            ],
            "hint": "Từ sở hữu mang nghĩa \"của cô ấy\""
          },
          {
            "q": "She ___ one brother and one sister.",
            "answers": [
              "has"
            ],
            "hint": "Động từ **have/has** đi với **she**"
          },
          {
            "q": "I like ___ (watch) movies.",
            "answers": [
              "watching"
            ],
            "hint": "Sau **like** dùng động từ thêm **-ing**"
          },
          {
            "q": "I ___ like cooking.",
            "answers": [
              "don't",
              "do not"
            ],
            "hint": "Phủ định của **I like**"
          },
          {
            "q": "A: Are you a student? — B: Yes, I ___.",
            "answers": [
              "am"
            ],
            "hint": "Câu hỏi dùng **Are you…?** → trả lời bằng **to be**"
          },
          {
            "q": "A: Do you like coding? — B: Yes, I ___.",
            "answers": [
              "do"
            ],
            "hint": "Câu hỏi dùng **Do you…?** → trả lời bằng **do**"
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 3 — Nghe"
      },
      {
        "t": "listen",
        "id": "a0d7-kt-nghe",
        "title": "Hội thoại ngày đầu đăng ký thực tập",
        "note": "Nghe đoạn hội thoại giữa nhân sự công ty phần mềm (HR) và bạn Kiên (tối đa 2 lần), rồi điền thông tin vào 6 chỗ trống bên dưới.",
        "lines": [
          {
            "who": "HR",
            "voice": "uk-nu",
            "text": "Good morning! What's your name, please?",
            "vi": "Chào buổi sáng! Cho mình hỏi tên bạn là gì?"
          },
          {
            "who": "Kien",
            "voice": "us-nam",
            "text": "Good morning! My name is Kien.",
            "vi": "Chào buổi sáng! Tên em là Kiên."
          },
          {
            "who": "HR",
            "voice": "uk-nu",
            "text": "How do you spell that?",
            "vi": "Bạn đánh vần tên đó như thế nào?"
          },
          {
            "who": "Kien",
            "voice": "us-nam",
            "text": "It's K-I-E-N.",
            "vi": "Là K-I-E-N ạ."
          },
          {
            "who": "HR",
            "voice": "uk-nu",
            "text": "Thank you, Kien. How old are you, and where are you from?",
            "vi": "Cảm ơn Kiên. Bạn bao nhiêu tuổi và bạn đến từ đâu?"
          },
          {
            "who": "Kien",
            "voice": "us-nam",
            "text": "I'm twenty years old. I'm from Hue, and I live in Hanoi.",
            "vi": "Em hai mươi tuổi. Em đến từ Huế và em đang sống ở Hà Nội."
          },
          {
            "who": "HR",
            "voice": "uk-nu",
            "text": "What's your phone number?",
            "vi": "Số điện thoại của bạn là gì?"
          },
          {
            "who": "Kien",
            "voice": "us-nam",
            "text": "It's oh nine one two, double five, eight three, oh four.",
            "vi": "Là 0912 558 304 ạ."
          },
          {
            "who": "HR",
            "voice": "uk-nu",
            "text": "Are you an IT student, and do you like coding?",
            "vi": "Bạn là sinh viên CNTT và bạn có thích lập trình không?"
          },
          {
            "who": "Kien",
            "voice": "us-nam",
            "text": "Yes, I am. I'm an IT student, and I love coding and music.",
            "vi": "Vâng, đúng ạ. Em là sinh viên CNTT, và em rất thích lập trình và âm nhạc."
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d7-kt-nghe-dien",
        "title": "Nghe và điền ONE WORD AND/OR A NUMBER (6 câu)",
        "kind": "fill",
        "items": [
          {
            "q": "Name: ___",
            "answers": [
              "Kien",
              "KIEN"
            ],
            "hint": "Điền đúng 1 từ (tên được đánh vần)"
          },
          {
            "q": "Age: ___ years old",
            "answers": [
              "20",
              "twenty"
            ],
            "hint": "Điền 1 số hoặc chữ số tiếng Anh"
          },
          {
            "q": "Hometown: ___",
            "answers": [
              "Hue"
            ],
            "hint": "Điền đúng 1 từ (quê quán, không phải nơi đang sống)"
          },
          {
            "q": "Phone number: ___",
            "answers": [
              "0912558304",
              "0912 558 304",
              "091 255 8304",
              "0912 55 83 04"
            ],
            "hint": "Viết liền 10 chữ số (chú ý **double five** = 55)"
          },
          {
            "q": "Kien is an IT ___ .",
            "answers": [
              "student"
            ],
            "hint": "Điền đúng 1 từ: Kiên đang là gì?"
          },
          {
            "q": "Hobbies: coding and ___",
            "answers": [
              "music"
            ],
            "hint": "Điền đúng 1 từ"
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 4 — Nghe chép"
      },
      {
        "t": "dictation",
        "id": "a0d7-kt-chep",
        "title": "Nghe và gõ lại chính xác (5 mục)",
        "items": [
          {
            "label": "Tên 1 (nghe đánh vần)",
            "spell": "T, R, A, N, G",
            "answer": "TRANG",
            "alt": [
              "Trang"
            ]
          },
          {
            "label": "Tên 2 (nghe đánh vần)",
            "spell": "D, U, Y, E, N",
            "answer": "DUYEN",
            "alt": [
              "Duyen"
            ]
          },
          {
            "label": "Số điện thoại",
            "spell": "oh nine zero, double three, six one, eight four two",
            "answer": "0903361842",
            "alt": [
              "090 336 1842",
              "0903 361 842",
              "090 33 61 842"
            ]
          },
          {
            "label": "Từ vựng 1",
            "spell": "hometown",
            "answer": "hometown"
          },
          {
            "label": "Từ vựng 2",
            "spell": "hobby",
            "answer": "hobby"
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 5 — Dịch"
      },
      {
        "t": "quiz",
        "id": "a0d7-kt-dich",
        "title": "Dịch Việt sang Anh (6 câu)",
        "kind": "translate",
        "items": [
          {
            "q": "Tôi mười chín tuổi.",
            "answers": [
              "I'm nineteen years old.",
              "I am nineteen years old.",
              "I'm 19 years old.",
              "I am 19 years old.",
              "I'm nineteen.",
              "I am nineteen.",
              "I'm 19.",
              "I am 19."
            ],
            "hint": "Dùng **to be**, không dùng ~~have~~"
          },
          {
            "q": "Tôi đến từ Đà Nẵng và tôi sống ở Hà Nội.",
            "answers": [
              "I'm from Da Nang, and I live in Hanoi.",
              "I am from Da Nang, and I live in Hanoi.",
              "I'm from Da Nang and I live in Hanoi.",
              "I am from Da Nang and I live in Hanoi."
            ]
          },
          {
            "q": "Tôi là một sinh viên CNTT.",
            "answers": [
              "I'm an IT student.",
              "I am an IT student."
            ],
            "hint": "Chú ý dùng **an** trước **IT**"
          },
          {
            "q": "Gia đình tôi có bốn người.",
            "answers": [
              "There are four people in my family.",
              "There are 4 people in my family.",
              "We are a family of four.",
              "We're a family of four.",
              "We are a family of 4.",
              "We're a family of 4."
            ],
            "hint": "Ôn Ngày 5"
          },
          {
            "q": "Tôi không thích bóng đá vì nó nhàm chán.",
            "answers": [
              "I don't like football because it's boring.",
              "I do not like football because it is boring.",
              "I don't like football because it is boring.",
              "I do not like football because it's boring."
            ],
            "hint": "Nhớ có động từ **to be** trước **boring**"
          },
          {
            "q": "Bạn có thích đọc sách không?",
            "answers": [
              "Do you like reading books?",
              "Do you like reading?"
            ],
            "hint": "Câu hỏi với **Do you like + V-ing…?**"
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 6 — Phát âm"
      },
      {
        "t": "phatam",
        "id": "a0d7-kt-phat-am",
        "title": "Kiểm tra phát âm 6 nhóm âm (6 dòng)",
        "note": "Đạt khi được ≥ 70 điểm ở ít nhất 5/6 dòng. Đọc chậm rãi, bật rõ âm cuối và đúng trọng tâm từng nhóm âm.",
        "items": [
          {
            "text": "A E I O U Z",
            "ipa": "eɪ iː aɪ əʊ juː zed",
            "vi": "Nhóm 1 — Tên chữ cái (Z = /zed/)"
          },
          {
            "text": "Eighteen twelve five six",
            "ipa": "eɪtiːn twelv faɪv sɪks",
            "vi": "Nhóm 2 — Âm cuối & -teen"
          },
          {
            "text": "Thank you! This is my brother.",
            "ipa": "θæŋk juː ðɪs ɪz maɪ brʌðə",
            "vi": "Nhóm 3 — Cặp âm /θ/ và /ð/"
          },
          {
            "text": "She is my sister.",
            "ipa": "ʃiː ɪz maɪ sɪstə",
            "vi": "Nhóm 4 — Cặp âm /ʃ/ và /s/"
          },
          {
            "text": "We live in a big city.",
            "ipa": "wiː lɪv ɪn ə bɪɡ sɪti",
            "vi": "Nhóm 5 — Cặp âm /iː/ và /ɪ/"
          },
          {
            "text": "I love reading books and watching films.",
            "ipa": "aɪ lʌv riːdɪŋ bʊks ænd wɒtʃɪŋ fɪlmz",
            "vi": "Nhóm 6 — Cặp /r/ – /l/ và đuôi -s"
          }
        ]
      },
      {
        "t": "h",
        "text": "Phần 7 — Nói"
      },
      {
        "t": "speak",
        "id": "a0d7-kt-noi",
        "part": "1",
        "questions": [
          "Hello! What's your name, and how do you spell that?",
          "How old are you, and where do you live?",
          "Are you an IT student? What do you want to be?",
          "Do you have a brother or a sister?",
          "Do you like coding? Is coding interesting?"
        ],
        "muc": "a0"
      }
    ]
  }
];
