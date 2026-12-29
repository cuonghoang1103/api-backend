/**
 * Tiếng Anh Nền tảng A0 — Ngày 13. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_13: Lesson[] = [
  {
    "id": "a0d13-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: nối âm phụ âm + nguyên âm",
    "goal": "Học xong bài này, bạn nhận ra và đọc được nối âm phụ âm + nguyên âm, đồng thời gọi tên 16 từ quen thuộc về đồ ăn, đồ uống và tiền tệ.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Bài này học gì?",
        "items": [
          "Hiểu quy tắc **nối âm phụ âm + nguyên âm** (ký hiệu **‿**) để nghe người bản xứ nói nhanh không bị hụt.",
          "Tránh thói quen đọc rời từng từ và nuốt mất âm cuối khi nói cụm ngắn.",
          "Học 16 từ vựng về đồ ăn, đồ uống, vật đựng (tách, ly, chai) và tiền Việt Nam.",
          "Luyện phát âm 10 cụm và câu gọi món, hỏi giá chuẩn giọng Anh-Anh."
        ]
      },
      {
        "t": "h",
        "text": "Nối âm phụ âm + nguyên âm là gì?"
      },
      {
        "t": "p",
        "text": "Trong tiếng Anh, **nguyên âm** (vowel) là những âm mở miệng thoáng như /æ, e, ɪ, ɒ, ə, aɪ.../, còn **phụ âm** (consonant) là những âm có môi, răng hoặc lưỡi cản hơi như /p, t, k, n, z, l.../. Khi từ đứng trước ==kết thúc bằng một phụ âm== và từ đứng sau ==bắt đầu bằng một nguyên âm==, người bản xứ không dừng lại mà **đọc dính liền** hai từ lại với nhau. Ta dùng dấu **‿** để đánh dấu chỗ nối."
      },
      {
        "t": "p",
        "text": "Chú ý: ta xét theo **ÂM** (cách đọc), không chỉ nhìn chữ cái. Ví dụ từ **like** (/laɪk/) viết kết thúc bằng chữ **e**, nhưng chữ **e** này câm nên âm cuối thật sự là phụ âm **/k/**, vẫn nối sang từ **a** (/ə/) phía sau."
      },
      {
        "t": "table",
        "head": [
          "Cụm có nối âm",
          "Cách đọc nối",
          "Giải thích dễ nhớ"
        ],
        "rows": [
          [
            "Can‿I",
            "/kənaɪ/",
            "**Can** kết thúc bằng /n/ + **I** bắt đầu bằng /aɪ/ → đọc liền không ngắt."
          ],
          [
            "a cup‿of",
            "/ə kʌpəv/",
            "**cup** kết thúc bằng /p/ + **of** bắt đầu bằng /ə/ → nối mượt /pəv/."
          ],
          [
            "an‿apple",
            "/ənˈæpl/",
            "**an** kết thúc bằng /n/ + **apple** (quả táo) bắt đầu bằng /æ/ → nối /næ/."
          ],
          [
            "I'd like‿a",
            "/aɪd laɪkə/",
            "**like** kết thúc bằng âm /k/ + **a** (/ə/) → nối thành /laɪkə/."
          ],
          [
            "Is‿it",
            "/ɪzɪt/",
            "**is** kết thúc bằng /z/ + **it** bắt đầu bằng /ɪ/ → nối /zɪt/."
          ],
          [
            "check‿it",
            "/tʃekɪt/",
            "**check** (kiểm tra) kết thúc bằng /k/ + **it** (/ɪt/) → nối /kɪt/."
          ]
        ]
      },
      {
        "t": "note",
        "title": "Mẹo: Vì sao cần biết nối âm ngay từ trình độ A0?",
        "items": [
          "Lợi ích lớn nhất là **nghe hiểu**: khi đồng nghiệp hay nhân viên nói nhanh **Can‿I** (/kənaɪ/) hay **a cup‿of** (/ə kʌpəv/), bạn không bị bất ngờ tưởng đó là từ mới.",
          "Bạn chưa cần nói thật nhanh; chỉ cần đọc **đủ âm cuối** của từ trước rồi lướt nhẹ sang từ sau, tự khắc câu sẽ mềm và tự nhiên hơn."
        ]
      },
      {
        "t": "note",
        "title": "Lỗi người Việt hay sai khi gặp cụm nối âm",
        "items": [
          "Bỏ mất âm cuối của từ trước: đọc **a cup of** thành ~~ơ cắ ộp~~ (mất /p/) → sửa: giữ âm /p/ và đẩy nhẹ sang **of** thành ==/ə kʌpəv/==.",
          "Đọc tách rời, nặng từng chữ: đọc **Is it?** thành ~~i ít~~ (mất /z/) → sửa: giữ âm /z/ nối vào **it** thành ==/ɪzɪt/==.",
          "Đọc sai chữ **ea** trong **bread**: nhiều bạn đọc thành ~~brít~~ (/briːd/) → sửa: **bread** đọc ngắn là ==/bred/==."
        ]
      },
      {
        "t": "h",
        "text": "16 từ vựng ăn uống & mua đồ"
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "rice",
            "pos": "n.",
            "ipa": "/raɪs/",
            "vi": "cơm, gạo",
            "ex": "I like rice.",
            "exVi": "Tôi thích cơm.",
            "more": "Không đếm từng cái nên không nói ~~a rice~~."
          },
          {
            "w": "noodles",
            "pos": "n.",
            "ipa": "/ˈnuːdlz/",
            "vi": "mì, phở, bún",
            "ex": "He likes noodles.",
            "exVi": "Anh ấy thích mì.",
            "more": "Thường dùng ở dạng số nhiều có đuôi -s (/z/)."
          },
          {
            "w": "chicken",
            "pos": "n.",
            "ipa": "/ˈtʃɪkɪn/",
            "vi": "thịt gà",
            "ex": "I like chicken rice.",
            "exVi": "Tôi thích cơm gà.",
            "more": "Nhấn âm đầu; âm /tʃ/ bật nhẹ đầu lưỡi."
          },
          {
            "w": "beef",
            "pos": "n.",
            "ipa": "/biːf/",
            "vi": "thịt bò",
            "ex": "She likes beef noodles.",
            "exVi": "Cô ấy thích phở bò.",
            "more": "Nguyên âm dài /iː/, nhớ đọc rõ âm cuối /f/."
          },
          {
            "w": "egg",
            "pos": "n.",
            "ipa": "/eɡ/",
            "vi": "quả trứng",
            "ex": "I have an egg.",
            "exVi": "Tôi có một quả trứng.",
            "more": "Đếm được: an egg (một quả trứng), two eggs (hai quả trứng)."
          },
          {
            "w": "bread",
            "pos": "n.",
            "ipa": "/bred/",
            "vi": "bánh mì",
            "ex": "I like bread.",
            "exVi": "Tôi thích bánh mì.",
            "more": "Đọc là /bred/, KHÔNG đọc là ~~brít~~. Không đếm từng cái nên không nói ~~a bread~~."
          },
          {
            "w": "water",
            "pos": "n.",
            "ipa": "/ˈwɔːtə/",
            "vi": "nước (uống)",
            "ex": "I have a bottle of water.",
            "exVi": "Tôi có một chai nước.",
            "more": "Không đếm từng cái: không nói ~~a water~~, mà nói a bottle of water hoặc a glass of water."
          },
          {
            "w": "tea",
            "pos": "n.",
            "ipa": "/tiː/",
            "vi": "trà",
            "ex": "I like tea.",
            "exVi": "Tôi thích trà.",
            "more": "Âm /iː/ kéo dài, bật rõ âm /t/ ở đầu."
          },
          {
            "w": "juice",
            "pos": "n.",
            "ipa": "/dʒuːs/",
            "vi": "nước ép trái cây",
            "ex": "She likes juice.",
            "exVi": "Cô ấy thích nước ép.",
            "more": "Âm đầu /dʒ/ rung cổ họng, âm cuối /s/ xì gió nhẹ."
          },
          {
            "w": "menu",
            "pos": "n.",
            "ipa": "/ˈmenjuː/",
            "vi": "thực đơn",
            "ex": "Where is the menu?",
            "exVi": "Thực đơn ở đâu vậy?",
            "more": "Nhấn âm tiết đầu /ˈmen/, có âm /j/ nối sang /uː/."
          },
          {
            "w": "bill",
            "pos": "n.",
            "ipa": "/bɪl/",
            "vi": "hoá đơn tính tiền",
            "ex": "The bill is twenty thousand dong.",
            "exVi": "Hoá đơn là hai mươi nghìn đồng.",
            "more": "Anh-Anh dùng bill; Anh-Mỹ hay dùng check (/tʃek/)."
          },
          {
            "w": "cup",
            "pos": "n.",
            "ipa": "/kʌp/",
            "vi": "tách, cốc (thường đựng trà, cà phê)",
            "ex": "I have a cup of tea.",
            "exVi": "Tôi có một tách trà.",
            "more": "Hay gặp cụm a cup of tea / a cup of coffee."
          },
          {
            "w": "glass",
            "pos": "n.",
            "ipa": "/ɡlɑːs/",
            "vi": "ly, cốc thuỷ tinh",
            "ex": "I have a glass of juice.",
            "exVi": "Tôi có một ly nước ép.",
            "more": "Giọng Anh-Anh đọc âm /ɑː/ mở rộng và kéo dài."
          },
          {
            "w": "bottle",
            "pos": "n.",
            "ipa": "/ˈbɒtl/",
            "vi": "chai",
            "ex": "I have a bottle of water.",
            "exVi": "Tôi có một chai nước.",
            "more": "Nhấn âm đầu /ˈbɒt/, giữ rõ âm /t/ trước /l/."
          },
          {
            "w": "thousand",
            "pos": "n.",
            "ipa": "/ˈθaʊznd/",
            "vi": "nghìn (1.000)",
            "ex": "It is ten thousand dong.",
            "exVi": "Nó có giá mười nghìn đồng.",
            "more": "Âm đầu /θ/ đặt đầu lưỡi giữa hai răng. KHÔNG thêm -s sau số đếm (~~ten thousands~~)."
          },
          {
            "w": "dong",
            "pos": "n.",
            "ipa": "/dɒŋ/",
            "vi": "đồng (tiền Việt Nam)",
            "ex": "It is twenty thousand dong.",
            "exVi": "Nó có giá hai mươi nghìn đồng.",
            "more": "Giữ nguyên không thêm -s khi nói giá tiền Việt."
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d13-phat-am",
        "title": "Luyện phát âm: nối âm & câu gọi món",
        "note": "Bấm nghe mẫu rồi đọc theo. Chú ý nối nhẹ âm cuối từ trước sang nguyên âm đầu từ sau (Can‿I, cup‿of, bottle‿of, glass‿of, an‿egg, is‿it).",
        "items": [
          {
            "text": "Can I",
            "ipa": "kən aɪ",
            "vi": "Tôi có thể... không (nối âm: Can‿I)"
          },
          {
            "text": "a cup of tea",
            "ipa": "ə kʌp əv tiː",
            "vi": "một tách trà (nối âm: cup‿of)"
          },
          {
            "text": "a bottle of water",
            "ipa": "ə bɒtl əv wɔːtə",
            "vi": "một chai nước (nối âm: bottle‿of)"
          },
          {
            "text": "a glass of juice",
            "ipa": "ə ɡlɑːs əv dʒuːs",
            "vi": "một ly nước ép (nối âm: glass‿of)"
          },
          {
            "text": "an egg",
            "ipa": "ən eɡ",
            "vi": "một quả trứng (nối âm: an‿egg)"
          },
          {
            "text": "Is it?",
            "ipa": "ɪz ɪt",
            "vi": "Nó có... không? (nối âm: Is‿it)"
          },
          {
            "text": "Can I have a cup of tea, please?",
            "ipa": "kən aɪ hæv ə kʌp əv tiː pliːz",
            "vi": "Cho tôi một tách trà được không ạ?"
          },
          {
            "text": "I'd like a bottle of water.",
            "ipa": "aɪd laɪk ə bɒtl əv wɔːtə",
            "vi": "Tôi muốn một chai nước."
          },
          {
            "text": "How much is it?",
            "ipa": "haʊ mʌtʃ ɪz ɪt",
            "vi": "Cái này bao nhiêu tiền? (nối âm: is‿it)"
          },
          {
            "text": "Can I have the bill, please?",
            "ipa": "kən aɪ hæv ðə bɪl pliːz",
            "vi": "Cho tôi xin hoá đơn nhé."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d13-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: gọi món và hỏi giá",
    "goal": "Học xong bài này, bạn tự tin gọi đồ ăn, đồ uống lịch sự, hỏi giá tiền và xin hoá đơn ở căng-tin công ty hoặc quán cà phê.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Bài này học gì?",
        "items": [
          "Gọi món lịch sự với **Can I have…**, **Could I have…** và **I'd like…**.",
          "Trả lời lời mời **Would you like…?** bằng **Yes, please.** / **No, thank you.**",
          "Hỏi giá tiền số ít (**How much is…?**) và số nhiều (**How much are…?**), đọc giá tiền Việt với **thousand dong**.",
          "Nghe hội thoại thực tế ở căng-tin công ty và quán cà phê, luyện ghép câu và dịch câu."
        ]
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "Can / Could I have + N, please?",
            "vi": "Cho tôi ... được không ạ? (**Could** lịch sự hơn **Can**; thêm **please** cuối câu cho tự nhiên.)",
            "examples": [
              {
                "en": "Can I have a cup of tea, please?",
                "vi": "Cho tôi một tách trà được không ạ?"
              },
              {
                "en": "Could I have chicken rice, please?",
                "vi": "Cho tôi một phần cơm gà được không ạ?"
              },
              {
                "en": "Can I have the bill, please?",
                "vi": "Cho tôi xin hoá đơn nhé."
              }
            ]
          },
          {
            "formula": "I'd like + N (, please).",
            "vi": "Tôi muốn gọi ... (**I'd like** = **I would like**, lịch sự hơn **I want** rất nhiều.)",
            "examples": [
              {
                "en": "I'd like beef noodles, please.",
                "vi": "Tôi muốn gọi phở bò ạ."
              },
              {
                "en": "I'd like a bottle of water.",
                "vi": "Tôi muốn một chai nước."
              },
              {
                "en": "I'd like a glass of juice and an egg.",
                "vi": "Tôi muốn một ly nước ép và một quả trứng."
              }
            ]
          },
          {
            "formula": "Would you like + N? — Yes, please. / No, thank you.",
            "vi": "Bạn có muốn dùng ... không? — Vâng, cho tôi xin. / Không, cảm ơn. (**some** = một chút, một ít.)",
            "examples": [
              {
                "en": "Would you like a cup of coffee? — Yes, please.",
                "vi": "Bạn có muốn một tách cà phê không? — Vâng, làm ơn."
              },
              {
                "en": "Would you like some water? — No, thank you.",
                "vi": "Bạn có muốn một chút nước không? — Không, cảm ơn."
              }
            ]
          },
          {
            "formula": "How much is + it / this / that / N (số ít)? — It's + giá tiền.",
            "vi": "Cái này / món này bao nhiêu tiền? (Dùng **is** cho 1 món hoặc danh từ không đếm được.)",
            "examples": [
              {
                "en": "How much is it? — It's thirty-five thousand dong.",
                "vi": "Cái này bao nhiêu tiền? — Ba mươi lăm nghìn đồng."
              },
              {
                "en": "How much is this cup of coffee? — It's twenty-five thousand dong.",
                "vi": "Tách cà phê này bao nhiêu tiền? — Hai mươi lăm nghìn đồng."
              }
            ]
          },
          {
            "formula": "How much are + they / these / those / N (số nhiều)? — They're + giá tiền.",
            "vi": "Những thứ này bao nhiêu tiền? (Dùng **are** cho từ 2 món trở lên. Khi đưa đồ/tiền, nói **Here you are.**)",
            "examples": [
              {
                "en": "How much are they? — They're forty-five thousand dong.",
                "vi": "Chúng bao nhiêu tiền? — Bốn mươi lăm nghìn đồng."
              },
              {
                "en": "How much are these two bottles of water? — They're twenty thousand dong.",
                "vi": "Hai chai nước này bao nhiêu tiền? — Hai mươi nghìn đồng."
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "Can / Could I have + N, please? | I'd like + N. | How much is (số ít) / are (số nhiều)?",
        "vi": "Khi gọi đồ ở căng-tin hay quán ăn, hãy dùng **Can I have…**, **Could I have…** hoặc **I'd like…** (= **I would like…**). Hỏi giá 1 thứ dùng **How much is**, nhiều thứ dùng **How much are**. Đọc tiền Việt theo công thức **số + thousand + dong** (ví dụ: 45,000 = **forty-five thousand dong**). Khi đưa đồ hoặc đưa tiền, nói **Here you are.** (Của bạn đây.)."
      },
      {
        "t": "table",
        "head": [
          "Giá tiền",
          "Cách đọc tiếng Anh",
          "Nghĩa tiếng Việt"
        ],
        "rows": [
          [
            "15,000 VND",
            "fifteen thousand dong",
            "mười lăm nghìn đồng"
          ],
          [
            "25,000 VND",
            "twenty-five thousand dong",
            "hai mươi lăm nghìn đồng"
          ],
          [
            "30,000 VND",
            "thirty thousand dong",
            "ba mươi nghìn đồng"
          ],
          [
            "35,000 VND",
            "thirty-five thousand dong",
            "ba mươi lăm nghìn đồng"
          ],
          [
            "45,000 VND",
            "forty-five thousand dong",
            "bốn mươi lăm nghìn đồng"
          ],
          [
            "55,000 VND",
            "fifty-five thousand dong",
            "năm mươi lăm nghìn đồng"
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi người Việt hay nhầm khi gọi món và hỏi giá",
        "items": [
          "Dùng ~~I want rice.~~ khi gọi món: nghe cộc lốc, thiếu lịch sự với nhân viên → sửa: ==I'd like rice, please.== hoặc ==Can I have rice, please?==",
          "Dùng ~~How much is these?~~: sai động từ to be vì **these** là số nhiều → sửa: ==How much are these?==",
          "Nói ~~a water~~: sai vì **water** (nước), **tea** (trà), **coffee** (cà phê), **juice** (nước ép), **rice** (cơm), **bread** (bánh mì) không đếm từng cái được → sửa: ==a bottle of water== (một chai nước), ==a glass of water== (một ly nước) hoặc ==some water== (một chút nước). Riêng khi gọi đồ uống ở quán, người bản xứ hay nói tắt **a coffee, two teas** (= một ly, hai ly); nghe thấy thì hiểu, còn mới học thì cứ nói đủ **a cup of coffee**."
        ]
      },
      {
        "t": "dialogue",
        "title": "Hội thoại: Gọi bữa trưa ở căng-tin công ty phần mềm",
        "lines": [
          {
            "who": "Staff",
            "role": "b",
            "text": "Good afternoon! Would you like the menu?",
            "vi": "Chào buổi chiều! Bạn có muốn xem thực đơn không?"
          },
          {
            "who": "Minh",
            "role": "a",
            "text": "No, thank you. Could I have chicken rice and an egg, please?",
            "vi": "Không, cảm ơn. Cho tôi một phần cơm gà và một quả trứng được không ạ?"
          },
          {
            "who": "Staff",
            "role": "b",
            "text": "Would you like tea, juice, or water?",
            "vi": "Bạn có muốn trà, nước ép hay nước lọc không?"
          },
          {
            "who": "Minh",
            "role": "a",
            "text": "I'd like a bottle of water, please.",
            "vi": "Tôi muốn một chai nước ạ."
          },
          {
            "who": "Staff",
            "role": "b",
            "text": "Here you are. Chicken rice, an egg, and a bottle of water.",
            "vi": "Của bạn đây. Cơm gà, một quả trứng và một chai nước."
          },
          {
            "who": "Minh",
            "role": "a",
            "text": "Thank you. How much are they?",
            "vi": "Cảm ơn chị. Tất cả bao nhiêu tiền ạ?"
          },
          {
            "who": "Staff",
            "role": "b",
            "text": "They're forty-five thousand dong.",
            "vi": "Tất cả là bốn mươi lăm nghìn đồng."
          },
          {
            "who": "Minh",
            "role": "a",
            "text": "Here you are. Thank you very much!",
            "vi": "Tiền đây ạ. Cảm ơn chị nhiều!"
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d13-nghe",
        "title": "Bài nghe: Mua đồ uống ở quán cà phê gần trường FPT",
        "note": "Nghe đoạn hội thoại giữa Nam và nhân viên quán cà phê (tình huống mới, khác bài trên). Chú ý tên đồ uống và giá tiền từng món.",
        "lines": [
          {
            "who": "Barista",
            "voice": "uk-nu",
            "text": "Good morning! Would you like coffee or tea?",
            "vi": "Chào buổi sáng! Bạn muốn cà phê hay trà?"
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "Good morning. I'd like a cup of coffee and a glass of juice, please.",
            "vi": "Chào buổi sáng. Tôi muốn một tách cà phê và một ly nước ép ạ."
          },
          {
            "who": "Barista",
            "voice": "uk-nu",
            "text": "Would you like some bread?",
            "vi": "Bạn có muốn thêm ít bánh mì không?"
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "No, thank you. How much is the coffee?",
            "vi": "Không, cảm ơn. Tách cà phê bao nhiêu tiền ạ?"
          },
          {
            "who": "Barista",
            "voice": "uk-nu",
            "text": "It's twenty-five thousand dong. The juice is thirty thousand dong.",
            "vi": "Cà phê hai mươi lăm nghìn đồng. Nước ép ba mươi nghìn đồng."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "Thank you. Can I have the bill, please?",
            "vi": "Cảm ơn bạn. Cho tôi xin hoá đơn nhé."
          },
          {
            "who": "Barista",
            "voice": "uk-nu",
            "text": "Here you are. It's fifty-five thousand dong.",
            "vi": "Của bạn đây. Tổng là năm mươi lăm nghìn đồng."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "Here you are. Thank you! Goodbye.",
            "vi": "Tiền đây ạ. Cảm ơn bạn! Tạm biệt."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d13-nghe-hieu",
        "title": "Nghe hiểu: Chọn đáp án đúng theo bài nghe ở quán cà phê",
        "items": [
          {
            "q": "Nam đã gọi những đồ uống nào?",
            "options": [
              "Một tách trà và một chai nước",
              "Một tách cà phê và một ly nước ép",
              "Hai tách cà phê",
              "Một ly nước lọc và bánh mì"
            ],
            "correct": 1,
            "why": "Nam nói: \"I'd like a cup of coffee and a glass of juice, please.\" (một tách cà phê và một ly nước ép)."
          },
          {
            "q": "Nam có gọi thêm bánh mì (bread) không?",
            "options": [
              "Có, Nam gọi thêm bánh mì",
              "Có, Nam nói Yes, please",
              "Không, Nam từ chối lịch sự (No, thank you)",
              "Nhân viên không nhắc tới bánh mì"
            ],
            "correct": 2,
            "why": "Khi nhân viên hỏi \"Would you like some bread?\", Nam đáp \"No, thank you.\""
          },
          {
            "q": "Tách cà phê có giá bao nhiêu?",
            "options": [
              "15,000 đồng",
              "20,000 đồng",
              "25,000 đồng",
              "30,000 đồng"
            ],
            "correct": 2,
            "why": "Nhân viên nói: \"It's twenty-five thousand dong.\" (twenty-five = 25, thousand = nghìn → 25,000 đồng)."
          },
          {
            "q": "Ly nước ép (juice) có giá bao nhiêu?",
            "options": [
              "25,000 đồng",
              "30,000 đồng",
              "35,000 đồng",
              "55,000 đồng"
            ],
            "correct": 1,
            "why": "Nhân viên nói: \"The juice is thirty thousand dong.\" (thirty = 30 → 30,000 đồng)."
          },
          {
            "q": "Tổng số tiền trên hoá đơn Nam phải trả là bao nhiêu?",
            "options": [
              "45,000 đồng",
              "50,000 đồng",
              "55,000 đồng",
              "60,000 đồng"
            ],
            "correct": 2,
            "why": "Nhân viên đưa hoá đơn và nói: \"It's fifty-five thousand dong.\" (25,000 + 30,000 = 55,000 đồng)."
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d13-ghep",
        "title": "Ghép câu: Bấm chọn mảnh theo đúng thứ tự (có mảnh nhiễu)",
        "items": [
          {
            "vi": "Cho tôi một tách trà được không ạ?",
            "chips": [
              "tea,",
              "a",
              "have",
              "Can",
              "please?",
              "of",
              "I",
              "cup",
              "glass"
            ],
            "answer": [
              "Can",
              "I",
              "have",
              "a",
              "cup",
              "of",
              "tea,",
              "please?"
            ]
          },
          {
            "vi": "Tôi muốn một chai nước.",
            "chips": [
              "of",
              "a",
              "water.",
              "I'd",
              "bottle",
              "want",
              "like",
              "cup"
            ],
            "answer": [
              "I'd",
              "like",
              "a",
              "bottle",
              "of",
              "water."
            ]
          },
          {
            "vi": "Bạn có muốn một chút nước không?",
            "chips": [
              "you",
              "some",
              "like",
              "a",
              "Would",
              "water?",
              "do"
            ],
            "answer": [
              "Would",
              "you",
              "like",
              "some",
              "water?"
            ]
          },
          {
            "vi": "Cái này bao nhiêu tiền?",
            "chips": [
              "much",
              "is",
              "How",
              "it?",
              "are",
              "many"
            ],
            "answer": [
              "How",
              "much",
              "is",
              "it?"
            ]
          },
          {
            "vi": "Chúng có giá bốn mươi lăm nghìn đồng.",
            "chips": [
              "thousand",
              "They're",
              "dong.",
              "forty-five",
              "It's",
              "thousands"
            ],
            "answer": [
              "They're",
              "forty-five",
              "thousand",
              "dong."
            ]
          },
          {
            "vi": "Cho tôi xin hoá đơn được không ạ? (dùng Could lịch sự)",
            "chips": [
              "the",
              "have",
              "Could",
              "I",
              "bill,",
              "please?",
              "menu,",
              "want"
            ],
            "answer": [
              "Could",
              "I",
              "have",
              "the",
              "bill,",
              "please?"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d13-dich",
        "title": "Dịch Việt → Anh: Gọi món và hỏi giá",
        "kind": "translate",
        "grammar": "Can / Could I have…, I'd like…, How much is / are…?",
        "items": [
          {
            "q": "Cho tôi một phần cơm gà được không ạ?",
            "answers": [
              "Can I have chicken rice, please?",
              "Could I have chicken rice, please?",
              "Can I have some chicken rice, please?",
              "Could I have some chicken rice, please?"
            ],
            "hint": "Dùng Can I have ... hoặc Could I have ... + chicken rice, please?"
          },
          {
            "q": "Tôi muốn một ly nước ép.",
            "answers": [
              "I'd like a glass of juice.",
              "I would like a glass of juice.",
              "I'd like a glass of juice, please.",
              "I would like a glass of juice, please."
            ],
            "hint": "Dùng I'd like / I would like + a glass of juice."
          },
          {
            "q": "Tách cà phê này bao nhiêu tiền?",
            "answers": [
              "How much is this cup of coffee?",
              "How much is this coffee?"
            ],
            "hint": "Số ít dùng How much is ...?"
          },
          {
            "q": "Nó có giá ba mươi lăm nghìn đồng.",
            "answers": [
              "It's thirty-five thousand dong.",
              "It is thirty-five thousand dong.",
              "It's 35,000 dong.",
              "It is 35,000 dong."
            ],
            "hint": "35,000 = thirty-five thousand (không thêm -s)."
          },
          {
            "q": "Cho tôi xin hoá đơn nhé.",
            "answers": [
              "Can I have the bill, please?",
              "Could I have the bill, please?",
              "Can I have the check, please?",
              "Could I have the check, please?"
            ],
            "hint": "hoá đơn = the bill (Anh-Mỹ: the check)."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d13-noi",
    "kind": "speaking",
    "title": "Nói: gọi món, hỏi giá & xin hoá đơn",
    "goal": "Học xong bài này, bạn dám mở lời đóng vai khách gọi món, hỏi giá tiền và xin hoá đơn bằng giọng lịch sự, tự nhiên.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Bài này luyện gì?",
        "items": [
          "Đọc to 6 câu trả lời mẫu cho khách gọi món ở căng-tin và quán cà phê.",
          "Áp dụng mẹo giảm căng thẳng để nói tròn câu mà không sợ sai.",
          "Đóng vai khách trả lời 6 lượt hội thoại ngắn: chọn món, hỏi giá, xin hoá đơn và thanh toán."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "Yes, please. I'd like chicken rice and an egg.",
            "vi": "Vâng, làm ơn. Tôi muốn một phần cơm gà và một quả trứng."
          },
          {
            "en": "Can I have a cup of tea, please?",
            "vi": "Cho tôi một tách trà được không ạ?"
          },
          {
            "en": "No, thank you. I'd like a bottle of water.",
            "vi": "Không, cảm ơn. Tôi muốn một chai nước."
          },
          {
            "en": "Excuse me, how much is this glass of juice?",
            "vi": "Xin lỗi, ly nước ép này bao nhiêu tiền ạ?"
          },
          {
            "en": "Could I have the bill, please?",
            "vi": "Cho tôi xin hoá đơn được không ạ?"
          },
          {
            "en": "Here you are. Thank you very much!",
            "vi": "Tiền đây ạ. Cảm ơn bạn nhiều!"
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói khi gọi đồ bằng tiếng Anh",
        "items": [
          "Chỉ cần nhớ 3 cụm cốt lõi: ==Can I have…==, ==I'd like…== và ==How much is it?== là đủ dùng ở mọi căng-tin và quán cà phê.",
          "Luôn chốt câu bằng ==please== hoặc ==thank you==: người nghe đánh giá cao sự lịch sự hơn là việc bạn nói nhanh.",
          "Thử nối âm nhẹ ở chỗ ==Can‿I==, ==cup‿of==, ==is‿it==. Nói chậm, rõ từng ý, không cần vội.",
          "Ở phần nói bên dưới, bạn đóng vai **khách hàng**: câu 1–3 trả lời chọn món, câu 4 nói câu hỏi giá, câu 5 xin hoá đơn, câu 6 đưa tiền và cảm ơn."
        ]
      },
      {
        "t": "speak",
        "id": "a0d13-luyen-noi",
        "part": "1",
        "questions": [
          "Good afternoon! Would you like chicken rice or beef noodles?",
          "Would you like a cup of tea or a bottle of water?",
          "Would you like some bread or an egg?",
          "This is a cup of coffee. Say: How much is it?",
          "You want the bill. Say: Could I have the bill, please?",
          "The bill is forty-five thousand dong. What do you say?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d13-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 13",
    "goal": "Học xong bài này, bạn dùng vững mẫu câu gọi món, hỏi giá, nghe chép giá tiền và ôn chắc ngữ pháp các ngày trước.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Bài tập hôm nay gồm 25 câu",
        "items": [
          "8 câu điền từ (gồm mẫu câu Ngày 13 và ôn **there is/are**, **do/does**, động từ thêm **-s**).",
          "6 câu trắc nghiệm (gọi món lịch sự, danh từ không đếm được, hỏi giá và ôn giới từ nơi chốn).",
          "5 mục nghe chép chính tả: 2 giá tiền Việt và 3 tên món ăn/đồ uống.",
          "6 câu dịch Việt → Anh tổng hợp kiến thức Ngày 13 và các ngày trước."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d13-bt-dien",
        "title": "Điền từ vào chỗ trống (Ngày 13 + Ôn tập)",
        "kind": "fill",
        "items": [
          {
            "q": "Can I ___ a cup of tea, please?",
            "answers": [
              "have"
            ],
            "hint": "Mẫu câu xin/gọi món lịch sự: Can I ___ ...?"
          },
          {
            "q": "I'd ___ a bottle of water, please.",
            "answers": [
              "like"
            ],
            "hint": "I'd ___ = I would ___ (lịch sự hơn I want)."
          },
          {
            "q": "How much ___ this glass of juice?",
            "answers": [
              "is"
            ],
            "hint": "this glass of juice là số ít → dùng is hay are?"
          },
          {
            "q": "How much ___ these two bottles of water?",
            "answers": [
              "are"
            ],
            "hint": "these two bottles là số nhiều → dùng is hay are?"
          },
          {
            "q": "It's thirty-five ___ dong.",
            "answers": [
              "thousand"
            ],
            "hint": "nghìn (1.000) trong tiếng Anh là gì? (Không thêm -s)."
          },
          {
            "q": "___ are five people in the canteen.",
            "answers": [
              "There",
              "there"
            ],
            "hint": "Ôn cấu trúc \"Có ...\" với danh từ số nhiều."
          },
          {
            "q": "___ she like beef noodles?",
            "answers": [
              "Does",
              "does"
            ],
            "hint": "Ôn câu hỏi Hiện tại đơn với chủ ngữ she."
          },
          {
            "q": "My brother ___ (like) chicken rice very much.",
            "answers": [
              "likes"
            ],
            "hint": "Ôn Hiện tại đơn: chủ ngữ ngôi thứ ba số ít (my brother = he) thêm -s vào động từ."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d13-bt-trac-nghiem",
        "title": "Trắc nghiệm: Chọn đáp án đúng nhất (Ngày 13 + Ôn tập)",
        "items": [
          {
            "q": "Cách gọi cơm gà lịch sự nhất ở căng-tin công ty là gì?",
            "options": [
              "I want chicken rice.",
              "Chicken rice, now.",
              "Could I have chicken rice, please?",
              "I like chicken rice, please."
            ],
            "correct": 2,
            "why": "Dùng **Could I have…, please?** (hoặc **Can I have…**, **I'd like…**) để gọi món lịch sự. ~~I want...~~ nghe cộc lốc."
          },
          {
            "q": "Câu nào ĐÚNG ngữ pháp khi gọi nước uống?",
            "options": [
              "I'd like bottle of water, please.",
              "I'd like a bottle of water, please.",
              "Can I have a waters, please?",
              "I'd like two water, please."
            ],
            "correct": 1,
            "why": "**water** không đếm từng cái nên không nói ~~a water~~. Ta dùng **a bottle of water**, **a glass of water** hoặc **some water**."
          },
          {
            "q": "Chọn câu hỏi giá ĐÚNG cho nhiều món đồ:",
            "options": [
              "How much is these?",
              "How much is they?",
              "How much are these?",
              "How much does these?"
            ],
            "correct": 2,
            "why": "**these** là số nhiều nên phải đi với **are**: **How much are these?** (không nói ~~How much is these?~~)."
          },
          {
            "q": "Ôn giới từ nơi chốn: \"Căng-tin ở đối diện quầy lễ tân.\" Chọn câu đúng:",
            "options": [
              "The canteen is opposite the reception.",
              "The canteen is under the reception.",
              "The canteen is between the reception.",
              "The canteen is in the reception."
            ],
            "correct": 0,
            "why": "**opposite** = đối diện. **under** là ở dưới, **between** là ở giữa (cần hai vật), **in** là ở trong."
          },
          {
            "q": "Ôn There is / There are: Chọn câu ĐÚNG.",
            "options": [
              "There is two lifts in this building.",
              "There are a canteen on the first floor.",
              "There is a lift next to the stairs.",
              "There are a toilet behind the reception."
            ],
            "correct": 2,
            "why": "**a lift** (một thang máy) là số ít nên dùng **There is**: **There is a lift next to the stairs.**"
          },
          {
            "q": "Ôn Hiện tại đơn (do/does & V-s): Chọn câu ĐÚNG.",
            "options": [
              "Does he likes tea?",
              "Do she like coffee?",
              "He don't like noodles.",
              "Does he like tea?"
            ],
            "correct": 3,
            "why": "Với chủ ngữ **he/she**, câu hỏi dùng **Does** và động từ giữ nguyên không thêm -s: **Does he like tea?**"
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d13-bt-nghe-chep",
        "title": "Nghe chép: 2 giá tiền & 3 món ăn, đồ uống",
        "items": [
          {
            "label": "Giá tiền 1 (gõ số)",
            "spell": "thirty-five thousand",
            "answer": "35000",
            "alt": [
              "35,000",
              "35.000",
              "thirty-five thousand"
            ]
          },
          {
            "label": "Giá tiền 2 (gõ số)",
            "spell": "forty-five thousand",
            "answer": "45000",
            "alt": [
              "45,000",
              "45.000",
              "forty-five thousand"
            ]
          },
          {
            "label": "Món ăn 1",
            "spell": "chicken rice",
            "answer": "chicken rice"
          },
          {
            "label": "Món ăn 2",
            "spell": "beef noodles",
            "answer": "beef noodles"
          },
          {
            "label": "Đồ uống",
            "spell": "a bottle of water",
            "answer": "a bottle of water"
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d13-bt-dich",
        "title": "Dịch Việt → Anh (Ngày 13 + Ôn tập)",
        "kind": "translate",
        "items": [
          {
            "q": "Tôi muốn phở bò và một tách trà.",
            "answers": [
              "I'd like beef noodles and a cup of tea.",
              "I would like beef noodles and a cup of tea.",
              "I'd like beef noodles and a cup of tea, please.",
              "I would like beef noodles and a cup of tea, please."
            ],
            "hint": "Dùng I'd like / I would like + beef noodles and a cup of tea."
          },
          {
            "q": "Cho tôi một chai nước được không ạ?",
            "answers": [
              "Can I have a bottle of water, please?",
              "Could I have a bottle of water, please?"
            ],
            "hint": "Dùng Can I have ... hoặc Could I have ... + please?"
          },
          {
            "q": "Chúng bao nhiêu tiền?",
            "answers": [
              "How much are they?"
            ],
            "hint": "Số nhiều (chúng = they) dùng How much are ...?"
          },
          {
            "q": "Căng-tin ở cạnh thang máy.",
            "answers": [
              "The canteen is next to the lift.",
              "The canteen's next to the lift."
            ],
            "hint": "Ôn giới từ nơi chốn: ở cạnh = next to, thang máy = the lift."
          },
          {
            "q": "Có một căng-tin ở trong toà nhà này.",
            "answers": [
              "There is a canteen in this building.",
              "There's a canteen in this building."
            ],
            "hint": "Ôn There is + danh từ số ít; toà nhà này = this building."
          },
          {
            "q": "Anh ấy thích cơm gà và nước ép.",
            "answers": [
              "He likes chicken rice and juice."
            ],
            "hint": "Ôn Hiện tại đơn: chủ ngữ He → động từ like thêm -s."
          }
        ]
      }
    ]
  }
];
