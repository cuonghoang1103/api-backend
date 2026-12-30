import { task } from './_more.mjs';
export { lesson, get, post, error, groups } from './_kit.mjs';

// Các ví dụ, ca kiểm và lời giải được đặt cạnh nhau trong từng bài.
export function exercise(title, source, cases, changes, prose, options = {}) {
  return task(title, source, cases, changes, { ...options, prose: prose.trim().split('\n') });
}

export function read(title, source, cases, prose, options = {}) {
  return exercise(title, source, cases, null, prose, options);
}

export function fix(title, source, cases, changes, prose, options = {}) {
  return exercise(title, source, cases, changes, prose, { ...options, fix: true });
}

export const number = (url, value, setup = '') =>
  ['client.get(' + JSON.stringify(url) + ').json()', value, setup];
export const status = (url, value, setup = '') =>
  ['client.get(' + JSON.stringify(url) + ').status_code', value, setup];
