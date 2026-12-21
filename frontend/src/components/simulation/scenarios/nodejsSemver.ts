/**
 * Node.js · Bài 4.2 — Semver và lockfile.
 *
 * Giáo trình gọi đây là "nguồn gốc phổ biến nhất của câu *máy tôi chạy được
 * mà*". Không phải phép màu, cũng không phải xui — nó là một ký hiệu khoảng
 * phiên bản trong `package.json` mà hầu hết mọi người chưa đọc kỹ.
 *
 * Số liệu lấy nguyên từ bài (npm view thật — ẢNH CHỤP registry lúc soạn bài,
 * khi 4.22.2 là bản 4.x mới nhất; kiểm lại 21/12/2026 thì đã có 4.22.3):
 *   ^4.18.0 → 4.22.2   (minor ĐƯỢC nhích: 4.18 → 4.22)
 *   ~4.18.0 → 4.18.3   (chỉ patch)
 *    4.18.0 → 4.18.0   (đúng một bản)
 *
 * Và thí nghiệm hai người: `npm ci` cho 4.18.0, còn xoá lockfile rồi
 * `npm install` cho 4.22.2 — không ai sửa `package.json`, cả hai đều tuân
 * thủ nó hoàn hảo, mà hai máy chạy hai bản mã khác nhau.
 */

import { GitBranch } from 'lucide-react';
import type { PanelOp, PanelSpec } from '../panels';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

/* ── Mã nguồn ────────────────────────────────────────────────── */

const RANGE_CODE = [
  '// package.json',
  '"dependencies": {',
  '  "express": "^4.18.0"   // dấu mũ ^ — mặc định của npm',
  '}',
  '',
  '$ npm view "express@^4.18.0" version',
  '$ npm view "express@~4.18.0" version',
  '$ npm view "express@4.18.0"  version',
  '',
  '# view chỉ TRA registry, không cài gì',
];

const LOCK_CODE = [
  '// package.json  → "express": "^4.18.0"',
  '// package-lock.json ghim  4.18.0',
  '',
  '# Đồng nghiệp clone repo rồi:',
  '$ npm ci',
  '',
  '# Người khác lỡ tay (máy sạch):',
  '$ rm -rf node_modules package-lock.json',
  '$ npm install',
];

/* ── Bố cục ──────────────────────────────────────────────────── */

const panels = (opts: ScenarioOptions): PanelSpec[] => [
  {
    id: 'code',
    kind: 'code',
    title: { vi: 'Yêu cầu phiên bản', en: 'The version requirement' },
    x: 0,
    y: 0,
    w: 452,
    h: 262,
    lines: opts.demo === 'lock' ? LOCK_CODE : RANGE_CODE,
  },
  {
    id: 'resolve',
    kind: 'table',
    title: { vi: 'Khoảng phiên bản thật sự cho phép gì', en: 'What each range really allows' },
    x: 0,
    y: 274,
    w: 452,
    h: 286,
    accent: '#f59e0b',
    columns: [
      { key: 'r', label: 'viết trong package.json', flex: 1.1 },
      { key: 'g', label: 'bản cao nhất khớp', flex: 1 },
    ],
  },
  {
    id: 'tree',
    kind: 'tree',
    title: { vi: 'Cây phụ thuộc thật sự cài về', en: 'The dependency tree actually installed' },
    hint: { vi: 'package.json chỉ khai 1 dòng', en: 'package.json declares one line' },
    x: 464,
    y: 0,
    w: 536,
    h: 340,
    accent: '#34d399',
  },
  {
    id: 'out',
    kind: 'log',
    title: { vi: 'Kết quả', en: 'Result' },
    x: 464,
    y: 352,
    w: 536,
    h: 208,
    accent: '#34d399',
    maxLines: 5,
  },
];

/* ── Tiện ích ────────────────────────────────────────────────── */

const lines = (v: number[]): PanelOp => ({ p: 'code', op: 'lines', value: v });
const out = (label: string, tone: 'ok' | 'warn' | 'err' | 'muted' = 'ok'): PanelOp => ({ p: 'out', op: 'push', item: { label, tone } });
const row = (id: string, a: string, b: string, tone: 'ok' | 'warn' | 'err'): PanelOp => ({
  p: 'resolve',
  op: 'push',
  item: { id, label: a, cells: [a, b], tone },
});
const node = (id: string, label: string, depth: number, sub?: string, badge?: string, tone: 'ok' | 'warn' | 'err' | 'muted' | 'info' = 'ok'): PanelOp => ({
  p: 'tree',
  op: 'push',
  item: { id, label, depth, sub, badge, tone },
});

type Push = (id: string, title: I18nText, detail: I18nText, duration: number, ops: PanelOp[], extra?: Partial<SimStep>) => void;

function collector(): { steps: SimStep[]; push: Push } {
  const steps: SimStep[] = [];
  const push: Push = (id, title, detail, duration, ops, extra = {}) => {
    steps.push({ id, title, detail, kind: 'INTERNAL', duration, ops, ...extra });
  };
  return { steps, push };
}

/* ────────────────────────────────────────────────────────────
   A — BA KÝ HIỆU KHOẢNG
   ──────────────────────────────────────────────────────────── */

function buildRanges(): SimStep[] {
  const { steps, push } = collector();

  push(
    'read',
    { vi: 'Đọc một số phiên bản: 4 . 18 . 2', en: 'Reading a version number: 4 . 18 . 2' },
    {
      vi: 'Theo quy ước SemVer (Semantic Versioning): MAJOR tăng khi có thay đổi phá vỡ — mã của bạn có thể ngừng chạy. MINOR là tính năng mới, tương thích ngược. PATCH chỉ sửa lỗi. Ba con số, ba mức hứa hẹn — là lời hứa của tác giả gói, không phải bảo đảm kỹ thuật.',
      en: 'By the SemVer (Semantic Versioning) convention: a MAJOR bump means breaking changes — your code may stop working. MINOR means new features, backward compatible. PATCH is bug fixes only. Three numbers, three promises — made by the package author, not technically guaranteed.',
    },
    2300,
    [
      lines([1, 2, 3, 4]),
      node('n0', 'express', 0, '4.18.2', 'MAJOR . MINOR . PATCH', 'info'),
    ],
    { sfx: 'click' }
  );

  push(
    'caret',
    { vi: '^4.18.0 → cao nhất khớp: 4.22.2', en: '^4.18.0 → highest match: 4.22.2' },
    {
      vi: 'Dấu mũ `^` là tiền tố MẶC ĐỊNH npm thêm khi lưu gói vào package.json (cấu hình `save-prefix`, đổi được). Với bản ≥ 1.0.0 nó nghĩa là ">= 4.18.0 và < 5.0.0": cả MINOR lẫn PATCH đều được nhích. `npm view` với một khoảng chỉ TRA registry và in MỌI bản khớp, mỗi dòng một bản — lúc soạn bài là 14 bản, cao nhất 4.22.2 (ngày 21/12/2026 đã có 4.22.3). Không có lockfile thì `npm install` thường chọn bản cao nhất khớp. Lưu ý: với 0.x, `^0.2.3` chỉ cho nhích patch; bản prerelease (`-beta`…) có luật riêng.',
      en: 'The caret `^` is the DEFAULT prefix npm adds when saving a package to package.json (the `save-prefix` setting, configurable). For versions ≥ 1.0.0 it means ">= 4.18.0 and < 5.0.0": both MINOR and PATCH may move. `npm view` with a range only QUERIES the registry and prints EVERY matching version, one per line — 14 when the lesson was written, highest 4.22.2 (by 21 Dec 2026 there is 4.22.3). Without a lockfile, `npm install` usually picks the highest match. Note: for 0.x, `^0.2.3` only allows patch moves; prerelease versions (`-beta`…) have their own rules.',
    },
    2600,
    [
      lines([6]),
      row('r1', '^4.18.0', '4.22.2   (+4 minor)', 'warn'),
      out("express@4.18.0 '4.18.0'   … 14 dòng …", 'muted'),
      out("express@4.22.2 '4.22.2'   ← cao nhất", 'warn'),
    ],
    { sfx: 'ping' }
  );

  push(
    'tilde',
    { vi: '~4.18.0 → cao nhất khớp: 4.18.3', en: '~4.18.0 → highest match: 4.18.3' },
    {
      vi: 'Dấu ngã chỉ cho PATCH nhích: ">= 4.18.0 và < 4.19.0", tức mọi bản 4.18.x. `npm view` liệt kê 4 bản, 4.18.0 tới 4.18.3. Chặt hơn hẳn dấu mũ — nhiều đội chọn nó khi muốn nhận bản vá mà chưa muốn nhận tính năng mới.',
      en: 'The tilde only lets PATCH move: ">= 4.18.0 and < 4.19.0", i.e. any 4.18.x. `npm view` lists 4 versions, 4.18.0 to 4.18.3. Much tighter than the caret — teams pick it when they want fixes but not new features yet.',
    },
    2400,
    [lines([7]), row('r2', '~4.18.0', '4.18.3   (chỉ patch)', 'ok'), out("express@4.18.3 '4.18.3'   ← cao nhất (4 dòng)")],
    { sfx: 'ping' }
  );

  push(
    'exact',
    { vi: '4.18.0 → nhận đúng 4.18.0', en: '4.18.0 → resolves to exactly 4.18.0' },
    {
      vi: 'Không ký hiệu nào nghĩa là đúng bản đó (`npm view` in đúng một dòng `4.18.0`). Nghe an toàn nhất, nhưng bản vá bảo mật không tự về — bạn phải tự nâng. Và nó chỉ ghim phụ thuộc TRỰC TIẾP: bên trong express vẫn khai các khoảng, nên không có lockfile thì cây bên dưới vẫn có thể đổi.',
      en: 'No symbol means exactly that version (`npm view` prints the single line `4.18.0`). It sounds safest, but security patches never arrive on their own — you must bump it yourself. And it only pins the DIRECT dependency: express itself still declares ranges, so without a lockfile the tree underneath can still change.',
    },
    2400,
    [lines([8]), row('r3', '4.18.0', '4.18.0   (đúng một bản)', 'ok'), out('4.18.0   ← một dòng duy nhất')],
    { sfx: 'blip' }
  );

  push(
    'tree',
    { vi: 'Một dòng khai báo, cả một cây được cài', en: 'One declared line, a whole tree installed' },
    {
      vi: '`package.json` chỉ khai `express` — phụ thuộc TRỰC TIẾP (direct). Nhưng express kéo theo phụ thuộc của nó, và chúng lại kéo theo phụ thuộc của chúng — phụ thuộc BẮC CẦU (transitive). `package.json` của bạn KHÔNG nói gì về các tầng dưới, mà chúng thường chiếm phần lớn số gói được cài. Khoảng ở mỗi nút lấy từ package.json của express 4.22.2 trên registry; số phiên bản tầng dưới ghi dạng `x` vì nó tuỳ thời điểm cài.',
      en: 'The `package.json` declares only `express` — a DIRECT dependency. But express pulls its own dependencies, and those pull theirs — TRANSITIVE dependencies. Your `package.json` says NOTHING about the deeper layers, and they are usually most of the packages installed. The ranges on each node come from express 4.22.2’s package.json on the registry; deeper versions are written as `x` because they depend on when you install.',
    },
    2800,
    [
      // Dọn node "giải phẫu số phiên bản" của bước đầu: để lại thì cạnh cây
      // thật có hai dòng express với hai số khác nhau, gây hiểu nhầm.
      { p: 'tree', op: 'clear' },
      node('t0', 'my-app', 0, 'package.json', '1 dòng khai báo', 'info'),
      node('t1', 'express', 1, '4.22.2', '^4.18.0', 'warn'),
      node('t2', 'body-parser', 2, '1.20.x', '~1.20.5', 'muted'),
      node('t3', 'bytes', 3, '3.1.x', '~3.1.2', 'muted'),
      node('t4', 'qs', 2, '6.15.x', '~6.15.1', 'muted'),
      node('t5', 'send', 2, '0.19.x', '~0.19.0', 'muted'),
    ],
    {
      sfx: 'stream',
      teachingNote: {
        vi: 'Hỏi lớp: trong cây này, bao nhiêu dòng do BẠN viết ra trong package.json?',
        en: 'Ask the class: how many of these lines did YOU write in package.json?',
      },
    }
  );

  push(
    'verdict',
    { vi: 'Đây là lý do lockfile tồn tại', en: 'This is why the lockfile exists' },
    {
      vi: '`package.json` khai báo KHOẢNG cho phụ thuộc trực tiếp; `package-lock.json` ghi lại CÂY ĐÃ GIẢI: phiên bản chính xác của mọi gói — kể cả phụ thuộc bắc cầu — kèm nơi tải (`resolved`) và, với gói tải từ registry, mã băm toàn vẹn `integrity` (sha512) để phát hiện tệp tải về bị sửa. Gói từ git ghi commit sha; gói dạng link thì không có mã băm. Chọn "npm ci hay npm install" để xem chuyện gì xảy ra khi thiếu nó.',
      en: '`package.json` declares RANGES for direct dependencies; `package-lock.json` records the RESOLVED TREE: the exact version of every package — transitive ones included — plus where it came from (`resolved`) and, for registry packages, an `integrity` hash (sha512) that detects a tampered download. Git dependencies record a commit sha; link dependencies have no hash. Pick "npm ci or npm install" to see what happens without it.',
    },
    2700,
    [lines([])],
    { sfx: 'lock' }
  );

  return steps;
}

/* ────────────────────────────────────────────────────────────
   B — npm ci HAY npm install
   ──────────────────────────────────────────────────────────── */

function buildLock(): SimStep[] {
  const { steps, push } = collector();

  push(
    'setup',
    { vi: 'Một dự án tạo từ hồi 4.18.0 còn mới', en: 'A project created back when 4.18.0 was current' },
    {
      vi: '`package.json` ghi `^4.18.0`, còn lockfile ghim đúng `4.18.0`. Cả hai đều đúng và không mâu thuẫn — lockfile chỉ đang chọn MỘT điểm bên trong khoảng mà package.json cho phép.',
      en: 'The `package.json` says `^4.18.0`, and the lockfile pins exactly `4.18.0`. Both are correct and consistent — the lockfile is simply picking ONE point inside the range package.json permits.',
    },
    2400,
    [
      lines([1, 2]),
      node('a0', 'package.json', 0, '"express": "^4.18.0"', 'khoảng', 'info'),
      node('a1', 'package-lock.json', 0, 'express 4.18.0', 'ghim', 'ok'),
    ],
    { sfx: 'click' }
  );

  push(
    'ci',
    { vi: 'npm ci — cài ĐÚNG lockfile', en: 'npm ci — installs EXACTLY the lockfile' },
    {
      vi: '`npm ci` BẮT BUỘC có `package-lock.json`; nó tự xoá `node_modules` đang có, cài đúng cây trong lockfile, không bao giờ ghi lại lockfile, và BÁO LỖI nếu package.json với lockfile lệch nhau (thay vì âm thầm sửa). Đồng nghiệp nhận express 4.18.0 như cả đội — với điều kiện dùng cùng cờ/cấu hình đã tạo lockfile (ví dụ `--legacy-peer-deps`); gói tuỳ chọn theo hệ điều hành và script cài đặt vẫn có thể khác giữa các máy.',
      en: '`npm ci` REQUIRES a `package-lock.json`; it removes any existing `node_modules`, installs exactly the locked tree, never writes the lockfile, and FAILS if package.json and the lockfile disagree (instead of quietly fixing it). The colleague gets express 4.18.0 like the rest of the team — provided they use the same flags/config that produced the lockfile (e.g. `--legacy-peer-deps`); OS-specific optional packages and install scripts can still differ between machines.',
    },
    2600,
    [
      lines([4, 5]),
      node('b1', 'express', 1, '4.18.0', '✅ khớp lockfile', 'ok'),
      row('c1', 'npm ci', '4.18.0  ✅', 'ok'),
      out('nhận được: 4.18.0   ✅ khớp lockfile của đội', 'ok'),
    ],
    { sfx: 'success' }
  );

  push(
    'install',
    { vi: 'Xoá lockfile (máy sạch) rồi npm install — nhận 4.22.2', en: 'Delete the lockfile (clean machine), npm install — gets 4.22.2' },
    {
      vi: 'Giả định máy sạch: xoá cả lockfile lẫn `node_modules` (nếu còn `node_modules`, npm có thể giữ 4.18.0 đang cài vì nó vẫn thoả khoảng). Không có lockfile, npm phải GIẢI lại khoảng `^4.18.0` từ registry, và lúc soạn bài khoảng đó dẫn tới 4.22.2 (21/12/2026 sẽ là 4.22.3). Không ai sửa `package.json`. Cả hai lệnh đều tuân thủ nó.',
      en: 'Assume a clean machine: both the lockfile and `node_modules` are deleted (with `node_modules` still there, npm may keep the installed 4.18.0 since it still satisfies the range). With no lockfile, npm must RESOLVE `^4.18.0` against the registry, and when the lesson was written that led to 4.22.2 (on 21 Dec 2026 it would be 4.22.3). Nobody edited `package.json`. Both commands obeyed it.',
    },
    2800,
    [
      lines([7, 8, 9]),
      node('b2', 'express', 1, '4.22.2', '⚠️ nhanh hơn 4 minor', 'warn'),
      row('c2', 'rm lock + node_modules, npm install', '4.22.2  ⚠️', 'err'),
      out('nhận được: 4.22.2   ⚠️ nhanh hơn cả đội 4 bản minor', 'err'),
    ],
    {
      sfx: 'buzz',
      teachingNote: {
        vi: 'Đây chính là câu "máy tôi chạy được mà" — và không ai làm gì sai cả.',
        en: 'This is "but it works on my machine" — and nobody did anything wrong.',
      },
    }
  );

  push(
    'diverged',
    { vi: 'Hai máy, hai bản mã, không ai làm sai', en: 'Two machines, two builds, nobody at fault' },
    {
      vi: 'Và bất kỳ lỗi nào chỉ xuất hiện trên MỘT trong hai máy sẽ khiến cả nhóm bối rối cho tới khi có người nghĩ tới việc so phiên bản. Chỗ khác nhau cũng không chỉ ở express: cả cây bắc cầu bên dưới được giải lại, nên thủ phạm có thể nằm ở một gói không ai khai trực tiếp. So nhanh bằng `npm ls <tên gói>` trên hai máy.',
      en: 'And any bug that appears on just ONE of them will baffle the team until somebody thinks to compare versions. The difference is not only express either: the whole transitive tree is re-resolved, so the culprit can be a package nobody declared directly. Compare quickly with `npm ls <package>` on both machines.',
    },
    2700,
    [
      node('d1', 'lỗi chỉ có ở máy B (giả định)', 1, 'ví dụ: một gói bắc cầu đổi hành vi', undefined, 'err'),
    ],
    { sfx: 'error' }
  );

  push(
    'verdict',
    { vi: 'Gợi ý: npm ci cho CI/Docker và khi chỉ cần chạy dự án', en: 'Guideline: npm ci for CI/Docker and when you just need the project running' },
    {
      vi: 'CI và Docker thường dùng `npm ci`: cài đúng lockfile, lệch thì báo lỗi thay vì âm thầm đổi. Trên máy dev nó cũng hợp khi chỉ muốn dự án chạy — nhưng nhớ nó XOÁ `node_modules` đang có rồi cài lại từ đầu, nên có thể chậm hơn `npm install` khi `node_modules` đã gần đúng; trên máy sạch thì thường nhanh vì bỏ bước giải khoảng. `npm install` để dành cho lúc thêm hoặc nâng gói — rồi commit lockfile ngay sau đó.',
      en: 'CI and Docker usually use `npm ci`: install exactly the lockfile, fail on a mismatch instead of quietly changing it. On a dev machine it also fits when you just want the project running — but remember it DELETES the existing `node_modules` and reinstalls from scratch, so it can be slower than `npm install` when `node_modules` is nearly right; on a clean machine it is usually fast because it skips resolution. Save `npm install` for adding or upgrading a package — and commit the lockfile right after.',
    },
    2900,
    [lines([])],
    { sfx: 'lock' }
  );

  return steps;
}

/* ── Kịch bản ────────────────────────────────────────────────── */

export const nodejsSemverScenario: Scenario = {
  id: 'nodejs-semver',
  name: { vi: 'Semver và lockfile', en: 'Semver and the lockfile' },
  tagline: {
    vi: 'Cùng một package.json, hai người cài ra hai phiên bản khác nhau — 4.18.0 (theo lockfile) và 4.22.2 (máy sạch, không lockfile) — mà cả hai đều tuân thủ nó. Một nguồn gốc phổ biến của câu "máy tôi chạy được mà".',
    en: 'The same package.json, two people, two different versions installed — 4.18.0 (from the lockfile) and 4.22.2 (clean machine, no lockfile) — and both obeyed it. A common source of "but it works on my machine".',
  },
  icon: GitBranch,
  accent: '#f59e0b',
  group: 'nodejs',
  keywords: ['semver', 'phien ban', 'lockfile', 'package-lock.json', 'npm ci', 'npm install', 'npm view', 'caret', 'dau mu', 'tilde', 'dau nga', 'phu thuoc bac cau', 'transitive', 'integrity'],
  flowLabels: {
    INTERNAL: { vi: 'Bước giải phiên bản', en: 'Version-resolution step' },
  },
  references: [
    {
      title: 'npm ci',
      url: 'https://docs.npmjs.com/cli/v12/commands/npm-ci',
      kind: 'official',
      note: { vi: 'npm CLI v12.2.3: cần lockfile, lệch thì lỗi, xoá node_modules, không ghi lock', en: 'npm CLI v12.2.3: needs a lockfile, errors on mismatch, removes node_modules, never writes the lock' },
    },
    {
      title: 'npm view',
      url: 'https://docs.npmjs.com/cli/v12/commands/npm-view',
      kind: 'official',
      note: { vi: 'Khoảng phiên bản ⇒ in mọi bản khớp', en: 'A range prints every matching version' },
    },
    {
      title: 'package-lock.json',
      url: 'https://docs.npmjs.com/cli/v12/configuring-npm/package-lock-json',
      kind: 'official',
      note: { vi: 'Trường version / resolved / integrity', en: 'The version / resolved / integrity fields' },
    },
    {
      title: 'node-semver — Caret & Tilde ranges',
      url: 'https://github.com/npm/node-semver#advanced-range-syntax',
      kind: 'official',
      note: { vi: 'Luật ^ với 0.x và prerelease', en: 'Caret rules for 0.x and prereleases' },
    },
  ],
  lesson: {
    course: 'nodejs',
    code: '4.2',
    slug: 'nodejs-4-2-semver-lockfile',
    title: { vi: 'Semver và lockfile', en: 'Semver and the lockfile' },
  },
  nodes: [],
  edges: [],
  panels,
  options: [
    {
      id: 'demo',
      label: { vi: 'Thí nghiệm', en: 'Experiment' },
      defaultValue: 'ranges',
      choices: [
        {
          value: 'ranges',
          label: 'Ba ký hiệu khoảng',
          fullLabel: '^ so với ~ so với đúng bản',
          color: '#f59e0b',
          hint: { vi: 'dấu mũ ^ rộng hơn bạn tưởng', en: 'the caret is wider than you think' },
        },
        {
          value: 'lock',
          label: 'npm ci hay npm install',
          fullLabel: 'Hai người, hai phiên bản',
          color: '#f43f5e',
          hint: { vi: '4.18.0 so với 4.22.2, không ai sai', en: '4.18.0 vs 4.22.2, nobody at fault' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] => (opts.demo === 'lock' ? buildLock() : buildRanges()),
};
