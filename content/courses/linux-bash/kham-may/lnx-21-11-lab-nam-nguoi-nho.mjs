export default {
  title: "21.11 — Practice room: five people ask for help|||21.11 — Phòng tập: năm người nhờ, năm cái máy",
  slug: "lnx-21-11-lab-nam-nguoi-nho",
  type: 'LESSON',
  isFreePreview: true,
  description: "Năm hồ sơ máy giả, năm lời kể mơ hồ: tìm nguyên nhân, chọn việc đầu tiên, nói lại cho người nhờ hiểu. Có gợi ý ba bậc và script tự chấm.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 21 · Lesson 21.11 · Practice room</span>
<h2>Practice room: five people ask for help, five computers</h2>
<p class="lead">Sunday morning, a family gathering. Everyone has heard that you study IT, and five people pull you aside one after another. Nobody describes the real trouble: one says "it is slow", one says "the network is broken", one mentions something unrelated that turns out to matter most. You have the files of five computers. Your job: find the cause, choose the <strong>first action</strong>, and explain it so that the person understands.</p>
<div class="callout ok">
<p><strong>You will practise:</strong></p>
<ul>
  <li>Going from a vague story to a cause backed by evidence.</li>
  <li>Reading the number that matters and passing over the ones that only look frightening.</li>
  <li>Choosing what to do first, instead of listing everything that could be done.</li>
  <li>Explaining your conclusion in three sentences without technical words.</li>
</ul>
</div>
<div class="callout ok">
<p><strong>You need:</strong> macOS, Linux, or Windows with Git Bash. The <code>khammay</code> file from <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-9-khammay">Lesson 21.9</a>. No network, no administrator rights, nobody's computer is touched: the five machines are fake files and every number is invented. Run for real on macOS and in Git Bash on Windows.</p>
</div>
<p>This practice room has <strong>no written solution</strong>. There are three levels of hints, and a marking script that only says right or not yet.</p>
<h3>🧪 Practice (15–20 min)</h3>
<p>That is the time for the <strong>first two cases</strong>. All five take about an hour; two sittings are fine.</p>
<h4>Step 0: create the files</h4>
<p>Make an empty folder, copy <code>khammay</code> into it, and save the two files below. The first creates the case files. Reading it shows all the data, so the fair way is to copy and run it:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
<span class="tok-comment"># tao-ho-so.sh: creates five practice files; every number is invented</span>
set -eu; mkdir -p ho-so; cd ho-so

{ echo 'ten,cpu,ram_mb'; for i in $(seq 1 40); do echo "svchost,$((i % 2)),$((i * 3))"; done
  echo 'TiWorker,61,410'; echo 'TrustedInstaller,9,38'; echo 'chrome,3,1240'; echo 'MsMpEng,6,260'; } &gt; 1-tien-trinh.csv
printf '%s&#92;n' 'he=Windows 11' ngay=33 o_pt=52 o_gb=240 ram_pt=41 tai_pt=88 mat=0 dns=1 &gt; 1-so.txt

printf '%s&#92;n' 'he=macOS 27' ngay=6 o_pt=0 o_gb=1 ram_pt=55 tai_pt=20 mat=0 dns=1 &gt; 2-so.txt
printf '%s&#92;n' '61G	.Trash' '48G	Pictures' '22G	Library' '4.0G	Documents' '1.1G	Downloads' &gt; 2-du.txt

printf '%s&#92;n' 'he=Ubuntu 26.04' ngay=1 o_pt=60 o_gb=130 ram_pt=70 tai_pt=8 mat=0 dns=0 &gt; 3-so.txt
printf '%s&#92;n' 'wlan0: ket noi, song 78%' 'gateway: 2 ms' '1.1.1.1: 11 ms, mat 0%' 'example.com qua 192.0.2.53: qua gio' 'example.com qua 1.1.1.1: 12 ms' &gt; 3-mang.txt

printf '%s&#92;n' 'he=Windows 11' ngay=0 o_pt=44 o_gb=180 ram_pt=62 tai_pt=12 mat=0 dns=1 &gt; 4-so.txt
{ for g in 09 11 14 15 20; do echo "$g:02 nguon=sac  pin=80  Kernel-Power 566"; done
  echo '16:41 nguon=pin  pin=34  Kernel-Power 41'; echo '19:18 nguon=pin  pin=31  Kernel-Power 41'
  echo 'dung-luong-thiet-ke=50000 dung-luong-day=17800'; } &gt; 4-su-kien.txt

printf '%s&#92;n' 'he=Windows 11' ngay=2 o_pt=71 o_gb=330 ram_pt=66 tai_pt=6 mat=0 dns=1 &gt; 5-so.txt
printf '%s&#92;n' '14:05 cuoc goi la: "ngan hang", bao cai ung dung ho tro' '14:12 cai HoTroTuXa.exe tu Downloads' '14:13 HoTroTuXa ket noi ra ngoai, dang mo' '14:20 chu may mo trang ngan hang' &gt; 5-dong-thoi-gian.txt
echo "da tao: $(ls | wc -l | tr -d ' ') tep"</code></pre>
<p>The second, <code>cham.sh</code>, marks your answers. It holds only hashes of the answers, so reading it reveals nothing:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
<span class="tok-comment"># cham.sh: marks tra-loi.txt, one line per case, 1:cause:first-action</span>
dung=(6ba7e2f552 8c9c73a69e f6f14a5257 6f2e9eaf0a 46414f9bb3)
bam() { if command -v sha256sum &gt;/dev/null; then sha256sum; else shasum -a 256; fi | cut -c1-10; }
diem=0
for n in 1 2 3 4 5; do
  dong=$(grep "^$n:" tra-loi.txt | tr -d ' &#92;r')
  if [ "$(echo "$dong" | bam)" = "&#36;{dung[$((n - 1))]}" ]; then echo "ho so $n: dung"; diem=$((diem + 1))
  else echo "ho so $n: chua dung, xem lai goi y"; fi
done
echo "diem: $diem/5"; [ "$diem" = 5 ]</code></pre>
<p>Create the files, examine case 3 as a trial, and mark an almost empty answer sheet:</p>
<pre><code class="language-bash">bash tao-ho-so.sh
KHAMMAY_GIA=ho-so/3-so.txt ./khammay
printf '1:ram:cai-lai&#92;n' &gt; tra-loi.txt
bash cham.sh</code></pre>
<div class="out">da tao: 10 tep
[ ok ] he       Ubuntu 26.04
[ ok ] bat-may  1 ngay chua khoi dong lai
[ ok ] o-dia    con 130 GB
[ ok ] ram      con dung duoc 70%
[ ok ] cpu      tai 8% so nhan
[ ok ] mang     mat 0% goi
[ LO ] dns      khong doi duoc ten ra so
ho so 1: chua dung, xem lai goi y
ho so 2: chua dung, xem lai goi y
ho so 3: chua dung, xem lai goi y
ho so 4: chua dung, xem lai goi y
ho so 5: chua dung, xem lai goi y
diem: 0/5</div>
<p>("dung" means right, "chua dung, xem lai goi y" means not yet, look at the hints, "diem" is the score.) <code>KHAMMAY_GIA</code> is the way to load fake numbers that you wrote in Lesson 21.9. Because measuring is separate from judging, your tool can now examine a machine that does not exist.</p>
<h3>Five people</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">👴</span><div class="lz-nbody"><div class="lz-ntitle">Case 1, the neighbour, Windows</div><div class="lz-nsub">"It has been crawling since this morning and the fan sounds like a plane. It must be broken, could you reinstall it for me?" // Files <code>1-so.txt</code> and <code>1-tien-trinh.csv</code> (processes).</div></div></div>
  <div class="lz-node"><span class="lz-badge">👩</span><div class="lz-nbody"><div class="lz-ntitle">Case 2, your aunt, a Mac</div><div class="lz-nsub">"It says the disk is full. I deleted a thousand photos and it still says full!" // Files <code>2-so.txt</code> and <code>2-du.txt</code> (folder sizes).</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧑</span><div class="lz-nbody"><div class="lz-ntitle">Case 3, a cousin, Ubuntu</div><div class="lz-nsub">"Full Wi-Fi bars but no website opens. My room-mates have no problem." // Files <code>3-so.txt</code> and <code>3-mang.txt</code> (network).</div></div></div>
  <div class="lz-node"><span class="lz-badge">👨</span><div class="lz-nbody"><div class="lz-ntitle">Case 4, your uncle, a Windows laptop</div><div class="lz-nsub">"It switched itself off twice yesterday, in the middle of work. At the office it is fine." // Files <code>4-so.txt</code> and <code>4-su-kien.txt</code> (events).</div></div></div>
  <div class="lz-node"><span class="lz-badge">👩‍🦱</span><div class="lz-nbody"><div class="lz-ntitle">Case 5, your sister-in-law, Windows</div><div class="lz-nsub">"Mine is fine. I just wonder whether to keep the app the bank told me to install." // Files <code>5-so.txt</code> and <code>5-dong-thoi-gian.txt</code> (timeline).</div></div></div>
</div>
<h3>How to answer</h3>
<p>Write into <code>tra-loi.txt</code> ("answers"), one line per case, as <code>number:cause:first-action</code>. Choose from these two columns; <strong>several entries are decoys</strong>:</p>
<table><thead><tr><th>Cause</th><th>First action</th></tr></thead><tbody>
<tr><td><code>cap-nhat</code> the machine is installing an update</td><td><code>cho</code> plug it in and let it finish</td></tr>
<tr><td><code>ram</code> not enough memory</td><td><code>cai-lai</code> reinstall the system</td></tr>
<tr><td><code>o-hong</code> the disk is dying</td><td><code>sao-luu</code> back up now</td></tr>
<tr><td><code>thung-rac</code> deleted files still take up space</td><td><code>hoi-roi-do</code> ask the owner, then empty the Trash</td></tr>
<tr><td><code>dns</code> names cannot be turned into addresses</td><td><code>doi-dns</code> change the DNS server</td></tr>
<tr><td><code>song-yeu</code> weak Wi-Fi signal</td><td><code>mua-router</code> buy a new router</td></tr>
<tr><td><code>pin</code> a worn-out battery</td><td><code>cam-sac-thay-pin</code> work plugged in for now, replace the battery</td></tr>
<tr><td><code>nong</code> overheating</td><td><code>ve-sinh</code> clean the fan</td></tr>
<tr><td><code>lua-dao</code> a stranger is controlling the machine</td><td><code>cat-mang</code> cut the network now</td></tr>
<tr><td><code>khong-sao</code> nothing is wrong</td><td><code>go-ung-dung</code> remove the app and leave it at that</td></tr>
</tbody></table>
<p>An example line: <code>1:ram:cai-lai</code>. Run <code>bash cham.sh</code> to mark. A case counts only when <strong>both</strong> parts are right.</p>
<h3>Rules</h3>
<p>Before marking, write down for each case:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Hear</span><span class="lz-t">what they say, and <strong>what they really need</strong></span><span class="lz-d">often two different things</span></div>
  <div class="lz-step"><span class="lz-k">See</span><span class="lz-t">exactly one line of evidence</span><span class="lz-d">copy the line, not the whole file</span></div>
  <div class="lz-step"><span class="lz-k">Rule out</span><span class="lz-t">two other possibilities, and why not</span><span class="lz-d">skip this and you are guessing</span></div>
  <div class="lz-step"><span class="lz-k">Do</span><span class="lz-t">the first action</span><span class="lz-d">what cannot be saved later if you do not do it now?</span></div>
</div>
<ul>
  <li>Read the files with commands, not with the mouse: <code>cat</code>, <code>sort -t, -k2 -nr</code>, <code>grep</code>, <code>awk</code>.</li>
  <li>Ten minutes per case at most. When time is up, open the next level of hints.</li>
  <li>Do not try every combination against <code>cham.sh</code>. Real life has no marking script.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — trusting seven green lines.</strong> At least one case shows seven times <code>[ ok ]</code> and is still the most serious one of the morning. A tool only answers the questions you taught it to ask. What the person tells you is data too, and sometimes the only data.</p></div>
<h3>Three levels of hints</h3>
<p>Open one level at a time.</p>
<p><strong>Level 1: ask the right question</strong></p>
<ul>
  <li>Case 1: which program uses the most CPU, and whose is it? How long since the last restart?</li>
  <li>Case 2: where do deleted photos go?</li>
  <li>Case 3: what still works, and what does not?</li>
  <li>Case 4: what do the two shutdowns share that the other five lines do not?</li>
  <li>Case 5: read it by the clock. At 14:20, who can see the screen?</li>
</ul>
<p><strong>Level 2: where to look</strong></p>
<ul>
  <li>Case 1: sort <code>1-tien-trinh.csv</code> by column 2, largest first. Look up the first two names on Microsoft's site.</li>
  <li>Case 2: the first line of <code>2-du.txt</code>. What does a name starting with a dot mean?</li>
  <li>Case 3: compare the two <code>example.com</code> lines in <code>3-mang.txt</code>.</li>
  <li>Case 4: calculate the last line: today's full capacity ("day") divided by the design capacity ("thiet-ke"). What percentage?</li>
  <li>Case 5: does a real bank ever ask you to install a remote-control app?</li>
</ul>
<p><strong>Level 3: where you learned it</strong></p>
<ul>
  <li>Case 1: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-3-may-cham-nong">Lesson 21.3</a>. Case 2: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-4-o-day-o-hong">Lesson 21.4</a>. Case 3: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-5-mat-mang-wifi">Lesson 21.5</a>.</li>
  <li>Case 4: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-2-may-nay-la-may-gi">Lesson 21.2</a> on batteries and <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">Lesson 21.6</a> on sudden shutdowns. Case 5: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-8-may-co-gi-la">Lesson 21.8</a>.</li>
</ul>
<h3>Part two: explain it to the person</h3>
<p>The right cause is only half of it. For each person write <strong>at most three sentences</strong>, then say them aloud:</p>
<ol>
  <li>What is going on, in their words.</li>
  <li>What to do now.</li>
  <li>How to avoid it next time, or when to call you again.</li>
</ol>
<p>Three places where it is easy to say the wrong thing:</p>
<ul>
  <li>The neighbour asked you to <strong>reinstall</strong>. Will you do it, or say something else? If something else, how do you say it so that he does not feel foolish?</li>
  <li>Your aunt: before emptying the Trash, which question <strong>must</strong> you ask?</li>
  <li>Your sister-in-law does not think anything is wrong. What is your first sentence, whom should she call, and from which phone?</li>
</ul>
<h3>Marking yourself</h3>
<p>The script gives the first 5 points. The other ten you give yourself, or better, ask someone who does <strong>not</strong> study IT to listen:</p>
<table><thead><tr><th>Item</th><th>Points</th><th>Reached when</th></tr></thead><tbody>
<tr><td>Cause and first action</td><td>5</td><td><code>cham.sh</code> prints <code>diem: 5/5</code></td></tr>
<tr><td>Evidence</td><td>5</td><td>for each case you show exactly one line and rule out another cause</td></tr>
<tr><td>Words</td><td>5</td><td>the listener repeats the point without asking "what does that mean"</td></tr>
<tr><td>Deductions</td><td>−2 each</td><td>losing data, blaming the person, or promising what is not certain</td></tr>
</tbody></table>
<p>12 points or more: you are ready for a real computer with its owner beside you. Under 8: reread the lesson named in level 3 and try again in a few days.</p>
<h3>If you want it harder</h3>
<ul>
  <li>Write case 6 from something that really happened to you, with every name and number changed. Give it to a team mate.</li>
  <li>Do all five again in 25 minutes without hints.</li>
  <li>Add an item to <code>khammay</code> so that it <strong>catches</strong> case 4 by itself. Write the test first.</li>
</ul>
<h3>Questions to think about</h3>
<ul>
  <li>In which case did you get the cause right but the first action wrong? Why?</li>
  <li>If you could ask only <strong>one</strong> question before touching the machine, the same for all five people, which would it be?</li>
  <li>Is there a case where the best action is to do nothing?</li>
</ul>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Evidence</span><span class="v">one concrete line that others would see too if they opened the file</span></div>
  <div class="kv"><span class="k">Ruling out</span><span class="v">showing why another cause does not fit the data</span></div>
  <div class="kv"><span class="k">Decoy</span><span class="v">an entry placed in the list so that guessers pick it</span></div>
  <div class="kv"><span class="k">Hash</span><span class="v">a fingerprint of the answer; it allows checking without revealing the content</span></div>
  <div class="kv"><span class="k"><code>Kernel-Power 41</code></span><span class="v">what Windows records when the previous stop did not go through a proper shutdown</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
  <li>A story gives the symptom. Sometimes it hides the cause, sometimes it contains it.</li>
  <li>One line of evidence beats ten guesses.</li>
  <li>The first action is the one that stops the damage from growing, not the one you do best.</li>
  <li>A tool saying "ok" does not mean the person is ok.</li>
</ul>
<p>Next lesson: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-12-bang-tra">21.12, the one-page reference</a>.</p>
<a class="link-card" href="https://support.microsoft.com/en-us/windows/troubleshoot-problems-updating-windows-188c2b0f-10a7-d72f-65b8-32d177eb136c" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Microsoft: problems updating Windows</span><span class="lc-sub">useful for case 1, read it after trying yourself</span></span>
</a>
<a class="link-card" href="https://support.apple.com/en-us/102624" target="_blank" rel="noopener">
  <span class="lc-ico">🗑️</span>
  <span class="lc-body"><span class="lc-title">Apple: free up storage on a Mac</span><span class="lc-sub">useful for case 2, read it after trying yourself</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 21 · Bài 21.11 · Phòng tập</span>
<h2>Phòng tập: năm người nhờ, năm cái máy</h2>
<p class="lead">Sáng chủ nhật, họp mặt gia đình. Ai cũng nghe nói bạn học IT, và năm người lần lượt kéo bạn ra một góc. Không ai mô tả đúng bệnh: người thì "máy chậm", người thì "hỏng mạng", người thì kể một chuyện không liên quan mà lại là chuyện quan trọng nhất. Bạn có hồ sơ của năm cái máy. Việc của bạn: tìm nguyên nhân, chọn <strong>việc đầu tiên</strong> phải làm, và nói lại cho người nhờ hiểu.</p>
<div class="callout ok">
<p><strong>Bạn sẽ luyện:</strong></p>
<ul>
  <li>Đi từ lời kể mơ hồ tới một nguyên nhân có bằng chứng.</li>
  <li>Đọc đúng con số cần đọc, bỏ qua những con số trông đáng sợ.</li>
  <li>Chọn việc làm trước, chứ không phải liệt kê mọi việc có thể làm.</li>
  <li>Giải thích kết luận trong ba câu, không dùng từ kỹ thuật.</li>
</ul>
</div>
<div class="callout ok">
<p><strong>Bạn cần:</strong> macOS, Linux, hoặc Windows có Git Bash. Tệp <code>khammay</code> ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-9-khammay">Bài 21.9</a>. Không cần mạng, không cần quyền quản trị, không đụng tới máy của ai: năm cái máy này là hồ sơ giả, mọi số liệu đều bịa. Đã chạy thật trên macOS và trong Git Bash trên Windows.</p>
</div>
<p>Phòng tập này <strong>không có lời giải viết sẵn</strong>. Có gợi ý ba bậc, và một script chấm chỉ nói đúng hay chưa.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<p>Đó là thời gian cho <strong>hai hồ sơ đầu</strong>. Làm cả năm mất chừng một giờ, chia hai buổi cũng được.</p>
<h4>Bước 0: dựng hồ sơ</h4>
<p>Tạo một thư mục trống, chép <code>khammay</code> vào, rồi lưu hai tệp dưới đây. Tệp thứ nhất tạo hồ sơ. Đọc nó là thấy hết số liệu, nên cách công bằng là chỉ chép và chạy:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
<span class="tok-comment"># tao-ho-so.sh: tạo năm hồ sơ giả để tập; mọi số liệu đều bịa</span>
set -eu; mkdir -p ho-so; cd ho-so

{ echo 'ten,cpu,ram_mb'; for i in $(seq 1 40); do echo "svchost,$((i % 2)),$((i * 3))"; done
  echo 'TiWorker,61,410'; echo 'TrustedInstaller,9,38'; echo 'chrome,3,1240'; echo 'MsMpEng,6,260'; } &gt; 1-tien-trinh.csv
printf '%s&#92;n' 'he=Windows 11' ngay=33 o_pt=52 o_gb=240 ram_pt=41 tai_pt=88 mat=0 dns=1 &gt; 1-so.txt

printf '%s&#92;n' 'he=macOS 27' ngay=6 o_pt=0 o_gb=1 ram_pt=55 tai_pt=20 mat=0 dns=1 &gt; 2-so.txt
printf '%s&#92;n' '61G	.Trash' '48G	Pictures' '22G	Library' '4.0G	Documents' '1.1G	Downloads' &gt; 2-du.txt

printf '%s&#92;n' 'he=Ubuntu 26.04' ngay=1 o_pt=60 o_gb=130 ram_pt=70 tai_pt=8 mat=0 dns=0 &gt; 3-so.txt
printf '%s&#92;n' 'wlan0: ket noi, song 78%' 'gateway: 2 ms' '1.1.1.1: 11 ms, mat 0%' 'example.com qua 192.0.2.53: qua gio' 'example.com qua 1.1.1.1: 12 ms' &gt; 3-mang.txt

printf '%s&#92;n' 'he=Windows 11' ngay=0 o_pt=44 o_gb=180 ram_pt=62 tai_pt=12 mat=0 dns=1 &gt; 4-so.txt
{ for g in 09 11 14 15 20; do echo "$g:02 nguon=sac  pin=80  Kernel-Power 566"; done
  echo '16:41 nguon=pin  pin=34  Kernel-Power 41'; echo '19:18 nguon=pin  pin=31  Kernel-Power 41'
  echo 'dung-luong-thiet-ke=50000 dung-luong-day=17800'; } &gt; 4-su-kien.txt

printf '%s&#92;n' 'he=Windows 11' ngay=2 o_pt=71 o_gb=330 ram_pt=66 tai_pt=6 mat=0 dns=1 &gt; 5-so.txt
printf '%s&#92;n' '14:05 cuoc goi la: "ngan hang", bao cai ung dung ho tro' '14:12 cai HoTroTuXa.exe tu Downloads' '14:13 HoTroTuXa ket noi ra ngoai, dang mo' '14:20 chu may mo trang ngan hang' &gt; 5-dong-thoi-gian.txt
echo "da tao: $(ls | wc -l | tr -d ' ') tep"</code></pre>
<p>Tệp thứ hai, <code>cham.sh</code>, chấm câu trả lời. Nó chỉ giữ mã băm của đáp án, nên đọc cũng không lộ:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
<span class="tok-comment"># cham.sh: chấm tra-loi.txt, mỗi dòng dạng 1:nguyen-nhan:viec-dau-tien</span>
dung=(6ba7e2f552 8c9c73a69e f6f14a5257 6f2e9eaf0a 46414f9bb3)
bam() { if command -v sha256sum &gt;/dev/null; then sha256sum; else shasum -a 256; fi | cut -c1-10; }
diem=0
for n in 1 2 3 4 5; do
  dong=$(grep "^$n:" tra-loi.txt | tr -d ' &#92;r')
  if [ "$(echo "$dong" | bam)" = "&#36;{dung[$((n - 1))]}" ]; then echo "ho so $n: dung"; diem=$((diem + 1))
  else echo "ho so $n: chua dung, xem lai goi y"; fi
done
echo "diem: $diem/5"; [ "$diem" = 5 ]</code></pre>
<p>Dựng, khám thử hồ sơ số 3, rồi chấm một tờ giấy gần như trắng:</p>
<pre><code class="language-bash">bash tao-ho-so.sh
KHAMMAY_GIA=ho-so/3-so.txt ./khammay
printf '1:ram:cai-lai&#92;n' &gt; tra-loi.txt
bash cham.sh</code></pre>
<div class="out">da tao: 10 tep
[ ok ] he       Ubuntu 26.04
[ ok ] bat-may  1 ngay chua khoi dong lai
[ ok ] o-dia    con 130 GB
[ ok ] ram      con dung duoc 70%
[ ok ] cpu      tai 8% so nhan
[ ok ] mang     mat 0% goi
[ LO ] dns      khong doi duoc ten ra so
ho so 1: chua dung, xem lai goi y
ho so 2: chua dung, xem lai goi y
ho so 3: chua dung, xem lai goi y
ho so 4: chua dung, xem lai goi y
ho so 5: chua dung, xem lai goi y
diem: 0/5</div>
<p><code>KHAMMAY_GIA</code> là đường nạp số giả bạn đã viết ở Bài 21.9. Nhờ tách đo khỏi chấm, công cụ của bạn giờ khám được cả một cái máy không tồn tại.</p>
<h3>Năm người nhờ</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">👴</span><div class="lz-nbody"><div class="lz-ntitle">Hồ sơ 1, bác hàng xóm, Windows</div><div class="lz-nsub">"Từ sáng tới giờ nó ì ạch, quạt kêu như máy bay. Chắc hỏng rồi, cháu cài lại giúp bác nhé?" // Có <code>1-so.txt</code> và <code>1-tien-trinh.csv</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">👩</span><div class="lz-nbody"><div class="lz-ntitle">Hồ sơ 2, cô ruột, Mac</div><div class="lz-nsub">"Máy báo đầy. Cô xoá cả nghìn tấm ảnh rồi mà nó vẫn báo đầy!" // Có <code>2-so.txt</code> và <code>2-du.txt</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">🧑</span><div class="lz-nbody"><div class="lz-ntitle">Hồ sơ 3, em họ, Ubuntu</div><div class="lz-nsub">"Wi-Fi đầy vạch mà không vào được trang nào. Anh em cùng phòng vẫn vào được." // Có <code>3-so.txt</code> và <code>3-mang.txt</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">👨</span><div class="lz-nbody"><div class="lz-ntitle">Hồ sơ 4, chú út, laptop Windows</div><div class="lz-nsub">"Hôm qua nó tự tắt hai lần, đang làm thì tắt phụt. Ở cơ quan thì không sao." // Có <code>4-so.txt</code> và <code>4-su-kien.txt</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">👩‍🦱</span><div class="lz-nbody"><div class="lz-ntitle">Hồ sơ 5, chị dâu, Windows</div><div class="lz-nsub">"Máy chị bình thường. Chị chỉ hỏi cái ứng dụng ngân hàng bảo cài có cần giữ lại không." // Có <code>5-so.txt</code> và <code>5-dong-thoi-gian.txt</code>.</div></div></div>
</div>
<h3>Cách trả lời</h3>
<p>Ghi vào tệp <code>tra-loi.txt</code>, mỗi dòng một hồ sơ, dạng <code>số:nguyên-nhân:việc-đầu-tiên</code>. Chọn trong hai cột này, <strong>có nhiều mục thừa</strong>:</p>
<table><thead><tr><th>Nguyên nhân</th><th>Việc đầu tiên</th></tr></thead><tbody>
<tr><td><code>cap-nhat</code> máy đang cài bản cập nhật</td><td><code>cho</code> cắm sạc, để yên cho xong</td></tr>
<tr><td><code>ram</code> thiếu bộ nhớ</td><td><code>cai-lai</code> cài lại hệ điều hành</td></tr>
<tr><td><code>o-hong</code> ổ đĩa sắp chết</td><td><code>sao-luu</code> sao lưu ngay</td></tr>
<tr><td><code>thung-rac</code> tệp đã xoá vẫn chiếm chỗ</td><td><code>hoi-roi-do</code> hỏi chủ máy rồi đổ thùng rác</td></tr>
<tr><td><code>dns</code> không đổi được tên ra số</td><td><code>doi-dns</code> đổi máy chủ DNS</td></tr>
<tr><td><code>song-yeu</code> sóng Wi-Fi yếu</td><td><code>mua-router</code> mua bộ phát mới</td></tr>
<tr><td><code>pin</code> pin đã chai</td><td><code>cam-sac-thay-pin</code> tạm dùng khi cắm sạc, đi thay pin</td></tr>
<tr><td><code>nong</code> máy quá nóng</td><td><code>ve-sinh</code> vệ sinh quạt</td></tr>
<tr><td><code>lua-dao</code> có người lạ đang điều khiển máy</td><td><code>cat-mang</code> ngắt mạng ngay</td></tr>
<tr><td><code>khong-sao</code> không có vấn đề gì</td><td><code>go-ung-dung</code> gỡ ứng dụng rồi thôi</td></tr>
</tbody></table>
<p>Ví dụ một dòng: <code>1:ram:cai-lai</code>. Chạy <code>bash cham.sh</code> để chấm. Một hồ sơ chỉ được tính khi <strong>cả hai</strong> phần đúng.</p>
<h3>Luật chơi</h3>
<p>Trước khi chấm, với mỗi hồ sơ hãy viết ra giấy:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nghe</span><span class="lz-t">người ta nói gì, và <strong>họ thật sự cần gì</strong></span><span class="lz-d">hai thứ này thường khác nhau</span></div>
  <div class="lz-step"><span class="lz-k">Thấy</span><span class="lz-t">đúng một dòng làm bằng chứng</span><span class="lz-d">chép nguyên dòng, không chép cả tệp</span></div>
  <div class="lz-step"><span class="lz-k">Loại</span><span class="lz-t">hai khả năng khác, và vì sao không phải</span><span class="lz-d">bỏ bước này là đoán mò</span></div>
  <div class="lz-step"><span class="lz-k">Làm</span><span class="lz-t">việc đầu tiên</span><span class="lz-d">việc nào không làm được thì lát nữa không cứu được?</span></div>
</div>
<ul>
  <li>Đọc hồ sơ bằng lệnh, không mở bằng chuột: <code>cat</code>, <code>sort -t, -k2 -nr</code>, <code>grep</code>, <code>awk</code>.</li>
  <li>Mỗi hồ sơ tối đa mười phút. Hết giờ thì mở bậc gợi ý kế tiếp.</li>
  <li>Không đoán bằng cách thử hết các tổ hợp với <code>cham.sh</code>. Ngoài đời không có máy chấm.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin vào bảy dòng màu xanh.</strong> Ít nhất một hồ sơ có bảy dòng đều <code>[ ok ]</code> mà vẫn là ca nặng nhất buổi sáng. Công cụ chỉ trả lời câu bạn đã dạy nó hỏi. Lời kể của người nhờ cũng là dữ liệu, và có khi là dữ liệu duy nhất.</p></div>
<h3>Gợi ý ba bậc</h3>
<p>Mở từng bậc một.</p>
<p><strong>Bậc 1: hỏi đúng câu</strong></p>
<ul>
  <li>Hồ sơ 1: chương trình nào ăn CPU nhiều nhất, và nó là của ai? Máy bao lâu chưa khởi động lại?</li>
  <li>Hồ sơ 2: ảnh đã xoá thì đi đâu?</li>
  <li>Hồ sơ 3: cái gì vẫn chạy được, và cái gì thì không?</li>
  <li>Hồ sơ 4: hai lần tắt có điểm gì chung mà năm dòng kia không có?</li>
  <li>Hồ sơ 5: đọc theo giờ. Lúc 14:20 ai đang nhìn thấy màn hình?</li>
</ul>
<p><strong>Bậc 2: nhìn vào đâu</strong></p>
<ul>
  <li>Hồ sơ 1: xếp <code>1-tien-trinh.csv</code> theo cột 2, từ lớn xuống. Tra tên hai chương trình đầu trên trang của Microsoft.</li>
  <li>Hồ sơ 2: dòng đầu của <code>2-du.txt</code>. Tên bắt đầu bằng dấu chấm nghĩa là gì?</li>
  <li>Hồ sơ 3: so hai dòng <code>example.com</code> trong <code>3-mang.txt</code>.</li>
  <li>Hồ sơ 4: tính dòng cuối: dung lượng đầy hiện nay chia cho dung lượng thiết kế, ra bao nhiêu phần trăm?</li>
  <li>Hồ sơ 5: ngân hàng thật có bao giờ bảo bạn cài ứng dụng điều khiển từ xa không?</li>
</ul>
<p><strong>Bậc 3: chỗ đã học</strong></p>
<ul>
  <li>Hồ sơ 1: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-3-may-cham-nong">Bài 21.3</a>. Hồ sơ 2: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-4-o-day-o-hong">Bài 21.4</a>. Hồ sơ 3: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-5-mat-mang-wifi">Bài 21.5</a>.</li>
  <li>Hồ sơ 4: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-2-may-nay-la-may-gi">Bài 21.2</a> phần pin, và <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-6-doc-log-ba-he">Bài 21.6</a> phần tắt đột ngột. Hồ sơ 5: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-8-may-co-gi-la">Bài 21.8</a>.</li>
</ul>
<h3>Phần hai: nói lại cho người nhờ</h3>
<p>Đúng nguyên nhân mới được nửa điểm. Với mỗi người, viết <strong>tối đa ba câu</strong>, rồi đọc to:</p>
<ol>
  <li>Chuyện gì đang xảy ra, bằng lời của họ.</li>
  <li>Bây giờ làm gì.</li>
  <li>Lần sau tránh thế nào, hoặc khi nào phải gọi lại cho bạn.</li>
</ol>
<p>Ba chỗ dễ nói sai:</p>
<ul>
  <li>Với bác hàng xóm: bác nhờ <strong>cài lại</strong>. Bạn định làm theo, hay nói khác? Nếu nói khác thì nói sao để bác không thấy mình ngớ ngẩn?</li>
  <li>Với cô: trước khi đổ thùng rác, câu nào <strong>bắt buộc</strong> phải hỏi?</li>
  <li>Với chị dâu: chị không nghĩ mình gặp chuyện. Câu đầu tiên của bạn là gì, và bạn bảo chị gọi ai, bằng máy nào?</li>
</ul>
<h3>Tự chấm điểm</h3>
<p>Script chấm được 5 điểm đầu. Mười điểm sau bạn tự chấm, hoặc tốt hơn là nhờ một người <strong>không</strong> học IT nghe bạn nói:</p>
<table><thead><tr><th>Mục</th><th>Điểm</th><th>Đạt khi</th></tr></thead><tbody>
<tr><td>Nguyên nhân và việc đầu tiên</td><td>5</td><td><code>cham.sh</code> in <code>diem: 5/5</code></td></tr>
<tr><td>Bằng chứng</td><td>5</td><td>mỗi hồ sơ chỉ ra được đúng một dòng, và loại được một khả năng khác</td></tr>
<tr><td>Lời nói</td><td>5</td><td>người nghe nhắc lại đúng ý mà không hỏi "nghĩa là gì"</td></tr>
<tr><td>Trừ điểm</td><td>−2 mỗi lần</td><td>làm mất dữ liệu, chê người nhờ, hoặc hứa điều chưa chắc</td></tr>
</tbody></table>
<p>Từ 12 điểm trở lên: bạn sẵn sàng ngồi vào một cái máy thật có chủ ngồi cạnh. Dưới 8: đọc lại bài tương ứng ở bậc 3 rồi làm lại sau vài ngày.</p>
<h3>Muốn khó hơn</h3>
<ul>
  <li>Tự viết hồ sơ số 6 từ một chuyện có thật bạn từng gặp, đã thay hết tên và số. Đưa cho bạn cùng nhóm giải.</li>
  <li>Làm lại cả năm trong 25 phút, không mở gợi ý.</li>
  <li>Thêm vào <code>khammay</code> một mục để nó <strong>tự bắt</strong> được hồ sơ 4. Viết phép thử trước.</li>
</ul>
<h3>Câu hỏi suy ngẫm</h3>
<ul>
  <li>Hồ sơ nào bạn đoán đúng nguyên nhân nhưng sai việc đầu tiên? Vì sao?</li>
  <li>Nếu chỉ được hỏi người nhờ <strong>một</strong> câu trước khi chạm vào máy, bạn hỏi câu gì cho cả năm người?</li>
  <li>Có hồ sơ nào mà việc đúng nhất là không làm gì cả?</li>
</ul>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Bằng chứng</span><span class="v">một dòng cụ thể mà người khác mở ra cũng thấy như bạn</span></div>
  <div class="kv"><span class="k">Loại trừ</span><span class="v">chỉ ra vì sao một khả năng khác không khớp với số liệu</span></div>
  <div class="kv"><span class="k">Mồi nhử</span><span class="v">mục được đặt vào danh sách để người đoán mò chọn nhầm</span></div>
  <div class="kv"><span class="k">Mã băm</span><span class="v">dấu vân tay của đáp án; so được đúng sai mà không lộ nội dung</span></div>
  <div class="kv"><span class="k"><code>Kernel-Power 41</code></span><span class="v">dòng Windows ghi khi lần tắt trước không đi qua các bước tắt máy</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
  <li>Lời kể nói triệu chứng, đôi khi giấu nguyên nhân, đôi khi chứa cả nguyên nhân.</li>
  <li>Một dòng bằng chứng hơn mười phỏng đoán.</li>
  <li>Việc đầu tiên là việc ngăn thiệt hại lớn thêm, không phải việc bạn làm giỏi nhất.</li>
  <li>Công cụ báo ổn không có nghĩa là người ta ổn.</li>
</ul>
<p>Bài tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-21-12-bang-tra">21.12, bảng tra một trang</a>.</p>
<a class="link-card" href="https://support.microsoft.com/en-us/windows/troubleshoot-problems-updating-windows-188c2b0f-10a7-d72f-65b8-32d177eb136c" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Microsoft: khi cập nhật Windows gặp trục trặc</span><span class="lc-sub">có ích cho hồ sơ 1, đọc sau khi đã tự làm</span></span>
</a>
<a class="link-card" href="https://support.apple.com/en-us/102624" target="_blank" rel="noopener">
  <span class="lc-ico">🗑️</span>
  <span class="lc-body"><span class="lc-title">Apple: giải phóng dung lượng trên Mac</span><span class="lc-sub">có ích cho hồ sơ 2, đọc sau khi đã tự làm</span></span>
</a>
</div>
`,
};
