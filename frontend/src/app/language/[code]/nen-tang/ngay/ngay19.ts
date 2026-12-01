/**
 * Tiếng Anh Nền tảng A0 — Ngày 19. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_19: Lesson[] = [
  {
    "id": "a0d19-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: Trọng âm từ dài & tính cách",
    "goal": "Nhấn đúng trọng âm các từ dài 3–5 âm tiết và dùng được 16 từ vựng nói về tính cách, điểm mạnh, điểm yếu khi phỏng vấn thực tập IT.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Hôm nay bạn sẽ học",
        "items": [
          "Cách đặt **trọng âm** (âm tiết đọc to, rõ và cao hơn) ở từ dài 3–5 âm tiết.",
          "Quy tắc vàng cho đuôi **-tion**: luôn nhấn ngay **trước** **-tion** (ví dụ: **com-mu-ni-CA-tion**).",
          "16 từ vựng mô tả tính cách, điểm mạnh và điểm yếu khi xin thực tập IT.",
          "Luyện đọc đúng trọng âm 10 từ và câu mẫu cùng máy chấm phát âm."
        ]
      },
      {
        "t": "h",
        "text": "Trọng âm ở từ dài (3–5 âm tiết)"
      },
      {
        "t": "p",
        "text": "Mỗi từ tiếng Anh được chia thành các **âm tiết** (số nhịp khi đọc ra). Tiếng Việt đọc các tiếng đều nhau, nhưng từ tiếng Anh dài luôn có **1 âm tiết nhấn chính** (trong phiên âm IPA có dấu **ˈ** đứng ngay TRƯỚC âm tiết đó). Hãy đọc âm tiết nhấn **to hơn, rõ hơn, hơi kéo dài**, còn các âm tiết không nhấn đọc nhẹ và nhanh (thường lướt thành **/ə/** hoặc **/ɪ/**)."
      },
      {
        "t": "h",
        "text": "Quy tắc vàng với đuôi -tion"
      },
      {
        "t": "p",
        "text": "Gặp từ kết thúc bằng **-tion**, bạn luôn nhấn vào âm tiết đứng **ngay trước** **-tion**: **com-mu-ni-**CA**-tion** **/kəˌmjuːnɪˈkeɪʃn/**, **pre-sen-**TA**-tion** **/ˌpreznˈteɪʃn/** (bài thuyết trình). Đuôi **-tion** đọc nhẹ là **/ʃn/**, không nhấn vào đuôi này."
      },
      {
        "t": "table",
        "head": [
          "Từ",
          "Số âm tiết",
          "Nhấn vào đâu",
          "IPA (Anh-Anh)"
        ],
        "rows": [
          [
            "responsible",
            "4",
            "re-**SPON**-si-ble (âm 2)",
            "/rɪˈspɒnsəbl/"
          ],
          [
            "organised",
            "3",
            "**OR**-ga-nised (âm 1)",
            "/ˈɔːɡənaɪzd/"
          ],
          [
            "creative",
            "3",
            "cre-**A**-tive (âm 2)",
            "/kriˈeɪtɪv/"
          ],
          [
            "confident",
            "3",
            "**CON**-fi-dent (âm 1)",
            "/ˈkɒnfɪdənt/"
          ],
          [
            "communication",
            "5",
            "com-mu-ni-**CA**-tion (trước -tion)",
            "/kəˌmjuːnɪˈkeɪʃn/"
          ],
          [
            "presentation",
            "4",
            "pre-sen-**TA**-tion (trước -tion)",
            "/ˌpreznˈteɪʃn/"
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi người Việt hay sai khi đọc từ dài",
        "items": [
          "Đọc đều các âm tiết hoặc nhấn nhầm chỗ: ~~re-spon-SI-ble~~ → đúng là **re-SPON-si-ble** **/rɪˈspɒnsəbl/**; ~~CREA-tive~~ → đúng là **cre-A-tive** **/kriˈeɪtɪv/**; ~~com-mu-ni-ca-TION~~ → đúng là **com-mu-ni-CA-tion** **/kəˌmjuːnɪˈkeɪʃn/**.",
          "Quên âm cuối: **strength** có âm cuối **/ŋθ/** (đặt đầu lưỡi giữa hai hàm răng cho **/θ/**), không đọc ~~streng~~; **organised** có đuôi **/zd/**, không đọc ~~o-ga-nai~~.",
          "Tách thừa âm tiết ở **patient**: không đọc ~~pa-ti-en~~ → từ này chỉ có **2 âm tiết** **/ˈpeɪʃnt/** (âm **/ʃ/** chu môi nhẹ).",
          "Đọc nhầm đuôi **-ful** ở **careful**: không đọc ~~ke-phun~~ (biến **/l/** thành **/n/**) → nhấn âm 1 **/ˈkeəfl/**, đuôi **-ful** đọc nhẹ **/fl/** (răng trên chạm môi dưới cho **/f/**, rồi đưa đầu lưỡi chạm nướu răng trên cho âm cuối **/l/**)."
        ]
      },
      {
        "t": "h",
        "text": "16 từ vựng: Tính cách, điểm mạnh & điểm yếu"
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "responsible",
            "pos": "adj",
            "ipa": "/rɪˈspɒnsəbl/",
            "vi": "có trách nhiệm",
            "ex": "I am responsible.",
            "exVi": "Tôi là người có trách nhiệm.",
            "more": "Nhấn âm 2: re-SPON-si-ble."
          },
          {
            "w": "organised",
            "pos": "adj",
            "ipa": "/ˈɔːɡənaɪzd/",
            "vi": "có tổ chức, ngăn nắp",
            "ex": "She is very organised.",
            "exVi": "Cô ấy rất có tổ chức.",
            "more": "Anh-Mỹ viết organized; cả hai đọc giống nhau."
          },
          {
            "w": "creative",
            "pos": "adj",
            "ipa": "/kriˈeɪtɪv/",
            "vi": "sáng tạo",
            "ex": "He is a creative developer.",
            "exVi": "Anh ấy là một lập trình viên sáng tạo.",
            "more": "Nhấn âm 2: cre-A-tive."
          },
          {
            "w": "patient",
            "pos": "adj",
            "ipa": "/ˈpeɪʃnt/",
            "vi": "kiên nhẫn",
            "ex": "A good tester is patient.",
            "exVi": "Một kiểm thử viên giỏi thì kiên nhẫn.",
            "more": "Chỉ có 2 âm tiết: PAY-shnt."
          },
          {
            "w": "careful",
            "pos": "adj",
            "ipa": "/ˈkeəfl/",
            "vi": "cẩn thận",
            "ex": "I am very careful.",
            "exVi": "Tôi rất cẩn thận."
          },
          {
            "w": "friendly",
            "pos": "adj",
            "ipa": "/ˈfrendli/",
            "vi": "thân thiện",
            "ex": "My colleagues are friendly.",
            "exVi": "Các đồng nghiệp của tôi rất thân thiện."
          },
          {
            "w": "hard-working",
            "pos": "adj",
            "ipa": "/ˌhɑːd ˈwɜːkɪŋ/",
            "vi": "chăm chỉ",
            "ex": "I am hard-working.",
            "exVi": "Tôi là người chăm chỉ."
          },
          {
            "w": "confident",
            "pos": "adj",
            "ipa": "/ˈkɒnfɪdənt/",
            "vi": "tự tin",
            "ex": "She is confident in meetings.",
            "exVi": "Cô ấy tự tin trong các cuộc họp.",
            "more": "Nhấn âm 1: CON-fi-dent."
          },
          {
            "w": "shy",
            "pos": "adj",
            "ipa": "/ʃaɪ/",
            "vi": "nhút nhát, rụt rè",
            "ex": "I am a little shy.",
            "exVi": "Tôi hơi nhút nhát một chút."
          },
          {
            "w": "quick learner",
            "pos": "n",
            "ipa": "/ˌkwɪk ˈlɜːnə/",
            "vi": "người học nhanh",
            "ex": "I'm a quick learner.",
            "exVi": "Tôi là người học nhanh.",
            "more": "Luôn dùng kèm a: a quick learner."
          },
          {
            "w": "team player",
            "pos": "n",
            "ipa": "/ˌtiːm ˈpleɪə/",
            "vi": "người làm việc nhóm tốt",
            "ex": "He is a good team player.",
            "exVi": "Anh ấy là người làm việc nhóm tốt.",
            "more": "Từ liên quan: teamwork /ˈtiːmwɜːk/ (làm việc nhóm)."
          },
          {
            "w": "detail",
            "pos": "n",
            "ipa": "/ˈdiːteɪl/",
            "vi": "chi tiết",
            "ex": "I like small details.",
            "exVi": "Tôi thích những chi tiết nhỏ.",
            "more": "Nhận biết cụm: detail-oriented /ˈdiːteɪl ˌɔːrientɪd/ (chú trọng chi tiết)."
          },
          {
            "w": "strength",
            "pos": "n",
            "ipa": "/streŋθ/",
            "vi": "điểm mạnh",
            "ex": "Coding is my strength.",
            "exVi": "Lập trình là điểm mạnh của tôi.",
            "more": "Số nhiều: strengths /streŋθs/ (các điểm mạnh)."
          },
          {
            "w": "weakness",
            "pos": "n",
            "ipa": "/ˈwiːknəs/",
            "vi": "điểm yếu",
            "ex": "My weakness is English.",
            "exVi": "Điểm yếu của tôi là tiếng Anh.",
            "more": "Số nhiều: weaknesses /ˈwiːknəsɪz/."
          },
          {
            "w": "communication",
            "pos": "n",
            "ipa": "/kəˌmjuːnɪˈkeɪʃn/",
            "vi": "sự giao tiếp",
            "ex": "My communication skills are good.",
            "exVi": "Kỹ năng giao tiếp của tôi tốt.",
            "more": "Cụm hay dùng: communication skills /kəˌmjuːnɪˈkeɪʃn skɪlz/ (kỹ năng giao tiếp). Đuôi -tion nhấn ngay trước nó: com-mu-ni-CA-tion. Tương tự: presentation /ˌpreznˈteɪʃn/ (bài thuyết trình)."
          },
          {
            "w": "public speaking",
            "pos": "n",
            "ipa": "/ˌpʌblɪk ˈspiːkɪŋ/",
            "vi": "nói trước đám đông",
            "ex": "My weakness is public speaking.",
            "exVi": "Điểm yếu của tôi là nói trước đám đông.",
            "more": "Động từ: speak /spiːk/ (nói)."
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d19-phat-am",
        "title": "Luyện phát âm: Từ dài & câu mẫu phỏng vấn",
        "note": "Nghe mẫu thật kỹ, chú ý âm tiết nhấn to và rõ hơn, rồi đọc chậm từng từ một.",
        "items": [
          {
            "text": "responsible",
            "ipa": "rɪspɒnsəbl",
            "vi": "có trách nhiệm"
          },
          {
            "text": "organised",
            "ipa": "ɔːɡənaɪzd",
            "vi": "có tổ chức, ngăn nắp"
          },
          {
            "text": "creative",
            "ipa": "krieɪtɪv",
            "vi": "sáng tạo"
          },
          {
            "text": "confident",
            "ipa": "kɒnfɪdənt",
            "vi": "tự tin"
          },
          {
            "text": "communication",
            "ipa": "kəmjuːnɪkeɪʃn",
            "vi": "sự giao tiếp"
          },
          {
            "text": "strength",
            "ipa": "streŋθ",
            "vi": "điểm mạnh"
          },
          {
            "text": "weakness",
            "ipa": "wiːknəs",
            "vi": "điểm yếu"
          },
          {
            "text": "I am responsible and hard-working.",
            "ipa": "aɪ æm rɪspɒnsəbl ænd hɑːdwɜːkɪŋ",
            "vi": "Tôi có trách nhiệm và chăm chỉ."
          },
          {
            "text": "I'm a quick learner.",
            "ipa": "aɪm ə kwɪk lɜːnə",
            "vi": "Tôi là người học nhanh."
          },
          {
            "text": "My weakness is public speaking.",
            "ipa": "maɪ wiːknəs ɪz pʌblɪk spiːkɪŋ",
            "vi": "Điểm yếu của tôi là nói trước đám đông."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d19-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: Nối ý & điểm mạnh, điểm yếu",
    "goal": "Nối được hai ý bằng because, so, but, and và trả lời ngắn gọn câu hỏi phỏng vấn về điểm mạnh, điểm yếu.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Trong bài này bạn sẽ học",
        "items": [
          "4 **liên từ** (từ nối hai câu ngắn thành một câu hoàn chỉnh): **because** (vì), **so** (nên), **but** (nhưng), **and** (và).",
          "Mẫu câu nói giỏi hay chưa giỏi việc gì: **I'm good at + N / V-ing** và **I'm not good at…**",
          "Cách trả lời phỏng vấn IT gọn gàng: 1 điểm mạnh + ví dụ thật, 1 điểm yếu + cách cải thiện (**I'm working on it**).",
          "Nghe hội thoại phỏng vấn thực tập, làm bài nghe mới, ghép câu và dịch Việt → Anh."
        ]
      },
      {
        "t": "note",
        "title": "Mẹo nhỏ: 4 từ đi kèm câu phỏng vấn hôm nay",
        "items": [
          "**semester** **/sɪˈmestə/** = học kỳ (**last semester** = học kỳ trước).",
          "**early** **/ˈɜːli/** = sớm (trái nghĩa với **late** = muộn).",
          "**project** **/ˈprɒdʒekt/** = dự án, đồ án môn học.",
          "**teamwork** **/ˈtiːmwɜːk/** = làm việc nhóm."
        ]
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "Câu 1 + because / so / but / and + Câu 2",
            "vi": "Nối hai ý: because (vì — lý do), so (nên — kết quả), but (nhưng — đối lập), and (và — thêm ý)",
            "examples": [
              {
                "en": "I like coding because it is interesting.",
                "vi": "Tôi thích lập trình vì nó thú vị."
              },
              {
                "en": "I'm shy, so I'm not good at public speaking.",
                "vi": "Tôi nhút nhát, nên tôi không giỏi nói trước đám đông."
              },
              {
                "en": "My English isn't very good, but I study every day.",
                "vi": "Tiếng Anh của tôi chưa tốt lắm, nhưng tôi học mỗi ngày."
              }
            ]
          },
          {
            "formula": "S + am / is / are (+ not) + good at + N / V-ing",
            "vi": "Ai đó giỏi / không giỏi việc gì (sau at luôn là danh từ hoặc động từ thêm -ing)",
            "examples": [
              {
                "en": "I'm good at coding and teamwork.",
                "vi": "Tôi giỏi lập trình và làm việc nhóm."
              },
              {
                "en": "She is good at testing websites.",
                "vi": "Cô ấy giỏi kiểm thử trang web."
              },
              {
                "en": "I'm not good at public speaking.",
                "vi": "Tôi không giỏi nói trước đám đông."
              }
            ]
          },
          {
            "formula": "My strength is + N / V-ing. / I'm + adj + and + adj.",
            "vi": "Nêu điểm mạnh kèm 1 câu ví dụ ngắn từ việc học",
            "examples": [
              {
                "en": "My strength is teamwork.",
                "vi": "Điểm mạnh của tôi là làm việc nhóm."
              },
              {
                "en": "I'm hard-working. Last semester I finished my project two weeks early.",
                "vi": "Tôi chăm chỉ. Học kỳ trước tôi đã hoàn thành dự án sớm hai tuần."
              }
            ]
          },
          {
            "formula": "My weakness is + N / V-ing, but + cách cải thiện.",
            "vi": "Nêu điểm yếu thật thà và nối ngay cách bạn đang sửa nó",
            "examples": [
              {
                "en": "My weakness is public speaking, but I'm working on it.",
                "vi": "Điểm yếu của tôi là nói trước đám đông, nhưng tôi đang cải thiện nó."
              },
              {
                "en": "I'm a little shy, but I always ask questions in class.",
                "vi": "Tôi hơi nhút nhát một chút, nhưng tôi luôn đặt câu hỏi trên lớp."
              }
            ]
          },
          {
            "formula": "I'm working on it.",
            "vi": "Tôi đang cải thiện nó (học thuộc cả cụm — dùng ngay sau khi nói điểm yếu)",
            "examples": [
              {
                "en": "My English isn't very good yet, but I'm working on it.",
                "vi": "Tiếng Anh của tôi chưa tốt lắm, nhưng tôi đang cải thiện nó."
              },
              {
                "en": "I'm not very confident yet, but I'm working on it every day.",
                "vi": "Tôi chưa tự tin lắm, nhưng tôi đang cải thiện mỗi ngày."
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "KHÔNG dùng because và so trong cùng một câu · luôn dùng be + good at",
        "vi": "Tiếng Việt hay nói ==Vì … nên …==, nhưng tiếng Anh **chỉ chọn 1 trong 2**: dùng **because** (nêu lý do) HOẶC **so** (nêu kết quả). Cụm giỏi việc gì luôn phải có **am / is / are** và giới từ **at**."
      },
      {
        "t": "note",
        "title": "Lỗi ngữ pháp người Việt rất hay nhầm",
        "items": [
          "Dùng cả **because** và **so** cùng lúc: ~~Because I am shy, so I don't like public speaking.~~ → Bỏ một từ: **Because I am shy, I don't like public speaking.** hoặc **I am shy, so I don't like public speaking.**",
          "Dùng nhầm **in** thay cho **at**: ~~I'm good in coding.~~ → Đúng là **I'm good at coding.**",
          "Quên động từ **to be** trước tính từ: ~~I good at SQL.~~ → **I'm good at SQL.** · ~~I responsible.~~ → **I'm responsible.**",
          "Quên **-ing** sau **good at** khi đi với động từ: ~~I'm good at code.~~ → **I'm good at coding.**"
        ]
      },
      {
        "t": "dialogue",
        "title": "Phỏng vấn thực tập tại công ty phần mềm",
        "lines": [
          {
            "who": "Ms Lan (HR)",
            "role": "a",
            "text": "Good morning, Minh. Can you tell me about your strengths?",
            "vi": "Chào buổi sáng, Minh. Em có thể kể cho chị nghe về điểm mạnh của em không?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Good morning. I'm hard-working and responsible, and I'm a quick learner.",
            "vi": "Chào buổi sáng ạ. Em chăm chỉ và có trách nhiệm, và em là người học nhanh."
          },
          {
            "who": "Ms Lan (HR)",
            "role": "a",
            "text": "Nice! Why do you say you are hard-working?",
            "vi": "Tốt quá! Tại sao em nói em chăm chỉ?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Last semester I finished my Java project two weeks early. I'm careful, so my code had no big bugs.",
            "vi": "Học kỳ trước em đã hoàn thành dự án Java sớm hai tuần. Em cẩn thận, nên mã nguồn của em không có lỗi lớn."
          },
          {
            "who": "Ms Lan (HR)",
            "role": "a",
            "text": "Very good. Are you a good team player?",
            "vi": "Rất tốt. Em có phải là người làm việc nhóm tốt không?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Yes, I am. I'm friendly, and I'm good at teamwork.",
            "vi": "Vâng, đúng ạ. Em thân thiện và em giỏi làm việc nhóm."
          },
          {
            "who": "Ms Lan (HR)",
            "role": "a",
            "text": "And what is your weakness?",
            "vi": "Thế còn điểm yếu của em là gì?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "My weakness is public speaking because I'm a little shy. I'm not very confident yet, but I'm working on it. I study English every day.",
            "vi": "Điểm yếu của em là nói trước đám đông vì em hơi nhút nhát. Em chưa tự tin lắm, nhưng em đang cải thiện. Em học tiếng Anh mỗi ngày."
          },
          {
            "who": "Ms Lan (HR)",
            "role": "a",
            "text": "That's a very good answer. Thank you, Minh!",
            "vi": "Đó là một câu trả lời rất tốt. Cảm ơn Minh nhé!"
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d19-nghe",
        "title": "Bài nghe: Hai ứng viên chia sẻ điểm mạnh & điểm yếu",
        "note": "Nghe 2 sinh viên FPT — Linh và Nam — giới thiệu điểm mạnh và điểm yếu khi xin thực tập. Nghe 2 lần rồi trả lời câu hỏi bên dưới.",
        "lines": [
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "Hello, my name is Linh. I'm a third-year IT student at FPT University.",
            "vi": "Xin chào, tên tôi là Linh. Tôi là sinh viên năm ba ngành CNTT tại Đại học FPT."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "I'm organised and patient, so I want to be a software tester.",
            "vi": "Tôi có tổ chức và kiên nhẫn, nên tôi muốn trở thành kiểm thử viên phần mềm."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "I'm good at testing websites and databases, and I like small details.",
            "vi": "Tôi giỏi kiểm thử trang web và cơ sở dữ liệu, và tôi thích những chi tiết nhỏ."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "My weakness is communication because I'm a little shy, but I'm working on it.",
            "vi": "Điểm yếu của tôi là giao tiếp vì tôi hơi nhút nhát, nhưng tôi đang cải thiện nó."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "Hi, I'm Nam. I study IT, and I want to be a software developer.",
            "vi": "Chào bạn, tôi là Nam. Tôi học CNTT và tôi muốn trở thành lập trình viên phần mềm."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "I'm creative and confident. I'm good at coding in Python and designing websites.",
            "vi": "Tôi sáng tạo và tự tin. Tôi giỏi lập trình bằng Python và thiết kế trang web."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "Last month I developed a small website, and I deployed it on a server.",
            "vi": "Tháng trước tôi đã phát triển một trang web nhỏ và tôi đã triển khai nó lên máy chủ."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "My weakness is English. I can't speak English very well yet, so I'm going to study every evening.",
            "vi": "Điểm yếu của tôi là tiếng Anh. Tôi chưa nói tiếng Anh giỏi lắm, nên tôi dự định sẽ học mỗi buổi tối."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d19-nghe-hieu",
        "title": "Nghe hiểu: Linh và Nam",
        "items": [
          {
            "q": "Linh muốn làm công việc gì?",
            "options": [
              "Software developer",
              "Software tester",
              "English teacher",
              "Database engineer"
            ],
            "correct": 1,
            "why": "Linh nói: 'I'm organised and patient, so I want to be a software tester.' (Tôi có tổ chức và kiên nhẫn, nên tôi muốn làm kiểm thử viên phần mềm)."
          },
          {
            "q": "Linh giỏi những việc nào?",
            "options": [
              "Thiết kế trang web và viết Python",
              "Nói trước đám đông",
              "Kiểm thử trang web và cơ sở dữ liệu",
              "Triển khai máy chủ"
            ],
            "correct": 2,
            "why": "Linh nói: 'I'm good at testing websites and databases.'"
          },
          {
            "q": "Tại sao điểm yếu của Linh là giao tiếp (communication)?",
            "options": [
              "Vì cô ấy không thích làm việc nhóm",
              "Vì cô ấy hơi nhút nhát",
              "Vì cô ấy chưa biết tiếng Anh",
              "Vì cô ấy không có thời gian"
            ],
            "correct": 1,
            "why": "Linh nêu lý do bằng because: 'My weakness is communication because I'm a little shy.'"
          },
          {
            "q": "Nam tự mô tả mình có tính cách nào?",
            "options": [
              "Nhút nhát và kiên nhẫn",
              "Ngăn nắp và cẩn thận",
              "Sáng tạo và tự tin",
              "Chăm chỉ và thân thiện"
            ],
            "correct": 2,
            "why": "Nam nói: 'I'm creative and confident.' (Tôi sáng tạo và tự tin)."
          },
          {
            "q": "Nam dự định làm gì để cải thiện điểm yếu tiếng Anh?",
            "options": [
              "Học mỗi buổi sáng",
              "Học mỗi buổi tối",
              "Hỏi đồng nghiệp mỗi ngày",
              "Đọc sách vào cuối tuần"
            ],
            "correct": 1,
            "why": "Nam nói: 'I can't speak English very well yet, so I'm going to study every evening.'"
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d19-ghep",
        "title": "Ghép câu: Nối ý & điểm mạnh, điểm yếu",
        "items": [
          {
            "vi": "Tôi chăm chỉ và có trách nhiệm.",
            "chips": [
              "I'm",
              "hard-working",
              "and",
              "responsible.",
              "but",
              "have"
            ],
            "answer": [
              "I'm",
              "hard-working",
              "and",
              "responsible."
            ]
          },
          {
            "vi": "Tôi giỏi lập trình.",
            "chips": [
              "I'm",
              "good",
              "at",
              "coding.",
              "in",
              "code."
            ],
            "answer": [
              "I'm",
              "good",
              "at",
              "coding."
            ]
          },
          {
            "vi": "Tôi nhút nhát, nên tôi không giỏi nói trước đám đông.",
            "chips": [
              "I'm",
              "shy,",
              "so",
              "I'm not",
              "good at",
              "public speaking.",
              "because",
              "good in"
            ],
            "answer": [
              "I'm",
              "shy,",
              "so",
              "I'm not",
              "good at",
              "public speaking."
            ]
          },
          {
            "vi": "Điểm mạnh của tôi là làm việc nhóm.",
            "chips": [
              "My",
              "strength",
              "is",
              "teamwork.",
              "weakness",
              "are"
            ],
            "answer": [
              "My",
              "strength",
              "is",
              "teamwork."
            ]
          },
          {
            "vi": "Tiếng Anh của tôi chưa tốt lắm, nhưng tôi học mỗi ngày.",
            "chips": [
              "My English",
              "isn't",
              "very good,",
              "but",
              "I study",
              "every day.",
              "so",
              "aren't"
            ],
            "answer": [
              "My English",
              "isn't",
              "very good,",
              "but",
              "I study",
              "every day."
            ]
          },
          {
            "vi": "Điểm yếu của tôi là nói trước đám đông, nhưng tôi đang cải thiện nó.",
            "chips": [
              "My weakness",
              "is",
              "public speaking,",
              "but",
              "I'm",
              "working on it.",
              "because",
              "work"
            ],
            "answer": [
              "My weakness",
              "is",
              "public speaking,",
              "but",
              "I'm",
              "working on it."
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d19-dich",
        "title": "Dịch Việt → Anh",
        "kind": "translate",
        "items": [
          {
            "q": "Tôi là một người học nhanh.",
            "answers": [
              "I'm a quick learner.",
              "I am a quick learner."
            ],
            "hint": "Nhớ có a trước quick learner."
          },
          {
            "q": "Tôi giỏi làm việc nhóm.",
            "answers": [
              "I'm good at teamwork.",
              "I am good at teamwork."
            ],
            "hint": "Dùng be + good at + teamwork."
          },
          {
            "q": "Tôi cẩn thận và có tổ chức.",
            "answers": [
              "I'm careful and organised.",
              "I am careful and organised.",
              "I'm careful and organized.",
              "I am careful and organized."
            ],
            "hint": "careful + and + organised"
          },
          {
            "q": "Tôi thích lập trình vì nó thú vị.",
            "answers": [
              "I like coding because it's interesting.",
              "I like coding because it is interesting.",
              "I like to code because it's interesting.",
              "I like to code because it is interesting."
            ],
            "hint": "Dùng because để nối lý do."
          },
          {
            "q": "Điểm yếu của tôi là nói trước đám đông, nhưng tôi đang cải thiện nó.",
            "answers": [
              "My weakness is public speaking, but I'm working on it.",
              "My weakness is public speaking, but I am working on it."
            ],
            "hint": "Dùng cụm I'm working on it."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d19-noi",
    "kind": "speaking",
    "title": "Nói: Điểm mạnh, ví dụ & điểm yếu",
    "goal": "Nói được 2 điểm mạnh kèm ví dụ ngắn và 1 điểm yếu kèm cách cải thiện khi phỏng vấn thực tập IT.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài nói",
        "items": [
          "Nói được **2 điểm mạnh** của bản thân và thêm **1 câu ví dụ thật** từ đồ án hoặc lớp học.",
          "Nói được **1 điểm yếu** và nối ngay bằng **but** + cách bạn đang cải thiện.",
          "Trả lời to, rõ 5 câu hỏi phỏng vấn cơ bản mà không ngập ngừng."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "I'm hard-working and responsible. Last semester I finished my project two weeks early.",
            "vi": "Em chăm chỉ và có trách nhiệm. Học kỳ trước em đã hoàn thành dự án sớm hai tuần."
          },
          {
            "en": "I'm a quick learner and a good team player. I'm good at coding in Java.",
            "vi": "Em là người học nhanh và làm việc nhóm tốt. Em giỏi lập trình bằng Java."
          },
          {
            "en": "I'm careful and organised, so I'm good at testing websites and databases.",
            "vi": "Em cẩn thận và có tổ chức, nên em giỏi kiểm thử trang web và cơ sở dữ liệu."
          },
          {
            "en": "My weakness is public speaking because I'm a little shy, but I'm working on it.",
            "vi": "Điểm yếu của em là nói trước đám đông vì em hơi nhút nhát, nhưng em đang cải thiện."
          },
          {
            "en": "My English isn't very good yet, but I study every day. I'm going to speak English in class.",
            "vi": "Tiếng Anh của em chưa tốt lắm, nhưng em học mỗi ngày. Em dự định sẽ nói tiếng Anh trên lớp."
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói khi phỏng vấn thực tập",
        "items": [
          "**Nói theo công thức 2 câu**: Điểm mạnh + 1 câu ví dụ ngắn (ví dụ: học kỳ trước bạn đã làm dự án gì). Chỉ cần 2 câu ngắn là nghe rất thuyết phục.",
          "**Luôn có chữ but sau điểm yếu**: Đừng dừng lại ở câu chê mình — nối ngay **but I'm working on it** hoặc **but I study every day** để cho thấy tinh thần cầu tiến.",
          "**Nói chậm và nhấn rõ trọng âm**: Đọc chậm giúp bạn nhấn đúng **re-**SPON**-si-ble**, ****OR**-ga-nised**, **com-mu-ni-**CA**-tion** và tạo cảm giác tự tin.",
          "**Không sợ nói câu đơn giản**: Dùng đúng những từ bạn đã thuộc tốt hơn nhiều so với đứng im nghĩ câu dài."
        ]
      },
      {
        "t": "speak",
        "id": "a0d19-luyen-noi",
        "part": "1",
        "questions": [
          "What are your strengths?",
          "Are you hard-working? Tell me about a project from last semester.",
          "What are you good at in IT?",
          "What is your weakness?",
          "Can you tell me two strengths and one weakness?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d19-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 19",
    "goal": "Làm thành thạo because / so / but, cụm good at, chép đúng 5 từ dài và ôn lại can, quá khứ đơn, going to.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Nội dung bài tập hôm nay",
        "items": [
          "8 câu điền từ: luyện **because / so / but**, **good at** và ôn **can**, quá khứ đơn, **going to**.",
          "6 câu trắc nghiệm: trọng âm từ dài, lỗi hay sai và ngữ pháp các ngày trước.",
          "5 mục nghe chép chính tả: 5 từ dài trọng tâm của Ngày 19.",
          "6 câu dịch Việt → Anh: kết hợp nội dung hôm nay và kiến thức đã học."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d19-bt-dien",
        "title": "Điền từ vào chỗ trống (8 câu)",
        "kind": "fill",
        "grammar": "because / so / but · good at · ôn can / quá khứ đơn / going to",
        "items": [
          {
            "q": "I like testing websites ___ I am careful.",
            "answers": [
              "because"
            ],
            "hint": "Vế sau nêu lý do (vì)."
          },
          {
            "q": "I'm a little shy, ___ I'm not good at public speaking.",
            "answers": [
              "so"
            ],
            "hint": "Vế sau nêu kết quả (nên)."
          },
          {
            "q": "He is a little shy, ___ he always asks questions in class.",
            "answers": [
              "but"
            ],
            "hint": "Hai vế đối lập nhau (nhưng)."
          },
          {
            "q": "She is very good ___ designing websites.",
            "answers": [
              "at"
            ],
            "hint": "Cụm giỏi việc gì: good + giới từ nào?"
          },
          {
            "q": "My English isn't very good yet, but I'm ___ on it.",
            "answers": [
              "working"
            ],
            "hint": "Cụm 'tôi đang cải thiện nó'."
          },
          {
            "q": "[Ôn quá khứ] Last semester I ___ (finish) my database project early.",
            "answers": [
              "finished"
            ],
            "hint": "Có 'Last semester' → chia động từ quá khứ đơn."
          },
          {
            "q": "[Ôn can] I'm a quick learner, so I ___ code in Python quite well.",
            "answers": [
              "can"
            ],
            "hint": "Nói có khả năng làm gì."
          },
          {
            "q": "[Ôn going to] Tomorrow I am ___ to deploy my website on a server.",
            "answers": [
              "going"
            ],
            "hint": "Cấu trúc dự định: am / is / are + ___ + to V."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d19-bt-trac-nghiem",
        "title": "Trắc nghiệm (6 câu)",
        "items": [
          {
            "q": "Từ 'communication' nhấn trọng âm vào âm tiết nào?",
            "options": [
              "COM-mu-ni-ca-tion (âm 1)",
              "com-MU-ni-ca-tion (âm 2)",
              "com-mu-ni-CA-tion (âm 4 — ngay trước -tion)",
              "com-mu-ni-ca-TION (âm 5)"
            ],
            "correct": 2,
            "why": "Quy tắc đuôi -tion: luôn nhấn ngay trước -tion → com-mu-ni-CA-tion /kəˌmjuːnɪˈkeɪʃn/."
          },
          {
            "q": "Chọn câu ĐÚNG để nói 'Vì tôi nhút nhát nên tôi không thích nói trước đám đông':",
            "options": [
              "Because I am shy, so I don't like public speaking.",
              "I am shy, so I don't like public speaking.",
              "I am shy, but I don't like public speaking.",
              "I am shy because I don't like public speaking."
            ],
            "correct": 1,
            "why": "Không dùng because và so trong cùng một câu. 'Nhút nhát' dẫn đến kết quả 'không thích nói trước đám đông' → dùng so."
          },
          {
            "q": "Chọn câu ĐÚNG để nói 'Anh ấy giỏi làm việc nhóm':",
            "options": [
              "He good at teamwork.",
              "He is good in teamwork.",
              "He is good at teamwork.",
              "He is good on teamwork."
            ],
            "correct": 2,
            "why": "Cấu trúc đúng là S + am/is/are + good at + N/V-ing. Không bỏ 'is' và không dùng 'in' hay 'on'."
          },
          {
            "q": "[Ôn quá khứ] Last Monday our team meeting ___ very interesting.",
            "options": [
              "is",
              "was",
              "were",
              "are"
            ],
            "correct": 1,
            "why": "'Last Monday' là quá khứ, chủ ngữ 'our team meeting' là số ít → dùng was."
          },
          {
            "q": "[Ôn can] Chọn câu ĐÚNG cho 'Tôi chưa thể phát triển API giỏi lắm':",
            "options": [
              "I can't develop an API very well yet.",
              "I don't can develop an API very well yet.",
              "I can't to develop an API very well yet.",
              "I am not can develop an API very well yet."
            ],
            "correct": 0,
            "why": "Sau can / can't luôn là động từ nguyên thể (không có to) và không dùng thêm don't hay am not."
          },
          {
            "q": "[Ôn going to] Chọn câu ĐÚNG cho 'Tôi dự định sẽ học SQL mỗi buổi tối':",
            "options": [
              "I going to study SQL every evening.",
              "I'm going to study SQL every evening.",
              "I'm going study SQL every evening.",
              "I'm go to study SQL every evening."
            ],
            "correct": 1,
            "why": "Cấu trúc dự định tương lai là S + am/is/are + going to + V nguyên thể."
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d19-bt-chinh-ta",
        "title": "Nghe chép chính tả: 5 từ dài",
        "items": [
          {
            "label": "Từ 1 (có trách nhiệm — 4 âm tiết)",
            "spell": "responsible",
            "answer": "responsible"
          },
          {
            "label": "Từ 2 (có tổ chức, ngăn nắp — 3 âm tiết)",
            "spell": "organised",
            "answer": "organised",
            "alt": [
              "organized"
            ]
          },
          {
            "label": "Từ 3 (sáng tạo — 3 âm tiết)",
            "spell": "creative",
            "answer": "creative"
          },
          {
            "label": "Từ 4 (tự tin — 3 âm tiết)",
            "spell": "confident",
            "answer": "confident"
          },
          {
            "label": "Từ 5 (sự giao tiếp — đuôi -tion)",
            "spell": "communication",
            "answer": "communication"
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d19-bt-dich",
        "title": "Dịch Việt → Anh (6 câu)",
        "kind": "translate",
        "items": [
          {
            "q": "Cô ấy thân thiện và kiên nhẫn.",
            "answers": [
              "She is friendly and patient.",
              "She's friendly and patient."
            ],
            "hint": "friendly + and + patient"
          },
          {
            "q": "Tôi không giỏi nói trước đám đông, nhưng tôi đang cải thiện nó.",
            "answers": [
              "I'm not good at public speaking, but I'm working on it.",
              "I am not good at public speaking, but I am working on it.",
              "I'm not good at public speaking, but I am working on it.",
              "I am not good at public speaking, but I'm working on it."
            ],
            "hint": "good at public speaking + but + I'm working on it"
          },
          {
            "q": "Tôi rất cẩn thận, nên tôi muốn trở thành một kiểm thử viên.",
            "answers": [
              "I'm very careful, so I want to be a tester.",
              "I am very careful, so I want to be a tester."
            ],
            "hint": "Dùng so (nên) và want to be a tester."
          },
          {
            "q": "[Ôn quá khứ] Học kỳ trước tôi đã hoàn thành dự án của mình sớm hai tuần.",
            "answers": [
              "Last semester I finished my project two weeks early.",
              "Last semester, I finished my project two weeks early."
            ],
            "hint": "Last semester + finished + my project + two weeks early"
          },
          {
            "q": "[Ôn can] Tôi sáng tạo, nên tôi có thể thiết kế trang web khá tốt.",
            "answers": [
              "I'm creative, so I can design websites quite well.",
              "I am creative, so I can design websites quite well.",
              "I'm creative, so I can design a website quite well.",
              "I am creative, so I can design a website quite well."
            ],
            "hint": "creative + so + can design websites + quite well"
          },
          {
            "q": "[Ôn going to] Tôi chưa tự tin lắm, nên tôi dự định sẽ học tiếng Anh mỗi ngày.",
            "answers": [
              "I'm not very confident yet, so I'm going to study English every day.",
              "I am not very confident yet, so I am going to study English every day.",
              "I'm not very confident yet, so I am going to study English every day.",
              "I am not very confident yet, so I'm going to study English every day.",
              "I'm not very confident, so I'm going to study English every day.",
              "I am not very confident, so I am going to study English every day.",
              "I'm not very confident, so I am going to study English every day.",
              "I am not very confident, so I'm going to study English every day."
            ],
            "hint": "not very confident (yet) + so + going to study"
          }
        ]
      }
    ]
  }
];
