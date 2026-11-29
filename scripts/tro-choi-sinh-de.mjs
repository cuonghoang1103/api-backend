#!/usr/bin/env node
/**
 * Sinh ĐỀ TRÒ CHƠI tiếng Nhật cho web (CT Language, 29/11/2026) từ thẻ ôn của sách học Dekiru:
 *   frontend/public/sach-hoc/dekiru/on-the.json  ⇒  frontend/src/app/language/[code]/tro-choi/du-lieu/
 *     · dekiru-b1-10.json          — từ CÓ ẢNH của Bài 1–10 (Câu Chữ · Tai Thính), khoá sổ nhớ = id thẻ `t:<bài>:<chữ>`
 *     · dekiru-doi-dap-b1-10.json  — câu trắc nghiệm ngữ pháp Bài 1–10 (Gấu Đối Đáp), khoá sổ nhớ = `q:<id câu>`
 *
 *   node scripts/tro-choi-sinh-de.mjs          # ghi tệp
 *   node scripts/tro-choi-sinh-de.mjs --kiem   # chỉ so: tệp đã commit có khớp on-the.json không (exit 1 nếu lệch)
 *
 * Chạy lại sau mỗi lần sửa thẻ Dekiru (scripts/dekiru-on-the.mts) — để đề trò chơi không trôi khỏi sách học.
 * Bản Python nguyên mẫu (scratchpad 29/11) cho ra ĐÚNG từng byte tệp từ này — giữ nguyên luật gọn nghĩa / bỏ ［…］.
 */
import fs from 'node:fs';
import path from 'node:path';

const GOC = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const NGUON = path.join(GOC, 'frontend/public/sach-hoc/dekiru/on-the.json');
const RA = path.join(GOC, 'frontend/src/app/language/[code]/tro-choi/du-lieu');
const BAI_TOI_DA = 10;
const PHIEN_BAN = '2026-11-29';

const boFuri = (s) => s.replace(/\{([^|}]+)\|([^}]+)\}/g, '$1');
/** Nghĩa gọn vừa nhãn cá / ô ảnh (đúng luật bản nguyên mẫu). */
function gon(v) {
  let s = boFuri(v);
  s = s.replace(/\s*[（(][^（()）]*[)）]/g, '').trim();
  s = s.split(/[;；\n]| — | – /)[0].trim();
  if ([...s].length > 34) s = s.split(/[,，/]/)[0].trim();
  return [...s].slice(0, 40).join('');
}

function sinhTu(d) {
  const ra = [];
  const daCo = new Set();
  let i = 0;
  for (const x of d.the) {
    if (x.loai !== 'tu' || x.n > BAI_TOI_DA || !x.anh) continue;
    let jp = x.jp.replace(/［[^］]*］\s*\d?/g, '');
    jp = jp.replace(/[（()）]/g, '').trim().replace(/\s*\d$/, '');
    const chu = boFuri(jp);
    const nghia = gon(x.vi);
    const k = `${x.n}\u0000${chu}`;
    if (!nghia || !chu || daCo.has(k)) continue;
    daCo.add(k); i++;
    ra.push({ id: i, k: x.id, n: x.n, chu, jp, doc: x.kana, ro: x.ro, nghia, anh: x.anh, loai: x.meta ?? '' });
  }
  return { phienBan: PHIEN_BAN, nguon: 'public/sach-hoc/dekiru/on-the.json (the loai=tu, n<=10)', tu: ra };
}

// ─── Đối Đáp ──────────────────────────────────────────────────────────────────────────────────────────────────────
const LATIN = /[A-Za-zÀ-ỹ]/;
/** Nhóm câu vốn là "hỏi – đáp" (đề là một câu nói, lựa chọn là câu đáp). */
const NHOM_HOI_DAP = new Set(['Chọn câu trả lời đúng cho câu hỏi', 'Chọn câu đáp đúng', 'Từ vựng và cách đáp']);

/** Câu tiếng Nhật để ĐỌC TO ở đề (bạn Nhật nói): trong 「」, sau "A：", hoặc cả đề nếu đề thuần Nhật. */
export function cauNoi(q) {
  const m = q.match(/「([^」]+)」/);
  if (m) return m[1].trim();
  if (/^[AＡ][：:]/.test(q)) return q.slice(2).split(/\s*[（(]/)[0].trim();
  const dau = q.split(/\s*[—–]\s*/)[0].trim();
  return LATIN.test(boFuri(dau)) ? null : dau;
}

function sinhDoiDap(d) {
  const ra = [];
  for (const x of d.cau) {
    if (x.loai !== 'np' || !(x.n <= BAI_TOI_DA) || !Array.isArray(x.opts) || x.opts.length < 3) continue;
    if (!Number.isInteger(x.correct) || x.correct < 0 || x.correct >= x.opts.length) continue;
    if (new Set(x.opts.map((o) => boFuri(o).trim())).size !== x.opts.length) continue;
    const noi = cauNoi(x.q);
    const lcNhat = x.opts.every((o) => !LATIN.test(boFuri(o)));
    // Câu có chỗ trống (＿＿, （　）) là bài điền — không phải câu nói để đọc to.
    const hd = !!noi && !/[＿_]|[（(]\s*[）)]/.test(noi) && lcNhat && (NHOM_HOI_DAP.has(x.title)
      // Ngoài nhóm hỏi–đáp: đề phải nhắc tới câu đáp VÀ câu nói là câu hỏi / câu cảm (…か / …ね / ？).
      || (!/cách đọc/i.test(x.title ?? '') && /「|^[AＡ][：:]|đáp|Trả lời/i.test(x.q) && /[かね][。？?]?$|[？?]$/.test(boFuri(noi).trim())));
    ra.push({
      id: x.id, n: x.n, q: x.q, ...(noi ? { noi } : {}), lc: x.opts, da: x.correct,
      gt: (x.why ?? '').replace(/\*\*/g, ''), nhom: x.title ?? '', ...(hd ? { hd: true } : {}),
    });
  }
  return { phienBan: PHIEN_BAN, nguon: 'public/sach-hoc/dekiru/on-the.json (cau loai=np, n<=10)', cau: ra };
}

const d = JSON.parse(fs.readFileSync(NGUON, 'utf8'));
const tep = [
  ['dekiru-b1-10.json', sinhTu(d)],
  ['dekiru-doi-dap-b1-10.json', sinhDoiDap(d)],
];
const kiem = process.argv.includes('--kiem');
let lech = 0;
for (const [ten, v] of tep) {
  const f = path.join(RA, ten);
  const moi = JSON.stringify(v);
  const cu = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  const so = v.tu?.length ?? v.cau?.length;
  if (kiem) {
    if (cu !== moi) { lech++; console.error(`✗ ${ten} lệch on-the.json — chạy: node scripts/tro-choi-sinh-de.mjs`); } else console.log(`✓ ${ten} (${so})`);
  } else {
    fs.writeFileSync(f, moi);
    console.log(`${cu === moi ? '= ' : '✎ '}${ten}: ${so} mục${v.cau ? ` (${v.cau.filter((c) => c.hd).length} hỏi–đáp)` : ''}`);
  }
}
process.exit(lech ? 1 : 0);
