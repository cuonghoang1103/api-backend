/**
 * Testing · Chương 10B (Postman & Newman) — BỘ DỰNG ĐỀ (23/12/2026). Tệp "_" ⇒ bộ xuất bỏ qua.
 *
 * Người học viết test script Postman THẬT (pm.test, pm.expect, pm.response, biến) và web chấm được ngay: `_postman/newman.js` là một
 * Newman thu gọn chạy trên máy chấm `mutation`, `_postman/api.js` là API LabFlow Lite của chương trong bộ nhớ. Máy chấm cài lỗi vào API
 * (hoặc vào request cho sẵn) đúng như Lab 10B. ĐỐI CHIẾU: `node content/codelab/testing-practice/nguon/_postman/_doi-chieu.mjs` chạy các
 * collection thật của khoá qua bản thu gọn và so với số đo bằng Newman 6.2.3 ghi trong bài (42/42 · Lab 4/8, 6/8, 8/8 · DDT 15/15…).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as A from '../../api-design-practice/nguon/_api.mjs';
import { soatSaiMau } from '../../_chung/saiMauJs.mjs';

export const { bi, c, pre, tab, q, qn, ord, bang1, esc } = A;
export const KHOA = 'testing';
const DAY = path.dirname(fileURLToPath(import.meta.url));
const doc = (t) => fs.readFileSync(path.join(DAY, '_postman', t), 'utf8');
export const API = doc('api.js');
export const NEWMAN = doc('newman.js');
const THE = ['testing', 'postman'];

/** Bộ tĩnh (choice / order / table) và bài viết hàm (js) — như api-design, đổi thẻ; đề js bắt buộc có bài làm sai mẫu. */
export const cs = (s) => ({ ...A.cs(s), the: THE });
export const jsBai = ({ sai, ...s }) => soatSaiMau({ ...A.jsBai(s), the: THE }, sai);

const NOTE = {
  en: `<p><b>How it runs.</b> ${c('newman(…)')} from ${c('postman/newman.js')} is a small Newman inside your browser: the same ${c('pm')} script API as Postman, the same variable scopes, the LabFlow Lite API of the chapter in memory. The scripts you write here can be pasted into Postman as they are. Not every word of Chai exists here; an unknown word turns the test red and names itself. ${c('jsonSchema')} and ${c('responseBody')} are not included. The grader runs your collection against the correct API (every ${c('pm.test')} must be green), then against copies with one planted bug each (at least one test must turn red).</p>`,
  vi: `<p><b>Cách chạy.</b> ${c('newman(…)')} trong ${c('postman/newman.js')} là một Newman nhỏ chạy trong trình duyệt: cùng API script ${c('pm')} như Postman, cùng các tầng biến, còn API LabFlow Lite của chương nằm trong bộ nhớ. Script bạn viết ở đây dán thẳng vào Postman được. Không phải từ nào của Chai cũng có ở đây; gặp từ lạ thì test đỏ và nêu tên từ đó. ${c('jsonSchema')} và ${c('responseBody')} chưa có. Máy chấm chạy collection của bạn với API đúng (mọi ${c('pm.test')} phải xanh), rồi với từng bản sao bị cài một lỗi (phải có ít nhất một test đỏ).</p>`,
};

/** Đề Postman: { ten, kho, phut, en, vi, yc:[[en,vi]], dau, giai, toiThieu, loi: [{ label, file?, from, to, goiY:[en,vi], an? }], goiY, hayGap, gt, kn, dangBai?, them? } */
export function dePm(s) {
  const impl = { 'postman/newman.js': NEWMAN, 'postman/api.js': API, ...(s.them || {}) };
  return {
    tieuDe: s.ten, ngonNgu: 'javascript', doKho: s.kho, phut: s.phut, the: [...THE, 'mutation'], ...(s.dangBai ? { dangBai: s.dangBai } : {}),
    khaiNiem: s.kn, moTa: bi(s.en + NOTE.en, s.vi + NOTE.vi),
    yeuCau: s.yc.map(([en, vi]) => bi(en, vi)),
    dauVao: bi('collection.test.js: a collection with requests and scripts.', 'collection.test.js: một collection gồm request và script.'),
    dauRa: bi('Green on the correct API, red on every planted bug.', 'Xanh với API đúng, đỏ với mọi lỗi được cài.'),
    viDu: [{ input: `newman({ item: [{ name: 'Health', url: '{{baseUrl}}/api/health', test: () => pm.test('200', () => pm.response.to.have.status(200)) }] })`, output: '✓ 200', explanation: 'One request with one test: one line in the report.|||Một request có một test: một dòng trong báo cáo.' }],
    goiY: s.goiY.map(([en, vi]) => bi(en, vi)), loiHayGap: s.hayGap.map(([en, vi]) => bi(en, vi)),
    giaiThich: bi(s.gt[0], s.gt[1]),
    khoiDau: { 'collection.test.js': s.dau, ...impl }, loiGiai: { 'collection.test.js': s.giai, ...impl },
    tests: {
      loai: 'mutation', impl, toiThieuTest: s.toiThieu, timeoutMs: 4000,
      dotBien: s.loi.map(({ goiY, ...x }) => ({ file: 'postman/api.js', ...x, goiY: `${goiY[0]} · ${goiY[1]}` })),
    },
  };
}

/** Request đăng nhập dùng trong mọi collection mẫu. */
export const LOGIN = String.raw`const login = (who, variable) => ({
  name: 'Login as ' + who, method: 'POST', url: '{{baseUrl}}/api/login', auth: 'none',
  body: '{ "username": "' + who + '", "password": "{{password}}" }',
  test: () => {
    pm.test('login ' + who + ': 200 and a token', () => {
      pm.response.to.have.status(200);
      pm.expect(pm.response.json().token).to.be.a('string');
    });
    pm.collectionVariables.set(variable, pm.response.json().token);
  },
});`;
export const modun = (slug, ten, de) => ({ slug, ten, khoa: KHOA, baiHoc: slug, de });
