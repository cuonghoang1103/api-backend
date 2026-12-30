// Dựng đề Docker từ nguon/bai/*.mjs, output thật ở nguon/ra/*.txt và tệp Bash ở nguon/lab/.
//   node _dung.mjs   ghi _track.json + các tệp nối nguon/dk-*.mjs, rồi dựng thử mọi đề
import { readFileSync, writeFileSync } from 'node:fs'
import { definitions } from './nguon/_tu.mjs'
import { lessons } from './nguon/_ds.mjs'
import { bi, esc, pre, q, ord, tinh } from '../authentication-practice/nguon/_auth.mjs'
import { xaoTheoKhoa, coMauLap } from '../_chung/tracNghiem.mjs'

const file = path => new URL(path, import.meta.url)
const both = fn => bi(fn(0), fn(1))
/** `lệnh` trong lời văn ⇒ <code>lệnh</code> */
export const md = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>')
export const plain = s => s.replaceAll('`', '')
const para = s => '<p>' + md(s) + '</p>'
const list = (tag, xs, i) => '<' + tag + '>' + xs.map(x => '<li>' + md(x[i]) + '</li>').join('') + '</' + tag + '>'
const h = (i, en, vi) => '<h4>' + (i ? vi : en) + '</h4>'
export const script = (lab, name) => readFileSync(file('nguon/lab/' + lab + '/' + name + '.sh'), 'utf8')

/** 'c11a#doc' ⇒ khối output thật trong nguon/ra/c11a.txt */
export const isBlock = s => /^c\d{2,3}[abcd]?#[a-z]+$/.test(s ?? '')
export function block(ref) {
  const [lab, key] = ref.split('#')
  const record = readFileSync(file('nguon/ra/' + lab + '.txt'), 'utf8')
  const parts = record.split(/^### ([a-z]+)\n/m)
  const at = parts.indexOf(key)
  if (parts[0] || at < 1 || at % 2 === 0) throw Error('Thiếu khối ' + ref)
  const data = parts[at + 1].trimEnd()
  if (!data.startsWith('$ ') || !data.includes('\n')) throw Error('Khối ' + ref + ' không có output')
  if (key === 'kiem' && !data.endsWith('\nĐẠT')) throw Error('Khối ' + ref + ' chưa đạt')
  return data
}

// Dung lượng tải về, đo bằng cột CONTENT SIZE của `docker images` (bản cho máy Intel/AMD).
const pullSize = { 'alpine:3.20': 4, 'nginx:1.27-alpine': 22, 'node:22-alpine': 62, 'postgres:17-alpine': 121, 'redis:8-alpine': 46 }
/** Ảnh một lab cần, đọc từ chính setup.sh để hướng dẫn không lệch với script. */
export function images(lab) {
  const code = script(lab, 'setup')
  const found = /^for anh in (.+); do$/m.exec(code)?.[1].split(' ') ?? [/^anh=(\S+)$/m.exec(code)?.[1]]
  for (const x of found) if (!pullSize[x]) throw Error(lab + ' cần ảnh chưa đo dung lượng: ' + x)
  return found
}

/** Các chương đang có, dạng "1–3 và 7–9", tự đổi khi ghép thêm chương. */
const chapters = [...new Set(lessons.map(m => Number(m.number.split('.')[0])))].sort((a, b) => a - b)
  .reduce((runs, n) => (runs.at(-1)?.at(-1) === n - 1 ? runs.at(-1).push(n) : runs.push([n]), runs), [])
  .map(r => r.length > 1 ? r[0] + '–' + r.at(-1) : String(r[0])).join(' và ')
const choices = lessons.flatMap(m => m.tasks.filter(t => t.options))
function positionsForTrack() {
  // Chương 1–3 rồi 7–9 đã duyệt trước, thứ tự lựa chọn của chúng phải giữ nguyên khi chèn Chương 4–6 vào giữa.
  // Chương 10–12 rồi 13–16 viết sau nên lần lượt nối vào cuối.
  const count = test => lessons.filter(m => test(Number(m.number.split('.')[0]))).flatMap(m => m.tasks.filter(t => t.options)).length
  const n13 = count(c => c <= 3), n46 = count(c => c >= 4 && c <= 6), n79 = count(c => c >= 7 && c <= 9), n1012 = count(c => c >= 10 && c <= 12), n1316 = count(c => c >= 13)
  const first = mix(n13, []), last = mix(n79, first).slice(n13)
  return insert(insert(insert(first, n46, last, '46'), n1012, [], '1012'), n1316, [], '1316')
}
/** Chèn thêm câu giữa hai phần đã có: số lượt a/b/c/d bù cho phần đã có, để cả bộ vẫn chia đều. */
function insert(before, count, after, key) {
  if (!count) return [...before, ...after]
  const used = [0, 1, 2, 3].map(x => [...before, ...after].filter(y => y === x).length)
  const fill = Array.from({ length: count }, () => { const x = used.indexOf(Math.min(...used)); used[x]++; return x })
  for (let salt = 0; salt < 1024; salt++) {
    const list = [...before, ...xaoTheoKhoa(fill, 'docker-practice-' + key + '-' + salt), ...after]
    if (!coMauLap(list.map(n => ({ dapAn: ['abcd'[n]], luaChon: [1, 2, 3, 4] })))) return list
  }
  throw Error('Không xáo được')
}
function mix(count, prefix) {
  if (!count) return prefix
  for (let salt = 0; salt < 1024; salt++) {
    const list = prefix.concat(xaoTheoKhoa(Array.from({ length: count }, (_, i) => i % 4), 'docker-practice-' + salt))
    if (!coMauLap(list.map(n => ({ dapAn: ['abcd'[n]], luaChon: [1, 2, 3, 4] })))) return list
  }
  throw Error('Không xáo được')
}
const positions = positionsForTrack()
export const answerSlot = d => 'abcd'[positions[choices.indexOf(d)]]
/** Lựa chọn: [EN, VI] là lời, chuỗi trơn là lệnh hoặc giá trị. */
export const option = o => typeof o === 'string' ? '<code>' + esc(o) + '</code>' : o.map(md).join('|||')
/** Bước xếp: chuỗi trơn là lệnh, cặp [EN, VI] là sự kiện hoặc lời mô tả. */
const stepText = (x, i) => typeof x === 'string' ? x : plain(x[i])
/** Từ mới chỉ giải thích ở đề đầu tiên của bài có dùng nó. */
const fresh = (m, d) => {
  const before = new Set(m.tasks.slice(0, m.tasks.indexOf(d)).flatMap(t => t.terms))
  return { ...d, terms: d.terms.filter(t => !before.has(t)) }
}
const words = (d, i) => definitions(d, i).map(([key, meaning]) => '<li><b>' + esc(key) + '</b>: ' + esc(meaning) + '</li>').join('')

const prepare = (d, i) => {
  const all = images(d.lab)
  const pulls = all.map(x => ('docker pull ' + x).padEnd(32) + (i ? '# tải khoảng ' : '# downloads about ') + pullSize[x] + ' MB')
  return h(i, 'Prepare', 'Chuẩn bị')
    + para(i ? 'Tạo một thư mục trống, lưu ba tệp `setup.sh`, `check.sh`, `cleanup.sh` của bài vào đó rồi mở terminal tại đây. Docker phải đang chạy.'
      : 'Create an empty folder, save the three files `setup.sh`, `check.sh` and `cleanup.sh` there, and open a terminal in it. Docker must be running.')
    + pre([...pulls, 'bash setup.sh'])
    + para(i ? 'Windows thì dùng Git Bash và gõ `export MSYS_NO_PATHCONV=1` một lần trước khi bắt đầu, để đường dẫn như `/tmp` không bị đổi.'
      : 'On Windows use Git Bash and type `export MSYS_NO_PATHCONV=1` once before you start, so that paths such as `/tmp` are left alone.')
}
const finish = (d, i) => h(i, 'Check yourself', 'Tự kiểm')
  + para((i ? 'Làm xong thì chạy `bash check.sh`. Chưa đúng, nó sẽ nói còn thiếu gì. '
    : 'When you are done, run `bash check.sh`. If something is missing it tells you what. ')
    + (d.hide ? (i ? 'Đúng rồi thì dòng cuối là `ĐẠT`.' : 'If all is correct, the last line is `ĐẠT`, which means passed.')
      : (i ? 'Đúng rồi thì thấy như thế này:' : 'A correct solution looks like this (`ĐẠT` means passed):')))
  + (d.hide ? '' : pre(block(d.lab + '#kiem')))
  + h(i, 'Clean up', 'Dọn')
  + para(i ? '`bash cleanup.sh` chỉ cho xem những gì sẽ bị xoá. Danh sách đúng rồi thì chạy `bash cleanup.sh --yes`. Nó chỉ xoá những gì bài này tạo ra.'
    : '`bash cleanup.sh` only shows what would be deleted. If the list is right, run `bash cleanup.sh --yes`. It removes nothing but what this exercise created.')

const levels = { read: 'Làm quen', predict: 'Làm quen', order: 'Vững', manual: 'Vững', incident: 'Như đi làm', interview: 'Phỏng vấn' }
export function build(m, d) {
  const { kind, title } = d
  const news = fresh(m, d)
  const show = isBlock(d.show) ? block(d.show) : d.show
  const intro = i => (d.story ? para(d.story[i]) : '')
    + (news.terms.length ? h(i, 'New words', 'Từ mới') + '<ul>' + words(news, i) + '</ul>' : '') + (show ? pre(show) : '')
  const heading = i => i ? '<p><b>' + esc(title[1]) + '</b></p>' : ''
  const answer = i => d.answer.map(p => para(p[i])).join('')
  const after = i => d.after ? para(i ? 'Chạy thật thì thấy:' : 'This is what a real run shows:') + pre(block(d.after)) : ''
  const meta = {
    tieuDe: m.number + ' · ' + title[0], ngonNgu: 'text', dangBai: 'practice',
    doKho: d.difficulty ?? { read: 'EASY', predict: 'EASY', order: 'MEDIUM', manual: 'MEDIUM', incident: 'HARD', interview: 'HARD' }[kind],
    phut: d.phut ?? { read: 4, predict: 5, order: 5, manual: 15, incident: 8, interview: 8 }[kind],
    khaiNiem: [m.topic, title[0], 'Docker'], tienQuyet: ['Bash'], the: ['docker', kind, levels[kind]],
    goiY: d.hints.map(x => bi(...x)), loiHayGap: d.mistakes.map(x => bi(...x.map(md))), yeuCau: [], viDu: [{ input: '', output: '', explanation: '' }],
  }
  if (d.options || kind === 'order') {
    const why = [0, 1].map(answer)
    const ask = d.ask.map(md)
    const question = kind === 'order' ? ord('q1', ask, d.steps.map(option), why) : q('q1', ask, d.options.map(option), why)
    const de = tinh({ ...meta, loai: kind === 'order' ? 'order' : 'choice', cauHoi: [question] })
    const item = de.tests.cauHoi[0]
    item.giaiThich = why.join('|||')
    if (d.options) {
      const at = x => item.luaChon.find(o => o.ma === x)
      const from = at(item.dapAn[0]), to = at(answerSlot(d))
      ;[from.noiDung, to.noiDung] = [to.noiDung, from.noiDung]
      item.dapAn = [to.ma]
    }
    const right = i => kind === 'order' ? pre(d.steps.map(x => stepText(x, i)))
      : '<p><b>' + (typeof d.options[0] === 'string' ? option(d.options[0]) : md(d.options[0][i])) + '</b></p>'
    de.moTa = both(i => heading(i) + intro(i) + para(d.ask[i])
      + (kind === 'order' ? para(i ? 'Kéo từng mục vào đúng chỗ.' : 'Drag every item into its place.') : ''))
    de.giaiThich = both(i => right(i) + after(i) + answer(i))
    de.khoiDau = { 'answers.md': 'Vì sao bạn chọn như vậy? Viết một câu trước khi bấm Nộp.\nWhy did you choose this? Write one sentence before you submit.\n' }
    const key = kind === 'order' ? d.steps.map(x => stepText(x, 1)).join('\n') : typeof d.options[0] === 'string' ? d.options[0] : d.options[0].map(plain).join('\n')
    de.loiGiai = { 'answers.md': key + '\n' }
    return de
  }
  if (kind === 'interview') return {
    ...meta, tests: { loai: 'manual' },
    moTa: both(i => heading(i) + para(d.ask[i]) + h(i, 'How to practise', 'Cách tập')
      + para(i ? 'Nói to câu trả lời trong 30 đến 45 giây, như đang ngồi trước người phỏng vấn, rồi ghi âm lại để nghe. Đừng đọc lệnh thành danh sách, hãy kể bạn làm gì và vì sao.'
        : 'Answer aloud in 30 to 45 seconds, as if the interviewer sat in front of you, and record yourself. Do not recite commands, say what you do and why.')
      + h(i, 'They will probably ask next', 'Họ thường hỏi vặn tiếp') + para(d.follow[i])),
    khoiDau: { 'answer.md': 'Ghi vài ý chính trước khi nói.\nWrite down a few points before you speak.\n' },
    loiGiai: { 'answer.md': d.answer[0].join('\n\n') + '\n' },
    giaiThich: both(i => h(i, 'A good answer', 'Một câu trả lời tốt') + answer(i)
      + h(i, 'Give yourself one point for each', 'Tự chấm, mỗi ý một điểm') + list('ol', d.rubric, i)
      + h(i, 'The follow-up question', 'Câu hỏi vặn') + para(d.follow[i]) + para(d.followAnswer[i])),
  }
  const solution = script(d.lab, 'solution')
  return {
    ...meta, tests: { loai: 'manual' },
    rangBuoc: [bi('IDs, times and process numbers will differ on your machine.', 'Mã, giờ và số tiến trình trên máy bạn sẽ khác.'),
      bi('If setup.sh says that a name is already in use, run cleanup.sh with --yes and start again.', 'Nếu setup.sh báo tên đã có người dùng, chạy cleanup.sh kèm --yes rồi làm lại.')],
    moTa: both(i => heading(i) + intro(i) + prepare(d, i) + h(i, 'Your task', 'Việc cần làm') + list('ol', d.steps, i) + finish(d, i)),
    khoiDau: Object.fromEntries(['setup', 'check', 'cleanup'].map(x => [x + '.sh', script(d.lab, x)])),
    loiGiai: { 'solution.sh': solution },
    giaiThich: both(i => pre(solution) + (d.hide ? para(i ? 'Kết quả của một lượt chạy thật:' : 'The result of a real run:') + pre(block(d.lab + '#kiem')) : '') + after(i) + answer(i)),
  }
}

export function lesson(url) {
  const slug = url.split('/').at(-1).slice(0, -4)
  const m = lessons.find(l => l.slug === slug)
  return { slug, ten: m.ten, khoa: 'docker', baiHoc: m.baiHoc, gonTruong: true, de: m.tasks.map(d => build(m, d)) }
}
if (process.argv[1] === import.meta.filename) {
  const track = {
    groupSlug: 'cuongthai', slug: 'docker-practice', name: 'Docker · Luyện tập', language: 'text', color: '#2496ED',
    status: 'PUBLISHED', capNhatMoTa: true, level: 'BEGINNER',
    description: 'Chương ' + chapters + '. Theo dõi container, xác định bản ảnh, viết Dockerfile, dựng nhanh nhờ cache, làm ảnh nhỏ và an toàn, lưu và phục hồi dữ liệu, kiểm tra mạng, chạy nhiều dịch vụ với Docker Compose, ráp một hệ thống thật, vận hành và tìm lỗi khi đi làm, dùng Docker lúc viết mã và tự host, làm quen Swarm với Kubernetes, rồi khép lại bằng một dự án trọn vẹn.',
    modules: lessons.map(m => ({ slug: m.slug, name: m.ten, level: 'BEGINNER', description: m.tasks.length + ' đề · ' + m.tasks.map(t => t.title[1]).join(' · ') })),
  }
  for (const m of lessons) writeFileSync(file('nguon/' + m.slug + '.mjs'),
    "import { lesson } from '../_dung.mjs'\nexport default lesson(import.meta.url)\n")
  const rows = track.modules.map(m => '    ' + JSON.stringify(m))
  writeFileSync(file('_track.json'), JSON.stringify(track, null, 2).replace(/"modules": \[[^]*?\n  \]/, '"modules": [\n' + rows.join(',\n') + '\n  ]') + '\n')
  for (const m of lessons) lesson('nguon/' + m.slug + '.mjs')
  console.log(lessons.length + ' module · ' + choices.length + ' câu chọn')
}
