export const title = "Test Plan & Strategy: Levels, Ownership, Timing & Entry/Exit Criteria";
export const pages = [
  ["cover","How do you know a release is ready to test?","Plan who checks each risk, what they need and what evidence allows you to move on."],
  ["paper","A plan names the exact feature","Use the same name as the requirements document.","0","Report 5.0 · draft","Scope · Create Reservation","Include · Conflict handling","Exclude · Payments outside scope","Evidence · API and screen results"],
  ["split","A working method can still fail in use","Different checks reveal different failures.","Method check","Whole journey","Time comparison/Booking screen","Expected return/Stored result","One rule/Several roles"],
  ["clock","Four levels answer four questions","The final check needs a real user.","Unit/One method/Developer","Integration/Connected parts/Developer","System/Whole flow/Tester","Acceptance/User goal/Guest"],
  ["form","Start with the scope","A named feature makes the plan searchable.","1","Report 5.0 · example","Scope/Create Reservation","Objective/Prevent duplicate bookings","Technique/Concurrent API requests","Completion/One accepted booking"],
  ["form","Name the risk you want to detect","The objective guides the choice of test.","2","Report 5.0 · example","Scope/Create Reservation","Objective/Prevent duplicate bookings","Technique/Concurrent API requests","Completion/One accepted booking"],
  ["form","Choose a technique that challenges the rule","Simultaneous requests exercise the shared slot.","3","Report 5.0 · example","Scope/Create Reservation","Objective/Prevent duplicate bookings","Technique/Concurrent API requests","Completion/One accepted booking"],
  ["form","Write a measurable completion condition","One success and the expected conflicts must account for every request.","4","Report 5.0 · example","Scope/Create Reservation","Objective/Prevent duplicate bookings","Technique/Concurrent API requests","Completion/One accepted booking"],
  ["sheet","The plan assigns a real person to each check","A role label explains the duty within a solo project.","Work/Owner/Record","Method/C3/Unit report","API/C3 and C5/Integration","Journey/C5/System report","User task/Guest/Feedback"],
  ["guess","Can testing start on an unknown build?","","Start and guess later.","Identify the build first.","Mark the run as passed."],
  ["checklist","B gives the results a known source","The entry criteria prevent testing the wrong build.","Before system testing","Merged changes","Known candidate revision","Clean test data","Test accounts ready"],
  ["ledger","Week 10 has a minimum test target","The course target and release checks serve different purposes.","0","Week 10 · minimum example","Cases:25 planned","Pass target:25 × 80% = 20","Also needed:Coverage and AI evidence","System gate:25 × 95% = 23.75 so run at least 24"],
  ["wire","A normal success test can miss a permission error","The server must check the role itself.","Access check","Current role","Student","Edit lab","403 Forbidden"],
  ["interview","How do you choose the level of a test?","I test the rule in isolation first.","I then check the database and user flow.","One green test proves everything."],
  ["tree","The plan grows with each run","Keep the original plan and later results traceable.","Test records","1Report 5.0","2*Version history","1Report 5.1","1Report 5.2","1Report 5.3"],
  ["recap","A useful plan sets clear gates","Define scope and risks.","Assign levels and owners.","Check entry conditions.","Record exit evidence."],
  ["practice","Draft one test plan section today","Choose one named feature.","Assign the four test levels.","Write the entry and exit checks."]
];
