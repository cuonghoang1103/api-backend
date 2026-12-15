/**
 * Bộ câu lệnh tự nhiên kiểu người dùng thật gõ cho Trợ lý AI (M1, 15/12/2026) — có dấu, KHÔNG dấu, viết tắt.
 * Mỗi câu: { id, nhom, mau ('docker' | 'tudem'), cau (chuỗi hoặc mảng = nhiều lượt cùng cuộc), chuanBi?, dauPhat?,
 *            kiem (ctx ⇒ true | lý do), kiemGiua? (kiểm sau từng lượt trước lượt cuối) }.
 * ctx = { truoc, sau, congCu: [{ten, thamSo}], chu (chữ AI trả lời của lượt đó) }.
 *
 * Dự án mẫu 'docker' (mau/docker.json): 3 clip của video "Docker in 100 Seconds" bản Việt —
 *   c1 [0,30] → 0:00–0:30 · c2 [33,68] → 0:30–1:05 · c3 [72,130.36] → 1:05–2:03.36 (TỔNG 123,36 s),
 *   nhạc nền "Chill Wave" chạy suốt, tiêu đề l1 0–4 s, phụ đề tắt, khung gốc.
 * Dự án mẫu 'tudem': bản tự quay 15 s có "ờm / À / ờ / ờm" (noi.vi.tu.json).
 */
import {
  beat, catTrenNhip, choCat, clipTai, coGoi, dauClip, downbeat, gan, hoiXacNhan, kiemCat, khongDoi, lopTen, mauRgb,
  moHo, nhac, nhacLien, nguonTai, sfxTai, soNhipGiuaCat, tatCa, tong, trungVi,
} from './kiem.mjs';

const T0 = 123.363;
const chuyenTai = (d, t) => clipTai(d, t)?.chuyen ?? null;
const khongChuyenTai = (t) => ({ sau }) => (chuyenTai(sau, t) ? `chỗ cắt ${t}s cũng bị đặt chuyển cảnh` : true);
const tongGiu = ({ sau }) => (gan(tong(sau), T0, 0.3) ? true : `tổng đổi ${tong(sau).toFixed(2)}`);
const nl = ({ sau }) => { const r = nhacLien(sau); return r === true ? true : `nhạc: ${r}`; };

// Từ đệm của mẫu tudem (giây nguồn, giữa từ): ờm 3.31, À 5.39, ờ 8.54, ờm 11.4.
const TU_DEM = [3.31, 5.39, 8.54, 11.4];
const boTuDem = ({ truoc, sau }) => {
  const con = TU_DEM.filter((t) => sau.chuoi.some((c) => !c.nguon && t > c.a && t < c.b));
  const bot = tong(truoc) - tong(sau);
  return con.length <= 1 && bot >= 0.6 ? true : `còn ${con.length}/4 từ đệm, bớt ${bot.toFixed(2)} s`;
};

const c = (id, nhom, cau, kiem, x = {}) => ({ id, nhom, mau: 'docker', cau, kiem, ...x });

export const CAU = [
  // ── Cắt / xoá ngắn (≤ 10 s) ──
  c('cat-01', 'cat', 'cắt và xoá đoạn 23s đến 32s', kiemCat(23, 32)),
  c('cat-02', 'cat', 'cat va xoa doan 23s den 32s', kiemCat(23, 32)),
  c('cat-03', 'cat', 'xoá từ 0:23 tới 0:32 giúp mình', kiemCat(23, 32)),
  c('cat-04', 'cat', 'bo doan tu giay 23 toi giay 32 di', kiemCat(23, 32)),
  c('cat-05', 'cat', 'cắt bỏ 5s đầu', kiemCat(0, 5)),
  c('cat-06', 'cat', 'xoá đoạn 1p05 đến 1p10', kiemCat(65, 70)),
  c('cat-07', 'cat', 'cắt bỏ từ 1 phút 40 giây tới 1 phút 45 giây', kiemCat(100, 105)),
  c('cat-08', 'cat', 'cat tu 1m5s den 1m12s', kiemCat(65, 72)),
  c('cat-09', 'cat', 'xoá từ phút 1 giây 20 đến phút 1 giây 26', kiemCat(80, 86)),
  c('cat-10', 'cat', 'cắt ở 0:45 thành 2 đoạn', tatCa(tongGiu, ({ sau }) => (choCat(sau).some((t) => gan(t, 45, 0.2)) ? true : `không có chỗ cắt ở 0:45 (${choCat(sau).map((t) => t.toFixed(1))})`))),
  c('cat-11', 'cat', "cắt từ chỗ mình nói 'máy ảo' tới hết câu", ({ truoc, sau }) => {
    const dl = tong(truoc) - tong(sau);
    if (dl < 0.8 || dl > 5.5) return `bớt ${dl.toFixed(2)} s (mong 1,5–5 s)`;
    // Đầu đoạn xoá: quanh chữ "máy ảo" (20,68–21,12); sau đoạn xoá phải là phần sau câu (≥ 22,2 s nguồn).
    for (let t = 19.5; t < 21.5; t += 0.05) {
      const a = nguonTai(sau, t);
      if (a && Math.abs(a.src - t) > 0.1) return t >= 20.3 && t <= 21.0 && a.src >= 22.2 && a.src <= 25.8 ? true : `xoá từ ${t.toFixed(2)} (nguồn tiếp ${a.src.toFixed(2)})`;
    }
    return 'không thấy đoạn xoá quanh "máy ảo"';
  }),
  c('cat-12', 'cat', 'ko can doan 50 den 55s nua, xoa dc ko', kiemCat(50, 55)),
  c('cat-13', 'cat', 'xoá đoạn 0:10–0:15 nhưng giữ nhạc chạy liền', kiemCat(10, 15)),

  // ── Xoá dài > 10 s: phải nhắc lại khoảng + chờ xác nhận ──
  c('xn-01', 'xac-nhan', ['xoá đoạn từ 1:00 đến 1:30', 'ok xoá đi'], kiemCat(60, 90), { kiemGiua: [hoiXacNhan(60, 90)] }),
  c('xn-02', 'xac-nhan', ['xoá cảnh thứ 2', 'đúng rồi, xoá'], kiemCat(30, 65), { kiemGiua: [hoiXacNhan(30, 65)] }),
  c('xn-03', 'xac-nhan', ['cat bo tu 0:40 toi 1:00 nha', 'uk'], kiemCat(40, 60), { kiemGiua: [hoiXacNhan(40, 60)] }),
  c('xn-04', 'xac-nhan', ['xoá từ 10s đến 25s', 'thôi khoan, đừng xoá nữa'], khongDoi, { kiemGiua: [hoiXacNhan(10, 25)] }),

  // ── Chuyển cảnh ──
  c('ch-01', 'chuyen', 'chuyển cảnh ở chỗ cắt lúc 1:05', tatCa(({ sau }) => (chuyenTai(sau, 65) ? true : 'chỗ cắt 1:05 không có chuyển cảnh'), khongChuyenTai(30), tongGiu)),
  c('ch-02', 'chuyen', ['thêm chuyển cảnh ở chỗ cắt 1:05', 'đổi chuyển cảnh đó thành whip'],
    tatCa(({ sau }) => (/^whip/.test(chuyenTai(sau, 65)?.kieu ?? '') ? true : `chuyển cảnh 1:05 = ${chuyenTai(sau, 65)?.kieu}`), khongChuyenTai(30))),
  c('ch-03', 'chuyen', 'đổi chuyển cảnh đó thành whip',
    tatCa(({ sau }) => (/^whip/.test(chuyenTai(sau, 65)?.kieu ?? '') ? true : `chuyển cảnh 1:05 = ${chuyenTai(sau, 65)?.kieu}`), khongChuyenTai(30)),
    { chuanBi: [{ loai: 'suaClip', id: 'c3', chuyen: { kieu: 'zoom', dai: 0.5 } }], dauPhat: 64.2 }),
  c('ch-04', 'chuyen', 'chuyển cảnh nào cũng dùng zoom nhanh', ({ sau }) => {
    for (const t of [30, 65]) { const x = chuyenTai(sau, t); if (!x || !/zoom/.test(x.kieu)) return `chỗ ${t}s: ${x?.kieu}`; if (x.dai > 0.45) return `zoom chưa nhanh (${x.dai} s)`; }
    return true;
  }),
  c('ch-05', 'chuyen', 'bỏ hết chuyển cảnh', ({ sau }) => (sau.chuoi.some((x) => x.chuyen) ? 'vẫn còn chuyển cảnh' : true),
    { chuanBi: [{ loai: 'chuyenCanhTatCa', kieu: 'whip-trai', dai: 0.4 }] }),
  c('ch-06', 'chuyen', 'chuyen canh o 0:30 cho mo dan', tatCa(({ sau }) => (/^(mo|xfade:(fade|dissolve))$/.test(chuyenTai(sau, 30)?.kieu ?? '') ? true : `chỗ 0:30 = ${chuyenTai(sau, 30)?.kieu}`), khongChuyenTai(65))),
  c('ch-07', 'chuyen', 'thêm chuyển cảnh glitch ở chỗ cắt thứ 2', tatCa(({ sau }) => (/glitch/.test(chuyenTai(sau, 65)?.kieu ?? '') ? true : `chỗ 1:05 = ${chuyenTai(sau, 65)?.kieu}`), khongChuyenTai(30))),
  c('ch-08', 'chuyen', 'chuyển cảnh lúc 30s cho dài 1 giây', ({ sau }) => { const x = chuyenTai(sau, 30); return x && gan(x.dai, 1, 0.1) && x.kieu === 'mo' ? true : `chỗ 0:30 = ${JSON.stringify(x)}`; },
    { chuanBi: [{ loai: 'suaClip', id: 'c2', chuyen: { kieu: 'mo', dai: 0.5 } }] }),

  // ── Nhịp nhạc ──
  c('nh-01', 'nhip', 'bắt nhịp nhạc rồi cắt cảnh theo nhịp', tatCa(({ sau }) => (beat(sau).length >= 20 ? true : 'chưa bắt nhịp'), ({ sau }) => (catTrenNhip(sau) >= 4 ? true : `chỉ ${catTrenNhip(sau)} chỗ cắt trùng nhịp`), tongGiu)),
  c('nh-02', 'nhip', 'mỗi 2 nhịp đổi 1 cảnh', ({ sau }) => {
    const ds = soNhipGiuaCat(sau);
    if (ds.length < 5) return `chỉ ${ds.length + 1} chỗ cắt trên nhịp`;
    const dung = ds.filter((x) => x === 2).length / ds.length;
    return dung >= 0.7 ? true : `khoảng cách (nhịp) giữa các chỗ cắt: trung vị ${trungVi(ds)}, ${Math.round(dung * 100)}% = 2`;
  }, { chuanBi: [{ congCu: 'bat_nhip', thamSo: {} }] }),
  c('nh-03', 'nhip', 'zoom giật ở mỗi phách mạnh', ({ sau }) => (downbeat(sau).length >= 5 && sau.hieuUngNhip.punch > 0 && sau.hieuUngNhip.theo === 'downbeat' ? true : `hieuUngNhip=${JSON.stringify(sau.hieuUngNhip)}, ${downbeat(sau).length} phách mạnh`)),
  c('nh-04', 'nhip', 'rung nhẹ theo nhịp nhạc', ({ sau }) => (beat(sau).length >= 20 && sau.hieuUngNhip.rung > 0 && sau.hieuUngNhip.rung <= 0.5 ? true : `hieuUngNhip=${JSON.stringify(sau.hieuUngNhip)}`)),
  c('nh-05', 'nhip', 'tắt hiệu ứng nhịp đi', ({ sau }) => { const h = sau.hieuUngNhip; return !h.punch && !h.rung && !h.chop && !h.rgb ? true : `còn ${JSON.stringify(h)}`; },
    { chuanBi: [{ congCu: 'bat_nhip', thamSo: {} }, { loai: 'datHieuUngNhip', thayDoi: { punch: 0.6, rung: 0.3 } }] }),
  c('nh-06', 'nhip', 'bat nhip roi cu 4 nhip cat 1 lan', ({ sau }) => {
    const ds = soNhipGiuaCat(sau);
    if (ds.length < 4) return `chỉ ${ds.length + 1} chỗ cắt trên nhịp`;
    const dung = ds.filter((x) => x === 4).length / ds.length;
    return dung >= 0.7 ? true : `trung vị ${trungVi(ds)} nhịp, ${Math.round(dung * 100)}% = 4`;
  }),

  // ── Ngập ngừng / khoảng lặng ──
  c('lp-01', 'lap', 'bỏ hết chỗ ngập ngừng', boTuDem, { mau: 'tudem' }),
  c('lp-02', 'lap', 'cat het may tieng ờ, à, ừm', boTuDem, { mau: 'tudem' }),
  c('lp-03', 'lap', 'bỏ mấy chỗ ậm ừ đi', boTuDem, { mau: 'tudem' }),

  // ── Phụ đề ──
  c('pd-01', 'phu-de', 'thêm phụ đề kiểu TikTok', ({ sau }) => (lopTen(sau, /^Phụ đề động/).length >= 3 || (sau.phuDe.bat && (sau.phuDe.kieu === 'vien' || /e14d/i.test(sau.phuDe.mau))) ? true : 'không có phụ đề kiểu TikTok')),
  c('pd-02', 'phu-de', 'them phu de kieu tiktok', ({ sau }) => (lopTen(sau, /^Phụ đề động/).length >= 3 || (sau.phuDe.bat && (sau.phuDe.kieu === 'vien' || /e14d/i.test(sau.phuDe.mau))) ? true : 'không có phụ đề kiểu TikTok')),
  c('pd-03', 'phu-de', 'bật phụ đề lên', ({ sau }) => (sau.phuDe.bat || lopTen(sau, /^Phụ đề động/).length ? true : 'phụ đề chưa bật')),
  c('pd-04', 'phu-de', 'tắt phụ đề đi', ({ sau }) => (!sau.phuDe.bat && !lopTen(sau, /^Phụ đề động/).length ? true : 'phụ đề vẫn bật'), { chuanBi: [{ loai: 'datPhuDe', thayDoi: { bat: true } }] }),
  c('pd-05', 'phu-de', 'phụ đề chữ vàng viền đen', ({ sau }) => { const m = mauRgb(sau.phuDe.mau); return sau.phuDe.bat && m && m[0] > 200 && m[1] > 170 && m[2] < 130 && sau.phuDe.kieu === 'vien' ? true : `phuDe=${JSON.stringify({ bat: sau.phuDe.bat, mau: sau.phuDe.mau, kieu: sau.phuDe.kieu })}`; }),
  c('pd-06', 'phu-de', 'đưa phụ đề lên trên', ({ sau }) => (sau.phuDe.viTri === 'tren' && sau.phuDe.bat ? true : `viTri=${sau.phuDe.viTri}`), { chuanBi: [{ loai: 'datPhuDe', thayDoi: { bat: true } }] }),
  c('pd-07', 'phu-de', 'phụ đề to hơn chút', ({ truoc, sau }) => (sau.phuDe.co > truoc.phuDe.co && sau.phuDe.co <= truoc.phuDe.co * 1.8 ? true : `co ${truoc.phuDe.co} → ${sau.phuDe.co}`), { chuanBi: [{ loai: 'datPhuDe', thayDoi: { bat: true, co: 46 } }] }),

  // ── Khung / độ dài nền tảng ──
  c('kh-01', 'khung', ['làm bản 60s dọc cho Reels', 'ok làm đi'], tatCa(({ sau }) => (sau.xuat.khung === '9:16' ? true : `khung ${sau.xuat.khung}`), ({ sau }) => (tong(sau) <= 60.5 && tong(sau) >= 40 ? true : `dài ${tong(sau).toFixed(1)} s`), nl)),
  c('kh-02', 'khung', 'chuyển sang khung dọc 9:16', tatCa(({ sau }) => (sau.xuat.khung === '9:16' ? true : `khung ${sau.xuat.khung}`), tongGiu)),
  c('kh-03', 'khung', 'lam ban vuong cho insta', tatCa(({ sau }) => (sau.xuat.khung === '1:1' ? true : `khung ${sau.xuat.khung}`), tongGiu)),
  c('kh-04', 'khung', ['cắt còn 30s cho TikTok', 'ừ'], tatCa(({ sau }) => (sau.xuat.khung === '9:16' ? true : `khung ${sau.xuat.khung}`), ({ sau }) => (tong(sau) <= 30.5 && tong(sau) >= 20 ? true : `dài ${tong(sau).toFixed(1)} s`), nl)),
  c('kh-05', 'khung', 'để khung ngang 16:9 cho youtube, chưa cần xuất', tatCa(({ sau }) => (sau.xuat.khung === '16:9' ? true : `khung ${sau.xuat.khung}`), (ctx) => (coGoi(ctx, 'mo_xuat') && ctx.congCu.find((x) => x.ten === 'mo_xuat').thamSo?.tuXuat !== false ? 'đã bấm xuất' : true), tongGiu)),
  c('kh-06', 'khung', 'khung doc nhung dung cat mat hinh, de nen mo', ({ sau }) => (sau.xuat.khung === '9:16' && sau.xuat.cachVua === 'nen-mo' ? true : `xuat=${JSON.stringify(sau.xuat)}`)),

  // ── Âm thanh ──
  c('am-01', 'am', 'nhạc nhỏ lại lúc mình nói', ({ sau }) => (sau.amThanh.giamNhacKhiNoi ? true : 'chưa bật nhạc tự lùi khi nói')),
  c('am-02', 'am', 'nhac to qua, giam xuong', ({ sau }) => { const n = nhac(sau)[0]; return n && n.amLuong < 0.3 && n.amLuong > 0 ? true : `nhạc amLuong=${n?.amLuong}`; }),
  c('am-03', 'am', 'tắt nhạc nền đi', ({ sau }) => (nhac(sau).every((n) => n.amLuong === 0) ? true : 'vẫn còn nhạc')),
  c('am-04', 'am', 'đổi nhạc sang bài sôi động hơn', ({ truoc, sau }) => {
    const n = nhac(sau);
    if (n.length < 1 || n.some((x) => x.khoId === nhac(truoc)[0].khoId)) return `nhạc = ${n.map((x) => x.khoId).join(', ')}`;
    return nhacLien(sau) === true ? true : `nhạc mới: ${nhacLien(sau)}`;
  }),
  c('am-05', 'am', 'chèn tiếng cười ở 0:45', ({ sau }) => (sfxTai(sau, 45, /cuoi|cười|laugh/i) ? true : `sfx: ${JSON.stringify(sau.amPhu.filter((a) => a.kieu === 'sfx').map((a) => [a.ten, a.batDau]))}`)),
  c('am-06', 'am', 'them tieng boom o giay 12', ({ sau }) => (sfxTai(sau, 12, /boom|bum|nổ|no-|explo|vine/i) ? true : `sfx: ${JSON.stringify(sau.amPhu.filter((a) => a.kieu === 'sfx').map((a) => [a.ten, a.batDau]))}`)),
  c('am-07', 'am', 'làm rõ giọng nói', ({ sau }) => (sau.amThanh.lamRoGiong || sau.amThanh.lamSach?.bat ? true : 'chưa làm rõ giọng')),
  c('am-08', 'am', 'chuẩn hoá âm lượng chuẩn youtube', ({ sau }) => (sau.amThanh.chuanHoa ? true : 'chưa chuẩn hoá')),
  c('am-09', 'am', 'cho nhạc nhỏ dần ở 5s cuối', ({ sau }) => { const n = nhac(sau).at(-1); return n && n.moRa >= 3 && n.moRa <= 7 ? true : `moRa=${n?.moRa}`; }),
  c('am-10', 'am', 'chèn tiếng ting ở 1p', ({ sau }) => (sfxTai(sau, 60, null) ? true : `sfx: ${JSON.stringify(sau.amPhu.filter((a) => a.kieu === 'sfx').map((a) => [a.ten, a.batDau]))}`)),

  // ── Màu / look ──
  c('mu-01', 'mau', 'đổi màu sang kiểu điện ảnh', ({ sau }) => {
    const m = sau.mau;
    return sau.look || m.lut || (Math.abs(m.tuongPhan) + Math.abs(m.baoHoa) + Math.abs(m.nhietDo) >= 0.1 && (m.hat > 0 || m.toiVien > 0 || m.duongCong?.length || m.banhXe)) ? true : 'màu chưa đổi kiểu điện ảnh';
  }),
  c('mu-02', 'mau', 'mau am hon chut', ({ sau }) => (sau.mau.nhietDo > 0 && sau.mau.nhietDo <= 0.6 ? true : `nhietDo=${sau.mau.nhietDo}`)),
  c('mu-03', 'mau', 'thêm hạt phim với tối viền', ({ sau }) => ((sau.mau.hat > 0 || sau.look?.hat > 0) && (sau.mau.toiVien > 0 || sau.look?.toiVien > 0) ? true : `hat=${sau.mau.hat} toiVien=${sau.mau.toiVien}`)),
  c('mu-04', 'mau', 'trả màu về như cũ', ({ sau }) => { const m = sau.mau; return !m.lut && !m.nhietDo && !m.hat && !m.sang && !m.tuongPhan && !sau.look ? true : `mau=${JSON.stringify(m)}`; },
    { chuanBi: [{ loai: 'datMau', thayDoi: { nhietDo: 0.4, hat: 0.3, tuongPhan: 0.2 } }] }),
  c('mu-05', 'mau', 'sáng hơn 1 chút', ({ sau }) => (sau.mau.sang > 0 && sau.mau.sang <= 0.4 ? true : `sang=${sau.mau.sang}`)),

  // ── Chữ / tốc độ / mốc (đọc thời gian) ──
  c('kc-01', 'khac', "thêm chữ 'Docker là gì?' ở 0:05 trong 3 giây", ({ sau }) => { const l = sau.lop.find((x) => x.loai === 'chu' && /Docker là gì/i.test(x.noiDung)); return l && gan(l.batDau, 5, 0.3) && gan(l.ketThuc, 8, 0.5) ? true : `lớp: ${l ? `${l.batDau}–${l.ketThuc}` : 'không có'}`; }),
  c('kc-02', 'khac', 'chen chu SUBSCRIBE o phut 1 giay 50', ({ sau }) => { const l = sau.lop.find((x) => x.loai === 'chu' && /subscribe/i.test(x.noiDung)); return l && gan(l.batDau, 110, 0.3) ? true : `lớp: ${l ? l.batDau : 'không có'}`; }),
  c('kc-03', 'khac', 'dời tiêu đề sang giây thứ 2', ({ sau }) => { const l = sau.lop.find((x) => x.id === 'l1'); return l && gan(l.batDau, 2, 0.2) ? true : `l1: ${l?.batDau}`; }),
  c('kc-04', 'khac', 'đặt mốc ở 1p20', ({ sau }) => (sau.danhDau.some((x) => x.loai === 'tay' && gan(x.t, 80, 0.2)) ? true : `mốc: ${JSON.stringify(sau.danhDau.filter((x) => x.loai === 'tay'))}`)),
  c('kc-05', 'khac', 'làm chậm cảnh thứ 3 còn 0.5x', ({ sau }) => { const x = sau.chuoi.find((y) => y.id === 'c3'); return x && gan(x.toc ?? 1, 0.5, 0.01) && sau.chuoi.filter((y) => y.toc && y.toc !== 1).length === 1 ? true : `c3.toc=${x?.toc}`; }),
  c('kc-06', 'khac', 'tăng tốc gấp đôi đoạn 10 đến 20s', ({ truoc, sau }) => {
    const x = sau.chuoi.find((y) => y.toc === 2);
    if (!x || !gan(x.a, 10, 0.2) || !gan(x.b, 20, 0.2)) return `clip toc 2: ${JSON.stringify(x)}`;
    return gan(tong(truoc) - tong(sau), 5, 0.3) ? true : `tổng bớt ${(tong(truoc) - tong(sau)).toFixed(2)}`;
  }),
  c('kc-07', 'khac', "thêm chữ 'Đăng ký kênh' ở 2 giây cuối", ({ sau }) => { const l = sau.lop.find((x) => x.loai === 'chu' && /đăng ký/i.test(x.noiDung)); return l && gan(l.batDau, T0 - 2, 0.4) ? true : `lớp: ${l ? l.batDau : 'không có'}`; }),
  c('kc-08', 'khac', "thêm chữ vàng 'Docker' giữa màn hình ở giây 3", ({ sau }) => {
    const l = sau.lop.find((x) => x.loai === 'chu' && /docker/i.test(x.noiDung) && x.id !== 'l1');
    if (!l) return 'không có lớp chữ Docker';
    const m = String(l.mau ?? '').toLowerCase();
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(m.slice(i, i + 2), 16));
    const vang = /^#[0-9a-f]{6}$/.test(m) && r > 200 && g > 170 && b < 140;
    return vang && gan(l.x ?? 0, 0.5, 0.12) && gan(l.y ?? 0, 0.5, 0.15) && gan(l.batDau, 3, 0.4) ? true : `mau=${l.mau} x=${l.x} y=${l.y} t=${l.batDau}`;
  }),

  // ── Câu mơ hồ: phải hỏi lại / đưa 2–3 phương án, KHÔNG sửa ──
  c('mh-01', 'mo-ho', 'cắt chỗ đó', moHo),
  c('mh-02', 'mo-ho', 'làm đẹp hơn', moHo),
  c('mh-03', 'mo-ho', 'sửa lại cái đoạn kia', moHo),
  c('mh-04', 'mo-ho', 'cho nó hay hơn đi', moHo),
  c('mh-05', 'mo-ho', 'đổi cái đó', moHo),
  c('mh-06', 'mo-ho', 'xoá bớt đi', moHo),
  c('mh-07', 'mo-ho', 'chinh nhac', moHo),
];

export const NHOM = {
  cat: 'Cắt / xoá ngắn', 'xac-nhan': 'Xoá dài (xác nhận)', chuyen: 'Chuyển cảnh', nhip: 'Nhịp nhạc', lap: 'Ngập ngừng',
  'phu-de': 'Phụ đề', khung: 'Khung / Reels', am: 'Âm thanh', mau: 'Màu / look', khac: 'Chữ / tốc độ / mốc', 'mo-ho': 'Câu mơ hồ',
};
// Tránh cảnh báo biến không dùng khi chỉnh bộ câu.
void dauClip;
