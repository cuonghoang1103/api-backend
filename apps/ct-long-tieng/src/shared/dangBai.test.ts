import { describe, expect, it } from 'vitest';
import {
  bamNenTang, canMayBat, chonChienLuoc, chuanHoaHangDang, cheBiMat, chuyen, denLuot, docKetQuaAi, duyetBai, duyetDangNgay,
  kiemDuocDang, kiemGiongThuongHieu, laShorts, promptVietNhap, suaBai, taoBai, taoPlistDangBai, trangThaiBai, xepLichHangNgay,
  LUAT_GIONG, type BaiDang,
} from './dangBai';

const NOW = new Date(2026, 11, 15, 10, 0, 0).getTime();
const PHUT = 60_000;

function baiMau(): BaiDang {
  let b = taoBai({ id: 'bai-1', mucId: 'N thử 1', tep: 'a [TikTok].mp4', rong: 1080, cao: 1920, thoiLuong: 40 }, NOW);
  b = suaBai(b, {
    gioDang: NOW + 3 * 60 * PHUT,
    nenTang: {
      youtube: { noiDung: { tieuDe: 'Docker là gì', moTa: 'Mình giải thích Docker.', hashtag: ['docker'] } },
      facebook: { noiDung: { tieuDe: 'Docker', moTa: 'Mình kể về Docker.' } },
      instagram: { noiDung: { moTa: 'Docker trong 40 giây', hashtag: ['docker', 'devops'] } },
      tiktok: { noiDung: { moTa: 'Docker nè' } },
      cuongthai: { noiDung: { tieuDe: 'Docker', moTa: 'Ghi chú Docker.' } },
    },
  }, NOW).bai;
  return b;
}

describe('chuyển trạng thái', () => {
  it('bài mới: chờ duyệt, chưa đăng được', () => {
    const b = baiMau();
    expect(trangThaiBai(b)).toBe('cho-duyet');
    for (const nt of ['youtube', 'instagram', 'cuongthai'] as const) expect(kiemDuocDang(b, nt)).toMatch(/CHƯA được duyệt/);
  });
  it('duyệt ⇒ đã duyệt + được đăng; sửa chữ ⇒ về chờ duyệt, cổng từ chối', () => {
    const { bai, loi } = duyetBai(baiMau(), NOW);
    expect(loi).toEqual([]);
    expect(bai.nenTang.youtube.trangThai).toBe('da-duyet');
    expect(kiemDuocDang(bai, 'youtube')).toBeNull();
    const s = suaBai(bai, { nenTang: { tiktok: { noiDung: { moTa: 'khác' } } } }, NOW + 1);
    expect(s.veChoDuyet).toBe(true);
    for (const nt of ['youtube', 'facebook', 'instagram', 'tiktok', 'cuongthai'] as const) {
      expect(s.bai.nenTang[nt].trangThai).toBe('cho-duyet');
      expect(kiemDuocDang(s.bai, nt)).not.toBeNull();
    }
  });
  it('sửa thẳng dữ liệu (lách suaBai) ⇒ băm lệch ⇒ cổng vẫn từ chối', () => {
    const { bai } = duyetBai(baiMau(), NOW);
    const lach: BaiDang = { ...bai, nenTang: { ...bai.nenTang, youtube: { ...bai.nenTang.youtube, noiDung: { ...bai.nenTang.youtube.noiDung, tieuDe: 'Bị đổi' } } } };
    expect(kiemDuocDang(lach, 'youtube')).toMatch(/đã đổi sau khi duyệt/);
    const doiGio: BaiDang = { ...bai, gioDang: bai.gioDang! + PHUT };
    expect(kiemDuocDang(doiGio, 'instagram')).toMatch(/đã đổi/);
  });
  it('trạng thái giả "đã duyệt" mà không có dấu duyệt ⇒ từ chối', () => {
    const b = baiMau();
    const gia: BaiDang = { ...b, nenTang: { ...b.nenTang, youtube: { ...b.nenTang.youtube, trangThai: 'da-duyet' } } };
    expect(kiemDuocDang(gia, 'youtube')).toMatch(/CHƯA/);
    const gia2: BaiDang = { ...b, nenTang: { ...b.nenTang, youtube: { ...b.nenTang.youtube, trangThai: 'da-duyet', duyet: { luc: NOW, bam: 'abc' } } } };
    expect(kiemDuocDang(gia2, 'youtube')).toMatch(/đã đổi/);
  });
  it('bảng chuyển cứng: đã đăng không đi đâu; chờ duyệt không nhảy thẳng sang đang đăng', () => {
    const b = baiMau();
    expect(() => chuyen(b.nenTang.youtube, 'dang-dang', NOW)).toThrow();
    const { bai } = duyetBai(b, NOW);
    const p = chuyen(chuyen(bai.nenTang.youtube, 'dang-dang', NOW), 'da-dang', NOW, { link: 'https://youtu.be/x' });
    expect(p.link).toBe('https://youtu.be/x');
    expect(() => chuyen(p, 'dang-dang', NOW)).toThrow();
    const l = chuyen(chuyen(bai.nenTang.instagram, 'dang-dang', NOW), 'loi', NOW, { loi: '429' });
    expect(l.soLanThu).toBe(1);
  });
  it('đã đẩy lên nền tảng ⇒ không đổi giờ / sửa nền tảng đó được', () => {
    const { bai } = duyetBai(baiMau(), NOW);
    bai.nenTang.youtube = chuyen(chuyen(bai.nenTang.youtube, 'dang-dang', NOW), 'da-len-lich', NOW, { maTuXa: 'v1' });
    expect(suaBai(bai, { gioDang: NOW }, NOW).loi).toMatch(/Đã đẩy/);
    expect(suaBai(bai, { nenTang: { youtube: { noiDung: { tieuDe: 'mới' } } } }, NOW).loi).toMatch(/đã được đẩy/);
    const ok = suaBai(bai, { nenTang: { instagram: { noiDung: { moTa: 'mới' } } } }, NOW);
    expect(ok.loi).toBeUndefined();
    expect(ok.bai.nenTang.youtube.trangThai).toBe('da-len-lich');
    expect(ok.bai.nenTang.instagram.trangThai).toBe('cho-duyet');
  });
  it('duyệt chặn khi thiếu giờ / thiếu tiêu đề YouTube', () => {
    const b = taoBai({ id: 'bai-2', mucId: 'm', tep: 'x.mp4' }, NOW);
    const r = duyetBai(b, NOW);
    expect(r.loi.join(' ')).toMatch(/Chưa xếp giờ/);
    expect(r.loi.join(' ')).toMatch(/YouTube: thiếu tiêu đề/);
    expect(r.bai.nenTang.youtube.duyet).toBeNull();
  });
  it('tự đăng ngay: giờ = bây giờ, duyệt luôn, chiến lược đăng ngay', () => {
    const r = duyetDangNgay(baiMau(), NOW);
    expect(r.loi).toEqual([]);
    expect(r.bai.gioDang).toBe(NOW);
    expect(r.bai.cheDo).toBe('ngay');
    expect(kiemDuocDang(r.bai, 'instagram')).toBeNull();
    expect(denLuot(r.bai, 'instagram', NOW)).toBe(true);
  });
  it('chuẩn hoá: "đang đăng" lúc tắt app ⇒ lỗi tạm, dấu duyệt giữ nguyên', () => {
    const { bai } = duyetBai(baiMau(), NOW);
    bai.nenTang.tiktok = chuyen(bai.nenTang.tiktok, 'dang-dang', NOW);
    const [x] = chuanHoaHangDang(JSON.parse(JSON.stringify([bai])));
    expect(x.nenTang.tiktok.trangThai).toBe('loi');
    expect(kiemDuocDang(x, 'tiktok')).toBeNull();
    expect(bamNenTang(x, 'youtube')).toBe(bamNenTang(bai, 'youtube'));
  });
});

describe('chiến lược theo nền tảng', () => {
  it('YouTube publishAt khi còn ≥ 15 phút, Facebook 10 phút–30 ngày, IG/TikTok/cuongthai máy đăng', () => {
    expect(chonChienLuoc('youtube', NOW + 3600_000, NOW)).toBe('lich-nen-tang');
    expect(chonChienLuoc('youtube', NOW + 5 * PHUT, NOW)).toBe('dang-ngay');
    expect(chonChienLuoc('facebook', NOW + 3600_000, NOW)).toBe('lich-nen-tang');
    expect(chonChienLuoc('facebook', NOW + 40 * 24 * 3600_000, NOW)).toBe('may-dang');
    expect(chonChienLuoc('instagram', NOW + 3600_000, NOW)).toBe('may-dang');
    expect(chonChienLuoc('tiktok', NOW - 1, NOW)).toBe('dang-ngay');
    expect(chonChienLuoc('cuongthai', NOW + 3600_000, NOW)).toBe('may-dang');
  });
  it('đến lượt: YouTube tải lên ngay khi duyệt, IG chờ tới giờ; cảnh báo cần Mac bật', () => {
    const { bai } = duyetBai(baiMau(), NOW);
    expect(denLuot(bai, 'youtube', NOW)).toBe(true);
    expect(denLuot(bai, 'instagram', NOW)).toBe(false);
    expect(denLuot(bai, 'instagram', bai.gioDang!)).toBe(true);
    const can = canMayBat([bai], NOW).map((x) => x.nt);
    expect(can).toEqual(expect.arrayContaining(['instagram', 'tiktok', 'cuongthai']));
    expect(can).not.toContain('youtube');
  });
  it('Shorts = dọc ≤ 3 phút', () => {
    expect(laShorts(1080, 1920, 59)).toBe(true);
    expect(laShorts(1080, 1920, 200)).toBe(false);
    expect(laShorts(1920, 1080, 30)).toBe(false);
  });
});

describe('lịch hằng ngày', () => {
  it('mỗi ngày 1 bài lúc 19:30, bỏ ngày đã có bài', () => {
    const daCo = new Date(2026, 11, 16, 19, 30).getTime();
    const r = xepLichHangNgay(['a', 'b', 'c'], { gio: 19, phut: 30, ngayDaCo: [daCo] }, NOW);
    expect(new Date(r.a).getDate()).toBe(15);
    expect(new Date(r.b).getDate()).toBe(17);
    expect(new Date(r.c).getDate()).toBe(18);
    expect(new Date(r.a).getHours()).toBe(19);
    expect(new Date(r.a).getMinutes()).toBe(30);
  });
  it('quá giờ hôm nay ⇒ bắt đầu từ mai', () => {
    const r = xepLichHangNgay(['a'], { gio: 9, phut: 0 }, NOW);
    expect(new Date(r.a).getDate()).toBe(16);
  });
});

describe('giọng thương hiệu + AI', () => {
  it('bắt khoe số liệu, mục tiêu cá nhân, xưng tôi', () => {
    expect(kiemGiongThuongHieu('Kênh đã có 10k người theo dõi')).toHaveLength(1);
    expect(kiemGiongThuongHieu('Hơn 120 khoá học miễn phí')).toHaveLength(1);
    expect(kiemGiongThuongHieu('Mình học để ra trường và xin việc OJT')).toHaveLength(1);
    expect(kiemGiongThuongHieu('Hôm nay tôi chỉ bạn Docker')).toHaveLength(1);
    expect(kiemGiongThuongHieu('Mình giải thích Docker volume trong 40 giây, xem tới cuối nhé')).toEqual([]);
  });
  it('prompt chứa đủ luật giọng; đọc JSON model trả (kèm ```), cắt giới hạn', () => {
    const p = promptVietNhap({ kenh: 'K', nguoi: 'C', tenVideo: 'Docker', thoiLuong: 40, doc: true, shorts: true, transcript: 'xin chào', nenTang: ['youtube', 'tiktok'] });
    for (const l of LUAT_GIONG) expect(p).toContain(l);
    const r = docKetQuaAi('Đây:\n```json\n{"youtube":{"tieuDe":"Docker <nhanh>","moTa":"a","hashtag":["docker","Docker","dev ops"]},"tiktok":{"moTa":"b","hashtag":["x"]}}\n```', ['youtube', 'tiktok']);
    expect(r?.youtube?.tieuDe).toBe('Docker nhanh');
    expect(r?.youtube?.hashtag).toEqual(['#docker', '#devops']);
    expect(r?.tiktok?.moTa).toBe('b');
    expect(docKetQuaAi('không có json', ['youtube'])).toBeNull();
  });
});

describe('bí mật + launchd', () => {
  it('che token trong log', () => {
    const s = cheBiMat('POST /token code=4/abc&code_verifier=xyz {"access_token":"ya29.SECRET","refresh_token":"1//r"} Authorization: Bearer EAABsecretsecretsecretsecret');
    for (const bi of ['4/abc', 'xyz', 'ya29.SECRET', '1//r', 'EAABsecret']) expect(s).not.toContain(bi);
  });
  it('plist: StartInterval + RunAtLoad (đăng bù khi Mac mở lại), escape XML', () => {
    const p = taoPlistDangBai({ nhan: 'x.y', lenh: ['/A&B/app', '--dang-bai'], nhatKy: '/tmp/l' });
    expect(p).toContain('<key>StartInterval</key><integer>600</integer>');
    expect(p).toContain('<key>RunAtLoad</key><true/>');
    expect(p).toContain('/A&amp;B/app');
  });
});
