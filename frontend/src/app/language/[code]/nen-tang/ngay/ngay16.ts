/**
 * Tiếng Anh Nền tảng A0 — Ngày 16. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_16: Lesson[] = [
  {
    "id": "a0d16-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: đuôi -ed: /t/, /d/, /ɪd/",
    "goal": "Đọc đúng 3 cách phát âm đuôi -ed không nuốt âm, không thêm âm tiết thừa và nhớ 18 động từ bất quy tắc thông dụng nhất ở quá khứ.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài học",
        "items": [
          "Phân biệt 3 cách đọc đuôi **-ed**: **/ɪd/**, **/t/** và **/d/**.",
          "Nắm 3 quy tắc chính tả khi thêm **-ed** vào động từ thường.",
          "Thuộc 18 động từ **bất quy tắc** hay dùng nhất khi kể chuyện đã qua.",
          "Luyện phát âm chuẩn các từ và câu ngắn ở thì quá khứ đơn."
        ]
      },
      {
        "t": "h",
        "text": "1. Đuôi -ed là gì và đọc thế nào?"
      },
      {
        "t": "p",
        "text": "Để nói về hành động **đã xảy ra trong quá khứ**, tiếng Anh thường thêm đuôi **-ed** vào cuối động từ (gọi là **động từ có quy tắc**). Tuy viết giống nhau là **-ed**, nhưng có tới ==3 cách đọc== tùy vào **âm cuối** của động từ gốc (tính theo **âm đọc**, không tính theo chữ viết)."
      },
      {
        "t": "p",
        "text": "Trước khi xem bảng, bạn hãy đặt nhẹ tay lên cổ họng để phân biệt 2 khái niệm phát âm rất đơn giản: **âm vô thanh** là âm khi phát ra cổ họng **không rung** (như /p/, /k/, /s/, /f/), còn **âm hữu thanh** là âm làm cổ họng **rung nhẹ** (như /b/, /g/, /l/, /n/, /v/ và mọi nguyên âm)."
      },
      {
        "t": "table",
        "head": [
          "Cách đọc -ed",
          "Khi âm cuối là",
          "Có thêm âm tiết?",
          "Ví dụ (Anh-Anh)"
        ],
        "rows": [
          [
            "**/ɪd/**",
            "**/t/** hoặc **/d/**",
            "==CÓ== (+1 âm tiết)",
            "want → wanted /ˈwɒntɪd/ (đã muốn), need → needed /ˈniːdɪd/ (đã cần), start → started /ˈstɑːtɪd/ (đã bắt đầu), visit → visited /ˈvɪzɪtɪd/ (đã thăm)"
          ],
          [
            "**/t/**",
            "Âm vô thanh: **/p, k, s, ʃ, tʃ, f, θ/**",
            "==KHÔNG==",
            "work → worked /wɜːkt/ (đã làm việc), watch → watched /wɒtʃt/ (đã xem), finish → finished /ˈfɪnɪʃt/ (đã xong), help → helped /helpt/ (đã giúp), like → liked /laɪkt/ (đã thích)"
          ],
          [
            "**/d/**",
            "Âm hữu thanh còn lại & nguyên âm",
            "==KHÔNG==",
            "play → played /pleɪd/ (đã chơi), call → called /kɔːld/ (đã gọi), study → studied /ˈstʌdid/ (đã học), live → lived /lɪvd/ (đã sống), clean → cleaned /kliːnd/ (đã dọn)"
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi người Việt rất hay sai khi đọc đuôi -ed",
        "items": [
          "Đọc mọi đuôi -ed thành \"ét\" làm dư âm tiết: ~~wắc-két~~, ~~lây-ét~~, ~~lai-két~~ → Sai! **worked** chỉ có **1 âm tiết** /wɜːkt/, **played** chỉ có **1 âm tiết** /pleɪd/. Chỉ có nhóm tận cùng bằng /t/ hoặc /d/ mới thêm âm tiết /ɪd/.",
          "Nuốt mất luôn đuôi -ed: đọc **worked** thành ~~wớc~~ (/wɜːk/) khiến người nghe tưởng là hiện tại. Hãy bật nhẹ một hơi **/t/** hoặc **/d/** ngay cuối từ.",
          "Đếm nhầm chữ cái thay vì âm cuối: **like** kết thúc bằng chữ \"e\" nhưng chữ \"e\" câm, âm cuối là **/k/** (vô thanh) → **liked** đọc là **/laɪkt/**, không đọc ~~lai-két~~."
        ]
      },
      {
        "t": "h",
        "text": "2. Quy tắc chính tả khi viết thêm -ed"
      },
      {
        "t": "table",
        "head": [
          "Trường hợp",
          "Cách viết",
          "Ví dụ"
        ],
        "rows": [
          [
            "Thông thường",
            "Thêm **-ed**",
            "work → worked, watch → watched, play → played"
          ],
          [
            "Tận cùng là chữ **e**",
            "Chỉ thêm **-d**",
            "like → liked, live → lived"
          ],
          [
            "Phụ âm + **y**",
            "Đổi **y → i** rồi thêm **-ed**",
            "study → studied (còn play là nguyên âm + y nên giữ nguyên: played)"
          ],
          [
            "1 âm tiết kết thúc bằng 1 phụ âm + 1 nguyên âm + 1 phụ âm (trừ w, x, y)",
            "Gấp đôi phụ âm cuối + **-ed**",
            "stop → stopped /stɒpt/ (đã dừng lại)"
          ]
        ]
      },
      {
        "t": "h",
        "text": "3. Động từ bất quy tắc hay dùng nhất"
      },
      {
        "t": "p",
        "text": "Ngoài nhóm thêm **-ed**, tiếng Anh có nhiều động từ rất quen thuộc **không thêm -ed** mà đổi hẳn sang dạng riêng ở quá khứ. Ta gọi đây là **động từ bất quy tắc** (hay gọi tắt là **cột 2**). Bạn học thuộc 18 cặp hay dùng nhất dưới đây:"
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "go → went",
            "pos": "v",
            "ipa": "/ɡəʊ/ → /went/",
            "vi": "đi",
            "ex": "I went to work yesterday.",
            "exVi": "Hôm qua tôi đã đi làm."
          },
          {
            "w": "have → had",
            "pos": "v",
            "ipa": "/hæv/ → /hæd/",
            "vi": "có, ăn (bữa)",
            "ex": "I had lunch at twelve.",
            "exVi": "Tôi đã ăn trưa lúc 12 giờ."
          },
          {
            "w": "do → did",
            "pos": "v",
            "ipa": "/duː/ → /dɪd/",
            "vi": "làm",
            "ex": "I did my work at home.",
            "exVi": "Tôi đã làm việc ở nhà."
          },
          {
            "w": "get → got",
            "pos": "v",
            "ipa": "/ɡet/ → /ɡɒt/",
            "vi": "nhận được, dậy (get up → got up)",
            "ex": "I got up at seven.",
            "exVi": "Tôi đã dậy lúc 7 giờ."
          },
          {
            "w": "see → saw",
            "pos": "v",
            "ipa": "/siː/ → /sɔː/",
            "vi": "thấy, gặp",
            "ex": "I saw my friend yesterday.",
            "exVi": "Hôm qua tôi đã gặp bạn của tôi."
          },
          {
            "w": "make → made",
            "pos": "v",
            "ipa": "/meɪk/ → /meɪd/",
            "vi": "làm, pha (cà phê, trà)",
            "ex": "She made coffee in the morning.",
            "exVi": "Buổi sáng cô ấy đã pha cà phê."
          },
          {
            "w": "eat → ate",
            "pos": "v",
            "ipa": "/iːt/ → /et/",
            "vi": "ăn",
            "ex": "We ate chicken and rice.",
            "exVi": "Chúng tôi đã ăn gà và cơm.",
            "more": "Trong tiếng Anh-Anh, ate cũng thường được đọc là /eɪt/ (giống số 8)."
          },
          {
            "w": "take → took",
            "pos": "v",
            "ipa": "/teɪk/ → /tʊk/",
            "vi": "đi (xe buýt), lấy",
            "ex": "I took a bus to school.",
            "exVi": "Tôi đã đi xe buýt tới trường."
          },
          {
            "w": "come → came",
            "pos": "v",
            "ipa": "/kʌm/ → /keɪm/",
            "vi": "đến, về",
            "ex": "He came home late.",
            "exVi": "Anh ấy đã về nhà muộn."
          },
          {
            "w": "say → said",
            "pos": "v",
            "ipa": "/seɪ/ → /sed/",
            "vi": "nói",
            "ex": "She said hello.",
            "exVi": "Cô ấy đã nói xin chào.",
            "more": "Đọc ngắn là /sed/, KHÔNG đọc là ~~xây-đờ~~ hay ~~xeiđ~~."
          },
          {
            "w": "meet → met",
            "pos": "v",
            "ipa": "/miːt/ → /met/",
            "vi": "gặp gỡ",
            "ex": "I met my colleagues yesterday.",
            "exVi": "Hôm qua tôi đã gặp các đồng nghiệp."
          },
          {
            "w": "buy → bought",
            "pos": "v",
            "ipa": "/baɪ/ → /bɔːt/",
            "vi": "mua",
            "ex": "I bought a new mouse.",
            "exVi": "Tôi đã mua một con chuột máy tính mới.",
            "more": "Chữ gh bị câm (không đọc)."
          },
          {
            "w": "read → read",
            "pos": "v",
            "ipa": "/riːd/ → /red/",
            "vi": "đọc",
            "ex": "I read a book last night.",
            "exVi": "Tối qua tôi đã đọc một cuốn sách.",
            "more": "Viết y hệt hiện tại, nhưng ở quá khứ đọc là /red/ (như màu đỏ), KHÔNG đọc /riːd/."
          },
          {
            "w": "write → wrote",
            "pos": "v",
            "ipa": "/raɪt/ → /rəʊt/",
            "vi": "viết",
            "ex": "He wrote some code.",
            "exVi": "Anh ấy đã viết một ít code.",
            "more": "Chữ w đầu từ bị câm."
          },
          {
            "w": "sleep → slept",
            "pos": "v",
            "ipa": "/sliːp/ → /slept/",
            "vi": "ngủ",
            "ex": "I slept at home last night.",
            "exVi": "Tối qua tôi đã ngủ ở nhà."
          },
          {
            "w": "give → gave",
            "pos": "v",
            "ipa": "/ɡɪv/ → /ɡeɪv/",
            "vi": "đưa, tặng",
            "ex": "She gave a cup of tea to her mother.",
            "exVi": "Cô ấy đã đưa một tách trà cho mẹ."
          },
          {
            "w": "drink → drank",
            "pos": "v",
            "ipa": "/drɪŋk/ → /dræŋk/",
            "vi": "uống",
            "ex": "I drank coffee yesterday.",
            "exVi": "Hôm qua tôi đã uống cà phê."
          },
          {
            "w": "think → thought",
            "pos": "v",
            "ipa": "/θɪŋk/ → /θɔːt/",
            "vi": "nghĩ",
            "ex": "I thought it was great.",
            "exVi": "Tôi đã nghĩ nó rất tuyệt.",
            "more": "Đặt đầu lưỡi giữa hai răng cho âm /θ/; chữ gh câm."
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d16-phat-am",
        "title": "Luyện phát âm đuôi -ed và động từ quá khứ",
        "note": "Đọc to từng cụm rồi từng câu. Chú ý bật rõ âm cuối /t/, /d/, /ɪd/ và đọc đúng từ read (/red/), project (/ˈprɒdʒekt/ - dự án).",
        "items": [
          {
            "text": "worked played wanted",
            "ipa": "wɜːkt pleɪd wɒntɪd",
            "vi": "đã làm việc /t/ — đã chơi /d/ — đã muốn /ɪd/"
          },
          {
            "text": "watched cleaned needed",
            "ipa": "wɒtʃt kliːnd niːdɪd",
            "vi": "đã xem /t/ — đã dọn /d/ — đã cần /ɪd/"
          },
          {
            "text": "finished lived started",
            "ipa": "fɪnɪʃt lɪvd stɑːtɪd",
            "vi": "đã xong /t/ — đã sống /d/ — đã bắt đầu /ɪd/"
          },
          {
            "text": "helped called visited",
            "ipa": "helpt kɔːld vɪzɪtɪd",
            "vi": "đã giúp /t/ — đã gọi /d/ — đã thăm /ɪd/"
          },
          {
            "text": "went saw bought read",
            "ipa": "went sɔː bɔːt red",
            "vi": "đã đi — đã thấy — đã mua — đã đọc"
          },
          {
            "text": "said wrote slept thought",
            "ipa": "sed rəʊt slept θɔːt",
            "vi": "đã nói — đã viết — đã ngủ — đã nghĩ"
          },
          {
            "text": "I watched a film last night.",
            "ipa": "aɪ wɒtʃt ə fɪlm lɑːst naɪt",
            "vi": "Tối qua tôi đã xem một bộ phim."
          },
          {
            "text": "She studied English yesterday.",
            "ipa": "ʃiː stʌdid ɪŋɡlɪʃ jestədeɪ",
            "vi": "Hôm qua cô ấy đã học tiếng Anh."
          },
          {
            "text": "We started the project last week.",
            "ipa": "wiː stɑːtɪd ðə prɒdʒekt lɑːst wiːk",
            "vi": "Tuần trước chúng tôi đã bắt đầu dự án."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d16-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: Quá khứ đơn động từ thường",
    "goal": "Kể những việc mình đã làm hoặc không làm trong quá khứ và đặt câu hỏi với Did cho đồng nghiệp hoặc bạn bè.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài học",
        "items": [
          "Đặt câu khẳng định, phủ định (**didn't + V**) và câu hỏi (**Did + S + V?**) ở quá khứ đơn.",
          "Phân biệt rạch ròi giữa **was/were** và **did** để không bao giờ trộn hai loại.",
          "Học từ vựng công việc IT thực tế: **fix a bug**, **project**, **document**.",
          "Nghe hiểu bài kể về cuối tuần và thực hành ghép câu, dịch câu."
        ]
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "fix",
            "pos": "v",
            "ipa": "/fɪks/",
            "vi": "sửa, khắc phục (quá khứ: fixed /fɪkst/)",
            "ex": "I fixed a bug yesterday.",
            "exVi": "Hôm qua tôi đã sửa một lỗi phần mềm."
          },
          {
            "w": "bug",
            "pos": "n",
            "ipa": "/bʌɡ/",
            "vi": "lỗi phần mềm (cụm: fix a bug)",
            "ex": "He fixed a small bug.",
            "exVi": "Anh ấy đã sửa một lỗi phần mềm nhỏ."
          },
          {
            "w": "project",
            "pos": "n",
            "ipa": "/ˈprɒdʒekt/",
            "vi": "dự án",
            "ex": "We started a new project.",
            "exVi": "Chúng tôi đã bắt đầu một dự án mới."
          },
          {
            "w": "document",
            "pos": "n",
            "ipa": "/ˈdɒkjumənt/",
            "vi": "tài liệu",
            "ex": "I read the project document.",
            "exVi": "Tôi đã đọc tài liệu dự án."
          },
          {
            "w": "help",
            "pos": "v",
            "ipa": "/help/",
            "vi": "giúp đỡ (quá khứ: helped /helpt/)",
            "ex": "Linh helped my brother yesterday.",
            "exVi": "Hôm qua Linh đã giúp anh/em trai tôi."
          },
          {
            "w": "clean",
            "pos": "v",
            "ipa": "/kliːn/",
            "vi": "dọn dẹp, lau chùi (quá khứ: cleaned /kliːnd/)",
            "ex": "I cleaned my room.",
            "exVi": "Tôi đã dọn phòng của mình."
          },
          {
            "w": "visit",
            "pos": "v",
            "ipa": "/ˈvɪzɪt/",
            "vi": "thăm, ghé thăm (quá khứ: visited /ˈvɪzɪtɪd/)",
            "ex": "I visited my parents.",
            "exVi": "Tôi đã đi thăm bố mẹ."
          },
          {
            "w": "call",
            "pos": "v",
            "ipa": "/kɔːl/",
            "vi": "gọi điện (quá khứ: called /kɔːld/)",
            "ex": "She called her mother.",
            "exVi": "Cô ấy đã gọi điện cho mẹ."
          }
        ]
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "S + V-ed / V2 (+ mốc thời gian quá khứ)",
            "vi": "Khẳng định: ai đó đã làm gì. Mọi chủ ngữ (I / you / we / they / he / she / it) dùng CHUNG một dạng, KHÔNG thêm -s.",
            "examples": [
              {
                "en": "I worked at the office yesterday.",
                "vi": "Hôm qua tôi đã làm việc ở văn phòng."
              },
              {
                "en": "She took a bus to school.",
                "vi": "Cô ấy đã đi xe buýt tới trường."
              },
              {
                "en": "We started the project two days ago.",
                "vi": "Chúng tôi đã bắt đầu dự án cách đây hai ngày."
              }
            ]
          },
          {
            "formula": "S + didn't + V (nguyên thể)",
            "vi": "Phủ định: ai đó đã không làm gì. didn't = did not. Đã có didn't rồi thì động từ chính quay về dạng gốc.",
            "examples": [
              {
                "en": "I didn't go to work yesterday.",
                "vi": "Hôm qua tôi đã không đi làm."
              },
              {
                "en": "He didn't watch a film last night.",
                "vi": "Tối qua anh ấy đã không xem phim."
              },
              {
                "en": "They didn't have a meeting last week.",
                "vi": "Tuần trước họ đã không có cuộc họp."
              }
            ]
          },
          {
            "formula": "Did + S + V (nguyên thể)? — Yes, S + did. / No, S + didn't.",
            "vi": "Câu hỏi Có/Không: dùng Did cho mọi chủ ngữ, động từ chính giữ nguyên thể.",
            "examples": [
              {
                "en": "Did you study English yesterday? — Yes, I did.",
                "vi": "Hôm qua bạn có học tiếng Anh không? — Có, mình có học."
              },
              {
                "en": "Did she fix the bug? — No, she didn't.",
                "vi": "Cô ấy đã sửa lỗi phần mềm đó chưa? — Chưa, cô ấy chưa sửa."
              }
            ]
          },
          {
            "formula": "What / Where / When + did + S + V (nguyên thể)?",
            "vi": "Câu hỏi có từ hỏi để hỏi chi tiết ai đó đã làm gì, đi đâu, khi nào.",
            "examples": [
              {
                "en": "What did you do last weekend?",
                "vi": "Cuối tuần trước bạn đã làm gì?"
              },
              {
                "en": "Where did you go yesterday?",
                "vi": "Hôm qua bạn đã đi đâu?"
              },
              {
                "en": "When did you start the project?",
                "vi": "Bạn đã bắt đầu dự án khi nào?"
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "was / were + tính từ hoặc nơi chốn   ≠   V-ed / V2 / did + V (động từ thường)",
        "vi": "Khi nói về trạng thái (tired, busy, happy) hay vị trí (at home, at work), dùng was/were. Khi nói về hành động (go, work, eat, fix), dùng V-ed/V2 hoặc did — tuyệt đối không ghép chung."
      },
      {
        "t": "note",
        "title": "Lỗi ngữ pháp người Việt hay sai và nhầm lẫn",
        "items": [
          "Chia quá khứ sau **didn't** hoặc **Did**: ~~I didn't went~~ → Đúng: **I didn't go**. ~~Did you watched?~~ → Đúng: **Did you watch?**",
          "Trộn **was/were** với động từ thường: ~~I was go to work~~ → Đúng: **I went to work**. ~~Did you were busy?~~ → Đúng: **Were you busy?**",
          "Thêm -s ở quá khứ cho he/she/it: ~~He wents~~ hay ~~She workeds~~ → Sai! Quá khứ đơn chỉ có 1 dạng cho mọi ngôi: **He went**, **She worked**.",
          "Các mốc thời gian đi kèm quá khứ đơn: **yesterday** (hôm qua), **last night / last week / last weekend** (tối/tuần/cuối tuần trước), **… ago** (cách đây…)."
        ]
      },
      {
        "t": "dialogue",
        "title": "Hội thoại: Thực tập sinh báo cáo công việc hôm qua cho trưởng nhóm",
        "lines": [
          {
            "who": "Nam (Trưởng nhóm)",
            "role": "a",
            "text": "Good morning, Minh. How was your day yesterday?",
            "vi": "Chào buổi sáng Minh. Ngày hôm qua của em thế nào?"
          },
          {
            "who": "Minh (Thực tập sinh)",
            "role": "b",
            "text": "Good morning, Nam. It was great! I was busy.",
            "vi": "Chào buổi sáng anh Nam. Rất tuyệt ạ! Em khá bận."
          },
          {
            "who": "Nam (Trưởng nhóm)",
            "role": "a",
            "text": "What did you do yesterday?",
            "vi": "Hôm qua em đã làm những gì?"
          },
          {
            "who": "Minh (Thực tập sinh)",
            "role": "b",
            "text": "In the morning, I read the project document and met my colleagues.",
            "vi": "Buổi sáng, em đã đọc tài liệu dự án và gặp các đồng nghiệp của em."
          },
          {
            "who": "Nam (Trưởng nhóm)",
            "role": "a",
            "text": "Nice! Did you write any code?",
            "vi": "Hay lắm! Em có viết dòng code nào không?"
          },
          {
            "who": "Minh (Thực tập sinh)",
            "role": "b",
            "text": "Yes, I did. In the afternoon, I wrote some code and fixed a small bug.",
            "vi": "Có ạ. Buổi chiều, em đã viết một ít code và sửa một lỗi phần mềm nhỏ."
          },
          {
            "who": "Nam (Trưởng nhóm)",
            "role": "a",
            "text": "Great! Did you have any questions?",
            "vi": "Tuyệt lắm! Em có câu hỏi nào không?"
          },
          {
            "who": "Minh (Thực tập sinh)",
            "role": "b",
            "text": "No, I didn't. I worked with Linh yesterday.",
            "vi": "Không ạ. Hôm qua em đã làm việc cùng với Linh rồi ạ."
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d16-nghe",
        "title": "Bài nghe: Cuối tuần của Tuấn",
        "note": "Nghe cuộc trò chuyện giữa Lan và Tuấn ở trường FPT về cuối tuần vừa rồi, sau đó trả lời 5 câu hỏi bên dưới.",
        "lines": [
          {
            "who": "Lan",
            "voice": "uk-nu",
            "text": "Hi, Tuan! How was your weekend?",
            "vi": "Chào Tuấn! Cuối tuần của cậu thế nào?"
          },
          {
            "who": "Tuan",
            "voice": "uk-nam",
            "text": "Hi, Lan! It was great. I was free on Saturday and Sunday.",
            "vi": "Chào Lan! Tuyệt lắm. Mình rảnh cả thứ Bảy và Chủ nhật."
          },
          {
            "who": "Lan",
            "voice": "uk-nu",
            "text": "What did you do on Saturday?",
            "vi": "Thứ Bảy cậu đã làm gì?"
          },
          {
            "who": "Tuan",
            "voice": "uk-nam",
            "text": "In the morning, I got up at nine and cleaned my room.",
            "vi": "Buổi sáng, mình dậy lúc 9 giờ và dọn phòng."
          },
          {
            "who": "Lan",
            "voice": "uk-nu",
            "text": "Where did you go in the afternoon?",
            "vi": "Buổi chiều cậu đã đi đâu?"
          },
          {
            "who": "Tuan",
            "voice": "uk-nam",
            "text": "I visited my parents and we had dinner at home. My mother cooked chicken and rice.",
            "vi": "Mình đi thăm bố mẹ và cả nhà ăn tối ở nhà. Mẹ mình nấu gà và cơm."
          },
          {
            "who": "Lan",
            "voice": "uk-nu",
            "text": "Nice! What about Sunday? Did you study English?",
            "vi": "Hay quá! Thế còn Chủ nhật thì sao? Cậu có học tiếng Anh không?"
          },
          {
            "who": "Tuan",
            "voice": "uk-nam",
            "text": "No, I didn't. I played football with my friends and watched a film in the evening.",
            "vi": "Không, mình không học. Mình chơi bóng đá với bạn bè và xem một bộ phim vào buổi tối."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d16-nghe-hieu",
        "title": "Nghe hiểu: Cuối tuần của Tuấn",
        "items": [
          {
            "q": "Tuấn cảm thấy cuối tuần vừa rồi thế nào?",
            "options": [
              "Bận và mệt",
              "Rất tuyệt và rảnh rỗi",
              "Buồn và chán",
              "Bình thường, phải đi làm"
            ],
            "correct": 1,
            "why": "Tuấn nói: \"It was great. I was free on Saturday and Sunday.\" (Rất tuyệt. Mình rảnh cả thứ Bảy và Chủ nhật.)"
          },
          {
            "q": "Sáng thứ Bảy, Tuấn đã làm gì?",
            "options": [
              "Dậy lúc 7 giờ và đi học",
              "Dậy lúc 9 giờ và dọn phòng",
              "Đi chơi bóng đá với bạn",
              "Đọc tài liệu dự án"
            ],
            "correct": 1,
            "why": "Tuấn kể: \"In the morning, I got up at nine and cleaned my room.\""
          },
          {
            "q": "Chiều thứ Bảy, Tuấn đã đi đâu và ăn tối món gì?",
            "options": [
              "Đi thăm bố mẹ, ăn gà và cơm ở nhà",
              "Đi ăn mì ở căng tin với đồng nghiệp",
              "Đi mua laptop mới",
              "Ở nhà ngủ cả chiều"
            ],
            "correct": 0,
            "why": "Tuấn nói: \"I visited my parents and we had dinner at home. My mother cooked chicken and rice.\""
          },
          {
            "q": "Chủ nhật Tuấn có học tiếng Anh không?",
            "options": [
              "Có, cậu ấy học cả ngày",
              "Có, cậu ấy học vào buổi tối",
              "Không, cậu ấy chơi bóng đá và xem phim",
              "Không, cậu ấy có cuộc họp ở công ty"
            ],
            "correct": 2,
            "why": "Tuấn trả lời: \"No, I didn't. I played football with my friends and watched a film in the evening.\""
          },
          {
            "q": "Động từ nào trong bài nghe có đuôi -ed đọc là /ɪd/?",
            "options": [
              "cleaned",
              "visited",
              "played",
              "watched"
            ],
            "correct": 1,
            "why": "visit kết thúc bằng âm /t/ nên visited đọc là /ˈvɪzɪtɪd/ (đuôi /ɪd/). Còn cleaned /d/, played /d/, watched /t/."
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d16-ghep",
        "title": "Ghép câu quá khứ đơn",
        "items": [
          {
            "vi": "Hôm qua tôi đã đi làm.",
            "chips": [
              "I",
              "went",
              "to",
              "work",
              "yesterday.",
              "go",
              "was"
            ],
            "answer": [
              "I",
              "went",
              "to",
              "work",
              "yesterday."
            ]
          },
          {
            "vi": "Tối qua cô ấy đã không xem phim.",
            "chips": [
              "She",
              "didn't",
              "watch",
              "a",
              "film",
              "last",
              "night.",
              "watched"
            ],
            "answer": [
              "She",
              "didn't",
              "watch",
              "a",
              "film",
              "last",
              "night."
            ]
          },
          {
            "vi": "Hôm qua bạn có sửa lỗi phần mềm đó không?",
            "chips": [
              "Did",
              "you",
              "fix",
              "the",
              "bug",
              "yesterday?",
              "fixed",
              "Were"
            ],
            "answer": [
              "Did",
              "you",
              "fix",
              "the",
              "bug",
              "yesterday?"
            ]
          },
          {
            "vi": "Cuối tuần trước bạn đã làm gì?",
            "chips": [
              "What",
              "did",
              "you",
              "do",
              "last",
              "weekend?",
              "does",
              "went"
            ],
            "answer": [
              "What",
              "did",
              "you",
              "do",
              "last",
              "weekend?"
            ]
          },
          {
            "vi": "Tuần trước chúng tôi đã không có cuộc họp.",
            "chips": [
              "We",
              "didn't",
              "have",
              "a",
              "meeting",
              "last",
              "week.",
              "had"
            ],
            "answer": [
              "We",
              "didn't",
              "have",
              "a",
              "meeting",
              "last",
              "week."
            ]
          },
          {
            "vi": "Hôm qua anh ấy đã đi đâu?",
            "chips": [
              "Where",
              "did",
              "he",
              "go",
              "yesterday?",
              "went",
              "was"
            ],
            "answer": [
              "Where",
              "did",
              "he",
              "go",
              "yesterday?"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d16-dich",
        "title": "Dịch Việt → Anh: Quá khứ đơn",
        "kind": "translate",
        "grammar": "V-ed / V2, didn't + V, Did + S + V?",
        "items": [
          {
            "q": "Hôm qua tôi đã đọc một cuốn sách.",
            "answers": [
              "I read a book yesterday.",
              "Yesterday I read a book.",
              "Yesterday, I read a book."
            ],
            "hint": "read (quá khứ viết giống hiện tại, đọc /red/)"
          },
          {
            "q": "Tối qua tôi đã không ăn cơm.",
            "answers": [
              "I didn't eat rice last night.",
              "I did not eat rice last night.",
              "Last night I didn't eat rice.",
              "Last night, I didn't eat rice.",
              "Last night I did not eat rice.",
              "Last night, I did not eat rice.",
              "I didn't have rice last night.",
              "I did not have rice last night.",
              "Last night I didn't have rice.",
              "Last night, I didn't have rice.",
              "Last night I did not have rice.",
              "Last night, I did not have rice."
            ],
            "hint": "didn't + V nguyên thể"
          },
          {
            "q": "Cuối tuần trước bạn có chơi bóng đá không?",
            "answers": [
              "Did you play football last weekend?"
            ],
            "hint": "Did + S + V nguyên thể?"
          },
          {
            "q": "Hôm qua anh ấy đã sửa một lỗi phần mềm nhỏ.",
            "answers": [
              "He fixed a small bug yesterday.",
              "Yesterday he fixed a small bug.",
              "Yesterday, he fixed a small bug."
            ],
            "hint": "fix a small bug"
          },
          {
            "q": "Hôm qua bạn đã làm gì?",
            "answers": [
              "What did you do yesterday?"
            ],
            "hint": "What + did + S + do...?"
          }
        ]
      }
    ]
  },
  {
    "id": "a0d16-noi",
    "kind": "speaking",
    "title": "Nói: Kể lại một ngày đã qua",
    "goal": "Tự tin kể lại một ngày đã qua của bản thân trong 6 câu ngắn theo đúng thứ tự thời gian.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài nói",
        "items": [
          "Dùng 4 từ nối thời gian: **first**, **then**, **after that**, **finally**.",
          "Kể mạch lạc 6 câu về một ngày đã qua (ở trường FPT hoặc ở công ty thực tập).",
          "Trả lời tự nhiên 5 câu hỏi ngắn về ngày hôm qua và cuối tuần trước."
        ]
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "first",
            "pos": "adv",
            "ipa": "/fɜːst/",
            "vi": "đầu tiên",
            "ex": "First, I got up at seven.",
            "exVi": "Đầu tiên, tôi dậy lúc 7 giờ."
          },
          {
            "w": "then",
            "pos": "adv",
            "ipa": "/ðen/",
            "vi": "sau đó",
            "ex": "Then, I had breakfast.",
            "exVi": "Sau đó, tôi ăn sáng."
          },
          {
            "w": "after that",
            "pos": "phrase",
            "ipa": "/ˈɑːftə ðæt/",
            "vi": "tiếp theo đó",
            "ex": "After that, I went to work.",
            "exVi": "Tiếp theo đó, tôi đi làm."
          },
          {
            "w": "finally",
            "pos": "adv",
            "ipa": "/ˈfaɪnəli/",
            "vi": "cuối cùng",
            "ex": "Finally, I went home at six.",
            "exVi": "Cuối cùng, tôi về nhà lúc 6 giờ."
          }
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "Yesterday was a great day.",
            "vi": "Hôm qua là một ngày rất tuyệt."
          },
          {
            "en": "First, I got up at seven and had breakfast at home.",
            "vi": "Đầu tiên, tôi dậy lúc 7 giờ và ăn sáng ở nhà."
          },
          {
            "en": "Then, I took a bus to the office and read the project document.",
            "vi": "Sau đó, tôi đi xe buýt tới văn phòng và đọc tài liệu dự án."
          },
          {
            "en": "In the afternoon, I wrote some code and fixed a small bug.",
            "vi": "Buổi chiều, tôi viết một ít code và sửa một lỗi phần mềm nhỏ."
          },
          {
            "en": "After that, I went home at six and cooked dinner.",
            "vi": "Tiếp theo đó, tôi về nhà lúc 6 giờ và nấu bữa tối."
          },
          {
            "en": "Finally, I watched a film and went to sleep at eleven.",
            "vi": "Cuối cùng, tôi xem một bộ phim và đi ngủ lúc 11 giờ."
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói khi kể chuyện quá khứ",
        "items": [
          "Cứ bám khung 4 bước **First → Then → After that → Finally** là bạn sẽ không bao giờ bị đơ hay quên ý giữa chừng.",
          "Chỉ cần ghép các câu ngắn 5–8 từ (ví dụ: **I went to school. I studied IT.**). Nói rõ ràng, chậm rãi tốt hơn nhiều so với cố nói câu dài rồi ngập ngừng.",
          "Bật nhẹ âm cuối **/t/** hoặc **/d/** (worked, fixed, watched, played) để người nghe nhận ra ngay đó là chuyện **đã qua**.",
          "Nếu lỡ bật ra động từ hiện tại (ví dụ lỡ nói ~~I go~~), cứ mỉm cười tự sửa nhẹ **sorry, I went...** rồi nói tiếp — người bản xứ cũng sửa lại như vậy."
        ]
      },
      {
        "t": "speak",
        "id": "a0d16-luyen-noi",
        "part": "1",
        "questions": [
          "How was your day yesterday?",
          "What time did you get up yesterday?",
          "What did you do yesterday?",
          "Did you study English yesterday?",
          "What did you do last weekend?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d16-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 16",
    "goal": "Củng cố vững thì quá khứ đơn động từ thường, đuôi -ed và ôn lại was/were, hiện tại đơn cùng do/does.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Nội dung bài tập hôm nay",
        "items": [
          "Điền động từ quá khứ đơn và ôn phân biệt **was/were**, **hiện tại đơn**, **do/does**.",
          "Trắc nghiệm phát âm **-ed**, ngữ pháp **didn't / Did** và câu ôn tập.",
          "Ghép câu phủ định/nghi vấn, nghe chép 5 động từ quá khứ và dịch 6 câu Việt → Anh."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d16-bt-dien",
        "title": "Điền dạng đúng của động từ (8 câu)",
        "kind": "fill",
        "grammar": "Quá khứ đơn + ôn was/were, hiện tại đơn, do/does",
        "items": [
          {
            "q": "Yesterday, I ___ (go) to the office at eight.",
            "answers": [
              "went"
            ],
            "hint": "Quá khứ bất quy tắc của go"
          },
          {
            "q": "She ___ (study) English last night.",
            "answers": [
              "studied"
            ],
            "hint": "Phụ âm + y → đổi y thành i rồi thêm -ed"
          },
          {
            "q": "We ___ (not / watch) a film yesterday.",
            "answers": [
              "didn't watch",
              "did not watch"
            ],
            "hint": "Phủ định quá khứ đơn: didn't + V nguyên thể"
          },
          {
            "q": "He ___ (write) some code and fixed a bug.",
            "answers": [
              "wrote"
            ],
            "hint": "Quá khứ bất quy tắc của write"
          },
          {
            "q": "___ you meet your colleagues yesterday?",
            "answers": [
              "Did"
            ],
            "hint": "Câu hỏi quá khứ đơn với động từ thường"
          },
          {
            "q": "I ___ (be) very tired last night.",
            "answers": [
              "was"
            ],
            "hint": "Ôn quá khứ to be: tired là tính từ → dùng was/were"
          },
          {
            "q": "Every day, Nam ___ (go) to work at eight.",
            "answers": [
              "goes"
            ],
            "hint": "Ôn hiện tại đơn: every day + chủ ngữ Nam (he)"
          },
          {
            "q": "___ she live in Hanoi?",
            "answers": [
              "Does"
            ],
            "hint": "Ôn câu hỏi hiện tại đơn với chủ ngữ she"
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d16-bt-trac-nghiem",
        "title": "Trắc nghiệm phát âm & ngữ pháp (6 câu)",
        "items": [
          {
            "q": "Từ nào có đuôi -ed được đọc là /t/?",
            "options": [
              "played",
              "wanted",
              "worked",
              "needed"
            ],
            "correct": 2,
            "why": "work kết thúc bằng âm vô thanh /k/ nên worked đọc là /wɜːkt/ (đuôi /t/). Còn played /d/, wanted /ɪd/, needed /ɪd/."
          },
          {
            "q": "Chọn câu đúng về ngữ pháp:",
            "options": [
              "I didn't went to school yesterday.",
              "I didn't go to school yesterday.",
              "I wasn't go to school yesterday.",
              "I don't went to school yesterday."
            ],
            "correct": 1,
            "why": "Phủ định quá khứ đơn với động từ thường dùng didn't + V nguyên thể (go), không chia went và không dùng wasn't."
          },
          {
            "q": "Trong câu \"I read a book last night.\", từ \"read\" đọc như thế nào?",
            "options": [
              "/riːd/",
              "/red/",
              "/riːdɪd/",
              "/rəʊt/"
            ],
            "correct": 1,
            "why": "Quá khứ của read viết giống hiện tại nhưng đọc là /red/ (giống màu đỏ)."
          },
          {
            "q": "Chọn câu đúng để hỏi \"Hôm qua bạn có bận không?\":",
            "options": [
              "Did you busy yesterday?",
              "Did you were busy yesterday?",
              "Were you busy yesterday?",
              "Was you busy yesterday?"
            ],
            "correct": 2,
            "why": "Ôn was/were: busy là tính từ nên dùng to be quá khứ, không dùng Did. Với you phải dùng Were."
          },
          {
            "q": "Chọn câu đúng: \"Tôi luôn uống cà phê vào buổi sáng.\"",
            "options": [
              "I drink always coffee in the morning.",
              "I always drink coffee in the morning.",
              "I always drank coffee in the morning.",
              "I always drinks coffee in the morning."
            ],
            "correct": 1,
            "why": "Ôn hiện tại đơn: thói quen hằng ngày dùng drink (chủ ngữ I), và always đứng trước động từ thường."
          },
          {
            "q": "Câu trả lời ngắn đúng cho \"Does your brother work at an IT company?\" là:",
            "options": [
              "Yes, he is.",
              "Yes, he do.",
              "Yes, he does.",
              "Yes, he did."
            ],
            "correct": 2,
            "why": "Ôn do/does: câu hỏi hiện tại đơn dùng Does với chủ ngữ số ít (your brother = he) → trả lời Yes, he does."
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d16-bt-ghep",
        "title": "Ghép câu phủ định & câu hỏi (4 câu)",
        "items": [
          {
            "vi": "Hôm qua tôi đã không uống cà phê.",
            "chips": [
              "I",
              "didn't",
              "drink",
              "coffee",
              "yesterday.",
              "drank",
              "wasn't"
            ],
            "answer": [
              "I",
              "didn't",
              "drink",
              "coffee",
              "yesterday."
            ]
          },
          {
            "vi": "Tối qua cô ấy có đọc tài liệu không?",
            "chips": [
              "Did",
              "she",
              "read",
              "the",
              "document",
              "last",
              "night?",
              "Does"
            ],
            "answer": [
              "Did",
              "she",
              "read",
              "the",
              "document",
              "last",
              "night?"
            ]
          },
          {
            "vi": "Tuần trước họ đã không bắt đầu dự án.",
            "chips": [
              "They",
              "didn't",
              "start",
              "the",
              "project",
              "last",
              "week.",
              "started"
            ],
            "answer": [
              "They",
              "didn't",
              "start",
              "the",
              "project",
              "last",
              "week."
            ]
          },
          {
            "vi": "Cuối tuần trước bạn có ở nhà không?",
            "chips": [
              "Were",
              "you",
              "at",
              "home",
              "last",
              "weekend?",
              "Did",
              "Was"
            ],
            "answer": [
              "Were",
              "you",
              "at",
              "home",
              "last",
              "weekend?"
            ]
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d16-bt-nghe-chep",
        "title": "Nghe chép 5 động từ quá khứ",
        "items": [
          {
            "label": "Động từ 1 (đã mua — bất quy tắc)",
            "spell": "bought",
            "answer": "bought"
          },
          {
            "label": "Động từ 2 (đã viết — bất quy tắc)",
            "spell": "wrote",
            "answer": "wrote"
          },
          {
            "label": "Động từ 3 (đã nói — bất quy tắc)",
            "spell": "said",
            "answer": "said"
          },
          {
            "label": "Động từ 4 (đã học — đuôi -ed)",
            "spell": "studied",
            "answer": "studied"
          },
          {
            "label": "Động từ 5 (đã làm việc — đuôi -ed)",
            "spell": "worked",
            "answer": "worked"
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d16-bt-dich",
        "title": "Dịch Việt → Anh tổng hợp (6 câu)",
        "kind": "translate",
        "grammar": "Quá khứ đơn + ôn was/were, hiện tại đơn, do/does",
        "items": [
          {
            "q": "Hôm qua tôi đã gặp đồng nghiệp của tôi.",
            "answers": [
              "I met my colleague yesterday.",
              "Yesterday I met my colleague.",
              "Yesterday, I met my colleague.",
              "I met my colleagues yesterday.",
              "Yesterday I met my colleagues.",
              "Yesterday, I met my colleagues."
            ],
            "hint": "meet → met"
          },
          {
            "q": "Tối qua anh ấy đã không xem phim.",
            "answers": [
              "He didn't watch a film last night.",
              "He did not watch a film last night.",
              "Last night he didn't watch a film.",
              "Last night, he didn't watch a film.",
              "Last night he did not watch a film.",
              "Last night, he did not watch a film.",
              "He didn't watch a movie last night.",
              "He did not watch a movie last night.",
              "He didn't watch films last night."
            ],
            "hint": "didn't + watch (nguyên thể)"
          },
          {
            "q": "Hôm qua bạn đã mua gì?",
            "answers": [
              "What did you buy yesterday?"
            ],
            "hint": "What + did + S + V nguyên thể?"
          },
          {
            "q": "Hôm qua họ đã ở văn phòng.",
            "answers": [
              "They were at the office yesterday.",
              "They were in the office yesterday.",
              "Yesterday they were at the office.",
              "Yesterday, they were at the office.",
              "Yesterday they were in the office.",
              "Yesterday, they were in the office."
            ],
            "hint": "Ôn quá khứ to be với nơi chốn: were"
          },
          {
            "q": "Cô ấy luôn ăn sáng lúc 7 giờ.",
            "answers": [
              "She always has breakfast at seven.",
              "She always has breakfast at 7.",
              "She always has breakfast at seven o'clock.",
              "She always has breakfast at 7 o'clock.",
              "She always has breakfast at 7 a.m.",
              "She always has breakfast at seven a.m."
            ],
            "hint": "Ôn hiện tại đơn: she + has breakfast"
          },
          {
            "q": "Bạn có hiểu câu hỏi không?",
            "answers": [
              "Do you understand the question?"
            ],
            "hint": "Ôn câu hỏi hiện tại đơn: Do + you + V?"
          }
        ]
      }
    ]
  }
];
