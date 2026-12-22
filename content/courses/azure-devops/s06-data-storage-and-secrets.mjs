/**
 * azure-devops — Chapter 6 — Data, storage and secrets / Chương 6 — Dữ liệu, lưu trữ và bí mật
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-azure-devops/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T16:47. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 6 — Data, storage and secrets|||Chương 6 — Dữ liệu, lưu trữ và bí mật",
  description: "Nơi dữ liệu và bí mật của ứng dụng sống.",
  lessons: [
    {
      title: "6.1 — Storage accounts and Blob Storage: tiers, SAS tokens, public access|||6.1 — Storage account và Blob Storage: tầng lưu, SAS token, truy cập công khai",
      slug: "azd-6-1-storage",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng storage account và Blob Storage trên Azure, phát SAS hạn ngắn phạm vi hẹp, tắt truy cập công khai và đặt luật vòng đời để dữ liệu cũ tự xuống tầng rẻ hoặc bị xoá.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.1 · Storage accounts and Blob Storage</span>
<h2>Storage accounts and Blob Storage: where the photos live, who may read them, and when the link expires</h2>
<p class="lead">This lesson answers one question: when LabFlow must keep lab-room photos and report files on Azure, where do they go, who may open each file, and how do you keep a share link from turning into a door that stays open forever? After it you can build a <strong>storage account</strong> (Azure's "warehouse building") with <strong>Blob Storage</strong> (the object store), issue a <strong>SAS token</strong> (a time-limited access signature) the right way, <strong>turn off public access</strong>, and set a <strong>lifecycle rule</strong> so old data moves to a cheaper tier or deletes itself.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-6-1-storage/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-6-1-storage/</code>. The program text is in Vietnamese.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-1-s3">Cloud AWS 2.1 — S3 buckets and objects</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-3-quyen">Cloud AWS 2.3 — S3 permissions: Block Public Access, bucket policy, ACL and encryption</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-4-presigned">Cloud AWS 2.4 — Presigned URLs</a>: an object is a "key → bytes" pair, not a real folder; public buckets cause most data leaks; a presigned URL lets an outsider open exactly one file for a short time. This lesson does not teach those three ideas again. It answers the next question: on Azure, where do the same three jobs live, what are they called, and where does Azure differ sharply?</p></div>
<p>Prerequisites (earlier lessons of this course): the lab and budget in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>, roles and scopes in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">lesson 2.2</a>, managed identity in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">lesson 2.3</a>. Data redundancy (LRS/ZRS/GRS) and Azure Files wait for <a href="/courses/azure-devops/learn?lessonSlug=azd-6-2-du-phong-files">lesson 6.2</a>; Key Vault is in <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">lesson 6.4</a>.</p>

<h3>First week of the internship: "the room photos broke over the weekend" (hypothetical)</h3>
<p>Suppose you are a DevOps intern on an outsourcing project for a customer on Azure. On Monday morning users report that the booking page shows only broken image boxes. You open one image link and get an access-denied error. You ask your mentor, who says: "The image links are SAS tokens the backend generated a few days ago; they expired." Nobody hacked anything, no file is lost. The <strong>lifetime of the signature</strong> simply ran out.</p>
<p>This story gives you three things to understand in this lesson: where the photos live (storage account → container → blob), how people get in (four doors), and what a link's lifetime and scope mean. The map of the lesson:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Storage account → container → blob</div><div class="lz-nsub">The storage place: a global name, its own address, and a blob as a named "bag"</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Four ways in</div><div class="lz-nsub">Entra ID + RBAC, SAS, account key, anonymous — which to use and which to switch off</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">SAS: short life, narrow scope</div><div class="lz-nsub">A link plus a signature; signed by an identity (recommended) or by the account key (avoid)</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Turn off public access</div><div class="lz-nsub">Two switches: account level and container level; the account switch overrides the container switch</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Tiers + lifecycle rules</div><div class="lz-nsub">Hot/Cool/Cold/Archive; old data moves down to cheap tiers and then deletes itself</div></div></div>
</div>

<h3>AWS ↔ Azure comparison for this lesson</h3>
<table>
<thead><tr><th>Job</th><th>AWS (you learned it)</th><th>Azure (this lesson)</th></tr></thead>
<tbody>
<tr><td>Object store</td><td>S3 bucket</td><td><strong>Container</strong> inside a <strong>storage account</strong>; the service is Blob Storage (Microsoft's page maps S3 → Blob Storage)</td></tr>
<tr><td>Globally unique name</td><td>Bucket name unique worldwide</td><td>The <em>storage account</em> name is unique worldwide; a container name is unique only inside its account</td></tr>
<tr><td>Block public access</td><td>Block Public Access (account and bucket level)</td><td>The account property <code>allowBlobPublicAccess</code> + the access level of each container</td></tr>
<tr><td>Time-limited share link</td><td>Presigned URL (signed with IAM credentials)</td><td><strong>SAS</strong> (user delegation SAS / service SAS / account SAS)</td></tr>
<tr><td>Object permissions for an identity</td><td>IAM policy + bucket policy</td><td>Azure RBAC data roles: <em>Storage Blob Data Reader / Contributor / Owner</em></td></tr>
<tr><td>Cheaper, colder storage</td><td>S3 Standard-IA, Glacier Instant Retrieval, Glacier Flexible/Deep Archive</td><td>Cool, Cold, Archive tiers (mapping per Microsoft's storage comparison page)</td></tr>
<tr><td>Move/delete rules</td><td>S3 Lifecycle rule</td><td>Lifecycle management policy (JSON, attached to the whole account)</td></tr>
<tr><td>Disk / shared folder</td><td>EBS / EFS</td><td>Managed disks (not inside a storage account) / Azure Files (lesson 6.2)</td></tr>
</tbody></table>

<h3>Storage account, container, blob: three layers of the "warehouse building"</h3>
<p>Analogy: a <strong>storage account</strong> is a <em>warehouse building</em> with its own address on the internet; a <strong>container</strong> is a <em>room</em> in it; a <strong>blob</strong> (binary large object) is a <em>bag</em> with a name tag. You do not "change one sock inside the bag"; you replace the whole bag.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Storage account</span><span class="lz-v">3–24 characters, lowercase letters and digits only, unique worldwide; the blob address is <code>https://&lt;account-name&gt;.blob.core.windows.net</code>; you choose type, region, redundancy and default tier</span></div>
<div class="lz-layer"><span class="lz-k">Container</span><span class="lz-v">3–63 characters, lowercase letters, digits, hyphens; this is where the access level (private/blob/container) is set</span></div>
<div class="lz-layer"><span class="lz-k">Blob</span><span class="lz-v">Block blob (ordinary files, uploads, images), append blob (append-only, like logs), page blob (virtual disks for VMs)</span></div>
</div>
<p>Points to remember, each from the Microsoft Learn pages read on 09/12/2026:</p>
<ul>
<li><strong>Account type for LabFlow:</strong> <em>Standard general-purpose v2</em> (GPv2), the most general type. Older types (GPv1, legacy "Blob Storage") are listed as not recommended for new deployments. The account type <em>cannot be changed</em> after creation.</li>
<li><strong>The account name is a web address.</strong> So it is public in DNS: never put secrets or sensitive customer names in it.</li>
<li><strong>A "folder" is still a name containing <code>/</code>.</strong> Like S3, <code>anh/2026/phong-a1.jpg</code> is one long name. Only an account with <em>hierarchical namespace</em> enabled (the base of Data Lake Storage) has a true hierarchical file system; LabFlow does not need it.</li>
<li><strong>Size:</strong> one block blob can reach about 190.7 TiB according to the introduction page. You will almost never hit the ceiling.</li>
<li><strong>Control plane differs from data plane.</strong> Creating or deleting an account is <em>control plane</em> (the management surface, through ARM — lesson 1.3). Reading or writing a blob is <em>data plane</em> (calling the blob address directly). The two planes have separate permissions — this is where Azure differs most from S3 and it causes most of the confusion below.</li>
</ul>
<div class="callout ok"><p>Redundancy (LRS/ZRS/GRS: how many copies, where) is chosen when you create the account; lesson 6.1 uses <code>Standard_LRS</code> (several copies inside one datacenter) to keep the lab cheap. How to choose for real is in <a href="/courses/azure-devops/learn?lessonSlug=azd-6-2-du-phong-files">lesson 6.2</a>.</p></div>

<h3>Four ways to "ask to get in" to a blob</h3>
<p>Analogy: the warehouse has four kinds of door. An <strong>employee badge</strong> (Entra ID + RBAC): the guard knows who you are and checks the permission book. A <strong>timed ticket</strong> (SAS): whoever holds it enters one place until the time runs out. A <strong>master key</strong> (account key): whoever has it opens every room. An <strong>unlocked door</strong> (anonymous access): anyone walking by can go in.</p>
<table>
<thead><tr><th>Way in</th><th>What proves who you are</th><th>Should you use it?</th></tr></thead>
<tbody>
<tr><td>Entra ID + data role</td><td>An identity (person, app, managed identity) + <em>Storage Blob Data Reader/Contributor/Owner</em></td><td>Yes — the default for apps and people</td></tr>
<tr><td>User delegation SAS</td><td>A signature made with an Entra identity, through a <em>user delegation key</em></td><td>Yes — when you must hand a link to an outsider</td></tr>
<tr><td>Service SAS / account SAS</td><td>Signed with the account's <em>account key</em></td><td>Avoid — tied to the master key</td></tr>
<tr><td>Account key (Shared Key)</td><td>One long-lived key that opens everything in the account</td><td>Switch off if you can</td></tr>
<tr><td>Anonymous</td><td>Nothing</td><td>Only for data that is truly public; usually switch off</td></tr>
</tbody></table>
<p><strong>The role trap (very common when you start):</strong> <em>Owner</em>, <em>Contributor</em> and <em>Storage Account Contributor</em> manage the account but <strong>do not</strong> let you read blobs through Entra. To read you need a data role such as <em>Storage Blob Data Reader</em>. Yet Microsoft states those management roles include the <code>listKeys</code> permission — they can fetch the account key and then read everything through Shared Key. So a Contributor who "cannot read blobs" still can <em>if Shared Key is still on</em>. Turning Shared Key off closes that side door.</p>
<p>The simulation below reads exactly the rules of three Microsoft pages (from <code>cau-hinh.json</code> in the lesson folder): three account configurations, six kinds of requester. The output is trimmed (lines marked <code>…</code>); the simulation ignores firewalls, specific error codes and permission propagation time.</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/storage/blobs/anonymous-read-access-prevent và shared-key-authorization-prevent
== tài khoản A-lo-long: public=true sharedKey=true containers={"anh":"container","bao-cao":"private"}
  [anh/đọc blob]
    ẩn danh            CHO
    account key        CHO (mọi thứ)
    service SAS        CHO (theo SAS)
    user-deleg SAS     CHO (theo SAS)
    Entra+Data Reader  CHO
    Entra+Owner        TỪ CHỐI, nhưng listKeys→key→CHO
…
== tài khoản B-tat-cong-khai: public=false sharedKey=true containers={"anh":"container","bao-cao":"private"}
  [anh/đọc blob]
    ẩn danh            TỪ CHỐI
    account key        CHO (mọi thứ)
    service SAS        CHO (theo SAS)
    user-deleg SAS     CHO (theo SAS)
    Entra+Data Reader  CHO
    Entra+Owner        TỪ CHỐI, nhưng listKeys→key→CHO
…
== tài khoản C-chat: public=false sharedKey=false containers={"anh":"private","bao-cao":"private"}
  [anh/đọc blob]
    ẩn danh            TỪ CHỐI
    account key        TỪ CHỐI
    service SAS        TỪ CHỐI
    user-deleg SAS     CHO (theo SAS)
    Entra+Data Reader  CHO
    Entra+Owner        TỪ CHỐI</div>
<p>Read it slowly: configuration A (loose) lets even a stranger read; B (public access off) already blocks anonymous requests but Owner still goes around through the key; C (public access and Shared Key both off) lets only identities and user delegation SAS in. Configuration C is the goal of this lesson.</p>

<h3>SAS: a ticket with a clock</h3>
<p>A <strong>SAS</strong> (shared access signature) is a string of parameters attached to the end of a URL. Three things in it are worth reading: <code>sp</code> (permissions), <code>se</code> (signed expiry), and the signature. The Microsoft page explicitly names <code>st</code> (start time), <code>se</code> (expiry time) and <code>sip</code> (allowed IP range); others such as <code>sr</code> (scope) and <code>spr</code> (protocol) you will see in real URLs. Analogy: a cinema ticket says <em>which hall, which seat, which time</em> and carries the cinema's stamp — change the seat on the ticket and the stamp no longer matches.</p>
<h4>Three kinds of SAS</h4>
<table>
<thead><tr><th>Kind</th><th>Signed with</th><th>Notes</th></tr></thead>
<tbody>
<tr><td>User delegation SAS</td><td>An Entra identity (through a user delegation key)</td><td>Microsoft recommends it when possible; used for Blob (including Data Lake Storage), other services depend on the version — check the Learn page; the signer needs the right to fetch a user delegation key: <em>Storage Blob Delegator</em> is the dedicated role for this, but <em>Storage Blob Data Reader/Contributor/Owner</em> already include that right (so the lab can use Data Contributor)</td></tr>
<tr><td>Service SAS</td><td>Account key</td><td>Limited to one service (e.g. Blob); can reference a <em>stored access policy</em> so it can be revoked</td></tr>
<tr><td>Account SAS</td><td>Account key</td><td>Wide scope (several services in the account); cannot use a stored access policy</td></tr>
</tbody></table>
<h4>Revoking each kind of SAS</h4>
<p>How you revoke a SAS you issued by mistake depends on its kind — this is the most frequently asked question:</p>
<table>
<thead><tr><th>Kind</th><th>How to revoke</th><th>Consequence</th></tr></thead>
<tbody>
<tr><td>User delegation SAS</td><td>Revoke the user delegation keys: <code>az storage account revoke-delegation-keys --name &lt;account&gt; --resource-group &lt;group&gt;</code> (PowerShell: <code>Revoke-AzStorageAccountUserDelegationKeys</code>); or wait for the short lifetime to end</td><td>Every live user delegation SAS of the account stops working; the app requests a new key. The account key is untouched</td></tr>
<tr><td>Service SAS with a stored access policy</td><td>Change the expiry of, or delete, that policy</td><td>Only the SAS bound to that policy die</td></tr>
<tr><td>Service SAS without a policy / account SAS</td><td>Rotate the account key that signed it</td><td>Every SAS and every app using that key breaks at once</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Backend signs in with an identity</span><span class="lz-d">Managed identity (on Azure) or <code>az login</code> (on your machine). No key in the code</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Ask for a user delegation key</span><span class="lz-d">A temporary key issued by Entra; needs a right such as Storage Blob Delegator</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Sign a SAS for exactly one blob</span><span class="lz-d">Permission <code>r</code>, 15 minutes, HTTPS only (the code sets <code>protocol: SASProtocol.Https</code>)</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">The browser calls URL + SAS</span><span class="lz-d">Storage checks signature, expiry, permission and scope before returning the blob</span></div>
</div>
<h4>Watch it run: expiry and narrow scope</h4>
<p>Real Azure Storage cannot run on the authoring machine, so this is a <strong>Node simulation</strong> (port 20450 on 127.0.0.1, closes itself): it signs with HMAC and applies the rules "change a parameter and the signature is wrong, past expiry is rejected, outside scope is rejected, missing permission is rejected". Azure's real string-to-sign is <em>different</em>; the simulation keeps only the behaviour. The clock inside it is fake (wound forward 11 minutes) so the result repeats.</p>
<div class="out">MÔ PHỎNG (không phải Azure Storage thật) — quy tắc theo learn.microsoft.com/azure/storage/common/storage-sas-overview
1. không có SAS, GET anh/phong-a1.jpg          -&gt; 401 không có SAS (ẩn danh)
2. SAS hẹp (đúng blob, r, 10 phút) GET đúng blob -&gt; 200 JPG-A1
3. SAS hẹp GET blob KHÁC (phong-b2)            -&gt; 403 SAS không phủ blob này
4. SAS hẹp (chỉ r) PUT ghi đè                  -&gt; 403 SAS thiếu quyền "w"
5. SAS rộng (anh/, r) GET bao-cao/luong.csv    -&gt; 403 SAS không phủ blob này
6. SAS rộng GET anh/phong-b2.jpg               -&gt; 200 JPG-B2
7. sửa sp=r thành sp=rwd, giữ nguyên sig, PUT  -&gt; 403 chữ ký sai (tham số bị sửa?)
8. sửa se thành năm 2051, giữ sig, GET         -&gt; 403 chữ ký sai (tham số bị sửa?)
9. sau 11 phút: SAS hẹp (hạn 10 phút) GET      -&gt; 403 SAS đã hết hạn
10. sau 11 phút: SAS rộng (hạn 60 phút) GET    -&gt; 200 JPG-A1</div>
<p>Line by line: (2) the narrow SAS opens exactly one blob; (3) another blob is refused; (4) a SAS with only <code>r</code> cannot overwrite; (5) the "wide" SAS covers all of <code>anh/</code> yet still does not reach <code>bao-cao/</code>; (7)(8) changing permission or expiry while keeping the signature breaks the signature; (9)(10) after 11 minutes the 10-minute SAS is dead and the 60-minute SAS lives — <strong>a short lifetime is the most reliable revocation</strong>.</p>
<h4>Creating a SAS from Node/TypeScript code (printed, not run in the lesson)</h4>
<pre><code class="language-typescript">import { BlobServiceClient, BlobSASPermissions, SASProtocol, generateBlobSASQueryParameters } from '@azure/storage-blob';
import { DefaultAzureCredential } from '@azure/identity';

// Chạy dưới managed identity (trên Azure) hoặc &#96;az login&#96; (trên máy bạn). Không có khoá nào trong mã.
export async function taoUrlDoc(account: string, container: string, blob: string): Promise&lt;string&gt; {
  const service = new BlobServiceClient(&#96;https://&#36;{account}.blob.core.windows.net&#96;, new DefaultAzureCredential());
  const startsOn = new Date(Date.now() - 5 * 60_000); // lùi 5 phút phòng lệch đồng hồ
  const expiresOn = new Date(Date.now() + 15 * 60_000);
  const key = await service.getUserDelegationKey(startsOn, expiresOn);
  const sas = generateBlobSASQueryParameters(
    { containerName: container, blobName: blob, permissions: BlobSASPermissions.parse('r'), protocol: SASProtocol.Https, startsOn, expiresOn },
    key,
    account,
  ).toString();
  return &#96;https://&#36;{account}.blob.core.windows.net/&#36;{container}/&#36;{blob}?&#36;{sas}&#96;;
}</code></pre>
<p>(This snippet does not run in the lesson — it needs the packages <code>@azure/storage-blob</code>, <code>@azure/identity</code> and a real storage account; equivalent behaviour was run in the simulation above. With Spring Boot you use the matching Java SDK — same three steps.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a "convenient" SAS with a 30-year life covering the whole account.</strong> An account SAS signed with the account key can cover every container, with write and delete rights and a very distant expiry. According to Microsoft, a SAS without a <em>stored access policy</em> can only be disabled by rotating the account key — which breaks every place using that key. How to avoid it: prefer a user delegation SAS, lifetime in minutes/hours, minimum permission (<code>r</code>), exactly one blob, HTTPS only (<code>--https-only</code>), and set a <em>SAS expiration policy</em> on the account <strong>to detect</strong> SAS that exceed the limit. Note: by default this policy only <em>logs</em> the violation (the Log action) and does <strong>not reject</strong> the SAS. To actually block it, add an Azure Policy with effect <code>deny</code>, or let the app sign only short-lived SAS.</p></div>
<h4>Principles Microsoft lists on the SAS overview page</h4>
<ul>
<li>Always use HTTPS to create and distribute a SAS.</li>
<li>Use a user delegation SAS when possible.</li>
<li>Have a revocation plan for every SAS; for a service SAS, create a stored access policy (at most five per container).</li>
<li>Set a SAS expiration policy on the storage account; use near-term expiry for ad hoc SAS.</li>
<li>Let clients request a new SAS when needed instead of handing out long-lived ones.</li>
<li>Be careful with the start time: to allow for clock skew, set the start a few minutes back (the SDK snippet above steps back 5 minutes).</li>
<li>Grant the least privilege possible; prefer read-only SAS.</li>
</ul>

<h3>A real incident: an over-broad SAS token valid until 2051</h3>
<p>In September 2023 the security company Wiz published "38TB of data accidentally exposed by Microsoft AI researchers" (18/09/2023). What follows is what <strong>Wiz's report</strong> states; Microsoft also wrote an account on the MSRC blog, but I could not open that post when writing this lesson, so only details from Wiz are used:</p>
<ul>
<li>A GitHub repository of a Microsoft organization (an AI research team) told readers to download models from an Azure Storage link. The link used an <strong>account SAS</strong> covering the <em>whole storage account</em>, not just the model files, with very broad permissions (not only read).</li>
<li>According to Wiz, the token was committed to GitHub on 20/07/2020 with an expiry of 05/10/2021; on 06/10/2021 the expiry was changed to 06/10/2051 — "valid until 2051".</li>
<li>The account held about 38 TB of private data, including backups of two employees' computers, passwords/secret keys and internal Teams messages (Wiz gives specific numbers in its post).</li>
<li>Wiz reported it to MSRC on 22/06/2023; according to Wiz the token was disabled on 24/06/2023 and replaced on GitHub on 07/07/2023.</li>
<li>Wiz's recommendations: avoid account SAS for external sharing; use a service SAS with a stored access policy or a user delegation SAS; use a separate account for externally shared data; scan source code for secrets.</li>
</ul>
<p>Lessons for your lab: (1) a SAS is a real secret — whoever finds the link can use it; (2) <strong>scope</strong> (one blob or the whole account) and <strong>lifetime</strong> (minutes or decades) are two dials you turn yourself; (3) data meant to be shared externally should sit in a separate account, not alongside internal data; (4) scan the repo for <code>sig=</code> strings before you push (you already know gitleaks from the security course).</p>

<h3>Turning off public access: two switches</h3>
<p>By default you should treat every blob as private. Anonymous access has <strong>two layers of switches</strong>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Layer 1</span><span class="lz-t">Account: <code>allowBlobPublicAccess</code></span><span class="lz-d">Set to <code>false</code> and no container in the account receives anonymous requests — this switch overrides the container switch</span></div>
<div class="lz-step"><span class="lz-k">Layer 2</span><span class="lz-t">Container: <code>--public-access</code></span><span class="lz-d"><code>off</code> (private), <code>blob</code> (read a blob if you know its name, no listing), <code>container</code> (read and list)</span></div>
<div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">Only when both allow it</span><span class="lz-d">Does anonymous reading work; writing never does</span></div>
</div>
<p>AWS mapping: layer 1 is close to account-level <em>Block Public Access</em>, layer 2 is like a bucket policy for <code>Principal: *</code>. The <code>container</code> level reproduces the classic mistake from AWS lesson 2.3: it allows reading <em>and listing</em>, so anyone sees the list of every file.</p>
<p>Details to remember from the Microsoft page: when you turn it off at account level, containers already set to public stop accepting anonymous requests but <em>the container's own setting is not removed automatically</em>; with newer service versions a rejected anonymous request gets a 401. The special <code>$web</code> container of a static website is always public and unaffected by this switch.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — misreading the "default" and not setting the flag.</strong> The Azure CLI 2.93.0 help (run for real below) says the default of <code>--allow-blob-public-access</code> is <code>null</code>, "equivalent to true". Do not read that as "a newly created account allows public access by default": according to Microsoft, accounts created since November 2023 do <em>not</em> allow public access at account level by default, and the CLI help line is simply stale. Conversely, older accounts may still allow it, and you should not guess. How to avoid it: <strong>always set <code>--allow-blob-public-access false</code> explicitly and read it back with <code>az storage account show</code></strong>; never infer from defaults — whether the default is open or closed.</p></div>
<p>This is the real help text of Azure CLI 2.93.0 (<code>az … --help</code> needs no login; lines trimmed to fit):</p>
<div class="out">== az storage account create
--allow-blob-public-access : Allow or disallow public access to all blobs or containers in the storage account. The default value for this property is null, which is equivalent to true. When true, containers in the account may be configured for public access. Note that setting this property to true does not enable anonymous acce
--allow-shared-key-access -k : Indicate whether the storage account permits requests to be authorized with the account access key via Shared Key. If false, then all requests, including shared access signatures, must be authorized with Azure Active Directory (Azure AD). The default value is null, which is equivalent to true. Allo
--min-tls-version : The minimum TLS version to be permitted on requests to storage. The default interpretation is TLS 1.0 for this property. Allowed values: TLS1_0, TLS1_1, TLS1_2, TLS1_3.
…
== az storage container create
--public-access : Specifies whether data in the container may be accessed publicly. Allowed values: blob, container, off.
…
== az storage blob generate-sas
--as-user : Indicates that this command return the SAS signed with the user delegation key. The expiry parameter and '--auth-mode login' are required if this argument is specified.
--https-only : Only permit requests made with the HTTPS protocol. If omitted, requests from both the HTTP and HTTPS protocol are permitted.</div>
<p>Two takeaways: <code>--min-tls-version</code> defaults to being read as TLS 1.0, so set <code>TLS1_2</code> (or higher); and <code>--allow-shared-key-access false</code> means every request — including a key-signed SAS — must be authorized through Microsoft Entra (a user delegation SAS is the exception because it is signed through Entra anyway).</p>
<div class="callout warn"><p><strong>Turning off anonymous access ≠ turning off the network.</strong> The two switches above only answer "can someone with no identity read it". <em>Who can reach</em> the <code>.blob.core.windows.net</code> address at all is a network-layer matter: the <strong>storage firewall</strong> ("Public network access" limited to the IP ranges/VNets you choose, or disabled) and a <strong>private endpoint</strong> (a private IP for the account inside your VNet — see <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">lesson 3.2</a>). Sensitive data should also get a private endpoint or an IP/VNet firewall; the matrix simulation above ignores the firewall, so it does not show this layer.</p></div>

<h3>Storage tiers and the data lifecycle</h3>
<p>The same blob can sit in different <strong>access tiers</strong>: an expensive tier is cheap to read, a cheap tier is expensive to read. Analogy: the fridge at home (Hot — grab it now), a cold store (Cool/Cold — cheaper, takes more effort), a suburban archive (Archive — cheapest, send a van and wait half a day).</p>
<table>
<thead><tr><th>Tier</th><th>Online?</th><th>Minimum stay</th><th>Good for</th><th>Close to AWS</th></tr></thead>
<tbody>
<tr><td>Hot</td><td>Yes</td><td>—</td><td>Frequently used data (room photos on screen)</td><td>S3 Standard</td></tr>
<tr><td>Cool</td><td>Yes</td><td>30 days</td><td>Rarely read, must be fast when read</td><td>S3 Standard-IA</td></tr>
<tr><td>Cold</td><td>Yes</td><td>90 days</td><td>Very rarely read, still needs instant access</td><td>Glacier Instant Retrieval</td></tr>
<tr><td>Archive</td><td>No (offline)</td><td>180 days</td><td>Legal retention, old backups</td><td>Glacier Flexible / Deep Archive</td></tr>
</tbody></table>
<p>Three ways to avoid "hidden cost": (1) the <strong>early deletion fee</strong> — deleting, overwriting or changing tier before the minimum days charges the missing part (Microsoft's own example: an archive blob deleted after 45 days is charged an extra 135 days); (2) <strong>Archive cannot be read</strong> — you must <em>rehydrate</em> it (copy the blob from Archive back to an online tier so it can be read) to Hot/Cool/Cold, and the Microsoft page says it can take up to 15 hours depending on priority — for example a customer asks about an archived contract, you start rehydration and wait hours before you can open it; (3) the Archive tier is not supported for ZRS/GZRS/RA-GZRS accounts (ZRS/GZRS/RA-GZRS are redundancy kinds that copy data across several zones/regions, covered in <a href="/courses/azure-devops/learn?lessonSlug=azd-6-2-du-phong-files">lesson 6.2</a>; for now just remember: those redundancy kinds cannot use Archive). Prices per tier change over time: see the official pricing page; this lesson copies no numbers.</p>
<p>A <strong>lifecycle management policy</strong> is a JSON file attached to the <em>whole account</em>, made of rules: "blobs matching this prefix, N days after last modification, move to Cool/Archive or delete". Azure runs the policy once a day; adding or editing rules can take up to 24 hours to take effect; a policy holds at most 100 rules and must be read and written as a whole.</p>
<pre><code class="language-json">{
  "rules": [
    {
      "name": "anh-cu-xuong-tang",
      "enabled": true,
      "type": "Lifecycle",
      "definition": {
        "filters": {
          "blobTypes": [ "blockBlob" ],
          "prefixMatch": [ "anh/" ]
        },
        "actions": {
          "baseBlob": {
            "tierToCool": { "daysAfterModificationGreaterThan": 30 },
            "tierToArchive": { "daysAfterModificationGreaterThan": 180 },
            "delete": { "daysAfterModificationGreaterThan": 730 }
          }
        }
      }
    },
    {
      "name": "tam-xoa-sau-7-ngay",
      "enabled": true,
      "type": "Lifecycle",
      "definition": {
        "filters": {
          "blobTypes": [ "blockBlob" ],
          "prefixMatch": [ "tam/" ]
        },
        "actions": {
          "baseBlob": {
            "delete": { "daysAfterModificationGreaterThan": 7 }
          }
        }
      }
    }
  ]
}</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Day 0</span><span class="lz-t">Upload → Hot</span><span class="lz-d">A new room photo is used a lot</span></div>
<div class="lz-step"><span class="lz-k">After &gt; 30 days</span><span class="lz-t">→ Cool</span><span class="lz-d">Few people look</span></div>
<div class="lz-step"><span class="lz-k">After &gt; 180 days</span><span class="lz-t">→ Archive</span><span class="lz-d">Kept only for lookup</span></div>
<div class="lz-step"><span class="lz-k">After &gt; 730 days</span><span class="lz-t">Delete</span><span class="lz-d">No retention duty left</span></div>
</div>
<p>The Node simulation below reads <em>the very <code>policy.json</code> above</em>, applies it to eight blobs of different ages and computes early-deletion charges. It keeps the prefix/blob-type filtering and the "greater than N days" condition; it ignores the 24-hour delay, rehydration, versions/snapshots and money. (The keys <code>tierToCool</code>, <code>tierToArchive</code>, <code>daysAfterModificationGreaterThan</code> and the structure <code>rules → definition → filters/actions → baseBlob</code> follow the Microsoft page; check the <code>delete</code> key again on the delete-policy page when you use it for real.)</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/storage/blobs/lifecycle-management-overview
policy.json: 2 rule — anh-cu-xuong-tang, tam-xoa-sau-7-ngay

tên blob                 tuổi(ngày)  kết quả sau lần chạy kế tiếp
anh/phong-a1.jpg          10          Hot (rule khớp nhưng chưa đủ ngày)
anh/phong-a1.jpg          30          Hot (rule khớp nhưng chưa đủ ngày)
anh/hoi-xua.jpg           31          → Cool
anh/nam-ngoai.jpg         181         → Archive
anh/cu-lam.jpg            731         XOÁ
tam/export.csv            7           Hot (rule khớp nhưng chưa đủ ngày)
tam/export.csv            8           XOÁ
bao-cao/luong.csv         900         Hot (không rule nào khớp)

Phí xoá sớm (theo tỷ lệ): số ngày lưu còn thiếu so với mức tối thiểu của tầng
  xoá/đổi tầng Archive sau 45 ngày ⇒ tính thêm 135 ngày lưu trữ
  xoá/đổi tầng Archive sau 200 ngày ⇒ tính thêm 0 ngày lưu trữ
  xoá/đổi tầng Cool sau 10 ngày ⇒ tính thêm 20 ngày lưu trữ
  xoá/đổi tầng Cold sau 60 ngày ⇒ tính thêm 30 ngày lưu trữ</div>
<p>Note the last table row: <code>bao-cao/luong.csv</code> at 900 days old is still in Hot because <strong>no rule matches its prefix</strong>. A lifecycle rule only touches files you named — there is no "clean up everything".</p>
<div class="callout ok"><p>Soft delete (keeping deleted blobs for a number of days, 1–365 per the page) and versioning (keeping old versions) are two other safety nets for accidental delete/overwrite; they and their costs are covered properly in <a href="/courses/azure-devops/learn?lessonSlug=azd-6-2-du-phong-files">lesson 6.2</a>.</p></div>

<h3>Run it step by step (on your own Azure account)</h3>
<p>You need the lab from <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> (<code>az login</code> done, budget set). Everything lives in one dedicated resource group so one command removes it. <strong>These commands touch a real account, so the authoring machine cannot run them;</strong> you run them and compare against the "you should see" notes in words.</p>
<h4>Step 1 — Resource group + a "tight" storage account</h4>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 1: resource group riêng + storage account "chặt" ngay từ lúc tạo
set -euo pipefail
RG=rg-labflow-storage
LOC=southeastasia
SA="stlabflow$(date +%s | tail -c 7)"   # tên: 3-24 ký tự, chỉ chữ thường + số, duy nhất toàn cầu
echo "Storage account: $SA"

az group create --name "$RG" --location "$LOC" &#92;
  --tags project=labflow owner=cuong env=lab
az storage account create --name "$SA" --resource-group "$RG" --location "$LOC" &#92;
  --sku Standard_LRS --kind StorageV2 &#92;
  --allow-blob-public-access false &#92;
  --allow-shared-key-access false &#92;
  --min-tls-version TLS1_2
az storage account show --name "$SA" --resource-group "$RG" &#92;
  --query "{publicAccess:allowBlobPublicAccess, sharedKey:allowSharedKeyAccess, tls:minimumTlsVersion}" -o json</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> creation finishes without errors; the final <code>show</code> prints JSON where <code>publicAccess</code> is <code>false</code>, <code>sharedKey</code> is <code>false</code> and <code>tls</code> is <code>TLS1_2</code>. <strong>Done when:</strong> the three values are as above. If the account name is rejected because it already exists, run again to generate another suffix.</p></div>
<h4>Step 2 — Grant yourself a data role, create the container, upload, try reading as a stranger</h4>
<p>Put your account name into <code>SA=</code> (the printed version has <code>XXXXXX</code>). You own the account but you <em>still</em> need a data role — exactly the point of "the role trap" above.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 2: tự cấp cho MÌNH quyền dữ liệu (control plane không tự đọc được blob), tạo container, tải lên
set -euo pipefail
RG=rg-labflow-storage
SA=stlabflowXXXXXX        # thay bằng tên in ra ở bước 1
ME=$(az ad signed-in-user show --query id -o tsv)
SCOPE=$(az storage account show --name "$SA" --resource-group "$RG" --query id -o tsv)

az role assignment create --assignee-object-id "$ME" --assignee-principal-type User &#92;
  --role "Storage Blob Data Contributor" --scope "$SCOPE"
echo "Đợi vài phút cho quyền có hiệu lực rồi chạy tiếp (có thể tới 10 phút)."

echo "ảnh phòng A1 (giả)" &gt; phong-a1.txt
echo "ảnh phòng B2 (giả)" &gt; phong-b2.txt
# quyền mới gán có thể cần tới 10 phút: tự thử lại mỗi 30 giây (new role: retry every 30 s, up to 10 min)
for _ in $(seq 1 20); do
  az storage container create --account-name "$SA" --name anh --auth-mode login --public-access off &amp;&amp; break
  sleep 30
done
az storage blob upload --account-name "$SA" --container-name anh --name phong-a1.txt &#92;
  --file phong-a1.txt --auth-mode login --overwrite
az storage blob upload --account-name "$SA" --container-name anh --name phong-b2.txt &#92;
  --file phong-b2.txt --auth-mode login --overwrite

# người lạ (không đăng nhập, không SAS) thử đọc:
curl -s -o /dev/null -w '%{http_code}&#92;n' "https://$SA.blob.core.windows.net/anh/phong-a1.txt"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the role assignment succeeds; after a few minutes (Microsoft says up to 10 minutes in one place and up to 30 minutes in another) you can create the container and upload both files. If you get a permission error right after assigning, wait longer and run again. The final <code>curl</code> must <strong>not</strong> print <code>200</code> (the exact code depends on the service version). <strong>Done when:</strong> you can read the blob with your identity but a stranger cannot.</p></div>
<h4>Step 3 — Issue a narrow user delegation SAS</h4>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 3: user delegation SAS — đọc đúng MỘT blob, 15 phút, chỉ HTTPS
set -euo pipefail
SA=stlabflowXXXXXX        # thay bằng tên của bạn
EXP=$(node -e "console.log(new Date(Date.now()+15*60000).toISOString().slice(0,16)+'Z')")
URL=$(az storage blob generate-sas --account-name "$SA" --container-name anh --name phong-a1.txt &#92;
  --permissions r --expiry "$EXP" --https-only --as-user --auth-mode login --full-uri -o tsv)

curl -s -w '&#92;n%{http_code}&#92;n' "$URL"                                   # đúng blob: đọc được
curl -s -o /dev/null -w '%{http_code}&#92;n' "&#36;{URL/phong-a1/phong-b2}"    # đổi tên blob, giữ chữ ký: bị từ chối
curl -s -o /dev/null -w '%{http_code}&#92;n' -X PUT -H 'x-ms-blob-type: BlockBlob' &#92;
  --data 'ghi de' "$URL"                                               # SAS chỉ có quyền r: bị từ chối</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the first <code>curl</code> prints the content of <code>phong-a1.txt</code> and then <code>200</code>; the second (blob name changed, signature kept) and the third (overwrite with a <code>r</code>-only SAS) must <strong>not</strong> print <code>200</code>/<code>201</code>. <strong>Done when:</strong> exactly one blob is readable and the other two attempts are refused. About permissions: <code>generate-sas --as-user</code> needs the right to fetch a user delegation key; the <em>Storage Blob Data Contributor</em> role from Step 2 already includes it (so do Reader and Owner), while <em>Storage Blob Delegator</em> is only the dedicated role for exactly this. If Step 3 still reports missing permission, it is almost certainly a fresh assignment that has not propagated yet (wait a few minutes, up to 10–30) or a wrong scope — you do not need another role.</p></div>
<h4>Step 4 — Attach the lifecycle rule</h4>
<p>Run it in a folder that contains <code>policy.json</code> (copy it from the lesson):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 4: gắn policy vòng đời (policy.json nằm cùng thư mục) rồi đọc lại
set -euo pipefail
RG=rg-labflow-storage
SA=stlabflowXXXXXX        # thay bằng tên của bạn
az storage account management-policy create --account-name "$SA" --resource-group "$RG" &#92;
  --policy @policy.json
az storage account management-policy show --account-name "$SA" --resource-group "$RG" -o json
# tầng của MỘT blob có thể đổi tay để thấy khác biệt (cần tầng Cool trở lên hợp lệ):
az storage blob set-tier --account-name "$SA" --container-name anh --name phong-b2.txt &#92;
  --tier Cool --auth-mode login</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>create</code> returns JSON with the two rules from <code>policy.json</code>; <code>show</code> prints the same two. Note: the policy runs once a day, so you will <em>not</em> see blobs change tier immediately — that is normal behaviour, not a bug. <strong>Done when:</strong> <code>show</code> returns exactly two rules.</p></div>
<h4>Step 5 — CLEAN UP (do not skip)</h4>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 5: DỌN — xoá cả resource group chỉ bằng một lệnh
set -euo pipefail
az group delete --name rg-labflow-storage --yes --no-wait</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the command returns at once (<code>--no-wait</code>); a few minutes later <code>az group exists --name rg-labflow-storage</code> prints <code>false</code>. <strong>Done when:</strong> the group has disappeared from the portal.</p></div>

<h3>What if…?</h3>
<ul>
<li><strong>What if you commit a URL containing <code>sig=</code> to GitHub?</strong> Treat it as a leaked secret: revoke it at once: rotate the account key if it was key-signed; if it was a user delegation SAS, revoke the user delegation keys with <code>az storage account revoke-delegation-keys --name &lt;account&gt; --resource-group &lt;group&gt;</code> (PowerShell: <code>Revoke-AzStorageAccountUserDelegationKeys</code>) — every live user delegation SAS stops working (including legitimate ones, so the app must request a new SAS); a short lifetime remains the first line of defence. Then clean the git history. Prevention: scan for secrets before pushing.</li>
<li><strong>What if the app returns 403 after you turn Shared Key off?</strong> The old app uses a connection string with the account key. Switch to a managed identity + data role (lesson 2.3).</li>
<li><strong>What if the whole internet must see an image (like a logo)?</strong> You may use a container at <code>blob</code> level in a <em>separate account that only holds public data</em>, preferably behind a CDN. Never share an account with internal data.</li>
<li><strong>What if you forget the lifecycle rule?</strong> Nothing breaks; Hot-tier storage cost just keeps running every month for data nobody reads.</li>
</ul>

<h3>How does cuongthai.com do this today, and when is this mechanism worth it?</h3>
<p>The images/videos of cuongthai.com live on Cloudflare R2 — a store that speaks the S3 protocol — so the "object store" is familiar from AWS. The R2 keys are long-lived secrets in the <code>.env</code> file on the VPS. On 10/10/2026, running tests/dev on a personal machine with the real R2 key left test junk in the production bucket (98 files had to be cleaned by hand); the fix was a storage "sandbox" whenever the environment is not production. The lesson parallel to this one: <em>one long-lived key that works everywhere</em> (like an account key) is exactly what makes it easy to touch production by accident; identity + narrow permission + short lifetime (RBAC, user delegation SAS) shrinks the blast radius.</p>
<p>cuongthai.com does not need Blob Storage today: one VPS + R2 + scripts is enough. The mechanism of this lesson is worth it when the project <em>runs on Azure</em> (the customer requires it, the data must sit inside their subscription), when many services/people need different rights on the same store, or when the customer demands proof that "no data is public" — then the flag <code>allowBlobPublicAccess=false</code> and the access log are the answer.</p>

<h3>How it is done at a company</h3>
<ul>
<li>The storage account sits in its own resource group, with <em>tags</em> for owner/environment/cost; its name follows the customer's convention (lesson 1.5).</li>
<li>Encryption at rest: Azure Storage automatically encrypts all data before writing it to disk with Microsoft-managed keys — always on, nothing to configure. If the customer insists on holding the key, use a <em>customer-managed key</em> (CMK) stored in Key Vault, covered in <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">lesson 6.4</a>; encryption in transit is HTTPS/TLS (set <code>--min-tls-version TLS1_2</code>).</li>
<li>Permissions are granted to a <em>group</em> (e.g. "labflow-dev-reader") at the storage account or container scope, not to individuals; apps use a managed identity.</li>
<li>Azure Policy blocks creating accounts that allow public access or enable Shared Key (lesson 1.5 — policy is how "nobody forgets the flag").</li>
<li>Budget + alerts per subscription; the lifecycle rule lives in the infrastructure code (Bicep/Terraform, chapter 10), not clicked by hand.</li>
<li>Interns are usually given Reader or Contributor on <em>one</em> resource group of the customer; reading blobs also needs a separate data role — ask your mentor instead of granting yourself a wide scope.</li>
</ul>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>(Intern/fresher)</strong> "How do a storage account, a container and a blob differ?" — Model answer: the account is the unit with a worldwide name and a <code>.blob.core.windows.net</code> address, holding many containers; a container groups blobs and is where the access level is set; a blob is the object. Follow-up: "Why is the account name globally unique?" — because it is part of the domain name. Common wrong answer: thinking a container is a "disk" or a real "folder".</li>
<li><strong>(Intern/fresher)</strong> "What is a SAS token? How does it differ from an AWS presigned URL?" — Model answer: a signature attached to a URL granting specific permission, scope and lifetime; Azure has three kinds, where a user delegation SAS is signed by an Entra identity and a service/account SAS is signed by the account key. Follow-up: "How do you revoke a SAS you already issued?" — a stored access policy for a service SAS, rotating the account key for a service SAS without a policy and for an account SAS, and for a user delegation SAS revoking the user delegation keys (<code>az storage account revoke-delegation-keys</code>), which kills every live user delegation SAS; a short lifetime is the first layer, not the only revocation route. Common wrong answer: "a SAS cannot be revoked" or "a SAS is always safe because it is signed".</li>
<li><strong>(1–2 years)</strong> "How do you make sure no blob is publicly accessible?" — Model answer: set <code>allowBlobPublicAccess=false</code> at account level (it overrides containers), enforce that flag on every account with Azure Policy, verify with Resource Graph/Defender. Follow-up: "What if a container is still marked <code>container</code>?" — it is still blocked, but the setting sits there waiting for someone to re-enable it. Common wrong answer: only switching it off on the container.</li>
<li><strong>(1–2 years)</strong> "Can a subscription Contributor read blobs?" — Model answer: not through Entra, because that needs a data role; but the role has <code>listKeys</code> so if Shared Key is still on they can read through the key. Follow-up: "How do you close that?" — <code>allowSharedKeyAccess=false</code> and use data roles + user delegation SAS. Common wrong answer: mixing up control plane and data plane.</li>
<li><strong>(3+ years)</strong> "Design photo sharing with outside customers that is safe and cheap." — Model answer: a separate account for externally shared data, the backend uses a managed identity to get a user delegation key and issues a one-blob SAS, short-lived, <code>r</code>, HTTPS; a lifecycle rule moves tiers/deletes; access logs; Shared Key off. Follow-up: "What if millions of people view the public release?" — put a CDN in front, with a separate public account holding only public content. Common wrong answer: one account holding everything.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Re-run <code>node chay/azd-6-1-storage/02-sas-sim.mjs</code> (if you have the lesson folder) or use the output table above: change the narrow SAS lifetime from 10 minutes to 15 minutes (edit the number <code>10</code> on line 44 of <code>02-sas-sim.mjs</code>) and predict line 9 and then line 10 before running: after 11 minutes, is the 15-minute narrow SAS still alive or dead, compared with the 60-minute wide SAS?</li>
<li>On your Azure account do Steps 1–3 of "Run it step by step" and note the HTTP codes of the three <code>curl</code> calls.</li>
<li>Add a third rule to <code>policy.json</code>: blobs with the prefix <code>log/</code> are deleted after 14 days; run <code>management-policy create</code> and then <code>show</code>.</li>
<li>Do Step 5 to clean up.</li>
</ol><p><strong>Done when:</strong> you can explain why the <code>phong-b2</code> link carrying the <code>phong-a1</code> signature is refused, <code>az storage account show</code> prints <code>publicAccess: false</code>, and the group <code>rg-labflow-storage</code> no longer exists.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Storage account</span><span class="v">The top-level unit holding blobs, files, queues and tables; it has a global name and its own address.</span></div>
<div class="kv"><span class="k">Container</span><span class="v">A group of blobs inside an account; where the public access level is set.</span></div>
<div class="kv"><span class="k">Blob (binary large object)</span><span class="v">One file in Blob Storage: block, append or page.</span></div>
<div class="kv"><span class="k">SAS (shared access signature)</span><span class="v">URL parameters granting time-limited, scope-limited permission.</span></div>
<div class="kv"><span class="k">User delegation SAS</span><span class="v">A SAS signed with an Entra identity; Microsoft recommends it.</span></div>
<div class="kv"><span class="k">Account key / Shared Key</span><span class="v">A long-lived key that opens everything; switch off when you can.</span></div>
<div class="kv"><span class="k">Access tier</span><span class="v">Hot, Cool, Cold, Archive — balancing storage price against read price.</span></div>
<div class="kv"><span class="k">Lifecycle policy</span><span class="v">JSON that moves blobs between tiers or deletes them by age in days.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Blob Storage ≈ S3; Azure's "bucket" is a <em>container</em>, inside a <em>storage account</em> with a global name.</li>
<li>The control plane (managing the account) differs from the data plane (reading blobs): Owner/Contributor cannot read blobs through Entra but do have <code>listKeys</code>.</li>
<li>A SAS is a secret with a clock: prefer a user delegation SAS, lifetime in minutes, one blob, permission <code>r</code>, HTTPS only.</li>
<li>Turn public access off at account level (<code>allowBlobPublicAccess=false</code>), set it explicitly rather than trusting defaults, and turn Shared Key off too when you can; data is always encrypted at rest (Microsoft keys, or CMK in lesson 6.4), and "not public" ≠ "not reachable": sensitive data also gets a private endpoint/firewall.</li>
<li>Cool/Cold/Archive have minimum stays of 30/90/180 days; deleting or changing tier early is charged.</li>
<li>A lifecycle rule runs once a day and only touches blobs it matches; every lab ends by deleting the resource group.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/storage/common/storage-sas-overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grant limited access with SAS — overview</span><span class="lc-sub">The three SAS kinds, the short-lifetime/least-privilege principles and how to revoke.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/storage/blobs/anonymous-read-access-prevent" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Prevent anonymous read access to containers and blobs</span><span class="lc-sub">The account-level switch, its relation to container access levels and the error codes of anonymous requests.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/storage/blobs/access-tiers-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🗄</span>
  <span class="lc-body"><span class="lc-title">Access tiers for blob data</span><span class="lc-sub">Hot/Cool/Cold/Archive, minimum stays, early deletion fees and rehydration.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/storage/blobs/lifecycle-management-overview" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">Lifecycle management overview</span><span class="lc-sub">How to write a move/delete policy and its once-a-day rhythm.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/storage" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Storage on Azure and AWS</span><span class="lc-sub">The official table comparing S3, EBS, EFS, Glacier with Azure services.</span></span>
</a>
<a class="link-card" href="https://www.wiz.io/blog/38-terabytes-of-private-data-accidentally-exposed-by-microsoft-ai-researchers" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">Wiz: 38TB of data accidentally exposed (09/2023)</span><span class="lc-sub">The original report on an over-broad account SAS valid until 2051 (a third-party source).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.1 · Storage account và Blob Storage</span>
<h2>Storage account và Blob Storage: ảnh nằm ở đâu, ai được đọc, và hết hạn thế nào</h2>
<p class="lead">Bài này trả lời một câu hỏi: LabFlow cần cất ảnh phòng lab và tệp báo cáo trên Azure thì cất vào đâu, ai được phép mở từng tệp, và làm sao để một đường link chia sẻ không biến thành cánh cửa mở mãi mãi? Học xong bạn dựng được <strong>storage account</strong> (tài khoản lưu trữ — "toà nhà kho" của Azure) và <strong>Blob Storage</strong> (kho object), phát <strong>SAS token</strong> (chữ ký truy cập có hạn) đúng cách, <strong>tắt truy cập công khai</strong>, và đặt <strong>luật vòng đời</strong> để dữ liệu cũ tự xuống tầng rẻ hoặc tự bị xoá.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-6-1-storage/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-6-1-storage/</code> rồi gõ.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-1-s3">Cloud AWS 2.1 — Bucket và object S3</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-3-quyen">Cloud AWS 2.3 — Quyền S3: Block Public Access, bucket policy, ACL và mã hoá</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-4-presigned">Cloud AWS 2.4 — URL ký sẵn</a>: object là cặp "key → byte" chứ không phải thư mục thật; bucket công khai là nguồn của hầu hết vụ lộ dữ liệu; URL ký sẵn cho một người ngoài mở đúng một tệp trong thời gian ngắn. Bài này không dạy lại ba ý đó. Nó trả lời câu tiếp theo: trên Azure, cùng ba việc ấy nằm ở đâu, tên là gì, và chỗ nào Azure khác hẳn.</p></div>
<p>Cần có trước (các bài của khoá này): lab và ngân sách ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>, role và phạm vi ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">bài 2.2</a>, managed identity ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">bài 2.3</a>. Dự phòng dữ liệu (LRS/ZRS/GRS) và Azure Files để dành cho <a href="/courses/azure-devops/learn?lessonSlug=azd-6-2-du-phong-files">bài 6.2</a>; Key Vault ở <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">bài 6.4</a>.</p>

<h3>Tuần đầu thực tập: "ảnh phòng lab bị vỡ sau cuối tuần" (tình huống giả định)</h3>
<p>Giả sử bạn là intern DevOps ở một dự án outsourcing cho khách hàng dùng Azure. Sáng thứ Hai, người dùng báo trang đặt phòng hiện toàn ô ảnh vỡ. Bạn mở thử một link ảnh, nhận lỗi từ chối truy cập. Bạn hỏi mentor, họ nói: "Link ảnh là SAS token backend sinh cách đây vài ngày, hạn đã hết." Không có ai hack, không có tệp nào mất. Chỉ là <strong>hạn dùng của chữ ký</strong> đã qua.</p>
<p>Câu chuyện này cho bạn ba thứ phải hiểu trong bài: ảnh nằm ở đâu (storage account → container → blob), ai được vào bằng cách nào (bốn cửa), và hạn dùng/phạm vi của link nghĩa là gì. Bản đồ của bài:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Storage account → container → blob</div><div class="lz-nsub">Nơi cất: tên toàn cầu, địa chỉ riêng, blob là "túi đồ" có tên</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bốn cách xin vào</div><div class="lz-nsub">Entra ID + RBAC, SAS, account key, ẩn danh — cái nào nên dùng, cái nào nên tắt</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">SAS: hạn ngắn, phạm vi hẹp</div><div class="lz-nsub">Một đường link kèm chữ ký; ký bằng danh tính (khuyến nghị) hay bằng khoá tài khoản (tránh)</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tắt truy cập công khai</div><div class="lz-nsub">Hai công tắc: cấp tài khoản và cấp container; công tắc tài khoản đè công tắc container</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Tầng lưu + luật vòng đời</div><div class="lz-nsub">Hot/Cool/Cold/Archive; dữ liệu cũ tự xuống tầng rẻ rồi tự xoá</div></div></div>
</div>

<h3>Bảng đối chiếu AWS ↔ Azure cho bài này</h3>
<table>
<thead><tr><th>Việc</th><th>AWS (bạn đã học)</th><th>Azure (bài này)</th></tr></thead>
<tbody>
<tr><td>Kho object</td><td>S3 bucket</td><td><strong>Container</strong> trong một <strong>storage account</strong>; dịch vụ tên là Blob Storage (trang Microsoft ghi: S3 → Blob Storage)</td></tr>
<tr><td>Chỗ đặt tên toàn cầu</td><td>Tên bucket duy nhất toàn cầu</td><td>Tên <em>storage account</em> duy nhất toàn cầu; tên container chỉ duy nhất trong tài khoản đó</td></tr>
<tr><td>Chặn công khai</td><td>Block Public Access (cấp tài khoản và bucket)</td><td>Thuộc tính <code>allowBlobPublicAccess</code> của tài khoản + mức truy cập của từng container</td></tr>
<tr><td>Link chia sẻ có hạn</td><td>Presigned URL (ký bằng thông tin xác thực IAM)</td><td><strong>SAS</strong> (user delegation SAS / service SAS / account SAS)</td></tr>
<tr><td>Quyền đọc/ghi object cho danh tính</td><td>IAM policy + bucket policy</td><td>Role dữ liệu của Azure RBAC: <em>Storage Blob Data Reader / Contributor / Owner</em></td></tr>
<tr><td>Hạ tầng sâu hơn nữa</td><td>S3 Standard-IA, Glacier Instant Retrieval, Glacier Flexible/Deep Archive</td><td>Tầng Cool, Cold, Archive (đối chiếu theo trang Microsoft về lưu trữ)</td></tr>
<tr><td>Luật chuyển tầng/xoá</td><td>S3 Lifecycle rule</td><td>Lifecycle management policy (JSON, gắn vào cả tài khoản)</td></tr>
<tr><td>Ổ đĩa / thư mục chung</td><td>EBS / EFS</td><td>Managed disks (không nằm trong storage account) / Azure Files (bài 6.2)</td></tr>
</tbody></table>

<h3>Storage account, container, blob: ba tầng của "toà nhà kho"</h3>
<p>Liên tưởng: <strong>storage account</strong> là một <em>toà nhà kho</em> có địa chỉ riêng trên internet; <strong>container</strong> là một <em>phòng</em> trong kho; <strong>blob</strong> (binary large object — object nhị phân lớn) là một <em>túi đồ</em> có nhãn tên. Bạn không "sửa một chiếc tất trong túi"; bạn thay cả túi.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Storage account</span><span class="lz-v">Tên 3–24 ký tự, chỉ chữ thường + số, duy nhất toàn cầu; địa chỉ blob: <code>https://&lt;tên-tài-khoản&gt;.blob.core.windows.net</code>; chọn loại, vùng, dự phòng, tầng mặc định</span></div>
<div class="lz-layer"><span class="lz-k">Container</span><span class="lz-v">Tên 3–63 ký tự, chữ thường, số, gạch nối; là nơi đặt mức truy cập (private/blob/container)</span></div>
<div class="lz-layer"><span class="lz-k">Blob</span><span class="lz-v">Block blob (tệp thường, tải lên, ảnh), append blob (ghi nối đuôi, như log), page blob (đĩa ảo cho VM)</span></div>
</div>
<p>Các điều cần nhớ, mỗi điều theo trang Microsoft Learn đã đọc ngày 09/12/2026:</p>
<ul>
<li><strong>Loại tài khoản nên dùng cho LabFlow:</strong> <em>Standard general-purpose v2</em> (GPv2) — loại đa dụng nhất. Loại cũ (GPv1, "Blob Storage" legacy) bị liệt vào "không khuyến nghị cho triển khai mới". Loại tài khoản <em>không đổi được</em> sau khi tạo.</li>
<li><strong>Tên tài khoản là địa chỉ web.</strong> Vì vậy nó công khai trong DNS: đừng đặt tên chứa bí mật hay tên khách hàng nhạy cảm.</li>
<li><strong>"Thư mục" vẫn là tên có dấu <code>/</code>.</strong> Giống S3: <code>anh/2026/phong-a1.jpg</code> là một tên dài. Riêng tài khoản bật <em>hierarchical namespace</em> (không gian tên phân cấp — nền của Data Lake Storage) mới có hệ tệp phân cấp thật; LabFlow không cần.</li>
<li><strong>Cỡ:</strong> một block blob lớn tới khoảng 190,7 TiB theo trang giới thiệu. Bạn gần như không chạm trần.</li>
<li><strong>Control plane khác data plane.</strong> Tạo/xoá tài khoản là <em>control plane</em> (mặt phẳng quản lý, qua ARM — bài 1.3). Đọc/ghi blob là <em>data plane</em> (mặt phẳng dữ liệu, gọi thẳng tới địa chỉ blob). Hai mặt phẳng có quyền riêng — đây là chỗ Azure khác S3 nhiều nhất và là nguồn của phần lớn nhầm lẫn bên dưới.</li>
</ul>
<div class="callout ok"><p>Dự phòng (LRS/ZRS/GRS: sao dữ liệu mấy bản, ở đâu) chọn lúc tạo tài khoản; bài 6.1 dùng <code>Standard_LRS</code> (sao nhiều bản trong một trung tâm dữ liệu) cho rẻ trong lab. Cách chọn cho thật sự nằm ở <a href="/courses/azure-devops/learn?lessonSlug=azd-6-2-du-phong-files">bài 6.2</a>.</p></div>

<h3>Bốn cách "xin vào" một blob</h3>
<p>Liên tưởng: kho có bốn kiểu cửa. <strong>Thẻ nhân viên</strong> (Entra ID + RBAC): bảo vệ biết bạn là ai, tra sổ quyền. <strong>Vé có giờ</strong> (SAS): ai cầm vé, vào đúng chỗ, tới giờ hết hạn. <strong>Chìa khoá vạn năng</strong> (account key): ai có, mở được mọi phòng. <strong>Cửa không khoá</strong> (truy cập ẩn danh): ai đi qua cũng vào.</p>
<table>
<thead><tr><th>Cách vào</th><th>Ai/cái gì chứng minh</th><th>Nên dùng?</th></tr></thead>
<tbody>
<tr><td>Entra ID + role dữ liệu</td><td>Danh tính (người, app, managed identity) + <em>Storage Blob Data Reader/Contributor/Owner</em></td><td>Có — mặc định cho app và người</td></tr>
<tr><td>User delegation SAS</td><td>Chữ ký bằng danh tính Entra, qua một <em>user delegation key</em></td><td>Có — khi phải đưa link cho người ngoài</td></tr>
<tr><td>Service SAS / account SAS</td><td>Ký bằng <em>account key</em> của tài khoản</td><td>Tránh — gắn với khoá vạn năng</td></tr>
<tr><td>Account key (Shared Key)</td><td>Một khoá dài sống lâu, mở mọi thứ trong tài khoản</td><td>Tắt nếu được</td></tr>
<tr><td>Ẩn danh</td><td>Không gì cả</td><td>Chỉ cho dữ liệu thật sự công khai; thường nên tắt</td></tr>
</tbody></table>
<p><strong>Bẫy vai trò (rất hay gặp khi mới học):</strong> <em>Owner</em>, <em>Contributor</em>, <em>Storage Account Contributor</em> quản lý tài khoản nhưng <strong>không</strong> cho đọc blob bằng Entra. Muốn đọc phải có role dữ liệu như <em>Storage Blob Data Reader</em>. Tuy vậy Microsoft ghi rõ các role quản lý đó có quyền <code>listKeys</code> — lấy được account key và qua đó đọc mọi thứ bằng Shared Key. Nghĩa là một Contributor "không đọc được blob" vẫn đọc được <em>nếu Shared Key còn bật</em>. Tắt Shared Key chặn lối vòng này.</p>
<p>Mô phỏng dưới đây đọc đúng quy tắc của ba trang Microsoft (đọc từ <code>cau-hinh.json</code> trong thư mục bài): ba cấu hình tài khoản, sáu kiểu người xin vào. Output đã cắt bớt (dòng <code>…</code>); mô phỏng bỏ qua firewall, mã lỗi cụ thể và thời gian lan truyền quyền.</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/storage/blobs/anonymous-read-access-prevent và shared-key-authorization-prevent
== tài khoản A-lo-long: public=true sharedKey=true containers={"anh":"container","bao-cao":"private"}
  [anh/đọc blob]
    ẩn danh            CHO
    account key        CHO (mọi thứ)
    service SAS        CHO (theo SAS)
    user-deleg SAS     CHO (theo SAS)
    Entra+Data Reader  CHO
    Entra+Owner        TỪ CHỐI, nhưng listKeys→key→CHO
…
== tài khoản B-tat-cong-khai: public=false sharedKey=true containers={"anh":"container","bao-cao":"private"}
  [anh/đọc blob]
    ẩn danh            TỪ CHỐI
    account key        CHO (mọi thứ)
    service SAS        CHO (theo SAS)
    user-deleg SAS     CHO (theo SAS)
    Entra+Data Reader  CHO
    Entra+Owner        TỪ CHỐI, nhưng listKeys→key→CHO
…
== tài khoản C-chat: public=false sharedKey=false containers={"anh":"private","bao-cao":"private"}
  [anh/đọc blob]
    ẩn danh            TỪ CHỐI
    account key        TỪ CHỐI
    service SAS        TỪ CHỐI
    user-deleg SAS     CHO (theo SAS)
    Entra+Data Reader  CHO
    Entra+Owner        TỪ CHỐI</div>
<p>Đọc chậm: cấu hình A (lỏng) cho cả người lạ đọc; B (tắt công khai) đã chặn ẩn danh nhưng Owner vẫn đi vòng qua key; C (tắt cả công khai lẫn Shared Key) chỉ còn danh tính và user delegation SAS vào được. Cấu hình C là đích của bài.</p>

<h3>SAS: chiếc vé có giờ</h3>
<p><strong>SAS</strong> (shared access signature — chữ ký truy cập chia sẻ) là một chuỗi tham số gắn vào đuôi URL. Trong chuỗi có ba thứ người học nên đọc được: <code>sp</code> (permissions — quyền), <code>se</code> (signed expiry — hạn hết), và chữ ký. Trang Microsoft nêu rõ <code>st</code> (giờ bắt đầu), <code>se</code> (giờ hết) và <code>sip</code> (dải IP được phép); phần còn lại như <code>sr</code> (phạm vi) và <code>spr</code> (giao thức) bạn sẽ thấy trong URL thật. Liên tưởng: vé xem phim ghi <em>phòng nào, ghế nào, giờ nào</em>, có dấu đóng của rạp — sửa ghế trên vé là dấu không khớp.</p>
<h4>Ba loại SAS</h4>
<table>
<thead><tr><th>Loại</th><th>Ký bằng</th><th>Ghi chú</th></tr></thead>
<tbody>
<tr><td>User delegation SAS</td><td>Danh tính Entra (qua user delegation key)</td><td>Microsoft khuyến nghị dùng khi có thể; dùng cho Blob (cả Data Lake Storage), các dịch vụ khác tuỳ phiên bản — xem trang Learn; người ký cần quyền lấy user delegation key: <em>Storage Blob Delegator</em> là role chuyên cho việc này, còn <em>Storage Blob Data Reader/Contributor/Owner</em> cũng đã gồm quyền đó (nên lab dùng Data Contributor là đủ)</td></tr>
<tr><td>Service SAS</td><td>Account key</td><td>Giới hạn một dịch vụ (vd Blob); có thể gắn <em>stored access policy</em> để thu hồi</td></tr>
<tr><td>Account SAS</td><td>Account key</td><td>Phạm vi rộng (nhiều dịch vụ trong tài khoản); không dùng stored access policy</td></tr>
</tbody></table>
<h4>Thu hồi theo từng loại SAS</h4>
<p>Lỡ phát nhầm một SAS thì thu hồi thế nào phụ thuộc loại SAS — đây là câu hay bị hỏi nhất:</p>
<table>
<thead><tr><th>Loại</th><th>Cách thu hồi</th><th>Hậu quả</th></tr></thead>
<tbody>
<tr><td>User delegation SAS</td><td>Thu hồi user delegation key: <code>az storage account revoke-delegation-keys --name &lt;account&gt; --resource-group &lt;group&gt;</code> (PowerShell: <code>Revoke-AzStorageAccountUserDelegationKeys</code>); hoặc chờ hết hạn ngắn</td><td>Mọi user delegation SAS đang sống của tài khoản mất hiệu lực; app xin lại key mới. Không đụng account key</td></tr>
<tr><td>Service SAS có stored access policy</td><td>Sửa hạn hoặc xoá policy đó</td><td>Chỉ các SAS gắn policy ấy chết</td></tr>
<tr><td>Service SAS không policy / account SAS</td><td>Đổi (rotate) account key đã ký</td><td>Mọi SAS và mọi app dùng key đó hỏng cùng lúc</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Backend đăng nhập bằng danh tính</span><span class="lz-d">Managed identity (trên Azure) hoặc <code>az login</code> (trên máy). Không có khoá nào trong mã</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Xin user delegation key</span><span class="lz-d">Một khoá tạm do Entra cấp; cần quyền như Storage Blob Delegator</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ký SAS cho đúng một blob</span><span class="lz-d">Quyền <code>r</code>, hạn 15 phút, chỉ HTTPS (mã đặt <code>protocol: SASProtocol.Https</code>)</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Trình duyệt gọi URL + SAS</span><span class="lz-d">Storage kiểm chữ ký, hạn, quyền, phạm vi rồi mới trả blob</span></div>
</div>
<h4>Xem nó chạy: hạn hết và phạm vi hẹp</h4>
<p>Azure Storage thật không chạy được ở máy soạn, nên đây là <strong>mô phỏng Node</strong> (cổng 20450 trên 127.0.0.1, tự đóng): ký bằng HMAC với quy tắc "đổi tham số thì chữ ký sai, quá hạn thì từ chối, ngoài phạm vi thì từ chối, thiếu quyền thì từ chối". Chuỗi-để-ký thật của Azure <em>khác</em>; mô phỏng chỉ giữ hành vi. Đồng hồ trong mô phỏng là giả (tua 11 phút) để kết quả lặp lại được.</p>
<div class="out">MÔ PHỎNG (không phải Azure Storage thật) — quy tắc theo learn.microsoft.com/azure/storage/common/storage-sas-overview
1. không có SAS, GET anh/phong-a1.jpg          -&gt; 401 không có SAS (ẩn danh)
2. SAS hẹp (đúng blob, r, 10 phút) GET đúng blob -&gt; 200 JPG-A1
3. SAS hẹp GET blob KHÁC (phong-b2)            -&gt; 403 SAS không phủ blob này
4. SAS hẹp (chỉ r) PUT ghi đè                  -&gt; 403 SAS thiếu quyền "w"
5. SAS rộng (anh/, r) GET bao-cao/luong.csv    -&gt; 403 SAS không phủ blob này
6. SAS rộng GET anh/phong-b2.jpg               -&gt; 200 JPG-B2
7. sửa sp=r thành sp=rwd, giữ nguyên sig, PUT  -&gt; 403 chữ ký sai (tham số bị sửa?)
8. sửa se thành năm 2051, giữ sig, GET         -&gt; 403 chữ ký sai (tham số bị sửa?)
9. sau 11 phút: SAS hẹp (hạn 10 phút) GET      -&gt; 403 SAS đã hết hạn
10. sau 11 phút: SAS rộng (hạn 60 phút) GET    -&gt; 200 JPG-A1</div>
<p>Đọc từng dòng: (2) SAS hẹp mở đúng blob; (3) đổi sang blob khác thì không; (4) SAS chỉ có <code>r</code> nên không ghi đè được; (5) SAS "rộng" phủ cả <code>anh/</code> nhưng vẫn không chạm <code>bao-cao/</code>; (7)(8) sửa quyền hay sửa hạn mà giữ nguyên chữ ký thì chữ ký sai; (9)(10) sau 11 phút SAS 10 phút chết còn SAS 60 phút sống — <strong>hạn ngắn là thứ thu hồi đáng tin nhất</strong>.</p>
<h4>Tạo SAS từ code Node/TypeScript (mã in, không chạy trong bài)</h4>
<pre><code class="language-typescript">import { BlobServiceClient, BlobSASPermissions, SASProtocol, generateBlobSASQueryParameters } from '@azure/storage-blob';
import { DefaultAzureCredential } from '@azure/identity';

// Chạy dưới managed identity (trên Azure) hoặc &#96;az login&#96; (trên máy bạn). Không có khoá nào trong mã.
export async function taoUrlDoc(account: string, container: string, blob: string): Promise&lt;string&gt; {
  const service = new BlobServiceClient(&#96;https://&#36;{account}.blob.core.windows.net&#96;, new DefaultAzureCredential());
  const startsOn = new Date(Date.now() - 5 * 60_000); // lùi 5 phút phòng lệch đồng hồ
  const expiresOn = new Date(Date.now() + 15 * 60_000);
  const key = await service.getUserDelegationKey(startsOn, expiresOn);
  const sas = generateBlobSASQueryParameters(
    { containerName: container, blobName: blob, permissions: BlobSASPermissions.parse('r'), protocol: SASProtocol.Https, startsOn, expiresOn },
    key,
    account,
  ).toString();
  return &#96;https://&#36;{account}.blob.core.windows.net/&#36;{container}/&#36;{blob}?&#36;{sas}&#96;;
}</code></pre>
<p>(Đoạn này không chạy trong bài — cần gói <code>@azure/storage-blob</code>, <code>@azure/identity</code> và một storage account thật; hành vi tương đương đã chạy ở mô phỏng phía trên. Với Spring Boot bạn dùng SDK Java tương ứng — cùng ba bước.)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — SAS "cho tiện" hạn 30 năm, phủ cả tài khoản.</strong> Account SAS ký bằng account key có thể phủ mọi container, quyền ghi/xoá, hạn rất xa. Theo Microsoft, không có SAS nào gắn <em>stored access policy</em> thì muốn vô hiệu hoá phải đổi account key — kéo theo mọi nơi dùng key đó hỏng. Cách tránh: ưu tiên user delegation SAS, hạn tính bằng phút/giờ, quyền tối thiểu (<code>r</code>), đúng một blob, chỉ HTTPS (<code>--https-only</code>), và đặt <em>SAS expiration policy</em> cho tài khoản <strong>để phát hiện</strong> SAS vượt hạn. Lưu ý: theo mặc định policy này chỉ <em>ghi log</em> vi phạm (hành động Log), <strong>không từ chối</strong> SAS. Muốn chặn thật thì dùng thêm Azure Policy với effect <code>deny</code>, hoặc để app chỉ ký SAS ngắn.</p></div>
<h4>Các nguyên tắc Microsoft nêu trong trang tổng quan SAS</h4>
<ul>
<li>Luôn dùng HTTPS khi tạo và phát SAS.</li>
<li>Dùng user delegation SAS khi có thể.</li>
<li>Có kế hoạch thu hồi cho mọi SAS; với service SAS, tạo stored access policy (tối đa năm policy mỗi container).</li>
<li>Đặt chính sách hạn SAS cho storage account; hạn gần cho SAS ad hoc.</li>
<li>Để client tự xin SAS mới khi cần thay vì phát SAS dài hạn.</li>
<li>Cẩn thận giờ bắt đầu: để dự phòng lệch đồng hồ, lùi giờ bắt đầu khoảng vài phút (đoạn SDK trên lùi 5 phút).</li>
<li>Cấp quyền ít nhất có thể; ưu tiên SAS chỉ đọc.</li>
</ul>

<h3>Sự cố thật: một SAS token quá rộng, hạn tới 2051</h3>
<p>Tháng 9/2023 hãng bảo mật Wiz công bố bài "38TB of data accidentally exposed by Microsoft AI researchers" (18/09/2023). Dưới đây là điều <strong>báo cáo của Wiz</strong> nêu; Microsoft cũng có bài tường thuật trên blog MSRC nhưng lúc soạn tôi không mở được bài đó nên chỉ dùng chi tiết từ Wiz:</p>
<ul>
<li>Một kho GitHub của tổ chức Microsoft (nhóm nghiên cứu AI) hướng dẫn tải model từ một đường link Azure Storage. Link đó dùng <strong>account SAS</strong> phủ <em>cả storage account</em> chứ không chỉ tệp model, với quyền rất rộng (không chỉ đọc).</li>
<li>Theo Wiz, token được đưa lên GitHub 20/07/2020 với hạn 05/10/2021; ngày 06/10/2021 hạn bị đổi thành 06/10/2051 — tức "hợp lệ tới 2051".</li>
<li>Tài khoản chứa khoảng 38 TB dữ liệu riêng, trong đó có bản sao lưu máy tính của hai nhân viên, mật khẩu/khoá bí mật và tin nhắn Teams nội bộ (Wiz nêu số lượng cụ thể trong bài của họ).</li>
<li>Wiz báo cho MSRC 22/06/2023; theo Wiz, token bị vô hiệu hoá 24/06/2023 và được thay trên GitHub ngày 07/07/2023.</li>
<li>Khuyến nghị của Wiz: tránh account SAS để chia sẻ ra ngoài; dùng service SAS với stored access policy hoặc user delegation SAS; tạo tài khoản riêng cho dữ liệu chia sẻ ra ngoài; quét bí mật trong mã nguồn.</li>
</ul>
<p>Bài học áp vào lab của bạn: (1) SAS là bí mật thật, ai nhặt được link là dùng được; (2) <strong>phạm vi</strong> (một blob hay cả tài khoản) và <strong>hạn</strong> (phút hay thập kỷ) là hai núm bạn tự vặn; (3) dữ liệu "cần chia sẻ ra ngoài" nên nằm ở tài khoản riêng, không chung với dữ liệu nội bộ; (4) quét repo tìm chuỗi <code>sig=</code> trước khi push (bạn đã quen với gitleaks ở khoá bảo mật).</p>

<h3>Tắt truy cập công khai: hai công tắc</h3>
<p>Mặc định bạn nên coi mọi blob là riêng tư. Truy cập ẩn danh có <strong>hai lớp công tắc</strong>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lớp 1</span><span class="lz-t">Tài khoản: <code>allowBlobPublicAccess</code></span><span class="lz-d">Đặt <code>false</code> thì không container nào của tài khoản nhận được request ẩn danh — công tắc này đè công tắc container</span></div>
<div class="lz-step"><span class="lz-k">Lớp 2</span><span class="lz-t">Container: <code>--public-access</code></span><span class="lz-d"><code>off</code> (private), <code>blob</code> (đọc blob nếu biết tên, không liệt kê), <code>container</code> (đọc và liệt kê)</span></div>
<div class="lz-step"><span class="lz-k">Kết quả</span><span class="lz-t">Chỉ khi cả hai cho phép</span><span class="lz-d">Ẩn danh mới đọc được; ghi thì không bao giờ</span></div>
</div>
<p>Tương ứng AWS: lớp 1 gần giống <em>Block Public Access</em> cấp tài khoản, lớp 2 giống bucket policy cho <code>Principal: *</code>. Mức <code>container</code> mô phỏng đúng lỗi kinh điển ở bài AWS 2.3: cho đọc còn cho <em>liệt kê</em>, nên ai cũng thấy danh sách mọi tệp.</p>
<p>Chi tiết cần nhớ theo trang Microsoft: khi tắt ở cấp tài khoản, các container đã đặt công khai sẽ ngừng nhận request ẩn danh nhưng <em>cài đặt của container không tự bị xoá</em>; với dịch vụ phiên bản mới, request ẩn danh bị từ chối nhận mã 401. Container đặc biệt <code>$web</code> của static website luôn công khai và không bị công tắc này tác động.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc nhầm "mặc định" rồi không đặt cờ.</strong> Phần trợ giúp của Azure CLI 2.93.0 (chạy thật ở dưới) viết giá trị mặc định của <code>--allow-blob-public-access</code> là <code>null</code>, "tương đương true". Đừng hiểu câu đó là "tài khoản mới tạo mặc định cho phép công khai": theo Microsoft, tài khoản tạo từ tháng 11/2023 mặc định <em>không</em> cho truy cập công khai ở cấp tài khoản, dòng help của CLI chỉ là chữ cũ. Ngược lại, tài khoản cũ hơn có thể đang cho phép, và bạn không nên đoán. Cách tránh: <strong>luôn đặt <code>--allow-blob-public-access false</code> rõ ràng và đọc lại bằng <code>az storage account show</code></strong>; đừng suy từ mặc định — dù mặc định đó mở hay đóng.</p></div>
<p>Đây là phần trợ giúp thật của Azure CLI 2.93.0 (chạy <code>az … --help</code> không cần đăng nhập, đã cắt vừa dòng):</p>
<div class="out">== az storage account create
--allow-blob-public-access : Allow or disallow public access to all blobs or containers in the storage account. The default value for this property is null, which is equivalent to true. When true, containers in the account may be configured for public access. Note that setting this property to true does not enable anonymous acce
--allow-shared-key-access -k : Indicate whether the storage account permits requests to be authorized with the account access key via Shared Key. If false, then all requests, including shared access signatures, must be authorized with Azure Active Directory (Azure AD). The default value is null, which is equivalent to true. Allo
--min-tls-version : The minimum TLS version to be permitted on requests to storage. The default interpretation is TLS 1.0 for this property. Allowed values: TLS1_0, TLS1_1, TLS1_2, TLS1_3.
…
== az storage container create
--public-access : Specifies whether data in the container may be accessed publicly. Allowed values: blob, container, off.
…
== az storage blob generate-sas
--as-user : Indicates that this command return the SAS signed with the user delegation key. The expiry parameter and '--auth-mode login' are required if this argument is specified.
--https-only : Only permit requests made with the HTTPS protocol. If omitted, requests from both the HTTP and HTTPS protocol are permitted.</div>
<p>Hai điều rút ra từ đó: <code>--min-tls-version</code> mặc định hiểu là TLS 1.0 nên hãy đặt <code>TLS1_2</code> (hoặc cao hơn); và <code>--allow-shared-key-access false</code> nghĩa là mọi request — kể cả SAS ký bằng key — phải xác thực qua Microsoft Entra (user delegation SAS là ngoại lệ vì vốn ký bằng Entra).</p>
<div class="callout warn"><p><strong>Tắt ẩn danh ≠ tắt mạng.</strong> Hai công tắc trên chỉ trả lời "người không có danh tính có đọc được không". Còn <em>ai gọi tới được</em> địa chỉ <code>.blob.core.windows.net</code> là chuyện của lớp mạng: <strong>storage firewall</strong> (đặt "Public network access" chỉ cho các dải IP/VNet bạn chọn, hoặc tắt hẳn) và <strong>private endpoint</strong> (cho tài khoản một IP riêng trong VNet của bạn — xem <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">bài 3.2</a>). Dữ liệu nhạy cảm nên thêm private endpoint hoặc firewall theo IP/VNet; mô phỏng ma trận ở trên bỏ qua firewall nên không cho thấy lớp này.</p></div>

<h3>Tầng lưu và vòng đời dữ liệu</h3>
<p>Cùng một blob có thể nằm ở các <strong>access tier</strong> (tầng truy cập) khác nhau: tầng đắt thì đọc rẻ, tầng rẻ thì đọc đắt. Liên tưởng: tủ lạnh nhà bạn (Hot — lấy ngay), kho lạnh (Cool/Cold — rẻ hơn, lấy tốn công hơn), kho lưu trữ ngoại ô (Archive — rẻ nhất, gọi xe đi lấy cả buổi).</p>
<table>
<thead><tr><th>Tầng</th><th>Online?</th><th>Ở tối thiểu</th><th>Hợp với</th><th>Gần với AWS</th></tr></thead>
<tbody>
<tr><td>Hot</td><td>Có</td><td>—</td><td>Dữ liệu dùng thường xuyên (ảnh phòng đang hiển thị)</td><td>S3 Standard</td></tr>
<tr><td>Cool</td><td>Có</td><td>30 ngày</td><td>Ít đọc, cần nhanh khi đọc</td><td>S3 Standard-IA</td></tr>
<tr><td>Cold</td><td>Có</td><td>90 ngày</td><td>Hiếm đọc, vẫn cần đọc tức thì</td><td>Glacier Instant Retrieval</td></tr>
<tr><td>Archive</td><td>Không (offline)</td><td>180 ngày</td><td>Lưu pháp lý, sao lưu cũ</td><td>Glacier Flexible / Deep Archive</td></tr>
</tbody></table>
<p>Ba điều tránh bị "đắt ngầm": (1) <strong>phí xoá sớm</strong> — xoá, ghi đè hoặc đổi tầng trước số ngày tối thiểu thì bị tính phần còn thiếu (ví dụ của chính trang Microsoft: blob archive xoá sau 45 ngày bị tính thêm 135 ngày); (2) <strong>Archive không đọc được</strong> — phải <em>rehydrate</em> (hồi lại: sao blob từ Archive về tầng online để đọc được) sang Hot/Cool/Cold, trang Microsoft ghi có thể mất tới 15 giờ tuỳ mức ưu tiên — ví dụ khách hỏi lại hợp đồng đã Archive, bạn bấm rehydrate rồi chờ vài giờ mới mở được; (3) tầng Archive không hỗ trợ tài khoản dự phòng ZRS/GZRS/RA-GZRS (ZRS/GZRS/RA-GZRS là kiểu sao dữ liệu qua nhiều zone/vùng, sẽ học ở <a href="/courses/azure-devops/learn?lessonSlug=azd-6-2-du-phong-files">bài 6.2</a>; bây giờ chỉ cần nhớ: loại dự phòng đó thì không dùng Archive). Giá từng tầng đổi theo thời gian: xem trang giá chính thức, bài này không chép số.</p>
<p><strong>Lifecycle management policy</strong> (chính sách quản lý vòng đời) là một tệp JSON gắn vào <em>cả tài khoản</em>, gồm các rule: "blob khớp tiền tố này, sau N ngày kể từ lần sửa cuối thì chuyển sang Cool/Archive hoặc xoá". Azure chạy policy mỗi ngày một lần; thêm/sửa rule có thể mất tới 24 giờ mới có hiệu lực; một policy tối đa 100 rule và phải đọc/ghi nguyên cả tệp.</p>
<pre><code class="language-json">{
  "rules": [
    {
      "name": "anh-cu-xuong-tang",
      "enabled": true,
      "type": "Lifecycle",
      "definition": {
        "filters": {
          "blobTypes": [ "blockBlob" ],
          "prefixMatch": [ "anh/" ]
        },
        "actions": {
          "baseBlob": {
            "tierToCool": { "daysAfterModificationGreaterThan": 30 },
            "tierToArchive": { "daysAfterModificationGreaterThan": 180 },
            "delete": { "daysAfterModificationGreaterThan": 730 }
          }
        }
      }
    },
    {
      "name": "tam-xoa-sau-7-ngay",
      "enabled": true,
      "type": "Lifecycle",
      "definition": {
        "filters": {
          "blobTypes": [ "blockBlob" ],
          "prefixMatch": [ "tam/" ]
        },
        "actions": {
          "baseBlob": {
            "delete": { "daysAfterModificationGreaterThan": 7 }
          }
        }
      }
    }
  ]
}</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ngày 0</span><span class="lz-t">Tải lên → Hot</span><span class="lz-d">Ảnh phòng mới dùng nhiều</span></div>
<div class="lz-step"><span class="lz-k">Sau &gt; 30 ngày</span><span class="lz-t">→ Cool</span><span class="lz-d">Ít người xem</span></div>
<div class="lz-step"><span class="lz-k">Sau &gt; 180 ngày</span><span class="lz-t">→ Archive</span><span class="lz-d">Chỉ giữ để tra cứu</span></div>
<div class="lz-step"><span class="lz-k">Sau &gt; 730 ngày</span><span class="lz-t">Xoá</span><span class="lz-d">Hết nghĩa vụ giữ</span></div>
</div>
<p>Mô phỏng Node dưới đây đọc <em>chính <code>policy.json</code> ở trên</em>, áp cho tám blob có tuổi khác nhau và tính phí xoá sớm. Nó giữ quy tắc lọc theo tiền tố/loại blob và điều kiện "lớn hơn N ngày"; bỏ qua độ trễ 24 giờ, rehydrate, version/snapshot và tiền. (Khoá <code>tierToCool</code>, <code>tierToArchive</code>, <code>daysAfterModificationGreaterThan</code> và cấu trúc <code>rules → definition → filters/actions → baseBlob</code> theo trang Microsoft; khoá <code>delete</code> kiểm lại ở trang policy xoá khi dùng thật.)</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/storage/blobs/lifecycle-management-overview
policy.json: 2 rule — anh-cu-xuong-tang, tam-xoa-sau-7-ngay

tên blob                 tuổi(ngày)  kết quả sau lần chạy kế tiếp
anh/phong-a1.jpg          10          Hot (rule khớp nhưng chưa đủ ngày)
anh/phong-a1.jpg          30          Hot (rule khớp nhưng chưa đủ ngày)
anh/hoi-xua.jpg           31          → Cool
anh/nam-ngoai.jpg         181         → Archive
anh/cu-lam.jpg            731         XOÁ
tam/export.csv            7           Hot (rule khớp nhưng chưa đủ ngày)
tam/export.csv            8           XOÁ
bao-cao/luong.csv         900         Hot (không rule nào khớp)

Phí xoá sớm (theo tỷ lệ): số ngày lưu còn thiếu so với mức tối thiểu của tầng
  xoá/đổi tầng Archive sau 45 ngày ⇒ tính thêm 135 ngày lưu trữ
  xoá/đổi tầng Archive sau 200 ngày ⇒ tính thêm 0 ngày lưu trữ
  xoá/đổi tầng Cool sau 10 ngày ⇒ tính thêm 20 ngày lưu trữ
  xoá/đổi tầng Cold sau 60 ngày ⇒ tính thêm 30 ngày lưu trữ</div>
<p>Chú ý dòng cuối của bảng: <code>bao-cao/luong.csv</code> tuổi 900 ngày vẫn ở Hot vì <strong>không rule nào khớp tiền tố của nó</strong>. Luật vòng đời chỉ tác động tệp bạn đã nói tới — không có "dọn tất cả".</p>
<div class="callout ok"><p>Soft delete (giữ blob đã xoá trong một khoảng ngày, 1–365 ngày theo trang) và versioning (giữ phiên bản cũ) là hai lưới đỡ khác khi lỡ xoá/ghi đè nhầm; chúng và chi phí kèm theo sẽ nói kỹ ở <a href="/courses/azure-devops/learn?lessonSlug=azd-6-2-du-phong-files">bài 6.2</a>.</p></div>

<h3>Chạy thử từng bước (trên tài khoản Azure của bạn)</h3>
<p>Cần lab dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> (đã đăng nhập <code>az login</code>, đã đặt ngân sách). Mọi tài nguyên nằm trong một resource group riêng để xoá bằng một lệnh. <strong>Các lệnh dưới đây chạm tài khoản thật nên máy soạn không chạy được;</strong> bạn tự chạy và đối chiếu "cần thấy" bằng lời.</p>
<h4>Bước 1 — Resource group + storage account "chặt"</h4>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 1: resource group riêng + storage account "chặt" ngay từ lúc tạo
set -euo pipefail
RG=rg-labflow-storage
LOC=southeastasia
SA="stlabflow$(date +%s | tail -c 7)"   # tên: 3-24 ký tự, chỉ chữ thường + số, duy nhất toàn cầu
echo "Storage account: $SA"

az group create --name "$RG" --location "$LOC" &#92;
  --tags project=labflow owner=cuong env=lab
az storage account create --name "$SA" --resource-group "$RG" --location "$LOC" &#92;
  --sku Standard_LRS --kind StorageV2 &#92;
  --allow-blob-public-access false &#92;
  --allow-shared-key-access false &#92;
  --min-tls-version TLS1_2
az storage account show --name "$SA" --resource-group "$RG" &#92;
  --query "{publicAccess:allowBlobPublicAccess, sharedKey:allowSharedKeyAccess, tls:minimumTlsVersion}" -o json</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh tạo xong không báo lỗi; lệnh <code>show</code> cuối in JSON có <code>publicAccess</code> là <code>false</code>, <code>sharedKey</code> là <code>false</code>, <code>tls</code> là <code>TLS1_2</code>. <strong>Đạt khi:</strong> ba giá trị đúng như trên. Nếu tên tài khoản bị từ chối vì đã tồn tại, chạy lại để sinh hậu tố khác.</p></div>
<h4>Bước 2 — Tự cấp quyền dữ liệu, tạo container, tải lên, thử đọc như người lạ</h4>
<p>Điền tên tài khoản vào <code>SA=</code> (bản in có chỗ <code>XXXXXX</code>). Bạn là chủ tài khoản nhưng <em>vẫn</em> cần role dữ liệu — đúng điều ở phần "Bẫy vai trò" phía trên.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 2: tự cấp cho MÌNH quyền dữ liệu (control plane không tự đọc được blob), tạo container, tải lên
set -euo pipefail
RG=rg-labflow-storage
SA=stlabflowXXXXXX        # thay bằng tên in ra ở bước 1
ME=$(az ad signed-in-user show --query id -o tsv)
SCOPE=$(az storage account show --name "$SA" --resource-group "$RG" --query id -o tsv)

az role assignment create --assignee-object-id "$ME" --assignee-principal-type User &#92;
  --role "Storage Blob Data Contributor" --scope "$SCOPE"
echo "Đợi vài phút cho quyền có hiệu lực rồi chạy tiếp (có thể tới 10 phút)."

echo "ảnh phòng A1 (giả)" &gt; phong-a1.txt
echo "ảnh phòng B2 (giả)" &gt; phong-b2.txt
# quyền mới gán có thể cần tới 10 phút: tự thử lại mỗi 30 giây (new role: retry every 30 s, up to 10 min)
for _ in $(seq 1 20); do
  az storage container create --account-name "$SA" --name anh --auth-mode login --public-access off &amp;&amp; break
  sleep 30
done
az storage blob upload --account-name "$SA" --container-name anh --name phong-a1.txt &#92;
  --file phong-a1.txt --auth-mode login --overwrite
az storage blob upload --account-name "$SA" --container-name anh --name phong-b2.txt &#92;
  --file phong-b2.txt --auth-mode login --overwrite

# người lạ (không đăng nhập, không SAS) thử đọc:
curl -s -o /dev/null -w '%{http_code}&#92;n' "https://$SA.blob.core.windows.net/anh/phong-a1.txt"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh gán role thành công; sau vài phút (Microsoft ghi có thể tới 10 phút, chỗ khác ghi tới 30 phút) tạo container và tải hai tệp lên được. Nếu báo thiếu quyền ngay sau khi gán, đợi thêm rồi chạy lại. Lệnh <code>curl</code> cuối <strong>không</strong> được in <code>200</code> (mã cụ thể tuỳ phiên bản dịch vụ). <strong>Đạt khi:</strong> bạn đọc được blob bằng danh tính của mình nhưng người lạ thì không.</p></div>
<h4>Bước 3 — Phát một user delegation SAS hẹp</h4>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 3: user delegation SAS — đọc đúng MỘT blob, 15 phút, chỉ HTTPS
set -euo pipefail
SA=stlabflowXXXXXX        # thay bằng tên của bạn
EXP=$(node -e "console.log(new Date(Date.now()+15*60000).toISOString().slice(0,16)+'Z')")
URL=$(az storage blob generate-sas --account-name "$SA" --container-name anh --name phong-a1.txt &#92;
  --permissions r --expiry "$EXP" --https-only --as-user --auth-mode login --full-uri -o tsv)

curl -s -w '&#92;n%{http_code}&#92;n' "$URL"                                   # đúng blob: đọc được
curl -s -o /dev/null -w '%{http_code}&#92;n' "&#36;{URL/phong-a1/phong-b2}"    # đổi tên blob, giữ chữ ký: bị từ chối
curl -s -o /dev/null -w '%{http_code}&#92;n' -X PUT -H 'x-ms-blob-type: BlockBlob' &#92;
  --data 'ghi de' "$URL"                                               # SAS chỉ có quyền r: bị từ chối</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lần <code>curl</code> đầu in nội dung tệp <code>phong-a1.txt</code> rồi mã <code>200</code>; lần hai (đổi tên blob nhưng giữ chữ ký) và lần ba (ghi đè bằng SAS chỉ có <code>r</code>) <strong>không</strong> in <code>200</code>/<code>201</code>. <strong>Đạt khi:</strong> đúng một blob đọc được, hai thử còn lại bị từ chối. Về quyền: lệnh <code>generate-sas --as-user</code> cần quyền lấy user delegation key; role <em>Storage Blob Data Contributor</em> ở Bước 2 đã gồm quyền đó (Reader và Owner cũng có), còn <em>Storage Blob Delegator</em> chỉ là role chuyên cho đúng việc này. Nếu Bước 3 vẫn báo thiếu quyền thì gần như chắc là quyền mới gán chưa lan truyền (đợi vài phút, tới 10–30 phút) hoặc gán sai phạm vi — không cần gán thêm role.</p></div>
<h4>Bước 4 — Gắn luật vòng đời</h4>
<p>Chạy trong thư mục có <code>policy.json</code> (chép từ bài):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 4: gắn policy vòng đời (policy.json nằm cùng thư mục) rồi đọc lại
set -euo pipefail
RG=rg-labflow-storage
SA=stlabflowXXXXXX        # thay bằng tên của bạn
az storage account management-policy create --account-name "$SA" --resource-group "$RG" &#92;
  --policy @policy.json
az storage account management-policy show --account-name "$SA" --resource-group "$RG" -o json
# tầng của MỘT blob có thể đổi tay để thấy khác biệt (cần tầng Cool trở lên hợp lệ):
az storage blob set-tier --account-name "$SA" --container-name anh --name phong-b2.txt &#92;
  --tier Cool --auth-mode login</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh <code>create</code> trả về JSON có hai rule như trong <code>policy.json</code>; lệnh <code>show</code> in lại đúng chúng. Lưu ý: policy chạy mỗi ngày một lần, nên bạn <em>không</em> thấy blob tự đổi tầng ngay — đó là hành vi thường, không phải lỗi. <strong>Đạt khi:</strong> <code>show</code> trả đúng hai rule.</p></div>
<h4>Bước 5 — DỌN (không bỏ qua)</h4>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 5: DỌN — xoá cả resource group chỉ bằng một lệnh
set -euo pipefail
az group delete --name rg-labflow-storage --yes --no-wait</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh trả về ngay (<code>--no-wait</code>); vài phút sau <code>az group exists --name rg-labflow-storage</code> in <code>false</code>. <strong>Đạt khi:</strong> nhóm đã biến mất khỏi portal.</p></div>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu bạn lỡ commit một URL có <code>sig=</code> lên GitHub?</strong> Coi như lộ bí mật: thu hồi ngay: đổi account key nếu là SAS ký bằng key; nếu là user delegation SAS thì thu hồi user delegation key bằng <code>az storage account revoke-delegation-keys --name &lt;account&gt; --resource-group &lt;group&gt;</code> (PowerShell: <code>Revoke-AzStorageAccountUserDelegationKeys</code>) — mọi user delegation SAS đang sống mất hiệu lực (cả cái hợp lệ, nên app phải xin SAS mới); hạn ngắn vẫn là lớp phòng thủ đầu tiên. Sau đó dọn lịch sử git. Phòng: quét bí mật trước khi push.</li>
<li><strong>Nếu app báo 403 sau khi bạn tắt Shared Key?</strong> App cũ đang dùng chuỗi kết nối chứa account key. Đổi sang managed identity + role dữ liệu (bài 2.3).</li>
<li><strong>Nếu cần cho cả internet xem ảnh (như logo)?</strong> Có thể dùng container mức <code>blob</code> ở một tài khoản <em>riêng chỉ chứa dữ liệu công khai</em>, ưu tiên đặt sau CDN. Không bao giờ chung tài khoản với dữ liệu nội bộ.</li>
<li><strong>Nếu bạn quên luật vòng đời?</strong> Không có hỏng hóc nào; chỉ là tiền lưu trữ Hot cứ chạy mỗi tháng cho dữ liệu không ai đọc.</li>
</ul>

<h3>Với cuongthai.com thì việc này đang làm thế nào, và khi nào mới đáng dùng cơ chế này?</h3>
<p>Ảnh/video của cuongthai.com nằm trên Cloudflare R2 — kho nói giao thức S3 — nên "kho object" bạn đã quen từ AWS. Các khoá R2 là bí mật dài hạn nằm trong tệp <code>.env</code> trên VPS. Ngày 10/10/2026, chạy test/dev ở máy cá nhân với khoá R2 thật đã để rác test nằm trên bucket production (phải dọn tay 98 tệp); cách sửa là "hộp cát" lưu trữ khi không phải production. Bài học song song với bài này: <em>một khoá dài hạn dùng được ở mọi nơi</em> (giống account key) chính là thứ khiến lỡ tay chạm production; danh tính + quyền hẹp + hạn ngắn (RBAC, user delegation SAS) thu nhỏ vùng thiệt hại.</p>
<p>Cuongthai.com hiện chưa cần Blob Storage: một VPS + R2 + script vẫn đủ. Cơ chế của bài này đáng dùng khi dự án <em>chạy trên Azure</em> (khách hàng yêu cầu, dữ liệu phải ở trong subscription của họ), khi nhiều dịch vụ/người cần quyền khác nhau lên cùng kho, hoặc khi khách đòi chứng minh "không có dữ liệu công khai" — lúc đó cờ <code>allowBlobPublicAccess=false</code> và nhật ký truy cập là câu trả lời.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Storage account trong resource group riêng, có <em>tag</em> chủ sở hữu/môi trường/chi phí; tên theo quy ước của khách (bài 1.5).</li>
<li>Mã hoá khi lưu: Azure Storage tự mã hoá mọi dữ liệu trước khi ghi xuống đĩa bằng khoá do Microsoft quản lý — luôn bật, không cần cấu hình. Nếu khách đòi tự giữ khoá thì dùng <em>customer-managed key</em> (CMK) đặt trong Key Vault, học ở <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">bài 6.4</a>; còn mã hoá khi truyền do HTTPS/TLS (đặt <code>--min-tls-version TLS1_2</code>).</li>
<li>Quyền gán cho <em>group</em> (vd "labflow-dev-reader") ở phạm vi storage account hoặc container, không gán cho từng người; app dùng managed identity.</li>
<li>Azure Policy chặn tạo tài khoản cho phép truy cập công khai hoặc bật Shared Key (bài 1.5 — policy là cách "không ai quên đặt cờ").</li>
<li>Ngân sách + cảnh báo theo subscription; luật vòng đời có trong code hạ tầng (Bicep/Terraform, chương 10), không bấm tay.</li>
<li>Intern thường được cấp Reader hoặc Contributor ở <em>một</em> resource group của khách; để đọc blob còn phải xin role dữ liệu riêng — hỏi mentor thay vì tự cấp cho mình ở phạm vi rộng.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>(Intern/fresher)</strong> "Storage account khác container khác blob thế nào?" — Mẫu: account là đơn vị có tên toàn cầu và địa chỉ <code>.blob.core.windows.net</code>, chứa nhiều container; container nhóm các blob và là nơi đặt mức truy cập; blob là object. Đào sâu: "Vì sao tên account duy nhất toàn cầu?" — vì nó là một phần của tên miền. Lỗi hay gặp: tưởng container là một "ổ đĩa" hay "thư mục thật".</li>
<li><strong>(Intern/fresher)</strong> "SAS token là gì? Khác presigned URL của AWS chỗ nào?" — Mẫu: một chữ ký gắn vào URL cho phép quyền, phạm vi, hạn cụ thể; Azure có ba loại, trong đó user delegation SAS ký bằng danh tính Entra, còn service/account SAS ký bằng account key. Đào sâu: "Bạn thu hồi một SAS đã phát thế nào?" — stored access policy cho service SAS, đổi account key cho service SAS không có policy và account SAS, còn user delegation SAS thì thu hồi user delegation key (<code>az storage account revoke-delegation-keys</code>) làm mọi user delegation SAS đang sống mất hiệu lực; hạn ngắn là lớp đầu tiên chứ không phải cách thu hồi duy nhất. Lỗi hay gặp: nói "SAS không thu hồi được" hoặc "SAS luôn an toàn vì có chữ ký".</li>
<li><strong>(1–2 năm)</strong> "Làm sao đảm bảo không blob nào bị truy cập công khai?" — Mẫu: đặt <code>allowBlobPublicAccess=false</code> ở cấp tài khoản (đè container), Azure Policy bắt buộc cờ đó cho mọi tài khoản, kiểm bằng Resource Graph/Defender. Đào sâu: "Container vẫn ghi mức <code>container</code> thì sao?" — vẫn bị chặn, nhưng cài đặt nằm đó chờ ai bật lại. Lỗi hay gặp: chỉ tắt ở container.</li>
<li><strong>(1–2 năm)</strong> "Contributor của subscription đọc được blob không?" — Mẫu: bằng Entra thì không, vì cần role dữ liệu; nhưng role đó có <code>listKeys</code> nên nếu Shared Key còn bật thì đọc được qua key. Đào sâu: "Tắt thế nào?" — <code>allowSharedKeyAccess=false</code> và dùng role dữ liệu + user delegation SAS. Lỗi hay gặp: nhầm control plane với data plane.</li>
<li><strong>(3+ năm)</strong> "Thiết kế chia sẻ ảnh cho khách ngoài, an toàn và rẻ." — Mẫu: tài khoản riêng cho dữ liệu chia sẻ ra ngoài, app backend dùng managed identity xin user delegation key và phát SAS một blob, hạn ngắn, <code>r</code>, HTTPS; luật vòng đời chuyển tầng/xoá; log truy cập; Shared Key tắt. Đào sâu: "Ảnh phát hành công khai hàng triệu lượt xem thì sao?" — đặt CDN phía trước, tài khoản công khai riêng chỉ chứa nội dung công khai. Lỗi hay gặp: một tài khoản chứa mọi thứ.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy lại <code>node chay/azd-6-1-storage/02-sas-sim.mjs</code> (nếu có thư mục bài) hoặc dựa vào bảng output ở trên: đổi hạn SAS hẹp từ 10 phút sang 15 phút (sửa số <code>10</code> ở dòng 44 của <code>02-sas-sim.mjs</code>) và dự đoán dòng 9 rồi dòng 10 trước khi chạy: sau 11 phút SAS hẹp 15 phút còn sống hay đã chết, so với SAS rộng 60 phút?</li>
<li>Trên tài khoản Azure của bạn, làm Bước 1–3 trong "Chạy thử từng bước" và ghi lại mã HTTP của ba lần <code>curl</code>.</li>
<li>Thêm vào <code>policy.json</code> một rule thứ ba: blob có tiền tố <code>log/</code> bị xoá sau 14 ngày; chạy <code>management-policy create</code> rồi <code>show</code>.</li>
<li>Làm Bước 5 để dọn.</li>
</ol><p><strong>Đạt khi:</strong> bạn nêu được vì sao link <code>phong-b2</code> với chữ ký của <code>phong-a1</code> bị từ chối, <code>az storage account show</code> in <code>publicAccess: false</code>, và nhóm <code>rg-labflow-storage</code> không còn tồn tại.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Storage account (tài khoản lưu trữ)</span><span class="v">Đơn vị cấp cao nhất chứa blob, file, queue, table; có tên toàn cầu và địa chỉ riêng.</span></div>
<div class="kv"><span class="k">Container (ngăn chứa)</span><span class="v">Nhóm các blob trong một tài khoản; nơi đặt mức truy cập công khai.</span></div>
<div class="kv"><span class="k">Blob (object nhị phân lớn)</span><span class="v">Một tệp trong Blob Storage: block, append hoặc page.</span></div>
<div class="kv"><span class="k">SAS (chữ ký truy cập chia sẻ)</span><span class="v">Chuỗi tham số trên URL cấp quyền có hạn và có phạm vi.</span></div>
<div class="kv"><span class="k">User delegation SAS (SAS uỷ quyền người dùng)</span><span class="v">SAS ký bằng danh tính Entra; Microsoft khuyến nghị dùng.</span></div>
<div class="kv"><span class="k">Account key / Shared Key (khoá tài khoản)</span><span class="v">Khoá dài hạn mở mọi thứ; nên tắt khi có thể.</span></div>
<div class="kv"><span class="k">Access tier (tầng truy cập)</span><span class="v">Hot, Cool, Cold, Archive — cân bằng giá lưu và giá đọc.</span></div>
<div class="kv"><span class="k">Lifecycle policy (chính sách vòng đời)</span><span class="v">JSON tự chuyển tầng hoặc xoá blob theo số ngày.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Blob Storage ≈ S3; "bucket" của Azure là <em>container</em>, nằm trong <em>storage account</em> có tên toàn cầu.</li>
<li>Control plane (quản tài khoản) khác data plane (đọc blob): Owner/Contributor không đọc blob bằng Entra, nhưng có <code>listKeys</code>.</li>
<li>SAS là bí mật có hạn: ưu tiên user delegation SAS, hạn tính bằng phút, một blob, quyền <code>r</code>, chỉ HTTPS.</li>
<li>Tắt công khai ở cấp tài khoản (<code>allowBlobPublicAccess=false</code>) và đặt rõ, đừng dựa vào mặc định; tắt cả Shared Key khi có thể; dữ liệu luôn được mã hoá khi lưu (khoá Microsoft, hoặc CMK ở bài 6.4) và "không công khai" chưa có nghĩa "không với tới được": dữ liệu nhạy cảm thì thêm private endpoint/firewall.</li>
<li>Tầng Cool/Cold/Archive có thời gian lưu tối thiểu 30/90/180 ngày; xoá hay đổi tầng sớm bị tính phí.</li>
<li>Luật vòng đời chạy mỗi ngày một lần và chỉ tác động blob khớp rule; lab nào cũng kết thúc bằng xoá resource group.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/storage/common/storage-sas-overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grant limited access with SAS — tổng quan SAS</span><span class="lc-sub">Ba loại SAS, các nguyên tắc hạn ngắn/quyền tối thiểu và cách thu hồi.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/storage/blobs/anonymous-read-access-prevent" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Prevent anonymous read access to containers and blobs</span><span class="lc-sub">Công tắc cấp tài khoản, quan hệ với mức truy cập container và mã lỗi của request ẩn danh.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/storage/blobs/access-tiers-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🗄</span>
  <span class="lc-body"><span class="lc-title">Access tiers for blob data</span><span class="lc-sub">Hot/Cool/Cold/Archive, thời gian lưu tối thiểu, phí xoá sớm và rehydrate.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/storage/blobs/lifecycle-management-overview" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">Lifecycle management overview</span><span class="lc-sub">Cách viết policy chuyển tầng/xoá và nhịp chạy mỗi ngày một lần.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/storage" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Storage on Azure and AWS</span><span class="lc-sub">Bảng chính thức đối chiếu S3, EBS, EFS, Glacier với dịch vụ Azure.</span></span>
</a>
<a class="link-card" href="https://www.wiz.io/blog/38-terabytes-of-private-data-accidentally-exposed-by-microsoft-ai-researchers" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">Wiz: 38TB of data accidentally exposed (09/2023)</span><span class="lc-sub">Báo cáo gốc về account SAS quá rộng và hạn tới 2051 (nguồn của bên thứ ba).</span></span>
</a>
</div>
`,
    },
    {
      title: "6.2 — Redundancy and more storage: LRS/ZRS/GRS, access tiers, Azure Files, lifecycle|||6.2 — Dự phòng và các kiểu lưu trữ khác: LRS/ZRS/GRS, tầng truy cập, Azure Files, vòng đời",
      slug: "azd-6-2-du-phong-files",
      type: "LESSON",
      isFreePreview: true,
      description: "Chọn mức dự phòng LRS/ZRS/GRS/GZRS theo rủi ro và giá, phân biệt dự phòng với sao lưu, chọn tầng Hot/Cool/Cold/Archive bằng phép tính, dựng Azure Files SMB/NFS và viết luật vòng đời nâng cao.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.2 · Redundancy and more storage</span>
<h2>How your data survives: choosing redundancy, access tiers, Azure Files and lifecycle rules</h2>
<p class="lead">This lesson answers one question: if a machine, a datacenter, a whole Azure region fails — or a colleague clicks the wrong delete button — is LabFlow's data still there, and how much do you pay for that peace of mind? By the end you can choose a <strong>redundancy level</strong> (LRS/ZRS/GRS/GZRS) by risk and price, tell <em>redundancy</em> apart from <em>backup</em>, pick an <strong>access tier</strong> (Hot/Cool/Cold/Archive) by arithmetic instead of gut feeling, set up <strong>Azure Files</strong> (SMB/NFS file shares) in the right place, and write <strong>lifecycle rules</strong> that go beyond lesson 6.1.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-5-phien-ban-vong-doi">Cloud AWS 2.5 — Versions, lifecycle rules and storage classes</a>: turning on versioning to keep old copies, and writing lifecycle rules that move objects between storage classes or delete them after N days. This lesson does NOT re-teach that; it carries the idea to Azure and goes further: <em>how many copies, where</em>, choosing a tier by calculation, the safety net for accidental deletes, shared folders, and the sharp edges of lifecycle rules.</p></div>

<p>In this course, lesson 6.1 — Storage accounts and Blob Storage (right before this one in the chapter; not on the web yet, so no link) teaches storage account → container → blob, the four ways into a blob, short-lived SAS, turning off public access and a first lifecycle policy (the Hot/Cool/Cold/Archive table, the 30/90/180-day minimums). This lesson builds on that and does not repeat it.</p>

<p>Needed first: the lab and budget from <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>, resource groups from <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">lesson 1.2</a>, and the storage account from lesson 6.1. The private endpoint that Azure Files NFS needs is taught in <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">lesson 3.2</a>; backing up whole machines/databases with Azure Backup is in lesson 7.4 (coming, not on the web yet, so no link).</p>

<h3>First week as an intern: "if the whole Azure region goes down, are the photos still there?" (hypothetical)</h3>
<p>Suppose you are a DevOps intern on an outsourcing project. Before acceptance, the customer sends a security questionnaire; line 14 reads: <em>"If one datacenter of the cloud provider fails, is data lost? What if a whole region fails? Who is responsible for recovery when an employee deletes something by mistake?"</em> Your mentor looks at you: "Check which level the project's storage account uses, then draft the answer."</p>
<p>You open the portal and see <code>Standard_LRS</code>. The honest answer: "one datacenter is <em>not</em> safe, a whole region has <em>no plan yet</em>, and accidental deletes depend on soft delete". This lesson gives you the vocabulary and the tests to answer each line correctly — and to fix it. The map of the lesson:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Four risks, four redundancy levels</div><div class="lz-nsub">Disk failure · datacenter loss · whole-region outage · human error — how far LRS/ZRS/GRS/GZRS each reach</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Failover and changing the level</div><div class="lz-nsub">Last Sync Time, deliberate data loss, one-command change versus "conversion"</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Redundancy is NOT backup</div><div class="lz-nsub">Soft delete, versioning, point-in-time restore — the net for "deleted by mistake"</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Access tiers by arithmetic</div><div class="lz-nsub">Hot/Cool/Cold/Archive by read rate; rehydration (bringing data back from Archive to a readable tier); the trap of re-tiering and being pushed back</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Advanced lifecycle rules</div><div class="lz-nsub">Last access time, tags, versions, which action wins when two rules match</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Azure Files: SMB or NFS</div><div class="lz-nsub">A shared folder in the cloud; who can mount it, how it authenticates, port 445</div></div></div>
</div>

<h3>AWS ↔ Azure comparison for this lesson</h3>
<table>
<thead><tr><th>Task</th><th>AWS (you know this)</th><th>Azure (this lesson)</th></tr></thead>
<tbody>
<tr><td>Choose the number of copies and where they live</td><td>S3 Standard already stores data across at least 3 availability zones by default (≈ <strong>ZRS</strong>); S3 One Zone-IA uses a single AZ (≈ <strong>LRS</strong>); copying to another region is a feature you turn on (Cross-Region Replication ≈ adding the geo part of <strong>GRS</strong>)</td><td>Choose the <strong>redundancy level when you create the storage account</strong> (SKU LRS/ZRS/GRS/GZRS). <strong>LRS is the cheapest level and has no zones</strong> — do not treat S3 as "LRS"; S3 Standard is closer to ZRS. The Azure CLI defaults to <code>Standard_RAGRS</code>, so always set <code>--sku</code> explicitly</td></tr>
<tr><td>Shared folder over NFS</td><td>EFS</td><td><strong>Azure Files</strong> (the Microsoft comparison page says: EFS → Azure Files)</td></tr>
<tr><td>Windows-style file sharing (SMB)</td><td>FSx for Windows File Server</td><td>Also <strong>Azure Files</strong>; FSx for NetApp ONTAP maps to Azure NetApp Files</td></tr>
<tr><td>Ever-cheaper storage classes</td><td>Standard-IA, Glacier Instant Retrieval, Flexible/Deep Archive</td><td>Cool, Cold, Archive (taught in 6.1); what this lesson adds is how to <em>choose</em> and how to <em>get data back</em></td></tr>
<tr><td>Rescue from accidental delete</td><td>S3 Versioning (AWS lesson 2.5)</td><td>Blob soft delete + versioning + container soft delete + point-in-time restore</td></tr>
<tr><td>Lifecycle rules</td><td>S3 Lifecycle rule</td><td>Lifecycle management policy (JSON; adds a "last access time" condition and filtering by blob index tags)</td></tr>
</tbody></table>
<p>The biggest difference: on AWS you tend to ask "which region is the bucket in, is replication on yet?" — and S3 Standard is already multi-zone. On Azure the question comes at <em>creation</em> time: "which SKU?" — the SKU is the redundancy level, and the cheapest one (LRS) is weaker than what you are used to with S3 Standard. (S3 details per the AWS storage classes page.)</p>

<h3>Four risks, four redundancy levels</h3>
<p><strong>Redundancy</strong> means Azure keeps several copies of your data so it survives hardware failures. Everyday picture: you have one important notebook. LRS is photocopying it several times <em>and keeping every copy in the same cabinet</em>. ZRS is keeping three copies in three different buildings of the same city. GRS is one cabinet in this city plus a copy mailed to a far-away city. GZRS is three buildings in this city plus a copy in the far-away city.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Region and secondary region</span><span class="v">A region is a cluster of datacenters in one geographic area. For GRS/GZRS, the secondary region is the "paired" region hundreds of miles away; the Microsoft page says it is determined by the primary region and cannot be changed.</span></div>
<div class="kv"><span class="k">Availability zone</span><span class="v">Separate datacenter buildings (own power, cooling, network) inside one region.</span></div>
<div class="kv"><span class="k">Synchronous vs asynchronous</span><span class="v">Synchronous: success is reported only after every copy is written. Asynchronous: success is reported first, the far copy follows minutes later.</span></div>
</div>
<div class="callout ok"><p><strong>Four words you will keep meeting — explained once, here:</strong></p><ul>
<li><strong>RPO</strong> (Recovery Point Objective) = the most <em>minutes of data</em> you accept losing. Example: incident at 09:31, RPO of 15 minutes means you accept losing whatever was written after 09:16.</li>
<li><strong>RTO</strong> (Recovery Time Objective) = <em>how long until you are running again</em>. Example: incident at 09:31, RTO of 1 hour means the system must work by 10:31.</li>
<li><strong>Egress</strong> = data bandwidth leaving Azure, which is billed; adding replication to another region is charged this fee once.</li>
<li><strong>Rehydrate</strong> = bringing a blob from Archive (offline) back to Hot/Cool/Cold so it can be read; the access-tier section teaches it properly.</li></ul></div>
<table>
<thead><tr><th>Level</th><th>Where the copies live (per the Microsoft page)</th><th>Durability stated on the page</th><th>Survives</th></tr></thead>
<tbody>
<tr><td><strong>LRS</strong><br>locally redundant</td><td>A single physical datacenter in the primary region</td><td>at least 99.999999999% (11 nines)</td><td>A disk/machine failing. Does <strong>not</strong> survive losing the datacenter</td></tr>
<tr><td><strong>ZRS</strong><br>zone-redundant</td><td>Three or more availability zones in the primary region, written synchronously</td><td>at least 99.9999999999% (12 nines)</td><td>One zone failing. Does not survive a whole-region outage</td></tr>
<tr><td><strong>GRS</strong><br>geo-redundant</td><td>LRS in the primary region + <em>asynchronous</em> copy to the secondary region</td><td>at least 99.99999999999999% (16 nines)</td><td>The primary region going down (via failover, possibly losing the not-yet-copied tail)</td></tr>
<tr><td><strong>GZRS</strong><br>geo-zone-redundant</td><td>ZRS in the primary region + asynchronous copy to the secondary region</td><td>at least 99.99999999999999% (16 nines)</td><td>Both a zone and a whole region</td></tr>
</tbody></table>
<p>Two "RA" (read-access) variants: <strong>RA-GRS</strong> and <strong>RA-GZRS</strong> let you <em>read</em> from the secondary region even while the primary is healthy — the secondary address is the account name plus the suffix <code>-secondary</code> (for example <code>myaccount-secondary.blob.core.windows.net</code>). The nines are "durability" (probability of not losing data), which differs from "availability" (the SLA — whether the service answers): the Microsoft page lists read/write requests for LRS and ZRS at "at least 99.9%" and RA-GRS read requests at "at least 99.99%". Do not mix the two numbers.</p>
<div class="callout warn"><p>Two constraints that trip people: (1) the <strong>Archive</strong> tier is currently not supported on ZRS, GZRS or RA-GZRS accounts (the Microsoft page says so) — for Archive choose LRS/GRS/RA-GRS; (2) <strong>Azure Files</strong> supports LRS, ZRS, GRS, GZRS but <em>not</em> RA-GRS/RA-GZRS, and SSD shares only come with LRS/ZRS.</p></div>

<h4>The four risks in one simulation</h4>
<p>The Node simulation below applies those rules to four incidents. It keeps: LRS = one datacenter, ZRS = several zones, GRS/GZRS = asynchronous copy to a secondary region. It ignores SLA, price, the nines and real failover time. The last line of every block is the one that surprises people: <strong>no redundancy level rescues an accidental delete</strong>, because the delete command is replicated everywhere too.</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/storage/common/storage-redundancy

[LRS]
  một ổ đĩa/máy chủ hỏng          → còn dữ liệu, không ai thấy
  một datacenter (một zone) sập   → KHÔNG còn bản nào ở nơi khác
  cả vùng (region) ngừng          → không truy cập được tới khi vùng hoạt động lại
  dev xoá nhầm một container      → MẤT (mọi mức dự phòng sao chép cả lệnh xoá) — cần soft delete/versioning

[ZRS]
  một ổ đĩa/máy chủ hỏng          → còn dữ liệu, không ai thấy
  một datacenter (một zone) sập   → còn dữ liệu, vẫn đọc/ghi được ở vùng chính
  cả vùng (region) ngừng          → không truy cập được tới khi vùng hoạt động lại
  dev xoá nhầm một container      → MẤT (mọi mức dự phòng sao chép cả lệnh xoá) — cần soft delete/versioning

[GRS]
  một ổ đĩa/máy chủ hỏng          → còn dữ liệu, không ai thấy
  một datacenter (một zone) sập   → không truy cập được; chỉ cứu bằng failover sang vùng phụ, mất phần chưa đồng bộ
  cả vùng (region) ngừng          → có thể failover sang vùng phụ — mất phần chưa đồng bộ
  dev xoá nhầm một container      → MẤT (mọi mức dự phòng sao chép cả lệnh xoá) — cần soft delete/versioning

[GZRS]
  một ổ đĩa/máy chủ hỏng          → còn dữ liệu, không ai thấy
  một datacenter (một zone) sập   → còn dữ liệu, vẫn đọc/ghi được ở vùng chính
  cả vùng (region) ngừng          → có thể failover sang vùng phụ — mất phần chưa đồng bộ
  dev xoá nhầm một container      → MẤT (mọi mức dự phòng sao chép cả lệnh xoá) — cần soft delete/versioning</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ask 1</span><span class="lz-t">What does losing this data cost?</span><span class="lz-d">A cache you can rebuild ⇒ LRS is enough. Contracts/reports you cannot recreate ⇒ at least ZRS</span></div>
<div class="lz-step"><span class="lz-k">Ask 2</span><span class="lz-t">How long can you live through a regional outage?</span><span class="lz-d">A few hours is fine ⇒ ZRS. Not acceptable ⇒ GRS/GZRS</span></div>
<div class="lz-step"><span class="lz-k">Ask 3</span><span class="lz-t">How much of the newest data can you afford to lose?</span><span class="lz-d">Copying is asynchronous, so there is always a "tail" not yet in the secondary (the RPO)</span></div>
<div class="lz-step"><span class="lz-k">Ask 4</span><span class="lz-t">Do you need to read from the secondary while the primary is healthy?</span><span class="lz-d">Yes ⇒ RA-GRS/RA-GZRS (Blob; not available for Azure Files)</span></div>
</div>
<p>On money: more copies and more distance mean a higher storage unit price, and <strong>this lesson copies no number</strong> because prices change over time and by region — open the official pricing page linked at the end, pick your region, and compare the LRS column with the GRS column. Rule of thumb: data you can <em>recreate</em> gets the cheap level; data you <em>cannot recreate</em> deserves the extra cost.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "GRS means I have a backup".</strong> GRS protects against <em>infrastructure</em> failure, not against <em>human and software mistakes</em>. If a developer runs a script that overwrites 1,000 photos, the overwritten versions are copied to the secondary region too. Redundancy answers "what if a machine breaks"; soft delete/versioning (next sections) answer "what if a person deletes by mistake". You need both.</p></div>

<h3>Failover: when the primary region is down and you must decide</h3>
<p>With GRS/GZRS, when the primary region stays down for long you can request an <strong>account failover</strong>: Azure updates the DNS records of the account so the secondary region's endpoints become the primary endpoints. Three points the Microsoft page stresses:</p>
<ul>
<li><strong>Only GRS/GZRS (and RA-GRS/RA-GZRS) accounts can fail over.</strong> LRS and ZRS have no secondary region, so the command does not apply (Microsoft page: "Unlike LRS and ZRS, geo-redundant storage also provides support for an unplanned failover"); GZRS only for general-purpose v2 accounts. Check the SKU first.</li>
<li><strong>An unplanned failover usually involves data loss</strong>: anything written to the primary but not yet in the secondary is lost permanently. The <strong>Last Sync Time</strong> property tells you the most recent moment data from the primary was surely in the secondary; read it before you click.</li>
<li>After an unplanned failover the account becomes <strong>LRS</strong> in the new primary region — geo-redundancy is gone, and your first job is to rebuild GRS/GZRS. An LRS account created by such a customer-managed failover cannot be converted to ZRS/GZRS.</li>
<li>A planned failover is for rehearsals or proactive switching: the two regions swap roles, geo-redundancy is kept, and the page does not expect data loss as long as <em>both regions stay available</em> throughout. It does not support point-in-time restore and change feed (per the page). A customer-managed failover "typically takes less than one hour".</li>
<li><strong>The deciding flag:</strong> per <code>--help</code>, if you omit <code>--failover-type</code> the default is <strong>Unplanned</strong> — always spell the flag out.</li>
</ul>
<p>About RPO (how much data you accept losing): the Microsoft page says the <strong>Geo priority replication</strong> option ensures the RPO for block blobs is "less than or equal to 15 minutes". The page does <em>not</em> say this is the default for every account — if a contract demands an RPO, turn on that exact option and re-read the terms. The simulation below uses a <strong>hypothetical 7-minute lag</strong> (a number made up for this lesson, not Azure's) so you can see what the lost "tail" looks like:</p>
<div class="out">Giả định: độ trễ sao chép 7 phút (số GIẢ ĐỊNH); vùng chính sập lúc 09:31, bạn bấm failover không kế hoạch.
  09:00 ghi ảnh-1   đã có ở vùng phụ
  09:05 ghi ảnh-2   đã có ở vùng phụ
  09:11 ghi ảnh-3   đã có ở vùng phụ
  09:20 ghi ảnh-4   đã có ở vùng phụ
  09:26 ghi ảnh-5   CHƯA tới vùng phụ → mất vĩnh viễn nếu failover
  09:30 ghi ảnh-6   CHƯA tới vùng phụ → mất vĩnh viễn nếu failover
Mốc tương ứng "Last Sync Time" trong mô phỏng này: dữ liệu ghi tới 09:20 an toàn.
Sau failover không kế hoạch: tài khoản thành LRS ở vùng mới (hết dự phòng địa lý) — việc đầu tiên là dựng lại GRS/GZRS.</div>
<p>The real commands (on your own account; do not test them on real data):</p>
<pre><code class="language-bash"><span class="tok-comment"># 1) Check the SKU: continue only if it prints GRS/RAGRS/GZRS/RAGZRS (LRS/ZRS cannot fail over)</span>
az storage account show --name &lt;ten-tai-khoan&gt; --resource-group &lt;rg&gt; --query sku.name -o tsv
<span class="tok-comment"># 2) Read the Last Sync Time</span>
az storage account show --name &lt;ten-tai-khoan&gt; --resource-group &lt;rg&gt; --expand geoReplicationStats --query geoReplicationStats
<span class="tok-comment"># 3) PLANNED failover (both regions healthy); always spell out --failover-type</span>
az storage account failover --name &lt;ten-tai-khoan&gt; --resource-group &lt;rg&gt; --failover-type Planned</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the <code>show --expand geoReplicationStats</code> command returns a JSON block with replication status and the latest sync time (<code>lastSyncTime</code>) once the account is GRS/GZRS; for an LRS account there is no such information. A customer-managed failover runs asynchronously and takes time (documentation: typically under an hour). <strong>Done when:</strong> you can read <code>lastSyncTime</code> and explain what it says about data that could be lost. <strong>Conditions for trying it:</strong> run the <code>failover</code> command only on <em>this lesson's lab account</em> (upgraded to GRS in step 2), with <code>az account show</code> pointing at the lab subscription, and <em>never</em> while a real workload uses that account; never on an LRS/ZRS account.</p></div>

<h4>Changing the level later</h4>
<p>You can change it after creation, but how depends on the direction. Per Microsoft's "change how a storage account is replicated" page: adding/removing <em>geo</em> (LRS↔GRS, ZRS↔GZRS) only needs a SKU change; adding/removing <em>zones</em> (LRS→ZRS, GRS→GZRS) needs a "conversion"; anything else is a manual migration (AzCopy) that may need application downtime.</p>
<table>
<thead><tr><th>From → to</th><th>Method (per the Microsoft table)</th></tr></thead>
<tbody>
<tr><td>LRS → GRS</td><td>Change SKU (portal / PowerShell / <code>az storage account update --sku Standard_GRS</code>; this value is in <code>--help</code>)</td></tr>
<tr><td>LRS → ZRS</td><td>Conversion (<code>az storage account migration start</code>)</td></tr>
<tr><td>LRS → GZRS</td><td>Switch to GRS first, then a conversion</td></tr>
<tr><td>ZRS → GZRS</td><td>Change SKU per the Microsoft table (<code>Standard_GZRS</code> is in <code>--help</code>; not tried in this lesson)</td></tr>
<tr><td>GZRS → ZRS</td><td>The Microsoft table says change SKU, <strong>but</strong> <code>az storage account update --sku</code> cannot set <code>Standard_ZRS</code> ⇒ do not use that command; re-check the table and use the portal/PowerShell</td></tr>
<tr><td>GRS → GZRS</td><td>Conversion</td></tr>
</tbody></table>
<p>Notes from the page: a conversion needs "no data loss and no application downtime" but usually <em>begins</em> within 72 hours and has no completion SLA; after a zone conversion you must wait at least 24 hours before changing again; <em>adding</em> geo-replication incurs a one-time egress charge. What <em>was checked with <code>--help</code></em> (Azure CLI 2.93.0, real output below): <code>az storage account update --sku</code> <strong>cannot</strong> set <code>Standard_ZRS</code>, <code>Premium_LRS</code> or <code>Premium_ZRS</code>, while <code>Standard_GRS</code> and <code>Standard_GZRS</code> are in the allowed values list. The lesson did <em>not run</em> any of these commands on a real account, so for other directions (especially anything involving GZRS, and removing zones) cross-check Microsoft's table at the top of this section before acting — do not extrapolate from the table above.</p>
<div class="out">az-cli 2.93.0
== az storage account failover
--failover-type --type : Specify the failover type. Possible values are: Unplanned, Planned. If not specified, the default failover type is Unplanned. Allowed values: Planned, Unplanned.
== az storage account migration start
--sku --target-sku-name [Required] : Target sku name for the account. Allowed values: PremiumV2_LRS, PremiumV2_ZRS, Premium_LRS, Premium_ZRS, StandardV2_GRS, StandardV2_GZRS, StandardV2_LRS, StandardV2_ZRS, Standard_GRS, Standard_GZRS, Standard_LRS, Standard_RAGRS, Standard_RAGZRS, Standard_ZRS.
--account-name : The name of the storage account within the specified resource group. Storage account names must be between 3 and 24 characters in length and use numbers and lower-case letters only.
== az storage account update
--sku : Note that the SKU name cannot be updated to Standard_ZRS, Premium_LRS or Premium_ZRS, nor can accounts of those SKU names be updated to any other value. Allowed values: PremiumV2_LRS, PremiumV2_ZRS, Premium_LRS, Premium_ZRS, StandardV2_GRS, StandardV2_GZRS, StandardV2_LRS, StandardV2_ZRS, St</div>

<h3>Redundancy is not backup: the net for "deleted by mistake"</h3>
<p>Azure gives you four layers of net, each switched on separately and <strong>billed like live data</strong> (the Microsoft pages say soft-deleted data and versions are billed at the same rate as active data):</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Blob soft delete</span><span class="lz-v">A deleted/overwritten blob is kept for the 1–365 days you set; during that time you can undelete it. The retention can't be extended once set for that blob.</span></div>
<div class="lz-layer"><span class="lz-k">Versioning</span><span class="lz-v">Every edit/overwrite creates a new version and the old one stays. The page recommends fewer than 1,000 versions per blob; it is not supported on accounts with hierarchical namespace.</span></div>
<div class="lz-layer"><span class="lz-k">Container soft delete</span><span class="lz-v">Deleting a whole container by mistake can still be undone; the default retention is 7 days (settable 1–365). No extra charge to enable.</span></div>
<div class="lz-layer"><span class="lz-k">Point-in-time restore</span><span class="lz-v">Returns block blobs to their state at a past moment. You must first enable soft delete, change feed and versioning; only general-purpose v2 standard-tier accounts; only Hot/Cool data is restored; the restore period must be at least one day shorter than the soft-delete retention.</span></div>
</div>
<div class="callout warn"><p><strong>These layers do not simply add up — they interact.</strong> While <em>versioning is on</em>, deleting the current blob does <strong>not</strong> create a "soft-deleted" blob: the current version becomes a <em>previous version</em> and the blob has no current version; an overwrite likewise just creates a previous version (per Microsoft's soft-delete page). So the rescue method changes: <strong>with versioning on, restore by "promoting" a previous version</strong> (Copy Blob from the previous version to a new current version), <em>not</em> with <code>undelete</code>; <code>blob list --include d</code> will not show that blob as "deleted". In that mode blob soft delete mainly rescues <em>deleted versions/snapshots</em>. Plain <code>undelete</code> is the rescue when versioning is <em>off</em>. Container soft delete is independent of both. Steps 3 (soft delete) and 3b (versioning) in "Step-by-step run" practise each way.</p></div>
<p>The command that switches on all four layers (flag names checked with <code>--help</code>, see the output above; in this lesson's lab soft delete and versioning are enabled <em>separately</em> so you see each rescue):</p>
<pre><code class="language-bash">az storage account blob-service-properties update --account-name &lt;ten&gt; --resource-group &lt;rg&gt; &#92;
  --enable-delete-retention true --delete-retention-days 14 &#92;
  --enable-versioning true &#92;
  --container-retention true --container-days 14</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the command returns the Blob service configuration JSON, where the delete section shows <code>enabled: true</code> with your number of days, and <code>isVersioningEnabled: true</code>. <strong>Done when:</strong> you can do both rescue methods from "Step-by-step run": step 3 (soft delete only: delete → <code>--include d</code> → <code>undelete</code>) and step 3b (versioning: overwrite → promote a previous version).</p></div>

<h4>When "nobody may delete it, not even an admin": immutable storage</h4>
<p>Soft delete and versioning can still be switched off or deleted by someone with the right permissions. When the customer demands <em>legal retention</em>, the only way to block deliberate deletion/overwrite is Blob <strong>immutable storage</strong> (WORM — write once, read many): <strong>time-based retention</strong> (data stays unchanged for N days, minimum 1 day) and <strong>legal hold</strong> (kept until you explicitly clear the hold). It applies at <em>container</em> level (container-level WORM) or <em>blob-version</em> level (version-level WORM, requires versioning). A new time-based policy starts <em>unlocked</em> for testing; once <em>locked</em> you can extend it but never shorten it. Per the Microsoft page: immutable storage does not combine with point-in-time restore and last access tracking, and a lifecycle <code>delete</code> action does not apply to blobs in an immutable container. The tag <code>loai=luu-phap-ly</code> on the <code>bao-cao-co-the-phap-ly</code> rule below is only a <em>label</em> — it stops nobody from deleting; blocking is the immutability policy's job (see the link at the end).</p>
<p><strong>Boundary with Azure Backup:</strong> soft delete/versioning keep copies <em>inside the same</em> storage account. Azure Backup for Blobs offers <em>operational backup</em> (continuous, built on point-in-time restore, stored in place) and <em>vaulted backup</em> (periodic copy to a Backup vault, retained up to 10 years, restored to a different account); Azure Files has snapshots and a vault-standard tier. That is lesson 7.4's job — here you only need to know which nets still live in the same account.</p>

<h3>Access tiers: choose by calculation</h3>
<div class="callout danger"><p><strong>INVENTED PRICES — not Azure prices.</strong> The price table in the simulation below (unit "xu") was made up for this lesson; the "xu" unit does not exist on Azure. Numbers such as 15 hours, 72 hours, 99.9% elsewhere in the lesson are the real ones from Microsoft's pages — do not mix them up. The simulation also <strong>ignores transaction and write fees</strong>, so the conclusion "Hot is cheapest from 200%" holds only for these invented prices; with real prices the direction may differ. For real numbers, replace the prices with those from the official pricing page.</p></div>
<p>Lesson 6.1 gave you the table of four tiers. What is left is <em>which tier for which data</em>. The principle in one sentence: the colder the tier, the <strong>lower the storage price per GB</strong> but the <strong>higher the read price per GB</strong>, so the cheapest tier depends on <em>how often you read the data back</em>. Everyday picture: renting storage space — a unit near home costs more rent but retrieving things is free; a unit in the suburbs is cheap rent but every pickup costs a courier fee.</p>
<p>The simulation below computes the 6-month total for 1,000 GB at four tiers when each month you read back 0%…400% of the capacity. <strong>The prices are INVENTED for the lesson</strong> (unit "xu"), made up to show the shape of the problem; replace them with real prices of your region from the official pricing page and run it again:</p>
<div class="out">Dữ liệu 1000 GB, giữ 6 tháng; mỗi tháng đọc lại bao nhiêu phần dữ liệu? (tổng xu / 6 tháng)
đọc/tháng        Hot     Cool     Cold  Archive   rẻ nhất
0%            120000    60000    24000     6000   Archive
5%            120000    62400    29400    24000   Archive
25%           120000    72000    51000    96000   Cold
50%           120000    84000    78000   186000   Cold
100%          120000   108000   132000   366000   Cool
200%          120000   156000   240000   726000   Hot
400%          120000   252000   456000  1446000   Hot</div>
<p>Reading the table: at 0–5% read per month the coldest tier wins; around 25–50% it is Cold; around 100% it is Cool; from 200% up, Hot itself is cheapest — <em>in this invented-price simulation only; do not infer the direction for real prices</em>. The rule that falls out: <em>a cold tier is only cheap when the data is truly cold</em>. The lower part of the output is the <strong>early deletion/tier-change fee</strong>: leaving Cool/Cold/Archive before 30/90/180 days is billed for the missing days (Microsoft's own example: an archived blob deleted after 45 days is charged 135 more days — the line "Archive after 45 days ⇒ 135 days missing" matches that example; in the output the labels are in Vietnamese).</p>
<div class="out">Phí xoá/đổi tầng sớm (tính theo ngày còn thiếu so với mức tối thiểu), ví dụ 1000 GB:
  rời Cool sau 10 ngày: thiếu 20 ngày ⇒ tính thêm 6667 xu (xấp xỉ, quy ra theo 30 ngày/tháng)
  rời Cold sau 60 ngày: thiếu 30 ngày ⇒ tính thêm 4000 xu (xấp xỉ, quy ra theo 30 ngày/tháng)
  rời Archive sau 45 ngày: thiếu 135 ngày ⇒ tính thêm 4500 xu (xấp xỉ, quy ra theo 30 ngày/tháng)
  rời Archive sau 200 ngày: thiếu 0 ngày ⇒ tính thêm 0 xu (xấp xỉ, quy ra theo 30 ngày/tháng)</div>
<p>Microsoft's access-tier page also describes <strong>smart tier</strong> (automatic movement between Hot/Cool/Cold by access pattern) and <strong>turbo tier</strong> (in preview). They change quickly — this lesson does not teach them in detail; read the access-tiers page before deciding.</p>

<h4>Rehydrate: getting data back from Archive</h4>
<p>An Archive blob is offline; to read it you must <strong>rehydrate</strong> it (bring it back to an online tier). Two methods: <strong>Set Blob Tier</strong> (change the tier in place) or <strong>Copy Blob</strong> (copy into a new blob in Hot/Cool/Cold; the source stays in Archive and incurs no early-deletion fee). Two priorities per the Microsoft page: <strong>Standard</strong> "might take up to 15 hours for objects under 10 GB", <strong>High</strong> "might complete in less than one hour for objects under 10 GB" (High is limited to 10 GiB per storage account per hour; you can raise Standard to High but not lower High to Standard). The CLI has the <code>--rehydrate-priority</code> flag (see the <code>--help</code> output above: Standard, High; marked [Preview]).</p>
<pre><code class="language-bash">az storage blob set-tier --account-name &lt;ten&gt; --container-name hopdong --name 2024/hd-001.pdf &#92;
  --tier Hot --rehydrate-priority High --auth-mode login</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the command prints nothing on success; when you list blobs, the archive status shows it is rehydrating to Hot before it becomes online. <strong>Done when:</strong> after the wait that matches the priority, you can download the blob. Do not try this with a large Archive blob on a lab account: rehydration and retrieval are billed.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — you rehydrate, then the lifecycle rule pushes the blob back to Archive.</strong> Changing the tier with Set Blob Tier does <em>not</em> change the blob's "last modified" time; a rule like "after 180 days since last modified, Archive" matches again at once and can throw the blob back into Archive the next day — you pay for rehydration, then pay again for Archive. The Microsoft page gives two ways out: add the <code>daysAfterLastTierChangeGreaterThan</code> condition to the <code>tierToArchive</code> action, or rehydrate with Copy Blob so you get a new blob. Also note: lifecycle rules can <em>not</em> rehydrate on their own.</p></div>

<h3>Advanced lifecycle rules</h3>
<p>Lesson 6.1 taught rules by "days since last modified". Four new tools (the condition, filter and JSON key names used in <code>policy2.json</code> — <code>baseBlob</code>, <code>version</code>, <code>tierToCool</code>, <code>tierToArchive</code>, <code>delete</code>, <code>enableAutoTierToHotFromCool</code>, <code>blobIndexMatch</code> with <code>"op": "=="</code> — were cross-checked against Microsoft's lifecycle pages on 09 Dec 2026):</p>
<ul>
<li><strong>Last access time</strong>: the condition <code>daysAfterLastAccessTimeGreaterThan</code>, usable only for the current version and meaningful only when you <em>enable tracking</em> (<code>--enable-last-access-tracking true</code>). Each access-time update is billed as an "other transaction", at most once per 24 hours per blob even if it is read thousands of times. The page says: if you use this condition without enabling tracking, <code>LastAccessTime</code> is not used; the <em>date tracking was enabled</em> is used instead.</li>
<li><strong>enableAutoTierToHotFromCool</strong>: a boolean placed <em>at the same level as</em> <code>tierToCool</code> inside <code>baseBlob</code>; a blob that dropped to Cool and is read again goes back to Hot. The page says: only with the <code>daysAfterLastAccessTimeGreaterThan</code> condition, and "only one time in 30 days".</li>
<li><strong>blobIndexMatch</strong>: filter by <em>blob index tag</em> (a key=value pair attached to the blob; for example <code>loai == luu-phap-ly</code>), up to 10 conditions per rule, flat-namespace accounts only. Multiple filters combine with AND. <code>prefixMatch</code> allows up to 10 prefixes, starting with the container name, no wildcards.</li>
<li><strong>Old versions and snapshots</strong>: a rule can delete old versions by <code>daysAfterCreationGreaterThan</code> — if you enable versioning and never clean up, cost swells silently.</li>
</ul>
<p>When two actions match the same blob, Azure applies the <strong>cheapest</strong> action; the page's example: <em>delete</em> is cheaper than <em>tierToArchive</em>, and <em>tierToArchive</em> is cheaper than <em>tierToCool</em>. The file <code>policy2.json</code> below has three rules:</p>
<pre><code class="language-json">{
  "rules": [
    {
      "name": "anh-it-xem-xuong-cool",
      "enabled": true,
      "type": "Lifecycle",
      "definition": {
        "filters": {
          "blobTypes": [ "blockBlob" ],
          "prefixMatch": [ "anh/" ]
        },
        "actions": {
          "baseBlob": {
            "tierToCool": { "daysAfterLastAccessTimeGreaterThan": 30 },
            "enableAutoTierToHotFromCool": true
          }
        }
      }
    },
    {
      "name": "bao-cao-co-the-phap-ly",
      "enabled": true,
      "type": "Lifecycle",
      "definition": {
        "filters": {
          "blobTypes": [ "blockBlob" ],
          "prefixMatch": [ "bao-cao/" ],
          "blobIndexMatch": [ { "name": "loai", "op": "==", "value": "luu-phap-ly" } ]
        },
        "actions": {
          "baseBlob": {
            "tierToCool": { "daysAfterModificationGreaterThan": 30 },
            "tierToArchive": { "daysAfterModificationGreaterThan": 90 }
          }
        }
      }
    },
    {
      "name": "tam-xoa-va-phien-ban-cu",
      "enabled": true,
      "type": "Lifecycle",
      "definition": {
        "filters": {
          "blobTypes": [ "blockBlob" ],
          "prefixMatch": [ "tam/" ]
        },
        "actions": {
          "baseBlob": {
            "tierToCool": { "daysAfterModificationGreaterThan": 2 },
            "delete": { "daysAfterModificationGreaterThan": 7 }
          },
          "version": {
            "delete": { "daysAfterCreationGreaterThan": 30 }
          }
        }
      }
    }
  ]
}</code></pre>
<p>The Node simulation reads <em>this very file</em> and applies it to seven blobs. It keeps: AND between filters, the "greater than N days" condition, the cheapest action wins. It ignores: the delay of up to 24 hours, <code>enableAutoTierToHotFromCool</code>, rehydration, money, real snapshots/versions.</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/storage/blobs/lifecycle-management-policy-structure
policy2.json: 3 rule — anh-it-xem-xuong-cool, bao-cao-co-the-phap-ly, tam-xoa-va-phien-ban-cu
theo dõi last access time: BẬT

tên blob               sửa/tạo/truy cập (ngày)  kết quả
anh/phong-a1.jpg        100/100/3                không đổi (không hành động nào đạt)
anh/hoi-xua.jpg         100/100/45               tierToCool (rule anh-it-xem-xuong-cool)
bao-cao/q1.pdf          120/120/100              tierToArchive (rule bao-cao-co-the-phap-ly) — cũng khớp: tierToCool
bao-cao/ban-nhap.pdf    120/120/100              không đổi (không hành động nào đạt)
bao-cao/q2.pdf          40/40/2                  tierToCool (rule bao-cao-co-the-phap-ly)
tam/export.csv          8/8/8                    delete (rule tam-xoa-va-phien-ban-cu) — cũng khớp: tierToCool
tam/export-moi.csv      3/3/3                    tierToCool (rule tam-xoa-va-phien-ban-cu)</div>
<p>Three things worth noticing: (1) <code>bao-cao/q1.pdf</code> matches both Cool and Archive, so Archive wins; <code>ban-nhap.pdf</code> sits in the same folder but <strong>has no tag</strong> <code>loai=luu-phap-ly</code>, so it is untouched; (2) <code>tam/export.csv</code> matches both Cool and delete ⇒ delete; (3) <code>anh/hoi-xua.jpg</code> goes down to Cool just because <em>nobody read it for 45 days</em>, while <code>phong-a1.jpg</code>, read 3 days ago, stays Hot — which is why last access time is worth more than "date modified" for photos. Now run the same simulation when tracking is <strong>not enabled</strong> (it follows the Microsoft page sentence above; only "enabled 1 day ago" is <em>this lesson's assumption</em>):</p>
<div class="out">tên blob               sửa/tạo/truy cập (ngày)  kết quả
anh/phong-a1.jpg        100/100/3                không đổi (không hành động nào đạt)
anh/hoi-xua.jpg         100/100/45               không đổi (không hành động nào đạt)</div>
<p>Both <code>anh/…</code> rows are "unchanged": the last-access mark equals the date tracking was enabled, so every blob counts as just read from that date, and <code>hoi-xua.jpg</code> only drops to Cool once 30 days have passed <em>since you enabled it</em>. The single takeaway: <strong>to make a last-access rule work, enable tracking first, then wait</strong>.</p>
<p>Apply the policy to your account:</p>
<pre><code class="language-bash">az storage account management-policy create --account-name &lt;ten&gt; --resource-group &lt;rg&gt; --policy @policy2.json</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the command returns JSON describing the policy just attached, with all three rule names. The rules take effect after up to 24 hours and run once a day, so do not wait for blobs to change tier immediately. <strong>Done when:</strong> <code>az storage account management-policy show</code> lists all three rules. The policy itself is free; tier-change calls are billed as ordinary operations, while deletes are free.</p></div>

<h3>Azure Files: a shared folder in the cloud</h3>
<p><strong>Azure Files</strong> is a managed file-sharing service: you create a <strong>file share</strong> and <em>mount</em> it on a machine like a normal drive/folder — unlike Blob (objects, accessed through an API/URL). Everyday picture: Blob is a parcel depot with ticket numbers; Azure Files is the "Shared" folder on a company network that anyone opens with Explorer/Finder. AWS comparison: EFS (NFS) and FSx for Windows (SMB) both map to Azure Files.</p>
<h4>Before choosing a protocol: which account type holds the share?</h4>
<table>
<thead><tr><th>Account type</th><th>Media</th><th>Protocol</th><th>In this lesson</th></tr></thead>
<tbody>
<tr><td>General-purpose v2 (<code>StorageV2</code>), Standard</td><td>HDD</td><td>SMB</td><td>Step 4 uses this (the very account created in step 1)</td></tr>
<tr><td><code>FileStorage</code>, Premium (<code>Premium_LRS</code>/<code>Premium_ZRS</code>)</td><td>SSD</td><td>SMB or NFS</td><td>NFS is <em>required</em> here (<code>--help</code>: "NFS protocol will be only available for premium file shares (file shares in the FileStorage account type)")</td></tr>
</tbody></table>
<p>To get an NFS share you must <em>create a new account</em> of type FileStorage — you cannot switch NFS on in step 1's GPv2 account. The two commands below (flag names and values checked with <code>--help</code>; not run in this lesson):</p>
<pre><code class="language-bash">az storage account create --name &lt;ten-moi&gt; --resource-group &lt;rg&gt; --location southeastasia &#92;
  --kind FileStorage --sku Premium_LRS --min-tls-version TLS1_2
az storage share-rm create --storage-account &lt;ten-moi&gt; --resource-group &lt;rg&gt; &#92;
  --name cache-chung --quota 100 --enabled-protocols NFS</code></pre>
<p><strong>This lesson's lab does NOT do NFS</strong>: NFS needs a private endpoint (lesson 3.2, extra network infrastructure) and a premium share is billed by provisioned capacity (see the pricing page) — too heavy for a 15–20 minute lab. The two commands above only show you the path.</p>
<table>
<thead><tr><th>Point</th><th>SMB</th><th>NFS</th></tr></thead>
<tbody>
<tr><td>Clients</td><td>Windows, Linux, macOS</td><td>Linux</td></tr>
<tr><td>Versions (per the Microsoft page)</td><td>SMB 3.1.1, 3.0, 2.1</td><td>NFS 4.1</td></tr>
<tr><td>Authentication</td><td>Per user: AD DS, Microsoft Entra Domain Services or Microsoft Entra Kerberos; or the account key (not recommended)</td><td>Not per user — relies on network rules: clients must connect through a <strong>private endpoint</strong> or a <strong>service endpoint</strong> with VNet restrictions</td></tr>
<tr><td>Media type</td><td>SSD (premium) or HDD (standard)</td><td>SSD; HDD in preview. <code>az storage share-rm create --help</code> says: NFS is only available on premium file shares (the FileStorage account type)</td></tr>
<tr><td>Outbound to the internet</td><td>Port 445; many ISPs block it outbound</td><td>Through a private network, not the public internet</td></tr>
</tbody></table>
<p>Key constraint: <strong>one share cannot use both SMB and NFS</strong> (though one storage account can hold both SMB and NFS shares), and the protocol is chosen at creation only (<code>--enabled-protocols</code> "can only be specified when creating a share"). The small simulation below tests six situations against exactly those rules:</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/storage/files/storage-files-planning
- Laptop Windows của PM cần mở thư mục chung
    SMB: ổn theo các quy tắc trên
- Hai container Linux trên AKS chia nhau thư mục cache
    NFS: ổn theo các quy tắc trên
- Máy Mac của dev gắn share NFS
    NFS: VƯỚNG → NFS chỉ cho máy khách Linux
- VM Linux gắn share NFS qua internet công cộng
    NFS: VƯỚNG → NFS cần private endpoint hoặc service endpoint, không gắn qua internet công cộng
- Nhà (ISP chặn 445) gắn share SMB trực tiếp qua internet
    SMB: VƯỚNG → cổng 445 bị chặn ra internet — đi qua đường mạng riêng (VPN/private endpoint) thay vì internet
- Ứng dụng muốn ACL theo từng user trên share NFS
    NFS: VƯỚNG → NFS không xác thực theo người dùng — dùng quy tắc mạng, hoặc đổi sang SMB</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Choose the protocol</span><span class="lz-d">Windows/macOS or per-user permissions ⇒ SMB. Only Linux/AKS sharing a folder ⇒ NFS</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Choose account type and media</span><span class="lz-d">NFS ⇒ premium/FileStorage. Ordinary SMB ⇒ GPv2 (TransactionOptimized, Hot or Cool tier)</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Lock down the network</span><span class="lz-d">NFS requires a private/service endpoint; for SMB avoid port 445 over the internet</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Turn on the net</span><span class="lz-d">Soft delete for shares (default 7 days, settable 1–365) and share snapshots</span></div>
</div>
<p>A <strong>share snapshot</strong> (a captured state of the share) is <em>incremental</em> — only data changed since the previous snapshot is stored; a share can have up to 200 snapshots and keep them up to 10 years (per the snapshot page). Mounting an NFS share on Linux per the Microsoft page (this is Microsoft's command line; replace the angle-bracket parts):</p>
<pre><code class="language-bash">sudo mount -t nfs &lt;ten-tai-khoan&gt;.file.core.windows.net:/&lt;ten-tai-khoan&gt;/&lt;ten-share&gt; /mount/&lt;ten-tai-khoan&gt;/&lt;ten-share&gt; -o vers=4,minorversion=1,sec=sys,nconnect=4</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Linux client mounting a share and no Azure account) — on your machine you should see:</strong> the command prints nothing on success; afterwards <code>df -h /mount/…</code> or <code>mount | grep nfs</code> shows an NFS 4.1 mount. If it hangs or times out, almost certainly your machine is not coming through the account's private endpoint/service endpoint. <strong>Done when:</strong> you create a file in the mounted folder and see it on a second machine that mounts the same share. The page also says: use <code>vers=4,minorversion=1</code> instead of <code>vers=4.1</code>. <strong>Refused even though the network is right?</strong> An account created with the CLI requires encryption in transit by default, and <code>mount -t nfs</code> is not encrypted: install the AZNFS package and change <code>-t nfs</code> to <code>-t aznfs</code> (preferred), or turn off the NFS encryption requirement in the Security settings of the file shares.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — mounting Azure Files with the account key "to be quick" and leaving the key in a script.</strong> This uses the account name as the user and the <em>account key</em> as the password: that key opens <em>everything</em> in the storage account, not just the share you need. The Microsoft page is explicit: not recommended for security reasons; if you must, go through a private/service endpoint. For professional SMB use identities (AD DS/Entra Kerberos); for NFS lock down the network.</p></div>

<h3>A real incident: backups existed but could not restore (GitLab.com, 31 Jan 2017)</h3>
<p>According to GitLab's official postmortem: on 31 January 2017, while handling a database replication problem, an engineer deleted data on the primary database machine by mistake; GitLab.com was down for hours and <strong>permanently lost</strong> data changes (projects, comments, accounts, issues, snippets) from about 17:20 to 00:00 UTC. The usable snapshot was one an engineer had taken by hand about six hours earlier; several other backup mechanisms did not work as everyone assumed. The direct lesson for this lesson: <strong>having a copy ≠ being able to restore</strong>. Redundancy, snapshots and soft delete are meaningless until you have <em>rehearsed a restore</em>. How to prevent it: put a rehearsal in the calendar every quarter — delete a test blob and undelete it, restore a share from a snapshot — and record the real time it took.</p>

<h3>Step-by-step run (on your Azure account)</h3>
<p>You need the lab from <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> (<code>az login</code> done, budget + alert in place). Everything lives in <strong>one dedicated resource group</strong> so one command deletes it. <strong>Lab only:</strong> the account still allows shared-key access because <code>az storage blob upload/file upload</code> use <code>--auth-mode key</code> for brevity — <em>do not do this at a company</em>: the account key opens everything; turn shared key off (lesson 6.1) and use <code>--auth-mode login</code> with a data role. Create a working folder and save each block as <code>lab-N-….sh</code> (and <code>policy2.json</code> above), then <code>chmod +x</code>. The files passed <code>shellcheck</code> on the authoring machine.</p>
<p><strong>Step 1 — create the resource group and an LRS storage account:</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 1: resource group riêng + storage account LRS (rẻ nhất) cho lab dự phòng
set -euo pipefail
RG=rg-labflow-duphong
LOC=southeastasia
SA="stlfdp$(date +%s | tail -c 8)"   # 3-24 ký tự, chỉ chữ thường + số, duy nhất toàn cầu
echo "$SA" &gt; .sa-name
echo "Storage account: $SA"
az group create --name "$RG" --location "$LOC" &#92;
  --tags project=labflow owner=cuong env=lab
az storage account create --name "$SA" --resource-group "$RG" --location "$LOC" &#92;
  --sku Standard_LRS --kind StorageV2 --min-tls-version TLS1_2 &#92;
  --allow-blob-public-access false
az storage account show --name "$SA" --resource-group "$RG" &#92;
  --query "{sku:sku.name, primary:primaryLocation, secondary:secondaryLocation}" -o json</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the account name printed, then JSON with <code>sku: Standard_LRS</code>, primary region <code>southeastasia</code> and <code>secondary</code> having no value (LRS has no secondary region). <strong>Done when:</strong> you read the SKU with the <code>show</code> command.</p></div>
<p><strong>Step 2 — upgrade to GRS and look at the secondary region:</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 2: nâng LRS -&gt; GRS (đổi SKU đơn giản, không cần conversion) rồi xem trạng thái vùng phụ
set -euo pipefail
RG=rg-labflow-duphong
SA="$(cat .sa-name)"
az storage account update --name "$SA" --resource-group "$RG" --sku Standard_GRS
az storage account show --name "$SA" --resource-group "$RG" &#92;
  --query "{sku:sku.name, primary:primaryLocation, secondary:secondaryLocation, statusOfSecondary:statusOfSecondary}" -o json
# Thống kê sao chép địa lý (gồm lastSyncTime) có thể chưa sẵn sàng ngay sau khi đổi SKU; thử lại sau ít phút
az storage account show --name "$SA" --resource-group "$RG" --expand geoReplicationStats &#92;
  --query "geoReplicationStats" -o json</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the SKU changes to <code>Standard_GRS</code>, and <code>secondary</code> is the name of the secondary region Azure chose (not changeable). Replication statistics (<code>lastSyncTime</code>) may not be available right after the change; wait a few minutes and rerun the last command. Remember: adding geo-replication has a one-time egress charge (negligible for lab data). <strong>Done when:</strong> you find the secondary region's name and understand why it is the "far-away city".</p></div>
<p><strong>Step 3 — soft delete only (no versioning): delete by mistake, then <code>undelete</code>:</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 3: CHỈ bật soft delete (KHÔNG bật versioning), xoá nhầm một blob rồi undelete
# (khi versioning bật, xoá blob hiện tại chỉ biến nó thành phiên bản cũ, không tạo blob "soft-deleted" — xem lab-3b)
# CHỈ VÌ LAB: dùng --auth-mode key cho gọn; ở công ty dùng --auth-mode login + role Storage Blob Data Contributor
set -euo pipefail
RG=rg-labflow-duphong
SA="$(cat .sa-name)"
az storage account blob-service-properties update --account-name "$SA" --resource-group "$RG" &#92;
  --enable-delete-retention true --delete-retention-days 7 &#92;
  --enable-versioning false &#92;
  --container-retention true --container-days 7
az storage container create --name anh --account-name "$SA" --auth-mode key
echo "phong-a1 v1" &gt; phong-a1.txt
az storage blob upload --account-name "$SA" --container-name anh --name phong-a1.txt --file phong-a1.txt --auth-mode key --overwrite
az storage blob delete --account-name "$SA" --container-name anh --name phong-a1.txt --auth-mode key
echo "--- sau khi xoá: blob không còn trong danh sách thường"
az storage blob list --account-name "$SA" --container-name anh --auth-mode key --query "[].name" -o tsv
echo "--- danh sách có blob đã xoá (include d)"
az storage blob list --account-name "$SA" --container-name anh --auth-mode key --include d --query "[].{name:name, deleted:deleted}" -o table
az storage blob undelete --account-name "$SA" --container-name anh --name phong-a1.txt --auth-mode key
echo "--- sau undelete:"
az storage blob list --account-name "$SA" --container-name anh --auth-mode key --query "[].name" -o tsv</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> after the delete the normal listing is empty; the <code>--include d</code> listing shows <code>phong-a1.txt</code> with <code>deleted</code> = true; after <code>undelete</code> the blob is back in the normal listing. <strong>Done when:</strong> you download the blob and its content is <code>phong-a1 v1</code>. Note: this step deliberately does <em>not</em> enable versioning — with versioning on, the blob would not appear in <code>--include d</code> (see step 3b).</p></div>
<p><strong>Step 3b — turn versioning on: overwrite by mistake, then "promote" the previous version:</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 3b: bật versioning, ghi đè blob, rồi đưa phiên bản CŨ lên làm bản hiện tại (promote) bằng Copy Blob
# CHỈ VÌ LAB: dùng --auth-mode key cho gọn; ở công ty dùng --auth-mode login
set -euo pipefail
RG=rg-labflow-duphong
SA="$(cat .sa-name)"
az storage account blob-service-properties update --account-name "$SA" --resource-group "$RG" &#92;
  --enable-versioning true
echo "ghi-chu v1" &gt; ghi-chu.txt
az storage blob upload --account-name "$SA" --container-name anh --name ghi-chu.txt --file ghi-chu.txt --auth-mode key --overwrite
echo "ghi-chu v2 (sửa nhầm)" &gt; ghi-chu.txt
az storage blob upload --account-name "$SA" --container-name anh --name ghi-chu.txt --file ghi-chu.txt --auth-mode key --overwrite
echo "--- các phiên bản (include v): bản cũ có versionId, bản hiện tại có isCurrentVersion=true"
az storage blob list --account-name "$SA" --container-name anh --auth-mode key --include v &#92;
  --query "[?name=='ghi-chu.txt'].{versionId:versionId, current:isCurrentVersion}" -o table
# versionId của bản CŨ (không phải bản hiện tại)
VID="$(az storage blob list --account-name "$SA" --container-name anh --auth-mode key --include v &#92;
  --query "[?name=='ghi-chu.txt' &amp;&amp; isCurrentVersion!=&#92;&#96;true&#92;&#96;].versionId | [0]" -o tsv)"
echo "versionId bản cũ: $VID"
# promote: sao chép phiên bản cũ đè lên blob hiện tại (tạo một phiên bản hiện tại mới, bản v2 thành phiên bản cũ)
az storage blob copy start --account-name "$SA" --destination-container anh --destination-blob ghi-chu.txt &#92;
  --source-uri "https://$SA.blob.core.windows.net/anh/ghi-chu.txt?versionid=$VID" --auth-mode key
sleep 3
az storage blob download --account-name "$SA" --container-name anh --name ghi-chu.txt --file ghi-chu-khoi-phuc.txt --auth-mode key --overwrite
cat ghi-chu-khoi-phuc.txt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the <code>--include v</code> listing of <code>ghi-chu.txt</code> has two rows: one with <code>current = true</code>, one older with a <code>versionId</code>; after <code>copy start</code> and the download, the file <code>ghi-chu-khoi-phuc.txt</code> prints <code>ghi-chu v1</code>. The <code>?versionid=</code> query parameter follows the Blob REST API; if the copy errors, check the parameter name in the "Copy Blob" documentation before suspecting the lab. <strong>Done when:</strong> the restored content is v1 (the text before the overwrite) and <code>--include v</code> now shows one more version.</p></div>
<p><strong>Step 4 — Azure Files over SMB:</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 4: một Azure Files share SMB nhỏ (quota 5 GiB), tải một tệp lên, liệt kê
# CHỈ VÌ LAB: --auth-mode key dùng khoá tài khoản (mở được MỌI thứ trong account). Ở công ty: tắt shared key, dùng danh tính
# (--auth-mode login --enable-file-backup-request-intent + role Storage File Data Privileged Contributor).
set -euo pipefail
RG=rg-labflow-duphong
SA="$(cat .sa-name)"
az storage share-rm create --storage-account "$SA" --resource-group "$RG" &#92;
  --name tai-lieu-chung --quota 5 --enabled-protocols SMB
echo "bien ban hop nhom" &gt; bien-ban.txt
az storage file upload --account-name "$SA" --share-name tai-lieu-chung &#92;
  --source bien-ban.txt --path bien-ban.txt --auth-mode key
az storage file list --account-name "$SA" --share-name tai-lieu-chung --auth-mode key &#92;
  --query "[].name" -o tsv</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the create-share command returns JSON with quota 5 and protocol SMB; the file listing prints <code>bien-ban.txt</code>. <strong>Done when:</strong> you see the file in the share. <strong>Lab only, not for a company:</strong> the upload/list commands use <code>--auth-mode key</code> (the account key); in real life use <code>--auth-mode login --enable-file-backup-request-intent</code> with the Storage File Data Privileged Contributor role. (Mounting the share on your own computer over SMB through port 445 may be blocked by your ISP — use the share's "Connect" blade in the portal to get the exact command for your operating system.)</p></div>
<p><strong>Step 5 — lifecycle rules:</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 5: bật theo dõi last access time rồi gắn policy2.json vào tài khoản
set -euo pipefail
RG=rg-labflow-duphong
SA="$(cat .sa-name)"
az storage account blob-service-properties update --account-name "$SA" --resource-group "$RG" &#92;
  --enable-last-access-tracking true
az storage account management-policy create --account-name "$SA" --resource-group "$RG" &#92;
  --policy @policy2.json
az storage account management-policy show --account-name "$SA" --resource-group "$RG" &#92;
  --query "policy.rules[].name" -o tsv</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> three rule names printed: <code>anh-it-xem-xuong-cool</code>, <code>bao-cao-co-the-phap-ly</code>, <code>tam-xoa-va-phien-ban-cu</code>. <strong>Done when:</strong> exactly those three names. Takes up to 24 hours to take effect.</p></div>
<p><strong>Step 6 — CLEAN UP (mandatory, otherwise it costs money):</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn: xoá cả resource group (gồm storage account, share, blob)
set -euo pipefail
az group delete --name rg-labflow-duphong --yes --no-wait
rm -f .sa-name phong-a1.txt bien-ban.txt
echo "Đã gửi lệnh xoá; kiểm: az group exists --name rg-labflow-duphong (false khi xong)"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the command returns at once (<code>--no-wait</code>); a few minutes later <code>az group exists --name rg-labflow-duphong</code> prints <code>false</code>. <strong>Done when:</strong> it prints <code>false</code>. This really deletes the whole resource group: check the name before you press Enter and never run it against a project's resource group.</p></div>

<h3>What if…?</h3>
<ul>
<li><strong>What if you enabled GRS and the primary region is down for 3 hours?</strong> You can fail over, but the not-yet-copied tail is lost and the account becomes LRS in the new region. Decide based on Last Sync Time and agree the RPO with the customer <em>beforehand</em>, not while everything is on fire.</li>
<li><strong>What if you pick ZRS in a region without availability zones?</strong> ZRS needs a region with zones; do not assume every region has them. Check the documentation on "regions that support availability zones" before locking the design; this lesson does not claim any region.</li>
<li><strong>What if you put everything in Archive "to be cheap"?</strong> Hypothetical: Monday morning the customer asks about last year's contract, you press rehydrate (Standard) and must say "tomorrow afternoon". Archive is only for data you are sure you will almost never need urgently.</li>
<li><strong>What if you enable versioning and forget a rule to delete old versions?</strong> Every overwrite keeps a copy billed like live data; the invoice creeps up unnoticed. Always pair them: enable versioning ⇒ add a rule that deletes old versions.</li>
<li><strong>What if your home machine cannot mount the SMB share?</strong> Many ISPs block port 445; that is not an Azure bug. Go through a VPN/private network or share another way.</li>
</ul>

<h3>How does cuongthai.com do this today, and when is this mechanism worth it?</h3>
<p>cuongthai.com keeps photos/videos on Cloudflare R2 and PostgreSQL data on a VPS; secrets live in <code>.env</code> on the VPS. R2's redundancy is Cloudflare's job — this lesson does not claim details; read their documentation if you want to compare. A lesson you can apply right now: on 10 Oct 2026, running tests on a personal machine with the real R2 key left test junk in the production bucket (98 files cleaned by hand). A redundancy level, however expensive, would copy that junk faithfully — what saves you is a <em>sandbox when not in production</em> (which you built) and the <em>ability to go back to the previous state</em> (soft delete/versioning on Azure; on the VPS, a rehearsed backup, see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-1-tao-sao-luu">deploy-vps 10.1</a>). When is geo-redundancy worth it? When the data cannot be recreated <em>and</em> the contract requires surviving the loss of a whole region. For a personal site on one VPS, rehearsed off-machine backups are usually enough; GRS/GZRS is a real extra cost, worth paying when a customer demands it.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>The redundancy level is recorded in the design document</strong> with the reason and the RPO/RTO the customer approved; changes go through a pull request (Bicep/Terraform), not by clicking in the portal.</li>
<li><strong>Tags</strong> for owner/environment/cost on every storage account (lesson 1.5); Azure Policy blocks creating accounts with the wrong redundancy or without soft delete in production.</li>
<li><strong>Soft delete + versioning + lifecycle rules ship together</strong> in the shared template — nobody creates a "bare" account.</li>
<li><strong>Restore rehearsals</strong> on a schedule, with the time recorded; failover is tried in a staging environment.</li>
<li><strong>Intern, first week:</strong> you are usually granted Reader/Contributor on one of the customer's resource groups. A common first task: read the existing storage account configuration, write SKU/soft delete/lifecycle rules in a table and ask your mentor which items deviate from the standard — <em>read and ask</em>, not yet fix.</li>
<li>Outsourcing customers often demand traceability: each redundancy change should link to a work item (Boards chapter 8) and have a reviewer.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>1. (Intern/fresher) How do LRS, ZRS and GRS differ?</strong><br>Model answer: LRS keeps the copies in one datacenter of the primary region; ZRS keeps them in at least three availability zones of the primary region, written synchronously; GRS is LRS in the primary region plus an asynchronous copy to a far-away secondary region. GZRS is ZRS plus the secondary region. <strong>Follow-up:</strong> "Does GRS replace backup?" — No: it saves you from infrastructure failure, but an accidental delete/overwrite is copied too. <strong>Common mistake:</strong> saying "GRS means I have a backup", or confusing durability (the nines) with availability SLA.</p>
<p><strong>2. (Intern/fresher → 1–2 years) The customer asks "what if someone deletes a container by mistake?" — what do you answer?</strong><br>Model answer: enable container soft delete (rescues the whole container) and blob soft delete, state the retention time; if older versions matter, enable versioning — <em>but with versioning on, deleting a blob only turns the current version into a previous version, so you restore by promoting a version (Copy Blob), not with undelete</em>; then blob soft delete mainly rescues deleted versions/snapshots, and <code>undelete</code> is the rescue when versioning is off. Optionally point-in-time restore, which requires soft delete, change feed and versioning; if the customer needs protection from deliberate deletion, add immutable storage. <strong>Follow-up:</strong> "What do they cost?" — soft-deleted data and versions are billed like live data, so you need a rule that deletes old versions. <strong>Common mistake:</strong> not knowing point-in-time restore needs three prerequisite features; forgetting cost.</p>
<p><strong>3. (1–2 years) How do you pick Hot/Cool/Cold/Archive for monthly reports?</strong><br>Model answer: by how often it is read back: cold data goes to a cold tier, but account for early-deletion fees (30/90/180 days), retrieval fees, and that Archive needs rehydration (Standard up to 15 hours for objects under 10 GB); set a lifecycle rule to lower tiers automatically. <strong>Follow-up:</strong> "What happens after rehydrating with Set Blob Tier?" — a rule based on last modified can push it back to Archive; use <code>daysAfterLastTierChangeGreaterThan</code> or Copy Blob. <strong>Common mistake:</strong> assuming a colder tier is always cheaper.</p>
<p><strong>4. (3+ years) Design storage for customer data that must survive loss of a whole region, with a 15-minute RPO.</strong><br>Model answer: GZRS or GRS (depending on whether you need zones), enable Geo priority replication if you need the committed RPO for block blobs, monitor Last Sync Time, soft delete + versioning for human error, a failover procedure with a human approver because data loss is unavoidable, rehearsals, and remember that after failover the account becomes LRS so geo must be rebuilt. Archive does not combine with ZRS/GZRS. <strong>Follow-up:</strong> "How does planned failover differ from unplanned?" — planned is not expected to lose data while both regions are healthy. <strong>Common mistake:</strong> promising "no data loss" with asynchronous replication.</p>
<p><strong>Bonus.</strong> "NFS or SMB for Azure Files?" — SMB: Windows/macOS/Linux, per-user authentication; NFS: Linux, 4.1, relies on a private network, no per-user authentication, one protocol per share.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Rerun the three simulations in the lesson folder (<code>02-du-phong-sim.mjs</code>, <code>03-tang-chi-phi-sim.mjs</code>, <code>04-vong-doi-sim.mjs</code>) — if you have copies: <code>node file-name</code>.</li>
<li>In <code>03-tang-chi-phi-sim.mjs</code> replace the invented prices with real prices of a region you pick (from the official pricing page), run again and note: at what read rate does Cool start to beat Hot?</li>
<li>Edit <code>policy2.json</code>: add a rule that deletes <code>tam/</code> files after 3 days; rerun <code>04-vong-doi-sim.mjs</code> and explain why <code>tam/export-moi.csv</code> (3 days old) is still not deleted (hint: "greater than", not "equal to").</li>
<li>Do steps 1–6 (including 3b) in full on your Azure account, finishing with the cleanup command.</li>
</ol><p><strong>Done when:</strong> you can state the break-even read rate between two tiers with the prices you entered, <code>az group exists</code> prints <code>false</code>, and you can answer aloud: "why can GRS not rescue an accidental delete?"</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Redundancy</span><span class="v">The number and placement of copies that survive infrastructure failures — not a backup.</span></div>
<div class="kv"><span class="k">LRS / ZRS / GRS / GZRS</span><span class="v">Copies in one datacenter / several zones / plus a secondary region / several zones plus a secondary region.</span></div>
<div class="kv"><span class="k">RA-GRS, RA-GZRS (read-access)</span><span class="v">Variants that allow reading from the secondary region through an address with the -secondary suffix.</span></div>
<div class="kv"><span class="k">Last Sync Time</span><span class="v">The latest moment at which primary-region data is certainly also in the secondary region.</span></div>
<div class="kv"><span class="k">Account failover</span><span class="v">Turning the secondary region into the primary; unplanned can lose data and leaves the account LRS.</span></div>
<div class="kv"><span class="k">Rehydrate</span><span class="v">Bringing an Archive blob back to an online tier so it can be read; Standard or High priority.</span></div>
<div class="kv"><span class="k">Soft delete / versioning</span><span class="v">Keeping deleted blobs / older versions for a period so they can be restored.</span></div>
<div class="kv"><span class="k">Azure Files, SMB, NFS</span><span class="v">A share mounted like a drive; SMB for Windows/macOS/Linux, NFS 4.1 for Linux.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Choose redundancy by risk: LRS (one datacenter), ZRS (several zones), GRS/GZRS (plus a secondary region, copied asynchronously).</li>
<li>Redundancy saves you from infrastructure failure, not accidental deletes — you need soft delete, versioning (with versioning on, restore by promoting a previous version), immutability when deletion must be blocked, and rehearsed restores.</li>
<li>An unplanned failover can lose data (Last Sync Time) and turns the account into LRS.</li>
<li>A cold tier is only cheap when data is truly cold; count early-deletion, retrieval and rehydration costs (Archive does not combine with ZRS/GZRS).</li>
<li>Advanced lifecycle rules: last access time, blob index tags, versions; when two actions match, the cheapest action wins.</li>
<li>Azure Files: SMB for users and Windows/macOS, NFS 4.1 for Linux over a private network; one protocol per share.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/storage/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Azure Storage documentation</span><span class="lc-sub">The entry point for every page on redundancy, access tiers, Azure Files and lifecycle; read the redundancy and lifecycle sections.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/storage/blobs/immutable-storage-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Immutable storage for Blobs (WORM)</span><span class="lc-sub">Time-based retention, legal hold, container and version level — the only way to block deliberate deletion/overwrite.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">AWS ↔ Azure service comparison</span><span class="lc-sub">The official table EFS/FSx/S3 ↔ Azure Files/Blob.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab postmortem, 31 Jan 2017</span><span class="lc-sub">The lesson "a backup only counts once you have rehearsed the restore".</span></span>
</a>
<a class="link-card" href="https://azure.microsoft.com/en-us/pricing/free-services" target="_blank" rel="noopener">
  <span class="lc-ico">💰</span>
  <span class="lc-body"><span class="lc-title">Azure free services and pricing pages</span><span class="lc-sub">Get real prices/limits per region to replace the invented numbers in the simulations.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.2 · Dự phòng và các kiểu lưu trữ khác</span>
<h2>Dữ liệu sống sót thế nào: chọn mức dự phòng, tầng truy cập, Azure Files và luật vòng đời</h2>
<p class="lead">Bài này trả lời một câu hỏi: nếu một máy, một datacenter, cả một vùng Azure — hoặc một đồng nghiệp bấm nhầm nút xoá — thì dữ liệu của LabFlow còn không, và mình trả bao nhiêu tiền để có sự an tâm đó? Học xong bạn chọn được <strong>mức dự phòng</strong> (redundancy: LRS/ZRS/GRS/GZRS) theo rủi ro và giá, phân biệt <em>dự phòng</em> với <em>sao lưu</em>, chọn <strong>tầng truy cập</strong> (Hot/Cool/Cold/Archive) bằng phép tính chứ không bằng cảm tính, dựng <strong>Azure Files</strong> (chia sẻ tệp SMB/NFS) đúng chỗ, và viết <strong>luật vòng đời</strong> nâng cao hơn bài 6.1.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-5-phien-ban-vong-doi">Cloud AWS 2.5 — Phiên bản, luật vòng đời và lớp lưu trữ</a>: bật versioning để giữ bản cũ, viết luật vòng đời chuyển lớp lưu trữ/xoá theo số ngày. Bài này KHÔNG giảng lại; nó chuyển ý đó sang Azure và đi tiếp: dữ liệu nằm ở <em>mấy bản, ở đâu</em>, chọn tầng bằng phép tính, lưới đỡ khi xoá nhầm, chia sẻ tệp kiểu thư mục chung, và những cạnh sắc của luật vòng đời.</p></div>

<p>Trong khoá này, bài 6.1 — Storage account và Blob Storage (ngay trước bài này trong chương; chưa lên web nên chưa có liên kết) dạy storage account → container → blob, bốn cách vào một blob, SAS hạn ngắn, tắt truy cập công khai và bản đầu của luật vòng đời (bảng Hot/Cool/Cold/Archive, thời gian lưu tối thiểu 30/90/180 ngày). Bài này dựa trên đó và không lặp lại.</p>

<p>Cần có trước: lab và ngân sách ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>, resource group ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">bài 1.2</a>, và storage account ở bài 6.1. Mạng riêng (private endpoint) mà Azure Files NFS cần được dạy ở <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">bài 3.2</a>; sao lưu cả máy/CSDL bằng Azure Backup ở bài 7.4 (sẽ học, chưa lên web nên chưa có liên kết).</p>

<h3>Tuần đầu thực tập: "nếu cả vùng Azure sập thì ảnh còn không?" (tình huống giả định)</h3>
<p>Giả sử bạn là intern DevOps ở một dự án outsourcing. Khách hàng gửi một bảng câu hỏi bảo mật trước ngày nghiệm thu, dòng 14 viết: <em>"Nếu một datacenter của nhà cung cấp cloud bị sự cố, dữ liệu có mất không? Nếu cả một vùng bị sự cố thì sao? Ai chịu trách nhiệm khôi phục khi nhân viên xoá nhầm?"</em> Mentor nhìn bạn: "Em xem storage account của dự án đang dùng mức nào, rồi viết câu trả lời."</p>
<p>Bạn mở portal, thấy chữ <code>Standard_LRS</code>. Câu trả lời trung thực: "một datacenter thì <em>không</em> an toàn, cả vùng thì <em>chưa</em> có kế hoạch, xoá nhầm thì phải kiểm soft delete". Bài này cho bạn đủ từ vựng và phép thử để trả lời đúng từng câu — và biết sửa. Bản đồ của bài:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bốn rủi ro, bốn mức dự phòng</div><div class="lz-nsub">Ổ đĩa hỏng · datacenter sập · cả vùng ngừng · người xoá nhầm — mỗi mức LRS/ZRS/GRS/GZRS che được đến đâu</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Failover và đổi mức dự phòng</div><div class="lz-nsub">Last Sync Time, mất dữ liệu có chủ đích, đổi mức bằng một lệnh hay phải "conversion"</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dự phòng KHÔNG phải sao lưu</div><div class="lz-nsub">Soft delete, versioning, restore theo thời điểm — lưới đỡ cho "xoá nhầm"</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tầng truy cập bằng phép tính</div><div class="lz-nsub">Hot/Cool/Cold/Archive theo tỉ lệ đọc; rehydrate (hồi dữ liệu từ Archive về tầng đọc được); bẫy đổi tầng rồi bị luật đẩy lại</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Luật vòng đời nâng cao</div><div class="lz-nsub">Last access time, tag, version, hành động nào thắng khi hai luật cùng khớp</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Azure Files: SMB hay NFS</div><div class="lz-nsub">Thư mục chung trên cloud; ai gắn được, xác thực thế nào, cổng 445</div></div></div>
</div>

<h3>Bảng đối chiếu AWS ↔ Azure cho bài này</h3>
<table>
<thead><tr><th>Việc</th><th>AWS (bạn đã học)</th><th>Azure (bài này)</th></tr></thead>
<tbody>
<tr><td>Chọn số bản sao và nơi đặt</td><td>S3 Standard mặc định lưu trên từ 3 availability zone trở lên (≈ <strong>ZRS</strong>); S3 One Zone-IA chỉ một AZ (≈ <strong>LRS</strong>); sao chép sang vùng khác là tính năng bạn tự bật (Cross-Region Replication ≈ thêm phần địa lý của <strong>GRS</strong>)</td><td>Chọn <strong>mức dự phòng ngay lúc tạo storage account</strong> (SKU LRS/ZRS/GRS/GZRS). <strong>LRS là mức rẻ nhất và không có zone</strong> — đừng coi S3 là "LRS"; S3 Standard gần ZRS hơn. Azure CLI mặc định <code>Standard_RAGRS</code>, nên luôn đặt <code>--sku</code> rõ ràng</td></tr>
<tr><td>Thư mục chung dùng NFS</td><td>EFS</td><td><strong>Azure Files</strong> (trang đối chiếu Microsoft ghi: EFS → Azure Files)</td></tr>
<tr><td>Chia sẻ tệp kiểu Windows (SMB)</td><td>FSx for Windows File Server</td><td>Cũng <strong>Azure Files</strong>; FSx for NetApp ONTAP thì ứng với Azure NetApp Files</td></tr>
<tr><td>Tầng lưu rẻ dần</td><td>Standard-IA, Glacier Instant Retrieval, Flexible/Deep Archive</td><td>Cool, Cold, Archive (đã dạy ở 6.1); phần thêm của bài này là cách <em>chọn</em> và <em>lấy lại</em></td></tr>
<tr><td>Cứu khi xoá nhầm</td><td>S3 Versioning (bài AWS 2.5)</td><td>Blob soft delete + versioning + container soft delete + point-in-time restore</td></tr>
<tr><td>Luật vòng đời</td><td>S3 Lifecycle rule</td><td>Lifecycle management policy (JSON; thêm điều kiện "last access time" và lọc bằng blob index tag)</td></tr>
</tbody></table>
<p>Điểm khác lớn nhất: ở AWS bạn thường nghĩ "bucket ở vùng nào, có bật replication chưa" — và S3 Standard đã sẵn nhiều zone. Ở Azure câu hỏi nằm ngay lúc <em>tạo</em> storage account: "chọn SKU nào" — SKU chính là mức dự phòng, và mức rẻ nhất (LRS) yếu hơn thứ bạn quen ở S3 Standard. (Chi tiết phía S3 theo trang storage classes của AWS.)</p>

<h3>Bốn rủi ro, bốn mức dự phòng</h3>
<p><strong>Dự phòng</strong> (redundancy) là việc Azure giữ nhiều bản sao dữ liệu của bạn để chịu được hỏng hóc phần cứng. Liên tưởng đời thường: bạn có một cuốn sổ quan trọng. LRS là photo thêm vài bản <em>để cùng trong một cái tủ</em>. ZRS là cất ba bản ở ba toà nhà khác nhau trong cùng thành phố. GRS là bản chính trong tủ ở thành phố này và có bản gửi bưu điện sang thành phố xa. GZRS là ba toà nhà ở thành phố này cộng thêm một bản ở thành phố xa.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Vùng (region) và vùng phụ (secondary region)</span><span class="v">Region là cụm datacenter ở một khu vực địa lý. Với GRS/GZRS, vùng phụ là vùng "ghép cặp" xa hàng trăm dặm; trang Microsoft ghi vùng phụ được quyết định theo vùng chính và không đổi được.</span></div>
<div class="kv"><span class="k">Availability zone (vùng khả dụng)</span><span class="v">Các toà nhà datacenter tách biệt (điện, làm mát, mạng riêng) trong cùng một region.</span></div>
<div class="kv"><span class="k">Đồng bộ và bất đồng bộ</span><span class="v">Đồng bộ: ghi xong ở mọi bản rồi mới báo thành công. Bất đồng bộ: báo thành công trước, bản ở xa được sao sau vài phút.</span></div>
</div>
<div class="callout ok"><p><strong>Bốn từ sẽ gặp liên tục — giải nghĩa một lần ở đây:</strong></p><ul>
<li><strong>RPO</strong> (Recovery Point Objective) = mất tối đa <em>bao nhiêu phút dữ liệu</em>. Ví dụ: sự cố lúc 09:31, RPO 15 phút nghĩa là bạn chấp nhận mất những gì ghi sau 09:16.</li>
<li><strong>RTO</strong> (Recovery Time Objective) = mất <em>bao lâu để chạy lại</em>. Ví dụ: sự cố lúc 09:31, RTO 1 giờ nghĩa là 10:31 hệ thống phải dùng được.</li>
<li><strong>Egress</strong> = băng thông dữ liệu đi <em>ra</em> khỏi Azure, bị tính tiền; thêm sao chép sang vùng khác bị tính phí này một lần.</li>
<li><strong>Rehydrate</strong> = hồi blob từ Archive (offline) về Hot/Cool/Cold để đọc được; mục tầng truy cập sẽ dạy kỹ.</li></ul></div>
<table>
<thead><tr><th>Mức</th><th>Bản sao nằm ở đâu (theo trang Microsoft)</th><th>Độ bền (durability) ghi trên trang</th><th>Chịu được</th></tr></thead>
<tbody>
<tr><td><strong>LRS</strong><br>locally redundant</td><td>Một datacenter vật lý trong vùng chính</td><td>ít nhất 99,999999999% (11 chữ số 9)</td><td>Ổ/máy hỏng. <strong>Không</strong> chịu được cả datacenter sập</td></tr>
<tr><td><strong>ZRS</strong><br>zone-redundant</td><td>Ba hoặc nhiều availability zone trong vùng chính, ghi đồng bộ</td><td>ít nhất 99,9999999999% (12 chữ số 9)</td><td>Một zone sập. Không chịu được cả vùng ngừng</td></tr>
<tr><td><strong>GRS</strong><br>geo-redundant</td><td>LRS ở vùng chính + sao <em>bất đồng bộ</em> sang vùng phụ</td><td>ít nhất 99,99999999999999% (16 chữ số 9)</td><td>Cả vùng chính ngừng (qua failover, có thể mất phần chưa sao)</td></tr>
<tr><td><strong>GZRS</strong><br>geo-zone-redundant</td><td>ZRS ở vùng chính + sao bất đồng bộ sang vùng phụ</td><td>ít nhất 99,99999999999999% (16 chữ số 9)</td><td>Cả zone lẫn cả vùng</td></tr>
</tbody></table>
<p>Hai biến thể "RA" (read-access): <strong>RA-GRS</strong> và <strong>RA-GZRS</strong> cho phép <em>đọc</em> ở vùng phụ ngay cả khi vùng chính vẫn sống — địa chỉ vùng phụ là tên tài khoản thêm hậu tố <code>-secondary</code> (ví dụ <code>myaccount-secondary.blob.core.windows.net</code>). Số chín là "độ bền" (xác suất không mất dữ liệu), khác với "độ khả dụng" (SLA — dịch vụ có trả lời được không): trang Microsoft ghi với yêu cầu đọc/ghi LRS và ZRS "ít nhất 99,9%", RA-GRS yêu cầu đọc "ít nhất 99,99%". Đừng trộn hai con số.</p>
<div class="callout warn"><p>Hai ràng buộc hay làm bạn vấp: (1) tầng <strong>Archive</strong> hiện không hỗ trợ tài khoản ZRS, GZRS hay RA-GZRS (trang Microsoft ghi rõ) — muốn Archive thì chọn LRS/GRS/RA-GRS; (2) <strong>Azure Files</strong> hỗ trợ LRS, ZRS, GRS, GZRS nhưng <em>không</em> hỗ trợ RA-GRS/RA-GZRS, và share loại SSD chỉ có LRS/ZRS.</p></div>

<h4>Bốn rủi ro nhìn trong một mô phỏng</h4>
<p>Mô phỏng Node dưới đây áp quy tắc ở trên cho bốn sự cố. Nó giữ: LRS một datacenter, ZRS nhiều zone, GRS/GZRS sao bất đồng bộ sang vùng phụ. Nó bỏ qua SLA, giá, số chín, thời gian failover thật. Dòng cuối của mỗi khối mới là cái làm nhiều người bất ngờ: <strong>không mức dự phòng nào cứu được xoá nhầm</strong>, vì lệnh xoá cũng được sao đi khắp nơi.</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/storage/common/storage-redundancy

[LRS]
  một ổ đĩa/máy chủ hỏng          → còn dữ liệu, không ai thấy
  một datacenter (một zone) sập   → KHÔNG còn bản nào ở nơi khác
  cả vùng (region) ngừng          → không truy cập được tới khi vùng hoạt động lại
  dev xoá nhầm một container      → MẤT (mọi mức dự phòng sao chép cả lệnh xoá) — cần soft delete/versioning

[ZRS]
  một ổ đĩa/máy chủ hỏng          → còn dữ liệu, không ai thấy
  một datacenter (một zone) sập   → còn dữ liệu, vẫn đọc/ghi được ở vùng chính
  cả vùng (region) ngừng          → không truy cập được tới khi vùng hoạt động lại
  dev xoá nhầm một container      → MẤT (mọi mức dự phòng sao chép cả lệnh xoá) — cần soft delete/versioning

[GRS]
  một ổ đĩa/máy chủ hỏng          → còn dữ liệu, không ai thấy
  một datacenter (một zone) sập   → không truy cập được; chỉ cứu bằng failover sang vùng phụ, mất phần chưa đồng bộ
  cả vùng (region) ngừng          → có thể failover sang vùng phụ — mất phần chưa đồng bộ
  dev xoá nhầm một container      → MẤT (mọi mức dự phòng sao chép cả lệnh xoá) — cần soft delete/versioning

[GZRS]
  một ổ đĩa/máy chủ hỏng          → còn dữ liệu, không ai thấy
  một datacenter (một zone) sập   → còn dữ liệu, vẫn đọc/ghi được ở vùng chính
  cả vùng (region) ngừng          → có thể failover sang vùng phụ — mất phần chưa đồng bộ
  dev xoá nhầm một container      → MẤT (mọi mức dự phòng sao chép cả lệnh xoá) — cần soft delete/versioning</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Hỏi 1</span><span class="lz-t">Mất dữ liệu thì hậu quả thế nào?</span><span class="lz-d">Ảnh cache tạo lại được ⇒ LRS đủ. Hợp đồng/báo cáo không tạo lại được ⇒ ít nhất ZRS</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 2</span><span class="lz-t">Cả vùng ngừng thì chịu được bao lâu?</span><span class="lz-d">Chịu được vài giờ ⇒ ZRS. Không chịu được ⇒ GRS/GZRS</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 3</span><span class="lz-t">Chấp nhận mất bao nhiêu dữ liệu mới nhất?</span><span class="lz-d">Sao bất đồng bộ nên luôn có "đuôi" chưa sang vùng phụ (RPO)</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 4</span><span class="lz-t">Có cần đọc từ vùng phụ khi vùng chính vẫn sống?</span><span class="lz-d">Có ⇒ RA-GRS/RA-GZRS (Blob; không áp cho Azure Files)</span></div>
</div>
<p>Về tiền: mức càng nhiều bản/càng xa thì đơn giá lưu càng cao, và <strong>bài này không chép con số nào</strong> vì giá đổi theo thời gian và vùng — mở trang giá chính thức ở cuối bài, chọn vùng của bạn, so cột LRS với cột GRS. Quy tắc ngón tay cái: dữ liệu <em>tạo lại được</em> thì chọn rẻ; dữ liệu <em>không tạo lại được</em> thì trả thêm.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "GRS nghĩa là có sao lưu".</strong> GRS bảo vệ khỏi hỏng <em>hạ tầng</em>, không bảo vệ khỏi <em>lỗi của con người và phần mềm</em>. Dev chạy nhầm script ghi đè 1.000 ảnh, bản ghi đè cũng được sao sang vùng phụ y hệt. Mức dự phòng trả lời "máy hỏng thì sao"; soft delete/versioning (mục sau) mới trả lời "người xoá nhầm thì sao". Cần cả hai.</p></div>

<h3>Failover: khi vùng chính ngừng và bạn phải quyết</h3>
<p>Với GRS/GZRS, khi vùng chính sự cố kéo dài bạn có thể yêu cầu <strong>account failover</strong>: Azure đổi bản ghi DNS của tài khoản để điểm cuối vùng phụ trở thành điểm cuối chính. Ba điều trang Microsoft nhấn mạnh:</p>
<ul>
<li><strong>Chỉ tài khoản GRS/GZRS (và RA-GRS/RA-GZRS) mới failover được.</strong> LRS và ZRS không có vùng phụ nên không có lệnh này (trang Microsoft: "Unlike LRS and ZRS, geo-redundant storage also provides support for an unplanned failover"); GZRS chỉ cho tài khoản general-purpose v2. Chạy lệnh trên tài khoản LRS/ZRS sẽ không dùng được — kiểm SKU trước.</li>
<li><strong>Failover không có kế hoạch (unplanned) thường kèm mất dữ liệu</strong>: bất cứ thứ gì ghi ở vùng chính mà chưa tới vùng phụ thì mất vĩnh viễn. Thuộc tính <strong>Last Sync Time</strong> cho biết lần gần nhất dữ liệu vùng chính đã chắc chắn có ở vùng phụ; trước khi bấm, hãy đọc nó.</li>
<li>Sau failover không kế hoạch, tài khoản thành <strong>LRS</strong> ở vùng chính mới — hết dự phòng địa lý, việc đầu tiên là dựng lại GRS/GZRS. Một tài khoản LRS sinh ra từ failover tự quản như vậy không chuyển sang ZRS/GZRS được.</li>
<li>Failover có kế hoạch (planned) dùng để diễn tập hoặc chủ động chuyển: hai vùng đổi vai, dự phòng địa lý được giữ, và trang ghi không mong đợi mất dữ liệu miễn là <em>cả hai vùng còn sống</em> suốt quá trình. Nó không hỗ trợ point-in-time restore và change feed (trang ghi). Thời gian hoàn tất của failover tự quản "thường dưới một giờ".</li>
<li><strong>Cờ quyết định:</strong> theo <code>--help</code>, nếu bỏ <code>--failover-type</code> thì mặc định là <strong>Unplanned</strong> — luôn ghi rõ cờ.</li>
</ul>
<p>Về RPO (mức dữ liệu chấp nhận mất): trang Microsoft nói tuỳ chọn <strong>Geo priority replication</strong> bảo đảm RPO của block blob "nhỏ hơn hoặc bằng 15 phút". Trang <em>không</em> nói đó là mặc định cho mọi tài khoản — nếu hợp đồng yêu cầu RPO, hãy bật đúng tuỳ chọn và đọc lại điều khoản. Mô phỏng dưới đây dùng độ trễ <strong>giả định 7 phút</strong> (số của bài, không phải của Azure) để bạn thấy "đuôi" bị mất trông thế nào:</p>
<div class="out">Giả định: độ trễ sao chép 7 phút (số GIẢ ĐỊNH); vùng chính sập lúc 09:31, bạn bấm failover không kế hoạch.
  09:00 ghi ảnh-1   đã có ở vùng phụ
  09:05 ghi ảnh-2   đã có ở vùng phụ
  09:11 ghi ảnh-3   đã có ở vùng phụ
  09:20 ghi ảnh-4   đã có ở vùng phụ
  09:26 ghi ảnh-5   CHƯA tới vùng phụ → mất vĩnh viễn nếu failover
  09:30 ghi ảnh-6   CHƯA tới vùng phụ → mất vĩnh viễn nếu failover
Mốc tương ứng "Last Sync Time" trong mô phỏng này: dữ liệu ghi tới 09:20 an toàn.
Sau failover không kế hoạch: tài khoản thành LRS ở vùng mới (hết dự phòng địa lý) — việc đầu tiên là dựng lại GRS/GZRS.</div>
<p>Lệnh thật (tài khoản của bạn, đừng chạy trên dữ liệu thật để thử):</p>
<pre><code class="language-bash"><span class="tok-comment"># 1) Kiểm SKU: chỉ đi tiếp nếu in ra GRS/RAGRS/GZRS/RAGZRS (LRS/ZRS không failover được)</span>
az storage account show --name &lt;ten-tai-khoan&gt; --resource-group &lt;rg&gt; --query sku.name -o tsv
<span class="tok-comment"># 2) Xem Last Sync Time</span>
az storage account show --name &lt;ten-tai-khoan&gt; --resource-group &lt;rg&gt; --expand geoReplicationStats --query geoReplicationStats
<span class="tok-comment"># 3) Failover CÓ KẾ HOẠCH (cả hai vùng khoẻ); luôn ghi rõ --failover-type</span>
az storage account failover --name &lt;ten-tai-khoan&gt; --resource-group &lt;rg&gt; --failover-type Planned</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh <code>show --expand geoReplicationStats</code> trả một khối JSON có trạng thái sao chép và thời điểm đồng bộ gần nhất (<code>lastSyncTime</code>) khi tài khoản đã là GRS/GZRS; với tài khoản LRS thì không có thông tin này. Failover tự quản chạy bất đồng bộ và mất thời gian (tài liệu: thường dưới một giờ). <strong>Đạt khi:</strong> bạn đọc được <code>lastSyncTime</code> và giải thích được nó nói gì về dữ liệu có thể mất. <strong>Điều kiện thử:</strong> chỉ chạy lệnh <code>failover</code> trên <em>tài khoản lab</em> của bài này (đã nâng lên GRS ở bước 2), trong ngữ cảnh <code>az account show</code> đúng subscription lab, và <em>không</em> khi có workload thật đang chạy trên tài khoản đó; không chạy trên tài khoản LRS/ZRS.</p></div>

<h4>Đổi mức dự phòng giữa chừng</h4>
<p>Tạo xong rồi vẫn đổi được, nhưng cách đổi tuỳ hướng đi. Theo trang "đổi cách sao chép" của Microsoft: thêm/bớt <em>địa lý</em> (LRS↔GRS, ZRS↔GZRS) chỉ cần đổi SKU; thêm/bớt <em>zone</em> (LRS→ZRS, GRS→GZRS) phải làm "conversion"; trường hợp còn lại là di chuyển thủ công (AzCopy), có thể phải ngừng ứng dụng.</p>
<table>
<thead><tr><th>Đi từ → đến</th><th>Cách (theo bảng trang Microsoft)</th></tr></thead>
<tbody>
<tr><td>LRS → GRS</td><td>Đổi SKU (portal / PowerShell / <code>az storage account update --sku Standard_GRS</code>; giá trị này có trong <code>--help</code>)</td></tr>
<tr><td>LRS → ZRS</td><td>Conversion (<code>az storage account migration start</code>)</td></tr>
<tr><td>LRS → GZRS</td><td>Đổi sang GRS trước, rồi conversion</td></tr>
<tr><td>ZRS → GZRS</td><td>Đổi SKU theo bảng Microsoft (<code>Standard_GZRS</code> có trong <code>--help</code>, bài chưa chạy thử)</td></tr>
<tr><td>GZRS → ZRS</td><td>Bảng Microsoft ghi đổi SKU, <strong>nhưng</strong> <code>az storage account update --sku</code> không đặt được <code>Standard_ZRS</code> ⇒ không dùng lệnh đó; kiểm lại bảng và dùng portal/PowerShell</td></tr>
<tr><td>GRS → GZRS</td><td>Conversion</td></tr>
</tbody></table>
<p>Lưu ý trang ghi: conversion "không mất dữ liệu và không cần ngừng ứng dụng" nhưng thường <em>bắt đầu</em> trong vòng 72 giờ và không có SLA hoàn tất; sau một conversion zone phải chờ ít nhất 24 giờ mới đổi tiếp; <em>thêm</em> sao chép địa lý bị tính một lần phí băng thông ra. Phần <em>đã kiểm bằng <code>--help</code></em> (Azure CLI 2.93.0, kết quả thật bên dưới): <code>az storage account update --sku</code> <strong>không</strong> đặt được <code>Standard_ZRS</code>, <code>Premium_LRS</code>, <code>Premium_ZRS</code>, còn <code>Standard_GRS</code> và <code>Standard_GZRS</code> nằm trong danh sách giá trị cho phép. Bài <em>chưa chạy</em> lệnh nào trên tài khoản thật, nên với các hướng khác (nhất là liên quan GZRS và hướng bỏ zone) hãy đối chiếu bảng Microsoft ở đầu mục trước khi làm — đừng suy từ bảng trên.</p>
<div class="out">az-cli 2.93.0
== az storage account failover
--failover-type --type : Specify the failover type. Possible values are: Unplanned, Planned. If not specified, the default failover type is Unplanned. Allowed values: Planned, Unplanned.
== az storage account migration start
--sku --target-sku-name [Required] : Target sku name for the account. Allowed values: PremiumV2_LRS, PremiumV2_ZRS, Premium_LRS, Premium_ZRS, StandardV2_GRS, StandardV2_GZRS, StandardV2_LRS, StandardV2_ZRS, Standard_GRS, Standard_GZRS, Standard_LRS, Standard_RAGRS, Standard_RAGZRS, Standard_ZRS.
--account-name : The name of the storage account within the specified resource group. Storage account names must be between 3 and 24 characters in length and use numbers and lower-case letters only.
== az storage account update
--sku : Note that the SKU name cannot be updated to Standard_ZRS, Premium_LRS or Premium_ZRS, nor can accounts of those SKU names be updated to any other value. Allowed values: PremiumV2_LRS, PremiumV2_ZRS, Premium_LRS, Premium_ZRS, StandardV2_GRS, StandardV2_GZRS, StandardV2_LRS, StandardV2_ZRS, St</div>

<h3>Dự phòng không phải sao lưu: lưới đỡ cho "xoá nhầm"</h3>
<p>Azure cho bạn bốn lớp lưới, mỗi lớp bật riêng và <strong>tính tiền như dữ liệu đang dùng</strong> (trang Microsoft ghi: dữ liệu soft-deleted và các version tính cùng đơn giá với dữ liệu đang hoạt động):</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Blob soft delete</span><span class="lz-v">Blob bị xoá/ghi đè vẫn được giữ trong 1–365 ngày bạn đặt; trong thời gian đó khôi phục (undelete) được. Hạn giữ không kéo dài được sau khi đã đặt cho blob đó.</span></div>
<div class="lz-layer"><span class="lz-k">Versioning</span><span class="lz-v">Mỗi lần sửa/ghi đè tạo một phiên bản mới, bản cũ còn đó. Trang khuyên giữ dưới 1.000 phiên bản mỗi blob; không dùng được trên tài khoản bật hierarchical namespace.</span></div>
<div class="lz-layer"><span class="lz-k">Container soft delete</span><span class="lz-v">Xoá nhầm cả container vẫn khôi phục được; mặc định giữ 7 ngày (đặt 1–365). Không tính thêm phí để bật.</span></div>
<div class="lz-layer"><span class="lz-k">Point-in-time restore</span><span class="lz-v">Đưa các block blob về trạng thái của một thời điểm trong quá khứ. Cần bật trước: soft delete, change feed, versioning; chỉ cho tài khoản general-purpose v2 mức standard; chỉ khôi phục dữ liệu ở Hot/Cool; thời gian restore phải ngắn hơn hạn soft delete ít nhất một ngày.</span></div>
</div>
<div class="callout warn"><p><strong>Các lớp này không chỉ cộng dồn — chúng tương tác.</strong> Khi <em>versioning đang bật</em>, xoá blob hiện tại <strong>không</strong> tạo blob "soft-deleted": bản hiện tại trở thành <em>phiên bản cũ</em> (previous version) và blob không còn bản hiện tại; ghi đè cũng chỉ tạo phiên bản cũ (theo trang soft delete của Microsoft). Vì vậy cách cứu đổi theo: <strong>versioning bật ⇒ khôi phục bằng "promote" phiên bản cũ</strong> (Copy Blob từ phiên bản cũ thành bản hiện tại), <em>không phải</em> <code>undelete</code>; <code>blob list --include d</code> sẽ không hiện blob đó như "đã xoá". Lúc này soft delete của blob chủ yếu cứu <em>phiên bản/snapshot đã bị xoá</em>. <code>undelete</code> trực tiếp là cách cứu khi <em>không bật versioning</em>. Container soft delete độc lập với hai thứ trên. Bước 3 (soft delete) và 3b (versioning) trong phần "Chạy thử" làm từng cách.</p></div>
<p>Lệnh bật cả bốn lớp (đã kiểm tên cờ bằng <code>--help</code>, xem kết quả phía trên; trong lab bài này soft delete và versioning được bật <em>tách nhau</em> để thấy từng cách cứu):</p>
<pre><code class="language-bash">az storage account blob-service-properties update --account-name &lt;ten&gt; --resource-group &lt;rg&gt; &#92;
  --enable-delete-retention true --delete-retention-days 14 &#92;
  --enable-versioning true &#92;
  --container-retention true --container-days 14</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh trả về JSON cấu hình dịch vụ Blob, trong đó mục xoá có <code>enabled: true</code> và số ngày bạn đặt, <code>isVersioningEnabled: true</code>. <strong>Đạt khi:</strong> bạn làm được cả hai cách cứu ở phần "Chạy thử": bước 3 (chỉ soft delete: xoá → <code>--include d</code> → <code>undelete</code>) và bước 3b (versioning: ghi đè → promote phiên bản cũ).</p></div>

<h4>Khi cần "không ai xoá được, kể cả admin": immutable storage</h4>
<p>Soft delete và versioning vẫn cho người có quyền tắt chúng hoặc xoá. Khi khách yêu cầu <em>lưu pháp lý</em>, cách duy nhất chặn xoá/ghi đè có chủ đích là <strong>immutable storage</strong> (WORM — ghi một lần, đọc nhiều) của Blob: <strong>time-based retention</strong> (giữ nguyên trong N ngày, tối thiểu 1 ngày) và <strong>legal hold</strong> (giữ tới khi bạn gỡ hold). Áp ở mức <em>container</em> (container-level WORM) hoặc <em>phiên bản blob</em> (version-level WORM, cần versioning). Policy time-based mới tạo ở trạng thái <em>unlocked</em> để thử; khi <em>lock</em> thì chỉ kéo dài được, không rút ngắn. Theo trang Microsoft: immutable storage không dùng cùng point-in-time restore và last access tracking, và hành động <code>delete</code> của luật vòng đời không áp cho blob trong container immutable. Nhãn <code>loai=luu-phap-ly</code> ở rule <code>bao-cao-co-the-phap-ly</code> bên dưới chỉ là <em>nhãn</em> — không chặn ai xoá; chặn là việc của immutability policy (xem link cuối bài).</p>
<p><strong>Ranh giới với Azure Backup:</strong> soft delete/versioning giữ bản <em>trong cùng</em> storage account. Azure Backup cho Blob có <em>operational backup</em> (liên tục, dựa trên point-in-time restore, lưu tại chỗ) và <em>vaulted backup</em> (sao định kỳ sang Backup vault, giữ tới 10 năm, khôi phục sang tài khoản khác); Azure Files có snapshot và bản vault-standard. Đó là việc của bài 7.4 — ở bài này bạn chỉ cần biết lưới nào còn nằm trong cùng tài khoản.</p>

<h3>Tầng truy cập: chọn bằng phép tính</h3>
<div class="callout danger"><p><strong>GIÁ BỊA — không phải giá Azure.</strong> Bảng giá trong mô phỏng dưới đây (đơn vị "xu") do bài tự nghĩ ra; đơn vị "xu" không tồn tại ở Azure. Các con số như 15 giờ, 72 giờ, 99,9% ở những mục khác của bài mới là số thật từ trang Microsoft — đừng lẫn. Mô phỏng cũng <strong>bỏ qua phí giao dịch và phí ghi</strong>, nên kết luận "Hot rẻ nhất từ 200%" chỉ đúng với giá bịa này; với giá thật chiều kết quả có thể khác. Muốn số thật: thay giá từ trang giá chính thức.</p></div>
<p>Bài 6.1 đã cho bạn bảng bốn tầng. Câu hỏi còn lại là <em>tầng nào cho dữ liệu nào</em>. Nguyên lý một câu: tầng càng lạnh thì <strong>phí lưu mỗi GB càng thấp</strong> nhưng <strong>phí đọc mỗi GB càng cao</strong>, nên tầng rẻ nhất phụ thuộc vào <em>tần suất bạn đọc lại</em>. Liên tưởng: thuê kho — kho gần nhà đắt tiền thuê nhưng lấy đồ miễn phí; kho ngoại ô rẻ tiền thuê nhưng mỗi lần lấy đồ phải trả công vận chuyển.</p>
<p>Mô phỏng sau tính tổng chi phí 6 tháng cho 1.000 GB ở bốn tầng khi mỗi tháng đọc lại 0%…400% dung lượng. <strong>Giá là số BỊA cho bài học</strong> (đơn vị "xu"), tự nghĩ ra để thấy hình dạng bài toán; bạn thay bằng giá thật của vùng mình từ trang giá chính thức rồi chạy lại:</p>
<div class="out">Dữ liệu 1000 GB, giữ 6 tháng; mỗi tháng đọc lại bao nhiêu phần dữ liệu? (tổng xu / 6 tháng)
đọc/tháng        Hot     Cool     Cold  Archive   rẻ nhất
0%            120000    60000    24000     6000   Archive
5%            120000    62400    29400    24000   Archive
25%           120000    72000    51000    96000   Cold
50%           120000    84000    78000   186000   Cold
100%          120000   108000   132000   366000   Cool
200%          120000   156000   240000   726000   Hot
400%          120000   252000   456000  1446000   Hot</div>
<p>Đọc bảng: ở 0–5% đọc/tháng tầng lạnh nhất thắng; khoảng 25–50% thì Cold; cỡ 100% thì Cool; từ 200% trở lên thì chính Hot lại rẻ nhất — <em>trong mô phỏng giá bịa này, không suy ra hướng với giá thật</em>. Quy tắc rút ra: <em>tầng lạnh chỉ rẻ khi dữ liệu thật sự nguội</em>. Phần dưới của đầu ra là <strong>phí xoá/đổi tầng sớm</strong>: rời Cool/Cold/Archive trước 30/90/180 ngày thì bị tính nốt số ngày còn thiếu (ví dụ chính Microsoft: blob Archive xoá sau 45 ngày bị tính thêm 135 ngày — dòng "Archive sau 45 ngày ⇒ thiếu 135 ngày" khớp ví dụ đó).</p>
<div class="out">Phí xoá/đổi tầng sớm (tính theo ngày còn thiếu so với mức tối thiểu), ví dụ 1000 GB:
  rời Cool sau 10 ngày: thiếu 20 ngày ⇒ tính thêm 6667 xu (xấp xỉ, quy ra theo 30 ngày/tháng)
  rời Cold sau 60 ngày: thiếu 30 ngày ⇒ tính thêm 4000 xu (xấp xỉ, quy ra theo 30 ngày/tháng)
  rời Archive sau 45 ngày: thiếu 135 ngày ⇒ tính thêm 4500 xu (xấp xỉ, quy ra theo 30 ngày/tháng)
  rời Archive sau 200 ngày: thiếu 0 ngày ⇒ tính thêm 0 xu (xấp xỉ, quy ra theo 30 ngày/tháng)</div>
<p>Trang tầng truy cập của Microsoft còn mô tả <strong>smart tier</strong> (tự động chuyển giữa Hot/Cool/Cold theo mẫu truy cập) và <strong>turbo tier</strong> (đang preview). Chúng đổi nhanh — bài không dạy chi tiết; đọc trang tầng truy cập trước khi quyết.</p>

<h4>Rehydrate: lấy lại thứ nằm trong Archive</h4>
<p>Blob Archive là offline; muốn đọc phải <strong>rehydrate</strong> (hồi lại về tầng online). Hai cách: <strong>Set Blob Tier</strong> (đổi tầng ngay tại chỗ) hoặc <strong>Copy Blob</strong> (sao thành blob mới ở Hot/Cool/Cold; bản gốc vẫn nằm trong Archive và không bị phí xoá sớm). Hai mức ưu tiên theo trang Microsoft: <strong>Standard</strong> "có thể mất tới 15 giờ cho blob dưới 10 GB", <strong>High</strong> "có thể dưới một giờ cho blob dưới 10 GB" (High có hạn mức 10 GiB mỗi tài khoản mỗi giờ; nâng Standard lên High được, hạ High xuống Standard thì không). Trong CLI có cờ <code>--rehydrate-priority</code> (xem <code>--help</code> phía trên: Standard, High; đang ghi [Preview]).</p>
<pre><code class="language-bash">az storage blob set-tier --account-name &lt;ten&gt; --container-name hopdong --name 2024/hd-001.pdf &#92;
  --tier Hot --rehydrate-priority High --auth-mode login</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh thành công không in nội dung; khi liệt kê blob, trạng thái lưu (archive status) cho thấy đang rehydrate sang Hot rồi mới về online. <strong>Đạt khi:</strong> sau thời gian chờ đúng mức ưu tiên, bạn tải được blob. Đừng thử với blob Archive lớn trên tài khoản lab: rehydrate và phí truy xuất tính tiền.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — rehydrate xong rồi luật vòng đời đẩy lại vào Archive.</strong> Đổi tầng bằng Set Blob Tier <em>không</em> đổi "lần sửa cuối" của blob; luật kiểu "sau 180 ngày kể từ lần sửa cuối thì Archive" lập tức khớp lại và có thể ném blob về Archive ngay hôm sau — bạn trả phí rehydrate rồi trả tiếp phí Archive. Trang Microsoft nêu hai cách tránh: thêm điều kiện <code>daysAfterLastTierChangeGreaterThan</code> vào hành động <code>tierToArchive</code>, hoặc rehydrate bằng Copy Blob để có blob mới. Lưu ý thêm: luật vòng đời <em>không</em> tự rehydrate được.</p></div>

<h3>Luật vòng đời nâng cao</h3>
<p>Bài 6.1 dạy rule theo "số ngày kể từ lần sửa cuối". Bốn công cụ mới (tên điều kiện, bộ lọc và khoá JSON dùng trong <code>policy2.json</code> — <code>baseBlob</code>, <code>version</code>, <code>tierToCool</code>, <code>tierToArchive</code>, <code>delete</code>, <code>enableAutoTierToHotFromCool</code>, <code>blobIndexMatch</code> với <code>"op": "=="</code> — đã được đối chiếu với các trang lifecycle của Microsoft ngày 09/12/2026):</p>
<ul>
<li><strong>Last access time</strong> (lần đọc cuối): điều kiện <code>daysAfterLastAccessTimeGreaterThan</code>, chỉ dùng được với blob hiện tại và chỉ có nghĩa khi bạn <em>bật theo dõi</em> (<code>--enable-last-access-tracking true</code>). Mỗi lần cập nhật mốc truy cập được tính như một "giao dịch khác", tối đa một lần mỗi 24 giờ cho mỗi blob dù đọc hàng nghìn lần. Trang ghi: nếu bạn dùng điều kiện này mà chưa bật theo dõi thì <code>LastAccessTime</code> không được dùng, thay vào đó là <em>ngày bật theo dõi</em>.</li>
<li><strong>enableAutoTierToHotFromCool</strong>: một giá trị boolean đặt <em>cùng cấp với</em> <code>tierToCool</code> trong <code>baseBlob</code>; blob đã xuống Cool mà có người đọc lại thì tự lên Hot. Trang ghi: chỉ dùng cùng điều kiện <code>daysAfterLastAccessTimeGreaterThan</code>, và "only one time in 30 days".</li>
<li><strong>blobIndexMatch</strong>: lọc theo <em>blob index tag</em> (cặp khoá=giá trị gắn vào blob; ví dụ <code>loai == luu-phap-ly</code>), tối đa 10 điều kiện mỗi rule, chỉ tài khoản flat namespace. Nhiều bộ lọc kết hợp bằng AND. <code>prefixMatch</code> tối đa 10 tiền tố, bắt đầu bằng tên container, không có ký tự đại diện.</li>
<li><strong>Phiên bản cũ và snapshot</strong>: rule có thể xoá version cũ theo <code>daysAfterCreationGreaterThan</code> — nếu bật versioning mà không dọn, chi phí phình ra lặng lẽ.</li>
</ul>
<p>Khi hai hành động cùng khớp một blob, Azure áp hành động <strong>rẻ nhất</strong>; trang ghi ví dụ: <em>delete</em> rẻ hơn <em>tierToArchive</em>, và <em>tierToArchive</em> rẻ hơn <em>tierToCool</em>. Tệp <code>policy2.json</code> dưới đây có ba rule:</p>
<pre><code class="language-json">{
  "rules": [
    {
      "name": "anh-it-xem-xuong-cool",
      "enabled": true,
      "type": "Lifecycle",
      "definition": {
        "filters": {
          "blobTypes": [ "blockBlob" ],
          "prefixMatch": [ "anh/" ]
        },
        "actions": {
          "baseBlob": {
            "tierToCool": { "daysAfterLastAccessTimeGreaterThan": 30 },
            "enableAutoTierToHotFromCool": true
          }
        }
      }
    },
    {
      "name": "bao-cao-co-the-phap-ly",
      "enabled": true,
      "type": "Lifecycle",
      "definition": {
        "filters": {
          "blobTypes": [ "blockBlob" ],
          "prefixMatch": [ "bao-cao/" ],
          "blobIndexMatch": [ { "name": "loai", "op": "==", "value": "luu-phap-ly" } ]
        },
        "actions": {
          "baseBlob": {
            "tierToCool": { "daysAfterModificationGreaterThan": 30 },
            "tierToArchive": { "daysAfterModificationGreaterThan": 90 }
          }
        }
      }
    },
    {
      "name": "tam-xoa-va-phien-ban-cu",
      "enabled": true,
      "type": "Lifecycle",
      "definition": {
        "filters": {
          "blobTypes": [ "blockBlob" ],
          "prefixMatch": [ "tam/" ]
        },
        "actions": {
          "baseBlob": {
            "tierToCool": { "daysAfterModificationGreaterThan": 2 },
            "delete": { "daysAfterModificationGreaterThan": 7 }
          },
          "version": {
            "delete": { "daysAfterCreationGreaterThan": 30 }
          }
        }
      }
    }
  ]
}</code></pre>
<p>Mô phỏng Node đọc <em>chính tệp này</em> và áp cho bảy blob. Nó giữ: AND giữa các bộ lọc, điều kiện "lớn hơn N ngày", hành động rẻ nhất thắng. Nó bỏ qua: độ trễ tới 24 giờ, <code>enableAutoTierToHotFromCool</code>, rehydrate, tiền, snapshot/version thật.</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/storage/blobs/lifecycle-management-policy-structure
policy2.json: 3 rule — anh-it-xem-xuong-cool, bao-cao-co-the-phap-ly, tam-xoa-va-phien-ban-cu
theo dõi last access time: BẬT

tên blob               sửa/tạo/truy cập (ngày)  kết quả
anh/phong-a1.jpg        100/100/3                không đổi (không hành động nào đạt)
anh/hoi-xua.jpg         100/100/45               tierToCool (rule anh-it-xem-xuong-cool)
bao-cao/q1.pdf          120/120/100              tierToArchive (rule bao-cao-co-the-phap-ly) — cũng khớp: tierToCool
bao-cao/ban-nhap.pdf    120/120/100              không đổi (không hành động nào đạt)
bao-cao/q2.pdf          40/40/2                  tierToCool (rule bao-cao-co-the-phap-ly)
tam/export.csv          8/8/8                    delete (rule tam-xoa-va-phien-ban-cu) — cũng khớp: tierToCool
tam/export-moi.csv      3/3/3                    tierToCool (rule tam-xoa-va-phien-ban-cu)</div>
<p>Ba điều đáng nhìn: (1) <code>bao-cao/q1.pdf</code> khớp cả Cool lẫn Archive nên thắng Archive; <code>ban-nhap.pdf</code> cùng thư mục nhưng <strong>không có tag</strong> <code>loai=luu-phap-ly</code> nên không bị đụng; (2) <code>tam/export.csv</code> khớp cả Cool lẫn xoá ⇒ xoá; (3) <code>anh/hoi-xua.jpg</code> được hạ xuống Cool chỉ vì <em>45 ngày không ai đọc</em>, trong khi <code>phong-a1.jpg</code> được đọc 3 ngày trước nên giữ nguyên Hot — đó là lý do last access time đáng tiền hơn "ngày sửa" cho ảnh. Giờ chạy lại cùng mô phỏng khi <strong>chưa bật theo dõi</strong> (mô phỏng theo đúng câu của trang Microsoft ở trên; riêng "mới bật 1 ngày trước" là <em>giả định của bài</em>):</p>
<div class="out">tên blob               sửa/tạo/truy cập (ngày)  kết quả
anh/phong-a1.jpg        100/100/3                không đổi (không hành động nào đạt)
anh/hoi-xua.jpg         100/100/45               không đổi (không hành động nào đạt)</div>
<p>Hai dòng <code>anh/…</code> đều "không đổi": mốc last access bằng ngày bật theo dõi nên mọi blob coi như vừa được đọc từ ngày đó, và <code>hoi-xua.jpg</code> phải chờ tới khi đủ 30 ngày <em>kể từ ngày bật</em> mới xuống Cool. Bạn chỉ có một cách hiểu duy nhất để nhớ: <strong>muốn luật last access chạy đúng, bật theo dõi trước, rồi chờ</strong>.</p>
<p>Áp policy lên tài khoản của bạn:</p>
<pre><code class="language-bash">az storage account management-policy create --account-name &lt;ten&gt; --resource-group &lt;rg&gt; --policy @policy2.json</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh trả JSON mô tả policy vừa gắn, có đủ ba tên rule. Luật chỉ có hiệu lực sau tối đa 24 giờ và chạy mỗi ngày một lần nên đừng chờ thấy blob đổi tầng ngay. <strong>Đạt khi:</strong> <code>az storage account management-policy show</code> liệt kê đủ ba rule. Bản thân policy miễn phí; các lệnh đổi tầng bị tính như thao tác thường, còn xoá thì miễn phí.</p></div>

<h3>Azure Files: thư mục chung trên cloud</h3>
<p><strong>Azure Files</strong> là dịch vụ chia sẻ tệp có quản lý: bạn tạo một <strong>file share</strong> rồi <em>gắn</em> (mount) nó vào máy như một ổ/thư mục thường — khác Blob (object, gọi qua API/URL). Liên tưởng: Blob là kho gửi hàng có số phiếu; Azure Files là thư mục "Dùng chung" trên mạng nội bộ công ty ai cũng mở bằng Explorer/Finder. Đối chiếu AWS: EFS (NFS) và FSx for Windows (SMB) cùng quy về Azure Files.</p>
<h4>Trước khi chọn giao thức: share nằm trong loại tài khoản nào?</h4>
<table>
<thead><tr><th>Loại tài khoản</th><th>Phương tiện</th><th>Giao thức</th><th>Trong bài này</th></tr></thead>
<tbody>
<tr><td>General-purpose v2 (<code>StorageV2</code>), Standard</td><td>HDD</td><td>SMB</td><td>Bước 4 dùng loại này (chính tài khoản đã tạo ở bước 1)</td></tr>
<tr><td><code>FileStorage</code>, Premium (<code>Premium_LRS</code>/<code>Premium_ZRS</code>)</td><td>SSD</td><td>SMB hoặc NFS</td><td>NFS <em>bắt buộc</em> ở đây (<code>--help</code>: "NFS protocol will be only available for premium file shares (file shares in the FileStorage account type)")</td></tr>
</tbody></table>
<p>Muốn có share NFS, bạn phải <em>tạo tài khoản mới</em> loại FileStorage — không bật NFS trên tài khoản GPv2 của bước 1. Hai lệnh sau (đã kiểm tên cờ và giá trị bằng <code>--help</code>; bài chưa chạy):</p>
<pre><code class="language-bash">az storage account create --name &lt;ten-moi&gt; --resource-group &lt;rg&gt; --location southeastasia &#92;
  --kind FileStorage --sku Premium_LRS --min-tls-version TLS1_2
az storage share-rm create --storage-account &lt;ten-moi&gt; --resource-group &lt;rg&gt; &#92;
  --name cache-chung --quota 100 --enabled-protocols NFS</code></pre>
<p><strong>Lab của bài KHÔNG làm NFS</strong>: NFS cần private endpoint (bài 3.2, thêm hạ tầng mạng) và share premium tính tiền theo dung lượng cấp phát (xem trang giá) — quá nặng cho một lab 15–20 phút. Hai lệnh trên chỉ để bạn biết đường đi.</p>
<table>
<thead><tr><th>Điểm</th><th>SMB</th><th>NFS</th></tr></thead>
<tbody>
<tr><td>Máy khách</td><td>Windows, Linux, macOS</td><td>Linux</td></tr>
<tr><td>Phiên bản (theo trang Microsoft)</td><td>SMB 3.1.1, 3.0, 2.1</td><td>NFS 4.1</td></tr>
<tr><td>Xác thực</td><td>Theo người dùng: AD DS, Microsoft Entra Domain Services hoặc Microsoft Entra Kerberos; hoặc khoá tài khoản (không khuyến nghị)</td><td>Không theo người dùng — dựa vào quy tắc mạng: phải đi qua <strong>private endpoint</strong> hoặc <strong>service endpoint</strong> có giới hạn VNet</td></tr>
<tr><td>Loại phương tiện</td><td>SSD (premium) hoặc HDD (standard)</td><td>SSD; HDD đang preview. <code>az storage share-rm create --help</code> ghi: NFS chỉ có trên premium file share (loại tài khoản FileStorage)</td></tr>
<tr><td>Cổng ra internet</td><td>Cổng 445; nhiều ISP chặn cổng này ra ngoài</td><td>Qua mạng riêng, không qua internet công cộng</td></tr>
</tbody></table>
<p>Ràng buộc quan trọng: <strong>một share không dùng cả SMB lẫn NFS</strong> (nhưng một storage account chứa cả share SMB lẫn share NFS thì được), và giao thức chỉ chọn được lúc tạo share (<code>--enabled-protocols</code> "chỉ đặt được khi tạo"). Mô phỏng nhỏ dưới đây thử sáu tình huống với đúng các quy tắc đó:</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/storage/files/storage-files-planning
- Laptop Windows của PM cần mở thư mục chung
    SMB: ổn theo các quy tắc trên
- Hai container Linux trên AKS chia nhau thư mục cache
    NFS: ổn theo các quy tắc trên
- Máy Mac của dev gắn share NFS
    NFS: VƯỚNG → NFS chỉ cho máy khách Linux
- VM Linux gắn share NFS qua internet công cộng
    NFS: VƯỚNG → NFS cần private endpoint hoặc service endpoint, không gắn qua internet công cộng
- Nhà (ISP chặn 445) gắn share SMB trực tiếp qua internet
    SMB: VƯỚNG → cổng 445 bị chặn ra internet — đi qua đường mạng riêng (VPN/private endpoint) thay vì internet
- Ứng dụng muốn ACL theo từng user trên share NFS
    NFS: VƯỚNG → NFS không xác thực theo người dùng — dùng quy tắc mạng, hoặc đổi sang SMB</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chọn giao thức</span><span class="lz-d">Windows/macOS/cần quyền theo người dùng ⇒ SMB. Chỉ Linux/AKS dùng chung thư mục ⇒ NFS</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chọn loại tài khoản và phương tiện</span><span class="lz-d">NFS ⇒ premium/FileStorage. SMB thường ⇒ GPv2 (tầng TransactionOptimized, Hot hoặc Cool)</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Khoá mạng</span><span class="lz-d">NFS bắt buộc private/service endpoint; SMB nên tránh cổng 445 qua internet</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Bật lưới đỡ</span><span class="lz-d">Soft delete cho share (mặc định 7 ngày, đặt 1–365) và share snapshot</span></div>
</div>
<p><strong>Share snapshot</strong> (ảnh chụp trạng thái share) là bản chụp <em>tăng dần</em> — chỉ lưu phần thay đổi sau snapshot trước; một share có tối đa 200 snapshot và có thể giữ tới 10 năm (theo trang snapshot). Cách gắn share NFS trên Linux theo trang Microsoft (dòng lệnh này của Microsoft; thay phần trong ngoặc nhọn):</p>
<pre><code class="language-bash">sudo mount -t nfs &lt;ten-tai-khoan&gt;.file.core.windows.net:/&lt;ten-tai-khoan&gt;/&lt;ten-share&gt; /mount/&lt;ten-tai-khoan&gt;/&lt;ten-share&gt; -o vers=4,minorversion=1,sec=sys,nconnect=4</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Linux gắn share, không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh không in gì khi thành công; sau đó <code>df -h /mount/…</code> hoặc <code>mount | grep nfs</code> hiện một ổ NFS 4.1. Nếu treo lâu/timeout, gần như chắc chắn máy bạn chưa đi qua private endpoint/service endpoint của tài khoản. <strong>Đạt khi:</strong> tạo một tệp trong thư mục đã gắn và thấy nó ở máy thứ hai gắn cùng share. Trang cũng ghi: dùng <code>vers=4,minorversion=1</code> thay cho <code>vers=4.1</code>. <strong>Bị từ chối dù mạng đã đúng?</strong> Tài khoản tạo bằng CLI mặc định bắt buộc truyền mã hoá, mà <code>mount -t nfs</code> thì không mã hoá: cài gói AZNFS rồi đổi <code>-t nfs</code> thành <code>-t aznfs</code> (nên làm), hoặc tắt yêu cầu mã hoá cho NFS ở phần Security của file share.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gắn Azure Files bằng khoá tài khoản "cho nhanh" rồi để khoá trong script.</strong> Cách này dùng tên tài khoản làm user và <em>khoá tài khoản</em> làm mật khẩu: khoá đó mở được <em>mọi thứ</em> trong storage account, không chỉ share bạn cần. Trang Microsoft nói rõ: không khuyến nghị vì lý do bảo mật; nếu bắt buộc thì đi qua private/service endpoint. Với SMB chuyên nghiệp dùng danh tính (AD DS/Entra Kerberos); với NFS thì khoá mạng.</p></div>

<h3>Sự cố thật: sao lưu có mà không khôi phục được (GitLab.com, 31/01/2017)</h3>
<p>Theo postmortem chính thức của GitLab: ngày 31/01/2017, khi xử lý sự cố nhân bản CSDL, một kỹ sư xoá nhầm dữ liệu trên máy CSDL chính; GitLab.com ngừng nhiều giờ và <strong>mất vĩnh viễn</strong> các thay đổi dữ liệu (project, comment, tài khoản, issue, snippet) trong khoảng 17:20–00:00 UTC. Bản snapshot dùng được là bản một kỹ sư tạo tay khoảng sáu giờ trước; nhiều cơ chế sao lưu khác không chạy được như mọi người tưởng. Bài học trực tiếp cho bài này: <strong>có bản sao ≠ khôi phục được</strong>. Dự phòng, snapshot, soft delete đều vô nghĩa nếu bạn chưa <em>diễn tập khôi phục</em>. Cách phòng: ghi vào lịch một buổi diễn tập mỗi quý — xoá nhầm một blob thử rồi undelete, restore một share từ snapshot — và ghi lại thời gian thực tế.</p>

<h3>Chạy thử từng bước (trên tài khoản Azure của bạn)</h3>
<p>Cần lab dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> (đã đăng nhập <code>az login</code>, đã có ngân sách + cảnh báo). Tất cả nằm trong <strong>một resource group riêng</strong> để xoá bằng một lệnh. <strong>Chỉ vì lab:</strong> tài khoản vẫn cho phép khoá chung (shared key) vì <code>az storage blob upload/file upload</code> dùng <code>--auth-mode key</code> cho gọn — <em>không làm vậy ở công ty</em>: khoá tài khoản mở được mọi thứ; hãy tắt shared key (bài 6.1) và dùng <code>--auth-mode login</code> với role dữ liệu. Tạo thư mục làm việc, lưu mỗi khối thành tệp <code>lab-N-….sh</code> (và <code>policy2.json</code> ở trên), rồi <code>chmod +x</code>. Các tệp đã qua <code>shellcheck</code> ở máy soạn.</p>
<p><strong>Bước 1 — tạo resource group và storage account LRS:</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 1: resource group riêng + storage account LRS (rẻ nhất) cho lab dự phòng
set -euo pipefail
RG=rg-labflow-duphong
LOC=southeastasia
SA="stlfdp$(date +%s | tail -c 8)"   # 3-24 ký tự, chỉ chữ thường + số, duy nhất toàn cầu
echo "$SA" &gt; .sa-name
echo "Storage account: $SA"
az group create --name "$RG" --location "$LOC" &#92;
  --tags project=labflow owner=cuong env=lab
az storage account create --name "$SA" --resource-group "$RG" --location "$LOC" &#92;
  --sku Standard_LRS --kind StorageV2 --min-tls-version TLS1_2 &#92;
  --allow-blob-public-access false
az storage account show --name "$SA" --resource-group "$RG" &#92;
  --query "{sku:sku.name, primary:primaryLocation, secondary:secondaryLocation}" -o json</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> in tên tài khoản, rồi JSON có <code>sku: Standard_LRS</code>, vùng chính <code>southeastasia</code> và <code>secondary</code> không có giá trị (LRS không có vùng phụ). <strong>Đạt khi:</strong> bạn đọc được SKU bằng lệnh <code>show</code>.</p></div>
<p><strong>Bước 2 — nâng lên GRS và xem vùng phụ:</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 2: nâng LRS -&gt; GRS (đổi SKU đơn giản, không cần conversion) rồi xem trạng thái vùng phụ
set -euo pipefail
RG=rg-labflow-duphong
SA="$(cat .sa-name)"
az storage account update --name "$SA" --resource-group "$RG" --sku Standard_GRS
az storage account show --name "$SA" --resource-group "$RG" &#92;
  --query "{sku:sku.name, primary:primaryLocation, secondary:secondaryLocation, statusOfSecondary:statusOfSecondary}" -o json
# Thống kê sao chép địa lý (gồm lastSyncTime) có thể chưa sẵn sàng ngay sau khi đổi SKU; thử lại sau ít phút
az storage account show --name "$SA" --resource-group "$RG" --expand geoReplicationStats &#92;
  --query "geoReplicationStats" -o json</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> SKU đổi thành <code>Standard_GRS</code>, và <code>secondary</code> là tên vùng phụ do Azure chọn (không đổi được). Thống kê sao chép (<code>lastSyncTime</code>) có thể chưa có ngay sau khi đổi; chờ vài phút rồi chạy lại lệnh cuối. Nhớ: thêm sao chép địa lý có một lần phí băng thông ra (dữ liệu lab không đáng kể). <strong>Đạt khi:</strong> bạn tìm thấy tên vùng phụ và hiểu vì sao đó là "thành phố xa".</p></div>
<p><strong>Bước 3 — chỉ soft delete (không versioning): xoá nhầm rồi <code>undelete</code>:</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 3: CHỈ bật soft delete (KHÔNG bật versioning), xoá nhầm một blob rồi undelete
# (khi versioning bật, xoá blob hiện tại chỉ biến nó thành phiên bản cũ, không tạo blob "soft-deleted" — xem lab-3b)
# CHỈ VÌ LAB: dùng --auth-mode key cho gọn; ở công ty dùng --auth-mode login + role Storage Blob Data Contributor
set -euo pipefail
RG=rg-labflow-duphong
SA="$(cat .sa-name)"
az storage account blob-service-properties update --account-name "$SA" --resource-group "$RG" &#92;
  --enable-delete-retention true --delete-retention-days 7 &#92;
  --enable-versioning false &#92;
  --container-retention true --container-days 7
az storage container create --name anh --account-name "$SA" --auth-mode key
echo "phong-a1 v1" &gt; phong-a1.txt
az storage blob upload --account-name "$SA" --container-name anh --name phong-a1.txt --file phong-a1.txt --auth-mode key --overwrite
az storage blob delete --account-name "$SA" --container-name anh --name phong-a1.txt --auth-mode key
echo "--- sau khi xoá: blob không còn trong danh sách thường"
az storage blob list --account-name "$SA" --container-name anh --auth-mode key --query "[].name" -o tsv
echo "--- danh sách có blob đã xoá (include d)"
az storage blob list --account-name "$SA" --container-name anh --auth-mode key --include d --query "[].{name:name, deleted:deleted}" -o table
az storage blob undelete --account-name "$SA" --container-name anh --name phong-a1.txt --auth-mode key
echo "--- sau undelete:"
az storage blob list --account-name "$SA" --container-name anh --auth-mode key --query "[].name" -o tsv</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> sau lệnh xoá, danh sách thường rỗng; danh sách <code>--include d</code> có <code>phong-a1.txt</code> với <code>deleted</code> = true; sau <code>undelete</code> blob xuất hiện lại trong danh sách thường. <strong>Đạt khi:</strong> bạn tải lại blob và nội dung là <code>phong-a1 v1</code>. Lưu ý: bước này cố ý <em>không</em> bật versioning — nếu versioning bật, blob sẽ không hiện trong <code>--include d</code> (xem bước 3b).</p></div>
<p><strong>Bước 3b — bật versioning: ghi đè nhầm rồi "promote" phiên bản cũ:</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 3b: bật versioning, ghi đè blob, rồi đưa phiên bản CŨ lên làm bản hiện tại (promote) bằng Copy Blob
# CHỈ VÌ LAB: dùng --auth-mode key cho gọn; ở công ty dùng --auth-mode login
set -euo pipefail
RG=rg-labflow-duphong
SA="$(cat .sa-name)"
az storage account blob-service-properties update --account-name "$SA" --resource-group "$RG" &#92;
  --enable-versioning true
echo "ghi-chu v1" &gt; ghi-chu.txt
az storage blob upload --account-name "$SA" --container-name anh --name ghi-chu.txt --file ghi-chu.txt --auth-mode key --overwrite
echo "ghi-chu v2 (sửa nhầm)" &gt; ghi-chu.txt
az storage blob upload --account-name "$SA" --container-name anh --name ghi-chu.txt --file ghi-chu.txt --auth-mode key --overwrite
echo "--- các phiên bản (include v): bản cũ có versionId, bản hiện tại có isCurrentVersion=true"
az storage blob list --account-name "$SA" --container-name anh --auth-mode key --include v &#92;
  --query "[?name=='ghi-chu.txt'].{versionId:versionId, current:isCurrentVersion}" -o table
# versionId của bản CŨ (không phải bản hiện tại)
VID="$(az storage blob list --account-name "$SA" --container-name anh --auth-mode key --include v &#92;
  --query "[?name=='ghi-chu.txt' &amp;&amp; isCurrentVersion!=&#92;&#96;true&#92;&#96;].versionId | [0]" -o tsv)"
echo "versionId bản cũ: $VID"
# promote: sao chép phiên bản cũ đè lên blob hiện tại (tạo một phiên bản hiện tại mới, bản v2 thành phiên bản cũ)
az storage blob copy start --account-name "$SA" --destination-container anh --destination-blob ghi-chu.txt &#92;
  --source-uri "https://$SA.blob.core.windows.net/anh/ghi-chu.txt?versionid=$VID" --auth-mode key
sleep 3
az storage blob download --account-name "$SA" --container-name anh --name ghi-chu.txt --file ghi-chu-khoi-phuc.txt --auth-mode key --overwrite
cat ghi-chu-khoi-phuc.txt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> danh sách <code>--include v</code> của <code>ghi-chu.txt</code> có hai dòng: một bản <code>current = true</code>, một bản cũ có <code>versionId</code>; sau <code>copy start</code> và tải về, tệp <code>ghi-chu-khoi-phuc.txt</code> in <code>ghi-chu v1</code>. Tham số truy vấn <code>?versionid=</code> theo REST API của Blob; nếu lệnh copy báo lỗi, đối chiếu tên tham số trong tài liệu "Copy Blob" trước khi nghi ngờ lab. <strong>Đạt khi:</strong> nội dung khôi phục là v1 (bản trước khi ghi đè), và <code>--include v</code> bây giờ có thêm một phiên bản mới.</p></div>
<p><strong>Bước 4 — Azure Files SMB:</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 4: một Azure Files share SMB nhỏ (quota 5 GiB), tải một tệp lên, liệt kê
# CHỈ VÌ LAB: --auth-mode key dùng khoá tài khoản (mở được MỌI thứ trong account). Ở công ty: tắt shared key, dùng danh tính
# (--auth-mode login --enable-file-backup-request-intent + role Storage File Data Privileged Contributor).
set -euo pipefail
RG=rg-labflow-duphong
SA="$(cat .sa-name)"
az storage share-rm create --storage-account "$SA" --resource-group "$RG" &#92;
  --name tai-lieu-chung --quota 5 --enabled-protocols SMB
echo "bien ban hop nhom" &gt; bien-ban.txt
az storage file upload --account-name "$SA" --share-name tai-lieu-chung &#92;
  --source bien-ban.txt --path bien-ban.txt --auth-mode key
az storage file list --account-name "$SA" --share-name tai-lieu-chung --auth-mode key &#92;
  --query "[].name" -o tsv</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh tạo share trả JSON có quota 5 và giao thức SMB; danh sách tệp in <code>bien-ban.txt</code>. <strong>Đạt khi:</strong> thấy tệp trong share. <strong>Chỉ vì lab, không làm ở công ty:</strong> lệnh upload/list dùng <code>--auth-mode key</code> (khoá tài khoản); ngoài đời dùng <code>--auth-mode login --enable-file-backup-request-intent</code> cùng role Storage File Data Privileged Contributor. (Gắn share lên máy tính của bạn bằng SMB qua cổng 445 có thể bị ISP chặn — dùng portal "Connect" của share để lấy lệnh chính xác cho hệ điều hành bạn.)</p></div>
<p><strong>Bước 5 — luật vòng đời:</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước 5: bật theo dõi last access time rồi gắn policy2.json vào tài khoản
set -euo pipefail
RG=rg-labflow-duphong
SA="$(cat .sa-name)"
az storage account blob-service-properties update --account-name "$SA" --resource-group "$RG" &#92;
  --enable-last-access-tracking true
az storage account management-policy create --account-name "$SA" --resource-group "$RG" &#92;
  --policy @policy2.json
az storage account management-policy show --account-name "$SA" --resource-group "$RG" &#92;
  --query "policy.rules[].name" -o tsv</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> ba tên rule in ra: <code>anh-it-xem-xuong-cool</code>, <code>bao-cao-co-the-phap-ly</code>, <code>tam-xoa-va-phien-ban-cu</code>. <strong>Đạt khi:</strong> đúng ba tên. Hiệu lực chậm tới 24 giờ.</p></div>
<p><strong>Bước 6 — DỌN (bắt buộc, kẻo tốn tiền):</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn: xoá cả resource group (gồm storage account, share, blob)
set -euo pipefail
az group delete --name rg-labflow-duphong --yes --no-wait
rm -f .sa-name phong-a1.txt bien-ban.txt
echo "Đã gửi lệnh xoá; kiểm: az group exists --name rg-labflow-duphong (false khi xong)"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh trả ngay (<code>--no-wait</code>); vài phút sau <code>az group exists --name rg-labflow-duphong</code> in <code>false</code>. <strong>Đạt khi:</strong> in <code>false</code>. Đây là lệnh xoá thật cả resource group: kiểm tên trước khi bấm, đừng chạy nhầm trên resource group của dự án.</p></div>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu bật GRS rồi vùng chính sập hẳn 3 giờ?</strong> Bạn có thể failover, nhưng phần chưa sao sẽ mất và tài khoản thành LRS ở vùng mới. Hãy quyết theo Last Sync Time và thoả thuận với khách về RPO <em>trước</em>, không phải lúc đang cháy.</li>
<li><strong>Nếu chọn ZRS cho vùng không có availability zone?</strong> ZRS cần vùng có zone; đừng giả định mọi vùng đều có. Kiểm tài liệu "vùng hỗ trợ availability zone" trước khi chốt thiết kế, và bài này không khẳng định vùng nào.</li>
<li><strong>Nếu đặt Archive cho mọi thứ "cho rẻ"?</strong> Tình huống giả định: sáng thứ Hai khách hỏi lại hợp đồng năm ngoái, bạn bấm rehydrate Standard và phải báo "chiều mai có". Archive chỉ dành cho thứ bạn chắc chắn gần như không bao giờ cần lấy gấp.</li>
<li><strong>Nếu bật versioning mà quên luật xoá version cũ?</strong> Mọi lần ghi đè giữ một bản và tính tiền như dữ liệu sống; hoá đơn tăng dần không ai để ý. Luôn đi cặp: bật versioning ⇒ có rule xoá version cũ.</li>
<li><strong>Nếu máy ở nhà không gắn được share SMB?</strong> Nhiều ISP chặn cổng 445; đó không phải lỗi Azure. Đi qua VPN/mạng riêng hoặc dùng cách khác để chia sẻ.</li>
</ul>

<h3>Với cuongthai.com thì việc này đang làm thế nào, và khi nào mới đáng dùng cơ chế này?</h3>
<p>cuongthai.com giữ ảnh/video trên Cloudflare R2, còn dữ liệu PostgreSQL nằm trên một VPS; bí mật ở <code>.env</code> trên VPS. Mức dự phòng của R2 là việc của Cloudflare — bài này không khẳng định chi tiết, bạn cần đọc tài liệu của họ nếu muốn so sánh. Bài học áp được ngay: ngày 10/10/2026 chạy test ở máy cá nhân với khoá R2 thật khiến rác test nằm lên bucket production (phải dọn tay 98 tệp). Một mức dự phòng, dù đắt đến đâu, sẽ sao chép đúng đống rác đó — thứ cứu bạn là <em>hộp cát khi không phải production</em> (bạn đã làm) và <em>khả năng quay về bản trước</em> (soft delete/versioning ở Azure; ở VPS là bản sao lưu đã diễn tập, xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-1-tao-sao-luu">deploy-vps 10.1</a>). Khi nào đáng dùng dự phòng địa lý? Khi dữ liệu không tạo lại được <em>và</em> hợp đồng yêu cầu chịu được mất cả vùng. Với một web cá nhân trên một VPS thì sao lưu ngoài máy có diễn tập thường đã đủ; GRS/GZRS là khoản trả thêm có thật, đáng trả khi khách hàng bắt phải có.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Mức dự phòng được ghi trong tài liệu thiết kế</strong> kèm lý do và RPO/RTO khách đã duyệt; thay đổi qua pull request (Bicep/Terraform), không bấm tay trên portal.</li>
<li><strong>Tag</strong> chủ sở hữu/môi trường/chi phí trên mọi storage account (bài 1.5); Azure Policy chặn tạo tài khoản sai mức dự phòng hoặc không bật soft delete cho môi trường production.</li>
<li><strong>Soft delete + versioning + luật vòng đời đi thành bộ</strong> trong template dùng chung — không ai tạo tài khoản "trần".</li>
<li><strong>Diễn tập khôi phục</strong> theo lịch, ghi lại thời gian; tài khoản failover thử ở môi trường staging.</li>
<li><strong>Intern tuần đầu:</strong> thường được quyền Reader/Contributor trên một resource group của khách. Việc đầu tiên hay gặp: đọc cấu hình storage account hiện có, ghi lại SKU/soft delete/luật vòng đời vào một bảng và hỏi mentor chỗ nào lệch chuẩn — <em>đọc và hỏi</em>, chưa phải sửa.</li>
<li>Khách outsourcing hay đòi truy vết thay đổi: mỗi thay đổi mức dự phòng nên gắn với work item (chương 8 về Boards) và có người duyệt.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) LRS, ZRS, GRS khác nhau thế nào?</strong><br>Mẫu: LRS giữ các bản trong một datacenter ở vùng chính; ZRS giữ ở ít nhất ba availability zone trong vùng chính, ghi đồng bộ; GRS là LRS ở vùng chính cộng sao bất đồng bộ sang vùng phụ cách xa. GZRS là ZRS cộng vùng phụ. <strong>Đào sâu:</strong> "GRS có thay sao lưu không?" — Không: hỏng hạ tầng thì cứu, nhưng xoá/ghi đè nhầm cũng được sao đi. <strong>Lỗi hay gặp:</strong> nói "GRS là có backup" hoặc nhầm độ bền (số chín) với SLA khả dụng.</p>
<p><strong>2. (Intern/fresher → 1–2 năm) Khách hỏi "xoá nhầm một container thì sao?" — bạn trả lời gì?</strong><br>Mẫu: bật container soft delete (cứu cả container) và blob soft delete, nói rõ thời gian giữ; nếu cần quay lại phiên bản cũ thì bật versioning — <em>nhưng khi versioning bật, xoá blob chỉ biến bản hiện tại thành phiên bản cũ, nên khôi phục bằng promote phiên bản (Copy Blob), không phải undelete</em>; lúc đó soft delete của blob chủ yếu cứu version/snapshot bị xoá, và <code>undelete</code> là cách cứu khi không bật versioning. Có thể thêm point-in-time restore với điều kiện bật soft delete, change feed, versioning; khách cần chống xoá có chủ đích thì thêm immutable storage. <strong>Đào sâu:</strong> "chi phí của chúng?" — dữ liệu soft-deleted và version tính tiền như dữ liệu sống nên cần luật xoá version cũ. <strong>Lỗi hay gặp:</strong> không biết point-in-time restore cần ba tính năng nền; quên chi phí.</p>
<p><strong>3. (1–2 năm) Bạn chọn Hot/Cool/Cold/Archive cho báo cáo hằng tháng thế nào?</strong><br>Mẫu: dựa vào tần suất đọc lại: dữ liệu nguội chọn tầng lạnh, nhưng tính phí xoá sớm (30/90/180 ngày), phí truy xuất, và Archive phải rehydrate (Standard tới 15 giờ cho blob nhỏ hơn 10 GB); đặt luật vòng đời tự hạ tầng. <strong>Đào sâu:</strong> "sau rehydrate bằng Set Blob Tier thì sao?" — luật theo ngày sửa cuối có thể đẩy lại Archive; dùng <code>daysAfterLastTierChangeGreaterThan</code> hoặc Copy Blob. <strong>Lỗi hay gặp:</strong> tưởng tầng lạnh luôn rẻ hơn.</p>
<p><strong>4. (3+ năm) Thiết kế lưu trữ cho dữ liệu khách hàng phải chịu được mất cả vùng, RPO 15 phút.</strong><br>Mẫu: GZRS hoặc GRS (tuỳ có cần zone), bật Geo priority replication nếu cần RPO đã cam kết cho block blob, theo dõi Last Sync Time, soft delete + versioning cho lỗi người, quy trình failover có người duyệt vì mất dữ liệu không tránh được, diễn tập, và nhớ sau failover tài khoản thành LRS nên phải dựng lại geo. Archive không đi cùng ZRS/GZRS. <strong>Đào sâu:</strong> "failover có kế hoạch khác không có kế hoạch thế nào?" — planned không mong đợi mất dữ liệu khi cả hai vùng khoẻ. <strong>Lỗi hay gặp:</strong> hứa "không mất dữ liệu" với sao chép bất đồng bộ.</p>
<p><strong>Bonus.</strong> "NFS hay SMB cho Azure Files?" — SMB: Windows/macOS/Linux, xác thực theo người dùng; NFS: Linux, 4.1, dựa vào mạng riêng, không xác thực theo người dùng, một share chỉ một giao thức.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy lại ba mô phỏng trong thư mục bài (<code>02-du-phong-sim.mjs</code>, <code>03-tang-chi-phi-sim.mjs</code>, <code>04-vong-doi-sim.mjs</code>) — nếu bạn có bản sao: <code>node tên-tệp</code>.</li>
<li>Trong <code>03-tang-chi-phi-sim.mjs</code> thay giá bịa bằng giá thật của một vùng bạn chọn (từ trang giá chính thức), chạy lại và ghi: với tỉ lệ đọc nào Cool bắt đầu thắng Hot?</li>
<li>Sửa <code>policy2.json</code>: thêm một rule xoá tệp <code>tam/</code> sau 3 ngày; chạy lại <code>04-vong-doi-sim.mjs</code> và giải thích vì sao <code>tam/export-moi.csv</code> (3 ngày) vẫn chưa bị xoá (gợi ý: "lớn hơn", không phải "bằng").</li>
<li>Làm trọn bước 1–6 (gồm 3b) trên tài khoản Azure của bạn, kết thúc bằng lệnh dọn.</li>
</ol><p><strong>Đạt khi:</strong> bạn nêu được tỉ lệ đọc hoà vốn giữa hai tầng với giá bạn nhập, <code>az group exists</code> in <code>false</code>, và bạn trả lời được bằng lời: "vì sao GRS không cứu được xoá nhầm?"</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Redundancy (dự phòng)</span><span class="v">Số bản sao và nơi đặt để chịu hỏng hóc hạ tầng — không phải sao lưu.</span></div>
<div class="kv"><span class="k">LRS / ZRS / GRS / GZRS</span><span class="v">Sao trong một datacenter / nhiều zone / thêm vùng phụ / nhiều zone cộng vùng phụ.</span></div>
<div class="kv"><span class="k">RA-GRS, RA-GZRS (đọc được ở vùng phụ)</span><span class="v">Biến thể cho phép đọc từ vùng phụ qua địa chỉ có hậu tố -secondary.</span></div>
<div class="kv"><span class="k">Last Sync Time (mốc đồng bộ cuối)</span><span class="v">Thời điểm gần nhất dữ liệu vùng chính chắc chắn đã có ở vùng phụ.</span></div>
<div class="kv"><span class="k">Account failover (chuyển vùng chính)</span><span class="v">Đổi vùng phụ thành vùng chính; không kế hoạch thì có thể mất dữ liệu và tài khoản thành LRS.</span></div>
<div class="kv"><span class="k">Rehydrate (hồi lại từ Archive)</span><span class="v">Đưa blob Archive về tầng online để đọc được; Standard hoặc High.</span></div>
<div class="kv"><span class="k">Soft delete / versioning (xoá mềm / phiên bản)</span><span class="v">Giữ blob đã xoá / các phiên bản cũ trong một thời hạn để khôi phục.</span></div>
<div class="kv"><span class="k">Azure Files, SMB, NFS (chia sẻ tệp)</span><span class="v">Share gắn như ổ đĩa; SMB cho Windows/macOS/Linux, NFS 4.1 cho Linux.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mức dự phòng chọn theo rủi ro: LRS (một datacenter), ZRS (nhiều zone), GRS/GZRS (thêm vùng phụ, sao bất đồng bộ).</li>
<li>Dự phòng cứu hỏng hạ tầng, không cứu xoá nhầm — cần soft delete, versioning (bật versioning thì khôi phục bằng promote phiên bản cũ), immutability khi phải chặn xoá, và diễn tập khôi phục.</li>
<li>Failover không kế hoạch có thể mất dữ liệu (Last Sync Time) và biến tài khoản thành LRS.</li>
<li>Tầng lạnh chỉ rẻ khi dữ liệu thật sự nguội; tính cả phí xoá sớm, truy xuất và rehydrate (Archive không đi cùng ZRS/GZRS).</li>
<li>Luật vòng đời nâng cao: last access time, blob index tag, version; hai hành động cùng khớp thì hành động rẻ nhất thắng.</li>
<li>Azure Files: SMB cho người dùng và Windows/macOS, NFS 4.1 cho Linux qua mạng riêng; một share một giao thức.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/storage/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Azure Storage</span><span class="lc-sub">Điểm vào của mọi trang về dự phòng, tầng truy cập, Azure Files và vòng đời; đọc phần redundancy và lifecycle.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/storage/blobs/immutable-storage-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Immutable storage cho Blob (WORM)</span><span class="lc-sub">Time-based retention, legal hold, mức container và mức phiên bản — cách duy nhất chặn xoá/ghi đè có chủ đích.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Đối chiếu dịch vụ AWS ↔ Azure</span><span class="lc-sub">Bảng chính thức EFS/FSx/S3 ↔ Azure Files/Blob.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Postmortem GitLab 31/01/2017</span><span class="lc-sub">Bài học "sao lưu chỉ có giá trị khi đã diễn tập khôi phục".</span></span>
</a>
<a class="link-card" href="https://azure.microsoft.com/en-us/pricing/free-services" target="_blank" rel="noopener">
  <span class="lc-ico">💰</span>
  <span class="lc-body"><span class="lc-title">Dịch vụ miễn phí và trang giá Azure</span><span class="lc-sub">Lấy giá/hạn mức thật theo vùng để thay các số bịa trong mô phỏng.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.3 — Azure Database for PostgreSQL and Azure SQL: managed databases|||6.3 — Azure Database for PostgreSQL và Azure SQL: CSDL managed",
      slug: "azd-6-3-database",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng PostgreSQL Flexible Server trên Azure, khôi phục theo thời điểm ra server mới, chọn đúng kiểu kết nối riêng (VNet integration hay private endpoint), nối Node/Prisma và biết chỗ Azure SQL khác, đối chiếu RDS.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.3 · Managed databases</span>
<h2>Hand the database to Azure to look after: Flexible Server, restoring to an exact moment, and a private way in</h2>
<p class="lead">This lesson answers one question: if LabFlow no longer keeps PostgreSQL in a container on a VPS but rents a <strong>managed</strong> database (Azure looks after the machine, patching and backups), how do you set it up, how do you get data back after dropping a table by mistake, and how do you make sure the database has no port open to the internet at all? By the end you can create an <strong>Azure Database for PostgreSQL – Flexible Server</strong>, restore to a point in time (point-in-time restore — PITR), pick the right one of three network modes, connect Node/Prisma correctly, and know where Azure SQL differs.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-1-rds">Cloud AWS 6.1 — RDS for PostgreSQL</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-2-van-hanh-rds">Cloud AWS 6.2 — Backups, Multi-AZ and read replicas</a>: what a managed database is (the provider runs the server, patches and automatic backups; you still own the schema, queries and permissions), automatic backups with a retention period, Multi-AZ as a standby machine, read replicas to spread read load. <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2 — WAL and point-in-time recovery</a> teaches the WAL log and how PITR works inside PostgreSQL. This lesson does NOT re-teach those ideas: it only shows where Azure names, defaults and limits differ.</p></div>

<p>In this course: you need the account and budget from <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>, resource groups from <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">lesson 1.2</a>, and private networking from <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">lesson 3.2</a> (private endpoint, private DNS). The next lesson, <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">6.4 — Key Vault</a>, deals with storing the database password; <a href="/courses/azure-devops/learn?lessonSlug=azd-7-4-backup-dr">7.4 — Azure Backup and Site Recovery</a> teaches restore rehearsals in more depth. In this lesson the admin password is typed into the terminal during the lab — fine for a lab, wrong for real work.</p>

<h3>First week as an intern: "where is the customer's database, who can reach it, and what if something is deleted by mistake?" (hypothetical)</h3>
<p>Suppose you are a DevOps intern on an outsourcing project. The customer sends a security questionnaire: <em>"Does the production database have a public address? How long are backups kept? If a developer runs <code>DROP TABLE</code> by mistake at 14:03, can we get the 14:02 data back?"</em> Your mentor opens the Azure portal, points at a Flexible Server and says: "read the configuration and answer these three."</p>
<p>If you hear "managed" and assume Azure does everything, you will answer wrongly. Azure looks after the machine, OS patching and automatic backups; <em>you</em> still decide the network mode, the backup retention, and whether anyone has <em>actually tried</em> a restore. The map of the lesson:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">RDS ↔ Azure comparison and choosing the database kind</div><div class="lz-nsub">PostgreSQL Flexible Server or Azure SQL — which one fits Cường</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Flexible Server inside out</div><div class="lz-nsub">Compute tier, disk, version, HA, PgBouncer, parameters, authentication</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Backups and point-in-time restore</div><div class="lz-nsub">7–35 days, restore ALWAYS creates a new server, geo backup only chosen at creation</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Private connectivity</div><div class="lz-nsub">Public + allowed IPs · VNet integration · private endpoint, and why the fault is usually DNS</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Connecting a Node/Prisma app</div><div class="lz-nsub">Connection string, encoding the password, TLS, PgBouncer</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Azure SQL at a glance</div><div class="lz-nsub">When a Microsoft-shop customer insists on SQL Server</div></div></div>
</div>

<h3>AWS ↔ Azure comparison for this lesson</h3>
<p>Source: the official page <a href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/databases" target="_blank" rel="noopener">AWS to Azure — databases</a> (read on 9 Dec 2026; the page shows an update date of 9 Oct 2026). The "what differs" column is what this lesson teaches.</p>
<table>
<thead><tr><th>Task</th><th>AWS (you know this)</th><th>Azure (this lesson)</th><th>What differs</th></tr></thead>
<tbody>
<tr><td>Managed relational database</td><td>Amazon RDS</td><td>Azure Database for PostgreSQL (and MySQL) · Azure SQL Database</td><td>Azure splits it into <em>products per engine</em>: PostgreSQL has its own product, SQL Server has Azure SQL</td></tr>
<tr><td>Serverless that pauses itself</td><td>Aurora Serverless</td><td>Azure SQL Database serverless (and SQL Database in Microsoft Fabric)</td><td>Azure SQL serverless pauses itself when idle; for Flexible Server this lesson only teaches stopping by hand (<code>stop</code>)</td></tr>
<tr><td>Aurora, PostgreSQL flavour</td><td>Aurora PostgreSQL</td><td>The comparison page lists Azure HorizonDB (preview)</td><td>Preview ⇒ do not promise it to a customer; not taught here</td></tr>
<tr><td>Key-value / NoSQL</td><td>DynamoDB</td><td>Azure Cosmos DB for NoSQL</td><td>Outside this lesson</td></tr>
<tr><td>Cache</td><td>ElastiCache</td><td>Azure Managed Redis</td><td>cuongthai.com already uses Redis — this is where it would sit on Azure</td></tr>
<tr><td>Put the database on a private network</td><td>DB subnet group + security group</td><td>A subnet "delegated" to Flexible Server, or a private endpoint</td><td>Azure has <em>two</em> private ways in, chosen at creation; see "Private connectivity"</td></tr>
<tr><td>Engine configuration</td><td>Parameter group</td><td>Server parameters (<code>az postgres flexible-server parameter</code>)</td><td>Same idea: tune PostgreSQL settings without SSH</td></tr>
<tr><td>Standby machine</td><td>Multi-AZ</td><td>High availability: zone-redundant or same-zone</td><td>Same idea; names and options differ</td></tr>
<tr><td>Password-less sign-in</td><td>IAM database authentication</td><td>Microsoft Entra authentication</td><td>Identities from Entra ID (lessons 2.1/2.3) instead of IAM</td></tr>
</tbody></table>
<p>The biggest difference is <em>how you think about the network</em>: on AWS you are used to "RDS lives in a VPC, protected by a security group". On Azure you must <em>choose</em> between public access, VNet integration and a private endpoint — and some choices cannot be changed after creation. Mistakes at this choice cost the most hours.</p>

<h3>Choosing the kind: PostgreSQL Flexible Server or Azure SQL?</h3>
<p>"Azure SQL" sounds like "SQL in general" but is really the <strong>SQL Server family</strong> running on Azure. A rule of thumb: if your code speaks PostgreSQL syntax, use Flexible Server; if it speaks T-SQL/SQL Server (typically a customer's .NET project in a Microsoft shop), use Azure SQL.</p>
<table>
<thead><tr><th>Product</th><th>What it is</th><th>Fits when</th></tr></thead>
<tbody>
<tr><td><strong>Azure Database for PostgreSQL – Flexible Server</strong></td><td>Real PostgreSQL, managed by Azure</td><td>Node/Prisma/Spring apps on PostgreSQL — what you have now</td></tr>
<tr><td><strong>Azure SQL Database</strong></td><td>One SQL Server database (single database) or a group sharing resources (elastic pool); Hyperscale and serverless options</td><td>A new SQL Server project that should not manage an instance</td></tr>
<tr><td><strong>Azure SQL Managed Instance</strong></td><td>Close to a whole SQL Server instance</td><td>Moving an older SQL Server system to the cloud with few changes</td></tr>
<tr><td><strong>SQL Server on an Azure VM</strong></td><td>You install SQL Server on a virtual machine (IaaS)</td><td>You need full OS control; you handle patching and backups yourself</td></tr>
</tbody></table>
<p>(The four-way split follows the Microsoft Learn page <em>What is Azure SQL?</em>, read 9 Dec 2026.) An everyday picture: Flexible Server is <em>renting a hotel room that is already made up</em> — you only bring your belongings (data); SQL Server on a VM is <em>renting an empty plot and building yourself</em>. For Cường: Node + Prisma + PostgreSQL ⇒ Flexible Server is the backbone of this lesson; Azure SQL gets only a quick look in a later section so that when a customer says "we use SQL Server" you do not freeze. (Prisma supports SQL Server too, so switching engine is a matter of schema and statements, not of this lesson.)</p>

<h3>Flexible Server inside out</h3>
<p>Think of a Flexible Server as five stacked layers; some you pick at creation, some you can change later:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Network</span><span class="lz-v">Public + allowed IPs, or VNet integration (delegated subnet), or private endpoint — chosen AT CREATION, very limited to change afterwards</span></div>
<div class="lz-layer"><span class="lz-k">Identity</span><span class="lz-v">PostgreSQL password and/or Microsoft Entra (flags <code>--password-auth</code>, <code>--microsoft-entra-auth</code>)</span></div>
<div class="lz-layer"><span class="lz-k">PostgreSQL engine</span><span class="lz-v">Major version (16, 17, 18…), server parameters, extensions, built-in PgBouncer</span></div>
<div class="lz-layer"><span class="lz-k">Compute and disk</span><span class="lz-v">Burstable / General Purpose / Memory Optimized tier, machine size (SKU), disk size</span></div>
<div class="lz-layer"><span class="lz-k">Durability</span><span class="lz-v">Automatic backups (7–35 days), optional HA, replicas</span></div>
</div>
<div class="kv-grid">
<div class="kv"><span class="k">Compute tier</span><span class="v">Three tiers per the overview page: Burstable (cheap, CPU "bursts" on demand, good for lab/dev), General Purpose (balanced), Memory Optimized (lots of RAM for heavy queries). The lab uses Burstable <code>Standard_B1ms</code>.</span></div>
<div class="kv"><span class="k">High availability (HA)</span><span class="v">A "warm" standby in another availability zone of the same region, replicated synchronously ⇒ the overview page says no data loss on failover; a same-zone mode also exists. It costs more because there is an extra machine.</span></div>
<div class="kv"><span class="k">Built-in PgBouncer</span><span class="v">A connection pooler that comes with the server, reached through <em>the same hostname on port 6432</em> (PgBouncer page); <strong>available only on General Purpose and Memory Optimized, not on Burstable</strong> — so the lab's Burstable B1ms server cannot use it. ↪ Why a pool matters: <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2</a>.</span></div>
<div class="kv"><span class="k">Server parameter</span><span class="v">Tune <code>max_connections</code> and others without SSH: <code>az postgres flexible-server parameter set</code>. Some parameters need a restart.</span></div>
<div class="kv"><span class="k">Stop / start</span><span class="v">Stop the server to save compute cost; per the docs page a stopped server stays stopped for at most 7 days and then Azure starts it again — do not assume "stopped" is forever.</span></div>
</div>
<p>The supported PostgreSQL versions keep changing (the <em>supported versions</em> page of 7 Dec 2026 lists 18 as the current major, 19 still in preview in a few regions, and 11–13 only under Extended Support). So the lab pins <code>--version 16</code> and you should check that page before creating a real server. Rule of thumb: use the same major version you run locally so Prisma and migrations behave identically.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "type the server name and be done".</strong> A Flexible Server name becomes part of the domain <code>&lt;name&gt;.postgres.database.azure.com</code>, so it must be globally unique, and the administrator name (<code>--admin-user</code>) <em>cannot be changed once set</em> (the CLI page says "Once set, it cannot be changed"). Do not name it <code>admin</code>/<code>postgres</code> and then let the app use that account: create a separate least-privilege role for the application (↪ <a href="/courses/postgresql/learn?lessonSlug=postgresql-moc-14">PostgreSQL milestone 14</a>).</p></div>

<h3>Backups and point-in-time restore (PITR)</h3>
<p>An everyday picture: a backup is like <em>photographing the whole room every night</em>, and the WAL log is like <em>a camera recording each change during the day</em>. To go back to 14:02 you take the latest photo before 14:02 and "wind the camera" to exactly 14:02. According to the Microsoft <em>backup and restore</em> page (updated 17 Nov 2026):</p>
<ul>
<li>Automatic backups are on out of the box. Default retention is <strong>7 days</strong>, extendable to a maximum of <strong>35 days</strong> (<code>--backup-retention</code>).</li>
<li>Mechanism: data snapshots (the first is full, later daily ones are differential) plus WAL files archived when they are ready. The page states a restore can lose up to about five minutes of data (RPO).</li>
<li><strong>A restore ALWAYS creates a NEW server</strong> with the name you give; it does not overwrite the old one, and it is in the same region. This is where beginners get confused.</li>
<li>Geo-redundant backup (a copy in the paired region) <strong>can only be chosen when you create the server</strong>; restoring from it can lose up to an hour of data (RPO), and the page says PITR of geo backups is not available yet.</li>
<li>Backup storage up to 100% of the provisioned disk is free; beyond that it is billed per GB-month. For geo-redundant the page gives the formula <code>((2 × local backup size) − provisioned storage) × price per GB-month</code>.</li>
<li>The Burstable tier does not support on-demand backups. For retention beyond 35 days use long-term retention through Azure Backup (up to 10 years, met in <a href="/courses/azure-devops/learn?lessonSlug=azd-7-4-backup-dr">lesson 7.4</a>).</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Notice</span><span class="lz-d">At 14:20 you learn a table was dropped at 14:03:10. Do not change anything more on that server.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Pick the moment</span><span class="lz-d">A UTC time BEFORE the drop, e.g. 14:03:00Z; it must be inside the retention window.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Restore to a new server</span><span class="lz-d"><code>az postgres flexible-server restore</code> with <code>--restore-time</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Check the table</span><span class="lz-d">Connect to the new server and count rows.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Bring the data back</span><span class="lz-d">Either point the app at the new server, or <code>pg_dump</code> just that table into the original.</span></div>
</div>
<p>Below is a <strong>Node simulation</strong> that applies exactly those rules (the times are the lesson's assumptions). It keeps: the latest snapshot before the target + WAL replay, a new server as the result, the target must be inside retention. It <em>ignores</em>: real run time, size, price. It is not Azure output.</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/postgresql/backup-restore/concepts-backup-restore
// Giữ: bản đầy đủ đầu tiên sau khi tạo server, rồi snapshot vi sai mỗi ngày; nhật ký WAL được lưu liên tục;
// khôi phục = lấy snapshot gần nhất TRƯỚC mốc rồi phát lại WAL tới mốc; kết quả LUÔN là server MỚI (không ghi đè server nguồn);
// mốc phải nằm trong thời gian giữ (mặc định 7 ngày, tối đa 35).
// BỎ QUA: thời gian chạy thật, dung lượng, giá, kích thước đoạn WAL. Mốc giờ dưới đây là GIẢ ĐỊNH của bài.
console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/postgresql/backup-restore/concepts-backup-restore');
const T = (s) =&gt; new Date(s + 'Z');
const fmt = (d) =&gt; d.toISOString().replace('.000Z', 'Z');
const server = { ten: 'labflow-pg', taoLuc: T('2026-12-01T09:00:00'), giuNgay: 7 };
const bay = T('2026-12-09T14:20:00'); // lúc phát hiện sự cố = "bây giờ"
const wal = T('2026-12-09T14:18:00'); // đoạn WAL cuối đã lưu (giả định: trễ vài phút so với bây giờ)
// snapshot: bản đầy đủ đầu tiên lúc tạo, sau đó mỗi ngày 02:00 UTC (giả định giờ)
const snaps = [{ luc: server.taoLuc, loai: 'đầy đủ' }];
for (let d = T('2026-12-02T02:00:00'); d &lt;= bay; d = new Date(d.getTime() + 864e5)) snaps.push({ luc: d, loai: 'vi sai' });
console.log(&#96;&#92;nServer &#36;{server.ten} tạo &#36;{fmt(server.taoLuc)}, giữ &#36;{server.giuNgay} ngày. "Bây giờ" = &#36;{fmt(bay)}; WAL mới nhất đã lưu = &#36;{fmt(wal)}&#96;);
console.log('Snapshot:', snaps.map((s) =&gt; fmt(s.luc).slice(5, 16) + ' ' + s.loai).join(' | '));
const dau = new Date(bay.getTime() - server.giuNgay * 864e5);
console.log(&#96;Cửa sổ khôi phục hợp lệ: &#36;{fmt(dau)} → &#36;{fmt(wal)}&#96;);
function khoiPhuc(mocStr, tenMoi) {
  const m = T(mocStr);
  console.log(&#96;&#92;n$ restore --source-server &#36;{server.ten} --name &#36;{tenMoi} --restore-time &#36;{mocStr}Z&#96;);
  if (m &lt; dau) return console.log('  ✗ mốc cũ hơn thời gian giữ → bản sao lưu đã bị xoá, KHÔNG khôi phục được');
  if (m &gt; wal) return console.log('  ✗ mốc mới hơn WAL đã lưu → chưa có dữ liệu tới mốc đó (đợi WAL tiếp theo được lưu)');
  const s = [...snaps].filter((x) =&gt; x.luc &lt;= m).pop();
  if (!s) return console.log('  ✗ mốc trước cả lúc server được tạo → không có snapshot nào để bắt đầu');
  const phut = Math.round((m - s.luc) / 6e4);
  console.log(&#96;  ✓ lấy snapshot &#36;{s.loai} lúc &#36;{fmt(s.luc)}, phát lại WAL &#36;{phut} phút tới &#36;{fmt(m)}&#96;);
  console.log(&#96;  → tạo server MỚI "&#36;{tenMoi}"; server "&#36;{server.ten}" vẫn nguyên (kể cả bảng đã bị xoá nhầm)&#96;);
}
console.log('&#92;nSự cố giả định: 14:03:10 một lệnh DROP TABLE nhầm; 14:20 mới phát hiện.');
khoiPhuc('2026-12-09T14:03:00', 'labflow-pg-sau-su-co');   // trước lệnh xoá → đúng
khoiPhuc('2026-12-09T14:19:00', 'labflow-pg-sai');           // mới hơn WAL đã lưu
khoiPhuc('2026-12-01T10:00:00', 'labflow-pg-qua-cu');        // cũ hơn 7 ngày</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/postgresql/backup-restore/concepts-backup-restore

Server labflow-pg tạo 2026-12-01T09:00:00Z, giữ 7 ngày. "Bây giờ" = 2026-12-09T14:20:00Z; WAL mới nhất đã lưu = 2026-12-09T14:18:00Z
Snapshot: 12-01T09:00 đầy đủ | 12-02T02:00 vi sai | 12-03T02:00 vi sai | 12-04T02:00 vi sai | 12-05T02:00 vi sai | 12-06T02:00 vi sai | 12-07T02:00 vi sai | 12-08T02:00 vi sai | 12-09T02:00 vi sai
Cửa sổ khôi phục hợp lệ: 2026-12-02T14:20:00Z → 2026-12-09T14:18:00Z

Sự cố giả định: 14:03:10 một lệnh DROP TABLE nhầm; 14:20 mới phát hiện.

$ restore --source-server labflow-pg --name labflow-pg-sau-su-co --restore-time 2026-12-09T14:03:00Z
  ✓ lấy snapshot vi sai lúc 2026-12-09T02:00:00Z, phát lại WAL 723 phút tới 2026-12-09T14:03:00Z
  → tạo server MỚI "labflow-pg-sau-su-co"; server "labflow-pg" vẫn nguyên (kể cả bảng đã bị xoá nhầm)

$ restore --source-server labflow-pg --name labflow-pg-sai --restore-time 2026-12-09T14:19:00Z
  ✗ mốc mới hơn WAL đã lưu → chưa có dữ liệu tới mốc đó (đợi WAL tiếp theo được lưu)

$ restore --source-server labflow-pg --name labflow-pg-qua-cu --restore-time 2026-12-01T10:00:00Z
  ✗ mốc cũ hơn thời gian giữ → bản sao lưu đã bị xoá, KHÔNG khôi phục được</div>
<p>Look at the second result: the 14:19 target is refused because <em>the newest WAL has not reached it</em> — in practice you pick a target a few minutes back from "now". And the third: a target older than 7 days is past retention, so there is no way to get it back.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "once restored, the app just runs again".</strong> The new server has a <em>new name</em> (a new hostname), so the connection string in the app/Key Vault still points at the old server. Check networking, identities and permissions on the new server again — do not guess what is carried over; read the <em>restore</em> page and try it. The lightest fix when only one table is lost: <code>pg_dump -t</code> just that table from the new server into the original (for example <code>snip-chuyen-bang.sh</code> below; ↪ <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">PostgreSQL 15.1 — pg_dump</a>).</p></div>
<div class="callout warn"><p><strong>What if you delete the whole server?</strong> The backup page has two statements that <em>sound contradictory</em>: one note says you can restore a deleted server (following the "restore a deleted server" guidance), while the FAQ says deleting a server also deletes its backups and they cannot be recovered. This lesson does not dare claim which is right in your case. The safe way that needs no guess: put a <em>delete lock</em> (resource lock <code>CanNotDelete</code>) on the production resource group and have rehearsed a restore. The commands are in <code>snip-khoa-tien.sh</code>.</p></div>
<p>One more simulation, about the <em>money</em> side of backups (the GB figures are the lesson's assumptions — put in your own; the lesson copies no prices because they vary by region and time):</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/postgresql/backup-restore/concepts-backup-restore

LabFlow nhỏ: ổ 32 GB, dữ liệu sao lưu cục bộ 20 GB
  sao lưu cục bộ  : miễn phí tới 32 GB → tính tiền 0 GB-tháng
  geo-redundant   : (2 × 20 − 32) = 8 GB-tháng tính tiền (theo công thức trên trang)

LabFlow có log IoT nhiều: ổ 128 GB, dữ liệu sao lưu cục bộ 150 GB
  sao lưu cục bộ  : miễn phí tới 128 GB → tính tiền 22 GB-tháng
  geo-redundant   : (2 × 150 − 128) = 172 GB-tháng tính tiền (theo công thức trên trang)

Khách hàng lớn: ổ 512 GB, dữ liệu sao lưu cục bộ 900 GB</div>

<h3>Private connectivity: three ways into a database</h3>
<p>An everyday picture: the database is a records room. <strong>Public + allowed IPs</strong> = a room with a door onto the street and a guard who lets in only people on a list. <strong>VNet integration</strong> = the room sits <em>inside</em> the company building with no street door; only people inside the building reach it. <strong>Private endpoint</strong> = still a room with a street door, but you build an extra <em>internal door</em> with its own number inside your building. Per the Flexible Server networking pages (updated 09/2026 and 11/2026), you must choose one of: <em>private access (VNet integration)</em>, or <em>public access (allowed IP addresses) with a private endpoint</em>.</p>
<table>
<thead><tr><th>Mode</th><th>Public address?</th><th>Needs</th><th>Important limits (per the docs)</th></tr></thead>
<tbody>
<tr><td>Public + allowed IPs</td><td>Yes, filtered by firewall rules</td><td>A list of IPs (<code>--public-access</code>)</td><td>Home/café IPs change constantly ⇒ rules need editing. Not for sensitive production</td></tr>
<tr><td>VNet integration</td><td>No public endpoint</td><td>A subnet <em>delegated</em> to <code>Microsoft.DBforPostgreSQL/flexibleServers</code> (smallest /28, only this service may use it) + a private DNS zone whose name ends in <code>postgres.database.azure.com</code></td><td>Once deployed you <strong>cannot move</strong> it to another VNet/subnet and <strong>cannot enlarge</strong> the subnet</td></tr>
<tr><td>Private endpoint</td><td>Server in public-access mode, plus a private network interface (private IP)</td><td>A networking mode that does not use VNet integration; recommended DNS zone <code>privatelink.postgres.database.azure.com</code></td><td>A server using VNet integration must change its network configuration before adding a private endpoint (the CLI has <code>migrate-network</code>)</td></tr>
</tbody></table>
<p>The most common fault is not the password but <strong>DNS</strong>: a machine in another VNet (even if peered) not linked to the private DNS zone cannot resolve <code>labflow-pg….postgres.database.azure.com</code> to a private IP, so the connection hangs or reports host not found. The simulation below applies exactly that rule to three network modes and four clients (IPs are from documentation ranges, fake; the simulation ignores NSGs, routing, VPN and the "allow Azure services" option):</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/postgresql/flexible-server/concepts-networking

[A: public + IP cho phép]
  laptop ở nhà (203.0.113.7)                  → ✓ vào được (IP nằm trong danh sách cho phép)
  laptop quán cà phê (203.0.113.99)           → ✗ bị tường lửa máy chủ chặn (IP không có trong danh sách)
  App Service trong vnet-app (zone đã nối)    → ✗ bị tường lửa máy chủ chặn (IP không có trong danh sách)
  VM ở vnet-khac, đã peering, CHƯA nối zone   → ✗ bị tường lửa máy chủ chặn (IP không có trong danh sách)

[B: VNet integration]
  laptop ở nhà (203.0.113.7)                  → ✗ không có endpoint công cộng — từ internet không có đường tới
  laptop quán cà phê (203.0.113.99)           → ✗ không có endpoint công cộng — từ internet không có đường tới
  App Service trong vnet-app (zone đã nối)    → ✓ tên phân giải ra IP riêng, vào được
  VM ở vnet-khac, đã peering, CHƯA nối zone   → ✗ tên không phân giải ra IP riêng (zone chưa nối với VNet của client) — lỗi DNS, không phải lỗi mật khẩu

[C: private endpoint]
  laptop ở nhà (203.0.113.7)                  → ✗ không phân giải ra IP riêng và public access không cho IP này
  laptop quán cà phê (203.0.113.99)           → ✗ không phân giải ra IP riêng và public access không cho IP này
  App Service trong vnet-app (zone đã nối)    → ✓ tên → IP riêng của private endpoint, vào được
  VM ở vnet-khac, đã peering, CHƯA nối zone   → ✗ không phân giải ra IP riêng và public access không cho IP này</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">App uses the name</span><span class="lz-d"><code>labflow-pg-rieng-x.postgres.database.azure.com</code></span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">DNS inside the VNet</span><span class="lz-d">A private DNS zone linked to the VNet returns a private IP 10.20.1.x</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Travels inside Azure's network</span><span class="lz-d">Not over the internet, no NAT</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">PostgreSQL server</span><span class="lz-d">Delegated subnet; TLS handshake, then sign-in</span></div>
</div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-4-nat-endpoint">Cloud AWS 3.4 — NAT gateway and VPC endpoint</a>: putting an AWS service on a private network so traffic never leaves for the internet. Azure's private endpoint and private DNS do the same job.</p></div>
<p>How they work and how to debug DNS will be taught in depth in <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">lesson 3.2</a> — this lesson only applies them to a database.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "pick the network later".</strong> VNet integration does not let you move to another VNet/subnet or enlarge the subnet once resources exist; changing the network mode usually means recreating or migrating. Settle the mode and size the subnet generously <em>before</em> creating, and write it in the design document.</p></div>
<p>Check DNS before suspecting the password — run this from a machine inside the VNet:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Kiểm tra "tên có ra IP riêng không" TRƯỚC khi nghi mật khẩu. Chạy từ máy/VM nằm trong VNet.
set -euo pipefail
PG="labflow-pg-rieng-&#36;{PG_SUFFIX:?}"
nslookup "$PG.postgres.database.azure.com"
# Mong đợi: IP thuộc dải 10.20.1.0/24 (subnet của máy chủ), không phải IP công cộng.
az postgres flexible-server show --resource-group rg-labflow-db --name "$PG" --query network</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>nslookup</code> returns an IP in the server's subnet range (for example 10.20.1.x), <em>not</em> a public IP; <code>show --query network</code> prints the server's network information. <strong>Done when:</strong> from a VM inside the VNet it resolves to a private IP; from a laptop outside the VNet it does not resolve to a private IP (or is not found).</p></div>

<h3>Connecting a Node/Prisma app to Flexible Server</h3>
<p>Three changes compared with the <code>DATABASE_URL</code> you use with Postgres in Docker: the host is the full <code>….postgres.database.azure.com</code> name; TLS is on (the overview page says TLS is enforced by default) so add <code>sslmode=require</code>; and the password must be <strong>percent-encoded</strong> if it has special characters such as <code>@ / # : ?</code> — otherwise the URL parser misreads the host. This runs for real in Node (the password is an invented dummy string):</p>
<pre><code class="language-javascript">// CHẠY THẬT (Node thuần): dựng DATABASE_URL cho Prisma tới Flexible Server. Mật khẩu có ký tự đặc biệt PHẢI mã hoá phần trăm.
// Mật khẩu dưới đây là chuỗi giả tự nghĩ, không phải bí mật thật.
const host = 'labflow-pg-cuong.postgres.database.azure.com';
const user = 'labflowadmin';
const matKhau = 'P@ss/w0rd#2026:x?';
const sai = &#96;postgresql://&#36;{user}:&#36;{matKhau}@&#36;{host}:5432/labflow?sslmode=require&#96;;
const dung = &#96;postgresql://&#36;{user}:&#36;{encodeURIComponent(matKhau)}@&#36;{host}:5432/labflow?sslmode=require&#96;;
function doc(u) {
  try {
    const x = new URL(u);
    return { host: x.hostname, port: x.port, user: x.username, pass: decodeURIComponent(x.password), db: x.pathname.slice(1), ssl: x.searchParams.get('sslmode') };
  } catch (e) { return 'LỖI: ' + e.code; }
}
console.log('1) KHÔNG mã hoá (dễ vỡ):'); console.log('   ', sai.replace(matKhau, '****'));
console.log('   đọc lại →', doc(sai));
console.log('&#92;n2) Đã encodeURIComponent:'); console.log('   ', dung.replace(encodeURIComponent(matKhau), '****'));
console.log('   đọc lại →', doc(dung));
console.log('&#92;nmật khẩu đọc lại khớp bản gốc?', doc(dung).pass === matKhau);</code></pre>
<div class="out">1) KHÔNG mã hoá (dễ vỡ):
    postgresql://labflowadmin:****@labflow-pg-cuong.postgres.database.azure.com:5432/labflow?sslmode=require
   đọc lại → {
  host: 'ss',
  port: '',
  user: 'labflowadmin',
  pass: 'P',
  db: 'w0rd',
  ssl: null
}

2) Đã encodeURIComponent:
    postgresql://labflowadmin:****@labflow-pg-cuong.postgres.database.azure.com:5432/labflow?sslmode=require
   đọc lại → {
  host: 'labflow-pg-cuong.postgres.database.azure.com',
  port: '5432',
  user: 'labflowadmin',
  pass: 'P@ss/w0rd#2026:x?',
  db: 'labflow',
  ssl: 'require'
}

mật khẩu đọc lại khớp bản gốc? true</div>
<p>Look at block "1)": the unencoded password makes the host read as <code>ss</code>, the user stays right but the password shrinks to the letter <code>P</code> — the app would report a wrong password or an unknown host while the real password is perfectly correct. Block "2)" uses <code>encodeURIComponent</code> and reads back identically.</p>
<pre><code class="language-text"># .env (KHÔNG commit)
# --- Server lab (Burstable B1ms): CHỈ có cổng 5432, vào thẳng PostgreSQL ---
DATABASE_URL="postgresql://labflowadmin:MAT_KHAU_DA_ENCODE@labflow-pg-cuong.postgres.database.azure.com:5432/labflow?sslmode=require"

# --- CHỈ khi server là General Purpose / Memory Optimized (KHÔNG chạy được trên Burstable của lab) ---
# Ứng dụng đi qua PgBouncer tích hợp (cổng 6432); migrate đi thẳng cổng 5432.
# DATABASE_URL="postgresql://labflowadmin:MAT_KHAU_DA_ENCODE@&lt;máy-chủ-GP&gt;.postgres.database.azure.com:6432/labflow?sslmode=require&amp;pgbouncer=true"
# DIRECT_URL="postgresql://labflowadmin:MAT_KHAU_DA_ENCODE@&lt;máy-chủ-GP&gt;.postgres.database.azure.com:5432/labflow?sslmode=require"</code></pre>
<p><strong>This lesson's lab uses port 5432 only.</strong> Port 6432 (built-in PgBouncer) <em>does not support the Burstable tier</em> — Microsoft's PgBouncer page says so, and switching a server to Burstable removes the feature. The lab's B1ms server therefore has no 6432: do not try it, it will not connect. The two <code>pgbouncer</code> lines in the file above (commented out) are only for a General Purpose or Memory Optimized server with the <code>pgbouncer.enabled</code> parameter turned on (that page also says the default pool mode is <code>transaction</code>).</p>
<p><strong>Putting Prisma behind PgBouncer takes two URLs.</strong> <code>DATABASE_URL</code> (port 6432, <code>pgbouncer=true</code>) for the running app; <code>DIRECT_URL</code> (port 5432, straight to PostgreSQL) for <code>prisma migrate</code> and <code>prisma db push</code>. Why: migrate uses transactions, advisory locks and prepared statements; through a transaction-mode pooler it tends to fail (for example <code>prepared statement "s0" already exists</code>) or hang. This lesson does not pin a Prisma version, so here are both forms:</p>
<pre><code class="language-text">// schema.prisma (Prisma 5/6): directUrl dùng cho prisma migrate / db push
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")   // ứng dụng: qua PgBouncer (6432)
  directUrl = env("DIRECT_URL")     // migrate: thẳng PostgreSQL (5432)
}

// Prisma 7: không khai báo url trong schema; CLI đọc prisma.config.ts
//   datasource: { url: env("DIRECT_URL") }
// còn ứng dụng truyền DATABASE_URL cho driver adapter khi tạo PrismaClient.</code></pre>
<p>Note: the current Prisma docs recommend <em>not</em> setting <code>pgbouncer=true</code> when PgBouncer is 1.21 or newer — check the server's PgBouncer version and decide. The real password lives in Key Vault (lesson 6.4), not in anyone's <code>.env</code> file.</p>

<h3>Passwordless: a Node app signs in with Entra</h3>
<p>The part above uses a password because the lab is simple. In a company the right way is for the app's identity (a managed identity, lesson 2.3) to request a <em>token</em> and use the token as the password. Four steps:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Turn on Entra on the server</span><span class="lz-d">The <code>--microsoft-entra-auth</code> flag (or portal: Security → Authentication), then set an Entra admin.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Create a role in PostgreSQL</span><span class="lz-d">The Entra admin signs in, runs <code>pgaadauth_create_principal(...)</code> with the app identity's name, then <code>GRANT</code>s rights like any role.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The app requests a token</span><span class="lz-d">Scope <code>https://ossrdbms-aad.database.windows.net/.default</code>. Tokens are short-lived (docs: 5–60 minutes).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Use the token as the password</span><span class="lz-d">The user name is the role name; each new connection fetches a fresh token; never store a token in <code>.env</code>.</span></div>
</div>
<pre><code class="language-bash">#!/usr/bin/env bash
# Tham khảo (chưa chạy trong bài): đăng nhập PostgreSQL bằng Microsoft Entra thay mật khẩu.
# 1) Bật Entra trên server (hoặc ở cổng: Security &gt; Authentication) rồi đặt một Entra admin.
az postgres flexible-server update -g rg-labflow-db -n "labflow-pg-&#36;{PG_SUFFIX:?}" &#92;
  --microsoft-entra-auth Enabled
# 2) Đăng nhập bằng Entra admin, tạo role cho danh tính của ứng dụng (tên = tên managed identity):
#    select * from pgaadauth_create_principal('ten-managed-identity', false, false);
# 3) Lấy token ngắn hạn và dùng nó làm MẬT KHẨU (user = tên role/UPN):
PGPASSWORD=$(az account get-access-token --resource-type oss-rdbms --query accessToken -o tsv)
export PGPASSWORD</code></pre>
<pre><code class="language-javascript">// Tham khảo (chưa chạy trong bài): app Node lấy token Entra làm mật khẩu, mỗi kết nối mới xin token mới.
import { DefaultAzureCredential } from '@azure/identity';
import pg from 'pg';
const cred = new DefaultAzureCredential();   // trên Azure: managed identity; trên máy: az login
const pool = new pg.Pool({
  host: 'labflow-pg-cuong.postgres.database.azure.com', port: 5432, database: 'labflow',
  user: 'ten-managed-identity',               // trùng tên role đã tạo trong PostgreSQL
  ssl: true,
  password: async () =&gt; (await cred.getToken('https://ossrdbms-aad.database.windows.net/.default')).token,
});
console.log((await pool.query('select current_user')).rows);</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>select current_user</code> prints the Entra role name with no password anywhere in the code. The lab itself still uses a password; the full Entra story connects to lessons 2.3 and 6.4. The command <code>az … update --microsoft-entra-auth</code> was not checked on the authoring machine — if your CLI rejects it, enable it in the portal. <strong>Done when:</strong> you connect with a token and no admin password.</p></div>

<h3>Azure SQL at a glance (when a customer insists on SQL Server)</h3>
<p>A few differences so day one is not a shock, per Microsoft Learn pages read on 9 Dec 2026:</p>
<ul>
<li><strong>Logical server</strong>: Azure SQL Database sits under a logical "server" (<code>az sql server create</code>) that holds the admin account and firewall; the database (<code>az sql db create</code>) sits below it. Unlike Flexible Server, where one server is one PostgreSQL machine.</li>
<li><strong>Point-in-time restore</strong>: default 7 days, configurable from 1 to 35 days (Basic: 1–7); long-term retention (LTR) up to 10 years; backups default to geo-redundant storage (<code>--backup-storage-redundancy</code> picks another kind). Restore (<code>az sql db restore --dest-name … --time …</code>) also produces a <em>new</em> database, not an overwrite.</li>
<li><strong>Serverless</strong>: available in General Purpose and Hyperscale; it pauses itself when inactive and only storage is billed while paused (General Purpose: auto-pause delay minimum 15 minutes, maximum 10,080 minutes, default 60; <code>-1</code> disables it — parameter <code>--auto-pause-delay</code>). For Hyperscale, auto-pause/resume is still a preview feature. The first call after a pause is slower (a restart).</li>
</ul>
<pre><code class="language-bash">#!/usr/bin/env bash
# Azure SQL Database serverless (tuỳ chọn, tự đọc kỹ giá trước khi chạy): server logic + một CSDL tự tạm dừng.
set -euo pipefail
RG=rg-labflow-db
SQL="labflow-sql-&#36;{PG_SUFFIX:?}"
read -r -s -p "Mật khẩu admin SQL: " SQL_PASS; echo
az sql server create --resource-group "$RG" --name "$SQL" --location southeastasia &#92;
  --admin-user labflowsql --admin-password "$SQL_PASS"
az sql db create --resource-group "$RG" --server "$SQL" --name labflow &#92;
  --edition GeneralPurpose --compute-model Serverless --family Gen5 --capacity 1 &#92;
  --min-capacity 0.5 --auto-pause-delay 60
# Khôi phục theo thời điểm: ra một CSDL MỚI trên cùng server
# (CSDL vừa tạo chưa có điểm khôi phục nào: đợi 20 phút rồi lấy mốc 5 phút trước; xem mốc sớm nhất bằng
#  az sql db show ... --query earliestRestoreDate)
sleep 1200
MOC=$(date -u -v-5M +%Y-%m-%dT%H:%M:%SZ 2&gt;/dev/null || date -u -d '5 minutes ago' +%Y-%m-%dT%H:%M:%SZ)
az sql db restore --resource-group "$RG" --server "$SQL" --name labflow &#92;
  --dest-name labflow-khoi-phuc --time "$MOC"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>az sql server create</code> and <code>az sql db create</code> return JSON describing the new resource; <code>az sql db restore</code> creates the database <code>labflow-khoi-phuc</code> next to the original. This part is optional in the lab — read the serverless pricing page before running it. <strong>Done when:</strong> <code>az sql db list --server …</code> lists both databases.</p></div>

<h3>Step-by-step run</h3>
<p><strong>Part A — runs for real on your machine right now (no Azure account needed).</strong> Create a folder <code>labflow-db/</code>, copy files <code>01…06</code> from the lesson (or retype them from the blocks above) and run with Node 22+: <code>node 02-pitr-sim.mjs</code>… The results below are from the authoring machine (macOS arm64, Node 26.8.1; yours will differ in timing, not in content). First, the REAL parameters of Azure CLI 2.93.0 (only <code>--help</code>, no sign-in):</p>
<div class="out">az version → azure-cli 2.93.0

$ az postgres flexible-server restore --help   (các tham số cốt lõi)
  --source-server      [Required]
  --restore-time
  --zone -z
  --geo-redundant-backup

$ az postgres flexible-server create --help   (tên tham số liên quan bài này)
  --tier
  --sku-name
  --storage-size
  --version
  --backup-retention
  --geo-redundant-backup
  --public-access
  --vnet
  --subnet
  --private-dns-zone
  --zonal-resiliency
  --microsoft-entra-auth
  --password-auth

$ az sql db create --help   (Azure SQL Database: tham số serverless)
  --compute-model
  --auto-pause-delay
  --min-capacity
  --backup-storage-redundancy --bsr

Nhóm con/lệnh trong "az postgres flexible-server" mà bài dùng: backup, firewall-rule, parameter, private-endpoint-connection, replica, geo-restore, migrate-network, restore, revive-dropped, show-connection-string</div>
<p>Next, a syntax check of the Terraform file below with Terraform 1.5.7 (<code>fmt -check</code>) and of the lab scripts with shellcheck. This only proves the <em>syntax is correct</em> — not that Azure will accept the configuration (<code>init</code> must download the azurerm provider, which the authoring machine does not do):</p>
<pre><code class="language-hcl">terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~&gt; 4.0"
    }
  }
}

variable "pg_admin_password" {
  type      = string
  sensitive = true
}

# MINH HOẠ, chưa đủ để apply: subnet (đã delegate) và private DNS zone phải được tạo trước, và zone phải có
# azurerm_private_dns_zone_virtual_network_link tới VNet; nếu thiếu link/depends_on, apply hay lỗi hoặc sai thứ tự.
resource "azurerm_postgresql_flexible_server" "labflow" {
  name                          = "labflow-pg-cuong"
  resource_group_name           = "rg-labflow-db"
  location                      = "southeastasia"
  version                       = "16"
  sku_name                      = "B_Standard_B1ms"
  storage_mb                    = 32768
  backup_retention_days         = 7
  geo_redundant_backup_enabled  = false
  delegated_subnet_id           = "/subscriptions/&lt;id&gt;/resourceGroups/rg-labflow-db/providers/Microsoft.Network/virtualNetworks/vnet-labflow/subnets/snet-db"
  private_dns_zone_id           = "/subscriptions/&lt;id&gt;/resourceGroups/rg-labflow-db/providers/Microsoft.Network/privateDnsZones/labflow.private.postgres.database.azure.com"
  public_network_access_enabled = false
  administrator_login           = "labflowadmin"
  administrator_password        = var.pg_admin_password

  # Cần zone + link tạo trước (ở đây các tài nguyên đó nằm ngoài tệp):
  # depends_on = [azurerm_private_dns_zone_virtual_network_link.db]

  tags = {
    owner = "cuong"
    env   = "lab"
  }
}</code></pre>
<div class="out">$ terraform fmt -check main.tf → mã thoát 0 (đúng định dạng, cú pháp HCL hợp lệ)
(không chạy init/validate: cần tải provider azurerm từ registry — ngoài phạm vi máy soạn)
$ shellcheck lab-1-tao.sh → mã thoát 0 (không cảnh báo)
$ shellcheck lab-2-du-lieu-va-pitr.sh → mã thoát 0 (không cảnh báo)
$ shellcheck lab-3-kiem-tra-ban-khoi-phuc.sh → mã thoát 0 (không cảnh báo)
$ shellcheck lab-4-rieng-tu.sh → mã thoát 0 (không cảnh báo)
$ shellcheck lab-5-don.sh → mã thoát 0 (không cảnh báo)
$ shellcheck snip-azsql.sh → mã thoát 0 (không cảnh báo)
$ shellcheck snip-chuyen-bang.sh → mã thoát 0 (không cảnh báo)
$ shellcheck snip-entra.sh → mã thoát 0 (không cảnh báo)
$ shellcheck snip-khoa-tien.sh → mã thoát 0 (không cảnh báo)
$ shellcheck snip-kiem-mang.sh → mã thoát 0 (không cảnh báo)
terraform Terraform v1.5.7</div>
<div class="callout warn"><p><strong>Note on the Terraform file:</strong> it is a minimal example, <em>not enough to <code>apply</code></em>: the delegated subnet, the private DNS zone and the <code>azurerm_private_dns_zone_virtual_network_link</code> must be created <em>first</em> (add a <code>depends_on</code> on the link, as the comment in the file says), otherwise <code>apply</code> often fails or runs in the wrong order. it is an illustration for the infrastructure of lesson 10.2 (<a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">Terraform azurerm</a>). Check the provider attribute names (<code>sku_name</code> in the form <code>B_Standard_B1ms</code>, <code>public_network_access_enabled</code>…) against the registry page of the exact version you pin before running a real <code>plan</code>. The password travels through a <code>sensitive</code> variable, never written into the file.</p></div>

<p><strong>Part B — the lab on your Azure account.</strong> It needs the lab built in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a> (signed in with <code>az login</code>, budget and alert in place). Everything lives in <em>one</em> resource group <code>rg-labflow-db</code> so one command removes it. Set the variable <code>PG_SUFFIX</code> to a short string of your own (lowercase letters, digits, hyphens) so the server name is unique, with <code>export PG_SUFFIX=cuong01</code> (without <code>export</code> the scripts cannot see it). Your machine needs <code>psql</code> and <code>pg_dump</code> version 16 or later: a <code>pg_dump</code> older than the server refuses to run.</p>
<p><strong>Step 1 — create the smallest server.</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 6.3 bước 1: resource group riêng + Flexible Server cỡ nhỏ nhất (Burstable) + một CSDL.
# Cần đã đăng nhập (az login) và đã dựng ngân sách ở bài 0.1.
set -euo pipefail
RG=rg-labflow-db
LOC=southeastasia            # đổi sang vùng bạn dùng ở bài 0.1
PG="labflow-pg-&#36;{PG_SUFFIX:?đặt PG_SUFFIX=chuoi-ngan-rieng-cua-ban}"   # tên máy chủ phải duy nhất toàn cầu
read -r -s -p "Mật khẩu admin (&gt;= 8 ký tự, 3/4 nhóm ký tự): " PG_PASS; echo
MY_IP=$(curl -s https://api.ipify.org)

az group create --name "$RG" --location "$LOC" --tags owner=cuong env=lab cost=labflow-db
az postgres flexible-server create &#92;
  --resource-group "$RG" --name "$PG" --location "$LOC" &#92;
  --tier Burstable --sku-name Standard_B1ms --storage-size 32 --version 16 &#92;
  --backup-retention 7 &#92;
  --admin-user labflowadmin --admin-password "$PG_PASS" &#92;
  --public-access "$MY_IP" --yes
# tạo CSDL riêng: --database-name của lệnh create chỉ dành cho elastic cluster
az postgres flexible-server db create --resource-group "$RG" --server-name "$PG" --name labflow
az postgres flexible-server show --resource-group "$RG" --name "$PG" &#92;
  --query "{ten:name, trangThai:state, phienBan:version, giuSaoLuu:backup.backupRetentionDays}" -o table</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>create</code> runs for a few minutes and prints JSON describing the server; the final table shows <code>ten</code> starting with <code>labflow-pg-</code>, <code>trangThai</code> equal to <code>Ready</code>, <code>phienBan</code> equal to <code>16</code>, <code>giuSaoLuu</code> equal to <code>7</code>. <strong>Done when:</strong> <code>az postgres flexible-server show</code> returns the server and <code>psql</code> connects from your machine (your IP is in the firewall rule the create command made).</p></div>
<p><strong>Steps 2–3 — create data, "delete by mistake", restore to a new server.</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 6.3 bước 2-3: tạo dữ liệu, ghi lại mốc UTC, "xoá nhầm", khôi phục về mốc ra server MỚI.
set -euo pipefail
RG=rg-labflow-db
PG="labflow-pg-&#36;{PG_SUFFIX:?}"
HOST="$PG.postgres.database.azure.com"
export PGSSLMODE=require
read -r -s -p "Mật khẩu admin: " PGPASSWORD; echo; export PGPASSWORD
PSQL=(psql -h "$HOST" -U labflowadmin -d labflow -v ON_ERROR_STOP=1)

"&#36;{PSQL[@]}" -c "create table if not exists thiet_bi(id serial primary key, ten text not null);" &#92;
             -c "insert into thiet_bi(ten) values ('oscilloscope'),('may-hon-chi'),('cam-bien-nhiet');" &#92;
             -c "select count(*) from thiet_bi;"
echo "Đợi 5 phút để nhật ký WAL kịp được lưu, rồi ghi mốc 'trước khi xoá':"
sleep 300
MOC=$(date -u +%Y-%m-%dT%H:%M:%SZ)
echo "MOC=$MOC"
echo "Đợi thêm 8 phút: mốc phải đủ cũ để Azure đã lưu WAL tới đó (restore sát hiện tại hay bị từ chối)"
sleep 480
"&#36;{PSQL[@]}" -c "drop table thiet_bi;"      # &lt;- sự cố giả định
echo "Đã xoá nhầm. Khôi phục về $MOC ra server mới:"
# Thử lại tối đa 3 lần, mỗi lần cách 2 phút (không để set -e dừng ngay khi mốc bị từ chối).
for lan in 1 2 3; do
  if az postgres flexible-server restore &#92;
    --resource-group "$RG" --name "$PG-sau-su-co" &#92;
    --source-server "$PG" --restore-time "$MOC"; then
    break
  fi
  [ "$lan" -eq 3 ] &amp;&amp; { echo "Restore vẫn bị từ chối; đợi thêm 10 phút rồi chạy lại đúng lệnh restore với MOC=$MOC (đừng lấy mốc sau lúc xoá bảng)."; exit 1; }
  echo "Restore chưa được (lần $lan); đợi 2 phút rồi thử lại..."; sleep 120
done</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>select count(*)</code> prints <code>3</code> before the drop; after <code>drop table</code> it prints <code>DROP TABLE</code>; <code>restore</code> runs a few minutes and creates a new server whose name ends in <code>-sau-su-co</code>. The script waits 5 minutes before recording <code>MOC</code> and 8 more before the drop, so at <code>restore</code> time the target is over 8 minutes old; if it is still refused (target too recent for the WAL stored), the script retries 3 times, 2 minutes apart. If all 3 fail, wait about 10 more minutes and rerun the same <code>az postgres flexible-server restore</code> command by hand with <strong>exactly the <code>MOC</code> value</strong> the script printed. Do not compute a fresh "5 minutes ago" target: by now that falls <em>after</em> the <code>drop table</code>, and the restored server would not have the table. <strong>Done when:</strong> <code>az postgres flexible-server list -g rg-labflow-db -o table</code> shows two servers.</p></div>
<p><strong>Step 4 — check the table on the new server, then bring just that table back to the original.</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 6.3 bước 4: kiểm bảng còn nguyên ở server MỚI; server gốc vẫn thiếu bảng.
set -euo pipefail
PG="labflow-pg-&#36;{PG_SUFFIX:?}"
export PGSSLMODE=require
read -r -s -p "Mật khẩu admin: " PGPASSWORD; echo; export PGPASSWORD
# luật firewall KHÔNG được chép sang server khôi phục: mở cho IP của bạn trước, không thì psql treo
# (CLI cũ: --name là tên server, --rule-name là tên luật; xem --help)
MY_IP=$(curl -s https://api.ipify.org)
az postgres flexible-server firewall-rule create --resource-group rg-labflow-db --server-name "$PG-sau-su-co" &#92;
  --name cho-ip-cua-toi --start-ip-address "$MY_IP" --end-ip-address "$MY_IP"
for S in "$PG" "$PG-sau-su-co"; do
  echo "== $S"
  psql -h "$S.postgres.database.azure.com" -U labflowadmin -d labflow -c "select count(*) from thiet_bi;" || true
done</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Sau PITR: lấy lại ĐÚNG bảng bị xoá từ server mới về server gốc (server gốc vẫn đang chạy).
set -euo pipefail
PG="labflow-pg-&#36;{PG_SUFFIX:?}"
export PGSSLMODE=require
read -r -s -p "Mật khẩu admin: " PGPASSWORD; echo; export PGPASSWORD
pg_dump -h "$PG-sau-su-co.postgres.database.azure.com" -U labflowadmin -d labflow -t thiet_bi &#92;
  | psql -h "$PG.postgres.database.azure.com" -U labflowadmin -d labflow -v ON_ERROR_STOP=1</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> on the original server <code>select count(*) from thiet_bi</code> fails with <code>relation "thiet_bi" does not exist</code>; on the <code>-sau-su-co</code> server it prints <code>3</code>; after <code>snip-chuyen-bang.sh</code> the original prints <code>3</code>. <strong>Done when:</strong> both servers count 3 rows. Notice the <code>firewall-rule create</code> command at the top of the script: the documentation says firewall rules are not copied to the restored server, so without it <code>psql</code> hangs and then times out.</p></div>
<p><strong>Step 5 (optional) — a server with only a private way in.</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 6.3 bước 5 (tuỳ chọn): máy chủ thứ hai chỉ có đường riêng (VNet integration) + private DNS zone nối với VNet.
set -euo pipefail
RG=rg-labflow-db
LOC=southeastasia
PG2="labflow-pg-rieng-&#36;{PG_SUFFIX:?}"
read -r -s -p "Mật khẩu admin: " PG_PASS; echo

az network vnet create --resource-group "$RG" --name vnet-labflow --location "$LOC" &#92;
  --address-prefixes 10.20.0.0/16 --subnet-name snet-db --subnet-prefixes 10.20.1.0/24
az network vnet subnet update --resource-group "$RG" --vnet-name vnet-labflow --name snet-db &#92;
  --delegations Microsoft.DBforPostgreSQL/flexibleServers
az network private-dns zone create --resource-group "$RG" --name labflow.private.postgres.database.azure.com
az network private-dns link vnet create --resource-group "$RG" &#92;
  --zone-name labflow.private.postgres.database.azure.com --name lien-ket-vnet-labflow &#92;
  --virtual-network vnet-labflow --registration-enabled false

az postgres flexible-server create --resource-group "$RG" --name "$PG2" --location "$LOC" &#92;
  --tier Burstable --sku-name Standard_B1ms --storage-size 32 --version 16 &#92;
  --admin-user labflowadmin --admin-password "$PG_PASS" &#92;
  --vnet vnet-labflow --subnet snet-db &#92;
  --private-dns-zone labflow.private.postgres.database.azure.com --yes
az postgres flexible-server db create --resource-group "$RG" --server-name "$PG2" --name labflow
az postgres flexible-server show --resource-group "$RG" --name "$PG2" &#92;
  --query "{ten:name, mang:network.publicNetworkAccess}" -o table</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the VNet, private DNS zone and link are created; the second server is created; the final table shows public network access is off. From your laptop, <code>psql</code> to this server does <em>not</em> connect — that is the point. <strong>Done when:</strong> a laptop outside the VNet cannot connect, while a machine inside the VNet (built in the chapter 3 lab or lesson 3.4) can.</p></div>
<p><strong>Step 6 — a delete lock and stopping the server when idle; final step — clean up.</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Hai lệnh bảo vệ tiền và dữ liệu: khoá chống xoá resource group, và dừng máy chủ lab khi không dùng.
set -euo pipefail
PG="labflow-pg-&#36;{PG_SUFFIX:?}"
az lock create --name khong-xoa --lock-type CanNotDelete --resource-group rg-labflow-db
az postgres flexible-server stop --resource-group rg-labflow-db --name "$PG"
# Trang tài liệu: máy chủ dừng tối đa 7 ngày rồi Azure tự khởi động lại
az postgres flexible-server start --resource-group rg-labflow-db --name "$PG"</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 6.3 bước cuối: xoá TOÀN BỘ resource group (một lệnh) rồi kiểm.
set -euo pipefail
az group delete --name rg-labflow-db --yes --no-wait
echo "Đợi vài phút rồi chạy: az group exists --name rg-labflow-db   # phải in false"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> if you attached the <code>CanNotDelete</code> lock, <code>az group delete</code> is refused until you remove the lock (<code>az lock delete --name khong-xoa --resource-group rg-labflow-db</code>) — by design. <strong>Done when:</strong> after a few minutes <code>az group exists --name rg-labflow-db</code> prints <code>false</code>.</p></div>

<h3>Lessons from incidents: backups that exist but cannot restore, and the bill for a forgotten server</h3>
<p><strong>GitLab.com, 31 Jan 2017</strong> (GitLab's official postmortem): while handling a replication problem an engineer deleted data on the primary database machine by mistake; GitLab.com was down for hours and permanently lost data changes from about the last six hours, because the usable snapshot was one an engineer had taken by hand roughly six hours earlier, and several other backup mechanisms did not work as assumed. The lesson that applies here: <em>"automatic backups are on"</em> is not <em>"we have restored one"</em>. Rehearse PITR as in steps 2–4 above and record how long it took (rehearsal details in lesson 7.4).</p>
<p><strong>Hypothetical scenario (not a real incident):</strong> you create a Flexible Server for a demo, forget to stop it, and go on holiday. The server keeps running and billing for the whole break. How to prevent it: a budget + alert per subscription (lesson 1.4), cost tags on the resource group, the <code>stop</code> command when idle (remember the seven-day limit before it restarts itself), and deleting the whole lab resource group right after the session.</p>

<h3>What if…?</h3>
<ul>
<li><strong>What if</strong> you raise backup retention to 35 days? You can go back further, but backup storage beyond the free allowance (equal to the provisioned disk) is billed per GB-month; check with arithmetic like the simulation above.</li>
<li><strong>What if</strong> the app cannot reach the private server but the password is certainly right? Check in order: does DNS give a private IP (<code>nslookup</code>), is the app inside/connected to the VNet, is the private DNS zone linked to the app's VNet, and only then the firewall and the password.</li>
<li><strong>What if</strong> you created a public server and want to make it private? The docs have a <code>migrate-network</code> command and their own rules; do not promise the customer "one command to change later" — read the page and try it in a lab first.</li>
<li><strong>What if</strong> the customer asks "what if the whole Azure region is lost?" Same-region PITR cannot save you. You need geo-redundant backup (chosen at creation, RPO up to an hour per the page) or a read replica in another region — and you must state the acceptable data loss to the customer.</li>
</ul>

<h3>How does cuongthai.com do this today, and when is this mechanism worth it?</h3>
<p>Today cuongthai.com runs PostgreSQL in Docker Compose on one VPS next to Next.js, Express and Redis; Docker images are built on your home machine and the VPS only pulls and swaps. It is cheap, you understand every part, and it is enough for a personal website. The price: the VPS is a single point of failure — the disk once filled up right during a deploy (18 Aug 2026, <code>no space left on device</code>; ↪ further reading <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-2-4-dia-io">OS 2.4 — Full disks and slow I/O</a>), and backup, restore and patching are scripts you write and remember to run (how to do it is in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-1-tao-sao-luu">Deploy VPS 10.1</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-15-3-lui-ban-sao-luu">15.3</a>).</p>
<p>When Flexible Server becomes worth it: when real users mean a few hours of downtime costs a contract; when several people operate the system and nobody wants to be "the only one who knows how to restore"; when a customer asks in writing about PITR, HA and private networking; when the team needs access logs, Entra ID and compliance policy. When a VPS + scripts is still enough: you operate alone, losing a few hours of data is acceptable, and the monthly budget is counted coin by coin. One caution if you move <em>only</em> the database to Azure and leave the app elsewhere: every query crosses the public internet — slower, and it forces you to open a way into the database, exactly what this lesson advises avoiding.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Private networking is the default</strong> for production databases: VNet integration or a private endpoint, and Azure Policy blocks creating servers with public access.</li>
<li><strong>Backup settings live in infrastructure code</strong> (Bicep/Terraform): retention, geo-redundancy, HA — changed by a reviewed pull request, not by clicking in the portal.</li>
<li><strong>Tags</strong> for owner, environment and cost on every resource; the production resource group carries a <code>CanNotDelete</code> lock.</li>
<li><strong>Identity</strong>: the app uses a managed identity/Entra instead of a shared password (turn on Entra, create a role for the identity, the app uses a short-lived token as the password — see "Passwordless" above); permissions are granted to groups, not individuals; remaining secrets live in Key Vault.</li>
<li><strong>Restore rehearsals on a schedule</strong>, with the real time written down; the result is evidence when the customer audits.</li>
<li><strong>Intern, first week:</strong> you are usually given Reader or Contributor on one of the customer's resource groups. First task: read the existing server configuration, write a table "network mode / backup retention / HA / geo-redundant" and ask your mentor which items deviate from the project standard. Every change is linked to a work item (Boards, chapter 8) because outsourcing customers often demand traceability.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>1. (Intern/fresher) What does "managed database" mean — what does Azure do and what is still yours?</strong><br>Model answer: Azure runs the server and operating system, patches, takes automatic backups, and (if enabled) keeps a standby. I still own the schema, queries and indexes, user permissions, the network mode, the backup retention and <em>whether a restore has been tried</em>. Follow-up: "So if a table is dropped by mistake, does Azure rescue it?" — Not automatically; I must restore to a moment before the drop. Common mistake: saying "it is managed, so I need not think about backups".</p>
<p><strong>2. (Intern → 1–2 years) A developer runs <code>DROP TABLE</code> by mistake at 14:03. What do you do?</strong><br>Model answer: pick a UTC time just before 14:03, run <code>az postgres flexible-server restore</code> with <code>--source-server</code> and <code>--restore-time</code>, producing a <em>new</em> server; check the table there, then either switch the application to the new server or <code>pg_dump</code> just that table back into the original. Follow-up: "Why not overwrite the old server?" — because a restore creates a new server, keeping the current one intact for comparison and not destroying more data. Common mistakes: forgetting to change the connection string, choosing a local time instead of UTC, or choosing a time too close to now.</p>
<p><strong>3. (1–2 years) A web app inside the VNet cannot connect to a Flexible Server using VNet integration. What do you check?</strong><br>Model answer: DNS first — does the server name resolve to a private IP; is the private DNS zone (ending <code>postgres.database.azure.com</code>) linked to the app's VNet; is the app actually inside/integrated with the right VNet; only then network rules and the password. Follow-up: "How does that differ from a private endpoint?" — a private endpoint adds a private network interface to a server in public-access mode, using the zone <code>privatelink.postgres.database.azure.com</code>; VNet integration puts the whole server in a delegated subnet. Common mistake: resetting the password for hours when the fault is DNS.</p>
<p><strong>4. (3+ years) The customer needs the database to survive the loss of an availability zone, and a plan for losing a whole region. How do you design it?</strong><br>Model answer: zone-redundant HA (standby in another zone, synchronous replication) for a zone loss; geo-redundant backup chosen at creation (or a read replica in another region — check the support level) for a region loss, stating that the RPO of a geo restore can be about an hour per the docs; PITR for human error; rehearse each scenario and keep a runbook. Follow-up: "Does HA replace backups?" — No, HA replicates the accidental delete too. Common mistake: merging HA, backup and DR into one thing.</p>
<p><strong>Bonus.</strong> "When do you choose Azure SQL instead of PostgreSQL?" — when the application speaks T-SQL/SQL Server (typically a customer's .NET project in a Microsoft shop) or the customer has an existing SQL Server to move to the cloud (Managed Instance); for PostgreSQL code it is Flexible Server.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Rerun the four simulations/programs in the lesson folder (<code>02-pitr-sim.mjs</code>, <code>03-mang-sim.mjs</code>, <code>04-sao-luu-dung-luong-sim.mjs</code>, <code>05-database-url.mjs</code>): <code>node file-name</code>.</li>
<li>In <code>04-sao-luu-dung-luong-sim.mjs</code> put in the disk size and backup size of a project you know; write down how many GB are billed in both modes (local and geo-redundant).</li>
<li>In <code>02-pitr-sim.mjs</code> change <code>giuNgay</code> to 14 and rerun: the target <code>2026-12-01T10:00:00</code> is now accepted — say which snapshot is used and how many minutes of WAL are replayed; then try <code>2026-12-01T08:00:00</code> and explain why it is still refused.</li>
<li>Do lab steps 1–4 on your Azure account, finishing with the cleanup script <code>lab-5-don.sh</code>.</li>
</ol><p><strong>Done when:</strong> you can say aloud "why does restore produce a new server, and what must the app change?", <code>az group exists --name rg-labflow-db</code> prints <code>false</code>, and you can explain why a peered machine in another VNet may still not resolve a private IP.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Managed database</span><span class="v">A database whose provider runs the server, patching and backups; you own the data and queries.</span></div>
<div class="kv"><span class="k">Flexible Server</span><span class="v">The current deployment form of Azure Database for PostgreSQL: one Azure-managed PostgreSQL server.</span></div>
<div class="kv"><span class="k">Point-in-time restore (PITR)</span><span class="v">Rewinding a database to a moment inside the retention window using snapshots + the WAL log; on Azure it always produces a new server.</span></div>
<div class="kv"><span class="k">WAL (write-ahead log)</span><span class="v">The log of every PostgreSQL change; the basis of PITR and replication.</span></div>
<div class="kv"><span class="k">VNet integration</span><span class="v">Placing a Flexible Server in a delegated subnet; no public endpoint.</span></div>
<div class="kv"><span class="k">Private endpoint</span><span class="v">A network interface with a private IP in your VNet that points to a PaaS service.</span></div>
<div class="kv"><span class="k">Delegated subnet</span><span class="v">A subnet reserved for one Azure service (here Microsoft.DBforPostgreSQL/flexibleServers).</span></div>
<div class="kv"><span class="k">Private DNS zone</span><span class="v">Name → private IP records that resolve only from VNets linked to the zone.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A managed database hands the machine, patching and automatic backups to Azure; the network mode, retention and rehearsing a restore remain yours.</li>
<li>PostgreSQL code ⇒ Flexible Server; T-SQL/SQL Server code ⇒ Azure SQL (Database, Managed Instance or SQL Server on a VM).</li>
<li>Backups are kept 7 days by default, 35 at most; point-in-time restore ALWAYS produces a new server; geo-redundant backup is chosen only at creation.</li>
<li>Three network modes: public + allowed IPs, VNet integration, private endpoint — choose carefully before creating because changing later is very limited.</li>
<li>Private connectivity faults are usually DNS: check that the name resolves to a private IP before suspecting the password; passwords with special characters must be percent-encoded in the URL.</li>
<li>Clean up with one resource-group delete; put a delete lock on production.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/postgresql/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Azure Database for PostgreSQL — documentation</span><span class="lc-sub">The entry point for Flexible Server: overview, networking, backup, supported versions.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/postgresql/backup-restore/concepts-backup-restore" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Backup and restore in Flexible Server</span><span class="lc-sub">Retention, snapshot + WAL, geo-redundant backup, the storage formula.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/concepts-networking-private-link" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Networking: private endpoint and VNet integration</span><span class="lc-sub">Choosing a network mode, DNS zones, limits after deployment.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/databases" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">AWS ↔ Azure: databases</span><span class="lc-sub">The official comparison for RDS, Aurora, DynamoDB, ElastiCache.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-sql/database/automated-backups-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Azure SQL Database — automated backups</span><span class="lc-sub">PITR 1–35 days, long-term retention up to 10 years, backup storage kinds.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/postgres/flexible-server" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">az postgres flexible-server</span><span class="lc-sub">Every Azure CLI command and parameter for Flexible Server (create, restore, replica…).</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab postmortem, 31 Jan 2017</span><span class="lc-sub">The lesson "a backup only counts once you have rehearsed the restore".</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.3 · CSDL managed</span>
<h2>Giao CSDL cho Azure trông coi: Flexible Server, sao lưu về đúng một thời điểm, và đường kết nối riêng</h2>
<p class="lead">Bài này trả lời câu hỏi: nếu LabFlow không còn để PostgreSQL trong một container trên VPS mà thuê một CSDL <strong>managed</strong> (Azure lo máy, vá lỗi, sao lưu), thì bạn dựng nó thế nào, lấy lại dữ liệu khi lỡ tay xoá bảng ra sao, và làm sao để CSDL không hề có cổng nào mở ra internet? Học xong bạn tạo được <strong>Azure Database for PostgreSQL – Flexible Server</strong>, khôi phục về một mốc thời gian (point-in-time restore — PITR), chọn đúng một trong ba kiểu mạng, nối Node/Prisma vào đúng cách, và biết chỗ nào Azure SQL khác.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-1-rds">Cloud AWS 6.1 — RDS cho PostgreSQL</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-2-van-hanh-rds">Cloud AWS 6.2 — Sao lưu, Multi-AZ và bản đọc</a>: CSDL managed là gì (nhà cung cấp lo máy chủ, bản vá, sao lưu tự động; bạn vẫn lo lược đồ, truy vấn, quyền), sao lưu tự động có thời gian giữ, Multi-AZ là máy dự phòng chờ sẵn, bản đọc (read replica) chia tải đọc. Còn <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2 — WAL và khôi phục theo thời điểm</a> dạy nhật ký WAL và cách PITR hoạt động bên trong PostgreSQL. Bài này KHÔNG dạy lại những khái niệm đó: nó chỉ chỉ ra Azure đặt tên, mặc định và giới hạn khác chỗ nào.</p></div>

<p>Trong khoá này: cần trước là tài khoản + ngân sách ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>, resource group ở <a href="/courses/azure-devops/learn?lessonSlug=azd-1-2-phan-cap">bài 1.2</a>, và mạng riêng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">bài 3.2</a> (private endpoint, private DNS). Bài ngay sau, <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">6.4 — Key Vault</a>, sẽ lo chuyện cất mật khẩu CSDL; bài <a href="/courses/azure-devops/learn?lessonSlug=azd-7-4-backup-dr">7.4 — Azure Backup và Site Recovery</a> sẽ dạy diễn tập khôi phục sâu hơn. Ở bài này mật khẩu admin tạm gõ vào terminal khi chạy lab — đúng cho lab, sai cho công việc thật.</p>

<h3>Tuần đầu thực tập: "CSDL của khách nằm ở đâu, ai vào được, xoá nhầm thì sao?" (tình huống giả định)</h3>
<p>Giả sử bạn là intern DevOps trong dự án outsourcing. Khách hàng gửi bảng câu hỏi bảo mật: <em>"CSDL production có địa chỉ công cộng không? Bản sao lưu giữ bao lâu? Nếu lập trình viên chạy nhầm <code>DROP TABLE</code> lúc 14:03 thì lấy lại dữ liệu của 14:02 được không?"</em> Mentor mở cổng Azure, chỉ vào một Flexible Server và nói: "em đọc cấu hình, trả lời ba câu này."</p>
<p>Nếu chỉ nghe "managed" mà tưởng Azure tự lo hết, bạn sẽ trả lời sai. Azure lo máy, vá hệ điều hành, sao lưu tự động; <em>bạn</em> vẫn phải quyết kiểu mạng, thời gian giữ sao lưu, và có <em>thật sự thử</em> khôi phục hay chưa. Bản đồ bài:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đối chiếu RDS ↔ Azure và chọn loại CSDL</div><div class="lz-nsub">PostgreSQL Flexible Server hay Azure SQL — Cường thuộc nhóm nào</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Flexible Server từ trong ra ngoài</div><div class="lz-nsub">Cỡ máy (tier), ổ đĩa, phiên bản, HA, PgBouncer, tham số, xác thực</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sao lưu và khôi phục theo thời điểm</div><div class="lz-nsub">7–35 ngày, khôi phục LUÔN ra server mới, sao lưu geo chỉ chọn lúc tạo</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kết nối riêng</div><div class="lz-nsub">Public + IP cho phép · VNet integration · private endpoint, và vì sao lỗi hay nằm ở DNS</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Nối ứng dụng Node/Prisma</div><div class="lz-nsub">Chuỗi kết nối, mã hoá mật khẩu, TLS, PgBouncer</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Azure SQL nhìn nhanh</div><div class="lz-nsub">Khi khách hàng hệ Microsoft bắt dùng SQL Server</div></div></div>
</div>

<h3>Bảng đối chiếu AWS ↔ Azure cho bài này</h3>
<p>Nguồn: trang chính thức <a href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/databases" target="_blank" rel="noopener">AWS to Azure — databases</a> (đọc ngày 09/12/2026; trang ghi cập nhật 09/10/2026). Cột "khác chỗ nào" là phần bài này dạy.</p>
<table>
<thead><tr><th>Việc</th><th>AWS (bạn đã biết)</th><th>Azure (bài này)</th><th>Khác chỗ nào</th></tr></thead>
<tbody>
<tr><td>CSDL quan hệ managed</td><td>Amazon RDS</td><td>Azure Database for PostgreSQL (và MySQL) · Azure SQL Database</td><td>Azure tách thành <em>sản phẩm theo engine</em>: PostgreSQL có sản phẩm riêng, SQL Server có Azure SQL riêng</td></tr>
<tr><td>Serverless tự tạm dừng</td><td>Aurora Serverless</td><td>Azure SQL Database serverless (và SQL Database trong Microsoft Fabric)</td><td>Azure SQL serverless tự tạm dừng khi rảnh; với Flexible Server bài này chỉ dạy dừng tay (<code>stop</code>)</td></tr>
<tr><td>Aurora kiểu PostgreSQL</td><td>Aurora PostgreSQL</td><td>Trang đối chiếu ghi Azure HorizonDB (bản xem trước — preview)</td><td>Preview ⇒ chưa nên hứa với khách; bài này không dạy</td></tr>
<tr><td>Key-value / NoSQL</td><td>DynamoDB</td><td>Azure Cosmos DB for NoSQL</td><td>Ngoài phạm vi bài</td></tr>
<tr><td>Cache</td><td>ElastiCache</td><td>Azure Managed Redis</td><td>cuongthai.com đang dùng Redis — đây là chỗ nó nằm trên Azure</td></tr>
<tr><td>Đặt CSDL vào mạng riêng</td><td>DB subnet group + security group</td><td>Subnet "ủy quyền" (delegated) cho Flexible Server, hoặc private endpoint</td><td>Azure có <em>hai</em> cách vào mạng riêng và chọn lúc tạo; xem mục "Kết nối riêng"</td></tr>
<tr><td>Cấu hình engine</td><td>Parameter group</td><td>Server parameters (<code>az postgres flexible-server parameter</code>)</td><td>Cùng ý: chỉnh tham số PostgreSQL không cần SSH</td></tr>
<tr><td>Máy dự phòng</td><td>Multi-AZ</td><td>High availability: zone-redundant hoặc same-zone</td><td>Cùng ý; tên và tuỳ chọn khác</td></tr>
<tr><td>Đăng nhập không mật khẩu</td><td>IAM database authentication</td><td>Microsoft Entra authentication</td><td>Danh tính từ Entra ID (bài 2.1/2.3) thay vì IAM</td></tr>
</tbody></table>
<p>Điểm khác lớn nhất nằm ở <em>cách nghĩ về mạng</em>: trên AWS bạn quen "RDS nằm trong VPC, bảo vệ bằng security group". Trên Azure, bạn phải <em>chọn</em> giữa public access, VNet integration và private endpoint — và có kiểu không đổi sau khi tạo. Lỗi ở bước chọn này tốn nhiều giờ nhất.</p>

<h3>Chọn loại: PostgreSQL Flexible Server hay Azure SQL?</h3>
<p>"Azure SQL" nghe giống "SQL nói chung" nhưng thực ra là <strong>họ sản phẩm SQL Server</strong> chạy trên Azure. Quy ước dễ nhớ: nếu code của bạn nói bằng cú pháp PostgreSQL thì dùng Flexible Server; nếu là T-SQL/SQL Server (thường là dự án .NET của khách hệ Microsoft) thì dùng Azure SQL.</p>
<table>
<thead><tr><th>Sản phẩm</th><th>Là gì</th><th>Hợp khi</th></tr></thead>
<tbody>
<tr><td><strong>Azure Database for PostgreSQL – Flexible Server</strong></td><td>PostgreSQL thật, Azure quản lý</td><td>Ứng dụng Node/Prisma/Spring dùng PostgreSQL — cái bạn đang có</td></tr>
<tr><td><strong>Azure SQL Database</strong></td><td>Một CSDL SQL Server (single database) hoặc nhóm chia tài nguyên (elastic pool); có tuỳ chọn Hyperscale và serverless</td><td>Dự án SQL Server mới, muốn khỏi quản lý instance</td></tr>
<tr><td><strong>Azure SQL Managed Instance</strong></td><td>Gần cả một instance SQL Server</td><td>Chuyển hệ thống SQL Server cũ lên cloud ít phải sửa</td></tr>
<tr><td><strong>SQL Server trên Azure VM</strong></td><td>Bạn tự cài SQL Server trên máy ảo (IaaS)</td><td>Cần toàn quyền hệ điều hành; bạn tự lo vá lỗi và sao lưu</td></tr>
</tbody></table>
<p>(Phân loại bốn kiểu theo trang <em>What is Azure SQL?</em> của Microsoft Learn, đọc 09/12/2026.) Liên tưởng đời thường: Flexible Server là <em>thuê phòng khách sạn đã dọn sẵn</em> — bạn chỉ mang đồ đạc (dữ liệu) vào; SQL Server trên VM là <em>thuê nền đất trống tự xây</em>. Với Cường: Node + Prisma + PostgreSQL ⇒ Flexible Server là trục của bài; phần Azure SQL chỉ nhìn nhanh ở mục sau để khi khách nói "chúng tôi dùng SQL Server" bạn không đứng hình. (Prisma hỗ trợ cả SQL Server, nên đổi engine là chuyện của lược đồ và câu lệnh, không phải chuyện bài này.)</p>

<h3>Flexible Server từ trong ra ngoài</h3>
<p>Nhìn Flexible Server như năm lớp xếp chồng; lớp nào bạn chọn lúc tạo, lớp nào đổi sau được:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mạng</span><span class="lz-v">Public + IP cho phép, hoặc VNet integration (subnet ủy quyền), hoặc private endpoint — chọn LÚC TẠO, đổi sau rất hạn chế</span></div>
<div class="lz-layer"><span class="lz-k">Danh tính</span><span class="lz-v">Mật khẩu PostgreSQL và/hoặc Microsoft Entra (các cờ <code>--password-auth</code>, <code>--microsoft-entra-auth</code>)</span></div>
<div class="lz-layer"><span class="lz-k">Engine PostgreSQL</span><span class="lz-v">Phiên bản chính (16, 17, 18…), tham số server, tiện ích mở rộng (extension), PgBouncer tích hợp</span></div>
<div class="lz-layer"><span class="lz-k">Tính toán và ổ đĩa</span><span class="lz-v">Tier Burstable / General Purpose / Memory Optimized, cỡ máy (SKU), dung lượng ổ</span></div>
<div class="lz-layer"><span class="lz-k">Độ bền</span><span class="lz-v">Sao lưu tự động (7–35 ngày), HA tuỳ chọn, bản đọc</span></div>
</div>
<div class="kv-grid">
<div class="kv"><span class="k">Compute tier (bậc tính toán)</span><span class="v">Ba bậc theo trang overview: Burstable (rẻ, CPU "vọt" theo nhu cầu, hợp lab/dev), General Purpose (cân bằng), Memory Optimized (nhiều RAM cho truy vấn nặng). Lab dùng Burstable <code>Standard_B1ms</code>.</span></div>
<div class="kv"><span class="k">High availability (HA — sẵn sàng cao)</span><span class="v">Một máy dự phòng "ấm" ở availability zone khác cùng vùng, nhân bản đồng bộ ⇒ trang overview nói không mất dữ liệu khi chuyển; còn có kiểu cùng zone. Tính thêm tiền vì thêm máy.</span></div>
<div class="kv"><span class="k">PgBouncer tích hợp</span><span class="v">Bộ gom kết nối có sẵn, vào qua <em>cùng hostname, cổng 6432</em> (trang PgBouncer); <strong>chỉ có ở General Purpose và Memory Optimized, không có ở Burstable</strong> — nên server Burstable B1ms của lab không dùng được. ↪ Vì sao cần pool: <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-2-pool-pgbouncer">PostgreSQL 14.2</a>.</span></div>
<div class="kv"><span class="k">Server parameter (tham số máy chủ)</span><span class="v">Chỉnh <code>max_connections</code>… không cần SSH: <code>az postgres flexible-server parameter set</code>. Có tham số cần khởi động lại.</span></div>
<div class="kv"><span class="k">Stop / start</span><span class="v">Dừng máy chủ để đỡ tiền tính toán; trang tài liệu: máy chủ dừng tối đa 7 ngày rồi Azure tự khởi động lại — đừng tưởng "dừng" là vĩnh viễn.</span></div>
</div>
<p>Phiên bản PostgreSQL được hỗ trợ thay đổi liên tục (trang <em>supported versions</em> ngày 07/12/2026 liệt kê 18 là bản chính hiện hành, 19 còn preview ở vài vùng, và 11–13 chỉ ở diện Extended Support). Vì vậy bài lab ghim <code>--version 16</code> và bạn nên kiểm trang đó trước khi tạo server thật. Quy tắc chọn: dùng đúng major version đang chạy ở máy bạn để Prisma/migration cư xử y hệt.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tên máy chủ gõ xong là xong".</strong> Tên Flexible Server nằm trong tên miền <code>&lt;tên&gt;.postgres.database.azure.com</code> nên phải duy nhất toàn cầu, và tên quản trị (<code>--admin-user</code>) <em>đặt rồi không đổi được</em> (trang CLI ghi "Once set, it cannot be changed"). Đừng đặt <code>admin</code>/<code>postgres</code> cho tiện rồi để app dùng luôn tài khoản đó: tạo một role riêng quyền tối thiểu cho ứng dụng (↪ <a href="/courses/postgresql/learn?lessonSlug=postgresql-moc-14">PostgreSQL mốc 14</a>).</p></div>

<h3>Sao lưu và khôi phục theo thời điểm (PITR)</h3>
<p>Liên tưởng: sao lưu giống <em>chụp ảnh cả căn phòng mỗi đêm</em>, còn nhật ký WAL giống <em>camera ghi từng thay đổi trong ngày</em>. Muốn quay về 14:02, bạn lấy tấm ảnh gần nhất trước 14:02 rồi "tua" camera tới đúng 14:02. Theo trang <em>backup and restore</em> của Microsoft (cập nhật 17/11/2026):</p>
<ul>
<li>Sao lưu tự động có sẵn, không cần bật. Thời gian giữ mặc định <strong>7 ngày</strong>, tăng được tới tối đa <strong>35 ngày</strong> (<code>--backup-retention</code>).</li>
<li>Cơ chế: snapshot dữ liệu (bản đầu là đầy đủ, các bản hằng ngày sau là vi sai) cộng với nhật ký WAL được lưu khi sẵn sàng. Trang nói mục tiêu mất tối đa khoảng năm phút dữ liệu (RPO) khi khôi phục.</li>
<li><strong>Khôi phục LUÔN tạo một server MỚI</strong> với tên bạn đặt, không ghi đè server cũ, và ở cùng vùng. Đây là điểm khiến người mới hay hiểu nhầm.</li>
<li>Sao lưu geo-redundant (bản sao ở vùng cặp) <strong>chỉ chọn được lúc tạo server</strong>; khôi phục từ nó có thể mất tới một giờ dữ liệu (RPO), và trang ghi PITR của bản sao geo hiện chưa có.</li>
<li>Dung lượng sao lưu bằng tới 100% dung lượng ổ đã cấp thì không tính tiền thêm; vượt thì tính theo GB-tháng. Với geo-redundant, trang đưa công thức <code>((2 × cỡ sao lưu cục bộ) − dung lượng ổ) × giá GB/tháng</code>.</li>
<li>Bậc Burstable không hỗ trợ sao lưu theo yêu cầu (on-demand backup). Giữ lâu hơn 35 ngày: dùng long-term retention qua Azure Backup (tới 10 năm, sẽ gặp ở <a href="/courses/azure-devops/learn?lessonSlug=azd-7-4-backup-dr">bài 7.4</a>).</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Phát hiện</span><span class="lz-d">14:20 mới biết bảng bị xoá lúc 14:03:10. Đừng sửa gì thêm trên server đó.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chọn mốc</span><span class="lz-d">Mốc UTC TRƯỚC lệnh xoá, ví dụ 14:03:00Z; phải nằm trong thời gian giữ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Restore ra server mới</span><span class="lz-d"><code>az postgres flexible-server restore</code> với <code>--restore-time</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm bảng</span><span class="lz-d">Nối vào server mới, đếm dòng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Đưa dữ liệu về</span><span class="lz-d">Hoặc trỏ app sang server mới, hoặc <code>pg_dump</code> riêng bảng đó đổ về server gốc.</span></div>
</div>
<p>Dưới đây là <strong>mô phỏng Node</strong> đọc đúng các quy tắc ở trên (giờ giấc là giả định của bài). Mô phỏng giữ: snapshot gần nhất trước mốc + phát lại WAL, kết quả là server mới, mốc phải nằm trong thời gian giữ. Mô phỏng <em>bỏ qua</em>: thời gian chạy thật, dung lượng, giá. Nó không phải output của Azure.</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/postgresql/backup-restore/concepts-backup-restore
// Giữ: bản đầy đủ đầu tiên sau khi tạo server, rồi snapshot vi sai mỗi ngày; nhật ký WAL được lưu liên tục;
// khôi phục = lấy snapshot gần nhất TRƯỚC mốc rồi phát lại WAL tới mốc; kết quả LUÔN là server MỚI (không ghi đè server nguồn);
// mốc phải nằm trong thời gian giữ (mặc định 7 ngày, tối đa 35).
// BỎ QUA: thời gian chạy thật, dung lượng, giá, kích thước đoạn WAL. Mốc giờ dưới đây là GIẢ ĐỊNH của bài.
console.log('MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/postgresql/backup-restore/concepts-backup-restore');
const T = (s) =&gt; new Date(s + 'Z');
const fmt = (d) =&gt; d.toISOString().replace('.000Z', 'Z');
const server = { ten: 'labflow-pg', taoLuc: T('2026-12-01T09:00:00'), giuNgay: 7 };
const bay = T('2026-12-09T14:20:00'); // lúc phát hiện sự cố = "bây giờ"
const wal = T('2026-12-09T14:18:00'); // đoạn WAL cuối đã lưu (giả định: trễ vài phút so với bây giờ)
// snapshot: bản đầy đủ đầu tiên lúc tạo, sau đó mỗi ngày 02:00 UTC (giả định giờ)
const snaps = [{ luc: server.taoLuc, loai: 'đầy đủ' }];
for (let d = T('2026-12-02T02:00:00'); d &lt;= bay; d = new Date(d.getTime() + 864e5)) snaps.push({ luc: d, loai: 'vi sai' });
console.log(&#96;&#92;nServer &#36;{server.ten} tạo &#36;{fmt(server.taoLuc)}, giữ &#36;{server.giuNgay} ngày. "Bây giờ" = &#36;{fmt(bay)}; WAL mới nhất đã lưu = &#36;{fmt(wal)}&#96;);
console.log('Snapshot:', snaps.map((s) =&gt; fmt(s.luc).slice(5, 16) + ' ' + s.loai).join(' | '));
const dau = new Date(bay.getTime() - server.giuNgay * 864e5);
console.log(&#96;Cửa sổ khôi phục hợp lệ: &#36;{fmt(dau)} → &#36;{fmt(wal)}&#96;);
function khoiPhuc(mocStr, tenMoi) {
  const m = T(mocStr);
  console.log(&#96;&#92;n$ restore --source-server &#36;{server.ten} --name &#36;{tenMoi} --restore-time &#36;{mocStr}Z&#96;);
  if (m &lt; dau) return console.log('  ✗ mốc cũ hơn thời gian giữ → bản sao lưu đã bị xoá, KHÔNG khôi phục được');
  if (m &gt; wal) return console.log('  ✗ mốc mới hơn WAL đã lưu → chưa có dữ liệu tới mốc đó (đợi WAL tiếp theo được lưu)');
  const s = [...snaps].filter((x) =&gt; x.luc &lt;= m).pop();
  if (!s) return console.log('  ✗ mốc trước cả lúc server được tạo → không có snapshot nào để bắt đầu');
  const phut = Math.round((m - s.luc) / 6e4);
  console.log(&#96;  ✓ lấy snapshot &#36;{s.loai} lúc &#36;{fmt(s.luc)}, phát lại WAL &#36;{phut} phút tới &#36;{fmt(m)}&#96;);
  console.log(&#96;  → tạo server MỚI "&#36;{tenMoi}"; server "&#36;{server.ten}" vẫn nguyên (kể cả bảng đã bị xoá nhầm)&#96;);
}
console.log('&#92;nSự cố giả định: 14:03:10 một lệnh DROP TABLE nhầm; 14:20 mới phát hiện.');
khoiPhuc('2026-12-09T14:03:00', 'labflow-pg-sau-su-co');   // trước lệnh xoá → đúng
khoiPhuc('2026-12-09T14:19:00', 'labflow-pg-sai');           // mới hơn WAL đã lưu
khoiPhuc('2026-12-01T10:00:00', 'labflow-pg-qua-cu');        // cũ hơn 7 ngày</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/postgresql/backup-restore/concepts-backup-restore

Server labflow-pg tạo 2026-12-01T09:00:00Z, giữ 7 ngày. "Bây giờ" = 2026-12-09T14:20:00Z; WAL mới nhất đã lưu = 2026-12-09T14:18:00Z
Snapshot: 12-01T09:00 đầy đủ | 12-02T02:00 vi sai | 12-03T02:00 vi sai | 12-04T02:00 vi sai | 12-05T02:00 vi sai | 12-06T02:00 vi sai | 12-07T02:00 vi sai | 12-08T02:00 vi sai | 12-09T02:00 vi sai
Cửa sổ khôi phục hợp lệ: 2026-12-02T14:20:00Z → 2026-12-09T14:18:00Z

Sự cố giả định: 14:03:10 một lệnh DROP TABLE nhầm; 14:20 mới phát hiện.

$ restore --source-server labflow-pg --name labflow-pg-sau-su-co --restore-time 2026-12-09T14:03:00Z
  ✓ lấy snapshot vi sai lúc 2026-12-09T02:00:00Z, phát lại WAL 723 phút tới 2026-12-09T14:03:00Z
  → tạo server MỚI "labflow-pg-sau-su-co"; server "labflow-pg" vẫn nguyên (kể cả bảng đã bị xoá nhầm)

$ restore --source-server labflow-pg --name labflow-pg-sai --restore-time 2026-12-09T14:19:00Z
  ✗ mốc mới hơn WAL đã lưu → chưa có dữ liệu tới mốc đó (đợi WAL tiếp theo được lưu)

$ restore --source-server labflow-pg --name labflow-pg-qua-cu --restore-time 2026-12-01T10:00:00Z
  ✗ mốc cũ hơn thời gian giữ → bản sao lưu đã bị xoá, KHÔNG khôi phục được</div>
<p>Nhìn dòng thứ hai của kết quả: mốc 14:19 bị từ chối vì <em>WAL mới nhất chưa tới đó</em> — trong thực tế bạn chọn một mốc lùi lại vài phút so với "bây giờ". Còn dòng thứ ba: mốc cũ hơn 7 ngày thì bản sao lưu đã hết hạn, không cách nào lấy lại.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "restore xong là app tự chạy lại".</strong> Server mới có <em>tên mới</em> (tức hostname mới), nên chuỗi kết nối trong app/Key Vault vẫn trỏ server cũ. Mạng, danh tính và quyền ở server mới cần kiểm lại — đừng đoán cái gì được mang theo; đọc trang <em>restore</em> và thử. Cách nhẹ nhất khi chỉ mất một bảng: <code>pg_dump -t</code> riêng bảng đó từ server mới đổ về server gốc (ví dụ <code>snip-chuyen-bang.sh</code> ở dưới; ↪ <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">PostgreSQL 15.1 — pg_dump</a>).</p></div>
<div class="callout warn"><p><strong>Xoá cả server thì sao?</strong> Trang backup có hai câu <em>nghe trái nhau</em>: một ghi chú nói bạn có thể khôi phục server đã xoá (theo hướng dẫn "restore a deleted server"), phần hỏi đáp lại nói xoá server thì bản sao lưu của nó bị xoá theo và không lấy lại được. Bài này không dám khẳng định bên nào đúng trong trường hợp của bạn. Cách an toàn không cần đoán: gắn <em>khoá xoá</em> (resource lock <code>CanNotDelete</code>) lên resource group production và đã từng diễn tập khôi phục. Lệnh có trong <code>snip-khoa-tien.sh</code>.</p></div>
<p>Một mô phỏng nữa, về <em>tiền</em> của sao lưu (số GB do bài giả định — bạn thế số của mình vào; bài không chép giá vì giá đổi theo vùng và thời gian):</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/postgresql/backup-restore/concepts-backup-restore

LabFlow nhỏ: ổ 32 GB, dữ liệu sao lưu cục bộ 20 GB
  sao lưu cục bộ  : miễn phí tới 32 GB → tính tiền 0 GB-tháng
  geo-redundant   : (2 × 20 − 32) = 8 GB-tháng tính tiền (theo công thức trên trang)

LabFlow có log IoT nhiều: ổ 128 GB, dữ liệu sao lưu cục bộ 150 GB
  sao lưu cục bộ  : miễn phí tới 128 GB → tính tiền 22 GB-tháng
  geo-redundant   : (2 × 150 − 128) = 172 GB-tháng tính tiền (theo công thức trên trang)

Khách hàng lớn: ổ 512 GB, dữ liệu sao lưu cục bộ 900 GB</div>

<h3>Kết nối riêng: ba cách vào một CSDL</h3>
<p>Liên tưởng: CSDL là một phòng hồ sơ. <strong>Public + IP cho phép</strong> = phòng có cửa ra phố, bảo vệ chỉ cho vài người có tên trong danh sách. <strong>VNet integration</strong> = phòng nằm <em>bên trong</em> toà nhà công ty, không có cửa ra phố; ai ở trong toà nhà mới tới được. <strong>Private endpoint</strong> = vẫn là phòng có cửa ra phố, nhưng bạn xây thêm một <em>cửa nội bộ</em> có biển số riêng trong toà nhà của mình. Theo các trang networking của Flexible Server (cập nhật 09/2026 và 11/2026), bạn phải chọn một trong: <em>private access (VNet integration)</em>, hoặc <em>public access (allowed IP addresses) kèm private endpoint</em>.</p>
<table>
<thead><tr><th>Kiểu</th><th>Có địa chỉ công cộng?</th><th>Điều kiện cần</th><th>Giới hạn quan trọng (theo tài liệu)</th></tr></thead>
<tbody>
<tr><td>Public + IP cho phép</td><td>Có, lọc bằng firewall rule</td><td>Danh sách IP (<code>--public-access</code>)</td><td>IP nhà/quán cà phê đổi liên tục ⇒ hay phải sửa luật. Không hợp production nhạy cảm</td></tr>
<tr><td>VNet integration</td><td>Không có endpoint công cộng</td><td>Subnet <em>ủy quyền</em> cho <code>Microsoft.DBforPostgreSQL/flexibleServers</code> (nhỏ nhất /28, chỉ dịch vụ này được dùng) + private DNS zone có tên kết thúc <code>postgres.database.azure.com</code></td><td>Sau khi đã triển khai, <strong>không chuyển</strong> sang VNet/subnet khác và <strong>không mở rộng</strong> subnet</td></tr>
<tr><td>Private endpoint</td><td>Server ở chế độ public access, thêm một giao diện mạng riêng (IP riêng)</td><td>Chế độ mạng không dùng VNet integration; DNS zone khuyến nghị <code>privatelink.postgres.database.azure.com</code></td><td>Server đang dùng VNet integration phải đổi cấu hình mạng trước khi thêm private endpoint (CLI có <code>migrate-network</code>)</td></tr>
</tbody></table>
<p>Lỗi hay gặp nhất không phải mật khẩu mà là <strong>DNS</strong>: máy trong VNet khác (dù đã peering) mà chưa nối với private DNS zone thì <code>labflow-pg….postgres.database.azure.com</code> không ra IP riêng, kết nối treo hoặc báo không tìm thấy máy chủ. Mô phỏng dưới đây áp đúng quy tắc đó cho ba kiểu mạng và bốn máy khách (IP thuộc dải tài liệu, giả; mô phỏng bỏ qua NSG, định tuyến, VPN và tuỳ chọn "cho phép dịch vụ Azure"):</p>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo learn.microsoft.com/azure/postgresql/flexible-server/concepts-networking

[A: public + IP cho phép]
  laptop ở nhà (203.0.113.7)                  → ✓ vào được (IP nằm trong danh sách cho phép)
  laptop quán cà phê (203.0.113.99)           → ✗ bị tường lửa máy chủ chặn (IP không có trong danh sách)
  App Service trong vnet-app (zone đã nối)    → ✗ bị tường lửa máy chủ chặn (IP không có trong danh sách)
  VM ở vnet-khac, đã peering, CHƯA nối zone   → ✗ bị tường lửa máy chủ chặn (IP không có trong danh sách)

[B: VNet integration]
  laptop ở nhà (203.0.113.7)                  → ✗ không có endpoint công cộng — từ internet không có đường tới
  laptop quán cà phê (203.0.113.99)           → ✗ không có endpoint công cộng — từ internet không có đường tới
  App Service trong vnet-app (zone đã nối)    → ✓ tên phân giải ra IP riêng, vào được
  VM ở vnet-khac, đã peering, CHƯA nối zone   → ✗ tên không phân giải ra IP riêng (zone chưa nối với VNet của client) — lỗi DNS, không phải lỗi mật khẩu

[C: private endpoint]
  laptop ở nhà (203.0.113.7)                  → ✗ không phân giải ra IP riêng và public access không cho IP này
  laptop quán cà phê (203.0.113.99)           → ✗ không phân giải ra IP riêng và public access không cho IP này
  App Service trong vnet-app (zone đã nối)    → ✓ tên → IP riêng của private endpoint, vào được
  VM ở vnet-khac, đã peering, CHƯA nối zone   → ✗ không phân giải ra IP riêng và public access không cho IP này</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">App gọi tên</span><span class="lz-d"><code>labflow-pg-rieng-x.postgres.database.azure.com</code></span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">DNS trong VNet</span><span class="lz-d">Private DNS zone đã nối VNet trả IP riêng 10.20.1.x</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Đi trong mạng Azure</span><span class="lz-d">Không qua internet, không qua NAT</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Máy chủ PostgreSQL</span><span class="lz-d">Subnet ủy quyền; bắt tay TLS rồi đăng nhập</span></div>
</div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-4-nat-endpoint">Cloud AWS 3.4 — NAT gateway và VPC endpoint</a>: đưa dịch vụ AWS vào mạng riêng để lưu lượng không ra internet. Private endpoint và private DNS của Azure làm cùng việc đó.</p></div>
<p>Cách chúng hoạt động và cách gỡ lỗi DNS sẽ học kỹ ở <a href="/courses/azure-devops/learn?lessonSlug=azd-3-2-private">bài 3.2</a> — bài này chỉ áp vào CSDL.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chọn mạng sau cũng được".</strong> VNet integration không cho dời sang VNet/subnet khác và không nới rộng subnet sau khi đã có tài nguyên; muốn đổi kiểu mạng thường phải tạo lại hoặc di chuyển. Chốt kiểu mạng và đặt subnet đủ rộng <em>trước</em> khi tạo, ghi vào tài liệu thiết kế.</p></div>
<p>Kiểm DNS trước khi nghi mật khẩu — đây là đoạn lệnh bạn chạy từ một máy nằm trong VNet:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Kiểm tra "tên có ra IP riêng không" TRƯỚC khi nghi mật khẩu. Chạy từ máy/VM nằm trong VNet.
set -euo pipefail
PG="labflow-pg-rieng-&#36;{PG_SUFFIX:?}"
nslookup "$PG.postgres.database.azure.com"
# Mong đợi: IP thuộc dải 10.20.1.0/24 (subnet của máy chủ), không phải IP công cộng.
az postgres flexible-server show --resource-group rg-labflow-db --name "$PG" --query network</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> <code>nslookup</code> trả về một IP thuộc dải subnet của máy chủ (ví dụ 10.20.1.x), <em>không</em> phải IP công cộng; <code>show --query network</code> in thông tin mạng của server. <strong>Đạt khi:</strong> chạy từ VM trong VNet thì ra IP riêng; chạy từ laptop ngoài VNet thì không ra IP riêng (hoặc không tìm thấy).</p></div>

<h3>Nối ứng dụng Node/Prisma vào Flexible Server</h3>
<p>Ba thay đổi so với <code>DATABASE_URL</code> chạy với Postgres trong Docker: host là tên đầy đủ <code>….postgres.database.azure.com</code>; TLS bật (trang overview nói TLS được áp mặc định) nên thêm <code>sslmode=require</code>; và mật khẩu phải <strong>mã hoá phần trăm</strong> nếu có ký tự đặc biệt như <code>@ / # : ?</code> — nếu không, trình phân tích URL đọc sai host. Đây là chạy thật bằng Node (mật khẩu là chuỗi giả tự nghĩ):</p>
<pre><code class="language-javascript">// CHẠY THẬT (Node thuần): dựng DATABASE_URL cho Prisma tới Flexible Server. Mật khẩu có ký tự đặc biệt PHẢI mã hoá phần trăm.
// Mật khẩu dưới đây là chuỗi giả tự nghĩ, không phải bí mật thật.
const host = 'labflow-pg-cuong.postgres.database.azure.com';
const user = 'labflowadmin';
const matKhau = 'P@ss/w0rd#2026:x?';
const sai = &#96;postgresql://&#36;{user}:&#36;{matKhau}@&#36;{host}:5432/labflow?sslmode=require&#96;;
const dung = &#96;postgresql://&#36;{user}:&#36;{encodeURIComponent(matKhau)}@&#36;{host}:5432/labflow?sslmode=require&#96;;
function doc(u) {
  try {
    const x = new URL(u);
    return { host: x.hostname, port: x.port, user: x.username, pass: decodeURIComponent(x.password), db: x.pathname.slice(1), ssl: x.searchParams.get('sslmode') };
  } catch (e) { return 'LỖI: ' + e.code; }
}
console.log('1) KHÔNG mã hoá (dễ vỡ):'); console.log('   ', sai.replace(matKhau, '****'));
console.log('   đọc lại →', doc(sai));
console.log('&#92;n2) Đã encodeURIComponent:'); console.log('   ', dung.replace(encodeURIComponent(matKhau), '****'));
console.log('   đọc lại →', doc(dung));
console.log('&#92;nmật khẩu đọc lại khớp bản gốc?', doc(dung).pass === matKhau);</code></pre>
<div class="out">1) KHÔNG mã hoá (dễ vỡ):
    postgresql://labflowadmin:****@labflow-pg-cuong.postgres.database.azure.com:5432/labflow?sslmode=require
   đọc lại → {
  host: 'ss',
  port: '',
  user: 'labflowadmin',
  pass: 'P',
  db: 'w0rd',
  ssl: null
}

2) Đã encodeURIComponent:
    postgresql://labflowadmin:****@labflow-pg-cuong.postgres.database.azure.com:5432/labflow?sslmode=require
   đọc lại → {
  host: 'labflow-pg-cuong.postgres.database.azure.com',
  port: '5432',
  user: 'labflowadmin',
  pass: 'P@ss/w0rd#2026:x?',
  db: 'labflow',
  ssl: 'require'
}

mật khẩu đọc lại khớp bản gốc? true</div>
<p>Nhìn khối "1)": mật khẩu chưa mã hoá làm host bị đọc thành <code>ss</code>, user giữ nguyên nhưng mật khẩu chỉ còn chữ <code>P</code> — app sẽ báo sai mật khẩu hoặc không tìm thấy máy chủ trong khi mật khẩu thật hoàn toàn đúng. Khối "2)" dùng <code>encodeURIComponent</code> và đọc lại khớp.</p>
<pre><code class="language-text"># .env (KHÔNG commit)
# --- Server lab (Burstable B1ms): CHỈ có cổng 5432, vào thẳng PostgreSQL ---
DATABASE_URL="postgresql://labflowadmin:MAT_KHAU_DA_ENCODE@labflow-pg-cuong.postgres.database.azure.com:5432/labflow?sslmode=require"

# --- CHỈ khi server là General Purpose / Memory Optimized (KHÔNG chạy được trên Burstable của lab) ---
# Ứng dụng đi qua PgBouncer tích hợp (cổng 6432); migrate đi thẳng cổng 5432.
# DATABASE_URL="postgresql://labflowadmin:MAT_KHAU_DA_ENCODE@&lt;máy-chủ-GP&gt;.postgres.database.azure.com:6432/labflow?sslmode=require&amp;pgbouncer=true"
# DIRECT_URL="postgresql://labflowadmin:MAT_KHAU_DA_ENCODE@&lt;máy-chủ-GP&gt;.postgres.database.azure.com:5432/labflow?sslmode=require"</code></pre>
<p><strong>Lab của bài này chỉ dùng cổng 5432.</strong> Cổng 6432 (PgBouncer tích hợp) <em>không hỗ trợ bậc Burstable</em> — trang PgBouncer của Microsoft nói rõ, và đổi server sang Burstable sẽ gỡ tính năng này. Server lab B1ms vì vậy không có 6432: đừng thử, nó sẽ không kết nối. Hai dòng <code>pgbouncer</code> trong tệp trên (đã comment) chỉ dùng khi bạn có server General Purpose hoặc Memory Optimized và đã bật tham số <code>pgbouncer.enabled</code> (trang đó cũng ghi chế độ gom mặc định là <code>transaction</code>).</p>
<p><strong>Khi để Prisma sau PgBouncer, cần hai URL.</strong> <code>DATABASE_URL</code> (cổng 6432, <code>pgbouncer=true</code>) cho ứng dụng lúc chạy; <code>DIRECT_URL</code> (cổng 5432, thẳng PostgreSQL) cho <code>prisma migrate</code> và <code>prisma db push</code>. Lý do: migrate dùng transaction, khoá advisory và prepared statement; qua bộ gom chế độ transaction nó dễ lỗi (ví dụ <code>prepared statement "s0" already exists</code>) hoặc treo. Bài này không ghim phiên bản Prisma, nên ghi cả hai cách:</p>
<pre><code class="language-text">// schema.prisma (Prisma 5/6): directUrl dùng cho prisma migrate / db push
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")   // ứng dụng: qua PgBouncer (6432)
  directUrl = env("DIRECT_URL")     // migrate: thẳng PostgreSQL (5432)
}

// Prisma 7: không khai báo url trong schema; CLI đọc prisma.config.ts
//   datasource: { url: env("DIRECT_URL") }
// còn ứng dụng truyền DATABASE_URL cho driver adapter khi tạo PrismaClient.</code></pre>
<p>Lưu ý: tài liệu Prisma hiện nay khuyên <em>không</em> đặt <code>pgbouncer=true</code> nếu PgBouncer từ 1.21 trở lên — kiểm phiên bản PgBouncer của server rồi quyết định. Mật khẩu thật thì sống ở Key Vault (bài 6.4), không nằm trong tệp <code>.env</code> của máy ai cả.</p>

<h3>Không mật khẩu: ứng dụng Node đăng nhập bằng Entra</h3>
<p>Phần trên dùng mật khẩu vì lab đơn giản. Ở công ty, cách đúng là danh tính của ứng dụng (managed identity, bài 2.3) tự xin <em>token</em> rồi dùng token làm mật khẩu. Bốn bước:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bật Entra trên server</span><span class="lz-d">Cờ <code>--microsoft-entra-auth</code> (hoặc cổng: Security → Authentication), rồi đặt một Entra admin.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tạo role trong PostgreSQL</span><span class="lz-d">Entra admin đăng nhập, chạy <code>pgaadauth_create_principal(...)</code> với tên danh tính của app, rồi <code>GRANT</code> quyền như role thường.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">App xin token</span><span class="lz-d">Scope <code>https://ossrdbms-aad.database.windows.net/.default</code>. Token sống ngắn (tài liệu: 5–60 phút).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dùng token làm mật khẩu</span><span class="lz-d">Tên đăng nhập là tên role; mỗi kết nối mới xin token mới, không lưu token vào <code>.env</code>.</span></div>
</div>
<pre><code class="language-bash">#!/usr/bin/env bash
# Tham khảo (chưa chạy trong bài): đăng nhập PostgreSQL bằng Microsoft Entra thay mật khẩu.
# 1) Bật Entra trên server (hoặc ở cổng: Security &gt; Authentication) rồi đặt một Entra admin.
az postgres flexible-server update -g rg-labflow-db -n "labflow-pg-&#36;{PG_SUFFIX:?}" &#92;
  --microsoft-entra-auth Enabled
# 2) Đăng nhập bằng Entra admin, tạo role cho danh tính của ứng dụng (tên = tên managed identity):
#    select * from pgaadauth_create_principal('ten-managed-identity', false, false);
# 3) Lấy token ngắn hạn và dùng nó làm MẬT KHẨU (user = tên role/UPN):
PGPASSWORD=$(az account get-access-token --resource-type oss-rdbms --query accessToken -o tsv)
export PGPASSWORD</code></pre>
<pre><code class="language-javascript">// Tham khảo (chưa chạy trong bài): app Node lấy token Entra làm mật khẩu, mỗi kết nối mới xin token mới.
import { DefaultAzureCredential } from '@azure/identity';
import pg from 'pg';
const cred = new DefaultAzureCredential();   // trên Azure: managed identity; trên máy: az login
const pool = new pg.Pool({
  host: 'labflow-pg-cuong.postgres.database.azure.com', port: 5432, database: 'labflow',
  user: 'ten-managed-identity',               // trùng tên role đã tạo trong PostgreSQL
  ssl: true,
  password: async () =&gt; (await cred.getToken('https://ossrdbms-aad.database.windows.net/.default')).token,
});
console.log((await pool.query('select current_user')).rows);</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> <code>select current_user</code> in đúng tên role Entra mà không có mật khẩu nào nằm trong mã. Lab chính của bài vẫn dùng mật khẩu; phần Entra đầy đủ nối với bài 2.3 và 6.4. Tên lệnh <code>az … update --microsoft-entra-auth</code> chưa kiểm trên máy soạn — nếu CLI của bạn không nhận, bật ở cổng. <strong>Đạt khi:</strong> kết nối được bằng token mà không dùng mật khẩu quản trị.</p></div>

<h3>Azure SQL nhìn nhanh (khi khách bắt dùng SQL Server)</h3>
<p>Vài khác biệt đủ để không bỡ ngỡ ngày đầu, theo các trang Microsoft Learn đọc ngày 09/12/2026:</p>
<ul>
<li><strong>Server logic</strong>: Azure SQL Database nằm dưới một "server" logic (<code>az sql server create</code>) giữ tài khoản quản trị và firewall; CSDL (<code>az sql db create</code>) nằm bên dưới. Khác Flexible Server nơi một server là một máy PostgreSQL.</li>
<li><strong>Khôi phục theo thời điểm</strong>: mặc định 7 ngày, cấu hình được từ 1 tới 35 ngày (Basic: 1–7); giữ dài hạn (LTR) tới 10 năm; sao lưu mặc định nằm ở lưu trữ geo-redundant (<code>--backup-storage-redundancy</code> chọn kiểu khác). Khôi phục (<code>az sql db restore --dest-name … --time …</code>) cũng ra một CSDL <em>mới</em>, không đè.</li>
<li><strong>Serverless</strong>: có ở bậc General Purpose và Hyperscale; tự tạm dừng khi không hoạt động và chỉ tính tiền lưu trữ lúc dừng (với General Purpose: trễ tạm dừng tối thiểu 15 phút, tối đa 10.080 phút, mặc định 60; <code>-1</code> là tắt tự dừng — tham số <code>--auto-pause-delay</code>). Với Hyperscale, tự dừng/tiếp tục còn là tính năng xem trước. Lần gọi đầu sau khi dừng sẽ chậm hơn (khởi động lại).</li>
</ul>
<pre><code class="language-bash">#!/usr/bin/env bash
# Azure SQL Database serverless (tuỳ chọn, tự đọc kỹ giá trước khi chạy): server logic + một CSDL tự tạm dừng.
set -euo pipefail
RG=rg-labflow-db
SQL="labflow-sql-&#36;{PG_SUFFIX:?}"
read -r -s -p "Mật khẩu admin SQL: " SQL_PASS; echo
az sql server create --resource-group "$RG" --name "$SQL" --location southeastasia &#92;
  --admin-user labflowsql --admin-password "$SQL_PASS"
az sql db create --resource-group "$RG" --server "$SQL" --name labflow &#92;
  --edition GeneralPurpose --compute-model Serverless --family Gen5 --capacity 1 &#92;
  --min-capacity 0.5 --auto-pause-delay 60
# Khôi phục theo thời điểm: ra một CSDL MỚI trên cùng server
# (CSDL vừa tạo chưa có điểm khôi phục nào: đợi 20 phút rồi lấy mốc 5 phút trước; xem mốc sớm nhất bằng
#  az sql db show ... --query earliestRestoreDate)
sleep 1200
MOC=$(date -u -v-5M +%Y-%m-%dT%H:%M:%SZ 2&gt;/dev/null || date -u -d '5 minutes ago' +%Y-%m-%dT%H:%M:%SZ)
az sql db restore --resource-group "$RG" --server "$SQL" --name labflow &#92;
  --dest-name labflow-khoi-phuc --time "$MOC"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> <code>az sql server create</code> và <code>az sql db create</code> trả JSON mô tả tài nguyên mới; <code>az sql db restore</code> tạo CSDL <code>labflow-khoi-phuc</code> cạnh CSDL gốc. Đây là phần tuỳ chọn trong lab — đọc kỹ trang giá serverless trước khi chạy. <strong>Đạt khi:</strong> <code>az sql db list --server …</code> liệt kê cả hai CSDL.</p></div>

<h3>Chạy thử từng bước</h3>
<p><strong>Phần A — chạy thật được ngay trên máy bạn (không cần tài khoản Azure).</strong> Tạo thư mục <code>labflow-db/</code>, chép các tệp <code>01…06</code> từ bài vào (hoặc gõ lại từ các khối ở trên) và chạy bằng Node 22+: <code>node 02-pitr-sim.mjs</code>… Hai kết quả dưới đây là từ máy soạn (macOS arm64, Node 26.8.1; máy bạn sẽ khác về thời gian, không khác về nội dung). Đầu tiên, tham số THẬT của Azure CLI 2.93.0 (chỉ <code>--help</code>, không đăng nhập):</p>
<div class="out">az version → azure-cli 2.93.0

$ az postgres flexible-server restore --help   (các tham số cốt lõi)
  --source-server      [Required]
  --restore-time
  --zone -z
  --geo-redundant-backup

$ az postgres flexible-server create --help   (tên tham số liên quan bài này)
  --tier
  --sku-name
  --storage-size
  --version
  --backup-retention
  --geo-redundant-backup
  --public-access
  --vnet
  --subnet
  --private-dns-zone
  --zonal-resiliency
  --microsoft-entra-auth
  --password-auth

$ az sql db create --help   (Azure SQL Database: tham số serverless)
  --compute-model
  --auto-pause-delay
  --min-capacity
  --backup-storage-redundancy --bsr

Nhóm con/lệnh trong "az postgres flexible-server" mà bài dùng: backup, firewall-rule, parameter, private-endpoint-connection, replica, geo-restore, migrate-network, restore, revive-dropped, show-connection-string</div>
<p>Tiếp theo, kiểm cú pháp tệp Terraform bên dưới bằng Terraform 1.5.7 (<code>fmt -check</code>) và các script lab bằng shellcheck. Việc này chỉ chứng minh <em>cú pháp đúng</em> — không chứng minh Azure sẽ chấp nhận cấu hình (<code>init</code> cần tải provider azurerm, máy soạn không làm):</p>
<pre><code class="language-hcl">terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~&gt; 4.0"
    }
  }
}

variable "pg_admin_password" {
  type      = string
  sensitive = true
}

# MINH HOẠ, chưa đủ để apply: subnet (đã delegate) và private DNS zone phải được tạo trước, và zone phải có
# azurerm_private_dns_zone_virtual_network_link tới VNet; nếu thiếu link/depends_on, apply hay lỗi hoặc sai thứ tự.
resource "azurerm_postgresql_flexible_server" "labflow" {
  name                          = "labflow-pg-cuong"
  resource_group_name           = "rg-labflow-db"
  location                      = "southeastasia"
  version                       = "16"
  sku_name                      = "B_Standard_B1ms"
  storage_mb                    = 32768
  backup_retention_days         = 7
  geo_redundant_backup_enabled  = false
  delegated_subnet_id           = "/subscriptions/&lt;id&gt;/resourceGroups/rg-labflow-db/providers/Microsoft.Network/virtualNetworks/vnet-labflow/subnets/snet-db"
  private_dns_zone_id           = "/subscriptions/&lt;id&gt;/resourceGroups/rg-labflow-db/providers/Microsoft.Network/privateDnsZones/labflow.private.postgres.database.azure.com"
  public_network_access_enabled = false
  administrator_login           = "labflowadmin"
  administrator_password        = var.pg_admin_password

  # Cần zone + link tạo trước (ở đây các tài nguyên đó nằm ngoài tệp):
  # depends_on = [azurerm_private_dns_zone_virtual_network_link.db]

  tags = {
    owner = "cuong"
    env   = "lab"
  }
}</code></pre>
<div class="out">$ terraform fmt -check main.tf → mã thoát 0 (đúng định dạng, cú pháp HCL hợp lệ)
(không chạy init/validate: cần tải provider azurerm từ registry — ngoài phạm vi máy soạn)
$ shellcheck lab-1-tao.sh → mã thoát 0 (không cảnh báo)
$ shellcheck lab-2-du-lieu-va-pitr.sh → mã thoát 0 (không cảnh báo)
$ shellcheck lab-3-kiem-tra-ban-khoi-phuc.sh → mã thoát 0 (không cảnh báo)
$ shellcheck lab-4-rieng-tu.sh → mã thoát 0 (không cảnh báo)
$ shellcheck lab-5-don.sh → mã thoát 0 (không cảnh báo)
$ shellcheck snip-azsql.sh → mã thoát 0 (không cảnh báo)
$ shellcheck snip-chuyen-bang.sh → mã thoát 0 (không cảnh báo)
$ shellcheck snip-entra.sh → mã thoát 0 (không cảnh báo)
$ shellcheck snip-khoa-tien.sh → mã thoát 0 (không cảnh báo)
$ shellcheck snip-kiem-mang.sh → mã thoát 0 (không cảnh báo)
terraform Terraform v1.5.7</div>
<div class="callout warn"><p><strong>Lưu ý khi dùng tệp Terraform:</strong> tệp này là ví dụ tối giản, <em>không đủ để <code>apply</code></em>: subnet đã delegate, private DNS zone và <code>azurerm_private_dns_zone_virtual_network_link</code> phải được tạo <em>trước</em> (thêm <code>depends_on</code> tới link, như chú thích trong tệp), nếu không <code>apply</code> hay lỗi hoặc chạy sai thứ tự. đây là bản minh hoạ cho hạ tầng bài 10.2 (<a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">Terraform azurerm</a>). Tên thuộc tính của provider (<code>sku_name</code> dạng <code>B_Standard_B1ms</code>, <code>public_network_access_enabled</code>…) kiểm lại theo trang registry của đúng phiên bản bạn ghim trước khi chạy <code>plan</code> thật. Mật khẩu đi qua biến <code>sensitive</code>, không viết thẳng vào tệp.</p></div>

<p><strong>Phần B — lab trên tài khoản Azure của bạn.</strong> Cần lab dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a> (đã đăng nhập <code>az login</code>, đã có ngân sách + cảnh báo). Mọi thứ trong <em>một</em> resource group <code>rg-labflow-db</code> để xoá bằng một lệnh. Đặt biến <code>PG_SUFFIX</code> thành chuỗi ngắn riêng của bạn (chữ thường, số, gạch ngang) để tên máy chủ duy nhất, bằng <code>export PG_SUFFIX=cuong01</code> (thiếu <code>export</code> thì script không thấy biến). Máy bạn cần có <code>psql</code> và <code>pg_dump</code> bản 16 trở lên: <code>pg_dump</code> cũ hơn server sẽ từ chối chạy.</p>
<p><strong>Bước 1 — tạo server nhỏ nhất.</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 6.3 bước 1: resource group riêng + Flexible Server cỡ nhỏ nhất (Burstable) + một CSDL.
# Cần đã đăng nhập (az login) và đã dựng ngân sách ở bài 0.1.
set -euo pipefail
RG=rg-labflow-db
LOC=southeastasia            # đổi sang vùng bạn dùng ở bài 0.1
PG="labflow-pg-&#36;{PG_SUFFIX:?đặt PG_SUFFIX=chuoi-ngan-rieng-cua-ban}"   # tên máy chủ phải duy nhất toàn cầu
read -r -s -p "Mật khẩu admin (&gt;= 8 ký tự, 3/4 nhóm ký tự): " PG_PASS; echo
MY_IP=$(curl -s https://api.ipify.org)

az group create --name "$RG" --location "$LOC" --tags owner=cuong env=lab cost=labflow-db
az postgres flexible-server create &#92;
  --resource-group "$RG" --name "$PG" --location "$LOC" &#92;
  --tier Burstable --sku-name Standard_B1ms --storage-size 32 --version 16 &#92;
  --backup-retention 7 &#92;
  --admin-user labflowadmin --admin-password "$PG_PASS" &#92;
  --public-access "$MY_IP" --yes
# tạo CSDL riêng: --database-name của lệnh create chỉ dành cho elastic cluster
az postgres flexible-server db create --resource-group "$RG" --server-name "$PG" --name labflow
az postgres flexible-server show --resource-group "$RG" --name "$PG" &#92;
  --query "{ten:name, trangThai:state, phienBan:version, giuSaoLuu:backup.backupRetentionDays}" -o table</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh <code>create</code> chạy vài phút rồi in JSON mô tả server; bảng cuối in <code>ten</code> bắt đầu bằng <code>labflow-pg-</code>, <code>trangThai</code> là <code>Ready</code>, <code>phienBan</code> là <code>16</code>, <code>giuSaoLuu</code> là <code>7</code>. <strong>Đạt khi:</strong> <code>az postgres flexible-server show</code> trả server tồn tại và <code>psql</code> từ máy bạn kết nối được (IP của bạn nằm trong luật firewall mà lệnh tạo ra).</p></div>
<p><strong>Bước 2–3 — tạo dữ liệu, "xoá nhầm", khôi phục ra server mới.</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 6.3 bước 2-3: tạo dữ liệu, ghi lại mốc UTC, "xoá nhầm", khôi phục về mốc ra server MỚI.
set -euo pipefail
RG=rg-labflow-db
PG="labflow-pg-&#36;{PG_SUFFIX:?}"
HOST="$PG.postgres.database.azure.com"
export PGSSLMODE=require
read -r -s -p "Mật khẩu admin: " PGPASSWORD; echo; export PGPASSWORD
PSQL=(psql -h "$HOST" -U labflowadmin -d labflow -v ON_ERROR_STOP=1)

"&#36;{PSQL[@]}" -c "create table if not exists thiet_bi(id serial primary key, ten text not null);" &#92;
             -c "insert into thiet_bi(ten) values ('oscilloscope'),('may-hon-chi'),('cam-bien-nhiet');" &#92;
             -c "select count(*) from thiet_bi;"
echo "Đợi 5 phút để nhật ký WAL kịp được lưu, rồi ghi mốc 'trước khi xoá':"
sleep 300
MOC=$(date -u +%Y-%m-%dT%H:%M:%SZ)
echo "MOC=$MOC"
echo "Đợi thêm 8 phút: mốc phải đủ cũ để Azure đã lưu WAL tới đó (restore sát hiện tại hay bị từ chối)"
sleep 480
"&#36;{PSQL[@]}" -c "drop table thiet_bi;"      # &lt;- sự cố giả định
echo "Đã xoá nhầm. Khôi phục về $MOC ra server mới:"
# Thử lại tối đa 3 lần, mỗi lần cách 2 phút (không để set -e dừng ngay khi mốc bị từ chối).
for lan in 1 2 3; do
  if az postgres flexible-server restore &#92;
    --resource-group "$RG" --name "$PG-sau-su-co" &#92;
    --source-server "$PG" --restore-time "$MOC"; then
    break
  fi
  [ "$lan" -eq 3 ] &amp;&amp; { echo "Restore vẫn bị từ chối; đợi thêm 10 phút rồi chạy lại đúng lệnh restore với MOC=$MOC (đừng lấy mốc sau lúc xoá bảng)."; exit 1; }
  echo "Restore chưa được (lần $lan); đợi 2 phút rồi thử lại..."; sleep 120
done</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> <code>select count(*)</code> in <code>3</code> trước khi xoá; sau <code>drop table</code> in <code>DROP TABLE</code>; lệnh <code>restore</code> chạy vài phút và tạo server mới tên kết thúc <code>-sau-su-co</code>. Script đợi 5 phút trước khi ghi <code>MOC</code> và 8 phút sau đó mới xoá, nên lúc <code>restore</code> mốc đã cũ hơn 8 phút; nếu vẫn bị từ chối (mốc quá mới so với WAL đã lưu), script tự thử lại 3 lần cách 2 phút. Hết 3 lần vẫn lỗi thì đợi thêm khoảng 10 phút rồi chạy tay đúng lệnh <code>az postgres flexible-server restore</code> với <strong>nguyên giá trị <code>MOC</code></strong> script đã in. Đừng tính mốc mới kiểu "5 phút trước": lúc này nó rơi vào <em>sau</em> lệnh <code>drop table</code>, server khôi phục sẽ không có bảng. <strong>Đạt khi:</strong> <code>az postgres flexible-server list -g rg-labflow-db -o table</code> hiện hai server.</p></div>
<p><strong>Bước 4 — kiểm bảng ở server mới, rồi đưa riêng bảng về server gốc.</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 6.3 bước 4: kiểm bảng còn nguyên ở server MỚI; server gốc vẫn thiếu bảng.
set -euo pipefail
PG="labflow-pg-&#36;{PG_SUFFIX:?}"
export PGSSLMODE=require
read -r -s -p "Mật khẩu admin: " PGPASSWORD; echo; export PGPASSWORD
# luật firewall KHÔNG được chép sang server khôi phục: mở cho IP của bạn trước, không thì psql treo
# (CLI cũ: --name là tên server, --rule-name là tên luật; xem --help)
MY_IP=$(curl -s https://api.ipify.org)
az postgres flexible-server firewall-rule create --resource-group rg-labflow-db --server-name "$PG-sau-su-co" &#92;
  --name cho-ip-cua-toi --start-ip-address "$MY_IP" --end-ip-address "$MY_IP"
for S in "$PG" "$PG-sau-su-co"; do
  echo "== $S"
  psql -h "$S.postgres.database.azure.com" -U labflowadmin -d labflow -c "select count(*) from thiet_bi;" || true
done</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Sau PITR: lấy lại ĐÚNG bảng bị xoá từ server mới về server gốc (server gốc vẫn đang chạy).
set -euo pipefail
PG="labflow-pg-&#36;{PG_SUFFIX:?}"
export PGSSLMODE=require
read -r -s -p "Mật khẩu admin: " PGPASSWORD; echo; export PGPASSWORD
pg_dump -h "$PG-sau-su-co.postgres.database.azure.com" -U labflowadmin -d labflow -t thiet_bi &#92;
  | psql -h "$PG.postgres.database.azure.com" -U labflowadmin -d labflow -v ON_ERROR_STOP=1</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> ở server gốc <code>select count(*) from thiet_bi</code> báo lỗi <code>relation "thiet_bi" does not exist</code>; ở server <code>-sau-su-co</code> in <code>3</code>; sau <code>snip-chuyen-bang.sh</code> server gốc in <code>3</code>. <strong>Đạt khi:</strong> cả hai server cùng đếm ra 3 dòng. Để ý lệnh <code>firewall-rule create</code> ở đầu script: tài liệu ghi luật firewall không được chép sang server khôi phục, nên thiếu bước này <code>psql</code> sẽ treo rồi báo hết giờ.</p></div>
<p><strong>Bước 5 (tuỳ chọn) — một server chỉ có đường riêng.</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 6.3 bước 5 (tuỳ chọn): máy chủ thứ hai chỉ có đường riêng (VNet integration) + private DNS zone nối với VNet.
set -euo pipefail
RG=rg-labflow-db
LOC=southeastasia
PG2="labflow-pg-rieng-&#36;{PG_SUFFIX:?}"
read -r -s -p "Mật khẩu admin: " PG_PASS; echo

az network vnet create --resource-group "$RG" --name vnet-labflow --location "$LOC" &#92;
  --address-prefixes 10.20.0.0/16 --subnet-name snet-db --subnet-prefixes 10.20.1.0/24
az network vnet subnet update --resource-group "$RG" --vnet-name vnet-labflow --name snet-db &#92;
  --delegations Microsoft.DBforPostgreSQL/flexibleServers
az network private-dns zone create --resource-group "$RG" --name labflow.private.postgres.database.azure.com
az network private-dns link vnet create --resource-group "$RG" &#92;
  --zone-name labflow.private.postgres.database.azure.com --name lien-ket-vnet-labflow &#92;
  --virtual-network vnet-labflow --registration-enabled false

az postgres flexible-server create --resource-group "$RG" --name "$PG2" --location "$LOC" &#92;
  --tier Burstable --sku-name Standard_B1ms --storage-size 32 --version 16 &#92;
  --admin-user labflowadmin --admin-password "$PG_PASS" &#92;
  --vnet vnet-labflow --subnet snet-db &#92;
  --private-dns-zone labflow.private.postgres.database.azure.com --yes
az postgres flexible-server db create --resource-group "$RG" --server-name "$PG2" --name labflow
az postgres flexible-server show --resource-group "$RG" --name "$PG2" &#92;
  --query "{ten:name, mang:network.publicNetworkAccess}" -o table</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> VNet, private DNS zone và link được tạo; server thứ hai tạo xong; bảng cuối cho thấy truy cập mạng công cộng đang tắt. Từ laptop của bạn, <code>psql</code> tới server này <em>không</em> kết nối được — đó chính là mục đích. <strong>Đạt khi:</strong> laptop ngoài VNet không vào được, còn một máy trong VNet (làm ở lab chương 3 hoặc bài 3.4) thì vào được.</p></div>
<p><strong>Bước 6 — khoá xoá và dừng máy khi không dùng; bước cuối — dọn.</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Hai lệnh bảo vệ tiền và dữ liệu: khoá chống xoá resource group, và dừng máy chủ lab khi không dùng.
set -euo pipefail
PG="labflow-pg-&#36;{PG_SUFFIX:?}"
az lock create --name khong-xoa --lock-type CanNotDelete --resource-group rg-labflow-db
az postgres flexible-server stop --resource-group rg-labflow-db --name "$PG"
# Trang tài liệu: máy chủ dừng tối đa 7 ngày rồi Azure tự khởi động lại
az postgres flexible-server start --resource-group rg-labflow-db --name "$PG"</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 6.3 bước cuối: xoá TOÀN BỘ resource group (một lệnh) rồi kiểm.
set -euo pipefail
az group delete --name rg-labflow-db --yes --no-wait
echo "Đợi vài phút rồi chạy: az group exists --name rg-labflow-db   # phải in false"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> nếu đã gắn khoá <code>CanNotDelete</code> thì <code>az group delete</code> sẽ bị từ chối cho tới khi bạn gỡ khoá (<code>az lock delete --name khong-xoa --resource-group rg-labflow-db</code>) — đúng thiết kế. <strong>Đạt khi:</strong> sau vài phút <code>az group exists --name rg-labflow-db</code> in <code>false</code>.</p></div>

<h3>Bài học từ sự cố: sao lưu có mà không dùng được, và hoá đơn của máy chủ quên tắt</h3>
<p><strong>GitLab.com, 31/01/2017</strong> (postmortem chính thức của GitLab): trong lúc xử lý sự cố nhân bản, một kỹ sư xoá nhầm dữ liệu trên máy CSDL chính; GitLab.com ngừng nhiều giờ và mất vĩnh viễn các thay đổi dữ liệu trong khoảng sáu giờ cuối, vì bản snapshot dùng được là bản một kỹ sư tạo tay khoảng sáu giờ trước, còn nhiều cơ chế sao lưu khác không chạy được như tưởng. Bài học đúng với bài này: <em>"tự động sao lưu bật rồi"</em> chưa phải <em>"đã khôi phục được"</em>. Hãy diễn tập PITR như bước 2–4 ở trên và ghi lại mất bao lâu (chi tiết diễn tập ở bài 7.4).</p>
<p><strong>Tình huống giả định (không phải sự cố có thật):</strong> bạn dựng một Flexible Server cho buổi demo, quên dừng, rồi nghỉ lễ. Máy chủ vẫn chạy và tính tiền suốt kỳ nghỉ. Cách phòng: ngân sách + cảnh báo theo subscription (bài 1.4), tag chi phí trên resource group, lệnh <code>stop</code> khi không dùng (nhớ giới hạn bảy ngày rồi tự khởi động lại), và xoá cả resource group lab ngay sau buổi học.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu</strong> bạn tăng thời gian giữ sao lưu lên 35 ngày? Bạn có thể quay về xa hơn, nhưng dung lượng sao lưu vượt phần miễn phí (bằng dung lượng ổ đã cấp) thì tính tiền theo GB-tháng; kiểm bằng phép tính như mô phỏng ở trên.</li>
<li><strong>Nếu</strong> app không kết nối được tới server riêng, nhưng mật khẩu chắc chắn đúng? Kiểm theo thứ tự: DNS ra IP riêng chưa (<code>nslookup</code>), app có nằm trong/nối được VNet không, private DNS zone đã nối VNet của app chưa, rồi mới tới tường lửa và mật khẩu.</li>
<li><strong>Nếu</strong> bạn tạo server public rồi muốn chuyển sang riêng tư? Trang tài liệu có lệnh <code>migrate-network</code> và quy tắc riêng; đừng hứa với khách là "đổi sau một lệnh" — đọc trang và thử ở môi trường lab trước.</li>
<li><strong>Nếu</strong> khách hỏi "mất cả vùng Azure thì sao?" PITR cùng vùng không cứu được. Cần sao lưu geo-redundant (chọn lúc tạo, RPO có thể tới một giờ theo trang) hoặc bản sao đọc ở vùng khác — và nói rõ với khách mức mất dữ liệu chấp nhận được.</li>
</ul>

<h3>Với cuongthai.com thì việc này đang làm thế nào, và khi nào mới đáng dùng cơ chế này?</h3>
<p>Hiện cuongthai.com chạy PostgreSQL trong Docker Compose trên một VPS cùng Next.js, Express và Redis; ảnh Docker build ở máy nhà, VPS chỉ kéo về và tráo. Cách này rẻ, bạn hiểu từng bộ phận, và đủ cho một web cá nhân. Cái giá: máy VPS là một điểm lỗi duy nhất — đĩa từng đầy đúng lúc deploy (18/08/2026, <code>no space left on device</code>; ↪ đọc thêm <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-2-4-dia-io">OS 2.4 — Đầy đĩa và I/O chậm</a>), và việc sao lưu, khôi phục, vá lỗi là do bạn viết script và nhớ làm (cách làm ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-1-tao-sao-luu">Deploy VPS 10.1</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-15-3-lui-ban-sao-luu">15.3</a>).</p>
<p>Khi nào chuyển sang Flexible Server đáng giá: khi có người dùng thật mà mất vài giờ là mất hợp đồng; khi nhiều người cùng vận hành và không ai muốn là "người duy nhất biết khôi phục"; khi khách hàng hỏi PITR, HA, mạng riêng bằng văn bản; khi đội cần nhật ký truy cập, Entra ID và chính sách tuân thủ. Khi nào VPS + script vẫn đủ: một mình vận hành, dữ liệu mất vài giờ vẫn chấp nhận được, ngân sách mỗi tháng là thứ bạn đếm từng đồng. Một điều cần cân nhắc nếu <em>chỉ</em> chuyển CSDL sang Azure mà để ứng dụng ở nơi khác: mỗi truy vấn đi qua internet công cộng — chậm hơn và buộc phải mở đường vào CSDL, đúng điều bài này khuyên tránh.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Mạng riêng là mặc định</strong> cho CSDL production: VNet integration hoặc private endpoint, Azure Policy chặn tạo server có truy cập công cộng.</li>
<li><strong>Cấu hình sao lưu nằm trong mã hạ tầng</strong> (Bicep/Terraform): thời gian giữ, geo-redundant, HA — đổi bằng pull request có người duyệt, không click tay trên cổng.</li>
<li><strong>Tag</strong> chủ sở hữu, môi trường, chi phí trên mọi tài nguyên; resource group production có khoá <code>CanNotDelete</code>.</li>
<li><strong>Danh tính</strong>: ứng dụng dùng managed identity/Entra thay vì mật khẩu chung (bật Entra, tạo role cho danh tính, app dùng token ngắn hạn làm mật khẩu — xem mục "Không mật khẩu" ở trên); quyền gán cho nhóm, không gán từng người; bí mật còn lại ở Key Vault.</li>
<li><strong>Diễn tập khôi phục theo lịch</strong>, ghi thời gian thực tế vào tài liệu; kết quả là bằng chứng khi khách kiểm toán.</li>
<li><strong>Intern tuần đầu</strong> thường chỉ được Reader hoặc Contributor trên một resource group của khách. Việc đầu: đọc cấu hình server hiện có, lập bảng "kiểu mạng / thời gian giữ sao lưu / HA / geo-redundant" và hỏi mentor chỗ nào lệch chuẩn dự án. Mọi thay đổi gắn với một work item (Boards, chương 8) vì khách outsourcing hay đòi truy vết.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "CSDL managed" nghĩa là Azure lo gì và bạn vẫn phải lo gì?</strong><br>Mẫu: Azure lo máy chủ và hệ điều hành, vá bản, sao lưu tự động, và (nếu bật) máy dự phòng. Tôi vẫn lo lược đồ, truy vấn và chỉ mục, quyền người dùng, kiểu mạng, thời gian giữ sao lưu và việc <em>đã thử khôi phục chưa</em>. Đào sâu: "Vậy xoá nhầm một bảng thì Azure cứu không?" — Không tự động; tôi phải khôi phục về mốc trước lúc xoá. Lỗi hay gặp: nói "managed nên không cần lo sao lưu".</p>
<p><strong>2. (Intern → 1–2 năm) Lập trình viên chạy nhầm <code>DROP TABLE</code> lúc 14:03. Bạn làm gì?</strong><br>Mẫu: chọn mốc UTC ngay trước 14:03, chạy <code>az postgres flexible-server restore</code> với <code>--source-server</code> và <code>--restore-time</code>, ra một server <em>mới</em>; kiểm bảng ở đó rồi hoặc chuyển ứng dụng sang server mới, hoặc <code>pg_dump</code> riêng bảng về server gốc. Đào sâu: "Vì sao không ghi đè server cũ?" — vì khôi phục tạo server mới, giữ nguyên bản hiện tại để bạn so sánh và không phá thêm dữ liệu. Lỗi hay gặp: quên đổi chuỗi kết nối, chọn mốc theo giờ địa phương thay vì UTC, hoặc chọn mốc quá sát hiện tại.</p>
<p><strong>3. (1–2 năm) Web app trong VNet không kết nối được tới Flexible Server dùng VNet integration. Bạn kiểm gì?</strong><br>Mẫu: DNS trước — tên máy chủ có ra IP riêng không; private DNS zone (đuôi <code>postgres.database.azure.com</code>) đã nối với VNet của app chưa; app có VNet integration/nằm trong đúng VNet không; sau đó mới tới quy tắc mạng và mật khẩu. Đào sâu: "Khác gì dùng private endpoint?" — private endpoint thêm một giao diện mạng riêng cho server ở chế độ public access, dùng zone <code>privatelink.postgres.database.azure.com</code>; VNet integration đặt cả server vào subnet ủy quyền. Lỗi hay gặp: nghi mật khẩu rồi đặt lại hàng giờ trong khi lỗi nằm ở DNS.</p>
<p><strong>4. (3+ năm) Khách yêu cầu CSDL sống sót khi mất một availability zone, và có kế hoạch khi mất cả vùng. Thiết kế thế nào?</strong><br>Mẫu: HA zone-redundant (máy dự phòng ở zone khác, nhân bản đồng bộ) cho mất zone; sao lưu geo-redundant chọn lúc tạo (hoặc bản sao đọc ở vùng khác — kiểm mức hỗ trợ) cho mất vùng, nói rõ RPO của khôi phục geo có thể tới khoảng một giờ theo tài liệu; PITR cho lỗi con người; diễn tập từng kịch bản và có runbook. Đào sâu: "HA có thay được sao lưu không?" — không, HA nhân bản cả lệnh xoá nhầm. Lỗi hay gặp: gộp HA, sao lưu và DR thành một.</p>
<p><strong>Thêm.</strong> "Khi nào chọn Azure SQL thay vì PostgreSQL?" — khi ứng dụng nói T-SQL/SQL Server (thường dự án .NET của khách hệ Microsoft) hoặc khách đã có SQL Server cần chuyển lên cloud (Managed Instance); còn code PostgreSQL thì Flexible Server.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy lại bốn mô phỏng/chương trình trong thư mục bài (<code>02-pitr-sim.mjs</code>, <code>03-mang-sim.mjs</code>, <code>04-sao-luu-dung-luong-sim.mjs</code>, <code>05-database-url.mjs</code>): <code>node tên-tệp</code>.</li>
<li>Trong <code>04-sao-luu-dung-luong-sim.mjs</code> thế số dung lượng ổ và dung lượng sao lưu của một dự án bạn biết; ghi bao nhiêu GB bị tính tiền ở cả hai chế độ (cục bộ và geo-redundant).</li>
<li>Trong <code>02-pitr-sim.mjs</code> đổi <code>giuNgay</code> thành 14 và chạy lại: mốc <code>2026-12-01T10:00:00</code> nay được chấp nhận — nói snapshot nào được dùng và phát lại bao nhiêu phút WAL; rồi thử mốc <code>2026-12-01T08:00:00</code> và giải thích vì sao vẫn bị từ chối.</li>
<li>Làm lab bước 1–4 trên tài khoản Azure, kết thúc bằng lệnh dọn <code>lab-5-don.sh</code>.</li>
</ol><p><strong>Đạt khi:</strong> bạn trả lời được bằng lời: "vì sao restore ra server mới, và app phải đổi gì?", <code>az group exists --name rg-labflow-db</code> in <code>false</code>, và bạn nói được vì sao một máy VNet khác đã peering vẫn có thể không ra IP riêng.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Managed database (CSDL được quản lý)</span><span class="v">CSDL mà nhà cung cấp lo máy chủ, vá lỗi, sao lưu; bạn lo dữ liệu và truy vấn.</span></div>
<div class="kv"><span class="k">Flexible Server</span><span class="v">Dạng triển khai hiện hành của Azure Database for PostgreSQL: một máy chủ PostgreSQL do Azure quản lý.</span></div>
<div class="kv"><span class="k">Point-in-time restore — PITR (khôi phục theo thời điểm)</span><span class="v">Quay CSDL về một mốc thời gian trong thời gian giữ bằng snapshot + nhật ký WAL; ở Azure luôn ra server mới.</span></div>
<div class="kv"><span class="k">WAL (write-ahead log — nhật ký ghi trước)</span><span class="v">Nhật ký mọi thay đổi PostgreSQL; nền tảng của PITR và nhân bản.</span></div>
<div class="kv"><span class="k">VNet integration (tích hợp mạng ảo)</span><span class="v">Đặt Flexible Server vào subnet ủy quyền; không có endpoint công cộng.</span></div>
<div class="kv"><span class="k">Private endpoint (điểm cuối riêng)</span><span class="v">Giao diện mạng có IP riêng trong VNet của bạn trỏ tới dịch vụ PaaS.</span></div>
<div class="kv"><span class="k">Delegated subnet (subnet ủy quyền)</span><span class="v">Subnet dành riêng cho một dịch vụ Azure (ở đây Microsoft.DBforPostgreSQL/flexibleServers).</span></div>
<div class="kv"><span class="k">Private DNS zone (vùng DNS riêng)</span><span class="v">Bản ghi tên → IP riêng, chỉ phân giải được từ VNet đã nối với zone.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>CSDL managed trao máy chủ, vá lỗi và sao lưu tự động cho Azure; kiểu mạng, thời gian giữ và việc diễn tập khôi phục vẫn là của bạn.</li>
<li>Code PostgreSQL ⇒ Flexible Server; code T-SQL/SQL Server ⇒ Azure SQL (Database, Managed Instance hoặc SQL Server trên VM).</li>
<li>Sao lưu giữ 7 ngày mặc định, tối đa 35; khôi phục theo thời điểm LUÔN ra server mới; sao lưu geo-redundant chỉ chọn lúc tạo.</li>
<li>Ba kiểu mạng: public + IP cho phép, VNet integration, private endpoint — chọn kỹ trước khi tạo vì đổi sau rất hạn chế.</li>
<li>Lỗi kết nối riêng tư thường là DNS: kiểm tên có ra IP riêng trước khi nghi mật khẩu; mật khẩu có ký tự đặc biệt phải mã hoá phần trăm trong URL.</li>
<li>Dọn bằng một lệnh xoá resource group; gắn khoá chống xoá cho production.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/postgresql/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Azure Database for PostgreSQL — tài liệu</span><span class="lc-sub">Điểm vào cho Flexible Server: tổng quan, mạng, sao lưu, phiên bản được hỗ trợ.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/postgresql/backup-restore/concepts-backup-restore" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Backup and restore trong Flexible Server</span><span class="lc-sub">Thời gian giữ, snapshot + WAL, geo-redundant, công thức tính dung lượng.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/concepts-networking-private-link" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Networking: private endpoint và VNet integration</span><span class="lc-sub">Chọn kiểu mạng, DNS zone, giới hạn sau khi triển khai.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/databases" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">AWS ↔ Azure: databases</span><span class="lc-sub">Bảng đối chiếu chính thức RDS, Aurora, DynamoDB, ElastiCache.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/azure-sql/database/automated-backups-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Azure SQL Database — automated backups</span><span class="lc-sub">PITR 1–35 ngày, giữ dài hạn tới 10 năm, kiểu lưu trữ sao lưu.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/postgres/flexible-server" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">az postgres flexible-server</span><span class="lc-sub">Mọi lệnh và tham số của Azure CLI cho Flexible Server (create, restore, replica…).</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab postmortem, 31/01/2017</span><span class="lc-sub">Bài học "sao lưu chỉ có giá trị khi đã diễn tập khôi phục".</span></span>
</a>
</div>
`,
    },
    {
      title: "6.4 — Key Vault: secrets, keys, certificates, access by RBAC|||6.4 — Key Vault: bí mật, khoá, chứng chỉ, truy cập bằng RBAC",
      slug: "azd-6-4-key-vault",
      type: "LESSON",
      isFreePreview: true,
      description: "Key Vault cất bí mật, khoá và chứng chỉ: phân quyền dữ liệu bằng RBAC, app đọc bí mật bằng managed identity, xoay không gián đoạn, soft delete và purge protection, đối chiếu Secrets Manager/KMS của AWS.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.4 · Key Vault</span>
<h2>A bank vault with a sign-in book: Key Vault holds secrets, keys and certificates — and the app gets in with an identity, not a password</h2>
<p class="lead">This lesson answers one question: where should LabFlow's database password, token-signing key and TLS certificate live so that only the <em>right</em> principal can read them, every read leaves a trace, changing a password does not take the app down, and an accidental delete can be undone? When you finish you can create an <strong>Azure Key Vault</strong>, give out the right permissions with RBAC, let an app read a secret through a managed identity, rotate a secret without downtime, understand soft delete and purge protection, and map it all to the Secrets Manager/KMS you learned on AWS.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/azure-devops-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/azd-6-4-key-vault/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/azd-6-4-key-vault/</code>. The program text is in Vietnamese.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-3-bi-mat">Cloud AWS 6.3 — Secrets Manager and Parameter Store</a>: secrets must not be baked into Docker images or committed .env files; Secrets Manager keeps versioned secrets (labels AWSCURRENT/AWSPREVIOUS), encrypts with KMS, and can rotate passwords; deleting a secret starts a 7–30 day recovery window so it can be restored. <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Web Security 7.1 — Where secrets live</a> teaches the general principle. This lesson does NOT repeat any of that; it shows where Key Vault names things, splits object types, splits permissions and protects against accidental deletion <em>differently</em>.</p></div>

<p>Inside this course: <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">lesson 2.2</a> already taught roles, scopes and the control/data planes; <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">lesson 2.3</a> taught how an app requests a token with a managed identity (including a simulated Key Vault read); <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">lesson 4.3</a> introduced Key Vault references in app settings; <a href="/courses/azure-devops/learn?lessonSlug=azd-5-3-aks-deploy">lesson 5.3</a> brought Key Vault secrets into a Pod. This lesson stands on the <em>vault side</em>: what is inside Key Vault, who may open it, how to change the combination, and what happens when the vault is attacked. Right before it is <a href="/courses/azure-devops/learn?lessonSlug=azd-6-3-database">6.3 — managed databases</a> (the database password needs a home); right after it is the chapter 6 lab (<a href="/courses/azure-devops/learn?lessonSlug=azd-6-5-lab">6.5</a>).</p>

<h3>First week of an internship: "where is the database password, and who has read it?" (hypothetical)</h3>
<p>Suppose you are a DevOps intern on an outsourcing project. Your lead messages: "The client's security checklist has two questions: <em>where is the production password stored, who can read it, and is each read logged?</em> and <em>if someone deletes the secret store by mistake, can we get it back?</em> Open the project's Key Vault and help me answer."</p>
<p>You open the portal and see three tabs: Secrets, Keys, Certificates. If you only think "Key Vault = a place for passwords" you will answer half the question. The other half lives in: data permissions (not management permissions), the access log, secret versions, and two switches called <strong>soft delete</strong> and <strong>purge protection</strong>. Map of this lesson:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">AWS ↔ Azure mapping and the three object types</div><div class="lz-nsub">Secrets, keys, certificates; vault, object, version</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Who may open the vault: RBAC on the data plane</div><div class="lz-nsub">Secrets User/Officer, why Owner cannot read secrets, the old access-policy model</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">An app reads secrets with a managed identity</div><div class="lz-nsub">References in app settings, the Node SDK, and where pinning a version breaks rotation</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Rotation: secrets, keys (envelope), certificates</div><div class="lz-nsub">Zero-downtime rotation with two accounts; re-wrapping keys; expiry alerts</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Soft delete and purge protection</div><div class="lz-nsub">How long a mistaken delete can be undone, who may delete for good, reserved names</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">A lab on your account, and cuongthai.com</div><div class="lz-nsub">A command sequence with cleanup; when a .env on a VPS is still enough</div></div></div>
</div>

<h3>Analogy: a bank vault with a sign-in book</h3>
<p>A password written on a sticky note under the keyboard can be read by anyone who sits down. <strong>Key Vault</strong> is like a bank vault: only people on the list can open it, <em>every opening is written in the book</em>, the combination can be changed on a schedule without telling each customer, and if the vault is smashed the staff still keep a record for a while so it can be rebuilt. Three kinds of things live inside:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Secret</span><span class="v">Any string you want to hide: a database password, a connection string, an API key. Key Vault stores and returns exactly that string, with versions.</span></div>
<div class="kv"><span class="k">Key</span><span class="v">An RSA/EC cryptographic key for signing, wrapping, encrypting. The special part: the private key <em>never leaves the vault</em>; you send small data in and ask the vault to sign/wrap it, then get the result.</span></div>
<div class="kv"><span class="k">Certificate</span><span class="v">An X.509 certificate (such as a TLS certificate) with a lifecycle policy: create, auto-renew, warn before expiry.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Vault</span><span class="lz-v">An address like <code>https://NAME.vault.azure.net</code>; the name is globally unique; it is the main scope for permissions</span></div>
<div class="lz-layer"><span class="lz-k">Object</span><span class="lz-v">Secret <code>db-url</code>, key <code>kek-labflow</code>, certificate <code>tls-labflow</code> — each has its own name inside the vault</span></div>
<div class="lz-layer"><span class="lz-k">Version</span><span class="lz-v">Every time you write a new value you get a version with a long id (shaped like <code>/secrets/db-url/&lt;version id&gt;</code>); leave the id out and you get the latest</span></div>
<div class="lz-layer"><span class="lz-k">Attributes</span><span class="lz-v">Enabled, not-before, expires, content-type, tags — attached per version</span></div>
</div>

<h3>AWS ↔ Azure mapping for this lesson</h3>
<p>The table follows Microsoft's page <a href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">AWS to Azure services comparison</a> and what you learned on AWS; the "What differs" column is the lesson's content. No two services match 100%, so wherever it says "approximate" read it as a hint for finding documentation, not an equality.</p>
<table>
<thead><tr><th>Need</th><th>AWS</th><th>Azure</th><th>What differs</th></tr></thead>
<tbody>
<tr><td>Keep a versioned secret string</td><td>Secrets Manager</td><td>Key Vault — secrets</td><td>Azure puts secrets, keys and certificates into <em>one</em> resource type (the vault); AWS splits Secrets Manager / KMS / ACM into three services.</td></tr>
<tr><td>Cryptographic keys, wrapping data keys</td><td>KMS (customer managed key)</td><td>Key Vault — keys (Managed HSM when you need your own HSM)</td><td>Approximate. Key Vault lets you call wrap/unwrap/sign yourself; many Azure services also encrypt their data with a key you keep in Key Vault.</td></tr>
<tr><td>Certificate lifecycle</td><td>ACM</td><td>Key Vault — certificates</td><td>Approximate. ACM keeps the private key inside the service by default but has an export option (charged); Private CA certificates are exportable by design. With Key Vault, anyone who can read the secret of the same name gets the private key (when the certificate policy allows exportable — see the certificate section).</td></tr>
<tr><td>Plain, low-sensitivity configuration</td><td>Parameter Store (String)</td><td>App Configuration (or app settings)</td><td>Approximate; Key Vault is not the place for feature flags or hostnames.</td></tr>
<tr><td>Who may open it</td><td>IAM policy + key policy / resource policy</td><td>Azure RBAC on the data plane (roles such as <code>Key Vault Secrets User</code>)</td><td>You choose the RBAC or access-policy model; in the current CLI RBAC is the default (see the output below).</td></tr>
<tr><td>A book of who opened it</td><td>CloudTrail</td><td>Diagnostic settings: the <code>AuditEvent</code> log sent to Log Analytics/Storage</td><td>On Azure you must <em>turn on</em> shipping the log; see <a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">lesson 7.1</a>.</td></tr>
<tr><td>Undo a mistaken delete</td><td>Deletion recovery window of 7–30 days (can be skipped with a force-delete option)</td><td>Soft delete 7–90 days (default 90) + optional purge protection</td><td>Azure has a switch that <em>blocks even people with permission</em> from purging early (purge protection), and it cannot be turned off again.</td></tr>
<tr><td>Automatic rotation</td><td>A rotation Lambda called by Secrets Manager</td><td>Event Grid events (near expiry…) + a Function/Logic App you write; certificates have policy-driven auto-renew</td><td>Key Vault does not change your database password for you: it signals, you (or a Function) do the work.</td></tr>
</tbody>
</table>

<h3>See it directly: what the Azure CLI says about Key Vault</h3>
<p>The <code>az … --help</code> command touches no account, so you can run it right away on your machine (install the Azure CLI in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>). The block below prints real parameter names of Azure CLI 2.93.0 — your machine may have another version, so re-run it:</p>
<pre><code class="language-bash">node chay/azd-6-4-key-vault/01-az-help.mjs</code></pre>
<div class="out">az version → azure-cli 2.93.0

$ az keyvault create --help   (tham số liên quan bài này)
  --enable-rbac-authorization
  --retention-days
  --enable-purge-protection
  --sku
  --public-network-access
  --no-self-perms

Mô tả đầu của "az keyvault create":
  Command
  az keyvault create : Create a Vault or HSM.
  RBAC authorization is enabled by default. If &#96;--enable-rbac-authorization&#96; is manually
  specified to &#96;false&#96; and &#96;--no-self-perms&#96; flag is not specified, default permissions are
  created for the current user or service principal.

az keyvault (lệnh): backup, certificate, ekm-connection, key, network-rule, private-endpoint-connection, private-link-resource, region, restore, role, secret, security-domain, setting, check-name, create, delete, delete-policy, list, list-deleted, purge, recover, set-policy, show, show-deleted, update, update-hsm, wait, wait-hsm
az keyvault secret (lệnh): backup, delete, download, list, list-deleted, list-versions, purge, recover, restore, set, set-attributes, show, show-deleted
az keyvault key (lệnh): rotation-policy, backup, create, decrypt, delete, download, encrypt, get-attestation, get-policy-template, import, list, list-deleted, list-versions, purge, random, recover, restore, rotate, set-attributes, show, show-deleted, sign, verify
az keyvault certificate (lệnh): contact, issuer, pending, backup, create, delete, download, get-default-policy, import, list, list-deleted, list-versions, purge, recover, restore, set-attributes, show, show-deleted

$ az keyvault secret set --help   (tham số)
  --vault-name      [Required]
  --name -n         [Required]
  --value
  --expires
  --not-before
  --disabled
  --content-type --description</div>
<ul>
<li>The sentence "RBAC authorization is enabled by default" means a vault created with this CLI uses RBAC for data operations by default. Still write <code>--enable-rbac-authorization true</code> explicitly in scripts so readers see the intent.</li>
<li><code>--retention-days</code> takes 7 to 90, default 90: this is how long a "deleted vault can still be recovered".</li>
<li><code>--enable-purge-protection</code> has the word <em>irreversible</em> in the CLI's own description: once on, it cannot be turned off.</li>
<li>The parameter list of <code>az keyvault create</code> has no switch to turn soft delete off; the "soft-delete overview" documentation also says soft delete is always on for vaults (check that page if you need to be sure).</li>
</ul>
<p>The lifecycle commands used in this lesson all exist (parameter names come from the real <code>--help</code>):</p>
<div class="out">Tham số của các lệnh vòng đời (tên có thật trong --help):
  az keyvault delete → --name --resource-group
  az keyvault list-deleted → --resource-type
  az keyvault recover → --name --location
  az keyvault purge → --name --location
  az keyvault secret list-versions → --vault-name --name
  az keyvault secret show → --vault-name --name --version
  az keyvault secret set-attributes → --vault-name --name --enabled --expires
  az keyvault secret recover → --vault-name --name
  az keyvault secret purge → --vault-name --name
  az keyvault key rotate → --vault-name --name
  az keyvault key rotation-policy update → --vault-name --name --value
  az keyvault certificate create → --vault-name --name --policy</div>

<h3>Who may open the vault: RBAC on the data plane</h3>
<div class="callout ok"><p>Recap from <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">lesson 2.2</a> (earlier in this course): a role is assigned at a scope and inherited downward, roles add up, there is no "Deny" inside a role, and every service has two planes — <strong>control</strong> (create/delete/configure the vault) and <strong>data</strong> (read/write the secrets inside). This lesson only applies that to Key Vault.</p></div>
<p>With Key Vault the data-plane split is very visible: someone who can create or delete a vault <em>cannot necessarily</em> read the secrets inside. The data roles you meet most often:</p>
<table>
<thead><tr><th>Role</th><th>Can do</th><th>Give it to</th></tr></thead>
<tbody>
<tr><td><code>Key Vault Secrets User</code></td><td>Read secret contents (and metadata)</td><td>The managed identity of the <em>application</em></td></tr>
<tr><td><code>Key Vault Secrets Officer</code></td><td>Every operation on secrets (read, write, delete, recover) but not managing permissions</td><td>Deployment pipelines, people who operate secrets</td></tr>
<tr><td><code>Key Vault Crypto User</code></td><td>Use keys: wrap/unwrap, encrypt/decrypt, sign/verify (not create/delete keys)</td><td>Applications that encrypt data</td></tr>
<tr><td><code>Key Vault Reader</code></td><td>Read metadata only, not contents/keys</td><td>Auditors, inventory people</td></tr>
<tr><td><code>Key Vault Administrator</code></td><td>Every data operation on the vault</td><td>Very few people; prefer Officer</td></tr>
<tr><td><code>Key Vault Contributor</code></td><td>Manage the <em>vault</em> (control plane), not read data</td><td>The infrastructure team that creates/configures vaults</td></tr>
</tbody>
</table>
<p><strong>This table is not the full list of actions.</strong> It is the author's shortened summary so you can read the simulation below; each real role has more actions, and other roles (Crypto Officer, Certificates Officer…) are not in the table. Exact role names and scopes are on the page "Provide access to Key Vault keys, certificates, and secrets with Azure RBAC"; before relying on a specific action, open that role's page or run <code>az role definition list --name "Key Vault Secrets User"</code> on your machine.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Request reaches the vault</span><span class="lz-d">The app sends a token with <code>GET /secrets/db-url</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Network check</span><span class="lz-d">Does the vault firewall / private endpoint allow this caller? (see lesson 3.2)</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Data RBAC check</span><span class="lz-d">Does the identity hold a role containing <code>getSecret</code> at the vault or a parent scope?</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Attribute check</span><span class="lz-d">Is this version enabled and not time-locked?</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Return value + write the book</span><span class="lz-d">An <code>AuditEvent</code> line records who read it, when and from where.</span></div>
</div>
<p>The simulation below reads the real file <code>roles-kv.json</code> (a trimmed set of roles) and applies the rule "(DataActions − NotDataActions), additive, inherited from parent scopes". It is <strong>not</strong> real Azure — it ignores ABAC, deny assignments and the vault firewall:</p>
<pre><code class="language-bash">node chay/azd-6-4-key-vault/02-rbac-kv.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo tài liệu Azure RBAC + Key Vault RBAC guide; roles-kv.json là bản rút gọn

[1] Mặt phẳng dữ liệu: ai đọc được NỘI DUNG bí mật db-password?
an getSecret ................................. TỪ CHỐI
bao getSecret ................................ TỪ CHỐI
thuc-tap getSecret ........................... TỪ CHỐI
app-labflow getSecret ........................ CHO PHÉP  ← Key Vault Secrets User@kv-labflow-prod
ci-pipeline getSecret ........................ CHO PHÉP  ← Key Vault Secrets Officer@kv-labflow-prod
kiem-toan getSecret .......................... TỪ CHỐI
app-chi-jwt getSecret ........................ TỪ CHỐI

[2] Đọc TÊN/metadata (không đọc giá trị):
kiem-toan readMetadata ....................... CHO PHÉP  ← Key Vault Reader@kv-labflow-prod
app-labflow readMetadata ..................... CHO PHÉP  ← Key Vault Secrets User@kv-labflow-prod

[3] Ghi bí mật: app chỉ đọc, pipeline được ghi:
app-labflow setSecret ........................ TỪ CHỐI
ci-pipeline setSecret ........................ CHO PHÉP  ← Key Vault Secrets Officer@kv-labflow-prod

[4] Gán ở đúng một bí mật (app-chi-jwt) — bí mật khác thì sao?
app-chi-jwt getSecret jwt-key ................ CHO PHÉP  ← Key Vault Secrets User@kv-labflow-prod/jwt-key
app-chi-jwt getSecret db-password ............ TỪ CHỐI

[5] Khoá (keys) tách khỏi bí mật: app-ma-hoa có Crypto User:
app-ma-hoa wrapKey ........................... CHO PHÉP  ← Key Vault Crypto User@kv-labflow-prod
app-ma-hoa getSecret ......................... TỪ CHỐI

[6] Chống leo thang trong vault dùng RBAC: Contributor tự gán quyền cho mình?
bao tạo roleAssignment (tự cấp quyền) ........ TỪ CHỐI
an (Owner) tạo roleAssignment ................ CHO PHÉP  ← Owner@sub

[7] Mô hình access policy (cũ) — cùng người "bao" (Contributor ở resource group):
   bao getSecret                     TỪ CHỐI
   bao ghi vault (sửa access policy) CHO PHÉP ← Contributor@rg-prod
   bao getSecret (sau khi tự thêm)   CHO PHÉP
   ⇒ trong mô hình access policy, quyền ghi vault ở mặt phẳng điều khiển = tự cấp quyền đọc bí mật cho mình.</div>
<ul>
<li><strong>[1]</strong> The subscription Owner (<code>an</code>) can <em>not</em> read the secret: the Owner role only has control-plane rights. But Owner may assign a data role to itself ([6]) — so "cannot read" means <em>it takes a step that leaves a trace</em>, not that it is impossible.</li>
<li><strong>[3]</strong> The app has only Secrets User: it can read, not write. The pipeline has Secrets Officer: it can write. Separating roles like this is lesson 2.2's "least privilege" applied to a vault.</li>
<li><strong>[4]</strong> Assigning at exactly one secret works too (a deeper scope), but doing it for many secrets becomes a maze; the usual practice is one vault per application per environment and assignments at vault scope.</li>
<li><strong>[5]</strong> The right to use keys (Crypto User) does not allow reading secrets, and vice versa: keys and secrets have separate permissions.</li>
<li><strong>[7]</strong> The <em>access policy</em> model (old): data permissions live inside the vault's own properties, so a Contributor — someone who "only manages infrastructure" — who can edit the vault can grant themself read access to secrets. The RBAC model stops exactly that ([6]: Contributor has <code>notActions</code> that block creating role assignments). This is the main reason to use RBAC.</li>
</ul>
<div class="callout warn"><p><strong>A 403 from the vault firewall, not from a role.</strong> Step 2 of the diagram runs before step 3, so a correct role does not save you. <code>az keyvault create</code> has a <code>--public-network-access</code> parameter (see <code>01-az-help.txt</code>; <code>az keyvault network-rule</code> allows specific IPs/subnets). With public access off (or the firewall on and your IP not on the list), even you — a Secrets Officer — get a 403 from your laptop that reads like "Forbidden … Client address is not authorized and caller is not a trusted service" plus the calling IP (wording can differ by version; check on your machine). How to tell it from a missing role: a missing-role error names the <em>action</em> that was denied (like <code>…/secrets/getSecret/action</code>) and mentions propagation time; a network error names the <em>client address</em> or private link and no action (the inner code is usually <code>ForbiddenByFirewall</code> versus <code>ForbiddenByRbac</code>). With logging on, both are <code>AuditEvent</code> lines with 403, but the network one shows an unfamiliar public caller IP; a quick test is to run the same command from a machine inside the allowed network — it works ⇒ network problem, still 403 ⇒ role problem.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I'm Owner, so why 403 when reading a secret?"</strong> Owner/Contributor are <em>management</em> rights, not <em>read-the-contents</em> rights. If the vault uses RBAC, you (or your group) need a data role such as Key Vault Secrets Officer/User at vault scope, then wait for the role to propagate (it can take a few minutes) before retrying. Do not "fix" it by switching the vault to access policies or giving Administrator to the whole group; assign the smallest correct role.</p></div>

<h3>An app reads secrets with a managed identity</h3>
<div class="callout ok"><p>Recap from <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">lesson 2.3</a> (earlier in this course): a managed identity is "a badge welded to the machine"; the app asks for a token for the right service (for Key Vault the audience is <code>https://vault.azure.net</code>) without holding any key. And in <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">lesson 4.3</a>: a <code>@Microsoft.KeyVault(…)</code> reference in app settings lets the platform fill in the environment variable; without a pinned version the app gets a new version within 24 hours (per the documentation page read in that lesson); an unresolved reference gives the app the raw reference string. Not repeated here.</p></div>
<p>There are three ways for an app to get a secret, and <em>all three</em> end at the same condition: the app's identity holds <code>Key Vault Secrets User</code> on the vault.</p>
<table>
<thead><tr><th>Path</th><th>Who calls Key Vault</th><th>Choose when</th></tr></thead>
<tbody>
<tr><td>Reference in app settings (App Service, Functions)</td><td>The platform, at start/refresh</td><td>You do not want to change code; the app just reads environment variables</td></tr>
<tr><td>SDK in code (<code>@azure/keyvault-secrets</code>)</td><td>The app itself, at runtime</td><td>You need many dynamic secrets, need to pick a version, or run where references do not exist (VM, container)</td></tr>
<tr><td>Into a Pod (CSI driver + workload identity) — lesson 5.3</td><td>A component of the AKS cluster</td><td>Applications on Kubernetes</td></tr>
</tbody>
</table>
<p>The SDK path with Node (two packages: <code>@azure/identity</code> and <code>@azure/keyvault-secrets</code>; install them with npm on your machine). <code>DefaultAzureCredential</code> tries several sources in turn: on App Service it uses the managed identity, on your laptop it uses your <code>az login</code> session — so the <em>same code</em> runs in both places with no key in it:</p>
<pre><code class="language-javascript">// Cần: npm install @azure/identity @azure/keyvault-secrets   (trên máy BẠN; làn soạn không cài gói)
import { DefaultAzureCredential } from '@azure/identity';
import { SecretClient } from '@azure/keyvault-secrets';

const url = process.env.KEY_VAULT_URL; // ví dụ https://kv-lf-xxxxxxxx.vault.azure.net
const client = new SecretClient(url, new DefaultAzureCredential());

const s = await client.getSecret('db-url'); // bản mới nhất
console.log('tên:', s.name, '| phiên bản:', s.properties.version, '| hết hạn:', s.properties.expiresOn);
// KHÔNG in s.value — giá trị chỉ dùng để nối CSDL

for await (const p of client.listPropertiesOfSecretVersions('db-url')) {
  console.log('phiên bản', p.version, 'bật:', p.enabled);
}</code></pre>
<div class="callout warn"><p><strong>Pick the right identity.</strong> With a system-assigned identity the code above runs as is. With a user-assigned identity, set the environment variable <code>AZURE_CLIENT_ID</code> (or write <code>new DefaultAzureCredential({ managedIdentityClientId: '…' })</code>); otherwise the SDK does not know which identity to use and cannot get a token. Key Vault references in app settings work the same way: App Service uses the system-assigned identity by default, so if the role was granted to a user-assigned identity you must name that identity for references with the app's <code>keyVaultReferenceIdentity</code> property (check the App Service docs for how to set it in the portal, Bicep/Terraform or the CLI). Get this wrong and the app receives the raw reference string instead of the value.</p></div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account and no @azure/* packages) — on your machine you should see:</strong> after the lab below (a vault and a secret <code>db-url</code> exist), run <code>KEY_VAULT_URL=https://YOUR-VAULT.vault.azure.net node doc-bi-mat.mjs</code>: it prints the secret name, one long version id, the expiry date you set, then the list of versions with their enabled flag. If you see a 403, recheck the Secrets User/Officer role at vault scope and wait a few minutes. <strong>Done when:</strong> you see the version id <em>without</em> the secret value being printed. The file's syntax passed <code>node --check</code> (see <code>09-kiem-cu-phap.txt</code>).</p></div>
<p>The "version" part matters for rotation. The file <code>appsettings.json</code> below stands for a web app's settings: three ways to write a reference and two secrets still sitting in the configuration in clear text. The program reads that very file, parses the real <code>@Microsoft.KeyVault(SecretUri=…)</code> / <code>(VaultName=…;SecretName=…)</code> syntax and says which setting will receive a rotated value:</p>
<pre><code class="language-bash">node chay/azd-6-4-key-vault/08-kv-reference.mjs</code></pre>
<div class="out">NODE_ENV             → cấu hình thường
PORT                 → cấu hình thường
DATABASE_URL         → tham chiếu kv-labflow-prod/db-url (bản mới nhất) ⇒ nhận phiên bản mới khi xoay
JWT_SECRET           → tham chiếu kv-labflow-prod/jwt-key (bản mới nhất) ⇒ nhận phiên bản mới khi xoay
SMTP_PASSWORD        → tham chiếu kv-labflow-prod/smtp-pass GHIM phiên bản 4f1c0e9a… ⇒ xoay bí mật không có tác dụng với app
REDIS_PASSWORD       → GIÁ TRỊ THẬT nằm ngay trong app setting — nên chuyển vào Key Vault
STORAGE_ACCOUNT_KEY  → GIÁ TRỊ THẬT nằm ngay trong app setting — nên chuyển vào Key Vault

cần xử lý: 3 mục</div>
<p>This file is self-written sample data (fake vault/secret names, not a real app). The program only understands <em>syntax</em>; it calls no Azure.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — pinning the version id in a reference means rotation never reaches the app.</strong> <code>SMTP_PASSWORD</code> above ends with a 32-character version id. You rotate the secret in Key Vault (a new version), the vault is right, but the app still reads the old version because the reference points exactly at it — and when you later disable/delete the old version the app breaks. How to avoid it: write references <em>without</em> a version (take the latest), and treat "has the app received the new value?" as a checked step of the rotation procedure.</p></div>

<h3>Rotation: changing the combination without throwing customers out</h3>
<p>Rotation means changing a secret's value on a schedule or when you suspect a leak. In Key Vault, "rotate" means <em>write a new version</em> of the same secret name. But a new version in the vault is not the end: the real password lives in the database, and the app holds the old one in a cache. Two things must line up:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Change it at the target system</span><span class="lz-d">The database (or external service) accepts the new password.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Write the new version to the vault</span><span class="lz-d"><code>az keyvault secret set</code> with the same name.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The app picks it up</span><span class="lz-d">When its cache expires (SDK) or when the platform refreshes (reference).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Retire the old one</span><span class="lz-d">Only when you are sure nobody uses it: disable the old version.</span></div>
</div>
<p>If steps 1 and 2 happen <em>in place</em> with a single account, there is a window where the app still holds the old password after the database changed — the window equals the cache time. The standard approach in Key Vault's documentation for services with two sets of credentials is to <strong>alternate two accounts</strong>: there is always one "active" account and one "standby"; each rotation changes only the standby's password and moves the vault to it, and the old account is changed only after every app has passed its cache lifetime. The simulation below uses a real <code>node:http</code> server at <code>127.0.0.1:20450</code> playing a database that checks passwords; the "vault" is a JS object and time is logical <em>ticks</em> (not seconds) — it keeps "latest version wins", a 4-tick cache and the two rotation styles; it <strong>ignores</strong> the real Key Vault and network latency:</p>
<pre><code class="language-bash">node chay/azd-6-4-key-vault/03-xoay.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Key Vault/CSDL thật) — "CSDL" là server node:http thật trên 127.0.0.1:20450; "vault" là đối tượng JS; thời gian tính bằng nhịp logic

=== A. Đổi mật khẩu tại chỗ (một tài khoản) ===
  nhịp  0  app dùng app_a/v1  lỗi 0/3  
  nhịp  1  app dùng app_a/v1  lỗi 0/3  
  nhịp  2  app dùng app_a/v1  lỗi 0/3  
  nhịp  3  app dùng app_a/v1  lỗi 0/3  
  nhịp  4  app dùng app_a/v1  lỗi 0/3  
  nhịp  5  app dùng app_a/v1  lỗi 3/3  ← xoay: DB và vault cùng đổi sang pw-a-2
  nhịp  6  app dùng app_a/v1  lỗi 3/3  
  nhịp  7  app dùng app_a/v1  lỗi 3/3  
  nhịp  8  app dùng app_a/v2  lỗi 0/3  
  nhịp  9  app dùng app_a/v2  lỗi 0/3  
  nhịp 10  app dùng app_a/v2  lỗi 0/3  
  nhịp 11  app dùng app_a/v2  lỗi 0/3  
  nhịp 12  app dùng app_a/v2  lỗi 0/3  
  nhịp 13  app dùng app_a/v2  lỗi 0/3  
  tổng: thành công 33, thất bại 9, số lần app đọc vault 4

=== B. Hai tài khoản luân phiên (xoay không gián đoạn) ===
  nhịp  0  app dùng app_a/v1  lỗi 0/3  
  nhịp  1  app dùng app_a/v1  lỗi 0/3  
  nhịp  2  app dùng app_a/v1  lỗi 0/3  
  nhịp  3  app dùng app_a/v1  lỗi 0/3  
  nhịp  4  app dùng app_a/v1  lỗi 0/3  
  nhịp  5  app dùng app_a/v1  lỗi 0/3  ← xoay bước 1: đổi mật khẩu app_b, vault trỏ app_b (app_a vẫn còn hiệu lực)
  nhịp  6  app dùng app_a/v1  lỗi 0/3  
  nhịp  7  app dùng app_a/v1  lỗi 0/3  
  nhịp  8  app dùng app_b/v2  lỗi 0/3  
  nhịp  9  app dùng app_b/v2  lỗi 0/3  
  nhịp 10  app dùng app_b/v2  lỗi 0/3  ← xoay bước 2: sau &gt; TTL cache mới đổi mật khẩu app_a (cũ)
  nhịp 11  app dùng app_b/v2  lỗi 0/3  
  nhịp 12  app dùng app_b/v2  lỗi 0/3  
  nhịp 13  app dùng app_b/v2  lỗi 0/3  
  tổng: thành công 42, thất bại 0, số lần app đọc vault 4</div>
<ul>
<li>Style A (change in place): from the rotation (tick 5) until the cache expires (tick 8) the app sends the old password and gets 401 — 3 ticks × 3 requests = 9 failed requests. That number belongs only to this simulation (4-tick cache); in practice it equals the app's cache time.</li>
<li>Style B (two accounts): 0 failures. The app keeps using <code>app_a</code> until its cache expires, the vault already points to <code>app_b</code> so the next load switches to <code>app_b</code>; only once it is certain (tick 10 &gt; cache time) is <code>app_a</code>'s password changed.</li>
<li>The number of vault reads is 4 in both: the cache still works, so Key Vault is not called on every request (a vault has request-rate limits; beyond them it returns 429 — see the "service limits/throttling" page).</li>
</ul>
<h4>Warn before expiry</h4>
<p>A secret does not know it is "about to expire" unless you set the <code>expires</code> attribute (<code>--expires</code> on <code>az keyvault secret set</code>, see <code>01-az-help.txt</code>). With an expiry, Key Vault emits events through <strong>Event Grid</strong> (for example the types <code>Microsoft.KeyVault.SecretNearExpiry</code> and <code>CertificateNearExpiry</code>; check the exact names on the page "Azure Key Vault as Event Grid source") so you can wire them to a rotation Function or to an email/Teams alert (lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">7.3</a>). Key Vault does <em>not</em> change your database password itself — that is step 1.</p>

<h3>Rotating keys: envelope encryption and re-wrap</h3>
<p>A key is not something you "read out" like a secret. The typical pattern is <strong>envelope encryption</strong>: the app generates a random data key (DEK) to encrypt the data (fast, local), then asks Key Vault to <em>wrap</em> that DEK with a key-encryption key (KEK) that lives in the vault. Only the wrapped DEK is stored next to the data; the KEK never leaves the vault. When you rotate the KEK you do not re-encrypt the whole data store: you only <em>re-wrap</em> the tiny DEKs.</p>
<pre><code class="language-javascript">// Cần: npm install @azure/identity @azure/keyvault-keys   (trên máy BẠN)
import { DefaultAzureCredential } from '@azure/identity';
import { KeyClient } from '@azure/keyvault-keys';
import crypto from 'node:crypto';

const cred = new DefaultAzureCredential();
const keys = new KeyClient(process.env.KEY_VAULT_URL, cred);
const kek = await keys.createKey('kek-labflow', 'RSA'); // khoá bọc (KEK), khoá riêng không ra khỏi vault
const kms = keys.getCryptographyClient(kek.name);        // dùng phiên bản mới nhất

const dek = crypto.randomBytes(32);                       // khoá dữ liệu (DEK), dùng với AES-256-GCM ở app
const { result: boc } = await kms.wrapKey('RSA-OAEP-256', dek);
// lưu "boc" cạnh dữ liệu; để mở: kms.unwrapKey('RSA-OAEP-256', boc)
console.log('DEK đã bọc:', boc.length, 'byte; KEK:', kek.properties.version);</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account and @azure/keyvault-keys is not installed) — on your machine you should see:</strong> one line printing the length of the wrapped DEK (with an RSA 2048 key typically 256 bytes) and the KEK's version id. You need the role <code>Key Vault Crypto Officer</code> to create the key and <code>Key Vault Crypto User</code> to wrap/unwrap (check the role names on the RBAC guide page). <strong>Done when:</strong> it finishes without a 403 and you can explain why no private key appears anywhere in the code.</p></div>
<p>Because the authoring machine has no Key Vault, the simulation below uses real <code>node:crypto</code> for AES-256-GCM and RSA-OAEP (SHA-256), while the "vault" is a JS class exposing only wrap/unwrap and remembering several key versions. It shows the real idea: a record remembers "I was wrapped with which version"; rotating the KEK = creating a new version; re-wrapping changes the wrapped key but <em>the ciphertext stays the same</em>; and disabling an old version too early loses data that was not re-wrapped:</p>
<pre><code class="language-bash">node chay/azd-6-4-key-vault/04-envelope.mjs</code></pre>
<div class="out">MÔ PHỎNG Key Vault (khoá RSA giữ trong đối tượng cục bộ); phần mã hoá AES-256-GCM và RSA-OAEP chạy THẬT bằng node:crypto

1) Mã hoá một bản ghi nhạy cảm bằng khoá dữ liệu (DEK) ngẫu nhiên, rồi nhờ vault BỌC DEK bằng khoá KEK
   bản mã sha256=9e22706b3d57  DEK đã bọc: 256 byte  bọc bằng kek-labflow/v1
   giải mã: OK → số thẻ sinh viên: demo-0001

2) Xoay KEK: tạo phiên bản v2. Bản ghi cũ vẫn ghi "tôi bọc bằng v1"
   KEK mới nhất: v2; r1 bọc bằng v1, r2 bọc bằng v2
   giải mã r1 (v1): OK → số thẻ sinh viên: demo-0001
   giải mã r2 (v2): OK → bản ghi mới sau khi xoay

3) Re-wrap r1 sang v2: mở DEK bằng v1, bọc lại bằng v2 — bản mã dữ liệu KHÔNG đổi
   bản mã: 9e22706b3d57 → 9e22706b3d57 (giữ nguyên);  DEK đã bọc: 555b61b7416e → 597fbe7b74b6 (đổi)

4) Tắt phiên bản v1 (giả lập vô hiệu/xoá khoá cũ)
   giải mã r1 (đã re-wrap sang v2): OK → số thẻ sinh viên: demo-0001
   giải mã r2 (v2): OK → bản ghi mới sau khi xoay
   giải mã bản ghi bọc bằng v1 chưa re-wrap: LỖI → khoá kek-labflow/v1 đã tắt — không mở được
   ⇒ xoay khoá ≠ xoá khoá cũ: phải re-wrap hết dữ liệu cũ trước khi tắt phiên bản cũ.</div>
<p>The hashes above are one run (keys are random, so your machine prints different values), but the "unchanged"/"changed" lines and the OK/ERROR lines will match. Lesson: <strong>rotating a key is not deleting the old key</strong>; disable the old version only after re-wrapping everything, or when you are sure no data still needs it.</p>
<p>Keys in Key Vault also have an automatic rotation policy (<code>az keyvault key rotation-policy update --value …</code>, and <code>az keyvault key rotate</code> to rotate now; both exist in the CLI, see the output above). The policy creates a new key version — it does <em>not</em> re-wrap your data.</p>

<h3>Certificates: three "faces" of one object</h3>
<p>A certificate in Key Vault actually shows three faces: the <strong>certificate</strong> (the public part), the <strong>key</strong> (the certificate's private key, reached through the keys API; it can only be exported if the certificate policy allows <code>exportable</code>) and the <strong>secret</strong> (a PFX/PEM bundle that contains the private key too and can be read out, so a server can download and use it). Security consequence: for an exportable certificate, anyone who can read the <em>secret with the same name</em> gets the private key; with a non-exportable certificate the private key never leaves the vault and can only be used through the keys API (sign, decrypt). Use the real <code>openssl</code> to build the ingredients and see it (the key is generated in a temporary folder and deleted, never printed):</p>
<pre><code class="language-bash">node chay/azd-6-4-key-vault/05-chung-chi.mjs</code></pre>
<div class="out">$ openssl version
OpenSSL 4.1.0 23 Oct 2026 (Library: OpenSSL 4.1.0 23 Oct 2026)

1) Ba "mặt" của một chứng chỉ trong Key Vault (đếm khối PEM, không in nội dung):
   certificate (phần công khai) : có khối CERTIFICATE = true | không chứa khoá riêng = true
   key/secret (gói PFX)         : gói PFX chứa khoá riêng = true | chứa cả chứng chỉ = true
   ⇒ lấy "secret" cùng tên = lấy cả khoá riêng; vì vậy quyền Secrets User trên vault chứa chứng chỉ là quyền RẤT mạnh.

2) Thông tin đọc từ chính chứng chỉ:
   subject=CN=labflow.example.test
   notAfter=Dec 29 16:13:12 2026 GMT

3) Bộ kiểm hết hạn (ngưỡng cảnh báo 30 ngày):
   tls-labflow (chứng chỉ vừa sinh)     còn   19 ngày  → SẮP HẾT HẠN — xoay ngay
   jwt-signing-key                      còn  200 ngày  → ổn
   thuc-te-cu                           còn   -3 ngày  → ĐÃ HẾT HẠN

(đã xoá thư mục tạm: true )</div>
<p>Block 3 is an expiry checker imitating what Event Grid + alerts do for you: the "19 days left" line comes from the certificate just generated (valid 20 days); the other two lines are made-up data to show the threshold. For a certificate managed by Key Vault you set a policy (<code>az keyvault certificate get-default-policy</code> prints a sample policy for a self-signed certificate; <code>az keyvault certificate create --policy …</code> creates from a policy): validity period, an action at a given percentage or number of days before expiry (auto-renew or email), and the issuer (self-signed, or an integrated CA such as DigiCert/GlobalSign — check the "certificate issuers" documentation).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — granting Secrets User on a vault that holds certificates also grants the certificates' private keys.</strong> If an app only needs to download a TLS certificate, give certificates their own vault (or scope), not the vault that holds database secrets. Azure services that fetch certificates from a vault (App Service, Application Gateway, Front Door) also need the right kind of permission — read each service's page.</p></div>

<h3>Soft delete and purge protection: two different safety nets</h3>
<p>These two are often lumped together, but they answer different questions:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Soft delete</span><span class="v">"Can I get it back after a mistaken delete?" A deleted vault/secret only moves into a <em>deleted</em> state for the retention period (7–90 days, default 90) and can be recovered. Always on.</span></div>
<div class="kv"><span class="k">Purge protection</span><span class="v">"Even people with permission cannot delete for good early." When on, nobody (Owner included) can purge before the retention period ends. Optional; once on it cannot be turned off.</span></div>
<div class="kv"><span class="k">Purge</span><span class="v">Permanently deleting an object/vault that is in the deleted state; <code>az keyvault purge</code>, <code>az keyvault secret purge</code>.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Active</span><span class="lz-t">In use</span><span class="lz-d">Normal reads/writes.</span></div>
<div class="lz-step"><span class="lz-k">Delete</span><span class="lz-t">Deleted (soft-deleted)</span><span class="lz-d">Unusable; the name stays reserved; still recoverable.</span></div>
<div class="lz-step"><span class="lz-k">Recover</span><span class="lz-t">Back to Active</span><span class="lz-d"><code>az keyvault recover</code> / <code>secret recover</code>.</span></div>
<div class="lz-step"><span class="lz-k">Purge or retention ends</span><span class="lz-t">Gone for good</span><span class="lz-d">Without purge protection you can purge right away. With it, only the service's own cleanup after the retention period removes it.</span></div>
</div>
<p>The simulation applies exactly those rules (per the soft-delete overview documentation and the CLI parameter descriptions printed above; time is logical days; real error messages and child objects are ignored). Vault A is lab-style (7 days, no purge protection); vault B is production-style (90 days, purge protection on):</p>
<pre><code class="language-bash">node chay/azd-6-4-key-vault/06-soft-delete.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Key Vault thật) — quy tắc theo tài liệu soft-delete-overview và mô tả tham số az keyvault create; thời gian = ngày logic

--- Vault A: giữ 7 ngày, KHÔNG bật purge protection (kiểu lab) ---
ngày   0  tạo kv-lab-a (retention 7)                   OK
ngày   0  xoá kv-lab-a                                 OK
ngày   1  tạo lại cùng tên kv-lab-a                    TỪ CHỐI — tên đang được giữ chỗ bởi vault đã xoá (soft-deleted)
ngày   1  recover kv-lab-a                             OK
ngày   1  xoá lần nữa                                  OK
ngày   2  purge kv-lab-a                               OK
ngày   2  tạo lại cùng tên kv-lab-a                    OK

--- Vault B: giữ 90 ngày, BẬT purge protection (kiểu production) ---
ngày   2  tạo kv-prod-b (retention 90, purge protection) OK
ngày   2  thử tắt purge protection                     TỪ CHỐI — không thể tắt purge protection sau khi đã bật
ngày   2  xoá kv-prod-b (nhầm tay)                     OK
ngày   3  purge kv-prod-b (kẻ xấu hoặc lỡ tay)         TỪ CHỐI — purge protection đang bật — phải chờ hết 90 ngày (còn 89 ngày)
ngày   3  tạo lại cùng tên kv-prod-b                   TỪ CHỐI — tên đang được giữ chỗ bởi vault đã xoá (soft-deleted)
ngày  13  recover kv-prod-b (cứu được)                 OK
ngày  13  xoá lần nữa                                  OK
ngày 102  tạo lại cùng tên kv-prod-b (còn 1 ngày giữ)  TỪ CHỐI — tên đang được giữ chỗ bởi vault đã xoá (soft-deleted)
   (ngày 103) dịch vụ tự dọn "kv-prod-b" khi hết 90 ngày giữ
ngày 103  tạo lại cùng tên kv-prod-b (đã hết hạn giữ)  OK</div>
<ul>
<li>Vault A: after deletion, <em>re-creating the same name is refused</em> because the name is reserved; to reuse it right away you must purge. This is exactly what you will meet when cleaning up a lab (the resource group is deleted but the vault "stays behind" in the deleted state).</li>
<li>Vault B: purge is blocked even though the person deleting is the owner — neither an attacker with permission nor a careless script can wipe it within 90 days; recovery works.</li>
<li>No shortcut: purge protection cannot be turned off; to shorten the retention you create a new vault with another value (keeping the principle "set at creation"; check the page about whether retention can be changed after creation).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — enabling purge protection on a lab vault and then being unable to clean it.</strong> A vault with purge protection that is deleted sits there until the retention ends, its name reserved and impossible to purge — harmless for money but it pollutes the name and causes "name already used" errors when you re-run your script. For labs: <code>--retention-days 7</code>, <em>no</em> purge protection. For production: turn it on, and put it in your infrastructure code (see main.tf below) so every new vault has it.</p></div>

<h3>The attacker's corner and lessons from incidents</h3>
<p><strong>(1) A secret leaks into git.</strong> The most familiar path needs no "hack" of Key Vault: paste a key into <code>.env</code>, commit it by accident. Gitleaks (a secret scanner) catches it by per-type patterns. Below is a temporary git repository in <code>tmp/</code> with two fake strings <em>generated at run time by code</em> (no string shaped like a real token is in this lesson's file); gitleaks 8.30.1 ran for real:</p>
<pre><code class="language-bash">node chay/azd-6-4-key-vault/07-gitleaks.mjs</code></pre>
<div class="out">$ gitleaks git --redact -v   (trên kho tạm, 1 commit chứa .env)
Finding:     =REDACTED
RuleID:      azure-ad-client-secret
File:        .env
Line:        2
Finding:     GHCR_TOKEN=REDACTED
RuleID:      generic-api-key
File:        .env
Line:        3
WRN leaks found: 2</div>
<p>An honest note: one pattern was recognised as <code>azure-ad-client-secret</code>, the other only hit the generic rule <code>generic-api-key</code> — gitleaks does not catch everything. A scanner is the second layer; the first layer is having no secret to paste into <code>.env</code> (managed identity). Secret scanning in pipelines will be taught in the <a href="/courses/devsecops">DevSecOps</a> course (in preparation).</p>
<p><strong>(2) A signing key — the most expensive secret.</strong> The Storm-0558 incident (MSRC, 07/2023) showed that a stolen signing key is much worse than a leaked password; the details exactly as the MSRC page states them are in <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">lesson 2.4</a> and are not repeated here. What to take away: signing/wrapping keys belong in a vault with <em>permission to use, not to export</em>, with versions and rotation.</p>
<p><strong>(3) Mistaken deletion and backups never tried.</strong> GitLab.com on 31/01/2017: according to their official postmortem, a mistaken deletion on the primary database host permanently lost data from about 17:20 to 00:00 UTC, and several backup mechanisms turned out not to work as assumed; the usable copy was a snapshot an engineer had taken by hand some hours earlier. GitLab does not use Key Vault — this was a database backup incident, so the lesson that applies is <em>rehearse the recovery</em>, not a product feature. Takeaway for Key Vault: soft delete only has value if you have <em>tried recovering</em> (the lab below has that step), and purge protection is the guard against exactly that kind of slip. (Source: <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab postmortem</a>.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating "there is a log" as "it is monitored".</strong> Key Vault writes the <code>AuditEvent</code> log only if you turn on diagnostic settings and send it somewhere. If you do not, after an incident nobody can answer "who read this secret and when". Turn it on from day one, send it to Log Analytics (lesson 7.1), and alert on unusual operations (vault delete, purge).</p></div>

<h3>Lab on your own account (a command sequence with cleanup)</h3>
<p>You need: the account + budget + Azure CLI set up in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>. Run in an empty folder; everything lives in a dedicated resource group so one command deletes it. Key Vault is priced by operations and by key/certificate type — see the official pricing page, this lesson copies no numbers. The lab creates no servers, so it is very cheap, but you still clean up at the end.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Create a resource group + vault (RBAC, 7-day retention)</div><div class="lz-nsub">Give yourself the Secrets Officer role at vault scope</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Write a secret, rotate it into a new version</div><div class="lz-nsub">Look at list-versions, read the latest, disable the old one</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Delete the secret then recover; delete the vault then purge</div><div class="lz-nsub">See soft delete and the reserved name yourself</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Run doc-bi-mat.mjs (optional) and clean up</div><div class="lz-nsub">Delete the resource group; check no vault remains in the deleted state</div></div></div>
</div>
<p><strong>Step 1 — create the vault.</strong> A vault name must be globally unique, so the script generates a random suffix. The role-assignment command needs Owner/User Access Administrator at the scope (in your own learning account that is usually you):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 6.4 bước 1: tạo resource group + Key Vault dùng RBAC, rồi tự cấp quyền ghi bí mật cho chính bạn.
set -euo pipefail
RG=rg-labflow-kv
LOC=southeastasia
KV="kv-lf-$(openssl rand -hex 4)"   # tên vault phải duy nhất toàn cầu, 3–24 ký tự
echo "export KV=$KV RG=$RG LOC=$LOC" &gt; .kv-env
az group create --name "$RG" --location "$LOC" --tags owner=ten-ban env=lab
az keyvault create --name "$KV" --resource-group "$RG" --location "$LOC" &#92;
  --enable-rbac-authorization true --retention-days 7
KV_ID=$(az keyvault show --name "$KV" --query id --output tsv)
ME=$(az ad signed-in-user show --query id --output tsv)
# Owner của subscription KHÔNG tự đọc/ghi được bí mật: cần role ở mặt phẳng dữ liệu
az role assignment create --assignee-object-id "$ME" --assignee-principal-type User &#92;
  --role "Key Vault Secrets Officer" --scope "$KV_ID"
echo "Đã tạo $KV. Đợi vài phút (có thể tới 10 phút) cho quyền có hiệu lực rồi chạy lab-2-bi-mat.sh"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>az group create</code> prints JSON whose <code>provisioningState</code> is <code>Succeeded</code>; <code>az keyvault create</code> prints a vault JSON where <code>properties.enableRbacAuthorization</code> is <code>true</code>, <code>enableSoftDelete</code> is on and <code>softDeleteRetentionInDays</code> is 7; the role-assignment command prints a role assignment for your own identity. <strong>Done when:</strong> <code>az keyvault show --name "&#36;KV" --query properties.enableRbacAuthorization</code> prints <code>true</code>. (Field names follow the Azure Resource Manager data model; if your CLI prints differently, compare with <code>az keyvault show</code>.)</p></div>
<p><strong>Step 2 — secret, versions, disabling.</strong> Run it once the permissions are effective (if you get 403, wait and rerun; it can take up to 10 minutes):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 6.4 bước 2: ghi bí mật, xoay (phiên bản mới), đọc đúng phiên bản, vô hiệu hoá một phiên bản.
set -euo pipefail
# shellcheck disable=SC1091
source .kv-env
az keyvault secret set --vault-name "$KV" --name db-url --value 'postgres://demo:mat-khau-1@host/labflow' &#92;
  --expires "$(date -u -v+90d +%Y-%m-%dT%H:%M:%SZ 2&gt;/dev/null || date -u -d '+90 days' +%Y-%m-%dT%H:%M:%SZ)" &#92;
  --query '{id:id,het_han:attributes.expires}' --output json
az keyvault secret set --vault-name "$KV" --name db-url --value 'postgres://demo:mat-khau-2@host/labflow' &#92;
  --query id --output tsv
az keyvault secret list-versions --vault-name "$KV" --name db-url &#92;
  --query '[].{phien_ban:id,bat:attributes.enabled}' --output table
# bản mới nhất (không chỉ định version)
az keyvault secret show --vault-name "$KV" --name db-url --query value --output tsv
# vô hiệu hoá phiên bản cũ (lấy mã phiên bản thứ hai trong danh sách tuỳ ngày tạo)
OLD=$(az keyvault secret list-versions --vault-name "$KV" --name db-url --query 'sort_by([],&amp;attributes.created)[0].id' --output tsv)
az keyvault secret set-attributes --id "$OLD" --enabled false</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> the first set prints the secret id with the expiry date (90 days from today); the second set prints an id that is <em>different</em> only at the end (the new version id); <code>list-versions</code> prints a two-row table, both enabled; the <code>show</code> command prints a string containing <code>mat-khau-2</code>; after <code>set-attributes</code>, running <code>list-versions</code> again shows one version disabled. <strong>Done when:</strong> you can point to the two versions and say which one the app reads if the id is not pinned.</p></div>
<p><strong>Step 3 — delete, recover, purge.</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 6.4 bước 3: soft delete — xoá bí mật, thấy nó nằm "đã xoá", khôi phục; rồi xoá vault và purge.
set -euo pipefail
# shellcheck disable=SC1091
source .kv-env
az keyvault secret delete --vault-name "$KV" --name db-url --query '{xoa_luc:deletedDate,se_bi_xoa_han:scheduledPurgeDate}' --output json
az keyvault secret list-deleted --vault-name "$KV" --query '[].name' --output tsv
sleep 15   # xoá là thao tác bất đồng bộ; chờ một chút trước khi khôi phục
az keyvault secret recover --vault-name "$KV" --name db-url
az keyvault secret show --vault-name "$KV" --name db-url --query name --output tsv
# xoá cả vault: tên vault vẫn bị giữ chỗ vì đang ở trạng thái soft-deleted
az keyvault delete --name "$KV" --resource-group "$RG"
az keyvault list-deleted --query "[?name=='$KV'].{ten:name,purge_protection:properties.purgeProtectionEnabled,het_han:properties.scheduledPurgeDate}" --output table
az keyvault purge --name "$KV" --location "$LOC"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> after <code>secret delete</code>, the JSON has a deletion date and a scheduled purge date; <code>list-deleted</code> lists <code>db-url</code>; after <code>recover</code> the <code>show</code> command prints <code>db-url</code> again; after <code>keyvault delete</code> the vault appears in <code>keyvault list-deleted</code> (a one-row table); after <code>purge</code> the vault disappears from the deleted list. If the purge reports that the vault is still within retention because of purge protection, your lab turned that switch on — stop and re-read the trap above. <strong>Done when:</strong> you have personally moved a secret from "deleted" back to "in use".</p></div>
<p><strong>Step 4 — clean up.</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 6.4 dọn: xoá resource group (vault nếu còn sẽ rơi vào trạng thái soft-deleted — purge để giải phóng tên).
set -euo pipefail
# shellcheck disable=SC1091
source .kv-env
az group delete --name "$RG" --yes --no-wait
echo "Đang xoá $RG. Vài phút sau kiểm tra:"
echo "  az group exists --name $RG                  # phải in false"
echo "  az keyvault list-deleted --query &#92;"[?name=='$KV'].name&#92;" --output tsv   # còn tên ⇒ az keyvault purge --name $KV --location $LOC"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> after a few minutes <code>az group exists</code> prints <code>false</code>, and <code>list-deleted</code> no longer contains your vault name (if it does, run <code>az keyvault purge</code> as the script suggests). <strong>Done when:</strong> both checks are clean.</p></div>

<h3>The same idea as infrastructure code (Terraform azurerm)</h3>
<p>This is how a vault and its permissions should be built for real work: permissions granted to the app's identity at vault scope, retention and purge protection as parameters of the code rather than checkboxes. The file passed <code>terraform fmt -check</code> (see the output below); <code>init/plan/apply</code> with the azurerm provider needs to download the provider and touch Azure, so it is <strong>not run in this lesson</strong>. The attribute <code>rbac_authorization_enabled</code> belongs to azurerm 4.x (3.x called it <code>enable_rbac_authorization</code>); check the provider page for the version you pin. Terraform in depth is in <a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">lesson 10.2</a>.</p>
<pre><code class="language-text">terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~&gt; 4.0"
    }
  }
}

variable "subscription_id" {
  type        = string
  description = "Azure subscription ID (azurerm 4.x requires it)"
}

variable "app_principal_id" {
  type        = string
  description = "Object ID of the app's managed identity"
}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
}

data "azurerm_client_config" "current" {}

resource "azurerm_resource_group" "kv" {
  name     = "rg-labflow-kv"
  location = "southeastasia"
  tags = {
    owner = "cuong"
    env   = "lab"
  }
}

resource "azurerm_key_vault" "main" {
  name                       = "kv-labflow-demo01"
  location                   = azurerm_resource_group.kv.location
  resource_group_name        = azurerm_resource_group.kv.name
  tenant_id                  = data.azurerm_client_config.current.tenant_id
  sku_name                   = "standard"
  rbac_authorization_enabled = true
  soft_delete_retention_days = 7
  purge_protection_enabled   = false
}

# The app reads secrets: Secrets User, scoped to this one vault
resource "azurerm_role_assignment" "app_reads" {
  scope                = azurerm_key_vault.main.id
  role_definition_name = "Key Vault Secrets User"
  principal_id         = var.app_principal_id
}

# Whoever runs Terraform writes secrets: Secrets Officer
resource "azurerm_role_assignment" "deployer_writes" {
  scope                = azurerm_key_vault.main.id
  role_definition_name = "Key Vault Secrets Officer"
  principal_id         = data.azurerm_client_config.current.object_id
}

resource "azurerm_key_vault_secret" "db_url" {
  name            = "db-url"
  value           = "placeholder-set-by-pipeline"
  key_vault_id    = azurerm_key_vault.main.id
  expiration_date = "2027-06-30T00:00:00Z"
  depends_on      = [azurerm_role_assignment.deployer_writes]
  lifecycle {
    ignore_changes = [value]
  }
}</code></pre>
<div class="out">terraform fmt -check main.tf                   OK</div>
<p>The line <code>lifecycle { ignore_changes = [value] }</code> is a design choice: Terraform creates the place that holds the secret, while the <em>real value</em> is written by the pipeline/operator — so the value stays out of the code files and out of the state. (Terraform state can hold secret values in clear text if you put them in the code; that is why real secrets do not go there.)</p>
<div class="out">node --check doc-bi-mat.mjs                    OK
node --check bao-boc-khoa.mjs                  OK
shellcheck lab-1-tao.sh                        OK
shellcheck lab-2-bi-mat.sh                     OK
shellcheck lab-3-xoa.sh                        OK
shellcheck lab-4-don.sh                        OK</div>
<p>The syntax of the two SDK files above and of the four lab scripts passed real <code>node --check</code> and <code>shellcheck</code> as shown — this proves only <em>syntax</em>, not that they run correctly on Azure.</p>

<h3>What if…?</h3>
<ul>
<li><strong>What if the app gets 403 when reading a secret?</strong> In order: is the app's identity enabled → is <code>Key Vault Secrets User</code> assigned at vault scope (right identity, right vault) → a freshly assigned role needs time to propagate → does the vault firewall/private endpoint block the caller → is the vault on access policies (roles are ignored). Quick way to tell: a missing-role error names the denied action (<code>…/getSecret/action</code>), a firewall error says "Client address is not authorized" plus the IP (see the box "A 403 from the vault firewall" in the RBAC section). Do not guess: read the error message and the <code>AuditEvent</code> line if logging is on.</li>
<li><strong>What if you delete the resource group that contains the vault?</strong> The vault falls into the deleted state, its name reserved. <code>recover</code> brings back the vault and its secrets but <strong>not the role assignments</strong> (nor Event Grid subscriptions): according to the documentation you must assign <code>Key Vault Secrets User</code> to the app again, otherwise the app still gets 403 even though the vault is back. With purge protection you cannot clear it until retention ends. Production should have a delete lock (lesson 1.3) and purge protection.</li>
<li><strong>What if a secret leaks?</strong> Rotate immediately (steps 1–4 of the rotation section), disable the leaked version, then read the access log to see who read it. Changing a secret does not recall what was already copied, so the order is: <em>cut off the old value's path</em> first, investigate after.</li>
<li><strong>What if one vault serves every environment?</strong> Dev can read prod's secrets. One vault per environment, permissions granted to groups.</li>
<li><strong>What if the app calls Key Vault on every request?</strong> Slow, and it may get 429. Read once at startup or cache with a limit (as in the rotation simulation above).</li>
</ul>

<h3>How does cuongthai.com do this today, and when is Key Vault worth it?</h3>
<div class="note-ct"><p>From the real situation of cuongthai.com: secrets sit in <code>/opt/…/.env</code> on the VPS, Docker images are built on the home machine and the VPS only pulls them; once a test run on a personal machine used real R2 keys, leaving test junk in the production bucket (10/10/2026), and the fix was a "sandbox" for non-production environments.</p></div>
<ul>
<li><strong>With one operator and one VPS</strong>, a tightly permissioned <code>.env</code> (readable only by the user running the service) plus a backup of the secrets kept off the machine is reasonable; there is no reason to add Key Vault just because it "sounds professional".</li>
<li><strong>Key Vault starts to be worth it when</strong>: several people read secrets but roles must be separated (who reads, who writes); you need a "who read it when" book; you need versioned rotation with rollback; or the client demands an audit. The lesson from 10/10: <em>separate environments by permission</em> — a dev machine must not be able to read prod's vault.</li>
<li><strong>A real boundary:</strong> a VPS outside Azure has no built-in managed identity; to read Key Vault from there you must hand it a credential — a "secret to open the secret store". Machines outside Azure can use Azure Arc to get an identity (check the "Arc-enabled servers managed identity" documentation). Managed identity only makes full sense when the workload <em>runs inside</em> Azure — which is why Key Vault fits best with App Service/AKS/VMs on Azure.</li>
</ul>

<h3>How companies do it</h3>
<ul>
<li><strong>One vault per environment</strong> (dev/staging/prod), in the application's own resource group; tags for owner, environment and cost.</li>
<li><strong>RBAC, assigned to groups and application identities</strong>: app → Secrets User; pipeline → Secrets Officer; humans kept few, using Entra groups and time-limited access when needed.</li>
<li><strong>Soft delete + purge protection on in production</strong>, often enforced by Azure Policy; the vault sits behind a private endpoint with public access off (lesson 3.2).</li>
<li><strong>Diagnostic settings on from day one</strong>, sent to Log Analytics; alerts for delete/purge and for unusual 403s.</li>
<li><strong>Secrets have clear expiry dates</strong> + near-expiry alerts; passwords rotate with the two-account procedure or by a rotation Function.</li>
<li><strong>Infrastructure code</strong> (Bicep/Terraform) creates the vault and assigns permissions, secret values are written separately by a pipeline/authorised person (and the pipeline authenticates with workload identity federation — lesson 9.4 — holding no secret to open the vault).</li>
<li><strong>An intern in week one</strong> usually gets only Reader/Key Vault Reader: you can see the list of secrets and metadata, not read values. A sensible first task: build a table of "which secret / expires when / who can read it / is the version pinned" and ask your mentor about anything off-standard. Every change is tied to a work item (Boards, chapter 8).</li>
</ul>

<h3>What interviewers will ask</h3>
<p><strong>1. (Intern/fresher) What is Key Vault for, and why not keep the password in app settings or in git?</strong><br>Model answer: Key Vault stores secrets, keys and certificates; read access is separated by identity, with versions, an access log and soft delete. In app settings, anyone who can read the configuration sees it; in git it stays in history and a leak means rotating. Follow-up: "So does the app know a password to open Key Vault?" — no; the app uses a managed identity and Azure issues a token for that identity. Common mistake: saying "Key Vault encrypts it so it is safe" without mentioning permissions and identity.</p>
<p><strong>2. (Intern → 1–2 years) An App Service gets 403 reading a Key Vault secret. What do you check?</strong><br>Model answer: the identity (system or user-assigned) is enabled; the role <code>Key Vault Secrets User</code> is assigned to the right identity at vault scope (or a parent); a newly assigned role needs time to propagate; the vault uses RBAC rather than access policies; the vault firewall/private endpoint lets the caller in; the reference syntax is correct. Follow-up: "Can the subscription Owner read it?" — no, Owner is a management right; a data role is needed. Common mistake: adding Contributor/Owner to the app "just in case".</p>
<p><strong>3. (1–2 years) How do RBAC and access policies differ in Key Vault, and why choose RBAC?</strong><br>Model answer: access policies keep data permissions in the vault's own properties, so whoever can write the vault (Contributor) can grant themself read access; RBAC uses Azure's common mechanism, with scope inheritance and common auditing, and Contributor cannot create role assignments. Follow-up: "At what scope do you assign?" — usually vault scope; a single secret works but is hard to manage. Common mistake: confusing the control and data planes.</p>
<p><strong>4. (3+ years) Design a zero-downtime database-password rotation and protection against mistakenly deleting the secret store.</strong><br>Model answer: two alternating accounts; write a new version to the vault; the app uses an unpinned reference or an SDK cache with a limit; change the old account only after the cache time; <code>expires</code> + Event Grid alerts; the vault has soft delete and purge protection, a delete lock on the resource group, <code>AuditEvent</code> logging and a rehearsed recovery. Follow-up: "How do data-encryption keys rotate?" — envelope encryption: re-wrap the DEKs with the new KEK version before disabling the old version. Common mistake: rotating in the vault but forgetting to change the database (or the reverse), and disabling the old key while data still needs it.</p>
<p><strong>Extra.</strong> "How does Key Vault differ from Secrets Manager?" — Key Vault puts secrets/keys/certificates in one vault, has its own data-plane RBAC and purge protection; it does not rotate database passwords for you, while Secrets Manager has managed rotation Lambdas for some AWS services. A common certification question: "What does AZ-104 ask about Key Vault?" — check the latest study guide on the certification page (lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-11-1-chung-chi">11.1</a>).</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Re-run the programs in the lesson folder: <code>02-rbac-kv.mjs</code>, <code>03-xoay.mjs</code>, <code>04-envelope.mjs</code>, <code>06-soft-delete.mjs</code>, <code>08-kv-reference.mjs</code> (<code>node file-name</code>).</li>
<li>In <code>02-rbac-kv.mjs</code>, add a line <code>['thuc-tap', 'Key Vault Reader', 'kv-labflow-prod']</code> to the <code>gan</code> array and run again: <code>thuc-tap</code> can read metadata but still cannot read contents in section [1]. Explain why.</li>
<li>In <code>03-xoay.mjs</code> change <code>const TTL = 4</code> to <code>1</code> and run again: how many requests does style A lose, and why does the number of vault reads go up?</li>
<li>In <code>appsettings.json</code> remove the version id from <code>SMTP_PASSWORD</code> and run <code>08-kv-reference.mjs</code>: which label does that line move to?</li>
<li>Do lab steps 1–4 on an Azure account, finishing with <code>lab-4-don.sh</code>.</li>
</ol><p><strong>Done when:</strong> you can explain in words "why Owner cannot read secrets", <code>az group exists --name rg-labflow-kv</code> prints <code>false</code>, and <code>az keyvault list-deleted</code> no longer lists your vault.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Key Vault</span><span class="v">The Azure service that holds secrets, cryptographic keys and certificates and checks access by identity.</span></div>
<div class="kv"><span class="k">Secret / Key / Certificate</span><span class="v">The three object types in a vault: a secret string, a cryptographic key, an X.509 certificate.</span></div>
<div class="kv"><span class="k">Data plane</span><span class="v">Operations on the contents of a vault (read a secret, wrap a key), separate from managing the vault.</span></div>
<div class="kv"><span class="k">Access policy (old model)</span><span class="v">Data permissions stored in the vault's properties; whoever can write the vault can grant themself access.</span></div>
<div class="kv"><span class="k">Rotation</span><span class="v">Changing a secret or key on a schedule or when a leak is suspected; in a vault it means creating a new version.</span></div>
<div class="kv"><span class="k">Envelope encryption</span><span class="v">Encrypting data with a local DEK and wrapping the DEK with a KEK that lives in the vault.</span></div>
<div class="kv"><span class="k">Soft delete</span><span class="v">A deleted object stays recoverable for the retention period (7–90 days).</span></div>
<div class="kv"><span class="k">Purge protection</span><span class="v">Blocks everyone from purging early; once on it cannot be turned off.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Key Vault puts secrets, keys and certificates into one vault; approximately Secrets Manager + KMS + ACM on AWS.</li>
<li>Use RBAC and grant the smallest data role: app = Secrets User, pipeline = Secrets Officer; Owner/Contributor cannot read secrets on their own.</li>
<li>An app reads with a managed identity (reference or SDK); pinning a version stops rotation from reaching the app.</li>
<li>Zero-downtime rotation = change the target system in the right order, alternate two accounts, retire the old one only after the cache time; rotate keys by re-wrapping and never disable the old key early.</li>
<li>Soft delete (always on) rescues mistaken deletes; purge protection blocks purging and cannot be turned off — on for production, off for labs.</li>
<li>An AuditEvent log you actually shipped and a recovery you actually tried are what count as protection; with one VPS and one operator, a tightly permissioned .env is still enough until you need separated roles and audits.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/key-vault/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Azure Key Vault — documentation</span><span class="lc-sub">Entry point: overview, RBAC guide, soft delete, secret rotation, service limits.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">AWS to Azure services comparison</span><span class="lc-sub">The official table mapping Secrets Manager/KMS/ACM to the parts of Key Vault.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Azure RBAC overview</span><span class="lc-sub">Roles, scopes, assignments and the control/data planes.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/" target="_blank" rel="noopener">
  <span class="lc-ico">🏠</span>
  <span class="lc-body"><span class="lc-title">Azure App Service — documentation</span><span class="lc-sub">Key Vault references in app settings and the app's managed identity.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Azure CLI reference</span><span class="lc-sub">Every parameter of az keyvault (secret, key, certificate, purge, recover).</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab postmortem, 31/01/2017</span><span class="lc-sub">The lesson "backups and rescue paths only count once you have rehearsed them".</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">A secret scanner for git repositories — the second layer after "no secret to paste".</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.4 · Key Vault</span>
<h2>Két sắt có sổ ghi: Key Vault cất bí mật, khoá và chứng chỉ — ứng dụng vào bằng danh tính, không bằng mật khẩu</h2>
<p class="lead">Bài này trả lời câu hỏi: mật khẩu CSDL, khoá ký token và chứng chỉ TLS của LabFlow nên nằm ở đâu để người đọc được là <em>đúng người</em>, mỗi lần đọc đều có dấu vết, đổi mật khẩu không làm app sập, và lỡ tay xoá vẫn cứu được? Học xong bạn tạo được <strong>Azure Key Vault</strong>, phân đúng quyền bằng RBAC, cho app đọc bí mật bằng managed identity, xoay bí mật không gián đoạn, hiểu soft delete và purge protection, và đối chiếu được với Secrets Manager/KMS bạn đã học ở AWS.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/azure-devops-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/azd-6-4-key-vault/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/azd-6-4-key-vault/</code> rồi gõ.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-3-bi-mat">Cloud AWS 6.3 — Secrets Manager và Parameter Store</a>: bí mật không được nướng vào ảnh Docker hay tệp .env đã commit; Secrets Manager giữ bí mật có phiên bản (nhãn AWSCURRENT/AWSPREVIOUS), mã hoá bằng KMS, có xoay mật khẩu; xoá bí mật có "thời gian ân hạn" 7–30 ngày để cứu được. Còn <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Web Security 7.1 — Bí mật sống ở đâu</a> dạy nguyên tắc chung. Bài này KHÔNG dạy lại những điều đó; nó chỉ chỉ ra Key Vault đặt tên, chia loại, chia quyền và bảo vệ khỏi xoá nhầm <em>khác</em> chỗ nào.</p></div>

<p>Trong khoá này: <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">bài 2.2</a> đã dạy role, scope và hai mặt phẳng điều khiển/dữ liệu; <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">bài 2.3</a> đã dạy app xin token bằng managed identity (kể cả mô phỏng đọc Key Vault); <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">bài 4.3</a> đã nói về Key Vault reference trong app settings; <a href="/courses/azure-devops/learn?lessonSlug=azd-5-3-aks-deploy">bài 5.3</a> đã đưa bí mật từ Key Vault vào Pod. Bài này đứng ở <em>phía két</em>: bên trong Key Vault có gì, ai được mở, đổi mã két ra sao, và két bị phá thì sao. Ngay trước là <a href="/courses/azure-devops/learn?lessonSlug=azd-6-3-database">6.3 — CSDL managed</a> (mật khẩu CSDL cần một chỗ để cất); ngay sau là lab chương 6 (<a href="/courses/azure-devops/learn?lessonSlug=azd-6-5-lab">6.5</a>).</p>

<h3>Tuần đầu thực tập: "mật khẩu CSDL đang nằm ở đâu, và ai đã đọc nó?" (tình huống giả định)</h3>
<p>Giả sử bạn là intern DevOps ở dự án outsourcing. Anh lead nhắn: "Khách vừa hỏi hai câu trong bảng kiểm bảo mật: <em>mật khẩu production lưu ở đâu, ai đọc được, đọc lúc nào có ghi lại không?</em> và <em>nếu ai đó lỡ xoá kho bí mật thì lấy lại được không?</em> Em mở Key Vault của dự án xem rồi trả lời giúp anh."</p>
<p>Bạn mở portal và thấy ba tab: Secrets, Keys, Certificates. Nếu chỉ nghĩ "Key Vault = chỗ để mật khẩu" bạn sẽ trả lời được nửa câu. Nửa còn lại nằm ở: quyền dữ liệu (chứ không phải quyền quản lý), nhật ký truy cập, phiên bản bí mật, và hai công tắc <strong>soft delete</strong> / <strong>purge protection</strong>. Bản đồ bài:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đối chiếu AWS ↔ Azure và ba loại đối tượng</div><div class="lz-nsub">Secrets, keys, certificates; vault, đối tượng, phiên bản</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ai được mở két: RBAC trên mặt phẳng dữ liệu</div><div class="lz-nsub">Secrets User/Officer, vì sao Owner không đọc được bí mật, mô hình access policy cũ</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">App đọc bí mật bằng managed identity</div><div class="lz-nsub">Tham chiếu trong app settings, SDK Node, và chỗ ghim phiên bản làm xoay hỏng</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Xoay: bí mật, khoá (phong bì), chứng chỉ</div><div class="lz-nsub">Xoay không gián đoạn bằng hai tài khoản; re-wrap khoá; cảnh báo hết hạn</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Soft delete và purge protection</div><div class="lz-nsub">Xoá nhầm cứu được trong bao lâu, ai được "xoá hẳn", tên bị giữ chỗ</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Lab trên tài khoản của bạn và cuongthai.com</div><div class="lz-nsub">Chuỗi lệnh có dọn; khi nào .env trên VPS vẫn đủ</div></div></div>
</div>

<h3>Liên tưởng: két sắt ngân hàng có sổ ghi người mở</h3>
<p>Mật khẩu viết trên giấy nhớ dán dưới bàn phím thì ai ngồi vào bàn cũng đọc được. <strong>Key Vault</strong> (két khoá của Azure) giống két ngân hàng: chỉ người có tên trong danh sách mới mở, <em>mỗi lần mở đều ghi vào sổ</em>, mã két đổi được theo lịch mà không phải báo từng khách, và két bị đập phá thì nhân viên vẫn giữ biên bản để dựng lại trong một thời gian. Bên trong két có ba loại đồ:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Secret (bí mật)</span><span class="v">Một chuỗi bất kỳ bạn muốn giấu: mật khẩu CSDL, chuỗi kết nối, khoá API. Key Vault chỉ lưu và trả lại đúng chuỗi đó, có phiên bản.</span></div>
<div class="kv"><span class="k">Key (khoá mật mã)</span><span class="v">Khoá RSA/EC để ký, bọc, mã hoá. Điểm riêng: khoá riêng <em>không ra khỏi két</em>; bạn gửi dữ liệu nhỏ vào nhờ két ký/bọc rồi nhận kết quả.</span></div>
<div class="kv"><span class="k">Certificate (chứng chỉ)</span><span class="v">Chứng chỉ X.509 (như chứng chỉ TLS) kèm chính sách vòng đời: tạo, gia hạn tự động, cảnh báo hết hạn.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Vault (két)</span><span class="lz-v">Một địa chỉ kiểu <code>https://TÊN.vault.azure.net</code>; tên duy nhất toàn cầu; là phạm vi gán quyền chính</span></div>
<div class="lz-layer"><span class="lz-k">Đối tượng</span><span class="lz-v">Secret <code>db-url</code>, key <code>kek-labflow</code>, certificate <code>tls-labflow</code> — mỗi cái có tên riêng trong két</span></div>
<div class="lz-layer"><span class="lz-k">Phiên bản</span><span class="lz-v">Mỗi lần ghi giá trị mới là một phiên bản với mã dài (dạng <code>/secrets/db-url/&lt;mã phiên bản&gt;</code>); không gõ mã phiên bản thì ra bản mới nhất</span></div>
<div class="lz-layer"><span class="lz-k">Thuộc tính</span><span class="lz-v">Bật/tắt (enabled), không dùng trước (not-before), hết hạn (expires), content-type, tag — gắn theo từng phiên bản</span></div>
</div>

<h3>Bảng đối chiếu AWS ↔ Azure cho bài này</h3>
<p>Bảng theo trang <a href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">AWS to Azure services comparison</a> của Microsoft và những gì bạn đã học ở AWS; cột "Khác ở đâu" là nội dung của bài. Hai dịch vụ không bao giờ khớp 100%, nên chỗ nào ghi "gần đúng" thì đọc đó là gợi ý để tìm tài liệu, không phải đẳng thức.</p>
<table>
<thead><tr><th>Việc cần</th><th>AWS</th><th>Azure</th><th>Khác ở đâu</th></tr></thead>
<tbody>
<tr><td>Giữ chuỗi bí mật có phiên bản</td><td>Secrets Manager</td><td>Key Vault — secrets</td><td>Azure gom bí mật, khoá và chứng chỉ vào <em>một</em> loại tài nguyên (vault); AWS tách Secrets Manager / KMS / ACM thành ba dịch vụ.</td></tr>
<tr><td>Khoá mật mã, bọc khoá dữ liệu</td><td>KMS (customer managed key)</td><td>Key Vault — keys (Managed HSM cho nhu cầu HSM riêng)</td><td>Gần đúng. Key Vault cho bạn tự gọi wrap/unwrap/sign; nhiều dịch vụ Azure cũng dùng khoá bạn giữ trong Key Vault để mã hoá dữ liệu của chúng.</td></tr>
<tr><td>Chứng chỉ có vòng đời</td><td>ACM</td><td>Key Vault — certificates</td><td>Gần đúng. ACM mặc định giữ khoá riêng trong dịch vụ nhưng có tuỳ chọn export (có tính phí); chứng chỉ của Private CA vốn xuất được. Với Key Vault, ai có quyền đọc secret cùng tên là lấy được khoá riêng (khi chính sách chứng chỉ cho phép exportable — xem mục chứng chỉ).</td></tr>
<tr><td>Cấu hình thường, ít nhạy cảm</td><td>Parameter Store (String)</td><td>App Configuration (hoặc app settings)</td><td>Gần đúng; Key Vault không phải chỗ để cờ tính năng hay tên máy.</td></tr>
<tr><td>Ai được mở</td><td>IAM policy + key policy / resource policy</td><td>Azure RBAC trên mặt phẳng dữ liệu (role <code>Key Vault Secrets User</code>…)</td><td>Chọn mô hình RBAC hay access policy; trong CLI hiện tại RBAC là mặc định (xem output dưới).</td></tr>
<tr><td>Sổ ghi người mở</td><td>CloudTrail</td><td>Diagnostic settings: log <code>AuditEvent</code> gửi tới Log Analytics/Storage</td><td>Azure phải <em>bật</em> gửi log; xem <a href="/courses/azure-devops/learn?lessonSlug=azd-7-1-monitor">bài 7.1</a>.</td></tr>
<tr><td>Xoá nhầm cứu được</td><td>Ân hạn xoá 7–30 ngày (có thể bỏ qua bằng tuỳ chọn xoá thẳng)</td><td>Soft delete 7–90 ngày (mặc định 90) + purge protection tuỳ chọn</td><td>Azure có công tắc <em>chặn cả người có quyền</em> xoá hẳn sớm (purge protection) và nó không tắt lại được.</td></tr>
<tr><td>Xoay tự động</td><td>Lambda xoay do Secrets Manager gọi</td><td>Sự kiện Event Grid (sắp hết hạn…) + Function/Logic App bạn viết; chứng chỉ có gia hạn tự động theo chính sách</td><td>Key Vault không tự đổi mật khẩu cho CSDL của bạn: nó báo, bạn (hoặc Function) làm.</td></tr>
</tbody>
</table>

<h3>Xem trực tiếp: Azure CLI nói gì về Key Vault</h3>
<p>Lệnh <code>az … --help</code> không chạm tài khoản nào, nên chạy được ngay trên máy bạn (cần cài Azure CLI ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>). Đoạn dưới in tên tham số có thật của Azure CLI 2.93.0 — máy bạn có thể khác phiên bản, hãy tự chạy lại:</p>
<pre><code class="language-bash">node chay/azd-6-4-key-vault/01-az-help.mjs</code></pre>
<div class="out">az version → azure-cli 2.93.0

$ az keyvault create --help   (tham số liên quan bài này)
  --enable-rbac-authorization
  --retention-days
  --enable-purge-protection
  --sku
  --public-network-access
  --no-self-perms

Mô tả đầu của "az keyvault create":
  Command
  az keyvault create : Create a Vault or HSM.
  RBAC authorization is enabled by default. If &#96;--enable-rbac-authorization&#96; is manually
  specified to &#96;false&#96; and &#96;--no-self-perms&#96; flag is not specified, default permissions are
  created for the current user or service principal.

az keyvault (lệnh): backup, certificate, ekm-connection, key, network-rule, private-endpoint-connection, private-link-resource, region, restore, role, secret, security-domain, setting, check-name, create, delete, delete-policy, list, list-deleted, purge, recover, set-policy, show, show-deleted, update, update-hsm, wait, wait-hsm
az keyvault secret (lệnh): backup, delete, download, list, list-deleted, list-versions, purge, recover, restore, set, set-attributes, show, show-deleted
az keyvault key (lệnh): rotation-policy, backup, create, decrypt, delete, download, encrypt, get-attestation, get-policy-template, import, list, list-deleted, list-versions, purge, random, recover, restore, rotate, set-attributes, show, show-deleted, sign, verify
az keyvault certificate (lệnh): contact, issuer, pending, backup, create, delete, download, get-default-policy, import, list, list-deleted, list-versions, purge, recover, restore, set-attributes, show, show-deleted

$ az keyvault secret set --help   (tham số)
  --vault-name      [Required]
  --name -n         [Required]
  --value
  --expires
  --not-before
  --disabled
  --content-type --description</div>
<ul>
<li>Câu "RBAC authorization is enabled by default" nghĩa là két mới tạo bằng CLI này mặc định dùng RBAC cho thao tác dữ liệu. Vẫn nên ghi tường minh <code>--enable-rbac-authorization true</code> trong script để người đọc thấy ý định.</li>
<li><code>--retention-days</code> nhận 7 đến 90, mặc định 90: đây là thời gian "két đã xoá còn khôi phục được".</li>
<li><code>--enable-purge-protection</code> có chữ <em>irreversible</em> (không đảo ngược) trong mô tả của chính CLI: bật rồi là không tắt lại được.</li>
<li>Trong danh sách tham số của <code>az keyvault create</code> không có công tắc tắt soft delete; tài liệu "soft-delete overview" cũng ghi soft delete luôn bật trên két (kiểm trang đó nếu bạn cần chắc).</li>
</ul>
<p>Các lệnh vòng đời bài này dùng đều có thật (tên tham số lấy từ chính <code>--help</code>):</p>
<div class="out">Tham số của các lệnh vòng đời (tên có thật trong --help):
  az keyvault delete → --name --resource-group
  az keyvault list-deleted → --resource-type
  az keyvault recover → --name --location
  az keyvault purge → --name --location
  az keyvault secret list-versions → --vault-name --name
  az keyvault secret show → --vault-name --name --version
  az keyvault secret set-attributes → --vault-name --name --enabled --expires
  az keyvault secret recover → --vault-name --name
  az keyvault secret purge → --vault-name --name
  az keyvault key rotate → --vault-name --name
  az keyvault key rotation-policy update → --vault-name --name --value
  az keyvault certificate create → --vault-name --name --policy</div>

<h3>Ai được mở két: RBAC trên mặt phẳng dữ liệu</h3>
<div class="callout ok"><p>Nhắc từ <a href="/courses/azure-devops/learn?lessonSlug=azd-2-2-rbac">bài 2.2</a> (bài trước trong khoá): role gán ở một scope và kế thừa xuống, các role cộng dồn, không có "Deny" trong role, và mỗi dịch vụ có hai mặt phẳng — <strong>điều khiển</strong> (tạo/xoá/cấu hình vault) và <strong>dữ liệu</strong> (đọc/ghi bí mật bên trong). Bài này chỉ áp vào Key Vault.</p></div>
<p>Với Key Vault, chuyện mặt phẳng dữ liệu cực kỳ rõ: người tạo được vault, xoá được vault <em>chưa chắc</em> đọc được bí mật bên trong. Các role dữ liệu hay gặp:</p>
<table>
<thead><tr><th>Role</th><th>Làm được</th><th>Gán cho ai</th></tr></thead>
<tbody>
<tr><td><code>Key Vault Secrets User</code></td><td>Đọc nội dung bí mật (và metadata)</td><td>Managed identity của <em>ứng dụng</em></td></tr>
<tr><td><code>Key Vault Secrets Officer</code></td><td>Mọi thao tác trên bí mật (đọc, ghi, xoá, khôi phục) nhưng không quản lý quyền</td><td>Pipeline triển khai, người vận hành bí mật</td></tr>
<tr><td><code>Key Vault Crypto User</code></td><td>Dùng khoá: wrap/unwrap, encrypt/decrypt, sign/verify (không tạo/xoá khoá)</td><td>Ứng dụng mã hoá dữ liệu</td></tr>
<tr><td><code>Key Vault Reader</code></td><td>Chỉ đọc metadata, không đọc nội dung/khoá</td><td>Kiểm toán, người kiểm kê</td></tr>
<tr><td><code>Key Vault Administrator</code></td><td>Mọi thao tác dữ liệu trên vault</td><td>Rất ít người; ưu tiên Officer</td></tr>
<tr><td><code>Key Vault Contributor</code></td><td>Quản lý <em>vault</em> (mặt phẳng điều khiển), không đọc dữ liệu</td><td>Đội hạ tầng cần tạo/cấu hình vault</td></tr>
</tbody>
</table>
<p><strong>Bảng này không phải danh sách action đầy đủ.</strong> Đây là bản tóm lược rút gọn của tác giả để bạn đọc được mô phỏng bên dưới; mỗi role thật có nhiều action hơn, và còn các role khác (Crypto Officer, Certificates Officer…) không nằm trong bảng. Tên role và phạm vi chính xác nằm ở trang "Provide access to Key Vault keys, certificates, and secrets with Azure RBAC"; trước khi dựa vào một hành động cụ thể, hãy mở trang role đó hoặc chạy <code>az role definition list --name "Key Vault Secrets User"</code> trên máy bạn.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Yêu cầu tới vault</span><span class="lz-d">App gửi token kèm <code>GET /secrets/db-url</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm mạng</span><span class="lz-d">Tường lửa vault / private endpoint cho phép nguồn gọi này không? (xem bài 3.2)</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm RBAC dữ liệu</span><span class="lz-d">Danh tính có role chứa <code>getSecret</code> ở vault hoặc scope cha không?</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm thuộc tính</span><span class="lz-d">Phiên bản này đang bật, không bị khoá theo thời gian không?</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Trả giá trị + ghi sổ</span><span class="lz-d">Dòng <code>AuditEvent</code> ghi ai đọc, lúc nào, từ đâu.</span></div>
</div>
<p>Mô phỏng dưới đây đọc chính tệp <code>roles-kv.json</code> (bản rút gọn các role) và áp quy tắc "(DataActions − NotDataActions), cộng dồn, kế thừa từ scope cha". Nó <strong>không phải</strong> Azure thật — bỏ qua ABAC, deny assignment, tường lửa vault:</p>
<pre><code class="language-bash">node chay/azd-6-4-key-vault/02-rbac-kv.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Azure thật) — quy tắc theo tài liệu Azure RBAC + Key Vault RBAC guide; roles-kv.json là bản rút gọn

[1] Mặt phẳng dữ liệu: ai đọc được NỘI DUNG bí mật db-password?
an getSecret ................................. TỪ CHỐI
bao getSecret ................................ TỪ CHỐI
thuc-tap getSecret ........................... TỪ CHỐI
app-labflow getSecret ........................ CHO PHÉP  ← Key Vault Secrets User@kv-labflow-prod
ci-pipeline getSecret ........................ CHO PHÉP  ← Key Vault Secrets Officer@kv-labflow-prod
kiem-toan getSecret .......................... TỪ CHỐI
app-chi-jwt getSecret ........................ TỪ CHỐI

[2] Đọc TÊN/metadata (không đọc giá trị):
kiem-toan readMetadata ....................... CHO PHÉP  ← Key Vault Reader@kv-labflow-prod
app-labflow readMetadata ..................... CHO PHÉP  ← Key Vault Secrets User@kv-labflow-prod

[3] Ghi bí mật: app chỉ đọc, pipeline được ghi:
app-labflow setSecret ........................ TỪ CHỐI
ci-pipeline setSecret ........................ CHO PHÉP  ← Key Vault Secrets Officer@kv-labflow-prod

[4] Gán ở đúng một bí mật (app-chi-jwt) — bí mật khác thì sao?
app-chi-jwt getSecret jwt-key ................ CHO PHÉP  ← Key Vault Secrets User@kv-labflow-prod/jwt-key
app-chi-jwt getSecret db-password ............ TỪ CHỐI

[5] Khoá (keys) tách khỏi bí mật: app-ma-hoa có Crypto User:
app-ma-hoa wrapKey ........................... CHO PHÉP  ← Key Vault Crypto User@kv-labflow-prod
app-ma-hoa getSecret ......................... TỪ CHỐI

[6] Chống leo thang trong vault dùng RBAC: Contributor tự gán quyền cho mình?
bao tạo roleAssignment (tự cấp quyền) ........ TỪ CHỐI
an (Owner) tạo roleAssignment ................ CHO PHÉP  ← Owner@sub

[7] Mô hình access policy (cũ) — cùng người "bao" (Contributor ở resource group):
   bao getSecret                     TỪ CHỐI
   bao ghi vault (sửa access policy) CHO PHÉP ← Contributor@rg-prod
   bao getSecret (sau khi tự thêm)   CHO PHÉP
   ⇒ trong mô hình access policy, quyền ghi vault ở mặt phẳng điều khiển = tự cấp quyền đọc bí mật cho mình.</div>
<ul>
<li><strong>[1]</strong> Owner của subscription (<code>an</code>) <em>không</em> đọc được bí mật: role Owner chỉ có quyền ở mặt phẳng điều khiển. Nhưng Owner được tự gán role dữ liệu cho mình ([6]) — nên "không đọc được" nghĩa là <em>phải làm một bước có dấu vết</em>, không phải bất khả.</li>
<li><strong>[3]</strong> App chỉ có Secrets User: đọc được, không ghi được. Pipeline có Secrets Officer: ghi được. Tách vai ở đây là "quyền tối thiểu" của bài 2.2 áp vào két.</li>
<li><strong>[4]</strong> Gán ở đúng một bí mật cũng được (scope sâu hơn), nhưng làm vậy cho nhiều bí mật sẽ thành mê cung; thông lệ là một vault cho một ứng dụng-một môi trường và gán ở scope vault.</li>
<li><strong>[5]</strong> Quyền dùng khoá (Crypto User) không cho đọc bí mật, và ngược lại: khoá và bí mật được tách quyền.</li>
<li><strong>[7]</strong> Mô hình <em>access policy</em> (cũ): quyền dữ liệu nằm trong chính thuộc tính của vault, nên Contributor — người "chỉ quản lý hạ tầng" — sửa được vault tức tự cấp quyền đọc bí mật cho mình. Mô hình RBAC chặn đúng chỗ này ([6]: Contributor có <code>notActions</code> chặn tạo role assignment). Đây là lý do chính để dùng RBAC.</li>
</ul>
<div class="callout warn"><p><strong>403 do tường lửa vault, không phải do role.</strong> Bước 2 của sơ đồ chặn trước bước 3, nên role đúng vẫn không cứu được. <code>az keyvault create</code> có tham số <code>--public-network-access</code> (xem <code>01-az-help.txt</code>; còn <code>az keyvault network-rule</code> để cho phép IP/subnet cụ thể). Khi tắt truy cập công cộng (hoặc bật tường lửa mà IP của bạn không có trong danh sách), ngay cả bạn — dù là Secrets Officer — chạy từ laptop cũng nhận 403 kiểu "Forbidden … Client address is not authorized and caller is not a trusted service" kèm địa chỉ IP gọi tới (câu chữ có thể khác theo phiên bản; kiểm trên máy bạn). Cách phân biệt với lỗi thiếu role: lỗi thiếu role nêu <em>hành động</em> bị từ chối (dạng <code>…/secrets/getSecret/action</code>) và nhắc thời gian lan truyền; lỗi mạng nêu <em>địa chỉ client</em> hoặc private link, không nêu hành động (phần mã lỗi trong thường là <code>ForbiddenByFirewall</code> so với <code>ForbiddenByRbac</code>). Nếu đã bật log, cả hai đều là dòng <code>AuditEvent</code> mã 403, nhưng lỗi mạng cho thấy IP gọi là IP công cộng lạ; cách thử nhanh: chạy đúng lệnh đó từ một máy nằm trong mạng được phép — chạy được là lỗi mạng, vẫn 403 là lỗi role.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Em là Owner mà sao 403 khi đọc bí mật?"</strong> Owner/Contributor là quyền <em>quản lý</em>, không phải quyền <em>đọc nội dung</em>. Nếu vault dùng RBAC, bạn (hoặc nhóm bạn) cần một role dữ liệu như Key Vault Secrets Officer/User ở scope vault, rồi chờ role lan truyền (có thể mất vài phút) trước khi thử lại. Đừng "sửa" bằng cách chuyển vault về access policy hay gán Administrator cho cả nhóm; hãy gán đúng role nhỏ nhất.</p></div>

<h3>Ứng dụng đọc bí mật bằng managed identity</h3>
<div class="callout ok"><p>Nhắc từ <a href="/courses/azure-devops/learn?lessonSlug=azd-2-3-managed-identity">bài 2.3</a> (bài trước trong khoá): managed identity là "thẻ hàn vào chiếc máy"; app xin token cho đúng dịch vụ (với Key Vault, audience là <code>https://vault.azure.net</code>) mà không cầm khoá nào. Và ở <a href="/courses/azure-devops/learn?lessonSlug=azd-4-3-app-service">bài 4.3</a>: tham chiếu <code>@Microsoft.KeyVault(…)</code> trong app settings để nền tảng tự điền biến môi trường; không ghim phiên bản thì app nhận bản mới trong vòng 24 giờ (theo trang tài liệu đã đọc ở bài đó); tham chiếu không giải được thì app nhận nguyên chuỗi tham chiếu. Không dạy lại ở đây.</p></div>
<p>Có ba đường để app lấy bí mật, và <em>cả ba</em> kết thúc ở cùng một điều kiện: danh tính của app có role <code>Key Vault Secrets User</code> trên vault.</p>
<table>
<thead><tr><th>Đường</th><th>Ai gọi Key Vault</th><th>Khi nào chọn</th></tr></thead>
<tbody>
<tr><td>Tham chiếu trong app settings (App Service, Functions)</td><td>Nền tảng, lúc khởi động/làm mới</td><td>Không muốn sửa mã; app chỉ đọc biến môi trường</td></tr>
<tr><td>SDK trong mã (<code>@azure/keyvault-secrets</code>)</td><td>Chính app, lúc chạy</td><td>Cần đọc nhiều bí mật động, cần chọn phiên bản, hoặc chạy ở nơi không có tham chiếu (VM, container)</td></tr>
<tr><td>Đưa vào Pod (CSI driver + workload identity) — bài 5.3</td><td>Thành phần của cụm AKS</td><td>Ứng dụng trên Kubernetes</td></tr>
</tbody>
</table>
<p>Đường SDK với Node (hai gói: <code>@azure/identity</code> và <code>@azure/keyvault-secrets</code>; cài bằng npm trên máy bạn). <code>DefaultAzureCredential</code> thử lần lượt nhiều nguồn: trên App Service nó dùng managed identity, trên máy bạn nó dùng phiên <code>az login</code> — nên <em>cùng một đoạn mã</em> chạy ở cả hai nơi mà không có khoá nào trong mã:</p>
<pre><code class="language-javascript">// Cần: npm install @azure/identity @azure/keyvault-secrets   (trên máy BẠN; làn soạn không cài gói)
import { DefaultAzureCredential } from '@azure/identity';
import { SecretClient } from '@azure/keyvault-secrets';

const url = process.env.KEY_VAULT_URL; // ví dụ https://kv-lf-xxxxxxxx.vault.azure.net
const client = new SecretClient(url, new DefaultAzureCredential());

const s = await client.getSecret('db-url'); // bản mới nhất
console.log('tên:', s.name, '| phiên bản:', s.properties.version, '| hết hạn:', s.properties.expiresOn);
// KHÔNG in s.value — giá trị chỉ dùng để nối CSDL

for await (const p of client.listPropertiesOfSecretVersions('db-url')) {
  console.log('phiên bản', p.version, 'bật:', p.enabled);
}</code></pre>
<div class="callout warn"><p><strong>Chọn đúng danh tính.</strong> Với system-assigned identity thì đoạn mã trên chạy luôn. Với user-assigned identity, hãy đặt biến môi trường <code>AZURE_CLIENT_ID</code> (hoặc viết <code>new DefaultAzureCredential({ managedIdentityClientId: '…' })</code>), nếu không SDK không biết dùng danh tính nào và không lấy được token. Tham chiếu Key Vault trong app settings cũng vậy: App Service mặc định dùng system-assigned identity, nên nếu quyền đã gán cho user-assigned identity thì phải chỉ định identity đó cho tham chiếu bằng thuộc tính <code>keyVaultReferenceIdentity</code> của app (kiểm trang tài liệu App Service để biết cách đặt qua portal, Bicep/Terraform hoặc CLI). Sai chỗ này, app nhận nguyên chuỗi tham chiếu thay vì giá trị.</p></div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure, không có gói @azure/*) — trên máy bạn, cần thấy:</strong> sau lab bên dưới (đã có vault và bí mật <code>db-url</code>), chạy <code>KEY_VAULT_URL=https://TÊN-VAULT.vault.azure.net node doc-bi-mat.mjs</code>: in tên bí mật, một mã phiên bản dài, ngày hết hạn bạn đã đặt, rồi danh sách các phiên bản kèm cờ bật. Nếu thấy lỗi 403 hãy xem lại role Secrets User/Officer ở scope vault và chờ vài phút. <strong>Đạt khi:</strong> bạn thấy mã phiên bản mà <em>không</em> in giá trị bí mật ra màn hình. Cú pháp tệp đã qua <code>node --check</code> (xem <code>09-kiem-cu-phap.txt</code>).</p></div>
<p>Phần "phiên bản" quan trọng với xoay. Tệp <code>appsettings.json</code> dưới đây đại diện cho app settings của một web app: ba cách viết tham chiếu và hai bí mật còn nằm thẳng trong cấu hình. Chương trình đọc chính tệp đó, phân tích đúng cú pháp <code>@Microsoft.KeyVault(SecretUri=…)</code> / <code>(VaultName=…;SecretName=…)</code> và nói setting nào sẽ nhận bản xoay mới:</p>
<pre><code class="language-bash">node chay/azd-6-4-key-vault/08-kv-reference.mjs</code></pre>
<div class="out">NODE_ENV             → cấu hình thường
PORT                 → cấu hình thường
DATABASE_URL         → tham chiếu kv-labflow-prod/db-url (bản mới nhất) ⇒ nhận phiên bản mới khi xoay
JWT_SECRET           → tham chiếu kv-labflow-prod/jwt-key (bản mới nhất) ⇒ nhận phiên bản mới khi xoay
SMTP_PASSWORD        → tham chiếu kv-labflow-prod/smtp-pass GHIM phiên bản 4f1c0e9a… ⇒ xoay bí mật không có tác dụng với app
REDIS_PASSWORD       → GIÁ TRỊ THẬT nằm ngay trong app setting — nên chuyển vào Key Vault
STORAGE_ACCOUNT_KEY  → GIÁ TRỊ THẬT nằm ngay trong app setting — nên chuyển vào Key Vault

cần xử lý: 3 mục</div>
<p>Tệp này là dữ liệu mẫu tự soạn (tên vault/bí mật giả, không phải app thật). Chương trình chỉ hiểu <em>cú pháp</em>, không gọi Azure.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ghim mã phiên bản trong tham chiếu thì xoay bí mật không tới app.</strong> <code>SMTP_PASSWORD</code> ở trên có đuôi mã phiên bản 32 ký tự. Bạn xoay bí mật trong Key Vault (tạo phiên bản mới), vault đúng, nhưng app vẫn đọc phiên bản cũ vì tham chiếu trỏ đúng phiên bản đó — và sau đó bạn tắt/xoá phiên bản cũ thì app hỏng. Cách tránh: tham chiếu <em>không</em> kèm phiên bản (nhận bản mới nhất), và coi việc "app đã nhận bản mới chưa" là một bước kiểm trong quy trình xoay.</p></div>

<h3>Xoay bí mật: đổi mã két mà khách hàng không bị mời ra ngoài</h3>
<p>Xoay (rotation) là đổi giá trị bí mật theo lịch hoặc khi nghi bị lộ. Trong Key Vault, "xoay" nghĩa là <em>ghi một phiên bản mới</em> của cùng một tên bí mật. Nhưng phiên bản mới trong két chưa phải là xong: mật khẩu thật nằm ở CSDL, và app đang giữ bản cũ trong cache. Có hai việc phải ăn khớp:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đổi ở hệ thống đích</span><span class="lz-d">CSDL (hoặc dịch vụ ngoài) chấp nhận mật khẩu mới.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ghi phiên bản mới vào vault</span><span class="lz-d"><code>az keyvault secret set</code> với cùng tên.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">App nhận bản mới</span><span class="lz-d">Khi cache hết hạn (SDK) hoặc khi nền tảng làm mới (tham chiếu).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Thu hồi bản cũ</span><span class="lz-d">Chỉ sau khi chắc không còn ai dùng: vô hiệu hoá phiên bản cũ.</span></div>
</div>
<p>Nếu bước 1 và 2 xảy ra <em>tại chỗ</em> với một tài khoản duy nhất, sẽ có một khoảng app còn giữ mật khẩu cũ mà CSDL đã đổi — khoảng này bằng thời gian cache. Cách chuẩn trong tài liệu Key Vault cho dịch vụ có hai bộ thông tin đăng nhập là <strong>luân phiên hai tài khoản</strong>: luôn có một tài khoản "đang dùng" và một "chờ", mỗi lần xoay chỉ đổi mật khẩu của tài khoản chờ rồi chuyển vault sang nó, và chỉ đổi tài khoản cũ khi mọi app đã đi qua hạn cache. Mô phỏng dưới đây dùng một server <code>node:http</code> thật ở <code>127.0.0.1:20450</code> đóng vai CSDL kiểm mật khẩu; "vault" là đối tượng JS và thời gian là <em>nhịp</em> logic (không phải giây) — nó giữ đúng "phiên bản mới nhất", cache 4 nhịp, hai kiểu xoay; nó <strong>bỏ qua</strong> Key Vault thật và độ trễ mạng:</p>
<pre><code class="language-bash">node chay/azd-6-4-key-vault/03-xoay.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Key Vault/CSDL thật) — "CSDL" là server node:http thật trên 127.0.0.1:20450; "vault" là đối tượng JS; thời gian tính bằng nhịp logic

=== A. Đổi mật khẩu tại chỗ (một tài khoản) ===
  nhịp  0  app dùng app_a/v1  lỗi 0/3  
  nhịp  1  app dùng app_a/v1  lỗi 0/3  
  nhịp  2  app dùng app_a/v1  lỗi 0/3  
  nhịp  3  app dùng app_a/v1  lỗi 0/3  
  nhịp  4  app dùng app_a/v1  lỗi 0/3  
  nhịp  5  app dùng app_a/v1  lỗi 3/3  ← xoay: DB và vault cùng đổi sang pw-a-2
  nhịp  6  app dùng app_a/v1  lỗi 3/3  
  nhịp  7  app dùng app_a/v1  lỗi 3/3  
  nhịp  8  app dùng app_a/v2  lỗi 0/3  
  nhịp  9  app dùng app_a/v2  lỗi 0/3  
  nhịp 10  app dùng app_a/v2  lỗi 0/3  
  nhịp 11  app dùng app_a/v2  lỗi 0/3  
  nhịp 12  app dùng app_a/v2  lỗi 0/3  
  nhịp 13  app dùng app_a/v2  lỗi 0/3  
  tổng: thành công 33, thất bại 9, số lần app đọc vault 4

=== B. Hai tài khoản luân phiên (xoay không gián đoạn) ===
  nhịp  0  app dùng app_a/v1  lỗi 0/3  
  nhịp  1  app dùng app_a/v1  lỗi 0/3  
  nhịp  2  app dùng app_a/v1  lỗi 0/3  
  nhịp  3  app dùng app_a/v1  lỗi 0/3  
  nhịp  4  app dùng app_a/v1  lỗi 0/3  
  nhịp  5  app dùng app_a/v1  lỗi 0/3  ← xoay bước 1: đổi mật khẩu app_b, vault trỏ app_b (app_a vẫn còn hiệu lực)
  nhịp  6  app dùng app_a/v1  lỗi 0/3  
  nhịp  7  app dùng app_a/v1  lỗi 0/3  
  nhịp  8  app dùng app_b/v2  lỗi 0/3  
  nhịp  9  app dùng app_b/v2  lỗi 0/3  
  nhịp 10  app dùng app_b/v2  lỗi 0/3  ← xoay bước 2: sau &gt; TTL cache mới đổi mật khẩu app_a (cũ)
  nhịp 11  app dùng app_b/v2  lỗi 0/3  
  nhịp 12  app dùng app_b/v2  lỗi 0/3  
  nhịp 13  app dùng app_b/v2  lỗi 0/3  
  tổng: thành công 42, thất bại 0, số lần app đọc vault 4</div>
<ul>
<li>Kiểu A (đổi tại chỗ): từ lúc xoay (nhịp 5) đến khi cache hết hạn (nhịp 8) app gửi mật khẩu cũ và nhận lỗi 401 — 3 nhịp × 3 yêu cầu = 9 yêu cầu thất bại. Con số chỉ thuộc mô phỏng này (cache 4 nhịp); trong thực tế nó bằng thời gian cache của app.</li>
<li>Kiểu B (hai tài khoản): 0 thất bại. App dùng <code>app_a</code> tới khi cache hết, vault đã trỏ <code>app_b</code> nên lần nạp sau chuyển sang <code>app_b</code>; chỉ sau khi chắc chắn (nhịp 10 &gt; thời gian cache) mới đổi mật khẩu <code>app_a</code>.</li>
<li>Số lần app đọc vault cùng là 4: cache vẫn có tác dụng, nên Key Vault không bị gọi mỗi yêu cầu (vault có giới hạn tốc độ; vượt thì trả lỗi 429 — xem trang "service limits/throttling").</li>
</ul>
<h4>Cảnh báo trước khi hết hạn</h4>
<p>Bí mật không tự biết "sắp hết hạn" nếu bạn không đặt thuộc tính <code>expires</code> (<code>--expires</code> khi <code>az keyvault secret set</code>, xem <code>01-az-help.txt</code>). Khi có hạn, Key Vault phát sự kiện qua <strong>Event Grid</strong> (ví dụ loại <code>Microsoft.KeyVault.SecretNearExpiry</code> và <code>CertificateNearExpiry</code>; kiểm tên chính xác ở trang "Azure Key Vault as Event Grid source") để bạn nối tới Function xoay hoặc tới cảnh báo email/Teams (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-7-3-canh-bao">7.3</a>). Key Vault <em>không</em> tự đổi mật khẩu CSDL của bạn — đó là việc của bước 1.</p>

<h3>Xoay khoá: mã hoá phong bì và re-wrap</h3>
<p>Khoá (key) không phải thứ để "đọc ra" như bí mật. Mẫu dùng điển hình là <strong>mã hoá phong bì</strong> (envelope encryption): app tự sinh một khoá dữ liệu ngẫu nhiên (DEK) để mã hoá dữ liệu (nhanh, cục bộ), rồi nhờ Key Vault <em>bọc</em> (wrap) DEK bằng một khoá bọc (KEK) nằm trong két. Chỉ DEK đã bọc nằm cạnh dữ liệu; KEK không bao giờ ra khỏi két. Khi muốn xoay KEK, bạn không phải mã hoá lại cả kho dữ liệu: chỉ <em>bọc lại</em> các DEK bé xíu.</p>
<pre><code class="language-javascript">// Cần: npm install @azure/identity @azure/keyvault-keys   (trên máy BẠN)
import { DefaultAzureCredential } from '@azure/identity';
import { KeyClient } from '@azure/keyvault-keys';
import crypto from 'node:crypto';

const cred = new DefaultAzureCredential();
const keys = new KeyClient(process.env.KEY_VAULT_URL, cred);
const kek = await keys.createKey('kek-labflow', 'RSA'); // khoá bọc (KEK), khoá riêng không ra khỏi vault
const kms = keys.getCryptographyClient(kek.name);        // dùng phiên bản mới nhất

const dek = crypto.randomBytes(32);                       // khoá dữ liệu (DEK), dùng với AES-256-GCM ở app
const { result: boc } = await kms.wrapKey('RSA-OAEP-256', dek);
// lưu "boc" cạnh dữ liệu; để mở: kms.unwrapKey('RSA-OAEP-256', boc)
console.log('DEK đã bọc:', boc.length, 'byte; KEK:', kek.properties.version);</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure, không cài @azure/keyvault-keys) — trên máy bạn, cần thấy:</strong> một dòng in độ dài DEK đã bọc (với khoá RSA 2048 thường là 256 byte) và mã phiên bản của KEK. Cần role <code>Key Vault Crypto Officer</code> để tạo khoá và <code>Key Vault Crypto User</code> để wrap/unwrap (kiểm tên role ở trang RBAC guide). <strong>Đạt khi:</strong> chạy xong không lỗi 403 và bạn giải thích được vì sao không có khoá riêng nào xuất hiện trong mã.</p></div>
<p>Vì không có Key Vault ở máy soạn, mô phỏng dưới đây dùng <code>node:crypto</code> thật cho phần AES-256-GCM và RSA-OAEP (SHA-256), còn "vault" là một lớp JS chỉ lộ hai thao tác wrap/unwrap và nhớ nhiều phiên bản khoá. Nó thể hiện đúng ý: bản ghi nhớ "tôi bọc bằng phiên bản nào"; xoay KEK = tạo phiên bản mới; re-wrap đổi bản bọc nhưng <em>bản mã dữ liệu giữ nguyên</em>; và tắt phiên bản cũ quá sớm làm mất dữ liệu chưa re-wrap:</p>
<pre><code class="language-bash">node chay/azd-6-4-key-vault/04-envelope.mjs</code></pre>
<div class="out">MÔ PHỎNG Key Vault (khoá RSA giữ trong đối tượng cục bộ); phần mã hoá AES-256-GCM và RSA-OAEP chạy THẬT bằng node:crypto

1) Mã hoá một bản ghi nhạy cảm bằng khoá dữ liệu (DEK) ngẫu nhiên, rồi nhờ vault BỌC DEK bằng khoá KEK
   bản mã sha256=9e22706b3d57  DEK đã bọc: 256 byte  bọc bằng kek-labflow/v1
   giải mã: OK → số thẻ sinh viên: demo-0001

2) Xoay KEK: tạo phiên bản v2. Bản ghi cũ vẫn ghi "tôi bọc bằng v1"
   KEK mới nhất: v2; r1 bọc bằng v1, r2 bọc bằng v2
   giải mã r1 (v1): OK → số thẻ sinh viên: demo-0001
   giải mã r2 (v2): OK → bản ghi mới sau khi xoay

3) Re-wrap r1 sang v2: mở DEK bằng v1, bọc lại bằng v2 — bản mã dữ liệu KHÔNG đổi
   bản mã: 9e22706b3d57 → 9e22706b3d57 (giữ nguyên);  DEK đã bọc: 555b61b7416e → 597fbe7b74b6 (đổi)

4) Tắt phiên bản v1 (giả lập vô hiệu/xoá khoá cũ)
   giải mã r1 (đã re-wrap sang v2): OK → số thẻ sinh viên: demo-0001
   giải mã r2 (v2): OK → bản ghi mới sau khi xoay
   giải mã bản ghi bọc bằng v1 chưa re-wrap: LỖI → khoá kek-labflow/v1 đã tắt — không mở được
   ⇒ xoay khoá ≠ xoá khoá cũ: phải re-wrap hết dữ liệu cũ trước khi tắt phiên bản cũ.</div>
<p>Các mã băm trên là kết quả một lần chạy (khoá sinh ngẫu nhiên nên máy bạn ra giá trị khác), nhưng các dòng "giữ nguyên"/"đổi" và các dòng OK/LỖI sẽ giống. Bài học: <strong>xoay khoá không bằng xoá khoá cũ</strong>; chỉ tắt phiên bản cũ sau khi đã re-wrap hết hoặc chắc chắn không còn dữ liệu cần nó.</p>
<p>Khoá trong Key Vault còn có chính sách xoay tự động (<code>az keyvault key rotation-policy update --value …</code>, và <code>az keyvault key rotate</code> để xoay ngay; cả hai có thật trong CLI, xem output ở trên). Chính sách này tạo phiên bản khoá mới — nó <em>không</em> re-wrap dữ liệu của bạn.</p>

<h3>Chứng chỉ: ba "mặt" của một đối tượng</h3>
<p>Một certificate trong Key Vault thực ra hiện ra ba mặt: <strong>certificate</strong> (phần công khai), <strong>key</strong> (khoá riêng của chứng chỉ, truy cập qua API keys; chỉ xuất được nếu chính sách chứng chỉ cho phép <code>exportable</code>) và <strong>secret</strong> (gói PFX/PEM chứa cả khoá riêng, đọc ra được để máy chủ tải về dùng). Hệ quả an ninh: với chứng chỉ exportable, ai đọc được <em>secret cùng tên</em> là lấy được cả khoá riêng; còn chứng chỉ non-exportable thì khoá riêng không rời vault và chỉ dùng được qua API keys (ký, giải mã). Dùng <code>openssl</code> thật để dựng nguyên liệu và nhìn thấy điều đó (khoá sinh trong thư mục tạm rồi xoá, không in ra):</p>
<pre><code class="language-bash">node chay/azd-6-4-key-vault/05-chung-chi.mjs</code></pre>
<div class="out">$ openssl version
OpenSSL 4.1.0 23 Oct 2026 (Library: OpenSSL 4.1.0 23 Oct 2026)

1) Ba "mặt" của một chứng chỉ trong Key Vault (đếm khối PEM, không in nội dung):
   certificate (phần công khai) : có khối CERTIFICATE = true | không chứa khoá riêng = true
   key/secret (gói PFX)         : gói PFX chứa khoá riêng = true | chứa cả chứng chỉ = true
   ⇒ lấy "secret" cùng tên = lấy cả khoá riêng; vì vậy quyền Secrets User trên vault chứa chứng chỉ là quyền RẤT mạnh.

2) Thông tin đọc từ chính chứng chỉ:
   subject=CN=labflow.example.test
   notAfter=Dec 29 16:13:12 2026 GMT

3) Bộ kiểm hết hạn (ngưỡng cảnh báo 30 ngày):
   tls-labflow (chứng chỉ vừa sinh)     còn   19 ngày  → SẮP HẾT HẠN — xoay ngay
   jwt-signing-key                      còn  200 ngày  → ổn
   thuc-te-cu                           còn   -3 ngày  → ĐÃ HẾT HẠN

(đã xoá thư mục tạm: true )</div>
<p>Dòng 3 là bộ kiểm hết hạn mô phỏng việc Event Grid + cảnh báo làm giúp: dòng "còn 19 ngày" đến từ chính chứng chỉ vừa sinh (hạn 20 ngày); hai dòng còn lại là dữ liệu giả để minh hoạ ngưỡng. Với chứng chỉ do Key Vault quản lý, bạn đặt chính sách (<code>az keyvault certificate get-default-policy</code> in chính sách mẫu cho chứng chỉ tự ký; <code>az keyvault certificate create --policy …</code> tạo từ chính sách): thời hạn hiệu lực, hành động khi còn bao nhiêu % hoặc bao nhiêu ngày (tự gia hạn hoặc gửi email), nhà phát hành (tự ký, hoặc tích hợp CA như DigiCert/GlobalSign — kiểm tài liệu "certificate issuers").</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gán Secrets User trên vault chứa chứng chỉ là cho cả khoá riêng của chứng chỉ.</strong> App chỉ cần tải chứng chỉ TLS thì tách vault (hoặc scope) riêng cho chứng chỉ, đừng chung với vault bí mật CSDL. Dịch vụ Azure cần lấy chứng chỉ từ vault (App Service, Application Gateway, Front Door) cũng cần được cấp quyền đúng loại — đọc trang của từng dịch vụ.</p></div>

<h3>Soft delete và purge protection: hai lớp cứu hộ khác nhau</h3>
<p>Hai thứ này hay bị gộp thành một, nhưng chúng trả lời hai câu hỏi khác nhau:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Soft delete (xoá mềm)</span><span class="v">"Xoá nhầm thì lấy lại được không?" Vault/bí mật bị xoá chỉ chuyển sang trạng thái <em>đã xoá</em> trong thời gian giữ (7–90 ngày, mặc định 90); recover được. Luôn bật.</span></div>
<div class="kv"><span class="k">Purge protection (chặn xoá hẳn)</span><span class="v">"Ngay cả người có quyền cũng không xoá hẳn sớm được." Khi bật, không ai (kể cả Owner) purge được trước khi hết thời gian giữ. Tuỳ chọn, bật rồi không tắt lại được.</span></div>
<div class="kv"><span class="k">Purge (xoá hẳn)</span><span class="v">Xoá vĩnh viễn một đối tượng/vault đang ở trạng thái đã xoá; <code>az keyvault purge</code>, <code>az keyvault secret purge</code>.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Active</span><span class="lz-t">Đang dùng</span><span class="lz-d">Đọc/ghi bình thường.</span></div>
<div class="lz-step"><span class="lz-k">Xoá</span><span class="lz-t">Đã xoá (soft-deleted)</span><span class="lz-d">Không dùng được; tên vẫn bị giữ chỗ; còn khôi phục được.</span></div>
<div class="lz-step"><span class="lz-k">Recover</span><span class="lz-t">Quay lại Active</span><span class="lz-d"><code>az keyvault recover</code> / <code>secret recover</code>.</span></div>
<div class="lz-step"><span class="lz-k">Purge hoặc hết hạn giữ</span><span class="lz-t">Mất hẳn</span><span class="lz-d">Không bật purge protection: purge được ngay. Có bật: chỉ khi dịch vụ tự dọn sau hết hạn giữ.</span></div>
</div>
<p>Mô phỏng sau áp đúng các quy tắc đó (theo tài liệu soft-delete overview và mô tả tham số CLI đã in ở trên; thời gian tính bằng ngày logic; bỏ qua thông báo lỗi thật và các đối tượng con). Vault A là kiểu lab (7 ngày, không purge protection); vault B là kiểu production (90 ngày, có purge protection):</p>
<pre><code class="language-bash">node chay/azd-6-4-key-vault/06-soft-delete.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Key Vault thật) — quy tắc theo tài liệu soft-delete-overview và mô tả tham số az keyvault create; thời gian = ngày logic

--- Vault A: giữ 7 ngày, KHÔNG bật purge protection (kiểu lab) ---
ngày   0  tạo kv-lab-a (retention 7)                   OK
ngày   0  xoá kv-lab-a                                 OK
ngày   1  tạo lại cùng tên kv-lab-a                    TỪ CHỐI — tên đang được giữ chỗ bởi vault đã xoá (soft-deleted)
ngày   1  recover kv-lab-a                             OK
ngày   1  xoá lần nữa                                  OK
ngày   2  purge kv-lab-a                               OK
ngày   2  tạo lại cùng tên kv-lab-a                    OK

--- Vault B: giữ 90 ngày, BẬT purge protection (kiểu production) ---
ngày   2  tạo kv-prod-b (retention 90, purge protection) OK
ngày   2  thử tắt purge protection                     TỪ CHỐI — không thể tắt purge protection sau khi đã bật
ngày   2  xoá kv-prod-b (nhầm tay)                     OK
ngày   3  purge kv-prod-b (kẻ xấu hoặc lỡ tay)         TỪ CHỐI — purge protection đang bật — phải chờ hết 90 ngày (còn 89 ngày)
ngày   3  tạo lại cùng tên kv-prod-b                   TỪ CHỐI — tên đang được giữ chỗ bởi vault đã xoá (soft-deleted)
ngày  13  recover kv-prod-b (cứu được)                 OK
ngày  13  xoá lần nữa                                  OK
ngày 102  tạo lại cùng tên kv-prod-b (còn 1 ngày giữ)  TỪ CHỐI — tên đang được giữ chỗ bởi vault đã xoá (soft-deleted)
   (ngày 103) dịch vụ tự dọn "kv-prod-b" khi hết 90 ngày giữ
ngày 103  tạo lại cùng tên kv-prod-b (đã hết hạn giữ)  OK</div>
<ul>
<li>Vault A: sau khi xoá, <em>tạo lại cùng tên bị từ chối</em> vì tên đang bị giữ chỗ; muốn dùng lại tên ngay thì phải purge. Đây chính là chuyện bạn sẽ gặp khi dọn lab (resource group bị xoá nhưng vault vẫn "ở lại" ở trạng thái đã xoá).</li>
<li>Vault B: purge bị chặn dù người xoá là chủ — kẻ có quyền hoặc một lệnh script lỡ tay đều không xoá sạch được trong 90 ngày; recover thì được.</li>
<li>Không có đường tắt: không tắt được purge protection; muốn rút ngắn thời gian giữ thì phải tạo vault mới với giá trị khác (giữ nguyên tắc "đặt khi tạo"; kiểm trang xem có đổi được retention sau khi tạo không).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật purge protection cho vault lab rồi không dọn được.</strong> Vault có purge protection bị xoá sẽ nằm đó đến hết thời gian giữ, tên bị giữ chỗ và bạn không purge được — vô hại về tiền nhưng bẩn tên và gây lỗi "tên đã dùng" khi chạy lại script. Với lab: <code>--retention-days 7</code>, <em>không</em> bật purge protection. Với production: bật, và đưa việc đó vào mã hạ tầng (xem main.tf bên dưới) để mọi vault mới đều có.</p></div>

<h3>Góc kẻ xấu và bài học từ sự cố</h3>
<p><strong>(1) Bí mật lọt vào git.</strong> Con đường quen thuộc nhất không cần "hack" Key Vault: dán khoá vào <code>.env</code>, commit nhầm. Gitleaks (công cụ quét bí mật) bắt được theo mẫu từng loại. Dưới đây là kho git tạm trong <code>tmp/</code> với hai chuỗi giả <em>sinh lúc chạy bằng code</em> (không có chuỗi giống token thật nào trong tệp bài); gitleaks 8.30.1 chạy thật:</p>
<pre><code class="language-bash">node chay/azd-6-4-key-vault/07-gitleaks.mjs</code></pre>
<div class="out">$ gitleaks git --redact -v   (trên kho tạm, 1 commit chứa .env)
Finding:     =REDACTED
RuleID:      azure-ad-client-secret
File:        .env
Line:        2
Finding:     GHCR_TOKEN=REDACTED
RuleID:      generic-api-key
File:        .env
Line:        3
WRN leaks found: 2</div>
<p>Lưu ý trung thực: một mẫu được nhận là <code>azure-ad-client-secret</code>, mẫu kia chỉ vào luật chung <code>generic-api-key</code> — gitleaks không bắt mọi thứ. Công cụ quét là lớp thứ hai; lớp thứ nhất là không có bí mật nào để dán vào <code>.env</code> (managed identity). Quét bí mật trong pipeline sẽ học ở khoá <a href="/courses/devsecops">DevSecOps</a> (đang soạn).</p>
<p><strong>(2) Khoá ký token — bí mật đắt nhất.</strong> Sự cố Storm-0558 (MSRC, 07/2023) cho thấy một khoá ký bị lấy nặng hơn nhiều một mật khẩu bị lộ; chi tiết đúng như trang MSRC nằm ở <a href="/courses/azure-devops/learn?lessonSlug=azd-2-4-su-co-danh-tinh">bài 2.4</a>, ở đây không nhắc lại. Điều nên mang về: khoá ký/bọc là thứ nên nằm trong vault với <em>quyền dùng, không quyền xuất</em>, có phiên bản và xoay.</p>
<p><strong>(3) Xoá nhầm và sao lưu chưa từng thử.</strong> GitLab.com ngày 31/01/2017: theo postmortem chính thức của họ, một thao tác xoá nhầm trên máy CSDL chính làm mất vĩnh viễn dữ liệu trong khoảng 17:20–00:00 UTC, và nhiều cơ chế sao lưu hoá ra không chạy được như tưởng; bản dùng được là một snapshot do một kỹ sư tạo tay vài giờ trước. GitLab không dùng Key Vault — đây là sự cố sao lưu cơ sở dữ liệu, nên bài học áp dụng là <em>diễn tập recover</em>, không phải một tính năng của Key Vault. Rút ra cho Key Vault: soft delete chỉ có giá trị nếu bạn đã <em>thử recover</em> (lab bên dưới có bước đó), và purge protection là lớp bảo vệ trước đúng loại lỡ tay đó. (Nguồn: <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">postmortem GitLab</a>.)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi "có nhật ký" là "đã giám sát".</strong> Key Vault chỉ ghi log <code>AuditEvent</code> nếu bạn bật diagnostic settings và gửi đi đâu đó. Không bật thì sau sự cố không ai trả lời được "ai đã đọc bí mật này lúc nào". Bật từ ngày đầu, gửi vào Log Analytics (bài 7.1), đặt cảnh báo cho thao tác bất thường (xoá vault, purge).</p></div>

<h3>Lab trên tài khoản của bạn (chuỗi lệnh có dọn)</h3>
<p>Cần: tài khoản + ngân sách + Azure CLI đã dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>. Chạy trong một thư mục trống; mọi tài nguyên nằm trong resource group riêng để xoá một lệnh. Giá Key Vault tính theo thao tác và loại khoá/chứng chỉ — xem trang giá chính thức, bài này không chép số. Lab này không tạo máy chủ nào nên rất rẻ, nhưng vẫn dọn ở cuối.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tạo resource group + vault (RBAC, giữ 7 ngày)</div><div class="lz-nsub">Tự gán role Secrets Officer cho mình ở scope vault</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ghi bí mật, xoay thành phiên bản mới</div><div class="lz-nsub">Xem list-versions, đọc bản mới nhất, vô hiệu hoá bản cũ</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Xoá bí mật rồi recover; xoá vault rồi purge</div><div class="lz-nsub">Tự thấy soft delete và tên bị giữ chỗ</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chạy doc-bi-mat.mjs (tuỳ chọn) và dọn</div><div class="lz-nsub">Xoá resource group; kiểm vault không còn ở trạng thái đã xoá</div></div></div>
</div>
<p><strong>Bước 1 — tạo vault.</strong> Tên vault phải duy nhất toàn cầu nên script sinh hậu tố ngẫu nhiên. Lệnh gán role cần Owner/User Access Administrator ở scope tương ứng (trong tài khoản học của bạn thường là chính bạn):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 6.4 bước 1: tạo resource group + Key Vault dùng RBAC, rồi tự cấp quyền ghi bí mật cho chính bạn.
set -euo pipefail
RG=rg-labflow-kv
LOC=southeastasia
KV="kv-lf-$(openssl rand -hex 4)"   # tên vault phải duy nhất toàn cầu, 3–24 ký tự
echo "export KV=$KV RG=$RG LOC=$LOC" &gt; .kv-env
az group create --name "$RG" --location "$LOC" --tags owner=ten-ban env=lab
az keyvault create --name "$KV" --resource-group "$RG" --location "$LOC" &#92;
  --enable-rbac-authorization true --retention-days 7
KV_ID=$(az keyvault show --name "$KV" --query id --output tsv)
ME=$(az ad signed-in-user show --query id --output tsv)
# Owner của subscription KHÔNG tự đọc/ghi được bí mật: cần role ở mặt phẳng dữ liệu
az role assignment create --assignee-object-id "$ME" --assignee-principal-type User &#92;
  --role "Key Vault Secrets Officer" --scope "$KV_ID"
echo "Đã tạo $KV. Đợi vài phút (có thể tới 10 phút) cho quyền có hiệu lực rồi chạy lab-2-bi-mat.sh"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> <code>az group create</code> in JSON có <code>provisioningState</code> là <code>Succeeded</code>; <code>az keyvault create</code> in một JSON của vault có <code>properties.enableRbacAuthorization</code> là <code>true</code>, <code>enableSoftDelete</code> bật và <code>softDeleteRetentionInDays</code> là 7; lệnh gán role in một role assignment cho đúng tên bạn. <strong>Đạt khi:</strong> <code>az keyvault show --name "&#36;KV" --query properties.enableRbacAuthorization</code> in <code>true</code>. (Tên trường theo mô hình dữ liệu Azure Resource Manager; nếu CLI của bạn in khác, đối chiếu <code>az keyvault show</code>.)</p></div>
<p><strong>Bước 2 — bí mật, phiên bản, vô hiệu hoá.</strong> Chạy sau khi quyền có hiệu lực (gặp 403 thì chờ thêm rồi chạy lại, có thể tới 10 phút):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 6.4 bước 2: ghi bí mật, xoay (phiên bản mới), đọc đúng phiên bản, vô hiệu hoá một phiên bản.
set -euo pipefail
# shellcheck disable=SC1091
source .kv-env
az keyvault secret set --vault-name "$KV" --name db-url --value 'postgres://demo:mat-khau-1@host/labflow' &#92;
  --expires "$(date -u -v+90d +%Y-%m-%dT%H:%M:%SZ 2&gt;/dev/null || date -u -d '+90 days' +%Y-%m-%dT%H:%M:%SZ)" &#92;
  --query '{id:id,het_han:attributes.expires}' --output json
az keyvault secret set --vault-name "$KV" --name db-url --value 'postgres://demo:mat-khau-2@host/labflow' &#92;
  --query id --output tsv
az keyvault secret list-versions --vault-name "$KV" --name db-url &#92;
  --query '[].{phien_ban:id,bat:attributes.enabled}' --output table
# bản mới nhất (không chỉ định version)
az keyvault secret show --vault-name "$KV" --name db-url --query value --output tsv
# vô hiệu hoá phiên bản cũ (lấy mã phiên bản thứ hai trong danh sách tuỳ ngày tạo)
OLD=$(az keyvault secret list-versions --vault-name "$KV" --name db-url --query 'sort_by([],&amp;attributes.created)[0].id' --output tsv)
az keyvault secret set-attributes --id "$OLD" --enabled false</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh set đầu in id bí mật kèm ngày hết hạn (90 ngày sau hôm nay); lệnh set thứ hai in một id <em>khác</em> chỉ ở đoạn cuối (mã phiên bản mới); <code>list-versions</code> in bảng hai dòng, đều bật; lệnh <code>show</code> in chuỗi chứa <code>mat-khau-2</code>; sau <code>set-attributes</code>, <code>list-versions</code> chạy lại cho thấy một phiên bản bị tắt. <strong>Đạt khi:</strong> bạn chỉ ra được hai phiên bản và nói rõ phiên bản nào app sẽ đọc nếu không ghim mã.</p></div>
<p><strong>Bước 3 — xoá, recover, purge.</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 6.4 bước 3: soft delete — xoá bí mật, thấy nó nằm "đã xoá", khôi phục; rồi xoá vault và purge.
set -euo pipefail
# shellcheck disable=SC1091
source .kv-env
az keyvault secret delete --vault-name "$KV" --name db-url --query '{xoa_luc:deletedDate,se_bi_xoa_han:scheduledPurgeDate}' --output json
az keyvault secret list-deleted --vault-name "$KV" --query '[].name' --output tsv
sleep 15   # xoá là thao tác bất đồng bộ; chờ một chút trước khi khôi phục
az keyvault secret recover --vault-name "$KV" --name db-url
az keyvault secret show --vault-name "$KV" --name db-url --query name --output tsv
# xoá cả vault: tên vault vẫn bị giữ chỗ vì đang ở trạng thái soft-deleted
az keyvault delete --name "$KV" --resource-group "$RG"
az keyvault list-deleted --query "[?name=='$KV'].{ten:name,purge_protection:properties.purgeProtectionEnabled,het_han:properties.scheduledPurgeDate}" --output table
az keyvault purge --name "$KV" --location "$LOC"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> sau <code>secret delete</code>, JSON có ngày xoá và ngày dự kiến bị dọn; <code>list-deleted</code> liệt kê <code>db-url</code>; sau <code>recover</code> lệnh <code>show</code> lại in được <code>db-url</code>; sau <code>keyvault delete</code>, vault xuất hiện trong <code>keyvault list-deleted</code> (bảng một dòng); sau <code>purge</code>, vault biến mất khỏi danh sách đã xoá. Nếu thao tác purge báo vault còn trong thời gian giữ vì có purge protection thì lab của bạn đã bật công tắc đó — hãy dừng và xem lại bẫy ở trên. <strong>Đạt khi:</strong> bạn tự tay đưa một bí mật từ "đã xoá" về "đang dùng".</p></div>
<p><strong>Bước 4 — dọn.</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lab 6.4 dọn: xoá resource group (vault nếu còn sẽ rơi vào trạng thái soft-deleted — purge để giải phóng tên).
set -euo pipefail
# shellcheck disable=SC1091
source .kv-env
az group delete --name "$RG" --yes --no-wait
echo "Đang xoá $RG. Vài phút sau kiểm tra:"
echo "  az group exists --name $RG                  # phải in false"
echo "  az keyvault list-deleted --query &#92;"[?name=='$KV'].name&#92;" --output tsv   # còn tên ⇒ az keyvault purge --name $KV --location $LOC"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> sau vài phút <code>az group exists</code> in <code>false</code>, và lệnh <code>list-deleted</code> không còn tên vault của bạn (nếu còn thì chạy <code>az keyvault purge</code> như script gợi ý). <strong>Đạt khi:</strong> cả hai kiểm tra sạch.</p></div>

<h3>Cùng ý tưởng, viết thành mã hạ tầng (Terraform azurerm)</h3>
<p>Đây là cách vault + quyền nên được dựng khi làm thật: quyền gán cho danh tính của app ở scope vault, retention và purge protection là tham số của mã chứ không phải ô click. Tệp đã qua <code>terraform fmt -check</code> (xem output bên dưới); <code>init/plan/apply</code> với provider azurerm cần tải provider và chạm Azure nên <strong>không chạy trong bài</strong>. Tên thuộc tính <code>rbac_authorization_enabled</code> thuộc azurerm 4.x (3.x gọi là <code>enable_rbac_authorization</code>); kiểm trang provider theo phiên bản bạn ghim. Terraform sâu hơn ở <a href="/courses/azure-devops/learn?lessonSlug=azd-10-2-terraform-azurerm">bài 10.2</a>.</p>
<pre><code class="language-text">terraform {
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~&gt; 4.0"
    }
  }
}

variable "subscription_id" {
  type        = string
  description = "Azure subscription ID (azurerm 4.x requires it)"
}

variable "app_principal_id" {
  type        = string
  description = "Object ID of the app's managed identity"
}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
}

data "azurerm_client_config" "current" {}

resource "azurerm_resource_group" "kv" {
  name     = "rg-labflow-kv"
  location = "southeastasia"
  tags = {
    owner = "cuong"
    env   = "lab"
  }
}

resource "azurerm_key_vault" "main" {
  name                       = "kv-labflow-demo01"
  location                   = azurerm_resource_group.kv.location
  resource_group_name        = azurerm_resource_group.kv.name
  tenant_id                  = data.azurerm_client_config.current.tenant_id
  sku_name                   = "standard"
  rbac_authorization_enabled = true
  soft_delete_retention_days = 7
  purge_protection_enabled   = false
}

# The app reads secrets: Secrets User, scoped to this one vault
resource "azurerm_role_assignment" "app_reads" {
  scope                = azurerm_key_vault.main.id
  role_definition_name = "Key Vault Secrets User"
  principal_id         = var.app_principal_id
}

# Whoever runs Terraform writes secrets: Secrets Officer
resource "azurerm_role_assignment" "deployer_writes" {
  scope                = azurerm_key_vault.main.id
  role_definition_name = "Key Vault Secrets Officer"
  principal_id         = data.azurerm_client_config.current.object_id
}

resource "azurerm_key_vault_secret" "db_url" {
  name            = "db-url"
  value           = "placeholder-set-by-pipeline"
  key_vault_id    = azurerm_key_vault.main.id
  expiration_date = "2027-06-30T00:00:00Z"
  depends_on      = [azurerm_role_assignment.deployer_writes]
  lifecycle {
    ignore_changes = [value]
  }
}</code></pre>
<div class="out">terraform fmt -check main.tf                   OK</div>
<p>Dòng <code>lifecycle { ignore_changes = [value] }</code> là ý thiết kế: Terraform tạo chỗ giữ bí mật, còn <em>giá trị thật</em> do pipeline/người vận hành ghi — để giá trị khỏi nằm trong tệp mã và trong state. (State Terraform có thể chứa giá trị bí mật dạng chữ thường nếu bạn để giá trị trong mã; đó là lý do không đặt bí mật thật ở đó.)</p>
<div class="out">node --check doc-bi-mat.mjs                    OK
node --check bao-boc-khoa.mjs                  OK
shellcheck lab-1-tao.sh                        OK
shellcheck lab-2-bi-mat.sh                     OK
shellcheck lab-3-xoa.sh                        OK
shellcheck lab-4-don.sh                        OK</div>
<p>Cú pháp hai tệp SDK ở trên và bốn script lab đều đã qua <code>node --check</code> và <code>shellcheck</code> thật như hiển thị — đây chỉ chứng minh <em>cú pháp</em>, không chứng minh chúng chạy đúng trên Azure.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu app báo 403 khi đọc bí mật?</strong> Theo thứ tự: danh tính của app đã bật chưa → role <code>Key Vault Secrets User</code> đã gán ở scope vault chưa (đúng danh tính, đúng vault) → role mới gán chờ lan truyền → tường lửa vault/private endpoint có chặn nguồn gọi → vault có đang dùng access policy (role bị bỏ qua). Phân biệt nhanh: lỗi thiếu role nêu hành động bị từ chối (<code>…/getSecret/action</code>), lỗi tường lửa nêu "Client address is not authorized" kèm IP (xem khung "403 do tường lửa vault" ở mục RBAC). Đừng đoán: đọc thông báo lỗi và dòng <code>AuditEvent</code> nếu đã bật log.</li>
<li><strong>Nếu xoá resource group chứa vault?</strong> Vault rơi vào trạng thái đã xoá, tên bị giữ chỗ. <code>recover</code> lấy lại được vault và bí mật nhưng <strong>không lấy lại role assignment</strong> (và Event Grid subscription): theo tài liệu, bạn phải gán lại <code>Key Vault Secrets User</code> cho app, nếu không app vẫn 403 dù vault đã về. Nếu bật purge protection thì không dọn được đến hết hạn giữ. Production nên có khoá chống xoá (bài 1.3) và purge protection.</li>
<li><strong>Nếu bí mật bị lộ?</strong> Xoay ngay (bước 1–4 ở mục xoay), vô hiệu hoá phiên bản bị lộ, rồi đọc log truy cập xem ai đã đọc. Đổi bí mật không thu hồi được thứ đã bị sao chép, nên thứ tự là: <em>cắt đường dùng bản cũ</em> trước, điều tra sau.</li>
<li><strong>Nếu dùng chung một vault cho mọi môi trường?</strong> Dev đọc được bí mật prod. Mỗi môi trường một vault, quyền gán theo nhóm.</li>
<li><strong>Nếu app gọi Key Vault mỗi yêu cầu?</strong> Chậm và có thể bị 429. Đọc một lần lúc khởi động hoặc cache có hạn (như mô phỏng xoay ở trên).</li>
</ul>

<h3>Với cuongthai.com thì việc này đang làm thế nào, và khi nào mới đáng dùng Key Vault?</h3>
<div class="note-ct"><p>Theo tình huống thật của cuongthai.com: bí mật nằm ở <code>/opt/…/.env</code> trên VPS, ảnh Docker build ở máy nhà rồi VPS chỉ kéo về; có một lần chạy test ở máy cá nhân với khoá R2 thật khiến rác test nằm trên bucket production (10/10/2026) và cách sửa là "hộp cát" cho môi trường không phải production.</p></div>
<ul>
<li><strong>Với một người vận hành và một VPS</strong>, <code>.env</code> quyền chặt (chỉ người dùng chạy dịch vụ đọc được) cộng một bản sao lưu bí mật tách khỏi máy là đủ hợp lý; không có lý do thuê thêm Key Vault chỉ vì "nghe chuyên nghiệp".</li>
<li><strong>Key Vault bắt đầu đáng khi</strong>: nhiều người cùng đọc bí mật nhưng cần phân vai (ai đọc, ai ghi); cần sổ ghi "ai đọc lúc nào"; cần xoay có phiên bản và quay lui; hoặc khách hàng yêu cầu kiểm toán. Bài học từ lần 10/10: <em>tách môi trường bằng quyền</em> — máy dev không được đọc vault của prod.</li>
<li><strong>Một ranh giới thật:</strong> VPS nằm ngoài Azure không có managed identity sẵn; muốn đọc Key Vault từ đó bạn phải đưa cho nó một thông tin đăng nhập — tức "bí mật để mở két bí mật". Máy ngoài Azure có hướng dùng Azure Arc để có danh tính (kiểm tài liệu "Arc-enabled servers managed identity"). Managed identity chỉ có ý nghĩa đầy đủ khi workload <em>chạy trong</em> Azure — đó là lý do Key Vault hợp nhất với App Service/AKS/VM của Azure.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Mỗi môi trường một vault</strong> (dev/staging/prod), trong resource group của chính ứng dụng; tag chủ sở hữu, môi trường, chi phí.</li>
<li><strong>RBAC, gán cho nhóm và danh tính ứng dụng</strong>: app → Secrets User; pipeline → Secrets Officer; con người hạn chế, dùng nhóm Entra và quyền có thời hạn khi cần.</li>
<li><strong>Soft delete + purge protection bật trên production</strong>, thường do Azure Policy ép; vault nằm sau private endpoint, tắt truy cập công cộng (bài 3.2).</li>
<li><strong>Diagnostic settings bật từ ngày đầu</strong>, gửi tới Log Analytics; cảnh báo cho xoá/purge và cho lỗi 403 bất thường.</li>
<li><strong>Bí mật hết hạn có hạn rõ ràng</strong> + cảnh báo sắp hết hạn; xoay mật khẩu theo quy trình hai tài khoản hoặc do Function xoay.</li>
<li><strong>Mã hạ tầng</strong> (Bicep/Terraform) tạo vault và gán quyền, giá trị bí mật do pipeline/người có quyền ghi riêng (và pipeline xác thực bằng workload identity federation — bài 9.4 — không giữ bí mật nào để mở két).</li>
<li><strong>Intern tuần đầu</strong> thường chỉ được Reader/Key Vault Reader: nhìn được danh sách bí mật và metadata, không đọc được giá trị. Việc đầu hợp lý: lập bảng "bí mật nào / hết hạn khi nào / ai đọc được / có ghim phiên bản không" và hỏi mentor chỗ lệch chuẩn. Mọi thay đổi gắn với work item (Boards, chương 8).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) Key Vault dùng để làm gì, và vì sao không để mật khẩu trong app settings hay trong git?</strong><br>Mẫu: Key Vault là nơi cất bí mật, khoá và chứng chỉ; quyền đọc tách theo danh tính, có phiên bản, có nhật ký truy cập và có xoá mềm. Để trong app settings thì ai đọc được cấu hình là thấy; để trong git thì ở lại trong lịch sử, lộ là phải xoay. Đào sâu: "Vậy app biết mật khẩu để mở Key Vault không?" — không; app dùng managed identity, Azure cấp token cho danh tính đó. Lỗi hay gặp: nói "Key Vault mã hoá nên an toàn" mà không nhắc quyền và danh tính.</p>
<p><strong>2. (Intern → 1–2 năm) App Service đọc bí mật từ Key Vault bị 403. Bạn kiểm gì?</strong><br>Mẫu: danh tính (system hoặc user-assigned) đã bật; role <code>Key Vault Secrets User</code> gán đúng danh tính ở scope vault (hoặc cha); role mới gán chờ lan truyền; vault dùng RBAC chứ không access policy; tường lửa/private endpoint của vault có cho nguồn gọi; tham chiếu viết đúng cú pháp. Đào sâu: "Owner của subscription có đọc được không?" — không, Owner là quyền quản lý; phải có role dữ liệu. Lỗi hay gặp: thêm Contributor/Owner cho app "cho chắc".</p>
<p><strong>3. (1–2 năm) RBAC khác access policy ở Key Vault chỗ nào, và vì sao nên chọn RBAC?</strong><br>Mẫu: access policy lưu quyền dữ liệu trong thuộc tính của vault nên người có quyền ghi vault (Contributor) tự cấp quyền đọc cho mình; RBAC dùng cơ chế chung của Azure, có kế thừa scope, có audit chung, và Contributor không tạo được role assignment. Đào sâu: "Quyền gán ở scope nào?" — thường scope vault; scope một bí mật làm được nhưng khó quản lý. Lỗi hay gặp: nhầm hai mặt phẳng điều khiển/dữ liệu.</p>
<p><strong>4. (3+ năm) Thiết kế xoay mật khẩu CSDL không gián đoạn và chống xoá nhầm kho bí mật.</strong><br>Mẫu: hai tài khoản luân phiên; ghi phiên bản mới vào vault; app dùng tham chiếu không ghim phiên bản hoặc SDK cache có hạn; chỉ đổi tài khoản cũ sau hạn cache; <code>expires</code> + Event Grid cảnh báo; vault có soft delete và purge protection, khoá chống xoá resource group, log AuditEvent, diễn tập recover. Đào sâu: "Khóa mã hoá dữ liệu xoay thế nào?" — envelope encryption, re-wrap DEK bằng phiên bản KEK mới trước khi tắt phiên bản cũ. Lỗi hay gặp: xoay trong vault mà quên đổi ở CSDL (hoặc ngược lại), và tắt khoá cũ khi còn dữ liệu cần nó.</p>
<p><strong>Thêm.</strong> "Key Vault khác Secrets Manager chỗ nào?" — Key Vault gom secrets/keys/certificates vào một vault, RBAC dữ liệu riêng, có purge protection; không tự xoay mật khẩu CSDL cho bạn; Secrets Manager có Lambda xoay quản sẵn cho vài dịch vụ AWS. Câu về chứng chỉ hay gặp: "AZ-104 hỏi gì về Key Vault?" — kiểm đề cương mới nhất trên trang chứng chỉ (bài <a href="/courses/azure-devops/learn?lessonSlug=azd-11-1-chung-chi">11.1</a>).</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy lại các chương trình trong thư mục bài: <code>02-rbac-kv.mjs</code>, <code>03-xoay.mjs</code>, <code>04-envelope.mjs</code>, <code>06-soft-delete.mjs</code>, <code>08-kv-reference.mjs</code> (<code>node tên-tệp</code>).</li>
<li>Trong <code>02-rbac-kv.mjs</code>, thêm vào mảng <code>gan</code> một dòng <code>['thuc-tap', 'Key Vault Reader', 'kv-labflow-prod']</code> rồi chạy lại: <code>thuc-tap</code> đọc được metadata nhưng vẫn không đọc được nội dung ở mục [1]. Giải thích vì sao.</li>
<li>Trong <code>03-xoay.mjs</code> đổi <code>const TTL = 4</code> thành <code>1</code> và chạy lại: kiểu A mất bao nhiêu yêu cầu, và vì sao số lần đọc vault tăng?</li>
<li>Trong <code>appsettings.json</code> bỏ mã phiên bản khỏi <code>SMTP_PASSWORD</code> rồi chạy <code>08-kv-reference.mjs</code>: dòng đó chuyển sang nhãn nào?</li>
<li>Làm lab bước 1–4 trên tài khoản Azure, kết thúc bằng <code>lab-4-don.sh</code>.</li>
</ol><p><strong>Đạt khi:</strong> bạn giải thích được bằng lời "vì sao Owner không đọc được bí mật", <code>az group exists --name rg-labflow-kv</code> in <code>false</code>, và danh sách <code>az keyvault list-deleted</code> không còn vault của bạn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Key Vault (két khoá)</span><span class="v">Dịch vụ Azure giữ bí mật, khoá mật mã và chứng chỉ, kiểm quyền bằng danh tính.</span></div>
<div class="kv"><span class="k">Secret / Key / Certificate</span><span class="v">Ba loại đối tượng trong vault: chuỗi bí mật, khoá mật mã, chứng chỉ X.509.</span></div>
<div class="kv"><span class="k">Data plane (mặt phẳng dữ liệu)</span><span class="v">Thao tác trên nội dung bên trong vault (đọc bí mật, wrap khoá), tách với quản lý vault.</span></div>
<div class="kv"><span class="k">Access policy (chính sách truy cập — mô hình cũ)</span><span class="v">Quyền dữ liệu lưu trong thuộc tính vault; người ghi vault có thể tự cấp quyền.</span></div>
<div class="kv"><span class="k">Rotation (xoay)</span><span class="v">Đổi giá trị bí mật hoặc khoá theo lịch/khi nghi lộ; trong vault là tạo phiên bản mới.</span></div>
<div class="kv"><span class="k">Envelope encryption (mã hoá phong bì)</span><span class="v">Mã hoá dữ liệu bằng DEK cục bộ, bọc DEK bằng KEK nằm trong vault.</span></div>
<div class="kv"><span class="k">Soft delete (xoá mềm)</span><span class="v">Đối tượng bị xoá còn khôi phục được trong thời gian giữ (7–90 ngày).</span></div>
<div class="kv"><span class="k">Purge protection (chặn xoá hẳn)</span><span class="v">Chặn mọi người purge sớm; bật rồi không tắt lại được.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Key Vault gom bí mật, khoá và chứng chỉ vào một vault; tương đương gần đúng Secrets Manager + KMS + ACM của AWS.</li>
<li>Dùng RBAC và gán role dữ liệu nhỏ nhất: app = Secrets User, pipeline = Secrets Officer; Owner/Contributor không tự đọc được bí mật.</li>
<li>App đọc bằng managed identity (tham chiếu hoặc SDK); ghim phiên bản làm xoay không tới app.</li>
<li>Xoay không gián đoạn = đổi ở hệ thống đích đúng thứ tự, hai tài khoản luân phiên, chỉ thu hồi bản cũ sau hạn cache; khoá xoay bằng re-wrap, không xoá khoá cũ sớm.</li>
<li>Soft delete (luôn bật) cứu xoá nhầm; purge protection chặn xoá hẳn và không tắt lại được — bật cho production, không bật cho lab.</li>
<li>Bật log AuditEvent và đã thử recover thì mới gọi là bảo vệ; với một VPS và một người vận hành, .env quyền chặt vẫn đủ cho tới khi cần phân vai và kiểm toán.</li>
</ul>

<a class="link-card" href="https://learn.microsoft.com/en-us/azure/key-vault/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Azure Key Vault — tài liệu</span><span class="lc-sub">Điểm vào: tổng quan, RBAC guide, soft delete, xoay bí mật, giới hạn dịch vụ.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">AWS to Azure services comparison</span><span class="lc-sub">Bảng đối chiếu chính thức Secrets Manager/KMS/ACM với các thành phần Key Vault.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/role-based-access-control/overview" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Azure RBAC overview</span><span class="lc-sub">Role, scope, assignment và hai mặt phẳng điều khiển/dữ liệu.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/app-service/" target="_blank" rel="noopener">
  <span class="lc-ico">🏠</span>
  <span class="lc-body"><span class="lc-title">Azure App Service — tài liệu</span><span class="lc-sub">Key Vault references trong app settings và managed identity của app.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/cli/azure/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Azure CLI reference</span><span class="lc-sub">Mọi tham số của az keyvault (secret, key, certificate, purge, recover).</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab postmortem, 31/01/2017</span><span class="lc-sub">Bài học "sao lưu và cứu hộ chỉ có giá trị khi đã diễn tập".</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Công cụ quét bí mật trong kho git — lớp thứ hai sau "không có bí mật để dán".</span></span>
</a>
</div>
`,
    },
    {
      title: "6.5 — 🧪 Lab 6: check LabFlow's data and secrets plan + 🛠 Project milestone 6|||6.5 — 🧪 Lab 6: kiểm kế hoạch dữ liệu và bí mật của LabFlow + 🛠 Mốc dự án 6",
      slug: "azd-6-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 6: viết năm hàm kiểm kế hoạch dữ liệu của LabFlow (storage account và SAS, luật vòng đời, PostgreSQL và khôi phục, quyền thật trên Key Vault), kiểm trạng thái thật trên tài khoản của bạn, rồi nộp Mốc dự án 6 là thẻ dữ liệu nào nằm ở đâu và vì sao của đề tài.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.5 · Lab and Project Milestone 6</span>
<h2>Lab 6: let a machine read LabFlow's storage, database and Key Vault plan and catch the mistakes before anything is created</h2>
<p class="lead">This lab merges the four lessons of chapter 6 (Storage and SAS, redundancy and lifecycle, PostgreSQL Flexible Server, Key Vault) into a job that looks like your first week at work: you receive a draft of "where LabFlow's data and secrets live on Azure", then write five checking functions so a machine points out the accidental public access, the SAS link as long as a rental contract, the lifecycle rule that bites itself, the backup that was never restored, and the wrong person who can open the safe. Part A runs on your machine with no account. Part B builds a small storage account and a small Key Vault on your own account, deliberately gets three things wrong, and lets the checker catch them. Finally you hand in Project Milestone 6: the "which data lives where, and why" card for your topic.</p>

<h3>Minimum route — follow this order, do not read everything first</h3>
<p>The lesson has many files, but the most valuable part is the <em>five [SỬA] functions</em> in <code>data.mjs</code> ("SỬA" is the Vietnamese marker for "fix this"). Take this short path and you learn something worthwhile whichever step you stop at:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Copy 3 files</span><span class="lz-d"><code>data.mjs</code> (starter code), <code>check-data.mjs</code> (the tests) and <code>roles.json</code>. The <code>plan/</code> folder is only needed when you run <code>report-plan.mjs</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Part A</span><span class="lz-d">Run <code>node check-data.mjs ./data.mjs</code> and fix function after function until it is green, 115/115. This is the core of the lab.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Part B, Milestone 6, Part C</span><span class="lz-d">Only after Part A is green: copy the remaining files, check real resources, hand in the Milestone 6 card, then let the pipeline check again.</span></div>
</div>
<p>In the section "The files of the lab", a file marked <strong>[just copy, no need to read]</strong> is copied verbatim and run. A file marked <strong>[read carefully]</strong> is where you learn.</p>

<h3>Context and the brief</h3>
<p>A hypothetical situation. You are a DevOps intern in the LabFlow team (lab room booking, equipment lending, sensor readings). After four weeks the team has a <code>plan/</code> folder with three files: <code>storage.json</code> (a storage account, three SAS links about to be handed out, three lifecycle rules), <code>database.json</code> (a PostgreSQL Flexible Server and one restore drill) and <code>vault.json</code> (a Key Vault, who has which role, the secrets and some app settings). Your team lead writes: "On Friday I press create on production. I will not press it with this draft. Write me a checker: a machine reads the draft and says where data leaks, where data is lost when something goes wrong, where money drains. I review this afternoon."</p>
<p>Everyday analogy: before a warehouse opens, the manager walks around with a list. "The back door is left open 'for convenience'." "The entry pass says valid one year and includes permission to delete." "Goods moved to the cold store were shipped out at once, and a full month of cold storage is charged." "The backup cabinet is full, but nobody has opened it to see whether it can still be read." "The intern holds the Building Manager card but cannot open the safe, while the sales clerk has a key that opens the safe and changes its code." Writing the checker means playing the person with that list, but letting a machine do the walking.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Part A</span><span class="lz-t">Write five checkers</span><span class="lz-d">File <code>data.mjs</code>: storage account, SAS, lifecycle rules, PostgreSQL (including restore), Key Vault (roles, references, secrets).</span></div>
  <div class="lz-step"><span class="lz-k">Part B</span><span class="lz-t">Check real resources</span><span class="lz-d">Build a storage account and a Key Vault in one dedicated resource group, deliberately set things wrong, export JSON, let <code>audit-live.mjs</code> catch them.</span></div>
  <div class="lz-step"><span class="lz-k">Milestone 6</span><span class="lz-t">The <code>moc6.yml</code> card</span><span class="lz-d">For your topic: which data goes in Blob, PostgreSQL, Key Vault and why; checked by <code>check-moc6.mjs</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Part C</span><span class="lz-t">Pipeline checks again</span><span class="lz-d">Push to a repo, let Azure Pipelines rerun the checkers, then delete the whole resource group.</span></div>
</div>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-6-lab-6">Cloud AWS — 6.6 Lab chapter 6 + interview questions</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-7-lab-2">2.7 Lab chapter 2</a>: you have already merged a data chapter (RDS, Secrets Manager, S3) into a lab and you know that "public bucket", "backup never restored" and "secret in an environment variable" are real mistakes. Today you do the same job with Azure's parts, so this lesson does not re-teach concepts; it makes you apply the rules that are <em>specific to Azure</em> from the previous four lessons.</p></div>

<h3>What you bring from the previous four lessons</h3>
<table>
<thead><tr><th>Lesson</th><th>Idea to carry</th><th>Used in</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-6-1-storage">6.1 Storage and SAS</a></td><td>A storage account name is 3–24 characters, lowercase letters and digits only, globally unique. Public access is blocked by two switches (account level and container level); set <code>false</code> <em>explicitly</em> instead of relying on a default. Turning Shared Key off makes service SAS and account SAS get rejected; only a user delegation SAS (signed with an Entra identity) still works. A SAS is a ticket with a clock: short expiry, least permissions, one blob, HTTPS only. The Cool/Cold/Archive tiers have minimums of 30/90/180 days.</td><td><code>storageProblems</code>, <code>sasProblems</code>, <code>earlyDeleteDays</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-6-2-du-phong-files">6.2 Redundancy and lifecycle</a></td><td>LRS (one datacenter), ZRS (several zones), GRS/GZRS (plus a secondary region). Redundancy saves you from broken hardware, <em>not</em> from accidental deletion: you need soft delete (kept 1–365 days). Archive does not go with ZRS/GZRS/RA-GZRS. Deleting or changing tier before the minimum is charged an early deletion fee.</td><td><code>storageProblems</code>, <code>lifecycleProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-6-3-database">6.3 PostgreSQL Flexible Server</a></td><td>Backups are kept 7–35 days; point-in-time restore ALWAYS creates a new server; geo backup is chosen only at creation. Three network modes: public + allowed IPs, VNet integration (delegated subnet, at least /28, private DNS zone ending in <code>postgres.database.azure.com</code>), private endpoint. Production: delete lock and a restore that has actually been rehearsed.</td><td><code>dbProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">6.4 Key Vault</a></td><td>The RBAC model; smallest data roles (app = Secrets User, pipeline = Secrets Officer). Owner/Contributor cannot read secrets by themselves because data permissions live in <code>dataActions</code>. Soft delete 7–90 days; purge protection on for production, off for labs because it cannot be switched back. A <code>@Microsoft.KeyVault(…)</code> reference without a pinned version lets secret rotation reach the app.</td><td><code>vaultProblems</code></td></tr>
</tbody>
</table>
<p>The whole chapter in one line per item (following the official AWS ↔ Azure service comparison on Microsoft Learn; "close to" rather than "identical"):</p>
<table>
<thead><tr><th>What you need</th><th>AWS (you learned)</th><th>Azure (chapter 6)</th><th>Difference worth remembering</th></tr></thead>
<tbody>
<tr><td>Store files (objects)</td><td>S3</td><td>Blob Storage inside a storage account</td><td>Azure's "bucket" is a container inside a storage account; control-plane rights differ from data-plane rights</td></tr>
<tr><td>Pre-signed URL</td><td>Presigned URL</td><td>SAS (the user delegation SAS is the kind to use)</td><td>Three kinds of SAS; how you revoke depends on the kind</td></tr>
<tr><td>Cold tiers and lifecycle</td><td>Lifecycle rule, IA/Glacier</td><td>Lifecycle management policy, Cool/Cold/Archive</td><td>Minimums of 30/90/180 days and the early deletion fee</td></tr>
<tr><td>Managed PostgreSQL</td><td>RDS for PostgreSQL</td><td>Azure Database for PostgreSQL – Flexible Server</td><td>Point-in-time restore always creates a new server; the three network modes are chosen up front</td></tr>
<tr><td>Secrets, keys</td><td>Secrets Manager + KMS</td><td>Key Vault</td><td>Data access is its own role (Secrets User/Officer); Owner cannot read by itself</td></tr>
</tbody>
</table>

<h3>Three kinds of content in this lab (read carefully so you do not mix them up)</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Run for real on the authoring machine</span><span class="lz-v">Every <em>output</em> block in this lesson: the Node checkers (<code>check-data.mjs</code>, <code>report-plan.mjs</code>, <code>audit-live.mjs</code>, <code>check-moc6.mjs</code>), Azure CLI 2.93.0 <code>az … --help</code>, <code>js-yaml</code>, <code>shellcheck</code>. The authoring machine is not logged in to Azure.</span></div>
  <div class="lz-layer"><span class="lz-k">Simulated rules</span><span class="lz-v">The five functions you write are <em>the lab's rules</em> drawn from lessons 6.1–6.4, not real Azure: the 60-minute SAS threshold is the lab's own (Azure sets no such limit), the actions in <code>roles.json</code> are a shortened version, and "production must have a delete lock" is the team's policy, not an Azure law.</span></div>
  <div class="lz-layer"><span class="lz-k">Commands for you to type</span><span class="lz-v">Every <code>az …</code> command that touches an account (Part B). The lesson does not invent their results; after each command block a paragraph "Not run in this lesson — on your machine you should see" describes in words what to expect.</span></div>
</div>
<div class="note-ct">The two folders <code>live.sample-truoc/</code> and <code>live.sample-sau/</code> are <em>hand-written</em> data in the shape the <code>az … show</code> commands of Part B will produce; the program reading them is real, but the data itself is not taken from any Azure account. Every name (<code>stlabflow48217</code>, <code>SUB</code>, <code>kv-lf-3fa9c1d2</code>) is fake.</div>

<h3>Requirements (numbered)</h3>
<ol>
<li><strong><code>storageProblems(account)</code></strong>: eight codes — <code>BAD_ACCOUNT_NAME</code>, <code>PUBLIC_ACCESS_NOT_OFF</code> (only <code>false</code> passes; <code>null</code> or missing is an error), <code>SHARED_KEY_NOT_OFF</code>, <code>TLS_TOO_OLD</code> (only TLS1_2 and above pass), <code>CONTAINER_PUBLIC</code>, <code>MISSING_TAGS</code> (all of <code>project</code>, <code>owner</code>, <code>env</code>), <code>REDUNDANCY_TOO_WEAK</code> (compare <code>sku</code> with what must survive: <code>disk</code>, <code>zone</code> or <code>region</code>) and <code>NO_SOFT_DELETE</code> (needs 1–365 days).</li>
<li><strong><code>sasProblems(sas, account)</code></strong>: six codes — <code>SAS_NOT_USER_DELEGATION</code>, <code>SAS_TOO_LONG</code> (expiry beyond <code>SAS_MAX_MINUTES</code>), <code>SAS_TOO_MANY_PERMISSIONS</code> (read only <code>r</code>; write only <code>c</code>, <code>w</code>), <code>SAS_HTTP_ALLOWED</code>, <code>SAS_SCOPE_TOO_WIDE</code> (only scope <code>blob</code> passes) and <code>SAS_BLOCKED_BY_SHARED_KEY_OFF</code> (a key-signed SAS on an account that has Shared Key turned off).</li>
<li><strong><code>lifecycleProblems(rule, account)</code></strong>: three codes — <code>DELETE_BEFORE_MIN_RETENTION</code> (deleted before the minimum of the tier it sits in), <code>LEAVES_TIER_EARLY</code> (moved from Cool to Archive before the 30-day minimum) and <code>ARCHIVE_WITH_ZRS</code>. Plus the helper <code>earlyDeleteDays</code>, already written correctly.</li>
<li><strong><code>dbProblems(db)</code></strong>: twelve codes about backups (<code>BACKUP_RETENTION_OUT_OF_RANGE</code>, <code>GEO_BACKUP_OFF</code>), delete protection (<code>NO_DELETE_LOCK</code>), network (<code>FIREWALL_OPEN_TO_WORLD</code>, <code>PROD_PUBLIC_ONLY</code>, <code>SUBNET_TOO_SMALL</code>, <code>SUBNET_NOT_DELEGATED</code>, <code>DNS_ZONE_SUFFIX_BAD</code>) and restore (<code>NO_RESTORE_DRILL</code>, <code>RESTORE_TARGET_IN_FUTURE</code>, <code>RESTORE_BEFORE_RETENTION</code>, <code>RESTORE_REUSES_NAME</code>).</li>
<li><strong><code>vaultProblems(vault, roles)</code></strong>: fifteen codes — vault name, the RBAC model, soft delete, purge protection, audit log, each person's <em>real permissions</em> (computed from the <code>dataActions</code> of roles assigned at a scope that contains the vault), secrets without an expiry, and three kinds of app-setting mistakes (<code>PLAIN_SECRET_SETTING</code>, <code>REF_PINNED_VERSION</code>, <code>REF_WRONG_VAULT</code>/<code>REF_TO_MISSING_SECRET</code>).</li>
<li><strong>Read the report and fix the plan</strong>: run <code>report-plan.mjs</code>, order the findings by priority (leaks first, then data loss, then money, naming last), and fix the <code>plan/</code> folder into a clean <code>plan.fixed/</code> folder.</li>
</ol>

<h3>The files of the lab (copy them verbatim into your working folder)</h3>
<p>This lesson is self-contained: every checker file is right below. You need Node 22 or later. Create a working folder (for example <code>lab6/</code>), go into it, run <code>npm init -y</code> and then <code>npm install js-yaml@4</code> (the Milestone 6 card checker reads YAML and needs this package; the Part A checker does not). These two commands create <code>package.json</code> and <code>package-lock.json</code>: <strong>commit both</strong> with the code, because the pipeline in Part C runs <code>npm ci</code> and that command only works when <code>package-lock.json</code> exists. The authoring machine used Node v26.8.1 and <code>js-yaml</code> 4.2.0; Node 22 LTS also runs it. Create a <code>plan/</code> subfolder and copy the three input files plus <code>roles.json</code>:</p>
<p><strong>1. <code>plan/storage.json</code></strong> <strong>[read carefully]</strong> — the storage account (as a plan), three SAS links about to be handed out, three lifecycle rules (numbers are days since last modification). A <code>null</code> in <code>allowBlobPublicAccess</code> means "not decided, leave the default":</p>
<pre><code class="language-json">{
  "account": {
    "name": "StLabFlow-Prod",
    "sku": "Standard_LRS",
    "env": "production",
    "tags": { "project": "labflow" },
    "allowBlobPublicAccess": null,
    "allowSharedKeyAccess": true,
    "minTlsVersion": "TLS1_0",
    "blobSoftDeleteDays": 0,
    "survive": "region",
    "containers": [
      { "name": "anh", "publicAccess": "blob" },
      { "name": "bao-cao", "publicAccess": "off" }
    ]
  },
  "sas": [
    { "name": "anh-phong-a1", "type": "account", "need": "read", "scope": "container", "permissions": "racwd", "minutes": 525600, "protocol": "https,http" },
    { "name": "bao-cao-tuan", "type": "userDelegation", "need": "read", "scope": "blob", "permissions": "r", "minutes": 15, "protocol": "https" },
    { "name": "tai-len-bao-cao", "type": "userDelegation", "need": "write", "scope": "blob", "permissions": "cw", "minutes": 30, "protocol": "https" }
  ],
  "lifecycle": [
    { "name": "anh-cu", "prefix": "anh/", "tierToCool": 7, "tierToArchive": 40, "delete": 100 },
    { "name": "tam", "prefix": "tam/", "tierToCool": 5, "delete": 10 },
    { "name": "hop-dong", "prefix": "hopdong/", "tierToCool": 10, "tierToArchive": 25 }
  ]
}</code></pre>
<p><strong>2. <code>plan/database.json</code></strong> <strong>[read carefully]</strong> — the PostgreSQL Flexible Server and <em>one request</em> for a trial restore (<code>restoreDrill</code>: request time, the moment to go back to, the new server's name):</p>
<pre><code class="language-json">{
  "name": "labflow-pg",
  "env": "production",
  "backupRetentionDays": 3,
  "geoRedundantBackup": false,
  "requirements": { "geoBackup": true },
  "deleteLock": false,
  "network": {
    "mode": "public",
    "firewall": [ { "name": "tat-ca", "start": "0.0.0.0", "end": "255.255.255.255" } ],
    "privateEndpoint": false
  },
  "restoreDrill": {
    "requestedAt": "2026-12-09T03:00:00Z",
    "targetTime": "2026-12-09T04:00:00Z",
    "newServerName": "labflow-pg"
  }
}</code></pre>
<p><strong>3. <code>plan/vault.json</code></strong> <strong>[read carefully]</strong> — the Key Vault (<code>id</code> is the vault's scope), who has which role at which scope (<code>need</code> is what that person <em>needs</em> to do), the secrets list and some app settings:</p>
<pre><code class="language-json">{
  "name": "kv-labflow-prod-southeastasia",
  "id": "/subscriptions/SUB/resourceGroups/rg-labflow-prod/providers/Microsoft.KeyVault/vaults/kv-labflow-prod-southeastasia",
  "env": "production",
  "enableRbacAuthorization": false,
  "softDeleteRetentionDays": 3,
  "purgeProtection": false,
  "auditLog": false,
  "assignments": [
    { "principal": "labflow-web", "need": "read", "role": "Key Vault Secrets Officer", "scope": "/subscriptions/SUB/resourceGroups/rg-labflow-prod/providers/Microsoft.KeyVault/vaults/kv-labflow-prod-southeastasia" },
    { "principal": "labflow-pipeline", "need": "write", "role": "Key Vault Reader", "scope": "/subscriptions/SUB/resourceGroups/rg-labflow-prod/providers/Microsoft.KeyVault/vaults/kv-labflow-prod-southeastasia" },
    { "principal": "thuc-tap-sinh", "need": "read", "role": "Contributor", "scope": "/subscriptions/SUB/resourceGroups/rg-labflow-prod" },
    { "principal": "labflow-api", "need": "read", "role": "Key Vault Secrets User", "scope": "/subscriptions/SUB/resourceGroups/rg-labflow-prod" }
  ],
  "secrets": [
    { "name": "db-url", "expiresOn": null },
    { "name": "jwt-key", "expiresOn": "2027-03-01" }
  ],
  "appSettings": [
    { "name": "DATABASE_URL", "value": "@Microsoft.KeyVault(SecretUri=https://kv-labflow-prod-southeastasia.vault.azure.net/secrets/db-url/0123456789abcdef0123456789abcdef)" },
    { "name": "JWT_SECRET", "value": "doi-toi-di-123" },
    { "name": "SMTP_PASSWORD", "value": "@Microsoft.KeyVault(SecretUri=https://kv-labflow-dev.vault.azure.net/secrets/smtp-pass)" },
    { "name": "LOG_LEVEL", "value": "info" }
  ]
}</code></pre>
<p><strong>4. <code>roles.json</code></strong> <strong>[read carefully]</strong> — role definitions shortened from lesson 6.4 (the full one: <code>az role definition list --name "Key Vault Secrets User"</code> on your machine). The already-written function <code>roleAllows</code> reads exactly this file:</p>
<pre><code class="language-json">{
  "Owner": { "actions": ["*"], "notActions": [], "dataActions": [], "notDataActions": [] },
  "Contributor": {
    "actions": ["*"],
    "notActions": [
      "Microsoft.Authorization/*/Delete",
      "Microsoft.Authorization/*/Write",
      "Microsoft.Authorization/elevateAccess/Action"
    ],
    "dataActions": [], "notDataActions": []
  },
  "Reader": { "actions": ["*/read"], "notActions": [], "dataActions": [], "notDataActions": [] },
  "User Access Administrator": {
    "actions": ["Microsoft.Authorization/*", "*/read"], "notActions": [], "dataActions": [], "notDataActions": []
  },
  "Key Vault Contributor": {
    "actions": ["Microsoft.KeyVault/vaults/*"], "notActions": [], "dataActions": [], "notDataActions": []
  },
  "Key Vault Administrator": {
    "actions": [], "notActions": [], "dataActions": ["Microsoft.KeyVault/*"], "notDataActions": []
  },
  "Key Vault Secrets Officer": {
    "actions": [], "notActions": [], "dataActions": ["Microsoft.KeyVault/vaults/secrets/*"], "notDataActions": []
  },
  "Key Vault Secrets User": {
    "actions": [], "notActions": [],
    "dataActions": [
      "Microsoft.KeyVault/vaults/secrets/getSecret/action",
      "Microsoft.KeyVault/vaults/secrets/readMetadata/action"
    ],
    "notDataActions": []
  },
  "Key Vault Reader": {
    "actions": [], "notActions": [],
    "dataActions": [
      "Microsoft.KeyVault/vaults/secrets/readMetadata/action",
      "Microsoft.KeyVault/vaults/keys/readMetadata/action",
      "Microsoft.KeyVault/vaults/certificates/readMetadata/action"
    ],
    "notDataActions": []
  },
  "Key Vault Crypto User": {
    "actions": [], "notActions": [],
    "dataActions": [
      "Microsoft.KeyVault/vaults/keys/read",
      "Microsoft.KeyVault/vaults/keys/wrap/action",
      "Microsoft.KeyVault/vaults/keys/unwrap/action",
      "Microsoft.KeyVault/vaults/keys/encrypt/action",
      "Microsoft.KeyVault/vaults/keys/decrypt/action"
    ],
    "notDataActions": []
  }
}</code></pre>
<p><strong>5. <code>check-data.mjs</code></strong> <strong>[just copy; read test names only when something is red]</strong> — one hundred and fifteen tests about facts. Read the <em>name</em> of a test before fixing a function; every name is a specification:</p>
<pre><code class="language-javascript">// check-data.mjs &lt;tệp-hàm&gt; — bộ phép thử. Mỗi tên phép thử là một đặc tả.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const file = resolve(process.argv[2] ?? './data.mjs');
const m = await import(pathToFileURL(file).href);
const roles = JSON.parse(readFileSync(new URL('./roles.json', pathToFileURL(file)), 'utf8'));
const tests = [];
const T = (group, name, fn, expect) =&gt; tests.push({ group, name, fn, expect });
const S = (x) =&gt; [...x].sort();

const acct = { name: 'stlabflow01', sku: 'Standard_GRS', env: 'production', tags: { project: 'labflow', owner: 'cuong', env: 'lab' }, allowBlobPublicAccess: false, allowSharedKeyAccess: false, minTlsVersion: 'TLS1_2', blobSoftDeleteDays: 14, survive: 'region', containers: [{ name: 'anh', publicAccess: 'off' }] };
const A = (o) =&gt; () =&gt; m.storageProblems({ ...acct, ...o });
T('storageProblems', 'tài khoản sạch không có mã nào', A({}), []);
T('storageProblems', 'tên có chữ hoa', A({ name: 'StLabFlow' }), ['BAD_ACCOUNT_NAME']);
T('storageProblems', 'tên có gạch ngang', A({ name: 'st-labflow' }), ['BAD_ACCOUNT_NAME']);
T('storageProblems', 'tên dài 25 ký tự', A({ name: 'a'.repeat(25) }), ['BAD_ACCOUNT_NAME']);
T('storageProblems', 'tên dài 2 ký tự', A({ name: 'ab' }), ['BAD_ACCOUNT_NAME']);
T('storageProblems', 'công khai bị bỏ trống (null) vẫn là lỗi', A({ allowBlobPublicAccess: null }), ['PUBLIC_ACCESS_NOT_OFF']);
T('storageProblems', 'công khai không khai báo vẫn là lỗi', A({ allowBlobPublicAccess: undefined }), ['PUBLIC_ACCESS_NOT_OFF']);
T('storageProblems', 'shared key bật', A({ allowSharedKeyAccess: true }), ['SHARED_KEY_NOT_OFF']);
T('storageProblems', 'shared key bỏ trống', A({ allowSharedKeyAccess: null }), ['SHARED_KEY_NOT_OFF']);
T('storageProblems', 'TLS1_0', A({ minTlsVersion: 'TLS1_0' }), ['TLS_TOO_OLD']);
T('storageProblems', 'TLS1_1', A({ minTlsVersion: 'TLS1_1' }), ['TLS_TOO_OLD']);
T('storageProblems', 'TLS không khai báo', A({ minTlsVersion: undefined }), ['TLS_TOO_OLD']);
T('storageProblems', 'TLS1_3 chấp nhận', A({ minTlsVersion: 'TLS1_3' }), []);
T('storageProblems', 'container mức blob là công khai', A({ containers: [{ name: 'x', publicAccess: 'blob' }] }), ['CONTAINER_PUBLIC']);
T('storageProblems', 'container mức container là công khai', A({ containers: [{ name: 'x', publicAccess: 'container' }] }), ['CONTAINER_PUBLIC']);
T('storageProblems', 'thiếu tag owner', A({ tags: { project: 'labflow', env: 'lab' } }), ['MISSING_TAGS']);
T('storageProblems', 'tag rỗng cũng là thiếu', A({ tags: { project: 'labflow', owner: ' ', env: 'lab' } }), ['MISSING_TAGS']);
T('storageProblems', 'cần sống sót mất vùng mà chỉ LRS', A({ sku: 'Standard_LRS' }), ['REDUNDANCY_TOO_WEAK']);
T('storageProblems', 'cần sống sót mất vùng mà chỉ ZRS', A({ sku: 'Standard_ZRS' }), ['REDUNDANCY_TOO_WEAK']);
T('storageProblems', 'RA-GZRS đủ cho mất vùng', A({ sku: 'Standard_RAGZRS' }), []);
T('storageProblems', 'cần sống sót mất zone mà chỉ LRS', A({ sku: 'Standard_LRS', survive: 'zone' }), ['REDUNDANCY_TOO_WEAK']);
T('storageProblems', 'cần sống sót mất zone: ZRS đủ', A({ sku: 'Standard_ZRS', survive: 'zone' }), []);
T('storageProblems', 'cần sống sót mất zone mà chỉ GRS', A({ sku: 'Standard_GRS', survive: 'zone' }), ['REDUNDANCY_TOO_WEAK']);
T('storageProblems', 'chỉ cần chịu hỏng ổ: LRS đủ', A({ sku: 'Standard_LRS', survive: 'disk' }), []);
T('storageProblems', 'soft delete 0 ngày', A({ blobSoftDeleteDays: 0 }), ['NO_SOFT_DELETE']);
T('storageProblems', 'soft delete 366 ngày', A({ blobSoftDeleteDays: 366 }), ['NO_SOFT_DELETE']);

const sas = { name: 'x', type: 'userDelegation', need: 'read', scope: 'blob', permissions: 'r', minutes: 15, protocol: 'https' };
const Sa = (o, a = acct) =&gt; () =&gt; m.sasProblems({ ...sas, ...o }, a);
T('sasProblems', 'SAS sạch', Sa({}), []);
T('sasProblems', 'SAS ký bằng account key', Sa({ type: 'account' }, { ...acct, allowSharedKeyAccess: true }), ['SAS_NOT_USER_DELEGATION']);
T('sasProblems', 'service SAS cũng không phải user delegation', Sa({ type: 'service' }, { ...acct, allowSharedKeyAccess: true }), ['SAS_NOT_USER_DELEGATION']);
T('sasProblems', 'hạn 61 phút', Sa({ minutes: 61 }), ['SAS_TOO_LONG']);
T('sasProblems', 'hạn đúng 60 phút thì được', Sa({ minutes: 60 }), []);
T('sasProblems', 'hạn 0 hoặc âm là vô nghĩa', Sa({ minutes: 0 }), ['SAS_TOO_LONG']);
T('sasProblems', 'đọc mà xin quyền ghi', Sa({ permissions: 'rw' }), ['SAS_TOO_MANY_PERMISSIONS']);
T('sasProblems', 'cần ghi: cw được', Sa({ need: 'write', permissions: 'cw' }), []);
T('sasProblems', 'cần ghi mà có quyền xoá', Sa({ need: 'write', permissions: 'cwd' }), ['SAS_TOO_MANY_PERMISSIONS']);
T('sasProblems', 'quyền rỗng', Sa({ permissions: '' }), ['SAS_TOO_MANY_PERMISSIONS']);
T('sasProblems', 'cho phép cả HTTP', Sa({ protocol: 'https,http' }), ['SAS_HTTP_ALLOWED']);
T('sasProblems', 'phạm vi container khi chỉ chia sẻ một tệp', Sa({ scope: 'container' }), ['SAS_SCOPE_TOO_WIDE']);
T('sasProblems', 'account SAS khi đã tắt shared key', Sa({ type: 'account' }), ['SAS_NOT_USER_DELEGATION', 'SAS_BLOCKED_BY_SHARED_KEY_OFF']);
T('sasProblems', 'account SAS khi shared key còn bật: chỉ lỗi loại', Sa({ type: 'account' }, { ...acct, allowSharedKeyAccess: true }), ['SAS_NOT_USER_DELEGATION']);
T('sasProblems', 'ba lỗi cùng lúc', Sa({ minutes: 600, protocol: 'http', scope: 'account' }), ['SAS_TOO_LONG', 'SAS_HTTP_ALLOWED', 'SAS_SCOPE_TOO_WIDE']);

const L = (r, a = acct) =&gt; () =&gt; m.lifecycleProblems(r, a);
T('lifecycleProblems', 'luật chỉ chuyển Cool, không xoá', L({ tierToCool: 30 }), []);
T('lifecycleProblems', 'Cool ngày 7 rồi xoá ngày 20: ở Cool 13 ngày', L({ tierToCool: 7, delete: 20 }), ['DELETE_BEFORE_MIN_RETENTION']);
T('lifecycleProblems', 'Cool ngày 7 rồi xoá ngày 37: đúng 30 ngày thì được', L({ tierToCool: 7, delete: 37 }), []);
T('lifecycleProblems', 'xoá thẳng ngày 10 không qua tầng lạnh', L({ delete: 10 }), []);
T('lifecycleProblems', 'Cool 10 rồi Archive 25: rời Cool sau 15 ngày', L({ tierToCool: 10, tierToArchive: 25 }), ['LEAVES_TIER_EARLY']);
T('lifecycleProblems', 'Cool 10, Archive 40, không xoá: đủ 30 ngày', L({ tierToCool: 10, tierToArchive: 40 }), []);
T('lifecycleProblems', 'Archive ngày 40 rồi xoá ngày 100: ở Archive 60 ngày', L({ tierToArchive: 40, delete: 100 }), ['DELETE_BEFORE_MIN_RETENTION']);
T('lifecycleProblems', 'Archive ngày 40 rồi xoá ngày 220: đúng 180 ngày', L({ tierToArchive: 40, delete: 220 }), []);
T('lifecycleProblems', 'Cool 7, Archive 40, xoá 100: chỉ lỗi ở Archive', L({ tierToCool: 7, tierToArchive: 40, delete: 100 }), ['DELETE_BEFORE_MIN_RETENTION']);
T('lifecycleProblems', 'có Archive mà tài khoản ZRS', L({ tierToArchive: 400 }, { ...acct, sku: 'Standard_ZRS' }), ['ARCHIVE_WITH_ZRS']);
T('lifecycleProblems', 'có Archive mà tài khoản GZRS', L({ tierToArchive: 400 }, { ...acct, sku: 'Standard_GZRS' }), ['ARCHIVE_WITH_ZRS']);
T('lifecycleProblems', 'có Archive mà tài khoản RA-GZRS', L({ tierToArchive: 400 }, { ...acct, sku: 'Standard_RAGZRS' }), ['ARCHIVE_WITH_ZRS']);
T('lifecycleProblems', 'có Archive trên GRS thì được', L({ tierToArchive: 400 }, { ...acct, sku: 'Standard_GRS' }), []);
T('lifecycleProblems', 'ZRS mà không dùng Archive thì được', L({ tierToCool: 40 }, { ...acct, sku: 'Standard_ZRS' }), []);

T('earlyDeleteDays', 'Archive 45 ngày còn thiếu 135 ngày', () =&gt; [m.earlyDeleteDays('archive', 45)], [135]);
T('earlyDeleteDays', 'Cool 30 ngày không thiếu', () =&gt; [m.earlyDeleteDays('cool', 30)], [0]);
T('earlyDeleteDays', 'Cold 100 ngày không thiếu (không âm)', () =&gt; [m.earlyDeleteDays('cold', 100)], [0]);

const db = { name: 'labflow-pg', env: 'production', backupRetentionDays: 14, geoRedundantBackup: true, requirements: { geoBackup: true }, deleteLock: true, network: { mode: 'vnet', subnetPrefixLength: 28, delegation: 'Microsoft.DBforPostgreSQL/flexibleServers', privateDnsZone: 'labflow.private.postgres.database.azure.com', firewall: [] }, restoreDrill: { requestedAt: '2026-12-09T03:00:00Z', targetTime: '2026-12-09T01:00:00Z', newServerName: 'labflow-pg-drill' } };
const D = (o) =&gt; () =&gt; m.dbProblems({ ...db, ...o });
const N = (o) =&gt; D({ network: { ...db.network, ...o } });
T('dbProblems', 'kế hoạch sạch', D({}), []);
T('dbProblems', 'giữ sao lưu 3 ngày', D({ backupRetentionDays: 3 }), ['BACKUP_RETENTION_OUT_OF_RANGE']);
T('dbProblems', 'giữ sao lưu 36 ngày', D({ backupRetentionDays: 36 }), ['BACKUP_RETENTION_OUT_OF_RANGE']);
T('dbProblems', 'giữ sao lưu đúng 7 và 35 đều được', () =&gt; [m.dbProblems({ ...db, backupRetentionDays: 7 }).length, m.dbProblems({ ...db, backupRetentionDays: 35 }).length], [0, 0]);
T('dbProblems', 'cần sao lưu geo mà chưa bật', D({ geoRedundantBackup: false }), ['GEO_BACKUP_OFF']);
T('dbProblems', 'không cần geo thì không bắt lỗi', D({ geoRedundantBackup: false, requirements: { geoBackup: false } }), []);
T('dbProblems', 'production chưa khoá chống xoá', D({ deleteLock: false }), ['NO_DELETE_LOCK']);
T('dbProblems', 'lab không cần khoá chống xoá', D({ env: 'lab', deleteLock: false }), []);
T('dbProblems', 'luật tường lửa mở cả thế giới', N({ mode: 'public', privateEndpoint: true, firewall: [{ name: 'a', start: '0.0.0.0', end: '255.255.255.255' }] }), ['FIREWALL_OPEN_TO_WORLD']);
T('dbProblems', 'luật chỉ một IP: không phải mở thế giới', N({ mode: 'public', privateEndpoint: true, firewall: [{ name: 'a', start: '203.0.113.7', end: '203.0.113.7' }] }), []);
T('dbProblems', 'luật bắt đầu từ 0.0.0.0 nhưng hẹp: không phải mở thế giới', N({ mode: 'public', privateEndpoint: true, firewall: [{ name: 'a', start: '0.0.0.0', end: '0.0.0.0' }] }), []);
T('dbProblems', 'production chỉ có đường public', N({ mode: 'public', privateEndpoint: false, firewall: [] }), ['PROD_PUBLIC_ONLY']);
T('dbProblems', 'public + private endpoint thì được', N({ mode: 'public', privateEndpoint: true, firewall: [] }), []);
T('dbProblems', 'subnet /29 nhỏ hơn /28', N({ subnetPrefixLength: 29 }), ['SUBNET_TOO_SMALL']);
T('dbProblems', 'subnet /24 lớn hơn /28 là được', N({ subnetPrefixLength: 24 }), []);
T('dbProblems', 'subnet chưa uỷ quyền', N({ delegation: undefined }), ['SUBNET_NOT_DELEGATED']);
T('dbProblems', 'private DNS zone sai đuôi', N({ privateDnsZone: 'labflow.example.com' }), ['DNS_ZONE_SUFFIX_BAD']);
T('dbProblems', 'production không có buổi diễn tập khôi phục', D({ restoreDrill: undefined }), ['NO_RESTORE_DRILL']);
T('dbProblems', 'khôi phục về mốc ở tương lai', D({ restoreDrill: { ...db.restoreDrill, targetTime: '2026-12-09T04:00:00Z' } }), ['RESTORE_TARGET_IN_FUTURE']);
T('dbProblems', 'khôi phục về mốc cũ hơn thời gian giữ (14 ngày)', D({ restoreDrill: { ...db.restoreDrill, targetTime: '2026-11-20T00:00:00Z' } }), ['RESTORE_BEFORE_RETENTION']);
T('dbProblems', 'khôi phục ra cùng tên server (luôn là server mới)', D({ restoreDrill: { ...db.restoreDrill, newServerName: 'labflow-pg' } }), ['RESTORE_REUSES_NAME']);

const kv = { name: 'kv-labflow-prod', id: '/subscriptions/S/resourceGroups/rg/providers/Microsoft.KeyVault/vaults/kv-labflow-prod', env: 'production', enableRbacAuthorization: true, softDeleteRetentionDays: 90, purgeProtection: true, auditLog: true, assignments: [], secrets: [{ name: 'db-url', expiresOn: '2027-01-01' }], appSettings: [] };
const VID = kv.id, RG = '/subscriptions/S/resourceGroups/rg', SUB = '/subscriptions/S';
const V = (o) =&gt; () =&gt; m.vaultProblems({ ...kv, ...o }, roles);
const AS = (principal, need, role, scope = VID) =&gt; ({ principal, need, role, scope });
T('vaultProblems', 'két sạch', V({}), []);
T('vaultProblems', 'tên có hai gạch ngang liền', V({ name: 'kv--labflow' }), ['BAD_VAULT_NAME']);
T('vaultProblems', 'tên dài 25 ký tự', V({ name: 'k' + 'v'.repeat(24) }), ['BAD_VAULT_NAME']);
T('vaultProblems', 'tên bắt đầu bằng số', V({ name: '1kv-labflow' }), ['BAD_VAULT_NAME']);
T('vaultProblems', 'tên kết thúc bằng gạch ngang', V({ name: 'kv-labflow-' }), ['BAD_VAULT_NAME']);
T('vaultProblems', 'tên ngắn 2 ký tự', V({ name: 'kv' }), ['BAD_VAULT_NAME']);
T('vaultProblems', 'tắt RBAC (còn access policy)', V({ enableRbacAuthorization: false }), ['RBAC_MODEL_OFF']);
T('vaultProblems', 'giữ xoá mềm 3 ngày', V({ softDeleteRetentionDays: 3 }), ['SOFT_DELETE_RETENTION_BAD']);
T('vaultProblems', 'giữ xoá mềm 91 ngày', V({ softDeleteRetentionDays: 91 }), ['SOFT_DELETE_RETENTION_BAD']);
T('vaultProblems', 'production thiếu purge protection', V({ purgeProtection: false }), ['PROD_NO_PURGE_PROTECTION']);
T('vaultProblems', 'lab mà bật purge protection (không tắt lại được)', V({ env: 'lab', purgeProtection: true }), ['LAB_PURGE_PROTECTION_ON']);
T('vaultProblems', 'không bật nhật ký kiểm toán', V({ auditLog: false }), ['NO_AUDIT_LOG']);
T('vaultProblems', 'app đọc bằng Secrets User: đúng', V({ assignments: [AS('app', 'read', 'Key Vault Secrets User')] }), []);
T('vaultProblems', 'app có Secrets Officer: thừa quyền ghi', V({ assignments: [AS('app', 'read', 'Key Vault Secrets Officer')] }), ['WRITE_BEYOND_NEED']);
T('vaultProblems', 'app có Key Vault Administrator: thừa quyền ghi', V({ assignments: [AS('app', 'read', 'Key Vault Administrator')] }), ['WRITE_BEYOND_NEED']);
T('vaultProblems', 'Owner trên vault không đọc được bí mật', V({ assignments: [AS('app', 'read', 'Owner')] }), ['CANNOT_READ_SECRET']);
T('vaultProblems', 'Contributor không đọc được bí mật', V({ assignments: [AS('app', 'read', 'Contributor')] }), ['CANNOT_READ_SECRET']);
T('vaultProblems', 'Key Vault Reader chỉ đọc metadata', V({ assignments: [AS('app', 'read', 'Key Vault Reader')] }), ['CANNOT_READ_SECRET']);
T('vaultProblems', 'Secrets User gán ở resource group kế thừa xuống vault', V({ assignments: [AS('app', 'read', 'Key Vault Secrets User', RG)] }), []);
T('vaultProblems', 'Secrets User gán ở subscription kế thừa xuống vault', V({ assignments: [AS('app', 'read', 'Key Vault Secrets User', SUB)] }), []);
T('vaultProblems', 'Secrets User gán ở vault khác không tính', V({ assignments: [AS('app', 'read', 'Key Vault Secrets User', VID + '-2')] }), ['CANNOT_READ_SECRET']);
T('vaultProblems', 'gán ở RG khác không tính', V({ assignments: [AS('app', 'read', 'Key Vault Secrets User', RG + '-khac')] }), ['CANNOT_READ_SECRET']);
T('vaultProblems', 'scope viết hoa thường khác nhau vẫn khớp', V({ assignments: [AS('app', 'read', 'Key Vault Secrets User', RG.toUpperCase())] }), []);
T('vaultProblems', 'pipeline cần ghi: Secrets Officer đúng', V({ assignments: [AS('pipe', 'write', 'Key Vault Secrets Officer')] }), []);
T('vaultProblems', 'pipeline chỉ có Secrets User: không ghi được', V({ assignments: [AS('pipe', 'write', 'Key Vault Secrets User')] }), ['CANNOT_WRITE_SECRET']);
T('vaultProblems', 'người không cần bí mật mà có Secrets User', V({ assignments: [AS('ai-do', 'none', 'Key Vault Secrets User')] }), ['READ_BEYOND_NEED']);
T('vaultProblems', 'hai role cộng dồn: Reader + Secrets User đọc được', V({ assignments: [AS('app', 'read', 'Key Vault Reader'), AS('app', 'read', 'Key Vault Secrets User')] }), []);
T('vaultProblems', 'bí mật không có hạn dùng', V({ secrets: [{ name: 'db-url', expiresOn: null }] }), ['SECRET_NO_EXPIRY']);
const ref = (s, h = 'kv-labflow-prod.vault.azure.net') =&gt; &#96;@Microsoft.KeyVault(SecretUri=https://&#36;{h}/secrets/&#36;{s})&#96;;
T('vaultProblems', 'tham chiếu không ghim phiên bản: đúng', V({ appSettings: [{ name: 'DATABASE_URL', value: ref('db-url') }] }), []);
T('vaultProblems', 'tham chiếu ghim phiên bản', V({ appSettings: [{ name: 'DATABASE_URL', value: ref('db-url/0123456789abcdef0123456789abcdef') }] }), ['REF_PINNED_VERSION']);
T('vaultProblems', 'tham chiếu tới két khác', V({ appSettings: [{ name: 'DATABASE_URL', value: ref('db-url', 'kv-labflow-dev.vault.azure.net') }] }), ['REF_WRONG_VAULT']);
T('vaultProblems', 'tham chiếu bí mật không tồn tại', V({ appSettings: [{ name: 'SMTP_PASSWORD', value: ref('smtp-pass') }] }), ['REF_TO_MISSING_SECRET']);
T('vaultProblems', 'mật khẩu viết thẳng vào app setting', V({ appSettings: [{ name: 'SMTP_PASSWORD', value: 'hunter2' }] }), ['PLAIN_SECRET_SETTING']);
T('vaultProblems', 'DATABASE_URL viết thẳng', V({ appSettings: [{ name: 'DATABASE_URL', value: 'postgresql://u:p@h/d' }] }), ['PLAIN_SECRET_SETTING']);
T('vaultProblems', 'tên kết thúc _FILE là đường dẫn, không phải bí mật', V({ appSettings: [{ name: 'JWT_SECRET_FILE', value: '/run/secrets/jwt' }] }), []);
T('vaultProblems', 'LOG_LEVEL không phải bí mật', V({ appSettings: [{ name: 'LOG_LEVEL', value: 'info' }] }), []);

const groups = new Map();
for (const t of tests) {
  let got, err = null;
  try { got = t.fn(); } catch (e) { err = e; }
  const ok = !err &amp;&amp; JSON.stringify(S(got)) === JSON.stringify(S(t.expect));
  const g = groups.get(t.group) ?? { pass: 0, total: 0, bad: [] };
  g.total++; if (ok) g.pass++; else g.bad.push(&#96;&#36;{t.name} → &#36;{err ? 'LỖI ' + err.message : JSON.stringify(got)} (cần &#36;{JSON.stringify(t.expect)})&#96;);
  groups.set(t.group, g);
}
let pass = 0;
for (const [name, g] of groups) {
  console.log(&#96;&#36;{g.pass === g.total ? '✓' : '✗'} &#36;{name}: &#36;{g.pass}/&#36;{g.total}&#96;);
  for (const b of g.bad.slice(0, 3)) console.log(&#96;    ✗ &#36;{b}&#96;);
  if (g.bad.length &gt; 3) console.log(&#96;    … và &#36;{g.bad.length - 3} phép thử sai nữa&#96;);
  pass += g.pass;
}
console.log(&#96;Tổng: &#36;{pass}/&#36;{tests.length}&#96;);
process.exit(pass === tests.length ? 0 : 1);</code></pre>
<p><strong>6. <code>report-plan.mjs</code></strong> <strong>[just copy, no need to read]</strong> — prints every finding of a plan folder (argument 1: the functions file; argument 2: the folder, default <code>plan</code>); exits with code 1 if any finding remains:</p>
<pre><code class="language-javascript">// report-plan.mjs &lt;tệp-hàm&gt; [thư-mục-kế-hoạch=plan] — in mọi phát hiện; thoát mã 1 nếu còn phát hiện.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const [, , fn = './data.mjs', dir = 'plan'] = process.argv;
const m = await import(pathToFileURL(resolve(fn)).href);
const j = (f) =&gt; JSON.parse(readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8'));
const roles = JSON.parse(readFileSync(new URL('./roles.json', pathToFileURL(resolve(fn))), 'utf8'));
const st = j('storage.json'), db = j('database.json'), kv = j('vault.json');
const rows = [];
const add = (area, who, codes) =&gt; codes.forEach((c) =&gt; rows.push([area, who, c]));
add('storage', st.account.name, m.storageProblems(st.account));
st.sas.forEach((s) =&gt; add('sas', s.name, m.sasProblems(s, st.account)));
st.lifecycle.forEach((r) =&gt; add('lifecycle', r.name, m.lifecycleProblems(r, st.account)));
add('database', db.name, m.dbProblems(db));
add('vault', kv.name, m.vaultProblems(kv, roles));
for (const [a, w, c] of rows) console.log(&#96;&#36;{a.padEnd(9)} &#36;{w.padEnd(32)} &#36;{c}&#96;);
const codes = new Set(rows.map((r) =&gt; r[2]));
console.log(&#96;Tổng: &#36;{rows.length} phát hiện, &#36;{codes.size} mã khác nhau&#96;);
process.exit(rows.length ? 1 : 0);</code></pre>
<p><strong>7. <code>audit-live.mjs</code></strong> <strong>[just copy, no need to read; used in Part B]</strong> — reads the raw JSON of <code>az</code>, maps it back to the plan shape, and reuses your functions:</p>
<pre><code class="language-javascript">// audit-live.mjs [thư-mục=live] [tệp-hàm=./data.mjs] — đọc JSON thô của az, ánh xạ về dạng kế hoạch, dùng lại hàm của bạn.
import { readFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const [, , dir = 'live', fn = './data.mjs'] = process.argv;
const m = await import(pathToFileURL(resolve(fn)).href);
const j = (f) =&gt; JSON.parse(readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8'));
const rows = [];
const add = (what, codes) =&gt; codes.forEach((c) =&gt; rows.push(&#96;&#36;{what.padEnd(8)} &#36;{c}&#96;));
// --- lớp ánh xạ (dễ vỡ nhất): tên trường theo JSON của az; nếu bản az của bạn khác, sửa MƯỜI dòng này ---
if (existsSync(&#96;&#36;{dir}/storage.raw.json&#96;)) {
  const s = j('storage.raw.json');
  const b = existsSync(&#96;&#36;{dir}/blobsvc.raw.json&#96;) ? j('blobsvc.raw.json') : {};
  const sd = b.deleteRetentionPolicy ?? {};
  add('storage', m.storageProblems({
    name: s.name, sku: s.sku?.name, tags: s.tags ?? {},
    allowBlobPublicAccess: s.allowBlobPublicAccess, allowSharedKeyAccess: s.allowSharedKeyAccess,
    minTlsVersion: s.minimumTlsVersion,
    blobSoftDeleteDays: sd.enabled ? sd.days : 0,
    survive: process.env.SURVIVE ?? 'disk', containers: [],
  }));
}
if (existsSync(&#96;&#36;{dir}/vault.raw.json&#96;)) {
  const k = j('vault.raw.json'), p = k.properties ?? {};
  const roles = JSON.parse(readFileSync(new URL('./roles.json', pathToFileURL(resolve(fn))), 'utf8'));
  add('vault', m.vaultProblems({
    name: k.name, id: '', env: k.tags?.env,
    enableRbacAuthorization: p.enableRbacAuthorization,
    softDeleteRetentionDays: p.softDeleteRetentionInDays,
    purgeProtection: p.enablePurgeProtection === true,
    auditLog: true, assignments: [], secrets: [], appSettings: [],
  }, roles).filter((c) =&gt; c !== 'NO_AUDIT_LOG'));
}
// --- hết lớp ánh xạ ---
if (!rows.length) console.log('sạch: không phát hiện nào');
else { rows.forEach((r) =&gt; console.log(r)); console.log(&#96;&#36;{rows.length} phát hiện&#96;); }
process.exit(rows.length ? 1 : 0);</code></pre>
<p><strong>8. <code>check-moc6.mjs</code></strong> <strong>[just copy, no need to read; used for Milestone 6]</strong> — checks the Milestone 6 card, plus the empty card <code>moc6.yml</code> for you to fill in:</p>
<pre><code class="language-javascript">// check-moc6.mjs &lt;thẻ.yml&gt; [tệp-hàm=./data.mjs] — kiểm thẻ Mốc 6.
import { readFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import yaml from 'js-yaml';
const [, , cardFile = 'moc6.yml', fn = './data.mjs'] = process.argv;
const m = await import(pathToFileURL(resolve(fn)).href);
const roles = JSON.parse(readFileSync(new URL('./roles.json', pathToFileURL(resolve(fn))), 'utf8'));
const c = yaml.load(readFileSync(cardFile, 'utf8')) ?? {};
const bad = [];
const str = (x) =&gt; (typeof x === 'string' ? x.trim() : '');
if (!str(c.topic)) bad.push('topic: chưa điền tên đề tài');
if (!/^rg-[a-z0-9-]+$/.test(str(c.resourceGroup))) bad.push('resourceGroup: phải dạng rg-… (chữ thường, số, gạch ngang)');
for (const k of ['owner', 'env', 'cost']) if (!str(c.tags?.[k])) bad.push(&#96;tags.&#36;{k}: thiếu&#96;);
const items = Array.isArray(c.dataMap) ? c.dataMap : [];
if (items.length &lt; 3) bad.push(&#96;dataMap: cần ít nhất 3 loại dữ liệu (có &#36;{items.length})&#96;);
items.forEach((x, i) =&gt; {
  if (!['blob', 'postgres', 'keyvault', 'khac'].includes(x.where)) bad.push(&#96;dataMap[&#36;{i}].where: phải là blob | postgres | keyvault | khac&#96;);
  if (str(x.why).length &lt; 20) bad.push(&#96;dataMap[&#36;{i}].why: ít nhất 20 ký tự, nêu lý do cụ thể&#96;);
  if (/(mật khẩu|bí mật|khoá ký|chuỗi kết nối|token)/i.test(str(x.what)) &amp;&amp; x.where !== 'keyvault') bad.push(&#96;dataMap[&#36;{i}]: "&#36;{str(x.what)}" là bí mật nên phải ở keyvault&#96;);
});
for (const w of ['blob', 'postgres', 'keyvault']) if (!items.some((x) =&gt; x.where === w)) bad.push(&#96;dataMap: chưa có loại dữ liệu nào đặt ở &#36;{w}&#96;);
if (str(c.whenVpsIsEnough).length &lt; 60) bad.push('whenVpsIsEnough: ít nhất 60 ký tự, nói khi nào một VPS + script vẫn đủ');
const expect = &#96;az group delete --name &#36;{str(c.resourceGroup)}&#96;;
if (!str(c.resourceGroup) || !str(c.cleanup).startsWith(expect) || !/--yes/.test(c.cleanup)) bad.push(&#96;cleanup: phải bắt đầu bằng "&#36;{expect}" và có --yes&#96;);
const dir = str(c.planDir);
if (!dir || !existsSync(&#96;&#36;{dir}/storage.json&#96;)) bad.push(&#96;planDir: không thấy &#36;{dir || '(trống)'}/storage.json&#96;);
else {
  const j = (f) =&gt; JSON.parse(readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8'));
  const st = j('storage.json'), db = j('database.json'), kv = j('vault.json');
  const found = [
    ...m.storageProblems(st.account).map((x) =&gt; &#96;storage &#36;{x}&#96;),
    ...st.sas.flatMap((s) =&gt; m.sasProblems(s, st.account).map((x) =&gt; &#96;sas &#36;{s.name} &#36;{x}&#96;)),
    ...st.lifecycle.flatMap((r) =&gt; m.lifecycleProblems(r, st.account).map((x) =&gt; &#96;lifecycle &#36;{r.name} &#36;{x}&#96;)),
    ...m.dbProblems(db).map((x) =&gt; &#96;database &#36;{x}&#96;),
    ...m.vaultProblems(kv, roles).map((x) =&gt; &#96;vault &#36;{x}&#96;),
  ];
  if (found.length) bad.push(&#96;planDir &#36;{dir}: còn &#36;{found.length} phát hiện (&#36;{found.slice(0, 3).join('; ')}&#36;{found.length &gt; 3 ? '; …' : ''})&#96;);
}
if (bad.length) { for (const b of bad) console.log('✗ ' + b); console.log(&#96;CHƯA ĐẠT: &#36;{bad.length} lỗi&#96;); process.exit(1); }
console.log('ĐẠT: thẻ Mốc 6 hợp lệ');</code></pre>
<pre><code class="language-yaml">topic: ""
resourceGroup: ""
tags:
  owner: ""
  env: ""
  cost: ""
planDir: moc6-plan
dataMap:
  - what: ""
    where: ""      # blob | postgres | keyvault | khac
    why: ""
  - what: ""
    where: ""
    why: ""
  - what: ""
    where: ""
    why: ""
whenVpsIsEnough: ""
cleanup: ""</code></pre>

<h3>Starter code — run it to see where it is wrong</h3>
<p>This is <code>data.mjs</code>. The constants and helpers at the top (<code>MIN_DAYS</code>, <code>earlyDeleteDays</code>, <code>roleAllows</code>, <code>covers</code>) are already correct; do not change them. The five blocks marked <code>[SỬA]</code> are deliberately wrong; each is wrong in a familiar way.</p>
<pre><code class="language-javascript">// data.mjs — MÃ KHỞI ĐẦU. Năm khối [SỬA] cố ý sai; hằng số và hàm phụ đã đúng, đừng sửa.
export const MIN_DAYS = { hot: 0, cool: 30, cold: 90, archive: 180 };
export const SAS_MAX_MINUTES = 60; // ngưỡng của LAB, không phải giới hạn của Azure
export const READ_SECRET = 'Microsoft.KeyVault/vaults/secrets/getSecret/action';
export const WRITE_SECRET = 'Microsoft.KeyVault/vaults/secrets/setSecret/action';

export function earlyDeleteDays(tier, ageDays) {
  return Math.max(0, (MIN_DAYS[tier] ?? 0) - ageDays);
}
const toNum = (ip) =&gt; ip.split('.').reduce((n, x) =&gt; n * 256 + Number(x), 0);
const rx = (pat) =&gt; new RegExp('^' + pat.split('*').map((x) =&gt; x.replace(/[.+?^&#36;{}()|[&#92;]&#92;&#92;/]/g, '&#92;&#92;$&amp;')).join('.*') + '$', 'i');
export function roleAllows(role, action) {
  if (!role) return false;
  const yes = (role.dataActions ?? []).some((x) =&gt; rx(x).test(action));
  const no = (role.notDataActions ?? []).some((x) =&gt; rx(x).test(action));
  return yes &amp;&amp; !no;
}
export const covers = (scope, id) =&gt; {
  const s = scope.toLowerCase(), v = id.toLowerCase();
  return v === s || v.startsWith(s + '/');
};

// [SỬA 1] storageProblems(account): tám mã
//   BAD_ACCOUNT_NAME PUBLIC_ACCESS_NOT_OFF SHARED_KEY_NOT_OFF TLS_TOO_OLD
//   CONTAINER_PUBLIC MISSING_TAGS REDUNDANCY_TOO_WEAK NO_SOFT_DELETE
export function storageProblems(a) {
  const p = [];
  if ((a.name ?? '').length &lt; 3) p.push('BAD_ACCOUNT_NAME');
  if (a.allowBlobPublicAccess === true) p.push('PUBLIC_ACCESS_NOT_OFF');
  if (a.allowSharedKeyAccess === true) p.push('SHARED_KEY_NOT_OFF');
  if (a.minTlsVersion === 'TLS1_0') p.push('TLS_TOO_OLD');
  if ((a.containers ?? []).some((c) =&gt; c.publicAccess === 'container')) p.push('CONTAINER_PUBLIC');
  return p;
}

// [SỬA 2] sasProblems(sas, account): sáu mã
//   SAS_NOT_USER_DELEGATION SAS_TOO_LONG SAS_TOO_MANY_PERMISSIONS
//   SAS_HTTP_ALLOWED SAS_SCOPE_TOO_WIDE SAS_BLOCKED_BY_SHARED_KEY_OFF
export function sasProblems(s, a = {}) {
  const p = [];
  if (s.minutes &gt; 1440) p.push('SAS_TOO_LONG');
  if (s.permissions &amp;&amp; s.permissions.includes('d')) p.push('SAS_TOO_MANY_PERMISSIONS');
  return p;
}

// [SỬA 3] lifecycleProblems(rule, account): ba mã
//   ARCHIVE_WITH_ZRS DELETE_BEFORE_MIN_RETENTION LEAVES_TIER_EARLY
export function lifecycleProblems(r, a = {}) {
  const p = [];
  if (r.delete !== undefined &amp;&amp; r.delete &lt; 30) p.push('DELETE_BEFORE_MIN_RETENTION');
  return p;
}

// [SỬA 4] dbProblems(db): mười hai mã
//   BACKUP_RETENTION_OUT_OF_RANGE GEO_BACKUP_OFF NO_DELETE_LOCK FIREWALL_OPEN_TO_WORLD
//   PROD_PUBLIC_ONLY SUBNET_TOO_SMALL SUBNET_NOT_DELEGATED DNS_ZONE_SUFFIX_BAD
//   NO_RESTORE_DRILL RESTORE_TARGET_IN_FUTURE RESTORE_BEFORE_RETENTION RESTORE_REUSES_NAME
export function dbProblems(d) {
  const p = [];
  if (d.backupRetentionDays &gt; 35) p.push('BACKUP_RETENTION_OUT_OF_RANGE');
  if ((d.network?.firewall ?? []).some((r) =&gt; r.start === '0.0.0.0')) p.push('FIREWALL_OPEN_TO_WORLD');
  return p;
}

// [SỬA 5] vaultProblems(vault, roles): mười lăm mã
//   BAD_VAULT_NAME RBAC_MODEL_OFF SOFT_DELETE_RETENTION_BAD PROD_NO_PURGE_PROTECTION
//   LAB_PURGE_PROTECTION_ON NO_AUDIT_LOG CANNOT_READ_SECRET CANNOT_WRITE_SECRET
//   WRITE_BEYOND_NEED READ_BEYOND_NEED SECRET_NO_EXPIRY PLAIN_SECRET_SETTING
//   REF_PINNED_VERSION REF_TO_MISSING_SECRET REF_WRONG_VAULT
export function vaultProblems(v, roles) {
  const p = [];
  if (v.purgeProtection === false) p.push('PROD_NO_PURGE_PROTECTION');
  for (const a of v.assignments ?? []) {
    if (a.need === 'read' &amp;&amp; a.role === 'Contributor') p.push('CANNOT_READ_SECRET');
    if (a.need === 'read' &amp;&amp; a.role === 'Owner') p.push('CANNOT_READ_SECRET');
  }
  return [...new Set(p)];
}</code></pre>
<p>Run the checker on the starter (<code>node check-data.mjs ./data.mjs</code>). The authoring machine ran it for real:</p>
<div class="out">✗ storageProblems: 9/26
    ✗ tên có chữ hoa → [] (cần ["BAD_ACCOUNT_NAME"])
    ✗ tên có gạch ngang → [] (cần ["BAD_ACCOUNT_NAME"])
    ✗ tên dài 25 ký tự → [] (cần ["BAD_ACCOUNT_NAME"])
    … và 14 phép thử sai nữa
✗ sasProblems: 4/15
    ✗ SAS ký bằng account key → [] (cần ["SAS_NOT_USER_DELEGATION"])
    ✗ service SAS cũng không phải user delegation → [] (cần ["SAS_NOT_USER_DELEGATION"])
    ✗ hạn 61 phút → [] (cần ["SAS_TOO_LONG"])
    … và 8 phép thử sai nữa
✗ lifecycleProblems: 7/14
    ✗ xoá thẳng ngày 10 không qua tầng lạnh → ["DELETE_BEFORE_MIN_RETENTION"] (cần [])
    ✗ Cool 10 rồi Archive 25: rời Cool sau 15 ngày → [] (cần ["LEAVES_TIER_EARLY"])
    ✗ Archive ngày 40 rồi xoá ngày 100: ở Archive 60 ngày → [] (cần ["DELETE_BEFORE_MIN_RETENTION"])
    … và 4 phép thử sai nữa
✓ earlyDeleteDays: 3/3
✗ dbProblems: 9/21
    ✗ giữ sao lưu 3 ngày → [] (cần ["BACKUP_RETENTION_OUT_OF_RANGE"])
    ✗ cần sao lưu geo mà chưa bật → [] (cần ["GEO_BACKUP_OFF"])
    ✗ production chưa khoá chống xoá → [] (cần ["NO_DELETE_LOCK"])
    … và 9 phép thử sai nữa
✗ vaultProblems: 13/36
    ✗ tên có hai gạch ngang liền → [] (cần ["BAD_VAULT_NAME"])
    ✗ tên dài 25 ký tự → [] (cần ["BAD_VAULT_NAME"])
    ✗ tên bắt đầu bằng số → [] (cần ["BAD_VAULT_NAME"])
    … và 20 phép thử sai nữa
Tổng: 45/115</div>
<p>Seventy tests fail out of one hundred and fifteen. Look at the <em>kind</em> of mistake, not just the count: <code>storageProblems</code> asks "is it equal to <code>true</code>?" so it misses <code>null</code> (undecided) and <code>TLS1_1</code>; <code>lifecycleProblems</code> uses one hard-coded number 30 for everything, so it wrongly flags deleting on day 10 (with no cold tier there is no early deletion fee) and misses deleting out of Archive after 60 days; <code>dbProblems</code> looks at only one end of an IP range; <code>vaultProblems</code> guesses permissions from the <em>role name</em> instead of reading <code>dataActions</code>, so it does not know which role can write, and it does not know that a role assigned at a parent scope is inherited by the vault.</p>

<h3>Hints — one layer at a time, try first</h3>
<p>Open level 1 when stuck, then level 2, then level 3. Each level is closer to the solution.</p>
<table>
<thead><tr><th>Function</th><th>Level 1 — direction</th><th>Level 2 — formula/rule</th><th>Level 3 — near the solution</th></tr></thead>
<tbody>
<tr><td><code>storageProblems</code></td><td>Eight independent questions, eight <code>if</code>s. Phrase each as "which values PASS?" instead of "which values FAIL?": the pass list is shorter than the fail list.</td><td>Public access and Shared Key: only <code>false</code> passes. TLS: only <code>TLS1_2</code> and <code>TLS1_3</code> pass. Name: one regular expression. Survival: <code>zone</code> needs a SKU containing <code>ZRS</code>; <code>region</code> needs a SKU containing <code>GRS</code> or <code>GZRS</code>.</td><td>A name passes when it matches <code>/^[a-z0-9]{3,24}$/</code>. Tags are complete when all three keys are non-empty strings after trimming whitespace. Soft delete needs an integer from 1 to 365.</td></tr>
<tr><td><code>sasProblems</code></td><td>Each SAS answers six questions; the last one needs a look at the account, not just the SAS.</td><td>Allowed permissions depend on <code>need</code>: read ⇒ only <code>r</code>; write ⇒ only <code>c</code> and <code>w</code>. Every character outside the allowed set is excess; empty permissions are also wrong.</td><td>Expiry: <code>0 &lt; minutes ≤ SAS_MAX_MINUTES</code>. The protocol passes only when it equals <code>https</code>. A type <code>account</code>/<code>service</code> on an account with <code>allowSharedKeyAccess === false</code> also reports <code>SAS_BLOCKED_BY_SHARED_KEY_OFF</code>.</td></tr>
<tr><td><code>lifecycleProblems</code></td><td>Draw a timeline for one blob: day 0 in Hot, then each tier change, then deletion. How many days does each stretch spend in each tier?</td><td>The Cool stretch: from <code>tierToCool</code> until it leaves (Archive or deletion, whichever comes first). The Archive stretch: from <code>tierToArchive</code> until deletion. Use <code>earlyDeleteDays</code> on each stretch.</td><td>Leaving Cool by <em>moving to Archive</em> before 30 days ⇒ <code>LEAVES_TIER_EARLY</code>; leaving by <em>deletion</em> ⇒ <code>DELETE_BEFORE_MIN_RETENTION</code>. With no tier change, deleting at any time has no early deletion fee. <code>ARCHIVE_WITH_ZRS</code>: a <code>tierToArchive</code> exists and the SKU contains <code>ZRS</code>.</td></tr>
<tr><td><code>dbProblems</code></td><td>Split into four drawers: backups, delete protection, network, restore. Split the network drawer again by <code>mode</code>.</td><td>An IP range opens the whole world when it starts at 0.0.0.0 <em>and</em> ends at 255.255.255.255; turn IPs into integers (<code>toNum</code> exists) to compare. The test treats <code>0.0.0.0–0.0.0.0</code> as "not the whole world", but it is not safe: on Azure that range is a special rule that lets in connections from <em>any</em> Azure service, including other customers' subscriptions, so avoid it in production. Restore: compare three times <code>requestedAt</code>, <code>targetTime</code>, and <code>requestedAt − retention</code>.</td><td>A target after the request ⇒ <code>RESTORE_TARGET_IN_FUTURE</code>; before <code>requestedAt − backupRetentionDays</code> days ⇒ <code>RESTORE_BEFORE_RETENTION</code>. A subnet "at least /28" means <code>subnetPrefixLength</code> must be ≤ 28 (the bigger the number, the smaller the network).</td></tr>
<tr><td><code>vaultProblems</code></td><td>Do not guess permissions from role names. For each person ask: do the roles assigned at a scope that <em>contains</em> the vault allow the read/write secret action? Then compare with <code>need</code>.</td><td>A scope contains the vault when it equals <code>id</code> or is a prefix of <code>id</code> plus a <code>/</code> (the <code>covers</code> function exists and ignores case). A person with two roles accumulates permissions. A person who only has roles at scopes not containing the vault must still be considered: they <em>need</em> access and have none.</td><td><code>need = read</code> but cannot read ⇒ <code>CANNOT_READ_SECRET</code>; <code>need = read</code> but can write ⇒ <code>WRITE_BEYOND_NEED</code>. References: split with one regular expression into host, secret name and version (if any); the host must equal <code>&lt;vault-name&gt;.vault.azure.net</code>. A name containing <code>PASSWORD</code>, <code>SECRET</code>, <code>TOKEN</code>, <code>KEY</code>… that is not a reference is a plain secret, unless it ends in <code>_FILE</code>.</td></tr>
</tbody>
</table>

<h3>Who can read a secret: six links, one break and it fails</h3>
<p>The hardest function is <code>vaultProblems</code>, because mistakes here are quiet: the vault is created, the app starts, and only when it reads a secret is it refused (or worse: someone who should not can read it). Below is the chain you are checking; each number is a group of error codes that may appear.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The vault uses the RBAC model</div><div class="lz-nsub"><code>RBAC_MODEL_OFF</code>: if the vault still uses the old access policy model, the roles you assign have no effect on data; permissions follow the vault's own list.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">The role is assigned at a scope that CONTAINS the vault</div><div class="lz-nsub">Assigned at the subscription or resource group it is inherited down to the vault; assigned at another vault or another resource group it does not count. That is why <code>covers</code> compares prefixes.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">The role has the right <code>dataActions</code></div><div class="lz-nsub"><code>CANNOT_READ_SECRET</code>, <code>CANNOT_WRITE_SECRET</code>. Owner and Contributor only have <code>actions</code> (managing resources), no <code>dataActions</code>, so they cannot read secret contents.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">No excess permission</div><div class="lz-nsub"><code>WRITE_BEYOND_NEED</code>, <code>READ_BEYOND_NEED</code>: an app that only reads but holds Secrets Officer lets whoever takes over the app overwrite secrets too.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">The app references the right vault, the right secret, unpinned</div><div class="lz-nsub"><code>REF_WRONG_VAULT</code>, <code>REF_TO_MISSING_SECRET</code>, <code>REF_PINNED_VERSION</code>: with a pinned version, rotating the secret never reaches the app.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">There is a rescue and a logbook</div><div class="lz-nsub"><code>SOFT_DELETE_RETENTION_BAD</code>, <code>PROD_NO_PURGE_PROTECTION</code>, <code>NO_AUDIT_LOG</code>, <code>SECRET_NO_EXPIRY</code>: accidental deletion is recoverable, opening the vault leaves a trace, secrets have an expiry date.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Owner can do everything" is only true on the control plane.</strong> In <code>plan/vault.json</code> the intern has the Contributor role at the resource group and <em>needs to read</em> secrets. A role assigned at the resource group is inherited by the vault (link 2 holds), but Contributor has no <code>dataActions</code> at all (link 3 breaks), so the right code is <code>CANNOT_READ_SECRET</code>. How to avoid it: do not think "this person has high rights so they can probably read"; ask "does this role include the read-secret action?". One more note: Owner can assign a data role to itself, so this is not an absolute security wall, only a requirement that reading secrets goes through a role assignment that leaves a trace.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — choosing GZRS to "survive a region loss" and Archive gets blocked.</strong> <code>plan/storage.json</code> sits on LRS while the team needs to survive the loss of a whole region. The natural reflex is to switch to GZRS (several zones plus a secondary region). But the rules <code>anh-cu</code> and <code>hop-dong</code> move blobs to Archive, and Microsoft's access-tier page states that Archive is not supported on ZRS, GZRS or RA-GZRS accounts. Then <code>ARCHIVE_WITH_ZRS</code> appears. There are two paths: switch to GRS (or RA-GRS) and keep Archive, or keep GZRS and drop Archive. The lab takes the first path; write in the README why you chose yours.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "not decided" is not "turned off".</strong> <code>"allowBlobPublicAccess": null</code> looks like a harmless configuration file. To the checker it is <code>PUBLIC_ACCESS_NOT_OFF</code>: lesson 6.1 says to set <code>false</code> explicitly because the default depends on when the account was created and which tool version made it. How to avoid it: for every safety flag, require it to be <em>present and correct</em> instead of "not switched on".</p></div>

<h3>Run it for real so the CLI states what the lab relies on</h3>
<p>Part B will use the flags below. Instead of trusting memory, ask Azure CLI 2.93.0 itself with <code>--help</code> (run for real on the authoring machine, not logged in, no network calls; each line is truncated to keep it short):</p>
<div class="out">az version → 2.93.0

$ az storage account create --help
  --allow-blob-public-access : Allow or disallow public access to
  --allow-shared-key-access -k : Indicate whether the storage account
  --min-tls-version : The minimum TLS version to be
  --sku : The storage account SKU. Allowed

$ az storage account update --help
  --allow-blob-public-access : Allow or disallow public access to
  --allow-shared-key-access -k : Indicate whether the storage account

$ az storage account blob-service-properties update --help
  --enable-delete-retention : Indicate whether delete retention
  --delete-retention-days : Indicate the number of days that the

$ az keyvault create --help
  --enable-rbac-authorization : Property that controls how data actions are authorized. When
  --retention-days : Soft delete data retention days. It accepts &gt;=7 and &lt;=90.
  --enable-purge-protection : Property specifying whether protection against purge is

$ az postgres flexible-server restore --help
  --restore-time : The point in time in UTC to restore from (ISO8601 format),
  --source-server [Required] : The name or resource identifier of the source server to

$ az postgres flexible-server create --help
  --backup-retention : The number of days a backup is
  --geo-redundant-backup : Whether or not geo redundant
  --public-access : Determines the public access.

$ az group delete --help
  --yes -y : Do not prompt for confirmation.
  --no-wait : Do not wait for the long-running operation to finish.</div>
<p>Two things are worth reading closely: <code>az keyvault create --help</code> states "<code>&gt;=7 and &lt;=90</code>" for <code>--retention-days</code> (exactly the range <code>SOFT_DELETE_RETENTION_BAD</code> checks), and <code>--enable-delete-retention</code> with <code>--delete-retention-days</code> live in the <code>blob-service-properties</code> command group, <em>not</em> in <code>az storage account create</code>: blob soft delete is a property of the Blob service, not of the account.</p>

<h3>The report on the solution: thirty-five findings, thirty-four codes</h3>
<p>First see what the starter sees (run for real). It finds only eight:</p>
<div class="out">storage   StLabFlow-Prod                   SHARED_KEY_NOT_OFF
storage   StLabFlow-Prod                   TLS_TOO_OLD
sas       anh-phong-a1                     SAS_TOO_LONG
sas       anh-phong-a1                     SAS_TOO_MANY_PERMISSIONS
lifecycle tam                              DELETE_BEFORE_MIN_RETENTION
database  labflow-pg                       FIREWALL_OPEN_TO_WORLD
vault     kv-labflow-prod-southeastasia    PROD_NO_PURGE_PROTECTION
vault     kv-labflow-prod-southeastasia    CANNOT_READ_SECRET
Tổng: 8 phát hiện, 8 mã khác nhau</div>
<p>And this is the solution's report on the very same <code>plan/</code> folder:</p>
<div class="out">storage   StLabFlow-Prod                   BAD_ACCOUNT_NAME
storage   StLabFlow-Prod                   PUBLIC_ACCESS_NOT_OFF
storage   StLabFlow-Prod                   SHARED_KEY_NOT_OFF
storage   StLabFlow-Prod                   TLS_TOO_OLD
storage   StLabFlow-Prod                   CONTAINER_PUBLIC
storage   StLabFlow-Prod                   MISSING_TAGS
storage   StLabFlow-Prod                   REDUNDANCY_TOO_WEAK
storage   StLabFlow-Prod                   NO_SOFT_DELETE
sas       anh-phong-a1                     SAS_NOT_USER_DELEGATION
sas       anh-phong-a1                     SAS_TOO_LONG
sas       anh-phong-a1                     SAS_TOO_MANY_PERMISSIONS
sas       anh-phong-a1                     SAS_HTTP_ALLOWED
sas       anh-phong-a1                     SAS_SCOPE_TOO_WIDE
lifecycle anh-cu                           DELETE_BEFORE_MIN_RETENTION
lifecycle tam                              DELETE_BEFORE_MIN_RETENTION
lifecycle hop-dong                         LEAVES_TIER_EARLY
database  labflow-pg                       BACKUP_RETENTION_OUT_OF_RANGE
database  labflow-pg                       GEO_BACKUP_OFF
database  labflow-pg                       NO_DELETE_LOCK
database  labflow-pg                       FIREWALL_OPEN_TO_WORLD
database  labflow-pg                       PROD_PUBLIC_ONLY
database  labflow-pg                       RESTORE_TARGET_IN_FUTURE
database  labflow-pg                       RESTORE_REUSES_NAME
vault     kv-labflow-prod-southeastasia    BAD_VAULT_NAME
vault     kv-labflow-prod-southeastasia    RBAC_MODEL_OFF
vault     kv-labflow-prod-southeastasia    SOFT_DELETE_RETENTION_BAD
vault     kv-labflow-prod-southeastasia    PROD_NO_PURGE_PROTECTION
vault     kv-labflow-prod-southeastasia    NO_AUDIT_LOG
vault     kv-labflow-prod-southeastasia    WRITE_BEYOND_NEED
vault     kv-labflow-prod-southeastasia    CANNOT_WRITE_SECRET
vault     kv-labflow-prod-southeastasia    CANNOT_READ_SECRET
vault     kv-labflow-prod-southeastasia    SECRET_NO_EXPIRY
vault     kv-labflow-prod-southeastasia    REF_PINNED_VERSION
vault     kv-labflow-prod-southeastasia    PLAIN_SECRET_SETTING
vault     kv-labflow-prod-southeastasia    REF_WRONG_VAULT
Tổng: 35 phát hiện, 34 mã khác nhau</div>
<p>How to read it: the first eight lines are the <em>account</em>, five lines are SAS, three are lifecycle, seven are the database, twelve are the Key Vault. Priority order when fixing: (1) <strong>data or permission leaks</strong> — <code>PUBLIC_ACCESS_NOT_OFF</code>, <code>CONTAINER_PUBLIC</code>, <code>FIREWALL_OPEN_TO_WORLD</code>, <code>PLAIN_SECRET_SETTING</code>, <code>SHARED_KEY_NOT_OFF</code>, <code>WRITE_BEYOND_NEED</code>: first, because a leak cannot be undone; (2) <strong>the app does not run or cannot read secrets</strong> — <code>CANNOT_READ_SECRET</code>, <code>CANNOT_WRITE_SECRET</code>, <code>REF_WRONG_VAULT</code>, <code>RBAC_MODEL_OFF</code>; (3) <strong>data lost when something goes wrong</strong> — <code>NO_SOFT_DELETE</code>, <code>BACKUP_RETENTION_OUT_OF_RANGE</code>, <code>GEO_BACKUP_OFF</code>, <code>PROD_NO_PURGE_PROTECTION</code>, <code>NO_DELETE_LOCK</code>, <code>RESTORE_*</code>, <code>REDUNDANCY_TOO_WEAK</code>; (4) <strong>money</strong> — <code>DELETE_BEFORE_MIN_RETENTION</code>, <code>LEAVES_TIER_EARLY</code>; (5) <strong>naming and labels</strong> — <code>BAD_ACCOUNT_NAME</code>, <code>BAD_VAULT_NAME</code>, <code>MISSING_TAGS</code>. Note that <code>BAD_ACCOUNT_NAME</code> and <code>BAD_VAULT_NAME</code> come last by severity but <em>first</em> in time: a wrong name makes the create command fail at once, so you meet them before any other error.</p>

<h3>Part B — check on your own account</h3>
<p>You need the lab built in <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">lesson 0.1</a>: account, budget and alert set (see <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">lesson 1.4</a>), <code>az login</code> done, the right subscription selected. Part B only builds an empty storage account and an empty Key Vault; it does not build a PostgreSQL Flexible Server because a database server is billed by running time (lesson 6.3 has its own lab and its own cleanup). Prices change by region and over time: see the official pricing pages, this lesson copies no figures.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">B1</span><span class="lz-t">Build</span><span class="lz-d">A tagged resource group, a storage account, a Key Vault.</span></div>
  <div class="lz-step"><span class="lz-k">B2</span><span class="lz-t">Set wrong on purpose</span><span class="lz-d">Allow public access and keep Shared Key, turn blob soft delete off, leave the vault on the access policy model.</span></div>
  <div class="lz-step"><span class="lz-k">B3</span><span class="lz-t">Export</span><span class="lz-d">Three raw JSON files into <code>live/</code> with <code>az … show</code>.</span></div>
  <div class="lz-step"><span class="lz-k">B4</span><span class="lz-t">Catch and fix</span><span class="lz-d"><code>audit-live.mjs</code> prints findings; fix three things; export again; run until clean.</span></div>
</div>
<p>The lab script (<code>lab-6.sh</code>, passed through <code>shellcheck</code>, result in the cleanup section). Set <code>SUFFIX</code> (your own 6–8 characters of lowercase letters/digits, since names must be globally unique) before running, for example <code>export SUFFIX=cuong42</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Phần B — dựng storage account + Key Vault trong MỘT resource group, cố ý đặt sai, xuất JSON để audit.
set -euo pipefail
RG=rg-labflow-lab6
LOC=southeastasia
SUFFIX="&#36;{SUFFIX:?đặt SUFFIX là 6-8 ký tự chữ thường/số của riêng bạn}"
SA="stlf&#36;{SUFFIX}"          # 3-24 ký tự, chỉ chữ thường + số, duy nhất toàn cầu
KV="kv-lf-&#36;{SUFFIX}"        # 3-24 ký tự, chữ/số/gạch ngang, duy nhất toàn cầu

az group create --name "$RG" --location "$LOC" &#92;
  --tags project=labflow owner=ten-ban env=lab
# Cố ý đặt sai: cho phép công khai + giữ shared key (tắt blob soft delete bằng lệnh bên dưới)
az storage account create --name "$SA" --resource-group "$RG" --location "$LOC" &#92;
  --sku Standard_LRS --kind StorageV2 --min-tls-version TLS1_2 &#92;
  --allow-blob-public-access true --allow-shared-key-access true &#92;
  --tags project=labflow owner=ten-ban env=lab
az storage account blob-service-properties update --account-name "$SA" --resource-group "$RG" &#92;
  --enable-delete-retention false
# Cố ý đặt sai: két dùng mô hình access policy cũ thay vì RBAC
az keyvault create --name "$KV" --resource-group "$RG" --location "$LOC" &#92;
  --enable-rbac-authorization false --retention-days 90 &#92;
  --tags project=labflow owner=ten-ban env=lab

mkdir -p live
az storage account show --name "$SA" --resource-group "$RG" --output json &gt; live/storage.raw.json
az storage account blob-service-properties show --account-name "$SA" --resource-group "$RG" --output json &gt; live/blobsvc.raw.json
az keyvault show --name "$KV" --resource-group "$RG" --output json &gt; live/vault.raw.json
node audit-live.mjs live ./data.mjs</code></pre>
<div class="callout warn"><p><strong>If you hit a quota, region or permission error.</strong> Azure for Students or free-trial accounts can limit regions; the create command may fail midway, after the resource group already exists. Do this in order: (1) run <code>bash lab-6-down.sh</code> to delete the half-built resource group; (2) try another region your account allows (list them with <code>az account list-locations --query "[].name" -o tsv</code>) by editing the <code>LOC</code> variable; (3) if it still fails, <strong>skip Part B</strong> and write the reason in the README (error message, regions tried). The marking scheme allows "state clearly why not done", and the audit practice still works with the sample data just below.</p></div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> each <code>az … create</code> prints a block of JSON describing the resource just created; the <code>live/</code> folder holds three files: <code>storage.raw.json</code> with <code>allowBlobPublicAccess</code> and <code>allowSharedKeyAccess</code> both <code>true</code>, <code>blobsvc.raw.json</code> with a <code>deleteRetentionPolicy</code> whose <code>enabled</code> is <code>false</code>, and <code>vault.raw.json</code> with <code>enableRbacAuthorization</code> set to <code>false</code>. The last line (<code>node audit-live.mjs</code>) prints at least three findings: <code>PUBLIC_ACCESS_NOT_OFF</code>, <code>SHARED_KEY_NOT_OFF</code>, <code>NO_SOFT_DELETE</code> for storage and <code>RBAC_MODEL_OFF</code> for the vault (four lines in total). <strong>Done when:</strong> you see all four codes from your own account's data. <strong>Limit:</strong> the JSON field names in the mapping layer of <code>audit-live.mjs</code> follow the service's data model; if your <code>az</code> version prints other names, open the JSON file and fix a few mapping lines (that is also a lesson: a checker always stands behind a fragile mapping layer).</p></div>
<p>While you have not built anything, you can still see the program run: two hand-written sample folders show "before" and "after". This is <code>audit-live.mjs</code> run for real on the authoring machine over the sample data. Before fixing:</p>
<div class="out">storage  PUBLIC_ACCESS_NOT_OFF
storage  SHARED_KEY_NOT_OFF
storage  NO_SOFT_DELETE
vault    RBAC_MODEL_OFF
4 phát hiện</div>
<p>Fix three things on your account (<code>lab-6-sua.sh</code>, run after <code>lab-6.sh</code>, same folder and same <code>SUFFIX</code>):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Phần B — sửa ba chỗ, xuất lại, audit lại. Chạy sau lab-6.sh, cùng thư mục và cùng SUFFIX.
set -euo pipefail
RG=rg-labflow-lab6
SUFFIX="&#36;{SUFFIX:?đặt đúng SUFFIX đã dùng ở lab-6.sh}"
SA="stlf&#36;{SUFFIX}"
KV="kv-lf-&#36;{SUFFIX}"

az storage account update --name "$SA" --resource-group "$RG" &#92;
  --allow-blob-public-access false --allow-shared-key-access false
az storage account blob-service-properties update --account-name "$SA" --resource-group "$RG" &#92;
  --enable-delete-retention true --delete-retention-days 7
az keyvault update --name "$KV" --resource-group "$RG" --enable-rbac-authorization true

az storage account show --name "$SA" --resource-group "$RG" --output json &gt; live/storage.raw.json
az storage account blob-service-properties show --account-name "$SA" --resource-group "$RG" --output json &gt; live/blobsvc.raw.json
az keyvault show --name "$KV" --resource-group "$RG" --output json &gt; live/vault.raw.json
node audit-live.mjs live ./data.mjs</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>az storage account update</code> prints the account description with both flags now <code>false</code>; <code>blob-service-properties update</code> prints a <code>deleteRetentionPolicy</code> that is on with 7 days; <code>az keyvault update</code> prints the vault with <code>enableRbacAuthorization</code> set to <code>true</code>. An important detail: right after switching the vault to RBAC, your own account has <em>no</em> data role yet, so you cannot read secrets in the vault until you assign yourself a role (exactly what lesson 6.4 taught; Part B does not need to read secrets). The final audit line prints "sạch: không phát hiện nào" (Vietnamese for "clean: no findings"). <strong>Done when:</strong> that line appears after you fix the three things. The "after" sample data looks like this:</p></div>
<div class="out">sạch: không phát hiện nào</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a "clean" audit does not mean safe.</strong> <code>audit-live.mjs</code> only reads <em>settings</em> (public flag, Shared Key, soft delete, RBAC model); it does not read who holds which role, does not look at logs, does not try a real restore, and deliberately ignores the code <code>NO_AUDIT_LOG</code> because the log flag lives in diagnostic settings, not in this JSON. A "clean" result from a narrow checker is a false clean. How to avoid it: at work treat the checker as a coarse net, and always read the list of role assignments with your own eyes once a quarter (<code>az role assignment list --scope … --include-inherited</code>, the flag lesson 5.4 used).</p></div>

<h3>🛠 Project Milestone 6 — hand in the "which data lives where, and why" card for your topic</h3>
<p>This milestone applies to the topic you registered in lesson 0.1 (a self-chosen topic follows the same general requirements; if one does not fit, write in the README which part of your topic practises that skill instead). The table below shows, for each suggested topic, which data fits Blob, PostgreSQL and Key Vault. It is a <em>suggestion</em>, not the answer.</p>
<table>
<thead><tr><th>Topic</th><th>Suggested split of data</th></tr></thead>
<tbody>
<tr><td>LabFlow (sample)</td><td>Blob: lab room photos, exported CSV sensor files; PostgreSQL: rooms, bookings, equipment, readings; Key Vault: database connection string, JWT signing key, notification-service key</td></tr>
<tr><td>Library API</td><td>Blob: book covers, receipts; PostgreSQL: books, readers, loans; Key Vault: connection string, SMTP password for due-date reminders</td></tr>
<tr><td>Small shop</td><td>Blob: product photos; PostgreSQL: orders, stock; Key Vault: payment gateway key, webhook signing key</td></tr>
<tr><td>Submission and grading</td><td>Blob: submitted files (private, short-lived write SAS for uploads); PostgreSQL: grades, assignments; Key Vault: the grader's key</td></tr>
<tr><td>Your team's SWP391 project</td><td>Split to match your project; if you use Spring Boot, say why the connection string lives in Key Vault and not in <code>application.properties</code> inside the repo</td></tr>
<tr><td>Self-chosen</td><td>List at least three kinds of data, each in one place, and at least one secret that must be in Key Vault</td></tr>
</tbody>
</table>
<p><strong>Requirements of the milestone:</strong></p>
<ol>
<li>A folder <code>moc6-plan/</code> with three files <code>storage.json</code>, <code>database.json</code>, <code>vault.json</code> for your topic that passes <code>report-plan.mjs</code> (or <code>check-moc6.mjs</code>) with <em>no</em> findings.</li>
<li>The card <code>moc6.yml</code>: the topic name; a resource group named like <code>rg-…</code>; three tags <code>owner</code>, <code>env</code>, <code>cost</code>; at least three <code>dataMap</code> entries (each: what data, placed in <code>blob</code>/<code>postgres</code>/<code>keyvault</code>, and why in at least 20 characters), covering all three places; every secret must be in <code>keyvault</code>.</li>
<li>The <code>whenVpsIsEnough</code> paragraph (at least 60 characters): when a VPS + Compose + <code>.env</code> file is still enough for this topic, and what would make you move.</li>
<li>A <code>cleanup</code> line holding the <code>az group delete</code> command with your exact resource group name and <code>--yes</code>.</li>
<li>A short README (5–8 lines): where the checker cannot see (for example: it does not know whether a backup can really be restored; did you do the restore lab of lesson 6.3?).</li>
</ol>
<p>A sample card for the topic "School library" (a sample topic, <em>not</em> your answer; with its own plan folder <code>moc6-plan.example/</code> in the lesson's real-run folder) and the checker's results on three cards (run for real; the checker used the solution functions so the result does not depend on your version). The sample card:</p>
<pre><code class="language-yaml">topic: Thư viện trường
resourceGroup: rg-thuvien-prod
tags:
  owner: nhom-swp391
  env: production
  cost: do-an
planDir: moc6-plan.example
dataMap:
  - what: ảnh bìa sách và biên lai phạt trả muộn
    where: blob
    why: tệp lớn, đọc nhiều, ghi một lần; bìa chia sẻ bằng SAS 10 phút, biên lai luôn riêng tư
  - what: sách, bạn đọc, phiếu mượn
    where: postgres
    why: cần giao dịch và ràng buộc; Prisma đã quen PostgreSQL, sao lưu 14 ngày và đã diễn tập khôi phục
  - what: chuỗi kết nối CSDL, khoá ký JWT, mật khẩu SMTP
    where: keyvault
    why: ứng dụng chỉ đọc bằng Secrets User, pipeline ghi bằng Secrets Officer, mỗi bí mật có hạn dùng
whenVpsIsEnough: Nếu chỉ có một người vận hành, vài chục bạn đọc và không khách nào đòi kiểm toán thì một VPS với Compose, PostgreSQL trong container và tệp .env quyền 600 vẫn đủ; chuyển sang đây khi cần phân vai người đọc/người ghi bí mật hoặc cần khôi phục theo thời điểm mà không tự dựng.
cleanup: az group delete --name rg-thuvien-prod --yes --no-wait</code></pre>
<p>The result on the sample card, on the empty card (showing what the checker demands) and on a sloppy card (pointing at the <code>plan/</code> folder that still has all its errors):</p>
<div class="out">ĐẠT: thẻ Mốc 6 hợp lệ</div>
<div class="out">✗ topic: chưa điền tên đề tài
✗ resourceGroup: phải dạng rg-… (chữ thường, số, gạch ngang)
✗ tags.owner: thiếu
✗ tags.env: thiếu
✗ tags.cost: thiếu
✗ dataMap[0].where: phải là blob | postgres | keyvault | khac
✗ dataMap[0].why: ít nhất 20 ký tự, nêu lý do cụ thể
✗ dataMap[1].where: phải là blob | postgres | keyvault | khac
✗ dataMap[1].why: ít nhất 20 ký tự, nêu lý do cụ thể
✗ dataMap[2].where: phải là blob | postgres | keyvault | khac
✗ dataMap[2].why: ít nhất 20 ký tự, nêu lý do cụ thể
✗ dataMap: chưa có loại dữ liệu nào đặt ở blob
✗ dataMap: chưa có loại dữ liệu nào đặt ở postgres
✗ dataMap: chưa có loại dữ liệu nào đặt ở keyvault
✗ whenVpsIsEnough: ít nhất 60 ký tự, nói khi nào một VPS + script vẫn đủ
✗ cleanup: phải bắt đầu bằng "az group delete --name " và có --yes
✗ planDir: không thấy moc6-plan/storage.json
CHƯA ĐẠT: 17 lỗi</div>
<div class="out">✗ resourceGroup: phải dạng rg-… (chữ thường, số, gạch ngang)
✗ tags.env: thiếu
✗ tags.cost: thiếu
✗ dataMap: cần ít nhất 3 loại dữ liệu (có 2)
✗ dataMap[0].why: ít nhất 20 ký tự, nêu lý do cụ thể
✗ dataMap[1].why: ít nhất 20 ký tự, nêu lý do cụ thể
✗ dataMap[1]: "mật khẩu cổng thanh toán" là bí mật nên phải ở keyvault
✗ dataMap: chưa có loại dữ liệu nào đặt ở keyvault
✗ whenVpsIsEnough: ít nhất 60 ký tự, nói khi nào một VPS + script vẫn đủ
✗ cleanup: phải bắt đầu bằng "az group delete --name labflow" và có --yes
✗ planDir plan: còn 35 phát hiện (storage BAD_ACCOUNT_NAME; storage PUBLIC_ACCESS_NOT_OFF; storage SHARED_KEY_NOT_OFF; …)
CHƯA ĐẠT: 11 lỗi</div>
<div class="callout ok"><p><strong>🎯 Done when (Milestone 6)</strong></p><ul><li><code>node check-moc6.mjs moc6.yml ./data.mjs</code> prints "ĐẠT: thẻ Mốc 6 hợp lệ" (Vietnamese for "PASS: the Milestone 6 card is valid") with your fixed <code>data.mjs</code></li><li>Every <code>why</code> line gives a specific reason for your topic (a component name, an operation, a number you computed), not "for convenience"</li><li>The README names at least one place the checker cannot see</li></ul></div>

<h3>Part C — let the pipeline check again</h3>
<p>Push the folder to Azure Repos (lesson 0.1 created the organization and project) or a repo you use, add <code>azure-pipelines.yml</code> at the root, then create a pipeline from this YAML file. The machine that runs it is chosen in the <code>pool:</code> block with the line <code>vmImage: ubuntu-24.04</code>: that is an agent provided by Microsoft (a Microsoft-hosted agent). This lesson uses only basic syntax (<code>trigger</code>, <code>pool</code>, <code>steps</code>); stages, environments and manual approvals belong to <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">chapter 9</a>.</p>
<pre><code class="language-yaml">trigger:
  branches:
    include:
      - main

pool:
  vmImage: ubuntu-24.04

steps:
  - checkout: self
  - script: npm ci
    displayName: Cài js-yaml
  - script: node check-data.mjs ./data.mjs
    displayName: Lab 6 rules
  - script: node report-plan.mjs ./data.mjs plan.fixed
    displayName: Plan report
  - script: node check-moc6.mjs moc6.yml ./data.mjs
    displayName: Milestone 6 card</code></pre>
<p>This is <code>js-yaml</code> reading back the lesson's YAML files, run for real on the authoring machine: no indentation errors, and the steps read out in the right order:</p>
<div class="out">azure-pipelines.yml: khoá cấp cao = trigger, pool, steps
  bước 1: checkout
  bước 2: Cài js-yaml
  bước 3: Lab 6 rules
  bước 4: Plan report
  bước 5: Milestone 6 card
moc6.yml: khoá cấp cao = topic, resourceGroup, tags, planDir, dataMap, whenVpsIsEnough, cleanup
moc6.example.yml: khoá cấp cao = topic, resourceGroup, tags, planDir, dataMap, whenVpsIsEnough, cleanup</div>
<div class="callout warn"><p><strong>A new organization may not be allowed to run Microsoft's agents yet.</strong> If the first run reports <code>No hosted parallelism has been purchased or granted</code>, your organization has no free parallelism (the number of jobs that may run at the same time) for Microsoft-hosted agents. There are two ways: request a free grant through Microsoft's form (linked from the Azure DevOps parallel-jobs documentation; usually a wait of a few working days), or set up a self-hosted agent (an agent running on your own machine) and change <code>pool:</code> to <code>name: &lt;your-pool-name&gt;</code>. Meanwhile keep running the checkers on your machine: the results are identical.</p></div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure DevOps organization) — on your machine you should see:</strong> the first run is usually <em>red</em>: the step "Lab 6 rules" stays red while <code>data.mjs</code> still has a wrong function, and the step "Milestone 6 card" stays red while <code>moc6.yml</code> is empty. The step "Plan report" runs on <code>plan.fixed</code>: it is green once you have cleaned that folder. <strong>Done when:</strong> after you fix all three, the next run is green on all three steps. Building real infrastructure through a pipeline with a service connection that holds no secret is the job of chapter 9.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a green pipeline means "the plan follows the rules", not "the infrastructure is right".</strong> The three steps above only read JSON and YAML files in the repo. If someone goes to the portal and switches public access on for your storage account, the pipeline stays green because the plan file did not change. How to avoid it: the plan in the repo and the real state must be compared regularly (that is what Part B does by hand, and at work it is the job of Azure Policy, see lesson <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">1.5 Governance</a>).</p></div>

<h3>Clean up and close Milestone 6</h3>
<p>At the end of the lab, delete the whole resource group with one command (the script has passed <code>shellcheck</code>, result right below):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn: xoá cả resource group bằng một lệnh, rồi kiểm.
set -euo pipefail
az group delete --name rg-labflow-lab6 --yes --no-wait
sleep 60
az group exists --name rg-labflow-lab6</code></pre>
<div class="out">shellcheck 0.11.0: lab-6.sh, lab-6-sua.sh, lab-6-down.sh — không có cảnh báo</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Azure account) — on your machine you should see:</strong> <code>az group delete … --no-wait</code> returns at once (it does not wait for the deletion to finish). After about a minute (the <code>sleep 60</code> line), <code>az group exists</code> prints <code>false</code> or, if Azure has not finished, <code>true</code>: run <code>az group exists --name rg-labflow-lab6</code> again a few minutes later. One detail to know: a deleted Key Vault stays in a "deleted" state (soft delete) for the number of days you chose (90 in this lab) and <em>holds its name</em>; so next time use a different <code>SUFFIX</code>, or use <code>az keyvault list-deleted</code> to look (the command appears in lesson 6.4). You did not enable purge protection in this lab, so you may <code>purge</code> if you wish. <strong>Done when:</strong> <code>az group exists</code> prints <code>false</code>, and your Cost Management page shows no resource of this lab.</p></div>

<h3>Marking scheme (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How it is marked</th></tr></thead>
<tbody>
<tr><td><code>storageProblems</code> correct: does not mistake <code>null</code> for "turned off", tells <code>zone</code> from <code>region</code></td><td>1.5</td><td>The twenty-six tests of the <code>storageProblems</code> group pass</td></tr>
<tr><td><code>sasProblems</code> correct, including when the account has Shared Key off</td><td>1</td><td>Fifteen tests pass</td></tr>
<tr><td><code>lifecycleProblems</code> correct and you can redraw a timeline by hand (for example <code>anh-cu</code>)</td><td>1</td><td>Fourteen tests pass + the timeline in the README</td></tr>
<tr><td><code>dbProblems</code> correct, including the three times of a restore</td><td>1.5</td><td>Twenty-one tests pass</td></tr>
<tr><td><code>vaultProblems</code> correct: permissions from <code>dataActions</code>, with scope inheritance, no false alarm on <code>JWT_SECRET_FILE</code></td><td>2</td><td>Thirty-six tests pass</td></tr>
<tr><td>Exactly 35 findings on <code>plan/</code>; <code>plan.fixed/</code> has 0 and you explain the fix order and why GRS instead of GZRS</td><td>1</td><td><code>report-plan.mjs</code> on both folders + README</td></tr>
<tr><td>Part B: you saw the four codes then fixed until clean, and cleaned up the resource group (or clearly said why not)</td><td>1</td><td>Screenshots of audit before/after + <code>az group exists</code> printing <code>false</code></td></tr>
<tr><td>Milestone 6: the card passes <code>check-moc6.mjs</code>, each <code>why</code> gives a specific reason for your topic</td><td>1</td><td>Read the card</td></tr>
</tbody>
</table>

<h3>🚀 Stretch challenges</h3>
<ul>
<li><strong>Add a new code.</strong> Write <code>SAS_NO_IP_RANGE</code>: a SAS link shared with one fixed office should be narrowed by IP range (Microsoft's SAS page has the <code>sip</code> parameter). Add an <code>ipRange</code> field to <code>plan/storage.json</code>, add tests, then write in the README when this code will raise a false alarm (a learner on a mobile network).</li>
<li><strong>Measure early deletion in money.</strong> With a price you assume yourself (any unit, stated in the code), use <code>earlyDeleteDays</code> to print "how many storage-days do the three lifecycle rules of <code>plan/storage.json</code> add to the bill". This lesson copies no real Azure prices; see the official pricing page if you want real numbers.</li>
<li><strong>Policy instead of a reminder.</strong> Read <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">lesson 1.5 Governance</a> and write (no need to run it) the idea of an Azure Policy that makes <code>PUBLIC_ACCESS_NOT_OFF</code> impossible from the moment of creation. A policy can block <em>configuration</em> (the public flag, missing tags) but cannot block "someone typing the wrong secret name into an app setting".</li>
<li><strong>Run the checker against a read-only storage account.</strong> If your instructor gives you the Reader role on a class resource group, write a script that runs <code>az storage account list</code> on it, maps the output to the plan shape and finds every account whose <code>allowBlobPublicAccess</code> is not <code>false</code>. This is a real intern job in week two.</li>
</ul>

<h3>Compared with cuongthai.com — and when you do not need this yet</h3>
<p>cuongthai.com today runs on one VPS: Docker Compose holds the web app, the API, PostgreSQL and Redis; images and videos live on Cloudflare R2; secrets live in a <code>.env</code> file on the VPS. There, the three things this lab checks do <em>not exist</em>: no role "who reads secrets" separate from "who writes secrets" (whoever can SSH in can read the whole file), no SAS with expiry in minutes (R2 speaks the S3 protocol and has pre-signed URLs, which you learned in <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-4-presigned">Cloud AWS 2.4</a>), and no "delete lock" or deleted-item retention of a managed service. One operator and no customer asking for an audit: a tightly permissioned <code>.env</code>, images on R2 and a backup schedule that includes <em>a trial restore</em> are still enough.</p>
<p>But cuongthai.com has needed the goal of this checker before. On 10/10/2026, running tests and dev on a personal machine with the real R2 key left test junk on the production bucket (98 files had to be cleaned by hand), and one automated run sent a real report email outside. The fix then was a storage and email "sandbox" whenever the environment is not production, mandatory and automatic for tests. That is exactly the point of the codes <code>MISSING_TAGS</code> (an <code>env</code> to tell environments apart) and <code>READ_BEYOND_NEED</code>/<code>WRITE_BEYOND_NEED</code> (an identity should only reach what it needs): the lab's checker is the "one plan, one review gate" version of that guard. When the mechanism of this lesson becomes worth it: when a second person needs to read secrets without being allowed to write them, when a customer demands a trace of who opened the vault, or when you need to restore a database to a point in time without building your own WAL archive. A question for yourself: when did you last do a trial restore from a backup of cuongthai.com, and did it work?</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>The first week of a DevOps intern on a project in the customer's tenant:</strong> you are usually granted Reader or Contributor on <em>one</em> resource group, not on the subscription. The first job is not creating anything but <em>reading</em>: run <code>az storage account list</code> and <code>az keyvault list</code> within your granted scope, open each resource and look at the owner tag, public-access profile and backups. The checker in this lab is the automated version of that reading session.</li>
<li><strong>Tags and naming conventions:</strong> every resource carries owner, environment and cost tags (lesson 1.5); names follow the customer's convention, so at work <code>BAD_ACCOUNT_NAME</code> often means "breaks the convention", not just "wrong characters".</li>
<li><strong>Block it at the root:</strong> Azure Policy blocks the public flag and missing tags at creation; plan checks (like this lab's checker) run on pull requests; the pull request is also linked to an Azure Boards work item so the customer can trace "who changed what and why".</li>
<li><strong>Permissions for groups, not individuals:</strong> Key Vault data roles go to Entra groups (the pipeline = a managed identity or service principal with Secrets Officer; the app = a managed identity with Secrets User). Real people hold Reader; whoever needs to read a secret to debug asks for time-limited access.</li>
<li><strong>Backups that are rehearsed:</strong> production has a delete lock and a recorded restore rehearsal schedule; the rehearsal results live in the project wiki.</li>
</ul>

<h3>What the interviewer will ask</h3>
<ol>
<li><strong>(Intern/fresher) "How do you share one image in Blob Storage with a customer for 10 minutes, and why not make the container public?"</strong> <em>Model answer:</em> sign a user delegation SAS for exactly that blob, read-only, 10 minutes, HTTPS only; keep the container and account private. Public means "anyone with the URL reads it, forever". <em>Follow-up:</em> "If you handed one out by mistake, how do you revoke it?" — a user delegation SAS is revoked by revoking the user delegation key (<code>az storage account revoke-delegation-keys</code>) or by waiting for the short expiry; an account SAS requires rotating the account key (every SAS and app using that key breaks at once). <em>Common mistake:</em> saying "a SAS can be revoked one by one" (true only for a service SAS tied to a stored access policy) or setting the expiry to a year "to be safe".</li>
<li><strong>(Intern/fresher) "Can the subscription Owner read secrets in a Key Vault?"</strong> <em>Model answer:</em> with an RBAC vault, not by default: Owner can manage resources (<code>actions</code>) but reading secret contents is a <code>dataActions</code> permission of roles such as Key Vault Secrets User. <em>Follow-up:</em> "So is Owner blocked completely?" — no: Owner can assign a data role to itself, but that action leaves a trace, so it is a door with a bell, not a wall. <em>Common mistake:</em> answering "yes, Owner can do everything" (mixing up the two planes).</li>
<li><strong>(1–2 years) "You enabled PostgreSQL backups for 14 days. How do you know a restore works?"</strong> <em>Model answer:</em> enabling is not enough; rehearse: restore to a point in time into a <em>new</em> server (a restore always creates a new server), check row counts and application tests, record the real time taken. The point must lie within the 7–35 day retention. <em>Follow-up:</em> "What if you need to survive the loss of a whole region?" — geo-redundant backup must be chosen when the server is created; without it you rebuild some other way. <em>Common mistake:</em> promising "restore over the old server" (contrary to how it works) or enabling geo and never trying it.</li>
<li><strong>(3+ years) "How do you stop a 'public bucket' style misconfiguration from reaching production?"</strong> <em>Model answer:</em> several layers: Azure Policy denies the public flag and missing tags at creation (blocks configuration); checking the IaC plan on pull requests (catches early and is easy to read); periodic audit of the real state (catches drift between plan and reality, for example someone clicking in the portal); and an alert when someone changes it. <em>Follow-up:</em> "What about a policy applied to resources that already exist?" — it depends on the effect: it may only report non-compliance, and fixing old resources needs a separate remediation step; read the Azure Policy page before promising. <em>Common mistake:</em> naming only one layer, or believing a green pipeline means the real infrastructure is right.</li>
</ol>

<h3>✅ Reference solution (read only after you've done it)</h3>
<p>This is <code>data.solution.mjs</code> (rename it to <code>data.mjs</code> to run the checker). Read it <em>after</em> you have tried yourself; note the three design decisions explained right below the code:</p>
<pre><code class="language-javascript">// data.mjs — năm hàm kiểm kế hoạch dữ liệu của LabFlow trên Azure (LỜI GIẢI THAM KHẢO).
// Đây là quy tắc CỦA LAB, rút từ bài 6.1–6.4; không phải danh sách đầy đủ của Azure.

// Số ngày tối thiểu một blob nên ở yên trong tầng (bài 6.1/6.2). Hot không có mốc.
export const MIN_DAYS = { hot: 0, cool: 30, cold: 90, archive: 180 };

// Số ngày còn thiếu so với mốc tối thiểu: ở lại ageDays rồi xoá/đổi tầng thì bị tính phí "phần còn lại".
export function earlyDeleteDays(tier, ageDays) {
  return Math.max(0, (MIN_DAYS[tier] ?? 0) - ageDays);
}

// ---- 1. storageProblems(account) -------------------------------------------------
const REGION_SKU = /GRS|GZRS/;
const ZONE_SKU = /ZRS/;
export function storageProblems(a) {
  const p = [];
  if (!/^[a-z0-9]{3,24}$/.test(a.name ?? '')) p.push('BAD_ACCOUNT_NAME');
  if (a.allowBlobPublicAccess !== false) p.push('PUBLIC_ACCESS_NOT_OFF');
  if (a.allowSharedKeyAccess !== false) p.push('SHARED_KEY_NOT_OFF');
  if (!['TLS1_2', 'TLS1_3'].includes(a.minTlsVersion)) p.push('TLS_TOO_OLD');
  if ((a.containers ?? []).some((c) =&gt; ['blob', 'container'].includes(c.publicAccess))) p.push('CONTAINER_PUBLIC');
  const tags = a.tags ?? {};
  if (!['project', 'owner', 'env'].every((k) =&gt; typeof tags[k] === 'string' &amp;&amp; tags[k].trim() !== '')) p.push('MISSING_TAGS');
  const sku = a.sku ?? '';
  if (a.survive === 'zone' &amp;&amp; !ZONE_SKU.test(sku)) p.push('REDUNDANCY_TOO_WEAK');
  if (a.survive === 'region' &amp;&amp; !REGION_SKU.test(sku)) p.push('REDUNDANCY_TOO_WEAK');
  if (!(Number.isInteger(a.blobSoftDeleteDays) &amp;&amp; a.blobSoftDeleteDays &gt;= 1 &amp;&amp; a.blobSoftDeleteDays &lt;= 365)) p.push('NO_SOFT_DELETE');
  return p;
}

// ---- 2. sasProblems(sas, account) ------------------------------------------------
export const SAS_MAX_MINUTES = 60; // ngưỡng của LAB, không phải giới hạn của Azure
export function sasProblems(s, a = {}) {
  const p = [];
  if (s.type !== 'userDelegation') p.push('SAS_NOT_USER_DELEGATION');
  if (!(s.minutes &gt; 0 &amp;&amp; s.minutes &lt;= SAS_MAX_MINUTES)) p.push('SAS_TOO_LONG');
  const allowed = s.need === 'write' ? 'cw' : 'r';
  const perms = [...(s.permissions ?? '')];
  if (perms.length === 0 || perms.some((c) =&gt; !allowed.includes(c))) p.push('SAS_TOO_MANY_PERMISSIONS');
  if (s.protocol !== 'https') p.push('SAS_HTTP_ALLOWED');
  if (s.scope !== 'blob') p.push('SAS_SCOPE_TOO_WIDE');
  if (['account', 'service'].includes(s.type) &amp;&amp; a.allowSharedKeyAccess === false) p.push('SAS_BLOCKED_BY_SHARED_KEY_OFF');
  return p;
}

// ---- 3. lifecycleProblems(rule, account) -----------------------------------------
export function lifecycleProblems(r, a = {}) {
  const p = [];
  const cool = r.tierToCool, arch = r.tierToArchive, del = r.delete;
  if (arch !== undefined &amp;&amp; ZONE_SKU.test(a.sku ?? '')) p.push('ARCHIVE_WITH_ZRS');
  // đoạn ở Cool: từ cool tới lúc đi tiếp (archive hoặc xoá, cái nào tới trước)
  if (cool !== undefined) {
    const leave = Math.min(arch ?? Infinity, del ?? Infinity);
    if (Number.isFinite(leave) &amp;&amp; earlyDeleteDays('cool', leave - cool) &gt; 0) {
      p.push(leave === del &amp;&amp; !(arch !== undefined &amp;&amp; arch &lt;= del) ? 'DELETE_BEFORE_MIN_RETENTION' : 'LEAVES_TIER_EARLY');
    }
  }
  // đoạn ở Archive: chỉ có thể rời bằng cách xoá
  if (arch !== undefined &amp;&amp; del !== undefined &amp;&amp; earlyDeleteDays('archive', del - arch) &gt; 0) p.push('DELETE_BEFORE_MIN_RETENTION');
  return [...new Set(p)];
}

// ---- 4. dbProblems(db) -----------------------------------------------------------
const toNum = (ip) =&gt; ip.split('.').reduce((n, x) =&gt; n * 256 + Number(x), 0);
export function dbProblems(d) {
  const p = [];
  const days = d.backupRetentionDays;
  if (!(Number.isInteger(days) &amp;&amp; days &gt;= 7 &amp;&amp; days &lt;= 35)) p.push('BACKUP_RETENTION_OUT_OF_RANGE');
  if (d.requirements?.geoBackup &amp;&amp; d.geoRedundantBackup !== true) p.push('GEO_BACKUP_OFF');
  if (d.env === 'production' &amp;&amp; d.deleteLock !== true) p.push('NO_DELETE_LOCK');
  const n = d.network ?? {};
  if ((n.firewall ?? []).some((r) =&gt; toNum(r.start) === 0 &amp;&amp; toNum(r.end) === 0xffffffff)) p.push('FIREWALL_OPEN_TO_WORLD');
  if (d.env === 'production' &amp;&amp; n.mode === 'public' &amp;&amp; !n.privateEndpoint) p.push('PROD_PUBLIC_ONLY');
  if (n.mode === 'vnet') {
    if (!(n.subnetPrefixLength &lt;= 28)) p.push('SUBNET_TOO_SMALL');
    if (n.delegation !== 'Microsoft.DBforPostgreSQL/flexibleServers') p.push('SUBNET_NOT_DELEGATED');
    if (!(n.privateDnsZone ?? '').endsWith('postgres.database.azure.com')) p.push('DNS_ZONE_SUFFIX_BAD');
  }
  const r = d.restoreDrill;
  if (d.env === 'production' &amp;&amp; !r) p.push('NO_RESTORE_DRILL');
  if (r) {
    const asked = Date.parse(r.requestedAt), target = Date.parse(r.targetTime);
    if (target &gt; asked) p.push('RESTORE_TARGET_IN_FUTURE');
    else if (Number.isInteger(days) &amp;&amp; target &lt; asked - days * 86400000) p.push('RESTORE_BEFORE_RETENTION');
    if (r.newServerName === d.name) p.push('RESTORE_REUSES_NAME');
  }
  return p;
}

// ---- 5. vaultProblems(vault, roles) ----------------------------------------------
export const READ_SECRET = 'Microsoft.KeyVault/vaults/secrets/getSecret/action';
export const WRITE_SECRET = 'Microsoft.KeyVault/vaults/secrets/setSecret/action';
const rx = (pat) =&gt; new RegExp('^' + pat.split('*').map((x) =&gt; x.replace(/[.+?^&#36;{}()|[&#92;]&#92;&#92;/]/g, '&#92;&#92;$&amp;')).join('.*') + '$', 'i');
export function roleAllows(role, action) {
  if (!role) return false;
  const yes = (role.dataActions ?? []).some((x) =&gt; rx(x).test(action));
  const no = (role.notDataActions ?? []).some((x) =&gt; rx(x).test(action));
  return yes &amp;&amp; !no;
}
const covers = (scope, id) =&gt; {
  const s = scope.toLowerCase(), v = id.toLowerCase();
  return v === s || v.startsWith(s + '/');
};
export function vaultProblems(v, roles) {
  const p = [];
  if (!/^(?!.*--)[A-Za-z][A-Za-z0-9-]{1,22}[A-Za-z0-9]$/.test(v.name ?? '')) p.push('BAD_VAULT_NAME');
  if (v.enableRbacAuthorization !== true) p.push('RBAC_MODEL_OFF');
  const rd = v.softDeleteRetentionDays;
  if (!(Number.isInteger(rd) &amp;&amp; rd &gt;= 7 &amp;&amp; rd &lt;= 90)) p.push('SOFT_DELETE_RETENTION_BAD');
  if (v.env === 'production' &amp;&amp; v.purgeProtection !== true) p.push('PROD_NO_PURGE_PROTECTION');
  if (v.env === 'lab' &amp;&amp; v.purgeProtection === true) p.push('LAB_PURGE_PROTECTION_ON');
  if (v.auditLog !== true) p.push('NO_AUDIT_LOG');
  // quyền thật = các role gán ở phạm vi CHỨA vault, tính theo dataActions
  const who = new Map();
  for (const a of v.assignments ?? []) {
    if (!covers(a.scope, v.id)) continue;
    const key = a.principal;
    const g = who.get(key) ?? { need: a.need, read: false, write: false };
    const role = roles[a.role];
    g.read ||= roleAllows(role, READ_SECRET);
    g.write ||= roleAllows(role, WRITE_SECRET);
    who.set(key, g);
  }
  for (const a of v.assignments ?? []) if (!who.has(a.principal)) who.set(a.principal, { need: a.need, read: false, write: false });
  for (const g of who.values()) {
    if (g.need === 'read' &amp;&amp; !g.read) p.push('CANNOT_READ_SECRET');
    if (g.need === 'write' &amp;&amp; !g.write) p.push('CANNOT_WRITE_SECRET');
    if (g.need === 'read' &amp;&amp; g.write) p.push('WRITE_BEYOND_NEED');
    if (g.need === 'none' &amp;&amp; (g.read || g.write)) p.push('READ_BEYOND_NEED');
  }
  if ((v.secrets ?? []).some((s) =&gt; !s.expiresOn)) p.push('SECRET_NO_EXPIRY');
  const names = new Set((v.secrets ?? []).map((s) =&gt; s.name));
  for (const s of v.appSettings ?? []) {
    const m = /^@Microsoft&#92;.KeyVault&#92;(SecretUri=https:&#92;/&#92;/([^/]+)&#92;/secrets&#92;/([^/)]+)(?:&#92;/([^/)]+))?&#92;)$/.exec(s.value ?? '');
    if (!m) {
      if (/(PASSWORD|SECRET|TOKEN|KEY|DATABASE_URL|CONNECTION_STRING)/i.test(s.name) &amp;&amp; !/_FILE$/i.test(s.name)) p.push('PLAIN_SECRET_SETTING');
      continue;
    }
    if (m[3]) p.push('REF_PINNED_VERSION');
    if (m[1].toLowerCase() !== &#96;&#36;{v.name}.vault.azure.net&#96;.toLowerCase()) p.push('REF_WRONG_VAULT');
    else if (!names.has(m[2])) p.push('REF_TO_MISSING_SECRET');
  }
  return [...new Set(p)];
}</code></pre>
<p>The checker on the solution (run for real):</p>
<div class="out">✓ storageProblems: 26/26
✓ sasProblems: 15/15
✓ lifecycleProblems: 14/14
✓ earlyDeleteDays: 3/3
✓ dbProblems: 21/21
✓ vaultProblems: 36/36
Tổng: 115/115</div>
<p>Three design decisions worth remembering. <strong>One:</strong> <code>storageProblems</code> is written in the "only this value passes" direction, so <code>null</code> and missing values fall into error by themselves without thinking about each case. <strong>Two:</strong> <code>lifecycleProblems</code> uses no hard-coded number; it computes the length of each stretch in each tier and asks <code>earlyDeleteDays</code>; that is why deleting on day 10 with no cold tier is <em>not</em> flagged. <strong>Three:</strong> <code>vaultProblems</code> merges a person's permissions from every applicable role (the first loop) <em>and only then</em> compares with <code>need</code>; comparing role by role would wrongly report missing access for a person holding Reader + Secrets User. And one line to notice: after the first loop, people who only hold roles at scopes that do not contain the vault are still added to the table with empty permissions, so their needs are still examined.</p>
<p>Finally, the clean <code>plan.fixed/</code> (through <code>report-plan.mjs</code>, run for real):</p>
<div class="out">Tổng: 0 phát hiện, 0 mã khác nhau</div>
<p>The main changes versus <code>plan/</code>: account name <code>stlabflowprod01</code>, SKU <code>Standard_GRS</code> (keeping Archive), both the public-access and Shared Key flags <code>false</code>, soft delete 14 days, the first SAS changed to a 15-minute user delegation on one blob; the rule <code>tam</code> loses its tier change (delete only), the other two rules use 30 days/90 days and delete after 400 days; the database moves to VNet integration (a delegated /28 subnet, a private DNS zone with the right ending), keeps 14-day backups with geo, a delete lock, and a trial restore into a new name to a moment one hour earlier; the vault gets a shorter name, RBAC, 90-day soft delete, purge protection, every secret has an expiry, and the app settings are unpinned references.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Copy <code>data.mjs</code>, <code>check-data.mjs</code>, <code>roles.json</code> into a new folder and run <code>node check-data.mjs ./data.mjs</code>; note how many tests pass (expect 45/115).</li><li>Fix <code>storageProblems</code> until its group of 26 tests is green, run again and note the new number.</li><li>Fix <code>lifecycleProblems</code>; draw by hand the timeline of the rule <code>anh-cu</code> (Cool on day 7, Archive on day 40, delete on day 100) and note the number of days in each tier.</li><li>Fix <code>vaultProblems</code> until green, then run <code>node report-plan.mjs ./data.mjs plan</code> and count the findings.</li></ol><p><strong>Done when:</strong> <code>node check-data.mjs ./data.mjs</code> prints <code>Tổng: 115/115</code> and <code>report-plan.mjs</code> prints <code>Tổng: 35 phát hiện, 34 mã khác nhau</code> (the program's own Vietnamese words for "Total: 35 findings, 34 distinct codes").</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Data plane</span><span class="v">Where contents (blobs, secrets) are read/written; its permissions are the <code>dataActions</code> of a role</span></div>
<div class="kv"><span class="k">Control plane</span><span class="v">Where resources are created/changed/deleted; its permissions are the <code>actions</code> of a role</span></div>
<div class="kv"><span class="k">User delegation SAS</span><span class="v">A time-limited link signed with an Entra identity, the kind of SAS to prefer</span></div>
<div class="kv"><span class="k">Early deletion fee</span><span class="v">The charge for deleting or changing tier before the Cool/Cold/Archive minimum of 30/90/180 days</span></div>
<div class="kv"><span class="k">Soft delete</span><span class="v">Keeping deleted items for some days so they can be recovered</span></div>
<div class="kv"><span class="k">Purge protection</span><span class="v">Stops anyone from permanently deleting before the deadline; once on, it cannot be switched off</span></div>
<div class="kv"><span class="k">Point-in-time restore (PITR)</span><span class="v">Take a database back to a moment inside the retention window; always into a new server</span></div>
<div class="kv"><span class="k">Restore drill</span><span class="v">A real trial restore to learn that a backup is usable and how long it takes</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The chapter 6 lab turns four lessons into one checker: a machine reads the data and secrets plan and points out errors before you create resources.</li>
<li>Write rules in the "only this value passes" direction so <code>null</code> and missing values become errors by themselves.</li>
<li>Secret access is computed from the <code>dataActions</code> of roles assigned at a scope containing the vault, accumulated across roles; Owner/Contributor cannot read secrets by themselves.</li>
<li>Lifecycle cost comes from the length of each stretch in each tier; surviving a region loss with GZRS blocks Archive, GRS does not.</li>
<li>A backup is only worth something once its restore has been rehearsed: into a new server, inside the 7–35 day window.</li>
<li>A green pipeline means the plan follows the rules, not that the real infrastructure is right; Part B and Azure Policy cover the other half, and every lab ends by deleting the resource group.</li>
</ul>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/storage/common/storage-sas-overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grant limited access with SAS — overview</span><span class="lc-sub">The three kinds of SAS, short expiry and least permissions: the basis of <code>sasProblems</code>.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/storage/blobs/access-tiers-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🗄</span>
  <span class="lc-body"><span class="lc-title">Access tiers for blob data</span><span class="lc-sub">The 30/90/180-day minimums, the early deletion fee and the account types that do not support Archive.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/postgresql/backup-restore/concepts-backup-restore" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Backup and restore in Flexible Server</span><span class="lc-sub">Retention, point-in-time restore into a new server, geo backups.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/key-vault/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Azure Key Vault documentation</span><span class="lc-sub">Entry point for the RBAC guide, soft delete, secret rotation and service limits.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">AWS ↔ Azure service comparison</span><span class="lc-sub">The official table matching S3/RDS/Secrets Manager with Blob/Flexible Server/Key Vault.</span></span>
</a>
<p>After the lab, go to <a href="/courses/azure-devops/learn?lessonSlug=azd-6-6-quiz">lesson 6.6 — Chapter 6 quiz</a>. Chapter 7 teaches how to <em>see</em> these things while they run (Azure Monitor and alerts).</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.5 · Lab và Mốc dự án 6</span>
<h2>Lab 6: để máy đọc kế hoạch lưu trữ, CSDL và Key Vault của LabFlow và bắt lỗi trước khi tạo tài nguyên</h2>
<p class="lead">Lab này gộp bốn bài của chương 6 (Storage và SAS, dự phòng và vòng đời, PostgreSQL Flexible Server, Key Vault) thành một việc giống tuần đầu đi làm: nhận bản nháp "dữ liệu và bí mật của LabFlow nằm ở đâu trên Azure", rồi viết năm hàm kiểm để máy chỉ ra chỗ công khai nhầm, chỗ SAS dài như hợp đồng thuê nhà, chỗ luật vòng đời tự cắn mình, chỗ sao lưu chưa từng khôi phục, chỗ người sai được mở két. Phần A làm trên máy bạn, không cần tài khoản. Phần B dựng một storage account và một Key Vault nhỏ trên tài khoản của bạn, cố ý đặt sai ba chỗ rồi để bộ kiểm bắt. Cuối cùng bạn nộp Mốc dự án 6: thẻ "dữ liệu nào nằm ở đâu và vì sao" cho đề tài của bạn.</p>

<h3>Lộ trình tối thiểu — làm theo thứ tự này, đừng đọc hết trước</h3>
<p>Bài có nhiều tệp, nhưng phần có giá trị nhất là <em>năm hàm [SỬA]</em> trong <code>data.mjs</code>. Đi đường ngắn này, dừng ở mốc nào cũng đã học được thứ đáng học:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chép 3 tệp</span><span class="lz-d"><code>data.mjs</code> (mã khởi đầu), <code>check-data.mjs</code> (phép thử) và <code>roles.json</code>. Thư mục <code>plan/</code> chỉ cần khi chạy <code>report-plan.mjs</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Phần A</span><span class="lz-d">Chạy <code>node check-data.mjs ./data.mjs</code>, sửa từng hàm tới khi xanh 115/115. Đây là lõi của lab.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Phần B, Mốc 6, Phần C</span><span class="lz-d">Chỉ sau khi Phần A xanh: chép các tệp còn lại, kiểm đồ thật, nộp thẻ Mốc 6, rồi để pipeline chấm lại.</span></div>
</div>
<p>Trong mục "Các tệp của lab", tệp nào ghi <strong>[chỉ chép, không cần đọc]</strong> thì cứ chép nguyên văn và chạy. Tệp ghi <strong>[đọc kỹ]</strong> là nơi bạn học.</p>

<h3>Bối cảnh và đề bài</h3>
<p>Một tình huống giả định. Bạn là thực tập sinh DevOps trong nhóm LabFlow (đặt phòng lab, mượn thiết bị, thu số đo cảm biến). Sau bốn tuần, nhóm có thư mục <code>plan/</code> gồm ba tệp: <code>storage.json</code> (storage account, ba link SAS đang định phát, ba luật vòng đời), <code>database.json</code> (PostgreSQL Flexible Server và một buổi diễn tập khôi phục) và <code>vault.json</code> (Key Vault, ai được gán role gì, các bí mật và app setting). Trưởng nhóm nhắn: "Thứ Sáu anh bấm tạo hạ tầng production. Anh không dám bấm với bản nháp này. Em viết giúp anh bộ kiểm: máy đọc bản nháp và nói chỗ nào lộ dữ liệu, chỗ nào mất dữ liệu khi có chuyện, chỗ nào ví tiền chảy. Chiều anh duyệt."</p>
<p>Liên tưởng đời thường: trước khi khai trương kho hàng, người quản lý đi một vòng với bản danh sách. "Cửa sau để ngỏ vì 'cho tiện'." "Phiếu vào kho ghi hạn một năm, ghi cả quyền xoá." "Hàng chuyển sang kho lạnh rồi bị xuất ngay, tính phí lưu kho cả tháng." "Tủ sao lưu có đủ, nhưng chưa ai thử mở ra xem còn đọc được không." "Thực tập sinh có thẻ Quản lý toà nhà nhưng không mở được két, còn nhân viên bán hàng lại có chìa vừa mở vừa đổi mã két." Bạn viết bộ kiểm là đóng vai người cầm danh sách đó, nhưng để máy đi thay.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phần A</span><span class="lz-t">Viết năm hàm kiểm</span><span class="lz-d">Tệp <code>data.mjs</code>: storage account, SAS, luật vòng đời, PostgreSQL (kể cả khôi phục), Key Vault (role, tham chiếu, bí mật).</span></div>
  <div class="lz-step"><span class="lz-k">Phần B</span><span class="lz-t">Kiểm đồ thật</span><span class="lz-d">Dựng storage account + Key Vault trong một resource group riêng, cố ý đặt sai ba chỗ, xuất JSON, để <code>audit-live.mjs</code> bắt.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 6</span><span class="lz-t">Thẻ <code>moc6.yml</code></span><span class="lz-d">Với đề tài của bạn: dữ liệu nào ở Blob, PostgreSQL, Key Vault, vì sao; qua <code>check-moc6.mjs</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Phần C</span><span class="lz-t">Pipeline kiểm lại</span><span class="lz-d">Đẩy lên kho, để Azure Pipelines chạy lại các bộ kiểm, rồi xoá cả resource group.</span></div>
</div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-6-lab-6">Cloud AWS — 6.6 Lab chương 6 + câu hỏi phỏng vấn</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-7-lab-2">2.7 Lab chương 2</a>: bạn đã từng gom một chương dữ liệu (RDS, Secrets Manager, S3) thành lab và biết "bucket công khai", "sao lưu chưa thử khôi phục", "bí mật trong biến môi trường" là những lỗi có thật. Hôm nay bạn làm lại đúng việc đó với đồ của Azure, nên bài không dạy lại khái niệm; nó bắt bạn dùng các quy tắc <em>riêng của Azure</em> ở bốn bài trước.</p></div>

<h3>Bạn mang gì từ bốn bài trước</h3>
<table>
<thead><tr><th>Bài</th><th>Ý cần mang theo</th><th>Dùng ở hàm</th></tr></thead>
<tbody>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-6-1-storage">6.1 Storage và SAS</a></td><td>Tên storage account 3–24 ký tự, chỉ chữ thường và số, duy nhất toàn cầu. Công khai bị chặn bằng hai công tắc (cấp tài khoản và cấp container); nên đặt <em>rõ</em> <code>false</code> thay vì dựa vào mặc định. Tắt Shared Key thì service SAS và account SAS bị từ chối, chỉ user delegation SAS (ký bằng danh tính Entra) còn dùng được. SAS là chiếc vé có giờ: hạn ngắn, quyền nhỏ nhất, một blob, chỉ HTTPS. Tầng Cool/Cold/Archive có mốc tối thiểu 30/90/180 ngày.</td><td><code>storageProblems</code>, <code>sasProblems</code>, <code>earlyDeleteDays</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-6-2-du-phong-files">6.2 Dự phòng và vòng đời</a></td><td>LRS (một datacenter), ZRS (nhiều zone), GRS/GZRS (thêm vùng phụ). Dự phòng cứu hỏng hạ tầng, <em>không</em> cứu xoá nhầm: cần soft delete (giữ 1–365 ngày). Archive không đi cùng ZRS/GZRS/RA-GZRS. Xoá hoặc đổi tầng trước mốc tối thiểu bị tính phí xoá sớm.</td><td><code>storageProblems</code>, <code>lifecycleProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-6-3-database">6.3 PostgreSQL Flexible Server</a></td><td>Sao lưu giữ 7–35 ngày; khôi phục theo thời điểm LUÔN ra server mới; sao lưu geo chỉ chọn lúc tạo. Ba kiểu mạng: public + IP cho phép, VNet integration (subnet uỷ quyền, nhỏ nhất /28, private DNS zone đuôi <code>postgres.database.azure.com</code>), private endpoint. Production: khoá chống xoá và đã diễn tập khôi phục.</td><td><code>dbProblems</code></td></tr>
<tr><td><a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">6.4 Key Vault</a></td><td>Mô hình RBAC; role dữ liệu nhỏ nhất (app = Secrets User, pipeline = Secrets Officer). Owner/Contributor không tự đọc được bí mật vì quyền dữ liệu nằm ở <code>dataActions</code>. Soft delete 7–90 ngày; purge protection bật cho production, không bật cho lab vì không tắt lại được. Tham chiếu <code>@Microsoft.KeyVault(…)</code> không ghim phiên bản thì xoay bí mật tới được app.</td><td><code>vaultProblems</code></td></tr>
</tbody>
</table>
<p>Bảng đối chiếu cả chương trong một dòng mỗi thứ (theo bảng so sánh dịch vụ AWS ↔ Azure chính thức trên Microsoft Learn; "gần giống" chứ không "giống hệt"):</p>
<table>
<thead><tr><th>Việc bạn cần</th><th>AWS (bạn đã học)</th><th>Azure (chương 6)</th><th>Chỗ khác đáng nhớ</th></tr></thead>
<tbody>
<tr><td>Lưu tệp (object)</td><td>S3</td><td>Blob Storage trong storage account</td><td>"Bucket" của Azure là container, nằm trong storage account; quyền điều khiển (control plane) khác quyền đọc dữ liệu (data plane)</td></tr>
<tr><td>URL ký sẵn</td><td>Presigned URL</td><td>SAS (user delegation SAS là loại nên dùng)</td><td>Có ba loại SAS; cách thu hồi khác nhau theo loại</td></tr>
<tr><td>Tầng lạnh và vòng đời</td><td>Lifecycle rule, IA/Glacier</td><td>Lifecycle management policy, Cool/Cold/Archive</td><td>Mốc tối thiểu 30/90/180 ngày và phí xoá sớm</td></tr>
<tr><td>CSDL PostgreSQL managed</td><td>RDS for PostgreSQL</td><td>Azure Database for PostgreSQL – Flexible Server</td><td>Khôi phục theo thời điểm luôn ra server mới; ba kiểu mạng chọn từ đầu</td></tr>
<tr><td>Bí mật, khoá</td><td>Secrets Manager + KMS</td><td>Key Vault</td><td>Quyền dữ liệu là role riêng (Secrets User/Officer); Owner không tự đọc được</td></tr>
</tbody>
</table>

<h3>Ba loại nội dung trong lab này (đọc kỹ để khỏi nhầm)</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Chạy thật ở máy soạn</span><span class="lz-v">Mọi khối <em>output</em> trong bài này: bộ kiểm Node (<code>check-data.mjs</code>, <code>report-plan.mjs</code>, <code>audit-live.mjs</code>, <code>check-moc6.mjs</code>), <code>az … --help</code> của Azure CLI 2.93.0, <code>js-yaml</code>, <code>shellcheck</code>. Máy soạn không đăng nhập Azure.</span></div>
  <div class="lz-layer"><span class="lz-k">Mô phỏng quy tắc</span><span class="lz-v">Năm hàm bạn viết là <em>quy tắc của lab</em> rút từ bài 6.1–6.4, không phải Azure thật: ngưỡng SAS 60 phút là ngưỡng của lab (Azure không đặt giới hạn đó), danh sách action trong <code>roles.json</code> là bản rút gọn, và "production phải có khoá chống xoá" là chính sách của nhóm, không phải luật của Azure.</span></div>
  <div class="lz-layer"><span class="lz-k">Lệnh cho bạn gõ</span><span class="lz-v">Mọi lệnh <code>az …</code> chạm tài khoản (Phần B). Bài không bịa kết quả của chúng; sau mỗi khối lệnh có đoạn "Chưa chạy trong bài — trên máy bạn, cần thấy" tả bằng lời.</span></div>
</div>
<div class="note-ct">Hai thư mục <code>live.sample-truoc/</code> và <code>live.sample-sau/</code> là dữ liệu <em>soạn tay</em> theo hình dạng mà các lệnh <code>az … show</code> của Phần B sẽ cho ra; chương trình đọc chúng là thật, nhưng bản thân dữ liệu không trích từ tài khoản Azure nào. Mọi tên (<code>stlabflow48217</code>, <code>SUB</code>, <code>kv-lf-3fa9c1d2</code>) là giả.</div>

<h3>Yêu cầu (đánh số)</h3>
<ol>
<li><strong><code>storageProblems(account)</code></strong>: tám mã — <code>BAD_ACCOUNT_NAME</code>, <code>PUBLIC_ACCESS_NOT_OFF</code> (chỉ <code>false</code> mới đạt; <code>null</code> hay thiếu đều là lỗi), <code>SHARED_KEY_NOT_OFF</code>, <code>TLS_TOO_OLD</code> (chỉ TLS1_2 trở lên đạt), <code>CONTAINER_PUBLIC</code>, <code>MISSING_TAGS</code> (đủ <code>project</code>, <code>owner</code>, <code>env</code>), <code>REDUNDANCY_TOO_WEAK</code> (so <code>sku</code> với điều cần sống sót: <code>disk</code>, <code>zone</code> hoặc <code>region</code>) và <code>NO_SOFT_DELETE</code> (cần 1–365 ngày).</li>
<li><strong><code>sasProblems(sas, account)</code></strong>: sáu mã — <code>SAS_NOT_USER_DELEGATION</code>, <code>SAS_TOO_LONG</code> (hạn quá <code>SAS_MAX_MINUTES</code>), <code>SAS_TOO_MANY_PERMISSIONS</code> (đọc chỉ <code>r</code>; ghi chỉ <code>c</code>, <code>w</code>), <code>SAS_HTTP_ALLOWED</code>, <code>SAS_SCOPE_TOO_WIDE</code> (chỉ phạm vi <code>blob</code> đạt) và <code>SAS_BLOCKED_BY_SHARED_KEY_OFF</code> (SAS ký bằng key trên tài khoản đã tắt Shared Key).</li>
<li><strong><code>lifecycleProblems(rule, account)</code></strong>: ba mã — <code>DELETE_BEFORE_MIN_RETENTION</code> (xoá trước khi đủ mốc tối thiểu của tầng đang ở), <code>LEAVES_TIER_EARLY</code> (đổi từ Cool sang Archive trước mốc 30 ngày) và <code>ARCHIVE_WITH_ZRS</code>. Cộng với hàm phụ <code>earlyDeleteDays</code> đã viết sẵn đúng.</li>
<li><strong><code>dbProblems(db)</code></strong>: mười hai mã về sao lưu (<code>BACKUP_RETENTION_OUT_OF_RANGE</code>, <code>GEO_BACKUP_OFF</code>), bảo vệ xoá (<code>NO_DELETE_LOCK</code>), mạng (<code>FIREWALL_OPEN_TO_WORLD</code>, <code>PROD_PUBLIC_ONLY</code>, <code>SUBNET_TOO_SMALL</code>, <code>SUBNET_NOT_DELEGATED</code>, <code>DNS_ZONE_SUFFIX_BAD</code>) và khôi phục (<code>NO_RESTORE_DRILL</code>, <code>RESTORE_TARGET_IN_FUTURE</code>, <code>RESTORE_BEFORE_RETENTION</code>, <code>RESTORE_REUSES_NAME</code>).</li>
<li><strong><code>vaultProblems(vault, roles)</code></strong>: mười lăm mã — tên két, mô hình RBAC, soft delete, purge protection, nhật ký kiểm toán, <em>quyền thật</em> của từng người (tính từ <code>dataActions</code> của role gán ở phạm vi chứa két), bí mật không hạn dùng, và ba kiểu lỗi ở app setting (<code>PLAIN_SECRET_SETTING</code>, <code>REF_PINNED_VERSION</code>, <code>REF_WRONG_VAULT</code>/<code>REF_TO_MISSING_SECRET</code>).</li>
<li><strong>Đọc báo cáo và sửa kế hoạch</strong>: chạy <code>report-plan.mjs</code>, xếp các phát hiện theo mức ưu tiên (lộ dữ liệu trước, mất dữ liệu sau, tốn tiền sau nữa, đặt tên cuối), sửa thư mục <code>plan/</code> thành bản <code>plan.fixed/</code> sạch.</li>
</ol>

<h3>Các tệp của lab (chép nguyên văn vào thư mục làm việc)</h3>
<p>Bài này tự đủ: mọi tệp bộ kiểm nằm ngay dưới đây. Cần Node 22 trở lên. Tạo thư mục làm việc (ví dụ <code>lab6/</code>), vào đó chạy <code>npm init -y</code> rồi <code>npm install js-yaml@4</code> (bộ kiểm thẻ Mốc 6 đọc YAML cần gói này; bộ kiểm Phần A thì không). Hai lệnh đó tạo <code>package.json</code> và <code>package-lock.json</code>: <strong>commit cả hai</strong> cùng mã, vì pipeline ở Phần C chạy <code>npm ci</code> và lệnh này chỉ chạy khi có <code>package-lock.json</code>. Máy soạn của bài dùng Node v26.8.1 và <code>js-yaml</code> 4.2.0; Node 22 LTS cũng chạy được. Tạo thư mục con <code>plan/</code> và chép ba tệp đầu vào cùng <code>roles.json</code>:</p>
<p><strong>1. <code>plan/storage.json</code></strong> <strong>[đọc kỹ]</strong> — storage account (dạng kế hoạch), ba link SAS định phát, ba luật vòng đời (số là ngày kể từ lần sửa cuối). <code>null</code> ở <code>allowBlobPublicAccess</code> nghĩa là "chưa quyết, để mặc định":</p>
<pre><code class="language-json">{
  "account": {
    "name": "StLabFlow-Prod",
    "sku": "Standard_LRS",
    "env": "production",
    "tags": { "project": "labflow" },
    "allowBlobPublicAccess": null,
    "allowSharedKeyAccess": true,
    "minTlsVersion": "TLS1_0",
    "blobSoftDeleteDays": 0,
    "survive": "region",
    "containers": [
      { "name": "anh", "publicAccess": "blob" },
      { "name": "bao-cao", "publicAccess": "off" }
    ]
  },
  "sas": [
    { "name": "anh-phong-a1", "type": "account", "need": "read", "scope": "container", "permissions": "racwd", "minutes": 525600, "protocol": "https,http" },
    { "name": "bao-cao-tuan", "type": "userDelegation", "need": "read", "scope": "blob", "permissions": "r", "minutes": 15, "protocol": "https" },
    { "name": "tai-len-bao-cao", "type": "userDelegation", "need": "write", "scope": "blob", "permissions": "cw", "minutes": 30, "protocol": "https" }
  ],
  "lifecycle": [
    { "name": "anh-cu", "prefix": "anh/", "tierToCool": 7, "tierToArchive": 40, "delete": 100 },
    { "name": "tam", "prefix": "tam/", "tierToCool": 5, "delete": 10 },
    { "name": "hop-dong", "prefix": "hopdong/", "tierToCool": 10, "tierToArchive": 25 }
  ]
}</code></pre>
<p><strong>2. <code>plan/database.json</code></strong> <strong>[đọc kỹ]</strong> — PostgreSQL Flexible Server và <em>một yêu cầu</em> khôi phục thử (<code>restoreDrill</code>: giờ yêu cầu, mốc muốn quay về, tên server mới):</p>
<pre><code class="language-json">{
  "name": "labflow-pg",
  "env": "production",
  "backupRetentionDays": 3,
  "geoRedundantBackup": false,
  "requirements": { "geoBackup": true },
  "deleteLock": false,
  "network": {
    "mode": "public",
    "firewall": [ { "name": "tat-ca", "start": "0.0.0.0", "end": "255.255.255.255" } ],
    "privateEndpoint": false
  },
  "restoreDrill": {
    "requestedAt": "2026-12-09T03:00:00Z",
    "targetTime": "2026-12-09T04:00:00Z",
    "newServerName": "labflow-pg"
  }
}</code></pre>
<p><strong>3. <code>plan/vault.json</code></strong> <strong>[đọc kỹ]</strong> — Key Vault (<code>id</code> là phạm vi của két), ai được gán role gì ở phạm vi nào (<code>need</code> là việc người đó <em>cần</em> làm), danh sách bí mật và vài app setting:</p>
<pre><code class="language-json">{
  "name": "kv-labflow-prod-southeastasia",
  "id": "/subscriptions/SUB/resourceGroups/rg-labflow-prod/providers/Microsoft.KeyVault/vaults/kv-labflow-prod-southeastasia",
  "env": "production",
  "enableRbacAuthorization": false,
  "softDeleteRetentionDays": 3,
  "purgeProtection": false,
  "auditLog": false,
  "assignments": [
    { "principal": "labflow-web", "need": "read", "role": "Key Vault Secrets Officer", "scope": "/subscriptions/SUB/resourceGroups/rg-labflow-prod/providers/Microsoft.KeyVault/vaults/kv-labflow-prod-southeastasia" },
    { "principal": "labflow-pipeline", "need": "write", "role": "Key Vault Reader", "scope": "/subscriptions/SUB/resourceGroups/rg-labflow-prod/providers/Microsoft.KeyVault/vaults/kv-labflow-prod-southeastasia" },
    { "principal": "thuc-tap-sinh", "need": "read", "role": "Contributor", "scope": "/subscriptions/SUB/resourceGroups/rg-labflow-prod" },
    { "principal": "labflow-api", "need": "read", "role": "Key Vault Secrets User", "scope": "/subscriptions/SUB/resourceGroups/rg-labflow-prod" }
  ],
  "secrets": [
    { "name": "db-url", "expiresOn": null },
    { "name": "jwt-key", "expiresOn": "2027-03-01" }
  ],
  "appSettings": [
    { "name": "DATABASE_URL", "value": "@Microsoft.KeyVault(SecretUri=https://kv-labflow-prod-southeastasia.vault.azure.net/secrets/db-url/0123456789abcdef0123456789abcdef)" },
    { "name": "JWT_SECRET", "value": "doi-toi-di-123" },
    { "name": "SMTP_PASSWORD", "value": "@Microsoft.KeyVault(SecretUri=https://kv-labflow-dev.vault.azure.net/secrets/smtp-pass)" },
    { "name": "LOG_LEVEL", "value": "info" }
  ]
}</code></pre>
<p><strong>4. <code>roles.json</code></strong> <strong>[đọc kỹ]</strong> — định nghĩa role rút gọn từ bài 6.4 (bản đầy đủ: <code>az role definition list --name "Key Vault Secrets User"</code> trên máy bạn). Hàm <code>roleAllows</code> đã viết sẵn đọc chính tệp này:</p>
<pre><code class="language-json">{
  "Owner": { "actions": ["*"], "notActions": [], "dataActions": [], "notDataActions": [] },
  "Contributor": {
    "actions": ["*"],
    "notActions": [
      "Microsoft.Authorization/*/Delete",
      "Microsoft.Authorization/*/Write",
      "Microsoft.Authorization/elevateAccess/Action"
    ],
    "dataActions": [], "notDataActions": []
  },
  "Reader": { "actions": ["*/read"], "notActions": [], "dataActions": [], "notDataActions": [] },
  "User Access Administrator": {
    "actions": ["Microsoft.Authorization/*", "*/read"], "notActions": [], "dataActions": [], "notDataActions": []
  },
  "Key Vault Contributor": {
    "actions": ["Microsoft.KeyVault/vaults/*"], "notActions": [], "dataActions": [], "notDataActions": []
  },
  "Key Vault Administrator": {
    "actions": [], "notActions": [], "dataActions": ["Microsoft.KeyVault/*"], "notDataActions": []
  },
  "Key Vault Secrets Officer": {
    "actions": [], "notActions": [], "dataActions": ["Microsoft.KeyVault/vaults/secrets/*"], "notDataActions": []
  },
  "Key Vault Secrets User": {
    "actions": [], "notActions": [],
    "dataActions": [
      "Microsoft.KeyVault/vaults/secrets/getSecret/action",
      "Microsoft.KeyVault/vaults/secrets/readMetadata/action"
    ],
    "notDataActions": []
  },
  "Key Vault Reader": {
    "actions": [], "notActions": [],
    "dataActions": [
      "Microsoft.KeyVault/vaults/secrets/readMetadata/action",
      "Microsoft.KeyVault/vaults/keys/readMetadata/action",
      "Microsoft.KeyVault/vaults/certificates/readMetadata/action"
    ],
    "notDataActions": []
  },
  "Key Vault Crypto User": {
    "actions": [], "notActions": [],
    "dataActions": [
      "Microsoft.KeyVault/vaults/keys/read",
      "Microsoft.KeyVault/vaults/keys/wrap/action",
      "Microsoft.KeyVault/vaults/keys/unwrap/action",
      "Microsoft.KeyVault/vaults/keys/encrypt/action",
      "Microsoft.KeyVault/vaults/keys/decrypt/action"
    ],
    "notDataActions": []
  }
}</code></pre>
<p><strong>5. <code>check-data.mjs</code></strong> <strong>[chỉ chép; chỉ đọc tên phép thử khi bị đỏ]</strong> — một trăm mười lăm phép thử về sự thật. Đọc <em>tên</em> phép thử trước khi sửa hàm; mỗi tên là một đặc tả:</p>
<pre><code class="language-javascript">// check-data.mjs &lt;tệp-hàm&gt; — bộ phép thử. Mỗi tên phép thử là một đặc tả.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const file = resolve(process.argv[2] ?? './data.mjs');
const m = await import(pathToFileURL(file).href);
const roles = JSON.parse(readFileSync(new URL('./roles.json', pathToFileURL(file)), 'utf8'));
const tests = [];
const T = (group, name, fn, expect) =&gt; tests.push({ group, name, fn, expect });
const S = (x) =&gt; [...x].sort();

const acct = { name: 'stlabflow01', sku: 'Standard_GRS', env: 'production', tags: { project: 'labflow', owner: 'cuong', env: 'lab' }, allowBlobPublicAccess: false, allowSharedKeyAccess: false, minTlsVersion: 'TLS1_2', blobSoftDeleteDays: 14, survive: 'region', containers: [{ name: 'anh', publicAccess: 'off' }] };
const A = (o) =&gt; () =&gt; m.storageProblems({ ...acct, ...o });
T('storageProblems', 'tài khoản sạch không có mã nào', A({}), []);
T('storageProblems', 'tên có chữ hoa', A({ name: 'StLabFlow' }), ['BAD_ACCOUNT_NAME']);
T('storageProblems', 'tên có gạch ngang', A({ name: 'st-labflow' }), ['BAD_ACCOUNT_NAME']);
T('storageProblems', 'tên dài 25 ký tự', A({ name: 'a'.repeat(25) }), ['BAD_ACCOUNT_NAME']);
T('storageProblems', 'tên dài 2 ký tự', A({ name: 'ab' }), ['BAD_ACCOUNT_NAME']);
T('storageProblems', 'công khai bị bỏ trống (null) vẫn là lỗi', A({ allowBlobPublicAccess: null }), ['PUBLIC_ACCESS_NOT_OFF']);
T('storageProblems', 'công khai không khai báo vẫn là lỗi', A({ allowBlobPublicAccess: undefined }), ['PUBLIC_ACCESS_NOT_OFF']);
T('storageProblems', 'shared key bật', A({ allowSharedKeyAccess: true }), ['SHARED_KEY_NOT_OFF']);
T('storageProblems', 'shared key bỏ trống', A({ allowSharedKeyAccess: null }), ['SHARED_KEY_NOT_OFF']);
T('storageProblems', 'TLS1_0', A({ minTlsVersion: 'TLS1_0' }), ['TLS_TOO_OLD']);
T('storageProblems', 'TLS1_1', A({ minTlsVersion: 'TLS1_1' }), ['TLS_TOO_OLD']);
T('storageProblems', 'TLS không khai báo', A({ minTlsVersion: undefined }), ['TLS_TOO_OLD']);
T('storageProblems', 'TLS1_3 chấp nhận', A({ minTlsVersion: 'TLS1_3' }), []);
T('storageProblems', 'container mức blob là công khai', A({ containers: [{ name: 'x', publicAccess: 'blob' }] }), ['CONTAINER_PUBLIC']);
T('storageProblems', 'container mức container là công khai', A({ containers: [{ name: 'x', publicAccess: 'container' }] }), ['CONTAINER_PUBLIC']);
T('storageProblems', 'thiếu tag owner', A({ tags: { project: 'labflow', env: 'lab' } }), ['MISSING_TAGS']);
T('storageProblems', 'tag rỗng cũng là thiếu', A({ tags: { project: 'labflow', owner: ' ', env: 'lab' } }), ['MISSING_TAGS']);
T('storageProblems', 'cần sống sót mất vùng mà chỉ LRS', A({ sku: 'Standard_LRS' }), ['REDUNDANCY_TOO_WEAK']);
T('storageProblems', 'cần sống sót mất vùng mà chỉ ZRS', A({ sku: 'Standard_ZRS' }), ['REDUNDANCY_TOO_WEAK']);
T('storageProblems', 'RA-GZRS đủ cho mất vùng', A({ sku: 'Standard_RAGZRS' }), []);
T('storageProblems', 'cần sống sót mất zone mà chỉ LRS', A({ sku: 'Standard_LRS', survive: 'zone' }), ['REDUNDANCY_TOO_WEAK']);
T('storageProblems', 'cần sống sót mất zone: ZRS đủ', A({ sku: 'Standard_ZRS', survive: 'zone' }), []);
T('storageProblems', 'cần sống sót mất zone mà chỉ GRS', A({ sku: 'Standard_GRS', survive: 'zone' }), ['REDUNDANCY_TOO_WEAK']);
T('storageProblems', 'chỉ cần chịu hỏng ổ: LRS đủ', A({ sku: 'Standard_LRS', survive: 'disk' }), []);
T('storageProblems', 'soft delete 0 ngày', A({ blobSoftDeleteDays: 0 }), ['NO_SOFT_DELETE']);
T('storageProblems', 'soft delete 366 ngày', A({ blobSoftDeleteDays: 366 }), ['NO_SOFT_DELETE']);

const sas = { name: 'x', type: 'userDelegation', need: 'read', scope: 'blob', permissions: 'r', minutes: 15, protocol: 'https' };
const Sa = (o, a = acct) =&gt; () =&gt; m.sasProblems({ ...sas, ...o }, a);
T('sasProblems', 'SAS sạch', Sa({}), []);
T('sasProblems', 'SAS ký bằng account key', Sa({ type: 'account' }, { ...acct, allowSharedKeyAccess: true }), ['SAS_NOT_USER_DELEGATION']);
T('sasProblems', 'service SAS cũng không phải user delegation', Sa({ type: 'service' }, { ...acct, allowSharedKeyAccess: true }), ['SAS_NOT_USER_DELEGATION']);
T('sasProblems', 'hạn 61 phút', Sa({ minutes: 61 }), ['SAS_TOO_LONG']);
T('sasProblems', 'hạn đúng 60 phút thì được', Sa({ minutes: 60 }), []);
T('sasProblems', 'hạn 0 hoặc âm là vô nghĩa', Sa({ minutes: 0 }), ['SAS_TOO_LONG']);
T('sasProblems', 'đọc mà xin quyền ghi', Sa({ permissions: 'rw' }), ['SAS_TOO_MANY_PERMISSIONS']);
T('sasProblems', 'cần ghi: cw được', Sa({ need: 'write', permissions: 'cw' }), []);
T('sasProblems', 'cần ghi mà có quyền xoá', Sa({ need: 'write', permissions: 'cwd' }), ['SAS_TOO_MANY_PERMISSIONS']);
T('sasProblems', 'quyền rỗng', Sa({ permissions: '' }), ['SAS_TOO_MANY_PERMISSIONS']);
T('sasProblems', 'cho phép cả HTTP', Sa({ protocol: 'https,http' }), ['SAS_HTTP_ALLOWED']);
T('sasProblems', 'phạm vi container khi chỉ chia sẻ một tệp', Sa({ scope: 'container' }), ['SAS_SCOPE_TOO_WIDE']);
T('sasProblems', 'account SAS khi đã tắt shared key', Sa({ type: 'account' }), ['SAS_NOT_USER_DELEGATION', 'SAS_BLOCKED_BY_SHARED_KEY_OFF']);
T('sasProblems', 'account SAS khi shared key còn bật: chỉ lỗi loại', Sa({ type: 'account' }, { ...acct, allowSharedKeyAccess: true }), ['SAS_NOT_USER_DELEGATION']);
T('sasProblems', 'ba lỗi cùng lúc', Sa({ minutes: 600, protocol: 'http', scope: 'account' }), ['SAS_TOO_LONG', 'SAS_HTTP_ALLOWED', 'SAS_SCOPE_TOO_WIDE']);

const L = (r, a = acct) =&gt; () =&gt; m.lifecycleProblems(r, a);
T('lifecycleProblems', 'luật chỉ chuyển Cool, không xoá', L({ tierToCool: 30 }), []);
T('lifecycleProblems', 'Cool ngày 7 rồi xoá ngày 20: ở Cool 13 ngày', L({ tierToCool: 7, delete: 20 }), ['DELETE_BEFORE_MIN_RETENTION']);
T('lifecycleProblems', 'Cool ngày 7 rồi xoá ngày 37: đúng 30 ngày thì được', L({ tierToCool: 7, delete: 37 }), []);
T('lifecycleProblems', 'xoá thẳng ngày 10 không qua tầng lạnh', L({ delete: 10 }), []);
T('lifecycleProblems', 'Cool 10 rồi Archive 25: rời Cool sau 15 ngày', L({ tierToCool: 10, tierToArchive: 25 }), ['LEAVES_TIER_EARLY']);
T('lifecycleProblems', 'Cool 10, Archive 40, không xoá: đủ 30 ngày', L({ tierToCool: 10, tierToArchive: 40 }), []);
T('lifecycleProblems', 'Archive ngày 40 rồi xoá ngày 100: ở Archive 60 ngày', L({ tierToArchive: 40, delete: 100 }), ['DELETE_BEFORE_MIN_RETENTION']);
T('lifecycleProblems', 'Archive ngày 40 rồi xoá ngày 220: đúng 180 ngày', L({ tierToArchive: 40, delete: 220 }), []);
T('lifecycleProblems', 'Cool 7, Archive 40, xoá 100: chỉ lỗi ở Archive', L({ tierToCool: 7, tierToArchive: 40, delete: 100 }), ['DELETE_BEFORE_MIN_RETENTION']);
T('lifecycleProblems', 'có Archive mà tài khoản ZRS', L({ tierToArchive: 400 }, { ...acct, sku: 'Standard_ZRS' }), ['ARCHIVE_WITH_ZRS']);
T('lifecycleProblems', 'có Archive mà tài khoản GZRS', L({ tierToArchive: 400 }, { ...acct, sku: 'Standard_GZRS' }), ['ARCHIVE_WITH_ZRS']);
T('lifecycleProblems', 'có Archive mà tài khoản RA-GZRS', L({ tierToArchive: 400 }, { ...acct, sku: 'Standard_RAGZRS' }), ['ARCHIVE_WITH_ZRS']);
T('lifecycleProblems', 'có Archive trên GRS thì được', L({ tierToArchive: 400 }, { ...acct, sku: 'Standard_GRS' }), []);
T('lifecycleProblems', 'ZRS mà không dùng Archive thì được', L({ tierToCool: 40 }, { ...acct, sku: 'Standard_ZRS' }), []);

T('earlyDeleteDays', 'Archive 45 ngày còn thiếu 135 ngày', () =&gt; [m.earlyDeleteDays('archive', 45)], [135]);
T('earlyDeleteDays', 'Cool 30 ngày không thiếu', () =&gt; [m.earlyDeleteDays('cool', 30)], [0]);
T('earlyDeleteDays', 'Cold 100 ngày không thiếu (không âm)', () =&gt; [m.earlyDeleteDays('cold', 100)], [0]);

const db = { name: 'labflow-pg', env: 'production', backupRetentionDays: 14, geoRedundantBackup: true, requirements: { geoBackup: true }, deleteLock: true, network: { mode: 'vnet', subnetPrefixLength: 28, delegation: 'Microsoft.DBforPostgreSQL/flexibleServers', privateDnsZone: 'labflow.private.postgres.database.azure.com', firewall: [] }, restoreDrill: { requestedAt: '2026-12-09T03:00:00Z', targetTime: '2026-12-09T01:00:00Z', newServerName: 'labflow-pg-drill' } };
const D = (o) =&gt; () =&gt; m.dbProblems({ ...db, ...o });
const N = (o) =&gt; D({ network: { ...db.network, ...o } });
T('dbProblems', 'kế hoạch sạch', D({}), []);
T('dbProblems', 'giữ sao lưu 3 ngày', D({ backupRetentionDays: 3 }), ['BACKUP_RETENTION_OUT_OF_RANGE']);
T('dbProblems', 'giữ sao lưu 36 ngày', D({ backupRetentionDays: 36 }), ['BACKUP_RETENTION_OUT_OF_RANGE']);
T('dbProblems', 'giữ sao lưu đúng 7 và 35 đều được', () =&gt; [m.dbProblems({ ...db, backupRetentionDays: 7 }).length, m.dbProblems({ ...db, backupRetentionDays: 35 }).length], [0, 0]);
T('dbProblems', 'cần sao lưu geo mà chưa bật', D({ geoRedundantBackup: false }), ['GEO_BACKUP_OFF']);
T('dbProblems', 'không cần geo thì không bắt lỗi', D({ geoRedundantBackup: false, requirements: { geoBackup: false } }), []);
T('dbProblems', 'production chưa khoá chống xoá', D({ deleteLock: false }), ['NO_DELETE_LOCK']);
T('dbProblems', 'lab không cần khoá chống xoá', D({ env: 'lab', deleteLock: false }), []);
T('dbProblems', 'luật tường lửa mở cả thế giới', N({ mode: 'public', privateEndpoint: true, firewall: [{ name: 'a', start: '0.0.0.0', end: '255.255.255.255' }] }), ['FIREWALL_OPEN_TO_WORLD']);
T('dbProblems', 'luật chỉ một IP: không phải mở thế giới', N({ mode: 'public', privateEndpoint: true, firewall: [{ name: 'a', start: '203.0.113.7', end: '203.0.113.7' }] }), []);
T('dbProblems', 'luật bắt đầu từ 0.0.0.0 nhưng hẹp: không phải mở thế giới', N({ mode: 'public', privateEndpoint: true, firewall: [{ name: 'a', start: '0.0.0.0', end: '0.0.0.0' }] }), []);
T('dbProblems', 'production chỉ có đường public', N({ mode: 'public', privateEndpoint: false, firewall: [] }), ['PROD_PUBLIC_ONLY']);
T('dbProblems', 'public + private endpoint thì được', N({ mode: 'public', privateEndpoint: true, firewall: [] }), []);
T('dbProblems', 'subnet /29 nhỏ hơn /28', N({ subnetPrefixLength: 29 }), ['SUBNET_TOO_SMALL']);
T('dbProblems', 'subnet /24 lớn hơn /28 là được', N({ subnetPrefixLength: 24 }), []);
T('dbProblems', 'subnet chưa uỷ quyền', N({ delegation: undefined }), ['SUBNET_NOT_DELEGATED']);
T('dbProblems', 'private DNS zone sai đuôi', N({ privateDnsZone: 'labflow.example.com' }), ['DNS_ZONE_SUFFIX_BAD']);
T('dbProblems', 'production không có buổi diễn tập khôi phục', D({ restoreDrill: undefined }), ['NO_RESTORE_DRILL']);
T('dbProblems', 'khôi phục về mốc ở tương lai', D({ restoreDrill: { ...db.restoreDrill, targetTime: '2026-12-09T04:00:00Z' } }), ['RESTORE_TARGET_IN_FUTURE']);
T('dbProblems', 'khôi phục về mốc cũ hơn thời gian giữ (14 ngày)', D({ restoreDrill: { ...db.restoreDrill, targetTime: '2026-11-20T00:00:00Z' } }), ['RESTORE_BEFORE_RETENTION']);
T('dbProblems', 'khôi phục ra cùng tên server (luôn là server mới)', D({ restoreDrill: { ...db.restoreDrill, newServerName: 'labflow-pg' } }), ['RESTORE_REUSES_NAME']);

const kv = { name: 'kv-labflow-prod', id: '/subscriptions/S/resourceGroups/rg/providers/Microsoft.KeyVault/vaults/kv-labflow-prod', env: 'production', enableRbacAuthorization: true, softDeleteRetentionDays: 90, purgeProtection: true, auditLog: true, assignments: [], secrets: [{ name: 'db-url', expiresOn: '2027-01-01' }], appSettings: [] };
const VID = kv.id, RG = '/subscriptions/S/resourceGroups/rg', SUB = '/subscriptions/S';
const V = (o) =&gt; () =&gt; m.vaultProblems({ ...kv, ...o }, roles);
const AS = (principal, need, role, scope = VID) =&gt; ({ principal, need, role, scope });
T('vaultProblems', 'két sạch', V({}), []);
T('vaultProblems', 'tên có hai gạch ngang liền', V({ name: 'kv--labflow' }), ['BAD_VAULT_NAME']);
T('vaultProblems', 'tên dài 25 ký tự', V({ name: 'k' + 'v'.repeat(24) }), ['BAD_VAULT_NAME']);
T('vaultProblems', 'tên bắt đầu bằng số', V({ name: '1kv-labflow' }), ['BAD_VAULT_NAME']);
T('vaultProblems', 'tên kết thúc bằng gạch ngang', V({ name: 'kv-labflow-' }), ['BAD_VAULT_NAME']);
T('vaultProblems', 'tên ngắn 2 ký tự', V({ name: 'kv' }), ['BAD_VAULT_NAME']);
T('vaultProblems', 'tắt RBAC (còn access policy)', V({ enableRbacAuthorization: false }), ['RBAC_MODEL_OFF']);
T('vaultProblems', 'giữ xoá mềm 3 ngày', V({ softDeleteRetentionDays: 3 }), ['SOFT_DELETE_RETENTION_BAD']);
T('vaultProblems', 'giữ xoá mềm 91 ngày', V({ softDeleteRetentionDays: 91 }), ['SOFT_DELETE_RETENTION_BAD']);
T('vaultProblems', 'production thiếu purge protection', V({ purgeProtection: false }), ['PROD_NO_PURGE_PROTECTION']);
T('vaultProblems', 'lab mà bật purge protection (không tắt lại được)', V({ env: 'lab', purgeProtection: true }), ['LAB_PURGE_PROTECTION_ON']);
T('vaultProblems', 'không bật nhật ký kiểm toán', V({ auditLog: false }), ['NO_AUDIT_LOG']);
T('vaultProblems', 'app đọc bằng Secrets User: đúng', V({ assignments: [AS('app', 'read', 'Key Vault Secrets User')] }), []);
T('vaultProblems', 'app có Secrets Officer: thừa quyền ghi', V({ assignments: [AS('app', 'read', 'Key Vault Secrets Officer')] }), ['WRITE_BEYOND_NEED']);
T('vaultProblems', 'app có Key Vault Administrator: thừa quyền ghi', V({ assignments: [AS('app', 'read', 'Key Vault Administrator')] }), ['WRITE_BEYOND_NEED']);
T('vaultProblems', 'Owner trên vault không đọc được bí mật', V({ assignments: [AS('app', 'read', 'Owner')] }), ['CANNOT_READ_SECRET']);
T('vaultProblems', 'Contributor không đọc được bí mật', V({ assignments: [AS('app', 'read', 'Contributor')] }), ['CANNOT_READ_SECRET']);
T('vaultProblems', 'Key Vault Reader chỉ đọc metadata', V({ assignments: [AS('app', 'read', 'Key Vault Reader')] }), ['CANNOT_READ_SECRET']);
T('vaultProblems', 'Secrets User gán ở resource group kế thừa xuống vault', V({ assignments: [AS('app', 'read', 'Key Vault Secrets User', RG)] }), []);
T('vaultProblems', 'Secrets User gán ở subscription kế thừa xuống vault', V({ assignments: [AS('app', 'read', 'Key Vault Secrets User', SUB)] }), []);
T('vaultProblems', 'Secrets User gán ở vault khác không tính', V({ assignments: [AS('app', 'read', 'Key Vault Secrets User', VID + '-2')] }), ['CANNOT_READ_SECRET']);
T('vaultProblems', 'gán ở RG khác không tính', V({ assignments: [AS('app', 'read', 'Key Vault Secrets User', RG + '-khac')] }), ['CANNOT_READ_SECRET']);
T('vaultProblems', 'scope viết hoa thường khác nhau vẫn khớp', V({ assignments: [AS('app', 'read', 'Key Vault Secrets User', RG.toUpperCase())] }), []);
T('vaultProblems', 'pipeline cần ghi: Secrets Officer đúng', V({ assignments: [AS('pipe', 'write', 'Key Vault Secrets Officer')] }), []);
T('vaultProblems', 'pipeline chỉ có Secrets User: không ghi được', V({ assignments: [AS('pipe', 'write', 'Key Vault Secrets User')] }), ['CANNOT_WRITE_SECRET']);
T('vaultProblems', 'người không cần bí mật mà có Secrets User', V({ assignments: [AS('ai-do', 'none', 'Key Vault Secrets User')] }), ['READ_BEYOND_NEED']);
T('vaultProblems', 'hai role cộng dồn: Reader + Secrets User đọc được', V({ assignments: [AS('app', 'read', 'Key Vault Reader'), AS('app', 'read', 'Key Vault Secrets User')] }), []);
T('vaultProblems', 'bí mật không có hạn dùng', V({ secrets: [{ name: 'db-url', expiresOn: null }] }), ['SECRET_NO_EXPIRY']);
const ref = (s, h = 'kv-labflow-prod.vault.azure.net') =&gt; &#96;@Microsoft.KeyVault(SecretUri=https://&#36;{h}/secrets/&#36;{s})&#96;;
T('vaultProblems', 'tham chiếu không ghim phiên bản: đúng', V({ appSettings: [{ name: 'DATABASE_URL', value: ref('db-url') }] }), []);
T('vaultProblems', 'tham chiếu ghim phiên bản', V({ appSettings: [{ name: 'DATABASE_URL', value: ref('db-url/0123456789abcdef0123456789abcdef') }] }), ['REF_PINNED_VERSION']);
T('vaultProblems', 'tham chiếu tới két khác', V({ appSettings: [{ name: 'DATABASE_URL', value: ref('db-url', 'kv-labflow-dev.vault.azure.net') }] }), ['REF_WRONG_VAULT']);
T('vaultProblems', 'tham chiếu bí mật không tồn tại', V({ appSettings: [{ name: 'SMTP_PASSWORD', value: ref('smtp-pass') }] }), ['REF_TO_MISSING_SECRET']);
T('vaultProblems', 'mật khẩu viết thẳng vào app setting', V({ appSettings: [{ name: 'SMTP_PASSWORD', value: 'hunter2' }] }), ['PLAIN_SECRET_SETTING']);
T('vaultProblems', 'DATABASE_URL viết thẳng', V({ appSettings: [{ name: 'DATABASE_URL', value: 'postgresql://u:p@h/d' }] }), ['PLAIN_SECRET_SETTING']);
T('vaultProblems', 'tên kết thúc _FILE là đường dẫn, không phải bí mật', V({ appSettings: [{ name: 'JWT_SECRET_FILE', value: '/run/secrets/jwt' }] }), []);
T('vaultProblems', 'LOG_LEVEL không phải bí mật', V({ appSettings: [{ name: 'LOG_LEVEL', value: 'info' }] }), []);

const groups = new Map();
for (const t of tests) {
  let got, err = null;
  try { got = t.fn(); } catch (e) { err = e; }
  const ok = !err &amp;&amp; JSON.stringify(S(got)) === JSON.stringify(S(t.expect));
  const g = groups.get(t.group) ?? { pass: 0, total: 0, bad: [] };
  g.total++; if (ok) g.pass++; else g.bad.push(&#96;&#36;{t.name} → &#36;{err ? 'LỖI ' + err.message : JSON.stringify(got)} (cần &#36;{JSON.stringify(t.expect)})&#96;);
  groups.set(t.group, g);
}
let pass = 0;
for (const [name, g] of groups) {
  console.log(&#96;&#36;{g.pass === g.total ? '✓' : '✗'} &#36;{name}: &#36;{g.pass}/&#36;{g.total}&#96;);
  for (const b of g.bad.slice(0, 3)) console.log(&#96;    ✗ &#36;{b}&#96;);
  if (g.bad.length &gt; 3) console.log(&#96;    … và &#36;{g.bad.length - 3} phép thử sai nữa&#96;);
  pass += g.pass;
}
console.log(&#96;Tổng: &#36;{pass}/&#36;{tests.length}&#96;);
process.exit(pass === tests.length ? 0 : 1);</code></pre>
<p><strong>6. <code>report-plan.mjs</code></strong> <strong>[chỉ chép, không cần đọc]</strong> — in mọi phát hiện của một thư mục kế hoạch (tham số 1: tệp hàm; tham số 2: thư mục, mặc định <code>plan</code>); thoát với mã 1 nếu còn phát hiện:</p>
<pre><code class="language-javascript">// report-plan.mjs &lt;tệp-hàm&gt; [thư-mục-kế-hoạch=plan] — in mọi phát hiện; thoát mã 1 nếu còn phát hiện.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const [, , fn = './data.mjs', dir = 'plan'] = process.argv;
const m = await import(pathToFileURL(resolve(fn)).href);
const j = (f) =&gt; JSON.parse(readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8'));
const roles = JSON.parse(readFileSync(new URL('./roles.json', pathToFileURL(resolve(fn))), 'utf8'));
const st = j('storage.json'), db = j('database.json'), kv = j('vault.json');
const rows = [];
const add = (area, who, codes) =&gt; codes.forEach((c) =&gt; rows.push([area, who, c]));
add('storage', st.account.name, m.storageProblems(st.account));
st.sas.forEach((s) =&gt; add('sas', s.name, m.sasProblems(s, st.account)));
st.lifecycle.forEach((r) =&gt; add('lifecycle', r.name, m.lifecycleProblems(r, st.account)));
add('database', db.name, m.dbProblems(db));
add('vault', kv.name, m.vaultProblems(kv, roles));
for (const [a, w, c] of rows) console.log(&#96;&#36;{a.padEnd(9)} &#36;{w.padEnd(32)} &#36;{c}&#96;);
const codes = new Set(rows.map((r) =&gt; r[2]));
console.log(&#96;Tổng: &#36;{rows.length} phát hiện, &#36;{codes.size} mã khác nhau&#96;);
process.exit(rows.length ? 1 : 0);</code></pre>
<p><strong>7. <code>audit-live.mjs</code></strong> <strong>[chỉ chép, không cần đọc; dùng ở Phần B]</strong> — đọc JSON thô của <code>az</code>, ánh xạ về dạng kế hoạch, dùng lại hàm của bạn:</p>
<pre><code class="language-javascript">// audit-live.mjs [thư-mục=live] [tệp-hàm=./data.mjs] — đọc JSON thô của az, ánh xạ về dạng kế hoạch, dùng lại hàm của bạn.
import { readFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const [, , dir = 'live', fn = './data.mjs'] = process.argv;
const m = await import(pathToFileURL(resolve(fn)).href);
const j = (f) =&gt; JSON.parse(readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8'));
const rows = [];
const add = (what, codes) =&gt; codes.forEach((c) =&gt; rows.push(&#96;&#36;{what.padEnd(8)} &#36;{c}&#96;));
// --- lớp ánh xạ (dễ vỡ nhất): tên trường theo JSON của az; nếu bản az của bạn khác, sửa MƯỜI dòng này ---
if (existsSync(&#96;&#36;{dir}/storage.raw.json&#96;)) {
  const s = j('storage.raw.json');
  const b = existsSync(&#96;&#36;{dir}/blobsvc.raw.json&#96;) ? j('blobsvc.raw.json') : {};
  const sd = b.deleteRetentionPolicy ?? {};
  add('storage', m.storageProblems({
    name: s.name, sku: s.sku?.name, tags: s.tags ?? {},
    allowBlobPublicAccess: s.allowBlobPublicAccess, allowSharedKeyAccess: s.allowSharedKeyAccess,
    minTlsVersion: s.minimumTlsVersion,
    blobSoftDeleteDays: sd.enabled ? sd.days : 0,
    survive: process.env.SURVIVE ?? 'disk', containers: [],
  }));
}
if (existsSync(&#96;&#36;{dir}/vault.raw.json&#96;)) {
  const k = j('vault.raw.json'), p = k.properties ?? {};
  const roles = JSON.parse(readFileSync(new URL('./roles.json', pathToFileURL(resolve(fn))), 'utf8'));
  add('vault', m.vaultProblems({
    name: k.name, id: '', env: k.tags?.env,
    enableRbacAuthorization: p.enableRbacAuthorization,
    softDeleteRetentionDays: p.softDeleteRetentionInDays,
    purgeProtection: p.enablePurgeProtection === true,
    auditLog: true, assignments: [], secrets: [], appSettings: [],
  }, roles).filter((c) =&gt; c !== 'NO_AUDIT_LOG'));
}
// --- hết lớp ánh xạ ---
if (!rows.length) console.log('sạch: không phát hiện nào');
else { rows.forEach((r) =&gt; console.log(r)); console.log(&#96;&#36;{rows.length} phát hiện&#96;); }
process.exit(rows.length ? 1 : 0);</code></pre>
<p><strong>8. <code>check-moc6.mjs</code></strong> <strong>[chỉ chép, không cần đọc; dùng ở Mốc 6]</strong> — kiểm thẻ Mốc 6, cùng thẻ trống <code>moc6.yml</code> để bạn điền:</p>
<pre><code class="language-javascript">// check-moc6.mjs &lt;thẻ.yml&gt; [tệp-hàm=./data.mjs] — kiểm thẻ Mốc 6.
import { readFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import yaml from 'js-yaml';
const [, , cardFile = 'moc6.yml', fn = './data.mjs'] = process.argv;
const m = await import(pathToFileURL(resolve(fn)).href);
const roles = JSON.parse(readFileSync(new URL('./roles.json', pathToFileURL(resolve(fn))), 'utf8'));
const c = yaml.load(readFileSync(cardFile, 'utf8')) ?? {};
const bad = [];
const str = (x) =&gt; (typeof x === 'string' ? x.trim() : '');
if (!str(c.topic)) bad.push('topic: chưa điền tên đề tài');
if (!/^rg-[a-z0-9-]+$/.test(str(c.resourceGroup))) bad.push('resourceGroup: phải dạng rg-… (chữ thường, số, gạch ngang)');
for (const k of ['owner', 'env', 'cost']) if (!str(c.tags?.[k])) bad.push(&#96;tags.&#36;{k}: thiếu&#96;);
const items = Array.isArray(c.dataMap) ? c.dataMap : [];
if (items.length &lt; 3) bad.push(&#96;dataMap: cần ít nhất 3 loại dữ liệu (có &#36;{items.length})&#96;);
items.forEach((x, i) =&gt; {
  if (!['blob', 'postgres', 'keyvault', 'khac'].includes(x.where)) bad.push(&#96;dataMap[&#36;{i}].where: phải là blob | postgres | keyvault | khac&#96;);
  if (str(x.why).length &lt; 20) bad.push(&#96;dataMap[&#36;{i}].why: ít nhất 20 ký tự, nêu lý do cụ thể&#96;);
  if (/(mật khẩu|bí mật|khoá ký|chuỗi kết nối|token)/i.test(str(x.what)) &amp;&amp; x.where !== 'keyvault') bad.push(&#96;dataMap[&#36;{i}]: "&#36;{str(x.what)}" là bí mật nên phải ở keyvault&#96;);
});
for (const w of ['blob', 'postgres', 'keyvault']) if (!items.some((x) =&gt; x.where === w)) bad.push(&#96;dataMap: chưa có loại dữ liệu nào đặt ở &#36;{w}&#96;);
if (str(c.whenVpsIsEnough).length &lt; 60) bad.push('whenVpsIsEnough: ít nhất 60 ký tự, nói khi nào một VPS + script vẫn đủ');
const expect = &#96;az group delete --name &#36;{str(c.resourceGroup)}&#96;;
if (!str(c.resourceGroup) || !str(c.cleanup).startsWith(expect) || !/--yes/.test(c.cleanup)) bad.push(&#96;cleanup: phải bắt đầu bằng "&#36;{expect}" và có --yes&#96;);
const dir = str(c.planDir);
if (!dir || !existsSync(&#96;&#36;{dir}/storage.json&#96;)) bad.push(&#96;planDir: không thấy &#36;{dir || '(trống)'}/storage.json&#96;);
else {
  const j = (f) =&gt; JSON.parse(readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8'));
  const st = j('storage.json'), db = j('database.json'), kv = j('vault.json');
  const found = [
    ...m.storageProblems(st.account).map((x) =&gt; &#96;storage &#36;{x}&#96;),
    ...st.sas.flatMap((s) =&gt; m.sasProblems(s, st.account).map((x) =&gt; &#96;sas &#36;{s.name} &#36;{x}&#96;)),
    ...st.lifecycle.flatMap((r) =&gt; m.lifecycleProblems(r, st.account).map((x) =&gt; &#96;lifecycle &#36;{r.name} &#36;{x}&#96;)),
    ...m.dbProblems(db).map((x) =&gt; &#96;database &#36;{x}&#96;),
    ...m.vaultProblems(kv, roles).map((x) =&gt; &#96;vault &#36;{x}&#96;),
  ];
  if (found.length) bad.push(&#96;planDir &#36;{dir}: còn &#36;{found.length} phát hiện (&#36;{found.slice(0, 3).join('; ')}&#36;{found.length &gt; 3 ? '; …' : ''})&#96;);
}
if (bad.length) { for (const b of bad) console.log('✗ ' + b); console.log(&#96;CHƯA ĐẠT: &#36;{bad.length} lỗi&#96;); process.exit(1); }
console.log('ĐẠT: thẻ Mốc 6 hợp lệ');</code></pre>
<pre><code class="language-yaml">topic: ""
resourceGroup: ""
tags:
  owner: ""
  env: ""
  cost: ""
planDir: moc6-plan
dataMap:
  - what: ""
    where: ""      # blob | postgres | keyvault | khac
    why: ""
  - what: ""
    where: ""
    why: ""
  - what: ""
    where: ""
    why: ""
whenVpsIsEnough: ""
cleanup: ""</code></pre>

<h3>Mã khởi đầu — chạy để thấy nó sai ở đâu</h3>
<p>Đây là <code>data.mjs</code>. Hằng số và hàm phụ ở đầu (<code>MIN_DAYS</code>, <code>earlyDeleteDays</code>, <code>roleAllows</code>, <code>covers</code>) viết đúng sẵn, đừng sửa. Năm khối đánh dấu <code>[SỬA]</code> cố ý sai; mỗi khối sai một kiểu quen thuộc.</p>
<pre><code class="language-javascript">// data.mjs — MÃ KHỞI ĐẦU. Năm khối [SỬA] cố ý sai; hằng số và hàm phụ đã đúng, đừng sửa.
export const MIN_DAYS = { hot: 0, cool: 30, cold: 90, archive: 180 };
export const SAS_MAX_MINUTES = 60; // ngưỡng của LAB, không phải giới hạn của Azure
export const READ_SECRET = 'Microsoft.KeyVault/vaults/secrets/getSecret/action';
export const WRITE_SECRET = 'Microsoft.KeyVault/vaults/secrets/setSecret/action';

export function earlyDeleteDays(tier, ageDays) {
  return Math.max(0, (MIN_DAYS[tier] ?? 0) - ageDays);
}
const toNum = (ip) =&gt; ip.split('.').reduce((n, x) =&gt; n * 256 + Number(x), 0);
const rx = (pat) =&gt; new RegExp('^' + pat.split('*').map((x) =&gt; x.replace(/[.+?^&#36;{}()|[&#92;]&#92;&#92;/]/g, '&#92;&#92;$&amp;')).join('.*') + '$', 'i');
export function roleAllows(role, action) {
  if (!role) return false;
  const yes = (role.dataActions ?? []).some((x) =&gt; rx(x).test(action));
  const no = (role.notDataActions ?? []).some((x) =&gt; rx(x).test(action));
  return yes &amp;&amp; !no;
}
export const covers = (scope, id) =&gt; {
  const s = scope.toLowerCase(), v = id.toLowerCase();
  return v === s || v.startsWith(s + '/');
};

// [SỬA 1] storageProblems(account): tám mã
//   BAD_ACCOUNT_NAME PUBLIC_ACCESS_NOT_OFF SHARED_KEY_NOT_OFF TLS_TOO_OLD
//   CONTAINER_PUBLIC MISSING_TAGS REDUNDANCY_TOO_WEAK NO_SOFT_DELETE
export function storageProblems(a) {
  const p = [];
  if ((a.name ?? '').length &lt; 3) p.push('BAD_ACCOUNT_NAME');
  if (a.allowBlobPublicAccess === true) p.push('PUBLIC_ACCESS_NOT_OFF');
  if (a.allowSharedKeyAccess === true) p.push('SHARED_KEY_NOT_OFF');
  if (a.minTlsVersion === 'TLS1_0') p.push('TLS_TOO_OLD');
  if ((a.containers ?? []).some((c) =&gt; c.publicAccess === 'container')) p.push('CONTAINER_PUBLIC');
  return p;
}

// [SỬA 2] sasProblems(sas, account): sáu mã
//   SAS_NOT_USER_DELEGATION SAS_TOO_LONG SAS_TOO_MANY_PERMISSIONS
//   SAS_HTTP_ALLOWED SAS_SCOPE_TOO_WIDE SAS_BLOCKED_BY_SHARED_KEY_OFF
export function sasProblems(s, a = {}) {
  const p = [];
  if (s.minutes &gt; 1440) p.push('SAS_TOO_LONG');
  if (s.permissions &amp;&amp; s.permissions.includes('d')) p.push('SAS_TOO_MANY_PERMISSIONS');
  return p;
}

// [SỬA 3] lifecycleProblems(rule, account): ba mã
//   ARCHIVE_WITH_ZRS DELETE_BEFORE_MIN_RETENTION LEAVES_TIER_EARLY
export function lifecycleProblems(r, a = {}) {
  const p = [];
  if (r.delete !== undefined &amp;&amp; r.delete &lt; 30) p.push('DELETE_BEFORE_MIN_RETENTION');
  return p;
}

// [SỬA 4] dbProblems(db): mười hai mã
//   BACKUP_RETENTION_OUT_OF_RANGE GEO_BACKUP_OFF NO_DELETE_LOCK FIREWALL_OPEN_TO_WORLD
//   PROD_PUBLIC_ONLY SUBNET_TOO_SMALL SUBNET_NOT_DELEGATED DNS_ZONE_SUFFIX_BAD
//   NO_RESTORE_DRILL RESTORE_TARGET_IN_FUTURE RESTORE_BEFORE_RETENTION RESTORE_REUSES_NAME
export function dbProblems(d) {
  const p = [];
  if (d.backupRetentionDays &gt; 35) p.push('BACKUP_RETENTION_OUT_OF_RANGE');
  if ((d.network?.firewall ?? []).some((r) =&gt; r.start === '0.0.0.0')) p.push('FIREWALL_OPEN_TO_WORLD');
  return p;
}

// [SỬA 5] vaultProblems(vault, roles): mười lăm mã
//   BAD_VAULT_NAME RBAC_MODEL_OFF SOFT_DELETE_RETENTION_BAD PROD_NO_PURGE_PROTECTION
//   LAB_PURGE_PROTECTION_ON NO_AUDIT_LOG CANNOT_READ_SECRET CANNOT_WRITE_SECRET
//   WRITE_BEYOND_NEED READ_BEYOND_NEED SECRET_NO_EXPIRY PLAIN_SECRET_SETTING
//   REF_PINNED_VERSION REF_TO_MISSING_SECRET REF_WRONG_VAULT
export function vaultProblems(v, roles) {
  const p = [];
  if (v.purgeProtection === false) p.push('PROD_NO_PURGE_PROTECTION');
  for (const a of v.assignments ?? []) {
    if (a.need === 'read' &amp;&amp; a.role === 'Contributor') p.push('CANNOT_READ_SECRET');
    if (a.need === 'read' &amp;&amp; a.role === 'Owner') p.push('CANNOT_READ_SECRET');
  }
  return [...new Set(p)];
}</code></pre>
<p>Chạy bộ kiểm trên bản khởi đầu (<code>node check-data.mjs ./data.mjs</code>). Máy soạn chạy thật:</p>
<div class="out">✗ storageProblems: 9/26
    ✗ tên có chữ hoa → [] (cần ["BAD_ACCOUNT_NAME"])
    ✗ tên có gạch ngang → [] (cần ["BAD_ACCOUNT_NAME"])
    ✗ tên dài 25 ký tự → [] (cần ["BAD_ACCOUNT_NAME"])
    … và 14 phép thử sai nữa
✗ sasProblems: 4/15
    ✗ SAS ký bằng account key → [] (cần ["SAS_NOT_USER_DELEGATION"])
    ✗ service SAS cũng không phải user delegation → [] (cần ["SAS_NOT_USER_DELEGATION"])
    ✗ hạn 61 phút → [] (cần ["SAS_TOO_LONG"])
    … và 8 phép thử sai nữa
✗ lifecycleProblems: 7/14
    ✗ xoá thẳng ngày 10 không qua tầng lạnh → ["DELETE_BEFORE_MIN_RETENTION"] (cần [])
    ✗ Cool 10 rồi Archive 25: rời Cool sau 15 ngày → [] (cần ["LEAVES_TIER_EARLY"])
    ✗ Archive ngày 40 rồi xoá ngày 100: ở Archive 60 ngày → [] (cần ["DELETE_BEFORE_MIN_RETENTION"])
    … và 4 phép thử sai nữa
✓ earlyDeleteDays: 3/3
✗ dbProblems: 9/21
    ✗ giữ sao lưu 3 ngày → [] (cần ["BACKUP_RETENTION_OUT_OF_RANGE"])
    ✗ cần sao lưu geo mà chưa bật → [] (cần ["GEO_BACKUP_OFF"])
    ✗ production chưa khoá chống xoá → [] (cần ["NO_DELETE_LOCK"])
    … và 9 phép thử sai nữa
✗ vaultProblems: 13/36
    ✗ tên có hai gạch ngang liền → [] (cần ["BAD_VAULT_NAME"])
    ✗ tên dài 25 ký tự → [] (cần ["BAD_VAULT_NAME"])
    ✗ tên bắt đầu bằng số → [] (cần ["BAD_VAULT_NAME"])
    … và 20 phép thử sai nữa
Tổng: 45/115</div>
<p>Bảy mươi phép thử sai trên một trăm mười lăm. Nhìn <em>kiểu</em> sai chứ đừng chỉ đếm: <code>storageProblems</code> hỏi "có bằng <code>true</code> không?" nên bỏ qua <code>null</code> (chưa quyết) và <code>TLS1_1</code>; <code>lifecycleProblems</code> dùng một con số cứng 30 cho mọi thứ nên báo nhầm việc xoá ngày 10 (không qua tầng lạnh thì chẳng có phí xoá sớm) và bỏ sót việc xoá khỏi Archive sau 60 ngày; <code>dbProblems</code> chỉ nhìn một đầu của dải IP; <code>vaultProblems</code> đoán quyền theo <em>tên role</em> thay vì đọc <code>dataActions</code>, nên không biết role nào ghi được, và không biết role gán ở cấp cha kế thừa xuống két.</p>

<h3>Gợi ý — từng tầng một, tự làm trước</h3>
<p>Mở bậc 1 khi kẹt, rồi bậc 2, rồi bậc 3. Mỗi bậc gần lời giải hơn.</p>
<table>
<thead><tr><th>Hàm</th><th>Bậc 1 — hướng nghĩ</th><th>Bậc 2 — công thức/quy tắc</th><th>Bậc 3 — gần lời giải</th></tr></thead>
<tbody>
<tr><td><code>storageProblems</code></td><td>Tám câu hỏi độc lập, tám <code>if</code>. Đặt câu hỏi theo hướng "chỉ giá trị nào thì ĐẠT?" thay vì "giá trị nào thì SAI?": danh sách đạt ngắn hơn danh sách sai.</td><td>Công khai và Shared Key: chỉ <code>false</code> đạt. TLS: chỉ <code>TLS1_2</code> và <code>TLS1_3</code> đạt. Tên: một biểu thức chính quy. Sống sót: <code>zone</code> cần SKU có <code>ZRS</code>; <code>region</code> cần SKU có <code>GRS</code> hoặc <code>GZRS</code>.</td><td>Tên đạt khi khớp <code>/^[a-z0-9]{3,24}$/</code>. Tag đủ khi cả ba khoá là chuỗi không rỗng sau khi cắt khoảng trắng. Soft delete cần số nguyên từ 1 đến 365.</td></tr>
<tr><td><code>sasProblems</code></td><td>Mỗi SAS trả lời sáu câu hỏi; câu cuối cần nhìn sang tài khoản, không chỉ nhìn SAS.</td><td>Quyền cho phép phụ thuộc <code>need</code>: đọc ⇒ chỉ <code>r</code>; ghi ⇒ chỉ <code>c</code> và <code>w</code>. Mọi ký tự ngoài tập cho phép đều là thừa; quyền rỗng cũng sai.</td><td>Hạn: <code>0 &lt; minutes ≤ SAS_MAX_MINUTES</code>. Giao thức đạt khi đúng bằng <code>https</code>. Loại <code>account</code>/<code>service</code> mà <code>allowSharedKeyAccess === false</code> thì báo thêm <code>SAS_BLOCKED_BY_SHARED_KEY_OFF</code>.</td></tr>
<tr><td><code>lifecycleProblems</code></td><td>Vẽ một đường thời gian cho một blob: ngày 0 ở Hot, rồi từng mốc đổi tầng, rồi xoá. Mỗi đoạn ở một tầng dài bao nhiêu ngày?</td><td>Đoạn ở Cool: từ <code>tierToCool</code> tới lúc rời đi (Archive hoặc xoá, cái nào tới trước). Đoạn ở Archive: từ <code>tierToArchive</code> tới lúc xoá. Dùng <code>earlyDeleteDays</code> cho từng đoạn.</td><td>Rời Cool bằng <em>chuyển sang Archive</em> trước 30 ngày ⇒ <code>LEAVES_TIER_EARLY</code>; rời bằng <em>xoá</em> ⇒ <code>DELETE_BEFORE_MIN_RETENTION</code>. Không có mốc đổi tầng thì xoá lúc nào cũng không có phí xoá sớm. <code>ARCHIVE_WITH_ZRS</code>: có <code>tierToArchive</code> và SKU chứa <code>ZRS</code>.</td></tr>
<tr><td><code>dbProblems</code></td><td>Chia làm bốn ngăn: sao lưu, bảo vệ xoá, mạng, khôi phục. Ngăn mạng chia tiếp theo <code>mode</code>.</td><td>Dải IP mở cả thế giới khi đầu là 0.0.0.0 <em>và</em> cuối là 255.255.255.255; đổi IP sang số nguyên (<code>toNum</code> đã có) để so. Phép thử coi <code>0.0.0.0–0.0.0.0</code> là "không phải mở cả thế giới", nhưng nó không an toàn: trên Azure đây là luật đặc biệt cho phép kết nối từ <em>mọi</em> dịch vụ Azure, kể cả subscription của khách hàng khác, nên tránh dùng ở production. Khôi phục: so ba mốc thời gian <code>requestedAt</code>, <code>targetTime</code>, và <code>requestedAt − retention</code>.</td><td>Mốc sau yêu cầu ⇒ <code>RESTORE_TARGET_IN_FUTURE</code>; trước <code>requestedAt − backupRetentionDays</code> ngày ⇒ <code>RESTORE_BEFORE_RETENTION</code>. Subnet "nhỏ nhất /28" nghĩa là <code>subnetPrefixLength</code> phải ≤ 28 (số càng lớn, mạng càng nhỏ).</td></tr>
<tr><td><code>vaultProblems</code></td><td>Đừng đoán quyền theo tên role. Với mỗi người, hỏi: các role gán ở phạm vi <em>chứa</em> két có cho action đọc/ghi bí mật không? Rồi so với <code>need</code>.</td><td>Phạm vi chứa két khi bằng <code>id</code> hoặc là tiền tố của <code>id</code> cộng dấu <code>/</code> (hàm <code>covers</code> đã có, không phân biệt hoa thường). Người có hai role thì cộng dồn quyền. Một người chỉ có role ở phạm vi không chứa két vẫn phải được xét: họ <em>cần</em> quyền mà không có.</td><td><code>need = read</code> mà không đọc được ⇒ <code>CANNOT_READ_SECRET</code>; <code>need = read</code> mà ghi được ⇒ <code>WRITE_BEYOND_NEED</code>. Tham chiếu: tách bằng một biểu thức chính quy ra máy chủ, tên bí mật, phiên bản (nếu có); máy chủ phải đúng bằng <code>&lt;tên-két&gt;.vault.azure.net</code>. Tên chứa <code>PASSWORD</code>, <code>SECRET</code>, <code>TOKEN</code>, <code>KEY</code>… và không phải tham chiếu thì là bí mật viết thẳng, trừ khi kết thúc <code>_FILE</code>.</td></tr>
</tbody>
</table>

<h3>Ai đọc được bí mật: sáu mắt xích, đứt một là hỏng</h3>
<p>Hàm khó nhất là <code>vaultProblems</code>, vì lỗi ở đây không nổ to: két tạo thành công, app khởi động, chỉ khi đọc bí mật thì bị từ chối (hoặc tệ hơn: ai đó đọc được mà không nên). Đây là chuỗi bạn đang kiểm; mỗi số là một nhóm mã lỗi có thể xuất hiện.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Két dùng mô hình RBAC</div><div class="lz-nsub"><code>RBAC_MODEL_OFF</code>: nếu két còn mô hình access policy cũ thì role bạn gán không có tác dụng với dữ liệu; quyền đi theo danh sách riêng của két.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Role được gán ở phạm vi CHỨA két</div><div class="lz-nsub">Gán ở subscription hoặc resource group thì kế thừa xuống két; gán ở két khác hoặc resource group khác thì không tính. Đây là lý do <code>covers</code> so tiền tố.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Role có <code>dataActions</code> đúng</div><div class="lz-nsub"><code>CANNOT_READ_SECRET</code>, <code>CANNOT_WRITE_SECRET</code>. Owner và Contributor chỉ có <code>actions</code> (quản lý tài nguyên), không có <code>dataActions</code>, nên không đọc được nội dung bí mật.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Không thừa quyền</div><div class="lz-nsub"><code>WRITE_BEYOND_NEED</code>, <code>READ_BEYOND_NEED</code>: app chỉ đọc mà có Secrets Officer thì kẻ chiếm được app cũng ghi đè được bí mật.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">App tham chiếu đúng két, đúng bí mật, không ghim</div><div class="lz-nsub"><code>REF_WRONG_VAULT</code>, <code>REF_TO_MISSING_SECRET</code>, <code>REF_PINNED_VERSION</code>: ghim phiên bản thì xoay bí mật không bao giờ tới app.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Có cách cứu và có sổ ghi</div><div class="lz-nsub"><code>SOFT_DELETE_RETENTION_BAD</code>, <code>PROD_NO_PURGE_PROTECTION</code>, <code>NO_AUDIT_LOG</code>, <code>SECRET_NO_EXPIRY</code>: xoá nhầm cứu được, ai mở két có dấu vết, bí mật có ngày hết hạn.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Owner thì làm được hết" chỉ đúng với mặt phẳng điều khiển.</strong> Trong <code>plan/vault.json</code>, thực tập sinh có role Contributor ở resource group và <em>cần đọc</em> bí mật. Role gán ở resource group có kế thừa xuống két thật (mắt xích 2 đạt), nhưng Contributor không có <code>dataActions</code> nào (mắt xích 3 đứt), nên mã đúng là <code>CANNOT_READ_SECRET</code>. Cách tránh: đừng nghĩ "người này quyền cao nên chắc đọc được"; hãy hỏi "role này có action đọc secret không?". Lưu ý thêm: Owner có thể tự gán role dữ liệu cho mình, nên đây không phải bức tường bảo mật tuyệt đối, chỉ là việc đọc bí mật phải đi qua một hành động gán role có dấu vết.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn GZRS để "sống sót mất vùng" rồi Archive bị chặn.</strong> <code>plan/storage.json</code> đang ở LRS trong khi nhóm cần sống sót khi mất cả vùng. Phản xạ tự nhiên là đổi sang GZRS (vừa nhiều zone vừa có vùng phụ). Nhưng luật <code>anh-cu</code> và <code>hop-dong</code> chuyển blob sang Archive, mà trang tầng truy cập của Microsoft ghi Archive không hỗ trợ tài khoản ZRS, GZRS hay RA-GZRS. Lúc đó <code>ARCHIVE_WITH_ZRS</code> xuất hiện. Có hai đường: đổi sang GRS (hoặc RA-GRS) và giữ Archive, hoặc giữ GZRS và bỏ Archive. Lab chọn đường đầu; ghi vào README vì sao bạn chọn đường nào.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chưa quyết" không phải "đã tắt".</strong> <code>"allowBlobPublicAccess": null</code> trông như một tệp cấu hình vô hại. Với bộ kiểm, nó là <code>PUBLIC_ACCESS_NOT_OFF</code>: bài 6.1 dặn đặt rõ <code>false</code> vì mặc định phụ thuộc thời điểm tạo tài khoản và đời của công cụ. Cách tránh: ở mọi cờ an toàn, bắt buộc <em>có mặt và đúng</em> thay vì "không bị bật".</p></div>

<h3>Chạy thật để CLI tự nói những điều lab dựa vào</h3>
<p>Các cờ dưới đây Phần B sẽ dùng. Thay vì tin trí nhớ, hỏi chính Azure CLI 2.93.0 bằng <code>--help</code> (chạy thật ở máy soạn, không đăng nhập, không gọi mạng; mỗi dòng bị cắt cho gọn):</p>
<div class="out">az version → 2.93.0

$ az storage account create --help
  --allow-blob-public-access : Allow or disallow public access to
  --allow-shared-key-access -k : Indicate whether the storage account
  --min-tls-version : The minimum TLS version to be
  --sku : The storage account SKU. Allowed

$ az storage account update --help
  --allow-blob-public-access : Allow or disallow public access to
  --allow-shared-key-access -k : Indicate whether the storage account

$ az storage account blob-service-properties update --help
  --enable-delete-retention : Indicate whether delete retention
  --delete-retention-days : Indicate the number of days that the

$ az keyvault create --help
  --enable-rbac-authorization : Property that controls how data actions are authorized. When
  --retention-days : Soft delete data retention days. It accepts &gt;=7 and &lt;=90.
  --enable-purge-protection : Property specifying whether protection against purge is

$ az postgres flexible-server restore --help
  --restore-time : The point in time in UTC to restore from (ISO8601 format),
  --source-server [Required] : The name or resource identifier of the source server to

$ az postgres flexible-server create --help
  --backup-retention : The number of days a backup is
  --geo-redundant-backup : Whether or not geo redundant
  --public-access : Determines the public access.

$ az group delete --help
  --yes -y : Do not prompt for confirmation.
  --no-wait : Do not wait for the long-running operation to finish.</div>
<p>Hai chỗ đáng đọc kỹ: <code>az keyvault create --help</code> ghi thẳng "<code>&gt;=7 and &lt;=90</code>" cho <code>--retention-days</code> (đúng khoảng mà <code>SOFT_DELETE_RETENTION_BAD</code> kiểm), và <code>--enable-delete-retention</code> cùng <code>--delete-retention-days</code> nằm ở nhóm lệnh <code>blob-service-properties</code>, <em>không</em> phải ở <code>az storage account create</code>: soft delete của blob là thuộc tính của dịch vụ Blob, không phải của tài khoản.</p>

<h3>Báo cáo trên lời giải: ba mươi lăm phát hiện, ba mươi bốn mã</h3>
<p>Trước hết xem bản khởi đầu nhìn thấy gì (chạy thật). Nó chỉ thấy tám phát hiện:</p>
<div class="out">storage   StLabFlow-Prod                   SHARED_KEY_NOT_OFF
storage   StLabFlow-Prod                   TLS_TOO_OLD
sas       anh-phong-a1                     SAS_TOO_LONG
sas       anh-phong-a1                     SAS_TOO_MANY_PERMISSIONS
lifecycle tam                              DELETE_BEFORE_MIN_RETENTION
database  labflow-pg                       FIREWALL_OPEN_TO_WORLD
vault     kv-labflow-prod-southeastasia    PROD_NO_PURGE_PROTECTION
vault     kv-labflow-prod-southeastasia    CANNOT_READ_SECRET
Tổng: 8 phát hiện, 8 mã khác nhau</div>
<p>Còn đây là báo cáo của lời giải trên đúng thư mục <code>plan/</code> ấy:</p>
<div class="out">storage   StLabFlow-Prod                   BAD_ACCOUNT_NAME
storage   StLabFlow-Prod                   PUBLIC_ACCESS_NOT_OFF
storage   StLabFlow-Prod                   SHARED_KEY_NOT_OFF
storage   StLabFlow-Prod                   TLS_TOO_OLD
storage   StLabFlow-Prod                   CONTAINER_PUBLIC
storage   StLabFlow-Prod                   MISSING_TAGS
storage   StLabFlow-Prod                   REDUNDANCY_TOO_WEAK
storage   StLabFlow-Prod                   NO_SOFT_DELETE
sas       anh-phong-a1                     SAS_NOT_USER_DELEGATION
sas       anh-phong-a1                     SAS_TOO_LONG
sas       anh-phong-a1                     SAS_TOO_MANY_PERMISSIONS
sas       anh-phong-a1                     SAS_HTTP_ALLOWED
sas       anh-phong-a1                     SAS_SCOPE_TOO_WIDE
lifecycle anh-cu                           DELETE_BEFORE_MIN_RETENTION
lifecycle tam                              DELETE_BEFORE_MIN_RETENTION
lifecycle hop-dong                         LEAVES_TIER_EARLY
database  labflow-pg                       BACKUP_RETENTION_OUT_OF_RANGE
database  labflow-pg                       GEO_BACKUP_OFF
database  labflow-pg                       NO_DELETE_LOCK
database  labflow-pg                       FIREWALL_OPEN_TO_WORLD
database  labflow-pg                       PROD_PUBLIC_ONLY
database  labflow-pg                       RESTORE_TARGET_IN_FUTURE
database  labflow-pg                       RESTORE_REUSES_NAME
vault     kv-labflow-prod-southeastasia    BAD_VAULT_NAME
vault     kv-labflow-prod-southeastasia    RBAC_MODEL_OFF
vault     kv-labflow-prod-southeastasia    SOFT_DELETE_RETENTION_BAD
vault     kv-labflow-prod-southeastasia    PROD_NO_PURGE_PROTECTION
vault     kv-labflow-prod-southeastasia    NO_AUDIT_LOG
vault     kv-labflow-prod-southeastasia    WRITE_BEYOND_NEED
vault     kv-labflow-prod-southeastasia    CANNOT_WRITE_SECRET
vault     kv-labflow-prod-southeastasia    CANNOT_READ_SECRET
vault     kv-labflow-prod-southeastasia    SECRET_NO_EXPIRY
vault     kv-labflow-prod-southeastasia    REF_PINNED_VERSION
vault     kv-labflow-prod-southeastasia    PLAIN_SECRET_SETTING
vault     kv-labflow-prod-southeastasia    REF_WRONG_VAULT
Tổng: 35 phát hiện, 34 mã khác nhau</div>
<p>Cách đọc: tám dòng đầu là <em>tài khoản</em>, năm dòng là SAS, ba dòng là vòng đời, bảy dòng là CSDL, mười hai dòng là Key Vault. Thứ tự ưu tiên khi sửa: (1) <strong>lộ dữ liệu hoặc quyền</strong> — <code>PUBLIC_ACCESS_NOT_OFF</code>, <code>CONTAINER_PUBLIC</code>, <code>FIREWALL_OPEN_TO_WORLD</code>, <code>PLAIN_SECRET_SETTING</code>, <code>SHARED_KEY_NOT_OFF</code>, <code>WRITE_BEYOND_NEED</code>: làm trước vì lộ là mất; (2) <strong>app không chạy hoặc không đọc được bí mật</strong> — <code>CANNOT_READ_SECRET</code>, <code>CANNOT_WRITE_SECRET</code>, <code>REF_WRONG_VAULT</code>, <code>RBAC_MODEL_OFF</code>; (3) <strong>mất dữ liệu khi có chuyện</strong> — <code>NO_SOFT_DELETE</code>, <code>BACKUP_RETENTION_OUT_OF_RANGE</code>, <code>GEO_BACKUP_OFF</code>, <code>PROD_NO_PURGE_PROTECTION</code>, <code>NO_DELETE_LOCK</code>, <code>RESTORE_*</code>, <code>REDUNDANCY_TOO_WEAK</code>; (4) <strong>tốn tiền</strong> — <code>DELETE_BEFORE_MIN_RETENTION</code>, <code>LEAVES_TIER_EARLY</code>; (5) <strong>đặt tên và nhãn</strong> — <code>BAD_ACCOUNT_NAME</code>, <code>BAD_VAULT_NAME</code>, <code>MISSING_TAGS</code>. Chú ý <code>BAD_ACCOUNT_NAME</code> và <code>BAD_VAULT_NAME</code> đứng cuối về mức nghiêm trọng nhưng đứng <em>đầu</em> về thời điểm: tên sai thì lệnh tạo bị từ chối ngay, nên bạn sẽ gặp chúng trước mọi lỗi khác.</p>

<h3>Phần B — kiểm trên tài khoản của bạn</h3>
<p>Cần lab dựng ở <a href="/courses/azure-devops/learn?lessonSlug=azd-0-1-lab">bài 0.1</a>: tài khoản, ngân sách và cảnh báo đã đặt (xem <a href="/courses/azure-devops/learn?lessonSlug=azd-1-4-chi-phi">bài 1.4</a>), <code>az login</code> xong, đã chọn đúng subscription. Phần B chỉ dựng một storage account rỗng và một Key Vault rỗng; không dựng PostgreSQL Flexible Server vì máy chủ CSDL tính tiền theo thời gian chạy (bài 6.3 đã có lab riêng và dọn riêng). Giá thay đổi theo vùng và thời điểm: xem trang giá chính thức, bài không chép con số.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">B1</span><span class="lz-t">Dựng</span><span class="lz-d">Resource group có tag, storage account, Key Vault.</span></div>
  <div class="lz-step"><span class="lz-k">B2</span><span class="lz-t">Cố ý đặt sai</span><span class="lz-d">Cho phép công khai và giữ Shared Key, tắt soft delete của blob, két dùng mô hình access policy.</span></div>
  <div class="lz-step"><span class="lz-k">B3</span><span class="lz-t">Xuất</span><span class="lz-d">Ba tệp JSON thô vào <code>live/</code> bằng <code>az … show</code>.</span></div>
  <div class="lz-step"><span class="lz-k">B4</span><span class="lz-t">Bắt và sửa</span><span class="lz-d"><code>audit-live.mjs</code> in phát hiện; sửa ba chỗ; xuất lại; chạy tới khi sạch.</span></div>
</div>
<p>Script của lab (<code>lab-6.sh</code>, đã qua <code>shellcheck</code>, kết quả ở mục dọn dẹp). Đặt <code>SUFFIX</code> (chuỗi 6–8 ký tự chữ thường/số của bạn, vì tên phải duy nhất toàn cầu) trước khi chạy, ví dụ <code>export SUFFIX=cuong42</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Phần B — dựng storage account + Key Vault trong MỘT resource group, cố ý đặt sai, xuất JSON để audit.
set -euo pipefail
RG=rg-labflow-lab6
LOC=southeastasia
SUFFIX="&#36;{SUFFIX:?đặt SUFFIX là 6-8 ký tự chữ thường/số của riêng bạn}"
SA="stlf&#36;{SUFFIX}"          # 3-24 ký tự, chỉ chữ thường + số, duy nhất toàn cầu
KV="kv-lf-&#36;{SUFFIX}"        # 3-24 ký tự, chữ/số/gạch ngang, duy nhất toàn cầu

az group create --name "$RG" --location "$LOC" &#92;
  --tags project=labflow owner=ten-ban env=lab
# Cố ý đặt sai: cho phép công khai + giữ shared key (tắt blob soft delete bằng lệnh bên dưới)
az storage account create --name "$SA" --resource-group "$RG" --location "$LOC" &#92;
  --sku Standard_LRS --kind StorageV2 --min-tls-version TLS1_2 &#92;
  --allow-blob-public-access true --allow-shared-key-access true &#92;
  --tags project=labflow owner=ten-ban env=lab
az storage account blob-service-properties update --account-name "$SA" --resource-group "$RG" &#92;
  --enable-delete-retention false
# Cố ý đặt sai: két dùng mô hình access policy cũ thay vì RBAC
az keyvault create --name "$KV" --resource-group "$RG" --location "$LOC" &#92;
  --enable-rbac-authorization false --retention-days 90 &#92;
  --tags project=labflow owner=ten-ban env=lab

mkdir -p live
az storage account show --name "$SA" --resource-group "$RG" --output json &gt; live/storage.raw.json
az storage account blob-service-properties show --account-name "$SA" --resource-group "$RG" --output json &gt; live/blobsvc.raw.json
az keyvault show --name "$KV" --resource-group "$RG" --output json &gt; live/vault.raw.json
node audit-live.mjs live ./data.mjs</code></pre>
<div class="callout warn"><p><strong>Nếu gặp lỗi quota, vùng hoặc quyền.</strong> Tài khoản Azure for Students hoặc dùng thử miễn phí có thể giới hạn vùng; lệnh tạo có thể báo lỗi giữa chừng, lúc resource group đã có. Làm theo thứ tự: (1) chạy <code>bash lab-6-down.sh</code> để xoá resource group dở; (2) thử vùng khác mà tài khoản được phép (xem bằng <code>az account list-locations --query "[].name" -o tsv</code>) bằng cách sửa biến <code>LOC</code>; (3) nếu vẫn không được thì <strong>bỏ Phần B</strong>, ghi vào README lý do (thông báo lỗi, vùng đã thử). Bảng chấm cho phép "nói rõ vì sao chưa làm", và phần luyện audit vẫn làm được với dữ liệu mẫu ngay dưới.</p></div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> mỗi lệnh <code>az … create</code> in một khối JSON mô tả tài nguyên vừa tạo; thư mục <code>live/</code> có ba tệp: <code>storage.raw.json</code> với <code>allowBlobPublicAccess</code> và <code>allowSharedKeyAccess</code> đều <code>true</code>, <code>blobsvc.raw.json</code> với <code>deleteRetentionPolicy</code> có <code>enabled</code> là <code>false</code>, và <code>vault.raw.json</code> với <code>enableRbacAuthorization</code> là <code>false</code>. Dòng cuối (<code>node audit-live.mjs</code>) in ít nhất ba phát hiện: <code>PUBLIC_ACCESS_NOT_OFF</code>, <code>SHARED_KEY_NOT_OFF</code>, <code>NO_SOFT_DELETE</code> cho storage và <code>RBAC_MODEL_OFF</code> cho két (tổng cộng bốn dòng). <strong>Đạt khi:</strong> bạn nhìn thấy cả bốn mã đó từ dữ liệu của chính tài khoản mình. <strong>Giới hạn:</strong> tên trường JSON ở lớp ánh xạ của <code>audit-live.mjs</code> theo mô hình dữ liệu của dịch vụ; nếu bản <code>az</code> của bạn in tên khác, mở tệp JSON và sửa vài dòng ánh xạ (đó cũng là bài học: bộ kiểm luôn đứng sau một lớp ánh xạ dễ vỡ).</p></div>
<p>Trong lúc chưa dựng, bạn vẫn thấy chương trình chạy: hai thư mục mẫu soạn tay cho thấy "trước" và "sau". Đây là <code>audit-live.mjs</code> chạy thật ở máy soạn trên dữ liệu mẫu. Trước khi sửa:</p>
<div class="out">storage  PUBLIC_ACCESS_NOT_OFF
storage  SHARED_KEY_NOT_OFF
storage  NO_SOFT_DELETE
vault    RBAC_MODEL_OFF
4 phát hiện</div>
<p>Sửa ba chỗ trên tài khoản của bạn (<code>lab-6-sua.sh</code>, chạy sau <code>lab-6.sh</code>, cùng thư mục và cùng <code>SUFFIX</code>):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Phần B — sửa ba chỗ, xuất lại, audit lại. Chạy sau lab-6.sh, cùng thư mục và cùng SUFFIX.
set -euo pipefail
RG=rg-labflow-lab6
SUFFIX="&#36;{SUFFIX:?đặt đúng SUFFIX đã dùng ở lab-6.sh}"
SA="stlf&#36;{SUFFIX}"
KV="kv-lf-&#36;{SUFFIX}"

az storage account update --name "$SA" --resource-group "$RG" &#92;
  --allow-blob-public-access false --allow-shared-key-access false
az storage account blob-service-properties update --account-name "$SA" --resource-group "$RG" &#92;
  --enable-delete-retention true --delete-retention-days 7
az keyvault update --name "$KV" --resource-group "$RG" --enable-rbac-authorization true

az storage account show --name "$SA" --resource-group "$RG" --output json &gt; live/storage.raw.json
az storage account blob-service-properties show --account-name "$SA" --resource-group "$RG" --output json &gt; live/blobsvc.raw.json
az keyvault show --name "$KV" --resource-group "$RG" --output json &gt; live/vault.raw.json
node audit-live.mjs live ./data.mjs</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> lệnh <code>az storage account update</code> in lại mô tả tài khoản với hai cờ đã <code>false</code>; lệnh <code>blob-service-properties update</code> in <code>deleteRetentionPolicy</code> đã bật với 7 ngày; lệnh <code>az keyvault update</code> in két với <code>enableRbacAuthorization</code> là <code>true</code>. Lưu ý quan trọng: ngay sau khi đổi két sang RBAC, tài khoản của chính bạn <em>chưa</em> có role dữ liệu nào, nên bạn chưa đọc được bí mật trong két cho tới khi tự gán role (đó đúng là điều bài 6.4 đã dạy; Phần B không cần đọc bí mật). Dòng audit cuối in "sạch: không phát hiện nào". <strong>Đạt khi:</strong> đúng dòng đó hiện ra sau khi bạn sửa ba chỗ. Dữ liệu mẫu "sau" trông như sau:</p></div>
<div class="out">sạch: không phát hiện nào</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — audit "sạch" chưa có nghĩa là an toàn.</strong> <code>audit-live.mjs</code> chỉ đọc <em>cài đặt</em> (cờ công khai, Shared Key, soft delete, mô hình RBAC); nó không đọc ai được gán role gì, không xem log, không thử khôi phục thật, và cố ý bỏ qua mã <code>NO_AUDIT_LOG</code> vì cờ nhật ký nằm ở cấu hình chẩn đoán (diagnostic settings), không nằm trong JSON này. Kết quả "sạch" từ một bộ kiểm hẹp là sạch giả. Cách tránh: ở công ty coi bộ kiểm là lưới thô, và luôn có một lần kiểm bằng mắt danh sách role gán (<code>az role assignment list --scope … --include-inherited</code>, cờ bài 5.4 đã dùng) mỗi quý.</p></div>

<h3>🛠 Mốc dự án 6 — nộp thẻ "dữ liệu nào nằm ở đâu và vì sao" của đề tài bạn</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở bài 0.1 (đề tài tự chọn làm theo đúng các yêu cầu chung; yêu cầu nào không hợp thì ghi trong README phần nào của đề tài luyện kỹ năng đó thay thế). Bảng dưới cho biết, với từng đề tài gợi ý, dữ liệu nào hợp với Blob, PostgreSQL, Key Vault. Đây là <em>gợi ý</em>, không phải đáp án.</p>
<table>
<thead><tr><th>Đề tài</th><th>Gợi ý chia dữ liệu</th></tr></thead>
<tbody>
<tr><td>LabFlow (mẫu)</td><td>Blob: ảnh phòng lab, tệp CSV số đo xuất ra; PostgreSQL: phòng, lượt đặt, thiết bị, số đo; Key Vault: chuỗi kết nối CSDL, khoá ký JWT, khoá của dịch vụ thông báo</td></tr>
<tr><td>API thư viện</td><td>Blob: bìa sách, biên lai; PostgreSQL: sách, bạn đọc, phiếu mượn; Key Vault: chuỗi kết nối, mật khẩu SMTP gửi nhắc hạn</td></tr>
<tr><td>Cửa hàng nhỏ</td><td>Blob: ảnh sản phẩm; PostgreSQL: đơn hàng, tồn kho; Key Vault: khoá cổng thanh toán, khoá ký webhook</td></tr>
<tr><td>Nộp bài và chấm điểm</td><td>Blob: tệp bài nộp (riêng tư, SAS ghi ngắn hạn để tải lên); PostgreSQL: điểm, bài tập; Key Vault: khoá của bộ chấm</td></tr>
<tr><td>Đồ án SWP391 của nhóm</td><td>Chia theo đúng đồ án; nếu dùng Spring Boot thì ghi vì sao chuỗi kết nối nằm ở Key Vault chứ không ở <code>application.properties</code> trong kho</td></tr>
<tr><td>Tự chọn</td><td>Liệt kê ít nhất ba loại dữ liệu, mỗi loại một nơi, và một bí mật phải ở Key Vault</td></tr>
</tbody>
</table>
<p><strong>Yêu cầu của mốc:</strong></p>
<ol>
<li>Thư mục <code>moc6-plan/</code> với ba tệp <code>storage.json</code>, <code>database.json</code>, <code>vault.json</code> cho đề tài của bạn, qua <code>report-plan.mjs</code> (hoặc <code>check-moc6.mjs</code>) với <em>không</em> phát hiện nào.</li>
<li>Thẻ <code>moc6.yml</code>: tên đề tài; resource group dạng <code>rg-…</code>; ba tag <code>owner</code>, <code>env</code>, <code>cost</code>; ít nhất ba mục trong <code>dataMap</code> (mỗi mục: dữ liệu gì, đặt ở <code>blob</code>/<code>postgres</code>/<code>keyvault</code>, vì sao ít nhất 20 ký tự), có đủ ba nơi; mọi bí mật phải ở <code>keyvault</code>.</li>
<li>Đoạn <code>whenVpsIsEnough</code> (ít nhất 60 ký tự): khi nào một VPS + Compose + tệp <code>.env</code> vẫn đủ cho đề tài này, và điều gì sẽ khiến bạn chuyển.</li>
<li>Dòng <code>cleanup</code> ghi lệnh <code>az group delete</code> đúng tên resource group của bạn, có <code>--yes</code>.</li>
<li>README ngắn (5–8 dòng): đâu là chỗ bộ kiểm không nhìn thấy (ví dụ: nó không biết bản sao lưu có thật sự khôi phục được không; bạn đã làm lab khôi phục ở bài 6.3 chưa).</li>
</ol>
<p>Thẻ mẫu cho đề tài "Thư viện trường" (đề tài mẫu, <em>không phải</em> đáp án của bạn; kèm một thư mục kế hoạch riêng <code>moc6-plan.example/</code> trong thư mục chạy thật của bài) và kết quả bộ kiểm trên ba thẻ (chạy thật; bộ kiểm đã dùng hàm lời giải để kết quả không phụ thuộc bản của bạn). Thẻ mẫu:</p>
<pre><code class="language-yaml">topic: Thư viện trường
resourceGroup: rg-thuvien-prod
tags:
  owner: nhom-swp391
  env: production
  cost: do-an
planDir: moc6-plan.example
dataMap:
  - what: ảnh bìa sách và biên lai phạt trả muộn
    where: blob
    why: tệp lớn, đọc nhiều, ghi một lần; bìa chia sẻ bằng SAS 10 phút, biên lai luôn riêng tư
  - what: sách, bạn đọc, phiếu mượn
    where: postgres
    why: cần giao dịch và ràng buộc; Prisma đã quen PostgreSQL, sao lưu 14 ngày và đã diễn tập khôi phục
  - what: chuỗi kết nối CSDL, khoá ký JWT, mật khẩu SMTP
    where: keyvault
    why: ứng dụng chỉ đọc bằng Secrets User, pipeline ghi bằng Secrets Officer, mỗi bí mật có hạn dùng
whenVpsIsEnough: Nếu chỉ có một người vận hành, vài chục bạn đọc và không khách nào đòi kiểm toán thì một VPS với Compose, PostgreSQL trong container và tệp .env quyền 600 vẫn đủ; chuyển sang đây khi cần phân vai người đọc/người ghi bí mật hoặc cần khôi phục theo thời điểm mà không tự dựng.
cleanup: az group delete --name rg-thuvien-prod --yes --no-wait</code></pre>
<p>Kết quả trên thẻ mẫu, trên thẻ trống (cho thấy bộ kiểm đòi gì) và trên một thẻ viết ẩu (trỏ vào thư mục <code>plan/</code> còn nguyên lỗi):</p>
<div class="out">ĐẠT: thẻ Mốc 6 hợp lệ</div>
<div class="out">✗ topic: chưa điền tên đề tài
✗ resourceGroup: phải dạng rg-… (chữ thường, số, gạch ngang)
✗ tags.owner: thiếu
✗ tags.env: thiếu
✗ tags.cost: thiếu
✗ dataMap[0].where: phải là blob | postgres | keyvault | khac
✗ dataMap[0].why: ít nhất 20 ký tự, nêu lý do cụ thể
✗ dataMap[1].where: phải là blob | postgres | keyvault | khac
✗ dataMap[1].why: ít nhất 20 ký tự, nêu lý do cụ thể
✗ dataMap[2].where: phải là blob | postgres | keyvault | khac
✗ dataMap[2].why: ít nhất 20 ký tự, nêu lý do cụ thể
✗ dataMap: chưa có loại dữ liệu nào đặt ở blob
✗ dataMap: chưa có loại dữ liệu nào đặt ở postgres
✗ dataMap: chưa có loại dữ liệu nào đặt ở keyvault
✗ whenVpsIsEnough: ít nhất 60 ký tự, nói khi nào một VPS + script vẫn đủ
✗ cleanup: phải bắt đầu bằng "az group delete --name " và có --yes
✗ planDir: không thấy moc6-plan/storage.json
CHƯA ĐẠT: 17 lỗi</div>
<div class="out">✗ resourceGroup: phải dạng rg-… (chữ thường, số, gạch ngang)
✗ tags.env: thiếu
✗ tags.cost: thiếu
✗ dataMap: cần ít nhất 3 loại dữ liệu (có 2)
✗ dataMap[0].why: ít nhất 20 ký tự, nêu lý do cụ thể
✗ dataMap[1].why: ít nhất 20 ký tự, nêu lý do cụ thể
✗ dataMap[1]: "mật khẩu cổng thanh toán" là bí mật nên phải ở keyvault
✗ dataMap: chưa có loại dữ liệu nào đặt ở keyvault
✗ whenVpsIsEnough: ít nhất 60 ký tự, nói khi nào một VPS + script vẫn đủ
✗ cleanup: phải bắt đầu bằng "az group delete --name labflow" và có --yes
✗ planDir plan: còn 35 phát hiện (storage BAD_ACCOUNT_NAME; storage PUBLIC_ACCESS_NOT_OFF; storage SHARED_KEY_NOT_OFF; …)
CHƯA ĐẠT: 11 lỗi</div>
<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc 6)</strong></p><ul><li><code>node check-moc6.mjs moc6.yml ./data.mjs</code> in "ĐẠT: thẻ Mốc 6 hợp lệ" với bản <code>data.mjs</code> đã sửa của bạn</li><li>Mỗi dòng <code>why</code> nêu một lý do cụ thể của đề tài (tên thành phần, thao tác, con số bạn tự tính), không phải "cho tiện"</li><li>README nêu ít nhất một chỗ bộ kiểm không nhìn thấy</li></ul></div>

<h3>Phần C — để pipeline chấm lại</h3>
<p>Đẩy thư mục lên Azure Repos (bài 0.1 đã tạo tổ chức và project) hoặc một kho bạn dùng, thêm <code>azure-pipelines.yml</code> ở gốc kho, rồi tạo pipeline từ tệp YAML này. Máy chạy được chọn ở khối <code>pool:</code> với dòng <code>vmImage: ubuntu-24.04</code>: đó là agent do Microsoft cung cấp (Microsoft-hosted agent). Bài này chỉ dùng cú pháp cơ bản (<code>trigger</code>, <code>pool</code>, <code>steps</code>); stage, environment và duyệt thủ công thuộc <a href="/courses/azure-devops/learn?lessonSlug=azd-9-4-service-connection">chương 9</a>.</p>
<pre><code class="language-yaml">trigger:
  branches:
    include:
      - main

pool:
  vmImage: ubuntu-24.04

steps:
  - checkout: self
  - script: npm ci
    displayName: Cài js-yaml
  - script: node check-data.mjs ./data.mjs
    displayName: Lab 6 rules
  - script: node report-plan.mjs ./data.mjs plan.fixed
    displayName: Plan report
  - script: node check-moc6.mjs moc6.yml ./data.mjs
    displayName: Milestone 6 card</code></pre>
<p>Đây là <code>js-yaml</code> đọc lại các tệp YAML của bài, chạy thật ở máy soạn: không lỗi thụt lề, và các bước đọc ra đúng thứ tự:</p>
<div class="out">azure-pipelines.yml: khoá cấp cao = trigger, pool, steps
  bước 1: checkout
  bước 2: Cài js-yaml
  bước 3: Lab 6 rules
  bước 4: Plan report
  bước 5: Milestone 6 card
moc6.yml: khoá cấp cao = topic, resourceGroup, tags, planDir, dataMap, whenVpsIsEnough, cleanup
moc6.example.yml: khoá cấp cao = topic, resourceGroup, tags, planDir, dataMap, whenVpsIsEnough, cleanup</div>
<div class="callout warn"><p><strong>Tổ chức mới có thể chưa được chạy agent của Microsoft.</strong> Nếu lần chạy đầu báo <code>No hosted parallelism has been purchased or granted</code>, tổ chức của bạn chưa có parallelism (số job chạy song song) miễn phí cho Microsoft-hosted agent. Có hai đường: xin cấp miễn phí qua form của Microsoft (được dẫn từ tài liệu Azure DevOps về parallel jobs; thường phải chờ vài ngày làm việc), hoặc dựng một self-hosted agent (agent chạy trên máy của bạn) rồi đổi <code>pool:</code> thành <code>name: &lt;tên-pool-của-bạn&gt;</code>. Trong lúc chờ, vẫn chạy các bộ kiểm ở máy bạn: kết quả giống hệt.</p></div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tổ chức Azure DevOps) — trên máy bạn, cần thấy:</strong> lần chạy đầu thường <em>đỏ</em>: bước "Lab 6 rules" đỏ chừng nào <code>data.mjs</code> còn hàm sai, bước "Milestone 6 card" đỏ chừng nào <code>moc6.yml</code> còn trống. Bước "Plan report" chạy trên <code>plan.fixed</code>: nó xanh khi bạn đã sửa thư mục đó sạch. <strong>Đạt khi:</strong> sau khi sửa xong cả ba, lần chạy kế tiếp xanh cả ba bước. Dựng hạ tầng thật bằng pipeline với service connection không bí mật là việc của chương 9.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — pipeline xanh là "kế hoạch đúng quy tắc", không phải "hạ tầng đúng".</strong> Ba bước trên chỉ đọc tệp JSON và YAML trong kho. Nếu ai đó vào cổng Azure bấm bật quyền truy cập công khai cho storage account của bạn, pipeline vẫn xanh vì tệp kế hoạch không đổi. Cách tránh: kế hoạch trong kho và trạng thái thật phải bị so với nhau định kỳ (đó là việc của Phần B làm bằng tay, và ở công ty là việc của Azure Policy, xem bài <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">1.5 Quản trị</a>).</p></div>

<h3>Dọn dẹp và đóng Mốc 6</h3>
<p>Kết thúc lab, xoá cả resource group trong một lệnh (script đã qua <code>shellcheck</code>, kết quả ngay dưới):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn: xoá cả resource group bằng một lệnh, rồi kiểm.
set -euo pipefail
az group delete --name rg-labflow-lab6 --yes --no-wait
sleep 60
az group exists --name rg-labflow-lab6</code></pre>
<div class="out">shellcheck 0.11.0: lab-6.sh, lab-6-sua.sh, lab-6-down.sh — không có cảnh báo</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có tài khoản Azure) — trên máy bạn, cần thấy:</strong> <code>az group delete … --no-wait</code> trả về ngay (không chờ xoá xong). Sau khoảng một phút (lệnh <code>sleep 60</code>), <code>az group exists</code> in <code>false</code> hoặc, nếu Azure chưa xoá xong, <code>true</code>: chạy lại <code>az group exists --name rg-labflow-lab6</code> vài phút sau. Một chi tiết cần biết: Key Vault bị xoá vẫn nằm trong trạng thái "đã xoá" (soft delete) đủ số ngày giữ bạn chọn (ở lab là 90 ngày) và <em>giữ chỗ tên</em>; vì vậy lần sau hãy dùng <code>SUFFIX</code> khác, hoặc dùng <code>az keyvault list-deleted</code> để xem (lệnh có trong bài 6.4). Bạn không bật purge protection ở lab này nên có thể <code>purge</code> nếu muốn. <strong>Đạt khi:</strong> <code>az group exists</code> in <code>false</code>, và trang Cost Management của bạn không còn tài nguyên nào của lab này.</p></div>

<h3>Bảng chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách chấm</th></tr></thead>
<tbody>
<tr><td><code>storageProblems</code> đúng: không báo nhầm <code>null</code> là "đã tắt", phân biệt <code>zone</code> và <code>region</code></td><td>1,5</td><td>Hai mươi sáu phép thử nhóm <code>storageProblems</code> đạt</td></tr>
<tr><td><code>sasProblems</code> đúng, kể cả khi tài khoản đã tắt Shared Key</td><td>1</td><td>Mười lăm phép thử đạt</td></tr>
<tr><td><code>lifecycleProblems</code> đúng và bạn vẽ lại được một đường thời gian bằng tay (ví dụ <code>anh-cu</code>)</td><td>1</td><td>Mười bốn phép thử đạt + đường thời gian trong README</td></tr>
<tr><td><code>dbProblems</code> đúng, kể cả ba mốc thời gian của khôi phục</td><td>1,5</td><td>Hai mươi mốt phép thử đạt</td></tr>
<tr><td><code>vaultProblems</code> đúng: tính quyền từ <code>dataActions</code>, có kế thừa phạm vi, không báo nhầm <code>JWT_SECRET_FILE</code></td><td>2</td><td>Ba mươi sáu phép thử đạt</td></tr>
<tr><td>Đúng 35 phát hiện trên <code>plan/</code>; <code>plan.fixed/</code> còn 0 và bạn giải thích được thứ tự sửa cùng lý do chọn GRS thay GZRS</td><td>1</td><td><code>report-plan.mjs</code> trên hai thư mục + README</td></tr>
<tr><td>Phần B: thấy bốn mã rồi sửa tới khi sạch, đã dọn resource group (hoặc nói rõ vì sao chưa làm)</td><td>1</td><td>Ảnh chụp audit trước/sau + <code>az group exists</code> in <code>false</code></td></tr>
<tr><td>Mốc 6: thẻ qua <code>check-moc6.mjs</code>, mỗi <code>why</code> nêu lý do cụ thể của đề tài</td><td>1</td><td>Đọc thẻ</td></tr>
</tbody>
</table>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li><strong>Thêm một mã mới.</strong> Viết <code>SAS_NO_IP_RANGE</code>: link SAS chia cho một văn phòng cố định nên thu hẹp theo dải IP (trang SAS của Microsoft có tham số <code>sip</code>). Thêm trường <code>ipRange</code> vào <code>plan/storage.json</code>, thêm phép thử, rồi viết vào README khi nào mã này sẽ báo nhầm (người học dùng mạng di động).</li>
<li><strong>Đo phí xoá sớm bằng tiền.</strong> Với giả định giá bạn tự đặt (đơn vị tuỳ ý, ghi rõ trong mã), dùng <code>earlyDeleteDays</code> để in "ba luật vòng đời của <code>plan/storage.json</code> làm tăng phí bao nhiêu ngày-lưu-trữ". Bài không chép giá thật của Azure; xem trang giá chính thức nếu bạn muốn số thật.</li>
<li><strong>Policy thay lời nhắc.</strong> Đọc <a href="/courses/azure-devops/learn?lessonSlug=azd-1-5-quan-tri">bài 1.5 Quản trị</a> và viết (chưa cần chạy) ý tưởng một Azure Policy khiến <code>PUBLIC_ACCESS_NOT_OFF</code> không thể xảy ra ngay từ lúc tạo. Policy chặn được <em>cấu hình</em> (cờ công khai, thiếu tag) nhưng không chặn được "ai đó nhập sai tên bí mật vào app setting".</li>
<li><strong>Chạy bộ kiểm trên một storage account chỉ-đọc.</strong> Nếu giảng viên cho bạn quyền Reader trên một resource group của lớp, viết script chạy <code>az storage account list</code> trên đó, ánh xạ vào dạng kế hoạch và tìm mọi tài khoản còn <code>allowBlobPublicAccess</code> khác <code>false</code>. Đây là việc thật của intern tuần thứ hai.</li>
</ul>

<h3>So với cuongthai.com — và khi nào chưa cần thứ này</h3>
<p>cuongthai.com hôm nay chạy trên một VPS: Docker Compose giữ web, API, PostgreSQL và Redis; ảnh và video nằm trên Cloudflare R2; bí mật nằm ở tệp <code>.env</code> trên VPS. Ở đó <em>không có</em> ba thứ lab này kiểm: không có vai "người đọc bí mật" tách khỏi "người ghi bí mật" (ai SSH vào được thì đọc được cả tệp), không có SAS với hạn tính bằng phút (R2 theo giao thức S3 có URL ký sẵn, bạn đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-4-presigned">Cloud AWS 2.4</a>), và không có "khoá chống xoá" hay chế độ giữ bản đã xoá của một dịch vụ managed. Một người vận hành, không khách hàng nào đòi kiểm toán: <code>.env</code> quyền chặt, ảnh trên R2 và một lịch sao lưu có <em>thử khôi phục</em> vẫn đủ.</p>
<p>Nhưng mục tiêu của bộ kiểm thì cuongthai.com đã từng cần. Ngày 10/10/2026, chạy test và dev ở máy cá nhân với khoá R2 thật khiến rác test nằm trên bucket production (phải dọn tay 98 tệp), và một lượt chạy tự động gửi email báo cáo thật ra ngoài. Cách sửa lúc đó là "hộp cát" lưu trữ và email khi không phải production, bắt buộc và tự bật cho test. Đó chính là ý của các mã <code>MISSING_TAGS</code> (có <code>env</code> để phân biệt) và <code>READ_BEYOND_NEED</code>/<code>WRITE_BEYOND_NEED</code> (một danh tính chỉ nên chạm được thứ nó cần): bộ kiểm trong lab là phiên bản "một kế hoạch, một cửa duyệt" của chốt đó. Khi nào đáng chuyển sang cơ chế của bài này: khi có người thứ hai cần đọc bí mật mà không được phép ghi, khi khách hàng yêu cầu truy vết ai đã mở két, hoặc khi bạn cần khôi phục CSDL về một thời điểm mà không tự dựng WAL archive. Câu hỏi cho chính bạn: lần cuối bạn khôi phục thử từ một bản sao lưu của cuongthai.com là khi nào, và có chạy được không?</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Tuần đầu của thực tập sinh DevOps ở dự án có tenant của khách hàng:</strong> bạn thường được cấp Reader hoặc Contributor ở <em>một</em> resource group, không phải subscription. Việc đầu tiên không phải tạo gì, mà là <em>đọc</em>: chạy <code>az storage account list</code> và <code>az keyvault list</code> trong phạm vi được cấp, mở từng tài nguyên xem tag chủ sở hữu, hồ sơ công khai, sao lưu. Bộ kiểm trong lab chính là bản tự động hoá của buổi đọc đó.</li>
<li><strong>Tag và quy ước tên:</strong> mọi tài nguyên có tag chủ sở hữu, môi trường, chi phí (bài 1.5); tên theo quy ước của khách, nên <code>BAD_ACCOUNT_NAME</code> ở công ty thường là "sai quy ước", không chỉ "sai ký tự".</li>
<li><strong>Chặn từ gốc:</strong> Azure Policy chặn cờ công khai và thiếu tag lúc tạo; kiểm tra kế hoạch (như bộ kiểm lab) chạy ở pull request; Pull request còn gắn work item của Azure Boards để khách truy vết "ai đổi gì, vì sao".</li>
<li><strong>Quyền cho nhóm, không cho từng người:</strong> role dữ liệu Key Vault gán cho group Entra (pipeline = một managed identity hoặc service principal có Secrets Officer; app = managed identity có Secrets User). Người thật có role Reader; ai cần đọc bí mật để gỡ lỗi thì xin quyền có thời hạn.</li>
<li><strong>Sao lưu có diễn tập:</strong> production có khoá chống xoá và một lịch diễn tập khôi phục ghi lại; kết quả diễn tập nằm trong wiki dự án.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Intern/fresher) "Em chia sẻ một ảnh trong Blob Storage cho khách xem trong 10 phút thì làm thế nào, và vì sao không bật công khai container?"</strong> <em>Trả lời mẫu:</em> ký một user delegation SAS cho đúng blob đó, quyền chỉ đọc, hạn 10 phút, chỉ HTTPS; container và tài khoản giữ riêng tư. Công khai là "ai biết URL cũng đọc, mãi mãi". <em>Đào sâu:</em> "Lỡ phát nhầm thì thu hồi thế nào?" — user delegation SAS thu hồi bằng cách thu hồi user delegation key (<code>az storage account revoke-delegation-keys</code>) hoặc chờ hết hạn ngắn; account SAS thì phải đổi account key (mọi SAS và app dùng key đó hỏng cùng lúc). <em>Lỗi hay gặp:</em> nói "SAS thu hồi được từng cái một" (chỉ đúng với service SAS gắn stored access policy) hoặc đặt hạn "cho chắc" một năm.</li>
<li><strong>(Intern/fresher) "Owner của subscription có đọc được bí mật trong Key Vault không?"</strong> <em>Trả lời mẫu:</em> với két dùng RBAC thì mặc định không: Owner có quyền quản lý tài nguyên (<code>actions</code>) nhưng quyền đọc nội dung bí mật là <code>dataActions</code> của role như Key Vault Secrets User. <em>Đào sâu:</em> "Vậy Owner có bị chặn hẳn không?" — không: Owner có thể tự gán role dữ liệu cho mình, nhưng hành động đó ghi dấu vết, nên nó là cửa có chuông chứ không phải tường. <em>Lỗi hay gặp:</em> trả lời "có, Owner làm được mọi thứ" (nhầm hai mặt phẳng).</li>
<li><strong>(1–2 năm) "Em bật sao lưu PostgreSQL 14 ngày rồi. Làm sao biết khôi phục được?"</strong> <em>Trả lời mẫu:</em> bật chưa đủ; phải diễn tập: khôi phục theo thời điểm ra một server <em>mới</em> (khôi phục luôn tạo server mới), kiểm số dòng và phép thử ứng dụng, ghi thời gian thực tế. Mốc phải nằm trong khoảng giữ 7–35 ngày. <em>Đào sâu:</em> "Nếu cần sống sót khi cả vùng ngừng thì sao?" — sao lưu geo-redundant phải chọn lúc tạo server; không có thì phải dựng lại bằng đường khác. <em>Lỗi hay gặp:</em> hứa "khôi phục đè lên server cũ" (trái với cách hoạt động) hoặc đã bật geo nhưng chưa bao giờ thử.</li>
<li><strong>(3+ năm) "Làm sao để lỗi cấu hình kiểu 'bucket công khai' không lọt production?"</strong> <em>Trả lời mẫu:</em> nhiều lớp: Azure Policy từ chối cờ công khai và thiếu tag lúc tạo (chặn cấu hình); kiểm kế hoạch IaC ở pull request (bắt sớm, dễ đọc); audit định kỳ trạng thái thật (bắt lệch giữa kế hoạch và thực tế, ví dụ ai bấm tay ở cổng); và cảnh báo khi có ai đổi. <em>Đào sâu:</em> "Policy áp lên tài nguyên đã có thì sao?" — tuỳ hiệu ứng: có thể chỉ báo không tuân thủ, và sửa tài nguyên cũ cần một bước khắc phục riêng; đọc trang Azure Policy trước khi hứa. <em>Lỗi hay gặp:</em> chỉ nêu một lớp, hoặc tin pipeline xanh nghĩa là hạ tầng thật đúng.</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đây là <code>data.solution.mjs</code> (đổi tên thành <code>data.mjs</code> để chạy bộ kiểm). Đọc <em>sau</em> khi bạn đã tự làm; chú ý ba quyết định thiết kế được giải thích ngay dưới mã:</p>
<pre><code class="language-javascript">// data.mjs — năm hàm kiểm kế hoạch dữ liệu của LabFlow trên Azure (LỜI GIẢI THAM KHẢO).
// Đây là quy tắc CỦA LAB, rút từ bài 6.1–6.4; không phải danh sách đầy đủ của Azure.

// Số ngày tối thiểu một blob nên ở yên trong tầng (bài 6.1/6.2). Hot không có mốc.
export const MIN_DAYS = { hot: 0, cool: 30, cold: 90, archive: 180 };

// Số ngày còn thiếu so với mốc tối thiểu: ở lại ageDays rồi xoá/đổi tầng thì bị tính phí "phần còn lại".
export function earlyDeleteDays(tier, ageDays) {
  return Math.max(0, (MIN_DAYS[tier] ?? 0) - ageDays);
}

// ---- 1. storageProblems(account) -------------------------------------------------
const REGION_SKU = /GRS|GZRS/;
const ZONE_SKU = /ZRS/;
export function storageProblems(a) {
  const p = [];
  if (!/^[a-z0-9]{3,24}$/.test(a.name ?? '')) p.push('BAD_ACCOUNT_NAME');
  if (a.allowBlobPublicAccess !== false) p.push('PUBLIC_ACCESS_NOT_OFF');
  if (a.allowSharedKeyAccess !== false) p.push('SHARED_KEY_NOT_OFF');
  if (!['TLS1_2', 'TLS1_3'].includes(a.minTlsVersion)) p.push('TLS_TOO_OLD');
  if ((a.containers ?? []).some((c) =&gt; ['blob', 'container'].includes(c.publicAccess))) p.push('CONTAINER_PUBLIC');
  const tags = a.tags ?? {};
  if (!['project', 'owner', 'env'].every((k) =&gt; typeof tags[k] === 'string' &amp;&amp; tags[k].trim() !== '')) p.push('MISSING_TAGS');
  const sku = a.sku ?? '';
  if (a.survive === 'zone' &amp;&amp; !ZONE_SKU.test(sku)) p.push('REDUNDANCY_TOO_WEAK');
  if (a.survive === 'region' &amp;&amp; !REGION_SKU.test(sku)) p.push('REDUNDANCY_TOO_WEAK');
  if (!(Number.isInteger(a.blobSoftDeleteDays) &amp;&amp; a.blobSoftDeleteDays &gt;= 1 &amp;&amp; a.blobSoftDeleteDays &lt;= 365)) p.push('NO_SOFT_DELETE');
  return p;
}

// ---- 2. sasProblems(sas, account) ------------------------------------------------
export const SAS_MAX_MINUTES = 60; // ngưỡng của LAB, không phải giới hạn của Azure
export function sasProblems(s, a = {}) {
  const p = [];
  if (s.type !== 'userDelegation') p.push('SAS_NOT_USER_DELEGATION');
  if (!(s.minutes &gt; 0 &amp;&amp; s.minutes &lt;= SAS_MAX_MINUTES)) p.push('SAS_TOO_LONG');
  const allowed = s.need === 'write' ? 'cw' : 'r';
  const perms = [...(s.permissions ?? '')];
  if (perms.length === 0 || perms.some((c) =&gt; !allowed.includes(c))) p.push('SAS_TOO_MANY_PERMISSIONS');
  if (s.protocol !== 'https') p.push('SAS_HTTP_ALLOWED');
  if (s.scope !== 'blob') p.push('SAS_SCOPE_TOO_WIDE');
  if (['account', 'service'].includes(s.type) &amp;&amp; a.allowSharedKeyAccess === false) p.push('SAS_BLOCKED_BY_SHARED_KEY_OFF');
  return p;
}

// ---- 3. lifecycleProblems(rule, account) -----------------------------------------
export function lifecycleProblems(r, a = {}) {
  const p = [];
  const cool = r.tierToCool, arch = r.tierToArchive, del = r.delete;
  if (arch !== undefined &amp;&amp; ZONE_SKU.test(a.sku ?? '')) p.push('ARCHIVE_WITH_ZRS');
  // đoạn ở Cool: từ cool tới lúc đi tiếp (archive hoặc xoá, cái nào tới trước)
  if (cool !== undefined) {
    const leave = Math.min(arch ?? Infinity, del ?? Infinity);
    if (Number.isFinite(leave) &amp;&amp; earlyDeleteDays('cool', leave - cool) &gt; 0) {
      p.push(leave === del &amp;&amp; !(arch !== undefined &amp;&amp; arch &lt;= del) ? 'DELETE_BEFORE_MIN_RETENTION' : 'LEAVES_TIER_EARLY');
    }
  }
  // đoạn ở Archive: chỉ có thể rời bằng cách xoá
  if (arch !== undefined &amp;&amp; del !== undefined &amp;&amp; earlyDeleteDays('archive', del - arch) &gt; 0) p.push('DELETE_BEFORE_MIN_RETENTION');
  return [...new Set(p)];
}

// ---- 4. dbProblems(db) -----------------------------------------------------------
const toNum = (ip) =&gt; ip.split('.').reduce((n, x) =&gt; n * 256 + Number(x), 0);
export function dbProblems(d) {
  const p = [];
  const days = d.backupRetentionDays;
  if (!(Number.isInteger(days) &amp;&amp; days &gt;= 7 &amp;&amp; days &lt;= 35)) p.push('BACKUP_RETENTION_OUT_OF_RANGE');
  if (d.requirements?.geoBackup &amp;&amp; d.geoRedundantBackup !== true) p.push('GEO_BACKUP_OFF');
  if (d.env === 'production' &amp;&amp; d.deleteLock !== true) p.push('NO_DELETE_LOCK');
  const n = d.network ?? {};
  if ((n.firewall ?? []).some((r) =&gt; toNum(r.start) === 0 &amp;&amp; toNum(r.end) === 0xffffffff)) p.push('FIREWALL_OPEN_TO_WORLD');
  if (d.env === 'production' &amp;&amp; n.mode === 'public' &amp;&amp; !n.privateEndpoint) p.push('PROD_PUBLIC_ONLY');
  if (n.mode === 'vnet') {
    if (!(n.subnetPrefixLength &lt;= 28)) p.push('SUBNET_TOO_SMALL');
    if (n.delegation !== 'Microsoft.DBforPostgreSQL/flexibleServers') p.push('SUBNET_NOT_DELEGATED');
    if (!(n.privateDnsZone ?? '').endsWith('postgres.database.azure.com')) p.push('DNS_ZONE_SUFFIX_BAD');
  }
  const r = d.restoreDrill;
  if (d.env === 'production' &amp;&amp; !r) p.push('NO_RESTORE_DRILL');
  if (r) {
    const asked = Date.parse(r.requestedAt), target = Date.parse(r.targetTime);
    if (target &gt; asked) p.push('RESTORE_TARGET_IN_FUTURE');
    else if (Number.isInteger(days) &amp;&amp; target &lt; asked - days * 86400000) p.push('RESTORE_BEFORE_RETENTION');
    if (r.newServerName === d.name) p.push('RESTORE_REUSES_NAME');
  }
  return p;
}

// ---- 5. vaultProblems(vault, roles) ----------------------------------------------
export const READ_SECRET = 'Microsoft.KeyVault/vaults/secrets/getSecret/action';
export const WRITE_SECRET = 'Microsoft.KeyVault/vaults/secrets/setSecret/action';
const rx = (pat) =&gt; new RegExp('^' + pat.split('*').map((x) =&gt; x.replace(/[.+?^&#36;{}()|[&#92;]&#92;&#92;/]/g, '&#92;&#92;$&amp;')).join('.*') + '$', 'i');
export function roleAllows(role, action) {
  if (!role) return false;
  const yes = (role.dataActions ?? []).some((x) =&gt; rx(x).test(action));
  const no = (role.notDataActions ?? []).some((x) =&gt; rx(x).test(action));
  return yes &amp;&amp; !no;
}
const covers = (scope, id) =&gt; {
  const s = scope.toLowerCase(), v = id.toLowerCase();
  return v === s || v.startsWith(s + '/');
};
export function vaultProblems(v, roles) {
  const p = [];
  if (!/^(?!.*--)[A-Za-z][A-Za-z0-9-]{1,22}[A-Za-z0-9]$/.test(v.name ?? '')) p.push('BAD_VAULT_NAME');
  if (v.enableRbacAuthorization !== true) p.push('RBAC_MODEL_OFF');
  const rd = v.softDeleteRetentionDays;
  if (!(Number.isInteger(rd) &amp;&amp; rd &gt;= 7 &amp;&amp; rd &lt;= 90)) p.push('SOFT_DELETE_RETENTION_BAD');
  if (v.env === 'production' &amp;&amp; v.purgeProtection !== true) p.push('PROD_NO_PURGE_PROTECTION');
  if (v.env === 'lab' &amp;&amp; v.purgeProtection === true) p.push('LAB_PURGE_PROTECTION_ON');
  if (v.auditLog !== true) p.push('NO_AUDIT_LOG');
  // quyền thật = các role gán ở phạm vi CHỨA vault, tính theo dataActions
  const who = new Map();
  for (const a of v.assignments ?? []) {
    if (!covers(a.scope, v.id)) continue;
    const key = a.principal;
    const g = who.get(key) ?? { need: a.need, read: false, write: false };
    const role = roles[a.role];
    g.read ||= roleAllows(role, READ_SECRET);
    g.write ||= roleAllows(role, WRITE_SECRET);
    who.set(key, g);
  }
  for (const a of v.assignments ?? []) if (!who.has(a.principal)) who.set(a.principal, { need: a.need, read: false, write: false });
  for (const g of who.values()) {
    if (g.need === 'read' &amp;&amp; !g.read) p.push('CANNOT_READ_SECRET');
    if (g.need === 'write' &amp;&amp; !g.write) p.push('CANNOT_WRITE_SECRET');
    if (g.need === 'read' &amp;&amp; g.write) p.push('WRITE_BEYOND_NEED');
    if (g.need === 'none' &amp;&amp; (g.read || g.write)) p.push('READ_BEYOND_NEED');
  }
  if ((v.secrets ?? []).some((s) =&gt; !s.expiresOn)) p.push('SECRET_NO_EXPIRY');
  const names = new Set((v.secrets ?? []).map((s) =&gt; s.name));
  for (const s of v.appSettings ?? []) {
    const m = /^@Microsoft&#92;.KeyVault&#92;(SecretUri=https:&#92;/&#92;/([^/]+)&#92;/secrets&#92;/([^/)]+)(?:&#92;/([^/)]+))?&#92;)$/.exec(s.value ?? '');
    if (!m) {
      if (/(PASSWORD|SECRET|TOKEN|KEY|DATABASE_URL|CONNECTION_STRING)/i.test(s.name) &amp;&amp; !/_FILE$/i.test(s.name)) p.push('PLAIN_SECRET_SETTING');
      continue;
    }
    if (m[3]) p.push('REF_PINNED_VERSION');
    if (m[1].toLowerCase() !== &#96;&#36;{v.name}.vault.azure.net&#96;.toLowerCase()) p.push('REF_WRONG_VAULT');
    else if (!names.has(m[2])) p.push('REF_TO_MISSING_SECRET');
  }
  return [...new Set(p)];
}</code></pre>
<p>Chạy bộ kiểm trên lời giải (chạy thật):</p>
<div class="out">✓ storageProblems: 26/26
✓ sasProblems: 15/15
✓ lifecycleProblems: 14/14
✓ earlyDeleteDays: 3/3
✓ dbProblems: 21/21
✓ vaultProblems: 36/36
Tổng: 115/115</div>
<p>Ba quyết định thiết kế đáng nhớ. <strong>Một:</strong> <code>storageProblems</code> viết theo hướng "chỉ giá trị này đạt", nên <code>null</code> và giá trị thiếu tự rơi vào lỗi mà không cần nghĩ tới từng trường hợp. <strong>Hai:</strong> <code>lifecycleProblems</code> không dùng con số cứng mà tính độ dài từng đoạn ở từng tầng rồi hỏi <code>earlyDeleteDays</code>; đó là lý do xoá ngày 10 không qua tầng lạnh <em>không</em> bị báo. <strong>Ba:</strong> <code>vaultProblems</code> gộp quyền của một người từ mọi role áp dụng được (vòng lặp đầu), <em>rồi mới</em> so với <code>need</code>; nếu so từng role một, người có Reader + Secrets User sẽ bị báo thiếu quyền oan. Và một dòng nên để ý: ở cuối vòng lặp thứ hai, những người chỉ có role ở phạm vi không chứa két vẫn được đưa vào bảng với quyền rỗng, nên nhu cầu của họ vẫn bị xét.</p>
<p>Cuối cùng, bản <code>plan.fixed/</code> sạch (qua <code>report-plan.mjs</code>, chạy thật):</p>
<div class="out">Tổng: 0 phát hiện, 0 mã khác nhau</div>
<p>Những thay đổi chính so với <code>plan/</code>: tên tài khoản <code>stlabflowprod01</code>, SKU <code>Standard_GRS</code> (giữ Archive), cả hai cờ công khai và Shared Key là <code>false</code>, soft delete 14 ngày, SAS đầu tiên đổi sang user delegation 15 phút một blob; luật <code>tam</code> bỏ chuyển tầng (chỉ xoá), hai luật còn lại 30 ngày/90 ngày và xoá sau 400 ngày; CSDL chuyển sang VNet integration (subnet /28 uỷ quyền, private DNS zone đúng đuôi), giữ sao lưu 14 ngày có geo, khoá chống xoá, và khôi phục thử ra tên mới về mốc một giờ trước; két đổi tên ngắn hơn, RBAC, soft delete 90 ngày, purge protection, mọi bí mật có hạn, app setting là tham chiếu không ghim.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chép <code>data.mjs</code>, <code>check-data.mjs</code>, <code>roles.json</code> vào một thư mục mới và chạy <code>node check-data.mjs ./data.mjs</code>; ghi lại số phép thử đạt (kỳ vọng 45/115).</li><li>Sửa <code>storageProblems</code> cho xanh nhóm 26 phép thử rồi chạy lại; ghi số mới.</li><li>Sửa <code>lifecycleProblems</code>; tự vẽ tay đường thời gian của luật <code>anh-cu</code> (Cool ngày 7, Archive ngày 40, xoá ngày 100) và ghi số ngày ở mỗi tầng.</li><li>Sửa <code>vaultProblems</code> tới khi xanh, rồi chạy <code>node report-plan.mjs ./data.mjs plan</code> và đếm số phát hiện.</li></ol><p><strong>Đạt khi:</strong> <code>node check-data.mjs ./data.mjs</code> in <code>Tổng: 115/115</code> và <code>report-plan.mjs</code> in <code>Tổng: 35 phát hiện, 34 mã khác nhau</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Data plane (mặt phẳng dữ liệu)</span><span class="v">Nơi đọc/ghi nội dung (blob, bí mật); quyền ở <code>dataActions</code> của role</span></div>
<div class="kv"><span class="k">Control plane (mặt phẳng điều khiển)</span><span class="v">Nơi tạo/sửa/xoá tài nguyên; quyền ở <code>actions</code> của role</span></div>
<div class="kv"><span class="k">User delegation SAS (SAS uỷ quyền người dùng)</span><span class="v">Link có hạn ký bằng danh tính Entra, loại SAS nên dùng</span></div>
<div class="kv"><span class="k">Early deletion fee (phí xoá sớm)</span><span class="v">Phí khi xoá hoặc đổi tầng trước mốc tối thiểu 30/90/180 ngày của Cool/Cold/Archive</span></div>
<div class="kv"><span class="k">Soft delete (xoá mềm)</span><span class="v">Giữ bản đã xoá một số ngày để khôi phục được</span></div>
<div class="kv"><span class="k">Purge protection (chặn xoá hẳn)</span><span class="v">Chặn mọi người xoá hẳn trước hạn; bật rồi không tắt lại được</span></div>
<div class="kv"><span class="k">Point-in-time restore, PITR (khôi phục theo thời điểm)</span><span class="v">Quay CSDL về một mốc trong khoảng giữ; luôn ra server mới</span></div>
<div class="kv"><span class="k">Restore drill (diễn tập khôi phục)</span><span class="v">Khôi phục thử thật để biết sao lưu dùng được và mất bao lâu</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Lab chương 6 biến bốn bài thành một bộ kiểm: máy đọc kế hoạch dữ liệu và bí mật rồi chỉ ra lỗi trước khi bạn tạo tài nguyên.</li>
<li>Viết quy tắc theo hướng "chỉ giá trị này đạt" để <code>null</code> và giá trị thiếu tự thành lỗi.</li>
<li>Quyền bí mật tính từ <code>dataActions</code> của role gán ở phạm vi chứa két, cộng dồn nhiều role; Owner/Contributor không tự đọc được bí mật.</li>
<li>Chi phí vòng đời đến từ độ dài từng đoạn ở từng tầng; sống sót mất vùng bằng GZRS sẽ chặn Archive, GRS thì không.</li>
<li>Sao lưu chỉ có giá trị khi đã diễn tập khôi phục: ra server mới, trong khoảng giữ 7–35 ngày.</li>
<li>Pipeline xanh nghĩa là kế hoạch đúng quy tắc, chưa phải hạ tầng thật đúng; Phần B và Azure Policy lo nửa còn lại, và lab nào cũng kết thúc bằng xoá resource group.</li>
</ul>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/storage/common/storage-sas-overview" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grant limited access with SAS — tổng quan SAS</span><span class="lc-sub">Ba loại SAS, nguyên tắc hạn ngắn và quyền tối thiểu: cơ sở của <code>sasProblems</code>.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/storage/blobs/access-tiers-overview" target="_blank" rel="noopener">
  <span class="lc-ico">🗄</span>
  <span class="lc-body"><span class="lc-title">Access tiers for blob data</span><span class="lc-sub">Mốc 30/90/180 ngày, phí xoá sớm và danh sách loại tài khoản không hỗ trợ Archive.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/postgresql/backup-restore/concepts-backup-restore" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Backup and restore trong Flexible Server</span><span class="lc-sub">Thời gian giữ, khôi phục theo thời điểm ra server mới, sao lưu geo.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/key-vault/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Azure Key Vault — tài liệu</span><span class="lc-sub">Điểm vào cho RBAC guide, soft delete, xoay bí mật và giới hạn dịch vụ.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">AWS ↔ Azure service comparison</span><span class="lc-sub">Bảng đối chiếu chính thức S3/RDS/Secrets Manager với Blob/Flexible Server/Key Vault.</span></span>
</a>
<p>Làm xong lab, sang <a href="/courses/azure-devops/learn?lessonSlug=azd-6-6-quiz">bài 6.6 — Kiểm tra chương 6</a>. Chương 7 sẽ dạy cách <em>nhìn thấy</em> những thứ này khi chúng chạy (Azure Monitor và cảnh báo).</p>
</div>
`,
    },
    {
      title: "6.6 — Chapter 6 quiz (8 questions)|||6.6 — Kiểm tra chương 6 (8 câu)",
      slug: "azd-6-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "8 câu tình huống ôn lại Chương 6: công tắc truy cập ẩn danh, thu hồi SAS theo loại, GZRS với Archive, xoá container và failover, khôi phục PostgreSQL ra server mới, DNS của VNet integration, role dữ liệu Key Vault, tham chiếu ghim phiên bản.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.6 · Quiz</span>
<h2>Before data and secrets go to production on Azure, you can say who may read them, how they come back after a mistake and why a rotation did not arrive</h2>
<p class="lead">Eight situations from Chapter 6 (Storage and SAS, redundancy and lifecycle, PostgreSQL Flexible Server, Key Vault, and the lab). You have 12 minutes. Read the setting or the number in each question before you choose, then read every explanation, including those you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say which two switches decide anonymous access to a blob, and which one wins.</li>
<li>I can say how each SAS type is revoked (user delegation key, stored access policy, account key) and which one breaks the apps.</li>
<li>I can tell what redundancy (LRS, ZRS, GRS, GZRS) protects against, what it does not protect against, and which setting cannot go with the Archive tier.</li>
<li>I can name the safety net that brings back a deleted container (container soft delete) and say why failover is not one of them.</li>
<li>I can explain why a point-in-time restore of PostgreSQL always creates a new server, and why a peered VM can fail on DNS and not on the password.</li>
<li>I can choose the smallest Key Vault data role for an app, and spot a reference that pins a version so that rotation never arrives.</li>
</ul>
<p>Unsure about a line? Reopen that lesson first: <a href="/courses/azure-devops/learn?lessonSlug=azd-6-1-storage">6.1 Storage and Blob</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-6-2-du-phong-files">6.2 Redundancy and lifecycle</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-6-3-database">6.3 Managed databases</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">6.4 Key Vault</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-6-5-lab">6.5 Lab 6</a>.</p>
<h3>The thread of the chapter in one picture</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">6.1</span><span class="lz-t">Who may enter</span><span class="lz-d">Two switches for anonymous access (the account wins); SAS short and narrow; revoke by type; Shared Key off.</span></div><div class="lz-step"><span class="lz-k">6.2</span><span class="lz-t">What survives</span><span class="lz-d">Redundancy covers hardware, zone and region failures, not a delete; soft delete and versioning cover the delete; Archive does not go with ZRS/GZRS.</span></div><div class="lz-step"><span class="lz-k">6.3</span><span class="lz-t">The database</span><span class="lz-d">Restore always makes a new server; pick the network kind before creating; a name that does not resolve is a DNS problem.</span></div><div class="lz-step"><span class="lz-k">6.4</span><span class="lz-t">The secrets</span><span class="lz-d">Data roles are separate from management roles; references without a version follow rotation, and a reference that pins a version does not.</span></div><div class="lz-step"><span class="lz-k">6.5</span><span class="lz-t">The lab</span><span class="lz-d">A checker reads the plan files and flags storage, lifecycle, database and vault mistakes before you pay for them.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — trusting the word "redundant", "private" or "owner".</strong> Each of these words promises less than it sounds like. Redundant copies the delete as well; private mode still needs DNS linked to every client network; Owner manages the vault but does not read what is inside. Before you answer, ask what exactly the feature protects against, then check the setting or the role that was actually given.</p></div>
<h3>How to use your score</h3>
<p>This is a study check, not a certification exam. For each wrong answer, write one sentence saying why the option you picked is false, then reread the matching section or rerun the command of that lesson. At work or in an interview, saying "I would first check which switch, which role or which version the request really meets" is a better answer than a guess.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/storage/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Azure Storage documentation</span><span class="lc-sub">SAS, public access, redundancy, tiers and lifecycle, the official source for questions 1 to 4.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/postgresql/backup-restore/concepts-backup-restore" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Backup and restore in Azure Database for PostgreSQL Flexible Server</span><span class="lc-sub">Retention window, point-in-time restore into a new server, the official source for question 5.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/concepts-networking-private-link" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Private networking for Azure Database for PostgreSQL Flexible Server</span><span class="lc-sub">VNet integration, private DNS zone and which clients can resolve the server name, the official source for question 6.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/key-vault/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Azure Key Vault documentation</span><span class="lc-sub">Azure RBAC for data roles and secret references, the official source for questions 7 and 8.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — AWS to Azure services comparison</span><span class="lc-sub">The official map between S3 and Blob, RDS and Azure Database, Secrets Manager and Key Vault, useful when you explain this chapter to someone who knows AWS.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.6 · Kiểm tra</span>
<h2>Trước khi dữ liệu và bí mật lên production trên Azure, bạn nói được ai được đọc chúng, lấy lại bằng cách nào khi lỡ tay và vì sao một lần xoay bí mật không tới nơi</h2>
<p class="lead">Tám tình huống rút từ Chương 6 (Storage và SAS, dự phòng và vòng đời, PostgreSQL Flexible Server, Key Vault, và lab). Bạn có 12 phút. Đọc kỹ cài đặt hoặc con số trong câu hỏi rồi mới chọn, làm xong đọc mọi phần giải thích, kể cả câu đã đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được hai công tắc nào quyết định truy cập ẩn danh vào một blob, và công tắc nào thắng.</li>
<li>Tôi nói được mỗi loại SAS được thu hồi thế nào (user delegation key: khoá uỷ quyền người dùng, stored access policy: chính sách truy cập đã lưu, account key: khoá tài khoản) và loại nào làm hỏng các app.</li>
<li>Tôi nói được dự phòng (LRS, ZRS, GRS, GZRS) chống được gì, không chống được gì, và cài đặt nào không đi cùng tầng Archive.</li>
<li>Tôi kể được lưới cứu container đã xoá (container soft delete: xoá mềm container) và nói được vì sao failover (chuyển sang vùng phụ) không phải lưới đó.</li>
<li>Tôi giải thích được vì sao khôi phục theo thời điểm của PostgreSQL luôn tạo server mới, và vì sao một VM đã peering (nối hai mạng) có thể hỏng vì DNS chứ không phải vì mật khẩu.</li>
<li>Tôi chọn được role dữ liệu Key Vault nhỏ nhất cho một app, và nhận ra tham chiếu ghim phiên bản làm lần xoay bí mật không bao giờ tới nơi.</li>
</ul>
<p>Dòng nào còn ngờ ngợ thì mở lại bài đó trước: <a href="/courses/azure-devops/learn?lessonSlug=azd-6-1-storage">6.1 Storage và Blob</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-6-2-du-phong-files">6.2 Dự phòng và vòng đời</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-6-3-database">6.3 CSDL managed</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-6-4-key-vault">6.4 Key Vault</a>, <a href="/courses/azure-devops/learn?lessonSlug=azd-6-5-lab">6.5 Lab 6</a>.</p>
<h3>Mạch của cả chương trong một hình</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">6.1</span><span class="lz-t">Ai được vào</span><span class="lz-d">Hai công tắc cho truy cập ẩn danh (cấp tài khoản thắng); SAS ngắn và hẹp; thu hồi theo loại; tắt Shared Key.</span></div><div class="lz-step"><span class="lz-k">6.2</span><span class="lz-t">Cái gì sống sót</span><span class="lz-d">Dự phòng chống hỏng phần cứng, zone, vùng chứ không chống lệnh xoá; soft delete và versioning chống lệnh xoá; Archive không đi cùng ZRS/GZRS.</span></div><div class="lz-step"><span class="lz-k">6.3</span><span class="lz-t">CSDL</span><span class="lz-d">Khôi phục luôn ra server mới; chọn kiểu mạng trước khi tạo; tên không phân giải được là chuyện DNS.</span></div><div class="lz-step"><span class="lz-k">6.4</span><span class="lz-t">Bí mật</span><span class="lz-d">Role dữ liệu tách khỏi role quản lý; tham chiếu không kèm phiên bản thì theo lần xoay, còn tham chiếu ghim phiên bản thì không.</span></div><div class="lz-step"><span class="lz-k">6.5</span><span class="lz-t">Lab</span><span class="lz-d">Bộ kiểm đọc tệp kế hoạch và báo lỗi storage, vòng đời, CSDL, két trước khi bạn trả tiền.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin vào chữ "dự phòng", "riêng tư" hay "Owner".</strong> Mỗi chữ này hứa ít hơn nghe có vẻ. Dự phòng sao chép cả lệnh xoá; chế độ riêng tư vẫn cần DNS nối với mọi mạng máy khách; Owner quản lý két nhưng không đọc được thứ bên trong. Trước khi chọn, hãy hỏi tính năng này chống chính xác điều gì, rồi kiểm cài đặt hoặc role thực sự đã được cấp.</p></div>
<h3>Dùng điểm số thế nào</h3>
<p>Đây là bài tự kiểm để học, không phải đề thi chứng chỉ. Mỗi câu sai, viết một câu nói vì sao phương án bạn chọn là sai, rồi đọc lại phần tương ứng hoặc chạy lại lệnh của bài đó. Đi làm hay phỏng vấn, trả lời "em sẽ kiểm trước xem yêu cầu đó thực sự gặp công tắc nào, role nào, phiên bản nào" tốt hơn là đoán.</p>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/storage/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Tài liệu Azure Storage</span><span class="lc-sub">SAS, truy cập công khai, dự phòng, tầng lưu và vòng đời, nguồn chính thức cho câu 1 đến 4.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/postgresql/backup-restore/concepts-backup-restore" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Sao lưu và khôi phục trong Azure Database for PostgreSQL Flexible Server</span><span class="lc-sub">Thời gian giữ, khôi phục theo thời điểm ra server mới, nguồn chính thức cho câu 5.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/concepts-networking-private-link" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Mạng riêng cho Azure Database for PostgreSQL Flexible Server</span><span class="lc-sub">VNet integration, private DNS zone và máy khách nào phân giải được tên server, nguồn chính thức cho câu 6.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/key-vault/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Tài liệu Azure Key Vault</span><span class="lc-sub">Azure RBAC cho role dữ liệu và tham chiếu bí mật, nguồn chính thức cho câu 7 và 8.</span></span>
</a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/architecture/aws-professional/services" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">Microsoft Learn — Đối chiếu dịch vụ AWS và Azure</span><span class="lc-sub">Bản đồ chính thức giữa S3 và Blob, RDS và Azure Database, Secrets Manager và Key Vault, hữu ích khi bạn giải thích chương này cho người đã biết AWS.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A storage account has allowBlobPublicAccess = false. Its container anh was earlier set with --public-access container, and nobody changed that setting. A customer opens https://<account>.blob.core.windows.net/anh/phong-a1.jpg without signing in. What happens?|||Một storage account có allowBlobPublicAccess = false. Container anh trước đó được đặt --public-access container và chưa ai sửa cài đặt này. Khách mở https://<account>.blob.core.windows.net/anh/phong-a1.jpg mà không đăng nhập. Chuyện gì xảy ra?",
            "options": [
              "The blob is readable, and the customer can also list every file in anh, because the container setting is container|||Blob đọc được, khách còn liệt kê được mọi tệp trong anh, vì cài đặt của container là container",
              "The blob is readable only by someone who already knows its name, because the setting works like blob and not like container|||Blob chỉ đọc được với người đã biết tên nó, vì cài đặt hoạt động như blob chứ không như container",
              "The request is refused: the account switch overrides the container setting, which stays but does nothing|||Yêu cầu bị từ chối: công tắc cấp tài khoản thắng, cài đặt container còn đó nhưng vô tác dụng",
              "The request is refused, but only after someone removes the public-access setting from the container first|||Yêu cầu bị từ chối, nhưng chỉ sau khi ai đó gỡ cài đặt public-access khỏi container trước"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Anonymous access has two switches and both must allow it. When the account switch is false, no container of the account receives anonymous requests, and the Microsoft page says the container setting is not erased: it simply stops mattering and the anonymous request is refused. Option D is the tempting one: it assumes the container setting must be cleaned before the account switch works, which is not the case. Options A and B describe what the container setting alone would do if the account allowed it. Lesson 6.1.|||Truy cập ẩn danh có hai công tắc và cả hai phải cho phép. Khi công tắc cấp tài khoản là false, không container nào của tài khoản nhận được yêu cầu ẩn danh; trang Microsoft nói cài đặt của container không bị xoá, nó chỉ hết tác dụng và yêu cầu ẩn danh bị từ chối. Phương án D là cái bẫy dễ chọn nhất: nó cho rằng phải dọn cài đặt container thì công tắc tài khoản mới có tác dụng, mà thực tế không cần. Phương án A và B mô tả điều cài đặt container tự nó sẽ làm nếu tài khoản cho phép. Bài 6.1."
          },
          {
            "question": "An account SAS (signed with the account key, no stored access policy) was pasted into a public repository. Its expiry is the year 2046 and it covers all containers with read and write. You must kill it today without waiting. What is the correct first move?|||Một account SAS (ký bằng account key, không có stored access policy) bị dán vào kho mã công khai. Hạn của nó là năm 2046, phủ mọi container với quyền đọc và ghi. Bạn phải vô hiệu nó ngay hôm nay, không chờ. Bước đầu đúng là gì?",
            "options": [
              "Regenerate the account key that signed it, then move apps to user delegation SAS and turn off Shared Key|||Đổi (tạo lại) account key đã ký nó, rồi chuyển app sang user delegation SAS và tắt Shared Key",
              "Run az storage account revoke-delegation-keys, because that command cancels every SAS of the account at once|||Chạy az storage account revoke-delegation-keys, vì lệnh đó huỷ cùng lúc mọi SAS của tài khoản",
              "Delete the stored access policy of the container, because this SAS depends on that policy to stay valid|||Xoá stored access policy của container, vì SAS này phụ thuộc vào policy đó để còn hiệu lực",
              "Lower the expiry date of the token in the repository, because the expiry date is what Storage checks first|||Sửa ngày hết hạn của token trong kho mã xuống gần hơn, vì Storage kiểm ngày hết hạn trước tiên"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "An account SAS is signed with the account key and cannot use a stored access policy, so the only way to cancel it early is to change the key that signed it; the price is that every SAS and every app using that key breaks at the same moment, so plan the move to user delegation SAS. Option B is the tempting one: revoke-delegation-keys only cancels user delegation SAS, which are signed through Entra and not through the account key. Option C fails because this SAS never referenced a policy. Option D fails because changing a parameter without a new signature just makes the signature invalid; the leaked copy keeps its original parameters. Lesson 6.1, table 'Revoking by SAS type'.|||Account SAS ký bằng account key và không dùng được stored access policy, nên cách duy nhất để huỷ sớm là đổi chính khoá đã ký nó; cái giá là mọi SAS và mọi app dùng khoá đó hỏng cùng lúc, vì vậy phải lên kế hoạch chuyển sang user delegation SAS. Phương án B là cái bẫy dễ chọn nhất: revoke-delegation-keys chỉ huỷ user delegation SAS, loại ký qua Entra chứ không qua account key. Phương án C sai vì SAS này chưa bao giờ gắn vào policy nào. Phương án D sai vì sửa tham số mà không có chữ ký mới chỉ làm chữ ký sai; bản đã lộ vẫn giữ nguyên tham số gốc. Bài 6.1, bảng 'Thu hồi theo từng loại SAS'."
          },
          {
            "question": "The team wants the photos to survive the loss of a whole region, so a colleague sets the account to Standard_GZRS. The same account has a lifecycle rule with tierToArchive after 180 days. What is the problem?|||Nhóm muốn ảnh sống sót khi mất cả một vùng, nên một đồng nghiệp đặt tài khoản thành Standard_GZRS. Cùng tài khoản đó có luật vòng đời tierToArchive sau 180 ngày. Vấn đề là gì?",
            "options": [
              "tierToArchive needs at least 365 days on a geo-zone-redundant account, so 180 days is too short|||tierToArchive cần ít nhất 365 ngày trên tài khoản dự phòng địa lý và zone, nên 180 ngày là quá ngắn",
              "GZRS only protects against a zone failure, so the account still cannot survive the loss of a whole region|||GZRS chỉ chống được sự cố một zone, nên tài khoản vẫn không sống sót được khi mất cả một vùng",
              "A lifecycle policy can only be applied to LRS accounts, so the policy upload itself will fail|||Luật vòng đời chỉ gắn được vào tài khoản LRS, nên chính việc tải policy lên sẽ thất bại ngay",
              "Archive is not supported on GZRS (nor ZRS, RA-GZRS): pick GRS/RA-GRS to keep it, or drop Archive|||Archive không hỗ trợ GZRS (cả ZRS, RA-GZRS): chọn GRS/RA-GRS để giữ Archive, hoặc bỏ Archive"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "The Microsoft access tiers page says Archive is not supported on ZRS, GZRS or RA-GZRS accounts, so the rule and the SKU contradict each other. The two honest ways out are GRS/RA-GRS with Archive, or GZRS without Archive; write the choice and the reason in the design note. Option B is the tempting one but it is wrong: GZRS keeps three zones in the primary region and an asynchronous copy in the secondary region, so it does cover a region loss. Option A is wrong because tierToArchive has no 365-day minimum: Archive only has a 180-day minimum retention (deleting it or moving it to another tier earlier is charged an early-deletion fee), so 180 days in the rule is not the error. Option C is wrong because lifecycle management applies to every general-purpose v2 and blob storage account, whatever its redundancy, not just LRS. Lessons 6.2 and 6.5 (the ARCHIVE_WITH_ZRS check).|||Trang tầng truy cập của Microsoft ghi Archive không hỗ trợ tài khoản ZRS, GZRS hay RA-GZRS, nên luật và SKU mâu thuẫn nhau. Hai lối ra trung thực là GRS/RA-GRS kèm Archive, hoặc GZRS không Archive; hãy ghi lựa chọn và lý do vào tài liệu thiết kế. Phương án B là cái bẫy dễ chọn nhưng sai: GZRS giữ ba zone ở vùng chính và một bản sao bất đồng bộ ở vùng phụ, nên có chịu được mất cả vùng. Phương án A sai vì tierToArchive không có ngưỡng tối thiểu 365 ngày: Archive chỉ có hạn lưu tối thiểu 180 ngày (xoá hoặc đổi tầng sớm hơn thì bị tính phí xoá sớm), nên “180 ngày” trong luật không phải lỗi. Phương án C sai vì lifecycle áp được cho mọi tài khoản general-purpose v2 và blob storage, bất kể mức dự phòng, không chỉ LRS. Bài 6.2 và 6.5 (mã kiểm ARCHIVE_WITH_ZRS)."
          },
          {
            "question": "An account is Standard_GRS with container soft delete enabled (7 days). A script deletes the whole container hopdong. The manager says: 'We have GRS, just fail over to the other region.' What do you do?|||Một tài khoản là Standard_GRS và đã bật container soft delete (7 ngày). Một script xoá cả container hopdong. Quản lý nói: 'Mình có GRS rồi, chuyển sang vùng kia là xong.' Bạn làm gì?",
            "options": [
              "Start an unplanned failover to the other region, because the secondary region still holds the container|||Bắt đầu failover không kế hoạch sang vùng kia, vì vùng phụ vẫn giữ container đó",
              "Restore the soft-deleted container in the same account; failover also copies the delete and can lose data|||Khôi phục container đã xoá mềm ngay tại chỗ; failover cũng sao lệnh xoá và có thể mất dữ liệu",
              "Read the container from the -secondary endpoint, because the read-access replica keeps the old copy for 7 days|||Đọc container từ địa chỉ -secondary, vì bản sao chỉ-đọc ở vùng phụ còn giữ bản cũ trong suốt 7 ngày",
              "Convert the account to GZRS first, because a conversion brings the deleted data back from the zones|||Đổi tài khoản sang GZRS trước, vì conversion mang dữ liệu đã xoá trở lại từ các zone"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Redundancy copies the delete command too, so the secondary does not keep a safety copy of something you deleted on purpose or by mistake. What saves you is the net you switched on before: container soft delete keeps the deleted container for the retention you set (1 to 365 days) and it can be restored in place. An unplanned failover is a large decision: data not yet copied is lost forever and the account becomes LRS in the new region. Option C is the tempting one, because the -secondary address exists for RA-GRS, but it shows the replica, not a 7-day history. Option D has no basis in the lesson. Lesson 6.2.|||Dự phòng sao chép cả lệnh xoá, nên vùng phụ không giữ sẵn bản an toàn cho thứ bạn đã xoá, dù cố ý hay nhầm. Thứ cứu bạn là lưới đã bật từ trước: container soft delete giữ container đã xoá trong thời gian bạn đặt (1 đến 365 ngày) và khôi phục được ngay tại chỗ. Failover không kế hoạch là quyết định lớn: dữ liệu chưa kịp sao thì mất vĩnh viễn và tài khoản thành LRS ở vùng mới. Phương án C là cái bẫy dễ chọn, vì địa chỉ -secondary có thật ở RA-GRS, nhưng nó hiện bản sao chứ không phải lịch sử 7 ngày. Phương án D không có cơ sở trong bài. Bài 6.2."
          },
          {
            "question": "On 9 December at 14:03:10 UTC someone runs DROP TABLE on the production PostgreSQL Flexible Server labflow-pg (backup retention 7 days, created on 1 December). You notice at 14:20. Which plan is correct?|||Ngày 9/12 lúc 14:03:10 UTC có người chạy DROP TABLE trên PostgreSQL Flexible Server production labflow-pg (giữ sao lưu 7 ngày, tạo ngày 1/12). Bạn phát hiện lúc 14:20. Kế hoạch nào đúng?",
            "options": [
              "Restore labflow-pg itself to 14:03:00Z; the restore overwrites the server and the app keeps its connection string|||Khôi phục chính labflow-pg về 14:03:00Z; lệnh khôi phục ghi đè server, app giữ nguyên chuỗi kết nối",
              "Restore to 14:19:00Z, the latest point there is, so that the least possible data is lost|||Khôi phục về 14:19:00Z, mốc mới nhất hiện có, để mất ít dữ liệu nhất có thể",
              "Restore to a time just before 14:03:10 into a NEW server, check the table, then pg_dump it back or repoint the app|||Khôi phục về mốc ngay trước 14:03:10 sang server MỚI, kiểm bảng, rồi pg_dump đưa về hoặc trỏ app sang",
              "Nothing can be done after 15 minutes, because backups are kept only for 15 minutes after a change|||Không làm được gì sau 15 phút, vì sao lưu chỉ được giữ 15 phút sau mỗi thay đổi nào đó"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Point-in-time restore always creates a new server with a new name in the same region, and the point must be before the mistake and inside the retention window. With the assumed numbers of lesson 6.3 (server created 1 December 09:00Z, kept 7 days, now 9 December 14:20Z), the window runs from 2 December 14:20Z to 9 December 14:18Z, the nearest WAL point, so 14:03:00Z fits. The new server has a new hostname, so the app and the Key Vault secret still point to the old one until you change them. Option B is the tempting one: 14:19 is later than the DROP, so the table would not exist there either, and the newest WAL may not be stored yet. Option A is the common misunderstanding: restore never overwrites. Option D confuses RPO (about five minutes of possible loss) with retention. Lesson 6.3.|||Khôi phục theo thời điểm luôn tạo một server mới với tên mới ở cùng vùng, và mốc phải nằm trước lỗi và trong thời gian giữ. Với số giả định của bài 6.3 (server tạo 1/12 09:00Z, giữ 7 ngày, bây giờ 9/12 14:20Z), cửa sổ khôi phục chạy từ 2/12 14:20Z tới 9/12 14:18Z, mốc WAL gần nhất, nên 14:03:00Z dùng được. Server mới có hostname mới, nên app và bí mật ở Key Vault vẫn trỏ server cũ cho tới khi bạn sửa. Phương án B là cái bẫy dễ chọn: 14:19 muộn hơn lệnh DROP nên bảng cũng không còn ở đó, và WAL mới nhất có thể chưa được lưu. Phương án A là hiểu nhầm phổ biến: khôi phục không bao giờ ghi đè. Phương án D lẫn RPO (có thể mất khoảng năm phút) với thời gian giữ. Bài 6.3."
          },
          {
            "question": "A Flexible Server uses VNet integration (no public endpoint). The App Service in vnet-app connects fine. A VM in vnet-ops, peered to vnet-app, gets 'host not found' for the server name although the password is right. What is the most likely cause?|||Một Flexible Server dùng VNet integration (không có endpoint công cộng). App Service trong vnet-app kết nối bình thường. Một VM trong vnet-ops, đã peering với vnet-app, báo 'không tìm thấy máy chủ' cho tên server dù mật khẩu đúng. Nguyên nhân khả dĩ nhất là gì?",
            "options": [
              "The private DNS zone is not linked to vnet-ops, so the name does not resolve to the private IP|||Private DNS zone chưa được nối với vnet-ops, nên tên server không phân giải ra IP riêng",
              "The public IP of the VM is missing from the server firewall rules, so add that address to the allowed list|||IP công cộng của VM chưa có trong luật tường lửa của server, nên thêm vào danh sách cho phép",
              "The VM must use port 6432 (PgBouncer) instead of 5432 to cross a peering|||VM phải dùng cổng 6432 (PgBouncer) thay vì 5432 để đi qua peering",
              "The server must be moved to the subnet of vnet-ops, which Azure allows at any time|||Server phải được chuyển sang subnet của vnet-ops, việc Azure cho phép làm bất cứ lúc nào"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "In private access mode the name resolves to a private IP only through the private DNS zone, and a client in another VNet (even peered) needs that zone linked to its own VNet. The symptom 'name not found' is a DNS symptom, not a password symptom: check with nslookup from the VM first. Option B is the tempting one, but firewall rules belong to public access mode; a VNet-integrated server has no public endpoint to open. Option C is unrelated, and 6432 is not even available on the Burstable tier. Option D is false: after deployment the server cannot be moved to another VNet or subnet. Lesson 6.3.|||Ở chế độ truy cập riêng, tên chỉ ra IP riêng qua private DNS zone, và máy khách ở VNet khác (dù đã peering) cần zone đó được nối với VNet của nó. Triệu chứng 'không tìm thấy tên' là triệu chứng DNS chứ không phải mật khẩu: chạy nslookup từ VM trước tiên. Phương án B là cái bẫy dễ chọn, nhưng luật tường lửa thuộc chế độ public access; server VNet integration không có endpoint công cộng để mở. Phương án C không liên quan, và cổng 6432 còn không có ở bậc Burstable. Phương án D sai: sau khi triển khai, server không chuyển sang VNet hoặc subnet khác được. Bài 6.3."
          },
          {
            "question": "The managed identity of a web app has the Contributor role on the resource group that contains kv-labflow-prod (RBAC mode). The code calls getSecret('db-url') and gets 403. What is the least-privilege fix?|||Managed identity của một web app có role Contributor trên resource group chứa kv-labflow-prod (chế độ RBAC). Mã gọi getSecret('db-url') và nhận 403. Cách sửa theo đặc quyền tối thiểu là gì?",
            "options": [
              "Give the identity Owner on the resource group, because Owner can do everything|||Cấp cho danh tính role Owner trên resource group, vì Owner làm được mọi thứ",
              "Give the identity Key Vault Reader on the vault, because it is the role that reads secrets|||Cấp cho danh tính Key Vault Reader trên két, vì đó là role đọc bí mật",
              "Give the identity Key Vault Contributor on the vault, because it manages the vault|||Cấp cho danh tính Key Vault Contributor trên két, vì nó quản lý két",
              "Give the identity Key Vault Secrets User on the vault, the role that reads secret values|||Cấp cho danh tính Key Vault Secrets User trên két, role đọc giá trị bí mật"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Reading a secret is a data-plane action. Contributor and Owner carry only control-plane actions, so they do not read the content, and the fix is a data role at the smallest scope that works: Key Vault Secrets User on the vault (writers such as a pipeline get Secrets Officer instead). Option A is the tempting one: Owner is too much, and even it does not read secrets by itself; it can only grant a data role to itself, which leaves an audit trace. Key Vault Reader (B) sees names and metadata, not values. Key Vault Contributor (C) manages the vault but cannot read data. Lessons 6.4 and 6.5.|||Đọc bí mật là hành động ở mặt phẳng dữ liệu. Contributor và Owner chỉ có action ở mặt phẳng điều khiển nên không đọc được nội dung; cách sửa là role dữ liệu ở phạm vi nhỏ nhất đủ dùng: Key Vault Secrets User trên két (bên ghi như pipeline thì dùng Secrets Officer). Phương án A là cái bẫy dễ chọn: Owner là quá nhiều, và chính nó cũng không tự đọc được bí mật; nó chỉ có thể tự gán role dữ liệu cho mình, việc đó để lại dấu vết kiểm toán. Key Vault Reader (B) thấy tên và metadata, không thấy giá trị. Key Vault Contributor (C) quản lý két nhưng không đọc dữ liệu. Bài 6.4 và 6.5."
          },
          {
            "question": "Yesterday you rotated the SMTP password: a new version exists in Key Vault and the old one was disabled. Today the mail stops. The app setting is SMTP_PASSWORD=@Microsoft.KeyVault(VaultName=kv-labflow-prod;SecretName=smtp-pass;SecretVersion=4f1c0e9a…). Why?|||Hôm qua bạn xoay mật khẩu SMTP: Key Vault đã có phiên bản mới và phiên bản cũ đã bị vô hiệu. Hôm nay thư ngừng gửi. App setting là SMTP_PASSWORD=@Microsoft.KeyVault(VaultName=kv-labflow-prod;SecretName=smtp-pass;SecretVersion=4f1c0e9a…). Vì sao?",
            "options": [
              "The reference refreshes every 24 hours, so wait one more day and the app will pick up the new version by itself|||Tham chiếu làm mới mỗi 24 giờ, nên chờ thêm một ngày là app tự nhận phiên bản mới, không cần làm gì",
              "The reference pins SecretVersion, so rotation never reaches the app; remove the version to follow the latest|||Tham chiếu ghim SecretVersion nên xoay bí mật không tới app; bỏ phần phiên bản để theo bản mới nhất",
              "Purge protection is off, so Key Vault deleted the secret overnight when the new version arrived|||Purge protection đang tắt, nên Key Vault đã xoá bí mật qua đêm khi có phiên bản mới xuất hiện",
              "The managed identity lost its role, so Key Vault returns the old password from its own internal cache|||Managed identity mất role, nên Key Vault trả mật khẩu cũ từ cache nội bộ của chính nó"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "A reference without a version follows the latest one and is refreshed by the platform (lesson 4.3 says within 24 hours); a reference with SecretVersion points to exactly that version forever, so a new version is ignored, and when you disable the old one the app is left with a dead value. Fix: remove the version, then treat 'the app has received the new version' as a step of the rotation, and only then disable the old version. Option A is the tempting one: the 24-hour refresh applies only to references that do not pin a version. Option C mixes purge protection (blocks permanent deletion) with rotation, which only adds a version. Option D is wrong because Key Vault has no such cache; with a lost role the app would get the reference string or an error, not the old password. Lessons 6.4 and 6.5.|||Tham chiếu không kèm phiên bản thì theo bản mới nhất và được nền tảng làm mới (bài 4.3 ghi trong vòng 24 giờ); tham chiếu có SecretVersion trỏ đúng phiên bản đó mãi mãi, nên phiên bản mới bị bỏ qua, và khi bạn vô hiệu bản cũ thì app còn lại một giá trị chết. Cách sửa: bỏ phiên bản, rồi coi 'app đã nhận bản mới' là một bước của quy trình xoay, và chỉ sau đó mới vô hiệu bản cũ. Phương án A là cái bẫy dễ chọn: chu kỳ làm mới 24 giờ chỉ áp cho tham chiếu không ghim phiên bản. Phương án C lẫn purge protection (chặn xoá vĩnh viễn) với việc xoay, vốn chỉ thêm một phiên bản. Phương án D sai vì Key Vault không có cache kiểu đó; mất role thì app nhận chuỗi tham chiếu hoặc lỗi chứ không nhận mật khẩu cũ. Bài 6.4 và 6.5."
          }
        ]
      },
    },
  ],
};
