/**
 * Tiếng Anh Nền tảng A0 — Ngày 20. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_20: Lesson[] = [
  {
    "id": "a0d20-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: ngữ điệu lịch sự",
    "goal": "Biết lên giọng nhẹ để nhờ vả lịch sự, nhấn đúng từ khi xác nhận thông tin và phát âm chuẩn 16 từ vựng 'sống sót' khi không hiểu.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài học",
        "items": [
          "Hiểu **ngữ điệu** (độ lên xuống của giọng nói) quyết định câu nhờ vả nghe lịch sự hay cộc lốc.",
          "Phân biệt **Sorry? ↗** (hỏi lại khi không nghe rõ) và **Sorry. ↘** (xin lỗi khi làm sai).",
          "Biết nhấn mạnh vào từ khóa dễ nhầm khi xác nhận số hoặc giờ họp.",
          "Đọc chuẩn 16 từ vựng cốt lõi để xin nhắc lại, hỏi nghĩa và xác nhận trong lớp học FPT hay buổi họp thực tập."
        ]
      },
      {
        "t": "h",
        "text": "1. Ngữ điệu lịch sự: Lên giọng nhẹ ↗ ở cuối câu nhờ vả"
      },
      {
        "t": "p",
        "text": "**Ngữ điệu** (intonation) là độ lên cao hay hạ thấp của giọng nói trong câu. Trong tiếng Anh, cùng một câu chữ nhưng ==lên giọng nhẹ ↗ ở cuối câu nhờ vả== sẽ nghe rất thân thiện, lịch sự. Ngược lại, nếu nói phẳng lì hoặc hạ giọng mạnh ↘, người nước ngoài sẽ cảm thấy bạn đang ra lệnh hoặc khó chịu."
      },
      {
        "t": "p",
        "text": "Đặc biệt, với một từ ngắn như **Sorry**, ngữ điệu thay đổi hoàn toàn ý nghĩa: ==Sorry? ↗== (lên giọng cuối từ) nghĩa là \"Xin lỗi, bạn nói gì cơ?\", còn **Sorry. ↘** (xuống giọng) nghĩa là \"Tôi xin lỗi\" khi mình làm sai."
      },
      {
        "t": "h",
        "text": "2. Nhấn mạnh từ chính khi xác nhận thông tin"
      },
      {
        "t": "p",
        "text": "Khi sợ nghe nhầm con số, giờ họp hay tên phòng, hãy ==đọc to hơn, rõ hơn và kéo dài hơn một chút== ở hai từ dễ nhầm để đối phương chốt lại giúp bạn. Ví dụ: **Did you say THIRTEEN or THIRTY?** (Bạn nói mười ba hay ba mươi?) — hãy nhấn mạnh âm cuối của **thirTEEN** và âm đầu của **THIRty**."
      },
      {
        "t": "table",
        "head": [
          "Tình huống",
          "Cách đọc ngữ điệu",
          "Cảm giác của người nghe"
        ],
        "rows": [
          [
            "Nhờ nhắc lại",
            "**Could you repeat that, please? ↗** (lên nhẹ ở **please**)",
            "Lịch sự, cầu thị, dễ mến."
          ],
          [
            "Nghe không rõ",
            "**Sorry? ↗** (lên giọng rõ cuối từ)",
            "\"Xin lỗi, bạn nói lại được không?\""
          ],
          [
            "Xin lỗi vì làm sai",
            "**Sorry. ↘** (hạ giọng nhẹ)",
            "\"Tôi xin lỗi.\""
          ],
          [
            "Xác nhận số dễ nhầm",
            "**Did you say THIRTEEN or THIRTY?** (nhấn mạnh từ in hoa)",
            "Rõ ràng, chuyên nghiệp, tránh hiểu sai."
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi người Việt hay nhầm về ngữ điệu",
        "items": [
          "Đọc phẳng giọng hoặc xuống giọng mạnh ở câu nhờ vả: ~~Could you repeat that. ↘~~ nghe như đang ép người khác. Hãy sửa thành **Could you repeat that, please? ↗**.",
          "Cắt cụt câu thành một từ: ~~Repeat!~~ hay ~~Slowly!~~ nghe rất thô lỗ trong phỏng vấn và công sở.",
          "Đọc **Sorry.** xuống giọng khi muốn hỏi lại khiến đồng nghiệp tưởng bạn đang xin lỗi vì lỗi nào đó."
        ]
      },
      {
        "t": "note",
        "title": "Mẹo nói nghe lịch sự ngay lập tức",
        "items": [
          "Khi mở miệng nói **please?** hoặc **Sorry?**, hãy ==nhướng nhẹ lông mày hoặc mỉm cười nhẹ== — giọng bạn sẽ tự động lên cao và mềm hơn.",
          "Không cần lên giọng quá cao như đang hét; chỉ cần nhấc nhẹ âm cuối lên một nấc là đủ tự nhiên."
        ]
      },
      {
        "t": "h",
        "text": "3. Từ vựng Ngày 20 (16 từ)"
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "repeat",
            "pos": "v",
            "ipa": "/rɪˈpiːt/",
            "vi": "nhắc lại, lặp lại",
            "ex": "Could you repeat that?",
            "exVi": "Bạn nhắc lại câu đó được không?",
            "more": "Nhấn âm hai, âm /iː/ kéo dài và bật rõ đuôi /t/."
          },
          {
            "w": "mean",
            "pos": "v",
            "ipa": "/miːn/",
            "vi": "có nghĩa là, ý là",
            "ex": "What does this word mean?",
            "exVi": "Từ này có nghĩa là gì?"
          },
          {
            "w": "meaning",
            "pos": "n",
            "ipa": "/ˈmiːnɪŋ/",
            "vi": "ý nghĩa, nghĩa của từ",
            "ex": "I don't know the meaning.",
            "exVi": "Mình không biết nghĩa của từ đó."
          },
          {
            "w": "clarify",
            "pos": "v",
            "ipa": "/ˈklærəfaɪ/",
            "vi": "làm rõ, nói rõ hơn",
            "ex": "Can you clarify that?",
            "exVi": "Bạn làm rõ ý đó được không?",
            "more": "Từ hay dùng trong buổi họp công ty phần mềm."
          },
          {
            "w": "confirm",
            "pos": "v",
            "ipa": "/kənˈfɜːm/",
            "vi": "xác nhận",
            "ex": "Could you confirm the time, please?",
            "exVi": "Bạn xác nhận lại giờ giúp mình được không?",
            "more": "Nhấn âm hai /ˈfɜːm/, không đọc là ~~con-fim~~."
          },
          {
            "w": "check",
            "pos": "v",
            "ipa": "/tʃek/",
            "vi": "kiểm tra",
            "ex": "I can check the code.",
            "exVi": "Mình có thể kiểm tra code."
          },
          {
            "w": "sure",
            "pos": "adj",
            "ipa": "/ʃɔː/",
            "vi": "chắc chắn",
            "ex": "Are you sure?",
            "exVi": "Bạn có chắc không?",
            "more": "Trong Anh-Anh hiện đại thường đọc /ʃɔː/, cũng có người đọc /ʃʊə/. Chú ý âm đầu /ʃ/ chu môi."
          },
          {
            "w": "example",
            "pos": "n",
            "ipa": "/ɪɡˈzɑːmpl/",
            "vi": "ví dụ",
            "ex": "Could you give me an example?",
            "exVi": "Bạn cho mình một ví dụ được không?",
            "more": "Chữ x đọc thành /ɡz/, nhấn âm hai."
          },
          {
            "w": "catch",
            "pos": "v",
            "ipa": "/kætʃ/",
            "vi": "nghe kịp, bắt kịp (ý)",
            "ex": "Sorry, I didn't catch that.",
            "exVi": "Xin lỗi, mình không nghe kịp câu đó.",
            "more": "Nghĩa gốc là 'bắt lấy', trong giao tiếp dùng để nói mình nghe không kịp."
          },
          {
            "w": "word",
            "pos": "n",
            "ipa": "/wɜːd/",
            "vi": "từ (ngữ)",
            "ex": "This is a new word.",
            "exVi": "Đây là một từ mới."
          },
          {
            "w": "explain",
            "pos": "v",
            "ipa": "/ɪkˈspleɪn/",
            "vi": "giải thích",
            "ex": "Could you explain that again?",
            "exVi": "Bạn giải thích lại điều đó được không?"
          },
          {
            "w": "speak",
            "pos": "v",
            "ipa": "/spiːk/",
            "vi": "nói (trò chuyện, nói một ngôn ngữ)",
            "ex": "Could you speak more slowly?",
            "exVi": "Bạn nói chậm hơn được không?"
          },
          {
            "w": "spell",
            "pos": "v",
            "ipa": "/spel/",
            "vi": "đánh vần (ôn)",
            "ex": "Could you spell that, please?",
            "exVi": "Bạn đánh vần từ đó giúp mình được không?"
          },
          {
            "w": "slowly",
            "pos": "adv",
            "ipa": "/ˈsləʊli/",
            "vi": "chậm rãi (ôn)",
            "ex": "Please speak slowly.",
            "exVi": "Làm ơn nói chậm thôi."
          },
          {
            "w": "again",
            "pos": "adv",
            "ipa": "/əˈɡen/",
            "vi": "lại, một lần nữa (ôn)",
            "ex": "Can you say that again?",
            "exVi": "Bạn nói lại câu đó được không?"
          },
          {
            "w": "deadline",
            "pos": "n",
            "ipa": "/ˈdedlaɪn/",
            "vi": "hạn chót",
            "ex": "The deadline is Friday.",
            "exVi": "Hạn chót là thứ Sáu."
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d20-phat-am",
        "title": "Luyện nói 9 câu 'sống sót'",
        "note": "Đọc to từng câu, nhớ **lên giọng nhẹ ↗ ở cuối câu hỏi nhờ vả** và bật rõ các âm cuối /t/, /k/, /z/.",
        "items": [
          {
            "text": "Sorry?",
            "ipa": "sɒri",
            "vi": "Xin lỗi, bạn nói gì cơ? (lên giọng nhẹ cuối từ)"
          },
          {
            "text": "Could you repeat that, please?",
            "ipa": "kʊd juː rɪpiːt ðæt pliːz",
            "vi": "Bạn nhắc lại câu đó giúp mình được không?"
          },
          {
            "text": "Could you speak more slowly, please?",
            "ipa": "kʊd juː spiːk mɔː sləʊli pliːz",
            "vi": "Bạn nói chậm hơn một chút được không?"
          },
          {
            "text": "Sorry, I didn't catch that.",
            "ipa": "sɒri aɪ dɪdnt kætʃ ðæt",
            "vi": "Xin lỗi, mình không nghe kịp câu vừa rồi."
          },
          {
            "text": "What does this word mean?",
            "ipa": "wɒt dʌz ðɪs wɜːd miːn",
            "vi": "Từ này có nghĩa là gì?"
          },
          {
            "text": "Could you give me an example?",
            "ipa": "kʊd juː ɡɪv miː ən ɪɡzɑːmpl",
            "vi": "Bạn cho mình một ví dụ được không?"
          },
          {
            "text": "Could you spell that, please?",
            "ipa": "kʊd juː spel ðæt pliːz",
            "vi": "Bạn đánh vần từ đó giúp mình được không?"
          },
          {
            "text": "Can you explain that again?",
            "ipa": "kæn juː ɪkspleɪn ðæt əɡen",
            "vi": "Bạn giải thích lại điều đó được không?"
          },
          {
            "text": "Just to confirm, the deadline is Friday, right?",
            "ipa": "dʒʌst tuː kənfɜːm ðə dedlaɪn ɪz fraɪdeɪ raɪt",
            "vi": "Để xác nhận lại, hạn chót là thứ Sáu phải không?"
          }
        ]
      }
    ]
  },
  {
    "id": "a0d20-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: 10 câu 'sống sót' khi không hiểu",
    "goal": "Thuộc lòng 10 câu 'sống sót' theo mức độ lịch sự và áp dụng tự nhiên trong buổi họp online hoặc khi nhận việc.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài học",
        "items": [
          "Thuộc **10 câu 'sống sót'** chia theo 4 tình huống: xin nhắc lại, hỏi nghĩa, xin ví dụ/đánh vần và xác nhận lại.",
          "Biết dùng **Could you…?** để nhờ vả lịch sự hơn **Can you…?**, và dùng đúng **does** trong **What does \"X\" mean?**.",
          "Tránh 3 lỗi người Việt rất hay mắc khi không nghe kịp.",
          "Nghe hiểu tình huống thực tập sinh họp online và nhận việc từ đồng nghiệp."
        ]
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "Sorry? ↗  |  Sorry, I didn't catch that.  |  Could you + V + ..., please?",
            "vi": "Xin nhắc lại & nhờ nói chậm (xếp từ thân mật đến rất lịch sự)",
            "examples": [
              {
                "en": "Sorry? / Sorry, I didn't catch that.",
                "vi": "Xin lỗi, bạn nói gì cơ? / Xin lỗi, mình không nghe kịp câu đó. (thân mật, nhanh)"
              },
              {
                "en": "Sorry, could you repeat that, please?",
                "vi": "Xin lỗi, bạn nhắc lại câu đó giúp mình được không? (rất lịch sự)"
              },
              {
                "en": "Could you speak more slowly, please?",
                "vi": "Bạn nói chậm hơn một chút được không? (rất lịch sự)"
              }
            ]
          },
          {
            "formula": "What does \"X\" mean?  |  How do you say \"X\" in English?",
            "vi": "Hỏi nghĩa từ lạ & hỏi cách nói từ tiếng Việt sang tiếng Anh",
            "examples": [
              {
                "en": "What does \"deploy\" mean?",
                "vi": "Từ \"deploy\" có nghĩa là gì?"
              },
              {
                "en": "What does this word mean?",
                "vi": "Từ này có nghĩa là gì?"
              },
              {
                "en": "How do you say \"hạn chót\" in English?",
                "vi": "Trong tiếng Anh, \"hạn chót\" nói thế nào?"
              }
            ]
          },
          {
            "formula": "Could you + spell / give me an example / explain..., please?",
            "vi": "Nhờ đánh vần, xin ví dụ hoặc giải thích rõ hơn",
            "examples": [
              {
                "en": "Could you spell that, please?",
                "vi": "Bạn đánh vần từ đó giúp mình được không?"
              },
              {
                "en": "Could you give me an example?",
                "vi": "Bạn cho mình một ví dụ được không?"
              },
              {
                "en": "Could you explain that again, please?",
                "vi": "Bạn giải thích lại điều đó giúp mình được không?"
              }
            ]
          },
          {
            "formula": "Do you mean + ...?  |  So you mean + ...?  |  Just to confirm, + S + V..., right?",
            "vi": "Xác nhận lại thông tin để chắc chắn mình hiểu đúng",
            "examples": [
              {
                "en": "Do you mean Monday or Friday?",
                "vi": "Ý bạn là thứ Hai hay thứ Sáu?"
              },
              {
                "en": "So you mean the deadline is Friday?",
                "vi": "Vậy ý bạn là hạn chót là thứ Sáu?"
              },
              {
                "en": "Just to confirm, the meeting is at 2 p.m., right?",
                "vi": "Để xác nhận lại, cuộc họp lúc 2 giờ chiều phải không?"
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "Could you + V (nguyên thể) + ..., please?   |   What does \"X\" mean?",
        "vi": "**1) Could** lịch sự hơn **Can** khi nhờ vả (đặc biệt với nhà tuyển dụng, sếp, giảng viên). Sau **Could you**, động từ luôn giữ nguyên thể.\n**2) What does \"X\" mean?** dùng trợ động từ **does** (ôn Ngày 10) vì một từ \"X\" là chủ ngữ số ít, và **mean** giữ nguyên thể không thêm **-s**."
      },
      {
        "t": "note",
        "title": "Lỗi sai người Việt rất hay mắc",
        "items": [
          "Thiếu trợ động từ **does**: ~~What mean deploy?~~ → sửa thành **What does \"deploy\" mean?**.",
          "Đặt sai vị trí chữ **more**: ~~Can you speak slowly more?~~ → sửa thành **Could you speak more slowly, please?** (**more** đứng TRƯỚC **slowly**).",
          "Nói cộc lốc như ra lệnh: ~~Repeat!~~ → sửa thành **Sorry, could you repeat that, please?**."
        ]
      },
      {
        "t": "dialogue",
        "title": "Hội thoại: Thực tập sinh họp online với trưởng nhóm",
        "lines": [
          {
            "who": "Sarah",
            "role": "a",
            "text": "Hi, Minh. Today we are going to deploy the new code. The deadline is Friday at 3 p.m.",
            "vi": "Chào Minh. Hôm nay chúng ta sẽ triển khai (deploy) đoạn code mới. Hạn chót là thứ Sáu lúc 3 giờ chiều."
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Sorry, I didn't catch that. Could you speak more slowly, please?",
            "vi": "Xin lỗi chị, em không nghe kịp câu vừa rồi. Chị nói chậm hơn một chút được không ạ?"
          },
          {
            "who": "Sarah",
            "role": "a",
            "text": "Sure! Today we are going to deploy the new code. The deadline is Friday at 3 p.m.",
            "vi": "Chắc chắn rồi! Hôm nay chúng ta sẽ deploy đoạn code mới. Hạn chót là thứ Sáu lúc 3 giờ chiều."
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Thank you. Excuse me, what does \"deploy\" mean?",
            "vi": "Em cảm ơn ạ. Xin lỗi chị, từ \"deploy\" có nghĩa là gì ạ?"
          },
          {
            "who": "Sarah",
            "role": "a",
            "text": "It means we check the new code and start the software for people.",
            "vi": "Nó có nghĩa là chúng ta kiểm tra code mới và chạy phần mềm cho người dùng."
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Oh, I understand now. Could you give me an example?",
            "vi": "À, giờ em hiểu rồi ạ. Chị cho em một ví dụ được không ạ?"
          },
          {
            "who": "Sarah",
            "role": "a",
            "text": "Yes. Yesterday, Nam finished his code and we deployed the new screen at 5 p.m.",
            "vi": "Được chứ. Hôm qua, Nam hoàn thành code của bạn ấy và chúng ta đã deploy màn hình mới lúc 5 giờ chiều."
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Thank you, Sarah. Just to confirm, the deadline is Friday at 3 p.m., right?",
            "vi": "Em cảm ơn chị Sarah. Để xác nhận lại, hạn chót là thứ Sáu lúc 3 giờ chiều phải không ạ?"
          },
          {
            "who": "Sarah",
            "role": "a",
            "text": "Yes, that's right! Thank you for asking, Minh.",
            "vi": "Đúng rồi! Cảm ơn em đã hỏi lại nhé, Minh."
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d20-nghe",
        "title": "Bài nghe: Đồng nghiệp giao việc nhanh",
        "note": "Nghe đoạn hội thoại giữa David (đồng nghiệp) và Linh (thực tập sinh). Chú ý tên công việc, hạn chót và số phòng họp nhé.",
        "lines": [
          {
            "who": "David",
            "voice": "uk-nam",
            "text": "Hi Linh, can you check the login screen today? We had a small bug yesterday.",
            "vi": "Chào Linh, hôm nay em kiểm tra màn hình đăng nhập (login) giúp anh nhé? Hôm qua chúng ta có một lỗi nhỏ."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "Sorry, I didn't catch that. Could you repeat that, please?",
            "vi": "Xin lỗi anh, em không nghe kịp câu đó. Anh nhắc lại giúp em được không ạ?"
          },
          {
            "who": "David",
            "voice": "uk-nam",
            "text": "No problem. Can you check the login screen today? We had a small bug yesterday.",
            "vi": "Không sao đâu. Hôm nay em kiểm tra màn hình login được không? Hôm qua có một lỗi nhỏ."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "Yes, I can do that. Sorry, what does \"login\" mean? Could you spell that, please?",
            "vi": "Vâng, em làm được ạ. Xin lỗi anh, từ \"login\" nghĩa là gì ạ? Anh đánh vần giúp em được không ạ?"
          },
          {
            "who": "David",
            "voice": "uk-nam",
            "text": "It's L-O-G-I-N. It is the first screen when you start our software.",
            "vi": "Nó viết là L-O-G-I-N. Đó là màn hình đầu tiên khi em mở phần mềm của chúng ta."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "Oh, I understand! And when is the deadline?",
            "vi": "À, em hiểu rồi! Thế hạn chót là khi nào ạ?"
          },
          {
            "who": "David",
            "voice": "uk-nam",
            "text": "At 4 p.m. today. Then we have a meeting in Room 14.",
            "vi": "Lúc 4 giờ chiều hôm nay. Sau đó chúng ta có cuộc họp ở phòng 14."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "Just to confirm, did you say Room fourteen or Room forty?",
            "vi": "Để xác nhận lại, anh nói phòng 14 hay phòng 40 ạ?"
          },
          {
            "who": "David",
            "voice": "uk-nam",
            "text": "Room fourteen, on the second floor. Thanks, Linh!",
            "vi": "Phòng 14, ở tầng hai nhé. Cảm ơn Linh!"
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "Okay, I understand now. Thank you, David!",
            "vi": "Vâng, giờ em hiểu rõ rồi ạ. Em cảm ơn anh David!"
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d20-nghe-hieu",
        "title": "Nghe hiểu & chọn câu nên nói",
        "items": [
          {
            "q": "David nhờ Linh kiểm tra thứ gì hôm nay?",
            "options": [
              "Màn hình đăng nhập (login screen)",
              "Máy in ở văn phòng",
              "Bàn làm việc ở tầng 2",
              "Wi-Fi của phòng họp"
            ],
            "correct": 0,
            "why": "David nói: \"Can you check the login screen today?\" (Hôm nay em kiểm tra màn hình đăng nhập được không?)."
          },
          {
            "q": "Hạn chót (deadline) cho công việc của Linh là mấy giờ?",
            "options": [
              "2 giờ chiều",
              "3 giờ chiều",
              "4 giờ chiều",
              "5 giờ chiều"
            ],
            "correct": 2,
            "why": "Khi Linh hỏi \"When is the deadline?\", David trả lời: \"At 4 p.m. today.\""
          },
          {
            "q": "Cuộc họp sau đó diễn ra ở phòng nào?",
            "options": [
              "Phòng 40 (Room forty)",
              "Phòng 14 (Room fourteen)",
              "Phòng 13 (Room thirteen)",
              "Phòng 30 (Room thirty)"
            ],
            "correct": 1,
            "why": "Linh hỏi xác nhận \"Room fourteen or Room forty?\" và David chốt: \"Room fourteen, on the second floor.\""
          },
          {
            "q": "Khi chưa biết từ \"login\", Linh đã nói câu nào để vừa hỏi nghĩa vừa nhờ đánh vần?",
            "options": [
              "What mean \"login\"? Spell!",
              "What does \"login\" mean? Could you spell that, please?",
              "How do you say \"login\" in English?",
              "Could you speak slowly more, please?"
            ],
            "correct": 1,
            "why": "Mẫu chuẩn và lịch sự là \"What does 'X' mean?\" (hỏi nghĩa) kết hợp \"Could you spell that, please?\" (nhờ đánh vần)."
          },
          {
            "q": "Trong thực tế, nếu đồng nghiệp nói quá nhanh và bạn không nghe kịp, bạn nên nói câu nào?",
            "options": [
              "Repeat! Slowly!",
              "Sorry, I don't know you.",
              "Sorry, I didn't catch that. Could you speak more slowly, please?",
              "What does your job mean?"
            ],
            "correct": 2,
            "why": "\"Sorry, I didn't catch that. Could you speak more slowly, please?\" là câu lịch sự, tự nhiên và đúng ý nhất khi nghe không kịp."
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d20-ghep",
        "title": "Ghép mảnh thành câu 'sống sót' đúng",
        "items": [
          {
            "vi": "Xin lỗi, bạn nhắc lại câu đó giúp mình được không?",
            "chips": [
              "Sorry,",
              "could",
              "you",
              "repeat",
              "that,",
              "please?",
              "repeating",
              "does"
            ],
            "answer": [
              "Sorry,",
              "could",
              "you",
              "repeat",
              "that,",
              "please?"
            ]
          },
          {
            "vi": "Bạn nói chậm hơn một chút được không?",
            "chips": [
              "Could",
              "you",
              "speak",
              "more",
              "slowly,",
              "please?",
              "slow",
              "speaks"
            ],
            "answer": [
              "Could",
              "you",
              "speak",
              "more",
              "slowly,",
              "please?"
            ]
          },
          {
            "vi": "Từ \"deploy\" có nghĩa là gì?",
            "chips": [
              "What",
              "does",
              "\"deploy\"",
              "mean?",
              "do",
              "means"
            ],
            "answer": [
              "What",
              "does",
              "\"deploy\"",
              "mean?"
            ]
          },
          {
            "vi": "Xin lỗi, mình không nghe kịp câu đó.",
            "chips": [
              "Sorry,",
              "I",
              "didn't",
              "catch",
              "that.",
              "don't",
              "catches"
            ],
            "answer": [
              "Sorry,",
              "I",
              "didn't",
              "catch",
              "that."
            ]
          },
          {
            "vi": "Bạn cho mình một ví dụ được không?",
            "chips": [
              "Could",
              "you",
              "give",
              "me",
              "an",
              "example?",
              "a",
              "gives"
            ],
            "answer": [
              "Could",
              "you",
              "give",
              "me",
              "an",
              "example?"
            ]
          },
          {
            "vi": "Để xác nhận lại, cuộc họp lúc 2 giờ chiều phải không?",
            "chips": [
              "Just to confirm,",
              "the meeting",
              "is",
              "at 2 p.m.,",
              "right?",
              "are",
              "on 2 p.m.,"
            ],
            "answer": [
              "Just to confirm,",
              "the meeting",
              "is",
              "at 2 p.m.,",
              "right?"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d20-dich",
        "title": "Dịch Việt → Anh (5 câu sống sót)",
        "kind": "translate",
        "grammar": "Dùng Could you + V nguyên thể, What does \"X\" mean?, How do you say \"X\" in English?",
        "items": [
          {
            "q": "Bạn đánh vần từ đó giúp mình được không?",
            "answers": [
              "Could you spell that, please?",
              "Could you spell that please?",
              "Could you spell that?",
              "Can you spell that, please?",
              "Can you spell that please?",
              "Can you spell that?",
              "Could you spell that word, please?",
              "Could you spell that word please?",
              "Could you spell that word?",
              "Can you spell that word, please?",
              "Can you spell that word please?",
              "Can you spell that word?"
            ],
            "hint": "Dùng Could you spell..., please?"
          },
          {
            "q": "Từ này có nghĩa là gì?",
            "answers": [
              "What does this word mean?"
            ],
            "hint": "Từ này = this word"
          },
          {
            "q": "Trong tiếng Anh, \"hạn chót\" nói thế nào?",
            "answers": [
              "How do you say \"hạn chót\" in English?",
              "How do you say hạn chót in English?"
            ],
            "hint": "Dùng mẫu How do you say ... in English?"
          },
          {
            "q": "Xin lỗi, mình không nghe kịp câu đó.",
            "answers": [
              "Sorry, I didn't catch that.",
              "Sorry, I did not catch that.",
              "I'm sorry, I didn't catch that.",
              "I am sorry, I didn't catch that.",
              "I'm sorry, I did not catch that.",
              "I am sorry, I did not catch that."
            ],
            "hint": "không nghe kịp = didn't catch"
          },
          {
            "q": "Ý bạn là cuộc họp vào thứ Sáu phải không?",
            "answers": [
              "Do you mean the meeting is on Friday?",
              "So you mean the meeting is on Friday?",
              "So you mean the meeting is on Friday, right?",
              "You mean the meeting is on Friday?",
              "You mean the meeting is on Friday, right?",
              "Just to confirm, the meeting is on Friday, right?"
            ],
            "hint": "Dùng Do you mean... hoặc So you mean... + on Friday"
          }
        ]
      }
    ]
  },
  {
    "id": "a0d20-noi",
    "kind": "speaking",
    "title": "Nói: phản xạ xin nhắc lại & xác nhận",
    "goal": "Dám bật miệng dùng câu 'sống sót' ngay khi nghe không kịp, gặp từ lạ hoặc cần xác nhận lại thông tin.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài nói",
        "items": [
          "Đóng vai thực tập sinh IT nghe câu nói nhanh hoặc có từ khó từ máy.",
          "Không im lặng đơ người: bật ngay một câu 'sống sót' phù hợp tình huống.",
          "Giữ ngữ điệu lên nhẹ ↗ cuối câu nhờ vả để nghe lịch sự và tự tin."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "Sorry, I didn't catch that. Could you repeat that, please?",
            "vi": "Dùng khi nhà tuyển dụng nói nhanh và bạn chưa nghe rõ câu hỏi."
          },
          {
            "en": "Could you speak more slowly, please?",
            "vi": "Dùng khi đồng nghiệp nói quá nhanh trong buổi họp online."
          },
          {
            "en": "Excuse me, what does \"deploy\" mean? Could you give me an example?",
            "vi": "Dùng khi nghe thấy một từ tiếng Anh lạ và muốn hiểu rõ hơn."
          },
          {
            "en": "Sorry, could you spell that, please?",
            "vi": "Dùng khi nghe tên riêng hoặc thuật ngữ khó cần ghi chép lại."
          },
          {
            "en": "Just to confirm, the meeting is at 2:30 p.m. on Thursday in Room 14, right?",
            "vi": "Dùng để chốt lại giờ họp, thứ hoặc số phòng tránh nhầm lẫn."
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói khi không hiểu",
        "items": [
          "**Hỏi lại KHÔNG phải là yếu kém!** Trong công ty phần mềm, lập trình viên giỏi luôn hỏi lại và xác nhận (**confirm**) để không làm sai yêu cầu. Điều đó cho thấy bạn là người **responsible** (có trách nhiệm) và **careful** (cẩn thận).",
          "**Đừng bao giờ im lặng hoặc gật bừa \"Yes, yes...\"** khi chưa hiểu. Chỉ cần thốt ra chữ **Sorry,** trước để câu thêm 1 giây suy nghĩ, rồi nối ngay câu 'sống sót' vào sau.",
          "Ở phần thực hành dưới đây, máy sẽ cố tình nói câu dài, có từ chuyên ngành khó hoặc nhiều con số. Nhiệm vụ của bạn là **phản xạ ngay bằng câu sống sót phù hợp** (xin nói chậm, hỏi nghĩa từ lạ, xin đánh vần hoặc xác nhận lại giờ/phòng)."
        ]
      },
      {
        "t": "speak",
        "id": "a0d20-luyen-noi",
        "part": "1",
        "questions": [
          "Hi, welcome to the IT interview! Today we are going to discuss your backend architecture and microservices.",
          "Please finish the authentication module and deploy it before the sprint review.",
          "Can you email your CV to my colleague, Mr. Wojciechowski?",
          "We have an important team meeting at 2:30 p.m. on Thursday in Room 14.",
          "In this internship, you are going to work with agile workflows every week."
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d20-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 20",
    "goal": "Củng cố 10 câu 'sống sót' hôm nay và ôn chắc can/can't, because/so/but, thì quá khứ đơn qua 25 câu luyện tập.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Nội dung bài tập (25 câu)",
        "items": [
          "Điền từ (8 câu): ôn mẫu câu Ngày 20 kết hợp quá khứ đơn, **because** và **can**.",
          "Trắc nghiệm (6 câu): chọn câu lịch sự nhất, ngữ điệu đúng và ôn **but**, quá khứ đơn, **can**.",
          "Nghe chép (5 câu): viết chính xác 5 câu 'sống sót' quen thuộc.",
          "Dịch Việt → Anh (6 câu): ghép trọn vẹn kiến thức Ngày 20 và các ngày trước."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d20-bt-dien",
        "title": "Phần 1: Điền từ vào chỗ trống (8 câu)",
        "kind": "fill",
        "items": [
          {
            "q": "Sorry, could you ___ that, please? (nhắc lại)",
            "answers": [
              "repeat"
            ],
            "hint": "Động từ 'nhắc lại', bắt đầu bằng chữ r"
          },
          {
            "q": "Could you speak ___ slowly, please?",
            "answers": [
              "more"
            ],
            "hint": "chậm hơn = ___ slowly"
          },
          {
            "q": "What ___ \"deadline\" mean?",
            "answers": [
              "does"
            ],
            "hint": "Trợ động từ cho chủ ngữ số ít ở hiện tại đơn"
          },
          {
            "q": "Just to ___, the meeting is at 2 p.m., right? (xác nhận)",
            "answers": [
              "confirm"
            ],
            "hint": "Động từ 'xác nhận', bắt đầu bằng chữ c"
          },
          {
            "q": "Yesterday, I ___ late for the morning meeting. (be — ôn quá khứ)",
            "answers": [
              "was"
            ],
            "hint": "Quá khứ của 'am' với chủ ngữ 'I'"
          },
          {
            "q": "Sorry, I ___ catch that. Could you say it again? (ôn quá khứ phủ định)",
            "answers": [
              "didn't",
              "did not"
            ],
            "hint": "Phủ định quá khứ đơn của động từ thường"
          },
          {
            "q": "I asked my colleague ___ the word was new. (ôn từ nối)",
            "answers": [
              "because"
            ],
            "hint": "Từ nối chỉ nguyên nhân ('bởi vì')"
          },
          {
            "q": "I ___ code in Python, and I want to be a software developer. (ôn can)",
            "answers": [
              "can"
            ],
            "hint": "Động từ chỉ khả năng ('có thể')"
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d20-bt-trac-nghiem",
        "title": "Phần 2: Trắc nghiệm — Chọn câu lịch sự nhất & ôn ngữ pháp (6 câu)",
        "items": [
          {
            "q": "Trong buổi phỏng vấn thực tập, bạn không nghe kịp câu hỏi của nhà tuyển dụng. Câu nào LỊCH SỰ NHẤT?",
            "options": [
              "Repeat!",
              "Say again, please.",
              "Sorry, could you repeat that, please?",
              "What did you say?"
            ],
            "correct": 2,
            "why": "\"Sorry, could you repeat that, please?\" kết hợp Sorry + Could you + please nên rất lịch sự, chuẩn công sở và phỏng vấn."
          },
          {
            "q": "Câu nào ĐÚNG ngữ pháp khi muốn hỏi nghĩa của từ \"clarify\"?",
            "options": [
              "What mean \"clarify\"?",
              "What do \"clarify\" mean?",
              "What does \"clarify\" mean?",
              "What is \"clarify\" mean?"
            ],
            "correct": 2,
            "why": "Một từ (\"clarify\") là số ít và \"mean\" là động từ thường, nên cần trợ động từ \"does\": What does \"X\" mean?"
          },
          {
            "q": "Khi bạn nghe không rõ đối phương vừa nói gì, nên đọc \"Sorry?\" với ngữ điệu nào?",
            "options": [
              "Xuống giọng mạnh ↘ cho nghiêm túc.",
              "Lên giọng nhẹ ↗ ở cuối từ để hỏi lại.",
              "Đọc thật to và phẳng giọng.",
              "Im lặng và gật đầu."
            ],
            "correct": 1,
            "why": "\"Sorry? ↗\" (lên giọng nhẹ cuối từ) mang nghĩa \"Xin lỗi, bạn nói gì cơ?\". Nếu xuống giọng ↘ sẽ thành lời xin lỗi vì làm sai."
          },
          {
            "q": "(Ôn tập) Chọn từ nối đúng: \"I was shy at first, ___ my colleagues were very friendly.\"",
            "options": [
              "because",
              "so",
              "but",
              "and so"
            ],
            "correct": 2,
            "why": "Hai vế trái ngược nhau (lúc đầu ngại — đồng nghiệp rất thân thiện), nên dùng \"but\" (nhưng)."
          },
          {
            "q": "(Ôn tập) Chọn động từ đúng ở quá khứ đơn: \"Yesterday, we ___ a long meeting in Room 5.\"",
            "options": [
              "have",
              "has",
              "had",
              "having"
            ],
            "correct": 2,
            "why": "Có \"Yesterday\" (hôm qua) nên dùng thì quá khứ đơn; quá khứ của \"have\" là \"had\"."
          },
          {
            "q": "(Ôn tập) Câu nào ĐÚNG ngữ pháp với \"can\"?",
            "options": [
              "She can speaks English.",
              "She can speak English.",
              "She can to speak English.",
              "She cans speak English."
            ],
            "correct": 1,
            "why": "Sau \"can\" (và \"could\"), động từ luôn ở dạng nguyên thể không \"to\", không thêm \"-s\"."
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d20-bt-chep",
        "title": "Phần 3: Nghe và chép 5 câu 'sống sót'",
        "items": [
          {
            "label": "Câu 1: Xin nhắc lại lịch sự",
            "spell": "Sorry, could you repeat that, please?",
            "answer": "Sorry, could you repeat that, please?",
            "alt": [
              "Sorry could you repeat that please?",
              "Sorry, could you repeat that please?"
            ]
          },
          {
            "label": "Câu 2: Nhờ nói chậm hơn",
            "spell": "Could you speak more slowly, please?",
            "answer": "Could you speak more slowly, please?",
            "alt": [
              "Could you speak more slowly please?"
            ]
          },
          {
            "label": "Câu 3: Báo mình không nghe kịp",
            "spell": "Sorry, I didn't catch that.",
            "answer": "Sorry, I didn't catch that.",
            "alt": [
              "Sorry, I did not catch that.",
              "Sorry I didn't catch that."
            ]
          },
          {
            "label": "Câu 4: Nhờ cho ví dụ",
            "spell": "Could you give me an example?",
            "answer": "Could you give me an example?",
            "alt": [
              "Could you give me an example"
            ]
          },
          {
            "label": "Câu 5: Nhờ đánh vần",
            "spell": "Could you spell that, please?",
            "answer": "Could you spell that, please?",
            "alt": [
              "Could you spell that please?"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d20-bt-dich",
        "title": "Phần 4: Dịch Việt → Anh (6 câu — gồm 3 câu ôn tập)",
        "kind": "translate",
        "items": [
          {
            "q": "Bạn có thể giải thích lại điều đó giúp mình được không?",
            "answers": [
              "Could you explain that again, please?",
              "Could you explain that again please?",
              "Could you explain that again?",
              "Can you explain that again, please?",
              "Can you explain that again?"
            ],
            "hint": "Dùng Could you explain..., please?"
          },
          {
            "q": "Từ \"confirm\" có nghĩa là gì?",
            "answers": [
              "What does \"confirm\" mean?",
              "What does confirm mean?",
              "What does 'confirm' mean?",
              "What does the word \"confirm\" mean?",
              "What does the word confirm mean?",
              "What does the word 'confirm' mean?"
            ],
            "hint": "Dùng mẫu What does ... mean?"
          },
          {
            "q": "Để xác nhận lại, hạn chót là thứ Hai phải không?",
            "answers": [
              "Just to confirm, the deadline is Monday, right?",
              "Just to confirm, the deadline is on Monday, right?",
              "Just to confirm, the deadline is Monday right?",
              "Just to confirm, the deadline is on Monday right?"
            ],
            "hint": "Dùng Just to confirm, ..., right?"
          },
          {
            "q": "(Ôn so & quá khứ) Tôi không chắc chắn, vì vậy tôi đã hỏi đồng nghiệp của mình.",
            "answers": [
              "I wasn't sure, so I asked my colleague.",
              "I was not sure, so I asked my colleague.",
              "I wasn't sure, so I asked my colleagues.",
              "I was not sure, so I asked my colleagues."
            ],
            "hint": "không chắc chắn = wasn't sure; vì vậy = so; đã hỏi = asked"
          },
          {
            "q": "(Ôn can & but) Tôi có thể lập trình, nhưng tôi không giỏi nói trước đám đông.",
            "answers": [
              "I can code, but I'm not good at public speaking.",
              "I can code, but I am not good at public speaking."
            ],
            "hint": "lập trình = code; giỏi việc gì = be good at; nói trước đám đông = public speaking"
          },
          {
            "q": "(Ôn quá khứ đơn) Hôm qua chúng tôi có một cuộc họp lúc 9 giờ sáng.",
            "answers": [
              "Yesterday, we had a meeting at 9 a.m.",
              "Yesterday we had a meeting at 9 a.m.",
              "We had a meeting at 9 a.m. yesterday.",
              "Yesterday, we had a meeting at nine a.m.",
              "Yesterday we had a meeting at nine a.m.",
              "We had a meeting at nine a.m. yesterday."
            ],
            "hint": "hôm qua = yesterday; có (quá khứ) = had; lúc 9 giờ sáng = at 9 a.m."
          }
        ]
      }
    ]
  }
];
