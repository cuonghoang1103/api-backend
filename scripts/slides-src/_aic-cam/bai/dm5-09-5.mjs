export const title = "Defect Lifecycle, Defect Log, Severity vs Priority, Leakage & Regression";
export const pages = [
  ["cover","Who can close a defect after a fix?","Trace a rejected booking from the first failure through repair, retest and final closure."],
  ["ticket","A valid booking was rejected","A useful defect records the two time ranges.","LF-37","Open","DF-07 · adjacent booking","Existing/09:00–11:00","Attempt/11:00–12:00","Observed/409 Conflict"],
  ["edit","A reproducible failure makes repair faster","Keep the expected result beside the actual one.","Booking is broken.","An adjacent booking returned 409.","Expected 201 for a valid new slot."],
  ["form","C5 opens the defect with evidence","The initial observation stays in the record.","1","LF-37 · sample history","Opened/C5 links IT-RES-03","Assigned/C1 sends it to C3","Repaired/C3 corrects the boundary","Retested/C5 verifies the same case","Closed/Keep the defect link"],
  ["form","The lead assigns the repair","The owner knows which failure to reproduce.","2","LF-37 · sample history","Opened/C5 links IT-RES-03","Assigned/C1 sends it to C3","Repaired/C3 corrects the boundary","Retested/C5 verifies the same case","Closed/Keep the defect link"],
  ["form","The developer repairs the boundary","A failing test should exist before the fix.","3","LF-37 · sample history","Opened/C5 links IT-RES-03","Assigned/C1 sends it to C3","Repaired/C3 corrects the boundary","Retested/C5 verifies the same case","Closed/Keep the defect link"],
  ["form","The tester repeats the original case","A second role checks the repair independently.","4","LF-37 · sample history","Opened/C5 links IT-RES-03","Assigned/C1 sends it to C3","Repaired/C3 corrects the boundary","Retested/C5 verifies the same case","Closed/Keep the defect link"],
  ["form","The record stays linked after closure","A closed defect still explains the earlier failure.","5","LF-37 · sample history","Opened/C5 links IT-RES-03","Assigned/C1 sends it to C3","Repaired/C3 corrects the boundary","Retested/C5 verifies the same case","Closed/Keep the defect link"],
  ["guess","Can the developer close LF-37 after a fix?","","Yes, the code now works.","Wait for a separate retest.","Delete the original failure."],
  ["board","B sends the repaired card for review","Closure needs evidence from the retest.","2","LF-37","C5","Retest due"],
  ["sheet","Severity describes harm and priority sets order","The two labels answer different questions.","Example/Severity/Priority","Double booking/Critical/Immediate","Valid slot blocked/High/Before retest","Typo in demo title/Low/Urgent"],
  ["ledger","The team found 90% of known defects early","The denominator includes failures found during review.","0","Detection example","Found internally:18 defects","Found later:2 escaped defects","Known total:18 + 2 = 20","Early detection:18 ÷ 20 × 100 = 90%"],
  ["paper","The log keeps the card number visible","The description carries the ID when no column exists.","0","Defects · example row","LF-37 · DF-07 · adjacent slot","Cases · UTCID02 and IT-RES-03","Owner · C5 to C3","Status · Closed after retest"],
  ["source","A local comparison shows the changed result","The overlap check still passes after repair.","Node · rule only","2","Before UTCID02: FAIL\nAfter UTCID02: PASS\nUTCID04 overlap: PASS"],
  ["clock","Regression testing checks nearby behaviour","A repair can break a feature that used to work.","Every change/Run automation/CI","Round 2/Check affected paths/Linked tests","Round 3/Verify core flows/Final version"],
  ["checklist","A repair can reopen an access problem","Retest permissions around the changed flow.","Security regression","Try another account","Check the server response","Verify stored data","Save redacted evidence"],
  ["interview","How do you know a fix is safe?","I reproduced the failure and retested it.","I checked related flows and permissions.","The developer said it was fixed."],
  ["chat","A duplicate refund needs the same discipline","A serious data error can block a release.","Tester/The refund ran twice.","Lead/Stop this release.","Developer/I will reproduce it.","Tester/I will verify the repair."],
  ["recap","A defect closes with verified evidence","Record the failure.","Assign the repair.","Repeat the original case.","Check related behaviour."],
  ["practice","Trace one defect from your own project","Pick a reproducible failure.","Link the repair and retest.","Check one related flow."]
];
