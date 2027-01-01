-- Chỉ bổ sung dữ liệu. Không thay đổi mức, uy tín hay lịch cũ.
CREATE TABLE growth_profiles (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  avatar_name VARCHAR(40),
  dream_text VARCHAR(200),
  dream_outfit VARCHAR(24),
  outfit VARCHAR(24),
  companion VARCHAR(20) NOT NULL DEFAULT 'cuongmini',
  timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Ho_Chi_Minh',
  opening_xp INTEGER NOT NULL DEFAULT 0,
  highest_level INTEGER NOT NULL DEFAULT 1,
  reminders_on BOOLEAN NOT NULL DEFAULT true,
  remind_from VARCHAR(5) NOT NULL DEFAULT '07:00',
  remind_to VARCHAR(5) NOT NULL DEFAULT '22:00',
  snoozed_until TIMESTAMPTZ(3),
  push_on BOOLEAN NOT NULL DEFAULT false,
  finance_visible BOOLEAN NOT NULL DEFAULT false,
  room JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ(3) NOT NULL
);

CREATE TABLE growth_goals (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  title VARCHAR(200) NOT NULL,
  why TEXT,
  category VARCHAR(20) NOT NULL,
  category_name VARCHAR(60),
  horizon VARCHAR(10) NOT NULL,
  language VARCHAR(2),
  skill VARCHAR(12),
  status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',
  target_date VARCHAR(10),
  sort_order INTEGER NOT NULL DEFAULT 0,
  done_at TIMESTAMPTZ(3),
  created_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ(3) NOT NULL
);
CREATE INDEX growth_goals_user_id_idx ON growth_goals(user_id);

CREATE TABLE growth_milestones (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  goal_id INTEGER NOT NULL REFERENCES growth_goals(id) ON DELETE CASCADE ON UPDATE CASCADE,
  title VARCHAR(200) NOT NULL,
  due_date VARCHAR(10),
  done_at TIMESTAMPTZ(3),
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX growth_milestones_user_id_goal_id_idx ON growth_milestones(user_id, goal_id);

CREATE TABLE growth_notes (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  kind VARCHAR(10) NOT NULL,
  text VARCHAR(300) NOT NULL,
  small_action VARCHAR(200),
  status VARCHAR(10) NOT NULL DEFAULT 'ACTIVE',
  resolved_at TIMESTAMPTZ(3),
  created_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX growth_notes_user_id_idx ON growth_notes(user_id);

CREATE TABLE growth_events (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  source_key VARCHAR(120) NOT NULL,
  source_type VARCHAR(16) NOT NULL,
  title VARCHAR(300) NOT NULL,
  xp INTEGER NOT NULL,
  local_date VARCHAR(10) NOT NULL,
  category VARCHAR(20),
  language VARCHAR(2),
  skill VARCHAR(12),
  goal_id INTEGER,
  task_id INTEGER,
  note_id INTEGER,
  minutes INTEGER,
  link VARCHAR(300),
  revoked_at TIMESTAMPTZ(3),
  created_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (user_id, source_key)
);
CREATE INDEX growth_events_user_id_local_date_idx ON growth_events(user_id, local_date);

CREATE TABLE growth_days (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  local_date VARCHAR(10) NOT NULL,
  level_at INTEGER,
  outfit_at VARCHAR(24),
  snapshot JSONB,
  energy INTEGER,
  question_id INTEGER,
  answer TEXT,
  learned TEXT,
  planned_count INTEGER NOT NULL DEFAULT 0,
  closed_at TIMESTAMPTZ(3),
  PRIMARY KEY (user_id, local_date)
);

CREATE TABLE growth_letters (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  body TEXT NOT NULL,
  open_on VARCHAR(10),
  open_level INTEGER,
  opened_at TIMESTAMPTZ(3),
  created_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK ((open_on IS NULL) <> (open_level IS NULL))
);
CREATE INDEX growth_letters_user_id_opened_at_idx ON growth_letters(user_id, opened_at);

ALTER TABLE dashboard_tasks
  ADD COLUMN archive_batch UUID,
  ADD COLUMN goal_id INTEGER REFERENCES growth_goals(id) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD COLUMN milestone_id INTEGER REFERENCES growth_milestones(id) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD COLUMN growth_note_id INTEGER REFERENCES growth_notes(id) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD COLUMN category VARCHAR(20),
  ADD COLUMN language VARCHAR(2),
  ADD COLUMN skill VARCHAR(12),
  ADD COLUMN link_url VARCHAR(300),
  ADD COLUMN link_label VARCHAR(120),
  ADD COLUMN activity_key VARCHAR(120),
  ADD COLUMN estimate_minutes INTEGER,
  ADD COLUMN postponed_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN focus_started_at TIMESTAMPTZ(3),
  ADD COLUMN focus_minutes INTEGER NOT NULL DEFAULT 0;

ALTER TABLE finance_debt_payments
  ADD COLUMN wallet_amount DECIMAL(18,2),
  ADD COLUMN schedule_backup JSONB;
