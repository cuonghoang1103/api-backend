/**
 * Tiếng Anh Nền tảng A0 — Ngày 11. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_11: Lesson[] = [
  {
    "id": "a0d11-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: /æ/ – /e/",
    "goal": "Phân biệt và phát âm đúng cặp nguyên âm /æ/ – /e/, đồng thời nắm được 17 từ vựng cơ bản về đồ dùng văn phòng và máy tính.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Trong bài này em sẽ học",
        "items": [
          "Cách mở miệng và phân biệt cặp nguyên âm ==/æ/== và ==/e/== (như bad – bed, man – men).",
          "Tránh lỗi người Việt hay đọc ==/æ/== thành chữ \"a\" tiếng Việt.",
          "17 từ vựng về văn phòng và thiết bị máy tính (office, desk, laptop, monitor, keyboard, printer, new…).",
          "Thực hành phát âm 10 từ và câu ngắn với máy chấm âm."
        ]
      },
      {
        "t": "h",
        "text": "1. Cặp nguyên âm /æ/ và /e/"
      },
      {
        "t": "p",
        "text": "Hai âm ==/æ/== và ==/e/== nghe khá giống nhau với người mới học, nhưng chỉ cần đặt sai độ mở miệng là đổi hẳn nghĩa của từ (ví dụ **bad** = tệ, còn **bed** = cái giường). Em chỉ cần nhớ một mẹo duy nhất là **độ mở của hàm dưới**:"
      },
      {
        "t": "p",
        "text": "**Âm /æ/ (gọi là \"e bẹt\"):** Mở miệng **RỘNG**, hạ thấp hàm dưới xuống (như khi bác sĩ bảo há miệng nói \"a\"), đầu lưỡi chạm nhẹ mặt sau răng dưới, hai khóe miệng hơi kéo ngang rồi phát ra âm lai giữa \"a\" và \"e\". Ví dụ: **bad** /bæd/, **man** /mæn/, **laptop** /ˈlæptɒp/, **bag** /bæɡ/, **map** /mæp/, **apple** /ˈæpl/, **back** /bæk/."
      },
      {
        "t": "p",
        "text": "**Âm /e/ (e gọn):** Mở miệng **VỪA PHẢI** (chỉ bằng một nửa âm /æ/), môi và hàm thả lỏng, đọc giống âm \"e\" tiếng Việt nhưng ngắn và gọn hơn. Ví dụ: **bed** /bed/, **men** /men/, **desk** /desk/, **pen** /pen/, **send** /send/, **help** /help/."
      },
      {
        "t": "table",
        "head": [
          "Cặp từ",
          "Âm /æ/ (mở miệng RỘNG)",
          "Âm /e/ (mở miệng VỪA)"
        ],
        "rows": [
          [
            "bad – bed",
            "bad /bæd/ (tệ, xấu)",
            "bed /bed/ (cái giường)"
          ],
          [
            "man – men",
            "man /mæn/ (1 người đàn ông)",
            "men /men/ (nhiều người đàn ông)"
          ],
          [
            "pan – pen",
            "pan /pæn/ (cái chảo)",
            "pen /pen/ (cây bút mực)"
          ],
          [
            "sat – set",
            "sat /sæt/ (đã ngồi)",
            "set /set/ (bộ, cài đặt)"
          ],
          [
            "had – head",
            "had /hæd/ (đã có)",
            "head /hed/ (cái đầu)"
          ],
          [
            "Từ văn phòng",
            "laptop /ˈlæptɒp/, bag /bæɡ/",
            "desk /desk/, pen /pen/, send /send/"
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi người Việt hay sai khi đọc /æ/ – /e/",
        "items": [
          "Đọc /æ/ thành chữ \"a\" tiếng Việt: ~~láp-tóp~~ → phải là **laptop** /ˈlæptɒp/; ~~bát~~ → **bad** /bæd/; ~~bác~~ → **bag** /bæɡ/.",
          "Khép miệng quá nhỏ khi đọc /æ/ khiến **man** nghe giống **men**, **bad** nghe giống **bed**. Khi tập, hãy soi gương và thấy rõ hàm dưới hạ thấp hẳn xuống ở âm /æ/.",
          "Với các từ văn phòng theo chuẩn Anh-Anh như **chair** /tʃeə/, **computer** /kəmˈpjuːtə/, **monitor** /ˈmɒnɪtə/, **keyboard** /ˈkiːbɔːd/, không cong lưỡi đọc chữ \"r\" (ở cuối từ hoặc trước phụ âm /d/)."
        ]
      },
      {
        "t": "h",
        "text": "2. Từ vựng: Văn phòng & máy tính (17 từ)"
      },
      {
        "t": "p",
        "text": "Đây là 17 từ sinh viên CNTT gặp mỗi ngày khi học trên lớp ở trường FPT và khi đi thực tập tại công ty phần mềm. Trong phần luyện phát âm bên dưới có giới từ **on** (ở trên bề mặt — sẽ học kỹ hơn ở bài 2)."
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "office",
            "pos": "n",
            "ipa": "/ˈɒfɪs/",
            "vi": "văn phòng",
            "ex": "My office is big.",
            "exVi": "Văn phòng của tôi rộng.",
            "more": "in the office = trong văn phòng; số nhiều: offices"
          },
          {
            "w": "desk",
            "pos": "n",
            "ipa": "/desk/",
            "vi": "bàn làm việc, bàn học",
            "ex": "This is my desk.",
            "exVi": "Đây là bàn làm việc của tôi.",
            "more": "desk dùng cho bàn làm việc/bàn học cá nhân; chú ý âm /e/ và âm cuối /sk/"
          },
          {
            "w": "chair",
            "pos": "n",
            "ipa": "/tʃeə/",
            "vi": "cái ghế",
            "ex": "That chair is small.",
            "exVi": "Cái ghế kia nhỏ.",
            "more": "bật hơi mạnh ở âm đầu /tʃ/; số nhiều: chairs"
          },
          {
            "w": "table",
            "pos": "n",
            "ipa": "/ˈteɪbl/",
            "vi": "cái bàn (bàn họp, bàn ăn, bàn chung)",
            "ex": "It is a big table.",
            "exVi": "Đó là một cái bàn lớn.",
            "more": "khác với desk (bàn làm việc riêng), table là bàn đặt chung trong phòng họp hoặc phòng ăn"
          },
          {
            "w": "laptop",
            "pos": "n",
            "ipa": "/ˈlæptɒp/",
            "vi": "máy tính xách tay",
            "ex": "I have a new laptop.",
            "exVi": "Tôi có một chiếc laptop mới.",
            "more": "mở rộng miệng âm /æ/ ở vần đầu, không đọc là ~~láp-tóp~~; new = mới"
          },
          {
            "w": "computer",
            "pos": "n",
            "ipa": "/kəmˈpjuːtə/",
            "vi": "máy tính (nói chung, máy tính để bàn)",
            "ex": "My brother has a computer.",
            "exVi": "Anh trai tôi có một cái máy tính.",
            "more": "nhấn âm 2 /ˈpjuː/, vần đầu đọc nhẹ /kəm-/, không đọc ~~com-piu-tơ~~"
          },
          {
            "w": "monitor",
            "pos": "n",
            "ipa": "/ˈmɒnɪtə/",
            "vi": "màn hình máy tính (thiết bị màn hình rời)",
            "ex": "The monitor is big.",
            "exVi": "Cái màn hình máy tính này lớn.",
            "more": "nhấn âm 1 /ˈmɒ-/, không đọc ~~mô-ni-to~~"
          },
          {
            "w": "screen",
            "pos": "n",
            "ipa": "/skriːn/",
            "vi": "màn hình (bề mặt hiển thị)",
            "ex": "My laptop has a small screen.",
            "exVi": "Laptop của tôi có màn hình nhỏ.",
            "more": "monitor là cả thiết bị màn hình rời; screen là mặt màn hình của laptop, monitor hoặc điện thoại"
          },
          {
            "w": "keyboard",
            "pos": "n",
            "ipa": "/ˈkiːbɔːd/",
            "vi": "bàn phím",
            "ex": "This keyboard is nice.",
            "exVi": "Cái bàn phím này đẹp.",
            "more": "nhấn âm 1 /ˈkiː-/, âm /iː/ và /ɔː/ đều kéo dài nhẹ"
          },
          {
            "w": "mouse",
            "pos": "n",
            "ipa": "/maʊs/",
            "vi": "chuột máy tính",
            "ex": "Is this your mouse?",
            "exVi": "Đây có phải chuột máy tính của bạn không?",
            "more": "đọc rõ âm /s/ ở cuối; số nhiều thường là mice /maɪs/ (với chuột máy tính có thể gặp mouses)"
          },
          {
            "w": "printer",
            "pos": "n",
            "ipa": "/ˈprɪntə/",
            "vi": "máy in",
            "ex": "That printer is new.",
            "exVi": "Cái máy in kia mới.",
            "more": "nhấn âm 1 /ˈprɪn-/; new = mới"
          },
          {
            "w": "meeting room",
            "pos": "n",
            "ipa": "/ˈmiːtɪŋ ruːm/",
            "vi": "phòng họp",
            "ex": "The meeting room is small.",
            "exVi": "Phòng họp thì nhỏ.",
            "more": "số nhiều thêm -s vào từ sau: two meeting rooms"
          },
          {
            "w": "bag",
            "pos": "n",
            "ipa": "/bæɡ/",
            "vi": "cái túi, ba lô",
            "ex": "Is that your bag?",
            "exVi": "Kia có phải túi của bạn không?",
            "more": "mở rộng miệng âm /æ/, bật nhẹ âm cuối /ɡ/"
          },
          {
            "w": "window",
            "pos": "n",
            "ipa": "/ˈwɪndəʊ/",
            "vi": "cửa sổ",
            "ex": "My office has two big windows.",
            "exVi": "Văn phòng của tôi có hai cửa sổ lớn.",
            "more": "âm cuối là /əʊ/, không đọc là ~~uyn-đao~~"
          },
          {
            "w": "door",
            "pos": "n",
            "ipa": "/dɔː/",
            "vi": "cửa ra vào",
            "ex": "That is the office door.",
            "exVi": "Kia là cửa văn phòng.",
            "more": "âm /ɔː/ tròn môi và kéo dài nhẹ"
          },
          {
            "w": "Wi-Fi",
            "pos": "n",
            "ipa": "/ˈwaɪfaɪ/",
            "vi": "mạng không dây Wi-Fi",
            "ex": "We have Wi-Fi in the office.",
            "exVi": "Chúng tôi có Wi-Fi trong văn phòng.",
            "more": "danh từ không đếm được: không thêm a/an và không thêm -s (không nói ~~a Wi-Fi~~)"
          },
          {
            "w": "new",
            "pos": "adj",
            "ipa": "/njuː/",
            "vi": "mới",
            "ex": "My laptop is new.",
            "exVi": "Laptop của tôi còn mới.",
            "more": "trái nghĩa với old (cũ, già — đã học Ngày 2); đứng trước danh từ (a new laptop) hoặc sau to be (is new)"
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d11-phat-am",
        "title": "Luyện phát âm /æ/ – /e/ và câu văn phòng",
        "note": "Bấm nghe mẫu rồi đọc to từng dòng. Tập trung hạ hàm rộng ở âm /æ/ (bad, man, pan, bag, laptop, that) và mở miệng vừa ở âm /e/ (bed, men, pen, desk).",
        "items": [
          {
            "text": "bad",
            "ipa": "bæd",
            "vi": "tệ, xấu (âm /æ/ mở miệng rộng)"
          },
          {
            "text": "bed",
            "ipa": "bed",
            "vi": "cái giường (âm /e/ mở miệng vừa)"
          },
          {
            "text": "man",
            "ipa": "mæn",
            "vi": "một người đàn ông (âm /æ/)"
          },
          {
            "text": "men",
            "ipa": "men",
            "vi": "những người đàn ông (âm /e/)"
          },
          {
            "text": "pan",
            "ipa": "pæn",
            "vi": "cái chảo (âm /æ/)"
          },
          {
            "text": "pen",
            "ipa": "pen",
            "vi": "cây bút mực (âm /e/)"
          },
          {
            "text": "bag",
            "ipa": "bæɡ",
            "vi": "cái túi, ba lô (âm /æ/)"
          },
          {
            "text": "There is a laptop on my desk.",
            "ipa": "ðeə ɪz ə læptɒp ɒn maɪ desk",
            "vi": "Có một chiếc laptop trên bàn làm việc của tôi."
          },
          {
            "text": "These are my colleagues.",
            "ipa": "ðiːz ɑː maɪ kɒliːɡz",
            "vi": "Đây là các đồng nghiệp của tôi."
          },
          {
            "text": "That printer is new.",
            "ipa": "ðæt prɪntə ɪz njuː",
            "vi": "Cái máy in kia mới."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d11-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: Văn phòng làm việc",
    "goal": "Dùng đúng this / that / these / those và there is / there are để chỉ đồ vật, hỏi đáp và nghe hiểu mô tả một văn phòng IT.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Trong bài này em sẽ học",
        "items": [
          "Phân biệt **this / that** (số ít) và **these / those** (số nhiều) để chỉ vật ở gần hoặc ở xa.",
          "Dùng **There is** (số ít) và **There are** (số nhiều) để nói \"ở đâu đó có cái gì\".",
          "Đặt câu hỏi **Is there…?**, **Are there…?** và **How many … are there?** kèm giới từ **on** (trên mặt) / **in** (ở trong).",
          "Hội thoại ngày đầu thực tập được trưởng nhóm dẫn tham quan văn phòng và bài nghe mô tả phòng làm việc."
        ]
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "This / That + is + N (số ít)",
            "vi": "Đây là (ở gần) / Kia là (ở xa) — chỉ 1 người hoặc 1 vật",
            "examples": [
              {
                "en": "This is my desk.",
                "vi": "Đây là bàn làm việc của tôi."
              },
              {
                "en": "That is the meeting room.",
                "vi": "Kia là phòng họp."
              },
              {
                "en": "Is that your bag?",
                "vi": "Kia có phải túi của bạn không?"
              }
            ]
          },
          {
            "formula": "These / Those + are + N-s (số nhiều)",
            "vi": "Đây là (ở gần) / Kia là (ở xa) — chỉ từ 2 người hoặc 2 vật trở lên",
            "examples": [
              {
                "en": "These are my books.",
                "vi": "Đây là những quyển sách của tôi."
              },
              {
                "en": "These are my colleagues.",
                "vi": "Đây là các đồng nghiệp của tôi."
              },
              {
                "en": "Those are new monitors.",
                "vi": "Kia là những cái màn hình mới."
              }
            ]
          },
          {
            "formula": "There is + a/an + N (số ít)  |  There are + số lượng + N-s (số nhiều)",
            "vi": "Có… ở đâu đó (on = nằm trên bề mặt, in = ở bên trong)",
            "examples": [
              {
                "en": "There is a printer in the office.",
                "vi": "Có một cái máy in trong văn phòng."
              },
              {
                "en": "There is a laptop on my desk.",
                "vi": "Có một chiếc laptop trên bàn làm việc của tôi."
              },
              {
                "en": "There are two meeting rooms in my company.",
                "vi": "Có hai phòng họp ở công ty của tôi."
              }
            ]
          },
          {
            "formula": "Is there + a/an + N?  |  Are there + any + N-s?  |  How many + N-s + are there?",
            "vi": "Hỏi xem có cái gì không và hỏi số lượng (How many + danh từ số nhiều = có bao nhiêu…)",
            "examples": [
              {
                "en": "Is there a printer in the office? — Yes, there is.",
                "vi": "Có máy in trong văn phòng không? — Có."
              },
              {
                "en": "Are there any windows in the meeting room? — No, there aren't.",
                "vi": "Có cửa sổ nào trong phòng họp không? — Không có."
              },
              {
                "en": "How many desks are there in the office? — There are ten desks.",
                "vi": "Có bao nhiêu bàn làm việc trong văn phòng? — Có mười cái bàn."
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "Số ít → this / that / there is   |   Số nhiều → these / those / there are",
        "vi": "Luôn khớp số ít với ==is== và số nhiều với ==are==. Dùng **on** khi đồ vật đặt trên bề mặt (on my desk = trên bàn của tôi), dùng **in** khi ở bên trong một không gian (in the office = trong văn phòng). Với danh từ không đếm được như **Wi-Fi**, dùng **There is** (There is Wi-Fi in the office. / Is there Wi-Fi in the office?)."
      },
      {
        "t": "note",
        "title": "4 lỗi sai người Việt rất hay nhầm",
        "items": [
          "~~There have a printer in the office.~~ → **There is** a printer in the office. (Tiếng Việt dùng chữ \"có\" nên dễ dịch sang have, nhưng để tả \"ở đâu có vật gì\" thì dùng **There is / There are**. Muốn dùng have thì chủ ngữ phải là nơi đó: **The office has a printer.**)",
          "~~This are my books.~~ → **These are** my books. (**This / That** chỉ đi với số ít + **is**; số nhiều phải dùng **These / Those** + **are**.)",
          "~~There is two meeting rooms.~~ → **There are** two meeting rooms. (Nói hai vật trở lên như câu này thì dùng **There are** và thêm **-s** vào danh từ.)",
          "Phát âm: **this** /ðɪs/ (âm /ɪ/ ngắn, cuối /s/) khác **these** /ðiːz/ (âm /iː/ dài, cuối /z/); **that** /ðæt/ mở rộng miệng ở âm /æ/."
        ]
      },
      {
        "t": "dialogue",
        "title": "Hội thoại: Ngày đầu thực tập — Tham quan văn phòng",
        "lines": [
          {
            "who": "Minh (trưởng nhóm)",
            "role": "a",
            "text": "Good morning, Lan! This is our office.",
            "vi": "Chào buổi sáng, Lan! Đây là văn phòng của chúng ta."
          },
          {
            "who": "Lan (thực tập sinh)",
            "role": "b",
            "text": "Good morning, Minh! The office is big and nice.",
            "vi": "Chào buổi sáng, anh Minh! Văn phòng rộng và đẹp quá."
          },
          {
            "who": "Minh (trưởng nhóm)",
            "role": "a",
            "text": "Thank you. These are your colleagues, Nam and Huy. They are software developers.",
            "vi": "Cảm ơn em. Đây là các đồng nghiệp của em, Nam và Huy. Họ là lập trình viên phần mềm."
          },
          {
            "who": "Lan (thực tập sinh)",
            "role": "b",
            "text": "Nice to meet you! Is this my desk?",
            "vi": "Rất vui được gặp hai anh! Đây có phải bàn làm việc của em không ạ?"
          },
          {
            "who": "Minh (trưởng nhóm)",
            "role": "a",
            "text": "Yes, it is. There is a new laptop on your desk. There is a big monitor, too.",
            "vi": "Đúng rồi. Có một chiếc laptop mới trên bàn của em. Có một màn hình lớn nữa."
          },
          {
            "who": "Lan (thực tập sinh)",
            "role": "b",
            "text": "Thank you! Is there Wi-Fi in the office?",
            "vi": "Em cảm ơn anh! Có Wi-Fi trong văn phòng không ạ?"
          },
          {
            "who": "Minh (trưởng nhóm)",
            "role": "a",
            "text": "Yes, there is. That printer is new, and those are our two meeting rooms.",
            "vi": "Có chứ. Cái máy in kia mới, còn kia là hai phòng họp của chúng ta."
          },
          {
            "who": "Lan (thực tập sinh)",
            "role": "b",
            "text": "How many desks are there in the office?",
            "vi": "Có bao nhiêu bàn làm việc trong văn phòng ạ?"
          },
          {
            "who": "Minh (trưởng nhóm)",
            "role": "a",
            "text": "There are twelve desks and twelve chairs. There are three big windows, too.",
            "vi": "Có mười hai bàn làm việc và mười hai cái ghế. Có ba cửa sổ lớn nữa."
          },
          {
            "who": "Lan (thực tập sinh)",
            "role": "b",
            "text": "That's nice! Thank you very much, Minh!",
            "vi": "Tuyệt quá ạ! Em cảm ơn anh Minh nhiều lắm ạ!"
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d11-nghe",
        "title": "Luyện nghe: Phòng làm việc của Tom",
        "note": "Nghe Tom (lập trình viên phần mềm) mô tả văn phòng của anh ấy. Nghe 2 lần trước khi xem phụ đề tiếng Việt, chú ý số lượng đồ vật và vị trí (on / in).",
        "lines": [
          {
            "who": "Tom",
            "voice": "uk-nam",
            "text": "Hello! My name is Tom. I am a software developer.",
            "vi": "Xin chào! Tên tôi là Tom. Tôi là một lập trình viên phần mềm."
          },
          {
            "who": "Tom",
            "voice": "uk-nam",
            "text": "This is my office. It is small, and it has two big windows.",
            "vi": "Đây là văn phòng của tôi. Nó nhỏ và có hai cửa sổ lớn."
          },
          {
            "who": "Tom",
            "voice": "uk-nam",
            "text": "There are six desks and six chairs in the office.",
            "vi": "Có sáu bàn làm việc và sáu cái ghế trong văn phòng."
          },
          {
            "who": "Tom",
            "voice": "uk-nam",
            "text": "There is a laptop on my desk. There is a small bag on my chair.",
            "vi": "Có một chiếc laptop trên bàn làm việc của tôi. Có một cái túi nhỏ trên ghế của tôi."
          },
          {
            "who": "Tom",
            "voice": "uk-nam",
            "text": "There is a printer on the big table. That printer is new.",
            "vi": "Có một cái máy in trên cái bàn lớn. Cái máy in kia mới."
          },
          {
            "who": "Tom",
            "voice": "uk-nam",
            "text": "There is one meeting room in my company. It has a big table and eight chairs.",
            "vi": "Có một phòng họp ở công ty tôi. Nó có một cái bàn lớn và tám cái ghế."
          },
          {
            "who": "Tom",
            "voice": "uk-nam",
            "text": "Is there Wi-Fi in the office? Yes, there is! I love my office.",
            "vi": "Có Wi-Fi trong văn phòng không? Có chứ! Tôi yêu văn phòng của mình."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d11-nghe-hieu",
        "title": "Nghe hiểu: Văn phòng của Tom",
        "items": [
          {
            "q": "Có bao nhiêu bàn làm việc trong văn phòng của Tom?",
            "options": [
              "Four desks",
              "Six desks",
              "Eight desks",
              "Ten desks"
            ],
            "correct": 1,
            "why": "Tom nói: \"There are six desks and six chairs in the office.\" (Có sáu bàn làm việc và sáu cái ghế trong văn phòng.)"
          },
          {
            "q": "Trên bàn làm việc của Tom có gì?",
            "options": [
              "A printer",
              "A bag",
              "A laptop",
              "Two monitors"
            ],
            "correct": 2,
            "why": "Tom nói: \"There is a laptop on my desk.\" (Có một chiếc laptop trên bàn làm việc của tôi.)"
          },
          {
            "q": "Cái túi nhỏ (small bag) của Tom đang ở đâu?",
            "options": [
              "On his chair",
              "On his desk",
              "On the big table",
              "In the meeting room"
            ],
            "correct": 0,
            "why": "Tom nói: \"There is a small bag on my chair.\" (Có một cái túi nhỏ trên ghế của tôi.)"
          },
          {
            "q": "Cái máy in (printer) nằm ở đâu?",
            "options": [
              "On his desk",
              "On his chair",
              "On the big table",
              "In the meeting room"
            ],
            "correct": 2,
            "why": "Tom nói: \"There is a printer on the big table.\" (Có một cái máy in trên cái bàn lớn.)"
          },
          {
            "q": "Trong phòng họp có bao nhiêu cái ghế?",
            "options": [
              "Two chairs",
              "Six chairs",
              "Eight chairs",
              "Twelve chairs"
            ],
            "correct": 2,
            "why": "Tom mô tả phòng họp: \"It has a big table and eight chairs.\" (Nó có một cái bàn lớn và tám cái ghế.)"
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d11-ghep",
        "title": "Ghép câu đúng (loại bỏ mảnh nhiễu)",
        "items": [
          {
            "vi": "Đây là bàn làm việc của tôi.",
            "chips": [
              "my",
              "These",
              "is",
              "desk.",
              "This",
              "are"
            ],
            "answer": [
              "This",
              "is",
              "my",
              "desk."
            ]
          },
          {
            "vi": "Đây là các đồng nghiệp của tôi.",
            "chips": [
              "are",
              "colleagues.",
              "This",
              "These",
              "my",
              "is"
            ],
            "answer": [
              "These",
              "are",
              "my",
              "colleagues."
            ]
          },
          {
            "vi": "Kia có phải túi của bạn không?",
            "chips": [
              "bag?",
              "that",
              "Are",
              "your",
              "Is",
              "those"
            ],
            "answer": [
              "Is",
              "that",
              "your",
              "bag?"
            ]
          },
          {
            "vi": "Có một cái máy in trong văn phòng.",
            "chips": [
              "printer",
              "in",
              "There",
              "have",
              "a",
              "office.",
              "is",
              "the"
            ],
            "answer": [
              "There",
              "is",
              "a",
              "printer",
              "in",
              "the",
              "office."
            ]
          },
          {
            "vi": "Có hai phòng họp ở công ty của tôi.",
            "chips": [
              "rooms",
              "There",
              "two",
              "my",
              "are",
              "company.",
              "meeting",
              "in",
              "is"
            ],
            "answer": [
              "There",
              "are",
              "two",
              "meeting",
              "rooms",
              "in",
              "my",
              "company."
            ]
          },
          {
            "vi": "Có bao nhiêu cái ghế trong văn phòng?",
            "chips": [
              "there",
              "chairs",
              "How",
              "in",
              "are",
              "office?",
              "many",
              "is",
              "the"
            ],
            "answer": [
              "How",
              "many",
              "chairs",
              "are",
              "there",
              "in",
              "the",
              "office?"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d11-dich",
        "title": "Dịch Việt → Anh",
        "kind": "translate",
        "grammar": "this / that / these / those · there is / there are · in / on",
        "items": [
          {
            "q": "Đây là máy tính xách tay của tôi.",
            "answers": [
              "This is my laptop."
            ],
            "hint": "Số ít ở gần: This is my..."
          },
          {
            "q": "Kia là những cái màn hình mới.",
            "answers": [
              "Those are new monitors.",
              "Those are new screens."
            ],
            "hint": "Số nhiều ở xa: Those are + tính từ + danh từ số nhiều"
          },
          {
            "q": "Có một cái bàn phím trên bàn làm việc của tôi.",
            "answers": [
              "There is a keyboard on my desk.",
              "There's a keyboard on my desk."
            ],
            "hint": "There is a ... on my desk."
          },
          {
            "q": "Có ba cửa sổ trong văn phòng.",
            "answers": [
              "There are three windows in the office.",
              "There are 3 windows in the office."
            ],
            "hint": "There are + số lượng + danh từ số nhiều + in the office."
          },
          {
            "q": "Có máy in trong văn phòng không?",
            "answers": [
              "Is there a printer in the office?",
              "Are there any printers in the office?",
              "Are there printers in the office?"
            ],
            "hint": "Is there a ... in the office? (hoặc số nhiều: Are there any ...?)"
          }
        ]
      }
    ]
  },
  {
    "id": "a0d11-noi",
    "kind": "speaking",
    "title": "Nói: Mô tả góc học tập và văn phòng",
    "goal": "Tự tin nói liền mạch 5 câu ngắn mô tả góc học tập hoặc bàn làm việc bằng This is…, There is…, There are… và My laptop is…",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu phần Nói",
        "items": [
          "Đọc to 5 câu mẫu mô tả chỗ học / bàn làm việc thật tự nhiên.",
          "Áp dụng mẹo nhìn đồ vật thật trước mặt để nói liền mạch không bị bí từ.",
          "Trả lời 5 câu hỏi đơn giản về bàn làm việc và văn phòng của chính em."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "This is my desk. It is big and nice.",
            "vi": "Đây là bàn học / bàn làm việc của tôi. Nó rộng và đẹp."
          },
          {
            "en": "There is a laptop on my desk.",
            "vi": "Có một chiếc laptop trên bàn của tôi."
          },
          {
            "en": "My laptop is new, and it has a big screen.",
            "vi": "Laptop của tôi còn mới và có màn hình lớn."
          },
          {
            "en": "There are three books on my desk.",
            "vi": "Có ba quyển sách trên bàn của tôi."
          },
          {
            "en": "There is a big window in my office, and there is Wi-Fi.",
            "vi": "Có một cửa sổ lớn trong văn phòng của tôi và có cả Wi-Fi."
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói khi mô tả góc học tập / văn phòng",
        "items": [
          "Nhìn thẳng vào đồ vật thật trước mặt em và chỉ tay vào từng món khi nói (**This is my desk… There is a laptop on my desk…**). Có đồ vật thật để nhìn, em sẽ không phải cố nhớ trong đầu.",
          "Đừng tham ghép quá nhiều đồ vào một câu dài. Cứ tách thành 5 câu ngắn gọn với **This is…**, **There is…**, **There are…**, **My laptop is…**.",
          "Mở rộng miệng ở âm ==/æ/== (**laptop**, **bag**, **that**) và mở vừa ở ==/e/== (**desk**) — nói chậm mà rõ từng âm sẽ hay hơn nói nhanh mà dính chữ."
        ]
      },
      {
        "t": "speak",
        "id": "a0d11-luyen-noi",
        "part": "1",
        "questions": [
          "Is your desk big or small?",
          "What is on your desk?",
          "Is your laptop new or old?",
          "Are there any books on your desk?",
          "What is in your office? Is there a printer or Wi-Fi?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d11-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 11",
    "goal": "Làm thành thạo 25 câu luyện tập về this / that / these / those, there is / there are, từ vựng văn phòng và ôn lại do / does, động từ thêm -s, cách nói giờ.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Cấu trúc bài tập (25 câu)",
        "items": [
          "8 câu điền từ: luyện this / these / there is / there are và ôn do / does, động từ thêm -s, giới từ chỉ giờ.",
          "6 câu trắc nghiệm: kiểm tra âm /æ/ – /e/, lỗi sai hay gặp và ôn ngữ pháp các ngày trước.",
          "5 mục nghe chép chính tả từ vựng văn phòng.",
          "6 câu dịch Việt → Anh (kết hợp bài hôm nay và bài cũ)."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d11-bt-dien",
        "title": "Điền từ vào chỗ trống (8 câu)",
        "kind": "fill",
        "grammar": "this / these / there is / there are + ôn do / does, V-s, giờ",
        "items": [
          {
            "q": "___ is my new laptop. (Đây là — ở gần, số ít)",
            "answers": [
              "This"
            ],
            "hint": "Số ít, ở gần"
          },
          {
            "q": "___ are my colleagues, Nam and Lan. (Đây là — ở gần, số nhiều)",
            "answers": [
              "These"
            ],
            "hint": "Số nhiều, ở gần"
          },
          {
            "q": "___ a printer on the big table. (Có một cái máy in)",
            "answers": [
              "There is",
              "There's"
            ],
            "hint": "Có (số ít): There ..."
          },
          {
            "q": "___ two meeting rooms in our office. (Có hai phòng họp)",
            "answers": [
              "There are"
            ],
            "hint": "Có (số nhiều): There ..."
          },
          {
            "q": "___ there any windows in the meeting room?",
            "answers": [
              "Are"
            ],
            "hint": "windows là danh từ số nhiều"
          },
          {
            "q": "My brother ___ IT at FPT University. (study)",
            "answers": [
              "studies"
            ],
            "hint": "Ôn V-s/es với ngôi he (phụ âm + y → ies)"
          },
          {
            "q": "___ your colleague like coffee? (Do / Does)",
            "answers": [
              "Does"
            ],
            "hint": "Ôn câu hỏi hiện tại đơn với chủ ngữ số ít your colleague"
          },
          {
            "q": "I always study English ___ eight thirty. (at / on / in)",
            "answers": [
              "at"
            ],
            "hint": "Ôn giới từ đứng trước giờ cụ thể"
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d11-bt-trac-nghiem",
        "title": "Trắc nghiệm (6 câu)",
        "items": [
          {
            "q": "Từ nào sau đây có chứa nguyên âm /æ/ (mở miệng rộng)?",
            "options": [
              "desk",
              "pen",
              "laptop",
              "bed"
            ],
            "correct": 2,
            "why": "**laptop** đọc là /ˈlæptɒp/ chứa âm /æ/. Các từ còn lại đều chứa âm /e/: desk /desk/, pen /pen/, bed /bed/."
          },
          {
            "q": "Câu nào dưới đây viết ĐÚNG ngữ pháp?",
            "options": [
              "There have a monitor on my desk.",
              "There is two printers in the office.",
              "This are my books.",
              "There are three chairs in the meeting room."
            ],
            "correct": 3,
            "why": "\"There are three chairs in the meeting room.\" đúng vì three chairs là số nhiều nên đi với **There are**. Các câu kia sai: không dùng ~~There have~~, ~~There is two~~, ~~This are~~."
          },
          {
            "q": "Lan chỉ vào hai cái bàn phím ở phía xa và nói: \"___ are new keyboards.\"",
            "options": [
              "This",
              "That",
              "These",
              "Those"
            ],
            "correct": 3,
            "why": "keyboards là danh từ số nhiều và ở xa nên phải dùng **Those**."
          },
          {
            "q": "Chọn câu ĐÚNG (ôn câu phủ định với he / she):",
            "options": [
              "He don't like coffee.",
              "He doesn't likes coffee.",
              "He doesn't like coffee.",
              "He isn't like coffee."
            ],
            "correct": 2,
            "why": "Với chủ ngữ **he**, phủ định động từ thường dùng **doesn't + động từ nguyên mẫu** (không thêm -s nữa): He doesn't like coffee."
          },
          {
            "q": "Chọn câu ĐÚNG (ôn vị trí always và động từ với she):",
            "options": [
              "She always codes at nine o'clock.",
              "She codes always at nine o'clock.",
              "She always code at nine o'clock.",
              "She is always codes at nine o'clock."
            ],
            "correct": 0,
            "why": "Trạng từ tần suất (**always**) đứng trước động từ thường (**codes**), và với chủ ngữ **she** phải thêm **-s** vào động từ."
          },
          {
            "q": "Điền trợ động từ đúng (ôn câu hỏi Wh- với do / does): \"Where ___ your colleague live?\"",
            "options": [
              "do",
              "does",
              "is",
              "are"
            ],
            "correct": 1,
            "why": "live là động từ thường, chủ ngữ **your colleague** là ngôi thứ ba số ít nên phải mượn trợ động từ **does**."
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d11-bt-nghe-chep",
        "title": "Nghe chép 5 từ văn phòng",
        "items": [
          {
            "label": "Từ 1 (văn phòng)",
            "spell": "office",
            "answer": "office"
          },
          {
            "label": "Từ 2 (máy tính xách tay)",
            "spell": "laptop",
            "answer": "laptop"
          },
          {
            "label": "Từ 3 (bàn phím)",
            "spell": "keyboard",
            "answer": "keyboard"
          },
          {
            "label": "Từ 4 (màn hình máy tính)",
            "spell": "monitor",
            "answer": "monitor"
          },
          {
            "label": "Từ 5 (máy in)",
            "spell": "printer",
            "answer": "printer"
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d11-bt-dich",
        "title": "Dịch Việt → Anh (6 câu)",
        "kind": "translate",
        "grammar": "there is / these + ôn V-s, doesn't, Wh- với does",
        "items": [
          {
            "q": "Có một chiếc laptop trên bàn làm việc của tôi.",
            "answers": [
              "There is a laptop on my desk.",
              "There's a laptop on my desk."
            ],
            "hint": "There is a laptop on my desk."
          },
          {
            "q": "Đây là những cái ghế mới.",
            "answers": [
              "These are new chairs."
            ],
            "hint": "Số nhiều ở gần: These are..."
          },
          {
            "q": "Có Wi-Fi trong văn phòng không?",
            "answers": [
              "Is there Wi-Fi in the office?",
              "Is there wifi in the office?",
              "Is there wi-fi in the office?",
              "Is there WiFi in the office?",
              "Is there any Wi-Fi in the office?",
              "Is there any wifi in the office?",
              "Is there any wi-fi in the office?",
              "Is there any WiFi in the office?"
            ],
            "hint": "Wi-Fi không đếm được, hỏi bằng Is there..."
          },
          {
            "q": "Anh ấy luôn đọc sách lúc chín giờ.",
            "answers": [
              "He always reads books at nine o'clock.",
              "He always reads books at 9 o'clock.",
              "He always reads books at 9:00.",
              "He always reads books at 9.00.",
              "He always reads books at nine.",
              "He always reads books at 9.",
              "He always reads a book at nine o'clock.",
              "He always reads a book at 9 o'clock.",
              "He always reads a book at 9:00.",
              "He always reads a book at 9.00.",
              "He always reads a book at nine.",
              "He always reads a book at 9.",
              "He always reads at nine o'clock.",
              "He always reads at 9 o'clock.",
              "He always reads at 9:00.",
              "He always reads at 9.00.",
              "He always reads at nine.",
              "He always reads at 9."
            ],
            "hint": "Ôn trạng từ tần suất + V-s + giờ: He always ... at nine o'clock."
          },
          {
            "q": "Cô ấy không thích cà phê.",
            "answers": [
              "She doesn't like coffee.",
              "She does not like coffee."
            ],
            "hint": "Ôn phủ định ngôi she: She doesn't + V nguyên mẫu"
          },
          {
            "q": "Anh trai bạn sống ở đâu?",
            "answers": [
              "Where does your brother live?"
            ],
            "hint": "Ôn câu hỏi Wh- với does: Where does ... live?"
          }
        ]
      }
    ]
  }
];
