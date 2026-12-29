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

function songNgu(s) {
  if (!s) return null;
  const [en, vi] = typeof s === 'string' ? s.split('|||') : [s.en, s.vi];
  const gocVi = vi || en;
  const banEn = vi ? en : dich[gocVi];
  if (!banEn?.trim() || !gocVi?.trim() || banEn === gocVi || /[À-ỹđĐ]/u.test(banEn)) return null;
  return bi(banEn, gocVi);
}

function doKho(d, i, n) {
  const muc = { de: 'EASY', vua: 'MEDIUM', kho: 'HARD', easy: 'EASY', medium: 'MEDIUM', hard: 'HARD' };
  const ten = slugify(String(d.DO_KHO ?? d.KHO ?? d.MUC ?? d.doKho ?? ''));
  return muc[ten] ?? ['EASY', 'MEDIUM', 'HARD'][Math.floor(i * 3 / n)];
}

function chuanHoa(d, i, ds, loai, lesson) {
  const thuTu = i + 1;
  const kho = doKho(d, i, ds.length);
  const nhan = lesson.slug.match(/^lnx-(\d+)-(\d+)/)?.slice(1).join('.') ?? lesson.slug;
  const tieuDe = 'Linux ' + nhan + ' ' + (loai === 'cau' ? 'Predict the output' : 'Terminal lab') + ' ' + thuTu;
  const gt = songNgu(d.GIAI_THICH ?? d.GIAI ?? d.GT ?? d.giaiThich ?? d.giai);
  const chung = { tieuDe, doKho: kho, phut: loai === 'cau' ? 2 : 5, the, tienQuyet: [lesson.slug] };
  if (loai === 'cau') return { d, loai, chung, gt, du: !!gt };
  const de = songNgu(d.DE ?? d.DE_BAI ?? d.YEU_CAU ?? d.de);
  const goi = d.GOI_Y ?? d.GOI_Y1 ?? d.goiY ?? d.GOI;
  const goiY = [goi, d.GOI_Y2].flat().filter(Boolean).map(songNgu);
  return { d, loai, chung, gt, de, goiY, du: !!de && !!gt && goiY.length > 0 && goiY.every(Boolean) };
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
  const cau = q('q1', ['What does this command print?' + pre(d.LENH), 'Lệnh này in ra gì?'],
    opts, [esc(gt.en), esc(gt.vi)]);
  const de = tinh({
    ...chung,
    moTa: bi('<p>Trace the command in Bash. Choose the output that matches every line, including spaces and blank lines.</p>' + pre(d.LENH),
      '<p>Đọc lệnh Bash và chọn kết quả khớp từng dòng, kể cả khoảng trắng và dòng trống.</p>' + pre(d.LENH)),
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
  const { dapAn, luaChon } = de.tests.cauHoi[0];
  const dung = luaChon.find((o) => o.ma === dapAn[0]);
  de.loiGiai['answers.md'] = dung.ma + ')\n' + d.DUNG + '\n\n' + gt.en + '\n\n' + gt.vi;
  de.giaiThich = bi(dung.noiDung + '<p>' + esc(gt.en) + '</p>', dung.noiDung + '<p>' + esc(gt.vi) + '</p>');
  return { ...de, the };
}

function terminal({ d, chung, gt, de, goiY }) {
  const { CHUAN_BI, KIEM, LOI_GIAI, SAI, MAC } = d;
  if (![CHUAN_BI, KIEM, LOI_GIAI, SAI].every((s) => typeof s === 'string') || !KIEM.trim() || !LOI_GIAI.trim()) {
    throw new Error(chung.tieuDe + ': thiếu lệnh');
  }
  const id = slugify(chung.tieuDe);
  const chuanBi = [
    'if ct_lab=$(mktemp -d "${TMPDIR:-/tmp}/' + id + '.XXXXXXXX") && cd -- "$ct_lab"; then',
    '  ct_lab=$(pwd -P)',
    CHUAN_BI,
    'else',
    "  printf '%s\\n' 'CHƯA ĐẠT. Cannot enter the lab directory / Không vào được thư mục bài tập.'",
    'fi',
  ].join('\n');
  const ma = Buffer.from(KIEM).toString('base64');
  const kiem = [
    'if [ -z "${ct_lab:-}" ] || [ "$(pwd -P)" != "$ct_lab" ]; then',
    "  printf '%s\\n' 'CHƯA ĐẠT. Return to the lab directory / Hãy trở lại thư mục bài tập.'",
    "elif ct_check=$(printf '%s' '" + ma + "' | base64 -d) && bash -c \"$ct_check\"; then",
    "  printf '%s\\n' 'ĐẠT'",
    'else',
    '  ct_status=$?',
    "  printf '%s\\n' '" + (de.en + ' / ' + de.vi).replaceAll("'", "'\\''") + "'",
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
    return '<p>' + esc(de[lang]) + ' ' + nen + '</p><p>' + chuan + '</p>' + pre(chuanBi) + '<p>' + k + '</p>' + pre(kiem);
  };
  return {
    ...chung,
    ngonNgu: 'text',
    moTa: bi(noiDung('en'), noiDung('vi')),
    yeuCau: [bi('Run the check in the directory created by the setup block.', 'Chạy khối kiểm trong thư mục do khối chuẩn bị tạo.')],
    tests: { loai: 'manual' },
    viDu: [{ input: bi('Run the check after completing the task.', 'Chạy khối kiểm sau khi làm bài.'), output: 'ĐẠT',
      explanation: bi('Look at the last line of the terminal output.', 'Xem dòng cuối trong terminal.') }],
    goiY: [...goiY, bi('Use pwd to confirm where you are working.', 'Dùng pwd để kiểm tra thư mục đang đứng.')],
    loiHayGap: [
      bi('Running the check in a different terminal session.', 'Chạy khối kiểm ở cửa sổ terminal khác.'),
      bi('Pasting the setup again before checking creates a fresh directory.', 'Dán lại khối chuẩn bị trước khi kiểm sẽ tạo thư mục mới.'),
    ],
    khoiDau: { 'setup.sh': chuanBi, 'check.sh': kiem },
    loiGiai: { 'solution.sh': LOI_GIAI },
    giaiThich: bi('<p>' + esc(gt.en) + '</p>' + pre(LOI_GIAI), '<p>' + esc(gt.vi) + '</p>' + pre(LOI_GIAI)),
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
  console.log(ds.length + '/103 bài học, ' + tong.length + '/925 đề, đã dịch ' + tong.filter((e) => e.du).length);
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
    const level = m.de.some((d) => d.doKho !== 'EASY') ? 'INTERMEDIATE' : 'BEGINNER';
    muc.set(slug, {
      slug, name: meta?.name ?? m.ten, level: meta?.level ?? level,
      description: 'Luyện: ' + m.de.map((d) => d.tieuDe.en ?? d.tieuDe).join(' · '),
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
  if (ds.length !== 103 || ds.flatMap((b) => b.danhSach).length !== 925 ||
      ds.some((b) => b.lesson.chuong <= 3 && !b.du)) process.exitCode = 1;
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
