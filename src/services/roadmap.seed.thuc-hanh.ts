/**
 * SINH TỰ ĐỘNG 22/12/2026 — bước "Thực hành chặng", "Kiểm tra chặng" cho từng chặng và chặng cuối "Dự án tổng hợp" của 36 lộ
 * trình kỹ thuật; 8 lộ trình định hướng chỉ thêm "Kiểm tra chặng" (chạy lại roadmap-dung-dinh-huong.py thì phải thêm lại phần này). Bài đọc, lab / quiz / Code Lab nối kèm và loại bước nằm ở content/roadmap/<slug>.json (`soDo.loai`).
 * Sửa tay được, nhưng giữ tiêu đề: đổi tiêu đề là mất dấu "đã xong" của bước đó.
 */
import type { SeedNode, SeedRoadmap } from './roadmap.seed.js';

const CHANG_CUOI = 'Dự án tổng hợp';
export const THUC_HANH: Record<string, Record<string, SeedNode[]>> = {
 "claude-code": {
  "Giới thiệu": [
   {
    "title": "Thực hành chặng: Giới thiệu",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Giới thiệu."
   },
   {
    "title": "Kiểm tra chặng: Giới thiệu",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Giới thiệu, phần nào cần học lại."
   }
  ],
  "Cách dùng Claude": [
   {
    "title": "Thực hành chặng: Cách dùng Claude",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Cách dùng Claude."
   },
   {
    "title": "Kiểm tra chặng: Cách dùng Claude",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Cách dùng Claude, phần nào cần học lại."
   }
  ],
  "Phím tắt & tiền tố": [
   {
    "title": "Thực hành chặng: Phím tắt & tiền tố",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Phím tắt & tiền tố."
   },
   {
    "title": "Kiểm tra chặng: Phím tắt & tiền tố",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Phím tắt & tiền tố, phần nào cần học lại."
   }
  ],
  "Lệnh claude (CLI)": [
   {
    "title": "Thực hành chặng: Lệnh claude",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Lệnh claude."
   },
   {
    "title": "Kiểm tra chặng: Lệnh claude",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Lệnh claude, phần nào cần học lại."
   }
  ],
  "Lệnh phiên (Session)": [
   {
    "title": "Thực hành chặng: Lệnh phiên",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Lệnh phiên."
   },
   {
    "title": "Kiểm tra chặng: Lệnh phiên",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Lệnh phiên, phần nào cần học lại."
   }
  ],
  "Ngữ cảnh & Bộ nhớ": [
   {
    "title": "Thực hành chặng: Ngữ cảnh & Bộ nhớ",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Ngữ cảnh & Bộ nhớ."
   },
   {
    "title": "Kiểm tra chặng: Ngữ cảnh & Bộ nhớ",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Ngữ cảnh & Bộ nhớ, phần nào cần học lại."
   }
  ],
  "Cấu hình": [
   {
    "title": "Thực hành chặng: Cấu hình",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Cấu hình."
   },
   {
    "title": "Kiểm tra chặng: Cấu hình",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Cấu hình, phần nào cần học lại."
   }
  ],
  "Hiểu các khái niệm": [
   {
    "title": "Thực hành chặng: Hiểu các khái niệm",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Hiểu các khái niệm."
   },
   {
    "title": "Kiểm tra chặng: Hiểu các khái niệm",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Hiểu các khái niệm, phần nào cần học lại."
   }
  ],
  "Chọn model": [
   {
    "title": "Thực hành chặng: Chọn model",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Chọn model."
   },
   {
    "title": "Kiểm tra chặng: Chọn model",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Chọn model, phần nào cần học lại."
   }
  ],
  "Claude Workflow": [
   {
    "title": "Thực hành chặng: Claude Workflow",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Claude Workflow."
   },
   {
    "title": "Kiểm tra chặng: Claude Workflow",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Claude Workflow, phần nào cần học lại."
   }
  ],
  "CLAUDE.md chi tiết": [
   {
    "title": "Thực hành chặng: CLAUDE.md chi tiết",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng CLAUDE.md chi tiết."
   },
   {
    "title": "Kiểm tra chặng: CLAUDE.md chi tiết",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng CLAUDE.md chi tiết, phần nào cần học lại."
   }
  ],
  "Skills": [
   {
    "title": "Thực hành chặng: Skills",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Skills."
   },
   {
    "title": "Kiểm tra chặng: Skills",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Skills, phần nào cần học lại."
   }
  ],
  "Subagents": [
   {
    "title": "Thực hành chặng: Subagents",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Subagents."
   },
   {
    "title": "Kiểm tra chặng: Subagents",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Subagents, phần nào cần học lại."
   }
  ],
  "Hooks": [
   {
    "title": "Thực hành chặng: Hooks",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Hooks."
   },
   {
    "title": "Kiểm tra chặng: Hooks",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Hooks, phần nào cần học lại."
   }
  ],
  "Vòng lặp & Quản lý ngữ cảnh": [
   {
    "title": "Thực hành chặng: Vòng lặp & Quản lý ngữ cảnh",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Vòng lặp & Quản lý ngữ cảnh."
   },
   {
    "title": "Kiểm tra chặng: Vòng lặp & Quản lý ngữ cảnh",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Vòng lặp & Quản lý ngữ cảnh, phần nào cần học lại."
   }
  ],
  "Advanced Claude Code": [
   {
    "title": "Thực hành chặng: Advanced Claude Code",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Advanced Claude Code."
   },
   {
    "title": "Kiểm tra chặng: Advanced Claude Code",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Advanced Claude Code, phần nào cần học lại."
   }
  ],
  "Tiếp tục học": [
   {
    "title": "Thực hành chặng: Tiếp tục học",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Tiếp tục học."
   },
   {
    "title": "Kiểm tra chặng: Tiếp tục học",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Tiếp tục học, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: biến một repo thật thành nơi AI làm việc được",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có một repo được cấu hình để AI làm việc an toàn, có số liệu trước và sau."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "vibe-coding": {
  "Nền tảng": [
   {
    "title": "Thực hành chặng: Nền tảng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Nền tảng."
   },
   {
    "title": "Kiểm tra chặng: Nền tảng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Nền tảng, phần nào cần học lại."
   }
  ],
  "Công cụ — Agent terminal (CLI)": [
   {
    "title": "Thực hành chặng: Công cụ — Agent terminal",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Công cụ — Agent terminal."
   },
   {
    "title": "Kiểm tra chặng: Công cụ — Agent terminal",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Công cụ — Agent terminal, phần nào cần học lại."
   }
  ],
  "Công cụ — AI trong IDE": [
   {
    "title": "Thực hành chặng: Công cụ — AI trong IDE",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Công cụ — AI trong IDE."
   },
   {
    "title": "Kiểm tra chặng: Công cụ — AI trong IDE",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Công cụ — AI trong IDE, phần nào cần học lại."
   }
  ],
  "Công cụ — App builder (mô tả → app)": [
   {
    "title": "Thực hành chặng: Công cụ — App builder",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Công cụ — App builder."
   },
   {
    "title": "Kiểm tra chặng: Công cụ — App builder",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Công cụ — App builder, phần nào cần học lại."
   }
  ],
  "Lập kế hoạch trước khi code": [
   {
    "title": "Thực hành chặng: Lập kế hoạch trước khi code",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Lập kế hoạch trước khi code."
   },
   {
    "title": "Kiểm tra chặng: Lập kế hoạch trước khi code",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Lập kế hoạch trước khi code, phần nào cần học lại."
   }
  ],
  "Viết prompt hiệu quả": [
   {
    "title": "Thực hành chặng: Viết prompt hiệu quả",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Viết prompt hiệu quả."
   },
   {
    "title": "Kiểm tra chặng: Viết prompt hiệu quả",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Viết prompt hiệu quả, phần nào cần học lại."
   }
  ],
  "Ngữ cảnh & bộ nhớ dự án": [
   {
    "title": "Thực hành chặng: Ngữ cảnh & bộ nhớ dự án",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Ngữ cảnh & bộ nhớ dự án."
   },
   {
    "title": "Kiểm tra chặng: Ngữ cảnh & bộ nhớ dự án",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Ngữ cảnh & bộ nhớ dự án, phần nào cần học lại."
   }
  ],
  "Quy trình làm việc (workflow)": [
   {
    "title": "Thực hành chặng: Quy trình làm việc",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Quy trình làm việc."
   },
   {
    "title": "Kiểm tra chặng: Quy trình làm việc",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Quy trình làm việc, phần nào cần học lại."
   }
  ],
  "Version control với AI": [
   {
    "title": "Thực hành chặng: Version control với AI",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Version control với AI."
   },
   {
    "title": "Kiểm tra chặng: Version control với AI",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Version control với AI, phần nào cần học lại."
   }
  ],
  "Kiểm thử (testing)": [
   {
    "title": "Thực hành chặng: Kiểm thử",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kiểm thử."
   },
   {
    "title": "Kiểm tra chặng: Kiểm thử",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kiểm thử, phần nào cần học lại."
   }
  ],
  "Debug với AI": [
   {
    "title": "Thực hành chặng: Debug với AI",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Debug với AI."
   },
   {
    "title": "Kiểm tra chặng: Debug với AI",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Debug với AI, phần nào cần học lại."
   }
  ],
  "Bảo mật (đừng tạo rác nguy hiểm)": [
   {
    "title": "Thực hành chặng: Bảo mật",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Bảo mật."
   },
   {
    "title": "Kiểm tra chặng: Bảo mật",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Bảo mật, phần nào cần học lại."
   }
  ],
  "Giới hạn & khi nào tự viết": [
   {
    "title": "Thực hành chặng: Giới hạn & khi nào tự viết",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Giới hạn & khi nào tự viết."
   },
   {
    "title": "Kiểm tra chặng: Giới hạn & khi nào tự viết",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Giới hạn & khi nào tự viết, phần nào cần học lại."
   }
  ],
  "Tiếp tục học": [
   {
    "title": "Thực hành chặng: Tiếp tục học",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Tiếp tục học."
   },
   {
    "title": "Kiểm tra chặng: Tiếp tục học",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Tiếp tục học, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: một ứng dụng nhỏ xây cùng AI mà bạn giải thích được từng phần",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Xây được một ứng dụng cùng AI mà vẫn làm chủ code."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "openclaw": {
  "Nền tảng": [
   {
    "title": "Thực hành chặng: Nền tảng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Nền tảng."
   },
   {
    "title": "Kiểm tra chặng: Nền tảng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Nền tảng, phần nào cần học lại."
   }
  ],
  "Cài đặt & nền tảng": [
   {
    "title": "Thực hành chặng: Cài đặt & nền tảng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Cài đặt & nền tảng."
   },
   {
    "title": "Kiểm tra chặng: Cài đặt & nền tảng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Cài đặt & nền tảng, phần nào cần học lại."
   }
  ],
  "Gateway (lõi luôn chạy)": [
   {
    "title": "Thực hành chặng: Gateway",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Gateway."
   },
   {
    "title": "Kiểm tra chặng: Gateway",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Gateway, phần nào cần học lại."
   }
  ],
  "Model providers": [
   {
    "title": "Thực hành chặng: Model providers",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Model providers."
   },
   {
    "title": "Kiểm tra chặng: Model providers",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Model providers, phần nào cần học lại."
   }
  ],
  "Channels (nhắn tin)": [
   {
    "title": "Thực hành chặng: Channels",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Channels."
   },
   {
    "title": "Kiểm tra chặng: Channels",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Channels, phần nào cần học lại."
   }
  ],
  "Web, Nodes & thiết bị": [
   {
    "title": "Thực hành chặng: Web, Nodes & thiết bị",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Web, Nodes & thiết bị."
   },
   {
    "title": "Kiểm tra chặng: Web, Nodes & thiết bị",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Web, Nodes & thiết bị, phần nào cần học lại."
   }
  ],
  "Tools (năng lực agent)": [
   {
    "title": "Thực hành chặng: Tools",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Tools."
   },
   {
    "title": "Kiểm tra chặng: Tools",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Tools, phần nào cần học lại."
   }
  ],
  "Skills & ClawHub": [
   {
    "title": "Thực hành chặng: Skills & ClawHub",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Skills & ClawHub."
   },
   {
    "title": "Kiểm tra chặng: Skills & ClawHub",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Skills & ClawHub, phần nào cần học lại."
   }
  ],
  "Tự động hoá (24/7)": [
   {
    "title": "Thực hành chặng: Tự động hoá",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Tự động hoá."
   },
   {
    "title": "Kiểm tra chặng: Tự động hoá",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Tự động hoá, phần nào cần học lại."
   }
  ],
  "CLI & bảo mật": [
   {
    "title": "Thực hành chặng: CLI & bảo mật",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng CLI & bảo mật."
   },
   {
    "title": "Kiểm tra chặng: CLI & bảo mật",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng CLI & bảo mật, phần nào cần học lại."
   }
  ],
  "Tiếp tục": [
   {
    "title": "Thực hành chặng: Tiếp tục",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Tiếp tục."
   },
   {
    "title": "Kiểm tra chặng: Tiếp tục",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Tiếp tục, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: một trợ lý tự host chạy ổn hai tuần",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Vận hành được một trợ lý tự host an toàn trong hai tuần."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "leetcode": {
  "Nền tảng": [
   {
    "title": "Thực hành chặng: Nền tảng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Nền tảng."
   },
   {
    "title": "Kiểm tra chặng: Nền tảng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Nền tảng, phần nào cần học lại."
   }
  ],
  "Arrays & Hashing": [
   {
    "title": "Thực hành chặng: Arrays & Hashing",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Arrays & Hashing."
   },
   {
    "title": "Kiểm tra chặng: Arrays & Hashing",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Arrays & Hashing, phần nào cần học lại."
   }
  ],
  "Sliding Window & Stack": [
   {
    "title": "Thực hành chặng: Sliding Window & Stack",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Sliding Window & Stack."
   },
   {
    "title": "Kiểm tra chặng: Sliding Window & Stack",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Sliding Window & Stack, phần nào cần học lại."
   }
  ],
  "Tìm kiếm & Linked List": [
   {
    "title": "Thực hành chặng: Tìm kiếm & Linked List",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Tìm kiếm & Linked List."
   },
   {
    "title": "Kiểm tra chặng: Tìm kiếm & Linked List",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Tìm kiếm & Linked List, phần nào cần học lại."
   }
  ],
  "Cây (Trees)": [
   {
    "title": "Thực hành chặng: Cây",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Cây."
   },
   {
    "title": "Kiểm tra chặng: Cây",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Cây, phần nào cần học lại."
   }
  ],
  "Heap & Backtracking": [
   {
    "title": "Thực hành chặng: Heap & Backtracking",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Heap & Backtracking."
   },
   {
    "title": "Kiểm tra chặng: Heap & Backtracking",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Heap & Backtracking, phần nào cần học lại."
   }
  ],
  "Đồ thị (Graphs)": [
   {
    "title": "Thực hành chặng: Đồ thị",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Đồ thị."
   },
   {
    "title": "Kiểm tra chặng: Đồ thị",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Đồ thị, phần nào cần học lại."
   }
  ],
  "Quy hoạch động (DP)": [
   {
    "title": "Thực hành chặng: Quy hoạch động",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Quy hoạch động."
   },
   {
    "title": "Kiểm tra chặng: Quy hoạch động",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Quy hoạch động, phần nào cần học lại."
   }
  ],
  "Pattern khác": [
   {
    "title": "Thực hành chặng: Pattern khác",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Pattern khác."
   },
   {
    "title": "Kiểm tra chặng: Pattern khác",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Pattern khác, phần nào cần học lại."
   }
  ],
  "Bộ đề & luyện tập": [
   {
    "title": "Thực hành chặng: Bộ đề & luyện tập",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Bộ đề & luyện tập."
   },
   {
    "title": "Kiểm tra chặng: Bộ đề & luyện tập",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Bộ đề & luyện tập, phần nào cần học lại."
   }
  ],
  "Kỹ năng phỏng vấn": [
   {
    "title": "Thực hành chặng: Kỹ năng phỏng vấn",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kỹ năng phỏng vấn."
   },
   {
    "title": "Kiểm tra chặng: Kỹ năng phỏng vấn",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kỹ năng phỏng vấn, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: bốn tuần luyện có số liệu và ba buổi phỏng vấn thử",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Sẵn sàng cho vòng code với số liệu của chính mình."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "frontend": {
  "Nền tảng Internet": [
   {
    "title": "Thực hành chặng: Nền tảng Internet",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Nền tảng Internet."
   },
   {
    "title": "Kiểm tra chặng: Nền tảng Internet",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Nền tảng Internet, phần nào cần học lại."
   }
  ],
  "HTML": [
   {
    "title": "Thực hành chặng: HTML",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng HTML."
   },
   {
    "title": "Kiểm tra chặng: HTML",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng HTML, phần nào cần học lại."
   }
  ],
  "CSS": [
   {
    "title": "Thực hành chặng: CSS",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng CSS."
   },
   {
    "title": "Kiểm tra chặng: CSS",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng CSS, phần nào cần học lại."
   }
  ],
  "JavaScript": [
   {
    "title": "Thực hành chặng: JavaScript",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng JavaScript."
   },
   {
    "title": "Kiểm tra chặng: JavaScript",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng JavaScript, phần nào cần học lại."
   }
  ],
  "Version Control": [
   {
    "title": "Thực hành chặng: Version Control",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Version Control."
   },
   {
    "title": "Kiểm tra chặng: Version Control",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Version Control, phần nào cần học lại."
   }
  ],
  "Package Managers": [
   {
    "title": "Thực hành chặng: Package Managers",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Package Managers."
   },
   {
    "title": "Kiểm tra chặng: Package Managers",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Package Managers, phần nào cần học lại."
   }
  ],
  "Chọn Framework": [
   {
    "title": "Thực hành chặng: Chọn Framework",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Chọn Framework."
   },
   {
    "title": "Kiểm tra chặng: Chọn Framework",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Chọn Framework, phần nào cần học lại."
   }
  ],
  "Viết CSS ở quy mô lớn": [
   {
    "title": "Thực hành chặng: Viết CSS ở quy mô lớn",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Viết CSS ở quy mô lớn."
   },
   {
    "title": "Kiểm tra chặng: Viết CSS ở quy mô lớn",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Viết CSS ở quy mô lớn, phần nào cần học lại."
   }
  ],
  "Linter & Formatter": [
   {
    "title": "Thực hành chặng: Linter & Formatter",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Linter & Formatter."
   },
   {
    "title": "Kiểm tra chặng: Linter & Formatter",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Linter & Formatter, phần nào cần học lại."
   }
  ],
  "Build Tools & Module Bundlers": [
   {
    "title": "Thực hành chặng: Build Tools & Module Bundlers",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Build Tools & Module Bundlers."
   },
   {
    "title": "Kiểm tra chặng: Build Tools & Module Bundlers",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Build Tools & Module Bundlers, phần nào cần học lại."
   }
  ],
  "Bảo mật Web": [
   {
    "title": "Thực hành chặng: Bảo mật Web",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Bảo mật Web."
   },
   {
    "title": "Kiểm tra chặng: Bảo mật Web",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Bảo mật Web, phần nào cần học lại."
   }
  ],
  "Kiểm thử (Testing)": [
   {
    "title": "Thực hành chặng: Kiểm thử",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kiểm thử."
   },
   {
    "title": "Kiểm tra chặng: Kiểm thử",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kiểm thử, phần nào cần học lại."
   }
  ],
  "Xác thực (Auth)": [
   {
    "title": "Thực hành chặng: Xác thực",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Xác thực."
   },
   {
    "title": "Kiểm tra chặng: Xác thực",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Xác thực, phần nào cần học lại."
   }
  ],
  "Kiểm tra kiểu (Type Checkers)": [
   {
    "title": "Thực hành chặng: Kiểm tra kiểu",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kiểm tra kiểu."
   },
   {
    "title": "Kiểm tra chặng: Kiểm tra kiểu",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kiểm tra kiểu, phần nào cần học lại."
   }
  ],
  "Web Components": [
   {
    "title": "Thực hành chặng: Web Components",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Web Components."
   },
   {
    "title": "Kiểm tra chặng: Web Components",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Web Components, phần nào cần học lại."
   }
  ],
  "Server-Side Rendering": [
   {
    "title": "Thực hành chặng: Server-Side Rendering",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Server-Side Rendering."
   },
   {
    "title": "Kiểm tra chặng: Server-Side Rendering",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Server-Side Rendering, phần nào cần học lại."
   }
  ],
  "GraphQL": [
   {
    "title": "Thực hành chặng: GraphQL",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng GraphQL."
   },
   {
    "title": "Kiểm tra chặng: GraphQL",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng GraphQL, phần nào cần học lại."
   }
  ],
  "PWA & Web API nâng cao": [
   {
    "title": "Thực hành chặng: PWA & Web API nâng cao",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng PWA & Web API nâng cao."
   },
   {
    "title": "Kiểm tra chặng: PWA & Web API nâng cao",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng PWA & Web API nâng cao, phần nào cần học lại."
   }
  ],
  "Hiệu năng (Performance)": [
   {
    "title": "Thực hành chặng: Hiệu năng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Hiệu năng."
   },
   {
    "title": "Kiểm tra chặng: Hiệu năng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Hiệu năng, phần nào cần học lại."
   }
  ],
  "Static Site Generators": [
   {
    "title": "Thực hành chặng: Static Site Generators",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Static Site Generators."
   },
   {
    "title": "Kiểm tra chặng: Static Site Generators",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Static Site Generators, phần nào cần học lại."
   }
  ],
  "Mobile & Desktop Apps": [
   {
    "title": "Thực hành chặng: Mobile & Desktop Apps",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Mobile & Desktop Apps."
   },
   {
    "title": "Kiểm tra chặng: Mobile & Desktop Apps",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Mobile & Desktop Apps, phần nào cần học lại."
   }
  ],
  "Tiếp tục học": [
   {
    "title": "Thực hành chặng: Tiếp tục học",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Tiếp tục học."
   },
   {
    "title": "Kiểm tra chặng: Tiếp tục học",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Tiếp tục học, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: giao diện đặt phòng lab hoàn chỉnh",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có một giao diện React hoàn chỉnh đang chạy thật."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "backend": {
  "Nền tảng Internet": [
   {
    "title": "Thực hành chặng: Nền tảng Internet",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Nền tảng Internet."
   },
   {
    "title": "Kiểm tra chặng: Nền tảng Internet",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Nền tảng Internet, phần nào cần học lại."
   }
  ],
  "Chọn MỘT ngôn ngữ": [
   {
    "title": "Thực hành chặng: Chọn MỘT ngôn ngữ",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Chọn MỘT ngôn ngữ."
   },
   {
    "title": "Kiểm tra chặng: Chọn MỘT ngôn ngữ",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Chọn MỘT ngôn ngữ, phần nào cần học lại."
   }
  ],
  "Version Control & Repo Hosting": [
   {
    "title": "Thực hành chặng: Version Control & Repo Hosting",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Version Control & Repo Hosting."
   },
   {
    "title": "Kiểm tra chặng: Version Control & Repo Hosting",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Version Control & Repo Hosting, phần nào cần học lại."
   }
  ],
  "Cơ sở dữ liệu quan hệ": [
   {
    "title": "Thực hành chặng: Cơ sở dữ liệu quan hệ",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Cơ sở dữ liệu quan hệ."
   },
   {
    "title": "Kiểm tra chặng: Cơ sở dữ liệu quan hệ",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Cơ sở dữ liệu quan hệ, phần nào cần học lại."
   }
  ],
  "API": [
   {
    "title": "Thực hành chặng: API",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng API."
   },
   {
    "title": "Kiểm tra chặng: API",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng API, phần nào cần học lại."
   }
  ],
  "Authentication": [
   {
    "title": "Thực hành chặng: Authentication",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Authentication."
   },
   {
    "title": "Kiểm tra chặng: Authentication",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Authentication, phần nào cần học lại."
   }
  ],
  "Caching": [
   {
    "title": "Thực hành chặng: Caching",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Caching."
   },
   {
    "title": "Kiểm tra chặng: Caching",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Caching, phần nào cần học lại."
   }
  ],
  "Kiểm thử (Testing)": [
   {
    "title": "Thực hành chặng: Kiểm thử",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kiểm thử."
   },
   {
    "title": "Kiểm tra chặng: Kiểm thử",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kiểm thử, phần nào cần học lại."
   }
  ],
  "Bảo mật Web": [
   {
    "title": "Thực hành chặng: Bảo mật Web",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Bảo mật Web."
   },
   {
    "title": "Kiểm tra chặng: Bảo mật Web",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Bảo mật Web, phần nào cần học lại."
   }
  ],
  "CI/CD": [
   {
    "title": "Thực hành chặng: CI/CD",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng CI/CD."
   },
   {
    "title": "Kiểm tra chặng: CI/CD",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng CI/CD, phần nào cần học lại."
   }
  ],
  "Chuyên sâu Database": [
   {
    "title": "Thực hành chặng: Chuyên sâu Database",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Chuyên sâu Database."
   },
   {
    "title": "Kiểm tra chặng: Chuyên sâu Database",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Chuyên sâu Database, phần nào cần học lại."
   }
  ],
  "Mở rộng Database (Scaling)": [
   {
    "title": "Thực hành chặng: Mở rộng Database",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Mở rộng Database."
   },
   {
    "title": "Kiểm tra chặng: Mở rộng Database",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Mở rộng Database, phần nào cần học lại."
   }
  ],
  "Kiến trúc phần mềm": [
   {
    "title": "Thực hành chặng: Kiến trúc phần mềm",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kiến trúc phần mềm."
   },
   {
    "title": "Kiểm tra chặng: Kiến trúc phần mềm",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kiến trúc phần mềm, phần nào cần học lại."
   }
  ],
  "Nguyên tắc thiết kế": [
   {
    "title": "Thực hành chặng: Nguyên tắc thiết kế",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Nguyên tắc thiết kế."
   },
   {
    "title": "Kiểm tra chặng: Nguyên tắc thiết kế",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Nguyên tắc thiết kế, phần nào cần học lại."
   }
  ],
  "Container hoá": [
   {
    "title": "Thực hành chặng: Container hoá",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Container hoá."
   },
   {
    "title": "Kiểm tra chặng: Container hoá",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Container hoá, phần nào cần học lại."
   }
  ],
  "Web Server & Search Engine": [
   {
    "title": "Thực hành chặng: Web Server & Search Engine",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Web Server & Search Engine."
   },
   {
    "title": "Kiểm tra chặng: Web Server & Search Engine",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Web Server & Search Engine, phần nào cần học lại."
   }
  ],
  "Message Broker & Real-time": [
   {
    "title": "Thực hành chặng: Message Broker & Real-time",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Message Broker & Real-time."
   },
   {
    "title": "Kiểm tra chặng: Message Broker & Real-time",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Message Broker & Real-time, phần nào cần học lại."
   }
  ],
  "NoSQL Database": [
   {
    "title": "Thực hành chặng: NoSQL Database",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng NoSQL Database."
   },
   {
    "title": "Kiểm tra chặng: NoSQL Database",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng NoSQL Database, phần nào cần học lại."
   }
  ],
  "Thiết kế cho quy mô lớn": [
   {
    "title": "Thực hành chặng: Thiết kế cho quy mô lớn",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Thiết kế cho quy mô lớn."
   },
   {
    "title": "Kiểm tra chặng: Thiết kế cho quy mô lớn",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Thiết kế cho quy mô lớn, phần nào cần học lại."
   }
  ],
  "Observability": [
   {
    "title": "Thực hành chặng: Observability",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Observability."
   },
   {
    "title": "Kiểm tra chặng: Observability",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Observability, phần nào cần học lại."
   }
  ],
  "Tiếp tục học": [
   {
    "title": "Thực hành chặng: Tiếp tục học",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Tiếp tục học."
   },
   {
    "title": "Kiểm tra chặng: Tiếp tục học",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Tiếp tục học, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: API đặt phòng chịu được tranh chấp",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có API chịu được tranh chấp và chứng minh bằng test."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "devops": {
  "Ngôn ngữ Script": [
   {
    "title": "Thực hành chặng: Ngôn ngữ Script",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Ngôn ngữ Script."
   },
   {
    "title": "Kiểm tra chặng: Ngôn ngữ Script",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Ngôn ngữ Script, phần nào cần học lại."
   }
  ],
  "Hệ điều hành": [
   {
    "title": "Thực hành chặng: Hệ điều hành",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Hệ điều hành."
   },
   {
    "title": "Kiểm tra chặng: Hệ điều hành",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Hệ điều hành, phần nào cần học lại."
   }
  ],
  "Terminal & Vận hành": [
   {
    "title": "Thực hành chặng: Terminal & Vận hành",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Terminal & Vận hành."
   },
   {
    "title": "Kiểm tra chặng: Terminal & Vận hành",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Terminal & Vận hành, phần nào cần học lại."
   }
  ],
  "Version Control & Hosting": [
   {
    "title": "Thực hành chặng: Version Control & Hosting",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Version Control & Hosting."
   },
   {
    "title": "Kiểm tra chặng: Version Control & Hosting",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Version Control & Hosting, phần nào cần học lại."
   }
  ],
  "Container": [
   {
    "title": "Thực hành chặng: Container",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Container."
   },
   {
    "title": "Kiểm tra chặng: Container",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Container, phần nào cần học lại."
   }
  ],
  "Mạng & Giao thức": [
   {
    "title": "Thực hành chặng: Mạng & Giao thức",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Mạng & Giao thức."
   },
   {
    "title": "Kiểm tra chặng: Mạng & Giao thức",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Mạng & Giao thức, phần nào cần học lại."
   }
  ],
  "Cloud Providers": [
   {
    "title": "Thực hành chặng: Cloud Providers",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Cloud Providers."
   },
   {
    "title": "Kiểm tra chặng: Cloud Providers",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Cloud Providers, phần nào cần học lại."
   }
  ],
  "Serverless": [
   {
    "title": "Thực hành chặng: Serverless",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Serverless."
   },
   {
    "title": "Kiểm tra chặng: Serverless",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Serverless, phần nào cần học lại."
   }
  ],
  "Provisioning (IaC)": [
   {
    "title": "Thực hành chặng: Provisioning",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Provisioning."
   },
   {
    "title": "Kiểm tra chặng: Provisioning",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Provisioning, phần nào cần học lại."
   }
  ],
  "Configuration Management": [
   {
    "title": "Thực hành chặng: Configuration Management",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Configuration Management."
   },
   {
    "title": "Kiểm tra chặng: Configuration Management",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Configuration Management, phần nào cần học lại."
   }
  ],
  "CI/CD": [
   {
    "title": "Thực hành chặng: CI/CD",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng CI/CD."
   },
   {
    "title": "Kiểm tra chặng: CI/CD",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng CI/CD, phần nào cần học lại."
   }
  ],
  "Log & Giám sát hạ tầng": [
   {
    "title": "Thực hành chặng: Log & Giám sát hạ tầng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Log & Giám sát hạ tầng."
   },
   {
    "title": "Kiểm tra chặng: Log & Giám sát hạ tầng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Log & Giám sát hạ tầng, phần nào cần học lại."
   }
  ],
  "Secret & Artifact Management": [
   {
    "title": "Thực hành chặng: Secret & Artifact Management",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Secret & Artifact Management."
   },
   {
    "title": "Kiểm tra chặng: Secret & Artifact Management",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Secret & Artifact Management, phần nào cần học lại."
   }
  ],
  "Container Orchestration": [
   {
    "title": "Thực hành chặng: Container Orchestration",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Container Orchestration."
   },
   {
    "title": "Kiểm tra chặng: Container Orchestration",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Container Orchestration, phần nào cần học lại."
   }
  ],
  "GitOps & Service Mesh": [
   {
    "title": "Thực hành chặng: GitOps & Service Mesh",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng GitOps & Service Mesh."
   },
   {
    "title": "Kiểm tra chặng: GitOps & Service Mesh",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng GitOps & Service Mesh, phần nào cần học lại."
   }
  ],
  "Application Monitoring": [
   {
    "title": "Thực hành chặng: Application Monitoring",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Application Monitoring."
   },
   {
    "title": "Kiểm tra chặng: Application Monitoring",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Application Monitoring, phần nào cần học lại."
   }
  ],
  "Tiếp tục học": [
   {
    "title": "Thực hành chặng: Tiếp tục học",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Tiếp tục học."
   },
   {
    "title": "Kiểm tra chặng: Tiếp tục học",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Tiếp tục học, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: từ một repo tới hệ thống dựng lại được",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Dựng lại được cả hệ thống từ code và có số đo thời gian khôi phục."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "data-analyst": {
  "Các loại phân tích dữ liệu": [
   {
    "title": "Thực hành chặng: Các loại phân tích dữ liệu",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Các loại phân tích dữ liệu."
   },
   {
    "title": "Kiểm tra chặng: Các loại phân tích dữ liệu",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Các loại phân tích dữ liệu, phần nào cần học lại."
   }
  ],
  "Excel": [
   {
    "title": "Thực hành chặng: Excel",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Excel."
   },
   {
    "title": "Kiểm tra chặng: Excel",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Excel, phần nào cần học lại."
   }
  ],
  "Ngôn ngữ lập trình": [
   {
    "title": "Thực hành chặng: Ngôn ngữ lập trình",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Ngôn ngữ lập trình."
   },
   {
    "title": "Kiểm tra chặng: Ngôn ngữ lập trình",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Ngôn ngữ lập trình, phần nào cần học lại."
   }
  ],
  "Thu thập & Làm sạch Dữ liệu": [
   {
    "title": "Thực hành chặng: Thu thập & Làm sạch Dữ liệu",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Thu thập & Làm sạch Dữ liệu."
   },
   {
    "title": "Kiểm tra chặng: Thu thập & Làm sạch Dữ liệu",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Thu thập & Làm sạch Dữ liệu, phần nào cần học lại."
   }
  ],
  "Phân tích Thống kê Mô tả": [
   {
    "title": "Thực hành chặng: Phân tích Thống kê Mô tả",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Phân tích Thống kê Mô tả."
   },
   {
    "title": "Kiểm tra chặng: Phân tích Thống kê Mô tả",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Phân tích Thống kê Mô tả, phần nào cần học lại."
   }
  ],
  "Trực quan hoá Dữ liệu": [
   {
    "title": "Thực hành chặng: Trực quan hoá Dữ liệu",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Trực quan hoá Dữ liệu."
   },
   {
    "title": "Kiểm tra chặng: Trực quan hoá Dữ liệu",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Trực quan hoá Dữ liệu, phần nào cần học lại."
   }
  ],
  "Machine Learning cơ bản": [
   {
    "title": "Thực hành chặng: Machine Learning cơ bản",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Machine Learning cơ bản."
   },
   {
    "title": "Kiểm tra chặng: Machine Learning cơ bản",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Machine Learning cơ bản, phần nào cần học lại."
   }
  ],
  "Big Data & Deep Learning (nâng cao)": [
   {
    "title": "Thực hành chặng: Big Data & Deep Learning",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Big Data & Deep Learning."
   },
   {
    "title": "Kiểm tra chặng: Big Data & Deep Learning",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Big Data & Deep Learning, phần nào cần học lại."
   }
  ],
  "Tiếp tục học": [
   {
    "title": "Thực hành chặng: Tiếp tục học",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Tiếp tục học."
   },
   {
    "title": "Kiểm tra chặng: Tiếp tục học",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Tiếp tục học, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: một báo cáo khiến người đọc ra quyết định",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Hoàn thành một phân tích từ dữ liệu thô tới khuyến nghị."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "fullstack": {
  "Frontend cơ bản": [
   {
    "title": "Thực hành chặng: Frontend cơ bản",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Frontend cơ bản."
   },
   {
    "title": "Kiểm tra chặng: Frontend cơ bản",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Frontend cơ bản, phần nào cần học lại."
   }
  ],
  "Công cụ & Framework": [
   {
    "title": "Thực hành chặng: Công cụ & Framework",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Công cụ & Framework."
   },
   {
    "title": "Kiểm tra chặng: Công cụ & Framework",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Công cụ & Framework, phần nào cần học lại."
   }
  ],
  "Backend & Database": [
   {
    "title": "Thực hành chặng: Backend & Database",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Backend & Database."
   },
   {
    "title": "Kiểm tra chặng: Backend & Database",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Backend & Database, phần nào cần học lại."
   }
  ],
  "API & Bảo mật": [
   {
    "title": "Thực hành chặng: API & Bảo mật",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng API & Bảo mật."
   },
   {
    "title": "Kiểm tra chặng: API & Bảo mật",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng API & Bảo mật, phần nào cần học lại."
   }
  ],
  "Triển khai": [
   {
    "title": "Thực hành chặng: Triển khai",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Triển khai."
   },
   {
    "title": "Kiểm tra chặng: Triển khai",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Triển khai, phần nào cần học lại."
   }
  ],
  "Tự động hoá & Hạ tầng": [
   {
    "title": "Thực hành chặng: Tự động hoá & Hạ tầng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Tự động hoá & Hạ tầng."
   },
   {
    "title": "Kiểm tra chặng: Tự động hoá & Hạ tầng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Tự động hoá & Hạ tầng, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: một sản phẩm nhỏ từ giao diện tới triển khai",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có một sản phẩm web tự làm từ đầu tới cuối."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ],
  "Phần nối giữa hai đầu": [
   {
    "title": "Kiểm tra chặng: Phần nối hai đầu",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Phần nối hai đầu đã nắm, phần nào cần học lại."
   }
  ]
 },
 "ai-engineer": {
  "📚 Học trên cuongthai.com (theo thứ tự)": [
   {
    "title": "Thực hành chặng: Học trên cuongthai.com",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Học trên cuongthai.com."
   },
   {
    "title": "Kiểm tra chặng: Học trên cuongthai.com",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Học trên cuongthai.com, phần nào cần học lại."
   }
  ],
  "Giới thiệu": [
   {
    "title": "Thực hành chặng: Giới thiệu",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Giới thiệu."
   },
   {
    "title": "Kiểm tra chặng: Giới thiệu",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Giới thiệu, phần nào cần học lại."
   }
  ],
  "Pre-trained Models": [
   {
    "title": "Thực hành chặng: Pre-trained Models",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Pre-trained Models."
   },
   {
    "title": "Kiểm tra chặng: Pre-trained Models",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Pre-trained Models, phần nào cần học lại."
   }
  ],
  "Prompt Engineering": [
   {
    "title": "Thực hành chặng: Prompt Engineering",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Prompt Engineering."
   },
   {
    "title": "Kiểm tra chặng: Prompt Engineering",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Prompt Engineering, phần nào cần học lại."
   }
  ],
  "LLM API Providers": [
   {
    "title": "Thực hành chặng: LLM API Providers",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng LLM API Providers."
   },
   {
    "title": "Kiểm tra chặng: LLM API Providers",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng LLM API Providers, phần nào cần học lại."
   }
  ],
  "AI Safety & Ethics": [
   {
    "title": "Thực hành chặng: AI Safety & Ethics",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng AI Safety & Ethics."
   },
   {
    "title": "Kiểm tra chặng: AI Safety & Ethics",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng AI Safety & Ethics, phần nào cần học lại."
   }
  ],
  "Open Source AI & Hugging Face": [
   {
    "title": "Thực hành chặng: Open Source AI & Hugging Face",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Open Source AI & Hugging Face."
   },
   {
    "title": "Kiểm tra chặng: Open Source AI & Hugging Face",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Open Source AI & Hugging Face, phần nào cần học lại."
   }
  ],
  "Embeddings": [
   {
    "title": "Thực hành chặng: Embeddings",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Embeddings."
   },
   {
    "title": "Kiểm tra chặng: Embeddings",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Embeddings, phần nào cần học lại."
   }
  ],
  "RAG & Vector Databases": [
   {
    "title": "Thực hành chặng: RAG & Vector Databases",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng RAG & Vector Databases."
   },
   {
    "title": "Kiểm tra chặng: RAG & Vector Databases",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng RAG & Vector Databases, phần nào cần học lại."
   }
  ],
  "AI Agents": [
   {
    "title": "Thực hành chặng: AI Agents",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng AI Agents."
   },
   {
    "title": "Kiểm tra chặng: AI Agents",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng AI Agents, phần nào cần học lại."
   }
  ],
  "Multimodal AI": [
   {
    "title": "Thực hành chặng: Multimodal AI",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Multimodal AI."
   },
   {
    "title": "Kiểm tra chặng: Multimodal AI",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Multimodal AI, phần nào cần học lại."
   }
  ],
  "Development Tools & Triển khai": [
   {
    "title": "Thực hành chặng: Development Tools & Triển khai",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Development Tools & Triển khai."
   },
   {
    "title": "Kiểm tra chặng: Development Tools & Triển khai",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Development Tools & Triển khai, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: trợ lý hỏi đáp tài liệu có bộ đo",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có trợ lý RAG kèm số đo chất lượng và chi phí."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "qa": {
  "Nền tảng": [
   {
    "title": "Thực hành chặng: Nền tảng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Nền tảng."
   },
   {
    "title": "Kiểm tra chặng: Nền tảng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Nền tảng, phần nào cần học lại."
   }
  ],
  "SDLC Delivery Model": [
   {
    "title": "Thực hành chặng: SDLC Delivery Model",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng SDLC Delivery Model."
   },
   {
    "title": "Kiểm tra chặng: SDLC Delivery Model",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng SDLC Delivery Model, phần nào cần học lại."
   }
  ],
  "Kỹ thuật Testing": [
   {
    "title": "Thực hành chặng: Kỹ thuật Testing",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kỹ thuật Testing."
   },
   {
    "title": "Kiểm tra chặng: Kỹ thuật Testing",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kỹ thuật Testing, phần nào cần học lại."
   }
  ],
  "Manual Testing": [
   {
    "title": "Thực hành chặng: Manual Testing",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Manual Testing."
   },
   {
    "title": "Kiểm tra chặng: Manual Testing",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Manual Testing, phần nào cần học lại."
   }
  ],
  "Frontend Automation": [
   {
    "title": "Thực hành chặng: Frontend Automation",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Frontend Automation."
   },
   {
    "title": "Kiểm tra chặng: Frontend Automation",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Frontend Automation, phần nào cần học lại."
   }
  ],
  "Backend & API Automation": [
   {
    "title": "Thực hành chặng: Backend & API Automation",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Backend & API Automation."
   },
   {
    "title": "Kiểm tra chặng: Backend & API Automation",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Backend & API Automation, phần nào cần học lại."
   }
  ],
  "Mobile Automation": [
   {
    "title": "Thực hành chặng: Mobile Automation",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Mobile Automation."
   },
   {
    "title": "Kiểm tra chặng: Mobile Automation",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Mobile Automation, phần nào cần học lại."
   }
  ],
  "Accessibility Testing": [
   {
    "title": "Thực hành chặng: Accessibility Testing",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Accessibility Testing."
   },
   {
    "title": "Kiểm tra chặng: Accessibility Testing",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Accessibility Testing, phần nào cần học lại."
   }
  ],
  "Load & Performance Testing": [
   {
    "title": "Thực hành chặng: Load & Performance Testing",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Load & Performance Testing."
   },
   {
    "title": "Kiểm tra chặng: Load & Performance Testing",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Load & Performance Testing, phần nào cần học lại."
   }
  ],
  "Security Testing": [
   {
    "title": "Thực hành chặng: Security Testing",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Security Testing."
   },
   {
    "title": "Kiểm tra chặng: Security Testing",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Security Testing, phần nào cần học lại."
   }
  ],
  "CI/CD & Reporting": [
   {
    "title": "Thực hành chặng: CI/CD & Reporting",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng CI/CD & Reporting."
   },
   {
    "title": "Kiểm tra chặng: CI/CD & Reporting",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng CI/CD & Reporting, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: bộ kiểm thử cho một ứng dụng thật",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có bộ kiểm thử và báo cáo lỗi làm bằng chứng nghề."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "system-design": {
  "Nền tảng": [
   {
    "title": "Thực hành chặng: Nền tảng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Nền tảng."
   },
   {
    "title": "Kiểm tra chặng: Nền tảng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Nền tảng, phần nào cần học lại."
   }
  ],
  "Consistency & Availability Patterns": [
   {
    "title": "Thực hành chặng: Consistency & Availability Patterns",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Consistency & Availability Patterns."
   },
   {
    "title": "Kiểm tra chặng: Consistency & Availability Patterns",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Consistency & Availability Patterns, phần nào cần học lại."
   }
  ],
  "DNS & CDN": [
   {
    "title": "Thực hành chặng: DNS & CDN",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng DNS & CDN."
   },
   {
    "title": "Kiểm tra chặng: DNS & CDN",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng DNS & CDN, phần nào cần học lại."
   }
  ],
  "Load Balancer": [
   {
    "title": "Thực hành chặng: Load Balancer",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Load Balancer."
   },
   {
    "title": "Kiểm tra chặng: Load Balancer",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Load Balancer, phần nào cần học lại."
   }
  ],
  "Kiến trúc ứng dụng": [
   {
    "title": "Thực hành chặng: Kiến trúc ứng dụng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kiến trúc ứng dụng."
   },
   {
    "title": "Kiểm tra chặng: Kiến trúc ứng dụng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kiến trúc ứng dụng, phần nào cần học lại."
   }
  ],
  "Database": [
   {
    "title": "Thực hành chặng: Database",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Database."
   },
   {
    "title": "Kiểm tra chặng: Database",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Database, phần nào cần học lại."
   }
  ],
  "Caching": [
   {
    "title": "Thực hành chặng: Caching",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Caching."
   },
   {
    "title": "Kiểm tra chặng: Caching",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Caching, phần nào cần học lại."
   }
  ],
  "Asynchronism": [
   {
    "title": "Thực hành chặng: Asynchronism",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Asynchronism."
   },
   {
    "title": "Kiểm tra chặng: Asynchronism",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Asynchronism, phần nào cần học lại."
   }
  ],
  "Communication": [
   {
    "title": "Thực hành chặng: Communication",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Communication."
   },
   {
    "title": "Kiểm tra chặng: Communication",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Communication, phần nào cần học lại."
   }
  ],
  "Performance Antipatterns": [
   {
    "title": "Thực hành chặng: Performance Antipatterns",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Performance Antipatterns."
   },
   {
    "title": "Kiểm tra chặng: Performance Antipatterns",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Performance Antipatterns, phần nào cần học lại."
   }
  ],
  "Monitoring & Observability": [
   {
    "title": "Thực hành chặng: Monitoring & Observability",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Monitoring & Observability."
   },
   {
    "title": "Kiểm tra chặng: Monitoring & Observability",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Monitoring & Observability, phần nào cần học lại."
   }
  ],
  "Cloud Design Patterns": [
   {
    "title": "Thực hành chặng: Cloud Design Patterns",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Cloud Design Patterns."
   },
   {
    "title": "Kiểm tra chặng: Cloud Design Patterns",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Cloud Design Patterns, phần nào cần học lại."
   }
  ],
  "Reliability & Security Patterns": [
   {
    "title": "Thực hành chặng: Reliability & Security Patterns",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Reliability & Security Patterns."
   },
   {
    "title": "Kiểm tra chặng: Reliability & Security Patterns",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Reliability & Security Patterns, phần nào cần học lại."
   }
  ],
  "Thực hành": [
   {
    "title": "Thực hành chặng: Thực hành",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Thực hành."
   },
   {
    "title": "Kiểm tra chặng: Thực hành",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Thực hành, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: bản thiết kế có số liệu cho hệ thống bán vé",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có một bản thiết kế hệ thống trình bày được khi phỏng vấn."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "python": {
  "Nền tảng": [
   {
    "title": "Thực hành chặng: Nền tảng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Nền tảng."
   },
   {
    "title": "Kiểm tra chặng: Nền tảng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Nền tảng, phần nào cần học lại."
   }
  ],
  "Cấu trúc dữ liệu & DSA": [
   {
    "title": "Thực hành chặng: Cấu trúc dữ liệu & DSA",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Cấu trúc dữ liệu & DSA."
   },
   {
    "title": "Kiểm tra chặng: Cấu trúc dữ liệu & DSA",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Cấu trúc dữ liệu & DSA, phần nào cần học lại."
   }
  ],
  "Module & Package Manager": [
   {
    "title": "Thực hành chặng: Module & Package Manager",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Module & Package Manager."
   },
   {
    "title": "Kiểm tra chặng: Module & Package Manager",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Module & Package Manager, phần nào cần học lại."
   }
  ],
  "OOP & Lập trình hàm": [
   {
    "title": "Thực hành chặng: OOP & Lập trình hàm",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng OOP & Lập trình hàm."
   },
   {
    "title": "Kiểm tra chặng: OOP & Lập trình hàm",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng OOP & Lập trình hàm, phần nào cần học lại."
   }
  ],
  "Static Typing": [
   {
    "title": "Thực hành chặng: Static Typing",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Static Typing."
   },
   {
    "title": "Kiểm tra chặng: Static Typing",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Static Typing, phần nào cần học lại."
   }
  ],
  "Paradigm & Concurrency": [
   {
    "title": "Thực hành chặng: Paradigm & Concurrency",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Paradigm & Concurrency."
   },
   {
    "title": "Kiểm tra chặng: Paradigm & Concurrency",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Paradigm & Concurrency, phần nào cần học lại."
   }
  ],
  "Web Framework": [
   {
    "title": "Thực hành chặng: Web Framework",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Web Framework."
   },
   {
    "title": "Kiểm tra chặng: Web Framework",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Web Framework, phần nào cần học lại."
   }
  ],
  "Code Formatting & Docs": [
   {
    "title": "Thực hành chặng: Code Formatting & Docs",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Code Formatting & Docs."
   },
   {
    "title": "Kiểm tra chặng: Code Formatting & Docs",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Code Formatting & Docs, phần nào cần học lại."
   }
  ],
  "Testing & Đóng gói": [
   {
    "title": "Thực hành chặng: Testing & Đóng gói",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Testing & Đóng gói."
   },
   {
    "title": "Kiểm tra chặng: Testing & Đóng gói",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Testing & Đóng gói, phần nào cần học lại."
   }
  ],
  "Tiếp tục học": [
   {
    "title": "Thực hành chặng: Tiếp tục học",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Tiếp tục học."
   },
   {
    "title": "Kiểm tra chặng: Tiếp tục học",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Tiếp tục học, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: công cụ dòng lệnh có test và đóng gói",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có một công cụ Python đóng gói tử tế."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "react": {
  "Chuẩn bị": [
   {
    "title": "Thực hành chặng: Chuẩn bị",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Chuẩn bị."
   },
   {
    "title": "Kiểm tra chặng: Chuẩn bị",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Chuẩn bị, phần nào cần học lại."
   }
  ],
  "Component & Rendering": [
   {
    "title": "Thực hành chặng: Component & Rendering",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Component & Rendering."
   },
   {
    "title": "Kiểm tra chặng: Component & Rendering",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Component & Rendering, phần nào cần học lại."
   }
  ],
  "Hooks": [
   {
    "title": "Thực hành chặng: Hooks",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Hooks."
   },
   {
    "title": "Kiểm tra chặng: Hooks",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Hooks, phần nào cần học lại."
   }
  ],
  "State Management": [
   {
    "title": "Thực hành chặng: State Management",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng State Management."
   },
   {
    "title": "Kiểm tra chặng: State Management",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng State Management, phần nào cần học lại."
   }
  ],
  "Routing": [
   {
    "title": "Thực hành chặng: Routing",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Routing."
   },
   {
    "title": "Kiểm tra chặng: Routing",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Routing, phần nào cần học lại."
   }
  ],
  "Viết CSS trong React": [
   {
    "title": "Thực hành chặng: Viết CSS trong React",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Viết CSS trong React."
   },
   {
    "title": "Kiểm tra chặng: Viết CSS trong React",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Viết CSS trong React, phần nào cần học lại."
   }
  ],
  "Component / Headless Libraries": [
   {
    "title": "Thực hành chặng: Component / Headless Libraries",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Component / Headless Libraries."
   },
   {
    "title": "Kiểm tra chặng: Component / Headless Libraries",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Component / Headless Libraries, phần nào cần học lại."
   }
  ],
  "Testing": [
   {
    "title": "Thực hành chặng: Testing",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Testing."
   },
   {
    "title": "Kiểm tra chặng: Testing",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Testing, phần nào cần học lại."
   }
  ],
  "Gọi API": [
   {
    "title": "Thực hành chặng: Gọi API",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Gọi API."
   },
   {
    "title": "Kiểm tra chặng: Gọi API",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Gọi API, phần nào cần học lại."
   }
  ],
  "Forms & Validation": [
   {
    "title": "Thực hành chặng: Forms & Validation",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Forms & Validation."
   },
   {
    "title": "Kiểm tra chặng: Forms & Validation",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Forms & Validation, phần nào cần học lại."
   }
  ],
  "Animation, Error Boundary & Suspense": [
   {
    "title": "Thực hành chặng: Animation, Error Boundary & Suspense",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Animation, Error Boundary & Suspense."
   },
   {
    "title": "Kiểm tra chặng: Animation, Error Boundary & Suspense",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Animation, Error Boundary & Suspense, phần nào cần học lại."
   }
  ],
  "Framework & Mobile": [
   {
    "title": "Thực hành chặng: Framework & Mobile",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Framework & Mobile."
   },
   {
    "title": "Kiểm tra chặng: Framework & Mobile",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Framework & Mobile, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: ứng dụng quản lý có dữ liệu máy chủ",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có ứng dụng React hoàn chỉnh với dữ liệu máy chủ."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "nodejs": {
  "Node.js Runtime": [
   {
    "title": "Thực hành chặng: Node.js Runtime",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Node.js Runtime."
   },
   {
    "title": "Kiểm tra chặng: Node.js Runtime",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Node.js Runtime, phần nào cần học lại."
   }
  ],
  "npm & Packages": [
   {
    "title": "Thực hành chặng: npm & Packages",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng npm & Packages."
   },
   {
    "title": "Kiểm tra chặng: npm & Packages",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng npm & Packages, phần nào cần học lại."
   }
  ],
  "Error Handling": [
   {
    "title": "Thực hành chặng: Error Handling",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Error Handling."
   },
   {
    "title": "Kiểm tra chặng: Error Handling",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Error Handling, phần nào cần học lại."
   }
  ],
  "Async Programming": [
   {
    "title": "Thực hành chặng: Async Programming",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Async Programming."
   },
   {
    "title": "Kiểm tra chặng: Async Programming",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Async Programming, phần nào cần học lại."
   }
  ],
  "Working with Files & CLI Apps": [
   {
    "title": "Thực hành chặng: Working with Files & CLI Apps",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Working with Files & CLI Apps."
   },
   {
    "title": "Kiểm tra chặng: Working with Files & CLI Apps",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Working with Files & CLI Apps, phần nào cần học lại."
   }
  ],
  "Xây & Gọi API": [
   {
    "title": "Thực hành chặng: Xây & Gọi API",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Xây & Gọi API."
   },
   {
    "title": "Kiểm tra chặng: Xây & Gọi API",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Xây & Gọi API, phần nào cần học lại."
   }
  ],
  "Xác thực & Realtime": [
   {
    "title": "Thực hành chặng: Xác thực & Realtime",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Xác thực & Realtime."
   },
   {
    "title": "Kiểm tra chặng: Xác thực & Realtime",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Xác thực & Realtime, phần nào cần học lại."
   }
  ],
  "Template Engines": [
   {
    "title": "Thực hành chặng: Template Engines",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Template Engines."
   },
   {
    "title": "Kiểm tra chặng: Template Engines",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Template Engines, phần nào cần học lại."
   }
  ],
  "Working with Databases": [
   {
    "title": "Thực hành chặng: Working with Databases",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Working with Databases."
   },
   {
    "title": "Kiểm tra chặng: Working with Databases",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Working with Databases, phần nào cần học lại."
   }
  ],
  "Testing": [
   {
    "title": "Thực hành chặng: Testing",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Testing."
   },
   {
    "title": "Kiểm tra chặng: Testing",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Testing, phần nào cần học lại."
   }
  ],
  "Logging, Debugging & Keep App Running": [
   {
    "title": "Thực hành chặng: Logging, Debugging & Keep App Running",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Logging, Debugging & Keep App Running."
   },
   {
    "title": "Kiểm tra chặng: Logging, Debugging & Keep App Running",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Logging, Debugging & Keep App Running, phần nào cần học lại."
   }
  ],
  "Threads & Streams": [
   {
    "title": "Thực hành chặng: Threads & Streams",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Threads & Streams."
   },
   {
    "title": "Kiểm tra chặng: Threads & Streams",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Threads & Streams, phần nào cần học lại."
   }
  ],
  "Production": [
   {
    "title": "Thực hành chặng: Production",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Production."
   },
   {
    "title": "Kiểm tra chặng: Production",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Production, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: dịch vụ Node.js sẵn sàng chạy thật",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có dịch vụ Node.js đủ chuẩn chạy thật."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "sql": {
  "Nền tảng": [
   {
    "title": "Thực hành chặng: Nền tảng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Nền tảng."
   },
   {
    "title": "Kiểm tra chặng: Nền tảng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Nền tảng, phần nào cần học lại."
   }
  ],
  "DDL — Định nghĩa dữ liệu": [
   {
    "title": "Thực hành chặng: DDL — Định nghĩa dữ liệu",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng DDL — Định nghĩa dữ liệu."
   },
   {
    "title": "Kiểm tra chặng: DDL — Định nghĩa dữ liệu",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng DDL — Định nghĩa dữ liệu, phần nào cần học lại."
   }
  ],
  "DML — Thao tác dữ liệu": [
   {
    "title": "Thực hành chặng: DML — Thao tác dữ liệu",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng DML — Thao tác dữ liệu."
   },
   {
    "title": "Kiểm tra chặng: DML — Thao tác dữ liệu",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng DML — Thao tác dữ liệu, phần nào cần học lại."
   }
  ],
  "Truy vấn tổng hợp": [
   {
    "title": "Thực hành chặng: Truy vấn tổng hợp",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Truy vấn tổng hợp."
   },
   {
    "title": "Kiểm tra chặng: Truy vấn tổng hợp",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Truy vấn tổng hợp, phần nào cần học lại."
   }
  ],
  "JOIN & Subquery": [
   {
    "title": "Thực hành chặng: JOIN & Subquery",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng JOIN & Subquery."
   },
   {
    "title": "Kiểm tra chặng: JOIN & Subquery",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng JOIN & Subquery, phần nào cần học lại."
   }
  ],
  "View & Index": [
   {
    "title": "Thực hành chặng: View & Index",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng View & Index."
   },
   {
    "title": "Kiểm tra chặng: View & Index",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng View & Index, phần nào cần học lại."
   }
  ],
  "Transactions & Bảo mật": [
   {
    "title": "Thực hành chặng: Transactions & Bảo mật",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Transactions & Bảo mật."
   },
   {
    "title": "Kiểm tra chặng: Transactions & Bảo mật",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Transactions & Bảo mật, phần nào cần học lại."
   }
  ],
  "Tối ưu hiệu năng": [
   {
    "title": "Thực hành chặng: Tối ưu hiệu năng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Tối ưu hiệu năng."
   },
   {
    "title": "Kiểm tra chặng: Tối ưu hiệu năng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Tối ưu hiệu năng, phần nào cần học lại."
   }
  ],
  "SQL nâng cao": [
   {
    "title": "Thực hành chặng: SQL nâng cao",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng SQL nâng cao."
   },
   {
    "title": "Kiểm tra chặng: SQL nâng cao",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng SQL nâng cao, phần nào cần học lại."
   }
  ],
  "Tiếp tục học": [
   {
    "title": "Thực hành chặng: Tiếp tục học",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Tiếp tục học."
   },
   {
    "title": "Kiểm tra chặng: Tiếp tục học",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Tiếp tục học, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: kho dữ liệu cửa hàng một triệu đơn",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Thiết kế, truy vấn và tối ưu được một cơ sở dữ liệu lớn."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "dsa": {
  "Nền tảng lập trình": [
   {
    "title": "Thực hành chặng: Nền tảng lập trình",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Nền tảng lập trình."
   },
   {
    "title": "Kiểm tra chặng: Nền tảng lập trình",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Nền tảng lập trình, phần nào cần học lại."
   }
  ],
  "Độ phức tạp thuật toán": [
   {
    "title": "Thực hành chặng: Độ phức tạp thuật toán",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Độ phức tạp thuật toán."
   },
   {
    "title": "Kiểm tra chặng: Độ phức tạp thuật toán",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Độ phức tạp thuật toán, phần nào cần học lại."
   }
  ],
  "Cấu trúc dữ liệu cơ bản": [
   {
    "title": "Thực hành chặng: Cấu trúc dữ liệu cơ bản",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Cấu trúc dữ liệu cơ bản."
   },
   {
    "title": "Kiểm tra chặng: Cấu trúc dữ liệu cơ bản",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Cấu trúc dữ liệu cơ bản, phần nào cần học lại."
   }
  ],
  "Sắp xếp & Tìm kiếm": [
   {
    "title": "Thực hành chặng: Sắp xếp & Tìm kiếm",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Sắp xếp & Tìm kiếm."
   },
   {
    "title": "Kiểm tra chặng: Sắp xếp & Tìm kiếm",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Sắp xếp & Tìm kiếm, phần nào cần học lại."
   }
  ],
  "Cây (Tree)": [
   {
    "title": "Thực hành chặng: Cây",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Cây."
   },
   {
    "title": "Kiểm tra chặng: Cây",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Cây, phần nào cần học lại."
   }
  ],
  "Đồ thị (Graph)": [
   {
    "title": "Thực hành chặng: Đồ thị",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Đồ thị."
   },
   {
    "title": "Kiểm tra chặng: Đồ thị",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Đồ thị, phần nào cần học lại."
   }
  ],
  "Kỹ thuật giải bài": [
   {
    "title": "Thực hành chặng: Kỹ thuật giải bài",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kỹ thuật giải bài."
   },
   {
    "title": "Kiểm tra chặng: Kỹ thuật giải bài",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kỹ thuật giải bài, phần nào cần học lại."
   }
  ],
  "Luyện tập": [
   {
    "title": "Thực hành chặng: Luyện tập",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Luyện tập."
   },
   {
    "title": "Kiểm tra chặng: Luyện tập",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Luyện tập, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: thư viện cấu trúc dữ liệu có đo đạc",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có thư viện cấu trúc dữ liệu tự viết kèm số đo."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "typescript": {
  "Giới thiệu": [
   {
    "title": "Thực hành chặng: Giới thiệu",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Giới thiệu."
   },
   {
    "title": "Kiểm tra chặng: Giới thiệu",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Giới thiệu, phần nào cần học lại."
   }
  ],
  "Kiểu cơ bản": [
   {
    "title": "Thực hành chặng: Kiểu cơ bản",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kiểu cơ bản."
   },
   {
    "title": "Kiểm tra chặng: Kiểu cơ bản",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kiểu cơ bản, phần nào cần học lại."
   }
  ],
  "Type Inference & Compatibility": [
   {
    "title": "Thực hành chặng: Type Inference & Compatibility",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Type Inference & Compatibility."
   },
   {
    "title": "Kiểm tra chặng: Type Inference & Compatibility",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Type Inference & Compatibility, phần nào cần học lại."
   }
  ],
  "Kết hợp kiểu": [
   {
    "title": "Thực hành chặng: Kết hợp kiểu",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kết hợp kiểu."
   },
   {
    "title": "Kiểm tra chặng: Kết hợp kiểu",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kết hợp kiểu, phần nào cần học lại."
   }
  ],
  "Interface": [
   {
    "title": "Thực hành chặng: Interface",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Interface."
   },
   {
    "title": "Kiểm tra chặng: Interface",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Interface, phần nào cần học lại."
   }
  ],
  "Type Guards & Narrowing": [
   {
    "title": "Thực hành chặng: Type Guards & Narrowing",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Type Guards & Narrowing."
   },
   {
    "title": "Kiểm tra chặng: Type Guards & Narrowing",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Type Guards & Narrowing, phần nào cần học lại."
   }
  ],
  "Function & Class": [
   {
    "title": "Thực hành chặng: Function & Class",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Function & Class."
   },
   {
    "title": "Kiểm tra chặng: Function & Class",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Function & Class, phần nào cần học lại."
   }
  ],
  "Generics": [
   {
    "title": "Thực hành chặng: Generics",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Generics."
   },
   {
    "title": "Kiểm tra chặng: Generics",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Generics, phần nào cần học lại."
   }
  ],
  "Utility Types": [
   {
    "title": "Thực hành chặng: Utility Types",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Utility Types."
   },
   {
    "title": "Kiểm tra chặng: Utility Types",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Utility Types, phần nào cần học lại."
   }
  ],
  "Kiểu nâng cao": [
   {
    "title": "Thực hành chặng: Kiểu nâng cao",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kiểu nâng cao."
   },
   {
    "title": "Kiểm tra chặng: Kiểu nâng cao",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kiểu nâng cao, phần nào cần học lại."
   }
  ],
  "Modules & Namespaces": [
   {
    "title": "Thực hành chặng: Modules & Namespaces",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Modules & Namespaces."
   },
   {
    "title": "Kiểm tra chặng: Modules & Namespaces",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Modules & Namespaces, phần nào cần học lại."
   }
  ],
  "Hệ sinh thái & Thực chiến": [
   {
    "title": "Thực hành chặng: Hệ sinh thái & Thực chiến",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Hệ sinh thái & Thực chiến."
   },
   {
    "title": "Kiểm tra chặng: Hệ sinh thái & Thực chiến",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Hệ sinh thái & Thực chiến, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: chuyển một dự án JavaScript sang TypeScript nghiêm ngặt",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Chuyển được dự án sang TypeScript nghiêm ngặt."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "go": {
  "Giới thiệu": [
   {
    "title": "Thực hành chặng: Giới thiệu",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Giới thiệu."
   },
   {
    "title": "Kiểm tra chặng: Giới thiệu",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Giới thiệu, phần nào cần học lại."
   }
  ],
  "Cú pháp cơ bản": [
   {
    "title": "Thực hành chặng: Cú pháp cơ bản",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Cú pháp cơ bản."
   },
   {
    "title": "Kiểm tra chặng: Cú pháp cơ bản",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Cú pháp cơ bản, phần nào cần học lại."
   }
  ],
  "Hàm & Cấu trúc dữ liệu": [
   {
    "title": "Thực hành chặng: Hàm & Cấu trúc dữ liệu",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Hàm & Cấu trúc dữ liệu."
   },
   {
    "title": "Kiểm tra chặng: Hàm & Cấu trúc dữ liệu",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Hàm & Cấu trúc dữ liệu, phần nào cần học lại."
   }
  ],
  "Error Handling": [
   {
    "title": "Thực hành chặng: Error Handling",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Error Handling."
   },
   {
    "title": "Kiểm tra chặng: Error Handling",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Error Handling, phần nào cần học lại."
   }
  ],
  "Concurrency": [
   {
    "title": "Thực hành chặng: Concurrency",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Concurrency."
   },
   {
    "title": "Kiểm tra chặng: Concurrency",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Concurrency, phần nào cần học lại."
   }
  ],
  "Modules & Tooling": [
   {
    "title": "Thực hành chặng: Modules & Tooling",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Modules & Tooling."
   },
   {
    "title": "Kiểm tra chặng: Modules & Tooling",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Modules & Tooling, phần nào cần học lại."
   }
  ],
  "Web & Database": [
   {
    "title": "Thực hành chặng: Web & Database",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Web & Database."
   },
   {
    "title": "Kiểm tra chặng: Web & Database",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Web & Database, phần nào cần học lại."
   }
  ],
  "CLI & Nâng cao": [
   {
    "title": "Thực hành chặng: CLI & Nâng cao",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng CLI & Nâng cao."
   },
   {
    "title": "Kiểm tra chặng: CLI & Nâng cao",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng CLI & Nâng cao, phần nào cần học lại."
   }
  ],
  "Triển khai": [
   {
    "title": "Thực hành chặng: Triển khai",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Triển khai."
   },
   {
    "title": "Kiểm tra chặng: Triển khai",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Triển khai, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: dịch vụ rút gọn liên kết bằng Go",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có một dịch vụ Go chạy thật."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "rust": {
  "Giới thiệu": [
   {
    "title": "Thực hành chặng: Giới thiệu",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Giới thiệu."
   },
   {
    "title": "Kiểm tra chặng: Giới thiệu",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Giới thiệu, phần nào cần học lại."
   }
  ],
  "Cú pháp cơ bản": [
   {
    "title": "Thực hành chặng: Cú pháp cơ bản",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Cú pháp cơ bản."
   },
   {
    "title": "Kiểm tra chặng: Cú pháp cơ bản",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Cú pháp cơ bản, phần nào cần học lại."
   }
  ],
  "Ownership — Trái tim của Rust": [
   {
    "title": "Thực hành chặng: Ownership — Trái tim của Rust",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Ownership — Trái tim của Rust."
   },
   {
    "title": "Kiểm tra chặng: Ownership — Trái tim của Rust",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Ownership — Trái tim của Rust, phần nào cần học lại."
   }
  ],
  "Struct, Enum & Traits": [
   {
    "title": "Thực hành chặng: Struct, Enum & Traits",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Struct, Enum & Traits."
   },
   {
    "title": "Kiểm tra chặng: Struct, Enum & Traits",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Struct, Enum & Traits, phần nào cần học lại."
   }
  ],
  "Error Handling": [
   {
    "title": "Thực hành chặng: Error Handling",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Error Handling."
   },
   {
    "title": "Kiểm tra chặng: Error Handling",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Error Handling, phần nào cần học lại."
   }
  ],
  "Collections & Modules": [
   {
    "title": "Thực hành chặng: Collections & Modules",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Collections & Modules."
   },
   {
    "title": "Kiểm tra chặng: Collections & Modules",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Collections & Modules, phần nào cần học lại."
   }
  ],
  "Testing": [
   {
    "title": "Thực hành chặng: Testing",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Testing."
   },
   {
    "title": "Kiểm tra chặng: Testing",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Testing, phần nào cần học lại."
   }
  ],
  "Concurrency & Async": [
   {
    "title": "Thực hành chặng: Concurrency & Async",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Concurrency & Async."
   },
   {
    "title": "Kiểm tra chặng: Concurrency & Async",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Concurrency & Async, phần nào cần học lại."
   }
  ],
  "Generics, Lifetimes & Macros": [
   {
    "title": "Thực hành chặng: Generics, Lifetimes & Macros",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Generics, Lifetimes & Macros."
   },
   {
    "title": "Kiểm tra chặng: Generics, Lifetimes & Macros",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Generics, Lifetimes & Macros, phần nào cần học lại."
   }
  ],
  "Web, Database & CLI": [
   {
    "title": "Thực hành chặng: Web, Database & CLI",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Web, Database & CLI."
   },
   {
    "title": "Kiểm tra chặng: Web, Database & CLI",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Web, Database & CLI, phần nào cần học lại."
   }
  ],
  "Nâng cao & Triển khai": [
   {
    "title": "Thực hành chặng: Nâng cao & Triển khai",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Nâng cao & Triển khai."
   },
   {
    "title": "Kiểm tra chặng: Nâng cao & Triển khai",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Nâng cao & Triển khai, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: công cụ dòng lệnh xử lý tệp lớn bằng Rust",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có một công cụ Rust nhanh và an toàn bộ nhớ."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "java": {
  "Nền tảng": [
   {
    "title": "Thực hành chặng: Nền tảng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Nền tảng."
   },
   {
    "title": "Kiểm tra chặng: Nền tảng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Nền tảng, phần nào cần học lại."
   }
  ],
  "OOP toàn diện": [
   {
    "title": "Thực hành chặng: OOP toàn diện",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng OOP toàn diện."
   },
   {
    "title": "Kiểm tra chặng: OOP toàn diện",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng OOP toàn diện, phần nào cần học lại."
   }
  ],
  "Exception Handling": [
   {
    "title": "Thực hành chặng: Exception Handling",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Exception Handling."
   },
   {
    "title": "Kiểm tra chặng: Exception Handling",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Exception Handling, phần nào cần học lại."
   }
  ],
  "Functional Programming": [
   {
    "title": "Thực hành chặng: Functional Programming",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Functional Programming."
   },
   {
    "title": "Kiểm tra chặng: Functional Programming",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Functional Programming, phần nào cần học lại."
   }
  ],
  "Collections & Generics": [
   {
    "title": "Thực hành chặng: Collections & Generics",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Collections & Generics."
   },
   {
    "title": "Kiểm tra chặng: Collections & Generics",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Collections & Generics, phần nào cần học lại."
   }
  ],
  "Concurrency & I/O": [
   {
    "title": "Thực hành chặng: Concurrency & I/O",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Concurrency & I/O."
   },
   {
    "title": "Kiểm tra chặng: Concurrency & I/O",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Concurrency & I/O, phần nào cần học lại."
   }
  ],
  "Database & Web Framework": [
   {
    "title": "Thực hành chặng: Database & Web Framework",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Database & Web Framework."
   },
   {
    "title": "Kiểm tra chặng: Database & Web Framework",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Database & Web Framework, phần nào cần học lại."
   }
  ],
  "Build Tools & Testing": [
   {
    "title": "Thực hành chặng: Build Tools & Testing",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Build Tools & Testing."
   },
   {
    "title": "Kiểm tra chặng: Build Tools & Testing",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Build Tools & Testing, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: hệ thống quản lý mượn thiết bị bằng Java",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có ứng dụng Java hoàn chỉnh có test."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "cpp": {
  "Nền tảng": [
   {
    "title": "Thực hành chặng: Nền tảng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Nền tảng."
   },
   {
    "title": "Kiểm tra chặng: Nền tảng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Nền tảng, phần nào cần học lại."
   }
  ],
  "Con trỏ & Bộ nhớ": [
   {
    "title": "Thực hành chặng: Con trỏ & Bộ nhớ",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Con trỏ & Bộ nhớ."
   },
   {
    "title": "Kiểm tra chặng: Con trỏ & Bộ nhớ",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Con trỏ & Bộ nhớ, phần nào cần học lại."
   }
  ],
  "OOP & Structuring Codebase": [
   {
    "title": "Thực hành chặng: OOP & Structuring Codebase",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng OOP & Structuring Codebase."
   },
   {
    "title": "Kiểm tra chặng: OOP & Structuring Codebase",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng OOP & Structuring Codebase, phần nào cần học lại."
   }
  ],
  "Templates & Generic Programming": [
   {
    "title": "Thực hành chặng: Templates & Generic Programming",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Templates & Generic Programming."
   },
   {
    "title": "Kiểm tra chặng: Templates & Generic Programming",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Templates & Generic Programming, phần nào cần học lại."
   }
  ],
  "Exception & Ngôn ngữ nâng cao": [
   {
    "title": "Thực hành chặng: Exception & Ngôn ngữ nâng cao",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Exception & Ngôn ngữ nâng cao."
   },
   {
    "title": "Kiểm tra chặng: Exception & Ngôn ngữ nâng cao",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Exception & Ngôn ngữ nâng cao, phần nào cần học lại."
   }
  ],
  "Standard Library + STL": [
   {
    "title": "Thực hành chặng: Standard Library + STL",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Standard Library + STL."
   },
   {
    "title": "Kiểm tra chặng: Standard Library + STL",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Standard Library + STL, phần nào cần học lại."
   }
  ],
  "Đa luồng": [
   {
    "title": "Thực hành chặng: Đa luồng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Đa luồng."
   },
   {
    "title": "Kiểm tra chặng: Đa luồng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Đa luồng, phần nào cần học lại."
   }
  ],
  "Build System & Package Manager": [
   {
    "title": "Thực hành chặng: Build System & Package Manager",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Build System & Package Manager."
   },
   {
    "title": "Kiểm tra chặng: Build System & Package Manager",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Build System & Package Manager, phần nào cần học lại."
   }
  ],
  "Chuẩn C++ hiện đại": [
   {
    "title": "Thực hành chặng: Chuẩn C++ hiện đại",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Chuẩn C++ hiện đại."
   },
   {
    "title": "Kiểm tra chặng: Chuẩn C++ hiện đại",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Chuẩn C++ hiện đại, phần nào cần học lại."
   }
  ],
  "Debug & Thực chiến": [
   {
    "title": "Thực hành chặng: Debug & Thực chiến",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Debug & Thực chiến."
   },
   {
    "title": "Kiểm tra chặng: Debug & Thực chiến",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Debug & Thực chiến, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: bộ cấp phát hoặc trình đọc tệp nhị phân bằng C++",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có một chương trình C++ hiện đại an toàn bộ nhớ."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "docker": {
  "Kiến trúc Container": [
   {
    "title": "Thực hành chặng: Kiến trúc Container",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kiến trúc Container."
   },
   {
    "title": "Kiểm tra chặng: Kiến trúc Container",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kiến trúc Container, phần nào cần học lại."
   }
  ],
  "Cài đặt & CLI": [
   {
    "title": "Thực hành chặng: Cài đặt & CLI",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Cài đặt & CLI."
   },
   {
    "title": "Kiểm tra chặng: Cài đặt & CLI",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Cài đặt & CLI, phần nào cần học lại."
   }
  ],
  "Image & Dockerfile": [
   {
    "title": "Thực hành chặng: Image & Dockerfile",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Image & Dockerfile."
   },
   {
    "title": "Kiểm tra chặng: Image & Dockerfile",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Image & Dockerfile, phần nào cần học lại."
   }
  ],
  "Mạng & Lưu trữ": [
   {
    "title": "Thực hành chặng: Mạng & Lưu trữ",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Mạng & Lưu trữ."
   },
   {
    "title": "Kiểm tra chặng: Mạng & Lưu trữ",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Mạng & Lưu trữ, phần nào cần học lại."
   }
  ],
  "Docker Compose & Swarm": [
   {
    "title": "Thực hành chặng: Docker Compose & Swarm",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Docker Compose & Swarm."
   },
   {
    "title": "Kiểm tra chặng: Docker Compose & Swarm",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Docker Compose & Swarm, phần nào cần học lại."
   }
  ],
  "Container Registry": [
   {
    "title": "Thực hành chặng: Container Registry",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Container Registry."
   },
   {
    "title": "Kiểm tra chặng: Container Registry",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Container Registry, phần nào cần học lại."
   }
  ],
  "Bảo mật & Tối ưu": [
   {
    "title": "Thực hành chặng: Bảo mật & Tối ưu",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Bảo mật & Tối ưu."
   },
   {
    "title": "Kiểm tra chặng: Bảo mật & Tối ưu",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Bảo mật & Tối ưu, phần nào cần học lại."
   }
  ],
  "Debug & CI": [
   {
    "title": "Thực hành chặng: Debug & CI",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Debug & CI."
   },
   {
    "title": "Kiểm tra chặng: Debug & CI",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Debug & CI, phần nào cần học lại."
   }
  ],
  "Tiếp tục học": [
   {
    "title": "Thực hành chặng: Tiếp tục học",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Tiếp tục học."
   },
   {
    "title": "Kiểm tra chặng: Tiếp tục học",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Tiếp tục học, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: đóng gói một hệ thống nhiều dịch vụ",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Đóng gói được hệ thống nhiều dịch vụ, an toàn và dựng lại được."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "kubernetes": {
  "Giới thiệu & Kiến trúc": [
   {
    "title": "Thực hành chặng: Giới thiệu & Kiến trúc",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Giới thiệu & Kiến trúc."
   },
   {
    "title": "Kiểm tra chặng: Giới thiệu & Kiến trúc",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Giới thiệu & Kiến trúc, phần nào cần học lại."
   }
  ],
  "Cài đặt Cluster": [
   {
    "title": "Thực hành chặng: Cài đặt Cluster",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Cài đặt Cluster."
   },
   {
    "title": "Kiểm tra chặng: Cài đặt Cluster",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Cài đặt Cluster, phần nào cần học lại."
   }
  ],
  "Workload": [
   {
    "title": "Thực hành chặng: Workload",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Workload."
   },
   {
    "title": "Kiểm tra chặng: Workload",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Workload, phần nào cần học lại."
   }
  ],
  "Configuration Management": [
   {
    "title": "Thực hành chặng: Configuration Management",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Configuration Management."
   },
   {
    "title": "Kiểm tra chặng: Configuration Management",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Configuration Management, phần nào cần học lại."
   }
  ],
  "Service & Networking": [
   {
    "title": "Thực hành chặng: Service & Networking",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Service & Networking."
   },
   {
    "title": "Kiểm tra chặng: Service & Networking",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Service & Networking, phần nào cần học lại."
   }
  ],
  "Bảo mật": [
   {
    "title": "Thực hành chặng: Bảo mật",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Bảo mật."
   },
   {
    "title": "Kiểm tra chặng: Bảo mật",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Bảo mật, phần nào cần học lại."
   }
  ],
  "Resource Management & Scheduling": [
   {
    "title": "Thực hành chặng: Resource Management & Scheduling",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Resource Management & Scheduling."
   },
   {
    "title": "Kiểm tra chặng: Resource Management & Scheduling",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Resource Management & Scheduling, phần nào cần học lại."
   }
  ],
  "Autoscaling & Storage": [
   {
    "title": "Thực hành chặng: Autoscaling & Storage",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Autoscaling & Storage."
   },
   {
    "title": "Kiểm tra chặng: Autoscaling & Storage",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Autoscaling & Storage, phần nào cần học lại."
   }
  ],
  "Monitoring & Observability": [
   {
    "title": "Thực hành chặng: Monitoring & Observability",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Monitoring & Observability."
   },
   {
    "title": "Kiểm tra chặng: Monitoring & Observability",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Monitoring & Observability, phần nào cần học lại."
   }
  ],
  "Deployment Pattern & Ecosystem": [
   {
    "title": "Thực hành chặng: Deployment Pattern & Ecosystem",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Deployment Pattern & Ecosystem."
   },
   {
    "title": "Kiểm tra chặng: Deployment Pattern & Ecosystem",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Deployment Pattern & Ecosystem, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: đưa ứng dụng lên cụm và giữ nó sống",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Vận hành được ứng dụng trên Kubernetes và xử lý sự cố."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "git": {
  "Khái niệm & Cài đặt": [
   {
    "title": "Thực hành chặng: Khái niệm & Cài đặt",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Khái niệm & Cài đặt."
   },
   {
    "title": "Kiểm tra chặng: Khái niệm & Cài đặt",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Khái niệm & Cài đặt, phần nào cần học lại."
   }
  ],
  "Repository & Staging": [
   {
    "title": "Thực hành chặng: Repository & Staging",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Repository & Staging."
   },
   {
    "title": "Kiểm tra chặng: Repository & Staging",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Repository & Staging, phần nào cần học lại."
   }
  ],
  "Branching": [
   {
    "title": "Thực hành chặng: Branching",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Branching."
   },
   {
    "title": "Kiểm tra chặng: Branching",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Branching, phần nào cần học lại."
   }
  ],
  "Remote & Merge Strategies": [
   {
    "title": "Thực hành chặng: Remote & Merge Strategies",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Remote & Merge Strategies."
   },
   {
    "title": "Kiểm tra chặng: Remote & Merge Strategies",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Remote & Merge Strategies, phần nào cần học lại."
   }
  ],
  "Undoing Changes": [
   {
    "title": "Thực hành chặng: Undoing Changes",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Undoing Changes."
   },
   {
    "title": "Kiểm tra chặng: Undoing Changes",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Undoing Changes, phần nào cần học lại."
   }
  ],
  "Nâng cao": [
   {
    "title": "Thực hành chặng: Nâng cao",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Nâng cao."
   },
   {
    "title": "Kiểm tra chặng: Nâng cao",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Nâng cao, phần nào cần học lại."
   }
  ],
  "Git Hooks & Tagging": [
   {
    "title": "Thực hành chặng: Git Hooks & Tagging",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Git Hooks & Tagging."
   },
   {
    "title": "Kiểm tra chặng: Git Hooks & Tagging",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Git Hooks & Tagging, phần nào cần học lại."
   }
  ],
  "GitHub Essentials": [
   {
    "title": "Thực hành chặng: GitHub Essentials",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng GitHub Essentials."
   },
   {
    "title": "Kiểm tra chặng: GitHub Essentials",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng GitHub Essentials, phần nào cần học lại."
   }
  ],
  "Cộng tác trên GitHub": [
   {
    "title": "Thực hành chặng: Cộng tác trên GitHub",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Cộng tác trên GitHub."
   },
   {
    "title": "Kiểm tra chặng: Cộng tác trên GitHub",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Cộng tác trên GitHub, phần nào cần học lại."
   }
  ],
  "Git Workflow": [
   {
    "title": "Thực hành chặng: Git Workflow",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Git Workflow."
   },
   {
    "title": "Kiểm tra chặng: Git Workflow",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Git Workflow, phần nào cần học lại."
   }
  ],
  "GitHub Actions": [
   {
    "title": "Thực hành chặng: GitHub Actions",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng GitHub Actions."
   },
   {
    "title": "Kiểm tra chặng: GitHub Actions",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng GitHub Actions, phần nào cần học lại."
   }
  ],
  "GitHub API & Nền tảng mở rộng": [
   {
    "title": "Thực hành chặng: GitHub API & Nền tảng mở rộng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng GitHub API & Nền tảng mở rộng."
   },
   {
    "title": "Kiểm tra chặng: GitHub API & Nền tảng mở rộng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng GitHub API & Nền tảng mở rộng, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: dẫn một repo nhóm qua một lần phát hành",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Dẫn được quy trình Git của một nhóm."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "mongodb": {
  "Nền tảng": [
   {
    "title": "Thực hành chặng: Nền tảng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Nền tảng."
   },
   {
    "title": "Kiểm tra chặng: Nền tảng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Nền tảng, phần nào cần học lại."
   }
  ],
  "Data Model & Data Types": [
   {
    "title": "Thực hành chặng: Data Model & Data Types",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Data Model & Data Types."
   },
   {
    "title": "Kiểm tra chặng: Data Model & Data Types",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Data Model & Data Types, phần nào cần học lại."
   }
  ],
  "CRUD": [
   {
    "title": "Thực hành chặng: CRUD",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng CRUD."
   },
   {
    "title": "Kiểm tra chặng: CRUD",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng CRUD, phần nào cần học lại."
   }
  ],
  "Query Operators": [
   {
    "title": "Thực hành chặng: Query Operators",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Query Operators."
   },
   {
    "title": "Kiểm tra chặng: Query Operators",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Query Operators, phần nào cần học lại."
   }
  ],
  "Indexes": [
   {
    "title": "Thực hành chặng: Indexes",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Indexes."
   },
   {
    "title": "Kiểm tra chặng: Indexes",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Indexes, phần nào cần học lại."
   }
  ],
  "Aggregation Pipeline": [
   {
    "title": "Thực hành chặng: Aggregation Pipeline",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Aggregation Pipeline."
   },
   {
    "title": "Kiểm tra chặng: Aggregation Pipeline",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Aggregation Pipeline, phần nào cần học lại."
   }
  ],
  "Performance & Transactions": [
   {
    "title": "Thực hành chặng: Performance & Transactions",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Performance & Transactions."
   },
   {
    "title": "Kiểm tra chặng: Performance & Transactions",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Performance & Transactions, phần nào cần học lại."
   }
  ],
  "Scaling MongoDB": [
   {
    "title": "Thực hành chặng: Scaling MongoDB",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Scaling MongoDB."
   },
   {
    "title": "Kiểm tra chặng: Scaling MongoDB",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Scaling MongoDB, phần nào cần học lại."
   }
  ],
  "Bảo mật": [
   {
    "title": "Thực hành chặng: Bảo mật",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Bảo mật."
   },
   {
    "title": "Kiểm tra chặng: Bảo mật",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Bảo mật, phần nào cần học lại."
   }
  ],
  "Ecosystem": [
   {
    "title": "Thực hành chặng: Ecosystem",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Ecosystem."
   },
   {
    "title": "Kiểm tra chặng: Ecosystem",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Ecosystem, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: dữ liệu cho cửa hàng trên MongoDB",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Thiết kế và vận hành được cơ sở dữ liệu MongoDB nhỏ."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "android": {
  "Chọn ngôn ngữ": [
   {
    "title": "Thực hành chặng: Chọn ngôn ngữ",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Chọn ngôn ngữ."
   },
   {
    "title": "Kiểm tra chặng: Chọn ngôn ngữ",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Chọn ngôn ngữ, phần nào cần học lại."
   }
  ],
  "Nền tảng": [
   {
    "title": "Thực hành chặng: Nền tảng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Nền tảng."
   },
   {
    "title": "Kiểm tra chặng: Nền tảng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Nền tảng, phần nào cần học lại."
   }
  ],
  "App Components": [
   {
    "title": "Thực hành chặng: App Components",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng App Components."
   },
   {
    "title": "Kiểm tra chặng: App Components",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng App Components, phần nào cần học lại."
   }
  ],
  "Giao diện & Điều hướng": [
   {
    "title": "Thực hành chặng: Giao diện & Điều hướng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Giao diện & Điều hướng."
   },
   {
    "title": "Kiểm tra chặng: Giao diện & Điều hướng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Giao diện & Điều hướng, phần nào cần học lại."
   }
  ],
  "Kiến trúc & Design Pattern": [
   {
    "title": "Thực hành chặng: Kiến trúc & Design Pattern",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kiến trúc & Design Pattern."
   },
   {
    "title": "Kiểm tra chặng: Kiến trúc & Design Pattern",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kiến trúc & Design Pattern, phần nào cần học lại."
   }
  ],
  "Lưu trữ": [
   {
    "title": "Thực hành chặng: Lưu trữ",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Lưu trữ."
   },
   {
    "title": "Kiểm tra chặng: Lưu trữ",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Lưu trữ, phần nào cần học lại."
   }
  ],
  "Mạng & Bất đồng bộ": [
   {
    "title": "Thực hành chặng: Mạng & Bất đồng bộ",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Mạng & Bất đồng bộ."
   },
   {
    "title": "Kiểm tra chặng: Mạng & Bất đồng bộ",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Mạng & Bất đồng bộ, phần nào cần học lại."
   }
  ],
  "Dịch vụ phổ biến": [
   {
    "title": "Thực hành chặng: Dịch vụ phổ biến",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Dịch vụ phổ biến."
   },
   {
    "title": "Kiểm tra chặng: Dịch vụ phổ biến",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Dịch vụ phổ biến, phần nào cần học lại."
   }
  ],
  "Dependency Injection": [
   {
    "title": "Thực hành chặng: Dependency Injection",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Dependency Injection."
   },
   {
    "title": "Kiểm tra chặng: Dependency Injection",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Dependency Injection, phần nào cần học lại."
   }
  ],
  "Testing & Debug": [
   {
    "title": "Thực hành chặng: Testing & Debug",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Testing & Debug."
   },
   {
    "title": "Kiểm tra chặng: Testing & Debug",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Testing & Debug, phần nào cần học lại."
   }
  ],
  "Phát hành": [
   {
    "title": "Thực hành chặng: Phát hành",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Phát hành."
   },
   {
    "title": "Kiểm tra chặng: Phát hành",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Phát hành, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: ứng dụng Android ngoại tuyến trước",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có ứng dụng Android chạy tốt cả khi mất mạng."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "ios": {
  "Chọn ngôn ngữ": [
   {
    "title": "Thực hành chặng: Chọn ngôn ngữ",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Chọn ngôn ngữ."
   },
   {
    "title": "Kiểm tra chặng: Chọn ngôn ngữ",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Chọn ngôn ngữ, phần nào cần học lại."
   }
  ],
  "Nền tảng lập trình": [
   {
    "title": "Thực hành chặng: Nền tảng lập trình",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Nền tảng lập trình."
   },
   {
    "title": "Kiểm tra chặng: Nền tảng lập trình",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Nền tảng lập trình, phần nào cần học lại."
   }
  ],
  "Version Control & Xcode": [
   {
    "title": "Thực hành chặng: Version Control & Xcode",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Version Control & Xcode."
   },
   {
    "title": "Kiểm tra chặng: Version Control & Xcode",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Version Control & Xcode, phần nào cần học lại."
   }
  ],
  "UIKit & SwiftUI": [
   {
    "title": "Thực hành chặng: UIKit & SwiftUI",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng UIKit & SwiftUI."
   },
   {
    "title": "Kiểm tra chặng: UIKit & SwiftUI",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng UIKit & SwiftUI, phần nào cần học lại."
   }
  ],
  "Kiến trúc": [
   {
    "title": "Thực hành chặng: Kiến trúc",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kiến trúc."
   },
   {
    "title": "Kiểm tra chặng: Kiến trúc",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kiến trúc, phần nào cần học lại."
   }
  ],
  "Reactive Programming": [
   {
    "title": "Thực hành chặng: Reactive Programming",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Reactive Programming."
   },
   {
    "title": "Kiểm tra chặng: Reactive Programming",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Reactive Programming, phần nào cần học lại."
   }
  ],
  "Data Persistence": [
   {
    "title": "Thực hành chặng: Data Persistence",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Data Persistence."
   },
   {
    "title": "Kiểm tra chặng: Data Persistence",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Data Persistence, phần nào cần học lại."
   }
  ],
  "Networking": [
   {
    "title": "Thực hành chặng: Networking",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Networking."
   },
   {
    "title": "Kiểm tra chặng: Networking",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Networking, phần nào cần học lại."
   }
  ],
  "Dependency Manager": [
   {
    "title": "Thực hành chặng: Dependency Manager",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Dependency Manager."
   },
   {
    "title": "Kiểm tra chặng: Dependency Manager",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Dependency Manager, phần nào cần học lại."
   }
  ],
  "Framework & Accessibility": [
   {
    "title": "Thực hành chặng: Framework & Accessibility",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Framework & Accessibility."
   },
   {
    "title": "Kiểm tra chặng: Framework & Accessibility",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Framework & Accessibility, phần nào cần học lại."
   }
  ],
  "Testing, Code Quality & Debug": [
   {
    "title": "Thực hành chặng: Testing, Code Quality & Debug",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Testing, Code Quality & Debug."
   },
   {
    "title": "Kiểm tra chặng: Testing, Code Quality & Debug",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Testing, Code Quality & Debug, phần nào cần học lại."
   }
  ],
  "CI/CD & Phát hành": [
   {
    "title": "Thực hành chặng: CI/CD & Phát hành",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng CI/CD & Phát hành."
   },
   {
    "title": "Kiểm tra chặng: CI/CD & Phát hành",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng CI/CD & Phát hành, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: ứng dụng iOS đưa lên TestFlight",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có ứng dụng iOS người khác cài được."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "game-dev": {
  "Toán học cho Game": [
   {
    "title": "Thực hành chặng: Toán học cho Game",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Toán học cho Game."
   },
   {
    "title": "Kiểm tra chặng: Toán học cho Game",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Toán học cho Game, phần nào cần học lại."
   }
  ],
  "Chọn ngôn ngữ & Game Loop": [
   {
    "title": "Thực hành chặng: Chọn ngôn ngữ & Game Loop",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Chọn ngôn ngữ & Game Loop."
   },
   {
    "title": "Kiểm tra chặng: Chọn ngôn ngữ & Game Loop",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Chọn ngôn ngữ & Game Loop, phần nào cần học lại."
   }
  ],
  "Game Engine": [
   {
    "title": "Thực hành chặng: Game Engine",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Game Engine."
   },
   {
    "title": "Kiểm tra chặng: Game Engine",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Game Engine, phần nào cần học lại."
   }
  ],
  "Vật lý & Va chạm (Game Physics)": [
   {
    "title": "Thực hành chặng: Vật lý & Va chạm",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Vật lý & Va chạm."
   },
   {
    "title": "Kiểm tra chặng: Vật lý & Va chạm",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Vật lý & Va chạm, phần nào cần học lại."
   }
  ],
  "Đồ hoạ máy tính": [
   {
    "title": "Thực hành chặng: Đồ hoạ máy tính",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Đồ hoạ máy tính."
   },
   {
    "title": "Kiểm tra chặng: Đồ hoạ máy tính",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Đồ hoạ máy tính, phần nào cần học lại."
   }
  ],
  "Graphics API": [
   {
    "title": "Thực hành chặng: Graphics API",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Graphics API."
   },
   {
    "title": "Kiểm tra chặng: Graphics API",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Graphics API, phần nào cần học lại."
   }
  ],
  "Game AI": [
   {
    "title": "Thực hành chặng: Game AI",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Game AI."
   },
   {
    "title": "Kiểm tra chặng: Game AI",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Game AI, phần nào cần học lại."
   }
  ],
  "Âm thanh, Animation & Tối ưu": [
   {
    "title": "Thực hành chặng: Âm thanh, Animation & Tối ưu",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Âm thanh, Animation & Tối ưu."
   },
   {
    "title": "Kiểm tra chặng: Âm thanh, Animation & Tối ưu",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Âm thanh, Animation & Tối ưu, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: một trò chơi nhỏ hoàn chỉnh",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có một trò chơi hoàn chỉnh người khác chơi được."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "cyber-security": {
  "Kỹ năng IT nền tảng": [
   {
    "title": "Thực hành chặng: Kỹ năng IT nền tảng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kỹ năng IT nền tảng."
   },
   {
    "title": "Kiểm tra chặng: Kỹ năng IT nền tảng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kỹ năng IT nền tảng, phần nào cần học lại."
   }
  ],
  "Mạng máy tính": [
   {
    "title": "Thực hành chặng: Mạng máy tính",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Mạng máy tính."
   },
   {
    "title": "Kiểm tra chặng: Mạng máy tính",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Mạng máy tính, phần nào cần học lại."
   }
  ],
  "Nền tảng An ninh": [
   {
    "title": "Thực hành chặng: Nền tảng An ninh",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Nền tảng An ninh."
   },
   {
    "title": "Kiểm tra chặng: Nền tảng An ninh",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Nền tảng An ninh, phần nào cần học lại."
   }
  ],
  "Mối đe doạ & Tấn công": [
   {
    "title": "Thực hành chặng: Mối đe doạ & Tấn công",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Mối đe doạ & Tấn công."
   },
   {
    "title": "Kiểm tra chặng: Mối đe doạ & Tấn công",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Mối đe doạ & Tấn công, phần nào cần học lại."
   }
  ],
  "Kiểm thử xâm nhập (Pentest)": [
   {
    "title": "Thực hành chặng: Kiểm thử xâm nhập",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kiểm thử xâm nhập."
   },
   {
    "title": "Kiểm tra chặng: Kiểm thử xâm nhập",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kiểm thử xâm nhập, phần nào cần học lại."
   }
  ],
  "Vận hành An ninh (SecOps)": [
   {
    "title": "Thực hành chặng: Vận hành An ninh",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Vận hành An ninh."
   },
   {
    "title": "Kiểm tra chặng: Vận hành An ninh",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Vận hành An ninh, phần nào cần học lại."
   }
  ],
  "Thực hành có kiểm soát": [
   {
    "title": "Thực hành chặng: Thực hành có kiểm soát",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Thực hành có kiểm soát."
   },
   {
    "title": "Kiểm tra chặng: Thực hành có kiểm soát",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Thực hành có kiểm soát, phần nào cần học lại."
   }
  ],
  "Chứng chỉ": [
   {
    "title": "Thực hành chặng: Chứng chỉ",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Chứng chỉ."
   },
   {
    "title": "Kiểm tra chặng: Chứng chỉ",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Chứng chỉ, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: đánh giá an ninh một ứng dụng trong phòng lab",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có báo cáo đánh giá an ninh hoàn chỉnh từ phòng lab."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "data-scientist": {
  "📚 Học trên cuongthai.com (theo thứ tự)": [
   {
    "title": "Thực hành chặng: Học trên cuongthai.com",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Học trên cuongthai.com."
   },
   {
    "title": "Kiểm tra chặng: Học trên cuongthai.com",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Học trên cuongthai.com, phần nào cần học lại."
   }
  ],
  "Mathematics": [
   {
    "title": "Thực hành chặng: Mathematics",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Mathematics."
   },
   {
    "title": "Kiểm tra chặng: Mathematics",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Mathematics, phần nào cần học lại."
   }
  ],
  "Statistics": [
   {
    "title": "Thực hành chặng: Statistics",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Statistics."
   },
   {
    "title": "Kiểm tra chặng: Statistics",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Statistics, phần nào cần học lại."
   }
  ],
  "Econometrics": [
   {
    "title": "Thực hành chặng: Econometrics",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Econometrics."
   },
   {
    "title": "Kiểm tra chặng: Econometrics",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Econometrics, phần nào cần học lại."
   }
  ],
  "Coding": [
   {
    "title": "Thực hành chặng: Coding",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Coding."
   },
   {
    "title": "Kiểm tra chặng: Coding",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Coding, phần nào cần học lại."
   }
  ],
  "Exploratory Data Analysis": [
   {
    "title": "Thực hành chặng: Exploratory Data Analysis",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Exploratory Data Analysis."
   },
   {
    "title": "Kiểm tra chặng: Exploratory Data Analysis",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Exploratory Data Analysis, phần nào cần học lại."
   }
  ],
  "Machine Learning": [
   {
    "title": "Thực hành chặng: Machine Learning",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Machine Learning."
   },
   {
    "title": "Kiểm tra chặng: Machine Learning",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Machine Learning, phần nào cần học lại."
   }
  ],
  "Deep Learning": [
   {
    "title": "Thực hành chặng: Deep Learning",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Deep Learning."
   },
   {
    "title": "Kiểm tra chặng: Deep Learning",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Deep Learning, phần nào cần học lại."
   }
  ],
  "MLOps & Thực hành": [
   {
    "title": "Thực hành chặng: MLOps & Thực hành",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng MLOps & Thực hành."
   },
   {
    "title": "Kiểm tra chặng: MLOps & Thực hành",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng MLOps & Thực hành, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: mô hình dự báo có báo cáo trung thực",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có dự án khoa học dữ liệu trọn vẹn, tái lập được."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "blockchain": {
  "📚 Học trên cuongthai.com (theo thứ tự)": [
   {
    "title": "Thực hành chặng: Học trên cuongthai.com",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Học trên cuongthai.com."
   },
   {
    "title": "Kiểm tra chặng: Học trên cuongthai.com",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Học trên cuongthai.com, phần nào cần học lại."
   }
  ],
  "Kiến thức Blockchain cơ bản": [
   {
    "title": "Thực hành chặng: Kiến thức Blockchain cơ bản",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kiến thức Blockchain cơ bản."
   },
   {
    "title": "Kiểm tra chặng: Kiến thức Blockchain cơ bản",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kiến thức Blockchain cơ bản, phần nào cần học lại."
   }
  ],
  "Kiến thức Blockchain nâng cao": [
   {
    "title": "Thực hành chặng: Kiến thức Blockchain nâng cao",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kiến thức Blockchain nâng cao."
   },
   {
    "title": "Kiểm tra chặng: Kiến thức Blockchain nâng cao",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kiến thức Blockchain nâng cao, phần nào cần học lại."
   }
  ],
  "Các Blockchain phổ biến": [
   {
    "title": "Thực hành chặng: Các Blockchain phổ biến",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Các Blockchain phổ biến."
   },
   {
    "title": "Kiểm tra chặng: Các Blockchain phổ biến",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Các Blockchain phổ biến, phần nào cần học lại."
   }
  ],
  "Smart Contract": [
   {
    "title": "Thực hành chặng: Smart Contract",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Smart Contract."
   },
   {
    "title": "Kiểm tra chặng: Smart Contract",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Smart Contract, phần nào cần học lại."
   }
  ],
  "Smart Contract Frameworks": [
   {
    "title": "Thực hành chặng: Smart Contract Frameworks",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Smart Contract Frameworks."
   },
   {
    "title": "Kiểm tra chặng: Smart Contract Frameworks",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Smart Contract Frameworks, phần nào cần học lại."
   }
  ],
  "Bảo mật Smart Contract": [
   {
    "title": "Thực hành chặng: Bảo mật Smart Contract",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Bảo mật Smart Contract."
   },
   {
    "title": "Kiểm tra chặng: Bảo mật Smart Contract",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Bảo mật Smart Contract, phần nào cần học lại."
   }
  ],
  "Oracles": [
   {
    "title": "Thực hành chặng: Oracles",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Oracles."
   },
   {
    "title": "Kiểm tra chặng: Oracles",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Oracles, phần nào cần học lại."
   }
  ],
  "dApps & Client Libraries": [
   {
    "title": "Thực hành chặng: dApps & Client Libraries",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng dApps & Client Libraries."
   },
   {
    "title": "Kiểm tra chặng: dApps & Client Libraries",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng dApps & Client Libraries, phần nào cần học lại."
   }
  ],
  "Triển khai & Token Standards": [
   {
    "title": "Thực hành chặng: Triển khai & Token Standards",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Triển khai & Token Standards."
   },
   {
    "title": "Kiểm tra chặng: Triển khai & Token Standards",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Triển khai & Token Standards, phần nào cần học lại."
   }
  ],
  "Ứng dụng thực tế": [
   {
    "title": "Thực hành chặng: Ứng dụng thực tế",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Ứng dụng thực tế."
   },
   {
    "title": "Kiểm tra chặng: Ứng dụng thực tế",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Ứng dụng thực tế, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: hợp đồng thông minh có test và soát lỗi",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có hợp đồng thông minh đã test và soát trên mạng thử."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "software-architect": {
  "📚 Học trên cuongthai.com (theo thứ tự)": [
   {
    "title": "Thực hành chặng: Học trên cuongthai.com",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Học trên cuongthai.com."
   },
   {
    "title": "Kiểm tra chặng: Học trên cuongthai.com",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Học trên cuongthai.com, phần nào cần học lại."
   }
  ],
  "Hiểu vai trò cơ bản": [
   {
    "title": "Thực hành chặng: Hiểu vai trò cơ bản",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Hiểu vai trò cơ bản."
   },
   {
    "title": "Kiểm tra chặng: Hiểu vai trò cơ bản",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Hiểu vai trò cơ bản, phần nào cần học lại."
   }
  ],
  "Trách nhiệm": [
   {
    "title": "Thực hành chặng: Trách nhiệm",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Trách nhiệm."
   },
   {
    "title": "Kiểm tra chặng: Trách nhiệm",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Trách nhiệm, phần nào cần học lại."
   }
  ],
  "Ngôn ngữ lập trình": [
   {
    "title": "Thực hành chặng: Ngôn ngữ lập trình",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Ngôn ngữ lập trình."
   },
   {
    "title": "Kiểm tra chặng: Ngôn ngữ lập trình",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Ngôn ngữ lập trình, phần nào cần học lại."
   }
  ],
  "Kỹ năng kỹ thuật": [
   {
    "title": "Thực hành chặng: Kỹ năng kỹ thuật",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kỹ năng kỹ thuật."
   },
   {
    "title": "Kiểm tra chặng: Kỹ năng kỹ thuật",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kỹ năng kỹ thuật, phần nào cần học lại."
   }
  ],
  "Design Patterns & Nguyên tắc": [
   {
    "title": "Thực hành chặng: Design Patterns & Nguyên tắc",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Design Patterns & Nguyên tắc."
   },
   {
    "title": "Kiểm tra chặng: Design Patterns & Nguyên tắc",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Design Patterns & Nguyên tắc, phần nào cần học lại."
   }
  ],
  "Phong cách Kiến trúc": [
   {
    "title": "Thực hành chặng: Phong cách Kiến trúc",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Phong cách Kiến trúc."
   },
   {
    "title": "Kiểm tra chặng: Phong cách Kiến trúc",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Phong cách Kiến trúc, phần nào cần học lại."
   }
  ],
  "Bảo mật": [
   {
    "title": "Thực hành chặng: Bảo mật",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Bảo mật."
   },
   {
    "title": "Kiểm tra chặng: Bảo mật",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Bảo mật, phần nào cần học lại."
   }
  ],
  "Làm việc với Dữ liệu": [
   {
    "title": "Thực hành chặng: Làm việc với Dữ liệu",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Làm việc với Dữ liệu."
   },
   {
    "title": "Kiểm tra chặng: Làm việc với Dữ liệu",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Làm việc với Dữ liệu, phần nào cần học lại."
   }
  ],
  "Web, Mobile & API": [
   {
    "title": "Thực hành chặng: Web, Mobile & API",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Web, Mobile & API."
   },
   {
    "title": "Kiểm tra chặng: Web, Mobile & API",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Web, Mobile & API, phần nào cần học lại."
   }
  ],
  "Mạng & Vận hành": [
   {
    "title": "Thực hành chặng: Mạng & Vận hành",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Mạng & Vận hành."
   },
   {
    "title": "Kiểm tra chặng: Mạng & Vận hành",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Mạng & Vận hành, phần nào cần học lại."
   }
  ],
  "Quản lý & Công cụ": [
   {
    "title": "Thực hành chặng: Quản lý & Công cụ",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Quản lý & Công cụ."
   },
   {
    "title": "Kiểm tra chặng: Quản lý & Công cụ",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Quản lý & Công cụ, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: hồ sơ kiến trúc cho một hệ thống có thật",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có hồ sơ kiến trúc trình bày và bảo vệ được."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "data-engineer": {
  "📚 Học trên cuongthai.com (theo thứ tự)": [
   {
    "title": "Thực hành chặng: Học trên cuongthai.com",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Học trên cuongthai.com."
   },
   {
    "title": "Kiểm tra chặng: Học trên cuongthai.com",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Học trên cuongthai.com, phần nào cần học lại."
   }
  ],
  "Nền tảng": [
   {
    "title": "Thực hành chặng: Nền tảng",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Nền tảng."
   },
   {
    "title": "Kiểm tra chặng: Nền tảng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Nền tảng, phần nào cần học lại."
   }
  ],
  "Mô hình hoá & Kho dữ liệu": [
   {
    "title": "Thực hành chặng: Mô hình hoá & Kho dữ liệu",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Mô hình hoá & Kho dữ liệu."
   },
   {
    "title": "Kiểm tra chặng: Mô hình hoá & Kho dữ liệu",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Mô hình hoá & Kho dữ liệu, phần nào cần học lại."
   }
  ],
  "Ingest: Batch, CDC & Streaming": [
   {
    "title": "Thực hành chặng: Ingest: Batch, CDC & Streaming",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Ingest: Batch, CDC & Streaming."
   },
   {
    "title": "Kiểm tra chặng: Ingest: Batch, CDC & Streaming",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Ingest: Batch, CDC & Streaming, phần nào cần học lại."
   }
  ],
  "Dữ liệu lớn & Lakehouse": [
   {
    "title": "Thực hành chặng: Dữ liệu lớn & Lakehouse",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Dữ liệu lớn & Lakehouse."
   },
   {
    "title": "Kiểm tra chặng: Dữ liệu lớn & Lakehouse",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Dữ liệu lớn & Lakehouse, phần nào cần học lại."
   }
  ],
  "Điều phối, Chất lượng & Vận hành": [
   {
    "title": "Thực hành chặng: Điều phối, Chất lượng & Vận hành",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Điều phối, Chất lượng & Vận hành."
   },
   {
    "title": "Kiểm tra chặng: Điều phối, Chất lượng & Vận hành",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Điều phối, Chất lượng & Vận hành, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: đường ống dữ liệu từ nguồn tới báo cáo",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Có đường ống dữ liệu chạy lại được và có kiểm chất lượng."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "cloud-architect": {
  "📚 Học trên cuongthai.com (theo thứ tự)": [
   {
    "title": "Thực hành chặng: Học trên cuongthai.com",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Học trên cuongthai.com."
   },
   {
    "title": "Kiểm tra chặng: Học trên cuongthai.com",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Học trên cuongthai.com, phần nào cần học lại."
   }
  ],
  "Nền tảng Cloud": [
   {
    "title": "Thực hành chặng: Nền tảng Cloud",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Nền tảng Cloud."
   },
   {
    "title": "Kiểm tra chặng: Nền tảng Cloud",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Nền tảng Cloud, phần nào cần học lại."
   }
  ],
  "Thiết kế theo Well-Architected": [
   {
    "title": "Thực hành chặng: Thiết kế theo Well-Architected",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Thiết kế theo Well-Architected."
   },
   {
    "title": "Kiểm tra chặng: Thiết kế theo Well-Architected",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Thiết kế theo Well-Architected, phần nào cần học lại."
   }
  ],
  "Mạng, Danh tính & Bảo mật": [
   {
    "title": "Thực hành chặng: Mạng, Danh tính & Bảo mật",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Mạng, Danh tính & Bảo mật."
   },
   {
    "title": "Kiểm tra chặng: Mạng, Danh tính & Bảo mật",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Mạng, Danh tính & Bảo mật, phần nào cần học lại."
   }
  ],
  "Chi phí, Đa cloud & Chứng chỉ": [
   {
    "title": "Thực hành chặng: Chi phí, Đa cloud & Chứng chỉ",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Chi phí, Đa cloud & Chứng chỉ."
   },
   {
    "title": "Kiểm tra chặng: Chi phí, Đa cloud & Chứng chỉ",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Chi phí, Đa cloud & Chứng chỉ, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: thiết kế và dựng một hệ thống trên cloud có ngân sách",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Dựng được hệ thống cloud có số đo về khôi phục và chi phí."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ],
  "Hạ tầng bằng code và vận hành": [
   {
    "title": "Kiểm tra chặng: IaC & vận hành",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng IaC & vận hành đã nắm, phần nào cần học lại."
   }
  ]
 },
 "phong-van-java-backend": {
  "1 · Java Core": [
   {
    "title": "Thực hành chặng: Java Core",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Java Core."
   },
   {
    "title": "Kiểm tra chặng: Java Core",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Java Core, phần nào cần học lại."
   }
  ],
  "2 · Đa luồng Java": [
   {
    "title": "Thực hành chặng: Đa luồng Java",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Đa luồng Java."
   },
   {
    "title": "Kiểm tra chặng: Đa luồng Java",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Đa luồng Java, phần nào cần học lại."
   }
  ],
  "3 · Spring Boot": [
   {
    "title": "Thực hành chặng: Spring Boot",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Spring Boot."
   },
   {
    "title": "Kiểm tra chặng: Spring Boot",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Spring Boot, phần nào cần học lại."
   }
  ],
  "4 · SQL & PostgreSQL": [
   {
    "title": "Thực hành chặng: SQL & PostgreSQL",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng SQL & PostgreSQL."
   },
   {
    "title": "Kiểm tra chặng: SQL & PostgreSQL",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng SQL & PostgreSQL, phần nào cần học lại."
   }
  ],
  "5 · NoSQL, Redis & sharding": [
   {
    "title": "Thực hành chặng: NoSQL, Redis & sharding",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng NoSQL, Redis & sharding."
   },
   {
    "title": "Kiểm tra chặng: NoSQL, Redis & sharding",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng NoSQL, Redis & sharding, phần nào cần học lại."
   }
  ],
  "6 · Kafka & messaging": [
   {
    "title": "Thực hành chặng: Kafka & messaging",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kafka & messaging."
   },
   {
    "title": "Kiểm tra chặng: Kafka & messaging",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kafka & messaging, phần nào cần học lại."
   }
  ],
  "7 · Microservice & system design": [
   {
    "title": "Thực hành chặng: Microservice & system design",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Microservice & system design."
   },
   {
    "title": "Kiểm tra chặng: Microservice & system design",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Microservice & system design, phần nào cần học lại."
   }
  ],
  "8 · Cloud & DevOps": [
   {
    "title": "Thực hành chặng: Cloud & DevOps",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Cloud & DevOps."
   },
   {
    "title": "Kiểm tra chặng: Cloud & DevOps",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Cloud & DevOps, phần nào cần học lại."
   }
  ],
  "9 · DSA & coding": [
   {
    "title": "Thực hành chặng: DSA & coding",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng DSA & coding."
   },
   {
    "title": "Kiểm tra chặng: DSA & coding",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng DSA & coding, phần nào cần học lại."
   }
  ],
  "10 · Kể dự án": [
   {
    "title": "Thực hành chặng: Kể dự án",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Kể dự án."
   },
   {
    "title": "Kiểm tra chặng: Kể dự án",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Kể dự án, phần nào cần học lại."
   }
  ],
  "11 · Dùng AI khi code": [
   {
    "title": "Thực hành chặng: Dùng AI khi code",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Dùng AI khi code."
   },
   {
    "title": "Kiểm tra chặng: Dùng AI khi code",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Dùng AI khi code, phần nào cần học lại."
   }
  ],
  "12 · Tiếng Anh & phỏng vấn hành vi": [
   {
    "title": "Thực hành chặng: Tiếng Anh & phỏng vấn hành vi",
    "subtitle": "Hands-on for this stage",
    "kind": "primary",
    "side": "right",
    "icon": "Wrench",
    "description": "Tự làm được phần việc chính của chặng Tiếng Anh & phỏng vấn hành vi."
   },
   {
    "title": "Kiểm tra chặng: Tiếng Anh & phỏng vấn hành vi",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc mình đã nắm phần nào của chặng Tiếng Anh & phỏng vấn hành vi, phần nào cần học lại."
   }
  ],
  "Dự án tổng hợp": [
   {
    "title": "Dự án: buổi phỏng vấn thử trọn vẹn 90 phút",
    "subtitle": "Capstone project",
    "kind": "primary",
    "side": "center",
    "icon": "Rocket",
    "description": "Trải qua phỏng vấn thử trọn vẹn và biết phần cần sửa."
   },
   {
    "title": "Kiểm tra cuối lộ trình",
    "subtitle": "Final self-check",
    "kind": "primary",
    "side": "right",
    "icon": "Trophy",
    "description": "Tự chấm được mức nắm cả lộ trình và biết học gì tiếp."
   }
  ]
 },
 "go-loi-co-phuong-phap": {
  "1 · Phương pháp": [
   {
    "title": "Kiểm tra chặng: Phương pháp gỡ lỗi",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Phương pháp gỡ lỗi đã nắm, phần nào cần học lại."
   }
  ],
  "2 · Trình gỡ lỗi": [
   {
    "title": "Kiểm tra chặng: Trình gỡ lỗi",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Trình gỡ lỗi đã nắm, phần nào cần học lại."
   }
  ],
  "3 · Web, API, cơ sở dữ liệu": [
   {
    "title": "Kiểm tra chặng: Web, API & dữ liệu",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Web, API & dữ liệu đã nắm, phần nào cần học lại."
   }
  ],
  "4 · Lỗi khó và lỗi quay lại": [
   {
    "title": "Kiểm tra chặng: Lỗi khó",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Lỗi khó đã nắm, phần nào cần học lại."
   }
  ],
  "5 · Khi đang chạy thật": [
   {
    "title": "Kiểm tra chặng: Sự cố production",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Sự cố production đã nắm, phần nào cần học lại."
   }
  ]
 },
 "kinh-doanh-phap-ly": {
  "1 · Tiền của bản thân": [
   {
    "title": "Kiểm tra chặng: Tiền cá nhân",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Tiền cá nhân đã nắm, phần nào cần học lại."
   }
  ],
  "2 · Báo giá và hợp đồng": [
   {
    "title": "Kiểm tra chặng: Báo giá & hợp đồng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Báo giá & hợp đồng đã nắm, phần nào cần học lại."
   }
  ],
  "3 · Hộ kinh doanh hay công ty": [
   {
    "title": "Kiểm tra chặng: Hộ hay công ty",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Hộ hay công ty đã nắm, phần nào cần học lại."
   }
  ],
  "4 · Khách hàng, dữ liệu, tuân thủ": [
   {
    "title": "Kiểm tra chặng: Dữ liệu & tuân thủ",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Dữ liệu & tuân thủ đã nắm, phần nào cần học lại."
   }
  ],
  "5 · Lãi lỗ và quyết định": [
   {
    "title": "Kiểm tra chặng: Lãi lỗ & quyết định",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Lãi lỗ & quyết định đã nắm, phần nào cần học lại."
   }
  ]
 },
 "ky-nang-di-lam": {
  "1 · Giao tiếp hằng ngày": [
   {
    "title": "Kiểm tra chặng: Giao tiếp hằng ngày",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Giao tiếp hằng ngày đã nắm, phần nào cần học lại."
   }
  ],
  "2 · Viết trong công việc": [
   {
    "title": "Kiểm tra chặng: Viết trong công việc",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Viết trong công việc đã nắm, phần nào cần học lại."
   }
  ],
  "3 · Họp, trình bày, góp ý": [
   {
    "title": "Kiểm tra chặng: Họp & góp ý",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Họp & góp ý đã nắm, phần nào cần học lại."
   }
  ],
  "4 · Quản lý việc và thời gian": [
   {
    "title": "Kiểm tra chặng: Quản lý việc",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Quản lý việc đã nắm, phần nào cần học lại."
   }
  ],
  "5 · Tiếng Anh kỹ thuật": [
   {
    "title": "Kiểm tra chặng: Tiếng Anh kỹ thuật",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Tiếng Anh kỹ thuật đã nắm, phần nào cần học lại."
   }
  ],
  "6 · Tìm việc và phỏng vấn": [
   {
    "title": "Kiểm tra chặng: Tìm việc & phỏng vấn",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Tìm việc & phỏng vấn đã nắm, phần nào cần học lại."
   }
  ]
 },
 "lap-trinh-co-ban": {
  "1 · Chương trình đầu tiên": [
   {
    "title": "Kiểm tra chặng: Chương trình đầu tiên",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Chương trình đầu tiên đã nắm, phần nào cần học lại."
   }
  ],
  "2 · Điều khiển luồng": [
   {
    "title": "Kiểm tra chặng: Điều khiển luồng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Điều khiển luồng đã nắm, phần nào cần học lại."
   }
  ],
  "3 · Hàm và cách tổ chức": [
   {
    "title": "Kiểm tra chặng: Hàm & tổ chức",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Hàm & tổ chức đã nắm, phần nào cần học lại."
   }
  ],
  "4 · Dữ liệu và bộ nhớ": [
   {
    "title": "Kiểm tra chặng: Dữ liệu & bộ nhớ",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Dữ liệu & bộ nhớ đã nắm, phần nào cần học lại."
   }
  ],
  "5 · Tệp, thư viện, dự án thật": [
   {
    "title": "Kiểm tra chặng: Tệp & dự án đầu tay",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Tệp & dự án đầu tay đã nắm, phần nào cần học lại."
   }
  ]
 },
 "linux-co-ban": {
  "1 · Dấu nhắc và hệ thống tệp": [
   {
    "title": "Kiểm tra chặng: Dấu nhắc & tệp",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Dấu nhắc & tệp đã nắm, phần nào cần học lại."
   }
  ],
  "2 · Ống dẫn và xử lý văn bản": [
   {
    "title": "Kiểm tra chặng: Ống dẫn & văn bản",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Ống dẫn & văn bản đã nắm, phần nào cần học lại."
   }
  ],
  "3 · Quyền, người dùng, tiến trình": [
   {
    "title": "Kiểm tra chặng: Quyền & tiến trình",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Quyền & tiến trình đã nắm, phần nào cần học lại."
   }
  ],
  "4 · Viết script Bash": [
   {
    "title": "Kiểm tra chặng: Script Bash",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Script Bash đã nắm, phần nào cần học lại."
   }
  ],
  "5 · Mạng, dịch vụ, vận hành": [
   {
    "title": "Kiểm tra chặng: Dịch vụ & vận hành",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Dịch vụ & vận hành đã nắm, phần nào cần học lại."
   }
  ]
 },
 "mang-may-tinh": {
  "1 · Bức tranh toàn cảnh": [
   {
    "title": "Kiểm tra chặng: Bức tranh chung",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Bức tranh chung đã nắm, phần nào cần học lại."
   }
  ],
  "2 · Địa chỉ, định tuyến, DNS": [
   {
    "title": "Kiểm tra chặng: Địa chỉ & DNS",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Địa chỉ & DNS đã nắm, phần nào cần học lại."
   }
  ],
  "3 · TCP, UDP và TLS": [
   {
    "title": "Kiểm tra chặng: Vận chuyển & TLS",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Vận chuyển & TLS đã nắm, phần nào cần học lại."
   }
  ],
  "4 · HTTP, cache, cân bằng tải": [
   {
    "title": "Kiểm tra chặng: HTTP & cân bằng tải",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng HTTP & cân bằng tải đã nắm, phần nào cần học lại."
   }
  ],
  "5 · Chẩn đoán và phỏng vấn": [
   {
    "title": "Kiểm tra chặng: Chẩn đoán mạng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Chẩn đoán mạng đã nắm, phần nào cần học lại."
   }
  ]
 },
 "marketing-san-pham-so": {
  "1 · Nền tảng: ai, gì, vì sao": [
   {
    "title": "Kiểm tra chặng: Nền tảng & định vị",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Nền tảng & định vị đã nắm, phần nào cần học lại."
   }
  ],
  "2 · Trang đích và đo lường": [
   {
    "title": "Kiểm tra chặng: Trang đích & đo",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Trang đích & đo đã nắm, phần nào cần học lại."
   }
  ],
  "3 · SEO và nội dung": [
   {
    "title": "Kiểm tra chặng: SEO & nội dung",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng SEO & nội dung đã nắm, phần nào cần học lại."
   }
  ],
  "4 · Email, cộng đồng, giới thiệu": [
   {
    "title": "Kiểm tra chặng: Email & cộng đồng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Email & cộng đồng đã nắm, phần nào cần học lại."
   }
  ],
  "5 · Quảng cáo trả phí": [
   {
    "title": "Kiểm tra chặng: Quảng cáo trả phí",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Quảng cáo trả phí đã nắm, phần nào cần học lại."
   }
  ],
  "6 · Vận hành và phát triển": [
   {
    "title": "Kiểm tra chặng: Vận hành marketing",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Vận hành marketing đã nắm, phần nào cần học lại."
   }
  ]
 },
 "nguoi-kiem-soat-ai": {
  "1 · Trách nhiệm và bằng chứng": [
   {
    "title": "Kiểm tra chặng: Trách nhiệm & bằng chứng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Trách nhiệm & bằng chứng đã nắm, phần nào cần học lại."
   }
  ],
  "2 · Yêu cầu kiểm được": [
   {
    "title": "Kiểm tra chặng: Yêu cầu kiểm được",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Yêu cầu kiểm được đã nắm, phần nào cần học lại."
   }
  ],
  "3 · Đọc và soát code": [
   {
    "title": "Kiểm tra chặng: Đọc & soát code",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Đọc & soát code đã nắm, phần nào cần học lại."
   }
  ],
  "4 · Kiểm thử": [
   {
    "title": "Kiểm tra chặng: Kiểm thử",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Kiểm thử đã nắm, phần nào cần học lại."
   }
  ],
  "5 · Lỗi, log và vận hành": [
   {
    "title": "Kiểm tra chặng: Lỗi, log & vận hành",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Lỗi, log & vận hành đã nắm, phần nào cần học lại."
   }
  ],
  "6 · Bảo mật và hiệu năng": [
   {
    "title": "Kiểm tra chặng: Bảo mật & hiệu năng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Bảo mật & hiệu năng đã nắm, phần nào cần học lại."
   }
  ],
  "7 · Đo chất lượng của chính AI": [
   {
    "title": "Kiểm tra chặng: Đo chất lượng AI",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Đo chất lượng AI đã nắm, phần nào cần học lại."
   }
  ],
  "8 · Bảo trì và nâng cấp dài hạn": [
   {
    "title": "Kiểm tra chặng: Bảo trì dài hạn",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Bảo trì dài hạn đã nắm, phần nào cần học lại."
   }
  ]
 },
 "sinh-vien-se": {
  "1 · Bắt đầu đúng": [
   {
    "title": "Kiểm tra chặng: Bắt đầu đúng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Bắt đầu đúng đã nắm, phần nào cần học lại."
   }
  ],
  "2 · Nền lập trình (năm 1)": [
   {
    "title": "Kiểm tra chặng: Nền lập trình",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Nền lập trình đã nắm, phần nào cần học lại."
   }
  ],
  "3 · Dữ liệu và giải thuật (năm 1–2)": [
   {
    "title": "Kiểm tra chặng: Dữ liệu & giải thuật",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Dữ liệu & giải thuật đã nắm, phần nào cần học lại."
   }
  ],
  "4 · Web từ đầu tới cuối (năm 2)": [
   {
    "title": "Kiểm tra chặng: Web trọn vẹn",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Web trọn vẹn đã nắm, phần nào cần học lại."
   }
  ],
  "5 · Làm nhóm và đồ án (năm 2–3)": [
   {
    "title": "Kiểm tra chặng: Làm nhóm & đồ án",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Làm nhóm & đồ án đã nắm, phần nào cần học lại."
   }
  ],
  "6 · Đưa lên chạy thật (năm 3)": [
   {
    "title": "Kiểm tra chặng: Chạy thật",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Chạy thật đã nắm, phần nào cần học lại."
   }
  ],
  "7 · Hướng đi sâu: chọn một": [
   {
    "title": "Kiểm tra chặng: Đi sâu một hướng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Đi sâu một hướng đã nắm, phần nào cần học lại."
   }
  ],
  "8 · Chuẩn bị OJT (trước kỳ OJT 4–6 tháng)": [
   {
    "title": "Kiểm tra chặng: Chuẩn bị OJT",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Chuẩn bị OJT đã nắm, phần nào cần học lại."
   }
  ],
  "9 · OJT và sau OJT": [
   {
    "title": "Kiểm tra chặng: OJT & việc làm",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng OJT & việc làm đã nắm, phần nào cần học lại."
   }
  ]
 },
 "thuong-hieu-ca-nhan": {
  "1 · Nền: bạn muốn được nhớ vì điều gì": [
   {
    "title": "Kiểm tra chặng: Định vị bản thân",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Định vị bản thân đã nắm, phần nào cần học lại."
   }
  ],
  "2 · GitHub và portfolio": [
   {
    "title": "Kiểm tra chặng: GitHub & portfolio",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng GitHub & portfolio đã nắm, phần nào cần học lại."
   }
  ],
  "3 · Viết và chia sẻ": [
   {
    "title": "Kiểm tra chặng: Viết & chia sẻ",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Viết & chia sẻ đã nắm, phần nào cần học lại."
   }
  ],
  "4 · Video và nói trước đám đông": [
   {
    "title": "Kiểm tra chặng: Video & nói trước người",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Video & nói trước người đã nắm, phần nào cần học lại."
   }
  ],
  "5 · Giữ được lâu dài": [
   {
    "title": "Kiểm tra chặng: Giữ lâu dài",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Giữ lâu dài đã nắm, phần nào cần học lại."
   }
  ]
 },
 "tu-duy-giai-quyet-van-de": {
  "1 · Hiểu bài toán": [
   {
    "title": "Kiểm tra chặng: Hiểu bài toán",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Hiểu bài toán đã nắm, phần nào cần học lại."
   }
  ],
  "2 · Chia nhỏ và ước lượng": [
   {
    "title": "Kiểm tra chặng: Chia nhỏ & ước lượng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Chia nhỏ & ước lượng đã nắm, phần nào cần học lại."
   }
  ],
  "4 · Gỡ lỗi như làm khoa học": [
   {
    "title": "Kiểm tra chặng: Gỡ lỗi khoa học",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Gỡ lỗi khoa học đã nắm, phần nào cần học lại."
   }
  ]
 },
 "tu-lam-san-pham": {
  "1 · Tìm vấn đề đáng giải": [
   {
    "title": "Kiểm tra chặng: Tìm vấn đề",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Tìm vấn đề đã nắm, phần nào cần học lại."
   }
  ],
  "2 · Kiểm chứng trước khi code": [
   {
    "title": "Kiểm tra chặng: Kiểm chứng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Kiểm chứng đã nắm, phần nào cần học lại."
   }
  ],
  "3 · Làm MVP": [
   {
    "title": "Kiểm tra chặng: Làm MVP",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Làm MVP đã nắm, phần nào cần học lại."
   }
  ],
  "4 · Giá và doanh thu": [
   {
    "title": "Kiểm tra chặng: Giá & doanh thu",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Giá & doanh thu đã nắm, phần nào cần học lại."
   }
  ],
  "5 · Ra mắt và tăng trưởng": [
   {
    "title": "Kiểm tra chặng: Ra mắt & tăng trưởng",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Ra mắt & tăng trưởng đã nắm, phần nào cần học lại."
   }
  ],
  "6 · Vận hành một mình": [
   {
    "title": "Kiểm tra chặng: Vận hành một mình",
    "subtitle": "Check yourself",
    "kind": "primary",
    "side": "right",
    "icon": "Check",
    "description": "Biết chắc phần nào của chặng Vận hành một mình đã nắm, phần nào cần học lại."
   }
  ]
 }
};

/** Nối bước vào cuối chặng cùng nhãn; "Dự án tổng hợp" đứng cuối, nhưng trước chặng "Tiếp tục…" (chặng đó chỉ dẫn đi tiếp). */
export function themThucHanh(ds: SeedRoadmap[]): SeedRoadmap[] {
  return ds.map((r) => {
    const them = THUC_HANH[r.slug];
    if (!them) return r;
    const stages = r.stages.map((s) => ({ ...s, nodes: [...s.nodes, ...(them[s.label] ?? [])] }));
    const cuoi = { label: CHANG_CUOI, nodes: them[CHANG_CUOI] ?? [] };
    const i = stages.length && /^Tiếp tục/.test(stages[stages.length - 1].label) ? stages.length - 1 : stages.length;
    if (cuoi.nodes.length) stages.splice(i, 0, cuoi);
    return { ...r, stages };
  });
}
