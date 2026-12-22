/** Ô "Bằng dòng lệnh": mỗi dòng có dấu nhắc phải được nhận là LỆNH (có khung, chép được), kết quả thì không. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { toMauHtml } from '../course/toMau/index.js';
import { khungPhien } from './khungPhien.js';

const { nhom } = JSON.parse(fs.readFileSync('content/bo-cong-cu/nhom-video.json', 'utf8')) as { nhom: Array<{ id: string; phien: string; ngon?: string }> };
const NHAC = /^(?:\$ |[a-z_]+[=]# |[a-z_]+> |127\.0\.0\.1:6379> )/;
describe('Bộ công cụ: phiên dòng lệnh', () => {
  for (const n of nhom) {
    it(n.id, async () => {
      const h = await toMauHtml(khungPhien(n));
      assert.match(h, /mau-xong/);
      if (n.ngon) return;
      const lenh = n.phien.split('\n').filter((d) => NHAC.test(d));
      assert.ok(lenh.length > 0 && NHAC.test(n.phien), 'phiên phải mở đầu bằng một dòng có dấu nhắc');
      assert.equal((h.match(/class="mau-dl"/g) ?? []).length, lenh.length, h);
      assert.match(h, /mau-xong vo-/);
    });
  }
});
