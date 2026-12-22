/**
 * Đối chiếu Newman thu gọn (newman.js + api.js) với các collection THẬT của khoá: chạy cùng tệp .postman_collection.json, so số test,
 * số đỏ và số bug bắt được với kết quả đã đo bằng Newman 6.2.3 (ghi trong bài 10B.1–10B.7).
 *   node content/codelab/testing-practice/nguon/_postman/_doi-chieu.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..') + '/';
const { chamNode, dungKiemMutation } = await import(R+'scripts/codelab-mutation-node.mjs');
const P=R+'content/codelab/testing-practice/nguon/_postman/';
const impl={'postman/api.js':fs.readFileSync(P+'api.js','utf8'),'postman/newman.js':fs.readFileSync(P+'newman.js','utf8')};
const L=R+'content/courses/testing/_labflow-lite/postman/';
const auth=(a)=>a===undefined?undefined:a.type==='noauth'?'none':a.bearer[0].value;
const ev=(x,l)=>{const e=(x.event||[]).filter(e=>e.listen===l).map(e=>e.script.exec.join('\n')).join('\n');return e?`() => { ${e}\n }`:'undefined'};
function conv(x){ if(x.item) return `{name:${JSON.stringify(x.name||x.info?.name)},variable:${JSON.stringify(Object.fromEntries((x.variable||[]).map(v=>[v.key,v.value])))},${x.auth?`auth:${JSON.stringify(auth(x.auth))},`:''}prerequest:${ev(x,'prerequest')},test:${ev(x,'test')},item:[${x.item.map(conv).join(',')}]}`;
 const r=x.request; const url=typeof r.url==='string'?r.url:r.url.raw; return `{name:${JSON.stringify(x.name)},method:'${r.method}',url:${JSON.stringify(url)},${r.auth?`auth:${JSON.stringify(auth(r.auth))},`:''}${r.header?`header:${JSON.stringify(Object.fromEntries(r.header.map(h=>[h.key,h.value])))},`:''}${r.body?.raw!==undefined?`body:${JSON.stringify(r.body.raw)},`:''}prerequest:${ev(x,'prerequest')},test:${ev(x,'test')}}`;}
const HEAD=`import { newman, pm } from './postman/newman.js';\nimport { encode, decode } from './postman/api.js';\nconst console={log(){}};\nconst btoa=(s)=>encode(JSON.parse(s)), atob=(p)=>JSON.stringify(decode(p));\n`;
const BUGS=[['B1','booking.userId === user.id ||','true ||'],['B2',"user.role !== 'ADMIN'","user.role === 'STUDENT'"],['B3','b.start < input.end && input.start < b.end','b.start <= input.end && input.start <= b.end'],['B4','input.seats > APPROVAL_SEATS','input.seats >= APPROVAL_SEATS'],['B5',"location: '/api/bookings/' +","location: '/api/booking/' +"],['B6',"for (const key of Object.keys(input)) if (!allowed","for (const key of []) if (!allowed"],['B7','return fail(422, rule)','return fail(400, rule)'],['B8','rows.filter((b) => b.userId === user.id).map(toPublic)','rows.map(toPublic)']].map(([label,from,to])=>({file:'postman/api.js',from,to,label}));

const csv = fs.readFileSync(L + 'b4/bien.csv', 'utf8').trim().split('\n').map((l) => l.split(','));
const rows = csv.slice(1).map((r) => Object.fromEntries(r.map((v, i) => [csv[0][i], v])));
const D = (r) => `{data:${JSON.stringify(r)}}`;
let hong = 0;
/** [tên, tệp, tuỳ chọn, bugs, { test, do, song }] — số trong bài; `test` = số dòng báo cáo (assertion + lỗi script). */
async function so(ten, tep, opt, bugs, muon) {
  const c = JSON.parse(fs.readFileSync(L + tep, 'utf8'));
  const src = HEAD + `newman(${conv(c)}, ${opt});`;
  const { tests } = dungKiemMutation({ impl, toiThieuTest: 1, dotBien: bugs });
  const r = await chamNode(tests, { 'c.test.js': src });
  const { chayDem } = await import(R + 'scripts/codelab-mutation-node.mjs');
  const soDo = (await chayDem({ ...impl, 'c.test.js': src }, ['c.test.js'])).tests.filter((t) => !t.dat).length;
  const ra = { test: r.soTest, do: soDo, ...(bugs.length ? { song: r.song.map((x) => /: (B\d)/.exec(x)[1]).join(' ') } : {}) };
  const ok = JSON.stringify(ra) === JSON.stringify(muon);
  if (!ok) hong++;
  console.log(`${ok ? '✓' : '✗'} ${ten}: ${JSON.stringify(ra)}${ok ? '' : ` — bài ghi ${JSON.stringify(muon)}`}`);
}
await so('10B.1 cả collection: 42 assertion xanh', 'labflow.postman_collection.json', '{}', [], { test: 42, do: 0 });
await so('10B.7 collection khởi đầu bắt 4/8', 'lab/khoi-dau.postman_collection.json', '{}', BUGS, { test: 42, do: 0, song: 'B2 B3 B4 B8' });
await so('10B.7 lần thử đầu bắt 6/8', 'lab/thu-lan-dau.postman_collection.json', '{}', BUGS, { test: 63, do: 0, song: 'B3 B4' });
await so('10B.7 lời giải bắt 8/8', 'lab/loi-giai.postman_collection.json', '{}', BUGS, { test: 63, do: 0, song: '' });
await so('10B.2 bẫy T1–T6: 4 đỏ', 'b2/bay.postman_collection.json', '{}', [], { test: 8, do: 4 });
await so('10B.4 mười lăm ca biên', 'b4/ddt.postman_collection.json', D(rows), [], { test: 15, do: 0 });
await so('10B.4 "{{seats}}" trong ngoặc kép: 12 đỏ', 'b4/ddt-quoted.postman_collection.json', D(rows), [], { test: 15, do: 12 });
await so('10B.4 chạy lần hai không reset: 7 đỏ', 'b4/ddt.postman_collection.json', D([...rows, ...rows]), [], { test: 30, do: 7 });
await so('10B.3 token 2 giây: 2/3 đỏ', 'b3/a-login-once.postman_collection.json', '{ttl:2,delayRequest:1500}', [], { test: 3, do: 2 });
await so('10B.3 làm mới trong pre-request: 3/3', 'b3/b-refresh.postman_collection.json', '{ttl:2,delayRequest:1500}', [], { test: 3, do: 0 });
await so('10B.3 token giả đều 401', 'b3/d-bad-tokens.postman_collection.json', '{}', [], { test: 3, do: 0 });
await so('10B.3 pre-request gõ sai: lỗi script + test vẫn xanh', 'b3/d2-typo.postman_collection.json', '{}', [], { test: 2, do: 1 });
// Bảng "xanh / đỏ / không chạy" của tst-10b-2: chạy đúng tám test trong bảng, so với đáp án đề
{
  const { chayDem } = await import(R + 'scripts/codelab-mutation-node.mjs');
  const bang = (await import('../tst-10b-2-test-script.mjs')).default.de[2].tests.bang[0];
  const item = bang.hang.map((h, i) => {
    const url = '{{baseUrl}}' + h.o.req.split('  ')[0].replace('GET ', '');
    const ma = h.o.code.replace('//  next line:', '\n').replace(/\/\/ next line:/, '\n');
    return `{ name: 'r${i + 1}', url: ${JSON.stringify(url)}, test: () => { ${ma} } }`;
  });
  const src = `import { newman, pm } from './postman/newman.js';\nnewman({ variable: { bookingId: 1 }, auth: '{{t}}', item: [
    { name: 'login', method: 'POST', url: '{{baseUrl}}/api/login', auth: 'none', body: '{"username":"thay","password":"labflow-demo"}', test: () => pm.collectionVariables.set('t', pm.response.json().token) },
    ${item.join(',\n')}] });`;
  const kq = (await chayDem({ ...impl, 'c.test.js': src }, ['c.test.js'])).tests;
  bang.hang.forEach((h, i) => {
    const t = kq.find((x) => x.ten === `t${i + 1}`);
    const that = !t ? 'never runs' : t.dat ? 'green' : 'red';
    const ok = that === bang.dapAn[`${h.ma}.kq`];
    if (!ok) hong++;
    console.log(`${ok ? '✓' : '✗'} bảng bẫy t${i + 1}: ${that}`);
  });
}
/* Từ của Chai và của pm.response: câu ĐÚNG phải xanh, câu SAI phải đỏ, từ lạ hoặc gõ nhầm phải đỏ và nêu tên (23/12/2026: bản đầu xanh im lặng). */
{
  const { chayDem } = await import(R + 'scripts/codelab-mutation-node.mjs');
  const XANH = [
    "pm.expect(5).to.be.at.least(5)", "pm.expect(6).to.be.greaterThan(5)", "pm.expect(5).to.be.within(1, 5)", "pm.expect({ a: 1, b: 2 }).to.have.all.keys('a', 'b')",
    "pm.expect([3, 1]).to.have.members([1, 3])", "pm.expect([1, 2]).to.have.length(2)", "pm.expect([1, 2]).to.have.lengthOf.at.least(2)", "pm.expect('x').to.be.a('String')",
    "pm.expect({ a: { b: 1 } }).to.deep.include({ a: { b: 1 } })", "pm.expect({ a: { b: 1 } }).to.have.deep.property('a', { b: 1 })", "pm.expect(0).to.exist", "pm.expect([]).to.be.empty",
    "pm.response.to.be.success", "pm.response.to.be.ok", "pm.response.to.not.be.error", "pm.response.to.not.have.header('Location')", "pm.response.to.have.body(/ok/)",
    "pm.response.to.have.jsonBody('status', 'ok')", "pm.response.to.have.jsonBody({ status: 'ok' })", "pm.response.to.be.withBody", "pm.expect(pm.variables.replaceIn('{{noi}}')).to.eql('http://localhost:43180/x')",
    "pm.expect(pm.variables.get('truoc')).to.eql(1)",
  ];
  const DO = [
    "pm.expect(undefined).to.exist", "pm.expect({ a: { b: 1 } }).to.include({ a: { b: 1 } })", "pm.expect({ a: { b: 1 } }).to.have.property('a', { b: 1 })", "pm.expect(5).to.be.within(6, 9)",
    "pm.response.to.be.notFound", "pm.response.to.be.unauthorized", "pm.response.to.be.error", "pm.response.to.not.have.status(200)", "pm.response.to.have.jsonBody('status', 'XXX')", "pm.response.to.have.jsonBody('nope')",
    "pm.expect(false).to.be.tru", "pm.response.to.be.fine", "pm.response.to.have.jsonSchema({})", "pm.sendRequest('{{baseUrl}}/api/health', (e) => { if (e) throw e; })",
  ];
  const src = `import { newman, pm } from './postman/newman.js';\nnewman({ variable: { noi: '{{baseUrl}}/x' }, item: [
    { name: 'a', url: '{{baseUrl}}/api/health', prerequest: () => pm.variables.set('truoc', 1) },
    { name: 'b', url: '{{baseUrl}}/api/health', test: () => { ${[...XANH, ...DO].map((x, i) => `pm.test('w${i}', () => { ${x}; });`).join('\n')} } }] });`;
  const kq = (await chayDem({ ...impl, 'c.test.js': src }, ['c.test.js'])).tests;
  let dung = 0;
  [...XANH, ...DO].forEach((x, i) => {
    const t = kq.find((y) => y.ten === `w${i}`);
    if (t && t.dat === i < XANH.length) dung++;
    else { hong++; console.log(`✗ ${x}: phải ${i < XANH.length ? 'xanh' : 'đỏ'}`); }
  });
  console.log(`✓ từ của pm: ${dung}/${XANH.length + DO.length} câu ra đúng màu`);
}
/* Bài làm viết kiểu khác vẫn phải đạt, bài bỏ sót phải trượt: thay một đoạn trong lời giải rồi chấm như trên web. */
{
  const thu = async (slug, i, ten, dat, thay) => {
    const de = (await import(`../${slug}.mjs`)).default.de[i];
    let ma = de.loiGiai['collection.test.js'];
    for (const [cu, moi] of thay) { if (!ma.includes(cu)) { hong++; console.log(`✗ ${ten}: không thấy ${cu.slice(0, 50)}`); return; } ma = ma.split(cu).join(moi); }
    const r = await chamNode(dungKiemMutation(de.tests).tests, { ...de.loiGiai, 'collection.test.js': ma });
    const daDat = r.xanh && r.diet === r.tong;
    const ok = daDat === dat;
    if (!ok) hong++;
    console.log(`${ok ? '✓' : '✗'} ${slug} đề ${i + 1}, ${ten}: ${daDat ? 'đạt' : 'trượt'} (${r.diet}/${r.tong})${ok ? '' : ` · ${r.loiXanh} · sống: ${r.song.join(' · ')}`}`);
  };
  for (const slug of ['tst-10b-2-test-script', 'tst-10b-3-xac-thuc', 'tst-10b-4-du-lieu', 'tst-10b-7-lab-postman']) {
    const { de } = (await import(`../${slug}.mjs`)).default;
    for (let i = 0; i < de.length; i++) if (de[i].tests.loai === 'mutation') await thu(slug, i, 'lời giải mẫu', true, []);
  }
  await thu('tst-10b-2-test-script', 4, 'dùng notFound + jsonBody({…})', true, [['          pm.response.to.have.status(404);', '          pm.response.to.be.notFound;'], ["pm.expect(pm.response.json()).to.eql({ error: { code: 'NOT_FOUND' } });", "pm.response.to.have.jsonBody({ error: { code: 'NOT_FOUND' } });"]]);
  await thu('tst-10b-3-xac-thuc', 2, 'dùng unauthorized + jsonBody', true, [['pm.response.to.have.status(401);', 'pm.response.to.be.unauthorized;'], ["pm.expect(pm.response.json().error.code).to.eql('UNAUTHENTICATED');", "pm.response.to.have.jsonBody('error.code', 'UNAUTHENTICATED');"]]);
  await thu('tst-10b-3-xac-thuc', 2, 'bỏ request token mới', false, [["test: () => pm.test('200', () => pm.response.to.have.status(200)),", "test: () => pm.test('200', () => pm.expect(1).to.eql(1)),"]]);
  await thu('tst-10b-4-du-lieu', 3, 'bỏ dòng 06:30, 4 giờ 30, 31 và 201 chỗ', false, [['half an hour too early    | BE-402 | 06:30 | 07:30', 'half an hour too early    | BE-402 | 05:30 | 06:30'], ['08:00 | 12:30', '08:00 | 14:30'], ['| 31    |', '| 60    |'], ['| 201   | thay |', '| 300   | thay |']]);
  await thu('tst-10b-4-du-lieu', 3, 'giờ khác vẫn sát mép', true, [['08:00 | 12:00', '10:00 | 14:00'], ['08:00 | 12:30', '10:00 | 14:30']]);
}
process.exit(hong ? 1 : 0);
