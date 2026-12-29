/** Chỉ cho tệp kiểm thử: `npm test` chạy từ gốc kho nên không hiểu `@/`. Tệp nào nạp mã có `@/` thì bọc phần thân bằng hàm này; nó tự chạy lại chính tệp đó với tsconfig của giao diện. */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { it } from 'node:test';
import { fileURLToPath } from 'node:url';

export function testCoAlias(url: string, ten: string, than: () => void): void {
  if (process.env.TSX_TSCONFIG_PATH) return than();
  const tep = fileURLToPath(url), FE = tep.slice(0, tep.lastIndexOf(`${path.sep}src${path.sep}`));
  it(ten, { skip: existsSync(path.join(FE, 'node_modules/zustand')) ? false : 'chưa cài frontend/node_modules' }, () => {
    const env: NodeJS.ProcessEnv = { ...process.env, TSX_TSCONFIG_PATH: path.join(FE, 'tsconfig.json') };
    delete env.NODE_TEST_CONTEXT; // còn biến này (kể cả rỗng) thì node bỏ qua test con mà vẫn báo đạt
    const r = spawnSync(process.execPath, ['--import', 'tsx', '--test-force-exit', '--test-reporter=tap', tep], { cwd: path.dirname(FE), encoding: 'utf8', env, timeout: 60_000 });
    assert.match(r.stdout, /^# pass [1-9]/m, r.stdout + r.stderr); assert.equal(r.status, 0, r.stdout);
  });
}
