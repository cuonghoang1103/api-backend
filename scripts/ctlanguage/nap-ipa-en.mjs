/**
 * ĐIỀN IPA TIẾNG ANH vào kho từ: content/ctlanguage/phien-am/en-bo-sung.json → chu-de-tu/en/*.json và so-chuyen-nganh/en/*.json.
 * Kho từ là TỆP, máy chủ đọc thẳng từ đĩa, nên script này không nối CSDL. Mặc định XEM THỬ; chỉ `--ghi` mới sửa tệp.
 *   node scripts/ctlanguage/nap-ipa-en.mjs                 in số mục theo tệp
 *     --chi-tiet          in từng mục trước → sau
 *     --ghi               ghi; tệp sao lưu viết ra trước khi sửa   --sao-luu <thư mục>  nơi để tệp sao lưu (mặc định: thư mục đang đứng)
 *     --hoan-tac <tệp>    xem thử hoàn tác; thêm --ghi để làm thật
 *     --kho <thư mục>     thư mục kho (mặc định content/ctlanguage), để chạy thử trên bản sao
 * Chỉ điền mục đang trống `doc`, và chỉ thêm dấu trọng âm khi `doc` còn đúng như lúc soạn; mục có người sửa thì để nguyên và in ra.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { kiemIpa, suaDoc, viecCua } from './ipaEn.mjs';

const args = process.argv.slice(2), CO = ['--ghi', '--chi-tiet'], CO_GT = ['--hoan-tac', '--sao-luu', '--kho'];
const sau = (co) => { const i = args.indexOf(co); return i < 0 ? null : args[i + 1] ?? ''; };
const [GHI, CHI_TIET] = CO.map((c) => args.includes(c)), [hoanTac, saoLuu, khoRieng] = CO_GT.map(sau);
const la = args.filter((a, i) => !CO.includes(a) && !CO_GT.includes(a) && !CO_GT.includes(args[i - 1]));
if (la.length || [hoanTac, saoLuu, khoRieng].some((x) => x === '' || x?.startsWith('--'))) { console.error('Tham số không hiểu:', la.join(' ') || args.join(' ')); process.exit(2); }
const KHO = path.resolve(khoRieng ?? path.join('content', 'ctlanguage'));
const in1 = (v) => console.log(`      ${v.chu}: ${v.cu ?? '(trống)'} → ${v.moi ?? '(trống)'}`);

/** Tính hết trong bộ nhớ trước, có tệp nào hỏng thì dừng khi chưa ghi gì. */
const ke = [];
let boQua = 0;
if (hoanTac) {
  const luu = JSON.parse(readFileSync(hoanTac, 'utf8'));
  if (luu.loai !== 'ipa-en') { console.error('Không phải tệp sao lưu của nap-ipa-en'); process.exit(2); }
  for (const { tep, viec } of luu.tep) {
    if (!/^(chu-de-tu|so-chuyen-nganh)\/en\/[\w-]+\.json$/.test(tep)) { console.error(`Đường dẫn lạ trong tệp sao lưu: ${tep}`); process.exit(2); }
    const cu = readFileSync(path.join(KHO, tep), 'utf8'), tu = JSON.parse(cu).tu, lam = [];
    for (const v of viec) {
      const i = tu[v.i]?.chu === v.chu ? v.i : tu.findIndex((t) => t.chu === v.chu && t.doc === v.moi);
      if (i < 0 || tu[i].doc !== v.moi) { boQua++; console.log(`[${tep}] ${v.chu}: đã có người sửa sau lần nạp, giữ nguyên`); } else lam.push({ i, chu: v.chu, cu: v.moi, moi: v.cu });
    }
    if (lam.length) ke.push({ tep, viec: lam, cu, moi: suaDoc(cu, lam) });
  }
} else {
  const bs = JSON.parse(readFileSync(path.join(KHO, 'phien-am', 'en-bo-sung.json'), 'utf8'));
  const loi = [...bs.muc.map((x) => [x.chu, x.doc]), ...bs.trongAm.map((x) => [x.chu, x.moi.replace(/\.|\(r\)/g, '')])].flatMap(([c, d]) => kiemIpa(d).map((l) => `${c}: ${l}`));
  if (loi.length) { console.error(`Tệp bổ sung có lỗi, dừng:\n${loi.join('\n')}`); process.exit(1); }
  for (const d of ['chu-de-tu', 'so-chuyen-nganh']) for (const f of readdirSync(path.join(KHO, d, 'en')).filter((x) => x.endsWith('.json')).sort()) {
    const tep = `${d}/en/${f}`, cu = readFileSync(path.join(KHO, tep), 'utf8'), v = viecCua(tep, cu, bs);
    for (const b of v.boQua) { boQua++; console.log(`[${tep}] ${b.chu}: đang ghi ${b.doc}, khác lúc soạn, giữ nguyên`); }
    if (v.viec.length) ke.push({ tep, viec: v.viec, cu, moi: suaDoc(cu, v.viec) });
  }
}
for (const k of ke) { console.log(`[${k.tep}] ${hoanTac ? 'trả lại' : 'điền'} ${k.viec.length} mục`); if (CHI_TIET) k.viec.forEach(in1); }
const tong = ke.flatMap((k) => k.viec);
console.log(`Tổng: ${ke.length} tệp, ${tong.length} mục${hoanTac ? '' : ` (${tong.filter((v) => v.cu === null).length} mục trống, ${tong.filter((v) => v.cu !== null).length} mục thêm trọng âm)`}, bỏ qua ${boQua}.`);
if (!GHI) console.log('XEM THỬ, chưa ghi gì. Thêm --ghi để ghi.');
else if (ke.length) {
  if (!hoanTac) {
    const luu = path.resolve(saoLuu || '.', `sao-luu-ipa-en-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    writeFileSync(luu, `${JSON.stringify({ loai: 'ipa-en', luc: new Date().toISOString(), tep: ke.map(({ tep, viec }) => ({ tep, viec })) }, null, 1)}\n`, { flag: 'wx' });
    console.log(`Sao lưu: ${luu}`);
  }
  for (const k of ke) writeFileSync(path.join(KHO, k.tep), k.moi);
  console.log(`Đã ghi ${ke.length} tệp.`);
}
