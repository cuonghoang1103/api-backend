const app = 'src/App.jsx';
const react = "import React from 'react';\n";
const path = name => name === 'App' ? app : 'src/components/'+name+'.jsx';

// Tách những khối đã có trong mã, giữ nguyên các lời gọi và dữ liệu từ bài gốc.
function split(code,groups) {
  const chunks = code.split(/(?=^(?:export default function|export async function|export function|function|const) )/m);
  const imports = chunks.shift().trim().split('\n');
  const parts = new Map(chunks.map(s=>[s.match(/(?:function|const) (\w+)/)[1],s.trim()]));
  const files = {};
  for (const [name,names] of Object.entries(groups)) {
    const content = names.map(n=>parts.get(n)).join('\n\n').replace(/^export (async )?function /gm,'$1function ');
    const dependencies = Object.entries(groups).filter(([k])=>k!==name).flatMap(([k,ns])=>{
      const used = ns.filter(n=>new RegExp('\\b'+n+'\\b').test(content));
      if(!used.length) return [];
      const dir = name==='App'?'./components/':'./';
      return ["import { "+used.join(', ')+" } from '"+dir+k+"';"];
    });
    const hooks = imports.filter(s=>s.includes('useState') && content.includes('useState'));
    const exports = name==='App'?'':'\n\nexport { '+names.join(', ')+' };';
    files[path(name)] = [react.trim(),...hooks,...dependencies,'',content+exports].join('\n');
  }
  return files;
}
const shell = {
  App:['App'],Layout:['Title','Help','Panel','Footer'],Workspace:['Workspace']
};
const groups = {
  '1.3':{App:['App'],Board:['Board'],Call:['Call','Bay','Cargo'],Schedule:['calls'],Layout:['Banner','Footer']},
  '2.1':{...shell,Quantity:['Quantity']},
  '2.2':{...shell,PrintButton:['PrintButton']},
  '2.3':{...shell,Stock:['initial'],Row:['Row']},
  '3.1':{...shell,Note:['Note']},
  '3.3':shell,
  'moc-1':{App:['App'],Shifts:['shifts'],Shift:['Shift'],Job:['Job'],Summary:['Summary']},
  'moc-2':{App:['App'],Jobs:['jobs'],Job:['Job'],Controls:['Controls']},
  'moc-3':{App:['App'],Validate:['blank','validate'],Field:['Field']}
};
const tickets = {
  '1.1':['Sổ trực','Chìa khóa','Bàn giao','Đọc thông báo trước khi rời ca','Kết thúc ca'],
  '1.4':['Báo cáo','Kiểm kê','Bản in','Kiểm tra người nhận','Hết báo cáo'],
  '2.1':['Sổ dấu','Kiểm tra số lượng','Lô hiện tại','Đối chiếu trước khi bàn giao','Hết lô'],
  '2.4':['Điều phối','Xe nhỏ','Đặt chỗ','Kiểm tra chỗ trống','Hết lượt'],
  '2.5':['Bến xe','Tuyến nội bộ','Tra cứu','Gõ tên điểm dừng','Kết quả trong ngày'],
  '3.1':['Bàn quét','Tiếp nhận','Kiện hàng','Quét từng mã một','Cuối lượt'],
  '4.4':['Biên tập','Bản tin','Soạn thảo','Kiểm tra tiêu đề và nội dung','Bản nháp'],
  '5.4':['Điều phối','Bản đồ','Liên kết','Kiểm tra trang hiện tại','Bản chia sẻ'],
  '3.3':['Hỗ trợ','Ghi chú','Cập nhật','Kiểm tra phản hồi sau khi lưu','Bản thử']
};
function ticket(code,lesson) {
  const [header,summary,area,help,footer] = tickets[lesson];
  const body = code.replace('export default function App()', 'export function Workspace()')
    .replace('return <main>','return <main>\n    <h2>Chi tiết</h2>');
  return {
    [app]:react+`import { Workspace } from './components/Workspace';
import { Frame } from './components/Frame';
import { notice } from './lib/notice';

export default function App() {
  return (
    <Frame notice={notice}>
      <Workspace />
    </Frame>
  );
}`,
    'src/components/Workspace.jsx':body,
    'src/components/Frame.jsx':react+`import { Instructions } from './Instructions';
export function Frame({ notice, children }) {
  return (
    <>
      <header id="start">
        <h1>{notice.header}</h1>
        <span>{notice.summary}</span>
        <a href="#work">Đến nội dung</a>
      </header>
      <div id="work" role="region" aria-label={notice.area}>
        {children}
      </div>
      <Instructions text={notice.help} area={notice.area} />
      <footer aria-label="Thông tin cuối trang">
        <small>{notice.footer}</small>
        <span>{notice.header}</span>
      </footer>
    </>
  );
}`,
    'src/components/Instructions.jsx':react+`export function Instructions({text, area}) {
  return (
    <aside aria-label="Hướng dẫn">
      <h2>Hướng dẫn</h2>
      <span>{area}</span>
      <span>{text}</span>
      <a href="#start">Về đầu trang</a>
    </aside>
  );
}`,
    'src/lib/notice.js':`export const notice = {
  header: '${header}',
  summary: '${summary}',
  area: '${area}',
  help: '${help}',
  footer: '${footer}'
};`
  };
}

const jobs = {
  'moc-1':[
    ['{job.minutes} phút','Chưa biết'],
    ['{job.urgent && <strong>Gấp</strong>}',''],
    ['{jobs.length}','0'],
    ['{urgent}', '0']
  ],
  'moc-2':[
    ['job.device.includes(term) && (!waiting || !done.includes(job.id))','true'],
    ['Hoàn tất {done.length}/3','Hoàn tất 0/3'],
    ['aria-pressed={done}','aria-pressed={false}']
  ],
  'moc-3':[
    ['error={tried && result.deviceError}','error={false}'],
    ['error={tried && result.codeError}','error={false}'],
    ['setDraft(saved);','setDraft(blank);']
  ]
};
export function organize(ex,slug) {
  const {kind} = ex._review;
  if (!['b','f','project'].includes(kind) || ex.tests.loai!=='react') return;
  const lesson = slug.startsWith('rx-moc')?slug.slice(3):slug.slice(3,6).replace('-','.');
  if (kind==='project' && !jobs[lesson]) return;
  if (kind==='b' && lesson==='6.1') {
    groups['6.1']={App:['App'],Loader:['useStand'],Panel:['Panel'],Client:['readStand']};
  }
  const convert = files=>kind==='f'?ticket(files[app],lesson):split(files[app],groups[lesson]);
  if (kind==='project') {
    for (const [from,to] of jobs[lesson]) ex.khoiDau[app]=ex.khoiDau[app].replace(from,to);
  }
  ex.loiGiai=convert(ex.loiGiai);
  ex.khoiDau=convert(ex.khoiDau);
  ex._review.wrong=convert(ex._review.wrong);
  for (const check of ex.tests.kiem) {
    if (kind==='f' && check.selector==='p') check.selector='#work p';
    if (kind==='f' && check.selector==='section footer') check.selector='main section footer';
    if (kind==='f' && check.selector==='footer p') check.selector='main footer p';
    if (check.kiem==='ma-nguon') {
      const file = Object.keys(ex.loiGiai).find(k=>new RegExp(check.khop,'i').test(ex.loiGiai[k]));
      check.tep = file ?? path('Workspace');
    }
  }
  for(const lang of ['en','vi']) {
    const vi = lang==='vi';
    const desc = Object.keys(ex.khoiDau).map(name=>{
      const what = name===app ? (vi?'Điểm vào của trang.':'Page entry point.') :
        name.endsWith('.js') ? (vi?'Nội dung hướng dẫn của ca trực.':'Shift instructions.') :
        (name.includes('components')
          ? (vi?'Component ':'The ')+name.split('/').at(-1).split('.')[0]+(vi?', một phần của giao diện.':' component, part of the screen.')
          : (vi?'Dữ liệu hoặc hàm mà màn hình dùng.':'Data or functions the screen uses.'));
      return '<p><code>'+name+'</code> '+what+'</p>';
    }).join('\n');
    ex.moTa[lang] = ex.moTa[lang].replace(/<p><code>src\/App.jsx<\/code>.*?<\/p>/,desc);
    if(kind==='project') {
      let n=0;
      ex.moTa[lang] = ex.moTa[lang].replace(/<li>/g,()=>'<li><b>'+(vi?'Chặng ':'Stage ')+(++n)+'</b> · ');
    }
  }
}
