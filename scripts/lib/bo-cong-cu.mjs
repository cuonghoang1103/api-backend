/**
 * 🧰 Bài "Bộ công cụ: cần cài gì trước khi học" (23/12/2026) — chèn MỘT bài vào Chương 0 của mỗi khoá có dùng công cụ.
 *
 * Dữ liệu: content/bo-cong-cu/ (cong-cu.json · nhom-video.json · video.json · khoa/<slug khoá>.json). Hai bộ seed
 * (course-seed.mjs, academy-seed-course.mjs) gọi `chenBoCongCu(spec)` ngay sau khi nạp tệp khoá, nên KHÔNG tệp nội dung
 * nào phải sửa tay và bài cũ giữ nguyên slug, thứ tự. Bài có `type: 'TOOLKIT'`: không tính vào phần trăm hoàn thành và
 * điều kiện chứng nhận (src/services/course/baiKhongTinh.ts).
 *
 * `sau` trong khoa/<slug>.json = slug bài đứng NGAY TRƯỚC. Bài này không bao giờ đứng đầu chương: bộ seed nhận ra chương
 * bằng slug bài đầu tiên, đổi bài đầu là sinh chương trùng.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const LOAI_BO_CONG_CU = 'TOOLKIT';
export const TIEN_TO_BAI = 'bo-cong-cu-';
export const TEN_BAI = '🧰 Toolkit: what to install first|||🧰 Bộ công cụ: cần cài gì trước khi học';
const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../content/bo-cong-cu');

const doc = (tep) => JSON.parse(fs.readFileSync(path.join(GOC, tep), 'utf8'));
let kho = null;
export function khoBoCongCu() {
  if (kho) return kho;
  const cc = doc('cong-cu.json'), nv = doc('nhom-video.json'), video = doc('video.json');
  return (kho = { congCu: new Map(cc.congCu.map((c) => [c.id, c])), nhomVideo: nv, video });
}
/** Cấu hình của một khoá; khoá không có tệp ⇒ null (không chèn bài). */
export function docKhoa(slug) {
  const tep = path.join(GOC, 'khoa', `${slug}.json`);
  return /^[a-z0-9-]+$/.test(slug) && fs.existsSync(tep) ? JSON.parse(fs.readFileSync(tep, 'utf8')) : null;
}
/** Slug khoá như hai bộ seed tính: khai sẵn, không thì suy từ tên (PRF192 không khai slug). */
export const slugKhoa = (c) => c.slug || String(c.title).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
export const slugBai = (khoa) => TIEN_TO_BAI + khoa;

const e = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const HDH = [['windows', 'Windows'], ['macos', 'macOS'], ['linux', 'Linux']];
const CHU = {
  vi: {
    dau: 'Chương 0 · Bộ công cụ', dan: 'Cả khoá dùng dòng lệnh. Ứng dụng có cửa sổ là phần thêm, dùng khi bạn muốn nhìn cho dễ. Phần “Cần ngay” cài xong là bắt đầu học được; những thứ khác tới chương nào hẵng cài.',
    ngay: 'Cần ngay', toi: 'Dùng tới sau', nangcao: 'Nâng cao, biết để làm gì', toiGt: 'Chưa cần cài bây giờ. Tới đúng chương rồi cài.', ncGt: 'Không cài vẫn học trọn khoá. Biết nó để làm gì là đủ.',
    cot: ['Công cụ', 'Để làm gì', 'Tải ở đâu', 'Kiểm tra'], ban: (k, m) => `Khoá viết theo bản ${k}${m && m !== k ? `, bản mới nhất là ${m}` : ''}.`, banMoi: (m) => `Bản mới nhất: ${m}.`,
    caiDat: 'Hướng dẫn cài từng bước nằm ở bài', hocKy: 'Học kỹ ở khoá', o: 'dùng ở', truong: 'Ở trường dùng cái này, trong khoá là cái kia', khong: 'Không cài được thì sao?', hai: 'Một việc, hai cách',
    app: 'Bằng ứng dụng', lenh: 'Bằng dòng lệnh', diLam: 'Khi đi làm:', tuyChon: 'Không bắt buộc.', sanCo: 'Có sẵn, không cài riêng.', ngayKiem: 'Link và phiên bản kiểm ngày', trang: 'Trang tải', loi: 'Hay gặp khi cài',
  },
  en: {
    dau: 'Chapter 0 · Toolkit', dan: 'The whole course uses the command line. Apps with windows are extra, for when you want to see things. Install the “Needed now” part and you can start; install the rest when you reach its chapter.',
    ngay: 'Needed now', toi: 'Used later', nangcao: 'Advanced, good to know', toiGt: 'Do not install these yet. Install each one when you reach its chapter.', ncGt: 'You can finish the course without these. Knowing what they are for is enough.',
    cot: ['Tool', 'What for', 'Download', 'Check'], ban: (k, m) => `This course uses version ${k}${m && m !== k ? `; the latest is ${m}` : ''}.`, banMoi: (m) => `Latest version: ${m}.`,
    caiDat: 'Step-by-step setup is in lesson', hocKy: 'Taught in depth in', o: 'used in', truong: 'What school uses and what this course uses', khong: 'What if you cannot install?', hai: 'One job, two ways',
    app: 'With an app', lenh: 'With commands', diLam: 'At work:', tuyChon: 'Optional.', sanCo: 'Included, nothing to install.', ngayKiem: 'Links and versions checked on', trang: 'Download page', loi: 'Common install problems',
  },
};
const chon = (tieuDe, ng) => { const [en, vi] = String(tieuDe ?? '').split('|||'); return ((ng === 'vi' ? vi : en) ?? en ?? '').trim(); };
const link = (khoa, bai) => `/courses/${khoa}/learn${bai ? `?lessonSlug=${bai}` : ''}`;

/** Thân bài tĩnh (song ngữ). Web dựng bản có ô đánh dấu từ cùng dữ liệu; bản này cho app cũ, máy tìm kiếm và gia sư AI. */
export function dungThanBai(spec, cfg) {
  const { congCu, nhomVideo } = khoBoCongCu();
  const bai = new Map(); for (const s of spec.sections ?? []) for (const l of s.lessons ?? []) if (l.slug) bai.set(l.slug, { l, s });
  const mot = (ng) => {
    const c = CHU[ng];
    const cua = (muc) => cfg.congCu.filter((x) => x.muc === muc).map((x) => ({ x, t: congCu.get(x.id) })).filter((y) => y.t);
    const tai = (t) => (t.tai.chung ? [['chung', c.trang]] : HDH).filter(([k]) => t.tai[k]).map(([k, n]) => `<a href="${e(t.tai[k])}" target="_blank" rel="noopener noreferrer">${n}</a>`).join(' · ');
    const noiDung = (x) => { const b = x.bai && bai.get(x.bai); return b ? ` (${c.o} <a href="${link(cfg.khoa, x.bai)}">${e(chon(b.s.title, ng))}</a>)` : ''; };
    const dong = ({ x, t }) => `<tr><td><strong>${e(t.ten)}</strong></td><td>${e(x.ghiChu?.[ng] ?? t.lam[ng])}${HDH.filter(([k]) => t.thayO?.[k]).map(([k, n]) => ` <strong>${n}</strong>: ${e(t.thayO[k][ng])}`).join('')}${HDH.filter(([k]) => t.luuYO?.[k]).map(([k, n]) => ` <strong>${n}</strong>: ${e(t.luuYO[k][ng])}`).join('')}${x.phienBan ? ` ${e(c.ban(x.phienBan, t.phienBan))}` : t.phienBan ? ` ${e(c.banMoi(t.phienBan))}` : ''} ${x.tuyChon ? `${c.tuyChon} ` : ''}${e(t.giayPhep[ng])}</td><td>${x.sanCo ? c.sanCo : tai(t)}</td><td>${x.sanCo ? '' : t.lenhKiem ? `<code>${e(t.lenhKiem)}</code>` : e(t.kiemBangMat?.[ng] ?? '')}</td></tr>`;
    const ngay = cua('ngay'), toi = cua('toi'), nc = cua('nangcao');
    const cd = cfg.caiDat && bai.get(cfg.caiDat);
    const loi = ngay.flatMap(({ t }) => (t.loi ?? []).map((l) => `<li><strong>${e(t.ten)}</strong>: ${e(l[ng])}</li>`));
    const hai = nhomVideo.nhom.find((n) => n.id === cfg.nhomVideo?.[0]);
    return `<span class="eyebrow">${c.dau}</span>
<h2>${e(chon(TEN_BAI, ng))}</h2>
<p class="lead">${c.dan}</p>
${cd ? `<p>${c.caiDat} <a href="${link(cfg.khoa, cfg.caiDat)}">${e(chon(cd.l.title, ng))}</a>.</p>\n` : ''}${ngay.length ? `<h3>${c.ngay}</h3>\n<table><thead><tr>${c.cot.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${ngay.map(dong).join('')}</tbody></table>\n` : ''}${loi.length ? `<h3>${c.loi}</h3>\n<ul>${loi.join('')}</ul>\n` : ''}${toi.length ? `<h3>${c.toi}</h3>\n<p>${c.toiGt}</p>\n<ul>${toi.map(({ x, t }) => `<li><strong>${e(t.ten)}</strong>: ${e(x.ghiChu?.[ng] ?? t.lam[ng])}${noiDung(x)}</li>`).join('')}</ul>\n` : ''}${nc.length ? `<h3>${c.nangcao}</h3>\n<p>${c.ncGt}</p>\n<ul>${nc.map(({ x, t }) => `<li><strong>${e(t.ten)}</strong>: ${e(x.ghiChu?.[ng] ?? t.lam[ng])}${noiDung(x)}</li>`).join('')}</ul>\n` : ''}${cfg.oTruong?.length ? `<h3>${c.truong}</h3>\n<ul>${cfg.oTruong.map((o) => `<li><strong>${e(o.truong[ng])}</strong> → ${e(o.oDay[ng])}</li>`).join('')}</ul>\n` : ''}${cfg.khongCai?.length ? `<h3>${c.khong}</h3>\n<ul>${cfg.khongCai.map((o) => `<li>${e(o[ng])}${o.link ? ` <a href="${e(o.link)}"${o.link.startsWith('/') ? '' : ' target="_blank" rel="noopener noreferrer"'}>${e(o.link.replace(/^https?:\/\//, ''))}</a>` : ''}</li>`).join('')}</ul>\n` : ''}${hai ? `<h3>${c.hai}</h3>\n<p>${e(hai.viec[ng])}</p>\n<h4>${c.app} (${e(hai.ungDung)})</h4>\n<ol>${hai.buoc.map((b) => `<li>${e(b[ng])}</li>`).join('')}</ol>\n<h4>${c.lenh}</h4>\n${hai.ngon ? `<pre><code class="language-${hai.ngon}">${e(hai.phien)}</code></pre>` : `<div class="out">${e(hai.phien)}</div>`}\n<p>${e(hai.khac[ng])}</p>\n<p><strong>${c.diLam}</strong> ${e(hai.diLam[ng])}</p>\n` : ''}<p><small>${c.ngayKiem} ${cfg.ngayKiem.split('-').reverse().join('/')}.</small></p>`;
  };
  return `<div class="ml-en">\n${mot('en')}\n</div>\n<div class="ml-vi">\n${mot('vi')}\n</div>`;
}

/**
 * Video CHÍNH của bài Bộ công cụ ở MỘT khoá (24/12/2026, chủ trang: "mỗi khoá là cài công cụ riêng cho khoá ấy"). Trước đó mọi khoá đều
 * chiếu video chung tool-0-1 (ví dụ PostgreSQL), kể cả khoá mạng và DDoS.
 *   1. video ghép riêng của khoá: video.json["khoa/<slug>"];
 *   2. không có thì một video nhóm, CHỈ khi nó dạy cài đúng và đủ các thứ khoá bắt buộc cài ngay;
 *   3. còn lại ⇒ null: bài chỉ có phần chữ. Video chung không bao giờ là video chính.
 * `day` trong video.json = những công cụ được cài thật trong video đó. Máy chủ web có bản sao cùng luật: src/services/boCongCu/videoKhoa.ts.
 */
export function videoChinh(cfg, video = khoBoCongCu().video, nhom = khoBoCongCu().nhomVideo) {
  const rieng = video[`khoa/${cfg.khoa}`]; if (rieng) return { id: `khoa/${cfg.khoa}`, ...rieng };
  const ngay = cfg.congCu.filter((c) => c.muc === 'ngay'); const co = new Set(ngay.map((c) => c.id)); const phai = ngay.filter((c) => !c.tuyChon).map((c) => c.id);
  for (const id of cfg.nhomVideo ?? []) {
    const v = video[id]; if (!v?.url || id === nhom.chung.id || !v.day?.length) continue;
    if (v.day.every((x) => co.has(x)) && phai.length && phai.every((x) => v.day.includes(x))) return { id, ...v };
  }
  return null;
}

/** Dựng đối tượng bài cho bộ seed. */
export function dungBai(spec, cfg) {
  const v = videoChinh(cfg);
  return {
    title: TEN_BAI, slug: slugBai(cfg.khoa), type: LOAI_BO_CONG_CU, isFreePreview: false,
    description: 'What to install now, what to install later, where to download it and how to check it. The course itself runs on the command line; apps are optional.|||Cài gì ngay, cài gì sau, tải ở đâu, kiểm thế nào. Cả khoá dùng dòng lệnh, ứng dụng là phần thêm.',
    content: dungThanBai(spec, cfg),
    ...(v?.url ? { videos: { vi: { url: v.url, durationSeconds: v.giay ?? 0 } }, defaultVideoTrack: 'VI' } : {}),
  };
}

/** Trả spec MỚI có thêm đúng một bài Bộ công cụ. Không thấy bài neo ⇒ ném lỗi, không chèn bừa. */
export function chenBoCongCu(spec) {
  const slug = spec?.course ? slugKhoa(spec.course) : null; const cfg = slug ? docKhoa(slug) : null;
  if (!cfg || process.env.BO_CONG_CU_TAT === '1') return spec; // cờ tắt: đo trước/sau, hoặc bỏ bài khẩn cấp lúc seed
  const iS = spec.sections.findIndex((s) => (s.lessons ?? []).some((l) => l.slug === cfg.sau));
  if (iS < 0) throw new Error(`bo-cong-cu: khoá ${slug} không còn bài neo "${cfg.sau}" — sửa trường "sau" trong content/bo-cong-cu/khoa/${slug}.json`);
  const bai = dungBai(spec, cfg);
  return { ...spec, sections: spec.sections.map((s, i) => {
    if (i !== iS) return s;
    const j = s.lessons.findIndex((l) => l.slug === cfg.sau);
    return { ...s, lessons: [...s.lessons.slice(0, j + 1), bai, ...s.lessons.slice(j + 1)] };
  }) };
}

/**
 * Đặt ĐÚNG video chính vào bài Bộ công cụ, hoặc gỡ hẳn khi khoá chưa có video của mình. Bộ seed cố ý không bao giờ xoá video
 * của bài, nên phải có bước riêng này, không thì video chung cũ nằm lại mãi. Đã đúng thì không ghi gì.
 */
export async function ganVideoBoCongCu(prisma, courseId, khoa) {
  const cfg = docKhoa(khoa); if (!cfg) return false;
  const bo = await prisma.lesson.findFirst({ where: { slug: slugBai(khoa), section: { courseId } }, select: { id: true, videoUrl: true, details: { select: { videoUrl: true, videoUrlVi: true, videoUrlEn: true, videoUrlYt: true } } } });
  if (!bo) return false;
  const url = videoChinh(cfg)?.url ?? null; const d = bo.details;
  if (bo.videoUrl === url && (!d || (d.videoUrl === url && d.videoUrlVi === url && !d.videoUrlEn && !d.videoUrlYt))) return false;
  const chiTiet = { videoUrl: url, videoPlatform: url ? 'DIRECT' : 'EMBED', videoUrlVi: url, videoPlatformVi: url ? 'DIRECT' : null, videoUrlEn: null, videoPlatformEn: null, videoUrlYt: null, defaultVideoTrack: 'VI' };
  await prisma.$transaction([
    prisma.lesson.update({ where: { id: bo.id }, data: { videoUrl: url } }),
    prisma.lessonDetail.upsert({ where: { lessonId: bo.id }, create: { lessonId: bo.id, ...chiTiet }, update: chiTiet }),
  ]);
  return true;
}

/**
 * Khoá KHÔNG bật `syncOrder`: bộ seed nối bài mới vào CUỐI chương ⇒ đưa riêng bài này về ngay sau bài neo.
 * Các bài khác giữ thứ tự tương đối. Đã đúng chỗ thì không ghi gì (seed lần hai không đổi hàng nào).
 */
export async function xepBoCongCu(prisma, courseId, khoa) {
  const cfg = docKhoa(khoa); if (!cfg) return false;
  const bo = await prisma.lesson.findFirst({ where: { slug: slugBai(khoa), section: { courseId } }, select: { id: true, sectionId: true } });
  if (!bo) return false;
  const ds = await prisma.lesson.findMany({ where: { sectionId: bo.sectionId }, select: { id: true, slug: true, sortOrder: true }, orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
  const con = ds.filter((l) => l.id !== bo.id); const j = con.findIndex((l) => l.slug === cfg.sau);
  if (j < 0) return false;
  const muon = [...con.slice(0, j + 1).map((l) => l.id), bo.id, ...con.slice(j + 1).map((l) => l.id)];
  if (muon.every((id, i) => ds[i].id === id)) return false;
  const doi = muon.map((id, i) => ({ id, i })).filter(({ id, i }) => ds.find((l) => l.id === id).sortOrder !== i);
  // SQL thẳng: đổi chỗ không phải là soạn lại bài ⇒ không đụng updated_at của bài khác.
  await prisma.$transaction(doi.map(({ id, i }) => prisma.$executeRaw`UPDATE lessons SET sort_order = ${i} WHERE id = ${id}`));
  return true;
}
