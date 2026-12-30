import {explain} from './_giang.mjs';
import {organize} from './_tach.mjs';
import {thayLoiGiai} from './_loi-giai.mjs';
import { doiDau } from '../../web-foundations-practice/nguon/_luoc-do.mjs';
import { xaoCauHoi, loiGiaiTracNghiem } from '../../_chung/tracNghiem.mjs';

export const html = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export const pair = s => {
  const parts = s.split('~');
  if (parts.length !== 2 || parts.some(p => !p.trim())) throw Error('Thiếu bản dịch '+s);
  return {en: parts[0], vi: parts[1]};
};
export const both = fn => ({en:fn('en'), vi:fn('vi')});
export const p = (s,l) => html(pair(s)[l]);
const app = 'src/App.jsx';
const entry = "import React from 'react';\n";
const click = (selector,thu) => ({hanhDong:'click',selector,thu});
const type = (selector,giaTri,thu) => ({hanhDong:'nhap',selector,giaTri,thu});
const key = (selector,phim) => ({hanhDong:'phim',selector,phim});
const submit = {hanhDong:'gui',selector:'form'};
const check = (kiem,selector,fields,truoc) => ({kiem,selector,...fields,truoc});
const text = (s,v,...a) => check('text',s,{giaTri:v},a);
const list = (s,v,...a) => check('danh-sach-text',s,{mongDoi:v},a);
const prop = (s,k,v,...a) => check('thuoc-tinh-js',s,{thuocTinh:k,giaTri:v},a);
const attr = (s,k,v,...a) => check('thuoc-tinh',s,{thuocTinh:k,giaTri:v},a);
const count = (s,v,...a) => check('so-luong',s,{giaTri:v},a);
const source = (pattern,phuDinh=false,tep=app) => check('ma-nguon',undefined,{khop:pattern,phuDinh,tep},[]);
const label = s => check('co-nhan',s,{},[]);
const focus = (s,...a) => check('focus',s,{},a);
const hidden = k => ({...k,an:true});
export {click,type,key,submit,text,list,prop,attr,count,source,label,focus,hidden};

const concepts = {
  a:'props', b:'debugging', c:'state', d:'composition', e:'accessibility', f:'requirements',
  g:'review', h:'interview', project:'project'
};
const titles = {
  a:'Component contract~Hợp đồng component', b:'Bug report~Báo lỗi', c:'Investigation~Điều tra',
  d:'Refactoring~Sắp lại mã', e:'Screen design~Thiết kế màn hình', f:'Ticket~Phiếu việc',
  g:'Code review~Góp ý mã', h:'Interview~Phỏng vấn', project:'Mini project~Dự án nhỏ'
};
function describe(k) {
  const how = {
    cho:'Wait for mock response~Chờ phản hồi giả','tai-lai':'Reload~Tải lại',click:'Click~Bấm',nhap:'Type~Gõ',phim:'Press~Nhấn',doi:'Select~Chọn',gui:'Submit~Gửi'
  };
  const actions = l => k.truoc.map(a => [pair(how[a.hanhDong])[l],a.giaTri??a.phim,a.selector,
    a.thu == null ? '' : '#'+(a.thu+1)].filter(Boolean).join(' '));
  const result = [k.selector,k.thuocTinh,k.giaTri??k.mongDoi?.join(' / ')].filter(x=>x!==undefined).join(' ');
  const names = {'ma-nguon':'Structure~Cấu trúc','co-nhan':'Label~Nhãn',focus:'Focus~Con trỏ','so-luong':'Count~Số lượng','danh-sach-text':'Order~Thứ tự','thuoc-tinh-js':'Property~Thuộc tính','thuoc-tinh':'Attribute~Thuộc tính',text:'Text~Chữ'};
  return both(l => [...actions(l),pair(names[k.kiem])[l]+' '+result].join(' → '));
}

export function build(kind,title,files,context,requirements,example,limit,steps,checks,extra={}) {
  const [input,output] = example;
  const [first,next] = steps;
  const [trace,decision,trap,alternative] = steps.slice(-4);
  const {start,solution,wrong,excerpt,roles} = files;
  const heading = (l,en,vi) => '<h4>'+(l==='en'?en:vi)+'</h4>';
  const moTa = both(l => [
    heading(l,'Situation','Tình huống'),'<p>'+p(context,l)+'</p>',
    heading(l,'Existing code','Mã đang có'),
    ...Object.keys(start).map(name=>'<p><code>'+name+'</code> '+p(roles[name],l)+'</p>'),
    extra.prompt?.[l]??'',
    heading(l,'What to do','Việc cần làm'),
    '<ol>'+requirements.map(s=>'<li>'+p(s,l)+'</li>').join('')+'</ol>',
    heading(l,'Example action and result','Ví dụ thao tác và kết quả thấy'),
    '<p>'+p(input,l)+' '+p(output,l)+'</p>',
    heading(l,'Notes','Lưu ý'),'<p>'+p(limit,l)+'</p>'
  ].join('\n'));
  const giaiThich = both(l => {
    const items = steps.slice(0,-2).map(s=>p(s,l));
    const lead = extra.lead ?? (extra.quiz ? 'The order of these statements determines the answer.~Thứ tự thực hiện các câu lệnh sau quyết định kết quả.' : 'The change belongs at this point in the component.~Đây là chỗ trong component cần thay đổi.');
    return heading(l,'How to think','Cách nghĩ')+'<ol>'+items.map(s=>'<li>'+s+'</li>').join('')+'</ol>'+
      '<p>'+p(lead,l)+'</p><pre><code>'+html(excerpt)+'</code></pre>'+
      '<p>'+p(trap,l)+'</p><p>'+p(alternative,l)+'</p>'+(extra.note?.[l]??'');
  });
  const name = pair(title);
  const intro = extra.intro;
  const kindName = extra.manual ? 'Local lab~Thực hành trên máy' : extra.quiz ? "Code reading~Đọc mã" : intro ? 'Warm-up~Làm quen' : titles[kind];
  const all = checks.map(k=>({...k,moTa:describe(k)}));
  if (!extra.quiz && !extra.manual && !all.some(k=>k.an)) throw Error('Thiếu kiểm ẩn '+title);
  return {
    tieuDe:name, khaiNiem:['React',pair(kindName).en,concepts[kind]], tienQuyet:['JavaScript','JSX'],
    the:['react',concepts[kind],extra.quiz?'reading':'jsx'],
    moTa:both(l=>'<p><b>'+html(name[l])+'</b> · '+p(kindName,l)+'</p>'+moTa[l]),yeuCau:[],
    dauVao:pair(input),dauRa:pair(output),rangBuoc:[pair(limit)],
    viDu:[{input:pair(input),output:pair(output),explanation:pair(extra.reason??trace)}],
    goiY:[pair(first),pair(next)],loiHayGap:[pair(trap),pair(extra.mistake??decision)],
    khoiDau:start,loiGiai:solution,giaiThich,tests:extra.manual ? {loai:'manual'} : {loai:'react',renderTu:app,kiem:all,...extra.tests},
    dangBai:kind==='project'?'project':'practice',
    _review:{kind,wrong,quiz:!!extra.quiz,vi:name.vi}
  };
}
const replace = (code,from,to) => {
  if (!from || !code.includes(from) || from===to) throw Error('Không tìm được đoạn cần thay '+from);
  return code.replaceAll(from,()=>to);
};
export function task(kind,title,code,patch,context,requirements,example,limit,steps,checks,extra={}) {
  const [good,initial,bad] = patch;
  const solution = extra.file
    ? {...extra.files,[app]:entry+code.trim()}
    : {[app]:entry+code.trim(),...extra.files};
  const file = extra.file??app;
  const start = {...solution,[file]:replace(solution[file],good,initial)};
  const wrong = {...solution,[file]:replace(solution[file],good,bad)};
  const roles = {[app]:'The page and its sample data.~Trang và dữ liệu mẫu.',...extra.roles};
  if (extra.review) {
    const {prompt,answer,wrongAnswer} = choices(title,extra.review);
    extra.prompt = prompt;
    const review = letter => "export const feedback = '"+letter+"';";
    const reviewFile = 'src/review.js';
    roles[reviewFile] = 'The first comment to send.~Góp ý cần gửi đầu tiên.';
    start[reviewFile] = review('');
    solution[reviewFile] = review(answer);
    wrong[reviewFile] = review(wrongAnswer);
    requirements = ['First enter the letter of the most important comment in review.js. Then fix App.jsx.~Trước hết điền chữ cái của góp ý quan trọng nhất vào review.js. Sau đó sửa App.jsx.', ...requirements];
    checks = [source("feedback\\s*=\\s*['\"]"+answer+"['\"]",false,reviewFile),...checks];
  }
  return build(kind,title,{solution,start,wrong,roles,excerpt:extra.excerpt??good},context,requirements,example,limit,steps,checks,extra);
}

function choices(question,options) {
  const q = xaoCauHoi([{de:question, luaChon:options.map((s,i)=>({ma:'abcd'[i],noiDung:s})),dapAn:['a']}])[0];
  const [answer] = q.dapAn;
  const wrongAnswer = q.luaChon.find(o=>o.noiDung===options[1]).ma;
  const prompt = both(l=>'<p>'+p(question,l)+'</p><ul>'+
    q.luaChon.map(o=>'<li><b>'+o.ma+'</b> '+p(o.noiDung,l)+'</li>').join('')+'</ul>');
  return {answer,wrongAnswer,prompt,options:q.luaChon};
}

export function question(code,question,options,explanation,ma) {
  return {ma,de:'<pre><code>'+html(code)+'</code></pre><p>'+html(question).replace('~',' / ')+'</p>',
    luaChon:options.map((s,i)=>({ma:'abcd'[i],noiDung:html(s).replace('~',' / ')})),
    dapAn:['a'],giaiThich:'<p>'+html(explanation).replace('~',' / ')+'</p>'};
}
export function read(title,code,context,questionText,options,example,steps,extra={}) {
  const files = {start:{'answers.md':'# Questions\n1. ____\n2. ____'},solution:{},wrong:{},excerpt:code,
    roles:{'answers.md':'Use the answer panel for both questions.~Chọn đáp án cho cả hai câu trong bảng trả lời.'}};
  const ex = build('g',title,files,context,['Read each snippet and select one answer for each question.~Đọc từng đoạn mã và chọn một đáp án cho mỗi câu.'],example,
    'The two snippets run independently.~Hai đoạn mã chạy độc lập.',steps,[],{...extra,quiz:true});
  ex._review.first = question(code,questionText,options,steps[2],'q1');
  return ex;
}
export function addQuestions(ex,questions) {
  const ds = xaoCauHoi(questions);
  ex.tests = {loai:'choice',cauHoi:ds};
  ex.ngonNgu = 'text';
  ex.loiGiai = {'answers.md':ds.map(q=>q.ma+' '+q.dapAn[0]+' '+q.luaChon.find(o=>o.ma===q.dapAn[0]).noiDung).join('\n')};
  ex._review.wrong = Object.fromEntries(ds.map(q=>[q.ma,[q.luaChon.find(o=>o.ma!==q.dapAn[0]).ma]]));
  ex.giaiThich = both(l=>ex.giaiThich[l]+loiGiaiTracNghiem(ds,''));
  return ex;
}
export function moduleOf(slug,minutes,levels,de) {
  const times = minutes.split(' ').map(Number);
  if (times.length!==de.length || levels.length!==de.length) throw Error(slug);
  for (const [index,ex] of de.entries()) {
    if (/^rx-(?:moc-)?[1-6](?:-|$)/.test(slug)) explain(ex,slug,index);
    organize(ex,slug);
    if (slug==='rx-3-2-react-hook-form' && ex.tests.loai==='react') {
      const note = pair('The web editor uses a local JavaScript function here. For React Hook Form and Zod, use the VS Code lab in this lesson.~Bài trên web dùng hàm JavaScript tự viết. Bài thực hành trong VS Code ở cuối mục này dùng React Hook Form và Zod.');
      for (const l of ['en','vi']) ex.moTa[l] += '<p>'+note[l]+'</p>';
    }
  }
  thayLoiGiai(de,slug);
  const rank = {E:'EASY',M:'MEDIUM',H:'HARD'};
  return doiDau({slug,khoa:'react',baiHoc:slug,de:de.map((x,i)=>({
    ...x,phut:times[i],doKho:rank[levels[i]]
  }))});
}
