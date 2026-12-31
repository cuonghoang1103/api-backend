import yeuCau from './s01-yeu-cau.mjs';
import sauTruCot from './s01-sau-tru-cot.mjs';
import review from './s01-review.mjs';
import doiChieu from './s01-azure-gcp-khung.mjs';
import trachNhiem from './s01-trach-nhiem.mjs';

const chuongMot = {
  'cloudarch-1-1-yeu-cau': yeuCau,
  'cloudarch-1-2-sau-tru-cot': sauTruCot,
  'cloudarch-1-3-review': review,
  'cloudarch-1-4-azure-gcp-khung': doiChieu,
  'cloudarch-1-5-trach-nhiem': trachNhiem,
};

export function daSoan(sections) {
  return sections.map((section, index) => index === 1 ? {
    ...section,
    lessons: section.lessons.map(lesson => chuongMot[lesson.slug](lesson)),
  } : section);
}
