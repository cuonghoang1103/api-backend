#!/usr/bin/env node
/**
 * Sửa cấp của vài chữ Hán gắn sai trong bảng `lang_hanzi_chars` (CAPCHUHAN2912).
 *
 * Vì sao sai: `prisma/seed.hanzi-ja.ts` và `seed.hanzi-zh.ts` soạn tay cả bộ rồi gắn N5 / HSK1 cho MỌI chữ; sau đó
 * `seed.hanzi-levels.ts` nạp đủ danh sách nhưng chỉ điền ô trống, không sửa cấp đã có. Riêng 洞 và 王 thì tệp nguồn
 * `data/hanzi-levels.json.gz` ghi lệch danh sách GF0025-2021 trong repo.
 *
 * Chuẩn đối chiếu: `content/ctlanguage/chuan/ja/jlpt-kanji.json` (danh sách CỘNG ĐỒNG, JLPT không công bố danh sách chính
 * thức) và `content/ctlanguage/chuan/zh/hsk30-chu.json`. Chữ 分 không có trong danh sách JLPT đó (chỗ sót) ⇒ giữ N5.
 *
 *   node scripts/sua-cap-chu-han.mjs                          # chỉ XEM THỬ, tiếng Nhật
 *   node scripts/sua-cap-chu-han.mjs --tieng ja,zh            # xem thử cả hai tiếng
 *   node scripts/sua-cap-chu-han.mjs --ghi                    # ghi thật; cuối lệnh in sẵn câu hoàn tác
 *   node scripts/sua-cap-chu-han.mjs --hoan-tac 12,34 [--ghi] # trả đúng các dòng đó về cấp cũ
 *
 * An toàn: chỉ đổi cột `level`, chỉ khi cấp đang lưu đúng bằng cấp sai đã ghi dưới đây (admin sửa tay thì giữ nguyên), không
 * đổi id nên tiến độ viết của người học (`lang_hanzi_progress.char_id`) còn nguyên, không xoá, không thêm. Chạy lại vô hại.
 */
import { pathToFileURL } from 'node:url';

/** [chữ, cấp đang lưu sai, cấp đúng] */
export const CAN_SUA = {
  ja: [
    ...[...'田花魚飲口目手足安新'].map((c) => [c, 'N5', 'N4']),
    ['耳', 'N5', 'N3'],
  ],
  zh: [['入', 'HSK1', 'HSK2'], ['目', 'HSK1', 'HSK2'], ['洞', 'HSK3', 'HSK5'], ['王', 'HSK4', 'HSK2']],
};

/** Đọc tham số dòng lệnh. Tham số lạ thì ném lỗi, tránh gõ nhầm mà chạy thật. */
export function docThamSo(argv) {
  const o = { ghi: false, tieng: ['ja'], hoanTac: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--ghi') o.ghi = true;
    else if (a === '--tieng') o.tieng = String(argv[++i] ?? '').split(',').filter(Boolean);
    else if (a === '--hoan-tac') {
      const ids = String(argv[++i] ?? '').split(',').map(Number);
      if (!ids.length || ids.some((x) => !Number.isInteger(x) || x <= 0)) throw new Error('--hoan-tac cần danh sách id, ví dụ 12,34');
      o.hoanTac = ids;
      o.tieng = Object.keys(CAN_SUA);
    } else throw new Error(`Tham số lạ: ${a}`);
  }
  for (const t of o.tieng) if (!CAN_SUA[t]) throw new Error(`Không có tiếng "${t}" (chỉ ja, zh)`);
  if (!o.tieng.length) throw new Error('--tieng trống');
  return o;
}

/** @param {{ ghi: boolean, tieng: string[], hoanTac: number[] | null }} o */
export async function suaCap(prisma, o, in_ = console.log) {
  const daDoi = [];
  let seDoi = 0;
  for (const code of o.tieng) {
    const lang = await prisma.language.findUnique({ where: { code }, select: { id: true } });
    if (!lang) { in_(`[${code}] chưa có ngôn ngữ, bỏ qua`); continue; }
    const rows = await prisma.langHanziChar.findMany({
      where: { languageId: lang.id, char: { in: CAN_SUA[code].map(([c]) => c) } },
      select: { id: true, char: true, level: true },
    });
    const theoChu = new Map(rows.map((r) => [r.char, r]));
    for (const [c, sai, dung] of CAN_SUA[code]) {
      const r = theoChu.get(c);
      if (o.hoanTac && !(r && o.hoanTac.includes(r.id))) continue;
      const [tu, den] = o.hoanTac ? [dung, sai] : [sai, dung];
      if (!r) { in_(`[${code}] ${c}: không có trong bảng, bỏ qua`); continue; }
      if (r.level === den) { in_(`[${code}] ${c} (id ${r.id}): đã là ${den}, bỏ qua`); continue; }
      if (r.level !== tu) { in_(`[${code}] ${c} (id ${r.id}): đang là ${r.level ?? 'trống'}, không phải ${tu} ⇒ giữ nguyên`); continue; }
      seDoi++;
      if (!o.ghi) { in_(`[${code}] ${c} (id ${r.id}): sẽ đổi ${tu} → ${den}`); continue; }
      // Kèm cả cấp cũ trong điều kiện: có người sửa tay xen giữa thì không ghi đè.
      const kq = await prisma.langHanziChar.updateMany({ where: { id: r.id, char: c, level: tu }, data: { level: den } });
      if (kq.count === 1) { daDoi.push(r.id); in_(`[${code}] ${c} (id ${r.id}): ${tu} → ${den}`); }
      else in_(`[${code}] ${c} (id ${r.id}): vừa có người đổi, không ghi`);
    }
  }
  if (!o.ghi) in_(`XEM THỬ: ${seDoi} chữ sẽ đổi. Thêm --ghi để ghi thật.`);
  else {
    in_(`ĐÃ GHI: ${daDoi.length} chữ.`);
    if (daDoi.length && !o.hoanTac) in_(`Hoàn tác: node scripts/sua-cap-chu-han.mjs --hoan-tac ${daDoi.join(',')} --ghi`);
  }
  return { seDoi, daDoi };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let o;
  try { o = docThamSo(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exit(2); }
  const { PrismaClient } = await import('@prisma/client');
  const prisma = new PrismaClient();
  try { await suaCap(prisma, o); } catch (e) { console.error('[sua-cap-chu-han] lỗi', e); process.exitCode = 1; } finally { await prisma.$disconnect(); }
}
