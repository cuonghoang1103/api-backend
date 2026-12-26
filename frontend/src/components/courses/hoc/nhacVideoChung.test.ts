/** Dòng nhắc "video này là của bài X" phải có ở CẢ HAI giao diện trang học (cũ và v2): 26/12/2026 chỉ giao diện cũ có, người học dùng v2 không thấy. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test } from 'node:test';
import { NhacVideoChung } from './NhacVideoChung';

(globalThis as { React?: unknown }).React = React;
const goc = { id: 16260, title: '2.B — Slide|||2.B — Học theo slide' };
const khoa = { sections: [{ lessons: [goc] }] } as never;
const ve = (p: object) => renderToStaticMarkup(React.createElement(NhacVideoChung, { course: khoa, bai: { videoChungVoi: goc }, track: 'VI', locale: 'vi', onChonBai: () => {}, ...p } as never));

test('hiện tên bài gốc theo ngôn ngữ, bấm được', () => {
  assert.match(ve({}), /dùng chung với bài: <button[^>]*>2\.B — Học theo slide<\/button><\/p>$/);
  assert.match(ve({ locale: 'en' }), /shared with: <button[^>]*>2\.B — Slide<\/button><\/p>$/);
});
test('không dùng chung, hoặc đang xem YouTube ⇒ không vẽ gì; bài gốc không có trong mục lục ⇒ chữ thường', () => {
  assert.equal(ve({ bai: { videoChungVoi: null } }), '');
  assert.equal(ve({ track: 'YT' }), '');
  assert.doesNotMatch(ve({ course: { sections: [] } }), /<button/);
});
test('cả hai giao diện trang học đều gắn dòng nhắc', () => {
  for (const t of ['../../../app/courses/[slug]/learn/LearnPageClient.tsx', './v2/NoiDungBaiV2.tsx']) assert.match(fs.readFileSync(new URL(t, import.meta.url), 'utf8'), /<NhacVideoChung\b/, t);
});
