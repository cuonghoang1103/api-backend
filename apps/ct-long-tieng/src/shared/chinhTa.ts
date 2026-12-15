/**
 * Soát chính tả CỤC BỘ cho chữ/phụ đề tiếng Việt (không gọi dịch vụ nào) — hàm thuần, có test (`chinhTa.test.ts`).
 * Bắt ba loại lỗi hay gặp khi gõ/chép lời:
 *   1. Dấu thanh đặt SAI chữ cái ("tòan", "chúyên", "hoaì") — chấp nhận cả kiểu cũ (hòa, thúy) lẫn kiểu mới (hoà, thuý).
 *   2. Ký tự lặp ("đượcc", "nhéee").
 *   3. Từ IT viết sai phổ biến ("Dokcer", "pyhton", "githup", "databse"…).
 * Không cố làm từ điển đầy đủ: thiếu sót thì để lượt Claude soát thêm trên danh sách chữ mà công cụ trả về.
 */

export interface LoiChinhTa {
  /** Từ sai đúng như trong chữ. */
  sai: string;
  /** Gợi ý thay. */
  goiY: string;
  ly: 'dau-sai-cho' | 'ky-tu-lap' | 'tu-it';
  /** Vị trí ký tự trong chuỗi gốc. */
  viTri: number;
}

const DAU_THANH = ['́', '̀', '̉', '̃', '̣'];
const NGUYEN_AM = new Set(['a', 'ă', 'â', 'e', 'ê', 'i', 'o', 'ô', 'ơ', 'u', 'ư', 'y']);
/** Nguyên âm mang dấu phụ (không phải dấu thanh): dấu thanh luôn đặt ở đây. */
const NGUYEN_AM_DAC_BIET = new Set(['ă', 'â', 'ê', 'ô', 'ơ', 'ư']);
const PHU_AM_DAU = /^(ngh|ng|nh|ch|gh|kh|ph|th|tr|b|c|d|đ|g|h|k|l|m|n|p|q|r|s|t|v|x)?$/;
const PHU_AM_CUOI = /^(ch|ng|nh|c|m|n|p|t)?$/;

/** Tách một chữ cái (NFC) thành chữ gốc (giữ dấu phụ ă/â/ơ…) + dấu thanh (hoặc ''). */
function tachThanh(ch: string): { goc: string; thanh: string } {
  const d = ch.normalize('NFD');
  const thanh = [...d].find((x) => DAU_THANH.includes(x)) ?? '';
  const goc = [...d].filter((x) => !DAU_THANH.includes(x)).join('').normalize('NFC');
  return { goc, thanh };
}

const ganThanh = (goc: string, thanh: string): string => (goc + thanh).normalize('NFC');

/**
 * Các chỉ số (trong mảng nguyên âm của vần) được phép mang dấu thanh. Trả null khi chữ không có dạng âm tiết tiếng
 * Việt (tên riêng nước ngoài, từ tiếng Anh…) để khỏi bắt nhầm.
 */
export function viTriDauHopLe(amTiet: string): { nguyenAm: number[]; hopLe: number[]; uuTien: number } | null {
  const chu = [...amTiet.normalize('NFC').toLowerCase()].map((c) => tachThanh(c).goc);
  let i = 0;
  while (i < chu.length && !NGUYEN_AM.has(chu[i])) i += 1;
  let dau = chu.slice(0, i).join('');
  // qu / gi là phụ âm đầu: chữ u (qu) và i (gi, khi còn nguyên âm phía sau) không thuộc vần.
  if (dau === 'q' && chu[i] === 'u') { dau = 'qu'; i += 1; } else if (dau === 'g' && chu[i] === 'i' && i + 1 < chu.length && NGUYEN_AM.has(chu[i + 1])) { dau = 'gi'; i += 1; }
  if (!PHU_AM_DAU.test(dau === 'qu' ? 'q' : dau === 'gi' ? 'g' : dau)) return null;
  const batDau = i;
  while (i < chu.length && NGUYEN_AM.has(chu[i])) i += 1;
  const van = chu.slice(batDau, i);
  const cuoi = chu.slice(i).join('');
  if (!van.length || van.length > 3 || !PHU_AM_CUOI.test(cuoi)) return null;
  const nguyenAm = van.map((_, k) => batDau + k);
  const dacBiet = van.map((c, k) => (NGUYEN_AM_DAC_BIET.has(c) ? k : -1)).filter((k) => k >= 0);
  let hopLe: number[];
  let uuTien: number;
  if (dacBiet.length) {
    uuTien = dacBiet[dacBiet.length - 1]; // ươ ⇒ ơ
    hopLe = [uuTien];
  } else if (cuoi) {
    uuTien = van.length - 1; // vần đóng ⇒ nguyên âm cuối (toán, hoàng, quyết)
    hopLe = [uuTien];
  } else if (van.length === 3) {
    uuTien = 1; // ngoài, khuỷu
    hopLe = [1];
  } else if (van.length === 2) {
    const cap = van.join('');
    // oa / oe / uy: kiểu cũ (hòa) và kiểu mới (hoà) đều đúng.
    if (cap === 'oa' || cap === 'oe' || cap === 'uy') { uuTien = 1; hopLe = [0, 1]; } else { uuTien = 0; hopLe = [0]; }
  } else {
    uuTien = 0;
    hopLe = [0];
  }
  return { nguyenAm, hopLe: hopLe.map((k) => nguyenAm[k]), uuTien: nguyenAm[uuTien] };
}

/** Sửa vị trí dấu thanh của MỘT âm tiết; đúng rồi (hoặc không phải tiếng Việt) ⇒ null. */
export function suaDauThanh(amTiet: string): string | null {
  const ky = [...amTiet.normalize('NFC')];
  const coThanh = ky.map((c, k) => ({ k, ...tachThanh(c) })).filter((x) => x.thanh);
  if (coThanh.length !== 1) return null;
  const vt = viTriDauHopLe(amTiet);
  if (!vt) return null;
  const { k, thanh } = coThanh[0];
  if (vt.hopLe.includes(k)) return null;
  const ra = ky.map((c) => tachThanh(c).goc);
  ra[vt.uuTien] = ganThanh(ra[vt.uuTien], thanh);
  return ra.join('');
}

/** Từ IT hay gõ sai (khoá viết thường, bỏ dấu cách) ⇒ cách viết đúng. */
export const TU_IT_SAI: Record<string, string> = {
  javascrip: 'JavaScript', javasript: 'JavaScript', javscript: 'JavaScript', javacript: 'JavaScript', javascipt: 'JavaScript',
  typescrip: 'TypeScript', typscript: 'TypeScript', tyepscript: 'TypeScript',
  pyhton: 'Python', phyton: 'Python', pythn: 'Python', pytohn: 'Python',
  dokcer: 'Docker', docekr: 'Docker', dcoker: 'Docker', dorker: 'Docker', doker: 'Docker',
  kubernets: 'Kubernetes', kubenetes: 'Kubernetes', kubernetis: 'Kubernetes', kuberentes: 'Kubernetes', kubernates: 'Kubernetes',
  githup: 'GitHub', gihub: 'GitHub', guthub: 'GitHub', githb: 'GitHub', gitlap: 'GitLab',
  recat: 'React', raect: 'React', nodjs: 'Node.js', noejs: 'Node.js',
  postgre: 'PostgreSQL', postgress: 'PostgreSQL', postgressql: 'PostgreSQL', postgesql: 'PostgreSQL', posgresql: 'PostgreSQL',
  mysq: 'MySQL', mogodb: 'MongoDB', mongdb: 'MongoDB', reids: 'Redis', nginix: 'Nginx', ngnix: 'Nginx', ngix: 'Nginx',
  jenkin: 'Jenkins', terrafrom: 'Terraform', terraform: 'Terraform', ansibel: 'Ansible', promethues: 'Prometheus', prometeus: 'Prometheus',
  grafna: 'Grafana', elasticserach: 'Elasticsearch', ubunt: 'Ubuntu', ubutu: 'Ubuntu', linx: 'Linux', linuz: 'Linux',
  databse: 'database', datbase: 'database', databsae: 'database', fuction: 'function', funtion: 'function', fucntion: 'function', functon: 'function',
  varible: 'variable', variabel: 'variable', algorith: 'algorithm', algorihtm: 'algorithm', algoritm: 'algorithm',
  framwork: 'framework', frameowrk: 'framework', libary: 'library', librarry: 'library', reposity: 'repository', repositry: 'repository', repostory: 'repository',
  contaner: 'container', containter: 'container', conatiner: 'container', terminel: 'terminal', localhot: 'localhost', pasword: 'password',
  endpont: 'endpoint', requets: 'request', reqeust: 'request', reponse: 'response', respone: 'response', enviroment: 'environment', enviornment: 'environment',
  dependecy: 'dependency', dependancy: 'dependency', depoly: 'deploy', deplyo: 'deploy', comit: 'commit', brach: 'branch', mrege: 'merge',
  authentification: 'authentication', authetication: 'authentication', authorizaton: 'authorization', compnent: 'component', componet: 'component',
  javascript: 'JavaScript', typescript: 'TypeScript', github: 'GitHub', nodejs: 'Node.js', postgresql: 'PostgreSQL', mongodb: 'MongoDB', mysql: 'MySQL',
};
/** Khoá trong TU_IT_SAI chỉ sai HOA/thường (javascript ⇒ JavaScript): chỉ bắt khi viết toàn thường. */
const CHI_SAI_HOA = new Set(['javascript', 'typescript', 'github', 'nodejs', 'postgresql', 'mongodb', 'mysql', 'terraform']);

const CHU_CAI = /[\p{L}\p{M}]/u;
const COD_DAU_VIET = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;

/** Giữ kiểu HOA/thường của từ gốc khi thay (CHỮ HOA ⇒ hoa hết; Hoa đầu ⇒ hoa đầu). */
function giuKieu(goc: string, moi: string): string {
  if (goc.length > 1 && goc === goc.toLocaleUpperCase('vi') && goc !== goc.toLocaleLowerCase('vi')) return moi.toLocaleUpperCase('vi');
  if (goc[0] && goc[0] === goc[0].toLocaleUpperCase('vi') && goc[0] !== goc[0].toLocaleLowerCase('vi') && moi[0] === moi[0].toLocaleLowerCase('vi')) return moi[0].toLocaleUpperCase('vi') + moi.slice(1);
  return moi;
}

const goc1 = (c: string) => c.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/**
 * Bỏ chữ lặp: một chuỗi ≥ 3 chữ cùng gốc (nhéee, cooool) ⇒ giữ chữ đầu (riêng o giữ hai — "xoong");
 * từ tiếng Việt (có dấu) không bao giờ có chữ đôi trừ "oo" ⇒ đượcc → được. Chữ lặp sau không mang dấu riêng.
 */
function boLap(tu: string, viet: boolean): string {
  const ky = [...tu];
  const ra: string[] = [];
  let i = 0;
  while (i < ky.length) {
    let j = i + 1;
    while (j < ky.length && goc1(ky[j]) === goc1(ky[i]) && ky[j] === ky[j].normalize('NFD').replace(/\p{M}/gu, '')) j += 1;
    const dai = j - i;
    const o = goc1(ky[i]) === 'o';
    const giu = dai >= 3 ? (o ? 2 : 1) : dai === 2 && viet && !o ? 1 : dai;
    ra.push(...ky.slice(i, i + giu));
    i = j;
  }
  return ra.join('');
}

/** Soát một đoạn chữ. Trả các lỗi theo thứ tự xuất hiện (tối đa 50). */
export function soatChinhTa(chu: string): LoiChinhTa[] {
  const ra: LoiChinhTa[] = [];
  const s = chu.normalize('NFC');
  const re = /[\p{L}\p{M}]+(?:\.js)?/gu;
  for (let m = re.exec(s); m && ra.length < 50; m = re.exec(s)) {
    const tu = m[0];
    if (!CHU_CAI.test(tu)) continue;
    const thuong = tu.toLocaleLowerCase('vi');
    // 3. Từ IT.
    const it = TU_IT_SAI[thuong.replace(/\.js$/, 'js')];
    if (it && (!CHI_SAI_HOA.has(thuong.replace(/\.js$/, 'js')) || tu === thuong) && tu !== it) {
      ra.push({ sai: tu, goiY: it, ly: 'tu-it', viTri: m.index });
      continue;
    }
    // 2. Ký tự lặp: ≥ 3 chữ giống nhau liền nhau; hoặc từ có dấu tiếng Việt mà có chữ đôi (tiếng Việt chỉ có "oo").
    const viet = COD_DAU_VIET.test(tu);
    const goiYLap = boLap(tu, viet);
    if (goiYLap !== tu) { ra.push({ sai: tu, goiY: goiYLap, ly: 'ky-tu-lap', viTri: m.index }); continue; }
    // 1. Dấu thanh sai chỗ.
    if (viet) {
      const sua = suaDauThanh(tu);
      if (sua && sua !== tu) ra.push({ sai: tu, goiY: giuKieu(tu, sua), ly: 'dau-sai-cho', viTri: m.index });
    }
  }
  return ra;
}

/** Áp mọi gợi ý vào chữ (thay từ cuối lên đầu để vị trí không lệch). */
export function apSuaChinhTa(chu: string, loi: LoiChinhTa[]): string {
  let s = chu.normalize('NFC');
  for (const l of [...loi].sort((a, b) => b.viTri - a.viTri)) {
    if (s.slice(l.viTri, l.viTri + l.sai.length) === l.sai) s = s.slice(0, l.viTri) + l.goiY + s.slice(l.viTri + l.sai.length);
  }
  return s;
}
