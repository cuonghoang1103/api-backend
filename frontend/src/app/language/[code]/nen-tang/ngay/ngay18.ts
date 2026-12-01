/**
 * Tiếng Anh Nền tảng A0 — Ngày 18. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_18: Lesson[] = [
  {
    "id": "a0d18-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: trọng âm từ IT",
    "goal": "Hiểu trọng âm từ là gì và đọc chuẩn 16 từ vựng IT hay dùng nhất trong lớp học và khi phỏng vấn thực tập.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài 1",
        "items": [
          "Hiểu **trọng âm từ** là gì và vì sao nhấn sai khiến người nghe không nhận ra từ.",
          "Sửa các lỗi đọc Việt hoá kinh điển của dân IT (như ~~ca-chê~~, ~~đa-ta~~, ~~li-núc~~).",
          "Thuộc và phát âm đúng **16 từ vựng IT** dùng hằng ngày ở trường và công ty phần mềm.",
          "Luyện đọc chuẩn với máy chấm phát âm."
        ]
      },
      {
        "t": "h",
        "text": "1. Trọng âm từ (Word Stress) là gì?"
      },
      {
        "t": "p",
        "text": "Mỗi từ tiếng Anh có từ 2 **âm tiết** (nhịp đọc) trở lên luôn có **1 âm tiết đọc nổi bật nhất** — gọi là **trọng âm**. Âm tiết mang trọng âm được đọc ==mạnh hơn, dài hơn và cao hơn== các âm còn lại."
      },
      {
        "t": "p",
        "text": "Trong phiên âm IPA, dấu phẩy trên ==ˈ== luôn đứng **ngay trước** âm tiết được nhấn. Ví dụ: **develop** /dɪ**ˈve**ləp/ nhấn vào âm thứ hai **ve**. Những âm không nhấn thường đọc nhẹ thành âm yếu **/ə/** (âm ơ ngắn). Nếu bạn nhấn sai chỗ — như đọc **developer** thành ~~đi-vê-lốp-pơ~~ (nhấn âm 3) thay vì **/dɪˈveləpə/** (nhấn âm 2) — đồng nghiệp nước ngoài sẽ rất khó hiểu bạn đang nói từ gì."
      },
      {
        "t": "h",
        "text": "2. Bảng sửa các từ IT người Việt hay đọc sai nhất"
      },
      {
        "t": "table",
        "head": [
          "Từ IT",
          "Hay đọc sai",
          "Đọc đúng (Anh-Anh)",
          "Lưu ý nhanh"
        ],
        "rows": [
          [
            "data",
            "~~đa-ta~~",
            "**/ˈdeɪtə/**",
            "Âm đầu là /eɪ/ (như day), nhấn âm 1"
          ],
          [
            "cache",
            "~~ca-chê~~",
            "**/kæʃ/**",
            "Chỉ **1 âm tiết**, đọc giống hệt từ cash"
          ],
          [
            "developer",
            "~~đi-vê-lốp-pơ~~",
            "**/dɪˈveləpə/**",
            "Nhấn âm 2 (**ve**), không nhấn âm 3"
          ],
          [
            "computer",
            "~~com-piu-tơ~~",
            "**/kəmˈpjuːtə/**",
            "Nhấn âm 2 (**pjuː**), âm đầu nhẹ /kəm/"
          ],
          [
            "Python",
            "~~pai-thông~~",
            "**/ˈpaɪθən/**",
            "Nhấn âm 1, có âm **/θ/** (đặt đầu lưỡi giữa hai răng)"
          ],
          [
            "Linux",
            "~~li-núc~~",
            "**/ˈlɪnəks/**",
            "Âm 2 nhẹ /nəks/, bật rõ âm cuối **/ks/**"
          ],
          [
            "SQL",
            "~~ét-quy-eo~~",
            "**/ˌes kjuː ˈel/** hoặc **/ˈsiːkwəl/**",
            "Cả hai cách đọc đều gặp ở công ty IT"
          ],
          [
            "design",
            "~~đi-sai~~",
            "**/dɪˈzaɪn/**",
            "Nhấn âm 2, âm giữa là **/z/** không phải /s/"
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi sai hay gặp với từ viết tắt và âm cuối từ IT",
        "items": [
          "Từ viết tắt đọc từng chữ cái như **API** (/ˌeɪ piː ˈaɪ/) và **SQL** (/ˌes kjuː ˈel/) luôn nhấn mạnh vào **chữ cái cuối cùng**.",
          "Không đọc **Java** là ~~gia-va~~: âm đầu là **/dʒ/** và nhấn âm 1 — **/ˈdʒɑːvə/**.",
          "Đừng bỏ quên âm cuối: **website** (/ˈwebsaɪt/ có **/t/**), **bug** (/bʌɡ/ có **/ɡ/**), **test** (/test/ có **/st/**)."
        ]
      },
      {
        "t": "h",
        "text": "3. 16 từ vựng IT dùng nhiều nhất"
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "data",
            "pos": "n",
            "ipa": "/ˈdeɪtə/",
            "vi": "dữ liệu",
            "ex": "The data is new.",
            "exVi": "Dữ liệu này còn mới."
          },
          {
            "w": "database",
            "pos": "n",
            "ipa": "/ˈdeɪtəbeɪs/",
            "vi": "cơ sở dữ liệu",
            "ex": "We have a big database.",
            "exVi": "Chúng tôi có một cơ sở dữ liệu lớn."
          },
          {
            "w": "develop",
            "pos": "v",
            "ipa": "/dɪˈveləp/",
            "vi": "phát triển (phần mềm, sản phẩm)",
            "ex": "They develop software.",
            "exVi": "Họ phát triển phần mềm."
          },
          {
            "w": "program",
            "pos": "n",
            "ipa": "/ˈprəʊɡræm/",
            "vi": "chương trình (máy tính)",
            "ex": "This is a small program.",
            "exVi": "Đây là một chương trình nhỏ."
          },
          {
            "w": "Java",
            "pos": "n",
            "ipa": "/ˈdʒɑːvə/",
            "vi": "ngôn ngữ lập trình Java",
            "ex": "I study Java at university.",
            "exVi": "Tôi học Java ở trường đại học."
          },
          {
            "w": "Python",
            "pos": "n",
            "ipa": "/ˈpaɪθən/",
            "vi": "ngôn ngữ lập trình Python",
            "ex": "Python is interesting.",
            "exVi": "Python rất thú vị."
          },
          {
            "w": "Linux",
            "pos": "n",
            "ipa": "/ˈlɪnəks/",
            "vi": "hệ điều hành Linux",
            "ex": "He has Linux on his laptop.",
            "exVi": "Anh ấy có Linux trên máy tính xách tay của mình."
          },
          {
            "w": "cache",
            "pos": "n",
            "ipa": "/kæʃ/",
            "vi": "bộ nhớ đệm",
            "ex": "The cache is on the server.",
            "exVi": "Bộ nhớ đệm nằm trên máy chủ.",
            "more": "Đọc 1 âm tiết /kæʃ/, tuyệt đối không đọc ~~ca-chê~~."
          },
          {
            "w": "API",
            "pos": "n",
            "ipa": "/ˌeɪ piː ˈaɪ/",
            "vi": "giao diện lập trình ứng dụng (API)",
            "ex": "This is a new API.",
            "exVi": "Đây là một API mới.",
            "more": "Đọc từng chữ cái A-P-I, nhấn vào chữ cuối."
          },
          {
            "w": "SQL",
            "pos": "n",
            "ipa": "/ˌes kjuː ˈel/",
            "vi": "ngôn ngữ truy vấn dữ liệu SQL",
            "ex": "I study SQL every week.",
            "exVi": "Tôi học SQL mỗi tuần.",
            "more": "Cũng rất hay đọc là sequel /ˈsiːkwəl/."
          },
          {
            "w": "GitHub",
            "pos": "n",
            "ipa": "/ˈɡɪthʌb/",
            "vi": "nền tảng lưu trữ mã nguồn GitHub",
            "ex": "My project is on GitHub.",
            "exVi": "Dự án của tôi có trên GitHub."
          },
          {
            "w": "website",
            "pos": "n",
            "ipa": "/ˈwebsaɪt/",
            "vi": "trang web",
            "ex": "This website is beautiful.",
            "exVi": "Trang web này rất đẹp."
          },
          {
            "w": "deploy",
            "pos": "v",
            "ipa": "/dɪˈplɔɪ/",
            "vi": "triển khai (đưa sản phẩm lên mạng chạy thật)",
            "ex": "We deploy the website on Friday.",
            "exVi": "Chúng tôi triển khai trang web vào thứ Sáu."
          },
          {
            "w": "framework",
            "pos": "n",
            "ipa": "/ˈfreɪmwɜːk/",
            "vi": "bộ khung lập trình (framework)",
            "ex": "I am going to learn a new framework.",
            "exVi": "Tôi dự định học một bộ khung lập trình mới."
          },
          {
            "w": "server",
            "pos": "n",
            "ipa": "/ˈsɜːvə/",
            "vi": "máy chủ",
            "ex": "The server is in that room.",
            "exVi": "Máy chủ nằm ở trong căn phòng kia."
          },
          {
            "w": "design",
            "pos": "v/n",
            "ipa": "/dɪˈzaɪn/",
            "vi": "thiết kế",
            "ex": "They design websites.",
            "exVi": "Họ thiết kế các trang web."
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d18-phat-am",
        "title": "Luyện đọc chuẩn trọng âm từ IT",
        "note": "Đọc mạnh và dài hơn vào đúng âm tiết trọng âm. Với **SQL**, trong câu dưới máy chấm theo cách đọc **S-Q-L** (/ˌes kjuː ˈel/); khi nói chuyện ngoài đời bạn cũng có thể nghe người ta đọc là **sequel** (/ˈsiːkwəl/).",
        "items": [
          {
            "text": "data",
            "ipa": "deɪtə",
            "vi": "dữ liệu"
          },
          {
            "text": "cache",
            "ipa": "kæʃ",
            "vi": "bộ nhớ đệm"
          },
          {
            "text": "Python",
            "ipa": "paɪθən",
            "vi": "ngôn ngữ lập trình Python"
          },
          {
            "text": "Linux",
            "ipa": "lɪnəks",
            "vi": "hệ điều hành Linux"
          },
          {
            "text": "GitHub",
            "ipa": "ɡɪthʌb",
            "vi": "nền tảng GitHub"
          },
          {
            "text": "framework",
            "ipa": "freɪmwɜːk",
            "vi": "bộ khung lập trình"
          },
          {
            "text": "design",
            "ipa": "dɪzaɪn",
            "vi": "thiết kế"
          },
          {
            "text": "I can use Java and SQL.",
            "ipa": "aɪ kən juːz dʒɑːvə ænd eskjuːel",
            "vi": "Tôi có thể dùng Java và SQL."
          },
          {
            "text": "She is a developer.",
            "ipa": "ʃiː ɪz ə dɪveləpə",
            "vi": "Cô ấy là một lập trình viên."
          },
          {
            "text": "We deploy the website on Friday.",
            "ipa": "wiː dɪplɔɪ ðə websaɪt ɒn fraɪdeɪ",
            "vi": "Chúng tôi triển khai trang web vào thứ Sáu."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d18-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: Nói kỹ năng với can / can't",
    "goal": "Nói được kỹ năng IT mình làm được và chưa làm được bằng can / can't, kèm mức độ, và hiểu câu hỏi phỏng vấn thực tập.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài 2",
        "items": [
          "Dùng **can / can't + V nguyên thể** để nói khả năng và kỹ năng IT.",
          "Hỏi kỹ năng với **Can you…?** và **What programming languages can you use?**.",
          "Nghe phân biệt **can** (/kən/, đọc yếu) và **can't** (/kɑːnt/, đọc mạnh).",
          "Nói rõ mức độ thành thạo với **a little**, **quite well**, **very well** và **yet**."
        ]
      },
      {
        "t": "h",
        "text": "Từ vựng phục vụ mẫu câu kỹ năng"
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "can",
            "pos": "modal v",
            "ipa": "/kæn/",
            "vi": "có thể, biết làm gì",
            "ex": "I can code.",
            "exVi": "Tôi biết lập trình.",
            "more": "Trong câu khẳng định thường đọc yếu là /kən/. Phủ định là can't /kɑːnt/."
          },
          {
            "w": "use",
            "pos": "v",
            "ipa": "/juːz/",
            "vi": "dùng, sử dụng",
            "ex": "I can use GitHub.",
            "exVi": "Tôi biết dùng GitHub."
          },
          {
            "w": "speak",
            "pos": "v",
            "ipa": "/spiːk/",
            "vi": "nói (một ngôn ngữ)",
            "ex": "She can speak English.",
            "exVi": "Cô ấy có thể nói tiếng Anh."
          },
          {
            "w": "well",
            "pos": "adv",
            "ipa": "/wel/",
            "vi": "tốt, giỏi",
            "ex": "He can use SQL well.",
            "exVi": "Anh ấy dùng SQL tốt."
          },
          {
            "w": "yet",
            "pos": "adv",
            "ipa": "/jet/",
            "vi": "chưa (đặt cuối câu phủ định)",
            "ex": "I can't use Linux yet.",
            "exVi": "Tôi chưa biết dùng Linux."
          },
          {
            "w": "a little",
            "pos": "adv",
            "ipa": "/ə ˈlɪtəl/",
            "vi": "một chút",
            "ex": "I can speak English a little.",
            "exVi": "Tôi nói được tiếng Anh một chút."
          },
          {
            "w": "quite",
            "pos": "adv",
            "ipa": "/kwaɪt/",
            "vi": "khá",
            "ex": "I can use Java quite well.",
            "exVi": "Tôi dùng Java khá tốt."
          },
          {
            "w": "but",
            "pos": "conj",
            "ipa": "/bʌt/",
            "vi": "nhưng",
            "ex": "I can use Java, but I can't use Python.",
            "exVi": "Tôi biết dùng Java, nhưng tôi không biết dùng Python."
          },
          {
            "w": "programming language",
            "pos": "n",
            "ipa": "/ˈprəʊɡræmɪŋ ˌlæŋɡwɪdʒ/",
            "vi": "ngôn ngữ lập trình",
            "ex": "Python is a programming language.",
            "exVi": "Python là một ngôn ngữ lập trình."
          }
        ]
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "S + can + V (nguyên thể) + (O) + (a little / quite well / very well)",
            "vi": "Nói điều mình làm được, kèm mức độ: **a little** (một chút), **quite well** (khá tốt), **very well** (rất tốt)",
            "examples": [
              {
                "en": "I can use Java quite well.",
                "vi": "Tôi có thể dùng Java khá tốt."
              },
              {
                "en": "She can design websites very well.",
                "vi": "Cô ấy có thể thiết kế trang web rất tốt."
              },
              {
                "en": "I can speak English a little.",
                "vi": "Tôi nói được tiếng Anh một chút."
              }
            ]
          },
          {
            "formula": "S + can't + V (nguyên thể) + (O) + (yet)",
            "vi": "Nói điều mình chưa làm được (**can't** = cannot; thêm **yet** ở cuối câu nghĩa là 'chưa', thể hiện tinh thần sẵn sàng học)",
            "examples": [
              {
                "en": "I can't speak English well yet.",
                "vi": "Tôi chưa nói được tiếng Anh giỏi."
              },
              {
                "en": "He can't deploy a server yet.",
                "vi": "Anh ấy chưa biết triển khai máy chủ."
              }
            ]
          },
          {
            "formula": "Can + S + V (nguyên thể) + (O)? — Yes, S can. / No, S can't.",
            "vi": "Hỏi xem ai đó có biết làm gì không (đưa **Can** lên đầu câu, không dùng Do/Does)",
            "examples": [
              {
                "en": "Can you use SQL? — Yes, I can.",
                "vi": "Bạn có biết dùng SQL không? — Có, tôi biết."
              },
              {
                "en": "Can she use Linux? — No, she can't.",
                "vi": "Cô ấy có biết dùng Linux không? — Không, cô ấy không biết."
              }
            ]
          },
          {
            "formula": "What + (N) + can + S + V (nguyên thể)?",
            "vi": "Hỏi cụ thể về kỹ năng (câu hỏi quen thuộc khi phỏng vấn thực tập IT)",
            "examples": [
              {
                "en": "What can you do?",
                "vi": "Bạn có thể làm được gì?"
              },
              {
                "en": "What programming languages can you use?",
                "vi": "Bạn có thể dùng những ngôn ngữ lập trình nào?"
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "S + can / can't + V (nguyên thể — KHÔNG to, KHÔNG -s, KHÔNG -ing)",
        "vi": "**can** là ==động từ khuyết thiếu== (từ đứng trước động từ chính để chỉ khả năng). **can / can't** giữ nguyên với MỌI chủ ngữ (**I / you / we / they / he / she / it**), và động từ theo sau luôn ở dạng ==nguyên thể== (dạng gốc không chia)."
      },
      {
        "t": "note",
        "title": "Mẹo nghe phân biệt can và can't (giọng Anh-Anh)",
        "items": [
          "Trong câu khẳng định, **can** thường đọc ==rất yếu và nhanh== thành **/kən/** (ví dụ: I **/kən/** use Java — người nói nhấn mạnh vào từ **use**).",
          "**can't** trong giọng Anh-Anh luôn đọc ==mạnh, dài và mở miệng rộng== thành **/kɑːnt/**.",
          "Trong câu trả lời ngắn **Yes, I can.**, từ **can** đứng cuối câu nên đọc rõ thành **/kæn/**."
        ]
      },
      {
        "t": "note",
        "title": "3 lỗi sai hay gặp khi dùng can / can't",
        "items": [
          "Không thêm **to** sau can: ~~I can to code.~~ → **I can code.**",
          "Không thêm **-s** với he/she/it: ~~She cans use Python.~~ → **She can use Python.**",
          "Không thêm **-ing** sau can: ~~I can coding.~~ → **I can code.**"
        ]
      },
      {
        "t": "dialogue",
        "title": "Hội thoại: Phỏng vấn xin thực tập IT",
        "lines": [
          {
            "who": "Anh Minh (tuyển dụng)",
            "role": "a",
            "text": "Good morning, Nam. Nice to meet you.",
            "vi": "Chào buổi sáng Nam. Rất vui được gặp em."
          },
          {
            "who": "Nam (sinh viên FPT)",
            "role": "b",
            "text": "Good morning. Nice to meet you, too. I'm a third-year IT student at FPT University.",
            "vi": "Chào buổi sáng anh. Em cũng rất vui được gặp anh. Em là sinh viên CNTT năm ba ở Đại học FPT ạ."
          },
          {
            "who": "Anh Minh (tuyển dụng)",
            "role": "a",
            "text": "What programming languages can you use?",
            "vi": "Em có thể dùng những ngôn ngữ lập trình nào?"
          },
          {
            "who": "Nam (sinh viên FPT)",
            "role": "b",
            "text": "I can use Java quite well, and I can use SQL a little.",
            "vi": "Em có thể dùng Java khá tốt, và em biết dùng SQL một chút ạ."
          },
          {
            "who": "Anh Minh (tuyển dụng)",
            "role": "a",
            "text": "Can you use GitHub and deploy a website?",
            "vi": "Em có biết dùng GitHub và triển khai trang web không?"
          },
          {
            "who": "Nam (sinh viên FPT)",
            "role": "b",
            "text": "Yes, I can use GitHub. My project is on GitHub. I can't deploy a website yet, but I'm going to learn soon.",
            "vi": "Dạ có, em biết dùng GitHub. Dự án của em có trên GitHub. Em chưa biết triển khai trang web, nhưng em dự định sẽ sớm học ạ."
          },
          {
            "who": "Anh Minh (tuyển dụng)",
            "role": "a",
            "text": "And can you speak English?",
            "vi": "Thế em có nói được tiếng Anh không?"
          },
          {
            "who": "Nam (sinh viên FPT)",
            "role": "b",
            "text": "I can read English, and I can speak a little. I can't speak English well yet, but I study English every day.",
            "vi": "Em đọc được tiếng Anh, và em nói được một chút. Em chưa nói tiếng Anh giỏi được, nhưng ngày nào em cũng học tiếng Anh ạ."
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d18-nghe",
        "title": "Bài nghe: 3 ứng viên nói về kỹ năng IT",
        "note": "Nghe **Linh**, **Huy** và **Mai** giới thiệu kỹ năng khi phỏng vấn thực tập. Chú ý lắng nghe xem mỗi người **biết làm gì** (**can**) và **chưa biết gì** (**can't**).",
        "lines": [
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "Hello, I'm Linh. I want to be a software developer.",
            "vi": "Xin chào, tôi là Linh. Tôi muốn trở thành lập trình viên phần mềm."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "I can use Python and SQL very well, and I can use GitHub.",
            "vi": "Tôi có thể dùng Python và SQL rất tốt, và tôi biết dùng GitHub."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "I can't design websites yet, but I'm going to learn next month.",
            "vi": "Tôi chưa biết thiết kế trang web, nhưng tháng sau tôi dự định sẽ học."
          },
          {
            "who": "Huy",
            "voice": "uk-nam",
            "text": "Hi, my name is Huy. I'm a second-year IT student.",
            "vi": "Chào mọi người, tên tôi là Huy. Tôi là sinh viên CNTT năm hai."
          },
          {
            "who": "Huy",
            "voice": "uk-nam",
            "text": "I can design websites and use Java quite well.",
            "vi": "Tôi có thể thiết kế trang web và dùng Java khá tốt."
          },
          {
            "who": "Huy",
            "voice": "uk-nam",
            "text": "I can't use Linux or deploy a server yet.",
            "vi": "Tôi chưa biết dùng Linux hay triển khai máy chủ."
          },
          {
            "who": "Mai",
            "voice": "us-nu",
            "text": "Hello, I'm Mai. I study IT at university.",
            "vi": "Xin chào, tôi là Mai. Tôi học CNTT ở trường đại học."
          },
          {
            "who": "Mai",
            "voice": "us-nu",
            "text": "I can use Linux and deploy a website on a server.",
            "vi": "Tôi có thể dùng Linux và triển khai trang web lên máy chủ."
          },
          {
            "who": "Mai",
            "voice": "us-nu",
            "text": "I can speak English quite well, but I can't use Java yet.",
            "vi": "Tôi nói tiếng Anh khá tốt, nhưng tôi chưa biết dùng Java."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d18-nghe-hieu",
        "title": "Nghe hiểu: Ai biết gì, ai chưa biết gì?",
        "items": [
          {
            "q": "Linh có thể dùng những gì rất tốt?",
            "options": [
              "Java và Linux",
              "Python và SQL",
              "Java và GitHub",
              "Linux và máy chủ"
            ],
            "correct": 1,
            "why": "Linh nói: 'I can use Python and SQL very well' (Tôi có thể dùng Python và SQL rất tốt)."
          },
          {
            "q": "Kỹ năng nào Linh CHƯA biết làm?",
            "options": [
              "Dùng GitHub",
              "Dùng SQL",
              "Thiết kế trang web",
              "Dùng Python"
            ],
            "correct": 2,
            "why": "Linh nói: 'I can't design websites yet' (Tôi chưa biết thiết kế trang web)."
          },
          {
            "q": "Huy làm được những gì?",
            "options": [
              "Dùng Linux và triển khai máy chủ",
              "Thiết kế trang web và dùng Java khá tốt",
              "Dùng Python rất tốt",
              "Nói tiếng Anh khá tốt"
            ],
            "correct": 1,
            "why": "Huy nói: 'I can design websites and use Java quite well'."
          },
          {
            "q": "Ai biết dùng Linux và triển khai trang web lên máy chủ?",
            "options": [
              "Linh",
              "Huy",
              "Mai",
              "Cả Huy và Mai"
            ],
            "correct": 2,
            "why": "Mai nói: 'I can use Linux and deploy a website on a server'. Huy chưa biết dùng Linux (can't use Linux)."
          },
          {
            "q": "Thông tin nào ĐÚNG về Mai?",
            "options": [
              "Mai dùng Java rất tốt.",
              "Mai chưa nói được tiếng Anh.",
              "Mai nói tiếng Anh khá tốt nhưng chưa biết dùng Java.",
              "Mai không học CNTT."
            ],
            "correct": 2,
            "why": "Mai nói: 'I can speak English quite well, but I can't use Java yet'."
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d18-ghep",
        "title": "Ghép câu nói về kỹ năng",
        "items": [
          {
            "vi": "Tôi có thể dùng Java khá tốt.",
            "chips": [
              "quite well.",
              "to",
              "can",
              "use",
              "I",
              "Java"
            ],
            "answer": [
              "I",
              "can",
              "use",
              "Java",
              "quite well."
            ]
          },
          {
            "vi": "Tôi chưa nói được tiếng Anh giỏi.",
            "chips": [
              "English",
              "can't",
              "well",
              "I",
              "yet.",
              "speak",
              "don't"
            ],
            "answer": [
              "I",
              "can't",
              "speak",
              "English",
              "well",
              "yet."
            ]
          },
          {
            "vi": "Bạn có biết dùng SQL không?",
            "chips": [
              "use",
              "Do",
              "Can",
              "SQL?",
              "you",
              "using"
            ],
            "answer": [
              "Can",
              "you",
              "use",
              "SQL?"
            ]
          },
          {
            "vi": "Bạn có thể dùng những ngôn ngữ lập trình nào?",
            "chips": [
              "can",
              "What",
              "use?",
              "you",
              "programming languages",
              "do"
            ],
            "answer": [
              "What",
              "programming languages",
              "can",
              "you",
              "use?"
            ]
          },
          {
            "vi": "Cô ấy có thể thiết kế trang web rất tốt.",
            "chips": [
              "websites",
              "She",
              "cans",
              "can",
              "very well.",
              "design"
            ],
            "answer": [
              "She",
              "can",
              "design",
              "websites",
              "very well."
            ]
          },
          {
            "vi": "Chúng tôi chưa biết triển khai máy chủ.",
            "chips": [
              "deploy",
              "a server",
              "We",
              "yet.",
              "can't",
              "to"
            ],
            "answer": [
              "We",
              "can't",
              "deploy",
              "a server",
              "yet."
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d18-dich",
        "title": "Dịch Việt → Anh: Nói kỹ năng",
        "kind": "translate",
        "items": [
          {
            "q": "Tôi có thể dùng Python và GitHub.",
            "answers": [
              "I can use Python and GitHub."
            ],
            "hint": "Dùng mẫu: I can use ..."
          },
          {
            "q": "Tôi chưa biết dùng Linux.",
            "answers": [
              "I can't use Linux yet.",
              "I cannot use Linux yet."
            ],
            "hint": "Dùng can't và thêm yet ở cuối câu."
          },
          {
            "q": "Anh ấy có thể phát triển phần mềm.",
            "answers": [
              "He can develop software."
            ],
            "hint": "Nhớ không thêm -s vào can hay develop."
          },
          {
            "q": "Bạn có thể dùng những ngôn ngữ lập trình nào?",
            "answers": [
              "What programming languages can you use?",
              "Which programming languages can you use?"
            ],
            "hint": "What programming languages + can + you + V?"
          },
          {
            "q": "Tôi nói được tiếng Anh một chút.",
            "answers": [
              "I can speak English a little."
            ],
            "hint": "Đặt a little ở cuối câu."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d18-noi",
    "kind": "speaking",
    "title": "Nói: Giới thiệu kỹ năng IT của mình",
    "goal": "Tự tin nói ra 5 kỹ năng bản thân làm được và 1–2 kỹ năng chưa biết theo cách trả lời tích cực khi phỏng vấn thực tập.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài 3",
        "items": [
          "Tự giới thiệu **5 kỹ năng** mình làm được (lập trình, công cụ, tiếng Anh).",
          "Nói khéo **1–2 kỹ năng chưa biết** với **can't … yet**.",
          "Nhận biết cụm cố định **I'm learning** (Tôi đang học) để câu trả lời phỏng vấn chuyên nghiệp hơn."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "I can use Java quite well, and I can use SQL a little.",
            "vi": "Tôi có thể dùng Java khá tốt, và tôi biết dùng SQL một chút."
          },
          {
            "en": "I can use GitHub, and my project is on GitHub.",
            "vi": "Tôi biết dùng GitHub, và dự án của tôi có trên GitHub."
          },
          {
            "en": "I can design a small website.",
            "vi": "Tôi có thể thiết kế một trang web nhỏ."
          },
          {
            "en": "I can read English, and I can speak English a little.",
            "vi": "Tôi đọc được tiếng Anh, và tôi nói được tiếng Anh một chút."
          },
          {
            "en": "I can't use Linux yet, but I'm going to learn next month.",
            "vi": "Tôi chưa biết dùng Linux, nhưng tháng sau tôi dự định sẽ học."
          },
          {
            "en": "I can't deploy a server yet, but I'm learning.",
            "vi": "Tôi chưa biết triển khai máy chủ, nhưng tôi đang học. (Cụm cố định chỉ cần nhận biết và học thuộc: **I'm learning** = tôi đang học.)"
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói khi phỏng vấn thực tập IT",
        "items": [
          "Công ty tuyển thực tập sinh **không đòi bạn biết hết**. Công thức trả lời ghi điểm nhất là: ==I can't … yet, but I'm going to learn== (hoặc cụm cố định ==but I'm learning==).",
          "Nói chậm và nhấn đúng **trọng âm** vài từ khoá IT (**Java**, **Python**, **SQL**, **GitHub**, **website**) — người nghe sẽ thấy bạn rất tự tin.",
          "Đừng sợ câu ngắn: nói 5 câu ngắn rõ ràng với **I can…** hiệu quả hơn nhiều so với cố ghép câu dài rồi khựng lại."
        ]
      },
      {
        "t": "speak",
        "id": "a0d18-luyen-noi",
        "part": "1",
        "questions": [
          "What programming languages can you use?",
          "Can you use SQL and GitHub?",
          "Can you design or deploy a website?",
          "Can you speak English?",
          "What can you do well, and what can't you do yet?",
          "What are you going to learn next month?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d18-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 18",
    "goal": "Củng cố can / can't, trọng âm từ IT, nghe chép chính tả từ IT và ôn tập hiện tại đơn, quá khứ đơn, be going to.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Tóm tắt bài tập Ngày 18",
        "items": [
          "8 câu điền từ: luyện **can / can't** và ôn hiện tại đơn, quá khứ đơn, **be going to**.",
          "6 câu trắc nghiệm: chọn đúng **trọng âm từ IT** và ôn ngữ pháp.",
          "5 mục nghe chép chính tả từ vựng IT (có đánh vần từng chữ cái).",
          "6 câu dịch Việt → Anh tổng hợp kiến thức hôm nay và các ngày trước."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d18-bt-dien",
        "title": "Điền từ vào chỗ trống",
        "kind": "fill",
        "grammar": "can / can't + V nguyên thể; ôn hiện tại đơn, quá khứ đơn và be going to",
        "items": [
          {
            "q": "I ___ use Java quite well. (có thể)",
            "answers": [
              "can"
            ],
            "hint": "Câu khẳng định khả năng."
          },
          {
            "q": "She ___ speak English well yet. (chưa thể)",
            "answers": [
              "can't",
              "cannot"
            ],
            "hint": "Phủ định khả năng, đi với yet ở cuối câu."
          },
          {
            "q": "___ you use SQL? — Yes, I can.",
            "answers": [
              "Can"
            ],
            "hint": "Câu hỏi khả năng, nhớ viết hoa chữ cái đầu."
          },
          {
            "q": "He can ___ websites very well. (design)",
            "answers": [
              "design"
            ],
            "hint": "Sau can dùng động từ nguyên thể, không thêm -s."
          },
          {
            "q": "We can't ___ the server yet. (deploy)",
            "answers": [
              "deploy"
            ],
            "hint": "Sau can't dùng động từ nguyên thể."
          },
          {
            "q": "[Ôn] My brother ___ IT at university. (study — hiện tại đơn)",
            "answers": [
              "studies"
            ],
            "hint": "Hiện tại đơn, ngôi thứ ba số ít: đổi y thành ies."
          },
          {
            "q": "[Ôn] She ___ in Hanoi on Monday. (to be quá khứ)",
            "answers": [
              "was"
            ],
            "hint": "Quá khứ của is là was."
          },
          {
            "q": "[Ôn] I ___ going to learn a new framework next month.",
            "answers": [
              "am"
            ],
            "hint": "Cấu trúc be going to với chủ ngữ I."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d18-bt-trac-nghiem",
        "title": "Trắc nghiệm: Trọng âm từ IT & ôn tập",
        "items": [
          {
            "q": "Từ **developer** nhấn trọng âm vào âm tiết nào?",
            "options": [
              "Âm 1: DE-ve-lo-per",
              "Âm 2: de-VE-lo-per",
              "Âm 3: de-ve-LO-per",
              "Âm 4: de-ve-lo-PER"
            ],
            "correct": 1,
            "why": "developer có phiên âm /dɪˈveləpə/, dấu nhấn ˈ đứng trước âm tiết thứ 2 (**ve**)."
          },
          {
            "q": "Cách đọc đúng theo giọng Anh-Anh của từ **cache** là gì?",
            "options": [
              "/kæʃ/ (1 âm tiết)",
              "/kɑːtʃeɪ/ (2 âm tiết)",
              "/keɪs/ (1 âm tiết)",
              "/kætʃ/ (1 âm tiết)"
            ],
            "correct": 0,
            "why": "cache đọc là /kæʃ/ (1 âm tiết, giống hệt từ cash), không đọc là ~~ca-chê~~."
          },
          {
            "q": "Từ nào sau đây nhấn trọng âm vào **âm tiết thứ 2**?",
            "options": [
              "data (/ˈdeɪtə/)",
              "Python (/ˈpaɪθən/)",
              "deploy (/dɪˈplɔɪ/)",
              "server (/ˈsɜːvə/)"
            ],
            "correct": 2,
            "why": "deploy (/dɪˈplɔɪ/) nhấn vào âm tiết thứ 2. Ba từ còn lại đều nhấn âm tiết thứ 1."
          },
          {
            "q": "Chọn câu ĐÚNG ngữ pháp:",
            "options": [
              "She cans use Python.",
              "She can to use Python.",
              "She can using Python.",
              "She can use Python."
            ],
            "correct": 3,
            "why": "Sau can dùng động từ nguyên thể (use), không thêm -s vào can, không thêm to hay -ing."
          },
          {
            "q": "[Ôn] Chọn câu hỏi ĐÚNG ở thì hiện tại đơn:",
            "options": [
              "Does he likes coding?",
              "Does he like coding?",
              "Do he like coding?",
              "Is he like coding?"
            ],
            "correct": 1,
            "why": "Với chủ ngữ he, dùng trợ động từ **Does** và động từ chính để nguyên thể (**like**)."
          },
          {
            "q": "[Ôn] Chọn câu hỏi ĐÚNG ở thì quá khứ đơn:",
            "options": [
              "Did you went to the office?",
              "Did you go to the office?",
              "Do you went to the office?",
              "Were you go to the office?"
            ],
            "correct": 1,
            "why": "Trong câu hỏi quá khứ đơn với **Did**, động từ chính luôn quay về dạng nguyên thể (**go**)."
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d18-bt-chinh-ta",
        "title": "Nghe chép chính tả từ IT",
        "items": [
          {
            "label": "Ngôn ngữ truy vấn cơ sở dữ liệu (đánh vần)",
            "spell": "S, Q, L",
            "answer": "SQL",
            "alt": [
              "sql"
            ]
          },
          {
            "label": "Giao diện lập trình ứng dụng (đánh vần)",
            "spell": "A, P, I",
            "answer": "API",
            "alt": [
              "api"
            ]
          },
          {
            "label": "Bộ nhớ đệm (đánh vần)",
            "spell": "C, A, C, H, E",
            "answer": "cache",
            "alt": [
              "Cache"
            ]
          },
          {
            "label": "Cơ sở dữ liệu",
            "spell": "database",
            "answer": "database",
            "alt": [
              "Database"
            ]
          },
          {
            "label": "Triển khai sản phẩm lên mạng",
            "spell": "deploy",
            "answer": "deploy",
            "alt": [
              "Deploy"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d18-bt-dich",
        "title": "Dịch Việt → Anh (Tổng hợp & Ôn tập)",
        "kind": "translate",
        "items": [
          {
            "q": "Tôi có thể dùng Java, nhưng tôi chưa biết dùng Python.",
            "answers": [
              "I can use Java, but I can't use Python yet.",
              "I can use Java, but I cannot use Python yet.",
              "I can use Java but I can't use Python yet.",
              "I can use Java but I cannot use Python yet."
            ],
            "hint": "Dùng can, but và can't ... yet."
          },
          {
            "q": "Bạn có thể thiết kế trang web không?",
            "answers": [
              "Can you design a website?",
              "Can you design websites?"
            ],
            "hint": "Đưa Can lên đầu câu: Can you + V ...?"
          },
          {
            "q": "[Ôn] Tuần sau tôi dự định học SQL.",
            "answers": [
              "I'm going to learn SQL next week.",
              "I am going to learn SQL next week.",
              "Next week I'm going to learn SQL.",
              "Next week I am going to learn SQL.",
              "Next week, I'm going to learn SQL.",
              "Next week, I am going to learn SQL."
            ],
            "hint": "Dùng be going to + learn SQL + next week."
          },
          {
            "q": "[Ôn] Cô ấy đã không đi làm vào thứ Hai.",
            "answers": [
              "She didn't go to work on Monday.",
              "She did not go to work on Monday."
            ],
            "hint": "Quá khứ đơn phủ định: didn't + go to work + on Monday."
          },
          {
            "q": "[Ôn] Anh ấy luôn thức dậy lúc 7 giờ sáng.",
            "answers": [
              "He always gets up at 7 a.m.",
              "He always gets up at seven a.m.",
              "He always gets up at 7 in the morning.",
              "He always gets up at seven in the morning.",
              "He always gets up at 7 o'clock in the morning.",
              "He always gets up at seven o'clock in the morning."
            ],
            "hint": "Hiện tại đơn ngôi 3: always + gets up + at 7 a.m."
          },
          {
            "q": "[Ôn] Họ dự định mua một chiếc máy tính xách tay mới vào tháng sau.",
            "answers": [
              "They're going to buy a new laptop next month.",
              "They are going to buy a new laptop next month."
            ],
            "hint": "They are going to + buy + a new laptop + next month."
          }
        ]
      }
    ]
  }
];
