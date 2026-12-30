// Danh sách bài: tên và số bài lấy từ khoá Docker, đề lấy từ bai/<chương><bài>.mjs. Thêm bài thì thêm một dòng vào `so`.
import course from '../../../courses/docker.mjs'

const so = ['1.1','1.2','1.3','1.4','1.5','2.1','2.2','2.3','2.4','2.5','3.1','3.2','3.3','3.4','3.5']
so.push('4.1','4.2','4.3','4.4','4.5','4.7',
  '5.1','5.2','5.3','5.4','5.5','5.7',
  '6.1','6.2','6.3','6.4','6.5','6.7')
const bai = course.sections.flatMap(s => s.lessons).filter(l => l.type === 'LESSON')

export const lessons = await Promise.all(so.map(async number => {
  const file = number.replace('.', '')
  const tasks = (await import('./bai/' + file + '.mjs')).default
  if (number.endsWith('.7')) {
    const chapter = number[0]
    const topic = 'Chapter ' + chapter + ' practice'
    return { slug: 'dk-' + chapter + '-7-thuc-hanh', baiHoc: 'dk-' + chapter + '-0-slides',
      number, topic, ten: number + ' ' + topic, lab: 'c' + file, tasks }
  }
  const found = bai.find(l => l.title.split('|||')[0].startsWith(number + ' — '))
  if (!found) throw Error('Khoá Docker không có bài ' + number)
  const topic = found.title.split('|||')[0].split(' — ')[1]
  return { slug: found.slug, number, topic, ten: number + ' ' + topic, lab: 'c' + file, tasks }
}))
