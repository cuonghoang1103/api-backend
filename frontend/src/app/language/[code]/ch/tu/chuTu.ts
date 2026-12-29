/**
 * Dữ liệu trang trí của tủ trăm chữ: chữ dán trên ngăn, câu của bài, ô trong ngăn, các chữ ghép được bằng hai khối gỗ. Hàm THUẦN.
 * Nội dung học (bài, từ, đáp án) KHÔNG nằm ở đây — lấy từ `course`. Pinyin và nghĩa của chữ ghép lấy từ bảng "Chữ Hán" của bài.
 */
import type { Course } from '@/components/sach-hoc/course';
import type { Block, Day, Lesson } from '@/components/sach-hoc/types';

/** Chữ dán ngăn, theo thứ tự Bài 0 → 20. */
const NGAN: readonly (readonly [chu: string, pin: string])[] = [
  ['拼', 'pīn'], ['好', 'hǎo'], ['叫', 'jiào'], ['国', 'guó'], ['家', 'jiā'], ['数', 'shù'], ['号', 'hào'],
  ['点', 'diǎn'], ['钱', 'qián'], ['茶', 'chá'], ['哪', 'nǎ'], ['去', 'qù'], ['学', 'xué'], ['会', 'huì'],
  ['天', 'tiān'], ['做', 'zuò'], ['在', 'zài'], ['打', 'dǎ'], ['身', 'shēn'], ['我', 'wǒ'], ['考', 'kǎo'],
];

export type Ngan = { so: number; chu: string; pin: string; /** Câu tiếng Trung của bài ('' khi tên bài không có). */ cau: string; ten: string };

/** "HSK 1 · 你好 — Chào hỏi, cảm ơn" → câu 你好 + tên "Chào hỏi, cảm ơn". */
export function nganCua(course: Course, day: Day): Ngan {
  const [chu, pin] = NGAN[day.n - 1] ?? ['字', 'zì'];
  const t = (day.title ?? day.lessons[0]?.title ?? '').replace(/^HSK \d · /, '');
  const i = t.indexOf(' — ');
  const dau = i < 0 ? '' : t.slice(0, i), sau = i < 0 ? t : t.slice(i + 3);
  const laHan = /^[\u3400-\u9fff…]+$/.test(dau);
  return { so: course.shownNum ? course.shownNum(day.n) : day.n, chu, pin, cau: laHan ? dau : day.n === 1 ? '拼音' : '', ten: laHan || !dau ? sau : dau };
}

/** Tám phần của Bài 0 cùng loại "pinyin" ⇒ gọi theo tên riêng; bài khác dùng tên loại. */
const O_BAI_0: Record<string, [chu: string, ten: string]> = {
  'b0-thanh-mau': ['b p', 'Thanh mẫu'], 'b0-van-mau': ['a o', 'Vận mẫu'], 'b0-thanh-dieu': ['mǎ', 'Bốn thanh điệu'], 'b0-bien-dieu': ['不', 'Biến điệu'],
  'b0-quy-tac': ['ü', 'Quy tắc viết'], 'b0-net-chu': ['女', 'Bộ thủ và nét'], 'b0-chao-hoi': ['再见', 'Câu chào'], 'b0-bai-tap': ['拼', 'Bài tập'],
};
/** `bai0`: tên các phần của Bài 0 theo ngôn ngữ giao diện (chu.ts › phanBai0). */
export const tenPhan = (course: Course, l: Lesson, bai0?: Record<string, string>) => bai0?.[l.id] ?? O_BAI_0[l.id]?.[1] ?? course.label(l.kind);
/** 会话 · 生词 · 语法… (nửa đầu của `kindEn`), Bài 0 thì chữ riêng của ô. */
export const hanPhan = (course: Course, l: Lesson) => O_BAI_0[l.id]?.[0] ?? course.en(l.kind).split(' · ')[0];

const SO = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
export const soHan = (n: number) => (n <= 10 ? SO[n] : n < 20 ? `十${SO[n - 10]}` : `${SO[Math.floor(n / 10)]}十${n % 10 ? SO[n % 10] : ''}`);

/* ── Bốc chữ ── */

/** Nghĩa của khối gỗ (bộ phận của chữ). Bộ phận chỉ góp âm thì ghi âm của nó. */
export const KHOI: Record<string, string> = {
  女: 'nữ', 子: 'con', 日: 'mặt trời', 月: 'mặt trăng', 木: 'cây', 亻: 'người', 口: 'miệng', 马: 'ngựa', 也: 'cũng', 门: 'cửa', 十: 'mười', 夕: 'buổi tối',
  宀: 'mái nhà', 生: 'sinh', 讠: 'lời nói', 囗: 'vây quanh', 玉: 'ngọc', 那: 'kia', 尼: 'âm ní', 艹: 'cỏ', 央: 'ở giữa', 氵: 'nước', 去: 'đi', 我: 'tôi',
  父: 'cha', 巴: 'âm bā', 可: 'có thể', 且: 'âm qiě', 未: 'chưa', 山: 'núi', 乍: 'âm zhà', 其: 'âm qí', 八: 'tám', 刀: 'dao', 广: 'mái hiên', 占: 'chiếm',
  灬: 'lửa', 走: 'đi, chạy', 己: 'bản thân', 目: 'mắt', 尔: 'âm ěr', 乞: 'xin',
  土: 'đất', 夬: 'âm guài', 钅: 'kim loại', 戋: 'âm jiān', 文: 'chữ viết', 辶: 'đường đi',
  不: 'không', 饣: 'đồ ăn', 反: 'âm fǎn', 采: 'âm cǎi', 曷: 'âm hé', 石: 'đá', 宛: 'âm wǎn', 相: 'âm xiāng', 心: 'tim',
  力: 'sức', 户: 'cánh cửa', 方: 'âm fāng', 卜: 'bói',
  人: 'người', 几: 'âm jī', 元: 'âm yuán', 斤: 'âm jīn', 至: 'tới', 刂: 'dao', 足: 'chân', 各: 'mỗi',
  忄: 'tim', 亡: 'âm wáng', 主: 'âm zhǔ', 交: 'âm jiāo', 果: 'âm guǒ', 又: 'lại', 隹: 'chim', 孝: 'hiếu', 攵: 'tay cầm roi', 故: 'âm gù',
  云: 'mây', 欠: 'há miệng', 舌: 'lưỡi', 兑: 'âm duì', 吾: 'âm wú', 卖: 'bán',
  冫: 'băng', 令: 'âm lìng', 禾: 'cây lúa', 火: 'lửa', 执: 'cầm giữ', 穴: 'hang', 牙: 'răng', 雨: 'mưa', 彐: 'bàn tay',
  寸: 'tấc', 王: 'ngọc', 先: 'âm xiān', 关: 'đóng', 井: 'giếng',
  扌: 'tay', 丁: 'cái đinh', 乃: 'âm nǎi', 田: 'ruộng', 亥: 'âm hài', 立: 'đứng', 竹: 'tre', 夭: 'nghiêng',
  厶: 'riêng', 彳: 'bước trái', 亍: 'bước phải', 工: 'âm gōng', 纟: 'sợi tơ', 合: 'hợp', 邦: 'âm bāng', 巾: 'khăn', 艮: 'âm gèn',
  本: 'gốc', 约: 'âm yuē', 疒: 'bệnh', 冬: 'mùa đông', 丙: 'âm bǐng', 却: 'âm què', 青: 'âm qīng',
  羊: 'âm yáng', 台: 'âm tái', 娄: 'âm lóu', 争: 'âm zhēng', 奂: 'âm huàn', 佥: 'âm qiān', 京: 'kinh đô', 尤: 'âm yóu',
  化: 'âm huà', 矢: 'mũi tên', 式: 'âm shì', 首: 'đầu', 亲: 'thân', 昔: 'âm xī',
};
/**
 * Chữ ghép đúng từ hai bộ phận viết rời, theo thứ tự viết. Chỉ gồm chữ đã dạy trong khoá; chữ không tách gọn thành hai khối
 * (我, 很, 是, 学…) thì không đưa vào.
 */
export const GHEP: Record<string, readonly [string, string]> = {
  好: ['女', '子'], 明: ['日', '月'], 休: ['亻', '木'], 林: ['木', '木'], 吗: ['口', '马'], 妈: ['女', '马'],
  你: ['亻', '尔'], 他: ['亻', '也'], 她: ['女', '也'], 们: ['亻', '门'],
  什: ['亻', '十'], 名: ['夕', '口'], 字: ['宀', '子'], 姓: ['女', '生'], 朋: ['月', '月'],
  国: ['囗', '玉'], 哪: ['口', '那'], 呢: ['口', '尼'], 英: ['艹', '央'], 法: ['氵', '去'], 俄: ['亻', '我'],
  爸: ['父', '巴'], 哥: ['可', '可'], 姐: ['女', '且'], 妹: ['女', '未'],
  岁: ['山', '夕'], 多: ['夕', '夕'],
  昨: ['日', '乍'], 星: ['日', '生'], 期: ['其', '月'], 回: ['囗', '口'],
  分: ['八', '刀'], 早: ['日', '十'], 床: ['广', '木'], 点: ['占', '灬'], 起: ['走', '己'], 吃: ['口', '乞'],
  块: ['土', '夬'], 钱: ['钅', '戋'], 这: ['文', '辶'],
  还: ['不', '辶'], 饭: ['饣', '反'], 杯: ['木', '不'], 菜: ['艹', '采'], 喝: ['口', '曷'], 碗: ['石', '宛'], 想: ['相', '心'],
  外: ['夕', '卜'], 边: ['力', '辶'], 店: ['广', '占'], 房: ['户', '方'],
  从: ['人', '人'], 机: ['木', '几'], 远: ['元', '辶'], 近: ['斤', '辶'], 到: ['至', '刂'], 怎: ['乍', '心'], 路: ['足', '各'],
  忙: ['忄', '亡'], 作: ['亻', '乍'], 住: ['亻', '主'], 校: ['木', '交'], 课: ['讠', '果'], 难: ['又', '隹'], 教: ['孝', '攵'], 做: ['亻', '故'],
  汉: ['氵', '又'], 会: ['人', '云'], 欢: ['又', '欠'], 听: ['口', '斤'], 话: ['讠', '舌'], 说: ['讠', '兑'], 语: ['讠', '吾'], 读: ['讠', '卖'],
  冷: ['冫', '令'], 秋: ['禾', '火'], 热: ['执', '灬'], 穿: ['穴', '牙'], 雪: ['雨', '彐'],
  次: ['冫', '欠'], 时: ['日', '寸'], 间: ['门', '日'], 玩: ['王', '元'], 洗: ['氵', '先'], 送: ['关', '辶'], 进: ['井', '辶'],
  打: ['扌', '丁'], 奶: ['女', '乃'], 男: ['田', '力'], 孩: ['子', '亥'], 站: ['立', '占'], 笑: ['竹', '夭'],
  公: ['八', '厶'], 问: ['门', '口'], 行: ['彳', '亍'], 吧: ['口', '巴'], 园: ['囗', '元'], 空: ['穴', '工'], 给: ['纟', '合'], 帮: ['邦', '巾'], 跟: ['足', '艮'],
  体: ['亻', '本'], 该: ['讠', '亥'], 药: ['艹', '约'], 疼: ['疒', '冬'], 病: ['疒', '丙'], 眼: ['目', '艮'], 脚: ['月', '却'], 睛: ['目', '青'],
  样: ['木', '羊'], 始: ['女', '台'], 楼: ['木', '娄'], 净: ['冫', '争'], 换: ['扌', '奂'], 脸: ['月', '佥'], 就: ['京', '尤'], 答: ['竹', '合'],
  地: ['土', '也'], 快: ['忄', '夬'], 花: ['艹', '化'], 知: ['矢', '口'], 试: ['讠', '式'], 道: ['首', '辶'], 新: ['亲', '斤'], 错: ['钅', '昔'],
};
/** Bài 0 chưa có bảng 12 chữ: sáu chữ mở đầu, dùng các bộ thủ vừa học. */
const BAI_0: readonly [chu: string, pin: string, nghia: string][] = [
  ['好', 'hǎo', 'tốt'], ['明', 'míng', 'sáng'], ['休', 'xiū', 'nghỉ'], ['林', 'lín', 'rừng'], ['吗', 'ma', 'từ để hỏi'], ['妈', 'mā', 'mẹ'],
];

export type ChuGhep = { chu: string; pin: string; nghia: string; khoi: readonly [string, string]; /** Chữ của bài trước, kéo lại cho đủ sáu. */ on?: boolean };

type Bang = Extract<Block, { t: 'table' }>;
/** Đọc pinyin + nghĩa từ bảng "12 chữ Hán" của bài (cột tìm theo tên, không theo vị trí). */
export function chuTrongBai(lessons: readonly Lesson[]): { chu: string; pin: string; nghia: string }[] {
  for (const l of lessons) {
    if (l.kind !== 'kanji') continue;
    for (const b of l.blocks ?? []) {
      if (b.t !== 'table' || !(b as Bang).head.includes('Bộ thủ')) continue;
      const h = b.head, c = h.indexOf('Chữ'), p = h.indexOf('Pinyin'), n = h.indexOf('Nghĩa');
      if (c < 0 || p < 0 || n < 0) continue;
      const tran = (t: string) => t.replace(/\*\*|==/g, '').replace(/\{([^|{}]*)\|[^{}]*\}/g, '$1').trim();
      return b.rows.map((r) => ({ chu: tran(r[c]), pin: tran(r[p]), nghia: tran(r[n]) })).filter((x) => [...x.chu].length === 1);
    }
  }
  return [];
}

export function chuBoc(lessons: readonly Lesson[]): ChuGhep[] {
  if (lessons.some((l) => l.id.startsWith('b0-'))) return BAI_0.map(([chu, pin, nghia]) => ({ chu, pin, nghia, khoi: GHEP[chu] }));
  const ra: ChuGhep[] = chuTrongBai(lessons).flatMap((x) => (GHEP[x.chu] ? [{ ...x, khoi: GHEP[x.chu] }] : [])).slice(0, 6);
  if (!ra.length) return [];
  for (const [chu, pin, nghia] of BAI_0) if (ra.length < 6 && !ra.some((x) => x.chu === chu)) ra.push({ chu, pin, nghia, khoi: GHEP[chu], on: true });
  return ra;
}

/** Khay tám khối cho câu thứ `i`: hai khối đúng + khối của các chữ khác, xáo cố định theo câu. */
export function khayCua(ds: readonly ChuGhep[], i: number): string[] {
  const dung = [...new Set(ds[i].khoi)];
  const khac = [...new Set([...ds.flatMap((x) => x.khoi), '口', '女', '日', '木', '月', '亻', '子', '马'])].filter((k) => !dung.includes(k));
  const lay = [...dung, ...khac.slice(0, 8 - dung.length)];
  return lay.map((k, j) => ({ k, x: Math.sin((j + 1) * (i + 2) * 5.17) })).sort((a, b) => a.x - b.x).map((x) => x.k);
}
export const dungKhoi = (lay: readonly string[], khoi: readonly string[]) => [...lay].sort().join() === [...khoi].sort().join();
