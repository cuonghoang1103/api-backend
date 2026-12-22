/** SINH TỰ ĐỘNG bằng scripts/roadmap-dung-dinh-huong.py từ content/roadmap/_nguon/*.txt — đừng sửa tay. */
import type { SeedRoadmap } from './roadmap.seed.js';

export const DINH_HUONG: SeedRoadmap[] = [
 {
  "slug": "kinh-doanh-phap-ly",
  "title": "Tiền, thuế và pháp lý căn bản cho người làm phần mềm ở Việt Nam",
  "type": "skill",
  "icon": "Coins",
  "color": "#15803d",
  "description": "Dòng tiền, định giá, hợp đồng, hoá đơn, thuế, hộ kinh doanh hay công ty, bản quyền, dữ liệu cá nhân và tránh nợ. Con số và luật đều dẫn văn bản chính thức, kiểm ngày 22/12/2026. Đây là kiến thức để biết hỏi gì, không phải tư vấn thuế hay pháp lý.",
  "stages": [
   {
    "label": "1 · Tiền của bản thân",
    "nodes": [
     {
      "title": "Dòng tiền cá nhân và ngân sách",
      "subtitle": "Personal cash flow",
      "kind": "primary",
      "description": "Biết chính xác tiền vào, tiền ra và số tháng chịu được.",
      "resources": [
       {
        "type": "official",
        "title": "CFPB — Your Money, Your Goals (tham khảo)",
        "url": "https://www.consumerfinance.gov/consumer-tools/educator-tools/your-money-your-goals/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Quỹ dự phòng và rủi ro",
      "subtitle": "Emergency fund",
      "kind": "primary",
      "description": "Có kế hoạch quỹ dự phòng thực tế.",
      "resources": [
       {
        "type": "official",
        "title": "Bảo hiểm tiền gửi Việt Nam",
        "url": "https://div.gov.vn/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Nợ: cái nào tuyệt đối tránh",
      "subtitle": "Debt to avoid",
      "kind": "primary",
      "description": "Đọc được chi phí thật của một khoản vay và biết từ chối.",
      "resources": [
       {
        "type": "official",
        "title": "Bộ luật Dân sự 91/2015/QH13 (hiệu lực 01/01/2017)",
        "url": "https://vanban.chinhphu.vn/?pageid=27160&docid=183188"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án: kế hoạch tiền sáu tháng",
      "subtitle": "Project: a six-month money plan",
      "kind": "primary",
      "description": "Có kế hoạch tiền giúp thử nghiệm mà không ảnh hưởng cuộc sống.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "2 · Báo giá và hợp đồng",
    "nodes": [
     {
      "title": "Báo giá dự án phần mềm",
      "subtitle": "Pricing software work",
      "kind": "primary",
      "description": "Lập được báo giá có phạm vi, mốc và điều không bao gồm.",
      "resources": [
       {
        "type": "article",
        "title": "Stripe — SaaS pricing models",
        "url": "https://stripe.com/resources/more/saas-pricing-models-101"
       }
      ],
      "side": "right"
     },
     {
      "title": "Hợp đồng cần có gì",
      "subtitle": "What a contract must cover",
      "kind": "primary",
      "description": "Đọc được hợp đồng dịch vụ và biết thiếu gì.",
      "resources": [
       {
        "type": "official",
        "title": "Bộ luật Dân sự 91/2015/QH13 — phần Hợp đồng",
        "url": "https://vanban.chinhphu.vn/?pageid=27160&docid=183188"
       }
      ],
      "side": "left"
     },
     {
      "title": "Quyền với phần mềm bạn viết",
      "subtitle": "Who owns the code",
      "kind": "primary",
      "description": "Biết ai sở hữu code và dùng mã nguồn mở đúng điều kiện.",
      "resources": [
       {
        "type": "official",
        "title": "Luật 131/2025/QH15 sửa đổi Luật Sở hữu trí tuệ",
        "url": "https://vanban.chinhphu.vn/?pageid=27160&docid=216511"
       },
       {
        "type": "official",
        "title": "Cục Sở hữu trí tuệ",
        "url": "https://www.ipvietnam.gov.vn/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Nghiệm thu, thu tiền, khách trả chậm",
      "subtitle": "Getting paid",
      "kind": "primary",
      "description": "Có quy trình nghiệm thu và nhắc thanh toán.",
      "resources": [
       {
        "type": "official",
        "title": "Atlassian — How to run effective meetings (chốt việc bằng văn bản)",
        "url": "https://www.atlassian.com/blog/teamwork/how-to-run-effective-meetings"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dự án: bộ hồ sơ nhận việc tự do",
      "subtitle": "Project: your freelance kit",
      "kind": "primary",
      "description": "Có bộ hồ sơ nhận việc dùng lại được.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "3 · Hộ kinh doanh hay công ty",
    "nodes": [
     {
      "title": "Đọc một văn bản pháp luật",
      "subtitle": "How to read a Vietnamese legal text",
      "kind": "primary",
      "description": "Tự tìm và đọc đúng văn bản gốc còn hiệu lực.",
      "resources": [
       {
        "type": "official",
        "title": "Cổng văn bản Chính phủ",
        "url": "https://vanban.chinhphu.vn/"
       },
       {
        "type": "official",
        "title": "Công báo điện tử",
        "url": "https://congbao.chinhphu.vn/"
       },
       {
        "type": "official",
        "title": "Toàn văn Nghị định 141/2026/NĐ-CP",
        "url": "https://xaydungchinhsach.chinhphu.vn/toan-van-nghi-dinh-so-141-2026-nd-cp-nang-nguong-doanh-thu-khong-phai-chiu-thue-len-1-ty-dong-119260504154326455.htm"
       }
      ],
      "side": "right"
     },
     {
      "title": "Khi nào cần đăng ký kinh doanh",
      "subtitle": "When to register",
      "kind": "primary",
      "description": "Biết hỏi đúng cơ quan về nghĩa vụ đăng ký của mình.",
      "resources": [
       {
        "type": "official",
        "title": "Chính phủ — Hồ sơ, trình tự đăng ký hộ kinh doanh (NĐ 168/2025/NĐ-CP)",
        "url": "https://xaydungchinhsach.chinhphu.vn/quy-dinh-ho-so-trinh-tu-thu-tuc-dang-ky-thanh-lap-ho-kinh-doanh-119250702172916754.htm"
       },
       {
        "type": "official",
        "title": "Hộ kinh doanh có được đăng ký ngành CNTT?",
        "url": "https://baochinhphu.vn/ho-kinh-doanh-co-duoc-dang-ky-nganh-nghe-cong-nghe-thong-tin-102250904092606511.htm"
       }
      ],
      "side": "left"
     },
     {
      "title": "So hộ kinh doanh và công ty",
      "subtitle": "Household business vs company",
      "kind": "primary",
      "description": "So sánh được hai loại hình theo tình huống của mình.",
      "resources": [
       {
        "type": "official",
        "title": "Chính phủ — Toàn văn Nghị định 168/2025/NĐ-CP về đăng ký doanh nghiệp",
        "url": "https://xaydungchinhsach.chinhphu.vn/toan-van-nghi-dinh-168-2025-nd-cp-ve-dang-ky-doanh-nghiep-119250702175708554.htm"
       },
       {
        "type": "official",
        "title": "Cổng thông tin quốc gia về đăng ký doanh nghiệp",
        "url": "https://dangkykinhdoanh.gov.vn/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Thuế: ngưỡng và nghĩa vụ hiện hành",
      "subtitle": "Taxes: current thresholds",
      "kind": "primary",
      "description": "Biết ngưỡng hiện hành, văn bản gốc và điều cần hỏi cơ quan thuế.",
      "resources": [
       {
        "type": "official",
        "title": "Chính phủ — Toàn văn Nghị định 141/2026/NĐ-CP",
        "url": "https://xaydungchinhsach.chinhphu.vn/toan-van-nghi-dinh-so-141-2026-nd-cp-nang-nguong-doanh-thu-khong-phai-chiu-thue-len-1-ty-dong-119260504154326455.htm"
       },
       {
        "type": "official",
        "title": "Công báo — Luật Quản lý thuế 108/2025/QH15",
        "url": "https://congbao.chinhphu.vn/van-ban/luat-so-108-2025-qh15-468670.htm"
       }
      ],
      "side": "left"
     },
     {
      "title": "Hoá đơn và sổ sách tối thiểu",
      "subtitle": "Invoices and basic books",
      "kind": "primary",
      "description": "Giữ được sổ sách đủ để khai báo và nhìn ra lãi lỗ.",
      "resources": [
       {
        "type": "official",
        "title": "Chính phủ — Lưu ý về hoá đơn điện tử của hộ kinh doanh",
        "url": "https://xaydungchinhsach.chinhphu.vn/luu-y-ve-dang-ky-dia-diem-kinh-doanh-va-dang-ky-su-dung-hoa-don-dien-tu-cua-ho-kinh-doanh-119251008173256643.htm"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dự án: một buổi tư vấn chuẩn bị kỹ",
      "subtitle": "Project: a well-prepared consultation",
      "kind": "primary",
      "description": "Có câu trả lời chính thức cho tình huống của mình.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "4 · Khách hàng, dữ liệu, tuân thủ",
    "nodes": [
     {
      "title": "Bảo vệ dữ liệu cá nhân của người dùng",
      "subtitle": "Personal data protection",
      "kind": "primary",
      "description": "Có bản đồ dữ liệu và biết nghĩa vụ chính với người dùng.",
      "resources": [
       {
        "type": "official",
        "title": "Công báo — Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15",
        "url": "https://congbaocdn.chinhphu.vn/CongBaoCP/VanBan/2025/6/45578/57730-1-2025971-97291-2025-qh15.pdf"
       },
       {
        "type": "official",
        "title": "Công báo — Nghị định 356/2025/NĐ-CP",
        "url": "https://congbaocdn.chinhphu.vn/180507251028987904/2026/1/17/356signed-1768638052103952849513.pdf"
       }
      ],
      "side": "left"
     },
     {
      "title": "Bán hàng trực tuyến đúng luật",
      "subtitle": "Selling online lawfully",
      "kind": "primary",
      "description": "Có trang bán minh bạch và biết văn bản cần theo.",
      "resources": [
       {
        "type": "official",
        "title": "Bộ Công Thương — Luật Thương mại điện tử 2025 có hiệu lực từ 01/7/2026",
        "url": "https://vioit.moit.gov.vn/vn/tin-hoat-dong-nganh/luat-thuong-mai-dien-tu-2025-co-hieu-luc-tu-1-7-2026-6816.4056.html"
       }
      ],
      "side": "left"
     },
     {
      "title": "Tên, tên miền và nhãn hiệu",
      "subtitle": "Names, domains and trademarks",
      "kind": "primary",
      "description": "Chọn được tên ít rủi ro và biết việc nào phải đăng ký riêng.",
      "resources": [
       {
        "type": "official",
        "title": "WIPO — Global Brand Database",
        "url": "https://branddb.wipo.int/"
       },
       {
        "type": "official",
        "title": "WIPO — Trademarks",
        "url": "https://www.wipo.int/trademarks/en/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Làm thuê, làm thêm và làm riêng",
      "subtitle": "Employment and side projects",
      "kind": "primary",
      "description": "Làm dự án riêng mà không vi phạm cam kết với nơi làm việc.",
      "resources": [
       {
        "type": "official",
        "title": "Bộ luật Lao động 45/2019/QH14",
        "url": "https://vanban.chinhphu.vn/?pageid=27160&docid=198540"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án: bộ trang pháp lý của sản phẩm",
      "subtitle": "Project: your product's legal pages",
      "kind": "primary",
      "description": "Có bộ trang pháp lý trung thực cho sản phẩm.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "5 · Lãi lỗ và quyết định",
    "nodes": [
     {
      "title": "Đọc lãi lỗ và dòng tiền sản phẩm",
      "subtitle": "Profit and cash flow",
      "kind": "primary",
      "description": "Đọc được sức khoẻ tài chính của một sản phẩm nhỏ.",
      "resources": [
       {
        "type": "official",
        "title": "Khan Academy — Finance and capital markets",
        "url": "https://www.khanacademy.org/economics-finance-domain/core-finance"
       }
      ],
      "side": "right"
     },
     {
      "title": "Nhận thanh toán và đối soát",
      "subtitle": "Getting paid online and reconciling",
      "kind": "primary",
      "description": "Đối soát được tiền về với đơn hàng và biết phí thật.",
      "resources": [
       {
        "type": "official",
        "title": "Stripe — Webhooks best practices (tham khảo kỹ thuật)",
        "url": "https://docs.stripe.com/webhooks#best-practices"
       }
      ],
      "side": "right"
     },
     {
      "title": "Góp vốn, chia phần, làm chung",
      "subtitle": "Co-founders and equity",
      "kind": "primary",
      "description": "Nói được chuyện khó trước khi làm chung.",
      "resources": [
       {
        "type": "article",
        "title": "YC Startup Library",
        "url": "https://www.ycombinator.com/library"
       }
      ],
      "side": "left"
     },
     {
      "title": "Tránh lừa đảo và lời hứa làm giàu",
      "subtitle": "Scams and get-rich promises",
      "kind": "primary",
      "description": "Nhận ra các dấu hiệu lừa đảo và biết dừng.",
      "resources": [
       {
        "type": "official",
        "title": "Bộ Công an",
        "url": "https://bocongan.gov.vn/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án cuối: bản đồ tài chính và pháp lý một trang",
      "subtitle": "Capstone: one-page money and legal map",
      "kind": "primary",
      "description": "Có bản đồ một trang về tiền và pháp lý, biết việc cần làm tiếp.",
      "resources": [],
      "side": "center"
     }
    ]
   }
  ]
 },
 {
  "slug": "ky-nang-di-lam",
  "title": "Kỹ năng đi làm cho người làm phần mềm",
  "type": "skill",
  "icon": "MessageSquare",
  "color": "#0369a1",
  "description": "Phần không nằm trong code nhưng quyết định bạn được giao việc gì: giao tiếp, viết, họp, nhận góp ý, ước lượng, tiếng Anh kỹ thuật, bảo mật thông tin, tìm việc và phỏng vấn. Bước nào cũng có một việc làm ngay.",
  "stages": [
   {
    "label": "1 · Giao tiếp hằng ngày",
    "nodes": [
     {
      "title": "Báo tiến độ ngắn gọn",
      "subtitle": "Status updates people read",
      "kind": "primary",
      "description": "Báo tiến độ trong một phút, có kết quả và vướng mắc rõ.",
      "resources": [
       {
        "type": "article",
        "title": "Atlassian — Stand-ups",
        "url": "https://www.atlassian.com/agile/scrum/standups"
       }
      ],
      "side": "right"
     },
     {
      "title": "Hỏi và nhờ giúp đúng cách",
      "subtitle": "Asking for help",
      "kind": "primary",
      "description": "Đặt câu hỏi giúp người khác trả lời ngay.",
      "resources": [
       {
        "type": "article",
        "title": "No Hello",
        "url": "https://nohello.net/en/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Làm việc bất đồng bộ",
      "subtitle": "Async and remote work",
      "kind": "primary",
      "description": "Viết tin nhắn tự đủ ý và ghi lại quyết định đúng chỗ.",
      "resources": [
       {
        "type": "official",
        "title": "GitLab Handbook — Communication",
        "url": "https://handbook.gitlab.com/handbook/communication/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án: một tuần giao tiếp có đo",
      "subtitle": "Project: a measured week",
      "kind": "primary",
      "description": "Có mẫu giao tiếp riêng đã kiểm trong một tuần thật.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "2 · Viết trong công việc",
    "nodes": [
     {
      "title": "Email và tin nhắn công việc",
      "subtitle": "Work email",
      "kind": "primary",
      "description": "Viết email ngắn, rõ việc cần làm và hạn.",
      "resources": [
       {
        "type": "official",
        "title": "British Council — LearnEnglish Writing",
        "url": "https://learnenglish.britishcouncil.org/skills/writing"
       }
      ],
      "side": "right"
     },
     {
      "title": "Ticket và báo lỗi",
      "subtitle": "Tickets and bug reports",
      "kind": "primary",
      "description": "Viết ticket và báo lỗi người khác làm được ngay.",
      "resources": [
       {
        "type": "official",
        "title": "Mozilla — Bug writing guidelines",
        "url": "https://bugzilla.mozilla.org/page.cgi?id=bug-writing.html"
       }
      ],
      "side": "right"
     },
     {
      "title": "Commit, PR và README",
      "subtitle": "Commits, PRs and READMEs",
      "kind": "primary",
      "description": "Viết commit, PR và README mà người lạ hiểu được.",
      "resources": [
       {
        "type": "article",
        "title": "How to Write a Git Commit Message",
        "url": "https://cbea.ms/git-commit/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Viết tài liệu kỹ thuật ngắn",
      "subtitle": "Short technical documents",
      "kind": "primary",
      "description": "Viết đề xuất kỹ thuật một trang có khuyến nghị rõ.",
      "resources": [
       {
        "type": "official",
        "title": "Google — Technical Writing One",
        "url": "https://developers.google.com/tech-writing/one"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dự án: gói tài liệu cho một dự án thật",
      "subtitle": "Project: a doc pack",
      "kind": "primary",
      "description": "Có bộ tài liệu dự án mà người mới dùng được.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "3 · Họp, trình bày, góp ý",
    "nodes": [
     {
      "title": "Họp ra được việc",
      "subtitle": "Meetings with outcomes",
      "kind": "primary",
      "description": "Chuẩn bị, dẫn và chốt được một cuộc họp ngắn.",
      "resources": [
       {
        "type": "article",
        "title": "Atlassian — How to run effective meetings",
        "url": "https://www.atlassian.com/blog/teamwork/how-to-run-effective-meetings"
       }
      ],
      "side": "left"
     },
     {
      "title": "Nhận góp ý mà không tự ái",
      "subtitle": "Receiving feedback",
      "kind": "primary",
      "description": "Nhận góp ý, xử lý từng ý và phản hồi lịch sự.",
      "resources": [
       {
        "type": "official",
        "title": "Google — Handling reviewer comments",
        "url": "https://google.github.io/eng-practices/review/developer/handling-comments.html"
       }
      ],
      "side": "left"
     },
     {
      "title": "Góp ý cho người khác",
      "subtitle": "Giving feedback",
      "kind": "primary",
      "description": "Viết nhận xét cụ thể, tôn trọng và làm theo được.",
      "resources": [
       {
        "type": "official",
        "title": "Google — How to write code review comments",
        "url": "https://google.github.io/eng-practices/review/reviewer/comments.html"
       }
      ],
      "side": "right"
     },
     {
      "title": "Trình bày ba phút",
      "subtitle": "A three-minute talk",
      "kind": "primary",
      "description": "Trình bày dự án trong ba phút, có demo dự phòng.",
      "resources": [
       {
        "type": "official",
        "title": "MIT — How to Speak (Patrick Winston)",
        "url": "https://ocw.mit.edu/courses/res-tll-005-how-to-speak-january-iap-2018/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Xử lý bất đồng trong nhóm",
      "subtitle": "Handling disagreement",
      "kind": "primary",
      "description": "Nói được chuyện khó mà vẫn giữ được việc và quan hệ.",
      "resources": [
       {
        "type": "article",
        "title": "Harvard PON — Principled negotiation",
        "url": "https://www.pon.harvard.edu/daily/negotiation-skills-daily/principled-negotiation-focus-interests-create-value/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án: demo cho người ngoài nhóm",
      "subtitle": "Project: demo to outsiders",
      "kind": "primary",
      "description": "Tự tổ chức được một buổi demo và dùng góp ý để cải thiện.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "4 · Quản lý việc và thời gian",
    "nodes": [
     {
      "title": "Chia việc và ước lượng",
      "subtitle": "Breaking down and estimating",
      "kind": "primary",
      "description": "Ước lượng bằng khoảng và học từ sai lệch.",
      "resources": [
       {
        "type": "article",
        "title": "Atlassian — Estimation",
        "url": "https://www.atlassian.com/agile/project-management/estimation"
       }
      ],
      "side": "right"
     },
     {
      "title": "Ưu tiên khi quá nhiều việc",
      "subtitle": "Prioritising",
      "kind": "primary",
      "description": "Chọn được việc quan trọng nhất và từ chối có phương án.",
      "resources": [
       {
        "type": "article",
        "title": "Todoist — Eisenhower Matrix",
        "url": "https://www.todoist.com/productivity-methods/eisenhower-matrix"
       }
      ],
      "side": "left"
     },
     {
      "title": "Tập trung sâu và chăm sức khoẻ",
      "subtitle": "Focus and sustainable pace",
      "kind": "primary",
      "description": "Có khối thời gian tập trung và nhịp làm việc giữ được lâu.",
      "resources": [
       {
        "type": "official",
        "title": "WHO — Doing What Matters in Times of Stress",
        "url": "https://www.who.int/publications/i/item/9789240003927"
       }
      ],
      "side": "right"
     },
     {
      "title": "Giữ bí mật và an toàn thông tin",
      "subtitle": "Confidentiality and security",
      "kind": "primary",
      "description": "Giữ đúng cam kết bảo mật và bảo vệ được tài khoản của mình.",
      "resources": [
       {
        "type": "official",
        "title": "CISA — Secure Our World",
        "url": "https://www.cisa.gov/secure-our-world"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án: hai tuần làm việc có nhật ký",
      "subtitle": "Project: a two-week work log",
      "kind": "primary",
      "description": "Có nhật ký công việc và ba kết quả kể được.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "5 · Tiếng Anh kỹ thuật",
    "nodes": [
     {
      "title": "Đọc tài liệu và thông báo lỗi",
      "subtitle": "Reading docs and errors",
      "kind": "primary",
      "description": "Tìm được thông tin cần trong tài liệu tiếng Anh.",
      "resources": [
       {
        "type": "official",
        "title": "MDN — Glossary",
        "url": "https://developer.mozilla.org/en-US/docs/Glossary"
       }
      ],
      "side": "right"
     },
     {
      "title": "Viết tiếng Anh ngắn mà đúng",
      "subtitle": "Writing simple English",
      "kind": "primary",
      "description": "Viết được PR, ticket và email ngắn bằng tiếng Anh.",
      "resources": [
       {
        "type": "official",
        "title": "Microsoft Writing Style Guide",
        "url": "https://learn.microsoft.com/en-us/style-guide/welcome/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Nói trong standup, demo, phỏng vấn",
      "subtitle": "Speaking at work",
      "kind": "primary",
      "description": "Nói được phần việc của mình và hỏi lại khi chưa hiểu.",
      "resources": [
       {
        "type": "official",
        "title": "BBC Learning English — Pronunciation",
        "url": "https://www.bbc.co.uk/learningenglish/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dự án: một ngày làm việc bằng tiếng Anh",
      "subtitle": "Project: one workday in English",
      "kind": "primary",
      "description": "Làm trọn một ngày việc kỹ thuật bằng tiếng Anh.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "6 · Tìm việc và phỏng vấn",
    "nodes": [
     {
      "title": "Đọc tin tuyển dụng và chọn chỗ",
      "subtitle": "Reading job posts",
      "kind": "primary",
      "description": "Đọc tin tuyển dụng và chọn nơi nộp có lý do.",
      "resources": [
       {
        "type": "official",
        "title": "Cổng thông tin quốc gia về đăng ký doanh nghiệp (tra công ty)",
        "url": "https://dangkykinhdoanh.gov.vn/"
       }
      ],
      "side": "right"
     },
     {
      "title": "CV và hồ sơ có bằng chứng",
      "subtitle": "CV with evidence",
      "kind": "primary",
      "description": "Có CV một trang mà mọi dòng đều chứng minh được.",
      "resources": [
       {
        "type": "article",
        "title": "Tech Interview Handbook — Resume",
        "url": "https://www.techinterviewhandbook.org/resume/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Phỏng vấn hành vi bằng câu chuyện thật",
      "subtitle": "Behavioural interviews",
      "kind": "primary",
      "description": "Kể được các câu chuyện thật gọn, rõ phần mình làm.",
      "resources": [
       {
        "type": "official",
        "title": "Amazon Jobs — Interviewing (STAR)",
        "url": "https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon"
       }
      ],
      "side": "right"
     },
     {
      "title": "Đàm phán và đọc offer",
      "subtitle": "Offers and negotiation",
      "kind": "primary",
      "description": "Đọc hiểu offer và đề nghị điều chỉnh lịch sự.",
      "resources": [
       {
        "type": "official",
        "title": "Bộ luật Lao động 2019 (45/2019/QH14)",
        "url": "https://vanban.chinhphu.vn/?pageid=27160&docid=198540"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án cuối: chiến dịch tìm việc ba tuần",
      "subtitle": "Capstone: a three-week job search",
      "kind": "primary",
      "description": "Tự chạy được một chiến dịch tìm việc có số liệu.",
      "resources": [],
      "side": "center"
     }
    ]
   }
  ]
 },
 {
  "slug": "marketing-san-pham-so",
  "title": "Marketing và quảng cáo cho sản phẩm số",
  "type": "skill",
  "icon": "LineChart",
  "color": "#be185d",
  "description": "Đưa sản phẩm tới đúng người với ngân sách nhỏ: định vị, trang đích, SEO, nội dung, email, cộng đồng, rồi mới tới quảng cáo Facebook, Google, TikTok. Trọng tâm là đo, học và dừng lỗ đúng lúc. Không có công thức nào bảo đảm kết quả.",
  "stages": [
   {
    "label": "1 · Nền tảng: ai, gì, vì sao",
    "nodes": [
     {
      "title": "Marketing là gì với người làm sản phẩm",
      "subtitle": "What marketing means for makers",
      "kind": "primary",
      "description": "Mô tả được hành trình khách từ chưa biết tới quay lại.",
      "resources": [
       {
        "type": "official",
        "title": "Google Skillshop",
        "url": "https://skillshop.withgoogle.com/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Khách hàng mục tiêu bằng dữ liệu thật",
      "subtitle": "Define the audience",
      "kind": "primary",
      "description": "Mô tả được khách mục tiêu bằng lời của chính họ.",
      "resources": [
       {
        "type": "article",
        "title": "YC — How to talk to users",
        "url": "https://www.ycombinator.com/library/Iq-how-to-talk-to-users"
       }
      ],
      "side": "right"
     },
     {
      "title": "Định vị và thông điệp",
      "subtitle": "Positioning and message",
      "kind": "primary",
      "description": "Có một câu định vị người lạ hiểu ngay.",
      "resources": [
       {
        "type": "article",
        "title": "April Dunford — Positioning",
        "url": "https://www.aprildunford.com/books"
       }
      ],
      "side": "right"
     },
     {
      "title": "Quảng bá trung thực và đúng luật",
      "subtitle": "Honest, lawful promotion",
      "kind": "primary",
      "description": "Soát được nội dung quảng bá để không gây hiểu nhầm.",
      "resources": [
       {
        "type": "official",
        "title": "Công báo — Luật 75/2025/QH15 sửa đổi Luật Quảng cáo",
        "url": "https://congbaocdn.chinhphu.vn/CongBaoCP/VanBan/2025/6/45566/57708-1-2025967-96875-2025-qh15.pdf"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án: một trang chiến lược",
      "subtitle": "Project: one-page strategy",
      "kind": "primary",
      "description": "Có chiến lược một trang đủ để hành động.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "2 · Trang đích và đo lường",
    "nodes": [
     {
      "title": "Trang đích một mục tiêu",
      "subtitle": "A single-purpose landing page",
      "kind": "primary",
      "description": "Làm được trang đích rõ ràng, nhanh, một mục tiêu.",
      "resources": [
       {
        "type": "official",
        "title": "PageSpeed Insights",
        "url": "https://pagespeed.web.dev/"
       },
       {
        "type": "official",
        "title": "web.dev — Core Web Vitals",
        "url": "https://web.dev/articles/vitals"
       }
      ],
      "side": "right"
     },
     {
      "title": "Gắn đo lường đúng mức",
      "subtitle": "Measurement setup",
      "kind": "primary",
      "description": "Đo được khách từ đâu tới và làm gì.",
      "resources": [
       {
        "type": "official",
        "title": "Google Analytics — Campaign URL Builder",
        "url": "https://ga-dev-tools.google/campaign-url-builder/"
       },
       {
        "type": "official",
        "title": "GA4 — About events",
        "url": "https://support.google.com/analytics/answer/9322688"
       }
      ],
      "side": "right"
     },
     {
      "title": "Thử nghiệm mà không tự lừa mình",
      "subtitle": "Honest experiments",
      "kind": "primary",
      "description": "Thiết kế thử nghiệm vừa với lượng người xem.",
      "resources": [
       {
        "type": "article",
        "title": "Evan Miller — Sample size calculator",
        "url": "https://www.evanmiller.org/ab-testing/sample-size.html"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án: vòng cải thiện trang đích",
      "subtitle": "Project: improve the page twice",
      "kind": "primary",
      "description": "Cải thiện trang đích dựa trên quan sát và số đo.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "3 · SEO và nội dung",
    "nodes": [
     {
      "title": "Người ta tìm gì trên Google",
      "subtitle": "Search intent and keywords",
      "kind": "primary",
      "description": "Chọn được chủ đề có người tìm và mình trả lời được.",
      "resources": [
       {
        "type": "official",
        "title": "Google — SEO Starter Guide",
        "url": "https://developers.google.com/search/docs/fundamentals/seo-starter-guide"
       }
      ],
      "side": "right"
     },
     {
      "title": "SEO kỹ thuật cho lập trình viên",
      "subtitle": "Technical SEO",
      "kind": "primary",
      "description": "Trang của bạn được tìm thấy và hiển thị đúng.",
      "resources": [
       {
        "type": "official",
        "title": "Google Search Console",
        "url": "https://search.google.com/search-console/about"
       },
       {
        "type": "official",
        "title": "Google — JavaScript SEO basics",
        "url": "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics"
       }
      ],
      "side": "right"
     },
     {
      "title": "Viết nội dung có ích",
      "subtitle": "Helpful content",
      "kind": "primary",
      "description": "Viết được bài giải quyết trọn một câu hỏi.",
      "resources": [
       {
        "type": "official",
        "title": "Google — Creating helpful content",
        "url": "https://developers.google.com/search/docs/fundamentals/creating-helpful-content"
       }
      ],
      "side": "right"
     },
     {
      "title": "Video ngắn và mạng xã hội",
      "subtitle": "Short video and social",
      "kind": "primary",
      "description": "Làm được video ngắn giới thiệu sản phẩm và đọc số liệu của nó.",
      "resources": [
       {
        "type": "official",
        "title": "TikTok Creative Center",
        "url": "https://ads.tiktok.com/business/creativecenter/pc/en"
       },
       {
        "type": "official",
        "title": "YouTube Creators",
        "url": "https://www.youtube.com/creators/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dự án: kho nội dung bốn tuần",
      "subtitle": "Project: a four-week content engine",
      "kind": "primary",
      "description": "Có nhịp sản xuất nội dung và dữ liệu để chọn chủ đề.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "4 · Email, cộng đồng, giới thiệu",
    "nodes": [
     {
      "title": "Email có sự đồng ý",
      "subtitle": "Permission-based email",
      "kind": "primary",
      "description": "Dựng được chuỗi email chào mừng đúng phép.",
      "resources": [
       {
        "type": "official",
        "title": "Google — Email sender guidelines",
        "url": "https://support.google.com/mail/answer/81126"
       }
      ],
      "side": "right"
     },
     {
      "title": "Có mặt trong cộng đồng",
      "subtitle": "Community without spamming",
      "kind": "primary",
      "description": "Xây được sự hiện diện có ích trong cộng đồng.",
      "resources": [
       {
        "type": "article",
        "title": "Paul Graham — Do Things that Don't Scale",
        "url": "https://www.paulgraham.com/ds.html"
       }
      ],
      "side": "right"
     },
     {
      "title": "Bằng chứng và giới thiệu",
      "subtitle": "Proof and referrals",
      "kind": "primary",
      "description": "Thu thập được bằng chứng thật và đúng phép.",
      "resources": [
       {
        "type": "official",
        "title": "FTC — Endorsement Guides (tham khảo quốc tế)",
        "url": "https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dự án: 100 người đầu tiên",
      "subtitle": "Project: your first 100 people",
      "kind": "primary",
      "description": "Có 100 người dùng đầu tiên và biết họ đến từ đâu.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "5 · Quảng cáo trả phí",
    "nodes": [
     {
      "title": "Khi nào nên trả tiền",
      "subtitle": "When paid ads make sense",
      "kind": "primary",
      "description": "Quyết định được có nên chạy quảng cáo và trần chi phí.",
      "resources": [
       {
        "type": "official",
        "title": "Google Ads — About ROI",
        "url": "https://support.google.com/google-ads/answer/1722066"
       }
      ],
      "side": "left"
     },
     {
      "title": "Google Ads: bắt người đang tìm",
      "subtitle": "Google Search ads",
      "kind": "alternative",
      "description": "Dựng được chiến dịch tìm kiếm nhỏ, có trần và có đo.",
      "resources": [
       {
        "type": "official",
        "title": "Google Ads Help — Negative keywords",
        "url": "https://support.google.com/google-ads/answer/2453972"
       }
      ],
      "side": "right"
     },
     {
      "title": "Facebook và Instagram Ads",
      "subtitle": "Meta ads",
      "kind": "alternative",
      "description": "Chuẩn bị được chiến dịch Meta nhỏ với nhiều góc nói.",
      "resources": [
       {
        "type": "official",
        "title": "Meta Ad Library",
        "url": "https://www.facebook.com/ads/library/"
       },
       {
        "type": "official",
        "title": "Meta Blueprint",
        "url": "https://www.facebook.com/business/learn"
       }
      ],
      "side": "right"
     },
     {
      "title": "TikTok Ads",
      "subtitle": "TikTok ads",
      "kind": "alternative",
      "description": "Chuẩn bị được kịch bản quảng cáo video ngắn đúng nền tảng.",
      "resources": [
       {
        "type": "official",
        "title": "TikTok Creative Center — Top Ads",
        "url": "https://ads.tiktok.com/business/creativecenter/inspiration/topads/pc/en"
       }
      ],
      "side": "right"
     },
     {
      "title": "Đọc số và dừng lỗ",
      "subtitle": "Read results, cut losses",
      "kind": "primary",
      "description": "Đọc được báo cáo quảng cáo và dừng lỗ đúng luật.",
      "resources": [
       {
        "type": "official",
        "title": "Google Ads — Conversion tracking",
        "url": "https://support.google.com/google-ads/answer/1722022"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dự án: thử nghiệm quảng cáo có trần",
      "subtitle": "Project: a capped ad test",
      "kind": "primary",
      "description": "Chạy trọn một thử nghiệm quảng cáo có kỷ luật.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "6 · Vận hành và phát triển",
    "nodes": [
     {
      "title": "Nhịp tuần của người làm một mình",
      "subtitle": "A solo weekly rhythm",
      "kind": "primary",
      "description": "Có nhịp marketing hằng tuần giữ được lâu.",
      "resources": [
       {
        "type": "article",
        "title": "Buffer — Resources",
        "url": "https://buffer.com/resources/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dùng AI trong marketing có kiểm soát",
      "subtitle": "AI in marketing, under control",
      "kind": "primary",
      "description": "Dùng AI để nhanh hơn mà không làm mất niềm tin.",
      "resources": [
       {
        "type": "official",
        "title": "Google Search — Guidance on AI-generated content",
        "url": "https://developers.google.com/search/blog/2023/02/google-search-and-ai-content"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án cuối: chiến dịch ra mắt sáu tuần",
      "subtitle": "Capstone: a six-week launch",
      "kind": "primary",
      "description": "Chạy và báo cáo được một chiến dịch trọn vẹn.",
      "resources": [],
      "side": "center"
     }
    ]
   }
  ]
 },
 {
  "slug": "nguoi-kiem-soat-ai",
  "title": "Người kiểm soát AI: kiểm thử, soát, sửa, bảo trì",
  "type": "skill",
  "icon": "Check",
  "color": "#b91c1c",
  "description": "AI viết code nhanh, nhưng người ký tên mới chịu trách nhiệm khi nó sai. Lộ trình này dạy phần đó: viết yêu cầu kiểm được, đọc diff, kiểm thử, tái hiện lỗi, đọc log, soát bảo mật và hiệu năng, quay lui, đo chất lượng AI và để lại bằng chứng.",
  "stages": [
   {
    "label": "1 · Trách nhiệm và bằng chứng",
    "nodes": [
     {
      "title": "AI làm được gì, sai ở đâu",
      "subtitle": "What AI does well and badly",
      "kind": "primary",
      "description": "Chỉ ra được những chỗ AI phải đoán trong một yêu cầu.",
      "resources": [
       {
        "type": "official",
        "title": "GitHub — Responsible use of Copilot Chat",
        "url": "https://docs.github.com/en/copilot/responsible-use/chat-in-your-ide"
       }
      ],
      "side": "left"
     },
     {
      "title": "Ai chịu trách nhiệm khi code AI sai",
      "subtitle": "Accountability",
      "kind": "primary",
      "description": "Đặt được luật dùng AI cho nhóm, có người chịu trách nhiệm rõ.",
      "resources": [
       {
        "type": "official",
        "title": "NIST — AI Risk Management Framework",
        "url": "https://www.nist.gov/itl/ai-risk-management-framework"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dữ liệu không được đưa cho AI",
      "subtitle": "What never goes into a prompt",
      "kind": "primary",
      "description": "Làm sạch dữ liệu trước khi đưa cho AI và biết xử lý khi lỡ lộ.",
      "resources": [
       {
        "type": "official",
        "title": "OWASP — Secrets Management",
        "url": "https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án: sổ bằng chứng cho một thay đổi",
      "subtitle": "Project: an evidence log",
      "kind": "primary",
      "description": "Có mẫu sổ bằng chứng dùng cho mọi thay đổi có AI tham gia.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "2 · Yêu cầu kiểm được",
    "nodes": [
     {
      "title": "Viết yêu cầu mà máy và người đều kiểm được",
      "subtitle": "Testable requirements",
      "kind": "primary",
      "description": "Viết được yêu cầu chuyển thẳng thành test.",
      "resources": [
       {
        "type": "official",
        "title": "Cucumber — Writing better Gherkin",
        "url": "https://cucumber.io/docs/bdd/better-gherkin/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Chia việc nhỏ cho AI",
      "subtitle": "Small tasks, small diffs",
      "kind": "primary",
      "description": "Giao việc cho AI thành từng lượt nhỏ, lượt nào cũng kiểm được.",
      "resources": [
       {
        "type": "official",
        "title": "Google — Small CLs",
        "url": "https://google.github.io/eng-practices/review/developer/small-cls.html"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dự án: bộ yêu cầu kèm test cho một tính năng",
      "subtitle": "Project: spec with tests",
      "kind": "primary",
      "description": "Dùng test viết trước làm hàng rào cho code AI sinh ra.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "3 · Đọc và soát code",
    "nodes": [
     {
      "title": "Đọc diff có thứ tự",
      "subtitle": "Read a diff systematically",
      "kind": "primary",
      "description": "Soát một thay đổi theo thứ tự rủi ro và viết nhận xét có ích.",
      "resources": [
       {
        "type": "official",
        "title": "Google — What to look for in a code review",
        "url": "https://google.github.io/eng-practices/review/reviewer/looking-for.html"
       }
      ],
      "side": "right"
     },
     {
      "title": "Lỗi điển hình trong code AI viết",
      "subtitle": "Typical AI code defects",
      "kind": "primary",
      "description": "Có danh sách lỗi hay gặp và soát được theo nó.",
      "resources": [
       {
        "type": "official",
        "title": "OWASP — LLM Top 10",
        "url": "https://genai.owasp.org/llm-top-10/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Vào kho code lạ và lập bản đồ",
      "subtitle": "Map an unfamiliar codebase",
      "kind": "primary",
      "description": "Lập được bản đồ của một phần hệ thống và kiểm lời AI bằng code.",
      "resources": [],
      "side": "right"
     },
     {
      "title": "Khoá hành vi rồi mới sửa",
      "subtitle": "Characterize, then refactor",
      "kind": "primary",
      "description": "Cho AI refactor mà hành vi hệ thống không đổi ngoài ý muốn.",
      "resources": [
       {
        "type": "article",
        "title": "Martin Fowler — Refactoring",
        "url": "https://refactoring.com/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dự án: soát một PR lớn do AI viết",
      "subtitle": "Project: review an AI-written PR",
      "kind": "primary",
      "description": "Viết được báo cáo soát code có bằng chứng và mức ưu tiên.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "4 · Kiểm thử",
    "nodes": [
     {
      "title": "Chiến lược test vừa sức",
      "subtitle": "A right-sized test strategy",
      "kind": "primary",
      "description": "Chọn được phần nên test trước theo rủi ro.",
      "resources": [
       {
        "type": "official",
        "title": "ISTQB — CTFL v4.0",
        "url": "https://istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Test bắt được lỗi thật",
      "subtitle": "Tests that catch real bugs",
      "kind": "primary",
      "description": "Đánh giá được chất lượng bộ test bằng cách cố làm hỏng code.",
      "resources": [
       {
        "type": "official",
        "title": "Stryker — What is mutation testing",
        "url": "https://stryker-mutator.io/docs/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Test API và quyền truy cập",
      "subtitle": "API and permission tests",
      "kind": "primary",
      "description": "Kiểm được toàn bộ bảng phân quyền bằng test tự động.",
      "resources": [
       {
        "type": "official",
        "title": "OWASP — API1:2023 Broken Object Level Authorization",
        "url": "https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Test giao diện và luồng chính",
      "subtitle": "UI and end-to-end tests",
      "kind": "primary",
      "description": "Có bộ test luồng chính ổn định và bắt được trạng thái lỗi.",
      "resources": [
       {
        "type": "official",
        "title": "Playwright — Best practices",
        "url": "https://playwright.dev/docs/best-practices"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dự án: cổng chất lượng chặn được thật",
      "subtitle": "Project: a gate that blocks",
      "kind": "primary",
      "description": "Có cổng CI chặn code hỏng bất kể ai viết.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "5 · Lỗi, log và vận hành",
    "nodes": [
     {
      "title": "Từ báo lỗi mơ hồ tới bước tái hiện",
      "subtitle": "From vague report to repro",
      "kind": "primary",
      "description": "Biến một báo lỗi mơ hồ thành test tái hiện.",
      "resources": [],
      "side": "right"
     },
     {
      "title": "Đọc log và lần theo một yêu cầu",
      "subtitle": "Logs and request tracing",
      "kind": "primary",
      "description": "Tìm được nguyên nhân từ log và lần theo yêu cầu qua nhiều nơi.",
      "resources": [
       {
        "type": "official",
        "title": "OWASP — Logging Cheat Sheet",
        "url": "https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html"
       }
      ],
      "side": "right"
     },
     {
      "title": "Phát hành an toàn và quay lui",
      "subtitle": "Safe release and rollback",
      "kind": "primary",
      "description": "Phát hành theo bước nhỏ và quay lui được trong vài phút.",
      "resources": [
       {
        "type": "article",
        "title": "Martin Fowler — Parallel Change",
        "url": "https://martinfowler.com/bliki/ParallelChange.html"
       }
      ],
      "side": "left"
     },
     {
      "title": "Theo dõi và cảnh báo vừa đủ",
      "subtitle": "Monitoring that wakes you for a reason",
      "kind": "primary",
      "description": "Có vài cảnh báo đáng tin, mỗi cái kèm việc phải làm.",
      "resources": [
       {
        "type": "official",
        "title": "Google SRE Workbook — Alerting on SLOs",
        "url": "https://sre.google/workbook/alerting-on-slos/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án: diễn tập một sự cố",
      "subtitle": "Project: run an incident drill",
      "kind": "primary",
      "description": "Xử lý một sự cố có quy trình và viết lại được bài học.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "6 · Bảo mật và hiệu năng",
    "nodes": [
     {
      "title": "Soát bảo mật cho code AI viết",
      "subtitle": "Security review of AI code",
      "kind": "primary",
      "description": "Tìm, vá và giữ lại bằng test những lỗ hổng phổ biến.",
      "resources": [
       {
        "type": "official",
        "title": "OWASP Top 10",
        "url": "https://owasp.org/www-project-top-ten/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Quét tự động: phụ thuộc, bí mật, mã",
      "subtitle": "Automated scanning",
      "kind": "primary",
      "description": "Đưa quét bảo mật vào quy trình và xử lý cảnh báo có thứ tự.",
      "resources": [
       {
        "type": "official",
        "title": "Semgrep — Docs",
        "url": "https://semgrep.dev/docs/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Đo hiệu năng trước khi tối ưu",
      "subtitle": "Measure before optimising",
      "kind": "primary",
      "description": "Chứng minh một cải tiến hiệu năng bằng số đo.",
      "resources": [
       {
        "type": "official",
        "title": "Grafana k6 — Docs",
        "url": "https://grafana.com/docs/k6/latest/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dự án: báo cáo sẵn sàng phát hành",
      "subtitle": "Project: release readiness report",
      "kind": "primary",
      "description": "Viết được báo cáo giúp người khác quyết định có phát hành hay không.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "7 · Đo chất lượng của chính AI",
    "nodes": [
     {
      "title": "Vì sao phải đo câu trả lời AI",
      "subtitle": "Why LLM evaluation",
      "kind": "primary",
      "description": "Nói được bộ đo AI gồm gì và đọc đúng một báo cáo eval.",
      "resources": [
       {
        "type": "official",
        "title": "CuongThai — Tự học LLM evaluation (tài liệu thật của dự án)",
        "url": "https://github.com/cuonghoang1103/api-backend/blob/main/docs/hoc-llm-eval.md"
       },
       {
        "type": "official",
        "title": "Claude Docs — Define success criteria and build evaluations",
        "url": "https://platform.claude.com/docs/en/test-and-evaluate/develop-tests"
       }
      ],
      "side": "left"
     },
     {
      "title": "Viết bộ câu hỏi và luật chấm",
      "subtitle": "Build a test set and graders",
      "kind": "primary",
      "description": "Dựng được bộ câu hỏi và luật chấm cho một tính năng AI.",
      "resources": [
       {
        "type": "official",
        "title": "OpenAI — Evaluation best practices",
        "url": "https://platform.openai.com/docs/guides/evaluation-best-practices"
       }
      ],
      "side": "right"
     },
     {
      "title": "Prompt injection và quyền của agent",
      "subtitle": "Prompt injection and agent permissions",
      "kind": "primary",
      "description": "Thiết kế quyền để agent bị lừa cũng không gây thiệt hại lớn.",
      "resources": [
       {
        "type": "official",
        "title": "OWASP — Prompt Injection Prevention",
        "url": "https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án: đo và cải thiện một tính năng AI",
      "subtitle": "Project: evaluate and improve",
      "kind": "primary",
      "description": "Có báo cáo eval thật cho một tính năng AI.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "8 · Bảo trì và nâng cấp dài hạn",
    "nodes": [
     {
      "title": "Nợ kỹ thuật và nâng phiên bản",
      "subtitle": "Debt and upgrades",
      "kind": "primary",
      "description": "Quản lý nợ kỹ thuật và nâng cấp theo nhịp nhỏ.",
      "resources": [
       {
        "type": "article",
        "title": "Martin Fowler — Technical Debt Quadrant",
        "url": "https://martinfowler.com/bliki/TechnicalDebtQuadrant.html"
       }
      ],
      "side": "left"
     },
     {
      "title": "Tài liệu để người sau sống sót",
      "subtitle": "Docs that keep it alive",
      "kind": "primary",
      "description": "Để lại tài liệu ngắn, đúng và dùng được.",
      "resources": [
       {
        "type": "article",
        "title": "ADR GitHub organization",
        "url": "https://adr.github.io/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dự án cuối: nhận bảo trì một hệ thống AI viết",
      "subtitle": "Capstone: own an AI-built system",
      "kind": "primary",
      "description": "Nhận và vận hành được một hệ thống mình không viết, có bằng chứng về chất lượng.",
      "resources": [],
      "side": "center"
     }
    ]
   }
  ]
 },
 {
  "slug": "sinh-vien-se",
  "title": "Sinh viên SE: từ năm nhất tới việc làm",
  "type": "role",
  "icon": "Route",
  "color": "#6d28d9",
  "description": "Bản đồ cả chặng đại học ngành Kỹ thuật phần mềm: học gì trước, gì sau, khoá nào trên web, mốc đồ án, mốc OJT và hai hướng đi sâu DevOps, AI. Mỗi chặng có một dự án làm thật và câu trả lời cho \"biết khi nào là đủ\".",
  "stages": [
   {
    "label": "1 · Bắt đầu đúng",
    "nodes": [
     {
      "title": "Ngành phần mềm có những việc gì",
      "subtitle": "What software jobs look like",
      "kind": "primary",
      "description": "Nói được công việc của từng vai và biết mình thiếu kỹ năng nào.",
      "resources": [
       {
        "type": "article",
        "title": "roadmap.sh — Developer Roadmaps",
        "url": "https://roadmap.sh/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dựng máy và thạo đồ nghề",
      "subtitle": "Set up your dev machine",
      "kind": "primary",
      "description": "Tự dựng máy làm việc và chạy chương trình từ dòng lệnh.",
      "resources": [
       {
        "type": "official",
        "title": "VS Code — Tips and Tricks",
        "url": "https://code.visualstudio.com/docs/getstarted/tips-and-tricks"
       }
      ],
      "side": "right"
     },
     {
      "title": "Cách học không quên",
      "subtitle": "Learn so it sticks",
      "kind": "primary",
      "description": "Có cách học và lịch ôn riêng, đo được bằng thứ mình tự nhớ lại.",
      "resources": [
       {
        "type": "article",
        "title": "The Learning Scientists — Six Strategies",
        "url": "https://www.learningscientists.org/downloadable-materials"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án 1: trang giới thiệu bản thân trên GitHub",
      "subtitle": "Project 1: your first public repo",
      "kind": "primary",
      "description": "Có trang cá nhân đang chạy trên Internet và repo đầu tiên.",
      "resources": [
       {
        "type": "official",
        "title": "GitHub Pages",
        "url": "https://docs.github.com/en/pages"
       }
      ],
      "side": "center"
     }
    ]
   },
   {
    "label": "2 · Nền lập trình (năm 1)",
    "nodes": [
     {
      "title": "Biến, điều kiện, vòng lặp, hàm",
      "subtitle": "Core programming building blocks",
      "kind": "primary",
      "description": "Viết được chương trình nhỏ chia hàm rõ ràng.",
      "resources": [
       {
        "type": "article",
        "title": "CS50x — Harvard (miễn phí)",
        "url": "https://cs50.harvard.edu/x/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Đọc lỗi và gỡ lỗi từ ngày đầu",
      "subtitle": "Read errors, debug early",
      "kind": "primary",
      "description": "Đọc hiểu thông báo lỗi và khoanh được dòng gây lỗi.",
      "resources": [
       {
        "type": "official",
        "title": "MDN — What went wrong?",
        "url": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/What_went_wrong"
       }
      ],
      "side": "right"
     },
     {
      "title": "Lập trình hướng đối tượng với Java",
      "subtitle": "OOP with Java",
      "kind": "primary",
      "description": "Thiết kế được vài lớp có luật dữ liệu rõ ràng.",
      "resources": [
       {
        "type": "official",
        "title": "Dev.java — Objects, Classes",
        "url": "https://dev.java/learn/oop/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Máy tính, hệ điều hành và mạng đủ dùng",
      "subtitle": "Computers, OS and networks, just enough",
      "kind": "primary",
      "description": "Giải thích được chuyện gì xảy ra từ lúc gõ địa chỉ tới lúc thấy trang.",
      "resources": [
       {
        "type": "official",
        "title": "MDN — How the web works",
        "url": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án 2: chương trình quản lý trên dòng lệnh",
      "subtitle": "Project 2: a console manager app",
      "kind": "primary",
      "description": "Tự làm trọn một chương trình có lưu dữ liệu và chịu được nhập sai.",
      "resources": [
       {
        "type": "official",
        "title": "Java — Reading, Writing files",
        "url": "https://dev.java/learn/java-io/reading-writing/"
       }
      ],
      "side": "center"
     }
    ]
   },
   {
    "label": "3 · Dữ liệu và giải thuật (năm 1–2)",
    "nodes": [
     {
      "title": "Độ phức tạp và cấu trúc dữ liệu căn bản",
      "subtitle": "Big-O and core data structures",
      "kind": "primary",
      "description": "Ước lượng được độ phức tạp và chọn cấu trúc dữ liệu có lý do.",
      "resources": [
       {
        "type": "article",
        "title": "VisuAlgo",
        "url": "https://visualgo.net/en"
       }
      ],
      "side": "left"
     },
     {
      "title": "Luyện giải bài đều đặn",
      "subtitle": "Steady problem practice",
      "kind": "primary",
      "description": "Có nhịp luyện đều và sổ ghi các dạng bài.",
      "resources": [
       {
        "type": "official",
        "title": "LeetCode — Study plan",
        "url": "https://leetcode.com/studyplan/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Cơ sở dữ liệu và SQL",
      "subtitle": "Databases and SQL",
      "kind": "primary",
      "description": "Thiết kế được lược đồ nhỏ và viết truy vấn nối nhiều bảng.",
      "resources": [
       {
        "type": "article",
        "title": "SQLBolt (bài tập tương tác)",
        "url": "https://sqlbolt.com/"
       },
       {
        "type": "official",
        "title": "PostgreSQL — Tutorial",
        "url": "https://www.postgresql.org/docs/current/tutorial.html"
       }
      ],
      "side": "left"
     },
     {
      "title": "Tiếng Anh đọc tài liệu",
      "subtitle": "Read technical English",
      "kind": "primary",
      "description": "Đọc được tài liệu và thông báo lỗi tiếng Anh để tự tìm câu trả lời.",
      "resources": [
       {
        "type": "official",
        "title": "Google — Technical Writing",
        "url": "https://developers.google.com/tech-writing"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dự án 3: ứng dụng có cơ sở dữ liệu thật",
      "subtitle": "Project 3: an app on a real database",
      "kind": "primary",
      "description": "Làm được ứng dụng có cơ sở dữ liệu, người khác cài và chạy được.",
      "resources": [
       {
        "type": "official",
        "title": "OWASP — SQL Injection Prevention",
        "url": "https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html"
       }
      ],
      "side": "center"
     }
    ]
   },
   {
    "label": "4 · Web từ đầu tới cuối (năm 2)",
    "nodes": [
     {
      "title": "HTML, CSS và JavaScript",
      "subtitle": "The web platform",
      "kind": "primary",
      "description": "Làm được trang web đọc dữ liệu từ API, đủ trạng thái.",
      "resources": [
       {
        "type": "official",
        "title": "MDN — Learn web development",
        "url": "https://developer.mozilla.org/en-US/docs/Learn_web_development"
       }
      ],
      "side": "left"
     },
     {
      "title": "React và TypeScript",
      "subtitle": "React with TypeScript",
      "kind": "primary",
      "description": "Viết được giao diện React có kiểu rõ ràng.",
      "resources": [
       {
        "type": "official",
        "title": "React — Learn",
        "url": "https://react.dev/learn"
       },
       {
        "type": "official",
        "title": "TypeScript Handbook",
        "url": "https://www.typescriptlang.org/docs/handbook/intro.html"
       }
      ],
      "side": "left"
     },
     {
      "title": "Backend: chọn Node.js hoặc Spring Boot",
      "subtitle": "Pick one backend stack",
      "kind": "primary",
      "description": "Viết được REST API có kiểm dữ liệu và lỗi rõ ràng.",
      "resources": [
       {
        "type": "official",
        "title": "Express — Getting started",
        "url": "https://expressjs.com/en/starter/installing.html"
       },
       {
        "type": "official",
        "title": "Spring — Building a RESTful Web Service",
        "url": "https://spring.io/guides/gs/rest-service"
       }
      ],
      "side": "left"
     },
     {
      "title": "Đăng nhập và phân quyền",
      "subtitle": "Auth and access control",
      "kind": "primary",
      "description": "Thêm được đăng nhập, phân quyền và tự thử phá nó.",
      "resources": [
       {
        "type": "official",
        "title": "OWASP — Authorization Cheat Sheet",
        "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án 4: web hoàn chỉnh có đăng nhập",
      "subtitle": "Project 4: a full-stack app",
      "kind": "primary",
      "description": "Có một sản phẩm web chạy thật, có người ngoài dùng thử.",
      "resources": [
       {
        "type": "official",
        "title": "Vercel — Deployments",
        "url": "https://vercel.com/docs/deployments"
       }
      ],
      "side": "center"
     }
    ]
   },
   {
    "label": "5 · Làm nhóm và đồ án (năm 2–3)",
    "nodes": [
     {
      "title": "Yêu cầu: làm đúng thứ cần làm",
      "subtitle": "Requirements that can be checked",
      "kind": "primary",
      "description": "Viết được yêu cầu mà người khác kiểm được.",
      "resources": [
       {
        "type": "article",
        "title": "Atlassian — User stories",
        "url": "https://www.atlassian.com/agile/project-management/user-stories"
       }
      ],
      "side": "left"
     },
     {
      "title": "Git trong nhóm: nhánh, PR, review",
      "subtitle": "Branches, pull requests, review",
      "kind": "primary",
      "description": "Làm việc nhóm qua nhánh, pull request và review.",
      "resources": [
       {
        "type": "official",
        "title": "GitHub — About pull requests",
        "url": "https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests"
       }
      ],
      "side": "right"
     },
     {
      "title": "Chia việc và chạy sprint trên CT Work",
      "subtitle": "Plan and run sprints",
      "kind": "primary",
      "description": "Chia nhỏ và theo dõi được một sprint thật.",
      "resources": [
       {
        "type": "article",
        "title": "Scrum Guide",
        "url": "https://scrumguides.org/scrum-guide.html"
       }
      ],
      "side": "right"
     },
     {
      "title": "Kiểm thử đủ để ngủ ngon",
      "subtitle": "Testing that earns trust",
      "kind": "primary",
      "description": "Viết được bộ test bắt lỗi thật cho luật nghiệp vụ.",
      "resources": [
       {
        "type": "article",
        "title": "Martin Fowler — Test Pyramid",
        "url": "https://martinfowler.com/bliki/TestPyramid.html"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án 5: đồ án nhóm có quy trình",
      "subtitle": "Project 5: a team project done properly",
      "kind": "primary",
      "description": "Cùng nhóm đưa một sản phẩm từ yêu cầu tới bản demo.",
      "resources": [
       {
        "type": "official",
        "title": "GitHub Flow",
        "url": "https://docs.github.com/en/get-started/using-github/github-flow"
       }
      ],
      "side": "center"
     }
    ]
   },
   {
    "label": "6 · Đưa lên chạy thật (năm 3)",
    "nodes": [
     {
      "title": "Linux và dòng lệnh",
      "subtitle": "Linux on the command line",
      "kind": "primary",
      "description": "Làm việc được trên máy chủ Linux và tự tìm câu trả lời trong log.",
      "resources": [
       {
        "type": "article",
        "title": "Linux Journey",
        "url": "https://linuxjourney.com/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Docker",
      "subtitle": "Containers with Docker",
      "kind": "primary",
      "description": "Đóng gói ứng dụng để máy nào cũng chạy giống nhau.",
      "resources": [
       {
        "type": "official",
        "title": "Docker — Get started",
        "url": "https://docs.docker.com/get-started/"
       }
      ],
      "side": "left"
     },
     {
      "title": "CI/CD với GitHub Actions",
      "subtitle": "CI/CD pipelines",
      "kind": "primary",
      "description": "Dựng được pipeline chặn code hỏng.",
      "resources": [
       {
        "type": "official",
        "title": "GitHub Actions — Quickstart",
        "url": "https://docs.github.com/en/actions/get-started/quickstart"
       }
      ],
      "side": "right"
     },
     {
      "title": "Triển khai, giám sát, sao lưu",
      "subtitle": "Deploy, observe, back up",
      "kind": "primary",
      "description": "Đưa sản phẩm lên mạng, theo dõi và quay lui được.",
      "resources": [
       {
        "type": "official",
        "title": "Google SRE Book — Monitoring",
        "url": "https://sre.google/sre-book/monitoring-distributed-systems/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án 6: đường phát hành cho đồ án",
      "subtitle": "Project 6: a release pipeline",
      "kind": "primary",
      "description": "Có đường phát hành tự động, chịu được bản lỗi.",
      "resources": [
       {
        "type": "article",
        "title": "DORA — Continuous delivery",
        "url": "https://dora.dev/capabilities/continuous-delivery/"
       }
      ],
      "side": "center"
     }
    ]
   },
   {
    "label": "7 · Hướng đi sâu: chọn một",
    "nodes": [
     {
      "title": "Hướng DevOps và Cloud",
      "subtitle": "DevOps and cloud track",
      "kind": "alternative",
      "description": "Có kế hoạch học DevOps một tháng gắn với dự án của mình.",
      "resources": [
       {
        "type": "article",
        "title": "DORA — Capabilities",
        "url": "https://dora.dev/capabilities/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Hướng AI ứng dụng",
      "subtitle": "Applied AI track",
      "kind": "alternative",
      "description": "Làm được một tính năng AI nhỏ có số đo chất lượng.",
      "resources": [
       {
        "type": "official",
        "title": "Anthropic — Courses",
        "url": "https://github.com/anthropics/courses"
       }
      ],
      "side": "left"
     },
     {
      "title": "Hướng Backend chuyên sâu",
      "subtitle": "Deep backend track",
      "kind": "alternative",
      "description": "Đo và sửa được một nút thắt hiệu năng thật.",
      "resources": [
       {
        "type": "article",
        "title": "Use The Index, Luke",
        "url": "https://use-the-index-luke.com/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Làm việc cùng AI mà vẫn hiểu",
      "subtitle": "Use AI without losing the skill",
      "kind": "primary",
      "description": "Dùng AI để nhanh hơn mà vẫn làm chủ code.",
      "resources": [
       {
        "type": "official",
        "title": "OWASP — Top 10 for LLM Applications",
        "url": "https://genai.owasp.org/llm-top-10/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án 7: đào sâu một mảng của đồ án",
      "subtitle": "Project 7: go deep on one part",
      "kind": "primary",
      "description": "Có một câu chuyện kỹ thuật sâu, có số liệu, để kể khi phỏng vấn.",
      "resources": [
       {
        "type": "official",
        "title": "Google — Technical Writing",
        "url": "https://developers.google.com/tech-writing/overview"
       }
      ],
      "side": "center"
     }
    ]
   },
   {
    "label": "8 · Chuẩn bị OJT (trước kỳ OJT 4–6 tháng)",
    "nodes": [
     {
      "title": "Đọc điều kiện OJT và lập lịch ngược",
      "subtitle": "Plan OJT backwards",
      "kind": "primary",
      "description": "Có lịch OJT lập ngược từ hạn thật, biết rõ thứ đang thiếu.",
      "resources": [
       {
        "type": "article",
        "title": "Trường ĐH FPT",
        "url": "https://daihoc.fpt.edu.vn/"
       }
      ],
      "side": "left"
     },
     {
      "title": "CV một trang và hồ sơ GitHub",
      "subtitle": "One-page CV and GitHub profile",
      "kind": "primary",
      "description": "Có CV một trang và hồ sơ GitHub khớp nhau.",
      "resources": [
       {
        "type": "official",
        "title": "GitHub — Profile README",
        "url": "https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme"
       }
      ],
      "side": "right"
     },
     {
      "title": "Luyện phỏng vấn kỹ thuật và hành vi",
      "subtitle": "Interview practice",
      "kind": "primary",
      "description": "Trả lời gọn, có ví dụ thật và nói được cách nghĩ khi code.",
      "resources": [
       {
        "type": "article",
        "title": "Tech Interview Handbook",
        "url": "https://www.techinterviewhandbook.org/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Tiếng Anh cho phỏng vấn và công việc",
      "subtitle": "English for work",
      "kind": "primary",
      "description": "Giới thiệu bản thân và dự án bằng tiếng Anh trong một phút.",
      "resources": [
       {
        "type": "official",
        "title": "BBC Learning English",
        "url": "https://www.bbc.co.uk/learningenglish/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dự án 8: nộp 10 đơn có theo dõi",
      "subtitle": "Project 8: ten tracked applications",
      "kind": "primary",
      "description": "Chạy được quy trình xin thực tập có số liệu và cải thiện theo phản hồi.",
      "resources": [
       {
        "type": "article",
        "title": "Tech Interview Handbook — Resume",
        "url": "https://www.techinterviewhandbook.org/resume/"
       }
      ],
      "side": "center"
     }
    ]
   },
   {
    "label": "9 · OJT và sau OJT",
    "nodes": [
     {
      "title": "Tuần đầu ở công ty",
      "subtitle": "Your first weeks",
      "kind": "primary",
      "description": "Vào dự án mới, hỏi đúng cách và giữ bí mật công việc.",
      "resources": [
       {
        "type": "article",
        "title": "The XY Problem",
        "url": "https://xyproblem.info/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Đọc và sửa code người khác",
      "subtitle": "Work in existing code",
      "kind": "primary",
      "description": "Vào được một kho code lạ và sửa an toàn một chỗ nhỏ.",
      "resources": [
       {
        "type": "official",
        "title": "GitHub — Finding ways to contribute",
        "url": "https://docs.github.com/en/get-started/exploring-projects-on-github/finding-ways-to-contribute-to-open-source-on-github"
       }
      ],
      "side": "right"
     },
     {
      "title": "Đồ án tốt nghiệp gắn với hướng đi",
      "subtitle": "Capstone aligned with your track",
      "kind": "primary",
      "description": "Chọn được đề tài đồ án vừa sức, có người dùng và đúng hướng nghề.",
      "resources": [
       {
        "type": "official",
        "title": "Google SRE — Service level objectives",
        "url": "https://sre.google/sre-book/service-level-objectives/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Nhận việc đầu tiên và kế hoạch 12 tháng",
      "subtitle": "First job, first year plan",
      "kind": "primary",
      "description": "So được các offer và có kế hoạch phát triển năm đầu.",
      "resources": [
       {
        "type": "official",
        "title": "Bộ luật Lao động 2019 (45/2019/QH14)",
        "url": "https://vanban.chinhphu.vn/?pageid=27160&docid=198540"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án 9: hồ sơ tốt nghiệp",
      "subtitle": "Project 9: your graduation portfolio",
      "kind": "primary",
      "description": "Có portfolio kể được ba câu chuyện kỹ thuật thật.",
      "resources": [
       {
        "type": "official",
        "title": "GitHub Pages — Quickstart",
        "url": "https://docs.github.com/en/pages/quickstart"
       }
      ],
      "side": "center"
     }
    ]
   }
  ]
 },
 {
  "slug": "thuong-hieu-ca-nhan",
  "title": "Thương hiệu cá nhân của lập trình viên",
  "type": "skill",
  "icon": "Globe",
  "color": "#7e22ce",
  "description": "Làm việc thật rồi để người khác nhìn thấy: GitHub, portfolio, bài viết, LinkedIn, video và nói trước đám đông. Không khoe số đếm, không giả chuyên gia; mỗi chặng để lại một thứ có ích cho người khác.",
  "stages": [
   {
    "label": "1 · Nền: bạn muốn được nhớ vì điều gì",
    "nodes": [
     {
      "title": "Thương hiệu cá nhân là gì và không là gì",
      "subtitle": "What a personal brand really is",
      "kind": "primary",
      "description": "Biết người khác đang nhớ mình vì điều gì.",
      "resources": [
       {
        "type": "article",
        "title": "swyx — Learn In Public",
        "url": "https://www.swyx.io/learn-in-public"
       }
      ],
      "side": "left"
     },
     {
      "title": "Chọn một góc hẹp",
      "subtitle": "Pick a narrow angle",
      "kind": "primary",
      "description": "Có góc nội dung và danh sách chủ đề cho ba tháng.",
      "resources": [
       {
        "type": "article",
        "title": "Austin Kleon — Show Your Work!",
        "url": "https://austinkleon.com/show-your-work/"
       }
      ],
      "side": "right"
     },
     {
      "title": "An toàn và ranh giới khi công khai",
      "subtitle": "Safety and boundaries",
      "kind": "primary",
      "description": "Có ranh giới rõ và tài khoản an toàn trước khi xuất hiện nhiều hơn.",
      "resources": [
       {
        "type": "official",
        "title": "CISA — Secure Our World",
        "url": "https://www.cisa.gov/secure-our-world"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án: trang giới thiệu một câu",
      "subtitle": "Project: a one-line bio everywhere",
      "kind": "primary",
      "description": "Có nhận diện thống nhất trên các kênh chính.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "2 · GitHub và portfolio",
    "nodes": [
     {
      "title": "Hồ sơ GitHub dễ đọc",
      "subtitle": "A readable GitHub profile",
      "kind": "primary",
      "description": "Có hồ sơ GitHub gọn, dẫn thẳng tới việc tốt nhất.",
      "resources": [
       {
        "type": "official",
        "title": "GitHub — Managing your profile README",
        "url": "https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme"
       }
      ],
      "side": "right"
     },
     {
      "title": "Kể dự án như một câu chuyện",
      "subtitle": "Case studies",
      "kind": "primary",
      "description": "Viết được bài kể dự án có quyết định và kết quả.",
      "resources": [
       {
        "type": "official",
        "title": "Google — Technical Writing",
        "url": "https://developers.google.com/tech-writing/overview"
       }
      ],
      "side": "right"
     },
     {
      "title": "Trang portfolio nhanh và đơn giản",
      "subtitle": "A fast, simple portfolio",
      "kind": "primary",
      "description": "Có portfolio riêng, nhanh, dễ liên hệ.",
      "resources": [
       {
        "type": "official",
        "title": "GitHub Pages — Quickstart",
        "url": "https://docs.github.com/en/pages/quickstart"
       }
      ],
      "side": "right"
     },
     {
      "title": "Đóng góp mã nguồn mở",
      "subtitle": "Open source contributions",
      "kind": "primary",
      "description": "Đóng góp được vào một dự án mã nguồn mở đúng quy trình.",
      "resources": [
       {
        "type": "official",
        "title": "Open Source Guides — How to Contribute",
        "url": "https://opensource.guide/how-to-contribute/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dự án: hồ sơ kỹ thuật hoàn chỉnh",
      "subtitle": "Project: a complete technical profile",
      "kind": "primary",
      "description": "Có bộ hồ sơ kỹ thuật công khai sẵn sàng gửi đi.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "3 · Viết và chia sẻ",
    "nodes": [
     {
      "title": "Học công khai",
      "subtitle": "Learn in public",
      "kind": "primary",
      "description": "Biến điều vừa học thành ghi chú có ích cho người khác.",
      "resources": [
       {
        "type": "article",
        "title": "swyx — Learn In Public",
        "url": "https://www.swyx.io/learn-in-public"
       }
      ],
      "side": "right"
     },
     {
      "title": "Viết bài kỹ thuật đáng đọc",
      "subtitle": "Technical articles",
      "kind": "primary",
      "description": "Viết được bài kỹ thuật có số liệu và làm theo được.",
      "resources": [
       {
        "type": "official",
        "title": "MDN — Writing style guide",
        "url": "https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Writing_style_guide"
       }
      ],
      "side": "right"
     },
     {
      "title": "LinkedIn không sáo rỗng",
      "subtitle": "LinkedIn without clichés",
      "kind": "primary",
      "description": "Có hồ sơ LinkedIn rõ và biết kết nối tử tế.",
      "resources": [
       {
        "type": "official",
        "title": "LinkedIn Help — Profile",
        "url": "https://www.linkedin.com/help/linkedin/answer/a554351"
       }
      ],
      "side": "right"
     },
     {
      "title": "Bản quyền và ghi nguồn",
      "subtitle": "Copyright and credit",
      "kind": "primary",
      "description": "Dùng nội dung của người khác đúng giấy phép.",
      "resources": [
       {
        "type": "official",
        "title": "Creative Commons — About CC Licenses",
        "url": "https://creativecommons.org/share-your-work/cclicenses/"
       },
       {
        "type": "official",
        "title": "Choose a License",
        "url": "https://choosealicense.com/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Chọn một kênh chính",
      "subtitle": "Pick one main channel",
      "kind": "primary",
      "description": "Có một kênh chính và biết dùng lại nội dung cho kênh khác.",
      "resources": [
       {
        "type": "article",
        "title": "IndieWeb — POSSE",
        "url": "https://indieweb.org/POSSE"
       }
      ],
      "side": "left"
     },
     {
      "title": "Kể bằng tiếng Anh khi đã sẵn sàng",
      "subtitle": "Share in English when ready",
      "kind": "alternative",
      "description": "Viết được ghi chú kỹ thuật ngắn bằng tiếng Anh.",
      "resources": [
       {
        "type": "official",
        "title": "Google — Technical Writing One",
        "url": "https://developers.google.com/tech-writing/one"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dự án: tám tuần, tám bài",
      "subtitle": "Project: eight weeks, eight posts",
      "kind": "primary",
      "description": "Có thói quen viết và một tập bài thật.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "4 · Video và nói trước đám đông",
    "nodes": [
     {
      "title": "Quay video đầu tiên bằng điện thoại",
      "subtitle": "Your first phone video",
      "kind": "primary",
      "description": "Quay được video ngắn nghe rõ, một ý.",
      "resources": [
       {
        "type": "official",
        "title": "YouTube Creators",
        "url": "https://www.youtube.com/creators/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Quay màn hình và hướng dẫn",
      "subtitle": "Screencasts and tutorials",
      "kind": "primary",
      "description": "Làm được video hướng dẫn rõ ràng, an toàn thông tin.",
      "resources": [
       {
        "type": "official",
        "title": "OBS Studio — Knowledge Base",
        "url": "https://obsproject.com/kb"
       }
      ],
      "side": "right"
     },
     {
      "title": "Nói trước nhóm nhỏ",
      "subtitle": "Speaking to a small group",
      "kind": "primary",
      "description": "Nói được 5 phút trước nhóm nhỏ, đúng giờ, rõ ý.",
      "resources": [
       {
        "type": "official",
        "title": "MIT — How to Speak (Patrick Winston)",
        "url": "https://ocw.mit.edu/courses/res-tll-005-how-to-speak-january-iap-2018/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Tham gia và tổ chức cộng đồng",
      "subtitle": "Community and meetups",
      "kind": "primary",
      "description": "Có mạng lưới nhỏ những người biết việc bạn làm.",
      "resources": [
       {
        "type": "official",
        "title": "Google Developer Groups",
        "url": "https://developers.google.com/community/gdg"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dự án: một buổi chia sẻ thật",
      "subtitle": "Project: give a real talk",
      "kind": "primary",
      "description": "Có một buổi nói hoàn chỉnh và nội dung dùng lại nhiều nơi.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "5 · Giữ được lâu dài",
    "nodes": [
     {
      "title": "Nhịp làm bền",
      "subtitle": "A sustainable rhythm",
      "kind": "primary",
      "description": "Có lịch chia sẻ hợp với việc học và sức khoẻ.",
      "resources": [
       {
        "type": "article",
        "title": "Austin Kleon — Keep Going",
        "url": "https://austinkleon.com/keepgoing/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Người hướng dẫn và giúp lại người sau",
      "subtitle": "Mentors and paying it forward",
      "kind": "primary",
      "description": "Biết xin lời khuyên đúng cách và giúp lại người khác.",
      "resources": [
       {
        "type": "official",
        "title": "Stack Overflow — How do I ask a good question?",
        "url": "https://stackoverflow.com/help/how-to-ask"
       }
      ],
      "side": "right"
     },
     {
      "title": "Đọc phản hồi, không đuổi số",
      "subtitle": "Feedback over vanity metrics",
      "kind": "primary",
      "description": "Dùng phản hồi để cải thiện mà không bị số liệu dẫn dắt.",
      "resources": [
       {
        "type": "official",
        "title": "YouTube Help — Analytics basics",
        "url": "https://support.google.com/youtube/answer/9002587"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án cuối: hồ sơ công khai sau sáu tháng",
      "subtitle": "Capstone: your six-month body of work",
      "kind": "primary",
      "description": "Có một tập công việc công khai kể đúng con người và năng lực của bạn.",
      "resources": [],
      "side": "center"
     }
    ]
   }
  ]
 },
 {
  "slug": "tu-duy-giai-quyet-van-de",
  "title": "Tư duy giải quyết vấn đề",
  "type": "skill",
  "icon": "Puzzle",
  "color": "#0f766e",
  "description": "Lộ trình ngắn để rèn cách nghĩ trước khi viết code: đọc đề, chia nhỏ, ước lượng, truy vết từng dòng, chọn cách giải, gỡ lỗi có phương pháp, đặt câu hỏi và học chủ động. Mỗi bước có một bài tập 15 đến 30 phút làm ngay trên web.",
  "stages": [
   {
    "label": "1 · Hiểu bài toán",
    "nodes": [
     {
      "title": "Đọc đề: đầu vào, đầu ra, ràng buộc",
      "subtitle": "Read the problem precisely",
      "kind": "primary",
      "description": "Viết lại được một đề bài bằng lời mình, đủ đầu vào, đầu ra và ràng buộc.",
      "resources": [
       {
        "type": "article",
        "title": "How to Solve It (George Pólya) — tóm tắt",
        "url": "https://en.wikipedia.org/wiki/How_to_Solve_It"
       }
      ],
      "side": "left"
     },
     {
      "title": "Làm tay một ví dụ nhỏ",
      "subtitle": "Work a small example by hand",
      "kind": "primary",
      "description": "Biến một lời giải \"thấy ngay\" thành các bước rõ ràng.",
      "resources": [],
      "side": "right"
     },
     {
      "title": "Tìm ca biên trước khi code",
      "subtitle": "Find edge cases first",
      "kind": "primary",
      "description": "Liệt kê được ca biên kèm kết quả mong đợi trước khi viết code.",
      "resources": [],
      "side": "right"
     },
     {
      "title": "Hỏi lại cho rõ",
      "subtitle": "Ask clarifying questions",
      "kind": "primary",
      "description": "Đặt được câu hỏi làm rõ có kèm giả định.",
      "resources": [
       {
        "type": "article",
        "title": "The XY Problem",
        "url": "https://xyproblem.info/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án: phiếu phân tích đề của riêng bạn",
      "subtitle": "Project: your problem sheet",
      "kind": "primary",
      "description": "Có phiếu phân tích đề dùng được cho mọi bài toán.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "2 · Chia nhỏ và ước lượng",
    "nodes": [
     {
      "title": "Chia bài toán thành phần nhỏ",
      "subtitle": "Decompose the problem",
      "kind": "primary",
      "description": "Cắt được bài toán thành các mảnh có đầu vào, đầu ra và cách kiểm.",
      "resources": [],
      "side": "left"
     },
     {
      "title": "Viết mã giả",
      "subtitle": "Write pseudocode",
      "kind": "primary",
      "description": "Viết mã giả đủ rõ để chuyển thẳng thành code.",
      "resources": [],
      "side": "right"
     },
     {
      "title": "Ước lượng độ lớn và thời gian",
      "subtitle": "Estimate size and time",
      "kind": "primary",
      "description": "Ước lượng được cỡ dữ liệu, số bước chạy và thời gian làm.",
      "resources": [],
      "side": "left"
     },
     {
      "title": "Nhận ra dạng bài quen",
      "subtitle": "Recognise patterns",
      "kind": "primary",
      "description": "Nhìn đề đoán được dạng bài và nói ra dấu hiệu.",
      "resources": [
       {
        "type": "article",
        "title": "NeetCode — Roadmap",
        "url": "https://neetcode.io/roadmap"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dự án: giải một bài theo đủ bốn bước",
      "subtitle": "Project: solve one end to end",
      "kind": "primary",
      "description": "Giải trọn một bài mức trung bình theo quy trình, có số đo thời gian.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "3 · Truy vết và giải thuật nền",
    "nodes": [
     {
      "title": "Truy vết từng dòng bằng bảng",
      "subtitle": "Trace code line by line",
      "kind": "primary",
      "description": "Đoán đúng giá trị biến sau từng dòng mà không chạy.",
      "resources": [
       {
        "type": "article",
        "title": "Python Tutor — xem code chạy từng bước",
        "url": "https://pythontutor.com/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Bất biến của vòng lặp",
      "subtitle": "Loop invariants",
      "kind": "primary",
      "description": "Viết vòng lặp có lý do đúng, không thử cộng trừ một cho tới khi chạy.",
      "resources": [],
      "side": "left"
     },
     {
      "title": "Duyệt hết trước, tối ưu sau",
      "subtitle": "Brute force first",
      "kind": "primary",
      "description": "Đi từ cách đúng mà chậm tới cách nhanh, có cách tự kiểm.",
      "resources": [],
      "side": "right"
     },
     {
      "title": "Đệ quy: tin vào lời gọi con",
      "subtitle": "Recursion without fear",
      "kind": "primary",
      "description": "Viết được hàm đệ quy và nói rõ nó trả gì.",
      "resources": [],
      "side": "left"
     },
     {
      "title": "Kiểm chứng lời giải của mình",
      "subtitle": "Check your own answer",
      "kind": "primary",
      "description": "Tự tìm lỗi trong lời giải trước khi nộp.",
      "resources": [],
      "side": "right"
     },
     {
      "title": "Dự án: sổ mười bài đã hiểu",
      "subtitle": "Project: ten problems you own",
      "kind": "primary",
      "description": "Có sổ mười dạng bài của riêng mình và giải lại được khi cần.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "4 · Gỡ lỗi như làm khoa học",
    "nodes": [
     {
      "title": "Tái hiện lỗi",
      "subtitle": "Reproduce it",
      "kind": "primary",
      "description": "Tái hiện được lỗi bằng các bước ngắn nhất.",
      "resources": [
       {
        "type": "official",
        "title": "Stack Overflow — Minimal, Reproducible Example",
        "url": "https://stackoverflow.com/help/minimal-reproducible-example"
       }
      ],
      "side": "right"
     },
     {
      "title": "Giả thuyết và phép thử",
      "subtitle": "Hypothesis and test",
      "kind": "primary",
      "description": "Gỡ lỗi bằng giả thuyết và bằng chứng, có nhật ký.",
      "resources": [],
      "side": "left"
     },
     {
      "title": "Chia đôi để khoanh vùng",
      "subtitle": "Bisect the search space",
      "kind": "primary",
      "description": "Khoanh được vùng lỗi bằng cách chia đôi.",
      "resources": [
       {
        "type": "official",
        "title": "Git — git-bisect",
        "url": "https://git-scm.com/docs/git-bisect"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dùng debugger thay vì in lung tung",
      "subtitle": "Use a real debugger",
      "kind": "primary",
      "description": "Dùng debugger để thấy đúng thời điểm dữ liệu sai.",
      "resources": [
       {
        "type": "official",
        "title": "VS Code — Debugging",
        "url": "https://code.visualstudio.com/docs/debugtest/debugging"
       }
      ],
      "side": "right"
     },
     {
      "title": "Tìm nguyên nhân gốc và viết lại",
      "subtitle": "Root cause and write-up",
      "kind": "primary",
      "description": "Tìm được nguyên nhân gốc và viết lại để người khác tránh.",
      "resources": [
       {
        "type": "official",
        "title": "Google SRE — Postmortem culture",
        "url": "https://sre.google/sre-book/postmortem-culture/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án: nhật ký ba lỗi thật",
      "subtitle": "Project: a three-bug journal",
      "kind": "primary",
      "description": "Có nhật ký ba lỗi làm bằng chứng cho cách gỡ lỗi của mình.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "5 · Hỏi, ghi chép và học chủ động",
    "nodes": [
     {
      "title": "Đặt câu hỏi để được trả lời",
      "subtitle": "Ask questions that get answers",
      "kind": "primary",
      "description": "Viết được câu hỏi kỹ thuật mà người bận cũng muốn trả lời.",
      "resources": [
       {
        "type": "official",
        "title": "Stack Overflow — How do I ask a good question?",
        "url": "https://stackoverflow.com/help/how-to-ask"
       }
      ],
      "side": "right"
     },
     {
      "title": "Ghi chép để dùng lại",
      "subtitle": "Notes you will reuse",
      "kind": "primary",
      "description": "Có cách ghi chép tìm lại được và đọc lại hiểu ngay.",
      "resources": [
       {
        "type": "official",
        "title": "Cornell — Note taking system",
        "url": "https://lsc.cornell.edu/how-to-study/taking-notes/cornell-note-taking-system/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Tự nhớ lại và giải thích lại",
      "subtitle": "Recall and explain",
      "kind": "primary",
      "description": "Tự kiểm được mình đã hiểu tới đâu.",
      "resources": [
       {
        "type": "article",
        "title": "The Learning Scientists — Retrieval practice",
        "url": "https://www.learningscientists.org/blog/2016/6/23-1"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dùng AI để nghĩ sâu hơn, không nghĩ hộ",
      "subtitle": "Use AI to think, not instead of thinking",
      "kind": "primary",
      "description": "Dùng AI làm người hỏi ngược thay vì máy trả đáp án.",
      "resources": [],
      "side": "left"
     },
     {
      "title": "Nhịp luyện ba mươi phút mỗi ngày",
      "subtitle": "A 30-minute daily loop",
      "kind": "primary",
      "description": "Có nhịp luyện hằng ngày giữ được trên một tuần.",
      "resources": [],
      "side": "right"
     },
     {
      "title": "Dự án cuối: giải một vấn đề thật quanh bạn",
      "subtitle": "Final project: a real problem",
      "kind": "primary",
      "description": "Tự giải một vấn đề thật từ lúc mơ hồ tới lúc có người dùng.",
      "resources": [],
      "side": "center"
     }
    ]
   }
  ]
 },
 {
  "slug": "tu-lam-san-pham",
  "title": "Tự làm sản phẩm: từ ý tưởng tới doanh thu",
  "type": "role",
  "icon": "Rocket",
  "color": "#c2410c",
  "description": "Dành cho người viết được code và muốn tự đưa một sản phẩm nhỏ ra đời: tìm vấn đề thật, phỏng vấn người dùng, kiểm chứng trước khi code, cắt MVP, định giá, ra mắt, giữ chân, hỗ trợ và vận hành một mình. Không hứa doanh thu; mỗi chặng có điểm dừng để bạn quyết định đi tiếp hay bỏ.",
  "stages": [
   {
    "label": "1 · Tìm vấn đề đáng giải",
    "nodes": [
     {
      "title": "Vấn đề trước, ý tưởng sau",
      "subtitle": "Problems before ideas",
      "kind": "primary",
      "description": "Có danh sách vấn đề thật, xếp hạng, gắn với người thật.",
      "resources": [
       {
        "type": "article",
        "title": "Paul Graham — How to Get Startup Ideas",
        "url": "https://www.paulgraham.com/startupideas.html"
       }
      ],
      "side": "left"
     },
     {
      "title": "Phỏng vấn người dùng đúng cách",
      "subtitle": "Talking to users",
      "kind": "primary",
      "description": "Phỏng vấn người dùng và rút ra bằng chứng về hành vi.",
      "resources": [
       {
        "type": "article",
        "title": "The Mom Test (trang của tác giả)",
        "url": "https://www.momtestbook.com/"
       },
       {
        "type": "article",
        "title": "YC — How to talk to users",
        "url": "https://www.ycombinator.com/library/Iq-how-to-talk-to-users"
       }
      ],
      "side": "right"
     },
     {
      "title": "Nhìn đối thủ và cách đang dùng",
      "subtitle": "Alternatives and competitors",
      "kind": "primary",
      "description": "Biết người dùng đang có lựa chọn nào và khoảng trống ở đâu.",
      "resources": [
       {
        "type": "article",
        "title": "YC Startup Library",
        "url": "https://www.ycombinator.com/library"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dự án: hồ sơ vấn đề một trang",
      "subtitle": "Project: a one-page problem brief",
      "kind": "primary",
      "description": "Có hồ sơ vấn đề dựa trên bằng chứng để quyết định làm hay bỏ.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "2 · Kiểm chứng trước khi code",
    "nodes": [
     {
      "title": "Giả định rủi ro nhất",
      "subtitle": "Riskiest assumption",
      "kind": "primary",
      "description": "Chọn được điều cần kiểm trước và ngưỡng quyết định.",
      "resources": [
       {
        "type": "article",
        "title": "YC — How to build an MVP",
        "url": "https://www.ycombinator.com/library/Io-how-to-build-an-mvp"
       }
      ],
      "side": "left"
     },
     {
      "title": "Trang đích thử nhu cầu",
      "subtitle": "A smoke-test landing page",
      "kind": "primary",
      "description": "Đo được mức quan tâm bằng một trang đích trung thực.",
      "resources": [
       {
        "type": "article",
        "title": "Mailchimp — What is a landing page?",
        "url": "https://mailchimp.com/marketing-glossary/landing-pages/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Bán trước hoặc làm tay trước",
      "subtitle": "Presell or do it by hand",
      "kind": "primary",
      "description": "Có bằng chứng trả tiền hoặc lý do từ chối cụ thể.",
      "resources": [
       {
        "type": "article",
        "title": "Paul Graham — Do Things that Don't Scale",
        "url": "https://www.paulgraham.com/ds.html"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dự án: quyết định đi tiếp hay dừng",
      "subtitle": "Project: go / no-go",
      "kind": "primary",
      "description": "Ra quyết định dựa trên bằng chứng, biết dừng đúng lúc.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "3 · Làm MVP",
    "nodes": [
     {
      "title": "Cắt phạm vi tới bản dùng được",
      "subtitle": "Scoping the MVP",
      "kind": "primary",
      "description": "Chốt được phạm vi bản đầu làm trong vài tuần.",
      "resources": [
       {
        "type": "article",
        "title": "Basecamp — Shape Up (sách miễn phí)",
        "url": "https://basecamp.com/shapeup"
       }
      ],
      "side": "left"
     },
     {
      "title": "Chọn công nghệ bạn đã thạo",
      "subtitle": "Boring technology",
      "kind": "primary",
      "description": "Chọn được bộ công nghệ rẻ, quen tay, vận hành một mình được.",
      "resources": [
       {
        "type": "article",
        "title": "Choose Boring Technology",
        "url": "https://mcfunley.com/choose-boring-technology"
       }
      ],
      "side": "left"
     },
     {
      "title": "Giao diện đủ rõ để không cần hỏi",
      "subtitle": "Usable enough UI",
      "kind": "primary",
      "description": "Có luồng chính người lạ tự dùng được.",
      "resources": [
       {
        "type": "official",
        "title": "Nielsen Norman Group — 10 Usability Heuristics",
        "url": "https://www.nngroup.com/articles/ten-usability-heuristics/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Nền tối thiểu phải đúng",
      "subtitle": "Non-negotiables",
      "kind": "primary",
      "description": "Biết và kiểm được những thứ bản đầu tiên không được phép sai.",
      "resources": [
       {
        "type": "official",
        "title": "Stripe — Webhooks best practices",
        "url": "https://docs.stripe.com/webhooks#best-practices"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án: bản đầu có người dùng thật",
      "subtitle": "Project: MVP with real users",
      "kind": "primary",
      "description": "Có sản phẩm chạy thật với người dùng đầu tiên.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "4 · Giá và doanh thu",
    "nodes": [
     {
      "title": "Mô hình doanh thu",
      "subtitle": "Revenue models",
      "kind": "primary",
      "description": "Chọn được cách thu tiền hợp sản phẩm.",
      "resources": [
       {
        "type": "article",
        "title": "Stripe — SaaS pricing models",
        "url": "https://stripe.com/resources/more/saas-pricing-models-101"
       }
      ],
      "side": "left"
     },
     {
      "title": "Định giá và thử giá",
      "subtitle": "Pricing",
      "kind": "primary",
      "description": "Đưa ra mức giá có căn cứ và đã thử với người thật.",
      "resources": [
       {
        "type": "article",
        "title": "Stripe — SaaS pricing models",
        "url": "https://stripe.com/resources/more/saas-pricing-models-101"
       }
      ],
      "side": "right"
     },
     {
      "title": "Kinh tế trên mỗi khách",
      "subtitle": "Unit economics",
      "kind": "primary",
      "description": "Biết mỗi khách lời hay lỗ và vì sao.",
      "resources": [
       {
        "type": "article",
        "title": "a16z — 16 Startup Metrics",
        "url": "https://a16z.com/16-startup-metrics/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án: đồng doanh thu đầu tiên",
      "subtitle": "Project: your first paid customer",
      "kind": "primary",
      "description": "Bán được cho khách đầu tiên và phục vụ trọn vẹn.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "5 · Ra mắt và tăng trưởng",
    "nodes": [
     {
      "title": "Chuẩn bị ra mắt",
      "subtitle": "Launch preparation",
      "kind": "primary",
      "description": "Có bộ tài liệu ra mắt và danh sách nơi đăng phù hợp.",
      "resources": [
       {
        "type": "official",
        "title": "Product Hunt — Launch guide",
        "url": "https://www.producthunt.com/launch"
       }
      ],
      "side": "right"
     },
     {
      "title": "Chọn một kênh và làm tới nơi",
      "subtitle": "One channel at a time",
      "kind": "primary",
      "description": "Chọn một kênh tăng trưởng và thử có kỷ luật.",
      "resources": [
       {
        "type": "article",
        "title": "YC Startup Library — Growth",
        "url": "https://www.ycombinator.com/library/search?query=growth"
       }
      ],
      "side": "left"
     },
     {
      "title": "Giữ chân trước khi kéo thêm",
      "subtitle": "Retention first",
      "kind": "primary",
      "description": "Đọc được bảng giữ chân và biết chỗ cần sửa.",
      "resources": [
       {
        "type": "article",
        "title": "Amplitude — Cohort retention analysis",
        "url": "https://amplitude.com/blog/cohorts-to-improve-your-retention"
       }
      ],
      "side": "left"
     },
     {
      "title": "Vài con số đáng nhìn mỗi tuần",
      "subtitle": "A weekly metrics habit",
      "kind": "primary",
      "description": "Có nhịp xem số hằng tuần dẫn tới hành động.",
      "resources": [
       {
        "type": "official",
        "title": "GA4 — About events",
        "url": "https://support.google.com/analytics/answer/9322688"
       }
      ],
      "side": "right"
     },
     {
      "title": "Dự án: một vòng tăng trưởng 30 ngày",
      "subtitle": "Project: a 30-day growth loop",
      "kind": "primary",
      "description": "Chạy được vòng thử nghiệm tăng trưởng có số liệu.",
      "resources": [],
      "side": "center"
     }
    ]
   },
   {
    "label": "6 · Vận hành một mình",
    "nodes": [
     {
      "title": "Hỗ trợ khách mà không kiệt sức",
      "subtitle": "Support that scales to one person",
      "kind": "primary",
      "description": "Có quy trình hỗ trợ gọn cho một người.",
      "resources": [
       {
        "type": "article",
        "title": "Help Scout — Customer service skills",
        "url": "https://www.helpscout.com/blog/customer-service-skills/"
       }
      ],
      "side": "right"
     },
     {
      "title": "Tự động hoá việc lặp lại",
      "subtitle": "Automate the boring parts",
      "kind": "primary",
      "description": "Bỏ được việc lặp lại mà vẫn biết khi nó hỏng.",
      "resources": [
       {
        "type": "official",
        "title": "GitHub Actions — Schedule",
        "url": "https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule"
       }
      ],
      "side": "right"
     },
     {
      "title": "Khi bạn nghỉ, sản phẩm vẫn sống",
      "subtitle": "Staying up while you sleep",
      "kind": "primary",
      "description": "Có theo dõi, sao lưu và sổ tay để nghỉ được vài ngày.",
      "resources": [
       {
        "type": "official",
        "title": "Google SRE — Data integrity",
        "url": "https://sre.google/sre-book/data-integrity/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Khi nào nên dừng hoặc bán lại",
      "subtitle": "When to stop",
      "kind": "primary",
      "description": "Có điều kiện dừng và cách đóng sản phẩm tử tế.",
      "resources": [
       {
        "type": "article",
        "title": "Our Incredible Journey (các thư đóng dịch vụ)",
        "url": "https://ourincrediblejourney.tumblr.com/"
       }
      ],
      "side": "left"
     },
     {
      "title": "Dự án cuối: ba tháng vận hành thật",
      "subtitle": "Capstone: run it for a quarter",
      "kind": "primary",
      "description": "Đã vận hành một sản phẩm thật trong một quý với số liệu đầy đủ.",
      "resources": [],
      "side": "center"
     }
    ]
   }
  ]
 }
];
