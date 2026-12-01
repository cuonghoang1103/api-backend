/**
 * Tiếng Anh Nền tảng A0 — Ngày 25. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_25: Lesson[] = [
  {
    "id": "a0d25-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: câu hỏi lịch sự",
    "goal": "Học xong bài này, bạn biết hạ nhẹ từ mở đầu Could/Would/May, lên giọng tự nhiên ở câu hỏi lịch sự và đọc chuẩn 16 từ vựng dùng ở cuối buổi phỏng vấn và trong email ngắn.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài Âm & từ",
        "items": [
          "Đọc nhẹ **dạng yếu** (weak form) của **Could** (/kəd/), **Would** (/wəd/) và đọc lướt nhẹ **May** (/meɪ/) ở đầu câu hỏi lịch sự.",
          "Nhấn đúng **trọng âm câu** vào động từ chính và danh từ, kết hợp lên giọng nhẹ ở cuối câu hỏi Có/Không.",
          "Thuộc nghĩa và phát âm Anh-Anh chuẩn của 16 từ dùng cuối buổi phỏng vấn và trong email ngắn.",
          "Luyện đọc 8 câu hỏi lịch sự và câu kết email với máy chấm phát âm."
        ]
      },
      {
        "t": "h",
        "text": "1. Phát âm câu hỏi lịch sự: đọc nhẹ đầu câu, nhấn vào ý chính"
      },
      {
        "t": "p",
        "text": "Trong tiếng Anh giao tiếp công việc, các từ mở đầu câu hỏi lịch sự như **Could** (có thể), **Would** (có muốn) và **May** (xin phép) là **từ chức năng** (từ giúp câu lịch sự hơn, không mang ý chính). Vì vậy, người bản xứ đọc lướt nhẹ các từ này (riêng **Could**, **Would** giảm nguyên âm thành **dạng yếu — weak form** là /kəd/, /wəd/; còn **May** vẫn đọc /meɪ/ nhưng không nhấn), rồi nhấn rõ vào **động từ chính** và **danh từ**."
      },
      {
        "t": "p",
        "text": "Về **ngữ điệu** (độ cao thấp của giọng nói cuối câu): với câu hỏi **Có/Không (Yes/No)** lịch sự, giọng cuối câu ==lên nhẹ (↗)== để nghe thân thiện, cởi mở. Với câu hỏi có từ để hỏi (**What, Who, When…**), giọng cuối câu ==hạ xuống nhẹ (↘)== tự nhiên."
      },
      {
        "t": "table",
        "head": [
          "Loại câu",
          "Từ đầu câu (đọc nhẹ)",
          "Từ chính (nhấn rõ)",
          "Ngữ điệu cuối câu"
        ],
        "rows": [
          [
            "Hỏi lịch sự Yes/No",
            "Could /kəd/ you…",
            "**conFIRM** the **SCHEdule**",
            "Lên nhẹ ↗"
          ],
          [
            "Hỏi lịch sự Yes/No",
            "Would /wəd/ you…",
            "**LIKE** my **CV**",
            "Lên nhẹ ↗"
          ],
          [
            "Xin phép lịch sự",
            "May /meɪ/ I… (nhẹ)",
            "**ASK** a **QUEStion**",
            "Lên nhẹ ↗"
          ],
          [
            "Hỏi Có/Không",
            "Is there any… (nhẹ)",
            "**TRAINing** for **INterns**",
            "Lên nhẹ ↗"
          ],
          [
            "Hỏi lấy thông tin (Wh-)",
            "What are the… (nhẹ)",
            "**NEXT STEPS**",
            "Hạ nhẹ ↘"
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi hay sai khi hỏi lịch sự và đọc từ",
        "items": [
          "Nhấn quá nặng vào đầu câu kiểu ~~COULD YOU confirm the schedule?~~ khiến câu nghe gắt và thiếu tự nhiên → Hạ giọng nhẹ ở **/kəd juː/**, chỉ nhấn vào **confirm** và **schedule**.",
          "Quên lên giọng ở cuối câu hỏi Yes/No lịch sự làm người nghe cảm giác bạn đang ra lệnh → Tập nhướn nhẹ giọng ở âm tiết cuối (**schedule ↗**, **interns ↗**).",
          "Đọc **schedule** thành ~~sờ-ke-đun~~ → Giọng Anh-Anh chuẩn là **/ˈʃedjuːl/** (âm đầu /ʃ/ như sờ nặng); giọng Mỹ là **/ˈskedʒuːl/**.",
          "Đọc **CV** thành ~~xê-vê~~ → Đọc theo bảng chữ cái tiếng Anh, nhấn chữ V: **/ˌsiː ˈviː/**.",
          "Đọc thiếu âm /ʃ/ trong **appreciate** thành ~~a-pri-xây~~ → Đọc đủ 4 âm tiết, nhấn âm 2: **/əˈpriːʃieɪt/**."
        ]
      },
      {
        "t": "note",
        "title": "Mẹo luyện nhịp câu hỏi lịch sự",
        "items": [
          "Đọc thầm phần mở đầu thật khẽ như đang lấy đà (**Could you… / May I…**), rồi vỗ tay nhẹ vào đúng 2 từ chính trong câu.",
          "Mỉm cười nhẹ khi nói câu hỏi lịch sự — khóe miệng nâng lên sẽ giúp giọng bạn tự nhiên sáng và mềm hơn hẳn."
        ]
      },
      {
        "t": "h",
        "text": "2. 16 từ vựng trọng tâm: cuối buổi phỏng vấn & email ngắn"
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "typical",
            "pos": "adj",
            "ipa": "/ˈtɪpɪkl/",
            "vi": "điển hình, thường ngày",
            "ex": "A typical day starts at nine.",
            "exVi": "Một ngày bình thường bắt đầu lúc 9 giờ.",
            "more": "Nhấn âm 1. Hay dùng trong cụm **a typical day** (một ngày làm việc thường lệ)."
          },
          {
            "w": "mentor",
            "pos": "n",
            "ipa": "/ˈmentɔː/",
            "vi": "người hướng dẫn, cố vấn",
            "ex": "He is my mentor.",
            "exVi": "Anh ấy là người hướng dẫn của tôi.",
            "more": "Trong công ty phần mềm, **mentor** là anh/chị kỹ sư kèm trực tiếp thực tập sinh. Âm /ɔː/ kéo dài, Anh-Anh không cong lưỡi chữ r."
          },
          {
            "w": "training",
            "pos": "n",
            "ipa": "/ˈtreɪnɪŋ/",
            "vi": "đào tạo, huấn luyện",
            "ex": "We have training on Monday.",
            "exVi": "Chúng tôi có buổi đào tạo vào thứ Hai.",
            "more": "Danh từ không đếm được: không viết ~~a training~~ hay ~~trainings~~. Dùng **any training** trong câu hỏi."
          },
          {
            "w": "schedule",
            "pos": "n",
            "ipa": "/ˈʃedjuːl/",
            "vi": "lịch trình, lịch hẹn",
            "ex": "Here is my schedule.",
            "exVi": "Đây là lịch trình của tôi.",
            "more": "Anh-Anh đọc **/ˈʃedjuːl/**, Mỹ đọc **/ˈskedʒuːl/**. Cả hai cách đọc đều đúng, bạn nên nghe quen cả hai."
          },
          {
            "w": "next step",
            "pos": "n",
            "ipa": "/ˌnekst ˈstep/",
            "vi": "bước tiếp theo",
            "ex": "What are the next steps?",
            "exVi": "Các bước tiếp theo là gì ạ?",
            "more": "Số nhiều là **next steps** /ˌnekst ˈsteps/ — nhớ bật nhẹ âm /s/ ở cuối."
          },
          {
            "w": "result",
            "pos": "n",
            "ipa": "/rɪˈzʌlt/",
            "vi": "kết quả",
            "ex": "When do I get the result?",
            "exVi": "Khi nào tôi nhận được kết quả ạ?",
            "more": "Từ ôn tập. Nhấn âm 2 (/ˈzʌlt/), không nhấn âm 1 ~~RÍ-zật~~."
          },
          {
            "w": "email",
            "pos": "n",
            "ipa": "/ˈiːmeɪl/",
            "vi": "thư điện tử, email",
            "ex": "Thank you for your email.",
            "exVi": "Cảm ơn email của anh/chị.",
            "more": "Cũng dùng như động từ (gửi email): **Please email me** (Xin hãy gửi email cho tôi)."
          },
          {
            "w": "subject",
            "pos": "n",
            "ipa": "/ˈsʌbdʒɪkt/",
            "vi": "tiêu đề (email), chủ đề",
            "ex": "Please check the email subject.",
            "exVi": "Vui lòng kiểm tra tiêu đề email.",
            "more": "Nhấn âm 1. Dòng **Subject** là tiêu đề email — luôn điền đầy đủ trước khi gửi."
          },
          {
            "w": "attach",
            "pos": "v",
            "ipa": "/əˈtætʃ/",
            "vi": "đính kèm (tệp)",
            "ex": "Please attach your CV.",
            "exVi": "Vui lòng đính kèm CV của bạn.",
            "more": "Nhấn âm 2, âm cuối /tʃ/ bật gió rõ ràng."
          },
          {
            "w": "CV",
            "pos": "n",
            "ipa": "/ˌsiː ˈviː/",
            "vi": "hồ sơ xin việc, sơ yếu lý lịch",
            "ex": "Here is my CV.",
            "exVi": "Đây là CV của tôi.",
            "more": "Anh-Anh dùng **CV** (nhấn chữ V); tiếng Anh Mỹ thường gọi là **résumé**. Cụm hay gặp: **bring your CV** (**bring** /brɪŋ/ = mang theo)."
          },
          {
            "w": "available",
            "pos": "adj",
            "ipa": "/əˈveɪləbl/",
            "vi": "rảnh, có thể tham gia",
            "ex": "I am available on Tuesday.",
            "exVi": "Tôi rảnh vào thứ Ba.",
            "more": "4 âm tiết, nhấn âm 2. Dùng xác nhận lịch phỏng vấn lịch sự hơn từ **free**."
          },
          {
            "w": "confirm",
            "pos": "v",
            "ipa": "/kənˈfɜːm/",
            "vi": "xác nhận",
            "ex": "Please confirm the schedule.",
            "exVi": "Vui lòng xác nhận lịch hẹn.",
            "more": "Từ ôn tập. Nhấn âm 2 với nguyên âm dài /ɜː/. Cụm hay dùng: **confirm the schedule** (xác nhận lịch)."
          },
          {
            "w": "appreciate",
            "pos": "v",
            "ipa": "/əˈpriːʃieɪt/",
            "vi": "trân trọng, cảm kích",
            "ex": "I appreciate your time.",
            "exVi": "Tôi rất trân trọng thời gian của anh/chị.",
            "more": "4 âm tiết, nhấn âm 2, nhớ đọc rõ âm /ʃ/ (sờ nặng) ở âm tiết thứ 3."
          },
          {
            "w": "Dear",
            "pos": "adj",
            "ipa": "/dɪə/",
            "vi": "Kính gửi (mở đầu email)",
            "ex": "Dear Ms Lan,",
            "exVi": "Kính gửi chị Lan,",
            "more": "Đi với **Ms** /mɪz/ (cô/chị — dùng lịch sự cho mọi phụ nữ) hoặc **Mr** /ˈmɪstə/ (anh/ông). Luôn viết hoa và có dấu phẩy cuối dòng."
          },
          {
            "w": "Best regards",
            "pos": "phrase",
            "ipa": "/best rɪˈɡɑːdz/",
            "vi": "Trân trọng (kết thúc email)",
            "ex": "Best regards, Minh",
            "exVi": "Trân trọng, Minh",
            "more": "Cụm ký tên lịch sự dùng cho hầu hết email công việc. Luôn có **s** ở cuối **regards**."
          },
          {
            "w": "look forward to",
            "pos": "phrase",
            "ipa": "/lʊk ˈfɔːwəd tuː/",
            "vi": "mong chờ, mong đợi",
            "ex": "I look forward to hearing from you.",
            "exVi": "Tôi rất mong nhận được tin từ anh/chị.",
            "more": "QUAN TRỌNG: sau **look forward to** phải dùng **V-ing** (**hearing** — **hear** /hɪə/ = nghe tin) hoặc **danh từ** (**the interview**). Không dùng ~~look forward to hear~~."
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d25-phat-am",
        "title": "Luyện phát âm: 8 câu hỏi lịch sự & câu email",
        "note": "Đọc nhẹ từ đầu câu (Could, May, Is there), nhấn rõ vào từ mang ý chính và lên giọng nhẹ ở câu hỏi Yes/No.",
        "items": [
          {
            "text": "Could you confirm the schedule?",
            "ipa": "kəd juː kənfɜːm ðə ʃedjuːl",
            "vi": "Anh/chị có thể xác nhận lịch hẹn giúp em được không ạ?"
          },
          {
            "text": "May I ask a question?",
            "ipa": "meɪ aɪ ɑːsk ə kwestʃən",
            "vi": "Em có thể hỏi một câu được không ạ?"
          },
          {
            "text": "Is there any training for interns?",
            "ipa": "ɪz ðeə eni treɪnɪŋ fə ɪntɜːnz",
            "vi": "Công ty có đào tạo cho thực tập sinh không ạ?"
          },
          {
            "text": "What does a typical day look like?",
            "ipa": "wɒt dʌz ə tɪpɪkl deɪ lʊk laɪk",
            "vi": "Một ngày làm việc điển hình diễn ra như thế nào ạ?"
          },
          {
            "text": "Who will be my mentor?",
            "ipa": "huː wɪl biː maɪ mentɔː",
            "vi": "Ai sẽ là người hướng dẫn của em ạ?"
          },
          {
            "text": "What are the next steps?",
            "ipa": "wɒt ɑː ðə nekst steps",
            "vi": "Các bước tiếp theo là gì ạ?"
          },
          {
            "text": "I appreciate your time.",
            "ipa": "aɪ əpriːʃieɪt jɔː taɪm",
            "vi": "Em rất trân trọng thời gian của anh/chị."
          },
          {
            "text": "I look forward to hearing from you.",
            "ipa": "aɪ lʊk fɔːwəd tə hɪərɪŋ frɒm juː",
            "vi": "Em rất mong nhận được tin từ anh/chị."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d25-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: hỏi lại HR và viết email ngắn",
    "goal": "Học xong bài này, bạn biết đặt câu hỏi thông minh cuối buổi phỏng vấn, kết thúc chuyên nghiệp và viết email xác nhận hoặc cảm ơn đúng khung 5 dòng.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài Mẫu câu & hội thoại",
        "items": [
          "Biết 4 câu hỏi ngắn gọn khi nhà tuyển dụng hỏi **Do you have any questions for us?**.",
          "Nói trọn câu kết thúc buổi phỏng vấn với **Thank you for your time** và **look forward to + V-ing/N**.",
          "Nắm khung **5 dòng** để viết email xác nhận lịch phỏng vấn và email cảm ơn sau phỏng vấn.",
          "Nghe hiểu cuộc gọi mời phỏng vấn từ HR và ghép, dịch đúng từng dòng email."
        ]
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "What does a typical day look like for + N? / Is there any training for + N?",
            "vi": "Hỏi về một ngày làm việc điển hình (**look like** = diễn ra/trông như thế nào) và chương trình đào tạo cho thực tập sinh.",
            "examples": [
              {
                "en": "What does a typical day look like for an intern?",
                "vi": "Một ngày làm việc điển hình của thực tập sinh diễn ra như thế nào ạ?"
              },
              {
                "en": "Is there any training for interns?",
                "vi": "Công ty có đào tạo cho thực tập sinh không ạ?"
              },
              {
                "en": "Is there any training in the first week?",
                "vi": "Tuần đầu tiên có buổi đào tạo nào không ạ?"
              }
            ]
          },
          {
            "formula": "Who will be my + N? / What are the next steps?",
            "vi": "Hỏi người hướng dẫn (**will** = sẽ — tạm học thuộc cả cụm **Who will be my mentor?**) và quy trình tiếp theo.",
            "examples": [
              {
                "en": "Who will be my mentor?",
                "vi": "Ai sẽ là người hướng dẫn của em ạ?"
              },
              {
                "en": "What are the next steps?",
                "vi": "Các bước tiếp theo là gì ạ?"
              },
              {
                "en": "When do I get the result?",
                "vi": "Khi nào em nhận được kết quả ạ?"
              }
            ]
          },
          {
            "formula": "Thank you for + N. I look forward to + V-ing / N.",
            "vi": "Lời cảm ơn và kết thúc lịch sự cuối buổi phỏng vấn hoặc cuối email. Nhớ dùng **V-ing** hoặc **danh từ** sau **look forward to**.",
            "examples": [
              {
                "en": "Thank you for your time. I look forward to hearing from you.",
                "vi": "Cảm ơn thời gian của anh/chị. Em rất mong nhận được tin từ anh/chị."
              },
              {
                "en": "I appreciate your time today.",
                "vi": "Em rất trân trọng thời gian của anh/chị hôm nay."
              },
              {
                "en": "I look forward to the interview.",
                "vi": "Em rất mong chờ buổi phỏng vấn ạ."
              }
            ]
          },
          {
            "formula": "I am available + on [thứ] + at [giờ].",
            "vi": "Xác nhận khung giờ bạn rảnh khi nhận lời mời phỏng vấn qua điện thoại hoặc email.",
            "examples": [
              {
                "en": "I am available on Tuesday at 2 p.m.",
                "vi": "Em rảnh vào thứ Ba lúc 2 giờ chiều ạ."
              },
              {
                "en": "I am available on Thursday morning.",
                "vi": "Em rảnh vào sáng thứ Năm ạ."
              },
              {
                "en": "Thank you for the interview schedule.",
                "vi": "Cảm ơn anh/chị về lịch phỏng vấn ạ."
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "Subject → Dear Ms/Mr + Tên → 1 câu mục đích → 1–2 câu nội dung → Best regards, + Tên bạn",
        "vi": "Khung 5 dòng chuẩn cho email ngắn đi thực tập. Với người nước ngoài, bạn viết **Dear Ms/Mr + họ** (vd: **Dear Mr Smith,**). Với HR người Việt (nhiều người trùng họ Nguyễn, Trần…), viết **Dear Ms Lan,** hoặc **Dear Mr Minh,** là lịch sự và dễ hiểu nhất."
      },
      {
        "t": "h",
        "text": "Hai email mẫu theo đúng khung 5 dòng"
      },
      {
        "t": "table",
        "head": [
          "Dòng",
          "Email 1: Xác nhận lịch phỏng vấn",
          "Email 2: Cảm ơn sau phỏng vấn"
        ],
        "rows": [
          [
            "1. Subject (Tiêu đề)",
            "Interview Schedule - Nguyen Minh",
            "Thank you - IT Intern Interview"
          ],
          [
            "2. Lời chào",
            "Dear Ms Lan,",
            "Dear Ms Lan,"
          ],
          [
            "3. Mục đích",
            "Thank you for your email about the IT intern interview.",
            "Thank you for your time today."
          ],
          [
            "4. Nội dung",
            "I am available on Tuesday at 2 p.m. I look forward to the interview.",
            "I appreciate our interview today. I look forward to hearing from you."
          ],
          [
            "5. Ký tên",
            "Best regards, Minh",
            "Best regards, Minh"
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi hay sai khi viết email ngắn",
        "items": [
          "Viết ~~Dear Sir Minh,~~ hoặc ~~Hi teacher,~~ → Không ghép **Sir** với tên riêng và HR không phải giáo viên. Hãy viết **Dear Mr Minh,** hoặc **Dear Ms Lan,**.",
          "Viết thường không viết hoa chữ đầu câu, chữ **I**, tên riêng và thứ: ~~dear ms lan, i am available on tuesday.~~ → Phải viết hoa chuẩn: **Dear Ms Lan, I am available on Tuesday.**",
          "Để trống dòng **Subject** → HR không biết email về việc gì và rất dễ bỏ sót. Luôn viết tiêu đề ngắn gọn, rõ tên bạn.",
          "Viết ~~I look forward to hear from you.~~ → Sai ngữ pháp! Sau **look forward to** phải là **V-ing**: **I look forward to ==hearing== from you.**"
        ]
      },
      {
        "t": "dialogue",
        "title": "Hội thoại: 2 phút cuối buổi phỏng vấn thực tập IT",
        "lines": [
          {
            "who": "Ms Lan (HR)",
            "role": "a",
            "text": "Thank you for your answers, Nam. Do you have any questions for us?",
            "vi": "Cảm ơn các câu trả lời của em, Nam. Em có câu hỏi nào cho bên chị không?"
          },
          {
            "who": "Nam",
            "role": "b",
            "text": "Yes, thank you. What does a typical day look like for an intern?",
            "vi": "Dạ có, cảm ơn chị. Một ngày làm việc điển hình của thực tập sinh diễn ra như thế nào ạ?"
          },
          {
            "who": "Ms Lan (HR)",
            "role": "a",
            "text": "Good question. Usually, interns start at 9 a.m. In the morning, you code and fix small bugs with your team.",
            "vi": "Câu hỏi hay đấy. Thường thì thực tập sinh bắt đầu lúc 9 giờ sáng. Buổi sáng em code và sửa các lỗi nhỏ cùng nhóm."
          },
          {
            "who": "Nam",
            "role": "b",
            "text": "Great, thank you. Is there any training for interns, and who will be my mentor?",
            "vi": "Tuyệt quá, cảm ơn chị. Công ty có đào tạo cho thực tập sinh không ạ, và ai sẽ là người hướng dẫn của em ạ?"
          },
          {
            "who": "Ms Lan (HR)",
            "role": "a",
            "text": "Yes, we have training in the first week. A developer in our team will be your mentor.",
            "vi": "Có em, bên chị có đào tạo trong tuần đầu tiên. Một lập trình viên trong nhóm sẽ là người hướng dẫn của em."
          },
          {
            "who": "Nam",
            "role": "b",
            "text": "Thank you. What are the next steps?",
            "vi": "Cảm ơn chị. Các bước tiếp theo là gì ạ?"
          },
          {
            "who": "Ms Lan (HR)",
            "role": "a",
            "text": "We will email you the result next Monday.",
            "vi": "Bên chị sẽ gửi email thông báo kết quả cho em vào thứ Hai tuần sau."
          },
          {
            "who": "Nam",
            "role": "b",
            "text": "Thank you for your time today. I appreciate it. I look forward to hearing from you.",
            "vi": "Cảm ơn thời gian của chị hôm nay. Em rất trân trọng buổi phỏng vấn này. Em rất mong nhận được tin từ chị ạ."
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d25-nghe",
        "title": "Bài nghe: HR gọi điện mời phỏng vấn",
        "note": "Nghe kỹ 4 thông tin: **thứ**, **giờ**, **địa điểm** và **những thứ cần mang theo** (**bring** = mang theo).",
        "lines": [
          {
            "who": "Ms Hoa (HR)",
            "voice": "uk-nu",
            "text": "Hello, is this Huy? I am Hoa from TechViet Company.",
            "vi": "Alo, có phải Huy không em? Chị là Hoa từ công ty TechViet."
          },
          {
            "who": "Huy",
            "voice": "uk-nam",
            "text": "Yes, hello Ms Hoa. Good morning.",
            "vi": "Dạ vâng, em chào chị Hoa. Chào buổi sáng chị ạ."
          },
          {
            "who": "Ms Hoa (HR)",
            "voice": "uk-nu",
            "text": "Thank you for your CV. We would like to meet you for an IT intern interview.",
            "vi": "Cảm ơn CV của em. Bên chị muốn gặp em cho buổi phỏng vấn thực tập sinh IT."
          },
          {
            "who": "Huy",
            "voice": "uk-nam",
            "text": "Great! When is the interview, please?",
            "vi": "Tuyệt quá ạ! Xin hỏi buổi phỏng vấn vào khi nào ạ?"
          },
          {
            "who": "Ms Hoa (HR)",
            "voice": "uk-nu",
            "text": "It is on Wednesday at 2:30 p.m. Are you available?",
            "vi": "Vào thứ Tư lúc 2 giờ 30 chiều. Em có rảnh không?"
          },
          {
            "who": "Huy",
            "voice": "uk-nam",
            "text": "Yes, I am available on Wednesday at 2:30 p.m. Where is your office?",
            "vi": "Dạ có, em rảnh vào thứ Tư lúc 2 giờ 30 chiều ạ. Văn phòng bên chị ở đâu ạ?"
          },
          {
            "who": "Ms Hoa (HR)",
            "voice": "uk-nu",
            "text": "Our office is in Building B, on the third floor, next to the reception. Please bring your CV and your laptop.",
            "vi": "Văn phòng bên chị ở Tòa nhà B, tầng 3, cạnh quầy lễ tân. Em nhớ mang theo CV và laptop nhé."
          },
          {
            "who": "Huy",
            "voice": "uk-nam",
            "text": "Okay, thank you! Building B, third floor, my CV and my laptop. Could you email me the schedule, please?",
            "vi": "Dạ vâng, cảm ơn chị! Tòa nhà B, tầng 3, CV và laptop của em. Chị có thể gửi email lịch hẹn cho em không ạ?"
          },
          {
            "who": "Ms Hoa (HR)",
            "voice": "uk-nu",
            "text": "Sure. I will email you today. See you on Wednesday!",
            "vi": "Được chứ. Hôm nay chị sẽ gửi email cho em. Hẹn gặp em vào thứ Tư nhé!"
          },
          {
            "who": "Huy",
            "voice": "uk-nam",
            "text": "Thank you very much, Ms Hoa. I look forward to the interview.",
            "vi": "Em cảm ơn chị Hoa rất nhiều. Em rất mong chờ buổi phỏng vấn ạ."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d25-nghe-hieu",
        "title": "Nghe hiểu cuộc gọi từ HR",
        "items": [
          {
            "q": "Buổi phỏng vấn của Huy diễn ra vào khi nào?",
            "options": [
              "Thứ Ba lúc 2:00 chiều",
              "Thứ Tư lúc 2:30 chiều",
              "Thứ Năm lúc 2:30 chiều",
              "Thứ Tư lúc 9:00 sáng"
            ],
            "correct": 1,
            "why": "Chị Hoa nói rõ: **It is on Wednesday at 2:30 p.m.** (Thứ Tư lúc 2 giờ 30 chiều)."
          },
          {
            "q": "Văn phòng công ty TechViet nằm ở đâu?",
            "options": [
              "Tòa nhà A, tầng 2",
              "Tòa nhà B, tầng 1",
              "Tòa nhà B, tầng 3, cạnh quầy lễ tân",
              "Tòa nhà B, tầng 3, đối diện căng tin"
            ],
            "correct": 2,
            "why": "Trong đoạn nghe: **Our office is in Building B, on the third floor, next to the reception.** (Tòa nhà B, tầng 3, cạnh quầy lễ tân)."
          },
          {
            "q": "Huy cần mang theo những gì đến buổi phỏng vấn?",
            "options": [
              "Chỉ cần mang CV",
              "CV và laptop",
              "Sách tiếng Anh và laptop",
              "Không cần mang gì"
            ],
            "correct": 1,
            "why": "Chị Hoa dặn: **Please bring your CV and your laptop.** (Em nhớ mang theo CV và laptop nhé)."
          },
          {
            "q": "Huy đã nhờ chị Hoa làm gì ở cuối cuộc gọi?",
            "options": [
              "Đổi lịch sang thứ Năm",
              "Gửi email lịch phỏng vấn cho Huy",
              "Nói chậm lại",
              "Giới thiệu người hướng dẫn"
            ],
            "correct": 1,
            "why": "Huy hỏi lịch sự: **Could you email me the schedule, please?** (Chị có thể gửi email lịch hẹn cho em không ạ?)."
          },
          {
            "q": "Câu kết nào Huy đã dùng để bày tỏ sự mong chờ buổi phỏng vấn?",
            "options": [
              "I look forward to the interview.",
              "I look forward to hear from you.",
              "Hi teacher, see you.",
              "I am not available."
            ],
            "correct": 0,
            "why": "Huy nói: **I look forward to the interview.** Sau **look forward to** dùng danh từ (**the interview**) hoặc **V-ing**, không dùng ~~hear~~."
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d25-ghep",
        "title": "Ghép câu hỏi phỏng vấn & câu email",
        "items": [
          {
            "vi": "Một ngày làm việc điển hình của thực tập sinh diễn ra như thế nào?",
            "chips": [
              "What",
              "does",
              "a typical day",
              "look like",
              "for an intern?",
              "do",
              "is"
            ],
            "answer": [
              "What",
              "does",
              "a typical day",
              "look like",
              "for an intern?"
            ]
          },
          {
            "vi": "Ai sẽ là người hướng dẫn của tôi?",
            "chips": [
              "Who",
              "will",
              "be",
              "my mentor?",
              "is",
              "are"
            ],
            "answer": [
              "Who",
              "will",
              "be",
              "my mentor?"
            ]
          },
          {
            "vi": "Công ty có đào tạo cho thực tập sinh không?",
            "chips": [
              "Is there",
              "any training",
              "for interns?",
              "Are there",
              "a training"
            ],
            "answer": [
              "Is there",
              "any training",
              "for interns?"
            ]
          },
          {
            "vi": "Các bước tiếp theo là gì?",
            "chips": [
              "What",
              "are",
              "the next",
              "steps?",
              "is",
              "step?"
            ],
            "answer": [
              "What",
              "are",
              "the next",
              "steps?"
            ]
          },
          {
            "vi": "Tôi rảnh vào thứ Ba lúc 2 giờ chiều.",
            "chips": [
              "I am",
              "available",
              "on Tuesday",
              "at 2 p.m.",
              "in Tuesday",
              "on 2 p.m."
            ],
            "answer": [
              "I am",
              "available",
              "on Tuesday",
              "at 2 p.m."
            ]
          },
          {
            "vi": "Tôi rất mong nhận được tin từ anh/chị.",
            "chips": [
              "I",
              "look forward",
              "to",
              "hearing",
              "from you.",
              "hear"
            ],
            "answer": [
              "I",
              "look forward",
              "to",
              "hearing",
              "from you."
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d25-dich",
        "title": "Dịch Việt → Anh: câu hỏi & email ngắn",
        "kind": "translate",
        "grammar": "Chú ý viết hoa đầu câu, thứ trong tuần và dùng đúng V-ing sau look forward to.",
        "items": [
          {
            "q": "Cảm ơn thời gian của anh/chị.",
            "answers": [
              "Thank you for your time.",
              "Thanks for your time."
            ],
            "hint": "Thank you for + danh từ"
          },
          {
            "q": "Ai sẽ là người hướng dẫn của tôi?",
            "answers": [
              "Who will be my mentor?"
            ],
            "hint": "Who will be ...?"
          },
          {
            "q": "Các bước tiếp theo là gì?",
            "answers": [
              "What are the next steps?"
            ],
            "hint": "next steps ở số nhiều nên dùng are"
          },
          {
            "q": "Tôi rảnh vào thứ Ba lúc 2 giờ chiều.",
            "answers": [
              "I am available on Tuesday at 2 p.m.",
              "I'm available on Tuesday at 2 p.m.",
              "I am available on Tuesday at 2:00 p.m.",
              "I'm available on Tuesday at 2:00 p.m.",
              "I am available on Tuesday at two p.m.",
              "I'm available on Tuesday at two p.m.",
              "I am available at 2 p.m. on Tuesday.",
              "I'm available at 2 p.m. on Tuesday.",
              "I am available at 2:00 p.m. on Tuesday.",
              "I'm available at 2:00 p.m. on Tuesday.",
              "I am available at two p.m. on Tuesday.",
              "I'm available at two p.m. on Tuesday.",
              "I am free on Tuesday at 2 p.m.",
              "I'm free on Tuesday at 2 p.m.",
              "I am free on Tuesday at 2:00 p.m.",
              "I'm free on Tuesday at 2:00 p.m.",
              "I am free on Tuesday at two p.m.",
              "I'm free on Tuesday at two p.m.",
              "I am free at 2 p.m. on Tuesday.",
              "I'm free at 2 p.m. on Tuesday.",
              "I am free at 2:00 p.m. on Tuesday.",
              "I'm free at 2:00 p.m. on Tuesday.",
              "I am free at two p.m. on Tuesday.",
              "I'm free at two p.m. on Tuesday."
            ],
            "hint": "dùng available; on + thứ, at + giờ"
          },
          {
            "q": "Tôi rất mong nhận được tin từ anh/chị.",
            "answers": [
              "I look forward to hearing from you."
            ],
            "hint": "Sau look forward to dùng V-ing (hearing)"
          }
        ]
      }
    ]
  },
  {
    "id": "a0d25-noi",
    "kind": "speaking",
    "title": "Nói: hỏi lại nhà tuyển dụng & kết thúc phỏng vấn",
    "goal": "Học xong bài này, bạn tự tin đặt 2 câu hỏi ngắn cho nhà tuyển dụng và nói câu kết thúc lịch sự, tự nhiên.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài Nói",
        "items": [
          "Đọc to các câu trả lời mẫu để quen miệng với 2 câu hỏi cuối buổi phỏng vấn.",
          "Áp dụng mẹo giảm hồi hộp và lên giọng nhẹ để câu hỏi nghe thân thiện.",
          "Tự trả lời 5 tình huống cuối buổi phỏng vấn thực tập IT."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "Yes, thank you. First, what does a typical day look like for an intern? And is there any training for interns?",
            "vi": "Dạ có, cảm ơn anh/chị. Đầu tiên, một ngày làm việc điển hình của thực tập sinh diễn ra như thế nào ạ? Và công ty có đào tạo cho thực tập sinh không ạ?"
          },
          {
            "en": "Yes, I have two questions. Who will be my mentor, and what are the next steps?",
            "vi": "Dạ có, em có hai câu hỏi ạ. Ai sẽ là người hướng dẫn của em, và các bước tiếp theo là gì ạ?"
          },
          {
            "en": "May I ask a question? When do I get the interview result?",
            "vi": "Em có thể hỏi một câu được không ạ? Khi nào em nhận được kết quả phỏng vấn ạ?"
          },
          {
            "en": "Yes, I am available on Tuesday at 2 p.m. Could you email me the schedule, please?",
            "vi": "Dạ vâng, em rảnh vào thứ Ba lúc 2 giờ chiều ạ. Anh/chị có thể gửi email lịch hẹn cho em không ạ?"
          },
          {
            "en": "Thank you very much for your time today. I appreciate it. I look forward to hearing from you.",
            "vi": "Cảm ơn thời gian của anh/chị hôm nay rất nhiều. Em rất trân trọng điều đó. Em rất mong nhận được tin từ anh/chị ạ."
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói ở cuối buổi phỏng vấn",
        "items": [
          "Đừng bao giờ trả lời ~~No, I have no questions.~~ rồi im lặng — nhà tuyển dụng sẽ nghĩ bạn chưa thực sự quan tâm đến công ty. Chỉ cần nhớ đúng **2 câu tủ** là đủ ghi điểm.",
          "Nếu hơi run, hãy hít một hơi ngắn, nói **Yes, thank you.** rồi đọc chậm rãi từng cụm: **What does a typical day… look like… for an intern?**.",
          "Nếu chợt quên câu tiếp theo, dùng ngay câu câu giờ đã học: **Well…** hoặc **Let me think…** thay vì im lặng hay nói ờ… à….",
          "Cuối buổi luôn mỉm cười và nói trọn câu kết: **Thank you for your time. I look forward to hearing from you.**"
        ]
      },
      {
        "t": "speak",
        "id": "a0d25-luyen-noi",
        "part": "1",
        "questions": [
          "Do you have any questions about a typical day for an intern?",
          "Do you have any questions about training or your mentor?",
          "What do you ask about the next steps?",
          "We have an interview on Tuesday at 2 p.m. Are you available?",
          "Please ask the interviewer two questions, and finish with \"Thank you for your time.\""
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d25-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 25",
    "goal": "Củng cố từ vựng, câu hỏi phỏng vấn, khung email 5 dòng và ôn tập kiến thức trọng tâm các ngày trước.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Nội dung bài tập hôm nay",
        "items": [
          "Điền từ (8 câu) và trắc nghiệm (6 câu), gồm hơn 1/3 câu ôn các ngày trước.",
          "Ghép hoàn chỉnh 1 email xác nhận lịch phỏng vấn theo từng dòng (4 mục).",
          "Nghe chép 5 cụm từ quan trọng cho phỏng vấn và email.",
          "Dịch Việt → Anh 4 dòng email cảm ơn và 2 câu ôn tập (6 câu)."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d25-bt-dien",
        "title": "Điền 1 từ thích hợp vào chỗ trống",
        "kind": "fill",
        "grammar": "Kết hợp ôn giới từ, thì quá khứ đơn, cấu trúc dự định và mẫu câu Ngày 25.",
        "items": [
          {
            "q": "[Ôn] The interview is ___ Tuesday at 2 p.m.",
            "answers": [
              "on"
            ],
            "hint": "Giới từ đi trước thứ trong tuần"
          },
          {
            "q": "[Ôn] Yesterday, I ___ a bug in my Python project.",
            "answers": [
              "fixed"
            ],
            "hint": "Quá khứ đơn của động từ fix"
          },
          {
            "q": "[Ôn] I am good ___ coding in Java.",
            "answers": [
              "at"
            ],
            "hint": "Cụm 'giỏi về việc gì'"
          },
          {
            "q": "[Ôn] Next month, I am going ___ start my internship.",
            "answers": [
              "to"
            ],
            "hint": "Cấu trúc dự định tương lai: be going ___ + V"
          },
          {
            "q": "I look forward to ___ from you.",
            "answers": [
              "hearing"
            ],
            "hint": "Sau look forward to dùng V-ing của hear"
          },
          {
            "q": "What ___ a typical day look like for an intern?",
            "answers": [
              "does"
            ],
            "hint": "a typical day là chủ ngữ số ít"
          },
          {
            "q": "___ there any training for interns?",
            "answers": [
              "Is",
              "is"
            ],
            "hint": "training là danh từ không đếm được"
          },
          {
            "q": "Who ___ be my mentor?",
            "answers": [
              "will"
            ],
            "hint": "Cụm hỏi 'Ai sẽ là người hướng dẫn của tôi?'"
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d25-bt-trac-nghiem",
        "title": "Trắc nghiệm nhanh: email, phát âm & ôn tập",
        "items": [
          {
            "q": "Cách mở đầu email nào ĐÚNG khi gửi cho chị Lan (nhân sự)?",
            "options": [
              "Dear Sir Lan,",
              "Hi teacher,",
              "Dear Ms Lan,",
              "dear ms lan,"
            ],
            "correct": 2,
            "why": "Mở đầu email lịch sự viết **Dear Ms + tên**, viết hoa đúng quy tắc và có dấu phẩy cuối dòng. Không dùng ~~Sir~~ cho nữ, không gọi HR là ~~teacher~~."
          },
          {
            "q": "Chọn câu kết email ĐÚNG ngữ pháp:",
            "options": [
              "I look forward to hear from you.",
              "I look forward to hearing from you.",
              "I look forward hearing from you.",
              "I looking forward to hear from you."
            ],
            "correct": 1,
            "why": "Sau **look forward to** phải dùng **V-ing** (**hearing**) hoặc danh từ, không dùng động từ nguyên thể ~~hear~~."
          },
          {
            "q": "Phiên âm Anh-Anh đúng của từ **schedule** là gì?",
            "options": [
              "/ˈʃedjuːl/",
              "/ˈtɪpɪkl/",
              "/ˈmentɔː/",
              "/əˈtætʃ/"
            ],
            "correct": 0,
            "why": "Trong tiếng Anh-Anh, **schedule** đọc là **/ˈʃedjuːl/** (âm đầu /ʃ/). Tiếng Anh Mỹ đọc là /ˈskedʒuːl/."
          },
          {
            "q": "[Ôn] Chọn câu dùng đúng **a / an**:",
            "options": [
              "I am a IT student at FPT University.",
              "I am an IT student at FPT University.",
              "I am an university student.",
              "I am a intern."
            ],
            "correct": 1,
            "why": "**IT** bắt đầu bằng âm nguyên âm /aɪ/ nên dùng **an IT student**. Còn **university** bắt đầu bằng âm /j/ nên dùng **a university**, và **intern** dùng **an intern**."
          },
          {
            "q": "[Ôn] Khi nghe không rõ câu hỏi phỏng vấn, câu nào lịch sự và tự nhiên nhất?",
            "options": [
              "Sorry, slowly, please.",
              "Repeat!",
              "Could you repeat that, please?",
              "I don't know."
            ],
            "correct": 2,
            "why": "**Could you repeat that, please?** là câu sống sót lịch sự chuẩn bản xứ. Không nói cụt ~~Sorry, slowly, please.~~ hay ra lệnh ~~Repeat!~~."
          },
          {
            "q": "[Ôn] Khi nhà tuyển dụng hỏi điểm yếu (**What is your weakness?**), cách trả lời nào tốt nhất?",
            "options": [
              "I have no weakness.",
              "My weakness is public speaking, but I'm working on it.",
              "I am always late.",
              "I don't like teamwork."
            ],
            "correct": 1,
            "why": "Nêu điểm yếu trung thực kèm cụm **but I'm working on it** cho thấy bạn có tinh thần học hỏi và cải thiện bản thân."
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d25-bt-ghep-email",
        "title": "Ghép hoàn chỉnh email xác nhận lịch phỏng vấn",
        "items": [
          {
            "vi": "Dòng 1 — Tiêu đề (Subject): Lịch phỏng vấn - Nguyễn Minh",
            "chips": [
              "Subject:",
              "Interview",
              "Schedule",
              "-",
              "Nguyen Minh",
              "Hi",
              "My"
            ],
            "answer": [
              "Subject:",
              "Interview",
              "Schedule",
              "-",
              "Nguyen Minh"
            ]
          },
          {
            "vi": "Dòng 2 — Lời chào mở đầu: Kính gửi chị Lan,",
            "chips": [
              "Dear",
              "Ms",
              "Lan,",
              "Sir",
              "teacher,"
            ],
            "answer": [
              "Dear",
              "Ms",
              "Lan,"
            ]
          },
          {
            "vi": "Dòng 3 — Nội dung: Cảm ơn email của chị. Tôi rảnh vào thứ Tư lúc 10 giờ sáng.",
            "chips": [
              "Thank you",
              "for your email.",
              "I am available",
              "on Wednesday",
              "at 10 a.m.",
              "in Wednesday"
            ],
            "answer": [
              "Thank you",
              "for your email.",
              "I am available",
              "on Wednesday",
              "at 10 a.m."
            ]
          },
          {
            "vi": "Dòng 4 — Kết thúc & ký tên: Tôi rất mong chờ buổi phỏng vấn. Trân trọng, Minh",
            "chips": [
              "I look forward",
              "to",
              "the interview.",
              "Best regards,",
              "Minh",
              "Best regard,"
            ],
            "answer": [
              "I look forward",
              "to",
              "the interview.",
              "Best regards,",
              "Minh"
            ]
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d25-bt-nghe-chep",
        "title": "Nghe chép 5 cụm từ phỏng vấn & email",
        "items": [
          {
            "label": "Cụm 1 (kết thúc email)",
            "spell": "look forward to",
            "answer": "look forward to"
          },
          {
            "label": "Cụm 2 (ký tên email)",
            "spell": "Best regards",
            "answer": "Best regards",
            "alt": [
              "best regards"
            ]
          },
          {
            "label": "Cụm 3 (hỏi cuối buổi phỏng vấn)",
            "spell": "next steps",
            "answer": "next steps"
          },
          {
            "label": "Cụm 4 (xác nhận lịch hẹn)",
            "spell": "available on Tuesday",
            "answer": "available on Tuesday",
            "alt": [
              "available on tuesday"
            ]
          },
          {
            "label": "Cụm 5 (Ôn — câu câu giờ khi phỏng vấn)",
            "spell": "That is a good question",
            "answer": "That is a good question",
            "alt": [
              "That's a good question",
              "that is a good question"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d25-bt-dich",
        "title": "Dịch Việt → Anh: 4 dòng email cảm ơn & 2 câu ôn tập",
        "kind": "translate",
        "grammar": "Viết đúng chữ hoa, dấu phẩy/chấm cuối câu như một email thật.",
        "items": [
          {
            "q": "[Email — Lời chào] Kính gửi anh Minh,",
            "answers": [
              "Dear Mr Minh,",
              "Dear Mr. Minh,"
            ],
            "hint": "Dear + Mr + tên + dấu phẩy"
          },
          {
            "q": "[Email — Mục đích] Cảm ơn thời gian của anh hôm nay.",
            "answers": [
              "Thank you for your time today.",
              "Thanks for your time today."
            ],
            "hint": "Thank you for your time today."
          },
          {
            "q": "[Email — Nội dung] Tôi rất trân trọng buổi phỏng vấn và rất mong nhận được tin từ anh.",
            "answers": [
              "I appreciate the interview and I look forward to hearing from you.",
              "I appreciate the interview, and I look forward to hearing from you.",
              "I appreciate the interview and look forward to hearing from you."
            ],
            "hint": "appreciate the interview + and + look forward to hearing from you"
          },
          {
            "q": "[Email — Ký tên] Trân trọng, Lan",
            "answers": [
              "Best regards, Lan",
              "Best regards, Lan."
            ],
            "hint": "Best regards, + tên (nhớ chữ s cuối regards)"
          },
          {
            "q": "[Ôn] Tôi là sinh viên năm hai và tôi muốn trở thành lập trình viên.",
            "answers": [
              "I am a second-year student and I want to be a developer.",
              "I'm a second-year student and I want to be a developer.",
              "I am a second-year student, and I want to be a developer.",
              "I'm a second-year student, and I want to be a developer."
            ],
            "hint": "second-year student / want to be a developer"
          },
          {
            "q": "[Ôn] Tuần trước, tôi đã làm một trang web bằng Python.",
            "answers": [
              "Last week, I made a website with Python.",
              "Last week I made a website with Python.",
              "Last week, I made a website in Python.",
              "Last week I made a website in Python.",
              "I made a website with Python last week.",
              "I made a website in Python last week."
            ],
            "hint": "Quá khứ đơn của make là made"
          }
        ]
      }
    ]
  }
];
