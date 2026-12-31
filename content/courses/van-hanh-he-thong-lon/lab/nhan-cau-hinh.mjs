let active = { revision: 1, limit: 30 };

function install(raw) {
  if (Buffer.byteLength(raw) > 128) return 'size';
  let candidate;
  try {
    candidate = JSON.parse(raw);
  } catch {
    return 'syntax';
  }
  if (!candidate || !Number.isSafeInteger(candidate.revision) ||
      candidate.revision <= active.revision) return 'revision';
  if (!Number.isInteger(candidate.limit) ||
      candidate.limit < 1 || candidate.limit > 100) return 'limit';
  active = Object.freeze({ revision: candidate.revision, limit: candidate.limit });
  return 'applied';
}

for (const input of [
  '{', ' '.repeat(129), '{"revision":2,"limit":0}',
  '{"revision":2,"limit":50}', '{"revision":1,"limit":30}',
  '{"revision":3,"limit":30}',
]) {
  console.log(install(input), active.revision, active.limit);
}
