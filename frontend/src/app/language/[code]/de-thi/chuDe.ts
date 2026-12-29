/** Cắt chữ trong đề để vẽ: phiên âm nằm chung chuỗi với chữ Hán, từ được hỏi trong 【 】, ô trống đánh số. Tệp thuần, có test. */
import type { CauThi, DeNoi, DeThi } from './kieu';
import type { Tieng } from '@/app/language/chu/so';

const HAN = /[\u3400-\u9fff]/;
export const CO_CJK = /[\u3040-\u30ff\u3400-\u9fff]/;
const PINYIN = /^[A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüĀÁǍÀĒÉĚÈŌÓǑÒ0-9\s_'’.,?!:;…—“”"-]+$/;
const laPinyin = (s: string) => PINYIN.test(s) && /[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]{1,}/i.test(s);

/** `doc` = phiên âm in kèm (đề HSK 1, 2 và bài xếp lớp mức thấp); `loai` = dòng tả hình của câu xem hình. */
export type DongDe = { chu: string; doc?: string; loai?: 'hinh' | 'tu' };

function tachDong(d: string): DongDe {
  const s = d.trim();
  // "他是谁？ (Tā shì shéi?)" và "他是谁？ Tā shì shéi?": phần sau chữ Hán hay dấu câu Hán cuối cùng.
  let cuoi = -1;
  for (let i = 0; i < s.length; i++) if (/[\u3400-\u9fff。？！，、：；」”]/.test(s[i])) cuoi = i;
  if (cuoi < 0 || !HAN.test(s)) return { chu: s };
  let sau = s.slice(cuoi + 1);
  // Ô trống ngay sau chữ Hán cuối thuộc về câu chữ Hán, không thuộc phiên âm.
  const o = /^\s*___(?=\s)/.exec(sau);
  const chu = s.slice(0, cuoi + 1) + (o ? o[0] : '');
  sau = sau.slice(o ? o[0].length : 0).trim();
  const trong = /^\((.*)\)$/.exec(sau)?.[1] ?? sau;
  return trong && laPinyin(trong) ? { chu: chu.trim(), doc: trong.trim() } : { chu: s };
}

export function tachDe(de: string): DongDe[] {
  const ra: DongDe[] = [];
  for (const goc of de.split('\n')) {
    for (const [i, m] of (/^Hình:/.test(goc) ? goc.split(' · ') : goc.split(/\s+(?=B：)/)).entries()) {
      const s = m.trim();
      if (!s) { if (!i && ra.length) ra.push({ chu: '' }); continue; }
      const ngoac = /^\((.*)\)$/.exec(s)?.[1];
      const truoc = ra[ra.length - 1];
      if (ngoac && laPinyin(ngoac) && truoc?.chu && !truoc.doc && HAN.test(truoc.chu)) { truoc.doc = ngoac; continue; }
      const hinh = /^Hình:\s*(.*)$/.exec(s), tu = /^(?:Từ|Từ cho sẵn|5 từ cho sẵn):\s*(.*)$/.exec(s);
      if (hinh) ra.push({ chu: hinh[1], loai: 'hinh' });
      else if (tu) ra.push({ ...tachDong(tu[1]), loai: 'tu' });
      else ra.push(tachDong(s));
    }
  }
  while (ra.length && !ra[ra.length - 1].chu) ra.pop();
  return ra;
}
export const tachLuaChon = (s: string): DongDe => { const h = /^Hình:\s*(.*)$/.exec(s); return h ? { chu: h[1], loai: 'hinh' } : tachDong(s); };

/** Cắt một dòng thành đoạn thường, từ được hỏi (đề giấy gạch chân), ô trống đánh số và ngôi sao của câu xếp mảnh. */
export type Doan = { chu: string; loai?: 'hoi' | 'o' | 'trong' };
export function catDoan(s: string): Doan[] {
  return s.split(/(【[^】]+】|\[\d+\]|___|[（(][\s\u3000]+[)）])/).filter(Boolean).map((x) => {
    if (x.startsWith('【')) return { chu: x.slice(1, -1), loai: 'hoi' as const };
    if (/^\[\d+\]$/.test(x)) return { chu: x.slice(1, -1), loai: 'o' as const };
    if (x === '___' || /^[（(][\s\u3000]+[)）]$/.test(x)) return { chu: '', loai: 'trong' as const };
    return { chu: x };
  });
}

/* ── tên trong đề viết bằng tiếng Việt; giao diện Anh cần tên Anh ── */
const TU: readonly [RegExp, string][] = [
  [/^Xếp lớp tiếng Nhật$/, 'Japanese placement test'], [/^Xếp lớp tiếng Trung$/, 'Chinese placement test'], [/^Xếp lớp tiếng Anh$/, 'English placement test'],
  [/HSKK Sơ cấp/, 'HSKK Beginner'], [/FE tự soạn/, 'practice final'], [/Bài (\d)–(\d)/, 'Lessons $1–$2'], [/Kana \+ Bài 1/, 'Kana + Lesson 1'],
  [/ · giám khảo AI$/, ''], [/Đề (\d+)/, 'Test $1'], [/Mức (\d+)/, 'Level $1'], [/Nhập môn \(kana \+ chào hỏi\)/, 'First steps (kana, greetings)'],
  [/^Phần (\d) · .*/, 'Part $1'], [/^文字・語彙.*/, 'Vocabulary'], [/^文法・読解.*/, 'Grammar and reading'], [/^聴解.*/, 'Listening'], [/^Nghe 听力$/, 'Listening'], [/^Đọc 阅读$/, 'Reading'], [/^Viết 书写$/, 'Writing'], [/^Nói 口试$/, 'Speaking'],
  [/^Chữ & từ vựng.*/, 'Characters and vocabulary'], [/^Chữ cái.*/, 'Kana'], [/^Ngữ pháp 文法$/, 'Grammar'],
];
export const tenTrongDe = (ten: string, nn: Tieng): string => (nn === 'vi' ? ten.replace(/ · giám khảo AI$/, '') : TU.reduce((a, [r, t]) => a.replace(r, t), ten));
/** Đúng và Sai là hai lựa chọn duy nhất đề viết bằng tiếng Việt mà câu hỏi vẫn là chữ Hán. */
export const chuLuaChon = (s: string, nn: Tieng) => (nn === 'en' ? ({ Đúng: 'True', Sai: 'False' } as Record<string, string>)[s] ?? s : s);

export const anhDe = (slug: string) => `https://media.cuongthai.com/hoc/hinh/${slug}.webp`;
/** Đáp án đúng viết thành chữ. */
export const chuDapAn = (c: CauThi): string => (c.kieu === 'chon' ? c.luaChon?.[Number(c.dapAn)] ?? '' : Array.isArray(c.dapAn) ? c.dapAn[0] ?? '' : '');

/** Kịch bản giám khảo không mang câu mẫu; lấy từ đề gốc theo đúng thứ tự nó được dựng (nhắc lại, trả lời ngắn, nói dài). */
export function mauNoi(noi: DeNoi, goc: Pick<DeThi, 'phan'> | null): Record<number, string> {
  const nhom = goc?.phan.flatMap((p) => p.nhom) ?? [], ra: Record<number, string> = {};
  for (const [n, kieu] of (['nhacLai', 'hoi', 'noiDai'] as const).entries()) {
    noi.buoc.map((b, i) => ({ b, i })).filter((x) => x.b.kieu === kieu && !x.b.khongCham).forEach((x, v) => {
      const m = kieu === 'nhacLai' ? x.b.hoi : nhom[n]?.cau[v]?.mau;
      if (m) ra[x.i] = m;
    });
  }
  return ra;
}
