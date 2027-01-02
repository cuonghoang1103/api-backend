export const title = "Apps that will not open: version, data, settings, ports";
export const pages = [
  ["cover","Why won't the notebook open?","An app can keep its old settings."],
  ["flow","What can a new install leave behind?","Find the part that failed first.","Program|The app you start","Settings|Your choices","Files|Your own work"],
  ["terminal","Which copy is on this Mac?","Ask for the version of one app.","Sample output","a=\"/Applications/Visual Studio Code.app\"\nmdls -name kMDItemVersion \"$a\"\nkMDItemVersion = \"1.124.2\"","1.124.2",""],
  ["terminal","Find the app's own name","Use the ID when looking for settings.","Sample output","codesign -dv \"$a\" 2>&1 | grep -E '^Identifier'\nIdentifier=com.microsoft.VSCode","com.microsoft.VSCode",""],
  ["terminal","Who signed this copy?","Read the name beside origin.","Sample output","spctl -a -vv \"$a\" 2>&1\n/Applications/Visual Studio Code.app: accepted\norigin=Developer ID Application: Microsoft Corporation (UBF8T346G9)","Microsoft Corporation",""],
  ["terminal","Where does Git start on Linux?","Follow the path the shell gives you.","Sample output","command -v git\n/usr/bin/git","/usr/bin/git",""],
  ["terminal","Which package owns the file?","The package name starts with git-core.","Sample output","rpm -qf $(command -v git)\ngit-core-2.55.0-1.fc44.x86_64","git-core",""],
  ["terminal","Check the package details","The vendor is the group that supplied it.","Selected lines","rpm -qi git-core | grep -E '^(Version|Vendor|URL)'\nVersion     : 2.55.0\nVendor      : Fedora Project","Fedora Project",""],
  ["check","Could another app be in the way?","Check before stopping anything.","A local test server","What port did it ask for?","Which program is listening?","Who owns that process?"],
  ["question","What will the port check print?","Which name and number will you see?","Your turn","lsof -nP -iTCP:8099 -sTCP:LISTEN \\\n  | awk '{print $1, $2, $9}'","8099",""],
  ["result","Python is listening locally","Ask Mai about process 62214.","Answer","COMMAND PID NAME\nPython 62214 127.0.0.1:8099","62214",""],
  ["terminal","Try the same question on Linux","Compare the port, then read the new PID.","Sample output","ss -ltnp 'sport = :8099' | awk 'NR>1{print $4, $6}'\n127.0.0.1:8099 users:((\"python3\",pid=2398124,fd=3))","2398124",""],
  ["terminal","Return to Mai's notebook","The reader found bad text in the settings.","Selected lines","node so-tay.js 2>&1 \\\n  | grep -E '^SyntaxError|so-tay.js:3:' \\\n  | head -2\nSyntaxError: Expected double-quoted … (line 2 column 1)\n    at Object.<anonymous> (/Users/an/ung-dung/so-tay.js:3:35)","line 2 column 1",""],
  ["terminal","Where does the reader look?","The program reads a separate file.","Selected code","const t = os.homedir() + '/.config/so-tay/cau-hinh.json';\nconst c = fs.existsSync(t) ? JSON.parse(…","cau-hinh.json",""],
  ["terminal","Keep the old settings first","Back up first. Never replace an old copy.","Demo only","mv ~/.config/so-tay ~/.config/so-tay.cu\nnode so-tay.js","so-tay.cu",""],
  ["timeline","What did the second start tell us?","Keep the old copy for recovery.","Mai","Notebook","Open with the old settings","Open with the default color"],
];
