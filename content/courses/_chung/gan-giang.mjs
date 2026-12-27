/**
 * gan-giang.mjs — gắn phần "học theo slide" (tệp giang/<deck>.mjs) vào ĐẦU bài tương ứng lúc nạp khoá (27/12/2026).
 * Dùng cho khoá có nhiều deck mà không muốn sửa tay từng bài: chỉ THÊM ở đầu content, bài nào đã có sẵn deck thì bỏ qua.
 *   sections: ganGiang(sections, { tt: 'rds', slug: 'rd', giang: GIANG })     GIANG = { 'rds-03-1': '<html>', … } (sinh ở giang/_index.mjs)
 * Deck <tt>-CC-B ⇒ bài có slug `<slug>-C-B-…` hoặc `<slug>-C-B`. Deck không khớp đúng một bài ⇒ ném lỗi (không đoán).
 */
export function ganGiang(sections, { tt, slug, giang, khac = {} }) {
  const bai = sections.flatMap((s) => s.lessons);
  const them = new Map();
  for (const [deck, html] of Object.entries(giang)) {
    const m = new RegExp(`^${tt}-(\\d\\d)-(\\d+)$`).exec(deck);
    if (!m) throw new Error(`deck lạ: ${deck}`);
    const dau = `${slug}-${+m[1]}-${+m[2]}`;
    const trung = khac[deck] ? bai.filter((l) => l.slug === khac[deck]) : bai.filter((l) => l.slug === dau || l.slug.startsWith(`${dau}-`));
    if (trung.length !== 1) throw new Error(`${deck}: khớp ${trung.length} bài (${trung.map((l) => l.slug).join(', ')})`);
    if ((trung[0].content || '').includes(`/${deck}/`)) continue;
    if (them.has(trung[0].slug)) throw new Error(`${deck}: bài ${trung[0].slug} đã nhận deck khác`);
    them.set(trung[0].slug, html);
  }
  return sections.map((s) => ({ ...s, lessons: s.lessons.map((l) => (them.has(l.slug) ? { ...l, content: them.get(l.slug) + l.content } : l)) }));
}
