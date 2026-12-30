import fs from 'node:fs';
import { ham } from '../../python-practice/nguon/_py.mjs';
import { md, esc } from '../../../courses/python/_chung.mjs';
import { modun } from './_fa.mjs';
import { format } from './_ruff.mjs';

import van4 from './_van4.mjs';
import van4b from './_van4b.mjs';
import van5 from './_van5.mjs';
import van5b from './_van5b.mjs';
import van6 from './_van6.mjs';
import van7 from './_van7.mjs';
import van7b from './_van7b.mjs';

const descriptions = new Map();
for (const block of [van4, van4b, van5, van5b, van6, van7, van7b].join('\n').trim().split(/\n\s*\n/)) {
  const [title, ...lines] = block.split('\n');
  if (lines.length !== 10 || descriptions.has(title)) throw Error(title);
  descriptions.set(title, lines);
}

const caller = fs.readFileSync(new URL('./caller.py', import.meta.url), 'utf8');
export const app = 'from fastapi import FastAPI, HTTPException\napp = FastAPI()\n';
const pair = text => {
  const both = text.split('|');
  if (both.length !== 2) throw Error(text);
  return both;
};
const py = v => {
  if (Array.isArray(v)) return '[' + v.map(py).join(', ') + ']';
  if (v && typeof v === 'object') return '{' + Object.entries(v).map(([k,x])=>py(k)+': '+py(x)).join(', ') + '}';
  if (typeof v === 'string') return "'" + v.replaceAll('\\','\\\\').replaceAll("'","\\'").replaceAll('\n','\\n').replaceAll('\r','\\r') + "'";
  return v === null ? 'None' : String(v).replace('true','True').replace('false','False');
};
const prep = `import caller
from fastapi.testclient import TestClient
client = TestClient(app, raise_server_exceptions=False)
from probe import reply`;
const probe = `def reply(r):
    if not r.content:
        return [r.status_code, ""]
    if "json" in r.headers.get("content-type",""):
        return [r.status_code, r.json()]
    return [r.status_code, r.text]
`;
const clock = `# Use a monotonic clock when running locally.
try:
    from caller import now
except ModuleNotFoundError:
    from time import monotonic as now
`;
const method = call => call.match(/^(GET|POST|PATCH|PUT|DELETE) (\S+)(?: (.*))?$/);
export function action(call) {
  const parts = method(call);
  if (!parts) return call;
  const [, verb, url, body] = parts;
  return 'reply(client.'+verb.toLowerCase()+'('+json(url)+(body?', json='+py(JSON.parse(body)):'')+'))';
}
const json = JSON.stringify;
const replace = (code, change) => {
  if (typeof change === 'string') return change;
  const [old, value] = change;
  if (!code.includes(old) || old === value) throw Error('Sai mẫu ' + old);
  return code.replace(old, value);
};
const file = (code, starter) => ({ 'main.py': format(code, starter) });
const run = call => `from fastapi.testclient import TestClient
from main import app

# Run with python try_api.py.
with TestClient(app, raise_server_exceptions=False) as client:
    response = client.${call}
    print(response.status_code, response.text)
`;
const local = (call, status) => {
  return 'Trên máy mình, lưu `main.py`, chạy `fastapi dev`, mở `/docs` rồi thử `'+call+'` để thấy `'+status+'`.|Save `main.py`, run `fastapi dev`, open `/docs` and try `'+call+'` for `'+status+'`.';
};
const ask = call => {
  const [expr, expected, setup='', label] = call;
  const request = action(expr);
  const title = label ?? [setup, expr].filter(Boolean).join('\n');
  const before = [prep,setup].filter(Boolean).join('\n');
  return [request,[title,title],{truoc:before,mong:py(expected)}];
};

// Mỗi bài khai báo mô tả, yêu cầu, hai gợi ý, ba đoạn giải thích và hai lỗi.
export function task(ten, source, cases, changes, opts = {}) {
  const [name, en] = pair(ten);
  const imports = source.includes('HTTPException') ? app : 'from fastapi import FastAPI\napp = FastAPI()\n';
  const code = imports + source;
  const read = !changes;
  const [story, ready, rules, first, second, flow, failure, advice, ...errors] = opts.prose ?? descriptions.get(name);
  const [viRules, enRules] = pair(rules).map(text => text.split('~'));
  if (viRules.length !== enRules.length) throw Error(name);
  const req = viRules.map((rule, i) => rule + '|' + enRules[i]);
  const [bad1,bad2,alt] = changes ?? [1, 2, 3];
  const checks = cases.map(ask);
  if (opts.setup) {
    for (const check of checks) {
      check[2].truoc = check[2].truoc.replace(prep, prep + '\n' + opts.setup);
    }
  }
  if (checks.length < 3 || !alt || !bad2) throw Error(name);
  const answer = read ? code + '\n\ndef predict():\n    return ' + py(cases.map(c=>c[1])) + '\n' : code;
  const start = read ? code + '\n\ndef predict():\n    return []\n' : opts.fix ? replace(code,bad1) : opts.start ? imports + opts.start : code.split(/\n(?=@app\.)/)[0]+'\n';
  const values = cases.map(c=>c[1]);
  const distinct = [...new Map(values.map(v=>[json(v),v])).values()];
  const wrong = read ? distinct.slice(0,2).map(v=>values.map(()=>v)) : [bad1,bad2];
  if(wrong.length!==2) throw Error(name);
  const other = read ? code + '\n\ndef predict():\n    return list((' + cases.map(c=>py(c[1])).join(', ') + '))\n' : replace(answer,alt);
  const learn = read ? [
    'Đoán xem mỗi lệnh dưới đây trả về gì, rồi ghi ba kết quả vào danh sách mà `predict()` trả về.|Predict the result of each command below. Put the three results in the list returned by `predict()`.',
    'Mỗi nhóm bắt đầu với một ứng dụng mới. Nếu có nhiều dòng, hãy lần theo từng dòng và ghi kết quả của dòng cuối.|Each group starts with a fresh app. Follow the lines in order and record the last result.',
    ...req,
  ] : req;
  const options = opts.groups;
  const help = code.includes('import lab_clock') ? {'lab_clock.py':clock,...opts.files} : opts.files ?? {};
  const sample = opts.sample ?? cases[0][0];
  const match = method(sample);
  const call = match ? match[1].toLowerCase()+'('+json(match[2])+(match[3]?', json='+py(JSON.parse(match[3])):'')+')' : 'get("/docs")';
  const solution = file(answer);
  const d = ham({
    ten:[en,name], mo:['',''], yeu:[], gt:['',''], goiY:[first, second].map(x=>pair(x).reverse()),
    loi:errors.map(x=>pair(x).reverse()), kho:options?'HARD':read?'EASY':'MEDIUM',
    phut:options?45:read?7:18, tepChinh:'main.py', can:opts.db?['fastapi','sqlalchemy']:code.includes('from argon2 import')?['fastapi','argon2-cffi']:['fastapi'],
    tepDe:{'caller.py':caller,'probe.py':probe,...help,'try_api.py':opts.localCode??run(call)},
    dau: { "main.py": format(start, true, solution["main.py"]) }, giai: solution, ca: checks,
    sai:wrong.map((c,i)=>['lỗi '+(i+1),{ "main.py": read?code+'\n\ndef predict():\n    return '+py(c)+'\n':replace(code,c) }]),
    dung:[['cách khác',file(other)]],
    viDu:[{input:checks[0][1][0],output:checks[0][2].mong}],
  });
  d.goiY = [first, second].map(text => {
    const [vi, en] = pair(text);
    return { vi, en };
  });
  d.the=['fastapi','python'];
  if (read) {
    for (const [i,k] of d.tests.kiem.entries()) {
      k.truoc += '\nactual = '+k.goi;
      k.goi = '[predict()['+i+'], actual]';
      k.mongDoi=py([cases[i][1],cases[i][1]]);
    }
  }
  if (options) {
    d.dangBai='lab';
    d.diem=100;
    let pos=0;
    d.tests.thangDiem=options.map(([ten,diem,n],i)=>{
      const ma='f'+i;
      for (const k of d.tests.kiem.slice(pos,pos+n)) k.nhom=ma;
      pos+=n;
      return {ma,ten,diem};
    });
    if(pos!==checks.length)throw Error(name);
  }
  for (const [i,lang] of ['vi','en'].entries()) {
    const vi=i===0;
    const para = x=>'<p>'+md(pair(x)[i])+'</p>';
    const rows = (opts.examples ?? cases.slice(0, 2)).map(([expr,v,setup,label,example])=>{
      const sent = example ?? label ?? [setup, expr].filter(Boolean).join('\n');
      const lines = sent.split('\n').map(line => {
        const http = line.match(/^client\.(get|post|delete|patch|put)\((['"])([^'"]+)\2\)$/);
        return http ? http[1].toUpperCase() + ' ' + http[3] : line;
      });
      const received = Array.isArray(v)&&typeof v[0]==='number'&&v[0]>=100 ? v[0]+' · '+json(v[1]):json(v);
      return '<tr><td><code>'+lines.map(esc).join('</code><br><code>')+'</code></td><td><code>'+esc(received)+'</code></td></tr>';
    }).join('');
    const commands=read?'<pre><code>'+esc(checks.map(c=>c[1][0]).join('\n\n'))+'</code></pre>':'';
    const tail=read?'':para(opts.tryIt??local(sample, cases[0][1][0]+' '+json(cases[0][1][1])));
    d.moTa[lang]=para(story)+'<h4>'+(vi?'Đã có sẵn':'What you have')+'</h4>'+para(ready)+'<h4>'+(vi?'Yêu cầu':'Requirements')+'</h4><ul>'+learn.map(x=>'<li>'+md(pair(x)[i])+'</li>').join('')+
      '</ul>'+commands+'<h4>'+(vi?'Gọi thử':'Try it')+'</h4><table><thead><tr><th>'+(vi?'Lời gọi':'Request')+'</th><th>'+(vi?'Nhận về':'Result')+
      '</th></tr></thead><tbody>'+rows+'</tbody></table>'+tail;
    d.giaiThich[lang]=[flow,failure,advice].map(para).join('\n');
  }
  return d;
}

export const lesson = (slug,ten,de) => modun(slug,ten,de);
