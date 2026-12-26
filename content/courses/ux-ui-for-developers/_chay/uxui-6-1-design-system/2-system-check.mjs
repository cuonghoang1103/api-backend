// node chay/2-system-check.mjs [folder] — Run the same real-file audit on the tokenized system folder.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditDir } from './1-drift-audit.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
auditDir(process.argv[2] || path.join(here, 'system'));
