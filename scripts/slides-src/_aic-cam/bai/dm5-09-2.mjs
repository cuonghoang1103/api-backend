export const title = "Designing Test Cases from Use Cases & Acceptance Criteria (SWT301 Applied)";
export const pages = [
  ["cover","Which minute changes the cancellation result?","Turn a single acceptance rule into two repeatable tests with exact expected outcomes for the owner."],
  ["ticket","One rule gives the test a clear target","The expected result comes from the approved requirement.","UC-14","S24","Cancel a confirmed booking","Rule/BR-07","Minimum/Two hours before start","Question/Does equality count?"],
  ["edit","A boundary error can hide in ordinary cases","Test the exact edge and its nearest neighbour.","Try a cancellation well in advance.","Test exactly two hours before start.","Try again one minute later."],
  ["sheet","Five techniques cover different risks","Choose the method that matches the rule.","Technique/Use it for","Partitions/Input groups","Boundary/Time limits","Decision table/Combined rules","Transitions/State changes","Use case/Full journey"],
  ["split","Two conditions can change approval","Use a decision table when either condition matters.","No extra approval","Approval needed","30 seats/31 seats","Ordinary equipment/Flagged equipment","Confirmed/Pending"],
  ["form","A test starts with a known booking","The setup must be repeatable.","1","BV-01 · UC-14 and BR-07","Given/Confirmed booking at 10:00","Clock/08:00 server time","Action/Owner cancels","Expected/200 and CANCELLED","Data/Slot becomes available"],
  ["form","Fix the clock at the exact boundary","The test now has exactly two hours left.","2","BV-01 · UC-14 and BR-07","Given/Confirmed booking at 10:00","Clock/08:00 server time","Action/Owner cancels","Expected/200 and CANCELLED","Data/Slot becomes available"],
  ["form","Name the person and the action","The owner performs the cancellation.","3","BV-01 · UC-14 and BR-07","Given/Confirmed booking at 10:00","Clock/08:00 server time","Action/Owner cancels","Expected/200 and CANCELLED","Data/Slot becomes available"],
  ["form","Enter the expected response before running","The approved rule permits cancellation at equality.","4","BV-01 · UC-14 and BR-07","Given/Confirmed booking at 10:00","Clock/08:00 server time","Action/Owner cancels","Expected/200 and CANCELLED","Data/Slot becomes available"],
  ["form","Check what changed in storage","The cancelled booking releases the slot.","5","BV-01 · UC-14 and BR-07","Given/Confirmed booking at 10:00","Clock/08:00 server time","Action/Owner cancels","Expected/200 and CANCELLED","Data/Slot becomes available"],
  ["guess","What happens if the owner cancels at 08:01?","","200 with cancellation","422 with SM-13","409 for a conflict"],
  ["ledger","B follows the two-hour rule","One minute less puts the request outside the limit.","0","Time remaining","Minimum:2 × 60 = 120 minutes","At 8 am:600 − 480 = 120 minutes","One minute later:600 − 481 = 119 minutes","Result:119 < 120 so return 422"],
  ["source","A local rule test confirms both boundaries","This run checks the time expression in isolation.","Node · local rule test","2","BV-01 08:00 -> 200 CANCELLED PASS\nBV-02 08:01 -> 422 SM-13 PASS\nCancellation: 2 passed, 0 failed"],
  ["wire","Another account needs a separate test","Keep the time valid while changing the owner.","S24 · cancellation","Current user","Another student","Cancel booking","403 Forbidden"],
  ["chat","AI can suggest a missing case","Verify suggestions against the approved rule.","Tester/What edge did I miss?","AI/Try one minute later.","Tester/I will check BR-07.","Tester/I will record the result."],
  ["interview","How do you test a cancellation rule?","I fixed the clock at both boundary times.","I also tried a different account.","I tested the cancel button."],
  ["tree","A second reader should reproduce the case","Keep setup and expected results beside each action.","Test record","1Requirement","2BR-07","1Cases","2BV-01","2*BV-02","1Evidence"],
  ["recap","A strong test changes one condition at a time","Read the approved rule.","Fix the initial state.","Try both sides of the boundary.","Verify access separately."],
  ["practice","Write a boundary pair for your project","Choose a measurable limit.","Write two neighbouring cases.","Ask a peer to repeat them."]
];
