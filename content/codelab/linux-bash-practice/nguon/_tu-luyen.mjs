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
  if (!en?.trim() || !vi?.trim() || en === vi || /[À-ỹđĐ]/u.test(en)) return null;
  return bi(en, vi);
}

function chu(s) {
  return esc(s).replace(/\x60([^\x60\n]+)\x60/g, '<code>$1</code>')
    .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replaceAll('\n', '<br>');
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
  return s.split(/\x60{3}[^\n]*\n([\s\S]*?)\n[ \t]*\x60{3}/g).map((phan, i) => {
    if (i % 2) return pre(phan);
    const html = chu(phan.trim());
    return html.trim() ? '<p>' + html + '</p>' : '';
  }).join('');
}

function chuanHoa(d, i, ds, loai, lesson) {
  const nhan = lesson.slug.match(/^lnx-(\d+)-(\d+)/)?.slice(1).join('.') ?? lesson.slug;
  const ten = loai === 'cau' ? 'Predict the output ' + (i + 1) : d.TEN_EN.replaceAll('\x60', '');
  const tieuDe = 'Linux ' + nhan + ' ' + ten;
  const doKho = d.KHO ?? (ds.length === 4 ? ['EASY', 'EASY', 'MEDIUM', 'HARD'][i] : ['EASY', 'MEDIUM'][i]);
  const gt = songNgu(d.GIAI_THICH);
  const chung = { tieuDe, doKho, phut: loai === 'cau' ? 2 : { EASY: 5, MEDIUM: 8, HARD: 12 }[doKho], the, tienQuyet: [lesson.slug] };
  if (loai === 'cau') return { d, loai, chung, gt, du: !!gt && !!songNgu(d.HOI_VI, d.HOI_EN) };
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
    opts, [chu(gt.en), chu(gt.vi)]);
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
  de.giaiThich = bi(dung.noiDung + '<p>' + chu(gt.en) + '</p>', dung.noiDung + '<p>' + chu(gt.vi) + '</p>');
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
  const ma = Buffer.from(KIEM).toString('base64');
  const kiem = [
    'if [ -z "${ct_lab:-}" ] || [ ! -d "$ct_lab" ] || [[ $ct_lab != */' + id + '.???????? ]]; then',
    "  printf '%s\\n' 'CHƯA ĐẠT. Return to the lab directory / Hãy trở lại thư mục bài tập.'",
    "elif ct_check=$(printf '%s' '" + ma + "' | base64 -d) && (cd -- \"$ct_lab\" && bash -c \"$ct_check\"); then",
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
    const chuan = vi ? 'Dán khối chuẩn bị vào Bash để tạo và vào thư mục tạm riêng. Làm bài trong cùng cửa sổ terminal.' :
      'Paste the setup block into Bash to create and enter a fresh temporary directory. Work in the same terminal session.';
    const k = vi ? 'Dán khối kiểm sau khi làm. Lệnh kiểm được mã hoá base64 để tránh nhìn thấy đáp án trước khi thử. Dòng cuối khi đạt là ĐẠT.' :
      'Paste the check after your attempt. The check uses base64 to keep the answer out of sight while you work. A successful run ends with ĐẠT.';
    const batDau = vi ? 'Mở terminal mới, gõ bash rồi nhấn Enter.' : 'Open a new terminal, type bash and press Enter.';
    const lam = vi ? 'Tự gõ lệnh ở dấu nhắc trong thư mục vừa in ra. Các đường dẫn trong đề tính từ đó.' :
      'Type your own commands at the prompt in the printed directory. Paths in the task start there.';
    const them = CHUAN_BI.includes('python3 -c') ? (vi ? 'Cần có python3 để tạo dữ liệu mẫu.' : 'The setup requires python3 to create the sample files.') : '';
    return '<p>' + batDau + ' ' + nen + ' ' + them + '</p><h4>' + (vi ? 'Chuẩn bị' : 'Setup') + '</h4><p>' + chuan + '</p>' + pre(chuanBi) +
      '<h4>' + (vi ? 'Tự làm' : 'Your task') + '</h4><p>' + lam + '</p>' + khoiDe(deTap(d, lang, de[lang])) +
      '<h4>' + (vi ? 'Kiểm tra' : 'Check') + '</h4><p>' + k + '</p>' + pre(kiem);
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
    giaiThich: bi('<p>' + chu(gt.en) + '</p>' + pre(LOI_GIAI.replace(/^#.*\n/gm, '')), '<p>' + chu(gt.vi) + '</p>' + pre(LOI_GIAI)),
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
    for (const b of nhom.filter((b) => !b.du && chuong <= 3)) {
      const thieu = b.danhSach.filter((e) => !e.du).map((e) => e.chung.tieuDe);
      console.log('  Bỏ qua ' + b.lesson.slug + ': ' + thieu.join(', '));
    }
  }
  const daDich = tong.filter((e) => e.du).length;
  console.log(ds.length + ' bài học, ' + tong.length + ' đề, đã dịch ' + daDich + ', còn thiếu ' + (tong.length - daDich));
  console.log('Chờ nguồn: lnx-4-2, lnx-8-3, lnx-9-3, lnx-22-7.');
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
  if (ds.some((b) => b.lesson.chuong <= 3 && !b.du)) process.exitCode = 1;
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
