/** Bản của máy chủ web và bản của bộ seed phải chọn CÙNG một video cho mọi khoá: npx tsx --test src/services/boCongCu/videoKhoa.test.ts */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
// @ts-expect-error tệp .mjs của bộ seed, không có kiểu
import { videoChinh as cuaSeed } from '../../../scripts/lib/bo-cong-cu.mjs';
import { videoChinh, videoNhomChoKhoa, type VideoCongCu } from './videoKhoa.js';

const doc = (t: string) => JSON.parse(fs.readFileSync(`content/bo-cong-cu/${t}`, 'utf8'));
const video = doc('video.json') as Record<string, VideoCongCu>; const chung = doc('nhom-video.json').chung.id as string;
const khoa = fs.readdirSync('content/bo-cong-cu/khoa').map((f) => doc(`khoa/${f}`));

describe('video của bài Bộ công cụ', () => {
  it('hai bản luật cho cùng kết quả trên mọi khoá', () => { for (const k of khoa) assert.deepEqual(videoChinh(k, video, chung), cuaSeed(k), k.khoa); });
  it('video nhóm chỉ hiện khi mọi thứ nó dạy cài đều cần ngay', () => {
    const docker = khoa.find((k) => k.khoa === 'docker'), pg = khoa.find((k) => k.khoa === 'postgresql');
    assert.equal(videoNhomChoKhoa(docker, 'tool-1-1', video), null, 'khoá Docker không chiếu video cài PostgreSQL');
    assert.ok(videoNhomChoKhoa(docker, 'tool-7-1', video)); assert.ok(videoNhomChoKhoa(pg, 'tool-1-1', video));
  });
});
