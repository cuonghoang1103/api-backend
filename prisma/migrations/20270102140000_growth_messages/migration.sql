ALTER TABLE dashboard_tasks
  ADD COLUMN added_by VARCHAR(16) CHECK (added_by IN ('claude', 'claude-duet', 'gpt', 'cuongmini'));

ALTER TABLE growth_profiles
  ADD COLUMN gio_ngu VARCHAR(5),
  ADD COLUMN gio_day VARCHAR(5);

CREATE TABLE growth_messages (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
  tu VARCHAR(16) NOT NULL CHECK (tu IN ('claude', 'claude-duet', 'gpt', 'cuongmini')),
  chu VARCHAR(400) NOT NULL,
  viec_id INTEGER REFERENCES dashboard_tasks(id) ON DELETE SET NULL ON UPDATE CASCADE,
  doc_luc TIMESTAMPTZ(3),
  created_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX growth_messages_user_id_id_idx ON growth_messages(user_id, id);
CREATE INDEX growth_messages_viec_id_idx ON growth_messages(viec_id);
