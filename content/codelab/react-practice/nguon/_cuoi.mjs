import {build,html,pair,moduleOf,text,click,hidden,type,label} from './_chung.mjs';
import {exercise,quiz,q} from './_moi.mjs';

const app='src/App.jsx';
const fix=(s,a,b)=>{
  if(!s.includes(a)||a===b) throw Error(a);
  return s.replace(a,()=>b);
};
const local = 'Use a fresh folder in VS Code with Node 22.22 or newer. Run npm install once, then npm test. All tests must pass. The web editor cannot run this suite.~Bạn mở thư mục mới trong VS Code với Node 22.22 trở lên. Chạy npm install một lần rồi chạy npm test. Mọi phép kiểm phải đạt. Trình soạn thảo web không chạy được bộ kiểm này.';
const pkg = (deps={},scripts={})=>JSON.stringify({
  name:'react-practice',private:true,type:'module',
  scripts:{test:'vitest run --environment jsdom',...scripts},
  dependencies:{react:'19.3.0','react-dom':'19.3.0',...deps},
  devDependencies:{vitest:'3.2.4',jsdom:'26.1.0','@testing-library/react':'16.3.0','@testing-library/dom':'10.4.1','@testing-library/user-event':'14.6.1'}
},null,2);
export const router={'react-router':'8.4.0'};
export const imports=`import React from 'react';
import {test, expect, afterEach} from 'vitest';
import {render, screen, cleanup, act} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';

afterEach(cleanup);
const button = name => screen.getByRole('button', {name});
const user = () => userEvent.setup();
`;
const role = path=>path==='check.mjs'?'Runs the normal and deliberately faulty versions.~Chạy bản đúng và bản cố ý cài lỗi.':path.endsWith('test.jsx')?'Runs the acceptance cases.~Chạy các ca nghiệm thu.':
  path==='package.json'?'Pins dependencies and defines the test command.~Ghim phiên bản thư viện và khai lệnh kiểm.':
  path===app?'Connects the screen to its inputs.~Nối màn hình với dữ liệu đầu vào.':
  path.includes('components')?'Renders the controls and messages.~Hiện nút bấm và thông báo.':
  path==='index.html'?'The HTML page that loads the app.~Trang HTML nạp mã của ứng dụng.':
  'Supplies the rules or test data used by the screen.~Cung cấp quy tắc hoặc dữ liệu thử cho màn hình.';
export function lab({title,kind='b',story,goals,example,steps,lead,src,test,files={},change,changes=[],deps,scripts,extra,roles={},limit=local}) {
  const suite='src/App.test.jsx';
  const solution={'package.json':pkg(deps,scripts),[app]:src.trim()+'\n',...files,[suite]:(imports+test).trim()+'\n'};
  if (Object.values(solution).some(file=>file.includes('process.env.MUTANT'))){
    const config=JSON.parse(solution['package.json']);
    config.scripts['test:normal']=config.scripts.test;
    config.scripts.test='node check.mjs';
    config.scripts.check='node check.mjs';
    solution['package.json']=JSON.stringify(config,null,2);
    solution['check.mjs']=`import {spawnSync} from 'node:child_process';
import {strict as assert} from 'node:assert';

function run(mutant){
  const result=spawnSync(process.execPath,
    ['node_modules/vitest/vitest.mjs','run','--environment','jsdom'],
    {env:{...process.env,MUTANT:mutant},encoding:'utf8'});
  if(result.error) throw result.error;
  console.log(result.stdout);
  console.error(result.stderr);
  return result;
}
assert.equal(run('').status,0,'Expected the original to pass');
const mutant=run('1');
assert.equal(mutant.status,1,'Expected the test to reject the mutant');
assert.match(mutant.stderr+mutant.stdout,/AssertionError|TestingLibraryElementError/);
console.log('Original passed and mutant failed');
`;
  }
  const start={...solution},wrong={...solution};
  for(const [path,good,initial,bad] of [change,...changes]){
    start[path]=fix(start[path],good,initial);
    wrong[path]=fix(wrong[path],good,bad);
  }
  const snippet=extra??solution[change[0]];
  if(kind==='g'){
    const prompt=pair('Write the most important review comment in one sentence before editing. Point to the failing behavior and give a case the author can reproduce.~Trước khi sửa, bạn viết một câu góp ý quan trọng nhất. Chỉ ra hành vi sai rồi nêu ca tác giả có thể tái hiện.');
    goals=[prompt.en+'~'+prompt.vi,...goals];
  }
  const ex=build(kind,title,{start,solution,wrong,excerpt:snippet,roles:Object.fromEntries(Object.keys(start).map(k=>[k,roles[k]??role(k)]))},
    story,goals,example,limit,steps,[],{manual:true,lead});
  if(kind==='project') for(const l of ['en','vi']){
    let n=0;
    ex.moTa[l]=ex.moTa[l].replace(/<li>/g,()=>'<li><b>'+(l==='en'?'Stage ':'Chặng ')+(++n)+'</b> · ');
  }
  if(kind==='g'){
    for(const l of ['en','vi']){
      const note=pair(steps[4])[l];
      ex.giaiThich[l]+='<p><b>'+(l==='vi'?'Góp ý mẫu':'Review comment')+'</b> · '+html(note)+'</p>';
    }
  }
  return ex;
}
const fields = {
  id:'Mã hồ sơ',next:'Đích',slug:'Tên ngắn',category:'Nhóm',item:'Mặt hàng',
  slot:'Giờ',booking:'Mã hẹn',shown:'Kết quả',amount:'Số lượng',price:'Giá',
  requested:'Số chỗ',offset:'Vị trí',lines:'Số dòng',kb:'Dung lượng'
};
const buttons = {
  profile:'Hồ sơ tiếp',path:'Nhân sự',ready:'Nhận báo cáo',muted:'Tắt tiếng',
  pending:'Gửi',open:'Mở',selected:'Chọn',saved:'Xác nhận',failed:'Báo lỗi',
  removed:'Dọn',covered:'Kiểm thêm',slots:'Hết giờ',failures:'Đọc báo cáo',
  count:'Tăng',name:'Nhận dữ liệu',code:'Xem lỗi 403',status:'Nhận phản hồi',
  attempt:'Thử lại'
};
function warm([title,story,variable,values,expr,initial,bad,goal,first,reason,trap,alt]){
  const [a,b]=values;
  const [x,y]=values.map(v=>String(Function(variable,'return '+expr)(v)));
  const field=fields[variable];
  const name=field??buttons[variable];
  const isNumber=typeof b==='number';
  const value=isNumber?'Number(e.target.value)':'e.target.value';
  const control=field
    ? `<label>${name}<input value={${variable}} onChange={e=>setValue(${value})} /></label>`
    : `<button onClick={() => setValue(${JSON.stringify(b)})}>${name}</button>`;
  const src=`export default function App() {
  const [${variable}, setValue] = React.useState(${JSON.stringify(a)});
  const result = ${expr};
  return <main>
    ${control}
    <p>{String(result)}</p>
  </main>;
}`;
  const example=[field
    ? `The user enters ${b} in ${name}.~Người dùng nhập ${b} vào ô “${name}”.`
    : `The user clicks ${name} once.~Người dùng bấm “${name}” một lần.`,
    x===y ? `The paragraph still reads ${x}.~Dòng chữ vẫn là ${x}.` : `The paragraph changes from ${x} to ${y}.~Dòng chữ đổi từ ${x} sang ${y}.`];
  const trace=field
    ? `Start with ${variable} set to ${JSON.stringify(a)}. The first calculation gives ${x}. When the user edits ${name}, onChange reads the new text${isNumber?' and converts it to a number':''}.~Ban đầu ${variable} bằng ${JSON.stringify(a)} nên phép tính đầu cho ${x}. Khi người dùng sửa ô “${name}”, onChange đọc chữ mới${isNumber?' rồi đổi sang số':''}.`
    : `On the first render ${variable} is ${JSON.stringify(a)}. JavaScript evaluates the expression and React puts ${x} in the paragraph. Clicking ${name} asks React to store ${JSON.stringify(b)}.~Lần render đầu, ${variable} bằng ${JSON.stringify(a)}. JavaScript tính biểu thức rồi React đưa ${x} vào đoạn văn. Khi người dùng bấm “${name}”, hàm xử lý yêu cầu React lưu ${JSON.stringify(b)}.`;
  const step=`When React calls App again, it reads ${JSON.stringify(b)} from state. Compute the new result there so the paragraph reflects the latest input. The expression now gives ${y}.~Khi React gọi lại App, hàm đọc ${JSON.stringify(b)} từ state. Bạn tính lại ngay trong App để đoạn văn phản ánh đầu vào mới nhất. Lần này biểu thức cho ${y}.`;
  const lead=`The handler writes only ${variable}. Put the calculation in App so it also works before anyone clicks. The paragraph reads result on each render without a second state variable. You can therefore change the input without synchronizing two values.~Hàm xử lý chỉ ghi ${variable}. Bạn đặt phép tính trong App để phép tính chạy cả trước khi khách bấm. Đoạn văn đọc result mỗi lần render mà không cần state thứ hai. Bạn đổi đầu vào mà không phải đồng bộ hai giá trị.`;
  const action=field?type('input',String(b)):click('button');
  const checks=[text('p',x),field?label('input'):text('button',name),hidden(text('p',y,action))];
  return exercise('a',title,src,[expr,initial,bad],story,[goal],example,[first,reason,trace,step,trap,alt],checks,{excerpt:src,lead});
}
function reading(slug,[title,story,rule,one,two,trap,alt]){
  const items=[one,two].map(([js,ask,answers,why])=>q(js,ask,answers,why));
  const [a,b]=items;
  const question=quiz(title,story,examples[slug],items,[rule,a[3],b[3],
    contrast(slug),trap,advice[slug]??alt]);
  for(const l of ['vi','en']){
    question.giaiThich[l]=question.giaiThich[l].replace(/<p>[^<]*<\/p><pre>/,()=>'<p>'+html(pair(a[1])[l])+'</p><pre>');
  }
  return question;
}
export function unit(slug,minutes,level,first,questions,last){
  return moduleOf(slug,minutes,'EE'+level,[warm(first),reading(slug,questions),lab(last)]);
}
export const stage=(slug,time,data)=>moduleOf(slug,String(time),'H',[lab({...data,kind:'project'})]);


export const appFile=app;
export function lesson(slug,time,level,first,questions,data) {
  const story=first[1];
  const [trap,alt]=first.slice(-2);
  const [name,rule,one,two,miss,other]=questions;
  const [kind,task,report,goal1,goal2,action,result,where,walk,edge,fix,fail,option,lead,src,test,change,extra]=data;
  const steps=[where,walk,edge,fix,fail,option];
  return unit('rx-'+slug,time,level,first,[name,story,rule,one,two,miss??trap,other??alt],{
    kind,title:task,story:report,goals:[goal1,goal2],example:[action,result],
    steps,lead,src,test,change,...extra
  });
}


export function mini(slug,time,level,w,r,d){
  const story=w[1];
  const [trap,alt]=w.slice(-2);
  const [name,rule,one,two,miss,other]=r;
  const [kind,task,report,goal1,goal2,action,result,where,walk,edge,fix,fail,option,src,test,change,extra]=d;
  const lead=leads[slug];
  const insight=details[slug];
  const steps=[where,walk,...(insight?[insight]:[]),edge,fix,fail,option];
  return unit('rx-'+slug,time,level,w,[name,story,rule,one,two,miss??trap,other??alt],{
    kind,title:task,story:report,goals:[goal1,goal2],example:[action,result],steps,lead,src,test,change,...extra
  });
}

const leads={
  "7-1-router": "The find call uses the current route parameter. The optional property access then handles the case where the lookup finds no record.~Hàm find dùng tham số route hiện tại. Phép đọc thuộc tính có dấu hỏi xử lý trường hợp không tìm thấy hồ sơ.",
  "7-2-layout": "The header and Outlet are siblings. That placement lets the child route change while the navigation stays mounted.~Thanh đầu trang và Outlet nằm cùng cấp. Nhờ vậy route con đổi mà thanh điều hướng vẫn được gắn.",
  "7-3-cau-truc": "The formatter imports one string from shared. This removes the return edge from the feature to the page that uses it.~Hàm định dạng lấy một chuỗi từ shared. Nhờ vậy tính năng không còn phụ thuộc ngược vào trang đang dùng nó.",
  "7-4-sang-nextjs": "The directive comes before the imports in Filter. It marks the smallest module that needs to run in the browser.~Chỉ thị đứng trước import trong Filter. Nó đánh dấu module nhỏ nhất cần chạy trong trình duyệt.",
  "7-5-du-an": "Read the new route between the list and orders. Its position inside Gate gives it the same access rule as the staff list.~Bạn xem route mới giữa danh sách và đơn hàng. Vị trí trong Gate giúp nó dùng chung quy tắc truy cập với danh sách nhân sự.",
  "8-1-do": "Follow the two children of main. Only Rows sits inside Profiler, so its own filter can still trigger a measured commit.~Bạn theo dõi hai thẻ con của main. Chỉ Rows nằm trong Profiler nên bộ lọc riêng của nó vẫn tạo lượt commit được đo.",
  "8-2-memo": "The callback keeps the current save function and category. Both appear in the dependency list because either one can change while the row remains mounted.~Callback giữ hàm save và nhóm hiện tại. Cả hai nằm trong mảng phụ thuộc vì mỗi giá trị đều có thể đổi khi dòng vẫn đang gắn.",
  "8-3-lazy": "The button is a sibling of Suspense. It stays available while the boundary replaces the chart with a waiting message.~Nút nằm cùng cấp với Suspense. Nó vẫn dùng được khi ranh giới thay biểu đồ bằng lời nhắc chờ.",
  "8-4-a11y": "The HTML button handles keyboard input. Its type keeps the activation local to the panel even though the button sits inside a form.~Nút HTML xử lý bàn phím. Thuộc tính type giữ thao tác trong bảng dù nút nằm bên trong form.",
  "9-1-testing-library": "The test names both the disappearing item and the surviving one. Those two observations distinguish deletion from a change in the total alone.~Test gọi tên cả món bị xóa và món còn lại. Hai quan sát ấy giúp phân biệt xóa đúng món với việc chỉ thay đổi tổng số.",
  "9-2-async": "The request fixture changes its result on the second call. Read both assertions around the retry to see which screen each call produces.~Dữ liệu thử đổi kết quả ở lần gọi thứ hai. Bạn đọc hai dòng kiểm quanh lượt thử lại để biết mỗi lần gọi tạo màn hình nào.",
  "9-3-hook": "Read the two add calls inside the same act block. The assertion outside the block observes the render that follows both queued updates.~Bạn xem hai lời gọi add trong cùng khối act. Dòng kiểm bên ngoài quan sát lượt render sau khi React xử lý cả hai cập nhật trong hàng đợi.",
  "9-4-phong-van": "The middle row is the only one where the two comparisons disagree. The surrounding rows keep the behavior on either side explicit.~Dòng giữa là chỗ duy nhất hai phép so cho kết quả khác nhau. Hai dòng hai bên ghi rõ hành vi dưới và trên ngưỡng.",
  "10-1-thiet-ke": "The children now receive the same slot from their parent. The only setter belongs to App, which can update the two views together.~Hai con nhận cùng giờ từ cha. Chỉ App giữ hàm cập nhật nên có thể đổi cả hai phần hiển thị cùng lúc.",
  "10-2-xay-dung": "Read the two updates in the conflict branch together. The filter removes the occupied slot and the setter clears the form selection.~Bạn đọc cùng lúc hai cập nhật trong nhánh xung đột. Bộ lọc bỏ giờ đã hết và hàm cập nhật xóa lựa chọn trên form.",
  "10-3-chat-luong": "The effect reads the current DOM nodes after React updates the list. The nullish fallback handles the case where the last time has disappeared.~Effect đọc các nút DOM hiện tại sau khi React cập nhật danh sách. Giá trị dự phòng xử lý lúc giờ cuối đã biến mất.",
  "10-4-tong-ket": "The required names drive the filter. The lookup can now distinguish an explicit success from a field absent from the report.~Danh sách tên bắt buộc điều khiển bộ lọc. Phép tra cứu giờ phân biệt được mục đạt rõ ràng với trường vắng trong báo cáo.",
  "11-1-virtual-dom": "The wrapper stays a section on both renders. The heading can change without replacing the browser node holding the draft.~Thẻ bọc vẫn là section ở cả hai lượt render. Tiêu đề có thể đổi mà không thay nút trình duyệt đang giữ bản nháp.",
  "11-2-key-identity": "Follow id twice in the map. React uses the key to match rows, and Row uses its own id prop to label the field.~Bạn theo dõi hai chỗ dùng id trong map. React dùng key để nhận ra dòng, còn Row dùng prop id để đặt nhãn cho ô.",
  "11-3-strict-mode-ref": "Both the setup and cleanup refer to receive. Returning the cleanup function lets React remove that specific listener before repeating setup or unmounting the panel.~Cả lúc đăng ký lẫn lúc dọn đều dùng receive. Trả hàm dọn cho phép React gỡ đúng bộ lắng nghe trước khi đăng ký lại hoặc tháo bảng.",
  "11-4-portal-error-boundary": "The event reaches confirm before the section handler. Stopping propagation there lets the local message update without closing the shared panel.~Sự kiện đến confirm trước hàm xử lý ở section. Chặn lan truyền tại đây cho phép đổi thông báo cục bộ mà không đóng bảng chung.",
  "11-5-du-an": "The key belongs to Editor, the smallest subtree that owns the draft. The help flag remains in App across a booking switch.~Key thuộc Editor, cây con nhỏ nhất giữ bản nháp. Cờ trợ giúp vẫn nằm trong App khi đổi lịch.",
  "12-1-suspense-use": "Read the promise in Report rather than in App. This puts the read below the boundary that can display the waiting message.~Bạn đọc promise trong Report thay vì App. Lời gọi nằm dưới ranh giới có thể hiện thông báo chờ.",
  "12-2-transition": "The field reads query while the list reads deferred. The status compares those two values and needs no separate timer.~Ô nhập đọc query còn danh sách đọc deferred. Status so hai giá trị này và không cần đồng hồ riêng.",
  "12-3-actions": "Submit is a child of the form. Its status hook can see the pending action while the parent keeps the latest confirmed name.~Submit là con của form. Hook trạng thái của nó thấy action đang chờ trong khi cha giữ tên đã xác nhận gần nhất.",
  "12-4-compiler-rsc": "The spread creates a new array before sort mutates it. The numeric comparator then determines the order used by the list.~Dấu trải tạo mảng mới trước khi sort sửa mảng ấy. Hàm so số quyết định thứ tự mà danh sách sử dụng.",
  "13-1-compound-headless": "Both Trigger and Content read the nearest Panel provider. The flag comes from the same instance even though the children render different elements.~Trigger và Content cùng đọc provider Panel gần nhất. Cờ đến từ cùng phiên bản dù hai con render các phần tử khác nhau.",
  "13-2-hook-styling": "The two cards call the same hook implementation at two different positions. Each receives its own state and toggle function.~Hai thẻ gọi cùng mã hook ở hai vị trí khác nhau. Mỗi thẻ nhận state và hàm bật tắt riêng.",
  "13-3-danh-sach-dai": "The slice limits the mounted nodes. The outer spacer still represents all records, so the browser can scroll to the last row.~Phép cắt giới hạn số nút được gắn. Vùng đệm ngoài vẫn đại diện mọi hồ sơ nên trình duyệt có thể cuộn đến dòng cuối.",
  "13-4-bao-mat-i18n": "The sanitizer receives the original note and a narrow allowlist. Only the sanitized string reaches the HTML parser.~Bộ làm sạch nhận ghi chú gốc cùng danh sách cho phép hẹp. Chỉ chuỗi đã làm sạch được chuyển tới bộ phân tích HTML.",
  "14-1-xac-thuc": "The shared promise is assigned before the await. This ordering allows both requests to observe the same refresh and lets finally clear it for the next expiry.~Promise chung được gán trước await. Thứ tự này giúp cả hai yêu cầu thấy cùng lượt làm mới và cho finally xóa nó để lần hết phiên sau có thể làm mới tiếp.",
  "14-2-api-that": "The order key is a parameter of the whole operation. Both loop iterations send the same value, while attempt only controls when to stop.~Khóa đơn là tham số của toàn thao tác. Cả hai lượt lặp gửi cùng giá trị, còn attempt chỉ quyết định lúc dừng.",
  "14-3-build-deploy": "The dynamic import is inside the development branch. The production build can eliminate that branch before writing the output assets.~Import động nằm trong nhánh phát triển. Bản dựng production có thể loại nhánh này trước khi ghi các tệp đầu ra.",
  "14-4-phong-van": "Both completion paths compare the captured ticket with the current ref. The late success and the late error follow the same rule.~Cả hai đường hoàn tất đều so số lượt đã giữ với ref hiện tại. Thành công muộn và lỗi muộn cùng theo một quy tắc."
};

const details={
  "8-1-do": "Record phases instead of milliseconds here. The duration varies with each device, while the sequence of commits is the behavior that matters in this test.~Ở đây bạn ghi các pha thay vì số mili giây. Thời lượng thay đổi theo máy, còn chuỗi commit là hành vi cần kiểm.",
  "8-3-lazy": "The fixture creates Chart only once. Recreating it on every render would lose the promise that the test is about to resolve.~Dữ liệu thử tạo Chart một lần. Tạo lại ở từng lượt render sẽ làm mất promise mà test sắp hoàn tất.",
  "8-4-a11y": "Check document.activeElement after Tab and before Space. That separates a focus problem from a broken activation handler when the panel fails to open.~Bạn xem document.activeElement sau Tab và trước phím cách. Nhờ vậy bạn phân biệt lỗi tiêu điểm với lỗi hàm kích hoạt khi bảng không mở.",
  "9-3-hook": "A saved copy of result.current would still contain the initial count. The hook returns a different object when React renders it again.~Bản lưu result.current vẫn chứa số ban đầu. Hook trả object khác khi React render lại.",
  "9-4-phong-van": "The table renders each input separately. A failing case tells the reviewer which quantity crossed the wrong threshold.~Bảng render từng đầu vào riêng. Ca trượt cho người duyệt biết số lượng nào vượt nhầm ngưỡng.",
  "10-1-thiet-ke": "Each radio compares its own time with slot. Returning to the first option clears the afternoon radio through the same comparison, without a second setter.~Mỗi nút chọn so giờ riêng với slot. Quay lại giờ đầu bỏ chọn giờ chiều qua cùng phép so, không cần hàm cập nhật thứ hai.",
  "10-2-xay-dung": "The disabled condition reads slot rather than the number of available times. One remaining time does not mean the patient has already selected it.~Điều kiện khóa nút đọc slot thay vì số giờ còn trống. Còn một giờ không có nghĩa là khách đã chọn nó.",
  "10-3-chat-luong": "React detaches the ref from the removed button before assigning it to the next one.~React tháo ref khỏi nút bị gỡ trước khi gắn cho nút tiếp theo.",
  "10-4-tong-ket": "An empty report makes the error especially clear. Filtering its own keys produces no blockers even though the team has no evidence that any check ran.~Báo cáo rỗng lộ lỗi rõ nhất. Lọc khóa của nó không tìm thấy mục chặn dù nhóm chưa có bằng chứng đã chạy kiểm.",
  "11-1-virtual-dom": "The test compares object identity because two distinct inputs can display identical text. That check reveals whether React actually reused the browser element.~Test so danh tính object vì hai ô riêng có thể hiện cùng chữ. Phép so cho biết React có dùng lại phần tử trình duyệt không.",
  "11-2-key-identity": "Before the second reversal, inspect the label associated with each input. This tells you whether the draft followed its record or stayed in the original position.~Trước lần đảo thứ hai, bạn xem nhãn của mỗi ô. Nhờ vậy bạn biết nháp đi theo hồ sơ hay nằm nguyên vị trí.",
  "11-3-strict-mode-ref": "The Set stores callback references, so two functions with identical bodies still occupy separate entries. Its size immediately after mount isolates the registration issue.~Set giữ tham chiếu callback nên hai hàm cùng thân vẫn chiếm hai mục. Kích thước ngay sau khi gắn giúp cô lập lỗi đăng ký.",
  "11-4-portal-error-boundary": "The browser path and the React path differ here. Checking only whether the section contains the button in the DOM would miss the parent handler entirely.~Đường đi trong trình duyệt khác đường đi trong React. Chỉ xem section chứa nút trong DOM không sẽ bỏ sót hàm cha.",
  "11-5-du-an": "The editor owns its text through useState. Changing the id prop alone does not run the initializer again because React has already mounted the editor.~Editor giữ chữ bằng useState. Chỉ đổi prop id không chạy lại hàm khởi tạo vì React đã gắn trình sửa trước đó.",
  "12-1-suspense-use": "The test resolves the promise inside act so React can finish its retry before the assertion reads the heading.~Test hoàn tất promise trong act để React render lại xong trước khi dòng kiểm đọc tiêu đề.",
  "12-2-transition": "The source check distinguishes the implementations even if the list updates before the next keystroke.~Kiểm mã phân biệt hai cách làm dù danh sách cập nhật trước phím tiếp theo.",
  "12-3-actions": "The test holds the save promise open until the button has been checked.~Test giữ promise lưu đến khi kiểm xong nút.",
  "13-1-compound-headless": "The second provider creates a separate scope for the next card. When the first setter runs, React delivers the changed context value only to consumers within that scope.~Provider thứ hai tạo phạm vi riêng cho thẻ tiếp theo. Khi hàm cập nhật đầu chạy, React chỉ cấp context mới cho nơi đọc trong phạm vi ấy.",
  "13-2-hook-styling": "Inspect the two calls to Card in App. Each one creates a distinct component instance even though the markup and hook code are shared between them.~Bạn xem hai lời gọi Card trong App. Mỗi lời gọi tạo một phiên bản component riêng dù hai phần dùng chung HTML và mã hook.",
  "13-3-danh-sach-dai": "The top offset comes from the original row ID, so each new window keeps its place in the full list.~Độ lệch lấy từ mã dòng gốc nên mỗi cửa sổ giữ vị trí trong danh sách đầy đủ.",
  "14-1-xac-thuc": "The fixture gives each widget its own call counter. Odd calls fail and even calls succeed, so the next round exercises the same refresh path again.~Dữ liệu thử đếm riêng từng khung. Lượt lẻ lỗi và lượt chẵn thành công nên đợt tiếp lại đi qua đường làm mới.",
  "14-2-api-that": "The server may have completed the first write before the timeout. A client-side retry limit alone cannot prevent a duplicate if the service ignores the key.~Máy chủ có thể ghi xong trước khi hết giờ. Chỉ giới hạn lượt thử ở khách không ngăn được đơn trùng nếu dịch vụ bỏ qua khóa.",
  "14-4-phong-van": "The test controls the order of completion by storing each resolver. This reproduces the race without waiting for a network delay.~Test điều khiển thứ tự hoàn tất bằng cách lưu từng hàm trả kết quả. Nhờ vậy có thể tái hiện lỗi mà không đợi mạng."
};

const examples={
  "rx-7-1-router": [
    "The route provides id “8”.~Route cấp id “8”.",
    "The label id + 1 reads “81”.~Nhãn id + 1 ghi “81”."
  ],
  "rx-7-2-layout": [
    "The menu remains outside a child route for Sổ.~Menu nằm ngoài route con “Sổ”.",
    "Both Menu and Sổ are visible.~Cả “Menu” và “Sổ” cùng hiện."
  ],
  "rx-7-3-cau-truc": [
    "Page imports List, which imports Format.~Page import List, List import Format.",
    "The second hop reaches Format.~Bước thứ hai đến Format."
  ],
  "rx-7-4-sang-nextjs": [
    "The folder is app/news/[slug]/page.jsx and slug is tet.~Thư mục là app/news/[slug]/page.jsx và slug là tet.",
    "The URL is /news/tet.~URL là /news/tet."
  ],
  "rx-7-5-du-an": [
    "The exact link /staff is opened directly.~Khách mở đúng liên kết /staff.",
    "The staff link is active.~Liên kết nhân sự đang được chọn."
  ],
  "rx-8-1-do": [
    "A sample has actualDuration 2 and baseDuration 9.~Mẫu có actualDuration 2 và baseDuration 9.",
    "The current render took 2 units.~Lượt render hiện tại mất 2 đơn vị."
  ],
  "rx-8-2-memo": [
    "Both props point to one object.~Hai prop trỏ tới cùng object.",
    "Object.is returns true.~Object.is trả true."
  ],
  "rx-8-3-lazy": [
    "A user opens the lazy panel for the first time.~Khách mở bảng tải lười lần đầu.",
    "React requests the module.~React yêu cầu module."
  ],
  "rx-8-4-a11y": [
    "A native button contains the visible text Gửi.~Nút HTML chứa chữ “Gửi”.",
    "Its accessible name is Gửi.~Tên trợ năng là “Gửi”."
  ],
  "rx-9-1-testing-library": [
    "Search for the exact button name Xóa Trà.~Bạn tìm đúng tên nút “Xóa Trà”.",
    "One button matches.~Một nút khớp."
  ],
  "rx-9-2-async": [
    "The heading is present in the initial view.~Tiêu đề đã có ở màn hình đầu.",
    "An immediate query finds it.~Truy vấn ngay tìm thấy tiêu đề."
  ],
  "rx-9-3-hook": [
    "Read result.current after updating the count to five.~Bạn đọc result.current sau khi cập nhật số đếm thành 5.",
    "The current count is five.~Số hiện tại là 5."
  ],
  "rx-9-4-phong-van": [
    "The list contains 1 and 2. The threshold is greater than 2.~Danh sách chứa 1 và 2. Ngưỡng là lớn hơn 2.",
    "No value meets that condition.~Không giá trị nào đạt điều kiện."
  ],
  "rx-10-1-thiet-ke": [
    "The parent changes the slot to 10:00.~Cha đổi giờ sang 10:00.",
    "The summary reads 10:00.~Tóm tắt đọc 10:00."
  ],
  "rx-10-2-xay-dung": [
    "The schedule contains 8 and 10. Remove 10.~Lịch có 8 giờ và 10 giờ. Bạn bỏ 10 giờ.",
    "Eight remains available.~Giờ 8 vẫn còn trống."
  ],
  "rx-10-3-chat-luong": [
    "After a rejection the only remaining time is 15:00.~Sau khi bị từ chối, chỉ còn 15:00.",
    "Focus can move to 15:00.~Tiêu điểm có thể chuyển tới 15:00."
  ],
  "rx-10-4-tong-ket": [
    "All three required checks pass.~Cả ba mục bắt buộc đều đạt.",
    "The gate permits release.~Điều kiện cho phép phát hành."
  ],
  "rx-11-1-virtual-dom": [
    "The text changes from Còn 3 to Còn 2.~Chữ đổi từ “Còn 3” sang “Còn 2”.",
    "The text node needs an update.~Nút chữ cần cập nhật."
  ],
  "rx-11-2-key-identity": [
    "An editor keeps key A on both renders.~Trình sửa giữ key A qua hai lượt render.",
    "Its draft remains available.~Bản nháp vẫn còn."
  ],
  "rx-11-3-strict-mode-ref": [
    "The first setup adds one callback and cleanup removes it.~Lượt đăng ký đầu thêm một callback rồi hàm dọn gỡ nó.",
    "No callback remains at that point.~Lúc đó không còn callback nào."
  ],
  "rx-11-4-portal-error-boundary": [
    "A portal belongs to a React parent named Card.~Portal có cha React tên Card.",
    "A click can bubble to Card.~Cú bấm có thể lan lên Card."
  ],
  "rx-11-5-du-an": [
    "The booking remains A while help opens.~Lịch vẫn là A khi mở trợ giúp.",
    "The editor keeps its note.~Trình sửa giữ ghi chú."
  ],
  "rx-12-1-suspense-use": [
    "Two reads use the same stored promise.~Hai lần đọc dùng cùng promise đã lưu.",
    "The references compare equal.~Hai tham chiếu bằng nhau."
  ],
  "rx-12-2-transition": [
    "The reader types m while the deferred value is empty.~Người đọc gõ m khi giá trị hoãn còn trống.",
    "The field displays m immediately.~Ô nhập hiện m ngay."
  ],
  "rx-12-3-actions": [
    "An action starts from 1 and adds 2.~Action bắt đầu ở 1 rồi cộng 2.",
    "The new count is 3.~Số mới là 3."
  ],
  "rx-12-4-compiler-rsc": [
    "The input array is [9,4] and the code sorts a copy.~Mảng đầu là [9,4] và mã sắp xếp bản sao.",
    "The original still begins with 9.~Mảng gốc vẫn bắt đầu bằng 9."
  ],
  "rx-13-1-compound-headless": [
    "The shared flag is false.~Cờ dùng chung là false.",
    "The panel remains hidden.~Bảng vẫn ẩn."
  ],
  "rx-13-2-hook-styling": [
    "Only the second card increases its counter from 2.~Chỉ thẻ thứ hai tăng số đếm từ 2.",
    "It now displays 3.~Thẻ ấy hiện 3."
  ],
  "rx-13-3-danh-sach-dai": [
    "The window starts at 2 and stops before 5.~Cửa sổ bắt đầu ở 2 và dừng trước 5.",
    "Three rows are included.~Có ba dòng."
  ],
  "rx-13-4-bao-mat-i18n": [
    "The note is the plain string Kho.~Ghi chú là chuỗi thường “Kho”.",
    "It contains three characters.~Chuỗi dài ba ký tự."
  ],
  "rx-14-1-xac-thuc": [
    "Two requests return 200.~Hai yêu cầu trả 200.",
    "No refresh starts.~Không bắt đầu lượt làm mới nào."
  ],
  "rx-14-2-api-that": [
    "The first response is 403.~Phản hồi đầu là 403.",
    "The retry policy rejects it.~Quy tắc từ chối thử lại."
  ],
  "rx-14-3-build-deploy": [
    "Development mode is true.~Chế độ phát triển là true.",
    "The mock branch runs.~Nhánh dữ liệu giả chạy."
  ],
  "rx-14-4-phong-van": [
    "The latest and completed requests both have ID 4.~Yêu cầu mới nhất và lượt vừa hoàn tất đều có mã 4.",
    "The completion can update the view.~Kết quả có thể cập nhật màn hình."
  ]
};

function contrast(slug){
  const [a,b]=examples[slug].map(pair);
  return 'Change the first input to check your prediction. '+a.en+' '+b.en+
    ' Compare that case with the first snippet. Keep the operation fixed and follow the changed value through to the last expression. Now check the second snippet independently, starting with its own declarations. A value left over from the first example would give you a different starting point.'+
    '~Bạn đổi đầu vào đầu tiên để kiểm dự đoán. '+a.vi+' '+b.vi+
    ' Bạn so trường hợp đó với đoạn mã đầu. Giữ phép tính rồi lần theo giá trị vừa thay đến biểu thức cuối. Sau đó bạn xét đoạn thứ hai riêng, bắt đầu từ các khai báo trong chính đoạn ấy. Nếu dùng giá trị còn lại ở ví dụ đầu, bạn sẽ xuất phát từ dữ liệu khác.';
}

const advice={
  'rx-8-1-do':'When comparing two implementations, record the same interaction with the same input and compare the actual duration of the matching commits. A base estimate alone cannot show how much work this interaction really performed.~Khi so hai cách làm, bạn ghi cùng thao tác với cùng dữ liệu rồi đối chiếu thời lượng thực của các lượt commit tương ứng. Chỉ nhìn ước tính cơ sở sẽ không biết thao tác ấy tốn bao nhiêu công.',
  'rx-10-2-xay-dung':'Keep the selected date when another time is still available. Reload the full week if the server reports that several days have changed since the user first opened the schedule.~Bạn giữ ngày đã chọn nếu còn giờ khác. Tải lại cả tuần khi máy chủ báo nhiều ngày đã đổi từ lúc khách mở lịch.',
  'rx-10-4-tong-ket':'Use an explicit list of mandatory checks for a deployment gate. Compare each required name with the report so a missing entry blocks the release even when all available entries are green.~Bạn dùng danh sách mục bắt buộc cho điều kiện phát hành. So từng tên với báo cáo để mục thiếu chặn phát hành dù mọi mục có sẵn đều xanh.',
  'rx-13-2-hook-styling':'When two cards must open together, move the shared value to their common parent and pass it down as a prop. Reusing a hook alone gives each card its own state.~Khi hai thẻ phải mở cùng nhau, bạn đưa giá trị chung lên cha rồi truyền xuống qua prop. Chỉ dùng chung hook vẫn tạo state riêng cho từng thẻ.',
  'rx-13-3-danh-sach-dai':'For a short list, render the whole array. A window is useful when the work of mounting every item outweighs the extra calculations needed to track the visible range.~Với danh sách ngắn, bạn render cả mảng. Cửa sổ hữu ích khi công gắn mọi mục lớn hơn phần tính toán để theo dõi vùng đang thấy.',
  'rx-14-1-xac-thuc':'If refresh succeeds, replay each original request once. If it fails, reject all waiting requests and return the user to sign-in. This keeps one failing session from producing an endless sequence of new attempts.~Nếu làm mới thành công, bạn gửi lại mỗi yêu cầu gốc một lần. Nếu thất bại, bạn từ chối mọi yêu cầu đang chờ và đưa khách về trang đăng nhập. Như vậy phiên lỗi không tạo chuỗi thử lại vô hạn.'
};
