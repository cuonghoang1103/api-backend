import {label,task,build,question,addQuestions,html,both,p,pair,moduleOf,text,list,attr,prop,source,hidden,click,type,key,count,focus,submit} from './_chung.mjs';
import {ticket,interview} from './_chung2.mjs';
export {label,moduleOf,text,list,attr,prop,source,hidden,click,type,key,count,focus,submit,ticket,interview};

export function quiz(title,context,examples,questions,steps) {
  const [first] = questions;
  const files = {start:{'answers.md':'1. ____\n2. ____'},solution:{},wrong:{},excerpt:first[0],
    roles:{'answers.md':'Choose in the answer panel.~Bạn chọn đáp án trong bảng trả lời.'}};
  const ex = build('g',title,files,context,
    ['Run each snippet separately and select one result per question.~Bạn chạy riêng từng đoạn mã rồi chọn kết quả cho mỗi câu.'],
    examples,'Both snippets are plain JavaScript, each shrinking one rule from the lesson. You do not need React to run them.~Hai đoạn mã là JavaScript thường, mỗi đoạn thu nhỏ một quy tắc của bài. Bạn không cần React để chạy chúng.',steps,[],{quiz:true,lead:'The first snippet shows the operation under review.~Đoạn mã đầu cho thấy thao tác mà người duyệt đang xem xét.'});
  const original = ex.giaiThich;
  addQuestions(ex,questions.map(([code,ask,answers,why],i)=>question(code,ask,answers,why,'q'+(i+1))));
  ex.giaiThich = both(l=>steps.includes(questions[1][3])?original[l]:original[l].replace('</ol>','<li>'+p(questions[1][3],l)+'</li></ol>'));
  ex._review.probe = questions.map(([code,ask,answers])=>({code,expected:pair(answers[0]).en}));
  return ex;
}
export function exercise(kind,title,code,patch,story,requirements,examples,steps,checks,extra={}) {
  const limit = extra.limit ?? 'Do not change the sample data or the text on buttons and fields. The checks find each element by its visible text or accessible name, the name a screen reader reads out.~Đừng đổi dữ liệu mẫu và chữ trên nút hay ô nhập. Máy chấm tìm từng phần tử theo chữ hiển thị hoặc tên trợ năng, tức tên mà trình đọc màn hình đọc lên.';
  return task(kind,title,code,patch,story,requirements,examples,limit,steps,checks,{intro:kind==='a',...extra});
}
export function project(title,code,patch,story,requirements,examples,steps,checks,files,extra={}) {
  const roles = Object.fromEntries(Object.keys(files).map(f=>[f,
    f.includes('/lib/') ? 'Rules and sample data.~Quy tắc và dữ liệu mẫu.' : 'Reusable view and its props.~Giao diện dùng lại và các props.']));
  const ex = exercise('project',title,code,patch,story,requirements,examples,steps,checks,{files,roles,...extra});
  for(const [name,from,to] of extra.startChanges??[]) {
    if (!ex.khoiDau[name].includes(from)) throw Error(name+' '+from);
    ex.khoiDau[name]=ex.khoiDau[name].replace(from,to);
  }
  for(const l of ['en','vi']){
    let n=0;
    ex.moTa[l]=ex.moTa[l].replace(/<li>/g,()=>'<li><b>'+(l==='en'?'Stage ':'Chặng ')+(++n)+'</b> · ');
  }
  return ex;
}
export const reload = {hanhDong:'tai-lai'};


export function lesson(slug,minutes,levels,context,questions,items) {
  const [heading,example,first,second,steps] = questions;
  const tasks = items.map(row=>{
    const [kind,title,code,patch,requirements,example,steps,checks,extra={}] = row;
    return exercise(kind,title,code,patch,extra.story??context,requirements,example,steps,checks,extra);
  });
  tasks.splice(1,0,quiz(heading,context,example,[first,second],steps));
  return moduleOf(slug,minutes,levels,tasks);
}
export const q = (code,ask,answers,why)=>[code,ask,answers.split('|').map(x=>x.includes('~')?x:x+'~'+x),why];


export function worked(kind,title,code,patch,story,goal,example,reason,checks,extra={}) {
  return [kind,title,code,patch,goal,example,reason,checks,{...extra,story}];
}



export function brief(kind,title,code,patch,context,action,result,rule,trace,edge,error,alternative,checks,extra={}) {
  const [goal,extraGoal] = rule;
  const [source,change,transition,verify] = trace;
  return worked(kind,title,code,patch,context,[goal,extraGoal],[action,result],
    [source,change,transition,verify,error,alternative],checks,{...extra,lead:edge,note:extra.note});
}
function contrastExample(title) {
  const examples = {
    'Nearest provider and default values':'With only the warehouse provider, the inner label reads Kho.~Khi chỉ có provider của kho, nhãn bên trong ghi “Kho”.',
    'Selector results and persisted values':'For a selector returning a number, two reads of 14 are equal.~Nếu hàm chọn trả số 14, hai lần đọc đều cho cùng giá trị.',
    'Reducer actions and object identity':'Starting at three, one add gives four.~Nếu số ban đầu là 3, một lần thêm cho kết quả 4.',
    'Reading missing and repeated URL parameters':'For zone=C, get returns C.~Với chuỗi zone=C, hàm get trả C.',
    'Changing a station during a reservation':'A new draft with no slot displays an empty time.~Nháp mới chưa chọn giờ sẽ hiện ô giờ trống.',
    'HTTP errors and late responses':'A response with status 200 has ok set to true.~Với mã 200, thuộc tính ok có giá trị true.',
    'Query identity and freshness':'Two keys built with the same numeric id identify the same query.~Hai khóa chứa cùng mã dạng số đại diện cho cùng một truy vấn.',
    'Optimistic changes and rollback':'A successful reservation keeps the reduced quantity.~Nếu máy chủ chấp nhận lượt giữ, số lượng đã giảm được giữ nguyên.',
    'Choosing whether to retry and what to display':'An initial 500 response meets the retry rule.~Nếu phản hồi đầu có mã 500, quy tắc cho phép thử lại.',
    'Storage defaults and delayed search':'A missing entry with value null gives A for both fallbacks.~Nếu giá trị là null, cả hai biểu thức dự phòng đều cho A.'
  };
  return examples[pair(title).en];
}
export function readingPair(title,story,first,second,steps) {
  return [title,
    ['The reviewer changes the input in a separate test.~Người duyệt thay đầu vào trong một phép thử riêng.',contrastExample(title)],
    first,second,steps];
}

export function topic(title,context,first,second,contrast,trap,alternative) {
  const steps = [
    contrast,first[3],
    second[3],
    contrastExample(title),
    trap,
    alternative
  ];

  return readingPair(title,context,first,second,steps);
}
export function exerciseCard(kind,title,code,patch,context,goals,sample,steps,checks,extra={}) {
  const [origin,change,result,edge,trap,alternative] = steps;
  return worked(kind,title,code,patch,context,goals,sample,steps,checks,extra);
}

export function caseFile(kind,title,code,patch,story,goal,example,notes,checks,extra={}) {
  const [source,rule,change,edge,trap,alt] = notes;
  return worked(kind,title,code,patch,story,goal,example,[source,change,edge,rule,trap,alt],checks,extra);
}
