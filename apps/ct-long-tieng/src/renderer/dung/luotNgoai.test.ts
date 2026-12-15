import { describe, expect, it } from 'vitest';
import { NGHI_MS, taoGopLuotNgoai } from './luotNgoai';

let luot: string | null = null;
const layLuotGop = () => luot;
const datLuotGop = (k: string | null) => { luot = k; };
const K = { lay: layLuotGop, dat: datLuotGop };

describe('gộp ⌘Z lời gọi MCP ngoài app', () => {
  it('lời gọi liền nhau chung một khoá lượt, nghỉ lâu ⇒ khoá mới, trả khoá về null', async () => {
    let gio = 1000;
    const khoa: Array<string | null> = [];
    const g = taoGopLuotNgoai(async () => { khoa.push(layLuotGop()); return { ketQua: 1 }; }, K, () => gio);
    await g('them_tu_kho', {});
    gio += 5000;
    await g('them_tu_kho', {});
    expect(layLuotGop()).toBeNull();
    gio += NGHI_MS + 1;
    await g('them_tu_kho', {});
    expect(khoa[0]).toMatch(/^luot:mcp-/);
    expect(khoa[1]).toBe(khoa[0]);
    expect(khoa[2]).not.toBe(khoa[0]);
  });
  it('đang có lượt của Trợ lý trong app ⇒ giữ khoá của nó', async () => {
    datLuotGop('luot:ai-1');
    let thay: string | null = null;
    await taoGopLuotNgoai(async () => { thay = layLuotGop(); return {}; }, K)('doc_du_an', {});
    expect(thay).toBe('luot:ai-1');
    expect(layLuotGop()).toBe('luot:ai-1');
    datLuotGop(null);
  });
});
