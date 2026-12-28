export default {
  title: "21.9 — Writing khammay: one check-up tool for three systems|||21.9 — Tự viết khammay: một lệnh, một bản khám cho cả ba hệ",
  slug: "lnx-21-9-khammay",
  type: 'LESSON',
  isFreePreview: true,
  description: "Viết công cụ khám máy chỉ đọc bằng bash và PowerShell: tách đo khỏi chấm, mã thoát, JSON, và phép thử không lộ thông tin riêng.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 21 · Lesson 21.9 · Examining and fixing computers from the command line</span>
<h2>Writing your own <code>khammay</code>: one command, one check-up, on all three systems</h2>
<p class="lead">You go home for the weekend and three neighbours queue up with three computers. Typing the six commands of <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-1-xem-ho-may">Lesson 21.1</a> on each means typing eighteen times, reading eighteen results, and missing at least one. This lesson packs the six questions into a tool named <code>khammay</code> ("examine the machine"): it runs for two seconds, prints seven lines and judges each one as "ok", "watch" or "worry". It is also the first thing in this chapter that others will run on their own computers, so it has to deserve their trust.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Write a read-only tool that runs on macOS, Linux and Windows.</li>
  <li>Separate <strong>measuring</strong> from <strong>judging</strong>, so that you can test without owning a broken machine.</li>
  <li>Return the right exit code so that scripts and schedulers can use the tool.</li>
  <li>Test automatically, including a test that private information does not leak.</li>
  <li>Explain why "could not measure" must never be printed as "ok".</li>
</ul>
</div>
<h3>The brief, written before any code</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Read-only</span><span class="v">writes nothing, installs nothing, needs no administrator rights</span></div>
  <div class="kv"><span class="k">One command</span><span class="v"><code>khammay</code>, plus <code>--json</code> for machines</span></div>
  <div class="kv"><span class="k">Discreet</span><span class="v">prints no host name, address, account name or serial number; the host name needs <code>--rieng-tu</code> ("private")</span></div>
  <div class="kv"><span class="k">Useful to scripts</span><span class="v">exit code 0 fine, 1 watch, 2 worry, 64 bad usage</span></div>
  <div class="kv"><span class="k">Honest</span><span class="v">when a measurement fails, it says so ("khong doc duoc", could not read)</span></div>
  <div class="kv"><span class="k">Nothing to install</span><span class="v">only built-in commands; works on the old bash 3.2 of macOS and on PowerShell 5.1</span></div>
</div>
<p>These six lines decide nearly everything below. Writing the brief first is cheaper than repairing the code later.</p>
<h3>The shape of the tool</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Read the flags</span><span class="lz-d"><code>--json</code>, <code>--rieng-tu</code>; an unknown flag is an error, exit 64</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Measure</span><span class="lz-d"><code>do_mac</code>, <code>do_linux</code>; one function per system, filling the <strong>same variable names</strong></span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Judge</span><span class="lz-d">one shared function, <code>cham</code>, which does not know which system it is on</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Print</span><span class="lz-d">for people, or JSON for machines</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Exit</span><span class="lz-d">with the worst level found</span></div>
</div>
<p>Step 2 is the only place where the systems differ. Every rule about good and bad lives in step 3, written once.</p>
<h3>Part 1: frame and rules</h3>
<pre><code class="language-bash">#!/usr/bin/env bash
<span class="tok-comment"># khammay: a quick, read-only check-up</span>
<span class="tok-comment"># Exit codes: 0 fine, 1 watch, 2 worry, 64 bad usage</span>
set -u
export LC_ALL=C                                # decimals always use a dot
rieng=0 json=0 xau=0
dong=()
for co in "$@"; do
  case $co in
    --json) json=1 ;;
    --rieng-tu) rieng=1 ;;                     # also print host name and home address
    -h | --help) echo 'khammay [--json] [--rieng-tu]'; exit 0 ;;
    *) echo "khammay: khong hieu '$co'" &gt;&amp;2; exit 64 ;;
  esac
done

ghi() { dong+=("$1|$2|$3"); if [ "$1" -gt "$xau" ]; then xau=$1; fi; }      # ghi &lt;level&gt; &lt;name&gt; &lt;text&gt;
la_so() { case $1 in '' | *[!0-9]*) return 1 ;; esac; }

<span class="tok-comment"># cham &lt;name&gt; &lt;number&gt; &lt;watch&gt; &lt;worry&gt; &lt;thap=low is bad|cao=high is bad&gt; &lt;text&gt;</span>
cham() {
  local muc=0
  if ! la_so "$2"; then ghi 1 "$1" 'khong doc duoc'; return; fi      # not measured is never "fine"
  if [ "$5" = thap ]; then
    if [ "$2" -lt "$4" ]; then muc=2; elif [ "$2" -lt "$3" ]; then muc=1; fi
  else
    if [ "$2" -gt "$4" ]; then muc=2; elif [ "$2" -gt "$3" ]; then muc=1; fi
  fi
  ghi "$muc" "$1" "$6"
}</code></pre>
<p>Four places worth a pause:</p>
<ul>
  <li><code>set -u</code>: using a variable that was never set stops the script. There is no <code>set -e</code>, because here a failed measurement is normal and must be <strong>reported</strong>, not bring the whole check-up down.</li>
  <li><code>LC_ALL=C</code>: a machine set to Vietnamese or French prints <code>5,2</code> instead of <code>5.2</code>, and <code>awk</code> misreads it.</li>
  <li><code>la_so</code> ("is a number") stops everything that is not a number before any comparison.</li>
  <li><code>ghi</code> ("record") remembers the worst level, which becomes the exit code.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — a tool that says "ok" while blind.</strong> Quick code tends to be <code>[ "$ram" -lt 10 ] &amp;&amp; echo WORRY || echo ok</code>. If <code>$ram</code> is empty, the comparison fails and the second branch prints <code>ok</code>. The user believes the memory is fine when it was never measured. That is why the <code>khong doc duoc</code> line comes <strong>before</strong> every comparison.</p></div>
<h3>Part 2: measuring, one way per system</h3>
<pre><code class="language-bash">he='' ngay='' o_pt='' o_gb='' ram_pt='' tai_pt='' mat='' dns=0

do_mac() {
  he="macOS $(sw_vers -productVersion)"
  ngay=$(( ($(date +%s) - $(sysctl -n kern.boottime | sed -E 's/^{ sec = ([0-9]+).*/&#92;1/')) / 86400 ))
  read -r o_pt o_gb &lt; &lt;(df -k /System/Volumes/Data | awk 'NR==2 {printf "%d %d&#92;n", $4*100/$2, $4/1048576}')
  ram_pt=$(memory_pressure | awk '/free percentage/ {print int($NF)}')
  tai_pt=$(sysctl -n vm.loadavg | awk -v n="$(sysctl -n hw.ncpu)" '{print int($2*100/n)}')
  mat=$(ping -c 3 -t 6 1.1.1.1 2&gt;/dev/null | awk -F'[, ]+' '/packet loss/ {for (i=1;i&lt;=NF;i++) if ($i ~ /%/) print int($i)}')
  dscacheutil -q host -a name example.com | grep -q address &amp;&amp; dns=1
}

do_linux() {
  he=$(. /etc/os-release &amp;&amp; echo "$PRETTY_NAME")
  ngay=$(awk '{print int($1/86400)}' /proc/uptime)
  read -r o_pt o_gb &lt; &lt;(df -kP / /home 2&gt;/dev/null | awk 'NR&gt;1 {p=$4*100/$2; if (m=="" || p&lt;m) {m=p; g=$4/1048576}} END {printf "%d %d&#92;n", m, g}')
  ram_pt=$(awk '/^MemTotal/ {t=$2} /^MemAvailable/ {a=$2} END {print int(a*100/t)}' /proc/meminfo)
  tai_pt=$(awk -v n="$(nproc)" '{print int($1*100/n)}' /proc/loadavg)
  mat=$(ping -c 3 -w 6 1.1.1.1 2&gt;/dev/null | awk -F'[, ]+' '/packet loss/ {for (i=1;i&lt;=NF;i++) if ($i ~ /%/) print int($i)}')
  getent hosts example.com &gt;/dev/null &amp;&amp; dns=1
}

nap_gia() {                                    # tests only: fake numbers, name=value
  local k v
  while IFS='=' read -r k v; do
    case $k in he | ngay | o_pt | o_gb | ram_pt | tai_pt | mat | dns) printf -v "$k" '%s' "$v" ;; esac
  done &lt; "$1"
}</code></pre>
<p>Some choices with reasons:</p>
<ul>
  <li>On Linux the uptime comes from <code>/proc/uptime</code>, a counter that does not depend on the clock. The seven-hour trap of <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">Lesson 21.6</a> cannot touch it.</li>
  <li>The CPU load is divided by the number of cores: a load of 8 means very different things on 4 cores and on 16.</li>
  <li><code>nap_gia</code> ("load fakes") reads <code>name=value</code> lines and accepts only names from a list. The shorter way is to <code>source</code> the file, but that <strong>runs</strong> whatever is written in it.</li>
  <li><code>&lt; &lt;(…)</code> replaces a pipe, because <code>read</code> at the end of a pipe sets its variables in a subshell, where they vanish (<a href="/courses/linux-bash/learn?lessonSlug=lnx-13-2-luong-nang-cao">Lesson 13.2</a>).</li>
</ul>
<h3>Part 3: judge, print, exit</h3>
<pre><code class="language-bash">if [ -n "&#36;{KHAMMAY_GIA:-}" ]; then nap_gia "$KHAMMAY_GIA"
else
  case $(uname -s) in
    Darwin) do_mac ;;
    Linux) do_linux ;;
    *) echo 'khammay: chua ho tro he nay' &gt;&amp;2; exit 64 ;;
  esac
fi

ghi 0 he "&#36;{he:-khong ro}"
cham bat-may "$ngay" 14 45 cao "$ngay ngay chua khoi dong lai"
if la_so "$o_gb" &amp;&amp; [ "$o_gb" -lt 10 ]; then o_pt=0; fi      # under 10 GB is a worry whatever the percentage
cham o-dia "$o_pt" 15 5 thap "con $o_gb GB"
cham ram "$ram_pt" 25 10 thap "con dung duoc $ram_pt%"
cham cpu "$tai_pt" 100 200 cao "tai $tai_pt% so nhan"
cham mang "$mat" 0 50 cao "mat $mat% goi"
if [ "$dns" = 1 ]; then ghi 0 dns 'doi duoc ten ra so'; else ghi 2 dns 'khong doi duoc ten ra so'; fi
if [ "$rieng" = 1 ]; then
  ghi 0 ten-may "$(uname -n)"
  ghi 0 dia-chi "$(ipconfig getifaddr en0 2&gt;/dev/null || hostname -I 2&gt;/dev/null)"
fi

if [ "$json" = 1 ]; then
  dau=''
  printf '{"muc":%d,"ket_qua":[' "$xau"
  for d in "&#36;{dong[@]}"; do
    IFS='|' read -r muc ten loi &lt;&lt;&lt; "$d"
    printf '%s{"muc":%d,"ten":"%s","loi":"%s"}' "$dau" "$muc" "$ten" "&#36;{loi//&#92;"/}"; dau=,
  done
  echo ']}'
else
  nhan=('[ ok ]' '[de y]' '[ LO ]')
  for d in "&#36;{dong[@]}"; do
    IFS='|' read -r muc ten loi &lt;&lt;&lt; "$d"
    printf '%s %-8s %s&#92;n' "&#36;{nhan[$muc]}" "$ten" "$loi"
  done
fi
exit "$xau"</code></pre>
<p>The limits come from the table in Lesson 21.1. They are your choice: keep them in one place, easy to see and easy to change.</p>
<h3>Running it for real</h3>
<p>Put the three parts into one file named <code>khammay</code>. On a Mac:</p>
<pre><code class="language-bash">chmod +x khammay thu-khammay.sh
./khammay; echo "ma $?"</code></pre>
<div class="out">[ ok ] he       macOS 27.2.1
[ ok ] bat-may  7 ngay chua khoi dong lai
[ LO ] o-dia    con 10 GB
[ ok ] ram      con dung duoc 75%
[de y] cpu      tai 144% so nhan
[ ok ] mang     mat 0% goi
[ ok ] dns      doi duoc ten ra so
ma 2</div>
<p>On Fedora:</p>
<pre><code class="language-bash">./khammay; echo "ma $?"</code></pre>
<div class="out">[ ok ] he       Fedora Linux 44 (KDE Plasma Desktop Edition)
[ ok ] bat-may  0 ngay chua khoi dong lai
[ LO ] o-dia    con 14 GB
[ ok ] ram      con dung duoc 77%
[ ok ] cpu      tai 9% so nhan
[ ok ] mang     mat 0% goi
[ ok ] dns      doi duoc ten ra so
ma 2</div>
<p>Reading it: <code>o-dia</code> is the disk ("con 10 GB" means 10 GB left), <code>bat-may</code> is uptime in days, <code>mang</code> is the network with its packet loss, <code>dns</code> says whether names resolve; <code>ma</code> is the exit code. Both machines are nearly out of disk space, and the tool says so before anyone complains. Exit code 2 tells a script the same without reading words.</p>
<h3>The PowerShell version for Windows</h3>
<p>The bash version cannot examine Windows, not even inside Git Bash: it prints <code>chua ho tro he nay</code> ("this system is not supported yet") and exits with code 64. So Windows gets its own version in PowerShell, which every Windows machine has.</p>
<pre><code class="language-powershell"><span class="tok-comment"># khammay.ps1: a quick, read-only check-up for Windows. Works on PowerShell 5.1 and 7</span>
param([switch]$Json, [switch]$RiengTu, [string]$Gia)
$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue'
$dong = [Collections.Generic.List[object]]::new()

function Add-Dong([int]$Muc, [string]$Ten, [string]$Loi) { $dong.Add([pscustomobject]@{ muc = $Muc; ten = $Ten; loi = $Loi }) }

function Test-So($Ten, $So, $DeY, $Lo, [switch]$CaoLaXau, $Loi) {
  if ($null -eq $So -or "$So" -notmatch '^&#92;d+$') { Add-Dong 1 $Ten 'khong doc duoc'; return }      # not measured is never "fine"
  $s = [int]$So; $muc = 0
  if ($CaoLaXau) { if ($s -gt $Lo) { $muc = 2 } elseif ($s -gt $DeY) { $muc = 1 } }
  else           { if ($s -lt $Lo) { $muc = 2 } elseif ($s -lt $DeY) { $muc = 1 } }
  Add-Dong $muc $Ten $Loi
}

function Get-SoDo {                            # one try per number: one failure must not sink the rest
  $d = @{}
  try { $os = Get-CimInstance Win32_OperatingSystem
        $d.he = "$($os.Caption) $($os.BuildNumber)" -replace 'Microsoft '
        $d.ngay = [int][math]::Floor(((Get-Date) - $os.LastBootUpTime).TotalDays)
        $d.ram_pt = [int][math]::Floor($os.FreePhysicalMemory * 100 / $os.TotalVisibleMemorySize) } catch { }
  try { $o = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='$env:SystemDrive'"
        $d.o_gb = [int][math]::Floor($o.FreeSpace / 1GB); $d.o_pt = [int][math]::Floor($o.FreeSpace * 100 / $o.Size) } catch { }
  try { $d.cpu = [int](Get-CimInstance Win32_PerfFormattedData_PerfOS_Processor -Filter "Name='_Total'").PercentProcessorTime } catch { }
  try { $toi = @(1..3 | Where-Object { Test-Connection 1.1.1.1 -Count 1 -Quiet }).Count
        $d.mat = [int]((3 - $toi) * 100 / 3) } catch { }
  try { $null = Resolve-DnsName example.com -Type A; $d.dns = 1 } catch { $d.dns = 0 }
  $d
}</code></pre>
<pre><code class="language-powershell">if ($Gia) { $d = @{}; Get-Content $Gia | ForEach-Object { $k, $v = $_ -split '=', 2; $d[$k] = $v } }      # tests only
else { $d = Get-SoDo }

$he = if ($d.he) { $d.he } else { 'khong ro' }
Add-Dong 0 'he' $he
Test-So 'bat-may' $d.ngay 14 45 -CaoLaXau -Loi "$($d.ngay) ngay chua khoi dong lai"
if ("$($d.o_gb)" -match '^&#92;d+$' -and [int]$d.o_gb -lt 10) { $d.o_pt = 0 }
Test-So 'o-dia' $d.o_pt 15 5 -Loi "con $($d.o_gb) GB"
Test-So 'ram' $d.ram_pt 25 10 -Loi "con dung duoc $($d.ram_pt)%"
Test-So 'cpu' $d.cpu 70 95 -CaoLaXau -Loi "dang dung $($d.cpu)%"
Test-So 'mang' $d.mat 0 50 -CaoLaXau -Loi "mat $($d.mat)% goi"
if ("$($d.dns)" -eq '1') { Add-Dong 0 'dns' 'doi duoc ten ra so' } else { Add-Dong 2 'dns' 'khong doi duoc ten ra so' }
if ($RiengTu) { Add-Dong 0 'ten-may' $env:COMPUTERNAME }

$xau = ($dong.muc | Measure-Object -Maximum).Maximum
if ($Json) { [pscustomobject]@{ muc = $xau; ket_qua = $dong.ToArray() } | ConvertTo-Json -Compress -Depth 3 }
else { $nhan = '[ ok ]', '[de y]', '[ LO ]'; $dong | ForEach-Object { '{0} {1,-8} {2}' -f $nhan[$_.muc], $_.ten, $_.loi } }
exit $xau</code></pre>
<p>Same names, same limits, same exit codes. Two differences: the CPU is read directly as a percentage because Windows has no "load average" like Unix, and every measurement has its own <code>try</code>.</p>
<pre><code class="language-powershell">powershell -ExecutionPolicy Bypass -File .&#92;khammay.ps1; "ma $LASTEXITCODE"</code></pre>
<div class="out">[ ok ] he       Windows 11 Home Single Language 26300
[ ok ] bat-may  0 ngay chua khoi dong lai
[ ok ] o-dia    con 228 GB
[ ok ] ram      con dung duoc 64%
[ ok ] cpu      dang dung 3%
[ ok ] mang     mat 0% goi
[ ok ] dns      doi duoc ten ra so
ma 0</div>
<p><code>-ExecutionPolicy Bypass</code> applies to <strong>this one run</strong> and does not change the machine's setting (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-4-script-powershell">Lesson 20.4</a>). Save the <code>.ps1</code> file as UTF-8 <strong>with a BOM</strong>; otherwise PowerShell 5.1 misreads the accented letters in the comments.</p>
<h3>Automatic tests with an invented broken machine</h3>
<p>How do you test the "8 GB left" branch when you have 200 GB free? Do not fill the disk. Feed in fake numbers:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
<span class="tok-comment"># Test khammay with fake numbers: same result on any machine</span>
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
hong=0
thu() {                                        # thu &lt;description&gt; &lt;expected code&gt; &lt;expected text&gt; [flags…]
  local mo_ta=$1 cho=$2 chu=$3 ra ma=0; shift 3
  ra=$(KHAMMAY_GIA=$t/so bash "&#36;{KHAMMAY:-./khammay}" "$@" 2&gt;&amp;1) || ma=$?
  if [ "$ma" = "$cho" ] &amp;&amp; grep -qF -- "$chu" &lt;&lt;&lt; "$ra"; then echo "dat   $mo_ta"
  else echo "HONG  $mo_ta (ma $ma)"; hong=$((hong + 1)); fi
}
tot() { printf '%s&#92;n' he=May-thu ngay=3 o_pt=40 o_gb=200 ram_pt=60 tai_pt=20 mat=0 dns=1 "$@" &gt; "$t/so"; }

tot;                 thu 'may khoe'                       0 '[ ok ] o-dia'
tot o_pt=9;          thu 'o con 9%: de y'                 1 '[de y] o-dia'
tot o_gb=8;          thu 'o con 8 GB du 40%: lo'          2 '[ LO ] o-dia'
tot dns=0;           thu 'hong dns: lo'                   2 '[ LO ] dns'
tot ram_pt=;         thu 'khong do duoc ram: khong ghi ok' 1 'khong doc duoc'
tot;                 thu 'json co muc chung'              0 '{"muc":0,' --json
tot;                 thu 'co la thi bao loi'              64 "khong hieu '--xoa'" --xoa
tot "ngay=&#92;$(touch $t/bi-chay)"; thu 'so gia chua lenh: khong duoc chay' 1 'khong doc duoc'
if [ -e "$t/bi-chay" ]; then echo 'HONG  lenh trong tep da chay'; hong=$((hong + 1)); fi

ra=$(bash "&#36;{KHAMMAY:-./khammay}")             # a real run must leak nothing
if grep -qiE "$(whoami)|$(uname -n)|([0-9a-f]{2}:){5}[0-9a-f]{2}|([0-9]{1,3}&#92;.){3}[0-9]{1,3}" &lt;&lt;&lt; "$ra"
then echo 'HONG  lo thong tin rieng'; hong=$((hong + 1)); else echo 'dat   khong lo ten, MAC, IP'; fi
echo "hong: $hong"; exit "$((hong &gt; 0))"</code></pre>
<pre><code class="language-bash">./thu-khammay.sh</code></pre>
<div class="out">dat   may khoe
dat   o con 9%: de y
dat   o con 8 GB du 40%: lo
dat   hong dns: lo
dat   khong do duoc ram: khong ghi ok
dat   json co muc chung
dat   co la thi bao loi
dat   so gia chua lenh: khong duoc chay
dat   khong lo ten, MAC, IP
hong: 0</div>
<p>("dat" means passed, "HONG" failed, "hong: 0" no failures.) Look closely at three of the tests:</p>
<ul>
  <li><strong>A fake number containing a command</strong>: <code>ngay=$(touch …)</code> makes sure the tool treats it as text and never runs it.</li>
  <li><strong>Memory could not be measured</strong>: exactly the "blind but ok" trap above, now locked by a test.</li>
  <li><strong>No name, MAC or IP leaks</strong>: it runs for real and searches the output. If someone later adds a line that prints the host name, this test will complain.</li>
</ul>
<p>The Windows version has <code>thu-khammay.ps1</code> with the same idea, seven tests, run on PowerShell 5.1 and 7:</p>
<pre><code class="language-powershell"><span class="tok-comment"># Test khammay.ps1 with fake numbers</span>
$cong = Join-Path $PSScriptRoot 'khammay.ps1'; $tep = Join-Path $PSScriptRoot 'so-gia.txt'; $hong = 0
$vo = (Get-Process -Id $PID).Path              # use the same PowerShell that is running
function Test-Ca($MoTa, $Cho, $Chu, $Doi = @{}, $Co = @()) {
  $so = [ordered]@{ he = 'May-thu'; ngay = 3; o_pt = 40; o_gb = 200; ram_pt = 60; cpu = 20; mat = 0; dns = 1 }
  foreach ($k in $Doi.Keys) { $so[$k] = $Doi[$k] }
  $so.GetEnumerator() | ForEach-Object { "$($_.Key)=$($_.Value)" } | Set-Content $tep
  $ra = (&amp; $vo -NoProfile -ExecutionPolicy Bypass -File $cong -Gia $tep @Co | Out-String); $ma = $LASTEXITCODE
  if ($ma -eq $Cho -and $ra.Contains($Chu)) { "dat   $MoTa" } else { "HONG  $MoTa (ma $ma)"; $script:hong++ }
}
Test-Ca 'may khoe' 0 '[ ok ] o-dia'
Test-Ca 'o con 9%: de y' 1 '[de y] o-dia' @{ o_pt = 9 }
Test-Ca 'o con 8 GB du 40%: lo' 2 '[ LO ] o-dia' @{ o_gb = 8 }
Test-Ca 'hong dns: lo' 2 '[ LO ] dns' @{ dns = 0 }
Test-Ca 'khong do duoc ram: khong ghi ok' 1 'khong doc duoc' @{ ram_pt = '' }
Test-Ca 'json co muc chung' 0 '"muc":0' @{} @('-Json')
Remove-Item $tep
$ra = (&amp; $vo -NoProfile -ExecutionPolicy Bypass -File $cong | Out-String)
if ($ra -match [regex]::Escape($env:COMPUTERNAME) -or $ra -match [regex]::Escape($env:USERNAME) -or $ra -match '([0-9A-F]{2}[:-]){5}[0-9A-F]{2}|(&#92;d{1,3}&#92;.){3}&#92;d{1,3}') { 'HONG  lo thong tin rieng'; $hong++ } else { 'dat   khong lo ten, MAC, IP' }
"hong: $hong"; exit [int]($hong -gt 0)</code></pre>
<h3>Using the JSON output</h3>
<pre><code class="language-bash">./khammay --json | jq -r '.ket_qua[] | select(.muc &gt; 0) | .ten + ": " + .loi'      # only what is not fine</code></pre>
<div class="out">o-dia: con 10 GB
cpu: tai 128% so nhan</div>
<p>Here <code>khammay</code> meets the rest of the course: <code>jq</code> to filter, <code>cron</code> or a timer to run it every morning, and the exit code to decide whether to send a message.</p>
<h3>Giving it to someone else</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">👀</span><div class="lz-nbody"><div class="lz-ntitle">Let them read it first</div><div class="lz-nsub">Being short enough to read in three minutes is a feature. Say clearly: it only reads, and sends nothing anywhere except two network tests.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🚫</span><div class="lz-nbody"><div class="lz-ntitle">Never ask them to type <code>curl … | bash</code></div><div class="lz-nsub">That is a bad habit you do not want to teach your family. Send the file together with its hash.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🌐</span><div class="lz-nbody"><div class="lz-ntitle">Two places touch the network</div><div class="lz-nsub"><code>ping 1.1.1.1</code> and looking up <code>example.com</code>. On a company network ask first, or use an internal host.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🏷️</span><div class="lz-nbody"><div class="lz-ntitle">Give it a version</div><div class="lz-nsub">Add <code>--version</code> as soon as a second person uses it. Otherwise two people discuss two different copies.</div></div></div>
</div>
<h3>What companies do</h3>
<p>Nobody checks a few hundred machines by hand. They install a collector (osquery, the Zabbix agent, Prometheus node exporter…) and read one shared screen. Inside, though, are your three parts: measure, judge, report. Once you understand this version of about 100 lines, their alert settings read quickly, see <a href="/courses/linux-bash/learn?lessonSlug=lnx-16-3-tu-dong-hoa-giam-sat">Lesson 16.3</a>.</p>
<h3>Going further</h3>
<ul>
  <li>Allow custom limits through environment variables, for example <code>KHAMMAY_O_DE_Y=20</code>, and test what happens when someone puts letters there.</li>
  <li>Add <code>--so-voi old.json</code> ("compare with"): print only what got <strong>worse</strong> since last time.</li>
  <li>Run the tests in GitHub Actions on <code>macos-latest</code>, <code>ubuntu-latest</code> and <code>windows-latest</code>. Three free machines for a three-system tool.</li>
  <li><code>shellcheck khammay</code>: the version in this lesson has only one "info" note left, about <code>/etc/os-release</code>.</li>
</ul>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "Why should a tool have different exit codes?"<br><em>Sample:</em> "So that scripts and monitoring can react without reading text. Text changes; the exit code is a contract."<br><em>Follow-up:</em> "Why 64 for bad usage?"</li>
  <li><strong>Intermediate:</strong> "How do you test a script that depends on real hardware?"<br><em>Sample:</em> "I separate measuring from deciding and feed fake numbers into the deciding part. The measuring part runs for real on each system."<br><em>Follow-up:</em> "What can go wrong in measuring that fakes never catch?"</li>
  <li><strong>Hard:</strong> "Your tool runs on 5,000 customer machines. What worries you?"<br><em>Sample:</em> "Least privilege, read-only, a time limit on each measurement, no personal data sent, signature and version, rolling out in groups."<br><em>Follow-up:</em> "What if one measurement hangs forever?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>bash</th><th>PowerShell</th></tr></thead><tbody>
<tr><td>Read a flag</td><td><code>case $co in --json) …</code></td><td><code>param([switch]$Json)</code></td></tr>
<tr><td>Know which system this is</td><td><code>uname -s</code></td><td><code>$PSVersionTable.Platform</code> (version 7 only)</td></tr>
<tr><td>Check for a number</td><td><code>case $1 in *[!0-9]*)</code></td><td><code>-match '^&#92;d+$'</code></td></tr>
<tr><td>Produce JSON</td><td><code>printf</code></td><td><code>ConvertTo-Json</code></td></tr>
<tr><td>Return an exit code</td><td><code>exit "$xau"</code></td><td><code>exit $xau</code>, read with <code>$LASTEXITCODE</code></td></tr>
<tr><td>Find mistakes</td><td><code>shellcheck</code></td><td><code>Invoke-ScriptAnalyzer</code> (must be installed)</td></tr>
</tbody></table>
<p>Every block in this lesson was run for real, except <code>Invoke-ScriptAnalyzer</code> and the "going further" part.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>You need:</strong> one of the three systems and an editor. Keep everything in its own folder.</p>
<ol>
  <li>Copy the three parts into a file named <code>khammay</code>, run it, and read the exit code with <code>echo $?</code>.</li>
  <li>Copy the test file and run it. You must see <code>hong: 0</code>.</li>
  <li><strong>Break it on purpose:</strong> remove the <code>khong doc duoc</code> line from <code>cham</code>. Run the tests again. Which one complains?</li>
  <li>Add an item: number of sudden stops, updates waiting, or battery strength. Write the test <strong>first</strong>, watch it fail, then write the code.</li>
  <li>Ask a friend to run it on their machine. Do they understand the seven lines?</li>
</ol>
<p><strong>Done when:</strong> you have at least one test of your own, and you saw it fail once before it passed.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>The memory reading fails and the variable is empty. What should the tool print?<br>A. Nothing for that line<br>B. "Could not read", at least as "watch"<br>C. "ok", since no problem was seen<br>D. "worry", and stop the whole check-up at once</li>
  <li>Why does the tool measure in <code>do_mac</code> / <code>do_linux</code> but judge in one shared <code>cham</code>?<br>A. bash allows only one function per system<br>B. It runs faster<br>C. macOS cannot compare numbers<br>D. The rules are written and tested once</li>
  <li>Why does <code>nap_gia</code> read lines and check names instead of using <code>source</code>?<br>A. <code>source</code> would run whatever is in the file<br>B. <code>source</code> does not exist on macOS<br>C. Reading lines is shorter to write<br>D. <code>source</code> cannot read numbers that contain a dot</li>
  <li>A scheduler must send a message only when something is really wrong. What should it look at?<br>A. The colour of the output<br>B. The number of lines printed<br>C. The exit code 2<br>D. The word LO, searched for in the printed text</li>
  <li>What does the "no name, MAC, IP" test protect against?<br>A. A later change that prints private data<br>B. A slow network<br>C. Viruses on the tested machine<br>D. Someone changing the limits without asking you first</li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Exit code</span><span class="v">the number a program returns when it ends; 0 means fine</span></div>
  <div class="kv"><span class="k">Limit (threshold)</span><span class="v">the number at which the level changes</span></div>
  <div class="kv"><span class="k">Fixture</span><span class="v">prepared test data that does not come from the real machine</span></div>
  <div class="kv"><span class="k">Subshell</span><span class="v">a separate shell process; variables set there do not come back</span></div>
  <div class="kv"><span class="k">BOM</span><span class="v">three bytes at the start that tell Windows a file is UTF-8</span></div>
  <div class="kv"><span class="k"><code>$LASTEXITCODE</code></span><span class="v">where PowerShell keeps the exit code of the last program</span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>B.</strong> Silence and "ok" both hide the failure. Say it and go on with the other checks.</li>
  <li><strong>D.</strong> Only the way of measuring differs. Rules kept in two copies drift apart.</li>
  <li><strong>A.</strong> Data should stay data. One of the tests puts a command into the file to prove it is not executed.</li>
  <li><strong>C.</strong> Text is for people and may change. The exit code is the agreed signal.</li>
  <li><strong>A.</strong> Promises to users are kept by tests, not by memory.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Write the brief first: read-only, discreet, honest, with exit codes.</li>
  <li>Separate measuring from judging. Measuring differs per system, judging is written once.</li>
  <li>If it could not be measured, say so.</li>
  <li>Test with fake numbers, and also test what the tool must <strong>not</strong> do.</li>
  <li>A short, readable tool is one that others dare to run.</li>
</ul>
<p>Next lesson: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-10-mot-du-an-ba-may">21.10, one project, three machines</a>.</p>
<a class="link-card" href="https://www.shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">paste a script and get its mistakes, each one explained</span></span>
</a>
<a class="link-card" href="https://google.github.io/styleguide/shellguide.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google: Shell Style Guide</span><span class="lc-sub">when to use shell and when to switch language</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_functions_advanced_parameters" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: PowerShell parameters</span><span class="lc-sub"><code>param</code>, <code>switch</code> and checking input values</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 21 · Bài 21.9 · Khám và chữa máy bằng lệnh</span>
<h2>Tự viết <code>khammay</code>: một lệnh, một bản khám, chạy trên cả ba hệ</h2>
<p class="lead">Cuối tuần bạn về quê, ba người họ hàng xếp hàng ba cái máy. Gõ sáu lệnh của <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-1-xem-ho-may">Bài 21.1</a> cho cả ba máy là mười tám lần gõ, mười tám lần đọc bằng mắt, và thế nào cũng sót một. Bài này gói sáu câu hỏi đó vào một công cụ tên <code>khammay</code>: chạy hai giây, in bảy dòng, tự chấm "ổn", "để ý" hay "lo". Đây cũng là lần đầu trong chương bạn viết thứ mà người khác sẽ chạy trên máy của họ, nên nó phải đáng tin.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Viết một công cụ chỉ đọc, chạy được trên macOS, Linux và Windows.</li>
  <li>Tách phần <strong>đo</strong> khỏi phần <strong>chấm</strong>, để thử được mà không cần có máy hỏng.</li>
  <li>Trả mã thoát đúng để script khác và lịch chạy dùng được.</li>
  <li>Thử tự động, gồm cả phép thử "không làm lộ thông tin riêng".</li>
  <li>Nói được vì sao "không đo được" không bao giờ được in là "ổn".</li>
</ul>
</div>
<h3>Đề bài, viết trước khi gõ dòng nào</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Chỉ đọc</span><span class="v">không ghi, không cài, không cần quyền quản trị</span></div>
  <div class="kv"><span class="k">Một lệnh</span><span class="v"><code>khammay</code>, thêm <code>--json</code> cho máy đọc</span></div>
  <div class="kv"><span class="k">Kín</span><span class="v">không in tên máy, địa chỉ, tên tài khoản, số sê-ri; muốn có tên máy phải thêm <code>--rieng-tu</code></span></div>
  <div class="kv"><span class="k">Có ích cho script</span><span class="v">mã thoát 0 ổn, 1 để ý, 2 lo, 64 gõ sai</span></div>
  <div class="kv"><span class="k">Trung thực</span><span class="v">đo không được thì nói "không đọc được"</span></div>
  <div class="kv"><span class="k">Không cần cài thêm</span><span class="v">chỉ dùng lệnh có sẵn; chạy được cả bash 3.2 cũ của macOS và PowerShell 5.1</span></div>
</div>
<p>Sáu dòng này quyết định gần hết mã phía dưới. Viết đề bài trước rẻ hơn sửa mã sau.</p>
<h3>Hình dạng của công cụ</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Đọc cờ</span><span class="lz-d"><code>--json</code>, <code>--rieng-tu</code>; cờ lạ thì báo lỗi, thoát 64</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Đo</span><span class="lz-d"><code>do_mac</code>, <code>do_linux</code>; mỗi hệ một hàm, cùng đổ vào <strong>cùng tên biến</strong></span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Chấm</span><span class="lz-d">một hàm <code>cham</code> dùng chung, không biết mình đang ở hệ nào</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">In</span><span class="lz-d">cho người, hoặc JSON cho máy</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Thoát</span><span class="lz-d">bằng mức xấu nhất</span></div>
</div>
<p>Bước 2 là chỗ duy nhất khác nhau giữa các hệ. Mọi luật đúng sai nằm ở bước 3, viết một lần.</p>
<h3>Phần 1: khung và luật chấm</h3>
<pre><code class="language-bash">#!/usr/bin/env bash
<span class="tok-comment"># khammay: khám nhanh một máy, chỉ đọc</span>
<span class="tok-comment"># Mã thoát: 0 ổn, 1 để ý, 2 lo, 64 gõ sai</span>
set -u
export LC_ALL=C                                # số thập phân luôn dùng dấu chấm
rieng=0 json=0 xau=0
dong=()
for co in "$@"; do
  case $co in
    --json) json=1 ;;
    --rieng-tu) rieng=1 ;;                     # in thêm tên máy, địa chỉ trong nhà
    -h | --help) echo 'khammay [--json] [--rieng-tu]'; exit 0 ;;
    *) echo "khammay: khong hieu '$co'" &gt;&amp;2; exit 64 ;;
  esac
done

ghi() { dong+=("$1|$2|$3"); if [ "$1" -gt "$xau" ]; then xau=$1; fi; }      # ghi &lt;mức&gt; &lt;tên&gt; &lt;lời&gt;
la_so() { case $1 in '' | *[!0-9]*) return 1 ;; esac; }

<span class="tok-comment"># cham &lt;tên&gt; &lt;số&gt; &lt;để ý&gt; &lt;lo&gt; &lt;thap|cao&gt; &lt;lời&gt;</span>
cham() {
  local muc=0
  if ! la_so "$2"; then ghi 1 "$1" 'khong doc duoc'; return; fi      # không đo được thì không được ghi là ổn
  if [ "$5" = thap ]; then
    if [ "$2" -lt "$4" ]; then muc=2; elif [ "$2" -lt "$3" ]; then muc=1; fi
  else
    if [ "$2" -gt "$4" ]; then muc=2; elif [ "$2" -gt "$3" ]; then muc=1; fi
  fi
  ghi "$muc" "$1" "$6"
}</code></pre>
<p>Bốn chỗ đáng dừng lại:</p>
<ul>
  <li><code>set -u</code>: dùng biến chưa đặt là dừng ngay. Không dùng <code>set -e</code>, vì ở đây một phép đo hỏng là chuyện bình thường và phải được <strong>báo cáo</strong>, không phải làm sập cả bản khám.</li>
  <li><code>LC_ALL=C</code>: máy để tiếng Việt hay tiếng Pháp in số <code>5,2</code> thay vì <code>5.2</code>, và <code>awk</code> sẽ hiểu sai.</li>
  <li><code>la_so</code> chặn mọi thứ không phải số trước khi so sánh.</li>
  <li><code>ghi</code> nhớ lại mức xấu nhất để cuối cùng làm mã thoát.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — công cụ báo "ổn" khi nó mù.</strong> Viết nhanh thì hay thành <code>[ "$ram" -lt 10 ] &amp;&amp; echo LO || echo ok</code>. Nếu <code>$ram</code> rỗng, phép so sánh lỗi, và nhánh sau in <code>ok</code>. Người dùng tin là RAM tốt trong khi công cụ chưa hề đo được. Vì vậy dòng <code>khong doc duoc</code> nằm <strong>trước</strong> mọi phép so.</p></div>
<h3>Phần 2: đo, mỗi hệ một cách</h3>
<pre><code class="language-bash">he='' ngay='' o_pt='' o_gb='' ram_pt='' tai_pt='' mat='' dns=0

do_mac() {
  he="macOS $(sw_vers -productVersion)"
  ngay=$(( ($(date +%s) - $(sysctl -n kern.boottime | sed -E 's/^{ sec = ([0-9]+).*/&#92;1/')) / 86400 ))
  read -r o_pt o_gb &lt; &lt;(df -k /System/Volumes/Data | awk 'NR==2 {printf "%d %d&#92;n", $4*100/$2, $4/1048576}')
  ram_pt=$(memory_pressure | awk '/free percentage/ {print int($NF)}')
  tai_pt=$(sysctl -n vm.loadavg | awk -v n="$(sysctl -n hw.ncpu)" '{print int($2*100/n)}')
  mat=$(ping -c 3 -t 6 1.1.1.1 2&gt;/dev/null | awk -F'[, ]+' '/packet loss/ {for (i=1;i&lt;=NF;i++) if ($i ~ /%/) print int($i)}')
  dscacheutil -q host -a name example.com | grep -q address &amp;&amp; dns=1
}

do_linux() {
  he=$(. /etc/os-release &amp;&amp; echo "$PRETTY_NAME")
  ngay=$(awk '{print int($1/86400)}' /proc/uptime)
  read -r o_pt o_gb &lt; &lt;(df -kP / /home 2&gt;/dev/null | awk 'NR&gt;1 {p=$4*100/$2; if (m=="" || p&lt;m) {m=p; g=$4/1048576}} END {printf "%d %d&#92;n", m, g}')
  ram_pt=$(awk '/^MemTotal/ {t=$2} /^MemAvailable/ {a=$2} END {print int(a*100/t)}' /proc/meminfo)
  tai_pt=$(awk -v n="$(nproc)" '{print int($1*100/n)}' /proc/loadavg)
  mat=$(ping -c 3 -w 6 1.1.1.1 2&gt;/dev/null | awk -F'[, ]+' '/packet loss/ {for (i=1;i&lt;=NF;i++) if ($i ~ /%/) print int($i)}')
  getent hosts example.com &gt;/dev/null &amp;&amp; dns=1
}

nap_gia() {                                    # chỉ dùng khi thử: số giả, dạng ten=gia
  local k v
  while IFS='=' read -r k v; do
    case $k in he | ngay | o_pt | o_gb | ram_pt | tai_pt | mat | dns) printf -v "$k" '%s' "$v" ;; esac
  done &lt; "$1"
}</code></pre>
<p>Vài lựa chọn có lý do:</p>
<ul>
  <li>Số ngày bật máy trên Linux lấy từ <code>/proc/uptime</code>, là bộ đếm chạy độc lập với đồng hồ. Nhờ vậy cái bẫy lệch bảy tiếng ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">Bài 21.6</a> không đụng tới nó.</li>
  <li>Tải CPU chia cho số nhân: tải 8 trên máy 4 nhân và trên máy 16 nhân là hai chuyện khác hẳn.</li>
  <li><code>nap_gia</code> đọc từng dòng <code>tên=giá trị</code> và chỉ nhận tên có trong danh sách. Cách ngắn hơn là <code>source</code> tệp đó, nhưng như vậy là <strong>chạy</strong> mọi thứ viết trong tệp.</li>
  <li><code>&lt; &lt;(…)</code> thay cho ống dẫn, vì <code>read</code> đứng cuối ống dẫn sẽ gán biến trong một shell con rồi mất (<a href="/courses/linux-bash/learn?lessonSlug=lnx-13-2-luong-nang-cao">Bài 13.2</a>).</li>
</ul>
<h3>Phần 3: chấm, in, thoát</h3>
<pre><code class="language-bash">if [ -n "&#36;{KHAMMAY_GIA:-}" ]; then nap_gia "$KHAMMAY_GIA"
else
  case $(uname -s) in
    Darwin) do_mac ;;
    Linux) do_linux ;;
    *) echo 'khammay: chua ho tro he nay' &gt;&amp;2; exit 64 ;;
  esac
fi

ghi 0 he "&#36;{he:-khong ro}"
cham bat-may "$ngay" 14 45 cao "$ngay ngay chua khoi dong lai"
if la_so "$o_gb" &amp;&amp; [ "$o_gb" -lt 10 ]; then o_pt=0; fi      # dưới 10 GB là lo, dù phần trăm còn đẹp
cham o-dia "$o_pt" 15 5 thap "con $o_gb GB"
cham ram "$ram_pt" 25 10 thap "con dung duoc $ram_pt%"
cham cpu "$tai_pt" 100 200 cao "tai $tai_pt% so nhan"
cham mang "$mat" 0 50 cao "mat $mat% goi"
if [ "$dns" = 1 ]; then ghi 0 dns 'doi duoc ten ra so'; else ghi 2 dns 'khong doi duoc ten ra so'; fi
if [ "$rieng" = 1 ]; then
  ghi 0 ten-may "$(uname -n)"
  ghi 0 dia-chi "$(ipconfig getifaddr en0 2&gt;/dev/null || hostname -I 2&gt;/dev/null)"
fi

if [ "$json" = 1 ]; then
  dau=''
  printf '{"muc":%d,"ket_qua":[' "$xau"
  for d in "&#36;{dong[@]}"; do
    IFS='|' read -r muc ten loi &lt;&lt;&lt; "$d"
    printf '%s{"muc":%d,"ten":"%s","loi":"%s"}' "$dau" "$muc" "$ten" "&#36;{loi//&#92;"/}"; dau=,
  done
  echo ']}'
else
  nhan=('[ ok ]' '[de y]' '[ LO ]')
  for d in "&#36;{dong[@]}"; do
    IFS='|' read -r muc ten loi &lt;&lt;&lt; "$d"
    printf '%s %-8s %s&#92;n' "&#36;{nhan[$muc]}" "$ten" "$loi"
  done
fi
exit "$xau"</code></pre>
<p>Ngưỡng trong công cụ lấy từ bảng ở Bài 21.1. Chúng là lựa chọn của bạn: để chung một chỗ, dễ thấy, dễ sửa.</p>
<h3>Chạy thật</h3>
<p>Ghép ba phần vào một tệp tên <code>khammay</code>, rồi trên máy Mac:</p>
<pre><code class="language-bash">chmod +x khammay thu-khammay.sh
./khammay; echo "ma $?"</code></pre>
<div class="out">[ ok ] he       macOS 27.2.1
[ ok ] bat-may  7 ngay chua khoi dong lai
[ LO ] o-dia    con 10 GB
[ ok ] ram      con dung duoc 75%
[de y] cpu      tai 144% so nhan
[ ok ] mang     mat 0% goi
[ ok ] dns      doi duoc ten ra so
ma 2</div>
<p>Trên Fedora:</p>
<pre><code class="language-bash">./khammay; echo "ma $?"</code></pre>
<div class="out">[ ok ] he       Fedora Linux 44 (KDE Plasma Desktop Edition)
[ ok ] bat-may  0 ngay chua khoi dong lai
[ LO ] o-dia    con 14 GB
[ ok ] ram      con dung duoc 77%
[ ok ] cpu      tai 9% so nhan
[ ok ] mang     mat 0% goi
[ ok ] dns      doi duoc ten ra so
ma 2</div>
<p>Cả hai máy đều sắp đầy ổ, và công cụ nói ra trước khi có ai kêu. Mã thoát 2 cho script biết điều đó mà không cần đọc chữ.</p>
<h3>Bản PowerShell cho Windows</h3>
<p>Bản bash không khám được Windows, kể cả trong Git Bash: nó báo <code>chua ho tro he nay</code> và thoát với mã 64. Vì vậy Windows có bản riêng, viết bằng PowerShell, thứ máy Windows nào cũng có.</p>
<pre><code class="language-powershell"><span class="tok-comment"># khammay.ps1: khám nhanh một máy Windows, chỉ đọc. Chạy được trên PowerShell 5.1 và 7</span>
param([switch]$Json, [switch]$RiengTu, [string]$Gia)
$ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue'
$dong = [Collections.Generic.List[object]]::new()

function Add-Dong([int]$Muc, [string]$Ten, [string]$Loi) { $dong.Add([pscustomobject]@{ muc = $Muc; ten = $Ten; loi = $Loi }) }

function Test-So($Ten, $So, $DeY, $Lo, [switch]$CaoLaXau, $Loi) {
  if ($null -eq $So -or "$So" -notmatch '^&#92;d+$') { Add-Dong 1 $Ten 'khong doc duoc'; return }      # không đo được thì không được ghi là ổn
  $s = [int]$So; $muc = 0
  if ($CaoLaXau) { if ($s -gt $Lo) { $muc = 2 } elseif ($s -gt $DeY) { $muc = 1 } }
  else           { if ($s -lt $Lo) { $muc = 2 } elseif ($s -lt $DeY) { $muc = 1 } }
  Add-Dong $muc $Ten $Loi
}

function Get-SoDo {                            # mỗi số đo một try: hỏng một cái không kéo theo cả bản khám
  $d = @{}
  try { $os = Get-CimInstance Win32_OperatingSystem
        $d.he = "$($os.Caption) $($os.BuildNumber)" -replace 'Microsoft '
        $d.ngay = [int][math]::Floor(((Get-Date) - $os.LastBootUpTime).TotalDays)
        $d.ram_pt = [int][math]::Floor($os.FreePhysicalMemory * 100 / $os.TotalVisibleMemorySize) } catch { }
  try { $o = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='$env:SystemDrive'"
        $d.o_gb = [int][math]::Floor($o.FreeSpace / 1GB); $d.o_pt = [int][math]::Floor($o.FreeSpace * 100 / $o.Size) } catch { }
  try { $d.cpu = [int](Get-CimInstance Win32_PerfFormattedData_PerfOS_Processor -Filter "Name='_Total'").PercentProcessorTime } catch { }
  try { $toi = @(1..3 | Where-Object { Test-Connection 1.1.1.1 -Count 1 -Quiet }).Count
        $d.mat = [int]((3 - $toi) * 100 / 3) } catch { }
  try { $null = Resolve-DnsName example.com -Type A; $d.dns = 1 } catch { $d.dns = 0 }
  $d
}</code></pre>
<pre><code class="language-powershell">if ($Gia) { $d = @{}; Get-Content $Gia | ForEach-Object { $k, $v = $_ -split '=', 2; $d[$k] = $v } }      # chỉ dùng khi thử
else { $d = Get-SoDo }

$he = if ($d.he) { $d.he } else { 'khong ro' }
Add-Dong 0 'he' $he
Test-So 'bat-may' $d.ngay 14 45 -CaoLaXau -Loi "$($d.ngay) ngay chua khoi dong lai"
if ("$($d.o_gb)" -match '^&#92;d+$' -and [int]$d.o_gb -lt 10) { $d.o_pt = 0 }
Test-So 'o-dia' $d.o_pt 15 5 -Loi "con $($d.o_gb) GB"
Test-So 'ram' $d.ram_pt 25 10 -Loi "con dung duoc $($d.ram_pt)%"
Test-So 'cpu' $d.cpu 70 95 -CaoLaXau -Loi "dang dung $($d.cpu)%"
Test-So 'mang' $d.mat 0 50 -CaoLaXau -Loi "mat $($d.mat)% goi"
if ("$($d.dns)" -eq '1') { Add-Dong 0 'dns' 'doi duoc ten ra so' } else { Add-Dong 2 'dns' 'khong doi duoc ten ra so' }
if ($RiengTu) { Add-Dong 0 'ten-may' $env:COMPUTERNAME }

$xau = ($dong.muc | Measure-Object -Maximum).Maximum
if ($Json) { [pscustomobject]@{ muc = $xau; ket_qua = $dong.ToArray() } | ConvertTo-Json -Compress -Depth 3 }
else { $nhan = '[ ok ]', '[de y]', '[ LO ]'; $dong | ForEach-Object { '{0} {1,-8} {2}' -f $nhan[$_.muc], $_.ten, $_.loi } }
exit $xau</code></pre>
<p>Cùng tên mục, cùng ngưỡng, cùng mã thoát. Khác ở hai điểm: CPU đọc thẳng phần trăm vì Windows không có "tải trung bình" như Unix, và mỗi phép đo có <code>try</code> riêng.</p>
<pre><code class="language-powershell">powershell -ExecutionPolicy Bypass -File .&#92;khammay.ps1; "ma $LASTEXITCODE"</code></pre>
<div class="out">[ ok ] he       Windows 11 Home Single Language 26300
[ ok ] bat-may  0 ngay chua khoi dong lai
[ ok ] o-dia    con 228 GB
[ ok ] ram      con dung duoc 64%
[ ok ] cpu      dang dung 3%
[ ok ] mang     mat 0% goi
[ ok ] dns      doi duoc ten ra so
ma 0</div>
<p><code>-ExecutionPolicy Bypass</code> chỉ có tác dụng cho <strong>một lần chạy này</strong>, không đổi cài đặt của máy (<a href="/courses/linux-bash/learn?lessonSlug=lnx-20-4-script-powershell">Bài 20.4</a>). Lưu tệp <code>.ps1</code> bằng UTF-8 <strong>có BOM</strong>, nếu không PowerShell 5.1 đọc sai tiếng Việt trong chú thích.</p>
<h3>Thử tự động, bằng máy hỏng giả</h3>
<p>Làm sao thử nhánh "ổ còn 8 GB" khi ổ bạn còn 200 GB? Đừng làm đầy ổ. Đưa số giả vào:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
<span class="tok-comment"># Thử khammay bằng số giả: chạy ở máy nào cũng ra như nhau</span>
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
hong=0
thu() {                                        # thu &lt;mô tả&gt; &lt;mã mong đợi&gt; &lt;chữ phải có&gt; [cờ…]
  local mo_ta=$1 cho=$2 chu=$3 ra ma=0; shift 3
  ra=$(KHAMMAY_GIA=$t/so bash "&#36;{KHAMMAY:-./khammay}" "$@" 2&gt;&amp;1) || ma=$?
  if [ "$ma" = "$cho" ] &amp;&amp; grep -qF -- "$chu" &lt;&lt;&lt; "$ra"; then echo "dat   $mo_ta"
  else echo "HONG  $mo_ta (ma $ma)"; hong=$((hong + 1)); fi
}
tot() { printf '%s&#92;n' he=May-thu ngay=3 o_pt=40 o_gb=200 ram_pt=60 tai_pt=20 mat=0 dns=1 "$@" &gt; "$t/so"; }

tot;                 thu 'may khoe'                       0 '[ ok ] o-dia'
tot o_pt=9;          thu 'o con 9%: de y'                 1 '[de y] o-dia'
tot o_gb=8;          thu 'o con 8 GB du 40%: lo'          2 '[ LO ] o-dia'
tot dns=0;           thu 'hong dns: lo'                   2 '[ LO ] dns'
tot ram_pt=;         thu 'khong do duoc ram: khong ghi ok' 1 'khong doc duoc'
tot;                 thu 'json co muc chung'              0 '{"muc":0,' --json
tot;                 thu 'co la thi bao loi'              64 "khong hieu '--xoa'" --xoa
tot "ngay=&#92;$(touch $t/bi-chay)"; thu 'so gia chua lenh: khong duoc chay' 1 'khong doc duoc'
if [ -e "$t/bi-chay" ]; then echo 'HONG  lenh trong tep da chay'; hong=$((hong + 1)); fi

ra=$(bash "&#36;{KHAMMAY:-./khammay}")             # chạy thật: không được lộ gì
if grep -qiE "$(whoami)|$(uname -n)|([0-9a-f]{2}:){5}[0-9a-f]{2}|([0-9]{1,3}&#92;.){3}[0-9]{1,3}" &lt;&lt;&lt; "$ra"
then echo 'HONG  lo thong tin rieng'; hong=$((hong + 1)); else echo 'dat   khong lo ten, MAC, IP'; fi
echo "hong: $hong"; exit "$((hong &gt; 0))"</code></pre>
<pre><code class="language-bash">./thu-khammay.sh</code></pre>
<div class="out">dat   may khoe
dat   o con 9%: de y
dat   o con 8 GB du 40%: lo
dat   hong dns: lo
dat   khong do duoc ram: khong ghi ok
dat   json co muc chung
dat   co la thi bao loi
dat   so gia chua lenh: khong duoc chay
dat   khong lo ten, MAC, IP
hong: 0</div>
<p>Đọc kỹ ba phép thử cuối:</p>
<ul>
  <li><strong>Số giả chứa lệnh</strong>: đặt <code>ngay=$(touch …)</code> để chắc rằng công cụ coi đó là chữ, không chạy nó.</li>
  <li><strong>Không đo được RAM</strong>: chính là cái bẫy "mù mà báo ổn" ở trên, khoá lại bằng một phép thử.</li>
  <li><strong>Không lộ tên, MAC, IP</strong>: chạy thật rồi dò kết quả. Ngày nào đó có người thêm một dòng in tên máy, phép thử này sẽ kêu.</li>
</ul>
<p>Bản Windows có <code>thu-khammay.ps1</code> cùng ý tưởng, bảy phép thử, đã chạy trên PowerShell 5.1 và 7:</p>
<pre><code class="language-powershell"><span class="tok-comment"># Thử khammay.ps1 bằng số giả</span>
$cong = Join-Path $PSScriptRoot 'khammay.ps1'; $tep = Join-Path $PSScriptRoot 'so-gia.txt'; $hong = 0
$vo = (Get-Process -Id $PID).Path              # dùng đúng bản PowerShell đang chạy
function Test-Ca($MoTa, $Cho, $Chu, $Doi = @{}, $Co = @()) {
  $so = [ordered]@{ he = 'May-thu'; ngay = 3; o_pt = 40; o_gb = 200; ram_pt = 60; cpu = 20; mat = 0; dns = 1 }
  foreach ($k in $Doi.Keys) { $so[$k] = $Doi[$k] }
  $so.GetEnumerator() | ForEach-Object { "$($_.Key)=$($_.Value)" } | Set-Content $tep
  $ra = (&amp; $vo -NoProfile -ExecutionPolicy Bypass -File $cong -Gia $tep @Co | Out-String); $ma = $LASTEXITCODE
  if ($ma -eq $Cho -and $ra.Contains($Chu)) { "dat   $MoTa" } else { "HONG  $MoTa (ma $ma)"; $script:hong++ }
}
Test-Ca 'may khoe' 0 '[ ok ] o-dia'
Test-Ca 'o con 9%: de y' 1 '[de y] o-dia' @{ o_pt = 9 }
Test-Ca 'o con 8 GB du 40%: lo' 2 '[ LO ] o-dia' @{ o_gb = 8 }
Test-Ca 'hong dns: lo' 2 '[ LO ] dns' @{ dns = 0 }
Test-Ca 'khong do duoc ram: khong ghi ok' 1 'khong doc duoc' @{ ram_pt = '' }
Test-Ca 'json co muc chung' 0 '"muc":0' @{} @('-Json')
Remove-Item $tep
$ra = (&amp; $vo -NoProfile -ExecutionPolicy Bypass -File $cong | Out-String)
if ($ra -match [regex]::Escape($env:COMPUTERNAME) -or $ra -match [regex]::Escape($env:USERNAME) -or $ra -match '([0-9A-F]{2}[:-]){5}[0-9A-F]{2}|(&#92;d{1,3}&#92;.){3}&#92;d{1,3}') { 'HONG  lo thong tin rieng'; $hong++ } else { 'dat   khong lo ten, MAC, IP' }
"hong: $hong"; exit [int]($hong -gt 0)</code></pre>
<h3>Dùng kết quả JSON</h3>
<pre><code class="language-bash">./khammay --json | jq -r '.ket_qua[] | select(.muc &gt; 0) | .ten + ": " + .loi'      # chỉ lấy chỗ không ổn</code></pre>
<div class="out">o-dia: con 10 GB
cpu: tai 128% so nhan</div>
<p>Chỗ này nối <code>khammay</code> với phần còn lại của khoá: <code>jq</code> để lọc, <code>cron</code> hoặc timer để chạy mỗi sáng, mã thoát để quyết định có nhắn tin hay không.</p>
<h3>Đưa cho người khác chạy</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">👀</span><div class="lz-nbody"><div class="lz-ntitle">Cho họ đọc trước</div><div class="lz-nsub">Công cụ ngắn để đọc hết trong ba phút là một ưu điểm. Nói rõ: chỉ đọc, không gửi gì đi đâu ngoài hai phép thử mạng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🚫</span><div class="lz-nbody"><div class="lz-ntitle">Không bảo họ gõ <code>curl … | bash</code></div><div class="lz-nsub">Đó là thói quen xấu bạn không muốn dạy cho người thân. Gửi tệp, kèm mã băm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🌐</span><div class="lz-nbody"><div class="lz-ntitle">Hai chỗ có chạm mạng</div><div class="lz-nsub"><code>ping 1.1.1.1</code> và tra tên <code>example.com</code>. Trong mạng công ty, hỏi trước hoặc đổi thành máy nội bộ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🏷️</span><div class="lz-nbody"><div class="lz-ntitle">Ghi phiên bản</div><div class="lz-nsub">Thêm <code>--version</code> khi có người thứ hai dùng. Không thì hai người nói về hai bản khác nhau.</div></div></div>
</div>
<h3>Ở công ty làm thế nào</h3>
<p>Không ai chạy tay từng máy khi có vài trăm máy. Họ cài một chương trình thu thập (osquery, Zabbix agent, Prometheus node exporter…) và đọc trên một màn hình chung. Nhưng bên trong vẫn là đúng ba phần của bạn: đo, chấm, báo. Hiểu bản 100 dòng này rồi thì đọc cấu hình cảnh báo của họ rất nhanh, xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-16-3-tu-dong-hoa-giam-sat">Bài 16.3</a>.</p>
<h3>Nâng cao</h3>
<ul>
  <li>Thêm ngưỡng riêng qua biến môi trường, ví dụ <code>KHAMMAY_O_DE_Y=20</code>, và thử cả trường hợp người dùng gõ chữ vào đó.</li>
  <li>Thêm <code>--so-voi tep-cu.json</code>: chỉ in mục <strong>xấu đi</strong> so với lần trước.</li>
  <li>Chạy thử trong GitHub Actions trên <code>macos-latest</code>, <code>ubuntu-latest</code>, <code>windows-latest</code>. Ba máy miễn phí cho một công cụ ba hệ.</li>
  <li><code>shellcheck khammay</code>: bản trong bài chỉ còn một ghi chú mức "info" về <code>/etc/os-release</code>.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Vì sao công cụ nên có mã thoát khác nhau?"<br><em>Mẫu:</em> "Để script và hệ thống giám sát phản ứng mà không phải đọc chữ. Chữ thì đổi, mã thoát là hợp đồng."<br><em>Đào sâu:</em> "Vì sao dùng 64 cho lỗi gõ sai?"</li>
  <li><strong>Trung bình:</strong> "Thử một script phụ thuộc máy thật bằng cách nào?"<br><em>Mẫu:</em> "Em tách phần đo khỏi phần quyết định, đưa số giả vào phần quyết định. Phần đo thì chạy thật trên từng hệ."<br><em>Đào sâu:</em> "Phần đo có gì mà số giả không bắt được?"</li>
  <li><strong>Khó:</strong> "Công cụ của em chạy trên 5.000 máy khách. Em lo điều gì?"<br><em>Mẫu:</em> "Quyền tối thiểu, chỉ đọc, giới hạn thời gian cho từng phép đo, không gửi dữ liệu cá nhân, chữ ký và phiên bản, tung ra dần từng nhóm."<br><em>Đào sâu:</em> "Một phép đo treo mãi thì sao?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>bash</th><th>PowerShell</th></tr></thead><tbody>
<tr><td>Đọc cờ</td><td><code>case $co in --json) …</code></td><td><code>param([switch]$Json)</code></td></tr>
<tr><td>Biết đang ở hệ nào</td><td><code>uname -s</code></td><td><code>$PSVersionTable.Platform</code> (chỉ bản 7)</td></tr>
<tr><td>Kiểm có phải số</td><td><code>case $1 in *[!0-9]*)</code></td><td><code>-match '^&#92;d+$'</code></td></tr>
<tr><td>Ra JSON</td><td><code>printf</code></td><td><code>ConvertTo-Json</code></td></tr>
<tr><td>Trả mã thoát</td><td><code>exit "$xau"</code></td><td><code>exit $xau</code>, đọc bằng <code>$LASTEXITCODE</code></td></tr>
<tr><td>Soát lỗi</td><td><code>shellcheck</code></td><td><code>Invoke-ScriptAnalyzer</code> (phải cài)</td></tr>
</tbody></table>
<p>Mọi khối trong bài đã chạy thật, trừ <code>Invoke-ScriptAnalyzer</code> và phần nâng cao.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Bạn cần:</strong> một trong ba hệ và trình soạn thảo. Mọi thứ nằm trong một thư mục riêng.</p>
<ol>
  <li>Chép ba phần thành tệp <code>khammay</code>, chạy, đọc mã thoát bằng <code>echo $?</code>.</li>
  <li>Chép tệp thử, chạy. Phải thấy <code>hong: 0</code>.</li>
  <li><strong>Cố tình phá:</strong> xoá dòng <code>khong doc duoc</code> trong hàm <code>cham</code>. Chạy lại phép thử. Phép thử nào kêu?</li>
  <li>Thêm một mục mới: số lần khởi động đột ngột, số bản cập nhật đang chờ, hay sức pin. Viết phép thử <strong>trước</strong>, xem nó hỏng, rồi mới viết mã.</li>
  <li>Nhờ một người bạn chạy trên máy họ. Họ hiểu bảy dòng đó không?</li>
</ol>
<p><strong>Đạt khi:</strong> có ít nhất một phép thử bạn tự viết, và bạn đã thấy nó hỏng một lần trước khi đạt.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Phép đo RAM hỏng, biến rỗng. Công cụ nên in gì?<br>A. Bỏ trống dòng đó<br>B. "Không đọc được", ít nhất ở mức "để ý"<br>C. "ổn", vì không thấy vấn đề gì<br>D. "lo", rồi dừng luôn cả bản khám</li>
  <li>Vì sao đo nằm ở <code>do_mac</code> / <code>do_linux</code>, còn chấm nằm ở một hàm <code>cham</code> chung?<br>A. bash chỉ cho mỗi hệ một hàm<br>B. Chạy nhanh hơn<br>C. macOS không so sánh được số<br>D. Luật chỉ viết và thử một lần</li>
  <li>Vì sao <code>nap_gia</code> đọc từng dòng và kiểm tên, không dùng <code>source</code>?<br>A. <code>source</code> sẽ chạy mọi thứ trong tệp<br>B. macOS không có <code>source</code><br>C. Đọc từng dòng viết ngắn hơn<br>D. <code>source</code> không đọc được số có dấu chấm</li>
  <li>Lịch chạy chỉ được nhắn khi thật sự có chuyện. Nó nên nhìn vào đâu?<br>A. Màu của kết quả<br>B. Số dòng được in<br>C. Mã thoát 2<br>D. Chữ LO, tìm trong phần chữ in ra</li>
  <li>Phép thử "không lộ tên, MAC, IP" bảo vệ khỏi điều gì?<br>A. Một thay đổi sau này in ra dữ liệu riêng<br>B. Mạng chậm<br>C. Virus trên máy được khám<br>D. Ai đó sửa ngưỡng mà không hỏi bạn</li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Mã thoát</span><span class="v">con số chương trình trả về khi kết thúc; 0 là ổn</span></div>
  <div class="kv"><span class="k">Ngưỡng</span><span class="v">con số mà vượt qua thì đổi mức</span></div>
  <div class="kv"><span class="k">Số giả (fixture)</span><span class="v">dữ liệu chuẩn bị sẵn để thử, không lấy từ máy thật</span></div>
  <div class="kv"><span class="k">Shell con</span><span class="v">tiến trình shell riêng; biến gán trong đó không quay về</span></div>
  <div class="kv"><span class="k">BOM</span><span class="v">ba byte đầu tệp báo cho Windows biết tệp là UTF-8</span></div>
  <div class="kv"><span class="k"><code>$LASTEXITCODE</code></span><span class="v">nơi PowerShell giữ mã thoát của chương trình vừa chạy</span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>B.</strong> Im lặng và "ổn" đều giấu chỗ hỏng. Nói ra rồi kiểm tiếp các mục khác.</li>
  <li><strong>D.</strong> Chỉ cách đo là khác nhau. Luật để hai bản thì sớm muộn cũng lệch.</li>
  <li><strong>A.</strong> Dữ liệu phải mãi là dữ liệu. Có một phép thử đặt lệnh vào tệp để chứng minh nó không bị chạy.</li>
  <li><strong>C.</strong> Chữ là cho người đọc và có thể đổi. Mã thoát mới là tín hiệu đã hứa.</li>
  <li><strong>A.</strong> Lời hứa với người dùng được giữ bằng phép thử, không phải bằng trí nhớ.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Viết đề bài trước: chỉ đọc, kín, trung thực, có mã thoát.</li>
  <li>Tách đo khỏi chấm. Phần đo khác theo hệ, phần chấm viết một lần.</li>
  <li>Không đo được thì nói không đo được.</li>
  <li>Thử bằng số giả; thử cả những điều công cụ <strong>không</strong> được làm.</li>
  <li>Công cụ ngắn, đọc được, thì người khác mới dám chạy.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-10-mot-du-an-ba-may">21.10, một dự án, ba máy</a>.</p>
<a class="link-card" href="https://www.shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">dán script vào để được chỉ lỗi, có giải thích từng mã</span></span>
</a>
<a class="link-card" href="https://google.github.io/styleguide/shellguide.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google: hướng dẫn viết shell</span><span class="lc-sub">khi nào dùng shell, khi nào nên đổi ngôn ngữ</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_functions_advanced_parameters" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft: tham số trong PowerShell</span><span class="lc-sub"><code>param</code>, <code>switch</code> và kiểm giá trị đầu vào</span></span>
</a>
</div>
`,
};
