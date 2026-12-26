// node chay/2-system-check-en.mjs [folder]
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditDirEn } from './1-drift-audit-en.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
auditDirEn(process.argv[2] || path.join(here, 'system'));
