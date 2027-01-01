export const title = "Database Design: ERD → Flyway, Normalization & Anti-Double-Booking Constraints";
export const pages = [
  ["cover", "A database rule can protect the last seat", "Build a small data model and follow two people trying to book the same time."],
  ["timeline", "Both people can read the same old answer", "The gap between checking and writing allows a race.", "Last seat · Two buyers", "Buyer A/Reads free", "Buyer B/Reads free", "Both/Try to save"],
  ["sheet", "Repeated email values create an update problem", "Two copies of one fact can disagree after a change.", "Before normalization/User email/Booking time", "Earlier booking/*a@test.invalid/09:00–11:00", "Later booking/*a@test.invalid/11:00–13:00", "Email changes/Which rows?/Both rows"],
  ["normalized", "Move the email to the person it describes", "Normalization gives each fact a clear home."],
  ["erd", "Start with one account table", "The primary key identifies a user even when their email changes.", "1"],
  ["erd", "Link each booking to its user", "The foreign key points back to an existing account.", "2"],
  ["erd", "One booking can contain several items", "The repeated period lets an item take part in a local constraint.", "3"],
  ["ticket", "A column needs more than a name", "The design document must match the actual migration.", "SDS · Field note", "Excerpt", "Reservation item period", "Type/tstzrange", "Required/Yes", "Meaning/Start included and end excluded"],
  ["timeline", "The next booking can start at the previous end", "The first interval leaves the instant at eleven free.", "Adjacent slots · Local display", "09:00/First starts", "11:00/Next starts", "13:00/Next ends"],
  ["source", "Flyway applies a named change to existing tables", "The booking columns must already exist.", "V2__room_overlap.sql · Example", "4,5", "CREATE EXTENSION IF NOT EXISTS btree_gist;\nALTER TABLE booking_items\n  ADD CONSTRAINT ex_room_no_overlap\n  EXCLUDE USING gist (room_id WITH =, period WITH &&)\n  WHERE (active = TRUE AND room_id IS NOT NULL);"],
  ["source", "Add a migration instead of editing applied history", "Hibernate checks the result while Flyway owns schema changes.", "Configuration and migration review", "2", "# application.properties\nspring.jpa.hibernate.ddl-auto=validate\n# V1__init.sql stays unchanged\n# Add a new version for the next change"],
  ["checklist", "Test the constraint on the database that enforces it", "An in-memory substitute may never exercise this PostgreSQL rule.", "Integration run", "*Apply migrations on PostgreSQL", "Try overlapping active intervals", "Try adjacent intervals", "Check stored rows after both attempts"],
  ["guess", "Does a retry mean a new booking?", "One student sends the same request key twice. What should happen?", "Create another booking", "Return the original result", "Always report a conflict"],
  ["sheet", "B recognizes the same operation", "A conflict belongs to competing requests for the same slot.", "Situation/Protection/Expected result", "Same retry/Request key/*Original result", "Different buyers/Overlap rule/409 for loser", "Stale approval/Version check/Reject old edit"],
  ["chat", "A fixed slot model offers another option", "A unique room and slot pair protects one fixed time block.", "Teacher/MySQL is required here.", "C3/Can we use fixed slots?", "C2/Check the time rules first.", "C5/Test every block in a booking."],
  ["interview", "Why repeat the period after normalization?", "The overlap check needs the values on one table.", "We must keep the copied period in sync.", "Repeated data is always faster."],
  ["practice", "Expand your own ERD for week three", "The example shows only three tables.", "Your week three ERD needs at least eight entities.", "Check each key against a real rule."],
  ["recap", "A data design must survive two simultaneous writes", "Normalize repeated facts.", "Link records with keys.", "Enforce overlap rules when saving.", "Version and test each change."]
];
