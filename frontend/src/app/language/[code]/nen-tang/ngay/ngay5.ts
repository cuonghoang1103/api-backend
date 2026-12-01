/**
 * Tiếng Anh Nền tảng A0 — Ngày 5. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_5: Lesson[] = [
  {
    "id": "a0d5-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: /ɪ/ ngắn và /iː/ dài",
    "goal": "Phân biệt và phát âm rõ hai âm /ɪ/ ngắn và /iː/ dài, đồng thời đọc đúng 16 từ vựng về gia đình và đồng nghiệp.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Hôm nay bạn sẽ học",
        "items": [
          "Phân biệt hai nguyên âm rất dễ nhầm: **/ɪ/** ngắn và **/iː/** dài.",
          "Luyện 5 cặp từ dễ nghe nhầm nhất (**live – leave**, **ship – sheep**, **sit – seat**, **fill – feel**, **hit – heat**).",
          "Học 16 từ vựng cốt lõi về gia đình, bạn bè, đồng nghiệp và động từ **have / has**.",
          "Kiểm tra phát âm từng cặp từ và câu ngắn với máy chấm."
        ]
      },
      {
        "t": "h",
        "text": "1. Hai âm dễ nhầm: /ɪ/ ngắn và /iː/ dài"
      },
      {
        "t": "p",
        "text": "Trong phiên âm Anh-Anh, dấu hai chấm **ː** phía sau nguyên âm có nghĩa là ==kéo dài âm==. Vì vậy **/ɪ/** và **/iː/** là HAI âm khác hẳn nhau, không chỉ khác độ dài mà còn khác cách đặt miệng:"
      },
      {
        "t": "table",
        "head": [
          "Âm",
          "Cách đặt miệng",
          "Ví dụ quen thuộc"
        ],
        "rows": [
          [
            "**/ɪ/** (ngắn)",
            "Thả lỏng môi và lưỡi, miệng hơi mở, bật âm ==thật ngắn và gọn== (nghe hơi lai giữa i và ư/ê nhẹ, không kéo dài).",
            "live /lɪv/, sister /ˈsɪstə/, big /bɪɡ/, is /ɪz/, his /hɪz/, this /ðɪs/, fish /fɪʃ/"
          ],
          [
            "**/iː/** (dài)",
            "Căng cơ miệng, ==kéo hai khoé miệng sang hai bên như đang cười==, giữ âm dài hơn một chút.",
            "leave /liːv/, three /θriː/, see /siː/, meet /miːt/, he /hiː/, she /ʃiː/, teacher /ˈtiːtʃə/, people /ˈpiːpl/"
          ]
        ]
      },
      {
        "t": "h",
        "text": "2. Năm cặp từ tối thiểu (chỉ khác đúng âm /ɪ/ và /iː/)"
      },
      {
        "t": "p",
        "text": "Hãy nghe và đọc rõ sự khác biệt giữa hai cột dưới đây. Nếu đọc sai âm, người bản xứ sẽ hiểu sang hẳn nghĩa khác:"
      },
      {
        "t": "table",
        "head": [
          "Âm /ɪ/ ngắn",
          "Nghĩa",
          "Âm /iː/ dài",
          "Nghĩa"
        ],
        "rows": [
          [
            "**live** /lɪv/",
            "sống",
            "**leave** /liːv/",
            "rời đi"
          ],
          [
            "**ship** /ʃɪp/",
            "con tàu",
            "**sheep** /ʃiːp/",
            "con cừu"
          ],
          [
            "**sit** /sɪt/",
            "ngồi",
            "**seat** /siːt/",
            "chỗ ngồi"
          ],
          [
            "**fill** /fɪl/",
            "làm đầy, điền",
            "**feel** /fiːl/",
            "cảm thấy"
          ],
          [
            "**hit** /hɪt/",
            "đánh, chạm trúng",
            "**heat** /hiːt/",
            "nhiệt, hơi nóng"
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi phát âm người Việt rất hay nhầm",
        "items": [
          "Đọc mọi chữ **i** trong tiếng Anh thành âm \"i\" dài giống tiếng Việt, khiến **ship** (con tàu) và **sheep** (con cừu) nghe giống hệt nhau.",
          "Khi giới thiệu nơi ở: đọc nhầm từ **live** thành ~~/liːv/~~ trong câu **I live in Hanoi** (từ **live** = \"sống\" bị nghe nhầm thành **leave** = \"rời đi\"). Cách đúng là **I /lɪv/ in Hanoi** (ngắn, thả lỏng).",
          "Đọc kéo dài âm i trong **sister** (~~/ˈsiːstə/~~) hoặc **this** (~~/ðiːs/~~). Cách đúng: **sister** /ˈsɪstə/, **this** /ðɪs/ — bật thật gọn.",
          "Mẹo kiểm tra nhanh: khi đọc **/iː/** (như **three**, **teacher**, **people**), hãy soi gương thấy khóe miệng ==cười căng sang hai bên==; khi đọc **/ɪ/** (như **live**, **his**, **sister**), miệng ==thả lỏng hoàn toàn==."
        ]
      },
      {
        "t": "h",
        "text": "3. Từ vựng Ngày 5: Gia đình & người quanh tôi"
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "family",
            "pos": "n",
            "ipa": "/ˈfæməli/",
            "vi": "gia đình",
            "ex": "My family is big.",
            "exVi": "Gia đình tôi đông người.",
            "more": "Trọng âm rơi vào âm tiết đầu **fæ**."
          },
          {
            "w": "father",
            "pos": "n",
            "ipa": "/ˈfɑːðə/",
            "vi": "bố, cha",
            "ex": "My father is an engineer.",
            "exVi": "Bố tôi là một kỹ sư.",
            "more": "Chú ý âm **/ð/** đặt đầu lưỡi giữa hai răng đã học ở Ngày 3. Nói thân mật còn dùng **dad** /dæd/."
          },
          {
            "w": "mother",
            "pos": "n",
            "ipa": "/ˈmʌðə/",
            "vi": "mẹ",
            "ex": "My mother is a teacher.",
            "exVi": "Mẹ tôi là một giáo viên.",
            "more": "Âm đầu là **/ʌ/** (giống chữ â ngắn), không đọc là \"mo-đơ\". Nói thân mật còn dùng **mum** /mʌm/ (Anh) hoặc **mom** /mɒm/ (Mỹ)."
          },
          {
            "w": "parents",
            "pos": "n",
            "ipa": "/ˈpeərənts/",
            "vi": "bố mẹ (số nhiều)",
            "ex": "My parents live in Hanoi.",
            "exVi": "Bố mẹ tôi sống ở Hà Nội.",
            "more": "Có **-s** ở cuối vì chỉ cả 2 người (bố và mẹ). Đi với động từ số nhiều (**are**, **live**, **have**)."
          },
          {
            "w": "brother",
            "pos": "n",
            "ipa": "/ˈbrʌðə/",
            "vi": "anh trai / em trai",
            "ex": "I have one brother.",
            "exVi": "Tôi có một anh/em trai.",
            "more": "Số nhiều từ 2 người trở lên thêm **-s**: **two brothers** /tuː ˈbrʌðəz/."
          },
          {
            "w": "sister",
            "pos": "n",
            "ipa": "/ˈsɪstə/",
            "vi": "chị gái / em gái",
            "ex": "This is my sister.",
            "exVi": "Đây là chị/em gái tôi.",
            "more": "Chứa âm **/ɪ/** ngắn: đọc gọn **/ˈsɪstə/**, không đọc kéo dài."
          },
          {
            "w": "son",
            "pos": "n",
            "ipa": "/sʌn/",
            "vi": "con trai",
            "ex": "She has a son.",
            "exVi": "Cô ấy có một người con trai.",
            "more": "Đọc là **/sʌn/** (giống từ \"mặt trời\" sun), không đọc là ~~/sɒn/~~ (như chữ \"son\" trong tiếng Việt)."
          },
          {
            "w": "daughter",
            "pos": "n",
            "ipa": "/ˈdɔːtə/",
            "vi": "con gái",
            "ex": "He has one daughter.",
            "exVi": "Anh ấy có một người con gái.",
            "more": "Cụm **gh** bị câm (không đọc ra tiếng); chỉ đọc 2 âm tiết **/ˈdɔːtə/**."
          },
          {
            "w": "husband",
            "pos": "n",
            "ipa": "/ˈhʌzbənd/",
            "vi": "chồng",
            "ex": "Her husband is a developer.",
            "exVi": "Chồng cô ấy là một lập trình viên.",
            "more": "Chữ **s** đọc rung là **/z/**, không đọc là /s/."
          },
          {
            "w": "wife",
            "pos": "n",
            "ipa": "/waɪf/",
            "vi": "vợ",
            "ex": "His wife is a tester.",
            "exVi": "Vợ anh ấy là một kiểm thử viên.",
            "more": "Nhớ bật nhẹ âm cuối **/f/** (răng trên chạm nhẹ môi dưới rồi thổi hơi)."
          },
          {
            "w": "people",
            "pos": "n",
            "ipa": "/ˈpiːpl/",
            "vi": "người, mọi người (số nhiều)",
            "ex": "There are four people in my family.",
            "exVi": "Gia đình tôi có bốn người.",
            "more": "Chứa âm **/iː/** dài. Từ **people** vốn đã là số nhiều nên KHÔNG thêm s (~~four peoples~~ → **four people**)."
          },
          {
            "w": "friend",
            "pos": "n",
            "ipa": "/frend/",
            "vi": "bạn bè",
            "ex": "Nam is my friend.",
            "exVi": "Nam là bạn của tôi.",
            "more": "Chữ **i** bị câm, đọc là **/frend/** (không đọc là ~~phơ-ren~~ hay ~~phờ-rai-en~~)."
          },
          {
            "w": "colleague",
            "pos": "n",
            "ipa": "/ˈkɒliːɡ/",
            "vi": "đồng nghiệp",
            "ex": "Trang is my colleague.",
            "exVi": "Trang là đồng nghiệp của tôi.",
            "more": "Âm tiết sau có **/iː/** dài và kết thúc bằng **/ɡ/**. Rất hay dùng khi đi thực tập tại công ty phần mềm."
          },
          {
            "w": "only child",
            "pos": "n",
            "ipa": "/ˌəʊnli ˈtʃaɪld/",
            "vi": "con một",
            "ex": "I'm an only child.",
            "exVi": "Tôi là con một.",
            "more": "Vì **only** bắt đầu bằng âm nguyên âm **/əʊ/** nên phía trước luôn dùng **an**: **an only child**."
          },
          {
            "w": "have",
            "pos": "v",
            "ipa": "/hæv/",
            "vi": "có (dùng với I, you, we, they)",
            "ex": "I have two sisters.",
            "exVi": "Tôi có hai em gái.",
            "more": "Nhớ bật nhẹ âm cuối **/v/**."
          },
          {
            "w": "has",
            "pos": "v",
            "ipa": "/hæz/",
            "vi": "có (dùng với he, she, it)",
            "ex": "He has one brother.",
            "exVi": "Anh ấy có một anh trai.",
            "more": "Là dạng biến đổi của **have** khi chủ ngữ là **he / she / it** hoặc 1 người."
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d5-phat-am",
        "title": "Luyện phát âm: /ɪ/ ngắn vs /iː/ dài & câu ngắn",
        "note": "Đọc từng cặp từ thật rõ độ ngắn (/ɪ/) và độ dài (/iː/). Ở 5 câu cuối, chú ý bật âm cuối /z/, /s/ và kéo dài /iː/ ở các từ he, she, three, teacher, colleague.",
        "items": [
          {
            "text": "live, leave",
            "ipa": "lɪv liːv",
            "vi": "sống — rời đi"
          },
          {
            "text": "ship, sheep",
            "ipa": "ʃɪp ʃiːp",
            "vi": "con tàu — con cừu"
          },
          {
            "text": "sit, seat",
            "ipa": "sɪt siːt",
            "vi": "ngồi — chỗ ngồi"
          },
          {
            "text": "fill, feel",
            "ipa": "fɪl fiːl",
            "vi": "điền, làm đầy — cảm thấy"
          },
          {
            "text": "hit, heat",
            "ipa": "hɪt hiːt",
            "vi": "đánh — nhiệt, hơi nóng"
          },
          {
            "text": "This is my sister.",
            "ipa": "ðɪs ɪz maɪ sɪstə",
            "vi": "Đây là chị/em gái tôi."
          },
          {
            "text": "He has three brothers.",
            "ipa": "hiː hæz θriː brʌðəz",
            "vi": "Anh ấy có ba người anh/em trai."
          },
          {
            "text": "She is a teacher.",
            "ipa": "ʃiː ɪz ə tiːtʃə",
            "vi": "Cô ấy là một giáo viên."
          },
          {
            "text": "He is my colleague.",
            "ipa": "hiː ɪz maɪ kɒliːɡ",
            "vi": "Anh ấy là đồng nghiệp của tôi."
          },
          {
            "text": "We are a family of four.",
            "ipa": "wiː ɑː ə fæməli ɒv fɔː",
            "vi": "Chúng tôi là một gia đình bốn người."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d5-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: Giới thiệu gia đình",
    "goal": "Dùng đúng tính từ sở hữu (my, your, his, her, our, their, its) và động từ have / has để giới thiệu từng người trong gia đình.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài học",
        "items": [
          "Hiểu và dùng đúng 7 **tính từ sở hữu**: **my, your, his, her, our, their, its**.",
          "Chia đúng động từ **have / has** (có) theo chủ ngữ.",
          "Học thuộc 2 câu hỏi thông dụng về gia đình: **How many people are there in your family?** và **Do you have any brothers or sisters?**.",
          "Nghe hiểu một bạn sinh viên FPT giới thiệu gia đình và luyện ghép, dịch câu."
        ]
      },
      {
        "t": "h",
        "text": "1. Tính từ sở hữu (Possessive Adjectives) — nói \"của ai\""
      },
      {
        "t": "p",
        "text": "**Tính từ sở hữu** là từ đứng ==ngay trước danh từ== để cho biết người hoặc vật đó **của ai** (ví dụ: bố của tôi = **my father**, tên của cô ấy = **her name**). Ngày 1 bạn đã quen **my** và **your**; hôm nay ta học đủ cả 7 từ:"
      },
      {
        "t": "table",
        "head": [
          "Đại từ chủ ngữ",
          "Tính từ sở hữu",
          "Nghĩa",
          "Ví dụ"
        ],
        "rows": [
          [
            "**I** (tôi)",
            "**my** /maɪ/",
            "của tôi",
            "my father (bố tôi)"
          ],
          [
            "**you** (bạn / các bạn)",
            "**your** /jɔː/",
            "của bạn",
            "your sister (chị/em gái bạn)"
          ],
          [
            "**he** (anh ấy / ông ấy)",
            "**his** /hɪz/",
            "của anh ấy",
            "his name (tên anh ấy)"
          ],
          [
            "**she** (cô ấy / chị ấy)",
            "**her** /hɜː/",
            "của cô ấy",
            "her brother (anh/em trai cô ấy)"
          ],
          [
            "**it** (nó — vật/công ty)",
            "**its** /ɪts/",
            "của nó",
            "its name (tên của nó)"
          ],
          [
            "**we** (chúng tôi)",
            "**our** /aʊə/",
            "của chúng tôi",
            "our company (công ty chúng tôi)"
          ],
          [
            "**they** (họ)",
            "**their** /ðeə/",
            "của họ",
            "their son (con trai của họ)"
          ]
        ]
      },
      {
        "t": "note",
        "title": "3 lỗi sai người Việt cực kỳ hay nhầm",
        "items": [
          "Dùng đại từ chủ ngữ thay cho tính từ sở hữu: ~~she brother~~ → **her brother**; ~~He name is Nam.~~ → **His name is Nam.**",
          "Nhầm giới tính giữa **his** (nam) và **her** (nữ). Người Việt rất hay nói **his** cho cả mẹ hoặc chị gái! Hãy luôn dừng 1 giây kiểm tra: người sở hữu là nam → **his**, là nữ → **her**.",
          "Nhầm **its** (của nó, không có dấu nháy) với **it's** (= **it is**, nó là). Ví dụ: **It's** a big company. **Its** name is FPT Software."
        ]
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "my / your / his / her / our / their / its + N",
            "vi": "Nói người hoặc vật thuộc về ai (tính từ sở hữu luôn đứng TRƯỚC danh từ N)",
            "examples": [
              {
                "en": "This is my mother. Her name is Lan. She's a teacher.",
                "vi": "Đây là mẹ tôi. Tên mẹ tôi là Lan. Mẹ tôi là giáo viên."
              },
              {
                "en": "This is my brother. His name is Nam.",
                "vi": "Đây là anh trai tôi. Tên anh ấy là Nam."
              },
              {
                "en": "Their daughter is five years old.",
                "vi": "Con gái của họ năm tuổi."
              }
            ]
          },
          {
            "formula": "S (I / you / we / they) + have + N",
            "vi": "Nói \"có...\" với chủ ngữ I, you, we, they (hoặc 2 người trở lên)",
            "examples": [
              {
                "en": "I have one brother and two sisters.",
                "vi": "Tôi có một anh trai và hai em gái."
              },
              {
                "en": "We have a big family.",
                "vi": "Chúng tôi có một gia đình đông người."
              },
              {
                "en": "They have two sons.",
                "vi": "Họ có hai người con trai."
              }
            ]
          },
          {
            "formula": "S (he / she / it) + has + N",
            "vi": "Nói \"có...\" với chủ ngữ he, she, it (hoặc 1 người như my sister, Minh)",
            "examples": [
              {
                "en": "She has a son.",
                "vi": "Cô ấy có một người con trai."
              },
              {
                "en": "He has three brothers.",
                "vi": "Anh ấy có ba người anh/em trai."
              },
              {
                "en": "My colleague has a wife and a daughter.",
                "vi": "Đồng nghiệp tôi có một người vợ và một cô con gái."
              }
            ]
          },
          {
            "formula": "How many people are there in your family? — There are + số + people in my family. / We are a family of + số.",
            "vi": "Hỏi & trả lời gia đình có mấy người (tạm học thuộc cả cụm \"there are\" = có; mẫu there is / there are sẽ học kỹ ở bài sau)",
            "examples": [
              {
                "en": "How many people are there in your family?",
                "vi": "Gia đình bạn có bao nhiêu người?"
              },
              {
                "en": "There are four people in my family.",
                "vi": "Gia đình tôi có bốn người."
              },
              {
                "en": "We are a family of four.",
                "vi": "Chúng tôi là một gia đình bốn người."
              }
            ]
          },
          {
            "formula": "Do you have any brothers or sisters? — Yes, I do. / No, I don't. I'm an only child.",
            "vi": "Hỏi có anh chị em không (tạm học thuộc cả cụm; cách dùng do / does sẽ học kỹ ở các ngày sau)",
            "examples": [
              {
                "en": "Do you have any brothers or sisters?",
                "vi": "Bạn có anh chị em nào không?"
              },
              {
                "en": "Yes, I do. I have one sister.",
                "vi": "Có, mình có. Mình có một em gái."
              },
              {
                "en": "No, I don't. I'm an only child.",
                "vi": "Không, mình không có. Mình là con một."
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "I / You / We / They + have   |   He / She / It + has   |   Tính từ sở hữu + N",
        "vi": "Nhớ 3 quy tắc vàng: (1) **have** đi với I/you/we/they, **has** đi với he/she/it (và 1 người). (2) Luôn đặt tính từ sở hữu trước danh từ (~~She name~~ → **Her name**). (3) Danh từ từ 2 trở lên thêm **-s** (**two brothers**, **three sisters**), riêng **people** đã là số nhiều nên không thêm s (**four people**). Và ĐỪNG dùng **have** để nói tuổi (~~I have 20 years old~~ → **I'm twenty years old.**)."
      },
      {
        "t": "dialogue",
        "title": "Hội thoại: Xem ảnh gia đình trên điện thoại với đồng nghiệp",
        "lines": [
          {
            "who": "Trang",
            "role": "a",
            "text": "Is this your family, Minh?",
            "vi": "Đây là gia đình em à, Minh?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Yes, it is. There are four people in my family.",
            "vi": "Vâng, đúng rồi ạ. Gia đình em có bốn người."
          },
          {
            "who": "Trang",
            "role": "a",
            "text": "Is this your father?",
            "vi": "Đây là bố em phải không?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Yes. His name is Tuan. He's an engineer.",
            "vi": "Vâng. Tên bố em là Tuấn. Bố em là kỹ sư."
          },
          {
            "who": "Trang",
            "role": "a",
            "text": "And your mother?",
            "vi": "Thế còn mẹ em?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Her name is Lan. She's a teacher. And this is my sister, Mai. She's sixteen years old.",
            "vi": "Tên mẹ em là Lan. Mẹ em là giáo viên. Còn đây là em gái em, Mai. Em ấy mười sáu tuổi."
          },
          {
            "who": "Trang",
            "role": "a",
            "text": "Do you have any brothers?",
            "vi": "Em có anh hay em trai không?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "No, I don't. How many people are there in your family, Trang?",
            "vi": "Dạ không ạ. Gia đình chị có mấy người vậy, chị Trang?"
          },
          {
            "who": "Trang",
            "role": "a",
            "text": "We are a family of three. I have a husband and a son. His name is Khoa, and he's six years old.",
            "vi": "Nhà chị có ba người. Chị có chồng và một con trai. Tên bé là Khoa, bé sáu tuổi."
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "You have a beautiful family!",
            "vi": "Chị có một gia đình thật đẹp ạ!"
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d5-nghe",
        "title": "Bài nghe: Linh giới thiệu gia đình ở Đà Nẵng",
        "note": "Nghe lần 1 không nhìn chữ để nắm ý chính (mấy người, tên, tuổi, nghề từng người), sau đó làm 5 câu trắc nghiệm bên dưới.",
        "lines": [
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "Hello! My name is Linh, and I'm nineteen years old.",
            "vi": "Xin chào! Tên mình là Linh, mình mười chín tuổi."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "I'm a second-year IT student at FPT University.",
            "vi": "Mình là sinh viên CNTT năm hai tại Đại học FPT."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "There are five people in my family. We live in Da Nang.",
            "vi": "Gia đình mình có năm người. Chúng mình sống ở Đà Nẵng."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "My father is a software engineer. His name is Hung.",
            "vi": "Bố mình là kỹ sư phần mềm. Tên bố mình là Hùng."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "My mother is an English teacher. Her name is Hoa.",
            "vi": "Mẹ mình là giáo viên tiếng Anh. Tên mẹ mình là Hoa."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "I have one brother and one sister.",
            "vi": "Mình có một anh trai và một em gái."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "My brother is twenty years old. His name is Duc, and he's an intern at a software company.",
            "vi": "Anh trai mình hai mươi tuổi. Tên anh ấy là Đức, và anh ấy là thực tập sinh tại một công ty phần mềm."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "My sister is fourteen years old. Her name is Nhi, and she's a student.",
            "vi": "Em gái mình mười bốn tuổi. Tên em ấy là Nhi, và em ấy là học sinh."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d5-nghe-hieu",
        "title": "Nghe hiểu: Gia đình của Linh",
        "items": [
          {
            "q": "Gia đình của Linh có bao nhiêu người?",
            "options": [
              "3 người",
              "4 người",
              "5 người",
              "6 người"
            ],
            "correct": 2,
            "why": "Linh nói: \"There are five people in my family.\" (Gia đình mình có năm người)."
          },
          {
            "q": "Bố của Linh (chú Hùng) làm nghề gì?",
            "options": [
              "Giáo viên tiếng Anh",
              "Kỹ sư phần mềm",
              "Kiểm thử viên (tester)",
              "Thực tập sinh"
            ],
            "correct": 1,
            "why": "Linh nói: \"My father is a software engineer. His name is Hung.\""
          },
          {
            "q": "Mẹ của Linh (cô Hoa) làm nghề gì?",
            "options": [
              "Giáo viên tiếng Anh",
              "Kỹ sư phần mềm",
              "Lập trình viên",
              "Sinh viên CNTT"
            ],
            "correct": 0,
            "why": "Linh nói: \"My mother is an English teacher. Her name is Hoa.\""
          },
          {
            "q": "Anh trai của Linh (Đức) bao nhiêu tuổi và đang làm gì?",
            "options": [
              "19 tuổi, sinh viên năm hai",
              "20 tuổi, thực tập sinh tại công ty phần mềm",
              "14 tuổi, học sinh",
              "20 tuổi, giáo viên tiếng Anh"
            ],
            "correct": 1,
            "why": "Linh nói: \"My brother is twenty years old. His name is Duc, and he's an intern at a software company.\""
          },
          {
            "q": "Em gái của Linh (Nhi) bao nhiêu tuổi?",
            "options": [
              "12 tuổi",
              "14 tuổi",
              "16 tuổi",
              "19 tuổi"
            ],
            "correct": 1,
            "why": "Linh nói: \"My sister is fourteen years old.\" (fourteen = 14)."
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d5-ghep",
        "title": "Ghép từ thành câu đúng",
        "items": [
          {
            "vi": "Tên của anh ấy là Nam.",
            "chips": [
              "name",
              "He",
              "His",
              "are",
              "Nam.",
              "is"
            ],
            "answer": [
              "His",
              "name",
              "is",
              "Nam."
            ]
          },
          {
            "vi": "Tôi có một anh trai và hai em gái.",
            "chips": [
              "brother",
              "two",
              "have",
              "I",
              "sisters.",
              "and",
              "has",
              "one"
            ],
            "answer": [
              "I",
              "have",
              "one",
              "brother",
              "and",
              "two",
              "sisters."
            ]
          },
          {
            "vi": "Cô ấy có một người con trai.",
            "chips": [
              "son.",
              "have",
              "She",
              "Her",
              "a",
              "has"
            ],
            "answer": [
              "She",
              "has",
              "a",
              "son."
            ]
          },
          {
            "vi": "Gia đình tôi có bốn người.",
            "chips": [
              "people",
              "are",
              "four",
              "my",
              "There",
              "is",
              "family.",
              "in"
            ],
            "answer": [
              "There",
              "are",
              "four",
              "people",
              "in",
              "my",
              "family."
            ]
          },
          {
            "vi": "Bạn có anh chị em nào không?",
            "chips": [
              "any",
              "have",
              "sisters?",
              "you",
              "Do",
              "brothers",
              "has",
              "or"
            ],
            "answer": [
              "Do",
              "you",
              "have",
              "any",
              "brothers",
              "or",
              "sisters?"
            ]
          },
          {
            "vi": "Anh trai của cô ấy là một lập trình viên.",
            "chips": [
              "developer.",
              "She",
              "brother",
              "a",
              "Her",
              "an",
              "is"
            ],
            "answer": [
              "Her",
              "brother",
              "is",
              "a",
              "developer."
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d5-dich",
        "title": "Dịch Việt → Anh",
        "kind": "translate",
        "grammar": "Tính từ sở hữu (my/his/her/their) và động từ have / has",
        "items": [
          {
            "q": "Tôi là con một.",
            "answers": [
              "I'm an only child.",
              "I am an only child."
            ],
            "hint": "Dùng an only child"
          },
          {
            "q": "Đây là em gái tôi. Tên em ấy là Mai.",
            "answers": [
              "This is my sister. Her name is Mai.",
              "This is my sister. Her name's Mai."
            ],
            "hint": "Dùng This is... và Her name is..."
          },
          {
            "q": "Anh ấy có ba người anh trai.",
            "answers": [
              "He has three brothers.",
              "He has 3 brothers."
            ],
            "hint": "Đi với He dùng has; từ 2 trở lên thêm -s vào brother"
          },
          {
            "q": "Gia đình bạn có mấy người?",
            "answers": [
              "How many people are there in your family?"
            ],
            "hint": "Mẫu câu: How many people are there in...?"
          },
          {
            "q": "Con gái của họ năm tuổi.",
            "answers": [
              "Their daughter is five years old.",
              "Their daughter is five.",
              "Their daughter is 5 years old.",
              "Their daughter is 5.",
              "Their daughter's five years old.",
              "Their daughter's five.",
              "Their daughter's 5 years old.",
              "Their daughter's 5."
            ],
            "hint": "Của họ = Their; con gái = daughter"
          }
        ]
      }
    ]
  },
  {
    "id": "a0d5-noi",
    "kind": "speaking",
    "title": "Nói: Giới thiệu gia đình của bạn",
    "goal": "Tự nói trôi chảy 4–6 câu giới thiệu gia đình mình (số người, bố mẹ, anh chị em) khi trò chuyện với bạn học hoặc đồng nghiệp.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Chuẩn bị trước khi nói",
        "items": [
          "Đọc to đoạn giới thiệu mẫu 4–6 câu để quen nhịp miệng.",
          "Áp dụng công thức 3 bước: ==số người== → ==bố mẹ== → ==anh chị em==.",
          "Trả lời 6 câu hỏi ngắn về gia đình bạn với giọng to, rõ."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "There are four people in my family.",
            "vi": "Gia đình tôi có bốn người."
          },
          {
            "en": "My father is an engineer. His name is Hung.",
            "vi": "Bố tôi là kỹ sư. Tên bố tôi là Hùng."
          },
          {
            "en": "My mother is a teacher. Her name is Lan.",
            "vi": "Mẹ tôi là giáo viên. Tên mẹ tôi là Lan."
          },
          {
            "en": "I have one sister. She's sixteen years old.",
            "vi": "Tôi có một em gái. Em ấy mười sáu tuổi."
          },
          {
            "en": "She is a student. We live in Hanoi.",
            "vi": "Em ấy là học sinh. Chúng tôi sống ở Hà Nội."
          },
          {
            "en": "I'm an only child. We are a family of three.",
            "vi": "(Nếu bạn là con một) Tôi là con một. Nhà chúng tôi có ba người."
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo để dám nói tự tin dù mới học Ngày 5",
        "items": [
          "**Nói câu thật ngắn**: mỗi ý chỉ cần 1 câu 4–6 từ (như \"My mother is a teacher.\") rồi nghỉ lấy hơi, đừng cố ghép câu dài dễ vấp.",
          "**Tự nhắc 1 giây trước khi mở miệng**: bố/anh trai → **His**, mẹ/chị gái → **Her**; nói về mình → **I have**, nói về một người khác → **He/She has**.",
          "**Nói to hơn bình thường một chút**: giọng nhỏ khiến bạn tự thấy ngại và nuốt âm cuối (/s/, /z/, /v/). Nói rõ ràng giúp tai bạn tự nghe và sửa ngay.",
          "Khi cần nói về nghề chưa học tiếng Anh (ví dụ nghề của bố mẹ), bạn cứ tạm dùng một nghề đã học ở Ngày 4 (**engineer, developer, tester, teacher, student**) để luyện trơn miệng trước!"
        ]
      },
      {
        "t": "speak",
        "id": "a0d5-luyen-noi",
        "part": "1",
        "questions": [
          "How many people are there in your family?",
          "Is your family big?",
          "Do you have any brothers or sisters?",
          "Are you an only child?",
          "Is your mother a teacher?",
          "Is your friend an IT student?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d5-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 5",
    "goal": "Củng cố tính từ sở hữu, have / has, âm /ɪ/ – /iː/ và ôn tập kiến thức Ngày 1–4 qua 25 câu luyện tập tổng hợp.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Cấu trúc bài tập (25 câu)",
        "items": [
          "8 câu điền từ: luyện **his / her / their**, **have / has** và ôn **a / an**, **to be**.",
          "6 câu trắc nghiệm: phân biệt **/ɪ/ – /iː/**, chọn câu đúng và tránh bẫy sai tuổi (Ngày 2) và **a / an** (Ngày 4).",
          "5 câu nghe chép: đánh vần tên, số điện thoại (ôn Ngày 1–2) và từ/câu mới Ngày 5.",
          "6 câu dịch Việt → Anh tổng hợp cả Ngày 1–5."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d5-bt-dien",
        "title": "Điền từ vào chỗ trống (8 câu)",
        "kind": "fill",
        "grammar": "Tính từ sở hữu, have / has & ôn tập a / an, to be",
        "items": [
          {
            "q": "This is my father. ___ name is Tuan.",
            "answers": [
              "His"
            ],
            "hint": "Của bố (nam)"
          },
          {
            "q": "This is my mother. ___ name is Hoa.",
            "answers": [
              "Her"
            ],
            "hint": "Của mẹ (nữ)"
          },
          {
            "q": "I ___ one brother and one sister.",
            "answers": [
              "have"
            ],
            "hint": "Đi với I dùng have hay has?"
          },
          {
            "q": "My colleague ___ a daughter.",
            "answers": [
              "has"
            ],
            "hint": "My colleague là 1 người (tương đương he / she)"
          },
          {
            "q": "They have a son. ___ son is five years old.",
            "answers": [
              "Their"
            ],
            "hint": "Tính từ sở hữu của They (của họ)"
          },
          {
            "q": "My brother is ___ engineer.",
            "answers": [
              "an"
            ],
            "hint": "Ôn Ngày 4: engineer bắt đầu bằng âm nguyên âm /e/"
          },
          {
            "q": "We ___ from Vietnam.",
            "answers": [
              "are"
            ],
            "hint": "Ôn Ngày 3: động từ to be đi với We"
          },
          {
            "q": "How old ___ you? — I'm twenty years old.",
            "answers": [
              "are"
            ],
            "hint": "Ôn Ngày 2–3: động từ to be đi với you"
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d5-bt-trac-nghiem",
        "title": "Trắc nghiệm nhanh (6 câu)",
        "items": [
          {
            "q": "Từ nào dưới đây có âm /iː/ dài (căng, kéo khoé miệng như cười)?",
            "options": [
              "live",
              "sister",
              "people",
              "his"
            ],
            "correct": 2,
            "why": "**people** đọc là /ˈpiːpl/ (âm /iː/ dài). Ba từ còn lại đều có âm /ɪ/ ngắn: live /lɪv/, sister /ˈsɪstə/, his /hɪz/."
          },
          {
            "q": "Chọn câu ĐÚNG để nói tên em gái của bạn:",
            "options": [
              "She name is Mai.",
              "His name is Mai.",
              "Her name is Mai.",
              "He name is Mai."
            ],
            "correct": 2,
            "why": "Mai là nữ nên dùng tính từ sở hữu **Her** (của cô ấy). Không dùng đại từ ~~She name~~ và không nhầm sang ~~His~~ (dùng cho nam)."
          },
          {
            "q": "Chọn câu ĐÚNG với động từ have / has:",
            "options": [
              "He have two sisters.",
              "She has a son.",
              "They has three brothers.",
              "I has a big family."
            ],
            "correct": 1,
            "why": "Đi với **he / she / it** dùng **has** → **She has a son.** Các chủ ngữ **I / you / we / they** dùng **have**."
          },
          {
            "q": "Chọn câu ĐÚNG (ôn Ngày 4 — mạo từ a / an):",
            "options": [
              "I'm a IT student.",
              "She is an teacher.",
              "He is an intern.",
              "I study IT at an university."
            ],
            "correct": 2,
            "why": "**intern** bắt đầu bằng âm nguyên âm /ɪ/ nên dùng **an intern**. Lưu ý: **an IT student** (/aɪ/), **a teacher** (/t/), **a university** (/j/)."
          },
          {
            "q": "Cách nói \"Tôi 20 tuổi\" nào ĐÚNG (ôn Ngày 2)?",
            "options": [
              "I have twenty years old.",
              "I'm twenty years old.",
              "I has twenty years old.",
              "My age are twenty."
            ],
            "correct": 1,
            "why": "Tiếng Anh dùng **to be** để nói tuổi (**I'm twenty years old.**), KHÔNG dùng ~~I have twenty years old~~ dù hôm nay học động từ **have**."
          },
          {
            "q": "Trả lời phủ định đúng cho câu hỏi \"Are you a tester?\" (ôn Ngày 3):",
            "options": [
              "No, I amn't.",
              "No, I isn't.",
              "No, I'm not.",
              "No, I don't."
            ],
            "correct": 2,
            "why": "Câu hỏi bắt đầu bằng **Are you...?** thì trả lời phủ định là **No, I'm not.**"
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d5-bt-nghe-chep",
        "title": "Nghe chép (5 mục)",
        "items": [
          {
            "label": "Đánh vần tên đồng nghiệp (ôn Ngày 1)",
            "spell": "T, R, A, N, G",
            "answer": "TRANG",
            "alt": [
              "Trang",
              "trang"
            ]
          },
          {
            "label": "Số điện thoại của anh trai (ôn Ngày 2)",
            "spell": "oh nine one two, double three, four five, six seven",
            "answer": "0912334567",
            "alt": [
              "0912 334 567",
              "0912 33 45 67"
            ]
          },
          {
            "label": "Đánh vần từ \"đồng nghiệp\"",
            "spell": "C, O, L, L, E, A, G, U, E",
            "answer": "colleague",
            "alt": [
              "COLLEAGUE",
              "Colleague"
            ]
          },
          {
            "label": "Đánh vần từ \"con gái\"",
            "spell": "D, A, U, G, H, T, E, R",
            "answer": "daughter",
            "alt": [
              "DAUGHTER",
              "Daughter"
            ]
          },
          {
            "label": "Chép lại câu ngắn",
            "spell": "She has two brothers.",
            "answer": "She has two brothers.",
            "alt": [
              "She has 2 brothers.",
              "She has two brothers"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d5-bt-dich",
        "title": "Dịch Việt → Anh tổng hợp (6 câu)",
        "kind": "translate",
        "grammar": "Tổng hợp Ngày 1–5",
        "items": [
          {
            "q": "Bố của tôi là một kỹ sư phần mềm.",
            "answers": [
              "My father is a software engineer.",
              "My father's a software engineer."
            ],
            "hint": "kỹ sư phần mềm = a software engineer"
          },
          {
            "q": "Chị ấy có chồng và một cô con gái.",
            "answers": [
              "She has a husband and a daughter.",
              "She has a husband and one daughter."
            ],
            "hint": "có chồng = has a husband; con gái = daughter"
          },
          {
            "q": "Đồng nghiệp của tôi có hai người anh trai.",
            "answers": [
              "My colleague has two brothers.",
              "My colleague has 2 brothers."
            ],
            "hint": "đồng nghiệp = colleague; 1 người nên dùng has"
          },
          {
            "q": "Tôi đến từ Việt Nam và tôi sống ở Hà Nội. (ôn Ngày 3)",
            "answers": [
              "I'm from Vietnam and I live in Hanoi.",
              "I am from Vietnam and I live in Hanoi.",
              "I'm from Vietnam, and I live in Hanoi.",
              "I am from Vietnam, and I live in Hanoi."
            ],
            "hint": "Dùng from và live in"
          },
          {
            "q": "Tôi là sinh viên năm hai và tôi muốn trở thành lập trình viên. (ôn Ngày 4)",
            "answers": [
              "I'm a second-year student and I want to be a developer.",
              "I am a second-year student and I want to be a developer.",
              "I'm a second-year student, and I want to be a developer.",
              "I am a second-year student, and I want to be a developer."
            ],
            "hint": "sinh viên năm hai = a second-year student; muốn trở thành = want to be"
          },
          {
            "q": "Rất vui được gặp bạn. Tôi hai mươi tuổi. (ôn Ngày 1–2)",
            "answers": [
              "Nice to meet you. I'm twenty years old.",
              "Nice to meet you. I am twenty years old.",
              "Nice to meet you. I'm twenty.",
              "Nice to meet you. I am twenty.",
              "Nice to meet you. I'm 20 years old.",
              "Nice to meet you. I am 20 years old.",
              "Nice to meet you. I'm 20.",
              "Nice to meet you. I am 20."
            ],
            "hint": "Dùng Nice to meet you và I'm + tuổi"
          }
        ]
      }
    ]
  }
];
