/** npx tsx --test src/services/course/moTaEn.test.ts */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import { bamCau, moTaBaiEn, themMoTaEn, xoaDemMoTaEn } from './moTaEn.js';

const thuMuc = fs.mkdtempSync(path.join(os.tmpdir(), 'mota-en-'));
const VI = 'Ba lệnh đầu tiên\nvà cách đọc  dấu nhắc';
before(() => {
  process.env.COURSES_EN_DIR = thuMuc;
  fs.writeFileSync(path.join(thuMuc, 'linux.json'), JSON.stringify({ [bamCau(VI)]: 'Your first three commands and how to read the prompt' }));
  xoaDemMoTaEn();
});
after(() => { delete process.env.COURSES_EN_DIR; fs.rmSync(thuMuc, { recursive: true, force: true }); });

it('mã băm không đổi theo NFD/NFC, xuống dòng, khoảng trắng thừa; đổi khi sửa chữ', () => {
  const goc = bamCau(VI);
  for (const s of [VI.normalize('NFD'), `  ${VI}\n`, 'Ba lệnh đầu tiên và cách đọc dấu nhắc', VI.replace('\n', '\r\n')]) assert.equal(bamCau(s), goc);
  assert.notEqual(bamCau(VI.replace('Ba', 'Bốn')), goc);
});

it('mã băm khớp script Python', (t) => {
  const py = 'import importlib.util,sys;s=importlib.util.spec_from_file_location("k",sys.argv[1]);k=importlib.util.module_from_spec(s);s.loader.exec_module(k);print(k.bam(sys.stdin.read()),end="")';
  let ra: string;
  try { ra = execFileSync('python3', ['-c', py, path.resolve('scripts/khoa-hoc-dich-en.py')], { input: VI.normalize('NFD'), encoding: 'utf8' }); }
  catch { t.skip('không có python3'); return; }
  assert.equal(ra, bamCau(VI));
});

const khoa = (slug: string) => ({ slug, description: 'Shell|||Vỏ', requirements: null, sections: [{ description: VI, lessons: [{ description: 'Chưa dịch' }, { description: VI }] }] });
it('thêm trường …En, giữ nguyên trường cũ, bỏ qua câu đã song ngữ và câu chưa dịch', () => {
  const k = khoa('linux'); const r = themMoTaEn(k, true) as any;
  assert.equal(r.coEnBai, true);
  assert.ok(!('descriptionEn' in (themMoTaEn(k) as any).sections[0].lessons[1]), 'không xin ?en=1 thì không gửi EN của bài');
  assert.deepEqual(moTaBaiEn('linux', VI), { descriptionEn: r.sections[0].descriptionEn });
  assert.deepEqual(moTaBaiEn('linux', null), {});
  assert.equal(r.sections[0].descriptionEn, 'Your first three commands and how to read the prompt');
  assert.equal(r.sections[0].description, VI);
  assert.equal(r.sections[0].lessons[1].descriptionEn, r.sections[0].descriptionEn);
  assert.ok(!('descriptionEn' in r.sections[0].lessons[0]) && !('descriptionEn' in r));
  assert.equal((k.sections[0] as any).descriptionEn, undefined);
});

it('thiếu tệp hoặc slug lạ ⇒ trả y nguyên, không ném lỗi', () => {
  for (const s of ['chua-co', '../linux', '']) { const k = khoa(s); assert.equal(themMoTaEn(k), k); }
});

it('tên "EN|||VI" có nửa EN còn tiếng Việt: thay nửa EN, giữ nửa VI; tên khác để nguyên', () => {
  const xau = '📑 Session 4 — Tiết 1:|||📑 Buổi 4 — Tiết 1:', tot = 'Chapter 1|||Chương 1';
  fs.writeFileSync(path.join(process.env.COURSES_EN_DIR!, 'nhat.json'), JSON.stringify({ [bamCau(xau)]: '📑 Session 4 — Period 1' })); xoaDemMoTaEn();
  const k = { slug: 'nhat', title: tot, sections: [{ title: xau, lessons: [{ title: xau }, { title: tot }, { title: 'Chỉ tiếng Việt' }] }] };
  for (const en of [false, true]) {
    const r = themMoTaEn(k, en);
    assert.equal(r.sections[0].title, '📑 Session 4 — Period 1|||📑 Buổi 4 — Tiết 1:');
    assert.deepEqual(r.sections[0].lessons.map((l) => l.title), [r.sections[0].title, tot, 'Chỉ tiếng Việt']);
    assert.equal(r.title, tot);
  }
  assert.equal(k.sections[0].title, xau, 'không sửa dữ liệu gốc');
  assert.deepEqual(moTaBaiEn('nhat', null, xau), { title: '📑 Session 4 — Period 1|||📑 Buổi 4 — Tiết 1:' });
  assert.deepEqual(moTaBaiEn('nhat', null, tot), {});
});

it('tệp dịch thật: mọi giá trị là tiếng Anh sạch, không dấu |||, không còn dấu che', () => {
  const dir = path.resolve('content/courses-en');
  for (const f of fs.readdirSync(dir)) for (const v of Object.values(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as Record<string, string>)) {
    assert.ok(typeof v === 'string' && v.trim() && !/\|\|\||⟦|⟧/.test(v), `${f}: ${v}`);
  }
});

it('khoá ở /courses và môn Academy đã có tệp dịch: câu mô tả tiếng Việt nào cũng có bản EN (sửa câu gốc thì phải dịch lại, không thì bản EN hiện tiếng Việt)', async () => {
  const CO_DAU = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữự]/i;
  const RIENG = new Set(['nang-cap-ban-than']); // khoá riêng của chủ trang, không có bản EN
  const thieu: string[] = [];
  for (const dir of ['courses', 'academy']) for (const f of fs.readdirSync(`content/${dir}`).filter((x) => x.endsWith('.mjs') && !x.startsWith('_'))) {
    const m = (await import(pathToFileURL(path.resolve('content', dir, f)).href)).default as { course?: { slug: string } & Record<string, unknown>; sections?: Record<string, unknown>[] } | undefined;
    if (!m?.course || RIENG.has(m.course.slug)) continue;
    const tep = `content/courses-en/${m.course.slug}.json`;
    if (dir === 'academy' && !fs.existsSync(tep)) continue; // môn khung, chưa dịch
    const tu = fs.existsSync(tep) ? JSON.parse(fs.readFileSync(tep, 'utf8')) as Record<string, string> : {};
    for (const o of [m.course, ...(m.sections ?? [])]) for (const t of ['shortDescription', 'description', 'requirements', 'whatYouLearn']) {
      const v = o[t];
      if (typeof v === 'string' && !v.includes('|||') && CO_DAU.test(v) && !tu[bamCau(v)]) thieu.push(`${m.course.slug} · ${t}: ${v.slice(0, 60)}`);
    }
  }
  assert.deepEqual(thieu, []);
});
