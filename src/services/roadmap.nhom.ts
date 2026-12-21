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
