export default {
  title: "21.5 — \"The Internet is gone\": six layers, and a Wi-Fi that kept dropping|||21.5 — \"Mất mạng rồi\": sáu lớp từ dây tới DNS, và ca Wi-Fi rớt liên tục",
  slug: "lnx-21-5-mat-mang-wifi",
  type: 'LESSON',
  isFreePreview: true,
  description: "Khoanh vùng lỗi mạng bằng sáu lớp trên ba hệ, đọc mã lỗi curl và sóng Wi-Fi, và cách suy luận với một lỗi chập chờn có thật.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 21 · Lesson 21.5 · Examining and fixing computers from the command line</span>
<h2>"The Internet is gone": from the cable to DNS, and a Wi-Fi that dropped every few minutes</h2>
<p class="lead">"The Internet is gone, help!" That sentence can mean: Wi-Fi is switched off, the provider is down, names cannot be looked up, or one single website is dead. Beginners restart the router, wait and try again. This lesson does something else: walk through six layers, one command each, and stop at the first layer that does not answer. The second half is a real case in which all six layers were fine and the connection still vanished every few minutes, with two wrong guesses along the way.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Say within two minutes whether the fault is in the machine, the router, the provider, DNS or the website.</li>
  <li>Read three <code>curl</code> error codes and know what each one rules out.</li>
  <li>Read Wi-Fi strength as a number, not as bars.</li>
  <li>Get the history of connects and drops from the Windows log.</li>
  <li>Reason about a fault that comes and goes without jumping to a conclusion.</li>
</ul>
</div>
<h3>Ask first: who is affected, and where</h3>
<table><thead><tr><th>Ask</th><th>If yes</th><th>It means</th></tr></thead><tbody>
<tr><td>Does a phone on the same Wi-Fi work?</td><td>yes</td><td>the fault is in this machine, not the provider</td></tr>
<tr><td>Do other websites open?</td><td>yes</td><td>the fault is that site, or DNS, or the browser</td></tr>
<tr><td>Does this machine work through the phone's hotspot?</td><td>yes</td><td>the fault is the router or the provider</td></tr>
<tr><td>Is there a page asking you to sign in?</td><td>yes</td><td>café or hotel Wi-Fi: accept its page first</td></tr>
</tbody></table>
<p>These four questions take thirty seconds and remove more than half of the possibilities, before any command.</p>
<h3>Six layers, stop at the first silent one</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Cable or radio</span><span class="lz-v">is the network card on and connected</span></div>
  <div class="lz-layer"><span class="lz-k">2. Address</span><span class="lz-v">has the router given this machine an IP</span></div>
  <div class="lz-layer"><span class="lz-k">3. Router</span><span class="lz-v">does the gateway answer <code>ping</code></span></div>
  <div class="lz-layer"><span class="lz-k">4. Internet</span><span class="lz-v">does an outside address answer, by number</span></div>
  <div class="lz-layer"><span class="lz-k">5. DNS</span><span class="lz-v">can a name be turned into a number</span></div>
  <div class="lz-layer"><span class="lz-k">6. Website</span><span class="lz-v">port 443 is open and code 200 comes back</span></div>
</div>
<p>The order matters because each layer stands on the one below. If the router does not even answer, there is no point in discussing DNS. What an IP address, a gateway and DNS are was explained in <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-1-giao-dien-cong-dns">Lesson 9.1</a>; here we only use them to narrow things down.</p>
<p>macOS:</p>
<pre><code class="language-bash">ipconfig getifaddr en0                           # layer 2: is there an address
route -n get default | grep gateway              # who is the gateway
ping -c 3 $(route -n get default | awk '/gateway/{print $2}') | tail -2      # layer 3: reach the router
ping -c 3 1.1.1.1 | tail -2                      # layer 4: the Internet by number
dig +short example.com | head -1                 # layer 5: names to numbers
curl -sS -o /dev/null -m 8 -w '%{http_code} sau %{time_total}s&#92;n' https://example.com      # layer 6: a real website</code></pre>
<div class="out">192.168.1.23
    gateway: 192.168.1.1
3 packets transmitted, 3 packets received, 0.0% packet loss
round-trip min/avg/max/stddev = 2.749/3.778/4.873/0.868 ms
3 packets transmitted, 3 packets received, 0.0% packet loss
round-trip min/avg/max/stddev = 43.843/44.519/45.123/0.525 ms
104.20.23.154
200 sau 0.177986s</div>
<p>Linux:</p>
<pre><code class="language-bash">nmcli -t -f DEVICE,TYPE,STATE device | grep -E '^(en|wl)'
ip -br -4 addr | grep -E '^(en|wl)'
ip route | grep default
ping -c 3 $(ip route | awk '/default/{print $3; exit}') | tail -2
ping -c 3 1.1.1.1 | tail -2
getent hosts example.com | head -1
curl -sS -o /dev/null -m 8 -w '%{http_code} sau %{time_total}s&#92;n' https://example.com</code></pre>
<div class="out">enp3s0:ethernet:connected
enp3s0           UP             192.168.1.23/24 
default via 192.168.1.1 dev enp3s0 proto dhcp src 192.168.1.23 metric 100 
3 packets transmitted, 3 received, 0% packet loss, time 2046ms
rtt min/avg/max/mdev = 0.306/0.332/0.357/0.020 ms
3 packets transmitted, 3 received, 0% packet loss, time 2002ms
rtt min/avg/max/mdev = 41.360/41.507/41.582/0.104 ms
2606:4700:10::ac42:93f3 example.com
200 sau 0.148421s</div>
<p>Windows:</p>
<pre><code class="language-powershell">Get-NetAdapter -Physical | Format-Table Name, Status, LinkSpeed
$ra = (Get-NetRoute -DestinationPrefix 0.0.0.0/0 | Sort-Object RouteMetric | Select-Object -First 1).NextHop
"cong ra: $ra"
Test-Connection $ra -Count 3 | Measure-Object ResponseTime -Average | Select-Object Count, Average
Test-Connection 1.1.1.1 -Count 3 | Measure-Object ResponseTime -Average | Select-Object Count, Average
(Resolve-DnsName example.com -Type A | Select-Object -First 1).IPAddress
(Test-NetConnection example.com -Port 443 -WarningAction SilentlyContinue).TcpTestSucceeded</code></pre>
<div class="out">Name     Status       LinkSpeed
----     ------       ---------
Ethernet Disconnected 0 bps
Wi-Fi    Up           600 Mbps

cong ra: 192.168.1.1

Count          Average
-----          -------
    3 1.66666666666667

Count Average
----- -------
    3      43

172.66.147.243
True</div>
<p>All three machines pass all six layers ("sau" means "after", "cong ra" is the gateway). The addresses in the output were replaced.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — no answer to <code>ping</code> does not prove the network is down.</strong> Many servers and some routers block <code>ping</code> on purpose. If layer 3 is silent but layer 6 still returns 200, the network is fine. Trust the highest layer that works.</p></div>
<h3>What to do for each layer</h3>
<table><thead><tr><th>Stops at</th><th>Often</th><th>Try in this order</th></tr></thead><tbody>
<tr><td>1</td><td>Wi-Fi off, airplane mode, loose cable</td><td>switch on, plug in again, use another port</td></tr>
<tr><td>2</td><td>an address starting with <code>169.254</code></td><td>the machine got no address: disconnect and reconnect Wi-Fi; if others have it too, restart the router</td></tr>
<tr><td>3</td><td>weak signal, wrong network</td><td>move closer to the router, see the section on signal below</td></tr>
<tr><td>4</td><td>provider down, welcome page not accepted</td><td>open any page in a browser, call the provider</td></tr>
<tr><td>5</td><td>the router's DNS is broken</td><td>ask a different DNS server, see below</td></tr>
<tr><td>6</td><td>only one site is dead</td><td>wait, or read the <code>curl</code> error code</td></tr>
</tbody></table>
<p>To find out whether DNS is to blame without changing any setting, ask another DNS server directly: <code>dig @1.1.1.1 example.com +short</code> on Mac and Linux, <code>Resolve-DnsName example.com -Server 1.1.1.1</code> on Windows. If the other server answers and the default one does not, you have found it.</p>
<h3>Three <code>curl</code> error codes that say a lot</h3>
<pre><code class="language-bash">curl -sS -m 5 https://khong-co-that.invalid; echo "ma $?"      # the name does not exist
curl -sS -m 3 http://192.0.2.1; echo "ma $?"      # an address nobody answers
curl -sS -m 3 http://127.0.0.1:9; echo "ma $?"      # the machine is there, nothing on that port</code></pre>
<div class="out">curl: (6) Could not resolve host: khong-co-that.invalid
ma 6
curl: (28) Connection timed out after 3009 milliseconds
ma 28
curl: (7) Failed to connect to 127.0.0.1 port 9 after 0 ms: Couldn't connect to server
ma 7</div>
<table><thead><tr><th>Code</th><th>Meaning</th><th>What it tells you</th></tr></thead><tbody>
<tr><td>6</td><td>the name could not be turned into a number</td><td>nothing yet about the website; it was never found</td></tr>
<tr><td>28</td><td>time ran out, nobody answered</td><td>packets go into the void: a firewall, a wrong address, a machine that is off</td></tr>
<tr><td>7</td><td>refused at once</td><td>the other machine <strong>is alive</strong>, it just has no program on that port</td></tr>
</tbody></table>
<p>"Timed out" and "refused" sound alike and mean opposite things. Refused: someone opened the door and said no. Timed out: you knock and nobody comes.</p>
<h3>Wi-Fi strength as a number</h3>
<p>macOS:</p>
<pre><code class="language-bash">system_profiler SPAirPortDataType | grep -A9 'Current Network' | grep -E 'PHY|Channel|Signal|Rate'</code></pre>
<div class="out">              PHY Mode: 802.11ax
              Channel: 149 (5GHz, 80MHz)
              Signal / Noise: -40 dBm / -88 dBm
              Transmit Rate: 1080</div>
<p>Windows:</p>
<pre><code class="language-powershell">netsh wlan show interfaces | Select-String '^&#92;s+(State|Band|Channel|Signal|Rssi|Receive rate)'</code></pre>
<div class="out">    State                  : connected
    Band                   : 5 GHz
    Channel                : 149
    Receive rate (Mbps)    : 1201
    Signal                 : 95%
    Rssi                   : -37</div>
<p>Read the dBm value: the <strong>closer to 0</strong>, the stronger. −40 is very strong, −60 is good, −70 starts to waver, −80 is almost unusable. <code>Noise</code> is the background; the further the signal is above it the better (here −40 against −88, a distance of 48). These marks come from experience and are not hard limits. On Linux: <code>nmcli device wifi list</code>, not run here because the Linux machine uses a cable.</p>
<p>The full commands also print the network name and hardware addresses. They were filtered out here; do the same before posting to a forum.</p>
<h3>The real case: Wi-Fi that dropped after two minutes</h3>
<p>A Windows 11 laptop. Once connected, everything is excellent: 95% signal, all six layers pass. A few minutes later it drops. The owner reconnects, it works, it drops. A fault that comes and goes will not stand still to be measured, so we ask the log. Windows keeps a separate one for Wi-Fi:</p>
<pre><code class="language-bash">$log = 'Microsoft-Windows-WLAN-AutoConfig/Operational'
Get-WinEvent -FilterHashtable @{ LogName=$log; Id=8001,8003 } -MaxEvents 11 |
  Sort-Object TimeCreated |
  ForEach-Object { '{0:HH:mm:ss}  {1}  {2}' -f $_.TimeCreated, $_.Id, $(if ($_.Id -eq 8001) {'noi duoc'} else {'dut'}) }      # "noi duoc" = connected, "dut" = dropped</code></pre>
<div class="out">21:43:09  8001  noi duoc
21:45:10  8003  dut
21:46:44  8001  noi duoc
21:48:39  8003  dut
21:49:08  8001  noi duoc
21:53:42  8003  dut
21:54:11  8001  noi duoc
21:56:40  8003  dut
21:56:46  8001  noi duoc
21:58:47  8003  dut
22:00:12  8001  noi duoc</div>
<p>8001 means connected ("noi duoc"), 8003 means dropped ("dut"). Subtract neighbouring lines: each connection lived between about <strong>2 and 4½ minutes</strong>. A figure that repeats like that is already a clue: a weak signal drops at random, not so evenly.</p>
<p>Every 8003 carries a reason. Count them by reason:</p>
<pre><code class="language-powershell">Get-WinEvent -FilterHashtable @{ LogName='Microsoft-Windows-WLAN-AutoConfig/Operational'; Id=8003 } | Group-Object { ($_.Message -split "&#96;n" | Select-String 'Reason').ToString().Trim() } | Sort-Object Count -Descending | Format-Table Count, Name -Wrap</code></pre>
<div class="out">Count Name
----- ----
   33 Reason: The network is disconnected by the user.
   20 Reason: The network is disconnected because the user wants to establish a new connection.
    4 Reason: The network is disconnected due to a temporary-disconnect request.
    3 Reason: The network is disconnected by the driver.</div>
<p>33 times "disconnected by the user". Yet the owner never clicked anything.</p>
<h3>Two wrong guesses</h3>
<table><thead><tr><th>No.</th><th>The idea</th><th>Based on</th><th>Why it was not enough</th></tr></thead><tbody>
<tr><td>1</td><td>"Some program disconnects it"</td><td>the words "by the user" in event 8003</td><td>this direction was nearly right, but at that moment there was <strong>no evidence for any particular program</strong>; and it was dropped halfway to chase the second idea</td></tr>
<tr><td>2</td><td>"The Wi-Fi driver or card is faulty"</td><td>signal still 92–95%, same access point, and yet it drops</td><td>the driver was replaced at about 21:50; <strong>at 21:53:42 it dropped again</strong>, and twice more after that. Hypothesis refuted</td></tr>
</tbody></table>
<p>Three lessons sit in that table.</p>
<ul>
  <li><strong>Words in a log mean less than they seem to.</strong> "By the user" here only means <em>somebody called the disconnect function</em> of the Wi-Fi service. A program running under your account is also "the user". It does not say that a finger clicked a mouse.</li>
  <li><strong>Every hypothesis needs a test that could prove it wrong.</strong> "It is the driver" can be tested: change the driver; if it still drops, the idea is wrong. A test that fails still moves you one step forward.</li>
  <li><strong>Do not abandon a hypothesis just because a nicer one appears.</strong> Write both down and remove them one by one, with evidence.</li>
</ul>
<h3>Catching it in the act: who calls the Wi-Fi service</h3>
<p>The question is now clear: <em>which program talks to the Wi-Fi service just before the drop?</em> Windows has a very detailed event recorder called ETW. The person debugging this recorded the source <code>Microsoft-Windows-RPC</code> (calls between programs and services), kept only calls to the Wi-Fi service, and printed the name of the calling process.</p>
<p>Before trusting a trap, <strong>test the trap</strong>: type <code>netsh wlan disconnect</code> yourself and see whether the recording catches it. It did, and it appeared as procedure number 21. The trap works. Then wait for a real drop:</p>
<div class="out">21:58:43.858  taskhostw         ham 0
21:58:43.869  taskhostw         ham 128, 2
21:58:43.899  taskhostw         ham 26
21:58:43.913  taskhostw         ham 0, 1, 22
21:58:43.934  taskhostw         ham 129, 139, 2
21:58:46.817  taskhostw         ham 25
21:58:46.823  taskhostw         ham 127
21:58:47.340  WLAN-AutoConfig   8003</div>
<p>The last column ("ham" means procedure) is the number of the procedure called. <code>taskhostw</code> is the process that runs the scheduled tasks of Windows. It had loaded the library <code>WiFiCloudStore.dll</code>, and the task that matches this library is <strong>CDSSync</strong>, in the <code>WlanSvc</code> group of Windows tasks. Judging by its name and the library it loads, it synchronises Wi-Fi profiles through the cloud; Windows leaves the task's description empty. It called the service at 46.823, and the network dropped at 47.340: <strong>half a second</strong> apart.</p>
<div class="callout warn">
<p><strong>Where is this evidence weak?</strong> Ask yourself before someone else does.</p>
<ul>
  <li>In the real drop there was <strong>no procedure 21</strong>, the disconnect call that the trap caught in the test.</li>
  <li>It has been caught only <strong>once</strong>.</li>
  <li>We do not know what procedures 25 and 127 do. When you do not know, write that you do not know; do not guess.</li>
</ul>
<p>This is a strong coincidence in time, <strong>not yet proof</strong>.</p>
</div>
<h3>The final test: switch it off and count</h3>
<p>How to separate "at the same time" from "caused by": remove the suspect, keep everything else the same, and count. Before, no connection lived longer than five minutes. If the network lives many times longer with the task off, the hypothesis becomes stronger. If it still drops after a few minutes, CDSSync is innocent and we go back to the table.</p>
<p>With the owner's consent the task was disabled at about 22:01:40. Disabled, not deleted. Before you switch something off, know how to switch it back on, and write it down: here it is <code>Enable-ScheduledTask -TaskPath '&#92;Microsoft&#92;Windows&#92;WlanSvc&#92;' -TaskName CDSSync</code> in an administrator window.</p>
<div class="callout ok">
<p><strong>The count</strong> (watched for 45 minutes, asking every 3 seconds, then checked against the laptop's own log):</p>
<ul>
  <li>Before, 21:31–21:58: <strong>8</strong> events 8003, at 21:31, 21:33, 21:35, 21:45, 21:48, 21:53, 21:56 and 21:58.</li>
  <li>After, 22:01–22:46: <strong>0</strong>.</li>
  <li>The new driver was installed at about 21:50, and three more drops followed (21:53, 21:56, 21:58). So the driver is not what made the drops stop.</li>
</ul>
</div>
<p>The conclusion we may write down: <strong>strong evidence, not certainty</strong>. Strong because two things agree: it called the service right at the drop, and with it off the drops stopped. Not certain because it is only 45 minutes, and the reverse test is missing: <strong>switch it back on</strong> and see whether the drops return. A fault that comes and goes can fall silent for a while.</p>
<p>And do not carry this result to other machines as a recipe: "if Wi-Fi drops, disable CDSSync" is a conclusion about <strong>one</strong> machine. What you can carry home is the path: history, reason, hypothesis, test, trap, count.</p>
<h3>What to tell the person</h3>
<p>"Your home network is fine, the phone works. The fault is in this machine: every few minutes something in the background touches the Wi-Fi and the connection drops. I have switched that off as a test. Use it until tonight, and if it drops again, look at the clock and text me." With a time, you have a place to look in the log.</p>
<h3>When to stop and ask someone else</h3>
<ul>
  <li>Every device at home fails from layer 4 up: call the provider and leave the computer alone.</li>
  <li>A company or school network: tell their IT. Do not change DNS or set a fixed address yourself.</li>
  <li>You need the router's admin page and nobody remembers the password: do not press the factory reset button until you have the provider's details in hand.</li>
  <li>Two changes made and it still comes and goes: try a borrowed USB Wi-Fi adapter. If that works well, suspect the built-in card, which is work for a shop.</li>
</ul>
<h3>Going further</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">⏱️</span><div class="lz-nbody"><div class="lz-ntitle">Catching a fault that comes and goes</div><div class="lz-nsub">Every 5 seconds write the time and the results of pinging the router and an outside address to a file. The gap shows whether layer 3 or layer 4 broke.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📶</span><div class="lz-nbody"><div class="lz-ntitle">Measure quality, not only speed</div><div class="lz-nsub">macOS has <code>networkQuality</code>: upload, download and the delay <strong>while the line is busy</strong>. It uses real data volume.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧭</span><div class="lz-nbody"><div class="lz-ntitle">The Windows Wi-Fi report</div><div class="lz-nsub"><code>netsh wlan show wlanreport</code> writes an HTML page about past sessions. It needs administrator rights and contains network names, so do not send it around.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔎</span><div class="lz-nbody"><div class="lz-ntitle">When a VPN is on</div><div class="lz-nsub">The routes change and so does DNS. Ask <code>ip route</code>, <code>scutil --dns</code> or <code>Get-NetRoute</code> before concluding anything.</div></div></div>
</div>
<p>Using <code>curl</code> to time each part of a download is in <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-2-curl">Lesson 9.2</a>; firewalls are in <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">Lesson 9.5</a>.</p>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "A user cannot get online. What do you do?"<br><em>Sample:</em> "I ask whether other devices work, then go from the bottom up: card, address, router, ping by number, DNS, website. I stop at the first layer that fails."<br><em>Follow-up:</em> "Ping 1.1.1.1 works and websites do not. What do you suspect?"</li>
  <li><strong>Intermediate:</strong> "How does connection refused differ from timed out?"<br><em>Sample:</em> "Refused means the target answered that nothing listens there, so the path works. Timed out means no answer at all, usually a firewall, a wrong address or a machine that is off."<br><em>Follow-up:</em> "Can a firewall produce a refusal?"</li>
  <li><strong>Hard:</strong> "Tell me about a fault that came and went."<br><em>Sample:</em> "I give the times from the log, my first hypothesis, the test that refuted it, how I caught the suspect, and the final test. I also say what is still uncertain."<br><em>Follow-up:</em> "How do you know it was the cause and not just happening at the same time?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Is the card connected</td><td><code>Get-NetAdapter -Physical</code></td><td><code>networksetup -listallhardwareports</code></td><td><code>nmcli device</code></td></tr>
<tr><td>This machine's address</td><td><code>Get-NetIPAddress</code></td><td><code>ipconfig getifaddr en0</code></td><td><code>ip -br addr</code></td></tr>
<tr><td>The gateway</td><td><code>Get-NetRoute -DestinationPrefix 0.0.0.0/0</code></td><td><code>route -n get default</code></td><td><code>ip route</code></td></tr>
<tr><td>A name to a number</td><td><code>Resolve-DnsName</code></td><td><code>dig +short</code></td><td><code>getent hosts</code></td></tr>
<tr><td>Try one port</td><td><code>Test-NetConnection name -Port 443</code></td><td><code>nc -vz name 443</code></td><td><code>nc -vz name 443</code></td></tr>
<tr><td>Wi-Fi strength</td><td><code>netsh wlan show interfaces</code></td><td><code>system_profiler SPAirPortDataType</code></td><td><code>nmcli device wifi list</code></td></tr>
<tr><td>Wi-Fi history</td><td>the <code>WLAN-AutoConfig</code> log</td><td><code>/usr/bin/log show</code></td><td><code>journalctl -u NetworkManager</code></td></tr>
</tbody></table>
<p>Not run while writing: <code>nmcli device wifi list</code>, <code>netsh wlan show wlanreport</code>, <code>networkQuality</code>. The RPC recording was made on that very laptop by the person debugging it and is copied here.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>You need:</strong> your own machine, online. Everything only reads, except step 3 where you switch off your own Wi-Fi.</p>
<ol>
  <li>Run the six layers on your machine and write one word for each: passes or stops.</li>
  <li>Run the three <code>curl</code> commands that give 6, 28 and 7. Before each, write down which code you expect.</li>
  <li>Switch Wi-Fi off and run the six layers again. Where does it stop? Switch it back on.</li>
  <li>Read the dBm value next to the router and in the furthest room. How big is the difference?</li>
  <li>Read the real case again. Write down <strong>one more test</strong> that could prove the CDSSync hypothesis wrong.</li>
</ol>
<p><strong>Done when:</strong> someone cries that the Internet is gone, and you can answer "it stops at layer …" instead of "must be the network".</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li><code>ping 1.1.1.1</code> works, but no website opens. Which layer do you check next?<br>A. DNS<br>B. The cable<br>C. The Wi-Fi signal strength<br>D. The address given by the router</li>
  <li><code>curl</code> ends with code 7. What do you know for sure?<br>A. DNS is broken<br>B. The provider is blocking you<br>C. The target answered, but refused<br>D. The target is switched off or the address is wrong</li>
  <li>Event 8003 says "disconnected by the user". What does that prove?<br>A. The owner clicked Disconnect<br>B. The driver crashed<br>C. The router threw the machine out<br>D. Something called the disconnect function</li>
  <li>A task calls the Wi-Fi service half a second before one drop. What is the best next step?<br>A. Announce that it is the cause<br>B. Disable only that and count drops<br>C. Disable it, change the driver and reset the router together<br>D. Ignore it, once is never evidence</li>
  <li>Which Wi-Fi reading is the strongest?<br>A. −38 dBm<br>B. −67 dBm<br>C. −72 dBm<br>D. −85 dBm</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Gateway</span><span class="v">the router, through which every packet leaves</span></div>
  <div class="kv"><span class="k">DHCP</span><span class="v">how the router hands out addresses; when it fails, the machine picks <code>169.254…</code> itself</span></div>
  <div class="kv"><span class="k">DNS</span><span class="v">the service that turns names into numeric addresses</span></div>
  <div class="kv"><span class="k">dBm</span><span class="v">unit of signal strength; negative, and stronger near 0</span></div>
  <div class="kv"><span class="k">Captive portal</span><span class="v">a page that wants a sign-in or consent before letting you online</span></div>
  <div class="kv"><span class="k">ETW</span><span class="v">the detailed event recorder built into Windows</span></div>
  <div class="kv"><span class="k">Correlation</span><span class="v">two things happening together; one need not cause the other</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>A.</strong> Reaching an outside address by number proves everything below DNS works.</li>
  <li><strong>C.</strong> A refusal is an answer. A machine that is off gives a timeout, code 28.</li>
  <li><strong>D.</strong> Programs running under the account count as "the user". You still have to find out which one.</li>
  <li><strong>B.</strong> One change, everything else the same. Changing three things tells you nothing about any of them.</li>
  <li><strong>A.</strong> The values are negative; the one closest to 0 is the strongest.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Ask about other devices first. Then six layers from the bottom, stopping at the first silent one.</li>
  <li>Code 6 is DNS, 28 is nobody answering, 7 is somebody answering "no".</li>
  <li>For faults that come and go, take connect and drop times from the log and measure the gaps.</li>
  <li>"By the user" only means a program called the disconnect function.</li>
  <li>Every hypothesis needs a test that could prove it wrong. At the same time is not yet because of.</li>
</ul>
<p>Next lesson: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">21.6, reading the logs of all three systems</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/wireless-network-connectivity-issues-troubleshooting" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: wireless connectivity troubleshooting</span><span class="lc-sub">how Microsoft reads the Wi-Fi logs and traces</span></span>
</a>
<a class="link-card" href="https://support.apple.com/en-us/101588" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: Mac not connecting over Wi-Fi</span><span class="lc-sub">Apple's steps, including Wireless Diagnostics</span></span>
</a>
<a class="link-card" href="https://networkmanager.dev/docs/api/latest/nmcli.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">nmcli</span><span class="lc-sub">asking about and managing networks on Linux</span></span>
</a>
<a class="link-card" href="https://everything.curl.dev/cmdline/exitcode.html" target="_blank" rel="noopener">
  <span class="lc-ico">🌀</span>
  <span class="lc-body"><span class="lc-title">Everything curl: exit codes</span><span class="lc-sub">the full table of <code>curl</code> error codes</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 21 · Bài 21.5 · Khám và chữa máy bằng lệnh</span>
<h2>"Mất mạng rồi": từ dây cắm tới DNS, và một ca Wi-Fi cứ hai phút lại rớt</h2>
<p class="lead">"Mất mạng rồi, cứu với!" Câu này có thể là: quên bật Wi-Fi, nhà mạng hỏng, tên miền không tra được, hoặc chỉ một trang web đang chết. Người mới tắt bật router, đợi, rồi thử lại. Bài này làm khác: đi qua sáu lớp, mỗi lớp một lệnh, dừng ở lớp đầu tiên không trả lời. Nửa sau là một ca có thật mà cả sáu lớp đều tốt, vậy mà vài phút lại mất mạng, với hai lần đoán sai trên đường đi.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Chỉ ra trong hai phút lỗi nằm ở máy, ở router, ở nhà mạng, ở DNS hay ở trang web.</li>
  <li>Đọc ba mã lỗi của <code>curl</code> và biết mỗi mã loại trừ được gì.</li>
  <li>Đọc sóng Wi-Fi bằng số, không bằng số vạch.</li>
  <li>Lấy lịch sử nối và đứt từ nhật ký Windows.</li>
  <li>Suy luận với một lỗi chập chờn mà không nhảy tới kết luận.</li>
</ul>
</div>
<h3>Hỏi một câu trước: ai bị, và bị ở đâu</h3>
<table><thead><tr><th>Hỏi</th><th>Nếu có</th><th>Nghĩa là</th></tr></thead><tbody>
<tr><td>Điện thoại cùng Wi-Fi có vào được không?</td><td>được</td><td>lỗi ở máy này, không phải nhà mạng</td></tr>
<tr><td>Trang khác có vào được không?</td><td>được</td><td>lỗi ở trang đó, hoặc DNS, hoặc trình duyệt</td></tr>
<tr><td>Máy này bắt Wi-Fi từ điện thoại thì sao?</td><td>được</td><td>lỗi ở router hoặc nhà mạng</td></tr>
<tr><td>Có trang nào hiện ra đòi đăng nhập không?</td><td>có</td><td>Wi-Fi quán, khách sạn: phải bấm đồng ý trước</td></tr>
</tbody></table>
<p>Bốn câu này mất ba mươi giây và loại được hơn nửa số khả năng, chưa cần gõ lệnh nào.</p>
<h3>Sáu lớp, dừng ở lớp đầu tiên im lặng</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Dây hoặc sóng</span><span class="lz-v">card mạng có bật, có nối không</span></div>
  <div class="lz-layer"><span class="lz-k">2. Địa chỉ</span><span class="lz-v">máy đã được router cấp IP chưa</span></div>
  <div class="lz-layer"><span class="lz-k">3. Router</span><span class="lz-v"><code>ping</code> cổng ra có trả lời không</span></div>
  <div class="lz-layer"><span class="lz-k">4. Internet</span><span class="lz-v"><code>ping</code> một địa chỉ bằng số ở ngoài</span></div>
  <div class="lz-layer"><span class="lz-k">5. DNS</span><span class="lz-v">tên có đổi ra số được không</span></div>
  <div class="lz-layer"><span class="lz-k">6. Trang web</span><span class="lz-v">cổng 443 mở, trả mã 200</span></div>
</div>
<p>Vì sao phải đúng thứ tự: lớp trên đứng trên lớp dưới. DNS hỏng thì chưa chắc gì, nhưng nếu router còn chưa trả lời thì khỏi bàn tới DNS. Ý nghĩa của địa chỉ IP, cổng ra và DNS đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-1-giao-dien-cong-dns">Bài 9.1</a>; ở đây ta chỉ dùng chúng để khoanh vùng.</p>
<p>macOS:</p>
<pre><code class="language-bash">ipconfig getifaddr en0                           # lớp 2: có địa chỉ chưa
route -n get default | grep gateway              # cổng ra là ai
ping -c 3 $(route -n get default | awk '/gateway/{print $2}') | tail -2      # lớp 3: tới router
ping -c 3 1.1.1.1 | tail -2                      # lớp 4: ra Internet bằng số
dig +short example.com | head -1                 # lớp 5: tên ra số
curl -sS -o /dev/null -m 8 -w '%{http_code} sau %{time_total}s&#92;n' https://example.com      # lớp 6: web thật</code></pre>
<div class="out">192.168.1.23
    gateway: 192.168.1.1
3 packets transmitted, 3 packets received, 0.0% packet loss
round-trip min/avg/max/stddev = 2.749/3.778/4.873/0.868 ms
3 packets transmitted, 3 packets received, 0.0% packet loss
round-trip min/avg/max/stddev = 43.843/44.519/45.123/0.525 ms
104.20.23.154
200 sau 0.177986s</div>
<p>Linux:</p>
<pre><code class="language-bash">nmcli -t -f DEVICE,TYPE,STATE device | grep -E '^(en|wl)'
ip -br -4 addr | grep -E '^(en|wl)'
ip route | grep default
ping -c 3 $(ip route | awk '/default/{print $3; exit}') | tail -2
ping -c 3 1.1.1.1 | tail -2
getent hosts example.com | head -1
curl -sS -o /dev/null -m 8 -w '%{http_code} sau %{time_total}s&#92;n' https://example.com</code></pre>
<div class="out">enp3s0:ethernet:connected
enp3s0           UP             192.168.1.23/24 
default via 192.168.1.1 dev enp3s0 proto dhcp src 192.168.1.23 metric 100 
3 packets transmitted, 3 received, 0% packet loss, time 2046ms
rtt min/avg/max/mdev = 0.306/0.332/0.357/0.020 ms
3 packets transmitted, 3 received, 0% packet loss, time 2002ms
rtt min/avg/max/mdev = 41.360/41.507/41.582/0.104 ms
2606:4700:10::ac42:93f3 example.com
200 sau 0.148421s</div>
<p>Windows:</p>
<pre><code class="language-powershell">Get-NetAdapter -Physical | Format-Table Name, Status, LinkSpeed
$ra = (Get-NetRoute -DestinationPrefix 0.0.0.0/0 | Sort-Object RouteMetric | Select-Object -First 1).NextHop
"cong ra: $ra"
Test-Connection $ra -Count 3 | Measure-Object ResponseTime -Average | Select-Object Count, Average
Test-Connection 1.1.1.1 -Count 3 | Measure-Object ResponseTime -Average | Select-Object Count, Average
(Resolve-DnsName example.com -Type A | Select-Object -First 1).IPAddress
(Test-NetConnection example.com -Port 443 -WarningAction SilentlyContinue).TcpTestSucceeded</code></pre>
<div class="out">Name     Status       LinkSpeed
----     ------       ---------
Ethernet Disconnected 0 bps
Wi-Fi    Up           600 Mbps

cong ra: 192.168.1.1

Count          Average
-----          -------
    3 1.66666666666667

Count Average
----- -------
    3      43

172.66.147.243
True</div>
<p>Cả ba máy đều qua đủ sáu lớp. Địa chỉ trong các kết quả đã được thay.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>ping</code> không trả lời chưa chắc là mất mạng.</strong> Nhiều máy chủ và cả một số router cố ý chặn <code>ping</code>. Nếu lớp 3 im lặng mà lớp 6 vẫn trả mã 200, mạng đang tốt. Hãy tin lớp cao nhất chạy được.</p></div>
<h3>Hỏng ở lớp nào thì làm gì</h3>
<table><thead><tr><th>Dừng ở</th><th>Hay gặp</th><th>Thử theo thứ tự</th></tr></thead><tbody>
<tr><td>1</td><td>tắt Wi-Fi, chế độ máy bay, dây lỏng</td><td>bật lại, cắm lại, đổi cổng</td></tr>
<tr><td>2</td><td>địa chỉ bắt đầu bằng <code>169.254</code></td><td>máy không được cấp địa chỉ: ngắt rồi nối lại Wi-Fi; các máy khác cũng vậy thì khởi động lại router</td></tr>
<tr><td>3</td><td>sóng yếu, sai mạng</td><td>lại gần router, xem mục sóng ở dưới</td></tr>
<tr><td>4</td><td>nhà mạng hỏng, chưa đăng nhập trang chào</td><td>mở trình duyệt vào một trang bất kỳ, gọi nhà mạng</td></tr>
<tr><td>5</td><td>DNS của router hỏng</td><td>thử hỏi DNS khác, xem khối dưới</td></tr>
<tr><td>6</td><td>chỉ một trang chết</td><td>chờ; hoặc xem mã lỗi của <code>curl</code></td></tr>
</tbody></table>
<p>Muốn biết có phải do DNS không mà chưa đổi cài đặt nào, hãy hỏi thẳng một DNS khác: <code>dig @1.1.1.1 example.com +short</code> trên Mac và Linux, <code>Resolve-DnsName example.com -Server 1.1.1.1</code> trên Windows. DNS khác trả lời mà DNS mặc định thì không: tìm ra rồi.</p>
<h3>Ba mã lỗi của <code>curl</code> nói được rất nhiều</h3>
<pre><code class="language-bash">curl -sS -m 5 https://khong-co-that.invalid; echo "ma $?"      # tên không tồn tại
curl -sS -m 3 http://192.0.2.1; echo "ma $?"      # địa chỉ không ai trả lời
curl -sS -m 3 http://127.0.0.1:9; echo "ma $?"      # có máy, không có chương trình ở cổng đó</code></pre>
<div class="out">curl: (6) Could not resolve host: khong-co-that.invalid
ma 6
curl: (28) Connection timed out after 3009 milliseconds
ma 28
curl: (7) Failed to connect to 127.0.0.1 port 9 after 0 ms: Couldn't connect to server
ma 7</div>
<table><thead><tr><th>Mã</th><th>Nghĩa</th><th>Loại trừ được</th></tr></thead><tbody>
<tr><td>6</td><td>không đổi được tên ra số</td><td>chưa biết gì về trang web, vì còn chưa tìm ra nó</td></tr>
<tr><td>28</td><td>hết giờ, không ai trả lời</td><td>gói tin đi vào khoảng không: tường lửa, sai địa chỉ, máy đích tắt</td></tr>
<tr><td>7</td><td>bị từ chối ngay</td><td>máy đích <strong>đang sống</strong>, chỉ là không có chương trình ở cổng đó</td></tr>
</tbody></table>
<p>"Hết giờ" và "bị từ chối" nghe giống nhau nhưng ngược nhau. Từ chối là có người ra mở cửa và nói không. Hết giờ là gõ mãi không ai ra.</p>
<h3>Sóng Wi-Fi bằng số</h3>
<p>macOS:</p>
<pre><code class="language-bash">system_profiler SPAirPortDataType | grep -A9 'Current Network' | grep -E 'PHY|Channel|Signal|Rate'</code></pre>
<div class="out">              PHY Mode: 802.11ax
              Channel: 149 (5GHz, 80MHz)
              Signal / Noise: -40 dBm / -88 dBm
              Transmit Rate: 1080</div>
<p>Windows:</p>
<pre><code class="language-powershell">netsh wlan show interfaces | Select-String '^&#92;s+(State|Band|Channel|Signal|Rssi|Receive rate)'</code></pre>
<div class="out">    State                  : connected
    Band                   : 5 GHz
    Channel                : 149
    Receive rate (Mbps)    : 1201
    Signal                 : 95%
    Rssi                   : -37</div>
<p>Đọc số dBm: càng <strong>gần 0</strong> càng mạnh. −40 là rất mạnh, −60 là tốt, −70 bắt đầu chập chờn, −80 gần như không dùng được. <code>Noise</code> là tiếng ồn nền; tín hiệu cách tiếng ồn càng xa càng tốt (ở đây −40 với −88, cách 48). Các mốc này là kinh nghiệm, không phải ranh giới cứng. Trên Linux: <code>nmcli device wifi list</code>, chưa chạy ở đây vì máy Linux dùng dây.</p>
<p>Lệnh gốc còn in tên mạng và địa chỉ phần cứng. Bài đã lọc bỏ; bạn cũng nên lọc trước khi gửi lên diễn đàn.</p>
<h3>Ca thật: Wi-Fi nối được hai phút lại rớt</h3>
<p>Một laptop Windows 11. Nối Wi-Fi vào thì mạng rất tốt: sóng 95%, cả sáu lớp đều qua. Vài phút sau rớt. Chủ máy bấm nối lại, lại chạy, lại rớt. Lỗi chập chờn không đứng yên cho ta đo, nên ta hỏi nhật ký. Windows ghi riêng một cuốn cho Wi-Fi:</p>
<pre><code class="language-bash">$log = 'Microsoft-Windows-WLAN-AutoConfig/Operational'
Get-WinEvent -FilterHashtable @{ LogName=$log; Id=8001,8003 } -MaxEvents 11 |
  Sort-Object TimeCreated |
  ForEach-Object { '{0:HH:mm:ss}  {1}  {2}' -f $_.TimeCreated, $_.Id, $(if ($_.Id -eq 8001) {'noi duoc'} else {'dut'}) }      # 8001: nối được, 8003: đứt</code></pre>
<div class="out">21:43:09  8001  noi duoc
21:45:10  8003  dut
21:46:44  8001  noi duoc
21:48:39  8003  dut
21:49:08  8001  noi duoc
21:53:42  8003  dut
21:54:11  8001  noi duoc
21:56:40  8003  dut
21:56:46  8001  noi duoc
21:58:47  8003  dut
22:00:12  8001  noi duoc</div>
<p>Mã 8001 là nối được, 8003 là đứt. Lấy hiệu hai dòng liền nhau: mỗi lần nối sống từ khoảng <strong>2 phút tới 4 phút rưỡi</strong>. Một con số lặp lại như vậy đã là một manh mối: sóng yếu thì rớt lung tung, không đều.</p>
<p>Mỗi dòng 8003 có một câu lý do. Đếm theo lý do:</p>
<pre><code class="language-powershell">Get-WinEvent -FilterHashtable @{ LogName='Microsoft-Windows-WLAN-AutoConfig/Operational'; Id=8003 } | Group-Object { ($_.Message -split "&#96;n" | Select-String 'Reason').ToString().Trim() } | Sort-Object Count -Descending | Format-Table Count, Name -Wrap</code></pre>
<div class="out">Count Name
----- ----
   33 Reason: The network is disconnected by the user.
   20 Reason: The network is disconnected because the user wants to establish a new connection.
    4 Reason: The network is disconnected due to a temporary-disconnect request.
    3 Reason: The network is disconnected by the driver.</div>
<p>33 lần ghi "disconnected by the user", người dùng ngắt. Nhưng chủ máy không hề bấm.</p>
<h3>Hai lần đoán sai</h3>
<table><thead><tr><th>Lần</th><th>Đã nghĩ</th><th>Dựa vào</th><th>Vì sao chưa đủ</th></tr></thead><tbody>
<tr><td>1</td><td>"Có phần mềm nào đó ngắt mạng"</td><td>chữ "by the user" trong mã 8003</td><td>hướng này gần đúng, nhưng lúc nói <strong>chưa có bằng chứng là chương trình nào</strong>; và nó bị bỏ dở để chạy theo ý thứ hai</td></tr>
<tr><td>2</td><td>"Driver hoặc card Wi-Fi lỗi"</td><td>sóng vẫn 92–95%, cùng một điểm phát, mà vẫn đứt</td><td>thay driver khác lúc khoảng 21:50; <strong>21:53:42 lại rớt</strong>, rồi hai lần nữa. Giả thuyết bị bác</td></tr>
</tbody></table>
<p>Ba bài học nằm ngay trong bảng.</p>
<ul>
  <li><strong>Chữ trong nhật ký có nghĩa hẹp hơn ta tưởng.</strong> "By the user" ở đây chỉ nghĩa là có <em>ai đó gọi lệnh ngắt</em> vào dịch vụ Wi-Fi. Một chương trình chạy bằng tài khoản của bạn cũng được ghi là "user". Nó không nói có ngón tay nào bấm chuột.</li>
  <li><strong>Mỗi giả thuyết phải đi kèm một phép thử có thể làm nó sai.</strong> "Do driver" thử được: đổi driver, nếu vẫn rớt là sai. Thử xong mà sai thì đã tiến được một bước, không phải phí công.</li>
  <li><strong>Đừng bỏ một giả thuyết chỉ vì có ý mới hay hơn.</strong> Ghi cả hai ra giấy, loại từng cái bằng bằng chứng.</li>
</ul>
<h3>Bắt quả tang: ai gọi vào dịch vụ Wi-Fi</h3>
<p>Câu hỏi giờ đã rõ: <em>chương trình nào nói chuyện với dịch vụ Wi-Fi ngay trước lúc rớt?</em> Windows có hệ thống ghi sự kiện rất chi tiết tên là ETW. Người gỡ lỗi bật ghi nguồn <code>Microsoft-Windows-RPC</code> (các cuộc gọi giữa chương trình và dịch vụ), chỉ giữ cuộc gọi tới dịch vụ Wi-Fi, in kèm tên tiến trình.</p>
<p>Trước khi tin cái bẫy, phải <strong>thử bẫy</strong>: tự gõ <code>netsh wlan disconnect</code> rồi xem bản ghi có bắt được không. Có, và nó hiện ra là thủ tục số 21. Bẫy hoạt động. Rồi chờ lần rớt thật:</p>
<div class="out">21:58:43.858  taskhostw         ham 0
21:58:43.869  taskhostw         ham 128, 2
21:58:43.899  taskhostw         ham 26
21:58:43.913  taskhostw         ham 0, 1, 22
21:58:43.934  taskhostw         ham 129, 139, 2
21:58:46.817  taskhostw         ham 25
21:58:46.823  taskhostw         ham 127
21:58:47.340  WLAN-AutoConfig   8003</div>
<p>Cột cuối là số thứ tự của thủ tục được gọi. <code>taskhostw</code> là tiến trình chuyên chạy các tác vụ hẹn giờ của Windows. Nó đang nạp thư viện <code>WiFiCloudStore.dll</code>, và tác vụ khớp với thư viện đó là <strong>CDSSync</strong>, nằm trong nhóm tác vụ <code>WlanSvc</code> của Windows. Xét theo tên và thư viện nó nạp thì đây là việc đồng bộ hồ sơ Wi-Fi qua đám mây; phần mô tả của tác vụ thì Windows để trống. Nó gọi vào dịch vụ lúc 46.823, và 47.340 thì mạng đứt: cách nhau <strong>nửa giây</strong>.</p>
<div class="callout warn">
<p><strong>Bằng chứng này yếu ở đâu?</strong> Phải tự hỏi trước khi người khác hỏi.</p>
<ul>
  <li>Trong lần rớt thật <strong>không thấy thủ tục 21</strong>, thủ tục ngắt mà bẫy đã bắt được khi thử.</li>
  <li>Mới bắt được <strong>một lần</strong>.</li>
  <li>Ta không biết thủ tục 25 và 127 làm gì. Không biết thì viết là không biết, đừng đoán.</li>
</ul>
<p>Đây là một tương quan mạnh về thời gian, <strong>chưa phải chứng minh</strong>.</p>
</div>
<h3>Phép thử cuối: tắt nó rồi đếm</h3>
<p>Cách phân biệt "cùng lúc" với "gây ra": bỏ nghi phạm đi, giữ nguyên mọi thứ khác, rồi đếm. Trước khi tắt, mỗi lần nối sống không quá năm phút. Nếu tắt tác vụ rồi mà mạng sống lâu gấp nhiều lần, giả thuyết mạnh lên. Nếu vẫn rớt sau vài phút, CDSSync vô can và ta quay lại bảng.</p>
<p>Với sự đồng ý của chủ máy, tác vụ được tắt lúc khoảng 22:01:40. Tắt chứ không xoá. Trước khi tắt phải biết cách bật lại, và ghi ra giấy: lệnh bật là <code>Enable-ScheduledTask -TaskPath '&#92;Microsoft&#92;Windows&#92;WlanSvc&#92;' -TaskName CDSSync</code>, chạy trong cửa sổ quản trị.</p>
<div class="callout ok">
<p><strong>Kết quả đếm</strong> (canh 45 phút, mỗi 3 giây hỏi một lần, rồi đối chiếu với nhật ký của chính laptop):</p>
<ul>
  <li>Trước khi tắt, 21:31–21:58: <strong>8 lần</strong> ghi 8003, lúc 21:31, 21:33, 21:35, 21:45, 21:48, 21:53, 21:56, 21:58.</li>
  <li>Sau khi tắt, 22:01–22:46: <strong>0 lần</strong>.</li>
  <li>Driver mới được cài lúc khoảng 21:50, và sau đó vẫn rớt ba lần (21:53, 21:56, 21:58). Vậy driver không phải thứ làm hết rớt.</li>
</ul>
</div>
<p>Kết luận được phép viết: <strong>bằng chứng mạnh, chưa chắc chắn</strong>. Mạnh vì hai thứ khớp nhau: nó gọi vào dịch vụ đúng lúc rớt, và tắt nó đi thì hết rớt. Chưa chắc vì mới có 45 phút, và chưa làm phép thử ngược: <strong>bật lại</strong> xem mạng có rớt trở lại không. Lỗi chập chờn có thể tự im một lúc rồi quay lại.</p>
<p>Và đừng mang kết quả này đi áp dụng ngay cho máy khác: "Wi-Fi rớt thì tắt CDSSync" là kết luận cho <strong>một</strong> máy. Cái mang về được là cách đi: lịch sử, lý do, giả thuyết, phép thử, bẫy, đếm.</p>
<h3>Nói gì với người nhờ</h3>
<p>"Mạng nhà mình tốt, điện thoại vẫn vào. Lỗi nằm ở máy này: cứ vài phút có một việc chạy ngầm đụng vào Wi-Fi rồi mạng đứt. Cháu đã tắt thử việc đó. Bác dùng tới tối, nếu còn rớt thì nhìn giờ rồi nhắn cháu." Có giờ là có chỗ để tra nhật ký.</p>
<h3>Khi nào dừng và nhờ người khác</h3>
<ul>
  <li>Mọi thiết bị trong nhà cùng mất từ lớp 4: gọi nhà mạng, đừng sửa máy.</li>
  <li>Mạng công ty, trường: báo IT. Đừng tự đổi DNS hay địa chỉ tĩnh.</li>
  <li>Phải vào trang quản trị router mà chủ nhà không nhớ mật khẩu: đừng bấm nút khôi phục cài đặt gốc khi chưa có thông tin nhà mạng trong tay.</li>
  <li>Đổi thử hai thứ mà vẫn chập chờn: thử bằng USB Wi-Fi mượn. USB chạy tốt thì nghi card trong máy, việc của thợ.</li>
</ul>
<h3>Nâng cao</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">⏱️</span><div class="lz-nbody"><div class="lz-ntitle">Bắt lỗi chập chờn</div><div class="lz-nsub">Cứ 5 giây ghi giờ và kết quả ping router, ping ngoài vào một tệp. Chỗ đứt sẽ cho biết đứt ở lớp 3 hay lớp 4.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📶</span><div class="lz-nbody"><div class="lz-ntitle">Đo chất lượng, không chỉ tốc độ</div><div class="lz-nsub">macOS có <code>networkQuality</code>: đo tải lên, tải xuống cùng độ trễ <strong>khi mạng đang bận</strong>. Tốn dung lượng thật.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧭</span><div class="lz-nbody"><div class="lz-ntitle">Báo cáo Wi-Fi của Windows</div><div class="lz-nsub"><code>netsh wlan show wlanreport</code> viết một trang HTML về các phiên nối. Cần quyền quản trị; trong đó có tên mạng, đừng gửi bừa.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔎</span><div class="lz-nbody"><div class="lz-ntitle">Khi có VPN</div><div class="lz-nsub">Bảng đường đi đổi, DNS cũng đổi. Hỏi <code>ip route</code>, <code>scutil --dns</code> hay <code>Get-NetRoute</code> trước khi kết luận.</div></div></div>
</div>
<p>Cách dùng <code>curl</code> để đo từng đoạn của một lần tải ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-2-curl">Bài 9.2</a>; tường lửa ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-5-tuong-lua">Bài 9.5</a>.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Người dùng nói không vào được mạng. Em làm gì?"<br><em>Mẫu:</em> "Hỏi thiết bị khác có vào được không, rồi đi từ dưới lên: card, địa chỉ, router, ping ra ngoài bằng số, DNS, trang web. Dừng ở lớp đầu tiên hỏng."<br><em>Đào sâu:</em> "Ping 1.1.1.1 được mà mở web không được thì nghi gì?"</li>
  <li><strong>Trung bình:</strong> "Connection refused khác timed out thế nào?"<br><em>Mẫu:</em> "Refused là máy đích trả lời rằng không có gì ở cổng đó, vậy đường đi thông. Timed out là không có trả lời, thường do tường lửa, sai địa chỉ hay máy tắt."<br><em>Đào sâu:</em> "Tường lửa có thể tạo ra refused không?"</li>
  <li><strong>Khó:</strong> "Kể một lỗi chập chờn em từng gỡ."<br><em>Mẫu:</em> "Em kể mốc giờ từ nhật ký, giả thuyết đầu tiên, phép thử làm nó sai, rồi cách em bắt được nghi phạm và phép thử cuối. Em nói cả phần còn chưa chắc."<br><em>Đào sâu:</em> "Làm sao em biết đó là nguyên nhân chứ không chỉ xảy ra cùng lúc?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Windows (PowerShell)</th><th>macOS</th><th>Linux</th></tr></thead><tbody>
<tr><td>Card có nối không</td><td><code>Get-NetAdapter -Physical</code></td><td><code>networksetup -listallhardwareports</code></td><td><code>nmcli device</code></td></tr>
<tr><td>Địa chỉ của máy</td><td><code>Get-NetIPAddress</code></td><td><code>ipconfig getifaddr en0</code></td><td><code>ip -br addr</code></td></tr>
<tr><td>Cổng ra</td><td><code>Get-NetRoute -DestinationPrefix 0.0.0.0/0</code></td><td><code>route -n get default</code></td><td><code>ip route</code></td></tr>
<tr><td>Đổi tên ra số</td><td><code>Resolve-DnsName</code></td><td><code>dig +short</code></td><td><code>getent hosts</code></td></tr>
<tr><td>Thử một cổng</td><td><code>Test-NetConnection ten -Port 443</code></td><td><code>nc -vz ten 443</code></td><td><code>nc -vz ten 443</code></td></tr>
<tr><td>Sóng Wi-Fi</td><td><code>netsh wlan show interfaces</code></td><td><code>system_profiler SPAirPortDataType</code></td><td><code>nmcli device wifi list</code></td></tr>
<tr><td>Lịch sử Wi-Fi</td><td>nhật ký <code>WLAN-AutoConfig</code></td><td><code>/usr/bin/log show</code></td><td><code>journalctl -u NetworkManager</code></td></tr>
</tbody></table>
<p>Chưa chạy khi soạn bài: <code>nmcli device wifi list</code>, <code>netsh wlan show wlanreport</code>, <code>networkQuality</code>. Bản ghi RPC do người gỡ lỗi đo trên chính laptop đó, bài chép lại.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Bạn cần:</strong> máy của bạn đang có mạng. Chỉ đọc, trừ bước 3 bạn tự tắt Wi-Fi của mình.</p>
<ol>
  <li>Chạy sáu lớp trên máy bạn, ghi kết quả từng lớp bằng một chữ: qua hay dừng.</li>
  <li>Chạy ba lệnh <code>curl</code> cho ra mã 6, 28, 7. Trước khi chạy, viết ra bạn đoán mã nào.</li>
  <li>Tắt Wi-Fi, chạy lại sáu lớp. Dừng ở lớp nào? Bật lại.</li>
  <li>Lấy số dBm khi ngồi cạnh router và ở phòng xa nhất. Chênh bao nhiêu?</li>
  <li>Đọc lại ca thật. Viết ra <strong>một phép thử khác</strong> có thể làm giả thuyết CDSSync sai.</li>
</ol>
<p><strong>Đạt khi:</strong> có ai kêu mất mạng, bạn nói được "dừng ở lớp mấy" thay vì "chắc tại mạng".</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li><code>ping 1.1.1.1</code> chạy tốt mà không trang web nào mở được. Kiểm lớp nào tiếp?<br>A. DNS<br>B. Dây mạng<br>C. Độ mạnh sóng Wi-Fi<br>D. Địa chỉ do router cấp</li>
  <li><code>curl</code> kết thúc với mã 7. Bạn biết chắc điều gì?<br>A. DNS bị hỏng<br>B. Nhà mạng đang chặn<br>C. Máy đích có trả lời, nhưng từ chối<br>D. Máy đích tắt hoặc sai địa chỉ</li>
  <li>Mã 8003 ghi "disconnected by the user". Điều đó chứng minh gì?<br>A. Chủ máy đã bấm Ngắt<br>B. Driver bị sập<br>C. Router đuổi máy ra<br>D. Có thứ gì đó gọi lệnh ngắt</li>
  <li>Một tác vụ gọi vào dịch vụ Wi-Fi nửa giây trước một lần rớt. Bước tiếp theo tốt nhất?<br>A. Công bố đó là nguyên nhân<br>B. Chỉ tắt nó rồi đếm số lần rớt<br>C. Tắt nó, đổi driver và khôi phục router cùng lúc<br>D. Bỏ qua, một lần thì không tính</li>
  <li>Số đo Wi-Fi nào mạnh nhất?<br>A. −38 dBm<br>B. −67 dBm<br>C. −72 dBm<br>D. −85 dBm</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cổng ra (gateway)</span><span class="v">router, nơi mọi gói tin đi qua để ra ngoài</span></div>
  <div class="kv"><span class="k">DHCP</span><span class="v">cách router cấp địa chỉ cho máy; thất bại thì máy tự đặt <code>169.254…</code></span></div>
  <div class="kv"><span class="k">DNS</span><span class="v">dịch vụ đổi tên ra địa chỉ số</span></div>
  <div class="kv"><span class="k">dBm</span><span class="v">đơn vị độ mạnh sóng, số âm, càng gần 0 càng mạnh</span></div>
  <div class="kv"><span class="k">Trang chào (captive portal)</span><span class="v">trang bắt đăng nhập hoặc đồng ý trước khi cho ra mạng</span></div>
  <div class="kv"><span class="k">ETW</span><span class="v">hệ thống ghi sự kiện chi tiết có sẵn trong Windows</span></div>
  <div class="kv"><span class="k">Tương quan</span><span class="v">hai việc xảy ra cùng lúc; chưa chắc việc này gây ra việc kia</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>A.</strong> Ra được ngoài bằng số là mọi lớp dưới DNS đều đang chạy.</li>
  <li><strong>C.</strong> Từ chối cũng là trả lời. Máy tắt thì hết giờ, mã 28.</li>
  <li><strong>D.</strong> Chương trình chạy bằng tài khoản đó cũng tính là "user". Còn phải tìm xem là chương trình nào.</li>
  <li><strong>B.</strong> Đổi một thứ, giữ nguyên phần còn lại. Đổi ba thứ thì không biết thứ nào có tác dụng.</li>
  <li><strong>A.</strong> Các số đều âm; số nào gần 0 nhất là mạnh nhất.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Hỏi thiết bị khác trước. Rồi đi sáu lớp từ dưới lên, dừng ở lớp đầu tiên im lặng.</li>
  <li>Mã 6 là DNS, 28 là không ai trả lời, 7 là có người trả lời "không".</li>
  <li>Lỗi chập chờn: lấy giờ nối và đứt từ nhật ký rồi tính khoảng cách.</li>
  <li>"By the user" chỉ nghĩa là có chương trình gọi lệnh ngắt.</li>
  <li>Mỗi giả thuyết cần một phép thử có thể làm nó sai. Cùng lúc chưa phải là gây ra.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">21.6, đọc log của cả ba hệ</a>.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/troubleshoot/windows-client/networking/wireless-network-connectivity-issues-troubleshooting" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: gỡ lỗi kết nối Wi-Fi</span><span class="lc-sub">cách Microsoft đọc nhật ký và bản ghi Wi-Fi</span></span>
</a>
<a class="link-card" href="https://support.apple.com/en-us/101588" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple: Mac không vào được mạng qua Wi-Fi</span><span class="lc-sub">các bước của Apple, gồm Chẩn đoán không dây</span></span>
</a>
<a class="link-card" href="https://networkmanager.dev/docs/api/latest/nmcli.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐧</span>
  <span class="lc-body"><span class="lc-title">nmcli</span><span class="lc-sub">hỏi và quản lý mạng trên Linux</span></span>
</a>
<a class="link-card" href="https://everything.curl.dev/cmdline/exitcode.html" target="_blank" rel="noopener">
  <span class="lc-ico">🌀</span>
  <span class="lc-body"><span class="lc-title">Everything curl: mã thoát</span><span class="lc-sub">bảng đầy đủ các mã lỗi của <code>curl</code></span></span>
</a>
</div>
`,
};
