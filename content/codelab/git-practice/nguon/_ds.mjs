import course from '../../../courses/git.mjs'
import ch1 from './_ch1.mjs'
import ch2 from './_ch2.mjs'
import ch3 from './_ch3.mjs'
import labs from './_lab.mjs'
import next from './_tiep.mjs'
import { polish } from './_chu.mjs'
import advanced from './_nang-cao.mjs'

import {rewrite} from './_van.mjs'
import {last} from './_cuoi.mjs'

const earlier = course.sections.slice(2,15).flatMap((s, i) =>
  s.lessons.filter(l => ['LESSON','EXERCISE'].includes(l.type)).map((l,j) => {
    const lab = l.type === 'EXERCISE'
    const number = (i+1) + '.' + (j+1)
    const name = l.title.split('|||')[0]
    const ten = lab ? number + ' ' + name.replace(/^.*? — /,'') : name.replace(' — ', ' ')
    const tasks = i<3 ? (lab ? [labs[i]] : [ch1,ch2,ch3][i][j]) : [...next,...advanced][i-3][j]
    if (i<3) polish(number,tasks)
    return {slug:l.slug, number, ten, lab, tasks, topic:ten.replace(/^\d+\.\d+ /,'')}
  }))

export const lessons = [...earlier,...last]
for(const m of lessons) m.tasks.forEach((d,i)=>rewrite(m,d,i))
