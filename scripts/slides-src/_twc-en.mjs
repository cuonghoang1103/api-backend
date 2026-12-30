// Khuôn slide twc-05 … twc-11: y hệt _twc-chung, chỉ thêm bước ĐỔI NHÃN tiếng Việt trong output thật (script đo của khoá in ra không dấu)
// sang tiếng Anh LÚC HIỂN THỊ. DU_LIEU giữ nguyên văn output đã đo, nên các phép tự kiểm trong từng deck vẫn chạy trên bản gốc.
import * as T from './_twc-chung.mjs';
export * from './_twc-chung.mjs';

/** [chuỗi gốc, tiếng Anh] — khoảng trắng trong chuỗi gốc khớp mọi số khoảng trắng; dài trước, ngắn sau (tự sắp). */
const TU = [
  // chương 5
  ['A (extend):', 'A (extend):'], ['(thay the)', '(replace)'], ['theme (ngoài extend)', 'theme (outside extend)'], ['(không có)', '(none)'], ['không có', 'none'], ['8 khoá', '8 keys'], ['CÓ', 'yes'],
  ['họ màu trong extend.colors', 'colour families in extend.colors'], ['fix(web): Tailwind 3 thiếu khe spacing 4.5/5.5 — 16 lớp w/h-4.5, 5.5', 'fix(web): Tailwind 3 lacks spacing 4.5/5.5 — 16 w/h-4.5, 5.5 classes'],
  ['lop tu MOT khoa', 'classes from ONE key'], ['=> text-gray-500 MAT: ho gray bi thay bang MOT mau', '=> text-gray-500 GONE: the gray family became ONE colour'], ['v4 them vao:', 'v4, added on top:'], ['vung khac', 'different area'],
  ['mau tuy bien trong extend.colors', 'custom colours in extend.colors'], ['nen cho chu', 'background for text'], ['chu tren nen toi', 'text on dark'], ['chu tren', 'text on'],
  ['-- KHONG CHOT', '-- NO GUARD'], ['CO CHOT', 'GUARDED'], ['khoi rich-content:', 'rich-content block:'], ['dong nhac .rich-content tren ca tep', 'lines naming .rich-content in the whole file'],
  ['bien mau --tw-prose-*', 'colour variables --tw-prose-*'], ['LAB CHUONG 5 — cau hinh "co van de" (de bai)', 'CHAPTER 5 LAB — a config with problems (starter)'],
  // chương 6
  ['4 lop trong HTML -> 3 quy tac', '4 classes in the HTML -> 3 rules'], ['— KHONG CO', '— MISSING'], ['tong (cung regex bai web)', 'total (first regex)'], ['them ho tone-* (cung dung var)', '+ tone-* family (also var)'], ['them placeholder-*', '+ placeholder-*'],
  ['lop /NN khac nhau trong kho (gom tone-*)', 'distinct /NN classes in the repo (incl. tone-*)'], ['lop /NN co trong CSS', '/NN classes present in the CSS'], ['className co lop /NN', 'className with a /NN class'], ['co KEM lop goc', 'ALSO with the base class'],
  ['OK: moi lop /NN deu co trong CSS', 'OK: every /NN class is in the CSS'], ['khai bao bien', 'variable declarations'], ['trong 17 khoi', 'in 17 blocks'],
  ['co o :root, KHONG doi o theme-dark', 'in :root, NOT overridden in theme-dark'], ['CHI co o theme-dark (thieu :root)', 'ONLY in theme-dark (missing in :root)'], ['CHI co o theme-dark', 'ONLY in theme-dark'], ['(khong)', '(none)'], ['html.light lap lai :root', 'html.light repeats :root'],
  ['bien phoi qua config', 'variables exposed via config'], ['tone: dung chuoi ghep', 'tone: built strings'], ['bien voi toi qua ngoac', 'variables reached via brackets'], ['bien khac nhau', 'distinct variables'], ['lan', 'times'],
  ['Bán kính', 'Radii'], ['tên cũ — giữ cho mã đang dùng', 'old name — kept for existing code'], ['so cho dinh nghia', 'places defining'],
  ['bien tren MOI the', 'variable on EVERY element'], ['bien tren TO TIEN', 'variable on an ANCESTOR'], ['lop bg-slate-800', 'class bg-slate-800'], ['xuat hien', 'appears'], ['— KHONG sinh lop nao', '— NO class generated'],
  ['luot lop do mo /NN tren mau var() — KHONG duoc sinh', 'uses of /NN opacity on var() colours — NOT generated'], ['luot [var(--x)] voi bien theme cua :root — le ra la muc config', 'uses of [var(--x)] with :root theme variables — should be config'], ['luot dark* dat ten theo THEME', 'uses of dark* named after a THEME'],
  ['truoc: text-text-muted/60 trong CSS', 'before: text-text-muted/60 in the CSS'], ['sau (2 tep, 1 commit)', 'after (2 files, 1 commit)'],
  ['Đơn #1042', 'Order #1042'], ['Giao…', 'Delivery…'], ['cập nhật 17/11', 'updated 17/11'], ['>Mới<', '>New<'],
  ['lop [var(--x)] trong HTML', '[var(--x)] classes in the HTML'], ['KHONG co trong CSS', 'NOT in the CSS'], ['chi co o theme-dark', 'only in theme-dark'],
  // chương 7
  ['=> .p-4 THANG', '=> .p-4 WINS'], ['=> .unlayered THANG', '=> .unlayered WINS'], ['quy tac trong @layer', 'rules inside @layer'], ['quy tac KHONG layer', 'rules with NO layer'], ['trong do nam SAU dong 5', 'of which AFTER line 5'],
  ['selector ngoai layer', 'selectors outside layers'], ['(long nhau)', '(nested)'], ['vd:', 'e.g.'], ['so voi tien ich 0,1,0', 'compared with a utility 0,1,0'], ['CAO hon (thang tu bat ky dau)', 'HIGHER (wins from anywhere)'], ['BANG (thu tu nguon quyet)', 'EQUAL (source order decides)'], ['THAP hon (tien ich luon thang)', 'LOWER (the utility always wins)'],
  ['chu mo 60%', 'faint text 60%'], ['>Canh bao<', '>Alert<'], ['KHONG duoc phat sinh', 'was NOT generated'], ['— p-2 thua', '— p-2 loses'], ['thua .bai h2', 'loses to .bai h2'], ['— dac hieu, khong phai vi tri', '— specificity, not position'], ['khong co !important', 'no !important'],
  // chương 8
  ['tep tho gz-1 gz-6 gz-9 br-11 ti so', 'file            raw       gz-1      gz-6      gz-9     br-11   ratio'],
  ['doan csrf=', 'guess csrf='], ['chenh do dai', 'length delta'], ['vong', 'round'], ['ngan nhat', 'shortest'], ['ke tan cong suy ra', 'attacker recovers'], ['bi mat that', 'real secret'],
  ['nhom quy tac byte % byte', 'family       rules    bytes   % bytes'], ['nhom byte tho qua mang ti so', 'family     raw bytes  on wire  ratio'], ['TONG', 'TOTAL'], ['tuy y', 'arbitrary'], ['thang [..]', 'scale    '],
  ['tong quy tac', 'total rules'], ['so quy tac', 'of rules'], ['so byte', 'of bytes'], ['trung binh / quy tac', 'average per rule'], ['con lai', 'the rest'],
  ['GIONG HET', 'IDENTICAL to'], ['CHAN ban dung neu stylesheet khong co tien ich (glob khong khop tep nao)', 'BLOCK the build if the stylesheet has no utilities (glob matched no files)'],
  ['quy tac trong', 'rules in'], ['glob content co the khong khop tep nao', 'the content glob may match no files'], ['::error::Chi', '::error::Only'],
  ['thu hep: bo thu muc DU LIEU bai hoc (tep .ts chua van ban, khong chua lop giao dien)', 'narrowed: skip the lesson DATA folder (.ts text files, no UI classes)'],
  ['safelist "cho chac": 6 ho mau x 3 thuoc tinh x 11 bac, them hover: va dark:', 'a "just in case" safelist: 6 colours x 3 properties x 11 steps, plus hover: and dark:'],
  ['dung CSS cho trang (lab Chuong 8). Hien tai: dung xong la bao "xong", khong kiem gi.', 'build the page CSS (Chapter 8 lab). Today: prints "done" after the build, checks nothing.'], ['build xong', 'build done'],
  ['chi 0 quy tac — glob content khong khop tep nao', 'has only 0 rules — the content glob matches no files'], ['glob hong ma build.sh van thoat 0', 'broken glob, yet build.sh still exits 0'], ['khong co dong', 'has no line'], ['khop out.css', 'matching out.css'],
  ['chua co .shadow-the (con 0 bong tuy y [..]) — dat ten trong theme', 'no .shadow-the yet (0 arbitrary shadows [..]) — name it in the theme'], ['khong safelist, khong tat Preflight', 'no safelist, Preflight still on'],
  // chương 9
  ['<- GIONG nhau', '<- SAME'], ['xam toi nhat con dat', 'lightest passing grey'], ['xam sang nhat con dat', 'darkest passing grey'], ['TRUOT (chu lon: dat)', 'FAIL (large text: pass)'], ['to hop', 'pairs'], ['truot AA chu thuong', 'fail AA for normal text'],
  ['fix(web/giao diện)', 'fix(web/ui)'], ['fix(theme): chữ đen trên nền đen ở theme sáng — vá …', 'fix(theme): black text on black in the light theme — patch …'],
  ['hex duoc chan trong globals.css', 'hexes guarded in globals.css'], ['bg-[#hex] khac nhau dung trong nguon', 'distinct bg-[#hex] used in source'], ['trong do DU TOI de nuot chu #050505', 'of which DARK ENOUGH to hide #050505'], ['hex TOI dung nhung KHONG duoc chan', 'DARK hexes used but NOT guarded'], ['hex duoc chan nhung khong con dung nua', 'hexes guarded but no longer used'], ['duoc chan nhung >= 1,5', 'guarded but >= 1.5'],
  ['bg-[#hex] co tien to bien the, du toi', 'bg-[#hex] with a variant prefix, dark enough'], ['luot', 'uses'],
  ['ten lop co quy tac', 'class names with a rule'], ['viet tay', 'hand-written'], ['chuoi className', 'className strings'], ['token tinh', 'static tokens'], ['KHONG co quy tac', 'NO rule'], ['ten', 'names'],
  ['do mo tren var() tran', 'opacity on a bare var()'], ['mau KHONG khai bao', 'colour NOT declared'], ['can plugin chua cai', 'needs a missing plugin'], ['gia tri ngoai thang', 'value off the scale'], ['gan dung (lech mot chu so)', 'nearly right (one digit off)'],
  ['className co outline-none', 'className with outline-none'], ['co focus*: thay trong CUNG chuoi', 'focus*: replacement in the SAME string'], ['lop viet tay .input-field:focus', 'hand-written .input-field:focus'], ['cha co focus-within (3 the tren)', 'parent has focus-within (3 tags above)'], ['KHONG co gi thay the', 'NOTHING put back'], ['tep', 'files'],
  ['animation khai trong config', 'animations declared in the config'], ['khoi @media reduce', '@media reduce blocks'], ['quy tac animation vo han', 'infinite animation rules'], ['chan dung ten', 'blocked by name'], ['chan nho cha', 'blocked by a parent'], ['CSS chet (khong ai dung)', 'dead CSS (nobody uses it)'], ['HO, dang dung trong tsx', 'OPEN, used in tsx'],
  ['tep import framer-motion', 'files importing framer-motion'], ['tep goi useReducedMotion', 'files calling useReducedMotion'], ['tep co repeat: Infinity', 'files with repeat: Infinity'], ['vong lap', 'loops'], ['co kiem reduce / /admin', 'checks reduce, or /admin'], ['KHONG kiem gi', 'NO check at all'],
  ['Báo sự cố', 'Report an incident'], ['Mô tả ngắn gọn, đội trực sẽ trả lời.', 'Describe it briefly; the on-call team will reply.'], ['Email liên hệ', 'Contact email'], ['đang gửi…', 'sending…'],
  ['tren card', 'on card'], ['can >=', 'need >='], ['outline-none khong vong thay the', 'outline-none with no replacement ring'], ['co khoi reduce chan', 'needs a reduce block'], ['spinner van quay khi bat giam chuyen dong', 'the spinner still turns with reduced motion on'], ['khong dung * hay chan animate-spin', 'no * and no blocking of animate-spin'],
  // chương 10
  ['lop ban viet', 'you wrote'], ['co quy tac', 'rule for'], ['trong CSS?', 'in the CSS?'], ['KHONG -> dung o day', 'NO -> stop here'], ['CO (', 'YES ('], ['ke thang', 'winner'], ['do dac hieu', 'specificity'], ['doi thu CAO HON', 'the rival is HIGHER'], ['HOA', 'TIE'],
  ['thu tu nguon', 'source order'], ['dung SAU', 'comes AFTER'], ['no thang', 'it wins'], ['bo qua: !important dung TRUOC ca do dac hieu', 'skipped: !important is decided BEFORE specificity'], ['(chinh lop ban)', '(your own class)'], ['(CHINH lop ban)', '(your OWN class)'], ['chinh lop ban viet', 'your own class'],
  ['lop khac nhau', 'distinct classes'], ['luot dung', 'uses'], ['co quy tac : 0 lop', 'with a rule : 0 classes'], ['KHONG : 18 lop', 'no rule     : 18 classes'], ['<- khong co', '<- missing'], ['>Lưu<', '>Save<'], ['khong quy tac nao khai -> gia tri KE THUA / mac dinh', 'no rule declares it -> INHERITED / default value'],
  ['[ngoai layer]', '[no layer]'], ['lop ban :', 'yours  :'], ['phan xu o buoc', 'decided at step'], ['cung 0,1,0', 'both 0,1,0'], ['twMerge goc', 'stock twMerge'], ['cn cua kho', "the repo's cn"],
  ['ten lop che ngang: dung bang tra', 'split class name: use a lookup table'], ['chuoi lop co ${} phai qua cn()', 'class string with ${} must go through cn()'], ['bien the (cva...) phai boc cn()', 'variants (cva...) must be wrapped in cn()'],
  ['3 ham sinh className theo mau AI hay ra.', '3 className helpers, the way AI tools write them.'], ['KHONG doi ten ham, KHONG doi tham so.', 'Do NOT rename them, do NOT change parameters.'], ['co chu theo size', 'font size by size'], ['the: nguoi goi truyen className de ghi de', 'card: the caller passes className to override'], ['nut: bien the size bang cva', 'button: size variants with cva'],
  ['coChu: moi lop rule for trong out.css', 'coChu: every class needs a rule in out.css'], ['coChu: moi lop co quy tac trong out.css', 'coChu: every class needs a rule in out.css'], ['— thieu', '— missing'], ['luat lint: mau-ai 0 loi (can >= 2), src 0 loi (can 0)', 'lint rule: mau-ai 0 errors (need >= 2), src 0 errors (need 0)'],
  // chương 11
  ['LA (.rc .body)', 'GREEN (.rc .body)'], ['DO (red-500)', 'RED (red-500)'], ['TIM (tu var cua cha)', 'PURPLE (parent variable)'], ['con doc var(--mau) dat o CHA', 'child reads var(--mau) set on the PARENT'], ['XANH (blue-500)', 'BLUE (blue-500)'], ['con KHONG lop, cha co', 'child has NO class, parent has'],
  ['(11 lop mt-*)', '(11 mt-* classes)'], ['khop ngoac den dong', 'braces close at line'], ['khoi cuoi: cach SAI', 'last block: WRONG way'], ['khop ngoac', 'braces'], ['-> sai', '-> off by'],
  ['buoc 1: dem so lop dark: trong mau/src (phep do cua bai 2.4 — dang tra 0)', 'step 1: count dark: classes in mau/src (the 2.4 command — returns 0 today)'], ['buoc 2: so dong nam TRONG cac khoi @layer cua mau/g.css (phep do cua bai 7.1)', 'step 2: lines INSIDE the @layer blocks of mau/g.css (the 7.1 script)'],
  ['buoc 3: thay ? bang A (luon dung) · B (chi dung khi do — so cua kho) · C (truc giac, do ra sai)', 'step 3: replace ? with A (always true) · B (true when measured: a repo number) · C (intuition, measured wrong)'],
  ['Tailwind 3 xoa @layer khoi dau ra', 'Tailwind 3 removes @layer from the output'], ['Kho nay co 2.202 chuoi className dong khong qua cn()', 'This repo has 2,202 dynamic className strings without cn()'], ['Lop viet SAU trong chuoi className thi thang', 'The class written LAST in className wins'], ['@apply lam CSS nho di', '@apply makes the CSS smaller'], ['Bien CSS dat o cha thi moi con chau doc duoc', 'A CSS variable set on a parent is readable by every descendant'], ['CSS dung ra nang 66 KB sau gzip', 'The built CSS weighs 66 KB after gzip'],
  ["in 0, moc doi chieu 8 lan 'dark:'", "prints 0, the baseline finds 'dark:' 8 times"], ['in 16 dong — khop ngoac ra so khac', 'prints 16 lines — brace matching gives another number'], ['0/6 dong dung cot', '0/6 lines in the right column'], ['— do lai ra so khac', '— re-measuring gives another number'],
  // chung
  ['quy tac', 'rules'], ['(buoc', '(step'], ['SAI', 'FAIL'], ['MAT', 'GONE'], ['khoi', 'block'], ['dong', 'line'], ['byte', 'bytes'], ['TRUOT', 'FAIL'], ['DAT', 'PASS'], ['tren', 'on'], ['nen', 'background'], ['tho', 'raw'], ['lop', 'classes'],
];
const thoat = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
/** Mẫu có số: đổi trước bảng (số nhiều, trật tự từ). */
const MAU = [
  [/(?:in|ra) (\d+) dong — khop ngoac ra so khac/g, 'prints $1 — matching braces gives another number'], [/(\d+\/\d+) dong dung cot/g, '$1 lines in the right column'],
  [/^(\s+)co (\s+\.)/gm, '$1kept$2'],
  [/nang gap ([\d,]+) lan trung binh/g, (_, n) => `${n.replace(',', '.')}× the average weight`],
  [/\b(\d+) dong\b/g, (_, n) => `${n} line${n === '1' ? '' : 's'}`], [/dong (\d+)-\s*(\d+)/g, 'lines $1-$2'],
  [/\(1 tep\)/g, '(1 file)'], [/trong (\d+) tep/g, 'in $1 files'], [/xuat hien 1 lan/g, 'appears once'], [/xuat hien 0 lan/g, 'never appears'],
  [/^(\S+\.(?:css|txt)\s.*\d:1)$/gm, (l) => l.replace(/(\d{2,3})\.(\d{3})(?!\d)/g, '$1,$2')], // bảng nén: 549.891 → 549,891
];
const L = 'A-Za-z0-9_\\-À-ỹ';
const BANG = TU.slice().sort((a, b) => b[0].length - a[0].length)
  .map(([v, e]) => [new RegExp((/^[A-Za-zÀ-ỹ]/.test(v) ? `(?<![${L}./$])` : '') + thoat(v) + (/[A-Za-zÀ-ỹ]$/.test(v) ? `(?![${L}/]|\\.[a-z])` : ''), 'g'), e]);
/** Đổi nhãn + số thập phân kiểu Việt ("8,55:1", "0,17%") sang kiểu Anh. */
export const sangAnh = (s) => {
  let r = String(s);
  for (const [re, e] of MAU) r = r.replace(re, e);
  for (const [re, e] of BANG) r = r.replace(re, () => e);
  return r.replace(/(?<![\d,.])(\d+),(\d+)(?=[%:])/g, '$1.$2');
};
const tua = (o) => (o?.title ? { ...o, title: sangAnh(o.title).replace(/^terminal — home lab · Node [\d.]+ · /, 'home lab · ').replace(/^terminal — /, '').replace(' · real config of the repo', ' · repo config') } : o);
export const tn = (s, o) => T.tn(sangAnh(s), tua(o));
export const tsx = (s, o) => T.tsx(sangAnh(s), o);
export const css = (s, o) => T.css(sangAnh(s), o);
export const html = (s, o) => T.html(sangAnh(s), o);
export const meter = (rows, o) => T.meter(rows.map(([t, ...r]) => [sangAnh(t), ...r]), o).replace(/(>\s*1 (?:key|file|use|rule|class|line|var|selector|string))e?s(?=\s*<)/g, '$1');
/** Thanh địa chỉ quá dài so với bề ngang ⇒ bỏ phần máy chủ 127.0.0.1:cổng để không bị cắt chữ. */
export const br = (deck, id, o = {}) => T.br(deck, id, o.url && o.w && o.url.length * 9 > o.w - 112 ? { ...o, url: o.url.replace(/^127\.0\.0\.1:\d+\//, '') } : o);
