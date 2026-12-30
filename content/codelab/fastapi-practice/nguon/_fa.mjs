import fs from 'node:fs';
import { ham } from '../../python-practice/nguon/_py.mjs';
import { vietLai } from './_loi.mjs';
import { format } from './_ruff.mjs';

// Giữ nguyên bản máy chấm nhúng trong các đề đã xuất của Chương 0–3.
const caller = fs.readFileSync(new URL('./caller.py', import.meta.url), 'utf8').split('\n# WebSocket')[0]
  .replace('from starlette.websockets import WebSocketDisconnect\n','')
  .replace('            if leave_after:\n                scope["asgi"]["spec_version"] = "2.3"\n','');
export const modun = (slug, ten, de) => ({ slug, ten, khoa: 'fastapi', baiHoc: slug, de });
export const app = 'from fastapi import FastAPI\n\napp = FastAPI()\n';
const py = v => {
  if (Array.isArray(v)) return '[' + v.map(py).join(', ') + ']';
  if (v && typeof v === 'object') return '{' + Object.entries(v).map(([k, x]) => py(k) + ': ' + py(x)).join(', ') + '}';
  if (typeof v === 'string') return "'" + v.replaceAll('\\', '\\\\').replaceAll("'", "\\'").replaceAll('\n', '\\n') + "'";
  return v === null ? 'None' : String(v).replace('true', 'True').replace('false', 'False');
};

const chuanBi = `import caller
from fastapi.testclient import TestClient
client = TestClient(app, raise_server_exceptions=False, follow_redirects=False)
from probe import show, seconds`;

const probe = `import caller

def seconds(start):
    dt = round(caller.now() - start, 3)
    return int(dt) if dt.is_integer() else dt

def show(r):
    if not r.content:
        return [r.status_code, ""]
    try:
        data = r.json()
    except ValueError:
        data = r.text
    if r.status_code == 422 and isinstance(data, dict) and isinstance(data.get("detail"), list):
        data = sorted(".".join(map(str, e["loc"])) for e in data["detail"])
    return [r.status_code, data]
`;

// Ca thường: [lời gọi, mã, JSON hoặc vị trí lỗi 422, chuẩn bị, biểu thức đọc thêm].
// Ca bắt đầu bằng "=": so trực tiếp giá trị của biểu thức Python.
function kiem([call, status, body, before = '', extra, moiTruong]) {
  const raw = call.startsWith('=');
  const expr = raw ? call.slice(1) : 'client.' + call;
  const goi = raw ? expr : extra ? '[*show(r), ' + extra[0] + ']' : 'show(' + expr + ')';
  const truoc = [chuanBi, before, extra && 'r = ' + expr].filter(Boolean).join('\n');
  const mong = py(raw ? status : extra ? [status, body, extra[1]] : [status, body]);
  const label = [moiTruong && JSON.stringify(moiTruong), before, expr, extra && extra[0]].filter(Boolean).join('\n');
  return [goi, [label, label], { truoc, mong, moiTruong }];
}

function thay(code, pair) {
  if (typeof pair === 'string') return pair;
  const [old, value] = pair;
  if (!code.includes(old) || old === value) throw new Error('Không thay được ' + old);
  return code.replace(old, value);
}

function dungDe(s) {
  if (s.sai.length < 2 || !s.dung.length || !s.ca.some(c => c[2]?.mong !== undefined)) {
    throw new Error(s.ten[0] + ': thiếu bài mẫu hoặc kết quả độc lập');
  }
  const file = code => ({ 'main.py': format(code) });
  const de = ham({
    ...s, tepChinh: 'main.py', can: ['fastapi', ...s.goi ?? []],
    tepDe: { 'caller.py': caller, 'probe.py': probe, ...s.tep },
    dau: { "main.py": format(s.dau, true) }, giai: file(s.giai),
    sai: s.sai.map(([ten, code]) => [ten, { "main.py": thay(s.giai, code) }]),
    dung: s.dung.map((code, i) => ['cách ' + (i + 2), file(thay(s.giai, code))]),
  });
  de.the = ['fastapi', 'python'];
  return de;
}

function mauTrenMay(call) {
  return `"""Chạy bằng python try_api.py trong thư mục chứa main.py.
Dùng TestClient thông thường của FastAPI với httpx. Cần fastapi[standard] và httpx.
Run python try_api.py next to main.py with fastapi[standard] and httpx.
"""
from fastapi.testclient import TestClient
from main import app

with TestClient(app, raise_server_exceptions=False, follow_redirects=False) as client:
    response = client.${call}
    print(response.status_code, response.text)
`;
}

const local = [
  'The web grader uses a local TestClient. In VS Code use the normal `fastapi.testclient.TestClient` with httpx. Keep the supplied files beside main.py.',
  'Trên web, máy chấm gọi API bằng TestClient trong bộ nhớ. Ở VS Code, dùng `fastapi.testclient.TestClient` thông thường với httpx. Đặt các tệp cho sẵn cạnh main.py.',
];

export function viet(s) {
  const ca = s.ca.map(kiem);
  const [call, status, body] = s.ca[0];
  const test = call.match(/^(\w+)\("([^"]+)"(?:, json=(.*))?\)$/);
  const request = test && test[1].toUpperCase() + ' ' + test[2] + (test[3] ? ' ' + test[3] : '');
  const requestJson = request?.replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false').replace(/\bNone\b/g, 'null');
  const thu = s.thu ?? [
    'try `' + requestJson + '` and expect ' + status + ' with `' + JSON.stringify(body) + '`.',
    'thử `' + requestJson + '` và xem mã ' + status + ' cùng nội dung `' + JSON.stringify(body) + '`.',
  ];
  const yeu = [
    s.yeu,
    ['Expose the FastAPI app as `app` in `main.py`. Use JSON for the data. The grader shows the status and body, or the field paths for a standard 422.',
      'Trong `main.py`, đặt tên ứng dụng FastAPI là `app`. Dữ liệu dùng JSON. Máy chấm hiện mã HTTP và phần thân. Với lỗi 422 mặc định, bạn sẽ thấy danh sách vị trí sai.'],
    local,
    ['On your machine, save `main.py`, run `fastapi dev`, open `/docs`, then ' + thu[0],
      'Trên máy mình, bạn lưu `main.py`, chạy `fastapi dev`, mở `/docs` rồi ' + thu[1]],
  ];
  const de = dungDe({
    ...s, ca, yeu, tep: { ...s.tep, 'try_api.py': mauTrenMay(call) },
    kho: s.kho ?? (s.dau ? 'MEDIUM' : 'EASY'), phut: s.phut ?? (s.dau ? 18 : 10),
    dau: s.dau ?? s.giai.split(/\n(?=@)/)[0] + '\n',
    goiY: [s.goiY, ['Try the first call, then change one input at a time.', 'Thử lời gọi đầu tiên rồi thay từng giá trị đầu vào để xem kết quả đổi ở đâu.']],
    loi: s.sai.slice(0, 2).map(([ten]) => ten), dung: [s.dung],
    viDu: [{ input: ca[0][1][0], output: ca[0][2].mong }],
  });
  if (s.nhom) {
    de.dangBai = 'lab';
    de.diem = 100;
    de.tests.thangDiem = s.nhom.map(([ten, diem, n], i) => {
      const ma = 'f' + (i + 1);
      const start = s.nhom.slice(0, i).reduce((sum, group) => sum + group[2], 0);
      for (const k of de.tests.kiem.slice(start, start + n)) k.nhom = ma;
      return { ma, ten, diem };
    });
    if (de.tests.kiem.some(k => !k.nhom)) throw new Error('Thiếu nhóm chấm');
  }
  return vietLai(de, s, false);
}

// Các bài ngắn dùng một cặp câu EN và VI ngăn bằng |||.
const hai = text => {
  const pair = text.split('|||');
  if (pair.length !== 2 || !pair.every(Boolean)) throw new Error('Thiếu bản dịch ' + text);
  return pair;
};

export function read(ten, mo, ma, ca, sai, goiY, gt) {
  return doan({
    ten: hai(ten), mo: hai(mo), ma, ca, goiY: hai(goiY), gt: hai(gt),
    sai: sai.map(([label, values]) => [hai(label), values]),
  });
}

export function write(ten, mo, yeu, giai, ca, sai, dung, goiY, gt, opts = {}) {
  const { fix, thu, ...rest } = opts;
  return viet({
    ten: hai(ten), mo: hai(mo), yeu: hai(yeu), giai, ca, dung, goiY: hai(goiY), gt: hai(gt),
    sai: sai.map(([label, ...pair]) => [hai(label), pair]),
    ...(fix ? { dau: thay(giai, sai[0].slice(1)) } : {}),
    ...(thu ? { thu: hai(thu) } : {}), ...rest,
  });
}

// Mỗi dự đoán được đối chiếu với một lời gọi thật. Giữ nguyên đoạn API ở đầu main.py.
export function doan(s) {
  const values = s.ca.map(c => c[1]);
  const code = result => s.ma.trimEnd() + '\n\n\ndef predict():\n    return ' + result + '\n';
  const ca = s.ca.map(([call, value, field = 'status_code', before = ''], i) => {
    const expr = 'client.' + call;
    const action = field === 'elapsed' ? 'start = caller.now()\n' + expr + '\nseconds(start)'
      : field === 'log' ? expr + '\nlog' : expr + '.' + field;
    const label = [before, action].filter(Boolean).join('\n');
    const lines = action.split('\n');
    lines[lines.length - 1] = 'actual = ' + lines.at(-1);
    const truoc = [chuanBi, before, ...lines].filter(Boolean).join('\n');
    return ['[predict()[' + i + '], actual]', [label, label], { truoc, mong: py([value, value]) }];
  });
  const list = ca.map(c => c[1][0]).join('\n');
  const yeu = [
    ['Leave the API as it is. In `predict()` return a list of ' + ca.length + ' values, in this order. Each call starts with a fresh app.',
      'Giữ nguyên API. Trong `predict()`, trả về danh sách gồm ' + ca.length + ' giá trị theo thứ tự dưới đây. Mỗi lần gọi bắt đầu với ứng dụng mới.'],
    ['The grader shows your answer and the real result side by side.', 'Máy chấm hiện lần lượt dự đoán của bạn và kết quả gọi API thật.'],
  ];
  const de = dungDe({
    ...s, ma: undefined, ca, yeu, tep: { 'try_api.py': mauTrenMay(s.ca[0][0]) },
    kho: 'EASY', phut: 6, dau: code('[]'), giai: code(py(values)),
    goiY: [s.goiY, ['Read the last part of each call to see what to record.', 'Đọc phần cuối mỗi lời gọi để biết cần ghi mã HTTP hay một giá trị trong câu trả lời.']],
    loi: s.sai.map(([ten]) => ten),
    sai: s.sai.map(([ten, wrong]) => [ten, code(py(wrong))]),
    dung: [code('list((' + values.map(py).join(', ') + '))')],
    viDu: [{ input: 'predict() → [200, 404]', output: '200, 404', explanation: { en: 'Example format for two status codes.', vi: 'Ví dụ cách ghi hai mã HTTP.' } }],
  });
  return vietLai(de, s, true);
}
