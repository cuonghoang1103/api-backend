export const title = "Is something strange going on? Spotting malware safely";
export const pages = [
  ["cover","Did the download change?","Check the file before you open it."],
  ["check","What did Linh actually see?","A pop-up is a clue to check.","Ask before you act","Only in the browser?","When did it start?","What did you download?"],
  ["terminal","Is the protection service running?","Check the service on a Windows PC.","Sample output","Get-Service WinDefend | Select-Object Status, StartType","WinDefend",""],
  ["terminal","Is live checking on?","Read the live check separately.","Sample output","Get-MpComputerStatus |\n  Select-Object AMRunningMode, RealTimeProtectionEnabled","RealTimeProtectionEnabled",""],
  ["terminal","Read a start rule safely","Read the rule without running the file.","Selected lines","plutil -p com.vi-du.nhac.plist\n  \"Label\" => \"com.vi-du.nhac\"\n    0 => \"/bin/sh\"\n    1 => \"/Users/Shared/.an/nhac.sh\"","/Users/Shared",""],
  ["terminal","How often does it run?","The rule asks for a run every 300 seconds.","Selected lines","  \"RunAtLoad\" => true\n  \"StartInterval\" => 300","300",""],
  ["terminal","Who signed the running files?","Seven files have no signature here.","Selected counts","$tep = Get-Process |\n  Where-Object Path |\n  Select-Object -ExpandProperty Path -Unique\n$tep | Get-AuthenticodeSignature |\n  Group-Object Status | Format-Table Count, Name\n  106 Valid\n    7 NotSigned","NotSigned",""],
  ["verdict","Can a signature settle the case?","Some small tools have no signature.","Check the maker","Compare the name with the source","Stop here","A signature alone cannot prove safety"],
  ["terminal","Give the practice file a fingerprint","Compare all digits when you check a file.","Selected columns","shasum -a 256 bo-cai.dmg\n94053e8f11bf5368…33c3091f01e11013  bo-cai.dmg","94053e8f",""],
  ["terminal","Compare with the saved list","This copy matches the saved hash.","Sample output","shasum -a 256 -c SHA256SUMS\nbo-cai.dmg: OK","OK",""],
  ["question","What will the second check print?","Practice only. This adds text to the file.","Your turn","echo x >> bo-cai.dmg\nshasum -a 256 -c SHA256SUMS",">>",""],
  ["result","The file no longer matches","Leave the changed file closed.","Answer","bo-cai.dmg: FAILED\nshasum: WARNING: 1 computed checksum did NOT match","FAILED",""],
  ["terminal","Try a check on your own copy","Use a fresh folder and a practice file.","Your turn","shasum -a 256 bo-cai.dmg","bo-cai.dmg",""],
  ["gate","When should Linh stop?","For a real threat, disconnect the machine.","Check the signs","Real signs of harm?","Stop and ask for help","Check the browser"],
  ["records","What changed in our test?","Keep the list fixed for a fair test.","One file","Copy|List|Result","First copy|Same list|OK","Added text|Same list|FAILED"],
  ["check","What would you tell Linh?","Keep private files on your machine.","Before opening the file","Keep the file closed","Check the source with the maker","Share the result with support"],
];
