/**
 * Tiếng Anh Nền tảng A0 — Ngày 22. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_22: Lesson[] = [
  {
    "id": "a0d22-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: ngắt cụm & nhấn từ khoá",
    "goal": "Nói câu tự giới thiệu dài theo cụm ý có nhịp nghỉ, nhấn đúng từ khoá và nắm chắc 16 từ vựng phỏng vấn thực tập IT.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Hôm nay bạn sẽ học",
        "items": [
          "Cách chia câu dài thành **cụm ý (chunk)** để nói tự nhiên, không bị hụt hơi.",
          "Cách **nhấn từ khoá** (tên, số, chuyên ngành, kỹ năng, nơi chốn) để nhà tuyển dụng nghe rõ ngay.",
          "16 từ vựng cốt lõi cho buổi phỏng vấn thực tập IT.",
          "Luyện đọc 8 câu tự giới thiệu có đánh dấu nhịp nghỉ **/**."
        ]
      },
      {
        "t": "h",
        "text": "Ngắt cụm ý (chunking) và nhấn từ khoá là gì?"
      },
      {
        "t": "p",
        "text": "Khi trả lời phỏng vấn, bạn phải nói nhiều câu dài liên tiếp. Nếu nói một hơi không nghỉ, bạn sẽ nhanh hụt hơi và người nghe rất khó bắt ý. Người bản xứ chia câu thành từng **cụm ý (chunk)** — tức một nhóm 3 đến 5 từ đi liền nghĩa với nhau — rồi ==nghỉ ngắn nửa giây== (ký hiệu bằng dấu **/**) giữa các cụm."
      },
      {
        "t": "p",
        "text": "Trong mỗi cụm, bạn không đọc đều đều mọi từ mà **nhấn to, rõ và hơi kéo dài** vào **từ khoá** (những từ mang thông tin chính như tên, số năm học, kỹ năng, nơi chốn). Các từ chức năng ngắn (mạo từ, to be, giới từ) như **a, is, at, in, for** đọc nhẹ và nhanh hơn. Ví dụ: **\"My name is MINH / I'm a THIRD-year STUDENT / at FPT UNIVERSITY.\"**"
      },
      {
        "t": "table",
        "head": [
          "Cách nói",
          "Ví dụ thể hiện nhịp đọc",
          "Cảm giác của người phỏng vấn"
        ],
        "rows": [
          [
            "Đều đều từng từ (sai)",
            "~~My. Name. Is. Minh. I'm. A. Third. Year. Student.~~",
            "Rời rạc như robot, không rõ đâu là ý chính."
          ],
          [
            "Nói một hơi không nghỉ (sai)",
            "~~MynameisMinhI'mathirdyearstudentatFPTUniversity.~~",
            "Dính chữ, bạn dễ hụt hơi và dễ nói vấp."
          ],
          [
            "Ngắt cụm & nhấn từ khoá (đúng)",
            "**My name is MINH / I'm a THIRD-year STUDENT / at FPT UNIVERSITY.**",
            "Tự tin, rõ ý, nghe chuyên nghiệp ngay từ câu đầu."
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi sai người Việt hay mắc khi nói câu dài",
        "items": [
          "Đọc ngang phè từng chữ như tiếng Việt (ví dụ câu **I study IT at FPT University.** mà đọc to ngang đều cả 6 từ: ~~I. STUDY. IT. AT. FPT. UNIVERSITY.~~) khiến câu không có điểm nhấn.",
          "Ngắt hơi sai chỗ, cắt đôi cụm nghĩa — ví dụ nghỉ ngay sau từ **a** hoặc **at**: ~~I'm a / third-year student at / FPT University.~~ Hãy gom trọn cụm rồi mới nghỉ.",
          "Cố nói thật nhanh cho giống người bản xứ. Thực tế, nói ==chậm vừa, ngắt cụm rõ== nghe chuyên nghiệp hơn nhiều."
        ]
      },
      {
        "t": "note",
        "title": "Mẹo tập ngắt cụm trong 1 phút",
        "items": [
          "Trước khi nói, gạch dấu **/** ở giữa các mảnh ý (thường sau dấu phẩy, trước **and / because / at / in / for**).",
          "Gạch chân 1–2 từ quan trọng nhất trong mỗi cụm (tên bạn, chuyên ngành, công cụ IT như **Java, SQL, Git**) và đọc chúng rõ hơn các từ còn lại.",
          "Hít nhẹ ở dấu **/** — chỉ nghỉ nửa giây, không dừng quá lâu."
        ]
      },
      {
        "t": "h",
        "text": "16 từ vựng phỏng vấn thực tập IT"
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "interview",
            "pos": "n",
            "ipa": "/ˈɪntəvjuː/",
            "vi": "cuộc phỏng vấn",
            "ex": "I have an interview tomorrow.",
            "exVi": "Ngày mai tôi có một cuộc phỏng vấn.",
            "more": "Nhấn âm đầu **IN-**: /ˈɪn-tə-vjuː/."
          },
          {
            "w": "interviewer",
            "pos": "n",
            "ipa": "/ˈɪntəvjuːə/",
            "vi": "người phỏng vấn",
            "ex": "The interviewer is very friendly.",
            "exVi": "Người phỏng vấn rất thân thiện.",
            "more": "Đuôi **-er** chỉ người thực hiện hành động."
          },
          {
            "w": "candidate",
            "pos": "n",
            "ipa": "/ˈkændɪdət/",
            "vi": "ứng viên",
            "ex": "She is a good candidate.",
            "exVi": "Cô ấy là một ứng viên tốt.",
            "more": "Nhấn mạnh âm đầu **CAN-**; âm cuối thường đọc nhẹ /-dət/ (cách đọc /-deɪt/ cũng đúng chuẩn Anh-Anh, nhưng tuyệt đối không nhấn trọng âm vào âm cuối ~~can-đi-ĐẾT~~)."
          },
          {
            "w": "position",
            "pos": "n",
            "ipa": "/pəˈzɪʃn/",
            "vi": "vị trí (công việc)",
            "ex": "I like this intern position.",
            "exVi": "Tôi thích vị trí thực tập này.",
            "more": "Âm đầu đọc nhẹ /pə/, nhấn âm hai **-ZI-**."
          },
          {
            "w": "apply for",
            "pos": "v phr",
            "ipa": "/əˈplaɪ fɔː/",
            "vi": "ứng tuyển vào (+ danh từ)",
            "ex": "I'm applying for this internship.",
            "exVi": "Tôi đang ứng tuyển kỳ thực tập này.",
            "more": "Luôn đi với **for + danh từ** (vị trí, kỳ thực tập). Không bỏ quên **for**."
          },
          {
            "w": "experience",
            "pos": "n",
            "ipa": "/ɪkˈspɪəriəns/",
            "vi": "kinh nghiệm",
            "ex": "I want to get experience.",
            "exVi": "Tôi muốn có kinh nghiệm.",
            "more": "Với nghĩa kinh nghiệm làm việc, từ này không đếm được — không thêm **-s**."
          },
          {
            "w": "background",
            "pos": "n",
            "ipa": "/ˈbækɡraʊnd/",
            "vi": "nền tảng (học vấn, kiến thức)",
            "ex": "I have an IT background.",
            "exVi": "Tôi có nền tảng về CNTT."
          },
          {
            "w": "major",
            "pos": "n",
            "ipa": "/ˈmeɪdʒə/",
            "vi": "chuyên ngành (đại học)",
            "ex": "My major is software engineering.",
            "exVi": "Chuyên ngành của tôi là kỹ thuật phần mềm.",
            "more": "**software engineering** /ˌsɒftweə ˌendʒɪˈnɪərɪŋ/ = ngành kỹ thuật phần mềm."
          },
          {
            "w": "skill",
            "pos": "n",
            "ipa": "/skɪl/",
            "vi": "kỹ năng",
            "ex": "I have good IT skills.",
            "exVi": "Tôi có các kỹ năng CNTT tốt.",
            "more": "Nhớ giữ âm đầu /sk/ và âm cuối /l/."
          },
          {
            "w": "goal",
            "pos": "n",
            "ipa": "/ɡəʊl/",
            "vi": "mục tiêu",
            "ex": "My goal is an IT internship.",
            "exVi": "Mục tiêu của tôi là một kỳ thực tập CNTT."
          },
          {
            "w": "career",
            "pos": "n",
            "ipa": "/kəˈrɪə/",
            "vi": "sự nghiệp",
            "ex": "I want a good IT career.",
            "exVi": "Tôi muốn một sự nghiệp CNTT tốt.",
            "more": "Cụm hay gặp khi phỏng vấn: **career goal** = mục tiêu sự nghiệp."
          },
          {
            "w": "company",
            "pos": "n",
            "ipa": "/ˈkʌmpəni/",
            "vi": "công ty (ôn)",
            "ex": "Your company is very big.",
            "exVi": "Công ty của anh/chị rất lớn.",
            "more": "Từ ôn lại: đọc 3 âm tiết **/ˈkʌm-pə-ni/**, không đọc ~~cơm-pa-ni~~."
          },
          {
            "w": "team",
            "pos": "n",
            "ipa": "/tiːm/",
            "vi": "nhóm, đội ngũ",
            "ex": "I like our software team.",
            "exVi": "Tôi thích nhóm phần mềm của chúng tôi.",
            "more": "Âm /iː/ kéo dài nhẹ, khép môi ở âm cuối /m/."
          },
          {
            "w": "opportunity",
            "pos": "n",
            "ipa": "/ˌɒpəˈtjuːnəti/",
            "vi": "cơ hội",
            "ex": "This is a great opportunity.",
            "exVi": "Đây là một cơ hội tuyệt vời.",
            "more": "Nhấn mạnh vào âm tiết thứ ba **-TU-**: /ˌɒp-ə-ˈtjuː-nə-ti/."
          },
          {
            "w": "introduce",
            "pos": "v",
            "ipa": "/ˌɪntrəˈdjuːs/",
            "vi": "giới thiệu",
            "ex": "Can I introduce myself?",
            "exVi": "Tôi có thể tự giới thiệu bản thân không?",
            "more": "Nhấn âm cuối **-DUCE** và nhớ âm gió /s/ ở cuối."
          },
          {
            "w": "myself",
            "pos": "pron",
            "ipa": "/maɪˈself/",
            "vi": "bản thân tôi",
            "ex": "I can introduce myself in English.",
            "exVi": "Tôi có thể tự giới thiệu bản thân bằng tiếng Anh."
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d22-phat-am",
        "title": "Luyện phát âm & ngắt cụm: 8 câu tự giới thiệu phỏng vấn",
        "note": "Đọc to từng câu, nghỉ ngắn nửa giây ở dấu **/** trong phần nghĩa tiếng Việt và nhấn rõ vào các từ in đậm.",
        "items": [
          {
            "text": "My name is Minh.",
            "ipa": "maɪ neɪm ɪz mɪn",
            "vi": "Tên tôi là Minh. (My name is **MINH**)"
          },
          {
            "text": "I study IT at FPT University.",
            "ipa": "aɪ stʌdi aɪtiː æt efpiːtiː juːnɪvɜːsəti",
            "vi": "Tôi học CNTT / ở Đại học FPT. (I study **IT** / at **FPT UNIVERSITY**)"
          },
          {
            "text": "My major is software engineering.",
            "ipa": "maɪ meɪdʒə ɪz sɒftweə endʒɪnɪərɪŋ",
            "vi": "Chuyên ngành của tôi / là kỹ thuật phần mềm. (My **MAJOR** / is **SOFTWARE** engineering)"
          },
          {
            "text": "Last semester, I built a small website.",
            "ipa": "lɑːst sɪmestə aɪ bɪlt ə smɔːl websaɪt",
            "vi": "Học kỳ trước / tôi đã xây dựng một trang web nhỏ. (**LAST** semester / I **BUILT** a small **WEBSITE**)"
          },
          {
            "text": "I can use Java, SQL and Git.",
            "ipa": "aɪ kæn juːz dʒɑːvə eskjuːel ænd ɡɪt",
            "vi": "Tôi có thể dùng Java, SQL / và Git. (I can use **JAVA**, **SQL** / and **GIT**)"
          },
          {
            "text": "I'm a careful student and a team player.",
            "ipa": "aɪm ə keəfəl stjuːdənt ænd ə tiːm pleɪə",
            "vi": "Tôi là một sinh viên cẩn thận / và biết làm việc nhóm. (I'm a **CAREFUL** student / and a **TEAM** player)"
          },
          {
            "text": "I'm applying for this developer intern position.",
            "ipa": "aɪm əplaɪɪŋ fɔː ðɪs dɪveləpə ɪntɜːn pəzɪʃn",
            "vi": "Tôi đang ứng tuyển / vào vị trí thực tập sinh lập trình này. (I'm **APPLYING** / for this **DEVELOPER** intern **POSITION**)"
          },
          {
            "text": "I'd like to get experience in your company.",
            "ipa": "aɪd laɪk tuː ɡet ɪkspɪəriəns ɪn jɔː kʌmpəni",
            "vi": "Tôi muốn có kinh nghiệm / ở công ty của anh/chị. (I'd like to get **EXPERIENCE** / in your **COMPANY**)"
          }
        ]
      }
    ]
  },
  {
    "id": "a0d22-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: khung 4 phần trả lời 'Tell me about yourself'",
    "goal": "Biết cách ghép bài tự giới thiệu 60–90 giây theo khung 4 phần và hiểu đoạn mở đầu của một buổi phỏng vấn thực tập IT.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Trong bài này bạn sẽ học",
        "items": [
          "Khung 4 phần trả lời câu hỏi kinh điển **\"Tell me about yourself.\"** (Hãy kể về bản thân bạn).",
          "Động từ **build → built** (đã xây dựng) và cụm cố định **I'm applying for + N** (Tôi đang ứng tuyển vào...).",
          "So sánh câu trả lời quá ngắn, lạc đề và vừa đủ (60–90 giây).",
          "Đọc hội thoại phỏng vấn mẫu, nghe một ứng viên khác trả lời, ghép câu và dịch câu."
        ]
      },
      {
        "t": "h",
        "text": "Khung 4 phần cho câu 'Tell me about yourself'"
      },
      {
        "t": "p",
        "text": "Trong 90% buổi phỏng vấn thực tập IT, câu đầu tiên nhà tuyển dụng hỏi là **\"Tell me about yourself.\"** hoặc **\"Can you introduce yourself?\"**. Đây không phải câu hỏi về đời tư; họ muốn biết bạn **là ai, đã làm được gì, có kỹ năng gì và muốn gì** trong khoảng ==60–90 giây== (tầm 5 đến 7 câu ngắn)."
      },
      {
        "t": "p",
        "text": "Hôm nay bạn nhớ thêm 4 chi tiết nhỏ: **use** **/juːz/** = sử dụng; **build** **/bɪld/** (xây dựng) có dạng quá khứ bất quy tắc là **built** **/bɪlt/** (đã xây dựng); **Git** **/ɡɪt/** là công cụ quản lý mã nguồn (đi cùng GitHub); và **I'm applying for + danh từ** học thuộc nguyên cụm với nghĩa \"Tôi đang ứng tuyển vào...\"."
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "Phần 1 (Hiện tại): I'm + [Tên], a + [năm học] + [chuyên ngành] student at + [trường].",
            "vi": "Giới thiệu tên, sinh viên năm mấy, chuyên ngành và trường học.",
            "examples": [
              {
                "en": "I'm Minh, a third-year software engineering student at FPT University.",
                "vi": "Tôi là Minh, sinh viên năm ba ngành kỹ thuật phần mềm tại Đại học FPT."
              },
              {
                "en": "My name is Linh. I'm a second-year IT student at FPT University.",
                "vi": "Tên tôi là Linh. Tôi là sinh viên năm hai ngành CNTT tại Đại học FPT."
              },
              {
                "en": "I'm Nam, and my major is software engineering.",
                "vi": "Tôi là Nam, và chuyên ngành của tôi là kỹ thuật phần mềm."
              }
            ]
          },
          {
            "formula": "Phần 2 (Đã học / Đã làm): Last semester, I + V-quá khứ (studied / built / had) + O.",
            "vi": "Kể 1–2 môn hoặc đồ án nổi bật bạn đã làm ở trường (dùng thì quá khứ đơn).",
            "examples": [
              {
                "en": "Last semester, I built a small website for a school project.",
                "vi": "Học kỳ trước, tôi đã xây dựng một trang web nhỏ cho đồ án ở trường."
              },
              {
                "en": "I studied Java and databases at university.",
                "vi": "Tôi đã học Java và cơ sở dữ liệu ở trường đại học."
              },
              {
                "en": "Last year, I had a team project and fixed many bugs.",
                "vi": "Năm ngoái, tôi có một đồ án nhóm và đã sửa nhiều lỗi."
              }
            ]
          },
          {
            "formula": "Phần 3 (Kỹ năng): I can use + [công cụ]. I'm good at + N / V-ing.",
            "vi": "Nêu ngôn ngữ lập trình, công cụ dùng được và điểm mạnh của bản thân.",
            "examples": [
              {
                "en": "I can use Java, SQL and Git quite well.",
                "vi": "Tôi có thể dùng Java, SQL và Git khá tốt."
              },
              {
                "en": "I can write Python and test APIs.",
                "vi": "Tôi có thể viết Python và kiểm thử API."
              },
              {
                "en": "I'm a quick learner, and I'm good at coding in a team.",
                "vi": "Tôi học nhanh và tôi giỏi lập trình trong nhóm."
              }
            ]
          },
          {
            "formula": "Phần 4 (Mục tiêu): I'm applying for + [vị trí] + because I'd like to / I want to + V.",
            "vi": "Nêu lý do ứng tuyển và mục tiêu nghề nghiệp sắp tới.",
            "examples": [
              {
                "en": "I'm applying for this internship because I'd like to learn from your team.",
                "vi": "Tôi đang ứng tuyển kỳ thực tập này vì tôi muốn học hỏi từ đội ngũ của anh/chị."
              },
              {
                "en": "I'm applying for the developer intern position because I want to get experience in a software company.",
                "vi": "Tôi đang ứng tuyển vị trí thực tập sinh lập trình vì tôi muốn có kinh nghiệm tại một công ty phần mềm."
              },
              {
                "en": "In the future, I want to be a software developer.",
                "vi": "Trong tương lai, tôi muốn trở thành một lập trình viên phần mềm."
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "Present (Hiện tại) → Past (Đã học / Đã làm) → Skills (Kỹ năng) → Future (Mục tiêu)",
        "vi": "Bám đúng 4 bước này, mỗi bước 1–2 câu ngắn. Tổng thời lượng lý tưởng là **60–90 giây**. Nhớ **built** là quá khứ của **build**, và cụm **I'm applying for + N** mang nghĩa \"Tôi đang ứng tuyển vào...\"."
      },
      {
        "t": "h",
        "text": "So sánh câu trả lời QUÁ NGẮN, LẠC ĐỀ và VỪA ĐỦ"
      },
      {
        "t": "table",
        "head": [
          "Mức độ",
          "Câu trả lời",
          "Nhận xét"
        ],
        "rows": [
          [
            "QUÁ NGẮN",
            "\"Hi, I'm Minh. I'm 21. I'm a student.\"",
            "Chỉ dài 5 giây, thiếu chuyên ngành, kỹ năng và lý do ứng tuyển."
          ],
          [
            "LẠC ĐỀ",
            "\"I'm Minh. There are four people in my family. I like football and video games.\"",
            "Kể quá nhiều về gia đình và sở thích cá nhân, không liên quan đến vị trí thực tập IT."
          ],
          [
            "VỪA ĐỦ (60–90 giây)",
            "\"Hello, my name is Minh. I'm a third-year software engineering student at FPT University. Last semester, I built a small website with Java and SQL. I can use Git, and I'm a quick learner. I'm applying for this internship because I'd like to learn from your team and get experience.\"",
            "Đủ cả 4 phần (Hiện tại → Đã làm → Kỹ năng → Mục tiêu), rõ ràng, đúng trọng tâm IT."
          ]
        ]
      },
      {
        "t": "note",
        "title": "Những lỗi sai cần tránh khi trả lời phỏng vấn",
        "items": [
          "Kể chuyện gia đình, sở thích quá nhiều (phỏng vấn công việc không phải làm quen bạn mới).",
          "Dùng sai câu ~~I am graduate.~~ → Sinh viên đang đi học hãy nói rõ: **I'm a third-year student.**",
          "Phóng đại kinh nghiệm như ~~I have 3 years experience.~~ khi bạn mới là sinh viên chưa đi làm (câu này vừa không đúng sự thật vừa thiếu ngữ pháp). Hãy nói thật về đồ án ở trường: **Last semester, I built a website for a school project.**",
          "Học thuộc lòng từng chữ rồi đọc như trả bài — chỉ cần quên một từ là dễ đứng hình. Hãy nhớ **4 ý chính** và nói thành câu ngắn."
        ]
      },
      {
        "t": "dialogue",
        "title": "Hội thoại: Phút đầu buổi phỏng vấn thực tập IT",
        "lines": [
          {
            "who": "Ms. Lan (Interviewer)",
            "role": "a",
            "text": "Good morning, Minh. Nice to meet you.",
            "vi": "Chào buổi sáng Minh. Rất vui được gặp em."
          },
          {
            "who": "Minh (Candidate)",
            "role": "b",
            "text": "Good morning, Ms. Lan. Nice to meet you, too. Thank you for this opportunity.",
            "vi": "Chào buổi sáng chị Lan. Em cũng rất vui được gặp chị. Cảm ơn chị vì cơ hội này ạ."
          },
          {
            "who": "Ms. Lan (Interviewer)",
            "role": "a",
            "text": "Great. First, can you tell me about yourself?",
            "vi": "Tốt lắm. Đầu tiên, em có thể giới thiệu về bản thân mình không?"
          },
          {
            "who": "Minh (Candidate)",
            "role": "b",
            "text": "Yes, sure. My name is Minh. I'm a third-year software engineering student at FPT University.",
            "vi": "Vâng, chắc chắn rồi ạ. Tên em là Minh. Em là sinh viên năm ba ngành kỹ thuật phần mềm tại Đại học FPT."
          },
          {
            "who": "Minh (Candidate)",
            "role": "b",
            "text": "Last semester, I studied Java and databases, and I built a small website for a school project.",
            "vi": "Học kỳ trước, em đã học Java và cơ sở dữ liệu, và em đã xây dựng một trang web nhỏ cho đồ án ở trường."
          },
          {
            "who": "Ms. Lan (Interviewer)",
            "role": "a",
            "text": "That's interesting. What IT skills do you have?",
            "vi": "Thú vị đấy. Em có những kỹ năng CNTT nào?"
          },
          {
            "who": "Minh (Candidate)",
            "role": "b",
            "text": "I can use Java, SQL and Git quite well. I'm careful, and I'm a good team player.",
            "vi": "Em có thể sử dụng Java, SQL và Git khá tốt. Em cẩn thận và là người làm việc nhóm tốt."
          },
          {
            "who": "Ms. Lan (Interviewer)",
            "role": "a",
            "text": "And why are you applying for this internship?",
            "vi": "Và tại sao em lại ứng tuyển kỳ thực tập này?"
          },
          {
            "who": "Minh (Candidate)",
            "role": "b",
            "text": "I'm applying for this developer intern position because I'd like to learn from your team and get experience. In the future, I want to be a software developer.",
            "vi": "Em đang ứng tuyển vị trí thực tập sinh lập trình này vì em muốn học hỏi từ đội ngũ của công ty và tích luỹ kinh nghiệm. Trong tương lai, em muốn trở thành lập trình viên phần mềm."
          },
          {
            "who": "Ms. Lan (Interviewer)",
            "role": "a",
            "text": "Thank you, Minh. That's very good.",
            "vi": "Cảm ơn Minh. Phần giới thiệu rất tốt."
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d22-nghe",
        "title": "Bài nghe: Một ứng viên khác tự giới thiệu",
        "note": "Nghe Linh trả lời phỏng vấn cho vị trí thực tập sinh kiểm thử (tester intern). Chú ý xác định 4 phần trong câu trả lời của Linh.",
        "lines": [
          {
            "who": "Mr. Khoa",
            "voice": "uk-nam",
            "text": "Good afternoon, Linh. Nice to meet you today.",
            "vi": "Chào buổi chiều Linh. Rất vui được gặp em hôm nay."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "Good afternoon, Mr. Khoa. Nice to meet you, too.",
            "vi": "Chào buổi chiều anh Khoa. Em cũng rất vui được gặp anh."
          },
          {
            "who": "Mr. Khoa",
            "voice": "uk-nam",
            "text": "Can you introduce yourself, please?",
            "vi": "Em có thể tự giới thiệu về bản thân được không?"
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "Sure. I'm Linh, a third-year IT student at FPT University. My major is software engineering.",
            "vi": "Vâng ạ. Em là Linh, sinh viên năm ba ngành CNTT tại Đại học FPT. Chuyên ngành của em là kỹ thuật phần mềm."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "Last year, I studied Python and APIs. Last month, I built a new website with my team.",
            "vi": "Năm ngoái, em đã học Python và API. Tháng trước, em đã xây dựng một trang web mới cùng nhóm của mình."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "I can use Python, SQL and Git. I'm careful, and I'm good at testing websites.",
            "vi": "Em có thể dùng Python, SQL và Git. Em cẩn thận và giỏi kiểm thử trang web."
          },
          {
            "who": "Linh",
            "voice": "uk-nu",
            "text": "I'm applying for this tester intern position because I'd like to get experience in your company. In the future, I want to be a great software tester.",
            "vi": "Em đang ứng tuyển vị trí thực tập sinh kiểm thử này vì em muốn có kinh nghiệm tại công ty mình. Trong tương lai, em muốn trở thành một kiểm thử viên phần mềm giỏi."
          },
          {
            "who": "Mr. Khoa",
            "voice": "uk-nam",
            "text": "That's great. Thank you, Linh.",
            "vi": "Tuyệt lắm. Cảm ơn Linh."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d22-nghe-hieu",
        "title": "Nghe hiểu: Xác định 4 phần trong bài trả lời của Linh",
        "items": [
          {
            "q": "Câu \"I'm Linh, a third-year IT student at FPT University. My major is software engineering.\" thuộc phần nào trong khung 4 phần?",
            "options": [
              "Phần 1 — Hiện tại (Present)",
              "Phần 2 — Đã học / Đã làm (Past)",
              "Phần 3 — Kỹ năng (Skills)",
              "Phần 4 — Mục tiêu (Future)"
            ],
            "correct": 0,
            "why": "Linh đang giới thiệu tên, năm học, trường và chuyên ngành hiện tại → **Phần 1 (Present)**."
          },
          {
            "q": "Ở Phần 2 (Đã học / Đã làm — Past), tháng trước Linh đã làm gì?",
            "options": [
              "Học Java và sửa lỗi máy chủ",
              "Đi làm ở một công ty phần mềm",
              "Xây dựng một trang web mới cùng nhóm",
              "Thiết kế cơ sở dữ liệu một mình"
            ],
            "correct": 2,
            "why": "Linh nói: **\"Last month, I built a new website with my team.\"** (Tháng trước, em đã xây dựng một trang web mới cùng nhóm)."
          },
          {
            "q": "Ở Phần 3 (Kỹ năng — Skills), Linh tự tin mình giỏi việc gì?",
            "options": [
              "Nói chuyện trước đám đông",
              "Kiểm thử trang web (testing websites)",
              "Lập trình bằng Java",
              "Dạy tiếng Anh cho sinh viên"
            ],
            "correct": 1,
            "why": "Linh nói: **\"I'm careful, and I'm good at testing websites.\"** (Em cẩn thận và giỏi kiểm thử trang web)."
          },
          {
            "q": "Câu \"I'm applying for this tester intern position because I'd like to get experience in your company.\" thuộc phần nào?",
            "options": [
              "Phần 1 — Hiện tại (Present)",
              "Phần 2 — Đã học / Đã làm (Past)",
              "Phần 3 — Kỹ năng (Skills)",
              "Phần 4 — Mục tiêu (Future)"
            ],
            "correct": 3,
            "why": "Câu này nêu vị trí Linh đang ứng tuyển và mục tiêu muốn có kinh nghiệm → **Phần 4 (Future)**."
          },
          {
            "q": "Mục tiêu sự nghiệp (career goal) của Linh trong tương lai là gì?",
            "options": [
              "Trở thành người phỏng vấn",
              "Trở thành giáo viên CNTT",
              "Trở thành một kiểm thử viên phần mềm giỏi",
              "Mở một quán cà phê nhỏ"
            ],
            "correct": 2,
            "why": "Linh kết bài bằng câu: **\"In the future, I want to be a great software tester.\"**"
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d22-ghep",
        "title": "Ghép câu: Xây dựng từng phần bài tự giới thiệu",
        "items": [
          {
            "vi": "Tôi là Minh, sinh viên năm ba ngành kỹ thuật phần mềm tại Đại học FPT.",
            "chips": [
              "I'm Minh,",
              "a third-year",
              "software engineering",
              "student",
              "at FPT University.",
              "in",
              "graduate"
            ],
            "answer": [
              "I'm Minh,",
              "a third-year",
              "software engineering",
              "student",
              "at FPT University."
            ]
          },
          {
            "vi": "Học kỳ trước, tôi đã xây dựng một trang web nhỏ.",
            "chips": [
              "Last semester,",
              "I",
              "built",
              "a small website.",
              "build",
              "tomorrow"
            ],
            "answer": [
              "Last semester,",
              "I",
              "built",
              "a small website."
            ]
          },
          {
            "vi": "Tôi có thể sử dụng Java, SQL và Git khá tốt.",
            "chips": [
              "I",
              "can use",
              "Java, SQL and Git",
              "quite well.",
              "am",
              "never"
            ],
            "answer": [
              "I",
              "can use",
              "Java, SQL and Git",
              "quite well."
            ]
          },
          {
            "vi": "Tôi cẩn thận và tôi giỏi kiểm thử trang web.",
            "chips": [
              "I'm careful,",
              "and",
              "I'm good at",
              "testing websites.",
              "test",
              "but"
            ],
            "answer": [
              "I'm careful,",
              "and",
              "I'm good at",
              "testing websites."
            ]
          },
          {
            "vi": "Tôi đang ứng tuyển kỳ thực tập này vì tôi muốn học hỏi từ đội ngũ của anh/chị.",
            "chips": [
              "I'm applying for",
              "this internship",
              "because",
              "I'd like to",
              "learn from your team.",
              "so",
              "apply"
            ],
            "answer": [
              "I'm applying for",
              "this internship",
              "because",
              "I'd like to",
              "learn from your team."
            ]
          },
          {
            "vi": "Trong tương lai, tôi muốn trở thành một lập trình viên phần mềm.",
            "chips": [
              "In the future,",
              "I want to be",
              "a software developer.",
              "was",
              "yesterday"
            ],
            "answer": [
              "In the future,",
              "I want to be",
              "a software developer."
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d22-dich",
        "title": "Dịch Việt → Anh: Câu tự giới thiệu phỏng vấn",
        "kind": "translate",
        "grammar": "Khung 4 phần: Present → Past (built) → Skills (can use) → Future (I'm applying for)",
        "items": [
          {
            "q": "Chuyên ngành của tôi là kỹ thuật phần mềm.",
            "answers": [
              "My major is software engineering."
            ],
            "hint": "Dùng từ **major** và **software engineering**."
          },
          {
            "q": "Học kỳ trước, tôi đã xây dựng một trang web cho một đồ án ở trường.",
            "answers": [
              "Last semester, I built a website for a school project.",
              "Last semester I built a website for a school project.",
              "I built a website for a school project last semester."
            ],
            "hint": "Quá khứ của **build** là **built**."
          },
          {
            "q": "Tôi có thể sử dụng Java và SQL khá tốt.",
            "answers": [
              "I can use Java and SQL quite well."
            ],
            "hint": "Dùng **can use ... quite well**."
          },
          {
            "q": "Tôi đang ứng tuyển vị trí thực tập sinh lập trình này.",
            "answers": [
              "I'm applying for this developer intern position.",
              "I am applying for this developer intern position."
            ],
            "hint": "Dùng cụm **I'm applying for + this developer intern position**."
          },
          {
            "q": "Tôi muốn có kinh nghiệm ở một công ty phần mềm.",
            "answers": [
              "I want to get experience in a software company.",
              "I'd like to get experience in a software company.",
              "I would like to get experience in a software company.",
              "I want to get experience at a software company.",
              "I'd like to get experience at a software company.",
              "I would like to get experience at a software company."
            ],
            "hint": "Dùng **want to** hoặc **I'd like to** + **get experience**."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d22-noi",
    "kind": "speaking",
    "title": "Nói: tự giới thiệu 60–90 giây kiểu phỏng vấn",
    "goal": "Tự tin trả lời trôi chảy 4 câu hỏi mở đầu phỏng vấn thực tập IT với nhịp ngắt cụm tự nhiên.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Trước khi bấm ghi âm",
        "items": [
          "Đọc to các câu trả lời mẫu để quen nhịp ngắt cụm.",
          "Áp dụng đúng khung 4 phần cho câu **\"Tell me about yourself.\"**",
          "Nói thật về chuyên ngành, kỹ năng và mục tiêu của chính bạn."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "Hello, I'm Minh, a third-year software engineering student at FPT University. Last semester, I built a small website with Java and SQL. I can use Git quite well, and I'm a quick learner. I'm applying for this internship because I'd like to learn from your team.",
            "vi": "Xin chào, tôi là Minh, sinh viên năm ba ngành kỹ thuật phần mềm ở Đại học FPT. Học kỳ trước, tôi đã xây dựng một trang web nhỏ bằng Java và SQL. Tôi dùng Git khá tốt và học rất nhanh. Tôi ứng tuyển kỳ thực tập này vì muốn học hỏi từ đội ngũ của anh/chị."
          },
          {
            "en": "My major is software engineering, and I study at FPT University.",
            "vi": "Chuyên ngành của tôi là kỹ thuật phần mềm, và tôi học tại Đại học FPT."
          },
          {
            "en": "I'm applying for this internship because I want to get experience in a software company.",
            "vi": "Tôi đang ứng tuyển kỳ thực tập này vì tôi muốn có kinh nghiệm tại một công ty phần mềm."
          },
          {
            "en": "I'm applying for this position because I'd like to learn from your team and use my Java skills.",
            "vi": "Tôi đang ứng tuyển vị trí này vì tôi muốn học hỏi từ nhóm của anh/chị và áp dụng các kỹ năng Java của mình."
          },
          {
            "en": "In the future, I want to be a software developer. Next year, I'm going to finish university and get an IT job.",
            "vi": "Trong tương lai, tôi muốn trở thành lập trình viên phần mềm. Năm sau, tôi dự định học xong đại học và tìm một công việc CNTT."
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói như đang phỏng vấn thật",
        "items": [
          "Không cần học thuộc lòng nguyên văn! Chỉ cần nhớ **4 cột mốc** trên 4 ngón tay: ==Hiện tại → Đã làm → Kỹ năng → Mục tiêu==.",
          "Nói theo **cụm ý**, nghỉ nửa giây sau mỗi cụm và nhấn rõ tên công nghệ (**Java, Python, SQL, Git**).",
          "Nếu lỡ quên 1 từ, hãy mỉm cười, dừng 1 nhịp rồi dùng câu ngắn hơn — nhà tuyển dụng đánh giá cao sự bình tĩnh hơn là nói nhanh.",
          "Thử nói 2 lượt: lượt 1 nhìn câu mẫu để quen miệng, lượt 2 tự thay bằng thông tin thật của bạn."
        ]
      },
      {
        "t": "speak",
        "id": "a0d22-luyen-noi",
        "part": "1",
        "questions": [
          "Tell me about yourself.",
          "What is your major?",
          "Why are you applying for this internship?",
          "What are your career goals?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d22-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 22",
    "goal": "Củng cố từ vựng phỏng vấn, khung 4 phần tự giới thiệu và ôn lại thì quá khứ đơn, can/can't, be going to, would like to, because/so.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Bộ bài tập hôm nay (29 câu)",
        "items": [
          "Điền từ (8 câu): luyện cụm **apply for**, **built** và ôn quá khứ đơn, **can**, **be going to**, **would like to**, **because/so**.",
          "Trắc nghiệm (6 câu): kiểm tra ngắt cụm, lỗi phỏng vấn, từ vựng và ngữ pháp nền.",
          "Ghép câu khung 4 phần (4 câu) và nghe chép chính tả 5 cụm phỏng vấn.",
          "Dịch Việt → Anh (6 câu) kết hợp kiến thức mới và ôn bài cũ."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d22-bt-dien",
        "title": "Bài 1: Điền một từ thích hợp vào chỗ trống",
        "kind": "fill",
        "grammar": "Ngày 22 + ôn quá khứ đơn, can, be going to, would like to, because/so",
        "items": [
          {
            "q": "I'm applying ___ this developer intern position.",
            "answers": [
              "for"
            ],
            "hint": "Cụm \"ứng tuyển vào\" dùng giới từ gì sau **apply**?"
          },
          {
            "q": "Last semester, I ___ (build) a small website for my school project.",
            "answers": [
              "built"
            ],
            "hint": "Dạng quá khứ bất quy tắc của **build**."
          },
          {
            "q": "Yesterday, I ___ (fix) two bugs in my Java program.",
            "answers": [
              "fixed"
            ],
            "hint": "Ôn quá khứ đơn (Ngày 16): thêm **-ed** vào **fix**."
          },
          {
            "q": "I ___ write SQL quite well, so I'm good at databases.",
            "answers": [
              "can"
            ],
            "hint": "Ôn động từ chỉ khả năng \"có thể\" (Ngày 18)."
          },
          {
            "q": "Next month, I am ___ to learn a new framework.",
            "answers": [
              "going"
            ],
            "hint": "Ôn cấu trúc dự định tương lai: **be ___ to + V** (Ngày 17)."
          },
          {
            "q": "I'm applying for this internship ___ I'd like to learn from your team.",
            "answers": [
              "because"
            ],
            "hint": "Ôn liên từ chỉ lý do \"bởi vì\" (Ngày 19)."
          },
          {
            "q": "I studied Python every day, ___ I can use it well.",
            "answers": [
              "so"
            ],
            "hint": "Ôn liên từ chỉ kết quả \"vì vậy / nên\" (Ngày 19)."
          },
          {
            "q": "I'd ___ to get experience in a software company.",
            "answers": [
              "like"
            ],
            "hint": "Ôn cấu trúc lịch sự diễn tả mong muốn: **I'd ___ to + V** (Ngày 17)."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d22-bt-trac-nghiem",
        "title": "Bài 2: Trắc nghiệm ngắt cụm, phỏng vấn & ôn ngữ pháp",
        "items": [
          {
            "q": "Trong buổi phỏng vấn, cách ngắt cụm ý (**/**) nào tự nhiên và dễ nghe nhất?",
            "options": [
              "My / name / is / Minh / I'm / a / student.",
              "My name is Minh / I'm a third-year student / at FPT University.",
              "My name is Minh I'm a third-year student at FPT University (không nghỉ).",
              "My name / is Minh I'm / a third-year / student at FPT University."
            ],
            "correct": 1,
            "why": "Ngắt theo từng cụm có nghĩa trọn vẹn (tên / năm học / trường học) giúp người phỏng vấn nắm ý ngay và bạn không bị hụt hơi."
          },
          {
            "q": "Khi được hỏi \"Tell me about yourself.\", câu nào sinh viên năm 3 KHÔNG nên nói?",
            "options": [
              "I'm a third-year software engineering student at FPT University.",
              "Last semester, I built a small website for a school project.",
              "I am graduate and I have 3 years experience.",
              "I'm applying for this internship because I'd like to learn from your team."
            ],
            "correct": 2,
            "why": "~~I am graduate~~ sai ngữ pháp, còn sinh viên năm 3 chưa đi làm không nên bịa ~~3 years experience~~. Hãy nói thật về chuyên ngành và đồ án ở trường."
          },
          {
            "q": "Từ **candidate** **/ˈkændɪdət/** có nghĩa là gì?",
            "options": [
              "người phỏng vấn",
              "ứng viên",
              "chuyên ngành",
              "vị trí công việc"
            ],
            "correct": 1,
            "why": "**candidate** là ứng viên (người đi phỏng vấn xin việc/thực tập). Người phỏng vấn là **interviewer**."
          },
          {
            "q": "Chọn câu hỏi thì quá khứ đơn ĐÚNG ngữ pháp (ôn Ngày 16):",
            "options": [
              "Did you built a website last semester?",
              "Do you built a website last semester?",
              "Did you build a website last semester?",
              "Were you build a website last semester?"
            ],
            "correct": 2,
            "why": "Trong câu hỏi quá khứ đơn với **Did**, động từ chính quay về dạng nguyên thể (**build**, không dùng ~~built~~)."
          },
          {
            "q": "Chọn câu ĐÚNG ngữ pháp với **can** và **good at** (ôn Ngày 18–19):",
            "options": [
              "I can to use Git, and I'm good at code.",
              "I can use Git, and I'm good at coding.",
              "I can using Git, and I'm good at coding.",
              "I can use Git, and I'm good at to code."
            ],
            "correct": 1,
            "why": "Sau **can** là động từ nguyên thể (**can use**); sau **good at** là danh từ hoặc V-ing (**good at coding**)."
          },
          {
            "q": "Chọn câu ĐÚNG với **because / so** và **be going to** (ôn Ngày 17 & 19):",
            "options": [
              "I want to be a developer, because I'm going to study Java.",
              "I'm going to study Java, so I want to be a developer.",
              "I want to be a developer, so I'm going to study Java.",
              "Because I want to be a developer, so I'm going to study Java."
            ],
            "correct": 2,
            "why": "**so** đứng trước kết quả (\"Tôi muốn làm lập trình viên, **nên** tôi dự định học Java\"). Tiếng Anh không dùng cả **because** và **so** trong cùng một câu."
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d22-bt-ghep",
        "title": "Bài 3: Ghép hoàn chỉnh khung 4 phần tự giới thiệu",
        "items": [
          {
            "vi": "Phần 1 (Hiện tại): Xin chào, tôi là Lan, sinh viên năm ba ngành CNTT tại Đại học FPT.",
            "chips": [
              "Hello, I'm Lan,",
              "a third-year",
              "IT student",
              "at FPT University.",
              "graduate",
              "on"
            ],
            "answer": [
              "Hello, I'm Lan,",
              "a third-year",
              "IT student",
              "at FPT University."
            ]
          },
          {
            "vi": "Phần 2 (Đã làm): Học kỳ trước, tôi đã học cơ sở dữ liệu và xây dựng một trang web.",
            "chips": [
              "Last semester,",
              "I studied",
              "databases",
              "and built",
              "a website.",
              "build",
              "next"
            ],
            "answer": [
              "Last semester,",
              "I studied",
              "databases",
              "and built",
              "a website."
            ]
          },
          {
            "vi": "Phần 3 (Kỹ năng): Tôi có thể dùng Python và Git, và tôi là người làm việc nhóm tốt.",
            "chips": [
              "I can use",
              "Python and Git,",
              "and I'm",
              "a good team player.",
              "to use",
              "but"
            ],
            "answer": [
              "I can use",
              "Python and Git,",
              "and I'm",
              "a good team player."
            ]
          },
          {
            "vi": "Phần 4 (Mục tiêu): Tôi đang ứng tuyển vị trí này vì tôi muốn có kinh nghiệm.",
            "chips": [
              "I'm applying for",
              "this position",
              "because",
              "I'd like to",
              "get experience.",
              "so",
              "apply"
            ],
            "answer": [
              "I'm applying for",
              "this position",
              "because",
              "I'd like to",
              "get experience."
            ]
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d22-bt-chinh-ta",
        "title": "Bài 4: Nghe chép 5 cụm từ phỏng vấn quan trọng",
        "items": [
          {
            "label": "Cụm 1 (tự giới thiệu)",
            "spell": "introduce myself",
            "answer": "introduce myself"
          },
          {
            "label": "Cụm 2 (ứng tuyển vị trí này)",
            "spell": "apply for this position",
            "answer": "apply for this position"
          },
          {
            "label": "Cụm 3 (chuyên ngành kỹ thuật phần mềm)",
            "spell": "software engineering major",
            "answer": "software engineering major"
          },
          {
            "label": "Cụm 4 (một cơ hội tuyệt vời)",
            "spell": "a great opportunity",
            "answer": "a great opportunity"
          },
          {
            "label": "Cụm 5 (mục tiêu sự nghiệp của tôi)",
            "spell": "my career goal",
            "answer": "my career goal"
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d22-bt-dich",
        "title": "Bài 5: Dịch Việt → Anh (tổng hợp Ngày 22 & ôn bài cũ)",
        "kind": "translate",
        "grammar": "Kết hợp khung phỏng vấn 4 phần với quá khứ đơn, can/can't, be going to, because/so",
        "items": [
          {
            "q": "Hãy kể cho tôi nghe về bản thân bạn.",
            "answers": [
              "Tell me about yourself."
            ],
            "hint": "Câu mở đầu phỏng vấn quen thuộc của bài hôm nay."
          },
          {
            "q": "Tháng trước, tôi đã xây dựng một trang web mới cùng nhóm của mình.",
            "answers": [
              "Last month, I built a new website with my team.",
              "Last month I built a new website with my team.",
              "I built a new website with my team last month."
            ],
            "hint": "Quá khứ của **build** là **built**; \"cùng nhóm của mình\" = **with my team**."
          },
          {
            "q": "Tôi có thể dùng Git và Python, nhưng tôi chưa nói tiếng Anh giỏi.",
            "answers": [
              "I can use Git and Python, but I can't speak English well yet.",
              "I can use Git and Python, but I cannot speak English well yet.",
              "I can use Git and Python, but I don't speak English well yet.",
              "I can use Git and Python, but I do not speak English well yet."
            ],
            "hint": "Ôn **can / can't ... well yet** (Ngày 18)."
          },
          {
            "q": "Tôi đang ứng tuyển kỳ thực tập này vì đây là một cơ hội tuyệt vời.",
            "answers": [
              "I'm applying for this internship because it's a great opportunity.",
              "I am applying for this internship because it is a great opportunity.",
              "I'm applying for this internship because it is a great opportunity.",
              "I am applying for this internship because it's a great opportunity.",
              "I'm applying for this internship because this is a great opportunity.",
              "I am applying for this internship because this is a great opportunity."
            ],
            "hint": "Dùng **I'm applying for ... because ... a great opportunity.**"
          },
          {
            "q": "Năm sau, tôi dự định tìm một công việc lập trình viên.",
            "answers": [
              "Next year, I'm going to get a developer job.",
              "Next year I'm going to get a developer job.",
              "Next year, I am going to get a developer job.",
              "Next year I am going to get a developer job.",
              "I'm going to get a developer job next year.",
              "I am going to get a developer job next year."
            ],
            "hint": "Ôn **be going to + get a ... job** (Ngày 17)."
          },
          {
            "q": "Tôi cẩn thận, nên tôi giỏi kiểm thử.",
            "answers": [
              "I'm careful, so I'm good at testing.",
              "I am careful, so I am good at testing.",
              "I'm careful, so I am good at testing.",
              "I am careful, so I'm good at testing."
            ],
            "hint": "Ôn **careful**, **so** và **good at + V-ing** (Ngày 19)."
          }
        ]
      }
    ]
  }
];
