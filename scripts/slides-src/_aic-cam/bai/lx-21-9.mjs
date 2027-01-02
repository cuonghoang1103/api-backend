export const title = "Writing khammay: one check-up tool for three systems";
export const pages = [
  ["cover","Can one check sum up a machine?","Build a small report for the next shift."],
  ["records","Agree on the meaning first","Keep code 64 for a bad option.","Report codes","Code|Meaning|Action","0|Fine|Keep working","1|Watch|Check again","2|Worry|Read the reason"],
  ["terminal","Start with a blank report","The highest level starts at zero.","Selected code","set -u\nexport LC_ALL=C\nrieng=0 json=0 xau=0\ndong=()","xau=0",""],
  ["terminal","How many days has Linux been up?","Divide seconds by the length of a day.","Sample output","  ngay=$(awk '{print int($1/86400)}' /proc/uptime)","86400",""],
  ["terminal","Test a number before using it","A missing reading needs attention.","Selected code","la_so() { case $1 in '' | *[!0-9]*) return 1 ;; esac; }\n  if ! la_so \"$2\"; then ghi 1 \"$1\" 'khong doc duoc'; return; fi","la_so",""],
  ["terminal","Read the disk rule from left to right","Low free space is the problem here.","Selected code","cham o-dia \"$o_pt\" 15 5 thap \"con $o_gb GB\"\n  if [ \"$5\" = thap ]; then\n    if [ \"$2\" -lt \"$4\" ]; then muc=2;\n    elif [ \"$2\" -lt \"$3\" ]; then muc=1; fi","15 5",""],
  ["records","Try the rule with three disks","Check the lower limit first.","Free space","Free|Test|Level","40%|At least 15%|0","9%|Below 15%|1","4%|Below 5%|2"],
  ["terminal","Why does a large share still look bad?","Below 10 GB, the disk gets level 2.","Sample output","if la_so \"$o_gb\" && [ \"$o_gb\" -lt 10 ]; then o_pt=0; fi\ncham o-dia \"$o_pt\" 15 5 thap \"con $o_gb GB\"","10",""],
  ["terminal","Use the opposite rule for load","A high load calls for a different test.","Selected code","cham cpu \"$tai_pt\" 100 200 cao \"tai $tai_pt% so nhan\"\n    if [ \"$2\" -gt \"$4\" ]; then muc=2;\n    elif [ \"$2\" -gt \"$3\" ]; then muc=1; fi","100 200",""],
  ["terminal","What does the whole run return?","The disk sets the final code.","Selected lines","./khammay; echo \"ma $?\"\n[ LO ] o-dia    con 10 GB\n[de y] cpu      tai 144% so nhan\nma 2","ma 2",""],
  ["terminal","Filter the report for the next shift","Each line has a level, name and message.","Selected code","  printf '{\"muc\":%d,\"ket_qua\":[' \"$xau\"\n    IFS='|' read -r muc ten loi <<< \"$d\"\nexit \"$xau\"","ket_qua",""],
  ["question","What will the filter print?","Keep only the items that need a look.","Your turn","./khammay --json \\\n  | jq -r '.ket_qua[] | select(.muc > 0) | .ten + \": \" + .loi'",".muc > 0",""],
  ["result","Two items need a look","Look at the disk and the load.","Answer","o-dia: con 10 GB\ncpu: tai 128% so nhan","o-dia",""],
  ["terminal","Try a fake reading instead","Use a test file with name and value pairs.","Selected code","nap_gia() {\n  while IFS='=' read -r k v; do\n  done < \"$1\"\nif [ -n \"${KHAMMAY_GIA:-}\" ]; then nap_gia \"$KHAMMAY_GIA\"","KHAMMAY_GIA",""],
  ["terminal","Run the checks with Huy","The test removes its temporary folder on exit.","Selected lines","./thu-khammay.sh\ndat   o con 9%: de y\ndat   o con 8 GB du 40%: lo\nhong: 0","hong: 0",""],
  ["verdict","What should the next shift see?","Show only what the reader needs.","Share the reason","Disk space needs attention","Keep private","Machine name and address"],
];
