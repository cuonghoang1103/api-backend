/** Bộ đọc của khoá học báo đúng lúc đang bận loa. npx tsx --test frontend/src/components/sach-hoc/audioBan.test.ts */
import assert from 'node:assert/strict';
import { it } from 'node:test';

import { testCoAlias } from '../../lib/testCoAlias';

testCoAlias(import.meta.url, 'bộ đọc báo bận', () => {
const cho = (ms = 0) => new Promise((r) => { setTimeout(r, ms); });
class Loa extends EventTarget { paused = true; ended = false; error: unknown = null; muted = false; networkState = 1; readyState = 0; currentSrc = ''; volume = 1; preload = ''; dataset: Record<string, string> = {}; duration = 1; currentTime = 0; playbackRate = 1; defaultPlaybackRate = 1; onended: (() => void) | null = null; onerror: (() => void) | null = null; #s = ''; get src() { return this.#s; } set src(v: string) { this.#s = this.currentSrc = v; this.readyState = 0; this.ended = false; this.error = null; this.paused = true; } play() { this.paused = false; return Promise.resolve(); } pause() { this.paused = true; } ra() { this.readyState = 4; } het() { this.ended = true; this.paused = true; this.onended?.(); } hong() { this.error = {}; this.onerror?.(); } }
const ds: Loa[] = []; const G = globalThis as unknown as Record<string, unknown>;
const nha = new EventTarget() as EventTarget & Record<string, unknown>; G.window = nha; G.Audio = class extends Loa { constructor() { super(); ds.push(this); } };
G.document = Object.assign(new EventTarget(), { querySelectorAll: () => [], hidden: false, cookie: '' }); G.localStorage = { getItem: () => null, setItem: () => undefined, removeItem: () => undefined }; nha.localStorage = G.localStorage; nha.location = { pathname: '/language/zh/giao-tiep', origin: 'http://x', href: 'http://x/' };

it('bấm loa: chờ tệp là bận, phát là bận, hết là thôi; tệp hỏng, dừng, tạm dừng đều nhả; khoảng lặng giữa bài nghe vẫn là bận', async () => {
  const { default: api } = await import('@/lib/api'); let tra!: (x: unknown) => void; let hong!: (e: Error) => void; (api as unknown as { post: unknown }).post = () => new Promise((r, j) => { tra = r; hong = j; });
  const { play, stopAudio, tamDungAudio, tiepAudio } = await import('./audio'); const { phaTieng } = await import('@/lib/banTieng'); const url = (u: string) => ({ data: { data: { url: u } } }); assert.equal(phaTieng(), 'im');
  let het = 0; void play({ text: '你好', voice: 'zh-nu' }, () => { het += 1; }); assert.equal(phaTieng(), 'cho', 'đang hỏi máy chủ'); tra(url('/a.mp3')); await cho(); const loa = ds[0]; assert.equal(loa.src, '/a.mp3'); assert.equal(phaTieng(), 'cho', 'đang tải tệp'); loa.ra(); assert.equal(phaTieng(), 'phat');
  assert.equal(tamDungAudio(), true); assert.equal(phaTieng(), 'im', 'người học tạm dừng'); tiepAudio(); assert.equal(phaTieng(), 'phat'); loa.het(); await cho(); assert.equal(het, 1); assert.equal(phaTieng(), 'im');
  void play({ text: '谢谢', voice: 'zh-nu' }); tra(url('/b.mp3')); await cho(); assert.equal(phaTieng(), 'cho'); loa.hong(); await cho(); assert.equal(phaTieng(), 'im', 'tệp hỏng');
  void play({ text: '再见', voice: 'zh-nu' }); hong(new Error('mạng')); await cho(5); assert.equal(phaTieng(), 'im', 'máy chủ lỗi');
  void play({ text: '朋友', voice: 'zh-nu' }); assert.equal(phaTieng(), 'cho'); stopAudio(); assert.equal(phaTieng(), 'im', 'chuyển trang lúc đang chờ'); tra(url('/c.mp3')); await cho(); assert.equal(phaTieng(), 'im', 'tệp về muộn không phát nữa');
  void play([{ text: '', pauseMs: 40 }, { text: '好', voice: 'zh-nu' }]); assert.equal(phaTieng(), 'phat', 'giờ đọc câu hỏi'); await cho(60); assert.equal(phaTieng(), 'cho'); stopAudio(); assert.equal(phaTieng(), 'im');
});
});
