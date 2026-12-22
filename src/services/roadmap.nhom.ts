/**
 * Lộ trình: nhóm "chọn MỘT" và bước trùng (WEB-29, 22/12/2026).
 *
 * Hai lỗi cùng gốc — bước nào cũng đếm 1: nhóm 8 ngôn ngữ để CHỌN MỘT vẫn tính đủ 8, nên học đúng hướng dẫn thì
 * không bao giờ tới 100%; và các đợt bổ sung nội dung đẻ thêm bước trùng tên ("C#" và "C# / .NET").
 *
 * Xử lý lúc ĐỌC, không đụng dữ liệu: bước trùng vẫn nằm trong seed + CSDL với đúng id cũ (seeder xoá bước không còn
 * trong seed, mà `RoadmapDone.node` là onDelete: Cascade ⇒ xoá bước là xoá dấu "đã xong" của người học). Ở đây chỉ
 * ẩn bước trùng và quy dấu "đã xong" của nó về bước giữ lại.
 *
 * Khoá = "<nhãn chặng> › <tiêu đề>" như content/roadmap/*.json (tiêu đề có thể lặp ở chặng khác).
 */
import { khoaBuoc } from './roadmap.noiDung.js';

interface LuatChang {
  /** Nhóm chọn một: học xong MỘT bước là xong cả nhóm, cả nhóm tính 1 bước. */
  chonMot?: string[];
  /** { bước trùng (ẩn): bước giữ lại } — cùng chặng. */
  trung?: Record<string, string>;
}

export const LUAT_LO_TRINH: Record<string, Record<string, LuatChang>> = {
  backend: {
    'Chọn MỘT ngôn ngữ': {
      chonMot: ['Node.js', 'Python', 'Java', 'Go', 'C#', 'PHP', 'Rust', 'Ruby'],
      trung: {
        'Pick a Backend Language': 'Chọn một ngôn ngữ để đi sâu',
        'JavaScript (Node.js)': 'Node.js',
        'C# / .NET': 'C#',
      },
    },
    'Version Control & Repo Hosting': { trung: { GitLab: 'GitLab / Bitbucket' } },
    Authentication: { trung: { 'Cookie-Based Authentication': 'Session & Cookie-based Auth' } },
    'Bảo mật Web': { trung: { 'SSL/TLS và HTTPS': 'HTTPS & SSL/TLS' } },
    'Message Broker & Real-time': { trung: { 'Long Polling & Short Polling': 'Long / Short Polling' } },
    'NoSQL Database': { trung: { 'Neo4j — Cơ sở dữ liệu đồ thị': 'Neo4j (Graph DB)' } },
    'Tiếp tục học': {
      trung: {
        'AI-assisted Backend Development': 'AI-assisted backend dev',
        'RAGs (Retrieval-Augmented Generation Systems)': 'RAG (Retrieval-Augmented Generation)',
      },
    },
  },
  frontend: {
    'Chọn Framework': { chonMot: ['React', 'Vue.js', 'Angular', 'Svelte', 'Solid JS', 'Qwik', 'Tanstack Start'] },
  },
  devops: {
    'Ngôn ngữ Script': {
      chonMot: ['Python', 'Go', 'Bash / JavaScript / Ruby', 'JavaScript / Node.js', 'Ruby', 'Rust'],
      trung: { 'Học một ngôn ngữ lập trình cho DevOps': 'Chọn ngôn ngữ để tự động hoá' },
    },
  },
  dsa: {
    'Nền tảng lập trình': {
      chonMot: ['Python', 'JavaScript', 'Java', 'C#', 'C++', 'Rust', 'Ruby'],
      trung: { 'Chọn ngôn ngữ để học (Pick a Language)': 'Chọn 1 ngôn ngữ để luyện' },
    },
  },
  android: {
    'Chọn ngôn ngữ': {
      chonMot: ['Kotlin', 'Java'],
      trung: {
        'Kotlin — Ngôn ngữ chính thức': 'Kotlin',
        'Java — Ngôn ngữ truyền thống': 'Java',
        'Chọn ngôn ngữ lập trình': 'Tổng quan chọn ngôn ngữ lập trình',
        'Chọn ngôn ngữ lập trình Android': 'Tổng quan chọn ngôn ngữ lập trình',
      },
    },
  },
  ios: {
    'Chọn ngôn ngữ': {
      chonMot: ['Swift (khuyến nghị)', 'Objective-C'],
      trung: {
        'Lịch sử và vì sao chọn Swift': 'Lịch sử Swift và vì sao nên chọn Swift',
        'Pick a Language': 'Tổng quan các ngôn ngữ lập trình iOS',
      },
    },
  },
  'game-dev': {
    'Chọn ngôn ngữ & Game Loop': {
      chonMot: ['C# / C++ / Rust', 'Python cho phát triển Game', 'C# trong Unity', 'C/C++ trong Unreal và Engine tùy chỉnh', 'GDScript cho Godot', 'Rust cho phát triển Game'],
    },
  },
};

/**
 * Bước trùng tên hoặc trùng ý trong cùng chặng, rà bằng độ giống tiêu đề rồi đọc từng cặp (22/12/2026). Cùng cơ chế `trung`
 * ở trên: chỉ ẩn lúc đọc, dấu "đã xong" của bước cũ quy về bước giữ lại.
 */
const TRUNG_THEM: Record<string, Record<string, Record<string, string>>> = {
  frontend: {
    'PWA & Web API nâng cao': {
      'Progressive Web Apps (PWA)': 'PWA — Progressive Web Apps',
    },
    'Hiệu năng (Performance)': {
      'Using DevTools': 'Sử dụng DevTools',
    },
  },
  devops: {
    'Tiếp tục học': {
      'Tiếp theo: Backend / System Design': 'Tiếp: Backend / System Design',
      'Khám phá chuyên sâu': 'Khám phá chuyên sâu DevOps',
    },
    'Secret & Artifact Management': {
      'Sealed Secrets': 'SOPS / Sealed Secrets',
    },
  },
  'data-analyst': {
    'Ngôn ngữ lập trình': {
      'Học một ngôn ngữ lập trình': 'Học ngôn ngữ lập trình (Python)',
    },
    'Machine Learning cơ bản': {
      'Machine Learning - Tổng quan': 'Machine Learning cơ bản',
    },
    'Big Data & Deep Learning (nâng cao)': {
      'CNNs (Convolutional Neural Networks)': 'CNN (Convolutional Neural Networks)',
    },
  },
  'ai-engineer': {
    'Open Source AI & Hugging Face': {
      'Hugging Face Hub': 'Hugging Face Hub & Models',
      'Models on Hugging Face': 'Hugging Face Hub & Models',
      'Hugging Face Models': 'Hugging Face Hub & Models',
    },
    'Embeddings': {
      'Semantic Search với Embeddings': 'Semantic Search',
    },
    'RAG & Vector Databases': {
      'What are RAGs?': 'RAGs',
    },
    'AI Agents': {
      'MCP (Model Context Protocol)': 'Model Context Protocol (MCP)',
    },
  },
  qa: {
    'Security Testing': {
      'Authentication/Authorization Testing': 'Authentication và Authorization Testing',
    },
  },
  'system-design': {
    'Nền tảng': {
      'Cách tiếp cận 1 bài System Design': 'Cách tiếp cận System Design (How to Approach System Design)',
    },
  },
  react: {
    'Hooks': {
      'Creating Custom Hooks': 'Custom Hooks',
    },
    'Animation, Error Boundary & Suspense': {
      'Animation với Framer Motion': 'Framer Motion',
    },
  },
  nodejs: {
    'Working with Files & CLI Apps': {
      'Module fs': 'fs module',
    },
    'Xây & Gọi API': {
      'Tổng quan Xây dựng và Gọi API': 'Xây dựng và gọi API trong Node.js',
    },
    'Logging, Debugging & Keep App Running': {
      'Sử dụng APM (Application Performance Monitoring)': 'APM (Application Performance Monitoring)',
    },
  },
  sql: {
    'Tiếp tục học': {
      'SQL nâng cao — Tiếp tục học': 'Tiếp tục học — SQL nâng cao',
    },
  },
  dsa: {
    'Đồ thị (Graph)': {
      'Duyệt đồ thị — BFS và DFS': 'BFS / DFS',
    },
  },
  typescript: {
    'Giới thiệu': {
      'TypeScript là gì': 'Giới thiệu TypeScript',
    },
    'Hệ sinh thái & Thực chiến': {
      'Formatting & Linting': 'Linting & Formatting',
    },
  },
  go: {
    'Modules & Tooling': {
      'Cơ bản về package testing': 'Testing package',
      'Testing cơ bản với package testing': 'Testing package',
      'go mod — Quản lý module': 'go mod (Modules & Dependencies)',
    },
  },
  rust: {
    'Nâng cao & Triển khai': {
      'WebAssembly với wasm-pack': 'WebAssembly (wasm-pack)',
    },
  },
  docker: {
    'Cài đặt & CLI': {
      'Các công cụ CLI bổ sung': 'Công cụ CLI bổ sung',
    },
    'Docker Compose & Swarm': {
      'Docker Swarm: Orchestration': 'Docker Swarm',
    },
  },
  kubernetes: {
    'Workload': {
      'Chạy và quản lý Ứng dụng trên Kubernetes': 'Chạy và quản lý Ứng dụng',
    },
    'Configuration Management': {
      'Sử dụng Secrets cho dữ liệu nhạy cảm': 'Secrets — Dữ liệu nhạy cảm',
    },
    'Service & Networking': {
      'Networking & Pod-to-Pod Communication': 'Pod-to-Pod Communication',
    },
    'Resource Management & Scheduling': {
      'Thiết lập Resource Requests và Limits': 'Resource Requests & Limits',
      'Gán Quota cho Namespaces': 'Gán Quota cho Namespace',
      'Pod Priorities': 'Pod Priority và Preemption',
    },
    'Autoscaling & Storage': {
      'PersistentVolume & PersistentVolumeClaim': 'Persistent Volumes & PVC',
    },
  },
  git: {
    'Khái niệm & Cài đặt': {
      'Git vs các hệ thống VCS khác': 'Git so với các hệ thống VCS khác',
    },
    'Undoing Changes': {
      'Git Stash Basics': 'git stash',
    },
  },
  mongodb: {
    'Bảo mật': {
      'TLS/SSL & Encryption at Rest': 'TLS / SSL Encryption',
    },
  },
  android: {
    'Nền tảng': {
      'Gradle — Hệ thống build': 'Hệ thống build Gradle',
    },
    'Giao diện & Điều hướng': {
      'RecyclerView — Danh sách hiệu năng cao': 'RecyclerView — danh sách hiệu suất cao',
      'Navigation Component — Điều hướng màn hình': 'Navigation Component — điều hướng giữa màn hình',
    },
    'Kiến trúc & Design Pattern': {
      'Lập trình hướng đối tượng (OOP) cơ bản': 'Lập trình hướng đối tượng (OOP)',
    },
    'Dịch vụ phổ biến': {
      'Google AdMob — Quảng cáo di động': 'Quảng cáo di động (AdMob)',
    },
  },
  ios: {
    'UIKit & SwiftUI': {
      'XIB Files': 'XIB / NIB Files',
      'Auto Layout & Constraints': 'Auto Layout',
      'NavigationStack (SwiftUI)': 'SwiftUI Navigation & NavigationStack',
    },
  },
  'game-dev': {
    'Game AI': {
      'Cắt tỉa Alpha-Beta (Alpha-Beta Pruning)': 'Alpha-Beta Pruning',
    },
  },
  'cyber-security': {
    'Kỹ năng IT nền tảng': {
      'Ảo hóa (Virtualization) và VM': 'Ảo hoá (VM/Hypervisor)',
      'Các loại kết nối và chức năng (Connection Types)': 'Các loại kết nối và chức năng của chúng',
      'Hiểu về Phân quyền (Permissions)': 'Quyền và Phân quyền (Permissions)',
    },
    'Mạng máy tính': {
      'Giao thức phổ biến và cách dùng': 'Các giao thức phổ biến và cách dùng',
      'Cổng phổ biến và cách dùng': 'Các cổng phổ biến và cách dùng',
      'ARP — Address Resolution Protocol': 'ARP (Address Resolution Protocol)',
      'nmap — Quét cổng và discovery': 'Quét cổng với nmap',
      'Quy trình Handshake trong kết nối mạng (Handshakes)': 'Handshake trong kết nối mạng',
      'Handshake — Quy trình bắt tay trong kết nối mạng': 'Handshake trong kết nối mạng',
    },
    'Nền tảng An ninh': {
      'Zero Trust — Nguyên tắc cốt lõi': 'Nguyên tắc cốt lõi của Zero Trust',
      'Risk — Khái niệm cơ bản trong An ninh thông tin': 'Khái niệm về Risk trong An ninh thông tin',
      'Hiểu khái niệm Risk trong An ninh thông tin (Risk Definition)': 'Khái niệm về Risk trong An ninh thông tin',
      'Backup và Resiliency — Sao lưu và Khả năng phục hồi': 'Backup và Khả năng phục hồi (Resiliency)',
      'Sao lưu và Khả năng phục hồi (Backups & Resiliency)': 'Backup và Khả năng phục hồi (Resiliency)',
      'OS Hardening — Tăng cường hệ điều hành': 'Tăng cường hệ điều hành (OS Hardening)',
    },
    'Mối đe doạ & Tấn công': {
      'Công cụ tấn công phổ biến': 'Hiểu các công cụ tấn công phổ biến',
      'Các công cụ tấn công phổ biến': 'Hiểu các công cụ tấn công phổ biến',
      'Malware — Phân loại và Cơ chế hoạt động': 'Malware — Cơ chế hoạt động và Phân loại',
    },
    'Vận hành An ninh (SecOps)': {
      'Pháp y số (Digital Forensics) — Khái niệm cơ bản': 'Khái niệm cơ bản về Điều tra số (Digital Forensics)',
      'Vulnerability Management — Quản lý lỗ hổng': 'Khái niệm cơ bản về Quản lý lỗ hổng (Vulnerability Management)',
      'IDS/IPS – Phát hiện và ngăn chặn xâm nhập': 'Hệ thống phát hiện và ngăn chặn xâm nhập (IDS/IPS)',
    },
    'Thực hành có kiểm soát': {
      'VulnHub & picoCTF': 'picoCTF / VulnHub',
    },
  },
  blockchain: {
    'Kiến thức Blockchain cơ bản': {
      'Mô hình khai thác & Khuyến khích (Mining & Incentive Models)': 'Mining & Mô hình khuyến khích',
    },
  },
  'software-architect': {
    'Phong cách Kiến trúc': {
      'Serverless & Event-Driven': 'Serverless & Event-Driven Architecture',
    },
  },
};
for (const [slug, chang] of Object.entries(TRUNG_THEM)) {
  const l = (LUAT_LO_TRINH[slug] ??= {});
  for (const [c, trung] of Object.entries(chang)) l[c] = { ...l[c], trung: { ...l[c]?.trung, ...trung } };
}

export interface BuocTho { id: number; stageLabel: string; title: string }

export interface NhomLoTrinh {
  /** id bước trùng ⇒ id bước giữ lại. */
  ve: Map<number, number>;
  /** id bước ⇒ khoá nhóm chọn một. */
  nhom: Map<number, string>;
}

export function nhomLoTrinh(slug: string, buoc: readonly BuocTho[]): NhomLoTrinh {
  const ve = new Map<number, number>();
  const nhom = new Map<number, string>();
  const luat = LUAT_LO_TRINH[slug];
  if (!luat) return { ve, nhom };
  const idTheoKhoa = new Map(buoc.map((b) => [khoaBuoc(b.stageLabel, b.title), b.id]));
  for (const [chang, l] of Object.entries(luat)) {
    for (const [cu, giu] of Object.entries(l.trung ?? {})) {
      const a = idTheoKhoa.get(khoaBuoc(chang, cu)), b = idTheoKhoa.get(khoaBuoc(chang, giu));
      if (a !== undefined && b !== undefined) ve.set(a, b); // thiếu một vế (CSDL chưa seed kịp) ⇒ để nguyên cả hai
    }
    for (const t of l.chonMot ?? []) {
      const id = idTheoKhoa.get(khoaBuoc(chang, t));
      if (id !== undefined) nhom.set(id, chang);
    }
  }
  return { ve, nhom };
}

/** Quy dấu "đã xong" về bước giữ lại (khử lặp). */
export function quyXong(doneIds: Iterable<number>, ve: Map<number, number>): Set<number> {
  return new Set([...doneIds].map((id) => ve.get(id) ?? id));
}

/** Đếm bước hiện ra, cả nhóm chọn một = 1. `dat` = tập id thoả (đã xong / có bài học…). */
export function demBuoc(ids: readonly number[], n: NhomLoTrinh, dat?: ReadonlySet<number>): number {
  const khoa = new Set<string>();
  for (const id of ids) {
    if (n.ve.has(id) || (dat && !dat.has(id))) continue;
    khoa.add(n.nhom.get(id) ?? `#${id}`);
  }
  return khoa.size;
}
