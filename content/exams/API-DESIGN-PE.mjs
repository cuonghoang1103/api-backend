/**
 * API & System Design — Practical Exam (PE): 5 câu, mỗi câu 2 điểm, 120 phút, nộp .zip, đạt 5,0.
 * Mỗi câu là một mảnh thật của LabFlow API chạy bằng Node 22 thuần: lỗi song ngữ RFC 9457 · hai phiên bản sống cùng nhau · danh sách không N+1 ·
 * chỉnh sửa không đè nhau · outbox + consumer sống sót qua các lần sập. Output mong đợi do lời giải chạy ra (api-design-dung.mjs),
 * exam-check.mjs chạy lại; mỗi câu kèm ≥ 5 bài làm sai mẫu phải ra output khác.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/API-DESIGN-PE.mjs --apply
 */
import { B, c, codeQ, rubric } from './_lib/api-design-exam-kit.mjs';

const Q1 = codeQ({
  id: 'PE-1', points: 2,
  en: `<p><b>Q1. One error format, two languages.</b> Every failure of LabFlow is an RFC 9457 document. The catalogue ${c('KINDS')} is given; you write three functions.</p><ul>
<li>${c('pickLanguage(header)')}: choose ${c('"vi"')} or ${c('"en"')} from an ${c('Accept-Language')} header. Entries are separated by commas and may carry ${c(';q=')} (default 1; ${c('q=0')} means "not this one"; ${c('*')} does not occur here). Compare only the part before ${c('-')}, without case. The highest q wins, at equal q the first one. Nothing usable or no header: ${c('"vi"')}.</li>
<li>${c('problem(code, params, req)')} returns ${c('{ status, headers, body }')}. Headers, in this order: ${c('Content-Type: application/problem+json')}, ${c('Content-Language')}, ${c('Vary: Accept-Language')}. Body members, in this order: ${c('type')} (${c('BASE')} plus the code in lower case with ${c('-')} for ${c('_')}), ${c('title')}, ${c('status')}, ${c('detail')}, ${c('instance')} (the path of the request), ${c('code')}, then ${c('errors')} if ${c('params.errors')} exists. In title and detail replace each ${c('{name}')} by ${c('params.name')}. An unknown code is our own mistake: use ${c('INTERNAL')}, and nothing from ${c('params')} may appear.</li>
<li>${c('checkBooking(input)')} returns the list of field errors ${c('{ pointer, code }')}, in the order labId, start, end, seats, then unknown members in the order of the input. ${c('labId')}: text (${c('REQUIRED')} when missing, ${c('TYPE')} for another type). ${c('start')}, ${c('end')}: the same, and the format ${c('2026-10-05T09:00:00Z')}, otherwise ${c('FORMAT')}. ${c('seats')}: whole number 1 to 200, optional, otherwise ${c('RANGE')} (or ${c('TYPE')} when it is no number). Unknown member: ${c('UNKNOWN')}. A pointer is a JSON Pointer: ${c('~')} becomes ${c('~0')}, ${c('/')} becomes ${c('~1')}.</li></ul>`,
  vi: `<p><b>Câu 1. Một định dạng lỗi, hai ngôn ngữ.</b> Mọi thất bại của LabFlow là một tài liệu RFC 9457. Danh mục ${c('KINDS')} cho sẵn; bạn viết ba hàm.</p><ul>
<li>${c('pickLanguage(header)')}: chọn ${c('"vi"')} hoặc ${c('"en"')} từ header ${c('Accept-Language')}. Các mục cách nhau bằng dấu phẩy và có thể kèm ${c(';q=')} (mặc định 1; ${c('q=0')} nghĩa là "đừng dùng cái này"; ở đây không có ${c('*')}). Chỉ so phần đứng trước ${c('-')}, không phân biệt hoa thường. q cao nhất thắng, bằng nhau thì mục đứng trước thắng. Không có mục nào dùng được hoặc không có header: ${c('"vi"')}.</li>
<li>${c('problem(code, params, req)')} trả ${c('{ status, headers, body }')}. Header theo thứ tự: ${c('Content-Type: application/problem+json')}, ${c('Content-Language')}, ${c('Vary: Accept-Language')}. Các trường của body theo thứ tự: ${c('type')} (${c('BASE')} cộng mã viết thường, ${c('_')} đổi thành ${c('-')}), ${c('title')}, ${c('status')}, ${c('detail')}, ${c('instance')} (đường dẫn của request), ${c('code')}, rồi ${c('errors')} nếu có ${c('params.errors')}. Trong title và detail, thay mỗi ${c('{tên}')} bằng ${c('params.tên')}. Mã lạ là lỗi của chính mình: dùng ${c('INTERNAL')}, và không thứ gì trong ${c('params')} được lộ ra.</li>
<li>${c('checkBooking(input)')} trả danh sách lỗi trường ${c('{ pointer, code }')}, theo thứ tự labId, start, end, seats, rồi các trường lạ theo thứ tự trong input. ${c('labId')}: chữ (${c('REQUIRED')} khi thiếu, ${c('TYPE')} khi sai kiểu). ${c('start')}, ${c('end')}: như trên, và đúng dạng ${c('2026-10-05T09:00:00Z')}, không thì ${c('FORMAT')}. ${c('seats')}: số nguyên từ 1 tới 200, không bắt buộc, sai thì ${c('RANGE')} (hoặc ${c('TYPE')} khi không phải số). Trường lạ: ${c('UNKNOWN')}. Pointer là JSON Pointer: ${c('~')} thành ${c('~0')}, ${c('/')} thành ${c('~1')}.</li></ul>`,
  cho: String.raw`
'use strict';
const BASE = 'https://labflow.example/problems/';
const KINDS = {
  VALIDATION: { status: 400, title: { vi: 'Dữ liệu không hợp lệ', en: 'Invalid data' }, detail: { vi: 'Có {count} trường cần sửa', en: '{count} fields need attention' } },
  BOOKING_CONFLICT: { status: 409, title: { vi: 'Trùng giờ đặt phòng', en: 'Booking conflict' }, detail: { vi: 'Phòng {lab} đã có người đặt lúc {start}', en: 'Lab {lab} is already booked at {start}' } },
  INTERNAL: { status: 500, title: { vi: 'Lỗi hệ thống', en: 'Internal error' }, detail: { vi: 'Đã ghi nhận, vui lòng thử lại sau', en: 'We have logged it, please try again later' } },
};
`,
  viet: String.raw`
function pickLanguage(header) {
  // TODO
  return 'vi';
}

function problem(code, params, req) {
  // TODO
  return { status: 500, headers: {}, body: {} };
}

function checkBooking(input) {
  // TODO
  return [];
}
`,
  chay: String.raw`
console.log('== language ==');
for (const h of [undefined, 'en', 'en-US,en;q=0.9,vi;q=0.8', 'fr, vi;q=0.3, EN;q=0.7', 'fr', 'en;q=0, vi;q=0.1', 'en;q=0', 'vi;q=0.5,en;q=0.5', ' en ; q=0.4 , vi ; q=0.6 ']) {
  console.log(String(h).padEnd(28) + pickLanguage(h));
}
console.log('== documents ==');
const show = (r) => { console.log(r.status + ' ' + JSON.stringify(r.headers)); console.log(JSON.stringify(r.body)); };
const req = (lang) => ({ path: '/v2/bookings', headers: lang ? { 'accept-language': lang } : {} });
show(problem('BOOKING_CONFLICT', { lab: 'BE-201', start: '09:00' }, req()));
show(problem('BOOKING_CONFLICT', { lab: 'BE-201', start: '09:00' }, req('en')));
show(problem('PG_TIMEOUT', { lab: 'SELECT * FROM users', errors: ['stack trace'] }, req('en')));
console.log('== fields ==');
const good = { labId: 'lab_1', start: '2026-10-05T09:00:00Z', end: '2026-10-05T11:00:00Z' };
const list = (x) => console.log(JSON.stringify(checkBooking(x)));
list(good);
list({ ...good, seats: 200 });
list({});
list({ labId: 7, start: '2026-10-05 09:00', end: null, seats: '20' });
list({ ...good, seats: 0, 'a/b~c': 1, role: 'ADMIN' });
list({ ...good, seats: 2.5 });
const errors = checkBooking({ ...good, labId: undefined, role: 'ADMIN' });
show(problem('VALIDATION', { count: errors.length, errors }, req('en;q=0.9')));
`,
  giai: String.raw`
function pickLanguage(header) {
  let best = null;
  for (const entry of String(header || '').split(',')) {
    const [tag, ...options] = entry.split(';').map((x) => x.trim());
    const language = tag.split('-')[0].toLowerCase();
    const q = options.find((o) => o.startsWith('q='));
    const weight = q ? Number(q.slice(2)) : 1;
    if (!['vi', 'en'].includes(language) || !(weight > 0)) continue;
    if (!best || weight > best.weight) best = { language, weight };
  }
  return best ? best.language : 'vi';
}

function problem(code, params, req) {
  const known = Object.prototype.hasOwnProperty.call(KINDS, code);
  const name = known ? code : 'INTERNAL';
  const values = known ? params || {} : {};
  const kind = KINDS[name];
  const language = pickLanguage(req.headers['accept-language']);
  const fill = (text) => text.replace(/\{(\w+)\}/g, (all, key) => (key in values ? String(values[key]) : all));
  const body = {
    type: BASE + name.toLowerCase().replace(/_/g, '-'),
    title: fill(kind.title[language]),
    status: kind.status,
    detail: fill(kind.detail[language]),
    instance: req.path,
    code: name,
  };
  if (values.errors) body.errors = values.errors;
  return {
    status: kind.status,
    headers: { 'Content-Type': 'application/problem+json', 'Content-Language': language, Vary: 'Accept-Language' },
    body,
  };
}

function checkBooking(input) {
  const errors = [];
  const add = (field, code) => errors.push({ pointer: '/' + field.replace(/~/g, '~0').replace(/\//g, '~1'), code });
  const TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
  for (const field of ['labId', 'start', 'end']) {
    const value = input[field];
    if (value === undefined) add(field, 'REQUIRED');
    else if (typeof value !== 'string') add(field, 'TYPE');
    else if (field !== 'labId' && !TIME.test(value)) add(field, 'FORMAT');
  }
  if (input.seats !== undefined) {
    if (typeof input.seats !== 'number') add('seats', 'TYPE');
    else if (!Number.isInteger(input.seats) || input.seats < 1 || input.seats > 200) add('seats', 'RANGE');
  }
  for (const field of Object.keys(input)) if (!['labId', 'start', 'end', 'seats'].includes(field)) add(field, 'UNKNOWN');
  return errors;
}
`,
  rubric: rubric([
    ['behaviour', 'All lines match: language choice with q values, three documents, field errors in the right order.', 'Mọi dòng khớp: chọn ngôn ngữ theo q, ba tài liệu lỗi, lỗi trường đúng thứ tự.', 1.2],
    ['safety', 'An unknown code never leaks parameters; codes and types stay the same in both languages.', 'Mã lạ không bao giờ làm lộ tham số; mã và type giống nhau ở cả hai ngôn ngữ.', 0.5],
    ['readable', 'One function builds every document; no text is repeated outside the catalogue.', 'Một hàm dựng mọi tài liệu lỗi; không câu chữ nào lặp lại ngoài danh mục.', 0.3],
  ]),
  sai: [
    ['bỏ qua q', 'const weight = q ? Number(q.slice(2)) : 1;', 'const weight = 1;'],
    ['q=0 vẫn được chọn', '!(weight > 0)', 'false'],
    ['lộ tham số của lỗi lạ', 'const values = known ? params || {} : {};', 'const values = params || {};'],
    ['pointer thoát sai thứ tự', "field.replace(/~/g, '~0').replace(/\\//g, '~1')", "field.replace(/\\//g, '~1').replace(/~/g, '~0')"],
    ['quên Vary', ", Vary: 'Accept-Language'", ''],
    ['nhận số lẻ', '!Number.isInteger(input.seats) || ', ''],
  ],
  dung: [
    ['kiểm số nguyên bằng phép dư', '!Number.isInteger(input.seats)', 'input.seats % 1 !== 0'],
    ['đổi _ bằng split', "name.toLowerCase().replace(/_/g, '-')", "name.split('_').join('-').toLowerCase()"],
  ],
});

const Q2 = codeQ({
  id: 'PE-2', points: 2,
  en: `<p><b>Q2. Two versions of one booking.</b> The bookings are stored once (${c('ROWS')}, given). ${c('/v1')} is old: it calls the lab ${c('room')}, sends times as ${c('"05/10/2026 09:00"')} in Vietnamese time (UTC+7), and knows only the states ${c('CONFIRMED')} and ${c('CANCELLED')}. ${c('/v2')} sends ${c('labId')}, UTC times as ${c('toISOString()')} writes them, and all states. Write ${c('handle(req, now)')}; ${c('now')} is a time stamp in milliseconds.</p><ol>
<li>A header ${c('x-app-version')} listed in ${c('BLOCKED')}: 400 ${c('APP_VERSION_UNSUPPORTED')} with ${c('updateUrl')}, whatever the path, except for ${c('GET /app-config')}, which always answers 200 ${c('{ minVersion }')}.</li>
<li>Paths are ${c('/v1/bookings/<id>')} and ${c('/v2/bookings/<id>')}; anything else is 404 ${c('NOT_FOUND')}.</li>
<li>From ${c('SUNSET')} on, ${c('/v1')} answers 410 ${c('VERSION_GONE')} with the header ${c('Link: <…>; rel="successor-version"')}. Before that every v1 answer (also a 404 for an unknown booking) carries ${c('Deprecation: @<seconds of DEPRECATED>')}, ${c('Sunset')} (HTTP date) and the same ${c('Link')}. The link is the v2 path of the same booking.</li>
<li>v1 shows the states ${c('PENDING')} and ${c('WAITLISTED')} as ${c('CONFIRMED')} and ${c('CANCELLED')}: a pending booking holds the room, a waitlisted one does not.</li></ol>
<p>Views: v1 ${c('{ id, room, from, to, status }')}, v2 ${c('{ id, labId, start, end, status }')}. Errors: ${c('{ code }')} (plus ${c('updateUrl')}). Nothing else of the stored row may leave the server.</p>`,
  vi: `<p><b>Câu 2. Hai phiên bản của một lượt đặt.</b> Lượt đặt chỉ lưu một lần (${c('ROWS')}, cho sẵn). ${c('/v1')} là bản cũ: gọi phòng là ${c('room')}, gửi giờ dạng ${c('"05/10/2026 09:00"')} theo giờ Việt Nam (UTC+7), và chỉ biết hai trạng thái ${c('CONFIRMED')}, ${c('CANCELLED')}. ${c('/v2')} gửi ${c('labId')}, giờ UTC đúng dạng ${c('toISOString()')} và mọi trạng thái. Viết ${c('handle(req, now)')}; ${c('now')} là mốc thời gian tính bằng mili giây.</p><ol>
<li>Header ${c('x-app-version')} nằm trong ${c('BLOCKED')}: 400 ${c('APP_VERSION_UNSUPPORTED')} kèm ${c('updateUrl')}, đường dẫn nào cũng vậy, trừ ${c('GET /app-config')} luôn trả 200 ${c('{ minVersion }')}.</li>
<li>Đường dẫn là ${c('/v1/bookings/<id>')} và ${c('/v2/bookings/<id>')}; ngoài ra là 404 ${c('NOT_FOUND')}.</li>
<li>Từ ${c('SUNSET')} trở đi, ${c('/v1')} trả 410 ${c('VERSION_GONE')} kèm header ${c('Link: <…>; rel="successor-version"')}. Trước đó mọi câu trả lời của v1 (kể cả 404 cho lượt đặt không có) mang ${c('Deprecation: @<số giây của DEPRECATED>')}, ${c('Sunset')} (ngày kiểu HTTP) và cùng ${c('Link')} ấy. Link là đường dẫn v2 của chính lượt đặt đó.</li>
<li>v1 hiện trạng thái ${c('PENDING')} và ${c('WAITLISTED')} thành ${c('CONFIRMED')} và ${c('CANCELLED')}: lượt chờ xác nhận có giữ phòng, lượt trong hàng chờ thì không.</li></ol>
<p>View: v1 ${c('{ id, room, from, to, status }')}, v2 ${c('{ id, labId, start, end, status }')}. Lỗi: ${c('{ code }')} (thêm ${c('updateUrl')}). Không gì khác trong hàng dữ liệu được rời khỏi máy chủ.</p>`,
  cho: String.raw`
'use strict';
const DEPRECATED = Date.UTC(2026, 8, 1);
const SUNSET = Date.UTC(2027, 0, 1);
const BLOCKED = ['android/1.2.0'];
const UPDATE_URL = 'https://labflow.example/app';
const MIN_VERSION = '1.3.0';
const ROWS = {
  bk_1: { id: 'bk_1', lab_id: 'lab_1', user_id: 'u_an', starts: Date.UTC(2026, 9, 5, 2), ends: Date.UTC(2026, 9, 5, 4), status: 'CONFIRMED', internal_note: 'VIP' },
  bk_2: { id: 'bk_2', lab_id: 'lab_2', user_id: 'u_bin', starts: Date.UTC(2026, 9, 31, 18, 30), ends: Date.UTC(2026, 9, 31, 20), status: 'PENDING', internal_note: null },
  bk_3: { id: 'bk_3', lab_id: 'lab_2', user_id: 'u_bin', starts: Date.UTC(2026, 9, 5, 2), ends: Date.UTC(2026, 9, 5, 4), status: 'WAITLISTED', internal_note: null },
};
`,
  viet: String.raw`
function handle(req, now) {
  // TODO
  return { status: 501, headers: {}, body: {} };
}
`,
  chay: String.raw`
const T = Date.UTC(2026, 10, 15);
const go = (label, path, now = T, app) => {
  const r = handle({ method: 'GET', path, headers: app ? { 'x-app-version': app } : {} }, now);
  console.log(label.padEnd(24) + r.status + ' ' + JSON.stringify(r.body));
  if (Object.keys(r.headers).length) console.log('  ' + JSON.stringify(r.headers));
};
go('v2', '/v2/bookings/bk_1');
go('v1', '/v1/bookings/bk_1');
go('v1 pending, next month', '/v1/bookings/bk_2');
go('v1 waitlisted', '/v1/bookings/bk_3');
go('v2 waitlisted', '/v2/bookings/bk_3');
go('v1 unknown booking', '/v1/bookings/bk_9');
go('v2 unknown booking', '/v2/bookings/bk_9');
go('v2 inherited name', '/v2/bookings/constructor');
go('v3', '/v3/bookings/bk_1');
go('v1, last millisecond', '/v1/bookings/bk_1', SUNSET - 1);
go('v1, sunset', '/v1/bookings/bk_1', SUNSET);
go('v2 after the sunset', '/v2/bookings/bk_1', SUNSET);
go('blocked app', '/v2/bookings/bk_1', T, 'android/1.2.0');
go('blocked app, old path', '/v1/bookings/bk_1', SUNSET, 'android/1.2.0');
go('blocked app, config', '/app-config', T, 'android/1.2.0');
go('newer app', '/v2/bookings/bk_1', T, 'android/1.4.0');
`,
  giai: String.raw`
const HOUR = 3600 * 1000;
const two = (n) => String(n).padStart(2, '0');

function vietnamTime(ms) {
  const d = new Date(ms + 7 * HOUR);        // shift, then read the UTC fields
  return two(d.getUTCDate()) + '/' + two(d.getUTCMonth() + 1) + '/' + d.getUTCFullYear() + ' ' + two(d.getUTCHours()) + ':' + two(d.getUTCMinutes());
}
const V1_STATUS = { CONFIRMED: 'CONFIRMED', CANCELLED: 'CANCELLED', PENDING: 'CONFIRMED', WAITLISTED: 'CANCELLED' };
const VIEWS = {
  v1: (r) => ({ id: r.id, room: r.lab_id, from: vietnamTime(r.starts), to: vietnamTime(r.ends), status: V1_STATUS[r.status] }),
  v2: (r) => ({ id: r.id, labId: r.lab_id, start: new Date(r.starts).toISOString(), end: new Date(r.ends).toISOString(), status: r.status }),
};

function handle(req, now) {
  if (req.method === 'GET' && req.path === '/app-config') return { status: 200, headers: {}, body: { minVersion: MIN_VERSION } };
  if (BLOCKED.includes(req.headers['x-app-version'])) {
    return { status: 400, headers: {}, body: { code: 'APP_VERSION_UNSUPPORTED', updateUrl: UPDATE_URL } };
  }
  const m = /^\/(v1|v2)\/bookings\/([^/]+)$/.exec(req.path);
  if (!m) return { status: 404, headers: {}, body: { code: 'NOT_FOUND' } };
  const [, version, id] = m;

  let headers = {};
  if (version === 'v1') {
    const Link = '</v2/bookings/' + id + '>; rel="successor-version"';
    if (now >= SUNSET) return { status: 410, headers: { Link }, body: { code: 'VERSION_GONE' } };
    headers = { Deprecation: '@' + DEPRECATED / 1000, Sunset: new Date(SUNSET).toUTCString(), Link };
  }
  if (!Object.prototype.hasOwnProperty.call(ROWS, id)) return { status: 404, headers, body: { code: 'NOT_FOUND' } };
  return { status: 200, headers, body: VIEWS[version](ROWS[id]) };
}
`,
  rubric: rubric([
    ['behaviour', 'All lines match, including the last millisecond before the sunset and the Vietnamese date that falls on the next day.', 'Mọi dòng khớp, kể cả mili giây cuối trước ngày khai tử và ngày Việt Nam rơi sang hôm sau.', 1.2],
    ['contract', 'One stored row, two views; no internal member can leak, and new states are mapped by meaning.', 'Một hàng lưu trữ, hai view; không trường nội bộ nào lọt ra, trạng thái mới được quy đổi theo ý nghĩa.', 0.5],
    ['readable', 'The versions differ only in their views and headers, not in copied handlers.', 'Hai phiên bản chỉ khác ở view và header, không phải hai handler chép lại.', 0.3],
  ]),
  sai: [
    ['quên múi giờ', 'ms + 7 * HOUR', 'ms'],
    ['biên ngày khai tử', 'now >= SUNSET', 'now > SUNSET'],
    ['WAITLISTED giữ phòng', "WAITLISTED: 'CANCELLED'", "WAITLISTED: 'CONFIRMED'"],
    ['chặn cả app-config', "if (req.method === 'GET' && req.path === '/app-config') return", "if (req.method === 'GET' && req.path === '/app-config' && !BLOCKED.includes(req.headers['x-app-version'])) return"],
    ['404 của v1 mất header', "return { status: 404, headers, body", "return { status: 404, headers: {}, body"],
    ['tra tên thừa kế', 'if (!Object.prototype.hasOwnProperty.call(ROWS, id)) return', 'if (!(id in ROWS)) return'],
  ],
  dung: [
    ['giờ Việt Nam bằng Intl', "  const d = new Date(ms + 7 * HOUR);        // shift, then read the UTC fields\n", "  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short', timeStyle: 'short' }).formatToParts(ms).map((x) => [x.type, x.value]));\n  if (p.day) return p.day + '/' + p.month + '/' + p.year + ' ' + p.hour + ':' + p.minute;\n  const d = new Date(ms + 7 * HOUR);\n"],
    ['tra lượt đặt bằng Object.values', '!Object.prototype.hasOwnProperty.call(ROWS, id)', '!Object.values(ROWS).some((r) => r.id === id)'],
  ],
});

const Q3 = codeQ({
  id: 'PE-3', points: 2,
  en: `<p><b>Q3. A list that stays cheap.</b> ${c('db')} (given) counts every call. Write ${c('list(query)')} for ${c('GET /bookings')}. All query values are text.</p><ul>
<li>Allowed parameters: ${c('labId')}, ${c('from')}, ${c('to')}, ${c('status')}, ${c('sort')}, ${c('fields')}, ${c('include')}, ${c('limit')}. Collect the names of <b>all</b> wrong parameters, sorted, and return ${c('{ status: 400, errors }')} before the database is touched. Wrong means: an unknown name; a status outside ${c('STATUSES')} (a comma-separated list is allowed); a sort outside ${c('SORTS')}; a field outside ${c('FIELDS')}; an include other than ${c('lab')}; a limit that is not a whole number from 1 to 50.</li>
<li>${c('from')} and ${c('to')} mean "overlaps": the booking starts before ${c('to')} and ends after ${c('from')}. Either may be missing.</li>
<li>${c('sort')}: ${c('start')} (default) or ${c('-start')}; at equal start the smaller number in the id comes first in <b>both</b> directions. ${c('limit')}: default 20.</li>
<li>${c('fields')}: only these members, in the order of ${c('FIELDS')}; ${c('id')} is always there. ${c('include=lab')} adds ${c('lab: { id, name }')} at the end, whatever ${c('fields')} says.</li></ul>
<p>Return ${c('{ status: 200, data }')}. With include you may make at most two database calls for a page, however long it is: ${c('db.bookings()')} and ${c('db.labsByIds(ids)')}, with each id once. Without rows, or without include, the second call is not needed.</p>`,
  vi: `<p><b>Câu 3. Một danh sách luôn rẻ.</b> ${c('db')} (cho sẵn) đếm mọi lời gọi. Viết ${c('list(query)')} cho ${c('GET /bookings')}. Mọi giá trị trong query đều là chữ.</p><ul>
<li>Tham số được phép: ${c('labId')}, ${c('from')}, ${c('to')}, ${c('status')}, ${c('sort')}, ${c('fields')}, ${c('include')}, ${c('limit')}. Gom tên <b>mọi</b> tham số sai, đã sắp, và trả ${c('{ status: 400, errors }')} trước khi đụng tới cơ sở dữ liệu. Sai nghĩa là: tên lạ; status ngoài ${c('STATUSES')} (được phép là danh sách cách nhau bằng dấu phẩy); sort ngoài ${c('SORTS')}; trường ngoài ${c('FIELDS')}; include khác ${c('lab')}; limit không phải số nguyên từ 1 tới 50.</li>
<li>${c('from')} và ${c('to')} nghĩa là "có giao": lượt đặt bắt đầu trước ${c('to')} và kết thúc sau ${c('from')}. Có thể thiếu một trong hai.</li>
<li>${c('sort')}: ${c('start')} (mặc định) hoặc ${c('-start')}; cùng giờ bắt đầu thì số nhỏ hơn trong id đứng trước ở <b>cả hai</b> chiều. ${c('limit')}: mặc định 20.</li>
<li>${c('fields')}: chỉ các trường này, theo thứ tự của ${c('FIELDS')}; ${c('id')} luôn có mặt. ${c('include=lab')} thêm ${c('lab: { id, name }')} ở cuối, dù ${c('fields')} ghi gì.</li></ul>
<p>Trả ${c('{ status: 200, data }')}. Có include thì mỗi trang chỉ được gọi cơ sở dữ liệu nhiều nhất hai lần, trang dài mấy cũng vậy: ${c('db.bookings()')} và ${c('db.labsByIds(ids)')}, mỗi id một lần. Không có hàng nào, hoặc không có include, thì không cần lời gọi thứ hai.</p>`,
  cho: String.raw`
'use strict';
const STATUSES = ['PENDING', 'CONFIRMED', 'CANCELLED'];
const SORTS = ['start', '-start'];
const FIELDS = ['id', 'labId', 'start', 'end', 'status'];
const LABS = { lab_1: { id: 'lab_1', name: 'BE-201', capacity: 40, doorCode: '7731' }, lab_2: { id: 'lab_2', name: 'BE-305', capacity: 25, doorCode: '9902' } };
const row = (n, lab, day, a, b, status, user) => ({ id: 'bk_' + n, labId: 'lab_' + lab, start: '2026-10-0' + day + 'T' + a + ':00Z', end: '2026-10-0' + day + 'T' + b + ':00Z', status, userId: user });
const DATA = [
  row(10, 1, 5, '09:00', '11:00', 'CONFIRMED', 'u_an'), row(9, 2, 5, '09:00', '10:00', 'PENDING', 'u_bin'), row(3, 1, 5, '07:00', '09:00', 'CANCELLED', 'u_an'),
  row(4, 1, 5, '11:00', '12:00', 'CONFIRMED', 'u_bin'), row(5, 2, 6, '07:00', '08:00', 'CONFIRMED', 'u_an'),
];
const db = {
  calls: [],
  bookings() { this.calls.push('bookings'); return DATA.map((r) => ({ ...r })); },
  labsByIds(ids) { this.calls.push('labs(' + [...ids].sort().join(',') + ')'); return [...new Set(ids)].map((id) => ({ ...LABS[id] })); },
};
`,
  viet: String.raw`
function list(query) {
  // TODO
  return { status: 200, data: db.bookings() };
}
`,
  chay: String.raw`
const go = (query) => {
  db.calls = [];
  const r = list(query);
  console.log(JSON.stringify(query) + ' -> ' + r.status + ' db=' + (db.calls.join('+') || 'none'));
  if (r.errors) console.log('  ' + JSON.stringify(r.errors));
  else for (const d of r.data) console.log('  ' + JSON.stringify(d));
};
const ids = (query) => { db.calls = []; console.log(JSON.stringify(query) + ' -> ' + list(query).data.map((d) => d.id).join(' ')); };
ids({});
ids({ sort: '-start' });
ids({ from: '2026-10-05T10:00:00Z', to: '2026-10-05T11:00:00Z' });
ids({ from: '2026-10-05T11:00:00Z' });
ids({ to: '2026-10-05T09:00:00Z' });
ids({ status: 'PENDING,CANCELLED' });
ids({ labId: 'lab_2', limit: '1' });
go({ limit: '1' });
go({ fields: 'status,start', limit: '2' });
go({ fields: 'start', include: 'lab' });
go({ labId: 'lab_9', include: 'lab' });
go({ labId: 'lab_1', status: 'CONFIRMED', include: 'lab', fields: 'id' });
go({ sort: 'userId', limit: '0', fields: 'id,userId', include: 'user', status: 'CONFIRMED,OPEN', labid: 'lab_1' });
go({ limit: '51' });
go({ limit: '2.5' });
go({ limit: '' });
go({ status: '' });
`,
  giai: String.raw`
const words = (text) => text.split(',');
const CHECKS = {
  labId: () => true,
  from: () => true,
  to: () => true,
  status: (v) => words(v).every((s) => STATUSES.includes(s)),
  sort: (v) => SORTS.includes(v),
  fields: (v) => words(v).every((f) => FIELDS.includes(f)),
  include: (v) => v === 'lab',
  limit: (v) => /^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 50,
};

function list(query) {
  const errors = Object.keys(query).filter((k) => !Object.prototype.hasOwnProperty.call(CHECKS, k) || !CHECKS[k](query[k])).sort();
  if (errors.length) return { status: 400, errors };

  const { labId, from, to, status, sort = 'start', fields, include, limit = '20' } = query;
  const direction = sort === '-start' ? -1 : 1;
  const number = (r) => Number(r.id.split('_')[1]);
  const page = db.bookings()
    .filter((r) => (!labId || r.labId === labId) && (!to || r.start < to) && (!from || r.end > from) && (!status || words(status).includes(r.status)))
    .sort((a, b) => (a.start === b.start ? number(a) - number(b) : (a.start < b.start ? -1 : 1) * direction))
    .slice(0, Number(limit));

  // one query for all labs of the page, instead of one per row
  const labs = new Map();
  if (include && page.length) for (const lab of db.labsByIds([...new Set(page.map((r) => r.labId))])) labs.set(lab.id, { id: lab.id, name: lab.name });

  const wanted = FIELDS.filter((f) => f === 'id' || !fields || words(fields).includes(f));
  const data = page.map((r) => ({ ...Object.fromEntries(wanted.map((f) => [f, r[f]])), ...(include ? { lab: labs.get(r.labId) } : {}) }));
  return { status: 200, data };
}
`,
  rubric: rubric([
    ['behaviour', 'All lines match: overlap edges, both sort directions, sparse fields, every wrong parameter reported at once.', 'Mọi dòng khớp: mép của khoảng giao, hai chiều sắp xếp, chọn trường, mọi tham số sai báo cùng lúc.', 1.1],
    ['cost', 'At most two database calls for a page, and none for a refused request.', 'Mỗi trang nhiều nhất hai lời gọi cơ sở dữ liệu, request bị từ chối thì không gọi lần nào.', 0.5],
    ['allow-list', 'Members and parameters come from allow-lists; neither userId nor the door code can appear.', 'Trường và tham số lấy từ danh sách cho phép; userId và mã cửa không thể xuất hiện.', 0.4],
  ]),
  sai: [
    ['chạm mép tính là giao', "(!from || r.end > from)", "(!from || r.end >= from)"],
    ['N+1', 'if (include && page.length) for (const lab of db.labsByIds([...new Set(page.map((r) => r.labId))])) labs.set', 'if (include) for (const r of page) for (const lab of db.labsByIds([r.labId])) labs.set'],
    ['lộ mã cửa', '{ id: lab.id, name: lab.name }', 'lab'],
    ['đảo cả khoá phụ', 'a.start === b.start ? number(a) - number(b)', 'a.start === b.start ? (number(a) - number(b)) * direction'],
    ['bỏ qua tham số lạ', '!Object.prototype.hasOwnProperty.call(CHECKS, k) || !CHECKS[k](query[k])', 'CHECKS[k] && !CHECKS[k](query[k])'],
    ['nhận limit lẻ', '/^\\d+$/.test(v) && ', ''],
  ],
  dung: [
    ['sắp hai lần', '.sort((a, b) => (a.start === b.start ? number(a) - number(b) : (a.start < b.start ? -1 : 1) * direction))', '.sort((a, b) => number(a) - number(b)).sort((a, b) => a.start.localeCompare(b.start) * direction)'],
    ['gọi labsByIds với id lặp trong Set khác', '[...new Set(page.map((r) => r.labId))]', 'page.map((r) => r.labId).filter((x, i, all) => all.indexOf(x) === i)'],
  ],
});

const Q4 = codeQ({
  id: 'PE-4', points: 2,
  en: `<p><b>Q4. Two managers, one lab.</b> Write ${c('handle(req)')} for ${c('/labs/<id>')} on top of ${c('store')} (given). Each lab has a ${c('version')}; its strong ETag is ${c('"<id>-v<version>"')}, with the double quotes. Return ${c('{ status, headers, body }')}; ${c('body')} is ${c('null')} when there is none, an error is ${c('{ code }')}.</p><ul>
<li><b>GET</b>: 200 with ${c('ETag')} and ${c('Cache-Control: private, no-cache')}. If ${c('if-none-match')} is ${c('*')} or lists the current tag (several tags are separated by commas, a prefix ${c('W/')} is ignored here): 304 with the same headers and no body.</li>
<li><b>PATCH</b> is a JSON Merge Patch (${c('req.body')} is already an object). The members ${c('id')} and ${c('version')} may not be sent and unknown members do not exist: 400 ${c('VALIDATION')}. Allowed: ${c('name')} (text, not removable), ${c('capacity')} (whole number above 0, not removable), ${c('note')} (text; ${c('null')} removes it, then the member is absent).</li>
<li>PATCH with ${c('if-match')}: when the tag is not the current one, 412 ${c('PRECONDITION_FAILED')}, the header ${c('ETag')} shows the current tag, nothing changes. ${c('W/')} tags never match here. ${c('*')} matches every existing lab. Without the header the PATCH is accepted, as before.</li>
<li>The version grows by one only when something really changed. Success: 200 with the new ${c('ETag')} and the lab.</li>
<li>Unknown lab: 404 ${c('NOT_FOUND')}. Other methods: 405 ${c('METHOD_NOT_ALLOWED')} with ${c('Allow: GET, HEAD, PATCH')} (HEAD is answered by the framework and never reaches your function). The order of checks is 404, 405, 412, 400.</li></ul>
<p>The view of a lab is ${c('{ id, name, capacity, note? }')} in this order.</p>`,
  vi: `<p><b>Câu 4. Hai người quản lý, một phòng.</b> Viết ${c('handle(req)')} cho ${c('/labs/<id>')} trên ${c('store')} (cho sẵn). Mỗi phòng có ${c('version')}; ETag mạnh của nó là ${c('"<id>-v<version>"')}, kèm cả dấu ngoặc kép. Trả ${c('{ status, headers, body }')}; không có thì ${c('body')} là ${c('null')}, lỗi là ${c('{ code }')}.</p><ul>
<li><b>GET</b>: 200 kèm ${c('ETag')} và ${c('Cache-Control: private, no-cache')}. Nếu ${c('if-none-match')} là ${c('*')} hoặc có chứa nhãn hiện tại (nhiều nhãn cách nhau bằng dấu phẩy, tiền tố ${c('W/')} ở đây bỏ qua): 304 với cùng các header và không có body.</li>
<li><b>PATCH</b> là JSON Merge Patch (${c('req.body')} đã là object). Không được gửi ${c('id')} và ${c('version')}, trường lạ thì không tồn tại: 400 ${c('VALIDATION')}. Được phép: ${c('name')} (chữ, không bỏ được), ${c('capacity')} (số nguyên trên 0, không bỏ được), ${c('note')} (chữ; ${c('null')} thì bỏ, sau đó trường này vắng mặt).</li>
<li>PATCH có ${c('if-match')}: nhãn không phải nhãn hiện tại thì 412 ${c('PRECONDITION_FAILED')}, header ${c('ETag')} cho biết nhãn hiện tại, không đổi gì. Nhãn ${c('W/')} không bao giờ khớp ở đây. ${c('*')} khớp mọi phòng đang có. Không gửi header thì PATCH vẫn được nhận như trước.</li>
<li>Version chỉ tăng một khi có thứ thật sự thay đổi. Thành công: 200 kèm ${c('ETag')} mới và phòng.</li>
<li>Phòng không có: 404 ${c('NOT_FOUND')}. Phương thức khác: 405 ${c('METHOD_NOT_ALLOWED')} kèm ${c('Allow: GET, HEAD, PATCH')} (HEAD do framework trả lời, không tới hàm của bạn). Thứ tự kiểm là 404, 405, 412, 400.</li></ul>
<p>View của phòng là ${c('{ id, name, capacity, note? }')} theo thứ tự này.</p>`,
  cho: String.raw`
'use strict';
const store = new Map([
  ['lab_1', { id: 'lab_1', name: 'BE-201', capacity: 40, note: 'Projector is new', version: 7, updatedBy: 'u_lan' }],
  ['lab_2', { id: 'lab_2', name: 'BE-305', capacity: 25, version: 1, updatedBy: 'u_root' }],
]);
`,
  viet: String.raw`
function handle(req) {
  // TODO
  return { status: 501, headers: {}, body: null };
}
`,
  chay: String.raw`
const go = (label, method, path, headers = {}, body) => {
  const r = handle({ method, path, headers, body });
  console.log(label.padEnd(30) + r.status + ' ' + JSON.stringify(r.headers) + ' ' + JSON.stringify(r.body));
  return r;
};
go('GET', 'GET', '/labs/lab_1');
go('same tag', 'GET', '/labs/lab_1', { 'if-none-match': '"lab_1-v7"' });
go('one of three, weak', 'GET', '/labs/lab_1', { 'if-none-match': '"x", W/"lab_1-v7" , "y"' });
go('star', 'GET', '/labs/lab_1', { 'if-none-match': '*' });
go('old tag', 'GET', '/labs/lab_1', { 'if-none-match': '"lab_1-v6"' });
go('Lan saves', 'PATCH', '/labs/lab_1', { 'if-match': '"lab_1-v7"' }, { capacity: 42 });
go('Root saves the old copy', 'PATCH', '/labs/lab_1', { 'if-match': '"lab_1-v7"' }, { capacity: 30 });
go('old copy and bad body', 'PATCH', '/labs/lab_1', { 'if-match': '"lab_1-v7"' }, { capacity: -1 });
go('weak tag cannot save', 'PATCH', '/labs/lab_1', { 'if-match': 'W/"lab_1-v8"' }, { capacity: 30 });
go('remove the note', 'PATCH', '/labs/lab_1', { 'if-match': '*' }, { note: null });
go('remove it again: no change', 'PATCH', '/labs/lab_1', {}, { note: null });
go('same values: no change', 'PATCH', '/labs/lab_1', {}, { name: 'BE-201', capacity: 42 });
go('empty patch', 'PATCH', '/labs/lab_1', {}, {});
for (const bad of [{ name: null }, { capacity: 2.5 }, { capacity: '40' }, { version: 1 }, { id: 'lab_9' }, { doorCode: '1' }, { note: 5 }]) go(JSON.stringify(bad), 'PATCH', '/labs/lab_1', {}, bad);
go('half good, half bad', 'PATCH', '/labs/lab_2', {}, { name: 'NEW', color: 'red' });
go('lab_2 is untouched', 'GET', '/labs/lab_2');
go('unknown lab', 'DELETE', '/labs/lab_9');
go('DELETE', 'DELETE', '/labs/lab_2');
`,
  giai: String.raw`
const RULES = {
  name: (v) => typeof v === 'string',
  capacity: (v) => Number.isInteger(v) && v > 0,
  note: (v) => typeof v === 'string' || v === null,
};
const tagOf = (lab) => '"' + lab.id + '-v' + lab.version + '"';
const view = (lab) => ({ id: lab.id, name: lab.name, capacity: lab.capacity, ...(lab.note === undefined ? {} : { note: lab.note }) });
const tags = (header) => header.split(',').map((t) => t.trim());

function handle(req) {
  const fail = (status, code, headers = {}) => ({ status, headers, body: { code } });
  const m = /^\/labs\/([^/]+)$/.exec(req.path);
  const lab = m && store.get(m[1]);
  if (!lab) return fail(404, 'NOT_FOUND');
  if (req.method !== 'GET' && req.method !== 'PATCH') return fail(405, 'METHOD_NOT_ALLOWED', { Allow: 'GET, HEAD, PATCH' });

  if (req.method === 'GET') {
    const headers = { ETag: tagOf(lab), 'Cache-Control': 'private, no-cache' };
    const known = tags(req.headers['if-none-match'] || '').map((t) => t.replace(/^W\//, ''));
    if (known.includes('*') || known.includes(tagOf(lab))) return { status: 304, headers, body: null };
    return { status: 200, headers, body: view(lab) };
  }

  const ifMatch = req.headers['if-match'];
  if (ifMatch !== undefined && !tags(ifMatch).some((t) => t === '*' || t === tagOf(lab))) {
    return fail(412, 'PRECONDITION_FAILED', { ETag: tagOf(lab) });
  }
  const names = Object.keys(req.body);
  const valid = names.every((k) => Object.prototype.hasOwnProperty.call(RULES, k) && RULES[k](req.body[k]));
  if (!valid) return fail(400, 'VALIDATION');              // checked as a whole, before anything is written

  let changed = false;
  for (const k of names) {
    const value = req.body[k] === null ? undefined : req.body[k];
    if (lab[k] === value) continue;
    if (value === undefined) delete lab[k]; else lab[k] = value;
    changed = true;
  }
  if (changed) lab.version += 1;
  return { status: 200, headers: { ETag: tagOf(lab) }, body: view(lab) };
}
`,
  rubric: rubric([
    ['behaviour', 'All lines match: 304, 412 with the current tag, merge patch, no new version without a change.', 'Mọi dòng khớp: 304, 412 kèm nhãn hiện tại, merge patch, không tăng version khi không đổi gì.', 1.2],
    ['atomic', 'A refused PATCH leaves the stored lab untouched: everything is checked before the first write.', 'PATCH bị từ chối không đụng tới dữ liệu: kiểm hết rồi mới ghi.', 0.5],
    ['readable', 'Tags are built and compared in one place; the view never shows version or updatedBy.', 'Nhãn được dựng và so ở một chỗ; view không bao giờ lộ version hay updatedBy.', 0.3],
  ]),
  sai: [
    ['nhãn yếu ghi được', "tags(ifMatch).some((t) => t === '*' || t === tagOf(lab))", "tags(ifMatch).map((t) => t.replace(/^W\\//, '')).some((t) => t === '*' || t === tagOf(lab))"],
    ['luôn tăng version', 'if (changed) lab.version += 1;', 'lab.version += 1;'],
    ['note null được lưu', 'if (value === undefined) delete lab[k]; else lab[k] = value;', 'lab[k] = req.body[k];'],
    ['412 thiếu nhãn hiện tại', "'PRECONDITION_FAILED', { ETag: tagOf(lab) }", "'PRECONDITION_FAILED'"],
    ['bỏ If-Match', 'ifMatch !== undefined && ', 'false && '],
    ['lộ updatedBy', "capacity: lab.capacity, ...(", "capacity: lab.capacity, updatedBy: lab.updatedBy, ...("],
  ],
  dung: [
    ['bỏ W/ bằng slice', "t.replace(/^W\\//, '')", "(t.startsWith('W/') ? t.slice(2) : t)"],
    ['đường dẫn cắt bằng split', "const m = /^\\/labs\\/([^/]+)$/.exec(req.path);", "const doan = req.path.split('/');\n  const m = doan.length === 3 && doan[1] === 'labs' ? [null, doan[2]] : null;"],
  ],
});

const Q5 = codeQ({
  id: 'PE-5', points: 2,
  en: `<p><b>Q5. No event lost, no e-mail sent twice.</b> The block above simulates a database with transactions: ${c('tx(fn)')} runs ${c('fn(t)')} and keeps the changes of ${c('t.bookings')}, ${c('t.outbox')} and ${c('t.done')} only when ${c('fn')} does not throw. ${c('crash(name)')} throws when the harness wants the process to die at this point. Write three functions.</p><ul>
<li>${c('bookLab(labId)')}: in <b>one</b> transaction store the booking ${c('{ id, labId }')} with ${c('t.nextId()')} and an outbox row ${c('{ id: "ev_" + booking id, type: "booking.created", data: { bookingId, labId }, sent: false }')}. Call ${c("crash('book')")} as the last line inside the transaction. Return the booking id.</li>
<li>${c('relay()')}: publish every unsent outbox row in order with ${c('bus.push({ id, type, data })')}, then call ${c("crash('relay')")}, then mark the row as sent in a transaction. Return the number of rows it marked.</li>
<li>${c('consume(message)')}: send one e-mail per event, however often the message comes. In one transaction: if ${c('t.done')} already has the id, return ${c('"duplicate"')}; otherwise add the id and push ${c('{ to: data.bookingId, type }')} to ${c('t.emails')} (the queue of the mail server, part of the same transaction). Call ${c("crash('consume')")} at the end of the transaction. Return ${c('"sent"')}.</li></ul>
<p>The harness repeats whatever died, as a supervisor does.</p>`,
  vi: `<p><b>Câu 5. Không mất sự kiện nào, không gửi email nào hai lần.</b> Khối ở trên giả lập một cơ sở dữ liệu có transaction: ${c('tx(fn)')} chạy ${c('fn(t)')} và chỉ giữ thay đổi của ${c('t.bookings')}, ${c('t.outbox')}, ${c('t.done')} khi ${c('fn')} không ném lỗi. ${c('crash(tên)')} ném lỗi khi bộ chạy muốn tiến trình chết đúng chỗ đó. Viết ba hàm.</p><ul>
<li>${c('bookLab(labId)')}: trong <b>một</b> transaction, lưu lượt đặt ${c('{ id, labId }')} với ${c('t.nextId()')} và một hàng outbox ${c('{ id: "ev_" + id lượt đặt, type: "booking.created", data: { bookingId, labId }, sent: false }')}. Gọi ${c("crash('book')")} ở dòng cuối cùng bên trong transaction. Trả về id lượt đặt.</li>
<li>${c('relay()')}: phát mọi hàng outbox chưa gửi theo thứ tự bằng ${c('bus.push({ id, type, data })')}, rồi gọi ${c("crash('relay')")}, rồi đánh dấu hàng đó đã gửi trong một transaction. Trả về số hàng đã đánh dấu.</li>
<li>${c('consume(message)')}: mỗi sự kiện gửi đúng một email, tin tới bao nhiêu lần cũng vậy. Trong một transaction: nếu ${c('t.done')} đã có id thì trả ${c('"duplicate"')}; không thì thêm id và đẩy ${c('{ to: data.bookingId, type }')} vào ${c('t.emails')} (hàng đợi của máy chủ mail, thuộc cùng transaction). Gọi ${c("crash('consume')")} ở cuối transaction. Trả ${c('"sent"')}.</li></ul>
<p>Bộ chạy sẽ lặp lại thứ vừa chết, như một trình giám sát vẫn làm.</p>`,
  cho: String.raw`
'use strict';
let state = { bookings: [], outbox: [], done: [], emails: [], n: 0 };
const bus = [];
let deaths = [];
function crash(name) {
  if (deaths[0] !== name) return;
  deaths.shift();
  throw new Error('process died: ' + name);
}
function tx(fn) {
  const t = structuredClone(state);
  t.nextId = () => 'bk_' + (++t.n);
  const result = fn(t);              // throws => nothing is kept
  delete t.nextId;
  state = t;
  return result;
}
`,
  viet: String.raw`
function bookLab(labId) {
  // TODO
}

function relay() {
  // TODO
  return 0;
}

function consume(message) {
  // TODO
  return 'sent';
}
`,
  chay: String.raw`
const attempt = (label, fn) => { try { console.log(label.padEnd(28) + fn()); return true; } catch (e) { console.log(label.padEnd(28) + e.message); return false; } };
const show = () => console.log('  bookings=' + state.bookings.map((b) => b.id).join(',') + ' outbox=' + state.outbox.map((e) => e.id + (e.sent ? '+' : '-')).join(',') + ' bus=' + bus.map((m) => m.id).join(',') + ' emails=' + state.emails.map((m) => m.to).join(','));
const drain = () => { for (let i = 0; bus.length && i < 20; i++) { const m = bus[0]; if (attempt('consume ' + m.id, () => consume(m))) bus.shift(); } };

attempt('book lab_1', () => bookLab('lab_1'));
deaths = ['book'];
attempt('book lab_2', () => bookLab('lab_2'));
show();
attempt('book lab_2 again', () => bookLab('lab_2'));
attempt('book lab_1', () => bookLab('lab_1'));
deaths = ['relay'];
attempt('relay', relay);
show();
attempt('relay after the restart', relay);
attempt('relay, nothing left', relay);
show();
deaths = ['consume', 'consume'];
drain();
show();
console.log('one e-mail per booking      ' + (state.emails.length === state.bookings.length && new Set(state.emails.map((m) => m.to)).size === state.bookings.length));
console.log('event                       ' + JSON.stringify(state.outbox[1]));
bus.push({ id: 'ev_bk_1', type: 'booking.created', data: { bookingId: 'bk_1', labId: 'lab_1' } });
drain();
`,
  giai: String.raw`
function bookLab(labId) {
  return tx((t) => {
    const id = t.nextId();
    t.bookings.push({ id, labId });
    t.outbox.push({ id: 'ev_' + id, type: 'booking.created', data: { bookingId: id, labId }, sent: false });
    crash('book');                    // both rows or none
    return id;
  });
}

function relay() {
  let marked = 0;
  for (const row of state.outbox.filter((e) => !e.sent)) {
    bus.push({ id: row.id, type: row.type, data: row.data });   // publish first: at least once
    crash('relay');
    tx((t) => { t.outbox.find((e) => e.id === row.id).sent = true; });
    marked += 1;
  }
  return marked;
}

function consume(message) {
  return tx((t) => {
    if (t.done.includes(message.id)) return 'duplicate';
    t.done.push(message.id);
    t.emails.push({ to: message.data.bookingId, type: message.type });
    crash('consume');                 // the mark and the effect live or die together
    return 'sent';
  });
}
`,
  rubric: rubric([
    ['behaviour', 'All lines match through four deaths: nothing lost, one duplicate message on the bus, one e-mail per booking.', 'Mọi dòng khớp qua bốn lần chết: không mất gì, một tin trùng trên bus, mỗi lượt đặt một email.', 1.2],
    ['order', 'Publish before marking, effect and mark in one transaction; the reasons can be explained.', 'Phát trước rồi mới đánh dấu, tác dụng và dấu nằm trong một transaction; giải thích được lý do.', 0.5],
    ['readable', 'No flags outside the database are needed to remember what happened.', 'Không cần cờ nào ngoài cơ sở dữ liệu để nhớ chuyện đã xảy ra.', 0.3],
  ]),
  sai: [
    ['đánh dấu trước khi phát', "bus.push({ id: row.id, type: row.type, data: row.data });   // publish first: at least once\n    crash('relay');\n    tx((t) => { t.outbox.find((e) => e.id === row.id).sent = true; });", "tx((t) => { t.outbox.find((e) => e.id === row.id).sent = true; });\n    crash('relay');\n    bus.push({ id: row.id, type: row.type, data: row.data });"],
    ['không nhớ id đã xử lý', "if (t.done.includes(message.id)) return 'duplicate';", ''],
    ['hai transaction ở bên nhận', "t.done.push(message.id);\n", "tx((x) => { x.done.push(message.id); }); t.done.push(message.id);\n"],
    ['outbox ghi ngoài transaction', "t.outbox.push({ id: 'ev_' + id,", "state.outbox.push({ id: 'ev_' + id, type: 'booking.created', data: { bookingId: id, labId }, sent: false }); t.outbox.push({ id: 'ev_' + id,"],
    ['relay dừng sau một hàng', 'marked += 1;', 'marked += 1; break;'],
    ['consume lỗi ở mọi lần gọi (không được treo)', 't.done.push(message.id);', 't.done.add(message.id);'],
  ],
  dung: [
    ['trả kết quả qua biến', "crash('consume');                 // the mark and the effect live or die together\n    return 'sent';", "const kq = 'sent';\n    crash('consume');\n    return kq;"],
    ['duyệt outbox bằng chỉ số', "for (const row of state.outbox.filter((e) => !e.sent)) {", "for (let i = 0; i < state.outbox.length; i++) {\n    const row = state.outbox[i];\n    if (row.sent) continue;"],
  ],
});

const huong = (en) => (en
  ? '<p><b>How to take this exam.</b></p><ol><li>Create five files <code>Q1.cjs</code> to <code>Q5.cjs</code>. Copy the starter of each question and write only between the two given blocks.</li><li>Plain <b>Node 22</b>, no packages, no network. Header names in <code>req.headers</code> are lower case.</li><li>Run <code>node Q1.cjs</code>. The output must match the expected output line by line; every expected line was produced by running a reference solution.</li><li>Zip the five files and upload the .zip.</li></ol><p><b>Grading.</b> 2 points per question, 5.0 out of 10 to pass. A question whose output differs can still earn part of its points for the parts that are right. Code that prints the expected text without computing it earns nothing.</p>'
  : '<p><b>Cách làm bài.</b></p><ol><li>Tạo năm tệp <code>Q1.cjs</code> tới <code>Q5.cjs</code>. Chép mã khởi đầu của từng câu và chỉ viết vào giữa hai khối cho sẵn.</li><li>Chỉ dùng <b>Node 22</b>, không cài gói, không gọi mạng. Tên header trong <code>req.headers</code> viết thường.</li><li>Chạy <code>node Q1.cjs</code>. Output phải khớp kết quả mong đợi từng dòng; mọi dòng mong đợi đều do chạy lời giải mẫu mà có.</li><li>Nén năm tệp thành một .zip rồi tải lên.</li></ol><p><b>Cách chấm.</b> Mỗi câu 2 điểm, đạt từ 5,0 trên 10. Câu có output lệch vẫn được điểm cho phần làm đúng. Code in sẵn chữ mong đợi mà không tính toán thì không được điểm.</p>');

export default {
  course: { slug: 'api-design' },
  exams: [{
    kind: 'PE', peType: 'CODE', code: 'PE', source: 'SAMPLE', sortOrder: 10,
    title: B('Practical Exam: five pieces of a real API, run on your machine', 'Thi thực hành: năm mảnh của một API thật, chạy trên máy bạn'),
    description: B('Write the bilingual error format, two living versions, a list without N+1, edits that do not overwrite each other, and an outbox that survives crashes. Node 22 only, submit a .zip.', 'Viết định dạng lỗi song ngữ, hai phiên bản cùng sống, một danh sách không N+1, chỉnh sửa không đè nhau, và một outbox sống sót qua các lần sập. Chỉ Node 22, nộp .zip.'),
    durationMinutes: 120, totalPoints: 10, passMark: 5, isPublished: true,
    instructions: `<div class="ml-en">${huong(true)}</div><div class="ml-vi">${huong(false)}</div>`,
    questions: [Q1, Q2, Q3, Q4, Q5],
  }],
};
