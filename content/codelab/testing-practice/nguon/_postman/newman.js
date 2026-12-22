// A small Newman that runs in your browser: same script API as Postman (pm.test, pm.expect, pm.response, variables),
// but the requests go to postman/api.js in memory. READ ONLY: the grader uses its own copy.
//
//   newman({ name, variable, auth, prerequest, test, item: [ request or folder ] }, { environment, globals, data, ttl, delayRequest })
//   request: { name, method, url, header, auth, body, prerequest, test, wait }   folder: { name, item: [...] }
//   wait: milliseconds before this one request (a virtual clock, nobody really waits)
//   auth: '{{tokenAn}}' = Bearer token · 'none' = No Auth · missing = inherited from the folder, then the collection
//
// Every pm.test becomes one line of the report. An error outside pm.test stops that script and is reported too,
// exactly as Newman does. Differences from the real one: callbacks of pm.sendRequest run at once, and only the
// Chai words of lesson 10B.2 exist (see chai() below).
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
function chai(actual, negative = false, viaLength = false) {
  const check = (ok, text) => {
    if (ok === negative) {
      const err = new Error('expected ' + show(actual) + ' to ' + (negative ? 'not ' : '') + text);
      err.name = 'AssertionError';
      throw err;
    }
    return self;
  };
  const size = () => (viaLength ? actual.length : actual);
  const include = (want) => {
    if (typeof actual === 'string') return check(actual.includes(want), 'include ' + show(want));
    if (Array.isArray(actual)) return check(actual.includes(want), 'include ' + show(want));
    return check(!!actual && Object.keys(want).every((k) => same(actual[k], want[k])), 'include ' + show(want));
  };
  const isA = (type) => check(typeOf(actual) === type, 'be a ' + type);
  const self = {
    eql: (want) => check(same(actual, want), 'deeply equal ' + show(want)),
    equal: (want) => check(actual === want, 'equal ' + show(want)),
    include, contain: include,
    a: isA, an: isA,
    oneOf: (list) => check(list.includes(actual), 'be one of ' + show(list)),
    above: (n) => check(size() > n, (viaLength ? 'have a length above ' : 'be above ') + n),
    below: (n) => check(size() < n, (viaLength ? 'have a length below ' : 'be below ') + n),
    lengthOf: (n) => check(actual?.length === n, 'have a length of ' + n),
    property: (key, ...value) => check(!!actual && key in actual && (value.length === 0 || same(actual[key], value[0])), 'have property ' + show(key)),
    match: (re) => check(re.test(actual), 'match ' + re),
  };
  const words = { ok: () => check(!!actual, 'be ok'), true: () => check(actual === true, 'be true'), false: () => check(actual === false, 'be false'), null: () => check(actual === null, 'be null'), undefined: () => check(actual === undefined, 'be undefined'), empty: () => check(Object.keys(actual).length === 0, 'be empty') };
  for (const [word, run] of Object.entries(words)) Object.defineProperty(self, word, { get: run });
  for (const word of ['to', 'be', 'have', 'and', 'that', 'is', 'deep']) Object.defineProperty(self, word, { get: () => self });
  Object.defineProperty(self, 'not', { get: () => chai(actual, !negative, viaLength) });
  Object.defineProperty(self, 'length', { get: () => chai(actual, negative, true) });
  return self;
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
      const need = (ok, text) => { if (!ok) { const e = new Error('expected response to ' + text); e.name = 'AssertionError'; throw e; } };
      const isJson = () => { try { JSON.parse(r.text); } catch { return false; } return /json/.test(header('content-type') ?? ''); };
      const have = {
        status: (code) => need(r.code === code, 'have status code ' + code + ' but got ' + r.code),
        header: (name, value) => {
          need(header(name) !== undefined, 'have header ' + show(name));
          if (value !== undefined) need(header(name) === value, 'have header ' + show(name) + ' = ' + show(value) + ' but got ' + show(header(name)));
        },
        jsonBody: () => need(isJson(), 'have a JSON body'),
      };
      return { code: r.code, responseTime: 12, headers: { get: header, has: (n) => header(n) !== undefined }, text: () => r.text, json: () => JSON.parse(r.text), to: { have, be: { get json() { need(isJson(), 'be json'); return true; } } } };
    }

    function runRequest(item, chain) {
      tick(delayRequest + (item.wait ?? 0));
      const local = {};
      const layers = [local, row ?? {}, values.environment, values.collection, values.global];
      const lookup = (k) => layers.find((l) => Object.prototype.hasOwnProperty.call(l, k))?.[k];
      const replaceIn = (text) => String(text).replace(/\{\{([^{}]+)\}\}/g, (all, k) => (lookup(k) === undefined ? all : String(lookup(k))));
      Object.assign(pm, {
        info: { iteration, requestName: item.name },
        variables: { get: lookup, set: (k, v) => { local[k] = v; }, has: (k) => lookup(k) !== undefined, replaceIn },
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
          try { res = send({ method: r.method ?? 'GET', url: replaceIn(r.url), headers: r.header ?? {}, body: r.body?.raw }); } catch (e) { err = e; }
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
        body: item.body === undefined ? undefined : replaceIn(item.body),
      };
      try {
        pm.response = send({ method: pm.request.method, url, headers, body: pm.request.body });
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
