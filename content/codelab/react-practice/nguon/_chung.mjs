import { doiDau } from '../../web-foundations-practice/nguon/_luoc-do.mjs';
import { xaoCauHoi } from '../../_chung/tracNghiem.mjs';

const html = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const pair = s => {
  const parts = s.split('~');
  if (parts.length !== 2 || parts.some(p => !p.trim())) throw Error('Thiếu bản dịch '+s);
  return {en: parts[0], vi: parts[1]};
};
const both = fn => ({en:fn('en'), vi:fn('vi')});
const p = (s,l) => html(pair(s)[l]);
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
    click:'Click~Bấm',nhap:'Type~Gõ',phim:'Press~Nhấn',doi:'Select~Chọn',gui:'Submit~Gửi'
  };
  const actions = l => k.truoc.map(a => [pair(how[a.hanhDong])[l],a.giaTri??a.phim,a.selector,
    a.thu == null ? '' : '#'+(a.thu+1)].filter(Boolean).join(' '));
  const result = [k.selector,k.thuocTinh,k.giaTri??k.mongDoi?.join(' / ')].filter(x=>x!==undefined).join(' ');
  const names = {'ma-nguon':'Structure~Cấu trúc','co-nhan':'Label~Nhãn',focus:'Focus~Con trỏ','so-luong':'Count~Số lượng','danh-sach-text':'Order~Thứ tự','thuoc-tinh-js':'Property~Thuộc tính','thuoc-tinh':'Attribute~Thuộc tính',text:'Text~Chữ'};
  return both(l => [...actions(l),pair(names[k.kiem])[l]+' '+result].join(' → '));
}

function build(kind,title,files,context,requirements,example,limit,steps,checks,extra={}) {
  const [input,output] = example;
  const [first,next,trace,decision,trap,alternative] = steps;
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
    '<p>'+p(input,l)+' → <b>'+p(output,l)+'</b></p>',
    heading(l,'Notes','Lưu ý'),'<p>'+p(limit,l)+'</p>'
  ].join('\n'));
  const giaiThich = both(l => {
    const items = [first,next,trace,decision].map(s=>p(s,l));
    const exampleStep = l==='en'
      ? 'Check the result against the example. '+p(input,l)+' The expected result is '+p(output,l)+'.'
      : 'Đối chiếu kết quả với ví dụ. '+p(input,l)+' Kết quả cần thấy là '+p(output,l)+'.';
    return heading(l,'How to think','Cách nghĩ')+'<ol>'+[...items,exampleStep].map(s=>'<li>'+s+'</li>').join('')+'</ol>'+
      '<pre><code>'+html(excerpt)+'</code></pre>'+
      '<p>'+p(trap,l)+'</p><p>'+p(alternative,l)+'</p>'+(extra.note?.[l]??'');
  });
  const name = pair(title);
  const intro = extra.intro;
  const kindName = intro ? 'Warm-up~Làm quen' : titles[kind];
  const all = checks.map(k=>({...k,moTa:describe(k)}));
  if (!all.some(k=>k.an)) throw Error('Thiếu kiểm ẩn '+title);
  return {
    tieuDe:name, khaiNiem:['React',pair(kindName).en,concepts[kind]], tienQuyet:['JavaScript','JSX'],
    the:['react',concepts[kind],extra.quiz?'reading':'jsx'],
    moTa:both(l=>'<p><b>'+html(name[l])+'</b> · '+p(kindName,l)+'</p>'+moTa[l]),yeuCau:[...requirements.map(pair),pair(extra.quiz?'Submit the selected letter in the editor.~Nộp chữ cái đã chọn trong trình soạn thảo.':'Run the sample checks, then submit for the hidden cases.~Chạy thử ca mẫu rồi nộp để kiểm cả ca ẩn.')],
    dauVao:pair(input),dauRa:pair(output),rangBuoc:[pair(limit)],
    viDu:[{input:pair(input),output:pair(output),explanation:pair(extra.reason??trace)}],
    goiY:[pair(first),pair(next)],loiHayGap:[pair(trap),pair(extra.mistake??decision)],
    khoiDau:start,loiGiai:solution,giaiThich,tests:{loai:'react',renderTu:app,kiem:all},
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

// choice không hỗ trợ ca ẩn. Người học điền một chữ trong answer.js, App chỉ hiển thị lựa chọn.
export function read(title,code,context,question,options,example,steps,extra={}) {
  const q = choices(question,options);
  const prompt = both(l=>'<pre><code>'+html(code)+'</code></pre>'+q.prompt[l]);
  const choice = letter => ({
    'src/answer.js':"export const answer = '"+letter+"';",
    [app]:entry+"import { answer } from './answer';\n\nconst choices = "+JSON.stringify(Object.fromEntries(q.options.map(o=>[o.ma,pair(o.noiDung).vi])),null,2)+
      "\n\nexport default function App() {\n  const [show, setShow] = React.useState(false);\n  return <main>\n    <p>Chọn {answer || '?'}</p>\n    <button onClick={() => setShow(true)}>Xem lựa chọn</button>\n    {show && <output>{choices[answer]}</output>}\n  </main>;\n}"
  });
  const files = {start:choice(''),solution:choice(q.answer),wrong:choice(q.wrongAnswer),excerpt:code,
    roles:{'src/answer.js':'Your selection.~Lựa chọn của bạn.',[app]:'Preview of the selected option.~Xem trước phương án đã chọn.'}};
  return build('g',title,files,context,[question,'Enter one lowercase letter from a to d in answer.js.~Điền một chữ thường từ a đến d trong answer.js.'],example,
    'Read the snippet in the prompt. Keep the preview intact.~Đọc đoạn mã trong đề. Giữ nguyên phần xem trước.',steps,
    [text('p','Chọn '+q.answer),text('button','Xem lựa chọn'),hidden(text('output',pair(options[0]).vi,click('button')))],{...extra,quiz:true,prompt});
}
export function moduleOf(slug,de) {
  const project = slug.startsWith('rx-moc');
  return doiDau({slug,khoa:'react',baiHoc:slug,de:de.map((x,i)=>({
    ...x,phut:project?45:[6,8,15,22,30][i],doKho:project||i===4?'HARD':i<2?'EASY':'MEDIUM'
  }))});
}
