export const title = "Tools worth installing, and how not to install a fake";
export const pages = [
  ["cover","Do we need another tool?","Check the source before you open a file."],
  ["gate","Can the built-in tools answer it?","Ask first on a school or work machine.","One question","Still missing a tool?","Stop and check first","Check built-in tools"],
  ["terminal","Which tool answers the file question?","Use the file name as the argument.","Windows example","handle.exe bao-cao.docx","bao-cao.docx",""],
  ["terminal","What if the question is about logs?","Read the records in time order.","Linux example","lnav /var/log/nginx/ app.log","app.log",""],
  ["flow","Where should the download come from?","Start with the software repository.","Check the source|Use a trusted list","Read the terms|Check allowed use","Check the file|Compare a hash"],
  ["terminal","Ask for package details on Fedora","Read the saved package data.","Fedora","dnf -q repoquery --cacheonly --latest-limit=1 \\\n  --qf '%{name} | %{license} | %{url}\\n' btop htop lnav \\\n  | column -t -s'|'","--cacheonly",""],
  ["terminal","Read the licence and home page","These are entries from the lesson sample.","Selected text","htop    GPL-2.0-or-later … https://htop.dev/\nlnav    LicenseRef-Callaway-BSD … http://lnav.org","GPL-2.0-or-later",""],
  ["terminal","Check an exact name on Windows","Read the source and terms before choosing.","Windows","winget show --id Microsoft.Sysinternals.ProcessExplorer -e","Microsoft.Sysinternals.ProcessExplorer",""],
  ["terminal","Try a read-only check on a Mac","Use this if Homebrew is already available.","Your turn","brew info btop","info",""],
  ["terminal","Make a harmless file for the test","Use a new folder. Both writes can replace files.","Practice only","echo 'bo cai mau' > bo-cai.zip; \\\n  shasum -a 256 bo-cai.zip > ma.txt","> ma.txt",""],
  ["terminal","Check the first copy","The file matches the saved value.","Practice file","shasum -a 256 -c ma.txt\nbo-cai.zip: OK","OK",""],
  ["question","What will the second check print?","Practice only. This adds text to the file.","Your turn","echo 'them mot chu' >> bo-cai.zip\nshasum -a 256 -c ma.txt 2> /dev/null",">>",""],
  ["result","The changed copy fails the check","The second result is FAILED.","Before and after","bo-cai.zip: OK\nbo-cai.zip: FAILED","FAILED",""],
  ["terminal","Who signed the Windows file?","Compare the signer with the expected maker.","Windows example","Get-AuthenticodeSignature C:\\Windows\\System32\\notepad.exe |\n  Format-List Status,\n    @{n='AiKy';e={$_.SignerCertificate.Subject -replace ',.*'}}\nStatus : Valid\nAiKy   : CN=Microsoft Windows","Microsoft Windows",""],
  ["verdict","Can a matching hash prove the source?","Check where the expected value came from.","Trusted list","Compare the saved value with the file","Unknown site","A fake file can have a matching hash"],
  ["check","What can Phuc do now?","Keep the report open until its owner agrees.","One file question","Use the tool already on the PC","Check the process name","Ask before closing the program"],
];
