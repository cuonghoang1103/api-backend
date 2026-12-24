/** Phần không gọi mạng của thu-giong.mjs: đọc tham số, chọn câu, đặt tên tệp, giữ trần ký tự. */
import crypto from 'node:crypto';

export const TRAN_KY_TU = 3000;
/** Giọng chính đứng đầu; giọng thứ hai chỉ thu ở bốn câu mẫu để có cái mà so. */
export const GIONG = { ja: ['ja-aoi', 'ja-mayu'], zh: ['zh-xiaoshuang', 'zh-xiaoyi'] };
export const MAU = ['ja-1', 'ja-chao-2', 'zh-1', 'zh-chao-2'];
/** Azure tính tiếng Trung, Nhật: mỗi chữ Hán (kể cả kanji) là hai ký tự. */
export const soKyTu = (s) => [...s].reduce((n, c) => n + (/\p{Script=Han}/u.test(c) ? 2 : 1), 0);
export const tenTep = (giong, id, doc) => `cuongmini/giong-goc/${giong}/${id}-${crypto.createHash('sha1').update(`${giong}|${doc}`).digest('hex').slice(0, 10)}.mp3`;

export function docThamSo(argv) {
  const lay = (k) => argv.find((x) => x.startsWith(`--${k}=`))?.slice(k.length + 3); const che = ['thu', 'het'].filter((x) => argv.includes(`--${x}`)); const kho = argv.includes('--kho');
  const la = argv.filter((x) => !/^--(thu|het|kho|ja=.+|zh=.+|chi=(ja|zh))$/.test(x)); if (la.length) throw new Error(`Không hiểu tham số: ${la.join(' ')}`);
  if (che.length !== 1) throw new Error('Chọn đúng một trong hai: --thu (4 câu mẫu) hoặc --het (đủ câu). Thêm --kho để chỉ xem kế hoạch.');
  const chon = { ja: lay('ja') ?? GIONG.ja[0], zh: lay('zh') ?? GIONG.zh[0] }; for (const t of ['ja', 'zh']) if (!GIONG[t].includes(chon[t])) throw new Error(`Giọng ${t} phải là một trong: ${GIONG[t].join(', ')}`);
  return { che: che[0], kho, chon, chi: lay('chi') ?? null };
}
/** Danh sách việc: câu nào, giọng nào, cất ở đâu, bao nhiêu ký tự. */
export function lapViec(tatCa, { che, chon, chi = null }) {
  const cau = chi ? tatCa.filter((c) => c.tieng === chi) : tatCa;
  const ds = che === 'thu' ? MAU.filter((id) => !chi || id.startsWith(chi)).map((id) => { const c = cau.find((x) => x.id === id); if (!c) throw new Error(`Thiếu câu mẫu ${id}`); return c; }) : cau;
  return ds.flatMap((c) => (che === 'thu' ? GIONG[c.tieng] : [chon[c.tieng]]).map((giong) => ({ ...c, giong, tep: tenTep(giong, c.id, c.doc), kyTu: soKyTu(c.doc) })));
}

/** Lỗi khoá (401, 403) hay hết hạn mức (429): dừng cả lượt. Lỗi khác ở lượt mẫu là của riêng giọng đó (vùng không có giọng thì Azure trả 400). */
export const maLoi = (e) => { const m = /Azure TTS (\d{3})/.exec(e?.message ?? ''); return m ? Number(m[1]) : null; };
export const phaiDung = (che, e) => che === 'het' || [401, 403, 429].includes(maLoi(e)) || /AZURE_SPEECH_KEY/.test(e?.message ?? '');
/** Bảng cuối lượt mẫu: giọng nào dùng được, giọng nào không. */
export function bangGiong(kq) {
  const ds = [...new Set(kq.map((x) => x.giong))]; return ds.map((g) => { const c = kq.filter((x) => x.giong === g); const hong = c.find((x) => x.loi); return `${g}\t${hong ? `KHÔNG được (${hong.loi})` : `được, ${c.length} câu`}`; });
}
