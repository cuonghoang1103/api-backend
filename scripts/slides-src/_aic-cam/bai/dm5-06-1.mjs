export const title = "Repository layout, folder structure, naming conventions & README";
export const pages = [
  ["cover", "A clean checkout should work for a new teammate", "Use one project tree, clear file names and a setup guide that someone else can test."],
  ["memo", "Give each tool a place before the rush", "A predictable layout saves a search during every change.", "Kitchen shift", "Where do we keep the thermometer?", "New cook", "Put a label on the drawer."],
  ["source", "Keep private settings outside the first commit", "Ignore rules help keep new local files out of Git.", ".gitignore · project root", "1,2", ".env\nnode_modules/\ntarget/\n.idea/workspace.xml"],
  ["tree", "One repository keeps the release together", "One tag can identify matching code, data scripts and instructions.", "project/", "1*backend/", "1frontend/", "1database/seed/", "1docs/", "1docker-compose.yml", "1README.md"],
  ["tree", "The interface has its own starting point", "Shared controls and feature pages belong in different places.", "project/", "1backend/", "1*frontend/", "1database/seed/", "1docs/", "1docker-compose.yml", "1README.md"],
  ["tree", "Demo rows need a repeatable source", "Sample data can be rebuilt without copying private records.", "project/", "1backend/", "1frontend/", "1*database/seed/", "1docs/", "1docker-compose.yml", "1README.md"],
  ["split", "A feature folder keeps related edits close", "A booking change is easier to review inside one business area.", "By technical layer", "Inside reservation/", "controllers/Controller", "services/Service", "repositories/Repository"],
  ["sheet", "Each layer has a naming rule", "A shared naming guide makes the next file predictable.", "Place/Example/Rule", "Table/reservation_items/Plural", "JSON/startAt/Lower first", "React/LabCard.tsx/Upper first", "Migration/*V1__init.sql/Two underscores"],
  ["edit", "A single capital letter can break an import", "A file name and its import must match exactly.", "File labCard.tsx with import ./LabCard", "File LabCard.tsx with import ./LabCard", "Check the spelling on a case-sensitive system."],
  ["checklist", "A new reader should be able to start in ten minutes", "A working guide includes a way to check success.", "README.md · setup excerpt", "*List exact tool versions", "*Explain local settings", "*Show startup commands", "Show how to verify the result"],
  ["source", "Inspect the files that Git actually tracks", "A clean working tree can still contain a tracked private file.", "Repository audit · run at the root", "2", "git status\ngit ls-files\nhead -n 12 .editorconfig"],
  ["chat", "Each role checks a different part of setup", "A fresh checkout tests the handoff between roles.", "C1/Agree on the root layout.", "C3/Prepare the server package.", "C4/Add the interface folders.", "C5/Build both from a fresh copy."],
  ["guess", "Why can the server still miss its password?", "Compose reads the local file. Spring Boot starts separately.", "The file loads everywhere.", "The process needs its settings.", "The folder needs a new name."],
  ["sheet", "B is correct because each process gets its own settings", "Compose reading a file does not configure a separate Java process.", "Started by/Input/Next check", "Compose/Local file/Mapping", "Editor/*Run settings/DB_PASSWORD", "Reviewer/README/Repeat setup"],
  ["ticket", "A folder owner gives reviewers a starting point", "A new teammate can test the guide without help.", "Shop project", "Onboarding", "Try the order feature", "Owner/Order team", "Evidence/Clean checkout", "Update/Record the missing step"],
  ["interview", "Why group code by feature?", "I can review one booking change in one folder.", "I expose only the entry points other features need.", "Folders automatically block every unwanted call."],
  ["practice", "Test your first commit as a newcomer", "Prepare safe templates and feature folders.", "Build both applications from a clean copy.", "Check the repository in CT Work."],
  ["recap", "A usable repository survives a change of hands", "Keep one release together.", "Group related files by feature.", "Protect private settings.", "Test the written setup from scratch."]
];
