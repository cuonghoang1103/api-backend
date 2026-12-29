/** Đề tĩnh Chương 1. Mỗi cặp [lệnh, stdout] dùng chung cho đề và _so-bash-ch1.mjs. */
import { bi, c, ord, q, tinh } from '../../authentication-practice/nguon/_auth.mjs';
import { hien, KHOA } from './_lnx.mjs';

const muc = ['EASY', 'EASY', 'MEDIUM', 'HARD'];
const phut = [3, 4, 6, 8];

function bai(so, i, d) {
  const { ten, canh, hoi, chon, buoc, lyDo, goiY, kn, xem = [] } = d;
  const noiDung = (lang) => {
    const mo = '<p>' + canh[lang] + '</p>';
    const manHinh = xem.map(([lenh, ra]) => hien('$ ' + lenh + (ra ? '\n' + ra : ''))).join('');
    return mo + manHinh;
  };
  const gt = [0, 1].map(lang => lyDo.map(cap => cap[lang]).join(' '));
  const cau = buoc
    ? ord('c1', hoi, buoc.map(c), gt)
    : q('c1', hoi, chon.map(x => Array.isArray(x) ? x.join(' / ') : c(x)), gt);
  return tinh({
    tieuDe: so + '-' + (i + 1) + ' ' + ten,
    doKho: muc[i],
    phut: phut[i],
    loai: buoc ? 'order' : 'choice',
    moTa: bi(noiDung(0), noiDung(1)),
    cauHoi: [cau],
    goiY: goiY.map(cap => bi(...cap)),
    loiHayGap: lyDo.slice(1).map(cap => bi(...cap)),
    khaiNiem: kn,
    the: ['linux', 'bash', 'shell'],
    dauVao: bi(...canh),
    dauRa: buoc
      ? bi('One sequence using every command once.', 'Một thứ tự dùng mỗi lệnh đúng một lần.')
      : bi('One choice that fits the situation.', 'Một phương án phù hợp với tình huống.'),
  });
}

export function chuong(slug, ten, ds) {
  const so = '1.' + slug.split('-')[2];
  return { slug, ten: so + ' ' + ten, khoa: KHOA, baiHoc: slug, de: ds.map((d, i) => bai(so, i, d)) };
}
