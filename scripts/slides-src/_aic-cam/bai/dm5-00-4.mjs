export const title = "Setting up your \"one-person company\": CT Work (one account, 5 roles), GitHub & rituals";
export const pages = [
  ["cover","Where will your project decisions live?","Set up one account, one repository and a weekly routine you can actually follow."],
  ["tree","One workspace needs four working areas","Give each record a clear home.","Solo project","1CT Work board","1GitHub repository","1Chat and documents","2*Decision log","1Meeting calendar"],
  ["sheet","The template gives the project a starting board","Check the rules before creating real cards.","Area/Choose/Check","Project/SWP391/One student","Board/Workflow/Review gate","Cards/Issue types/Evidence","Limits/Active work/Maximum 2"],
  ["clock","One account can record five duties","Choose the role that matches each session.","C1/Plan/Reports","C2/Analyse/Rules","C3/Build server/API","C4/Build interface/Screen","C5/Verify/Tests"],
  ["board","The developer sends a card for review","The author stops at the review column.","2","Booking rule","C3","PR ready"],
  ["guess","Can the author close the card now?","","Close it as C3.","Review later as C5.","Remove the role label."],
  ["ticket","B keeps the review gate in place","The author cannot approve the same work directly.","CT Work","Blocked","WORK_TRANSITION_SELF","Current role/C3","Attempt/Close own work","Next/Separate review session"],
  ["board","A separate check supports closure","Keep the result on the card after review.","3","Booking rule","C5","Evidence linked"],
  ["split","Git records one real identity","Role labels belong in the work record.","Git identity","Project record","Real name/Role on card","Real email/Role in message","One account/Review history"],
  ["system","A repository event can update a card","A webhook connects a change to its work item.","GitHub and CT Work","Repository/Push or PR/Change","Webhook/Event notice/Card ID","CT Work/Matching card/Activity"],
  ["source","The first commit excludes local files","An ignore rule protects new untracked files.",".gitignore","1,2",".env\n.env.local\ntarget/\nnode_modules/\n.idea/\n*.log"],
  ["source","A sample file lists the required settings safely","Use placeholders for every private value.",".env.example","4,5","DB_HOST=localhost\nDB_PORT=5432\nDB_NAME=app_dev\nDB_USER=app_user\nDB_PASSWORD=CHANGE_ME_LOCAL_ONLY"],
  ["mail","A question needs a permanent answer","Record the decision within twenty-four hours.","Lecturer","Booking policy","Which cancellation limit applies?","The test depends on your answer.","I will update the rule after confirmation."],
  ["ledger","Sunday has a short review slot","The setup routine leaves time for rest.","0","Weekly calendar","Report and tracking:30 minutes","Review the process:15 minutes","Sunday total:30 + 15 = 45 minutes"],
  ["form","The charter names the real contributor","A reader should understand the solo setup.","1","Project charter","Team/One student in five roles","Review/Separate sessions","Merge/C1 after approval","Evidence/Link each check"],
  ["form","A review has its own session","The charter makes the handoff visible.","2","Project charter","Team/One student in five roles","Review/Separate sessions","Merge/C1 after approval","Evidence/Link each check"],
  ["form","The lead handles the final merge","Approval comes before merging into main.","3","Project charter","Team/One student in five roles","Review/Separate sessions","Merge/C1 after approval","Evidence/Link each check"],
  ["interview","How would you set up a real team?","Each member uses a real account.","A peer reviews the change before merging.","I would share one login."],
  ["practice","Prepare a clean workspace today","Create a solo board.","Check the repository safeguards.","Schedule the first review."],
  ["recap","Your workspace is ready for real work","Use one identity.","Choose the current role.","Protect the main branch.","Record decisions and reviews."]
];
