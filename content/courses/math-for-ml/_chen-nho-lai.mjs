import { nhoLai } from './_nho-lai.mjs';

/** Khối "Nhớ lại trong 2 phút" ngay sau đoạn mở của bài Chương 1–10, kèm đường về bài gốc ở Mục 0. */
const goc = [
  [/√|[²³⁴ⁿ⁻]|mũ/, '0-13-luy-thua-can', 'Basics 3, powers and roots', 'Gốc 3, luỹ thừa và căn'],
  [/⁄|%|÷/, '0-12-phan-so-phan-tram', 'Basics 2, fractions', 'Gốc 2, phân số và phần trăm'],
  [/−\d|\(−/, '0-11-so-am-thu-tu', 'Basics 1, negative numbers', 'Gốc 1, số âm'],
  [/vector|toạ độ/, '0-14-truc-toa-do-mui-ten', 'Basics 4, coordinates and arrows', 'Gốc 4, toạ độ và mũi tên'],
  [/đạo hàm|độ dốc|gradient/i, '0-16-do-thi-do-doc', 'Basics 6, graphs and slope', 'Gốc 6, đồ thị và độ dốc'],
];
const khoi = (dong, i, slugBai) => {
  const chu = dong.map((d) => d[1]).join(' ');
  const link = goc.filter(([m]) => m.test(chu)).slice(0, slugBai === 'math-ml-2-3-tich-vo-huong' ? 4 : 3)
    .map(([, slug, en, vi]) => `<a href="/courses/math-for-ml/learn?lessonSlug=math-ml-${slug}">${i ? vi : en}</a>`);
  if (slugBai === 'math-ml-9-4-cross-entropy-kl') {
    link.push(`<a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-3-mu-log">${i ? 'Bài 1.3, mũ và logarit' : 'Lesson 1.3, powers and logarithms'}</a>`);
  }
  return `<h3>${i ? 'Nhớ lại trong 2 phút' : 'A 2-minute refresher'}</h3>
<ul>${dong.map((d) => `<li>${d[i]}</li>`).join('\n')}</ul>${link.length ? `
<p>${i ? 'Chỗ nào thấy lạ thì mở lại' : 'If anything looks unfamiliar, go back to'} ${link.join(' · ')}.</p>` : ''}`;
};

export const chenNhoLai = (lesson) => {
  const dong = nhoLai[lesson.slug];
  if (!dong) return lesson;
  let i = 0;
  const content = lesson.content.replace(/<p class="lead">[\s\S]*?<\/p>/g, (lead) => `${lead}\n${khoi(dong, i++, lesson.slug)}`);
  if (i !== 2) throw new Error(`${lesson.slug}: chèn khối nhớ lại ${i} lần, phải là 2`);
  return { ...lesson, content };
};
