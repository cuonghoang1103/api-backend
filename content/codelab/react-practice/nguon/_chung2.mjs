import {task,read,click,type,key,text,hidden,source,prop,list,attr,count,label,focus,submit,moduleOf} from './_chung.mjs';
export {read,click,type,key,text,hidden,source,prop,list,attr,count,label,focus,submit,moduleOf};
export function warm(title,code,patch,context,req,example,steps,checks,extra={}) {
  return task('a',title,code,patch,context,req,example,
    'Keep the sample calls. Edit only the named component and use the exact visible text.~Giữ các lời gọi mẫu. Chỉ sửa component được nêu và dùng đúng chữ hiển thị.',
    steps,checks,{intro:true,...extra});
}
export function ticket(question,answer,lines) {
  const make = i => '<p><b>'+question.split('~')[i]+'</b><br>'+answer.split('~')[i]+'</p>';
  const note = i => '<h4>'+(i?'Mô tả thay đổi':'Change summary')+'</h4><p>'+lines.map(s=>s.split('~')[i]).join('<br>')+'</p>';
  return {prompt:{en:make(0),vi:make(1)},note:{en:note(0),vi:note(1)}};
}
export function interview(speech,questions) {
  const note = i => '<h4>'+(i?'Trả lời mẫu':'Sample answer')+'</h4><p>'+speech.split('~')[i]+'</p><ol>'+
    questions.map(s=>'<li>'+s.split('~')[i]+'</li>').join('')+'</ol>';
  return {note:{en:note(0),vi:note(1)}};
}
