import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SAMPLE_SETS } from './onboarding.service.js';
import { MAU_VI } from './onboarding.sampleVi.js';

test('mọi câu của dữ liệu mẫu CT Work đều có bản tiếng Việt, không có bản dịch thừa', () => {
  const can = new Set<string>(['Acceptance criteria']);
  const them = (...x: Array<string | undefined>) => x.forEach((s) => s && can.add(s));
  for (const b of Object.values(SAMPLE_SETS)) {
    them(b.sprintGoal, b.planName);
    b.epics.forEach((e) => them(e.title, e.body));
    b.items.forEach((i) => them(i.title, i.story, ...(i.criteria ?? []), ...(i.subtasks ?? [])));
    b.tests?.forEach((t) => them(t.title, t.preconditions, ...t.steps.flatMap((s) => [s.action, s.expected])));
  }
  assert.deepEqual([...can].filter((s) => !MAU_VI[s]?.trim()), [], 'thiếu bản dịch');
  assert.deepEqual(Object.keys(MAU_VI).filter((s) => !can.has(s)), [], 'bản dịch không còn dùng');
});
