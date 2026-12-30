import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import {render,edited} from './nguon/_giai.mjs'
import { lessons } from './nguon/_ds.mjs'
import { setup, lines } from './nguon/_kho.mjs'
import { pre, esc, c } from '../authentication-practice/nguon/_auth.mjs'
import { thuanChu, coMauLap } from '../_chung/tracNghiem.mjs'

const load = file => JSON.parse(readFileSync(new URL(file,import.meta.url)))
const track = load('_track.json')
const pair = (s,id) => {
  const parts = s.split('|||')
  assert.ok(parts.length===2 && parts.every(t=>t.trim()), id+' thiếu song ngữ')
  return parts
}
function audit(d, e, sample, id) {
  const { initial, seen, result } = sample
  const { kind, title, story, ask, show, solve, check, options, steps } = d
  assert.equal(e.tags[1],kind,id)
  const prompt = [e.problemHtml,e.problemHtmlVi]
  const answer = [e.solutionExplanationHtml,e.solutionExplanationHtmlVi]
  for (const field of [title,story,ask,...e.hintsJson,...e.mistakesJson.map(m=>m.loi)]) pair(field,id)
  for (const m of e.mistakesJson) {
    assert.ok(pair(m.loi,id).every(s=>/[.!?]$/.test(s) && s.split(' ').length>=4),id+' lỗi chưa trọn câu')
  }
  for (const [i, html] of prompt.entries()) {
    assert.ok(!html.replaceAll('|||||||','').includes('|||'),id+' dấu phân cách trong HTML')
    assert.ok(html.includes(esc(pair(story,id)[i])) && thuanChu(html).includes(thuanChu(esc(pair(ask,id)[i]))),id)
    if (show) assert.ok(html.includes(pre(lines(show,seen))),id+' đầu ra đề')
    if (check) assert.ok(answer[i].includes(pre(lines(check,result))),id+' đầu ra giải')
    const revised=render(d.key,d,i)
    const legacy=esc(pair(d.prose(sample),id)[i])
    assert.ok(answer[i].includes(revised??legacy),id+' lời giải')
    if(revised&&solve){
      const commands=[...new Set(solve.split('\n'))]
      assert.deepEqual([...revised.matchAll(/<li>(<code>[\s\S]*?<\/code>)/g)].map(x=>x[1]),commands.map(c),id)
    }
    if (d.excerpt) assert.ok(html.includes(pre(d.excerpt)),id+' thiếu log bài học')
    assert.ok((html.match(/<li><strong>/g)??[]).length<=3,id+' thuật ngữ')
    if (kind==='manual') {
      assert.ok(html.includes('<ol>') && html.includes('Git Bash'),id)
      assert.ok(html.includes(pre(setup(d.repo))) && html.includes(pre(check)) && html.includes(pre(result)),id)
    }
  }
  if (kind==='manual') {
    assert.deepEqual(e.starterCodeJson.map(f=>f.code),[setup(d.repo)+'\n',check+'\n'],id)
    assert.equal(e.solutionCodeJson[0].code,solve+'\n',id)
    assert.equal(e.examplesJson[0].output,result,id)
    assert.ok(e.solutionCodeJson[0].code.includes('git '),id)
  } else {
    assert.equal(e.examplesJson[0].output,initial,id)
  }
  if (kind==='interview') {
    assert.equal(e.gradeKind,'manual',id)
    assert.ok(d.rubric.length>=3 && d.rubric.length<=4,id)
    pair(d.follow,id)
    for (const r of d.rubric) pair(r,id)
    return
  }
  if (!steps && !options) return
  const q = e.testsJson.cauHoi[0]
  const entries = q.luaChon || q.muc
  const actual = q.dapAn.map(key=>entries.find(x=>x.ma===key).noiDung)
  const shown = entries.map(x=>x.noiDung)
  assert.equal(new Set(shown).size,shown.length,id)
  if (steps) {
    assert.equal(e.gradeKind,'order',id)
    assert.deepEqual(actual,steps.map(s=>s.includes('\n')?pre(s):c(s)),id)
    assert.notDeepEqual(actual,shown,id)
  } else {
    assert.equal(e.gradeKind,'choice',id)
    assert.equal(options.length,4,id)
    assert.ok(d.why.length>=4,id+' thiếu giải thích từng phương án')
    const choices = options.map(s=>s.includes('|||')?pair(s,id).map(esc).join('|||'):c(s))
    assert.deepEqual([...shown].sort(),choices.slice().sort(),id)
    assert.equal(actual[0],choices[0],id)
    assert.ok(shown.every(s=>!s.includes('<br>')),id)
    assert.ok(e.mistakesJson.every(m=>!d.why.includes(m.loi)),id)
    const lengths = shown.filter(s=>s!==actual[0]).map(s=>thuanChu(s).length)
    assert.ok(thuanChu(actual[0]).length<=Math.max(...lengths)*1.5,id+' đáp án dài')
    return q
  }
}

export function verify(data) {
  const questions = []
  const titles = new Set()
  const totals = {}
  assert.deepEqual(track.modules.map(m=>m.slug),lessons.map(m=>m.slug))
  assert.equal(readdirSync(import.meta.dirname).filter(f=>f.includes('__')).length,lessons.length)
  for (const m of lessons) {
    const payload = load(track.slug+'__'+m.slug+'.json')
    assert.deepEqual(payload.lesson,{course:'git',slug:m.slug})
    assert.equal(payload.moduleSlug,m.slug)
    assert.equal(payload.trackSlug,track.slug)
    assert.equal(payload.exercises.length,m.tasks.length)
    const range = m.lab ? [1,2] : /^(17\.|15\.[1-3]$)/.test(m.number) ? [1,2] :
      /^(14\.|15\.)/.test(m.number) ? [4,7] : /^(16|18)\./.test(m.number) ? [6,8] :
      m.number.startsWith('13.') ? [7,8] : [5,7]
    assert.ok(m.tasks.length>=range[0] && m.tasks.length<=range[1],m.slug)
    for (const [i,d] of m.tasks.entries()) {
      const id = m.slug+'/'+(i+1)
      const e = payload.exercises[i]
      assert.equal(e.kind,m.lab?'lab':'practice',id)
      assert.ok(!titles.has(e.title),id)
      titles.add(e.title)
      totals[d.kind] = (totals[d.kind]??0)+1
      d.key=m.number+'/'+(i+1)
      const question = audit(d,e,data[id],id)
      if (question) questions.push(question)
      if (JSON.stringify(e).includes('git push --force-with-lease')) {
        assert.equal(m.slug,'git-8-2-force-with-lease',id)
        assert.ok(JSON.stringify(e).includes('refs/heads/mine:'),id)
      }
      assert.doesNotMatch(JSON.stringify(e),/git (?:reset --hard|clean -fd|push --force(?!-with-lease))|\/Users\/|\/private\/var\//,id)
    }
  }
  assert.equal(titles.size,Object.keys(data).length)
  assert.ok(Object.values(totals).every(n=>n<=titles.size*0.4))
  assert.ok(!coMauLap(questions))
  const counts = [...'abcd'].map(letter=>questions.filter(q=>q.dapAn[0]===letter).length)
  assert.equal(new Set(counts).size,1)
  console.log(lessons.length+' module · '+titles.size+' đề · '+JSON.stringify(totals)+' · a/b/c/d '+counts.join('/'))
}
if (process.argv[1]===import.meta.filename) verify({...load('nguon/_mau.json').data,...load('nguon/_mau-7-13.json').data,...load('nguon/_mau-cuoi.json').data})
