/**
 * Tiếng Anh Nền tảng A0 — Ngày 4. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_4: Lesson[] = [
  {
    "id": "a0d4-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: /s/ và /ʃ/",
    "goal": "Phân biệt, phát âm chuẩn hai âm /s/ – /ʃ/ và dùng được 16 từ vựng về nghề nghiệp CNTT, trường đại học.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài học",
        "items": [
          "Phát âm đúng cặp âm dễ nhầm **/s/** (môi bẹt) và **/ʃ/** (môi chu tròn).",
          "Không đọc **/ʃ/** thành chữ 's' hay 'x' tiếng Việt và không nuốt âm cuối **/ʃ/** trong từ **English**.",
          "Thuộc mặt chữ, phiên âm và nghĩa của **16 từ vựng** ngành IT và đại học.",
          "Luyện đọc thành tiếng 10 dòng từ cặp và câu giới thiệu nghề nghiệp."
        ]
      },
      {
        "t": "h",
        "text": "1. Phát âm trọng tâm: /s/ và /ʃ/"
      },
      {
        "t": "p",
        "text": "Đây đều là hai ==âm vô thanh== (khi phát âm, cổ họng không rung — chỉ có luồng hơi đi qua miệng). Điểm khác biệt nằm ở **dáng môi** và **vị trí lưỡi**:"
      },
      {
        "t": "table",
        "head": [
          "Âm",
          "Khẩu hình miệng",
          "Cách đọc dễ nhớ",
          "Từ ví dụ"
        ],
        "rows": [
          [
            "**/s/**",
            "Đầu lưỡi đặt gần lợi trên, **môi bẹt** sang hai bên (như đang cười nhẹ), xì hơi thẳng qua kẽ răng.",
            "Hơi mảnh, sắc, giống âm 'x' nhẹ khi xì hơi.",
            "see (/siː/), six (/sɪks/), student (/ˈstjuːdnt/), study (/ˈstʌdi/), say (/seɪ/), class (/klɑːs/)"
          ],
          [
            "**/ʃ/**",
            "Lưỡi lùi lại phía sau một chút, **môi chu tròn** đẩy ra trước, luồng hơi rộng và dày hơn.",
            "Giống tiếng **'suỵt!'** khi ra hiệu giữ im lặng.",
            "she (/ʃiː/), show (/ʃəʊ/), shop (/ʃɒp/), English (/ˈɪŋɡlɪʃ/), information (/ˌɪnfəˈmeɪʃn/), ship (/ʃɪp/)"
          ]
        ]
      },
      {
        "t": "h",
        "text": "2. Bảng cặp từ tối thiểu (đổi /s/ thành /ʃ/ là đổi nghĩa)"
      },
      {
        "t": "table",
        "head": [
          "Âm /s/ (môi bẹt)",
          "Nghĩa",
          "Âm /ʃ/ (môi chu tròn)",
          "Nghĩa"
        ],
        "rows": [
          [
            "**see** /siː/",
            "nhìn thấy",
            "**she** /ʃiː/",
            "cô ấy"
          ],
          [
            "**sea** /siː/",
            "biển",
            "**she** /ʃiː/",
            "cô ấy"
          ],
          [
            "**sip** /sɪp/",
            "nhấp (một ngụm nhỏ)",
            "**ship** /ʃɪp/",
            "con tàu"
          ],
          [
            "**so** /səʊ/",
            "vì vậy",
            "**show** /ʃəʊ/",
            "chỉ ra / chương trình"
          ],
          [
            "**same** /seɪm/",
            "giống nhau",
            "**shame** /ʃeɪm/",
            "đáng tiếc / xấu hổ"
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi phát âm người Việt hay sai",
        "items": [
          "Đọc **/ʃ/** thành 's' hoặc 'x' tiếng Việt do **không chu môi**: ~~she đọc như 'xi'~~ → người nghe nhầm thành **see** (nhìn thấy). Hãy chu môi tròn ra trước như đang nói 'suỵt!'.",
          "Quên âm cuối **/ʃ/** trong từ **English**: ~~đọc cụt thành 'Ing-lít' hoặc 'Ing-lịt'~~ → phải đẩy hơi chu môi ở cuối: **/ˈɪŋɡlɪʃ/**.",
          "Đọc thiếu âm **/t/** đầu hoặc cuối của **student**: ~~đọc thành 'xì-tu-đần'~~ → giữ hơi /s/ ngắn rồi bật rõ /t/: **/ˈstjuːdnt/**."
        ]
      },
      {
        "t": "h",
        "text": "3. Từ vựng Ngày 4: Đại học & nghề nghiệp IT"
      },
      {
        "t": "p",
        "text": "Ký hiệu loại từ trong ngoặc: **n** = ==danh từ== (tên người, vật, nghề), **v** = ==động từ== (từ chỉ hành động), **adj** = ==tính từ== (từ chỉ đặc điểm/thứ tự), **prep** = ==giới từ== (từ chỉ nơi chốn như 'tại, ở')."
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "student",
            "pos": "n",
            "ipa": "/ˈstjuːdnt/",
            "vi": "sinh viên, học sinh",
            "ex": "I am a student.",
            "exVi": "Tôi là một sinh viên.",
            "more": "Đã gặp ở Ngày 2; hôm nay chú ý âm đầu **/s/** và âm cuối **/t/**."
          },
          {
            "w": "study",
            "pos": "v",
            "ipa": "/ˈstʌdi/",
            "vi": "học (chuyên ngành, môn học)",
            "ex": "I study IT.",
            "exVi": "Tôi học CNTT.",
            "more": "Môi bẹt ở âm đầu **/s/**, không đọc ~~xì-ta-đi~~."
          },
          {
            "w": "university",
            "pos": "n",
            "ipa": "/ˌjuːnɪˈvɜːsəti/",
            "vi": "trường đại học",
            "ex": "FPT University is big.",
            "exVi": "Đại học FPT rất lớn.",
            "more": "Nhấn trọng âm ở âm tiết thứ ba (**-VER-**); bắt đầu bằng âm **/juː/**."
          },
          {
            "w": "IT",
            "pos": "n",
            "ipa": "/ˌaɪ ˈtiː/",
            "vi": "công nghệ thông tin (CNTT)",
            "ex": "I study IT.",
            "exVi": "Tôi học CNTT.",
            "more": "Viết tắt của ==Information Technology== /ˌɪnfəˈmeɪʃn tekˈnɒlədʒi/ (chú ý âm **/ʃ/** trong **information**)."
          },
          {
            "w": "software",
            "pos": "n",
            "ipa": "/ˈsɒftweə/",
            "vi": "phần mềm",
            "ex": "It is a software company.",
            "exVi": "Đó là một công ty phần mềm.",
            "more": "Nhấn âm đầu **SOFT-**, mở âm **/s/** gọn."
          },
          {
            "w": "engineer",
            "pos": "n",
            "ipa": "/ˌendʒɪˈnɪə/",
            "vi": "kỹ sư",
            "ex": "She is a software engineer.",
            "exVi": "Cô ấy là một kỹ sư phần mềm.",
            "more": "Nhấn trọng âm ở âm tiết cuối (**-NEER**)."
          },
          {
            "w": "developer",
            "pos": "n",
            "ipa": "/dɪˈveləpə/",
            "vi": "lập trình viên, người phát triển phần mềm",
            "ex": "I want to be a developer.",
            "exVi": "Tôi muốn trở thành một lập trình viên.",
            "more": "Nhấn âm tiết thứ hai (**-VEL-**), không đọc ~~đê-vê-lốp-pơ~~."
          },
          {
            "w": "tester",
            "pos": "n",
            "ipa": "/ˈtestə/",
            "vi": "kiểm thử viên (người kiểm tra lỗi phần mềm)",
            "ex": "He is a tester.",
            "exVi": "Anh ấy là một kiểm thử viên."
          },
          {
            "w": "teacher",
            "pos": "n",
            "ipa": "/ˈtiːtʃə/",
            "vi": "giáo viên, giảng viên",
            "ex": "My mother is a teacher.",
            "exVi": "Mẹ tôi là một giáo viên."
          },
          {
            "w": "job",
            "pos": "n",
            "ipa": "/dʒɒb/",
            "vi": "công việc, nghề nghiệp",
            "ex": "What's your job?",
            "exVi": "Nghề nghiệp của bạn là gì?"
          },
          {
            "w": "company",
            "pos": "n",
            "ipa": "/ˈkʌmpəni/",
            "vi": "công ty",
            "ex": "This is a big company.",
            "exVi": "Đây là một công ty lớn.",
            "more": "Đọc 3 âm tiết gọn **/ˈkʌm-pə-ni/**, không đọc ~~com-pa-ni~~."
          },
          {
            "w": "intern",
            "pos": "n",
            "ipa": "/ˈɪntɜːn/",
            "vi": "thực tập sinh",
            "ex": "I am an intern.",
            "exVi": "Tôi là một thực tập sinh.",
            "more": "Từ khóa quan trọng nhất khi sinh viên IT đi xin thực tập."
          },
          {
            "w": "first-year / second-year / third-year",
            "pos": "adj",
            "ipa": "/ˌfɜːst ˈjɪə/ · /ˌsekənd ˈjɪə/ · /ˌθɜːd ˈjɪə/",
            "vi": "năm nhất / năm hai / năm ba",
            "ex": "I am a second-year student.",
            "exVi": "Tôi là sinh viên năm hai.",
            "more": "Đứng trước **student**: **first-year student** (sinh viên năm nhất), **second-year student** (sinh viên năm hai), **third-year student** (sinh viên năm ba). Chú ý âm **/θ/** trong **third**."
          },
          {
            "w": "want to be",
            "pos": "v",
            "ipa": "/ˈwɒnt tə biː/",
            "vi": "muốn trở thành",
            "ex": "I want to be an engineer.",
            "exVi": "Tôi muốn trở thành một kỹ sư."
          },
          {
            "w": "English",
            "pos": "n",
            "ipa": "/ˈɪŋɡlɪʃ/",
            "vi": "tiếng Anh",
            "ex": "I study English.",
            "exVi": "Tôi học tiếng Anh.",
            "more": "Luôn viết hoa chữ **E** và chu môi tròn ở âm cuối **/ʃ/**."
          },
          {
            "w": "at",
            "pos": "prep",
            "ipa": "/æt/",
            "vi": "tại, ở (trường học, công ty)",
            "ex": "I study at FPT University.",
            "exVi": "Tôi học tại Đại học FPT."
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d4-phat-am",
        "title": "Luyện đọc cùng máy: /s/ và /ʃ/",
        "note": "Đọc to và rõ từng cặp từ rồi sang câu dài. Chú ý bẹt môi khi đọc /s/ và chu tròn môi khi đọc /ʃ/.",
        "items": [
          {
            "text": "see, she",
            "ipa": "siː ʃiː",
            "vi": "nhìn thấy — cô ấy"
          },
          {
            "text": "sip, ship",
            "ipa": "sɪp ʃɪp",
            "vi": "nhấp ngụm nhỏ — con tàu"
          },
          {
            "text": "so, show",
            "ipa": "səʊ ʃəʊ",
            "vi": "vì vậy — chỉ ra / chương trình"
          },
          {
            "text": "same, shame",
            "ipa": "seɪm ʃeɪm",
            "vi": "giống nhau — đáng tiếc"
          },
          {
            "text": "student, English",
            "ipa": "stjuːdnt ɪŋɡlɪʃ",
            "vi": "sinh viên — tiếng Anh"
          },
          {
            "text": "She is a software engineer.",
            "ipa": "ʃiː ɪz ə sɒftweə endʒɪnɪə",
            "vi": "Cô ấy là một kỹ sư phần mềm."
          },
          {
            "text": "I study IT at FPT University.",
            "ipa": "aɪ stʌdi aɪtiː æt efpiːtiː juːnɪvɜːsəti",
            "vi": "Tôi học CNTT tại Đại học FPT."
          },
          {
            "text": "I want to be a developer.",
            "ipa": "aɪ wɒnt tə biː ə dɪveləpə",
            "vi": "Tôi muốn trở thành một lập trình viên."
          },
          {
            "text": "He is a software tester.",
            "ipa": "hiː ɪz ə sɒftweə testə",
            "vi": "Anh ấy là một kiểm thử viên phần mềm."
          },
          {
            "text": "I am an IT intern.",
            "ipa": "aɪ æm ən aɪtiː ɪntɜːn",
            "vi": "Tôi là một thực tập sinh CNTT."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d4-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: Nghề nghiệp & a / an",
    "goal": "Dùng đúng mạo từ a / an với nghề nghiệp, nói được ngành học, trường học và hiểu hội thoại phỏng vấn thực tập ngắn.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài học",
        "items": [
          "Biết khi nào dùng **a** và khi nào dùng **an** trước tên nghề nghiệp.",
          "Hỏi và trả lời được nghề nghiệp, trường học, năm học và nghề mơ ước.",
          "Nghe hiểu 3 người giới thiệu nghề nghiệp và ghép câu, dịch câu trôi chảy."
        ]
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "What do you do? — I'm a / an + N (nghề)",
            "vi": "Hỏi và trả lời nghề nghiệp (học thuộc nguyên cụm **What do you do?** = 'Bạn làm nghề gì?').",
            "examples": [
              {
                "en": "What do you do? — I'm a student.",
                "vi": "Bạn làm nghề gì? — Tôi là sinh viên."
              },
              {
                "en": "What do you do? — I'm an engineer.",
                "vi": "Bạn làm nghề gì? — Tôi là kỹ sư."
              },
              {
                "en": "What do you do? — I'm an IT intern.",
                "vi": "Bạn làm nghề gì? — Tôi là thực tập sinh CNTT."
              }
            ]
          },
          {
            "formula": "What's your job? — I'm a / an + N (nghề)",
            "vi": "Cách hỏi nghề nghiệp trực tiếp (giống cấu trúc **What's your name?**).",
            "examples": [
              {
                "en": "What's your job? — I'm a tester.",
                "vi": "Nghề nghiệp của bạn là gì? — Tôi là kiểm thử viên."
              },
              {
                "en": "What's your job? — I'm a software developer.",
                "vi": "Nghề nghiệp của bạn là gì? — Tôi là lập trình viên phần mềm."
              }
            ]
          },
          {
            "formula": "S + am / is / are + a / an + N (nghề / danh từ số ít)",
            "vi": "Giới thiệu nghề nghiệp của mình hoặc người khác. Trước nghề nghiệp số ít có **a** hoặc **an** (trừ khi đã có my, the…: She is **my** teacher).",
            "examples": [
              {
                "en": "I'm a second-year student at FPT University.",
                "vi": "Tôi là sinh viên năm hai tại Đại học FPT."
              },
              {
                "en": "She is a software engineer at a big company.",
                "vi": "Cô ấy là một kỹ sư phần mềm ở một công ty lớn."
              },
              {
                "en": "My mother is a teacher.",
                "vi": "Mẹ tôi là một giáo viên."
              }
            ]
          },
          {
            "formula": "I study + N (ngành / môn) + at + N (trường)",
            "vi": "Nói bạn học ngành gì và ở trường nào (**study** là ==động từ thường== — từ chỉ hành động; hôm nay học nguyên cụm với **I**, ngữ pháp hiện tại đơn sẽ học ở Ngày 6).",
            "examples": [
              {
                "en": "I study IT at FPT University.",
                "vi": "Tôi học CNTT tại Đại học FPT."
              },
              {
                "en": "I study English.",
                "vi": "Tôi học tiếng Anh."
              }
            ]
          },
          {
            "formula": "I want to be + a / an + N (nghề)",
            "vi": "Nói nghề nghiệp bạn muốn làm trong tương lai. Câu hỏi tương ứng (học thuộc cụm): **What do you want to be?**",
            "examples": [
              {
                "en": "I want to be a developer.",
                "vi": "Tôi muốn trở thành một lập trình viên."
              },
              {
                "en": "I want to be a software engineer.",
                "vi": "Tôi muốn trở thành một kỹ sư phần mềm."
              },
              {
                "en": "I want to be an intern at this company.",
                "vi": "Tôi muốn làm thực tập sinh tại công ty này."
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "a + âm phụ âm  |  an + âm nguyên âm",
        "vi": "==Mạo từ== (**a / an**, nghĩa là 'một') đứng trước tên nghề nghiệp và ==danh từ số ít đếm được== (những thứ đếm được 1, 2, 3 như student, engineer). Danh từ loại này không đứng trơ một mình: phải có **a / an**, hoặc một từ như **my, the** (a teacher, my teacher). Chọn **a** hay **an** dựa vào **ÂM ĐỌC ĐẦU TIÊN**, không chỉ nhìn chữ cái: **an IT student** (vì IT đọc /ˌaɪ ˈtiː/ — bắt đầu bằng nguyên âm /aɪ/), nhưng **a university** (vì university đọc /ˌjuːnɪˈvɜːsəti/ — bắt đầu bằng phụ âm /j/)."
      },
      {
        "t": "table",
        "head": [
          "Mạo từ",
          "Dùng trước",
          "Ví dụ chuẩn",
          "Trường hợp dễ bẫy"
        ],
        "rows": [
          [
            "**a**",
            "Âm phụ âm (/s/, /t/, /d/, /j/...)",
            "a student, a developer, a tester, a teacher",
            "**a university** (/ˌjuːnɪˈvɜːsəti/ — âm đầu /j/) — KHÔNG dùng ~~an university~~"
          ],
          [
            "**an**",
            "Âm nguyên âm (/æ/, /e/, /ɪ/, /ɒ/, /ʌ/, /aɪ/...)",
            "an engineer, an intern",
            "**an IT student** (/ˌaɪ ˈtiː/ — âm đầu /aɪ/) — KHÔNG dùng ~~a IT student~~"
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi ngữ pháp người Việt hay sai",
        "items": [
          "Quên **a / an** trước nghề nghiệp vì tiếng Việt không cần chữ 'một': ~~I am student.~~ → **I am a student.** · ~~She is engineer.~~ → **She is an engineer.**",
          "Dùng nhầm **a** và **an** theo chữ cái: ~~a IT student~~ → **an IT student**; ~~an university~~ → **a university**.",
          "Thêm **am** trước động từ thường **study / want**: ~~I am study IT.~~ → **I study IT.** · ~~I am want to be a developer.~~ → **I want to be a developer.** (Lưu ý: **study** và **want** là động từ thường — hôm nay chỉ cần nhớ cụm với **I**, bài ngữ pháp hiện tại đơn sẽ học kỹ ở Ngày 6.)"
        ]
      },
      {
        "t": "dialogue",
        "title": "Hội thoại: Phỏng vấn thực tập ngắn tại công ty phần mềm",
        "lines": [
          {
            "who": "HR",
            "role": "a",
            "text": "Good morning! What's your name?",
            "vi": "Chào buổi sáng! Bạn tên là gì?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Good morning! My name is Minh. Nice to meet you.",
            "vi": "Chào buổi sáng! Em tên là Minh. Rất vui được gặp chị."
          },
          {
            "who": "HR",
            "role": "a",
            "text": "Nice to meet you, too. How old are you, Minh?",
            "vi": "Chị cũng rất vui được gặp em. Em bao nhiêu tuổi rồi, Minh?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "I'm nineteen years old.",
            "vi": "Em mười chín tuổi ạ."
          },
          {
            "who": "HR",
            "role": "a",
            "text": "What do you do? Are you a student?",
            "vi": "Em làm nghề gì? Em là sinh viên phải không?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Yes, I am. I'm a second-year student. I study IT at FPT University.",
            "vi": "Vâng, đúng ạ. Em là sinh viên năm hai. Em học CNTT tại Đại học FPT."
          },
          {
            "who": "HR",
            "role": "a",
            "text": "What do you want to be?",
            "vi": "Em muốn trở thành gì?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "I want to be a software developer. I want to be an intern at this company.",
            "vi": "Em muốn trở thành một lập trình viên phần mềm. Em muốn làm thực tập sinh tại công ty này."
          },
          {
            "who": "HR",
            "role": "a",
            "text": "Thank you, Minh. See you tomorrow!",
            "vi": "Cảm ơn Minh. Hẹn gặp lại em ngày mai!"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Thank you! Goodbye!",
            "vi": "Cảm ơn chị! Chào chị ạ!"
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d4-nghe",
        "title": "Bài nghe: Ba người giới thiệu nghề nghiệp",
        "note": "Nghe 3 người (Lan, Nam, Linh) tự giới thiệu nghề nghiệp và ngành học. Chú ý bắt từ khóa nghề của từng người để trả lời câu hỏi bên dưới.",
        "lines": [
          {
            "who": "Lan",
            "voice": "uk-nu",
            "text": "Hello! I'm Lan. I'm from Hanoi.",
            "vi": "Xin chào! Tôi là Lan. Tôi đến từ Hà Nội."
          },
          {
            "who": "Lan",
            "voice": "uk-nu",
            "text": "I'm a software engineer at a big IT company.",
            "vi": "Tôi là một kỹ sư phần mềm ở một công ty CNTT lớn."
          },
          {
            "who": "Lan",
            "voice": "uk-nu",
            "text": "My brother is a teacher.",
            "vi": "Anh trai tôi là một giáo viên."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "Hi! My name is Nam. I'm twenty years old.",
            "vi": "Chào bạn! Tên tôi là Nam. Tôi hai mươi tuổi."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "I'm a tester at a software company in Ho Chi Minh City.",
            "vi": "Tôi là một kiểm thử viên ở một công ty phần mềm tại Thành phố Hồ Chí Minh."
          },
          {
            "who": "Nam",
            "voice": "uk-nam",
            "text": "I want to be a software developer.",
            "vi": "Tôi muốn trở thành một lập trình viên phần mềm."
          },
          {
            "who": "Linh",
            "voice": "us-nu",
            "text": "Good morning! I'm Linh. I'm eighteen years old.",
            "vi": "Chào buổi sáng! Tôi là Linh. Tôi mười tám tuổi."
          },
          {
            "who": "Linh",
            "voice": "us-nu",
            "text": "I'm a first-year student at FPT University.",
            "vi": "Tôi là sinh viên năm nhất tại Đại học FPT."
          },
          {
            "who": "Linh",
            "voice": "us-nu",
            "text": "I study IT and English. I want to be an intern.",
            "vi": "Tôi học CNTT và tiếng Anh. Tôi muốn làm thực tập sinh."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d4-nghe-hieu",
        "title": "Nghe hiểu: Ai làm nghề gì?",
        "items": [
          {
            "q": "Lan làm nghề gì?",
            "options": [
              "Kiểm thử viên (tester)",
              "Kỹ sư phần mềm (software engineer)",
              "Giáo viên (teacher)",
              "Thực tập sinh (intern)"
            ],
            "correct": 1,
            "why": "Lan nói: 'I'm a software engineer at a big IT company.' (Giáo viên là nghề của anh trai Lan: 'My brother is a teacher.')."
          },
          {
            "q": "Ai là kiểm thử viên (tester)?",
            "options": [
              "Lan",
              "Anh trai của Lan",
              "Nam",
              "Linh"
            ],
            "correct": 2,
            "why": "Nam giới thiệu: 'I'm a tester at a software company in Ho Chi Minh City.'"
          },
          {
            "q": "Nam muốn trở thành gì?",
            "options": [
              "Một giáo viên",
              "Một thực tập sinh",
              "Một lập trình viên phần mềm",
              "Một sinh viên năm nhất"
            ],
            "correct": 2,
            "why": "Nam nói: 'I want to be a software developer.' (developer = lập trình viên)."
          },
          {
            "q": "Linh là sinh viên năm mấy?",
            "options": [
              "Năm nhất (first-year)",
              "Năm hai (second-year)",
              "Năm ba (third-year)",
              "Linh không phải là sinh viên"
            ],
            "correct": 0,
            "why": "Linh nói: 'I'm a first-year student at FPT University.' (first-year = năm nhất)."
          },
          {
            "q": "Linh học những gì ở trường?",
            "options": [
              "Chỉ học tiếng Anh",
              "CNTT và tiếng Anh",
              "Chỉ học CNTT",
              "Linh không nhắc đến môn học"
            ],
            "correct": 1,
            "why": "Linh nói rõ: 'I study IT and English.'"
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d4-ghep",
        "title": "Ghép từ thành câu hoàn chỉnh",
        "items": [
          {
            "vi": "Tôi là một sinh viên CNTT.",
            "chips": [
              "an",
              "I",
              "a",
              "student.",
              "am",
              "IT"
            ],
            "answer": [
              "I",
              "am",
              "an",
              "IT",
              "student."
            ]
          },
          {
            "vi": "Cô ấy là một kỹ sư phần mềm.",
            "chips": [
              "software",
              "She",
              "an",
              "engineer.",
              "is",
              "a"
            ],
            "answer": [
              "She",
              "is",
              "a",
              "software",
              "engineer."
            ]
          },
          {
            "vi": "Tôi học CNTT tại Đại học FPT.",
            "chips": [
              "IT",
              "I",
              "am",
              "FPT University.",
              "study",
              "at"
            ],
            "answer": [
              "I",
              "study",
              "IT",
              "at",
              "FPT University."
            ]
          },
          {
            "vi": "Tôi muốn trở thành một lập trình viên.",
            "chips": [
              "a",
              "want",
              "I",
              "developer.",
              "an",
              "to be"
            ],
            "answer": [
              "I",
              "want",
              "to be",
              "a",
              "developer."
            ]
          },
          {
            "vi": "Tôi là một sinh viên năm hai.",
            "chips": [
              "second-year",
              "I'm",
              "student.",
              "an",
              "a"
            ],
            "answer": [
              "I'm",
              "a",
              "second-year",
              "student."
            ]
          },
          {
            "vi": "Bạn làm nghề gì?",
            "chips": [
              "you",
              "do",
              "are",
              "What",
              "do?"
            ],
            "answer": [
              "What",
              "do",
              "you",
              "do?"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d4-dich",
        "title": "Dịch nhanh Việt → Anh",
        "kind": "translate",
        "grammar": "Dùng đúng a / an và cụm study / want to be.",
        "items": [
          {
            "q": "Tôi là một thực tập sinh.",
            "answers": [
              "I'm an intern.",
              "I am an intern."
            ],
            "hint": "intern đọc bắt đầu bằng nguyên âm /ɪ/ → dùng an"
          },
          {
            "q": "Anh ấy là một kiểm thử viên.",
            "answers": [
              "He's a tester.",
              "He is a tester."
            ],
            "hint": "tester bắt đầu bằng âm phụ âm /t/ → dùng a"
          },
          {
            "q": "Tôi học CNTT tại Đại học FPT.",
            "answers": [
              "I study IT at FPT University."
            ],
            "hint": "I study + ngành + at + tên trường"
          },
          {
            "q": "Tôi muốn trở thành một kỹ sư.",
            "answers": [
              "I want to be an engineer."
            ],
            "hint": "engineer bắt đầu bằng nguyên âm /e/ → dùng an"
          },
          {
            "q": "Nghề nghiệp của bạn là gì?",
            "answers": [
              "What's your job?",
              "What is your job?",
              "What do you do?"
            ],
            "hint": "Dùng What's your job? hoặc What do you do?"
          }
        ]
      }
    ]
  },
  {
    "id": "a0d4-noi",
    "kind": "speaking",
    "title": "Nói: Tự giới thiệu bản thân (6 câu)",
    "goal": "Tự tin nói liền mạch 5–6 câu giới thiệu tên, tuổi, quê quán, trường, năm học và nghề nghiệp mơ ước.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài nói",
        "items": [
          "Ghép toàn bộ kiến thức **Ngày 1 đến Ngày 4** thành bài tự giới thiệu 6 câu.",
          "Nói đủ 6 ý: **tên, tuổi, quê, trường, năm học, nghề muốn làm**.",
          "Giữ vững mạo từ **a / an** và âm **/s/ – /ʃ/** khi nói thành tiếng."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "Hello! My name is Minh.",
            "vi": "Xin chào! Tên tôi là Minh."
          },
          {
            "en": "I'm nineteen years old.",
            "vi": "Tôi mười chín tuổi."
          },
          {
            "en": "I'm from Da Nang, and I live in Hanoi.",
            "vi": "Tôi đến từ Đà Nẵng, và tôi sống ở Hà Nội."
          },
          {
            "en": "I'm a second-year student at FPT University.",
            "vi": "Tôi là sinh viên năm hai tại Đại học FPT."
          },
          {
            "en": "I study IT and English.",
            "vi": "Tôi học CNTT và tiếng Anh."
          },
          {
            "en": "I want to be a software developer.",
            "vi": "Tôi muốn trở thành một lập trình viên phần mềm."
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói ngay hôm nay",
        "items": [
          "Đừng đợi giỏi ngữ pháp mới mở miệng — chỉ cần ghép đúng **6 câu ngắn** ở trên là bạn đã tự giới thiệu được trước nhà tuyển dụng thực tập.",
          "Khi nói từ có âm **/ʃ/** như **English** hay **she**, cứ cố tình chu môi tròn ra một chút — bạn sẽ thấy hơi 'làm quá' nhưng người nghe thấy rất chuẩn.",
          "Nói chậm, ngắt hơi nhẹ sau mỗi câu, nhớ bật rõ âm cuối của **student (/t/)** và **English (/ʃ/)**.",
          "Lỡ nói thiếu **a / an** thì cứ nói tiếp câu sau, tuyệt đối không dừng giữa chừng hay xấu hổ!"
        ]
      },
      {
        "t": "speak",
        "id": "a0d4-luyen-noi",
        "part": "1",
        "questions": [
          "What's your name?",
          "How old are you?",
          "Where are you from?",
          "What do you do?",
          "Are you a first-year student?",
          "What do you want to be?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d4-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 4",
    "goal": "Củng cố 100% cách dùng a / an, nghề nghiệp IT và ôn chắc to be, số tuổi, quê quán, đánh vần từ Ngày 1–3.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Nội dung ôn tập (25 câu)",
        "items": [
          "**Điền từ (8 câu)**: luyện 4 câu **a / an**, cụm **study** và ôn to be, tuổi, nơi sống.",
          "**Trắc nghiệm (6 câu)**: nhận diện lỗi sai **a / an**, âm **/ʃ/** và ôn ngữ pháp Ngày 2–3.",
          "**Nghe chép (5 mục)**: nghe đánh vần từ IT, tên tiếng Việt và số điện thoại.",
          "**Dịch câu (6 câu)**: dịch Việt → Anh kết hợp bài mới và ôn tập Ngày 1–3."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d4-bt-dien",
        "title": "Phần 1: Điền từ còn thiếu",
        "kind": "fill",
        "grammar": "Điền a / an, từ vựng Ngày 4 hoặc ôn ngữ pháp Ngày 2–3.",
        "items": [
          {
            "q": "I am ___ IT student.",
            "answers": [
              "an"
            ],
            "hint": "IT đọc /ˌaɪ ˈtiː/ — bắt đầu bằng âm nguyên âm /aɪ/"
          },
          {
            "q": "She is ___ software engineer.",
            "answers": [
              "a"
            ],
            "hint": "software bắt đầu bằng âm phụ âm /s/"
          },
          {
            "q": "He is ___ intern at a big company.",
            "answers": [
              "an"
            ],
            "hint": "intern đọc /ˈɪntɜːn/ — bắt đầu bằng nguyên âm /ɪ/"
          },
          {
            "q": "FPT is ___ university in Vietnam.",
            "answers": [
              "a"
            ],
            "hint": "university đọc /ˌjuːnɪˈvɜːsəti/ — bắt đầu bằng phụ âm /j/"
          },
          {
            "q": "I ___ IT at FPT University.",
            "answers": [
              "study"
            ],
            "hint": "Động từ nghĩa là 'học'"
          },
          {
            "q": "They ___ from Hanoi. (Họ đến từ Hà Nội.)",
            "answers": [
              "are"
            ],
            "hint": "Ôn Ngày 3: động từ to be khẳng định đi với chủ ngữ They"
          },
          {
            "q": "How ___ are you? — I'm nineteen.",
            "answers": [
              "old"
            ],
            "hint": "Ôn Ngày 2: mẫu câu hỏi tuổi"
          },
          {
            "q": "I live ___ Ho Chi Minh City.",
            "answers": [
              "in"
            ],
            "hint": "Ôn Ngày 3: cụm nói 'sống ở...'"
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d4-bt-trac-nghiem",
        "title": "Phần 2: Trắc nghiệm chọn đáp án đúng",
        "items": [
          {
            "q": "Câu nào ĐÚNG ngữ pháp?",
            "options": [
              "She is an engineer.",
              "She is a engineer.",
              "She is engineer.",
              "She am an engineer."
            ],
            "correct": 0,
            "why": "Trước danh từ nghề nghiệp số ít bắt buộc có mạo từ; **engineer** (/ˌendʒɪˈnɪə/) bắt đầu bằng nguyên âm /e/ nên dùng **an**."
          },
          {
            "q": "Từ nào có chứa âm /ʃ/ (chu môi tròn)?",
            "options": [
              "student",
              "software",
              "English",
              "six"
            ],
            "correct": 2,
            "why": "**English** (/ˈɪŋɡlɪʃ/) có âm cuối **/ʃ/**. Ba từ còn lại (**student, software, six**) đều có âm **/s/**."
          },
          {
            "q": "Chọn câu ĐÚNG để nói 'Tôi muốn trở thành một lập trình viên':",
            "options": [
              "I am want to be a developer.",
              "I want to be a developer.",
              "I want to be developer.",
              "I want to be an developer."
            ],
            "correct": 1,
            "why": "Không ghép **am** trước động từ thường **want** (~~I am want~~), và bắt buộc dùng **a** trước **developer** (/dɪˈveləpə/)."
          },
          {
            "q": "Cụm từ nào dùng ĐÚNG mạo từ a / an?",
            "options": [
              "an university",
              "a IT intern",
              "an teacher",
              "a tester"
            ],
            "correct": 3,
            "why": "**tester** bắt đầu bằng phụ âm /t/ → **a tester**. Ba cụm sai phải sửa thành: **a** university (/ˌjuːnɪˈvɜːsəti/ — âm đầu /j/), **an** IT intern (/ˌaɪ ˈtiː/ — âm đầu /aɪ/), **a** teacher (/ˈtiːtʃə/ — âm đầu /t/)."
          },
          {
            "q": "(Ôn Ngày 3) Are you a third-year student? — Chọn câu trả lời phủ định ĐÚNG:",
            "options": [
              "No, I am.",
              "No, I'm not.",
              "No, I aren't.",
              "No, you aren't."
            ],
            "correct": 1,
            "why": "Khi người khác hỏi **Are you...?** (Bạn có phải... không?), trả lời phủ định chuẩn là **No, I'm not.**"
          },
          {
            "q": "(Ôn Ngày 2) Câu nào ĐÚNG khi nói 'Tôi 20 tuổi'?",
            "options": [
              "I have twenty years old.",
              "I'm twenty year old.",
              "I'm twenty years old.",
              "My age are twenty."
            ],
            "correct": 2,
            "why": "Nói tuổi trong tiếng Anh dùng động từ **to be** (KHÔNG dùng ~~have~~) và số 20 đi với **years** có **s**: **I'm twenty years old.**"
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d4-bt-nghe-chep",
        "title": "Phần 3: Nghe đánh vần & nghe số",
        "items": [
          {
            "label": "Nghề nghiệp IT (nghe đánh vần)",
            "spell": "T, E, S, T, E, R",
            "answer": "tester",
            "alt": [
              "TESTER",
              "Tester"
            ]
          },
          {
            "label": "Vị trí thực tập (nghe đánh vần)",
            "spell": "I, N, T, E, R, N",
            "answer": "intern",
            "alt": [
              "INTERN",
              "Intern"
            ]
          },
          {
            "label": "Từ vựng CNTT (nghe đánh vần)",
            "spell": "S, O, F, T, W, A, R, E",
            "answer": "software",
            "alt": [
              "SOFTWARE",
              "Software"
            ]
          },
          {
            "label": "Tên sinh viên (Ôn Ngày 1 — nghe đánh vần)",
            "spell": "M, I, N, H",
            "answer": "Minh",
            "alt": [
              "MINH",
              "minh"
            ]
          },
          {
            "label": "Số điện thoại (Ôn Ngày 2 — nghe số)",
            "spell": "oh nine double eight, one two zero, five six seven",
            "answer": "0988120567",
            "alt": [
              "0988 120 567",
              "0988-120-567"
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d4-bt-dich",
        "title": "Phần 4: Dịch Việt → Anh (tổng hợp)",
        "kind": "translate",
        "grammar": "Kết hợp bài Ngày 4 và ôn tập Ngày 1–3.",
        "items": [
          {
            "q": "Tôi là một sinh viên năm nhất.",
            "answers": [
              "I'm a first-year student.",
              "I am a first-year student."
            ],
            "hint": "Dùng mạo từ a trước first-year student"
          },
          {
            "q": "Cô ấy là một kỹ sư phần mềm ở một công ty lớn.",
            "answers": [
              "She's a software engineer at a big company.",
              "She is a software engineer at a big company."
            ],
            "hint": "a software engineer + at + a big company"
          },
          {
            "q": "Tôi muốn trở thành một thực tập sinh CNTT.",
            "answers": [
              "I want to be an IT intern."
            ],
            "hint": "IT đọc /ˌaɪ ˈtiː/ (bắt đầu bằng nguyên âm /aɪ/) → dùng an"
          },
          {
            "q": "(Ôn Ngày 1) Rất vui được gặp bạn.",
            "answers": [
              "Nice to meet you."
            ],
            "hint": "Mẫu câu chào hỏi cố định đã học ở Ngày 1"
          },
          {
            "q": "(Ôn Ngày 3) Bạn đến từ đâu?",
            "answers": [
              "Where are you from?"
            ],
            "hint": "Mẫu câu hỏi quê quán đã học ở Ngày 3"
          },
          {
            "q": "(Ôn Ngày 3) Anh ấy không phải là sinh viên.",
            "answers": [
              "He isn't a student.",
              "He is not a student.",
              "He's not a student."
            ],
            "hint": "Ôn phủ định của is (isn't / is not) + a student"
          }
        ]
      }
    ]
  }
];
