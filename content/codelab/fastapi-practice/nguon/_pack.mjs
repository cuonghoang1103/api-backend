import { make } from './_short.mjs';
export * from './_short.mjs';

export function pack(kind, rows) {
  const exercise = make(kind);
  return rows.map(([name, source, cases, changes, opts], i) =>
    exercise(name, source, cases, changes, { fix: i === 3, ...opts }));
}
export const status = (path,expected,setup='')=>["client.get("+JSON.stringify(path)+").status_code",expected,setup];
export const answer = (path,expected,setup='')=>["client.get("+JSON.stringify(path)+").json()",expected,setup];
