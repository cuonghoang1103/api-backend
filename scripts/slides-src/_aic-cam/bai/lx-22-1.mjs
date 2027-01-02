export const title = "A map of built-in tools: what to open for what";
export const pages = [
  ["cover","Which window should I open?","Help a friend with a slow laptop."],
  ["records","Pick a window by the question","Start with the slow save.","Windows","Question|Tool|Look for","Busy app|Task Manager|CPU","Slow save|Resource Monitor|Disk","App crash|Reliability Monitor|Time"],
  ["terminal","Go straight to the disk view","Open Resource Monitor on Windows.","Windows Run","resmon","resmon",""],
  ["terminal","Check the busy apps","Sort the process list by CPU.","Windows Run","taskmgr","taskmgr",""],
  ["terminal","Find an earlier crash","Look for the day Kim noticed the crash.","Windows Run","perfmon /rel","/rel",""],
  ["question","What will the Mac folder list show?","Find the tool for live activity.","Your turn","ls /System/Applications/Utilities \\\n  | grep -E 'Monitor|Console|Disk|Information'","Monitor",""],
  ["result","The folder contains Activity Monitor","The first line gives the app name.","macOS","Activity Monitor.app\nConsole.app\nDisk Utility.app\nSystem Information.app","Activity Monitor.app",""],
  ["terminal","Open the app by name","Choose the Disk tab in the window.","macOS","open -a 'Activity Monitor'","-a",""],
  ["terminal","How full is the data volume?","The sample data volume is 99% full.","Selected text","df -h /System/Volumes/Data \\\n  | awk 'NR==2 {print \"o da dung\", $5}'\n… 99%","99%",""],
  ["terminal","Can the CPU go past 100%?","This figure uses one core as its base.","Selected text","ps -Aro pcpu= \\\n  | head -1 \\\n  | awk '{print \"chuong trinh ban nhat dung\", $1 \"% cua mot nhan\"}'\n… 145.1% …","145.1%",""],
  ["terminal","Find the Linux window","Read the launch line in the app file.","Selected lines","cd /usr/share/applications\ngrep '^Exec=' org.kde.plasma-systemmonitor.desktop\nExec=plasma-systemmonitor\nExec=plasma-systemmonitor --page-id processes.page","processes.page",""],
  ["terminal","Open the process page","The shell stays available for your next check.","KDE","plasma-systemmonitor --page-id processes.page &","--page-id",""],
  ["terminal","Try a window on your machine","The dot means the current folder.","Your turn","xdg-open .",".",""],
  ["flow","Show Kim what changed","Match the reading to the time of the save.","Before|A slow save","During|Watch the disk","After|Record free space"],
  ["gate","Check the next step with Kim","Protect the photos before any clean-up.","Data volume","Only 1% free?","Stop and save a copy","Watch the next save"],
  ["ledger","A short report for the owner","Keep the time with the result.","Kim's laptop","Symptom|Saving photos is slow","Evidence|Data volume is 99% full","First step|Check a backup copy"],
];
