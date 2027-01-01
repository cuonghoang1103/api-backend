export const title = "Report 5.2 Integration Test & Report 5.3 System Test: Real Stack, 3 Rounds & Evidence";
export const pages = [
  ["cover","Did the booking work across the whole system?","Compare an API check with a user journey and preserve every test round in the report."],
  ["split","The two reports inspect different results","A working connection is only part of the journey.","Report 5.2","Report 5.3","API and database/Complete system","Service response/User action","Stored state/Screen and email"],
  ["edit","A simulation can hide a connection failure","Use the real components in a test environment.","The isolated function passed.","Run it with the actual database.","Check what the system stored."],
  ["system","Integration testing follows the request inside","Each layer has a result to inspect.","Report 5.2 · booking","API/Receive input/Status","Service/Apply rule/Decision","Database/Write row/Stored state"],
  ["clock","System testing follows a user's journey","A complete flow may cross several roles.","Manager/Approve booking/S25","Student/View status/S23","Student/Find code/QR","Student/Check inbox/Test email"],
  ["form","Set the existing booking first","The integration case needs a known starting state.","1","IT-RES-03 · sample","Existing slot/09:00–11:00","New request/11:00–12:00","Expected/201 Created","Observed/First run 409","Retest/Second run 201"],
  ["form","The new slot starts at the old end","The two bookings share a boundary without overlap.","2","IT-RES-03 · sample","Existing slot/09:00–11:00","New request/11:00–12:00","Expected/201 Created","Observed/First run 409","Retest/Second run 201"],
  ["form","The expected result is a new booking","The approved rule allows adjacent slots.","3","IT-RES-03 · sample","Existing slot/09:00–11:00","New request/11:00–12:00","Expected/201 Created","Observed/First run 409","Retest/Second run 201"],
  ["form","The sample first run returns a conflict","Keep the failure and its defect reference.","4","IT-RES-03 · sample","Existing slot/09:00–11:00","New request/11:00–12:00","Expected/201 Created","Observed/First run 409","Retest/Second run 201"],
  ["form","The second run confirms the repair","Both results remain visible in the report.","5","IT-RES-03 · sample","Existing slot/09:00–11:00","New request/11:00–12:00","Expected/201 Created","Observed/First run 409","Retest/Second run 201"],
  ["ledger","The concurrent test counts every response","The sample has no unexpected server failures.","0","IT-RES-07 · sample","Sent:50 requests","Created:1 response with 201","Conflicts:49 responses with 409","Check:1 + 49 + 0 = 50"],
  ["guess","Can a confirmed booking still fail a system test?","","No, the status is enough.","Yes, the email is missing.","Only if the API failed."],
  ["ticket","B records the missing email","The expected result includes the test inbox.","ST-RSV-03","Failed","Approval journey · sample","Expected/Status, QR and email","Observed/No email","Next/Repair and repeat"],
  ["sheet","Three rounds need three separate result columns","Check each formula against its own round.","Round/Work/Check","First/Full run/Keep failures","Second/Retest/Related screens","Third/Regression/Final revision"],
  ["wire","A hidden button cannot prove access control","Try the forbidden request at the API too.","Role check","Current user","Student","Edit lab","403 Forbidden"],
  ["interview","Why keep both reports after a successful run?","I checked the API and stored result.","I also verified the complete user journey.","The screen looked fine."],
  ["tree","A shop can use the same distinction","A payment check and an order journey need separate evidence.","Shop reports","1Integration","2Stock update","1System","2Checkout","2*Order confirmation"],
  ["recap","A complete test history preserves each round","Check connected parts.","Follow real journeys.","Keep failed results.","Verify the final revision."],
  ["practice","Run one case at each level","Prepare known test data.","Run the API and user journey.","Link each result to the build."]
];
