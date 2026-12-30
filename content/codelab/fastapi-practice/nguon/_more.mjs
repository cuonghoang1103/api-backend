import fs from 'node:fs';
import { ham } from '../../python-practice/nguon/_py.mjs';
import { md, esc } from '../../../courses/python/_chung.mjs';
import { modun } from './_fa.mjs';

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
const clock = `# Trang chấm có caller. Khi tải về, dùng đồng hồ đơn điệu của Python.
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
const file = code => ({'main.py':code});
const run = call => `from fastapi.testclient import TestClient
from main import app

# TestClient thông thường, không dùng caller.py. Run with python try_api.py.
with TestClient(app, raise_server_exceptions=False) as client:
    response = client.${call}
    print(response.status_code, response.text)
`;
const local = (call, status) => {
  return 'Trên máy mình, lưu main.py, chạy fastapi dev, mở /docs rồi thử '+call+' để thấy '+status+'.|Save main.py, run fastapi dev, open /docs and try '+call+' for '+status+'.';
};
const ask = (call, i) => {
  const [expr, expected, setup='', label] = call;
  const request = action(expr);
  const title = label ?? [setup,expr].filter(Boolean).join('\n');
  const before = [prep,setup].filter(Boolean).join('\n');
  return [request,[title,title],{truoc:before,mong:py(expected)}];
};

// Mỗi bài khai báo mô tả, yêu cầu, hai gợi ý, ba đoạn giải thích và hai lỗi.
export function task(ten, story, req, code, cases, changes, hints, prose, opts={}) {
  const [name, en] = pair(ten);
  const read = opts.read;
  const [first,second] = hints;
  const [flow,failure,advice] = prose;
  const [bad1,bad2,alt] = changes;
  const checks = cases.map(ask);
  if (checks.length < 3 || !alt || !bad2) throw Error(name);
  const answer = read ? code + '\n\ndef predict():\n    return ' + py(cases.map(c=>c[1])) + '\n' : code;
  const start = read ? code + '\n\ndef predict():\n    return []\n' : opts.fix ? replace(code,bad1) : opts.start ?? code.split(/\n(?=@app\.)/)[0]+'\n';
  const values = cases.map(c=>c[1]);
  const distinct = [...new Map(values.map(v=>[json(v),v])).values()];
  const wrong = read ? distinct.slice(0,2).map(v=>values.map(()=>v)) : [bad1,bad2];
  if(wrong.length!==2) throw Error(name);
  const other = read ? code + '\n\ndef predict():\n    return list((' + cases.map(c=>py(c[1])).join(', ') + '))\n' : replace(answer,alt);
  const learn = read ? ['Giữ nguyên API. Trong predict() trả về danh sách ba kết quả theo thứ tự.|Keep the API intact. Return the three results in order from predict().','Mỗi nhóm bắt đầu với app mới. Các lượt trong cùng nhóm nối tiếp nhau.|Each group starts fresh. Calls in the same group run in order.',...req] : req;
  const options = opts.groups;
  const help = code.includes('import lab_clock') ? {'lab_clock.py':clock,...opts.files} : opts.files ?? {};
  const sample = opts.sample ?? cases[0][0];
  const match = method(sample);
  const call = match ? match[1].toLowerCase()+'('+json(match[2])+(match[3]?', json='+py(JSON.parse(match[3])):'')+')' : 'get("/docs")';
  const d = ham({
    ten:[en,name], mo:['',''], yeu:[], gt:['',''], goiY:[first,second].map(x=>pair(x).reverse()),
    loi:prose.slice(3).map(x=>pair(x).reverse()), kho:options?'HARD':read?'EASY':'MEDIUM',
    phut:options?45:read?7:18, tepChinh:'main.py', can:opts.db?['fastapi','sqlalchemy']:['fastapi'],
    tepDe:{'caller.py':caller,'probe.py':probe,...help,'try_api.py':opts.localCode??run(call)},
    dau:file(start),giai:file(answer),ca:checks,
    sai:wrong.map((c,i)=>['lỗi '+(i+1),file(read?code+'\n\ndef predict():\n    return '+py(c)+'\n':replace(code,c))]),
    dung:[['cách khác',file(other)]],
    viDu:[{input:checks[0][1][0],output:checks[0][2].mong}],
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
    const rows = cases.slice(0,2).map(([expr,v,setup,label])=>{
      const sent=label??[setup,expr].filter(Boolean).join('\n');
      const received=Array.isArray(v)&&typeof v[0]==='number'&&v[0]>=100 ? v[0]+' · '+json(v[1]):json(v);
      return '<tr><td><code>'+esc(sent).replaceAll('\n','<br>')+'</code></td><td><code>'+esc(received)+'</code></td></tr>';
    }).join('');
    const commands=read?'<pre><code>'+esc(checks.map(c=>c[1][0]).join('\n\n'))+'</code></pre>':'';
    const tail=read?'':para(opts.tryIt??local(sample, cases[0][1][0]+' '+json(cases[0][1][1])));
    d.moTa[lang]=para(story)+'<h4>'+(vi?'Yêu cầu':'Requirements')+'</h4><ul>'+learn.map(x=>'<li>'+md(pair(x)[i])+'</li>').join('')+
      '</ul>'+commands+'<h4>'+(vi?'Gọi thử':'Try it')+'</h4><table><thead><tr><th>'+(vi?'Lời gọi':'Request')+'</th><th>'+(vi?'Nhận về':'Result')+
      '</th></tr></thead><tbody>'+rows+'</tbody></table>'+tail;
    d.giaiThich[lang]=[flow,failure,advice].map(para).join('\n');
  }
  return d;
}

export const read = (ten,story,req,code,cases,hints,prose,opts={}) =>
  task(ten,story,req,code,cases,[1,2,3],hints,prose,{...opts,read:true});
export const lesson = (slug,ten,de) => modun(slug,ten,de);
