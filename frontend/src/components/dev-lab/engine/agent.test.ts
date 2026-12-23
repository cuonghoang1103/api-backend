/** npx tsx --test frontend/src/components/dev-lab/engine/agent.test.ts — chạy chính đoạn mã vòng lặp trên màn hình, model là kịch bản. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { BAI_AGENT, chayAgent, inGoi, MA_AGENT, RISKY, TU_CHOI, type Quyet, type Tra } from './agent';

type Tin = { role: string; text?: string; tool?: string; args?: Record<string, string | number> };
async function chayThat(b: (typeof BAI_AGENT)[number], quyet: Quyet, n: 0 | 1) {
  const messages: Tin[] = [{ role: 'user', text: b.hoi[n] }]; let goi = 0; let hoi = 0; let i = 0; let khong = false; const soTin: number[] = [];
  const doi = (t: Tra): Tin => ('text' in t ? { role: 'model', text: t.text[n] } : { role: 'model', ...t });
  const model = async (m: Tin[]) => { soTin.push(m.length); const t = khong ? b.tuChoi! : b.kich[Math.min(goi, b.kich.length - 1)]; goi++; return doi(t); };
  const askPerson = async () => { hoi++; khong = quyet === 'no'; if (khong) i++; return !khong; };
  const run = new Function('model', 'TOOLS', 'RISKY', 'askPerson', 'call', `${MA_AGENT}\nreturn run;`)(model, [], RISKY, askPerson, async () => b.ket[i++]) as (m: Tin[]) => Promise<string>;
  return { ra: await run(messages), messages, goi, hoi, soTin };
}
for (const b of BAI_AGENT) for (const quyet of b.tuChoi ? (['yes', 'no'] as const) : ([null] as const)) for (const n of [0, 1] as const) {
  test(`${b.ma} ${quyet ?? ''} ${n ? 'vi' : 'en'}: tin nhắn, số lần gọi, câu trả về đúng như mã thật`, async () => {
    const t = await chayThat(b, quyet, n); const a = chayAgent(b, quyet); const cuoi = a.at(-1)!;
    assert.deepEqual(cuoi.tin.map((x) => [x.vai, x.chu[n]]), t.messages.map((m) => [m.role, m.text ?? inGoi(m as { tool: string; args: Record<string, string> })]));
    assert.equal(cuoi.goi, t.goi); assert.equal(cuoi.ra![n], t.ra); assert.deepEqual(a.filter((x) => x.pha === 'model' && x.ln === 3).map((x) => x.tin.length), t.soTin);
    if (quyet === 'no') assert.ok(cuoi.tin.some((x) => x.chu[n] === TU_CHOI) && !cuoi.tin.some((x) => /refunded:/.test(x.chu[n])), 'từ chối thì công cụ không chạy');
  });
}
test('chờ duyệt: chưa ai quyết thì dừng đúng ở lời xin hoàn tiền; công cụ chỉ đọc không bị hỏi', () => {
  for (const b of BAI_AGENT) { const a = chayAgent(b, null); assert.equal(!!a.at(-1)!.cho, !!b.tuChoi); assert.ok(a.slice(0, -1).every((x) => !x.cho)); if (b.tuChoi) assert.ok(!a.some((x) => x.tin.some((m) => /refunded:/.test(m.chu[0])))); }
});
test('dòng tô có thật và mọi bước có lời hai thứ tiếng', () => {
  const l = MA_AGENT.split('\n'); const mong: Record<number, RegExp> = { 3: /model\(/, 4: /push\(reply/, 5: /return reply/, 6: /RISKY/, 7: /askPerson/, 8: /call\(/, 9: /role: 'tool'/, 11: /stopped/ };
  for (const b of BAI_AGENT) for (const x of [...chayAgent(b, 'yes'), ...chayAgent(b, 'no')]) { if (x.ln) assert.match(l[x.ln - 1], mong[x.ln]); assert.ok(x.ev[0] && x.ev[1]); }
});
