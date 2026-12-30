const REF = '?ref=%2Fcourses%2Fobject-storage%2Flearn&reflabel=Object%20Storage';
export default {
  title: 'Chapter 9 — Diagnosis cookbook|||Chương 9 — Sách công thức chẩn đoán',
  slug: 'os-ch9-chan-doan',
  description: 'Bốn bài chẩn đoán: 403 flowchart, checksum mismatch, latency spike, và signature debug.',
  sortOrder: 10,
  lessons: [

    {
      title: '9.1 — The 403 flowchart|||9.1 — Cây chẩn đoán 403',
      slug: 'os-9-1-common',
      type: 'VIDEO',
      description: 'S3-compatible services return 403 for at least six different reasons that look identical from the client. This flowchart names each one and how to distinguish.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.1</span>
<h2>The 403 flowchart</h2>
<p class="lead">A 403 from an S3-compatible service is the most misleading response in cloud storage. The status code says &quot;forbidden&quot;. The XML body sometimes names the exact reason. Six distinct problems produce the same 403; treating them as one problem sends you down the wrong path. This lesson maps each and gives you the two-second question to distinguish them.</p>

<h3>The six kinds of 403 you will actually see</h3>
<pre><code class="language-text">Code path                  What the body says               First check
─────────────────────────  ──────────────────────────────  ─────────────────
1a. Wrong signature        &quot;SignatureDoesNotMatch&quot;          Secret key, signed headers
1b. Clock off &gt; 15 min     &quot;RequestTimeTooSkewed&quot;           date -u against the server
2. Access key inactive     &quot;InvalidAccessKeyId&quot;             Token rotated / revoked
3. IAM policy denies       &quot;AccessDenied&quot;                    Bucket policy / IAM
4. Bucket policy blocks    &quot;AccessDenied&quot; + Deny statement  Bucket policy explicit deny
5. Presigned URL expired   &quot;Request has expired&quot;             URL age &gt; expiresIn
6. Presigned URL tampered  &quot;SignatureDoesNotMatch&quot;          Wrong bucket/key/method
</code></pre>

<p>The trick is that the XML body — buried inside a response the browser DevTools hides by default — carries the answer for four of the six. Read the body before doing anything else. If your fetch or SDK swallows it, add logging before you continue.</p>

<h3>The two-question triage</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Is the code &quot;SignatureDoesNotMatch&quot;, &quot;RequestTimeTooSkewed&quot; or &quot;InvalidAccessKeyId&quot;?</span><span class="lz-d">If yes, this is credentials/signature. Skip to Layer A below. Do not touch bucket policies. Do not restart anything. The client and the server disagree about who you are.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Is the code &quot;AccessDenied&quot; with no additional context?</span><span class="lz-d">If yes, the credentials are valid — the server knows who you are, and it is choosing to say no. This is Layer B: bucket policy, IAM, or presigned URL scope. Different rooms entirely.</span></div>
</div>

<h3>Layer A — signature/credentials debugging</h3>
<pre><code class="language-bash"># Body says &quot;SignatureDoesNotMatch&quot;, &quot;RequestTimeTooSkewed&quot; or
# &quot;InvalidAccessKeyId&quot;.
# The three top causes, in order of frequency:

# CAUSE 1: Clock skew &gt; 15 min
#   The client's local time and the server's disagree. AWS/R2 sign
#   requests with a UTC timestamp and reject anything more than
#   15 min off, with its OWN code: RequestTimeTooSkewed.
#   Common on a VM that just woke up or a CI runner whose clock
#   drifted. A wrong TIME ZONE alone does not cause it: SigV4
#   signs UTC. Containers share the host's clock.
#
# CHECK:
date -u
curl -sI https://xxx.r2.cloudflarestorage.com | grep -i date

# If the two are &gt; 15 minutes apart, that is the entire problem.
# Fix: sync NTP on the HOST (containers follow it).
sudo systemctl restart systemd-timesyncd  # or ntpd

# CAUSE 2: Region mismatch (S3 only)
#   SigV4 signs including the region name. If your endpoint is
#   us-east-1 but your client says us-west-2, the server answers
#   400 (not 403) AuthorizationHeaderMalformed and names the
#   region it expected. R2 uses region &quot;auto&quot;, so this is S3-only.
#
# CHECK: in code, what region did you pass to S3Client({region})?
#        Confirm it matches the bucket's actual region:
aws s3api get-bucket-location --bucket my-bucket

# CAUSE 3: Wrong or partial secret key
#   Sometimes the .env file has a truncated key (copy-paste ended
#   before the last char). Sometimes there's a stray space at the end.
#   Sometimes the key was rotated and the new one is not deployed yet.
#
# CHECK: print exactly what your app sees (not the whole key — first 4 chars).
node -e 'console.log(process.env.R2_SECRET_ACCESS_KEY?.slice(0,4), process.env.R2_SECRET_ACCESS_KEY?.length)'

# Real secret access keys are 40 chars for AWS, 64 chars for R2.
# Not 39. Not 41. Anything off-length is the whole story.
</code></pre>

<h3>Layer B — policy/authorization debugging</h3>
<pre><code class="language-bash"># Body says &quot;AccessDenied&quot; but the request signature was valid.
# The service accepted who you are and then refused what you asked to do.

# STEP 1: Confirm identity — who does the server think you are?
aws sts get-caller-identity   # AWS
# For R2 there's no equivalent, but the token has a name in
# Cloudflare dashboard -&gt; R2 -&gt; Manage R2 API Tokens.

# STEP 2: Simulate the exact action against the exact resource.
aws iam simulate-principal-policy \\
  --policy-source-arn arn:aws:iam::123456789:user/my-app \\
  --action-names s3:PutObject \\
  --resource-arns arn:aws:s3:::my-bucket/uploads/photo.jpg

# The output says EXACTLY which policy allowed or denied.
# On R2 you inspect the token's permission scope in the dashboard:
#   read, write, or admin, and which buckets it applies to.

# STEP 3: Check for explicit Deny in the bucket policy.
#   An IAM Allow does NOT override a bucket-policy explicit Deny.
aws s3api get-bucket-policy --bucket my-bucket \\
  | jq -r .Policy | jq .
</code></pre>

<h3>Layer C — presigned URL specific</h3>
<pre><code class="language-text">Body says &quot;Request has expired&quot;:
  The URL's X-Amz-Expires + X-Amz-Date is now in the past.
  Client fetched the URL long after your server generated it.
  Fix: increase expiresIn (up to 7 days), or refresh URL client-side.

Body says &quot;SignatureDoesNotMatch&quot; but this is a presigned URL:
  Something changed between generation and use.
  Look at X-Amz-SignedHeaders in the URL: ONLY the headers listed
  there are covered. Changing one of them, or the method, bucket
  or key, breaks the signature. A header that is NOT listed (the
  browser's Origin, or Content-Type when you did not sign it) does
  not break it: the server just accepts it. That is exactly why
  lesson 4.2 puts content-type in signableHeaders.
  Fix: send the same value for every signed header as the one
  passed to getSignedUrl() on the server.
</code></pre>

<h3>The one line of curl that answers 80% of 403s</h3>
<pre><code class="language-bash"># Take the exact request your app made and re-issue it with -v.
# The response body carries the answer for four of the six cases.

curl -v -X PUT \\
  -H 'Content-Type: image/jpeg' \\
  --data-binary @photo.jpg \\
  'https://xxx.r2.cloudflarestorage.com/my-bucket/uploads/photo.jpg?X-Amz-...'

# Read the body of the response, not just the status code.
# The XML looks like:
# &lt;?xml version=&quot;1.0&quot; encoding=&quot;UTF-8&quot;?&gt;
# &lt;Error&gt;
#   &lt;Code&gt;SignatureDoesNotMatch&lt;/Code&gt;
#   &lt;Message&gt;The request signature we calculated does not match...&lt;/Message&gt;
#   &lt;StringToSign&gt;AWS4-HMAC-SHA256\\n2026-08-24T...&lt;/StringToSign&gt;
#   &lt;CanonicalRequest&gt;PUT\\n/my-bucket/uploads/photo.jpg\\n...&lt;/CanonicalRequest&gt;
# &lt;/Error&gt;

# The StringToSign and CanonicalRequest are the server's view of
# what it signed. Compare byte-for-byte to what your SDK signed.
# The FIRST character that differs is the bug.
</code></pre>

<h3>The three &quot;not really 403&quot; near-misses</h3>
<pre><code class="language-text">1. 400 AuthorizationHeaderMalformed — a signature problem, too
   Wrong region comes back as 400, not 403. The body names the
   region the server expected. Read the body.

2. 200 with body claiming success but the object is not there
   This is not 403 but often mistaken for one. Do not &quot;wait
   100ms and retry&quot;: S3 has been strongly consistent for
   read-after-write since December 2020, and so is R2. Suspect
   the key or the bucket name instead (or a CDN-cached 404).

3. 404 NoSuchBucket masquerading as &quot;forbidden&quot;
   Some browsers show this in the console as &quot;access denied&quot;
   even though the response is 404. Read the body, not the
   browser UI.
</code></pre>

<div class="pitfall">
<p><strong>Trap — restarting the app when the fix is clock sync.</strong> Clock skew is the classic cause of 403s that hit one machine and not another, and no amount of restarting fixes it. Every container on the host has the same wrong time; every deploy from CI has the same wrong time. Check <code>date -u</code> against <code>curl -sI &lt;endpoint&gt; | grep -i date</code> before anything else on intermittent signature errors.</p>
</div>

<div class="pitfall">
<p><strong>Trap — treating the browser's console error as the response.</strong> Chrome's console often shows &quot;GET https://xxx failed with status 403&quot; while the actual XML body has &quot;Request has expired&quot;. The XML tells you the whole story; the console line is a summary. Always dig into the Network tab, click the failing request, view the Response body.</p>
</div>

<div class="callout">
<p><strong>One sentence.</strong> A 403 from an S3-compatible service is six different problems wearing the same status code, so the first move is to read the XML body (Code and Message fields); a &quot;SignatureDoesNotMatch&quot;, &quot;RequestTimeTooSkewed&quot; or &quot;InvalidAccessKeyId&quot; is Layer A (clock, region, secret), a plain &quot;AccessDenied&quot; is Layer B (IAM/policy), and a presigned-URL context is Layer C (expiry or header tampering) — three totally separate paths that look identical if you only read the status code.</p>
</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Reproduce Layer A: sign a GetObject with a deliberately wrong secret, send it, and read the XML body — expect <code>&lt;Code&gt;SignatureDoesNotMatch&lt;/Code&gt;</code>.</li>
<li>Reproduce the clock cause: skew your machine clock by 20 minutes, retry a valid request, and expect <code>&lt;Code&gt;RequestTimeTooSkewed&lt;/Code&gt;</code>.</li>
<li>Reproduce Layer C: generate a presigned URL with a 10-second expiry, wait, then GET it — read the expiry 403.</li>
<li>For each, write the XML <code>Code</code> and the layer (A clock/region/secret, B IAM/policy, C presign expiry/tamper); never fix a 403 before reading its body.</li>
</ol>
<p><strong>Done when:</strong> you have produced at least two distinct 403 XML bodies and labelled each with its layer and fix.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">403 (Forbidden)</span><span class="v">One status code hiding six distinct causes — read the body to tell them apart.</span></div>
  <div class="kv"><span class="k">SignatureDoesNotMatch</span><span class="v">Layer A: wrong secret, or a signed header, method or key changed.</span></div>
  <div class="kv"><span class="k">InvalidAccessKeyId</span><span class="v">Layer A: the access key id itself is unknown or disabled.</span></div>
  <div class="kv"><span class="k">AccessDenied</span><span class="v">Layer B: the credential is valid but policy forbids the action.</span></div>
  <div class="kv"><span class="k">Clock skew</span><span class="v">Machine clock more than ~15 min off: the server answers <code>RequestTimeTooSkewed</code>.</span></div>
  <div class="kv"><span class="k">Error XML body</span><span class="v">The <code>&lt;Code&gt;</code>/<code>&lt;Message&gt;</code> response — the first thing to read, not the status.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>A 403 is six problems in one status code — always read the XML <code>Code</code>/<code>Message</code> first.</li><li>Layer A (SignatureDoesNotMatch / RequestTimeTooSkewed / InvalidAccessKeyId) = clock, region, or secret; Layer B (AccessDenied) = IAM/policy; Layer C = presigned-URL expiry or tampering.</li><li>The three paths look identical from the status code alone — the body is what routes you.</li></ul>

<h3>Sources</h3>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">AWS — Signature Version 4 errors</span><span class="lc-sub">docs.aws.amazon.com/AmazonS3/latest/API/ErrorResponses.html — every error code and its meaning.</span></span></div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">R2 — Common errors</span><span class="lc-sub">developers.cloudflare.com/r2/api/s3/api — R2 error mapping vs AWS.</span></span></div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">AWS — IAM simulate-principal-policy</span><span class="lc-sub">docs.aws.amazon.com/cli/latest/reference/iam/simulate-principal-policy.html — the &quot;why did this deny&quot; tool.</span></span></div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.1</span>
<h2>Cây chẩn đoán 403</h2>
<p class="lead">403 từ service S3-compatible là response gây nhầm lẫn nhất trong cloud storage. Status code nói &quot;forbidden&quot;. Body XML đôi khi nêu lý do chính xác. Sáu vấn đề riêng biệt sinh cùng 403; xử chúng như một vấn đề đưa bạn xuống path sai. Bài này map mỗi cái và cho câu hỏi hai giây để phân biệt.</p>

<h3>Sáu loại 403 bạn sẽ thấy thật</h3>
<pre><code class="language-text">Path code                  Body nói gì                     Check đầu
─────────────────────────  ──────────────────────────────  ─────────────────
1a. Signature sai          &quot;SignatureDoesNotMatch&quot;          Secret key, header đã ký
1b. Đồng hồ lệch &gt; 15 phút &quot;RequestTimeTooSkewed&quot;           date -u so với server
2. Access key inactive     &quot;InvalidAccessKeyId&quot;             Token xoay / revoke
3. IAM policy deny         &quot;AccessDenied&quot;                    Bucket policy / IAM
4. Bucket policy block     &quot;AccessDenied&quot; + Deny statement  Deny explicit bucket policy
5. Presigned URL hết hạn   &quot;Request has expired&quot;             Tuổi URL &gt; expiresIn
6. Presigned URL bị đổi    &quot;SignatureDoesNotMatch&quot;          Bucket/key/method sai
</code></pre>

<p>Mẹo là body XML — chôn trong response mà DevTools browser giấu mặc định — mang câu trả lời cho bốn trong sáu. Đọc body trước khi làm gì khác. Nếu fetch hoặc SDK nuốt nó, thêm log trước khi tiếp.</p>

<h3>Triage hai câu hỏi</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Code là &quot;SignatureDoesNotMatch&quot;, &quot;RequestTimeTooSkewed&quot; hay &quot;InvalidAccessKeyId&quot;?</span><span class="lz-d">Nếu có, đây là credentials/signature. Nhảy tới Lớp A dưới. Đừng đụng bucket policy. Đừng restart gì. Client và server bất đồng về bạn là ai.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Code là &quot;AccessDenied&quot; không có context thêm?</span><span class="lz-d">Nếu có, credentials hợp lệ — server biết bạn là ai, và đang chọn nói không. Đây là Lớp B: bucket policy, IAM, hoặc scope presigned URL. Phòng hoàn toàn khác.</span></div>
</div>

<h3>Lớp A — debug signature/credentials</h3>
<pre><code class="language-bash"># Body nói &quot;SignatureDoesNotMatch&quot;, &quot;RequestTimeTooSkewed&quot; hoặc
# &quot;InvalidAccessKeyId&quot;.
# Ba nguyên nhân top, theo tần suất:

# NGUYÊN 1: Clock skew &gt; 15 phút
#   Local time client và server bất đồng. AWS/R2 sign
#   request với timestamp UTC và reject bất cứ gì lệch hơn
#   15 phút, bằng một mã RIÊNG: RequestTimeTooSkewed.
#   Hay gặp ở máy ảo vừa thức dậy hoặc CI runner trôi đồng hồ.
#   Chỉ sai MÚI GIỜ thì không gây lỗi này: SigV4 ký theo giờ UTC.
#   Container dùng chung đồng hồ của máy chủ.
#
# CHECK:
date -u
curl -sI https://xxx.r2.cloudflarestorage.com | grep -i date

# Nếu hai cách &gt; 15 phút, đó là toàn vấn đề.
# Vá: sync NTP trên MÁY CHỦ (container ăn theo).
sudo systemctl restart systemd-timesyncd  # hoặc ntpd

# NGUYÊN 2: Region mismatch (S3 only)
#   SigV4 sign include tên region. Nếu endpoint là
#   us-east-1 nhưng client nói us-west-2, server trả 400 (không
#   phải 403) AuthorizationHeaderMalformed và ghi rõ region nó
#   chờ. R2 dùng region &quot;auto&quot;, nên đây là S3-only.
#
# CHECK: trong code, region nào bạn pass vào S3Client({region})?
#        Xác nhận match region thật của bucket:
aws s3api get-bucket-location --bucket my-bucket

# NGUYÊN 3: Secret key sai hoặc partial
#   Đôi khi file .env có key bị cắt (copy-paste kết thúc
#   trước ký tự cuối). Đôi khi có space rơi ở cuối.
#   Đôi khi key được xoay và cái mới chưa deploy.
#
# CHECK: in chính xác cái app thấy (không phải toàn key — 4 ký tự đầu).
node -e 'console.log(process.env.R2_SECRET_ACCESS_KEY?.slice(0,4), process.env.R2_SECRET_ACCESS_KEY?.length)'

# Secret access key thật là 40 ký tự cho AWS, 64 ký tự cho R2.
# Không phải 39. Không phải 41. Bất kỳ off-length nào là toàn câu chuyện.
</code></pre>

<h3>Lớp B — debug policy/authorization</h3>
<pre><code class="language-bash"># Body nói &quot;AccessDenied&quot; nhưng signature request hợp lệ.
# Service accept bạn là ai và rồi từ chối cái bạn xin làm.

# BƯỚC 1: Xác nhận identity — server nghĩ bạn là ai?
aws sts get-caller-identity   # AWS
# Cho R2 không có tương đương, nhưng token có tên trong
# dashboard Cloudflare -&gt; R2 -&gt; Manage R2 API Tokens.

# BƯỚC 2: Simulate action chính xác lên resource chính xác.
aws iam simulate-principal-policy \\
  --policy-source-arn arn:aws:iam::123456789:user/my-app \\
  --action-names s3:PutObject \\
  --resource-arns arn:aws:s3:::my-bucket/uploads/photo.jpg

# Output nói CHÍNH XÁC policy nào allow hoặc deny.
# Trên R2 bạn inspect scope permission của token trong dashboard:
#   read, write, hoặc admin, và bucket nào áp dụng.

# BƯỚC 3: Check Deny explicit trong bucket policy.
#   IAM Allow KHÔNG override bucket-policy Deny explicit.
aws s3api get-bucket-policy --bucket my-bucket \\
  | jq -r .Policy | jq .
</code></pre>

<h3>Lớp C — riêng presigned URL</h3>
<pre><code class="language-text">Body nói &quot;Request has expired&quot;:
  X-Amz-Expires + X-Amz-Date của URL giờ ở quá khứ.
  Client fetch URL lâu sau khi server sinh.
  Vá: tăng expiresIn (tới 7 ngày), hoặc refresh URL client-side.

Body nói &quot;SignatureDoesNotMatch&quot; nhưng đây là presigned URL:
  Có gì đó thay đổi giữa sinh và dùng.
  Nhìn X-Amz-SignedHeaders trong URL: CHỈ header liệt kê ở đó
  được chữ ký bảo vệ. Đổi một trong số đó, hoặc đổi method,
  bucket, key, là chữ ký hỏng. Header KHÔNG nằm trong danh sách
  (Origin của browser, hay Content-Type khi bạn không ký nó) thì
  không làm hỏng: server cứ nhận. Chính vì thế bài 4.2 đưa
  content-type vào signableHeaders.
  Vá: với mỗi header đã ký, client gửi đúng giá trị đã đưa vào
  getSignedUrl() trên server.
</code></pre>

<h3>Một dòng curl trả lời 80% 403</h3>
<pre><code class="language-bash"># Lấy request chính xác app đã làm và re-issue với -v.
# Body response mang câu trả lời cho bốn trong sáu case.

curl -v -X PUT \\
  -H 'Content-Type: image/jpeg' \\
  --data-binary @photo.jpg \\
  'https://xxx.r2.cloudflarestorage.com/my-bucket/uploads/photo.jpg?X-Amz-...'

# Đọc body response, không chỉ status code.
# XML trông như:
# &lt;?xml version=&quot;1.0&quot; encoding=&quot;UTF-8&quot;?&gt;
# &lt;Error&gt;
#   &lt;Code&gt;SignatureDoesNotMatch&lt;/Code&gt;
#   &lt;Message&gt;The request signature we calculated does not match...&lt;/Message&gt;
#   &lt;StringToSign&gt;AWS4-HMAC-SHA256\\n2026-08-24T...&lt;/StringToSign&gt;
#   &lt;CanonicalRequest&gt;PUT\\n/my-bucket/uploads/photo.jpg\\n...&lt;/CanonicalRequest&gt;
# &lt;/Error&gt;

# StringToSign và CanonicalRequest là view của server về
# cái nó đã sign. So byte-for-byte với cái SDK bạn sign.
# Ký tự ĐẦU tiên khác là bug.
</code></pre>

<h3>Ba &quot;không thực sự 403&quot; suýt trúng</h3>
<pre><code class="language-text">1. 400 AuthorizationHeaderMalformed — cũng là lỗi chữ ký
   Sai region thì nhận 400 chứ không phải 403. Body ghi rõ
   region mà server chờ. Đọc body.

2. 200 với body claim success nhưng object không có
   Đây không phải 403 nhưng thường nhầm là. Đừng &quot;chờ 100ms
   rồi thử lại&quot;: S3 đã nhất quán mạnh khi đọc sau ghi từ tháng
   12/2020, R2 cũng vậy. Hãy nghi key hoặc tên bucket sai (hoặc
   CDN đang giữ một cái 404).

3. 404 NoSuchBucket giả trang &quot;forbidden&quot;
   Một số browser hiện cái này trong console là &quot;access denied&quot;
   dù response là 404. Đọc body, không phải UI browser.
</code></pre>

<div class="pitfall">
<p><strong>Bẫy — restart app khi vá là sync clock.</strong> Clock skew là nguyên nhân kinh điển của kiểu 403 chỉ xảy ra trên một máy mà không trên máy khác, và không lượng restart nào vá được. Mọi container trên host có cùng time sai; mọi deploy từ CI có cùng time sai. Check <code>date -u</code> so với <code>curl -sI &lt;endpoint&gt; | grep -i date</code> trước bất cứ gì khác trên error signature intermittent.</p>
</div>

<div class="pitfall">
<p><strong>Bẫy — coi error console browser như response.</strong> Console Chrome thường hiện &quot;GET https://xxx failed with status 403&quot; trong khi body XML thật có &quot;Request has expired&quot;. XML nói toàn câu chuyện; dòng console là summary. Luôn đào vào tab Network, click request fail, xem Response body.</p>
</div>

<div class="callout">
<p><strong>Một câu.</strong> 403 từ service S3-compatible là sáu vấn đề khác nhau mặc cùng status code, nên move đầu là đọc body XML (field Code và Message); &quot;SignatureDoesNotMatch&quot;, &quot;RequestTimeTooSkewed&quot; hoặc &quot;InvalidAccessKeyId&quot; là Lớp A (clock, region, secret), &quot;AccessDenied&quot; trần là Lớp B (IAM/policy), và context presigned-URL là Lớp C (hết hạn hoặc header bị đổi) — ba path hoàn toàn riêng biệt trông giống hệt nếu chỉ đọc status code.</p>
</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tái hiện Lớp A: ký một GetObject với secret cố tình sai, gửi đi, rồi đọc body XML — chờ <code>&lt;Code&gt;SignatureDoesNotMatch&lt;/Code&gt;</code>.</li>
<li>Tái hiện nguyên nhân clock: lệch đồng hồ máy 20 phút, thử lại một request hợp lệ, và chờ <code>&lt;Code&gt;RequestTimeTooSkewed&lt;/Code&gt;</code>.</li>
<li>Tái hiện Lớp C: sinh một presigned URL hết hạn sau 10 giây, chờ qua, rồi GET nó — đọc 403 do hết hạn.</li>
<li>Với mỗi cái, ghi <code>Code</code> XML và lớp (A clock/region/secret, B IAM/policy, C presign hết hạn/bị đổi); đừng bao giờ vá 403 trước khi đọc body.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn tạo được ít nhất hai body XML 403 khác nhau và gán nhãn lớp + cách vá cho mỗi cái.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">403 (Forbidden)</span><span class="v">Một status code che sáu nguyên nhân khác nhau — đọc body để phân biệt.</span></div>
  <div class="kv"><span class="k">SignatureDoesNotMatch</span><span class="v">Lớp A: sai secret, hoặc header đã ký, method, key bị đổi.</span></div>
  <div class="kv"><span class="k">InvalidAccessKeyId</span><span class="v">Lớp A: access key id không tồn tại hoặc bị vô hiệu.</span></div>
  <div class="kv"><span class="k">AccessDenied</span><span class="v">Lớp B: credential hợp lệ nhưng policy cấm hành động đó.</span></div>
  <div class="kv"><span class="k">Clock skew</span><span class="v">Đồng hồ máy lệch hơn ~15 phút: server trả <code>RequestTimeTooSkewed</code>.</span></div>
  <div class="kv"><span class="k">Body XML lỗi</span><span class="v">Response <code>&lt;Code&gt;</code>/<code>&lt;Message&gt;</code> — thứ đọc đầu tiên, không phải status.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>403 là sáu vấn đề trong một status code — luôn đọc <code>Code</code>/<code>Message</code> XML trước.</li><li>Lớp A (SignatureDoesNotMatch / RequestTimeTooSkewed / InvalidAccessKeyId) = clock, region hoặc secret; Lớp B (AccessDenied) = IAM/policy; Lớp C = presigned-URL hết hạn hoặc bị đổi.</li><li>Ba path trông giống hệt nếu chỉ nhìn status code — body mới là thứ dẫn đường.</li></ul>

<h3>Nguồn</h3>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">AWS — Signature Version 4 errors</span><span class="lc-sub">docs.aws.amazon.com/AmazonS3/latest/API/ErrorResponses.html — mọi error code và ý nghĩa.</span></span></div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">R2 — Common errors</span><span class="lc-sub">developers.cloudflare.com/r2/api/s3/api — map error R2 vs AWS.</span></span></div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">AWS — IAM simulate-principal-policy</span><span class="lc-sub">docs.aws.amazon.com/cli/latest/reference/iam/simulate-principal-policy.html — tool &quot;vì sao deny&quot;.</span></span></div>
</div>
`,
    },


    {
      title: '9.2 — Latency spikes and where they come from|||9.2 — Spike latency và chúng đến từ đâu',
      slug: 'os-9-2-latency',
      type: 'VIDEO',
      description: 'A GET that used to take 40ms now takes 4 seconds intermittently. The five actual causes of storage latency spikes and how to distinguish them without a full APM.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.2</span>
<h2>Latency spikes and where they come from</h2>
<p class="lead">Storage latency is bimodal — 99% of GETs come back in tens of milliseconds and a small tail takes seconds. When the tail grows, the cause is almost never &quot;the bucket is slow&quot;; it is one of five specific things happening between your process and the object. Naming which one is what separates a five-minute fix from a three-hour investigation.</p>

<h3>Where the milliseconds actually go</h3>
<pre><code class="language-text">A healthy R2 GET from a VPS in the same region:

  DNS resolve             1-5 ms   (cached after first request)
  TCP handshake           5-15 ms
  TLS handshake          20-40 ms
  Signature calc          1-3 ms   (in client SDK, CPU-bound)
  HTTP request send       1-5 ms
  Server processing      10-40 ms  (R2 finds the object)
  Bytes downloaded       depends   (1 MB @ 100 Mbps = 80 ms)
  ─────────────────────  ─────────
  TOTAL small object     40-100 ms

Reuse the same TCP+TLS connection (SDK keep-alive):
  All of the above except server processing + bytes = 0 ms
  A hot connection GET is ~20-50 ms end-to-end.
</code></pre>

<p>Anything not in that envelope is a diagnosis problem. A 4-second GET is not &quot;40 ms × 100&quot;, it is one specific step ballooning by 100×. Find which step.</p>

<h3>The five real causes</h3>
<pre><code class="language-text">Cause                      Symptom                       Distinguishing test
────────────────────────  ────────────────────────────  ─────────────────────
1. Cold connection reuse    Every new instance slow       Warm one connection,
                            for first 3-5 requests,       measure 2nd request
                            then fast.                    latency.
                            
2. TLS handshake burden     First request per host slow,  Compare curl -w with
                            all subsequent fast.          --resolve to reuse
                                                          same session.
                                                          
3. Overloaded local net     Latency correlates with       Ping the endpoint
                            local CPU / network usage.    while the app is
                                                          slow. Local RTT
                                                          would spike too.
                                                          
4. Bucket prefix hot        Small subset of keys slow,    Try a totally
                            others fine. Grows with load. different prefix; if
                                                          fast, prefix is the
                                                          bottleneck.
                                                          
5. Genuine service issue    All keys, all clients, all    Check status page.
                            regions slow simultaneously.  Very rare on R2/S3.
</code></pre>

<p>Cause 1 is by far the most common one people miss. A serverless function or short-lived worker creates a fresh S3 client, does one GET, exits — every invocation pays the full connection setup cost. Reuse the client, and 40 ms becomes 5 ms.</p>

<h3>The one-line SDK fix for cause 1</h3>
<pre><code class="language-javascript">// BAD — new client per request
export async function handler(event) {
  const s3 = new S3Client({ region: 'auto', endpoint: process.env.R2_ENDPOINT })
  const res = await s3.send(new GetObjectCommand({ Bucket: 'x', Key: 'y' }))
  return res
}

// GOOD — module-scope client, reused across all invocations of a warm instance
const s3 = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: { /*...*/ },
  // Node.js 18+ default HTTP handler already reuses connections.
  // If you customized the handler, ensure keepAlive: true.
  requestHandler: new NodeHttpHandler({
    connectionTimeout: 3_000,
    socketTimeout: 30_000,
    httpAgent: new http.Agent({ keepAlive: true, maxSockets: 50 }),
    httpsAgent: new https.Agent({ keepAlive: true, maxSockets: 50 }),
  }),
})

export async function handler(event) {
  const res = await s3.send(new GetObjectCommand({ Bucket: 'x', Key: 'y' }))
  return res
}
</code></pre>

<h3>The measurement that isolates the step</h3>
<pre><code class="language-bash"># curl -w prints per-step timing. Run 10 times, watch for outliers.
for i in {1..10}; do
  curl -s -o /dev/null -w \\
    'connect=%{time_connect}s tls=%{time_appconnect}s ttfb=%{time_starttransfer}s total=%{time_total}s\\n' \\
    'https://xxx.r2.cloudflarestorage.com/my-bucket/photo.jpg?X-Amz-...'
done
</code></pre>
<div class="out">
<pre><code class="language-text">connect=0.030s tls=0.087s ttfb=0.121s total=0.135s
connect=0.028s tls=0.083s ttfb=0.118s total=0.132s
connect=0.031s tls=0.089s ttfb=3.847s total=3.892s   ← THIS one
connect=0.029s tls=0.084s ttfb=0.119s total=0.133s
connect=0.029s tls=0.085s ttfb=0.120s total=0.134s
connect=0.030s tls=0.086s ttfb=0.117s total=0.132s

The fields are CUMULATIVE, all measured from the start: the TLS
handshake itself took tls - connect, the wait for the server took
ttfb - tls. Subtract neighbours before you blame a step.

Reading:
  connect stayed at ~30ms — not a network issue
  tls stayed at ~85ms (~55ms of it is the handshake) — not a TLS issue
  ttfb ballooned on request 3 — the SERVER took 3.7s on that
    particular object, i.e. the storage layer, not the client
    and not the network.
    
That is Cause 4 or 5 — a hot key, or a genuine transient service
blip. If it happens on the same key repeatedly, prefix. If it
scatters across keys, service — check the status page.
</code></pre>
</div>

<h3>Cause 4 — hot prefix (S3-specific, mostly)</h3>
<pre><code class="language-text">S3 auto-scales request capacity per prefix. When traffic to a
single prefix (say /uploads/) suddenly ramps 10×, S3 briefly
throttles until it finishes splitting. During that window
requests to that prefix take 500ms-5s each.

R2 is architected differently — no per-prefix scaling, so this
cause is much less common on R2. But if your R2 latency is
bad on a specific key range and fine elsewhere, the same fix
applies: SPREAD YOUR PREFIXES.

Before:  uploads/user-42/photo-001.jpg  ← all writes share &quot;uploads/&quot;
After:   YYYY-MM-DD/user-42/photo-001.jpg  ← writes spread by date

The classical trick on S3 was to hash-prefix keys:
  &#96;\${sha256(key).slice(0,4)}/\${key}&#96;
  4 hex chars = 65,536 buckets of parallelism
  
S3 has since added auto-scaling that makes this less necessary.
R2 does not need it at all.
</code></pre>

<h3>The trickiest one — variable-sized latency because of range reads</h3>
<pre><code class="language-text">If your app reads with the Range header (playing a video, streaming
a file), each range is its own GET. Latency scales with number of
ranges, not total bytes. Some players make hundreds of tiny range
requests for a single video.

DevTools -&gt; Network -&gt; filter to media -&gt; look for the video URL
appearing 100+ times. If it is, either:
  (a) increase the player's chunk size (default is often 32 KB), or
  (b) put a CDN in front so range reads are served from cache
      instead of round-tripping to R2.
</code></pre>

<div class="pitfall">
<p><strong>Trap — blaming the storage service for lambda cold-start latency.</strong> A lambda that has been idle 5 minutes takes 200-800 ms to start, plus ~40 ms to reach R2 for its first GET. The user sees &quot;1 second before the response&quot; and files a bug against your storage. The fix is provisioned concurrency on the function, not anything about the bucket.</p>
</div>

<div class="pitfall">
<p><strong>Trap — assuming the SDK reuses connections by default.</strong> The AWS JS SDK v3 does, but the v2 SDK did NOT unless you configured <code>httpOptions.agent</code> with <code>keepAlive: true</code>. Many legacy codebases still run v2. If you see &quot;first request slow, second fast&quot; and you're on v2, that is the fix.</p>
</div>

<div class="callout">
<p><strong>One sentence.</strong> Storage latency spikes are almost always one of five specific causes (cold connection, first-TLS-handshake, local network, hot prefix, genuine service blip), each with a distinguishing measurement — run <code>curl -w</code> ten times to see whether TCP/TLS/TTFB is the ballooning number, then match to cause: if <code>connect</code>+<code>tls</code> spike it is connection setup (fix: keep-alive), if <code>ttfb</code> spikes intermittently on the same key it is prefix (fix: spread keys), and if it spikes across every request from every client it is the service (fix: wait, or file support).</p>
</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>curl -o /dev/null -s -w "connect=%{time_connect} tls=%{time_appconnect} ttfb=%{time_starttransfer}\\n" &lt;object-url&gt;</code> ten times against one object.</li>
<li>Read which field balloons: <code>connect</code>+<code>tls</code> spiking means connection setup; <code>ttfb</code> spiking on the same key means a hot prefix or a service blip.</li>
<li>Re-use one SDK client / enable keep-alive and re-measure — a fixed <code>connect</code>+<code>tls</code> should now be near zero on later requests.</li>
<li>Use <code>curl -I</code> (HeadObject) to tell a stale CDN cache (200 with an old <code>Last-Modified</code> and <code>cf-cache-status: HIT</code>) from a missing object (404).</li>
</ol>
<p><strong>Done when:</strong> you can point to the ballooning timing field, name the matching cause, and distinguish a stale cache HIT from a 404.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">TTFB</span><span class="v">Time to first byte — the server/prefix part of latency (<code>time_starttransfer</code>).</span></div>
  <div class="kv"><span class="k">time_connect</span><span class="v">TCP handshake time; spikes point at connection setup, not the object.</span></div>
  <div class="kv"><span class="k">time_appconnect</span><span class="v">TLS handshake time; paid once per new connection.</span></div>
  <div class="kv"><span class="k">Keep-alive</span><span class="v">Re-using a connection so TCP+TLS cost is paid once, not per request.</span></div>
  <div class="kv"><span class="k">Hot prefix</span><span class="v">Many keys sharing one prefix, serialised on one partition — raises TTFB.</span></div>
  <div class="kv"><span class="k">cf-cache-status</span><span class="v">Cloudflare header: HIT/MISS/EXPIRED — tells cache state from origin state.</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>Latency spikes are one of five causes; <code>curl -w</code> ten times shows which timing field balloons.</li><li><code>connect</code>+<code>tls</code> spiking = connection setup, fixed by keep-alive / client reuse.</li><li><code>ttfb</code> on one key = hot prefix (spread keys); across all clients = a service blip (wait or file support); <code>curl -I</code> separates a stale cache HIT from a 404.</li></ul>

<h3>Where the milliseconds in one request go</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">DNS and TLS, once per connection</span><span class="lz-d">Tens to hundreds of milliseconds, and entirely avoidable — a reused connection pays it zero times after the first.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">The round trip to the region</span><span class="lz-d">Physics. A bucket in another continent costs 150 ms before the object is even found; the fix is a closer bucket or a CDN, not a faster SDK.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Time to first byte at the storage layer</span><span class="lz-d">Where a hot prefix shows up: requests serialising behind each other on one partition, mostly an S3 concern.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Then the transfer itself</span><span class="lz-d">Proportional to size and bandwidth. If this dominates, the answer is a smaller object or a range request, not tuning anything above.</span></div>
</div>
<div class="pitfall">
<p><strong>Trap — a new SDK client per request, paying the TLS handshake every time.</strong> Constructing <code>new S3Client()</code> inside a handler is tidy code and creates a fresh connection pool that is discarded after one use — so every request pays DNS plus a TLS handshake before it does any work. The measurement in this lesson is the one-line fix: hoist the client to module scope and the per-request latency drops by the whole handshake. It is invisible in a unit test, where one request runs, and it is the dominant cost under load, where thousands do. Any client with a connection pool belongs at module scope, created once.</p>
</div>
<h3>Sources</h3>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">AWS — S3 request rate performance</span><span class="lc-sub">docs.aws.amazon.com/AmazonS3/latest/userguide/optimizing-performance.html — prefix scaling behavior.</span></span></div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">AWS SDK v3 — reusing connections</span><span class="lc-sub">docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/node-reusing-connections.html — the keep-alive story on JS SDK.</span></span></div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">R2 status page</span><span class="lc-sub">cloudflarestatus.com — filter by R2 for the &quot;is it just me&quot; check.</span></span></div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">MDN — Range requests</span><span class="lc-sub">developer.mozilla.org/en-US/docs/Web/HTTP/Range_requests — why players fire many small GETs.</span></span></div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.2</span>
<h2>Spike latency và chúng đến từ đâu</h2>
<p class="lead">Latency storage bimodal — 99% GET về trong chục mili giây và tail nhỏ mất giây. Khi tail phình, nguyên nhân gần như không bao giờ &quot;bucket chậm&quot;; đó là một trong năm thứ cụ thể xảy ra giữa process và object. Đặt tên cái nào là khác biệt giữa vá năm phút và điều tra ba giờ.</p>

<h3>Mili giây thực sự đi đâu</h3>
<pre><code class="language-text">GET R2 khỏe từ VPS cùng region:

  DNS resolve             1-5 ms   (cache sau request đầu)
  TCP handshake           5-15 ms
  TLS handshake          20-40 ms
  Tính signature          1-3 ms   (trong client SDK, CPU-bound)
  Gửi HTTP request        1-5 ms
  Server xử              10-40 ms  (R2 tìm object)
  Byte download          tuỳ       (1 MB @ 100 Mbps = 80 ms)
  ─────────────────────  ─────────
  TỔNG object nhỏ        40-100 ms

Reuse cùng TCP+TLS connection (SDK keep-alive):
  Tất trên trừ server xử + byte = 0 ms
  GET connection nóng ~20-50 ms end-to-end.
</code></pre>

<p>Bất cứ gì không trong bao đó là vấn đề chẩn đoán. GET 4-giây không phải &quot;40 ms × 100&quot;, mà một bước cụ thể phình 100×. Tìm bước nào.</p>

<h3>Năm nguyên nhân thật</h3>
<pre><code class="language-text">Nguyên nhân                Triệu chứng                   Test phân biệt
────────────────────────  ────────────────────────────  ─────────────────────
1. Reuse connection cold    Mọi instance mới chậm         Nóng một connection,
                            3-5 request đầu, rồi nhanh.   đo latency request 2.
                            
2. Gánh handshake TLS       Request đầu per host chậm,    So curl -w với
                            mọi subsequent nhanh.         --resolve reuse
                                                          cùng session.
                                                          
3. Mạng local quá tải       Latency correlate CPU/network Ping endpoint khi
                            local.                        app chậm. RTT local
                                                          spike nữa.
                                                          
4. Prefix bucket hot        Subset key nhỏ chậm, khác     Thử prefix hoàn toàn
                            ổn. Tăng với load.            khác; nếu nhanh, prefix
                                                          là bottleneck.
                                                          
5. Service issue thật       Mọi key, mọi client, mọi      Check status page.
                            region chậm cùng lúc.         Rất hiếm trên R2/S3.
</code></pre>

<p>Nguyên nhân 1 là phổ biến nhất mọi người bỏ. Function serverless hoặc worker ngắn-đời tạo S3 client fresh, làm một GET, exit — mỗi invocation trả full cost setup connection. Reuse client, và 40 ms thành 5 ms.</p>

<h3>Vá SDK một dòng cho nguyên nhân 1</h3>
<pre><code class="language-javascript">// TỆ — client mới per request
export async function handler(event) {
  const s3 = new S3Client({ region: 'auto', endpoint: process.env.R2_ENDPOINT })
  const res = await s3.send(new GetObjectCommand({ Bucket: 'x', Key: 'y' }))
  return res
}

// TỐT — client scope module, reuse qua mọi invocation instance warm
const s3 = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: { /*...*/ },
  // Node.js 18+ HTTP handler mặc định đã reuse connection.
  // Nếu customize handler, đảm keepAlive: true.
  requestHandler: new NodeHttpHandler({
    connectionTimeout: 3_000,
    socketTimeout: 30_000,
    httpAgent: new http.Agent({ keepAlive: true, maxSockets: 50 }),
    httpsAgent: new https.Agent({ keepAlive: true, maxSockets: 50 }),
  }),
})

export async function handler(event) {
  const res = await s3.send(new GetObjectCommand({ Bucket: 'x', Key: 'y' }))
  return res
}
</code></pre>

<h3>Đo isolate bước</h3>
<pre><code class="language-bash"># curl -w in timing per-step. Chạy 10 lần, xem outlier.
for i in {1..10}; do
  curl -s -o /dev/null -w \\
    'connect=%{time_connect}s tls=%{time_appconnect}s ttfb=%{time_starttransfer}s total=%{time_total}s\\n' \\
    'https://xxx.r2.cloudflarestorage.com/my-bucket/photo.jpg?X-Amz-...'
done
</code></pre>
<div class="out">
<pre><code class="language-text">connect=0.030s tls=0.087s ttfb=0.121s total=0.135s
connect=0.028s tls=0.083s ttfb=0.118s total=0.132s
connect=0.031s tls=0.089s ttfb=3.847s total=3.892s   ← CÁI này
connect=0.029s tls=0.084s ttfb=0.119s total=0.133s
connect=0.029s tls=0.085s ttfb=0.120s total=0.134s
connect=0.030s tls=0.086s ttfb=0.117s total=0.132s

Các trường này CỘNG DỒN, đều tính từ lúc bắt đầu: riêng bắt tay
TLS là tls - connect, riêng chờ server là ttfb - tls. Lấy hiệu hai
trường liền nhau rồi mới kết luận bước nào phình.

Đọc:
  connect giữ ~30ms — không vấn đề network
  tls giữ ~85ms (riêng bắt tay ~55ms) — không vấn đề TLS
  ttfb phình ở request 3 — SERVER mất 3.7s trên object
    cụ thể đó, tức là lớp storage, không phải client
    và không phải network.
    
Đó là Nguyên nhân 4 hoặc 5 — key hot, hoặc blip service
transient thật. Nếu xảy trên cùng key lặp, prefix. Nếu
scatter qua key, service — check status page.
</code></pre>
</div>

<h3>Nguyên nhân 4 — prefix hot (chủ yếu S3)</h3>
<pre><code class="language-text">S3 auto-scale capacity request per prefix. Khi traffic tới
một prefix (vd /uploads/) đột ngột ramp 10×, S3 tạm throttle
tới khi xong split. Trong window đó request tới prefix đó
mất 500ms-5s mỗi cái.

R2 architect khác — không scaling per-prefix, nên nguyên nhân
này ít phổ biến hơn nhiều trên R2. Nhưng nếu latency R2 tệ
trên một range key cụ thể và ổn khác, cùng vá áp dụng:
TRẢI PREFIX.

Trước:   uploads/user-42/photo-001.jpg  ← mọi write share &quot;uploads/&quot;
Sau:     YYYY-MM-DD/user-42/photo-001.jpg  ← write trải theo ngày

Trick kinh điển trên S3 là hash-prefix key:
  &#96;\${sha256(key).slice(0,4)}/\${key}&#96;
  4 hex char = 65,536 bucket parallelism
  
S3 từ đó đã thêm auto-scaling làm cái này ít cần thiết hơn.
R2 không cần gì cả.
</code></pre>

<h3>Cái tricky nhất — latency size biến vì range read</h3>
<pre><code class="language-text">Nếu app đọc với header Range (play video, stream file), mỗi
range là GET riêng. Latency scale với số range, không phải
tổng byte. Một số player làm hàng trăm request range tí xíu
cho một video.

DevTools -&gt; Network -&gt; filter media -&gt; xem URL video
xuất hiện 100+ lần. Nếu có, hoặc:
  (a) tăng chunk size player (mặc định thường 32 KB), hoặc
  (b) đặt CDN trước để range read phục vụ từ cache
      thay round-trip R2.
</code></pre>

<div class="pitfall">
<p><strong>Bẫy — đổ lỗi service storage cho latency lambda cold-start.</strong> Lambda idle 5 phút mất 200-800 ms start, plus ~40 ms đến R2 cho GET đầu. User thấy &quot;1 giây trước response&quot; và mở bug lên storage. Vá là provisioned concurrency trên function, không phải gì về bucket.</p>
</div>

<div class="pitfall">
<p><strong>Bẫy — giả định SDK reuse connection mặc định.</strong> AWS JS SDK v3 có, nhưng SDK v2 KHÔNG trừ khi bạn config <code>httpOptions.agent</code> với <code>keepAlive: true</code>. Nhiều codebase legacy vẫn chạy v2. Nếu thấy &quot;request đầu chậm, thứ hai nhanh&quot; và ở v2, đó là vá.</p>
</div>

<div class="callout">
<p><strong>Một câu.</strong> Spike latency storage gần như luôn là một trong năm nguyên nhân cụ thể (connection cold, handshake TLS đầu, mạng local, prefix hot, blip service thật), mỗi cái với đo phân biệt — chạy <code>curl -w</code> mười lần để xem TCP/TLS/TTFB là số phình, rồi match nguyên nhân: nếu <code>connect</code>+<code>tls</code> spike là setup connection (vá: keep-alive), nếu <code>ttfb</code> spike intermittent trên cùng key là prefix (vá: trải key), và nếu spike qua mọi request từ mọi client là service (vá: chờ, hoặc mở support).</p>
</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>curl -o /dev/null -s -w "connect=%{time_connect} tls=%{time_appconnect} ttfb=%{time_starttransfer}\\n" &lt;object-url&gt;</code> mười lần trên một object.</li>
<li>Đọc field nào phình: <code>connect</code>+<code>tls</code> phình = setup connection; <code>ttfb</code> phình trên cùng key = prefix hot hoặc blip service.</li>
<li>Dùng lại một SDK client / bật keep-alive rồi đo lại — <code>connect</code>+<code>tls</code> cố định nay phải gần 0 ở các request sau.</li>
<li>Dùng <code>curl -I</code> (HeadObject) để phân biệt cache CDN cũ (200 với <code>Last-Modified</code> cũ và <code>cf-cache-status: HIT</code>) với object thiếu (404).</li>
</ol>
<p><strong>Đạt khi:</strong> bạn chỉ ra được field thời gian phình, gọi tên nguyên nhân khớp, và phân biệt cache HIT cũ với 404.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">TTFB</span><span class="v">Time to first byte — phần server/prefix của latency (<code>time_starttransfer</code>).</span></div>
  <div class="kv"><span class="k">time_connect</span><span class="v">Thời gian handshake TCP; phình = setup connection, không phải object.</span></div>
  <div class="kv"><span class="k">time_appconnect</span><span class="v">Thời gian handshake TLS; trả một lần mỗi connection mới.</span></div>
  <div class="kv"><span class="k">Keep-alive</span><span class="v">Dùng lại connection để chi phí TCP+TLS trả một lần, không mỗi request.</span></div>
  <div class="kv"><span class="k">Hot prefix</span><span class="v">Nhiều key chung một prefix, nối tiếp trên một partition — làm TTFB tăng.</span></div>
  <div class="kv"><span class="k">cf-cache-status</span><span class="v">Header Cloudflare: HIT/MISS/EXPIRED — tách trạng thái cache khỏi origin.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Spike latency là một trong năm nguyên nhân; <code>curl -w</code> mười lần cho thấy field thời gian nào phình.</li><li><code>connect</code>+<code>tls</code> phình = setup connection, vá bằng keep-alive / dùng lại client.</li><li><code>ttfb</code> trên một key = prefix hot (trải key); qua mọi client = blip service (chờ hoặc mở support); <code>curl -I</code> tách cache HIT cũ với 404.</li></ul>

<h3>Các mili giây trong một request đi đâu</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">DNS và TLS, một lần cho mỗi kết nối</span><span class="lz-d">Vài chục tới vài trăm mili giây, và hoàn toàn tránh được — một kết nối dùng lại thì trả cái giá đó số lần bằng không sau lần đầu.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Lượt đi về tới vùng máy chủ</span><span class="lz-d">Vật lý thôi. Một bucket ở châu lục khác tốn 150 ms trước cả khi object được tìm thấy; cách chữa là một bucket gần hơn hoặc một CDN, không phải một SDK nhanh hơn.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Thời gian tới byte đầu tiên ở tầng lưu trữ</span><span class="lz-d">Đây là chỗ một tiền tố nóng lộ ra: các request xếp hàng sau nhau trên một phân vùng, chủ yếu là chuyện của S3.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Rồi tới chính phần truyền dữ liệu</span><span class="lz-d">Tỷ lệ với kích thước và băng thông. Nếu phần này chiếm chủ đạo thì câu trả lời là một object nhỏ hơn hoặc một range request, chứ không phải tinh chỉnh bất cứ thứ gì ở trên.</span></div>
</div>
<div class="pitfall">
<p><strong>Bẫy — tạo một client SDK mới cho mỗi request, trả giá bắt tay TLS ở mọi lần.</strong> Dựng <code>new S3Client()</code> bên trong một handler là đoạn mã gọn gàng và nó tạo ra một pool kết nối mới toanh rồi vứt đi sau đúng một lần dùng — nên mọi request đều trả tiền DNS cộng một lần bắt tay TLS trước khi làm được việc gì. Phép đo trong bài này chính là cách chữa một dòng: đưa client lên phạm vi module và độ trễ mỗi request giảm đi đúng bằng cả cái bắt tay đó. Nó vô hình trong một bài kiểm thử đơn vị, nơi chỉ có một request chạy, và nó là chi phí chủ đạo khi tải cao, nơi có hàng nghìn request. Mọi client có pool kết nối đều thuộc về phạm vi module, tạo đúng một lần.</p>
</div>
<h3>Nguồn</h3>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">AWS — S3 request rate performance</span><span class="lc-sub">docs.aws.amazon.com/AmazonS3/latest/userguide/optimizing-performance.html — hành vi scaling prefix.</span></span></div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">AWS SDK v3 — reusing connections</span><span class="lc-sub">docs.aws.amazon.com/sdk-for-javascript/v3/developer-guide/node-reusing-connections.html — câu chuyện keep-alive trên JS SDK.</span></span></div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">R2 status page</span><span class="lc-sub">cloudflarestatus.com — filter theo R2 cho check &quot;chỉ mình tôi?&quot;.</span></span></div>
<div class="link-card"><span class="lc-ico">📄</span><span class="lc-body"><span class="lc-title">MDN — Range requests</span><span class="lc-sub">developer.mozilla.org/en-US/docs/Web/HTTP/Range_requests — vì sao player bắn nhiều GET nhỏ.</span></span></div>
</div>
`,
    },

    {
      title: '9.3 — Chapter 9 quiz|||9.3 — Kiểm tra Chương 9',
      slug: 'os-9-3-quiz',
      type: 'QUIZ',
      description: 'Bốn câu về 403 và latency.',
      content: `<div class="ml-en"><span class="eyebrow">Chapter 9 · Quiz</span><h2>What Chapter 9 established</h2></div><div class="ml-vi"><span class="eyebrow">Chương 9 · Kiểm tra</span><h2>Chương 9 đã dựng được gì</h2></div>`,
      quiz: {
        timeLimitSeconds: 400,
        questions: [
          {
            question: 'R2 returns 403 with body `<Code>SignatureDoesNotMatch</Code>`. First diagnostic step?|||R2 trả 403 với body `<Code>SignatureDoesNotMatch</Code>`. Bước chẩn đoán đầu?',
            options: [
              'Check clock skew — run `date -u` and compare to `curl -sI <endpoint> | grep -i date`. SigV4 rejects timestamps > 15 min off. Container / CI clocks drifting is the single most common cause of intermittent signature failures, and no bucket-policy or IAM change fixes it.|||Check clock skew — chạy `date -u` và so `curl -sI <endpoint> | grep -i date`. SigV4 reject timestamp > 15 phút lệch. Clock container / CI drift là nguyên nhân phổ biến nhất của fail signature intermittent, và không thay đổi bucket-policy hay IAM nào vá được.',
              'Restart the app|||Restart app',
              'Change bucket policy|||Đổi bucket policy',
              'Delete the bucket|||Xoá bucket',
            ],
            correctIndex: 0, points: 1,
          },
          {
            question: 'A GET latency histogram shows p50=40ms, p99=4s. curl -w over 10 requests shows connect+tls stable, but ttfb spikes on one request only. Cause?|||Histogram latency GET hiện p50=40ms, p99=4s. curl -w 10 request hiện connect+tls ổn, nhưng ttfb spike chỉ một request. Nguyên nhân?',
            options: [
              'Server-side spike on that specific object (Cause 4 hot prefix on S3, or genuine transient service blip). Client + network are healthy; the storage layer took long on that request. If it recurs on the same key/prefix, spread the prefix; if scattered, check the status page.|||Spike server-side trên object cụ thể đó (Nguyên nhân 4 prefix hot trên S3, hoặc blip service transient thật). Client + network khoẻ; lớp storage mất lâu trên request đó. Nếu tái diễn trên cùng key/prefix, trải prefix; nếu scatter, check status page.',
              'Bad WiFi|||WiFi tệ',
              'SDK bug|||Bug SDK',
              'Cold start|||Cold start',
            ],
            correctIndex: 0, points: 1,
          },
          {
            question: 'A serverless function has "first request 200ms, subsequent 30ms" latency. Best fix?|||Function serverless có latency "request đầu 200ms, sau 30ms". Vá tốt nhất?',
            options: [
              'Move the S3Client construction to module scope so it survives across warm invocations, and ensure the underlying HTTP agent has keepAlive: true. Cold-start cost is paid only when the runtime is cold; warm invocations reuse the TCP+TLS connection. AWS SDK v3 defaults to keep-alive; v2 requires explicit config.|||Chuyển construct S3Client sang module scope để nó sống qua invocation warm, và đảm HTTP agent nền có keepAlive: true. Cost cold-start trả chỉ khi runtime cold; invocation warm reuse connection TCP+TLS. AWS SDK v3 mặc định keep-alive; v2 cần config explicit.',
              'Set higher timeout|||Set timeout cao hơn',
              'Add retries|||Thêm retry',
              'Switch region|||Đổi region',
            ],
            correctIndex: 0, points: 1,
          },
          {
            question: '403 body says `<Code>AccessDenied</Code>`. Signature is valid. Where do you look?|||Body 403 nói `<Code>AccessDenied</Code>`. Signature hợp lệ. Nhìn đâu?',
            options: [
              'IAM policy on the token/role (S3: `aws iam simulate-principal-policy`; R2: token permission scope in dashboard). If those allow the action, next check bucket policy for an explicit Deny — bucket-policy Deny overrides IAM Allow. Signature-level fixes (clock, region, key) are irrelevant since the signature verified.|||IAM policy trên token/role (S3: `aws iam simulate-principal-policy`; R2: scope permission token trong dashboard). Nếu chúng allow action, kế check bucket policy Deny explicit — Deny bucket-policy override IAM Allow. Vá signature-level (clock, region, key) không liên quan vì signature đã verify.',
              'Clock sync|||Sync clock',
              'Rotate the key|||Xoay key',
              'Change endpoint|||Đổi endpoint',
            ],
            correctIndex: 0, points: 1,
          },
        ],
      },
    },
  ],
};
