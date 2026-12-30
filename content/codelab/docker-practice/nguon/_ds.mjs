// Danh sách bài: tên và số bài lấy từ khoá Docker, đề lấy từ bai/<chương><bài>.mjs. Thêm bài thì thêm một dòng vào `so`.
import course from '../../../courses/docker.mjs'

const so = ['1.1','1.2','1.3','1.4','1.5','2.1','2.2','2.3','2.4','2.5','3.1','3.2','3.3','3.4','3.5']
so.push('7.1','7.2','7.3','7.4','7.5','8.1','8.2','8.3','8.4','8.5','9.1','9.2','9.3','9.4','9.5')
so.push('10.1','10.2','10.3','10.4','10.5','11.1','11.2','11.3','11.4','11.5','12.1','12.2','12.3','12.4','12.5')
const bai = course.sections.flatMap(s => s.lessons).filter(l => l.type === 'LESSON')

export const lessons = await Promise.all(so.map(async number => {
  const found = bai.find(l => l.title.split('|||')[0].startsWith(number + ' — '))
  if (!found) throw Error('Khoá Docker không có bài ' + number)
  const topic = found.title.split('|||')[0].split(' — ')[1]
  const file = number.replace('.', '')
  const tasks = (await import('./bai/' + file + '.mjs')).default
  return { slug: found.slug, number, topic, ten: number + ' ' + topic, lab: 'c' + file, tasks }
}))
