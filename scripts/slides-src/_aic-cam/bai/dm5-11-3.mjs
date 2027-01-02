export const title = " Panel Questions by Hat: One Person Answering All Five Roles";
export const pages = [
  ["cover","How do you answer a panel question in forty seconds?","Practise a direct answer, a reason and a piece of evidence for each role."],
  ["ticket","The panel asks for a specific test","A case number should lead to a result.","Panel question","C5","What does IT-RES-03 test?","Topic/Booking boundary","Source/Integration report","Proof/First run and retest"],
  ["tree","Prepare six tabs before answering","Open the evidence that matches the question.","Evidence tabs","1Requirements","1Tracking","1Design","1Source","1*Test results","1Demo"],
  ["form","Start with the answer","The first sentence should address the question.","1","PREP · booking example","0–8 seconds/Adjacent slots are allowed","8–18 seconds/The end is excluded","18–32 seconds/Show IT-RES-03","32–40 seconds/This checks the boundary"],
  ["form","Explain the reason","The first booking excludes its end time.","2","PREP · booking example","0–8 seconds/Adjacent slots are allowed","8–18 seconds/The end is excluded","18–32 seconds/Show IT-RES-03","32–40 seconds/This checks the boundary"],
  ["form","Open the evidence","The integration record shows the observed result.","3","PREP · booking example","0–8 seconds/Adjacent slots are allowed","8–18 seconds/The end is excluded","18–32 seconds/Show IT-RES-03","32–40 seconds/This checks the boundary"],
  ["form","Finish with the limit of the evidence","This case covers adjacency rather than concurrency.","4","PREP · booking example","0–8 seconds/Adjacent slots are allowed","8–18 seconds/The end is excluded","18–32 seconds/Show IT-RES-03","32–40 seconds/This checks the boundary"],
  ["ledger","The answer fits forty seconds","The evidence gets the longest interval.","0","PREP · seconds","Point:8","Reason:18 − 8 = 10","Evidence:32 − 18 = 14","Close:40 − 32 = 8","Total:8 + 10 + 14 + 8 = 40"],
  ["edit","Why did actual effort differ from the estimate?","C1 should show the difference and explain its cause.","We worked very hard.","The time log shows extra integration work.","Compare the estimate with the recorded hours."],
  ["chat","Where did the cancellation rule come from?","C2 needs a confirmed source for BR-07.","Panel/Who decided the limit?","Weak/I thought it was fair.","Strong/Here is the agreed rule.","Evidence/Decision and specification"],
  ["guess","What prevents overlapping bookings?","The panel asks about the final write.","A disabled button","A database constraint","A check before saving"],
  ["split","B protects the write itself","A preliminary check can become stale.","Weak answer","Stronger answer","I checked first./The database blocks overlap.","The form looked fine./I can show the constraint.","One request worked./See the concurrent test."],
  ["wire","What if a student reveals the approval button?","C4 should explain why the server still refuses.","Approval screen","Current user","Student","Approve","403 Forbidden"],
  ["sheet","What exactly does IT-RES-03 prove?","C5 should keep two different tests separate.","Case/Question","IT-RES-03/Do adjacent slots work?","IT-RES-07/What happens under concurrency?","Evidence/Read each recorded result"],
  ["board","A live edit belongs on a draft branch","Protect the submitted revision during the exercise.","1","Purpose limit","C3","Draft branch"],
  ["checklist","A new limit needs a boundary test","Check both sides of the changed rule.","Live change · example","Update the server rule","Match the form and message","Try 100 and 101 characters","Show the change and result"],
  ["interview","What if you have never measured that?","I have not measured it yet.","I can show how I would verify it.","I am sure it is fast enough."],
  ["timeline","A team can practise role changes","Each speaker needs a clear handoff.","Mock panel","Lead/Scope","Analyst/Rules","Developer/Design","Tester/Evidence"],
  ["practice","Answer one question with a timer","Choose a real panel question.","Open the matching evidence.","Finish within forty seconds."],
  ["paper","The panel can verify your answer","Keep the question beside the case that answers it.","0","Panel note · booking","Question · What does IT-RES-03 test?","Answer · Adjacent slots","Reason · End time excluded","Proof · Open the recorded retest"]
];
