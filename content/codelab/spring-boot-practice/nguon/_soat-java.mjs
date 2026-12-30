import fs from 'node:fs';
import { strict as assert } from 'node:assert';

const base = new URL('../',import.meta.url);
const independent = JSON.parse(fs.readFileSync(new URL('_doi-chieu-java.json',import.meta.url)));
const problems = [];
let count = 0;
let checked = 0;
const normalize = s => s.trim().replace(/\s+/g,' ');
const claimed = text => text.match(/(?:trả(?: về)?|kết quả là|tổng|cho|dừng ở|hết hạn ở|returns?|yields?|result is|gives?|total|stops? at|expires? at)\s+(-?\d+(?:[.:/,]\d+)*)[.!]?\s*$/iu)?.[1];
for (const file of fs.readdirSync(base).filter(f=>f.includes('__sb-') && f.endsWith('.json'))) {
  const data = JSON.parse(fs.readFileSync(new URL(file,base)));
  for (const [i,ex] of data.exercises.entries()) {
    if(ex.testsJson.loai!=='java') continue;
    count++;
    const id = data.moduleSlug.split('-').slice(1,3).join('')+'-'+(i+1);
    const cases = ex.testsJson.kiem;
    const expected = independent[id];
    if (/^sb-(10|12|13|14|15|16|17|19|20|21)-/.test(data.moduleSlug)) assert.ok(expected, id+' thiếu bảng đối chiếu độc lập');
    const fail = reason => problems.push(id+' '+reason);
    if (new Set(cases.map(c=>normalize(c.mongDoi))).size<2 && !/bất biến/i.test(JSON.stringify(ex.constraints))) fail('chỉ một kết quả');
    if (expected) {
      assert.equal(new Set(Object.values(expected)).size>1,true,id+' thiếu kết quả khác biệt');
      assert.equal(cases.length,Object.keys(expected).length,id);
      for (const c of cases) {
        assert.equal(c.mongDoi.trim(),expected[c.nhap.trim()],id+' '+c.nhap);
        checked++;
      }
    }
    for (const sample of ex.examplesJson) {
      const c=cases.find(c=>normalize(c.nhap)===normalize(sample.input));
      if(!c || normalize(c.mongDoi)!==normalize(sample.output)) fail('ví dụ khác ca chấm');
      for (const text of sample.explanation.split('|||')) {
        const value=sample.output.trim();
        const number=claimed(text);
        if(number && /^-?\d+(?:[.:/,]\d+)*$/.test(value) && number!==value) fail('số trong lời giải thích '+number+' ≠ '+value);
        if(expected && sample===ex.examplesJson[0] && !text.includes(value)) fail('thiếu kết quả trong giải thích');
      }
    }
  }
}
console.log({count,checked,problems});
assert.ok(problems.every(p=>!independent[p.split(' ')[0]]));
