// Soát bộ đề Docker: lời văn, cấu trúc, script lab, output thật và JSON đã xuất. Gom mọi lỗi rồi mới in, để sửa một lượt.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { lessons } from './nguon/_ds.mjs'
import { terms, tronTu } from './nguon/_tu.mjs'
import { block, build, script, answerSlot, images, isBlock, option, plain } from './_dung.mjs'
import { coMauLap } from '../_chung/tracNghiem.mjs'

const file = name => new URL(name, import.meta.url)
const load = name => JSON.parse(readFileSync(file(name), 'utf8'))
const errors = []
let id = ''
const ok = (test, message) => { if (!test) errors.push(id + ' · ' + message) }
const same = (a, b, message) => ok(JSON.stringify(a) === JSON.stringify(b), message)
const isPair = p => Array.isArray(p) && p.length === 2 && p.every(s => typeof s === 'string' && s.trim())
const letters = s => plain(s).length
const chapter = number => Number(number.split('.')[0])
/** Chương 1–3 đã duyệt, số đề mỗi dạng phải giữ nguyên. Chương sau tính theo danh sách bài. */
const APPROVED = { read: 15, predict: 16, order: 12, manual: 30, incident: 21, interview: 15 }
const composeImages = ['alpine:3.20', 'nginx:1.27-alpine']

ok(!tronTu('tag', 'staged') && tronTu('tag', 'tag:stable') && !tronTu('PID 1', 'PID 10'), 'biên từ của tronTu sai')

const titles = new Set(), usedBlocks = new Set(), sentences = new Map(), totals = {}, questions = []

function words(d) {
  const pairs = [d.title, d.ask, d.story, d.follow, d.followAnswer, ...d.answer, ...d.hints, ...d.mistakes, ...d.rubric ?? [],
    ...d.kind === 'manual' ? d.steps : [], ...(d.options ?? []).filter(Array.isArray)].filter(Boolean)
  for (const p of pairs) {
    ok(isPair(p), 'thiếu song ngữ: ' + JSON.stringify(p).slice(0, 80))
    for (const s of p) {
      ok((s.match(/`/g) ?? []).length % 2 === 0, 'lẻ dấu nháy ngược: ' + s)
      ok(!/ — |\s{2}|\|\|\|/.test(s), 'ký tự lạ: ' + s)
      ok(!/\p{Extended_Pictographic}/u.test(s), 'có emoji: ' + s)
    }
  }
  for (const s of [...d.hints.flat(), ...d.rubric?.flat() ?? []]) ok(!s.includes('`'), 'gợi ý là chữ thường, không dùng dấu nháy ngược: ' + s)
  // Câu văn dài không được lặp lại ở đề khác: dấu hiệu của câu đệm.
  for (const p of [d.ask, d.story, ...d.answer, ...d.hints, ...d.mistakes].filter(Boolean)) for (const s of p) {
    if (s.length < 45) continue
    ok(!sentences.has(s), 'lặp nguyên câu với ' + sentences.get(s) + ': ' + s)
    sentences.set(s, id)
  }
}
function shape(d) {
  if (d.kind === 'interview') ok(!d.story, 'phỏng vấn không cần tình huống riêng')
  else for (const s of d.story) {
    const n = s.split(/(?<=[.!?]["”]?) (?=["“`]?[A-ZÀ-Ỹ`])/u).length
    ok(n >= 2 && n <= 4 && /[.!?]["”]?$/.test(s), 'tình huống phải 2–4 câu trọn vẹn, đang ' + n + ': ' + s)
  }
  ok(d.hints.length >= 2 && d.mistakes.length >= 2, 'cần 2 gợi ý và 2 lỗi hay gặp')
  for (const m of d.mistakes) ok(/^Bạn .+ vì .+\. Thật ra .+\.$/.test(m[1]), 'lỗi hay gặp phải dạng "Bạn … vì …. Thật ra ….": ' + m[1])
  ok(d.terms.length <= 3, 'quá 3 từ mới')
  const text = i => [d.title[i], d.story?.[i], d.ask?.[i], ...[...d.steps ?? [], ...d.options ?? []].map(s => Array.isArray(s) ? s[i] : s),
    isBlock(d.show) ? block(d.show) : d.show].filter(Boolean).join(' ')
  for (const key of d.terms) {
    ok(terms[key], 'chưa có trong từ điển: ' + key)
    if (terms[key]) for (const i of [0, 1]) ok([key, ...terms[key].slice(2)].some(w => tronTu(w, text(i))), 'từ mới không xuất hiện trong đề: ' + key)
  }
  if (d.kind === 'interview') {
    ok(d.rubric.length >= 3 && d.rubric.length <= 4, 'cần 3–4 ý tự chấm')
    ok(d.follow.every(s => s.endsWith('?')) && isPair(d.followAnswer), 'câu hỏi vặn phải có lời đáp')
    for (const s of d.answer.map(p => p).reduce(([a, b], p) => [a + ' ' + p[0], b + ' ' + p[1]], ['', ''])) {
      const n = s.trim().split(/\s+/).length
      ok(n >= 80 && n <= 120, 'câu trả lời mẫu phải 80–120 từ, đang ' + n)
    }
  } else ok(d.answer.length >= 2, 'lời giải cần nói vì sao đúng và vì sao cách kia sai')
  if (d.kind === 'manual') {
    ok(d.steps.length >= 3, 'bài máy cần từ 3 bước')
    images(d.lab)
  }
  if (d.kind === 'order') ok(d.steps.length >= 4 && new Set(d.steps).size === d.steps.length, 'câu xếp cần từ 4 lệnh khác nhau')
  if (d.options) {
    same(new Set(d.options.map(option)).size, 4, 'cần 4 lựa chọn khác nhau')
    for (const i of [0, 1]) {
      const n = d.options.map(o => letters(Array.isArray(o) ? o[i] : o))
      ok(n[0] <= Math.max(...n.slice(1)) * 1.5, 'đáp án đúng dài quá: ' + n.join('/'))
    }
  }
  for (const s of [d.show, d.after].filter(isBlock)) {
    ok(!usedBlocks.has(s), 'khối ' + s + ' đã dùng ở đề khác')
    usedBlocks.add(s)
    block(s)
  }
  ok(!titles.has(d.title[0]) && !titles.has(d.title[1]), 'trùng tiêu đề ' + d.title[0])
  d.title.forEach(t => titles.add(t))
  totals[d.kind] = (totals[d.kind] ?? 0) + 1
}
/** Tệp Bash đưa cho người học: báo rõ khi thiếu ảnh, chỉ đụng thứ của lab, xem trước rồi mới xoá. */
function scripts(lab) {
  // Volume có từ Chương 7, Compose có từ Chương 9. Lab chương trước dùng tới là viết nhầm chỗ.
  const chuong = Number(lab[1]), banned = chuong < 7 ? /--mount|--volume| -v / : /\s--volume[ =]|\/var\/lib\/docker/
  const label = 'dkp.lab=' + lab, name = 'dkp-' + lab
  const [setup, check, cleanup, solution] = ['setup', 'check', 'cleanup', 'solution'].map(x => script(lab, x))
  for (const [x, code] of Object.entries({ setup, check, cleanup, solution })) {
    ok(!/\bprune\b|--privileged|--network[ =]host|docker\.sock|swarm init|sed -i|readarray|docker rm \s*\$\(/.test(code) && !banned.test(code), lab + '/' + x + ' có lệnh bị cấm')
    ok(!/\/home\/|\/Users\/|192\.168\.|10\.\d+\.\d+\.\d+/.test(code), lab + '/' + x + ' lộ thông tin máy')
    for (const line of code.replace(/<<'TXT'\n[^]*?\nTXT\n/g, '').replaceAll('\\\n', ' ').split('\n')) {
      if (/^\s*#/.test(line)) continue
      if (/docker run\b/.test(line) && !/echo|--rm dkp-/.test(line)) ok(line.includes('--name ' + name) && line.includes('--label ' + label), lab + '/' + x + ' thiếu tên hoặc nhãn: ' + line)
      if (/docker (volume|network) create\b/.test(line) && !/^\s*echo/.test(line)) ok(line.includes(label) && line.includes(name + '-'), lab + '/' + x + ' thiếu tên hoặc nhãn: ' + line)
      if (/docker compose\b/.test(line)) {
        ok(chuong >= 9, lab + '/' + x + ' dùng Compose trước Chương 9')
        // -p đứng trước lệnh con của Compose là tên dự án, không phải cổng.
        const p = /docker compose\b.*? -p (\S+)/.exec(line)
        if (p) ok(p[1].startsWith(name + '-'), lab + '/' + x + ' dự án Compose lạ ' + p[1])
      } else if (/docker (run|create)\b/.test(line)) {
        // Từ tên ảnh trở đi là lệnh chạy trong container, -p ở đó thuộc về chương trình (nc -lk -p 5432).
        const flags = line.split(/ (?:alpine|nginx):/)[0]
        for (const p of flags.matchAll(/ -p (\S+)/g)) ok(/^127\.0\.0\.1:28\d{3}:\d+$/.test(p[1]), lab + ' cổng lạ ' + p[1])
      }
    }
  }
  for (const [x, code] of Object.entries({ setup, solution })) for (const [, yaml] of code.matchAll(/<<'YAML'\n([^]*?)\nYAML\n/g)) composeFile(lab, x, yaml)
  for (const image of images(lab)) ok(setup.includes('docker pull $anh') && setup.includes(image), lab + ' setup phải báo lệnh docker pull khi thiếu ảnh')
  ok(cleanup.includes('--yes'), lab + ' cleanup phải cho xem trước')
  // Container nhận ra bằng nhãn. Tag thì không mang nhãn riêng được, nên nhận ra bằng tên có tiền tố của lab.
  if (/docker rm\b/.test(cleanup)) ok(cleanup.includes('dkp.lab') && cleanup.includes(label), lab + ' cleanup phải kiểm nhãn trước khi xoá container')
  for (const x of (/^for anh in (.+); do$/m.exec(cleanup)?.[1] ?? '').split(' ').filter(Boolean)) ok(x.startsWith(name + ':') || x.startsWith(name + '-') || x.startsWith(name + '.'), lab + ' cleanup đụng ảnh lạ ' + x)
  ok(cleanup.indexOf('exit 0') < cleanup.search(/docker (rm|image rm)/), lab + ' cleanup xoá trước khi hỏi')
  ok(check.includes('CHƯA ĐẠT') && /echo ĐẠT/.test(check), lab + ' check thiếu lời báo')
}
/** Tệp Compose trong setup.sh và solution.sh: ảnh đã có, cổng chỉ mở ở máy, thứ tạo ra đều mang nhãn của lab. */
function composeFile(lab, x, yaml) {
  const at = lab + '/' + x + ' compose: '
  const name = /^name: (.+)$/m.exec(yaml)?.[1]
  if (name) ok(name === 'dkp-' + lab || name.startsWith('dkp-' + lab + '-'), at + 'tên dự án lạ ' + name)
  for (const [, image] of yaml.matchAll(/^\s+image: (.+)$/gm)) ok(composeImages.includes(image), at + 'ảnh lạ ' + image)
  const made = (yaml.match(/^\s+image: /gm) ?? []).length + ['volumes', 'networks'].filter(k => new RegExp('^' + k + ':', 'm').test(yaml)).length
  same((yaml.match(/labels: \[dkp\.lab=(\w+)\]/g) ?? []).filter(s => s.includes('=' + lab + ']')).length, made, at + 'dịch vụ, volume, mạng đều phải có nhãn')
  for (const [, host] of yaml.matchAll(/"([\d.:]*):\d+"/g)) ok(/^127\.0\.0\.1:28\d{3}$/.test(host), at + 'cổng lạ ' + host)
  ok(!/privileged|network_mode|docker\.sock|cap_add|build:/.test(yaml) && !/^\s+- ["']?[./~]/m.test(yaml), at + 'có khoá bị cấm hoặc gắn thư mục máy')
}
function published(m, d, n, payload) {
  const de = build(m, d)
  const item = de.tests.cauHoi?.[0]
  if (item) {
    const shown = item.dapAn.map(k => (item.luaChon ?? item.muc).find(o => o.ma === k).noiDung)
    same(shown, d.options ? [option(d.options[0])] : d.steps.map(option), 'đáp án sau khi xáo không khớp')
    if (d.options) questions.push({ dapAn: item.dapAn, luaChon: d.options })
    if (d.options) same(item.dapAn, [answerSlot(d)], 'vị trí đáp án lệch')
  }
  for (const lang of ['en', 'vi']) {
    ok(de.moTa[lang].length >= 300, 'đề ngắn (' + lang + ')')
    ok(!de.moTa[lang].includes('|||') && !/undefined|\[object/.test(de.moTa[lang] + de.giaiThich[lang]), 'chữ lạ trong đề')
  }
  if (d.kind === 'manual') same(Object.keys(de.khoiDau), ['setup.sh', 'check.sh', 'cleanup.sh'], 'thiếu tệp khởi đầu')
  const e = payload?.exercises[n]
  if (e) {
    same([e.title, e.problemHtml, e.problemHtmlVi, e.testsJson], [de.tieuDe, de.moTa.en, de.moTa.vi, de.tests], 'JSON cũ, chạy lại codelab-xuat-de.mjs')
    ok(e.examplesJson.every(x => !x.output || !d.ask.includes(x.output)), 'ví dụ lặp lại câu hỏi')
  }
}

const track = load('_track.json')
same(track.modules.map(m => [m.slug, m.name]), lessons.map(m => [m.slug, m.ten]), '_track.json cũ, chạy lại _dung.mjs')
for (const m of lessons) {
  id = m.number
  ok(m.tasks.length >= 7 && m.tasks.length <= 8, 'mỗi bài 7–8 đề')
  same(m.tasks.filter(t => t.kind === 'manual').length, 2, 'mỗi bài đúng 2 bài máy')
  const kinds = m.tasks.map(t => t.kind)
  same(kinds.filter(k => k === 'read').length + kinds.filter(k => k === 'interview').length, 2, 'mỗi bài một đề đọc output và một phỏng vấn')
  ok(kinds.includes('predict') && kinds.includes('incident'), 'mỗi bài có ít nhất một dự đoán và một sự cố')
  same([m.tasks[0].kind, m.tasks.at(-1).kind], ['read', 'interview'], 'mở bằng đề đọc output, khép bằng phỏng vấn')
  const json = track.slug + '__' + m.slug + '.json'
  const payload = existsSync(file(json)) ? load(json) : null
  if (payload) same([payload.trackSlug, payload.moduleSlug, payload.lesson, payload.exercises.length],
    [track.slug, m.slug, { course: 'docker', slug: m.slug }, m.tasks.length], 'JSON sai phần đầu')
  else ok(false, 'chưa xuất JSON')
  for (const [n, d] of m.tasks.entries()) {
    id = m.number + '/' + (n + 1) + ' ' + d.kind
    try {
      words(d); shape(d)
      if (d.lab) scripts(d.lab)
      published(m, d, n, payload)
    } catch (e) { errors.push(id + ' · ' + e.message) }
  }
}
id = 'cả bộ'
const approved = {}
for (const t of lessons.filter(m => chapter(m.number) <= 3).flatMap(m => m.tasks)) approved[t.kind] = (approved[t.kind] ?? 0) + 1
for (const k in APPROVED) same(approved[k], APPROVED[k], 'số đề ' + k + ' của Chương 1–3 đã duyệt bị đổi')
same([totals.read, totals.manual, totals.interview], [lessons.length, 2 * lessons.length, lessons.length], 'số đề cố định theo bài bị lệch: ' + JSON.stringify(totals))
ok(!coMauLap(questions), 'vị trí đáp án có mẫu lặp')
const places = [...'abcd'].map(x => questions.filter(q => q.dapAn[0] === x).length)
ok(Math.max(...places) - Math.min(...places) <= 1, 'vị trí đáp án lệch: ' + places.join('/'))
same(readdirSync(import.meta.dirname).filter(f => f.includes('__')).length, lessons.length, 'thừa hoặc thiếu tệp JSON')

const total = Object.values(totals).reduce((a, b) => a + b, 0)
console.log(lessons.length + ' module · ' + total + ' đề · ' + JSON.stringify(totals) + ' · a/b/c/d ' + places.join('/') + ' · ' + usedBlocks.size + ' khối output thật')
if (errors.length) {
  console.log(errors.length + ' lỗi:\n' + errors.map(e => '✗ ' + e).join('\n'))
  process.exitCode = 1
} else console.log('Sạch.')
