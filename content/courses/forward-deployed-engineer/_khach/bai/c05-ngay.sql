SELECT code, created_at, cod_amount, status, delivered_at
FROM orders
WHERE code IN ('CT110203', 'CT110205', 'CT110207', 'CT110210');
