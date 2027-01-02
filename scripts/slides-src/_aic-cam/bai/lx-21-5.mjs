export const title = "\"The Internet is gone\": six layers, and a Wi-Fi that kept dropping";
export const pages = [
  ["cover","Wi-Fi drops every few minutes","The phone still works. Find the first check that fails."],
  ["terminal","Start with the link","Look for the adapter that is up.","Windows","Get-NetAdapter -Physical |\n  Format-Table Name, Status, LinkSpeed\nName     Status       LinkSpeed\nEthernet Disconnected 0 bps\nWi-Fi    Up           600 Mbps","Wi-Fi",""],
  ["terminal","Does the computer have an address?","This is a local address on the sample Mac.","Mac","ipconfig getifaddr en0\n192.168.1.23","192.168.1.23",""],
  ["terminal","Find the way out","The gateway is the next stop.","Mac","route -n get default | grep gateway\n    gateway: 192.168.1.1","gateway",""],
  ["terminal","Can the router answer?","All three packets came back.","Mac","ping -c 3 $(route -n get default \\\n  | awk '/gateway/{print $2}') \\\n  | tail -2\n3 packets transmitted, 3 packets received, 0.0% packet loss\nround-trip min/avg/max/stddev = 2.749/3.778/4.873/0.868 ms","0.0%",""],
  ["terminal","Can we reach an outside address?","The delay is longer than it was locally.","Mac","ping -c 3 1.1.1.1 | tail -2\n3 packets transmitted, 3 packets received, 0.0% packet loss\nround-trip min/avg/max/stddev = 43.843/44.519/45.123/0.525 ms","44.519",""],
  ["terminal","Can the machine find a name?","A name can have more than one address.","Mac","dig +short example.com | head -1\n104.20.23.154","104.20",""],
  ["terminal","Check a real service","This checks a connection to port 443.","Windows","(Test-NetConnection example.com -Port 443 `\n  -WarningAction SilentlyContinue).TcpTestSucceeded\nTrue","True",""],
  ["question","What will curl print for this name?","The sample name has no address.","Your turn","curl -sS -m 5 https://khong-co-that.invalid; echo \"ma $?\"",".invalid",""],
  ["result","The name lookup failed","The request never found the site.","Answer","curl: (6) Could not resolve host: khong-co-that.invalid","Could not resolve host",""],
  ["terminal","Compare two other errors","A wait and a refused connection tell different stories.","curl · two samples","curl: (28) Connection timed out after 3009 milliseconds\ncurl: (7) Failed to connect to 127.0.0.1 port 9 after 0 ms: Couldn't connect to server","timed out",""],
  ["terminal","How strong is Vy's signal?","A strong signal can still drop later.","Windows","netsh wlan show interfaces |\n  Select-String '^\\s+(State|Band|Channel|Signal|Rssi|Receive rate)'\n    State                  : connected\n    Channel                : 149\n    Signal                 : 95%\n    Rssi                   : -37","95%",""],
  ["terminal","Look for the next drop","Read the two event numbers in time order.","Windows · event filter","$log = 'Microsoft-Windows-WLAN-AutoConfig/Operational'\nGet-WinEvent -FilterHashtable @{ LogName=$log; Id=8001,8003 } -MaxEvents 11 |\n  Sort-Object TimeCreated |\n  ForEach-Object { '{0:HH:mm:ss}  {1}  {2}' -f`\n    $_.TimeCreated, $_.Id, $(if ($_.Id -eq 8001) {'noi duoc'} else {'dut'}) }","8003",""],
  ["terminal","How long did it stay connected?","The two pairs are about two minutes apart.","Windows · selected events","21:43:09  8001\n21:45:10  8003\n21:56:46  8001\n21:58:47  8003","8003",""],
  ["terminal","Who asked to disconnect?","A program may act under the user's account.","Windows · two reasons","Count Name\n   33 Reason: The network is disconnected by the user.\n    3 Reason: The network is disconnected by the driver.","33",""],
  ["records","Count before and after","The owner agreed to pause one task for this test.","One laptop","Period|Time|Drops","Before|21:31 to 21:58|8","After|22:01 to 22:46|0"],
];
