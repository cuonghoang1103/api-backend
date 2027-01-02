CREATE TABLE growth_weeks (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  week_start VARCHAR(10) NOT NULL,
  tu_hao TEXT,
  vuong TEXT,
  tuan_sau VARCHAR(500),
  nhan_xet_claude TEXT,
  closed_at TIMESTAMPTZ(3),
  nhac_da_phat JSONB NOT NULL DEFAULT '[]',
  PRIMARY KEY (user_id, week_start)
);
