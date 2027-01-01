export const title = "Technical Debt: Recording, Measuring & Paying It Down on Schedule";
export const pages = [
  ["cover","When should you repay technical debt?","Read the repair estimate, check the cost of delay and schedule a safe change."],
  ["ticket","A temporary shortcut has a due date","A repair estimate makes the debt visible.","TD-01","Scheduled","One file for three steps","Owner/C4","Estimate/1.5 hours","Due/Week 7"],
  ["sheet","Intent and care are different questions","A deliberate shortcut still needs safeguards.","Choice/Careful/Risky","Deliberate/Plan repair/Skip checks","Accidental/Learn and fix/Ignore design"],
  ["edit","A full rewrite can hide the real cost","Start with the specific source of repeated work.","Rewrite the whole application.","Find the step that keeps slowing us down.","Measure the cost before changing it."],
  ["form","Record the reason for the shortcut","The debt card should explain why the choice was made.","1","TD-01 · booking wizard","Reason/Keep the first demo small","Cost/Harder to test each step","Plan/C4 · Week 7 · 1.5 hours","Proof/Run the old tests again"],
  ["form","Measure the cost of waiting","Repeated failures tell you where to look first.","2","TD-01 · booking wizard","Reason/Keep the first demo small","Cost/Harder to test each step","Plan/C4 · Week 7 · 1.5 hours","Proof/Run the old tests again"],
  ["form","Give the cleanup a time slot","The repair needs a named owner and a deadline.","3","TD-01 · booking wizard","Reason/Keep the first demo small","Cost/Harder to test each step","Plan/C4 · Week 7 · 1.5 hours","Proof/Run the old tests again"],
  ["form","Keep the behaviour stable during cleanup","Passing tests give you a reference for the change.","4","TD-01 · booking wizard","Reason/Keep the first demo small","Cost/Harder to test each step","Plan/C4 · Week 7 · 1.5 hours","Proof/Run the old tests again"],
  ["sheet","The debt register separates work from risk","Only planned structural repairs belong here.","Debt/Repair/Hours/Status","TD-01/Wizard/1.5/Planned","TD-02/Email/3/Planned","TD-03/Duplicate check/1/Paid"],
  ["ledger","The open repairs need 4.5 hours","The completed repair stays in the history.","0","Debt estimates","All items:1.5 + 3 + 1 = 5.5 hours","Completed:1 hour","Remaining:5.5 − 1 = 4.5 hours","Cross-check:1.5 + 3 = 4.5 hours"],
  ["guess","Which issue can wait for a planned repair?","","An exposed private record","A large screen file","A broken booking rule"],
  ["split","B can wait if tests protect the behaviour","Security and data failures need immediate attention.","Schedule","Fix now","Large screen file/Private data exposure","Duplicate helper/Broken access rule","Structural cleanup/Overlapping bookings"],
  ["timeline","Set aside repair time every sprint","A regular allocation prevents a last-week rush.","Repair plan","15–20%/Reserve capacity","Before/Run tests","After/Check again","Review/Close the card"],
  ["tree","A cleanup deserves a separate review","A focused change is easier to verify.","Review queue","1Feature change","2New behaviour","1*Cleanup change","2Existing behaviour","2Test evidence"],
  ["interview","How do you decide which debt to repay?","I measured rework and repeated failures.","I scheduled the most costly safe cleanup.","I fix whatever looks messy."],
  ["chat","A team can review its debt together","Keep ownership visible during planning.","Lead/Which repair is due?","Developer/The wizard cleanup.","Tester/Which checks protect it?","Lead/Link them to the card."],
  ["recap","Pay debt with a verified change","Record the shortcut.","Measure repeated cost.","Schedule the repair.","Verify the behaviour."],
  ["practice","Write one repair card today","Name the shortcut and its cost.","Choose an owner and a week.","Link tests before changing code."]
];
