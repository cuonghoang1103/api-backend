export const title = "DevTools: is it the browser or the server?";
export const pages = [
  ["cover","Why is the shop page blank?","Use browser evidence to find the right fix."],
  ["check","Record the next page load","Open Network before you reload.","Network tab","Turn on Preserve log","Turn on Disable cache","Reload the page"],
  ["terminal","Which requests failed?","Start with Status, then read the name.","Selected lines","Name        Status       Type        Time\nlocalhost   200          document    23 ms\nstlye.css   404          stylesheet  13 ms\nprice       500          fetch       14 ms\nstock       CORS error   fetch       20 ms\nreport      200          fetch       1504 ms","404",""],
  ["terminal","Read the spelling of the file","The link asks for stlye.css.","Page source and request","<link rel=\"stylesheet\" href=\"css/stlye.css\">\nstlye.css   404          stylesheet  13 ms","stlye.css",""],
  ["terminal","Why does the button stay quiet?","The script looks for a different ID.","Selected text","app.js:4  Uncaught TypeError: … null …\n<h1>Broken shop</h1><button id=\"mua\">Buy</button><p id=\"gia\"></p>\ndocument.querySelector('#mau').addEventListener('click', () => {});","#mau",""],
  ["terminal","Two messages about one price","Check the reply before reading it as JSON.","Selected text","price:0  Failed to load resource: … 500 …\n… SyntaxError: Unexpected token '<', … is not valid JSON","Unexpected token",""],
  ["terminal","What did the price service send?","The server returned an HTML error page.","Practice server","curl -si localhost:18090/api/price \\\n  | grep -iE '^HTTP|content-type|<h1>'\nHTTP/1.1 500 Internal Server Error\ncontent-type: text/html\n<h1>Internal Server Error</h1>","text/html",""],
  ["terminal","Follow the price request in code","The page expects JSON and gets HTML.","Selected code","… fetch('/api/price').then((r) => r.json())…\n… '/api/price' … 500, 'text/html', …","r.json()",""],
  ["terminal","Why is stock different?","The two ports give different origins.","Selected text","stock       CORS error   fetch       20 ms\n… 'http://localhost:18091/stock' from origin 'http://localhost:18090' …\n… blocked by CORS policy: …","18091",""],
  ["question","What will curl print for stock?","Predict the status and the body.","Your turn","curl -s -o /dev/null -w '%{http_code}\\n' localhost:18091/stock\ncurl -s localhost:18091/stock; echo","stock",""],
  ["result","The stock service answers","The server returned a stock count of three.","Answer","200\n{\"stock\":3}","200",""],
  ["terminal","Check the permission header","No matching header appeared in this reply.","Sample output","curl -si localhost:18091/stock \\\n  | grep -ci access-control-allow-origin\n0","0",""],
  ["terminal","Which request took the longest?","A successful reply can still be slow.","Selected lines","Name        Status       Type        Time\nprice       500          fetch       14 ms\nreport      200          fetch       1504 ms","1504 ms",""],
  ["terminal","Measure the wait for the first byte","Almost all the time passed before the first byte.","Practice server","curl -s -o /dev/null \\\n  -w 'connect %{time_connect}  first byte %{time_starttransfer}  total %{time_total}\\n' \\\n  localhost:18090/api/report\nconnect 0.000257  first byte 1.502025  total 1.502092","1.502025",""],
  ["check","Try one check on the sample page","Keep private data out of your report.","Your turn","Reload with Network open","Select price and read Response","Compare with Console"],
  ["ledger","Which fix belongs where?","Send the matching evidence with each item.","Shop report","Page|Fix the file and button names","Price|Check the HTML error reply","Stock|Check permission for the page"],
];
