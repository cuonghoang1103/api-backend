export const title = "\"Could you look at my computer?\": a ten-minute routine";
export const pages = [
  ["cover","Can you look at my laptop?","Ten minutes to find one useful clue."],
  ["check","Start with the owner's story","Write the answers down before you type.","Five questions","What happened and when?","What changed? Does it repeat?","Which files have no backup?"],
  ["gate","When should you stop?","A swollen battery needs a repair shop.","Look first","Any danger signs?","Stop and unplug","Ask to read only"],
  ["terminal","Which system is this?","Read the version before choosing a command.","macOS","sw_vers -productVersion\n27.2.1","27.2.1",""],
  ["terminal","How long has it been on?","The time since start is separate from the load.","macOS","uptime\n22:16  up 7 days, 18:34, 22 users, load averages: 18.36 19.97 15.33","7 days",""],
  ["question","What will the disk check show?","Look for the space left for photos.","Your turn","df -h /System/Volumes/Data","Data",""],
  ["result","Only 12 GiB are free","The data volume is 99% full.","Selected columns","df -h /System/Volumes/Data\nFilesystem Size Used Avail Capacity … Mounted on\n/dev/disk3s5 926Gi 873Gi 12Gi 99% … /System/Volumes/Data","12Gi",""],
  ["terminal","Can memory still help?","There is room for more work in memory.","macOS","memory_pressure | tail -1\nSystem-wide memory free percentage: 63%","63%",""],
  ["terminal","Which programs are busy?","A single core can account for 100%.","macOS","ps -Aco pcpu,comm -r | head -4\n %CPU COMM\n147.5 dartaotruntime\n100.2 node\n 98.4 mds_stores","147.5",""],
  ["terminal","Did both packets come back?","This check covers one address at one moment.","macOS","ping -c 2 1.1.1.1 | tail -2\n2 packets transmitted, 2 packets received, 0.0% packet loss\nround-trip min/avg/max/stddev = 44.898/45.489/46.080/0.591 ms","0.0%",""],
  ["terminal","A Linux machine has two memory numbers","Read the rightmost column for usable memory.","Selected columns","free -h\ntotal used free … available\nMem: 31Gi 7.8Gi 800Mi … 23Gi","23Gi",""],
  ["terminal","What does CPU mean on Windows?","The value is a total in seconds.","PowerShell","Get-Process |\n  Sort-Object CPU -Descending |\n  Select-Object -First 3 Name, CPU\nName               CPU\ndwm           822.4375\nservices       502.125","822.4375",""],
  ["fork","Which clue fits the story?","Choose the next check from the symptom.","The disk is very full","What did the owner report?","Saving photos: check space","Slow sites: check the network"],
  ["terminal","Keep a record with permission","Check the name first. The redirection can replace a file.","macOS","tep=\"kham-$(date +%Y%m%d-%H%M).txt\"\n{ date; uptime; df -h /System/Volumes/Data; } > \"$tep\"\nls -l kham-*.txt | awk '{print $5, $NF}' | tail -1\n261 kham-20261228-2224.txt","$tep",""],
  ["terminal","Try a short visit on your own machine","Start with the system, time and disk on Linux.","Your turn","grep PRETTY_NAME /etc/os-release\nuptime\ndf -h /","df -h",""],
  ["ledger","What can you tell Lan?","Leave the choice of files to the owner.","A short reply","I saw|12 GiB free","It may explain|Trouble saving photos","First step|Copy the photos safely"],
];
