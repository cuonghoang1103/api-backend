import {pick,work,arrange,lines,put,add,localOnly} from './_ca.mjs'
export {lines,put,add}
export const g = (cmd,who='a')=>'git -C '+who+' '+cmd
export const a = cmd=>g(cmd)
export const b = cmd=>g(cmd,'b')
export const hub = cmd=>'git --git-dir=hub.git '+cmd
export const s = a('status -sb')
export const bs = b('status -sb')
export const log = a('log --oneline --graph --all')
export const files = a('ls-files')
export const history = hub('log --oneline main')
export const push = a('push origin main')
export const pull = b('pull --ff-only')
export const fetch = a('fetch origin')
export const save = (file,value,msg,who='a')=>lines(put(who+'/'+file,value),g('add '+file,who),g('commit -qm "'+msg+'"',who))
export const team = (initial=add('README','Start','Start'),extra='')=>lines(initial,localOnly,
 'git init -q --bare -b main hub.git','git push -q hub.git main',
 ...['a','b'].map((who,i)=>lines('git clone -q hub.git '+who,g('config user.name "'+(i?'Teo Lume':'Rin Vale')+'"',who),
 g('config user.email '+(i?'teo@lume.example':'rin@vale.example'),who),g('config core.abbrev 7',who),g('config core.autocrlf false',who))),extra)
// Chỉ chấp nhận lần đẩy bị từ chối. Bỏ tiền tố thư mục tạm khỏi log của Git.
export const relative=cmd=>cmd+' | sed "s|$lab/||g"'
export const fail=cmd=>relative('(set +e; '+cmd+' 2>&1; test $? -eq 1)')
const parts = str=>str.split('~')
const two = str=>str.includes('|') ? str.split('|') : [str,str]
const both = fn=>[fn(0),fn(1)].join('|')
const mistakes = error=>error.map(row=>{
 const [action,expect,actual]=parts(row).map(two)
 return both(i=>i ? 'Bạn chạy '+action[i]+' vì nghĩ '+expect[i]+'. Thật ra '+actual[i]+'.' :
   'You ran '+action[i]+' because you thought '+expect[i]+'. In fact, '+actual[i]+'.')
})
const prompt = (title,story,ask,check)=>[title,story,ask,
 'Look at the paths and branch names in the output.|Xem đường dẫn và tên nhánh trong kết quả.',
 'Compare the result with '+check.split('\n')[0]+'.|Đối chiếu kết quả bằng '+check.split('\n')[0]+'.'].join('~')
const finish = d=>{
 if(d.repo.includes('git clone -q hub.git a')) d.initial=s
 return d
}
export function Q(repo,show,check,title,story,ask,choices,why,errors,kind='incident'){
 const options=parts(choices)
 const facts=parts(why)
 const causes=options.slice(1,3).map((opt,i)=>{
   if(errors[i].split('~').length===3) return errors[i]
   const cmd=opt.startsWith('git ') || opt.startsWith('xmllint ') ? opt : show.split('\n')[0] || check.split('\n')[0]
   return cmd+'~'+errors[i]
 })
 return finish(pick(kind,repo,show,check,prompt(title,story,ask,check),options,facts,mistakes(causes)))
}
export function M(repo,solve,check,title,story,steps,why,errors){
 return finish(work(prompt(title,story,steps,check),repo,lines(...solve),check,why,mistakes(errors)))
}
export function O(repo,show,steps,check,title,story,ask,why,errors){
 return finish(arrange(repo,show,steps,check,prompt(title,story,ask,check),why,mistakes(errors)))
}
export function recorded(d,excerpt){
 d.excerpt=excerpt
 d.logSource='Recorded lesson log · Quick start|||Log đã ghi trong bài học · Khởi động nhanh'
 return d
}
