/**
 * Tiếng Anh Nền tảng A0 — Ngày 12. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_12: Lesson[] = [
  {
    "id": "a0d12-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: /v/, /w/ và /f/",
    "goal": "Học xong, bạn phân biệt rõ 3 âm /f/, /v/, /w/ và dùng được 16 từ chỉ hướng và khu vực trong toà nhà công ty.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Hôm nay bạn sẽ học",
        "items": [
          "Phân biệt 3 âm dễ nhầm: **/f/** (thổi hơi, không rung), **/v/** (rung cổ họng) và **/w/** (chu tròn môi).",
          "Sửa lỗi người Việt hay đọc **/w/** thành ~~v~~ hoặc ~~qu~~ và hay nuốt âm **/v/** cuối từ.",
          "Học **16 từ vựng** chỉ đường và khu vực trong toà nhà (thang máy, lễ tân, nhà ăn, tầng…).",
          "Luyện đọc 9 dòng từ và câu ngắn với máy chấm phát âm."
        ]
      },
      {
        "t": "h",
        "text": "Phát âm trọng tâm: bộ ba /f/ – /v/ – /w/"
      },
      {
        "t": "p",
        "text": "Hôm nay bạn làm quen hai khái niệm ngắn gọn: ==âm vô thanh== là âm khi đọc bạn đặt tay lên cổ họng sẽ thấy **không rung** (chỉ có luồng hơi); ==âm hữu thanh== là âm khiến cổ họng **rung rõ**."
      },
      {
        "t": "p",
        "text": "Với **/f/** (âm vô thanh), bạn đặt nhẹ răng trên lên môi dưới rồi thổi hơi ra: **five** /faɪv/ (số 5), **office** /ˈɒfɪs/ (văn phòng), **floor** /flɔː/ (tầng). Với **/v/** (âm hữu thanh), khẩu hình giống hệt **/f/** nhưng bạn bật tiếng cho cổ họng rung lên: **very** /ˈveri/ (rất), **five** /faɪv/ (có /v/ ở cuối), **seven** /ˈsevn/ (số 7), **eleven** /ɪˈlevn/ (số 11)."
      },
      {
        "t": "p",
        "text": "Với **/w/**, tuyệt đối **KHÔNG chạm răng vào môi**: chu tròn hai môi ra trước như sắp thổi sáo rồi mở nhanh ra: **west** /west/ (hướng tây), **window** /ˈwɪndəʊ/ (cửa sổ), **work** /wɜːk/ (làm việc), **where** /weə/ (ở đâu)."
      },
      {
        "t": "table",
        "head": [
          "Âm",
          "Khẩu hình",
          "Cổ họng",
          "Ví dụ"
        ],
        "rows": [
          [
            "/f/",
            "Răng trên chạm môi dưới, thổi hơi",
            "Không rung",
            "five, office, floor"
          ],
          [
            "/v/",
            "Răng trên chạm môi dưới, bật tiếng",
            "Rung rõ",
            "very, seven, eleven"
          ],
          [
            "/w/",
            "Chu tròn hai môi, mở nhanh (không chạm răng)",
            "Rung nhẹ",
            "west, window, work, where"
          ]
        ]
      },
      {
        "t": "table",
        "head": [
          "Cặp âm",
          "Từ 1",
          "Từ 2"
        ],
        "rows": [
          [
            "/f/ – /v/",
            "fan /fæn/ (cái quạt)",
            "van /væn/ (xe tải nhỏ)"
          ],
          [
            "/f/ – /v/",
            "fine /faɪn/ (ổn, tốt)",
            "vine /vaɪn/ (cây dây leo)"
          ],
          [
            "/v/ – /w/",
            "vest /vest/ (áo ghi-lê)",
            "west /west/ (hướng tây)"
          ],
          [
            "/v/ – /w/",
            "vet /vet/ (bác sĩ thú y)",
            "wet /wet/ (ướt)"
          ]
        ]
      },
      {
        "t": "note",
        "title": "3 lỗi người Việt hay sai với /v/ và /w/",
        "items": [
          "Đọc **/w/** thành ~~v~~ hoặc ~~qu~~: đọc **work** thành ~~vork~~ hay **window** thành ~~vin-đâu~~. Sửa: chu tròn môi trước khi mở miệng, không để răng chạm môi.",
          "Đọc **/v/** thành ~~d~~ hoặc ~~b~~ (do thói quen giọng vùng miền): đọc **very** thành ~~dery~~ hay ~~bery~~. Sửa: cắn nhẹ môi dưới bằng răng trên và rung cổ họng.",
          "Nuốt âm **/v/** ở cuối từ: đọc **five** /faɪv/ thành ~~fai~~ (mất âm cuối). Sửa: khép răng trên chạm môi dưới ở cuối từ rồi rung nhẹ một nhịp."
        ]
      },
      {
        "t": "note",
        "title": "Mẹo kiểm tra khẩu hình trong 3 giây",
        "items": [
          "Đặt hai ngón tay lên cổ họng: đọc **fan** (cổ im) rồi đọc **van** (cổ rung rõ) để cảm nhận sự khác nhau giữa **/f/** và **/v/**.",
          "Đặt một ngón tay dựng dọc sát trước miệng khi đọc **west**, **work**, **where**: môi phải chu ra chạm vào ngón tay thì mới đúng **/w/**."
        ]
      },
      {
        "t": "h",
        "text": "16 từ vựng: Chỉ đường & khu vực trong toà nhà"
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "left",
            "pos": "n / adj / adv",
            "ipa": "/left/",
            "vi": "bên trái, về bên trái (sang trái)",
            "ex": "The lift is on your left.",
            "exVi": "Thang máy ở bên trái bạn."
          },
          {
            "w": "right",
            "pos": "n / adj / adv",
            "ipa": "/raɪt/",
            "vi": "bên phải, về bên phải (sang phải)",
            "ex": "Turn right at the door.",
            "exVi": "Rẽ phải ở cửa."
          },
          {
            "w": "straight",
            "pos": "adv",
            "ipa": "/streɪt/",
            "vi": "thẳng (theo đường thẳng)",
            "ex": "Go straight.",
            "exVi": "Đi thẳng.",
            "more": "Hai chữ gh bị câm (không đọc); giữ rõ âm /t/ ở cuối."
          },
          {
            "w": "turn",
            "pos": "v",
            "ipa": "/tɜːn/",
            "vi": "rẽ, quẹo",
            "ex": "Turn left, please.",
            "exVi": "Vui lòng rẽ trái."
          },
          {
            "w": "go",
            "pos": "v",
            "ipa": "/ɡəʊ/",
            "vi": "đi",
            "ex": "Go straight and turn left.",
            "exVi": "Đi thẳng rồi rẽ trái.",
            "more": "Anh-Anh đọc /ɡəʊ/ (tròn môi ở cuối), không đọc là ~~gô~~."
          },
          {
            "w": "floor",
            "pos": "n",
            "ipa": "/flɔː/",
            "vi": "tầng (nhà), sàn nhà",
            "ex": "My office is on the first floor.",
            "exVi": "Văn phòng tôi ở lầu một (tầng 1 trên trệt).",
            "more": "Ở Anh (cũng như miền Nam VN và thang máy toà nhà G, 1, 2…), ground floor = tầng trệt, first floor = lầu 1 / tầng 1 trên trệt (tương ứng tầng 2 theo cách đếm miền Bắc)."
          },
          {
            "w": "upstairs",
            "pos": "adv",
            "ipa": "/ˌʌpˈsteəz/",
            "vi": "lên lầu, ở tầng trên",
            "ex": "Go upstairs, please.",
            "exVi": "Mời bạn đi lên tầng trên.",
            "more": "Nhấn âm hai (-stairs); kết thúc bằng âm /z/."
          },
          {
            "w": "downstairs",
            "pos": "adv",
            "ipa": "/ˌdaʊnˈsteəz/",
            "vi": "xuống lầu, ở tầng dưới",
            "ex": "The canteen is downstairs.",
            "exVi": "Nhà ăn ở tầng dưới."
          },
          {
            "w": "lift",
            "pos": "n",
            "ipa": "/lɪft/",
            "vi": "thang máy (Anh-Anh)",
            "ex": "The lift is on your right.",
            "exVi": "Thang máy ở bên phải bạn.",
            "more": "Anh-Mỹ gọi là elevator /ˈelɪveɪtə/. Bạn nên nhận ra cả hai từ khi đi thực tập."
          },
          {
            "w": "stairs",
            "pos": "n",
            "ipa": "/steəz/",
            "vi": "cầu thang bộ",
            "ex": "Where are the stairs?",
            "exVi": "Cầu thang bộ ở đâu ạ?",
            "more": "Luôn ở dạng số nhiều (có -s) nên đi với are."
          },
          {
            "w": "toilet",
            "pos": "n",
            "ipa": "/ˈtɔɪlət/",
            "vi": "nhà vệ sinh",
            "ex": "Where is the toilet?",
            "exVi": "Nhà vệ sinh ở đâu ạ?",
            "more": "Ở Mỹ hoặc môi trường lịch sự hay dùng restroom /ˈrestruːm/."
          },
          {
            "w": "reception",
            "pos": "n",
            "ipa": "/rɪˈsepʃn/",
            "vi": "quầy lễ tân",
            "ex": "Reception is on the ground floor.",
            "exVi": "Quầy lễ tân ở tầng trệt.",
            "more": "Nhấn âm hai (-sep-); đuôi -tion đọc là /ʃn/."
          },
          {
            "w": "building",
            "pos": "n",
            "ipa": "/ˈbɪldɪŋ/",
            "vi": "toà nhà",
            "ex": "This is a big building.",
            "exVi": "Đây là một toà nhà lớn.",
            "more": "Chữ u bị câm; đọc là /ˈbɪldɪŋ/, không đọc là ~~biu-đing~~."
          },
          {
            "w": "canteen",
            "pos": "n",
            "ipa": "/kænˈtiːn/",
            "vi": "nhà ăn, căng-tin",
            "ex": "The canteen is very big.",
            "exVi": "Nhà ăn rất lớn.",
            "more": "Nhấn âm hai (-teen /tiːn/, kéo dài âm /iː/)."
          },
          {
            "w": "near",
            "pos": "adj / prep",
            "ipa": "/nɪə/",
            "vi": "gần",
            "ex": "It's very near.",
            "exVi": "Nó rất gần."
          },
          {
            "w": "far",
            "pos": "adj / adv",
            "ipa": "/fɑː/",
            "vi": "xa",
            "ex": "Is the office far?",
            "exVi": "Văn phòng có xa không?",
            "more": "Giữ âm /f/ không rung ở đầu, mở miệng kéo dài âm /ɑː/."
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d12-phat-am",
        "title": "Luyện phát âm /f/, /v/, /w/ & câu chỉ đường",
        "note": "Đọc to, chậm và tách rõ từng âm /f/ (thổi hơi), /v/ (rung cổ) và /w/ (chu tròn môi).",
        "items": [
          {
            "text": "fan, van",
            "ipa": "fæn væn",
            "vi": "cái quạt (/f/ không rung) – xe tải nhỏ (/v/ rung)"
          },
          {
            "text": "fine, vine",
            "ipa": "faɪn vaɪn",
            "vi": "ổn (/f/) – dây leo (/v/)"
          },
          {
            "text": "vest, west",
            "ipa": "vest west",
            "vi": "áo ghi-lê (/v/ chạm răng) – hướng tây (/w/ chu môi)"
          },
          {
            "text": "vet, wet",
            "ipa": "vet wet",
            "vi": "bác sĩ thú y (/v/) – ướt (/w/)"
          },
          {
            "text": "five, seven, eleven",
            "ipa": "faɪv sevn ɪlevn",
            "vi": "số 5, 7, 11 (giữ rõ âm /v/)"
          },
          {
            "text": "Go straight and turn left.",
            "ipa": "ɡəʊ streɪt ænd tɜːn left",
            "vi": "Đi thẳng rồi rẽ trái."
          },
          {
            "text": "The meeting room is on the fifth floor.",
            "ipa": "ðə miːtɪŋ ruːm ɪz ɒn ðə fɪfθ flɔː",
            "vi": "Phòng họp ở lầu năm (tầng 5 trên trệt)."
          },
          {
            "text": "It's very near.",
            "ipa": "ɪts veri nɪə",
            "vi": "Nó rất gần."
          },
          {
            "text": "Where is the canteen?",
            "ipa": "weə ɪz ðə kæntiːn",
            "vi": "Nhà ăn ở đâu?"
          }
        ]
      }
    ]
  },
  {
    "id": "a0d12-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: Ở đâu & chỉ đường",
    "goal": "Học xong, bạn hỏi đường lịch sự với Excuse me, nói vị trí bằng 8 giới từ nơi chốn và chỉ đường ngắn trong toà nhà.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Trọng tâm bài này",
        "items": [
          "Dùng **8 giới từ nơi chốn** (in, on, under, next to, between … and …, behind, in front of, opposite) để tả vị trí.",
          "Hỏi đường lịch sự với **Excuse me** /ɪkˈskjuːz miː/ và nói đúng số tầng với **on the … floor**.",
          "Dùng **câu mệnh lệnh** (động từ nguyên thể đứng đầu câu) để chỉ đường: **Go straight**, **Turn left / right**.",
          "Nghe hiểu 2 tình huống thực tế ở công ty phần mềm, ghép câu và dịch Việt → Anh."
        ]
      },
      {
        "t": "h",
        "text": "8 giới từ nơi chốn (Prepositions of place)"
      },
      {
        "t": "p",
        "text": "==Giới từ nơi chốn== là những từ ngắn đặt trước danh từ để cho biết đồ vật, người hoặc căn phòng nằm ở vị trí nào so với vật khác."
      },
      {
        "t": "table",
        "head": [
          "Giới từ",
          "Phiên âm & Nghĩa",
          "Sơ đồ",
          "Ví dụ ngắn"
        ],
        "rows": [
          [
            "in",
            "/ɪn/ — ở trong",
            "[ ● ]",
            "The laptop is in the bag."
          ],
          [
            "on",
            "/ɒn/ — ở trên / ở tầng",
            "● trên ▬",
            "The mouse is on the desk."
          ],
          [
            "under",
            "/ˈʌndə/ — ở dưới",
            "▬ trên ●",
            "My bag is under the chair."
          ],
          [
            "next to",
            "/nekst tuː/ — ở ngay cạnh",
            "[A][B]",
            "The canteen is next to the lift."
          ],
          [
            "between … and …",
            "/bɪˈtwiːn … ænd …/ — ở giữa",
            "[A] ● [B]",
            "The office is between the lift and the stairs."
          ],
          [
            "behind",
            "/bɪˈhaɪnd/ — ở phía sau",
            "● sau [A]",
            "The printer is behind the door."
          ],
          [
            "in front of",
            "/ɪn frʌnt əv/ — ở phía trước",
            "● trước [A]",
            "The chair is in front of the desk."
          ],
          [
            "opposite",
            "/ˈɒpəzɪt/ — ở đối diện",
            "[A] ↔ [B]",
            "The meeting room is opposite the lift."
          ]
        ]
      },
      {
        "t": "h",
        "text": "Cách gọi số tầng: Anh-Anh khác miền Bắc Việt Nam"
      },
      {
        "t": "p",
        "text": "Tiếng Anh dùng **số thứ tự** (first = thứ nhất, second = thứ hai, third = thứ ba, fourth = thứ tư, fifth = thứ năm) để gọi số tầng. Ở Anh (cũng như miền Nam Việt Nam và thang máy đánh số G, 1, 2…), tầng sát mặt đất gọi là **ground floor** (tầng trệt), rồi đến **first floor** (lầu 1 / tầng 1 trên trệt). Ở Mỹ và miền Bắc Việt Nam thì tầng trệt gọi là tầng 1 (**first floor**). Trong bài này ta dùng quy ước Anh-Anh (G = tầng trệt, lầu 1 = first floor, lầu 2 = second floor…). Dù theo cách gọi nào, bạn ==luôn dùng giới từ on== trước số tầng."
      },
      {
        "t": "table",
        "head": [
          "Tầng (kiểu G, 1, 2…)",
          "Anh-Anh (UK)",
          "Phiên âm & số thứ tự"
        ],
        "rows": [
          [
            "Tầng trệt (tầng 1 miền Bắc)",
            "the ground floor",
            "/ðə ɡraʊnd flɔː/ (ground = mặt đất)"
          ],
          [
            "Lầu 1 / Tầng 1 trên trệt (tầng 2 miền Bắc)",
            "the first floor",
            "/ðə fɜːst flɔː/ (first = thứ nhất)"
          ],
          [
            "Lầu 2 / Tầng 2 trên trệt (tầng 3 miền Bắc)",
            "the second floor",
            "/ðə ˈsekənd flɔː/ (second = thứ hai)"
          ],
          [
            "Lầu 3 / Tầng 3 trên trệt (tầng 4 miền Bắc)",
            "the third floor",
            "/ðə θɜːd flɔː/ (third = thứ ba)"
          ],
          [
            "Lầu 4 / Tầng 4 trên trệt (tầng 5 miền Bắc)",
            "the fourth floor",
            "/ðə fɔːθ flɔː/ (fourth = thứ tư)"
          ],
          [
            "Lầu 5 / Tầng 5 trên trệt (tầng 6 miền Bắc)",
            "the fifth floor",
            "/ðə fɪfθ flɔː/ (fifth = thứ năm)"
          ]
        ]
      },
      {
        "t": "h",
        "text": "4 mẫu câu hỏi & chỉ đường"
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "Excuse me, where is / are + N?",
            "vi": "Xin lỗi (làm phiền), … ở đâu ạ? Dùng **Excuse me** /ɪkˈskjuːz miː/ khi mở lời hỏi người lạ hoặc đồng nghiệp.",
            "examples": [
              {
                "en": "Excuse me, where is the toilet?",
                "vi": "Xin lỗi, nhà vệ sinh ở đâu ạ?"
              },
              {
                "en": "Excuse me, where is the canteen?",
                "vi": "Xin lỗi, nhà ăn ở đâu ạ?"
              },
              {
                "en": "Excuse me, where are the stairs?",
                "vi": "Xin lỗi, cầu thang bộ ở đâu ạ?"
              }
            ]
          },
          {
            "formula": "It's / They're + giới từ nơi chốn + N.",
            "vi": "Nó / Chúng ở … — Dùng để chỉ vị trí căn phòng hoặc đồ vật.",
            "examples": [
              {
                "en": "It's next to the lift.",
                "vi": "Nó ở ngay cạnh thang máy."
              },
              {
                "en": "It's opposite the meeting room.",
                "vi": "Nó ở đối diện phòng họp."
              },
              {
                "en": "It's between the office and the canteen.",
                "vi": "Nó ở giữa văn phòng và nhà ăn."
              }
            ]
          },
          {
            "formula": "It's on the + số thứ tự + floor.",
            "vi": "Nó ở tầng … — Luôn dùng **on** trước **the … floor**.",
            "examples": [
              {
                "en": "Reception is on the ground floor.",
                "vi": "Quầy lễ tân ở tầng trệt."
              },
              {
                "en": "The meeting room is on the second floor.",
                "vi": "Phòng họp ở lầu hai (tầng hai trên trệt)."
              },
              {
                "en": "My office is on the fifth floor.",
                "vi": "Văn phòng tôi ở lầu năm (tầng năm trên trệt)."
              }
            ]
          },
          {
            "formula": "V (nguyên thể) + hướng. (Câu mệnh lệnh)",
            "vi": "==Câu mệnh lệnh== là câu dùng để chỉ dẫn hoặc đề nghị: đặt **động từ nguyên thể** đứng ngay đầu câu, không cần chủ ngữ **you**.",
            "examples": [
              {
                "en": "Go straight and turn left.",
                "vi": "Đi thẳng rồi rẽ trái."
              },
              {
                "en": "Turn right. It's on your left.",
                "vi": "Rẽ phải. Nó ở bên trái bạn."
              },
              {
                "en": "Go upstairs. The office is on your right.",
                "vi": "Đi lên lầu. Văn phòng ở bên phải bạn."
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "Chỉ đường: V (nguyên thể) + hướng | Số tầng: on the + thứ tự + floor | Mở lời: Excuse me",
        "vi": "Dùng **Excuse me** để gọi và hỏi đường lịch sự (còn **Sorry** dùng khi bạn làm sai hoặc không nghe rõ). Câu chỉ đường bỏ chủ ngữ: **Go straight**, **Turn left**, **Go upstairs**."
      },
      {
        "t": "note",
        "title": "Lỗi người Việt hay nhầm khi nói vị trí & chỉ đường",
        "items": [
          "Nói ~~It's in the second floor.~~ → sai giới từ! Tầng nhà luôn dùng **on**: **It's ==on== the second floor.**",
          "Nói ~~It's next the lift.~~ → thiếu **to**! Cụm đúng luôn là **next to**: **It's ==next to== the lift.**",
          "Nói ~~Turn to left.~~ → không thêm **to** trước **left/right**: **Turn left.** Chỉ đường cũng thường bỏ **you** cho gọn: nói **Go straight.** thay vì **You go straight.**"
        ]
      },
      {
        "t": "dialogue",
        "title": "Hội thoại: Khách đến công ty phần mềm hỏi lễ tân đường tới phòng họp",
        "lines": [
          {
            "who": "Nam",
            "role": "a",
            "text": "Good morning! Excuse me, where is Meeting Room Two?",
            "vi": "Chào buổi sáng! Xin lỗi, Phòng họp số 2 ở đâu ạ?"
          },
          {
            "who": "Lễ tân (Lan)",
            "role": "b",
            "text": "Good morning! It's on the third floor.",
            "vi": "Chào buổi sáng! Phòng họp ở lầu ba (tầng ba trên trệt) ạ."
          },
          {
            "who": "Nam",
            "role": "a",
            "text": "Thank you. Where is the lift?",
            "vi": "Cảm ơn chị. Thang máy ở đâu ạ?"
          },
          {
            "who": "Lễ tân (Lan)",
            "role": "b",
            "text": "Go straight and turn right. The lift is next to the stairs.",
            "vi": "Bạn đi thẳng rồi rẽ phải. Thang máy ở ngay cạnh cầu thang bộ."
          },
          {
            "who": "Nam",
            "role": "a",
            "text": "Thank you. Go straight and turn right. And on the third floor?",
            "vi": "Vâng, cảm ơn chị. Đi thẳng rồi rẽ phải. Còn lên lầu ba thì sao ạ?"
          },
          {
            "who": "Lễ tân (Lan)",
            "role": "b",
            "text": "Turn left. Meeting Room Two is next to the IT office.",
            "vi": "Bạn rẽ trái. Phòng họp số 2 ở ngay cạnh văn phòng IT."
          },
          {
            "who": "Nam",
            "role": "a",
            "text": "Is it far from the lift?",
            "vi": "Nó có xa thang máy không ạ?"
          },
          {
            "who": "Lễ tân (Lan)",
            "role": "b",
            "text": "No, it isn't. It's very near, on your left.",
            "vi": "Không đâu ạ. Nó rất gần, ở ngay bên trái bạn."
          },
          {
            "who": "Nam",
            "role": "a",
            "text": "Thank you very much!",
            "vi": "Cảm ơn chị rất nhiều!"
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d12-nghe",
        "title": "Bài nghe: Đồng nghiệp chỉ đường 3 chặng trong toà nhà",
        "note": "Nghe Minh (thực tập sinh ngày đầu) hỏi đồng nghiệp Emma đường tới nhà ăn. Chú ý từng chặng đi và vị trí đích đến.",
        "lines": [
          {
            "who": "Minh",
            "voice": "uk-nam",
            "text": "Excuse me, Emma. Where is the canteen?",
            "vi": "Xin lỗi Emma. Nhà ăn ở đâu vậy?"
          },
          {
            "who": "Emma",
            "voice": "uk-nu",
            "text": "It's downstairs, on the ground floor.",
            "vi": "Nó ở tầng dưới, ngay tầng trệt đó."
          },
          {
            "who": "Minh",
            "voice": "uk-nam",
            "text": "Is it near the lift?",
            "vi": "Nó có gần thang máy không?"
          },
          {
            "who": "Emma",
            "voice": "uk-nu",
            "text": "Yes, it is. From our office, go straight and turn left.",
            "vi": "Có chứ. Từ văn phòng mình, bạn đi thẳng rồi rẽ trái."
          },
          {
            "who": "Emma",
            "voice": "uk-nu",
            "text": "The stairs are next to the meeting room. Go downstairs.",
            "vi": "Cầu thang bộ ở ngay cạnh phòng họp. Bạn đi xuống tầng dưới."
          },
          {
            "who": "Emma",
            "voice": "uk-nu",
            "text": "On the ground floor, turn right.",
            "vi": "Ở tầng trệt, bạn rẽ phải."
          },
          {
            "who": "Emma",
            "voice": "uk-nu",
            "text": "The canteen is opposite the lift, between the toilet and the big door.",
            "vi": "Nhà ăn ở đối diện thang máy, giữa nhà vệ sinh và cánh cửa lớn."
          },
          {
            "who": "Minh",
            "voice": "uk-nam",
            "text": "Go straight, turn left, go downstairs, and turn right. Thank you, Emma!",
            "vi": "Đi thẳng, rẽ trái, xuống lầu rồi rẽ phải. Cảm ơn Emma nhé!"
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d12-nghe-hieu",
        "title": "Nghe hiểu: Kiểm tra đường đi & đích đến",
        "items": [
          {
            "q": "Minh đang hỏi đường đến đâu?",
            "options": [
              "Phòng họp (the meeting room)",
              "Nhà ăn (the canteen)",
              "Văn phòng IT (the office)",
              "Quầy lễ tân (reception)"
            ],
            "correct": 1,
            "why": "Minh hỏi ngay câu đầu: 'Excuse me, Emma. Where is the canteen?' → đích đến là nhà ăn."
          },
          {
            "q": "Nhà ăn nằm ở tầng nào?",
            "options": [
              "Tầng trệt (the ground floor)",
              "Lầu hai (the second floor)",
              "Lầu ba (the third floor)",
              "Tầng trên (upstairs)"
            ],
            "correct": 0,
            "why": "Emma trả lời: 'It's downstairs, on the ground floor.' (ở tầng dưới, tầng trệt)."
          },
          {
            "q": "Chặng 1 — Từ văn phòng, Minh đi hướng nào?",
            "options": [
              "Đi thẳng rồi rẽ phải",
              "Đi thẳng rồi rẽ trái",
              "Đi lên tầng trên ngay",
              "Xuống tầng trệt rồi rẽ phải"
            ],
            "correct": 1,
            "why": "Emma chỉ chặng đầu: 'From our office, go straight and turn left.'"
          },
          {
            "q": "Cầu thang bộ (the stairs) nằm ở đâu?",
            "options": [
              "Đối diện thang máy",
              "Phía sau quầy lễ tân",
              "Ngay cạnh phòng họp",
              "Giữa nhà vệ sinh và cửa lớn"
            ],
            "correct": 2,
            "why": "Emma nói rõ: 'The stairs are next to the meeting room.' (next to = ngay cạnh)."
          },
          {
            "q": "Khi xuống tới tầng trệt, vị trí chính xác của nhà ăn là gì?",
            "options": [
              "Ngay cạnh phòng họp",
              "Ở phía trước quầy lễ tân",
              "Đối diện cầu thang bộ",
              "Đối diện thang máy, giữa nhà vệ sinh và cửa lớn"
            ],
            "correct": 3,
            "why": "Emma chốt vị trí đích đến: 'The canteen is opposite the lift, between the toilet and the big door.'"
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d12-ghep",
        "title": "Ghép mảnh thành câu đúng (6 câu)",
        "items": [
          {
            "vi": "Xin lỗi, nhà vệ sinh ở đâu ạ?",
            "chips": [
              "Excuse me,",
              "where",
              "is",
              "the toilet?",
              "are",
              "what"
            ],
            "answer": [
              "Excuse me,",
              "where",
              "is",
              "the toilet?"
            ]
          },
          {
            "vi": "Nhà ăn ở ngay cạnh thang máy.",
            "chips": [
              "The canteen",
              "is",
              "next to",
              "the lift.",
              "next",
              "under"
            ],
            "answer": [
              "The canteen",
              "is",
              "next to",
              "the lift."
            ]
          },
          {
            "vi": "Phòng họp ở lầu hai (tầng hai trên trệt).",
            "chips": [
              "The meeting room",
              "is",
              "on",
              "the second floor.",
              "in",
              "at"
            ],
            "answer": [
              "The meeting room",
              "is",
              "on",
              "the second floor."
            ]
          },
          {
            "vi": "Đi thẳng rồi rẽ trái.",
            "chips": [
              "Go",
              "straight",
              "and",
              "turn",
              "left.",
              "You",
              "to"
            ],
            "answer": [
              "Go",
              "straight",
              "and",
              "turn",
              "left."
            ]
          },
          {
            "vi": "Chiếc cặp ở dưới cái ghế.",
            "chips": [
              "The bag",
              "is",
              "under",
              "the chair.",
              "in front of",
              "are"
            ],
            "answer": [
              "The bag",
              "is",
              "under",
              "the chair."
            ]
          },
          {
            "vi": "Văn phòng ở giữa cầu thang bộ và thang máy.",
            "chips": [
              "The office",
              "is",
              "between",
              "the stairs",
              "and",
              "the lift.",
              "opposite"
            ],
            "answer": [
              "The office",
              "is",
              "between",
              "the stairs",
              "and",
              "the lift."
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d12-dich",
        "title": "Dịch Việt → Anh (5 câu)",
        "kind": "translate",
        "grammar": "Hỏi đường với Excuse me, giới từ nơi chốn & câu mệnh lệnh",
        "items": [
          {
            "q": "Xin lỗi, quầy lễ tân ở đâu ạ?",
            "answers": [
              "Excuse me, where is reception?",
              "Excuse me, where's reception?",
              "Excuse me, where is the reception?",
              "Excuse me, where's the reception?"
            ],
            "hint": "Mở đầu bằng Excuse me, sau đó dùng where is …?"
          },
          {
            "q": "Nó ở lầu ba (tầng ba trên trệt).",
            "answers": [
              "It's on the third floor.",
              "It is on the third floor."
            ],
            "hint": "Số tầng luôn đi với giới từ on; thứ ba = third."
          },
          {
            "q": "Đi thẳng và rẽ phải.",
            "answers": [
              "Go straight and turn right."
            ],
            "hint": "Câu mệnh lệnh đặt động từ nguyên thể đứng đầu."
          },
          {
            "q": "Phòng họp ở đối diện nhà ăn.",
            "answers": [
              "The meeting room is opposite the canteen.",
              "The meeting room's opposite the canteen."
            ],
            "hint": "đối diện = opposite."
          },
          {
            "q": "Cầu thang bộ ở ngay cạnh thang máy.",
            "answers": [
              "The stairs are next to the lift.",
              "The stairs are next to the elevator."
            ],
            "hint": "stairs là số nhiều nên dùng are; ngay cạnh = next to."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d12-noi",
    "kind": "speaking",
    "title": "Nói: Chỉ đường trong toà nhà công ty",
    "goal": "Học xong, bạn tự tin nói một đoạn chỉ đường 4–5 câu từ cửa chính tới phòng họp hoặc nhà ăn.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu phần Nói",
        "items": [
          "Tập chỉ đường **4–5 câu ngắn** từ cửa chính (front door) đến phòng họp hoặc nhà ăn.",
          "Dùng trôi chảy các cụm ngắn: **Go straight**, **Turn left / right**, **Go upstairs / downstairs**, **It's on your left / right**.",
          "Phát âm rõ 3 âm trọng tâm hôm nay: **/f/** (floor, fifth), **/v/** (very), **/w/** (where)."
        ]
      },
      {
        "t": "h",
        "text": "Bài nói mẫu: Chỉ đường từ cửa chính tới phòng họp & nhà ăn"
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "From the front door, go straight and turn right.",
            "vi": "Từ cửa chính, bạn đi thẳng rồi rẽ phải."
          },
          {
            "en": "Reception is on your left, and the lift is opposite reception.",
            "vi": "Quầy lễ tân ở bên trái bạn, còn thang máy ở đối diện lễ tân."
          },
          {
            "en": "Go upstairs. The meeting room is on the third floor.",
            "vi": "Bạn đi lên lầu. Phòng họp ở lầu ba (tầng ba trên trệt)."
          },
          {
            "en": "On the third floor, turn left. It's next to the IT office.",
            "vi": "Ở lầu ba, rẽ trái. Nó ở ngay cạnh văn phòng IT."
          },
          {
            "en": "The canteen is downstairs, on the ground floor, behind reception.",
            "vi": "Nhà ăn ở tầng dưới, ngay tầng trệt, phía sau quầy lễ tân."
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói khi có người hỏi đường",
        "items": [
          "Chỉ đường **càng ngắn càng dễ hiểu**: người bản xứ thích nghe từng câu 3–4 từ (**Go straight. Turn left. It's on your right.**) hơn là một câu dài rối rắm.",
          "Kết hợp **tay chỉ hướng** (trái, phải, đi thẳng, lên lầu) — cử chỉ giúp bạn đỡ khớp và người nghe nắm được ngay.",
          "Nếu quên một từ giữa chừng, cứ giữ nhịp và nói câu đơn giản nhất bạn nhớ, ví dụ **It's on the second floor, next to the lift.** — thế là đã giúp được đồng nghiệp rồi!",
          "Kiểm tra nhanh 3 âm hôm nay khi nói: **floor** thổi hơi /f/, **very** rung cổ /v/, **where** chu tròn môi /w/."
        ]
      },
      {
        "t": "speak",
        "id": "a0d12-luyen-noi",
        "part": "1",
        "questions": [
          "Excuse me, where is the toilet?",
          "Where is the canteen in your building?",
          "Where is your laptop — on your desk or in your bag?",
          "Is the meeting room upstairs or on the ground floor?",
          "Excuse me, where is the meeting room? Is it far from the front door?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d12-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 12",
    "goal": "Hoàn thành 25 câu luyện tập để nắm chắc giới từ nơi chốn, câu chỉ đường và ôn lại kiến thức các ngày trước.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Cấu trúc bài tập (25 câu)",
        "items": [
          "**Điền từ (8 câu)**: luyện giới từ nơi chốn, chỉ đường và ôn **there are**, **does**, **at + giờ**.",
          "**Trắc nghiệm (6 câu)**: phân biệt âm **/f/ – /v/ – /w/**, vị trí và ôn **these**, **he/she + V-s**, **there is**.",
          "**Nghe chép (5 mục)**: chép chính xác cụm chỉ đường, số tầng và câu ôn tập văn phòng.",
          "**Dịch Việt → Anh (6 câu)**: áp dụng toàn bộ mẫu câu Ngày 12 và ôn kiến thức các ngày trước."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d12-bt-dien",
        "title": "Điền từ vào chỗ trống (8 câu)",
        "kind": "fill",
        "grammar": "Giới từ nơi chốn + ôn there is/are, do/does, giới từ giờ",
        "items": [
          {
            "q": "The meeting room is ___ the second floor.",
            "answers": [
              "on"
            ],
            "hint": "Với số tầng (floor), luôn dùng một giới từ duy nhất."
          },
          {
            "q": "The canteen is next ___ the lift.",
            "answers": [
              "to"
            ],
            "hint": "Cụm 'ngay cạnh' luôn gồm 2 từ."
          },
          {
            "q": "My desk is ___ the window and the door.",
            "answers": [
              "between"
            ],
            "hint": "Ở giữa hai vật: ___ A and B."
          },
          {
            "q": "There is a chair in ___ of the desk.",
            "answers": [
              "front"
            ],
            "hint": "Ở phía trước = in ___ of."
          },
          {
            "q": "___ straight and turn left.",
            "answers": [
              "Go",
              "go"
            ],
            "hint": "Động từ chỉ hướng 'đi thẳng'."
          },
          {
            "q": "(Ôn tập) There ___ two printers in the office.",
            "answers": [
              "are"
            ],
            "hint": "two printers là số nhiều → dùng is hay are?"
          },
          {
            "q": "(Ôn tập) ___ she work in this building?",
            "answers": [
              "Does",
              "does"
            ],
            "hint": "Câu hỏi Hiện tại đơn với chủ ngữ she."
          },
          {
            "q": "(Ôn tập) I study English ___ seven o'clock.",
            "answers": [
              "at"
            ],
            "hint": "Trước giờ cụ thể dùng giới từ nào?"
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d12-bt-trac-nghiem",
        "title": "Trắc nghiệm tổng hợp (6 câu)",
        "items": [
          {
            "q": "Từ nào bắt đầu bằng âm /w/ (chu tròn môi, KHÔNG chạm răng)?",
            "options": [
              "very",
              "vest",
              "window",
              "five"
            ],
            "correct": 2,
            "why": "window /ˈwɪndəʊ/ bắt đầu bằng âm /w/. Các từ very, vest bắt đầu bằng /v/; five bắt đầu bằng /f/."
          },
          {
            "q": "Câu nào nói đúng tự nhiên: 'Văn phòng ở lầu năm (tầng năm trên trệt)'?",
            "options": [
              "The office is in the fifth floor.",
              "The office is on the fifth floor.",
              "The office is at the fifth floor.",
              "The office is under the fifth floor."
            ],
            "correct": 1,
            "why": "Trước số tầng (floor), tiếng Anh luôn dùng giới từ on: on the fifth floor."
          },
          {
            "q": "Quầy lễ tân nằm mặt đối mặt với thang máy. Câu nào diễn tả đúng?",
            "options": [
              "Reception is under the lift.",
              "Reception is in the lift.",
              "Reception is opposite the lift.",
              "Reception is behind the lift."
            ],
            "correct": 2,
            "why": "opposite /ˈɒpəzɪt/ nghĩa là ở đối diện."
          },
          {
            "q": "(Ôn tập) ___ laptops are on the table.",
            "options": [
              "This",
              "That",
              "These",
              "It"
            ],
            "correct": 2,
            "why": "laptops là danh từ số nhiều đi với are, nên dùng These (những cái này). This và That chỉ dùng cho số ít."
          },
          {
            "q": "(Ôn tập) My brother ___ IT at FPT University.",
            "options": [
              "study",
              "studies",
              "studying",
              "is study"
            ],
            "correct": 1,
            "why": "Chủ ngữ My brother (tương đương he) ở Hiện tại đơn phải chia động từ: study đổi y thành i rồi thêm es → studies."
          },
          {
            "q": "(Ôn tập) ___ a monitor and a keyboard on my desk.",
            "options": [
              "There is",
              "There are",
              "These are",
              "They are"
            ],
            "correct": 0,
            "why": "Danh từ đứng ngay sau chỗ trống là a monitor (số ít) nên dùng There is."
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d12-bt-nghe-chep",
        "title": "Nghe chép chính tả (5 mục)",
        "items": [
          {
            "label": "Chỉ đường 1",
            "spell": "Turn left.",
            "answer": "Turn left.",
            "alt": [
              "Turn left"
            ]
          },
          {
            "label": "Chỉ đường 2",
            "spell": "Go straight and turn right.",
            "answer": "Go straight and turn right.",
            "alt": [
              "Go straight and turn right"
            ]
          },
          {
            "label": "Số tầng",
            "spell": "on the fifth floor",
            "answer": "on the fifth floor",
            "alt": [
              "on the 5th floor"
            ]
          },
          {
            "label": "Vị trí thang máy",
            "spell": "next to the lift",
            "answer": "next to the lift"
          },
          {
            "label": "Ôn tập — đồ vật trong văn phòng",
            "spell": "There is a laptop on the desk.",
            "answer": "There is a laptop on the desk.",
            "alt": [
              "There is a laptop on the desk",
              "There's a laptop on the desk.",
              "There's a laptop on the desk"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d12-bt-dich",
        "title": "Dịch Việt → Anh (6 câu)",
        "kind": "translate",
        "grammar": "Giới từ nơi chốn, chỉ đường & ôn there is, these, does",
        "items": [
          {
            "q": "Xin lỗi, thang máy ở đâu ạ?",
            "answers": [
              "Excuse me, where is the lift?",
              "Excuse me, where's the lift?",
              "Excuse me, where is the elevator?",
              "Excuse me, where's the elevator?"
            ],
            "hint": "Mở lời lịch sự bằng Excuse me."
          },
          {
            "q": "Rẽ phải. Nhà ăn ở phía sau quầy lễ tân.",
            "answers": [
              "Turn right. The canteen is behind reception.",
              "Turn right. The canteen's behind reception.",
              "Turn right. The canteen is behind the reception.",
              "Turn right. The canteen's behind the reception."
            ],
            "hint": "phía sau = behind."
          },
          {
            "q": "Đi lên tầng trên. Văn phòng ở bên trái bạn.",
            "answers": [
              "Go upstairs. The office is on your left."
            ],
            "hint": "lên tầng trên = go upstairs; bên trái bạn = on your left."
          },
          {
            "q": "(Ôn tập) Có một cái cặp ở dưới cái bàn.",
            "answers": [
              "There is a bag under the table.",
              "There's a bag under the table.",
              "There is a bag under the desk.",
              "There's a bag under the desk."
            ],
            "hint": "Có (số ít) = There is; ở dưới = under."
          },
          {
            "q": "(Ôn tập) Những cái màn hình này rất lớn.",
            "answers": [
              "These screens are very big.",
              "These monitors are very big."
            ],
            "hint": "Những cái … này = These + danh từ số nhiều."
          },
          {
            "q": "(Ôn tập) Cô ấy có sống ở Hà Nội không?",
            "answers": [
              "Does she live in Hanoi?",
              "Does she live in Ha Noi?"
            ],
            "hint": "Câu hỏi Hiện tại đơn với she dùng Does + động từ nguyên thể."
          }
        ]
      }
    ]
  }
];
