/**
 * Tiếng Anh Nền tảng A0 — Ngày 3. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_3: Lesson[] = [
  {
    "id": "a0d3-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: hai âm TH /θ/ và /ð/",
    "goal": "Phát âm đúng hai âm TH /θ/ và /ð/, không nhầm sang t/s/d và thuộc 16 từ vựng về quê quán, thành phố.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài 1",
        "items": [
          "Đặt đúng vị trí lưỡi cho hai chữ cái **th** trong tiếng Anh: ==/θ/== (không rung cổ họng) và ==/ð/== (rung cổ họng).",
          "Phân biệt được các cặp từ dễ nhầm như **think – sink**, **three – tree**, **they – day**.",
          "Học 16 từ vựng cốt lõi để nói quê quán, đất nước và miêu tả thành phố."
        ]
      },
      {
        "t": "h",
        "text": "1. Hai âm TH trong tiếng Anh: /θ/ và /ð/"
      },
      {
        "t": "p",
        "text": "Trong tiếng Việt không có hai âm này, nên đây là âm dễ làm người mới ngại nhất. Tin vui là cách đặt miệng của cả hai âm **giống hệt nhau**: đưa ==đầu lưỡi thò nhẹ ra giữa hai hàm răng trên và dưới== (không cắn chặt), rồi **thổi hơi** qua khe hở giữa lưỡi và răng trên."
      },
      {
        "t": "p",
        "text": "Đặt hai ngón tay lên cổ họng để phân biệt hai âm: ==/θ/== là **âm vô thanh** (chỉ thổi gió ra, cổ họng **không rung**); ==/ð/== là **âm hữu thanh** (vừa thổi hơi vừa phát tiếng, cổ họng **rung rõ**)."
      },
      {
        "t": "table",
        "head": [
          "Âm",
          "Cổ họng",
          "Từ ví dụ (IPA Anh-Anh)"
        ],
        "rows": [
          [
            "**/θ/** (vô thanh)",
            "Không rung, chỉ nghe tiếng gió nhẹ",
            "**think** /θɪŋk/, **three** /θriː/, **thank** /θæŋk/, **Thursday** /ˈθɜːzdeɪ/, **birthday** /ˈbɜːθdeɪ/, **north** /nɔːθ/, **south** /saʊθ/, **mouth** /maʊθ/"
          ],
          [
            "**/ð/** (hữu thanh)",
            "Rung rõ khi đặt tay lên cổ",
            "**this** /ðɪs/, **that** /ðæt/, **the** /ðə/, **they** /ðeɪ/, **mother** /ˈmʌðə/, **brother** /ˈbrʌðə/"
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi người Việt rất hay nhầm với âm TH",
        "items": [
          "Đọc /θ/ thành chữ \"th\" tiếng Việt (/tʰ/) hoặc thành /s/, /f/: nói ~~\"thinh\" / \"sinh\"~~ thay vì **think** /θɪŋk/, nói ~~\"tờ-ri\"~~ thay vì **three** /θriː/ (bị hiểu nhầm thành **tree** = cái cây!).",
          "Đọc /ð/ thành \"d\" hoặc \"z\": nói ~~\"dít\" / \"zít\"~~ thay vì **this** /ðɪs/, nói ~~\"đây\"~~ thay vì **they** /ðeɪ/ (bị hiểu nhầm thành **day** = ngày!).",
          "Cách sửa: soi gương (hoặc camera điện thoại) khi tập; thấy ==chóp lưỡi ló nhẹ giữa hai hàm răng== là đúng. Đừng rụt lưỡi vào trong."
        ]
      },
      {
        "t": "h",
        "text": "2. Cặp đối chiếu dễ nhầm (cặp tối thiểu)"
      },
      {
        "t": "p",
        "text": "**Cặp tối thiểu** là hai từ chỉ khác nhau đúng một âm, nên đọc sai âm TH sẽ biến thành từ khác nghĩa ngay lập tức. Hãy đọc to từng cặp dưới đây:"
      },
      {
        "t": "table",
        "head": [
          "Âm TH (lưỡi giữa răng)",
          "Âm dễ nhầm (lưỡi trong miệng)",
          "Khác biệt nghĩa"
        ],
        "rows": [
          [
            "**think** /θɪŋk/",
            "**sink** /sɪŋk/",
            "nghĩ ≠ bồn rửa / chìm"
          ],
          [
            "**three** /θriː/",
            "**tree** /triː/",
            "số 3 ≠ cái cây"
          ],
          [
            "**thank** /θæŋk/",
            "**tank** /tæŋk/",
            "cảm ơn ≠ xe tăng / bể chứa"
          ],
          [
            "**they** /ðeɪ/",
            "**day** /deɪ/",
            "họ ≠ ngày"
          ],
          [
            "**then** /ðen/",
            "**den** /den/",
            "sau đó ≠ hang thú"
          ]
        ]
      },
      {
        "t": "h",
        "text": "3. 16 từ vựng về quê quán & thành phố"
      },
      {
        "t": "p",
        "text": "Trong cột từ loại bên dưới: **n** = danh từ (từ chỉ người, vật, nơi chốn), **v** = động từ (từ chỉ hành động), **adj** = tính từ (từ chỉ đặc điểm), **prep** = giới từ, **adv** = trạng từ, **pron** = đại từ."
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "country",
            "pos": "n",
            "ipa": "/ˈkʌntri/",
            "vi": "đất nước, quốc gia",
            "ex": "Vietnam is my country.",
            "exVi": "Việt Nam là đất nước của mình."
          },
          {
            "w": "city",
            "pos": "n",
            "ipa": "/ˈsɪti/",
            "vi": "thành phố",
            "ex": "Hanoi is a big city.",
            "exVi": "Hà Nội là một thành phố lớn."
          },
          {
            "w": "hometown",
            "pos": "n",
            "ipa": "/ˈhəʊmtaʊn/",
            "vi": "quê hương",
            "ex": "My hometown is Hue.",
            "exVi": "Quê mình là Huế.",
            "more": "Ghép từ home (nhà) + town (thị trấn). Rất hay gặp khi giới thiệu ở lớp FPT hoặc đi thực tập."
          },
          {
            "w": "Vietnam",
            "pos": "n",
            "ipa": "/ˌvjetˈnæm/",
            "vi": "Việt Nam",
            "ex": "I'm from Vietnam.",
            "exVi": "Mình đến từ Việt Nam.",
            "more": "Nhấn trọng âm vào âm tiết thứ hai: việt-NAM."
          },
          {
            "w": "Vietnamese",
            "pos": "n, adj",
            "ipa": "/ˌvjetnəˈmiːz/",
            "vi": "người Việt Nam; thuộc Việt Nam",
            "ex": "I'm Vietnamese.",
            "exVi": "Mình là người Việt Nam.",
            "more": "Nhớ âm cuối /z/ rung nhẹ; đừng bỏ mất âm cuối (như đã học ở Ngày 2)."
          },
          {
            "w": "from",
            "pos": "prep",
            "ipa": "/frɒm/",
            "vi": "từ, đến từ",
            "ex": "She's from Da Nang.",
            "exVi": "Cô ấy đến từ Đà Nẵng.",
            "more": "Khi nói nhanh trong câu, âm /ɒ/ thường nhẹ đi thành /frəm/."
          },
          {
            "w": "live",
            "pos": "v",
            "ipa": "/lɪv/",
            "vi": "sống, sinh sống",
            "ex": "I live in Hanoi.",
            "exVi": "Mình sống ở Hà Nội.",
            "more": "Cẩn thận: âm /ɪ/ ngắn, đọc gọn là /lɪv/; khác với leave /liːv/ (rời đi)."
          },
          {
            "w": "capital",
            "pos": "n",
            "ipa": "/ˈkæpɪtəl/",
            "vi": "thủ đô",
            "ex": "Hanoi is the capital of Vietnam.",
            "exVi": "Hà Nội là thủ đô của Việt Nam.",
            "more": "Học thuộc cụm cố định: **the capital of + [tên nước]** = thủ đô của... (tương tự **in the north/south of + [tên nước]** = ở miền Bắc/Nam của...)."
          },
          {
            "w": "big",
            "pos": "adj",
            "ipa": "/bɪɡ/",
            "vi": "lớn, to",
            "ex": "Ho Chi Minh City is big.",
            "exVi": "Thành phố Hồ Chí Minh lớn."
          },
          {
            "w": "small",
            "pos": "adj",
            "ipa": "/smɔːl/",
            "vi": "nhỏ",
            "ex": "My hometown is small.",
            "exVi": "Quê mình nhỏ."
          },
          {
            "w": "north",
            "pos": "n",
            "ipa": "/nɔːθ/",
            "vi": "miền Bắc, hướng Bắc",
            "ex": "Hanoi is in the north.",
            "exVi": "Hà Nội ở miền Bắc.",
            "more": "Có âm cuối /θ/ không rung: đưa đầu lưỡi ra giữa răng ở cuối từ."
          },
          {
            "w": "south",
            "pos": "n",
            "ipa": "/saʊθ/",
            "vi": "miền Nam, hướng Nam",
            "ex": "Can Tho is in the south.",
            "exVi": "Cần Thơ ở miền Nam.",
            "more": "Đừng đọc là ~~sao~~; nhớ thổi gió /θ/ ở cuối."
          },
          {
            "w": "beautiful",
            "pos": "adj",
            "ipa": "/ˈbjuːtɪfəl/",
            "vi": "đẹp",
            "ex": "Da Nang is beautiful.",
            "exVi": "Đà Nẵng đẹp."
          },
          {
            "w": "where",
            "pos": "adv",
            "ipa": "/weə/",
            "vi": "ở đâu",
            "ex": "Where are you from?",
            "exVi": "Bạn đến từ đâu?"
          },
          {
            "w": "this",
            "pos": "pron",
            "ipa": "/ðɪs/",
            "vi": "đây, cái này (ở gần)",
            "ex": "This is my hometown.",
            "exVi": "Đây là quê hương của mình.",
            "more": "Bắt đầu bằng /ð/ rung cổ họng và kết thúc bằng âm /s/."
          },
          {
            "w": "that",
            "pos": "pron",
            "ipa": "/ðæt/",
            "vi": "kia, cái kia (ở xa)",
            "ex": "That is my city.",
            "exVi": "Kia là thành phố của mình.",
            "more": "Bắt đầu bằng /ð/ rung cổ họng và nhớ bật âm cuối /t/."
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d3-phat-am",
        "title": "Luyện phát âm: cặp tối thiểu & câu có âm TH",
        "note": "Bật mic và đọc chậm, rõ ràng. Với mỗi từ có chữ th, hãy nhớ đặt đầu lưỡi giữa hai hàm răng trước khi thổi hơi.",
        "items": [
          {
            "text": "think, sink",
            "ipa": "θɪŋk sɪŋk",
            "vi": "nghĩ, bồn rửa"
          },
          {
            "text": "three, tree",
            "ipa": "θriː triː",
            "vi": "số ba, cái cây"
          },
          {
            "text": "thank, tank",
            "ipa": "θæŋk tæŋk",
            "vi": "cảm ơn, xe tăng"
          },
          {
            "text": "they, day",
            "ipa": "ðeɪ deɪ",
            "vi": "họ, ngày"
          },
          {
            "text": "then, den",
            "ipa": "ðen den",
            "vi": "sau đó, hang thú"
          },
          {
            "text": "north, south, mouth",
            "ipa": "nɔːθ saʊθ maʊθ",
            "vi": "miền Bắc, miền Nam, cái miệng"
          },
          {
            "text": "I'm from the north of Vietnam.",
            "ipa": "aɪm frɒm ðə nɔːθ əv vjetnæm",
            "vi": "Mình đến từ miền Bắc Việt Nam."
          },
          {
            "text": "This is the south of Vietnam.",
            "ipa": "ðɪs ɪz ðə saʊθ əv vjetnæm",
            "vi": "Đây là miền Nam Việt Nam."
          },
          {
            "text": "Thank you. They are from the south.",
            "ipa": "θæŋk juː ðeɪ ɑː frɒm ðə saʊθ",
            "vi": "Cảm ơn bạn. Họ đến từ miền Nam."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d3-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: Động từ to be và hỏi quê quán",
    "goal": "Chia đúng động từ to be (khẳng định, phủ định, câu hỏi), hỏi và trả lời về quê quán và nơi đang sống.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài 2",
        "items": [
          "Chia đúng **động từ to be** (**am / is / are**) cho đủ 7 chủ ngữ, gồm dạng đầy đủ, **viết tắt**, **phủ định** và **câu hỏi**.",
          "Hỏi và trả lời trôi chảy hai câu siêu phổ biến khi gặp đồng nghiệp mới: **Where are you from?** và **Where do you live?**",
          "Tránh 3 lỗi kinh điển của người Việt: ~~I am live~~, ~~I'm come from~~, và ~~Yes, I'm.~~"
        ]
      },
      {
        "t": "h",
        "text": "1. Động từ to be là gì? Bảng chia đầy đủ"
      },
      {
        "t": "p",
        "text": "**Động từ to be** là từ nối mang nghĩa \"là / thì / ở\". Nó đứng sau **chủ ngữ** (ký hiệu **S** — người hoặc vật làm chủ câu) để nối với **danh từ** (**N**, vd: a city, Vietnam) hoặc **tính từ** (**adj**, vd: big, small, beautiful). Trong tiếng Anh, ta thường **viết tắt** (gộp hai từ) khi nói cho tự nhiên; **phủ định** là thêm **not** để nói \"không phải\"."
      },
      {
        "t": "table",
        "head": [
          "Chủ ngữ (S)",
          "Khẳng định (viết tắt)",
          "Phủ định (viết tắt)",
          "Câu hỏi (đảo to be lên đầu)"
        ],
        "rows": [
          [
            "**I** (tôi / mình)",
            "I am (**I'm**)",
            "I am not (**I'm not**)",
            "Am I ...?"
          ],
          [
            "**you** (bạn / các bạn)",
            "you are (**you're**)",
            "you are not (**you aren't**)",
            "Are you ...?"
          ],
          [
            "**we** (chúng tôi)",
            "we are (**we're**)",
            "we are not (**we aren't**)",
            "Are we ...?"
          ],
          [
            "**they** (họ / chúng)",
            "they are (**they're**)",
            "they are not (**they aren't**)",
            "Are they ...?"
          ],
          [
            "**he** (anh ấy)",
            "he is (**he's**)",
            "he is not (**he isn't**)",
            "Is he ...?"
          ],
          [
            "**she** (cô ấy)",
            "she is (**she's**)",
            "she is not (**she isn't**)",
            "Is she ...?"
          ],
          [
            "**it** (nó — vật, thành phố)",
            "it is (**it's**)",
            "it is not (**it isn't**)",
            "Is it ...?"
          ]
        ]
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "S + am / is / are + (a + adj +) N / adj",
            "vi": "Câu khẳng định: giới thiệu tên, tuổi, quốc tịch hoặc miêu tả đặc điểm (dùng **and** = và để nối 2 tính từ; **a** = một đứng trước danh từ số ít như **a city**, tính từ đứng trước danh từ như **a beautiful city**)",
            "examples": [
              {
                "en": "I'm Minh. I'm Vietnamese.",
                "vi": "Mình là Minh. Mình là người Việt Nam."
              },
              {
                "en": "He's twenty.",
                "vi": "Anh ấy hai mươi tuổi."
              },
              {
                "en": "Hanoi is big and beautiful.",
                "vi": "Hà Nội lớn và đẹp."
              }
            ]
          },
          {
            "formula": "S + am not / isn't / aren't + N / adj",
            "vi": "Câu phủ định: nói \"không phải / không ...\"",
            "examples": [
              {
                "en": "I'm not from Hanoi.",
                "vi": "Mình không đến từ Hà Nội."
              },
              {
                "en": "She isn't nineteen.",
                "vi": "Cô ấy không phải 19 tuổi."
              },
              {
                "en": "My hometown isn't big.",
                "vi": "Quê mình không lớn."
              }
            ]
          },
          {
            "formula": "Am / Is / Are + S + ...? → Yes, S + am / is / are. / No, S + am not / isn't / aren't.",
            "vi": "Câu hỏi Có / Không với to be và cách trả lời ngắn",
            "examples": [
              {
                "en": "Are you from Vietnam? — Yes, I am.",
                "vi": "Bạn đến từ Việt Nam phải không? — Đúng vậy."
              },
              {
                "en": "Is Da Nang small? — No, it isn't.",
                "vi": "Đà Nẵng có nhỏ không? — Không, không nhỏ."
              },
              {
                "en": "Are they Vietnamese? — No, they aren't.",
                "vi": "Họ có phải người Việt Nam không? — Không phải."
              }
            ]
          },
          {
            "formula": "Where + is / are + S + from? → S + am / is / are + from + [nơi chốn]",
            "vi": "Hỏi và trả lời ai đó đến từ đâu (quê quán / quốc gia)",
            "examples": [
              {
                "en": "Where are you from? — I'm from Vietnam.",
                "vi": "Bạn đến từ đâu? — Mình đến từ Việt Nam."
              },
              {
                "en": "Where is he from? — He's from the south of Vietnam.",
                "vi": "Anh ấy đến từ đâu? — Anh ấy đến từ miền Nam Việt Nam."
              },
              {
                "en": "Where are they from? — They're from Ho Chi Minh City.",
                "vi": "Họ đến từ đâu? — Họ đến từ Thành phố Hồ Chí Minh."
              }
            ]
          },
          {
            "formula": "Where do you live? → I live in + [thành phố / nơi ở]",
            "vi": "Hỏi và nói nơi đang sinh sống (**live** là động từ thường chỉ hành động, nên câu hỏi dùng **do** — hôm nay bạn chỉ cần học thuộc nguyên cụm này, ngữ pháp do/does sẽ học ở bài sau)",
            "examples": [
              {
                "en": "Where do you live? — I live in Hanoi.",
                "vi": "Bạn sống ở đâu? — Mình sống ở Hà Nội."
              },
              {
                "en": "Where do you live? — I live in Da Nang. It's a beautiful city.",
                "vi": "Bạn sống ở đâu? — Mình sống ở Đà Nẵng. Đó là một thành phố đẹp."
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "I → am · you / we / they → are · he / she / it → is",
        "vi": "Mẹo nhớ nhanh: chỉ mình **I** đi với **am**; số ít một người/một vật (**he, she, it, Hanoi, my hometown**) đi với **is**; số nhiều hoặc **you** (**you, we, they**) đi với **are**. Đặc biệt: ==KHÔNG viết tắt ở câu trả lời ngắn khẳng định== (**Yes, I am.** / **Yes, it is.**)."
      },
      {
        "t": "note",
        "title": "3 lỗi ngữ pháp người Việt hay sai nhất",
        "items": [
          "~~Yes, I'm.~~ / ~~Yes, he's.~~ → Sai! Phải nói đầy đủ: **Yes, I am.** / **Yes, he is.** (Trả lời phủ định thì viết tắt thoải mái: **No, I'm not.** / **No, he isn't.**)",
          "~~I am live in Hanoi.~~ → Sai! Vì **live** đã là động từ thường rồi, không đặt **am** đứng trước nữa. Sửa thành: **I live in Hanoi.**",
          "~~I'm come from Vietnam.~~ → Sai! Dùng một trong hai cách: **I'm from Vietnam.** (khuyên dùng, ngắn gọn) hoặc **I come from Vietnam.**"
        ]
      },
      {
        "t": "dialogue",
        "title": "Hội thoại: Giờ nghỉ trưa ở công ty phần mềm",
        "lines": [
          {
            "who": "Jack (đồng nghiệp người Úc)",
            "role": "a",
            "text": "Hi! I'm Jack. What's your name?",
            "vi": "Chào bạn! Mình là Jack. Tên bạn là gì?"
          },
          {
            "who": "Nam (thực tập sinh IT)",
            "role": "b",
            "text": "Hello, Jack! My name is Nam. Nice to meet you.",
            "vi": "Chào Jack! Tên mình là Nam. Rất vui được gặp bạn."
          },
          {
            "who": "Jack",
            "role": "a",
            "text": "Nice to meet you too, Nam. Where are you from?",
            "vi": "Mình cũng rất vui được gặp bạn, Nam. Bạn đến từ đâu?"
          },
          {
            "who": "Nam",
            "role": "b",
            "text": "I'm from Vietnam. My hometown is Hai Phong. It's in the north of Vietnam.",
            "vi": "Mình đến từ Việt Nam. Quê mình là Hải Phòng. Nó ở miền Bắc Việt Nam."
          },
          {
            "who": "Jack",
            "role": "a",
            "text": "Oh, nice! Is it a big city?",
            "vi": "Ồ, tuyệt quá! Nó có phải thành phố lớn không?"
          },
          {
            "who": "Nam",
            "role": "b",
            "text": "Yes, it is. It's big and beautiful. Where are you from, Jack?",
            "vi": "Đúng vậy. Nó lớn và đẹp. Còn bạn đến từ đâu, Jack?"
          },
          {
            "who": "Jack",
            "role": "a",
            "text": "I'm from Australia. Where do you live, Nam?",
            "vi": "Mình đến từ Úc. Bạn đang sống ở đâu, Nam?"
          },
          {
            "who": "Nam",
            "role": "b",
            "text": "I live in Hanoi. It's the capital of Vietnam.",
            "vi": "Mình sống ở Hà Nội. Đó là thủ đô của Việt Nam."
          },
          {
            "who": "Jack",
            "role": "a",
            "text": "I live in Hanoi too! It's a beautiful city.",
            "vi": "Mình cũng sống ở Hà Nội! Đó là một thành phố đẹp."
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d3-nghe",
        "title": "Luyện nghe: Ba đồng nghiệp mới giới thiệu quê quán",
        "note": "Nghe 3 người (Linh, Ben, Anna) tự giới thiệu tên, quê quán và nơi đang sống. Tập trung bắt các từ khóa tên thành phố, đất nước và tính từ big/small/beautiful.",
        "lines": [
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "Hello! I'm Linh. I'm twenty.",
            "vi": "Xin chào! Mình là Linh. Mình hai mươi tuổi."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "I'm from Vietnam. My hometown is Da Nang.",
            "vi": "Mình đến từ Việt Nam. Quê mình là Đà Nẵng."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "Da Nang is a beautiful city. I live in Hanoi.",
            "vi": "Đà Nẵng là một thành phố đẹp. Mình sống ở Hà Nội."
          },
          {
            "who": "Ben",
            "voice": "uk-nam",
            "text": "Hi! My name is Ben. I'm nineteen.",
            "vi": "Chào! Tên mình là Ben. Mình mười chín tuổi."
          },
          {
            "who": "Ben",
            "voice": "uk-nam",
            "text": "I'm from the UK. My hometown isn't big. It's small and beautiful.",
            "vi": "Mình đến từ Vương quốc Anh. Quê mình không lớn. Nó nhỏ và đẹp."
          },
          {
            "who": "Ben",
            "voice": "uk-nam",
            "text": "I live in London. It's the capital of the UK.",
            "vi": "Mình sống ở London. Đó là thủ đô của Vương quốc Anh."
          },
          {
            "who": "Anna",
            "voice": "us-nu",
            "text": "Hi! I'm Anna. I'm from the US.",
            "vi": "Chào! Mình là Anna. Mình đến từ Mỹ."
          },
          {
            "who": "Anna",
            "voice": "us-nu",
            "text": "I'm not from New York. I'm from Boston.",
            "vi": "Mình không đến từ New York. Mình đến từ Boston."
          },
          {
            "who": "Anna",
            "voice": "us-nu",
            "text": "I live in Ho Chi Minh City, in the south of Vietnam.",
            "vi": "Mình sống ở Thành phố Hồ Chí Minh, ở miền Nam Việt Nam."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d3-nghe-hieu",
        "title": "Kiểm tra nghe hiểu",
        "items": [
          {
            "q": "Quê hương (hometown) của Linh ở đâu?",
            "options": [
              "Hanoi",
              "Da Nang",
              "Ho Chi Minh City",
              "Hue"
            ],
            "correct": 1,
            "why": "Linh nói: \"My hometown is Da Nang.\" (Quê mình là Đà Nẵng)."
          },
          {
            "q": "Linh hiện đang sống ở thành phố nào?",
            "options": [
              "Da Nang",
              "London",
              "Hanoi",
              "Boston"
            ],
            "correct": 2,
            "why": "Linh nói: \"I live in Hanoi.\" (Mình sống ở Hà Nội)."
          },
          {
            "q": "Ben đến từ đất nước nào?",
            "options": [
              "The US (Mỹ)",
              "Vietnam (Việt Nam)",
              "Australia (Úc)",
              "The UK (Vương quốc Anh)"
            ],
            "correct": 3,
            "why": "Ben nói: \"I'm from the UK.\" (Mình đến từ Vương quốc Anh)."
          },
          {
            "q": "Quê của Ben có đặc điểm gì?",
            "options": [
              "Lớn và đẹp",
              "Nhỏ và đẹp",
              "Lớn và không đẹp",
              "Là thủ đô của nước Anh"
            ],
            "correct": 1,
            "why": "Ben nói: \"My hometown isn't big. It's small and beautiful.\" (Quê mình không lớn. Nó nhỏ và đẹp)."
          },
          {
            "q": "Anna hiện đang sống ở đâu?",
            "options": [
              "Ho Chi Minh City",
              "New York",
              "Boston",
              "Hanoi"
            ],
            "correct": 0,
            "why": "Anna nói: \"I live in Ho Chi Minh City, in the south of Vietnam.\""
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d3-ghep",
        "title": "Ghép câu hoàn chỉnh",
        "items": [
          {
            "vi": "Bạn đến từ đâu?",
            "chips": [
              "from?",
              "is",
              "Where",
              "you",
              "are",
              "live"
            ],
            "answer": [
              "Where",
              "are",
              "you",
              "from?"
            ]
          },
          {
            "vi": "Mình sống ở Hà Nội.",
            "chips": [
              "in",
              "am",
              "Hanoi.",
              "I",
              "live",
              "from"
            ],
            "answer": [
              "I",
              "live",
              "in",
              "Hanoi."
            ]
          },
          {
            "vi": "Cô ấy đến từ miền Nam Việt Nam.",
            "chips": [
              "of",
              "She",
              "are",
              "Vietnam.",
              "from",
              "the",
              "is",
              "south"
            ],
            "answer": [
              "She",
              "is",
              "from",
              "the",
              "south",
              "of",
              "Vietnam."
            ]
          },
          {
            "vi": "Quê mình không lớn.",
            "chips": [
              "big.",
              "aren't",
              "My",
              "isn't",
              "hometown",
              "small."
            ],
            "answer": [
              "My",
              "hometown",
              "isn't",
              "big."
            ]
          },
          {
            "vi": "Đây là quê hương của mình.",
            "chips": [
              "my",
              "are",
              "This",
              "hometown.",
              "is",
              "that"
            ],
            "answer": [
              "This",
              "is",
              "my",
              "hometown."
            ]
          },
          {
            "vi": "Bạn có phải người Việt Nam không?",
            "chips": [
              "you",
              "Is",
              "Vietnamese?",
              "Are",
              "Vietnam?"
            ],
            "answer": [
              "Are",
              "you",
              "Vietnamese?"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d3-dich",
        "title": "Dịch nhanh Việt → Anh",
        "kind": "translate",
        "grammar": "Động từ to be & mẫu câu quê quán",
        "items": [
          {
            "q": "Mình đến từ Việt Nam.",
            "answers": [
              "I'm from Vietnam.",
              "I am from Vietnam.",
              "I come from Vietnam."
            ],
            "hint": "Dùng I'm from + tên nước."
          },
          {
            "q": "Bạn sống ở đâu?",
            "answers": [
              "Where do you live?"
            ],
            "hint": "Cụm cố định: Where do you ...?"
          },
          {
            "q": "Hà Nội là thủ đô của Việt Nam.",
            "answers": [
              "Hanoi is the capital of Vietnam.",
              "Hanoi's the capital of Vietnam."
            ],
            "hint": "the capital of = thủ đô của."
          },
          {
            "q": "Anh ấy không đến từ Hà Nội.",
            "answers": [
              "He isn't from Hanoi.",
              "He is not from Hanoi.",
              "He's not from Hanoi."
            ],
            "hint": "Phủ định của he is là he isn't / he is not."
          },
          {
            "q": "Đà Nẵng là một thành phố đẹp.",
            "answers": [
              "Da Nang is a beautiful city.",
              "Da Nang's a beautiful city."
            ],
            "hint": "Tính từ (beautiful) đứng TRƯỚC danh từ (city)."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d3-noi",
    "kind": "speaking",
    "title": "Nói: Tự giới thiệu tên, tuổi và quê quán",
    "goal": "Nói liền mạch 4–5 câu giới thiệu tên, tuổi, quê hương, nơi đang sống và nhận xét thành phố của mình.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài 3",
        "items": [
          "Ghép kiến thức Ngày 1 (tên), Ngày 2 (tuổi) và Ngày 3 (quê quán, nơi sống) thành bài giới thiệu 5 câu hoàn chỉnh.",
          "Dám bật mic trả lời 6 câu hỏi ngắn như khi gặp giảng viên trường FPT hoặc nhà tuyển dụng IT."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "Hello! I'm Minh. I'm twenty.",
            "vi": "Xin chào! Mình là Minh. Mình hai mươi tuổi."
          },
          {
            "en": "I'm from Vietnam. I'm Vietnamese.",
            "vi": "Mình đến từ Việt Nam. Mình là người Việt Nam."
          },
          {
            "en": "My hometown is Hai Phong. It's in the north of Vietnam.",
            "vi": "Quê mình là Hải Phòng. Nó ở miền Bắc Việt Nam."
          },
          {
            "en": "I live in Hanoi. It's the capital of Vietnam.",
            "vi": "Mình sống ở Hà Nội. Đó là thủ đô của Việt Nam."
          },
          {
            "en": "Hanoi is a big and beautiful city.",
            "vi": "Hà Nội là một thành phố lớn và đẹp."
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói ngay hôm nay",
        "items": [
          "Thay tên **Minh**, số tuổi, tên quê và thành phố trong bài mẫu bằng ==thông tin thật của chính bạn== rồi đọc to 3 lần trước khi bấm ghi âm.",
          "Nói **chậm rãi, tách từng câu ngắn**. Ở buổi phỏng vấn thực tập IT, nhà tuyển dụng thích nghe bạn nói chậm mà rõ ràng hơn là nói nhanh mà lí nhí.",
          "Nếu gặp từ có âm **th** (north, south, this), cứ mạnh dạn đưa đầu lưỡi ra một chút — người nước ngoài thấy hoàn toàn bình thường, không hề buồn cười!"
        ]
      },
      {
        "t": "speak",
        "id": "a0d3-luyen-noi",
        "part": "1",
        "questions": [
          "What's your name?",
          "How old are you?",
          "Where are you from?",
          "Where do you live?",
          "Is your hometown big?",
          "Is your city beautiful?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d3-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 3",
    "goal": "Củng cố chắc động từ to be, âm TH và ôn lại đánh vần, số đếm, chào hỏi của Ngày 1–2.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Bài tập tổng hợp (25 câu)",
        "items": [
          "8 câu điền **am / is / are** và dạng phủ định (có ôn tên và tuổi).",
          "6 câu trắc nghiệm kiểm tra âm TH, lỗi sai thường gặp và mẫu câu Ngày 1–2.",
          "5 mục nghe chép đánh vần chữ cái và số đếm.",
          "6 câu dịch Việt → Anh tổng hợp cả 3 ngày."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d3-bt-dien",
        "title": "Phần 1: Điền động từ to be thích hợp",
        "kind": "fill",
        "grammar": "am / is / are / isn't",
        "items": [
          {
            "q": "I ___ from Vietnam.",
            "answers": [
              "am"
            ],
            "hint": "Chủ ngữ I đi với to be nào?"
          },
          {
            "q": "She ___ from Da Nang.",
            "answers": [
              "is"
            ],
            "hint": "Chủ ngữ she (số ít) đi với to be nào?"
          },
          {
            "q": "They ___ Vietnamese.",
            "answers": [
              "are"
            ],
            "hint": "Chủ ngữ they (số nhiều) đi với to be nào?"
          },
          {
            "q": "Hanoi ___ the capital of Vietnam.",
            "answers": [
              "is"
            ],
            "hint": "Hanoi là một thành phố (tương đương it)."
          },
          {
            "q": "___ you from Ho Chi Minh City? — Yes, I am.",
            "answers": [
              "Are"
            ],
            "hint": "Câu hỏi với chủ ngữ you, nhớ viết hoa đầu câu."
          },
          {
            "q": "My hometown ___ big. It is small.",
            "answers": [
              "isn't",
              "is not"
            ],
            "hint": "Câu phủ định với my hometown (số ít)."
          },
          {
            "q": "How old ___ you? — I'm nineteen.",
            "answers": [
              "are"
            ],
            "hint": "Ôn Ngày 2: câu hỏi tuổi với chủ ngữ you."
          },
          {
            "q": "My name ___ Linh. Nice to meet you.",
            "answers": [
              "is"
            ],
            "hint": "Ôn Ngày 1: My name (số ít) đi với to be nào?"
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d3-bt-trac-nghiem",
        "title": "Phần 2: Trắc nghiệm nhanh (Âm TH, ngữ pháp & ôn Ngày 1–2)",
        "items": [
          {
            "q": "Từ nào bắt đầu bằng âm /θ/ (KHÔNG rung cổ họng)?",
            "options": [
              "this",
              "they",
              "think",
              "that"
            ],
            "correct": 2,
            "why": "**think** /θɪŋk/ bắt đầu bằng âm vô thanh /θ/ (chỉ thổi hơi, không rung). Các từ **this, they, that** đều bắt đầu bằng âm rung /ð/."
          },
          {
            "q": "Câu nào sau đây ĐÚNG ngữ pháp?",
            "options": [
              "I am live in Hanoi.",
              "I'm come from Vietnam.",
              "I live in Hanoi.",
              "Yes, I'm."
            ],
            "correct": 2,
            "why": "**I live in Hanoi.** đúng vì **live** là động từ thường, không ghép với **am**. Ngoài ra ~~I'm come from~~ thừa **'m** và ~~Yes, I'm.~~ sai vì không được viết tắt ở câu trả lời ngắn khẳng định."
          },
          {
            "q": "Với câu hỏi \"Is Da Nang a big city?\", câu trả lời ngắn khẳng định nào ĐÚNG?",
            "options": [
              "Yes, it's.",
              "Yes, it is.",
              "Yes, is it.",
              "Yes, it are."
            ],
            "correct": 1,
            "why": "Câu trả lời ngắn khẳng định KHÔNG viết tắt (**Yes, it is.**, không dùng ~~Yes, it's.~~). Da Nang là một thành phố nên dùng **it is**."
          },
          {
            "q": "(Ôn Ngày 2) \"How old are you?\" — Nếu bạn 18 tuổi, bạn trả lời thế nào?",
            "options": [
              "I'm eighty.",
              "I'm eighteen.",
              "I have eighteen.",
              "My old is eighteen."
            ],
            "correct": 1,
            "why": "18 là **eighteen** (không phải eighty = 80). Nói tuổi luôn dùng động từ to be: **I'm eighteen.**"
          },
          {
            "q": "(Ôn Ngày 2) Khi đọc số điện thoại có hai số 8 liền nhau (88), người bản xứ thường đọc gọn là gì?",
            "options": [
              "two eight",
              "double eight",
              "eighteen",
              "eight zero"
            ],
            "correct": 1,
            "why": "Khi đọc số điện thoại, hai chữ số giống nhau đứng liền nhau thường đọc là **double + chữ số** (88 = **double eight**). Còn **eighteen** là số 18."
          },
          {
            "q": "(Ôn Ngày 1) Khi nhà tuyển dụng nói \"Nice to meet you!\", câu đáp lại tự nhiên nhất là gì?",
            "options": [
              "Nice to meet you too.",
              "I'm twenty.",
              "I live in Vietnam.",
              "It's a small city."
            ],
            "correct": 0,
            "why": "Đáp lại lời chào \"Rất vui được gặp bạn\" là **Nice to meet you too.** (Mình cũng rất vui được gặp bạn)."
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d3-bt-nghe-chep",
        "title": "Phần 3: Nghe chép đánh vần & số đếm (Ôn Ngày 1–2)",
        "items": [
          {
            "label": "Đánh vần tên thủ đô Việt Nam",
            "spell": "H, A, N, O, I",
            "answer": "HANOI",
            "alt": [
              "Hanoi",
              "hanoi"
            ]
          },
          {
            "label": "Đánh vần tên một thành phố quê hương",
            "spell": "H, U, E",
            "answer": "HUE",
            "alt": [
              "Hue",
              "hue"
            ]
          },
          {
            "label": "Nghe chép một dãy 6 chữ số",
            "spell": "zero, nine, three, one, eight, four",
            "answer": "093184",
            "alt": [
              "093 184",
              "093-184"
            ]
          },
          {
            "label": "Nghe chép số tuổi của thực tập sinh",
            "spell": "nineteen",
            "answer": "19",
            "alt": [
              "nineteen"
            ]
          },
          {
            "label": "Đánh vần tên đồng nghiệp ở lớp CNTT",
            "spell": "T, H, A, N, H",
            "answer": "THANH",
            "alt": [
              "Thanh",
              "thanh"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d3-bt-dich",
        "title": "Phần 4: Dịch Việt → Anh (Tổng hợp Ngày 1–3)",
        "kind": "translate",
        "grammar": "Chào hỏi, tuổi, to be & quê quán",
        "items": [
          {
            "q": "(Ôn Ngày 1) Xin chào! Tên mình là Nam. Rất vui được gặp bạn.",
            "answers": [
              "Hello! My name is Nam. Nice to meet you.",
              "Hello! My name's Nam. Nice to meet you.",
              "Hi! My name is Nam. Nice to meet you.",
              "Hi! My name's Nam. Nice to meet you."
            ],
            "hint": "Hello! My name is ... Nice to ..."
          },
          {
            "q": "(Ôn Ngày 2) Bạn bao nhiêu tuổi? Mình hai mươi tuổi.",
            "answers": [
              "How old are you? I'm twenty.",
              "How old are you? I am twenty.",
              "How old are you? I'm 20.",
              "How old are you? I am 20.",
              "How old are you? I'm twenty years old.",
              "How old are you? I am twenty years old.",
              "How old are you? I'm 20 years old.",
              "How old are you? I am 20 years old."
            ],
            "hint": "How old ...? I'm ..."
          },
          {
            "q": "(Ôn Ngày 2) Số điện thoại của bạn là gì?",
            "answers": [
              "What's your phone number?",
              "What is your phone number?"
            ],
            "hint": "What's your ...?"
          },
          {
            "q": "Anh ấy đến từ đâu?",
            "answers": [
              "Where is he from?",
              "Where's he from?"
            ],
            "hint": "Where + is + he + from?"
          },
          {
            "q": "Mình sống ở Thành phố Hồ Chí Minh.",
            "answers": [
              "I live in Ho Chi Minh City."
            ],
            "hint": "Dùng I live in ... (không dùng am)."
          },
          {
            "q": "Họ không phải người Việt Nam.",
            "answers": [
              "They aren't Vietnamese.",
              "They are not Vietnamese.",
              "They're not Vietnamese."
            ],
            "hint": "Phủ định của they are là they aren't / they are not."
          }
        ]
      }
    ]
  }
];
