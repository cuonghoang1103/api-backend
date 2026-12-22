/** Chặn SSRF — phân loại địa chỉ + kiểm link. DNS giả, không ra mạng. npx tsx --test src/utils/diaChiMang.test.ts */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { kiemLinkCongKhai, laIpNoiBo, laTenNoiBo, phanGiaiCongKhai, type PhanGiai } from './diaChiMang.js';

const dnsGia = (bang: Record<string, string[]>): PhanGiai => async (ten) => {
  if (!bang[ten]) throw Object.assign(new Error('x'), { code: 'ENOTFOUND' });
  return bang[ten]!.map((address) => ({ address }));
};
const maCua = (p: Promise<unknown>) => p.then(() => 'OK', (e) => e.ma as string);

test('bản của trạm giống hệt bản backend', () => {
  const g = new URL('../../', import.meta.url);
  assert.equal(readFileSync(new URL('tools/long-tieng-tram/diaChiMang.ts', g), 'utf8'), readFileSync(new URL('src/utils/diaChiMang.ts', g), 'utf8'));
});

test('IPv4: đầu và cuối từng dải bị chặn, hai bên dải thì không', () => {
  for (const ip of ['0.0.0.0', '0.255.255.255', '10.0.0.1', '10.255.255.255', '100.64.0.0', '100.127.255.255', '127.0.0.1', '127.255.255.255', '169.254.169.254',
    '172.16.0.0', '172.31.255.255', '192.0.0.1', '192.0.2.1', '192.168.0.1', '192.168.255.255', '198.18.0.1', '198.19.255.255', '198.51.100.7', '203.0.113.9',
    '224.0.0.1', '239.255.255.255', '240.0.0.1', '255.255.255.255']) assert.equal(laIpNoiBo(ip), true, ip);
  for (const ip of ['1.1.1.1', '9.255.255.255', '11.0.0.0', '100.63.255.255', '100.128.0.0', '126.255.255.255', '128.0.0.0', '169.253.255.255', '169.255.0.0',
    '172.15.255.255', '172.32.0.0', '192.0.1.0', '192.167.255.255', '192.169.0.0', '198.17.255.255', '198.20.0.0', '203.0.112.255', '223.255.255.255']) assert.equal(laIpNoiBo(ip), false, ip);
});

test('IPv6: mọi dải nội bộ, mọi cách viết, kể cả nhúng IPv4', () => {
  for (const ip of ['::', '::1', '0:0:0:0:0:0:0:1', '0000:0000:0000:0000:0000:0000:0000:0001', '[::1]', 'fc00::1', 'fdff::1', 'fe80::1', 'fe90::1', 'febf::1', 'fe80::1%en0',
    'fec0::1', 'feff::1', 'ff02::1', 'FF05::2', '::ffff:127.0.0.1', '::FFFF:7f00:1', '0:0:0:0:0:ffff:10.0.0.1', '::ffff:a9fe:a9fe', '::127.0.0.1',
    '64:ff9b::127.0.0.1', '64:ff9b::a00:1', '64:ff9b:1::1', '2002:7f00:1::', '2002:c0a8:101::1', '2002:a00:1::1', '2001:db8::1', '2001::1', '100::1', '3fff::1', 'khong-phai-ip', '1.2.3']) {
    assert.equal(laIpNoiBo(ip), true, ip);
  }
  for (const ip of ['2606:4700:4700::1111', '2404:6800:4005:80c::200e', '2001:4860:4860::8888', '2001:ee0::1', '::ffff:8.8.8.8', '64:ff9b::808:808', '2002:808:808::1']) assert.equal(laIpNoiBo(ip), false, ip);
});

test('tên máy nội bộ', () => {
  for (const t of ['localhost', 'LOCALHOST', 'localhost.', 'localhost..', 'a.localhost', 'a.b.localhost.', 'nas.local', 'x.internal', 'router.home.arpa', '', '.']) assert.equal(laTenNoiBo(t), true, t);
  for (const t of ['localhost.com', 'notlocalhost', 'example.com.', 'local.example.com']) assert.equal(laTenNoiBo(t), false, t);
});

test('link: IP viết lạ, tên nội bộ, cổng, tài khoản, giao thức', async () => {
  const khongDuocGoi: PhanGiai = async (t) => { throw new Error(`không được tra DNS cho ${t}`); };
  for (const l of ['http://127.0.0.1/', 'http://2130706433/', 'http://0x7f000001/', 'http://0177.0.0.1/', 'http://127.1/', 'http://0x7f.0.0.1:8080/x', 'http://3232235777/', 'http://１２７.0.0.1/',
    'http://127.0.0.1./', 'http://localhost/', 'https://LocalHost.:3000/', 'http://a.localhost/', 'http://[::1]/', 'http://[::ffff:127.0.0.1]/', 'http://[::ffff:7f00:1]/', 'http://[fe90::1]/', 'http://169.254.169.254/latest']) {
    assert.equal(await maCua(kiemLinkCongKhai(l, { phanGiai: khongDuocGoi })), 'NOI_BO', l);
  }
  for (const l of ['ftp://example.com/', 'file:///etc/passwd', 'http://a:b@example.com/', 'http://a@example.com/', 'http://', 'khong']) assert.equal(await maCua(kiemLinkCongKhai(l, { phanGiai: khongDuocGoi })), 'URL', l);
});

test('tên miền: trỏ nội bộ / trộn / công khai / DNS lỗi', async () => {
  const phanGiai = dnsGia({ 'xau.test': ['192.168.1.1'], 'tron.test': ['93.184.216.34', '10.0.0.5'], 'tron6.test': ['93.184.216.34', '::ffff:10.0.0.5'], 'tot.test': ['2606:4700::1', '93.184.216.34'] });
  assert.equal(await maCua(kiemLinkCongKhai('https://xau.test/v', { phanGiai })), 'NOI_BO');
  assert.equal(await maCua(kiemLinkCongKhai('https://tron.test/v', { phanGiai })), 'NOI_BO');
  assert.equal(await maCua(kiemLinkCongKhai('https://tron6.test/v', { phanGiai })), 'NOI_BO');
  assert.equal(await maCua(kiemLinkCongKhai('https://tot.test./v?a=1', { phanGiai })), 'OK');
  assert.deepEqual(await phanGiaiCongKhai('tot.test', { phanGiai }), ['93.184.216.34', '2606:4700::1']);
  assert.equal(await maCua(kiemLinkCongKhai('https://khong-co.test/', { phanGiai })), 'KHONG_CO_TEN');
  assert.equal(await maCua(kiemLinkCongKhai('https://x.test/', { phanGiai: async () => { throw Object.assign(new Error(), { code: 'EAI_AGAIN' }); } })), 'DNS_TAM');
  assert.equal(await maCua(kiemLinkCongKhai('https://x.test/', { phanGiai: () => new Promise(() => {}), hanMs: 20 })), 'DNS_TAM');
});
