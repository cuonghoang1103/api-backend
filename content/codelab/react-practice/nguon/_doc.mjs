import {addQuestions,question,html,pair,both} from './_chung.mjs';

// Mỗi đoạn là JavaScript độc lập. Đáp án được đối chiếu với kết quả chạy trong _kiem.mjs.
export function reading(ex,code,ask,answers,why) {
  const second = question(code,ask,answers,why,'q2');
  const first = ex._review.first;
  const body = ex.giaiThich;
  const result = addQuestions(ex,[first,second]);
  result.giaiThich = both(l=>{
    const value = pair(answers[0])[l];
    const reason = pair(why)[l];
    const correct = first.luaChon[0].noiDung.split(' / ')[l==='en'?0:1];
    const answer = l==='vi'?'Kết quả của câu đầu là ':'The first result is ';
    return body[l].replace(/The hidden [^.]+\.|Ca kiểm ẩn [^.]+\.|Kiểm ẩn [^.]+\./g,'')+
      '<p>'+answer+correct+'.</p><p>'+html(reason)+' '+html(value)+'</p>';
  });
  result._review.probe = {code,expected:pair(answers[0]).en};
  return result;
}
