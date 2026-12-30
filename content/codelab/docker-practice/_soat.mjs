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
/** Chương đã duyệt: số đề mỗi dạng phải giữ nguyên. Chương 4–6 mỗi chương có thêm một bài .7 gồm hai bài máy. */
const APPROVED = [
  { ten: 'Chương 1–3', co: n => n <= 3, so: { read: 15, predict: 16, order: 12, manual: 30, incident: 21, interview: 15 } },
  { ten: 'Chương 4–6', co: n => n >= 4 && n <= 6, so: { read: 15, predict: 15, order: 15, manual: 36, incident: 15, interview: 15 } },
  { ten: 'Chương 7–9', co: n => n >= 7 && n <= 9, so: { read: 15, predict: 15, order: 15, manual: 30, incident: 15, interview: 15 } },
  { ten: 'Chương 10–12', co: n => n >= 10 && n <= 12, so: { read: 13, predict: 13, order: 13, manual: 33, incident: 17, interview: 13 } },
  { ten: 'Chương 13–16', co: n => n >= 13, so: { read: 16, predict: 16, order: 14, manual: 32, incident: 36, interview: 16 } },
]
/** Hai bài khép lại toàn bằng việc trên máy: 10.5 ráp cả hệ thống, 12.5 bốn ca trực. */
const TOAN_MAY = { '10.5': 3, '12.5': 4 }
/** Bài kiểm tra cuối khoá gồm sáu ca trực, đều là đề sự cố để làm được cả khi không có Docker trong tay. */
const TOAN_SU_CO = { '16.5': 6 }
/** Dockerfile trong lab chỉ dùng ảnh nền có sẵn, ảnh trống hoặc một stage khai ở trên. */
// Chương 10–12 ráp hệ thống thật nên có thêm Node, Postgres và Redis.
const anhThat = ['node:22-alpine', 'postgres:17-alpine', 'redis:8-alpine']
const nenAnh = ['alpine:3.20', 'nginx:1.27-alpine', 'scratch']
const composeImages = ['alpine:3.20', 'nginx:1.27-alpine']
const chuongLab = lab => Number(/^c1[0-6]\d[abcd]$/.test(lab) ? lab.slice(1, 3) : lab[1])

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
  const chuong = chuongLab(lab), banned = chuong < 7 ? /--volume|docker (?:run|create)\b[^\n|]* -v / : /\s--volume[ =]|\/var\/lib\/docker/
  const label = 'dkp.lab=' + lab, name = 'dkp-' + lab
  const [setup, check, cleanup, solution] = ['setup', 'check', 'cleanup', 'solution'].map(x => script(lab, x))
  for (const [x, code] of Object.entries({ setup, check, cleanup, solution })) {
    // --mount chỉ được đứng ngay sau RUN của Dockerfile. Ở docker run thì phải chờ tới Chương 7.
    const mounts = [...code.matchAll(/--mount(\S*)/g)], trongRun = [...code.matchAll(/^RUN (?:--mount=type=(?:cache|secret|bind)\S* (?:\\\n\s*)?)+/gm)]
    if (chuong < 7) {
      const inRun = trongRun.reduce((n, [s]) => n + s.split('--mount').length - 1, 0)
      const inGrep = code.split('\n').filter(l => /grep .*--mount/.test(l)).reduce((n, l) => n + l.split('--mount').length - 1, 0)
      ok(mounts.length === inRun + inGrep, lab + '/' + x + ' có --mount ngoài bước RUN')
    }
    for (const [, dockerfile] of code.matchAll(/<<'DOCKER'\n([^]*?)\nDOCKER\n/g)) dockerFile(lab, x, dockerfile)
    ok(!/\bprune\b|--privileged|--network[ =]host|docker\.sock|swarm init|sed -i|readarray|docker rm \s*\$\(/.test(code) && !banned.test(code), lab + '/' + x + ' có lệnh bị cấm')
    ok(!/\/home\/|\/Users\/|192\.168\.|10\.\d+\.\d+\.\d+/.test(code), lab + '/' + x + ' lộ thông tin máy')
    for (const line of code.replace(/<<'(TXT|DOCKER)'\n[^]*?\n\1\n/g, '\n').replaceAll('\\\n', ' ').replace(/fail "[^"]*" "[^"]*"/g, 'fail').split('\n')) {
      if (/^\s*#/.test(line)) continue
      if (/docker build\b/.test(line) && !/^\s*echo|docker build --check \S+/.test(line)) for (const [lenh] of line.matchAll(/docker build\b[^;&]*/g)) {
        ok(lenh.includes(' --label ' + label + ' '), lab + '/' + x + ' dựng ảnh thiếu nhãn: ' + line)
        const tags = [...lenh.matchAll(/ -t (\S+)/g)].map(m => m[1])
        ok(tags.length && tags.every(t => t.startsWith(name + ':')) && !/--(push|network|allow|build-context)\b/.test(lenh), lab + '/' + x + ' dựng ảnh sai tên: ' + line)
      }
      // Ảnh của chính lab chạy với --rm thì tự biến mất. Còn lại phải mang tên và nhãn của lab.
      if (/docker run\b/.test(line) && !/^\s*echo/.test(line) && !tuBien(line, name)) ok(line.includes('--name ' + name) && line.includes('--label ' + label), lab + '/' + x + ' thiếu tên hoặc nhãn: ' + line)
      if (/docker (volume|network) create\b/.test(line) && !/^\s*echo/.test(line)) ok(line.includes(label) && line.includes(name + '-'), lab + '/' + x + ' thiếu tên hoặc nhãn: ' + line)
      if (/docker compose\b/.test(line)) {
        ok(chuong >= 9, lab + '/' + x + ' dùng Compose trước Chương 9')
        // -p đứng trước lệnh con của Compose là tên dự án, không phải cổng.
        const p = /docker compose\b.*? -p (\S+)/.exec(line)
        if (p) ok(p[1].startsWith(name + '-'), lab + '/' + x + ' dự án Compose lạ ' + p[1])
      } else if (/docker (run|create)\b/.test(line)) {
        // Từ tên ảnh trở đi là lệnh chạy trong container, -p ở đó thuộc về chương trình (nc -lk -p 5432).
        const flags = line.split(/ (?:alpine|nginx|node|postgres|redis):/)[0]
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
const tuBien = (line, name) => [...line.matchAll(/docker run\b([^|;)]*)/g)].every(([, sau]) => {
  const chu = sau.trim().split(/\s+/), anh = chu.findIndex(c => c.replace(/^"/, '').startsWith(name + ':') || c === name)
  return anh > 0 && chu.slice(0, anh).includes('--rm') && !/ -[a-z]*d /.test(' ' + chu.slice(0, anh).join(' ') + ' ')
})
function dockerFile(lab, x, text) {
  const at = lab + '/' + x + ' Dockerfile: ', stages = []
  ok(/^(#.*\n|ARG .*\n|\n)*FROM /i.test(text), at + 'phải mở bằng FROM')
  for (const [, nen, ten] of text.matchAll(/^FROM (\S+)(?: as (\S+))?/gim)) {
    ok(nenAnh.includes(nen) || chuongLab(lab) >= 10 && anhThat.includes(nen) || stages.includes(nen), at + 'ảnh nền lạ ' + nen)
    if (ten) stages.push(ten)
  }
  for (const [, tu] of text.matchAll(/--from=(\S+)/g)) ok(stages.includes(tu), at + '--from trỏ tới chỗ lạ ' + tu)
  ok(!/\b(apk|apt-get|curl)\b|^ADD https?|wget(?!.*(localhost|127\.0\.0\.1))/m.test(text), at + 'tải từ mạng, máy người học có thể không có mạng')
}
/** Tệp Compose trong setup.sh và solution.sh: ảnh đã có, cổng chỉ mở ở máy, thứ tạo ra đều mang nhãn của lab. */
function composeFile(lab, x, yaml) {
  const at = lab + '/' + x + ' compose: ', heThong = chuongLab(lab) >= 10
  const name = /^name: (.+)$/m.exec(yaml)?.[1]
  if (name) ok(name === 'dkp-' + lab || name.startsWith('dkp-' + lab + '-'), at + 'tên dự án lạ ' + name)
  for (const [, image] of yaml.matchAll(/^\s+image: (.+)$/gm)) ok(composeImages.includes(image) || heThong && (anhThat.includes(image) || image.startsWith('dkp-' + lab + ':')), at + 'ảnh lạ ' + image)
  const made = (yaml.match(/^\s+image: /gm) ?? []).length + (heThong ? khai(yaml)
    : ['volumes', 'networks'].filter(k => new RegExp('^' + k + ':', 'm').test(yaml)).length)
  same((yaml.match(/labels: \[dkp\.lab=(\w+)\]/g) ?? []).filter(s => s.includes('=' + lab + ']')).length, made, at + 'dịch vụ, volume, mạng đều phải có nhãn')
  for (const [, host] of yaml.matchAll(/"([\d.:]*):\d+"/g)) ok(/^127\.0\.0\.1:28\d{3}$/.test(host), at + 'cổng lạ ' + host)
  // Từ Chương 10 được gắn tệp nằm ngay trong thư mục bài, và chỉ để đọc.
  // Từ Chương 13 tập vòng phát triển nên được gắn thư mục con của bài ở chế độ ghi, và có volume ẩn danh che thư mục thư viện.
  const gan = chuongLab(lab) >= 13 ? yaml.replace(/\.\/[\w-][\w./-]*:\/[\w./-]+(:ro)?\b/g, 'x').replace(/^(\s+- )\/[\w./-]+(?=\s*(#.*)?$)/gm, '$1x') : heThong ? yaml.replace(/\.\/[\w./-]+:\/[\w./-]+:ro\b/g, 'x') : yaml
  ok(!/privileged|network_mode|docker\.sock|cap_add|^ {4}build:/m.test(yaml) && !/^\s+- ["']?[./~]/m.test(gan) && !(heThong && /volumes: \[[^\]]*["']?[.~]\//.test(gan)), at + 'có khoá bị cấm hoặc gắn thư mục máy')
}
/** Số volume và mạng khai ở cuối tệp Compose. */
const khai = yaml => [...yaml.matchAll(/^(?:volumes|networks):\n((?: +.*\n?|\n)*)/gm)].flatMap(([, x]) => x.match(/^ {2}[\w-]+:/gm) ?? []).length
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
    ok(!de.moTa[lang].includes('|||') && !/undefined(?! variable|-var)|\[object/.test(de.moTa[lang] + de.giaiThich[lang]), 'chữ lạ trong đề')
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
  const kinds = m.tasks.map(t => t.kind)
  if (m.tongHop) same(kinds, ['manual', 'manual'], 'bài tổng hợp gồm đúng 2 bài máy')
  else if (TOAN_MAY[m.number]) same(kinds, Array(TOAN_MAY[m.number]).fill('manual'), 'bài này chỉ gồm bài máy')
  else if (TOAN_SU_CO[m.number]) same(kinds, Array(TOAN_SU_CO[m.number]).fill('incident'), 'bài này chỉ gồm đề sự cố')
  else {
    ok(m.tasks.length >= 7 && m.tasks.length <= 8, 'mỗi bài 7–8 đề')
    same(kinds.filter(k => k === 'manual').length, 2, 'mỗi bài đúng 2 bài máy')
    same(kinds.filter(k => k === 'read').length + kinds.filter(k => k === 'interview').length, 2, 'mỗi bài một đề đọc output và một phỏng vấn')
    ok(kinds.includes('predict') && kinds.includes('incident'), 'mỗi bài có ít nhất một dự đoán và một sự cố')
    same([kinds[0], kinds.at(-1)], ['read', 'interview'], 'mở bằng đề đọc output, khép bằng phỏng vấn')
  }
  const json = track.slug + '__' + m.slug + '.json'
  const payload = existsSync(file(json)) ? load(json) : null
  if (payload) same([payload.trackSlug, payload.moduleSlug, payload.lesson, payload.exercises.length],
    [track.slug, m.slug, { course: 'docker', slug: m.baiHoc }, m.tasks.length], 'JSON sai phần đầu')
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
for (const { ten, co, so } of APPROVED) {
  const dem = {}
  for (const t of lessons.filter(m => co(chapter(m.number))).flatMap(m => m.tasks)) dem[t.kind] = (dem[t.kind] ?? 0) + 1
  for (const k in so) same(dem[k], so[k], 'số đề ' + k + ' của ' + ten + ' bị đổi')
}
same([...new Set(lessons.map(m => chapter(m.number)))], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], 'thứ tự chương sai')
const thuong = lessons.filter(m => !m.tongHop && !TOAN_MAY[m.number] && !TOAN_SU_CO[m.number]).length
const soMay = lessons.reduce((n, m) => n + (TOAN_SU_CO[m.number] ? 0 : TOAN_MAY[m.number] ?? 2), 0)
same([totals.read, totals.manual, totals.interview], [thuong, soMay, thuong], 'số đề cố định theo bài bị lệch: ' + JSON.stringify(totals))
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
