// Đếm đoạn chữ người đọc bản tiếng Anh còn thấy bằng tiếng Việt, theo khoá: trong khối ml-en VÀ ngoài cả hai khối. Bỏ mã, output, chuỗi trong ngoặc kép (dữ liệu mẫu), tên riêng.
// Đoạn CỐ Ý để tiếng Việt (bảng MIEN bên dưới, mỗi nhóm có lý do) đếm riêng, không tính vào số còn phải dịch.
//   node scripts/quiz-viet-lai/dem-en-con-viet.mjs [--ds tep.json]   ⇒ bảng Markdown ra màn hình; --ds ghi cả danh sách đoạn để dịch.
import { readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { doanEn } from './doan-en.mjs';

const GOC = path.resolve(import.meta.dirname, '../..', 'content');
const VI = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữự]/i;
// Chữ có dấu chỉ tiếng Việt mới có, hoặc từ Việt quen thuộc: để phiên âm Trung (mèimei, cípái) không bị tính.
const CHAC = /[ăđơưạảẹẻẽịỉĩọỏụủũỵỷỹấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữự]|(?<!\p{L})(?:và|là|làm|có|không|này|thì|mà|của|một|vào|cách|còn|bài)(?!\p{L})/iu;
/** Loại: 'ngoai' (đứng ngoài hai khối ngôn ngữ của bài song ngữ) · 'don' (bài không chia khối, chỉ có một thứ tiếng) · 'slide' (chú thích ảnh slide) · 'the' (thẻ liên kết, nguồn) · 'khung' (đề cương bài chưa soạn) · 'than' (câu chữ của bài). null = không phải tiếng Việt. */
export function laDoanViet(chu) {
  if (/^\s*VI:/.test(chu)) return false; // bài cố ý đặt cả hai thứ tiếng
  if (/^\s*\([^()]*\)\s*[.,:;/]?\s*$/.test(chu)) return false; // cả đoạn là phần giải nghĩa trong ngoặc, đứng sau thuật ngữ Anh: "<strong>slack</strong> (độ chùng)"
  const hai = chu.split(' / '); if (hai.length > 1 && !VI.test(hai[0]) !== !VI.test(hai[1]) && hai.length <= 3) return false; // nhãn hai thứ tiếng "Example / Ví dụ"
  const s = chu.replace(/(\d) đ(?!\p{L})/gu, '$1').replace(/&[a-z#0-9]+;/gi, ' ').replace(/`[^`]*`|"[^"]*"|“[^”]*”|'[^']{2,}'/g, ' ');
  const ngoai = s.replace(/\([^()]*\)/g, ' '); // "FIN (kết thúc)": thuật ngữ Anh kèm nghĩa Việt trong ngoặc là có chủ đích
  if (/\p{L}/u.test(ngoai) && !VI.test(ngoai)) return false;
  if (!CHAC.test(s)) return false;
  const tu = s.match(/\p{L}+/gu) || [];
  const viet = tu.filter((w) => VI.test(w));
  const thuong = viet.filter((w) => w === w.toLowerCase()); // tên riêng viết hoa thì bỏ
  if (!thuong.length || viet.length / tu.length < 0.3) return false;
  return thuong.length >= 2 || tu.length <= 4;
}
const loai = (html, vt, bai) => {
  if (/· Coming soon</.test(html)) return 'khung';
  const truoc = html.slice(Math.max(0, vt - 120), vt);
  return /class="chu-thich">[^<]*$/.test(truoc) ? 'slide' : /class="(?:lc|lz)-[a-z]+">[^<]*$/.test(truoc) || /class="lien-ket/.test(truoc) ? 'the' : 'than';
};

/** Tiêu đề cột và hàng tiêu đề của ô bảng đang chứa vị trí vt; ngoài bảng ⇒ rỗng. */
function oBang(h, vt) {
  const b = h.lastIndexOf('<table', vt); if (b < 0 || h.lastIndexOf('</table', vt) > b) return { cot: '', dau: [] };
  const sach = (x) => x.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
  const dau = [...(h.slice(b, h.indexOf('</table', vt)).match(/<tr[^>]*>([^]*?)<\/tr>/)?.[1] ?? '').matchAll(/<t[hd][^>]*>([^]*?)(?=<\/t[hd]>)/g)].map((m) => sach(m[1]));
  const cot = [...h.slice(h.lastIndexOf('<tr', vt), vt).matchAll(/<t[hd][\s>]/g)].length - 1;
  return { cot: dau[cot] ?? '', dau };
}
const COT_NGHIA = /^(?:vi — .*|in vietnamese|vietnamese|short vi meaning|tiếng việt|chủ đề \(việt\)|vietnamese meaning|meaning \(vietnamese\)|câu hỏi \(dịch\)|quy tắc nghiệp vụ \(tiếng việt\)|nghĩa|translation)$/i;
// Chữ của dữ liệu, output, giao diện được nhắc lại nguyên văn trong lời giảng: bài + 24 ký tự đầu của đoạn.
const DU_LIEU = new Set([
  'k8s-11-3-gitops\tsửa … N chỗ', 'k8s-11-3-gitops\tbật', 'k8s-11-3-gitops\ttắt', 'cka-6-3-coredns\tcall UDP 53 to the kube-', 'cka-6-6-lab\t[quy ước đội]',
  'dso-3-5-phan-loai\t(its messages are in Viet', 'log-9-2-network\ttoken hết hạn', 'log-9-5-loi-nguoi-dung\tkhông tải được hồ sơ sv.', 'ide-4-2-lookaround\tViệc của undefined',
  'llm-7-1-prompt-injection\tQuy tắc 3', 'mgo-2-6-sap-xep-phan-trang\tstrength 1 ignores tone ', 'postgresql-13-3-full-text-search\t→ [Thước] kẻ nhựa [Thiên', 'postgresql-lab-7-jsonb-tim-kiem-ct-shop\tsạch',
  'dbi202-on-ch2\tTwo branches of a café r', 'dbi202-on-ch2\t✅ Bag ∪: 8 rows (UNION A', 'dbi202-slide-dbi7-1\ttổng', 'csi106-3-0a-slides-luu-tru-du-lieu\tế=3', 'csi106-3-0a-slides-luu-tru-du-lieu\tệ=3',
  'mad101-d6-3-hoan-vi-to-hop\thoán vị', 'mad101-d6-3-hoan-vi-to-hop\tchỉnh hợp', 'lab211-kien-truc-phan-tang\tBắt buộc phải có reposit', 'lab211-xu-ly-chuoi\tKhi thực hiện cộng strin', 'tak-5-1-qa-list\tPeak hours là giờ nào?',
].map((x) => { const [a, b] = x.split('\t'); return `${a}\t${b.slice(0, 24)}`; }));
/** Danh sách miễn: [mã, lý do, phép thử]. c = { khoa, slug, html, vt, chu, truoc, sau, cot, dau, ma }. */
/** Mục "Key terms" của web-foundations: nghĩa tiếng Việt được miễn chỉ khi trong cùng ô có phần giải nghĩa tiếng Anh sau dấu gạch. */
const coGiaiAnh = (c) => {
  const b = c.html.lastIndexOf('class="v">', c.vt + 1); const o = b < 0 ? '' : c.html.slice(b, c.html.indexOf('</div>', b)); if (b < 0 || c.html.indexOf('</div>', b) < c.vt) return false;
  const i = o.lastIndexOf(' — '); return i > 0 && /[a-z]{2}/i.test(o.slice(i)) && !VI.test(o.slice(i).replace(/<code>.*?<\/code>/g, ''));
};
export const MIEN = [
  ['nghĩa', 'cột nghĩa tiếng Việt của bảng thuật ngữ, bảng từ "Key terms (EN – VI)" khi có giải nghĩa tiếng Anh ngay sau dấu gạch, cột dịch đề cương FLM: người đọc bản tiếng Anh cần đúng cột đó', (c) => COT_NGHIA.test(c.cot) || (c.khoa === 'courses/web-foundations' && coGiaiAnh(c))],
  ['dạy tiếng', 'tên thanh điệu, tiểu từ, cặp từ tập đọc của bài luyện giọng (nang-cap-ban-than chương 8); cột phiên âm kiểu Việt của bài phát âm tiếng Anh; môn dịch thuật, ngôn ngữ, văn hoá Việt Nam: từ tiếng Việt chính là thứ được bàn tới', (c) => (c.khoa === 'courses/nang-cap-ban-than' && /^ncbt-8-/.test(c.slug) && !/class="lc-/.test(c.truoc.slice(-24))) || (/^say it like/i.test(c.cot) && !/(?<!\p{L})(?:như|hoặc|hay|vần|nhấn|nhiều|đều|tiền|Mỹ|Anh)(?!\p{L})/u.test(c.chu)) || (/^academy\/(?:CCV501|CCT401|KST401|CHS121|CPC001|LTG201|JLR302|CHC401|VNC104|HOA102|VNR202|HCM202)$/.test(c.khoa) && (/<(?:em|strong|code)>$/.test(c.truoc) || /CCV501|CHS121/.test(c.khoa) || /[\u4e00-\u9fff]/.test(c.chu)))],
  ['dữ liệu mẫu', 'giá trị trong CSDL/kết quả truy vấn (tên phòng ban, món, sản phẩm), chuỗi giao diện chép đúng từ mã của bài; tên ticket và chuỗi thông báo của lab agile-teamwork; output, thông báo lỗi, tên hiển thị của ứng dụng mẫu được nhắc lại nguyên văn', (c) => (c.khoa === 'academy/DBI202' && c.dau.length > 0 && !VI.test(c.dau.join(' '))) || (c.chu.includes(' ') && c.ma.includes(c.chu) && /<(?:t[dh]|em)[^>]*>$/.test(c.truoc)) || (c.khoa === 'courses/agile-teamwork' && /^agl-(?:2-1-|2-5-|9-2-thuc|9-3-ket|9-8-lab)/.test(c.slug)) || DU_LIEU.has(`${c.slug}\t${c.chu.slice(0, 24)}`) || (c.slug === 'cme501-8-1-market-failure-glossary' && / — /.test(c.chu))],
  ['từ được giảng', 'từ tiếng Việt đặt trong <em> rồi giải nghĩa ngay sau: "<em>tắt</em> = off", "<em>đặt lịch</em> (booking)"; từ Việt nằm trong ngoặc sau thuật ngữ Anh: "dangling image (<em>ảnh mồ côi</em>)"', (c) => (/<em>$/.test(c.truoc) && /^<\/em>\s*[=(]/.test(c.sau)) || (/<\/em>\s*$/.test(c.truoc) && /^= /.test(c.chu)) || (/<(?:em|strong)>$/.test(c.truoc) && (/^<\/(?:em|strong)>\s*(?:[=(]|— |means )/.test(c.sau) || /(?:\([^()]*|= )$/.test(c.truoc.replace(/<[^>]*>/g, ''))))],
  ['trích nguyên văn', 'câu gốc tiếng Việt của thầy, ghi rõ "Original (Vietnamese)" và có bản dịch ngay cạnh; đoạn "VI: …" hoặc "Dịch: …" đặt cạnh bản tiếng Anh, phiếu báo lỗi tiếng Việt có nghĩa tiếng Anh trong ngoặc ngay sau, câu mẫu xấu có dấu ❌', (c) => /Original \(Vietnamese\)(?:(?!<\/blockquote>)[^])*$/.test(c.html.slice(Math.max(0, c.vt - 900), c.vt)) || /<(?:p|div|td|blockquote|em)[^>]*>\s*(?:<[^>]+>)*(?:VI:|Dịch:)(?:(?!<\/(?:p|div|td|blockquote)>)[^])*$/.test(c.html.slice(Math.max(0, c.vt - 1600), c.vt)) || c.slug === 'dbg-6-5-lab' || /^❌ /.test(c.chu) || /in Vietnamese:/.test(c.chu)],
  ['tên riêng', 'tên môn chép nguyên văn FLM; tên mục của trang /projects/labflow-ai, trang chỉ có bản tiếng Việt', (c) => /^value \(flm\)$/i.test(c.cot) || /href="\/projects\/labflow-ai"[^>]*>$/.test(c.truoc)],
];

const bang = []; const ds = []; const mien = Object.fromEntries(MIEN.map(([m]) => [m, 0]));
for (const a of ['courses', 'academy']) for (const f of readdirSync(path.join(GOC, a)).filter((x) => x.endsWith('.mjs'))) {
  const m = await import(pathToFileURL(path.join(GOC, a, f)).href); const spec = m.default ?? m;
  const r = { khoa: `${a}/${f.slice(0, -4)}`, slide: 0, the: 0, khung: 0, than: 0, ngoai: 0, don: 0, mien: 0, bai: 0, rieng: new Set() };
  for (const s of spec.sections || spec.course?.sections || []) for (const l of s.lessons || []) {
    if (typeof l.content !== 'string') continue; let co = 0; let ma = null;
    const html = l.content; const songNgu = /ml-(?:en|vi)\b/.test(html);
    const xet = (vt, chu, ngoai) => {
      if (!laDoanViet(chu)) return;
      ma ??= [...html.matchAll(/<pre[^]*?<\/pre>/g)].map((x) => x[0]).join('\n'); const goc = loai(html, vt); const k = !ngoai || goc === 'khung' ? goc : songNgu ? 'ngoai' : 'don';
      const vtChu = vt + chu.search(/\S/); const c = { khoa: r.khoa, slug: l.slug, html, vt, chu: chu.trim(), truoc: html.slice(Math.max(0, vt - 160), vtChu), sau: html.slice(vt + chu.length, vt + chu.length + 40), ma, ...oBang(html, vt) };
      const ly = k !== 'khung' && MIEN.find(([, , f]) => f(c))?.[0]; if (ly) { r.mien++; mien[ly]++; return; }
      r[k]++; co++; r.rieng.add(chu.trim()); ds.push([r.khoa, l.slug, k, chu.trim()]);
    };
    for (const [vt, chu] of doanEn(html)) xet(vt, chu, false);
    for (const [vt, chu] of doanEn(html, { ngoai: true })) xet(vt, chu, true);
    if (co) r.bai++;
  }
  const tong = r.slide + r.the + r.khung + r.than + r.ngoai + r.don; if (tong || r.mien) bang.push({ ...r, tong });
}
bang.sort((x, y) => y.tong - x.tong);
const cong = (k) => bang.reduce((t, r) => t + r[k], 0);
console.log('| Khoá | Tổng | Câu chữ của bài | Chú thích slide | Thẻ liên kết, nguồn | Đề cương bài chưa soạn | Ngoài hai khối | Bài một thứ tiếng | Đoạn khác nhau | Số bài | Cố ý để tiếng Việt |\n|---|---|---|---|---|---|---|---|---|---|---|');
for (const r of bang) console.log(`| ${r.khoa} | ${r.tong} | ${r.than} | ${r.slide} | ${r.the} | ${r.khung} | ${r.ngoai} | ${r.don} | ${r.rieng.size} | ${r.bai} | ${r.mien} |`);
console.log(`| **Cộng (${bang.length} khoá)** | **${cong('tong')}** | ${cong('than')} | ${cong('slide')} | ${cong('the')} | ${cong('khung')} | ${cong('ngoai')} | ${cong('don')} | ${bang.reduce((t, r) => t + r.rieng.size, 0)} | ${cong('bai')} | ${cong('mien')} |`);
console.log('\n| Nhóm cố ý để tiếng Việt | Đoạn | Lý do |\n|---|---|---|'); for (const [m, l] of MIEN) console.log(`| ${m} | ${mien[m]} | ${l.replace(/</g, '&lt;')} |`);
const i = process.argv.indexOf('--ds'); if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify(ds, null, 1));
