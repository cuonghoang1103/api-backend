export const title = "One Req Through All 5 Hats (BA → Dev BE → Dev FE → QA → PM): Who Moves the Card When";
export const pages = [
  ["cover","Who can close a login card?","Follow S03 through five roles and see what each handoff must leave behind for review."],
  ["ticket","The login card starts with a user goal","The first handoff needs a rule and a sketch.","S03","Backlog","User login","Use case/UC-02","Rule/BR-02","Next/Confirm acceptance cases"],
  ["edit","A handoff needs a visible check","A reviewer needs a result they can reproduce.","Login works for me.","Show a failed attempt and its result.","Keep the steps beside the evidence."],
  ["board","The analyst prepares the card","The lead accepts work after checking readiness.","0","S03 Login","C2","UC and sketch"],
  ["form","C2 leaves a rule for the developer","The card carries the approved conditions.","1","S03 · handoff record","C2 analyst/UC-02 and BR-02","C3 server/Branch and tests","C4 screen/PR 15 and CI","C5 tester/Evidence","C1 lead/Merge record"],
  ["form","C3 leaves a branch and server tests","The code now has a place for review.","2","S03 · handoff record","C2 analyst/UC-02 and BR-02","C3 server/Branch and tests","C4 screen/PR 15 and CI","C5 tester/Evidence","C1 lead/Merge record"],
  ["form","C4 leaves a pull request","The review link points to a specific change.","3","S03 · handoff record","C2 analyst/UC-02 and BR-02","C3 server/Branch and tests","C4 screen/PR 15 and CI","C5 tester/Evidence","C1 lead/Merge record"],
  ["form","C5 checks the result after a break","A failed case sends the work back for repair.","4","S03 · handoff record","C2 analyst/UC-02 and BR-02","C3 server/Branch and tests","C4 screen/PR 15 and CI","C5 tester/Evidence","C1 lead/Merge record"],
  ["form","C1 records the approved delivery","The merge links to tests.","5","S03 · handoff record","C2 analyst/UC-02 and BR-02","C3 server/Branch and tests","C4 screen/PR 15 and CI","C5 tester/Evidence","C1 lead/Merge record"],
  ["tree","The branch carries the login change","Keep the branch linked to the original card.","Repository · S03","1main","1*Login feature branch","2Server change","2Form change","2Test changes"],
  ["board","Review starts with a linked change","A green build still needs a separate check.","2","S03 Login","C4","PR 15 linked"],
  ["sheet","The tester checks more than a valid password","Evidence should cover both success and failure.","Input/Expected check","Valid login/Access allowed","Spaces only/400","Repeated failures/Lock rule","Unknown email/Safe response"],
  ["split","Ownership and review are separate duties","One owner follows the whole feature.","Screen owner","Working role","C1 owns S03/C2 writes rules","Tracks delivery/C3 and C4 build","Answers questions/C5 checks"],
  ["checklist","The card needs a complete handoff","A missing link stops the next reviewer.","S03 · review checklist","Rule and sketch linked","PR and automated checks","Test results attached","Decision recorded"],
  ["guess","Which result can reveal an account?","","Different errors by email","One safe error message","A hidden password field"],
  ["edit","A can expose account existence","Compare the responses for both kinds of address.","Unknown email or wrong password","Login failed.","Check status and message together."],
  ["interview","Why did you return a working login card?","The server accepted blank input.","I logged the steps and requested a fix.","Something was wrong."],
  ["chat","A shop can use the same handoff","The tester needs an explicit ownership rule.","Analyst/Who may edit this product?","Developer/The seller who owns it.","Tester/I will try another seller.","Lead/Link the result to the card."],
  ["practice","Take one card through the five roles","Choose one ready screen.","Attach a branch and a PR.","Record the separate review."],
  ["recap","A closed card tells the whole story","Agree on the rule.","Link the reviewed change.","Verify success and errors.","Update the tracking record."]
];
