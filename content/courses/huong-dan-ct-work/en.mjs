/**
 * Bản tiếng Anh của 12 bài "Hướng dẫn CT Work" (khoá: ../huong-dan-ct-work.mjs). Cùng khung với bản tiếng Việt: cùng số mục
 * và số dòng, `bai()` kiểm lúc nạp. Tên nút, tab lấy đúng chữ của giao diện tiếng Anh (frontend/src/components/work/i18n/en).
 */
export const PHAN_EN = {
  1: 'Part 1 · New users &amp; team members', 2: 'Part 2 · Team leads &amp; admins', 3: 'Part 3 · Lecturers', 4: 'Part 4 · Clients', 5: 'Part 5 · Advanced',
};

export const EN = {
  1: {
    mo: 'The first of 12 episodes on CT Work, from complete beginner to team lead, lecturer, client and finally AI and integrations. Today starts from zero: what CT Work is, then you create a workspace and your team’s first project yourself.',
    hoc: [
      'What CT Work is, and why it beats a pile of chat messages for a team project',
      'Three layers to remember: <strong>workspace → project → issue</strong>',
      'Creating a workspace, and a project from the template for your course',
      'Reading the three groups in the sidebar and the <strong>Getting started</strong> strip',
      'Two keys that rescue you: <code>⌘K</code> / <code>Ctrl+K</code> and <code>?</code>',
    ],
    y: [
      'Think of your last team project: work was handed out in a chat group, the messages scrolled away, nobody remembered who had which part, and when the lecturer asked about progress everyone went digging through old messages. CT Work replaces that pile with one clear board: <strong>who does what, how far along it is, and when it is due</strong>.',
      'CT Work is a project tracker in the style of Jira, the tool many software companies use to manage work. It is free for students, runs in the browser, and has a desktop app too.',
      'A <strong>workspace</strong> is the outer layer: one per team, class or company. Inside it are <strong>projects</strong>. Your team might have one for SWP391 and another for SWR302. Inside each project are <strong>issues</strong>: one issue is one concrete piece of work, with a person and a due date. Remember these three layers and you can read any screen in CT Work.',
      'A workspace page has three boxes at the top right (projects, open issues, your role), project cards in the middle, and a sidebar listing projects with their short keys. Above them are the entries shared by the whole workspace, such as Workload, AI agents, Members &amp; settings. Later episodes open them one by one.',
    ],
    buoc: [
      ['Create a workspace', [
        'Open the <strong>Workspaces</strong> page (cuongthai.com/work).',
        'Press <strong>New workspace</strong> at the top right.',
        'The dialog only asks for a name and a description. The description is optional, so your team’s name is enough. Press <strong>Create workspace</strong>.',
        'You land in an empty workspace as its <strong>Owner</strong>: you can invite people, create projects and change every setting.',
      ]],
      ['Create a project from a template', [
        'Press <strong>New project</strong>.',
        'Choose a project type: Personal, Software team, Client project, or <strong>School / coursework</strong>. Students pick the last one: it turns on sprints, testing and reports for the lecturer.',
        'Press <strong>Change template</strong> to see every built-in template and pick the one for your course: SWP391 for the team project, SWR302 for software requirements, SWT301 for testing, Capstone for the graduation project.',
        'Type a project name. The <strong>Project key</strong> fills itself in from the name (for example <code>TMS</code>) and starts the name of every issue: <code>TMS-1</code>, <code>TMS-2</code>…',
        'Press <strong>Create project</strong> and you have an empty board, ready for work. The template has already created the columns, the issue types and the first sprint. Some templates also create the documents your school asks for.',
      ]],
      ['Take a tour of the sidebar', [
        'The <strong>Planning</strong> group: Board (the one you open every day), Backlog (everything not started yet), Timeline.',
        'The <strong>Work</strong> group: Issues, Chat, Docs, Diagrams.',
        'Further down is the <strong>Insights</strong> group, home of the reports.',
        'The <strong>Getting started</strong> strip above the board is your guide: how many setup steps you have finished and what comes next (the "read-only link for your lecturer" step is covered in episode 5).',
      ]],
      ['Two keys that rescue you', [
        'Press <code>⌘K</code> (Mac) or <code>Ctrl+K</code> (Windows) to open quick search, choose for example <strong>Go to issues</strong> and press Enter. The Issues page opens at once.',
        'Press <code>?</code> to open Help at the article for the page you are on. On the Issues page, that is the article about the issue list and filters.',
      ]],
    ],
    meo: [
      'The <strong>New workspace</strong> button is on the Workspaces page, top right.',
      'Cannot find your course template? Choose the type <strong>School / coursework</strong> first, then press <strong>Change template</strong>.',
      'In quick search, just type <code>backlog</code> and the way there shows up.',
      'Lost? Press <code>?</code>.',
    ],
    lam: [
      'Go to cuongthai.com, open CT Work and create a workspace named after your team.',
      'Create a project from the template for a course you are taking, and see which project key was filled in for you.',
      'Press <code>⌘K</code> / <code>Ctrl+K</code> to jump to the Backlog, then <code>?</code> to read the help article for that page.',
    ],
    tomTat: [
      'CT Work is a Jira-style work tracker, free for students.',
      'Three layers: a workspace holds projects, a project holds issues.',
      'Choose the template for your course when you create a project. The project key starts the name of every issue.',
      'The sidebar has three groups: Planning · Work · Insights. When lost: <code>⌘K</code> or <code>?</code>.',
    ],
    tiep: 'using the Board every day: dragging issues, filtering them, and reading every detail on a card.',
  },
  2: {
    mo: 'Last time you learned the three layers and created your first project from a template. Today you open the place you will visit every day: the <strong>Board</strong>.',
    hoc: [
      'What a Board is (the Kanban way of working) and what each column means',
      'Reading a card: labels, key, due date, points, priority, assignee, sub-tasks',
      'What the <strong>⏳ Waiting on …</strong> chip means: another issue is blocking this one',
      'Dragging cards by your team’s rules',
      'Quick filters, and <strong>Group by</strong> assignee, epic or sub-task',
    ],
    y: [
      'Picture a whiteboard covered in sticky notes, split into columns: To do · In progress · Done. Each note is one piece of work, and as it moves forward you move the note to the right. One look at the board tells you where the whole team is. This way of working is called <strong>Kanban</strong>. The CT Work Board is that whiteboard, online, where everyone can see it.',
      'The Board in the video belongs to Sprint 2 (a sprint is a short burst of work, usually 1–2 weeks; episode 6 covers it properly). It has four columns: To do, In progress, <strong>In review</strong> (waiting for somebody to check) and Done.',
    ],
    buoc: [
      ['Read a card', [
        'The top line is the title of the work.',
        'A coloured label (such as <code>frontend</code>) tells you which area it belongs to.',
        'The issue key (such as <code>NHOM-10</code>). Use it whenever you message a teammate, so nobody mixes things up.',
        'The due date: when it turns <strong>red</strong>, it is overdue.',
        'The points are the estimated difficulty, the small arrow is the priority, and the round picture at the end is the person working on it.',
        'The line "3 sub-tasks · 1/3" means the issue is split into three smaller pieces and one is finished.',
      ]],
      ['Understand the ⏳ Waiting on chip', [
        'An orange chip with an hourglass, for example <strong>Waiting on NHOM-14</strong>, means NHOM-14 is blocking this issue (the room-search API has to exist before anyone can build the booking part).',
        'Issues can form a chain: NHOM-16 waits for NHOM-15, and NHOM-15 waits for NHOM-14.',
        'When the issue in front is done, the chip disappears by itself. You never delete it by hand. One look at the Board shows who is waiting for whom, and so which work to push first.',
      ]],
      ['Drag a card', [
        'Starting work: grab the card, drag it to <strong>In progress</strong> and let go. The whole team sees it at once.',
        'You open a pull request (sending code for somebody to look at): drag the card to <strong>In review</strong>.',
        'The reviewer is happy: they drag it to <strong>Done</strong>. Do not move your own work to Done before anyone has looked at it.',
      ]],
      ['Quick filters', [
        'Press <strong>Only my issues</strong> to keep only the work assigned to you. Press it again to turn it off.',
        '<strong>Quick filters</strong> also offers: Recently updated, Due this week, Unassigned.',
        'The <strong>Labels</strong> button filters by area (only <code>backend</code>, for example).',
        'The <strong>Search board</strong> box at the top left: type one word from a title and the board filters as you type.',
      ]],
      ['Group by', [
        'Press <strong>Group by</strong> to split the Board into horizontal lanes.',
        '<strong>Assignee</strong>: one lane per person. The team lead sees at once who has taken on too much.',
        '<strong>Epic</strong>: one lane per epic (an epic is a large feature made of many small issues, such as "Find and book a study room").',
        '<strong>Sub-tasks</strong>: one lane per parent issue, with its sub-tasks as separate cards you can drag one by one.',
        'To go back to normal, choose <strong>None</strong>.',
      ]],
    ],
    meo: [
      'A new issue with no assignee does not show under <strong>Only my issues</strong>. Open it, assign it to yourself, then filter again.',
      'If a card will not drag, grab it by its title and pull it fully over the next column before you let go.',
    ],
    lam: [
      'Open the Board of the project from episode 1, create two issues with the <strong>Create issue</strong> button at the bottom of a column, then drag one to In progress.',
      'Press <strong>Only my issues</strong>, then <strong>Due this week</strong>, and see what is left on the Board.',
      'Set <strong>Group by</strong> to Assignee, then back to None.',
    ],
    tomTat: [
      'The Board is your team’s wall of sticky notes: each column is a status, each card is one piece of work.',
      'A card shows labels, key, due date, points, priority and assignee. A red date means overdue.',
      'The ⏳ Waiting on chip means another issue is blocking this one.',
      'Move the card as the work moves. Filter with Only my issues, Quick filters and Labels, and see lanes with Group by.',
    ],
    tiep: 'opening one issue and going through it from A to Z: description, sub-tasks, blocking links, comments and logged time.',
  },
  3: {
    mo: 'Last time you read cards from the outside, on the Board. Today you open one, see what is inside, and use every part of it from A to Z.',
    hoc: [
      'A good issue answers five questions: what, why, what counts as done, who, and by when',
      'Writing a description as a <strong>user story</strong> with <strong>acceptance criteria</strong>',
      'Splitting work into sub-tasks and adding <strong>blocking links</strong>',
      'Comments that mention people with <code>@</code>, and attachments',
      'Logging time and reading the History tab',
    ],
    y: [
      'If an issue just says "Build the page", everybody imagines something different, and only at the deadline do you find out it was built wrong and the team starts again. Every CT Work issue has room for all five answers: what, why, what counts as done, who, and by when.',
    ],
    buoc: [
      ['Description and details', [
        'On the Board, click a card. Its details slide in from the right.',
        'Write the <strong>Description</strong> as a user story: <em>As a …, I want …, so that …</em>. For example: "As a student, I want to see which rooms are free by time slot, so that I can quickly choose one that suits me."',
        'Right below it are the <strong>Acceptance criteria</strong>: the list of things that must be true before the work counts as done (filter by floor, full rooms greyed out, works well on a phone…).',
        'The <strong>Details</strong> column on the right: Assignee (who), Priority (how urgent), Labels (which area). The Planning group holds Epic, Sprint, points, start date and due date.',
        'Shortcuts at the bottom of the column: <code>A</code> assign, <code>S</code> change status, <code>D</code> set the due date.',
      ]],
      ['Split it into sub-tasks', [
        'Scroll to <strong>Sub-tasks</strong> and click <strong>Add sub-task</strong>.',
        'Type a name (for example "Room photos load slowly on 3G") and press Enter. The sub-task appears at once with its own key (such as <code>NHOM-25</code>), its own assignee and its own status.',
        'The parent’s progress bar adds up by itself (1/3 becomes 1/4 = 25%).',
      ]],
      ['Blocking links', [
        'Open the issue and click the <strong>Links</strong> tab.',
        '<strong>blocks</strong> NHOM-16: NHOM-16 cannot start until this issue is done.',
        '<strong>is blocked by</strong> NHOM-14: this issue has to wait for NHOM-14.',
        '<strong>relates to</strong>: they have something in common, but nobody has to wait.',
        'Blocking links are what create the ⏳ Waiting on chip on the Board (episode 2) and the dependency arrows on the Timeline (episode 6).',
      ]],
      ['Comment and mention people', [
        'Discuss a piece of work in comments on its issue, not in private messages, so that anyone who opens it later can read along.',
        'Click the <strong>Comments</strong> tab, type your text and then <code>@</code>. A list of members appears. Type the first letters of a name and press Enter to choose. The person you mention gets a notification.',
        'Finish the sentence and press <strong>Comment</strong>. The name you mentioned shows as a purple tag.',
        'Drop a screenshot of an error into <strong>Attachments</strong> (up to 25 MB per file).',
      ]],
      ['Log time and check the history', [
        'After a work session, press <strong>Log work</strong> in the right-hand column.',
        'In <strong>Time spent</strong> type something like <code>2h 30m</code>, choose an <strong>Activity</strong> (such as Coding) and add a few words about what you did.',
        'The Contributions report and the time report for your lecturer both read from here. Log as you go and you will not have to remember it all at the end of term.',
        'The <strong>Work log</strong> tab lists everything that was logged. The <strong>History</strong> tab records every change to the issue (who changed what, and when). If there is ever an argument, open it and the answer is there.',
      ]],
    ],
    meo: [
      'You type <code>@</code> and nobody shows up: that person is not in the project yet. Episode 5 shows how to invite them.',
      'Time needs the letters <code>h</code> and <code>m</code> (like <code>1h</code> or <code>30m</code>). A bare number will not do.',
    ],
    lam: [
      'Open an issue in your project and write its description as "As a, I want, so that", with three acceptance criteria.',
      'Add two sub-tasks and watch the parent’s progress bar.',
      'Write a comment that mentions a teammate with <code>@</code>.',
      'Log one hour of work, then open the History tab to see what it recorded.',
    ],
    tomTat: [
      'Write descriptions as "As a, I want, so that", with acceptance criteria.',
      'The Details column tells you who is on it, how urgent it is, which epic and sprint it belongs to, and when it is due.',
      'Split big work into sub-tasks. Use blocking links to show the order.',
      'Discuss in comments that mention people, and log your time after each session.',
    ],
    tiep: 'working as a team inside CT Work: chat channels, reading Docs, and joining meetings.',
  },
  4: {
    mo: 'The last episode for team members. Last time you worked on single issues. Today you work with the whole team: chatting, reading shared documents and joining meetings, all inside the project, right next to the issues.',
    hoc: [
      'Chat channels and the golden rule: "reply in the thread"',
      'Sending messages, attachments and voice notes, and starting a quick video call',
      'Reading and editing the team’s Docs together',
      'Answering a meeting invitation, and joining so that you are marked present',
      'What goes where: issue · chat · Docs · meeting',
    ],
    y: [
      'A student team usually lives in five places: a chat app for messages, Google Docs for writing, Meet for calls, Excel for sharing out work… Finding an old decision means searching all of them. In CT Work, chat, documents and meetings sit inside the project itself.',
    ],
    buoc: [
      ['Chat channels', [
        'Open <strong>Chat</strong> in the sidebar. The left column lists the channels, one per topic (for example <code>general</code>, <code>backend</code>, <code>frontend</code>, <code>hoi-dap</code> for questions).',
        'Open the questions channel and click "1 reply" under a question. The <strong>Thread</strong> panel opens on the right.',
        'The golden rule: reply inside the thread of the question, not in the main channel. The channel stays tidy and every question keeps its answer.',
      ]],
      ['Send messages and call', [
        'Click the message box at the bottom, type, and press Enter to send.',
        'Three small buttons under the box: paper clip (attach a file), microphone (voice note), smiley (emoji).',
        'The <strong>Call</strong> button at the top right opens a free Jitsi video room for the whole team. Nothing to install.',
      ]],
      ['Read Docs', [
        'Open <strong>Docs</strong>, the home of anything you will read more than once: team rules, requirement specifications, meeting minutes.',
        'The left column lists the pages (for example Read me first, Requirements specification, Main screens).',
        'The <strong>Read me first</strong> page holds your team’s rules: what to do each day, when you meet each week, what counts as done. It is the first thing a new member should read.',
        'Docs works like Word (headings, lists, tables), but the whole team edits one copy. No more sending round "final version, really final version".',
      ]],
      ['Join a meeting', [
        'Open <strong>Meetings</strong>, go to the <strong>Upcoming</strong> tab and click the meeting.',
        'The meeting page shows the time, a button into the room (Jitsi, Google Meet or Teams) and the <strong>Agenda</strong>, so that you can prepare.',
        'Under "Will you attend?" press <strong>Yes</strong>, <strong>Maybe</strong> or <strong>No</strong>, so the team lead knows who is coming.',
        'When it is time, <strong>join from CT Work</strong> and you are marked present. Arrive more than 5 minutes late and you are recorded as late.',
      ]],
    ],
    meo: [
      'About one specific piece of work ("is this bug fixed?") → comment on that issue.',
      'Quick, ask and done ("who is free to review this?") → message in a Chat channel.',
      'Something you will read again (rules, specifications, conclusions) → write it in Docs.',
      'Something the whole team has to settle together → schedule a meeting and record the decision in the minutes.',
      'The reply-in-thread button appears when you hover over a message (a small speech bubble).',
    ],
    lam: [
      'Go to Chat, send a message to <code>general</code>, then reply to a message inside its thread.',
      'Open Docs and create a "Team rules" page with three lines: when you meet, where to ask, what counts as done.',
      'Open an upcoming meeting and answer Yes or No (if there is none yet, leave it: episode 7 shows how to schedule one).',
    ],
    tomTat: [
      'Chat is split into channels. Answer questions inside their threads.',
      'Press Enter to send, attach files, record voice notes, and press Call for a quick video meeting.',
      'Docs are shared documents the whole team edits. The Read me first page is for team rules.',
      'Meetings: answer Yes or No, then join from CT Work so that you are marked present.',
    ],
    tiep: 'the team lead’s part: inviting members and understanding roles and permissions.',
  },
  5: {
    mo: 'This opens the part for team leads. Today you bring the whole team into the workspace and decide who may do what.',
    hoc: [
      'Inviting members by email or with an invite link',
      'Four workspace roles and five project roles',
      'Changing roles and managing shared labels',
      'Creating a read-only public link for your lecturer, and revoking it when you are done',
    ],
    y: [
      'Think of the workspace as a house and its projects as rooms. The owner holds the master key, the admins look after every room, members enter the rooms they are given to work in, and guests are only shown to the guest room. Roles in CT Work are those keys. Hand out the right ones and the team runs smoothly, without anyone wiping data by accident.',
    ],
    buoc: [
      ['Invite by email', [
        'Go to the workspace’s <strong>Members &amp; settings</strong>, choose <strong>Invitations</strong> → <strong>Invite by email</strong>.',
        'The email box takes several addresses at once, separated by commas or line breaks. Paste the whole team in one go.',
        'Choose a <strong>Workspace role</strong> (usually Member). To put people straight into a project, use <strong>Add to projects</strong> and pick a project role (optional).',
        'Press <strong>Send invitations</strong>. People who already have an account are added at once. The others get an email with a link that expires after 7 days.',
      ]],
      ['An invite link for a whole class', [
        'Just below is <strong>Invite link</strong>: set <strong>Max uses</strong> (for example 30) and <strong>Expires in</strong> (for example 7 days), then press <strong>Create invite link</strong>.',
        'Press <strong>Copy</strong> and paste it into the class chat. Anyone who opens the link can join the workspace.',
        'The link is shown <strong>only once</strong>, so copy it right away. Anyone who has it can get in, so do not post it in public.',
        'In the <strong>Pending invitations</strong> table below, press <strong>Revoke</strong> to close the link once everyone is in.',
      ]],
      ['Four workspace roles', [
        'Open the workspace’s <strong>Members</strong> tab.',
        '<strong>Owner</strong>: the creator, who can do everything, including delete the workspace. <strong>Admin</strong>: manages members and every project. <strong>Member</strong>: works in the projects shared with them. <strong>Guest</strong>: sees only the projects they were added to (lecturers, clients).',
        'The <strong>AI agents</strong> section below lists AI assistants that are team members too (episode 11). At the end of the page is <strong>Transfer ownership</strong>, for when the team lead changes.',
      ]],
      ['Project roles and labels', [
        'Go to <strong>Project settings</strong> → <strong>Members</strong>. Every project has its own set of keys.',
        'Five project roles: <strong>Admin</strong> (configures everything), <strong>Member</strong> (creates, edits and moves issues), <strong>Viewer</strong> (read only), <strong>Lecturer</strong> (reads, comments and approves, but does not create issues), <strong>Client</strong> (sees only the client portal, episode 10).',
        'To change a role, click the role in the last column of that person’s row and choose another.',
        'Also in Project settings, <strong>Labels</strong> lets you add labels, pick colours and rename them for the whole team.',
      ]],
      ['A public link for your lecturer', [
        'This is the step missing from the Getting started strip in episode 1. Go to <strong>Project settings</strong> → <strong>Public links</strong>. People outside can view the project read-only, without an account.',
        'Press <strong>Create link</strong>, give it a label (for example "Lecturer review") and tick what to share: Board, Backlog, Reports, Tests.',
        'Choose how long it lasts (30 days by default), press <strong>Create link</strong> and send it to your lecturer.',
        'Comments, attachments and members’ emails are <strong>never</strong> shared through this link. Revoke it when you no longer need it.',
      ]],
    ],
    meo: [
      'Someone clicks the link and has to sign in first: they do not have a cuongthai.com account yet. After signing up, they click the link again and they are in.',
      'You cannot change a role: check that you are an <strong>Admin</strong> of that project.',
    ],
    lam: [
      'Create an invite link with 10 uses that expires after 3 days and send it to a teammate.',
      'Once they are in, open Project settings, change their role to Viewer, then back to Member.',
      'Add a new label called <code>needs-design</code> in any colour you like.',
    ],
    tomTat: [
      'Invite people one by one by email, or create an invite link with a limit and an expiry date for a whole class.',
      'A workspace has four roles: Owner, Admin, Member, Guest.',
      'A project has five roles: Admin, Member, Viewer, Lecturer, Client.',
      'Labels live in Project settings. The read-only public link is for lecturers; remember to revoke it afterwards.',
    ],
    tiep: 'planning for the whole team: Backlog, Sprint, Timeline and the issue list.',
  },
  6: {
    mo: 'You have the people. Now it is time to plan: what comes first, which stretch it belongs to, and when it will be done.',
    hoc: [
      'What a Backlog and a Sprint are (the Scrum way of working)',
      'Reading the Backlog page and filtering by epic',
      'Creating issues and dragging them into a sprint, then starting and completing a sprint',
      'Reading the Timeline: bars, dependency arrows, the critical path, schedule conflicts',
      'Filtering the issue list with JQL and exporting to CSV, Excel or PDF',
    ],
    y: [
      'If a ten-week project has only one deadline at the end, the team starts panicking in week nine. Software companies cut time into smaller pieces with a method called <strong>Scrum</strong>. All the work goes into a store called the <strong>Backlog</strong>. Every 1–2 weeks the team takes a little out and finishes it. Each of those stretches is a <strong>Sprint</strong>. At the end you look at what got done and take the next batch. Ten weeks become five short stretches, each with something to show.',
    ],
    buoc: [
      ['Read the Backlog page', [
        'Open <strong>Backlog</strong> in the sidebar. From top to bottom the page lists the sprints, then the Backlog itself.',
        'The active sprint shows its dates, the number of issues and the total points. The small line under its name is the <strong>sprint goal</strong>: what users will be able to do once this stretch is finished.',
        'Sprints that are planned but not started come next. Last is the Backlog: work that is not in any sprint yet.',
        'The left column lists the <strong>Epics</strong> with progress bars. Click one to see only its issues, or <strong>All issues</strong> to see everything again.',
      ]],
      ['Create an issue and drag it into a sprint', [
        'At the bottom of the Backlog press <strong>Create issue</strong>, type a title and press Enter. The new issue is in the Backlog.',
        'Grab it, drag it up to the sprint you want (Sprint 3, say) and let go. Planning is exactly this: moving work from the store into a stretch.',
      ]],
      ['Start and complete a sprint', [
        'To the right of the sprint’s name is <strong>Start sprint</strong>. It is greyed out while another sprint is running, because only one runs at a time.',
        'When you can press it, it asks for a start date, an end date and a goal before it begins.',
        'The active sprint has <strong>Complete sprint</strong>. The dialog has already counted what is done and what is not.',
        'Unfinished issues are not lost: move them to the next sprint or back to the Backlog (unfinished sub-tasks go with them).',
      ]],
      ['Timeline', [
        'Open <strong>Timeline</strong> (a Gantt chart): each issue is a bar from its start date to its due date, grouped by epic.',
        'Switch between Day · Week · Month · Quarter.',
        'The small arrows are the <strong>blocking links</strong> from episode 3: NHOM-14 first, then NHOM-15, then NHOM-16.',
        'An orange outline marks the <strong>critical path</strong>: the chain of work where one day late makes the whole project one day late.',
        'The red <strong>schedule conflict</strong> button warns you that an issue is planned to start before the one blocking it is finished. Click it to see where, and move the dates.',
      ]],
      ['Issue list, JQL and Export', [
        'The <strong>Issues</strong> page shows every issue in the project as a spreadsheet (status, priority, assignee, points, due date).',
        'Press <strong>JQL</strong> (a Jira-style query language) and write a condition like a sentence, for example <code>assignee = currentUser() AND status != Done</code>: assigned to me and not done. Press Enter.',
        '<strong>Export</strong> saves exactly the list you have filtered as CSV (for other tools), Excel (with every field) or PDF (to print or hand in).',
      ]],
    ],
    meo: [
      'An issue is missing from the Timeline: it has no start date or due date yet. Open it, set the dates and it appears.',
      'Copy JQL character by character, including the round brackets after <code>currentUser</code>.',
    ],
    lam: [
      'Go to the Backlog and create five issues for your team’s work.',
      'Drag three of them into the first sprint, press <strong>Start sprint</strong>, choose two weeks and write a one-sentence goal.',
      'Open the Issues page, turn on JQL, write the filter for "my unfinished work", then try exporting it to Excel.',
    ],
    tomTat: [
      'The Backlog is the store of all work. A Sprint is a 1–2 week stretch with a clear goal.',
      'Planning means creating issues in the store and dragging them into a sprint. Start it, complete it, and unfinished work moves on to the next.',
      'The Timeline draws issues by date: arrows are blocking links, an orange outline is the critical path.',
      'The Issues page filters with JQL and exports CSV, Excel and PDF.',
    ],
    tiep: 'Docs with templates and approvals, diagrams drawn by AI, scheduling meetings and turning minutes into issues.',
  },
  7: {
    mo: 'Today is about the team’s paperwork: writing documents, drawing diagrams, and running meetings that end with work people can actually do.',
    hoc: [
      'Creating Docs pages from templates (SRS, FPT Reports 1–7, SWR302 templates…)',
      'Requesting approval, reading version history, exporting to Word/PDF/Markdown',
      'Drawing ERDs and flowcharts with Mermaid, using <strong>AI draw</strong>, importing draw.io/Excalidraw',
      'Scheduling a meeting with a video link and an <code>.ics</code> calendar file',
      'Turning meeting minutes into issues',
    ],
    y: [
      'It is the week Report 3 is due. There is a Word file called "SRS final, really final", the ERD lives on one person’s laptop (when they are ill nobody can edit it), and after a long meeting nobody remembers who agreed to do what. Every CT Work project has three places for this: <strong>Docs</strong>, <strong>Diagrams</strong> and <strong>Meetings</strong>. All three connect back to issues: minutes create issues, documents link to issues, and finished documents go out for approval.',
    ],
    buoc: [
      ['A new page from a template', [
        'Open <strong>Docs</strong> and press <strong>＋</strong> next to the page filter.',
        'In <strong>New page</strong>, 50 built-in templates are on the left and a preview is on the right.',
        'The list starts with the seven Capstone reports in FPT’s format (Report 1 → Report 7). Report 3 is the software requirements specification (SRS). Its template already explains the purpose, how to write it, and has a table of changes.',
        'Further down are the SWR302 templates (after Wiegers’ book) and templates for client projects, such as an intake form and a non-disclosure agreement.',
        'Press <strong>Use template</strong> and you have a new page in the right format.',
      ]],
      ['Request approval and export', [
        'The <strong>Draft</strong> chip next to the title means nobody has approved the page. When it is ready, press <strong>Request approval</strong> and choose the approvers (your lecturer, a teammate).',
        '<strong>One after another</strong>: the next person is asked only after the previous one has approved. <strong>All at once</strong>: everyone approves in parallel. You can add a deadline and a note.',
        'The rules are strict: nobody can approve on someone else’s behalf, not even an admin, and a single rejection rejects the whole request. A client cannot be an approver while the page is Internal.',
        'If somebody edits the page after approval, CT Work keeps the signatures but flags that the content has changed, so the team can ask for approval again.',
        '<strong>History</strong> keeps every version (compare, restore). The <strong>⋯</strong> menu exports to Word, PDF or Markdown for your school’s submission system.',
      ]],
      ['Diagrams written as text', [
        'Open <strong>Diagrams</strong>. An ERD (how the data tables relate) is written in <strong>Mermaid</strong>: code on the left, picture on the right. Change one line and the picture redraws at once.',
        'The line <strong>Syntax OK</strong> in the bottom corner tells you straight away when you make a typing mistake.',
        '<strong>AI draw</strong> builds a diagram from your team’s data (use cases, screens, rules), a Sequence diagram for example. The result is only a <strong>proposal</strong>: somebody has to press <strong>Accept</strong> before it goes into a report, and anything the AI had to guess is marked as an assumption.',
        'Already drawn it in draw.io or Excalidraw? Press <strong>Import</strong> and choose the file. It is read right there in CT Work and sent nowhere.',
      ]],
      ['Schedule a meeting', [
        'Open <strong>Meetings</strong> and press <strong>Schedule meeting</strong> at the top right.',
        'Type a title and choose the kind of meeting, start time, length and timezone.',
        '<strong>Video link</strong> takes a Google Meet, Zoom or Teams link. If you have none, press <strong>Create link</strong> for a free Jitsi room that needs no account.',
        '<strong>Agenda template</strong> fills in the topics with timings and a frame for the minutes. Tick the people to invite.',
        'The last box sends an email invitation with an <code>.ics</code> file. Opening it puts the meeting into a Google or Outlook calendar. Press <strong>Schedule</strong>.',
      ]],
      ['From minutes to issues', [
        'Open a meeting that has taken place: <strong>Agenda</strong> (what to discuss), <strong>Minutes</strong> (what was done, what is stuck) and <strong>Decisions</strong> (what the team settled).',
        'Under <strong>Action items</strong> each line has a description, a person and a due date.',
        '<strong>Suggest from minutes</strong>: AI reads the minutes and proposes more items. Nothing is saved until you choose it.',
        'Press <strong>Create issues</strong> and the lines become issues on the Board, each with a person and a date.',
        '<strong>Recording</strong>: everyone has to agree first, and the audio is deleted after 30 days. With a transcript, <strong>Draft minutes with AI</strong> writes a first version. Every decision must quote something that was really said, and it only counts once the organizer approves it.',
      ]],
    ],
    meo: [
      'For a new diagram, press <strong>New</strong> at the top of the Diagrams page. The first line of an ERD is <code>erDiagram</code>.',
      'For each table, write its name and open a curly bracket, then one line per column with its type and name. The lines between tables go at the top.',
      'Issues created from minutes show up on the Board straight away.',
    ],
    lam: [
      'Create a Docs page from the Report 3 template, press <strong>Request approval</strong> and choose a teammate as the approver.',
      'Open Diagrams, write a Mermaid ERD with two tables, Student and Class, then change a line and watch the picture follow.',
      'Schedule a meeting, press <strong>Create link</strong> to get a Jitsi room, then add two action items and press <strong>Create issues</strong>.',
    ],
    tomTat: [
      'Docs has 50 templates: FPT Reports 1–7, SWR302 templates and templates for client projects.',
      'When a page is ready, request approval (one after another or all at once). Every version is kept, and you can export to Word or PDF.',
      'Diagrams are written in Mermaid, so changing the text changes the picture. AI draw only proposes. Old draw.io drawings can be imported.',
      'Meetings come with a Jitsi room and a calendar file. Record minutes and decisions, then turn action items into issues.',
    ],
    tiep: 'the team lead’s reports: burndown, a weekly report written by AI, and who contributed what.',
  },
  8: {
    mo: 'Today you read the numbers: is the team on schedule, who is doing how much, and who has too much on their plate.',
    hoc: [
      'Reading the <strong>Burndown</strong> and <strong>Velocity</strong> charts',
      'Using the Health, Burndown, Velocity and Sprint report tabs, and running a retro',
      'Generating a weekly report with AI and checking Facts used',
      'Reading Contributions and Workload the right way',
      'The Team overview and Submissions pages',
    ],
    y: [
      'In week six your lecturer asks "will you be ready for the demo?" and you answer from a feeling. At grading time a teammate complains "I did the most and we all got the same mark". Both need the same thing: <strong>real numbers</strong> instead of feelings.',
      'A <strong>Burndown</strong> chart shows how many points of work are left on each day of the sprint. The straight diagonal is the ideal line, reaching 0 on the last day. If the real line is <strong>above</strong> the ideal one the team is behind; below it, the team is ahead.',
      '<strong>Velocity</strong> is how many points the team finishes per sprint. Know it, and next time you take on what the team can really carry.',
    ],
    buoc: [
      ['Health, Burndown, Velocity', [
        'Open <strong>Reports</strong> in the Insights group. In the <strong>Health</strong> tab a red strip warns you when the sprint is at risk (points needed per day against points actually done).',
        'Four counters: overdue work, work due within 3 days, work stuck for more than 5 days, and urgent work nobody has taken. At the bottom is each person’s load, with anyone above 1.6 times the team average highlighted.',
        'The <strong>Burndown</strong> tab: boxes for committed / done / days left. The dashed line is the ideal, the purple line is the work really left.',
        'The <strong>Velocity</strong> tab: how many points each sprint committed to and finished.',
        'The <strong>Sprint report</strong> tab: issues finished, not finished, added halfway and taken out. At the end is <strong>Generate retro</strong>, the look back after each sprint: paste in the team’s comments and AI sorts them into what went well, what did not, and what to do.',
      ]],
      ['A weekly report written by AI', [
        'Open the <strong>Weekly report</strong> tab and choose the reader: Lecturer, Client or Team. Choose English or Vietnamese.',
        'The numbers come from the project’s data and AI only writes the words. Each report uses one AI credit. Press <strong>Generate</strong> (it takes about 10 seconds).',
        'The report covers the period, a summary, finished work with names, sprint risks, and a warning if work is spread unevenly.',
        '<strong>Copy</strong> it into an email to your lecturer, or <strong>Download</strong> it as Markdown. At the end, <strong>Facts used</strong> lets you check that AI made no number up.',
      ]],
      ['Each person’s contributions', [
        'The <strong>Contributions</strong> tab answers "who did how much". The note at the top matters: the counts show <strong>activity</strong>, not quality or effort. Use them to start a conversation, never on their own to give marks.',
        'A row of numbers for 30 days: issues finished, share on time, hours logged, messages exchanged, documents and tests.',
        'The table per person: issues done, points, on time, overdue, hours, comments, reviews, meetings. AI assistants have their own rows at the bottom and are not added to the team’s total.',
        '<strong>Excel</strong> and <strong>PDF summary</strong> are there for when your lecturer asks.',
      ]],
      ['Workload', [
        '<strong>Workload</strong> lives at workspace level and gathers work from every project.',
        'It is a grid of people × weeks. Each cell is the hours assigned against capacity (8 hours a day = 40 hours a week by default). A red cell is overloaded (for example 80 hours = 200%).',
        'Click a cell to see which issues add up to that number, then hand some to someone who has room. The <strong>People vs Agents</strong> tab compares human work with AI agent work (episode 11).',
      ]],
      ['Team overview and Submissions', [
        '<strong>Team overview</strong> gathers everything a team lead should watch: the <strong>Watch</strong> strip (overdue issues, a slow sprint, missing documents, members who need attention), the <strong>Who is doing what</strong> table, upcoming meetings, missing FPT documents, and work that is stuck, waiting for review or late.',
        '<strong>Submissions</strong> gathers each person’s deliverables (handed in, late). <strong>Download all</strong> fetches every file at once, and <strong>Export CSV</strong> gives you the list with due dates.',
      ]],
    ],
    meo: [
      'The burndown only has data once the sprint has started, and it only counts issues with story points.',
      'A weekly report uses one AI credit every time. Read it properly before you generate another.',
      'If somebody is overloaded, talk to them first. Then share the work out again on the Board.',
    ],
    lam: [
      'Open your project’s Reports, read the Burndown tab and say whether the real line is above or below the ideal one.',
      'Generate a weekly report for a Lecturer, in English, then open Facts used and check it.',
      'Open Contributions and Workload and find out who has the most work this week.',
    ],
    tomTat: [
      'Health tells you whether the sprint is at risk. Burndown compares the work left with the ideal line.',
      'Velocity is the points finished per sprint. Use it to take on the right amount.',
      'The weekly report is written by AI from real numbers and always comes with Facts used.',
      'Contributions and Workload show who does how much and who is overloaded. They start a conversation; they do not give marks.',
    ],
    tiep: 'switching to the lecturer’s chair: creating a class, taking attendance by QR code, setting and marking work, and building quizzes.',
  },
  9: {
    mo: 'Today you change seats and become the lecturer: create a class, take attendance by QR code, set work, mark it and build quizzes. Students can try it too, because anyone can create a trial class.',
    hoc: [
      'How a class connects to each team’s project',
      'Creating a class, sharing the class code and using the Stream',
      'Setting assignments with a due date, a rubric and a late penalty, then marking and returning them',
      'Opening attendance by QR code or 6-digit code',
      'A weighted gradebook, self-marking quizzes and the Teaching hub',
    ],
    y: [
      'An SWP391 class has forty students in seven teams. Every team has its own chat group, attendance is a sheet of paper passed round, work arrives by email and marks sit in a separate Excel file. To find out which team is behind, you have to open everything. <strong>Classes</strong> brings it all together in the style of Google Classroom, connected directly to each team’s project.',
      'The lecturer creates a class and gets an <strong>8-character class code</strong>. Students type it in (or open an invite link), then start a team or join one. Each team gets its own CT Work project from the course template. The lecturer is automatically a <strong>Teacher</strong> in every team’s project and can see its board, reports and contributions. A class has five tabs: Stream, Classwork, People, Grades, Calendar.',
    ],
    buoc: [
      ['The Classes page and the Stream', [
        'Open <strong>Classes</strong> in the sidebar. <strong>Join a class</strong> at the top is where students type a code. Below it are the classes you teach.',
        'Open a class: <strong>Class code</strong> is on the left with a copy button to send to students, and below it is <strong>Upcoming</strong> (the next session, the nearest due date).',
        'In the middle is the <strong>Stream</strong>. Pin announcements to the top. Every time you set work, the Stream posts a line by itself. A switch on the left turns student comments on or off.',
      ]],
      ['Create a class', [
        'Press <strong>Create class</strong> at the top.',
        'Choose the course (for example SWP391), then type the class group (for example SE1840) and the term (for example FA26). Both are required. The class name is optional.',
        '<strong>I am the lecturer of this class</strong> is already ticked. If you are setting it up for somebody else, untick it and enter the lecturer’s email.',
        'The last row: the maximum team size, how many days the class code stays valid, and the first day of week 1. Press <strong>Create</strong>.',
      ]],
      ['Set and mark an assignment', [
        '<strong>Classwork</strong> has three parts: Assignments, Quizzes and Materials (slides, syllabus, links, grouped by week or topic).',
        'An assignment has a due date, a scale, individual or team work, and a late penalty (for example 10% per day). The instructions say what to hand in and that it is marked by a <strong>rubric</strong> (a table of marking criteria).',
        '<strong>Student work</strong>: filter handed in / not handed in / late, mark each criterion, and the total adds up by itself. Students see nothing until you <strong>return the work</strong>.',
        'Team work is marked once for the whole team, and you can still adjust individual members’ marks.',
      ]],
      ['Attendance by QR code', [
        'The <strong>Calendar</strong> tab holds the sessions (weekly or one-off, exportable as an <code>.ics</code> file). When it is time, press <strong>Check in</strong> on the session’s row.',
        'The rules: each student checks in once, and five wrong codes lock them out for 10 minutes. That stops people checking in for each other.',
        'Choose how long it stays open (for example 5 minutes) and press <strong>Start check-in</strong>. A QR code and a 6-digit code appear with a countdown. Put them on the projector, and students scan the code or type the digits.',
        'The table fills in name by name, and anyone who checks in after the start time is marked late. When time is up, press <strong>Mark the rest absent</strong>. The Attendance tab sums up the whole term, flags anyone over the absence limit and exports to Excel.',
      ]],
      ['The gradebook', [
        'The <strong>Grades</strong> tab: every assignment and quiz is a column, and Total adds up by itself.',
        'Marks in italics are drafts. Students only see them once you return the work.',
        '<strong>Weights</strong> calculates marks by percentage (for example labs 30%, project 70%). <strong>Import and export Excel</strong> to bring in old marks or hand them to the academic office.',
      ]],
      ['Self-marking quizzes', [
        'In Classwork, open or create a quiz (a short multiple-choice test the system marks for you).',
        'Questions come from the class’s <strong>Question bank</strong>, in five types: one answer, several answers, true or false, short answer, matching. Import them from Excel or from Moodle’s Aiken/GIFT formats. AI can draft questions, but a person has to approve them.',
        '<strong>Draw at random</strong> gives every student a different set. The Settings column holds the opening time, closing time, time limit, number of attempts, and when answers are shown.',
        'The clock runs on the server, so nobody can cheat on time. Every time a student switches to another tab, it is recorded for you.',
      ]],
      ['The Teaching hub', [
        'Open <strong>Teaching</strong> in the sidebar: every team you supervise, in every class and workspace, in one table.',
        'A row of numbers: teams to worry about, to watch, doing fine, overdue issues, and questions waiting for your answer. Each team is one row with a health colour.',
        '<strong>Export Excel</strong>, <strong>Export PDF</strong> and <strong>AI summary</strong> help you prepare for a department meeting. The <strong>Rubrics</strong> tab has templates that follow course rules (SWP391 by iteration and for the defence, SEP490). Press <strong>Use template</strong> and edit it.',
      ]],
    ],
    meo: [
      'Students join on the Classes page → <strong>Join a class</strong>: type the 8-character code and press <strong>Continue</strong>.',
      'The late penalty is in the Create assignment dialog: tick <strong>Accept late work</strong>, then set the percentage lost per day.',
      'The <strong>Check in</strong> button is right on the session’s row in the Calendar tab.',
    ],
    lam: [
      'Create a trial class, copy the class code, and ask a friend to join with it and start a team.',
      'Set a team assignment with a due date that accepts late work at 10% off per day.',
      'Create a session, press <strong>Check in</strong>, and ask your friend to scan the QR code with a phone.',
    ],
    tomTat: [
      'A class has an 8-character code. Students join and form teams, and each team is a CT Work project.',
      'Assignments have a due date, a late penalty and a rubric, and marks stay hidden until you return the work.',
      'Attendance by QR code or 6-digit code, with protection against checking in for others, exportable to Excel.',
      'The gradebook adds up by itself and supports weights. Quizzes mark themselves, with a question bank and a server clock. The Teaching hub puts every team in one table.',
    ],
    tiep: 'working for a client: sharing issues, the client portal, and seeing the project through the client’s eyes.',
  },
  10: {
    mo: 'Your team has taken on a project for a real client. Where do they follow progress, and what can they see? This episode answers with the <strong>client portal</strong>.',
    hoc: [
      'The two doors of a project: an inner one for the team, an outer one for the client',
      'The Kanban board of the Client project template, and shared issues (the eye)',
      'Preview as client: checking that the client sees exactly the right things',
      'Inviting the client and requesting UAT sign-off',
      'Internal documents and documents for the client',
    ],
    y: [
      'You are building a website for a café. The owner messages every day to ask how it is going, you send screenshots, and one day you accidentally send an internal note as well: "this client keeps changing their mind, fix the scope early". CT Work solves this with a separate portal. Clients look for themselves and see only what the team allows.',
      'The <strong>Client portal</strong> is a tidy page made just for the client. The inner door (the team) shows every issue, comment, logged hour and report. The outer door (the client) shows only shared issues, documents for the client, requests waiting for their approval, and the meeting schedule. In a project with a client, comments are <strong>internal notes</strong> by default. To let the client read one, choose <strong>Reply to client</strong>. And this is more than hiding things on screen: <strong>the server refuses</strong>, so a client has no way to reach an issue you have not shared.',
    ],
    buoc: [
      ['The Kanban board of a client project', [
        'Create a project from the <strong>Client project</strong> template. It turns on the client portal, approvals and meetings (the <strong>Studio</strong> group at the end of the sidebar).',
        'The board is Kanban: cards flow from left to right, with no sprints. Four columns: Backlog, Selected, In progress, Done.',
        'An <strong>eye</strong> icon next to the issue key means the issue is shared with the client. The label <code>from-client</code> means the client sent the request from their portal.',
      ]],
      ['Preview as client', [
        'Open <strong>Client portal</strong> and press <strong>Preview as client</strong>. A yellow strip at the top makes it clear: this is view only, and you are not signed in as anyone else.',
        'The <strong>Overview</strong> tab: overall progress, open and finished work, upcoming milestones.',
        'The <strong>Requests</strong> tab: shared issues with their status. Those the client sent themselves say "from you".',
        'The <strong>Approvals</strong> tab is where requests for the client’s signature appear (phases, documents, sign-off). The <strong>Documents</strong> and <strong>Meetings</strong> tabs hold only what is meant for the client.',
        'Check once more: no internal notes, no logged hours, no team sprints.',
      ]],
      ['Invite the client and request sign-off', [
        'In the team’s view, the <strong>Client</strong> box is above the portal. Type the client’s email and press <strong>Invite client</strong>. They join as a Guest and go straight to the portal.',
        'What is visible: only shared issues, replies marked Reply to client, and documents set to <strong>Team and client</strong> appear in the portal.',
        '<strong>Request UAT sign-off</strong> (User Acceptance Testing: the client tries it and signs that it passes). Set a title, the test environment (for example Staging) and the build number, tick the issues to accept, attach documents and press <strong>Send to client</strong>.',
        'Invite the client first: sign-off needs at least one client approver.',
      ]],
      ['Documents: for the client or internal', [
        'Open the project’s <strong>Docs</strong>. A page with the yellow strip <strong>Visible to client</strong>, and <strong>Who can see it</strong> set to Team and client, is one the client can read.',
        'A page marked <strong>Internal</strong>, with Who can see it set to the project team, is completely invisible to the client.',
        'To open an internal page to the client, press <strong>Share with client</strong> right under its title.',
      ]],
    ],
    meo: [
      'Costs, opinions about the client, anything still unsettled: keep it on an internal page.',
      'The Client project template is right there when you choose a project type after pressing New project.',
      'An issue that was shared successfully has the eye icon. For a Docs page, change <strong>Who can see it</strong> on the right.',
      'An issue is missing from the client portal: almost certainly you have not shared it yet.',
    ],
    lam: [
      'Create a project from the Client project template and add three issues.',
      'Open an issue and press <strong>Share with client</strong>. Write one internal Docs page and one for the client.',
      'Go to Client portal, press <strong>Preview as client</strong>, and check that the client sees exactly what you want.',
    ],
    tomTat: [
      'The client portal is the client’s own door, and the server blocks everything you have not shared.',
      'An issue with an eye is one the client can see. Comments are internal notes by default; choose Reply to client if the client should read one.',
      'Preview as client to check for yourself, invite the client by email, and request UAT sign-off when a batch of work is done.',
      'For documents, choose the team only or Team and client.',
    ],
    tiep: 'the advanced part: the AI assistant, AI agents as teammates, and connecting CT Work to GitHub, Slack and calendars.',
  },
  11: {
    mo: 'The advanced part: bring AI into the team. Ask AI about the project, hand issues to an AI agent, then connect CT Work to GitHub, chat channels, Notion and Slack.',
    hoc: [
      'Asking AI about the project with <code>⌘J</code> / <code>Ctrl+J</code>',
      'AI agents as teammates: what they can do and what they can NOT',
      'Filtering the board by People / Agents and reading the People vs Agents report',
      'Connecting GitHub through a webhook and issue keys, and sending notifications to Discord, Slack and Google Chat',
      'Microsoft 365 &amp; Google, Notion and Slack',
    ],
    y: [
      'At the end of a sprint the team lead wants to know right now what is at risk. Finding out means opening every issue, checking dates and people and adding up points, which takes all evening. Meanwhile the issue for writing test cases sits there because nobody has time. This episode brings two helpers: an <strong>AI assistant</strong> that reads the project for you, and an <strong>AI teammate</strong> that picks up issues and does them.',
      'The map has four pieces: (1) Ask AI, (2) AI agents, (3) the People vs Agents report, (4) integrations.',
    ],
    buoc: [
      ['Ask AI about the project', [
        'On the Board, press <strong>Ask AI</strong> in the sidebar, or press <code>⌘J</code> (Windows: <code>Ctrl+J</code>).',
        'The <strong>AI assistant</strong> opens on the right with suggested questions (what to do next, whether the sprint is on track, who is overloaded), ready-made jobs (write a user story, draft test cases) and project tools (practise your defence, check requirements before handing in).',
        'Type a question, for example "What is at risk in Sprint 2? Answer in three short points", and press Enter (it takes ten seconds or so).',
        'AI only <strong>proposes</strong>. Nothing changes until a person presses <strong>Apply</strong>. Never paste a password here.',
      ]],
      ['AI agents as teammates', [
        'Open <strong>AI agents</strong> at workspace level. An AI agent is a member of the team: it takes issues, comments, logs time and reports its cost.',
        'An agent signs in with its own <strong>token</strong> (a long secret key), never with a password. Every agent has an owner who is responsible for it.',
        'An agent may <strong>not</strong> approve, delete, change settings, touch money or talk to clients. When an agent presses Done, the issue only moves to <strong>Review</strong> and waits for a person.',
        '<strong>Built-in agents</strong> are AI teammates that run inside CT Work. Assign an issue and they do it, with nothing to install and a cost limit per run.',
        'An agent’s page has In progress, Tokens, Webhooks and Inbox (the issues assigned to it). When you create a token it is shown <strong>only once</strong>, with the command that connects an AI tool such as Claude Code, Cursor or Gemini CLI. They talk to CT Work through <strong>MCP</strong> (a common standard that lets AI tools use another app’s data). Guard a token as you would a password.',
      ]],
      ['Filter People and Agents, read the report', [
        'The Board’s filter bar has three buttons: <strong>All · People · Agents</strong>. An agent’s avatar always has a small robot in the corner.',
        '<strong>Reports</strong> → the <strong>People vs Agents</strong> tab: issues agents resolved, the share people sent back, the cost of agents, the cost per point, a table of agents and a table of people (hours logged, issues resolved).',
        'Agent cost is an <strong>estimate reported by the agent itself</strong>. Treat it as a self-report, not a measurement.',
      ]],
      ['GitHub, chat channels, Microsoft and Google', [
        'Open <strong>Project settings</strong> → <strong>Automation &amp; integrations</strong> → <strong>GitHub</strong>. CT Work connects to a repo through a <strong>webhook</strong> (an address GitHub calls when something changes). No app to install and no personal token.',
        'Press <strong>Connect GitHub</strong>. CT Work creates a webhook address and a secret for you to paste into the repo’s settings.',
        'From then on, just mention an issue key (such as <code>NHOM-12</code>) in a branch name, a commit message or a pull request title. It all shows up in the issue’s <strong>Development</strong> panel.',
        '<strong>Chat notifications</strong> sends new issues, assignments, finished work and comments to Discord, Slack or Google Chat (Zalo is not supported yet; Discord is the easiest for a student team).',
        '<strong>Microsoft 365 &amp; Google</strong>: export the issue list to Excel on OneDrive or to Google Sheets (one way). For Outlook or Google calendar sync, each person connects under <strong>My connections</strong> once an admin has turned it on.',
      ]],
      ['Notion and Slack', [
        '<strong>Notion &amp; Slack</strong> is in the Work group. In the Notion tab you can import Notion pages into Docs, export Docs pages to Notion, and import a Notion database as issues (with a preview; importing again never creates duplicates).',
        'In the Slack tab, add the CT Work app to your team’s Slack workspace. In a connected channel, type <code>/ctwork new</code> to send a proposal to <strong>Intake</strong> for the team to consider.',
      ]],
    ],
    meo: [
      'Cannot see Ask AI? Look for the sparkle icon in the Board’s top bar.',
      'AI’s answers can be wrong. Always open the issue and check before you act on one.',
      'Nothing shows up from GitHub: check the webhook in the repo’s settings, and make sure the issue key is spelled correctly.',
    ],
    lam: [
      'Open your team’s Board, press <code>⌘J</code> / <code>Ctrl+J</code>, ask AI "what is our team at risk of?", then check each point on the board yourself.',
      'Go to AI agents, read carefully what an agent may not do, then filter the board by Agents and see whether any issues are there.',
      'If your team has a GitHub repo, name a branch with an issue key (for example <code>feature/NHOM-12</code>) and look at that issue’s Development panel.',
    ],
    tomTat: [
      'Ask AI with <code>⌘J</code>: the assistant reads the project and only proposes. You are the one who presses Apply.',
      'An AI agent is a teammate that signs in with a token, cannot approve or delete, and whose finished work still goes through Review.',
      'Filter the board by People or Agents. The agent cost in the report is only self-reported.',
      'Connect GitHub with a webhook and issue keys, push notifications to Discord or Slack, and bring Notion into Docs.',
    ],
    tiep: 'the last episode: CT Work in the desktop app and on your phone, and the shortcuts worth knowing.',
  },
  12: {
    mo: 'The last episode of the series, and an easy one you will use every day: installing the CT Work desktop app, using it on your phone, and a few shortcuts to speed you up.',
    hoc: [
      'Three ways to open CT Work (web, desktop app, phone), all sharing the same data',
      'Downloading the right app for your machine',
      'Using the desktop app: sync, notifications, automatic updates',
      'Using CT Work on a phone and adding it to the home screen',
      'The shortcuts you will use most',
    ],
    y: [
      'Your team’s Board is lost among thirty browser tabs, and when somebody assigns you work the tab is asleep, so you never notice. That is why CT Work opens in three ways: the <strong>web</strong> (cuongthai.com → CT Work), the <strong>desktop app</strong> (macOS, Windows, Linux) and the <strong>phone browser</strong> (nothing to install). All three share one account and one set of data: drag a card in the app and your teammate sees it on their phone right away.',
    ],
    buoc: [
      ['Download the app', [
        'Press <strong>Get the CT Work app</strong> at the bottom of the sidebar, or open <a href="https://cuongthai.com/download/ct-work" target="_blank" rel="noopener">cuongthai.com/download/ct-work</a>.',
        'The big Download button in the middle guesses which machine you are on. <strong>Other platforms</strong> lists the rest: Mac Apple Silicon, Mac Intel, Windows and two Linux builds.',
        'Why a separate app: it is only CT Work (it opens straight to the board), syncs live with the web and the CuongThai app, uses your system’s notifications when you are assigned, mentioned or close to a due date (even in the background), updates itself, installs alongside the CuongThai app, and signs in securely.',
      ]],
      ['Use the desktop app', [
        'After you install it and sign in, the app opens straight to your team’s board. Everything is the same as on the web (sidebar, columns, filters, Ask AI), so there is nothing new to learn.',
        'Click a card to open its details on the right. Close it and you are back on the same board.',
        'At the bottom left, <strong>Online</strong> and <strong>Synced</strong> mean your changes have reached the server.',
        'When there is a new version the app downloads it quietly. Restart and you are on the latest.',
      ]],
      ['On your phone', [
        'Open a browser, go to cuongthai.com and open CT Work. The Board fits a tall screen: swipe sideways to see the columns. Cards still show the key, due date and waiting chip.',
        'The sidebar is tucked behind the three-line button at the top left.',
        'Tap a card for its details: change the status, read sub-tasks and comment right from your phone.',
        'To use it like an app, press your browser’s <strong>Share</strong> button → <strong>Add to Home Screen</strong>. (The iPhone/iPad app has its own CT Work tab, currently in testing.)',
      ]],
      ['Shortcuts worth knowing', [
        'On the board, press <code>C</code> to open <strong>Create issue</strong> and <code>Esc</code> to close it.',
        '<code>⌘\\</code> (Windows: <code>Ctrl+\\</code>) hides and shows the sidebar.',
        '<code>?</code> opens Help at the article for the page you are on.',
        '<code>/</code> searches the board, <code>⌘K</code> jumps anywhere, <code>⌘J</code> asks AI. For the full list, see the <strong>Keyboard shortcuts</strong> article in Help (type "shortcuts" in its search box).',
      ]],
    ],
    meo: [
      'Not sure which chip your Mac has? Click the apple → <strong>About This Mac</strong>. M1 to M4 are Apple Silicon.',
      'Single-letter shortcuts do not work while you are typing in a box. Click outside, on the board, first.',
      'On Windows, wherever you see <code>⌘</code> (Command), use <code>Ctrl</code>.',
    ],
    lam: [
      'Download the CT Work app for your machine, sign in and open your team’s board.',
      'On your phone, open CT Work in the browser and add it to the home screen.',
      'On the board, try these in one go: <code>C</code> to create an issue, <code>Esc</code>, <code>⌘\\</code>, then <code>?</code>.',
    ],
    tomTat: [
      'CT Work opens in three places (web, desktop app, phone browser) and they all share the same data.',
      'The desktop app is only CT Work, with system notifications and automatic updates.',
      'Shortcuts to remember: <code>C</code> creates an issue, <code>⌘K</code> jumps to a page, <code>⌘J</code> asks AI, <code>?</code> opens Help.',
      'You have finished all 12 episodes: creating a workspace, using the board, working as a team, running a project, AI and integrations. Now install the app and invite your team into a real project of your own.',
    ],
  },
};
