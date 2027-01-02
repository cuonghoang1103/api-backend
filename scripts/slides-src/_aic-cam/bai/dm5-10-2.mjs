export const title = " Minimum security before demo (OWASP & API authorization)";
export const pages = [
  ["cover","Who can approve a booking through the API?","Check identity, permission and ownership on a private test build before the demo."],
  ["wire","The student screen hides approval","The server still needs an access rule.","S25 · approval","Current role","Student","View booking","Approval hidden"],
  ["edit","A public route can expose private data","Sensitive reads need the same care as writes.","The page requires login.","Check the data route itself.","Verify who may read each record."],
  ["form","The matrix starts with one operation","Each protected action needs a named rule.","1","UC-20 · approval","Operation/POST · approve a booking","Identity/Require a valid login","Role/Manager or lecturer","Scope/Assigned lab or class","Denial/Student receives 403"],
  ["form","Identity comes before permission","A missing login leads to HTTP 401.","2","UC-20 · approval","Operation/POST · approve a booking","Identity/Require a valid login","Role/Manager or lecturer","Scope/Assigned lab or class","Denial/Student receives 403"],
  ["form","A valid login can still lack permission","A student cannot approve a request.","3","UC-20 · approval","Operation/POST · approve a booking","Identity/Require a valid login","Role/Manager or lecturer","Scope/Assigned lab or class","Denial/Student receives 403"],
  ["form","A permitted role still has limits","The reviewer must belong to the correct scope.","4","UC-20 · approval","Operation/POST · approve a booking","Identity/Require a valid login","Role/Manager or lecturer","Scope/Assigned lab or class","Denial/Student receives 403"],
  ["sheet","The matrix distinguishes three refusals","Choose the privacy policy before testing.","Case/Condition/Expected","Approval/No login/401","Approval/Student/403","Private read/Other owner/403 or 404"],
  ["checklist","The first four checks protect the account","Verify identity and data boundaries on the server.","Security review · first half","Password and login handling","Role permissions","Record ownership","Allowed input fields"],
  ["checklist","Four more checks protect the release","The full review covers eight areas.","Security review · second half","Safe queries and output","Trusted origins and limits","Tokens and uploads","Repository history"],
  ["guess","Which evidence proves the approval rule?","A student is signed in.","The menu is hidden.","The server refuses approval.","The page loads normally."],
  ["sequence","B checks the server decision","The denied action must leave the booking unchanged.","4","Test client/API/Policy","0/1/Approval request","1/2/Check role","2/1/Student denied","1/0/403 Forbidden"],
  ["split","A test needs a known starting state","Use sample accounts and record the actual outcome.","Before the check","After the check","Student account/Permission result","Pending request/Still pending","Known build/Same revision"],
  ["ticket","An unexpected success blocks release","A repair needs a repeatable security test.","Security review","Open","Student approval succeeded","Expected/403","Observed/Unexpected success","Next/Repair and retest"],
  ["edit","A clean folder can hide an old secret","Review repository history before sharing.","The file is gone today.","Verify earlier revisions safely.","Replace exposed credentials if needed."],
  ["interview","How do you prove that access is denied?","I use a test account with the wrong role.","I check the refusal and unchanged record.","I hide the button from students."],
  ["chat","A shop needs ownership checks too","A seller can manage only authorised items.","Seller/Can I edit that product?","Analyst/Who owns it?","Tester/Check the other seller case.","Lead/Keep the outcome with the rule."],
  ["tree","Evidence belongs beside the permission rule","A reviewer should find the test from the matrix.","Approval review","1Rule and scope","1Test account","1*Expected refusal","2Observed response","2Unchanged state"],
  ["practice","Review one protected action now","Write its allowed role and scope.","Check a denied case on your test build.","Save the result without private data."]
];
