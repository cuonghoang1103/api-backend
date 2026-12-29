/**
 * Phiên âm tiếng Anh: đổi ký hiệu của từ điển Misaki sang IPA kiểu sách học (giọng Mỹ), ghép cụm nhiều từ, và luật kiểm. Phần thuần, không đọc tệp.
 * Dùng ở sinh-ipa-en.mjs (dựng tệp bổ sung) và nap-ipa-en.mjs (điền vào kho). Test: ipaEn.test.mts.
 * Quy ước, theo đúng kho đang có: trọng âm ghi trước âm tiết; từ một âm tiết không ghi trọng âm; không ghi trọng âm phụ đứng sau trọng âm chính;
 * cụm nhiều từ thì mỗi từ ghi trọng âm của riêng nó, không đánh dấu trọng âm của cả câu.
 */
const DOI = [['ʔn', 'tN'], ['ᵊl', 'L'], ['ᵊn', 'N'], ['ᵊm', 'əm'], ['ᵊ', 'ə'], ['ᵻ', 'ɪ'], ['ʔ', 't'], ['ɾ', 't'], ['ɹ', 'r'], ['ɛ', 'e'], ['Yŋ', 'ɔɪŋ']];
const NGUYEN_AM = 'AIOWYiuæɑɔəeɜɪʊʌ';
const HAI = { A: 'eɪ', I: 'aɪ', O: 'oʊ', W: 'aʊ', Y: 'ɔɪ', ʤ: 'dʒ', ʧ: 'tʃ' };
/** Cụm phụ âm đứng đầu âm tiết được trong tiếng Anh; phụ âm đơn thì trừ ŋ. */
const DAU = new Set(['pr', 'br', 'tr', 'dr', 'kr', 'ɡr', 'fr', 'θr', 'ʃr', 'pl', 'bl', 'kl', 'ɡl', 'fl', 'sl', 'tw', 'dw', 'kw', 'ɡw', 'θw', 'sw', 'sp', 'st', 'sk', 'sm', 'sn', 'sf', 'pj', 'bj', 'kj', 'ɡj', 'fj', 'vj', 'mj', 'hj', 'nj', 'dj', 'tj', 'lj', 'spr', 'str', 'skr', 'spl', 'skw', 'skl', 'spj', 'skj']);

/** Một từ, ký hiệu Misaki (dấu trọng âm đứng sát trước nguyên âm) → IPA không gạch chéo. */
export function doiMisaki(ps) {
  let s = ps;
  for (const [a, b] of DOI) s = s.replaceAll(a, b);
  s = s.replace(/([td])n(?=$|[tdsz])/g, '$1N');
  // Tách thành âm vị; L và N là phụ âm làm âm tiết ("little", "button").
  const am = [];
  let dau = '';
  for (const [vt, c] of [...s].entries()) {
    if (c === 'ˈ' || c === 'ˌ') { dau = c; continue; }
    if (c === 'L' || c === 'N') {
      const truoc = am.at(-1);
      const sauN = s.slice(vt + 1);
      // Kiểu sách học: "ˈstuːdnt", "ˈsteɪʃn" nhưng "ˈmoʊmənt", "ˈeɪnʃənt", "ˈpʌmpkən".
      const phuAm = truoc && !truoc.na && (c === 'L' ? truoc.c !== 'r' : (/^[td]$/.test(truoc.c) && !(truoc.c === 'd' && am.at(-2)?.c === 'n')) || (/^[szʃʒfvθð]$/.test(truoc.c) && /^[zd]?$/.test(sauN)));
      am.push(phuAm ? { c: c.toLowerCase(), at: true } : { c: `ə${c.toLowerCase()}`, na: true });
    } else am.push({ c, na: NGUYEN_AM.includes(c), dau });
    dau = '';
  }
  const soNa = am.filter((x) => x.na || x.at).length;
  // Trọng âm lùi về đầu âm tiết, lấy cụm phụ âm dài nhất đứng đầu được.
  const nhan = new Map();
  am.forEach((x, i) => {
    if (!x.dau) return;
    let j = i;
    // "illegal", "irregular": hai chữ viết một âm, từ điển ghi lặp.
    if (i > 1 && /[lr]/.test(am[i - 1].c) && am[i - 1].c === am[i - 2].c && !am[i - 2].at) am[i - 2].bo = true;
    while (j > 0 && !am[j - 1].na && !am[j - 1].at) {
      const cum = am.slice(j - 1, i).map((y) => y.c).join('');
      const tuDau = am.slice(0, j - 1).every((y) => !y.na && !y.at);
      if (tuDau || (cum.length === 1 ? cum !== 'ŋ' : DAU.has(cum))) j--; else break;
    }
    nhan.set(j, x.dau);
  });
  const chinh = [...nhan].find(([, d]) => d === 'ˈ')?.[0] ?? [...nhan][0]?.[0];
  let ra = '';
  am.forEach((x, i) => {
    if (soNa > 1 && nhan.has(i)) { if (i === chinh) ra += 'ˈ'; else if (i < chinh) ra += 'ˌ'; }
    const cuoi = !am.slice(i + 1).some((y) => y.na || y.at), nhanManh = x.dau || soNa === 1;
    if (x.bo) return;
    if (x.c === 'i') ra += nhanManh ? 'iː' : 'i';
    else if (x.c === 'u') ra += (nhanManh || cuoi) ? 'uː' : 'u';
    else if (x.c === 'ʊ' && am[i + 1]?.na) ra += 'u';
    else if (x.c === 'ɑ' || x.c === 'ɜ' || x.c === 'ɔ') ra += `${x.c}ː`;
    else ra += HAI[x.c] ?? x.c;
  });
  return ra.replace(/(ʃ|(?<!d)ʒ)ən(?=$|[^aeiouæɑɔəɜɪʊʌ])/g, '$1n');
}

const NA = /tʃ|dʒ|eɪ|aɪ|ɔɪ|aʊ|oʊ|əʊ|[ɪeʊ]ə|[iɪeæɑɒɔʊuʌəɜ]ː?/g;
/** Số âm tiết, kể cả l, n đứng sau phụ âm mà không có nguyên âm theo sau ("ˈlɪtl", "ˈsteɪʃn"). */
export function soAmTiet(tu) {
  const s = tu.replace(/[ˈˌ]/g, '');
  let n = (s.match(NA) ?? []).filter((x) => !/^(tʃ|dʒ)$/.test(x)).length;
  n += (s.match(/[ptkbdɡfvszʃʒθðmn][ln](?![iɪeæɑɒɔʊuʌəɜaoj])/g) ?? []).length;
  return n;
}

const CHU_IPA = /^[ˈˌiɪeæɑɒɔʊuʌəɜaoːpbtdkɡfvθðszʃʒhmnŋlrjw]+$/;
/** Lỗi của một phiên âm `/…/`; mảng rỗng là đạt. */
export function kiemIpa(doc) {
  const m = /^\/(\S(?:.*\S)?)\/$/.exec(doc);
  if (!m) return ['phải nằm giữa hai dấu /'];
  const loi = [];
  if (/ {2,}/.test(m[1])) loi.push('thừa dấu cách');
  for (const tu of m[1].split(/ +/)) {
    if (!CHU_IPA.test(tu)) { loi.push(`"${tu}" có ký hiệu lạ`); continue; }
    if (/[ˈˌ](?:$|[ˈˌ])/.test(tu)) loi.push(`"${tu}" dấu trọng âm đặt sai chỗ`);
    const chinh = (tu.match(/ˈ/g) ?? []).length, n = soAmTiet(tu);
    if (n === 0) loi.push(`"${tu}" không có nguyên âm`);
    if (chinh > 1) loi.push(`"${tu}" có ${chinh} trọng âm chính`);
    if (n > 1 && chinh !== 1) loi.push(`"${tu}" ${n} âm tiết mà thiếu trọng âm chính`);
  }
  return loi;
}

const VAN = 'iɪeæɑɒɔʊuʌəɜ';
/** Nới về kiểu ghi của sách học khi chính tả cho thấy rõ: âm yếu re-, de-, be-, pre-, e- ghi ɪ; chữ u không nhấn ghi ju; "-ntial", "-nsion" không chen t. */
export function theoSach(chu, ipa) {
  const w = chu.toLowerCase();
  let s = ipa;
  if (/^(re|de|be|pre|se)[^aeiou]/.test(w)) s = s.replace(/^((?:pr|[rdbs]))ə(?=ˈ)/, '$1ɪ');
  if (/^dis/.test(w)) s = s.replace(/^də(?=ˈ)/, 'dɪ');
  if (/l/.test(w)) s = s.replace(/([tdpbkɡfv])əl(z?)$/, '$1l$2');
  if (/^e[^aeiou]/.test(w)) s = s.replace(/^ə(?=[ˈˌ])/, 'ɪ');
  if (/u/.test(w)) s = s.replace(/(?<!l)jə(?=[ˈˌ]?[ptkbdɡfvszʃʒθðmnlt])/g, 'ju').replace(/([dt][ʒʃ])əwə/g, '$1uə').replace(/jəwə/g, 'juə');
  if (/n(ti|si|ci|ce|se)/.test(w) && !/nch|ntu/.test(w)) s = s.replace(/ntʃ/g, 'nʃ');
  return s;
}

/** Hai phiên âm có cùng số âm và chỗ nhấn không, bỏ qua khác biệt nhỏ giữa các từ điển (ə/ɪ, có hay không j, æ/e trước r). */
export function gan(a, b) {
  const long = (s) => s.replaceAll('.', '').replace(/ntʃ/g, 'nʃ').replace(/[ɒɔɑ]ː?/g, 'ɑ').replace(/[ɛæ](?=ˈ?ˌ?r)/g, 'e').replaceAll('ɛ', 'e').replace(/[ːˌj]/g, '').replace(/[ɪiəʌʊu]/g, 'ə').replace(/ə+/g, 'ə').replace(/ə(?=[lnm])/g, '');
  return long(a) === long(b);
}

const VO_THANH = /[ptkfθ]$/, XUYT = /(?:s|z|ʃ|ʒ)$/;
/** Ghép đuôi có quy tắc vào phiên âm của từ gốc: 's' (số nhiều, sở hữu, ngôi ba), 'ed', 'ing'. */
export function themDuoi(ipa, duoi) {
  const ra = noiDuoi(ipa, duoi);
  return ra.includes('ˈ') || soAmTiet(ra) < 2 ? ra : `ˈ${ra}`;
}
function noiDuoi(ipa, duoi) {
  if (duoi === 'ing') return `${ipa}ɪŋ`;
  if (duoi === 'ed') return ipa + (/[td]$/.test(ipa) ? 'ɪd' : VO_THANH.test(ipa) || /(?:s|ʃ)$/.test(ipa) ? 't' : 'd');
  return ipa + (XUYT.test(ipa) ? 'ɪz' : VO_THANH.test(ipa) ? 's' : 'z');
}

const CHU_CAI = { a: 'eɪ', b: 'biː', c: 'siː', d: 'diː', e: 'iː', f: 'ef', g: 'dʒiː', h: 'eɪtʃ', i: 'aɪ', j: 'dʒeɪ', k: 'keɪ', l: 'el', m: 'em', n: 'en', o: 'oʊ', p: 'piː', q: 'kjuː', r: 'ɑːr', s: 'es', t: 'tiː', u: 'juː', v: 'viː', w: 'ˈdʌbljuː', x: 'eks', y: 'waɪ', z: 'ziː' };
/** Chữ viết tắt đọc từng chữ cái: nhấn chữ cuối, nhấn phụ chữ đầu ("ˌdʒiː piː ˈjuː"). */
export function docChuCai(tat) {
  const ds = [...tat.toLowerCase()].map((c) => CHU_CAI[c].replace('ˈ', ''));
  if (ds.length === 1) return ds[0];
  return ds.map((x, i) => (i === ds.length - 1 ? `ˈ${x}` : i === 0 ? `ˌ${x}` : x)).join(' ');
}

const YEU = { the: 'ðə', a: 'ə', an: 'ən', and: 'ənd', of: 'əv', to: 'tə', for: 'fər', from: 'frəm', at: 'ət', as: 'əz', than: 'ðən', can: 'kən' };
const YEU_CA_CUOI = new Set(['the', 'a', 'an', 'and', 'of']);
/**
 * Ghép các từ thành một phiên âm. `ds`: [{ chu, ipa }]. Từ chức năng trong cụm ghi dạng yếu; đứng cuối hay đứng một mình thì dạng đủ.
 */
export function ghepCum(ds) {
  return ds.map((x, i) => {
    const w = x.chu.toLowerCase(), sau = ds[i + 1];
    if (ds.length === 1 || !(w in YEU) || x.giu || (!sau && !YEU_CA_CUOI.has(w))) return x.ipa;
    const truocNguyenAm = sau && [...VAN, 'a', 'o'].includes(sau.ipa.replace(/^[ˈˌ]/, '')[0]);
    return w === 'the' && truocNguyenAm ? 'ði' : YEU[w];
  }).join(' ');
}

/** Vị trí từng `"chu"` trong tệp kho từ, theo thứ tự mục; null nếu không khớp số mục (tệp lạ thì không sửa). */
function timMuc(chuTep) {
  const tu = JSON.parse(chuTep).tu, vt = [...chuTep.matchAll(/"chu"(\s*:\s*)("(?:[^"\\]|\\.)*")/g)];
  if (!Array.isArray(tu) || vt.length !== tu.length || vt.some((m, i) => JSON.parse(m[2]) !== tu[i].chu)) return null;
  return vt.map((m, i) => ({ dau: m.index, cuoi: m.index + m[0].length, hai: m[1], het: vt[i + 1]?.index ?? chuTep.length, tu: tu[i] }));
}
const loc = (s, bo) => JSON.stringify({ ...s, tu: s.tu.map((t) => (bo.has(t) ? { ...t, doc: undefined } : t)) });
/**
 * Sửa `doc` ngay trong chữ của tệp để không đổi cách trình bày. `viec`: [{ i, cu, moi }], `cu` null là mục chưa có `doc`, `moi` null là rút `doc` ra (hoàn tác).
 * Sửa xong đọc lại tệp và so: ngoài `doc` của các mục trong `viec` không được khác gì. Trả về chữ mới.
 */
export function suaDoc(chuTep, viec) {
  const muc = timMuc(chuTep);
  if (!muc) throw new Error('không khớp được các mục "chu" với danh sách từ');
  let ra = chuTep;
  for (const v of [...viec].sort((a, b) => b.i - a.i)) {
    const m = muc[v.i];
    if ((m.tu.doc ?? null) !== v.cu) throw new Error(`"${m.tu.chu}" đang ghi ${m.tu.doc ?? '(trống)'}, không phải ${v.cu ?? '(trống)'}`);
    const doan = chuTep.slice(m.cuoi, m.het);
    let moi;
    if (v.cu === null) {
      const nghi = /^,(\s*)"/.exec(doan)?.[1];
      if (nghi === undefined) throw new Error(`"${m.tu.chu}" đứng cuối mục, không chèn được`);
      moi = `,${nghi}"doc"${m.hai}${JSON.stringify(v.moi)}${doan}`;
    } else if (v.moi === null) moi = doan.replace(/^,\s*"doc"\s*:\s*"(?:[^"\\]|\\.)*"/, '');
    else moi = doan.replace(/("doc"\s*:\s*)"(?:[^"\\]|\\.)*"/, (_, a) => a + JSON.stringify(v.moi));
    ra = ra.slice(0, m.cuoi) + moi + ra.slice(m.het);
  }
  const a = JSON.parse(chuTep), b = JSON.parse(ra);
  for (const v of viec) if ((b.tu[v.i].doc ?? null) !== v.moi) throw new Error(`"${a.tu[v.i].chu}" chưa đổi được`);
  if (loc(a, new Set(viec.map((v) => a.tu[v.i]))) !== loc(b, new Set(viec.map((v) => b.tu[v.i])))) throw new Error('có chỗ khác bị đổi theo');
  return ra;
}

/** So tệp bổ sung với một tệp kho (`ten` = "chu-de-tu/en/an-toan.json"): việc cần làm và chỗ bỏ qua. */
export function viecCua(ten, chuTep, bs) {
  const them = new Map(bs.muc.map((x) => [x.chu, x.doc])), nhan = bs.trongAm.filter((x) => x.tep === ten), viec = [], boQua = [];
  JSON.parse(chuTep).tu.forEach((t, i) => {
    if (!t.doc) { if (them.has(t.chu)) viec.push({ i, chu: t.chu, cu: null, moi: them.get(t.chu) }); return; }
    const n = nhan.find((x) => x.chu === t.chu);
    if (!n || t.doc === n.moi) return;
    if (t.doc === n.cu) viec.push({ i, chu: t.chu, cu: n.cu, moi: n.moi });
    else boQua.push({ chu: t.chu, doc: t.doc });
  });
  return { viec, boQua };
}
