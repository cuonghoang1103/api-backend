export const title = "Closing the Iteration: Git Tag, Software Package v1, Weekly Report, Tracking & RTM";
export const pages = [
  ["cover","Can someone else run your release?","Match the code, package, tracking workbook and tests before closing the iteration and sharing it."],
  ["tree","The package needs an identity","The source record identifies the delivered revision.","LabFlow Sprint 1","1*SOURCE.md","1README_RUN.md","1RELEASE_NOTES.md","1Documents","2Test evidence"],
  ["edit","A working copy can hide missing files","Test the archive in a clean location.","It runs in my project folder.","Unpack the delivered archive elsewhere.","Follow the included instructions only."],
  ["clock","Five outputs close the iteration","Each output must describe the same release.","Tag/Pin source/Revision","Package/Export/Archive","Tracking/Update/Workbook","Trace/Link tests/RTM","Report/Compare/Weekly record"],
  ["source","Check the revision before tagging it","The last commit must match the passing checks.","Git · source check","2","git switch main && git pull --ff-only\ngit log -1 --oneline"],
  ["ticket","A tag names the reviewed snapshot","Keep the tag tied to one revision.","sprint1","Candidate","First coding sprint","Source/main","Checks/Match the commit","Record/SOURCE.md"],
  ["guess","A fix arrives after tagging the release","","Move the old tag.","Create a new version.","Replace the archive quietly."],
  ["split","B preserves the first release record","A new revision needs its own identity.","First delivery","Corrected delivery","Original tag/New tag","Original archive/New archive","First test results/Repeat checks"],
  ["sheet","The archive needs a short guide","A reviewer must be able to reproduce the run.","File/Content","SOURCE.md/Commit and tag","README_RUN.md/Setup steps","RELEASE_NOTES.md/Fixes and limits","Test records/Results"],
  ["mail","Submission rules depend on the course","Confirm the required format before sending.","Lecturer","Package format","Which files should we submit?","I have a tested sprint archive.","Please confirm the class template."],
  ["sheet","Six tracking sheets describe the same work","Check the names and hours against the cards.","Sheet/Check","Scope/Package status","WBS/Task names","Q&A/Confirmed answers","TimeLogs/Actual hours","Defects/Repair links","Issues/Decisions"],
  ["form","The trace starts with a use case","A reviewer can follow one requirement across files.","1","RTM · login excerpt","Use case/UC-02 User Login","Rule/BR-02 and S03","Design/SDS 2.1.1","Service/AuthService.login","System test/ST-WF0-02"],
  ["form","The rule links the screen to the use case","The screen name should agree with the specification.","2","RTM · login excerpt","Use case/UC-02 User Login","Rule/BR-02 and S03","Design/SDS 2.1.1","Service/AuthService.login","System test/ST-WF0-02"],
  ["form","The tested row needs system evidence","The design and service links remain available.","5","RTM · login excerpt","Use case/UC-02 User Login","Rule/BR-02 and S03","Design/SDS 2.1.1","Service/AuthService.login","System test/ST-WF0-02"],
  ["paper","The weekly report must match the board","The report should explain deferred work too.","0","Weekly report · excerpt","Status · Login tested","Issues · Check linked fixes","Next · Review deferred items","Evidence · Match the release"],
  ["checklist","Inspect the archive before sharing","A tracked file can still contain private data.","Release scan","Inspect the file list","Check contents for secrets","Remove private sample data","Test the clean package"],
  ["interview","How do you prove which version passed?","I matched the tag to the tested commit.","I ran the archive in a clean environment.","I used the latest files."],
  ["chat","A team can divide the closing checks","A second reader can catch a broken link.","Lead/I checked the release.","Analyst/I updated the trace.","Tester/I will open each test link.","Lead/Then we can submit."],
  ["recap","The release tells one consistent story","Pin the revision.","Test the archive.","Update the links.","Compare the report."],
  ["practice","Reproduce the release on a clean setup","Unpack the delivered files.","Follow the run instructions.","Verify one requirement link."]
];
