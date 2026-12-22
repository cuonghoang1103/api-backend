/**
 * Tô khối mã có ngôn ngữ thật bằng Shiki, NGAY Ở MÁY CHỦ (trình duyệt không tải bộ tô nào).
 * Giao diện Shiki ở đây không phải màu: mỗi nhóm nghĩa mang một mã màu giả, đổi thẳng ra tám lớp `mau-*`
 * ⇒ nền sáng/tối do CSS lo và một màu giữ đúng một nghĩa ở lệnh, log lẫn mã.
 */
import type { HighlighterGeneric, BundledLanguage, BundledTheme, ThemeRegistration } from 'shiki';
import { logger } from '../../../utils/logger.js';
import { toMau, type Manh, type Mau } from './toMauLenh.js';

const GIA = { le: '#000001', ca: '#000002', gv: '#000003', tu: '#000004', ai: '#000005', xa: '#000006', ok: '#000007', nh: '#000008', doi: '#000009', thuong: '#00000A' } as const;
const NGUOC = new Map<string, Mau | 'doi'>(Object.entries(GIA).map(([k, v]) => [v, (k === 'thuong' ? '' : k) as Mau | 'doi']));

const GIAO_DIEN: ThemeRegistration = {
  name: 'mau-nghia',
  type: 'dark',
  fg: GIA.thuong,
  bg: '#000000',
  settings: [
    { settings: { foreground: GIA.thuong } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: GIA.nh } },
    { scope: ['string', 'constant.numeric', 'constant.language', 'constant.other.color', 'constant.character', 'string.regexp', 'keyword.other.unit', 'support.constant', 'string.unquoted.plain.out.yaml', 'markup.inline.raw'], settings: { foreground: GIA.gv } },
    { scope: ['keyword', 'storage', 'keyword.control', 'storage.type', 'storage.modifier', 'variable.language', 'keyword.operator.new', 'keyword.operator.expression', 'keyword.other', 'entity.other.attribute-name', 'support.type.property-name', 'entity.name.tag.yaml', 'constant.other.option', 'meta.object-literal.key', 'entity.name.function.decorator', 'punctuation.decorator', 'storage.type.annotation', 'punctuation.definition.annotation', 'variable.other.property.hcl', 'keyword.other.definition.ini', 'markup.heading', 'entity.name.section'], settings: { foreground: GIA.ca } },
    { scope: ['entity.name.function', 'support.function', 'entity.name.command', 'support.class', 'entity.name.type', 'entity.name.class', 'support.type', 'entity.name.tag', 'storage.type.java', 'storage.type.generic.java', 'storage.type.object.array.java', 'entity.other.inherited-class', 'keyword.other.special-method.dockerfile', 'support.class.component'], settings: { foreground: GIA.le } },
    { scope: ['support.type.primitive', 'storage.type.primitive', 'keyword.type'], settings: { foreground: GIA.ca } },
    { scope: ['string.unquoted.argument.shell'], settings: { foreground: GIA.doi } },
    { scope: ['constant.other.option.shell', 'constant.other.option.dash.shell'], settings: { foreground: GIA.ca } },
    { scope: ['markup.underline.link', 'string.other.link', 'meta.link'], settings: { foreground: GIA.tu } },
    { scope: ['markup.inserted', 'punctuation.definition.inserted'], settings: { foreground: GIA.ok } },
    { scope: ['markup.deleted', 'punctuation.definition.deleted', 'invalid'], settings: { foreground: GIA.xa } },
    { scope: ['meta.diff.header', 'meta.diff.range'], settings: { foreground: GIA.nh } },
    { scope: ['keyword.operator', 'punctuation', 'meta.brace', 'keyword.operator.assignment', 'keyword.operator.type.annotation'], settings: { foreground: GIA.thuong } },
    { scope: ['punctuation.definition.string', 'constant.character.escape'], settings: { foreground: GIA.gv } },
  ],
};

/** Tên ngôn ngữ trong nội dung bài ⇒ tên Shiki. Không có trong bảng ⇒ khối để cho bộ tô từng dòng. */
const TEN: Record<string, string> = {
  bash: 'bash', sh: 'bash', shell: 'bash', zsh: 'bash', js: 'javascript', javascript: 'javascript', mjs: 'javascript', jsx: 'jsx', ts: 'typescript',
  typescript: 'typescript', tsx: 'tsx', java: 'java', yaml: 'yaml', yml: 'yaml', sql: 'sql', plpgsql: 'sql', c: 'c', cpp: 'cpp', 'c++': 'cpp', json: 'json', jsonc: 'jsonc',
  html: 'html', python: 'python', py: 'python', hcl: 'hcl', terraform: 'hcl', css: 'css', scss: 'scss', xml: 'xml', markdown: 'markdown', md: 'markdown',
  powershell: 'powershell', ps1: 'powershell', dockerfile: 'docker', docker: 'docker', nginx: 'nginx', properties: 'properties', diff: 'diff', ini: 'ini', conf: 'ini',
  prisma: 'prisma', lua: 'lua', toml: 'toml', bicep: 'bicep', go: 'go', bat: 'bat', http: 'http', groovy: 'groovy', swift: 'swift', protobuf: 'proto', proto: 'proto',
  ruby: 'ruby', csharp: 'csharp', cs: 'csharp', php: 'php', rust: 'rust', kotlin: 'kotlin', graphql: 'graphql', solidity: 'solidity', makefile: 'makefile', make: 'makefile',
  dart: 'dart', r: 'r', matlab: 'matlab', scala: 'scala', asm: 'asm', verilog: 'verilog', latex: 'latex', tex: 'latex', razor: 'razor', vue: 'vue', svelte: 'svelte', cmake: 'cmake',
};
export const LA_SHELL = new Set(['bash', 'sh', 'shell', 'zsh', 'console', 'shell-session', 'terminal']);
export function tenShiki(ma: string): string | null {
  return TEN[ma.toLowerCase().replace(/^language-/, '')] ?? null;
}

type Bo = HighlighterGeneric<BundledLanguage, BundledTheme>;
let boHua: Promise<Bo> | null = null;
const daNap = new Set<string>();
const napHong = new Set<string>();

async function layBo(ngon: string): Promise<Bo | null> {
  if (napHong.has(ngon)) return null;
  boHua ??= import('shiki').then((m) => m.createHighlighter({ themes: [GIAO_DIEN], langs: [] }) as Promise<Bo>);
  try {
    const bo = await boHua;
    boSan = bo;
    if (!daNap.has(ngon)) { await bo.loadLanguage(ngon as BundledLanguage); daNap.add(ngon); }
    return bo;
  } catch (e) {
    // Một ngôn ngữ hỏng thì chỉ khối đó không màu; lỗi nạp cả bộ thì lần sau thử lại.
    logger.warn('[toMau] Shiki không nạp được', { ngon, loi: (e as Error).message });
    if (daNap.size) napHong.add(ngon); else boHua = null;
    return null;
  }
}

/** Nạp sẵn ngôn ngữ để `toMauKhoiNgay` dùng được. */
export async function napNgon(ds: Iterable<string>): Promise<void> {
  for (const ma of ds) { const n = tenShiki(ma); if (n) await layBo(n); }
}
let boSan: Bo | null = null;

/** Tô một khối. Trả null khi không tô được hoặc chữ ghép lại không khớp từng ký tự (thà không màu). */
export async function toMauKhoi(chu: string, ma: string, bietLenh?: ReadonlySet<string>): Promise<Manh[] | null> {
  const ngon = tenShiki(ma);
  if (!ngon || chu.length > 60_000) return null;
  const bo = await layBo(ngon);
  return bo ? toVoi(bo, chu, ngon, bietLenh) : null;
}
/** Như trên nhưng không chờ: chỉ dùng được ngôn ngữ đã nạp (`napNgon`). */
export function toMauKhoiNgay(chu: string, ma: string, bietLenh?: ReadonlySet<string>): Manh[] | null {
  const ngon = tenShiki(ma);
  return ngon && boSan && daNap.has(ngon) && chu.length <= 60_000 ? toVoi(boSan, chu, ngon, bietLenh) : null;
}

function toVoi(bo: Bo, chu: string, ngon: string, bietLenh?: ReadonlySet<string>): Manh[] | null {
  const dong = bo.codeToTokensBase(chu, { lang: ngon as BundledLanguage, theme: 'mau-nghia' as BundledTheme, tokenizeMaxLineLength: 2000 });
  const ra: Manh[] = [];
  const them = (v: Mau, t: string) => { const c = ra[ra.length - 1]; if (c && c.v === v) c.t += t; else if (t) ra.push({ v, t }); };
  dong.forEach((d, k) => {
    if (k) them('', '\n');
    for (const o of d) {
      const v = NGUOC.get((o.color ?? '').toUpperCase()) ?? '';
      if (v === 'doi') for (const m of toMau(o.content, 'chung', bietLenh)) them(m.v === 'le' ? '' : m.v, m.t);
      else them(o.content.trim() ? v : '', o.content);
    }
  });
  return ra.map((x) => x.t).join('') === chu ? ra : null;
}
