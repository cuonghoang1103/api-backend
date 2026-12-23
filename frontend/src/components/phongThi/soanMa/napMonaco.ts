'use client';

/**
 * Trình soạn mã của phòng thi: lõi Monaco (chính là phần soạn thảo của VS Code) nạp từ gói của web, chỉ khi mở một câu gõ mã.
 * JavaScript, TypeScript, JSON, HTML, CSS có kiểm lỗi, gợi ý và định dạng của chính Monaco. Java, C, C#, Python, SQL dùng tô màu của
 * Monaco cộng với gợi ý và đoạn mẫu của Code Lab (goiY.ts), kiểm ngoặc và chuỗi, căn lề theo ngoặc.
 */
import type * as Monaco from 'monaco-editor';
import { layGoiY } from '@/components/code-lab/editor/goiY';
import { hoNgon } from '@/components/code-lab/editor/soanLogic';
import { canLe, loiNgoac } from './nguPhap';

export type Mo = typeof Monaco;
let dang: Promise<Mo> | null = null;

/** Đuôi tệp ⇒ tên ngôn ngữ của Monaco. */
export function ngonNguTep(ten: string, macDinh?: string | null): string {
  const d = ten.toLowerCase().split('.').pop() ?? '';
  const m: Record<string, string> = { js: 'javascript', jsx: 'javascript', mjs: 'javascript', cjs: 'javascript', ts: 'typescript', tsx: 'typescript', json: 'json', html: 'html', css: 'css', java: 'java', c: 'c', h: 'c', cpp: 'cpp', cs: 'csharp', py: 'python', sql: 'sql', sh: 'shell', yml: 'yaml', yaml: 'yaml', md: 'markdown', xml: 'xml' };
  if (/^dockerfile$/i.test(ten)) return 'dockerfile';
  const k: Record<string, string> = { bash: 'shell', tsx: 'typescript', jsx: 'javascript', nginx: 'ini', prisma: 'plaintext' };
  return m[d] ?? (macDinh ? k[macDinh] ?? macDinh : 'plaintext');
}

/** Ngôn ngữ Monaco chỉ tô màu: thêm gợi ý, đoạn mẫu, căn lề. */
const CHI_TO_MAU = ['java', 'c', 'cpp', 'csharp', 'python', 'sql'];
const CO_NGOAC = ['java', 'c', 'cpp', 'csharp'];

const TU_C = 'int char float double void long short unsigned struct typedef enum union static const return if else for while do switch case break continue default sizeof NULL include define printf scanf fgets fputs getchar putchar malloc calloc realloc free strlen strcpy strncpy strcmp strcat strchr strstr strtok sprintf sscanf fopen fclose fscanf fprintf fread fwrite atoi atof qsort toupper tolower isdigit isalpha isspace stdio stdlib string math ctype'.split(' ');

function themNgonNgu(m: Mo) {
  const K = m.languages.CompletionItemKind; const chen = m.languages.CompletionItemInsertTextRule.InsertAsSnippet;
  const loai = { 'tu-khoa': K.Keyword, ham: K.Function, 'thanh-vien': K.Method, 'doan-mau': K.Snippet, 'trong-tep': K.Text } as const;
  const themMau: Record<string, Array<[string, string, string]>> = {
    java: [['main', 'public static void main', 'public static void main(String[] args) {\n\t$0\n}'], ['sout', 'System.out.println', 'System.out.println($0);'], ['fori', 'for (int i = 0; …)', 'for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n\t$0\n}'], ['trycatch', 'try … catch', 'try {\n\t$1\n} catch (${2:Exception} e) {\n\t$0\n}']],
    c: [['main', 'int main(void)', '#include <stdio.h>\n\nint main(void) {\n\t$0\n\treturn 0;\n}'], ['printf', 'printf("…\\n")', 'printf("$1\\n"$0);'], ['scanf', 'scanf("%d", &x)', 'scanf("%${1:d}", &${2:x});'], ['fori', 'for (int i = 0; …)', 'for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n\t$0\n}'], ['struct', 'typedef struct', 'typedef struct {\n\t$0\n} ${1:Name};']],
    csharp: [['main', 'static void Main', 'static void Main(string[] args)\n{\n\t$0\n}'], ['cw', 'Console.WriteLine', 'Console.WriteLine($0);'], ['prop', 'auto property', 'public ${1:string} ${2:Name} { get; set; }']],
    javascript: [['log', 'console.log', 'console.log($0);'], ['fn', 'arrow function', 'const ${1:name} = (${2}) => {\n\t$0\n};'], ['rfc', 'React component', 'export default function ${1:Component}() {\n\treturn (\n\t\t<div>$0</div>\n\t);\n}'], ['useState', 'const [x, setX] = useState', 'const [${1:value}, set${2:Value}] = useState(${3});'], ['route', 'Express route', "router.${1:get}('/${2}', async (req, res) => {\n\t$0\n});"]],
  };
  themMau.typescript = themMau.javascript; themMau.cpp = themMau.c;
  for (const n of [...CHI_TO_MAU, 'javascript', 'typescript']) {
    m.languages.registerCompletionItemProvider(n, {
      triggerCharacters: CHI_TO_MAU.includes(n) ? ['.'] : [],
      provideCompletionItems(model, pos) {
        const w = model.getWordUntilPosition(pos);
        const range = { startLineNumber: pos.lineNumber, endLineNumber: pos.lineNumber, startColumn: w.startColumn, endColumn: w.endColumn };
        const mau = (themMau[n] ?? []).map(([label, detail, insertText]) => ({ label, detail, insertText, insertTextRules: chen, kind: K.Snippet, range, sortText: `0${label}` }));
        if (!CHI_TO_MAU.includes(n)) return { suggestions: mau };
        const ho = hoNgon('', n);
        const kq = layGoiY(model.getValue(), model.getOffsetAt(pos), ho, true, 60);
        const co = new Set(mau.map((x) => x.label));
        const tuC = n === 'c' || n === 'cpp' ? TU_C.map((x) => ({ label: x, kind: /^[a-z]+$/.test(x) && x.length > 6 ? K.Function : K.Keyword, insertText: x, range, sortText: `2${x}` })) : [];
        return { suggestions: [...mau, ...tuC, ...(kq?.muc ?? []).filter((x) => !co.has(x.nhan) && x.loai !== 'doan-mau').map((x) => ({ label: x.nhan, kind: loai[x.loai], insertText: x.chen.replace(/\$(?!0)/g, '\\$'), insertTextRules: chen, detail: x.chiTiet, range, sortText: `1${x.nhan}` }))] };
      },
    });
  }
  for (const n of CO_NGOAC) m.languages.registerDocumentFormattingEditProvider(n, { provideDocumentFormattingEdits: (model, o) => [{ range: model.getFullModelRange(), text: canLe(model.getValue(), o.tabSize) }] });
  const ts = (m.languages as unknown as { typescript?: { javascriptDefaults: TsMacDinh; typescriptDefaults: TsMacDinh } }).typescript ?? (m as unknown as { typescript?: { javascriptDefaults: TsMacDinh; typescriptDefaults: TsMacDinh } }).typescript;
  // Bài thi không có node_modules: chỉ báo lỗi cú pháp, không báo "không tìm thấy module".
  for (const d of ts ? [ts.javascriptDefaults, ts.typescriptDefaults] : []) {
    d.setDiagnosticsOptions({ noSemanticValidation: true, noSyntaxValidation: false });
    d.setCompilerOptions({ target: 99, allowNonTsExtensions: true, allowJs: true, jsx: 4, module: 99, moduleResolution: 2, esModuleInterop: true });
  }
}
interface TsMacDinh { setDiagnosticsOptions: (o: object) => void; setCompilerOptions: (o: object) => void }

export function napMonaco(): Promise<Mo> {
  dang ??= (async () => {
    (self as unknown as { MonacoEnvironment?: unknown }).MonacoEnvironment = {
      getWorker: (_: string, nhan: string) => {
        if (nhan === 'typescript' || nhan === 'javascript') return new Worker(new URL('./ts.worker.ts', import.meta.url), { type: 'module' });
        if (nhan === 'json') return new Worker(new URL('./json.worker.ts', import.meta.url), { type: 'module' });
        if (nhan === 'css') return new Worker(new URL('./css.worker.ts', import.meta.url), { type: 'module' });
        if (nhan === 'html') return new Worker(new URL('./html.worker.ts', import.meta.url), { type: 'module' });
        return new Worker(new URL('./chung.worker.ts', import.meta.url), { type: 'module' });
      },
    };
    const m = (await import('monaco-editor/esm/vs/editor/edcore.main.js')) as unknown as Mo;
    await Promise.all([
      import('monaco-editor/esm/vs/basic-languages/javascript/javascript.contribution.js'), import('monaco-editor/esm/vs/basic-languages/typescript/typescript.contribution.js'),
      import('monaco-editor/esm/vs/basic-languages/java/java.contribution.js'), import('monaco-editor/esm/vs/basic-languages/cpp/cpp.contribution.js'), import('monaco-editor/esm/vs/basic-languages/csharp/csharp.contribution.js'),
      import('monaco-editor/esm/vs/basic-languages/python/python.contribution.js'), import('monaco-editor/esm/vs/basic-languages/sql/sql.contribution.js'), import('monaco-editor/esm/vs/basic-languages/html/html.contribution.js'),
      import('monaco-editor/esm/vs/basic-languages/css/css.contribution.js'), import('monaco-editor/esm/vs/basic-languages/xml/xml.contribution.js'), import('monaco-editor/esm/vs/basic-languages/shell/shell.contribution.js'),
      import('monaco-editor/esm/vs/basic-languages/yaml/yaml.contribution.js'), import('monaco-editor/esm/vs/basic-languages/dockerfile/dockerfile.contribution.js'), import('monaco-editor/esm/vs/basic-languages/ini/ini.contribution.js'), import('monaco-editor/esm/vs/basic-languages/markdown/markdown.contribution.js'),
      import('monaco-editor/esm/vs/language/typescript/monaco.contribution.js'), import('monaco-editor/esm/vs/language/json/monaco.contribution.js'), import('monaco-editor/esm/vs/language/css/monaco.contribution.js'), import('monaco-editor/esm/vs/language/html/monaco.contribution.js'),
    ]);
    themNgonNgu(m);
    m.editor.defineTheme('pt-toi', { base: 'vs-dark', inherit: true, rules: [], colors: { 'editor.background': '#17191d', 'editorGutter.background': '#17191d' } });
    m.editor.defineTheme('pt-sang', { base: 'vs', inherit: true, rules: [], colors: { 'editor.background': '#ffffff', 'editorGutter.background': '#ffffff' } });
    return m;
  })().catch((e) => { dang = null; throw e; });
  return dang;
}

/** Lỗi ngoặc và chuỗi chưa đóng cho ngôn ngữ Monaco không tự kiểm. */
export function danhDauLoi(m: Mo, model: Monaco.editor.ITextModel, L: 'vi' | 'en') {
  const n = model.getLanguageId();
  m.editor.setModelMarkers(model, 'pt', CHI_TO_MAU.includes(n) ? loiNgoac(model.getValue(), n).map((x) => {
    const a = model.getPositionAt(x.tai);
    return { severity: m.MarkerSeverity.Error, message: L === 'vi' ? x.vi : x.en, startLineNumber: a.lineNumber, startColumn: a.column, endLineNumber: a.lineNumber, endColumn: a.column + 1 };
  }) : []);
}
