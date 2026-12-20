/**
 * _chung/mo-dau.mjs — bài "Bắt đầu tại đây" THẬT cho các khoá còn là KHUNG (21/12/2026).
 *
 * Vì sao có: người dùng mở một khoá, bài đầu tiên chỉ là "Đang soạn" ⇒ không biết khoá này là gì, học để làm gì.
 * Luật mở đầu 6 ý (là gì + lịch sử · khác công nghệ lân cận · cần nền gì · học xong làm được gì · hệ thống thật đang
 * dùng · học kèm/trước/sau khoá nào) ⇒ mỗi khoá khung có một tệp dữ liệu `_chung/mo-dau/<khoá>.mjs`, khung() thay nội
 * dung "Đang soạn" của hai bài `…-0-8-bat-dau-…` / `…-0-9-bat-dau-…` bằng bài dựng từ dữ liệu đó.
 * Lộ trình khoá (chương + mô tả) dựng TỰ ĐỘNG từ chính khung ⇒ không bao giờ lệch với mục lục thật.
 * Khi chương 0 được soạn chi tiết và ghép (daSoan) thì chương thật thay chỗ — tệp ở đây hết tác dụng, không cần xoá.
 *
 * Dạng dữ liệu một bài (mọi trường chữ đều có bản `en` và `vi`, HTML ngắn được phép):
 *   { description: 'VI một câu', html?: '<…bài dựng sẵn…>',          // html ⇒ dùng nguyên văn (bài đã soạn+soát ở dây chuyền khác)
 *     en: { lead, picture:{title,body}, oneLine, what, neighbors:[{k,v}], realWorld:[{name,v,src?}], outcomes:[..],
 *           withoutIt:[{title,body}], whenNot, prereq:[{href,title,why}], jobs, roadmap:true, studyPlan:[..],
 *           related:[{href,title,why}], projects:[..], terms:[{k,v}], summary:[..], next },
 *     vi: { …cùng khoá… } }
 * Trường nào vắng thì khối đó không hiện. `roadmap: true` ⇒ chèn lộ trình chương lấy từ khung.
 */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const NHAN = {
  en: {
    eyebrow: 'Section 0 · Start here', picture: 'An everyday picture first', oneLine: 'One sentence to keep:',
    what: 'What it is, and where it came from', neighbors: 'How it differs from the things next to it',
    realWorld: 'Real systems that use it', outcomes: 'What you will be able to do by the end',
    withoutIt: 'What goes wrong without it', whenNot: 'When you do NOT need it', prereq: 'What you need before this course',
    jobs: 'Where this leads: jobs and work', roadmap: 'The course map', studyPlan: 'How to study this course',
    related: 'Courses to take before, alongside and after', projects: 'Course project ideas (pick one, or propose your own)',
    terms: '🗂 Key terms', summary: '📌 Summary', next: 'Next:', src: 'Source',
    roadmapLead: 'Every chapter below is already planned on this page; the lessons marked "coming soon" are being written in this order.',
  },
  vi: {
    eyebrow: 'Mục 0 · Bắt đầu tại đây', picture: 'Nói bằng hình ảnh đời thường trước', oneLine: 'Một câu để nhớ:',
    what: 'Nó là gì, và ra đời từ đâu', neighbors: 'Nó khác những thứ nằm cạnh nó thế nào',
    realWorld: 'Hệ thống thật đang dùng nó', outcomes: 'Học xong bạn làm được gì',
    withoutIt: 'Thiếu nó thì chuyện gì xảy ra', whenNot: 'Khi nào KHÔNG cần nó', prereq: 'Cần biết gì trước khi học khoá này',
    jobs: 'Học xong đi làm ở đâu, làm việc gì', roadmap: 'Bản đồ toàn khoá', studyPlan: 'Cách học khoá này',
    related: 'Học trước, học kèm và học sau khoá nào', projects: 'Gợi ý đề tài dự án cuối khoá (chọn một, hoặc tự đề xuất)',
    terms: '🗂 Thuật ngữ', summary: '📌 Tóm tắt', next: 'Bài tiếp theo:', src: 'Nguồn',
    roadmapLead: 'Mọi chương dưới đây đã có sẵn trên trang này; các bài còn ghi "Đang soạn" sẽ được soạn đúng theo thứ tự này.',
  },
};

const kv = (ds) => `<div class="kv-grid">\n${ds.map(({ k, v }) => `  <div class="kv"><span class="k">${k}</span><span class="v">${v}</span></div>`).join('\n')}\n</div>`;
const ul = (ds) => `<ul>${ds.map((x) => `<li>${x}</li>`).join('')}</ul>`;
const the = (ds) => ds.map(({ href, title, why }) => {
  const ngoai = /^https?:/.test(href);
  return `<a class="link-card${ngoai ? '' : ' lien-ket-cheo'}" href="${href}"${ngoai ? ' target="_blank" rel="noopener"' : ''}><span class="lc-ico">${ngoai ? '📄' : '📘'}</span><span class="lc-body"><span class="lc-title">${title}</span><span class="lc-sub">${why}</span></span></a>`;
}).join('\n');

function banDo(chuong, ng) {
  const i = ng === 'en' ? 0 : 1;
  return `<div class="lz-stack">\n${chuong.map((c) => {
    const ten = String(c[i]);
    const ghi = ng === 'en' ? `${c[3].length} lessons` : `${c[3].length} bài${c[2] ? ' — ' + c[2] : ''}`;
    return `<div class="lz-layer"><span class="lz-lname">${esc(ten)}</span><span class="lz-lnote">${esc(ghi)}</span></div>`;
  }).join('\n')}\n</div>`;
}

function mot(d, ng, tieuDe, chuong) {
  const N = NHAN[ng]; const o = [];
  o.push(`<div class="ml-${ng}">`, `<span class="eyebrow">${N.eyebrow}</span>`, `<h2>${esc(tieuDe)}</h2>`);
  if (d.lead) o.push(`<p class="lead">${d.lead}</p>`);
  if (d.picture) o.push(`<h3>${d.picture.title || N.picture}</h3>`, d.picture.body);
  if (d.oneLine) o.push(`<div class="callout ok"><strong>${N.oneLine}</strong> ${d.oneLine}</div>`);
  if (d.what) o.push(`<h3>${N.what}</h3>`, d.what);
  if (d.neighbors?.length) o.push(`<h3>${N.neighbors}</h3>`, kv(d.neighbors));
  if (d.realWorld?.length) o.push(`<h3>${N.realWorld}</h3>`, kv(d.realWorld.map(({ name, v, src }) => ({ k: name, v: v + (src ? ` <a href="${src}" target="_blank" rel="noopener">(${N.src})</a>` : '') }))));
  if (d.withoutIt?.length) o.push(`<h3>${N.withoutIt}</h3>`, ...d.withoutIt.map(({ title, body }) => `<div class="pitfall co-tieu-de"><strong>${title}</strong> ${body}</div>`));
  if (d.whenNot) o.push(`<h3>${N.whenNot}</h3>`, d.whenNot);
  if (d.outcomes?.length) o.push(`<h3>${N.outcomes}</h3>`, ul(d.outcomes));
  if (d.prereq?.length) o.push(`<h3>${N.prereq}</h3>`, the(d.prereq));
  if (d.jobs) o.push(`<h3>${N.jobs}</h3>`, d.jobs);
  if (d.roadmap && chuong) o.push(`<h3>${N.roadmap}</h3>`, `<p>${N.roadmapLead}</p>`, banDo(chuong, ng));
  if (d.studyPlan?.length) o.push(`<h3>${N.studyPlan}</h3>`, `<div class="callout ok"><ol>${d.studyPlan.map((x) => `<li>${x}</li>`).join('')}</ol></div>`);
  if (d.related?.length) o.push(`<h3>${N.related}</h3>`, the(d.related));
  if (d.projects?.length) o.push(`<h3>${N.projects}</h3>`, ul(d.projects));
  if (d.terms?.length) o.push(`<h3>${N.terms}</h3>`, kv(d.terms));
  if (d.summary?.length) o.push(`<h3>${N.summary}</h3>`, ul(d.summary));
  if (d.next) o.push(`<p class="note-ct"><strong>${N.next}</strong> ${d.next}</p>`);
  o.push('</div>');
  return o.join('\n');
}

/** Dựng nội dung bài mở đầu. md = dữ liệu một bài; en/vi = tiêu đề bài; chuong = mảng chương của khung (cho lộ trình). */
export function dungMoDau(md, en, vi, chuong) {
  if (md.html) return md.html;
  return `\n${mot(md.en, 'en', en, chuong)}\n${mot(md.vi, 'vi', vi, chuong)}\n`;
}
