import {pick,arrange,work,talk,lines} from './_de.mjs'
export * from './_de.mjs'
export const C=(repo,show,check,prompt,opts,why,errors,kind='incident')=>
 pick(kind,repo,show,check,prompt,opts.split('~'),why,errors)
export const R=(...args)=>C(...args,'read')
export const P=(...args)=>C(...args,'predict')
export const O=(repo,show,steps,check,prompt,why,errors)=>arrange(repo,show,steps,check,prompt,why,errors)
export const M=(repo,solve,check,prompt,why,errors)=>{
 const hints=prompt.split('~').length===3 ? '~Check the starting state with git status -sb.|Kiểm trạng thái đầu bằng git status -sb.~Inspect the target with '+check.split('\n')[0]+'.|Xem đích bằng '+check.split('\n')[0]+'.' : ''
 return work(prompt+hints,repo,lines(...solve),check,why,errors)
}
export const I=(repo,show,prompt,answer,criteria,follow,errors)=>talk(repo,show,prompt,answer,criteria,follow,errors)
export const preview=lines('git status -sb','git log -3 --oneline','git branch saved')
export const title='git log -1 --format=%s'
export const state='git status -s'
export const files='git ls-tree -r --name-only HEAD'
export const tag='git tag -a v1.0.0 -m "First release"'
export const list='git tag --list --sort=version:refname'
export const remote='git ls-remote --heads origin'
export const localOnly='export GIT_ALLOW_PROTOCOL=file'
