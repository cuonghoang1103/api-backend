UPDATE stock
SET con_lai = con_lai - $2
WHERE id = $1 AND $2 > 0 AND con_lai >= $2
RETURNING con_lai;
