import { pickLang, tieuDeVi } from '../../utils/songNgu.js';
import { buoiTuId } from '../ielts/nhanXetTuanThuan.js';

// VARCHAR(300) tính theo ký tự Unicode. Nhường chỗ còn dư của nửa ngắn cho nửa dài.
export function catTieuDe(s: string) {
  const chu = [...s];
  if (chu.length <= 300) return s;
  if (!s.includes('|||')) return chu.slice(0, 300).join('');
  const en = [...pickLang(s, 'en')], vi = [...tieuDeVi(s)];
  const n = Math.min(en.length, Math.max(148, 297 - vi.length));
  return en.slice(0, n).join('') + '|||' + vi.slice(0, 297 - n).join('');
}

export function tenTuDong(s: string) {
  return s.includes('|||') ? s : s + '|||' + s;
}

const tieng = new Map([
  ['en', ['English', 'tiếng Anh']], ['ja', ['Japanese', 'tiếng Nhật']], ['zh', ['Chinese', 'tiếng Trung']],
]);
const kyNang = new Map([
  ['vocab', ['VOCAB', 'vocabulary', 'Từ vựng']],
  ['listenings', ['LISTEN', 'listening', 'Nghe']],
  ['speakings', ['SPEAK', 'speaking', 'Nói']],
  ['readings', ['READ', 'reading', 'Đọc']],
  ['writings', ['WRITE', 'writing', 'Viết']],
]);
export const LOAI_TIEN_DO = [...kyNang.keys(), 'units', 'exercises', 'bai', 'baitap'];

const sach = new Map([
  ['nentang1', ['English foundations', 'Nền tảng tiếng Anh']],
  ['nen-tang', ['English foundations', 'Nền tảng tiếng Anh']],
  ['baccau1', ['English listening and speaking', 'Bắc cầu nghe nói tiếng Anh']],
  ['giaotiep1', ['Conversational English', 'Giao tiếp tiếng Anh']],
  ['vlog1', ['Vlogging in English', 'Quay vlog bằng tiếng Anh']],
  ['lenhhop1', ['English for instructions and meetings', 'Ra lệnh và họp bằng tiếng Anh']],
  ['caunen1', ['English sentence practice', 'Luyện câu nền tiếng Anh']],
  ['dekirucau1', ['Japanese sentence practice', 'Luyện câu tiếng Nhật']],
  ['dekiru1', ['Japanese with Dekiru', 'Tiếng Nhật Dekiru']],
  ['jp1', ['Japanese', 'Tiếng Nhật']], ['ch1', ['Chinese', 'Tiếng Trung']],
]);

function tenSach(stage: string, muc: string) {
  const tap = /^sach([1-5])$/.exec(stage)?.[1];
  const ten = tap ? ['IELTS volume ' + tap, 'IELTS tập ' + tap] : sach.get(stage);
  if (!ten) return;
  const ngay = buoiTuId(muc) ?? /^(?:a0d|bcd|vld|lhd|ngay-)(\d{1,3})(?:-|$)/.exec(muc)?.[1];
  const bai = /^(?:b|bai-)(\d{1,3})(?:-|$)/.exec(muc)?.[1];
  const cau = /^cn(\d{1,4})(?:-|$)/.exec(muc)?.[1];
  const [en, vi] = ten;
  if (ngay != null) return en + ': day ' + Number(ngay) + '|||' + vi + ': ngày ' + Number(ngay);
  if (bai) return en + ': lesson ' + Number(bai) + '|||' + vi + ': bài ' + Number(bai);
  if (cau) return en + ': sentence ' + Number(cau) + '|||' + vi + ': câu ' + Number(cau);
  return en + '|||' + vi;
}

export function idChuDe(key: string) {
  const id = Number(/^vocab:(\d+)$/.exec(key)?.[1]);
  return id > 0 && id <= 2147483647 ? id : null;
}

type Buoi = { nn: string; lessonKey?: string; kind?: string; stage?: string; muc?: string; chuDe?: string };
export function tenBuoi({ nn, lessonKey, kind, stage, muc, chuDe }: Buoi) {
  const [en, vi] = tieng.get(nn) ?? ['Language', 'ngoại ngữ'];
  const kn = kyNang.get(kind ?? lessonKey?.split(':')[0] ?? '');
  const [skill, anh, viet] = kn ?? [undefined, 'practice', 'Luyện'];
  const ten = stage && !kn && tenSach(stage, muc ?? '');
  if (ten) return { title: ten, skill };
  // Chỉ hiển thị tên từ danh mục hoặc chủ đề viết bằng lời. Không dùng mã làm tiêu đề dự phòng.
  const a = pickLang(chuDe, 'en'), v = tieuDeVi(chuDe);
  const ro = [a, v].every(s => /\p{L}/u.test(s) && !(/^[\w:.-]+$/.test(s) && /[:_.\d-]/.test(s)));
  return { skill, title: en + ' ' + anh + (ro ? ': ' + a : '') + '|||' + viet + ' ' + vi + (ro ? ': ' + v : '') };
}

export function tenIelts(stage: string, kind: string, muc: string) {
  const nn = /^(dekiru|jp)/.test(stage) ? 'ja' : stage === 'ch1' ? 'zh' : 'en';
  return { nn, ...tenBuoi({ nn, stage, kind, muc }) };
}

// Nhật ký trước khi đổi cách đặt tên, kể cả ngoài cửa sổ đồng bộ ba ngày.
export function maBaiCu({ title, sourceKey }: { title: string; sourceKey: string }) {
  const key = title.split(' · ').at(-1);
  return key && key !== title && sourceKey.startsWith('lang:' + key + ':') ? key : '';
}

export function tenNhatKy(e: { sourceKey: string; title: string; language: string | null; skill: string | null; taskId: number | null }) {
  const { sourceKey, title, language, skill } = e;
  if (!sourceKey.startsWith('lang:') || !language) return title;
  if (sourceKey.startsWith('lang:ctl:')) {
    return !e.taskId && !title.includes('|||') ? catTieuDe(tenBuoi({ nn: language, chuDe: title }).title) : title;
  }
  const [stage, muc] = title.split(' · ');
  if (!muc) return title;
  if (sourceKey.startsWith('lang:ielts:') && !title.includes('|||')) {
    const kind = [...kyNang].find(([, [ma]]) => ma === skill)?.[0];
    return tenBuoi({ nn: language, stage, kind, muc }).title;
  }
  const lessonKey = maBaiCu(e);
  return lessonKey ? tenBuoi({ nn: language, lessonKey }).title : title;
}
