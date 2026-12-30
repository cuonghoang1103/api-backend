WITH batch AS (
  SELECT id FROM bookings
  WHERE label IS NULL
  ORDER BY id LIMIT 100
  FOR UPDATE SKIP LOCKED
)
UPDATE bookings AS b
SET label = 'room-' || b.room
FROM batch
WHERE b.id = batch.id AND b.label IS NULL
RETURNING b.id;
