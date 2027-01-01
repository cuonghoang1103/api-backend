export const title = "Solo Git Flow that runs like a 5-person team: ticket branches, conventional commits & self-reviewed PRs";
export const pages = [
  ["cover", "A branch tells the story of one change", "Follow a work card from the first small commit through review and checks to a safe merge."],
  ["ticket", "A card number works like a parcel label", "The same number connects a request to its code.", "LF-22", "In Progress", "Reservation wizard", "Owner/C4", "Scope/Check the selected time", "Evidence/Link the review"],
  ["source", "Start a short branch from an updated main", "The new branch gives unfinished work a separate home.", "Terminal · clean working tree", "3", "git switch main\ngit pull --ff-only\ngit switch -c feat/lf-22-reservation-wizard"],
  ["edit", "A useful commit explains a single decision", "A clear message makes a change easier to find later.", "update", "feat(LF-22): validate half-open slot interval", "The end time is outside the slot."],
  ["branch", "A commit records the slot check", "The change stays on the feature branch while main keeps its previous version.", "1"],
  ["branch", "A pull request invites a review", "The reviewer can now compare the proposed change with main.", "2"],
  ["branch", "Automatic checks examine the latest change", "A green result still leaves the human review to do.", "3"],
  ["branch", "Merge only after the review is complete", "The accepted change now belongs to the shared version.", "4"],
  ["sheet", "Week eight requires at least eight commits per member", "Each commit should explain a useful change.", "Evidence/Meaning/Where", "Rule/Slot check/Commit", "Test/Adjacent slots/Commit", "Review/Discussion/Pull request"],
  ["form", "A review request gives the reader a test", "A concrete expected result makes the request easier to verify.", "0", "Pull request · LF-22", "Summary/Check slot boundaries", "Card/LF-22", "Expected/Adjacent slots are allowed", "Evidence/Attach the test result"],
  ["checklist", "Protect main even when working alone", "Required checks can stop an accidental direct update.", "Branch rules · main", "*Require pull requests", "*Require passing checks", "*Block forced updates and deletion", "*Apply rules to administrators"],
  ["clock", "A solo review needs a real break", "A recorded self-review must identify the actual author.", "Developer/Send the change/PR link", "Pause/Wait at least an hour/Step away", "Reviewer/Read changed lines/Comments", "Maintainer/Check evidence/Decision"],
  ["guess", "What should happen after a red check?", "The open request fails a test on its latest commit.", "Merge the earlier green result.", "Fix the same branch.", "Force an update to main."],
  ["timeline", "B keeps the fix with its review", "An earlier pass says nothing about the latest edit.", "Same pull request", "First change/Pass", "New edit/Fail", "Fix/Run again", "Decision/Check latest result"],
  ["chat", "A real team can ask for independent approval", "The author and reviewer should be named honestly.", "Author/EC-14 changes checkout.", "Reviewer/Show the updated test.", "Author/The new result is attached.", "Lead/Check approval after edits."],
  ["interview", "Why open a pull request for your own work?", "It links my card to the changes and checks.", "I reread the changes after a break.", "I approved it as another teammate."],
  ["practice", "Take one small change through the full review", "Set rules for main where available.", "Open a linked request with evidence.", "Review the latest change before merging."],
  ["recap", "A safe merge leaves a readable trail", "Carry the card number.", "Commit one useful change at a time.", "Check the latest version.", "Keep an honest review record."]
];
