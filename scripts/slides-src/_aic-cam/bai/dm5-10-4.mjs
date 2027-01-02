export const title = " Release: versioning, changelog, Software Package & demo deployment";
export const pages = [
  ["cover","Can a stranger run the version you submitted?","Follow a tested revision through tagging, packaging, deployment and recovery on a clean machine."],
  ["tree","The package needs a clear identity","A source record tells the recipient what to run.","Release folder","1*SOURCE.md","1README_RUN.md","1RELEASE_NOTES.md","1Database scripts","1Test evidence"],
  ["edit","A backup needs a restoration test","A file alone cannot prove that recovery works.","The backup exists.","Restore it to a separate test database.","Check the recovered records."],
  ["form","Start with the tested revision","One revision anchors every delivery record.","1","Release record","Source/Passing commit on main","Tag/Annotated version","Notes/Fixes and limitations","Package/Clean install verified","Deployment/Matching build and backup"],
  ["form","A tag names the exact version","A submitted tag should stay fixed.","2","Release record","Source/Passing commit on main","Tag/Annotated version","Notes/Fixes and limitations","Package/Clean install verified","Deployment/Matching build and backup"],
  ["form","Release notes explain what changed","Link every claim to a record the reader can open.","3","Release record","Source/Passing commit on main","Tag/Annotated version","Notes/Fixes and limitations","Package/Clean install verified","Deployment/Matching build and backup"],
  ["form","A clean installation tests the package","The guide must work without the developer present.","4","Release record","Source/Passing commit on main","Tag/Annotated version","Notes/Fixes and limitations","Package/Clean install verified","Deployment/Matching build and backup"],
  ["form","The deployed build must match the tag","Save recovery evidence beside the release.","5","Release record","Source/Passing commit on main","Tag/Annotated version","Notes/Fixes and limitations","Package/Clean install verified","Deployment/Matching build and backup"],
  ["source","The tag has a short release message","Verify the checks before creating the tag.","Git · generic version example","2,3,4","git switch main && git pull --ff-only\n# Verify CI on HEAD before tagging.\ngit tag -a v1.0.0 -m \"Release v1.0.0\"\ngit push origin v1.0.0"],
  ["guess","What if a blocker appears after tagging?","The original package has already been submitted.","Move the old tag.","Fix and issue a new tag.","Replace the archive silently."],
  ["split","B keeps both releases traceable","A repaired version needs new evidence.","First package","Patch example","v1.0.0/v1.0.1","Original results/Repeat tests","Known problem/Repair note"],
  ["paper","The release note explains the repair","A reader can find the original failure.","0","Release notes · example","Feature · Booking","Fix · LF-37 adjacent slots","Evidence · IT-RES-03 retest","Guide · README_RUN.md"],
  ["sheet","The package follows the course template","Confirm the required files with your lecturer.","Set/Example","SWP391 Week 10/FRD22 and iter3","SEP490/Full report package","Both/Source and test evidence"],
  ["checklist","Inspect the archive before sharing","The recipient needs sample settings and clean data.","Package scan","Check tracked files","Remove private information","Keep sample configuration","Verify the archive contents"],
  ["clock","Rehearse recovery before the demo","A backup video should show the same build.","Install/Run the guide/Clean machine","Restore/Check the data/Separate database","Demo/Record the flow/Offline video"],
  ["interview","How do you prove a release is reproducible?","I matched the tag to a passing commit.","I installed the archive on a clean machine.","It works on my laptop."],
  ["chat","A new teammate tests the handoff","A missing instruction belongs in the guide.","Reader/Which data should I load?","Author/Use the demo seed.","Reader/Where is that step?","Author/I will add it to the guide."],
  ["practice","Verify a package on a clean setup","Match the revision and tag.","Run the supplied instructions.","Record the recovery result."],
  ["ticket","The handoff ends with a release record","The package and the demo must share one identity.","Release record","Example","First delivery","Tag/iter3","Revision/Full ID in SOURCE.md","Evidence/Install and recovery logs"]
];
