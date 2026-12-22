/**
 * Trạng thái của bước (22/12/2026), áp lên seed SAU khi gộp — không đổi chặng/tiêu đề nên id bước và dấu "đã xong" giữ nguyên.
 *
 *   KHOA_DANG_SOAN — khoá trên web mới có bài mở đầu: bước "Khoá X" thôi trỏ vào khoá như chỗ học, nói thẳng là đang soạn.
 *                    Soạn xong một khoá thì xoá slug khỏi đây rồi seed lại. (Kiểm bằng scripts/roadmap-do-hien-trang.mjs.)
 *   IT_DUNG        — công cụ đã ngừng, chỉ còn bảo trì hoặc chỉ gặp ở dự án cũ: chuyển sang nhánh tuỳ chọn kèm một câu nói rõ.
 */
import type { SeedNode, SeedResource, SeedRoadmap } from './roadmap.seed.js';

const off = (title: string, url: string): SeedResource => ({ type: 'official', title, url });

/** slug khoá ⇒ nguồn ngoài học tạm trong lúc khoá đang soạn. */
export const KHOA_DANG_SOAN: Readonly<Record<string, SeedResource[]>> = {
  'ai-agents': [off('Anthropic — Building effective agents', 'https://www.anthropic.com/engineering/building-effective-agents'), off('Hugging Face — AI Agents Course', 'https://huggingface.co/learn/agents-course/unit0/introduction')],
  'ai-coding': [off('Claude Code — Best practices', 'https://code.claude.com/docs/en/best-practices')],
  'applied-cryptography': [off('Crypto 101 (sách miễn phí)', 'https://www.crypto101.io/'), off('OWASP — Cryptographic Storage Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html')],
  'blockchain-fundamentals': [off('Ethereum — Developer documentation', 'https://ethereum.org/developers/docs/')],
  'cloud-container-security': [off('Kubernetes — Security', 'https://kubernetes.io/docs/concepts/security/'), off('OWASP — Docker Security Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html')],
  'data-engineering': [off('Data Engineering Zoomcamp (khoá miễn phí)', 'https://github.com/DataTalksClub/data-engineering-zoomcamp')],
  'deep-learning': [off('Dive into Deep Learning (sách mở)', 'https://d2l.ai/'), off('PyTorch — Learn the Basics', 'https://docs.pytorch.org/tutorials/beginner/basics/intro.html')],
  'distributed-systems': [off('MIT 6.5840 — Distributed Systems', 'https://pdos.csail.mit.edu/6.824/'), off('Microsoft — Cloud design patterns', 'https://learn.microsoft.com/en-us/azure/architecture/patterns/')],
  'fastapi': [off('FastAPI — Tutorial', 'https://fastapi.tiangolo.com/tutorial/')],
  'machine-learning': [off('Google — Machine Learning Crash Course', 'https://developers.google.com/machine-learning/crash-course'), off('scikit-learn — User guide', 'https://scikit-learn.org/stable/user_guide.html')],
  'math-for-ml': [off('Mathematics for Machine Learning (sách mở)', 'https://mml-book.github.io/')],
  'mlops-llmops': [off('Made With ML', 'https://madewithml.com/')],
  'network-security': [off('NIST SP 800-207 — Zero Trust Architecture', 'https://csrc.nist.gov/pubs/sp/800/207/final')],
  'privacy-data-law': [],
  'python': [off('Python — Tutorial chính thức', 'https://docs.python.org/3/tutorial/')],
  'rag-vector-search': [off('pgvector', 'https://github.com/pgvector/pgvector'), off('Anthropic — Contextual Retrieval', 'https://www.anthropic.com/engineering/contextual-retrieval')],
  'smart-contracts-solidity': [off('Solidity — Documentation', 'https://docs.soliditylang.org/en/latest/'), off('Foundry Book', 'https://getfoundry.sh/')],
  'spark-lakehouse': [off('Apache Spark — SQL guide', 'https://spark.apache.org/docs/latest/sql-programming-guide.html')],
  'statistics-data-science': [off('OpenIntro Statistics (sách mở)', 'https://www.openintro.org/book/os/'), off('Seeing Theory', 'https://seeing-theory.brown.edu/')],
};

const CU = 'Công cụ cũ — biết là đủ';
/** slug lộ trình ⇒ { tiêu đề bước: ghi chú hiện ở dòng phụ }. */
export const IT_DUNG: Record<string, Record<string, string>> = {
  qa: {
    'Zombie.js': CU, HTMLUnit: 'Ít dùng — ưu tiên Playwright', RunScope: 'Đã đổi tên thành BlazeMeter API Monitoring', Jasmine: 'Ít dùng — ưu tiên Vitest / Jest',
    'Travis CI': 'Ít dùng — ưu tiên GitHub Actions', 'Nightwatch.js': 'Ít dùng — ưu tiên Playwright', Vegeta: 'Tuỳ chọn — học k6 trước',
    'Gmail Tester': 'Tuỳ chọn', Mailinator: 'Tuỳ chọn', Delphix: 'Chỉ gặp ở doanh nghiệp lớn',
  },
  python: { 'tox / nose': 'nose đã ngừng — dùng pytest', Pyramid: 'Ít dùng — học FastAPI / Django trước' },
  blockchain: { 'Truffle / Brownie': 'Đã ngừng phát triển — dùng Foundry / Hardhat', Truffle: 'Đã ngừng phát triển — dùng Foundry / Hardhat' },
  docker: { 'Docker Swarm: Orchestration': 'Tuỳ chọn — đi làm thường gặp Kubernetes', 'Docker Swarm — Multi-node trong 5 phút': 'Tuỳ chọn — đi làm thường gặp Kubernetes' },
  backend: { RethinkDB: CU },
  ios: {
    CocoaPods: 'Chỉ còn bảo trì — ưu tiên Swift Package Manager', Carthage: 'Ít dùng — ưu tiên Swift Package Manager',
    'RxSwift: Observables & Observers': 'Dự án cũ — ưu tiên async/await, Combine', 'RxSwift: Subjects': 'Dự án cũ', 'RxSwift: Operators': 'Dự án cũ',
    'RxSwift: Schedulers': 'Dự án cũ', 'RxSwift & MVVM': 'Dự án cũ', 'Objective-C cơ bản': 'Chỉ cần khi bảo trì dự án cũ',
    'Tương tác Swift và Objective-C': 'Chỉ cần khi bảo trì dự án cũ',
  },
};

const DANG_SOAN = 'Khoá này trên web mới có bài mở đầu, phần còn lại đang soạn. Trong lúc chờ, học bằng các bài và nguồn ở ngay bước này.';

function mot(slug: string, n: SeedNode): SeedNode {
  const cu = IT_DUNG[slug]?.[n.title];
  if (cu) return { ...n, kind: 'alternative', side: n.side ?? 'right', subtitle: cu };
  if (n.link?.type === 'course' && KHOA_DANG_SOAN[n.link.ref]) {
    const { link: _bo, ...con } = n;
    const daCo = new Set((n.resources ?? []).map((r) => r.url));
    const resources = [...(n.resources ?? []), ...KHOA_DANG_SOAN[n.link.ref].filter((r) => !daCo.has(r.url))];
    if (!n.title.startsWith('Khoá ')) return con;
    return { ...con, resources, subtitle: `${n.subtitle ? `${n.subtitle} · ` : ''}khoá đang soạn`, description: `${n.description ?? ''} ${DANG_SOAN}`.trim() };
  }
  return n;
}

export function ganTrangThai(ds: SeedRoadmap[]): SeedRoadmap[] {
  return ds.map((r) => ({ ...r, stages: r.stages.map((s) => ({ ...s, nodes: s.nodes.map((n) => mot(r.slug, n)) })) }));
}
