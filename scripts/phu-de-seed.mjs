#!/usr/bin/env node
/**
 * Nạp phụ đề tiếng Anh của video bài giảng vào `lesson_transcripts`.
 *
 * Nguồn: `content/phu-de/phu-de-bai-giang.jsonl.gz` — đã LÀM SẠCH sẵn
 * (khử cửa sổ trượt của phụ đề tự động YouTube, bỏ nhãn [Music]). Không
 * làm sạch ở đây: việc đó chạy một lần trên máy nhà, còn seed chạy mỗi lần
 * deploy và phải nhanh.
 *
 * ⚠️ Idempotent: upsert theo `lessonId`. Chạy lại không nhân đôi, và KHÔNG
 * xoá phụ đề của bài không còn trong tệp — bài bị xoá khỏi tệp có thể chỉ
 * là lần thu hỏng, mà xoá phụ đề thì mất luôn công sức thu.
 */
import { createReadStream, existsSync } from 'node:fs';
import { createGunzip } from 'node:zlib';
import { createInterface } from 'node:readline';
import { PrismaClient } from '@prisma/client';
import { canhBao, gopKho, maCuaBai, xetBai } from './phu-de-seed.lib.mjs';

const prisma = new PrismaClient();
const TEP = 'content/phu-de/phu-de-bai-giang.jsonl.gz';
/// Bản CHỒNG LÊN — câu đã chấm dấu, viết hoa, cắt theo câu thật (máy nhà
/// làm dần, ~17 giờ cho 963 bài). Nạp SAU `TEP` nên bài nào có ở đây thì
/// bản này thắng.
///
/// ⚠️ Cố ý để RIÊNG chứ không trộn vào `TEP`: trộn thì mỗi đợt xong thêm
/// vài chục bài lại phải commit lại cả tệp 9MB. Tệp chồng nhỏ, lớn dần, và
/// khi nào đủ 963 bài thì thay hẳn `TEP` bằng nó.
const TEP_V2 = 'content/phu-de/phu-de-v2.jsonl.gz';
/// Bản dịch tiếng Việt — TUỲ CHỌN. Máy nhà dịch dần bằng Qwen (~15 giờ cho
/// 1.030 bài), nên tệp này có thể chưa tồn tại hoặc mới có một phần. Thiếu
/// thì bỏ qua, KHÔNG làm hỏng seed: phụ đề tiếng Anh vẫn dùng được trọn vẹn.
const TEP_DICH = 'content/phu-de/dich-vi.jsonl.gz';
/// Bản BỔ SUNG — bài có video nhưng nằm NGOÀI bộ 963 gốc (các khoá thêm sau
/// 18/08, bài "Slide by slide"…). Cùng khuôn với `TEP` (đầu ra của
/// `lam-sach-vtt.py` trên máy nhà), chỉ chứa bài chưa có trong `TEP`.
///
/// ⚠️ TỆP RIÊNG, không trộn vào `TEP`: phiên chấm câu/dịch (`TEP_V2`,
/// `TEP_DICH`) sẽ "thay hẳn TEP bằng v2 khi đủ 963 bài" — trộn vào đây thì
/// lần thay đó xoá mất hơn nghìn bài bổ sung khỏi repo mà không ai để ý.
/// Nạp TRƯỚC `TEP_V2` để khi các bài này được chấm câu thì bản v2 thắng.
///
/// Người dùng 22/09/2026: lời mời vào phòng học video chỉ hiện ở bài đầu
/// khoá — đo ra 2.138 bài có video mà mới 963 bài có phụ đề.
const TEP_BO_SUNG = 'content/phu-de/phu-de-bo-sung.jsonl.gz';
const apDung = process.argv.includes('--apply');

async function docTep(tep) {
  const ra = [];
  let hong = 0;
  if (!existsSync(tep)) return { ra, hong };
  const rl = createInterface({ input: createReadStream(tep).pipe(createGunzip()), crlfDelay: Infinity });
  for await (const dong of rl) {
    if (!dong.trim()) continue;
    try { ra.push(JSON.parse(dong)); } catch { hong++; }
  }
  return { ra, hong };
}

async function main() {
  const dich = new Map((await docTep(TEP_DICH)).ra.filter((d) => d.lessonId && Array.isArray(d.vi)).map((d) => [d.lessonId, d.vi]));
  const lop = [], tepLop = [TEP, TEP_BO_SUNG, TEP_V2].filter((t) => existsSync(t));
  let hong = 0;
  for (const t of tepLop) {
    const { ra, hong: h } = await docTep(t);
    const dung = ra.filter((d) => d.lessonId && Array.isArray(d.cues) && d.cues.length);
    hong += h + ra.length - dung.length;
    lop.push(dung);
  }
  const kho = [...gopKho(lop, dich).values()];

  const dem = { them: 0, sua: 0, giong: 0, khongCoBai: 0, khongCoMa: 0, lechVideo: 0 };
  const lech = [];
  // Đọc từng lô 100 bài: phụ đề nặng cỡ trăm MB, nạp cả bảng một lần thì tốn bộ nhớ của container.
  for (let i = 0; i < kho.length; i += 100) {
    const lo = kho.slice(i, i + 100), ids = lo.map((d) => d.lessonId);
    const [bai, cu] = await Promise.all([
      prisma.lesson.findMany({ where: { id: { in: ids } }, select: { id: true, videoUrl: true, details: { select: { videoUrlYt: true } } } }),
      prisma.lessonTranscript.findMany({ where: { lessonId: { in: ids } }, select: { lessonId: true, videoId: true, cues: true, soCau: true, soTu: true, dichVi: true } }),
    ]);
    const theoBai = new Map(bai.map((b) => [b.id, b])), theoCu = new Map(cu.map((c) => [c.lessonId, c]));
    for (const d of lo) {
      const b = theoBai.get(d.lessonId), viec = xetBai(d, b, theoCu.get(d.lessonId));
      dem[viec]++;
      if (viec === 'lechVideo') lech.push(d.lessonId);
      if (!apDung || (viec !== 'them' && viec !== 'sua')) continue;
      // Không ghi đè bản dịch bằng `null` khi kho chưa có: bản dịch tới dần theo đợt.
      const data = { videoId: maCuaBai(b), cues: d.cues, soCau: d.soCau, soTu: d.soTu, ...(d.dichVi ? { dichVi: d.dichVi } : {}) };
      await prisma.lessonTranscript.upsert({ where: { lessonId: d.lessonId }, create: { lessonId: d.lessonId, lang: 'en', ...data }, update: data });
    }
  }

  console.log(` phụ đề: ${kho.length} bài trong kho · ${apDung ? 'thêm' : 'sẽ thêm'} ${dem.them} · ${apDung ? 'sửa' : 'sẽ sửa'} ${dem.sua} · không đổi ${dem.giong}` +
    ` · bài không còn ${dem.khongCoBai} · không có link YouTube ${dem.khongCoMa} · đã đổi video ${dem.lechVideo} · dòng hỏng ${hong}`);
  if (lech.length) console.log(`   đã đổi video, giữ nguyên phụ đề cũ: bài ${lech.slice(0, 20).join(', ')}`);
  // Không có dòng này thì chạy nhầm database vẫn "Done." và kho phụ đề gần như rỗng, im lặng và sai.
  for (const c of canhBao(dem)) console.log(` ⚠️  ${c}`);
  if (!apDung) console.log(' (chạy thử — thêm --apply để ghi thật)');
  console.log(' Done.');
}

main()
  .catch((e) => { console.error('✗ phu-de-seed:', e.message); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
