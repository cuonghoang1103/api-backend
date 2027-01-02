export const title = "macOS: Activity Monitor, Console, Disk Utility and two more";
export const pages = [
  ["cover","Why was the Mac awake all night?","Follow a request to stay awake."],
  ["terminal","Open the activity window","Go to the Energy tab.","macOS","open -a \"Activity Monitor\"","Activity Monitor",""],
  ["check","Which app asks the Mac to stay awake?","A Yes describes a request right now.","Energy tab","Find Preventing Sleep","Look for Yes","Read the app name"],
  ["terminal","Make a short request of your own","The request lasts five seconds.","macOS","caffeinate -t 5 &","-t 5",""],
  ["question","What will the next line print?","Run it right after the five-second request.","Your turn","sleep 1; pmset -g assertions | grep \"pid $!(\" | cut -c1-82","$!",""],
  ["result","The test asked the Mac to stay awake","The request came from our own test.","Selected text","… pid 52337(caffeinate): …\n… 00:00:01 PreventUserIdleSystemSleep","PreventUserIdleSystemSleep",""],
  ["timeline","Watch the request end","Compare the same app before and after.","Terminal","Activity Monitor","Ask for five seconds awake","Check again after five seconds"],
  ["terminal","Which processes are busy right now?","Read the second sample sorted by CPU.","macOS","top -l 2 -n 3 -o cpu -stats pid,cpu,mem,state | tail -4\nPID    %CPU MEM    STATE\n9100   57.7 89M-   running\n62335  16.7 1989M+ running\n742    12.5 42M    sleeping","57.7",""],
  ["records","Read the memory chart first","Find the chart at the bottom of Memory.","Memory Pressure","Color|Meaning|Action","Green|Enough|Keep working","Yellow|Getting tight|Watch the chart","Red|Under pressure|Check the apps"],
  ["terminal","How much memory is free?","The last line shows the free share.","macOS","memory_pressure -Q | tail -1\nSystem-wide memory free percentage: 76%","76%",""],
  ["terminal","Why is swap still in use?","Past activity can leave data in swap.","macOS","sysctl -n vm.swapusage | sed 's/  */ /g'\ntotal = 18432.00M used = 17050.25M free = 1381.75M (encrypted)","17050.25M",""],
  ["terminal","Find reports of app failures","Choose Reports in the left column.","macOS","open -a Console","Console",""],
  ["terminal","Count reports by file ending","A report count is not a crash count.","macOS","ls /Users/$(id -un)/Library/Logs/DiagnosticReports \\\n  /Library/Logs/DiagnosticReports \\\n  | sed -n 's/.*\\.//p' | sort | uniq -c \\\n  | grep -E 'ips|diag|spin|panic'\n  58 diag\n 288 ips","288 ips",""],
  ["terminal","Check the volume without repairs","The system volume is read-only here.","macOS","diskutil info / \\\n  | grep -E 'File System Personality|SMART Status|Volume Read-Only'\n   File System Personality:   APFS\n   SMART Status:              Verified\n   Volume Read-Only:          Yes (read-only mount flag set)","Read-Only",""],
  ["terminal","Find the battery details","Look under Power for battery condition.","macOS","open -a \"System Information\"","System Information",""],
  ["flow","What can Lien check tonight?","Look for a request before closing the lid.","Before bed|Read Energy","Note|App and time","Morning|Compare the battery"],
];
