import { kit } from './_kit.mjs';
export * from './_kit.mjs';
export { action } from './_more.mjs';

// Câu hỏi riêng cho mỗi đề, kèm tình huống và kết quả quan sát.
export function make(kind) {
  const exercise=kit(kind);
  return (name, story, req, code, cases, changes, hints, flow, miss, tip, opts={})=>{
    const [a,b]=miss.split('~');
    const [vi,en]=a.split('|');
    const risk=vi.replace(/^Bạn /,'Nếu bạn ').replace(/\. ([^.]*)\.$/,', $1.');
    const why=(opts.risk??(risk+' '+b.split('|')[0]+'|'+en+' '+b.split('|')[1]))+'~'+tip+'~'+a+'~'+b;
    return exercise(name,story,req,code,cases,changes,hints,flow+'~'+why,{
      ...opts,
      ...(opts.groups?{start:opts.start??code.split(/\n(?=@app\.)/)[0]+'\n'}:{})
    });
  };
}
