import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
// @ts-ignore: tệp .mjs thuần, không có khai báo kiểu
import * as ipa from './ipaEn.mjs';

const { docChuCai, doiMisaki, ghepCum, kiemIpa, soAmTiet, suaDoc, themDuoi } = ipa as any;
const GOC = path.join(process.cwd(), 'content', 'ctlanguage');
const bs = JSON.parse(fs.readFileSync(path.join(GOC, 'phien-am', 'en-bo-sung.json'), 'utf8'));
const kho = ['chu-de-tu', 'so-chuyen-nganh'].flatMap((d) => fs.readdirSync(path.join(GOC, d, 'en')).filter((f) => f.endsWith('.json')).map((f) => ({ tep: `${d}/en/${f}`, chu: fs.readFileSync(path.join(GOC, d, 'en', f), 'utf8') })));
const boDau = (s: string) => s.replace(/[ˈˌ]/g, '');

test('kiemIpa: bắt thiếu, thừa trọng âm và ký hiệu lạ', () => {
  for (const d of ['/kæt/', '/ˈteɪbl/', '/ˌdʒiː piː ˈjuː/', '/ˈlɪtl ˈbʌtn/', '/juːz/', '/ˌduːtiˈfriː/']) assert.deepEqual(kiemIpa(d), [], d);
  for (const d of ['kæt', '/teɪbl/', '/ˈteɪˈbl/', '/ˈteiʤl/', '/ˈsteɪʃən ˈ/', '/wɔːkɪŋ ʃuːz/', '//', '/ kæt/']) assert.notDeepEqual(kiemIpa(d), [], d);
  assert.deepEqual(['ˈsteɪʃn', 'faɪər', 'kəmˈpjuːtər', 'streŋθ', 'ˈlɪtl'].map(soAmTiet), [2, 2, 3, 1, 2]);
});

test('đổi ký hiệu nguồn, ghép đuôi, ghép cụm', () => {
  assert.equal(doiMisaki('kəmpjˈuɾəɹ'), 'kəmˈpjuːtər');
  assert.equal(doiMisaki('stˈAʃən'), 'ˈsteɪʃn');
  assert.equal(doiMisaki('kˈæt'), 'kæt');
  assert.equal(doiMisaki('ˈɛnʤən'), 'ˈendʒən');
  assert.equal(themDuoi('wɔːk', 'ing'), 'ˈwɔːkɪŋ');
  assert.equal(themDuoi('dɪʃ', 's'), 'ˈdɪʃɪz');
  assert.deepEqual([themDuoi('beɪk', 'ed'), themDuoi('ɡrɪl', 'ed'), themDuoi('test', 'ed')], ['beɪkt', 'ɡrɪld', 'ˈtestɪd']);
  assert.equal(docChuCai('GPU'), 'ˌdʒiː piː ˈjuː');
  const c = (s: [string, string][]) => ghepCum(s.map(([chu, i]) => ({ chu, ipa: i })));
  assert.equal(c([['all', 'ɔːl'], ['of', 'ʌv'], ['the', 'ðə'], ['above', 'əˈbʌv']]), 'ɔːl əv ði əˈbʌv');
  assert.equal(c([['equal', 'ˈiːkwəl'], ['to', 'tuː']]), 'ˈiːkwəl tuː');
});

test('tệp bổ sung: đúng định dạng, mỗi từ nhiều âm tiết đúng một trọng âm chính, không trùng', () => {
  assert.equal(new Set(bs.muc.map((x: any) => x.chu)).size, bs.muc.length);
  for (const x of bs.muc) {
    assert.deepEqual(kiemIpa(x.doc), [], x.chu);
    assert.ok(x.nguon.length && x.nguon.every((n: string) => ['vang', 'bac', 'duoi', 'chu-cai', 'kho'].includes(n)), x.chu);
    // Một từ viết liền hoặc có gạch nối mà nhiều âm tiết thì cả mục có đúng một trọng âm chính ("5S", "CI/CD" đọc thành nhiều từ).
    if (/^[A-Za-z'-]+$/.test(x.chu) && soAmTiet(x.doc.slice(1, -1).replaceAll(' ', '')) > 1) assert.equal((x.doc.match(/ˈ/g) ?? []).length, 1, `${x.chu} ${x.doc}`);
  }
});

test('mục cần người xem có lý do, không nằm trong phần tự điền, gợi ý vẫn đúng định dạng', () => {
  const co = new Set(bs.muc.map((x: any) => x.chu));
  for (const x of bs.canXem) {
    assert.ok(!co.has(x.chu) && x.lyDo && x.tep.length, x.chu);
    assert.ok(x.goiY, `${x.chu} thiếu gợi ý`);
    assert.deepEqual(kiemIpa(x.goiY), [], x.chu);
  }
});

test('phần trọng âm chỉ thêm dấu, không đổi âm', () => {
  for (const x of bs.trongAm) {
    assert.equal(boDau(x.moi), boDau(x.cu), x.chu);
    assert.equal((x.moi.match(/ˈ/g) ?? []).length, 1, x.chu);
  }
});

test('tệp bổ sung không có mục lạc: chữ nào cũng còn trong kho', () => {
  const coKho = new Set(kho.flatMap(({ chu }) => JSON.parse(chu).tu.map((t: any) => t.chu)));
  for (const x of [...bs.muc, ...bs.canXem, ...bs.trongAm, ...bs.giuNguyen]) assert.ok(coKho.has(x.chu), `${x.chu} không còn trong kho`);
});

test('suaDoc: chèn, thêm dấu, rút lại; giữ cách trình bày; từ chối khi lệch', () => {
  const gon = '{"tu":[\n {"chu":"fall","nghia":"ngã \\"đau\\""},\n {"chu":"fire","doc":"/faɪər/","nghia":"lửa"}\n]}\n';
  const viec = [{ i: 0, cu: null, moi: '/fɔːl/' }, { i: 1, cu: '/faɪər/', moi: '/ˈfaɪər/' }];
  const sau = suaDoc(gon, viec);
  assert.equal(sau, '{"tu":[\n {"chu":"fall","doc":"/fɔːl/","nghia":"ngã \\"đau\\""},\n {"chu":"fire","doc":"/ˈfaɪər/","nghia":"lửa"}\n]}\n');
  assert.equal(suaDoc(sau, viec.map((v) => ({ i: v.i, cu: v.moi, moi: v.cu }))), gon);
  const dai = JSON.stringify(JSON.parse(gon), null, 2);
  assert.equal(suaDoc(dai, viec), JSON.stringify(JSON.parse(sau), null, 2));
  assert.throws(() => suaDoc(gon, [{ i: 1, cu: null, moi: '/x/' }]), /đang ghi/);
  assert.throws(() => suaDoc('{"tu":[{"nghia":"thiếu chu"}]}', []), /không khớp/);
});

test('nap-ipa-en trên bản sao: xem thử không ghi, ghi, chạy lại không đổi, hoàn tác về đúng từng byte và chừa chỗ người sửa', () => {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'ipa-en-'));
  try {
    for (const { tep, chu } of kho) { fs.mkdirSync(path.join(tam, path.dirname(tep)), { recursive: true }); fs.writeFileSync(path.join(tam, tep), chu); }
    fs.mkdirSync(path.join(tam, 'phien-am'));
    // Dựng lại trạng thái chưa điền, để phép thử này vẫn đúng sau khi kho thật đã được điền.
    const them = new Map(bs.muc.map((x: any) => [x.chu, x.doc])), nhan = new Map(bs.trongAm.map((x: any) => [`${x.tep}|${x.chu}`, x]));
    for (const { tep, chu } of kho) {
      const viec = JSON.parse(chu).tu.flatMap((t: any, i: number) => { const n: any = nhan.get(`${tep}|${t.chu}`); return n && t.doc === n.moi ? [{ i, cu: n.moi, moi: n.cu }] : t.doc && them.get(t.chu) === t.doc ? [{ i, cu: t.doc, moi: null }] : []; });
      if (viec.length) fs.writeFileSync(path.join(tam, tep), suaDoc(chu, viec));
    }
    fs.writeFileSync(path.join(tam, 'phien-am', 'en-bo-sung.json'), JSON.stringify(bs));
    const chup = () => new Map(kho.map(({ tep }) => [tep, fs.readFileSync(path.join(tam, tep), 'utf8')]));
    const chay = (...a: string[]) => { const r = spawnSync(process.execPath, [path.join(process.cwd(), 'scripts', 'ctlanguage', 'nap-ipa-en.mjs'), '--kho', tam, ...a], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return r.stdout; };
    const dau = chup();
    assert.match(chay(), /XEM THỬ/);
    assert.deepEqual(chup(), dau);
    chay('--ghi', '--sao-luu', tam);
    const daGhi = chup(), thieu = [...daGhi.values()].flatMap((c) => JSON.parse(c).tu).filter((t: any) => !t.doc && them.has(t.chu));
    assert.deepEqual(thieu, []);
    assert.match(chay('--ghi', '--sao-luu', tam), /Tổng: 0 tệp/);
    const luu = path.join(tam, fs.readdirSync(tam).find((f) => f.startsWith('sao-luu-'))!), tepSua = 'chu-de-tu/en/an-toan.json';
    chay('--hoan-tac', luu);
    assert.deepEqual(chup(), daGhi);
    fs.writeFileSync(path.join(tam, tepSua), daGhi.get(tepSua)!.replace('"doc":"/fɔːl/"', '"doc":"/fɑːl/"'));
    assert.match(chay('--hoan-tac', luu, '--ghi'), /fall: đã có người sửa/);
    const cuoi = chup();
    for (const [t, c] of dau) if (t !== tepSua) assert.equal(cuoi.get(t), c, t);
    assert.ok(cuoi.get(tepSua)!.includes('/fɑːl/'));
  } finally { fs.rmSync(tam, { recursive: true, force: true }); }
});
