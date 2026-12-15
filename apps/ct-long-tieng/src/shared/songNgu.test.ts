import { describe, expect, it } from 'vitest';
import { apDung } from './lenh';
import { duAnMoi } from './duAn';
import {
  chuanHoaHocAnh, cungGoc, dongBoCau, hocAnhMoi, khopTuVung, KIEU_SONG_NGU_MAC_DINH, lenhSongNgu, ngatDong, themTuVung, vatCanDuoi, xuatPhuDeSongNgu, xuatTuVung,
  type CauSongNgu,
} from './songNgu';

const CAU: CauSongNgu[] = [
  { a: 1, b: 3, en: 'Docker packages your application.', vi: 'Docker đóng gói ứng dụng của bạn.' },
  { a: 3.2, b: 6, en: 'Then you deploy it, and it is deployed everywhere.', vi: 'Sau đó bạn triển khai nó.' },
];
const TV = [{ tu: 'deploy', nghia: 'triển khai', ipa: 'dɪˈplɔɪ' }, { tu: 'package', nghia: 'đóng gói' }];

describe('từ vựng', () => {
  it('khớp dạng biến đổi + cụm nhiều từ', () => {
    expect(cungGoc('deployed', 'deploy')).toBe(true);
    expect(cungGoc('studies', 'study')).toBe(true);
    expect(cungGoc('making', 'make')).toBe(true);
    expect(cungGoc('running', 'run')).toBe(true);
    expect(cungGoc('deport', 'deploy')).toBe(false);
    expect(khopTuVung(['Open', 'a', 'pull', 'request.'], [{ tu: 'request', nghia: '' }, { tu: 'pull request', nghia: '' }])).toEqual([-1, -1, 1, 1]);
  });
  it('thêm từ trùng ⇒ cập nhật, nghĩa rỗng giữ nghĩa cũ', () => {
    const ds = themTuVung(themTuVung([], { tu: 'Deploy', nghia: 'triển khai' }), { tu: 'deploy', nghia: '', ipa: 'dɪˈplɔɪ' });
    expect(ds).toEqual([{ tu: 'deploy', nghia: 'triển khai', ipa: 'dɪˈplɔɪ' }]);
  });
  it('chuẩn hoá bỏ rác, gạch IPA, trùng', () => {
    const h = chuanHoaHocAnh({ cau: [{ a: 1, b: 0.5, en: 'x' }, { a: 0, b: 1, en: 'Hi', vi: 'Chào' }], tuVung: [{ tu: 'hi', ipa: '/haɪ/' }, { tu: 'HI' }, { tu: '' }], kieu: { coEn: 999, mauVi: 'red' } });
    expect(h.cau).toEqual([{ a: 0, b: 1, en: 'Hi', vi: 'Chào' }]);
    expect(h.tuVung).toEqual([{ tu: 'hi', nghia: '', ipa: 'haɪ' }]);
    expect(h.kieu.coEn).toBe(140);
    expect(h.kieu.mauVi).toBe(KIEU_SONG_NGU_MAC_DINH.mauVi);
    expect(chuanHoaHocAnh(null)).toEqual(hocAnhMoi());
  });
  it('đồng bộ câu giữ bản dịch câu không đổi', () => {
    const moi = dongBoCau(CAU, [{ a: 1.1, b: 3, en: 'Docker packages your application' }, { a: 3.2, b: 6, en: 'Something new.' }]);
    expect(moi.map((c) => c.vi)).toEqual(['Docker đóng gói ứng dụng của bạn.', '']);
  });
});

describe('lớp song ngữ', () => {
  it('EN + VI riêng kiểu, từ vựng tô màu, thẻ từ đúng lúc nói (lần đầu)', () => {
    const tu = [
      { a: 1, b: 1.4, w: 'Docker' }, { a: 1.4, b: 2, w: 'packages' }, { a: 2, b: 2.3, w: 'your' }, { a: 2.3, b: 3, w: 'application.' },
      { a: 3.2, b: 3.5, w: 'Then' }, { a: 3.5, b: 3.7, w: 'you' }, { a: 3.7, b: 4.1, w: 'deploy' }, { a: 4.1, b: 4.3, w: 'it,' }, { a: 5, b: 5.5, w: 'deployed' },
    ];
    const r = lenhSongNgu({ cau: CAU, tu, tuVung: TV, kieu: KIEU_SONG_NGU_MAC_DINH, tiLe: 16 / 9 });
    expect(r.soCau).toBe(2);
    expect(r.lop.map((x) => x.ten)).toEqual(['Song ngữ EN 1', 'Song ngữ VI 1', 'Song ngữ EN 2', 'Song ngữ VI 2', 'Từ mới 1', 'Từ mới 2']);
    const en1 = r.lop[0].lenh as unknown as { kieu: { co: number; y: number; chuDong: { mauTu: string[] } } };
    const vi1 = r.lop[1].lenh as unknown as { kieu: { co: number; y: number } };
    expect(en1.kieu.co).toBe(50);
    expect(vi1.kieu.co).toBe(38);
    expect(en1.kieu.y).toBeLessThan(vi1.kieu.y);
    expect(en1.kieu.chuDong.mauTu).toEqual(['#ffffff', '#ffe14d', '#ffffff', '#ffffff']);
    const the = r.lop.filter((x) => x.ten.startsWith('Từ mới')).map((x) => x.lenh as unknown as { noiDung: string; batDau: number });
    expect(the.map((x) => x.batDau)).toEqual([1.4, 3.7]);
    expect(the[1].noiDung).toBe('deploy  /dɪˈplɔɪ/\ntriển khai');
    // Áp được thật vào dự án.
    let d = duAnMoi(10);
    for (const l of r.lop) d = apDung(d, l.lenh).duAn;
    expect(d.lop).toHaveLength(6);
    expect((d.lop[0] as { chuDong?: { mauTu: string[] } }).chuDong?.mauTu).toHaveLength(4);
    // Câu dài (> 12 từ) vẫn giữ đủ màu từng từ sau chuẩn hoá (trần mauTu 80).
    const dai = lenhSongNgu({ cau: [{ a: 0, b: 5, en: `${'one two three four five six seven eight nine ten eleven twelve thirteen '.repeat(1)}we deploy now`, vi: '' }], tu: [], tuVung: TV, kieu: KIEU_SONG_NGU_MAC_DINH, tiLe: 16 / 9 });
    const d2 = apDung(duAnMoi(10), dai.lop[0].lenh).duAn;
    expect((d2.lop[0] as { chuDong?: { mauTu: string[] } }).chuDong?.mauTu[14]).toBe('#ffe14d');
  });
  it('khung dọc: dòng Việt chừa vùng nút TikTok, câu dài ngắt dòng', () => {
    const r = lenhSongNgu({ cau: [{ a: 0, b: 2, en: 'This is a rather long English sentence that must wrap onto two lines', vi: '' }], tu: [], tuVung: [], kieu: { ...KIEU_SONG_NGU_MAC_DINH, the: 'tat' }, tiLe: 9 / 16 });
    const l = r.lop[0].lenh as unknown as { noiDung: string; kieu: { y: number } };
    expect(l.noiDung.split('\n').length).toBe(2);
    expect(l.kieu.y).toBeLessThan(0.8);
    expect(ngatDong('a b c d e f', 3, 2)).toBe('a b\nc d e f');
  });
});

describe('xuất tệp', () => {
  it('srt / vtt song ngữ', () => {
    expect(xuatPhuDeSongNgu(CAU, 'srt')).toBe('1\n00:00:01,000 --> 00:00:03,000\nDocker packages your application.\nDocker đóng gói ứng dụng của bạn.\n\n2\n00:00:03,200 --> 00:00:06,000\nThen you deploy it, and it is deployed everywhere.\nSau đó bạn triển khai nó.\n');
    expect(xuatPhuDeSongNgu(CAU, 'vtt', 'vi').startsWith('WEBVTT\n\n00:00:01.000 --> 00:00:03.000\nDocker đóng gói')).toBe(true);
  });
  it('CSV (BOM, trích dấu phẩy) và Anki TSV (HTML, tô đậm từ)', () => {
    const c = xuatTuVung(TV, CAU, 'csv');
    expect(c.startsWith('﻿Từ,IPA,Nghĩa')).toBe(true);
    expect(c).toContain('deploy,/dɪˈplɔɪ/,triển khai,"Then you deploy it, and it is deployed everywhere.",Sau đó bạn triển khai nó.,0:03.2');
    const a = xuatTuVung(TV, CAU, 'anki');
    expect(a.split('\n')[0]).toBe('#separator:tab');
    expect(a).toContain('package\t\tđóng gói\tDocker <b>packages</b> your application.\t');
    expect(xuatTuVung([{ tu: 'container', nghia: 'x' }], [{ a: 1, b: 2, en: 'Run a container.', vi: 'Chạy.' }], 'anki')).toContain('Run a <b>container</b>.\tChạy.');
  });
});

describe('né lớp khác ở nửa dưới', () => {
  it('lower third 3–7 s ⇒ câu trong khoảng đó đẩy lên trên mép lower third; câu ngoài khoảng giữ chỗ cũ', () => {
    const lop = [
      { ten: 'Brand · Lower third · tấm lót', loai: 'hinh', batDau: 3, ketThuc: 7, y: 0.8, cao: 0.13 },
      { ten: 'Brand · Nền mờ', loai: 'hinh', batDau: 0, ketThuc: 2, y: 0.5, cao: 1.02 },
      { ten: 'Brand · Intro · tên', loai: 'chu', batDau: 0, ketThuc: 2, y: 0.602, co: 40, noiDung: 'Cường' },
      { ten: 'Song ngữ EN 1', loai: 'chu', batDau: 3, ketThuc: 5, y: 0.85, co: 50, noiDung: 'x' },
    ];
    const vc = vatCanDuoi(lop, 16 / 9);
    expect(vc).toHaveLength(1);
    expect(vc[0].tren).toBeCloseTo(0.735, 6);
    const r = lenhSongNgu({ cau: [{ a: 1, b: 3.1, en: 'One.', vi: 'Một.' }, { a: 4, b: 5, en: 'Two.', vi: 'Hai.' }], tu: [], tuVung: [], kieu: KIEU_SONG_NGU_MAC_DINH, tiLe: 16 / 9, vatCan: vc });
    const y = (ten: string) => ((r.lop.find((l) => l.ten === ten)!.lenh as unknown as { kieu: { y: number } }).kieu.y);
    expect(y('Song ngữ VI 1')).toBeGreaterThan(0.85);
    expect(y('Song ngữ VI 2')).toBeLessThan(0.72);
    expect(y('Song ngữ EN 2')).toBeLessThan(y('Song ngữ VI 2'));
  });
});

