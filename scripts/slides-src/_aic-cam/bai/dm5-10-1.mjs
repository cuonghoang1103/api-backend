export const title = " Finalizing & locking scope (code freeze)";
export const pages = [
  ["cover","What can still change before release?","Use three freeze stages to protect the build you will show at the final review."],
  ["ticket","A small change arrives late","The release already has a tested version.","Week 10","Pending","Move the login button","Reason/Visual alignment","Risk/Repeat the login checks","Decision/Check the freeze stage"],
  ["edit","One missed machine can change the outcome","Verify every target before trusting a release.","Deployment finished.","Check the version on every server.","Keep the results with the release."],
  ["timeline","The release window narrows in three stages","Each stage limits what may enter the build.","SWP391 · release calendar","End of Week 9/Features","Week 10 days 1–3/Fixes","Last 48 hours/Package"],
  ["form","Freeze the feature list first","Finish existing work before considering extras.","1","Release controls · iter3","Feature freeze/No new features","Code freeze/Reviewed priority fixes only","Hard freeze/No application changes","Delivery/Package and rehearse"],
  ["form","Code freeze limits repairs","A priority fix needs a failing test and review.","2","Release controls · iter3","Feature freeze/No new features","Code freeze/Reviewed priority fixes only","Hard freeze/No application changes","Delivery/Package and rehearse"],
  ["form","Hard freeze protects the tested build","Even a small application edit needs a new decision.","3","Release controls · iter3","Feature freeze/No new features","Code freeze/Reviewed priority fixes only","Hard freeze/No application changes","Delivery/Package and rehearse"],
  ["form","The final hours belong to delivery","The package should reproduce the tested result.","4","Release controls · iter3","Feature freeze/No new features","Code freeze/Reviewed priority fixes only","Hard freeze/No application changes","Delivery/Package and rehearse"],
  ["sheet","Priority determines what can wait","A release blocker stops tagging.","Priority/Example/Action","P0/Access breach/Stop","P1/Core rule fails/Repair","P2/Column order/Defer","P3/Icon spacing/Leave alone"],
  ["guess","Should you move the button tonight?","Login works and the build is frozen.","Stop testing and edit.","Record the issue for later.","Patch the demo copy directly."],
  ["board","B preserves the tested version","A visual issue belongs in the later backlog.","0","Button spacing","C4","Known issue"],
  ["split","Protect the main journey when cutting scope","Keep the checks that protect user data.","Can defer","Must keep","Extra charts/Booking rules","Visual polish/Access checks","Optional filters/Error tests"],
  ["mail","A scope cut needs an explicit decision","The approved change must reach the interface and records.","Lecturer","Week 9 scope review","May I defer the extra chart?","Core checks need the remaining time.","I will update the records after approval."],
  ["checklist","The release decision needs evidence","An open blocker keeps the gate closed.","Go or No-Go · code","No unresolved priority blockers","Checks passed on main","Error paths verified","Scope records updated","API permissions verified"],
  ["checklist","Delivery needs a second set of checks","The backup must match the final tag.","Go or No-Go · delivery","Performance measured","Clean install and restore tested","Guide matches the screen","Remaining issues listed","Offline video ready"],
  ["chat","A midnight patch needs a fresh review","A rushed change can reopen a security flaw.","Developer/Can I skip the review?","Tester/Which checks will run again?","Lead/Stop the release for a blocker.","Lead/Record the decision first."],
  ["interview","How do you handle a late blocker?","I stop delivery and reproduce the failure.","I review the fix and rerun affected tests.","I patch the demo and hope it works."],
  ["tree","A shop release needs the same discipline","A payment defect can block the whole package.","Checkout release","1Core journey","2Payment and stock","1Deferred work","2*Extra banners","1Test evidence"],
  ["recap","A freeze protects one known version","Close the feature list.","Review essential fixes.","Retest the release candidate.","Keep the final build stable."],
  ["practice","Make a release decision today","Choose the current freeze stage.","Check one blocker against its test.","Record a Go or No-Go decision."]
];
