// node chay/2-system-check-vi.mjs [thu-muc]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditDirVi } from './1-drift-audit-vi.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
auditDirVi(process.argv[2] || path.join(here, 'system'));
