/**
 * Tiếng Anh Nền tảng A0 — Ngày 9. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_9: Lesson[] = [
  {
    "id": "a0d9-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: đuôi -s/-es của động từ",
    "goal": "Phát âm chuẩn 3 cách đọc đuôi -s/-es của động từ (kèm 3 từ đặc biệt does, says, has) và nắm 16 từ/cụm từ kể thói quen hằng ngày.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài học",
        "items": [
          "Đọc đúng 3 đuôi động từ **-s/-es**: ==/s/==, ==/z/==, ==/ɪz/== (giống hệt quy tắc số nhiều đã học ở Ngày 6).",
          "Không đọc sai 3 động từ đặc biệt: **does** /dʌz/, **says** /sez/, **has** /hæz/.",
          "Viết đúng chính tả khi thêm **-s / -es / -ies** vào động từ.",
          "Thuộc 16 từ/cụm từ về lịch trình một ngày và mức độ thường xuyên."
        ]
      },
      {
        "t": "h",
        "text": "1. Ba cách đọc đuôi -s/-es của động từ"
      },
      {
        "t": "p",
        "text": "Khi kể về **1 người khác** (he, she, my mother...), động từ tiếng Anh thêm **-s** hoặc **-es** ở cuối. Tin vui: cách đọc giống hệt đuôi **-s** của danh từ số nhiều mà bạn đã học ở Ngày 6 — chỉ có 3 âm: ==/s/==, ==/z/== và ==/ɪz/==."
      },
      {
        "t": "table",
        "head": [
          "Cách đọc",
          "Khi âm cuối là",
          "Ví dụ (IPA Anh-Anh)"
        ],
        "rows": [
          [
            "**/s/**",
            "Âm vô thanh (cổ họng không rung): /p, t, k, f, θ/",
            "work → **works** /wɜːks/, get → **gets** /ɡets/, sleep → **sleeps** /sliːps/"
          ],
          [
            "**/z/**",
            "Âm hữu thanh (cổ họng rung) & nguyên âm",
            "play → **plays** /pleɪz/, go → **goes** /ɡəʊz/, come → **comes** /kʌmz/"
          ],
          [
            "**/ɪz/**",
            "Âm xì / gió: /s, z, ʃ, tʃ, dʒ/ (thêm 1 âm tiết)",
            "watch → **watches** /ˈwɒtʃɪz/, finish → **finishes** /ˈfɪnɪʃɪz/, use (dùng) → **uses** /ˈjuːzɪz/"
          ]
        ]
      },
      {
        "t": "note",
        "title": "Cảnh báo dễ nhầm: 3 động từ đọc ĐẶC BIỆT",
        "items": [
          "do (làm) → **does** đọc là ==/dʌz/== (vần ơ-z), KHÔNG đọc ~~đu-ét~~ hay ~~/duːz/~~.",
          "say (nói) → **says** đọc là ==/sez/== (ngắn gọn như 'xe-z'), KHÔNG đọc ~~/seɪz/~~.",
          "have (có) → **has** đọc là ==/hæz/==, KHÔNG đọc ~~hét~~ hay ~~he-vơ-s~~.",
          "Đừng nuốt đuôi **/s/ /z/ /ɪz/** cuối từ: nói rõ **works** /wɜːks/ khác hẳn **work** /wɜːk/."
        ]
      },
      {
        "t": "h",
        "text": "2. Quy tắc chính tả khi thêm -s/-es"
      },
      {
        "t": "table",
        "head": [
          "Trường hợp",
          "Quy tắc",
          "Ví dụ"
        ],
        "rows": [
          [
            "Hầu hết động từ",
            "Thêm **-s**",
            "work → **works**, get → **gets**, play → **plays**"
          ],
          [
            "Tận cùng **-o, -s, -sh, -ch, -x**",
            "Thêm **-es**",
            "go → **goes**, watch → **watches**, finish → **finishes**, do → **does**"
          ],
          [
            "Tận cùng **phụ âm + y**",
            "Đổi **y → ies**",
            "study → **studies** (lưu ý: play có nguyên âm a + y nên giữ nguyên: **plays**)"
          ],
          [
            "Bất quy tắc",
            "Đổi hẳn từ",
            "have → **has**"
          ]
        ]
      },
      {
        "t": "h",
        "text": "3. Từ vựng: Một ngày của tôi (16 từ)"
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "get up",
            "pos": "v. phr.",
            "ipa": "/ˌɡet ˈʌp/",
            "vi": "thức dậy (ra khỏi giường)",
            "ex": "I get up at six.",
            "exVi": "Tôi thức dậy lúc 6 giờ."
          },
          {
            "w": "have breakfast",
            "pos": "v. phr.",
            "ipa": "/hæv ˈbrekfəst/",
            "vi": "ăn sáng",
            "ex": "She has breakfast at seven.",
            "exVi": "Cô ấy ăn sáng lúc 7 giờ."
          },
          {
            "w": "go to work",
            "pos": "v. phr.",
            "ipa": "/ɡəʊ tə wɜːk/",
            "vi": "đi làm",
            "ex": "He goes to work at eight.",
            "exVi": "Anh ấy đi làm lúc 8 giờ.",
            "more": "Đi học: go to school /ɡəʊ tə skuːl/. Động từ work /wɜːk/ = làm việc."
          },
          {
            "w": "start",
            "pos": "v.",
            "ipa": "/stɑːt/",
            "vi": "bắt đầu",
            "ex": "My class starts at eight.",
            "exVi": "Lớp tôi bắt đầu lúc 8 giờ."
          },
          {
            "w": "finish",
            "pos": "v.",
            "ipa": "/ˈfɪnɪʃ/",
            "vi": "kết thúc, xong",
            "ex": "Work finishes at five thirty.",
            "exVi": "Công việc kết thúc lúc 5 giờ 30."
          },
          {
            "w": "have lunch",
            "pos": "v. phr.",
            "ipa": "/hæv lʌntʃ/",
            "vi": "ăn trưa",
            "ex": "We have lunch at twelve.",
            "exVi": "Chúng tôi ăn trưa lúc 12 giờ."
          },
          {
            "w": "go home",
            "pos": "v. phr.",
            "ipa": "/ɡəʊ həʊm/",
            "vi": "về nhà",
            "ex": "I go home at six p.m.",
            "exVi": "Tôi về nhà lúc 6 giờ chiều.",
            "more": "KHÔNG thêm 'to' trước home: ~~go to home~~ → go home."
          },
          {
            "w": "cook dinner",
            "pos": "v. phr.",
            "ipa": "/kʊk ˈdɪnə/",
            "vi": "nấu bữa tối",
            "ex": "My mother cooks dinner every day.",
            "exVi": "Mẹ tôi nấu bữa tối mỗi ngày.",
            "more": "Ăn tối: have dinner /hæv ˈdɪnə/."
          },
          {
            "w": "take a bus",
            "pos": "v. phr.",
            "ipa": "/teɪk ə bʌs/",
            "vi": "đi xe buýt",
            "ex": "He takes a bus to work.",
            "exVi": "Anh ấy đi xe buýt đi làm.",
            "more": "Nói tuyến xe buýt quen thuộc hằng ngày: take the bus."
          },
          {
            "w": "sleep",
            "pos": "v.",
            "ipa": "/sliːp/",
            "vi": "ngủ",
            "ex": "He sleeps in the afternoon.",
            "exVi": "Anh ấy ngủ vào buổi chiều.",
            "more": "Ngủ dậy muộn: sleep late (vd: I sleep late on Sunday.)."
          },
          {
            "w": "every day",
            "pos": "adv.",
            "ipa": "/ˈevri deɪ/",
            "vi": "mỗi ngày",
            "ex": "She studies English every day.",
            "exVi": "Cô ấy học tiếng Anh mỗi ngày.",
            "more": "Tương tự: every morning (mỗi sáng), every evening (mỗi tối). Xem TV: watch TV /wɒtʃ ˌtiːˈviː/."
          },
          {
            "w": "always",
            "pos": "adv.",
            "ipa": "/ˈɔːlweɪz/",
            "vi": "luôn luôn (100%)",
            "ex": "I always get up at six.",
            "exVi": "Tôi luôn thức dậy lúc 6 giờ."
          },
          {
            "w": "usually",
            "pos": "adv.",
            "ipa": "/ˈjuːʒuəli/",
            "vi": "thường xuyên (~80%)",
            "ex": "He usually has lunch at twelve.",
            "exVi": "Anh ấy thường ăn trưa lúc 12 giờ."
          },
          {
            "w": "sometimes",
            "pos": "adv.",
            "ipa": "/ˈsʌmtaɪmz/",
            "vi": "thỉnh thoảng (~40%)",
            "ex": "She sometimes cooks dinner.",
            "exVi": "Cô ấy thỉnh thoảng nấu bữa tối."
          },
          {
            "w": "never",
            "pos": "adv.",
            "ipa": "/ˈnevə/",
            "vi": "không bao giờ (0%)",
            "ex": "He is never late.",
            "exVi": "Anh ấy không bao giờ đến muộn."
          },
          {
            "w": "late",
            "pos": "adj.",
            "ipa": "/leɪt/",
            "vi": "muộn, trễ",
            "ex": "He is always late.",
            "exVi": "Anh ấy luôn đến muộn."
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d9-phat-am",
        "title": "Luyện phát âm đuôi -s/-es và câu thói quen",
        "note": "Bật rõ âm cuối /s/, /z/, /ɪz/ ở cuối động từ. Đặc biệt chú ý 3 từ does, says, has.",
        "items": [
          {
            "text": "works",
            "ipa": "wɜːks",
            "vi": "làm việc (đuôi /s/)"
          },
          {
            "text": "plays",
            "ipa": "pleɪz",
            "vi": "chơi (đuôi /z/)"
          },
          {
            "text": "watches",
            "ipa": "wɒtʃɪz",
            "vi": "xem (đuôi /ɪz/)"
          },
          {
            "text": "finishes",
            "ipa": "fɪnɪʃɪz",
            "vi": "kết thúc (đuôi /ɪz/)"
          },
          {
            "text": "does",
            "ipa": "dʌz",
            "vi": "làm (ngôi 3 — đọc /dʌz/)"
          },
          {
            "text": "says",
            "ipa": "sez",
            "vi": "nói (ngôi 3 — đọc /sez/)"
          },
          {
            "text": "has",
            "ipa": "hæz",
            "vi": "có (ngôi 3 — đọc /hæz/)"
          },
          {
            "text": "She gets up at six.",
            "ipa": "ʃiː ɡets ʌp æt sɪks",
            "vi": "Cô ấy thức dậy lúc 6 giờ."
          },
          {
            "text": "He usually takes the bus to work.",
            "ipa": "hiː juːʒuəli teɪks ðə bʌs tə wɜːk",
            "vi": "Anh ấy thường đi xe buýt đi làm."
          },
          {
            "text": "My father watches TV every evening.",
            "ipa": "maɪ fɑːðə wɒtʃɪz tiːviː evri iːvnɪŋ",
            "vi": "Bố tôi xem TV mỗi tối."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d9-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: một ngày của tôi và của người khác",
    "goal": "Nói được lịch sinh hoạt của bản thân và người khác (he / she + V-s/es), đặt đúng vị trí trạng từ tần suất (always, usually, sometimes, never).",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Trọng tâm bài này",
        "items": [
          "Chia động từ thì **hiện tại đơn** cho **ngôi thứ ba số ít** (**he / she / it / 1 người** + V-s/es).",
          "Phân biệt với **I / you / we / they** (giữ nguyên động từ, ôn Ngày 6).",
          "Đặt **trạng từ tần suất** (always, usually, sometimes, never) **TRƯỚC** động từ thường và **SAU** to be.",
          "Nghe hiểu và ghép câu kể giờ giấc một ngày ở công ty phần mềm và ở nhà."
        ]
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "I / You / We / They + V + (O) + at + giờ",
            "vi": "Thói quen của tôi / bạn / chúng tôi / họ — động từ GIỮ NGUYÊN (ôn Ngày 6)",
            "examples": [
              {
                "en": "I get up at six thirty.",
                "vi": "Tôi thức dậy lúc 6 giờ 30."
              },
              {
                "en": "We have lunch at twelve.",
                "vi": "Chúng tôi ăn trưa lúc 12 giờ."
              },
              {
                "en": "They go home at five thirty.",
                "vi": "Họ về nhà lúc 5 giờ 30."
              }
            ]
          },
          {
            "formula": "He / She / It / 1 người + V-s/es + (O)",
            "vi": "Thói quen của ngôi thứ ba số ít (anh ấy, cô ấy, nó, hoặc 1 người) — động từ THÊM -s/-es",
            "examples": [
              {
                "en": "He works at a software company.",
                "vi": "Anh ấy làm việc ở một công ty phần mềm."
              },
              {
                "en": "She watches TV every evening.",
                "vi": "Cô ấy xem TV mỗi tối."
              },
              {
                "en": "My mother cooks dinner every day.",
                "vi": "Mẹ tôi nấu bữa tối mỗi ngày."
              }
            ]
          },
          {
            "formula": "S + always / usually / sometimes / never + V(-s/es)",
            "vi": "Trạng từ tần suất (từ chỉ mức độ thường xuyên) đứng TRƯỚC động từ thường",
            "examples": [
              {
                "en": "I always get up at six.",
                "vi": "Tôi luôn thức dậy lúc 6 giờ."
              },
              {
                "en": "He usually takes the bus to work.",
                "vi": "Anh ấy thường đi xe buýt đi làm."
              },
              {
                "en": "She never cooks dinner.",
                "vi": "Cô ấy không bao giờ nấu bữa tối."
              }
            ]
          },
          {
            "formula": "S + am / is / are + always / usually / sometimes / never + adj",
            "vi": "Với động từ to be (am / is / are), trạng từ tần suất đứng SAU be",
            "examples": [
              {
                "en": "He is always late.",
                "vi": "Anh ấy luôn đến muộn."
              },
              {
                "en": "I am never late on Monday.",
                "vi": "Tôi không bao giờ đến muộn vào thứ Hai."
              },
              {
                "en": "My job is sometimes boring.",
                "vi": "Công việc của tôi thỉnh thoảng hơi chán."
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "He / She / It / 1 người → V-s/es | Tần suất: TRƯỚC V thường, SAU be",
        "vi": "Trong tiếng Anh, 'ngôi thứ ba số ít' là 1 người hoặc 1 vật mình đang nhắc tới (he, she, it, Nam, my mother, our class...). Chỉ nhóm này mới thêm -s/-es vào động từ thường (go → goes, study → studies, have → has). Nhóm I / you / we / they giữ nguyên động từ. Câu phủ định và câu hỏi cho he / she sẽ học ở Ngày 10."
      },
      {
        "t": "table",
        "head": [
          "Trạng từ tần suất",
          "Mức độ",
          "Nghĩa",
          "Ví dụ"
        ],
        "rows": [
          [
            "**always**",
            "100%",
            "luôn luôn",
            "I **always** get up at six."
          ],
          [
            "**usually**",
            "~80%",
            "thường xuyên",
            "He **usually** takes a bus."
          ],
          [
            "**sometimes**",
            "~40%",
            "thỉnh thoảng",
            "She **sometimes** cooks dinner."
          ],
          [
            "**never**",
            "0%",
            "không bao giờ",
            "He is **never** late."
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi người Việt hay sai",
        "items": [
          "Quên thêm **-s/-es** với he / she / 1 người: ~~She work at a company.~~ → **She works at a company.**",
          "Quên thêm **-es** sau -o / -ch / -sh: ~~He go to work at eight.~~ → **He goes to work at eight.**",
          "Đổi sai đuôi **-y**: ~~She studys IT.~~ → **She studies IT.** (phụ âm d + y → **ies**).",
          "Đặt sai vị trí trạng từ tần suất: ~~I get up always at six.~~ → **I always get up at six.** | ~~He always is late.~~ → **He is always late.**",
          "Thêm 'to' trước home: ~~I go to home at six.~~ → **I go home at six.**"
        ]
      },
      {
        "t": "dialogue",
        "title": "Hội thoại: Giờ giấc ở công ty phần mềm (Minh — thực tập sinh mới & chị Trang — đồng nghiệp)",
        "lines": [
          {
            "who": "Minh",
            "role": "a",
            "text": "Good morning, Trang! You are never late.",
            "vi": "Chào buổi sáng, Trang! Chị không bao giờ đến muộn."
          },
          {
            "who": "Trang",
            "role": "b",
            "text": "Good morning, Minh! I always get up at six and have breakfast at six thirty.",
            "vi": "Chào buổi sáng, Minh! Chị luôn thức dậy lúc 6 giờ và ăn sáng lúc 6 giờ 30."
          },
          {
            "who": "Minh",
            "role": "a",
            "text": "Nice! I usually get up at seven. I take a bus to work at seven thirty.",
            "vi": "Tuyệt quá! Em thường thức dậy lúc 7 giờ. Em đi xe buýt đi làm lúc 7 giờ 30."
          },
          {
            "who": "Trang",
            "role": "b",
            "text": "Work starts at eight thirty. We have a meeting at nine on Monday.",
            "vi": "Giờ làm bắt đầu lúc 8 giờ 30. Chúng ta có một cuộc họp lúc 9 giờ vào thứ Hai."
          },
          {
            "who": "Minh",
            "role": "a",
            "text": "Yes! I have lunch at twelve. Our colleague Nam always has lunch at twelve thirty.",
            "vi": "Vâng! Em ăn trưa lúc 12 giờ. Đồng nghiệp Nam của mình luôn ăn trưa lúc 12 giờ 30."
          },
          {
            "who": "Trang",
            "role": "b",
            "text": "He usually finishes work at five thirty and goes home at six.",
            "vi": "Anh ấy thường làm xong lúc 5 giờ 30 và về nhà lúc 6 giờ."
          },
          {
            "who": "Minh",
            "role": "a",
            "text": "I finish work at five thirty, too. I sometimes cook dinner in the evening.",
            "vi": "Em cũng làm xong lúc 5 giờ 30. Buổi tối em thỉnh thoảng nấu bữa tối."
          },
          {
            "who": "Trang",
            "role": "b",
            "text": "Nice! I never cook dinner. My husband always cooks dinner.",
            "vi": "Hay quá! Chị không bao giờ nấu bữa tối. Chồng chị luôn nấu bữa tối."
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d9-nghe",
        "title": "Bài nghe: Một ngày của mẹ và bố Lan",
        "note": "Nghe 2 lần: lần 1 bắt từ khóa ai làm gì lúc mấy giờ, lần 2 vừa nghe vừa nhìn chữ để nghe rõ đuôi -s/-es.",
        "lines": [
          {
            "who": "Lan",
            "voice": "uk-nu",
            "text": "Hello! My name is Lan. I live in Hanoi.",
            "vi": "Xin chào! Tên tôi là Lan. Tôi sống ở Hà Nội."
          },
          {
            "who": "Lan",
            "voice": "uk-nu",
            "text": "This is my mother. She is a teacher at a big university.",
            "vi": "Đây là mẹ tôi. Mẹ là giáo viên ở một trường đại học lớn."
          },
          {
            "who": "Lan",
            "voice": "uk-nu",
            "text": "Every day, she gets up at five thirty and has breakfast at six.",
            "vi": "Mỗi ngày, mẹ thức dậy lúc 5 giờ 30 và ăn sáng lúc 6 giờ."
          },
          {
            "who": "Lan",
            "voice": "uk-nu",
            "text": "She usually takes a bus to work at seven.",
            "vi": "Mẹ thường đi xe buýt đi làm lúc 7 giờ."
          },
          {
            "who": "Lan",
            "voice": "uk-nu",
            "text": "Her class starts at eight and finishes at four thirty.",
            "vi": "Lớp của mẹ bắt đầu lúc 8 giờ và kết thúc lúc 4 giờ 30."
          },
          {
            "who": "Lan",
            "voice": "uk-nu",
            "text": "My father is a software engineer. He always goes to work at eight thirty.",
            "vi": "Bố tôi là kỹ sư phần mềm. Bố luôn đi làm lúc 8 giờ 30."
          },
          {
            "who": "Lan",
            "voice": "uk-nu",
            "text": "My mother goes home at five and cooks dinner in the evening.",
            "vi": "Mẹ tôi về nhà lúc 5 giờ chiều và nấu bữa tối vào buổi tối."
          },
          {
            "who": "Lan",
            "voice": "uk-nu",
            "text": "My father never cooks dinner, and he usually watches TV at eight p.m.",
            "vi": "Bố tôi không bao giờ nấu bữa tối, và bố thường xem TV lúc 8 giờ tối."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d9-nghe-hieu",
        "title": "Nghe hiểu: Ai làm gì lúc mấy giờ?",
        "items": [
          {
            "q": "Mẹ của Lan thức dậy lúc mấy giờ?",
            "options": [
              "5:00",
              "5:30",
              "6:00",
              "7:00"
            ],
            "correct": 1,
            "why": "Lan nói: 'Every day, she gets up at five thirty' (Mỗi ngày, mẹ thức dậy lúc 5 giờ 30)."
          },
          {
            "q": "Lúc 7 giờ, mẹ của Lan làm gì?",
            "options": [
              "Đi xe buýt đi làm",
              "Ăn sáng ở nhà",
              "Bắt đầu lớp học",
              "Về nhà nấu ăn"
            ],
            "correct": 0,
            "why": "Lan nói: 'She usually takes a bus to work at seven' (Mẹ thường đi xe buýt đi làm lúc 7 giờ)."
          },
          {
            "q": "Lớp học của mẹ Lan kết thúc lúc mấy giờ?",
            "options": [
              "8:00",
              "4:00",
              "4:30",
              "5:00"
            ],
            "correct": 2,
            "why": "Lan nói: 'Her class starts at eight and finishes at four thirty' (Lớp bắt đầu lúc 8 giờ và kết thúc lúc 4 giờ 30)."
          },
          {
            "q": "Ai luôn đi làm lúc 8 giờ 30?",
            "options": [
              "Lan",
              "Mẹ của Lan",
              "Bố của Lan",
              "Cả bố và mẹ"
            ],
            "correct": 2,
            "why": "Lan kể về bố: 'My father is a software engineer. He always goes to work at eight thirty.'"
          },
          {
            "q": "Câu nào ĐÚNG về buổi tối của bố mẹ Lan?",
            "options": [
              "Bố luôn nấu bữa tối lúc 5 giờ.",
              "Mẹ không bao giờ nấu bữa tối.",
              "Bố thường xem TV lúc 8 giờ tối.",
              "Mẹ đi làm lúc 8 giờ tối."
            ],
            "correct": 2,
            "why": "Lan nói: 'My father never cooks dinner, and he usually watches TV at eight p.m.' (Bố không bao giờ nấu tối và thường xem TV lúc 8 giờ tối)."
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d9-ghep",
        "title": "Ghép câu: Thói quen hằng ngày",
        "items": [
          {
            "vi": "Cô ấy thức dậy lúc 6 giờ.",
            "chips": [
              "She",
              "gets up",
              "get up",
              "at",
              "six.",
              "in"
            ],
            "answer": [
              "She",
              "gets up",
              "at",
              "six."
            ]
          },
          {
            "vi": "Anh ấy luôn đi làm lúc 8 giờ.",
            "chips": [
              "He",
              "always",
              "goes",
              "go",
              "to work",
              "at",
              "eight."
            ],
            "answer": [
              "He",
              "always",
              "goes",
              "to work",
              "at",
              "eight."
            ]
          },
          {
            "vi": "Mẹ tôi thường nấu bữa tối vào buổi tối.",
            "chips": [
              "My mother",
              "usually",
              "cooks",
              "cook",
              "dinner",
              "in the evening."
            ],
            "answer": [
              "My mother",
              "usually",
              "cooks",
              "dinner",
              "in the evening."
            ]
          },
          {
            "vi": "Anh ấy không bao giờ đến muộn.",
            "chips": [
              "He",
              "is",
              "never",
              "late.",
              "always",
              "are"
            ],
            "answer": [
              "He",
              "is",
              "never",
              "late."
            ]
          },
          {
            "vi": "Lớp của tôi kết thúc lúc 5 giờ.",
            "chips": [
              "My class",
              "finishes",
              "finish",
              "at",
              "five.",
              "on"
            ],
            "answer": [
              "My class",
              "finishes",
              "at",
              "five."
            ]
          },
          {
            "vi": "Tôi thỉnh thoảng đi xe buýt đi học.",
            "chips": [
              "I",
              "sometimes",
              "take",
              "takes",
              "a bus",
              "to school."
            ],
            "answer": [
              "I",
              "sometimes",
              "take",
              "a bus",
              "to school."
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d9-dich",
        "title": "Dịch Việt → Anh (5 câu)",
        "kind": "translate",
        "grammar": "He / She / 1 người + V-s/es; trạng từ tần suất đứng trước V thường, sau be.",
        "items": [
          {
            "q": "Tôi luôn thức dậy lúc 6 giờ.",
            "answers": [
              "I always get up at six.",
              "I always get up at 6.",
              "I always get up at six o'clock.",
              "I always get up at 6 o'clock."
            ],
            "hint": "always đứng trước get up"
          },
          {
            "q": "Cô ấy ăn sáng lúc 7 giờ.",
            "answers": [
              "She has breakfast at seven.",
              "She has breakfast at 7.",
              "She has breakfast at seven o'clock.",
              "She has breakfast at 7 o'clock."
            ],
            "hint": "have → has"
          },
          {
            "q": "Anh ấy đi làm lúc 8 giờ 30.",
            "answers": [
              "He goes to work at eight thirty.",
              "He goes to work at 8:30."
            ],
            "hint": "go → goes"
          },
          {
            "q": "Bố tôi thường xem TV vào buổi tối.",
            "answers": [
              "My father usually watches TV in the evening."
            ],
            "hint": "watch → watches; vào buổi tối = in the evening"
          },
          {
            "q": "Anh ấy luôn đến muộn.",
            "answers": [
              "He is always late.",
              "He's always late."
            ],
            "hint": "always đứng sau is"
          }
        ]
      }
    ]
  },
  {
    "id": "a0d9-noi",
    "kind": "speaking",
    "title": "Nói: kể một ngày của tôi trong 45 giây",
    "goal": "Tự tin kể liền mạch 6 câu về một ngày của mình (từ sáng đến tối) trong khoảng 45 giây.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Khung nói 'My day' 45 giây",
        "items": [
          "Đi theo đúng thứ tự thời gian: **thức dậy → ăn sáng → đi học/đi làm → ăn trưa → về nhà → buổi tối**.",
          "Chèn thêm **always / usually / sometimes** để câu nói nghe tự nhiên như người bản xứ.",
          "Khi gặp câu hỏi **What do you do every day?**, bạn ghép cả 6 câu thành 1 đoạn ngắn 45 giây."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "Every day, I get up at six thirty.",
            "vi": "Mỗi ngày, tôi thức dậy lúc 6 giờ 30."
          },
          {
            "en": "I always have breakfast at seven.",
            "vi": "Tôi luôn ăn sáng lúc 7 giờ."
          },
          {
            "en": "I usually take a bus to school at seven thirty.",
            "vi": "Tôi thường đi xe buýt đi học lúc 7 giờ 30."
          },
          {
            "en": "My class starts at eight, and I have lunch at twelve.",
            "vi": "Lớp tôi bắt đầu lúc 8 giờ, và tôi ăn trưa lúc 12 giờ."
          },
          {
            "en": "My class finishes at four thirty, and I go home at five.",
            "vi": "Lớp tôi kết thúc lúc 4 giờ 30, và tôi về nhà lúc 5 giờ."
          },
          {
            "en": "In the evening, I sometimes cook dinner, and I usually study English at eight.",
            "vi": "Buổi tối, tôi thỉnh thoảng nấu bữa tối, và tôi thường học tiếng Anh lúc 8 giờ."
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói trôi chảy 45 giây",
        "items": [
          "Đừng cố nghĩ cả đoạn dài trong đầu — cứ nhớ 6 mốc giờ của chính bạn (ở trường FPT hay chỗ thực tập) và nói từng câu ngắn.",
          "Thay đổi giờ thật của bạn vào mẫu: ví dụ nếu bạn thức dậy lúc 7 giờ, cứ nói **I get up at seven.**",
          "Khi nói về lớp học (**My class starts... / finishes...**) hoặc bố mẹ, chú ý bật rõ đuôi **-s/-es**.",
          "Nói chậm, rõ từng cụm giờ (at six thirty, at twelve) tốt hơn nhiều so với nói nhanh mà bị vấp!"
        ]
      },
      {
        "t": "speak",
        "id": "a0d9-luyen-noi",
        "part": "1",
        "questions": [
          "Do you get up at six every day?",
          "Do you always have breakfast in the morning?",
          "Do you go to work at eight?",
          "Do you usually cook dinner in the evening?",
          "Are you sometimes late?",
          "What do you do every day?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d9-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 9",
    "goal": "Làm thành thạo 25 câu tổng hợp: chia động từ ngôi 3 (-s/-es/-ies), trạng từ tần suất và ôn giờ, at/on/in, like + V-ing, have/has.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Cấu trúc bài tập (25 câu)",
        "items": [
          "8 câu điền từ: trọng tâm chia **V-s/es** ngôi 3 + ôn **have/has** và **at/on/in**.",
          "6 câu trắc nghiệm: kiểm tra phát âm **-s/-es**, vị trí trạng từ tần suất và ôn Ngày 5, 6, 8.",
          "5 mục nghe chép chính tả: động từ có **-s/-es/-ies** và giờ (ôn Ngày 8).",
          "6 câu dịch Việt → Anh: kết hợp kiến thức Ngày 9 và ôn tập."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d9-bt-dien",
        "title": "Điền từ vào chỗ trống (8 câu)",
        "kind": "fill",
        "grammar": "Chia động từ trong ngoặc đúng ngôi (I giữ nguyên; he / she / 1 người thêm -s/-es/-ies) hoặc điền giới từ đúng.",
        "items": [
          {
            "q": "She ___ (get) up at six thirty every day.",
            "answers": [
              "gets"
            ],
            "hint": "She là ngôi thứ ba số ít"
          },
          {
            "q": "He always ___ (go) to work at eight.",
            "answers": [
              "goes"
            ],
            "hint": "Tận cùng -o thêm -es"
          },
          {
            "q": "My sister ___ (study) IT at FPT University.",
            "answers": [
              "studies"
            ],
            "hint": "Phụ âm d + y đổi thành ies"
          },
          {
            "q": "My father usually ___ (watch) TV in the evening.",
            "answers": [
              "watches"
            ],
            "hint": "Tận cùng -ch thêm -es"
          },
          {
            "q": "Our class ___ (finish) at four thirty.",
            "answers": [
              "finishes"
            ],
            "hint": "Our class = 1 lớp (it), tận cùng -sh thêm -es"
          },
          {
            "q": "Nam ___ (have) breakfast at seven every morning.",
            "answers": [
              "has"
            ],
            "hint": "Ôn Ngày 5 & 9: dạng ngôi 3 của have"
          },
          {
            "q": "I ___ (take) a bus to school every day.",
            "answers": [
              "take"
            ],
            "hint": "Ôn Ngày 6: với I, động từ giữ nguyên"
          },
          {
            "q": "We have a meeting ___ Monday.",
            "answers": [
              "on"
            ],
            "hint": "Ôn Ngày 8: trước thứ trong tuần dùng giới từ nào?"
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d9-bt-trac-nghiem",
        "title": "Trắc nghiệm nhanh (6 câu)",
        "items": [
          {
            "q": "Động từ nào có đuôi -s/-es đọc là /ɪz/?",
            "options": [
              "works",
              "plays",
              "watches",
              "goes"
            ],
            "correct": 2,
            "why": "watches /ˈwɒtʃɪz/ có âm cuối /tʃ/ nên đuôi -es đọc là /ɪz/. works đọc /s/; plays và goes đọc /z/."
          },
          {
            "q": "Cách đọc đúng của từ 'does' (Anh-Anh) là gì?",
            "options": [
              "/duːz/",
              "/dʌz/",
              "/duːɪz/",
              "/dəʊz/"
            ],
            "correct": 1,
            "why": "does là dạng đặc biệt của do, đọc là /dʌz/ (không đọc 'đu-ét' hay /duːz/)."
          },
          {
            "q": "Câu nào ĐÚNG trật tự từ?",
            "options": [
              "He always is late.",
              "He is late always.",
              "He is always late.",
              "Always he is late."
            ],
            "correct": 2,
            "why": "Trạng từ tần suất (always) đứng SAU động từ to be (is): He is always late."
          },
          {
            "q": "Ôn Ngày 8: Chọn giới từ đúng cho câu 'I study English ___ the evening.'",
            "options": [
              "at",
              "on",
              "in",
              "from"
            ],
            "correct": 2,
            "why": "Trước buổi trong ngày dùng in: in the morning / in the afternoon / in the evening."
          },
          {
            "q": "Ôn Ngày 6: Chọn câu ĐÚNG khi nói về sở thích:",
            "options": [
              "I like coding very much.",
              "I like code very much.",
              "I likes coding very much.",
              "I am like coding."
            ],
            "correct": 0,
            "why": "Sau like dùng danh từ hoặc V-ing (I like coding), và chủ ngữ I giữ nguyên like."
          },
          {
            "q": "Ôn Ngày 5: Chọn câu ĐÚNG:",
            "options": [
              "My family have four peoples.",
              "She have two brothers.",
              "He has one sister.",
              "I has a good friend."
            ],
            "correct": 2,
            "why": "He / She dùng has (He has one sister). people không thêm -s, và I dùng have."
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d9-bt-nghe-chep",
        "title": "Nghe chép chính tả: Động từ có -s & Giờ (5 mục)",
        "items": [
          {
            "label": "Động từ ngôi 3 (1)",
            "spell": "works",
            "answer": "works"
          },
          {
            "label": "Động từ ngôi 3 (2)",
            "spell": "watches",
            "answer": "watches"
          },
          {
            "label": "Động từ ngôi 3 (3)",
            "spell": "studies",
            "answer": "studies"
          },
          {
            "label": "Giờ (ôn Ngày 8)",
            "spell": "seven thirty",
            "answer": "7:30",
            "alt": [
              "seven thirty",
              "07:30"
            ]
          },
          {
            "label": "Giờ (ôn Ngày 8)",
            "spell": "eight fifteen",
            "answer": "8:15",
            "alt": [
              "eight fifteen",
              "08:15"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d9-bt-dich",
        "title": "Dịch Việt → Anh (6 câu)",
        "kind": "translate",
        "grammar": "Kết hợp Ngày 9 (he/she + V-s/es, tần suất) và ôn tập Ngày 5, 6, 8.",
        "items": [
          {
            "q": "Cô ấy thường đi xe buýt đi làm.",
            "answers": [
              "She usually takes a bus to work.",
              "She usually takes the bus to work."
            ],
            "hint": "usually đứng trước takes"
          },
          {
            "q": "Anh ấy về nhà lúc 6 giờ chiều.",
            "answers": [
              "He goes home at six p.m.",
              "He goes home at 6 p.m.",
              "He goes home at six in the afternoon.",
              "He goes home at 6 in the afternoon.",
              "He goes home at six in the evening.",
              "He goes home at 6 in the evening."
            ],
            "hint": "go home không có 'to'; 6 giờ chiều = six p.m."
          },
          {
            "q": "Mẹ tôi không bao giờ đến muộn.",
            "answers": [
              "My mother is never late.",
              "My mother's never late."
            ],
            "hint": "never đứng sau is"
          },
          {
            "q": "Bây giờ là 9 giờ 45.",
            "answers": [
              "It is nine forty-five.",
              "It's nine forty-five.",
              "It is 9:45.",
              "It's 9:45.",
              "It is nine forty five.",
              "It's nine forty five."
            ],
            "hint": "Ôn Ngày 8: It's + giờ + phút"
          },
          {
            "q": "Tôi rất thích đọc sách.",
            "answers": [
              "I like reading books very much.",
              "I like reading very much.",
              "I like to read books very much.",
              "I like to read very much.",
              "I love reading books.",
              "I love reading.",
              "I love to read books.",
              "I love to read.",
              "I love reading books very much."
            ],
            "hint": "Ôn Ngày 6: like + V-ing + very much (hoặc love + V-ing)"
          },
          {
            "q": "Gia đình tôi có bốn người.",
            "answers": [
              "There are four people in my family.",
              "There are 4 people in my family.",
              "We are a family of four.",
              "We are a family of 4.",
              "We're a family of four.",
              "We're a family of 4."
            ],
            "hint": "Ôn Ngày 5: There are ... people in my family."
          }
        ]
      }
    ]
  }
];
