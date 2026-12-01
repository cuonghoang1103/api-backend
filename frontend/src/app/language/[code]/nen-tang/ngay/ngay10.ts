/**
 * Tiếng Anh Nền tảng A0 — Ngày 10. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_10: Lesson[] = [
  {
    "id": "a0d10-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: ngữ điệu câu hỏi",
    "goal": "Nhận biết ngữ điệu lên/xuống khi đặt câu hỏi, hiểu dạng đọc lướt /də jə/ và đọc đúng 14 từ để hỏi cùng động từ hỏi – trả lời.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Hôm nay bạn học gì?",
        "items": [
          "Phân biệt ==ngữ điệu== (lên giọng ↗ và xuống giọng ↘) của hai loại câu hỏi phổ biến.",
          "Nghe quen dạng đọc nhanh của **do you** → **/də jə/** khi người bản xứ nói tự nhiên.",
          "Học 14 từ để hỏi (**what, where, when, who, why, how, how often, which**) và từ hay dùng khi hỏi – trả lời.",
          "Luyện đọc 9 câu hỏi với máy chấm phát âm."
        ]
      },
      {
        "t": "h",
        "text": "Ngữ điệu câu hỏi: khi nào xuống giọng ↘, khi nào lên giọng ↗?"
      },
      {
        "t": "p",
        "text": "==Ngữ điệu== (intonation) là độ cao thấp của giọng nói ở cuối câu. Trong tiếng Anh, đổi ngữ điệu giúp người nghe biết ngay bạn đang hỏi thông tin hay hỏi Có/Không. Dưới đây là **xu hướng phổ biến nhất** để người mới học luyện theo — lưu ý đây **không phải luật tuyệt đối** (người bản xứ có thể đổi giọng khi ngạc nhiên hoặc nhấn mạnh), nhưng nói theo hai mẫu này sẽ nghe rất tự nhiên:"
      },
      {
        "t": "table",
        "head": [
          "Loại câu hỏi",
          "Ngữ điệu cuối câu",
          "Ví dụ"
        ],
        "rows": [
          [
            "**Câu hỏi Wh-** (bắt đầu bằng What, Where, When, Who, Why, How, Which — dùng để hỏi thông tin)",
            "Thường **XUỐNG giọng ↘**",
            "**Where** do you **live**? ↘\n**What** time does class **start**? ↘"
          ],
          [
            "**Câu hỏi Yes/No** (bắt đầu bằng Do, Does, Are, Is — chỉ cần trả lời Có hoặc Không)",
            "Thường **LÊN giọng ↗**",
            "**Do** you live in **Hanoi**? ↗\n**Is** she a **tester**? ↗"
          ]
        ]
      },
      {
        "t": "h",
        "text": "Nhận biết âm yếu của \"do you\" khi nghe"
      },
      {
        "t": "p",
        "text": "==Âm yếu== (weak form) là cách đọc nhẹ và nhanh các từ ngữ pháp nhỏ khi nói trôi chảy. Khi nói chậm, **do you** đọc là **/duː juː/**. Khi đồng nghiệp hay nhà tuyển dụng nói nhanh, **do you** thường lướt thành **/də jə/** (nghe gần như \"đơ dơ\" rất nhẹ). Ví dụ: **Where do you live?** nghe nhanh sẽ thành **/weə də jə lɪv/**. Bạn **chỉ cần nhận biết để nghe kịp**; khi tự nói, bạn cứ nói rõ **/duː juː/** vẫn hoàn toàn đúng!"
      },
      {
        "t": "note",
        "title": "Lỗi phát âm người Việt hay nhầm ở bài này",
        "items": [
          "Đọc chữ **k** trong **know**: ~~knəʊ~~ → đúng là **/nəʊ/** (chữ **k** câm hoàn toàn, đọc giống hệt từ **no**).",
          "Đọc chữ **w** trong **who** và **answer**: ~~wuː~~ → **/huː/**; ~~/ˈɑːnswə/~~ → **/ˈɑːnsə/** (chữ **w** đều câm).",
          "Đọc nhầm đuôi **-tion** trong **question**: ~~/ˈkwetsən/~~ → đúng là **/ˈkwestʃən/** (có âm **/tʃ/** như \"ch\" bật hơi).",
          "Đọc mọi câu hỏi đều ngang bằng hoặc đều lên giọng: nhớ **câu hỏi Wh- thường xuống giọng ↘**, còn **câu hỏi Yes/No thường lên giọng ↗**."
        ]
      },
      {
        "t": "h",
        "text": "14 từ vựng trọng tâm về hỏi & trả lời"
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "what",
            "pos": "từ để hỏi",
            "ipa": "/wɒt/",
            "vi": "cái gì",
            "ex": "What is your name?",
            "exVi": "Tên bạn là gì?",
            "more": "Dạng viết tắt hay gặp: **What's** = What is."
          },
          {
            "w": "where",
            "pos": "từ để hỏi",
            "ipa": "/weə/",
            "vi": "ở đâu",
            "ex": "Where do you live?",
            "exVi": "Bạn sống ở đâu?"
          },
          {
            "w": "when",
            "pos": "từ để hỏi",
            "ipa": "/wen/",
            "vi": "khi nào",
            "ex": "When is the meeting?",
            "exVi": "Cuộc họp diễn ra khi nào?"
          },
          {
            "w": "who",
            "pos": "từ để hỏi",
            "ipa": "/huː/",
            "vi": "ai",
            "ex": "Who is your teacher?",
            "exVi": "Giáo viên của bạn là ai?",
            "more": "Chữ **w** câm, bắt đầu bằng âm **/h/**, không đọc ~~wuː~~."
          },
          {
            "w": "why",
            "pos": "từ để hỏi",
            "ipa": "/waɪ/",
            "vi": "tại sao",
            "ex": "Why do you like IT?",
            "exVi": "Tại sao bạn thích CNTT?",
            "more": "Thường trả lời bắt đầu bằng **because** (bởi vì)."
          },
          {
            "w": "how",
            "pos": "từ để hỏi",
            "ipa": "/haʊ/",
            "vi": "như thế nào, bằng cách nào (đi với tính từ chỉ mức độ, vd how old: bao nhiêu tuổi)",
            "ex": "How old are you?",
            "exVi": "Bạn bao nhiêu tuổi?"
          },
          {
            "w": "how often",
            "pos": "cụm để hỏi",
            "ipa": "/haʊ ˈɒfən/",
            "vi": "bao lâu một lần (hỏi mức độ thường xuyên)",
            "ex": "How often do you code?",
            "exVi": "Bạn viết mã bao lâu một lần?",
            "more": "Thường trả lời bằng **every day, usually, sometimes, never**."
          },
          {
            "w": "which",
            "pos": "từ để hỏi",
            "ipa": "/wɪtʃ/",
            "vi": "cái nào, nào (chọn trong vài lựa chọn)",
            "ex": "Which bus do you take?",
            "exVi": "Bạn đi tuyến xe buýt nào?"
          },
          {
            "w": "question",
            "pos": "danh từ",
            "ipa": "/ˈkwestʃən/",
            "vi": "câu hỏi",
            "ex": "I have a question.",
            "exVi": "Tôi có một câu hỏi.",
            "more": "Đọc rõ âm **/tʃ/** ở âm tiết thứ hai, không đọc ~~/ˈkwetsən/~~."
          },
          {
            "w": "answer",
            "pos": "danh từ / động từ",
            "ipa": "/ˈɑːnsə/",
            "vi": "câu trả lời; trả lời",
            "ex": "Please answer the question.",
            "exVi": "Làm ơn trả lời câu hỏi.",
            "more": "Chữ **w** câm! Không đọc ~~/ˈɑːnswə/~~."
          },
          {
            "w": "ask",
            "pos": "động từ",
            "ipa": "/ɑːsk/",
            "vi": "hỏi",
            "ex": "Ask your colleague.",
            "exVi": "Hãy hỏi đồng nghiệp của bạn.",
            "more": "Kéo dài âm **/ɑː/** và bật đủ âm cuối **/sk/**."
          },
          {
            "w": "know",
            "pos": "động từ",
            "ipa": "/nəʊ/",
            "vi": "biết",
            "ex": "I don't know.",
            "exVi": "Tôi không biết.",
            "more": "Chữ **k** câm! Đọc giống hệt từ **no** /nəʊ/."
          },
          {
            "w": "understand",
            "pos": "động từ",
            "ipa": "/ˌʌndəˈstænd/",
            "vi": "hiểu",
            "ex": "I understand.",
            "exVi": "Tôi hiểu.",
            "more": "Nhấn mạnh âm tiết cuối **-stand**. Phủ định hay dùng khi đi thực tập: **I don't understand.**"
          },
          {
            "w": "work",
            "pos": "động từ / danh từ",
            "ipa": "/wɜːk/",
            "vi": "làm việc; công việc",
            "ex": "She works at FPT.",
            "exVi": "Cô ấy làm việc ở FPT.",
            "more": "Âm **/ɜː/** dài (môi thả lỏng tự nhiên, không tròn môi), không đọc thành ~~/wɒk/~~."
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d10-phat-am",
        "title": "Luyện đọc 9 câu hỏi (chú ý ngữ điệu ↘ / ↗)",
        "note": "Máy chấm sẽ chấm độ chính xác của từng âm; còn phần **ngữ điệu ↘ (xuống giọng) / ↗ (lên giọng)** bạn hãy nghe giọng mẫu và bắt chước theo. Khi đọc chậm, cứ đọc rõ **do you** là /duː juː/.",
        "items": [
          {
            "text": "Where do you live?",
            "ipa": "weə duː juː lɪv",
            "vi": "Bạn sống ở đâu? ↘ (Wh- → xuống giọng)"
          },
          {
            "text": "When is the meeting?",
            "ipa": "wen ɪz ðə miːtɪŋ",
            "vi": "Cuộc họp diễn ra khi nào? ↘ (Wh- → xuống giọng)"
          },
          {
            "text": "Who is your teacher?",
            "ipa": "huː ɪz jɔː tiːtʃə",
            "vi": "Giáo viên của bạn là ai? ↘ (Wh- → xuống giọng)"
          },
          {
            "text": "Why do you study English?",
            "ipa": "waɪ duː juː stʌdi ɪŋɡlɪʃ",
            "vi": "Tại sao bạn học tiếng Anh? ↘ (Wh- → xuống giọng)"
          },
          {
            "text": "Which bus do you take?",
            "ipa": "wɪtʃ bʌs duː juː teɪk",
            "vi": "Bạn đi tuyến xe buýt nào? ↘ (Wh- → xuống giọng)"
          },
          {
            "text": "How often do you code?",
            "ipa": "haʊ ɒfən duː juː kəʊd",
            "vi": "Bạn viết mã bao lâu một lần? ↘ (Wh- → xuống giọng)"
          },
          {
            "text": "Do you know the answer?",
            "ipa": "duː juː nəʊ ði ɑːnsə",
            "vi": "Bạn có biết câu trả lời không? ↗ (Yes/No → lên giọng)"
          },
          {
            "text": "Do you understand my question?",
            "ipa": "duː juː ʌndəstænd maɪ kwestʃən",
            "vi": "Bạn có hiểu câu hỏi của tôi không? ↗ (Yes/No → lên giọng)"
          },
          {
            "text": "Does he work on Monday?",
            "ipa": "dʌz hiː wɜːk ɒn mʌndeɪ",
            "vi": "Anh ấy có làm việc vào thứ Hai không? ↗ (Yes/No → lên giọng)"
          }
        ]
      }
    ]
  },
  {
    "id": "a0d10-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: hỏi và trả lời với do / does",
    "goal": "Đặt được câu hỏi Yes/No, câu hỏi Wh- và câu phủ định với do/does/don't/doesn't, đồng thời phân biệt rạch ròi với câu hỏi dùng to be.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Trọng tâm bài này",
        "items": [
          "Hỏi **Do you / they…?** và **Does he / she…?** (động từ chính quay về ==nguyên thể==).",
          "Phủ định với **don't / doesn't + động từ nguyên thể** và cách trả lời ngắn **Yes, he does. / No, she doesn't.**",
          "Ghép từ để hỏi **Wh- + do / does + S + V** (giờ bạn đã hiểu vì sao **Where do you live?** có chữ **do**).",
          "Phân biệt câu hỏi với **be** (**Are you…? Where is…?**) và câu hỏi với **do / does**."
        ]
      },
      {
        "t": "p",
        "text": "Trước khi vào mẫu câu, nhớ hai thuật ngữ ngắn: ==trợ động từ== (**do / does**) là từ đứng giúp tạo câu hỏi và câu phủ định cho ==động từ thường== (các động từ chỉ hành động như **live, work, study, like, get up**); ==động từ nguyên thể== là dạng gốc của động từ (không thêm **-s/-es**, ví dụ **work**, **go**, **have**)."
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "Do + I / you / we / they + V (nguyên thể)? | Does + he / she / it + V (nguyên thể)?",
            "vi": "Câu hỏi Yes/No với động từ thường (lên giọng ↗). Trả lời ngắn: Yes, S + do / does. — No, S + don't / doesn't.",
            "examples": [
              {
                "en": "Do you live in Hanoi? — Yes, I do. / No, I don't.",
                "vi": "Bạn có sống ở Hà Nội không? — Có. / Không."
              },
              {
                "en": "Does she work at an IT company? — Yes, she does.",
                "vi": "Cô ấy có làm việc ở một công ty CNTT không? — Có."
              },
              {
                "en": "Does he get up at six o'clock? — No, he doesn't.",
                "vi": "Anh ấy có thức dậy lúc 6 giờ không? — Không."
              }
            ]
          },
          {
            "formula": "S + don't / doesn't + V (nguyên thể)",
            "vi": "Câu phủ định với động từ thường: I/you/we/they dùng **don't** (= do not); he/she/it dùng **doesn't** (= does not).",
            "examples": [
              {
                "en": "I don't know the answer.",
                "vi": "Tôi không biết câu trả lời."
              },
              {
                "en": "He doesn't work on Sunday.",
                "vi": "Anh ấy không làm việc vào Chủ nhật."
              },
              {
                "en": "She doesn't take a bus to university.",
                "vi": "Cô ấy không đi xe buýt tới trường đại học."
              }
            ]
          },
          {
            "formula": "Wh- + do / does + S + V (nguyên thể)?",
            "vi": "Câu hỏi Wh- với động từ thường (xuống giọng ↘). Từ để hỏi đứng đầu câu, ngay sau đó là **do** hoặc **does**.",
            "examples": [
              {
                "en": "Where do you live? — I live in Da Nang.",
                "vi": "Bạn sống ở đâu? — Tôi sống ở Đà Nẵng."
              },
              {
                "en": "What time does she get up? — She gets up at six thirty.",
                "vi": "Cô ấy thức dậy lúc mấy giờ? — Cô ấy thức dậy lúc 6 giờ 30."
              },
              {
                "en": "Why do you like coding? — Because it is fun.",
                "vi": "Tại sao bạn thích viết mã? — Bởi vì nó vui."
              }
            ]
          },
          {
            "formula": "How often + do / does + S + V (nguyên thể)?",
            "vi": "Hỏi mức độ thường xuyên (xuống giọng ↘). Trả lời bằng **every day, always, usually, sometimes, never**.",
            "examples": [
              {
                "en": "How often do you play football? — Sometimes.",
                "vi": "Bạn chơi bóng đá bao lâu một lần? — Thỉnh thoảng."
              },
              {
                "en": "How often does he go to work late? — Never.",
                "vi": "Anh ấy đi làm muộn bao lâu một lần? — Không bao giờ."
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "Đã có ==does== hoặc ==doesn't== ⇒ động từ chính **về nguyên thể** (bỏ -s / -es)!",
        "vi": "Chỉ ở câu khẳng định với **he / she / it** ta mới thêm **-s / -es** (**She works**). Khi có **does** hay **doesn't**, đuôi **-s** đã gộp vào **does** rồi nên động từ chính KHÔNG thêm **-s** nữa: ~~Does she works?~~ → **Does she work?**; ~~He doesn't works.~~ → **He doesn't work.**"
      },
      {
        "t": "h",
        "text": "Phân biệt câu hỏi với BE và câu hỏi với DO / DOES"
      },
      {
        "t": "table",
        "head": [
          "Câu hỏi với BE (am / is / are)",
          "Câu hỏi với DO / DOES"
        ],
        "rows": [
          [
            "Dùng khi câu **không có động từ thường** (hỏi tên, tuổi, nghề nghiệp, quê quán, thời gian cuộc họp…)",
            "Dùng khi câu **có động từ thường** (**live, work, study, like, get up, start…**)"
          ],
          [
            "**Are** you a student?",
            "**Do** you **study** IT?"
          ],
          [
            "**Is** she a tester?",
            "**Does** she **work** at FPT?"
          ],
          [
            "Where **is** your hometown?",
            "Where **do** you **live**?"
          ],
          [
            "When **is** the meeting?",
            "What time **does** the meeting **start**?"
          ],
          [
            "Yes, I **am**. / No, she **isn't**.",
            "Yes, I **do**. / No, she **doesn't**."
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi ngữ pháp người Việt rất hay nhầm",
        "items": [
          "Quên **do / does** trong câu hỏi Wh-: ~~Where you live?~~ → **Where do you live?**; ~~What time she gets up?~~ → **What time does she get up?**",
          "Dùng cả **do** lẫn **be** trong cùng một câu: ~~Do you are a student?~~ → **Are you a student?** (đã có **be** thì tuyệt đối không thêm **do/does**).",
          "Quên đưa động từ về nguyên thể sau **does / doesn't**: ~~Does she works at FPT?~~ → **Does she work at FPT?**; ~~He doesn't likes coffee.~~ → **He doesn't like coffee.**",
          "Trả lời ngắn sai trợ động từ: hỏi **Does he work on Monday?** → trả lời **Yes, he does.** / **No, he doesn't.** (không dùng ~~Yes, he is.~~)."
        ]
      },
      {
        "t": "dialogue",
        "title": "Ngày đầu thực tập: Minh hỏi đồng nghiệp 6 câu về công việc",
        "lines": [
          {
            "who": "Minh",
            "role": "a",
            "text": "Hi, Lan. I have a question. Where do you usually have lunch?",
            "vi": "Chào Lan. Mình có một câu hỏi. Bạn thường ăn trưa ở đâu?"
          },
          {
            "who": "Lan",
            "role": "b",
            "text": "I usually have lunch at work. I don't go home.",
            "vi": "Mình thường ăn trưa ở chỗ làm. Mình không về nhà."
          },
          {
            "who": "Minh",
            "role": "a",
            "text": "What time does work start?",
            "vi": "Công việc bắt đầu lúc mấy giờ?"
          },
          {
            "who": "Lan",
            "role": "b",
            "text": "Work starts at eight thirty, and we finish at five thirty.",
            "vi": "Công việc bắt đầu lúc 8 giờ 30 và bọn mình tan làm lúc 5 giờ 30."
          },
          {
            "who": "Minh",
            "role": "a",
            "text": "When is our meeting, and how often do we have meetings?",
            "vi": "Cuộc họp của bọn mình diễn ra khi nào, và bao lâu bọn mình họp một lần?"
          },
          {
            "who": "Lan",
            "role": "b",
            "text": "Our meeting is on Monday at nine o'clock. We usually have a meeting on Monday and Thursday.",
            "vi": "Cuộc họp của bọn mình vào thứ Hai lúc 9 giờ. Bọn mình thường họp vào thứ Hai và thứ Năm."
          },
          {
            "who": "Minh",
            "role": "a",
            "text": "Who is the software developer in our meeting?",
            "vi": "Ai là lập trình viên phần mềm trong cuộc họp của bọn mình?"
          },
          {
            "who": "Lan",
            "role": "b",
            "text": "That is Tuan. He is a developer, and Mai is a tester.",
            "vi": "Đó là Tuấn. Anh ấy là lập trình viên, còn Mai là kiểm thử viên."
          },
          {
            "who": "Minh",
            "role": "a",
            "text": "Why do you like this company?",
            "vi": "Tại sao bạn thích công ty này?"
          },
          {
            "who": "Lan",
            "role": "b",
            "text": "Because my colleagues are nice, and the work is interesting!",
            "vi": "Bởi vì đồng nghiệp của mình tốt bụng và công việc thì thú vị!"
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d10-nghe",
        "title": "Bài nghe: Phỏng vấn ngắn về thói quen hằng ngày",
        "note": "Nghe nhà tuyển dụng Anna phỏng vấn sinh viên CNTT tên Hùng. Chú ý nghe **do / does**, **giờ giấc** và ngữ điệu lên/xuống của câu hỏi.",
        "lines": [
          {
            "who": "Anna",
            "voice": "uk-nu",
            "text": "Good morning, Hung. Please answer my questions. What time do you get up?",
            "vi": "Chào buổi sáng, Hùng. Vui lòng trả lời các câu hỏi của tôi. Bạn thức dậy lúc mấy giờ?"
          },
          {
            "who": "Hung",
            "voice": "uk-nam",
            "text": "Good morning. I usually get up at six thirty and have breakfast at seven.",
            "vi": "Chào buổi sáng. Em thường thức dậy lúc 6 giờ 30 và ăn sáng lúc 7 giờ."
          },
          {
            "who": "Anna",
            "voice": "uk-nu",
            "text": "Do you take a bus to university?",
            "vi": "Bạn có đi xe buýt tới trường đại học không?"
          },
          {
            "who": "Hung",
            "voice": "uk-nam",
            "text": "Yes, I do. My class starts at eight o'clock, and I am never late.",
            "vi": "Có ạ. Tiết học của em bắt đầu lúc 8 giờ, và em không bao giờ đi muộn."
          },
          {
            "who": "Anna",
            "voice": "uk-nu",
            "text": "How often do you code?",
            "vi": "Bạn viết mã bao lâu một lần?"
          },
          {
            "who": "Hung",
            "voice": "uk-nam",
            "text": "I code every day. I love coding because it is interesting.",
            "vi": "Em viết mã mỗi ngày. Em thích viết mã vì nó thú vị."
          },
          {
            "who": "Anna",
            "voice": "uk-nu",
            "text": "Does your sister study IT, too?",
            "vi": "Chị/em gái bạn cũng học CNTT à?"
          },
          {
            "who": "Hung",
            "voice": "uk-nam",
            "text": "No, she doesn't. She is an English teacher. She works at a small university.",
            "vi": "Không ạ. Chị ấy là giáo viên tiếng Anh. Chị ấy làm việc ở một trường đại học nhỏ."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d10-nghe-hieu",
        "title": "Nghe hiểu: Kiểm tra thông tin bài phỏng vấn",
        "items": [
          {
            "q": "Hùng thường thức dậy lúc mấy giờ?",
            "options": [
              "6:00",
              "6:30",
              "7:00",
              "8:00"
            ],
            "correct": 1,
            "why": "Hùng nói: **'I usually get up at six thirty'** (6 giờ 30). 7 giờ là giờ Hùng ăn sáng."
          },
          {
            "q": "Hùng có đi xe buýt tới trường đại học không?",
            "options": [
              "Có, Hùng đi xe buýt",
              "Không, Hùng không đi xe buýt",
              "Chỉ đi vào thứ Hai",
              "Bài nghe không nhắc đến"
            ],
            "correct": 0,
            "why": "Anna hỏi **'Do you take a bus to university?'** và Hùng trả lời **'Yes, I do.'**"
          },
          {
            "q": "Tiết học của Hùng bắt đầu lúc mấy giờ?",
            "options": [
              "7:00",
              "7:30",
              "8:00",
              "8:30"
            ],
            "correct": 2,
            "why": "Hùng nói: **'My class starts at eight o'clock, and I am never late.'**"
          },
          {
            "q": "Hùng viết mã (code) thường xuyên như thế nào?",
            "options": [
              "Không bao giờ (never)",
              "Thỉnh thoảng (sometimes)",
              "Chỉ vào thứ Hai",
              "Mỗi ngày (every day)"
            ],
            "correct": 3,
            "why": "Khi Anna hỏi **'How often do you code?'**, Hùng trả lời **'I code every day.'**"
          },
          {
            "q": "Chị/em gái của Hùng làm nghề gì?",
            "options": [
              "Lập trình viên (developer)",
              "Kiểm thử viên (tester)",
              "Giáo viên tiếng Anh (English teacher)",
              "Sinh viên CNTT (IT student)"
            ],
            "correct": 2,
            "why": "Hùng trả lời **'No, she doesn't. She is an English teacher.'**"
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d10-ghep",
        "title": "Ghép câu với do / does / doesn't (bỏ mảnh nhiễu)",
        "items": [
          {
            "vi": "Bạn sống ở đâu?",
            "chips": [
              "Where",
              "do",
              "you",
              "live?",
              "does",
              "are"
            ],
            "answer": [
              "Where",
              "do",
              "you",
              "live?"
            ]
          },
          {
            "vi": "Cô ấy có làm việc ở công ty này không?",
            "chips": [
              "Does",
              "she",
              "work",
              "at",
              "this",
              "company?",
              "works",
              "Do"
            ],
            "answer": [
              "Does",
              "she",
              "work",
              "at",
              "this",
              "company?"
            ]
          },
          {
            "vi": "Anh ấy không thích cà phê.",
            "chips": [
              "He",
              "doesn't",
              "like",
              "coffee.",
              "don't",
              "likes"
            ],
            "answer": [
              "He",
              "doesn't",
              "like",
              "coffee."
            ]
          },
          {
            "vi": "Cô ấy thức dậy lúc mấy giờ?",
            "chips": [
              "What",
              "time",
              "does",
              "she",
              "get",
              "up?",
              "do",
              "gets"
            ],
            "answer": [
              "What",
              "time",
              "does",
              "she",
              "get",
              "up?"
            ]
          },
          {
            "vi": "Bạn xem phim bao lâu một lần?",
            "chips": [
              "How",
              "often",
              "do",
              "you",
              "watch",
              "films?",
              "does",
              "watches"
            ],
            "answer": [
              "How",
              "often",
              "do",
              "you",
              "watch",
              "films?"
            ]
          },
          {
            "vi": "Tại sao bạn học tiếng Anh?",
            "chips": [
              "Why",
              "do",
              "you",
              "study",
              "English?",
              "are",
              "does"
            ],
            "answer": [
              "Why",
              "do",
              "you",
              "study",
              "English?"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d10-dich",
        "title": "Dịch Việt → Anh (chú ý do/does và to be)",
        "kind": "translate",
        "items": [
          {
            "q": "Bạn có hiểu câu hỏi không?",
            "answers": [
              "Do you understand the question?"
            ],
            "hint": "understand = hiểu, the question = câu hỏi."
          },
          {
            "q": "Tôi không biết câu trả lời.",
            "answers": [
              "I don't know the answer.",
              "I do not know the answer."
            ],
            "hint": "know = biết, the answer = câu trả lời."
          },
          {
            "q": "Anh ấy có đi xe buýt tới chỗ làm không?",
            "answers": [
              "Does he take a bus to work?",
              "Does he take the bus to work?"
            ],
            "hint": "Does + he + take a bus to work? (take về nguyên thể)."
          },
          {
            "q": "Cô ấy không làm việc vào Chủ nhật.",
            "answers": [
              "She doesn't work on Sunday.",
              "She does not work on Sunday.",
              "She doesn't work on Sundays.",
              "She does not work on Sundays."
            ],
            "hint": "doesn't + work (nguyên thể); trước thứ dùng giới từ on."
          },
          {
            "q": "Cuộc họp diễn ra khi nào?",
            "answers": [
              "When is the meeting?",
              "When's the meeting?"
            ],
            "hint": "Câu không có động từ thường ⇒ dùng be (is), không dùng do/does."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d10-noi",
    "kind": "speaking",
    "title": "Nói: trả lời và tự hỏi lại",
    "goal": "Trả lời trôi chảy 5 câu hỏi quen thuộc về bản thân và chủ động hỏi lại bằng 'And you?' hoặc 'What about you?'.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu phần Nói hôm nay",
        "items": [
          "Trả lời 5 câu hỏi cơ bản về chỗ ở, giờ thức dậy, đi học, việc học tiếng Anh và lý do thích CNTT.",
          "Tập phản xạ **hỏi lại** ngay sau khi trả lời bằng **And you? ↗** hoặc **What about you? ↘**.",
          "Áp dụng ngữ điệu tự nhiên: câu trả lời giữ giọng bình tĩnh, hỏi lại **And you?** nâng nhẹ giọng ở cuối."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "I live in Hanoi. And you?",
            "vi": "Mình sống ở Hà Nội. Còn bạn?"
          },
          {
            "en": "I usually get up at six thirty. What about you?",
            "vi": "Mình thường thức dậy lúc 6 giờ 30. Còn bạn thì sao?"
          },
          {
            "en": "Yes, I do. I take a bus to university every day. And you?",
            "vi": "Có. Mình đi xe buýt tới trường đại học mỗi ngày. Còn bạn?"
          },
          {
            "en": "I study English every day because I want to work at an IT company. What about you?",
            "vi": "Mình học tiếng Anh mỗi ngày vì mình muốn làm việc ở một công ty CNTT. Còn bạn thì sao?"
          },
          {
            "en": "I like IT because coding is interesting. And you?",
            "vi": "Mình thích CNTT vì viết mã rất thú vị. Còn bạn?"
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói và giữ cuộc trò chuyện tự nhiên",
        "items": [
          "Đừng chỉ trả lời một từ cộc lốc rồi im lặng! Chỉ cần ghép thêm **And you? ↗** (Còn bạn?) hoặc **What about you? ↘** (Còn bạn thì sao?) ở cuối câu, bạn đã trở thành người giao tiếp rất lịch sự khi gặp đồng nghiệp mới.",
          "Nếu nghe chưa rõ câu hỏi trong phỏng vấn, cứ bình tĩnh nói: **Sorry, I don't understand.** hoặc **Can you say that again, please?** — nhà tuyển dụng luôn đánh giá cao sự tự tin hơn là im lặng.",
          "Nói chậm, rõ âm cuối và đừng sợ sai. Mỗi lần tập nói to ra miệng là một lần bớt sợ!"
        ]
      },
      {
        "t": "speak",
        "part": "1",
        "questions": [
          "Where do you live?",
          "What time do you usually get up?",
          "Do you take a bus to university?",
          "How often do you study English?",
          "Why do you like IT?"
        ],
        "id": "a0d10-luyen-noi",
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d10-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 10",
    "goal": "Củng cố câu hỏi và phủ định với do/does/don't/doesn't, ghép câu hỏi, nghe chép câu hỏi ngắn và ôn tập V-s/es, giờ giấc, at/on/in và a/an.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Tổng hợp bài tập Ngày 10",
        "items": [
          "Điền **do / does / don't / doesn't** và ôn nhanh **V-s/es**, **at / on / in**, **a / an** (8 câu).",
          "Trắc nghiệm phân biệt **do/does**, **to be**, ngữ điệu và ôn ngữ pháp cũ (6 câu).",
          "Ghép 5 câu hỏi hoàn chỉnh và nghe chép 5 câu hỏi ngắn.",
          "Dịch 6 câu Việt → Anh kết hợp nội dung Ngày 10 và ôn Ngày 4, 8, 9."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d10-bt-dien",
        "title": "Điền vào chỗ trống (do / does / don't / doesn't và ôn tập)",
        "kind": "fill",
        "items": [
          {
            "q": "___ you understand my question?",
            "answers": [
              "Do"
            ],
            "hint": "Chủ ngữ là you + câu hỏi động từ thường ⇒ dùng Do."
          },
          {
            "q": "What time ___ she finish work?",
            "answers": [
              "does"
            ],
            "hint": "Chủ ngữ là she ⇒ dùng does."
          },
          {
            "q": "Nam ___ play football. He never plays sport.",
            "answers": [
              "doesn't",
              "does not"
            ],
            "hint": "Nam (he) + phủ định ⇒ dùng doesn't (hoặc does not)."
          },
          {
            "q": "Sorry, I ___ know the answer.",
            "answers": [
              "don't",
              "do not"
            ],
            "hint": "Chủ ngữ là I + phủ định ⇒ dùng don't (hoặc do not)."
          },
          {
            "q": "Does Linh live in Da Nang? — Yes, she ___.",
            "answers": [
              "does"
            ],
            "hint": "Trả lời ngắn khớp với trợ động từ Does ở đầu câu hỏi."
          },
          {
            "q": "My brother ___ (go) to work at seven thirty every day.",
            "answers": [
              "goes"
            ],
            "hint": "Ôn Ngày 9: câu khẳng định với My brother (he) ⇒ go thêm -es thành goes."
          },
          {
            "q": "We have an IT class ___ Tuesday.",
            "answers": [
              "on"
            ],
            "hint": "Ôn Ngày 8: trước các thứ trong tuần dùng giới từ on."
          },
          {
            "q": "My father is ___ engineer at a software company.",
            "answers": [
              "an"
            ],
            "hint": "Ôn Ngày 4: engineer bắt đầu bằng âm nguyên âm /e/ ⇒ dùng an."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d10-bt-trac-nghiem",
        "title": "Trắc nghiệm ngữ pháp & ngữ điệu (có ôn tập)",
        "items": [
          {
            "q": "Chọn câu hỏi ĐÚNG ngữ pháp:",
            "options": [
              "Does she works at FPT?",
              "Does she work at FPT?",
              "Do she work at FPT?",
              "Is she work at FPT?"
            ],
            "correct": 1,
            "why": "Đã có **Does** thì động từ chính phải về nguyên thể (**work**, không thêm **-s**)."
          },
          {
            "q": "Chọn câu hỏi ĐÚNG khi hỏi nghề nghiệp:",
            "options": [
              "Do you are a developer?",
              "Are you a developer?",
              "Does you a developer?",
              "Do you a developer?"
            ],
            "correct": 1,
            "why": "Câu không có động từ thường ⇒ dùng động từ **to be** (**Are you…?**), không dùng **do**."
          },
          {
            "q": "Câu hỏi nào sau đây thường LÊN giọng ↗ ở cuối câu?",
            "options": [
              "Where do you live?",
              "What time does class start?",
              "Do you know the answer?",
              "Who is your teacher?"
            ],
            "correct": 2,
            "why": "**'Do you know the answer?'** là câu hỏi Yes/No nên thường **lên giọng ↗**. Ba câu còn lại là câu hỏi Wh- nên thường xuống giọng ↘."
          },
          {
            "q": "Chọn câu ĐÚNG về giới từ chỉ giờ (ôn Ngày 8):",
            "options": [
              "I get up in six o'clock.",
              "I get up on six o'clock.",
              "I get up at six o'clock.",
              "I get up from six o'clock."
            ],
            "correct": 2,
            "why": "Trước giờ cụ thể luôn dùng **at** (**at six o'clock**)."
          },
          {
            "q": "Chọn câu ĐÚNG về thói quen của ngôi thứ ba số ít (ôn Ngày 9):",
            "options": [
              "She usually have breakfast at seven.",
              "She has usually breakfast at seven.",
              "She usually has breakfast at seven.",
              "She usually having breakfast at seven."
            ],
            "correct": 2,
            "why": "Trạng từ **usually** đứng trước động từ thường, và với **she** thì **have** đổi thành **has**."
          },
          {
            "q": "Chọn cặp a / an ĐÚNG (ôn Ngày 4): 'Minh is ___ university student, and his sister is ___ IT intern.'",
            "options": [
              "an … a",
              "a … an",
              "an … an",
              "a … a"
            ],
            "correct": 1,
            "why": "**university** bắt đầu bằng âm phụ âm **/j/** ⇒ dùng **a**; **IT** đọc **/ˌaɪˈtiː/** bắt đầu bằng âm nguyên âm **/aɪ/** ⇒ dùng **an**."
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d10-bt-ghep",
        "title": "Ghép 5 câu hỏi hoàn chỉnh (bỏ mảnh nhiễu)",
        "items": [
          {
            "vi": "Họ có làm việc vào thứ Bảy không?",
            "chips": [
              "Do",
              "they",
              "work",
              "on",
              "Saturday?",
              "Does",
              "at"
            ],
            "answer": [
              "Do",
              "they",
              "work",
              "on",
              "Saturday?"
            ]
          },
          {
            "vi": "Bạn thường ăn trưa khi nào?",
            "chips": [
              "When",
              "do",
              "you",
              "usually",
              "have",
              "lunch?",
              "does",
              "has"
            ],
            "answer": [
              "When",
              "do",
              "you",
              "usually",
              "have",
              "lunch?"
            ]
          },
          {
            "vi": "Anh ấy đi tuyến xe buýt nào?",
            "chips": [
              "Which",
              "bus",
              "does",
              "he",
              "take?",
              "do",
              "takes"
            ],
            "answer": [
              "Which",
              "bus",
              "does",
              "he",
              "take?"
            ]
          },
          {
            "vi": "Đồng nghiệp của bạn là ai?",
            "chips": [
              "Who",
              "is",
              "your",
              "colleague?",
              "does",
              "are"
            ],
            "answer": [
              "Who",
              "is",
              "your",
              "colleague?"
            ]
          },
          {
            "vi": "Lớp học bắt đầu lúc mấy giờ?",
            "chips": [
              "What",
              "time",
              "does",
              "class",
              "start?",
              "do",
              "starts"
            ],
            "answer": [
              "What",
              "time",
              "does",
              "class",
              "start?"
            ]
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d10-bt-chinh-ta",
        "title": "Nghe chép 5 câu hỏi ngắn",
        "items": [
          {
            "label": "Câu hỏi 1",
            "spell": "Where do you work?",
            "answer": "Where do you work?"
          },
          {
            "label": "Câu hỏi 2",
            "spell": "Does she like coding?",
            "answer": "Does she like coding?"
          },
          {
            "label": "Câu hỏi 3",
            "spell": "When is the meeting?",
            "answer": "When is the meeting?"
          },
          {
            "label": "Câu hỏi 4",
            "spell": "Who is your teacher?",
            "answer": "Who is your teacher?"
          },
          {
            "label": "Câu hỏi 5",
            "spell": "What time do you go home?",
            "answer": "What time do you go home?"
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d10-bt-dich",
        "title": "Dịch Việt → Anh (Ngày 10 & ôn Ngày 4, 8, 9)",
        "kind": "translate",
        "items": [
          {
            "q": "Bạn chơi bóng đá bao lâu một lần?",
            "answers": [
              "How often do you play football?"
            ],
            "hint": "How often + do you + động từ nguyên thể?"
          },
          {
            "q": "Cô ấy không hiểu câu hỏi.",
            "answers": [
              "She doesn't understand the question.",
              "She does not understand the question."
            ],
            "hint": "doesn't + understand (nguyên thể)."
          },
          {
            "q": "Anh ấy bắt đầu làm việc lúc tám giờ.",
            "answers": [
              "He starts work at eight o'clock.",
              "He starts work at 8 o'clock.",
              "He starts work at 8:00.",
              "He starts work at 8.00.",
              "He starts work at eight.",
              "He starts work at 8."
            ],
            "hint": "Ôn Ngày 8 & 9: He starts work + at + giờ."
          },
          {
            "q": "Cô ấy luôn nấu bữa tối vào buổi tối.",
            "answers": [
              "She always cooks dinner in the evening."
            ],
            "hint": "Ôn Ngày 8 & 9: always đứng trước cooks; buổi tối dùng in the evening."
          },
          {
            "q": "Tôi là một sinh viên CNTT và tôi học ở Hà Nội.",
            "answers": [
              "I am an IT student and I study in Hanoi.",
              "I'm an IT student and I study in Hanoi.",
              "I am an IT student, and I study in Hanoi.",
              "I'm an IT student, and I study in Hanoi."
            ],
            "hint": "Ôn Ngày 4: an IT student (IT bắt đầu bằng âm /aɪ/)."
          },
          {
            "q": "Cuộc họp diễn ra vào thứ Sáu lúc chín giờ ba mươi.",
            "answers": [
              "The meeting is on Friday at nine thirty.",
              "The meeting is on Friday at nine-thirty.",
              "The meeting is on Friday at 9:30.",
              "The meeting is on Friday at 9.30.",
              "The meeting's on Friday at nine thirty.",
              "The meeting's on Friday at nine-thirty.",
              "The meeting's on Friday at 9:30.",
              "The meeting's on Friday at 9.30.",
              "The meeting is at nine thirty on Friday.",
              "The meeting is at nine-thirty on Friday.",
              "The meeting is at 9:30 on Friday.",
              "The meeting is at 9.30 on Friday.",
              "The meeting's at nine thirty on Friday.",
              "The meeting's at nine-thirty on Friday.",
              "The meeting's at 9:30 on Friday.",
              "The meeting's at 9.30 on Friday.",
              "The meeting is on Friday at half past nine.",
              "The meeting's on Friday at half past nine.",
              "The meeting is at half past nine on Friday.",
              "The meeting's at half past nine on Friday."
            ],
            "hint": "Ôn Ngày 8: thứ dùng on, giờ dùng at."
          }
        ]
      }
    ]
  }
];
