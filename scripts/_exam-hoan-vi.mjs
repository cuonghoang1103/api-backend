/**
 * Đổi THỨ TỰ phương án của một câu mà không làm sai lượt thi cũ (WEB-23, 22/12/2026).
 *
 * `exam_attempts.answers[questionId]` và `feedback.perQuestion[].selected` lưu CHỈ SỐ phương án; trang xem lại đọc
 * phương án + đáp án ĐANG CÓ trong `exam_questions`. Nên khi seed ghi thứ tự mới, chỉ số cũ phải đổi theo trong CÙNG
 * giao dịch. Lượt mô phỏng (`paper`) và lượt nộp từ 22/12/2026 (`de_chup`)
 * mang ảnh chụp đề riêng ⇒ không đụng.
 */
import { promptHash } from './_exam-hash.mjs';

const CHU = 'ABCDEFGHIJ';
const MO_DAU = '> Thứ tự phương án của câu này đã được xếp lại. Chữ cái trong câu trả lời dưới đây theo thứ tự CŨ; đổi sang thứ tự mới: ';
const RE_GHI_CHU = /> Thứ tự phương án của câu này đã được xếp lại\.[^\n]*mới: ([^\n]*)\.\n\n/;
const RE_TRA_LOI = '**CuongMini trả lời:**\n';

/** Câu có ẢNH ĐỀ GỐC (kể cả ảnh nằm trong đề bài hay phương án): chữ cái phải khớp ảnh ⇒ không bao giờ được xáo (WEB-52). */
export const coAnhDe = (q) => !!q.imageUrl || /<img/i.test(`${q.prompt ?? ''}${JSON.stringify(q.options ?? '')}`);

const chuoi = (o) => (Array.isArray(o) ? o.map((x) => String(x?.text ?? '')) : null);

/** `anhXa[chỉ số cũ] = chỉ số mới`, hoặc null khi không phải "cùng bộ chữ, khác thứ tự". */
export function timHoanVi(cu, moi) {
  const a = chuoi(cu); const b = chuoi(moi);
  if (!a || !b || a.length !== b.length || new Set(a).size !== a.length) return null;
  const anhXa = a.map((t) => b.indexOf(t));
  if (anhXa.includes(-1) || anhXa.every((x, i) => x === i)) return null;
  return anhXa;
}

export const doiChiSo = (ds, anhXa) =>
  (Array.isArray(ds) ? ds.map((x) => (Number.isInteger(Number(x)) && anhXa[Number(x)] !== undefined ? anhXa[Number(x)] : x)).sort((x, y) => x - y) : ds);

/** Đổi chỉ số của mọi câu trong `theoCau` (Map questionId → anhXa) trên một lượt. null = lượt này không có gì để đổi. */
export function doiLuot({ answers, feedback }, theoCau) {
  let doi = false;
  const an = { ...(answers ?? {}) };
  for (const [id, ax] of theoCau) if (Array.isArray(an[String(id)]) && an[String(id)].length) { an[String(id)] = doiChiSo(an[String(id)], ax); doi = true; }
  let fb = feedback;
  if (Array.isArray(feedback?.perQuestion)) {
    fb = { ...feedback, perQuestion: feedback.perQuestion.map((p) => {
      const ax = theoCau.get(Number(p?.questionId));
      if (!ax || !Array.isArray(p.selected) || !p.selected.length) return p;
      doi = true; return { ...p, selected: doiChiSo(p.selected, ax) };
    }) };
  }
  return doi ? { answers: an, feedback: fb } : null;
}

/** Thêm (hoặc cập nhật) dòng ghi chú đổi chữ cái vào câu trả lời CuongMini đã lưu. null = không cần. */
export function ghiChuBinhLuan(noiDung, anhXa) {
  if (/^\*\*Hỏi:\*\* Cho ví dụ tương tự/.test(noiDung)) return null; // chữ cái ở đó là của câu ví dụ, không phải câu này
  const cu = noiDung.match(RE_GHI_CHU);
  const than = cu ? noiDung.replace(RE_GHI_CHU, '') : noiDung;
  const at = than.indexOf(RE_TRA_LOI);
  if (at < 0) return null;
  const sau = than.slice(at + RE_TRA_LOI.length);
  if (!/(?<![\p{L}\p{N}])[A-J](?![\p{L}\p{N}])/u.test(sau)) return null;
  let ax = anhXa;
  if (cu) { const truoc = Object.fromEntries(cu[1].split(', ').map((s) => s.split(' → '))); ax = anhXa.map((_, i) => anhXa[CHU.indexOf(truoc[CHU[i]])]); }
  const dau = than.slice(0, at + RE_TRA_LOI.length);
  if (ax.every((x, i) => x === i)) return dau + sau;
  return `${dau}${MO_DAU}${ax.map((x, i) => `${CHU[i]} → ${CHU[x]}`).join(', ')}.\n\n${sau}`;
}

/** Có người đang làm dở đề này không (trang của họ còn giữ thứ tự cũ trong bộ nhớ). */
export async function coNguoiDangThi(prisma, examId, bayGio = new Date()) {
  const gan = new Date(bayGio.getTime() - 24 * 3600_000);
  const rows = await prisma.examAttempt.findMany({
    where: { examId, mode: 'STANDARD', status: 'IN_PROGRESS', OR: [{ expiresAt: { gt: new Date(bayGio.getTime() - 5 * 60_000) } }, { expiresAt: null, updatedAt: { gt: gan } }] },
    select: { id: true },
  });
  return rows.map((r) => r.id);
}

/**
 * Trong MỘT giao dịch: ghi câu theo thứ tự mới + đổi chỉ số mọi lượt cũ + ghi chú bình luận AI.
 * `ds`: [{ id, anhXa, data }]. Dùng SQL thô cho lượt thi để không đụng `updated_at`.
 */
export async function ghiDoiThuTu(prisma, examId, ds) {
  const theoCau = new Map(ds.map((x) => [x.id, x.anhXa]));
  return prisma.$transaction(async (tx) => {
    const luot = await tx.$queryRaw`SELECT id, answers, feedback FROM exam_attempts WHERE exam_id = ${examId} AND paper IS NULL AND de_chup IS NULL ORDER BY id FOR UPDATE`;
    let soLuot = 0;
    for (const l of luot) {
      const m = doiLuot(l, theoCau);
      if (!m) continue;
      await tx.$executeRaw`UPDATE exam_attempts SET answers = ${JSON.stringify(m.answers)}::jsonb, feedback = ${m.feedback == null ? null : JSON.stringify(m.feedback)}::jsonb WHERE id = ${l.id}`;
      soLuot++;
    }
    let soBinhLuan = 0; const canXem = [];
    for (const x of ds) {
      await tx.examQuestion.update({ where: { id: x.id }, data: x.data });
      const bl = await tx.examQuestionComment.findMany({
        where: { OR: [{ questionId: x.id }, { questionId: null, examId, promptHash: promptHash(x.data.prompt) }] },
        select: { id: true, content: true, isAi: true },
      });
      for (const c of bl) {
        if (!c.isAi) { if (/(?<![\p{L}\p{N}])[A-E](?![\p{L}\p{N}])/u.test(c.content)) canXem.push(`bình luận #${c.id}`); continue; }
        const moi = ghiChuBinhLuan(c.content, x.anhXa);
        if (moi && moi !== c.content) { await tx.examQuestionComment.update({ where: { id: c.id }, data: { content: moi } }); soBinhLuan++; }
      }
      const gc = await tx.examQuestionBookmark.findMany({ where: { questionId: x.id, note: { not: null } }, select: { id: true, note: true } });
      for (const g of gc) if (/(?<![\p{L}\p{N}])[A-E](?![\p{L}\p{N}])/u.test(g.note)) canXem.push(`ghi chú #${g.id}`);
    }
    return { soLuot, soBinhLuan, canXem };
  }, { timeout: 120_000, maxWait: 20_000 });
}
