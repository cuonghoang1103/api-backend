export const title = "Report 5.1 Unit Test on CT Work: Decision Matrix, N/A/B, JUnit & JaCoCo";
export const pages = [
  ["cover","What does one unit test prove?","Follow a boundary case from the decision matrix to a test function and its result."],
  ["ticket","A method gets its own test sheet","One case identifies one check in the code.","Report 5.1","Draft","createReservation","Method/Booking service","Case/UTCID02","Risk/Adjacent slots"],
  ["edit","A skipped branch can change the result","A passing path leaves other decisions untested.","Check only the valid input.","Exercise the failing branch too.","Verify the exact return or exception."],
  ["tree","The workbook has five kinds of sheet","A method list points to the detailed cases.","Report 5.1","1Guideline","1Cover","1Statistics","1MethodList","1*Method sheets"],
  ["sheet","The matrix needs three kinds of case","Each method should include normal, abnormal and boundary inputs.","Code/Meaning/Example","N/Normal/Free slot","A/Abnormal/Overlap","B/Boundary/Adjacent slot"],
  ["split","A mark tells you which condition applies","Read one case down the column.","Condition","UTCID02","Active resource/O","Existing booking/O","Maintenance/Blank"],
  ["form","The first column describes a free slot","The expected result belongs beside the input.","1","Decision matrix · excerpt","UTCID01 · N/13:00–15:00 confirmed","UTCID02 · B/11:00–12:00 confirmed","UTCID04 · A/10:59–11:30 conflict","UTCID06 · A/Simulated conflict"],
  ["form","The second case touches the previous end","A booking ending at eleven leaves eleven available.","2","Decision matrix · excerpt","UTCID01 · N/13:00–15:00 confirmed","UTCID02 · B/11:00–12:00 confirmed","UTCID04 · A/10:59–11:30 conflict","UTCID06 · A/Simulated conflict"],
  ["form","One minute of overlap changes the outcome","The conflict case starts before the previous booking ends.","3","Decision matrix · excerpt","UTCID01 · N/13:00–15:00 confirmed","UTCID02 · B/11:00–12:00 confirmed","UTCID04 · A/10:59–11:30 conflict","UTCID06 · A/Simulated conflict"],
  ["form","A simulated conflict checks error handling","The database needs a separate integration test.","4","Decision matrix · excerpt","UTCID01 · N/13:00–15:00 confirmed","UTCID02 · B/11:00–12:00 confirmed","UTCID04 · A/10:59–11:30 conflict","UTCID06 · A/Simulated conflict"],
  ["source","The case ID also names the JUnit test","A stable clock makes time checks repeatable.","JUnit 5 · shortened example","2","@Test\n@DisplayName(\"UTCID02 - Adjacent slot\")\nvoid utcid02_adjacentSlot_isAccepted() {\n  // Arrange, act and assert\n}"],
  ["guess","Does running every case cover every code branch?","","Yes, all paths ran.","No, check branch coverage.","Yes, if the sheet is green."],
  ["ledger","B separates execution from branch coverage","Running all cases can still leave code paths untouched.","0","Interview example","Execution:10 ÷ 10 × 100 = 100%","Branch coverage:68% in JaCoCo","Uncovered share:100% − 68% = 32%"],
  ["source","A local run exposes the boundary error","The corrected comparison accepts adjacent slots.","Node · isolated comparison","1,2","Before UTCID02: FAIL\nAfter UTCID02: PASS\nUTCID04 overlap: PASS"],
  ["checklist","Keep the first failure in the report","The repair history remains useful after a pass.","Before export","Check unique case IDs","Compare test totals","Keep LF-37 on UTCID02","Verify each formula range"],
  ["interview","Why can a full test run miss branches?","The sheet counts executed cases.","I inspect uncovered branches and add tests.","All tests ran, so everything is covered."],
  ["chat","A reviewer needs a traceable case","Keep the same identifier across the handoff.","Reviewer/Where is this case?","Developer/Find UTCID02 in the test.","Reviewer/Where is the first failure?","Developer/See the linked defect."],
  ["recap","A test sheet needs matching evidence","Choose one method.","Cover three case types.","Match the test ID.","Keep the repair history."],
  ["practice","Build a small method matrix today","Select a service method.","Add normal and edge cases.","Run and record each result."]
];
