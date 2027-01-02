export const title = "One-page reference: the same job on three systems";
export const pages = [
  ["cover","Who has port 3000?","Find the right command on a new machine."],
  ["flow","Start with the job","Look for the job in the first column.","Question|Who has the port?","Group|Network","Column|Pick the system"],
  ["terminal","Ask Windows about one port","Read the local port field.","PowerShell","Get-NetTCPConnection -LocalPort 3000","3000",""],
  ["terminal","Ask the same question on a Mac","Check the name and process number.","macOS","    lsof -nP -iTCP:3000","-iTCP:3000",""],
  ["terminal","Find the port in a Linux list","Look for 3000 in the local address.","Linux","    ss -ltnp","-ltnp",""],
  ["records","When the name looks familiar","The same job can need a different tool.","Free space","System|Command|Where to look","Windows|Get-Volume|Volume","Mac|df -h|File system","Linux|df -h|File system"],
  ["terminal","Take the table into the terminal","Keep the reference beside your shell function.","Reference file","tra.tsv","tra.tsv",""],
  ["terminal","How does the function choose a column?","Column 5 is Linux and column 4 is Mac.","Selected code","tra() {\n  local cot=5; [ \"$(uname -s)\" = Darwin ] && cot=4","cot=4",""],
  ["terminal","Which rows match the words?","Match the search words as plain text.","Selected code","grep -iF -- \"$1\" ~/tra.tsv","\"$1\"",""],
  ["terminal","Read the Mac result","The first command asks for memory size.","Selected lines","tra ram\nRAM\n    sysctl -n hw.memsize\n    ps -Amo rss,comm | head","hw.memsize",""],
  ["check","Try it on your own machine","Use a read-only question for practice.","A short search","Choose a job","Search with one word","Read the command before running it"],
  ["terminal","Which Git will the shell use?","Two paths can share one command name.","Selected lines","type -a git\ngit is /opt/homebrew/bin/git\ngit is /usr/bin/git","/usr/bin/git",""],
  ["terminal","Search the manual by topic","Find a manual page without changing a disk.","Selected lines","man -k 'partition' | head -3\nfdisk(8)                 - DOS partition maintenance program\ngpt(8)                   - GUID partition table maintenance utility","partition",""],
  ["question","What will Linux print for RAM?","Predict the first command in the list.","Your turn","tra ram","ram",""],
  ["result","Linux gives a different command","The first match is free -h.","Selected lines","RAM\n    free -h\n    ps -eo rss,comm --sort=-rss | head","free -h",""],
  ["timeline","How did Vy find the answer?","Check the real port before acting.","Vy","Reference","Search by job and system","Read the matching command"],
];
