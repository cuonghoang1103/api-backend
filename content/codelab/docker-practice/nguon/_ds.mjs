// Danh sách bài: tên và số bài lấy từ khoá Docker, đề lấy từ bai/<chương><bài>.mjs. Thêm bài thì thêm một dòng vào `so`.
import course from '../../../courses/docker.mjs'

const so = ['1.1','1.2','1.3','1.4','1.5','2.1','2.2','2.3','2.4','2.5','3.1','3.2','3.3','3.4','3.5']
so.push('4.1','4.2','4.3','4.4','4.5','4.7','5.1','5.2','5.3','5.4','5.5','5.7','6.1','6.2','6.3','6.4','6.5','6.7')
so.push('7.1','7.2','7.3','7.4','7.5','8.1','8.2','8.3','8.4','8.5','9.1','9.2','9.3','9.4','9.5')
so.push('10.1','10.2','10.3','10.4','10.5','11.1','11.2','11.3','11.4','11.5','12.1','12.2','12.3','12.4','12.5')
so.push('13.1','13.2','13.3','13.4','14.1','14.2','14.3','14.4','15.1','15.2','15.3','15.4','16.1','16.2','16.3','16.4','16.5')
const moiBai = course.sections.flatMap(s => s.lessons)
// 16.5 là bài kiểm tra cuối khoá, trong khoá khai kiểu QUIZ.
const bai = moiBai.filter(l => l.type === 'LESSON' || l.slug === 'dk-16-5-kiem-tra-cuoi-khoa')

export const lessons = await Promise.all(so.map(async number => {
  const file = number.replace('.', '')
  const tasks = (await import('./bai/' + file + '.mjs')).default
  if (number.endsWith('.7')) {
    // Hai bài tổng hợp cuối chương. Khoá không có bài .7, nên gắn vào bộ slide .0 của chương đó.
    const chuong = number[0], slide = 'dk-' + chuong + '-0-slides'
    if (!moiBai.some(l => l.slug === slide)) throw Error('Khoá Docker không có ' + slide)
    const topic = 'Chapter ' + chuong + ' practice'
    return { slug: 'dk-' + chuong + '-7-thuc-hanh', baiHoc: slide, tongHop: true, number, topic, ten: number + ' ' + topic, lab: 'c' + file, tasks }
  }
  const found = bai.find(l => l.title.split('|||')[0].startsWith(number + ' — '))
  if (!found) throw Error('Khoá Docker không có bài ' + number)
  const topic = found.title.split('|||')[0].split(' — ')[1]
  return { slug: found.slug, baiHoc: found.slug, number, topic, ten: number + ' ' + topic, lab: 'c' + file, tasks }
}))
