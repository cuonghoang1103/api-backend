/**
 * Tiếng Anh Nền tảng A0 — Ngày 2. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_2: Lesson[] = [
  {
    "id": "a0d2-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: số đếm và âm cuối",
    "goal": "Đọc đúng số 0–20 theo chuẩn Anh-Anh, bật rõ âm cuối và thuộc 14 từ vựng về tuổi và số điện thoại.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu phần Âm & từ",
        "items": [
          "Biết **âm cuối** (final consonant) là gì và vì sao người Việt hay nuốt mất âm này.",
          "Đọc chuẩn các số **0–20** với phiên âm Anh-Anh (chú ý nhấn đuôi **-teen** ở số 13–19).",
          "Thuộc **14 từ vựng** dùng để hỏi tuổi, đọc số điện thoại và nhờ người khác nói chậm lại.",
          "Luyện đọc thành tiếng 10 dòng với máy chấm phát âm."
        ]
      },
      {
        "t": "h",
        "text": "1. Trọng tâm phát âm: Âm cuối (Final consonants)"
      },
      {
        "t": "p",
        "text": "**Âm cuối** (tiếng Anh gọi là **final consonant**) là âm phụ âm nằm ở ==vị trí cuối cùng của một từ==. Trong tiếng Việt, ta thường khép miệng chứ không bật hơi ở cuối từ, nên khi sang tiếng Anh người Việt rất dễ nuốt mất âm cuối — khiến người nghe không hiểu bạn đang nói số nào."
      },
      {
        "t": "table",
        "head": [
          "Số",
          "Chữ & IPA Anh-Anh",
          "Lỗi hay đọc sai",
          "Cách bật âm cuối đúng"
        ],
        "rows": [
          [
            "5",
            "**five** /faɪv/",
            "~~phai~~ (mất /v/)",
            "Răng trên chạm nhẹ môi dưới, rung cổ họng tạo âm **/v/** ở cuối."
          ],
          [
            "6",
            "**six** /sɪks/",
            "~~xích~~ (mất /s/)",
            "Bật **/k/** rồi xì nhẹ **/s/** liền nhau thành cụm **/ks/**."
          ],
          [
            "7",
            "**seven** /ˈsevn/",
            "~~se-vờ~~ (mất /n/)",
            "Chạm đầu lưỡi lên lợi trên để kết thúc rõ bằng âm **/n/**."
          ],
          [
            "8",
            "**eight** /eɪt/",
            "~~ây~~ (mất /t/)",
            "Cuối từ đẩy nhẹ đầu lưỡi bật hơi **/t/** (nhẹ thôi, không đọc thành ~~ếch~~)."
          ],
          [
            "9",
            "**nine** /naɪn/",
            "~~nai~~ (mất /n/)",
            "Đặt đầu lưỡi chạm lợi trên ở cuối từ để rõ âm mũi **/n/**."
          ],
          [
            "11",
            "**eleven** /ɪˈlevn/",
            "~~i-le-vờ~~",
            "Nhấn vào **le**, giữ rõ **/v/** rồi khép bằng **/n/**."
          ],
          [
            "12",
            "**twelve** /twelv/",
            "~~tơ-eo~~ (mất /lv/)",
            "Uốn nhẹ lưỡi tạo **/l/** rồi chạm răng trên vào môi dưới bật **/v/**."
          ]
        ]
      },
      {
        "t": "note",
        "title": "Cảnh báo lỗi sai hay nhầm ở số đếm",
        "items": [
          "**five** đọc thành ~~phai~~ (mất /v/) thì người nghe dễ tưởng là **fight** hay **fine** — luôn giữ âm **/v/** cuối.",
          "**three** /θriː/ KHÔNG đọc là ~~tơ-ri~~ hay ~~sơ-ri~~. Âm **/θ/** (học kỹ ở Ngày 3): đặt nhẹ đầu lưỡi giữa hai hàm răng rồi thổi hơi ra.",
          "Trong phiên âm **IPA** (bảng ký hiệu âm thanh quốc tế), dấu **ˈ** đứng trước âm tiết nào thì bạn ==đọc mạnh và rõ âm tiết đó hơn== (gọi là **trọng âm**)."
        ]
      },
      {
        "t": "h",
        "text": "2. Bảng số 0–20 chuẩn Anh-Anh"
      },
      {
        "t": "p",
        "text": "Nhìn kỹ hai cột bên dưới: các số **13–19** đều kết thúc bằng **-teen** và ==nhấn trọng âm vào âm cuối teen== (/tiːn/), còn **20 (twenty)** lại nhấn vào âm đầu."
      },
      {
        "t": "table",
        "head": [
          "Số",
          "Tiếng Anh & IPA",
          "Số",
          "Tiếng Anh & IPA"
        ],
        "rows": [
          [
            "0",
            "**zero** /ˈzɪərəʊ/ (hoặc **oh** /əʊ/)",
            "11",
            "**eleven** /ɪˈlevn/"
          ],
          [
            "1",
            "**one** /wʌn/",
            "12",
            "**twelve** /twelv/"
          ],
          [
            "2",
            "**two** /tuː/",
            "13",
            "**thirteen** /ˌθɜːˈtiːn/"
          ],
          [
            "3",
            "**three** /θriː/",
            "14",
            "**fourteen** /ˌfɔːˈtiːn/"
          ],
          [
            "4",
            "**four** /fɔː/",
            "15",
            "**fifteen** /ˌfɪfˈtiːn/"
          ],
          [
            "5",
            "**five** /faɪv/",
            "16",
            "**sixteen** /ˌsɪksˈtiːn/"
          ],
          [
            "6",
            "**six** /sɪks/",
            "17",
            "**seventeen** /ˌsevnˈtiːn/"
          ],
          [
            "7",
            "**seven** /ˈsevn/",
            "18",
            "**eighteen** /ˌeɪˈtiːn/"
          ],
          [
            "8",
            "**eight** /eɪt/",
            "19",
            "**nineteen** /ˌnaɪnˈtiːn/"
          ],
          [
            "9",
            "**nine** /naɪn/",
            "20",
            "**twenty** /ˈtwenti/"
          ],
          [
            "10",
            "**ten** /ten/",
            "",
            ""
          ]
        ]
      },
      {
        "t": "note",
        "title": "Mẹo nhớ nhanh nhóm số 13–19",
        "items": [
          "Khi đọc riêng từng số (đếm, đọc cuối câu), đuôi **-teen** kéo dài /tiːn/ và đọc mạnh hơn phần đầu (vd: thir-**TEEN**, nine-**TEEN**). Khi đứng ngay trước danh từ, trọng âm hay dời lên đầu (**THIR**teen students) — tạm thời chỉ cần nhớ cách đọc riêng.",
          "Chú ý cách viết dễ nhầm: **thirteen** (không phải ~~threeteen~~), **fifteen** (không phải ~~fiveteen~~), **eighteen** (chỉ có một chữ **t**, không phải ~~eightteen~~)."
        ]
      },
      {
        "t": "h",
        "text": "3. Từ vựng Ngày 2 (14 từ)"
      },
      {
        "t": "p",
        "text": "Ký hiệu loại từ trong bảng: **n** = danh từ (chỉ người/vật/sự việc), **v** = động từ (chỉ hành động), **adj** = tính từ (chỉ tính chất), **adv** = trạng từ (chỉ cách thức/mức độ), **pron** = đại từ (từ thay thế/từ hỏi)."
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "number",
            "pos": "n",
            "ipa": "/ˈnʌmbə/",
            "vi": "con số, số",
            "ex": "Number five, please.",
            "exVi": "Số 5 ạ."
          },
          {
            "w": "phone number",
            "pos": "n",
            "ipa": "/ˈfəʊn ˌnʌmbə/",
            "vi": "số điện thoại",
            "ex": "What's your phone number?",
            "exVi": "Số điện thoại của bạn là gì?"
          },
          {
            "w": "age",
            "pos": "n",
            "ipa": "/eɪdʒ/",
            "vi": "tuổi, độ tuổi",
            "ex": "What's your age?",
            "exVi": "Tuổi của bạn là bao nhiêu?"
          },
          {
            "w": "old",
            "pos": "adj",
            "ipa": "/əʊld/",
            "vi": "tuổi (khi hỏi/nói tuổi); cũ, già",
            "ex": "How old are you?",
            "exVi": "Bạn bao nhiêu tuổi?"
          },
          {
            "w": "year",
            "pos": "n",
            "ipa": "/jɪə/",
            "vi": "năm",
            "ex": "I'm twenty years old.",
            "exVi": "Tôi 20 tuổi.",
            "more": "Số nhiều (từ 2 năm trở lên) thêm **s**: **years** /jɪəz/."
          },
          {
            "w": "how",
            "pos": "adv",
            "ipa": "/haʊ/",
            "vi": "như thế nào; bao nhiêu (trong 'How old…?')",
            "ex": "How old are you?",
            "exVi": "Bạn bao nhiêu tuổi?"
          },
          {
            "w": "what",
            "pos": "pron",
            "ipa": "/wɒt/",
            "vi": "cái gì, gì",
            "ex": "What's your name?",
            "exVi": "Tên của bạn là gì?"
          },
          {
            "w": "zero",
            "pos": "n",
            "ipa": "/ˈzɪərəʊ/",
            "vi": "số 0",
            "ex": "Zero, one, two, three.",
            "exVi": "Không, một, hai, ba."
          },
          {
            "w": "oh",
            "pos": "n",
            "ipa": "/əʊ/",
            "vi": "số 0 (cách đọc phổ biến khi đọc số điện thoại)",
            "ex": "Oh nine one two.",
            "exVi": "0912."
          },
          {
            "w": "double",
            "pos": "adj",
            "ipa": "/ˈdʌbl/",
            "vi": "gấp đôi, hai số giống nhau liên tiếp",
            "ex": "Double five.",
            "exVi": "Hai số năm (55).",
            "more": "Dùng khi đọc số điện thoại hoặc mã số: **double eight** = 88, **double zero** = 00."
          },
          {
            "w": "say",
            "pos": "v",
            "ipa": "/seɪ/",
            "vi": "nói",
            "ex": "Can you say that again?",
            "exVi": "Bạn có thể nói lại điều đó không?"
          },
          {
            "w": "again",
            "pos": "adv",
            "ipa": "/əˈɡen/",
            "vi": "một lần nữa, lại",
            "ex": "Can you say that again, please?",
            "exVi": "Bạn nói lại giúp mình được không?"
          },
          {
            "w": "slowly",
            "pos": "adv",
            "ipa": "/ˈsləʊli/",
            "vi": "một cách chậm rãi, chậm lại",
            "ex": "More slowly, please.",
            "exVi": "Làm ơn nói chậm hơn ạ.",
            "more": "**more slowly** = chậm hơn. Câu đầy đủ, lịch sự: **Could you speak more slowly, please?**"
          },
          {
            "w": "student",
            "pos": "n",
            "ipa": "/ˈstjuːdnt/",
            "vi": "sinh viên, học sinh",
            "ex": "What's your student number?",
            "exVi": "Mã số sinh viên của bạn là gì?"
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d2-phat-am",
        "title": "Luyện phát âm số đếm & âm cuối",
        "note": "Đọc chậm, rõ từng từ và ==bật nhẹ âm cuối== ở five (/v/), six (/ks/), eight (/t/), nine (/n/), twelve (/lv/).",
        "items": [
          {
            "text": "eight five six nine",
            "ipa": "eɪt faɪv sɪks naɪn",
            "vi": "8, 5, 6, 9 — giữ rõ âm cuối /t/, /v/, /ks/, /n/."
          },
          {
            "text": "three seven eleven twelve",
            "ipa": "θriː sevn ɪlevn twelv",
            "vi": "3, 7, 11, 12 — chú ý âm /θ/ và âm cuối /n/, /v/."
          },
          {
            "text": "thirteen fourteen fifteen sixteen",
            "ipa": "θɜːtiːn fɔːtiːn fɪftiːn sɪkstiːn",
            "vi": "13, 14, 15, 16 — nhấn mạnh vào đuôi teen."
          },
          {
            "text": "seventeen eighteen nineteen twenty",
            "ipa": "sevntiːn eɪtiːn naɪntiːn twenti",
            "vi": "17, 18, 19, 20 — chú ý twenty nhấn âm đầu."
          },
          {
            "text": "How old are you?",
            "ipa": "haʊ əʊld ɑː juː",
            "vi": "Bạn bao nhiêu tuổi?"
          },
          {
            "text": "I'm nineteen years old.",
            "ipa": "aɪm naɪntiːn jɪəz əʊld",
            "vi": "Tôi 19 tuổi."
          },
          {
            "text": "What's your phone number?",
            "ipa": "wɒts jɔː fəʊn nʌmbə",
            "vi": "Số điện thoại của bạn là gì?"
          },
          {
            "text": "My phone number is zero nine one two.",
            "ipa": "maɪ fəʊn nʌmbə ɪz zɪərəʊ naɪn wʌn tuː",
            "vi": "Số điện thoại của tôi là 0912."
          },
          {
            "text": "It's oh nine double five, three six.",
            "ipa": "ɪts əʊ naɪn dʌbl faɪv θriː sɪks",
            "vi": "Là 0955 36."
          },
          {
            "text": "Sorry, more slowly, please.",
            "ipa": "sɒri mɔː sləʊli pliːz",
            "vi": "Xin lỗi, làm ơn nói chậm hơn ạ."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d2-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: hỏi tuổi và số điện thoại",
    "goal": "Hỏi và trả lời tuổi, đọc số điện thoại rõ ràng và nhờ người đối diện nói lại chậm khi đi học hoặc làm thủ tục thực tập.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu phần Mẫu câu & hội thoại",
        "items": [
          "Hỏi và nói tuổi bằng **How old are you?** — **I'm / You're / He's / She's + [số]**.",
          "Tránh 2 lỗi kinh điển của người Việt: ~~I have twenty years old~~ và ~~I'm twenty year old~~.",
          "Hỏi và đọc số điện thoại theo cụm với **oh** và **double**.",
          "Dùng được 2 câu cứu nguy khi nghe không kịp: **Can you say that again, please?** và **Sorry, more slowly, please.**"
        ]
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "How old are you? — I'm + [số] (+ years old).",
            "vi": "Hỏi tuổi người đối diện và trả lời tuổi mình. Có thể nói gọn chỉ số, hoặc thêm **years old** (luôn có **s** từ 2 tuổi trở lên).",
            "examples": [
              {
                "en": "How old are you? — I'm twenty.",
                "vi": "Bạn bao nhiêu tuổi? — Tôi 20 tuổi."
              },
              {
                "en": "How old are you? — I'm nineteen years old.",
                "vi": "Bạn bao nhiêu tuổi? — Tôi 19 tuổi."
              },
              {
                "en": "I'm eighteen years old.",
                "vi": "Tôi 18 tuổi."
              }
            ]
          },
          {
            "formula": "I'm / You're / He's / She's + [số] (+ years old).",
            "vi": "Chủ ngữ (**S — Subject**, người được nói tới) là **I** (tôi), **You** (bạn), **He** (anh ấy), **She** (cô ấy), ghép với động từ **am / are / is** (sẽ học kỹ ở ngày sau) và viết tắt thành **I'm / You're / He's / She's**.",
            "examples": [
              {
                "en": "You're nineteen.",
                "vi": "Bạn 19 tuổi."
              },
              {
                "en": "He's twenty years old.",
                "vi": "Anh ấy 20 tuổi."
              },
              {
                "en": "She's eighteen years old.",
                "vi": "Cô ấy 18 tuổi."
              }
            ]
          },
          {
            "formula": "What's your phone number? — It's + [từng chữ số].",
            "vi": "Hỏi và đọc số điện thoại. Đọc từng số một, ngắt thành 3 cụm (4 số – 3 số – 3 số). Số 0 đọc là **oh** hoặc **zero**; hai số giống nhau đọc là **double + [số]**.",
            "examples": [
              {
                "en": "What's your phone number? — It's 0912 345 678. (oh nine one two, three four five, six seven eight)",
                "vi": "Số điện thoại của bạn là gì? — Là 0912 345 678."
              },
              {
                "en": "My phone number is 0955 123 456. (oh nine double five, one two three, four five six)",
                "vi": "Số điện thoại của tôi là 0955 123 456."
              },
              {
                "en": "It's 0908 776 120. (oh nine oh eight, double seven six, one two oh)",
                "vi": "Là 0908 776 120."
              }
            ]
          },
          {
            "formula": "Can you say that again, please? / Sorry, more slowly, please.",
            "vi": "Hai cụm cố định (học thuộc nguyên câu) dùng ngay khi nghe chưa rõ. Thêm **please** cuối câu để lịch sự với thầy cô, đồng nghiệp và nhà tuyển dụng.",
            "examples": [
              {
                "en": "Can you say that again, please?",
                "vi": "Bạn có thể nói lại điều đó được không ạ?"
              },
              {
                "en": "Sorry, more slowly, please.",
                "vi": "Xin lỗi, làm ơn nói chậm hơn ạ."
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "I'm / You're / He's / She's + [số] (+ years old)",
        "vi": "Nói tuổi trong tiếng Anh dùng ==I'm / You're / He's / She's==, KHÔNG dùng 'have' (có). Nếu thêm **years old** cho tuổi từ 2 trở lên, bắt buộc giữ chữ **s** ở **years**."
      },
      {
        "t": "note",
        "title": "Lỗi sai cần tránh khi nói tuổi và số điện thoại",
        "items": [
          "~~I have twenty years old.~~ → **Đúng:** **I'm twenty years old.** (hoặc ngắn gọn: **I'm twenty.**).",
          "~~I'm twenty year old.~~ → **Đúng:** **I'm twenty years old.** (thiếu **s** ở **years** là sai ngữ pháp).",
          "~~I'm twenty years.~~ → **Đúng:** **I'm twenty.** hoặc **I'm twenty years old.** (đã dùng **years** thì phải có **old**).",
          "Không đọc số điện thoại gộp 2 chữ số kiểu tiếng Việt (vd 12 trong số điện thoại đọc là **one two**, không đọc ~~twelve~~)."
        ]
      },
      {
        "t": "dialogue",
        "title": "Hội thoại: Làm thủ tục ngày đầu thực tập ở phòng nhân sự (HR)",
        "lines": [
          {
            "who": "Ms. Lan (HR)",
            "role": "a",
            "text": "Good morning! What's your name?",
            "vi": "Chào buổi sáng! Tên em là gì?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Good morning. My name is Minh.",
            "vi": "Em chào chị. Tên em là Minh ạ."
          },
          {
            "who": "Ms. Lan (HR)",
            "role": "a",
            "text": "Nice to meet you, Minh. How old are you?",
            "vi": "Rất vui được gặp em, Minh. Em bao nhiêu tuổi?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Nice to meet you too. I'm twenty years old.",
            "vi": "Em cũng rất vui được gặp chị. Em 20 tuổi ạ."
          },
          {
            "who": "Ms. Lan (HR)",
            "role": "a",
            "text": "Thank you. What's your phone number?",
            "vi": "Cảm ơn em. Số điện thoại của em là gì?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "It's oh nine one two, three four five, six seven eight.",
            "vi": "Là 0912 345 678 ạ."
          },
          {
            "who": "Ms. Lan (HR)",
            "role": "a",
            "text": "Sorry, can you say that again, please? More slowly, please.",
            "vi": "Xin lỗi, em có thể nói lại được không? Nói chậm giúp chị nhé."
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Zero nine one two, three four five, six seven eight.",
            "vi": "0912 345 678 ạ."
          },
          {
            "who": "Ms. Lan (HR)",
            "role": "a",
            "text": "Thank you, Minh!",
            "vi": "Cảm ơn Minh nhé!"
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d2-nghe",
        "title": "Bài nghe: Ghi danh sách nhóm học IT ở trường FPT",
        "note": "Nghe kỹ 2 độ tuổi và 3 số điện thoại (lấy giấy nháp ghi lại từng số khi nghe rồi làm trắc nghiệm bên dưới).",
        "lines": [
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "Hello, An! How old are you?",
            "vi": "Chào An! Bạn bao nhiêu tuổi?"
          },
          {
            "who": "An",
            "voice": "uk-nu",
            "text": "Hi, Nam. I'm nineteen years old.",
            "vi": "Chào Nam. Mình 19 tuổi."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "What's your phone number?",
            "vi": "Số điện thoại của bạn là gì?"
          },
          {
            "who": "An",
            "voice": "uk-nu",
            "text": "It's oh nine double eight, four one two, three oh five.",
            "vi": "Là 0988 412 305."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "Thank you. Hi, Linh! How old are you?",
            "vi": "Cảm ơn bạn. Chào Linh! Bạn bao nhiêu tuổi?"
          },
          {
            "who": "Linh",
            "voice": "us-nu",
            "text": "Hello! I'm twenty. My phone number is zero nine one five, seven oh six, eight two nine.",
            "vi": "Chào bạn! Mình 20 tuổi. Số điện thoại của mình là 0915 706 829."
          },
          {
            "who": "An",
            "voice": "uk-nu",
            "text": "Nam, what's your phone number?",
            "vi": "Nam ơi, số điện thoại của bạn là gì?"
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "My phone number is oh nine double three, six one four, two seven zero.",
            "vi": "Số điện thoại của mình là 0933 614 270."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d2-nghe-hieu",
        "title": "Nghe hiểu: Chọn đúng tuổi và số điện thoại",
        "items": [
          {
            "q": "An bao nhiêu tuổi?",
            "options": [
              "18",
              "19",
              "20",
              "17"
            ],
            "correct": 1,
            "why": "An nói: 'I'm nineteen years old.' — **nineteen** là 19."
          },
          {
            "q": "Số điện thoại của An là số nào?",
            "options": [
              "0988 412 305",
              "0988 421 305",
              "0908 412 305",
              "0988 412 350"
            ],
            "correct": 0,
            "why": "An đọc: 'oh nine double eight, four one two, three oh five' → **oh** = 0, **double eight** = 88 → **0988 412 305**."
          },
          {
            "q": "Linh bao nhiêu tuổi?",
            "options": [
              "12",
              "19",
              "20",
              "18"
            ],
            "correct": 2,
            "why": "Linh nói: 'I'm twenty.' — **twenty** là 20."
          },
          {
            "q": "Số điện thoại của Linh là số nào?",
            "options": [
              "0915 760 829",
              "0951 706 829",
              "0915 706 892",
              "0915 706 829"
            ],
            "correct": 3,
            "why": "Linh đọc: 'zero nine one five, seven oh six, eight two nine' → **0915 706 829**."
          },
          {
            "q": "Số điện thoại của Nam là số nào?",
            "options": [
              "0930 614 270",
              "0933 614 270",
              "0933 641 270",
              "0933 614 207"
            ],
            "correct": 1,
            "why": "Nam đọc: 'oh nine double three, six one four, two seven zero' → **double three** = 33 → **0933 614 270**."
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d2-ghep",
        "title": "Ghép từ thành câu đúng (bỏ mảnh thừa)",
        "items": [
          {
            "vi": "Bạn bao nhiêu tuổi?",
            "chips": [
              "How",
              "old",
              "are",
              "you?",
              "is",
              "what"
            ],
            "answer": [
              "How",
              "old",
              "are",
              "you?"
            ]
          },
          {
            "vi": "Tôi 20 tuổi.",
            "chips": [
              "I'm",
              "twenty",
              "years",
              "old.",
              "have",
              "year"
            ],
            "answer": [
              "I'm",
              "twenty",
              "years",
              "old."
            ]
          },
          {
            "vi": "Anh ấy 19 tuổi.",
            "chips": [
              "He's",
              "nineteen",
              "years",
              "old.",
              "She's",
              "year"
            ],
            "answer": [
              "He's",
              "nineteen",
              "years",
              "old."
            ]
          },
          {
            "vi": "Số điện thoại của bạn là gì?",
            "chips": [
              "What's",
              "your",
              "phone",
              "number?",
              "How",
              "my"
            ],
            "answer": [
              "What's",
              "your",
              "phone",
              "number?"
            ]
          },
          {
            "vi": "Bạn có thể nói lại điều đó được không ạ?",
            "chips": [
              "Can",
              "you",
              "say",
              "that",
              "again,",
              "please?",
              "spell"
            ],
            "answer": [
              "Can",
              "you",
              "say",
              "that",
              "again,",
              "please?"
            ]
          },
          {
            "vi": "Xin lỗi, làm ơn nói chậm hơn ạ.",
            "chips": [
              "Sorry,",
              "more",
              "slowly,",
              "please.",
              "again,"
            ],
            "answer": [
              "Sorry,",
              "more",
              "slowly,",
              "please."
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d2-dich",
        "title": "Dịch Việt → Anh (5 câu)",
        "kind": "translate",
        "grammar": "Dùng đúng mẫu câu hỏi/nói tuổi, hỏi số điện thoại và nhờ nói chậm.",
        "items": [
          {
            "q": "Bạn bao nhiêu tuổi?",
            "answers": [
              "How old are you?"
            ],
            "hint": "Mẫu hỏi tuổi: How old are you?"
          },
          {
            "q": "Tôi 19 tuổi.",
            "answers": [
              "I'm nineteen.",
              "I am nineteen.",
              "I'm nineteen years old.",
              "I am nineteen years old.",
              "I'm 19.",
              "I am 19.",
              "I'm 19 years old.",
              "I am 19 years old."
            ],
            "hint": "Dùng I'm (không dùng have). 19 = nineteen."
          },
          {
            "q": "Cô ấy 20 tuổi.",
            "answers": [
              "She's twenty.",
              "She is twenty.",
              "She's twenty years old.",
              "She is twenty years old.",
              "She's 20.",
              "She is 20.",
              "She's 20 years old.",
              "She is 20 years old."
            ],
            "hint": "Cô ấy = She (khi nói tuổi dùng She's / She is); 20 = twenty."
          },
          {
            "q": "Số điện thoại của bạn là gì?",
            "answers": [
              "What's your phone number?",
              "What is your phone number?"
            ],
            "hint": "phone number = số điện thoại."
          },
          {
            "q": "Xin lỗi, làm ơn nói chậm hơn ạ.",
            "answers": [
              "Sorry, more slowly, please.",
              "Sorry, more slowly please.",
              "Sorry. More slowly, please.",
              "Sorry. More slowly please.",
              "Sorry! More slowly, please.",
              "Sorry! More slowly please."
            ],
            "hint": "Dùng cụm: Sorry, more slowly, please."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d2-noi",
    "kind": "speaking",
    "title": "Nói: tự tin nói tuổi và số điện thoại",
    "goal": "Tự nói trôi chảy tên, tuổi, một số điện thoại (có thể dùng số giả) và nhờ người khác nhắc lại chậm.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Trước khi bấm mic nói",
        "items": [
          "Đọc to các câu mẫu bên dưới 1 lượt cho quen miệng (riêng ở câu hỏi 5 khi bấm mic, bạn hãy đọc chậm lại số điện thoại của mình).",
          "Dùng **số điện thoại giả** (ví dụ: **0912 345 678** hoặc **0955 123 456**) để luyện thoải mái.",
          "Tập trung giữ rõ **âm cuối** ở **five, six, eight, nine, years old**.",
          "Trả lời 5 câu hỏi ngắn như đang làm thủ tục thực tập ở công ty phần mềm."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "Hello! My name is Huy. I'm nineteen years old.",
            "vi": "Xin chào! Tên mình là Huy. Mình 19 tuổi."
          },
          {
            "en": "I'm twenty.",
            "vi": "Mình 20 tuổi."
          },
          {
            "en": "My phone number is oh nine one two, three four five, six seven eight.",
            "vi": "Số điện thoại của mình là 0912 345 678."
          },
          {
            "en": "It's zero nine double five, one two three, four five six.",
            "vi": "Là 0955 123 456."
          },
          {
            "en": "Sorry, can you say that again, please? More slowly, please.",
            "vi": "Xin lỗi, bạn có thể nói lại điều đó được không? Nói chậm thôi ạ."
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói — đừng sợ nói chậm",
        "items": [
          "**Nói chậm là lợi thế:** Người nghe thà nghe bạn đọc chậm 3 cụm số rõ ràng còn hơn đọc nhanh mà nuốt hết âm cuối.",
          "**Chia số điện thoại thành 3 nhịp:** 4 số — nghỉ 1 giây — 3 số — nghỉ 1 giây — 3 số (vd: **oh nine one two** … **three four five** … **six seven eight**).",
          "**Đừng ngại nói số giả** khi luyện nói trên web — mục tiêu là miệng quen bật âm **five /v/, six /ks/, eight /t/, nine /n/**.",
          "Nếu lỡ quên số giữa chừng, cứ mỉm cười nói **Sorry!** rồi đọc lại từ đầu — hoàn toàn tự nhiên trong giao tiếp thật."
        ]
      },
      {
        "t": "speak",
        "id": "a0d2-luyen-noi",
        "part": "1",
        "questions": [
          "Hello! What's your name?",
          "How do you spell that?",
          "How old are you?",
          "What's your phone number?",
          "Sorry, can you say that again, please? More slowly, please."
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d2-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 2",
    "goal": "Củng cố 25 câu tổng hợp về số đếm, tuổi, số điện thoại của Ngày 2 và ôn chắc kiến thức chào hỏi, đánh vần của Ngày 1.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Cấu trúc bài tập (25 câu)",
        "items": [
          "Điền từ còn thiếu (8 câu) — gồm cả bài ôn Ngày 1 và Ngày 2.",
          "Trắc nghiệm ngữ pháp, phát âm và tình huống (6 câu).",
          "Nghe chép đánh vần tên, số điện thoại và tuổi (5 mục).",
          "Dịch câu Việt → Anh (6 câu) — kiểm tra phản xạ viết đúng chính tả."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d2-bt-dien",
        "title": "1. Điền từ vào chỗ trống (8 câu)",
        "kind": "fill",
        "grammar": "Điền đúng 1 từ tiếng Anh vào chỗ trống.",
        "items": [
          {
            "q": "Good ___, Ms. Lan! (Chào buổi sáng)",
            "answers": [
              "morning"
            ],
            "hint": "Ôn Ngày 1: buổi sáng."
          },
          {
            "q": "Nice to ___ you.",
            "answers": [
              "meet"
            ],
            "hint": "Ôn Ngày 1: rất vui được gặp bạn."
          },
          {
            "q": "How do you ___ that? (Bạn đánh vần từ đó thế nào?)",
            "answers": [
              "spell"
            ],
            "hint": "Ôn Ngày 1: đánh vần."
          },
          {
            "q": "How ___ are you?",
            "answers": [
              "old"
            ],
            "hint": "Mẫu câu hỏi tuổi."
          },
          {
            "q": "I'm twenty ___ old.",
            "answers": [
              "years"
            ],
            "hint": "Số nhiều của year (nhớ thêm s)."
          },
          {
            "q": "What's your phone ___?",
            "answers": [
              "number"
            ],
            "hint": "Số điện thoại = phone ___."
          },
          {
            "q": "Can you ___ that again, please? (Bạn có thể nói lại điều đó được không ạ?)",
            "answers": [
              "say"
            ],
            "hint": "Động từ 'nói'."
          },
          {
            "q": "Sorry, more ___, please. (Xin lỗi, làm ơn nói chậm hơn ạ.)",
            "answers": [
              "slowly"
            ],
            "hint": "Trạng từ 'chậm rãi'."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d2-bt-trac-nghiem",
        "title": "2. Trắc nghiệm tổng hợp (6 câu)",
        "items": [
          {
            "q": "(Ôn Ngày 1) Ngày đầu thực tập ở công ty phần mềm, anh hướng dẫn nói: 'Nice to meet you!' — Bạn đáp lại câu nào tự nhiên nhất?",
            "options": [
              "Goodbye!",
              "Nice to meet you too!",
              "How do you spell that?",
              "I'm twenty."
            ],
            "correct": 1,
            "why": "Khi ai đó nói 'Nice to meet you!' (Rất vui được gặp bạn), câu đáp chuẩn là **Nice to meet you too!** (Em cũng rất vui được gặp anh!)."
          },
          {
            "q": "(Ôn Ngày 1) Chữ cái nào trong bảng chữ cái tiếng Anh đọc là /dʒiː/?",
            "options": [
              "D",
              "J",
              "G",
              "C"
            ],
            "correct": 2,
            "why": "**G** đọc là /dʒiː/. Còn D là /diː/, J là /dʒeɪ/, C là /siː/."
          },
          {
            "q": "Câu nào ĐÚNG ngữ pháp để nói 'Tôi 19 tuổi'?",
            "options": [
              "I have nineteen years old.",
              "I'm nineteen year old.",
              "I'm nineteen years old.",
              "I'm nineteen years."
            ],
            "correct": 2,
            "why": "Nói tuổi phải dùng **I'm** (không dùng ~~have~~), và 19 tuổi là số nhiều nên bắt buộc là **years old** → **I'm nineteen years old.**"
          },
          {
            "q": "Số 8 (eight) có phiên âm Anh-Anh đúng là gì?",
            "options": [
              "/eɪ/",
              "/eɪt/",
              "/et/",
              "/aɪt/"
            ],
            "correct": 1,
            "why": "**eight** có phiên âm /eɪt/ — nhớ bật nhẹ âm cuối **/t/**, không đọc thành ~~ây~~ /eɪ/."
          },
          {
            "q": "Khi đọc số điện thoại, cụm 'double six' nghĩa là gì?",
            "options": [
              "06",
              "60",
              "66",
              "16"
            ],
            "correct": 2,
            "why": "**double** nghĩa là hai số giống nhau đứng liền nhau → **double six** = **66**."
          },
          {
            "q": "Nhóm số 13–19 (thirteen đến nineteen) nhấn trọng âm ở đâu?",
            "options": [
              "Nhấn vào âm tiết đầu",
              "Nhấn vào đuôi 'teen'",
              "Đọc bằng nhau không nhấn",
              "Nuốt bỏ đuôi 'teen'"
            ],
            "correct": 1,
            "why": "Các số 13–19 nhấn mạnh vào đuôi **/ˈtiːn/** (vd: /ˌθɜːˈtiːn/, /ˌnaɪnˈtiːn/). Riêng **twenty** /ˈtwenti/ nhấn vào âm đầu."
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d2-bt-chep",
        "title": "3. Nghe chép: đánh vần tên, số điện thoại và tuổi (5 mục)",
        "items": [
          {
            "label": "Ôn Ngày 1 — Nghe đánh vần tên (4 chữ cái)",
            "spell": "M, I, N, H",
            "answer": "MINH",
            "alt": [
              "minh",
              "Minh"
            ]
          },
          {
            "label": "Ôn Ngày 1 — Nghe đánh vần tên (4 chữ cái)",
            "spell": "L, I, N, H",
            "answer": "LINH",
            "alt": [
              "linh",
              "Linh"
            ]
          },
          {
            "label": "Số điện thoại 1 (gõ dãy 10 chữ số)",
            "spell": "oh nine eight seven, six five four, three two one",
            "answer": "0987654321",
            "alt": [
              "0987 654 321"
            ]
          },
          {
            "label": "Số điện thoại 2 (chú ý từ double, gõ 10 chữ số)",
            "spell": "zero nine double five, one two zero, eight three four",
            "answer": "0955120834",
            "alt": [
              "0955 120 834"
            ]
          },
          {
            "label": "Nghe câu nói tuổi và gõ số tuổi (bằng chữ số)",
            "spell": "I'm eighteen years old.",
            "answer": "18",
            "alt": [
              "eighteen",
              "18 years old",
              "I'm eighteen years old."
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d2-bt-dich",
        "title": "4. Dịch Việt → Anh (6 câu)",
        "kind": "translate",
        "grammar": "Kết hợp ôn Ngày 1 (3 câu đầu) và Ngày 2 (3 câu sau). Nhớ viết hoa đầu câu và đặt dấu chấm hoặc dấu hỏi cuối câu.",
        "items": [
          {
            "q": "Xin chào! Tên tôi là Nam.",
            "answers": [
              "Hello! My name is Nam.",
              "Hello! My name's Nam.",
              "Hi! My name is Nam.",
              "Hi! My name's Nam.",
              "Hello, my name is Nam.",
              "Hello, my name's Nam.",
              "Hi, my name is Nam.",
              "Hi, my name's Nam.",
              "Hello. My name is Nam.",
              "Hello. My name's Nam.",
              "Hi. My name is Nam.",
              "Hi. My name's Nam."
            ],
            "hint": "Ôn Ngày 1: Hello! My name is..."
          },
          {
            "q": "Tên của bạn là gì?",
            "answers": [
              "What's your name?",
              "What is your name?"
            ],
            "hint": "Ôn Ngày 1: What's your name?"
          },
          {
            "q": "Cảm ơn bạn. Tạm biệt!",
            "answers": [
              "Thank you. Goodbye!",
              "Thank you. Goodbye.",
              "Thank you! Goodbye!",
              "Thank you! Goodbye.",
              "Thank you. Bye!",
              "Thank you. Bye.",
              "Thank you! Bye!",
              "Thank you! Bye."
            ],
            "hint": "Ôn Ngày 1: Thank you. Goodbye!"
          },
          {
            "q": "Anh ấy 20 tuổi.",
            "answers": [
              "He's twenty.",
              "He is twenty.",
              "He's twenty years old.",
              "He is twenty years old.",
              "He's 20.",
              "He is 20.",
              "He's 20 years old.",
              "He is 20 years old."
            ],
            "hint": "Anh ấy = He (khi nói tuổi dùng He's / He is); 20 = twenty."
          },
          {
            "q": "Bạn có thể nói lại điều đó được không ạ?",
            "answers": [
              "Can you say that again, please?",
              "Can you say that again please?"
            ],
            "hint": "Mẫu câu nhờ nói lại: Can you say that again, please?"
          },
          {
            "q": "Tôi 18 tuổi.",
            "answers": [
              "I'm eighteen.",
              "I am eighteen.",
              "I'm eighteen years old.",
              "I am eighteen years old.",
              "I'm 18.",
              "I am 18.",
              "I'm 18 years old.",
              "I am 18 years old."
            ],
            "hint": "18 = eighteen. Không dùng have."
          }
        ]
      }
    ]
  }
];
