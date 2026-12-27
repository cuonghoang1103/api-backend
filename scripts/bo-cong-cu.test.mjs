/**
 * 🧰 Dữ liệu Bộ công cụ + phép chèn bài vào Chương 0 (không cần mạng, không cần CSDL).
 *   node --test scripts/bo-cong-cu.test.mjs
 * Link sống hay chết kiểm riêng, có mạng: node scripts/bo-cong-cu/kiem-link.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { before, describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chenBoCongCu, LOAI_BO_CONG_CU, slugBai, slugKhoa, videoChinh } from './lib/bo-cong-cu.mjs';
import { ganMuc0Flm } from './lib/academy-muc0-flm.mjs';

const GOC = 'content/bo-cong-cu'; const doc = (f) => JSON.parse(fs.readFileSync(path.join(GOC, f), 'utf8'));
const cc = doc('cong-cu.json'), nv = doc('nhom-video.json'), video = doc('video.json'), nghe = doc('nghe.json');
const khoa = fs.readdirSync(`${GOC}/khoa`).map((f) => [f.replace('.json', ''), doc(`khoa/${f}`)]);
const id = new Set(cc.congCu.map((c) => c.id)); const idVideo = new Set(nv.nhom.map((n) => n.id));
/** Khoá Courses KHÔNG thêm bài, kèm lý do. Khoá mới phải vào một trong hai: có tệp khoa/<slug>.json, hoặc có tên ở đây. */
const KHONG_CAN = {
  'huong-dan-ct-work': 'dùng ngay trên web', 'inside-cuongthai': 'đọc mã của web, khung', 'interview-prep': 'luyện trả lời', 'nang-cap-ban-than': 'kỹ năng cá nhân',
  'phong-van-big-tech': 'luyện trả lời', 'privacy-data-law': 'đọc luật', 'solo-product': 'khung, chưa có công cụ cụ thể', 'desktop-apps': 'khung, chưa có công cụ cụ thể', 'native-mobile': 'khung, chưa có công cụ cụ thể', 'thuc-tap-cung-claude': 'làm trên dự án có sẵn',
  'tieng-anh-ky-thuat-di-lam': 'tiếng Anh',
};
/** Tên miền chính chủ được phép làm link tải. Thêm công cụ mới thì thêm tên miền của CHÍNH hãng, không phải trang tổng hợp. */
const CHINH_CHU = /(^|\.)(visualstudio\.com|jetbrains\.com|apache\.org|eclipse\.org|microsoft\.com|android\.com|apple\.com|codeblocks\.org|github\.com|git-scm\.com|gitkraken\.com|nodejs\.org|adoptium\.net|python\.org|astral\.sh|jupyter\.org|google\.com|msys2\.org|gnu\.org|expo\.dev|getfoundry\.sh|unity3d\.com|virtualbox\.org|canonical\.com|docker\.com|orbstack\.dev|podman-desktop\.io|rancherdesktop\.io|kubernetes\.io|k8s\.io|sigs\.k8s\.io|helm\.sh|headlamp\.dev|k9scli\.io|lenshq\.io|postgresql\.org|dbeaver\.io|pgadmin\.org|mysql\.com|mongodb\.com|redis\.io|postman\.com|usebruno\.com|curl\.se|react\.dev|stackblitz\.com|amazon\.com|hashicorp\.com|opentofu\.org|ansible\.com|jenkins\.io|grafana\.com|lnav\.org|wireshark\.org|netacad\.com|nmap\.org|zaproxy\.org|portswigger\.net|openssl-library\.org|figma\.com|drawio\.com|staruml\.io|visual-paradigm\.com|blackmagicdesign\.com|obsproject\.com|ffmpeg\.org|arduino\.cc|espressif\.com)$/;
const VIET = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
const duyet = (o, duong, f) => { if (o && typeof o === 'object') { if (typeof o.en === 'string' && typeof o.vi === 'string') f(o, duong); for (const [k, v] of Object.entries(o)) duyet(v, `${duong}.${k}`, f); } };

const MAY = ['windows', 'macos', 'linux'];
const dungO = (c, h) => Boolean(c.tai.chung || c.tai[h] || c.lenhCai?.[h]);
const THAY = { ssms: ['vscode-mssql', 'dbeaver'], 'visual-studio': ['vscode', 'rider'], devcpp: ['gcc'], codeblocks: ['gcc'], xcode: ['expo-go', 'android-studio'], 'sql-server': [] };
describe('dữ liệu Bộ công cụ', () => {
  it('đủ cặp Việt/Anh, tiếng Anh không sót chữ Việt', () => {
    for (const [ten, o] of [['cong-cu', cc], ['nhom-video', nv], ['nghe', nghe], ...khoa]) duyet(o, ten, (x, d) => {
      assert.ok(x.vi.trim() && x.en.trim(), `${d} thiếu một bên`);
      const en = x.en.replace(/"[^"]*"/g, '').replace(/Bình/g, ''); // chuỗi trong nháy là chữ hiện trên màn hình
      assert.ok(!VIET.test(en), `${d} còn chữ Việt trong EN: ${x.en}`);
    });
  });
  it('mỗi công cụ: link https của chính hãng, giấy phép, có cách kiểm', () => {
    assert.equal(id.size, cc.congCu.length, 'trùng id');
    for (const c of cc.congCu) {
      assert.ok(!VIET.test(c.ten), `${c.id}: tên dùng chung hai ngôn ngữ, không để chữ Việt`); assert.ok(Object.keys(c.tai).length, `${c.id} không có link`);
      for (const u of Object.values(c.tai)) { const m = new URL(u); assert.equal(m.protocol, 'https:'); assert.match(m.hostname, CHINH_CHU, `${c.id}: ${u} không phải trang chính chủ`); }
      assert.ok(c.lenhKiem || c.kiemBangMat, `${c.id} không có cách kiểm`);
      for (const h of MAY) if (!dungO(c, h)) { assert.ok(c.thayO?.[h]?.vi && c.thayO[h].en, `${c.id}: không có cho ${h} mà không nói dùng gì thay`); assert.ok(!VIET.test(c.thayO[h].en), `${c.id}: thayO.en còn chữ Việt`); } assert.ok(['mien-phi', 'ma-nguon-mo', 'co-dieu-kien', 'co-ban-tra-phi'].includes(c.giayPhep.loai)); assert.match(c.ngayKiem, /^\d{4}-\d\d-\d\d$/);
    }
  });
  it('id công cụ và id video ở mọi chỗ đều có thật', () => {
    for (const n of nv.nhom) for (const c of n.congCu) assert.ok(id.has(c), `${n.id}: ${c}`);
    for (const n of nghe) for (const c of n.congCu) assert.ok(id.has(c), `${n.id}: ${c}`);
    for (const k of Object.keys(video)) assert.ok(k === nv.chung.id || idVideo.has(k) || (k.startsWith('khoa/') && khoa.some(([s]) => `khoa/${s}` === k)), `video.json: ${k}`);
    for (const [k, v] of Object.entries(video)) if (k !== nv.chung.id) { assert.ok(v.day?.length, `video.json: ${k} không khai "day" (video dạy cài gì)`); for (const c of v.day) assert.ok(id.has(c), `video.json ${k}: ${c}`); }
    for (const v of Object.values(video)) assert.match(v.url, /^https:\/\/media\.cuongthai\.com\//);
  });
});

describe('video chính của bài: đúng công cụ của CHÍNH khoá đó', () => {
  const ngayCua = (cfg) => new Set(cfg.congCu.filter((c) => c.muc === 'ngay').map((c) => c.id));
  it('không khoá nào chiếu video chung; video đang chiếu chỉ dạy cài thứ khoá cần ngay', () => {
    let co = 0;
    for (const [slug, cfg] of khoa) {
      const v = videoChinh(cfg); if (!v) continue; co++;
      assert.notEqual(v.url, video[nv.chung.id].url, `${slug}: đang chiếu video chung`);
      const ngay = ngayCua(cfg); for (const c of v.day) assert.ok(ngay.has(c), `${slug}: video ${v.id} dạy cài ${c}, khoá này không cần`);
      for (const c of cfg.congCu) if (c.muc === 'ngay' && !c.tuyChon && !c.sanCo /* có sẵn hoặc do công cụ khác tải giúp */) assert.ok(v.day.includes(c.id), `${slug}: video ${v.id} thiếu ${c.id}`);
    }
    assert.ok(co > 0, 'không khoá nào có video');
  });
  it('khoá mạng và DDoS không bao giờ nhận video cài PostgreSQL', () => {
    const pg = { 'tool-1-1': { url: 'https://media.cuongthai.com/x.mp4', day: ['postgresql', 'dbeaver'] }, [nv.chung.id]: video[nv.chung.id] };
    for (const s of ['networking-for-developers', 'ddos-protection', 'computer-networking']) { const cfg = khoa.find(([k]) => k === s)[1]; assert.equal(videoChinh({ ...cfg, nhomVideo: ['tool-1-1', nv.chung.id] }, pg), null, s); }
  });
  it('video ghép riêng của khoá luôn được ưu tiên', () => {
    const cfg = khoa.find(([k]) => k === 'typescript')[1]; const u = 'https://media.cuongthai.com/rieng.mp4';
    assert.equal(videoChinh(cfg, { ...video, 'khoa/typescript': { url: u, day: ['nodejs', 'vscode'] } }).url, u);
  });
});

describe('chèn bài vào từng khoá', () => {
  /** @type {Map<string, {truoc: any, sau: any}>} */ const spec = new Map(); const bai = new Set(); let tenKhoa = new Set();
  before(async () => {
    for (const dir of ['courses', 'academy']) for (const f of fs.readdirSync(`content/${dir}`).filter((x) => x.endsWith('.mjs') && !x.startsWith('_'))) {
      const m = (await import(pathToFileURL(path.resolve('content', dir, f)).href)).default; if (!m?.course) continue;
      const slug = slugKhoa(m.course); tenKhoa.add(slug); for (const s of m.sections ?? []) for (const l of s.lessons ?? []) bai.add(`${slug}/${l.slug}`);
      if (!khoa.some(([k]) => k === slug)) continue;
      const truoc = dir === 'academy' ? await ganMuc0Flm(m, path.resolve('content', dir, f)) : m;
      spec.set(slug, { truoc, sau: chenBoCongCu(truoc) });
    }
  });
  it('mọi khoá Courses hoặc có bài Bộ công cụ, hoặc nằm trong danh sách không cần', () => {
    for (const f of fs.readdirSync('content/courses').filter((x) => x.endsWith('.mjs') && !x.startsWith('_'))) {
      const s = f.replace('.mjs', ''); const co = khoa.some(([k]) => k === s);
      assert.ok(co !== Boolean(KHONG_CAN[s]), `${s}: ${co ? 'vừa có tệp vừa bị loại' : 'chưa quyết — thêm content/bo-cong-cu/khoa hoặc KHONG_CAN'}`);
    }
  });
  it('đúng MỘT bài, đúng chỗ, không đứng đầu chương, không bài nào khác đổi chỗ', () => {
    for (const [slug, cfg] of khoa) {
      const x = spec.get(slug); assert.ok(x, `${slug}: không thấy khoá`); assert.equal(cfg.khoa, slug);
      const phang = (s) => s.sections.map((c) => (c.lessons ?? []).map((l) => l.slug));
      const sau = phang(x.sau); const cho = sau.flatMap((c, i) => c.map((s, j) => [s, i, j])).filter(([s]) => s === slugBai(slug));
      assert.equal(cho.length, 1, `${slug}: ${cho.length} bài`); const [, i, j] = cho[0];
      assert.ok(j > 0, `${slug}: đứng đầu chương`); assert.equal(sau[i][j - 1], cfg.sau); assert.ok(i <= 1, `${slug}: nằm ở chương ${i}`);
      assert.deepEqual(sau.map((c) => c.filter((s) => s !== slugBai(slug))), phang(x.truoc), `${slug}: bài khác đổi chỗ`);
      const b = x.sau.sections[i].lessons[j]; assert.equal(b.type, LOAI_BO_CONG_CU);
      if (cfg.caiDat) { const k = sau[i].indexOf(cfg.caiDat); if (k >= 0) assert.ok(k > j, `${slug}: bài cài đặt đứng trước bài Bộ công cụ`); }
    }
  });
  it('công cụ có bằng chứng dùng, link bài sống, video đúng nhóm', () => {
    const cuaCC = new Map(cc.congCu.map((c) => [c.id, c]));
    for (const [slug, cfg] of khoa) {
      const co = new Set(spec.get(slug).truoc.sections.flatMap((s) => (s.lessons ?? []).map((l) => l.slug)));
      assert.ok(cfg.congCu.length, `${slug}: không có công cụ nào`); assert.equal(new Set(cfg.congCu.map((c) => c.id)).size, cfg.congCu.length, `${slug}: trùng công cụ`);
      for (const c of cfg.congCu) { assert.ok(id.has(c.id), `${slug}: ${c.id}`); if (c.bai) assert.ok(co.has(c.bai), `${slug}: bài ${c.bai} không còn`); assert.ok(c.soBai > 0 || c.phu, `${slug}: ${c.id} không có bằng chứng dùng trong bài`); }
      const noi = new Map(spec.get(slug).truoc.sections.flatMap((s) => (s.lessons ?? []).map((l) => [l.slug, `${l.title} ${typeof l.content === 'string' ? l.content : JSON.stringify(l.content ?? '')}`])));
      for (const c of cfg.congCu.filter((c) => c.muc === 'nangcao')) {
        assert.ok(c.bai && c.ghiChu?.vi && c.ghiChu?.en, `${slug}: ${c.id} ở mục Nâng cao phải có bài dẫn và nói để làm gì trong khoá này`);
        const ten = cuaCC.get(c.id).ten.replace(/ (?:Community|Developer|Desktop|IDEA|CLI|Suite).*| \(.*/, '').split(',')[0].replace(/^(?:Visual Studio Code|JetBrains |AWS |Azure )/, '');
        const tim = { netbeans: /NetBeans/, eclipse: /Eclipse/, vscode: /VS ?Code/, awscli: /\baws (?:eks|s3)|AWS CLI/, 'azure-cli': /\baz (?:aks|group)|Azure CLI/, excel: /Excel|bảng tính/, ssms: /SSMS/, gh: /\bgh |GitHub CLI/, 'github-desktop': /GitHub Desktop/, 'redis-insight': /Redis ?Insight/, burp: /Burp/, 'react-devtools': /React (?:Developer Tools|DevTools)/ }[c.id] ?? new RegExp(ten.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        assert.match(noi.get(c.bai), tim, `${slug}: bài ${c.bai} không nhắc ${c.id}`);
      }
      for (const h of MAY) { // không máy nào bị bỏ lại: công cụ thiếu trên máy này thì thứ thay nó phải có mặt
        const ngay = cfg.congCu.filter((c) => c.muc === 'ngay' && (!c.chiO || c.chiO.includes(h))); const co2 = new Set(ngay.filter((c) => dungO(cuaCC.get(c.id), h)).map((c) => c.id));
        for (const c of ngay) if (!co2.has(c.id) && THAY[c.id]) assert.ok(THAY[c.id].some((x) => co2.has(x)), `${slug} trên ${h}: ${c.id} không có, mà cũng không có ${THAY[c.id].join('/')}`);
        for (const c of ngay) if (!c.sanCo && !c.tuyChon && cuaCC.get(c.id).lenhCai?.[h]?.includes('docker run')) {
          const dk = ngay.find((x) => x.id === 'docker-desktop'); assert.ok(dk, `${slug} trên ${h}: lệnh cài ${c.id} cần Docker`);
          if (c.id === 'sql-server') assert.ok(!dk.tuyChon || dk.canO?.includes(h), `${slug} trên ${h}: SQL Server bắt buộc có Docker`);
        }
      }
      if (cfg.caiDat) assert.ok(co.has(cfg.caiDat), `${slug}: ${cfg.caiDat}`);
      const dung = new Set(cfg.congCu.filter((c) => c.muc !== 'nangcao').map((c) => c.id));
      for (const v of cfg.nhomVideo) assert.ok(nv.nhom.find((n) => n.id === v).congCu.some((c) => dung.has(c)), `${slug}: video ${v} không có công cụ nào khoá dùng`);
      for (const o of cfg.khongCai ?? []) if (o.link?.startsWith('/code-lab/')) assert.ok(fs.existsSync(`content/codelab/${o.link.split('/')[2]}`), `${slug}: ${o.link}`);
    }
    for (const c of cuaCC.values()) if (c.hocKy) { assert.ok(tenKhoa.has(c.hocKy.khoa), `${c.id}: khoá ${c.hocKy.khoa}`); if (c.hocKy.bai) assert.ok(bai.has(`${c.hocKy.khoa}/${c.hocKy.bai}`), `${c.id}: bài ${c.hocKy.bai}`); }
    for (const n of nghe) for (const k of n.khoa) assert.ok(tenKhoa.has(k), `nghe ${n.id}: ${k}`);
  });
  it('thân bài tĩnh: hai ngôn ngữ, có link tải, không vỡ thẻ', () => {
    for (const [slug] of khoa) {
      const h = spec.get(slug).sau.sections.flatMap((s) => s.lessons ?? []).find((l) => l.slug === slugBai(slug)).content;
      const [en, vi] = h.split('<div class="ml-vi">'); assert.ok(en.startsWith('<div class="ml-en">') && vi, slug); assert.ok(!/undefined|\[object/.test(h), `${slug}: undefined trong bài`);
      for (const t of ['table', 'ul', 'ol', 'pre', 'div']) assert.equal((h.match(new RegExp(`<${t}[ >]`, 'g')) ?? []).length, (h.match(new RegExp(`</${t}>`, 'g')) ?? []).length, `${slug}: lệch thẻ ${t}`);
    }
  });
});
