/** node nguon/_tu-luyen.mjs
 * _dich-luyen.json: khoá là nguyên văn tiếng Việt, giá trị là câu tiếng Anh.
 * Chỉ ghi module khi mọi đề trong bài đã có đủ bản dịch.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import khoa from '../../../courses/linux-bash.mjs';
import { KHOA } from './_lnx.mjs';
import { bi, esc, pre, q, tinh } from '../../authentication-practice/nguon/_auth.mjs';

const goc = import.meta.dirname;
const bo = path.dirname(goc);
const thuMuc = path.join(goc, 'luyen');
const doc = (tep) => JSON.parse(fs.readFileSync(tep, 'utf8'));
const dich = doc(path.join(goc, '_dich-luyen.json'));
const baiHoc = khoa.sections.flatMap((s, chuong) => s.lessons.map((b) => ({ ...b, chuong })));
const the = ['linux', 'bash'];
let nguon;
const slugify = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd')
  .toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');

function songNgu(vi, en = dich[vi]) {
  if (!en?.trim() || !vi?.trim() || en === vi || /[À-ỹđĐ]/u.test(en.replace(/\x60[^\x60]*\x60|\*\*[^*]+\*\*|×|é/g, ''))) return null;
  return bi(en, vi);
}

function chu(s) {
  const ma = [];
  const text = esc(s).replace(/\x60([^\x60\n]+)\x60/g, (_, code) => {
    const id = ma.push(code) - 1;
    return '\u0000' + id + '\u0000';
  });
  return text.replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
    .replace(/(?<![\w*])\*([^*\n]+)\*(?![\w*])/g, '<i>$1</i>')
    .replace(/\u0000(\d+)\u0000/g, (_, id) => '<code>' + ma[id] + '</code>')
    .replaceAll('\n', '<br>');
}

const lenh = new Set('awk sed grep cut sort uniq head tail cat wc tr find xargs ls cd pwd cp mv rm mkdir touch chmod chown chgrp umask ln readlink stat file du df tar gzip zgrep tee paste comm join diff type help command alias hash source export unset read printf echo bash shopt set trap wait kill jobs bg fg ps nice renice nohup setsid tmux ulimit id groups getent whoami uname date env basename dirname realpath git curl rsync ssh scp jq sqlite3 python3 perl test shift getopts flock mktemp sleep timeout systemctl journalctl ss ip dig nc lsof dd cmp make npm'.split(' '));

function khaiNiem(ma) {
  const ds = new Set();
  for (const [mau, ten] of [
    [/\$\(\(/, 'arithmetic'], [/\$\((?!\()/, 'command substitution'], [/\$\{/, 'parameter expansion'],
    [/\$[@*#1-9]/, 'positional arguments'], [/\$\?|\bexit\b/, 'exit status'], [/\bPIPESTATUS\b/, 'PIPESTATUS'],
    [/\bif\b|\bcase\b/, 'conditions'], [/\bfor\b|\bwhile\b/, 'loops'], [/\w+\(\)\s*\{/, 'functions'],
    [/\[\[|\[\s/, 'file tests'], [/\bIFS\b/, 'IFS'], [/\bPATH\b/, 'PATH'], [/\|\| |&&/, 'short-circuit evaluation'],
    [/\|(?!=|\|)/, 'pipelines'], [/[<>]\s*[^&]/, 'redirection'], [/\*\.[a-z]|\/\*|\*\*/, 'globbing'],
    [/\w+=/, 'variables'], [/["']/, 'quoting'],
  ]) if (mau.test(ma)) ds.add(ten);
  const goi = ma.split(/[\s;&|()]+/).filter((t) => lenh.has(t));
  for (const [mau, ten] of [
    [/\bchmod\b|\binstall -m\b/, 'file permissions'], [/\b(?:ln|readlink)\b/, 'links'],
    [/\brsync\b/, 'file synchronization'], [/\b(?:sha256sum|shasum)\b/, 'checksums'],
    [/\b(?:mkdir|install -d)\b/, 'directory creation'], [/\b(?:mv|cp|rm)\b/, 'file paths'],
    [/\bls\b/, 'directory listing'], [/\buname\b/, 'system information'], [/\bkill\b/, 'signals'],
    [/\bulimit\b/, 'resource limits'], [/\b(?:mapfile|declare)\b/, 'arrays'],
    [/\b(?:grep|zgrep)\b/, 'pattern matching'], [/\b(?:tar|gzip)\b/, 'archives'],
    [/\b(?:git|restore)\b/, 'version control'], [/\bcolumn\b/, 'table formatting'],
    [/\bcomm\b/, 'set comparison'], [/\b(?:pwd|cd)\b/, 'working directory'],
    [/\b(?:ssh-keygen|ssh)\b/, 'SSH'], [/\bshred\b/, 'file removal'],
    [/\b(?:sort|uniq)\b/, 'ordering'], [/\b(?:echo|printf)\b/, 'formatted output'],
    [/\b(?:env|export)\b|\b[A-Z_]+=\S+\s+\.\//, 'environment variables'],
    [/\b(?:wc|du)\b/, 'file size'], [/\b(?:head|tail)\b/, 'line selection'],
    [/\b(?:jq|json)\b/, 'JSON'], [/\b(?:sed|awk)\b/, 'text processing'],
    [/\b(?:find|xargs)\b/, 'path traversal'], [/\b(?:bash|sh)\b/, 'shell execution'],
  ]) if (mau.test(ma)) ds.add(ten);
  const tap = new Set([...goi, ...ds, 'Bash', 'shell commands']);
  return [...tap].slice(0, 4);
}

// Giữ dữ liệu mẫu và yêu cầu. Những dòng làm sẵn một bước được đưa vào gợi ý.
function deTap(d, lang, text) {
  if (d.TEN_EN.includes('globstar')) {
    return text.replace(/ \((?:ví dụ|for example,) \x60ls src\/.*?\x60\)/, '');
  }
  if (d.TEN_EN === 'Verify CLI tool readiness on your machine') {
    const buoc = lang === 'vi' ? '2. Dòng 2: kiểm tra grep. Ghi ok grep nếu có hoặc MISSING grep nếu thiếu.' :
      '2. Line 2: check grep. Write ok grep if available or MISSING grep if missing.';
    return text.replace(/^2\.[\s\S]*?(?=^3\.)/m, buoc + '\n');
  }
  return text;
}

function khoiDe(s) {
  const html = [];
  const stack = [];
  let doan = [];
  function ketDoan() {
    if (doan.length) html.push('<p>' + chu(doan.join('\n')) + '</p>');
    doan = [];
  }
  function dongDanhSach() {
    html.push('</li></' + stack.pop().tag + '>');
  }
  function dongHet() {
    ketDoan();
    while (stack.length) dongDanhSach();
  }
  const dong = s.split('\n');
  for (let i = 0; i < dong.length; i++) {
    const line = dong[i];
    const text = line.trim();
    if (/^\x60{3}/.test(text)) {
      ketDoan();
      const ma = [];
      while (++i < dong.length && !/^\s*\x60{3}\s*$/.test(dong[i])) ma.push(dong[i]);
      html.push(pre(ma.join('\n')));
      continue;
    }
    const muc = line.match(/^(\s*)([-*]|\d+\.)\s+(.+)$/);
    if (muc) {
      ketDoan();
      const cap = muc[1].length;
      const tag = muc[2].endsWith('.') ? 'ol' : 'ul';
      while (stack.length && stack.at(-1).cap > cap) dongDanhSach();
      if (stack.at(-1)?.cap === cap && stack.at(-1).tag !== tag) dongDanhSach();
      if (stack.at(-1)?.cap === cap) html.push('</li>');
      else {
        stack.push({ cap, tag });
        html.push('<' + tag + '>');
      }
      html.push('<li>' + chu(muc[3]));
    } else if (!text) {
      dongHet();
    } else if (stack.length && /^\s/.test(line)) {
      html.push('<br>' + chu(text));
    } else {
      if (stack.length) dongHet();
      doan.push(text);
    }
  }
  dongHet();
  return html.join('');
}

function chuanHoa(d, i, ds, loai, lesson) {
  const nhan = lesson.slug.match(/^lnx-(\d+)-(\d+)/)?.slice(1).join('.') ?? lesson.slug;
  const ten = loai === 'cau' ? dich.ten?.[lesson.slug]?.[i] : d.TEN_EN.replaceAll('\x60', '');
  const tieuDe = 'Linux ' + nhan + ' ' + ten;
  const doKho = d.KHO ?? (ds.length === 4 ? ['EASY', 'EASY', 'MEDIUM', 'HARD'][i] : ['EASY', 'MEDIUM'][i]);
  const gt = songNgu(d.GIAI_THICH);
  const chung = { khaiNiem: khaiNiem(d.LENH ?? d.LOI_GIAI), tieuDe, doKho, phut: loai === 'cau' ? 2 : { EASY: 5, MEDIUM: 8, HARD: 12 }[doKho], the, tienQuyet: [lesson.slug] };
  if (loai === 'cau') return { d, loai, chung, gt, du: !!ten && !!gt && !!songNgu(d.HOI_VI, d.HOI_EN) };
  const de = songNgu(d.DE_VI, d.DE_EN);
  const goiY = [d.GOI_Y1, d.GOI_Y2].map((h) => songNgu(h));
  return { d, loai, chung, gt, de, goiY, du: !!de && !!gt && goiY.every(Boolean) };
}

export function docNguon() {
  if (nguon) return nguon;
  const teps = fs.existsSync(thuMuc) ? fs.readdirSync(thuMuc).filter((f) => f.endsWith('.json')) : [];
  if (!teps.length) throw new Error('Thiếu nguon/luyen/*.json. Chưa đọc được 103 bài học và 925 đề.');
  const ds = new Map();
  for (const tep of teps) {
    const data = doc(path.join(thuMuc, tep));
    const id = data.slug ?? data.baiHoc ?? data.SLUG ?? path.parse(tep).name;
    const khop = baiHoc.filter((b) => b.slug === id || b.slug.startsWith(id + '-'));
    const [lesson] = khop;
    if (khop.length !== 1 || ds.has(lesson.slug)) throw new Error(tep + ': không xác định được bài học duy nhất');
    if (!Array.isArray(data.cau) || !Array.isArray(data.bai)) throw new Error(tep + ': cần hai mảng cau và bai');
    const chuyen = (loai) => data[loai].map((d, i, a) => chuanHoa(d, i, a, loai, lesson));
    const danhSach = [...chuyen('cau'), ...chuyen('bai')];
    ds.set(lesson.slug, { lesson, danhSach, du: danhSach.length > 0 && danhSach.every((e) => e.du) });
  }
  nguon = new Map(baiHoc.filter((b) => ds.has(b.slug)).map((b) => [b.slug, ds.get(b.slug)]));
  return nguon;
}

function tracNghiem({ d, chung, gt }) {
  const vuaThay = new Set();
  const opts = [];
  for (const s of [d.DUNG, d.SAI1, d.SAI2, d.SAI3]) {
    if (typeof s !== 'string') throw new Error(chung.tieuDe + ': thiếu kết quả');
    const key = s.normalize('NFC').replace(/\r\n/g, '\n').trimEnd();
    if (vuaThay.has(key)) continue;
    vuaThay.add(key);
    opts.push(s ? pre(s) : '<i>No output / Không có đầu ra</i>');
  }
  if (opts.length < 2) throw new Error(chung.tieuDe + ': không đủ phương án khác nhau');
  const cau = q('q1', [chu(d.HOI_EN.replace('What does the following commands', 'What do the following commands')), chu(d.HOI_VI)],
    opts, [chu(gt.en), chu(gt.vi.replace(/\(\x60([a-z])\x60\)/g, '\x60$1\x60'))]);
  const de = tinh({
    ...chung,
    moTa: bi('<p>Assume a fresh, empty directory in Bash with the default shell options. Choose the output that matches every line, including spaces and blank lines.</p>' + pre(d.LENH),
      '<p>Giả sử Bash dùng tuỳ chọn mặc định và bắt đầu trong thư mục trống. Chọn kết quả khớp từng dòng, kể cả khoảng trắng và dòng trống.</p>' + pre(d.LENH)),
    cauHoi: [cau],
    goiY: [
      bi('Read the command from left to right and track the arguments passed to each program.', 'Đọc lệnh từ trái sang phải và theo dõi đối số của từng chương trình.'),
      bi('Count the lines and check the spaces before comparing the text.', 'Đếm số dòng và kiểm tra khoảng trắng trước khi so chữ.'),
    ],
    loiHayGap: [
      bi('Confusing the command typed at the prompt with the text it prints.', 'Nhầm lệnh gõ ở dấu nhắc với chữ lệnh in ra.'),
      bi('Ignoring blank lines or spaces inside a line.', 'Bỏ qua dòng trống hoặc khoảng trắng giữa dòng.'),
    ],
  });
  // tinh() rút gọn khoảng trắng trong answers.md, nên lấy nguyên kết quả đã xáo.
  de.moTa.en = de.moTa.en.split('<p><i>')[0];
  de.moTa.vi = de.moTa.vi.split('<p><i>')[0];
  const { dapAn, luaChon } = de.tests.cauHoi[0];
  const dung = luaChon.find((o) => o.ma === dapAn[0]);
  de.loiGiai['answers.md'] = dung.ma + ')\n' + d.DUNG + '\n\n' + gt.en + '\n\n' + gt.vi;
  de.giaiThich = bi(dung.noiDung + '<p>' + chu(gt.en) + '</p>', dung.noiDung + '<p>' + chu(gt.vi.replace(/\(\x60([a-z])\x60\)/g, '\x60$1\x60')) + '</p>');
  return { ...de, the };
}

function terminal({ d, chung, gt, de, goiY }) {
  const { CHUAN_BI, KIEM, LOI_GIAI, SAI, MAC } = d;
  if (![CHUAN_BI, KIEM, LOI_GIAI, SAI].every((s) => typeof s === 'string') || !KIEM.trim() || !LOI_GIAI.trim()) {
    throw new Error(chung.tieuDe + ': thiếu lệnh');
  }
  const id = slugify(chung.tieuDe).slice(0, 45);
  const chuanBi = [
    'if ct_lab=$(mktemp -d "${TMPDIR:-/tmp}/' + id + '.XXXXXXXX") && cd -- "$ct_lab"; then',
    '  ct_lab=$(pwd -P)',
    CHUAN_BI,
    '  printf "Lab: %s\\n" "$ct_lab"',
    'else',
    "  printf '%s\\n' 'CHƯA ĐẠT. Cannot enter the lab directory / Không vào được thư mục bài tập.'",
    'fi',
  ].join('\n');
  const kiem = [
    '# Nội dung kiểm có thể gợi ra đáp án. Hãy làm bài trước khi đọc. / This check may reveal the answer.',
    'if [ -z "${ct_lab:-}" ] || [ ! -d "$ct_lab" ] || [[ $ct_lab != */' + id + '.???????? ]]; then',
    "  printf '%s\\n' 'CHƯA ĐẠT. Return to the lab directory / Hãy trở lại thư mục bài tập.'",
    'elif (',
    '  cd -- "$ct_lab" || exit 1',
    KIEM,
    '); then',
    "  printf '%s\\n' 'ĐẠT'",
    'else',
    '  ct_status=$?',
    "  printf 'CHƯA ĐẠT. Check failed / Lệnh kiểm thất bại (%s)\\n' \"$ct_status\"",
    'fi',
  ].join('\n');
  const linux = MAC === 'khong';
  const noiDung = (lang) => {
    const vi = lang === 'vi';
    const nen = linux ? (vi ? 'Hãy làm trên Linux hoặc Ubuntu trong Windows.' : 'Use Linux or Ubuntu on Windows.') : '';
    const chuan = vi ? 'Mở tab setup.sh, đọc rồi dán toàn bộ vào Bash. Lệnh tạo thư mục tạm riêng, chuyển vào đó và in đường dẫn sau chữ Lab.' :
      'Open the setup.sh tab, read it and paste it into Bash. It creates a fresh temporary directory, enters it and prints its path after Lab.';
    const k = vi ? 'Sau khi làm, mở tab check.sh, đọc rồi dán vào terminal. Nội dung có thể gợi ra đáp án. Dòng cuối khi thành công là ĐẠT. Nếu thấy CHƯA ĐẠT, đọc thông báo phía trên để sửa.' :
      'After your attempt, open the check.sh tab, read it and paste it into the terminal. It may reveal the answer. A successful check ends with ĐẠT. If you see CHƯA ĐẠT, use the message above it to fix your work.';
    const batDau = vi ? 'Mở terminal mới, gõ bash rồi nhấn Enter.' : 'Open a new terminal, type bash and press Enter.';
    const lam = vi ? 'Tự gõ lệnh ở dấu nhắc trong thư mục vừa in ra. Các đường dẫn trong đề tính từ đó.' :
      'Type your own commands at the prompt in the printed directory. Paths in the task start there.';
    const them = CHUAN_BI.includes('python3 -c') ? (vi ? 'Cần có python3 để tạo dữ liệu mẫu.' : 'The setup requires python3 to create the sample files.') : '';
    return '<p>' + batDau + ' ' + nen + ' ' + them + '</p><h4>' + (vi ? 'Chuẩn bị' : 'Setup') + '</h4><p>' + chuan + '</p>' +
      '<h4>' + (vi ? 'Tự làm' : 'Your task') + '</h4><p>' + lam + '</p>' + khoiDe(deTap(d, lang, de[lang])) +
      '<h4>' + (vi ? 'Kiểm tra' : 'Check') + '</h4><p>' + k + '</p>';
  };
  return {
    ...chung,
    ngonNgu: 'text',
    moTa: bi(noiDung('en'), noiDung('vi')),
    yeuCau: [bi('Use the same Bash session. The check starts from the lab directory even after you enter a subdirectory.', 'Dùng cùng phiên Bash. Khối kiểm tự bắt đầu từ thư mục gốc của bài kể cả khi bạn đã vào thư mục con.')],
    tests: { loai: 'manual' },
    viDu: [{ input: bi('Run the check after completing the task.', 'Chạy khối kiểm sau khi làm bài.'), output: 'ĐẠT',
      explanation: bi('Look at the last line of the terminal output.', 'Xem dòng cuối trong terminal.') }],
    goiY,
    loiHayGap: [
      bi('Running the check in a different terminal session.', 'Chạy khối kiểm ở cửa sổ terminal khác.'),
      bi('Pasting the setup again before checking creates a fresh directory.', 'Dán lại khối chuẩn bị trước khi kiểm sẽ tạo thư mục mới.'),
    ],
    khoiDau: { 'setup.sh': chuanBi, 'check.sh': kiem },
    loiGiai: { 'solution.sh': LOI_GIAI },
    giaiThich: bi('<p>' + chu(gt.en) + '</p>' + pre(LOI_GIAI.replace(/^#.*\n/gm, '')), '<p>' + chu(gt.vi.replace(/\(\x60([a-z])\x60\)/g, '\x60$1\x60')) + '</p>' + pre(LOI_GIAI)),
  };
}

function kiemTen(modules) {
  const ten = new Map();
  const add = (title, slug) => {
    const key = slugify(title);
    if (!key || ten.has(key)) throw new Error('Trùng slug ' + key + ' ở ' + slug + ' và ' + ten.get(key));
    ten.set(key, slug);
  };
  const cacBo = path.dirname(bo);
  for (const track of fs.readdirSync(cacBo, { withFileTypes: true })) {
    if (!track.isDirectory()) continue;
    const dir = path.join(cacBo, track.name);
    for (const f of fs.readdirSync(dir)) {
      if (!f.includes('__') || !f.endsWith('.json')) continue;
      const m = doc(path.join(dir, f));
      if (dir === bo && modules.has(m.moduleSlug)) continue;
      for (const ex of m.exercises ?? []) ten.set(slugify(ex.title), m.moduleSlug);
    }
  }
  for (const [slug, m] of modules) {
    for (const d of m.de) add(d.tieuDe.en ?? d.tieuDe, slug);
  }
}

function baoCao(ds) {
  const tong = ds.flatMap((b) => b.danhSach);
  for (const [chuong, nhom] of Map.groupBy(ds, (b) => b.lesson.chuong)) {
    const de = nhom.flatMap((b) => b.danhSach);
    const du = de.filter((e) => e.du).length;
    const sinh = nhom.filter((b) => b.du).length;
    console.log('Chương ' + chuong + ': ' + de.length + ' đề, đã dịch ' + du + ', thiếu ' +
      (de.length - du) + ', đủ ' + sinh + '/' + nhom.length + ' module');
    for (const b of nhom.filter((b) => !b.du)) {
      const thieu = b.danhSach.filter((e) => !e.du).map((e) => e.chung.tieuDe);
      console.log('  Bỏ qua ' + b.lesson.slug + ': ' + thieu.join(', '));
    }
  }
  const daDich = tong.filter((e) => e.du).length;
  console.log(ds.length + ' bài học, ' + tong.length + ' đề, đã dịch ' + daDich + ', còn thiếu ' + (tong.length - daDich));

}

async function sinh() {
  const ds = [...docNguon().values()];
  baoCao(ds);
  const track = doc(path.join(bo, '_track.json'));
  const muc = new Map(track.modules.map((m) => [m.slug, m]));
  const modules = new Map();
  const ghi = [];
  const dau = 'import { themLuyen } from "./_tu-luyen.mjs";\n';
  for (const { lesson, du } of ds) {
    if (!du) continue;
    const { slug } = lesson;
    const tep = path.join(goc, slug + '.mjs');
    const cu = fs.existsSync(tep) ? fs.readFileSync(tep, 'utf8') : '';
    const daSinh = cu.includes(dau);
    const gocCu = cu && !daSinh ? (await import(pathToFileURL(tep).href)).default : null;
    const m = daSinh ? (await import(pathToFileURL(tep).href)).default : themLuyen(slug, gocCu);
    modules.set(slug, m);
    if (!daSinh) {
      const goi = 'themLuyen(' + JSON.stringify(slug);
      const noiDung = cu ? cu.replace(/^export default /m, 'const moduleCu = ') + '\n' + dau +
        'export default ' + goi + ', moduleCu);\n' : dau + 'export default ' + goi + ');\n';
      if (cu && !noiDung.includes('const moduleCu = ')) throw new Error(tep + ': không nhận diện được module cũ');
      ghi.push([tep, noiDung]);
    }
    const meta = muc.get(slug);
    const level = lesson.chuong <= 3 ? 'BEGINNER' : 'INTERMEDIATE';
    muc.set(slug, {
      slug, name: meta?.name ?? m.ten, level: meta?.level ?? level,
      description: 'Luyện: ' + lesson.title.split('|||').at(-1) + ' · ' + m.de.length + ' đề',
    });
  }
  kiemTen(modules);
  const thuTu = new Map(baiHoc.map((b, i) => [b.slug, i]));
  track.modules = [...muc.values()].sort((a, b) => thuTu.get(a.slug) - thuTu.get(b.slug));
  for (const [tep, noiDung] of ghi) fs.writeFileSync(tep, noiDung);
  fs.writeFileSync(path.join(bo, '_track.json'), JSON.stringify(track, null, 2) + '\n');
  console.log('Đã khai ' + modules.size + ' module.');
  if (modules.size) {
    const xuat = path.resolve(bo, '../../../scripts/codelab-xuat-de.mjs');
    const r = spawnSync(process.execPath, [xuat, '--track', track.slug], { stdio: 'inherit' });
    if (r.status !== 0) throw new Error('Xuất JSON thất bại.');
  }
  if (ds.some((b) => !b.du)) process.exitCode = 1;
}

if (process.argv[1] === import.meta.filename) {
  sinh().catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  });
}

function xenKe(ds) {
  const de = [];
  for (const kho of ['EASY', 'MEDIUM', 'HARD']) {
    const loc = (loai) => ds.filter((e) => e.chung.doKho === kho && e.loai === loai);
    const cau = loc('cau');
    const bai = loc('bai');
    for (let i = 0; i < Math.max(cau.length, bai.length); i++) {
      if (cau[i]) de.push(tracNghiem(cau[i]));
      if (bai[i]) de.push(terminal(bai[i]));
    }
  }
  return de;
}

export function themLuyen(slug, cu) {
  const nhom = docNguon().get(slug);
  if (!nhom?.du) {
    if (cu) return cu;
    throw new Error(slug + ': thiếu nguồn hoặc bản dịch. Chạy lại _tu-luyen.mjs.');
  }
  const moi = xenKe(nhom.danhSach);
  return {
    ...(cu ?? { slug, ten: nhom.lesson.title.split('|||')[0], khoa: KHOA, baiHoc: slug }),
    de: [...(cu?.de ?? []), ...moi],
  };
}
