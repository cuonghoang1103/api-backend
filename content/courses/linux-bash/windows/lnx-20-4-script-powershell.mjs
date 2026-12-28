export default {
  title: "20.4 — Writing PowerShell scripts that work on other people's machines|||20.4 — Viết script PowerShell chạy được trên máy người khác",
  slug: "lnx-20-4-script-powershell",
  type: 'LESSON',
  isFreePreview: true,
  description: "Tham số có kiểm tra, hai loại lỗi và cách bắt, mã thoát, ExecutionPolicy hiểu đúng và mở vừa đủ, thêm -WhatIf cho lệnh của bạn.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 20 · Lesson 20.4 · Mastering Windows from the command line</span>
<h2>Writing PowerShell scripts that work on other people's machines</h2>
<p class="lead">Anyone can type a command. A script is harder because someone else runs it, on another machine, when you are not there. It must take clear parameters, stop when something breaks, and tell its caller how it went. This lesson writes such a script, then runs it on a Windows machine that <strong>blocks</strong> scripts, so you see what to do.</p>
<div class="callout ok">
<p><strong>After this lesson you can:</strong></p>
<ul>
  <li>Write a <code>.ps1</code> script whose parameters are checked before it runs.</li>
  <li>Catch errors properly, including errors of external programs such as <code>git</code>.</li>
  <li>Return an exit code so CI and other scripts know whether it worked.</li>
  <li>Explain ExecutionPolicy and deal with it without opening up the whole machine.</li>
  <li>Give your own commands a <code>-WhatIf</code>.</li>
</ul>
</div>
<div class="callout ok">
<p><strong>You need first:</strong> the bash script skeleton from <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-1-khung-script">Lesson 7.1</a> and simple <code>param()</code> from <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-4-powershell-cho-nguoi-biet-bash">Lesson 15.4</a>. This lesson continues from there and does not repeat them.</p>
</div>
<h3>The skeleton of a good script</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Receive</span><span class="lz-t"><code>param(…)</code></span><span class="lz-d">types, allowed values, defaults</span></div>
  <div class="lz-step"><span class="lz-k">Tighten</span><span class="lz-t"><code>$ErrorActionPreference</code></span><span class="lz-d">stop on errors</span></div>
  <div class="lz-step"><span class="lz-k">Work</span><span class="lz-t"><code>try { … }</code></span><span class="lz-d">the main job, producing objects</span></div>
  <div class="lz-step"><span class="lz-k">Catch</span><span class="lz-t"><code>catch { … }</code></span><span class="lz-d">report the error clearly</span></div>
  <div class="lz-step"><span class="lz-k">Report</span><span class="lz-t"><code>exit 0 / 1 / 2</code></span><span class="lz-d">the caller knows the result</span></div>
</div>
<p>The same five parts as a good bash script, in different words.</p>
<h3>A real script: counting errors in logs</h3>
<p>Open VS Code and save this file as <code>tom-tat-log.ps1</code> in the <code>hoc-windows</code> folder, next to the <code>log</code> folder from <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-3-powershell-hang-ngay">Lesson 20.3</a>:</p>
<pre><code class="language-powershell"><span class="tok-comment"># tom-tat-log.ps1: count the error lines in every .log file</span>
[CmdletBinding()]
param(
  [Parameter(Mandatory)]
  [string]$ThuMuc,

  [ValidateRange(1, 1000)]
  [int]$Nguong = 2,

  [ValidateSet('bang', 'json')]
  [string]$Kieu = 'bang'
)
$ErrorActionPreference = 'Stop'      # every cmdlet error stops the script

try {
  $tep = Get-ChildItem -Path $ThuMuc -Filter *.log -File
  $ketQua = foreach ($t in $tep) {
    $loi = @(Select-String -Path $t.FullName -Pattern 'ERROR' -CaseSensitive)
    [pscustomobject]@{
      Tep     = $t.Name
      Dong    = @(Get-Content $t.FullName).Count
      Loi     = $loi.Count
      VuotMuc = $loi.Count -gt $Nguong
    }
  }
}
catch {
  Write-Host "HONG: $($_.Exception.Message)"
  exit 2
}

if ($Kieu -eq 'json') { $ketQua | ConvertTo-Json } else { $ketQua | Format-Table }
if ($ketQua.VuotMuc -contains $true) { exit 1 }
exit 0</code></pre>
<p>From top to bottom:</p>
<ul>
  <li><code>[Parameter(Mandatory)]</code>: when it is missing, PowerShell asks for it or reports an error. You write no <code>if</code>.</li>
  <li><code>[ValidateRange]</code>, <code>[ValidateSet]</code>: a wrong value is refused <strong>before</strong> the first line of the script runs. With <code>ValidateSet</code> the user can also press <code>Tab</code> to choose.</li>
  <li><code>[pscustomobject]@{…}</code>: each file becomes one object. Table or JSON, both come from the same data.</li>
  <li><code>$ketQua = foreach …</code>: everything the loop produces is collected. No need to create an array and add items one by one.</li>
  <li>Three exit codes: <code>0</code> fine, <code>1</code> a file is over the limit, <code>2</code> the script broke. The caller can tell "errors in the log" from "the script could not run".</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — accented letters in a <code>.ps1</code> file break in version 5.1.</strong> Windows PowerShell 5.1 reads a file without a BOM using an old code page. The broken text can even contain a stray quotation mark. In a real test, one line with an accented capital letter inside quotes, saved without a BOM, made the script fail with <code>The string is missing the terminator</code>, although nothing was missing. The same file with a BOM ran. In VS Code, click <code>UTF-8</code> in the bottom bar → Save with Encoding → <strong>UTF-8 with BOM</strong>. PowerShell 7 does not need this. The safest choice for a shared script is messages in English, using only ASCII characters.</p></div>
<h3>Run it, and get blocked</h3>
<pre><code class="language-powershell">powershell -NoProfile -File .&#92;tom-tat-log.ps1 -ThuMuc log</code></pre>
<div class="out">File C:&#92;Users&#92;an&#92;hoc-windows&#92;tom-tat-log.ps1 cannot be loaded. The file C:&#92;Users&#92;an&#92;hoc-windows&#92;tom-tat-log.ps1 is not digitally
signed. You cannot run this script on the current system. For more information about running scripts and setting
execution policy, see about_Execution_Policies at https:/go.microsoft.com/fwlink/?LinkID=135170.
    + CategoryInfo          : SecurityError: (:) [], ParentContainsErrorRecordException
    + FullyQualifiedErrorId : UnauthorizedAccess</div>
<p>This error does not say the script is wrong. It says <strong>this machine does not allow it</strong>. See who made the rule:</p>
<pre><code class="language-powershell">Get-ExecutionPolicy -List</code></pre>
<div class="out">        Scope ExecutionPolicy
        ----- ---------------
MachinePolicy       Undefined
   UserPolicy       Undefined
      Process       Undefined
  CurrentUser       Undefined
 LocalMachine       AllSigned</div>
<p>Read from the top: the first line that is not <code>Undefined</code> is the rule in force. This machine has <code>AllSigned</code> for the whole machine: every script without a digital signature is blocked, even one you just wrote. A new personal Windows machine usually has no line set, and then 5.1 uses <code>Restricted</code>, which blocks as well. The two <code>…Policy</code> lines at the top belong to the company.</p>
<p>Versions 5.1 and 7 keep <strong>separate</strong> rules. On this same machine, PowerShell 7 shows <code>RemoteSigned</code> on the <code>LocalMachine</code> line. So a script blocked in one window may run in the other; check which version you are in before changing anything.</p>
<h3>What ExecutionPolicy is, and what it is not</h3>
<p>It is a latch that stops you from running a script by accident, for example by clicking a file in an email. It is <strong>not</strong> a security wall: Microsoft itself writes that a determined user can get around it. Two conclusions follow. Do not trust it to save you from malware, and do not switch it off for the whole machine because it got in your way once.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">👀</span><div class="lz-nbody"><div class="lz-ntitle">Step 1: read the script</div><div class="lz-nsub">You are about to let it do everything you can do. If you cannot read it, do not run it yet.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📏</span><div class="lz-nbody"><div class="lz-ntitle">Step 2: open just enough</div><div class="lz-nsub">The <code>Process</code> scope lives only in this window. <code>CurrentUser</code> covers only your account.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🏢</span><div class="lz-nbody"><div class="lz-ntitle">Step 3: a company machine</div><div class="lz-nsub">If <code>MachinePolicy</code> or <code>UserPolicy</code> has a value, an administrator made the rule. Ask them; do not look for a way around it.</div></div></div>
</div>
<p>On your own machine, the setting to make once and keep:</p>
<pre><code class="language-powershell">Get-ExecutionPolicy -List                                      # look first
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser            # your account only, no administrator needed
Unblock-File .&#92;tai-ve.ps1                                      # for one downloaded file that you have read</code></pre>
<p>The table with the meaning of each level is in Lesson 15.4. Here we take the smallest step: only the window that is open. Close the window and everything is as before.</p>
<pre><code class="language-powershell">Set-ExecutionPolicy RemoteSigned -Scope Process -Force      # for this window only, gone when you close it
.&#92;tom-tat-log.ps1 -ThuMuc log
"ma thoat: $LASTEXITCODE"
.&#92;tom-tat-log.ps1 -ThuMuc log -Nguong 5 -Kieu json
"ma thoat: $LASTEXITCODE"
.&#92;tom-tat-log.ps1 -ThuMuc C:&#92;khong-co
"ma thoat: $LASTEXITCODE"</code></pre>
<div class="out">Tep     Dong Loi VuotMuc
---     ---- --- -------
app.log  300   3    True
web.log   40   0   False

ma thoat: 1
[
    {
        "Tep":  "app.log",
        "Dong":  300,
        "Loi":  3,
        "VuotMuc":  false
    },
    {
        "Tep":  "web.log",
        "Dong":  40,
        "Loi":  0,
        "VuotMuc":  false
    }
]
ma thoat: 0
HONG: Cannot find path 'C:&#92;khong-co' because it does not exist.
ma thoat: 2</div>
<p>Three runs, three exit codes. In the first, one file has more than two errors, so <code>1</code>. In the second the limit is 5, so <code>0</code>, and the same data appears as JSON. In the third the folder does not exist; <code>catch</code> handles it and returns <code>2</code>.</p>
<p>Passing a value outside the allowed range:</p>
<pre><code class="language-powershell">Set-ExecutionPolicy RemoteSigned -Scope Process -Force
.&#92;tom-tat-log.ps1 -ThuMuc log -Nguong 5000</code></pre>
<div class="out">C:&#92;Users&#92;an&#92;hoc-windows&#92;tom-tat-log.ps1 : Cannot validate argument on parameter 'Nguong'. The 5000 argument is greater than
the maximum allowed range of 1000. Supply an argument that is less than or equal to 1000 and then try the command
again.
At line:1 char:39
+ .&#92;tom-tat-log.ps1 -ThuMuc log -Nguong 5000
+                                       ~~~~
    + CategoryInfo          : InvalidData: (:) [tom-tat-log.ps1], ParameterBindingValidationException
    + FullyQualifiedErrorId : ParameterArgumentValidationError,tom-tat-log.ps1</div>
<p>Not one line of the script ran, and the message states the allowed range. You wrote nothing for this.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — following a guide that sets <code>Unrestricted</code> or <code>Bypass</code> for the whole machine.</strong> When <code>npm</code> or <code>ng</code> says "running scripts is disabled", many answers online suggest that. <code>RemoteSigned -Scope CurrentUser</code> is enough. Or call <code>npm.cmd</code> directly; it is not a PowerShell script, so it is not blocked.</p></div>
<h3>There are two kinds of errors, and this is where most people slip</h3>
<p>When a cmdlet meets an error it usually <strong>prints it and carries on</strong>. <code>try/catch</code> only catches the kind that stops:</p>
<pre><code class="language-powershell">Get-Item C:&#92;khong-co; "van chay tiep"
try { Get-Item C:&#92;khong-co; "try khong bat duoc" } catch { "bat duoc" }
try { Get-Item C:&#92;khong-co -ErrorAction Stop } catch { "bat duoc" }</code></pre>
<div class="out">Get-Item : Cannot find path 'C:&#92;khong-co' because it does not exist.
At line:1 char:1
+ Get-Item C:&#92;khong-co; "van chay tiep"
+ ~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (C:&#92;khong-co:String) [Get-Item], ItemNotFoundException
    + FullyQualifiedErrorId : PathNotFound,Microsoft.PowerShell.Commands.GetItemCommand

van chay tiep
Get-Item : Cannot find path 'C:&#92;khong-co' because it does not exist.
At line:1 char:7
+ try { Get-Item C:&#92;khong-co; "try khong bat duoc" } catch { "bat duoc" ...
+       ~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (C:&#92;khong-co:String) [Get-Item], ItemNotFoundException
    + FullyQualifiedErrorId : PathNotFound,Microsoft.PowerShell.Commands.GetItemCommand

try khong bat duoc
bat duoc</div>
<p>Line one: the error is shown and the script <strong>carries on</strong>. Line two: there is a <code>try</code>, yet <code>catch</code> never runs. Line three: only with <code>-ErrorAction Stop</code> does <code>catch</code> see it.</p>
<p>That is why every script should have <code>$ErrorActionPreference = 'Stop'</code> near the top. But that line has a hole: it does not cover <strong>external programs</strong>.</p>
<pre><code class="language-powershell">$ErrorActionPreference = 'Stop'
try { Get-Item C:&#92;khong-co; "khong toi day" } catch { "bat duoc: $($_.Exception.Message)" }
try { node -e "process.exit(3)"; "van chay tiep, ma: $LASTEXITCODE" } catch { "bat duoc" }</code></pre>
<div class="out">bat duoc: Cannot find path 'C:&#92;khong-co' because it does not exist.
van chay tiep, ma: 3</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — hiding an external program's messages with <code>2&gt;$null</code> in 5.1.</strong> Many programs print progress to the error stream even when all is well. In 5.1, with <code>Stop</code> set and the error stream redirected, one progress line becomes a stopping error:</p>
<pre><code class="language-powershell">$ErrorActionPreference = 'Stop'
try { node -e "console.error('dang tai...')" 2&gt;$null; "xong" } catch { "bat duoc, du ma thoat la $LASTEXITCODE" }</code></pre>
<div class="out">bat duoc, du ma thoat la 0</div>
<p>The program succeeded (code 0), yet the script jumped into <code>catch</code>. For external programs in 5.1, do not redirect the error stream; look only at <code>$LASTEXITCODE</code>. PowerShell 7 fixed this: the same line prints <code>xong</code> (done).</p></div>
<p>With <code>git</code>, <code>npm</code>, <code>mvn</code> and <code>docker</code>, check the exit code yourself after each command that matters:</p>
<pre><code class="language-powershell">git pull
if ($LASTEXITCODE -ne 0) { throw "git pull hong, ma $LASTEXITCODE" }</code></pre>
<table><thead><tr><th>Where the error comes from</th><th>Does <code>try/catch</code> see it?</th><th>What to do</th></tr></thead><tbody>
<tr><td>A cmdlet, by default</td><td>no</td><td>set <code>$ErrorActionPreference = 'Stop'</code> or <code>-ErrorAction Stop</code></td></tr>
<tr><td>A cmdlet with <code>Stop</code> set</td><td>yes</td><td>handle it in <code>catch</code></td></tr>
<tr><td>Your own <code>throw</code>, a .NET error</td><td>yes</td><td>handle it in <code>catch</code></td></tr>
<tr><td>An external program (<code>git</code>, <code>mvn</code>)</td><td>no</td><td>check <code>$LASTEXITCODE</code></td></tr>
<tr><td>An external program, version 7.4 or later</td><td>yes, if the option is on</td><td>see the block below</td></tr>
</tbody></table>
<p>An opening worth copying into scripts that run on PowerShell 7:</p>
<pre><code class="language-powershell"><span class="tok-comment">#Requires -Version 7</span>
Set-StrictMode -Version Latest          # using an unset variable is an error, like set -u
$ErrorActionPreference = 'Stop'         # a failing cmdlet stops the script, like set -e
$PSNativeCommandUseErrorActionPreference = $true      # external programs too, since 7.4</code></pre>
<p>Inside <code>catch</code>, <code>$_</code> is the error; <code>$_.Exception.Message</code> is its text and <code>$_.InvocationInfo.ScriptLineNumber</code> the line number. If you must clean up whether it worked or not, add <code>finally { … }</code>, like <code>trap … EXIT</code> in <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-3-trap-don-dep">Lesson 7.3</a>.</p>
<h3>Three places where PowerShell surprises you</h3>
<pre><code class="language-powershell">$b = Get-ChildItem log -Filter khong-co.log
"khong tim thay gi: $($null -eq $b), dem bang @(): $(@($b).Count)"
if ('0') { "chuoi '0' la dung" }
if (-not 0) { "so 0 la sai" }
10 -gt "9"
"10" -gt 9</code></pre>
<div class="out">khong tim thay gi: True, dem bang @(): 0
chuoi '0' la dung
so 0 la sai
True
False</div>
<ul>
  <li>A command that finds nothing returns <code>$null</code>, not an empty list. Wrap it in <code>@( )</code> and <code>.Count</code> is always right.</li>
  <li>The string <code>'0'</code> is not empty, so it counts as true; only the number <code>0</code> is false. When reading a number from a file or an environment variable, convert it first: <code>[int]$env:PORT</code>.</li>
  <li>A comparison follows the type on the <strong>left</strong>. <code>10 -gt "9"</code> compares numbers, so it is true. <code>"10" -gt 9</code> compares text, and "1" comes before "9", so it is false.</li>
</ul>
<h3>Passing many parameters neatly</h3>
<p>For a long command, collect the parameters in a table and pass it with <code>@</code> instead of <code>$</code>:</p>
<pre><code class="language-powershell">$thamSo = @{ Path = 'log&#92;app.log'; Pattern = 'ERROR'; CaseSensitive = $true }
Select-String @thamSo | ForEach-Object LineNumber</code></pre>
<div class="out">90
180
270</div>
<p>This is called <em>splatting</em>. It reads better than a backtick at the end of a line, which breaks if one space slips in after it.</p>
<h3>Give your own command a <code>-WhatIf</code></h3>
<pre><code class="language-powershell">function Remove-LogCu {
  [CmdletBinding(SupportsShouldProcess)]
  param([string]$ThuMuc, [int]$LonHonKB = 1)
  Get-ChildItem $ThuMuc -Filter *.log -File | Where-Object Length -gt ($LonHonKB * 1KB) | ForEach-Object {
    if ($PSCmdlet.ShouldProcess($_.Name, 'xoa')) { Remove-Item $_.FullName }
  }
}

Remove-LogCu log -WhatIf
(Get-ChildItem log).Count</code></pre>
<div class="out">What if: Performing the operation "xoa" on target "app.log".
2</div>
<p><code>SupportsShouldProcess</code> adds two parameters, <code>-WhatIf</code> and <code>-Confirm</code>. <code>$PSCmdlet.ShouldProcess(…)</code> is where the script asks "may I really do it?". Every script that deletes or overwrites should have this; it costs two lines.</p>
<h3>What companies do</h3>
<ul>
  <li>Scripts live in git and are reviewed like other code. Nobody sends <code>.ps1</code> files over chat.</li>
  <li><code>PSScriptAnalyzer</code> runs in CI to catch short names and common mistakes, like <code>shellcheck</code> for bash. <code>Pester</code> is used for tests.</li>
  <li>Passwords and keys are never in the script. They come from CI variables or a secret store.</li>
  <li>Large companies sign scripts with an internal certificate and set the policy to <code>AllSigned</code>. Unsigned scripts then do not run, and that is intended.</li>
  <li>Scheduled scripts write a log file, because nobody is watching a screen.</li>
</ul>
<h3>What interviewers ask</h3>
<ul>
  <li><strong>Basic:</strong> "The machine says running scripts is disabled. What do you do?"<br><em>Sample:</em> "I read the script first, look at <code>Get-ExecutionPolicy -List</code>, then set <code>RemoteSigned</code> for <code>CurrentUser</code>. If the company set the rule, I ask IT."<br><em>Follow-up:</em> "Does ExecutionPolicy stop malware?"</li>
  <li><strong>Intermediate:</strong> "Why does your <code>try/catch</code> not catch an error of <code>Get-Item</code>?"<br><em>Sample:</em> "Because it is a non-terminating error. I add <code>-ErrorAction Stop</code> or set <code>$ErrorActionPreference = 'Stop'</code> at the top of the script."<br><em>Follow-up:</em> "And what about <code>git</code>?"</li>
  <li><strong>Hard:</strong> "Design the exit codes of a checking script for CI."<br><em>Sample:</em> "0 is a pass, 1 means the check found a problem, 2 means the script itself broke. Whoever reads the CI can tell bad code from a broken tool. I write the meaning at the top of the file."<br><em>Follow-up:</em> "If the script is called with <code>-Command</code> instead of <code>-File</code>, is the exit code kept?"</li>
</ul>
<h3>If you want …, type …</h3>
<table><thead><tr><th>You want</th><th>Type</th></tr></thead><tbody>
<tr><td>To run a script from <code>cmd</code>, CI or a schedule</td><td><code>pwsh -NoProfile -File .&#92;kiem-tra.ps1 -ThuMuc log</code></td></tr>
<tr><td>The folder of the script itself</td><td><code>$PSScriptRoot</code></td></tr>
<tr><td>A parameter that must be given</td><td><code>[Parameter(Mandatory)][string]$Ten</code></td></tr>
<tr><td>An on/off parameter</td><td><code>[switch]$ChiTiet</code>, called with <code>-ChiTiet</code></td></tr>
<tr><td>Messages only when asked for</td><td><code>Write-Verbose "…"</code>, called with <code>-Verbose</code></td></tr>
<tr><td>To stop with a clear error</td><td><code>throw "Khong thay thu muc $ThuMuc"</code></td></tr>
<tr><td>A temporary file</td><td><code>New-TemporaryFile</code></td></tr>
<tr><td>To pause at a line and look at variables</td><td><code>Set-PSBreakpoint -Script .&#92;x.ps1 -Line 12</code></td></tr>
</tbody></table>
<p>The first row uses <code>-File</code> for a reason. In a real test with a script ending in <code>exit 4</code>, <code>-File</code> gave the caller <code>4</code>, while <code>-Command</code> gave only <code>1</code>.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p>Work in <code>hoc-windows</code>. No administrator rights, and no change to the policy of the whole machine.</p>
<ol>
  <li>Save and run <code>tom-tat-log.ps1</code>. If it is blocked, read the list of scopes, then open it at the <code>Process</code> level.</li>
  <li>Run it four times to see all three exit codes and one refusal because of a wrong parameter. Write down each number.</li>
  <li>Remove the <code>$ErrorActionPreference</code> line and run it with a folder that does not exist. What is the exit code, and why is that dangerous in CI?</li>
  <li>Add a <code>[switch]$ChiVuotMuc</code> parameter that prints only the files over the limit.</li>
  <li>Add a <code>git status</code> to the script and make it fail in a folder that is not a git repository. Catch that error.</li>
</ol>
<p><strong>You pass when:</strong> you give the script to someone, they type a wrong parameter, and the message is enough for them to fix it without asking you.</p>
</div>
<h3>Quick questions: five of them</h3>
<p>Answer all of them first. The answers are below the key terms.</p>
<ol>
  <li>A script has <code>$ErrorActionPreference = 'Stop'</code> and then runs <code>mvn test</code>. The tests fail. What happens next in PowerShell 5.1?<br>A. The script stops at that line with an error<br>B. The <code>catch</code> block runs<br>C. The script carries on to the next line<br>D. PowerShell runs the tests a second time</li>
  <li><code>npm</code> fails with "running scripts is disabled on this system" on your own laptop. Which fix is the smallest that lasts?<br>A. <code>RemoteSigned</code> for <code>CurrentUser</code><br>B. <code>Unrestricted</code> for <code>LocalMachine</code>, in an administrator window<br>C. <code>Bypass</code> for <code>Process</code>, typed again in each window<br>D. Reinstall Node in another folder</li>
  <li>What is the main benefit of <code>[ValidateSet('dev','prod')]</code> over an <code>if</code> in the body?<br>A. It makes the script run faster<br>B. It encrypts the value of the parameter<br>C. It lets the user leave the parameter out<br>D. A wrong value is refused before any line runs</li>
  <li>Why does the lesson's script use exit code 2 for its own failure and 1 for "too many errors"?<br>A. Windows reserves 1 for programs written in PowerShell<br>B. So the caller can tell a bad log from a broken script<br>C. CI systems accept only even numbers for failures<br>D. A larger number is written to the Event Log</li>
  <li><code>Get-Item C:&#92;khong-co</code> inside <code>try</code> prints red text, yet <code>catch</code> does not run. What do you add?<br>A. A <code>finally</code> block after <code>catch</code><br>B. <code>2&gt;$null</code> at the end of the command<br>C. <code>-ErrorAction Stop</code> on the command<br>D. <code>exit 1</code> as the last line of <code>try</code></li>
</ol>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>param()</code></span><span class="v">where a script declares its parameters</span></div>
  <div class="kv"><span class="k">Validate…</span><span class="v">rules that check a value before the script runs</span></div>
  <div class="kv"><span class="k">Terminating / non-terminating error</span><span class="v">the kind <code>catch</code> sees / the kind that is printed while the script goes on</span></div>
  <div class="kv"><span class="k"><code>$LASTEXITCODE</code></span><span class="v">the exit code of the last external program</span></div>
  <div class="kv"><span class="k">ExecutionPolicy</span><span class="v">the rule that says whether <code>.ps1</code> files may run</span></div>
  <div class="kv"><span class="k">Scope</span><span class="v">how far the rule reaches: this window, this account, the whole machine</span></div>
  <div class="kv"><span class="k">Splatting</span><span class="v">passing a whole table of parameters with <code>@name</code></span></div>
  <div class="kv"><span class="k">ShouldProcess</span><span class="v">the question that gives you <code>-WhatIf</code> and <code>-Confirm</code></span></div>
</div>
<h3>Answers to the quick questions</h3>
<ol>
  <li><strong>C.</strong> That setting covers cmdlets. For an external program you check <code>$LASTEXITCODE</code> yourself, or use the option in PowerShell 7.4 and later.</li>
  <li><strong>A.</strong> It changes only your account, needs no administrator, and downloaded unsigned scripts stay blocked. The Process scope works but disappears with the window.</li>
  <li><strong>D.</strong> Nothing has been changed yet when the error appears, and the message lists the allowed values. Tab completion comes free.</li>
  <li><strong>B.</strong> Any non-zero code means failure to CI. The exact meaning is a convention you choose and write down.</li>
  <li><strong>C.</strong> By default this is a non-terminating error, and <code>catch</code> sees only terminating ones. <code>2&gt;$null</code> would hide the problem instead of handling it.</li>
</ol>
<h3>📌 Summary</h3>
<ul>
  <li>Five parts: receive, tighten, work, catch, report.</li>
  <li>Let PowerShell check parameters for you with <code>Mandatory</code>, <code>ValidateSet</code>, <code>ValidateRange</code>.</li>
  <li><code>$ErrorActionPreference = 'Stop'</code> for cmdlets, <code>$LASTEXITCODE</code> for external programs.</li>
  <li>ExecutionPolicy prevents accidents, not malware. Open the smallest scope, after reading the script.</li>
  <li>If it deletes, it needs <code>-WhatIf</code>.</li>
</ul>
<p>Next: <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-5-cmd-git-bash">20.5</a>, just enough <code>cmd</code> and Git Bash.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_try_catch_finally" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Microsoft: try, catch, finally</span><span class="lc-sub">how to catch each kind of error separately</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_functions_advanced_parameters" target="_blank" rel="noopener">
  <span class="lc-ico">🎛️</span>
  <span class="lc-body"><span class="lc-title">Microsoft: advanced parameters</span><span class="lc-sub">every rule for checking values</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Microsoft: ExecutionPolicy</span><span class="lc-sub">levels, scopes and order of priority</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 20 · Bài 20.4 · Làm chủ Windows bằng dòng lệnh</span>
<h2>Viết script PowerShell chạy được trên máy người khác</h2>
<p class="lead">Gõ lệnh thì ai cũng gõ được. Script khó hơn ở chỗ: người khác chạy nó, trên máy khác, lúc bạn không ở đó. Nó phải nhận tham số rõ ràng, biết dừng khi hỏng, và nói cho người gọi biết kết quả. Bài này viết một script như vậy, rồi chạy nó trên một máy Windows đang <strong>chặn</strong> script để thấy phải làm gì.</p>
<div class="callout ok">
<p><strong>Học xong bài này bạn làm được:</strong></p>
<ul>
  <li>Viết script <code>.ps1</code> có tham số được kiểm tra trước khi chạy.</li>
  <li>Bắt lỗi đúng cách, kể cả lỗi của chương trình ngoài như <code>git</code>.</li>
  <li>Trả mã thoát để CI và script khác biết thành công hay không.</li>
  <li>Giải thích ExecutionPolicy và xử lý mà không mở toang cả máy.</li>
  <li>Thêm <code>-WhatIf</code> cho lệnh của chính bạn.</li>
</ul>
</div>
<div class="callout ok">
<p><strong>Cần biết trước:</strong> khung script bash ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-1-khung-script">Bài 7.1</a>, và <code>param()</code> đơn giản ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-4-powershell-cho-nguoi-biet-bash">Bài 15.4</a>. Bài này đi tiếp từ đó, không dạy lại.</p>
</div>
<h3>Khung của một script tốt</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhận</span><span class="lz-t"><code>param(…)</code></span><span class="lz-d">kiểu, giá trị cho phép, mặc định</span></div>
  <div class="lz-step"><span class="lz-k">Siết</span><span class="lz-t"><code>$ErrorActionPreference</code></span><span class="lz-d">gặp lỗi thì dừng</span></div>
  <div class="lz-step"><span class="lz-k">Làm</span><span class="lz-t"><code>try { … }</code></span><span class="lz-d">việc chính, tạo ra đối tượng</span></div>
  <div class="lz-step"><span class="lz-k">Bắt</span><span class="lz-t"><code>catch { … }</code></span><span class="lz-d">báo lỗi dễ hiểu</span></div>
  <div class="lz-step"><span class="lz-k">Báo</span><span class="lz-t"><code>exit 0 / 1 / 2</code></span><span class="lz-d">người gọi biết kết quả</span></div>
</div>
<p>Đúng năm phần của một script bash tốt, chỉ khác từ ngữ.</p>
<h3>Script thật: đếm lỗi trong log</h3>
<p>Mở VS Code, lưu tệp này thành <code>tom-tat-log.ps1</code> trong thư mục <code>hoc-windows</code>, cạnh thư mục <code>log</code> của <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-3-powershell-hang-ngay">Bài 20.3</a>:</p>
<pre><code class="language-powershell"><span class="tok-comment"># tom-tat-log.ps1: đếm dòng lỗi trong mỗi tệp .log</span>
[CmdletBinding()]
param(
  [Parameter(Mandatory)]
  [string]$ThuMuc,

  [ValidateRange(1, 1000)]
  [int]$Nguong = 2,

  [ValidateSet('bang', 'json')]
  [string]$Kieu = 'bang'
)
$ErrorActionPreference = 'Stop'      # mọi lỗi của cmdlet đều dừng script

try {
  $tep = Get-ChildItem -Path $ThuMuc -Filter *.log -File
  $ketQua = foreach ($t in $tep) {
    $loi = @(Select-String -Path $t.FullName -Pattern 'ERROR' -CaseSensitive)
    [pscustomobject]@{
      Tep     = $t.Name
      Dong    = @(Get-Content $t.FullName).Count
      Loi     = $loi.Count
      VuotMuc = $loi.Count -gt $Nguong
    }
  }
}
catch {
  Write-Host "HONG: $($_.Exception.Message)"
  exit 2
}

if ($Kieu -eq 'json') { $ketQua | ConvertTo-Json } else { $ketQua | Format-Table }
if ($ketQua.VuotMuc -contains $true) { exit 1 }
exit 0</code></pre>
<p>Đọc từ trên xuống:</p>
<ul>
  <li><code>[Parameter(Mandatory)]</code>: thiếu là PowerShell hỏi hoặc báo lỗi. Bạn không phải viết <code>if</code>.</li>
  <li><code>[ValidateRange]</code>, <code>[ValidateSet]</code>: giá trị sai bị chặn <strong>trước</strong> khi dòng đầu tiên của script chạy. <code>ValidateSet</code> còn cho phép bấm <code>Tab</code> để chọn.</li>
  <li><code>[pscustomobject]@{…}</code>: mỗi tệp thành một đối tượng. Người gọi muốn bảng hay JSON cũng từ một dữ liệu.</li>
  <li><code>$ketQua = foreach …</code>: mọi thứ vòng lặp sinh ra được gom lại. Không cần tạo mảng rồi thêm từng phần tử.</li>
  <li>Ba mã thoát: <code>0</code> ổn, <code>1</code> có tệp vượt mức, <code>2</code> script hỏng. Người gọi phân biệt được "có lỗi trong log" với "script không chạy được".</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chữ Việt trong tệp <code>.ps1</code> bị vỡ ở bản 5.1.</strong> Windows PowerShell 5.1 đọc tệp không có BOM theo bảng mã cũ. Chữ vỡ còn có thể sinh ra dấu nháy lạ: thử thật, một dòng <code>$a = "KHÔNG"</code> lưu không BOM làm script báo <code>The string is missing the terminator</code>, dù chẳng thiếu dấu nào. Cùng tệp đó lưu có BOM thì chạy. Trong VS Code, bấm chữ <code>UTF-8</code> ở góc dưới → Save with Encoding → <strong>UTF-8 with BOM</strong>. PowerShell 7 thì không cần. Cách chắc nhất cho script dùng chung là viết thông báo bằng tiếng Anh, chỉ dùng ký tự ASCII.</p></div>
<h3>Chạy, và bị chặn</h3>
<pre><code class="language-powershell">powershell -NoProfile -File .&#92;tom-tat-log.ps1 -ThuMuc log</code></pre>
<div class="out">File C:&#92;Users&#92;an&#92;hoc-windows&#92;tom-tat-log.ps1 cannot be loaded. The file C:&#92;Users&#92;an&#92;hoc-windows&#92;tom-tat-log.ps1 is not digitally
signed. You cannot run this script on the current system. For more information about running scripts and setting
execution policy, see about_Execution_Policies at https:/go.microsoft.com/fwlink/?LinkID=135170.
    + CategoryInfo          : SecurityError: (:) [], ParentContainsErrorRecordException
    + FullyQualifiedErrorId : UnauthorizedAccess</div>
<p>Lỗi này không nói script sai. Nó nói <strong>máy này không cho chạy</strong>. Xem ai đặt luật:</p>
<pre><code class="language-powershell">Get-ExecutionPolicy -List</code></pre>
<div class="out">        Scope ExecutionPolicy
        ----- ---------------
MachinePolicy       Undefined
   UserPolicy       Undefined
      Process       Undefined
  CurrentUser       Undefined
 LocalMachine       AllSigned</div>
<p>Đọc từ trên xuống, dòng đầu tiên khác <code>Undefined</code> là luật đang dùng. Máy này đặt <code>AllSigned</code> cho cả máy: script nào không có chữ ký số đều bị chặn, kể cả script bạn vừa tự viết. Máy Windows cá nhân mới mua thường không có dòng nào, và khi đó 5.1 dùng <code>Restricted</code>, cũng chặn. Hai dòng <code>…Policy</code> trên cùng là chỗ của công ty.</p>
<p>Bản 5.1 và bản 7 giữ luật <strong>riêng</strong>. Trên cùng máy này, hỏi trong PowerShell 7 thì dòng <code>LocalMachine</code> là <code>RemoteSigned</code>. Vì vậy một script bị chặn ở cửa sổ này có thể chạy ở cửa sổ kia; hãy xem mình đang ở bản nào trước khi đổi gì.</p>
<h3>ExecutionPolicy là gì, và không là gì</h3>
<p>Đó là cái chốt để bạn không lỡ tay chạy một script, ví dụ bấm nhầm tệp trong email. Nó <strong>không phải</strong> tường bảo vệ: chính Microsoft viết rằng người dùng cố ý thì vượt qua được. Vì vậy có hai kết luận: đừng tin nó sẽ cứu bạn khỏi mã độc, và cũng đừng tắt nó cho cả máy chỉ vì vướng một lần.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">👀</span><div class="lz-nbody"><div class="lz-ntitle">Bước 1: đọc script</div><div class="lz-nsub">Bạn sắp cho nó làm mọi thứ bạn làm được. Không đọc được thì chưa chạy.</div></div></div>
  <div class="lz-node"><span class="lz-badge">📏</span><div class="lz-nbody"><div class="lz-ntitle">Bước 2: mở vừa đủ</div><div class="lz-nsub">Phạm vi <code>Process</code> chỉ sống trong cửa sổ này. <code>CurrentUser</code> chỉ cho tài khoản của bạn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🏢</span><div class="lz-nbody"><div class="lz-ntitle">Bước 3: máy của công ty</div><div class="lz-nsub">Nếu <code>MachinePolicy</code> hoặc <code>UserPolicy</code> có giá trị, quản trị viên đã đặt luật. Hỏi họ, không tìm cách vòng.</div></div></div>
</div>
<p>Trên máy của bạn, cách đặt một lần dùng lâu dài:</p>
<pre><code class="language-powershell">Get-ExecutionPolicy -List                                      # xem trước đã
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser            # chỉ tài khoản của bạn, không cần quản trị
Unblock-File .&#92;tai-ve.ps1                                      # cho đúng một tệp đã tải và đã đọc</code></pre>
<p>Bảng nghĩa của từng mức có ở Bài 15.4. Ở đây ta chọn cách nhỏ nhất: chỉ cho cửa sổ đang mở. Đóng cửa sổ là mọi thứ trở lại như cũ.</p>
<pre><code class="language-powershell">Set-ExecutionPolicy RemoteSigned -Scope Process -Force      # chỉ cho cửa sổ này, đóng là hết
.&#92;tom-tat-log.ps1 -ThuMuc log
"ma thoat: $LASTEXITCODE"
.&#92;tom-tat-log.ps1 -ThuMuc log -Nguong 5 -Kieu json
"ma thoat: $LASTEXITCODE"
.&#92;tom-tat-log.ps1 -ThuMuc C:&#92;khong-co
"ma thoat: $LASTEXITCODE"</code></pre>
<div class="out">Tep     Dong Loi VuotMuc
---     ---- --- -------
app.log  300   3    True
web.log   40   0   False

ma thoat: 1
[
    {
        "Tep":  "app.log",
        "Dong":  300,
        "Loi":  3,
        "VuotMuc":  false
    },
    {
        "Tep":  "web.log",
        "Dong":  40,
        "Loi":  0,
        "VuotMuc":  false
    }
]
ma thoat: 0
HONG: Cannot find path 'C:&#92;khong-co' because it does not exist.
ma thoat: 2</div>
<p>Ba lần chạy, ba mã thoát. Lần một có một tệp vượt hai lỗi nên ra <code>1</code>. Lần hai nới mức lên 5 nên ra <code>0</code>, và cùng dữ liệu đó hiện thành JSON. Lần ba thư mục không có, <code>catch</code> bắt được và trả <code>2</code>.</p>
<p>Truyền giá trị ngoài khoảng cho phép:</p>
<pre><code class="language-powershell">Set-ExecutionPolicy RemoteSigned -Scope Process -Force
.&#92;tom-tat-log.ps1 -ThuMuc log -Nguong 5000</code></pre>
<div class="out">C:&#92;Users&#92;an&#92;hoc-windows&#92;tom-tat-log.ps1 : Cannot validate argument on parameter 'Nguong'. The 5000 argument is greater than
the maximum allowed range of 1000. Supply an argument that is less than or equal to 1000 and then try the command
again.
At line:1 char:39
+ .&#92;tom-tat-log.ps1 -ThuMuc log -Nguong 5000
+                                       ~~~~
    + CategoryInfo          : InvalidData: (:) [tom-tat-log.ps1], ParameterBindingValidationException
    + FullyQualifiedErrorId : ParameterArgumentValidationError,tom-tat-log.ps1</div>
<p>Không dòng nào của script chạy, và thông báo nói rõ mức cho phép. Bạn không viết một chữ nào cho phần này.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — làm theo hướng dẫn <code>Set-ExecutionPolicy Unrestricted</code> hoặc <code>Bypass</code> cho cả máy.</strong> Lệnh <code>npm</code> hay <code>ng</code> báo "running scripts is disabled", rất nhiều câu trả lời trên mạng khuyên như vậy. <code>RemoteSigned -Scope CurrentUser</code> là đủ cho việc đó. Hoặc gọi thẳng <code>npm.cmd</code>, thứ không phải script PowerShell nên không bị chặn.</p></div>
<h3>Lỗi có hai loại, và đây là chỗ dễ sai nhất</h3>
<p>Cmdlet khi gặp lỗi thường <strong>in lỗi rồi chạy tiếp</strong>. <code>try/catch</code> chỉ bắt lỗi loại dừng:</p>
<pre><code class="language-powershell">Get-Item C:&#92;khong-co; "van chay tiep"
try { Get-Item C:&#92;khong-co; "try khong bat duoc" } catch { "bat duoc" }
try { Get-Item C:&#92;khong-co -ErrorAction Stop } catch { "bat duoc" }</code></pre>
<div class="out">Get-Item : Cannot find path 'C:&#92;khong-co' because it does not exist.
At line:1 char:1
+ Get-Item C:&#92;khong-co; "van chay tiep"
+ ~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (C:&#92;khong-co:String) [Get-Item], ItemNotFoundException
    + FullyQualifiedErrorId : PathNotFound,Microsoft.PowerShell.Commands.GetItemCommand

van chay tiep
Get-Item : Cannot find path 'C:&#92;khong-co' because it does not exist.
At line:1 char:7
+ try { Get-Item C:&#92;khong-co; "try khong bat duoc" } catch { "bat duoc" ...
+       ~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (C:&#92;khong-co:String) [Get-Item], ItemNotFoundException
    + FullyQualifiedErrorId : PathNotFound,Microsoft.PowerShell.Commands.GetItemCommand

try khong bat duoc
bat duoc</div>
<p>Dòng một: báo lỗi rồi <strong>vẫn chạy tiếp</strong>. Dòng hai: có <code>try</code>, mà <code>catch</code> không hề chạy. Dòng ba: thêm <code>-ErrorAction Stop</code> thì <code>catch</code> mới bắt được.</p>
<p>Vì vậy script nào cũng nên có <code>$ErrorActionPreference = 'Stop'</code> ở đầu. Nhưng dòng đó có một lỗ hổng: nó không áp dụng cho <strong>chương trình ngoài</strong>.</p>
<pre><code class="language-powershell">$ErrorActionPreference = 'Stop'
try { Get-Item C:&#92;khong-co; "khong toi day" } catch { "bat duoc: $($_.Exception.Message)" }
try { node -e "process.exit(3)"; "van chay tiep, ma: $LASTEXITCODE" } catch { "bat duoc" }</code></pre>
<div class="out">bat duoc: Cannot find path 'C:&#92;khong-co' because it does not exist.
van chay tiep, ma: 3</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — giấu lỗi của chương trình ngoài bằng <code>2&gt;$null</code> ở bản 5.1.</strong> Nhiều chương trình in tiến độ ra luồng lỗi, dù chạy tốt. Trong 5.1, có <code>Stop</code> mà lại chuyển hướng luồng lỗi thì một dòng tiến độ cũng thành lỗi dừng:</p>
<pre><code class="language-powershell">$ErrorActionPreference = 'Stop'
try { node -e "console.error('dang tai...')" 2&gt;$null; "xong" } catch { "bat duoc, du ma thoat la $LASTEXITCODE" }</code></pre>
<div class="out">bat duoc, du ma thoat la 0</div>
<p>Chương trình thành công (mã 0) mà script vẫn nhảy vào <code>catch</code>. Với chương trình ngoài ở 5.1, đừng chuyển hướng luồng lỗi; chỉ nhìn <code>$LASTEXITCODE</code>. PowerShell 7 đã sửa: cùng dòng đó in ra <code>xong</code>.</p></div>
<p>Với <code>git</code>, <code>npm</code>, <code>mvn</code>, <code>docker</code>, bạn phải tự hỏi mã thoát sau mỗi lệnh quan trọng:</p>
<pre><code class="language-powershell">git pull
if ($LASTEXITCODE -ne 0) { throw "git pull hong, ma $LASTEXITCODE" }</code></pre>
<table><thead><tr><th>Lỗi từ đâu</th><th><code>try/catch</code> bắt được không</th><th>Phải làm gì</th></tr></thead><tbody>
<tr><td>Cmdlet, mặc định</td><td>không</td><td>đặt <code>$ErrorActionPreference = 'Stop'</code> hoặc <code>-ErrorAction Stop</code></td></tr>
<tr><td>Cmdlet, đã đặt <code>Stop</code></td><td>có</td><td>xử lý trong <code>catch</code></td></tr>
<tr><td><code>throw</code> của bạn, lỗi .NET</td><td>có</td><td>xử lý trong <code>catch</code></td></tr>
<tr><td>Chương trình ngoài (<code>git</code>, <code>mvn</code>)</td><td>không</td><td>kiểm <code>$LASTEXITCODE</code></td></tr>
<tr><td>Chương trình ngoài, bản 7.4 trở lên</td><td>có, nếu bật tuỳ chọn</td><td>xem khung dưới</td></tr>
</tbody></table>
<p>Khung mở đầu nên chép cho script chạy bằng PowerShell 7:</p>
<pre><code class="language-powershell"><span class="tok-comment">#Requires -Version 7</span>
Set-StrictMode -Version Latest          # dùng biến chưa đặt là lỗi, như set -u
$ErrorActionPreference = 'Stop'         # cmdlet lỗi là dừng, như set -e
$PSNativeCommandUseErrorActionPreference = $true      # chương trình ngoài lỗi cũng dừng, từ 7.4</code></pre>
<p>Trong <code>catch</code>, <code>$_</code> là lỗi vừa bắt; <code>$_.Exception.Message</code> là câu chữ, <code>$_.InvocationInfo.ScriptLineNumber</code> là số dòng. Cần dọn dẹp dù thành công hay hỏng thì thêm <code>finally { … }</code>, giống <code>trap … EXIT</code> ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-3-trap-don-dep">Bài 7.3</a>.</p>
<h3>Ba chỗ PowerShell hiểu khác bạn nghĩ</h3>
<pre><code class="language-powershell">$b = Get-ChildItem log -Filter khong-co.log
"khong tim thay gi: $($null -eq $b), dem bang @(): $(@($b).Count)"
if ('0') { "chuoi '0' la dung" }
if (-not 0) { "so 0 la sai" }
10 -gt "9"
"10" -gt 9</code></pre>
<div class="out">khong tim thay gi: True, dem bang @(): 0
chuoi '0' la dung
so 0 la sai
True
False</div>
<ul>
  <li>Lệnh không tìm thấy gì trả về <code>$null</code>, không phải danh sách rỗng. Bọc bằng <code>@( )</code> thì <code>.Count</code> luôn đúng.</li>
  <li>Chuỗi <code>'0'</code> không rỗng nên là đúng; chỉ số <code>0</code> là sai. Đọc số từ tệp hay biến môi trường thì đổi kiểu trước: <code>[int]$env:PORT</code>.</li>
  <li>Phép so sánh theo kiểu của <strong>vế trái</strong>. <code>10 -gt "9"</code> so số nên đúng. <code>"10" -gt 9</code> so chữ, "1" đứng trước "9", nên sai.</li>
</ul>
<h3>Truyền nhiều tham số cho gọn</h3>
<p>Lệnh dài thì gom tham số vào một bảng rồi truyền bằng <code>@</code> thay vì <code>$</code>:</p>
<pre><code class="language-powershell">$thamSo = @{ Path = 'log&#92;app.log'; Pattern = 'ERROR'; CaseSensitive = $true }
Select-String @thamSo | ForEach-Object LineNumber</code></pre>
<div class="out">90
180
270</div>
<p>Tên gọi là <em>splatting</em>. Dễ đọc hơn dấu backtick cuối dòng, thứ sẽ hỏng nếu lỡ có một dấu cách phía sau.</p>
<h3>Cho lệnh của bạn cũng có <code>-WhatIf</code></h3>
<pre><code class="language-powershell">function Remove-LogCu {
  [CmdletBinding(SupportsShouldProcess)]
  param([string]$ThuMuc, [int]$LonHonKB = 1)
  Get-ChildItem $ThuMuc -Filter *.log -File | Where-Object Length -gt ($LonHonKB * 1KB) | ForEach-Object {
    if ($PSCmdlet.ShouldProcess($_.Name, 'xoa')) { Remove-Item $_.FullName }
  }
}

Remove-LogCu log -WhatIf
(Get-ChildItem log).Count</code></pre>
<div class="out">What if: Performing the operation "xoa" on target "app.log".
2</div>
<p><code>SupportsShouldProcess</code> thêm hai tham số <code>-WhatIf</code> và <code>-Confirm</code>. <code>$PSCmdlet.ShouldProcess(…)</code> là chỗ hỏi "có được làm thật không". Mọi script có xoá hay ghi đè đều nên có, và mất đúng hai dòng.</p>
<h3>Ở công ty làm thế nào</h3>
<ul>
  <li>Script nằm trong git và được review như mã khác. Không gửi <code>.ps1</code> qua chat.</li>
  <li><code>PSScriptAnalyzer</code> chạy trong CI để bắt tên tắt và lỗi hay gặp, giống <code>shellcheck</code> của bash. <code>Pester</code> để viết test.</li>
  <li>Mật khẩu và khoá không nằm trong script. Chúng đến từ biến môi trường của CI hoặc kho bí mật.</li>
  <li>Công ty lớn ký script bằng chứng chỉ nội bộ và đặt chính sách <code>AllSigned</code>. Khi đó script chưa ký không chạy được, và đó là chủ ý.</li>
  <li>Script chạy theo lịch thì ghi log ra tệp, vì không có ai nhìn màn hình.</li>
</ul>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Cơ bản:</strong> "Máy báo running scripts is disabled. Em làm gì?"<br><em>Mẫu:</em> "Em đọc script trước, xem <code>Get-ExecutionPolicy -List</code>, rồi đặt <code>RemoteSigned</code> ở phạm vi <code>CurrentUser</code>. Nếu luật do công ty đặt thì em hỏi bộ phận IT."<br><em>Đào sâu:</em> "ExecutionPolicy có chặn được mã độc không?"</li>
  <li><strong>Trung bình:</strong> "Vì sao <code>try/catch</code> của em không bắt được lỗi của <code>Get-Item</code>?"<br><em>Mẫu:</em> "Vì đó là lỗi không dừng. Em thêm <code>-ErrorAction Stop</code> hoặc đặt <code>$ErrorActionPreference = 'Stop'</code> ở đầu script."<br><em>Đào sâu:</em> "Vậy với <code>git</code> thì sao?"</li>
  <li><strong>Khó:</strong> "Thiết kế mã thoát cho một script kiểm tra trong CI."<br><em>Mẫu:</em> "0 là đạt, 1 là kiểm tra thấy vấn đề, 2 là script tự hỏng. Người đọc CI phân biệt được code có lỗi với công cụ hỏng. Em ghi ý nghĩa vào phần đầu tệp."<br><em>Đào sâu:</em> "Gọi script bằng <code>-Command</code> thay vì <code>-File</code> thì mã thoát có giữ nguyên không?"</li>
</ul>
<h3>Muốn … thì gõ …</h3>
<table><thead><tr><th>Muốn</th><th>Gõ</th></tr></thead><tbody>
<tr><td>Chạy script từ <code>cmd</code>, CI, lịch chạy</td><td><code>pwsh -NoProfile -File .&#92;kiem-tra.ps1 -ThuMuc log</code></td></tr>
<tr><td>Đường dẫn của chính script</td><td><code>$PSScriptRoot</code></td></tr>
<tr><td>Biến bắt buộc phải có</td><td><code>[Parameter(Mandatory)][string]$Ten</code></td></tr>
<tr><td>Bật tắt kiểu có hoặc không</td><td><code>[switch]$ChiTiet</code>, gọi bằng <code>-ChiTiet</code></td></tr>
<tr><td>In thông tin chỉ khi cần</td><td><code>Write-Verbose "…"</code>, gọi thêm <code>-Verbose</code></td></tr>
<tr><td>Dừng với lỗi rõ ràng</td><td><code>throw "Khong thay thu muc $ThuMuc"</code></td></tr>
<tr><td>Nơi lưu tệp tạm</td><td><code>New-TemporaryFile</code></td></tr>
<tr><td>Dừng ở một dòng để xem biến</td><td><code>Set-PSBreakpoint -Script .&#92;x.ps1 -Line 12</code></td></tr>
</tbody></table>
<p>Dòng đầu dùng <code>-File</code> là có lý do. Thử thật với một script kết thúc bằng <code>exit 4</code>: gọi bằng <code>-File</code> thì người gọi nhận <code>4</code>, gọi bằng <code>-Command</code> thì chỉ còn <code>1</code>.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p>Làm trong <code>hoc-windows</code>. Không cần quyền quản trị và không đổi chính sách của cả máy.</p>
<ol>
  <li>Lưu và chạy <code>tom-tat-log.ps1</code>. Nếu bị chặn, đọc bảng phạm vi rồi mở ở mức <code>Process</code>.</li>
  <li>Chạy bốn lần để thấy đủ ba mã thoát, và một lần bị chặn vì tham số sai. Ghi lại từng số.</li>
  <li>Bỏ dòng <code>$ErrorActionPreference</code>, chạy lại với thư mục không tồn tại. Mã thoát là gì, và vì sao như vậy là nguy hiểm trong CI?</li>
  <li>Thêm tham số <code>[switch]$ChiVuotMuc</code> để chỉ in tệp vượt mức.</li>
  <li>Thêm một lệnh <code>git status</code> vào script và làm nó hỏng ở thư mục không phải kho git. Bắt lỗi đó.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn đưa script cho người khác, họ gõ sai tham số, và thông báo lỗi đủ để họ tự sửa mà không cần hỏi bạn.</p>
</div>
<h3>Hỏi nhanh: năm câu</h3>
<p>Tự trả lời hết rồi mới xem đáp án ở dưới phần thuật ngữ.</p>
<ol>
  <li>Script có <code>$ErrorActionPreference = 'Stop'</code> rồi chạy <code>mvn test</code>. Test hỏng. Trong PowerShell 5.1, chuyện gì xảy ra tiếp?<br>A. Script dừng ở dòng đó với một lỗi<br>B. Khối <code>catch</code> chạy<br>C. Script chạy tiếp dòng sau<br>D. PowerShell chạy lại test lần nữa</li>
  <li><code>npm</code> báo "running scripts is disabled on this system" trên laptop của bạn. Cách sửa nào nhỏ nhất mà dùng lâu dài được?<br>A. <code>RemoteSigned</code> cho <code>CurrentUser</code><br>B. <code>Unrestricted</code> cho <code>LocalMachine</code>, trong cửa sổ quản trị<br>C. <code>Bypass</code> cho <code>Process</code>, gõ lại ở mỗi cửa sổ<br>D. Cài lại Node vào thư mục khác</li>
  <li>Lợi ích chính của <code>[ValidateSet('dev','prod')]</code> so với <code>if</code> trong thân script là gì?<br>A. Giúp script chạy nhanh hơn<br>B. Mã hoá giá trị của tham số<br>C. Cho phép người dùng bỏ qua tham số<br>D. Giá trị sai bị từ chối trước khi dòng nào chạy</li>
  <li>Vì sao script trong bài dùng mã 2 khi chính nó hỏng và mã 1 khi "quá nhiều lỗi"?<br>A. Windows dành riêng số 1 cho chương trình viết bằng PowerShell<br>B. Để người gọi phân biệt log có vấn đề với script bị hỏng<br>C. Hệ thống CI chỉ nhận số chẵn cho trường hợp hỏng<br>D. Số lớn hơn sẽ được ghi vào Event Log</li>
  <li><code>Get-Item C:&#92;khong-co</code> trong <code>try</code> in chữ đỏ, nhưng <code>catch</code> không chạy. Thêm gì?<br>A. Khối <code>finally</code> sau <code>catch</code><br>B. <code>2&gt;$null</code> ở cuối lệnh<br>C. <code>-ErrorAction Stop</code> vào lệnh<br>D. <code>exit 1</code> ở dòng cuối của <code>try</code></li>
</ol>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>param()</code></span><span class="v">nơi khai báo tham số của script</span></div>
  <div class="kv"><span class="k">Validate…</span><span class="v">luật kiểm tra giá trị trước khi script chạy</span></div>
  <div class="kv"><span class="k">Lỗi dừng / không dừng</span><span class="v">loại <code>catch</code> bắt được / loại chỉ in ra rồi chạy tiếp</span></div>
  <div class="kv"><span class="k"><code>$LASTEXITCODE</code></span><span class="v">mã thoát của chương trình ngoài vừa chạy</span></div>
  <div class="kv"><span class="k">ExecutionPolicy</span><span class="v">luật có cho chạy tệp <code>.ps1</code> hay không</span></div>
  <div class="kv"><span class="k">Scope</span><span class="v">phạm vi của luật: cửa sổ này, tài khoản này, cả máy</span></div>
  <div class="kv"><span class="k">Splatting</span><span class="v">truyền cả bảng tham số bằng <code>@ten</code></span></div>
  <div class="kv"><span class="k">ShouldProcess</span><span class="v">chỗ hỏi để có <code>-WhatIf</code> và <code>-Confirm</code></span></div>
</div>
<h3>Đáp án phần Hỏi nhanh</h3>
<ol>
  <li><strong>C.</strong> Thiết lập đó dành cho cmdlet. Với chương trình ngoài, bạn tự kiểm <code>$LASTEXITCODE</code>, hoặc dùng tuỳ chọn có từ PowerShell 7.4.</li>
  <li><strong>A.</strong> Cách này chỉ đổi tài khoản của bạn, không cần quyền quản trị, và script tải về chưa ký vẫn bị chặn. Phạm vi Process chạy được nhưng mất khi đóng cửa sổ.</li>
  <li><strong>D.</strong> Lúc lỗi hiện ra thì chưa có gì bị thay đổi, và thông báo liệt kê luôn các giá trị cho phép. Còn được bấm Tab để chọn.</li>
  <li><strong>B.</strong> Với CI, mọi mã khác 0 đều là hỏng. Ý nghĩa cụ thể là quy ước bạn tự chọn và ghi lại.</li>
  <li><strong>C.</strong> Mặc định đây là lỗi không dừng, còn <code>catch</code> chỉ thấy lỗi dừng. <code>2&gt;$null</code> chỉ giấu vấn đề chứ không xử lý.</li>
</ol>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Năm phần: nhận, siết, làm, bắt, báo.</li>
  <li>Để PowerShell kiểm tham số giúp bạn bằng <code>Mandatory</code>, <code>ValidateSet</code>, <code>ValidateRange</code>.</li>
  <li><code>$ErrorActionPreference = 'Stop'</code> cho cmdlet, <code>$LASTEXITCODE</code> cho chương trình ngoài.</li>
  <li>ExecutionPolicy ngăn chạy nhầm, không ngăn mã độc. Mở ở phạm vi nhỏ nhất, sau khi đã đọc script.</li>
  <li>Có xoá thì có <code>-WhatIf</code>.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-20-5-cmd-git-bash">20.5</a>, <code>cmd</code> và Git Bash vừa đủ dùng.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_try_catch_finally" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Microsoft: try, catch, finally</span><span class="lc-sub">bắt từng loại lỗi riêng</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_functions_advanced_parameters" target="_blank" rel="noopener">
  <span class="lc-ico">🎛️</span>
  <span class="lc-body"><span class="lc-title">Microsoft: tham số nâng cao</span><span class="lc-sub">mọi luật kiểm tra giá trị</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Microsoft: ExecutionPolicy</span><span class="lc-sub">các mức, các phạm vi, thứ tự ưu tiên</span></span>
</a>
</div>
`,
};
