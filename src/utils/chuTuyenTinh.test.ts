import assert from 'node:assert/strict';
import test from 'node:test';
import { boCuoi, boHaiDau, boKhoiThe, boTrangCuoiDong, chuNgan, laEmail, RE_THE } from './chuTuyenTinh.js';
import { nhanh, ngauNhien } from './doNhanh.testkit.js';

test('cùng kết quả với regex cũ trên chuỗi ngẫu nhiên ngắn', () => {
  for (const s of ngauNhien(' .,;/ab@\n\t<>', 20_000)) {
    assert.equal(boCuoi(s, '.,;'), s.replace(/[.,;]+$/, '')); assert.equal(boCuoi(s, '/'), s.replace(/\/+$/, ''));
    assert.equal(boHaiDau(s, '.,'), s.replace(/^[.,]+|[.,]+$/g, ''));
    assert.equal(boTrangCuoiDong(s), s.replace(/[ \t]+\n/g, '\n'));
    assert.equal(laEmail(s), /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s));
  }
  for (const s of ngauNhien(['<script>', '<script a="1">', '</script>', '<STYLE>', '</style>', 'a', '<b>', ' '], 20_000)) {
    assert.equal(boKhoiThe(s, ['script', 'style']), s.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ''));
  }
});

test('RE_THE: thẻ thật như cũ, dấu bé hơn trong câu không nuốt chữ', () => {
  assert.equal('<p class="a">x</p><br/>'.replace(RE_THE, ''), 'x');
  assert.equal('nếu a < b thì <b>đúng</b>'.replace(RE_THE, ''), 'nếu a < b thì đúng');
});

test('chuNgan, laEmail: sai kiểu và quá dài', () => {
  for (const v of [undefined, null, 3, {}, ['a@b.c']]) { assert.equal(chuNgan(v, 5), ''); assert.equal(laEmail(v), false); }
  assert.equal(chuNgan('abcdef', 3), 'abc'); assert.equal(laEmail(`${'a'.repeat(250)}@b.c`), true); assert.equal(laEmail(`${'a'.repeat(251)}@b.c`), false);
});

test('chuỗi 5 triệu ký tự: dưới 200 ms mỗi hàm', () => {
  const N = 5_000_000;
  nhanh('boCuoi', () => boCuoi(`${'.'.repeat(N)}a`, '.')); nhanh('boTrangCuoiDong', () => boTrangCuoiDong(`${' '.repeat(N)}a\n`));
  nhanh('laEmail', () => laEmail(`a@${'.'.repeat(N)}`)); nhanh('RE_THE', () => '<'.repeat(N).replace(RE_THE, ''));
  nhanh('boKhoiThe', () => boKhoiThe('<script'.repeat(N / 10), ['script', 'style']));
});
