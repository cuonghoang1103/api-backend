import { describe, expect, it } from 'vitest';
import { duAnMoi, type DuAn } from './duAn';
import { apDung } from './lenh';
import { dungLenhXuat, locVideoPhu, type ThamSoXuat } from './lenhXuat';
import { canKhungNhap, cxTuDuAn, giuaChuyenCanh, keHoachKhung, khungPhuTai, mauNhoe, oKhung, videoPhuTai } from './khungNhap';

const gan = (x: number, y: number) => expect(x).toBeCloseTo(y, 6);

/** Hai clip: nguồn 0–20 rồi 26–66, chuyển cảnh `kieu` dài 1 s ở mốc nối 20 (giống dự án đo KHUNGDU). */
const haiClip = (kieu = 'mo', thoiLuongNguon: number | null = 131.4) => [
  { a: 0, b: 20, ...(thoiLuongNguon ? { thoiLuongNguon } : {}) },
  { a: 26, b: 66, chuyen: { kieu, dai: 1 }, ...(thoiLuongNguon ? { thoiLuongNguon } : {}) },
];

/** Dự án 20 s, cắt ở 10 (chuyển cảnh mờ chéo 1 s), video phủ PiP 2–4 s. */
function duAnThu(): DuAn {
  let d = duAnMoi(20);
  d = apDung(d, { loai: 'catTai', t: 10 }, 20).duAn;
  d = apDung(d, { loai: 'suaClip', id: d.chuoi[1].id, chuyen: { kieu: 'mo', dai: 1 } }, 20).duAn;
  const pip: DuAn['videoPhu'][number] = {
    id: 'vp1', ten: 'PiP', nguon: 'm', a: 30, b: 32, batDau: 2, vua: 'khung', x: 0.75, y: 0.25, rong: 0.3, bo: 40, amLuong: 0, khoaMau: null, an: false,
  };
  return { ...d, videoPhu: [pip, { ...pip, id: 'vp2', an: true, batDau: 12 }] };
}

describe('keHoachKhung — khung bản xuất ở giây dựng T', () => {
  it('ngoài chuyển cảnh: một clip, giây nguồn theo lưới khung 30 fps', () => {
    const k = keHoachKhung(haiClip(), 10.01);
    expect(k).toMatchObject({ loai: 'mot', ben: { i: 0, goc: 0 } });
    gan(k!.T, 10);
    gan((k as Extract<typeof k, { loai: 'mot' }>).ben.tn, 10);
    const k2 = keHoachKhung(haiClip(), 30);
    expect(k2).toMatchObject({ loai: 'mot', ben: { i: 1 } });
    gan((k2 as Extract<typeof k2, { loai: 'mot' }>).ben.tn, 36);
  });

  it('giữa chuyển cảnh: hai bên đọc tay cầm, tiến độ xfade u = T − (nối − d/2)', () => {
    const k = keHoachKhung(haiClip(), 19.8);
    expect(k?.loai).toBe('chuyen');
    if (k?.loai !== 'chuyen') return;
    expect(k).toMatchObject({ i: 1, d: 1, xfade: 'fade' });
    gan(k.u, 0.3);
    gan(k.a.tn, 19.8); // clip trước còn trong phần của nó
    gan(k.b.tn, 25.8); // clip sau đọc tay cầm TRƯỚC a = 26
    gan(k.b.goc!, 25.5); // luồng clip sau bắt đầu ở a − tay cầm (0,5 s)
    const k2 = keHoachKhung(haiClip(), 20.3);
    if (k2?.loai !== 'chuyen') throw new Error('phải là chuyển cảnh');
    gan(k2.u, 0.8);
    gan(k2.a.tn, 20.3); // clip trước đọc tay cầm SAU b = 20
    gan(k2.b.tn, 26.3);
  });

  it('không có tay cầm sau (độ dài nguồn chưa biết) ⇒ bên đi giữ khung cuối như phần đệm của bản xuất', () => {
    const k = keHoachKhung(haiClip('mo', null), 20.3);
    if (k?.loai !== 'chuyen') throw new Error('phải là chuyển cảnh');
    gan(k.a.tn, 20);
  });

  it('ra khỏi cửa sổ xfade [nối − d/2, nối + d/2) là một clip', () => {
    expect(keHoachKhung(haiClip(), 19.45)?.loai).toBe('mot');
    expect(keHoachKhung(haiClip(), 19.5)?.loai).toBe('chuyen');
    expect(keHoachKhung(haiClip(), 20.5)?.loai).toBe('mot');
  });

  it('chuyển cảnh trượt mang bộ lọc thêm; chuyển cảnh GL mang chỉ số khung k / so', () => {
    const w = keHoachKhung(haiClip('whip-trai'), 20);
    expect(w).toMatchObject({ loai: 'chuyen', xfade: 'slideleft', them: 'mo-ngang' });
    const g = keHoachKhung(haiClip('gl:Cube'), 20);
    expect(g).toMatchObject({ loai: 'chuyen', xfade: 'fade', gl: { ten: 'Cube', k: 15, so: 30 } });
    expect(keHoachKhung(haiClip('gl:Cube'), 19.5)).toMatchObject({ gl: { k: 0 } });
  });

  it('clip tốc độ KHÔNG ĐỔI ⇒ ô khung + tốc độ (KHUNG043); đường cong (nhiều tốc độ) ⇒ goc null (đọc -ss như khung màu thật)', () => {
    const k = keHoachKhung([{ a: 0, b: 10, buoc: [{ a: 0, b: 10, v: 2 }] }], 2);
    expect(k).toMatchObject({ loai: 'mot', ben: { goc: 0, o: 60, v: 2 } });
    gan((k as Extract<typeof k, { loai: 'mot' }>).ben.tn, 4);
    const cong = keHoachKhung([{ a: 0, b: 10, buoc: [{ a: 0, b: 5, v: 2 }, { a: 5, b: 10, v: 0.5 }] }], 2);
    expect(cong).toMatchObject({ loai: 'mot', ben: { goc: null } });
    expect(keHoachKhung([], 1)).toBeNull();
  });

  it('chuỗi nối thẳng: clip theo Ô KHUNG của bản xuất — sát mép clip bản xuất đã/chưa sang clip kề (KHUNG043)', () => {
    // 4 clip 1,01 s: mép clip trên lưới cả bài ở ô 0 / 30 / 61 / 91 (không phải 30,3 / 60,6 / 90,9).
    const cx = [{ a: 2, b: 3.01 }, { a: 5, b: 6.01 }, { a: 8, b: 9.01 }, { a: 11, b: 12.01 }];
    const ben = (T: number) => (keHoachKhung(cx, T) as Extract<ReturnType<typeof keHoachKhung>, { loai: 'mot' }>).ben;
    expect(ben(1.005).i).toBe(1); // giây dựng còn ở clip 1 nhưng ô 30 đã là khung đầu clip 2
    gan(ben(1.005).tn, 5);
    expect(ben(2.025).i).toBe(1); // giây dựng đã sang clip 3 (2,02) nhưng ô 60 vẫn là khung cuối clip 2
    expect(ben(2.034).i).toBe(2);
    expect(ben(3.0).i).toBe(2); // ô 90 vẫn của clip 3 (mép clip 4 ở ô 91)
    expect(ben(3.034).i).toBe(3);
  });

  it('ô khung: floor(T·30), chịu sai số dấu phẩy động', () => {
    expect(oKhung(20)).toBe(600);
    expect(oKhung(19.8)).toBe(594);
    expect(oKhung(0.1 + 0.2)).toBe(9);
  });
});

describe('motion blur, video phủ, lý do cần khung đầy đủ', () => {
  it('mauNhoe: N khung kết thúc ở ô khung của T, chỉ trong khoảng nhoè (hoặc cả bài)', () => {
    let d = duAnThu();
    expect(mauNhoe(d, 10)).toEqual([]);
    d = { ...d, hieuUngNhip: { ...d.hieuUngNhip, nhoe: 0.6 } }; // N = 4
    const m = mauNhoe(d, 10);
    expect(m).toHaveLength(4);
    [9.9, 29.8 / 3, 29.9 / 3, 10].forEach((x, j) => gan(m[j], x));
    expect(mauNhoe(d, 5)).toEqual([]); // ngoài khoảng nhoè (chuyển cảnh 9,5–10,5)
    // Khung đầu khoảng nhoè vẫn trộn với khung ngay trước khoảng (tmix chạy suốt ở nhánh phụ của bản xuất).
    expect(mauNhoe(d, 9.5)[0]).toBeLessThan(9.5);
    const tatCa = { ...d, hieuUngNhip: { ...d.hieuUngNhip, nhoeTatCa: true } };
    expect(mauNhoe(tatCa, 5)).toHaveLength(4);
    expect(mauNhoe(tatCa, 0.04)).toEqual([0, 1 / 30]); // không lấy khung trước giây 0
  });

  it('videoPhuTai bỏ video phủ ẩn / ngoài khoảng; khungPhuTai theo ô khung', () => {
    const d = duAnThu();
    expect(videoPhuTai(d, 3).map((v) => v.id)).toEqual(['vp1']);
    expect(videoPhuTai(d, 4)).toEqual([]);
    expect(videoPhuTai(d, 12.5)).toEqual([]); // vp2 ẩn
    gan(khungPhuTai({ a: 30, batDau: 5 }, 55), 80);
    gan(khungPhuTai({ a: 30, batDau: 5 }, 5.02), 30);
  });

  it('canKhungNhap nêu lý do; giuaChuyenCanh cho đúng một mốc mỗi chỗ nối', () => {
    const d = duAnThu();
    expect(canKhungNhap(d, 10)).toEqual(['chuyen']);
    expect(canKhungNhap(d, 3)).toEqual(['phu']);
    expect(canKhungNhap(d, 6)).toEqual([]);
    expect(canKhungNhap({ ...d, hieuUngNhip: { ...d.hieuUngNhip, nhoe: 0.6 } }, 10)).toEqual(['chuyen', 'nhoe']);
    expect(giuaChuyenCanh(d)).toEqual([10.2]);
    expect(giuaChuyenCanh(d, 0, 10)).toEqual([]);
    expect(cxTuDuAn(d)[1]).toMatchObject({ a: 10, b: 20, chuyen: { kieu: 'mo' } });
  });
});

describe('locVideoPhu — chuỗi video phủ dùng chung bản xuất và khung nháp', () => {
  const v = { a: 30, b: 32, batDau: 2, vua: 'khung' as const, x: 0.75, y: 0.25, rong: 0.3, bo: 40, khoaMau: null, tep: 'p.mp4' };

  it('PiP: thu nhỏ, bo góc, đặt theo tâm, chỉ hiện trong khoảng', () => {
    const r = locVideoPhu(v as never, 0, '[3:v]', '[g]', 960, 540, 30);
    expect(r.ra).toBe('[vpo0]');
    expect(r.loc[0]).toMatch(/^\[3:v\]setpts='PTS-STARTPTS\+clip\(STARTPTS,0,0\.1\/TB\)\+2\/TB',fps=30,scale=288:-2,setsar=1,format=yuva420p,geq=.*tpad=stop_mode=clone:stop=2\[vp0\]$/);
    expect(r.loc[1]).toBe("[g][vp0]overlay=x=720-overlay_w/2:y=135-overlay_h/2:eof_action=pass:format=auto:enable='gte(t,1.9995)*lt(t,3.9995)'[vpo0]");
  });

  it('khung tròn có viền + mặt nạ J3: alphamerge mặt nạ tròn, vành, ghép qua mặt nạ', () => {
    const r = locVideoPhu({ ...v, hinh: 'tron', vien: { mau: '#ffffff', day: 6 } } as never, 1, '[4:v]', '[g]', 960, 540, 30, 5);
    const s = r.loc.join(';');
    expect(s).toContain("crop='min(iw,ih)':'min(iw,ih)',scale=288:288");
    expect(s).toContain('[vpc1][vpm1]alphamerge[vpa1]');
    expect(s).toContain('[vpa1][vpr1]overlay=format=auto[vpb1]');
    expect(s).toContain('[5:v]format=rgba,alphaextract,scale=960:540');
    expect(r.ra).toBe('[vpz1]');
  });
});

describe('motion blur của bản xuất — không lệch khung ngoài khoảng nhoè', () => {
  const goc: ThamSoXuat = {
    clip: [{ tep: '/v/a.mp4', a: 0, b: 10, coAm: true, amLuong: 1, vua: { kieu: 'gian' } }],
    amPhu: [], rong: 1280, cao: 720, fps: 30, coTieng: true, dsPhu: null, phuDeMem: [], maHoa: 'libx264', chatLuong: '720p', ra: '/v/x.mp4.part',
  };
  const loc = (a: string[]) => a[a.indexOf('-filter_complex') + 1];

  it('có khoảng ⇒ tmix ở nhánh phụ chồng theo khoảng, KHÔNG dùng enable của tmix', () => {
    const l = loc(dungLenhXuat({ ...goc, nhoe: { manh: 0.5, khoang: [[2, 3]] } }));
    expect(l).toContain("trim=duration=10[vhx];[vhx]split=2[vh_g][vh_p];[vh_p]tmix=frames=4:weights='1 1 1 1'[vh_t];[vh_g][vh_t]overlay=0:0:format=auto:enable='between(t,2,3)'[vh]");
    expect(l).not.toMatch(/tmix=[^;]*enable/);
  });

  it('cả bài ⇒ tmix thẳng; không nhoè ⇒ không có tmix', () => {
    expect(loc(dungLenhXuat({ ...goc, nhoe: { manh: 0.5, khoang: null } }))).toContain("[vhx]tmix=frames=4:weights='1 1 1 1'[vh]");
    expect(loc(dungLenhXuat(goc))).not.toContain('tmix');
  });
});
