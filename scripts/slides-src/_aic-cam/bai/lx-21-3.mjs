export const title = "Slow, hot, noisy: who is using up the machine";
export const pages = [
  ["cover","Why is the fan so loud?","Check the machine while typing feels slow."],
  ["flow","Measure while the delay is there","A quiet machine may hide the problem.","Type a line|Watch the letters","Keep it open|Read the numbers","Try again|Change one thing"],
  ["terminal","Find the busiest programs","One busy core can show 100%.","Mac · selected lines","ps -Aco pid,pcpu,comm -r | head -6\n  PID  %CPU COMM\n 9100 143.6 dartaotruntime\n13945 106.5 node\n16230 100.0 yes","100.0",""],
  ["question","What will the second sample show?","The test program is called yes.","Your turn","top -b -n 2 -d 1 \\\n  | grep -A3 'PID USER' \\\n  | tail -3 \\\n  | awk '{print $1, $9, $12}'","2",""],
  ["result","The test used 99.9% of one core","The first row belongs to a different job.","Answer","1665135 111.7 ffmpeg\n1665319 99.9 yes\n1631291 96.9 journal+","99.9",""],
  ["terminal","Why can Windows show just 6.4%?","The last column counts the whole machine.","Windows · sample","IDProcess Name                PercentProcessorTime CaMay\n    25820 powershell#3                         103 6.4%","6.4%",""],
  ["terminal","How much room does Linux have?","Look at available before you blame memory.","Selected columns","free -h\ntotal used free … available\nMem: 31Gi 9.2Gi 392Mi … 21Gi\nSwap:          8.0Gi       785Mi       7.2Gi","21Gi",""],
  ["terminal","Are programs waiting for memory?","Read the short time window first.","Fedora","cat /proc/pressure/memory\nsome avg10=0.56 avg60=0.16 avg300=0.03 total=926363\nfull avg10=0.44 avg60=0.13 avg300=0.02 total=891493","avg10=0.56",""],
  ["terminal","Is the disk making work wait?","The recent wait was low in this sample.","Fedora","cat /proc/pressure/io\nsome avg10=0.00 avg60=0.40 avg300=0.78 total=22633353\nfull avg10=0.00 avg60=0.06 avg300=0.26 total=14849814","avg10=0.00",""],
  ["terminal","Compare three disk readings","Look for a pattern across the samples.","macOS","iostat -d -w 1 -c 3 disk0\n    KB/t  tps  MB/s\n   12.77 2452 30.59\n   34.15   93  3.09\n    8.61  162  1.36","3.09",""],
  ["terminal","Read the heat warning","The report covers recorded warnings.","macOS","pmset -g therm\nNote: No thermal warning level has been recorded\nNote: No performance warning level has been recorded","thermal",""],
  ["terminal","Compare heat with the marked limit","Read the limit for the same sensor.","Linux","sensors | grep -E 'Package|Composite'\nPackage id 0:  +65.0 C  (high = +80.0 C, crit = +100.0 C)\nComposite:    +35.9 C  (low  = -20.1 C, high = +82.8 C)","+65.0 C",""],
  ["terminal","Check what starts on its own","A long start does not prove a current delay.","Fedora · two entries","systemd-analyze blame | head -3\n5.869s dnf-makecache.service\n5.204s docker.service","5.869s",""],
  ["terminal","Try the memory check again","Read the amount and the wait together.","Selected columns","free -h\ntotal used free … available\nMem: 31Gi 9.2Gi 392Mi … 21Gi\ncat /proc/pressure/memory\nsome avg10=0.56 avg60=0.16 avg300=0.03 total=926363\nfull avg10=0.44 avg60=0.13 avg300=0.02 total=891493","21Gi",""],
  ["timeline","Test one change with Nam","Keep a note of what changed.","Nam","Laptop","Close a few unused tabs","Try the same typing again"],
  ["verdict","What would you report?","A test program is a way to check the tool.","Evidence","One core was busy in the test","Next step","Measure during the real delay"],
];
