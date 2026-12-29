/**
 * Tiếng Anh Nền tảng A0 — Ngày 15. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_15: Lesson[] = [
  {
    "id": "a0d15-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: /ɜː/",
    "goal": "Phát âm đúng nguyên âm dài /ɜː/ kiểu Anh-Anh (không nhầm work với walk) và thuộc 16 từ vựng kể chuyện hôm qua, cuối tuần trước.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Trong bài này bạn sẽ học",
        "items": [
          "Cách đặt miệng và lưỡi cho nguyên âm dài **/ɜː/** kiểu Anh-Anh (không uốn lưỡi ra /r/).",
          "Phân biệt các cặp từ rất dễ nhầm: **work – walk**, **word – ward**, **bird – bed**, **first – fast**.",
          "Nhận diện 5 nhóm chữ cái **ir, ur, er, or, ear** cùng đọc là **/ɜː/**.",
          "16 từ vựng nói về quá khứ gần (**yesterday, last weekend, ago, born...**) và cảm xúc (**tired, busy, happy, bored...**)."
        ]
      },
      {
        "t": "h",
        "text": "1. Nguyên âm dài /ɜː/ kiểu Anh-Anh"
      },
      {
        "t": "p",
        "text": "Dấu hai chấm **ː** trong phiên âm IPA có nghĩa là ==nguyên âm dài== (kéo dài hơi khoảng 1 giây, không đọc cụt). Với âm **/ɜː/**, bạn chỉ cần **há miệng vừa phải**, giữ **môi thả lỏng hoàn toàn** (không chu tròn môi, không kéo ngang như đang cười), đặt **lưỡi nằm phẳng ở giữa khoang miệng** rồi phát ra tiếng gần giống chữ **ơ** kéo dài và trầm."
      },
      {
        "t": "p",
        "text": "Điểm cực kỳ quan trọng của tiếng Anh-Anh (British RP): khi thấy chữ **r** sau nguyên âm trong **work /wɜːk/**, **first /fɜːst/**, **learn /lɜːn/**, **turn /tɜːn/**, bạn ==KHÔNG uốn cong đầu lưỡi== lên để phát âm /r/. Chỉ kéo dài nguyên âm **/ɜː/** thật đều rồi chuyển thẳng sang phụ âm cuối."
      },
      {
        "t": "h",
        "text": "2. Một âm /ɜː/ nhưng có tới 5 cách viết chính tả"
      },
      {
        "t": "p",
        "text": "Trong tiếng Anh, chữ viết không đọc giống nhau theo kiểu tiếng Việt. Năm tổ hợp chữ cái **ir, ur, er, or, ear** ở dưới đây đều cùng đọc là **/ɜː/**."
      },
      {
        "t": "table",
        "head": [
          "Chính tả",
          "Ví dụ",
          "IPA (Anh-Anh)",
          "Nghĩa"
        ],
        "rows": [
          [
            "**ir**",
            "first · thirty · birthday",
            "/fɜːst/ · /ˈθɜːti/ · /ˈbɜːθdeɪ/",
            "thứ nhất · số 30 · sinh nhật"
          ],
          [
            "**ur**",
            "turn · Thursday",
            "/tɜːn/ · /ˈθɜːzdeɪ/",
            "rẽ, quay · thứ Năm"
          ],
          [
            "**er**",
            "her",
            "/hɜː/",
            "của cô ấy"
          ],
          [
            "**or** (sau w)",
            "work · word",
            "/wɜːk/ · /wɜːd/",
            "làm việc · từ (vựng)"
          ],
          [
            "**ear**",
            "learn",
            "/lɜːn/",
            "học"
          ]
        ]
      },
      {
        "t": "h",
        "text": "3. Phân biệt cặp tối thiểu (hai từ chỉ khác đúng 1 âm)"
      },
      {
        "t": "p",
        "text": "==Cặp tối thiểu== là hai từ khi phát âm chỉ khác nhau đúng một âm nhưng nghĩa khác hẳn nhau (chữ viết có thể giống hoặc khác nhau). Người Việt hay đọc nhầm **work** (làm việc) thành **walk** (đi bộ) vì lỡ chu tròn môi."
      },
      {
        "t": "table",
        "head": [
          "Từ có /ɜː/ (môi thả lỏng)",
          "IPA",
          "Từ dễ nhầm",
          "IPA",
          "Khác nhau ở đâu?"
        ],
        "rows": [
          [
            "**work** (làm việc)",
            "/wɜːk/",
            "**walk** (đi bộ)",
            "/wɔːk/",
            "/ɜː/ môi thả lỏng · /ɔː/ môi hơi tròn như chữ o"
          ],
          [
            "**word** (từ vựng)",
            "/wɜːd/",
            "**ward** (phường, khu)",
            "/wɔːd/",
            "/ɜː/ môi thả lỏng · /ɔː/ môi hơi tròn"
          ],
          [
            "**bird** (con chim)",
            "/bɜːd/",
            "**bed** (cái giường)",
            "/bed/",
            "/ɜː/ dài ở giữa miệng · /e/ ngắn, miệng hơi mở"
          ],
          [
            "**first** (đầu tiên)",
            "/fɜːst/",
            "**fast** (nhanh)",
            "/fɑːst/",
            "/ɜː/ miệng mở vừa · /ɑː/ mở rộng hàm như chữ a dài"
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi phát âm người Việt hay sai với âm /ɜː/",
        "items": [
          "**Đọc cụt thành chữ ơ ngắn tiếng Việt**: đọc ~~wơk~~ thay vì kéo dài **/wɜːk/**. Hãy kéo dài âm /ɜː/ gấp đôi bình thường khi mới tập.",
          "**Nhầm work với walk**: khi nói trong buổi phỏng vấn IT, nói ~~I walk at a software company~~ (Tôi đi bộ ở công ty phần mềm) thay vì **I work at a software company**. Nhớ: **work** = môi thả lỏng, không chu môi.",
          "**Nhìn chữ o trong work/word rồi đọc thành o**: thấy chữ **o** không có nghĩa là đọc /ɒ/ hay /ɔː/. Sau chữ **w**, cụm **wor-** đọc là **/wɜː-/** (**work** /wɜːk/, **word** /wɜːd/).",
          "**Quên âm cuối**: nhớ bật nhẹ âm cuối **/k/** ở **work**, **/st/** ở **first**, **/n/** ở **learn**, **/d/** ở **word**."
        ]
      },
      {
        "t": "h",
        "text": "4. Từ vựng Ngày 15 (16 từ)"
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "yesterday",
            "pos": "adv",
            "ipa": "/ˈjestədeɪ/",
            "vi": "hôm qua",
            "ex": "I was at home yesterday.",
            "exVi": "Hôm qua tôi ở nhà."
          },
          {
            "w": "last",
            "pos": "adj",
            "ipa": "/lɑːst/",
            "vi": "trước, vừa qua",
            "ex": "I was busy last week.",
            "exVi": "Tuần trước tôi bận.",
            "more": "Các cụm rất hay dùng: **last night** /lɑːst naɪt/ (tối qua), **last week** /lɑːst wiːk/ (tuần trước), **last weekend** /lɑːst ˌwiːkˈend/ (cuối tuần trước). Không thêm giới từ phía trước: không nói ~~in last week~~ hay ~~on last night~~."
          },
          {
            "w": "weekend",
            "pos": "n",
            "ipa": "/ˌwiːkˈend/",
            "vi": "cuối tuần (thứ Bảy và Chủ nhật)",
            "ex": "How was your weekend?",
            "exVi": "Cuối tuần của bạn thế nào?"
          },
          {
            "w": "ago",
            "pos": "adv",
            "ipa": "/əˈɡəʊ/",
            "vi": "cách đây, trước đây",
            "ex": "I was in Hanoi two days ago.",
            "exVi": "Cách đây hai ngày tôi ở Hà Nội.",
            "more": "**ago** luôn đứng SAU khoảng thời gian: **two days ago** (2 ngày trước), **three weeks ago** (3 tuần trước). Không nói ~~ago two days~~."
          },
          {
            "w": "born",
            "pos": "adj",
            "ipa": "/bɔːn/",
            "vi": "được sinh ra",
            "ex": "I was born in 2005.",
            "exVi": "Tôi sinh năm 2005.",
            "more": "Luôn dùng **was born / were born** (phải có **was/were** phía trước). Không nói ~~I born in 2005~~."
          },
          {
            "w": "birthday",
            "pos": "n",
            "ipa": "/ˈbɜːθdeɪ/",
            "vi": "sinh nhật",
            "ex": "Saturday was my birthday.",
            "exVi": "Thứ Bảy là sinh nhật tôi.",
            "more": "Chứa âm trọng tâm **/ɜː/** ở đầu và âm **/θ/** (đặt đầu lưỡi giữa hai hàm răng) ở giữa."
          },
          {
            "w": "tired",
            "pos": "adj",
            "ipa": "/ˈtaɪəd/",
            "vi": "mệt, mệt mỏi",
            "ex": "We were tired last night.",
            "exVi": "Tối qua chúng tôi mệt."
          },
          {
            "w": "busy",
            "pos": "adj",
            "ipa": "/ˈbɪzi/",
            "vi": "bận, bận rộn",
            "ex": "She was busy last week.",
            "exVi": "Tuần trước cô ấy bận.",
            "more": "Chữ **u** trong **busy** đọc là /ɪ/ (như **bi-zi**), không đọc là ~~bu-zi~~."
          },
          {
            "w": "happy",
            "pos": "adj",
            "ipa": "/ˈhæpi/",
            "vi": "vui, hạnh phúc",
            "ex": "My parents were happy.",
            "exVi": "Bố mẹ tôi vui."
          },
          {
            "w": "sad",
            "pos": "adj",
            "ipa": "/sæd/",
            "vi": "buồn",
            "ex": "He was sad yesterday.",
            "exVi": "Hôm qua anh ấy buồn."
          },
          {
            "w": "bored",
            "pos": "adj",
            "ipa": "/bɔːd/",
            "vi": "chán, cảm thấy chán",
            "ex": "I was bored at home.",
            "exVi": "Tôi thấy chán ở nhà.",
            "more": "Phân biệt với **boring** (gây chán): **The meeting was boring** (Cuộc họp chán), còn **I was bored** (Tôi cảm thấy chán)."
          },
          {
            "w": "at home",
            "pos": "phrase",
            "ipa": "/ət ˈhəʊm/",
            "vi": "ở nhà",
            "ex": "I was at home on Sunday.",
            "exVi": "Chủ nhật tôi ở nhà.",
            "more": "Cụm cố định, không thêm **the**: nói **at home**, không nói ~~at the home~~."
          },
          {
            "w": "at work",
            "pos": "phrase",
            "ipa": "/ət ˈwɜːk/",
            "vi": "ở chỗ làm, đang đi làm",
            "ex": "Nam was at work yesterday.",
            "exVi": "Hôm qua Nam ở chỗ làm.",
            "more": "Cụm cố định, không thêm **the**: nói **at work**, không nói ~~at the work~~."
          },
          {
            "w": "free",
            "pos": "adj",
            "ipa": "/friː/",
            "vi": "rảnh, rảnh rỗi",
            "ex": "Were you free yesterday?",
            "exVi": "Hôm qua bạn có rảnh không?"
          },
          {
            "w": "great",
            "pos": "adj",
            "ipa": "/ɡreɪt/",
            "vi": "tuyệt vời, rất tốt",
            "ex": "My weekend was great!",
            "exVi": "Cuối tuần của tôi tuyệt lắm!",
            "more": "Khi muốn trả lời ở mức vừa phải, dùng **OK** /ˌəʊˈkeɪ/ (ổn, bình thường): **It was OK.** (Cũng ổn.)"
          },
          {
            "w": "with",
            "pos": "prep",
            "ipa": "/wɪð/",
            "vi": "với, cùng với",
            "ex": "I was with my family.",
            "exVi": "Tôi ở cùng gia đình.",
            "more": "Âm cuối **/ð/** đặt nhẹ đầu lưỡi giữa hai hàm răng và rung cổ họng (giống đầu từ **this / that**)."
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d15-phat-am",
        "title": "Luyện phát âm /ɜː/ và câu mẫu",
        "note": "Bấm micro đọc to từng dòng. Giữ môi thả lỏng và kéo dài âm /ɜː/ ở work, first, learn, turn, birthday, Thursday.",
        "items": [
          {
            "text": "work",
            "ipa": "wɜːk",
            "vi": "làm việc (môi thả lỏng, /ɜː/ dài)"
          },
          {
            "text": "walk",
            "ipa": "wɔːk",
            "vi": "đi bộ (môi hơi tròn, /ɔː/ dài — phân biệt với work)"
          },
          {
            "text": "first",
            "ipa": "fɜːst",
            "vi": "đầu tiên, thứ nhất (/ɜː/ dài, bật cuối /st/)"
          },
          {
            "text": "fast",
            "ipa": "fɑːst",
            "vi": "nhanh (/ɑː/ mở hàm rộng — phân biệt với first)"
          },
          {
            "text": "learn",
            "ipa": "lɜːn",
            "vi": "học (không uốn lưỡi /r/)"
          },
          {
            "text": "turn",
            "ipa": "tɜːn",
            "vi": "rẽ, quay (chính tả ur đọc /ɜː/)"
          },
          {
            "text": "birthday",
            "ipa": "bɜːθdeɪ",
            "vi": "sinh nhật (/ɜː/ dài + /θ/)"
          },
          {
            "text": "I was at work yesterday.",
            "ipa": "aɪ wɒz æt wɜːk jestədeɪ",
            "vi": "Hôm qua tôi ở chỗ làm."
          },
          {
            "text": "We were tired last weekend.",
            "ipa": "wiː wɜː taɪəd lɑːst wiːkend",
            "vi": "Cuối tuần trước chúng tôi mệt."
          },
          {
            "text": "My first class was on Thursday.",
            "ipa": "maɪ fɜːst klɑːs wɒz ɒn θɜːzdeɪ",
            "vi": "Tiết học đầu tiên của tôi vào thứ Năm."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d15-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: was / were",
    "goal": "Dùng đúng was / were (khẳng định, phủ định, câu hỏi) để kể hôm qua, cuối tuần trước và nói năm sinh, nơi sinh.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Trong bài này bạn sẽ học",
        "items": [
          "Quá khứ của động từ **be**: **I / he / she / it + was** và **you / we / they + were**.",
          "Cách phủ định (**wasn't / weren't**) và đặt câu hỏi (**Was he...? / Were you...? / Where were you...? / How was...?**).",
          "Cách nói năm sinh và nơi sinh: **I was born in 2005 in Hai Phong.** (và cách đọc năm bằng tiếng Anh).",
          "Nghe hiểu hội thoại đồng nghiệp hỏi thăm cuối tuần và luyện ghép câu, dịch câu Việt–Anh."
        ]
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "I / He / She / It + was + ...   |   You / We / They + were + ...",
            "vi": "Câu khẳng định quá khứ của **be** (nói ai ở đâu hoặc cảm thấy thế nào trong quá khứ). ==am / is → was==, ==are → were==.",
            "examples": [
              {
                "en": "I was at home yesterday.",
                "vi": "Hôm qua tôi ở nhà."
              },
              {
                "en": "She was busy last week.",
                "vi": "Tuần trước cô ấy bận."
              },
              {
                "en": "We were tired last weekend.",
                "vi": "Cuối tuần trước chúng tôi mệt."
              }
            ]
          },
          {
            "formula": "S + wasn't (was not) / weren't (were not) + ...",
            "vi": "Câu phủ định quá khứ của **be** (không ở đâu / không cảm thấy thế nào). **S** là chủ ngữ (người hoặc vật được nhắc tới).",
            "examples": [
              {
                "en": "I wasn't at work yesterday.",
                "vi": "Hôm qua tôi không ở chỗ làm."
              },
              {
                "en": "He wasn't free last night.",
                "vi": "Tối qua anh ấy không rảnh."
              },
              {
                "en": "They weren't at the office two days ago.",
                "vi": "Cách đây hai ngày họ không ở văn phòng."
              }
            ]
          },
          {
            "formula": "Was + I / he / she / it + ...?   |   Were + you / we / they + ...?",
            "vi": "Câu hỏi Có/Không (Yes/No) với **was / were**. Trả lời ngắn: **Yes, I was. / No, I wasn't.** hoặc **Yes, they were. / No, they weren't.**",
            "examples": [
              {
                "en": "Were you busy yesterday? — Yes, I was.",
                "vi": "Hôm qua bạn có bận không? — Có."
              },
              {
                "en": "Was he at work last week? — No, he wasn't.",
                "vi": "Tuần trước anh ấy có ở chỗ làm không? — Không."
              },
              {
                "en": "Were they tired last night? — Yes, they were.",
                "vi": "Tối qua họ có mệt không? — Có."
              }
            ]
          },
          {
            "formula": "Where + was / were + S + (thời gian)?   |   How + was / were + S?",
            "vi": "Câu hỏi có từ để hỏi (**Where** = ở đâu, **How** = thế nào). Đảo **was / were** lên ngay sau từ để hỏi.",
            "examples": [
              {
                "en": "Where were you yesterday? — I was at home.",
                "vi": "Hôm qua bạn ở đâu? — Tôi ở nhà."
              },
              {
                "en": "How was your weekend? — It was great!",
                "vi": "Cuối tuần của bạn thế nào? — Tuyệt lắm!"
              },
              {
                "en": "How was the meeting? — It was OK.",
                "vi": "Cuộc họp thế nào? — Cũng ổn. (Hoặc: It was boring. — Chán lắm.)"
              }
            ]
          },
          {
            "formula": "S + was / were + born + in + năm / nơi chốn",
            "vi": "Nói năm sinh và nơi sinh. Cách đọc năm từ 2000 đến 2009 trong tiếng Anh-Anh: **2005 = two thousand and five**, **2004 = two thousand and four**.",
            "examples": [
              {
                "en": "I was born in 2005 in Hai Phong.",
                "vi": "Tôi sinh năm 2005 ở Hải Phòng."
              },
              {
                "en": "My brother was born in 2002.",
                "vi": "Anh trai tôi sinh năm 2002."
              },
              {
                "en": "When were you born? — I was born in 2004 in Da Nang.",
                "vi": "Bạn sinh năm nào? — Tôi sinh năm 2004 ở Đà Nẵng."
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "I / He / She / It + was (wasn't)   |   You / We / They + were (weren't)",
        "vi": "==Quá khứ đơn== dùng cho việc đã xảy ra và kết thúc rồi (có dấu hiệu như **yesterday, last night, last week, last weekend, ... ago**). Hôm nay ta chỉ dùng **was / were** (quá khứ của **be**) đi với nơi chốn (**at home, in Hanoi**), tính từ (**tired, busy, great**), danh từ (**my birthday**) hoặc **born**. Nhớ kỹ: **không đặt was / were trước động từ thường dạng gốc**: ~~I was go~~ (động từ thường ở quá khứ sẽ học ở Ngày 16)."
      },
      {
        "t": "note",
        "title": "Lỗi người Việt rất hay sai với was / were",
        "items": [
          "Nhầm **was** và **were**: ~~I were at home~~ → **I was at home**. ~~She were busy~~ → **She was busy**. (Số ít **I / he / she / it** luôn đi với **was**).",
          "Quên đổi **am / is / are** sang quá khứ khi có **yesterday / last...**: ~~I am tired yesterday~~ → **I was tired yesterday**.",
          "Quên **was / were** trước **born**: ~~I born in 2005~~ → **I was born in 2005**.",
          "Ghép **was / were** với động từ thường: ~~Last week I was go to Hanoi~~ là SAI. Khi nói quá khứ với động từ thường như đi, ăn, học, không thêm **was** phía trước (bạn sẽ học cách chia động từ thường ở Ngày 16)."
        ]
      },
      {
        "t": "dialogue",
        "title": "Hội thoại: Sáng thứ Hai đầu tuần ở công ty phần mềm",
        "lines": [
          {
            "who": "Minh",
            "role": "a",
            "text": "Good morning, Linh! How was your weekend?",
            "vi": "Chào buổi sáng Linh! Cuối tuần của bạn thế nào?"
          },
          {
            "who": "Linh",
            "role": "b",
            "text": "Good morning, Minh! It was great. I was in Hai Phong with my family.",
            "vi": "Chào buổi sáng Minh! Tuyệt lắm. Mình ở Hải Phòng cùng gia đình."
          },
          {
            "who": "Minh",
            "role": "a",
            "text": "Nice! Were your parents happy?",
            "vi": "Hay quá! Bố mẹ bạn có vui không?"
          },
          {
            "who": "Linh",
            "role": "b",
            "text": "Yes, they were! Saturday was my birthday. What about you? How was your weekend?",
            "vi": "Có chứ! Thứ Bảy là sinh nhật mình. Còn bạn thì sao? Cuối tuần của bạn thế nào?"
          },
          {
            "who": "Minh",
            "role": "a",
            "text": "It was OK. I was tired yesterday.",
            "vi": "Cũng ổn. Hôm qua mình hơi mệt."
          },
          {
            "who": "Linh",
            "role": "b",
            "text": "Why? Were you at work on Sunday?",
            "vi": "Sao vậy? Chủ nhật bạn có ở chỗ làm không?"
          },
          {
            "who": "Minh",
            "role": "a",
            "text": "No, I wasn't. I was at home. I was busy on Saturday, and I was tired on Sunday.",
            "vi": "Không. Mình ở nhà. Thứ Bảy mình bận, còn Chủ nhật thì mình mệt."
          },
          {
            "who": "Linh",
            "role": "b",
            "text": "Are you OK today, Minh?",
            "vi": "Hôm nay bạn ổn chứ, Minh?"
          },
          {
            "who": "Minh",
            "role": "a",
            "text": "Yes, I am! Today is a great day. Thank you, Linh.",
            "vi": "Ổn rồi! Hôm nay là một ngày tuyệt vời. Cảm ơn Linh nhé."
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d15-nghe",
        "title": "Bài nghe: Hôm qua ba bạn ở đâu và cảm thấy thế nào?",
        "note": "Nghe 3 người (Nam, Mai, Đức) kể về ngày hôm qua rồi trả lời 5 câu hỏi bên dưới. Nghe lần 1 không nhìn chữ, lần 2 mới mở lời để kiểm tra.",
        "lines": [
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "Hi, I'm Nam. Yesterday was Sunday, and I was at home with my brother.",
            "vi": "Chào, mình là Nam. Hôm qua là Chủ nhật, và mình ở nhà cùng anh/em trai."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "We weren't busy. We were free, and it was a great day.",
            "vi": "Chúng mình không bận. Chúng mình rảnh, và đó là một ngày tuyệt vời."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "I was happy because I wasn't tired.",
            "vi": "Mình thấy vui vì mình không mệt."
          },
          {
            "who": "Mai",
            "voice": "uk-nu",
            "text": "Hello, my name is Mai. Yesterday I wasn't at home.",
            "vi": "Xin chào, tên mình là Mai. Hôm qua mình không ở nhà."
          },
          {
            "who": "Mai",
            "voice": "uk-nu",
            "text": "I was at work in the morning and in the afternoon.",
            "vi": "Mình ở chỗ làm cả buổi sáng và buổi chiều."
          },
          {
            "who": "Mai",
            "voice": "uk-nu",
            "text": "I was busy, and last night I was tired.",
            "vi": "Mình rất bận, và tối qua mình mệt."
          },
          {
            "who": "Duc",
            "voice": "us-nam",
            "text": "Hi, I'm Duc. Two days ago I was in Da Nang, and yesterday I was in Hanoi.",
            "vi": "Chào, mình là Đức. Cách đây hai ngày mình ở Đà Nẵng, còn hôm qua mình ở Hà Nội."
          },
          {
            "who": "Duc",
            "voice": "us-nam",
            "text": "Yesterday afternoon I was in my room at the university.",
            "vi": "Chiều hôm qua mình ở trong phòng tại trường đại học."
          },
          {
            "who": "Duc",
            "voice": "us-nam",
            "text": "My friends weren't at the university. I was bored.",
            "vi": "Bạn bè mình không ở trường đại học. Mình thấy chán."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d15-nghe-hieu",
        "title": "Nghe hiểu: Chọn đáp án đúng",
        "items": [
          {
            "q": "Where was Nam yesterday?",
            "options": [
              "At work",
              "At home",
              "At the university",
              "In Da Nang"
            ],
            "correct": 1,
            "why": "Nam nói: \"Yesterday was Sunday, and I was at home with my brother.\" (Hôm qua Nam ở nhà với anh/em trai)."
          },
          {
            "q": "How was Nam yesterday?",
            "options": [
              "He was busy and tired.",
              "He was sad.",
              "He was free and happy.",
              "He was bored."
            ],
            "correct": 2,
            "why": "Nam nói: \"We were free, and it was a great day. I was happy because I wasn't tired.\""
          },
          {
            "q": "When was Mai at work yesterday?",
            "options": [
              "In the morning and in the afternoon",
              "In the evening",
              "Last night",
              "She wasn't at work"
            ],
            "correct": 0,
            "why": "Mai nói: \"I was at work in the morning and in the afternoon.\" (Cả buổi sáng và buổi chiều)."
          },
          {
            "q": "How was Mai last night?",
            "options": [
              "She was free.",
              "She was happy.",
              "She was bored.",
              "She was tired."
            ],
            "correct": 3,
            "why": "Mai nói: \"I was busy, and last night I was tired.\" (Tối qua Mai mệt)."
          },
          {
            "q": "Why was Duc bored yesterday afternoon?",
            "options": [
              "He was at work.",
              "He was in Da Nang.",
              "His friends weren't at the university.",
              "He was busy."
            ],
            "correct": 2,
            "why": "Đức nói khi ở trường đại học: \"My friends weren't at the university. I was bored.\""
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d15-ghep",
        "title": "Ghép câu đúng thứ tự (có mảnh nhiễu)",
        "items": [
          {
            "vi": "Hôm qua tôi ở nhà.",
            "chips": [
              "I",
              "was",
              "were",
              "at home",
              "yesterday.",
              "am"
            ],
            "answer": [
              "I",
              "was",
              "at home",
              "yesterday."
            ]
          },
          {
            "vi": "Cuối tuần trước chúng tôi mệt.",
            "chips": [
              "We",
              "were",
              "was",
              "tired",
              "last weekend.",
              "are"
            ],
            "answer": [
              "We",
              "were",
              "tired",
              "last weekend."
            ]
          },
          {
            "vi": "Tối qua anh ấy không rảnh.",
            "chips": [
              "He",
              "wasn't",
              "weren't",
              "free",
              "last night.",
              "isn't"
            ],
            "answer": [
              "He",
              "wasn't",
              "free",
              "last night."
            ]
          },
          {
            "vi": "Cuối tuần của bạn thế nào?",
            "chips": [
              "How",
              "was",
              "were",
              "your",
              "weekend?",
              "is"
            ],
            "answer": [
              "How",
              "was",
              "your",
              "weekend?"
            ]
          },
          {
            "vi": "Hôm qua bạn ở đâu?",
            "chips": [
              "Where",
              "were",
              "was",
              "you",
              "yesterday?",
              "are"
            ],
            "answer": [
              "Where",
              "were",
              "you",
              "yesterday?"
            ]
          },
          {
            "vi": "Tôi sinh năm 2005 ở Hải Phòng.",
            "chips": [
              "I",
              "was",
              "born",
              "in 2005",
              "in Hai Phong.",
              "were",
              "am"
            ],
            "answer": [
              "I",
              "was",
              "born",
              "in 2005",
              "in Hai Phong."
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d15-dich",
        "title": "Dịch Việt → Anh (nhớ dấu chấm hoặc dấu hỏi cuối câu)",
        "kind": "translate",
        "grammar": "was / were / wasn't / weren't",
        "items": [
          {
            "q": "Hôm qua tôi ở chỗ làm.",
            "answers": [
              "I was at work yesterday.",
              "Yesterday I was at work.",
              "Yesterday, I was at work."
            ],
            "hint": "was · at work · yesterday"
          },
          {
            "q": "Tuần trước cô ấy không bận.",
            "answers": [
              "She wasn't busy last week.",
              "She was not busy last week.",
              "Last week she wasn't busy.",
              "Last week, she wasn't busy.",
              "Last week she was not busy.",
              "Last week, she was not busy."
            ],
            "hint": "wasn't / was not · busy · last week"
          },
          {
            "q": "Cuối tuần của bạn thế nào?",
            "answers": [
              "How was your weekend?"
            ],
            "hint": "How was ...?"
          },
          {
            "q": "Hôm qua bạn có mệt không?",
            "answers": [
              "Were you tired yesterday?"
            ],
            "hint": "Were you ...?"
          },
          {
            "q": "Tôi sinh năm 2005.",
            "answers": [
              "I was born in 2005.",
              "I was born in two thousand and five."
            ],
            "hint": "was born in ..."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d15-noi",
    "kind": "speaking",
    "title": "Nói: Kể chuyện hôm qua & cuối tuần trước",
    "goal": "Tự tin nói 5–6 câu ngắn về ngày hôm qua và cuối tuần trước của chính bạn chỉ bằng was / were.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu phần Nói",
        "items": [
          "Trả lời trôi chảy 3 câu hỏi nhỏ khi trò chuyện đầu tuần với đồng nghiệp: **Where were you?** (Ở đâu?), **Who were you with?** (Với ai?), **How was it?** (Thế nào?).",
          "Dùng đúng **with** (/wɪð/ = cùng với): **I was with my family / my friends / my colleague.**",
          "Chỉ dùng **was / were** với câu thật ngắn — chưa cần nói các động từ quá khứ phức tạp."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "Yesterday was Sunday. I was at home.",
            "vi": "Hôm qua là Chủ nhật. Tôi ở nhà."
          },
          {
            "en": "I was with my family.",
            "vi": "Tôi ở cùng gia đình. (**with** = với, cùng với)"
          },
          {
            "en": "I wasn't busy. I was free.",
            "vi": "Tôi không bận. Tôi rảnh."
          },
          {
            "en": "My weekend was great. I was happy.",
            "vi": "Cuối tuần của tôi tuyệt lắm. Tôi thấy vui."
          },
          {
            "en": "Last night I was tired, and I wasn't free.",
            "vi": "Tối qua tôi mệt, và tôi không rảnh."
          },
          {
            "en": "I was born in 2005 in Hanoi.",
            "vi": "Tôi sinh năm 2005 ở Hà Nội."
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói hôm nay (không sợ bí từ)",
        "items": [
          "**Nói bằng khung 3 ý siêu dễ**: Ý 1 ở đâu (**I was at home / at work / at the university**), Ý 2 với ai (**I was with my family / my friends**), Ý 3 cảm xúc (**I was happy / tired / free. It was great / OK**).",
          "**Đừng cố dịch động từ tiếng Việt sang quá khứ hôm nay**: nếu muốn kể đã làm gì, hãy chờ Ngày 16 học động từ quá khứ. Hôm nay chỉ dùng **was / were** là đã trả lời đủ ý và hoàn toàn tự nhiên rồi!",
          "**Chú ý câu hỏi với with**: **Who were you with?** = Bạn ở cùng với ai? Đáp gọn: **I was with my brother.** (nhớ âm cuối /ð/ ở **with**).",
          "**Nói chậm và rõ tiếng**: mỗi câu chỉ cần 4–6 từ. Khi nói từ **work** (/wɜːk/), nhớ thả lỏng môi để không biến thành **walk**."
        ]
      },
      {
        "t": "speak",
        "id": "a0d15-luyen-noi",
        "part": "1",
        "questions": [
          "Where were you yesterday?",
          "Who were you with yesterday?",
          "Were you busy yesterday?",
          "How was your weekend?",
          "Were you tired last night?",
          "When were you born?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d15-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 15",
    "goal": "Thành thạo was / were / wasn't / weren't, âm /ɜː/ và ôn chắc hiện tại đơn, do/does, there is/are, giới từ, giờ.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Bài tập hôm nay gồm 25 câu",
        "items": [
          "8 câu điền **was / were / wasn't / weren't** theo đúng chủ ngữ và nghĩa của câu.",
          "6 câu trắc nghiệm (gồm âm **/ɜː/**, **was born** và 4 câu ôn tập ngữ pháp các ngày trước).",
          "5 mục nghe chép (từ vựng Ngày 15, năm sinh, giờ và vị trí phòng).",
          "6 câu dịch Việt → Anh (3 câu Ngày 15 + 3 câu ôn tập hiện tại đơn, **does**, **there is**)."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d15-bt-dien",
        "title": "Phần 1: Điền was, were, wasn't hoặc weren't (8 câu)",
        "kind": "fill",
        "grammar": "was / were / wasn't / weren't",
        "items": [
          {
            "q": "I ___ at home yesterday. I wasn't at work.",
            "answers": [
              "was"
            ],
            "hint": "Câu sau nói tôi không ở chỗ làm ⇒ câu đầu khẳng định với chủ ngữ I"
          },
          {
            "q": "We ___ tired last weekend because we were busy.",
            "answers": [
              "were"
            ],
            "hint": "Câu sau nói vì chúng tôi bận (busy) ⇒ câu đầu khẳng định với chủ ngữ We"
          },
          {
            "q": "She ___ busy last night. She was free.",
            "answers": [
              "wasn't",
              "was not"
            ],
            "hint": "Câu sau nói cô ấy rảnh (free) ⇒ câu đầu phủ định với She"
          },
          {
            "q": "___ you at work two days ago?",
            "answers": [
              "Were",
              "were"
            ],
            "hint": "Câu hỏi quá khứ với chủ ngữ you"
          },
          {
            "q": "My brother ___ born in 2004 in Da Nang.",
            "answers": [
              "was"
            ],
            "hint": "My brother = he (số ít)"
          },
          {
            "q": "They ___ at the office yesterday. They were at home.",
            "answers": [
              "weren't",
              "were not"
            ],
            "hint": "Câu sau nói họ ở nhà ⇒ câu đầu phủ định với They"
          },
          {
            "q": "How ___ your weekend?",
            "answers": [
              "was"
            ],
            "hint": "your weekend = it (số ít)"
          },
          {
            "q": "Was Nam happy yesterday? — No, he ___.",
            "answers": [
              "wasn't",
              "was not"
            ],
            "hint": "Trả lời ngắn phủ định cho câu hỏi Was he...?"
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d15-bt-trac-nghiem",
        "title": "Phần 2: Trắc nghiệm Ngày 15 & Ôn tập (6 câu)",
        "items": [
          {
            "q": "Từ nào có nguyên âm dài /ɜː/ (giống trong từ work)?",
            "options": [
              "first",
              "walk",
              "fast",
              "bed"
            ],
            "correct": 0,
            "why": "**first** đọc là /fɜːst/ (chứa nguyên âm dài /ɜː/). Các từ còn lại: walk /wɔːk/, fast /fɑːst/, bed /bed/."
          },
          {
            "q": "Câu nào ĐÚNG ngữ pháp khi nói về năm sinh?",
            "options": [
              "I born in 2005.",
              "I am born in 2005.",
              "I were born in 2005.",
              "I was born in 2005."
            ],
            "correct": 3,
            "why": "Nói năm sinh ở quá khứ luôn dùng **was born** (với I/he/she/it). ~~I born~~ thiếu was, ~~I am born~~ sai thì, ~~I were~~ sai chủ ngữ."
          },
          {
            "q": "[Ôn tập] Chọn đáp án đúng: Minh ___ at 7 a.m. every day.",
            "options": [
              "get up",
              "gets up",
              "was get up",
              "does gets up"
            ],
            "correct": 1,
            "why": "**every day** (mỗi ngày) dùng thì hiện tại đơn. Chủ ngữ **Minh** (ngôi 3 số ít = he) ⇒ động từ thêm **-s**: **gets up**."
          },
          {
            "q": "[Ôn tập] Chọn đáp án đúng: ___ your sister study IT at FPT University?",
            "options": [
              "Do",
              "Are",
              "Does",
              "Was"
            ],
            "correct": 2,
            "why": "**study** là động từ thường ở hiện tại đơn, chủ ngữ **your sister** (= she, số ít) ⇒ câu hỏi dùng trợ động từ **Does**."
          },
          {
            "q": "[Ôn tập] Chọn đáp án đúng: ___ two monitors on my desk.",
            "options": [
              "There are",
              "There is",
              "Is there",
              "It is"
            ],
            "correct": 0,
            "why": "**two monitors** là danh từ số nhiều (2 cái màn hình) ⇒ dùng **There are**."
          },
          {
            "q": "[Ôn tập] Chọn đáp án đúng: The meeting is ___ Monday ___ 9 a.m.",
            "options": [
              "in / on",
              "on / at",
              "at / on",
              "on / in"
            ],
            "correct": 1,
            "why": "Trước **thứ trong tuần** dùng **on** (**on Monday**); trước **giờ** dùng **at** (**at 9 a.m.**)."
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d15-bt-chep",
        "title": "Phần 3: Nghe chép (5 mục)",
        "items": [
          {
            "label": "Từ chỉ hôm qua (nghe đánh vần từng chữ cái)",
            "spell": "Y, E, S, T, E, R, D, A, Y",
            "answer": "yesterday",
            "alt": [
              "Yesterday"
            ]
          },
          {
            "label": "Năm sinh (nghe cách đọc năm và gõ số)",
            "spell": "two thousand and five",
            "answer": "2005",
            "alt": [
              "two thousand and five"
            ]
          },
          {
            "label": "Câu ngắn với was và từ work",
            "spell": "I was at work yesterday.",
            "answer": "I was at work yesterday.",
            "alt": [
              "I was at work yesterday"
            ]
          },
          {
            "label": "[Ôn tập] Giờ họp (nghe và gõ giờ, ví dụ 8:30)",
            "spell": "nine thirty",
            "answer": "9:30",
            "alt": [
              "nine thirty",
              "09:30"
            ]
          },
          {
            "label": "[Ôn tập] Vị trí căn-tin trong tòa nhà",
            "spell": "The canteen is on the first floor.",
            "answer": "The canteen is on the first floor.",
            "alt": [
              "The canteen is on the first floor"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d15-bt-dich",
        "title": "Phần 4: Dịch Việt → Anh (3 câu mới + 3 câu ôn tập)",
        "kind": "translate",
        "items": [
          {
            "q": "Tối qua tôi mệt.",
            "answers": [
              "I was tired last night.",
              "Last night I was tired.",
              "Last night, I was tired."
            ],
            "hint": "was · tired · last night"
          },
          {
            "q": "Cuối tuần trước chúng tôi không ở văn phòng.",
            "answers": [
              "We weren't at the office last weekend.",
              "We were not at the office last weekend.",
              "Last weekend we weren't at the office.",
              "Last weekend, we weren't at the office.",
              "Last weekend we were not at the office.",
              "Last weekend, we were not at the office.",
              "We weren't in the office last weekend.",
              "We were not in the office last weekend.",
              "Last weekend we weren't in the office.",
              "Last weekend, we weren't in the office.",
              "Last weekend we were not in the office.",
              "Last weekend, we were not in the office."
            ],
            "hint": "weren't / were not · at the office · last weekend"
          },
          {
            "q": "Hôm qua bạn ở cùng với ai?",
            "answers": [
              "Who were you with yesterday?"
            ],
            "hint": "Who were you with ...?"
          },
          {
            "q": "[Ôn tập] Anh ấy đi làm lúc 8 giờ sáng mỗi ngày.",
            "answers": [
              "He goes to work at 8 a.m. every day.",
              "He goes to work at eight a.m. every day.",
              "He goes to work at 8:00 a.m. every day.",
              "He goes to work at 8 o'clock in the morning every day.",
              "He goes to work at eight o'clock in the morning every day.",
              "He goes to work at 8 in the morning every day.",
              "He goes to work at eight in the morning every day.",
              "Every day he goes to work at 8 a.m.",
              "Every day, he goes to work at 8 a.m.",
              "Every day he goes to work at eight a.m.",
              "Every day, he goes to work at eight a.m.",
              "Every day he goes to work at 8:00 a.m.",
              "Every day, he goes to work at 8:00 a.m.",
              "Every day he goes to work at 8 o'clock in the morning.",
              "Every day, he goes to work at 8 o'clock in the morning.",
              "Every day he goes to work at eight o'clock in the morning.",
              "Every day, he goes to work at eight o'clock in the morning.",
              "Every day he goes to work at 8 in the morning.",
              "Every day, he goes to work at 8 in the morning.",
              "Every day he goes to work at eight in the morning.",
              "Every day, he goes to work at eight in the morning."
            ],
            "hint": "goes to work · at 8 a.m. · every day"
          },
          {
            "q": "[Ôn tập] Cô ấy có thích cà phê không?",
            "answers": [
              "Does she like coffee?"
            ],
            "hint": "Does + she + V nguyên thể?"
          },
          {
            "q": "[Ôn tập] Có một chiếc laptop ở trên bàn làm việc.",
            "answers": [
              "There is a laptop on the desk.",
              "There's a laptop on the desk."
            ],
            "hint": "There is · on the desk"
          }
        ]
      }
    ]
  }
];
