// The LabFlow Lite API of Chapter 10B, in memory: same routes, same rules, same answers as postman/server.js.
// Two simplifications so that it can run inside your browser: no network, and the token signature is a small
// checksum instead of HMAC-SHA256 (the real server uses the jose library). READ ONLY: the grader uses its own copy.

const USERS = { an: 'STUDENT', binh: 'STUDENT', thay: 'LECTURER', boss: 'ADMIN' };
const PASSWORD = 'labflow-demo';

const OPEN = 7 * 60;         // 07:00
const CLOSE = 21 * 60;       // 21:00
const MAX_MINUTES = 240;     // at most 4 hours
const APPROVAL_SEATS = 30;   // a student needs approval ABOVE 30 seats

/* ---------- tokens: header.payload.signature, base64url like a JWT ---------- */
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export function encode(value) {
  const text = JSON.stringify(value);
  let out = '';
  for (let i = 0; i < text.length; i += 3) {
    const n = (text.charCodeAt(i) << 16) | ((text.charCodeAt(i + 1) || 0) << 8) | (text.charCodeAt(i + 2) || 0);
    out += ABC[(n >> 18) & 63] + ABC[(n >> 12) & 63] + (i + 1 < text.length ? ABC[(n >> 6) & 63] : '') + (i + 2 < text.length ? ABC[n & 63] : '');
  }
  return out;
}
export function decode(part) {
  let bits = 0, size = 0, text = '';
  for (const ch of part) {
    const v = ABC.indexOf(ch);
    if (v < 0) throw new Error('not base64url');
    bits = (bits << 6) | v;
    size += 6;
    if (size >= 8) { size -= 8; text += String.fromCharCode((bits >> size) & 255); }
  }
  return JSON.parse(text);
}
function signature(text) {
  let h = 2166136261;
  for (const ch of 'server-secret' + text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return encode(h);
}

export function createApi({ now = () => Date.now(), ttl = 3600 } = {}) {
  let rows = [];
  const seconds = () => Math.floor(now() / 1000);

  function sign(id, role) {
    const body = encode({ alg: 'HS256' }) + '.' + encode({ sub: id, role, exp: seconds() + ttl });
    return body + '.' + signature(body);
  }
  // → { id, role } or null when the token must be refused
  function verify(token) {
    try {
      const [head, payload, sig] = token.split('.');
      const alg = decode(head).alg;
      if (alg !== 'HS256') return null;
      if (sig !== signature(head + '.' + payload)) return null;
      const claims = decode(payload);
      if (claims.exp <= seconds()) return null;
      return { id: claims.sub, role: claims.role };
    } catch {
      return null;
    }
  }

  const reply = (code, body, headers = {}) => ({
    code,
    headers: body === undefined ? headers : { 'content-type': 'application/json; charset=utf-8', ...headers },
    text: body === undefined ? '' : JSON.stringify(body),
  });
  const fail = (code, name, extra = {}) => reply(code, { error: { code: name, ...extra } });
  const toPublic = (b) => ({ id: b.id, lab: b.lab, date: b.date, start: b.start, end: b.end, seats: b.seats, status: b.status, minutes: b.minutes });
  const minutes = (hhmm) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3));

  function validate(input) {
    const details = [];
    const allowed = ['lab', 'date', 'start', 'end', 'seats'];
    const time = /^([01]\d|2[0-3]):[0-5]\d$/;
    const text = (path, re, message) => {
      if (typeof input[path] !== 'string') details.push({ path, message: 'Invalid input: expected string, received ' + (input[path] === undefined ? 'undefined' : typeof input[path]) });
      else if (!re.test(input[path])) details.push({ path, message });
    };
    text('lab', /^[A-Z]{2}-\d{3}$/, 'lab must look like BE-201');
    text('date', /^\d{4}-\d{2}-\d{2}$/, 'Invalid ISO date');
    text('start', time, 'time must be HH:MM between 00:00 and 23:59');
    text('end', time, 'time must be HH:MM between 00:00 and 23:59');
    if (typeof input.seats !== 'number') details.push({ path: 'seats', message: 'Invalid input: expected number, received ' + (input.seats === undefined ? 'undefined' : typeof input.seats) });
    else if (!Number.isInteger(input.seats) || input.seats < 1 || input.seats > 200) details.push({ path: 'seats', message: 'seats must be 1 to 200' });
    for (const key of Object.keys(input)) if (!allowed.includes(key)) details.push({ path: '', message: 'Unrecognized key: "' + key + '"' });
    return details;
  }
  function brokenRule(start, end) {
    if (start % 30 !== 0 || end % 30 !== 0) return 'OFF_GRID';
    if (end <= start) return 'END_BEFORE_START';
    if (start < OPEN || end > CLOSE) return 'OUTSIDE_HOURS';
    if (end - start > MAX_MINUTES) return 'TOO_LONG';
    return null;
  }

  function book(user, input) {
    const details = validate(input);
    if (details.length) return fail(400, 'VALIDATION', { details });
    const rule = brokenRule(minutes(input.start), minutes(input.end));
    if (rule) return fail(422, rule);
    const taken = rows.some((b) => b.lab === input.lab && b.date === input.date && b.start < input.end && input.start < b.end);
    if (taken) return fail(409, 'OVERLAP');
    const pending = user.role === 'STUDENT' && input.seats > APPROVAL_SEATS;
    const booking = { id: rows.length + 1, userId: user.id, ...input, minutes: minutes(input.end) - minutes(input.start), status: pending ? 'PENDING' : 'CONFIRMED' };
    rows.push(booking);
    return reply(201, toPublic(booking), { location: '/api/bookings/' + booking.id });
  }

  // One request in, one response out: { code, headers, text }
  return function handle({ method, path, headers, body }) {
    const route = method + ' ' + path;
    if (route === 'POST /api/test/reset') { rows = []; return reply(204); }
    if (route === 'GET /api/health') return reply(200, { status: 'ok' });
    let input = {};
    if (body) { try { input = JSON.parse(body); } catch { return fail(400, 'BAD_JSON'); } }
    if (route === 'POST /api/login') {
      const role = Object.hasOwn(USERS, String(input.username)) ? USERS[input.username] : null;   // not "constructor" and the like
      if (!role || input.password !== PASSWORD) return fail(401, 'BAD_LOGIN');
      return reply(200, { token: sign(input.username, role), expiresIn: ttl, user: { id: input.username, role } });
    }

    const auth = headers.authorization ?? '';
    const user = auth.startsWith('Bearer ') ? verify(auth.slice(7)) : null;
    if (!user) return fail(401, 'UNAUTHENTICATED');

    if (route === 'POST /api/bookings') return book(user, input);
    if (route === 'GET /api/bookings') return reply(200, rows.filter((b) => b.userId === user.id).map(toPublic));
    if (route === 'GET /api/admin/bookings') {
      if (user.role !== 'ADMIN') return fail(403, 'FORBIDDEN');
      return reply(200, rows.map(toPublic));
    }
    const one = /^GET \/api\/bookings\/([^/]+)$/.exec(route);
    if (one) {
      const booking = rows.find((b) => b.id === Number(one[1]));
      const mine = booking && (booking.userId === user.id || user.role === 'ADMIN');
      if (!mine) return fail(404, 'NOT_FOUND');
      return reply(200, toPublic(booking));
    }
    return fail(404, 'NOT_FOUND');
  };
}
