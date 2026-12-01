/**
 * Tiếng Anh Nền tảng A0 — Ngày 6. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_6: Lesson[] = [
  {
    "id": "a0d6-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: /r/ – /l/ và đuôi -s của danh từ số nhiều",
    "goal": "Phân biệt chuẩn hai âm /r/ – /l/, đọc đúng 3 cách phát âm đuôi -s số nhiều và nhớ 16 từ vựng về sở thích.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Hôm nay ta học gì?",
        "items": [
          "Phân biệt hai âm đầu hay nhầm: **/r/** (cong lưỡi không chạm) và **/l/** (đầu lưỡi chạm lợi trên).",
          "Lưu ý tiếng Anh-Anh: ==không đọc âm /r/ ở cuối từ== (vd: **car**, **computer**).",
          "Nắm 3 cách đọc đuôi **-s / -es** của danh từ số nhiều: **/s/**, **/z/** và **/ɪz/**.",
          "Học 16 từ vựng cốt lõi về sở thích để giới thiệu bản thân ở lớp FPT và công ty IT."
        ]
      },
      {
        "t": "h",
        "text": "1. Cặp âm /r/ và /l/ (giọng Anh-Anh)"
      },
      {
        "t": "p",
        "text": "Người Việt hay đọc nhầm **/r/** thành **/l/** (hoặc rung lưỡi quá mạnh như chữ r tiếng Việt). Nhớ đúng vị trí lưỡi của hai âm này:"
      },
      {
        "t": "p",
        "text": "**Âm /r/**: Môi hơi ==chu tròn nhẹ==, đầu lưỡi cong lên về phía sau nhưng **KHÔNG chạm** vào vòm miệng. Thử đọc chậm: **read** /riːd/, **right** /raɪt/, **run** /rʌn/, **rice** /raɪs/, **red** /red/."
      },
      {
        "t": "p",
        "text": "**Âm /l/**: Môi thả lỏng, đưa đầu lưỡi **chạm hẳn** vào phần lợi ngay sau răng cửa trên rồi hạ xuống. Thử đọc chậm: **light** /laɪt/, **lead** /liːd/, **love** /lʌv/, **like** /laɪk/, **play** /pleɪ/."
      },
      {
        "t": "p",
        "text": "**Lưu ý riêng của tiếng Anh-Anh**: Khi chữ **r** đứng cuối từ hoặc trước phụ âm, người Anh **không đọc** âm /r/. Ví dụ: **car** /kɑː/ (xe hơi), **computer** /kəmˈpjuːtə/ (máy tính). Chỉ đọc /r/ khi ngay sau nó là nguyên âm."
      },
      {
        "t": "table",
        "head": [
          "Từ có /r/",
          "IPA",
          "Từ có /l/",
          "IPA",
          "Nghĩa khác nhau"
        ],
        "rows": [
          [
            "right",
            "/raɪt/",
            "light",
            "/laɪt/",
            "đúng, bên phải ↔ ánh sáng, nhẹ"
          ],
          [
            "read",
            "/riːd/",
            "lead",
            "/liːd/",
            "đọc ↔ dẫn dắt"
          ],
          [
            "rice",
            "/raɪs/",
            "lice",
            "/laɪs/",
            "cơm, gạo ↔ con chấy"
          ],
          [
            "road",
            "/rəʊd/",
            "load",
            "/ləʊd/",
            "con đường ↔ tải (dữ liệu)"
          ],
          [
            "grass",
            "/ɡrɑːs/",
            "glass",
            "/ɡlɑːs/",
            "cỏ ↔ ly thuỷ tinh"
          ]
        ]
      },
      {
        "t": "h",
        "text": "2. Đuôi -s / -es của danh từ số nhiều"
      },
      {
        "t": "p",
        "text": "Khi có từ **2 vật trở lên** (danh từ số nhiều), tiếng Anh thêm **-s** hoặc **-es** vào cuối từ. Đuôi này có **3 cách đọc**, phụ thuộc vào âm cuối trước nó. Hai khái niệm mới rất dễ thử bằng tay đặt lên cổ họng:"
      },
      {
        "t": "p",
        "text": "• **Âm vô thanh** (không rung): đặt tay lên cổ họng khi đọc **/p/, /t/, /k/, /f/, /θ/** → cổ họng ==không rung==, chỉ có hơi gió.\n• **Âm hữu thanh** (có rung): đặt tay lên cổ họng khi đọc **/b/, /d/, /ɡ/, /m/, /n/, /l/, /v/** và mọi nguyên âm → cổ họng ==rung rõ==."
      },
      {
        "t": "table",
        "head": [
          "Cách đọc",
          "Khi nào dùng?",
          "Ví dụ + IPA"
        ],
        "rows": [
          [
            "**/s/**",
            "Sau âm vô thanh (/p, t, k, f, θ/)",
            "books /bʊks/, sports /spɔːts/, chips /tʃɪps/"
          ],
          [
            "**/z/**",
            "Sau âm hữu thanh và nguyên âm",
            "games /ɡeɪmz/, films /fɪlmz/, songs /sɒŋz/, movies /ˈmuːviz/"
          ],
          [
            "**/ɪz/**",
            "Sau âm gió /s, z, ʃ, tʃ, dʒ/ (đuôi s, x, sh, ch, ge)",
            "classes /ˈklɑːsɪz/, watches /ˈwɒtʃɪz/, boxes /ˈbɒksɪz/, pages /ˈpeɪdʒɪz/"
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi người Việt hay sai khi đọc /r/ – /l/ và đuôi -s",
        "items": [
          "**Nuốt mất đuôi -s**: Nói ~~two book~~ hoặc ~~video game~~ khi nói số nhiều. Sửa: bật rõ đuôi gió nhẹ **two books** /tuː bʊks/, **video games** /ˈvɪdiəʊ ɡeɪmz/.",
          "**Đọc đuôi -s thành tiếng Việt \"xơ\"**: Đọc ~~búc-xơ~~ thay vì **books** /bʊks/. Nhớ chỉ xì hơi **/s/** ngắn và nhẹ, không thêm chữ \"ơ\".",
          "**Nhầm /r/ và /l/**: Đọc ~~lead books~~ (dẫn dắt sách!) thay vì **read books** /riːd bʊks/ (đọc sách). Với /r/, nhớ giữ đầu lưỡi lơ lửng không chạm lợi."
        ]
      },
      {
        "t": "h",
        "text": "3. Từ vựng về sở thích (16 từ)"
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "like / love",
            "pos": "v",
            "ipa": "/laɪk/ · /lʌv/",
            "vi": "thích / rất thích, yêu thích",
            "ex": "I like music. I love coding.",
            "exVi": "Tôi thích âm nhạc. Tôi rất thích lập trình.",
            "more": "**love** mạnh hơn **like** một bậc, dùng tự nhiên khi nói về sở thích."
          },
          {
            "w": "hobby",
            "pos": "n",
            "ipa": "/ˈhɒbi/",
            "vi": "sở thích",
            "ex": "My hobby is coding.",
            "exVi": "Sở thích của tôi là lập trình.",
            "more": "Số nhiều đổi **y** thành **ies**: **hobbies** /ˈhɒbiz/."
          },
          {
            "w": "music",
            "pos": "n",
            "ipa": "/ˈmjuːzɪk/",
            "vi": "âm nhạc",
            "ex": "I like music.",
            "exVi": "Tôi thích âm nhạc.",
            "more": "Danh từ không đếm được: KHÔNG thêm -s (không viết ~~musics~~)."
          },
          {
            "w": "film / movie",
            "pos": "n",
            "ipa": "/fɪlm/ · /ˈmuːvi/",
            "vi": "bộ phim",
            "ex": "I like watching films.",
            "exVi": "Tôi thích xem phim.",
            "more": "**film** hay dùng ở Anh, **movie** hay dùng ở Mỹ. Số nhiều: **films** /fɪlmz/, **movies** /ˈmuːviz/."
          },
          {
            "w": "game",
            "pos": "n",
            "ipa": "/ɡeɪm/",
            "vi": "trò chơi",
            "ex": "I love video games.",
            "exVi": "Tôi rất thích trò chơi điện tử.",
            "more": "Trò chơi điện tử: **video games** /ˈvɪdiəʊ ɡeɪmz/. Số nhiều: **games** /ɡeɪmz/."
          },
          {
            "w": "football",
            "pos": "n",
            "ipa": "/ˈfʊtbɔːl/",
            "vi": "bóng đá",
            "ex": "I like playing football.",
            "exVi": "Tôi thích đá bóng.",
            "more": "Tiếng Anh-Anh dùng **football** cho bóng đá."
          },
          {
            "w": "sport",
            "pos": "n",
            "ipa": "/spɔːt/",
            "vi": "thể thao, môn thể thao",
            "ex": "Do you like sports?",
            "exVi": "Bạn có thích thể thao không?",
            "more": "Số nhiều: **sports** /spɔːts/ (đuôi /s/)."
          },
          {
            "w": "book",
            "pos": "n",
            "ipa": "/bʊk/",
            "vi": "quyển sách",
            "ex": "I have two books.",
            "exVi": "Tôi có hai quyển sách.",
            "more": "Số nhiều: **books** /bʊks/ (đuôi /s/)."
          },
          {
            "w": "read",
            "pos": "v",
            "ipa": "/riːd/",
            "vi": "đọc",
            "ex": "I like reading books.",
            "exVi": "Tôi thích đọc sách.",
            "more": "Dạng thêm -ing: **reading** /ˈriːdɪŋ/. Lưu ý âm đầu /r/."
          },
          {
            "w": "play",
            "pos": "v",
            "ipa": "/pleɪ/",
            "vi": "chơi",
            "ex": "I love playing football.",
            "exVi": "Tôi rất thích đá bóng.",
            "more": "Dạng thêm -ing: **playing** /ˈpleɪɪŋ/. Dùng cho thể thao và game."
          },
          {
            "w": "watch",
            "pos": "v",
            "ipa": "/wɒtʃ/",
            "vi": "xem (phim, bóng đá)",
            "ex": "We like watching football.",
            "exVi": "Chúng tôi thích xem bóng đá.",
            "more": "Dạng -ing: **watching** /ˈwɒtʃɪŋ/. Danh từ **watch** = đồng hồ đeo tay, số nhiều **watches** /ˈwɒtʃɪz/."
          },
          {
            "w": "cook",
            "pos": "v",
            "ipa": "/kʊk/",
            "vi": "nấu ăn",
            "ex": "I don't like cooking.",
            "exVi": "Tôi không thích nấu ăn.",
            "more": "Dạng thêm -ing: **cooking** /ˈkʊkɪŋ/."
          },
          {
            "w": "coffee",
            "pos": "n",
            "ipa": "/ˈkɒfi/",
            "vi": "cà phê",
            "ex": "I love coffee.",
            "exVi": "Tôi rất thích cà phê.",
            "more": "Danh từ không đếm được (không thêm -s khi nói chung)."
          },
          {
            "w": "travel",
            "pos": "v",
            "ipa": "/ˈtrævl/",
            "vi": "đi du lịch",
            "ex": "I love travelling.",
            "exVi": "Tôi rất thích đi du lịch.",
            "more": "Dạng -ing: **travelling** /ˈtrævlɪŋ/ (Anh-Anh gấp đôi chữ l; Anh-Mỹ: traveling)."
          },
          {
            "w": "code",
            "pos": "v, n",
            "ipa": "/kəʊd/",
            "vi": "lập trình (v) / mã nguồn (n)",
            "ex": "I like coding.",
            "exVi": "Tôi thích lập trình.",
            "more": "Khi thêm -ing, bỏ chữ **e** cuối: **coding** /ˈkəʊdɪŋ/."
          },
          {
            "w": "because",
            "pos": "conj",
            "ipa": "/bɪˈkɒz/",
            "vi": "bởi vì, vì",
            "ex": "I like coding because it is fun.",
            "exVi": "Tôi thích lập trình vì nó vui.",
            "more": "Hay đi cùng 3 tính từ: **fun** /fʌn/ (vui), **interesting** /ˈɪntrəstɪŋ/ (thú vị), **boring** /ˈbɔːrɪŋ/ (nhàm chán)."
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d6-phat-am",
        "title": "Luyện đọc /r/ – /l/, đuôi -s và câu ngắn",
        "note": "Đọc chậm và rõ từng từ. Nhớ uốn lưỡi cho /r/, chạm lợi trên cho /l/ và bật nhẹ đuôi -s ở cuối danh từ số nhiều.",
        "items": [
          {
            "text": "right light",
            "ipa": "raɪt laɪt",
            "vi": "đúng / bên phải — ánh sáng / nhẹ"
          },
          {
            "text": "read lead",
            "ipa": "riːd liːd",
            "vi": "đọc — dẫn dắt"
          },
          {
            "text": "road load",
            "ipa": "rəʊd ləʊd",
            "vi": "con đường — tải (dữ liệu)"
          },
          {
            "text": "books sports chips",
            "ipa": "bʊks spɔːts tʃɪps",
            "vi": "những quyển sách — các môn thể thao — khoai tây chiên (đuôi /s/)"
          },
          {
            "text": "games films movies",
            "ipa": "ɡeɪmz fɪlmz muːviz",
            "vi": "các trò chơi — những bộ phim (đuôi /z/)"
          },
          {
            "text": "classes watches boxes",
            "ipa": "klɑːsɪz wɒtʃɪz bɒksɪz",
            "vi": "các lớp học — những chiếc đồng hồ — những cái hộp (đuôi /ɪz/)"
          },
          {
            "text": "I like reading books.",
            "ipa": "aɪ laɪk riːdɪŋ bʊks",
            "vi": "Tôi thích đọc sách."
          },
          {
            "text": "I love playing football.",
            "ipa": "aɪ lʌv pleɪɪŋ fʊtbɔːl",
            "vi": "Tôi rất thích đá bóng."
          },
          {
            "text": "I don't like coffee.",
            "ipa": "aɪ dəʊnt laɪk kɒfi",
            "vi": "Tôi không thích cà phê."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d6-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: I like / I don't like và Do you…?",
    "goal": "Nói được sở thích kèm lý do bằng because, phủ định bằng don't like và hỏi – đáp tự nhiên với Do you like…?",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Trọng tâm bài này",
        "items": [
          "Nói thích / rất thích: **I like / love + N / V-ing** (V-ing = động từ thêm đuôi **-ing**, vd: **reading**, **coding**).",
          "Nói không thích: **I don't like + N / V-ing** (**don't** = **do not**).",
          "Hỏi Có/Không và trả lời ngắn đúng chuẩn: **Do you like…?** — **Yes, I do.** / **No, I don't.**",
          "Giải thích lý do bằng **because** cùng 3 tính từ: **fun** /fʌn/ (vui), **interesting** /ˈɪntrəstɪŋ/ (thú vị), **boring** /ˈbɔːrɪŋ/ (nhàm chán)."
        ]
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "S + like / love + N / V-ing",
            "vi": "Nói điều mình thích (dùng cho chủ ngữ **S** = **I, you, we, they**). Sau **like / love** là danh từ (**N**) hoặc động từ thêm **-ing** (**V-ing**).",
            "examples": [
              {
                "en": "I like music.",
                "vi": "Tôi thích âm nhạc."
              },
              {
                "en": "I like playing video games.",
                "vi": "Tôi thích chơi trò chơi điện tử."
              },
              {
                "en": "We love coding.",
                "vi": "Chúng tôi rất thích lập trình."
              }
            ]
          },
          {
            "formula": "S + don't like + N / V-ing (+ very much)",
            "vi": "Nói điều mình không thích (**don't** = **do not**). Thêm **very much** /ˈveri mʌtʃ/ (lắm) ở cuối câu để câu nói lịch sự, mềm mại hơn.",
            "examples": [
              {
                "en": "I don't like coffee.",
                "vi": "Tôi không thích cà phê."
              },
              {
                "en": "I don't like cooking very much.",
                "vi": "Tôi không thích nấu ăn lắm."
              },
              {
                "en": "They don't like watching football.",
                "vi": "Họ không thích xem bóng đá."
              }
            ]
          },
          {
            "formula": "Do + you / they + like + N / V-ing? — Yes, I / they do. / No, I / they don't.",
            "vi": "Hỏi Có/Không về sở thích. Trong câu trả lời ngắn, dùng **do / don't**, KHÔNG lặp lại **like**.",
            "examples": [
              {
                "en": "Do you like football? — Yes, I do.",
                "vi": "Bạn có thích bóng đá không? — Có, mình thích."
              },
              {
                "en": "Do you like reading books? — No, I don't.",
                "vi": "Bạn có thích đọc sách không? — Không, mình không thích."
              },
              {
                "en": "Do they like travelling? — Yes, they do.",
                "vi": "Họ có thích đi du lịch không? — Có, họ thích."
              }
            ]
          },
          {
            "formula": "What are your hobbies? / What do you like? — S + like + … + because + it is / they are + adj",
            "vi": "Hỏi sở thích chung và nối lý do bằng **because** (vì) + tính từ **fun** /fʌn/ (vui), **interesting** /ˈɪntrəstɪŋ/ (thú vị), **boring** /ˈbɔːrɪŋ/ (nhàm chán).",
            "examples": [
              {
                "en": "What are your hobbies? — My hobbies are reading and coding.",
                "vi": "Sở thích của bạn là gì? — Sở thích của mình là đọc sách và lập trình."
              },
              {
                "en": "I like coding because it is interesting.",
                "vi": "Mình thích lập trình vì nó thú vị."
              },
              {
                "en": "I don't like cooking because it is boring.",
                "vi": "Mình không thích nấu ăn vì nó nhàm chán."
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "I / You / We / They + like / don't like + N / V-ing  |  Do you like…? → Yes, I do. / No, I don't.",
        "vi": "Đây là thì **Hiện tại đơn** (dùng để nói sở thích, sự thật thường ngày) với chủ ngữ **I, you, we, they**. Khi chuyển động từ sang **V-ing**: bỏ chữ **e** câm cuối từ (**code → coding**); tiếng Anh-Anh gấp đôi chữ **l** (**travel → travelling**). Với **he / she / it**, động từ chia khác nên ta sẽ học riêng ở bài sau."
      },
      {
        "t": "note",
        "title": "Lỗi ngữ pháp người Việt hay sai nhất",
        "items": [
          "Quên thêm **-ing** vào động từ sau **like**: ~~I like play football.~~ → **I like playing football.** (hoặc **I like to play football.**)",
          "Ghép thừa **am** với **like**: ~~I am like music.~~ → **I like music.** (**like** đã là động từ thường rồi, không dùng chung với **am / is / are**).",
          "Trả lời ngắn sai: ~~Do you like coffee? — Yes, I like.~~ → **Yes, I do.** / **No, I don't.**",
          "Bỏ quên chữ **much** ở cuối câu: ~~I don't like it very.~~ → **I don't like it very much.**"
        ]
      },
      {
        "t": "dialogue",
        "title": "Giờ nghỉ ở công ty phần mềm: Hai thực tập sinh hỏi nhau về sở thích",
        "lines": [
          {
            "who": "Minh",
            "role": "a",
            "text": "Hi, Linh! What are your hobbies?",
            "vi": "Chào Linh! Sở thích của bạn là gì?"
          },
          {
            "who": "Linh",
            "role": "b",
            "text": "Hi, Minh! I like reading books and watching films. And you?",
            "vi": "Chào Minh! Mình thích đọc sách và xem phim. Còn bạn thì sao?"
          },
          {
            "who": "Minh",
            "role": "a",
            "text": "I love coding and playing football. I like coding because it is interesting.",
            "vi": "Mình rất thích lập trình và đá bóng. Mình thích lập trình vì nó thú vị."
          },
          {
            "who": "Linh",
            "role": "b",
            "text": "Nice! Do you like playing video games?",
            "vi": "Hay quá! Bạn có thích chơi trò chơi điện tử không?"
          },
          {
            "who": "Minh",
            "role": "a",
            "text": "Yes, I do. I love video games because they are fun. Do you like sports?",
            "vi": "Có chứ. Mình rất thích game vì chúng vui. Bạn có thích thể thao không?"
          },
          {
            "who": "Linh",
            "role": "b",
            "text": "No, I don't. I don't like sports very much. I love travelling and music.",
            "vi": "Không, mình không thích thể thao lắm. Mình rất thích đi du lịch và âm nhạc."
          },
          {
            "who": "Minh",
            "role": "a",
            "text": "Do you like cooking?",
            "vi": "Bạn có thích nấu ăn không?"
          },
          {
            "who": "Linh",
            "role": "b",
            "text": "No, I don't. I don't like cooking because it is boring.",
            "vi": "Không. Mình không thích nấu ăn vì nó nhàm chán."
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d6-nghe",
        "title": "Nghe hiểu: Ba người giới thiệu sở thích",
        "note": "Bấm nghe đoạn giới thiệu của Nam, Emma và Tom (có cả giọng Anh và giọng Mỹ). Chú ý mỗi người thích gì, không thích gì và lý do vì sao.",
        "lines": [
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "Hello! I'm Nam. I'm an IT student in Hanoi.",
            "vi": "Xin chào! Mình là Nam. Mình là sinh viên CNTT ở Hà Nội."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "My hobbies are coding and playing football. I love coding because it is interesting.",
            "vi": "Sở thích của mình là lập trình và đá bóng. Mình rất thích lập trình vì nó thú vị."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "I don't like cooking because it is boring.",
            "vi": "Mình không thích nấu ăn vì nó nhàm chán."
          },
          {
            "who": "Emma",
            "voice": "uk-nu",
            "text": "Hi! My name is Emma. I'm from London.",
            "vi": "Chào bạn! Tên mình là Emma. Mình đến từ Luân Đôn."
          },
          {
            "who": "Emma",
            "voice": "uk-nu",
            "text": "I like reading books and travelling. I love coffee, too.",
            "vi": "Mình thích đọc sách và đi du lịch. Mình cũng rất thích cà phê nữa."
          },
          {
            "who": "Emma",
            "voice": "uk-nu",
            "text": "I don't like playing video games very much.",
            "vi": "Mình không thích chơi trò chơi điện tử lắm."
          },
          {
            "who": "Tom",
            "voice": "us-nam",
            "text": "Hi! I'm Tom. I'm a software developer.",
            "vi": "Chào bạn! Mình là Tom. Mình là lập trình viên phần mềm."
          },
          {
            "who": "Tom",
            "voice": "us-nam",
            "text": "I like music and watching movies. I love playing video games because they are fun.",
            "vi": "Mình thích âm nhạc và xem phim. Mình rất thích chơi trò chơi điện tử vì chúng vui."
          },
          {
            "who": "Tom",
            "voice": "us-nam",
            "text": "I don't like coffee and I don't like football.",
            "vi": "Mình không thích cà phê và mình không thích bóng đá."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d6-nghe-hieu",
        "title": "Kiểm tra nghe hiểu: Ai thích gì, không thích gì?",
        "items": [
          {
            "q": "Sở thích của Nam là gì?",
            "options": [
              "Đọc sách và nấu ăn",
              "Lập trình và đá bóng",
              "Xem phim và đi du lịch",
              "Chơi game và cà phê"
            ],
            "correct": 1,
            "why": "Nam nói: \"My hobbies are coding and playing football.\" (Sở thích của mình là lập trình và đá bóng)."
          },
          {
            "q": "Tại sao Nam không thích nấu ăn?",
            "options": [
              "Vì nó nhàm chán",
              "Vì nó vui",
              "Vì Nam thích cà phê",
              "Vì Nam sống ở Hà Nội"
            ],
            "correct": 0,
            "why": "Nam nói: \"I don't like cooking because it is boring.\" (boring = nhàm chán)."
          },
          {
            "q": "Ai thích đọc sách, đi du lịch và cà phê?",
            "options": [
              "Nam",
              "Tom",
              "Emma",
              "Cả Nam và Tom"
            ],
            "correct": 2,
            "why": "Emma nói: \"I like reading books and travelling. I love coffee, too.\""
          },
          {
            "q": "Tại sao Tom rất thích chơi trò chơi điện tử?",
            "options": [
              "Vì chúng nhàm chán",
              "Vì chúng vui",
              "Vì Tom không thích xem phim",
              "Vì Tom là sinh viên"
            ],
            "correct": 1,
            "why": "Tom nói: \"I love playing video games because they are fun.\" (fun = vui)."
          },
          {
            "q": "Ai KHÔNG thích cà phê và KHÔNG thích bóng đá?",
            "options": [
              "Nam",
              "Emma",
              "Tom",
              "Không ai cả"
            ],
            "correct": 2,
            "why": "Tom nói ở câu cuối: \"I don't like coffee and I don't like football.\""
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d6-ghep",
        "title": "Ghép từ thành câu đúng",
        "items": [
          {
            "vi": "Tôi thích đọc sách.",
            "chips": [
              "I",
              "like",
              "reading",
              "books.",
              "am",
              "read"
            ],
            "answer": [
              "I",
              "like",
              "reading",
              "books."
            ]
          },
          {
            "vi": "Tôi rất thích lập trình vì nó thú vị.",
            "chips": [
              "I",
              "love",
              "coding",
              "because",
              "it",
              "is",
              "interesting.",
              "boring."
            ],
            "answer": [
              "I",
              "love",
              "coding",
              "because",
              "it",
              "is",
              "interesting."
            ]
          },
          {
            "vi": "Tôi không thích cà phê lắm.",
            "chips": [
              "I",
              "don't",
              "like",
              "coffee",
              "very much.",
              "not",
              "am"
            ],
            "answer": [
              "I",
              "don't",
              "like",
              "coffee",
              "very much."
            ]
          },
          {
            "vi": "Bạn có thích đá bóng không?",
            "chips": [
              "Do",
              "you",
              "like",
              "playing",
              "football?",
              "Are",
              "play"
            ],
            "answer": [
              "Do",
              "you",
              "like",
              "playing",
              "football?"
            ]
          },
          {
            "vi": "Sở thích của bạn là gì?",
            "chips": [
              "What",
              "are",
              "your",
              "hobbies?",
              "is",
              "do"
            ],
            "answer": [
              "What",
              "are",
              "your",
              "hobbies?"
            ]
          },
          {
            "vi": "Chúng tôi không thích nấu ăn vì nó nhàm chán.",
            "chips": [
              "We",
              "don't",
              "like",
              "cooking",
              "because",
              "it",
              "is",
              "boring.",
              "cook"
            ],
            "answer": [
              "We",
              "don't",
              "like",
              "cooking",
              "because",
              "it",
              "is",
              "boring."
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d6-dich",
        "title": "Dịch Việt → Anh (5 câu)",
        "kind": "translate",
        "grammar": "I like / love / don't like + N / V-ing; Do you like…?",
        "items": [
          {
            "q": "Tôi thích âm nhạc.",
            "answers": [
              "I like music."
            ],
            "hint": "S + like + N (không dùng am)"
          },
          {
            "q": "Tôi không thích xem phim.",
            "answers": [
              "I don't like watching films.",
              "I do not like watching films.",
              "I don't like watching movies.",
              "I do not like watching movies.",
              "I don't like to watch films.",
              "I do not like to watch films.",
              "I don't like to watch movies.",
              "I do not like to watch movies."
            ],
            "hint": "I don't like + V-ing (films hoặc movies đều đúng)"
          },
          {
            "q": "Bạn có thích đi du lịch không?",
            "answers": [
              "Do you like travelling?",
              "Do you like traveling?",
              "Do you like to travel?"
            ],
            "hint": "Do you like + V-ing?"
          },
          {
            "q": "Tôi rất thích chơi game vì chúng vui.",
            "answers": [
              "I love playing games because they are fun.",
              "I love playing video games because they are fun.",
              "I love playing games because they're fun.",
              "I love playing video games because they're fun.",
              "I love to play games because they are fun.",
              "I love to play video games because they are fun.",
              "I love to play games because they're fun.",
              "I love to play video games because they're fun."
            ],
            "hint": "I love playing (video) games + because they are fun."
          },
          {
            "q": "Sở thích của tôi là đọc sách và lập trình.",
            "answers": [
              "My hobbies are reading and coding.",
              "My hobbies are reading books and coding."
            ],
            "hint": "My hobbies are + V-ing + and + V-ing"
          }
        ]
      }
    ]
  },
  {
    "id": "a0d6-noi",
    "kind": "speaking",
    "title": "Nói: Chia sẻ 3 sở thích, lý do và 1 thứ không thích",
    "goal": "Tự nói được 4–5 câu giới thiệu sở thích và lý do khi trò chuyện với bạn học FPT hoặc nhà tuyển dụng IT.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài nói hôm nay",
        "items": [
          "Nói được **3 sở thích** của bản thân kèm lý do ngắn dùng **because**.",
          "Nói được **1 thứ mình không thích** bằng **I don't like…**.",
          "Phản xạ trả lời ngay câu hỏi **Do you like…?** bằng **Yes, I do.** / **No, I don't.** rồi thêm 1 câu giải thích."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "My hobbies are coding, reading books, and playing football.",
            "vi": "Sở thích của mình là lập trình, đọc sách và đá bóng."
          },
          {
            "en": "I love coding because it is interesting.",
            "vi": "Mình rất thích lập trình vì nó thú vị."
          },
          {
            "en": "I like playing football because it is fun.",
            "vi": "Mình thích đá bóng vì nó vui."
          },
          {
            "en": "I like music and coffee, too.",
            "vi": "Mình cũng thích âm nhạc và cà phê nữa."
          },
          {
            "en": "I don't like cooking very much because it is boring.",
            "vi": "Mình không thích nấu ăn lắm vì nó nhàm chán."
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói khi phỏng vấn thực tập IT",
        "items": [
          "**Công thức 3 + 1**: Kể 3 thứ bạn thích (ghép lý do ngắn ==because it is fun / interesting==) + 1 thứ không thích (==I don't like…==). Câu ngắn nhưng rõ ý luôn dễ nghe hơn câu dài ngập ngừng.",
          "**Đừng trả lời cộc lốc**: Khi được hỏi **Do you like coding?**, đừng chỉ nói **Yes, I do.** rồi im lặng — hãy nối thêm 1 câu: **Yes, I do. I love coding because it is interesting.**",
          "**Ngắt nhịp để khỏi líu lưỡi**: Nghỉ nửa giây trước chữ **because**: **I love coding** (nghỉ) **because it is fun.**",
          "**Kiểm tra nhanh 2 âm trọng tâm**: cong lưỡi ở **reading**, chạm lưỡi ở **like / love / playing**, và bật nhẹ đuôi **-s** ở **books, games, films**."
        ]
      },
      {
        "t": "speak",
        "id": "a0d6-tap-noi",
        "part": "1",
        "questions": [
          "What are your hobbies?",
          "Do you like coding?",
          "Do you like playing football or video games?",
          "Do you like watching films?",
          "Do you like cooking?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d6-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 6",
    "goal": "Củng cố I like / I don't like, Do you…?, đuôi -s số nhiều và ôn lại to be, a/an, his/her, have/has.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Trước khi làm bài tập (25 câu)",
        "items": [
          "Ôn nhanh quy tắc hôm nay: **like / love / don't like + N / V-ing**; câu hỏi **Do you like…?**",
          "Nghe kỹ đuôi **-s / -es** trong bài nghe chép (**/s/**, **/z/**, **/ɪz/**).",
          "Bài tập có xen kẽ câu **ôn các ngày trước** (động từ **to be**, **a / an**, **his / her**, **have / has**)."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d6-bt-dien",
        "title": "Điền vào chỗ trống (8 câu)",
        "kind": "fill",
        "grammar": "like + V-ing, don't, Do you, a/an, have/has, his/her",
        "items": [
          {
            "q": "I like ___ (play) football.",
            "answers": [
              "playing",
              "to play"
            ],
            "hint": "Sau like là V-ing (hoặc to V)"
          },
          {
            "q": "I ___ like coffee very much. (không thích)",
            "answers": [
              "don't",
              "do not"
            ],
            "hint": "Phủ định với chủ ngữ I"
          },
          {
            "q": "___ you like reading books? — Yes, I do.",
            "answers": [
              "Do"
            ],
            "hint": "Từ mở đầu câu hỏi Có/Không với chủ ngữ you"
          },
          {
            "q": "We love ___ (code) because it is interesting.",
            "answers": [
              "coding",
              "to code"
            ],
            "hint": "Bỏ chữ e cuối từ code rồi thêm -ing (hoặc dùng to code)"
          },
          {
            "q": "Do you like cooking? — No, I ___.",
            "answers": [
              "don't",
              "do not"
            ],
            "hint": "Trả lời ngắn phủ định cho câu hỏi Do you…?"
          },
          {
            "q": "My brother is ___ IT student.",
            "answers": [
              "an"
            ],
            "hint": "Ôn a / an: IT bắt đầu bằng nguyên âm /aɪ/"
          },
          {
            "q": "She ___ two sisters and one brother.",
            "answers": [
              "has"
            ],
            "hint": "Ôn have / has: chủ ngữ she dùng has"
          },
          {
            "q": "This is my friend Minh. ___ hometown is Da Nang.",
            "answers": [
              "His"
            ],
            "hint": "Ôn tính từ sở hữu: của anh ấy = His"
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d6-bt-trac-nghiem",
        "title": "Trắc nghiệm nhanh (6 câu)",
        "items": [
          {
            "q": "Từ nào có đuôi -s đọc là /s/?",
            "options": [
              "games",
              "films",
              "books",
              "watches"
            ],
            "correct": 2,
            "why": "books /bʊks/ kết thúc bằng âm vô thanh /k/ nên đuôi -s đọc là /s/. Còn games /ɡeɪmz/, films /fɪlmz/ đọc /z/; watches /ˈwɒtʃɪz/ đọc /ɪz/."
          },
          {
            "q": "Cặp từ nào có nghĩa lần lượt là \"đọc\" và \"dẫn dắt\"?",
            "options": [
              "right – light",
              "read – lead",
              "road – load",
              "rice – lice"
            ],
            "correct": 1,
            "why": "read /riːd/ = đọc (âm /r/ cong lưỡi không chạm), lead /liːd/ = dẫn dắt (âm /l/ đầu lưỡi chạm lợi trên)."
          },
          {
            "q": "Câu nào viết ĐÚNG ngữ pháp?",
            "options": [
              "I am like music.",
              "I like play football.",
              "I don't like cooking very much.",
              "Do you like coffee? — Yes, I like."
            ],
            "correct": 2,
            "why": "\"I don't like cooking very much.\" đúng hoàn toàn. Các câu khác sai: ~~I am like~~ (thừa am), ~~like play~~ (thiếu -ing), ~~Yes, I like~~ (phải là Yes, I do)."
          },
          {
            "q": "Đuôi -es trong từ \"classes\" đọc là gì?",
            "options": [
              "/s/",
              "/z/",
              "/ɪz/",
              "Không đọc"
            ],
            "correct": 2,
            "why": "class kết thúc bằng âm gió /s/ nên số nhiều classes /ˈklɑːsɪz/ đọc đuôi là /ɪz/."
          },
          {
            "q": "Chọn câu ĐÚNG (ôn động từ to be):",
            "options": [
              "They is from Vietnam.",
              "My parents are from Hue.",
              "She aren't a student.",
              "I are twenty years old."
            ],
            "correct": 1,
            "why": "My parents (bố mẹ tôi) là số nhiều nên dùng are. Các câu kia sai: They are, She isn't, I am."
          },
          {
            "q": "Chọn đáp án đúng: \"This is Linh. ___ father ___ a developer.\"",
            "options": [
              "Her — is",
              "His — is",
              "Her — has",
              "She — is"
            ],
            "correct": 0,
            "why": "Linh là nữ nên dùng tính từ sở hữu Her (bố của cô ấy). Giới thiệu nghề nghiệp dùng động từ to be is: Her father is a developer."
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d6-bt-chinh-ta",
        "title": "Nghe và chép lại (5 mục — chú ý đuôi -s)",
        "items": [
          {
            "label": "Từ 1 (chú ý đuôi -s đọc /s/)",
            "spell": "books",
            "answer": "books"
          },
          {
            "label": "Từ 2 (chú ý đuôi -s đọc /z/)",
            "spell": "video games",
            "answer": "video games"
          },
          {
            "label": "Từ 3 (chú ý đuôi -es đọc /ɪz/)",
            "spell": "watches",
            "answer": "watches"
          },
          {
            "label": "Câu 4 (chú ý V-ing và đuôi -s)",
            "spell": "I like watching films.",
            "answer": "I like watching films.",
            "alt": [
              "I like watching films"
            ]
          },
          {
            "label": "Câu 5 (ôn gia đình và danh từ số nhiều)",
            "spell": "I have two brothers.",
            "answer": "I have two brothers.",
            "alt": [
              "I have two brothers",
              "I have 2 brothers.",
              "I have 2 brothers"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d6-bt-dich",
        "title": "Dịch Việt → Anh (6 câu — có ôn bài cũ)",
        "kind": "translate",
        "items": [
          {
            "q": "Tôi thích đá bóng vì nó vui.",
            "answers": [
              "I like playing football because it is fun.",
              "I like playing football because it's fun.",
              "I like football because it is fun.",
              "I like football because it's fun.",
              "I like to play football because it is fun.",
              "I like to play football because it's fun."
            ],
            "hint": "I like (playing) football + because it is fun."
          },
          {
            "q": "Bạn có thích lập trình không?",
            "answers": [
              "Do you like coding?",
              "Do you like to code?"
            ],
            "hint": "Do you like + V-ing?"
          },
          {
            "q": "Tôi không thích cà phê.",
            "answers": [
              "I don't like coffee.",
              "I do not like coffee."
            ],
            "hint": "I don't like + N"
          },
          {
            "q": "Tôi 20 tuổi và tôi là một sinh viên CNTT.",
            "answers": [
              "I'm twenty years old and I'm an IT student.",
              "I am twenty years old and I am an IT student.",
              "I'm twenty years old and I am an IT student.",
              "I am twenty years old and I'm an IT student.",
              "I'm 20 years old and I'm an IT student.",
              "I am 20 years old and I am an IT student.",
              "I'm 20 years old and I am an IT student.",
              "I am 20 years old and I'm an IT student.",
              "I'm twenty and I'm an IT student.",
              "I am twenty and I am an IT student.",
              "I'm twenty and I am an IT student.",
              "I am twenty and I'm an IT student.",
              "I'm 20 and I'm an IT student.",
              "I am 20 and I am an IT student.",
              "I'm 20 and I am an IT student.",
              "I am 20 and I'm an IT student."
            ],
            "hint": "Ôn nói tuổi (dùng to be, không dùng have) + an IT student"
          },
          {
            "q": "Gia đình tôi có bốn người.",
            "answers": [
              "We are a family of four.",
              "We're a family of four.",
              "We are a family of 4.",
              "We're a family of 4.",
              "There are four people in my family.",
              "There are 4 people in my family."
            ],
            "hint": "Ôn Ngày 5: There are four people in my family. / We are a family of four."
          },
          {
            "q": "Đây là anh trai tôi. Tên anh ấy là Hùng.",
            "answers": [
              "This is my brother. His name is Hung.",
              "This is my brother. His name's Hung.",
              "This is my brother. His name is Hùng.",
              "This is my brother. His name's Hùng."
            ],
            "hint": "Ôn This is… và tính từ sở hữu His"
          }
        ]
      }
    ]
  }
];
