/**
 * Tiếng Anh Nền tảng A0 — Ngày 27. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_27: Lesson[] = [
  {
    "id": "a0d27-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: ngữ điệu thái độ",
    "goal": "Nhận ra thái độ qua ngữ điệu tiếng Anh, nhấn đúng cụm không đồng ý mềm và đọc chuẩn 16 từ vựng họp & nhắn tin công việc.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Hôm nay bạn sẽ học",
        "items": [
          "Cách cùng một từ như **OK**, **Sure**, **Really?** đổi hẳn thái độ chỉ nhờ lên/xuống giọng.",
          "Cách nhấn giọng mềm khi không đồng ý: ==I see your **point**, but...==",
          "16 từ vựng dùng mỗi ngày khi họp nhóm và nhắn tin công việc (Slack/Teams).",
          "Luyện đọc 8 câu họp chuẩn ngữ điệu để máy chấm phát âm."
        ]
      },
      {
        "t": "h",
        "text": "1. Ngữ điệu thái độ (Attitude intonation) là gì?"
      },
      {
        "t": "p",
        "text": "**Ngữ điệu** (intonation) là độ cao – thấp của giọng nói khi bạn đọc một từ hoặc một câu. Trong môi trường công ty IT, người nghe không chỉ nghe bạn nói **chữ gì**, mà còn nghe **thái độ** đằng sau chữ đó: bạn đang vui vẻ hợp tác, đang miễn cưỡng, hay đang ngạc nhiên."
      },
      {
        "t": "p",
        "text": "Cùng một chữ **OK**, **Sure** hoặc **Really?**, chỉ cần đổi đường lên – xuống của giọng là ý nghĩa đã khác hoàn toàn:"
      },
      {
        "t": "table",
        "head": [
          "Từ",
          "Vui vẻ / sẵn lòng",
          "Miễn cưỡng / chưa chắc",
          "Ngạc nhiên / hỏi lại"
        ],
        "rows": [
          [
            "**OK** /ˌəʊˈkeɪ/",
            "Cao nhẹ, hạ gọn cuối từ (↘), nói nhanh, mặt tươi: ==OK!==",
            "Giọng thấp, phẳng và kéo dài (→): ~~O-k-a-y...~~ (nghe như bực hoặc ép buộc)",
            "Lên giọng rõ ở cuối (↗): ==OK?== (Ổn chưa? / Thật chứ?)"
          ],
          [
            "**Sure** /ʃɔː/",
            "Cao rồi xuống nhanh, dứt khoát (↘): ==Sure!== (Chắc chắn rồi!)",
            "Xuống rồi hơi nhích lên, kéo dài (↘↗): ==Suuure...== (Ờ thì... được thôi)",
            "Lên giọng cao ở cuối (↗): ==Sure?== (Bạn chắc không đấy?)"
          ],
          [
            "**Really?** /ˈrɪəli/",
            "Lên cao, tươi sáng (↗): ==Really?!== (Thật á, hay quá!)",
            "Xuống thấp, ngắn, lạnh (↘): ~~Really.~~ (Thật à... nghe hơi chán)",
            "Lên giọng rõ ở cuối (↗): ==Really?== (Thật sao?)"
          ]
        ]
      },
      {
        "t": "h",
        "text": "2. Nhấn giọng ở cụm không đồng ý mềm"
      },
      {
        "t": "p",
        "text": "Khi họp nhóm ở trường FPT hay ở công ty phần mềm, bạn muốn đưa ra ý khác nhưng không muốn làm đồng nghiệp phật lòng. Hãy dùng cụm: ==I see your **point**, but...== (Mình hiểu ý bạn, nhưng...)."
      },
      {
        "t": "p",
        "text": "Cách đọc chuẩn: đọc nhẹ **I see your**, **nhấn mạnh và lên nhẹ** ở chữ **point** (/pɔɪnt/), rồi **hạ giọng mềm** ở chữ **but** (/bʌt/), dừng nửa giây trước khi nói lý do của bạn. Nhờ nhấn vào **point**, người nghe cảm nhận rõ bạn đã thực sự lắng nghe họ."
      },
      {
        "t": "note",
        "title": "Lỗi phát âm & ngữ điệu người Việt hay nhầm",
        "items": [
          "Đọc **OK** hay **Sure** đều đều, phẳng lì một tông → đồng nghiệp nước ngoài dễ tưởng bạn đang khó chịu. Sửa: nâng giọng nhẹ ở đầu từ và mỉm cười khi nói.",
          "Đọc **suggest** là ~~/ˈsʌɡ.dʒest/~~ (bật âm /g/ ở giữa) → sai! Đúng là ==/səˈdʒest/== (âm đầu nhẹ /sə/, nhấn âm hai /ˈdʒest/).",
          "Đọc **priority** theo mặt chữ thành ~~/pri-o-ri-ti/~~ → sai! Đúng là ==/praɪˈɒrəti/== (bắt đầu bằng /praɪ/, nhấn âm hai /ˈɒr/).",
          "Đọc **mute** rớt âm cuối /t/ thành ~~/mjuː/~~ → sai! Phải bật rõ âm **/t/** cuối: ==/mjuːt/==.",
          "Đọc **option** là ~~/óp-sừn/~~ → âm giữa là **/ʃ/** (như \"sh\" chu môi nhẹ, đã học ở Ngày 4): ==/ˈɒpʃn/==."
        ]
      },
      {
        "t": "h",
        "text": "3. Từ vựng họp & nhắn tin công việc (16 từ)"
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "agree",
            "pos": "v",
            "ipa": "/əˈɡriː/",
            "vi": "đồng ý",
            "ex": "I agree with your idea.",
            "exVi": "Mình đồng ý với ý tưởng của bạn.",
            "more": "Cụm hay dùng: agree with + người / ý kiến."
          },
          {
            "w": "disagree",
            "pos": "v",
            "ipa": "/ˌdɪsəˈɡriː/",
            "vi": "không đồng ý",
            "ex": "I disagree, sorry.",
            "exVi": "Mình không đồng ý, xin lỗi nhé.",
            "more": "Trong họp thật, người bản xứ ít nói thẳng \"I disagree\" mà dùng câu mềm hơn (xem Bài 2)."
          },
          {
            "w": "point",
            "pos": "n",
            "ipa": "/pɔɪnt/",
            "vi": "ý chính, quan điểm",
            "ex": "That's a good point.",
            "exVi": "Đó là một ý rất hay.",
            "more": "Nhớ bật âm /t/ cuối từ."
          },
          {
            "w": "idea",
            "pos": "n",
            "ipa": "/aɪˈdɪə/",
            "vi": "ý tưởng",
            "ex": "I like your idea.",
            "exVi": "Mình thích ý tưởng của bạn."
          },
          {
            "w": "suggest",
            "pos": "v",
            "ipa": "/səˈdʒest/",
            "vi": "đề xuất, gợi ý",
            "ex": "I suggest we check option two.",
            "exVi": "Mình đề xuất chúng ta xem phương án hai.",
            "more": "Không đọc âm /g/ ở giữa."
          },
          {
            "w": "option",
            "pos": "n",
            "ipa": "/ˈɒpʃn/",
            "vi": "phương án, lựa chọn",
            "ex": "We have two options.",
            "exVi": "Chúng ta có hai phương án."
          },
          {
            "w": "requirement",
            "pos": "n",
            "ipa": "/rɪˈkwaɪəmənt/",
            "vi": "yêu cầu (của dự án/khách hàng)",
            "ex": "Could you clarify the requirement?",
            "exVi": "Bạn có thể làm rõ yêu cầu không?",
            "more": "Từ cực kỳ quen trong nghề IT (yêu cầu tính năng)."
          },
          {
            "w": "deadline",
            "pos": "n",
            "ipa": "/ˈdedlaɪn/",
            "vi": "hạn chót (ôn tập)",
            "ex": "The deadline is Friday.",
            "exVi": "Hạn chót là thứ Sáu."
          },
          {
            "w": "priority",
            "pos": "n",
            "ipa": "/praɪˈɒrəti/",
            "vi": "mức độ ưu tiên, việc ưu tiên",
            "ex": "This bug is our first priority.",
            "exVi": "Lỗi này là ưu tiên hàng đầu của chúng ta."
          },
          {
            "w": "urgent",
            "pos": "adj",
            "ipa": "/ˈɜːdʒənt/",
            "vi": "khẩn cấp, gấp",
            "ex": "This ticket is very urgent.",
            "exVi": "Ticket này rất khẩn cấp."
          },
          {
            "w": "by",
            "pos": "prep",
            "ipa": "/baɪ/",
            "vi": "trước / chậm nhất là (+ thời hạn)",
            "ex": "Please finish it by Friday.",
            "exVi": "Vui lòng làm xong chậm nhất là thứ Sáu.",
            "more": "Khác với \"on Friday\" (vào đúng thứ Sáu)."
          },
          {
            "w": "message",
            "pos": "n/v",
            "ipa": "/ˈmesɪdʒ/",
            "vi": "tin nhắn / nhắn tin",
            "ex": "Please message me on Slack.",
            "exVi": "Nhắn tin cho mình trên Slack nhé."
          },
          {
            "w": "reply",
            "pos": "v/n",
            "ipa": "/rɪˈplaɪ/",
            "vi": "trả lời (tin nhắn, email) / câu trả lời",
            "ex": "Thanks for your quick reply.",
            "exVi": "Cảm ơn bạn đã trả lời nhanh."
          },
          {
            "w": "call",
            "pos": "n/v",
            "ipa": "/kɔːl/",
            "vi": "cuộc gọi / gọi điện",
            "ex": "Can we have a quick call?",
            "exVi": "Chúng ta gọi nhanh một cuộc được không?",
            "more": "Trong công ty IT, \"a quick call\" là cuộc gọi ngắn 5–10 phút để chốt việc."
          },
          {
            "w": "share",
            "pos": "v",
            "ipa": "/ʃeə/",
            "vi": "chia sẻ (màn hình, tài liệu)",
            "ex": "Can I share my screen?",
            "exVi": "Mình chia sẻ màn hình được không?"
          },
          {
            "w": "mute",
            "pos": "n/v",
            "ipa": "/mjuːt/",
            "vi": "chế độ tắt micro / tắt tiếng",
            "ex": "Sorry, you're on mute.",
            "exVi": "Xin lỗi, bạn đang tắt mic rồi.",
            "more": "Cụm cố định: be on mute = đang tắt micro."
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d27-phat-am",
        "title": "Luyện nói 8 câu họp chuẩn ngữ điệu",
        "note": "Đọc to, rõ âm cuối /t/ /d/ /k/ và nhớ nhấn chữ **point** ở câu 3, lên giọng nhẹ ở cuối câu hỏi Yes/No.",
        "items": [
          {
            "text": "I agree with your idea.",
            "ipa": "aɪ əɡriː wɪð jɔː aɪdɪə",
            "vi": "Mình đồng ý với ý tưởng của bạn."
          },
          {
            "text": "That's a good point.",
            "ipa": "ðæts ə ɡʊd pɔɪnt",
            "vi": "Đó là một ý hay."
          },
          {
            "text": "I see your point, but we have an urgent bug.",
            "ipa": "aɪ siː jɔː pɔɪnt bʌt wiː hæv ən ɜːdʒənt bʌɡ",
            "vi": "Mình hiểu ý bạn, nhưng chúng ta đang có một lỗi khẩn cấp."
          },
          {
            "text": "Could you clarify the requirement, please?",
            "ipa": "kʊd juː klærəfaɪ ðə rɪkwaɪəmənt pliːz",
            "vi": "Bạn có thể làm rõ yêu cầu giúp mình không?"
          },
          {
            "text": "I suggest we check the priority first.",
            "ipa": "aɪ sədʒest wiː tʃek ðə praɪɒrəti fɜːst",
            "vi": "Mình đề xuất chúng ta kiểm tra mức độ ưu tiên trước."
          },
          {
            "text": "So the deadline is Friday, right?",
            "ipa": "səʊ ðə dedlaɪn ɪz fraɪdeɪ raɪt",
            "vi": "Vậy hạn chót là thứ Sáu, đúng không?"
          },
          {
            "text": "Sorry, you're on mute.",
            "ipa": "sɒri jɔː ɒn mjuːt",
            "vi": "Xin lỗi, bạn đang tắt mic rồi."
          },
          {
            "text": "Can I share my screen?",
            "ipa": "kæn aɪ ʃeə maɪ skriːn",
            "vi": "Mình có thể chia sẻ màn hình không?"
          }
        ]
      }
    ]
  },
  {
    "id": "a0d27-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: họp & nhắn tin công việc",
    "goal": "Biết đồng ý, không đồng ý mềm, xin làm rõ yêu cầu trong cuộc họp online và viết tin nhắn công việc ngắn gọn, lịch sự.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài học",
        "items": [
          "5 nhóm mẫu câu dùng ngay trong cuộc họp nhóm và họp online.",
          "Cách viết tin nhắn công việc ngắn gọn trên Slack/Teams (tránh lỗi nhắn mỗi chữ \"Hi\").",
          "Đọc hội thoại họp chốt hạn chót và nghe một cuộc họp online có sự cố tắt mic.",
          "Ghép câu và dịch 5 câu họp thực tế."
        ]
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "I agree. / That's a good idea. / Sounds good.",
            "vi": "Đồng ý tự nhiên trong cuộc họp (ngắn gọn, thân thiện).",
            "examples": [
              {
                "en": "I agree. That's a good idea.",
                "vi": "Mình đồng ý. Đó là một ý hay."
              },
              {
                "en": "Sounds good! I'm going to start today.",
                "vi": "Nghe hay đấy! Hôm nay mình sẽ bắt đầu."
              },
              {
                "en": "Yes, I agree with your point.",
                "vi": "Đúng vậy, mình đồng ý với ý của bạn."
              }
            ]
          },
          {
            "formula": "I see your point, but + S + V. / I'm not sure about that. / Maybe we could + V.",
            "vi": "Không đồng ý mềm: ghi nhận ý đối phương trước rồi mới nêu lý do hoặc gợi ý khác.",
            "examples": [
              {
                "en": "I see your point, but this bug is very urgent.",
                "vi": "Mình hiểu ý bạn, nhưng lỗi này rất khẩn cấp."
              },
              {
                "en": "I'm not sure about that. Friday is very soon.",
                "vi": "Mình không chắc lắm về việc đó. Thứ Sáu hơi gấp."
              },
              {
                "en": "Maybe we could finish the API by Monday.",
                "vi": "Có lẽ chúng ta có thể làm xong API chậm nhất là thứ Hai."
              }
            ]
          },
          {
            "formula": "Just to confirm, + S + V, right? / Could you clarify + N? / So + S + V, right?",
            "vi": "Xin làm rõ yêu cầu hoặc xác nhận lại hạn chót để không hiểu nhầm.",
            "examples": [
              {
                "en": "Just to confirm, the deadline is Friday, right?",
                "vi": "Để xác nhận lại, hạn chót là thứ Sáu, đúng không ạ?"
              },
              {
                "en": "Could you clarify the requirement, please?",
                "vi": "Anh/chị có thể làm rõ yêu cầu giúp em không ạ?"
              },
              {
                "en": "So this ticket is our first priority, right?",
                "vi": "Vậy ticket này là ưu tiên hàng đầu của nhóm mình, đúng không ạ?"
              }
            ]
          },
          {
            "formula": "I suggest we + V. / How about + N?",
            "vi": "Đề xuất giải pháp nhẹ nhàng (sau \"suggest we\" dùng động từ nguyên thể).",
            "examples": [
              {
                "en": "I suggest we check option two.",
                "vi": "Mình đề xuất chúng ta kiểm tra phương án hai."
              },
              {
                "en": "I suggest we have a quick call at 3 p.m.",
                "vi": "Mình đề xuất chúng ta gọi nhanh lúc 3 giờ chiều."
              },
              {
                "en": "How about Monday afternoon?",
                "vi": "Chiều thứ Hai thì sao ạ?"
              }
            ]
          },
          {
            "formula": "Sorry, you're on mute. / Can you see my screen? / Can I share my screen?",
            "vi": "Mẫu câu cố định khi họp online (nhắc bật mic, chia sẻ màn hình).",
            "examples": [
              {
                "en": "Sorry, you're on mute.",
                "vi": "Xin lỗi, bạn đang tắt mic rồi."
              },
              {
                "en": "Can you see my screen? — Yes, I can.",
                "vi": "Bạn có thấy màn hình của mình không? — Có, mình thấy rồi."
              },
              {
                "en": "Can I share my screen? I have a question about this ticket.",
                "vi": "Mình chia sẻ màn hình được không? Mình có câu hỏi về ticket này."
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "Không đồng ý mềm = Ghi nhận ý họ + Lý do / Đề xuất | Tin nhắn tốt = Chào + Nội dung + Cảm ơn (1 tin)",
        "vi": "Khi không đồng ý, luôn mở đầu mềm bằng \"I see your point, but...\" hoặc \"I'm not sure about that.\". Trong tin nhắn Slack/Teams, cụm \"I'll\" (= I will = mình sẽ) và \"running late\" (bị trễ) hôm nay chỉ cần nhận biết và học thuộc cả câu."
      },
      {
        "t": "h",
        "text": "Mẫu tin nhắn ngắn trên Slack / Teams"
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "Hi Lan, quick question: is the deadline Friday or Monday? Thanks!",
            "vi": "Chào Lan, hỏi nhanh một chút: hạn chót là thứ Sáu hay thứ Hai nhỉ? Cảm ơn bạn!"
          },
          {
            "en": "Done ✅. Could you check when you have time?",
            "vi": "Xong rồi ạ ✅. Lúc nào có thời gian bạn kiểm tra giúp mình nhé?"
          },
          {
            "en": "Sorry, I'm running late. I'll join in 5 minutes.",
            "vi": "Xin lỗi, mình bị trễ một chút. Mình sẽ vào họp sau 5 phút nữa. (I'll = mình sẽ — nhận biết; join = tham gia)"
          }
        ]
      },
      {
        "t": "note",
        "title": "Lỗi giao tiếp hay nhầm khi họp & nhắn tin",
        "items": [
          "Nói thẳng ~~You are wrong.~~ (Bạn sai rồi) → quá nặng nề, dễ gây căng thẳng. Sửa: ==I see your point, but...== hoặc ==I'm not sure about that.==",
          "Nói ~~I don't agree with you at all.~~ (Tôi hoàn toàn không đồng ý với bạn) → nghe rất gay gắt. Sửa: ==Maybe we could check option two.==",
          "Nhắn mỗi chữ ~~Hi~~ rồi im lặng chờ đồng nghiệp trả lời mới hỏi → làm mất thời gian của cả hai bên. Sửa: gộp lời chào + câu hỏi vào MỘT tin duy nhất.",
          "Nhầm **on Friday** với **by Friday**: **on Friday** là vào đúng ngày thứ Sáu; **by Friday** là chậm nhất là thứ Sáu (xong trước càng tốt)."
        ]
      },
      {
        "t": "dialogue",
        "title": "Hội thoại: Họp nhóm 5 phút thống nhất hạn chót",
        "lines": [
          {
            "who": "Minh (Trưởng nhóm)",
            "role": "a",
            "text": "Good morning, Lan and Nam. Today we have one urgent ticket: the website update.",
            "vi": "Chào buổi sáng Lan và Nam. Hôm nay chúng ta có một ticket khẩn cấp: bản cập nhật website."
          },
          {
            "who": "Lan (Dev)",
            "role": "b",
            "text": "Just to confirm, is this our first priority this week?",
            "vi": "Để xác nhận lại, đây là ưu tiên hàng đầu của nhóm mình tuần này phải không?"
          },
          {
            "who": "Minh (Trưởng nhóm)",
            "role": "a",
            "text": "Yes, it is. I suggest we finish it by Friday.",
            "vi": "Đúng vậy. Mình đề xuất chúng ta làm xong chậm nhất là thứ Sáu."
          },
          {
            "who": "Nam (Thực tập sinh)",
            "role": "c",
            "text": "I see your point, Minh, but I still have two bugs from yesterday. Friday is very soon.",
            "vi": "Em hiểu ý anh Minh, nhưng em vẫn còn hai lỗi từ hôm qua. Thứ Sáu thì hơi gấp ạ."
          },
          {
            "who": "Minh (Trưởng nhóm)",
            "role": "a",
            "text": "I understand. What do you suggest, Nam?",
            "vi": "Anh hiểu rồi. Em đề xuất thế nào, Nam?"
          },
          {
            "who": "Nam (Thực tập sinh)",
            "role": "c",
            "text": "Maybe we could finish the update by Monday afternoon.",
            "vi": "Có lẽ chúng ta có thể làm xong bản cập nhật chậm nhất là chiều thứ Hai ạ."
          },
          {
            "who": "Lan (Dev)",
            "role": "b",
            "text": "I agree with Nam. Monday afternoon is a good option. I can review his pull request on Monday morning.",
            "vi": "Mình đồng ý với Nam. Chiều thứ Hai là phương án hợp lý. Sáng thứ Hai mình có thể review pull request của em ấy."
          },
          {
            "who": "Minh (Trưởng nhóm)",
            "role": "a",
            "text": "Sounds good! So the deadline is Monday at 5 p.m., right? Please reply to my message when you finish.",
            "vi": "Nghe ổn đấy! Vậy hạn chót là 5 giờ chiều thứ Hai nhé? Khi nào xong thì trả lời tin nhắn của anh nhé."
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d27-nghe",
        "title": "Bài nghe: Họp online bị tắt mic & đổi hạn chót",
        "note": "Nghe 2 lần không nhìn chữ trước khi làm trắc nghiệm. Chú ý lý do Tuấn bị nhắc và hạn chót mới được chốt.",
        "lines": [
          {
            "who": "Sarah",
            "voice": "uk-nu",
            "text": "Hi Tuan, hi Mai. Good afternoon. Can you see my screen?",
            "vi": "Chào Tuấn, chào Mai. Chào buổi chiều. Hai bạn có thấy màn hình của mình không?"
          },
          {
            "who": "Mai",
            "voice": "us-nu",
            "text": "Yes, I can see your screen, Sarah.",
            "vi": "Có, mình thấy màn hình của bạn rồi, Sarah."
          },
          {
            "who": "Sarah",
            "voice": "uk-nu",
            "text": "Great. Tuan, what is your update on the database ticket?",
            "vi": "Tuyệt. Tuấn ơi, tiến độ của bạn ở ticket cơ sở dữ liệu thế nào rồi?"
          },
          {
            "who": "Mai",
            "voice": "us-nu",
            "text": "Sorry, Tuan, you're on mute.",
            "vi": "Xin lỗi Tuấn, bạn đang tắt mic rồi."
          },
          {
            "who": "Tuan",
            "voice": "us-nam",
            "text": "Oh, sorry! Is it OK now? Yesterday I fixed the SQL bug, and today I'm working on the test.",
            "vi": "Ồ, xin lỗi! Bây giờ nghe ổn chưa ạ? Hôm qua mình đã sửa lỗi SQL, còn hôm nay mình đang làm phần kiểm thử."
          },
          {
            "who": "Sarah",
            "voice": "uk-nu",
            "text": "Yes, that's great. Just to confirm, can you finish by Thursday?",
            "vi": "Rồi, nghe rất rõ. Để xác nhận lại, bạn có thể làm xong chậm nhất là thứ Năm không?"
          },
          {
            "who": "Tuan",
            "voice": "us-nam",
            "text": "I'm not sure about Thursday. The requirement is very big. How about Friday morning?",
            "vi": "Mình không chắc kịp thứ Năm. Yêu cầu này khá lớn. Sáng thứ Sáu thì sao ạ?"
          },
          {
            "who": "Sarah",
            "voice": "uk-nu",
            "text": "I see your point. Friday morning sounds good. Please message me when your pull request is done.",
            "vi": "Mình hiểu ý bạn. Sáng thứ Sáu nghe hợp lý đấy. Nhắn tin cho mình khi pull request của bạn xong nhé."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d27-nghe-hieu",
        "title": "Nghe hiểu: cuộc họp online của Sarah, Tuấn và Mai",
        "items": [
          {
            "q": "Vì sao Mai nhắc Tuấn \"Sorry, Tuan, you're on mute\"?",
            "options": [
              "Tuấn chưa chia sẻ màn hình",
              "Tuấn vào họp trễ 5 phút",
              "Tuấn đang tắt micro nên mọi người không nghe thấy",
              "Tuấn mở nhầm ticket"
            ],
            "correct": 2,
            "why": "\"You're on mute\" nghĩa là bạn đang để chế độ tắt micro."
          },
          {
            "q": "Hôm qua Tuấn đã làm xong việc gì?",
            "options": [
              "Sửa lỗi SQL (fixed the SQL bug)",
              "Kiểm thử xong toàn bộ website",
              "Gộp (merge) pull request",
              "Viết lại yêu cầu dự án"
            ],
            "correct": 0,
            "why": "Tuấn nói rõ: \"Yesterday I fixed the SQL bug, and today I'm working on the test.\""
          },
          {
            "q": "Ban đầu Sarah hỏi Tuấn có thể hoàn thành chậm nhất vào hôm nào?",
            "options": [
              "Thứ Tư (Wednesday)",
              "Thứ Năm (Thursday)",
              "Thứ Sáu (Friday)",
              "Thứ Hai (Monday)"
            ],
            "correct": 1,
            "why": "Sarah hỏi: \"Just to confirm, can you finish by Thursday?\""
          },
          {
            "q": "Tuấn đã đề xuất đổi hạn chót sang thời điểm nào?",
            "options": [
              "Chiều thứ Năm",
              "Chiều thứ Sáu",
              "Sáng thứ Hai",
              "Sáng thứ Sáu (Friday morning)"
            ],
            "correct": 3,
            "why": "Tuấn nói mềm: \"I'm not sure about Thursday... How about Friday morning?\""
          },
          {
            "q": "Cuối cuộc họp, Sarah nhờ Tuấn làm gì khi pull request hoàn thành?",
            "options": [
              "Gọi điện ngay cho Mai",
              "Nhắn tin cho Sarah (message me)",
              "Chờ đến thứ Hai mới báo",
              "Tắt micro rồi thoát họp"
            ],
            "correct": 1,
            "why": "Sarah dặn: \"Please message me when your pull request is done.\""
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d27-ghep",
        "title": "Ghép câu họp công việc",
        "items": [
          {
            "vi": "Mình hiểu ý bạn, nhưng thứ Sáu rất gần (hơi gấp).",
            "chips": [
              "I",
              "see",
              "your",
              "point,",
              "but",
              "Friday",
              "is",
              "very",
              "soon.",
              "wrong",
              "on"
            ],
            "answer": [
              "I",
              "see",
              "your",
              "point,",
              "but",
              "Friday",
              "is",
              "very",
              "soon."
            ]
          },
          {
            "vi": "Xin lỗi, bạn đang tắt mic rồi.",
            "chips": [
              "Sorry,",
              "you're",
              "on",
              "mute.",
              "in",
              "screen"
            ],
            "answer": [
              "Sorry,",
              "you're",
              "on",
              "mute."
            ]
          },
          {
            "vi": "Mình có thể chia sẻ màn hình không?",
            "chips": [
              "Can",
              "I",
              "share",
              "my",
              "screen?",
              "mute",
              "do"
            ],
            "answer": [
              "Can",
              "I",
              "share",
              "my",
              "screen?"
            ]
          },
          {
            "vi": "Bạn có thể làm rõ yêu cầu không?",
            "chips": [
              "Could",
              "you",
              "clarify",
              "the",
              "requirement?",
              "are",
              "reply"
            ],
            "answer": [
              "Could",
              "you",
              "clarify",
              "the",
              "requirement?"
            ]
          },
          {
            "vi": "Mình đề xuất chúng ta kiểm tra phương án hai.",
            "chips": [
              "I",
              "suggest",
              "we",
              "check",
              "option",
              "two.",
              "to",
              "checking"
            ],
            "answer": [
              "I",
              "suggest",
              "we",
              "check",
              "option",
              "two."
            ]
          },
          {
            "vi": "Để xác nhận lại, hạn chót là thứ Sáu, đúng không?",
            "chips": [
              "Just",
              "to",
              "confirm,",
              "the",
              "deadline",
              "is",
              "Friday,",
              "right?",
              "by",
              "left?"
            ],
            "answer": [
              "Just",
              "to",
              "confirm,",
              "the",
              "deadline",
              "is",
              "Friday,",
              "right?"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d27-dich",
        "title": "Dịch Việt → Anh: câu họp thực tế",
        "kind": "translate",
        "grammar": "Dùng đúng mẫu câu đồng ý, không đồng ý mềm, xin làm rõ và họp online vừa học.",
        "items": [
          {
            "q": "Đó là một ý tưởng hay.",
            "answers": [
              "That's a good idea.",
              "That is a good idea."
            ],
            "hint": "Dùng: That's a good ..."
          },
          {
            "q": "Mình không chắc về điều đó.",
            "answers": [
              "I'm not sure about that.",
              "I am not sure about that."
            ],
            "hint": "Dùng: I'm not sure ..."
          },
          {
            "q": "Vậy hạn chót là thứ Sáu, đúng không?",
            "answers": [
              "So the deadline is Friday, right?",
              "So, the deadline is Friday, right?",
              "So the deadline is on Friday, right?",
              "So, the deadline is on Friday, right?"
            ],
            "hint": "Dùng: So ..., right?"
          },
          {
            "q": "Bạn có thấy màn hình của mình không?",
            "answers": [
              "Can you see my screen?"
            ],
            "hint": "Dùng: Can you see ...?"
          },
          {
            "q": "Có lẽ chúng ta có thể làm xong chậm nhất là thứ Hai.",
            "answers": [
              "Maybe we could finish by Monday.",
              "Maybe we could finish it by Monday."
            ],
            "hint": "Dùng: Maybe we could ... by Monday."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d27-noi",
    "kind": "speaking",
    "title": "Nói: xin làm rõ & không đồng ý mềm",
    "goal": "Tự tin đóng vai thực tập sinh IT xin làm rõ yêu cầu, không đồng ý lịch sự và đề xuất hạn chót mới trong cuộc họp.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Chuẩn bị trước khi nói",
        "items": [
          "Đọc to 5 câu mẫu đóng vai thực tập sinh hỏi rõ yêu cầu và thương lượng hạn chót.",
          "Áp dụng mẹo giữ bình tĩnh để dám mở mic nói trong họp nhóm.",
          "Trả lời 5 tình huống họp ngắn bằng chính giọng của bạn."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "Just to confirm, is this ticket our first priority?",
            "vi": "Để xác nhận lại, ticket này là ưu tiên hàng đầu của nhóm mình phải không ạ?"
          },
          {
            "en": "Could you clarify the requirement for the website, please?",
            "vi": "Anh/chị có thể làm rõ yêu cầu cho phần website giúp em không ạ?"
          },
          {
            "en": "I see your point, but I still have an urgent bug today.",
            "vi": "Em hiểu ý anh/chị, nhưng hôm nay em vẫn còn một lỗi khẩn cấp."
          },
          {
            "en": "I'm not sure about Friday. Maybe we could finish it by Monday.",
            "vi": "Em không chắc kịp thứ Sáu. Có lẽ chúng ta có thể làm xong chậm nhất là thứ Hai ạ."
          },
          {
            "en": "That's a good idea. I suggest we check option two first.",
            "vi": "Đó là một ý hay ạ. Em đề xuất chúng ta xem phương án hai trước."
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói khi họp nhóm IT",
        "items": [
          "**Đừng ngại hỏi xác nhận**: Trong công ty phần mềm, đồng nghiệp đánh giá rất cao người biết hỏi ==Just to confirm...== để làm đúng ngay từ đầu, thay vì im lặng đoán mò rồi làm sai.",
          "**Chuẩn bị sẵn 1 câu \"đệm\"**: Nếu thấy hạn chót quá gấp, chỉ cần nhớ đúng cụm ==I see your point, but...== là bạn có thêm 2 giây suy nghĩ mà câu vẫn nghe cực kỳ chuyên nghiệp.",
          "**Lỡ tắt mic hay nói vấp? Cười nhẹ là xong**: Ai họp online cũng từng quên bật mic. Chỉ cần cười nhẹ, nói ==Oh, sorry! Is it OK now?== rồi nói tiếp, không cần cuống.",
          "**Nói ngắn, rõ, chậm**: Mỗi lượt chỉ cần 1–2 câu ngắn, tập trung vào ngữ điệu thân thiện thay vì cố nói câu dài."
        ]
      },
      {
        "t": "speak",
        "id": "a0d27-luyen-noi",
        "part": "1",
        "questions": [
          "Your colleague has a good idea in a meeting. What do you say to agree?",
          "You want to confirm that the deadline is Friday. What do you say?",
          "You do not understand the requirement. How do you ask your colleague to clarify it?",
          "The deadline is Friday, but Friday is very soon. What do you say to disagree and suggest Monday?",
          "In an online call, your colleague is on mute. What do you say?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d27-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 27",
    "goal": "Củng cố mẫu câu họp, nhắn tin công việc và ôn lại kiến thức stand-up, email, phỏng vấn đã học.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Nội dung bài tập hôm nay",
        "items": [
          "Điền từ (8 câu): từ vựng họp hôm nay + ôn stand-up và phỏng vấn.",
          "Trắc nghiệm (6 câu): chọn câu lịch sự nhất khi họp/nhắn tin + ôn tập.",
          "Ghép tin nhắn công việc ngắn (3 câu) và nghe chép 5 câu họp.",
          "Dịch Việt → Anh (6 câu) kết hợp bài mới và bài cũ."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d27-bt-dien",
        "title": "Điền từ vào chỗ trống (8 câu)",
        "kind": "fill",
        "grammar": "Điền đúng 1 từ vào chỗ trống (gồm bài Ngày 27 và ôn tập các ngày trước).",
        "items": [
          {
            "q": "Sorry, you're ___ mute.",
            "answers": [
              "on"
            ],
            "hint": "Cụm cố định: đang tắt micro."
          },
          {
            "q": "I see your ___, but Friday is very soon.",
            "answers": [
              "point"
            ],
            "hint": "Nghĩa là 'ý, quan điểm'."
          },
          {
            "q": "Could you ___ the requirement, please?",
            "answers": [
              "clarify"
            ],
            "hint": "Động từ nghĩa là 'làm rõ'."
          },
          {
            "q": "Please finish this ticket ___ Friday.",
            "answers": [
              "by"
            ],
            "hint": "Giới từ chỉ thời hạn 'chậm nhất là'."
          },
          {
            "q": "I ___ we check option two first.",
            "answers": [
              "suggest"
            ],
            "hint": "Động từ nghĩa là 'đề xuất'."
          },
          {
            "q": "I'm ___ by the API bug. I need help with it.",
            "answers": [
              "blocked"
            ],
            "hint": "Ôn họp stand-up: bị vướng/chặn bởi..."
          },
          {
            "q": "Could you ___ my pull request today?",
            "answers": [
              "review",
              "check"
            ],
            "hint": "Ôn họp stand-up: kiểm tra/duyệt code."
          },
          {
            "q": "My strength is that I'm a quick learner, and I'm good ___ Python.",
            "answers": [
              "at"
            ],
            "hint": "Ôn phỏng vấn: giỏi về lĩnh vực gì."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d27-bt-trac-nghiem",
        "title": "Trắc nghiệm: chọn câu lịch sự nhất & ôn tập (6 câu)",
        "items": [
          {
            "q": "Trong cuộc họp, bạn thấy phương án của đồng nghiệp chưa ổn. Câu nào lịch sự nhất?",
            "options": [
              "You are wrong.",
              "I don't agree with you at all.",
              "No, that is a boring idea.",
              "I see your point, but maybe we could check option two."
            ],
            "correct": 3,
            "why": "Luôn ghi nhận ý đối phương bằng \"I see your point, but...\" rồi đề xuất nhẹ nhàng; tránh nói thẳng \"You are wrong\" hay \"I don't agree with you at all\"."
          },
          {
            "q": "Bạn muốn hỏi chị Lan hạn chót là thứ Sáu hay thứ Hai qua Slack/Teams. Cách nhắn nào chuyên nghiệp và lịch sự nhất?",
            "options": [
              "Chỉ nhắn \"Hi\" rồi chờ chị Lan trả lời mới hỏi.",
              "Hi Lan, quick question: is the deadline Friday or Monday? Thanks!",
              "Deadline Friday or Monday?",
              "Reply to me now!"
            ],
            "correct": 1,
            "why": "Gộp lời chào, câu hỏi ngắn gọn và lời cảm ơn trong cùng một tin giúp đồng nghiệp đọc và trả lời ngay."
          },
          {
            "q": "Khi đồng nghiệp hỏi \"Can you finish by Friday?\" và bạn nói \"OK\" với giọng thấp, phẳng, kéo dài, người nghe sẽ cảm thấy thế nào?",
            "options": [
              "Bạn đang miễn cưỡng hoặc chưa chắc chắn.",
              "Bạn rất vui vẻ và hào hứng.",
              "Bạn đang khen ý tưởng đó hay.",
              "Bạn muốn hỏi lại thông tin."
            ],
            "correct": 0,
            "why": "Ngữ điệu thấp, phẳng và kéo dài thể hiện sự miễn cưỡng; để nghe vui vẻ cần cao nhẹ và hạ gọn dứt khoát."
          },
          {
            "q": "Từ nào có nghĩa là \"mức độ ưu tiên\" trong dự án?",
            "options": [
              "requirement",
              "option",
              "reply",
              "priority"
            ],
            "correct": 3,
            "why": "priority /praɪˈɒrəti/ = mức độ ưu tiên; requirement = yêu cầu; option = phương án; reply = trả lời."
          },
          {
            "q": "(Ôn họp stand-up) Câu nào đúng ngữ pháp để báo kế hoạch hôm nay?",
            "options": [
              "Today I'm going to test the new API.",
              "Today I went to test the new API.",
              "Today I going to test the new API.",
              "Today I'm go to test the new API."
            ],
            "correct": 0,
            "why": "Cấu trúc dự định là S + am/is/are + going to + V nguyên thể: \"Today I'm going to test...\"."
          },
          {
            "q": "(Ôn email công việc) Cách kết thúc email nào lịch sự nhất khi gửi cho đồng nghiệp hoặc nhà tuyển dụng?",
            "options": [
              "Bye bye!",
              "See you!",
              "Best regards,",
              "OK, thanks!"
            ],
            "correct": 2,
            "why": "\"Best regards,\" (Trân trọng,) là cách kết thúc chuẩn mực và lịch sự trong email công việc và email xin thực tập."
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d27-bt-ghep",
        "title": "Ghép tin nhắn công việc ngắn (3 câu)",
        "items": [
          {
            "vi": "Chào Lan, hỏi nhanh: hạn chót là thứ Sáu hay thứ Hai? Cảm ơn bạn!",
            "chips": [
              "Hi Lan,",
              "quick question:",
              "is",
              "the deadline",
              "Friday",
              "or",
              "Monday?",
              "Thanks!",
              "are",
              "by"
            ],
            "answer": [
              "Hi Lan,",
              "quick question:",
              "is",
              "the deadline",
              "Friday",
              "or",
              "Monday?",
              "Thanks!"
            ]
          },
          {
            "vi": "Xin lỗi, mình bị trễ một chút. Mình sẽ vào họp sau 5 phút nữa.",
            "chips": [
              "Sorry,",
              "I'm",
              "running late.",
              "I'll",
              "join",
              "in",
              "5 minutes.",
              "on",
              "mute."
            ],
            "answer": [
              "Sorry,",
              "I'm",
              "running late.",
              "I'll",
              "join",
              "in",
              "5 minutes."
            ]
          },
          {
            "vi": "(Ôn Ngày 26) Xong rồi ạ. Bạn kiểm tra pull request giúp mình lúc có thời gian nhé?",
            "chips": [
              "Done.",
              "Could",
              "you",
              "check",
              "my pull request",
              "when",
              "you have time?",
              "are",
              "yesterday"
            ],
            "answer": [
              "Done.",
              "Could",
              "you",
              "check",
              "my pull request",
              "when",
              "you have time?"
            ]
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d27-bt-nghe-chep",
        "title": "Nghe chép 5 câu họp công việc",
        "items": [
          {
            "label": "Câu họp 1 (đồng ý)",
            "spell": "That's a good idea.",
            "answer": "That's a good idea.",
            "alt": [
              "That is a good idea.",
              "That's a good idea"
            ]
          },
          {
            "label": "Câu họp 2 (nhắc bật micro)",
            "spell": "Sorry, you're on mute.",
            "answer": "Sorry, you're on mute.",
            "alt": [
              "Sorry, you are on mute.",
              "Sorry you're on mute."
            ]
          },
          {
            "label": "Câu họp 3 (xác nhận hạn chót)",
            "spell": "So the deadline is Friday, right?",
            "answer": "So the deadline is Friday, right?",
            "alt": [
              "So, the deadline is Friday, right?",
              "So the deadline is Friday right?"
            ]
          },
          {
            "label": "Câu họp 4 (đề xuất phương án)",
            "spell": "I suggest we check option two.",
            "answer": "I suggest we check option two.",
            "alt": [
              "I suggest we check option 2.",
              "I suggest we check option two"
            ]
          },
          {
            "label": "Câu họp 5 (ôn stand-up & pull request)",
            "spell": "Could you review my pull request?",
            "answer": "Could you review my pull request?",
            "alt": [
              "Could you review my pull request"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d27-bt-dich",
        "title": "Dịch Việt → Anh (6 câu: bài mới + ôn tập)",
        "kind": "translate",
        "grammar": "Viết đủ dấu chấm (.) hoặc dấu hỏi chấm (?) cuối câu.",
        "items": [
          {
            "q": "Mình đồng ý với ý tưởng của bạn.",
            "answers": [
              "I agree with your idea."
            ],
            "hint": "Dùng: I agree with ..."
          },
          {
            "q": "Mình có thể chia sẻ màn hình không?",
            "answers": [
              "Can I share my screen?",
              "Could I share my screen?"
            ],
            "hint": "Dùng: Can I share ...?"
          },
          {
            "q": "Ticket này rất khẩn cấp.",
            "answers": [
              "This ticket is very urgent."
            ],
            "hint": "Dùng tính từ: urgent."
          },
          {
            "q": "(Ôn stand-up) Hôm qua mình đã sửa một lỗi và hôm nay mình sẽ kiểm thử website.",
            "answers": [
              "Yesterday I fixed a bug, and today I'm going to test the website.",
              "Yesterday I fixed a bug and today I'm going to test the website.",
              "Yesterday I fixed a bug, and today I am going to test the website.",
              "Yesterday I fixed a bug and today I am going to test the website."
            ],
            "hint": "Dùng: Yesterday I fixed ..., and today I'm going to ..."
          },
          {
            "q": "(Ôn stand-up) Mình cần giúp đỡ với ticket này.",
            "answers": [
              "I need help with this ticket."
            ],
            "hint": "Dùng: I need help with ..."
          },
          {
            "q": "(Ôn phỏng vấn) Điểm mạnh của em là em học nhanh.",
            "answers": [
              "My strength is that I'm a quick learner.",
              "My strength is that I am a quick learner.",
              "My strength is I'm a quick learner.",
              "My strength is I am a quick learner."
            ],
            "hint": "Dùng: My strength is ... a quick learner."
          }
        ]
      }
    ]
  }
];
