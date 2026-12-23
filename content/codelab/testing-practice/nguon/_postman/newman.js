// A small Newman that runs in your browser: same script API as Postman (pm.test, pm.expect, pm.response, variables),
// but the requests go to postman/api.js in memory. READ ONLY: the grader uses its own copy.
//
//   newman({ name, variable, auth, prerequest, test, item: [ request or folder ] }, { environment, globals, data, ttl, delayRequest })
//   request: { name, method, url, header, auth, body, prerequest, test, wait }   folder: { name, item: [...] }
//   wait: milliseconds before this one request (a virtual clock, nobody really waits)
//   auth: '{{tokenAn}}' = Bearer token · 'none' = No Auth · missing = inherited from the folder, then the collection
//
// Every pm.test becomes one line of the report. An error outside pm.test stops that script and is reported too,
// exactly as Newman does. Differences from the real one:
//   · only the common words of Chai exist (see chai() below); any other word turns the test red and names itself
//   · jsonSchema, responseBody, setNextRequest and dynamic variables such as {{$guid}} are not included
//   · callbacks of pm.sendRequest run at once
//   · when the server cannot be reached, the test script of that request is skipped (Newman still runs it)
import { it, expect, vi } from 'vitest';
import { createApi } from './api.js';

export const pm = {};

const same = (a, b) => JSON.stringify(sortKeys(a)) === JSON.stringify(sortKeys(b));
function sortKeys(v) {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])]));
  return v === undefined ? '(undefined)' : v;
}
const show = (v) => (typeof v === 'string' ? "'" + v + "'" : JSON.stringify(v));
const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);

/* ---------- pm.expect: the Chai words used in the lesson ---------- */
const strict = (target, where) => new Proxy(target, { get(t, k) {
  if (typeof k === 'symbol' || k in t) return t[k];
  throw new TypeError(where + ' has no "' + k + '" in this small Newman (see the list at the top of the file)');
} });
function chai(actual, negative = false, viaLength = false, deep = false) {
  const check = (ok, text) => {
    if (ok === negative) {
      const err = new Error('expected ' + show(actual) + ' to ' + (negative ? 'not ' : '') + text);
      err.name = 'AssertionError';
      throw err;
    }
    return me;
  };
  const size = () => (viaLength ? actual.length : actual);
  const include = (want) => {
    if (typeof actual === 'string') return check(actual.includes(want), 'include ' + show(want));
    if (Array.isArray(actual)) return check(actual.includes(want), 'include ' + show(want));
    return check(!!actual && Object.keys(want).every((k) => (deep ? same(actual[k], want[k]) : actual[k] === want[k])), 'include ' + show(want));
  };
  const isA = (type) => check(typeOf(actual) === String(type).toLowerCase(), 'be a ' + type);
  const self = {
    eql: (want) => check(same(actual, want), 'deeply equal ' + show(want)),
    equal: (want) => check(actual === want, 'equal ' + show(want)),
    include, contain: include,
    a: isA, an: isA,
    oneOf: (list) => check(list.includes(actual), 'be one of ' + show(list)),
    above: (n) => check(size() > n, (viaLength ? 'have a length above ' : 'be above ') + n),
    below: (n) => check(size() < n, (viaLength ? 'have a length below ' : 'be below ') + n),
    least: (n) => check(size() >= n, 'be at least ' + n), most: (n) => check(size() <= n, 'be at most ' + n),
    within: (a, b) => check(size() >= a && size() <= b, 'be within ' + a + '..' + b),
    members: (list) => check(same([...actual].sort(), [...list].sort()), 'have the members ' + show(list)),
    keys: (...k) => check(same(Object.keys(actual).sort(), k.flat().sort()), 'have exactly the keys ' + show(k.flat())),
    property: (key, ...value) => check(!!actual && key in actual && (value.length === 0 || (deep ? same(actual[key], value[0]) : actual[key] === value[0])), 'have property ' + show(key)),
    match: (re) => check(re.test(actual), 'match ' + re),
  };
  const words = { ok: () => check(!!actual, 'be ok'), true: () => check(actual === true, 'be true'), false: () => check(actual === false, 'be false'), null: () => check(actual === null, 'be null'), undefined: () => check(actual === undefined, 'be undefined'), exist: () => check(actual !== null && actual !== undefined, 'exist'), empty: () => check(Object.keys(actual).length === 0, 'be empty') };
  for (const [word, run] of Object.entries(words)) Object.defineProperty(self, word, { get: run });
  for (const word of ['to', 'be', 'been', 'have', 'has', 'and', 'that', 'is', 'at', 'of', 'all', 'with']) Object.defineProperty(self, word, { get: () => me });
  Object.assign(self, { gt: self.above, greaterThan: self.above, gte: self.least, lt: self.below, lessThan: self.below, lte: self.most });
  Object.defineProperty(self, 'deep', { get: () => chai(actual, negative, viaLength, true) });
  const count = (n) => check(actual?.length === n, 'have a length of ' + n);   // .length(2) and .length.above(2), .lengthOf(2) and .lengthOf.at.least(2)
  for (const word of ['length', 'lengthOf']) Object.defineProperty(self, word, { get: () => new Proxy(count, { get: (t, k) => chai(actual, negative, true, deep)[k] }) });
  Object.defineProperty(self, 'not', { get: () => chai(actual, !negative, viaLength, deep) });
  const me = strict(self, 'pm.expect(…)');
  return me;
}

/* ---------- variables: local > data > environment > collection > global ---------- */
function scope(values) {
  return {
    get: (k) => values[k],
    set: (k, v) => { values[k] = v; },
    unset: (k) => { delete values[k]; },
    has: (k) => Object.prototype.hasOwnProperty.call(values, k),
    toObject: () => ({ ...values }),
  };
}

export function newman(collection, options = {}) {
  const { environment = {}, globals = {}, data = [null], ttl = 3600, delayRequest = 0, baseUrl = 'http://localhost:43180' } = options;
  const start = Date.parse('2026-11-24T08:00:00.500Z');
  let clock = start;
  vi.useFakeTimers({ toFake: ['Date'] });
  const tick = (ms) => { clock += ms; vi.setSystemTime(clock); };
  tick(0);
  const handle = createApi({ now: () => clock, ttl });
  const local = {};   // pm.variables.set lives until the end of the run, as in Newman
  const values = { global: { ...globals }, collection: { ...(collection.variable ?? {}) }, environment: { baseUrl, ...environment } };

  function runOnce(row, iteration) {
    const report = (name, error) => it((data.length > 1 ? '[' + (iteration + 1) + '] ' : '') + name, () => { if (error) throw error; expect(error).toBe(null); });

    function send(request) {
      const url = String(request.url);
      if (url.includes('{{baseUrl}}') || !url.startsWith(values.environment.baseUrl)) throw new Error('connect ECONNREFUSED ' + url);
      const headers = {};
      for (const [k, v] of Object.entries(request.headers)) headers[k.toLowerCase()] = String(v);
      return response(handle({ method: request.method, path: encodeURI(url.slice(values.environment.baseUrl.length)).split('?')[0], headers, body: request.body }));
    }
    function response(r) {
      const header = (name) => r.headers[String(name).toLowerCase()];
      const isJson = () => { try { JSON.parse(r.text); } catch { return false; } return /json/.test(header('content-type') ?? ''); };
      const between = (a, b) => () => r.code >= a && r.code <= b;
      const words = {
        json: isJson, withBody: () => r.text !== '',
        ok: () => r.code === 200, accepted: () => r.code === 202, badRequest: () => r.code === 400, unauthorized: () => r.code === 401,
        forbidden: () => r.code === 403, notFound: () => r.code === 404, rateLimited: () => r.code === 429,
        info: between(100, 199), success: between(200, 299), redirection: between(300, 399), clientError: between(400, 499), serverError: between(500, 599), error: between(400, 599),
      };
      const to = (negative) => {
        const need = (ok, text) => { if (ok === negative) { const e = new Error('expected response to ' + (negative ? 'not ' : '') + text); e.name = 'AssertionError'; throw e; } };
        const have = {
          status: (code) => need(r.code === code, 'have status code ' + code + ' but got ' + r.code),
          header: (name, ...value) => need(header(name) !== undefined && (value.length === 0 || header(name) === value[0]), 'have header ' + show(name) + (value.length ? ' = ' + show(value[0]) : '') + ' but got ' + show(header(name))),
          body: (...text) => need(text.length === 0 ? r.text !== '' : text[0] instanceof RegExp ? text[0].test(r.text) : r.text === text[0], 'have the body ' + (text.length ? String(text[0]) : '(any)')),
          jsonBody: (path, ...value) => {
            const whole = path === undefined || typeof path === 'object';
            const got = !isJson() ? undefined : whole ? JSON.parse(r.text) : String(path).split('.').reduce((v, k) => v?.[k], JSON.parse(r.text));
            need(got !== undefined && (whole ? path === undefined || same(got, path) : value.length === 0 || same(got, value[0])), 'have a JSON body' + (path === undefined ? '' : ' with ' + show(path)) + (value.length ? ' = ' + show(value[0]) : ''));
          },
        };
        const be = {};
        for (const [word, ok] of Object.entries(words)) Object.defineProperty(be, word, { get: () => { need(ok(), 'be ' + word + ' but got ' + r.code); return true; } });
        const where = 'pm.response.to' + (negative ? '.not' : '');
        const chain = { have: strict(have, where + '.have'), be: strict(be, where + '.be') };
        if (!negative) Object.defineProperty(chain, 'not', { get: () => to(true) });
        return strict(chain, where);
      };
      return { code: r.code, responseTime: 12, headers: { get: header, has: (n) => header(n) !== undefined }, text: () => r.text, json: () => JSON.parse(r.text), to: to(false) };
    }

    function runRequest(item, chain) {
      tick(delayRequest + (item.wait ?? 0));
      const layers = [local, row ?? {}, values.environment, values.collection, values.global];
      const lookup = (k) => layers.find((l) => Object.prototype.hasOwnProperty.call(l, k))?.[k];
      const fill = (text) => text.replace(/\{\{([^{}]+)\}\}/g, (all, k) => (lookup(k) === undefined ? all : String(lookup(k))));
      const replaceIn = (text) => {   // a value may contain {{another}} variable; stop when nothing changes any more
        let now = String(text);
        for (let i = 0; i < 20 && fill(now) !== now; i++) now = fill(now);
        return now;
      };
      Object.assign(pm, {
        info: { iteration, requestName: item.name },
        variables: { get: lookup, set: (k, v) => { local[k] = v; }, unset: (k) => { delete local[k]; }, has: (k) => lookup(k) !== undefined, toObject: () => Object.assign({}, ...[...layers].reverse()), replaceIn },
        collectionVariables: scope(values.collection),
        environment: scope(values.environment),
        globals: scope(values.global),
        iterationData: scope(row ?? {}),
        expect: (v) => chai(v),
        response: undefined,
        request: undefined,
        test(name, fn) {
          let error = null, answered = fn.length === 0;
          try { fn((e) => { answered = true; if (e) error = e; }); } catch (e) { error = e; }
          if (!error && !answered) error = new Error('done() was never called');
          report(name, error);
        },
        sendRequest(req, done) {
          const r = typeof req === 'string' ? { url: req } : req;
          let res = null, err = null;
          try { res = send({ method: r.method ?? 'GET', url: r.url, headers: Array.isArray(r.header) ? Object.fromEntries(r.header.map((h) => [h.key, h.value])) : r.header ?? {}, body: r.body?.raw }); } catch (e) { err = e; }
          done(err, res);
        },
      });
      const script = (fn, kind) => {
        if (!fn) return;
        try { fn(); } catch (e) { report(e.name + ' in ' + kind + '-script of "' + item.name + '"', e); }
      };

      for (const level of chain) script(level.prerequest, 'prerequest');
      const auth = [...chain].reverse().find((l) => l.auth !== undefined)?.auth ?? 'none';
      const headers = {};
      if (item.body !== undefined) headers['Content-Type'] = 'application/json';
      for (const [k, v] of Object.entries(item.header ?? {})) headers[k] = replaceIn(v);
      if (auth !== 'none') headers.Authorization = 'Bearer ' + replaceIn(auth);
      const url = replaceIn(item.url);
      const sent = url.replace(/[{}]/g, (ch) => (ch === '{' ? '%7B' : '%7D'));
      pm.request = {
        method: item.method ?? 'GET',
        url: { toString: () => sent, getPath: () => sent.replace(/^https?:\/\/[^/]+/, '').split('?')[0] },
        headers: { get: (n) => headers[Object.keys(headers).find((k) => k.toLowerCase() === String(n).toLowerCase())] },
        body: item.body === undefined ? undefined : { mode: 'raw', raw: replaceIn(item.body), toString() { return this.raw; } },
      };
      try {
        pm.response = send({ method: pm.request.method, url, headers, body: pm.request.body?.raw });
      } catch (e) {
        report('request "' + item.name + '": ' + e.message, e);
        return;
      }
      for (const level of chain) script(level.test, 'test');
    }

    (function walk(items, chain) {
      for (const item of items) {
        if (item.item) walk(item.item, [...chain, item]);
        else runRequest(item, [...chain, item]);
      }
    })(collection.item, [collection]);
  }

  data.forEach((row, i) => runOnce(row, i));
  vi.useRealTimers();
}
