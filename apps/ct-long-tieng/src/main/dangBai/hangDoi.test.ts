import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { KhoBiMat, type MaHoa } from './biMat';
import { HangDang } from './hangDoi';
import { HANH_DONG_MCP, xuLyMcpDangBai } from './mcp';
import { LoiNenTang, type ViecDang } from './nenTang';

const T0 = new Date(2026, 11, 15, 10, 0).getTime();
let now = T0;
let goi: ViecDang[] = [];
let loiLanDau: LoiNenTang | null = null;
let thu: string;

function taoHang(): HangDang {
  return new HangDang({
    thuMuc: thu, now: () => now,
    tepCua: async () => ({ p: '/khong/co.mp4', co: 1000 }),
    anhCua: () => null,
    dang: async (v) => {
      if (loiLanDau) { const e = loiLanDau; loiLanDau = null; throw e; }
      goi.push(v);
      return { maTuXa: `${v.nt}-1`, link: `https://vd.test/${v.nt}`, daLenLich: v.chienLuoc === 'lich-nen-tang' };
    },
  });
}

async function baiDayDu(h: HangDang): Promise<string> {
  const { them } = await h.them([{ mucId: 'N thử 1', tep: 'a [TikTok].mp4', rong: 1080, cao: 1920, thoiLuong: 30 }]);
  const id = them[0].id;
  await h.sua(id, {
    gioDang: T0 + 3 * 3600_000,
    nenTang: {
      youtube: { noiDung: { tieuDe: 'Docker', moTa: 'Mình nói về Docker.' } },
      facebook: { noiDung: { tieuDe: 'Docker', moTa: 'Docker.' } },
      instagram: { noiDung: { moTa: 'Docker.' } }, tiktok: { noiDung: { moTa: 'Docker.' } }, cuongthai: { noiDung: { moTa: 'Docker.' } },
    },
  });
  return id;
}

beforeEach(() => { thu = fs.mkdtempSync(path.join(os.tmpdir(), 'n-hang-')); now = T0; goi = []; loiLanDau = null; });

describe('hàng đợi: chặn bài chưa duyệt', () => {
  it('dangMot (gọi thẳng từ main) từ chối bài chưa duyệt — cổng nền tảng không bị gọi', async () => {
    const h = taoHang();
    const id = await baiDayDu(h);
    for (const nt of ['youtube', 'facebook', 'instagram', 'tiktok', 'cuongthai'] as const) await expect(h.dangMot(id, nt)).rejects.toThrow(/CHƯA được duyệt/);
    await h.chay();
    expect(goi).toHaveLength(0);
  });
  it('duyệt không có thao tác thật / không có phiếu ⇒ từ chối', async () => {
    const h = taoHang();
    const id = await baiDayDu(h);
    const p = h.moPhieu([id]);
    await expect(h.duyet(p.ma, [id], false)).rejects.toThrow(/thao tác|cú bấm/);
    await expect(h.duyet('phieu-gia', [id], true)).rejects.toThrow(/Phiếu/);
    await expect(h.dangNgay(p.ma, id, false)).rejects.toThrow();
    expect(goi).toHaveLength(0);
  });
  it('nội dung đổi sau khi mở màn duyệt (agent sửa giữa chừng) ⇒ bài đó bị từ chối', async () => {
    const h = taoHang();
    const id = await baiDayDu(h);
    const p = h.moPhieu([id]);
    await h.sua(id, { nenTang: { tiktok: { noiDung: { moTa: 'đổi lén' } } } }, 'ai');
    const r = await h.duyet(p.ma, [id], true);
    expect(r.daDuyet).toEqual([]);
    expect(r.tuChoi[0].loi).toMatch(/đã đổi/);
  });
  it('duyệt lô ⇒ YouTube/FB tải lên ngay (lịch nền tảng), IG/TikTok/cuongthai chờ tới giờ; sửa sau duyệt ⇒ về chờ duyệt', async () => {
    const h = taoHang();
    const id = await baiDayDu(h);
    const p = h.moPhieu([id]);
    expect((await h.duyet(p.ma, [id], true)).daDuyet).toEqual([id]);
    await h.chay();
    expect(goi.map((v) => v.nt).sort()).toEqual(['facebook', 'youtube']);
    expect(h.lay(id)!.nenTang.youtube.trangThai).toBe('da-len-lich');
    expect(h.lay(id)!.nenTang.instagram.trangThai).toBe('da-duyet');
    const s = await h.sua(id, { nenTang: { instagram: { noiDung: { moTa: 'sửa' } } } });
    expect(s.veChoDuyet).toBe(true);
    expect(h.lay(id)!.nenTang.instagram.trangThai).toBe('cho-duyet');
    now = T0 + 4 * 3600_000;
    await h.chay();
    expect(goi.map((v) => v.nt)).not.toContain('instagram');
    expect(h.lay(id)!.nenTang.youtube.trangThai).toBe('da-dang');
  });
  it('tự đăng ngay = duyệt bằng cú bấm người ⇒ đăng hết các nền tảng bật', async () => {
    const h = taoHang();
    const id = await baiDayDu(h);
    const p = h.moPhieu([id]);
    expect((await h.dangNgay(p.ma, id, true)).ok).toBe(true);
    await h.chay();
    expect(goi.map((v) => v.nt).sort()).toEqual(['cuongthai', 'facebook', 'instagram', 'tiktok', 'youtube']);
    expect(goi.every((v) => v.chienLuoc === 'dang-ngay')).toBe(true);
  });
  it('429 ⇒ lỗi + lùi, tới giờ thử lại thì đăng được', async () => {
    const h = taoHang();
    const id = await baiDayDu(h);
    const p = h.moPhieu([id]);
    await h.dangNgay(p.ma, id, true);
    loiLanDau = new LoiNenTang('quá hạn mức (429)', true, 60_000);
    await h.chay();
    const loi = Object.values(h.lay(id)!.nenTang).find((x) => x.trangThai === 'loi');
    expect(loi?.loi).toMatch(/429/);
    expect(loi?.thuLaiSau).toBeGreaterThan(now);
    now += 2 * 60_000;
    await h.chay();
    expect(goi).toHaveLength(5);
  });
});

describe('MCP hang_dang_bai: không có đường duyệt / đăng', () => {
  it('chỉ xem / them / sua; duyet, dang, dang_ngay bị từ chối; schema JSON không có hành động đó', async () => {
    expect([...HANH_DONG_MCP]).toEqual(['xem', 'them', 'sua']);
    const h = taoHang();
    const id = await baiDayDu(h);
    for (const hd of ['duyet', 'dang', 'dang_ngay', 'approve', 'publish']) {
      const r = await xuLyMcpDangBai({ hanhDong: hd, id }, { hang: h, dsBanXuat: async () => [] });
      expect(r.loi).toBeTruthy();
    }
    expect(h.lay(id)!.nenTang.youtube.duyet).toBeNull();
    const schema = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../resources/mcp/cong-cu/dang-bai.json'), 'utf8')) as Array<{ name: string; inputSchema: { properties: { hanhDong: { enum: string[] } } } }>;
    expect(schema.map((x) => x.name)).toEqual(['hang_dang_bai']);
    expect(schema[0].inputSchema.properties.hanhDong.enum).toEqual(['xem', 'them', 'sua']);
  });
  it('them theo truy vấn: lọc từ khoá, mới xuất trước, giới hạn; sửa nháp ⇒ chờ duyệt', async () => {
    const h = taoHang();
    const ds = [
      { mucId: 'Docker 1', tieuDe: 'Docker volume', tep: 'a.mp4', luc: T0 - 1000 },
      { mucId: 'Docker 2', tieuDe: 'Docker network', tep: 'b.mp4', luc: T0 - 10 },
      { mucId: 'Bánh', tieuDe: 'Làm bánh', tep: 'c.mp4', luc: T0 },
      { mucId: 'Docker 3', tieuDe: 'Docker compose', tep: 'd.mp4', luc: T0 - 5 },
    ];
    const r = await xuLyMcpDangBai({ hanhDong: 'them', tim: 'docker', gioiHan: 2 }, { hang: h, dsBanXuat: async () => ds });
    expect((r.ketQua as { daThem: Array<{ tep: string }> }).daThem.map((x) => x.tep)).toEqual(['d.mp4', 'b.mp4']);
    // Cả cụm khớp nguyên văn ⇒ chỉ những mục đó (không kéo theo mọi tên có chữ "n").
    const ds2 = [{ mucId: 'N thử Clip', tieuDe: 'N thử Clip', tep: 'n.mp4', luc: T0 }, { mucId: 'Thử nói', tieuDe: 'Thử nói', tep: 'x.mp4', luc: T0 + 5 }];
    const r2 = await xuLyMcpDangBai({ hanhDong: 'them', tim: 'N thử' }, { hang: taoHang(), dsBanXuat: async () => ds2 });
    expect((r2.ketQua as { daThem: Array<{ tep: string }> }).daThem.map((x) => x.tep)).toEqual(['n.mp4']);
    const id = h.danhSach()[0].id;
    const s = await xuLyMcpDangBai({ hanhDong: 'sua', id, nenTang: { youtube: { tieuDe: 'Docker Compose' } } }, { hang: h, dsBanXuat: async () => ds });
    expect(s.loi).toBeUndefined();
    expect(h.lay(id)!.nenTang.youtube.trangThai).toBe('cho-duyet');
  });
});

describe('không lộ token', () => {
  const maHoa: MaHoa = { coDuoc: () => true, ma: (s) => Buffer.from(s.split('').reverse().join('') + '|enc'), giai: (b) => b.toString().replace(/\|enc$/, '').split('').reverse().join('') };
  it('tệp trên đĩa không chứa token thô; tomTat (thứ sang renderer) không có token / secret', async () => {
    const kho = new KhoBiMat(thu, maHoa);
    await kho.ghi('google', { clientId: 'cid.apps', clientSecret: 'GOCSPX-bimat', accessToken: 'ya29.TOKEN-THO', refreshToken: '1//REFRESH-THO', ten: 'Kênh thử' });
    const tho = fs.readFileSync(path.join(thu, 'bi-mat-google.bin')).toString();
    for (const bi of ['ya29.TOKEN-THO', '1//REFRESH-THO', 'GOCSPX-bimat']) expect(tho).not.toContain(bi);
    const tt = JSON.stringify(kho.tomTat('google'));
    for (const bi of ['ya29', 'REFRESH', 'GOCSPX', 'cid.apps']) expect(tt).not.toContain(bi);
    expect(kho.tomTat('google')).toMatchObject({ ketNoi: true, ten: 'Kênh thử', coUngDung: true });
    expect(new KhoBiMat(thu, maHoa).doc('google').accessToken).toBe('ya29.TOKEN-THO');
    await kho.ngat('google');
    expect(kho.tomTat('google')).toMatchObject({ ketNoi: false, coUngDung: true });
  });
  it('hang.json không chứa token; lỗi nền tảng đã che bí mật', async () => {
    const h = taoHang();
    const id = await baiDayDu(h);
    const p = h.moPhieu([id]);
    await h.dangNgay(p.ma, id, true);
    loiLanDau = new LoiNenTang('YouTube: HTTP 401 {"access_token":"ya29.LOT"} Bearer ya29.LOT2', false);
    await h.chay();
    const tho = fs.readFileSync(path.join(thu, 'hang.json'), 'utf8');
    expect(tho).not.toContain('ya29.LOT');
  });
});

describe('hẹn giờ', () => {
  it('lượt chạy KHÔNG có việc không khoá các lượt sau (lỗi thật 15/12: dangChay kẹt ở một promise đã xong)', async () => {
    const h = taoHang();
    await h.chay(); // hàng rỗng — trước đây finally chạy đồng bộ rồi mới gán dangChay ⇒ kẹt vĩnh viễn
    await h.chay();
    const id = await baiDayDu(h);
    const p = h.moPhieu([id]);
    await h.duyet(p.ma, [id], true);
    await h.chay();
    expect(goi.map((v) => v.nt).sort()).toEqual(['facebook', 'youtube']);
  });
});
