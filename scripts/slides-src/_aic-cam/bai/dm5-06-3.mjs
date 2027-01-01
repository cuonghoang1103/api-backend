export const title = "Minimal CI (build + test + lint) and automated Definition of Done";
export const pages = [
  ["cover", "A failed check should stop a merge", "Read the test log, fix the cause and keep proof that the team checked the new version."],
  ["memo", "A size check only measures what fits the frame", "A passing check covers only the rule it actually tests.", "Airport gate", "The bag fits. Did anyone weigh it?", "Passenger", "Size and weight need different checks."],
  ["split", "The team divides the work of checking", "People still decide whether the feature meets the request.", "Automatic checks", "Human review", "Compile the code/Read the rule", "Run tests/Try failure cases", "Check types/Inspect evidence"],
  ["source", "The workflow names its triggers and permissions", "The checks start on pull requests and on pushes to main.", "ci.yml · header only", "2,3", "name: CI\non: { pull_request: {}, push: { branches: [main] } }\npermissions: { contents: read }"],
  ["sheet", "Two jobs can check different parts at once", "Both required jobs must pass on the same revision.", "Job/Folder/Checks", "backend/backend/Maven verify", "frontend/frontend/Lint and build", "Optional/Hygiene/Secret scan"],
  ["source", "The interface starts with locked dependencies", "A mismatch in the lock file should stop installation.", "Terminal · frontend folder", "1,3", "npm ci\nnpm run lint\nnpx tsc --noEmit\nnpm run build"],
  ["runlog", "A type error stops the interface build", "The skipped build has no passing result of its own.", "1"],
  ["runlog", "The fix clears the type check", "A pending build still leaves the request waiting.", "2"],
  ["runlog", "The last build now passes", "Both jobs are green, so a person can review the result.", "3"],
  ["checklist", "Prove that a failed job really blocks merging", "A deliberate failure tests the branch rule itself.", "Practice request · protected main", "*Require backend and frontend", "*Introduce one test failure", "Confirm that merge is blocked", "Repair and verify again"],
  ["ticket", "The work card needs evidence from the same request", "A linked run lets another person verify the decision.", "LF-22", "Review", "Check slot boundaries", "Request/Link the latest PR", "Evidence/Attach the run log", "Decision/Review the cases"],
  ["edit", "Debug output must protect private values", "A useful log identifies the failing step without exposing secrets.", "Print every environment variable.", "Report the missing setting by name only.", "Give the job only the access it needs."],
  ["guess", "Which check can catch the booking rule failing?", "The rule uses a PostgreSQL exclusion constraint.", "Compile the interface.", "Test only on H2.", "Run the test on PostgreSQL."],
  ["sheet", "C exercises the actual database rule", "H2 cannot verify this PostgreSQL exclusion constraint.", "Choice/What runs/Rule covered", "A/Interface build/No", "B/H2/No", "C/*PostgreSQL/*Yes, with a test"],
  ["chat", "A random failure deserves an investigation", "Repeated retries can hide a shared data problem.", "C5/The same test sometimes fails.", "C3/Does it share data?", "C5/Check time zones too.", "C1/Record the cause and fix."],
  ["interview", "How do you enforce the definition of done?", "Required checks block a failing request.", "A reviewer checks the rule and the evidence.", "The badge is green, so everything is done."],
  ["practice", "Collect both sides of the same CI check", "Set up two required jobs.", "Capture a blocked practice request.", "Fix the cause and link the passing run."],
  ["recap", "A green result has a precise meaning", "Name the rule being tested.", "Read the first failure.", "Require both jobs.", "Leave the final decision to a reviewer."]
];
