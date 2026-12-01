/**
 * Tiếng Anh Nền tảng A0 — Ngày 1. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_1: Lesson[] = [
  {
    "id": "a0d1-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: bảng chữ cái tiếng Anh",
    "goal": "Đọc chuẩn tên 26 chữ cái tiếng Anh theo giọng Anh-Anh và dùng được 18 từ chào hỏi, giới thiệu cơ bản.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài học",
        "items": [
          "Hiểu phiên âm **IPA** là gì và vì sao cần nhìn IPA thay vì đoán theo mặt chữ.",
          "Đọc chuẩn tên **26 chữ cái** tiếng Anh theo **7 nhóm âm** (giọng Anh-Anh).",
          "Tránh các cặp chữ cái người Việt hay nhầm: **E–I**, **G–J**, **A–E–I**, **Y–W**, **H**, **R**.",
          "Thuộc **18 từ vựng** đầu tiên để chào hỏi, giới thiệu và đánh vần tên."
        ]
      },
      {
        "t": "h",
        "text": "1. Phiên âm IPA là gì?"
      },
      {
        "t": "p",
        "text": "**IPA** (International Phonetic Alphabet — Bảng phiên âm quốc tế) là các ký hiệu đặt trong hai dấu gạch chéo ==/…/== để chỉ **chính xác cách đọc** của một từ. Khác với tiếng Việt viết sao đọc vậy, tiếng Anh thường viết một kiểu nhưng đọc kiểu khác: ví dụ **name** viết là n-a-m-e nhưng đọc là ==/neɪm/==. Trong phiên âm, dấu ==ˈ== đặt trước âm tiết cần đọc **mạnh và rõ hơn** (gọi là **trọng âm**), còn dấu ==ː== nghĩa là **kéo dài âm**."
      },
      {
        "t": "h",
        "text": "2. Bảng 26 tên chữ cái theo 7 nhóm âm (Anh-Anh)"
      },
      {
        "t": "p",
        "text": "Thay vì học thuộc lòng từ A đến Z rất dễ quên, bạn hãy gom **26 tên chữ cái** thành **7 nhóm** có cùng âm chính. Khi vào lớp học ở trường FPT hoặc ngày đầu thực tập ở công ty phần mềm, bạn sẽ cần đọc chuẩn từng chữ cái để đánh vần tên và địa chỉ email. Lưu ý: giọng Anh-Anh đọc chữ **Z** là ==/zed/== (giọng Mỹ đọc là /ziː/)."
      },
      {
        "t": "table",
        "head": [
          "Nhóm âm",
          "Chữ cái & IPA (Anh-Anh)",
          "Mẹo đọc nhanh"
        ],
        "rows": [
          [
            "/eɪ/",
            "A /eɪ/ · H /eɪtʃ/ · J /dʒeɪ/ · K /keɪ/",
            "Đọc liền 'ê-i', cuối âm hơi khép miệng"
          ],
          [
            "/iː/",
            "B /biː/ · C /siː/ · D /diː/ · E /iː/ · G /dʒiː/ · P /piː/ · T /tiː/ · V /viː/",
            "Âm 'i' kéo dài, khóe miệng hơi kéo sang hai bên"
          ],
          [
            "/e/",
            "F /ef/ · L /el/ · M /em/ · N /en/ · S /es/ · X /eks/ · Z /zed/",
            "Âm 'e' ngắn, gọn (giọng Mỹ đọc Z là /ziː/)"
          ],
          [
            "/aɪ/",
            "I /aɪ/ · Y /waɪ/",
            "Đọc liền 'a-i' rõ ràng, mở miệng lúc đầu"
          ],
          [
            "/əʊ/",
            "O /əʊ/",
            "Bắt đầu nhẹ 'ơ' rồi tròn môi sang 'u'"
          ],
          [
            "/uː/",
            "Q /kjuː/ · U /juː/ · W /ˈdʌbljuː/",
            "Âm 'u' kéo dài, chu môi tròn"
          ],
          [
            "/ɑː/",
            "R /ɑː/",
            "Mở rộng miệng đọc 'a' dài; Anh-Anh KHÔNG uốn lưỡi (giọng Mỹ mới uốn: /ɑːr/)"
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi phát âm người Việt hay nhầm",
        "items": [
          "**A–E–I** và **E–I**: Rất dễ đọc theo tiếng Việt. ~~đọc A là 'a', E là 'e', I là 'i'~~ → sửa thành **A** ==/eɪ/==, **E** ==/iː/==, **I** ==/aɪ/==.",
          "**G–J**: Hay bị đọc ngược nhau. ~~đọc G là 'giây', J là 'di'~~ → sửa thành **G** ==/dʒiː/== (nhóm /iː/) và **J** ==/dʒeɪ/== (nhóm /eɪ/).",
          "**H**: ~~đọc H là 'hát' hay 'hết'~~ → sửa thành ==/eɪtʃ/== (không có âm 'h' ở đầu, bật nhẹ âm 'ch' ở cuối).",
          "**Y–W**: ~~đọc W là 'vê-đúp' hay 'đắp-liu'~~ → sửa thành **Y** ==/waɪ/== và **W** ==/ˈdʌbljuː/== (3 âm tiết: đa-bờ-liu).",
          "**R**: ~~đọc R là 'e-rờ' hay 'rờ'~~ → sửa thành ==/ɑː/== (mở miệng đọc 'a' dài)."
        ]
      },
      {
        "t": "h",
        "text": "3. 18 từ vựng chào hỏi & giới thiệu đầu tiên"
      },
      {
        "t": "p",
        "text": "Ký hiệu từ loại giúp bạn biết vai trò của từ trong câu: **n.** = danh từ (tên sự vật), **v.** = động từ (hành động), **adj.** = tính từ (mô tả tính chất), **adv.** = trạng từ (bổ sung ý như 'cũng'), **det.** = từ hạn định (đứng trước danh từ như 'của tôi', 'của bạn'), **excl.** = thán từ (câu chào, lời cảm ơn, xin lỗi)."
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "hello",
            "pos": "excl.",
            "ipa": "/həˈləʊ/",
            "vi": "xin chào",
            "ex": "Hello, Nam!",
            "exVi": "Xin chào, Nam!",
            "more": "Với bạn bè thân quen, có thể dùng **hi** /haɪ/."
          },
          {
            "w": "good morning",
            "pos": "cụm từ",
            "ipa": "/ˌɡʊd ˈmɔːnɪŋ/",
            "vi": "chào buổi sáng",
            "ex": "Good morning, Sarah.",
            "exVi": "Chào buổi sáng, Sarah."
          },
          {
            "w": "good afternoon",
            "pos": "cụm từ",
            "ipa": "/ˌɡʊd ˌɑːftəˈnuːn/",
            "vi": "chào buổi chiều",
            "ex": "Good afternoon, Minh.",
            "exVi": "Chào buổi chiều, Minh."
          },
          {
            "w": "good evening",
            "pos": "cụm từ",
            "ipa": "/ˌɡʊd ˈiːvnɪŋ/",
            "vi": "chào buổi tối",
            "ex": "Good evening, Lan.",
            "exVi": "Chào buổi tối, Lan."
          },
          {
            "w": "goodbye",
            "pos": "excl.",
            "ipa": "/ˌɡʊdˈbaɪ/",
            "vi": "tạm biệt",
            "ex": "Goodbye! See you tomorrow.",
            "exVi": "Tạm biệt! Hẹn gặp lại ngày mai.",
            "more": "Nói ngắn gọn và thân mật hơn là **bye** /baɪ/."
          },
          {
            "w": "name",
            "pos": "n.",
            "ipa": "/neɪm/",
            "vi": "tên",
            "ex": "My name is Nam.",
            "exVi": "Tên tôi là Nam."
          },
          {
            "w": "my",
            "pos": "det.",
            "ipa": "/maɪ/",
            "vi": "của tôi",
            "ex": "My name is Linh.",
            "exVi": "Tên tôi là Linh."
          },
          {
            "w": "your",
            "pos": "det.",
            "ipa": "/jɔː/",
            "vi": "của bạn",
            "ex": "What's your name?",
            "exVi": "Tên bạn là gì?"
          },
          {
            "w": "nice",
            "pos": "adj.",
            "ipa": "/naɪs/",
            "vi": "vui, dễ chịu, hay",
            "ex": "Nice to meet you.",
            "exVi": "Rất vui được gặp bạn."
          },
          {
            "w": "meet",
            "pos": "v.",
            "ipa": "/miːt/",
            "vi": "gặp gỡ",
            "ex": "Nice to meet you, too.",
            "exVi": "Tôi cũng rất vui được gặp bạn."
          },
          {
            "w": "thank you",
            "pos": "excl.",
            "ipa": "/ˈθæŋk juː/",
            "vi": "cảm ơn bạn",
            "ex": "Thank you, Sarah.",
            "exVi": "Cảm ơn bạn, Sarah.",
            "more": "Âm **/θ/** trong **thank** đặt đầu lưỡi chạm nhẹ giữa hai hàm răng rồi thổi hơi ra."
          },
          {
            "w": "sorry",
            "pos": "adj./excl.",
            "ipa": "/ˈsɒri/",
            "vi": "xin lỗi",
            "ex": "Sorry, what's your name?",
            "exVi": "Xin lỗi, tên bạn là gì vậy?"
          },
          {
            "w": "yes",
            "pos": "excl.",
            "ipa": "/jes/",
            "vi": "vâng, có, đúng rồi",
            "ex": "Yes, please.",
            "exVi": "Vâng, cho tôi xin ạ."
          },
          {
            "w": "no",
            "pos": "excl.",
            "ipa": "/nəʊ/",
            "vi": "không",
            "ex": "No, sorry. It's L-I-N-H.",
            "exVi": "Không, xin lỗi. Là L-I-N-H."
          },
          {
            "w": "please",
            "pos": "excl.",
            "ipa": "/pliːz/",
            "vi": "làm ơn, xin vui lòng",
            "ex": "Your name, please?",
            "exVi": "Xin vui lòng cho biết tên bạn?"
          },
          {
            "w": "spell",
            "pos": "v.",
            "ipa": "/spel/",
            "vi": "đánh vần",
            "ex": "How do you spell that?",
            "exVi": "Bạn đánh vần từ đó thế nào?"
          },
          {
            "w": "too",
            "pos": "adv.",
            "ipa": "/tuː/",
            "vi": "cũng (đặt cuối câu)",
            "ex": "Nice to meet you, too.",
            "exVi": "Tôi cũng rất vui được gặp bạn.",
            "more": "Cùng cách đọc với **two** (số 2) và **to** khi đọc rõ."
          },
          {
            "w": "see you tomorrow",
            "pos": "cụm từ",
            "ipa": "/ˌsiː ju təˈmɒrəʊ/",
            "vi": "hẹn gặp lại ngày mai",
            "ex": "Goodbye, Sarah. See you tomorrow.",
            "exVi": "Tạm biệt Sarah. Hẹn gặp lại ngày mai.",
            "more": "**tomorrow** /təˈmɒrəʊ/ = ngày mai. Gặp lại nhanh hơn: **See you!**"
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d1-phat-am",
        "title": "Luyện phát âm: Bảng chữ cái & câu chào đầu tiên",
        "note": "Bấm nghe mẫu rồi đọc to từng dòng. Đọc chậm, rõ từng chữ cái và từng từ.",
        "items": [
          {
            "text": "A, H, J, K",
            "ipa": "eɪ eɪtʃ dʒeɪ keɪ",
            "vi": "Nhóm chữ cái âm /eɪ/"
          },
          {
            "text": "B, C, D, E, G",
            "ipa": "biː siː diː iː dʒiː",
            "vi": "Nhóm chữ cái âm /iː/"
          },
          {
            "text": "F, L, M, N, S, X, Z",
            "ipa": "ef el em en es eks zed",
            "vi": "Nhóm chữ cái âm /e/ (Anh-Anh đọc Z là /zed/)"
          },
          {
            "text": "I, Y, Q, U, W, R",
            "ipa": "aɪ waɪ kjuː juː dʌbljuː ɑː",
            "vi": "Các chữ cái hay nhầm: I, Y, Q, U, W, R"
          },
          {
            "text": "Hello, good morning.",
            "ipa": "hələʊ ɡʊd mɔːnɪŋ",
            "vi": "Xin chào, chào buổi sáng."
          },
          {
            "text": "My name is Nam.",
            "ipa": "maɪ neɪm ɪz næm",
            "vi": "Tên tôi là Nam."
          },
          {
            "text": "Hello, I'm Lan.",
            "ipa": "hələʊ aɪm læn",
            "vi": "Xin chào, tôi là Lan."
          },
          {
            "text": "Nice to meet you.",
            "ipa": "naɪs tə miːt juː",
            "vi": "Rất vui được gặp bạn."
          },
          {
            "text": "Thank you. Goodbye.",
            "ipa": "θæŋk juː ɡʊdbaɪ",
            "vi": "Cảm ơn bạn. Tạm biệt."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d1-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: chào hỏi & giới thiệu tên",
    "goal": "Chào hỏi, hỏi tên, giới thiệu tên, đánh vần tên và tạm biệt trong ngày đầu đi học hoặc thực tập.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Trong bài này bạn sẽ học",
        "items": [
          "Dùng thành thạo **5 mẫu câu** giao tiếp đầu tiên: chào & nói tên, hỏi tên, bày tỏ vui khi gặp, hỏi đánh vần tên và tạm biệt.",
          "Hiểu cách viết tắt ==I'm = I am==, ==What's = What is== và ==It's = It is==.",
          "Luyện nghe 2 tình huống thực tế ở công ty phần mềm: gặp trưởng nhóm ngày đầu thực tập và làm thủ tục ở quầy lễ tân.",
          "Thực hành ghép câu và dịch nhanh 5 câu Việt → Anh."
        ]
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "Hello, I'm + Tên. / My name is + Tên.",
            "vi": "Xin chào, tôi là… / Tên tôi là…",
            "examples": [
              {
                "en": "Hello, I'm Minh.",
                "vi": "Xin chào, tôi là Minh."
              },
              {
                "en": "Good morning. My name is Lan.",
                "vi": "Chào buổi sáng. Tên tôi là Lan."
              },
              {
                "en": "Hi, I'm Nam.",
                "vi": "Chào bạn, tôi là Nam."
              }
            ]
          },
          {
            "formula": "What's your name?",
            "vi": "Tên bạn là gì?",
            "examples": [
              {
                "en": "Hello! What's your name?",
                "vi": "Xin chào! Tên bạn là gì?"
              },
              {
                "en": "Sorry, what's your name?",
                "vi": "Xin lỗi, tên bạn là gì vậy?"
              }
            ]
          },
          {
            "formula": "Nice to meet you. — Nice to meet you, too.",
            "vi": "Rất vui được gặp bạn. — Tôi cũng rất vui được gặp bạn.",
            "examples": [
              {
                "en": "Nice to meet you, Sarah.",
                "vi": "Rất vui được gặp bạn, Sarah."
              },
              {
                "en": "Nice to meet you, too, Minh.",
                "vi": "Tôi cũng rất vui được gặp bạn, Minh."
              }
            ]
          },
          {
            "formula": "How do you spell that? — It's + từng chữ cái.",
            "vi": "Bạn đánh vần từ đó thế nào? — Là… (đọc tên từng chữ cái)",
            "examples": [
              {
                "en": "How do you spell that? — It's L-I-N-H.",
                "vi": "Bạn đánh vần tên đó thế nào? — Là L-I-N-H."
              },
              {
                "en": "How do you spell your name? — It's N-A-M.",
                "vi": "Bạn đánh vần tên bạn thế nào? — Là N-A-M."
              }
            ]
          },
          {
            "formula": "Goodbye. See you tomorrow.",
            "vi": "Tạm biệt. Hẹn gặp lại ngày mai.",
            "examples": [
              {
                "en": "Goodbye, Sarah. See you tomorrow.",
                "vi": "Tạm biệt, Sarah. Hẹn gặp lại ngày mai."
              },
              {
                "en": "Bye, Nam! See you tomorrow.",
                "vi": "Tạm biệt, Nam! Hẹn gặp lại ngày mai."
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "I'm = I am  |  What's = What is  |  It's = It is",
        "vi": "Trong giao tiếp hằng ngày, người bản xứ thường gộp hai từ bằng dấu nháy đơn ==’== (gọi là **dạng viết tắt**) để nói ngắn và mượt hơn: **I'm** ==/aɪm/== = **I am** (tôi là), **What's** ==/wɒts/== = **What is** (là gì), **It's** ==/ɪts/== = **It is** (đó là). Hôm nay bạn chỉ cần thuộc trọn cụm; các ngày sau ta sẽ học đầy đủ về động từ **to be**."
      },
      {
        "t": "note",
        "title": "Lỗi ngữ pháp người Việt hay sai",
        "items": [
          "Thiếu **is** sau **My name**: ~~My name Nam.~~ → sửa thành **My name is Nam.** (hoặc nói gọn **I'm Nam.**).",
          "Thừa **is** sau **I'm**: ~~I'm is Minh.~~ → sửa thành **I'm Minh.** (vì **I'm** đã gồm **I am** rồi).",
          "Đánh vần tên theo âm tiếng Việt: ~~It's L-I-N-H đọc là 'lờ-i-nờ-hát'~~ → sửa thành đọc đúng tên chữ cái tiếng Anh ==/el/ - /aɪ/ - /en/ - /eɪtʃ/==."
        ]
      },
      {
        "t": "dialogue",
        "title": "Ngày đầu thực tập: Minh gặp trưởng nhóm Sarah",
        "lines": [
          {
            "who": "Sarah",
            "role": "a",
            "text": "Good morning! What's your name?",
            "vi": "Chào buổi sáng! Tên bạn là gì?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Good morning. My name is Minh.",
            "vi": "Chào buổi sáng. Tên tôi là Minh."
          },
          {
            "who": "Sarah",
            "role": "a",
            "text": "Hello, Minh. I'm Sarah. Nice to meet you.",
            "vi": "Xin chào, Minh. Tôi là Sarah. Rất vui được gặp bạn."
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Nice to meet you, too, Sarah.",
            "vi": "Tôi cũng rất vui được gặp bạn, Sarah."
          },
          {
            "who": "Sarah",
            "role": "a",
            "text": "Sorry, how do you spell your name?",
            "vi": "Xin lỗi, bạn đánh vần tên bạn thế nào?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "It's M-I-N-H.",
            "vi": "Là M-I-N-H."
          },
          {
            "who": "Sarah",
            "role": "a",
            "text": "M-I-N-H. Thank you, Minh. See you tomorrow.",
            "vi": "M-I-N-H. Cảm ơn bạn, Minh. Hẹn gặp lại ngày mai."
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Goodbye, Sarah! See you tomorrow.",
            "vi": "Tạm biệt, Sarah! Hẹn gặp lại ngày mai."
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d1-nghe",
        "title": "Bài nghe: Hỏi tên & đánh vần ở quầy lễ tân",
        "note": "Nghe lần 1 chưa cần nhìn chữ để bắt tên nhân vật. Nghe lần 2 đối chiếu từng câu.",
        "lines": [
          {
            "who": "Emma",
            "voice": "uk-nu",
            "text": "Good afternoon! What's your name, please?",
            "vi": "Chào buổi chiều! Xin vui lòng cho biết tên bạn là gì?"
          },
          {
            "who": "Cuong",
            "voice": "uk-nam",
            "text": "Good afternoon. My name is Cuong.",
            "vi": "Chào buổi chiều. Tên tôi là Cường."
          },
          {
            "who": "Emma",
            "voice": "uk-nu",
            "text": "Sorry, how do you spell that?",
            "vi": "Xin lỗi, bạn đánh vần tên đó thế nào?"
          },
          {
            "who": "Cuong",
            "voice": "uk-nam",
            "text": "It's C-U-O-N-G.",
            "vi": "Là C-U-O-N-G."
          },
          {
            "who": "Emma",
            "voice": "uk-nu",
            "text": "C-U-O-N-G. Thank you, Cuong. I'm Emma.",
            "vi": "C-U-O-N-G. Cảm ơn bạn, Cường. Tôi là Emma."
          },
          {
            "who": "Cuong",
            "voice": "uk-nam",
            "text": "Nice to meet you, Emma.",
            "vi": "Rất vui được gặp bạn, Emma."
          },
          {
            "who": "Emma",
            "voice": "uk-nu",
            "text": "Nice to meet you, too. Goodbye, Cuong.",
            "vi": "Tôi cũng rất vui được gặp bạn. Tạm biệt, Cường."
          },
          {
            "who": "Cuong",
            "voice": "uk-nam",
            "text": "Goodbye, Emma. See you tomorrow!",
            "vi": "Tạm biệt, Emma. Hẹn gặp lại ngày mai!"
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d1-nghe-hieu",
        "title": "Nghe hiểu: Chọn đáp án đúng",
        "items": [
          {
            "q": "Cuộc hội thoại ở quầy lễ tân diễn ra vào buổi nào?",
            "options": [
              "Buổi sáng (Good morning)",
              "Buổi chiều (Good afternoon)",
              "Buổi tối (Good evening)"
            ],
            "correct": 1,
            "why": "Cả Emma và Cuong đều chào bằng **Good afternoon** (chào buổi chiều)."
          },
          {
            "q": "Tên của bạn sinh viên đến quầy lễ tân là gì?",
            "options": [
              "Minh",
              "Nam",
              "Cuong"
            ],
            "correct": 2,
            "why": "Bạn nam nói: **My name is Cuong.**"
          },
          {
            "q": "Tên của nhân viên lễ tân là gì?",
            "options": [
              "Sarah",
              "Emma",
              "Lan"
            ],
            "correct": 1,
            "why": "Nhân viên lễ tân tự giới thiệu: **I'm Emma.**"
          },
          {
            "q": "Cuong đánh vần tên mình như thế nào?",
            "options": [
              "C-O-U-N-G",
              "C-U-O-N-G",
              "K-U-O-N-G"
            ],
            "correct": 1,
            "why": "Cuong đọc rõ từng chữ cái: **It's C-U-O-N-G.**"
          },
          {
            "q": "Trước khi rời đi, Cuong nói câu gì?",
            "options": [
              "Goodbye, Emma. See you tomorrow!",
              "Sorry, what's your name?",
              "Good morning, Emma."
            ],
            "correct": 0,
            "why": "Ở câu cuối, Cuong chào tạm biệt và hẹn gặp lại: **Goodbye, Emma. See you tomorrow!**"
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d1-ghep",
        "title": "Ghép các mảnh thành câu đúng",
        "items": [
          {
            "vi": "Xin chào, tôi là Lan.",
            "chips": [
              "I'm",
              "your",
              "Hello,",
              "name",
              "Lan."
            ],
            "answer": [
              "Hello,",
              "I'm",
              "Lan."
            ]
          },
          {
            "vi": "Tên tôi là Nam.",
            "chips": [
              "is",
              "My",
              "am",
              "Nam.",
              "name",
              "your"
            ],
            "answer": [
              "My",
              "name",
              "is",
              "Nam."
            ]
          },
          {
            "vi": "Tên bạn là gì?",
            "chips": [
              "name?",
              "my",
              "What's",
              "spell",
              "your"
            ],
            "answer": [
              "What's",
              "your",
              "name?"
            ]
          },
          {
            "vi": "Rất vui được gặp bạn.",
            "chips": [
              "meet",
              "too.",
              "Nice",
              "you.",
              "hello",
              "to"
            ],
            "answer": [
              "Nice",
              "to",
              "meet",
              "you."
            ]
          },
          {
            "vi": "Bạn đánh vần từ đó thế nào?",
            "chips": [
              "spell",
              "you",
              "is",
              "How",
              "that?",
              "do",
              "name"
            ],
            "answer": [
              "How",
              "do",
              "you",
              "spell",
              "that?"
            ]
          },
          {
            "vi": "Tạm biệt. Hẹn gặp lại ngày mai.",
            "chips": [
              "tomorrow.",
              "Goodbye.",
              "meet",
              "you",
              "morning.",
              "See"
            ],
            "answer": [
              "Goodbye.",
              "See",
              "you",
              "tomorrow."
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d1-dich",
        "title": "Dịch nhanh Việt → Anh",
        "kind": "translate",
        "grammar": "Dùng mẫu câu chào, hỏi tên, giới thiệu tên và hỏi đánh vần",
        "items": [
          {
            "q": "Xin chào, tôi là Minh.",
            "answers": [
              "Hello, I'm Minh.",
              "Hello, I am Minh.",
              "Hi, I'm Minh.",
              "Hi, I am Minh."
            ],
            "hint": "Dùng Hello, I'm + Tên."
          },
          {
            "q": "Tên tôi là Linh.",
            "answers": [
              "My name is Linh.",
              "My name's Linh."
            ],
            "hint": "Dùng My name is + Tên."
          },
          {
            "q": "Tên bạn là gì?",
            "answers": [
              "What's your name?",
              "What is your name?"
            ],
            "hint": "Dùng What's your name?"
          },
          {
            "q": "Tôi cũng rất vui được gặp bạn.",
            "answers": [
              "Nice to meet you, too.",
              "Nice to meet you too."
            ],
            "hint": "Thêm too vào cuối câu Nice to meet you."
          },
          {
            "q": "Xin lỗi, bạn đánh vần từ đó thế nào?",
            "answers": [
              "Sorry, how do you spell that?"
            ],
            "hint": "Bắt đầu bằng Sorry, rồi đến How do you spell that?"
          }
        ]
      }
    ]
  },
  {
    "id": "a0d1-noi",
    "kind": "speaking",
    "title": "Nói: tự chào, giới thiệu & đánh vần tên",
    "goal": "Dám mở miệng nói rõ 3 câu cơ bản: chào, giới thiệu tên và đánh vần tên thật của mình.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu phần Nói",
        "items": [
          "Tự nói thành tiếng **3 câu cốt lõi**: chào → nói tên mình → đánh vần tên mình.",
          "Đọc trước các câu trả lời mẫu để quen nhịp nói rồi thay bằng **tên thật không dấu** của bạn.",
          "Phản xạ trả lời 5 câu hỏi giao tiếp đơn giản như khi gặp đồng nghiệp hoặc nhà tuyển dụng lần đầu."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "Good morning! My name is Nam.",
            "vi": "Chào buổi sáng! Tên tôi là Nam."
          },
          {
            "en": "Hello, I'm Linh.",
            "vi": "Xin chào, tôi là Linh."
          },
          {
            "en": "It's L-I-N-H.",
            "vi": "Tên tôi đánh vần là L-I-N-H."
          },
          {
            "en": "Nice to meet you, too, Sarah.",
            "vi": "Tôi cũng rất vui được gặp bạn, Sarah."
          },
          {
            "en": "Thank you! Goodbye. See you tomorrow.",
            "vi": "Cảm ơn bạn! Tạm biệt. Hẹn gặp lại ngày mai."
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói ngay từ Ngày 1",
        "items": [
          "**Nói ra tiếng, không đọc thầm**: Chỉ cần nói chậm và rõ từng từ, cơ miệng sẽ quen rất nhanh.",
          "**Tách nhịp khi đánh vần tên**: Khi đánh vần tên tiếng Việt không dấu (như ==C-U-O-N-G== hay ==M-I-N-H==), hãy nghỉ nửa giây giữa mỗi chữ cái để người nghe ghi kịp.",
          "**Đừng sợ nói sai**: Khi phỏng vấn thực tập hay gặp đồng nghiệp nước ngoài, nếu lỡ đọc vấp một chữ cái, chỉ cần cười, nói **Sorry** rồi đọc lại."
        ]
      },
      {
        "t": "speak",
        "id": "a0d1-luyen-noi",
        "part": "1",
        "questions": [
          "Good morning! What's your name?",
          "How do you spell your name?",
          "Sorry, how do you spell that?",
          "Hello, I'm Sarah. Nice to meet you.",
          "Thank you! Goodbye. See you tomorrow."
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d1-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 1",
    "goal": "Củng cố 26 tên chữ cái IPA, 18 từ vựng và 5 mẫu câu chào hỏi, giới thiệu, đánh vần tên.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Tổng ôn Ngày 1 (25 câu)",
        "items": [
          "Hoàn thành đủ **4 dạng bài**: điền từ (8 câu), trắc nghiệm (6 câu), nghe đánh vần (5 mục) và dịch Việt → Anh (6 câu).",
          "Chú ý đúng dấu nháy đơn với dạng viết tắt (**I'm**, **What's**, **It's**) và đúng dấu câu ở cuối câu dịch.",
          "Với bài nghe chép, nghe kỹ từng chữ cái rồi gõ liền thành tên hoặc từ hoàn chỉnh."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d1-bt-dien",
        "title": "Điền từ vào chỗ trống",
        "kind": "fill",
        "grammar": "Ôn từ vựng và mẫu câu chào hỏi, giới thiệu, đánh vần tên",
        "items": [
          {
            "q": "My ___ is Nam.",
            "answers": [
              "name"
            ],
            "hint": "Danh từ có nghĩa là 'tên'"
          },
          {
            "q": "Hello, ___ Lan.",
            "answers": [
              "I'm",
              "I am"
            ],
            "hint": "Tôi là (dạng viết tắt hoặc đầy đủ)"
          },
          {
            "q": "___ your name?",
            "answers": [
              "What's",
              "What is"
            ],
            "hint": "Câu hỏi tên: … là gì?"
          },
          {
            "q": "Nice to ___ you.",
            "answers": [
              "meet"
            ],
            "hint": "Động từ có nghĩa là 'gặp'"
          },
          {
            "q": "Nice to meet you, ___.",
            "answers": [
              "too"
            ],
            "hint": "Từ có nghĩa là 'cũng vậy'"
          },
          {
            "q": "How do you ___ your name?",
            "answers": [
              "spell"
            ],
            "hint": "Động từ có nghĩa là 'đánh vần'"
          },
          {
            "q": "Good ___! (Chào buổi sáng)",
            "answers": [
              "morning"
            ],
            "hint": "Buổi sáng"
          },
          {
            "q": "Goodbye. See you ___.",
            "answers": [
              "tomorrow"
            ],
            "hint": "Ngày mai"
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d1-bt-trac-nghiem",
        "title": "Trắc nghiệm: Phiên âm chữ cái & phản xạ giao tiếp",
        "items": [
          {
            "q": "Trong giọng Anh-Anh, chữ cái **H** có phiên âm IPA nào đúng?",
            "options": [
              "/hɑːt/",
              "/eɪtʃ/",
              "/hiː/",
              "/heɪ/"
            ],
            "correct": 1,
            "why": "Chữ **H** thuộc nhóm âm /eɪ/, đọc là ==/eɪtʃ/== (không đọc là ~~hát~~)."
          },
          {
            "q": "Cặp chữ cái nào cùng thuộc nhóm âm ==/iː/==?",
            "options": [
              "G và J",
              "E và I",
              "B và G",
              "A và K"
            ],
            "correct": 2,
            "why": "**B** /biː/ và **G** /dʒiː/ đều có âm /iː/. Còn **J** /dʒeɪ/, **A** /eɪ/, **K** /keɪ/ thuộc nhóm /eɪ/; **I** /aɪ/ thuộc nhóm /aɪ/."
          },
          {
            "q": "Chữ cái **Z** trong giọng Anh-Anh đọc là gì?",
            "options": [
              "/zed/",
              "/ziː/",
              "/zet/",
              "/seɪ/"
            ],
            "correct": 0,
            "why": "Trong giọng Anh-Anh, **Z** đọc là ==/zed/== (thuộc nhóm âm /e/). Giọng Mỹ mới đọc là /ziː/."
          },
          {
            "q": "Phiên âm ==/ˈdʌbljuː/== là tên của chữ cái nào?",
            "options": [
              "Y",
              "V",
              "U",
              "W"
            ],
            "correct": 3,
            "why": "**W** đọc là ==/ˈdʌbljuː/==. Còn **Y** là /waɪ/, **V** là /viː/, **U** là /juː/."
          },
          {
            "q": "Đồng nghiệp nói: **Nice to meet you, Minh.** Bạn đáp lại thế nào cho đúng?",
            "options": [
              "My name is Minh.",
              "Nice to meet you, too.",
              "How do you spell that?",
              "Good morning."
            ],
            "correct": 1,
            "why": "Khi người khác nói **Nice to meet you** (Rất vui được gặp bạn), ta đáp lại **Nice to meet you, too.** (Tôi cũng rất vui được gặp bạn)."
          },
          {
            "q": "Câu nào dưới đây ĐÚNG ngữ pháp?",
            "options": [
              "My name Nam.",
              "I'm is Nam.",
              "My name is Nam.",
              "What your name?"
            ],
            "correct": 2,
            "why": "**My name is Nam.** đúng ngữ pháp. Không bỏ **is** (~~My name Nam.~~), không viết thừa **is** sau **I'm** (~~I'm is Nam.~~), và phải có **'s / is** trong **What's your name?**."
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d1-bt-nghe-chep",
        "title": "Nghe đánh vần & gõ lại tên/từ",
        "items": [
          {
            "label": "Tên 1",
            "spell": "L, I, N, H",
            "answer": "LINH",
            "alt": [
              "Linh",
              "linh"
            ]
          },
          {
            "label": "Tên 2",
            "spell": "M, I, N, H",
            "answer": "MINH",
            "alt": [
              "Minh",
              "minh"
            ]
          },
          {
            "label": "Tên 3",
            "spell": "C, U, O, N, G",
            "answer": "CUONG",
            "alt": [
              "Cuong",
              "cuong"
            ]
          },
          {
            "label": "Tên 4",
            "spell": "S, A, R, A, H",
            "answer": "SARAH",
            "alt": [
              "Sarah",
              "sarah"
            ]
          },
          {
            "label": "Từ 5",
            "spell": "H, E, L, L, O",
            "answer": "HELLO",
            "alt": [
              "Hello",
              "hello"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d1-bt-dich",
        "title": "Dịch Việt → Anh",
        "kind": "translate",
        "grammar": "Ôn toàn bộ mẫu câu Ngày 1",
        "items": [
          {
            "q": "Chào buổi sáng, Nam.",
            "answers": [
              "Good morning, Nam.",
              "Good morning, Nam."
            ],
            "hint": "Dùng Good morning + Tên."
          },
          {
            "q": "Tên tôi là Cuong.",
            "answers": [
              "My name is Cuong.",
              "My name's Cuong."
            ],
            "hint": "Dùng My name is + Tên."
          },
          {
            "q": "Rất vui được gặp bạn, Sarah.",
            "answers": [
              "Nice to meet you, Sarah.",
              "Nice to meet you Sarah."
            ],
            "hint": "Dùng Nice to meet you + Tên."
          },
          {
            "q": "Bạn đánh vần tên bạn thế nào?",
            "answers": [
              "How do you spell your name?"
            ],
            "hint": "Dùng How do you spell your name?"
          },
          {
            "q": "Cảm ơn bạn. Tạm biệt.",
            "answers": [
              "Thank you. Goodbye.",
              "Thank you. Bye.",
              "Thank you, goodbye.",
              "Thank you, bye."
            ],
            "hint": "Ghép Thank you và Goodbye."
          },
          {
            "q": "Tạm biệt. Hẹn gặp lại ngày mai.",
            "answers": [
              "Goodbye. See you tomorrow.",
              "Bye. See you tomorrow.",
              "Goodbye, see you tomorrow.",
              "Bye, see you tomorrow."
            ],
            "hint": "Dùng Goodbye. See you tomorrow."
          }
        ]
      }
    ]
  }
];
