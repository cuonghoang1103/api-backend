import course from '../../../courses/git.mjs'
import ch1 from './_ch1.mjs'
import ch2 from './_ch2.mjs'
import ch3 from './_ch3.mjs'
import labs from './_lab.mjs'

export const lessons = course.sections.slice(2,5).flatMap((s, i) =>
  s.lessons.filter(l => ['LESSON','EXERCISE'].includes(l.type)).map((l,j) => {
    const lab = l.type === 'EXERCISE'
    const number = (i+1) + '.' + (j+1)
    const name = l.title.split('|||')[0]
    const ten = lab ? number + ' ' + name.replace(/^.*? — /,'') : name.replace(' — ', ' ')
    const tasks = lab ? [labs[i]] : [ch1,ch2,ch3][i][j]
    return {slug:l.slug, number, ten, lab, tasks, topic:ten.slice(4)}
  }))
