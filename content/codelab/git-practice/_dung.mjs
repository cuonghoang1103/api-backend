import { readFileSync, writeFileSync } from 'node:fs'
import { render, plain } from './nguon/_giai.mjs'
import { definitions } from './nguon/_tu.mjs'
import { lessons } from './nguon/_ds.mjs'
import { setup, lines } from './nguon/_kho.mjs'
import { bi, esc, pre, c, q, ord, tinh } from '../authentication-practice/nguon/_auth.mjs'
import { xaoTheoKhoa } from '../_chung/tracNghiem.mjs'

const { data, version } = JSON.parse(readFileSync(new URL('nguon/_mau.json', import.meta.url)))
const extraData = JSON.parse(readFileSync(new URL('nguon/_mau-7-13.json',import.meta.url))).data
Object.assign(extraData,JSON.parse(readFileSync(new URL('nguon/_mau-cuoi.json',import.meta.url))).data)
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
const positions = [...xaoTheoKhoa(choices.slice(0,84).map((_,i)=>i%4),'git-practice-v112'),
  ...xaoTheoKhoa(choices.slice(84,136).map((_,i)=>i%4),'git-practice-v4'),
  ...xaoTheoKhoa(choices.slice(136).map((_,i)=>i%4),'git-practice-v20')]
const rubric = (d,i) => '<ol>'+d.rubric.map(r => '<li>'+esc(local(r,i))+'</li>').join('')+'</ol>'
const stepsHtml = (ask,i) => {
  const parts = local(ask,i).split(/(?<=\.) (?=[A-ZÀ-Ỹ])/u)
  if (parts.length===1) parts.push(i?'Chạy check.sh và đối chiếu kết quả bên dưới.':'Run check.sh and compare the output below.')
  return '<ol>'+parts.map(s=>'<li>'+esc(s)+'</li>').join('\n')+'</ol>'
}

function build(m, d, n) {
  const {kind, title, story, ask, show, check, solve, options, steps, why, hints} = d
  const {initial, seen, result} = (data[m.slug + '/' + (n+1)] ?? extraData[m.slug + '/' + (n+1)])
  const rank = {read:0,predict:0,order:1,manual:m.lab?2:1,incident:2,interview:3}[kind]
  const text = (s,i) => typeof s==='string' ? local(s,i) : s[i?'vi':'en']
  const prompt = both(i => {
    const glossary = definitions(d,i,Number(m.number.split('.')[0])).map(item=>{
      const [term, meaning] = item.split(' · ')
      const [name, english] = term.split(' (')
      return '<li><strong>'+esc(i && !/^[A-Z]{2,}/.test(name)?name.toLowerCase():name)+'</strong>'+(english?' ('+esc(english):'')+': '+esc(meaning)+'</li>'
    })
    const newer = Number(m.number.split('.')[0])>=7
    const start = newer && !show?.includes('git status -sb') && !d.excerpt && kind!=='manual'
      ? pre(lines(d.initial ?? 'git status -sb',initial.trimEnd())) : ''
    const clones = d.initial ? para(i?'Rin làm trong bản sao a, Teo làm trong bản sao b. Cả hai dùng kho chung cục bộ hub.git.':'Rin works in clone a and Teo works in clone b. Both use the local shared repository hub.git.') : ''
    const taskTitle = newer ? '<h4>'+esc(text(title,i))+'</h4>' : ''
    const source = d.excerpt ? para(d.logSource ? text(d.logSource,i) : i?'Log đã ghi trong bài học · Mốc 12':'Recorded lesson log · Milestone 12')+pre(d.excerpt) : ''
    return taskTitle + (glossary.length?'<h4>'+(i?'Từ dùng trong bài':'Terms in this exercise')+'</h4><ul>\n'+glossary.join('\n')+'\n</ul>':'') + para(text(story,i)) + clones + source + start + (show ? pre(lines(show, seen)) : '')
  })
  const prose=d.prose({initial,seen,result})
  const report = both(i => para(text(prose,i)))
  const key=m.number+'/'+(n+1)
  const revised=both(i=>render(key,d,i))
  // Câu hiện ngay sau khi nộp và tệp đáp án dùng chung lời giải đã soạn tay.
  const note2=plain(key,0) ? plain(key,0)+'|||'+plain(key,1) : prose
  const sample = both(i => para(i ? 'Đối chiếu trên kho mẫu' : 'Check against the sample repository') + pre(lines(check,result)))
  const meta = {
    tieuDe: m.number+' · '+pair(title)[0], ngonNgu:'text', dangBai:m.lab?'lab':'practice',
    doKho:['EASY','MEDIUM','HARD','HARD'][rank], phut:m.lab?45:({read:4,predict:6,order:9,manual:18,incident:12,interview:8})[kind],
    khaiNiem:[m.topic, pair(label[kind])[0], 'Git'], tienQuyet:['Bash'],
    the:['git',kind,local(level[rank],1)], dauVao:story, dauRa:ask,
    rangBuoc:['Use the repository state shown.|||Dựa vào trạng thái kho đã cho.'],
    goiY:hints, loiHayGap:d.mistakes,
    yeuCau:[], moTa:prompt,
    viDu:[{input:d.initial ?? 'git status -sb', output:initial, explanation:'Starting state before the commands in the question.|||Trạng thái ban đầu trước các lệnh trong câu hỏi.'}]
  }
  if (options || steps) {
    const explain = both(i => (text(revised,i) || text(report,i)) + text(sample,i))
    const words = options?.map(s => s.includes('|||') ? pair(s).map(esc).join('|||') : c(s))
    const question = steps ? ord('q1',pair(ask),steps.map(s=>s.includes('\n') ? pre(s) : c(s)),[explain.en,explain.vi])
      : q('q1',pair(ask),words,[explain.en,explain.vi])
    const de = tinh({...meta, loai:steps?'order':'choice', cauHoi:[question]})
    const item = de.tests.cauHoi[0]
    item.giaiThich = explain.en + '|||' + explain.vi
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
    de.moTa = both(i=>text(prompt,i)+para(text(ask,i)))
    de.giaiThich = both(i => text(revised,i) ? (steps ? '' : pre(text(answer,i))) + text(revised,i) + text(sample,i) : pre(text(answer,i)) + text(explain,i))
    de.loiGiai = {'answers.md':lines(answer, note2, check, result)}
    de.khoiDau = {'answers.md':lines(story, d.excerpt, show, seen, ask)}
    return de
  }
  if (kind==='interview') {
    const scale = both(i=>rubric(d,i))
    const follow = both(i=>para(text(d.follow,i)))
    return {...meta, tests:{loai:'manual'},
      khoiDau:{'answer.md':lines(ask,...d.rubric,d.follow)}, loiGiai:{'answer.md':lines(note2,...d.rubric,d.follow)},
      giaiThich:both(i => (text(revised,i) || text(report,i))+text(scale,i)+text(follow,i)),
      moTa:both(i => text(prompt,i)+para(text(ask,i))+para(i?'Tự chấm · Mỗi tiêu chí đạt được tính một điểm.':'Self-check · Give yourself one point per criterion.')+
        text(scale,i)+para(i?'Câu hỏi vặn thêm':'Follow-up')+text(follow,i))}
  }
  const start = setup(d.repo)
  const note = 'Open a new Bash terminal with Git 2.30 or later. On Windows use Git Bash. Continue only when setup.sh prints Lab and the new path. Stay there and close the session when finished.|||Mở phiên Bash mới với Git từ 2.30. Trên Windows dùng Git Bash. Chỉ làm tiếp khi setup.sh in Lab và đường dẫn mới. Ở lại thư mục đó và đóng phiên khi xong.'
  const toolsNote = check.includes('xmllint') ? para('Check that xmllint is available with command -v xmllint before starting.') : ''
  const setupNote = 'This block only builds a sample repository in a temporary directory. Copy the entire block. You can study individual lines later.|||Khối này chỉ dựng kho mẫu trong thư mục tạm. Chép nguyên khối, chưa cần hiểu từng dòng.'
  const compare = 'Run check.sh in the same session. Compare paths, contents and branch names. Hashes, timestamps, machine paths and spacing may differ.|||Chạy check.sh trong cùng phiên. So đường dẫn, nội dung và tên nhánh. Mã băm, giờ, đường dẫn trên máy và khoảng trắng có thể khác.'
  return {...meta, tests:{loai:'manual'}, rangBuoc:[note,compare],
    viDu:[{input:check,output:result,explanation:compare}],
    moTa:both(i => text(prompt,i)+para(text(note,i))+(i && toolsNote?para('Trước khi bắt đầu, dùng command -v xmllint để kiểm tra máy có xmllint.'):toolsNote)+para(text(setupNote,i))+pre(start)+stepsHtml(ask,i)+para(text(compare,i))+pre(check)+
      para((i?'Kết quả mẫu · ':'Sample output · ')+version)+pre(result)),
    khoiDau:{'setup.sh':start,'check.sh':check}, loiGiai:{'solution.sh':solve},
    giaiThich:both(i => (text(revised,i) || pre(solve)+text(report,i))+text(sample,i))}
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
    description:'Khởi động nhanh và Chương 1–16, 18. Từ commit đầu tiên đến phát hành, đóng góp mã nguồn mở và cứu hộ nhóm. Thực hành cục bộ và đọc log bài học.',
    modules:lessons.map(m => ({slug:m.slug,name:m.ten,level:'BEGINNER',description:m.tasks.length+' đề · '+m.tasks.map(t=>pair(t.title)[1]).join(' · ')}))
  }
  for (const m of lessons) {
    writeFileSync(new URL('nguon/'+m.slug+'.mjs',import.meta.url),
      "import { lesson } from '../_dung.mjs'\nexport default lesson(import.meta.url)\n")
  }
  const rows = track.modules.map(m=>'    '+JSON.stringify(m))
  writeFileSync(new URL('_track.json',import.meta.url),JSON.stringify(track,null,2).replace(/"modules": \[[^]*?\n  \]/,'"modules": [\n'+rows.join(',\n')+'\n  ]')+'\n')
  console.log(track.modules.length+' module · '+choices.length+' câu chọn')
}
