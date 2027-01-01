export const title = "Editing files without a mouse: nano, and just enough vim";
export const pages = [
  ["cover","Fix a file with just a keyboard","A shop test expects a new fee. The server has no text editor window."],
  ["terminal","Open the file with line numbers","On Linux, GNU nano lets you type right away.","GNU nano · Linux","nano -l src/cart.js","-l","The path tells nano which file to open."],
  ["terminal","Why did the Mac reject the option?","Read the first line of the error.","macOS · sample","nano -l /dev/null 2>&1 | head -n 2\nArgument Error: unknown flag \"l\"\nPossible Starting Arguments for Pico editor:","unknown flag","The editor does not know the letter l."],
  ["terminal","Check the editor name","The name nano points to Pico on this Mac.","macOS · sample","ls -l /usr/bin/nano | awk '{print $9, $10, $11}'\n/usr/bin/nano -> pico\nnano -version\nPico 5.09","pico","Use the plain file name without -l here."],
  ["flow","How do you leave the editor?","Read the keys along the bottom of the screen.","Ctrl+O|Ask to save","Enter|Confirm the name","Ctrl+X|Leave the editor"],
  ["terminal","Make a copy before editing","Check that the backup name is free first.","Bash · selected lines","cp src/cart.js src/cart.js.goc\nnl -ba src/cart.js\n     2\tconst DEFAULT_CURRENCY = 'OLD_CURRENCY';\n    13\t  const shippingFee = 15000;","cart.js.goc","The fee is on line 13 before the edit."],
  ["flow","How does Vim read a key?","The same letter can be text or a command.","Normal|Move around","i|Start typing","Esc|Return to normal"],
  ["terminal","Which line can we drop?","Only remove the extra comment in the practice copy.","Numbered source · before the edit","     3\t\n     4\t// … dd\n     5\texport function createCart(items) {","dd","Check the text on line 4 before deleting it."],
  ["terminal","Where will the fee move?","This deletes line 4. Use a practice copy only.","Vim · practice copy only",":4d",":4d","This deletes line 4. Predict the new number first."],
  ["terminal","Line 12 now holds the fee","Check the new number before replacing the value.","Original line and two Vim commands","    13\t  const shippingFee = 15000;\n:4d\n:12s/15000/20000/",":12s","The last command changes the fee on line 12."],
  ["terminal","Apply the three edits together","This writes over the practice file. Keep the backup.","Bash · start from the original copy","vim -u NONE -es src/cart.js <<'VIMCMD'\n:4d\n:%s/OLD_CURRENCY/VND/g\n:12s/15000/20000/\n:wq\nVIMCMD",":wq","Run this once on the untouched sample."],
  ["delta","Read the changes side by side","The old fee was replaced in the cart file.","-  const shippingFee = 15000;","+  const shippingFee = 20000;","15000","20000"],
  ["question","What will the cart test print?","Run just the cart test in your practice folder.","Your turn","node --test test/cart.test.js","--test","Say your answer before you turn the page."],
  ["result","One test passed","The test checks the new fee and currency.","Answer","ℹ tests 1\nℹ pass 1\nℹ fail 0","pass 1","Look at the marked line."],
  ["terminal","Check a saved file yourself","Use the copy you made before the edit.","Your turn · selected changes","diff -u src/cart.js.goc src/cart.js | tail -n +3\n-const DEFAULT_CURRENCY = 'OLD_CURRENCY';\n+const DEFAULT_CURRENCY = 'VND';","diff -u","Find the new currency and the new fee."],
  ["verdict","How do you leave Vim safely?","Check what you want to keep before you press Enter.","Keep changes","Check the path, then use :wq","Drop changes","Only if you can lose all edits, use :q!"],
];
