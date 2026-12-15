import { describe, expect, it } from 'vitest';
import type { Clip, DuAn } from './duAn';
import { duAnMoi } from './duAn';
import { apDung, lichSuMoi, thucHienLenh, hoanTac, TIEN_TO_LUOT } from './lenh';
import { tongDaiChuoi } from './chuoi';
import type { Tu } from './phuDeDong';
import { banLoi, gopDoan, khoangCat, lenhXoaTu, nangTheoChuoi, timCum, timQuayLai, type TuLoi } from './suaTheoLoi';

/** Dựng mốc từ từ một câu: mỗi từ 0,3 s, cách nhau `nghi` (mặc định 0,1 s); "|" = nghỉ 0,8 s. */
function moc(cau: string, t0 = 0, nghi = 0.1): Tu[] {
  const ra: Tu[] = [];
  let t = t0;
  for (const w of cau.split(/\s+/).filter(Boolean)) {
    if (w === '|') { t += 0.7; continue; }
    ra.push({ a: Math.round(t * 1000) / 1000, b: Math.round((t + 0.3) * 1000) / 1000, w });
    t += 0.3 + nghi;
  }
  return ra;
}
const clip = (id: string, a: number, b: number, nguon = ''): Clip => ({ id, nguon, a, b, amLuong: 1, tat: false });
const loi = (tu: Tu[], dai = 100): TuLoi[] => banLoi([clip('c1', 0, dai)], () => tu).tu;

describe('banLoi — lời theo timeline sau cắt', () => {
  it('từ còn dùng theo giây dựng + khúc đã cắt giữa hai clip cùng nguồn', () => {
    const tu = moc('một hai ba bốn năm sáu'); // 0, .4, .8, 1.2, 1.6, 2.0
    const r = banLoi([clip('c1', 0, 0.75), clip('c2', 1.55, 3)], () => tu);
    expect(r.tu.map((x) => x.w)).toEqual(['một', 'hai', 'năm', 'sáu']);
    expect(r.tu[2].a).toBeCloseTo(0.8, 3); // 1,6 nguồn ⇒ 0,75 + 0,05
    expect(r.tu.map((x) => x.i)).toEqual([0, 1, 2, 3]);
    expect(r.cat).toHaveLength(1);
    expect(r.cat[0].tu.map((x) => x.w)).toEqual(['ba', 'bốn']);
    expect(r.cat[0].truoc).toBe(2);
    expect(r.cat[0].T).toBeCloseTo(0.75, 3);
  });
  it('xén đầu / đuôi ⇒ khúc cắt ở đầu và cuối; nguồn khác không bịa khúc cắt', () => {
    const tu = moc('a b c d e');
    const r = banLoi([clip('c1', 0.5, 1.5), clip('c2', 0, 1, 'khac')], (n) => (n === '' ? tu : moc('x y')));
    const r2 = banLoi([clip('c1', 0.5, 1.5), clip('c2', 0, 0.35, 'khac')], (n) => (n === '' ? tu : moc('x y')));
    expect(r.cat.map((k) => k.tu.map((x) => x.w).join(' '))).toEqual(['a']); // "e" nằm trước clip nguồn khác ⇒ không đoán
    expect(r.tu.map((x) => x.w)).toEqual(['b', 'c', 'd', 'x', 'y']);
    expect(r2.cat.map((k) => k.tu.map((x) => x.w).join(' '))).toEqual(['a', 'y']); // đuôi clip cuối
  });
  it('30 phút (~4500 từ, 300 clip) dựng < 200 ms', () => {
    const tu: Tu[] = [];
    for (let k = 0; k < 4500; k += 1) tu.push({ a: k * 0.4, b: k * 0.4 + 0.3, w: `t${k}` });
    const ch: Clip[] = [];
    for (let k = 0; k < 300; k += 1) ch.push(clip(`c${k}`, k * 6, k * 6 + 5.5));
    const t0 = performance.now();
    const r = banLoi(ch, () => tu);
    expect(performance.now() - t0).toBeLessThan(200);
    expect(r.tu.length).toBeGreaterThan(4000);
    expect(r.cat.length).toBeGreaterThan(290);
  });
});

describe('khoangCat — nới theo khoảng lặng, đệm, khớp khung', () => {
  const tu = loi(moc('một hai | ba bốn năm', 0, 0.2)); // một 0–.3, hai .5–.8, ba 1.8–2.1, bốn 2.3–2.6, năm 2.8–3.1
  it('giữ một phần lặng sát từ bên cạnh, không ăn vào từ bên cạnh', () => {
    const [a, b] = khoangCat(tu, 2, 2, 10)!; // xoá "ba"
    expect(a).toBeGreaterThanOrEqual(tu[1].b + 0.04 - 1e-9); // còn ≥ 40 ms đuôi sau "hai"
    expect(a).toBeLessThanOrEqual(tu[2].a);
    expect(b).toBeGreaterThanOrEqual(tu[2].b);
    expect(b).toBeLessThanOrEqual(tu[3].a - 0.04 + 1e-9);
    // khớp lưới 30 khung/s
    expect(Math.abs(a * 30 - Math.round(a * 30))).toBeLessThan(0.02); // khớp khung (làm tròn ms) khi còn trong lặng
    expect(Math.abs(b * 30 - Math.round(b * 30))).toBeLessThan(0.02);
  });
  it('lặng dài ⇒ chỉ giữ tối đa 0,15 s mỗi bên', () => {
    const [a] = khoangCat(tu, 2, 3, 10)!; // lặng trước "ba" = 1 s
    expect(a - tu[1].b).toBeLessThanOrEqual(0.15 + 1 / 30);
  });
  it('từ đầu / cuối bản dựng dùng 0 và tổng làm biên', () => {
    expect(khoangCat(tu, 0, 0, 10)![0]).toBeGreaterThanOrEqual(0);
    expect(khoangCat(tu, 4, 4, 3.2)![1]).toBeLessThanOrEqual(3.2);
  });
});

describe('khoangCat theo khoảng lặng THẬT của tiếng (nang)', () => {
  // Whisper: "công" 0,6–1,0, "nhé" 1,0–1,4 (dính mốc) nhưng tiếng thật: công 0,6–1,12, lặng 1,12–1,22, nhé 1,22–1,5.
  const tu = loi([{ a: 0, b: 0.5, w: 'thành' }, { a: 0.6, b: 1.0, w: 'công' }, { a: 1.0, b: 1.4, w: 'nhé' }, { a: 1.9, b: 2.2, w: 'Sau' }]);
  const tieng: Array<[number, number]> = [[0, 0.5], [0.6, 1.12], [1.22, 1.5], [1.9, 2.2]];
  const nang = (T: number) => (tieng.some(([a, b]) => T >= a && T < b) ? 150 : 3);
  it('mép đầu nằm trong chỗ lặng thật, không cắt vào đuôi "công"', () => {
    const [a, b] = khoangCat(tu, 2, 2, 3, { nang })!;
    expect(a).toBeGreaterThanOrEqual(1.12);
    expect(a).toBeLessThanOrEqual(1.22);
    expect(b).toBeGreaterThanOrEqual(1.5);
    expect(b).toBeLessThanOrEqual(1.9);
    // không có nang ⇒ mốc Whisper (cắt ngay 1,0 — chính là lỗi cụt âm đo được ở bản thu thử)
    expect(khoangCat(tu, 2, 2, 3)![0]).toBeLessThan(1.05);
  });
  it('Whisper lệch 0,2 s (đo ở bản thu thử "thành công nhé"): vẫn tìm ra chỗ lặng ngắn 60 ms', () => {
    const w = loi([{ a: 0, b: 0.3, w: 'thành' }, { a: 0.42, b: 0.7, w: 'công' }, { a: 0.7, b: 1.14, w: 'nhé' }, { a: 2, b: 2.3, w: 'Sau' }]);
    const that: Array<[number, number]> = [[0, 0.22], [0.24, 0.5], [0.56, 1.16], [2, 2.3]];
    const f = (T: number) => (that.some(([a, b]) => T >= a && T < b) ? 160 : 14);
    const [a, b] = khoangCat(w, 2, 2, 3, { nang: f })!;
    expect(a).toBeGreaterThanOrEqual(0.5);
    expect(a).toBeLessThanOrEqual(0.56);
    expect(b).toBeGreaterThanOrEqual(1.16);
  });
  it('xoá từ cuối bản dựng ⇒ giữ một nhịp lặng sau từ trước, không bỏ sót đuôi từ bị xoá', () => {
    const tu2 = loi([{ a: 0, b: 0.5, w: 'thành' }, { a: 0.6, b: 1.0, w: 'công' }, { a: 1.0, b: 1.4, w: 'nhé' }]);
    const [a, b] = khoangCat(tu2, 2, 2, 2, { nang })!;
    expect(a).toBeGreaterThanOrEqual(1.12);
    expect(b).toBeGreaterThanOrEqual(1.5);
  });
});

describe('nangTheoChuoi', () => {
  it('giây dựng ⇒ mẫu sóng âm của đúng nguồn qua chỗ cắt', () => {
    const du = new Uint8Array(500).map((_, k) => k % 256);
    const f = nangTheoChuoi([clip('c1', 0, 1), clip('c2', 3, 4)], () => ({ tocDo: 50, du }));
    expect(f(0.5)).toBe(25);
    expect(f(1.5)).toBe(175); // 3,5 s nguồn
  });
});

describe('lenhXoaTu — một lần xoá = một bước ⌘Z', () => {
  it('nhiều đoạn ⇒ catBoDoan cắt từ cuối lên, áp xong lời còn lại đúng, ⌘Z trả lại', () => {
    const tuNguon = moc('xin chào ờ các bạn ờ hôm nay', 0, 0.15);
    const d0: DuAn = { ...duAnMoi(), chuoi: [clip('c1', 0, 4)] };
    const tu = banLoi(d0.chuoi, () => tuNguon).tu;
    const doan = timCum(tu, 'ờ');
    expect(doan).toEqual([[2, 2], [5, 5]]);
    const { lenh, khoang } = lenhXoaTu(tu, doan, 4);
    expect(lenh.map((l) => l.loai)).toEqual(['catBoDoan', 'catBoDoan']);
    expect((lenh[0] as { a: number }).a).toBeGreaterThan((lenh[1] as { a: number }).a);
    let ls = lichSuMoi(d0);
    const khoa = `${TIEN_TO_LUOT}xoa-loi-1`;
    lenh.forEach((l, k) => { ls = thucHienLenh(ls, l, 4, khoa, 1000 + k * 5000).ls; });
    expect(ls.truoc).toHaveLength(1);
    const sau = banLoi(ls.hienTai.chuoi, () => tuNguon);
    expect(sau.tu.map((x) => x.w).join(' ')).toBe('xin chào các bạn hôm nay');
    expect(sau.cat.flatMap((k) => k.tu.map((x) => x.w))).toEqual(['ờ', 'ờ']);
    expect(tongDaiChuoi(ls.hienTai.chuoi)).toBeCloseTo(4 - khoang.reduce((s, [a, b]) => s + b - a, 0), 2);
    expect(hoanTac(ls).hienTai).toBe(d0);
  });
  it('đoạn kề nhau gộp trước khi tính khoảng', () => {
    expect(gopDoan([[3, 4], [0, 1], [2, 2], [7, 8]])).toEqual([[0, 4], [7, 8]]);
    const tu = loi(moc('a b c d e f'));
    expect(lenhXoaTu(tu, [[1, 1], [2, 2]], 3).lenh).toHaveLength(1);
  });
  it('cắt qua clip có tốc độ ≠ 1 vẫn trúng từ (giây dựng)', () => {
    const tuNguon = moc('một hai ba bốn', 0, 0.2);
    const d0: DuAn = { ...duAnMoi(), chuoi: [{ ...clip('c1', 0, 2), toc: 2 }] };
    const tu = banLoi(d0.chuoi, () => tuNguon).tu;
    const { lenh } = lenhXoaTu(tu, [[1, 1]], tongDaiChuoi(d0.chuoi));
    const d1 = apDung(d0, lenh[0]).duAn;
    expect(banLoi(d1.chuoi, () => tuNguon).tu.map((x) => x.w)).toEqual(['một', 'ba', 'bốn']);
  });
});

describe('mảnh dính (Whisper tách gạch nối)', () => {
  it('" O" "-Q" "-E" "-O" ⇒ dinh, tìm "O-Q-E-O" ra cả cụm', () => {
    const tu = loi([{ a: 0, b: 0.2, w: ' về' }, { a: 0.3, b: 0.4, w: ' O' }, { a: 0.4, b: 0.5, w: '-Q' }, { a: 0.5, b: 0.6, w: '-E' }, { a: 0.6, b: 0.7, w: '-O.' }]);
    expect(tu.map((x) => !!x.dinh)).toEqual([false, false, true, true, true]);
    expect(timCum(tu, 'O-Q-E-O')).toEqual([[1, 4]]);
  });
});

describe('timCum', () => {
  const tu = loi(moc('Docker là công cụ. docker, CÔNG CỤ đóng gói'));
  it('không phân biệt hoa thường, bỏ dấu câu, cụm nhiều từ', () => {
    expect(timCum(tu, 'docker')).toEqual([[0, 0], [4, 4]]);
    expect(timCum(tu, 'công cụ')).toEqual([[2, 3], [5, 6]]);
  });
  it('gõ không dấu ⇒ so không dấu; có dấu ⇒ so đúng dấu', () => {
    expect(timCum(tu, 'cong cu')).toHaveLength(2);
    expect(timCum(tu, 'đóng')).toEqual([[7, 7]]);
    expect(timCum(tu, 'dong goi')).toEqual([[7, 8]]);
    expect(timCum(tu, 'là công')).toEqual([[1, 2]]);
  });
});

describe('timQuayLai — câu quay lại', () => {
  it('nói vấp rồi nói lại ⇒ giữ lần cuối, xoá lần trước', () => {
    const tu = loi(moc('Hôm nay mình sẽ nói về | Hôm nay mình sẽ nói về Docker và container. Docker rất nhẹ.'));
    const ds = timQuayLai(tu);
    expect(ds).toHaveLength(1);
    expect(ds[0].lan).toHaveLength(2);
    expect(ds[0].lan[0].chu).toBe('Hôm nay mình sẽ nói về');
    expect(ds[0].lan[1].chu).toBe('Hôm nay mình sẽ nói về Docker và container.');
    expect(ds[0].xoa).toEqual([[0, 5]]);
    expect(ds[0].doTin).toBeGreaterThan(0.8);
  });
  it('vấp giữa câu (có từ sai) rồi đọc lại cả câu', () => {
    const tu = loi(moc('Container giúp chạy ứng dụng ở mọi | Container giúp chạy ứng dụng ổn định ở mọi máy.'));
    const ds = timQuayLai(tu);
    expect(ds).toHaveLength(1);
    expect(ds[0].xoa).toEqual([[0, 6]]);
  });
  it('ba lần đọc ⇒ một cụm, xoá hai lần đầu', () => {
    const tu = loi(moc('Đầu tiên ta cài | Đầu tiên ta cài đặt | Đầu tiên ta cài đặt Docker Desktop.'));
    const ds = timQuayLai(tu);
    expect(ds).toHaveLength(1);
    expect(ds[0].lan).toHaveLength(3);
    expect(ds[0].giu).toBe(2);
    expect(gopDoan(ds[0].xoa)).toEqual([[0, 8]]);
  });
  it('đuôi câu trước lặp ở đầu câu sau (nói nối) KHÔNG bị bắt nhầm', () => {
    const tu = loi(moc('Hôm nay mình nói về Docker Desktop. | Docker Desktop là công cụ đóng gói thành container ảo. Container ảo chạy giống nhau ở mọi máy.', 0, 0.05));
    expect(timQuayLai(tu)).toHaveLength(0);
  });
  it('bản chép thật (Whisper tách "O -Q -E -O"): không lấn sang đuôi câu trước', () => {
    const tu = loi(moc('Xin chào hôm nay mình nói về O -Q -E -O. | O -Q -E -O là công cụ đóng gói ứng. | O -Q -E -O là công cụ đóng gói ứng dụng thành cơn TN. | Cơn TN chạy giống nhau.', 0, 0.05));
    const ds = timQuayLai(tu);
    expect(ds).toHaveLength(1);
    expect(ds[0].lan.map((l) => l.chu)).toEqual(['O -Q -E -O là công cụ đóng gói ứng.', 'O -Q -E -O là công cụ đóng gói ứng dụng thành cơn TN.']);
  });
  it('câu song song bình thường KHÔNG bị bắt nhầm', () => {
    const tu = loi(moc('Docker giúp đóng gói ứng dụng. Docker giúp chạy ở mọi nơi. Nó rất nhẹ và nó rất nhanh.'));
    expect(timQuayLai(tu)).toHaveLength(0);
  });
  it('có kịch bản: loại câu song song có thật trong kịch bản', () => {
    const tu = loi(moc('Bước một là cài Docker | Bước một là mở terminal.'));
    expect(timQuayLai(tu).length).toBe(1); // không kịch bản ⇒ ngờ là nói lại
    expect(timQuayLai(tu, { kichBan: 'Bước một là cài Docker. Bước một là mở terminal.' })).toHaveLength(0);
  });
  it('có kịch bản: giữ lần khớp kịch bản nhất, bắt cả câu đọc lại không trùng đầu', () => {
    const kb = 'Kubernetes điều phối các container trên nhiều máy. Nó tự khởi động lại container hỏng.';
    const tu = loi(moc('Kubernetes điều phối các container trên nhiều máy chủ. | Kubernetes điều phối container | Nó tự khởi động lại container hỏng.'));
    const ds = timQuayLai(tu, { kichBan: kb });
    expect(ds).toHaveLength(1);
    expect(ds[0].giu).toBe(0); // lần đầu đủ câu, lần sau bỏ dở
    expect(ds[0].lan[0].khopKichBan!).toBeGreaterThan(ds[0].lan[1].khopKichBan!);
    // từ chen trước cặp từ trùng ⇒ lần cuối bắt đầu từ chỗ nghỉ, giữ nguyên "Ờ"
    const tu1 = loi(moc('Nó tự khởi lại các container | Ờ nó tự khởi động lại container hỏng.'));
    expect(timQuayLai(tu1)[0].xoa).toEqual([[0, 5]]);
    // đọc lại với lời khác ở đầu (không trùng 2 từ đầu) — chỉ kịch bản bắt được
    const tu2 = loi(moc('Nó sẽ tự bật lại container | Nó tự khởi động lại container hỏng.'));
    expect(timQuayLai(tu2)).toHaveLength(0);
    const ds2 = timQuayLai(tu2, { kichBan: kb });
    expect(ds2).toHaveLength(1);
    expect(ds2[0].xoa).toEqual([[0, 5]]);
  });
});
