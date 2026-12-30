import {addQuestions,question,html,pair,both} from './_chung.mjs';

// Mỗi đoạn là JavaScript độc lập. Đáp án được đối chiếu với kết quả chạy trong _kiem.mjs.
export function reading(ex,code,ask,answers,why) {
  const second = question(code,ask,answers,why,'q2');
  const first = ex._review.first;
  const body = ex.giaiThich;
  const result = addQuestions(ex,[first,second]);
  result.giaiThich = both(l=>{
    const reason = pair(why)[l];
    return body[l].replace(/The hidden [^.]+\.|Ca kiểm ẩn [^.]+\.|Kiểm ẩn [^.]+\./g,'')
      .replace('</ol>','<li>'+html(reason)+'</li></ol>');
  });
  result._review.probe = {code,expected:pair(answers[0]).en};
  return result;
}
