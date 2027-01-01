export const title = "Daily Operating Rhythm: Solo Standup, Card Updates, Work Logging & Blocker Protocol";
export const pages = [
  ["cover", "Which card should move first today?", "Follow a booking task through one working day and leave enough evidence to restart tomorrow morning."],
  ["kanban", "Morning starts at the right side of the board", "The lab details card is waiting for a check.", "1"],
  ["kanban", "The tested card reaches the closed column", "Only completed checks justify the move to Closed.", "2"],
  ["kanban", "The booking card moves when work actually starts", "Only one development task is active now.", "3"],
  ["kanban", "A blocked card keeps its place on the board", "The red label shows that progress needs help.", "4"],
  ["clock", "Daily planning takes a small part of the day", "Seven minutes plus eight minutes gives fifteen minutes.", "Morning/7 minutes/Choose work", "Evening/8 minutes/Log and plan", "Total/15 minutes/Two short checks"],
  ["sheet", "Focused hours belong to the cards that used them", "Two entries explain the daily total.", "Card/Role/Work/Hours", "LF-22/C3/Coding/2.5", "LF-18/C5/Testing/1.0", "Day/Both/Focused/*3.5"],
  ["guess", "Can the developer start another feature now?", "One development card is active and another awaits review.", "Yes, if it looks easy.", "Yes, after changing roles.", "No, clear existing work first."],
  ["ledger", "C respects the limit on unfinished work", "Changing roles cannot create another work slot.", "0", "Work in progress · WIP", "Active development:1 card", "Waiting for review:1 card", "Current total:1 + 1 = 2 cards", "Available slots:2 − 2 = 0"],
  ["ticket", "A useful blocker note names the exact obstacle", "A precise next check makes restarting easier.", "LF-22", "Blocked", "Booking overlap error", "Observed/SQL state 23P01 is wrapped", "Tried/Checked the outer error", "Next/Inspect the underlying cause"],
  ["timeline", "A warning needs a follow-up time", "A blocked card should have a next action within a day.", "Help plan", "2 hours/Flag the blocker", "Within 24 hours/Seek a decision", "Next check/Update the card"],
  ["paper", "Five lines give tomorrow a starting point", "The log records the unfinished part as clearly as the result.", "0", "Daily log · sample", "C3 and C5 · 3.5 focused hours", "Done · LF-18 checks recorded", "Next · inspect the database cause", "Blocked · LF-22 conflict handling", "Next role · backend developer"],
  ["edit", "A log should be verifiable and safe to share", "A card reference is more useful than a private log dump.", "Worked on the project all day.", "LF-18 checked one normal case and four errors.", "Link evidence after removing private data."],
  ["form", "The next day brings a different entry", "Clearing the blocker does not skip the review.", "0", "LF-22 · next day sample", "Work/2 hours of coding", "Result/23P01 mapped to HTTP 409", "Evidence/PR 19 and passing checks", "Next/Review the change"],
  ["interview", "Why not fill the timesheet on Sunday?", "I record focused time while I remember the task.", "I link each result to its card.", "I divide my weekly guess evenly."],
  ["chat", "A shop developer can leave the same handoff", "A specific question helps the next person respond.", "Developer/Payment checks are blocked.", "Lead/What do you need?", "Developer/A test account from the provider.", "Lead/Record who will ask."],
  ["practice", "Close your own day with evidence", "Check the nearest finished card.", "Log focused time once.", "Write the next action before leaving."],
  ["recap", "Tomorrow begins with an honest board", "Read from the right.", "Limit unfinished work.", "Flag a real obstacle.", "Leave a five-line handoff."]
];
