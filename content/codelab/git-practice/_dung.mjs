import { readFileSync, writeFileSync } from 'node:fs'
import { lessons } from './nguon/_ds.mjs'
import { setup, lines } from './nguon/_kho.mjs'
import { bi, esc, pre, c, q, ord, tinh } from '../authentication-practice/nguon/_auth.mjs'
import { xaoTheoKhoa } from '../_chung/tracNghiem.mjs'

const { data, version } = JSON.parse(readFileSync(new URL('nguon/_mau.json', import.meta.url)))
const pair = s => s.split('|||')
const local = (s,i) => pair(s)[i] ?? s
const both = fn => bi(fn(0), fn(1))
const para = s => '<p>' + esc(s) + '</p>'
const label = {
  read:'Read the evidence|||Đọc kết quả', predict:'Predict|||Dự đoán', order:'Order|||Sắp lệnh',
  manual:'Terminal|||Tự làm', incident:'Incident|||Sự cố', interview:'Interview|||Phỏng vấn'
}
const level = ['Warm-up|||Làm quen','Fluent|||Vững','On the job|||Như đi làm','Interview|||Phỏng vấn']
const choices = lessons.flatMap(m => m.tasks.filter(t => t.options))
const positions = xaoTheoKhoa(choices.map((_, i) => i % 4), 'git-practice-v13')
const tips = {
  read:'Select one conclusion. Point to the line or pair of lines that rules out the other interpretations before you submit.|||Chọn một kết luận. Trước khi nộp, hãy chỉ ra dòng hoặc cặp dòng giúp loại những cách hiểu còn lại.',
  incident:'Choose one response. Check which work it preserves and what the next person would see in the repository.|||Chọn một cách xử lý. Xem cách ấy giữ lại phần việc nào và người tiếp theo sẽ thấy gì trong kho.',
  predict:'Work through the commands in order. Choose one result, then compare your reasoning with the actual Git output after submitting.|||Lần theo các lệnh theo thứ tự. Chọn một kết quả rồi đối chiếu cách suy luận với đầu ra Git thật sau khi nộp.',
  order:'Use every block once. Keep the lines within each block together and check the repository state at each step.|||Dùng mỗi khối đúng một lần. Giữ các dòng trong cùng khối và kiểm trạng thái kho ở từng bước.',
  manual:'Compare the final state with the sample.|||So trạng thái cuối với mẫu.',
  interview:'Answer aloud before scoring yourself.|||Trả lời thành lời trước khi tự chấm.'
}

function build(m, d, n) {
  const {kind, title, story, ask, show, check, solve, options, steps, why, hints} = d
  const {initial, seen, result} = data[m.slug + '/' + (n+1)]
  const rank = {read:0,predict:0,order:1,manual:m.lab?2:1,incident:2,interview:3}[kind]
  const text = (s,i) => typeof s==='string' ? local(s,i) : s[i?'vi':'en']
  const prompt = both(i => para(text(title,i)) + para(text(story,i)) + (show ? pre(lines(show, seen)) : ''))
  const report = both(i => why.map(w => para(text(w,i))).join(''))
  const sample = both(i => para(i ? 'Đối chiếu trên kho mẫu' : 'Check against the sample repository') + pre(lines(check,result)))
  const meta = {
    tieuDe: m.number+' · '+pair(title)[0], ngonNgu:'text', dangBai:m.lab?'lab':'practice',
    doKho:['EASY','MEDIUM','HARD','HARD'][rank], phut:m.lab?45:({read:4,predict:6,order:9,manual:18,incident:12,interview:8})[kind],
    khaiNiem:[m.topic, pair(label[kind])[0], 'Git'], tienQuyet:['Bash'],
    the:['git',kind,local(level[rank],1)], dauVao:story, dauRa:ask,
    rangBuoc:['Use the repository state shown.|||Dựa vào trạng thái kho đã cho.'],
    goiY:hints, loiHayGap:options?why.slice(1):why.slice(-2),
    yeuCau:[ask,tips[kind]].map(s=>bi(...pair(s))), moTa:prompt,
    viDu:[{input:'git status -sb', output:initial, explanation:'Starting state before the commands in the question.|||Trạng thái ban đầu trước các lệnh trong câu hỏi.'}]
  }
  if (options || steps) {
    const explain = both(i => text(report,i) + text(sample,i))
    const words = options?.map(s => s.includes('|||') ? pair(s).map(esc).join('<br>') : c(s))
    const question = steps ? ord('q1',pair(ask),steps.map(s=>s.includes('\n') ? pre(s) : c(s)),[explain.en,explain.vi])
      : q('q1',pair(ask),words,[explain.en,explain.vi])
    const de = tinh({...meta, loai:steps?'order':'choice', cauHoi:[question]})
    const item = de.tests.cauHoi[0]
    item.giaiThich = explain.en + explain.vi
    if (options) {
      // Giữ bộ xáo theo nội dung, đổi chỗ đúng một cặp khi cần cân bằng toàn bộ track.
      const from = 'abcd'.indexOf(item.dapAn[0])
      const to = positions[choices.indexOf(d)]
      const list = item.luaChon
      const swap = list[from].noiDung
      list[from].noiDung = list[to].noiDung
      list[to].noiDung = swap
      item.dapAn = ['abcd'[to]]
    }
    const answer = steps ? solve : options[0]
    de.moTa = prompt
    de.giaiThich = both(i => pre(text(answer,i)) + text(explain,i))
    de.loiGiai = {'answers.md':lines(answer, ...why, check, result)}
    de.khoiDau = {'answers.md':lines(story, show, seen, ask)}
    return de
  }
  if (kind==='interview') {
    const scale = both(i => '<ol>'+d.rubric.map(r => '<li>'+esc(text(r,i))+'</li>').join('')+'</ol>')
    return {...meta, tests:{loai:'manual'},
      yeuCau:[...meta.yeuCau,bi('Give yourself one point per criterion.','Mỗi tiêu chí đạt được tính một điểm.')],
      khoiDau:{'answer.md':lines(ask,...d.rubric)}, loiGiai:{'answer.md':lines(d.answer,...d.rubric)},
      giaiThich:both(i => para(text(d.answer,i))+text(scale,i)+text(report,i)),
      moTa:both(i => text(prompt,i)+text(scale,i))}
  }
  const start = setup(d.repo)
  const note = 'Use a fresh Bash terminal with Git 2.30 or newer. Read and paste setup.sh. Continue only if you see Lab and the new path. Stay in that directory. Close the terminal when done.|||Mở terminal Bash mới với Git từ 2.30. Đọc rồi dán setup.sh. Chỉ làm tiếp khi thấy Lab và đường dẫn mới. Giữ nguyên thư mục này. Đóng terminal khi xong.'
  const compare = 'Run check.sh in the same session. Compare paths, contents and branch names. Hashes, timestamps, machine paths and spacing may differ.|||Chạy check.sh trong cùng phiên. So đường dẫn, nội dung và tên nhánh. Mã băm, giờ, đường dẫn trên máy và khoảng trắng có thể khác.'
  return {...meta, tests:{loai:'manual'}, rangBuoc:[note,compare],
    viDu:[{input:check,output:result,explanation:compare}],
    moTa:both(i => text(prompt,i)+para(text(note,i))+pre(start)+para(text(ask,i))+para(text(compare,i))+pre(check)+
      para((i?'Kết quả mẫu · ':'Sample output · ')+version)+pre(result)),
    khoiDau:{'setup.sh':start,'check.sh':check}, loiGiai:{'solution.sh':solve},
    giaiThich:both(i => pre(solve)+text(report,i)+text(sample,i))}
}

export function lesson(url) {
  const slug = url.split('/').at(-1).slice(0,-4)
  const m = lessons.find(l => l.slug===slug)
  return {slug,ten:m.ten,khoa:'git',baiHoc:slug,gonTruong:true,de:m.tasks.map((d,i)=>build(m,d,i))}
}

if (process.argv[1] === import.meta.filename) {
  const track = {
    groupSlug:'cuongthai',slug:'git-practice',name:'Git & GitHub · Luyện tập',language:'text',color:'#E65331',
    status:'PUBLISHED',capNhatMoTa:true,level:'BEGINNER',
    description:'Chương 1–3. Đọc trạng thái, xem lịch sử, tách nhánh và xử lý xung đột trong kho mẫu. Tự làm trên máy và tập trả lời phỏng vấn.',
    modules:lessons.map(m => ({slug:m.slug,name:m.ten,level:'BEGINNER',description:m.tasks.length+' đề · '+m.tasks.map(t=>pair(t.title)[1]).join(' · ')}))
  }
  for (const m of lessons) {
    writeFileSync(new URL('nguon/'+m.slug+'.mjs',import.meta.url),
      "import { lesson } from '../_dung.mjs'\nexport default lesson(import.meta.url)\n")
  }
  writeFileSync(new URL('_track.json',import.meta.url),JSON.stringify(track,null,2)+'\n')
  console.log(track.modules.length+' module · '+choices.length+' câu chọn')
}
