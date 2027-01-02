export const title = "One project, three machines: \"but it works on mine\"";
export const pages = [
  ["cover","It works on my Mac","Find out why the team gets different results."],
  ["check","Which copy did each person test?","Keep a note of the first error.","Before comparing","Same project and branch","Same test command","Record each Node version"],
  ["question","What will the version check print?","Try this in your own terminal.","Your turn","node --version","--version",""],
  ["result","Two machines, two versions","The first line came from the Mac.","Mac then Linux","v26.8.1\nv22.22.2","v26.8.1",""],
  ["terminal","How did the Mac tests end?","All three checks passed on this run.","Selected lines","npm test 2>&1 | grep -E '^(not )?ok|^# (pass|fail)'\n# pass 3\n# fail 0","# pass 3",""],
  ["terminal","Read Bao's first error","The loader asked for a capital C.","Selected lines","# Error [ERR_MODULE_NOT_FOUND]: Cannot find module '.../src/Csdl.js' …\n# fail 1\n# pass 0","Csdl.js",""],
  ["terminal","Which names does Git know?","The file in the project starts with a small c.","Sample output","git ls-files src\nsrc/chay.js\nsrc/csdl.js\nsrc/may-chu.js","src/csdl.js",""],
  ["terminal","Who asked for the other spelling?","Line 3 asks for the wrong name.","Selected line","grep -n \"from '\\./\" src/*.js\nsrc/may-chu.js:3:import { moKho } from './Csdl.js';","./Csdl.js",""],
  ["delta","Compare the two spellings","Match the file name exactly.","import { moKho } from './Csdl.js';","src/csdl.js","Csdl.js","csdl.js"],
  ["terminal","What went wrong on Windows?","The drive letter appears twice.","Sample output","Error: ENOENT: no such file or directory, open 'C:\\C:\\du-an\\so-viec\\cau-hinh.json'","C:\\C:\\",""],
  ["terminal","How does the app open its settings?","Follow the value into the file reader.","Sample output","const tepCauHinh =\n  new URL('../cau-hinh.json', import.meta.url).pathname;\nconst { toiDa } = JSON.parse(readFileSync(tepCauHinh, 'utf8'));",".pathname",""],
  ["terminal","Inspect both fixes in the new branch","The plus line is the new import.","Selected lines","git diff -U0 main origin/da-sua -- src \\\n  | grep '^[-+] *[a-z]'\n-import { moKho } from './Csdl.js';\n+import { moKho } from './csdl.js';","+import",""],
  ["terminal","Keep the full file URL","The reader gets the URL object now.","Before and after","-const tepCauHinh = new URL('../cau-hinh.json', import.meta.url).pathname;\n+const tepCauHinh = new URL('../cau-hinh.json', import.meta.url);","import.meta.url",""],
  ["terminal","Repeat the test where it failed","Save your work before switching branches.","Selected lines","git switch -q da-sua\nnpm test 2>&1 | grep -E '^(not )?ok|^# (pass|fail)'\n# pass 3\n# fail 0","# fail 0",""],
  ["terminal","Check the bad request in the log","A bad test request should leave a 400.","Sample output","jq -c 'select(.ma >= 400) | {luc, duong, ma}' app.log\n{\"luc\":\"2026-12-28T15:56:41.901Z\",\"duong\":\"/viec\",\"ma\":400}","400",""],
  ["ledger","What can the team report?","Share the test result with each fix.","Team notes","Linux|Match letter case","Windows|Keep the file URL","Next check|Run on all three systems"],
];
