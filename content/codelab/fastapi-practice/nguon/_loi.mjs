import { md } from '../../../courses/python/_chung.mjs';
import intro from './_loi0.mjs';
import one from './_loi1.mjs';
import after from './_loi1b.mjs';
import two from './_loi2.mjs';
import three from './_loi3.mjs';
import requirements from './_loiYeuCau.mjs';

// Mỗi khối bắt đầu bằng tên đề. Các dòng tiếp theo viết Việt | Anh.
const bain = new Map();
for (const chapter of [intro, one, after, two, three]) {
  for (const block of chapter.trim().split(/\n\n+/)) {
    const [name, ...lines] = block.split('\n');
    const pairs = lines.map(line => line.split('|').reverse());
    if (bain.has(name) || pairs.length !== 8 || pairs.some(p => p.length !== 2 || p.some(x => !x))) {
      throw new Error('Kiểm lại lời đề ' + name);
    }
    bain.set(name, pairs);
  }
}
const rules = new Map();
const rows = requirements.trim().split('\n');
for (let i = 0; i < rows.length; i += 2) {
  rules.set(rows[i], rows[i + 1].split('|').reverse());
}

const json = v => JSON.stringify(v);
const format = v => v.replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false').replace(/\bNone\b/g, 'null');
function example(c, read, lang) {
  const [call, value, body, setup, extra, env] = c;
  const vi = lang === 1;
  const request = call.match(/^(\w+)\("([^"]+)"(.*)\)$/);
  let input = call;
  if (request) {
    const [, method, path, args] = request;
    input = method.toUpperCase() + ' ' + path + format(args.replace(', json=', ' ').replace(', headers=', ' '));
  }
  if (env) input = json(env) + ' → ' + input;
  if (setup) {
    const conditions = {
      'client.get("/size")': vi ? 'Đã đọc một lần' : 'After one read',
      'client.get("/same")': vi ? 'Lượt thứ hai' : 'Second call',
      'client.get("/film/0")': 'GET /film/0',
      'client.get("/ticket")': vi ? 'Phiếu thứ hai' : 'Second ticket',
      'client.get("/entry")': vi ? 'Lượt thứ hai' : 'Second visit',
      'client.post("/enter"': vi ? 'Quẹt lần hai' : 'Second swipe',
      'app.dependency_overrides[clock]': vi ? 'Giờ giả 19' : 'Clock set to 19',
      'app.dependency_overrides[scale]': vi ? 'Cân giả báo 3' : 'Fake scale reads 3',
      'rows[0]': vi ? 'Thêm owner vào dòng đầu' : 'Add owner to the first row',
      'settings =': vi ? 'Khóa rỗng' : 'Empty key',
      'os.environ': 'FILM_SIZE=8',
    };
    const prefix = Object.keys(conditions).find(k => setup.startsWith(k));
    if (prefix) input = conditions[prefix] + '\n' + input;
  }
  if (call === '=client.get("/docs").status_code') return ['GET /docs', String(value)];
  if (call === '=op["operationId"]') return ['GET /openapi.json\nGET /wind', 'operationId = ' + json(value)];
  if (call === '=log') return ['GET /sky × 2', '200 × 2 · log = ' + json(value)];
  if (call.startsWith('together(')) input = 'GET /wait × 2';
  if (read) {
    const field = body === 'status_code' || !body ? '' : body === 'elapsed' ? ' (s)' : ' · ' + body;
    return [input + field, json(value)];
  }
  const output = value + (body === '' ? '' : ' · ' + json(body));
  const labels = {
    'r.headers.get("location")': 'Location',
    'r.headers["content-type"]': 'Content-Type',
    'seconds(start)': vi ? 'Thời gian (s)' : 'Time (s)',
  };
  return [input, output + (extra ? ' · ' + (labels[extra[0]] ?? extra[0]) + ' = ' + json(extra[1]) : '')];
}

function table(cases, read, lang) {
  const vi = lang === 1;
  const rows = [example(cases[0], read, lang)];
  if (cases[0][0] === 'get("/buoy/4")') rows[1] = ['GET /buoy/2\nGET /buoy/3', '200 · {"buoy":2}, 200 · {"buoy":3} · 1 s'];
  if (cases[0][0] === 'get("/climate")') rows[1] = [vi ? 'Hai lượt GET /climate cùng lúc' : 'Two parallel GET /climate calls', '200 × 2 · {"air":4,"soil":6}'];
  if (cases[0][0] === 'get("/scan/5")') rows[1] = ['GET /scan/1\nGET /scan/2', '200 · {"page":1}, 200 · {"page":2} · 2 s'];
  if (cases[0][0] === 'get("/v1/passes/P01")') rows[1] = ['POST /v1/passes/P02/print', '409 · {"detail":"cancelled"}'];
  if (cases[0][0] === 'get("/shelves")') rows[1] = ['POST /move · X-Role: clerk · {"codes":["a","b","a"]}', '200 · {"moved":2,"hour":9}'];
  if (cases[0][0] === 'get("/v1/tools")') rows[1] = ['POST /v1/tools · {"kind":"harp"}', '201 · {"id":3,"kind":"harp"} · Location: /v1/tools/3'];
  if (cases[0][0] === 'post("/rental", json={"dailyRate":"2.50","days":2,"payment":{"kind":"cash"}})') rows[1] = ['POST /rental · {"dailyRate":"2","days":1,"payment":{"kind":"voucher","code":" abc "}}', '200 · {"days":1,"payment":{"kind":"voucher","code":"ABC"},"total":"2"}'];
  if (!rows[1]) rows[1] = example(cases[1], read, lang);
  if (cases[0][0] === 'post("/sales/4")') {
    rows[0] = ['POST /sales/4', '200 · {"saved":4}'];
    rows[1] = [vi ? 'POST /sales/0 (kho đang hỏng)' : 'POST /sales/0 (storage offline)', '503 · {"detail":"offline"}'];
  }
  if (cases[0][0] === 'get("/openapi.json")') {
    rows[0] = ['GET /openapi.json\nGET /bikes/{n}', 'operationId = "findBike"'];
    rows[1] = ['GET /openapi.json\nGET /bikes/{n}', vi ? 'Có khai 404? false' : 'Lists 404? false'];
  }
  const heading = vi ? 'Gọi thử' : 'Try it';
  const head = vi ? ['Lời gọi', 'Nhận về'] : ['Request', 'Result'];
  const cells = row => '<tr>' + row.map(x => '<td><code>' + md(x).replaceAll('\n','</code><br><code>') + '</code></td>').join('') + '</tr>';
  return '<h4>' + heading + '</h4><table><thead><tr><th>' + head.join('</th><th>') +
    '</th></tr></thead><tbody>' + rows.map(cells).join('') + '</tbody></table>';
}

export function vietLai(de, s, read) {
  const lines = bain.get(s.ten[1]);
  if (!lines) throw new Error('Chưa viết lời cho ' + s.ten[1]);
  const [story, first, second, flow, failure, advice, error1, error2] = lines;
  const original = de.yeuCau;
  de.goiY = [first, second].map(([en, vi]) => ({en, vi}));
  de.loiHayGap = [error1, error2].map(([en, vi]) => ({en: md(en), vi: md(vi)}));
  de.yeuCau = [];
  for (const [i, lang] of ['en','vi'].entries()) {
    const vi = i === 1;
    const items = rules.get(s.ten[1])[i].split(' ~');
    const requirements = read ? [
      vi ? 'Đoán xem mỗi lệnh dưới đây trả về gì, rồi ghi ba kết quả vào danh sách mà `predict()` trả về.' :
        'Predict the result of each command below. Put the three results in the list returned by `predict()`.',
      vi ? 'Mỗi nhóm bắt đầu với một ứng dụng mới. Nếu có nhiều dòng, hãy chạy theo thứ tự và ghi kết quả của dòng cuối.' :
        'Each group starts with a fresh app. Run the lines within a group in order.',
      ...items,
    ] : items;
    if (!read) requirements.unshift(vi ? 'Giữ ứng dụng FastAPI tên `app` trong `main.py`.' : 'Keep the FastAPI app named `app` in `main.py`.');
    const list = requirements.map(x => '<li>' + md(x) + '</li>').join('');
    const calls = read ? '<pre><code>' + de.tests.kiem.map((k,n) => (n+1) + '. ' + md(k.moTa[lang])).join('\n\n') + '</code></pre>' : '';
    const foot = read ? '' : '<p>' + original.at(-1)[lang] + '</p>';
    const note = read ? '' : '<p>' + original.at(-2)[lang] + '</p>';
    de.moTa[lang] = '<p>' + md(story[i]) + '</p><h4>' + (vi ? 'Yêu cầu' : 'Requirements') +
      '</h4><ul>' + list + '</ul>' + calls + table(s.ca, read, i) + note + foot;
    de.giaiThich[lang] = [flow, failure, advice].map(x => '<p>' + md(x[i]) + '</p>').join('\n');
  }
  return de;
}
