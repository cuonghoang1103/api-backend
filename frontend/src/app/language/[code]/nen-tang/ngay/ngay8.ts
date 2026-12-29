/**
 * Tiếng Anh Nền tảng A0 — Ngày 8. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_8: Lesson[] = [
  {
    "id": "a0d8-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: số tới 100 — thirteen hay thirty?",
    "goal": "Đọc và phân biệt rõ các số 13–19 với 30–90, ghép được mọi số tới 100 và dùng đúng 7 thứ trong tuần cùng từ vựng về giờ, lịch hẹn.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài 1",
        "items": [
          "Phân biệt cực rõ cặp số dễ nhầm nhất khi hẹn lịch: **-teen** (13–19) và **-ty** (30–90).",
          "Đếm và ghép số từ 20 đến 100 (ví dụ: **twenty-one**, **forty-five**, **one hundred**).",
          "Nắm 16 từ vựng thiết yếu: 7 thứ trong tuần (**Monday** – **Sunday**) và từ về giờ, lớp học, cuộc họp.",
          "Luyện phát âm chuẩn Anh-Anh 10 từ và câu mẫu."
        ]
      },
      {
        "t": "h",
        "text": "1. Trọng âm phân biệt -teen (13–19) và -ty (30–90)"
      },
      {
        "t": "p",
        "text": "Trong tiếng Anh, ==trọng âm== (stress) là âm tiết được đọc **mạnh hơn, cao hơn và rõ hơn** các âm còn lại. Trong phiên âm IPA, dấu phẩy trên **ˈ** đứng ngay trước âm tiết mang trọng âm. Chỉ cần đặt sai trọng âm, người nghe ở công ty sẽ hiểu nhầm **10 giờ 13 / Phòng 13** thành **10 giờ 30 / Phòng 30**!"
      },
      {
        "t": "p",
        "text": "Quy tắc vàng để không bao giờ nhầm:\n- Đuôi **-teen** (13–19): nhấn mạnh ở ==âm cuối==, kéo dài nguyên âm **/iː/** và nhớ đóng lưỡi đọc âm cuối **/n/** → **/tiːn/**.\n- Đuôi **-ty** (30–90): nhấn mạnh ở ==âm đầu==, đuôi đọc **ngắn và nhẹ** **/ti/** (giọng Anh-Anh đọc rõ âm **/t/**, không kéo dài, không có **/n/**)."
      },
      {
        "t": "table",
        "head": [
          "Số -teen (nhấn cuối)",
          "IPA -teen",
          "Số -ty (nhấn đầu)",
          "IPA -ty"
        ],
        "rows": [
          [
            "13 — thir**TEEN**",
            "/ˌθɜːˈtiːn/",
            "30 — **THIR**ty",
            "/ˈθɜːti/"
          ],
          [
            "14 — four**TEEN**",
            "/ˌfɔːˈtiːn/",
            "40 — **FOR**ty",
            "/ˈfɔːti/"
          ],
          [
            "15 — fif**TEEN**",
            "/ˌfɪfˈtiːn/",
            "50 — **FIF**ty",
            "/ˈfɪfti/"
          ],
          [
            "16 — six**TEEN**",
            "/ˌsɪksˈtiːn/",
            "60 — **SIX**ty",
            "/ˈsɪksti/"
          ],
          [
            "17 — seven**TEEN**",
            "/ˌsevnˈtiːn/",
            "70 — **SEV**enty",
            "/ˈsevnti/"
          ],
          [
            "18 — eigh**TEEN**",
            "/ˌeɪˈtiːn/",
            "80 — **EIGH**ty",
            "/ˈeɪti/"
          ],
          [
            "19 — nine**TEEN**",
            "/ˌnaɪnˈtiːn/",
            "90 — **NINE**ty",
            "/ˈnaɪnti/"
          ]
        ]
      },
      {
        "t": "h",
        "text": "2. Số tròn chục tới 100 và cách ghép số lẻ"
      },
      {
        "t": "p",
        "text": "Để ghép số từ 21 đến 99, bạn chỉ cần lấy **số tròn chục + dấu gạch nối (-) + số đơn vị (1–9)**. Ví dụ: 21 = **twenty-one**, 45 = **forty-five**, 99 = **ninety-nine**."
      },
      {
        "t": "table",
        "head": [
          "Số",
          "Cách viết",
          "IPA (Anh-Anh)",
          "Ví dụ ghép số"
        ],
        "rows": [
          [
            "20",
            "twenty",
            "/ˈtwenti/",
            "21 — twenty-one"
          ],
          [
            "30",
            "thirty",
            "/ˈθɜːti/",
            "32 — thirty-two"
          ],
          [
            "40",
            "forty",
            "/ˈfɔːti/",
            "45 — forty-five"
          ],
          [
            "50",
            "fifty",
            "/ˈfɪfti/",
            "58 — fifty-eight"
          ],
          [
            "60",
            "sixty",
            "/ˈsɪksti/",
            "64 — sixty-four"
          ],
          [
            "70",
            "seventy",
            "/ˈsevnti/",
            "73 — seventy-three"
          ],
          [
            "80",
            "eighty",
            "/ˈeɪti/",
            "86 — eighty-six"
          ],
          [
            "90",
            "ninety",
            "/ˈnaɪnti/",
            "99 — ninety-nine"
          ],
          [
            "100",
            "a / one hundred",
            "/ə ˈhʌndrəd/ · /wʌn ˈhʌndrəd/",
            "100 — one hundred"
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi chính tả & phát âm người Việt hay sai",
        "items": [
          "Số 40 viết là **forty** (KHÔNG có chữ **u**: ~~fourty~~ → **forty**). Trong khi 4 (**four**) và 14 (**fourteen**) vẫn có chữ **u**.",
          "Số 90 viết là **ninety** (vẫn giữ chữ **e**: ~~ninty~~ → **ninety**).",
          "Đọc thiếu âm cuối **/n/** ở **-teen**: nếu đọc ~~thirtee~~ mà không khép đầu lưỡi lên lợi trên để tạo âm **/n/**, người bản xứ sẽ nghe thành **30**.",
          "Quên gạch nối khi viết số ghép 21–99: viết ~~forty five~~ thiếu chuẩn bằng chữ → nên viết **forty-five**."
        ]
      },
      {
        "t": "note",
        "title": "Mẹo thực tế khi nghe không chắc 13 hay 30",
        "items": [
          "Ngay cả người bản xứ đôi khi vẫn nghe nhầm 13 và 30 qua điện thoại hoặc cuộc họp online.",
          "Nếu nghe không chắc, đừng ngại hỏi xác nhận bằng từng chữ số: **\"Thirteen — one three?\"** (13 — một ba đúng không?) hoặc **\"Thirty — three zero?\"** (30 — ba không đúng không?).",
          "Khi tự đọc số phòng hoặc giờ hẹn quan trọng, bạn cũng có thể nói kèm: **\"Room 14 — one four.\"**"
        ]
      },
      {
        "t": "h",
        "text": "3. Từ vựng Ngày 8 (16 từ)"
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "Monday",
            "pos": "n",
            "ipa": "/ˈmʌndeɪ/",
            "vi": "thứ Hai",
            "ex": "My class is on Monday.",
            "exVi": "Lớp học của tôi vào thứ Hai.",
            "more": "Tất cả 7 thứ trong tuần luôn **viết HOA chữ cái đầu** (không viết ~~monday~~)."
          },
          {
            "w": "Tuesday",
            "pos": "n",
            "ipa": "/ˈtjuːzdeɪ/",
            "vi": "thứ Ba",
            "ex": "The meeting is on Tuesday.",
            "exVi": "Cuộc họp vào thứ Ba.",
            "more": "Âm đầu Anh-Anh là **/tjuː/**, không đọc là ~~tút-đây~~."
          },
          {
            "w": "Wednesday",
            "pos": "n",
            "ipa": "/ˈwenzdeɪ/",
            "vi": "thứ Tư",
            "ex": "Today is Wednesday.",
            "exVi": "Hôm nay là thứ Tư.",
            "more": "Chữ **d** đầu tiên là âm câm! Chỉ đọc 2 âm tiết **/ˈwenz-deɪ/**, không đọc ~~wét-nét-đây~~."
          },
          {
            "w": "Thursday",
            "pos": "n",
            "ipa": "/ˈθɜːzdeɪ/",
            "vi": "thứ Năm",
            "ex": "I have IT class on Thursday.",
            "exVi": "Tôi có lớp CNTT vào thứ Năm.",
            "more": "Nhớ thè nhẹ đầu lưỡi cho âm **/θ/** để không nhầm với **Tuesday**."
          },
          {
            "w": "Friday",
            "pos": "n",
            "ipa": "/ˈfraɪdeɪ/",
            "vi": "thứ Sáu",
            "ex": "See you on Friday.",
            "exVi": "Hẹn gặp bạn vào thứ Sáu."
          },
          {
            "w": "Saturday",
            "pos": "n",
            "ipa": "/ˈsætədeɪ/",
            "vi": "thứ Bảy",
            "ex": "I like Saturday.",
            "exVi": "Tôi thích thứ Bảy."
          },
          {
            "w": "Sunday",
            "pos": "n",
            "ipa": "/ˈsʌndeɪ/",
            "vi": "Chủ Nhật",
            "ex": "I play football on Sunday.",
            "exVi": "Tôi chơi bóng đá vào Chủ Nhật."
          },
          {
            "w": "today",
            "pos": "n / adv",
            "ipa": "/təˈdeɪ/",
            "vi": "hôm nay",
            "ex": "Today is Monday.",
            "exVi": "Hôm nay là thứ Hai.",
            "more": "Ngày mai là **tomorrow** /təˈmɒrəʊ/ (đã gặp trong cụm **See you tomorrow**)."
          },
          {
            "w": "time",
            "pos": "n",
            "ipa": "/taɪm/",
            "vi": "thời gian, giờ",
            "ex": "What time is it?",
            "exVi": "Mấy giờ rồi?"
          },
          {
            "w": "o'clock",
            "pos": "adv",
            "ipa": "/əˈklɒk/",
            "vi": "giờ đúng",
            "ex": "It's nine o'clock.",
            "exVi": "Bây giờ là 9 giờ đúng.",
            "more": "Chỉ dùng **o'clock** cho giờ chẵn (8:00, 9:00), không dùng khi có phút (~~nine thirty o'clock~~)."
          },
          {
            "w": "a.m. / p.m.",
            "pos": "adv",
            "ipa": "/ˌeɪ ˈem/ · /ˌpiː ˈem/",
            "vi": "sáng (0h–12h trưa) / chiều tối (12h trưa–24h)",
            "ex": "The meeting is at 9 a.m.",
            "exVi": "Cuộc họp lúc 9 giờ sáng.",
            "more": "Dùng kèm giờ số 12 tiếng: **8 a.m.** (8 giờ sáng), **2 p.m.** (2 giờ chiều), **8 p.m.** (8 giờ tối)."
          },
          {
            "w": "meeting",
            "pos": "n",
            "ipa": "/ˈmiːtɪŋ/",
            "vi": "cuộc họp",
            "ex": "We have a meeting today.",
            "exVi": "Hôm nay chúng ta có một cuộc họp.",
            "more": "Nhớ kéo dài nguyên âm **/iː/** (đã học ở cặp /ɪ/–/iː/)."
          },
          {
            "w": "class",
            "pos": "n",
            "ipa": "/klɑːs/",
            "vi": "lớp học, buổi học",
            "ex": "My English class is at 8 a.m.",
            "exVi": "Lớp tiếng Anh của tôi lúc 8 giờ sáng.",
            "more": "Số nhiều: **classes** /ˈklɑːsɪz/."
          },
          {
            "w": "week",
            "pos": "n",
            "ipa": "/wiːk/",
            "vi": "tuần",
            "ex": "I have two meetings this week.",
            "exVi": "Tuần này tôi có hai cuộc họp."
          },
          {
            "w": "when",
            "pos": "adv",
            "ipa": "/wen/",
            "vi": "khi nào",
            "ex": "When is the meeting?",
            "exVi": "Cuộc họp diễn ra khi nào?"
          },
          {
            "w": "room",
            "pos": "n",
            "ipa": "/ruːm/",
            "vi": "phòng",
            "ex": "The class is in Room 30.",
            "exVi": "Lớp học ở Phòng 30.",
            "more": "Khi gọi tên phòng có số, viết hoa: **Room 14**, **Room 30**."
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d8-phat-am",
        "title": "Luyện đọc & máy chấm phát âm",
        "note": "Đọc thật rõ sự khác nhau giữa **-teen** (nhấn cuối, có âm /n/) và **-ty** (nhấn đầu, ngắn). Nhớ không đọc chữ d câm trong **Wednesday**!",
        "items": [
          {
            "text": "thirteen",
            "ipa": "θɜːtiːn",
            "vi": "mười ba (13)"
          },
          {
            "text": "thirty",
            "ipa": "θɜːti",
            "vi": "ba mươi (30)"
          },
          {
            "text": "fifteen",
            "ipa": "fɪftiːn",
            "vi": "mười lăm (15)"
          },
          {
            "text": "fifty",
            "ipa": "fɪfti",
            "vi": "năm mươi (50)"
          },
          {
            "text": "eighteen",
            "ipa": "eɪtiːn",
            "vi": "mười tám (18)"
          },
          {
            "text": "eighty",
            "ipa": "eɪti",
            "vi": "tám mươi (80)"
          },
          {
            "text": "Wednesday",
            "ipa": "wenzdeɪ",
            "vi": "thứ Tư"
          },
          {
            "text": "The meeting is at nine o'clock.",
            "ipa": "ðə miːtɪŋ ɪz æt naɪn əklɒk",
            "vi": "Cuộc họp lúc 9 giờ đúng."
          },
          {
            "text": "My class is on Monday.",
            "ipa": "maɪ klɑːs ɪz ɒn mʌndeɪ",
            "vi": "Lớp học của tôi vào thứ Hai."
          },
          {
            "text": "Today is Thursday.",
            "ipa": "tədeɪ ɪz θɜːzdeɪ",
            "vi": "Hôm nay là thứ Năm."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d8-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: hỏi giờ, thứ và lịch họp",
    "goal": "Hỏi và trả lời được giờ hiện tại, lịch học và lịch họp bằng đúng giới từ at / on / in, đồng thời nghe hiểu lịch tuần có bẫy số 13/30.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài 2",
        "items": [
          "Hỏi giờ hiện tại (**What time is it?**) và đọc giờ theo kiểu số cực dễ (**nine fifteen**, **nine thirty**, **nine forty-five**).",
          "Dùng đúng 3 ==giới từ thời gian== (từ nhỏ đứng trước mốc thời gian): **at** + giờ, **on** + thứ, **in** + buổi / tháng.",
          "Hỏi lịch lớp học và cuộc họp (**When is…?** / **What time is…?**).",
          "Nghe hiểu lời nhắn lịch họp tuần ở công ty IT và luyện ghép câu, dịch câu."
        ]
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "What time is it? — It's + giờ (o'clock / số phút).",
            "vi": "Hỏi và trả lời mấy giờ rồi (đọc giờ trước, phút sau giống đọc cặp số)",
            "examples": [
              {
                "en": "What time is it? — It's nine o'clock.",
                "vi": "Mấy giờ rồi? — 9 giờ đúng."
              },
              {
                "en": "What time is it? — It's nine fifteen.",
                "vi": "Mấy giờ rồi? — 9 giờ 15."
              },
              {
                "en": "It's nine forty-five.",
                "vi": "Bây giờ là 9 giờ 45."
              }
            ]
          },
          {
            "formula": "What time is + N? — It's at + giờ.",
            "vi": "Hỏi một buổi học / cuộc họp diễn ra vào mấy giờ",
            "examples": [
              {
                "en": "What time is your class? — It's at seven thirty.",
                "vi": "Lớp học của bạn mấy giờ? — Lúc 7 giờ 30."
              },
              {
                "en": "What time is the meeting? — It's at 2 p.m.",
                "vi": "Cuộc họp mấy giờ? — Lúc 2 giờ chiều."
              },
              {
                "en": "What time is our English class? — It's at 8:15 a.m.",
                "vi": "Lớp tiếng Anh của chúng ta mấy giờ? — Lúc 8 giờ 15 sáng."
              }
            ]
          },
          {
            "formula": "When is + N? — It's on + thứ + at + giờ.",
            "vi": "Hỏi lịch diễn ra khi nào (kết hợp thứ và giờ)",
            "examples": [
              {
                "en": "When is the meeting? — It's on Monday at 2 p.m.",
                "vi": "Cuộc họp khi nào? — Vào thứ Hai lúc 2 giờ chiều."
              },
              {
                "en": "When is your IT class? — It's on Wednesday at 8 a.m.",
                "vi": "Lớp CNTT của bạn khi nào? — Vào thứ Tư lúc 8 giờ sáng."
              }
            ]
          },
          {
            "formula": "at + giờ  |  on + thứ  |  in + buổi / tháng",
            "vi": "3 giới từ thời gian cơ bản khi nói về lịch",
            "examples": [
              {
                "en": "The meeting is at 9 a.m.",
                "vi": "Cuộc họp lúc 9 giờ sáng."
              },
              {
                "en": "My class is on Tuesday.",
                "vi": "Lớp học của tôi vào thứ Ba."
              },
              {
                "en": "I study English in the morning.",
                "vi": "Tôi học tiếng Anh vào buổi sáng."
              }
            ]
          },
          {
            "formula": "I have + class / a meeting + on + thứ + at + giờ.",
            "vi": "Cụm cố định để tự nói lịch học / lịch họp của mình",
            "examples": [
              {
                "en": "I have class on Monday at 8 a.m.",
                "vi": "Tôi có tiết học vào thứ Hai lúc 8 giờ sáng."
              },
              {
                "en": "I have a meeting on Thursday at 2:30 p.m.",
                "vi": "Tôi có một cuộc họp vào thứ Năm lúc 2 giờ 30 chiều."
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "at + giờ cụ thể  ·  on + thứ trong tuần  ·  in + buổi (in the morning / afternoon / evening) hoặc tháng (in May)",
        "vi": "Nhớ theo cỡ thời gian từ NHỎ đến LỚN: điểm giờ nhỏ nhất dùng **at** → một ngày/thứ dùng **on** → khoảng dài hơn (tháng) dùng **in**. Lưu ý riêng: 3 buổi trong ngày cũng dùng **in** (**in the morning / afternoon / evening**); riêng ban đêm là **at night**, và có thêm thứ thì dùng **on**: **on Monday morning** (sáng thứ Hai)."
      },
      {
        "t": "note",
        "title": "Lỗi sai người Việt rất hay mắc",
        "items": [
          "~~in Monday~~ → **on Monday** (thứ trong tuần luôn dùng **on**, không dịch \"vào thứ Hai\" thành in).",
          "~~at the morning~~ → **in the morning** (ba buổi đi với **in the**: **in the morning**, **in the afternoon**, **in the evening**).",
          "~~It's 9 hours.~~ → **It's nine o'clock.** (khi báo giờ không dịch chữ \"giờ\" thành hours).",
          "Dùng thừa **at** khi báo giờ hiện tại: ~~It's at nine thirty.~~ → **It's nine thirty.** (chỉ dùng **at** khi nói một sự kiện diễn ra lúc mấy giờ: **The class is at nine thirty.**)."
        ]
      },
      {
        "t": "note",
        "title": "Mẹo đọc giờ nhanh & nhận ra \"half past\"",
        "items": [
          "Khi NÓI, bạn chỉ cần đọc thẳng **giờ + phút** như đọc số: 9:15 = **nine fifteen**, 9:30 = **nine thirty**, 9:45 = **nine forty-five**. Người bản xứ dùng cách này hàng ngày.",
          "Khi NGHE người Anh nói, đôi lúc bạn sẽ nghe **half past nine** /ˌhɑːf pɑːst ˈnaɪn/ (= **nine thirty**, 9 giờ rưỡi). Bạn chỉ cần nhận ra nghĩa là **... giờ 30**, chưa cần tự nói kiểu này."
        ]
      },
      {
        "t": "h",
        "text": "Bảng tra 12 tháng trong năm (chỉ để tra khi cần, chưa cần thuộc lòng)"
      },
      {
        "t": "table",
        "head": [
          "Tháng",
          "Tiếng Anh",
          "IPA (Anh-Anh)",
          "Tháng",
          "Tiếng Anh",
          "IPA (Anh-Anh)"
        ],
        "rows": [
          [
            "Tháng 1",
            "January",
            "/ˈdʒænjuəri/",
            "Tháng 7",
            "July",
            "/dʒuˈlaɪ/"
          ],
          [
            "Tháng 2",
            "February",
            "/ˈfebruəri/",
            "Tháng 8",
            "August",
            "/ˈɔːɡəst/"
          ],
          [
            "Tháng 3",
            "March",
            "/mɑːtʃ/",
            "Tháng 9",
            "September",
            "/sepˈtembə/"
          ],
          [
            "Tháng 4",
            "April",
            "/ˈeɪprəl/",
            "Tháng 10",
            "October",
            "/ɒkˈtəʊbə/"
          ],
          [
            "Tháng 5",
            "May",
            "/meɪ/",
            "Tháng 11",
            "November",
            "/nəʊˈvembə/"
          ],
          [
            "Tháng 6",
            "June",
            "/dʒuːn/",
            "Tháng 12",
            "December",
            "/dɪˈsembə/"
          ]
        ]
      },
      {
        "t": "dialogue",
        "title": "Hội thoại: Ngày đầu thực tập — hỏi anh Nam lịch họp tuần",
        "lines": [
          {
            "who": "Minh (Thực tập sinh)",
            "role": "a",
            "text": "Good morning, Nam. When is our intern meeting this week?",
            "vi": "Chào buổi sáng anh Nam. Tuần này cuộc họp thực tập sinh của mình vào khi nào ạ?"
          },
          {
            "who": "Anh Nam (Trưởng nhóm)",
            "role": "b",
            "text": "Good morning, Minh. It's on Tuesday at ten thirty in the morning.",
            "vi": "Chào Minh. Cuộc họp vào thứ Ba lúc 10 giờ 30 sáng em nhé."
          },
          {
            "who": "Minh (Thực tập sinh)",
            "role": "a",
            "text": "Sorry, ten thirty or ten thirteen?",
            "vi": "Xin lỗi anh, 10 giờ 30 hay 10 giờ 13 ạ?"
          },
          {
            "who": "Anh Nam (Trưởng nhóm)",
            "role": "b",
            "text": "Ten thirty — one zero, three zero. It's in Room 14.",
            "vi": "10 giờ 30 — một không, ba không. Họp ở Phòng 14 nhé."
          },
          {
            "who": "Minh (Thực tập sinh)",
            "role": "a",
            "text": "Room 14 — one four?",
            "vi": "Phòng 14 — một bốn đúng không ạ?"
          },
          {
            "who": "Anh Nam (Trưởng nhóm)",
            "role": "b",
            "text": "Yes, Room 14. And we have a software meeting on Thursday at 2:15 p.m.",
            "vi": "Đúng rồi, Phòng 14. Và mình có cuộc họp phần mềm vào thứ Năm lúc 2 giờ 15 chiều."
          },
          {
            "who": "Minh (Thực tập sinh)",
            "role": "a",
            "text": "Is it in Room 14, too?",
            "vi": "Cũng ở Phòng 14 luôn ạ?"
          },
          {
            "who": "Anh Nam (Trưởng nhóm)",
            "role": "b",
            "text": "No, it isn't. It's in Room 40 — four zero.",
            "vi": "Không em. Cuộc họp đó ở Phòng 40 — bốn không."
          },
          {
            "who": "Minh (Thực tập sinh)",
            "role": "a",
            "text": "Thank you very much! See you on Tuesday.",
            "vi": "Em cảm ơn anh rất nhiều! Hẹn gặp anh thứ Ba ạ."
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d8-nghe",
        "title": "Bài nghe: Lời nhắn lịch họp tuần từ chị Sarah",
        "note": "Nghe lời nhắn lịch tuần có 4 mốc (thứ + giờ + số phòng). Chú ý cực kỹ bẫy **13 / 30** và **15 / 50** trước khi làm trắc nghiệm bên dưới!",
        "lines": [
          {
            "who": "Sarah",
            "voice": "uk-nu",
            "text": "Hello! This is Sarah from the IT company.",
            "vi": "Xin chào! Mình là Sarah từ công ty CNTT đây."
          },
          {
            "who": "Sarah",
            "voice": "uk-nu",
            "text": "We have four meetings and classes this week.",
            "vi": "Tuần này chúng ta có bốn buổi họp và lớp học."
          },
          {
            "who": "Sarah",
            "voice": "uk-nu",
            "text": "Our English class is on Monday at 8:30 in the morning.",
            "vi": "Lớp tiếng Anh của chúng ta vào thứ Hai lúc 8 giờ 30 sáng."
          },
          {
            "who": "Sarah",
            "voice": "uk-nu",
            "text": "Our software meeting is on Tuesday at 2:15 in the afternoon, in Room 13.",
            "vi": "Cuộc họp phần mềm vào thứ Ba lúc 2 giờ 15 chiều, tại Phòng 13."
          },
          {
            "who": "Sarah",
            "voice": "uk-nu",
            "text": "On Thursday, we have a tester meeting at 10:30 in the morning, in Room 30.",
            "vi": "Vào thứ Năm, chúng ta có cuộc họp kiểm thử (tester) lúc 10 giờ 30 sáng, tại Phòng 30."
          },
          {
            "who": "Sarah",
            "voice": "uk-nu",
            "text": "On Friday, our intern meeting is at 4:15 in the afternoon.",
            "vi": "Vào thứ Sáu, cuộc họp thực tập sinh diễn ra lúc 4 giờ 15 chiều."
          },
          {
            "who": "Sarah",
            "voice": "uk-nu",
            "text": "Thank you, and see you on Monday!",
            "vi": "Cảm ơn các bạn, hẹn gặp vào thứ Hai nhé!"
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d8-nghe-hieu",
        "title": "Nghe hiểu: Chọn đúng lịch từ lời nhắn của Sarah",
        "items": [
          {
            "q": "Lớp tiếng Anh (English class) diễn ra khi nào?",
            "options": [
              "Thứ Hai, 8:30 sáng",
              "Thứ Hai, 8:13 sáng",
              "Thứ Ba, 8:30 sáng",
              "Thứ Năm, 8:30 sáng"
            ],
            "correct": 0,
            "why": "Sarah nói: \"Our English class is on Monday at 8:30 in the morning.\" (8:30 = eight **thirty**)."
          },
          {
            "q": "Cuộc họp phần mềm (software meeting) vào thứ mấy và mấy giờ?",
            "options": [
              "Thứ Hai, 2:50 chiều",
              "Thứ Ba, 2:15 chiều",
              "Thứ Ba, 2:50 chiều",
              "Thứ Năm, 2:15 chiều"
            ],
            "correct": 1,
            "why": "Sarah nói: \"Our software meeting is on Tuesday at 2:15 in the afternoon\" (2:15 = two **fifteen**, nhấn cuối)."
          },
          {
            "q": "Cuộc họp phần mềm diễn ra ở phòng nào?",
            "options": [
              "Phòng 3",
              "Phòng 30",
              "Phòng 13",
              "Phòng 33"
            ],
            "correct": 2,
            "why": "Sarah nói \"in Room 13\" (**thirTEEN**, nhấn mạnh âm cuối và có âm /n/). Phòng 30 là của cuộc họp ngày thứ Năm."
          },
          {
            "q": "Cuộc họp tester ngày thứ Năm diễn ra ở đâu và lúc mấy giờ?",
            "options": [
              "Phòng 13, lúc 10:30 sáng",
              "Phòng 30, lúc 10:13 sáng",
              "Phòng 30, lúc 10:30 sáng",
              "Phòng 30, lúc 10:30 tối"
            ],
            "correct": 2,
            "why": "Sarah nói: \"On Thursday, we have a tester meeting at 10:30 in the morning, in Room 30.\""
          },
          {
            "q": "Cuộc họp thực tập sinh (intern meeting) ngày thứ Sáu lúc mấy giờ?",
            "options": [
              "4:50 chiều",
              "4:15 sáng",
              "4:50 sáng",
              "4:15 chiều"
            ],
            "correct": 3,
            "why": "Sarah nói: \"On Friday, our intern meeting is at 4:15 in the afternoon.\" (in the afternoon = chiều)."
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d8-ghep",
        "title": "Ghép câu: Hỏi và nói giờ, lịch hẹn",
        "items": [
          {
            "vi": "Mấy giờ rồi?",
            "chips": [
              "What",
              "time",
              "is",
              "it?",
              "are",
              "When"
            ],
            "answer": [
              "What",
              "time",
              "is",
              "it?"
            ]
          },
          {
            "vi": "Bây giờ là 9 giờ đúng.",
            "chips": [
              "It's",
              "nine",
              "o'clock.",
              "hours.",
              "at"
            ],
            "answer": [
              "It's",
              "nine",
              "o'clock."
            ]
          },
          {
            "vi": "Cuộc họp vào thứ Hai lúc 2 giờ chiều.",
            "chips": [
              "The",
              "meeting",
              "is",
              "on",
              "Monday",
              "at",
              "2 p.m.",
              "in"
            ],
            "answer": [
              "The",
              "meeting",
              "is",
              "on",
              "Monday",
              "at",
              "2 p.m."
            ],
            "alt": [
              [
                "The",
                "meeting",
                "is",
                "at",
                "2 p.m.",
                "on",
                "Monday"
              ]
            ]
          },
          {
            "vi": "Lớp học của bạn vào mấy giờ?",
            "chips": [
              "What",
              "time",
              "is",
              "your",
              "class?",
              "are",
              "When"
            ],
            "answer": [
              "What",
              "time",
              "is",
              "your",
              "class?"
            ]
          },
          {
            "vi": "Tôi học tiếng Anh vào buổi sáng.",
            "chips": [
              "I",
              "study",
              "English",
              "in",
              "the",
              "morning.",
              "at",
              "on"
            ],
            "answer": [
              "I",
              "study",
              "English",
              "in",
              "the",
              "morning."
            ]
          },
          {
            "vi": "Cuộc họp khi nào vậy?",
            "chips": [
              "When",
              "is",
              "the",
              "meeting?",
              "What",
              "are"
            ],
            "answer": [
              "When",
              "is",
              "the",
              "meeting?"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d8-dich",
        "title": "Dịch Việt → Anh: Giờ và lịch hẹn",
        "kind": "translate",
        "grammar": "Dùng đúng What time is it?, on + thứ, at + giờ, in the morning/afternoon/evening.",
        "items": [
          {
            "q": "Bây giờ là 8 giờ 30.",
            "answers": [
              "It's eight thirty.",
              "It is eight thirty.",
              "It's 8:30.",
              "It is 8:30.",
              "It's half past eight.",
              "It is half past eight."
            ],
            "hint": "It's + giờ + phút (không thêm at)."
          },
          {
            "q": "Cuộc họp vào thứ Tư.",
            "answers": [
              "The meeting is on Wednesday.",
              "The meeting's on Wednesday."
            ],
            "hint": "Thứ Tư viết hoa chữ đầu, dùng giới từ on."
          },
          {
            "q": "Lớp IT của tôi lúc 7 giờ 15 sáng.",
            "answers": [
              "My IT class is at 7:15 a.m.",
              "My IT class is at seven fifteen a.m.",
              "My IT class is at 7:15 in the morning.",
              "My IT class is at seven fifteen in the morning."
            ],
            "hint": "My IT class is at + giờ + a.m. (hoặc in the morning)."
          },
          {
            "q": "Tôi có tiết học vào thứ Hai lúc 8 giờ sáng.",
            "answers": [
              "I have class on Monday at 8 a.m.",
              "I have class on Monday at eight a.m.",
              "I have class on Monday at 8:00 a.m.",
              "I have class on Monday at 8 in the morning.",
              "I have class on Monday at eight in the morning.",
              "I have class on Monday at 8:00 in the morning.",
              "I have class on Monday at 8 o'clock in the morning.",
              "I have class on Monday at eight o'clock in the morning.",
              "I have a class on Monday at 8 a.m.",
              "I have a class on Monday at eight a.m.",
              "I have a class on Monday at 8:00 a.m.",
              "I have a class on Monday at 8 in the morning.",
              "I have a class on Monday at eight in the morning.",
              "I have a class on Monday at 8:00 in the morning.",
              "I have a class on Monday at 8 o'clock in the morning.",
              "I have a class on Monday at eight o'clock in the morning.",
              "I have class at 8 a.m. on Monday.",
              "I have class at eight a.m. on Monday.",
              "I have class at 8:00 a.m. on Monday.",
              "I have a class at 8 a.m. on Monday.",
              "I have a class at eight a.m. on Monday.",
              "I have a class at 8:00 a.m. on Monday.",
              "On Monday, I have class at 8 a.m.",
              "On Monday, I have a class at 8 a.m."
            ],
            "hint": "Dùng cụm: I have class on + thứ + at + giờ."
          },
          {
            "q": "Mấy giờ rồi?",
            "answers": [
              "What time is it?"
            ],
            "hint": "Câu hỏi cố định: What time…?"
          }
        ]
      }
    ]
  },
  {
    "id": "a0d8-noi",
    "kind": "speaking",
    "title": "Nói: lịch học và lịch họp tuần này",
    "goal": "Tự tin nói thành tiếng 4–5 câu giới thiệu lịch học ở trường FPT hoặc lịch họp tuần này và trả lời 5 câu hỏi nhanh về giờ giấc.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài 3",
        "items": [
          "Đọc to 6 câu mẫu kể lịch học và lịch họp trong tuần.",
          "Áp dụng mẹo ngắt cụm (**on + thứ** / **at + giờ**) để nói trôi chảy không bị vấp.",
          "Tự trả lời thành tiếng 5 câu hỏi ngắn về giờ hiện tại và lịch cá nhân."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "Today is Monday.",
            "vi": "Hôm nay là thứ Hai."
          },
          {
            "en": "I have IT class on Monday at 8 a.m.",
            "vi": "Tôi có lớp CNTT vào thứ Hai lúc 8 giờ sáng."
          },
          {
            "en": "I study English on Tuesday at 9 in the morning.",
            "vi": "Tôi học tiếng Anh vào thứ Ba lúc 9 giờ sáng."
          },
          {
            "en": "I have an intern meeting on Thursday at 2:30 p.m.",
            "vi": "Tôi có một cuộc họp thực tập sinh vào thứ Năm lúc 2 giờ 30 chiều."
          },
          {
            "en": "On Friday, my class is at 9:15 in Room 30.",
            "vi": "Vào thứ Sáu, lớp học của tôi lúc 9 giờ 15 ở Phòng 30."
          },
          {
            "en": "On Sunday, I like playing football and reading books.",
            "vi": "Vào Chủ Nhật, tôi thích chơi bóng đá và đọc sách."
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói — không cần nói nhanh!",
        "items": [
          "Tách câu thành 3 nhịp ngắn: **I have class** → (nghỉ 1 nhịp) → **on Monday** → (nghỉ 1 nhịp) → **at 8 a.m.** Cách ngắt nhịp giúp bạn không bao giờ quên **on** và **at**.",
          "Cứ đọc giờ bằng số thuần (**two thirty**, **nine fifteen**), rõ ràng và dễ nói hơn nhiều so với kiểu phức tạp.",
          "Nếu chưa có lịch thực tập thật, hãy **tự bịa một lịch bất kỳ** (ví dụ thứ Ba họp lúc 9 giờ sáng) — mục tiêu là luyện cho miệng quen nói thành câu!"
        ]
      },
      {
        "t": "speak",
        "id": "a0d8-luyen-noi",
        "part": "1",
        "questions": [
          "What time is it?",
          "When is your English class?",
          "What time is your IT class?",
          "When is your meeting this week?",
          "Do you study English in the morning or in the evening?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d8-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 8",
    "goal": "Củng cố chắc chắn số tới 100, giờ, thứ, giới từ at/on/in và ôn lại kiến thức trọng tâm từ Ngày 1 đến Ngày 6.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Cấu trúc bài tập (25 câu)",
        "items": [
          "Điền từ vào chỗ trống (8 câu): giới từ thời gian, từ để hỏi và ôn a/an, to be, phủ định.",
          "Trắc nghiệm (6 câu): chính tả 40, trọng âm -teen/-ty, báo giờ và ôn tuổi, tính từ sở hữu, câu hỏi Do you.",
          "Nghe chép (5 mục): phân biệt số -teen/-ty, chép giờ và thứ trong tuần.",
          "Dịch Việt → Anh (6 câu): 3 câu Ngày 8 và 3 câu ôn tập Ngày 3–6."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d8-bt-dien",
        "title": "Phần 1: Điền một từ thích hợp (8 câu)",
        "kind": "fill",
        "items": [
          {
            "q": "My IT class is ___ Monday.",
            "answers": [
              "on"
            ],
            "hint": "Giới từ đi trước thứ trong tuần."
          },
          {
            "q": "The meeting is ___ 9:30 a.m.",
            "answers": [
              "at"
            ],
            "hint": "Giới từ đi trước giờ cụ thể."
          },
          {
            "q": "I study English ___ the evening.",
            "answers": [
              "in"
            ],
            "hint": "Giới từ đi trước buổi trong ngày."
          },
          {
            "q": "___ time is it? — It's ten o'clock.",
            "answers": [
              "What",
              "what"
            ],
            "hint": "Từ để hỏi trong câu hỏi giờ."
          },
          {
            "q": "___ is the intern meeting? — It's on Friday.",
            "answers": [
              "When",
              "when"
            ],
            "hint": "Từ để hỏi \"Khi nào\"."
          },
          {
            "q": "I want to be ___ IT engineer.",
            "answers": [
              "an"
            ],
            "hint": "Ôn tập: IT bắt đầu bằng nguyên âm /aɪ/."
          },
          {
            "q": "There ___ four people in my family.",
            "answers": [
              "are"
            ],
            "hint": "Ôn tập: cụm cố định nói số người trong gia đình."
          },
          {
            "q": "I ___ like boring films.",
            "answers": [
              "don't",
              "do not"
            ],
            "hint": "Ôn tập: phủ định hiện tại đơn với I."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d8-bt-chon",
        "title": "Phần 2: Trắc nghiệm chọn đáp án đúng (6 câu)",
        "items": [
          {
            "q": "Số 40 viết đúng chính tả trong tiếng Anh là gì?",
            "options": [
              "fourty",
              "forty",
              "forteen",
              "fourteen"
            ],
            "correct": 1,
            "why": "Số 40 viết là **forty** (không có chữ u: ~~fourty~~). **fourteen** là số 14."
          },
          {
            "q": "Câu nào nói đúng \"Bây giờ là 9 giờ đúng\"?",
            "options": [
              "It's 9 hours.",
              "It's nine o'clock.",
              "It's at nine o'clock.",
              "Is nine o'clock."
            ],
            "correct": 1,
            "why": "Báo giờ hiện tại dùng **It's + giờ + o'clock** (không dùng ~~hours~~ và không thêm ~~at~~)."
          },
          {
            "q": "Từ nào nhấn trọng âm ở âm tiết CUỐI?",
            "options": [
              "thirty",
              "fifty",
              "eighteen",
              "ninety"
            ],
            "correct": 2,
            "why": "Đuôi **-teen** nhấn âm cuối: eigh**TEEN** /ˌeɪˈtiːn/. Các số đuôi **-ty** (thirty, fifty, ninety) nhấn âm đầu."
          },
          {
            "q": "Ôn tập: Câu nào nói đúng \"Tôi 20 tuổi\"?",
            "options": [
              "I have 20 years old.",
              "I am 20 years.",
              "I'm twenty years old.",
              "I'm twenty year old."
            ],
            "correct": 2,
            "why": "Nói tuổi dùng động từ **to be** (**I'm twenty years old.**), không dùng ~~I have~~ và phải có **s** ở **years**."
          },
          {
            "q": "Ôn tập: Chọn từ đúng điền vào chỗ trống: \"My sister is a developer. ___ name is Lan.\"",
            "options": [
              "His",
              "Her",
              "My",
              "Their"
            ],
            "correct": 1,
            "why": "**My sister** là nữ (she) nên dùng tính từ sở hữu **Her** (của cô ấy)."
          },
          {
            "q": "Ôn tập: Chọn câu trả lời đúng cho câu hỏi \"Do you like coding?\"",
            "options": [
              "Yes, I am.",
              "Yes, I do.",
              "No, I'm not.",
              "Yes, I like."
            ],
            "correct": 1,
            "why": "Câu hỏi bắt đầu bằng **Do you…?** thì trả lời ngắn là **Yes, I do.** hoặc **No, I don't.**"
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d8-bt-chep",
        "title": "Phần 3: Nghe và gõ lại chính xác (5 mục)",
        "items": [
          {
            "label": "Số 1 (nghe kỹ -teen hay -ty, gõ số)",
            "spell": "thirty",
            "answer": "30",
            "alt": [
              "thirty"
            ]
          },
          {
            "label": "Số 2 (nghe kỹ -teen hay -ty, gõ số)",
            "spell": "fifteen",
            "answer": "15",
            "alt": [
              "fifteen"
            ]
          },
          {
            "label": "Giờ 1 (gõ dạng số, ví dụ 8:45)",
            "spell": "nine thirty",
            "answer": "9:30",
            "alt": [
              "9.30",
              "nine thirty"
            ]
          },
          {
            "label": "Giờ 2 (gõ dạng số, ví dụ 8:45)",
            "spell": "two fifteen",
            "answer": "2:15",
            "alt": [
              "2.15",
              "two fifteen"
            ]
          },
          {
            "label": "Thứ trong tuần (nhớ viết hoa chữ đầu)",
            "spell": "Wednesday",
            "answer": "Wednesday",
            "alt": []
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d8-bt-dich",
        "title": "Phần 4: Dịch Việt → Anh (6 câu)",
        "kind": "translate",
        "items": [
          {
            "q": "Cuộc họp vào thứ Năm lúc 3 giờ chiều.",
            "answers": [
              "The meeting is on Thursday at 3 p.m.",
              "The meeting is on Thursday at three p.m.",
              "The meeting is on Thursday at 3:00 p.m.",
              "The meeting is on Thursday at 3 in the afternoon.",
              "The meeting is on Thursday at three in the afternoon.",
              "The meeting is on Thursday at 3 o'clock in the afternoon.",
              "The meeting is on Thursday at three o'clock in the afternoon.",
              "The meeting's on Thursday at 3 p.m.",
              "The meeting's on Thursday at three p.m.",
              "The meeting's on Thursday at 3:00 p.m.",
              "The meeting's on Thursday at 3 in the afternoon.",
              "The meeting's on Thursday at three in the afternoon.",
              "The meeting's on Thursday at 3 o'clock in the afternoon.",
              "The meeting's on Thursday at three o'clock in the afternoon.",
              "The meeting is at 3 p.m. on Thursday.",
              "The meeting is at three p.m. on Thursday.",
              "The meeting is at 3:00 p.m. on Thursday.",
              "The meeting's at 3 p.m. on Thursday.",
              "The meeting's at three p.m. on Thursday.",
              "The meeting's at 3:00 p.m. on Thursday.",
              "On Thursday, the meeting is at 3 p.m."
            ],
            "hint": "The meeting is on + thứ + at + giờ."
          },
          {
            "q": "Hôm nay là thứ Bảy.",
            "answers": [
              "Today is Saturday.",
              "Today's Saturday."
            ],
            "hint": "Today is + thứ (viết hoa chữ đầu)."
          },
          {
            "q": "Tôi có tiết học vào thứ Ba lúc 9 giờ 45 sáng.",
            "answers": [
              "I have class on Tuesday at 9:45 a.m.",
              "I have class on Tuesday at nine forty-five a.m.",
              "I have class on Tuesday at 9:45 in the morning.",
              "I have class on Tuesday at nine forty-five in the morning.",
              "I have a class on Tuesday at 9:45 a.m.",
              "I have a class on Tuesday at nine forty-five a.m.",
              "I have a class on Tuesday at 9:45 in the morning.",
              "I have a class on Tuesday at nine forty-five in the morning.",
              "I have class at 9:45 a.m. on Tuesday.",
              "I have class at nine forty-five a.m. on Tuesday.",
              "I have class at 9:45 in the morning on Tuesday.",
              "I have class at nine forty-five in the morning on Tuesday.",
              "I have a class at 9:45 a.m. on Tuesday.",
              "I have a class at nine forty-five a.m. on Tuesday.",
              "I have a class at 9:45 in the morning on Tuesday.",
              "I have a class at nine forty-five in the morning on Tuesday.",
              "On Tuesday, I have class at 9:45 a.m.",
              "On Tuesday, I have a class at 9:45 a.m."
            ],
            "hint": "I have class on Tuesday at…"
          },
          {
            "q": "Ôn tập: Bạn đến từ đâu?",
            "answers": [
              "Where are you from?",
              "Where do you come from?"
            ],
            "hint": "Câu hỏi quê quán với Where và from."
          },
          {
            "q": "Ôn tập: Tôi là sinh viên năm hai.",
            "answers": [
              "I'm a second-year student.",
              "I am a second-year student."
            ],
            "hint": "Nhớ mạo từ a trước second-year student."
          },
          {
            "q": "Ôn tập: Tôi rất thích lập trình vì nó thú vị.",
            "answers": [
              "I like coding very much because it is interesting.",
              "I like coding very much because it's interesting.",
              "I like to code very much because it is interesting.",
              "I like to code very much because it's interesting.",
              "I love coding because it is interesting.",
              "I love coding because it's interesting.",
              "I love to code because it is interesting.",
              "I love to code because it's interesting."
            ],
            "hint": "I like coding very much because it's…"
          }
        ]
      }
    ]
  }
];
