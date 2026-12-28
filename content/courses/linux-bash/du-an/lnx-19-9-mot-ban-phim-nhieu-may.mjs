export default {
  title: "19.9 — One keyboard, many machines: SSH to all of them, status script, NAT and VPN|||19.9 — Một bàn phím, nhiều máy: SSH, script gom tình trạng, NAT và VPN",
  slug: "lnx-19-9-mot-ban-phim-nhieu-may",
  type: 'LESSON',
  isFreePreview: true,
  description: "Chạy một lệnh trên nhiều máy, so vân tay, chép tệp, đọc log từ xa, script báo máy tắt mà không treo; NAT, VPN, Tailscale từ đầu; máy Windows.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 19 · Lesson 19.9 · Remote control</span>
<h2>One keyboard, many machines</h2>
<p class="lead">You have a laptop, a Linux machine in the corner, a rented server, perhaps a Windows machine too. Instead of walking to each one, you sit still and ask all four: is there disk space left, any errors, did last night's job finish? This lesson builds a practice room of three "machines" on your own computer so that you can try everything without fear, then answers the question everybody meets: why can you no longer reach your home machine once you leave the house?</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Give each machine a short name, and check its fingerprint before trusting it.</li>
  <li>Run one command on many machines, copy files both ways, read logs remotely.</li>
  <li>Write a script that collects the state of all machines; one that is off is <strong>reported</strong>, never waited on forever.</li>
  <li>Explain NAT, VPN and Tailscale in your own words.</li>
  <li>Know what stays the same and what changes when the other side is Windows.</li>
</ul>
</div>
<div class="callout ok">
<p><strong>Study first:</strong> <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Lesson 9.3 on SSH</a> (keys, the config file, tunnels) and <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-4-scp-rsync">Lesson 9.4 on copying files</a>. This lesson uses them and does not teach them again. Every machine name here is invented.</p>
</div>
<h3>Quick reminder: who keeps what</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🔑</span><div class="lz-nbody"><div class="lz-ntitle">Private key: <code>id_ed25519</code></div><div class="lz-nsub">Stays on <strong>your machine</strong>, never copied anywhere. Whoever has this file can log in as you.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔒</span><div class="lz-nbody"><div class="lz-ntitle">Public key: <code>id_ed25519.pub</code></div><div class="lz-nsub">Like a padlock. Give it to a machine and you can enter that machine. No harm if others see it.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📋</span><div class="lz-nbody"><div class="lz-ntitle"><code>~/.ssh/authorized_keys</code></div><div class="lz-nsub">On the <strong>other machine</strong>: the list of padlocks that are allowed in.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🖐️</span><div class="lz-nbody"><div class="lz-ntitle"><code>~/.ssh/known_hosts</code></div><div class="lz-nsub">On your machine: fingerprints of the servers you have met.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📇</span><div class="lz-nbody"><div class="lz-ntitle"><code>~/.ssh/config</code></div><div class="lz-nsub">Your address book: short name → address, account, key.</div></div></div>
</div>
<p>There are <strong>two</strong> key pairs, not one. Yours proves "I am An". The server's proves "I really am that machine". The fingerprint belongs to the second pair.</p>
<p>A real address book looks like this. From now on you type <code>ssh may-nha</code> instead of a long line:</p>
<pre><code class="language-text">Host may-nha
    HostName 192.168.1.23
    User an
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes

Host may-win
    HostName 192.168.1.40
    User an

Host *
    ConnectTimeout 5
    ServerAliveInterval 30</code></pre>
<p>SSH reads from top to bottom and keeps the <strong>first</strong> value it finds, so specific entries go first and <code>Host *</code> goes last. <code>ConnectTimeout 5</code> is well worth having: when a machine is off you know after 5 seconds, instead of staring at a frozen screen.</p>
<h3>Build the practice room: three "machines" on one</h3>
<p>To practise safely, we start three small SSH servers on your own computer. They listen only on <code>127.0.0.1</code>, so nobody on the network can touch them. They have their own keys, folders and address book, and <strong>do not touch your <code>~/.ssh</code></strong>. In zsh, turn on <code>setopt interactivecomments</code> before pasting.</p>
<pre><code class="language-bash">mkdir -p ~/thu-linux &amp;&amp; cd ~/thu-linux
cat &gt; dung-lab.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
<span class="tok-comment"># Build three practice SSH "machines" on your own computer, listening on 127.0.0.1 only</span>
set -eu
L="$HOME/thu-linux/nhieu-may"
[ ! -e "$L" ] || { echo "da co $L; doi ten no roi chay lai"; exit 1; }
mkdir -p "$L/khoa"; chmod 700 "$L" "$L/khoa"; cd "$L"
ssh-keygen -q -t ed25519 -N '' -C 'khoa-hoc' -f khoa/id_hoc
cp khoa/id_hoc.pub khoa/duoc-vao; chmod 600 khoa/duoc-vao

cong=21531
for m in may-web may-db may-log; do
  mkdir -p "$m/nhat-ky"; echo "$m" &gt; "$m/ten-may"
  awk -v m="$m" 'BEGIN { for (i = 1; i &lt;= 2000; i++)
    print "10:" sprintf("%02d", i % 60), (i % 700 == 0 ? "ERROR" : "INFO"), m, "yeu cau so", i }' &gt; "$m/nhat-ky/app.log"
  ssh-keygen -q -t ed25519 -N '' -C "$m" -f "khoa/$m"
  cat &gt; "$m/sshd.conf" &lt;&lt;CONF
Port $cong
ListenAddress 127.0.0.1
HostKey "$L/khoa/$m"
AuthorizedKeysFile "$L/khoa/duoc-vao"
PidFile "$L/$m/sshd.pid"
PasswordAuthentication no
UsePAM no
StrictModes no
SetEnv HOME="$L/$m"
Subsystem sftp internal-sftp -d "$L/$m"
CONF
  /usr/sbin/sshd -f "$L/$m/sshd.conf" -E "$L/$m/sshd.log"
  cong=$((cong + 1))
done

cat &gt; ssh_config &lt;&lt;CONF
Host may-web
    HostName 127.0.0.1
    Port 21531
Host may-db
    HostName 127.0.0.1
    Port 21532
Host may-log
    HostName 127.0.0.1
    Port 21533
Host may-tat
    HostName 127.0.0.1
    Port 21539
Host may-xa
    HostName 192.0.2.10
Host may-*
    IdentityFile "$L/khoa/id_hoc"
    IdentitiesOnly yes
    UserKnownHostsFile "$L/known_hosts"
    ConnectTimeout 3
CONF
echo "xong: $L"
EOF
bash dung-lab.sh</code></pre>
<div class="out">xong: /Users/an/thu-linux/nhieu-may</div>
<p>The new address book <code>ssh_config</code> holds five names: three running machines, <code>may-tat</code> (a port nobody listens on, playing a machine that is off) and <code>may-xa</code> (address <code>192.0.2.10</code>, a range reserved for documentation, so no real machine is ever there). Because the address book is separate, every command in the practice room carries <code>-F ssh_config</code>. For your real machines, leave that part out.</p>
<div class="callout warn">
<p><strong>Three things to know about this room.</strong> One: it allows logging in to your own account with the practice key, so switch it off when you finish (the command is in Practice). Two: the three "machines" share one account and one disk; only the home folder differs. Three: this was really run on macOS; on Linux you may have to install the <code>openssh-server</code> package first, and that part has not been re-checked.</p>
</div>
<h3>Meeting a machine for the first time: compare fingerprints</h3>
<p>Go into the practice folder and try to connect, forbidding SSH to ask questions (<code>BatchMode=yes</code>, exactly how a script behaves):</p>
<pre><code class="language-bash">cd ~/thu-linux/nhieu-may
ssh -F ssh_config -o BatchMode=yes may-web 'cat ~/ten-may'</code></pre>
<div class="out">Host key verification failed.</div>
<p>Refused, and that is good. SSH has never met this machine, so it does not trust it. In normal mode it prints the fingerprint and asks yes/no. Most people type <code>yes</code> without reading. The right way is to compare two numbers from <strong>two different routes</strong>: one over the network, one from the machine itself (standing in front of it, or on the provider's page).</p>
<pre><code class="language-bash">ssh-keyscan -p 21531 127.0.0.1 2&gt;/dev/null | ssh-keygen -lf -
ssh-keygen -lf khoa/may-web.pub</code></pre>
<div class="out">256 SHA256:QJXUBQkB/COBFVQt8dZ0pFNlzJeTrdrqjDAEKZj7Aoc [127.0.0.1]:21531 (ED25519)
256 SHA256:QJXUBQkB/COBFVQt8dZ0pFNlzJeTrdrqjDAEKZj7Aoc may-web (ED25519)</div>
<p>The first line asked over the network, the second read the key file on the spot. Accept only if every character matches. Yours will be a different string, because the keys are created fresh each time.</p>
<pre><code class="language-bash">ssh -F ssh_config -o StrictHostKeyChecking=accept-new may-web 'cat ~/ten-may'
ssh -F ssh_config may-web 'cat ~/ten-may; tail -1 ~/nhat-ky/app.log'
for m in may-db may-log; do ssh -F ssh_config -o StrictHostKeyChecking=accept-new "$m" 'cat ~/ten-may'; done</code></pre>
<div class="out">Warning: Permanently added '[127.0.0.1]:21531' (ED25519) to the list of known hosts.
may-web
may-web
10:20 INFO may-web yeu cau so 2000
Warning: Permanently added '[127.0.0.1]:21532' (ED25519) to the list of known hosts.
may-db
Warning: Permanently added '[127.0.0.1]:21533' (ED25519) to the list of known hosts.
may-log</div>
<p><code>accept-new</code> means: remember a new machine, but still block a known one whose fingerprint <strong>changed</strong>. The second connection to <code>may-web</code> shows no warning. For the other two machines you should compare fingerprints the same way before accepting.</p>
<p>What happens when a fingerprint changes? We swap the key of <code>may-log</code>, as if that machine had just been reinstalled:</p>
<pre><code class="language-bash">kill "$(cat may-log/sshd.pid)"; sleep 1
rm khoa/may-log khoa/may-log.pub
ssh-keygen -q -t ed25519 -N '' -C may-log -f khoa/may-log
/usr/sbin/sshd -f "$PWD/may-log/sshd.conf" -E "$PWD/may-log/sshd.log"
ssh -F ssh_config may-log 'cat ~/ten-may'; echo "ma thoat: $?"</code></pre>
<div class="out">@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
IT IS POSSIBLE THAT SOMEONE IS DOING SOMETHING NASTY!
Someone could be eavesdropping on you right now (man-in-the-middle attack)!
It is also possible that a host key has just been changed.
The fingerprint for the ED25519 key sent by the remote host is
SHA256:L3dbwD7O9toHNg5sXcQcba6f8W53qAKvENMF/Bu5fPo.
Please contact your system administrator.
Add correct host key in /Users/an/thu-linux/nhieu-may/known_hosts to get rid of this message.
Offending ED25519 key in /Users/an/thu-linux/nhieu-may/known_hosts:3
Host key for [127.0.0.1]:21533 has changed and you have requested strict checking.
Host key verification failed.
ma thoat: 255</div>
<p>SSH refuses to connect. It cannot know whether the reason is "reinstalled" or "someone in the middle", so it leaves the question to you. Ask whoever runs the machine, compare the new fingerprint, and only when it matches remove that <strong>one</strong> old line:</p>
<pre><code class="language-bash">ssh-keygen -lf khoa/may-log.pub
ssh-keygen -R '[127.0.0.1]:21533' -f known_hosts
ssh -F ssh_config -o StrictHostKeyChecking=accept-new may-log 'cat ~/ten-may'</code></pre>
<div class="out">256 SHA256:L3dbwD7O9toHNg5sXcQcba6f8W53qAKvENMF/Bu5fPo may-log (ED25519)
# Host [127.0.0.1]:21533 found: line 3
known_hosts updated.
Original contents retained as known_hosts.old
Warning: Permanently added '[127.0.0.1]:21533' (ED25519) to the list of known hosts.
may-log</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>StrictHostKeyChecking=no</code> "to avoid the hassle".</strong> Many guides, and AI assistants too, offer this line so that scripts do not stop. It makes SSH accept any machine, which throws away the protection against someone in the middle. In a script, use <code>accept-new</code> for the first meeting, or load a <code>known_hosts</code> that was checked beforehand.</p></div>
<h3>One command, many machines</h3>
<pre><code class="language-bash">for m in may-web may-db may-log; do
  echo "== $m"
  ssh -F ssh_config "$m" 'grep -c ERROR ~/nhat-ky/app.log'
done</code></pre>
<div class="out">== may-web
2
== may-db
2
== may-log
2</div>
<p>Write the command in <strong>single</strong> quotes so that <code>~</code>, <code>$</code> and <code>*</code> are understood on the other machine. With double quotes your own machine replaces them before sending, a mistake that is very hard to see.</p>
<p>The list of machines should live in a file. And right here sits the most famous trap of looping over SSH:</p>
<pre><code class="language-bash">printf '%s&#92;n' may-web may-db may-log &gt; ds-may.txt
echo "thieu -n:"
while read -r m; do ssh -F ssh_config "$m" 'cat ~/ten-may'; done &lt; ds-may.txt
echo "co -n:"
while read -r m; do ssh -n -F ssh_config "$m" 'cat ~/ten-may'; done &lt; ds-may.txt</code></pre>
<div class="out">thieu -n:
may-web
co -n:
may-web
may-db
may-log</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the loop only visits the first machine.</strong> <code>ssh</code> inherits the loop's input and reads the rest of <code>ds-may.txt</code>. There is no error, only missing machines, so it is easy to believe all three are done. Add <code>-n</code> so that <code>ssh</code> reads no input.</p></div>
<h3>What kind of failure? Read the exit code</h3>
<pre><code class="language-bash">ssh -F ssh_config -o BatchMode=yes may-tat true; echo "ma thoat: $?"
time ssh -F ssh_config -o BatchMode=yes may-xa true; echo "ma thoat: $?"
ssh -F ssh_config may-web 'ls /khong-co'; echo "ma thoat: $?"</code></pre>
<div class="out">ssh: connect to host 127.0.0.1 port 21539: Connection refused
ma thoat: 255
ssh: connect to host 192.0.2.10 port 22: Operation timed out

real	0m3.014s
user	0m0.003s
sys	0m0.003s
ma thoat: 255
ls: /khong-co: No such file or directory
ma thoat: 1</div>
<p>Different failures tell different stories:</p>
<table><thead><tr><th>You see</th><th>Exit code</th><th>It means</th></tr></thead><tbody>
<tr><td><code>Connection refused</code></td><td>255</td><td>the machine was reached, but nobody listens on that port: <code>sshd</code> is off, or wrong port</td></tr>
<tr><td><code>Operation timed out</code></td><td>255</td><td>no answer at all: machine off, wrong address, or a firewall silently dropping packets</td></tr>
<tr><td><code>Permission denied (publickey)</code></td><td>255</td><td><code>sshd</code> was reached, but the key was not accepted</td></tr>
<tr><td>An error from the command itself</td><td>the remote command's code</td><td>SSH is fine, the job you asked for failed</td></tr>
</tbody></table>
<p>On Linux the second line usually says <code>Connection timed out</code>. The short rule: <strong>255 is about SSH, any other number is about the command</strong> (unless that command itself returns 255, which is rare).</p>
<h3>Copy files, and check they arrived</h3>
<pre><code class="language-bash">echo 'muc_log=canh-bao' &gt; cau-hinh.txt
for m in may-web may-db may-log; do
  scp -q -F ssh_config cau-hinh.txt "$m":cau-hinh.txt &amp;&amp; ssh -n -F ssh_config "$m" 'cksum ~/cau-hinh.txt'
done
cksum cau-hinh.txt
mkdir -p gom &amp;&amp; scp -q -F ssh_config may-db:nhat-ky/app.log gom/may-db.log &amp;&amp; wc -l gom/may-db.log</code></pre>
<div class="out">2889564201 17 /Users/an/thu-linux/nhieu-may/may-web/cau-hinh.txt
2889564201 17 /Users/an/thu-linux/nhieu-may/may-db/cau-hinh.txt
2889564201 17 /Users/an/thu-linux/nhieu-may/may-log/cau-hinh.txt
2889564201 17 cau-hinh.txt
    2000 gom/may-db.log</div>
<p>Three <code>cksum</code> numbers equal to the original: the files arrived intact. For many files, or whole folders, use <code>rsync</code> from <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-4-scp-rsync">Lesson 9.4</a>.</p>
<h3>Read logs remotely: filter on the other side</h3>
<pre><code class="language-bash">ssh -F ssh_config may-web 'cat ~/nhat-ky/app.log' | wc -c
ssh -F ssh_config may-web 'grep ERROR ~/nhat-ky/app.log' | wc -c
for m in may-web may-db may-log; do
  ssh -n -F ssh_config "$m" 'grep ERROR ~/nhat-ky/app.log | tail -1' | sed "s/^/[$m] /"
done</code></pre>
<div class="out">   68895
      71
[may-web] 10:20 ERROR may-web yeu cau so 1400
[may-db] 10:20 ERROR may-db yeu cau so 1400
[may-log] 10:20 ERROR may-log yeu cau so 1400</div>
<p>For the same question, "any errors?", copying the whole log takes 68,895 bytes, while filtering on the other side first takes 71. With a log of several GB, that is minutes against a second. The last part puts the machine's name in front of each line, because once several machines are mixed, an error line without a name is useless.</p>
<p>On a real Linux machine with systemd, the first three questions are usually:</p>
<pre><code class="language-bash">ssh may-linux 'systemctl is-system-running
systemctl --failed --no-legend --no-pager | wc -l
journalctl -b -p err --no-pager -q | wc -l'</code></pre>
<div class="out">degraded
1
162</div>
<p>Reading it: <code>degraded</code> means the machine runs but some service failed; <code>1</code> is the number of failed services; <code>162</code> is the number of error-level lines since this boot. The last number sounds frightening, but many of those lines are usually harmless complaints from hardware. The failed service is what to look at first. To follow live, or to bring a time window home:</p>
<pre><code class="language-bash">ssh may-nha 'journalctl -u nginx -f'                 # follow it live, Ctrl+C to stop
ssh may-nha 'journalctl -u nginx --since "1 hour ago" --no-pager' &gt; nginx.log      # bring one hour home</code></pre>
<h3>Give long jobs to tmux</h3>
<p>When the network drops or the laptop closes, a command running over SSH may die with it. <code>tmux</code> keeps the working session <strong>on the other machine</strong>:</p>
<pre><code class="language-bash">ssh -t may-nha 'tmux new -A -s viec'      # enter the session "viec"; create it if missing
<span class="tok-comment"># … start the long job, then press Ctrl+B, release, press D to leave</span>
ssh may-nha 'tmux ls'                     # from your machine, ask whether it is still alive</code></pre>
<p>You studied it in <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-4-job-chay-nen">Lesson 5.4</a>. What is new is <code>-t</code>: when you pass a command, SSH does not provide a terminal, and <code>tmux</code> needs one. (The other machine must have <code>tmux</code> installed. This part follows the documentation; no output was re-run for this lesson.)</p>
<h3>A status script: a dead machine is reported, not waited for</h3>
<p>Now put it together. We want one command that asks every machine and answers within seconds, even when some are off. That wish leads to these decisions:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Ask in parallel</span><span class="lz-d">one process per machine, so a slow one does not hold up the rest</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Two time limits</span><span class="lz-d"><code>ConnectTimeout</code> for connecting, <code>HAN</code> for the whole command</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">One answer file per machine</span><span class="lz-d">print only when all are done, so lines never mix</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Turn exit codes into words</span><span class="lz-d">ON, MAT (lost), QUA HAN (too slow), LOI (command failed)</span></div>
</div>
<pre><code class="language-bash">cat &gt; tinh-trang.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
<span class="tok-comment"># Ask every machine at once. A dead one is reported, never waited on forever.</span>
<span class="tok-comment"># Usage: ./tinh-trang.sh may-web may-db …</span>
set -u
HAN="&#36;{HAN:-8}"                     # seconds allowed per machine
CFG="&#36;{CFG:-ssh_config}"
CAU_HOI="&#36;{CAU_HOI:-}"
if [ -z "$CAU_HOI" ]; then
  CAU_HOI='dia=$(df -P / | awk "NR==2 {print &#92;$5}")
  loi=$(grep -c ERROR ~/nhat-ky/app.log 2&gt;/dev/null)
  echo "o / day $dia, ERROR &#36;{loi:-khong ro}"'
fi
TAM=$(mktemp -d); trap 'rm -rf "$TAM"' EXIT

hoi() {   # $1 = machine; the answer goes to $TAM/&lt;machine&gt;
  ssh -n -F "$CFG" -o BatchMode=yes -o ConnectTimeout=3 "$1" "$CAU_HOI" &gt;"$TAM/$1" 2&gt;"$TAM/$1.loi" &amp;
  local viec=$!
  ( sleep "$HAN"; echo x &gt;"$TAM/$1.qua"; kill "$viec" ) &gt;/dev/null 2&gt;&amp;1 &amp;
  local canh=$!
  wait "$viec" 2&gt;/dev/null; echo $? &gt;"$TAM/$1.ma"
  kill "$canh" 2&gt;/dev/null
}

for m in "$@"; do hoi "$m" &amp; done
wait

hong=0
for m in "$@"; do
  ma=$(cat "$TAM/$m.ma"); [ -e "$TAM/$m.qua" ] &amp;&amp; ma=qua
  case "$ma" in
    0)   printf '%-8s  ON      %s&#92;n' "$m" "$(head -1 "$TAM/$m")" ;;
    qua) printf '%-8s  QUA HAN hon %s giay chua xong&#92;n' "$m" "$HAN"; hong=1 ;;
    255) printf '%-8s  MAT     %s&#92;n' "$m" "$(tail -1 "$TAM/$m.loi" | tr -d '&#92;r')"; hong=1 ;;
    *)   printf '%-8s  LOI     lenh thoat ma %s&#92;n' "$m" "$ma"; hong=1 ;;
  esac
done
exit "$hong"
EOF
chmod +x tinh-trang.sh
time ./tinh-trang.sh may-web may-db may-log may-tat may-xa
echo "ma thoat: $?"</code></pre>
<div class="out">may-web   ON      o / day 42%, ERROR 2
may-db    ON      o / day 42%, ERROR 2
may-log   ON      o / day 42%, ERROR 2
may-tat   MAT     ssh: connect to host 127.0.0.1 port 21539: Connection refused
may-xa    MAT     ssh: connect to host 192.0.2.10 port 22: Operation timed out

real	0m3.636s
user	0m0.049s
sys	0m0.057s
ma thoat: 1</div>
<p>Five machines, two of which do not answer, finished in just over 3 seconds: exactly the maximum time allowed for connecting. Asked one after another, the waits would add up. If any machine has a problem the script exits with 1, so a scheduled job can notice and alert you.</p>
<p><code>ConnectTimeout</code> only watches the connecting phase. What if the connection works and the remote command hangs? That is the job of <code>HAN</code>:</p>
<pre><code class="language-bash">HAN=2 CAU_HOI='sleep 6' ./tinh-trang.sh may-web
CAU_HOI='systemctl is-active nginx' ./tinh-trang.sh may-web</code></pre>
<div class="out">may-web   QUA HAN hon 2 giay chua xong
may-web   LOI     lenh thoat ma 127</div>
<p>The first line was stopped after 2 seconds. The second is another story: SSH is fine, but that "machine" (really macOS) has no <code>systemctl</code>, so the code is 127, meaning command not found. Why write the time limit by hand? Because macOS does not come with the <code>timeout</code> command that Linux has.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — stopping <code>ssh</code> on your side may not stop the command on the other side.</strong> When time runs out, the script kills your local <code>ssh</code> process. The remote command may keep running. For read-only commands that is harmless. For commands that change things, put the limit on the <strong>other side</strong>, for example <code>timeout 60 …</code> on a Linux machine.</p></div>
<h3>Why you cannot connect once you leave home</h3>
<p>At home, <code>ssh may-nha</code> works. In a café, the same command times out. The key is not wrong and the machine is not broken. Look at the home machine's address (digits replaced):</p>
<pre><code class="language-bash">ipconfig getifaddr en0</code></pre>
<div class="out">192.168.1.23</div>
<p><code>192.168.x.x</code> is a <strong>private address</strong>, like "room 23". Every house has a room 23. Say "room 23" inside the house and everyone understands; say it in the street and nobody knows which house. The private ranges are <code>10.x.x.x</code>, <code>172.16</code> to <code>172.31.x.x</code>, and <code>192.168.x.x</code>.</p>
<p>Your whole home goes out to the internet through <strong>one</strong> public address, the router's. What the router does is called <strong>NAT</strong>:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Your machine sends</span><span class="lz-d">"from 192.168.1.23, asking a web site"</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">The router writes it down</span><span class="lz-d">swaps in the public address, remembers who asked</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">The web site answers</span><span class="lz-d">to the router's public address</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">The router checks its notes</span><span class="lz-d">somebody asked, so pass it to the right machine</span></div>
</div>
<p>Now turn it around. You are in the café, knocking at your home's public address. The router checks its notes: nobody inside asked for this, and it does not know which machine should get it. It drops the packet. <strong>Going out is easy; coming in uninvited is not.</strong> That is the only reason, and it also protects every machine in your home.</p>
<p>Some homes have it harder: the provider adds one more NAT layer so that many families share one public address (<strong>CGNAT</strong>). Then changing your own router does not help.</p>
<h3>Four ways to reach a machine at home</h3>
<table><thead><tr><th>Way</th><th>How it works</th><th>You gain</th><th>You pay</th></tr></thead><tbody>
<tr><td>Open a port on the router</td><td>tell the router: whoever knocks here goes to that machine</td><td>no outside service</td><td>the whole internet can knock; useless behind CGNAT</td></tr>
<tr><td>Reverse tunnel through a rented server</td><td>the home machine <strong>goes out</strong> to the server and holds the line; you come back along it</td><td>passes any NAT</td><td>you need a server and must keep the tunnel alive</td></tr>
<tr><td>Your own VPN (WireGuard)</td><td>two machines become one private network, encrypted</td><td>full control</td><td>at least one end needs a public address</td></tr>
<tr><td>Mesh VPN (Tailscale…)</td><td>each machine installs an app and they find each other</td><td>almost no configuration</td><td>you depend on a service for login and introductions</td></tr>
</tbody></table>
<p>The reverse tunnel is in <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Lesson 9.3</a> (the <code>-R</code> flag). If you open SSH to the internet, turn off password login and update regularly; automatic scanners will find it very quickly.</p>
<h3>VPN and Tailscale from the beginning</h3>
<p>A <strong>VPN</strong> (virtual private network) is a pretend network card. Programs send data into it; the VPN software encrypts it, wraps it in ordinary packets and sends them over the internet; the other end unwraps them. Two machines on opposite sides of the world see each other as if they shared a room.</p>
<p><strong>Tailscale</strong> is built on WireGuard and solves the hardest part: how two machines that are <em>both behind NAT</em> can meet.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Each machine creates its own key pair</span><span class="lz-d">the private key never leaves the machine</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Public keys go to a coordination server</span><span class="lz-d">it only introduces; it does not carry your data</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Both sides knock outward at the same time</span><span class="lz-d">each router thinks it is a reply and lets it in</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">They connect directly</span><span class="lz-d">if that fails, traffic goes through a relay (DERP)</span></div>
</div>
<p>Step 3 is the clever part: NAT only blocks someone who knocks <em>uninvited</em>. If both go out and aim at each other, each router already has a note about it. When a network is too strict, data takes a detour through a <strong>DERP</strong> relay. The relay only passes along encrypted packets and cannot read them; the price is speed.</p>
<p>On a machine that has it, you see one more network card (address replaced):</p>
<pre><code class="language-bash">ip -4 -br addr show dev tailscale0</code></pre>
<div class="out">tailscale0       UNKNOWN        100.64.0.7/32 </div>
<p>The range <code>100.64</code> to <code>100.127</code> was set aside for CGNAT, so it does not clash with home networks. Put that address in <code>HostName</code> in <code>~/.ssh/config</code> and <code>ssh may-nha</code> works anywhere. Nothing else changes: same keys, same fingerprints, same script. Two useful read-only commands: <code>tailscale status</code> (which machines are online) and <code>tailscale ping may-nha</code> (direct or by detour).</p>
<div class="callout warn">
<p><strong>A VPN opens a way into your network, so treat it like a house key.</strong> Turn on two-step login for the account and remove old machines from the list. A company or school network may not allow VPNs: ask, do not look for a way around. And do not install anything on a machine used for exams before you know the rules.</p>
</div>
<h3>When the other machine is Windows</h3>
<p>Windows 10 and 11 include Microsoft's OpenSSH as an optional feature. On the Windows machine, open PowerShell as administrator, and only on a machine <strong>you manage</strong>:</p>
<pre><code class="language-powershell">Get-WindowsCapability -Online | Where-Object Name -like 'OpenSSH*'      # see whether it is installed
Add-WindowsCapability -Online -Name OpenSSH.Server~~~~0.0.1.0           # install the server part
Start-Service sshd                                                      # start it for now
Get-NetFirewallRule -Name 'OpenSSH-Server-In-TCP'                       # look at the firewall rule</code></pre>
<p>The two <code>Get-…</code> commands only look and were really run on Windows 11. The <code>Add-…</code> and <code>Start-…</code> commands are copied from Microsoft's documentation and were not re-run for this lesson. After that, everything you know still works from a Mac or Linux. This is real output:</p>
<pre><code class="language-bash">ssh may-win ver
ssh may-win 'powershell -NoProfile -Command "Get-Service sshd | Format-List Name, Status, StartType"'</code></pre>
<div class="out">Microsoft Windows [Version 10.0.26300.10075]

Name      : sshd
Status    : Running
StartType : Automatic</div>
<p>Differences to remember:</p>
<ul>
  <li><strong>The default shell is <code>cmd</code></strong>, not bash or PowerShell. <code>df</code>, <code>grep</code> and <code>~</code> do not exist there. For PowerShell, call it explicitly as above.</li>
  <li>So <code>tinh-trang.sh</code>, which asks with <code>df</code>, reports <code>LOI</code> for a Windows machine. Give it another question through <code>CAU_HOI</code>.</li>
  <li>Accounts in the administrators group: the public key goes in <code>C:&#92;ProgramData&#92;ssh&#92;administrators_authorized_keys</code>, <strong>not</strong> in the home folder. This is the most common reason for "I copied the key and it still asks for a password". Only administrators and SYSTEM may have access to that file.</li>
  <li>Ordinary accounts: the key goes in <code>C:&#92;Users&#92;an&#92;.ssh&#92;authorized_keys</code>.</li>
</ul>
<p>When you no longer need it, stop or remove it (from Microsoft's documentation, not re-run):</p>
<pre><code class="language-powershell">Stop-Service sshd                                                       # stop it when you no longer need it
Remove-WindowsCapability -Online -Name OpenSSH.Server~~~~0.0.1.0        # remove it completely</code></pre>
<h3>What companies do</h3>
<ul>
  <li>One key per person per device. Lose a laptop and you delete one line in <code>authorized_keys</code>; nobody else is affected.</li>
  <li>Keys are protected by a passphrase, and <code>ssh-agent</code> remembers it so that you do not retype it.</li>
  <li>Beyond a few dozen machines they use configuration management (Ansible, for example), which also runs over SSH. A script like this one suits a few machines and shows you what the big tools do.</li>
  <li>Important servers do not open SSH to the internet; you go through a VPN or a machine in between.</li>
  <li>An AI agent with SSH gets its own account with few permissions, starts with read-only commands, and remember: a wrong loop is wrong on <strong>every</strong> machine at once. Try one machine first.</li>
</ul>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "What is the difference between a public and a private key?"<br><em>Sample:</em> "The private key stays on my machine. The public key goes to the server. The server sets a puzzle that only the private key can solve, so the private key never crosses the network."<br><em>Follow-up:</em> "Then what is <code>known_hosts</code> for?"</li>
  <li><strong>Intermediate:</strong> "Your script runs a command on 20 machines, and one that is off makes it hang. How do you fix it?"<br><em>Sample:</em> "<code>BatchMode=yes</code> so it never asks, <code>ConnectTimeout</code> for connecting, a limit for the whole command, run in parallel, and record which machine failed instead of stopping."<br><em>Follow-up:</em> "If the command restarts a service, should you run it in parallel?"</li>
  <li><strong>Hard:</strong> "Two machines are both behind NAT. How can they connect directly?"<br><em>Sample:</em> "Both ask an outside server for their public address and port, exchange them, then send packets at the same moment so each NAT already has the way open. If that fails, use a relay."<br><em>Follow-up:</em> "Why is UDP used for this?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Type</th></tr></thead><tbody>
<tr><td>To see which settings SSH will use for a name</td><td><code>ssh -G may-nha</code></td></tr>
<tr><td>Run a command and never stop to ask</td><td><code>ssh -o BatchMode=yes may-nha 'uptime'</code></td></tr>
<tr><td>Run a script over there without copying it</td><td><code>ssh may-nha 'bash -s' &lt; o-dau.sh</code></td></tr>
<tr><td>Fetch a file</td><td><code>scp may-nha:nhat-ky/app.log .</code></td></tr>
<tr><td>The fingerprint of a server's key, on that server</td><td><code>ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub</code></td></tr>
<tr><td>Forget the old fingerprint of <strong>one</strong> machine</td><td><code>ssh-keygen -R may-nha</code></td></tr>
<tr><td>Enter a tmux session, creating it if missing</td><td><code>ssh -t may-nha 'tmux new -A -s viec'</code></td></tr>
<tr><td>Find out why a connection fails</td><td><code>ssh -v may-nha</code></td></tr>
</tbody></table>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>Situation:</strong> you are put in charge of three machines. Use the practice room above.</p>
<ol>
  <li>Build the room, compare the fingerprint of <code>may-web</code>, then accept all three machines.</li>
  <li>Run <code>tinh-trang.sh</code> for the five names. Read each line aloud: which machine is alive, which is lost, and lost in what way.</li>
  <li>Stop <code>may-db</code>: <code>kill "$(cat may-db/sshd.pid)"</code>. <strong>Guess</strong> what the script will print for it, then run it to check.</li>
  <li>Change the question without editing the script: <code>CAU_HOI='uptime' ./tinh-trang.sh may-web may-log</code>.</li>
  <li>Collect the <code>ERROR</code> lines of the machines that are still alive into one file <code>loi.txt</code>, each line starting with the machine's name.</li>
</ol>
<p>If you stopped everything or restarted your computer, bring the room back like this (a machine that is still running only notes a busy port in <code>sshd.log</code>; ignore it):</p>
</div>
<pre><code class="language-bash">cd ~/thu-linux/nhieu-may
for m in may-web may-db may-log; do /usr/sbin/sshd -f "$PWD/$m/sshd.conf" -E "$PWD/$m/sshd.log"; done</code></pre>
<div class="callout ok">
<p><strong>Clean up, required.</strong> Stop all three practice servers. For a machine you already stopped in step 3, <code>kill</code> complains about a missing file or process; that is fine:</p>
</div>
<pre><code class="language-bash">cd ~/thu-linux/nhieu-may
for m in may-web may-db may-log; do kill "$(cat $m/sshd.pid)"; done</code></pre>
<div class="callout ok">
<p><strong>You pass when:</strong> in step 3 you predicted <code>MAT</code> with <code>Connection refused</code>, not a timeout, and can say why; <code>loi.txt</code> has a machine name on every line; and after cleaning up, <code>ssh -F ssh_config may-web true</code> says <code>Connection refused</code>. You may then delete the folder <code>~/thu-linux/nhieu-may</code>.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>A loop <code>while read -r m; do ssh "$m" uptime; done &lt; ds-may.txt</code> has three machines but only visits the first. Why?<br>A. The second machine is off, and <code>while</code> stops at the first failure<br>B. <code>ssh</code> read the rest of the list as its own input<br>C. <code>read -r</code> only ever returns one line of a file, so a counter is needed<br>D. SSH allows one connection at a time from the same terminal</li>
  <li>One morning <code>ssh may-log</code> says REMOTE HOST IDENTIFICATION HAS CHANGED. What is the right first step?<br>A. Delete the whole <code>known_hosts</code> file so that the warning cannot come back<br>B. Connect with <code>StrictHostKeyChecking=no</code>, since the address is still the same<br>C. Generate a new key pair on your own machine and copy the public half over<br>D. Find out why it changed and compare the fingerprint by another route</li>
  <li>From a café, <code>ssh an@192.168.1.23</code> cannot reach your computer at home. What is the reason?<br>A. That address only means something inside your home network<br>B. SSH refuses to work over public Wi-Fi unless a VPN is turned on first<br>C. The key pair is tied to the network where it was created<br>D. Home internet lines carry data out but never let any reply come in</li>
  <li><code>ssh may-db 'grep ERROR app.log'</code> prints nothing and exits with 1. What happened?<br>A. The connection failed before the command could start<br>B. The command ran for too long and was stopped by <code>ConnectTimeout</code><br>C. The connection worked and <code>grep</code> found no matching line<br>D. The key was refused, so the server answered with an empty result</li>
  <li>Which file may be copied to every machine you want to log in to?<br>A. <code>id_ed25519</code>, because without it the server cannot recognise you<br>B. <code>id_ed25519.pub</code><br>C. Both files, as long as each has permission 600 on the other side<br>D. Neither: the server creates its own pair for every visitor</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Host fingerprint</span><span class="v">a short string made from the server's public key, used to recognise it</span></div>
  <div class="kv"><span class="k">known_hosts</span><span class="v">the list of fingerprints you have accepted</span></div>
  <div class="kv"><span class="k">BatchMode</span><span class="v">SSH never stops to ask; if something is missing it fails at once</span></div>
  <div class="kv"><span class="k">NAT</span><span class="v">the router lets many machines share one public address</span></div>
  <div class="kv"><span class="k">CGNAT</span><span class="v">one more NAT layer at the internet provider</span></div>
  <div class="kv"><span class="k">VPN</span><span class="v">a virtual network card whose data is encrypted and sent over the internet</span></div>
  <div class="kv"><span class="k">WireGuard</span><span class="v">a compact VPN protocol; Tailscale is built on it</span></div>
  <div class="kv"><span class="k">DERP</span><span class="v">Tailscale's relay for when two machines cannot connect directly</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>B.</strong> Inside the loop, ssh inherits the file as standard input and swallows it. Add <code>-n</code> so that ssh reads nothing.</li>
  <li><strong>D.</strong> Often the machine was reinstalled, but the message is the same when someone sits in the middle. Your own key pair is not involved: the changed key belongs to the server.</li>
  <li><strong>A.</strong> 192.168.x.x is a private range used by millions of homes. Replies do come in: the router remembers connections that started from inside. What it drops is a connection that starts outside.</li>
  <li><strong>C.</strong> ssh passes on the exit code of the remote command, and 1 from grep means no match. A failed connection or a refused key gives 255. <code>ConnectTimeout</code> only limits the connecting phase.</li>
  <li><strong>B.</strong> The <code>.pub</code> file is the lock; its content goes into <code>authorized_keys</code>. The file without <code>.pub</code> is the key itself and never leaves your computer.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>The address book <code>~/.ssh/config</code> gives each machine a name. The private key never leaves your machine. Compare fingerprints through two different routes.</li>
  <li>Looping over machines: single quotes, <code>ssh -n</code>, <code>BatchMode=yes</code>, <code>ConnectTimeout</code>, and a limit for the whole command.</li>
  <li>Code 255 means SSH failed; any other code means the remote command failed.</li>
  <li>Filter logs on the other side before sending them, and add the machine's name.</li>
  <li>NAT lets you out and keeps uninvited traffic from coming in. A VPN such as Tailscale helps two machines go out and meet.</li>
  <li>Windows uses the same SSH commands, but its default shell is <code>cmd</code> and an administrator's key lives somewhere else.</li>
</ul>
<p>You are now ready for the <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-10-quiz">Chapter 19 quiz</a>.</p>
<a class="link-card" href="https://man.openbsd.org/ssh_config" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">ssh_config(5)</span><span class="lc-sub">every option of the SSH address book, from the authors of OpenSSH</span></span>
</a>
<a class="link-card" href="https://tailscale.com/blog/how-nat-traversal-works" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tailscale: how two machines behind NAT meet</span><span class="lc-sub">a long and very readable explanation, with pictures</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows-server/administration/openssh/openssh_install_firstuse" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: get started with OpenSSH on Windows</span><span class="lc-sub">install, start, firewall, and how to remove it</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 19 · Bài 19.9 · Điều khiển từ xa</span>
<h2>Một bàn phím, nhiều máy</h2>
<p class="lead">Bạn có laptop, một máy Linux ở góc phòng, một máy chủ thuê, có khi thêm một máy Windows. Thay vì đứng dậy đi tới từng máy, bạn ngồi một chỗ và hỏi cả bốn: ổ còn trống không, có lỗi gì không, việc đêm qua chạy xong chưa. Bài này dựng một phòng tập gồm ba "máy" ngay trên máy bạn để làm thử mọi thứ mà không sợ hỏng, rồi trả lời câu hỏi ai cũng vướng: vì sao ra khỏi nhà là không nối được vào máy ở nhà nữa.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Đặt tên ngắn cho từng máy và kiểm vân tay trước khi tin nó.</li>
  <li>Chạy một lệnh trên nhiều máy, chép tệp hai chiều, đọc log từ xa.</li>
  <li>Viết script gom tình trạng các máy; máy nào tắt thì <strong>báo</strong>, không treo.</li>
  <li>Giải thích NAT, VPN và Tailscale bằng lời của mình.</li>
  <li>Biết phần nào giống và khác khi máy bên kia là Windows.</li>
</ul>
</div>
<div class="callout ok">
<p><strong>Cần học trước:</strong> <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Bài 9.3 về SSH</a> (khoá, tệp cấu hình, đường hầm) và <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-4-scp-rsync">Bài 9.4 về chép tệp</a>. Bài này dùng lại chúng chứ không dạy lại từ đầu. Mọi tên máy trong bài là hư cấu.</p>
</div>
<h3>Nhắc nhanh: ai giữ gì</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">🔑</span><div class="lz-nbody"><div class="lz-ntitle">Khoá bí mật: <code>id_ed25519</code></div><div class="lz-nsub">Nằm trên <strong>máy bạn</strong>, không bao giờ chép đi đâu. Ai có tệp này là đăng nhập được thay bạn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🔒</span><div class="lz-nbody"><div class="lz-ntitle">Khoá công khai: <code>id_ed25519.pub</code></div><div class="lz-nsub">Giống cái ổ khoá. Đưa cho máy nào thì vào được máy đó. Lộ ra cũng không sao.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📋</span><div class="lz-nbody"><div class="lz-ntitle"><code>~/.ssh/authorized_keys</code></div><div class="lz-nsub">Nằm trên <strong>máy bên kia</strong>: danh sách ổ khoá được phép vào.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🖐️</span><div class="lz-nbody"><div class="lz-ntitle"><code>~/.ssh/known_hosts</code></div><div class="lz-nsub">Nằm trên máy bạn: vân tay các máy chủ bạn đã từng gặp.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📇</span><div class="lz-nbody"><div class="lz-ntitle"><code>~/.ssh/config</code></div><div class="lz-nsub">Danh bạ của bạn: tên ngắn → địa chỉ, tài khoản, khoá.</div></div></div>
</div>
<p>Có <strong>hai</strong> cặp khoá chứ không phải một. Cặp của bạn chứng minh "tôi là An". Cặp của máy chủ chứng minh "tôi đúng là máy đó". Vân tay là của cặp thứ hai.</p>
<p>Một danh bạ thật trông như sau. Từ giờ bạn gõ <code>ssh may-nha</code> thay cho cả dòng dài:</p>
<pre><code class="language-text">Host may-nha
    HostName 192.168.1.23
    User an
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes

Host may-win
    HostName 192.168.1.40
    User an

Host *
    ConnectTimeout 5
    ServerAliveInterval 30</code></pre>
<p>SSH đọc từ trên xuống và lấy giá trị <strong>đầu tiên</strong> nó gặp, nên phần riêng đặt trên, <code>Host *</code> đặt cuối. <code>ConnectTimeout 5</code> rất đáng có: máy tắt thì bạn biết sau 5 giây, thay vì ngồi nhìn màn hình đứng im.</p>
<h3>Dựng phòng tập: ba "máy" trên một máy</h3>
<p>Để tập an toàn, ta bật ba máy chủ SSH nhỏ trên chính máy bạn, chỉ nghe ở <code>127.0.0.1</code> nên không ai ngoài mạng chạm tới. Chúng có khoá riêng, thư mục riêng, danh bạ riêng, và <strong>không đụng tới <code>~/.ssh</code> của bạn</strong>. Trên zsh, bật <code>setopt interactivecomments</code> trước khi dán.</p>
<pre><code class="language-bash">mkdir -p ~/thu-linux &amp;&amp; cd ~/thu-linux
cat &gt; dung-lab.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
<span class="tok-comment"># Dựng ba "máy" SSH giả ngay trên máy bạn, chỉ nghe ở 127.0.0.1</span>
set -eu
L="$HOME/thu-linux/nhieu-may"
[ ! -e "$L" ] || { echo "da co $L; doi ten no roi chay lai"; exit 1; }
mkdir -p "$L/khoa"; chmod 700 "$L" "$L/khoa"; cd "$L"
ssh-keygen -q -t ed25519 -N '' -C 'khoa-hoc' -f khoa/id_hoc
cp khoa/id_hoc.pub khoa/duoc-vao; chmod 600 khoa/duoc-vao

cong=21531
for m in may-web may-db may-log; do
  mkdir -p "$m/nhat-ky"; echo "$m" &gt; "$m/ten-may"
  awk -v m="$m" 'BEGIN { for (i = 1; i &lt;= 2000; i++)
    print "10:" sprintf("%02d", i % 60), (i % 700 == 0 ? "ERROR" : "INFO"), m, "yeu cau so", i }' &gt; "$m/nhat-ky/app.log"
  ssh-keygen -q -t ed25519 -N '' -C "$m" -f "khoa/$m"
  cat &gt; "$m/sshd.conf" &lt;&lt;CONF
Port $cong
ListenAddress 127.0.0.1
HostKey "$L/khoa/$m"
AuthorizedKeysFile "$L/khoa/duoc-vao"
PidFile "$L/$m/sshd.pid"
PasswordAuthentication no
UsePAM no
StrictModes no
SetEnv HOME="$L/$m"
Subsystem sftp internal-sftp -d "$L/$m"
CONF
  /usr/sbin/sshd -f "$L/$m/sshd.conf" -E "$L/$m/sshd.log"
  cong=$((cong + 1))
done

cat &gt; ssh_config &lt;&lt;CONF
Host may-web
    HostName 127.0.0.1
    Port 21531
Host may-db
    HostName 127.0.0.1
    Port 21532
Host may-log
    HostName 127.0.0.1
    Port 21533
Host may-tat
    HostName 127.0.0.1
    Port 21539
Host may-xa
    HostName 192.0.2.10
Host may-*
    IdentityFile "$L/khoa/id_hoc"
    IdentitiesOnly yes
    UserKnownHostsFile "$L/known_hosts"
    ConnectTimeout 3
CONF
echo "xong: $L"
EOF
bash dung-lab.sh</code></pre>
<div class="out">xong: /Users/an/thu-linux/nhieu-may</div>
<p>Trong danh bạ <code>ssh_config</code> vừa tạo có năm tên: ba máy đang chạy, <code>may-tat</code> (cổng không ai nghe, giả làm máy đã tắt) và <code>may-xa</code> (địa chỉ <code>192.0.2.10</code>, dải dành riêng cho tài liệu nên không bao giờ có máy thật). Vì dùng danh bạ riêng, mọi lệnh trong phòng tập có thêm <code>-F ssh_config</code>. Với máy thật của bạn thì bỏ phần đó.</p>
<div class="callout warn">
<p><strong>Ba điểm cần biết về phòng tập.</strong> Một: nó cho phép đăng nhập vào chính tài khoản của bạn bằng khoá tập, nên học xong phải tắt (có lệnh ở phần Thực hành). Hai: ba "máy" chung một tài khoản và một ổ đĩa, chỉ khác thư mục nhà. Ba: bài này chạy thật trên macOS; trên Linux có thể cần cài gói <code>openssh-server</code> trước, và phần đó chưa được kiểm lại.</p>
</div>
<h3>Lần đầu gặp một máy: so vân tay</h3>
<p>Vào thư mục phòng tập rồi thử nối, cấm SSH hỏi lại (<code>BatchMode=yes</code>, đúng kiểu một script chạy):</p>
<pre><code class="language-bash">cd ~/thu-linux/nhieu-may
ssh -F ssh_config -o BatchMode=yes may-web 'cat ~/ten-may'</code></pre>
<div class="out">Host key verification failed.</div>
<p>Bị từ chối, và đó là điều tốt. SSH chưa từng gặp máy này nên không tin. Ở chế độ thường nó sẽ in vân tay và hỏi yes/no. Đa số người gõ <code>yes</code> mà không đọc. Cách đúng là so hai con số lấy từ <strong>hai đường khác nhau</strong>: một từ mạng, một từ chính máy đó (đứng trước máy, hoặc trang quản lý của nhà cung cấp).</p>
<pre><code class="language-bash">ssh-keyscan -p 21531 127.0.0.1 2&gt;/dev/null | ssh-keygen -lf -
ssh-keygen -lf khoa/may-web.pub</code></pre>
<div class="out">256 SHA256:QJXUBQkB/COBFVQt8dZ0pFNlzJeTrdrqjDAEKZj7Aoc [127.0.0.1]:21531 (ED25519)
256 SHA256:QJXUBQkB/COBFVQt8dZ0pFNlzJeTrdrqjDAEKZj7Aoc may-web (ED25519)</div>
<p>Dòng trên hỏi qua mạng, dòng dưới đọc tệp khoá tại chỗ. Trùng nhau từng ký tự thì mới nhận. Của bạn sẽ là chuỗi khác, vì khoá được tạo mới mỗi lần dựng.</p>
<pre><code class="language-bash">ssh -F ssh_config -o StrictHostKeyChecking=accept-new may-web 'cat ~/ten-may'
ssh -F ssh_config may-web 'cat ~/ten-may; tail -1 ~/nhat-ky/app.log'
for m in may-db may-log; do ssh -F ssh_config -o StrictHostKeyChecking=accept-new "$m" 'cat ~/ten-may'; done</code></pre>
<div class="out">Warning: Permanently added '[127.0.0.1]:21531' (ED25519) to the list of known hosts.
may-web
may-web
10:20 INFO may-web yeu cau so 2000
Warning: Permanently added '[127.0.0.1]:21532' (ED25519) to the list of known hosts.
may-db
Warning: Permanently added '[127.0.0.1]:21533' (ED25519) to the list of known hosts.
may-log</div>
<p><code>accept-new</code> nghĩa là: máy mới thì ghi nhớ, máy cũ <strong>đổi</strong> vân tay thì vẫn chặn. Lần thứ hai nối <code>may-web</code> không còn câu cảnh báo nào. Hai máy còn lại, bạn cũng nên so vân tay như trên trước khi nhận.</p>
<p>Chuyện gì xảy ra khi vân tay đổi? Ta tráo khoá của <code>may-log</code>, giống như máy đó vừa bị cài lại:</p>
<pre><code class="language-bash">kill "$(cat may-log/sshd.pid)"; sleep 1
rm khoa/may-log khoa/may-log.pub
ssh-keygen -q -t ed25519 -N '' -C may-log -f khoa/may-log
/usr/sbin/sshd -f "$PWD/may-log/sshd.conf" -E "$PWD/may-log/sshd.log"
ssh -F ssh_config may-log 'cat ~/ten-may'; echo "ma thoat: $?"</code></pre>
<div class="out">@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
@    WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!     @
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
IT IS POSSIBLE THAT SOMEONE IS DOING SOMETHING NASTY!
Someone could be eavesdropping on you right now (man-in-the-middle attack)!
It is also possible that a host key has just been changed.
The fingerprint for the ED25519 key sent by the remote host is
SHA256:L3dbwD7O9toHNg5sXcQcba6f8W53qAKvENMF/Bu5fPo.
Please contact your system administrator.
Add correct host key in /Users/an/thu-linux/nhieu-may/known_hosts to get rid of this message.
Offending ED25519 key in /Users/an/thu-linux/nhieu-may/known_hosts:3
Host key for [127.0.0.1]:21533 has changed and you have requested strict checking.
Host key verification failed.
ma thoat: 255</div>
<p>SSH không chịu nối. Nó không biết lý do là "cài lại máy" hay "có kẻ đứng giữa", nên nó để bạn tìm hiểu. Hỏi người quản lý, so vân tay mới, khớp rồi mới xoá đúng <strong>một</strong> dòng cũ:</p>
<pre><code class="language-bash">ssh-keygen -lf khoa/may-log.pub
ssh-keygen -R '[127.0.0.1]:21533' -f known_hosts
ssh -F ssh_config -o StrictHostKeyChecking=accept-new may-log 'cat ~/ten-may'</code></pre>
<div class="out">256 SHA256:L3dbwD7O9toHNg5sXcQcba6f8W53qAKvENMF/Bu5fPo may-log (ED25519)
# Host [127.0.0.1]:21533 found: line 3
known_hosts updated.
Original contents retained as known_hosts.old
Warning: Permanently added '[127.0.0.1]:21533' (ED25519) to the list of known hosts.
may-log</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>StrictHostKeyChecking=no</code> cho "đỡ phiền".</strong> Rất nhiều hướng dẫn, và cả AI, đưa dòng này để script khỏi dừng. Nó khiến SSH chấp nhận cả máy lạ, tức là bỏ luôn lớp bảo vệ chống kẻ đứng giữa. Trong script, dùng <code>accept-new</code> cho lần đầu, hoặc nạp sẵn <code>known_hosts</code> đã được kiểm.</p></div>
<h3>Một lệnh, nhiều máy</h3>
<pre><code class="language-bash">for m in may-web may-db may-log; do
  echo "== $m"
  ssh -F ssh_config "$m" 'grep -c ERROR ~/nhat-ky/app.log'
done</code></pre>
<div class="out">== may-web
2
== may-db
2
== may-log
2</div>
<p>Viết lệnh trong nháy <strong>đơn</strong> để dấu <code>~</code>, <code>$</code> và <code>*</code> được hiểu ở máy bên kia. Dùng nháy kép là máy bạn thay thế trước khi gửi đi, một lỗi rất khó nhìn ra.</p>
<p>Danh sách máy nên nằm trong tệp. Và ngay ở đây có cái bẫy nổi tiếng nhất của việc lặp qua SSH:</p>
<pre><code class="language-bash">printf '%s&#92;n' may-web may-db may-log &gt; ds-may.txt
echo "thieu -n:"
while read -r m; do ssh -F ssh_config "$m" 'cat ~/ten-may'; done &lt; ds-may.txt
echo "co -n:"
while read -r m; do ssh -n -F ssh_config "$m" 'cat ~/ten-may'; done &lt; ds-may.txt</code></pre>
<div class="out">thieu -n:
may-web
co -n:
may-web
may-db
may-log</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — vòng lặp chỉ chạy máy đầu tiên.</strong> <code>ssh</code> thừa hưởng đầu vào của vòng lặp, và đọc sạch phần còn lại của <code>ds-may.txt</code>. Không có lỗi nào, chỉ thiếu máy, nên rất dễ tưởng đã xong cả ba. Thêm <code>-n</code> để <code>ssh</code> không đọc đầu vào.</p></div>
<h3>Hỏng kiểu nào? Đọc mã thoát</h3>
<pre><code class="language-bash">ssh -F ssh_config -o BatchMode=yes may-tat true; echo "ma thoat: $?"
time ssh -F ssh_config -o BatchMode=yes may-xa true; echo "ma thoat: $?"
ssh -F ssh_config may-web 'ls /khong-co'; echo "ma thoat: $?"</code></pre>
<div class="out">ssh: connect to host 127.0.0.1 port 21539: Connection refused
ma thoat: 255
ssh: connect to host 192.0.2.10 port 22: Operation timed out

real	0m3.014s
user	0m0.003s
sys	0m0.003s
ma thoat: 255
ls: /khong-co: No such file or directory
ma thoat: 1</div>
<p>Ba kiểu hỏng, ba câu chuyện:</p>
<table><thead><tr><th>Bạn thấy</th><th>Mã thoát</th><th>Nghĩa là</th></tr></thead><tbody>
<tr><td><code>Connection refused</code></td><td>255</td><td>tới được máy, nhưng không ai nghe ở cổng đó: <code>sshd</code> chưa bật, sai cổng</td></tr>
<tr><td><code>Operation timed out</code></td><td>255</td><td>không có câu trả lời nào: máy tắt, sai địa chỉ, hoặc tường lửa im lặng bỏ gói</td></tr>
<tr><td><code>Permission denied (publickey)</code></td><td>255</td><td>tới được <code>sshd</code>, nhưng khoá không được nhận</td></tr>
<tr><td>Lỗi của chính lệnh</td><td>mã của lệnh bên kia</td><td>SSH tốt, việc bạn nhờ thì hỏng</td></tr>
</tbody></table>
<p>Trên Linux dòng thứ hai thường ghi <code>Connection timed out</code>. Quy tắc gọn: <strong>255 là chuyện của SSH, số khác là chuyện của lệnh</strong> (trừ khi chính lệnh đó cũng trả 255, hiếm gặp).</p>
<h3>Chép tệp, và kiểm là đã tới nơi</h3>
<pre><code class="language-bash">echo 'muc_log=canh-bao' &gt; cau-hinh.txt
for m in may-web may-db may-log; do
  scp -q -F ssh_config cau-hinh.txt "$m":cau-hinh.txt &amp;&amp; ssh -n -F ssh_config "$m" 'cksum ~/cau-hinh.txt'
done
cksum cau-hinh.txt
mkdir -p gom &amp;&amp; scp -q -F ssh_config may-db:nhat-ky/app.log gom/may-db.log &amp;&amp; wc -l gom/may-db.log</code></pre>
<div class="out">2889564201 17 /Users/an/thu-linux/nhieu-may/may-web/cau-hinh.txt
2889564201 17 /Users/an/thu-linux/nhieu-may/may-db/cau-hinh.txt
2889564201 17 /Users/an/thu-linux/nhieu-may/may-log/cau-hinh.txt
2889564201 17 cau-hinh.txt
    2000 gom/may-db.log</div>
<p>Ba con số <code>cksum</code> trùng với bản gốc: tệp tới nơi nguyên vẹn. Nhiều tệp, hoặc cả thư mục, thì dùng <code>rsync</code> ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-4-scp-rsync">Bài 9.4</a>.</p>
<h3>Đọc log từ xa: lọc ở bên kia</h3>
<pre><code class="language-bash">ssh -F ssh_config may-web 'cat ~/nhat-ky/app.log' | wc -c
ssh -F ssh_config may-web 'grep ERROR ~/nhat-ky/app.log' | wc -c
for m in may-web may-db may-log; do
  ssh -n -F ssh_config "$m" 'grep ERROR ~/nhat-ky/app.log | tail -1' | sed "s/^/[$m] /"
done</code></pre>
<div class="out">   68895
      71
[may-web] 10:20 ERROR may-web yeu cau so 1400
[may-db] 10:20 ERROR may-db yeu cau so 1400
[may-log] 10:20 ERROR may-log yeu cau so 1400</div>
<p>Cùng một câu hỏi "có lỗi gì", chép cả log là 68.895 byte, lọc ở bên kia rồi mới gửi là 71 byte. Với log vài GB, khác biệt là vài phút so với một giây. Đoạn cuối gắn tên máy vào đầu mỗi dòng, vì khi gộp nhiều máy, một dòng lỗi không có tên máy là vô dụng.</p>
<p>Trên một máy Linux thật có systemd, ba câu hỏi đầu tiên thường là:</p>
<pre><code class="language-bash">ssh may-linux 'systemctl is-system-running
systemctl --failed --no-legend --no-pager | wc -l
journalctl -b -p err --no-pager -q | wc -l'</code></pre>
<div class="out">degraded
1
162</div>
<p>Đọc: <code>degraded</code> là máy chạy được nhưng có dịch vụ hỏng; <code>1</code> là số dịch vụ hỏng; <code>162</code> là số dòng mức lỗi kể từ lần khởi động này. Con số cuối nghe đáng sợ, nhưng nhiều dòng trong đó thường là lời phàn nàn vô hại của phần cứng. Dịch vụ hỏng mới là thứ xem trước. Theo dõi trực tiếp, hoặc lấy một khoảng về:</p>
<pre><code class="language-bash">ssh may-nha 'journalctl -u nginx -f'                 # theo dõi trực tiếp, Ctrl+C để thôi
ssh may-nha 'journalctl -u nginx --since "1 hour ago" --no-pager' &gt; nginx.log      # lấy một giờ về máy</code></pre>
<h3>Việc dài thì giao cho tmux</h3>
<p>Mạng đứt, laptop gập lại, lệnh đang chạy qua SSH có thể chết theo. <code>tmux</code> giữ phiên làm việc <strong>ở máy bên kia</strong>:</p>
<pre><code class="language-bash">ssh -t may-nha 'tmux new -A -s viec'      # vào phiên "viec"; chưa có thì tạo
<span class="tok-comment"># … chạy việc dài, rồi bấm Ctrl+B, thả tay, bấm D để rời ra</span>
ssh may-nha 'tmux ls'                     # từ máy bạn, hỏi phiên còn sống không</code></pre>
<p>Đã học kỹ ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-4-job-chay-nen">Bài 5.4</a>. Chỗ mới ở đây là chữ <code>-t</code>: khi đưa kèm lệnh, SSH không cấp terminal, mà <code>tmux</code> thì cần có. (Máy bên kia phải cài <code>tmux</code>. Đoạn này viết theo tài liệu, không có kết quả chạy lại trong bài.)</p>
<h3>Script gom tình trạng: máy tắt thì báo, không treo</h3>
<p>Giờ ghép lại. Ta muốn một lệnh hỏi mọi máy và trả lời trong vài giây, dù có máy đã tắt. Yêu cầu đó sinh ra ba quyết định:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Hỏi song song</span><span class="lz-d">mỗi máy một tiến trình, máy chậm không bắt máy khác đợi</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Hai giới hạn thời gian</span><span class="lz-d"><code>ConnectTimeout</code> cho lúc nối, <code>HAN</code> cho cả câu lệnh</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Mỗi máy một tệp trả lời</span><span class="lz-d">xong hết mới in, nên không lẫn dòng của nhau</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Dịch mã thoát ra lời</span><span class="lz-d">ON, MAT, QUA HAN, LOI</span></div>
</div>
<pre><code class="language-bash">cat &gt; tinh-trang.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
<span class="tok-comment"># Hỏi mọi máy cùng lúc. Máy tắt thì báo, không treo.</span>
<span class="tok-comment"># Dùng: ./tinh-trang.sh may-web may-db …</span>
set -u
HAN="&#36;{HAN:-8}"                     # giây tối đa cho mỗi máy
CFG="&#36;{CFG:-ssh_config}"
CAU_HOI="&#36;{CAU_HOI:-}"
if [ -z "$CAU_HOI" ]; then
  CAU_HOI='dia=$(df -P / | awk "NR==2 {print &#92;$5}")
  loi=$(grep -c ERROR ~/nhat-ky/app.log 2&gt;/dev/null)
  echo "o / day $dia, ERROR &#36;{loi:-khong ro}"'
fi
TAM=$(mktemp -d); trap 'rm -rf "$TAM"' EXIT

hoi() {   # $1 = tên máy; ghi câu trả lời vào $TAM/&lt;máy&gt;
  ssh -n -F "$CFG" -o BatchMode=yes -o ConnectTimeout=3 "$1" "$CAU_HOI" &gt;"$TAM/$1" 2&gt;"$TAM/$1.loi" &amp;
  local viec=$!
  ( sleep "$HAN"; echo x &gt;"$TAM/$1.qua"; kill "$viec" ) &gt;/dev/null 2&gt;&amp;1 &amp;
  local canh=$!
  wait "$viec" 2&gt;/dev/null; echo $? &gt;"$TAM/$1.ma"
  kill "$canh" 2&gt;/dev/null
}

for m in "$@"; do hoi "$m" &amp; done
wait

hong=0
for m in "$@"; do
  ma=$(cat "$TAM/$m.ma"); [ -e "$TAM/$m.qua" ] &amp;&amp; ma=qua
  case "$ma" in
    0)   printf '%-8s  ON      %s&#92;n' "$m" "$(head -1 "$TAM/$m")" ;;
    qua) printf '%-8s  QUA HAN hon %s giay chua xong&#92;n' "$m" "$HAN"; hong=1 ;;
    255) printf '%-8s  MAT     %s&#92;n' "$m" "$(tail -1 "$TAM/$m.loi" | tr -d '&#92;r')"; hong=1 ;;
    *)   printf '%-8s  LOI     lenh thoat ma %s&#92;n' "$m" "$ma"; hong=1 ;;
  esac
done
exit "$hong"
EOF
chmod +x tinh-trang.sh
time ./tinh-trang.sh may-web may-db may-log may-tat may-xa
echo "ma thoat: $?"</code></pre>
<div class="out">may-web   ON      o / day 42%, ERROR 2
may-db    ON      o / day 42%, ERROR 2
may-log   ON      o / day 42%, ERROR 2
may-tat   MAT     ssh: connect to host 127.0.0.1 port 21539: Connection refused
may-xa    MAT     ssh: connect to host 192.0.2.10 port 22: Operation timed out

real	0m3.636s
user	0m0.049s
sys	0m0.057s
ma thoat: 1</div>
<p>Năm máy, trong đó hai máy không trả lời, xong trong hơn 3 giây, đúng bằng thời gian chờ tối đa để nối. Nếu hỏi lần lượt thì các khoảng chờ cộng dồn. Có máy hỏng thì script thoát mã 1, để lịch chạy tự động biết mà báo.</p>
<p><code>ConnectTimeout</code> chỉ canh lúc nối. Nối xong rồi mà lệnh bên kia treo thì sao? Đó là việc của <code>HAN</code>:</p>
<pre><code class="language-bash">HAN=2 CAU_HOI='sleep 6' ./tinh-trang.sh may-web
CAU_HOI='systemctl is-active nginx' ./tinh-trang.sh may-web</code></pre>
<div class="out">may-web   QUA HAN hon 2 giay chua xong
may-web   LOI     lenh thoat ma 127</div>
<p>Dòng đầu bị dừng sau 2 giây. Dòng sau là chuyện khác: SSH tốt, nhưng "máy" đó (thật ra là macOS) không có <code>systemctl</code>, nên mã 127, nghĩa là không tìm thấy lệnh. Vì sao phải tự viết phần canh giờ? Vì macOS không có sẵn lệnh <code>timeout</code> như Linux.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dừng <code>ssh</code> ở máy bạn không chắc đã dừng lệnh ở máy bên kia.</strong> Hết hạn, script giết tiến trình <code>ssh</code> phía bạn. Lệnh bên kia có thể vẫn chạy tiếp. Với lệnh chỉ đọc thì vô hại. Với lệnh có sửa đổi, hãy đặt giới hạn ở <strong>bên kia</strong>, ví dụ <code>timeout 60 …</code> trên máy Linux.</p></div>
<h3>Vì sao ra khỏi nhà là không nối được nữa</h3>
<p>Ở nhà, <code>ssh may-nha</code> chạy tốt. Ra quán cà phê, cùng lệnh đó hết giờ. Khoá không sai, máy không hỏng. Hãy nhìn địa chỉ của máy ở nhà (đã thay số):</p>
<pre><code class="language-bash">ipconfig getifaddr en0</code></pre>
<div class="out">192.168.1.23</div>
<p><code>192.168.x.x</code> là <strong>địa chỉ riêng</strong>, giống như "phòng 23". Nhà nào cũng có phòng 23. Đứng trong nhà nói "phòng 23" thì ai cũng hiểu; đứng ngoài đường nói thế thì không ai biết nhà nào. Các dải riêng là <code>10.x.x.x</code>, <code>172.16</code> tới <code>172.31.x.x</code>, và <code>192.168.x.x</code>.</p>
<p>Cả nhà bạn ra internet bằng <strong>một</strong> địa chỉ công cộng của router. Router làm việc này gọi là <strong>NAT</strong>:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Máy bạn gửi ra</span><span class="lz-d">"từ 192.168.1.23, hỏi trang web"</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Router ghi sổ</span><span class="lz-d">đổi thành địa chỉ công cộng, nhớ ai đã hỏi</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Trang web trả lời</span><span class="lz-d">gửi về địa chỉ công cộng của router</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Router tra sổ</span><span class="lz-d">thấy có người hỏi, chuyển về đúng máy</span></div>
</div>
<p>Bây giờ đảo chiều. Bạn ở quán, gõ cửa địa chỉ công cộng của nhà. Router tra sổ: không ai trong nhà hỏi câu này trước, cũng không biết phải đưa cho máy nào. Nó bỏ gói. <strong>Đi ra thì dễ, tự nhiên đi vào thì không.</strong> Đó là lý do duy nhất, và nó cũng đang bảo vệ mọi máy trong nhà bạn.</p>
<p>Có nhà còn khó hơn: nhà mạng đặt thêm một lớp NAT nữa cho nhiều gia đình dùng chung một địa chỉ công cộng (<strong>CGNAT</strong>). Khi đó, bạn chỉnh router của mình cũng vô ích.</p>
<h3>Bốn cách để vào được máy ở nhà</h3>
<table><thead><tr><th>Cách</th><th>Hoạt động ra sao</th><th>Được</th><th>Mất</th></tr></thead><tbody>
<tr><td>Mở cổng trên router</td><td>bảo router: ai gõ cổng này thì đưa cho máy kia</td><td>không cần dịch vụ ngoài</td><td>cả internet gõ cửa được; vô dụng khi có CGNAT</td></tr>
<tr><td>Đường hầm ngược qua máy chủ thuê</td><td>máy ở nhà <strong>đi ra</strong> máy chủ, giữ kết nối, bạn đi ngược theo đó</td><td>qua được mọi NAT</td><td>phải có máy chủ, phải tự giữ đường hầm sống</td></tr>
<tr><td>VPN tự dựng (WireGuard)</td><td>hai máy thành cùng một mạng riêng, dữ liệu mã hoá</td><td>kiểm soát hoàn toàn</td><td>cần ít nhất một đầu có địa chỉ công cộng</td></tr>
<tr><td>VPN dạng lưới (Tailscale…)</td><td>mỗi máy cài ứng dụng, chúng tự tìm đường tới nhau</td><td>gần như không phải cấu hình</td><td>phụ thuộc một dịch vụ để đăng nhập và giới thiệu</td></tr>
</tbody></table>
<p>Đường hầm ngược đã có ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Bài 9.3</a> (cờ <code>-R</code>). Mở cổng SSH ra internet thì phải tắt đăng nhập bằng mật khẩu và cập nhật đều; máy dò cổng tự động sẽ tìm tới rất nhanh.</p>
<h3>VPN và Tailscale, giải thích từ đầu</h3>
<p><strong>VPN</strong> (mạng riêng ảo) là một card mạng giả. Chương trình gửi dữ liệu vào card đó; phần mềm VPN mã hoá, bọc vào gói thường, gửi qua internet; đầu kia mở ra. Hai máy cách nhau nửa vòng trái đất thấy nhau như chung một phòng.</p>
<p><strong>Tailscale</strong> dựng trên WireGuard, và giải quyết phần khó nhất: làm sao hai máy <em>cùng nằm sau NAT</em> gặp được nhau.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Mỗi máy tự tạo cặp khoá</span><span class="lz-d">khoá bí mật không rời khỏi máy</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Gửi khoá công khai lên máy chủ điều phối</span><span class="lz-d">nơi này chỉ giới thiệu, không chuyển dữ liệu của bạn</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Hai bên cùng gõ ra ngoài một lúc</span><span class="lz-d">router mỗi bên tưởng là câu trả lời, nên cho vào</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Nối thẳng với nhau</span><span class="lz-d">nếu không được thì đi qua trạm chuyển tiếp (DERP)</span></div>
</div>
<p>Bước 3 là mẹo hay: NAT chỉ chặn kẻ <em>tự nhiên</em> gõ cửa. Nếu cả hai cùng đi ra và nhắm vào nhau, mỗi router đều đã có dòng ghi sổ. Khi mạng quá chặt, dữ liệu đi vòng qua trạm <strong>DERP</strong>. Trạm này chỉ chuyển gói đã mã hoá và không đọc được nội dung; đổi lại chậm hơn.</p>
<p>Trên máy đã cài, bạn thấy thêm một card mạng (địa chỉ đã thay):</p>
<pre><code class="language-bash">ip -4 -br addr show dev tailscale0</code></pre>
<div class="out">tailscale0       UNKNOWN        100.64.0.7/32 </div>
<p>Dải <code>100.64</code> tới <code>100.127</code> vốn dành cho CGNAT, nên không trùng với mạng nhà. Đưa địa chỉ đó vào <code>HostName</code> trong <code>~/.ssh/config</code> là <code>ssh may-nha</code> chạy ở mọi nơi. Phần còn lại không đổi: vẫn khoá, vẫn vân tay, vẫn script vừa viết. Hai lệnh chỉ đọc hữu ích: <code>tailscale status</code> (máy nào đang trực tuyến) và <code>tailscale ping may-nha</code> (đang đi thẳng hay đi vòng).</p>
<div class="callout warn">
<p><strong>VPN mở lối vào mạng của bạn, nên cẩn thận với nó như với chìa khoá nhà.</strong> Bật xác thực hai lớp cho tài khoản, gỡ máy cũ khỏi danh sách. Mạng của công ty hay trường có thể không cho dùng VPN: hãy hỏi, đừng tìm cách lách. Và đừng cài thêm gì lên máy dùng để thi khi chưa biết quy định.</p>
</div>
<h3>Khi máy bên kia là Windows</h3>
<p>Windows 10 và 11 có sẵn OpenSSH của Microsoft dưới dạng tính năng bật thêm. Trên máy Windows, mở PowerShell bằng quyền quản trị, và chỉ làm trên máy <strong>bạn quản lý</strong>:</p>
<pre><code class="language-powershell">Get-WindowsCapability -Online | Where-Object Name -like 'OpenSSH*'      # xem đã cài chưa
Add-WindowsCapability -Online -Name OpenSSH.Server~~~~0.0.1.0           # cài phần máy chủ
Start-Service sshd                                                      # bật cho lần này
Get-NetFirewallRule -Name 'OpenSSH-Server-In-TCP'                       # xem luật tường lửa</code></pre>
<p>Hai lệnh <code>Get-…</code> chỉ xem, đã chạy thật trên Windows 11. Hai lệnh <code>Add-…</code> và <code>Start-…</code> chép theo tài liệu Microsoft, chưa chạy lại trong bài. Sau đó từ Mac hoặc Linux, mọi thứ quen thuộc vẫn đúng. Đây là kết quả thật:</p>
<pre><code class="language-bash">ssh may-win ver
ssh may-win 'powershell -NoProfile -Command "Get-Service sshd | Format-List Name, Status, StartType"'</code></pre>
<div class="out">Microsoft Windows [Version 10.0.26300.10075]

Name      : sshd
Status    : Running
StartType : Automatic</div>
<p>Khác biệt cần nhớ:</p>
<ul>
  <li><strong>Shell mặc định là <code>cmd</code></strong>, không phải bash hay PowerShell. <code>df</code>, <code>grep</code>, <code>~</code> không có ở đó. Muốn PowerShell thì gọi rõ như trên.</li>
  <li>Vì vậy <code>tinh-trang.sh</code> hỏi bằng <code>df</code> sẽ báo <code>LOI</code> với máy Windows. Cho nó một câu hỏi khác qua <code>CAU_HOI</code>.</li>
  <li>Tài khoản thuộc nhóm quản trị: khoá công khai đặt ở <code>C:&#92;ProgramData&#92;ssh&#92;administrators_authorized_keys</code>, <strong>không phải</strong> trong thư mục nhà. Đây là lý do hay gặp nhất khiến "chép khoá rồi mà vẫn hỏi mật khẩu". Tệp đó chỉ được cho nhóm quản trị và SYSTEM truy cập.</li>
  <li>Tài khoản thường: khoá đặt ở <code>C:&#92;Users&#92;an&#92;.ssh&#92;authorized_keys</code>.</li>
</ul>
<p>Không dùng nữa thì tắt hoặc gỡ (theo tài liệu Microsoft, chưa chạy lại):</p>
<pre><code class="language-powershell">Stop-Service sshd                                                       # tắt khi không dùng nữa
Remove-WindowsCapability -Online -Name OpenSSH.Server~~~~0.0.1.0        # gỡ hẳn</code></pre>
<h3>Ở công ty làm thế nào</h3>
<ul>
  <li>Mỗi người, mỗi thiết bị một khoá riêng. Mất laptop thì chỉ xoá đúng một dòng trong <code>authorized_keys</code>, người khác không ảnh hưởng.</li>
  <li>Khoá có mật khẩu bảo vệ, và <code>ssh-agent</code> nhớ giúp để không phải gõ lại.</li>
  <li>Nhiều hơn vài chục máy thì dùng công cụ quản lý cấu hình (Ansible chẳng hạn), vốn cũng chạy trên SSH. Script như trong bài hợp với vài máy, và giúp bạn hiểu công cụ lớn đang làm gì.</li>
  <li>Máy chủ quan trọng không mở SSH ra internet; phải vào qua VPN hoặc một máy trung gian.</li>
  <li>Giao SSH cho agent AI thì dùng tài khoản riêng, ít quyền, bắt đầu bằng lệnh chỉ đọc, và nhớ rằng một vòng lặp sai sẽ sai trên <strong>mọi</strong> máy cùng lúc. Thử trên một máy trước.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Khoá công khai và khoá bí mật khác nhau thế nào?"<br><em>Mẫu:</em> "Khoá bí mật ở lại máy em. Khoá công khai đưa cho máy chủ. Máy chủ ra câu đố mà chỉ người có khoá bí mật giải được, nên khoá bí mật không bao giờ đi qua mạng."<br><em>Đào sâu:</em> "Vậy <code>known_hosts</code> để làm gì?"</li>
  <li><strong>Trung bình:</strong> "Script của em chạy lệnh trên 20 máy, một máy tắt làm nó đứng. Em sửa sao?"<br><em>Mẫu:</em> "Đặt <code>BatchMode=yes</code> để không hỏi, <code>ConnectTimeout</code> cho lúc nối, thêm hạn cho cả lệnh, chạy song song, và ghi máy nào hỏng thay vì dừng cả script."<br><em>Đào sâu:</em> "Nếu lệnh đó khởi động lại dịch vụ thì có nên chạy song song không?"</li>
  <li><strong>Khó:</strong> "Hai máy đều sau NAT, làm sao nối thẳng với nhau?"<br><em>Mẫu:</em> "Cả hai cùng hỏi một máy chủ bên ngoài để biết địa chỉ và cổng công cộng của mình, trao cho nhau, rồi cùng gửi gói một lúc để mỗi NAT mở sẵn đường. Không được thì đi qua trạm chuyển tiếp."<br><em>Đào sâu:</em> "Vì sao dùng UDP cho việc đó?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Gõ</th></tr></thead><tbody>
<tr><td>Xem SSH sẽ dùng cấu hình nào cho một tên</td><td><code>ssh -G may-nha</code></td></tr>
<tr><td>Chạy một lệnh, không bao giờ dừng để hỏi</td><td><code>ssh -o BatchMode=yes may-nha 'uptime'</code></td></tr>
<tr><td>Chạy một script ở máy bên kia mà không chép</td><td><code>ssh may-nha 'bash -s' &lt; o-dau.sh</code></td></tr>
<tr><td>Lấy một tệp về</td><td><code>scp may-nha:nhat-ky/app.log .</code></td></tr>
<tr><td>Xem vân tay của khoá máy chủ, tại máy đó</td><td><code>ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub</code></td></tr>
<tr><td>Quên vân tay cũ của <strong>một</strong> máy</td><td><code>ssh-keygen -R may-nha</code></td></tr>
<tr><td>Vào phiên tmux, chưa có thì tạo</td><td><code>ssh -t may-nha 'tmux new -A -s viec'</code></td></tr>
<tr><td>Tìm xem vì sao không nối được</td><td><code>ssh -v may-nha</code></td></tr>
</tbody></table>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Tình huống:</strong> bạn được giao trông ba máy. Dùng phòng tập ở trên.</p>
<ol>
  <li>Dựng phòng tập, so vân tay của <code>may-web</code>, rồi nhận cả ba máy.</li>
  <li>Chạy <code>tinh-trang.sh</code> cho năm tên. Đọc từng dòng và nói thành lời: máy nào sống, máy nào mất, mất kiểu gì.</li>
  <li>Tắt <code>may-db</code>: <code>kill "$(cat may-db/sshd.pid)"</code>. <strong>Đoán</strong> script sẽ in gì cho máy đó, rồi chạy để kiểm.</li>
  <li>Đổi câu hỏi mà không sửa script: <code>CAU_HOI='uptime' ./tinh-trang.sh may-web may-log</code>.</li>
  <li>Lấy các dòng <code>ERROR</code> của những máy còn sống về một tệp <code>loi.txt</code>, mỗi dòng có tên máy ở đầu.</li>
</ol>
<p>Lỡ tắt hết, hoặc khởi động lại máy rồi, thì bật lại phòng tập (máy nào đang chạy sẵn sẽ báo cổng bận trong <code>sshd.log</code>, bỏ qua được):</p>
</div>
<pre><code class="language-bash">cd ~/thu-linux/nhieu-may
for m in may-web may-db may-log; do /usr/sbin/sshd -f "$PWD/$m/sshd.conf" -E "$PWD/$m/sshd.log"; done</code></pre>
<div class="callout ok">
<p><strong>Dọn dẹp, bắt buộc.</strong> Tắt cả ba máy chủ tập. Máy nào bạn đã tắt ở bước 3 thì lệnh <code>kill</code> báo không có tệp hoặc tiến trình, không sao:</p>
</div>
<pre><code class="language-bash">cd ~/thu-linux/nhieu-may
for m in may-web may-db may-log; do kill "$(cat $m/sshd.pid)"; done</code></pre>
<div class="callout ok">
<p><strong>Đạt khi:</strong> ở bước 3 bạn đoán đúng là <code>MAT</code> kèm <code>Connection refused</code> chứ không phải hết giờ, và nói được vì sao; <code>loi.txt</code> có tên máy ở mọi dòng; và sau khi dọn, <code>ssh -F ssh_config may-web true</code> báo <code>Connection refused</code>. Sau đó bạn có thể xoá thư mục <code>~/thu-linux/nhieu-may</code>.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Vòng lặp <code>while read -r m; do ssh "$m" uptime; done &lt; ds-may.txt</code> có ba máy mà chỉ ghé máy đầu. Vì sao?<br>A. Máy thứ hai đang tắt, và <code>while</code> dừng ở lần lỗi đầu tiên<br>B. <code>ssh</code> đã đọc mất phần còn lại của danh sách<br>C. <code>read -r</code> chỉ trả về một dòng của tệp, nên cần thêm biến đếm<br>D. SSH chỉ cho một kết nối một lúc từ cùng một terminal</li>
  <li>Một sáng, <code>ssh may-log</code> báo REMOTE HOST IDENTIFICATION HAS CHANGED. Bước đầu tiên đúng là gì?<br>A. Xoá cả tệp <code>known_hosts</code> để cảnh báo không quay lại<br>B. Nối bằng <code>StrictHostKeyChecking=no</code>, vì địa chỉ vẫn như cũ<br>C. Tạo cặp khoá mới trên máy mình rồi chép nửa công khai sang<br>D. Tìm hiểu vì sao đổi, và so vân tay qua một đường khác</li>
  <li>Ngồi quán cà phê, <code>ssh an@192.168.1.23</code> không tới được máy ở nhà. Lý do là gì?<br>A. Địa chỉ đó chỉ có nghĩa bên trong mạng nhà bạn<br>B. SSH từ chối chạy trên Wi-Fi công cộng nếu chưa bật VPN<br>C. Cặp khoá gắn với mạng nơi nó được tạo ra<br>D. Đường mạng gia đình chỉ gửi ra chứ không bao giờ cho câu trả lời đi vào</li>
  <li><code>ssh may-db 'grep ERROR app.log'</code> không in gì và thoát mã 1. Chuyện gì đã xảy ra?<br>A. Kết nối hỏng trước khi lệnh kịp chạy<br>B. Lệnh chạy quá lâu nên bị <code>ConnectTimeout</code> dừng<br>C. Kết nối tốt, và <code>grep</code> không tìm thấy dòng nào khớp<br>D. Khoá bị từ chối nên máy chủ trả về kết quả rỗng</li>
  <li>Tệp nào được phép chép sang mọi máy bạn muốn đăng nhập?<br>A. <code>id_ed25519</code>, vì thiếu nó máy chủ không nhận ra bạn<br>B. <code>id_ed25519.pub</code><br>C. Cả hai tệp, miễn là bên kia để quyền 600<br>D. Không tệp nào: máy chủ tự tạo một cặp cho mỗi người vào</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Vân tay máy chủ</span><span class="v">chuỗi ngắn rút ra từ khoá công khai của máy chủ, để nhận mặt nó</span></div>
  <div class="kv"><span class="k">known_hosts</span><span class="v">danh sách vân tay các máy bạn đã chấp nhận</span></div>
  <div class="kv"><span class="k">BatchMode</span><span class="v">SSH không bao giờ dừng lại hỏi, thiếu gì thì báo lỗi luôn</span></div>
  <div class="kv"><span class="k">NAT</span><span class="v">router cho nhiều máy dùng chung một địa chỉ công cộng</span></div>
  <div class="kv"><span class="k">CGNAT</span><span class="v">thêm một lớp NAT ở phía nhà mạng</span></div>
  <div class="kv"><span class="k">VPN</span><span class="v">card mạng ảo, dữ liệu được mã hoá rồi gửi qua internet</span></div>
  <div class="kv"><span class="k">WireGuard</span><span class="v">giao thức VPN gọn, Tailscale dựng trên nó</span></div>
  <div class="kv"><span class="k">DERP</span><span class="v">trạm chuyển tiếp của Tailscale khi hai máy không nối thẳng được</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>B.</strong> Trong vòng lặp, ssh thừa hưởng tệp làm đầu vào chuẩn và nuốt hết. Thêm <code>-n</code> để ssh không đọc gì.</li>
  <li><strong>D.</strong> Thường là máy đó vừa cài lại, nhưng khi có kẻ đứng giữa thì thông báo cũng y hệt. Cặp khoá của bạn không liên quan: khoá bị đổi là của máy chủ.</li>
  <li><strong>A.</strong> 192.168.x.x là dải riêng, hàng triệu nhà cùng dùng. Câu trả lời vẫn vào được: router nhớ các kết nối bắt đầu từ bên trong. Thứ nó bỏ là kết nối bắt đầu từ bên ngoài.</li>
  <li><strong>C.</strong> ssh trả lại mã thoát của lệnh bên kia, và grep trả 1 nghĩa là không thấy. Kết nối hỏng hay khoá bị từ chối thì là 255. <code>ConnectTimeout</code> chỉ giới hạn lúc nối.</li>
  <li><strong>B.</strong> Tệp <code>.pub</code> là ổ khoá, nội dung của nó được thêm vào <code>authorized_keys</code>. Tệp không có <code>.pub</code> là chìa, và không bao giờ rời máy bạn.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Danh bạ <code>~/.ssh/config</code> cho mỗi máy một tên. Khoá bí mật không rời máy bạn. Vân tay phải so qua hai đường khác nhau.</li>
  <li>Lặp qua nhiều máy: nháy đơn, <code>ssh -n</code>, <code>BatchMode=yes</code>, <code>ConnectTimeout</code>, và một hạn cho cả lệnh.</li>
  <li>Mã 255 là SSH hỏng; mã khác là lệnh bên kia hỏng.</li>
  <li>Lọc log ở bên kia rồi mới gửi về, nhớ gắn tên máy.</li>
  <li>NAT cho đi ra, không cho tự nhiên đi vào. VPN như Tailscale giúp hai máy cùng đi ra và gặp nhau.</li>
  <li>Windows dùng cùng lệnh SSH, nhưng shell mặc định là <code>cmd</code> và khoá của quản trị viên nằm chỗ khác.</li>
</ul>
<p>Xong phần này, bạn đã sẵn sàng cho <a href="/courses/linux-bash/learn?lessonSlug=lnx-19-10-quiz">bài kiểm tra Chương 19</a>.</p>
<a class="link-card" href="https://man.openbsd.org/ssh_config" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">ssh_config(5)</span><span class="lc-sub">mọi tuỳ chọn của danh bạ SSH, từ chính nhóm viết OpenSSH</span></span>
</a>
<a class="link-card" href="https://tailscale.com/blog/how-nat-traversal-works" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tailscale: hai máy sau NAT gặp nhau thế nào</span><span class="lc-sub">bài giải thích dài và rất dễ hiểu, có hình</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/windows-server/administration/openssh/openssh_install_firstuse" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: bắt đầu với OpenSSH trên Windows</span><span class="lc-sub">cài, bật, tường lửa, và cách gỡ</span></span>
</a>
</div>
`,
};
