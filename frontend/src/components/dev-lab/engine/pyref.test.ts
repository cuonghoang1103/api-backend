/** npx tsx --test frontend/src/components/dev-lab/engine/pyref.test.ts — chạy chính đoạn mã bằng python3 thật, so từng trạng thái bộ nhớ. */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { BAI_PY, chayPy, type AnhP, type Gia } from './pyref';

/** In ra dãy trạng thái (mỗi lần tên hay list đổi) và những gì chương trình in. List được đánh số theo thứ tự gặp khi đi từ các tên. */
const DO = `
import sys, json, io, types
src = sys.stdin.read(); seen = []; buf = io.StringIO()
def state(f):
    frames = []
    while f:
        if f.f_code.co_filename == '<bai>': frames.append(f)
        f = f.f_back
    num = {}; heap = []
    def g(v):
        if not isinstance(v, list): return v
        if id(v) not in num:
            num[id(v)] = len(num) + 1; i = len(heap); heap.append(None); heap[i] = [g(x) for x in v]
        return {'r': num[id(v)]}
    names = [[[k, g(v)] for k, v in fr.f_locals.items() if not k.startswith('__') and isinstance(v, (list, int, str))] for fr in reversed(frames)]
    s = json.dumps([names, heap])
    if not seen or seen[-1] != s: seen.append(s)
def tr(f, e, a):
    if f.f_code.co_filename != '<bai>': return None
    state(f); return tr
out = sys.stdout; sys.stdout = buf; code = compile(src, '<bai>', 'exec'); sys.settrace(tr); exec(code, {}); sys.settrace(None); sys.stdout = out
print(json.dumps({'s': [json.loads(x) for x in seen], 'out': buf.getvalue().splitlines()}))
`;
const coPy = spawnSync('python3', ['--version']).status === 0;
function gon(x: AnhP) {
  const so = new Map<number, number>(); const vat: unknown[] = []; const o = new Map(x.vat.map((v) => [v.so, v.o]));
  const g = (v: Gia): unknown => { if (typeof v !== 'object') return v; if (!so.has(v.r)) { so.set(v.r, so.size + 1); const i = vat.length; vat.push(null); vat[i] = o.get(v.r)!.map(g); } return { r: so.get(v.r) }; };
  return JSON.stringify([x.khung.map((k) => k.bien.map(([t, v]) => [t, g(v)])), vat]);
}
for (const b of BAI_PY) {
  test(`${b.ma}: từng trạng thái bộ nhớ và chữ in ra đúng như python3`, { skip: coPy ? false : 'máy không có python3' }, () => {
    const r = spawnSync('python3', ['-I', '-c', DO], { input: b.src, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); const that = JSON.parse(r.stdout) as { s: unknown[]; out: string[] };
    const a = chayPy(b); const day: string[] = []; for (const x of a) { const s = gon(x); if (day.at(-1) !== s) day.push(s); }
    assert.deepEqual(day.map((x) => JSON.parse(x)), that.s); assert.deepEqual(a.at(-1)!.out, that.out);
  });
  test(`${b.ma}: đáp án của câu đoán là chữ chương trình in ra; dòng tô có thật`, () => {
    const a = chayPy(b); const ra = b.ma === 'alias' ? a.at(-1)!.out[0] : a.at(-1)!.out.join(' / '); assert.equal(b.dap[b.dung], ra);
    const l = b.src.split('\n'); for (const x of a) { assert.ok(x.ev[0] && x.ev[1]); if (x.ln !== null) assert.ok(l[x.ln - 1].trim(), `dòng ${x.ln}`); for (const t of x.bat) assert.ok(t.startsWith('#') ? x.vat.some((v) => `#${v.so}` === t) : x.khung.some((k) => k.bien.some(([n]) => n === t)), `${t} chưa có`); }
  });
}
