import { randomBytes, createCipheriv, createDecipheriv } from 'node:crypto';

function seal(key, bytes, context) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(context));
  const data = Buffer.concat([cipher.update(bytes), cipher.final()]);
  return { iv, data, tag: cipher.getAuthTag() };
}
function open(key, record, context) {
  const cipher = createDecipheriv('aes-256-gcm', key, record.iv);
  cipher.setAAD(Buffer.from(context));
  cipher.setAuthTag(record.tag);
  return Buffer.concat([cipher.update(record.data), cipher.final()]);
}
const oldKey = randomBytes(32);
const newKey = randomBytes(32);
const dataKey = randomBytes(32);
const context = 'booking:42:contact';
const message = Buffer.from('student@example.test');
const body = seal(dataKey, message, context);
const wrapped = seal(oldKey, dataKey, context + ':wrap:1');
const recovered = open(oldKey, wrapped, context + ':wrap:1');
const rotated = seal(newKey, recovered, context + ':wrap:2');
const key = open(newKey, rotated, context + ':wrap:2');
console.log('read_after_rotation', open(key, body, context).equals(message));
const changed = { ...body, data: Buffer.from(body.data) };
changed.data[0] ^= 1;
for (const [label, record, aad] of [
  ['changed_byte', changed, context],
  ['wrong_row', body, 'booking:43:contact'],
]) {
  let rejected = false;
  try { open(key, record, aad); } catch { rejected = true; }
  console.log(label, 'rejected', rejected);
}
