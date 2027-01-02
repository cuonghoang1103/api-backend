export const title = "Linux with a screen, and what servers use instead";
export const pages = [
  ["cover","Why is the Linux server slow?","Start at a desktop and move to a terminal."],
  ["records","Which desktop do you have?","Choose the tool for your desktop.","Linux desktops","Job|KDE|GNOME","Processes|System Monitor|System Monitor","Disk health|Info Center|Disks","Logs|Terminal|Logs"],
  ["terminal","Open the process page on KDE","Go straight to the process list.","KDE","plasma-systemmonitor --page-id processes.page","processes.page",""],
  ["terminal","How do you find the page name?","The last line gives the process page ID.","KDE","ls /usr/share/plasma-systemmonitor/ | grep -v old\napplications.page\nhistory.page\noverview.page\nprocesses.page","processes.page",""],
  ["terminal","Try the matching tool on GNOME","Run just the line for the job you need.","GNOME","gnome-system-monitor\ngnome-disks\ngnome-logs","gnome-system-monitor",""],
  ["flow","Group the work on a server","Start wide before looking at one service.","Many processes|Find their group","Read memory|Compare groups","Check waits|Find the busy part"],
  ["terminal","Which groups use memory?","The user group shows 19 GB.","Selected lines","systemd-cgtop -b -n 1 -m --depth=1 \\\n  | awk '{print $1, $4}' \\\n  | head -5 \\\n  | column -t\nuser.slice           19G\n/                    11.7G\nsystem.slice         5.9G","user.slice",""],
  ["records","Why is the parent value smaller?","The groups count cached data differently.","Memory sample","Group|Reading|Meaning","user.slice|19G|User programs","system.slice|5.9G|Services","/|11.7G|Root group"],
  ["question","What will the wait check print?","Which resource has the highest short wait?","Your turn","for x in cpu memory io; do\n  printf '%-7s' $x;\n  head -1 /proc/pressure/$x;\ndone","cpu memory io",""],
  ["result","The CPU has the longest wait","At least one task waited for CPU time.","Selected columns","cpu    some avg10=46.47 …\nmemory some avg10=0.00 …\nio     some avg10=0.43 …","46.47",""],
  ["terminal","Check failed system services","The system list has no failed entries.","System","systemctl --failed --no-legend | wc -l\n0","0",""],
  ["terminal","Ask again for the current user","The user list contains one failed entry.","Sample output","systemctl --user --failed --no-legend | wc -l\n1","1",""],
  ["terminal","Count the writers in the log","Keep the three most frequent names.","Linux","journalctl -b -p err -q --no-pager -o json \\\n  --output-fields=SYSLOG_IDENTIFIER |\n  jq -r .SYSLOG_IDENTIFIER | sort | uniq -c \\\n  | sort -rn | head -3","SYSLOG_IDENTIFIER",""],
  ["terminal","Which message should Minh read?","Three entries came from System Monitor.","Log counts","     25 kernel\n     16 systemd\n      3 plasma-systemmonitor","plasma-systemmonitor",""],
  ["terminal","Read the first matching error","The app could not start its display support.","Selected text","journalctl -b -p err -q --no-pager -t plasma-systemmonitor -o cat \\\n  | head -1 \\\n  | cut -c1-84\nThis application failed to start …\n… no Qt platform plugin could be initialized.","Qt platform plugin",""],
  ["verdict","Separate the two questions","Use the evidence for each problem.","Slow server","Check which work needs CPU time","Missing window","Read the Qt error for that app"],
];
