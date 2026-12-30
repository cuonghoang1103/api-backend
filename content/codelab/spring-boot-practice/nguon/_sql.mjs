// Các tệp mở sẵn trong editor, một câu SQL chạy được với lược đồ của bài.
export const starters = {
  '41-4':'SELECT id, label FROM device ORDER BY id;',
  '42-4':'SELECT id, label, 0 AS uses FROM device ORDER BY id;',
  '43-4':'SELECT room, label AS labels FROM device ORDER BY room;',
  '44-4':'SELECT req, step AS last_step FROM trace ORDER BY req;',
  '45-4':'SELECT id, label FROM device ORDER BY label, id LIMIT 2;',
  '51-4':'SELECT id FROM incoming ORDER BY id;',
  '52-4':'SELECT code, count(*) AS hits FROM failures GROUP BY code ORDER BY hits DESC, code;',
  '53-4':'SELECT id FROM slots ORDER BY id;',
  '54-4':'SELECT id, note FROM tags ORDER BY id;',
  '57-4':'SELECT id FROM photo WHERE age > 30 ORDER BY id;',
  '61-4':'CREATE TABLE asset(id int, code text);',
  '61-5':'CREATE TABLE checkout(id int, device_id int, days int);',
  '62-4':'UPDATE loan SET returned = true WHERE id = 10;',
  '62-5':'SELECT id, cached FROM snapshots ORDER BY id;',
  '63-4':'SELECT id AS loan_id, device_id FROM loan ORDER BY id;',
  '63-5':'SELECT id, label FROM device ORDER BY id;',
  '64-4':'SELECT member, sum(days) AS total FROM loan GROUP BY member ORDER BY total DESC, member;',
  '64-5':'CREATE INDEX active_member ON loan(member);',
  '65-4':'UPDATE stock SET available = false WHERE id = 8 RETURNING id;',
  '65-5':'CREATE INDEX active_device ON loan(device_id);'
};
