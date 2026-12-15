/**
 * Đợt I6a — SỬA VIDEO BẰNG CÁCH SỬA CHỮ (kiểu Descript). Hàm THUẦN, có test (`suaTheoLoi.test.ts`):
 *
 *  - banLoi        mốc từng từ Whisper của từng nguồn ⇒ lời THEO TIMELINE SAU CẮT (từ còn dùng, có chỉ số) + các khúc
 *                  đã cắt (từ nằm giữa hai clip liền nhau cùng nguồn, đầu / đuôi đã xén) để hiện gạch ngang mờ.
 *  - khoangCat     chọn từ i..j ⇒ khoảng giây DỰNG cần cắt: nới vào khoảng lặng hai bên (giữ lại một phần lặng để
 *                  không cụt âm từ bên cạnh), đệm tối thiểu vài chục ms, khớp lưới khung hình.
 *  - lenhXoaTu     nhiều đoạn chọn ⇒ các lệnh catBoDoan (gộp chồng, cắt từ CUỐI lên để mốc phía trước không dời).
 *  - timCum        tìm một từ / cụm (không phân biệt hoa thường, bỏ dấu câu; gõ không dấu ⇒ so không dấu).
 *  - timQuayLai    phát hiện CÂU QUAY LẠI (retake): nói vấp rồi nói lại câu đó ⇒ đề xuất giữ lần cuối (hoặc lần khớp
 *                  kịch bản nhất), xoá các lần trước.
 */
import type { Clip } from './duAn';
import type { Lenh } from './lenh';
import type { Tu } from './phuDeDong';
import { daiDung, dungTai } from './toc';

/** Một từ còn trên timeline: `i` = chỉ số trong lời bản dựng, a/b = giây DỰNG, na/nb = giây nguồn. */
export interface TuLoi { i: number; a: number; b: number; w: string; nguon: string; na: number; nb: number }
/** Khúc đã cắt nằm tại giây dựng T (giữa hai từ còn lại). */
export interface KhucCat { T: number; truoc: number; tu: Array<{ w: string; na: number; nb: number }>; nguon: string }
export interface BanLoi { tu: TuLoi[]; cat: KhucCat[] }

const tron = (x: number, k = 3): number => Math.round(x * 10 ** k) / 10 ** k;

/** Chỉ số đầu tiên có giữa ≥ x (danh sách đã sắp theo a). */
function canDuoi(ds: Tu[], x: number): number {
  let lo = 0;
  let hi = ds.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if ((ds[m].a + ds[m].b) / 2 < x) lo = m + 1; else hi = m; }
  return lo;
}

/**
 * Lời theo timeline sau cắt. `tuCua(nguon)` = mốc từng từ (giây nguồn) — đã sắp hay chưa đều được.
 * Từ thuộc clip khi điểm giữa của nó nằm trong [c.a, c.b) (giống tuTrenTimeline). Khúc đã cắt chỉ dựng khi suy ra
 * chắc chắn: giữa hai clip LIỀN NHAU cùng nguồn (clip sau bắt đầu muộn hơn clip trước kết thúc), trước clip đầu và sau
 * clip cuối (xén đầu / đuôi).
 */
export function banLoi(chuoi: Clip[], tuCua: (nguon: string) => Tu[] | undefined): BanLoi {
  const sap = new Map<string, Tu[]>();
  const lay = (n: string): Tu[] => {
    let v = sap.get(n);
    if (!v) { v = (tuCua(n) ?? []).filter((x) => x.w.trim()).slice().sort((p, q) => p.a - q.a); sap.set(n, v); }
    return v;
  };
  const tu: TuLoi[] = [];
  const cat: KhucCat[] = [];
  const themCat = (nguon: string, tuA: number, denB: number, T: number) => {
    const ds = lay(nguon);
    const ra: KhucCat['tu'] = [];
    for (let k = canDuoi(ds, tuA); k < ds.length && (ds[k].a + ds[k].b) / 2 < denB; k += 1) ra.push({ w: ds[k].w.trim(), na: ds[k].a, nb: ds[k].b });
    if (ra.length) cat.push({ T: tron(T), truoc: tu.length, tu: ra, nguon });
  };
  let T = 0;
  chuoi.forEach((c, ci) => {
    if (ci === 0) themCat(c.nguon, -Infinity, c.a, 0);
    const ds = lay(c.nguon);
    for (let k = canDuoi(ds, c.a); k < ds.length && (ds[k].a + ds[k].b) / 2 < c.b; k += 1) {
      const x = ds[k];
      tu.push({ i: tu.length, a: tron(T + dungTai(c, Math.max(c.a, x.a))), b: tron(T + dungTai(c, Math.min(c.b, x.b))), w: x.w.trim(), nguon: c.nguon, na: x.a, nb: x.b });
    }
    T += daiDung(c);
    const sau = chuoi[ci + 1];
    if (!sau) themCat(c.nguon, c.b, Infinity, T);
    else if (sau.nguon === c.nguon && sau.a > c.b + 0.02) themCat(c.nguon, c.b, sau.a, T);
  });
  return { tu, cat };
}

export interface TuyChonCat { dem?: number; giuToiDa?: number; fps?: number }

/**
 * Từ i..j (chỉ số trong `tu`) ⇒ [a, b] giây dựng cần cắt. Khoảng lặng trước / sau được chia: giữ lại
 * min(nửa khoảng lặng, giuToiDa) sát từ bên cạnh (tối thiểu `dem` nếu lặng đủ) ⇒ chỗ nối còn một nhịp nghỉ tự nhiên và
 * không xén đuôi / đầu âm của từ giữ lại. Mép khớp lưới khung hình về phía AN TOÀN (không ăn vào từ bên cạnh).
 */
export function khoangCat(tu: TuLoi[], i: number, j: number, tong: number, o: TuyChonCat = {}): [number, number] | null {
  const dem = o.dem ?? 0.04;
  const giu = o.giuToiDa ?? 0.15;
  const fps = o.fps ?? 30;
  const lo = Math.max(0, Math.min(i, j));
  const hi = Math.min(tu.length - 1, Math.max(i, j));
  if (!tu.length || lo > hi) return null;
  const dau = tu[lo];
  const cuoi = tu[hi];
  const truocB = lo > 0 ? tu[lo - 1].b : 0;
  const sauA = hi < tu.length - 1 ? tu[hi + 1].a : tong;
  const g1 = Math.max(0, dau.a - truocB);
  const g2 = Math.max(0, sauA - cuoi.b);
  const giu1 = Math.min(g1, Math.max(Math.min(dem, g1), Math.min(g1 / 2, giu)));
  const giu2 = Math.min(g2, Math.max(Math.min(dem, g2), Math.min(g2 / 2, giu)));
  let a = Math.min(dau.a, truocB + giu1);
  let b = Math.max(cuoi.b, sauA - giu2);
  // Khớp khung: a làm tròn LÊN (không ăn đuôi từ trước) trừ khi vượt đầu từ bị xoá; b làm tròn XUỐNG tương tự.
  const len = Math.ceil(a * fps - 1e-6) / fps;
  a = len <= dau.a + 1e-6 && len >= truocB ? len : Math.floor(a * fps + 1e-6) / fps;
  const xuong = Math.floor(b * fps + 1e-6) / fps;
  b = xuong >= cuoi.b - 1e-6 && xuong <= sauA ? xuong : Math.ceil(b * fps - 1e-6) / fps;
  a = Math.max(0, a);
  b = Math.min(tong, b);
  return b - a >= 0.05 ? [tron(a), tron(b)] : null;
}

/** Gộp các khoảng chồng / sát nhau (≤ 20 ms). */
export function gopKhoang(ds: Array<[number, number]>): Array<[number, number]> {
  const s = ds.filter(([a, b]) => b > a).map(([a, b]) => [a, b] as [number, number]).sort((p, q) => p[0] - q[0]);
  const ra: Array<[number, number]> = [];
  for (const k of s) {
    const cuoi = ra[ra.length - 1];
    if (cuoi && k[0] <= cuoi[1] + 0.02) cuoi[1] = Math.max(cuoi[1], k[1]);
    else ra.push(k);
  }
  return ra;
}

/** Nhiều đoạn chỉ số từ ⇒ lệnh catBoDoan (cắt từ cuối lên). Chạy chung MỘT khoá gộp ⇒ một bước ⌘Z. */
export function lenhXoaTu(tu: TuLoi[], doan: Array<[number, number]>, tong: number, o: TuyChonCat = {}): { lenh: Lenh[]; khoang: Array<[number, number]>; giay: number } {
  // Đoạn chỉ số liền / chồng nhau gộp TRƯỚC khi tính khoảng ⇒ không sót "đảo" lặng giữa hai đoạn xoá kề nhau.
  const khoang = gopKhoang(gopDoan(doan).map(([i, j]) => khoangCat(tu, i, j, tong, o)).filter((x): x is [number, number] => !!x));
  const lenh: Lenh[] = khoang.slice().reverse().map(([a, b]) => ({ loai: 'catBoDoan', a, b }));
  return { lenh, khoang, giay: tron(khoang.reduce((s, [a, b]) => s + b - a, 0), 2) };
}

// ── Chuẩn hoá chữ ─────────────────────────────────────────────────────────────

const DAU_CAU = /^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu;
/** Chữ thường, bỏ dấu câu hai đầu. */
export const chuanTu = (w: string): string => w.normalize('NFC').toLocaleLowerCase('vi').replace(DAU_CAU, '');
/** Bỏ dấu tiếng Việt (đ ⇒ d). */
export const khongDau = (s: string): string => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
const tachTu = (s: string): string[] => s.split(/\s+/).map(chuanTu).filter(Boolean);

/** Mọi chỗ xuất hiện của cụm (đoạn chỉ số từ [i, j]). Cụm gõ không dấu ⇒ so không dấu. */
export function timCum(tu: Array<{ w: string }>, cum: string): Array<[number, number]> {
  const q = tachTu(cum);
  if (!q.length) return [];
  const boDau = q.every((x) => khongDau(x) === x);
  const ch = (w: string) => (boDau ? khongDau(chuanTu(w)) : chuanTu(w));
  const qq = boDau ? q.map(khongDau) : q;
  const ds = tu.map((x) => ch(x.w));
  const ra: Array<[number, number]> = [];
  for (let k = 0; k + qq.length <= ds.length; k += 1) {
    let khop = true;
    for (let m = 0; m < qq.length; m += 1) if (ds[k + m] !== qq[m]) { khop = false; break; }
    if (khop) { ra.push([k, k + qq.length - 1]); k += qq.length - 1; }
  }
  return ra;
}

// ── Câu quay lại (retake) ─────────────────────────────────────────────────────

/** Độ dài dãy con chung dài nhất (LCS) trên từ đã chuẩn hoá. */
export function lcs(x: string[], y: string[]): number {
  if (!x.length || !y.length) return 0;
  let truoc = new Array<number>(y.length + 1).fill(0);
  for (let p = 1; p <= x.length; p += 1) {
    const nay = new Array<number>(y.length + 1).fill(0);
    for (let q = 1; q <= y.length; q += 1) nay[q] = x[p - 1] === y[q - 1] ? truoc[q - 1] + 1 : Math.max(truoc[q], nay[q - 1]);
    truoc = nay;
  }
  return truoc[y.length];
}

export interface LanDoc { i: number; j: number; chu: string; khopKichBan?: number }
export interface DeXuatQuayLai {
  id: string;
  /** Các lần đọc theo thứ tự thời gian. */
  lan: LanDoc[];
  /** Chỉ số lần GIỮ (mặc định lần cuối). */
  giu: number;
  /** Đoạn chỉ số từ sẽ xoá. */
  xoa: Array<[number, number]>;
  /** Giây dựng bắt đầu cụm (để tua tới). */
  t: number;
  doTin: number;
  lyDo: string;
}

export interface TuyChonQuayLai { kichBan?: string; lui?: number; giayToiDa?: number }

const KET_CAU = /[.!?…]["'”’)]*$/;

/** Ranh câu nói: dấu kết câu hoặc nghỉ ≥ 0,6 s. Trả mốc kết thúc (chỉ số từ cuối) của câu chứa k. */
function cuoiCau(tu: TuLoi[], k: number, tran: number): number {
  let e = k;
  while (e < tu.length - 1 && e < tran && !KET_CAU.test(tu[e].w) && tu[e + 1].a - tu[e].b < 0.6) e += 1;
  return e;
}

/** Tách câu kịch bản (dấu kết câu / xuống dòng). */
export function tachCauKichBan(kb: string): string[][] {
  return kb.split(/(?<=[.!?…])\s+|\n+/).map(tachTu).filter((c) => c.length >= 2);
}

/** Câu kịch bản khớp nhất với dãy từ: chỉ số + điểm (LCS / độ dài câu kịch bản, phạt nếu nói dài hơn nhiều). */
function khopKichBan(cau: string[][], x: string[]): { k: number; diem: number } {
  let tot = { k: -1, diem: 0 };
  cau.forEach((c, k) => {
    const l = lcs(c, x);
    const diem = (2 * l) / (c.length + x.length);
    if (diem > tot.diem) tot = { k, diem };
  });
  return tot;
}

/**
 * Phát hiện câu nói lại. Hai đường:
 *  (A) "khởi động lại": tại vị trí j, ≥ 2 từ đầu trùng với một vị trí i ngay trước (≤ lui từ, ≤ giayToiDa giây) và
 *      đoạn i..j−1 (lần đọc trước) giống phần nói lại cùng độ dài ≥ 75 % (≥ 60 % nếu lần trước bỏ dở, không có dấu
 *      kết câu). Nhiều lần liền nhau gộp một cụm.
 *  (B) có kịch bản: các câu nói liền nhau cùng khớp MỘT câu kịch bản ⇒ là các lần đọc của câu đó.
 * Có kịch bản thì lần GIỮ = lần khớp kịch bản nhất (hoà ⇒ lần sau), và loại cụm (A) mà hai lần khớp HAI câu kịch bản
 * khác nhau (câu song song có thật trong kịch bản, không phải nói lại).
 */
export function timQuayLai(tu: TuLoi[], o: TuyChonQuayLai = {}): DeXuatQuayLai[] {
  const lui = o.lui ?? 30;
  const giay = o.giayToiDa ?? 15;
  const n = tu.map((x) => chuanTu(x.w));
  const kb = o.kichBan?.trim() ? tachCauKichBan(o.kichBan) : [];
  const chu = (i: number, j: number) => tu.slice(i, j + 1).map((x) => x.w).join(' ');

  // (A) các lần "khởi động lại": [i, j) = lần trước, j = chỗ nói lại.
  const lanLai: Array<{ i: number; j: number; sim: number; nghi: boolean }> = [];
  let mocSau = 0;
  for (let j = 1; j + 1 < tu.length; j += 1) {
    if (!n[j] || !n[j + 1]) continue;
    let tot: { i: number; p: number; sim: number } | null = null;
    for (let i = j - 2; i >= Math.max(mocSau, j - lui); i -= 1) {
      if (tu[j].a - tu[i].a > giay) break;
      if (n[i] !== n[j] || n[i + 1] !== n[j + 1]) continue;
      // Lần nói lại thường bắt đầu ngay SAU chỗ nghỉ; có 1–2 từ chen trước cặp từ trùng ("… | Ờ nó tự …") thì lần cuối
      // bắt đầu từ chỗ nghỉ đó (p), không cắt mất từ đầu của nó. Lần trước = [i, p).
      let p = j;
      for (let q = j; q >= Math.max(i + 2, j - 2); q -= 1) if (tu[q].a - tu[q - 1].b >= 0.25) { p = q; break; }
      const L = p - i;
      const sim = lcs(n.slice(i, p), n.slice(p, Math.min(n.length, j + L + 2))) / L;
      const boDo = !KET_CAU.test(tu[p - 1].w);
      // Lần đọc trước phải mở đầu một cụm (đầu bản, sau chỗ nghỉ, sau dấu câu). Bắt đầu GIỮA câu chỉ khi nó bỏ dở và
      // rất giống — tránh "…thành container. Container chạy…" (đuôi câu trước lặp ở đầu câu sau là cách nói bình thường).
      const dauCum = i === 0 || tu[i].a - tu[i - 1].b >= 0.25 || /[.,!?;:…]["'”’)]*$/.test(tu[i - 1].w);
      if (!dauCum && (!boDo || sim < 0.75)) continue;
      if ((sim >= 0.75 || (boDo && sim >= 0.6)) && (!tot || sim > tot.sim + 1e-9)) tot = { i, p, sim };
    }
    if (tot) {
      lanLai.push({ i: tot.i, j: tot.p, sim: tot.sim, nghi: tu[tot.p].a - tu[tot.p - 1].b >= 0.2 });
      mocSau = tot.p;
    }
  }

  // Gộp chuỗi lần nói lại liền nhau thành cụm: lần đọc = [i1, j1), [j1, j2), …, [jk, cuối câu].
  const cum: DeXuatQuayLai[] = [];
  for (let k = 0; k < lanLai.length; k += 1) {
    const ds = [lanLai[k]];
    while (k + 1 < lanLai.length && lanLai[k + 1].i === ds[ds.length - 1].j) { ds.push(lanLai[k + 1]); k += 1; }
    const lan: LanDoc[] = ds.map((x) => ({ i: x.i, j: x.j - 1, chu: chu(x.i, x.j - 1) }));
    const jc = ds[ds.length - 1].j;
    const L = jc - ds[ds.length - 1].i;
    const tran = lanLai[k + 1]?.i ?? tu.length;
    const e = cuoiCau(tu, Math.min(tu.length - 1, jc + L - 1), Math.min(tran - 1, jc + 40));
    lan.push({ i: jc, j: Math.max(jc, e), chu: chu(jc, Math.max(jc, e)) });
    const sim = ds.reduce((s, x) => s + x.sim, 0) / ds.length;
    const doTin = Math.min(1, sim * 0.85 + (ds.every((x) => x.nghi) ? 0.15 : 0.05));
    cum.push({ id: `ql-${lan[0].i}`, lan, giu: lan.length - 1, xoa: [], t: tu[lan[0].i].a, doTin: tron(doTin, 2), lyDo: ds.length > 1 ? `nói lại ${ds.length} lần` : 'nói lại câu vừa vấp' });
  }

  // (B) theo kịch bản: câu nói liền nhau cùng khớp một câu kịch bản.
  if (kb.length) {
    const cau: Array<{ i: number; j: number; k: number; diem: number }> = [];
    for (let s = 0; s < tu.length;) {
      const e = cuoiCau(tu, s, tu.length - 1);
      const m = khopKichBan(kb, n.slice(s, e + 1));
      cau.push({ i: s, j: e, k: m.k, diem: m.diem });
      s = e + 1;
    }
    for (let p = 0; p < cau.length; p += 1) {
      if (cau[p].k < 0 || cau[p].diem < 0.4) continue;
      let q = p;
      while (q + 1 < cau.length && cau[q + 1].k === cau[p].k && cau[q + 1].diem >= 0.4 && tu[cau[q + 1].i].a - tu[cau[q].j].b <= giay) q += 1;
      if (q > p) {
        const ds = cau.slice(p, q + 1);
        const dau = ds[0].i;
        const cuoi = ds[ds.length - 1].j;
        if (!cum.some((c) => c.lan[0].i <= cuoi && c.lan[c.lan.length - 1].j >= dau)) {
          cum.push({ id: `ql-${dau}`, lan: ds.map((x) => ({ i: x.i, j: x.j, chu: chu(x.i, x.j) })), giu: ds.length - 1, xoa: [], t: tu[dau].a, doTin: tron(Math.min(...ds.map((x) => x.diem)), 2), lyDo: `${ds.length} lần đọc cùng một câu kịch bản` });
        }
      }
      p = q;
    }
  }

  // Chấm theo kịch bản + chọn lần giữ + dựng đoạn xoá.
  const ra: DeXuatQuayLai[] = [];
  for (const c of cum.sort((p, q) => p.lan[0].i - q.lan[0].i)) {
    if (kb.length) {
      const m = c.lan.map((l) => khopKichBan(kb, n.slice(l.i, l.j + 1)));
      const kCuoi = m[m.length - 1].k;
      // Lần trước khớp chắc một câu kịch bản KHÁC câu của lần cuối ⇒ câu song song có thật, không phải nói lại.
      if (kCuoi >= 0 && m.slice(0, -1).some((x) => x.k >= 0 && x.k !== kCuoi && x.diem >= 0.8 && m[m.length - 1].diem >= 0.6)) continue;
      c.lan.forEach((l) => { l.khopKichBan = tron(kCuoi >= 0 ? (2 * lcs(kb[kCuoi], n.slice(l.i, l.j + 1))) / (kb[kCuoi].length + l.j - l.i + 1) : 0, 2); });
      let giu = c.lan.length - 1;
      c.lan.forEach((l, k) => { if ((l.khopKichBan ?? 0) > (c.lan[giu].khopKichBan ?? 0) + 0.05) giu = k; });
      c.giu = giu;
      if (giu !== c.lan.length - 1) c.lyDo += ' — giữ lần khớp kịch bản nhất';
    }
    c.xoa = c.lan.filter((_, k) => k !== c.giu).map((l) => [l.i, l.j] as [number, number]);
    ra.push(c);
  }
  return ra;
}

/** Ghép đoạn xoá của nhiều đề xuất (bỏ trùng / chồng). */
export function doanXoaQuayLai(ds: DeXuatQuayLai[]): Array<[number, number]> {
  return gopDoan(ds.flatMap((d) => d.xoa));
}

/** Gộp đoạn chỉ số từ chồng / liền nhau. */
export function gopDoan(doan: Array<[number, number]>): Array<[number, number]> {
  const s = doan.map(([i, j]) => [Math.min(i, j), Math.max(i, j)] as [number, number]).sort((p, q) => p[0] - q[0]);
  const ra: Array<[number, number]> = [];
  for (const [i, j] of s) {
    const cuoi = ra[ra.length - 1];
    if (cuoi && i <= cuoi[1] + 1) cuoi[1] = Math.max(cuoi[1], j);
    else ra.push([i, j]);
  }
  return ra;
}
