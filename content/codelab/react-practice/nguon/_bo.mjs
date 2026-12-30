import {mini,appFile as app} from './_cuoi.mjs';
export function create(slug,time,level,data) {
 const [title,story,variable,values,expr,start,bad,goal,reason,trap,alt,quiz,rule,one,two,kind,task,report,goals,example,look,first,next,change,fail,option,code,test,patch,extra]=data;
 const quick=[title,story,variable,values,expr,start,bad,goal,
 'Start at result. The initial expression '+start+' is what the paragraph reads, so check whether changing '+variable+' can affect that expression.~Bạn xem result trước. Đoạn văn đang đọc biểu thức '+start+', nên hãy xem đổi '+variable+' có ảnh hưởng tới biểu thức ấy không.',reason,trap,alt];
 return mini(slug,time,level,quick,[quiz,rule,one,two],[kind,task,report,...goals,...example,look,first,next,change,fail,option,code,test,[extra?.target??app,...patch],extra]);
}
