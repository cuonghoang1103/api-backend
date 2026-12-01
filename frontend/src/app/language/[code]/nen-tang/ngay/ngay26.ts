/**
 * Tiếng Anh Nền tảng A0 — Ngày 26. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_26: Lesson[] = [
  {
    "id": "a0d26-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: nối âm và dạng rút gọn khi nói nhanh",
    "goal": "Nghe hiểu dạng rút gọn phổ biến, nối âm tự nhiên trong câu ngắn và phát âm đúng 16 từ vựng họp Daily stand-up.",
    "minutes": 14,
    "blocks": [
      {
        "t": "recap",
        "title": "Hôm nay bạn sẽ học",
        "items": [
          "Hiểu **Daily stand-up** là gì trong công ty phần mềm và 16 từ vựng cốt lõi khi báo cáo công việc.",
          "Nghe ra các **dạng rút gọn** khi đồng nghiệp nói nhanh: **I'm**, **I'll**, **I've**, **didn't**, **can't**, **won't**.",
          "Luyện **nối âm phụ âm – nguyên âm** trong câu báo cáo stand-up để nói trôi chảy, không bị ngắt từng từ.",
          "Thực hành phát âm 8 câu stand-up thực tế với máy chấm âm."
        ]
      },
      {
        "t": "h",
        "text": "1. Daily stand-up là gì?"
      },
      {
        "t": "p",
        "text": "Ở hầu hết các công ty phần mềm, mỗi sáng nhóm phát triển sẽ họp nhanh khoảng 10–15 phút, gọi là **Daily stand-up** (cuộc họp đứng hằng ngày). Mỗi người chỉ nói ==khoảng 30 giây== về 3 ý: hôm qua làm gì, hôm nay làm gì và có đang bị vướng (blocker) chỗ nào không."
      },
      {
        "t": "h",
        "text": "2. Dạng rút gọn (contractions) khi đồng nghiệp nói nhanh"
      },
      {
        "t": "p",
        "text": "Khi họp nhóm thật, người nước ngoài hiếm khi đọc rời từng chữ như **I will** hay **did not**. Họ luôn **rút gọn** hai từ thành một cụm ngắn. Dưới đây là 6 dạng rút gọn bạn sẽ nghe mỗi ngày. Lưu ý: **I'll**, **won't** và **I've** bạn chỉ cần ==nghe để nhận biết== nghĩa, chưa cần tự chia ngữ pháp phức tạp."
      },
      {
        "t": "table",
        "head": [
          "Dạng rút gọn",
          "Dạng đầy đủ",
          "IPA (Anh-Anh)",
          "Nghĩa & ví dụ trong stand-up"
        ],
        "rows": [
          [
            "**I'm**",
            "I am",
            "/aɪm/",
            "Tôi là / Tôi đang (đi với going to mới mang nghĩa sẽ): **I'm** working on it."
          ],
          [
            "**I'll** (nhận biết)",
            "I will",
            "/aɪl/",
            "Tôi sẽ (quyết định ngay lúc nói): **I'll** review it today."
          ],
          [
            "**I've** (nhận biết)",
            "I have",
            "/aɪv/",
            "Tôi đã / Tôi có: **I've** got a blocker. (nghe hiểu, chưa cần tự chia thì mới)"
          ],
          [
            "**didn't**",
            "did not",
            "/ˈdɪdnt/",
            "Đã không: I **didn't** finish ticket five."
          ],
          [
            "**can't**",
            "cannot",
            "/kɑːnt/",
            "Không thể: I **can't** merge the code yet."
          ],
          [
            "**won't** (nhận biết)",
            "will not",
            "/wəʊnt/",
            "Sẽ không: It **won't** take long. (Sẽ không mất nhiều thời gian.)"
          ]
        ]
      },
      {
        "t": "h",
        "text": "3. Nối âm (linking) trong câu stand-up"
      },
      {
        "t": "p",
        "text": "Khi một từ kết thúc bằng **âm phụ âm** và từ đứng ngay sau bắt đầu bằng **âm nguyên âm** (tính theo âm đọc như quy tắc a/an ở Ngày 4, không chỉ nhìn 5 chữ cái a, e, i, o, u), người bản xứ sẽ **nối liền hai âm lại với nhau** (ký hiệu bằng dấu **‿**). Cách đọc này giúp bạn không bị hụt hơi và nghe mượt hơn hẳn:"
      },
      {
        "t": "table",
        "head": [
          "Cụm stand-up",
          "Cách nối âm",
          "Đọc liền như"
        ],
        "rows": [
          [
            "I'm working on it.",
            "I'm working‿on‿it",
            "/aɪm ˈwɜːkɪŋ‿ɒn‿ɪt/ (nghe như **wơ-king-on-nịt**)"
          ],
          [
            "fixed a bug",
            "fixed‿a bug",
            "/fɪkst‿ə bʌɡ/ (nghe như **fiks-tơ bʌɡ**)"
          ],
          [
            "blocked on a task",
            "blocked‿on‿a task",
            "/blɒkt‿ɒn‿ə tɑːsk/ (nghe như **blọk-ton-nơ tɑːsk**)"
          ],
          [
            "check it",
            "check‿it",
            "/tʃek‿ɪt/ (nghe như **che-kịt**)"
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi phát âm người Việt hay sai & nhầm",
        "items": [
          "Nuốt mất âm cuối **/t/** trong **blocked**, **didn't**, **can't**, **won't**: đọc **blocked** thành ~~blọk~~ sẽ làm người nghe nhầm sang động từ gốc **block**. Nhớ bật nhẹ **/t/**: **/blɒkt/**.",
          "Đọc sai từ **done**: không đọc thành ~~đôn~~ (nhầm sang don't). Đọc đúng là **/dʌn/** (gần giống vần ân/ăn).",
          "Đọc sai từ **merge**: không đọc là ~~mợt~~ hay ~~mơ~~. Phải kéo dài nguyên âm **/ɜː/** rồi kết thúc bằng âm **/dʒ/** (giống âm đầu của **Java**): **/mɜːdʒ/**.",
          "Nhầm trọng âm từ **update**: khi là **động từ** (cập nhật) nhấn âm 2 **/ˌʌpˈdeɪt/**; khi là **danh từ** (bản cập nhật) nhấn âm 1 **/ˈʌpdeɪt/**."
        ]
      },
      {
        "t": "note",
        "title": "Mẹo nghe & nối âm dễ nhớ",
        "items": [
          "Đừng cố nối âm thật nhanh ngay từ đầu. Hãy tập đọc chậm nhưng **không dừng hơi** giữa 2 từ nối: **working‿on‿it**, **fixed‿a**.",
          "Khi nghe đồng nghiệp nói **I'll** (/aɪl/) hoặc **won't** (/wəʊnt/), hãy chú ý âm cuối **/l/** và **/nt/** để phân biệt ngay ý khẳng định (sẽ làm) và phủ định (sẽ không)."
        ]
      },
      {
        "t": "h",
        "text": "4. 16 từ vựng trọng tâm cho Daily stand-up"
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "stand-up",
            "pos": "n",
            "ipa": "/ˈstændʌp/",
            "vi": "cuộc họp đứng nhanh đầu ngày",
            "ex": "Our stand-up is at nine.",
            "exVi": "Cuộc họp stand-up của nhóm lúc 9 giờ.",
            "more": "Gọi đầy đủ là stand-up meeting — mỗi người nói gọn khoảng 30 giây."
          },
          {
            "w": "yesterday",
            "pos": "adv",
            "ipa": "/ˈjestədeɪ/",
            "vi": "hôm qua (ôn)",
            "ex": "Yesterday, I fixed a bug.",
            "exVi": "Hôm qua tôi đã sửa một lỗi."
          },
          {
            "w": "today",
            "pos": "adv",
            "ipa": "/təˈdeɪ/",
            "vi": "hôm nay (ôn)",
            "ex": "Today, I have a meeting.",
            "exVi": "Hôm nay tôi có một cuộc họp."
          },
          {
            "w": "task",
            "pos": "n",
            "ipa": "/tɑːsk/",
            "vi": "nhiệm vụ, đầu việc (ôn)",
            "ex": "I have a new task.",
            "exVi": "Tôi có một đầu việc mới."
          },
          {
            "w": "ticket",
            "pos": "n",
            "ipa": "/ˈtɪkɪt/",
            "vi": "phiếu công việc (trên bảng quản lý dự án)",
            "ex": "I'm working on ticket ten.",
            "exVi": "Tôi đang làm phiếu công việc số 10.",
            "more": "Trong dự án IT, mỗi đầu việc thường gắn một mã số như ticket five, ticket twelve."
          },
          {
            "w": "progress",
            "pos": "n",
            "ipa": "/ˈprəʊɡres/",
            "vi": "tiến độ công việc",
            "ex": "Here is my progress.",
            "exVi": "Đây là tiến độ của tôi.",
            "more": "Danh từ không đếm được — không thêm -s, không dùng ~~a progress~~."
          },
          {
            "w": "blocked",
            "pos": "adj",
            "ipa": "/blɒkt/",
            "vi": "bị kẹt, bị vướng (không làm tiếp được)",
            "ex": "I'm blocked by a bug.",
            "exVi": "Tôi đang bị kẹt vì một lỗi.",
            "more": "Đuôi -ed đứng sau /k/ đọc là /t/. Luôn đi với động từ to be: I'm blocked."
          },
          {
            "w": "blocker",
            "pos": "n",
            "ipa": "/ˈblɒkə/",
            "vi": "vướng mắc, trở ngại làm kẹt việc",
            "ex": "I have one blocker.",
            "exVi": "Tôi có một vướng mắc.",
            "more": "Số nhiều: blockers /ˈblɒkəz/. Không có vướng mắc: No blockers."
          },
          {
            "w": "help",
            "pos": "n/v",
            "ipa": "/help/",
            "vi": "sự giúp đỡ / giúp đỡ",
            "ex": "I need help with this.",
            "exVi": "Tôi cần giúp đỡ việc này.",
            "more": "Cụm quen dùng: need help with + việc gì (cần giúp về...), help me (giúp tôi)."
          },
          {
            "w": "review",
            "pos": "v/n",
            "ipa": "/rɪˈvjuː/",
            "vi": "xem xét, kiểm tra code / bài đánh giá",
            "ex": "Please review my code.",
            "exVi": "Nhờ bạn kiểm tra code giúp tôi nhé.",
            "more": "Nhấn âm 2: rɪ-VJUː."
          },
          {
            "w": "pull request",
            "pos": "n",
            "ipa": "/ˈpʊl rɪˌkwest/",
            "vi": "yêu cầu gộp code (viết tắt: PR)",
            "ex": "Could you review my pull request?",
            "exVi": "Bạn có thể xem pull request của tôi không?",
            "more": "Trong đội ngũ phần mềm hay gọi tắt là PR /ˌpiː ˈɑː/."
          },
          {
            "w": "merge",
            "pos": "v",
            "ipa": "/mɜːdʒ/",
            "vi": "gộp nhánh code vào nhánh chính",
            "ex": "We can merge it today.",
            "exVi": "Chúng ta có thể gộp nó hôm nay.",
            "more": "Chú ý âm dài /ɜː/ và âm cuối /dʒ/."
          },
          {
            "w": "update",
            "pos": "v/n",
            "ipa": "/ˌʌpˈdeɪt/",
            "vi": "cập nhật (v) / bản cập nhật (n)",
            "ex": "I updated the database.",
            "exVi": "Tôi đã cập nhật cơ sở dữ liệu.",
            "more": "Động từ nhấn âm 2: /ˌʌpˈdeɪt/. Danh từ nhấn âm 1: /ˈʌpdeɪt/."
          },
          {
            "w": "almost",
            "pos": "adv",
            "ipa": "/ˈɔːlməʊst/",
            "vi": "gần như, sắp",
            "ex": "The task is almost done.",
            "exVi": "Đầu việc này sắp xong rồi.",
            "more": "Bật rõ âm cuối /st/."
          },
          {
            "w": "done",
            "pos": "adj",
            "ipa": "/dʌn/",
            "vi": "xong, hoàn thành",
            "ex": "My code is done.",
            "exVi": "Code của tôi xong rồi.",
            "more": "Đọc là /dʌn/, không đọc là ~~đôn~~."
          },
          {
            "w": "still",
            "pos": "adv",
            "ipa": "/stɪl/",
            "vi": "vẫn, vẫn còn",
            "ex": "I'm still working on it.",
            "exVi": "Tôi vẫn đang làm việc đó.",
            "more": "Nguyên âm ngắn /ɪ/ và âm /l/ ở cuối."
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d26-phat-am",
        "title": "Luyện đọc 8 câu stand-up (chú ý nối âm & âm cuối)",
        "note": "Đọc to rõ từng câu, nối liền các cụm như working‿on‿it, fixed‿a, blocked‿by và giữ chắc âm cuối /t/ trong blocked, can't, didn't.",
        "items": [
          {
            "text": "Yesterday I fixed the login bug.",
            "ipa": "jestədeɪ aɪ fɪkst ðə lɒɡɪn bʌɡ",
            "vi": "Hôm qua tôi đã sửa lỗi đăng nhập."
          },
          {
            "text": "I'm working on it.",
            "ipa": "aɪm wɜːkɪŋ ɒn ɪt",
            "vi": "Tôi đang làm việc đó."
          },
          {
            "text": "Today I'm going to finish this task.",
            "ipa": "tədeɪ aɪm ɡəʊɪŋ tə fɪnɪʃ ðɪs tɑːsk",
            "vi": "Hôm nay tôi sẽ hoàn thành đầu việc này."
          },
          {
            "text": "This task is almost done.",
            "ipa": "ðɪs tɑːsk ɪz ɔːlməʊst dʌn",
            "vi": "Đầu việc này sắp xong rồi."
          },
          {
            "text": "I'm blocked by a server bug.",
            "ipa": "aɪm blɒkt baɪ ə sɜːvə bʌɡ",
            "vi": "Tôi đang bị kẹt vì một lỗi máy chủ."
          },
          {
            "text": "I can't merge the code yet.",
            "ipa": "aɪ kɑːnt mɜːdʒ ðə kəʊd jet",
            "vi": "Tôi chưa thể gộp code lúc này."
          },
          {
            "text": "Could you review my pull request, please?",
            "ipa": "kʊd juː rɪvjuː maɪ pʊl rɪkwest pliːz",
            "vi": "Bạn có thể kiểm tra pull request của tôi không?"
          },
          {
            "text": "I didn't have any blockers yesterday.",
            "ipa": "aɪ dɪdnt hæv eni blɒkəz jestədeɪ",
            "vi": "Hôm qua tôi không gặp vướng mắc nào."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d26-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: Daily stand-up 30 giây",
    "goal": "Nắm chắc khung báo cáo stand-up 3 câu, biết cách xin review PR / nhờ hỗ trợ và nghe hiểu cuộc họp stand-up trong nhóm IT.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài này",
        "items": [
          "Thuộc **khung stand-up 3 câu**: Hôm qua (quá khứ đơn) → Hôm nay (be going to / I'm working on) → Vướng mắc (Blockers).",
          "Biết 2 câu xin giúp đỡ và xin review code lịch sự.",
          "Tránh 4 lỗi kinh điển khi báo cáo stand-up ở công ty phần mềm.",
          "Nghe hiểu một buổi stand-up 4 người và ghép/dịch chuẩn 11 câu thực tế."
        ]
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "Yesterday, I + V-ed / V2.",
            "vi": "Báo cáo việc ĐÃ LÀM hôm qua (dùng thì quá khứ đơn; login = đăng nhập)",
            "examples": [
              {
                "en": "Yesterday, I fixed the login bug.",
                "vi": "Hôm qua tôi đã sửa lỗi đăng nhập."
              },
              {
                "en": "Yesterday, I updated the database.",
                "vi": "Hôm qua tôi đã cập nhật cơ sở dữ liệu."
              },
              {
                "en": "Yesterday, I finished ticket five.",
                "vi": "Hôm qua tôi đã xong phiếu việc số 5."
              }
            ]
          },
          {
            "formula": "Today, I'm going to + V.  /  I'm working on + N.",
            "vi": "Báo cáo việc HÔM NAY sẽ làm (be going to) hoặc ĐANG làm (cụm I'm working on + N; page = trang)",
            "examples": [
              {
                "en": "Today, I'm going to write tests for the API.",
                "vi": "Hôm nay tôi sẽ viết các bài kiểm thử cho API."
              },
              {
                "en": "I'm working on the login page.",
                "vi": "Tôi đang làm trang đăng nhập."
              },
              {
                "en": "Today, I'm going to check the design.",
                "vi": "Hôm nay tôi sẽ kiểm tra phần thiết kế."
              }
            ]
          },
          {
            "formula": "I'm blocked by + N.  /  I need help with + N.  /  No blockers.",
            "vi": "Báo cáo vướng mắc (blocked by = bị kẹt bởi; need = cần; không vướng gì nói gọn No blockers.)",
            "examples": [
              {
                "en": "I'm blocked by the server bug.",
                "vi": "Tôi đang bị kẹt vì lỗi máy chủ."
              },
              {
                "en": "I need help with the database.",
                "vi": "Tôi cần giúp đỡ về cơ sở dữ liệu."
              },
              {
                "en": "No blockers today.",
                "vi": "Hôm nay không có vướng mắc nào."
              }
            ]
          },
          {
            "formula": "Could you review my pull request, please?  /  Can someone help me with + N?",
            "vi": "Câu xin kiểm tra code hoặc nhờ đồng nghiệp hỗ trợ (someone = ai đó)",
            "examples": [
              {
                "en": "Could you review my pull request, please?",
                "vi": "Bạn có thể xem xét pull request của tôi không?"
              },
              {
                "en": "Can someone help me with ticket ten?",
                "vi": "Có ai có thể giúp tôi với phiếu việc số 10 không?"
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "Yesterday, I + V-ed/V2. → Today, I'm going to + V. (I'm working on + N.) → I'm blocked by... / No blockers.",
        "vi": "Khung Daily stand-up chuẩn 30 giây gồm đúng 3 bước. Lưu ý cụm **I'm working on + N** (Tôi đang làm...) dùng khi việc đang dang dở từ hôm qua sang hôm nay — bạn chỉ cần nhớ nguyên cụm **I'm working on**, chưa cần chia các động từ khác ở dạng tiếp diễn."
      },
      {
        "t": "note",
        "title": "Lỗi người Việt hay sai khi báo cáo stand-up",
        "items": [
          "**Kể lể quá dài**: stand-up KHÔNG phải lúc giải thích từng dòng code. Mỗi người chỉ nên nói ==khoảng 30 giây== (3–4 câu ngắn). Nếu cần bàn kỹ, hẹn nói riêng sau cuộc họp.",
          "**Quên chia quá khứ cho hôm qua**: ~~Yesterday I fix the bug.~~ → Đúng: **Yesterday, I fixed the bug.**",
          "**Quên -ed trong blocked**: ~~I am block by the API.~~ → Đúng: **I'm blocked by the API.** (blocked là tính từ/cụm cố định mang nghĩa bị kẹt).",
          "**Quên giới từ on**: ~~I'm working the login page.~~ → Đúng: **I'm working on the login page.**"
        ]
      },
      {
        "t": "dialogue",
        "title": "Hội thoại: Buổi họp stand-up sáng thứ Ba (3 người trong nhóm)",
        "lines": [
          {
            "who": "Minh (Mentor)",
            "role": "a",
            "text": "Good morning, everyone. Let's start our stand-up. Linh, can you go first?",
            "vi": "Chào buổi sáng mọi người. Bắt đầu cuộc họp stand-up nhé. Linh, em nói trước được không?"
          },
          {
            "who": "Linh (Intern)",
            "role": "b",
            "text": "Good morning! Yesterday, I fixed the login bug. Today, I'm going to write tests for the API. No blockers.",
            "vi": "Chào buổi sáng ạ! Hôm qua em đã sửa lỗi đăng nhập. Hôm nay em sẽ viết bài kiểm thử cho API. Em không có vướng mắc nào ạ."
          },
          {
            "who": "Minh (Mentor)",
            "role": "a",
            "text": "Great progress, Linh! How about you, Nam?",
            "vi": "Tiến độ tốt lắm, Linh! Còn Nam thì sao?"
          },
          {
            "who": "Nam (Developer)",
            "role": "c",
            "text": "Yesterday, I updated the database. Today, I'm still working on ticket ten. It is almost done.",
            "vi": "Hôm qua em đã cập nhật cơ sở dữ liệu. Hôm nay em vẫn đang làm phiếu việc số 10. Nó sắp xong rồi ạ."
          },
          {
            "who": "Minh (Mentor)",
            "role": "a",
            "text": "Do you have any blockers, Nam?",
            "vi": "Em có vướng mắc nào không, Nam?"
          },
          {
            "who": "Nam (Developer)",
            "role": "c",
            "text": "Yes. I'm blocked by a server bug, so I can't merge my code yet. Can someone help me with it?",
            "vi": "Dạ có. Em đang bị kẹt vì một lỗi máy chủ nên chưa gộp code được. Có ai giúp em việc này được không ạ?"
          },
          {
            "who": "Minh (Mentor)",
            "role": "a",
            "text": "Sure, I'll check the server with you after the stand-up. Linh, do you need a review today?",
            "vi": "Được chứ, anh sẽ kiểm tra máy chủ cùng em sau buổi stand-up. Linh, hôm nay em có cần review không?"
          },
          {
            "who": "Linh (Intern)",
            "role": "b",
            "text": "Yes, please. Could you review my pull request this afternoon?",
            "vi": "Dạ có ạ. Chiều nay anh xem pull request giúp em được không ạ?"
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d26-nghe",
        "title": "Bài nghe: Stand-up nhóm dự án 4 người",
        "note": "Nghe cuộc họp stand-up của 4 thành viên (Sarah, Tom, Emma, David). Tập trung bắt thông tin: ai bị vướng mắc (blocked), ai cần review PR, và ai nhận lời hỗ trợ.",
        "lines": [
          {
            "who": "Sarah",
            "voice": "uk-nu",
            "text": "Good morning, team! It's nine o'clock, so let's start our stand-up. Tom, what's your update?",
            "vi": "Chào buổi sáng cả nhóm! 9 giờ rồi, mình bắt đầu stand-up nhé. Tom, cập nhật của bạn thế nào?"
          },
          {
            "who": "Tom",
            "voice": "uk-nam",
            "text": "Hi, everyone. Yesterday, I updated the database. Today, I'm going to fix an API bug. No blockers today.",
            "vi": "Chào mọi người. Hôm qua tôi đã cập nhật cơ sở dữ liệu. Hôm nay tôi sẽ sửa một lỗi API. Hôm nay không có vướng mắc nào."
          },
          {
            "who": "Sarah",
            "voice": "uk-nu",
            "text": "Thanks, Tom. Emma, how is your task going?",
            "vi": "Cảm ơn Tom. Emma, đầu việc của bạn tiến triển sao rồi?"
          },
          {
            "who": "Emma",
            "voice": "us-nu",
            "text": "Yesterday, I finished the login page. Today, I'm going to check the design and merge my code.",
            "vi": "Hôm qua tôi đã làm xong trang đăng nhập. Hôm nay tôi sẽ kiểm tra thiết kế và gộp code."
          },
          {
            "who": "Emma",
            "voice": "us-nu",
            "text": "No blockers, but could you review my pull request, please?",
            "vi": "Không có vướng mắc, nhưng bạn có thể xem xét pull request của tôi không?"
          },
          {
            "who": "Sarah",
            "voice": "uk-nu",
            "text": "Sure, I'll review it after the meeting. David, you're next.",
            "vi": "Chắc chắn rồi, tôi sẽ xem sau cuộc họp. David, tới lượt bạn."
          },
          {
            "who": "David",
            "voice": "us-nam",
            "text": "I'm still working on ticket twelve. I'm blocked by the test server, so I didn't finish my tests yesterday. Can someone help me with it?",
            "vi": "Tôi vẫn đang làm phiếu việc số 12. Tôi bị kẹt bởi máy chủ kiểm thử nên hôm qua chưa chạy xong bài kiểm thử. Có ai giúp tôi được không?"
          },
          {
            "who": "Tom",
            "voice": "uk-nam",
            "text": "I can help you at ten o'clock, David.",
            "vi": "Tôi có thể giúp bạn lúc 10 giờ nhé, David."
          },
          {
            "who": "Sarah",
            "voice": "uk-nu",
            "text": "Great. Thank you, everyone! See you later.",
            "vi": "Tuyệt vời. Cảm ơn mọi người! Hẹn gặp lại sau."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d26-nghe-hieu",
        "title": "Nghe hiểu: Kiểm tra thông tin cuộc họp",
        "items": [
          {
            "q": "Ai đang bị vướng mắc (blocked) trong nhóm?",
            "options": [
              "Tom",
              "Emma",
              "David",
              "Sarah"
            ],
            "correct": 2,
            "why": "David nói: \"I'm blocked by the test server\" (Tôi đang bị kẹt vì máy chủ kiểm thử)."
          },
          {
            "q": "Ai cần người kiểm tra pull request (PR)?",
            "options": [
              "Tom",
              "Emma",
              "David",
              "Sarah"
            ],
            "correct": 1,
            "why": "Emma hỏi Sarah: \"Could you review my pull request, please?\""
          },
          {
            "q": "Hôm qua Tom đã làm việc gì?",
            "options": [
              "Sửa lỗi API",
              "Hoàn thành trang đăng nhập",
              "Cập nhật cơ sở dữ liệu",
              "Kiểm tra máy chủ"
            ],
            "correct": 2,
            "why": "Tom nói: \"Yesterday, I updated the database.\" (Hôm nay anh ấy mới sửa lỗi API)."
          },
          {
            "q": "Sarah nói gì về pull request của Emma?",
            "options": [
              "Cô ấy sẽ xem sau cuộc họp.",
              "Cô ấy không thể xem hôm nay.",
              "Cô ấy nhờ Tom xem giúp.",
              "Cô ấy đã gộp code xong rồi."
            ],
            "correct": 0,
            "why": "Sarah trả lời: \"Sure, I'll review it after the meeting.\" (I'll = I will: tôi sẽ)."
          },
          {
            "q": "Ai sẽ giúp David và vào lúc mấy giờ?",
            "options": [
              "Sarah, lúc 9 giờ",
              "Emma, lúc 10 giờ",
              "Tom, lúc 10 giờ",
              "Tom, vào buổi chiều"
            ],
            "correct": 2,
            "why": "Tom nói: \"I can help you at ten o'clock, David.\""
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d26-ghep",
        "title": "Ghép câu stand-up hoàn chỉnh",
        "items": [
          {
            "vi": "Hôm qua tôi đã sửa lỗi đăng nhập.",
            "chips": [
              "the",
              "fixed",
              "bug.",
              "Yesterday,",
              "fix",
              "login",
              "I"
            ],
            "answer": [
              "Yesterday,",
              "I",
              "fixed",
              "the",
              "login",
              "bug."
            ]
          },
          {
            "vi": "Hôm nay tôi sẽ viết các bài kiểm thử cho API.",
            "chips": [
              "for",
              "Today,",
              "write",
              "the",
              "I'm",
              "wrote",
              "API.",
              "going to",
              "tests"
            ],
            "answer": [
              "Today,",
              "I'm",
              "going to",
              "write",
              "tests",
              "for",
              "the",
              "API."
            ]
          },
          {
            "vi": "Tôi đang làm trang đăng nhập.",
            "chips": [
              "page.",
              "working",
              "the",
              "in",
              "I'm",
              "login",
              "on"
            ],
            "answer": [
              "I'm",
              "working",
              "on",
              "the",
              "login",
              "page."
            ]
          },
          {
            "vi": "Tôi đang bị kẹt vì lỗi máy chủ.",
            "chips": [
              "by",
              "server",
              "I'm",
              "blocker",
              "bug.",
              "blocked",
              "the"
            ],
            "answer": [
              "I'm",
              "blocked",
              "by",
              "the",
              "server",
              "bug."
            ]
          },
          {
            "vi": "Bạn có thể xem xét pull request của tôi không?",
            "chips": [
              "my",
              "Could",
              "please?",
              "review",
              "reviews",
              "you",
              "pull request,"
            ],
            "answer": [
              "Could",
              "you",
              "review",
              "my",
              "pull request,",
              "please?"
            ]
          },
          {
            "vi": "Có ai có thể giúp tôi với phiếu việc này không?",
            "chips": [
              "help",
              "ticket?",
              "Can",
              "with",
              "for",
              "someone",
              "this",
              "me"
            ],
            "answer": [
              "Can",
              "someone",
              "help",
              "me",
              "with",
              "this",
              "ticket?"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d26-dich",
        "title": "Dịch Việt → Anh: Câu dùng trong stand-up",
        "kind": "translate",
        "grammar": "Yesterday + quá khứ đơn · Today, I'm going to + V · I'm working on + N · I'm blocked by + N",
        "items": [
          {
            "q": "Hôm qua tôi đã cập nhật cơ sở dữ liệu.",
            "answers": [
              "Yesterday, I updated the database.",
              "Yesterday I updated the database.",
              "I updated the database yesterday."
            ],
            "hint": "Yesterday, I + updated + ..."
          },
          {
            "q": "Tôi vẫn đang làm phiếu việc số 5.",
            "answers": [
              "I'm still working on ticket five.",
              "I am still working on ticket five.",
              "I'm still working on ticket 5.",
              "I am still working on ticket 5."
            ],
            "hint": "I'm still working on..."
          },
          {
            "q": "Đầu việc này sắp xong rồi.",
            "answers": [
              "This task is almost done.",
              "The task is almost done."
            ],
            "hint": "almost done"
          },
          {
            "q": "Tôi cần giúp đỡ với lỗi API.",
            "answers": [
              "I need help with the API bug.",
              "I need help with an API bug."
            ],
            "hint": "I need help with..."
          },
          {
            "q": "Hôm nay không có vướng mắc nào.",
            "answers": [
              "No blockers today.",
              "I have no blockers today.",
              "I don't have any blockers today.",
              "I do not have any blockers today.",
              "There are no blockers today.",
              "There aren't any blockers today.",
              "There are not any blockers today."
            ],
            "hint": "No blockers..."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d26-noi",
    "kind": "speaking",
    "title": "Nói: Báo cáo Daily stand-up trong 30 giây",
    "goal": "Tự tin trình bày trọn vẹn bài báo cáo stand-up 30 giây gồm 3 câu rõ ràng về việc hôm qua, hôm nay và vướng mắc.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Chuẩn bị trước khi nói",
        "items": [
          "Nhớ đúng 3 ý ngắn gọn: **Yesterday** → **Today** → **Blockers**.",
          "Nói trọn vẹn trong ==30 giây==, không cần câu dài phức tạp.",
          "Nếu có việc cần nhờ giúp hoặc xin review PR, ghép thêm 1 câu cuối."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "Yesterday, I fixed the login bug. Today, I'm going to write tests for the API. No blockers today.",
            "vi": "Hôm qua tôi đã sửa lỗi đăng nhập. Hôm nay tôi sẽ viết bài kiểm thử cho API. Hôm nay không có vướng mắc nào."
          },
          {
            "en": "Yesterday, I updated the database. Today, I'm working on the login page. It is almost done. No blockers.",
            "vi": "Hôm qua tôi đã cập nhật cơ sở dữ liệu. Hôm nay tôi đang làm trang đăng nhập. Nó sắp xong rồi. Không có vướng mắc."
          },
          {
            "en": "Yesterday, I worked on ticket eight. Today, I'm going to finish it. I'm blocked by a server bug. Can someone help me with it?",
            "vi": "Hôm qua tôi đã làm phiếu việc số 8. Hôm nay tôi sẽ hoàn thành nó. Tôi đang bị kẹt vì lỗi máy chủ. Có ai giúp tôi được không?"
          },
          {
            "en": "Yesterday, I finished the website design. Today, I'm going to test it. Could you review my pull request, please?",
            "vi": "Hôm qua tôi đã xong thiết kế trang web. Hôm nay tôi sẽ kiểm thử nó. Bạn có thể xem pull request của tôi không?"
          },
          {
            "en": "I'm still working on ticket five. I need help with the SQL database. Thank you!",
            "vi": "Tôi vẫn đang làm phiếu việc số 5. Tôi cần giúp đỡ về cơ sở dữ liệu SQL. Cảm ơn mọi người!"
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói khi họp stand-up thực tập",
        "items": [
          "**Viết sẵn 3 gạch đầu dòng lên giấy** trước cuộc họp 5 phút (1. Yesterday / 2. Today / 3. Blocker). Thực tập sinh mới nhìn ghi chú khi nói là chuyện hoàn toàn bình thường!",
          "**Đừng ngại nói I'm blocked**: Trong công ty phần mềm, báo bị kẹt sớm giúp cả nhóm tiết kiệm thời gian. Mentor đánh giá rất cao người biết hỏi sớm và nói ngắn gọn.",
          "**Nói chậm và rõ âm cuối**: Thà nói 3 câu ngắn rõ chữ trong 25 giây còn hơn nói nhanh nhưng rối ý."
        ]
      },
      {
        "t": "speak",
        "id": "a0d26-luyen-noi",
        "part": "1",
        "questions": [
          "What did you do yesterday? (Answer with: Yesterday, I...)",
          "What are you going to do today? (Answer with: Today, I'm going to... or I'm working on...)",
          "Do you have any blockers today?",
          "You finished your code. Ask your mentor to review your pull request.",
          "Give your full 30-second daily stand-up update (Yesterday, Today, and Blockers)."
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d26-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 26",
    "goal": "Củng cố khung báo cáo stand-up 3 bước, luyện nghe chép 5 câu stand-up và ôn lại email ngắn, mô hình STAR cùng câu hỏi phỏng vấn.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Cấu trúc bài tập hôm nay (25 câu)",
        "items": [
          "Điền vào chỗ trống (8 câu): khung stand-up + ôn email và phỏng vấn.",
          "Trắc nghiệm (6 câu): lỗi hay sai trong stand-up + ôn STAR, câu hỏi nhà tuyển dụng và email.",
          "Nghe chép (5 câu): luyện tai với 5 câu stand-up thực tế.",
          "Dịch Việt → Anh (6 câu): 3 câu stand-up + 3 câu ôn tập chặng phỏng vấn."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d26-bt-dien",
        "title": "Phần 1: Điền từ đúng vào chỗ trống (8 câu)",
        "kind": "fill",
        "grammar": "Stand-up 3 bước + Ôn email ngắn & phỏng vấn",
        "items": [
          {
            "q": "Yesterday, I ___ (fix) the login bug.",
            "answers": [
              "fixed"
            ],
            "hint": "Yesterday → chia quá khứ đơn (-ed)."
          },
          {
            "q": "Today, I'm ___ to write tests for the API.",
            "answers": [
              "going"
            ],
            "hint": "Cấu trúc dự định: be ___ to + V."
          },
          {
            "q": "I'm working ___ the login page.",
            "answers": [
              "on"
            ],
            "hint": "Đang làm việc gì: working ___ + N."
          },
          {
            "q": "I'm ___ (block) by a server bug.",
            "answers": [
              "blocked"
            ],
            "hint": "Bị kẹt: be + ___ + by."
          },
          {
            "q": "Could you ___ my pull request, please?",
            "answers": [
              "review"
            ],
            "hint": "Động từ có nghĩa xem xét/kiểm tra code."
          },
          {
            "q": "(Ôn email) I am ___ on Monday morning for the interview.",
            "answers": [
              "available"
            ],
            "hint": "Tính từ có nghĩa rảnh, sẵn sàng (bắt đầu bằng a...)."
          },
          {
            "q": "(Ôn email) Thank you for your time. Best ___, Minh.",
            "answers": [
              "regards"
            ],
            "hint": "Lời kết email lịch sự: Best ___."
          },
          {
            "q": "(Ôn hỏi lại nhà tuyển dụng) What is a ___ day for an IT intern?",
            "answers": [
              "typical"
            ],
            "hint": "Tính từ có nghĩa điển hình, thường ngày."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d26-bt-trac-nghiem",
        "title": "Phần 2: Trắc nghiệm stand-up & ôn phỏng vấn (6 câu)",
        "items": [
          {
            "q": "Câu báo cáo stand-up nào ĐÚNG ngữ pháp?",
            "options": [
              "Yesterday, I fix the bug.",
              "I am block by the API.",
              "I'm working on the login page.",
              "I'm working the login page."
            ],
            "correct": 2,
            "why": "Cụm đúng là **I'm working on + N**. Câu A sai vì quên quá khứ (fixed), câu B sai vì thiếu -ed (blocked), câu D thiếu giới từ on."
          },
          {
            "q": "Đồng nghiệp nói trong buổi họp: \"I'll review your PR after lunch.\" Từ \"I'll\" có nghĩa là gì?",
            "options": [
              "I am (Tôi đang)",
              "I will (Tôi sẽ)",
              "I have (Tôi đã)",
              "I did (Tôi đã)"
            ],
            "correct": 1,
            "why": "**I'll** là dạng rút gọn của **I will** (Tôi sẽ)."
          },
          {
            "q": "Khi muốn nói gọn \"Đầu việc này sắp xong rồi\", câu nào tự nhiên nhất?",
            "options": [
              "This task is almost done.",
              "This task is almost blocker.",
              "This task is still merge.",
              "This task is done yesterday."
            ],
            "correct": 0,
            "why": "**almost done** = gần như xong, sắp xong."
          },
          {
            "q": "(Ôn STAR) Trong mô hình trả lời phỏng vấn **STAR** (Situation – Task – Action – Result), chữ **A (Action)** dùng để kể gì?",
            "options": [
              "Bối cảnh dự án là gì",
              "Kết quả đạt được sau cùng",
              "Hành động cụ thể bạn đã làm",
              "Tên công ty bạn muốn vào"
            ],
            "correct": 2,
            "why": "**Action** (Hành động) mô tả những bước cụ thể chính bạn đã thực hiện để giải quyết vấn đề."
          },
          {
            "q": "(Ôn hỏi lại nhà tuyển dụng) Cuối buổi phỏng vấn thực tập, câu nào phù hợp nhất để hỏi về người hướng dẫn?",
            "options": [
              "Do I have a mentor during the internship?",
              "How old is my mentor?",
              "Where does my mentor live?",
              "Do you like coding?"
            ],
            "correct": 0,
            "why": "Hỏi về **mentor** (người hướng dẫn) và chương trình **training** (đào tạo) thể hiện bạn nghiêm túc muốn học hỏi trong kỳ thực tập."
          },
          {
            "q": "(Ôn email) Trong một email ngắn gửi nhà tuyển dụng, dòng **Subject** dùng để ghi gì?",
            "options": [
              "Lời chào đầu thư (Dear...)",
              "Chữ ký tên và số điện thoại",
              "Tiêu đề ngắn gọn nêu rõ nội dung email",
              "Toàn bộ nội dung CV"
            ],
            "correct": 2,
            "why": "**Subject** là dòng tiêu đề email, giúp nhà tuyển dụng biết ngay email nói về việc gì trước khi mở."
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d26-bt-chep",
        "title": "Phần 3: Nghe và chép lại 5 câu stand-up",
        "items": [
          {
            "label": "Câu 1 — Báo cáo hôm qua",
            "spell": "Yesterday, I fixed the login bug.",
            "answer": "Yesterday, I fixed the login bug.",
            "alt": [
              "Yesterday I fixed the login bug.",
              "Yesterday, I fixed the login bug",
              "Yesterday I fixed the login bug"
            ]
          },
          {
            "label": "Câu 2 — Việc đang làm",
            "spell": "I'm working on ticket ten.",
            "answer": "I'm working on ticket ten.",
            "alt": [
              "I am working on ticket ten.",
              "I'm working on ticket 10.",
              "I am working on ticket 10.",
              "I'm working on ticket ten"
            ]
          },
          {
            "label": "Câu 3 — Tiến độ sắp xong",
            "spell": "This task is almost done.",
            "answer": "This task is almost done.",
            "alt": [
              "This task is almost done"
            ]
          },
          {
            "label": "Câu 4 — Báo cáo vướng mắc",
            "spell": "I'm blocked by a server bug.",
            "answer": "I'm blocked by a server bug.",
            "alt": [
              "I am blocked by a server bug.",
              "I'm blocked by a server bug"
            ]
          },
          {
            "label": "Câu 5 — Xin review PR",
            "spell": "Could you review my pull request, please?",
            "answer": "Could you review my pull request, please?",
            "alt": [
              "Could you review my pull request please?",
              "Could you review my pull request, please"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d26-bt-dich",
        "title": "Phần 4: Dịch Việt → Anh (6 câu — có ôn bài cũ)",
        "kind": "translate",
        "grammar": "Stand-up + Ôn email ngắn & hỏi nhà tuyển dụng",
        "items": [
          {
            "q": "Hôm nay tôi sẽ hoàn thành phiếu việc số 12.",
            "answers": [
              "Today, I'm going to finish ticket twelve.",
              "Today I'm going to finish ticket twelve.",
              "Today, I am going to finish ticket twelve.",
              "Today I am going to finish ticket twelve.",
              "Today, I'm going to finish ticket 12.",
              "Today I'm going to finish ticket 12.",
              "Today, I am going to finish ticket 12.",
              "Today I am going to finish ticket 12.",
              "I'm going to finish ticket twelve today.",
              "I am going to finish ticket twelve today.",
              "I'm going to finish ticket 12 today.",
              "I am going to finish ticket 12 today."
            ],
            "hint": "Today, I'm going to + finish + ..."
          },
          {
            "q": "Tôi chưa thể gộp code lúc này.",
            "answers": [
              "I can't merge the code yet.",
              "I cannot merge the code yet.",
              "I can't merge my code yet.",
              "I cannot merge my code yet."
            ],
            "hint": "I can't + merge + ... + yet."
          },
          {
            "q": "Có ai có thể giúp tôi với lỗi API không?",
            "answers": [
              "Can someone help me with the API bug?",
              "Could someone help me with the API bug?",
              "Can someone help me with an API bug?",
              "Could someone help me with an API bug?"
            ],
            "hint": "Can someone help me with..."
          },
          {
            "q": "(Ôn email) Tôi mong chờ buổi phỏng vấn.",
            "answers": [
              "I look forward to the interview."
            ],
            "hint": "I look forward to..."
          },
          {
            "q": "(Ôn email) Tôi rất trân trọng thời gian của bạn.",
            "answers": [
              "I appreciate your time.",
              "I appreciate your time very much."
            ],
            "hint": "Dùng động từ appreciate."
          },
          {
            "q": "(Ôn hỏi lại nhà tuyển dụng) Bước tiếp theo là gì ạ?",
            "answers": [
              "What is the next step?",
              "What's the next step?"
            ],
            "hint": "What is + the next step?"
          }
        ]
      }
    ]
  }
];
