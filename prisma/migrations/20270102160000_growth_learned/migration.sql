ALTER TABLE dashboard_tasks
  ADD COLUMN hoc_duoc TEXT CHECK (char_length(hoc_duoc) <= 4000),
  ADD COLUMN con_mo TEXT CHECK (char_length(con_mo) <= 1000),
  ADD COLUMN hoc_duoc_luc TIMESTAMPTZ(3),
  ADD COLUMN on_lan_cuoi VARCHAR(10),
  ADD COLUMN on_lai_ngay VARCHAR(10);

CREATE INDEX idx_dashboard_tasks_hoc_duoc ON dashboard_tasks(user_id, hoc_duoc_luc, id);
