/**
 * Tiếng Anh Nền tảng A0 — Ngày 23. Soạn 01/12/2026: Gemini soạn → Gemini soát vòng 1 → Claude duyệt cuối
 * (IPA đối chiếu Cambridge Anh-Anh, đáp án máy chấm, từ chưa dạy, câu tự nhiên). Kế hoạch: docs/en-nen-tang-a0.md.
 */
import type { Lesson } from '../data';

export const NGAY_23: Lesson[] = [
  {
    "id": "a0d23-am-tu",
    "kind": "vocab",
    "title": "Âm & từ: ôn đuôi -ed & trọng âm từ IT",
    "goal": "Phát âm đúng 3 cách đọc đuôi -ed của động từ làm dự án, nhấn đúng trọng âm và nhớ 16 từ vựng kể dự án IT.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài 1",
        "items": [
          "Ôn 3 cách đọc đuôi **-ed** (**/t/**, **/d/**, **/ɪd/**) với 12 động từ kể dự án.",
          "Ôn nhấn đúng trọng âm các từ IT và từ dự án hay đọc sai.",
          "Học 16 từ vựng cốt lõi về vai trò, tính năng và kết quả dự án.",
          "Luyện đọc thành tiếng 10 từ và câu mẫu cùng máy chấm phát âm."
        ]
      },
      {
        "t": "h",
        "text": "1. Ôn 3 cách đọc đuôi -ed với động từ dự án"
      },
      {
        "t": "p",
        "text": "Khi kể dự án đã hoàn thành trong phỏng vấn, bạn phải dùng **quá khứ đơn** (thêm **-ed** sau động từ có quy tắc). Như đã học ở Ngày 16, đuôi **-ed** có ==3 cách đọc== tuỳ theo **âm cuối** của động từ gốc:"
      },
      {
        "t": "table",
        "head": [
          "Nhóm âm",
          "Quy tắc nhớ nhanh",
          "Động từ dự án (IPA Anh-Anh)"
        ],
        "rows": [
          [
            "**/t/**",
            "Sau âm vô thanh (không rung cổ họng: /p, k, s, f, ʃ, tʃ/)",
            "**fixed** /fɪkst/ (đã sửa), **developed** /dɪˈveləpt/ (đã phát triển), **worked** /wɜːkt/ (đã làm việc), **finished** /ˈfɪnɪʃt/ (đã hoàn thành)"
          ],
          [
            "**/d/**",
            "Sau âm hữu thanh (rung cổ họng) và nguyên âm",
            "**designed** /dɪˈzaɪnd/ (đã thiết kế), **deployed** /dɪˈplɔɪd/ (đã triển khai), **improved** /ɪmˈpruːvd/ (đã cải thiện), **used** /juːzd/ (đã sử dụng), **learned** /lɜːnd/ (đã học — Anh-Anh còn viết **learnt** /lɜːnt/)"
          ],
          [
            "**/ɪd/**",
            "Chỉ sau âm **/t/** hoặc **/d/** (tạo thêm 1 âm tiết)",
            "**created** /kriˈeɪtɪd/ (đã tạo ra), **tested** /ˈtestɪd/ (đã kiểm thử), **presented** /prɪˈzentɪd/ (đã trình bày)"
          ]
        ]
      },
      {
        "t": "h",
        "text": "2. Trọng âm của động từ & từ vựng dự án IT"
      },
      {
        "t": "p",
        "text": "Dấu **ˈ** trong phiên âm đứng **ngay trước** âm tiết được nhấn mạnh (đọc to, rõ và cao hơn một chút). Đừng đọc các âm tiết đều đều như tiếng Việt:"
      },
      {
        "t": "table",
        "head": [
          "Nhấn âm tiết 1",
          "Nhấn âm tiết 2"
        ],
        "rows": [
          [
            "**DA**-ta-base /ˈdeɪtəbeɪs/, **FEA**-ture /ˈfiːtʃə/",
            "de-**SIGNED** /dɪˈzaɪnd/, de-**PLOYED** /dɪˈplɔɪd/"
          ],
          [
            "**DEAD**-line /ˈdedlaɪn/, **LOG**-in /ˈlɒɡɪn/",
            "de-**VE**-loped /dɪˈveləpt/, im-**PROVED** /ɪmˈpruːvd/"
          ],
          [
            "**PROB**-lem /ˈprɒbləm/, **MEM**-ber /ˈmembə/",
            "so-**LU**-tion /səˈluːʃn/, re-**SULT** /rɪˈzʌlt/"
          ],
          [
            "**U**-ser /ˈjuːzə/, **TES**-ted /ˈtestɪd/",
            "pre-**SEN**-ted /prɪˈzentɪd/, re-**SPON**-si-ble /rɪˈspɒnsəbl/"
          ]
        ]
      },
      {
        "t": "note",
        "title": "Lỗi phát âm người Việt hay nhầm",
        "items": [
          "Đọc mọi đuôi **-ed** thành /ɪd/: ~~worked /wɜːkɪd/~~, ~~fixed /fɪksɪd/~~, ~~used /juːzɪd/~~ → Chỉ có **created**, **tested**, **presented** (kết thúc bằng /t/ hoặc /d/) mới đọc **/ɪd/**. Các từ kia đọc gọn 1 âm tiết: **worked** /wɜːkt/, **fixed** /fɪkst/, **used** /juːzd/.",
          "Nuốt mất âm cuối /t/ hoặc /d/ làm người nghe tưởng là thì hiện tại: ~~I design~~ → phải bật nhẹ âm /d/ ở cuối: **I designed** /aɪ dɪˈzaɪnd/.",
          "Nhấn sai trọng âm: ~~de-ve-LOP~~ → đúng là **de-VE-loped** /dɪˈveləpt/; ~~SO-lu-tion~~ → đúng là **so-LU-tion** /səˈluːʃn/."
        ]
      },
      {
        "t": "h",
        "text": "3. Từ vựng kể về dự án (16 từ)"
      },
      {
        "t": "vocab",
        "items": [
          {
            "w": "feature",
            "pos": "n",
            "ipa": "/ˈfiːtʃə/",
            "vi": "tính năng (của phần mềm/ứng dụng)",
            "ex": "Our app had three main features.",
            "exVi": "Ứng dụng của chúng tôi có ba tính năng chính.",
            "more": "main /meɪn/ (adj): chính, chủ yếu"
          },
          {
            "w": "user",
            "pos": "n",
            "ipa": "/ˈjuːzə/",
            "vi": "người dùng",
            "ex": "Users can log in on the app.",
            "exVi": "Người dùng có thể đăng nhập trên ứng dụng.",
            "more": "Nhớ âm đầu là /j/ (đọc gần như 'diu-zơ'), không đọc ~~u-sơ~~."
          },
          {
            "w": "login",
            "pos": "n",
            "ipa": "/ˈlɒɡɪn/",
            "vi": "đăng nhập, chức năng đăng nhập",
            "ex": "I built the login feature.",
            "exVi": "Tôi đã xây dựng tính năng đăng nhập.",
            "more": "Khi viết liền **login** là danh từ; tách rời **log in** là động từ."
          },
          {
            "w": "database",
            "pos": "n",
            "ipa": "/ˈdeɪtəbeɪs/",
            "vi": "cơ sở dữ liệu (ôn Ngày 18)",
            "ex": "I designed the database with MySQL.",
            "exVi": "Tôi đã thiết kế cơ sở dữ liệu bằng MySQL.",
            "more": "MySQL là một hệ quản trị cơ sở dữ liệu rất phổ biến."
          },
          {
            "w": "front end",
            "pos": "n",
            "ipa": "/ˌfrʌnt ˈend/",
            "vi": "phần giao diện người dùng (thứ hiển thị trên màn hình)",
            "ex": "She built the front end.",
            "exVi": "Cô ấy đã xây dựng phần giao diện người dùng.",
            "more": "Nhấn chính vào **end**."
          },
          {
            "w": "back end",
            "pos": "n",
            "ipa": "/ˌbæk ˈend/",
            "vi": "hệ thống xử lý phía sau (máy chủ và cơ sở dữ liệu)",
            "ex": "I worked on the back end.",
            "exVi": "Tôi làm phần hệ thống phía sau.",
            "more": "Nhấn chính vào **end**."
          },
          {
            "w": "deadline",
            "pos": "n",
            "ipa": "/ˈdedlaɪn/",
            "vi": "hạn chót",
            "ex": "We finished before the deadline.",
            "exVi": "Chúng tôi đã hoàn thành trước hạn chót.",
            "more": "before /bɪˈfɔː/: trước; on time /ɒn taɪm/: đúng hạn"
          },
          {
            "w": "problem",
            "pos": "n",
            "ipa": "/ˈprɒbləm/",
            "vi": "vấn đề, sự cố",
            "ex": "We had a server problem.",
            "exVi": "Chúng tôi đã gặp một sự cố máy chủ."
          },
          {
            "w": "solution",
            "pos": "n",
            "ipa": "/səˈluːʃn/",
            "vi": "giải pháp",
            "ex": "That was a great solution.",
            "exVi": "Đó là một giải pháp tuyệt vời."
          },
          {
            "w": "result",
            "pos": "n",
            "ipa": "/rɪˈzʌlt/",
            "vi": "kết quả",
            "ex": "The result was great.",
            "exVi": "Kết quả rất tốt."
          },
          {
            "w": "responsible for",
            "pos": "adj",
            "ipa": "/rɪˈspɒnsəbl fɔː/",
            "vi": "chịu trách nhiệm về",
            "ex": "I was responsible for the API.",
            "exVi": "Tôi chịu trách nhiệm về phần API.",
            "more": "Luôn cần **to be** phía trước (**was responsible for**)."
          },
          {
            "w": "role",
            "pos": "n",
            "ipa": "/rəʊl/",
            "vi": "vai trò",
            "ex": "What was your role?",
            "exVi": "Vai trò của bạn là gì?"
          },
          {
            "w": "team leader",
            "pos": "n",
            "ipa": "/ˌtiːm ˈliːdə/",
            "vi": "trưởng nhóm",
            "ex": "My role was team leader.",
            "exVi": "Vai trò của tôi là trưởng nhóm."
          },
          {
            "w": "member",
            "pos": "n",
            "ipa": "/ˈmembə/",
            "vi": "thành viên",
            "ex": "There were four members in my team.",
            "exVi": "Có bốn thành viên trong nhóm tôi."
          },
          {
            "w": "app",
            "pos": "n",
            "ipa": "/æp/",
            "vi": "ứng dụng (viết tắt của application)",
            "ex": "We deployed the app on time.",
            "exVi": "Chúng tôi đã triển khai ứng dụng đúng hạn."
          },
          {
            "w": "task",
            "pos": "n",
            "ipa": "/tɑːsk/",
            "vi": "nhiệm vụ, đầu việc",
            "ex": "I finished my task before the deadline.",
            "exVi": "Tôi đã hoàn thành nhiệm vụ trước hạn chót."
          }
        ]
      },
      {
        "t": "phatam",
        "id": "a0d23-phat-am",
        "title": "Luyện phát âm: Đuôi -ed & câu kể dự án",
        "note": "Đọc to từng từ rồi đọc cả câu. Chú ý bật rõ âm cuối **/t/**, **/d/**, **/ɪd/** và giữ đúng trọng âm từ IT.",
        "items": [
          {
            "text": "fixed",
            "ipa": "fɪkst",
            "vi": "đã sửa (đuôi -ed đọc /t/)"
          },
          {
            "text": "developed",
            "ipa": "dɪveləpt",
            "vi": "đã phát triển (nhấn âm 2, đuôi /t/)"
          },
          {
            "text": "designed",
            "ipa": "dɪzaɪnd",
            "vi": "đã thiết kế (nhấn âm 2, đuôi /d/)"
          },
          {
            "text": "deployed",
            "ipa": "dɪplɔɪd",
            "vi": "đã triển khai (nhấn âm 2, đuôi /d/)"
          },
          {
            "text": "used",
            "ipa": "juːzd",
            "vi": "đã sử dụng (đuôi /d/)"
          },
          {
            "text": "created",
            "ipa": "krieɪtɪd",
            "vi": "đã tạo ra (đuôi /ɪd/)"
          },
          {
            "text": "tested",
            "ipa": "testɪd",
            "vi": "đã kiểm thử (đuôi /ɪd/)"
          },
          {
            "text": "I designed the database.",
            "ipa": "aɪ dɪzaɪnd ðə deɪtəbeɪs",
            "vi": "Tôi đã thiết kế cơ sở dữ liệu."
          },
          {
            "text": "We deployed the app before the deadline.",
            "ipa": "wiː dɪplɔɪd ði æp bɪfɔː ðə dedlaɪn",
            "vi": "Chúng tôi đã triển khai ứng dụng trước hạn chót."
          },
          {
            "text": "I was responsible for the back end.",
            "ipa": "aɪ wəz rɪspɒnsəbl fɔː ðə bæk end",
            "vi": "Tôi chịu trách nhiệm phần hệ thống phía sau."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d23-mau-cau",
    "kind": "conversation",
    "title": "Mẫu câu & hội thoại: Kể dự án theo khung STAR",
    "goal": "Kể mạch lạc về một dự án môn học theo 4 bước STAR rút gọn và hiểu bài nghe phỏng vấn về dự án IT.",
    "minutes": 15,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài 2",
        "items": [
          "Nắm khung **STAR rút gọn** (4 bước: Bối cảnh → Nhiệm vụ → Hành động → Kết quả).",
          "Tránh 3 lỗi kinh điển khi kể dự án (quên quá khứ, thiếu **was**, chỉ nói **we**).",
          "Thực hành hội thoại phỏng vấn dự án môn SWP391 (môn đồ án phần mềm ở Đại học FPT).",
          "Nghe hiểu bài phỏng vấn ứng viên kể dự án ứng dụng đặt phòng lab và ghép, dịch câu."
        ]
      },
      {
        "t": "p",
        "text": "**STAR** là khung kể chuyện rất phổ biến trong phỏng vấn, gồm 4 chữ cái: **S** = ==Situation== (Bối cảnh dự án là gì), **T** = ==Task== (Vai trò/nhiệm vụ của bạn), **A** = ==Action== (Những việc chính bạn đã làm), **R** = ==Result== (Kết quả và điều bạn học được). Ở trình độ A0, mỗi phần chỉ cần 1–2 câu ngắn gọn, rõ ràng. (Ghi chú: **course** /kɔːs/ = môn học/khóa học; **Spring Boot** = framework phổ biến của Java cho back end)."
      },
      {
        "t": "patterns",
        "rows": [
          {
            "formula": "S — It was a/an + N + for my + [môn học].",
            "vi": "**Situation (Bối cảnh)**: Giới thiệu dự án là gì, làm cho môn nào, nhóm mấy người (dùng quá khứ **was/were**).",
            "examples": [
              {
                "en": "It was a team project for my Software Engineering class.",
                "vi": "Đó là một dự án nhóm cho môn Kỹ thuật Phần mềm của tôi."
              },
              {
                "en": "It was a software project for my SWP391 course last semester.",
                "vi": "Đó là một dự án phần mềm cho môn SWP391 của tôi học kỳ trước."
              },
              {
                "en": "There were four members in my team.",
                "vi": "Có bốn thành viên trong nhóm của tôi."
              }
            ]
          },
          {
            "formula": "T — I was responsible for + N  /  My role was + N.",
            "vi": "**Task (Nhiệm vụ)**: Nói rõ vai trò và phần việc ==của riêng bạn==.",
            "examples": [
              {
                "en": "I was responsible for the back end.",
                "vi": "Tôi chịu trách nhiệm phần hệ thống phía sau."
              },
              {
                "en": "My role was team leader.",
                "vi": "Vai trò của tôi là trưởng nhóm."
              },
              {
                "en": "My main task was the login feature.",
                "vi": "Nhiệm vụ chính của tôi là tính năng đăng nhập."
              }
            ]
          },
          {
            "formula": "A — First / Then / After that, I + V-ed / V2 + O.  /  I used + [công nghệ] + to build + N.",
            "vi": "**Action (Hành động)**: Dùng từ nối thời gian và **I** + quá khứ đơn để kể từng việc bạn đã làm và công nghệ đã dùng (**used … to build …** = đã dùng … để xây dựng …).",
            "examples": [
              {
                "en": "First, I designed the database and created the login feature.",
                "vi": "Đầu tiên, tôi thiết kế cơ sở dữ liệu và tạo tính năng đăng nhập."
              },
              {
                "en": "Then, I used Spring Boot and MySQL to build the back end.",
                "vi": "Sau đó, tôi dùng Spring Boot và MySQL để xây dựng phần hệ thống phía sau."
              },
              {
                "en": "After that, I tested the API and fixed five bugs.",
                "vi": "Sau đó nữa, tôi kiểm thử API và sửa năm lỗi."
              }
            ]
          },
          {
            "formula": "R — Finally, we finished on time. / Our app had + N. / I learned + N.",
            "vi": "**Result (Kết quả)**: Chốt tiến độ, sản phẩm đạt được và kỹ năng bạn cải thiện.",
            "examples": [
              {
                "en": "Finally, we finished on time and presented the project.",
                "vi": "Cuối cùng, chúng tôi hoàn thành đúng hạn và trình bày dự án."
              },
              {
                "en": "Our app had three main features.",
                "vi": "Ứng dụng của chúng tôi có ba tính năng chính."
              },
              {
                "en": "I learned Spring Boot and improved my communication skills.",
                "vi": "Tôi đã học được Spring Boot và cải thiện kỹ năng giao tiếp."
              }
            ]
          }
        ]
      },
      {
        "t": "rule",
        "formula": "STAR = S (was/were) → T (I was responsible for...) → A (I + V-ed/V2) → R (we finished / I learned)",
        "vi": "Khi kể dự án đã xong, **các động từ kể việc đã làm** đều chia **quá khứ đơn** (**was/were**, **V-ed**, **built**, **had**). Kết hợp từ nối **First → Then → After that → Finally** để bài nói có cấu trúc rõ ràng."
      },
      {
        "t": "note",
        "title": "Lỗi hay nhầm khi kể dự án phỏng vấn",
        "items": [
          "Dùng thì hiện tại thay cho quá khứ: ~~I design the database.~~ → **I designed the database.** (Dự án đã xong ở học kỳ trước phải dùng quá khứ đơn.)",
          "Quên động từ **to be** trước **responsible**: ~~I responsible for the back end.~~ → **I was responsible for the back end.** (**responsible** là tính từ, bắt buộc có **was**.)",
          "Nói **we** mãi không rõ bạn làm gì: Nếu bạn chỉ nói ~~We built the app. We fixed the bugs.~~, nhà tuyển dụng không biết ==bạn== làm phần nào. Hãy dùng **I** ở bước Task và Action: **I built the login feature. I fixed the bugs.**"
        ]
      },
      {
        "t": "dialogue",
        "title": "Hội thoại: Phỏng vấn về dự án môn SWP391",
        "lines": [
          {
            "who": "Interviewer (Nhà tuyển dụng)",
            "role": "a",
            "text": "Tell me about a project you worked on.",
            "vi": "Hãy kể cho tôi nghe về một dự án bạn đã làm."
          },
          {
            "who": "Minh (Ứng viên)",
            "role": "b",
            "text": "Sure. It was a team project for my SWP391 course at FPT University last semester.",
            "vi": "Vâng ạ. Đó là một dự án nhóm cho môn SWP391 ở Đại học FPT học kỳ trước."
          },
          {
            "who": "Interviewer",
            "role": "a",
            "text": "What was your role in the team?",
            "vi": "Vai trò của bạn trong nhóm là gì?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "There were four members in my team. I was responsible for the back end.",
            "vi": "Nhóm tôi có bốn thành viên. Tôi chịu trách nhiệm phần hệ thống phía sau."
          },
          {
            "who": "Interviewer",
            "role": "a",
            "text": "What did you build, and what did you use?",
            "vi": "Bạn đã xây dựng gì và bạn đã dùng công nghệ nào?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "First, I designed the database with MySQL. Then, I used Spring Boot to build the login feature and the API.",
            "vi": "Đầu tiên, tôi thiết kế cơ sở dữ liệu bằng MySQL. Sau đó, tôi dùng Spring Boot để xây dựng tính năng đăng nhập và API."
          },
          {
            "who": "Interviewer",
            "role": "a",
            "text": "Did you have any problems?",
            "vi": "Bạn có gặp vấn đề nào không?"
          },
          {
            "who": "Minh",
            "role": "b",
            "text": "Yes, we had a server bug before the deadline. After that, I tested the API and fixed the problem. Finally, we finished on time, and our app had three main features.",
            "vi": "Có ạ, chúng tôi gặp một lỗi máy chủ trước hạn chót. Sau đó, tôi kiểm thử API và khắc phục sự cố đó. Cuối cùng, chúng tôi hoàn thành đúng hạn và ứng dụng có ba tính năng chính."
          }
        ]
      },
      {
        "t": "listen",
        "id": "a0d23-nghe",
        "title": "Bài nghe: Dự án ứng dụng đặt phòng lab",
        "note": "Nghe ứng viên Lan kể về một dự án khác rồi làm bài trắc nghiệm bên dưới. Chú ý 3 từ mới ngắn: **lab** /læb/ (phòng máy thực hành), **book** /bʊk/ (động từ: đặt phòng/đặt chỗ → **lab booking app** = ứng dụng đặt phòng lab), và **React** (framework làm giao diện front end).",
        "lines": [
          {
            "who": "Interviewer",
            "voice": "uk-nam",
            "text": "Lan, can you tell me about a project you worked on at university?",
            "vi": "Lan, bạn có thể kể cho tôi nghe về một dự án bạn đã làm ở trường đại học không?"
          },
          {
            "who": "Lan",
            "voice": "us-nu",
            "text": "Yes, sure. Last semester, I worked on a lab booking app for my Software Engineering class.",
            "vi": "Vâng, chắc chắn rồi ạ. Học kỳ trước, tôi đã làm một ứng dụng đặt phòng lab cho môn Kỹ thuật Phần mềm."
          },
          {
            "who": "Lan",
            "voice": "us-nu",
            "text": "There were five members in my team, and my role was team leader.",
            "vi": "Có năm thành viên trong nhóm tôi, và vai trò của tôi là trưởng nhóm."
          },
          {
            "who": "Lan",
            "voice": "us-nu",
            "text": "I was responsible for the front end, too.",
            "vi": "Tôi cũng chịu trách nhiệm phần giao diện người dùng."
          },
          {
            "who": "Interviewer",
            "voice": "uk-nam",
            "text": "What did you use for the front end?",
            "vi": "Bạn đã dùng gì cho phần giao diện người dùng?"
          },
          {
            "who": "Lan",
            "voice": "us-nu",
            "text": "First, I designed the user screen. Then, I used React to build the login feature and the lab room screen.",
            "vi": "Đầu tiên, tôi thiết kế màn hình người dùng. Sau đó, tôi dùng React để xây dựng tính năng đăng nhập và màn hình phòng lab."
          },
          {
            "who": "Lan",
            "voice": "us-nu",
            "text": "Before the deadline, we had a problem with the database, so I worked with my team members and tested the app again.",
            "vi": "Trước hạn chót, chúng tôi gặp vấn đề với cơ sở dữ liệu, nên tôi đã làm việc với các thành viên trong nhóm và kiểm thử lại ứng dụng."
          },
          {
            "who": "Lan",
            "voice": "us-nu",
            "text": "Finally, we deployed the app on time. Students can book lab rooms on the app, and I improved my communication skills.",
            "vi": "Cuối cùng, chúng tôi đã triển khai ứng dụng đúng hạn. Sinh viên có thể đặt phòng lab trên ứng dụng, và tôi đã cải thiện kỹ năng giao tiếp của mình."
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d23-nghe-hieu",
        "title": "Nghe hiểu: Dự án của Lan",
        "items": [
          {
            "q": "Dự án của Lan là ứng dụng gì?",
            "options": [
              "Ứng dụng học tiếng Anh",
              "Ứng dụng đặt phòng lab",
              "Ứng dụng gọi đồ ăn",
              "Ứng dụng xem phim"
            ],
            "correct": 1,
            "why": "Lan nói: **I worked on a lab booking app for my Software Engineering class.** (ứng dụng đặt phòng lab)."
          },
          {
            "q": "Vai trò của Lan trong nhóm là gì?",
            "options": [
              "Chỉ làm phần back end",
              "Trưởng nhóm và phụ trách front end",
              "Chỉ làm kiểm thử (tester)",
              "Làm một mình không có nhóm"
            ],
            "correct": 1,
            "why": "Lan nói: **my role was team leader** và **I was responsible for the front end, too.**"
          },
          {
            "q": "Lan đã dùng công nghệ nào cho phần front end?",
            "options": [
              "MySQL",
              "Spring Boot",
              "React",
              "Python"
            ],
            "correct": 2,
            "why": "Lan nói: **Then, I used React to build the login feature and the lab room screen.**"
          },
          {
            "q": "Trước hạn chót, nhóm của Lan gặp sự cố gì?",
            "options": [
              "Vấn đề với cơ sở dữ liệu",
              "Lỗi mạng Wi-Fi ở trường",
              "Thiếu thành viên trong nhóm",
              "Không có máy tính để kiểm thử"
            ],
            "correct": 0,
            "why": "Lan nói: **Before the deadline, we had a problem with the database...**"
          },
          {
            "q": "Kết quả cuối cùng của dự án là gì?",
            "options": [
              "Nhóm không hoàn thành kịp hạn chót",
              "Nhóm đã triển khai ứng dụng đúng hạn và sinh viên có thể đặt phòng lab",
              "Ứng dụng chỉ có chức năng đăng nhập",
              "Lan phải làm lại toàn bộ dự án"
            ],
            "correct": 1,
            "why": "Lan nói: **Finally, we deployed the app on time. Students can book lab rooms on the app...**"
          }
        ]
      },
      {
        "t": "build",
        "id": "a0d23-ghep",
        "title": "Ghép câu: Kể dự án theo STAR",
        "items": [
          {
            "vi": "Đó là một dự án nhóm cho môn Kỹ thuật Phần mềm của tôi.",
            "chips": [
              "It",
              "was",
              "a team project",
              "for",
              "my Software Engineering class.",
              "is",
              "were"
            ],
            "answer": [
              "It",
              "was",
              "a team project",
              "for",
              "my Software Engineering class."
            ]
          },
          {
            "vi": "Tôi chịu trách nhiệm phần hệ thống phía sau.",
            "chips": [
              "I",
              "was",
              "responsible for",
              "the back end.",
              "am",
              "front end."
            ],
            "answer": [
              "I",
              "was",
              "responsible for",
              "the back end."
            ]
          },
          {
            "vi": "Đầu tiên, tôi đã thiết kế cơ sở dữ liệu.",
            "chips": [
              "First,",
              "I",
              "designed",
              "the database.",
              "design",
              "Finally,"
            ],
            "answer": [
              "First,",
              "I",
              "designed",
              "the database."
            ]
          },
          {
            "vi": "Sau đó, tôi đã dùng Spring Boot và MySQL.",
            "chips": [
              "Then,",
              "I",
              "used",
              "Spring Boot",
              "and MySQL.",
              "use"
            ],
            "answer": [
              "Then,",
              "I",
              "used",
              "Spring Boot",
              "and MySQL."
            ]
          },
          {
            "vi": "Chúng tôi đã triển khai ứng dụng trước hạn chót.",
            "chips": [
              "We",
              "deployed",
              "the app",
              "before",
              "the deadline.",
              "deploy",
              "after"
            ],
            "answer": [
              "We",
              "deployed",
              "the app",
              "before",
              "the deadline."
            ]
          },
          {
            "vi": "Cuối cùng, chúng tôi hoàn thành dự án đúng hạn.",
            "chips": [
              "Finally,",
              "we",
              "finished",
              "the project",
              "on time.",
              "finish"
            ],
            "answer": [
              "Finally,",
              "we",
              "finished",
              "the project",
              "on time."
            ]
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d23-dich",
        "title": "Dịch Việt → Anh: Câu kể dự án",
        "kind": "translate",
        "grammar": "Quá khứ đơn (was/were, V-ed, had) và khung STAR",
        "items": [
          {
            "q": "Vai trò của tôi là trưởng nhóm.",
            "answers": [
              "My role was team leader."
            ],
            "hint": "My role was ..."
          },
          {
            "q": "Tôi chịu trách nhiệm tính năng đăng nhập.",
            "answers": [
              "I was responsible for the login feature."
            ],
            "hint": "I was responsible for the ..."
          },
          {
            "q": "Tôi đã kiểm thử API và sửa ba lỗi.",
            "answers": [
              "I tested the API and fixed three bugs.",
              "I tested the API and fixed 3 bugs."
            ],
            "hint": "I tested ... and fixed ..."
          },
          {
            "q": "Ứng dụng của chúng tôi có ba tính năng chính.",
            "answers": [
              "Our app had three main features.",
              "Our app had 3 main features."
            ],
            "hint": "Our app had ... (quá khứ của have)"
          },
          {
            "q": "Chúng tôi đã trình bày dự án vào tuần trước.",
            "answers": [
              "We presented the project last week."
            ],
            "hint": "We presented ... last week."
          }
        ]
      }
    ]
  },
  {
    "id": "a0d23-noi",
    "kind": "speaking",
    "title": "Nói: Kể 1 dự án môn học (60–90 giây)",
    "goal": "Tự tin kể lại một dự án môn học trong 60–90 giây theo khung STAR và trả lời được các câu hỏi nối tiếp.",
    "minutes": 8,
    "blocks": [
      {
        "t": "recap",
        "title": "Mục tiêu bài 3",
        "items": [
          "Đọc thuộc cấu trúc bài kể dự án mẫu 6 câu theo đúng 4 phần **S → T → A → R**.",
          "Áp dụng mẹo nói chậm, ngắt cụm và nhấn mạnh chủ ngữ **I**.",
          "Tự trả lời 5 câu hỏi phỏng vấn ngắn về dự án môn học của chính bạn."
        ]
      },
      {
        "t": "examples",
        "items": [
          {
            "en": "Last semester, I worked on a team project for my SWP391 course at FPT University.",
            "vi": "(S) Học kỳ trước, tôi làm một dự án nhóm cho môn SWP391 tại Đại học FPT."
          },
          {
            "en": "There were four members in my team, and I was responsible for the back end.",
            "vi": "(T) Nhóm tôi có bốn thành viên, và tôi chịu trách nhiệm phần hệ thống phía sau."
          },
          {
            "en": "First, I designed the database with MySQL and created the login feature.",
            "vi": "(A1) Đầu tiên, tôi thiết kế cơ sở dữ liệu bằng MySQL và tạo tính năng đăng nhập."
          },
          {
            "en": "Then, I used Java and Spring Boot to build the API for our app.",
            "vi": "(A2) Sau đó, tôi dùng Java và Spring Boot để xây dựng API cho ứng dụng của chúng tôi."
          },
          {
            "en": "Before the deadline, we had a server problem, so I tested the API and fixed the bug.",
            "vi": "(A3) Trước hạn chót, chúng tôi gặp sự cố máy chủ, nên tôi kiểm thử API và sửa lỗi đó."
          },
          {
            "en": "Finally, we deployed the app on time. It had three main features, and I improved my coding and team skills.",
            "vi": "(R) Cuối cùng, chúng tôi triển khai ứng dụng đúng hạn. Ứng dụng có ba tính năng chính, và tôi đã cải thiện kỹ năng lập trình cũng như làm việc nhóm."
          }
        ]
      },
      {
        "t": "note",
        "title": "Mẹo dám nói khi kể dự án 60–90 giây",
        "items": [
          "Đếm 4 ngón tay cho 4 chữ **S – T – A – R**: ngón 1 nói tên dự án/môn học, ngón 2 nói **I was responsible for...**, ngón 3 dùng **First / Then** kể việc **I** đã làm, ngón 4 dùng **Finally** chốt kết quả.",
          "Thay tên công nghệ và vai trò bằng dự án thật của bạn (ví dụ: đổi **back end** thành **front end**, đổi **Java** thành **Python**). Nói chuyện thật sẽ đỡ run hơn nhiều!",
          "Ngắt hơi sau mỗi cụm ngắn (như đã luyện ở Ngày 22) và bật rõ đuôi **-ed** (**designed**, **used**, **fixed**, **deployed**). Không cần nói nhanh.",
          "Nếu nhà tuyển dụng hỏi tiếp mà bạn nghe chưa rõ, hãy bình tĩnh dùng câu cứu nguy Ngày 20: **Sorry, could you repeat that, please?**"
        ]
      },
      {
        "t": "speak",
        "id": "a0d23-luyen-noi",
        "part": "1",
        "questions": [
          "Tell me about a project you worked on at university.",
          "How many members were there in your team, and what was your role?",
          "What were you responsible for in that project?",
          "What programming language or database did you use?",
          "Did you finish the project on time, and what did you learn?"
        ],
        "muc": "a0"
      }
    ]
  },
  {
    "id": "a0d23-bai-tap",
    "kind": "homework",
    "title": "Bài tập Ngày 23",
    "goal": "Củng cố quá khứ đơn khi kể dự án, nghe chép 5 động từ -ed và ôn lại khung tự giới thiệu, can, because.",
    "minutes": 7,
    "blocks": [
      {
        "t": "recap",
        "title": "Nội dung bài tập (25 câu)",
        "items": [
          "Điền từ (8 câu): chia quá khứ đơn kể dự án + ôn **can** và **because**.",
          "Trắc nghiệm (6 câu): kiểm tra lỗi kể dự án, phát âm **-ed** và ôn khung tự giới thiệu.",
          "Nghe chép (5 mục): nghe và gõ chính xác 5 động từ quá khứ đuôi **-ed**.",
          "Dịch Việt → Anh (6 câu): kể dự án kết hợp ôn tự giới thiệu, **can** và **because**."
        ]
      },
      {
        "t": "quiz",
        "id": "a0d23-bt-dien",
        "title": "Phần 1: Điền từ vào chỗ trống (8 câu)",
        "kind": "fill",
        "grammar": "Quá khứ đơn (Ngày 15, 16, 23) + ôn can (Ngày 18) & because (Ngày 19)",
        "items": [
          {
            "q": "I ___ responsible for the front end in my team project.",
            "answers": [
              "was"
            ],
            "hint": "Quá khứ của am/is với chủ ngữ I"
          },
          {
            "q": "First, I ___ (design) the database for the app.",
            "answers": [
              "designed"
            ],
            "hint": "Quá khứ đơn của design"
          },
          {
            "q": "Then, I ___ (use) Java and MySQL for the back end.",
            "answers": [
              "used"
            ],
            "hint": "Quá khứ đơn của use"
          },
          {
            "q": "We ___ (deploy) the app before the deadline.",
            "answers": [
              "deployed"
            ],
            "hint": "Quá khứ đơn của deploy"
          },
          {
            "q": "I ___ (build) the login feature last semester.",
            "answers": [
              "built"
            ],
            "hint": "Quá khứ bất quy tắc của build (Ngày 22)"
          },
          {
            "q": "Finally, we ___ (finish) the project on time.",
            "answers": [
              "finished"
            ],
            "hint": "Quá khứ đơn của finish"
          },
          {
            "q": "(Ôn) I ___ code in Java and Python quite well.",
            "answers": [
              "can"
            ],
            "hint": "Ôn Ngày 18: động từ chỉ khả năng (có thể)"
          },
          {
            "q": "(Ôn) I want to be a developer ___ I love coding.",
            "answers": [
              "because"
            ],
            "hint": "Ôn Ngày 19: từ nối chỉ lý do (bởi vì)"
          }
        ]
      },
      {
        "t": "mcq",
        "id": "a0d23-bt-trac-nghiem",
        "title": "Phần 2: Trắc nghiệm (6 câu)",
        "items": [
          {
            "q": "Câu nào ĐÚNG khi kể về vai trò của bạn trong dự án đã xong?",
            "options": [
              "I responsible for the back end.",
              "I am responsible for the back end last semester.",
              "I was responsible for the back end.",
              "I were responsible for the back end."
            ],
            "correct": 2,
            "why": "**responsible** là tính từ nên bắt buộc có động từ **to be**; kể dự án đã xong với **I** dùng **was**."
          },
          {
            "q": "Động từ nào có đuôi **-ed** đọc là **/ɪd/**?",
            "options": [
              "fixed",
              "designed",
              "created",
              "developed"
            ],
            "correct": 2,
            "why": "**create** kết thúc bằng âm /t/ nên **created** đọc /kriˈeɪtɪd/. **fixed** và **developed** đọc /t/, còn **designed** đọc /d/."
          },
          {
            "q": "(Ôn) Trong khung tự giới thiệu 4 phần (Present → Past → Skills → Future), câu **I'm applying for the software intern position.** thuộc phần nào?",
            "options": [
              "Present (Hiện tại)",
              "Past (Quá khứ)",
              "Skills (Kỹ năng)",
              "Future (Tương lai)"
            ],
            "correct": 0,
            "why": "Phần **Present** giới thiệu bạn là ai, đang học gì và đang ứng tuyển vị trí nào."
          },
          {
            "q": "(Ôn) Câu nào ĐÚNG ngữ pháp với **can**?",
            "options": [
              "I can to use SQL.",
              "I can using SQL.",
              "I can use SQL.",
              "I am can use SQL."
            ],
            "correct": 2,
            "why": "Sau **can** luôn dùng động từ nguyên thể không **to**, không thêm **-ing** và không đi cùng **am**."
          },
          {
            "q": "(Ôn) Chọn từ nối đúng: **We had a server bug, ___ I tested the API again.**",
            "options": [
              "because",
              "so",
              "but",
              "or"
            ],
            "correct": 1,
            "why": "Vế trước là nguyên nhân (gặp lỗi máy chủ), vế sau là kết quả (tôi kiểm thử lại API) nên dùng **so** (vì vậy)."
          },
          {
            "q": "(Ôn) Câu nào phù hợp cho phần **Future (Tương lai)** khi tự giới thiệu phỏng vấn?",
            "options": [
              "I built a small website last semester.",
              "My major is Software Engineering.",
              "I can use Java and GitHub.",
              "I want to learn from your team and improve my skills in this internship."
            ],
            "correct": 3,
            "why": "Phần **Future** nói về mục tiêu sắp tới với **want to**, **be going to** hoặc **My goal is...**."
          }
        ]
      },
      {
        "t": "dictation",
        "id": "a0d23-bt-nghe-chep",
        "title": "Phần 3: Nghe chép 5 động từ -ed",
        "items": [
          {
            "label": "Động từ 1 (đã thiết kế — đuôi /d/)",
            "spell": "designed",
            "answer": "designed"
          },
          {
            "label": "Động từ 2 (đã tạo ra — đuôi /ɪd/)",
            "spell": "created",
            "answer": "created"
          },
          {
            "label": "Động từ 3 (đã phát triển — đuôi /t/)",
            "spell": "developed",
            "answer": "developed"
          },
          {
            "label": "Động từ 4 (đã triển khai — đuôi /d/)",
            "spell": "deployed",
            "answer": "deployed"
          },
          {
            "label": "Động từ 5 (đã trình bày — đuôi /ɪd/)",
            "spell": "presented",
            "answer": "presented"
          }
        ]
      },
      {
        "t": "quiz",
        "id": "a0d23-bt-dich",
        "title": "Phần 4: Dịch Việt → Anh (6 câu)",
        "kind": "translate",
        "grammar": "Kể dự án (Ngày 23) + ôn tự giới thiệu (Ngày 22), can (Ngày 18), because (Ngày 19)",
        "items": [
          {
            "q": "Tôi đã khắc phục sự cố này trước hạn chót.",
            "answers": [
              "I fixed this problem before the deadline.",
              "I fixed the problem before the deadline."
            ],
            "hint": "I fixed ... before the deadline."
          },
          {
            "q": "Nhóm tôi có bốn thành viên và tôi là trưởng nhóm.",
            "answers": [
              "There were four members in my team, and I was team leader.",
              "There were 4 members in my team, and I was team leader.",
              "There were four members in my team, and I was the team leader.",
              "There were 4 members in my team, and I was the team leader.",
              "My team had four members, and I was team leader.",
              "My team had 4 members, and I was team leader.",
              "My team had four members, and I was the team leader.",
              "My team had 4 members, and I was the team leader.",
              "There were four members in my team and I was team leader.",
              "There were 4 members in my team and I was team leader.",
              "There were four members in my team and I was the team leader.",
              "There were 4 members in my team and I was the team leader.",
              "My team had four members and I was team leader.",
              "My team had 4 members and I was team leader.",
              "My team had four members and I was the team leader.",
              "My team had 4 members and I was the team leader."
            ],
            "hint": "There were ... in my team, and I was ..."
          },
          {
            "q": "(Ôn) Tôi đang ứng tuyển vị trí thực tập sinh phần mềm.",
            "answers": [
              "I'm applying for the software intern position.",
              "I am applying for the software intern position.",
              "I'm applying for a software intern position.",
              "I am applying for a software intern position."
            ],
            "hint": "Ôn Ngày 22: I'm applying for the ... position."
          },
          {
            "q": "(Ôn) Tôi có thể dùng Python và SQL khá tốt.",
            "answers": [
              "I can use Python and SQL quite well."
            ],
            "hint": "Ôn Ngày 18: I can use ... quite well."
          },
          {
            "q": "(Ôn) Tôi thích lập trình vì nó thú vị.",
            "answers": [
              "I like coding because it's interesting.",
              "I like coding because it is interesting.",
              "I like to code because it's interesting.",
              "I like to code because it is interesting."
            ],
            "hint": "Ôn Ngày 6 & 19: I like ... because it is ..."
          },
          {
            "q": "(Ôn) Mục tiêu của tôi là trở thành một lập trình viên.",
            "answers": [
              "My goal is to be a developer.",
              "My goal is to be a software developer."
            ],
            "hint": "Ôn Ngày 4 & 22: My goal is to be a ..."
          }
        ]
      }
    ]
  }
];
