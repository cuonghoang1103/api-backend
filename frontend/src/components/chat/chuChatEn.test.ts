import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { it } from 'node:test';
import { CHU_EN } from './chuChatEn';
import { KET_NOI, KY_NANG, PLUGIN } from './claude/ctcCatalog';

// Có dấu tiếng Việt ⇒ phải có bản dịch (L(x) một tham số lặng lẽ giữ tiếng Việt khi thiếu khoá).
const COI_DAU = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i;

it('danh mục kỹ năng / kết nối / plugin: mọi chữ hiển thị đều có bản tiếng Anh', () => {
  for (const muc of [...KY_NANG, ...KET_NOI, ...PLUGIN] as unknown as Array<Record<string, unknown>>) {
    for (const k of ['ten', 'mota', 'viDu', 'nhanNut', 'ghiChu']) {
      const v = muc[k];
      if (typeof v === 'string' && COI_DAU.test(v)) assert.ok(CHU_EN[v], `thiếu bản dịch: ${v}`);
    }
  }
});

it('mẫu tác vụ, mức nỗ lực, trạng thái cuộc gọi: hằng trong tệp .tsx cũng có bản tiếng Anh', () => {
  const doc = (f: string, tu: string, den: string) => {
    const s = readFileSync(new URL(f, import.meta.url), 'utf8');
    return s.slice(s.indexOf(tu), s.indexOf(den, s.indexOf(tu)));
  };
  const khoi = [
    doc('./claude/CtcTacVu.tsx', 'export const MAU_TAC_VU', 'const hhmm'),
    doc('./claude/CtcCode.tsx', 'export const NHAN_DO_KY', '};'),
    doc('./claude/CtcSidebar.tsx', 'const NAV', '];'),
    doc('./VoiceCallOverlay.tsx', 'const PHASE_LABEL', '};'),
    doc('./ChatSkinToggle.tsx', 'const OPTIONS', '];'),
  ].join('\n').replace(/\/\/.*$/gm, '');
  const chu = [...khoi.matchAll(/'([^'\n]*)'/g)].map((m) => m[1]!).filter((x) => COI_DAU.test(x));
  assert.ok(chu.length > 30);
  for (const v of chu) assert.ok(CHU_EN[v], `thiếu bản dịch: ${v}`);
});
