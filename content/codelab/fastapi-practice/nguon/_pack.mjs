import { make } from './_short.mjs';
export * from './_short.mjs';

// Cùng một quy tắc nghiệp vụ được thử ở những nơi khác nhau.
export function pack(kind, shared, rows) {
  const exercise=make(kind);
  return rows.map(([name,story,req,source,cases,changes,flow,errors,opts={}], i)=>{
    const options={...opts,fix:opts.fix??(i===3 && !!changes)};
    return exercise(name,story,req,source,cases,changes,opts.hints??shared.hints,
      flow,errors,opts.tip??shared.tip,options);
  });
}
export const status = (path,expected,setup='')=>["client.get("+JSON.stringify(path)+").status_code",expected,setup];
export const answer = (path,expected,setup='')=>["client.get("+JSON.stringify(path)+").json()",expected,setup];
