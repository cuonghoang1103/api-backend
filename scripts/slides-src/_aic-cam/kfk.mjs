// kfk.mjs — đồ dùng riêng khoá Kafka (31/12/2026): chương, vài cụm sơ đồ hay lặp lại. Xuất lại cả bo.mjs.
export * from './bo.mjs'; import { T, M, bt, b, md, hop, nenA, nv } from './bo.mjs'; import { beRong } from './khuon.mjs';
export const CH = [
  { so: 0, slug: '00-vi-sao-co-kafka', ten: 'Mục 0 — Vì sao có Kafka', en: 'Why Kafka exists' },
  { so: 1, slug: '01-khai-niem-cot-loi', ten: 'Chương 1 — Khái niệm cốt lõi', en: 'Core concepts' },
  { so: 2, slug: '02-producer', ten: 'Chương 2 — Producer', en: 'Producers' },
  { so: 3, slug: '03-consumer-group', ten: 'Chương 3 — Consumer và consumer group', en: 'Consumers and consumer groups' },
  { so: 4, slug: '04-dam-bao-giao-nhan', ten: 'Chương 4 — Đảm bảo giao nhận', en: 'Delivery guarantees' },
  { so: 5, slug: '05-thiet-ke-topic-su-kien', ten: 'Chương 5 — Thiết kế topic và sự kiện', en: 'Designing topics and events' },
  { so: 6, slug: '06-spring-boot-va-node', ten: 'Chương 6 — Kafka với Spring Boot và Node.js', en: 'Spring Boot and Node.js' },
  { so: 7, slug: '07-connect-va-cdc', ten: 'Chương 7 — Kafka Connect và CDC', en: 'Kafka Connect and CDC' },
  { so: 8, slug: '08-xu-ly-luong', ten: 'Chương 8 — Xử lý luồng', en: 'Stream processing' },
  { so: 9, slug: '09-van-hanh', ten: 'Chương 9 — Vận hành Kafka trên production', en: 'Kafka in production' },
  { so: 10, slug: '10-so-sanh-phong-van', ten: 'Chương 10 — So sánh Kafka, và phỏng vấn', en: 'Comparisons and interviews' },
  { so: 11, slug: '11-du-an-cuoi-khoa', ten: 'Chương 11 — Dự án cuối khoá: hệ thống đặt hàng hướng sự kiện', en: 'Capstone: an order system' },
];
export const hangT = (y, t, mm = M.xam, c = 44) => T(90, y, t, { c, a: 'start', m: mm, giua: true });
/** hình câu đoán: icon lớn trên đầu cau3 */
export const hoiH = (ic) => bt(ic, 960, 325, 200, M.cam);
/**
 * MỘT PARTITION, vẽ như dải ô chỉ ghi thêm (dùng lại suốt khoá): nk(x, y, w, D, { h, ten, m, tu0 })
 * D = mảng ô: 'chữ' | ['chữ', màu, khoá gạch] | null (ô còn trống, viền đứt). Số dưới ô là offset, bắt đầu từ tu0 (tu0: null = không ghi số).
 */
export const nk = (x, y, w, D, { h = 100, ten, m = M.lam, c = 40, tu0 = 0, tenW = 110, cs = 34 } = {}) => { const k = w / D.length;
  return `<g data-hinh="1">${ten ? T(x - 22, y + h / 2, ten, { c: 46, a: 'end', m, giua: true }) : ''}${D.map((d, i) => { const X = x + i * k; if (d === null) return `<rect x="${X + 3}" y="${y}" width="${k - 6}" height="${h}" rx="12" fill="#fff" stroke="#c9c9c9" stroke-width="4" stroke-dasharray="12 10"/>`; const [t, mm = m, mk] = Array.isArray(d) ? d : [d], s = t === '' ? '' : T(X + k / 2, y + h / 2, t, { c, m: mm, w: k - 16, d: 1, giua: true });
    return `${hop(X + 3, y, k - 6, h, { n: nenA(mm), v: mm, day: 5, r: 12 })}${mk ? md(mk, s) : s}${tu0 === null ? '' : T(X + k / 2, y + h + 30, tu0 + i, { c: cs, m: M.nhat, giua: true })}`; }).join('')}</g>`; };
/** tâm ô thứ i của dải nk(x, y, w, n ô) */
export const oX = (x, w, n, i) => x + (w / n) * (i + 0.5);
/** kẹp đánh dấu (committed offset) chỉ LÊN vào ô kế tiếp sẽ đọc: kep(X, y đáy dải, 'tên nhóm', màu, { dai, mk, tren: true = chỉ xuống }) */
export const kep = (X, y, t, m = M.cam, { dai = 60, c = 42, mk, tren = false, lech = 0 } = {}) => { const s = tren ? -1 : 1, w = beRong(t, c) + 44, Y = y + s * dai, z = T(X + lech, Y + s * 32, t, { c, m: '#fff', giua: true });
  return `<g data-hinh="1"><path d="M${X} ${y + s * 6} l-20 ${s * 30} h40 Z" fill="${m}"/><path d="M${X} ${y + s * 30} V${Y + s * 4}" stroke="${m}" stroke-width="8"/><rect x="${X + lech - w / 2}" y="${tren ? Y - 64 : Y}" width="${w}" height="64" rx="18" fill="${m}"/>${mk ? md(mk, z) : z}</g>`; };
/** Cảnh phỏng vấn: pvH('icon', 'câu nên nói', '“câu mất điểm”', { mk, c }) — lớp 1 xanh, lớp 2 đỏ, hai nhân vật hai bên */
export const pvH = (ic, dung, sai, { mk = 'a', c = 58 } = {}) => { const o = (y, i, t, m, k) => { const s = T(740, y + 150, t, { c, a: 'start', w: 720, d: 2, m, giua: true }); return `${hop(520, y, 970, 300, { n: nenA(m), v: m, day: 7, r: 30 })}${bt(i, 630, y + 150, 130, m)}${k ? md(k, s) : s}`; }; return `${nv('reviewer/noi', 280, 945, 480)}${nv('cuongmini/nghe', 1680, 945, 400)}${b(1, o(240, ic, dung, M.luc, mk))}${b(2, o(590, 'x', sai, M.do))}`; };
