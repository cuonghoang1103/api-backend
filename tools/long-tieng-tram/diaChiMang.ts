/**
 * Phân loại địa chỉ mạng để chặn SSRF (22/12/2026): link người dùng gửi không được dẫn máy chủ / trạm vào mạng nội bộ.
 *
 * ⚠️ HAI BẢN GIỐNG HỆT NHAU, sửa thì chép cả hai (test `diaChiMang.test.ts` so từng byte):
 *   src/utils/diaChiMang.ts  ·  tools/long-tieng-tram/diaChiMang.ts   (trạm được rsync riêng thư mục, không với tới src/)
 * Chỉ dùng thư viện có sẵn của Node, và chỉ cú pháp TypeScript XOÁ ĐƯỢC (không enum, không tham số-thuộc tính): trạm gỡ
 * kiểu tệp này rồi gửi sang máy GPU chạy bằng `node` trần.
 */
import dns from 'node:dns/promises';
import net from 'node:net';

const V4_CHAN: Array<[string, number]> = [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24],
  ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
];
/** Trong 2000::/3 (unicast toàn cầu) vẫn có dải dành riêng: IETF + Teredo, tài liệu. Ngoài 2000::/3 thì chặn hết. */
const V6_CHAN: Array<[string, number]> = [['2001::', 23], ['2001:db8::', 32], ['3fff::', 20]];

// Hai danh sách RIÊNG: BlockList của Node quy IPv4 về ::ffff:… khi so, trộn chung thì luật IPv6 rộng nuốt cả IPv4.
const chanV4 = new net.BlockList();
for (const [m, n] of V4_CHAN) chanV4.addSubnet(m, n, 'ipv4');
const chanV6 = new net.BlockList();
for (const [m, n] of V6_CHAN) chanV6.addSubnet(m, n, 'ipv6');
const toanCauV6 = new net.BlockList();
toanCauV6.addSubnet('2000::', 3, 'ipv6');

/** 8 nhóm 16 bit của một IPv6 HỢP LỆ (mọi cách viết, kể cả đuôi chấm thập phân). */
function nhomV6(ip: string): number[] {
  const chuan = new URL(`http://[${ip}]/`).hostname.slice(1, -1); // WHATWG đưa về dạng hex rút gọn duy nhất
  const [dau = '', cuoi] = chuan.split('::');
  const so = (s: string) => (s ? s.split(':').map((x) => parseInt(x, 16)) : []);
  const a = so(dau);
  if (cuoi === undefined) return a;
  const b = so(cuoi);
  return [...a, ...new Array<number>(8 - a.length - b.length).fill(0), ...b];
}
const v4Tu = (cao: number, thap: number) => `${cao >> 8}.${cao & 255}.${thap >> 8}.${thap & 255}`;

/** true ⇔ KHÔNG phải địa chỉ công khai (nội bộ, dành riêng, hoặc không đọc được ⇒ coi như không an toàn). */
export function laIpNoiBo(ipTho: string): boolean {
  const ip = ipTho.replace(/^\[|\]$/g, '');
  const ho = net.isIP(ip);
  if (ho === 4) return chanV4.check(ip, 'ipv4');
  if (ho !== 6 || ip.includes('%')) return true; // có zone (%en0) ⇒ link-local
  const g = nhomV6(ip);
  if (g.length !== 8) return true;
  const dau0 = (n: number) => g.slice(0, n).every((x) => x === 0);
  if (dau0(5) && g[5] === 0xffff) return laIpNoiBo(v4Tu(g[6]!, g[7]!)); // ::ffff:a.b.c.d
  if (g[0] === 0x64 && g[1] === 0xff9b && g.slice(2, 6).every((x) => x === 0)) return laIpNoiBo(v4Tu(g[6]!, g[7]!)); // NAT64
  if (g[0] === 0x2002) return laIpNoiBo(v4Tu(g[1]!, g[2]!)); // 6to4
  return !toanCauV6.check(ip, 'ipv6') || chanV6.check(ip, 'ipv6');
}

/** Tên máy về dạng so sánh được: bỏ ngoặc IPv6, chữ thường, bỏ dấu chấm cuối. */
export const chuanTen = (ten: string) => ten.replace(/^\[|\]$/g, '').toLowerCase().replace(/(?<!\.)\.+$/, '');

export function laTenNoiBo(ten: string): boolean {
  const h = chuanTen(ten);
  return !h || h === 'localhost' || /\.(localhost|local|internal|home\.arpa)$/.test(h);
}

export type MaLoiDiaChi = 'URL' | 'NOI_BO' | 'KHONG_CO_TEN' | 'DNS_TAM';
export class LoiDiaChi extends Error {
  ma: MaLoiDiaChi;
  constructor(ma: MaLoiDiaChi, message: string) { super(message); this.name = 'LoiDiaChi'; this.ma = ma; }
}

export type PhanGiai = (ten: string) => Promise<Array<{ address: string }>>;
const phanGiaiHeThong: PhanGiai = (ten) => dns.lookup(ten, { all: true });

/**
 * Phân giải `ten` và trả MỌI địa chỉ, chỉ khi TẤT CẢ đều công khai (IPv4 trước, để nhiều kết nối của cùng một lượt tải đi
 * cùng một đường ra). Một địa chỉ nội bộ lẫn vào ⇒ từ chối cả tên. Ai nối mạng thì phải nối ĐÚNG địa chỉ trả về ở đây.
 */
export async function phanGiaiCongKhai(ten: string, o: { phanGiai?: PhanGiai; hanMs?: number } = {}): Promise<string[]> {
  const h = chuanTen(ten);
  if (laTenNoiBo(h)) throw new LoiDiaChi('NOI_BO', 'blocked internal host');
  if (net.isIP(h)) {
    if (laIpNoiBo(h)) throw new LoiDiaChi('NOI_BO', 'blocked private ip');
    return [h];
  }
  let ds: Array<{ address: string }>;
  let hen: NodeJS.Timeout | undefined;
  try {
    ds = await Promise.race([
      (o.phanGiai ?? phanGiaiHeThong)(h),
      new Promise<never>((_, hong) => { hen = setTimeout(() => hong(new Error('timeout')), o.hanMs ?? 10_000); }),
    ]);
  } catch (e) {
    const ma = (e as { code?: string }).code;
    throw new LoiDiaChi(ma === 'ENOTFOUND' || ma === 'ENODATA' ? 'KHONG_CO_TEN' : 'DNS_TAM', 'dns resolution failed');
  } finally {
    clearTimeout(hen);
  }
  if (ds.length === 0) throw new LoiDiaChi('KHONG_CO_TEN', 'no dns records');
  if (ds.some((d) => laIpNoiBo(d.address))) throw new LoiDiaChi('NOI_BO', 'host resolves to a private ip');
  const ip = ds.map((d) => d.address);
  return [...ip.filter((x) => net.isIPv4(x)), ...ip.filter((x) => !net.isIPv4(x))];
}

/** Link người dùng gửi: http/https, không kèm tài khoản, mọi địa chỉ công khai. KHÔNG gọi thử tới link. */
export async function kiemLinkCongKhai(link: string, o: { phanGiai?: PhanGiai; hanMs?: number } = {}): Promise<URL> {
  let u: URL;
  try { u = new URL(link); } catch { throw new LoiDiaChi('URL', 'invalid url'); }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new LoiDiaChi('URL', 'invalid protocol');
  if (u.username || u.password) throw new LoiDiaChi('URL', 'credentials in url');
  await phanGiaiCongKhai(u.hostname, o);
  return u;
}
