import {lines,base,add,edit,put,commit,log,status,graph,branch,main} from './_kho.mjs'
export {lines,base,add,edit,put,commit,log,status,graph,branch,main}
export const local = lines('export GIT_ALLOW_PROTOCOL=file','git init -q --bare -b main hub.git',
 'git remote add origin hub.git','git push -qu origin main')
export const peer = lines('git clone -q hub.git peer','git -C peer config user.name "Rin Mav"',
 'git -C peer config user.email rin@mav.example',put('peer/zone','east'),
 'git -C peer add zone','git -C peer commit -qm "Set zone"','git -C peer push -q origin main')
export const server = lines(base,local)
export const stale = lines(server,peer)
export const forked = lines(stale,'git remote add upstream hub.git','git init -q --bare -b main copy.git',
 'git remote set-url origin copy.git','git push -qu origin main')
export const remoteLog = 'git --git-dir=hub.git log --oneline main'
export const staged = 'git diff --cached --name-status'
export const short = 'git status -s'
export const read = 'read', predict = 'predict', incident = 'incident'
const pairs = s=>(Array.isArray(s)?s:s.split('~')).map(x=>x.replace(/\|(?:\|\|)?/,'|||'))
const title = s=>pairs(s)[0]
const prompts = (kind,txt,repo,show,check) => {
 const [name,story,ask,h1,h2]=pairs(txt)
 return {kind,title:name,story,ask,hints:[h1,h2],repo,show,check}
}
// Mỗi mục gồm câu hỏi, căn cứ, phương án và hai lỗi độc lập.
export function pick(kind,repo,show,check,txt,opts,why,errors) {
 return {...prompts(kind,txt,repo,show,check),options:opts.map(title),why:pairs(why),mistakes:pairs(errors)}
}
export function arrange(repo,show,steps,check,txt,why,errors) {
 return {...prompts('order',txt,repo,show,check),steps,solve:lines(...steps),why:pairs(why),mistakes:pairs(errors)}
}
export function work(txt,repo,solve,check,why,errors) {
 return {...prompts('manual',txt,repo,'',check),solve,why:pairs(why),mistakes:pairs(errors)}
}
export function talk(repo,show,txt,answer,criteria,follow,errors) {
 return {...prompts('interview',txt,repo,show),answer:title(answer),why:[title(answer)],rubric:pairs(criteria),follow:title(follow),mistakes:pairs(errors)}
}
