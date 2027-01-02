export const title = "Server logs: from error 500 to the exact line";
export const pages = [
  ["cover","Why does item 7 fail?","Follow one request from the shop to the code."],
  ["flow","Who wrote each record?","Each part sees a different step.","Browser|Sends the order","Front door|Records the reply","App|Works out the price"],
  ["terminal","Ask for the full reply","Keep the request ID with the status.","Local example","curl -si localhost:18080/api/order/7\nHTTP/1.1 500 Internal Server Error\nx-request-id: c1a3624a","c1a3624a",""],
  ["terminal","Match the code on the error page","The same ID appears in both places.","Selected lines","x-request-id: c1a3624a\n{\"error\":\"Something went wrong\",\"code\":\"c1a3624a\"}","c1a3624a",""],
  ["terminal","Read the last three visits","The first two orders received 200.","Selected text","tail -3 access.log\n… \"GET /api/order/2 HTTP/1.1\" 200 …\n… \"GET /api/order/1 HTTP/1.1\" 200 …\n… \"GET /api/order/7 HTTP/1.1\" 500 …","500",""],
  ["terminal","Read the rest of the failed line","The application also returned 500.","Selected text","… 500 rid=c1a3624a ust=500 rt=0.001","ust=500",""],
  ["question","What will the count print?","How many replies had each status?","Your turn","grep -oE '\" [0-9]{3} ' access.log | sort | uniq -c","uniq -c",""],
  ["result","Four of the replies were errors","The highlighted row counts four failures.","Answer","  17 \" 200\n   4 \" 500","4 \" 500",""],
  ["terminal","Which address failed each time?","All four errors point to item 7.","Practice log","grep '\" 500 ' access.log \\\n  | awk '{print $7}' \\\n  | sort \\\n  | uniq -c\n   4 /api/order/7","/api/order/7",""],
  ["terminal","Would a dead app give the same reply?","The front door could not reach the app.","Selected text","HTTP/1.1 502 Bad Gateway\n… 502 rid=37e836c1 ust=- rt=0.001\n… connect() failed (ECONNREFUSED), …","ECONNREFUSED",""],
  ["terminal","What if the app takes too long?","The front door stopped waiting after about a second.","Selected text","HTTP/1.1 504 Gateway Timeout\n… 504 rid=ab5cb3aa ust=- rt=1.003","1.003",""],
  ["terminal","Recover the last failed order ID","Save the ID in the variable rid.","Practice log","rid=$(grep '\" 500 ' access.log \\\n  | tail -1 \\\n  | grep -o 'rid=[0-9a-f]*' \\\n  | cut -d= -f2)","rid=",""],
  ["terminal","Find the error inside the app","Start at line 12, column 17.","Selected text","grep \"$rid\" app.log | jq -r '.time, .msg, (.stack | split(\"\\n\")[1:3][])'\nCannot read properties of … (reading 'valueOf')\n… at tinhTien (…web-mau.mjs:12:17)","12:17",""],
  ["terminal","Read the price function","The function expects a price on every item.","Sample output","sed -n '10,13p' web-mau.mjs\nfunction tinhTien(ma, soLuong) {\n  const h = HANG[ma];\n  return (h.gia.valueOf() * soLuong).toFixed(0);\n}","h.gia.valueOf()",""],
  ["terminal","Compare the book with the ruler","Item 7 has a name but no price.","Selected text","… 2: { ten: 'book', gia: 12000 }, …\n… 7: { ten: 'ruler' } …","ruler",""],
  ["timeline","What can Hoa send to the team?","Include the request ID and the code location.","Customer","Hoa","Send the code from the error page","Report the missing price on item 7"],
];
